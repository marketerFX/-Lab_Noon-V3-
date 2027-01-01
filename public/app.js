var DATA;
var LEVELS = [[5, 'มากที่สุด'], [4, 'มาก'], [3, 'ปานกลาง'], [2, 'น้อย'], [1, 'น้อยที่สุด']];
var ORG = 'กลุ่มงานเทคนิคการแพทย์ (LAB) โรงพยาบาลพานทอง';
var SEND = 'ส่งแบบสอบถาม ' + icon('arrow', 'arrow');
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
function icon(name, cls) {
  return '<svg class="icon ' + (cls || '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
}
function pageHead(title, lead, group) {
  return '<div class="page-head on-dark"><div class="' + (group ? 'column' : 'wrap') + '"><p class="eyebrow">ปีงบประมาณ ' + DATA.year + '</p>' +
    '<h1 tabindex="-1">' + title + '</h1>' + (group ? '<p class="who lead">สำหรับ' + esc(group.name) + '</p>' : '') +
    '<p class="lead">' + lead + '</p></div></div>';
}
function notice(title, text, button, onclick, mark) {
  app.innerHTML = '<div class="notice on-dark"><div class="column">' + (mark ? '<div class="mark">' + icon('check') + '</div>' : '') +
    '<h1 tabindex="-1">' + title + '</h1><p class="lead">' + esc(text) + '</p>' +
    (button ? '<button class="btn btn-primary" type="button">' + button + '</button>' : '') + '</div></div>';
  if (button) app.querySelector('button').onclick = onclick;
  window.scrollTo(0, 0);
  app.querySelector('h1').focus({ preventScroll: true });
}

function questionCount() {
  var counts = DATA.groups.map(function (g) { return g.fields.length + g.questions.length; });
  var min = Math.min.apply(null, counts), max = Math.max.apply(null, counts);
  return min === max ? max : min + '-' + max;
}

function renderHome() {
  app.innerHTML = '<section class="hero on-dark"><img class="media" src="/img/hero.webp" alt="" fetchpriority="high"><div class="wrap">' +
    '<p class="eyebrow">กลุ่มงานเทคนิคการแพทย์ (LAB) ปีงบประมาณ ' + DATA.year + '</p>' +
    '<h1>แบบสำรวจ<br><span class="accent nb">ความพึงพอใจ</span></h1>' +
    '<p class="lead">ประเมินการให้บริการของกลุ่มงานเทคนิคการแพทย์ โรงพยาบาลพานทอง เพื่อนำผลไปพัฒนาคุณภาพอย่างต่อเนื่อง</p>' +
    '<a class="btn btn-primary" href="#groups">เลือกกลุ่มของท่าน ' + icon('arrow', 'arrow') + '</a>' +
    '<ul class="perks"><li>' + icon('list') + 'กลุ่มละ ' + questionCount() + ' ข้อ</li><li>' +
    icon('shield') + 'ไม่เก็บชื่อผู้ตอบ</li><li>' + icon('phone') + 'ตอบบนมือถือได้</li></ul></div></section>' +
    '<section class="groups" id="groups"><div class="wrap"><h2>ท่านเป็นผู้ตอบกลุ่มใด</h2><ul class="card-grid">' +
    DATA.groups.map(function (g) {
      return '<li><a class="card" href="/?g=' + g.id + '"><img src="/img/group' + g.id + '.webp" alt=""><span><span class="card-title">' + esc(g.name) +
        '</span><span class="card-note">' + (g.open ? 'เริ่มตอบ' : 'ปิดรับคำตอบแล้ว') + '</span></span>' +
        '<span class="card-arrow" aria-hidden="true">' + icon('arrow') + '</span></a></li>';
    }).join('') + '</ul></div></section>';
}

function renderClosed() {
  notice('ปิดรับคำตอบแล้ว', 'แบบสอบถามสำหรับ' + DATA.group.name + ' ปีงบประมาณ ' + DATA.year + ' ปิดรับคำตอบแล้ว ขอขอบคุณที่ให้ความสนใจ');
}

function renderForm() {
  var id = newId();
  var fields = DATA.group.fields.map(function (f) { return { no: f.key, label: f.label, options: f.options }; });
  var qs = fields.concat(DATA.group.questions);
  app.innerHTML = pageHead('แบบสำรวจ<span class="nb">ความพึงพอใจ</span>ของผู้รับบริการ',
    'แบบสอบถามนี้เพื่อประเมินความพึงพอใจของผู้รับบริการที่มีต่อการให้บริการของกลุ่มงานเทคนิคการแพทย์ของโรงพยาบาลพานทอง และเพื่อนำผลการประเมินไปใช้พัฒนา/ปรับปรุง/แก้ไข ให้การบริการมีคุณภาพอย่างต่อเนื่องต่อไป<br>แบบสอบถามนี้ไม่เก็บชื่อผู้ตอบ', DATA.group) +
    '<div class="progress"><div class="column"><div class="steps" aria-hidden="true">' + qs.map(function () { return '<i></i>'; }).join('') +
    '</div><span class="count" aria-live="polite"></span></div></div>' +
    '<form class="survey column" novalidate>' +
    (fields.length ? '<h2 class="section">ข้อมูลผู้ตอบ</h2>' + fields.map(function (f) {
      return question(f.no, '<span>' + esc(f.label) + '</span>', f.options.map(function (o) { return option(f.no, esc(o), esc(o), ''); }).join(''),
        f.options.length === 2 ? 'two' : 'three');
    }).join('') : '') +
    '<h2 class="section">โปรดเลือกระดับความพึงพอใจที่ตรงกับความคิดเห็นของท่าน</h2>' +
    DATA.group.questions.map(function (q) {
      var opts = LEVELS.map(function (l) { return option(q.no, l[0], l[1], '', icon('face' + l[0], 'face')); }).join('');
      if (q.allowNa) opts += option(q.no, 'na', 'ไม่เกี่ยวข้องกับหน้าที่ของท่าน', 'na');
      return question(q.no, '<b>' + q.no + '.</b><span>' + esc(q.text) + '</span>', opts, '');
    }).join('') +
    '<fieldset><legend><label for="comment">ข้อคิดเห็น/ข้อเสนอแนะ/ข้อควรปรับปรุงแก้ไข (ไม่บังคับ)</label></legend>' +
    '<textarea id="comment" maxlength="2000"></textarea></fieldset>' +
    '<p class="error" role="alert"></p><button class="btn btn-dark" type="submit">' + SEND + '</button></form>';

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
    app.querySelectorAll('.steps i').forEach(function (step, i) { step.classList.toggle('done', i < n); });
    app.querySelector('.count').textContent = 'ตอบแล้ว ' + n + ' จาก ' + qs.length + ' ข้อ';
  }
  // ล็อกคำตอบระหว่างส่ง และเมื่อไม่แน่ใจว่าถึงระบบแล้วหรือยัง ผู้ตอบจึงไม่แก้ค่าที่จะไม่ถูกบันทึก
  function lock(on) {
    form.querySelectorAll('fieldset').forEach(function (f) { f.disabled = on; });
  }
  var maybeSaved = false; // เคยส่งแล้วไม่รู้ผล รหัสนี้อาจถูกบันทึกแล้ว จึงไม่ปลดล็อกอีก
  function failed(message, unsure) {
    maybeSaved = maybeSaved || unsure;
    if (maybeSaved) message += ' คำตอบของท่านยังอยู่ครบ แต่แก้ไขไม่ได้แล้ว เพราะระบบอาจได้รับคำตอบชุดนี้ไปแล้ว';
    lock(maybeSaved);
    button.disabled = false;
    button.removeAttribute('aria-busy');
    button.innerHTML = SEND;
    error.textContent = message;
    button.focus({ preventScroll: true });
  }
  form.addEventListener('change', function (e) {
    var box = e.target.closest('fieldset');
    if (box) box.classList.remove('missing');
    error.textContent = '';
    update();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = answers();
    var missing = qs.filter(function (q) { return !a[q.no]; });
    qs.forEach(function (q) { document.getElementById('q' + q.no).classList.toggle('missing', !a[q.no]); });
    if (missing.length) {
      error.textContent = 'ยังไม่ได้ตอบ ' + missing.map(function (q) { return q.label || 'ข้อ ' + q.no; }).join(', ');
      var first = document.getElementById('q' + missing[0].no);
      first.scrollIntoView({ block: 'start' });
      first.querySelector('input').focus({ preventScroll: true });
      return;
    }
    error.textContent = '';
    var comment = form.querySelector('textarea').value;
    lock(true);
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.innerHTML = 'กำลังส่ง <span class="spinner"></span>';
    fetch('/api/survey', {
      method: 'POST',
      signal: AbortSignal.timeout && AbortSignal.timeout(30000),
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: id, group: DATA.group.id, answers: a, comment: comment })
    })
      .then(function (res) {
        return res.json().then(function (r) { if (r.ok) renderThanks(); else failed(r.message, res.status >= 500); });
      })
      .catch(function () { failed('ส่งไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วกดส่งอีกครั้ง', true); });
  });
  update();
}
function question(no, legend, opts, cls) {
  return '<fieldset id="q' + no + '"><legend>' + legend + '</legend><div class="opts ' + cls + '">' + opts +
    '</div><p class="hint">กรุณาเลือกคำตอบข้อนี้</p></fieldset>';
}
function option(no, value, label, cls, face) {
  return '<label class="' + cls + '"><input type="radio" name="a' + no + '" value="' + value + '">' + (face || '') + '<span>' +
    label.replace('ที่สุด', '<wbr>ที่สุด') + '</span></label>';
}

function renderThanks() {
  notice('บันทึกคำตอบเรียบร้อยแล้ว', 'ขอบคุณที่สละเวลาตอบแบบสอบถาม ความเห็นของท่านจะนำไปใช้พัฒนาการให้บริการต่อไป',
    'ให้ผู้ตอบคนถัดไป', function () { renderForm(); window.scrollTo(0, 0); }, true);
}

function renderLinks() {
  app.innerHTML = pageHead('ลิงก์และ QR แบบสอบถาม', 'ส่งลิงก์ให้ผู้ตอบ หรือพิมพ์เป็นโปสเตอร์ A4 กลุ่มละ 1 แผ่น')
    .replace('</div></div>', '<button class="btn btn-primary print" type="button">พิมพ์โปสเตอร์ ' + icon('print') + '</button></div></div>') +
    '<div class="wrap posters">' + DATA.groups.map(function (g) {
      var url = location.origin + '/?g=' + g.id;
      return '<section class="poster"><header class="on-dark"><p class="eyebrow">' + ORG + '</p><h2>แบบสำรวจ<wbr><span class="nb">ความพึงพอใจ</span></h2></header>' +
        '<div class="body"><p class="who">สำหรับ' + esc(g.name) + '</p><div data-url="' + esc(url) + '"></div>' +
        '<p>สแกนเพื่อตอบแบบสอบถาม</p><a href="' + esc(url) + '">' + esc(url) + '</a></div></section>';
    }).join('') + '</div>';
  app.querySelector('.print').onclick = function () { window.print(); };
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
  notice('เปิดแบบสอบถามไม่ได้', message, 'โหลดใหม่', function () { location.reload(); });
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
    else renderForm();
  })
  .catch(function () { renderError('โหลดแบบสอบถามไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง'); });
