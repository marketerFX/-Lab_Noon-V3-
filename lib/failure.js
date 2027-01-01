import { SurveyError } from './google.js';

/** ตอบกลับข้อผิดพลาด แสดงเฉพาะข้อความที่ตั้งใจให้ผู้ใช้เห็น */
export function failure(err) {
  const known = err instanceof SurveyError;
  if (!known) console.error(err.stack);
  return Response.json(
    { ok: false, message: known ? err.message : 'ระบบขัดข้อง กรุณาลองอีกครั้ง' },
    { status: known ? err.status : 500, headers: { 'cache-control': 'no-store' } }
  );
}
