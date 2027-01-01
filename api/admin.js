import { failure } from '../lib/failure.js';
import { SurveyError, sheetsApi, spreadsheetId } from '../lib/google.js';
import { loadResults } from '../lib/results.js';
import { checkPassword, saveSettings } from '../lib/settings.js';
import { loadSurvey } from '../lib/survey.js';

async function handle(request, action) {
  try {
    checkPassword(request.headers.get('authorization'));
    const survey = await loadSurvey(sheetsApi);
    await action?.(survey);
    const current = action ? await loadSurvey(sheetsApi) : survey;
    const { year, groups } = current;
    const asked = Number(new URL(request.url).searchParams.get('year'));
    const results = await loadResults(sheetsApi, current, Number.isInteger(asked) && asked > 0 ? asked : year);
    return Response.json(
      { ok: true, year, groups, results, sheetUrl: `https://docs.google.com/spreadsheets/d/${spreadsheetId()}/edit` },
      { headers: { 'cache-control': 'no-store' } }
    );
  } catch (err) {
    // หน่วงเมื่อรหัสผิด ให้การเดารหัสช้าลง
    if (err.status === 401) await new Promise((r) => setTimeout(r, 1000));
    return failure(err);
  }
}

export const GET = (request) => handle(request);

export const POST = (request) => handle(request, async (survey) => {
  const changes = await request.json().catch(() => { throw new SurveyError('ข้อมูลไม่ถูกต้อง'); });
  await saveSettings(sheetsApi, survey, changes);
});
