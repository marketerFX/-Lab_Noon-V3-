import assert from 'node:assert/strict';
import test from 'node:test';
import { level, loadResults, round } from '../lib/results.js';
import { loadSurvey, saveResponse } from '../lib/survey.js';
import { fakeSheets } from './fake-sheets.js';

const serial = (iso) => Date.parse(iso) / 86_400_000 + 25_569;
const all = (v) => Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, v]));

test('สรุปผลตามปี กลุ่ม ข้อ และข้อมูลผู้ตอบ', async () => {
  const db = fakeSheets();
  const survey = await loadSurvey(db.api);
  let n = 0;
  const send = (group, answers, year = 2569, comment = '') => saveResponse(db.api, { ...survey, year },
    { id: `response-id-${String(n++).padStart(6, '0')}`, group, answers, comment }, new Date('2026-01-01T17:00:00Z'));
  await send(1, { ...all(5), gender: 'หญิง', age: '20-29 ปี', type: 'ผู้รับบริการ' }, 2569, 'ดี');
  await send(1, { ...all(2), gender: 'ชาย', age: '20-29 ปี', type: 'ผู้รับบริการ' });
  await send(2, { ...all(4), 8: 'na' });
  await send(3, all(1), 2568);

  db.rows('คำตอบ_กลุ่ม2')[1][1] = 'test-data-g2-0001';
  const r = await loadResults(db.api, survey);
  assert.deepEqual(r.years, [2569, 2568]);
  assert.equal(r.testRows, 1);
  assert.deepEqual(r.total, { people: 3, mean: (50 + 20 + 36) / 29, level: 'มาก' });
  const [g1, g2, g3] = r.groups;
  assert.deepEqual(g1.questions[0].counts, [1, 0, 0, 1, 0]);
  assert.equal(g1.questions[0].mean, 3.5);
  assert.equal(g1.questions[0].sd.toFixed(4), '2.1213');
  assert.deepEqual(g1.fields[1].options[1], { name: '20-29 ปี', people: 2, mean: 3.5, level: 'มาก' });
  assert.deepEqual(g1.comments, [{ at: Date.UTC(2026, 0, 2), text: 'ดี' }]);
  assert.deepEqual([g2.questions[7].people, g2.questions[7].mean], [0, null]);
  assert.equal(g3.people, 0);
  assert.deepEqual((await loadResults(db.api, survey, 2568)).groups.map((g) => g.people), [0, 0, 1]);

  // ย้ายคำตอบกลุ่ม 2 ไปเดือนเมษายน = รอบที่ 2
  db.rows('คำตอบ_กลุ่ม2')[1][0] = serial('2026-04-01T00:00:00Z');
  const first = await loadResults(db.api, survey, 2569, 1);
  const second = await loadResults(db.api, survey, 2569, 2);
  assert.deepEqual([first, second].map((x) => x.groups.map((g) => g.people)), [[2, 0, 0], [0, 1, 0]]);
  assert.deepEqual(first.history.slice(0, 2).map((h) => [h.period, h.year, ...h.groups.map((g) => g.people)]), [[2, 2569, 0, 1, 0], [1, 2569, 2, 0, 0]]);
  assert.equal(first.wrongYear, 0);
  assert.equal((await loadResults(db.api, survey, 2568)).wrongYear, 1);

  // แถวที่พิมพ์เองไม่มีวันที่ นับเฉพาะทั้งปีและเตือนทุกมุมมอง ส่วนข้อเสนอแนะที่ระบุว่าทดสอบนับเป็นข้อมูลทดสอบ
  db.rows('คำตอบ_กลุ่ม2')[1][0] = '5/6/2026';
  db.rows('คำตอบ_กลุ่ม1')[1][13] = '[ข้อมูลทดสอบ] ดี';
  const views = await Promise.all([0, 1, 2].map((p) => loadResults(db.api, survey, 2569, p)));
  assert.deepEqual(views.map((v) => [v.total.people, v.undated, v.wrongYear]), [[3, 1, 0], [2, 1, 0], [0, 1, 0]]);
  assert.equal(views[1].testRows, 1);
});

test('ยังไม่มีคำตอบเลยไม่ทำให้พัง', async () => {
  const db = fakeSheets();
  const r = await loadResults(db.api, await loadSurvey(db.api));
  assert.deepEqual(r.total, { people: 0, mean: null, level: '' });
});

test('เกณฑ์ระดับตรงกับแท็บสรุปผล', () => {
  assert.deepEqual([4.205, 4.2, 3.41, 3.404, 2.61, 1.81, 1.8].map(level), ['มากที่สุด', 'มาก', 'มาก', 'ปานกลาง', 'ปานกลาง', 'น้อย', 'น้อยที่สุด']);
});

test('แบ่งรอบประเมินตามวันที่ตอบ', () => {
  const at = (iso) => { const { year, period } = round(serial(iso)); return `${period}/${year}`; };
  assert.deepEqual(['2026-09-30T23:59:59Z', '2026-10-01T00:00:00Z', '2027-03-31T23:59:59Z', '2027-04-01T00:00:00Z'].map(at),
    ['2/2569', '1/2570', '1/2570', '2/2570']);
  assert.equal(round('').period, null);
});
