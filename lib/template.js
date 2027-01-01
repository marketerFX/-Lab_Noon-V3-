// โครงสร้างฐานข้อมูลเริ่มต้น ใช้ครั้งเดียวตอนชีตยังว่าง หลังจากนั้นให้แก้ในแท็บ "ตั้งค่า" และ "คำถาม"
export const SETTINGS = 'ตั้งค่า';
export const QUESTIONS = 'คำถาม';
export const RESPONSES = 'คำตอบ_กลุ่ม';
export const MAX_QUESTIONS = 10;
export const SUMMARY = 'สรุปผล';
const YEARS = 'เทียบรายปี';
export const RESPONDENTS = 'ข้อมูลผู้ตอบ';
const START_YEAR = 2569;

// รอบประเมิน แบ่งตามเดือนที่ตอบ ต้องตรงกับ round() ใน lib/results.js
export const ROUND_LABEL = 'รอบประเมิน';
export const ROUNDS = ['รอบที่ 1 (ต.ค.-มี.ค.)', 'รอบที่ 2 (เม.ย.-ก.ย.)'];
const WHOLE_YEAR = 'ทั้งปี';
// เมื่อแก้สูตรใน buildRounds ให้เปลี่ยนข้อความนี้ และย้ายข้อความเดิมไปไว้ใน OLD_ROUND_HINTS ชีตที่ใช้อยู่จะได้สูตรใหม่ให้เอง
export const ROUND_HINT = 'เลือกรอบในช่องสีเหลือง (แบ่งตามวันที่ตอบ)';
export const OLD_ROUND_HINTS = ['เลือกรอบที่ต้องการดูในช่องสีเหลือง'];
export const ROUND_COLUMNS = ['จำนวนผู้ตอบ', 'ค่าเฉลี่ย', 'ร้อยละ'];

// ข้อมูลผู้ตอบ ถามเฉพาะกลุ่มผู้รับบริการ เก็บต่อท้ายคอลัมน์เดิมตั้งแต่คอลัมน์ Q
export const FIELDS_GROUP = 1;
export const FIELDS_START = 16;
export const FIELDS = [
  { key: 'gender', label: 'เพศ', options: ['ชาย', 'หญิง', 'ไม่ระบุ'] },
  { key: 'age', label: 'ช่วงอายุ', options: ['ต่ำกว่า 20 ปี', '20-29 ปี', '30-39 ปี', '40-49 ปี', '50-59 ปี', '60 ปีขึ้นไป'] },
  { key: 'type', label: 'ประเภทผู้ตอบ', options: ['ผู้รับบริการ', 'ญาติผู้รับบริการ'] }
];

const GROUPS = [
  { id: 1, name: 'ผู้รับบริการ', type: 'ลูกค้าภายนอก', color: '#B3262E', questions: [
    'ห้องเจาะเลือดมีขั้นตอนการให้บริการที่ชัดเจน เข้าใจง่าย',
    'เจ้าหน้าที่ห้องตรวจเลือดให้บริการด้วยความเต็มใจ ยิ้มแย้มแจ่มใส แก่ท่าน',
    'การให้บริการเป็นไปตามลำดับคิวหมายเลขก่อน-หลัง',
    'มีการให้คำแนะนำและข้อมูลเกี่ยวกับการให้บริการแก่ท่าน',
    'ท่านได้รับการบริการที่สะดวก รวดเร็ว จากเจ้าหน้าที่ห้องตรวจเลือด',
    'ผลการตรวจเลือดของท่านที่ได้รับการตรวจจากโรงพยาบาลพานทองมีความถูกต้อง น่าเชื่อถือ',
    'ท่านได้รับแจ้งผลการตรวจเลือดเป็นไปตามเวลาที่เหมาะสม',
    'ห้องตรวจเลือดมีสถานที่สะอาด สวยงาม สิ่งแวดล้อมเหมาะสม',
    'พื้นที่รับบริการของห้องตรวจเลือดมีที่นั่งเพียงพอ สถานที่ไม่แออัด',
    'ท่านมีความพึงพอใจต่อการให้บริการของเจ้าหน้าที่ห้องตรวจเลือดโดยภาพรวม ระดับใด'
  ] },
  { id: 2, name: 'เจ้าหน้าที่ แพทย์-พยาบาล', type: 'ลูกค้าภายใน', color: '#6B3FA0', questions: [
    'การส่งตัวอย่างตรวจและรับรายงานผลการตรวจวิเคราะห์ มีความสะดวก รวดเร็ว',
    'เจ้าหน้าที่มีพฤติกรรมการให้บริการที่ดี เต็มใจให้บริการ',
    'เจ้าหน้าที่ให้ข้อมูลและการตอบคำถาม ครบถ้วนถูกต้อง เป็นประโยชน์',
    'การรายงานผลการตรวจวิเคราะห์ครบถ้วน ถูกต้อง เป็นไปตามระยะเวลาที่กำหนด',
    'ผลการตรวจมีความน่าเชื่อถือที่สามารถนำไปใช้ประกอบการวินิจฉัยได้',
    'รายการตรวจวิเคราะห์ที่เปิดให้บริการเหมาะสม เพียงพอและเป็นประโยชน์ต่อการวินิจฉัยโรคผู้ป่วย',
    'รายการค่าวิกฤติที่กำหนดมีความเหมาะสมและเป็นประโยชน์ในการรักษาผู้ป่วย',
    'การเบิก-จ่ายวัสดุวิทยาศาสตร์ไปยังหน่วยของท่านได้รับครบถ้วน ทันเวลา (เฉพาะพยาบาล-ผู้ช่วยพยาบาลตอบข้อนี้)',
    'ห้องปฏิบัติการมีการจัดพื้นที่ให้บริการที่สามารถอำนวยความสะดวกให้อย่างเหมาะสมและเป็นสัดส่วน',
    'ท่านมีความพึงพอใจต่อการให้บริการของกลุ่มงานเทคนิคการแพทย์โดยภาพรวม ระดับใด'
  ] },
  { id: 3, name: 'เจ้าหน้าที่ รพ.สต.', type: 'ลูกค้าภายนอก', color: '#1F7A4D', questions: [
    'คู่มือการเก็บสิ่งส่งตรวจและการให้บริการทางห้องปฏิบัติการมีรายละเอียดชัดเจน เข้าใจง่าย',
    'ท่านได้รับรายงานผลการตรวจ ตามระยะเวลาที่กำหนด',
    'ท่านได้รับรายงานผลการตรวจวิเคราะห์ด้วยวิธีการที่สะดวก มีการรักษาความลับของผู้ป่วย',
    'เจ้าหน้าที่ห้องปฏิบัติการให้บริการด้วยความเต็มใจ ยิ้มแย้มแจ่มใส แก่ท่าน',
    'เจ้าหน้าที่ให้คำแนะนำและตอบข้อซักถามทางวิชาการด้านห้องปฏิบัติการให้แก่ท่านได้เป็นอย่างดี',
    'การรับตัวอย่างโดยรถของโรงพยาบาลมีความเหมาะสมและทำให้ท่านได้รับความสะดวกมากขึ้น',
    'ท่านได้รับการสนับสนุนวิชาการ การสร้างความเข้าใจ ความร่วมมือ ในการพัฒนาระบบคุณภาพงานห้องปฏิบัติการทางการแพทย์ตามมาตรฐานหน่วยบริการปฐมภูมิ',
    'การเบิก-จ่ายวัสดุวิทยาศาสตร์ไปยังหน่วยของท่านได้รับครบถ้วน ทันเวลา',
    'ห้องปฏิบัติการมีการจัดพื้นที่ให้บริการที่สามารถอำนวยความสะดวกให้อย่างเหมาะสมและเป็นสัดส่วน',
    'ท่านมีความพึงพอใจต่อการให้บริการของกลุ่มงานเทคนิคการแพทย์โดยภาพรวม ระดับใด'
  ] }
];

export const REQUIRED_TABS = [...GROUPS.map((g) => RESPONSES + g.id), SETTINGS, QUESTIONS];
export const ALL_TABS = [...REQUIRED_TABS, SUMMARY, YEARS];

/** รายการคำสั่ง batchUpdate ที่สร้างทุกแท็บ Google ทำทั้งชุดหรือไม่ทำเลย จึงไม่มีแท็บค้างครึ่งทาง */
export function buildRequests() {
  const tabs = ALL_TABS.map((title, i) => new Tab(title, 1001 + i));
  const [r1, r2, r3, settings, questions, summary, years] = tabs;
  [r1, r2, r3].forEach((tab, i) => buildResponses(tab, GROUPS[i]));
  buildSettings(settings);
  buildQuestions(questions);
  buildSummary(summary);
  buildYears(years);
  // สร้างแท็บให้ครบก่อน เพราะสูตรอ้างข้ามแท็บ
  return [...tabs.map((t) => t.addRequest()), ...tabs.flatMap((t) => t.requests)];
}

/** คำสั่งเพิ่มคอลัมน์ข้อมูลผู้ตอบและแท็บสรุป ใช้ได้ทั้งชีตใหม่และชีตที่สร้างไว้ก่อนมีช่องเหล่านี้ */
export function buildRespondentRequests(sheetId, columnCount) {
  const answers = new Tab(RESPONSES + FIELDS_GROUP, sheetId);
  const missing = FIELDS_START + FIELDS.length - columnCount;
  if (missing > 0) answers.requests.push({ appendDimension: { sheetId, dimension: 'COLUMNS', length: missing } });
  const { color } = GROUPS.find((g) => g.id === FIELDS_GROUP);
  answers.put(1, FIELDS_START + 1, [FIELDS.map((f) => f.label)], { bold: true, color: '#ffffff', background: color, align: 'CENTER', wrap: true });
  answers.widths(FIELDS.map(() => 120), FIELDS_START);

  const summary = new Tab(RESPONDENTS, 1001 + ALL_TABS.length);
  buildRespondents(summary, color);
  return [...answers.requests, summary.addRequest(), ...summary.requests];
}

/** คำสั่งเพิ่มการแยกรอบในแท็บสรุปผลที่สร้างไว้ก่อนมีรอบประเมิน เขียนซ้ำได้ผลเท่าเดิม */
export function buildRoundRequests(sheetId, selected) {
  const tab = new Tab(SUMMARY, sheetId);
  buildRounds(tab, selected);
  tab.requests.push({ updateSheetProperties: { properties: { sheetId, gridProperties: { frozenRowCount: 3 } }, fields: 'gridProperties.frozenRowCount' } });
  return tab.requests;
}

const rgb = (hex) => ({ rgbColor: Object.fromEntries(['red', 'green', 'blue']
  .map((name, i) => [name, parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255])) });

const cellValue = (v) => {
  if (v === '') return {};
  if (typeof v === 'number') return { numberValue: v };
  return v.startsWith('=') ? { formulaValue: v } : { stringValue: v };
};

class Tab {
  constructor(title, sheetId) {
    Object.assign(this, { title, sheetId, frozen: 0, requests: [] });
  }

  addRequest() {
    return { addSheet: { properties: { sheetId: this.sheetId, title: this.title, gridProperties: { rowCount: 200, columnCount: 16, frozenRowCount: this.frozen } } } };
  }

  range(row, col, rows = 1, cols = 1) {
    return { sheetId: this.sheetId, startRowIndex: row - 1, endRowIndex: row - 1 + rows, startColumnIndex: col - 1, endColumnIndex: col - 1 + cols };
  }

  /** เขียนค่าเริ่มที่ row, col (นับจาก 1) แล้วจัดรูปแบบทั้งช่วง */
  put(row, col, values, style) {
    this.requests.push({ updateCells: {
      start: { sheetId: this.sheetId, rowIndex: row - 1, columnIndex: col - 1 },
      rows: values.map((r) => ({ values: r.map((v) => ({ userEnteredValue: cellValue(v) })) })),
      fields: 'userEnteredValue'
    } });
    if (style) this.style(row, col, values.length, values[0].length, style);
  }

  style(row, col, rows, cols, { bold, size, color, background, align, wrap, number }) {
    const format = {};
    const fields = [];
    const set = (key, value) => { format[key] = value; fields.push(`userEnteredFormat.${key}`); };
    if (bold || size || color) {
      set('textFormat', { ...(bold && { bold }), ...(size && { fontSize: size }), ...(color && { foregroundColorStyle: rgb(color) }) });
    }
    if (background) set('backgroundColorStyle', rgb(background));
    if (align) set('horizontalAlignment', align);
    if (wrap) { set('wrapStrategy', 'WRAP'); set('verticalAlignment', 'MIDDLE'); }
    if (number) set('numberFormat', { type: number.endsWith('%') ? 'PERCENT' : 'NUMBER', pattern: number });
    this.requests.push({ repeatCell: { range: this.range(row, col, rows, cols), cell: { userEnteredFormat: format }, fields: fields.join(',') } });
  }

  title1(text) {
    this.put(1, 1, [[text]], { bold: true, size: 14 });
  }

  header(row, labels, background = '#33475b') {
    this.put(row, 1, [labels], { bold: true, color: '#ffffff', background, align: 'CENTER', wrap: true });
  }

  input(row, col, rows = 1) {
    this.style(row, col, rows, 1, { bold: true, background: '#fff6d6', align: 'LEFT' });
  }

  widths(sizes, start = 0) {
    sizes.forEach((pixelSize, i) => this.requests.push({ updateDimensionProperties: {
      range: { sheetId: this.sheetId, dimension: 'COLUMNS', startIndex: start + i, endIndex: start + i + 1 },
      properties: { pixelSize }, fields: 'pixelSize'
    } }));
  }
}

function buildResponses(tab, group) {
  const numbers = Array.from({ length: MAX_QUESTIONS }, (_, i) => `ข้อ ${i + 1}`);
  tab.header(1, ['วันเวลาที่ตอบ', 'รหัสคำตอบ', 'ปีงบประมาณ', ...numbers, 'ข้อเสนอแนะ', 'คะแนนรวม', 'จำนวนข้อที่ให้คะแนน'], group.color);
  tab.widths([140, 120, 100, ...numbers.map(() => 65), 420, 90, 110]);
  tab.frozen = 1;
}

function buildSettings(tab) {
  tab.title1('ตั้งค่าแบบสอบถาม (แก้เฉพาะช่องสีเหลือง)');
  tab.put(2, 1, [['ปีงบประมาณ', START_YEAR, 'คำตอบที่ส่งเข้ามาจะถูกบันทึกเป็นปีนี้']]);
  tab.input(2, 2);
  tab.header(5, ['กลุ่ม', 'ชื่อกลุ่ม', 'ประเภท', 'สถานะ']);
  tab.put(6, 1, GROUPS.map((g) => [g.id, g.name, g.type, 'เปิด']));
  tab.input(6, 4, 3);
  tab.requests.push({ setDataValidation: {
    range: tab.range(6, 4, 3),
    rule: { condition: { type: 'ONE_OF_LIST', values: [{ userEnteredValue: 'เปิด' }, { userEnteredValue: 'ปิด' }] }, strict: true, showCustomUi: true }
  } });
  tab.put(10, 1, [['เริ่มรอบใหม่แต่ละปี']], { bold: true });
  tab.put(11, 1, [
    ['1. เปลี่ยนปีงบประมาณในช่อง B2'],
    ['2. ตั้งสถานะกลุ่มที่จะเก็บข้อมูลเป็น "เปิด" และเปลี่ยนเป็น "ปิด" เมื่อจบรอบ'],
    ['3. ใช้ลิงก์และ QR เดิมได้ทุกปี ไม่ต้องลบคำตอบปีเก่า ดูผลที่แท็บ สรุปผล และ เทียบรายปี'],
    ['แก้ข้อความคำถามได้ที่แท็บ คำถาม (สูงสุดกลุ่มละ 10 ข้อ) ห้ามเปลี่ยนชื่อแท็บหรือสลับลำดับคอลัมน์และแถว']
  ]);
  tab.widths([110, 220, 250, 90]);
}

function buildQuestions(tab) {
  tab.header(1, ['กลุ่ม', 'ข้อ', 'ข้อความคำถาม', 'มีตัวเลือก "ไม่เกี่ยวข้อง"']);
  tab.put(2, 1, GROUPS.flatMap((g) => g.questions.map((text, i) => [g.id, i + 1, text, g.id === 2 && i === 7 ? 'ใช่' : ''])), { wrap: true });
  tab.widths([60, 60, 720, 150]);
  tab.frozen = 1;
}

function buildSummary(tab) {
  tab.title1('สรุปผลความพึงพอใจของผู้รับบริการ กลุ่มงานเทคนิคการแพทย์ (LAB) โรงพยาบาลพานทอง');
  tab.put(2, 1, [['ปีงบประมาณ', `='${SETTINGS}'!B2`, 'พิมพ์ปีอื่นทับช่องสีเหลืองเพื่อดูผลย้อนหลัง']]);
  tab.input(2, 2);

  tab.header(4, ['กลุ่ม', 'กลุ่มเป้าหมาย', 'จำนวนผู้ตอบ', 'ค่าเฉลี่ย', 'ร้อยละ', 'ระดับ']);
  tab.put(5, 1, [
    ...GROUPS.map((g, i) => [g.id, `='${SETTINGS}'!B${6 + i}`, '', '', percent(`D${5 + i}`), level(`D${5 + i}`)]),
    ['รวม', 'ทุกกลุ่ม (ถ่วงน้ำหนักตามจำนวนคำตอบ)', '=SUM(C5:C7)', '', percent('D8'), level('D8')]
  ], { wrap: true });
  tab.style(5, 4, 4, 1, { number: '0.00' });
  tab.style(5, 5, 4, 1, { number: '0.0%' });
  tab.style(8, 1, 1, 6, { bold: true, background: '#e6ebf0' });

  GROUPS.forEach((g, i) => {
    const top = 10 + i * 14;
    tab.put(top, 1, [[`="กลุ่ม ${g.id}: "&'${SETTINGS}'!B${6 + i}`]], { bold: true, size: 13, color: g.color });
    tab.header(top + 1, ['ข้อ', 'คำถาม', 'จำนวนผู้ตอบ', 'มากที่สุด (5)', 'มาก (4)', 'ปานกลาง (3)', 'น้อย (2)', 'น้อยที่สุด (1)',
      'ค่าเฉลี่ย', 'S.D.', 'ร้อยละ', 'ระดับ'], g.color);
    tab.put(top + 2, 1, Array.from({ length: MAX_QUESTIONS }, (_, n) => {
      const r = top + 2 + n;
      return [
        n + 1,
        `='${QUESTIONS}'!C${2 + i * MAX_QUESTIONS + n}&""`,
        `=SUM(D${r}:H${r})`,
        '', '', '', '', '', // สูตรนับคะแนนอยู่ใน buildRounds
        `=IF(C${r}=0,"",(5*D${r}+4*E${r}+3*F${r}+2*G${r}+H${r})/C${r})`,
        `=IF(C${r}<2,"",SQRT(MAX(0,(25*D${r}+16*E${r}+9*F${r}+4*G${r}+H${r}-C${r}*I${r}^2)/(C${r}-1))))`,
        percent(`I${r}`),
        level(`I${r}`)
      ];
    }), { wrap: true });
    tab.style(top + 2, 9, MAX_QUESTIONS, 2, { number: '0.00' });
    tab.style(top + 2, 11, MAX_QUESTIONS, 1, { number: '0.0%' });
    tab.requests.push({ addConditionalFormatRule: { index: 0, rule: {
      ranges: [tab.range(top + 2, 9, MAX_QUESTIONS)],
      booleanRule: {
        condition: { type: 'NUMBER_BETWEEN', values: [{ userEnteredValue: '0.01' }, { userEnteredValue: '3.4049' }] },
        format: { backgroundColorStyle: rgb('#f8d3d5') }
      }
    } } });
  });
  tab.put(52, 1, [
    ['เกณฑ์แปลผลค่าเฉลี่ย: 4.21-5.00 มากที่สุด | 3.41-4.20 มาก | 2.61-3.40 ปานกลาง | 1.81-2.60 น้อย | 1.00-1.80 น้อยที่สุด'],
    ['ร้อยละ = ค่าเฉลี่ย / 5 x 100 | ช่องสีแดง = ค่าเฉลี่ยต่ำกว่าระดับ "มาก" | คำตอบ "ไม่เกี่ยวข้อง" ไม่ถูกนำมาคำนวณ']
  ]);
  tab.widths([95, 460, 90, 85, 85, 85, 85, 85, 85, 70, 80, 95]);
  tab.frozen = 3;
  buildRounds(tab);
}

/** ช่องเลือกรอบ สูตรที่ขึ้นกับรอบ และตารางเทียบสองรอบทางขวาของตารางรวม */
function buildRounds(tab, chosen) {
  tab.put(3, 1, [[ROUND_LABEL, ROUNDS.includes(chosen) ? chosen : WHOLE_YEAR, ROUND_HINT]]);
  tab.input(3, 2);
  tab.requests.push({ setDataValidation: {
    range: tab.range(3, 2),
    rule: { condition: { type: 'ONE_OF_LIST', values: [WHOLE_YEAR, ...ROUNDS].map((userEnteredValue) => ({ userEnteredValue })) }, strict: true, showCustomUi: true }
  } });

  // ช่องที่ไม่ได้ขึ้นต้นว่า "รอบ" (รวมถึงช่องว่าง) = ทั้งปี
  const selected = GROUPS.map((g) => roundFormulas(g.id, `((LEFT($B$3,3)<>"รอบ")+(${roundOf(g.id)}=$B$3)>0)`));
  tab.put(5, 3, selected.map((s) => [s.people, mean([s])]));
  tab.put(8, 4, [[mean(selected)]]);
  GROUPS.forEach((g, i) => tab.put(12 + i * 14, 4, Array.from({ length: MAX_QUESTIONS }, (_, n) =>
    [5, 4, 3, 2, 1].map((score) => selected[i].scored(String.fromCharCode(68 + n), score))))); // ข้อ 1 อยู่คอลัมน์ D

  ROUNDS.forEach((label, i) => {
    const first = 7 + i * 3;
    const letter = (offset) => String.fromCharCode(64 + first + offset);
    const sums = GROUPS.map((g) => roundFormulas(g.id, `(${roundOf(g.id)}="${label}")`));
    tab.put(3, first, [[label]], { bold: true });
    tab.put(4, first, [ROUND_COLUMNS], { bold: true, color: '#ffffff', background: i ? '#0B6670' : '#33475b', align: 'CENTER', wrap: true });
    tab.put(5, first, [
      ...sums.map((s, k) => [s.people, mean([s]), percent(`${letter(1)}${5 + k}`)]),
      [`=SUM(${letter(0)}5:${letter(0)}7)`, mean(sums), percent(`${letter(1)}8`)]
    ]);
    tab.style(5, first + 1, 4, 1, { number: '0.00' });
    tab.style(5, first + 2, 4, 1, { number: '0.0%' });
    tab.style(8, first, 1, 3, { bold: true, background: '#e6ebf0' });
  });
}

/** รอบของแต่ละแถวคำตอบ คอลัมน์ A = วันที่ตอบ: ต.ค.-มี.ค. เลื่อนเดือนแล้วได้ 0-5 แถวที่ไม่มีวันที่ไม่อยู่ในรอบใด */
const roundOf = (groupId) => `IFERROR(IF(ISNUMBER(${column(groupId, 'A')}),IF(MOD(MONTH(${column(groupId, 'A')})+2,12)<6,"${ROUNDS[0]}","${ROUNDS[1]}"),""),"")`;

function roundFormulas(groupId, inRound) {
  const where = `(${column(groupId, 'C')}=$B$2)*${inRound}`;
  return {
    people: `=SUMPRODUCT(${where})`,
    total: `SUMPRODUCT(${where},${column(groupId, 'O')})`,
    count: `SUMPRODUCT(${where},${column(groupId, 'P')})`,
    scored: (letter, score) => `=SUMPRODUCT(${where}*(${column(groupId, letter)}=${score}))`
  };
}

function mean(sums) {
  const count = `(${sums.map((s) => s.count).join('+')})`;
  return `=IF(${count}=0,"",(${sums.map((s) => s.total).join('+')})/${count})`;
}

function buildYears(tab) {
  tab.title1('เปรียบเทียบผลความพึงพอใจรายปี');
  tab.header(3, ['ปีงบประมาณ', ...GROUPS.flatMap((g) => ['จำนวนผู้ตอบ', 'ค่าเฉลี่ย', 'ร้อยละ'].map((t) => `กลุ่ม ${g.id} ${t}`))]);
  tab.put(4, 1, Array.from({ length: 10 }, (_, i) => [START_YEAR + i, ...GROUPS.flatMap((g, k) => {
    const sums = sumFormulas(g.id, `$A${4 + i}`);
    return [sums.people, sums.mean, percent(`${String.fromCharCode(67 + k * 3)}${4 + i}`)];
  })]), { align: 'CENTER' });
  GROUPS.forEach((g, k) => {
    tab.style(3, 2 + k * 3, 1, 3, { background: g.color });
    tab.style(4, 3 + k * 3, 10, 1, { number: '0.00' });
    tab.style(4, 4 + k * 3, 10, 1, { number: '0.0%' });
  });
  tab.widths(Array(10).fill(105));
}

function buildRespondents(tab, color) {
  tab.title1('ข้อมูลผู้ตอบ กลุ่มผู้รับบริการ');
  tab.put(2, 1, [['ปีงบประมาณ', `='${SETTINGS}'!B2`, 'พิมพ์ปีอื่นทับช่องสีเหลืองเพื่อดูผลย้อนหลัง']]);
  tab.input(2, 2);
  tab.header(4, ['หัวข้อ', 'ตัวเลือก', 'จำนวนผู้ตอบ', 'สัดส่วนผู้ตอบ', 'ค่าเฉลี่ย', 'ร้อยละ', 'ระดับ'], color);
  const everyone = sumFormulas(FIELDS_GROUP, '$B$2').people.slice(1);
  const options = FIELDS.flatMap((f, i) => f.options.map((option) => [f.label, option, String.fromCharCode(65 + FIELDS_START + i)]));
  tab.put(5, 1, options.map(([label, option, letter], i) => {
    const r = 5 + i;
    const sums = sumFormulas(FIELDS_GROUP, '$B$2', `,${column(FIELDS_GROUP, letter)},$B${r}`);
    return [label, option, sums.people, `=IF(${everyone}=0,"",C${r}/${everyone})`, sums.mean, percent(`E${r}`), level(`E${r}`)];
  }));
  tab.style(5, 4, options.length, 1, { number: '0.0%' });
  tab.style(5, 5, options.length, 1, { number: '0.00' });
  tab.style(5, 6, options.length, 1, { number: '0.0%' });
  tab.widths([110, 150, 100, 110, 90, 90, 100]);
  tab.frozen = 4;
}

const column = (groupId, letter) => `'${RESPONSES}${groupId}'!$${letter}:$${letter}`;
const percent = (cell) => `=IF(${cell}="","",${cell}/5)`;

/** คอลัมน์ C = ปี, O = คะแนนรวม, P = จำนวนข้อที่ให้คะแนน */
function sumFormulas(groupId, yearCell, extra = '') {
  const where = `${column(groupId, 'C')},${yearCell}${extra}`;
  const total = `SUMIFS(${column(groupId, 'O')},${where})`;
  const count = `SUMIFS(${column(groupId, 'P')},${where})`;
  return { people: `=COUNTIFS(${where})`, total, count, mean: `=IF(${count}=0,"",${total}/${count})` };
}

function level(cell) {
  const m = `ROUND(${cell},2)`;
  return `=IF(${cell}="","",IF(${m}>=4.21,"มากที่สุด",IF(${m}>=3.41,"มาก",IF(${m}>=2.61,"ปานกลาง",IF(${m}>=1.81,"น้อย","น้อยที่สุด")))))`;
}
