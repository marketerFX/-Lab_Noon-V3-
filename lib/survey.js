import { SurveyError } from './google.js';
import {
  ALL_TABS, FIELDS, FIELDS_GROUP, FIELDS_START, MAX_QUESTIONS, OLD_ROUND_HINTS, QUESTIONS, REQUIRED_TABS, RESPONDENTS, RESPONSES, ROUND_COLUMNS, ROUND_LABEL, ROUNDS, SETTINGS, SUMMARY,
  buildRequests, buildRespondentRequests, buildRoundRequests
} from './template.js';

const MAX_COMMENT = 2000;
const NOT_APPLICABLE = 'ไม่เกี่ยวข้อง';
const BLANK_TABS = ['ชีต1', 'Sheet1'];
const ranges = (...list) => list.map((r) => `ranges=${encodeURIComponent(r)}`).join('&');

/** อ่านปี สถานะ และคำถามจากชีต ถ้าชีตยังไม่มีแท็บของระบบเลยจะสร้างให้ก่อน */
export async function loadSurvey(api) {
  let tabs = await listTabs(api);
  if (!ALL_TABS.some((t) => t in tabs)) {
    await createDatabase(api, tabs);
    tabs = await listTabs(api);
  }
  const missing = REQUIRED_TABS.filter((t) => !(t in tabs));
  if (missing.length) throw new SurveyError(`ไม่พบแท็บใน Google Sheet: ${missing.join(', ')}`, 500);
  if (!(RESPONDENTS in tabs)) await addRespondentFields(api);

  const { valueRanges } = await api(`/values:batchGet?valueRenderOption=UNFORMATTED_VALUE&${
    ranges(`'${SETTINGS}'!B2`, `'${SETTINGS}'!A6:D8`, `'${QUESTIONS}'!A2:D200`,
      ...(SUMMARY in tabs ? [`'${SUMMARY}'!A3:L8`] : []))}`);
  const [yearCell, groupRows, questionRows, summaryRows] = valueRanges.map((r) => r.values ?? []);
  const text = (v) => String(v ?? '').trim();
  if (summaryRows) await addSummaryRounds(api, tabs[SUMMARY], summaryRows);

  const year = Number(yearCell[0]?.[0]);
  if (!(year >= 2560 && year <= 2700)) {
    throw new SurveyError('ปีงบประมาณในแท็บ "ตั้งค่า" ช่อง B2 ต้องเป็นปี พ.ศ. เช่น 2569', 500);
  }
  const groups = groupRows.map(([id, name, type, status]) => ({
    id: Number(id),
    name: text(name),
    type: text(type),
    open: text(status) === 'เปิด',
    fields: Number(id) === FIELDS_GROUP ? FIELDS : [],
    questions: questionRows
      .filter(([g, no, q]) => Number(g) === Number(id) && Number(no) >= 1 && Number(no) <= MAX_QUESTIONS && text(q))
      .map(([, no, q, na]) => ({ no: Number(no), text: text(q), allowNa: text(na) === 'ใช่' }))
      .sort((a, b) => a.no - b.no)
  }));
  return { year, groups, tabs };
}

async function listTabs(api) {
  const { sheets } = await api('?fields=sheets.properties(sheetId,title)');
  return Object.fromEntries(sheets.map((s) => [s.properties.title, s.properties.sheetId]));
}

async function createDatabase(api, tabs) {
  const requests = buildRequests();
  for (const title of BLANK_TABS.filter((t) => t in tabs)) {
    const { valueRanges } = await api(`/values:batchGet?${ranges(`'${title}'`)}`);
    if (!valueRanges[0].values) requests.push({ deleteSheet: { sheetId: tabs[title] } });
  }
  try {
    await api(':batchUpdate', { requests });
  } catch (err) {
    // ผู้ใช้สองคนเปิดเว็บครั้งแรกพร้อมกัน: อีกคำขอหนึ่งสร้างเสร็จไปแล้ว
    if (!(ALL_TABS[0] in await listTabs(api))) throw err;
  }
}

async function addRespondentFields(api) {
  const title = RESPONSES + FIELDS_GROUP;
  const { valueRanges } = await api(`/values:batchGet?${ranges(`'${title}'!1:1`)}`);
  const header = valueRanges[0].values?.[0] ?? [];
  if (FIELDS.some((f, i) => header[FIELDS_START + i] && header[FIELDS_START + i] !== f.label)) {
    throw new SurveyError(`แท็บ ${title} มีข้อมูลอื่นในคอลัมน์ Q ถึง S กรุณาย้ายออกก่อน ระบบใช้เก็บเพศ ช่วงอายุ และประเภทผู้ตอบ`, 500);
  }
  const { sheets } = await api('?fields=sheets.properties(sheetId,title,gridProperties.columnCount)');
  const { sheetId, gridProperties } = sheets.find((s) => s.properties.title === title).properties;
  try {
    await api(':batchUpdate', { requests: buildRespondentRequests(sheetId, gridProperties.columnCount) });
  } catch (err) {
    if (!(RESPONDENTS in await listTabs(api))) throw err;
  }
}

/** อัปเกรดแท็บสรุปผลเดิมให้แยกรอบ ถ้าช่องที่ต้องใช้มีข้อมูลอื่นหรือเขียนไม่ได้ จะปล่อยแท็บไว้ตามเดิม การรับคำตอบต้องไม่สะดุด */
async function addSummaryRounds(api, sheetId, rows) {
  const filled = (v) => v !== undefined && v !== '';
  const [header = [], ...table] = rows;
  const side = (row) => Array.from({ length: 6 }, (_, i) => row?.[6 + i] ?? '');
  const added = header[0] === ROUND_LABEL;
  if (added && !OLD_ROUND_HINTS.includes(header[2])) return;
  // ตารางเดิมของระบบ: หัวตารางตรงกัน และใต้หัวตารางมีแต่ตัวเลขหรือผลของสูตร
  const ours = added
    && side(header).join() === [ROUNDS[0], '', '', ROUNDS[1], '', ''].join()
    && side(table[0]).join() === [...ROUND_COLUMNS, ...ROUND_COLUMNS].join()
    && table.slice(1).every((row) => side(row).every((v) => typeof v === 'number' || /^($|=|#(REF!|VALUE!|N\/A|DIV\/0!|ERROR!|NAME\?|NUM!|NULL!)$)/.test(v)));
  if (added ? !ours : header.some(filled) || table.some((row) => side(row).some(filled))) {
    console.warn(`แท็บ ${SUMMARY} มีข้อมูลอื่นในแถว 3 หรือคอลัมน์ G ถึง L จึงไม่ได้เพิ่มการแยกรอบ`);
    return;
  }
  try {
    await api(':batchUpdate', { requests: buildRoundRequests(sheetId, header[1]) });
  } catch (err) {
    console.error(`เพิ่มการแยกรอบในแท็บ ${SUMMARY} ไม่สำเร็จ`, err);
  }
}

const saving = new Map();

/** ตรวจคำตอบแล้วต่อท้ายแท็บของกลุ่ม */
export async function saveResponse(api, survey, payload, now = new Date()) {
  const group = survey.groups.find((g) => String(g.id) === String(payload?.group));
  if (!group) throw new SurveyError('ไม่พบแบบสอบถามของกลุ่มนี้');
  if (!group.open) throw new SurveyError('แบบสอบถามนี้ปิดรับคำตอบแล้ว');
  const id = String(payload.id ?? '');
  if (!/^[a-z0-9-]{16,40}$/i.test(id)) throw new SurveyError('ข้อมูลไม่ถูกต้อง กรุณาโหลดหน้าใหม่แล้วลองอีกครั้ง');

  const respondent = group.fields.map((f) => {
    const value = payload.answers?.[f.key];
    if (!f.options.includes(value)) throw new SurveyError(`กรุณาเลือก${f.label}`);
    return value;
  });

  const cells = Array(MAX_QUESTIONS).fill('');
  const scores = [];
  for (const q of group.questions) {
    const value = payload.answers?.[q.no];
    if (value === 'na' && q.allowNa) {
      cells[q.no - 1] = NOT_APPLICABLE;
      continue;
    }
    // หน้าเว็บส่งเป็นข้อความ "1" ถึง "5"
    const score = typeof value === 'string' || typeof value === 'number' ? Number(value) : NaN;
    if (![1, 2, 3, 4, 5].includes(score)) throw new SurveyError(`กรุณาตอบข้อ ${q.no}`);
    cells[q.no - 1] = score;
    scores.push(score);
  }

  const comment = String(payload.comment ?? '').trim().slice(0, MAX_COMMENT);
  const row = [id, survey.year, ...cells, comment, scores.reduce((a, b) => a + b, 0), scores.length, ...respondent];

  // กดส่งซ้ำขณะคำขอแรกยังไม่เสร็จ: รอผลเดียวกัน ไม่เขียนสองครั้ง
  if (!saving.has(id)) saving.set(id, append(api, survey, group, row, now).finally(() => saving.delete(id)));
  return saving.get(id);
}

async function append(api, survey, group, row, now) {
  // กดส่งซ้ำเพราะเน็ตหลุด: รหัสเดิมจะไม่ถูกบันทึกเป็นแถวที่สอง
  const tab = RESPONSES + group.id;
  const { valueRanges } = await api(`/values:batchGet?majorDimension=COLUMNS&${ranges(`'${tab}'!B2:B`)}`);
  if (valueRanges[0].values?.[0]?.includes(row[0])) return;

  // ส่งข้อความเป็น stringValue ชีตจึงไม่ตีความข้อความที่ขึ้นต้นด้วย = เป็นสูตร
  const values = row.map((v) => ({ userEnteredValue: v === '' ? {} : typeof v === 'number' ? { numberValue: v } : { stringValue: v } }));
  values.unshift({
    userEnteredValue: { numberValue: bangkokSerial(now) },
    userEnteredFormat: { numberFormat: { type: 'DATE_TIME', pattern: 'dd/mm/yyyy hh:mm' } }
  });
  await api(':batchUpdate', { requests: [{ appendCells: {
    sheetId: survey.tabs[tab], rows: [{ values }], fields: 'userEnteredValue,userEnteredFormat.numberFormat'
  } }] });
}

/** วันเวลาแบบตัวเลขของชีต (จำนวนวันจาก 30 ธ.ค. 1899) ตามเวลาไทย */
export function bangkokSerial(date) {
  return (date.getTime() + 7 * 3600_000) / 86_400_000 + 25_569;
}
