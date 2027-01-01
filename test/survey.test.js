import assert from 'node:assert/strict';
import test from 'node:test';
import { bangkokSerial, loadSurvey, saveResponse } from '../lib/survey.js';
import { fakeSheets } from './fake-sheets.js';

const id = (n) => `response-id-${String(n).padStart(8, '0')}`;
const who = { gender: 'หญิง', age: '30-39 ปี', type: 'ญาติผู้รับบริการ' };
const all = (v) => Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, v]));

test('ชีตว่างถูกสร้างครบทุกแท็บ และไม่สร้างซ้ำ', async () => {
  const db = fakeSheets();
  const survey = await loadSurvey(db.api);
  assert.deepEqual(db.tabs.map((t) => t.title), ['คำตอบ_กลุ่ม1', 'คำตอบ_กลุ่ม2', 'คำตอบ_กลุ่ม3', 'ตั้งค่า', 'คำถาม', 'สรุปผล', 'เทียบรายปี', 'ข้อมูลผู้ตอบ']);
  assert.equal(survey.year, 2569);
  assert.deepEqual(survey.groups.map((g) => g.questions.length), [10, 10, 10]);
  await loadSurvey(db.api);
  assert.equal(db.tabs.length, 8);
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

test('ชีตเดิมที่ยังไม่มีคอลัมน์ข้อมูลผู้ตอบถูกเพิ่มให้ คำตอบเก่าไม่หาย', async () => {
  const db = fakeSheets();
  await loadSurvey(db.api);
  const answers = db.tabs[0];
  db.tabs.pop();
  answers.columns = 16;
  answers.rows[0].length = 16;
  answers.rows.push(Array(16).fill('เดิม'));
  const survey = await loadSurvey(db.api);
  assert.deepEqual(answers.rows[0].slice(15), ['จำนวนข้อที่ให้คะแนน', 'เพศ', 'ช่วงอายุ', 'ประเภทผู้ตอบ']);
  assert.deepEqual(answers.rows[1], Array(16).fill('เดิม'));
  assert.equal(answers.columns, 19);
  await saveResponse(db.api, survey, { id: id(1), group: 1, answers: { ...all(5), ...who } });
  assert.deepEqual(answers.rows[2].slice(14), [50, 10, 'หญิง', '30-39 ปี', 'ญาติผู้รับบริการ']);
});

test('ไม่เขียนทับคอลัมน์ที่ผู้ใช้เพิ่มเอง', async () => {
  const db = fakeSheets();
  await loadSurvey(db.api);
  db.tabs.pop();
  db.tabs[0].rows[0][16] = 'หมายเหตุ';
  await assert.rejects(loadSurvey(db.api), /คอลัมน์ Q/);
  assert.equal(db.tabs[0].rows[0][16], 'หมายเหตุ');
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
  await bad({ id: id(1), group: 1, answers: who }, /ข้อ 1/);
  await bad({ id: id(1), group: 1, answers: { ...who, ...all(6) } }, /ข้อ 1/);
  await bad({ id: id(1), group: 1, answers: { ...who, ...all('na') } }, /ข้อ 1/);
  await bad({ id: id(1), group: 1, answers: all(5) }, /เลือกเพศ/);
  await bad({ id: id(1), group: 1, answers: { ...who, ...all(5), age: '=1+1' } }, /เลือกช่วงอายุ/);
  await bad({ id: 'x', group: 1, answers: all(5) }, /ไม่ถูกต้อง/);
  survey.groups[0].open = false;
  await bad({ id: id(1), group: 1, answers: all(5) }, /ปิดรับ/);
  assert.equal(db.rows('คำตอบ_กลุ่ม1').length, 1);
});

test('เวลาเป็นเวลาไทย', () => {
  assert.equal(bangkokSerial(new Date('2026-01-01T17:00:00Z')), 46024); // 2 ม.ค. 2026 00:00 น. ไทย
});

test('อัปเกรดแท็บสรุปผลเดิมให้แยกรอบ โดยไม่ทับข้อมูลของผู้ใช้', async () => {
  const db = fakeSheets();
  await loadSurvey(db.api);
  const rows = db.rows('สรุปผล');
  const upgraded = JSON.stringify(rows);
  const old = () => { rows[2] = []; for (let r = 3; r < 8; r++) rows[r].length = 6; };

  old();
  await loadSurvey(db.api);
  assert.equal(JSON.stringify(rows), upgraded);

  // ผู้ใช้เลือกรอบไว้แล้ว ต้องไม่ถูกเขียนทับ
  rows[2][1] = 'รอบที่ 2 (เม.ย.-ก.ย.)';
  await loadSurvey(db.api);
  assert.equal(rows[2][1], 'รอบที่ 2 (เม.ย.-ก.ย.)');
  // ชีตที่มีสูตรรุ่นก่อน ได้สูตรใหม่โดยคงรอบที่เลือกไว้
  rows[2][2] = 'เลือกรอบที่ต้องการดูในช่องสีเหลือง';
  rows[4][6] = '=สูตรเก่า';
  await loadSurvey(db.api);
  assert.equal(JSON.stringify(rows), upgraded.replace('"ทั้งปี"', '"รอบที่ 2 (เม.ย.-ก.ย.)"'));

  // ข้อความที่ผู้ใช้พิมพ์เองในแท็บที่แยกรอบแล้วต้องไม่ถูกทับ
  for (const [r, c, hint] of [[4, 7, 'เลือกรอบที่ต้องการดูในช่องสีเหลือง'], [2, 7, 'เลือกรอบที่ต้องการดูในช่องสีเหลือง'], [2, 2, 'บันทึกของฉัน']]) {
    const before = rows[r][c];
    const hintBefore = rows[2][2];
    rows[2][2] = hint;
    rows[r][c] = '#บันทึกของฉัน';
    const untouched = JSON.stringify(rows);
    await loadSurvey(db.api);
    assert.equal(JSON.stringify(rows), untouched);
    rows[r][c] = before;
    rows[2][2] = hintBefore;
  }

  old();
  rows[4][7] = 'บันทึกของฉัน';
  await loadSurvey(db.api);
  assert.equal(rows[4][7], 'บันทึกของฉัน');
  assert.equal(rows[2].length, 0);

  // เขียนชีตไม่สำเร็จ แบบสอบถามยังต้องเปิดได้
  old();
  const broken = (path, data) => { if (data) throw new Error('quota'); return db.api(path); };
  assert.equal((await loadSurvey(broken)).groups.length, 3);
});

test('ส่งรหัสเดียวกันพร้อมกันได้แถวเดียว และไม่รับคะแนนผิดชนิด', async () => {
  const db = fakeSheets();
  const survey = await loadSurvey(db.api);
  const payload = (v) => ({ id: 'same-response-id-01', group: 3, answers: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, v])) });
  for (const bad of [true, [3], '', null, 6]) await assert.rejects(saveResponse(db.api, survey, payload(bad)), /กรุณาตอบข้อ 1/);
  await Promise.all([saveResponse(db.api, survey, payload('4')), saveResponse(db.api, survey, payload('4'))]);
  await saveResponse(db.api, survey, payload('4'));
  assert.equal(db.rows('คำตอบ_กลุ่ม3').length, 2);
});
