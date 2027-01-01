import assert from 'node:assert/strict';
import test from 'node:test';
import { bangkokSerial, loadSurvey, saveResponse } from '../lib/survey.js';
import { fakeSheets } from './fake-sheets.js';

const id = (n) => `response-id-${String(n).padStart(8, '0')}`;
const all = (v) => Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, v]));

test('ชีตว่างถูกสร้างครบทุกแท็บ และไม่สร้างซ้ำ', async () => {
  const db = fakeSheets();
  const survey = await loadSurvey(db.api);
  assert.deepEqual(db.tabs.map((t) => t.title), ['คำตอบ_กลุ่ม1', 'คำตอบ_กลุ่ม2', 'คำตอบ_กลุ่ม3', 'ตั้งค่า', 'คำถาม', 'สรุปผล', 'เทียบรายปี']);
  assert.equal(survey.year, 2569);
  assert.deepEqual(survey.groups.map((g) => g.questions.length), [10, 10, 10]);
  await loadSurvey(db.api);
  assert.equal(db.tabs.length, 7);
});

test('แท็บเดิมที่มีข้อมูลไม่ถูกลบ', async () => {
  const db = fakeSheets();
  db.rows('ชีต1').push(['ข้อมูลเดิม']);
  await loadSurvey(db.api);
  assert.equal(db.rows('ชีต1')[0][0], 'ข้อมูลเดิม');
});

test('แท็บหายบางส่วนต้องแจ้ง ไม่สร้างทับเงียบ ๆ', async () => {
  const db = fakeSheets();
  await loadSurvey(db.api);
  db.tabs.splice(0, 1);
  await assert.rejects(loadSurvey(db.api), /คำตอบ_กลุ่ม1/);
});

test('บันทึกคำตอบ ไม่นับข้อที่ไม่เกี่ยวข้อง และกันส่งซ้ำ', async () => {
  const db = fakeSheets();
  const survey = await loadSurvey(db.api);
  const payload = { id: id(1), group: 2, answers: { ...all('4'), 8: 'na' }, comment: '=1+1' };
  await saveResponse(db.api, survey, payload);
  await saveResponse(db.api, survey, payload);
  const rows = db.rows('คำตอบ_กลุ่ม2');
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[1].slice(1), [id(1), 2569, 4, 4, 4, 4, 4, 4, 4, 'ไม่เกี่ยวข้อง', 4, 4, '=1+1', 36, 9]);
});

test('ปฏิเสธคำตอบที่ไม่ครบ ไม่ถูกต้อง หรือกลุ่มที่ปิดแล้ว', async () => {
  const db = fakeSheets();
  const survey = await loadSurvey(db.api);
  const bad = (p, re) => assert.rejects(saveResponse(db.api, survey, p), re);
  await bad(null, /ไม่พบ/);
  await bad({ id: id(1), group: 1, answers: {} }, /ข้อ 1/);
  await bad({ id: id(1), group: 1, answers: all(6) }, /ข้อ 1/);
  await bad({ id: id(1), group: 1, answers: all('na') }, /ข้อ 1/);
  await bad({ id: 'x', group: 1, answers: all(5) }, /ไม่ถูกต้อง/);
  survey.groups[0].open = false;
  await bad({ id: id(1), group: 1, answers: all(5) }, /ปิดรับ/);
  assert.equal(db.rows('คำตอบ_กลุ่ม1').length, 1);
});

test('เวลาเป็นเวลาไทย', () => {
  assert.equal(bangkokSerial(new Date('2026-01-01T17:00:00Z')), 46024); // 2 ม.ค. 2026 00:00 น. ไทย
});
