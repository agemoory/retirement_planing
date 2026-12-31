/* 홈의 '새해 편지 보내기' 팝업. 닫거나 눌러서 들어가면 그날은 다시 뜨지 않음.
   LAST 날짜(한국 시간)가 지나면 저절로 안 뜸. 없애려면 index.html의 이 스크립트 한 줄만 지우면 됨 */
(function () {
  var LAST = '2027-02-09', KEY = 'ny2027-popup';   // 설날 2월 7일, 연휴 끝까지
  var today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), seen = null;
  try { seen = localStorage.getItem(KEY); } catch (_) {}
  if (today > LAST || seen === today || location.hash || !window.HTMLDialogElement) return;
  var css = document.createElement('style');
  css.textContent =
    '.ny{width:min(400px,calc(100vw - 32px));max-height:calc(100vh - 32px);padding:0;border:0;border-radius:18px;background:#24102F;color:#FFF3DE;overflow:auto;box-shadow:0 24px 70px -10px rgba(20,5,25,.7)}' +
    '.ny::backdrop{background:rgba(18,8,26,.55)}' +
    '.ny img{display:block;width:100%;height:auto;aspect-ratio:8/5;object-fit:cover}' +
    '.ny div{padding:20px 22px 12px;text-align:center}' +
    '.ny h2{margin:0;font-family:var(--serif);font-size:24px;line-height:1.35;color:inherit}' +
    '.ny p{margin:8px 0 18px;font-size:16px;line-height:1.6;color:#EBD9D3}' +
    '.ny a{display:block;padding:14px;border-radius:12px;background:#C5303A;color:#fff;font-size:17px;font-weight:700;text-decoration:none}' +
    '.ny a:hover{background:#AE2630;color:#fff}' +
    '.ny button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}' +
    '.ny .no{min-height:46px;margin-top:4px;padding:0 16px;font-size:15px;color:#EBD9D3}' +
    '.ny .x{position:absolute;top:8px;right:8px;width:44px;height:44px;padding:12px;border-radius:50%;background:rgba(18,8,26,.55)}' +
    '.ny .x svg{display:block}' +
    '.ny :focus-visible{outline:3px solid #FFD48A;outline-offset:2px}' +
    '@media (prefers-reduced-motion:no-preference){.ny[open]{animation:ny .45s cubic-bezier(.2,.8,.3,1)}@keyframes ny{from{opacity:0;transform:translateY(26px)}}}';
  var d = document.createElement('dialog');
  d.className = 'ny'; d.setAttribute('aria-labelledby', 'ny-t');
  d.innerHTML = '<img src="/assets/newyear-popup-bok.jpg" width="800" height="500" alt="해 뜨는 바닷가를 복주머니를 물고 달리는 붉은 양과 아기 양">' +
    '<div><h2 id="ny-t">새해 편지 보내기</h2><p>이름만 적으면 불꽃이 그 이름을 그리는<br>새해 카드가 만들어져요.</p>' +
    '<a href="/2027/#make">내 카드 만들기</a><button type="button" class="no">오늘은 그만 보기</button></div>' +
    '<button type="button" class="x" aria-label="닫기"><svg viewBox="0 0 20 20" width="20" height="20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17"/></svg></button>';
  function done() { try { localStorage.setItem(KEY, today); } catch (_) {} }
  d.addEventListener('close', done);
  d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('button')) d.close(); else if (e.target.closest('a')) done(); });
  var img = d.querySelector('img'), shown = false;
  function show() { if (shown || document.querySelector('.inst-bg,dialog[open]')) return; shown = true; document.head.appendChild(css); document.body.appendChild(d); d.showModal(); }
  img.onload = function () { setTimeout(show, 700); }; img.onerror = function () { img.remove(); show(); };
})();
