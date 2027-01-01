var DATA;
var LEVELS = [[5, 'มากที่สุด'], [4, 'มาก'], [3, 'ปานกลาง'], [2, 'น้อย'], [1, 'น้อยที่สุด']];
var ORG = 'กลุ่มงานเทคนิคการแพทย์ (LAB) โรงพยาบาลพานทอง';
var app = document.getElementById('app');

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; });
}
function newId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  var s = Date.now().toString(36) + '-';
  while (s.length < 32) s += Math.floor(Math.random() * 36).toString(36);
  return s;
}
function heading(group) {
  return '<p class="org">' + ORG + '</p><h1 tabindex="-1">แบบสำรวจ<span class="nb">ความพึงพอใจ</span>ของผู้รับบริการ ปีงบประมาณ ' + DATA.year + '</h1>' +
    (group ? '<p class="who">สำหรับ' + esc(group.name) + ' (' + esc(group.type) + ')</p>' : '');
}

function renderHome() {
  app.innerHTML = heading() + '<p class="intro">เลือกกลุ่มของท่านเพื่อเริ่มตอบแบบสอบถาม</p>' +
    DATA.groups.map(function (g) {
      return '<a class="pick g' + g.id + '" href="' + esc('/?g=' + g.id) + '"><b>' + esc(g.name) + '</b><span>' +
        esc(g.type) + (g.open ? '' : ' - ปิดรับคำตอบ') + '</span></a>';
    }).join('');
}

function renderClosed() {
  document.body.className = 'g' + DATA.group.id;
  app.innerHTML = heading(DATA.group) + '<div class="panel">ขณะนี้ปิดรับคำตอบแล้ว ขอขอบคุณที่ให้ความสนใจ</div>';
}

function renderForm() {
  var id = newId();
  var qs = DATA.questions;
  document.body.className = 'g' + DATA.group.id;
  app.innerHTML = heading(DATA.group) +
    '<p class="intro">แบบสอบถามนี้เพื่อประเมินความพึงพอใจของผู้รับบริการที่มีต่อการให้บริการของกลุ่มงานเทคนิคการแพทย์ของโรงพยาบาลพานทอง และเพื่อนำผลการประเมินไปใช้พัฒนา/ปรับปรุง/แก้ไข ให้การบริการมีคุณภาพอย่างต่อเนื่องต่อไป</p>' +
    '<p class="intro">แบบสอบถามนี้ไม่เก็บชื่อผู้ตอบ</p>' +
    '<form novalidate><div class="progress"><div class="tube"><div class="glass"><div class="fill"></div></div></div>' +
    '<span class="count" aria-live="polite"></span></div>' +
    '<p><b>โปรดเลือกระดับความพึงพอใจที่ตรงกับความคิดเห็นของท่าน</b></p>' +
    qs.map(function (q) {
      var opts = LEVELS.map(function (l) { return option(q.no, l[0], l[1], ''); }).join('');
      if (q.allowNa) opts += option(q.no, 'na', 'ไม่เกี่ยวข้องกับหน้าที่ของท่าน', 'na');
      return '<fieldset id="q' + q.no + '"><legend>' + q.no + '. ' + esc(q.text) + '</legend><div class="opts">' + opts +
        '</div><p class="hint">กรุณาเลือกคำตอบข้อนี้</p></fieldset>';
    }).join('') +
    '<fieldset><legend><label for="comment">ข้อคิดเห็น/ข้อเสนอแนะ/ข้อควรปรับปรุงแก้ไข (ไม่บังคับ)</label></legend>' +
    '<textarea id="comment" maxlength="2000"></textarea></fieldset>' +
    '<p class="error" role="alert"></p><button type="submit">ส่งแบบสอบถาม</button></form>';

  var form = app.querySelector('form');
  var button = form.querySelector('button');
  var error = form.querySelector('.error');

  function answers() {
    var out = {};
    qs.forEach(function (q) {
      var picked = form.querySelector('input[name="a' + q.no + '"]:checked');
      if (picked) out[q.no] = picked.value;
    });
    return out;
  }
  function update() {
    var n = Object.keys(answers()).length;
    form.querySelector('.fill').style.width = (qs.length ? n / qs.length * 100 : 0) + '%';
    form.querySelector('.count').textContent = 'ตอบแล้ว ' + n + ' จาก ' + qs.length + ' ข้อ';
  }
  function failed(message) {
    button.disabled = false;
    button.textContent = 'ส่งแบบสอบถาม';
    error.textContent = message;
  }
  form.addEventListener('change', function (e) {
    var box = e.target.closest('fieldset');
    if (box) box.classList.remove('missing');
    update();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = answers();
    var missing = qs.filter(function (q) { return !a[q.no]; });
    qs.forEach(function (q) { document.getElementById('q' + q.no).classList.toggle('missing', !a[q.no]); });
    if (missing.length) {
      error.textContent = 'ยังไม่ได้ตอบข้อ ' + missing.map(function (q) { return q.no; }).join(', ');
      var first = document.getElementById('q' + missing[0].no);
      first.scrollIntoView({ block: 'start' });
      first.querySelector('input').focus({ preventScroll: true });
      return;
    }
    error.textContent = '';
    button.disabled = true;
    button.textContent = 'กำลังส่ง...';
    fetch('/api/survey', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: id, group: DATA.group.id, answers: a, comment: form.querySelector('textarea').value })
    })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (r.ok) renderThanks(); else failed(r.message); })
      .catch(function () { failed('ส่งไม่สำเร็จ คำตอบของท่านยังอยู่ในหน้านี้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วกดส่งอีกครั้ง'); });
  });
  update();
}
function option(no, value, label, cls) {
  return '<label class="' + cls + '"><input type="radio" name="a' + no + '" value="' + value + '"><span>' +
    label.replace('ที่สุด', '<wbr>ที่สุด') + '</span></label>';
}

function renderThanks() {
  app.innerHTML = '<div class="panel"><h1 tabindex="-1">บันทึกคำตอบเรียบร้อยแล้ว</h1>' +
    '<p>ขอบคุณที่สละเวลาตอบแบบสอบถาม ความเห็นของท่านจะนำไปใช้พัฒนาการให้บริการต่อไป</p>' +
    '<button type="button">ให้ผู้ตอบคนถัดไป</button></div>';
  app.querySelector('button').onclick = function () { renderForm(); window.scrollTo(0, 0); };
  window.scrollTo(0, 0);
  app.querySelector('h1').focus({ preventScroll: true });
}

function renderLinks() {
  app.innerHTML = '<div class="noprint">' + heading() +
    '<p class="intro">ลิงก์และ QR ของแต่ละกลุ่ม สั่งพิมพ์หน้านี้ได้ 1 กลุ่มต่อ 1 แผ่น</p></div>' +
    DATA.groups.map(function (g) {
      var url = location.origin + '/?g=' + g.id;
      return '<section class="poster g' + g.id + '"><p class="org">' + ORG + '</p><h1>แบบสำรวจ<span class="nb">ความพึงพอใจ</span>ของผู้รับบริการ</h1>' +
        '<p class="who">สำหรับ' + esc(g.name) + '</p><div data-url="' + esc(url) + '"></div>' +
        '<p>สแกนเพื่อตอบแบบสอบถาม</p><a href="' + esc(url) + '">' + esc(url) + '</a></section>';
    }).join('');
  var s = document.createElement('script');
  s.src = '/qrcode.js';
  s.onload = function () {
    app.querySelectorAll('[data-url]').forEach(function (el) {
      var qr = qrcode(0, 'M');
      qr.addData(el.dataset.url);
      qr.make();
      el.innerHTML = qr.createSvgTag({ scalable: true, margin: 4 });
    });
  };
  document.head.appendChild(s);
}

function renderError(message) {
  app.innerHTML = '<p class="org">' + ORG + '</p><div class="panel"><p>' + esc(message) + '</p><button type="button">โหลดใหม่</button></div>';
  app.querySelector('button').onclick = function () { location.reload(); };
}

fetch('/api/survey')
  .then(function (r) { return r.json(); })
  .then(function (data) {
    if (!data.ok) return renderError(data.message);
    DATA = data;
    var params = new URLSearchParams(location.search);
    DATA.group = DATA.groups.filter(function (g) { return String(g.id) === params.get('g'); })[0];
    if (params.get('p') === 'links') renderLinks();
    else if (!DATA.group) renderHome();
    else if (!DATA.group.open) renderClosed();
    else { DATA.questions = DATA.group.questions; renderForm(); }
  })
  .catch(function () { renderError('โหลดแบบสอบถามไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง'); });
