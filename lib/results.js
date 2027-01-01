import { FIELDS, FIELDS_GROUP, FIELDS_START, MAX_QUESTIONS, RESPONSES } from './template.js';

const SCORES = [5, 4, 3, 2, 1];
// คอลัมน์ในแท็บคำตอบ นับจาก 0
const ID = 1, YEAR = 2, FIRST_QUESTION = 3, COMMENT = 13, TOTAL = 14, COUNT = 15;

// รหัสคำตอบที่ขึ้นต้นแบบนี้คือข้อมูลทดสอบ หน้าสรุปผลจะเตือนว่ายังนับรวมอยู่
const TEST_ID = 'test-data-';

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

/** สรุปคำตอบของปีที่เลือก ใช้สูตรเดียวกับแท็บสรุปผลในชีต */
export async function loadResults(api, survey, year = survey.year) {
  const query = survey.groups.map((g) => `ranges=${encodeURIComponent(`'${RESPONSES}${g.id}'!A2:${g.id === FIELDS_GROUP ? 'S' : 'P'}`)}`).join('&');
  const { valueRanges } = await api(`/values:batchGet?valueRenderOption=UNFORMATTED_VALUE&${query}`);
  const all = valueRanges.map((r) => (r.values ?? []).filter((row) => Number(row[YEAR])));
  const inYear = (rows, y) => rows.filter((row) => Number(row[YEAR]) === y);
  const years = [...new Set([survey.year, year, ...all.flat().map((row) => Number(row[YEAR]))])].sort((a, b) => b - a);

  return {
    year,
    years,
    total: summarize(inYear(all.flat(), year)),
    testRows: inYear(all.flat(), year).filter((row) => String(row[ID]).startsWith(TEST_ID)).length,
    groups: survey.groups.map((group, i) => {
      const rows = inYear(all[i], year);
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
          .map((row) => ({ at: Number(row[0]) ? Math.round((row[0] - 25_569) * 86_400_000) : null, text: String(row[COMMENT]).trim() }))
          .reverse()
      };
    }),
    history: years.map((y) => ({ year: y, groups: all.map((rows) => summarize(inYear(rows, y))) }))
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
