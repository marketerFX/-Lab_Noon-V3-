var DATA, PASSWORD;
var hasChanges = function () { return false; };
var MAX_QUESTIONS = 10;
var app = document.getElementById('app');

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; });
}
function head(title, lead, tab) {
  var tabs = tab ? '<nav class="tabs" aria-label="เมนูหลังบ้าน">' + [['results', 'สรุปผล'], ['settings', 'ตั้งค่า']].map(function (t) {
    return '<button type="button" data-tab="' + t[0] + '"' + (t[0] === tab ? ' aria-current="page"' : '') + '>' + t[1] + '</button>';
  }).join('') + '</nav>' : '';
  return '<div class="page-head on-dark"><div class="column"><p class="eyebrow">สำหรับผู้ดูแลระบบ</p><h1 tabindex="-1">' + title +
    '</h1><p class="lead">' + lead + '</p>' + tabs + '</div></div>';
}
function bindTabs() {
  app.querySelectorAll('[data-tab]').forEach(function (b) {
    b.onclick = function () {
      if (b.hasAttribute('aria-current')) return;
      if (hasChanges() && !confirm('มีการแก้ไขที่ยังไม่ได้บันทึก ต้องการออกจากหน้านี้หรือไม่')) return;
      show(b.dataset.tab);
    };
  });
}
function lockTabs(on) {
  app.querySelectorAll('[data-tab]').forEach(function (b) { b.disabled = on; });
}
function show(tab) {
  hasChanges = function () { return false; };
  if (tab === 'settings') renderSettings(); else renderResults();
  window.scrollTo(0, 0);
  app.querySelector('h1').focus({ preventScroll: true });
}
window.onbeforeunload = function (e) { if (hasChanges()) { e.preventDefault(); e.returnValue = ''; } };

function call(changes, query) {
  return fetch('/api/admin' + (query || ''), {
    method: changes ? 'POST' : 'GET',
    // header รับได้เฉพาะ ASCII จึงเข้ารหัสก่อน เผื่อรหัสผ่านมีภาษาไทย
    headers: { authorization: 'Bearer ' + encodeURIComponent(PASSWORD), 'content-type': 'application/json' },
    body: changes ? JSON.stringify(changes) : undefined
  }).then(function (r) { return r.json(); }, function () {
    return { ok: false, message: 'เชื่อมต่อไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง' };
  }).catch(function () { return { ok: false, message: 'ระบบขัดข้อง กรุณาลองอีกครั้ง' }; });
}
function busy(button, label) {
  button.disabled = !!label;
  if (label) { button.dataset.label = button.textContent; button.innerHTML = label + ' <span class="spinner"></span>'; }
  else button.textContent = button.dataset.label;
}

function renderLogin() {
  app.innerHTML = head('หลังบ้านแบบสำรวจ', 'ใส่รหัสผ่านผู้ดูแลเพื่อดูสรุปผลและตั้งค่า') +
    '<form class="survey column"><fieldset><legend><label for="password">รหัสผ่าน</label></legend>' +
    '<input class="text" id="password" type="password" autocomplete="current-password" required></fieldset>' +
    '<p class="error" role="alert"></p><button class="btn btn-dark" type="submit">เข้าสู่ระบบ</button></form>';
  var form = app.querySelector('form');
  form.onsubmit = function (e) {
    e.preventDefault();
    var button = form.querySelector('button');
    PASSWORD = form.querySelector('input').value;
    form.querySelector('.error').textContent = '';
    busy(button, 'กำลังตรวจสอบ');
    call().then(function (r) {
      if (r.ok) { DATA = r; show('results'); return; }
      busy(button);
      form.querySelector('.error').textContent = r.message;
    });
  };
  form.querySelector('input').focus();
}

function question(group, no) {
  return group.questions.filter(function (q) { return q.no === no; })[0] || { no: no, text: '', allowNa: false };
}
function numbers() {
  return Array.from({ length: MAX_QUESTIONS }, function (_, i) { return i + 1; });
}

function renderSettings() {
  app.innerHTML = head('ตั้งค่าแบบสำรวจ', 'ค่าที่บันทึกมีผลกับหน้าแบบสอบถามภายในประมาณ 1 นาที', 'settings') +
    '<form class="survey column" novalidate><nav class="admin-links"><a href="' + esc(DATA.sheetUrl) + '" target="_blank" rel="noopener">เปิดคำตอบและสรุปผลใน Google Sheet</a>' +
    '<a href="/?p=links" target="_blank">ลิงก์และ QR สำหรับแจก</a><a href="/" target="_blank">ดูหน้าแบบสำรวจ</a></nav>' +
    '<h2 class="section">รอบการเก็บข้อมูล</h2>' +
    '<fieldset><legend><label for="year">ปีงบประมาณ (พ.ศ.)</label></legend>' +
    '<input class="text" id="year" type="number" inputmode="numeric" min="2560" max="2700" value="' + DATA.year + '">' +
    '<p class="note">คำตอบใหม่จะถูกบันทึกเป็นปีนี้ คำตอบเดิมไม่เปลี่ยน</p></fieldset>' +
    DATA.groups.map(function (g) {
      return '<fieldset><legend>' + esc(g.name) + '</legend><div class="opts two">' + [['1', 'เปิดรับคำตอบ'], ['', 'ปิดรับคำตอบ']].map(function (o) {
        return '<label><input type="radio" name="open' + g.id + '" value="' + o[0] + '"' + (g.open === !!o[0] ? ' checked' : '') + '><span>' + o[1] + '</span></label>';
      }).join('') + '</div></fieldset>';
    }).join('') +
    '<h2 class="section">คำถาม</h2><p class="note">ปล่อยข้อความว่างเพื่อไม่ใช้ข้อนั้น ข้อความใหม่จะแสดงในแท็บสรุปผลของทุกปี ถ้าจะเปลี่ยนความหมายของคำถาม ควรทำก่อนเริ่มรอบใหม่</p>' +
    DATA.groups.map(function (g) {
      return '<details class="questions"><summary>' + esc(g.name) + ' <span>' + g.questions.length + ' ข้อ</span></summary>' + numbers().map(function (no) {
        var q = question(g, no), id = 'q' + g.id + '-' + no;
        return '<div class="question"><label for="' + id + '">ข้อ ' + no + '</label><textarea id="' + id + '" maxlength="500">' + esc(q.text) + '</textarea>' +
          '<label class="check"><input type="checkbox" id="' + id + '-na"' + (q.allowNa ? ' checked' : '') + '>มีตัวเลือก "ไม่เกี่ยวข้องกับหน้าที่ของท่าน"</label></div>';
      }).join('') + '</details>';
    }).join('') +
    '<div class="savebar"><p role="status"></p><button class="btn btn-dark" type="submit">บันทึกการตั้งค่า</button></div></form>';

  var form = app.querySelector('form');
  var button = form.querySelector('button');
  var status = form.querySelector('.savebar p');

  // ส่งเฉพาะค่าที่เปลี่ยน จึงไม่ทับค่าที่คนอื่นแก้ในชีตระหว่างเปิดหน้านี้
  function changes() {
    var out = {};
    var year = Number(document.getElementById('year').value);
    if (year !== DATA.year) out.year = year;
    var groups = DATA.groups.map(function (g) {
      var c = { id: g.id };
      var open = !!form.querySelector('input[name="open' + g.id + '"]:checked').value;
      if (open !== g.open) c.open = open;
      var questions = numbers().map(function (no) {
        var id = 'q' + g.id + '-' + no;
        return { no: no, text: document.getElementById(id).value.trim(), allowNa: document.getElementById(id + '-na').checked };
      }).filter(function (q) { var old = question(g, q.no); return q.text !== old.text || q.allowNa !== old.allowNa; });
      if (questions.length) c.questions = questions;
      return c;
    }).filter(function (c) { return Object.keys(c).length > 1; });
    if (groups.length) out.groups = groups;
    return Object.keys(out).length ? out : null;
  }
  function update() {
    var dirty = !!changes();
    button.disabled = !dirty;
    status.className = '';
    status.textContent = dirty ? 'มีการแก้ไขที่ยังไม่ได้บันทึก' : 'ยังไม่มีการแก้ไข';
  }
  hasChanges = function () { return !!changes(); };
  bindTabs();
  form.addEventListener('input', update);
  form.onsubmit = function (e) {
    e.preventDefault();
    var c = changes();
    if (!c) return;
    status.className = '';
    status.textContent = '';
    busy(button, 'กำลังบันทึก');
    form.inert = true;
    lockTabs(true);
    call(c).then(function (r) {
      if (!r.ok) {
        form.inert = false;
        lockTabs(false);
        busy(button);
        status.className = 'error';
        status.textContent = r.message;
        return;
      }
      var opened = Array.from(form.querySelectorAll('details')).map(function (d) { return d.open; });
      DATA = r;
      renderSettings();
      app.querySelectorAll('details').forEach(function (d, i) { d.open = opened[i]; });
      app.querySelector('.savebar p').textContent = 'บันทึกแล้ว';
    });
  };
  update();
}

renderLogin();
