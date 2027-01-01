import { FIELDS, FIELDS_GROUP, FIELDS_START, MAX_QUESTIONS, RESPONSES } from './template.js';

const SCORES = [5, 4, 3, 2, 1];
// คอลัมน์ในแท็บคำตอบ นับจาก 0
const ID = 1, YEAR = 2, FIRST_QUESTION = 3, COMMENT = 13, TOTAL = 14, COUNT = 15;

/** ข้อมูลทดสอบดูจากรหัสหรือข้อเสนอแนะ หน้าสรุปผลจะเตือนว่ายังนับรวมอยู่ */
const isTest = (row) => /^test-data-/.test(row[ID]) || /^(\[ข้อมูลทดสอบ\]|ทดสอบระบบ ลบได้)/.test(String(row[COMMENT] ?? '').trim());

/** วันที่ตอบ (เลขวันที่ของชีต เวลาไทย) เป็นปีงบประมาณและรอบ: 1 = ต.ค.-มี.ค., 2 = เม.ย.-ก.ย. */
export function round(serial) {
  if (typeof serial !== 'number' || !serial) return { year: null, period: null };
  const date = new Date(Math.round((serial - 25_569) * 86_400_000));
  const month = date.getUTCMonth();
  return { year: date.getUTCFullYear() + 543 + (month >= 9 ? 1 : 0), period: month >= 3 && month <= 8 ? 2 : 1 };
}

const sum = (rows, column) => rows.reduce((total, row) => total + (Number(row[column]) || 0), 0);

/** เกณฑ์เดียวกับแท็บสรุปผล */
export function level(mean) {
  if (mean === null) return '';
  const m = Math.round((mean + Number.EPSILON) * 100) / 100;
  return m >= 4.21 ? 'มากที่สุด' : m >= 3.41 ? 'มาก' : m >= 2.61 ? 'ปานกลาง' : m >= 1.81 ? 'น้อย' : 'น้อยที่สุด';
}

function summarize(rows) {
  const count = sum(rows, COUNT);
  const mean = count ? sum(rows, TOTAL) / count : null;
  return { people: rows.length, mean, level: level(mean) };
}

/** สรุปคำตอบของปีและรอบที่เลือก (รอบ 0 = ทั้งปี) ใช้สูตรเดียวกับแท็บสรุปผลในชีต */
export async function loadResults(api, survey, year = survey.year, period = 0) {
  const query = survey.groups.map((g) => `ranges=${encodeURIComponent(`'${RESPONSES}${g.id}'!A2:${g.id === FIELDS_GROUP ? 'S' : 'P'}`)}`).join('&');
  const { valueRanges } = await api(`/values:batchGet?valueRenderOption=UNFORMATTED_VALUE&${query}`);
  const all = valueRanges.map((r) => (r.values ?? []).filter((row) => Number(row[YEAR])));
  const pick = (rows, y, p) => rows.filter((row) => Number(row[YEAR]) === y && (!p || round(row[0]).period === p));
  const years = [...new Set([survey.year, year, ...all.flat().map((row) => Number(row[YEAR]))])].sort((a, b) => b - a);

  const selected = pick(all.flat(), year, period);

  return {
    year,
    period,
    years,
    total: summarize(selected),
    wrongYear: selected.filter((row) => round(row[0]).period && round(row[0]).year !== year).length,
    undated: pick(all.flat(), year).filter((row) => !round(row[0]).period).length,
    testRows: selected.filter(isTest).length,
    groups: survey.groups.map((group, i) => {
      const rows = pick(all[i], year, period);
      return {
        id: group.id,
        name: group.name,
        ...summarize(rows),
        questions: Array.from({ length: MAX_QUESTIONS }, (_, n) => question(group, rows, n + 1)).filter((q) => q.text || q.people),
        fields: group.fields.map((field) => ({
          label: field.label,
          options: field.options.map((name) => ({
            name, ...summarize(rows.filter((row) => row[FIELDS_START + FIELDS.indexOf(field)] === name))
          }))
        })),
        comments: rows.filter((row) => String(row[COMMENT] ?? '').trim())
          .map((row) => ({ at: round(row[0]).period ? Math.round((row[0] - 25_569) * 86_400_000) : null, text: String(row[COMMENT]).trim() }))
          .reverse()
      };
    }),
    history: years.flatMap((y) => [2, 1].map((p) => ({ year: y, period: p, groups: all.map((rows) => summarize(pick(rows, y, p))) })))
  };
}

function question(group, rows, no) {
  const scores = rows.map((row) => row[FIRST_QUESTION + no - 1]).filter((v) => SCORES.includes(v));
  const people = scores.length;
  const mean = people ? scores.reduce((a, b) => a + b, 0) / people : null;
  return {
    no,
    text: group.questions.find((q) => q.no === no)?.text ?? '',
    people,
    counts: SCORES.map((score) => scores.filter((v) => v === score).length),
    mean,
    sd: people > 1 ? Math.sqrt(scores.reduce((a, v) => a + (v - mean) ** 2, 0) / (people - 1)) : null,
    level: level(mean)
  };
}
