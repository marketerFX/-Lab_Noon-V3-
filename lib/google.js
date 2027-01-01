import { JWT } from 'google-auth-library';

/** ข้อผิดพลาดที่แสดงข้อความให้ผู้ใช้เห็นได้ */
export class SurveyError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

let client;

/** รับได้ทั้งรหัสและ URL ของชีต */
export function spreadsheetId() {
  const value = process.env.SPREADSHEET_ID;
  return value.match(/\/d\/([\w-]+)/)?.[1] ?? value.trim();
}

/** เรียก Google Sheets API ของชีตฐานข้อมูล */
export async function sheetsApi(path, data) {
  const { SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_KEY } = process.env;
  if (!SPREADSHEET_ID || !GOOGLE_SERVICE_ACCOUNT_KEY) {
    throw new SurveyError('ระบบยังตั้งค่าไม่ครบ: ต้องมี SPREADSHEET_ID และ GOOGLE_SERVICE_ACCOUNT_KEY', 500);
  }
  if (!client) {
    let key;
    try {
      key = JSON.parse(GOOGLE_SERVICE_ACCOUNT_KEY);
    } catch {
      // ไม่ส่งต่อ error เดิม เพราะข้อความอาจมีบางส่วนของกุญแจ
      throw new SurveyError('GOOGLE_SERVICE_ACCOUNT_KEY ไม่ใช่ JSON ที่ถูกต้อง ให้วางเนื้อหาไฟล์กุญแจทั้งไฟล์', 500);
    }
    client = new JWT({ email: key.client_email, key: key.private_key, scopes: ['https://www.googleapis.com/auth/spreadsheets'] });
  }
  try {
    const res = await client.request({
      url: `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId()}${path}`,
      method: data ? 'POST' : 'GET',
      data
    });
    return res.data;
  } catch (err) {
    const status = err.response?.status ?? err.status;
    console.error('Sheets API', status, err.response?.data?.error?.message ?? err.message);
    if (/invalid_grant|invalid_client/.test(err.message)) {
      throw new SurveyError('Google ไม่ยอมรับกุญแจใน GOOGLE_SERVICE_ACCOUNT_KEY: กุญแจอาจถูกลบหรือคัดลอกมาไม่ครบ', 500);
    }
    if (status === 403 || status === 404) {
      throw new SurveyError('ระบบเปิด Google Sheet ไม่ได้: ตรวจรหัสชีต การเปิดใช้ Google Sheets API และการแชร์ชีตให้ service account เป็นผู้แก้ไข', 500);
    }
    if (status === 429) throw new SurveyError('มีผู้ใช้งานพร้อมกันจำนวนมาก กรุณารอสักครู่แล้วลองอีกครั้ง', 503);
    throw err;
  }
}
