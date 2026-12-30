/* 계산 링크: 넣은 숫자를 주소의 # 뒤에 담아, 열면 같은 계산이 바로 나오게 합니다.
   쓰는 페이지: /retire /silson /pension /dividend /renewal (주소 형식 설명은 /llms.txt)
   # 뒤의 값은 여는 사람의 브라우저 안에서만 쓰이고, 서버나 방문 통계로는 보내지지 않습니다.

   페이지에는 <div class="share" data-share hidden></div> 와 아래 두 가지만 있으면 됩니다.
   window.CALC_LINK = {
     get: function () {…}        링크에 담을 { 이름: 값 }. 아직 결과가 없으면 null
     set: function (q, num) {…}  링크로 열었을 때 값을 넣고 계산. 숫자가 모자라면 false
   }                             num('이름', 최소, 최대, 없을 때 값): 숫자로 읽고 범위 안으로 맞춤 */
(function () {
  var calc = window.CALC_LINK, box = document.querySelector('[data-share]');
  if (!calc || !box) return;
  var NOTE = '링크를 열면 같은 숫자로 바로 계산돼요. 입력한 숫자는 링크 안에만 있고 어디에도 저장되지 않아요.';
  var sheet = !!navigator.share && matchMedia('(pointer:coarse)').matches;   // 폰·태블릿: 카톡 등으로 바로 보내는 창
  var btn = document.createElement('button'), note = document.createElement('p');
  btn.type = 'button'; btn.className = 'btn btn-ghost'; btn.textContent = sheet ? '이 계산 보내기' : '이 계산 링크 복사';
  note.setAttribute('role', 'status'); note.textContent = NOTE;
  box.appendChild(btn); box.appendChild(note);

  function link() {
    var v = calc.get(), a = [];
    for (var k in v) if (v[k] !== null && v[k] !== undefined && v[k] !== '') a.push(k + '=' + encodeURIComponent(v[k]));
    return a.length ? location.origin + location.pathname + '#' + a.join('&') : null;
  }
  function sync() { box.hidden = !link(); }
  function byHand(url) {                        // 카톡 안 화면처럼 자동 복사가 막힌 곳
    note.textContent = '여기서는 자동 복사가 안 돼요. 아래 주소를 꾹 눌러 복사하세요.';
    var i = document.createElement('input'); i.type = 'text'; i.readOnly = true; i.value = url; i.setAttribute('aria-label', '이 계산 링크');
    note.appendChild(i); i.focus(); i.select();
  }
  function copy(url) {
    function done() { note.textContent = '링크를 복사했어요. 카톡이나 메모장에 붙여 넣으세요.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { byHand(url); });
    else byHand(url);
  }
  btn.addEventListener('click', function () {
    var url = link(); if (!url) return;
    if (!sheet) { copy(url); return; }
    navigator.share({ title: document.title, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(url); });
  });
  ['input', 'change', 'click', 'submit'].forEach(function (t) {
    document.addEventListener(t, function (e) {
      if (box.contains(e.target)) return;
      if (t !== 'click' && note.textContent !== NOTE) note.textContent = NOTE;   // 숫자를 바꾸면 '복사했어요'를 지움
      setTimeout(sync, 0);
    });
  });

  function open() {
    var q = {}, any = false;
    location.hash.slice(1).split('&').forEach(function (p) {
      var i = p.indexOf('='); if (i < 1) return;
      try { q[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1)).trim(); any = true; } catch (_) {}
    });
    function num(k, lo, hi, none) {
      var v = parseFloat(String(q[k] === undefined ? '' : q[k]).replace(/,/g, ''));
      return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : none === undefined ? null : none;
    }
    var ok = any && calc.set(q, num);
    sync();
    if (!ok) return;
    var sec = box.closest('section'), y;
    function go() { sec.scrollIntoView({ behavior: 'instant' }); y = scrollY; }
    go(); if (document.fonts) document.fonts.ready.then(function () { if (Math.abs(scrollY - y) < 4) go(); });   // 글꼴이 늦게 와서 밀린 만큼 다시 맞춤
  }
  addEventListener('hashchange', open);
  open();
})();
