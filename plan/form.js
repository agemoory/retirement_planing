(function () {
  var C = window.PLAN, $ = function (id) { return document.getElementById(id); };
  var live = C.live === true;

  $('testbar').hidden = live;
  $('health').hidden = !C.askHealth;

  function picked(n) { return [].map.call(document.querySelectorAll('input[name=' + n + ']:checked'), function (x) { return x.value; }); }
  function sex() { var r = document.querySelector('input[name=sex]:checked'); return r ? r.value : ''; }
  function v(id) { return $(id).value.trim(); }
  function err(id, m) { $('e-' + id).textContent = m || ''; var el = $(id); if (el && el.tagName === 'INPUT') el.setAttribute('aria-invalid', m ? 'true' : 'false'); }

  // 병력은 유무만, 선택: '' = 답 안 함, 'no' = 모두 없음, 'yes' = 있음
  var hist = '';
  function setHist(x) {
    hist = hist === x ? '' : x; // 다시 누르면 선택 취소
    $('allno').setAttribute('aria-pressed', String(hist === 'no'));
    $('someyes').setAttribute('aria-pressed', String(hist === 'yes'));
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
  function ags() { return [$('ag-basic')].concat(hist ? [$('ag-health')] : []); }
  function syncAll() { $('ag-all').checked = ags().every(function (x) { return x.checked; }); }
  $('ag-all').addEventListener('change', function () { var on = this.checked; ags().forEach(function (a) { a.checked = on; }); err('agree', ''); });
  ['ag-basic', 'ag-health'].forEach(function (id) { $(id).addEventListener('change', function () { syncAll(); err('agree', ''); }); });

  $('f').addEventListener('submit', async function (e) {
    e.preventDefault();
    var bad = null;
    function need(id, ok, m, focusEl) { err(id, ok ? '' : m); if (!ok && !bad) bad = focusEl || $(id); }
    err('send', '');
    need('name', v('name'), '성함을 적어주세요.');
    var b = birth(), s = sex();
    need('birth', b && s, !b ? '생년월일 8자리를 확인해주세요. 예: 19850312' : '성별을 골라주세요.', b ? document.querySelector('input[name=sex]') : null);
    var ph = v('phone').replace(/\D/g, '');
    need('phone', /^0\d{8,10}$/.test(ph) && !(/^010/.test(ph) && ph.length < 11), '전화번호를 다시 확인해주세요.');
    need('addr', v('addr'), '주소를 적어주세요.');
    need('job', v('job'), '하시는 일을 적어주세요.');
    need('agree', ags().every(function (a) { return a.checked; }), '동의해주셔야 보낼 수 있어요.', $('ag-all'));
    if (bad) { bad.focus(); bad.scrollIntoView({ block: 'center' }); return; }
    if (this.elements.botcheck.checked) return;
    if (!live) { err('send', '시험 화면이라 보내지 않았어요. 입력은 모두 정상이에요.'); return; }

    var btn = $('send'); btn.disabled = true; btn.textContent = '보내는 중…';
    try {
      var body = {
        access_key: C.accessKey, subject: '[josung.kr 가입설계] ' + v('name'), from_name: 'josung.kr',
        '성함': v('name'), '생년월일': b, '성별': s, '전화번호': v('phone'), '주소': v('addr'), '하시는 일': v('job'),
        '관심 상품': picked('want').join(', ') || '선택 안 함', '희망 보험료': picked('budget')[0] || '선택 안 함'
      };
      if (C.askHealth) body['병력'] = { yes: '있음 (상세는 통화로 확인)', no: '모두 없음' }[hist] || '답 안 함 (확인 필요)';
      var r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(body)
      });
      var j = await r.json(); if (!j || !j.success) throw new Error('fail');
      $('f').reset();
      $('form-area').hidden = true; $('done').hidden = false; scrollTo(0, 0); $('done-title').focus();
    } catch (x) {
      err('send', '전송이 잘 안 됐어요. 적은 내용은 그대로 있으니 잠시 후 다시 눌러주세요.');
    }
    btn.disabled = false; btn.textContent = '보내기';
  });
})();
