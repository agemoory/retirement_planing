(function () {
  var $ = function (id) { return document.getElementById(id); }, KEY = 'plan-open-key';
  var P = window.PlanCrypto, text = '';
  function get() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function put(k) { try { localStorage.setItem(KEY, k); return true; } catch (e) { return false; } }
  function pick(s) { // 메일 본문에서 봉투만 골라내기 (줄바꿈으로 끊긴 주소도 이어 붙임)
    var i = s.indexOf('#'); if (i > -1) s = s.slice(i + 1);
    var m = s.replace(/\s+/g, '').match(/[A-Za-z0-9_-]{100,}/); return m ? m[0] : '';
  }
  async function copy(t, btn) {
    var old = btn.textContent;
    try { await navigator.clipboard.writeText(t); btn.textContent = '복사했어요'; } catch (e) { btn.textContent = '길게 눌러 복사해주세요'; }
    setTimeout(function () { btn.textContent = old; }, 1500);
  }
  function rows(d) {
    var r = [['성함', d.name]];
    if (d.rrn) r.push(['주민번호', d.rrn]); else r.push(['생년월일', d.birth], ['성별', d.sex]);
    r.push(['전화번호', d.phone], ['주소', d.addr], ['하시는 일', d.job]);
    r.push(['관심 상품', d.want.join(', ') || '선택 안 함'], ['희망 보험료', d.budget || '선택 안 함']);
    r.push(['병력', d.hist === 'no' ? '네 가지 모두 없음' : d.hist === 'yes' ? '있음' : '적지 않음 (확인 필요)']);
    if (d.hist === 'yes') ['3개월 내 병원', '1년 내 추가·재검사', '5년 내 7회 통원·30일 처방·입원·수술', '10년 내 입원·수술'].forEach(function (q, i) { r.push([q, d.q[i] || '답 안 함']); });
    d.h.forEach(function (h, i) { r.push(['병력 상세 ' + (i + 1), [h.d, h.k.join(', '), h.w, h.m].filter(Boolean).join('\n')]); });
    r.push(['보낸 시각', new Date(d.at).toLocaleString('ko-KR')]);
    return r;
  }
  function show(d) {
    var r = rows(d); $('kv').textContent = '';
    r.forEach(function (x) {
      var w = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'), c = document.createElement('button');
      a.textContent = x[0]; b.textContent = x[1]; c.type = 'button'; c.textContent = '복사'; c.setAttribute('aria-label', x[0] + ' 복사');
      c.addEventListener('click', function () { copy(x[1], c); });
      w.append(a, b, c); $('kv').appendChild(w);
    });
    text = r.map(function (x) { return x[0] + ': ' + x[1].replace(/\n/g, ' / '); }).join('\n');
    $('v-title').textContent = d.name + ' 님'; $('view').hidden = false; $('v-title').focus();
  }
  async function tryOpen(s) {
    $('e-open').textContent = ''; $('view').hidden = true;
    try { show(await P.open(get(), s)); return true; }
    catch (e) { $('e-open').textContent = '열지 못했어요. 메일 내용이 잘렸거나 이 열쇠로 잠근 내용이 아니에요.'; return false; }
  }
  function draw() {
    var k = get(), s = pick(location.hash);
    $('need-key').hidden = !!k || !(s || window.PLAN.pubkey);
    $('paste').hidden = !k || !window.PLAN.pubkey && !s;
    $('setup').hidden = !!window.PLAN.pubkey;
    $('tools').hidden = !k;
    if (!window.PLAN.pubkey && k) reveal(k);
    if (k && s) tryOpen(s);
  }
  function reveal(k) { $('setup').hidden = false; $('s1').hidden = true; $('s2').hidden = false; $('code').textContent = k; $('pub').textContent = P.pubOf(k); }

  $('make').addEventListener('click', async function () {
    var k = await P.create();
    reveal(k.code);
    if (!put(k.code)) alertBox('이 브라우저에는 저장되지 않았어요. 여는 열쇠를 꼭 복사해 두세요.');
    $('tools').hidden = !get();
  });
  function alertBox(m) { var p = document.createElement('p'); p.className = 'err'; p.textContent = m; $('s2').prepend(p); }
  $('copy-code').addEventListener('click', function () { copy($('code').textContent, this); });
  $('copy-pub').addEventListener('click', function () { copy($('pub').textContent, this); });
  $('copy-all').addEventListener('click', function () { copy(text, this); });
  $('show-key').addEventListener('click', function () { reveal(get()); $('setup').scrollIntoView(); });
  $('drop-key').addEventListener('click', function () {
    if (this.dataset.sure) { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); return; }
    this.dataset.sure = 1; this.textContent = '열쇠를 따로 보관하셨나요? 한 번 더 누르면 지워요';
  });
  $('key-save').addEventListener('click', async function () {
    var k = $('key-in').value.replace(/\s+/g, ''), ok = false;
    try { ok = k.indexOf('JK1.') === 0 && (await P.open(k, await P.seal(P.pubOf(k), { t: 1 }))).t === 1; } catch (e) {}
    if (ok && window.PLAN.pubkey && P.pubOf(k) !== window.PLAN.pubkey && !pick(location.hash)) { $('e-key').textContent = '지금 쓰는 열쇠와 다른 열쇠예요.'; return; }
    if (!ok) { $('e-key').textContent = '열쇠 코드가 맞지 않아요. 처음부터 끝까지 복사했는지 확인해주세요.'; return; }
    $('key-in').value = ''; put(k); draw();
  });
  $('open-btn').addEventListener('click', function () { var s = pick($('blob').value); if (s) tryOpen(s); else $('e-open').textContent = '메일 본문을 통째로 붙여넣어 주세요.'; });
  addEventListener('hashchange', draw);
  draw();
})();
