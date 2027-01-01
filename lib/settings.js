import { createHash, timingSafeEqual } from 'node:crypto';
import { SurveyError } from './google.js';
import { MAX_QUESTIONS, QUESTIONS, SETTINGS } from './template.js';

const MIN_PASSWORD = 12;
const MAX_QUESTION_LENGTH = 500;
const sha = (s) => createHash('sha256').update(s).digest();

/** ตรวจรหัสผ่านผู้ดูแล ถ้ายังไม่ได้ตั้งรหัสจะปิดหน้าแอดมินไว้ */
export function checkPassword(header, expected = process.env.ADMIN_PASSWORD) {
  if (!expected || expected.length < MIN_PASSWORD) {
    throw new SurveyError(`ยังใช้หน้าแอดมินไม่ได้: ต้องตั้ง ADMIN_PASSWORD อย่างน้อย ${MIN_PASSWORD} ตัวอักษรใน Vercel แล้ว Redeploy`, 503);
  }
  let given = '';
  try {
    given = decodeURIComponent(String(header ?? '').replace(/^Bearer /, ''));
  } catch { /* รหัสผิดรูปแบบ นับเป็นรหัสไม่ถูกต้อง */ }
  if (!timingSafeEqual(sha(given), sha(expected))) throw new SurveyError('รหัสผ่านไม่ถูกต้อง', 401);
}

/** บันทึกเฉพาะค่าที่เปลี่ยน: { year?, groups?: [{ id, open?, questions?: [{ no, text, allowNa }] }] } */
export async function saveSettings(api, survey, changes) {
  const bad = (message) => { throw new SurveyError(message); };
  const requests = [];
  const put = (tab, row, column, values) => requests.push({ updateCells: {
    start: { sheetId: survey.tabs[tab], rowIndex: row, columnIndex: column },
    // ใช้ stringValue ชีตจึงไม่ตีความข้อความที่ขึ้นต้นด้วย = เป็นสูตร
    rows: [{ values: values.map((v) => ({ userEnteredValue: typeof v === 'number' ? { numberValue: v } : v ? { stringValue: v } : {} })) }],
    fields: 'userEnteredValue'
  } });

  if (changes?.year !== undefined) {
    const { year } = changes;
    if (!Number.isInteger(year) || year < 2560 || year > 2700) bad('ปีงบประมาณต้องเป็นปี พ.ศ. เช่น 2570');
    put(SETTINGS, 1, 1, [year]);
  }

  const groups = Array.isArray(changes?.groups) ? changes.groups : [];
  let rows = [];
  if (groups.some((g) => g?.questions)) {
    const { valueRanges } = await api(`/values:batchGet?valueRenderOption=UNFORMATTED_VALUE&ranges=${encodeURIComponent(`'${QUESTIONS}'!A2:D200`)}`);
    rows = valueRanges[0].values ?? [];
  }
  for (const change of groups) {
    const index = survey.groups.findIndex((g) => g.id === change?.id);
    if (index < 0) bad('ไม่พบกลุ่มนี้');
    if (change.open !== undefined) {
      if (typeof change.open !== 'boolean') bad('สถานะไม่ถูกต้อง');
      put(SETTINGS, 5 + index, 3, [change.open ? 'เปิด' : 'ปิด']);
    }
    if (!change.questions) continue;
    if (!Array.isArray(change.questions)) bad('ข้อมูลคำถามไม่ถูกต้อง');
    const texts = new Map(survey.groups[index].questions.map((q) => [q.no, q.text]));
    for (const q of change.questions) {
      if (!Number.isInteger(q?.no) || q.no < 1 || q.no > MAX_QUESTIONS) bad('ข้อมูลคำถามไม่ถูกต้อง');
      const text = String(q.text ?? '').replace(/\s+/g, ' ').trim();
      if (text.length > MAX_QUESTION_LENGTH) bad(`ข้อ ${q.no} ยาวเกิน ${MAX_QUESTION_LENGTH} ตัวอักษร`);
      const row = rows.findIndex(([g, no]) => Number(g) === change.id && Number(no) === q.no);
      if (row < 0) bad(`ไม่พบแถวของกลุ่ม ${change.id} ข้อ ${q.no} ในแท็บ ${QUESTIONS}`);
      put(QUESTIONS, 1 + row, 2, [text, q.allowNa === true ? 'ใช่' : '']);
      if (text) texts.set(q.no, text); else texts.delete(q.no);
    }
    if (!texts.size) bad(`กลุ่ม ${change.id} ต้องมีคำถามอย่างน้อย 1 ข้อ`);
  }
  if (!requests.length) bad('ไม่มีค่าที่เปลี่ยน');
  await api(':batchUpdate', { requests });
}
