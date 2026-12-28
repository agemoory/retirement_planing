(function () {
  var C = window.PLAN, $ = function (id) { return document.getElementById(id); };
  var live = !!C.pubkey, rrnMode = C.idMode === 'rrn';
  var QS = [
    ['3개월', '최근 <b>3개월</b> 안에 병원에 가신 적 있나요?', '진료, 검사, 약 처방 모두 포함해요.'],
    ['1년', '최근 <b>1년</b> 안에 추가검사나 재검사를 받으셨나요?', '진료나 건강검진 뒤에 다시 받은 검사예요.'],
    ['5년', '최근 <b>5년</b> 안에 아래에 해당하는 게 있나요?', '같은 병으로 7번 이상 통원 · 30일 이상 약 처방 · 하루 이상 입원 · 수술'],
    ['10년', '최근 <b>10년</b> 안에 입원이나 수술을 하셨나요?', '']
  ];
  var KINDS = ['통원', '약 처방', '검사', '입원', '수술', '처치·시술'];
  var ANS = ['없어요', '있어요', '잘 모르겠어요'];

  $('testbar').hidden = live;
  $('birth-field').hidden = rrnMode;
  $('rrn-field').hidden = !rrnMode;
  $('ag-rrn-box').hidden = !rrnMode;
  if (rrnMode) $('ag-id').remove();

  $('qs').style.cssText = 'gap:22px;border:0;padding:0;margin:0';
  QS.forEach(function (q, i) {
    var f = document.createElement('fieldset'); f.className = 'q';
    f.innerHTML = '<legend>' + q[1] + (q[2] ? '<small>' + q[2] + '</small>' : '') + '</legend><div class="chips">' +
      ANS.map(function (a) { return '<label><input type="radio" name="q' + i + '" value="' + a + '"><span>' + a + '</span></label>'; }).join('') + '</div>';
    $('qs').appendChild(f);
  });

  function picked(n) { return [].map.call(document.querySelectorAll('input[name=' + n + ']:checked'), function (x) { return x.value; }); }
  function ans(i) { var r = document.querySelector('input[name=q' + i + ']:checked'); return r ? r.value : ''; }
  function sex() { var r = document.querySelector('input[name=sex]:checked'); return r ? r.value : ''; }
  function v(id) { return $(id).value.trim(); }
  function err(id, m) { $('e-' + id).textContent = m || ''; var el = $(id); if (el && el.tagName === 'INPUT') el.setAttribute('aria-invalid', m ? 'true' : 'false'); }

  var seq = 0;
  function addEntry(focus) {
    var n = ++seq, d = document.createElement('div'); d.className = 'entry';
    d.innerHTML = '<div class="entry-head"><span class="no"></span><button type="button" class="linkbtn">지우기</button></div>' +
      '<div class="field"><label for="d' + n + '">병명 또는 증상</label><input class="x-d" id="d' + n + '" type="text" autocomplete="off" maxlength="60" placeholder="예: 허리디스크, 위염, 고혈압"></div>' +
      '<fieldset class="field"><legend>받은 치료 (모두 고르기)</legend><div class="chips">' +
      KINDS.map(function (k) { return '<label><input type="checkbox" class="x-k" value="' + k + '"><span>' + k + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<div class="field"><label for="w' + n + '">언제쯤</label><input class="x-w" id="w' + n + '" type="text" autocomplete="off" maxlength="40" placeholder="예: 2024년 5월, 작년 가을"></div>' +
      '<div class="field"><label for="m' + n + '">더 알려주실 내용 (선택)</label><textarea class="x-m" id="m' + n + '" rows="2" maxlength="300" placeholder="예: 3일 입원, 약 두 달 복용, 지금은 완치"></textarea></div>';
    d.querySelector('.linkbtn').addEventListener('click', function () { d.remove(); number(); $('add').focus(); });
    $('entries').appendChild(d); number();
    if (focus) d.querySelector('.x-d').focus();
  }
  function number() {
    var es = document.querySelectorAll('.entry');
    es.forEach(function (e, i) { e.querySelector('.no').textContent = es.length > 1 ? (i + 1) + '번째' : '병원 이력'; e.querySelector('.linkbtn').hidden = es.length < 2; });
  }
  $('add').addEventListener('click', function () { addEntry(true); });

  // 병력은 선택: '' = 답 안 함, 'no' = 모두 없음, 'yes' = 있음
  var hist = '';
  function setHist(x) {
    hist = hist === x ? '' : x; // 다시 누르면 선택 취소
    $('allno').setAttribute('aria-pressed', String(hist === 'no'));
    $('someyes').setAttribute('aria-pressed', String(hist === 'yes'));
    $('crit').hidden = hist === 'yes';
    $('qs').hidden = $('entries-area').hidden = hist !== 'yes';
    if (hist === 'yes' && !document.querySelector('.entry')) addEntry(false);
    $('ag-health-box').hidden = !hist;
    syncAll(); err('agree', '');
  }
  $('allno').addEventListener('click', function () { setHist('no'); });
  $('someyes').addEventListener('click', function () { setHist('yes'); });

  // 숫자 사이 줄표 자동
  function mask(id, fn) {
    $(id).addEventListener('input', function (e) {
      err(id, '');
      if (e.inputType && e.inputType.indexOf('delete') === 0) return;
      if (this.selectionStart !== this.value.length) return;
      this.value = fn(this.value.replace(/\D/g, ''));
    });
  }
  mask('phone', function (d) { d = d.replace(/^8210/, '010').slice(0, 11); return d.length < 4 ? d : d.length < 8 ? d.slice(0, 3) + '-' + d.slice(3) : d.slice(0, 3) + '-' + d.slice(3, d.length - 4) + '-' + d.slice(-4); });
  mask('rrn', function (d) { return d.length > 6 ? d.slice(0, 6) + '-' + d.slice(6, 13) : d; });
  $('birth').addEventListener('input', function () { err('birth', ''); });
  document.querySelectorAll('input[name=sex]').forEach(function (r) { r.addEventListener('change', function () { err('birth', ''); }); });
  ['name', 'addr', 'job'].forEach(function (id) { $(id).addEventListener('input', function () { err(id, ''); }); });

  function realDate(y, m, d) { var t = new Date(y, m - 1, d); return t.getMonth() === m - 1 && t.getDate() === d && t <= new Date() && y > 1900; }
  function birth() {
    var s = v('birth').replace(/\D/g, '');
    if (s.length === 6) { var yy = +s.slice(0, 2); s = (yy > new Date().getFullYear() % 100 ? '19' : '20') + s; }
    if (s.length !== 8 || !realDate(+s.slice(0, 4), +s.slice(4, 6), +s.slice(6))) return '';
    return s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6);
  }
  // 2020년 10월 이후 발급 번호는 검증식이 맞지 않으므로 날짜와 자릿수만 확인
  function rrnOk() {
    var s = v('rrn').replace(/\D/g, ''); if (s.length !== 13) return false;
    var c = { 9: 1800, 0: 1800, 1: 1900, 2: 1900, 5: 1900, 6: 1900, 3: 2000, 4: 2000, 7: 2000, 8: 2000 }[s[6]];
    return realDate(c + +s.slice(0, 2), +s.slice(2, 4), +s.slice(4, 6));
  }

  function ags() { return [$('ag-basic')].concat(hist ? [$('ag-health')] : [], rrnMode ? [$('ag-rrn')] : []); }
  function syncAll() { $('ag-all').checked = ags().every(function (x) { return x.checked; }); }
  $('ag-all').addEventListener('change', function () { var on = this.checked; ags().forEach(function (a) { a.checked = on; }); err('agree', ''); });
  ['ag-basic', 'ag-health', 'ag-rrn'].forEach(function (id) { $(id).addEventListener('change', function () { syncAll(); err('agree', ''); }); });

  $('f').addEventListener('submit', async function (e) {
    e.preventDefault();
    var bad = null;
    function need(id, ok, m, focusEl) { err(id, ok ? '' : m); if (!ok && !bad) bad = focusEl || $(id); }
    err('send', '');
    need('name', v('name'), '성함을 적어주세요.');
    if (rrnMode) need('rrn', rrnOk(), '주민등록번호 13자리를 다시 확인해주세요.');
    else {
      var b = birth(), s = sex();
      need('birth', b && s, !b ? '생년월일 8자리를 확인해주세요. 예: 19850312' : '성별을 골라주세요.', b ? document.querySelector('input[name=sex]') : null);
    }
    need('phone', /^0\d{8,10}$/.test(v('phone').replace(/\D/g, '')), '전화번호를 다시 확인해주세요.');
    need('addr', v('addr'), '주소를 적어주세요.');
    need('job', v('job'), '하시는 일을 적어주세요.');
    var qa = QS.map(function (_, i) { return hist === 'no' ? '없어요' : hist === 'yes' ? ans(i) : ''; }), h = [];
    if (hist === 'yes') {
      document.querySelectorAll('.entry').forEach(function (en) {
        var o = { d: en.querySelector('.x-d').value.trim(), k: [].map.call(en.querySelectorAll('.x-k:checked'), function (x) { return x.value; }), w: en.querySelector('.x-w').value.trim(), m: en.querySelector('.x-m').value.trim() };
        if (o.d || o.k.length || o.w || o.m) h.push(o);
      });
    }
    need('agree', ags().every(function (a) { return a.checked; }), '동의해주셔야 보낼 수 있어요.', $('ag-all'));
    if (bad) { bad.focus(); bad.scrollIntoView({ block: 'center' }); return; }
    if (this.elements.botcheck.checked) return;
    if (!live) { err('send', '시험 화면이라 보내지 않았어요. 입력은 모두 정상이에요.'); return; }

    var btn = $('send'); btn.disabled = true; btn.textContent = '보내는 중…';
    try {
      var data = { v: 1, at: new Date().toISOString(), name: v('name'), phone: v('phone'), addr: v('addr'), job: v('job'), want: picked('want'), budget: picked('budget')[0] || '', hist: hist, q: qa, h: h };
      if (rrnMode) data.rrn = v('rrn'); else { data.birth = birth(); data.sex = sex(); }
      var sealed = await PlanCrypto.seal(C.pubkey, data);
      var n = data.name, masked = n.length < 2 ? n : n[0] + '*' + (n.length > 2 ? n[n.length - 1] : '');
      var r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ access_key: C.accessKey, subject: '[josung.kr 가입설계] ' + masked, from_name: 'josung.kr', '안내': '아래 주소를 누르면 내용이 열립니다.', '열기': C.openUrl + '#' + sealed })
      });
      var j = await r.json(); if (!j || !j.success) throw new Error('fail');
      $('f').reset(); $('entries').textContent = '';
      $('form-area').hidden = true; $('done').hidden = false; scrollTo(0, 0); $('done-title').focus();
    } catch (x) {
      err('send', '전송이 잘 안 됐어요. 적은 내용은 그대로 있으니 잠시 후 다시 눌러주세요.');
    }
    btn.disabled = false; btn.textContent = '보내기';
  });
})();
