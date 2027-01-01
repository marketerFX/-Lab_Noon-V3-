// แท็บสรุปผลของหน้าแอดมิน ใช้ esc, head, call, bindTabs และ DATA จาก admin.js
var SCALE = [[5, 'มากที่สุด'], [4, 'มาก'], [3, 'ปานกลาง'], [2, 'น้อย'], [1, 'น้อยที่สุด']];
var groupId;
/** ชื่อรอบประเมินของปีงบประมาณ: 1 = ต.ค.-มี.ค., 2 = เม.ย.-ก.ย., 0 = ทั้งปี */
function roundName(year, period) {
  return period === 1 ? 'รอบที่ 1 (ต.ค. ' + (year - 1) + ' - มี.ค. ' + year + ')' :
    period === 2 ? 'รอบที่ 2 (เม.ย. - ก.ย. ' + year + ')' : 'ทั้งปี (ต.ค. ' + (year - 1) + ' - ก.ย. ' + year + ')';
}
// เกณฑ์ต้องตรงกับ level() ใน lib/results.js และแท็บสรุปผลในชีต
function method() {
  return '<section class="panel method"><h2>หมายเหตุ: วิธีคิดคะแนนและร้อยละ</h2>' +
  '<ol><li><b>ให้คะแนนคำตอบ</b> มากที่สุด = 5, มาก = 4, ปานกลาง = 3, น้อย = 2, น้อยที่สุด = 1 ส่วน "ไม่เกี่ยวข้อง" ไม่นำมาคิด</li>' +
  '<li><b>ค่าเฉลี่ย</b> = ผลรวมคะแนน ÷ จำนวนคำตอบที่ให้คะแนน</li>' +
  '<li><b>ร้อยละ</b> = ค่าเฉลี่ย ÷ 5 x 100 (5 คะแนน = 100% และ 1 คะแนน = 20%)</li>' +
  '<li><b>การปัดเศษ</b> ร้อยละคิดจากค่าเฉลี่ยก่อนปัดทศนิยม จึงอาจต่างจากการคิดด้วยเลขที่แสดงไม่เกิน 0.1 ส่วนระดับใช้ค่าเฉลี่ยที่ปัดเป็น 2 ตำแหน่ง</li>' +
  '<li><b>ค่าเฉลี่ยของกลุ่มและค่าเฉลี่ยรวม</b> ใช้คะแนนทุกข้อของทุกคนรวมกัน แล้วหารด้วยจำนวนคำตอบทั้งหมด</li>' +
  '<li><b>รอบประเมิน</b> แบ่งตามวันที่ตอบ รอบที่ 1 ตุลาคม - มีนาคม และรอบที่ 2 เมษายน - กันยายน</li></ol>' +
  '<h3>เกณฑ์แปลผล</h3>' + table(['ระดับ', 'ค่าเฉลี่ย', 'คิดเป็นร้อยละ'], [
    ['มากที่สุด', '4.21 - 5.00', '84.2 - 100%'], ['มาก', '3.41 - 4.20', '68.2 - 84.0%'], ['ปานกลาง', '2.61 - 3.40', '52.2 - 68.0%'],
    ['น้อย', '1.81 - 2.60', '36.2 - 52.0%'], ['น้อยที่สุด', '1.00 - 1.80', '20.0 - 36.0%']
  ]) +
  '<h3>ตัวอย่างการคิด</h3><p>คำถาม 1 ข้อ มีผู้ตอบ 10 คน: มากที่สุด 4 คน, มาก 3 คน, ปานกลาง 2 คน, น้อย 1 คน</p>' +
  '<dl><dt>ผลรวมคะแนน</dt><dd>(4 x 5) + (3 x 4) + (2 x 3) + (1 x 2) = 40</dd><dt>ค่าเฉลี่ย</dt><dd>40 ÷ 10 = 4.00</dd>' +
  '<dt>ร้อยละ</dt><dd>4.00 ÷ 5 x 100 = 80.0%</dd><dt>แสดงผลเป็น</dt><dd><b>4.00 (80.0%)</b> ระดับมาก</dd></dl></section>';
}

/** ปัดครึ่งขึ้นแบบเดียวกับชีต (toFixed อย่างเดียวจะแสดง 4.175 เป็น 4.17) */
function decimals(v, digits) {
  var scale = Math.pow(10, digits);
  return (Math.round(Number((v * scale).toPrecision(12))) / scale).toFixed(digits);
}
function fixed(v) { return v === null ? '-' : decimals(v, 2); }
function share(part, whole) { return whole ? decimals(part / whole * 100, 1) + '%' : '-'; }
function percent(mean) { return mean === null ? '-' : share(mean, 5); }
/** ค่าเฉลี่ยพร้อมร้อยละเทียบ 5 คะแนน เช่น 4.17 (83.4%) */
function score(mean) { return mean === null ? '-' : fixed(mean) + ' (' + percent(mean) + ')'; }
function scoreHtml(mean) { return '<b>' + fixed(mean) + '</b>' + (mean === null ? '' : ' (' + percent(mean) + ')'); }
function table(head, rows) {
  return '<div class="scroll" tabindex="0" role="region" aria-label="ตาราง"><table><thead><tr>' + head.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
}
function meter(name, note, figure, ratio) {
  return '<div class="meter"><span>' + esc(name) + ' <small>' + esc(note) + '</small></span><span class="figures">' + figure + '</span>' +
    '<div class="track"><i style="width:' + ratio * 100 + '%"></i></div></div>';
}

function renderResults() {
  var r = DATA.results;
  app.innerHTML = head('สรุปผลการสำรวจ', 'คำนวณจากคำตอบใน Google Sheet ด้วยเกณฑ์เดียวกับแท็บสรุปผล', 'results') +
    '<div class="results column"><div class="filters"><label>ปีงบประมาณ<select id="result-year">' + r.years.map(function (y) {
      return '<option' + (y === r.year ? ' selected' : '') + '>' + y + '</option>';
    }).join('') + '</select></label><label>รอบประเมิน<select id="result-period">' + [1, 2, 0].map(function (p) {
      return '<option value="' + p + '"' + (p === r.period ? ' selected' : '') + '>' + roundName(r.year, p) + '</option>';
    }).join('') + '</select></label><button class="btn btn-dark" type="button" id="refresh">โหลดข้อมูลล่าสุด</button></div><p class="error" role="alert"></p>' +
    (r.testRows ? '<p class="warning"><b>มีข้อมูลทดสอบ ' + r.testRows + ' ชุดรวมอยู่ในผลนี้</b> ไม่ใช่คำตอบจริง ก่อนใช้ตัวเลข ให้ลบแถวใน Google Sheet ที่ข้อเสนอแนะขึ้นต้นด้วย [ข้อมูลทดสอบ] หรือเขียนว่า ทดสอบระบบ ลบได้</p>' : '') +
    (r.undated ? '<p class="warning"><b>มี ' + r.undated + ' ชุดในปีงบประมาณ ' + r.year + ' ที่ไม่มีวันที่ตอบ</b> จึงนับเฉพาะในผลทั้งปี แก้ได้ที่คอลัมน์ A ของแท็บคำตอบใน Google Sheet</p>' : '') +
    (r.wrongYear ? '<p class="warning"><b>มี ' + r.wrongYear + ' ชุดที่วันที่ตอบไม่อยู่ในปีงบประมาณ ' + r.year + '</b> ตรวจปีงบประมาณในแท็บตั้งค่า และคอลัมน์ปีใน Google Sheet</p>' : '') +
    '<div class="tiles"><div class="tile"><span>ผู้ตอบทั้งหมด</span><b>' + r.total.people.toLocaleString('th-TH') + '</b><span class="note">คน จากทุกกลุ่ม</span></div>' +
    '<div class="tile"><span>ค่าเฉลี่ยรวม</span><b>' + fixed(r.total.mean) + (r.total.mean === null ? '' : ' <small>(' + percent(r.total.mean) + ')</small>') + '</b><span class="note">' + (r.total.level ? 'ระดับ' + r.total.level + ' ' : '') + 'เต็ม 5 คะแนน = 100%</span></div></div>' +
    '<div class="panel"><h3>ค่าเฉลี่ยแต่ละกลุ่ม (เต็ม 5)</h3>' + r.groups.map(function (g) {
      return meter(g.name, g.people + ' คน', scoreHtml(g.mean) + (g.level ? ' <small>' + g.level + '</small>' : ''), (g.mean || 0) / 5);
    }).join('') + '</div>' + history(r) +
    '<h2 class="section">ผลรายกลุ่ม</h2><div class="filters"><label>กลุ่มผู้ตอบ<select id="result-group">' + r.groups.map(function (g) {
      return '<option value="' + g.id + '">' + esc(g.name) + '</option>';
    }).join('') + '</select></label></div><div id="group-detail"></div>' + method() + '</div>';

  var root = app.querySelector('.results');
  var picker = document.getElementById('result-group');
  var yearPicker = document.getElementById('result-year');
  var periodPicker = document.getElementById('result-period');
  function load(e) {
    var id = e.currentTarget.id;
    root.setAttribute('aria-busy', 'true');
    root.inert = true;
    call(null, '?year=' + yearPicker.value + '&period=' + periodPicker.value).then(function (data) {
      if (!root.isConnected) return;
      if (data.ok) {
        DATA = data;
        renderResults();
        document.getElementById(id).focus({ preventScroll: true });
        return;
      }
      root.removeAttribute('aria-busy');
      root.inert = false;
      yearPicker.value = r.year;
      periodPicker.value = r.period;
      root.querySelector('.error').textContent = data.message;
      document.getElementById(id).focus({ preventScroll: true });
    });
  }
  yearPicker.onchange = periodPicker.onchange = document.getElementById('refresh').onclick = load;
  function detail() {
    groupId = Number(picker.value);
    document.getElementById('group-detail').innerHTML = groupDetail(r.groups.filter(function (g) { return g.id === groupId; })[0], r);
  }
  if (groupId) picker.value = groupId;
  picker.onchange = detail;
  detail();
  bindTips(root);
  bindTabs();
}

/** เทียบรายรอบ แสดงเมื่อมีคำตอบตั้งแต่ 2 รอบขึ้นไป */
function history(r) {
  var rows = r.history.filter(function (h) { return h.groups.some(function (g) { return g.people; }); });
  if (rows.length < 2) return '';
  return '<div class="panel"><h3>ค่าเฉลี่ยเทียบรายรอบ</h3>' + table(['รอบ'].concat(r.groups.map(function (g) { return g.name; })), rows.map(function (h) {
    return [h.period + '/' + h.year].concat(h.groups.map(function (g) { return g.people ? score(g.mean) + ' ' + g.people + ' คน' : '-'; }));
  })) + '</div>';
}

function groupDetail(g, r) {
  if (!g.people) return '<div class="panel"><p>ยังไม่มีคำตอบของกลุ่มนี้ใน' + roundName(r.year, r.period) + '</p></div>';
  var html = '<div class="panel"><h3>ระดับความพึงพอใจรายข้อ จากผู้ตอบ ' + g.people + ' คน</h3><div class="legend">' + SCALE.map(function (s) {
    return '<span><i style="background:var(--s' + s[0] + ')"></i>' + s[1] + '</span>';
  }).join('') + '</div>' + g.questions.map(function (q) {
    var label = SCALE.map(function (s, i) { return s[1] + ' ' + q.counts[i] + ' คน'; }).join(', ');
    return '<div class="meter"><span>' + q.no + '. ' + esc(q.text || 'ข้อนี้ไม่ใช้แล้ว') + '</span><span class="figures">' + scoreHtml(q.mean) + '<br><small>' + (q.level || 'ไม่มีคะแนน') + '</small></span>' +
      (q.people ? '<div class="split" tabindex="0" role="img" aria-label="' + label + '" data-counts="' + q.counts + '">' + q.counts.map(function (n, i) {
        return n ? '<i style="flex:' + n + ' 0 0;background:var(--s' + SCALE[i][0] + ')"></i>' : '';
      }).join('') + '</div>' : '') + '</div>';
  }).join('') + '<details><summary>ดูเป็นตาราง</summary>' + table(['ข้อ', 'ผู้ตอบ'].concat(SCALE.map(function (s) { return s[1]; }), ['ค่าเฉลี่ย', 'S.D.', 'ร้อยละ', 'ระดับ']), g.questions.map(function (q) {
    return [q.no, q.people].concat(q.counts, [fixed(q.mean), fixed(q.sd), percent(q.mean), q.level || '-']);
  })) + '</details></div>';

  html += g.fields.map(function (f) {
    return '<div class="panel"><h3>' + esc(f.label) + '</h3>' + f.options.map(function (o) {
      return meter(o.name, o.people ? 'ค่าเฉลี่ย ' + score(o.mean) : '', '<b>' + o.people + '</b> คน <small>' + share(o.people, g.people) + '</small>', o.people / g.people);
    }).join('') + '</div>';
  }).join('');

  var list = g.comments.map(function (c) {
    return '<li>' + (c.at ? '<time>' + new Date(c.at).toLocaleDateString('th-TH', { dateStyle: 'medium', timeZone: 'UTC' }) + '</time>' : '') + esc(c.text) + '</li>';
  });
  return html + '<div class="panel"><h3>ข้อเสนอแนะ ' + list.length + ' ข้อความ</h3>' + (list.length ? '<ul class="comments">' + list.slice(0, 10).join('') + '</ul>' : '<p>ยังไม่มีข้อเสนอแนะ</p>') +
    (list.length > 10 ? '<details><summary>ดูอีก ' + (list.length - 10) + ' ข้อความ</summary><ul class="comments">' + list.slice(10).join('') + '</ul></details>' : '') + '</div>';
}

/** กล่องรายละเอียดของแถบสัดส่วน ใช้ได้ทั้งเมาส์ คีย์บอร์ด และแตะบนมือถือ */
function bindTips(root) {
  function hide() { var tip = document.querySelector('.tip'); if (tip) tip.remove(); }
  function open(e) {
    var bar = e.target.closest('.split');
    // หน้าเลื่อนใต้เมาส์ระหว่างใช้คีย์บอร์ด: คงกล่องของแถบที่โฟกัสอยู่ไว้
    if (!bar && document.activeElement.closest('.split')) return;
    hide();
    if (!bar) return;
    var counts = bar.dataset.counts.split(',').map(Number);
    var total = counts.reduce(function (a, b) { return a + b; }, 0);
    var tip = document.createElement('div');
    tip.className = 'tip';
    tip.innerHTML = SCALE.map(function (s, i) {
      return '<div><i style="background:var(--s' + s[0] + ')"></i><b>' + counts[i] + ' คน (' + share(counts[i], total) + ')</b>' + s[1] + '</div>';
    }).join('');
    root.appendChild(tip);
    var box = bar.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min((e.clientX || box.left + box.width / 2) - tip.offsetWidth / 2, document.documentElement.clientWidth - tip.offsetWidth - 8)) + 'px';
    tip.style.top = window.scrollY + (box.top > tip.offsetHeight + 8 ? box.top - tip.offsetHeight : box.bottom) + 'px';
  }
  root.addEventListener('pointerover', open);
  root.addEventListener('focusin', open);
  root.addEventListener('pointerleave', hide);
  root.addEventListener('focusout', hide);
}
