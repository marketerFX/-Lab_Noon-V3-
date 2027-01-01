import { SurveyError, sheetsApi } from '../lib/google.js';
import { loadSurvey, saveResponse } from '../lib/survey.js';

// Google จำกัดการอ่านต่อนาที จึงจำค่าตั้งและคำถามไว้ 30 วินาที
const TTL = 30_000;
let cached;

async function survey() {
  if (!cached || Date.now() - cached.at > TTL) cached = { at: Date.now(), value: await loadSurvey(sheetsApi) };
  return cached.value;
}

export async function GET() {
  try {
    const { year, groups } = await survey();
    return Response.json({ ok: true, year, groups }, { headers: { 'cache-control': 'public, max-age=0, s-maxage=30' } });
  } catch (err) {
    return failure(err);
  }
}

export async function POST(request) {
  try {
    const payload = await request.json().catch(() => { throw new SurveyError('ข้อมูลไม่ถูกต้อง'); });
    await saveResponse(sheetsApi, await survey(), payload);
    return Response.json({ ok: true });
  } catch (err) {
    return failure(err);
  }
}

function failure(err) {
  const known = err instanceof SurveyError;
  if (!known) console.error(err.stack);
  return Response.json(
    { ok: false, message: known ? err.message : 'ระบบขัดข้อง กรุณาลองอีกครั้ง' },
    { status: known ? err.status : 500, headers: { 'cache-control': 'no-store' } }
  );
}
