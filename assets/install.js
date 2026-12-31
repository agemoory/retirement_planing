<<<<<<< HEAD
/* josung.kr 앱 설치 버튼: 메뉴 끝의 '설치' (폰·태블릿에서는 윗줄 오른쪽)
=======
/* josung.kr 앱 설치 버튼: 메뉴 끝의 '설치'
>>>>>>> 93710f0c (버킷리스트: 비공개 항목 완료 처리)
   - 안드로이드 크롬 등: 브라우저 설치 창을 바로 띄움
   - 아이폰·아이패드: 사파리 공유 → 홈 화면에 추가 안내
   - 이미 앱으로 열었으면 버튼을 숨김 */
(function(){
  if('serviceWorker' in navigator){
    addEventListener('load',function(){navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(function(){})});
  }
  var standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  var nav=document.querySelector('.site-header .nav');
<<<<<<< HEAD
  if(!nav)return;
  // 한 줄로 밀어 보는 메뉴에서 지금 페이지 이름이 가려지지 않게
  var cur=nav.querySelector('[aria-current]');
  if(cur&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=cur.offsetLeft-nav.offsetLeft-(nav.clientWidth-cur.offsetWidth)/2;
  if(standalone)return;

  var css=document.createElement('style');
  css.textContent=
  '.nav-install{position:relative;font:700 15px/1.4 var(--sans,inherit);color:var(--accent,#1A6B4A);background:none;border:1px solid currentColor;border-radius:999px;padding:4px 12px;margin:6px 0 6px -12px;cursor:pointer}'+
  '.nav-install::after{content:"";position:absolute;inset:-8px -6px}'+
  '.nav-install:hover{background:var(--accent-light,#EAF3EE)}'+
  '@media (max-width:1023px){.nav-install{margin:4px 0 4px auto}}'+
=======
  if(!nav||standalone)return;

  var css=document.createElement('style');
  css.textContent=
  '.nav .nav-install{font:inherit;font-weight:700;color:var(--accent,#1A6B4A);background:none;border:1px solid currentColor;border-radius:999px;padding:4px 12px;margin:6px 0;cursor:pointer;line-height:1.4}'+
  '.nav .nav-install:hover{background:var(--accent-light,#EAF3EE)}'+
>>>>>>> 93710f0c (버킷리스트: 비공개 항목 완료 처리)
  '.inst-bg{position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px}'+
  '.inst-box{background:#fff;color:#1a1a1a;border-radius:18px;max-width:420px;width:100%;padding:22px 22px 18px;box-shadow:0 10px 40px rgba(0,0,0,.25);font-size:16px;line-height:1.6}'+
  '.inst-box h3{margin:0 0 10px;font-size:19px}'+
  '.inst-box ol{margin:0 0 16px;padding-left:1.3em}.inst-box li{margin:6px 0}'+
  '.inst-box button{width:100%;min-height:46px;border:0;border-radius:12px;background:var(--accent,#1A6B4A);color:#fff;font:inherit;font-weight:700;cursor:pointer}';
  document.head.appendChild(css);

  var btn=document.createElement('button');
  btn.type='button';btn.className='nav-install';btn.textContent='설치';
  btn.setAttribute('aria-label','josung.kr 앱으로 설치');
<<<<<<< HEAD
  nav.insertAdjacentElement('afterend',btn);
=======
  nav.appendChild(btn);
>>>>>>> 93710f0c (버킷리스트: 비공개 항목 완료 처리)

  var deferred=null;
  addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e});
  addEventListener('appinstalled',function(){deferred=null;btn.remove()});

  var ua=navigator.userAgent;
  var ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var inApp=/KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//i.test(ua);

  function guide(title,steps){
    var bg=document.createElement('div');bg.className='inst-bg';
    var box=document.createElement('div');box.className='inst-box';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
    var h=document.createElement('h3');h.textContent=title;box.appendChild(h);
    var ol=document.createElement('ol');
    steps.forEach(function(s){var li=document.createElement('li');li.textContent=s;ol.appendChild(li)});
    box.appendChild(ol);
    var ok=document.createElement('button');ok.type='button';ok.textContent='알겠어요';box.appendChild(ok);
    bg.appendChild(box);document.body.appendChild(bg);ok.focus();
<<<<<<< HEAD
    function key(e){if(e.key==='Escape')close()}
    function close(){removeEventListener('keydown',key);bg.remove();btn.focus()}
    ok.addEventListener('click',close);
    bg.addEventListener('click',function(e){if(e.target===bg)close()});
    addEventListener('keydown',key);
=======
    function close(){bg.remove();btn.focus()}
    ok.addEventListener('click',close);
    bg.addEventListener('click',function(e){if(e.target===bg)close()});
    addEventListener('keydown',function k(e){if(e.key==='Escape'){close();removeEventListener('keydown',k)}});
>>>>>>> 93710f0c (버킷리스트: 비공개 항목 완료 처리)
  }

  btn.addEventListener('click',function(){
    if(deferred){
      deferred.prompt();
      deferred.userChoice.then(function(){deferred=null}).catch(function(){});
      return;
    }
    if(inApp){
      guide('브라우저에서 열어 주세요',['카톡·네이버 같은 앱 안에서는 설치가 안 돼요.','오른쪽 위(또는 아래) 메뉴에서 "다른 브라우저로 열기"를 누르세요.','열린 화면에서 다시 "설치"를 누르세요.']);
    }else if(ios){
      guide('아이폰에 설치하기',['Safari로 josung.kr을 여세요.','아래쪽 공유 버튼(네모에 위 화살표)을 누르세요.','"홈 화면에 추가"를 누르고, 오른쪽 위 "추가"를 누르세요.']);
    }else{
      guide('홈 화면에 설치하기',['브라우저 오른쪽 위 메뉴(⋮)를 누르세요.','"앱 설치" 또는 "홈 화면에 추가"를 누르세요.','이미 설치했다면 홈 화면의 "조성" 아이콘으로 여시면 돼요.']);
    }
  });
})();
