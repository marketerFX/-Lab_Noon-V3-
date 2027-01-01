import assert from 'node:assert/strict';
import test from 'node:test';
import { checkPassword, saveSettings } from '../lib/settings.js';
import { loadSurvey } from '../lib/survey.js';
import { fakeSheets } from './fake-sheets.js';

const PASSWORD = 'รหัส-ทดสอบ-12345';

test('รหัสผ่าน: ไม่ตั้งหรือสั้นไปต้องปิดหน้าแอดมิน รหัสผิดต้องปฏิเสธ', () => {
  assert.throws(() => checkPassword('Bearer ', ''), { status: 503 });
  assert.throws(() => checkPassword('Bearer short', 'short'), { status: 503 });
  for (const header of [null, '', 'Bearer ', 'Bearer wrong', 'Bearer %', `Bearer ${encodeURIComponent(PASSWORD)}x`]) {
    assert.throws(() => checkPassword(header, PASSWORD), { status: 401 });
  }
  checkPassword(`Bearer ${encodeURIComponent(PASSWORD)}`, PASSWORD);
});

test('บันทึกเฉพาะค่าที่เปลี่ยน', async () => {
  const db = fakeSheets();
  const survey = await loadSurvey(db.api);
  const before = structuredClone(db.rows('คำถาม'));
  await saveSettings(db.api, survey, { year: 2570, groups: [
    { id: 2, open: false, questions: [{ no: 3, text: ' =1+1\n คำถามใหม่ ', allowNa: true }] },
    { id: 3, questions: [{ no: 10, text: '', allowNa: false }] }
  ] });
  const after = await loadSurvey(db.api);
  assert.equal(after.year, 2570);
  assert.deepEqual(after.groups.map((g) => g.open), [true, false, true]);
  assert.deepEqual(after.groups.map((g) => g.questions.length), [10, 10, 9]);
  assert.deepEqual(after.groups[1].questions[2], { no: 3, text: '=1+1 คำถามใหม่', allowNa: true });
  const changed = db.rows('คำถาม').flatMap((r, i) => (r.join() === before[i].join() ? [] : [i]));
  assert.deepEqual(changed, [13, 30]);
});

test('ปฏิเสธค่าที่ไม่ถูกต้องโดยไม่เขียนอะไรเลย', async () => {
  const db = fakeSheets();
  const survey = await loadSurvey(db.api);
  const before = JSON.stringify(db.tabs);
  const blank = Array.from({ length: 10 }, (_, i) => ({ no: i + 1, text: ' ' }));
  for (const [changes, message] of [
    [null, /ไม่มีค่าที่เปลี่ยน/], [{ year: 2026 }, /พ\.ศ\./], [{ year: '2570' }, /พ\.ศ\./], [{ year: null }, /พ\.ศ\./],
    [{ year: 2570, groups: [{ id: 9, open: true }] }, /ไม่พบกลุ่ม/], [{ groups: [{ id: 1, open: 'x' }] }, /สถานะ/],
    [{ groups: [{ id: 1, questions: [{ no: 11, text: 'x' }] }] }, /ไม่ถูกต้อง/], [{ groups: [{ id: 1, questions: [{ no: 1, text: 'x'.repeat(501) }] }] }, /ยาวเกิน/],
    [{ groups: [{ id: 1, questions: blank }] }, /อย่างน้อย 1/]
  ]) await assert.rejects(saveSettings(db.api, survey, changes), message);
  assert.equal(JSON.stringify(db.tabs), before);
});
