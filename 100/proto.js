// 1분짜리 시제품 셋: 인생 질주(run), 조금만 더(more), 3초 인생(quick)
import{T,PI,M,G,glow,put,box,ball,cyl,cap,tor,cone,heart,star,sign,person,dog,tree,wins,grid,hands,free,live,stage,frame,size,table,PROP,CAST,R,calm}from'./world.js';
const $=i=>document.getElementById(i),rnd=(a,b)=>a+Math.random()*(b-a),W3=window.W3;
let SX='m',game=null,mute=false;const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('life-proto'))?.[k];const o=JSON.parse(localStorage.getItem('life-proto')||'{}');o[k]=v;localStorage.setItem('life-proto',JSON.stringify(o))}catch{}};
// ---------- 소리와 진동 ----------
let AC;const ac=()=>AC??=new(window.AudioContext||window.webkitAudioContext)();
const beep=(f,d=.08,type='sine',v=.12,to)=>{if(mute)return;try{const c=ac();c.resume();const o=c.createOscillator(),g=c.createGain(),n=c.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(c.destination);o.start();o.stop(n+d)}catch{}};
const boom=()=>{if(mute)return;try{const c=ac(),b=c.createBuffer(1,c.sampleRate*.5,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=.35;s.connect(g).connect(c.destination);s.start()}catch{}beep(160,.4,'sawtooth',.14,45)};
const chord=(L,gap=.07,v=.12)=>L.forEach((f,i)=>setTimeout(()=>beep(f,.22,'triangle',v),i*gap*1000));
const win=()=>chord([523,659,784]),great=()=>chord([523,659,784,1047,1319],.06,.15);
const buzz=x=>{try{navigator.vibrate?.(x)}catch{}};
// ---------- 화면 도우미 ----------
const say=(t,c='')=>{const e=$('big');e.className=c;e.innerHTML=t};
const pop=(t,c='')=>{const e=document.createElement('div');e.className='pop '+c;e.innerHTML=t;$('fx').append(e);setTimeout(()=>e.remove(),1300)};
const flash=c=>{const e=$('flash');e.className='';void e.offsetWidth;e.className=c};
const blink=f=>{$('lid').classList.add('shut');setTimeout(()=>{f();$('lid').classList.remove('shut')},130)};
const hud=(s,extra='')=>{$('hud').innerHTML=`<b>${Math.floor(s.age)}세</b><span class="bars">${[['몸',s.hp,'#6ff0a8'],['맘',s.joy,'#ffb35c']].map(([n,v,c])=>`<i class="${v<28?'dng':''}"><em>${n}</em><u><s style="width:${clamp(v,0,100)}%;background:${c}"></s></u></i>`).join('')}</span><b class="cash${s.cash<0?' neg':''}">${short(s.cash)}</b>${extra}`};
const panel=(h,c='')=>{$('ui').className=c;$('ui').innerHTML=h};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const NAMES={run:'인생 질주',more:'조금만 더',quick:'3초 인생'};
function finish(o){W3.tick=null;R.s.fog=null;$('mir').hidden=true;$('zone').hidden=true;say('');$('hint').textContent='';const b=store(game)||0,nw=o.score>b;if(nw)store(game,o.score);
 panel(`<div class="card"><p class="sys">${NAMES[game]}</p><h2>${o.t}</h2><p>${o.d}</p><div class="nums">${o.n.map(([a,x])=>`<div><small>${a}</small><b>${x}</b></div>`).join('')}</div>${o.more||''}<p class="rec">${nw?'새 기록이에요!':'최고 기록 '+o.show(b)}</p><button class="go" data-g="${game}">한 판 더</button><button data-g="menu">다른 게임 해보기</button></div>`,'mid');nw?great():win()}
const home=s=>dress(s);

// =====================================================================
// ② 조금만 더: 꾹 누르면 쌓이고, 무너지기 전에 손을 뗀다
// =====================================================================
const mt=(c,r=.25)=>M(c,{roughness:r,metalness:.35});
const ITEM={
pillow:[.15,g=>box(g,.44,.14,.3,'#ffffff',0,.07,0,{rad:.065})],paper:[.085,(g,i)=>{box(g,.42,.075,.32,i%2?'#fffaf0':'#e9eef7',0,.04,0,{rad:.012});box(g,.1,.02,.33,'#e8452c',.1,.075,0,{rad:.005,ns:1})}],coin:[.085,(g,i)=>{cyl(g,.2,.2,.075,mt(i%2?'#ffc62e':'#ffdc73'),0,.04,0);tor(g,.15,.012,'#d98f16',0,.08,0,{r:[PI/2,0,0],ns:1})}],
cup:[.17,(g,i)=>{cyl(g,.13,.095,.16,'#fff',0,.08,0);cyl(g,.133,.118,.07,i%2?'#8a5a3a':'#2f9e6f',0,.085,0,{ns:1})}],pad:[.12,(g,i)=>{const c=['#33303d','#e8452c','#2f7de1'][i%3];box(g,.34,.1,.2,c,0,.055,0,{rad:.045});for(const s of[-1,1])ball(g,.08,c,s*.16,.05,.06,{s:[1,.7,1.3]});ball(g,.025,'#ffd45c',.1,.11,-.02,{ns:1});ball(g,.03,'#fff',-.1,.11,0,{ns:1})}],
bag:[.21,(g,i)=>{const c=['#e2487f','#8a5a3a','#ffd45c','#2b2733'][i%4];box(g,.34,.2,.17,c,0,.1,0,{rad:.04});box(g,.08,.06,.02,mt('#ffc62e'),0,.13,.09,{rad:.01,ns:1});tor(g,.08,.015,c,0,.19,0,{arc:PI})}],heart:[.17,(g,i)=>heart(g,i%2?'#ff5f7f':'#ff8fa9',0,.09,0,.17)],
bottle:[.2,(g,i)=>{const r={r:[0,0,PI/2]};cyl(g,.095,.095,.3,M('#4fae57',{roughness:.12}),-.03,.1,0,r);cyl(g,.04,.09,.12,M('#4fae57',{roughness:.12}),.18,.1,0,{r:[0,0,-PI/2]});cyl(g,.097,.097,.12,i%2?'#fff':'#ffe27a',-.04,.1,0,{...r,ns:1})}],
roll:[.17,g=>{cyl(g,.15,.15,.165,'#ffffff',0,.085,0);cyl(g,.055,.055,.168,'#b98a5a',0,.086,0,{ns:1})}],plate:[.1,(g,i)=>{const c=['#33303d','#e8452c','#2f7de1','#ffc62e'][i%4];cyl(g,.24-.01*(i%3),.24-.01*(i%3),.09,c,0,.05,0);cyl(g,.09,.09,.095,'#dfe3e8',0,.05,0,{ns:1})}],
chick:[.15,(g,i)=>{ball(g,.13,'#d9822b',-.05,.09,0,{s:[1.25,.72,1]});cap(g,.03,.14,'#fff3e0',.17,.09,0,{r:[0,0,PI/2]});ball(g,.045,'#fff3e0',.27,.11,0)}],house:[.24,(g,i)=>{box(g,.32,.17,.26,['#fff3e0','#ffd9a8','#cfe4f5'][i%3],0,.085,0,{rad:.02});cone(g,.27,.11,['#e8452c','#3f8a78','#5b86c4'][i%3],0,.215,0,{seg:4,r:[0,PI/4,0]});box(g,.07,.1,.02,'#8a5a3a',0,.06,.135,{rad:.005,ns:1})}],
box:[.17,(g,i)=>{box(g,.36,.16,.28,i%2?'#d2a06a':'#c08a52',0,.08,0,{rad:.015});box(g,.07,.165,.285,'#f3e0bd',0,.08,0,{rad:.005,ns:1})}],book:[.09,(g,i)=>{const c=['#e8452c','#2f7de1','#31b56a','#8a6fc0'][i%4];box(g,.4,.08,.28,c,0,.04,0,{rad:.015});box(g,.38,.055,.27,'#fff',.015,.04,.01,{rad:.005,ns:1})}],
card:[.075,(g,i)=>{box(g,.24,.06,.36,'#e8291c',0,.03,0,{rad:.012});box(g,.2,.02,.32,'#fff6da',0,.06,0,{rad:.005,ns:1});ball(g,.06,['#e8452c','#2b2733','#ffc62e'][i%3],0,.065,.03,{s:[1,.3,1],ns:1})}],star:[.17,(g,i)=>star(g,mt(i%2?'#ffc62e':'#ffe27a'),0,.09,0,.17)],phone:[.075,(g,i)=>{box(g,.24,.06,.4,'#2b2733',0,.03,0,{rad:.02});box(g,.2,.012,.35,glow(i%2?'#74dcc0':'#7cc6f2',.3),0,.063,0,{rad:.005,ns:1})}],
pill:[.14,(g,i)=>{const r={r:[0,0,PI/2]};cap(g,.065,.12,i%2?'#e8452c':'#2f7de1',0,.07,0,r);cap(g,.066,.05,'#fff',.05,.07,0,r)}],cake:[.17,(g,i)=>{cyl(g,.21,.21,.13,i%2?'#ffd9e3':'#fff3d6',0,.065,0);tor(g,.19,.03,'#fff',0,.13,0,{r:[PI/2,0,0]});cyl(g,.015,.015,.07,'#7cc6f2',0,.16,.12,{ns:1})}]};
const WHO={mom:s=>({c:'#c77fb5',h:'#6a5a5e',long:1}),coach:()=>({c:'#e8452c',h:'#2b1c22',fit:1}),elder:s=>CAST.elders(s,'ok')[0],reaper:()=>({c:'#16141d',h:'#0f0e14',pale:1,leg:'#16141d'}),kid:s=>({...CAST.kid(s,'ok')[0],k:.8})};
const who=(k,s,f)=>{const o={...(WHO[k]?WHO[k](s):CAST[k](s,'ok')[0]),face:f,wave:0};const p=person(o,0,0,o.k||1);if(k==='reaper'){const h=p.userData.h;cyl(h,.62,.62,.025,'#0f0e14',0,.33,-.03);cyl(h,.24,.28,.36,'#0f0e14',0,.52,-.03)}return p};
const FACES=['ok','meh','mad','wow','joy'];let tw=null;
function scene(s,d,item){stage({s,raw:[d.set,0,0],day:d.day,night:d.night,empty:1,look:-.13});R.s.fog=null;R.cam.far=40;if(!['pub','shop','hospital','bank'].includes(d.set))table(R.root,-1.62,'#d9a066',1.9);
 const y0=d.set==='bank'?1.02:.77,g=new T.Group();g.position.set(-.36,0,-2.3);R.root.add(g);const F=FACES.map(f=>{const p=who(d.who,s,f);p.visible=f==='ok';g.add(p);return p});tw=item?{g,F,face:0,it:item,items:[],y0,x:.36,z:-1.5,A:0,danger:0,state:'up',n:0,top:0,look:0}:{g,F,face:0,items:[],state:'none',danger:0,look:0,top:0};W3.tick=towerTick}
const face=i=>{if(!tw||tw.face===i)return;tw.F.forEach((p,j)=>p.visible=j===i);tw.face=i};
function grow(n){while(tw.items.length<Math.min(n,24)){const i=tw.items.length,g=new T.Group(),[h,f]=ITEM[tw.it];f(g,i);g.userData.t=performance.now();g.userData.ry=(i*1.7%1-.5)*.5;R.root.add(g);tw.items.push(g);tw.top=(i+1)*h;beep(330*2**(i/12),.09,'triangle',.11);buzz(8)}}
function towerTick(t,dt){const K=tw;if(!K)return false;const now=performance.now(),w=K.state==='up'?Math.sin(now*.005*(1+K.danger*1.6))*(.012+K.danger*.05):0,A=K.A+w,h=K.it?ITEM[K.it][0]:0;K.look+=((K.state==='up'?clamp(K.top-.55,0,1.6)*.26:0)-K.look)*Math.min(1,dt*6);
 K.g.position.z+=((-2.3+K.danger*.45)-K.g.position.z)*Math.min(1,dt*5);if(K.state==='fall')K.g.position.y=Math.abs(Math.sin(now*.02))*.06;else if(K.state==='bank')K.g.position.y=0;
 K.items.forEach((o,i)=>{const u=o.userData;if(K.state==='up'){const y=i*h,q=calm?1:clamp((now-u.t)/130,0,1),z=1+Math.sin(q*PI)*.25;o.position.set(K.x+A*y**1.5*.9,K.y0+y*Math.cos(A*y*.4)+(1-q)*.25,K.z);o.rotation.set(0,u.ry,-A*y*.9);o.scale.setScalar(z)}
  else if(K.state==='fall'){u.v??=[Math.sign(K.A||1)*rnd(.4,1.6)*(1+i*.07),rnd(0,1.4),rnd(-.3,1.6),rnd(-7,7),rnd(-7,7)];u.v[1]-=9*dt;o.position.x+=u.v[0]*dt;o.position.y+=u.v[1]*dt;o.position.z+=u.v[2]*dt;o.rotation.x+=u.v[3]*dt;o.rotation.z+=u.v[4]*dt;if(o.position.y<.05){o.position.y=.05;u.v[1]*=-.35;u.v[0]*=.6;u.v[2]*=.5;u.v[3]*=.5;u.v[4]*=.5}}
  else if(K.state==='bank'){const q=clamp((now-K.t-i*22)/380,0,1);u.p??=o.position.clone();o.position.lerpVectors(u.p,END,q*q);o.position.y+=Math.sin(q*PI)*.35;o.scale.setScalar(1-q*.8);o.visible=q<1}});
 R.head=-.13+K.look;frame(calm?1:t);if(K.danger>.4&&K.state==='up'&&!calm){const c=$('scene');c.style.transform=`translate(${rnd(-1,1)*K.danger*3}px,${rnd(-1,1)*K.danger*3}px) scale(1.02)`}else $('scene').style.transform='';return true}
const END=new T.Vector3(0,.95,.1);
const TAG={h:['몸','#6ff0a8'],j:['맘','#ffb35c'],m:['돈','#ffd45c'],y:['수명','#c9b8ff']};
const lose=d=>[d.b.m&&'돈',d.b.h&&'몸',d.b.j&&'맘'].filter(Boolean).join(', ');
async function more(){const s=dress(born(SX));let id=runId;const alive=()=>id===runId;
 for(let k=0;;k++){let d;if(k===0)d=DEALS[0];else{d=await chooseDeal(s,fork(s));if(!alive())return}
  await hold(s,d,k===0);if(!alive())return;if(s.hp<=0)break;const a=s.age,N=pass(s);await years(s,a,N);if(!alive())return;if(over(s))break}
 if(s.age<100)s.age=Math.round(s.age);await hold(s,REAPER);if(!alive())return;const[t,d]=rank(s);
 finish({t,d,score:key(s),show:b=>`${Math.floor(b/1e10)}세, ${short(b%1e10)}`,n:[['떠난 나이',s.age+'세'],['남긴 돈',short(s.cash)],['아슬아슬',s.near+'번'],['무너짐',s.falls+'번']]})}
const years=async(s,a,N)=>{blinkTo(()=>{W3.tick=null;tw=null;stage({s,raw:['mirror',0,0],face:s.joy<30?'sad':s.joy<48?'meh':s.joy>68?'joy':'ok'})});hud(s);panel('');for(let i=a+1;i<=s.age;i++){say(`${i}세`,'yr');beep(500+i*4,.04,'square',.04);await wait(55)}if(N.length)pop(N[0],'bad');await wait(N.length?900:420);say('')};
const blinkTo=f=>calm?f():blink(f);
const ICON={h:'gym',j:'heart',m:'money'};
const chooseDeal=(s,F)=>new Promise(res=>{const show=F.map(d=>`<button class="fork" data-p="${d.id}"><img src="${iconOf3(d.it)}" alt=""><b>${d.n}</b><span style="color:${TAG[d.g][1]}">얻기 ${TAG[d.g][0]}</span><small>무너지면 ${lose(d)}</small></button>`).join('');blinkTo(()=>{W3.tick=null;tw=null;stage({s,idle:1})});panel(`<div class="forks">${show}</div>`,'low');say(s.hp<35?'몸이 위험해요':s.joy<30?'마음이 위험해요':'다음 욕심은?','ask');onPick=p=>{beep(600,.06);res(F.find(d=>d.id===p))}});
const icons={};function iconOf3(k){if(icons[k])return icons[k];const n='it_'+k;PROP[n]??=g=>{const h=ITEM[k][0],q=new T.Group();q.scale.setScalar(2.6);q.position.y=.1;g.add(q);const c=Math.max(2,Math.min(5,Math.floor(.75/h)));for(let i=0;i<c;i++){const e=new T.Group();ITEM[k][1](e,i);e.position.set(Math.sin(i*2)*.03,i*h,0);e.rotation.y=(i*1.7%1-.5)*.6;q.add(e)}};return icons[k]=W3.icon(n)}
const hold=(s,d,first)=>new Promise(res=>{const id=runId,D=deal(s,d);let t0=0,raf=0,warned=0,faked=0,done=0;blinkTo(()=>{scene(s,d,d.it);grow(1)});hud(s,s.streak>1?`<span class="st">연속 ${s.streak}</span>`:'');
 say(`<small>${d.n}</small>`,'ttl');panel(`<p class="line">${d.d}</p><div class="holdb" id="hb"><b>${d.go}</b><span>꾹 누르고 있기</span></div>`,'low');$('hint').textContent=first?'누르는 동안 쌓여요. 무너지기 전에 손을 떼세요!':'';
 const Z=$('zone');Z.hidden=false;const val=t=>{const v=gain(s,D,t);return d.g==='m'?'+'+short(v):d.g==='y'?'+'+v+'년':'+'+v};
 const tick=()=>{if(id!==runId)return;if(!t0||done)return;const t=(performance.now()-t0)/1000,left=D.T-t,r=risk(D,t);grow(1+Math.floor(t*(2+t*.28)));tw.danger=clamp(t/8,0,.85);
  const warn=left<D.w&&left>0;if(warn){if(!warned){warned=1;flash('warn');beep(1500,.12,'square',.16);buzz([40,20,40]);$('ui').classList.add('warn')}tw.A+=.022;tw.danger=1;face(2)}else{if(D.fake&&t>D.fake&&t<D.fake+.22){if(!faked){faked=1;beep(240,.1,'triangle',.1)}tw.A=.09}else tw.A*=.8;face(r>.3?1:0)}
  say(`<b style="font-size:${46+Math.min(d.g==='m'?18:46,t*8)}px">${val(t)}</b><small>1초 안에 무너질 확률 ${Math.round(r*100)}%</small>`,r>.35||warn?'hot':r>.18?'warm':'');
  if(left<=0)return end(D.T);raf=requestAnimationFrame(tick)};
 const down=e=>{if(t0||done)return;e.preventDefault?.();if(e.pointerId!=null)try{Z.setPointerCapture(e.pointerId)}catch{}t0=performance.now();ac().resume?.();$('hint').textContent='';$('hb')?.classList.add('on');tick()};
 const up=()=>{if(!t0||done)return;const t=(performance.now()-t0)/1000;if(t<.35){t0=0;cancelAnimationFrame(raf);$('hb')?.classList.remove('on');$('hint').textContent='톡 치지 말고 꾹 누르고 계세요';return}end(t)};
 async function end(t){done=1;cancelAnimationFrame(raf);Z.hidden=true;Z.onpointerdown=Z.onpointerup=Z.onpointercancel=null;keyDown=keyUp=null;const o=settle(s,D,Math.min(t,D.T));dress(s);
  if(o.fall){tw.A=tw.A||.2;tw.state='fall';face(3);boom();buzz([200,50,120]);flash('bad');say('와르르!','hot')}else{tw.state='bank';tw.t=performance.now();tw.danger=0;face(4);if(o.near){great();flash('gold');buzz([20,30,60])}else win();const v=d.g==='m'?'+'+short(o.m):d.g==='y'?'+'+o.y+'년':'+'+o[d.g];say(`<b>${v}</b>${o.near?'<small>아슬아슬! 두 배</small>':''}`,o.near?'gold':'')}
  hud(s,s.streak>1?`<span class="st">연속 ${s.streak}</span>`:'');const L=[o.fall&&o.m&&`돈 ${short(o.m)}`,o.fall&&o.h&&`몸 ${o.h}`,o.fall&&o.j&&`맘 ${o.j}`,!o.fall&&d.cost&&`돈 ${short(o.m)}`].filter(Boolean).join(', ');
  panel(`<p class="line res ${o.fall?'neg':''}">${o.fall?d.no:o.shy?'눈을 너무 빨리 피했어요. 아쉬워요.':d.ok}${L?`<small>${L}</small>`:''}${!o.fall&&!o.near?`<small>${(D.T-t).toFixed(1)}초 뒤에 무너질 뻔했어요</small>`:''}</p>`,'low');await wait(o.fall?1700:1450);if(id===runId)res()}
 Z.onpointerdown=down;Z.onpointerup=Z.onpointercancel=up;keyDown=down;keyUp=up});

// =====================================================================
// ③ 3초 인생: 3초 안에 고른다. 앞의 선택이 뒤에서 돌아온다
// =====================================================================
// [나이, 장소, 상대, 물건, 상황, 왼쪽[말, 반응, 돈%, 몸, 맘, 표정, 씨앗], 오른쪽[...], 머뭇거리면 되는 쪽]
const SEED=[
['bung',31,'street','elder','food','할머니가 붕어빵을 떨어뜨렸다!',['주워 드린다','“고맙네, 젊은이”',0,0,8,4,'a'],['내가 먹는다','꿀맛. 그런데 눈빛이…',0,2,4,2,'b'],1],
['wig',34,'office','boss','cap','팀장님 가발이 돌아갔다',['말한다','회의실이 얼어붙었다',-5,0,6,3,'a'],['모른 척한다','가발이 윙크했다',5,0,-4,0,'b'],0],
['lend',37,'pub','friend','money','친구: “100만원만…”',['빌려준다','친구가 울었다',-12,0,4,4,'a'],['거절한다','친구가 메모를 했다',0,0,-6,2,'b'],0],
['dog',40,'street','stranger','dog','강아지가 졸졸 따라온다',['데려간다','집에 털이 생겼다',-4,6,12,4,'a'],['뛰어 도망친다','강아지가 더 빨랐다',0,8,-4,3,'b'],1],
['call',43,'home','lover','phone','모르는 번호로 전화!',['받는다','“여보세요?” 목소리가 좋다',0,0,8,4,'a'],['끊는다','또 왔다. 또 끊었다',0,0,2,1,'b'],1],
['rookie',46,'office','junior','robot','신입이 반말을 했다',['나도 반말','둘이 친구가 됐다',0,0,9,4,'a'],['혼낸다','신입이 이름을 적어 갔다',0,-4,-4,2,'b'],1],
['tat',49,'shop','clerk','heart','문신을 새긴다면?',['용','등에서 용이 꿈틀',-4,-4,8,4,'a'],['하트','생각보다 크게 됐다',-4,-2,8,4,'b'],0],
['time',52,'park','friend','letter','타임캡슐에 하나만!',['라면','유통기한 3개월',0,0,4,4,'a'],['편지','첫 줄부터 오타',0,0,6,4,'b'],1],
['lotto',38,'shop','clerk','lotto','로또 번호, 누구 생일?',['엄마','엄마가 뿌듯해했다',-1,0,4,4,'a'],['전 애인','왜 아직 기억하지?',-1,0,-4,1,'b'],1]];
const BACK={
bunga:[70,'home','elder','food','그 할머니, 붕어빵 회장이었다',['유산을 받는다','팥으로 된 금고가 왔다',160,0,10,4],['붕어빵만 받는다','평생 무료. 매일 세 개',10,-8,22,4],1],
bungb:[70,'bank','elder','food','그 할머니가 판사석에 앉아 있다',['무릎 꿇는다','붕어빵 300개 배상',-25,-4,-4,2],['“맛있었어요”','법정이 웃었다. 무죄',0,0,18,4],0],
wiga:[58,'stage','boss','cap','팀장님이 가발 회사를 차렸다',['모델이 된다','전국 버스에 내 얼굴',90,0,8,4],['비웃는다','내 머리가 빠지기 시작했다',0,-6,-10,2],1],
wigb:[58,'office','boss','cap','가발이 얼굴로 날아왔다!',['받아 쓴다','너무 잘 어울린다. 승진',60,0,6,4],['피한다','창밖으로. 팀장님도 갔다',-10,0,-8,3],1],
lenda:[62,'pub','friend','coin','친구가 갚으러 왔다. 코인으로',['받는다','자는 사이 100배',200,0,10,4],['현금 줘','100만원과 어색함',5,0,-4,1],1],
lendb:[62,'home','friend','house','그 친구가 우리 집주인이 됐다',['월세를 올려 준다','친구가 메모를 지웠다',-30,0,-4,4],['이사 간다','새 집도 친구 거였다',-20,-6,-8,2],1],
doga:[60,'stage','clerk','dog','강아지가 나보다 유명해졌다',['매니저가 된다','월급을 간식으로 받았다',110,4,12,4],['질투한다','강아지가 날 해고했다',-10,0,-16,2],1],
dogb:[60,'street','boss','dog','그 강아지가 경찰견이 됐다',['달린다','20년 만의 재대결. 또 졌다',0,8,4,4],['손을 든다','주머니에서 간식 냄새',-10,0,-6,3],1],
calla:[55,'park','lover','rings','그 목소리와 결혼식장이다',['“네!”','신부 측 신랑 측 다 울었다',-15,4,26,4],['“여보세요?”','하객이 전화를 끊었다',0,0,-14,2],1],
callb:[55,'home','elder','phone','끊은 전화, 30억 당첨 안내였다',['다시 건다','“없는 번호입니다”',0,-4,-12,0],['울면서 잔다','꿈에서 받았다',0,8,-4,1],0],
rookiea:[66,'office','junior','trophy','반말하던 신입이 회장이 됐다',['“야, 축하해”','“고맙다 친구야” 고문 위촉',130,0,12,4],['존댓말','회장이 서운해서 울었다',10,0,-4,1],1],
rookieb:[66,'office','junior','letter','혼낸 신입이 회장이 됐다',['사과한다','사과를 분기별로 하란다',-10,-2,-8,1],['또 혼낸다','“이 맛이야” 감사실장 됐다',70,0,10,4],0],
tata:[76,'hospital','elder','fire','요양원에서 용 문신을 들켰다',['윗옷을 벗는다','전원 기립. 형님이 됐다',10,4,20,4],['미꾸라지라고 한다','추어탕이 나왔다',0,8,4,4],1],
tatb:[76,'hospital','doctor','heart','하트가 늘어져 감자가 됐다',['감자라고 우긴다','감자 농협 홍보대사',60,0,10,4],['운다','감자가 더 늘어졌다',0,-6,-10,0],1],
timea:[88,'home','kid','food','역대급 태풍! 남은 건 그 라면뿐',['끓인다','36년산. 온 동네가 줄 섰다',50,-8,20,4],['판다','박물관이 1억에 샀다',120,0,4,4],0],
timeb:[88,'park','friend','letter','36년 전 편지를 열었다',['읽는다','“치킨 시켜라” 시켰다',-1,-4,20,4],['태운다','불이 옮겨붙었다',-20,-8,-10,3],1],
lottoa:[73,'home','mom','lotto','1등! 엄마가 반을 달라신다',['다 드린다','엄마가 이자까지 돌려줬다',180,0,16,4],['모른 척','등짝이 먼저 알았다',90,-14,-8,2],1],
lottob:[73,'street','stranger','lotto','1등! 전 애인이 나타났다',['반을 준다','셋이서 밥을 먹었다. 왜 셋?',80,0,4,1],['뛴다','무릎이 먼저 나갔다',150,-16,2,3],1]};
const LAST=[100,'home','reaper','cake','저승사자: “가위바위보!”',['가위','저승사자도 가위. 한 살 더!',0,0,10,4],['보','“아이고” 한 살 더!',0,0,10,4],0];
async function quick(){const id=runId,s=dress(born(SX));s.cash=5000;s.joy=55;const seeds=[...SEED].sort(()=>Math.random()-.5).slice(0,7).sort((a,b)=>a[1]-b[1]),Q=[...seeds.map(x=>({a:x[1],k:x[0],c:x.slice(1)}))],links=[];let slow=0,n=0;
 while(Q.length){Q.sort((a,b)=>a.a-b.a);const q=Q.shift(),c=q.c;s.age=c[0];dress(s);const T0=Math.max(2,3.2-n*.08)+(n?0:1.2),r=await flick(s,c,T0,n===0,q.from);if(id!==runId)return;if(r.late)slow++;const o=c[5+r.i];
  s.cash+=Math.round(Math.max(3000,Math.abs(s.cash))*o[2]/100);s.hp=clamp(s.hp+o[3]-3,1,100);s.joy=clamp(s.joy+o[4]-2,1,100);if(q.k&&o[6]){const b=BACK[q.k+o[6]];Q.push({a:b[0],c:b,from:[q.a,o[0]]})}if(q.from)links.push([q.from,c[0],c[4],o[0],o[1]]);
  await react(s,c,r,o);if(id!==runId)return;n++}
 s.age=100;const r=await flick(s,LAST,2.2,false);if(id!==runId)return;await react(s,LAST,r,LAST[5+r.i]);if(id!==runId)return;s.age=101;
 const best=links.sort(()=>Math.random()-.5).slice(0,3).sort((a,b)=>a[1]-b[1]),T=s.cash>150000?['나비효과 재벌','계획은 없었어요. 운명이 다 했어요.']:slow>4?['우물쭈물의 달인','인생이 대신 골라 줬어요.']:s.joy>85?['웃다 간 사람','돌아온 업보마저 웃겼어요.']:s.hp<35?['몸으로 갚은 인생','업보는 무릎으로 왔어요.']:['평범하게 황당한 인생','다들 이 정도 사연은 있어요.'];
 finish({t:T[0],d:T[1],score:Math.max(1,s.cash),show:short,n:[['남긴 돈',short(s.cash)],['행복',Math.round(s.joy)],['머뭇거림',slow+'번']],more:`<ul class="links">${best.map(l=>`<li><b>${l[0][0]}세 “${l[0][1]}”</b> <span>덕분에</span> ${l[1]}세, ${l[4]}</li>`).join('')}</ul>`})}
const flick=(s,c,sec,first,from)=>new Promise(res=>{const id=runId;blinkTo(()=>{scene(s,{set:c[1],who:c[2],night:c[2]==='reaper',day:1},0);const p=new T.Group();PROP[c[3]](p);p.scale.setScalar(.36);p.position.set(.42,c[1]==='bank'?1.02:.79,-1.5);p.rotation.y=-.15;R.root.add(p);tw.prop=p});hud(s);
 say(`${from?`<em>${from[0]}세의 “${from[1]}”이 돌아왔다</em>`:''}<span>${c[4]}</span>`,'q'+(from?' back':''));if(from){beep(300,.25,'sine',.15,900);flash('gold')}else beep(700,.06);
 panel(`<div class="tb"><i style="animation-duration:${sec}s"></i></div><div class="duo"><button data-p="0">${c[5][0]}</button><button data-p="1">${c[6][0]}</button></div>`,'low');$('hint').textContent=first?'3초 안에 누르세요. 안 고르면 인생이 골라요!':'';let done=0;const t0=performance.now(),tk=setInterval(()=>{if(id!==runId)return clearInterval(tk);const l=sec-(performance.now()-t0)/1000;if(l<1.3&&!done){beep(880,.04,'square',.05);if(tw)tw.danger=.6;face(1)}},260);
 const go=(i,late)=>{if(done)return;done=1;clearInterval(tk);clearTimeout(tm);onPick=null;keyDown=null;res({i,late})},tm=setTimeout(()=>{if(id===runId)go(c[7],1)},sec*1000);onPick=p=>go(+p);keyDown=e=>{if(e.key==='ArrowLeft')go(0);if(e.key==='ArrowRight')go(1)}});
async function react(s,c,r,o){$('hint').textContent='';if(tw){tw.danger=o[5]===2?1:0;face(o[5]);const p=tw.prop;if(p&&!calm){const t0=performance.now(),f=()=>{const q=(performance.now()-t0)/500;if(q>1||!p.parent)return;p.position.y+=Math.sin(q*PI)*.02;p.rotation.y+=.25;requestAnimationFrame(f)};f()}}
 const good=o[2]>0||o[4]>5;good?win():o[5]===4?win():boom();buzz(good?25:120);if(r.late)flash('bad');document.querySelectorAll('.duo button').forEach((b,i)=>b.className=i===r.i?'sel':'off');dress(s);hud(s);say(`${r.late?'<em class="late">머뭇거리는 사이…</em>':''}<span>${o[1]}</span>`,'q ans');if(o[2]>=40)pop('돈 대박!','gold');else if(o[2]<=-10)pop('돈이 샌다','bad');else if(o[3]<=-8)pop('몸이 아프다','bad');else if(o[4]>=16)pop('행복!','gold');await wait(1150)}

// =====================================================================
// ① 인생 질주: 달리며 문을 몸으로 통과한다
// =====================================================================
const mul=(s,k)=>{s.cash=Math.round(Math.max(1000,s.cash)*k)},mo=x=>s=>{s.cash+=x};
// [문 이름, 효과 표시, 색, 하는 일, 지나간 뒤 한마디]
const GATE=[
[['야근','돈 +','#2f4a7d',s=>{mul(s,1.7);s.hp-=12;s.joy-=8},'통장은 웃고 몸은 울어요'],['칼퇴','맘 +','#ff8a4a',s=>{s.joy+=16;s.hp+=4},'노을을 봤어요']],
[['적금','돈 ×1.3','#31a56a',s=>mul(s,1.3),'티끌 모아 티끌'],['코인','×3 아니면 ÷3','#8a3fd0',s=>{const w=Math.random()<.5;mul(s,w?3:1/3);if(!w)s.joy-=10;return w?'떡상! 세 배!':'떡락… 삼분의 일'}]],
[['데이트','짝꿍 생김','#ff5f8a',s=>{s.mate=true;s.joy+=14;s.cash-=800},'같이 달리는 사람이 생겼어요'],['혼자 게임','맘 +','#5b5bd6',s=>{s.joy+=10;s.hp-=6},'레벨은 올랐어요']],
[['치킨','맘 +','#e8952c',s=>{s.joy+=16;s.hp-=13;s.fat=1},'바삭! 배도 바삭'],['헬스','몸 +','#e8452c',s=>{s.hp+=22;s.joy-=3},'팔뚝이 생겼어요']],
[['명품','매력 +','#c2407a',s=>{s.charm+=30;mul(s,.7);s.joy+=12},'거울이 좋아해요'],['저축','돈 ×1.4','#31a56a',s=>mul(s,1.4),'통장이 좋아해요']],
[['창업','×4 아니면 ÷4','#8a3fd0',s=>{const w=Math.random()<.45;mul(s,w?4:1/4);s.hp-=6;return w?'대박! 네 배!':'수건 300장이 남았어요'}],['버티기','돈 ×1.5','#2f4a7d',s=>{mul(s,1.5);s.joy-=9},'존버는 승리한다']],
[['강아지','멍!','#c98f5c',s=>{s.pet=1;s.joy+=14;s.hp+=6},'같이 달려요'],['고급차','폼 +','#33303d',s=>{mul(s,.65);s.joy+=14;s.charm+=10},'할부가 뒤따라와요']],
[['영끌 집','×2.5 아니면 ÷2','#8a3fd0',s=>{const w=Math.random()<.55;mul(s,w?2.5:.5);return w?'집값 폭등!':'이자 폭등…'}],['여행','맘 +','#2f9ec0',s=>{s.joy+=22;mul(s,.85)},'사진 900장 찍었어요']],
[['건강검진','몸 +','#46b3a5',s=>{s.hp+=20;s.cash-=300},'미리 찾아서 다행'],['술자리','맘 +','#4fae57',s=>{s.joy+=16;s.hp-=14},'신발이 한 짝뿐이에요']],
[['임원 승진','돈 ×2','#2f4a7d',s=>{mul(s,2);s.hp-=14;s.joy-=12},'방이 생기고 친구가 줄었어요'],['가족 식사','맘 +','#ff8a4a',s=>{s.joy+=20;s.hp+=5},'된장찌개가 최고예요']],
[['라떼 토크','맘 +','#8a5a3a',s=>{s.joy+=10;s.charm-=15},'아무도 안 듣고 있어요'],['산책','몸 +','#31a56a',s=>{s.hp+=18;s.joy+=4},'무릎이 고마워해요']],
[['고스톱','×2 아니면 ÷2','#8a3fd0',s=>{const w=Math.random()<.5;mul(s,w?2:.5);return w?'쓰리고!':'고박!'}],['낮잠','몸 +','#6c5ce0',s=>{s.hp+=18},'꿀잠']],
[['기부','매력 +','#ff5f8a',s=>{mul(s,.6);s.joy+=25;s.charm+=20},'동상이 세워졌어요'],['금고','돈 ×1.5','#31a56a',s=>{mul(s,1.5);s.joy-=8},'비밀번호를 까먹었어요']]];
const V=9.5,GAP=36;
function bld(tier,i){const g=new T.Group(),h=[1.7,2.8,5.2,8.5][tier]*(1+(i%3)*.18),w=2.2,c=[['#c9604a','#b98a5a','#8f7a6a'],['#fbeed8','#f0c46a','#dfeee6'],['#fffaf2','#ffd9c0','#dfe8f2'],['#4f9fc0','#6fc3d4','#5b86c4']][tier][i%3];box(g,w,h,2.4,tier===3?M(c,{roughness:.12,metalness:.3}):c,0,h/2,0,{rad:.06});box(g,w+.12,.16,2.5,['#8f4030','#3f8a78','#e8452c','#e6f7fb'][tier],0,h+.05,0,{rad:.04});const r=Math.max(1,Math.floor((h-.6)/.75));wins(g,[...grid(0,.8,1.22,3,r,.62,.75)],.36,.42);const sd=i%2?1:-1;wins(g,grid(0,.8,0,3,r,.7,.75).map(([a,y])=>[sd*1.12,y,a,PI/2]),.36,.42);if(tier===0)sign(g,i%2?'월세 있음':'반지하',.9,.3,'#fff3e0','#8a3a22',0,.35,1.24);if(tier===3)cone(g,.08,1,'#ffd45c',0,h+.6,0);return g}
function door(a,x){const g=new T.Group();g.position.x=x;for(const s of[-1,1])cyl(g,.08,.08,2.7,'#ffffff',s*.98,1.35,0);box(g,2.1,.16,.18,a[2],0,2.72,0,{rad:.05});put(g,G('dg',()=>new T.PlaneGeometry(1.88,2.6)),M(a[2],{transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false,emissive:a[2],emissiveIntensity:.35}),0,1.33,0,{ns:1});sign(g,a[0],1.8,.72,a[2],'#ffffff',0,1.95,.05);sign(g,a[1],1.8,.42,'#ffffff',a[2],0,1.32,.05);return g}
async function run(){const id=runId,s=dress(born(SX));s.cash=3000;s.hp=70;s.joy=60;s.fat=0;await document.fonts.load('40px Jua',GATE.flat().map(a=>a[0]+a[1]).join('')+'월세있음반지하100살').catch(()=>{});if(id!==runId)return;
 free(R.root);if(R.h){free(R.h);R.cam.remove(R.h)}tw=null;const root=R.root;$('mir').hidden=false;panel('','none');say('');$('hint').textContent='좌우로 밀어서 문을 고르세요';
 const paint=()=>{const c=sky(s.age);R.s.background.set(c[1]);R.s.fog=new T.Fog(c[1],22,58);R.L.l.color.set(s.age>75?'#ffc79a':'#fff1dc')};R.L.l.intensity=2.1;R.L.f.intensity=.75;R.s.environmentIntensity=.6;R.cam.far=75;size();R.coins.visible=false;paint();
 box(root,5.2,.1,90,'#7f7a8c',0,-.06,-38,{rad:.01});for(const q of[-1,1]){box(root,.5,.16,90,'#e9dfd3',q*2.7,-.01,-38,{rad:.02});box(root,14,.08,90,'#8fd070',q*9.9,-.05,-38,{rad:.01})}
 const mv=[],add=(o,z,u={})=>{o.position.z=z;Object.assign(o.userData,u);root.add(o);mv.push(o);return o};for(let i=0;i<14;i++){const d=new T.Group();box(d,.14,.02,1.8,'#ffffff',0,.005,0,{rad:.009,ns:1});add(d,-i*6,{loop:84})}
 let bi=0;const tier=()=>({rent:0,villa:1,apt:2,han:3})[s.home];const city=z=>{for(const q of[-1,1]){const b=bld(tier(),bi++);b.position.x=q*5;add(b,z,{bld:1,rise:performance.now()});if(bi%4<2){const g=new T.Group();tree(g,0,0,1,Math.floor(bi/6)%4,bi);g.position.x=q*3.3;add(g,z+2.4,{})}}};for(let z=-6;z>-60;z-=5.5)city(z);let nextB=5.5;
 let x=0,tx=0,dist=0,gi=0,rows=0,sp=1,over_=0,hit=0,combo=0,shown='',bob=0,F=[],shake=0;
 const row=z=>{const L=rnd(-1.15,1.15),k=Math.random(),t=k<.5?'coin':k<.72?'heart':k<.86?'pill':'bad';for(let i=0;i<4;i++){const g=new T.Group();if(t==='coin'){cyl(g,.27,.27,.07,mt('#ffc62e'),0,.75,0,{r:[PI/2,0,0]})}else if(t==='heart')heart(g,'#ff5f7f',0,.75,0,.32);else if(t==='pill'){cap(g,.09,.2,'#31b56a',0,.75,0,{r:[0,0,.7]})}else if(i%2===0){box(g,.75,.75,.4,'#4a4558',0,.4,0,{rad:.06});sign(g,'청구서',.66,.34,'#fff','#e8291c',0,.48,.21)}else continue;g.position.x=t==='bad'?clamp(L+(i?1.3:-.6),-1.7,1.7):clamp(L+Math.sin(i*.8)*.4,-1.8,1.8);add(g,z-i*1.5,{pick:t,turn:t!=='bad'})}};
 const gate=i=>{const p=[...GATE[i]];if(Math.random()<.5)p.reverse();const g=new T.Group();g.add(door(p[0],-1.06),door(p[1],1.06));add(g,i?-GAP-18:-30,{gate:p})};
 const crew=()=>{F.forEach(p=>root.remove(p));F=[];const put2=(p,x,z)=>{p.position.set(x,0,z);p.userData.crew=x;root.add(p);F.push(p)};if(s.mate)put2(person(mate({...s,love:s.joy}),0,0,.95,.35),-1.55,-3.1);if(s.mate&&s.age>=42)put2(person({c:'#ff9f3a',h:'#3b2a25',face:'joy'},0,0,clamp(.5+(s.age-42)*.02,.5,.92),-.35),1.6,-3.5);if(s.pet)put2(dog(0,0,.8,PI),.95,-2.6)};
 const me=()=>{const k=[s.home,Math.round(s.hp/12),Math.round(s.joy/12),Math.round(s.charm/15),Math.round(s.age/5),s.mate,s.pet].join();if(k===shown)return;shown=k;if(R.h){free(R.h);R.cam.remove(R.h)}R.h=hands(s,'idle');R.cam.add(R.h);const I=R.icon;free(I.root);I.root.rotation.y=0;I.root.add(person({...hero(s),cane:0}));I.s.background=new T.Color('#bfe3ee');crew();paint()};
 dress(s);me();hud(s);gate(0);row(-13);row(-40);let lastGate=0;
 const Z=$('zone');Z.hidden=false;let px=null;Z.onpointerdown=e=>{px=e.clientX;try{Z.setPointerCapture(e.pointerId)}catch{}$('hint').textContent='';ac().resume?.()};Z.onpointermove=e=>{if(px==null)return;tx=clamp(tx+(e.clientX-px)/Math.min(innerWidth,520)*6.4,-1.75,1.75);px=e.clientX};Z.onpointerup=Z.onpointercancel=()=>px=null;keyDown=e=>{if(e.key==='ArrowLeft'){tx=-1.05;$('hint').textContent=''}if(e.key==='ArrowRight'){tx=1.05;$('hint').textContent=''}};
 const end=()=>{over_=1;setTimeout(()=>{if(id!==runId)return;const ok=s.age>=100;finish({t:ok?(s.cash>=1e6?'백 살 재벌 러너':s.joy>75?'웃으며 결승선':s.mate?'함께 달린 백 살':'백 살 완주'):s.joy<=0?'달릴 이유를 잃었다':'숨이 차서 여기까지',d:ok?'70년을 1분 만에 달렸어요.':s.joy<=0?'가끔은 노는 문으로 가 보세요.':'가끔은 몸에 좋은 문으로 가 보세요.',score:Math.min(100,Math.floor(s.age))*1e10+Math.max(0,s.cash),show:b=>`${Math.floor(b/1e10)}세, ${short(b%1e10)}`,n:[['달린 나이',Math.floor(s.age)+'세'],['남긴 돈',short(s.cash)],['몸',Math.round(s.hp)],['맘',Math.round(s.joy)]]})},900)};
 W3.tick=(t,dt)=>{if(id!==runId)return true;if(!over_){sp=Math.min(1.35,sp+dt*.006);const v=V*sp*dt;dist+=v;x+=(tx-x)*Math.min(1,dt*12);bob+=v;s.age=Math.min(100,s.age+dt*70/(GAP*GATE.length/(V*1.17)));s.hp-=dt*(.55+(s.age-30)*.012);s.joy-=dt*.75;
   for(let i=mv.length-1;i>=0;i--){const o=mv[i],u=o.userData,z0=o.position.z;o.position.z+=v;const z=o.position.z;if(u.loop&&z>4){o.position.z-=u.loop;continue}if(u.rise){const q=clamp((performance.now()-u.rise)/500,0,1);o.scale.y=.02+.98*(1-(1-q)**3);if(q>=1)u.rise=0}if(u.turn)o.rotation.y=t*4;
    if(u.gate&&z0<-.4&&z>=-.4){const a=u.gate[x<0?0:1],b=s.cash,h=s.home,m=a[3](s)||a[4];s.hp=clamp(s.hp,0,100);s.joy=clamp(s.joy,0,100);s.charm=clamp(s.charm,5,100);dress(s);me();const up=s.cash>=b*2,dn=s.cash<b*.6;pop(m,up?'gold':dn?'bad':'');up?(great(),flash('gold')):dn?(boom(),flash('bad'),shake=1):win();buzz(up?[20,30,50]:35);if(s.home!==h){const T1=tier();mv.filter(q=>q.userData.bld&&q.position.z<-4).forEach((q,j)=>{const n=bld(T1,j);n.position.x=q.position.x;n.position.z=q.position.z;root.remove(q);root.add(n);mv[mv.indexOf(q)]=n;n.userData={bld:1,rise:performance.now()+j*40}});say(T1>({rent:0,villa:1,apt:2,han:3})[h]?'동네가 좋아졌다!':'동네가 바뀌었다…','q');setTimeout(()=>id===runId&&say(''),900)}lastGate=1}
    if(u.pick&&z>-.75&&z0<=-.4&&Math.abs(o.position.x-x)<(u.pick==='bad'?.6:.55)&&!u.got){u.got=1;o.visible=false;if(u.pick==='coin'){combo++;s.cash+=Math.round(250+Math.max(0,s.cash)*.012);beep(700*2**(Math.min(combo,12)/12),.07,'triangle',.1)}else if(u.pick==='heart'){s.joy+=3;beep(880,.08)}else if(u.pick==='pill'){s.hp+=3;beep(620,.08)}else{s.cash=Math.round(s.cash*.85);s.joy-=4;shake=1;boom();buzz(90);pop('청구서! 돈 -15%','bad');flash('bad')}}
    if(z>5){root.remove(o);mv.splice(i,1)}}
   nextB-=v;if(nextB<=0){nextB=5.5;city(-56)}const g2=Math.floor((dist+18)/GAP);if(g2>gi&&g2<GATE.length){gi=g2;gate(gi);row(-GAP-18+GAP*.72);row(-GAP-18+GAP*.36)}
   s.hp=clamp(s.hp,0,100);s.joy=clamp(s.joy,0,100);if((hit+=dt)>.12){hit=0;hud(s);me()}if(s.hp<=0||s.joy<=0||s.age>=100){hud(s);if(s.age>=100){great();flash('gold');pop('100세!','gold')}else{boom();flash('bad')}end()}}
  shake*=.88;const run=calm?0:Math.sin(bob*1.15),tired=1+clamp((45-s.hp)/45,0,1);R.cam.rotation.order='YXZ';R.cam.position.set(x+(calm?0:shake*rnd(-.08,.08)),1.42+(calm?0:Math.abs(run)*.05*tired),.15);R.cam.rotation.set(-.15,(tx-x)*-.05,(x-tx)*.035+run*.006*tired);
  if(R.h){const c=R.h.children;c.forEach((a,i)=>{const q=calm?0:Math.sin(bob*1.15+i*PI);a.position.y=-.3+q*.1;a.position.z=-.95-q*.12})}F.forEach((p,i)=>{p.position.y=calm?0:Math.abs(Math.sin(bob*1.2+i))*.12});live(root,t);
  const r=R.r;r.setScissorTest(false);r.setViewport(0,0,R.el.clientWidth,R.el.clientHeight);r.render(R.s,R.cam);const b=$('mir').getBoundingClientRect(),I=R.icon,H=R.el.clientHeight;r.setScissorTest(true);r.setViewport(b.left,H-b.bottom,b.width,b.height);r.setScissor(b.left,H-b.bottom,b.width,b.height);I.cam.position.set(0,1.32,4.1);I.cam.lookAt(0,1.12,0);live(I.root,t);r.render(I.s,I.cam);r.setScissorTest(false);r.setViewport(0,0,R.el.clientWidth,R.el.clientHeight);return true}}

// ---------- 시작 ----------
let runId=0,onPick=null,keyDown=null,keyUp=null;
const menu=()=>{runId++;W3.tick=null;tw=null;R.s.fog=null;R.cam.far=40;size();game=null;$('mir').hidden=true;$('zone').hidden=true;$('hud').innerHTML='';say('');$('hint').textContent='';R.r.setScissorTest(false);const s=dress({...born(SX),mate:true,age:38,cash:50000,joy:80,pet:1});stage({s,idle:1});
 panel(`<div class="card start"><h1>어떤 게 제일 재밌어요?</h1><p>1분짜리 인생게임 셋이에요. 다 해보고 하나만 골라 주세요.</p>${[['run','car','달리면서 문을 몸으로 고른다'],['more','money','꾹 누르다가 무너지기 전에 뗀다'],['quick','ring','3초 안에 고르면 나중에 돌아온다']].map(([k,i,d])=>`<button class="pickg" data-g="${k}"><img src="${W3.icon(i==='ring'?'letter':i)}" alt=""><span><b>${NAMES[k]}</b>${d}${store(k)?'<small>해봤어요</small>':''}</span></button>`).join('')}<div class="opt"><button data-x="sx">${SX==='m'?'남자로':'여자로'} 시작</button><button data-x="mute">소리 ${mute?'켜기':'끄기'}</button></div></div>`,'mid')};
const start=k=>{runId++;game=k;onPick=keyDown=keyUp=null;W3.tick=null;tw=null;R.s.fog=null;R.cam.far=40;const Z=$('zone');Z.onpointerdown=Z.onpointermove=Z.onpointerup=Z.onpointercancel=null;size();panel('');try{ac().resume()}catch{}({run,more,quick})[k]()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.g)b.dataset.g==='menu'?menu():start(b.dataset.g);else if(b.dataset.p!=null)onPick?.(b.dataset.p);else if(b.dataset.x==='sx'){SX=SX==='m'?'f':'m';menu()}else if(b.dataset.x==='mute'){mute=!mute;menu()}else if(b.dataset.x==='quit')menu()});
addEventListener('keydown',e=>{if(e.repeat)return;if((e.key===' '||e.key==='Enter')&&keyUp){e.preventDefault();keyDown?.({})}else if(!keyUp)keyDown?.(e)});addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')keyUp?.()});addEventListener('contextmenu',e=>e.preventDefault());
if(W3)menu();else panel('<div class="card"><h2>3D를 켤 수 없어요</h2><p>다른 브라우저로 열어 주세요.</p></div>','mid');
window.PROTO={get tw(){return tw},start,menu};
