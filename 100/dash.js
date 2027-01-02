// 인생 질주: 한 번 질주가 1년. 봄에서 겨울까지 달리며 문을 골라 통과하고, 뒤에서는 할부가 쫓아온다.
// 규칙은 update(dt), 그림은 dash3d.js. 시험할 때는 window.DASH.life 로 그림 없이 돌린다.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const short=x=>Math.abs(x)>=10000?(x/10000).toFixed(Math.abs(x)>=1e6?0:1)+'억':Math.round(x).toLocaleString()+'만';
const $=i=>document.getElementById(i),rnd=(a,b)=>a+Math.random()*(b-a),pick=L=>L[Math.floor(Math.random()*L.length)];
const KEY='life-dash',load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}};let DB=load();const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch{}};
// ---------- 소리 ----------
let AC,OUT,MUS,MLP,NB,sim=false;const quiet=()=>DB.mute||sim;
const ac=()=>{if(!AC){const c=AC=new(window.AudioContext||window.webkitAudioContext)(),k=c.createDynamicsCompressor();k.threshold.value=-15;k.ratio.value=5;k.release.value=.12;OUT=c.createGain();OUT.gain.value=.95;OUT.connect(k).connect(c.destination);MUS=c.createGain();MUS.gain.value=.6;MLP=c.createBiquadFilter();MLP.type='lowpass';MLP.frequency.value=16000;MUS.connect(MLP).connect(OUT);NB=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state==='suspended')AC.resume();return AC};
// 음 하나(tone)와 바람 소리 하나(hiss)로 모든 소리를 만든다
const tone=(f,d,type,v,to,at=0,out)=>{const c=ac(),o=c.createOscillator(),g=c.createGain(),n=at||c.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+.004);g.gain.exponentialRampToValueAtTime(.0008,n+d);o.connect(g).connect(out||OUT);o.start(n);o.stop(n+d+.01)};
const hiss=(d,f,to,v,q=1,type='bandpass',at=0,out)=>{const c=ac(),o=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),n=at||c.currentTime;o.buffer=NB;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,n);b.frequency.exponentialRampToValueAtTime(to,n+d);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+Math.min(.02,d*.2));g.gain.exponentialRampToValueAtTime(.0008,n+d);o.connect(b).connect(g).connect(out||OUT);o.start(n,Math.random()*.5);o.stop(n+d+.01)};
const snd=f=>(...a)=>{if(quiet())return;try{f(...a)}catch{}},beep=snd((f,d=.08,type='sine',v=.12,to)=>tone(f,d,type,v,to)),mid=m=>440*2**((m-69)/12);
const SFX={coin:snd(n=>{const m=84+[0,2,4,7,9,12,14,16,19,21,24][Math.min(10,n>>1)],f=mid(m);tone(f,.05,'square',.035);const t=AC.currentTime+.045;tone(f*1.335,.22,'triangle',.13,0,t);tone(f*2.67,.1,'sine',.04,0,t)}),
 jump:snd(()=>{tone(240,.2,'sine',.13,640);hiss(.22,500,2600,.09,.8)}),land:snd(k=>{tone(k?120:170,k?.24:.1,'sine',k?.4:.16,45);hiss(k?.3:.1,k?900:1400,200,k?.22:.08,.6,'lowpass')}),
 hit:snd(()=>{tone(190,.28,'sine',.5,38);tone(95,.2,'sawtooth',.13,40);hiss(.1,3800,700,.3,.7);hiss(.35,900,120,.25,.5,'lowpass')}),near:snd(()=>{hiss(.26,700,4200,.16,1.6);tone(880,.09,'sine',.04,1480)}),step:snd(()=>hiss(.045,rnd(900,1300),400,.05,.8)),
 pad:snd(()=>{tone(180,.45,'sine',.3,1250);tone(360,.4,'triangle',.07,2000);hiss(.5,500,5200,.16,.9)}),board:snd(()=>{hiss(.3,900,3400,.1,1.4);tone(520,.1,'triangle',.08,780);tone(1040,.25,'triangle',.06,0,AC.currentTime+.09)}),
 door:snd(()=>{hiss(.32,600,3600,.14,.9);[76,79,84,88].forEach((m,i)=>tone(mid(m),.3,'triangle',.09,0,AC.currentTime+i*.055))}),grab:snd(()=>{tone(110,.7,'sawtooth',.2,46);hiss(.6,400,90,.4,.6,'lowpass');tone(70,.5,'sine',.5,34)})};
const boom=()=>SFX.hit(),chord=(L,g=.07)=>{if(!quiet())try{ac();L.forEach((f,i)=>{const t=AC.currentTime+i*g;tone(f,.34,'triangle',.11,0,t);tone(f*2,.16,'sine',.035,0,t)})}catch{}},win=()=>chord([523,659,784]),great=()=>chord([523,659,784,1047,1319,1568],.06),buzz=x=>{if(!sim)try{navigator.vibrate?.(x)}catch{}};
// 달리는 음악: 128박. 보드를 타면 가락이 얹히고, 괴물이 가까우면 먹먹해지면서 북이 빨라진다. 가락은 직접 지었다
const CH=[[48,64,67,72],[43,62,67,71],[45,64,69,72],[41,65,69,72]],HOOK=[[67,72,74,76,0,74,72,0],[74,0,71,67,0,69,71,0],[72,76,0,79,76,0,74,72],[69,72,0,74,72,0,69,0],[76,76,74,76,79,0,76,0],[74,74,71,74,79,0,74,0],[76,74,72,74,76,0,81,0],[79,0,77,76,74,0,72,0]],KEYS=[0,2,-2,0];
let stp=0,nxt=0;const groove=(dt,near,o)=>{if(quiet())return;try{const c=ac(),Q=60/128/4,hot=near>.68,up=o&&(o.combo>=8||o.ride>0||o.lux>0),se=o?Math.max(0,o.sea):0,k=o?.last?3:KEYS[se]||0;MLP.frequency.setTargetAtTime(hot?900:o?.fly?2600:16000,c.currentTime,.12);if(nxt<c.currentTime||nxt>c.currentTime+.5)nxt=c.currentTime+.03;
 while(nxt<c.currentTime+.13){const i=stp++,b=i%16,br=(i>>4)%8,H=CH[br%4],t=nxt;nxt+=Q;if(hot?b%2===0&&b%8<4||b%8===0:b%4===0){tone(hot?92:118,.16,'sine',hot?.5:.34,42,t,hot?OUT:MUS)}
  if(!hot&&b%8===4){hiss(.12,2400,1300,.2,.7,'bandpass',t,MUS);tone(210,.07,'triangle',.1,150,t,MUS)}if(b%2===0)hiss(.03,8000,7000,b%4===2?.085:.035,.8,'highpass',t,MUS);if(up&&b%2)hiss(.02,9500,9000,.03,1,'highpass',t,MUS);
  if([0,3,6,8,11,14].includes(b))tone(mid(H[0]+k+(b===6||b===14?12:0)),.17,'triangle',.3,0,t,MUS);
  if([2,6,7,10,14].includes(b))for(let q=1;q<4;q++)tone(mid(H[q]+k),.13,se===3?'sine':'triangle',.055,0,t,MUS);
  if(b%2===0){const m=HOOK[br][b>>1];if(m&&(up||(i>>7)%2)){tone(mid(m+k+(se===3?12:0)),.26,'triangle',up?.15:.09,0,t,MUS);if(up)tone(mid(m+k+12),.16,'square',.018,0,t,MUS)}}}}catch{}};
// ---------- 글자 ----------
const shout=(t,c='',ms=0)=>{if(sim)return;const e=$('big');e.className=c;e.innerHTML=t;clearTimeout(shout.t);if(ms)shout.t=setTimeout(()=>e.innerHTML='',ms)};
const pop=(t,c='')=>{if(sim||!t)return;$('fx').innerHTML='';if(/evt|sea/.test($('big').className))shout('');const e=document.createElement('div');e.className='pop '+c;e.innerHTML=t;$('fx').append(e);setTimeout(()=>e.remove(),1250)};
// 배우는 한마디: 한 번에 하나만, 손짓(hand)은 밀기 lr, 톡 치기 tap
const tip=(t,ms=0,hand='')=>{if(sim)return;const e=$('tip');clearTimeout(tip.t);e.innerHTML=t;e.hidden=!t;$('hand').className=hand;document.body.classList.toggle('tip',!!t);if(t&&ms)tip.t=setTimeout(()=>tip(''),ms)};
const flash=c=>{if(sim)return;const e=$('flash');e.className='';void e.offsetWidth;e.className=c};
const panel=h=>{$('ui').innerHTML=h;$('ui').hidden=!h};

// =========================== 규칙 ===========================
const U=s=>900*1.03**(Math.min(s.age,70)-30);      // 그 나이의 돈 한 뭉치
const HVAL=[0,14,48,130],hv=s=>HVAL[s.own]*U(s),asset=s=>s.cash+s.sav+s.pen+s.irp+hv(s)-s.debt;
// 현금이 넉넉하면 할부 대신 한 번에 낸다
const rich=(s,k)=>s.cash>k*U(s)*4;
const owe=(s,k,who)=>{if(who!=='대출'&&rich(s,k)){s.cash-=Math.round(k*U(s));return}s.debt+=Math.round(k*U(s));s.who=who||'할부';S.loan=1};
const earn=(s,k)=>{s.cash+=k*U(s)},put0=(s,w,k)=>{const x=k*U(s);s.cash-=x;s[w]+=x};
const bet=(s,p,w,l,a,b)=>{const ok=Math.random()<p,x=clamp(s.cash*.5,U(s)*2,U(s)*10);s.cash+=ok?x*w:-x*l;s.joy+=ok?10:-9;return[ok?a:b,ok?'gold':'bad']};
const N='#2f4a7d',G1='#1f8f58',O='#e86f2c',P='#8a3fd0',K='#d9477c',T1='#2a8fb0',R1='#d4351d',Y='#8a5a3a',Z1='#c98a12';
// 문: [이름, 효과, 색, 하는 일(돌려주면 그 말을 쓴다), 한마디]
const A={
sav:['저축','할부가 멀어져요',G1,s=>{put0(s,'sav',1.6);S.gap=Math.min(1,S.gap+.3)},'돼지가 통통해졌어요'],
pen:['연금','65세부터 동전 비',Z1,s=>{put0(s,'pen',1.3)},'연금새가 모이를 먹어요'],
irp:['IRP','세금 환급 + 55세부터',T1,s=>{put0(s,'irp',1.3);earn(s,.2)},'세금이 조금 돌아왔어요'],
ins:['보험','한 번 막아 줘요',N,s=>{s.cash-=U(s)*.5;s.ins=Math.min(2,s.ins+1)},'방패를 둘렀어요'],
coin:['코인','대박 아니면 쪽박',P,s=>bet(s,.47,1.5,.6,'떡상! 화면 캡처!','떡락… 앱을 지웠어요')],
idx:['지수 투자','천천히 돈 +',G1,s=>{earn(s,1.3);if(Math.random()<.25){earn(s,-1.8);return['올해는 파란불이에요','bad']}},'가만히 있었는데 올랐어요'],
over:['야근','돈 ++ 몸 -',N,s=>{earn(s,2.4);s.hp-=9;s.joy-=5},'통장은 웃고 몸은 울어요'],
loaf:['월급 루팡','맘 +',O,s=>{s.joy+=11;earn(s,.4)},'완벽한 범죄예요'],
side:['부업','돈 + 몸 -',N,s=>{earn(s,1.7);s.hp-=6},'본업이 헷갈려요'],
move:['이직','돈 ++ 맘 -',N,s=>{s.pay+=.12;earn(s,1);s.joy-=7},'연봉이 올랐어요. 상사도 새거예요'],
stay:['존버','맘 +',Y,s=>{s.joy+=7;earn(s,.5)},'화분이 나보다 오래 다녔어요'],
car:['고급차','할부! 무적 질주',R1,s=>{owe(s,4);S.ride=9;s.joy+=12;s.car=1},'부릉! 할부도 부릉!'],
bus:['버스','돈 +',N,s=>{earn(s,.7)},'자리에 앉았어요!'],
lux:['명품','할부! 동전 두 배',K,s=>{owe(s,3);S.lux=20;s.charm+=22;s.joy+=10},'거울이 반했어요'],
eye:['아이쇼핑','맘 +',T1,s=>{s.joy+=7},'눈으로 샀어요'],
phone:['최신폰','할부! 맘 ++',P,s=>{owe(s,2);s.joy+=17},'어제 폰과 똑같아요'],
old:['공기계','돈 +',G1,s=>{earn(s,.8)},'화면 금이 멋이에요'],
pay:['일시불 상환','빚을 갚아요',G1,s=>{const x=Math.min(s.debt,Math.max(0,s.cash+s.sav)),c=Math.min(x,Math.max(0,s.cash));s.cash-=c;s.sav-=x-c;s.debt-=x;if(s.debt<U(s)*.1)s.debt=0;S.gap=1;return s.debt?['절반의 자유!','']:['안녕, 할부야!','gold']}],
trip:['해외여행','할부! 맘 ++',T1,s=>{owe(s,2.5);s.joy+=25},'사진 900장과 할부'],
camp:['캠핑','맘 ++ 돈 -',G1,s=>{s.joy+=17;s.hp+=3;earn(s,-.8)},'장비가 집보다 좋아요'],
han:['한강 라면','맘 ++ 몸 -',O,s=>{s.joy+=17;s.hp-=6},'라면은 강바람 맛'],
fest:['록 페스티벌','맘 ++ 돈 -',P,s=>{s.joy+=20;s.hp-=3;earn(s,-.9)},'목소리를 두고 왔어요'],
game:['밤샘 게임','맘 ++ 몸 -',P,s=>{s.joy+=18;s.hp-=8},'해가 떴어요'],
sing:['노래방','맘 ++',K,s=>{s.joy+=13;earn(s,-.3)},'서비스 30분 더!'],
surf:['서핑','맘 + 몸 +',T1,s=>{s.joy+=10;s.hp+=6;earn(s,-.9)},'바닷물을 배불리 마셨어요'],
gym:['헬스','몸 ++',R1,s=>{s.hp+=17;s.charm+=6;s.joy-=2},'문에 어깨가 걸려요'],
hike:['등산','몸 ++',G1,s=>{s.hp+=15;s.joy+=2},'“거의 다 왔어요” (거짓말)'],
nap:['낮잠','몸 + 맘 +',P,s=>{s.hp+=9;s.joy+=5},'십 년 젊어졌어요'],
spa:['온천','몸 ++ 돈 -',T1,s=>{s.hp+=14;s.joy+=6;earn(s,-.8)},'계란까지 먹었어요'],
chk:['건강검진','몸 ++',T1,s=>{s.hp+=18;earn(s,-.4)},'미리 찾아서 다행이에요'],
chick:['야식 치킨','맘 ++ 몸 -',O,s=>{s.joy+=15;s.hp-=8},'바삭! 배도 바삭'],
salad:['샐러드','몸 +',G1,s=>{s.hp+=10;s.joy-=2},'풀이 나를 봐요'],
drink:['떡볶이 한 판','맘 ++ 몸 -',R1,s=>{s.joy+=17;s.hp-=10},'국물까지 마셨어요'],
home:['집밥','몸 + 맘 +',O,s=>{s.hp+=6;s.joy+=6},'된장찌개 최고'],
dog:['강아지','동전 자석!',Y,s=>{s.pet=1;s.joy+=14},'멍! 같이 달려요'],
cat:['고양이 영상','맘 +',P,s=>{s.joy+=8},'새벽 3시가 됐어요'],
blind:['소개팅','짝꿍이 생길지도',K,s=>{if(Math.random()<.45+s.charm/200){s.mate=1;s.joy+=20;return['“애프터 하실래요?” 짝꿍이 생겼어요!','gold']}s.joy-=5;return['파스타만 맛있었어요','bad']}],
solo:['혼밥','맘 +',Y,s=>{s.joy+=9},'사장님이 계란을 얹어 줬어요'],
park:['놀이공원 데이트','맘 ++ 돈 -',K,s=>{s.joy+=20;s.love+=18;earn(s,-.9)},'머리띠까지 샀어요'],
anni:['기념일 챙기기','맘 ++ 돈 -',K,s=>{s.joy+=15;s.love+=22;earn(s,-.8)},'점수를 땄어요'],
forget:['깜빡하기','돈 +',N,s=>{earn(s,.4);s.love-=34;s.joy-=9},'집에 못 들어가요'],
couch:['집콕 데이트','맘 +',O,s=>{s.joy+=10;s.love+=8},'영화는 10분 봤어요'],
ring:['청혼','평생 짝꿍',K,s=>{earn(s,-2);s.wed=s.age;s.joy+=26;s.love=90;return['“좋아!” 하객이 300명이에요','gold']},''],
later:['다음에 말하기','돈 +',N,s=>{earn(s,.8);s.love-=20},'눈빛이 차가워졌어요'],
baby:['아이 갖기','식구가 늘어요',O,s=>{s.kids.push(0);s.joy+=22;earn(s,-1.5);return['응애! 같이 달려요','gold']},''],
two:['둘이 좋아','돈 + 맘 +',T1,s=>{earn(s,.9);s.joy+=7},'조용한 주말이에요'],
run:['아이 운동회','맘 ++ 몸 +',O,s=>{s.joy+=18;s.hp+=5},'꼴찌인데 1등 기분'],
call:['회사로 뛰기','돈 ++ 맘 -',N,s=>{earn(s,2.3);s.joy-=12},'아이가 그림에서 나를 뺐어요'],
acad:['학원 하나 더','돈 - 맘 -',N,s=>{earn(s,-1.4);s.joy-=3;s.kidq=(s.kidq||0)+1},'아이가 영어로 한숨 쉬어요'],
free:['실컷 놀리기','맘 ++',G1,s=>{s.joy+=14},'아이가 지렁이를 데려왔어요'],
buy:['영끌 내 집','대출! 동네 업글',R1,s=>{const a=hv(s);s.own++;owe(s,(hv(s)-a)/U(s)*.62,'대출');s.joy+=16},'내 집이다! (은행 거)'],
rent:['전세','돈 +',G1,s=>{earn(s,1)},'집주인이 웃어요'],
shop:['치킨집 창업','대박 아니면 쪽박',P,s=>bet(s,.42,2.4,.7,'줄 서는 집이 됐어요!','내가 제일 많이 먹었어요')],
hold:['버티기','돈 ++ 맘 -',N,s=>{earn(s,2);s.joy-=8},'화장실 옆자리예요'],
gostop:['윷놀이','맘 ++',P,s=>{s.joy+=16},'모! 한 번 더!'],
dance:['막춤','맘 ++',K,s=>{s.joy+=18;s.hp-=2},'손주가 영상을 올렸어요'],
tv:['홈쇼핑','할부! 맘 ++',K,s=>{owe(s,1.8);s.joy+=18},'안마기가 세 대예요'],
save0:['채널 돌리기','돈 +',N,s=>{earn(s,.6)},'리모컨이 효자예요'],
golf:['파크골프','몸 + 맘 +',G1,s=>{s.hp+=10;s.joy+=9},'홀인원! (연습 때)'],
re:['재취업','돈 ++ 몸 -',N,s=>{earn(s,2);s.hp-=7},'막내가 됐어요'],
gift:['손주 용돈','맘 ++ 돈 -',O,s=>{s.joy+=19;earn(s,-.8)},'볼 뽀뽀를 받았어요'],
zzz:['자는 척','돈 +',N,s=>{earn(s,.3);s.joy-=4},'실눈을 들켰어요'],
rev:['주택연금','집이 월급을 줘요',Z1,s=>{s.rev=1;s.joy+=8},'집이 효자예요']};
const two=(a,b,ok,w=1)=>({a,b,ok,w}),young=s=>s.age<60,sen=s=>s.age>=60;
// 돈의 문과 사는 재미의 문이 번갈아 나온다
const MONEY=[two('over','loaf',young),two('side','nap',young),two('move','stay',young),two('sav','phone'),two('sav','coin'),two('idx','coin'),two('pen','trip',s=>s.age<65,1.4),two('irp','lux',s=>s.age<60,1.4),two('irp','pen',s=>s.age<60),two('ins','eye',s=>s.ins<2,1.5),two('car','bus'),two('lux','old'),two('pay','trip',s=>s.debt>0&&s.cash+s.sav>s.debt*.4,3),two('pay','sav',s=>s.debt>0&&s.cash+s.sav>s.debt*.4,2),two('tv','save0',sen),two('re','golf',s=>sen(s)&&s.age<78),two('gostop','save0',s=>s.age>=50),two('rev','tv',s=>s.age>=60&&s.own&&!s.rev,2)];
const FUN=[two('camp','gym'),two('han','hike'),two('fest','nap',s=>s.age<55),two('game','salad'),two('sing','gym'),two('surf','home'),two('spa','drink'),two('chick','salad'),two('drink','home'),two('chk','han',s=>s.age>=35,1.3),two('trip','camp'),two('dog','cat',s=>!s.pet,1.6),two('golf','dance',s=>s.age>=55,2),two('chk','dance',s=>s.age>=55,1.5),two('blind','solo',s=>!s.mate&&s.age<65,3),two('park','couch',s=>s.mate,1.6),two('anni','forget',s=>s.mate,1.6),two('run','call',s=>s.kids.some(k=>k>3&&k<14),1.6),two('acad','free',s=>s.kids.some(k=>k>5&&k<19),1.3),two('gift','zzz',s=>s.kids.some(k=>k>26),1.6)];
const BIG=[two('ring','later',s=>s.mate&&!s.wed,4),two('baby','two',s=>s.wed&&s.kids.length<2&&s.age<46,2.5),two('buy','rent',s=>s.own<3&&s.age>31&&s.debt<U(s)*14,1.6),two('shop','hold',s=>s.age>=40&&s.age<66),two('ins','coin',s=>s.ins<2),two('pen','car',s=>s.age<65),two('pay','car',s=>s.debt>0&&s.cash+s.sav>s.debt*.4,2)];
// 해마다 다른 소식: [제목, 한 줄, 효과]
const NEWS=[['평범한 해','별일 없는 게 별일이에요',{}],['금리 인상','빚이 빨라져요',{rate:1.45}],['불장','동전이 두 배예요',{coin:2}],['폭염','몸이 빨리 지쳐요',{hp:1.5}],['세일의 해','지름신이 길에 깔렸어요',{sale:1}],['연애의 해','하트가 쏟아져요',{heart:1}],['불경기','동전이 줄었어요',{coin:.6}],['마라톤 열풍','모두 빨라졌어요',{v:1.1}],['집값 들썩','내 집이 있으면 웃어요',{house:1}]];
const fresh=sx=>({v:2,sx,age:30,hp:82,joy:62,charm:40,cash:1500,sav:0,pen:0,irp:0,ins:0,debt:4200,who:'학자금',own:0,mate:0,wed:0,love:50,pet:0,car:0,pay:1,log:[],seen:[],caught:0,er:0,p:{life:1},kids:[],cakes:0,news:0,yrs:0,rev:0});
const mem=k=>s?.mem?.[k]||0;
const MEM={pig:['통통한 저금통','저축을 들고 시작해요',3],body:['단단한 다리','몸이 3년 늦게 늙어요',3],calm:['웃는 습관','맘이 천천히 줄어요',3],slow:['괴물의 버릇','괴물이 조금 느려져요',3],coin:['동전 줍는 눈','동전 값이 올라가요',3],ins:['보험 방울','보험을 들고 시작해요',2],board:['보드 감각','보드를 더 빨리 타요',2],dog:['그 강아지','처음부터 같이 달려요',1]};
const KO={30:'서른',40:'마흔',50:'쉰',60:'예순',70:'일흔',80:'여든',90:'아흔'};
// 기억을 안고 그 나이로 돌아간다. 열 살마다 남긴 모습이 있으면 거기서 이어 산다
const reborn=(age,sx)=>{const p=age>30&&DB.snap?.[age],n=p?JSON.parse(JSON.stringify(p)):fresh(sx),m=n.mem={...DB.mem};n.er=0;n.caught=0;n.hp=Math.max(n.hp,80);n.joy=Math.max(n.joy,62);n.sav+=(m.pig||0)*2.5*U(n);n.ins=Math.min(4,(n.ins||0)+(m.ins||0));if(m.dog)n.pet=1;return dress(n)};
const offer=w=>{const L=Object.keys(MEM).filter(k=>(DB.mem?.[k]||0)<MEM[k][2]),f={hp:'body',reaper:'slow'}[w]||'slow',o=[];if(L.includes(f))o.push(f);while(o.length<3&&o.length<L.length){const k=pick(L);if(!o.includes(k))o.push(k)}return o};
const hpMax=s=>100-Math.max(0,s.age-60)*.7;
// 늙은 몸: 몸 관리를 잘하면 여덟 해 늦게, 못하면 여섯 해 일찍 온다
const HARD=s=>{const age=clamp((s.age-30)/65,0,1),ba=s.age-3*(s.mem?.body||0)-clamp((s.hp-50)/30,0,1)*8+clamp((45-s.hp)/45,0,1)*6,body=clamp((ba-42)/48,0,1),eye=clamp((ba-56)/32,0,1),frail=clamp((ba-62)/24,0,1),hp=clamp((50-s.hp)/50,0,1),joy=clamp((45-s.joy)/45,0,1),charm=clamp((38-s.charm)/33,0,1),debt=clamp(s.debt/(U(s)*22),0,1),rich=clamp(Math.log2(Math.max(1,asset(s)/(U(s)*40)))/3,0,1),why=[];
 if(s.age>=80&&!s.debt)why.push('저승사자가 바짝 따라와요');if(hp>.1)why.push('몸이 상해서 옆으로 느리게 가요');else if(frail>.25)why.push('부딪히면 더 아프고 천천히 일어나요');else if(eye>.2)why.push('먼 곳이 흐리게 보여요');else if(body>.15)why.push('옆걸음과 점프가 둔해졌어요');if(joy>.1)why.push('맘이 어두워 앞이 잘 안 보여요');if(charm>.2)why.push('매력이 낮아 사람들이 안 비켜 줘요');if(debt>.25)why.push('빚이 커서 괴물이 빨라요');else if(rich>.15&&!s.debt)why.push('재산이 커서 물가가 빨리 쫓아와요');if(age>.3)why.push('나이만큼 길이 빨라졌어요');
 return{age,body,eye,frail,hp,joy,charm,debt,rich,why,lv:Math.round(clamp(1+age*5+hp*2+joy*1.5+charm+debt*1.5+rich*1.5,1,10))}};
const dress=s=>{s.home=['rent','villa','apt','han'][s.own];s.job=s.age<62?'main':'none';s.spouse=!!s.wed;s.gf=!!s.mate;s.lost=s.own===0&&s.cash<0;for(const k of['hp','joy','love'])s[k]=clamp(s[k],0,k==='hp'?hpMax(s):100);s.charm=clamp(s.charm,5,100);for(const k of['cash','sav','pen','irp','debt'])s[k]=Math.round(s[k]);return s};
const SL=240,LEN=SL*4,SEA=['봄','여름','가을','겨울'],GATES=SEA.flatMap((_,i)=>[i*SL+64,i*SL+160]);
let S=null,s=null;
const choose=(L)=>{const ok=L.filter(x=>(!x.ok||x.ok(s))&&!s.seen.includes(x.a+x.b));const src=ok.length?ok:L.filter(x=>!x.ok||x.ok(s));let t=src.reduce((a,x)=>a+x.w,0)*Math.random();const g=src.find(x=>(t-=x.w)<=0)||src[0];s.seen.push(g.a+g.b);s.seen=s.seen.slice(-14);const r=[g.a,g.b].map(k=>{const x=[k,...A[k]];if(/^할부!/.test(x[2])&&rich(s,4))x[2]=x[2].replace('할부!','일시불!');return x});return Math.random()<.5?r:r.reverse()};
// 길 위의 사건: [이름, 조건, 철, 놓기]
const LANE=[-1.25,0,1.25],put1=(k,x,d,o={})=>S.obj.push({k,x,d,y:0,...o}),mixL=()=>[...LANE].sort(()=>Math.random()-.5);
const line=(k,x,d,n,g=1.7,o)=>{for(let i=0;i<n;i++)put1(k,typeof x==='function'?x(i):x,d+i*g,o)};
const EVT=[
['벚꽃길',0,0,d=>line('heart',i=>Math.sin(i*.7)*1.3,d,9,4)],
['출근 지옥',s=>s.age<62,0,d=>{for(let i=0;i<5;i++){const L=mixL();put1('crowd',L[0],d+i*9);put1('crowd',L[1],d+i*9+1);line('coin',L[2],d+i*9-1,3)}}],
['어린이날',s=>s.kids.length>0,0,d=>{put1('pad',0,d);line('balloon',i=>Math.sin(i)*.9,d+5,7,2.6);put1('ball',LANE[0],d+30);line('heart',1.25,d+28,4,2.5)}],
['물놀이',0,1,d=>{for(let i=0;i<3;i++){const x=pick(LANE);put1('pad',x,d+i*16);line('coin',x,d+i*16+3,5,1.9,{y:2.2})}}],
['장마',0,1,d=>{S.rain=5;for(let i=0;i<5;i++){const L=mixL();put1('puddle',L[0],d+i*9);if(i%2)put1('puddle',L[1],d+i*9+2);put1(i%2?'pill':'coin',L[2],d+i*9+1)}}],
['록 페스티벌',s=>s.age<60,1,d=>{line('heart',i=>LANE[i%3],d,8,3.4);line('crowd',i=>LANE[(i+1)%3],d+2,5,9)}],
['추석',0,2,d=>{for(let i=0;i<4;i++){const L=mixL();put1('rel',L[0],d+i*11);line('env',L[1],d+i*11+2,1);line('coin',L[2],d+i*11,4)}}],
['단풍 구경',0,2,d=>{line('pill',i=>LANE[(i*2)%3],d,5,8);line('coin',i=>Math.sin(i*.6)*1.3,d+2,16,2.3)}],
['블랙 세일',0,2,d=>{for(let i=0;i<4;i++){const L=mixL();line('bag',L[0],d+i*11,3,2.4);line('coin',L[1],d+i*11,3)}}],
['성과급!',s=>s.age<62,3,d=>{for(let i=0;i<11;i++)for(const x of LANE)if(Math.random()<.8)put1('coin',x,d+i*3.6)}],
['눈싸움',0,3,d=>{for(let i=0;i<6;i++){const L=mixL();put1('snow',L[0],d+i*9+20,{roll:7});line('heart',L[1],d+i*8,1)}}],
['연말 데이트',s=>s.mate,3,d=>{line('heart',i=>Math.sin(i*.55)*1.25,d,12,3.2);line('crowd',()=>pick(LANE),d+14,2,16)}],
['크리스마스',0,3,d=>{for(let i=0;i<5;i++)put1('env',pick(LANE),d+i*8+3);line('box',i=>LANE[i%3],d+6,5,8.5)}]];
const LOW={bill:1,box:1,cone:1,ball:1,snow:1,puddle:1},TALL={boss:1,host:1,kick:1,crowd:1,rel:1},GOOD={heart:1,pill:1,cake:1,env:1,balloon:1};
// 첫해는 배우는 해. 봄 이동과 점프, 여름 쫓아오는 빚과 몸, 가을 문 고르기, 겨울 저축과 강아지
const first=()=>s.yrs>1?{}:{ed:s.yrs?[1,0,1,0]:[1,1,1,0],...(s.yrs||s.age!==30||sim||DB.tut?{}:{tut:{k:-1,t:0},next:1e9,gap:1,v:9.6})};
const EASY={3:['nap','over'],5:['sav','phone'],7:['dog','cat']};
function teach(dt){const o=S,u=o.tut,to=(k,t,ms,h)=>{u.k=k;u.t=0;u.q=null;if(t!=null)tip(t,ms,h)},row=(L,k,d=36)=>{u.q=o.dist+d;u.h=o.hits;L.forEach(x=>put1(k,x,u.q))};u.t+=dt;let z=1;
 if(u.k<0){to(0,'옆으로 밀어서 동전을 먹어요',0,'lr');u.n=o.dist+12}
 if(u.k===0){if(o.coins>=4)to(1,'좋아요! 앞이 막히면 옆으로 비켜요',0,'lr');else if(o.dist>u.n-14){const a=u.f=u.f===-1.25?1.25:-1.25;line('coin',a,u.n+6,6);u.n+=22}}
 else if(u.k===1){if(!u.q){const a=o.x>=0?1.25:-1.25;row([a,0],'boss')}const d=u.q-o.dist;if(d<7&&d>.3&&(o.tx*o.obj.find(q=>q.d===u.q&&q.x)?.x>0||Math.abs(o.tx)<.9))z=.1;if(d<-1){if(o.hits>u.h){u.q=null;tip('괜찮아요, 한 번 더!',0,'lr')}else to(2,'이번엔 톡 쳐서 뛰어넘어요',0,'tap')}}
 else if(u.k===2){if(!u.q)row(LANE,'box');const d=u.q-o.dist;if(d<3.4&&d>.3&&o.y<=.02&&o.vy<=0)z=.06;if(d<-1){if(o.hits>u.h){u.q=null;tip('괜찮아요, 한 번 더!',0,'tap')}else{to(3,'잘했어요! 발판을 밟으면 날아요',3200);const d0=o.dist+20;put1('pad',0,d0);line('coin',0,d0+3,6,1.9,{y:2.3});o.next=d0+26}}}
 else if(u.k===3){if(o.dist>=SL+8&&o.y<=.02){o.chase=1;o.gap=.55;to(4,'거울을 보세요!<br>학자금 빚이 쫓아와요')}}
 else if(u.k===4){z=.3;if(u.t>2.6)to(5,'동전을 이어 먹으면 빚이 멀어져요',3600)}
 else if(u.k===5){if(u.t>4&&(o.dist>330||o.hits>u.h))to(6,'부딪히면 <b class="c-hp">몸</b>이 깎여요<br>0이 되면 응급실!',3600)}
 else if(u.k===6||u.k===7){const i=u.k===6?3:5,d=GATES[i]-o.dist;if(d<24&&!u.s){u.s=1;u.t=0;u.x=o.tx;tip(i===3?'문은 하나만 지나가요<br><b class="c-up">▲</b>는 늘고 <b class="c-dn">▼</b>는 줄어요':'저축하면 빚이 멀어져요<br>할부로 사면 빚이 커져요',0,'lr')}if(u.s&&d>2&&u.t<4&&Math.abs(o.tx-u.x)<.5)z=.2;if(d<-1){u.s=0;to(u.k+1,'',0)}}
 o.ts=z;return dt*z}
const build=()=>{const n=NEWS[s.news],last=s.age>=100,ev=SEA.map((_,i)=>{const L=EVT.filter(e=>e[2]===i&&(!e[1]||e[1](s)));return n[2].sale&&i===2?EVT.find(e=>e[0]==='블랙 세일'):n[2].heart&&i===3&&s.mate?EVT.find(e=>e[0]==='연말 데이트'):pick(L)});
 return{last,n,m:n[2],ev,g:[],dist:0,v:(10.6+(s.age-30)*.058)*(n[2].v||1),x:0,tx:0,y:0,vy:0,gap:last?1:.85,ride:0,lux:0,rain:0,combo:0,next:12,over:0,t:0,shake:0,inv:0,inc:0,out:0,obj:[],hits:0,coins:0,sea:-1,ed:[0,0,0,0],at:{cash:s.cash,sav:s.sav,pen:s.pen,irp:s.irp,debt:s.debt},note:'',rainy:0,drop:0,fx:[],h:HARD(s),ts:1,ez:clamp(1-s.yrs/6,0,1),...first(),no:s.yrs<1?[0,1,2,4,6]:s.yrs<2?[0,2,4,6]:s.yrs<3?[0,4]:[]}};
const KIND=()=>s.yrs<2?['bill','box','cone','boss']:[['bill','box','kick'],['cone','ball','kick'],['bill','boss','box'],['snow','box','cone']][Math.max(0,S.sea)%4].concat(s.age<62?['boss']:['cone'],s.mate?[]:['host'],S.h.age>.3?['kick']:[],S.h.charm>.2?['crowd','rel','crowd']:S.h.age>.45?['crowd']:[]);
function chunk(d){const L=mixL(),K=KIND(),H=S.h,hard=.45+H.age*.5+H.joy*.2,r=Math.random(),w2=.5+.2+.14*H.age;
 if(S.last){const n=S.dist/400;put1('cake',L[0],d+2);if(Math.random()<.45)put1('cake',L[0],d+5);put1(pick(K),L[1],d+3);if(Math.random()<.35+n*.12)put1(pick(K),L[2],d+6);return}
 // 나이가 들면 뛰어야만 넘는 줄이 생긴다
 if(Math.random()<H.age*.16+H.joy*.06){const k=pick(K.filter(k=>LOW[k]));L.forEach(x=>put1(k,x,d+4));line('coin',L[0],d+2.3,3,1.7,{y:1});return}
 if(r<.26-.06*H.age){line('coin',L[0],d,5);if(Math.random()<hard)put1(pick(K),L[1],d+3)}
 else if(r<.5){put1(pick(K.filter(k=>LOW[k])),L[0],d+4);[.1,.75,1.05,.75,.1].forEach((y,i)=>put1('coin',L[0],d+.6+i*1.7,{y}))}
 else if(r<w2){put1(pick(K),L[0],d+2);put1(pick(K),L[1],d+2+rnd(0,2));line('coin',L[2],d+1,3)}
 else if(r<.8){put1('pad',L[0],d+1);line('coin',L[0],d+4,6,1.9,{y:2.3});put1(pick(K),L[1],d+5)}
 else if(r<.88){line('bag',L[0],d+1,2,2.5);line('coin',L[1],d+1,4)}
 else{put1(Math.random()<.5?'heart':'pill',L[0],d+4);put1(pick(K),L[1],d+4);line('coin',L[2],d+2,3)}}
const got=x=>{x=Math.round(x);s.cash+=x;if(x>0)S.inc+=x;else S.out-=x};
const spark=(k,x,y)=>{if(!sim)S.fx.push([k,x,y])};
const jump=()=>{if(S&&!S.over&&S.y<=.02){const b=S.h.body,w=b>.15&&S.t-(S.lj??-9)<1.7;S.lj=S.t;if(w)S.huff=1;S.vy=(5.6-.85*b)*(w?1-.1*b:1);SFX.jump();buzz(10);spark('dust',S.x,.1)}};
function enter(g,i){const a=g[S.x<0?0:1],c=s.cash,o=s.own;S.loan=0;const r=a[4](s);const[m,k]=Array.isArray(r)?r:[a[5],''];dress(s);const q=s.cash-c;if(q>0)S.inc+=q;else if(!['sav','pen','irp','pay'].includes(a[0]))S.out-=q;if(s.own!==o)S.moved=1;spark('door',S.x<0?-1.12:1.12,1.5);S.tint=a[3];
 if(S.loan){S.gap=Math.min(S.gap,.7);pop(m,'debt');beep(90,.5,'sawtooth',.16,140);flash('debt')}else{pop(m,k||(['sav','pen','irp','ins'].includes(a[0])?'mint':''));k==='gold'?(great(),flash('gold'),spark('party',0,2)):k==='bad'?(boom(),flash('bad'),S.shake=1):SFX.door()}buzz(S.loan?[60,40,60]:25);if(m)S.note=m;S.last1=a;if(k==='gold'||i===7)s.log.push([s.age,a[1],m])}
function caught(){if(S.reap)return finale('reaper');if(s.debt<=0){const x=Math.round(Math.max(U(s)*1.2,Math.max(0,s.cash)*.12));s.caught++;got(-x);s.joy-=5;S.gap=.65;S.shake=1.7;S.inv=1.2;S.grab=1;S.hs=.1;SFX.grab();pop(`물가에 잡혔다! -${short(x)}`,'bad');boom();flash('bad');buzz([150,60,150]);return dress(s)}const pay=Math.round(Math.min(s.debt,U(s)*2.2+s.debt*.15));s.caught++;let left=pay;for(const w of['cash','sav']){const x=Math.min(left,Math.max(0,s[w]));s[w]-=x;left-=x}s.debt-=pay;S.out+=pay;
 if(left>U(s)*.5&&s.own>0){s.own--;s.debt=Math.round(s.debt*.45);S.moved=1;S.note='집이 압류됐어요';pop('집이 압류됐어요!','bad')}else if(left>0){s.cash-=left;s.joy-=8;pop('통장이 마이너스예요!','bad')}else pop(`${s.who}에 잡혔다! -${short(pay)}`,'bad');if(s.debt<U(s)*.1)s.debt=0;s.joy-=6;S.gap=.62;S.shake=1.7;S.inv=1.2;S.grab=1;boom();flash('bad');buzz([150,60,150]);dress(s)}
const finale=w=>{if(S.over)return;S.over=1;S.end=w;if(w==='home'){great();flash('gold');spark('party',0,2);shout('새해 복 많이!','gold')}else{boom();flash('bad');S.shake=1.5}if(!sim)setTimeout(()=>window.DASHUI.after(w),w==='home'?1300:1200)};
function faint(){if(s.ins>0){s.ins--;s.hp=45;S.inv=2;pop('보험 처리! 다시 일어났어요','mint');great();spark('shield',0,1);return}s.er++;if(s.er>=3||s.age>=88)return finale('hp');s.hp=42;owe(s,3,'병원비');S.gap=Math.min(S.gap,.6);S.inv=2;S.shake=1.2;S.note='응급실에 다녀왔어요';pop(`응급실! 병원비 할부 (${s.er}번째)`,'bad');boom();flash('bad')}
function update(dt){const o=S;if(o.tut&&!o.over)dt=teach(dt);else o.ts=1;o.t+=dt;if(o.over)return;if((o.hk=(o.hk||0)-dt)<=0){o.hk=.5;o.h=HARD(s)}const h=o.h;for(const k of['ride','inv','lux','rain'])o[k]=Math.max(0,o[k]-dt);const old=s.age,v=o.v*(1+Math.min(.2,o.dist/LEN*.2))*(o.ride?1.4:1)*(o.last?1+o.t*.006:1)*(o.slow>0?.6:1),d0=o.dist;o.slow=Math.max(0,(o.slow||0)-dt);o.cur=v;o.dist+=v*dt;o.x+=(o.tx-o.x)*Math.min(1,dt*(13-8*clamp(h.body+.4*h.hp,0,1)));if(o.y>0||o.vy>0){o.vy-=(o.vy<0&&o.fly?9:16)*dt;o.y=Math.max(0,o.y+o.vy*dt);if(o.y===0){o.vy=0;o.fly=0;SFX.land(0);spark('dust',o.x,.1)}}o.mv=Math.max(0,(o.mv||0)-dt);if(Math.abs(o.tx-o.x)>.3)o.mv=.4
 const si=o.last?3:Math.min(3,Math.floor(o.dist/SL));if(si!==o.sea){o.sea=si;if(!o.last){if(si)shout(SEA[si],'sea',1000);if(si)chord([392,494,587],.05)}}
 s.hp-=dt*(13+(old-30)*.2)/75*(o.m.hp||1)*1.1;s.joy-=dt*(1-.1*mem('calm'))*(40+(old-30)*.05)/75;
 o.reap=o.last||(old>=80&&s.debt<=0);if(o.tut&&!o.chase)o.gap=1;else{const w=o.last?.018+o.t*.0011:o.reap?(.0125+.0004*(old-80))*(1+.5*h.age):(s.debt<=0?.0175*(1+.6*h.rich):(.0165+.03*clamp(s.debt/(U(s)*24),0,1))*(o.m.rate||1))*(1+.5*h.age);o.gap=Math.min(1,o.gap-w*(1-.08*mem('slow'))*dt*(o.ride?-3:1));if(o.tut)o.gap=Math.max(.3,o.gap);if(o.gap<=0)caught()}if(o.over)return;
 // 길 채우기
 const far=o.dist+78;while(o.next<(o.last?far:Math.min(far,LEN-12))){const e=o.last?-1:Math.floor(o.next/SL),p=o.next-e*SL;if(!o.last&&p>=176&&!o.ed[e]){o.ed[e]=1;o.ev[e][3](o.next+2);o.next=(e+1)*SL+10;continue}if(!o.last&&GATES.some((g,i)=>!o.no.includes(i)&&o.next>g-9-9*o.ez-4&&o.next<g+5)){o.next+=5;continue}const n0=o.obj.length;chunk(o.next);if(o.ez&&!o.last){let n=0;o.obj=o.obj.filter((q,i)=>i<n0||!(LOW[q.k]||TALL[q.k]||q.k==='bag'&&!s.yrs)||!n++||Math.random()>o.ez*.75)}o.next+=o.last?Math.max(8.5,12-o.t*.06):11.5-h.age*1.6-h.joy*.6+h.body*.9+o.ez*4}
 if(!o.last)for(let e=0;e<4;e++)if(d0<e*SL+174&&o.dist>=e*SL+174){shout(o.ev[e][0],'evt',1100);beep(700,.1,'triangle',.1,1000);if(o.ev[e][0]==='장마')o.rain=6}
 if(!o.last)for(let i=0;i<8;i++){if(o.no.includes(i))continue;if(!o.g[i]&&o.dist>GATES[i]-76){const p=o.last1;o.g[i]=!s.yrs&&EASY[i]?EASY[i].map(k=>[k,...A[k]]):choose(i===7||i===3?BIG.filter(x=>x.ok(s)).length?BIG:FUN:i%2?FUN:MONEY)}if(d0<GATES[i]&&o.dist>=GATES[i])enter(o.g[i],i)}
 if(s.pet&&!o.last){const f=o.fetch;if(f){if((f.t+=dt)>.55&&!f.got){f.got=1;f.q.got=1;got(U(s)*.09);pop('강아지가 물어 왔다!','gold');spark('coin',f.q.x,.6);beep(980,.08,'triangle',.08)}if(f.t>1.1)o.fetch=null}else if((o.pf=(o.pf??4)-dt)<=0){const q=o.obj.find(q=>q.k==='coin'&&!q.got&&!q.y&&q.d-o.dist>8&&q.d-o.dist<14&&Math.abs(q.x-o.x)>1);if(q){o.pf=6;o.fetch={q,t:0}}else o.pf=.4}}
 if(!o.last){if(s.mate&&s.hp<26&&!o.held){o.held=1;s.hp+=9;o.gap=Math.min(1,o.gap+.1);pop('짝꿍이 손을 내밀었다!','mint');win()}if(s.kids.some(k=>k>3&&k<20)&&(o.ch=(o.ch??14)-dt)<=0){o.ch=17;s.joy+=3;pop('“힘내!”','mint')}if(s.kids.includes(20)&&!o.ind&&o.dist>70){o.ind=1;s.joy+=5;pop('아이가 독립했다! 잘 가!','gold')}}
 // 연금새와 IRP새가 동전을 떨어뜨린다
 for(const[w,a]of[['irp',55],['pen',65]])if(old>=a&&s[w]>0&&!o.last){o.drop-=dt;if(o.drop<=0){o.drop=1.1;const x=Math.round(Math.max(s[w]*.0014,U(s)*.03));s[w]=Math.max(0,s[w]-x*.5);put1('gift',(w==='irp'?-.9:.9)+rnd(-.4,.4),o.dist+13,{worth:x,y:0})}}
 for(const q of o.obj){if(q.got)continue;if(q.k==='kick')q.x=Math.sin(q.d+o.t*1.9)*1.4;if(q.k==='crowd')q.d+=dt*2.2;if(s.charm>62&&(q.k==='crowd'||q.k==='rel'||q.k==='host')&&q.d-o.dist<10&&Math.abs(q.x-o.x)<1)q.x=clamp(q.x+(q.x>=o.x?1:-1)*dt*2.4,-2.3,2.3);if(q.roll)q.d-=dt*q.roll*(q.d-o.dist<45?1:0);let z=q.d-o.dist;if((q.k==='coin'||q.k==='gift')&&s.pet&&z<3&&z>-.5&&Math.abs(q.x-o.x)<1.6){q.x+=(o.x-q.x)*Math.min(1,dt*7)}const prev=(q.pz??z+1);q.pz=z;const dx=Math.abs(q.x-o.x);if(!q.nm&&z<-.05&&prev>-.6&&(TALL[q.k]||LOW[q.k])&&q.k!=='puddle'){q.nm=1;if(!o.ride&&(q.jumped||dx<1.15&&o.mv>0)){o.nears=(o.nears||0)+1;o.gap=Math.min(1,o.gap+.012);o.near=q.jumped?'훌쩍!':'아슬!';SFX.near()}}if(z>.35||prev<-.5)continue;
  if(q.k==='coin'||q.k==='gift'){if(dx<.62&&Math.abs((q.y||0)-o.y)<.85){q.got=1;o.combo++;o.coins++;got(q.worth||U(s)*.02*(1+.12*mem('coin'))*(1-.35*h.joy)*(o.lux?2:1)*(o.m.coin||1));o.gap=Math.min(1,o.gap+.0055);SFX.coin(o.combo);spark('coin',q.x,(q.y||0)+.7);if(o.combo%25===0){pop(`${o.combo}연속!`,'gold');o.gap=Math.min(1,o.gap+.08)}}else if(z<-.3&&!q.miss){q.miss=1;o.combo=0}}
  else if(GOOD[q.k]){if(dx<.68&&(q.k!=='balloon'||o.y>.6)){q.got=1;spark(q.k==='pill'?'pill':'heart',q.x,o.y+.9);if(q.k==='heart'){s.joy+=1.8;s.love+=2}else if(q.k==='balloon')s.joy+=3;else if(q.k==='pill')s.hp+=4;else if(q.k==='env'){got(U(s)*.45);pop('봉투다!','gold')}else{s.age++;s.cakes++;o.gap=Math.min(1,o.gap+.035);pop(s.age+'세!','gold')}beep(880,.1,'triangle',.1,1200);dress(s)}}
  else if(q.k==='pad'){if(dx<.75&&o.y<.3){q.got=3;o.vy=9.2;o.y=.05;o.fly=1;SFX.pad();buzz(20);spark('dust',q.x,.1)}}
  else if(q.k==='bag'){if(dx<.6&&o.y<.9){q.got=1;if(rich(s,2))s.cash-=Math.round(U(s)*.22);else{s.debt+=Math.round(U(s)*.22);if(!s.who)s.who='할부'}s.joy+=3;o.gap-=.02;o.bags=(o.bags||0)+1;pop(`지름! ${rich(s,2)?'-':'할부 +'}${short(U(s)*.22)}`,'debt');beep(500,.12,'square',.06,250)}}
  else if(dx<(TALL[q.k]?.72:.68)&&z<.2){if(LOW[q.k]&&o.y>.42){if(!q.jumped){q.jumped=1;o.gap=Math.min(1,o.gap+.01)}}else if(q.k==='puddle'){if(!o.ride){q.got=3;s.joy-=3;o.slow=.5;o.gap-=.03;spark('splash',q.x,.2);beep(200,.2,'sine',.12,90)}}
   else if(o.ride){q.got=1;q.fly=1;boom();got(U(s)*.08);spark('hit',q.x,1)}else if(!o.inv){q.got=1;q.fly=1;o.combo=0;o.inv=.9;spark('hit',q.x,1);if(s.ins>0){s.ins--;pop('보험이 막았다!','mint');win();spark('shield',0,1);continue}o.hits++;o.shake=1;o.gap-=o.last?.12:.11;s.hp-=3.6+(old-30)*.045+3*h.frail;o.slow=Math.max(o.slow,.9*h.frail);s.joy-=1.5;o.hs=.075;o.sm=.22;boom();buzz(90);flash('bad');pop({bill:'청구서!',boss:'“자네, 어디 가나?”',box:'택배에 걸렸다!',cone:'공사 중!',ball:'공 좀 차 주세요~',kick:'킥보드!',host:'“지금 주문하세요!”',crowd:'“밀지 마세요!”',rel:s.wed?'“애는 언제?”':'“결혼은?”',snow:'눈덩이!'}[q.k],'bad');dress(s)}}}
 o.obj=o.obj.filter(q=>q.d>o.dist-16);if(s.mate&&!s.wed||s.wed){s.love-=dt*.16;if(s.love<=0){s.mate=0;s.wed=0;s.love=50;s.joy-=18;S.note='혼자가 됐어요';pop('“우리 그만 달리자”','bad');boom()}}
 for(const k of['hp','joy','love'])s[k]=clamp(s[k],0,k==='hp'?hpMax(s):100);if(o.tut){s.hp=Math.max(s.hp,o.tut.k<6?82:35);s.joy=Math.max(s.joy,35)}if(s.hp<=0)faint();if(s.joy<=0&&!o.over){s.joy=30;s.hp-=8;got(-U(s)*1.5);S.note='번아웃이 왔어요';pop('번아웃! 잠깐 멈췄어요','bad');o.slow=1.2;o.gap-=.12;boom()}
 if(!o.last&&o.dist>=LEN&&!o.over)finale('home')}
// 한 해가 저문다
const yearly=s=>{const a=s.age,pay=(a<62?5.2*s.pay:a<65?1.8:3.1)*U(s),cost=((a<62?5.4:4.3)+(s.kids.some(k=>k<20)?1:0)+(s.wed?-.3:0)+(s.own?-.5:0))*U(s);return{pay:pay+(s.rev?hv(s)*.05:0),cost}};
function newYear(s){const y=yearly(s);s.cash+=y.pay-y.cost;s.debt*=1.05;{const spare=Math.max(0,s.cash-4*U(s)),r=Math.min(s.debt,Math.max(0,(s.cash-spare)*.35)+spare);s.cash-=r;s.debt-=r;const q=Math.min(s.debt,Math.max(0,s.sav-2*U(s)));s.sav-=q;s.debt-=q;y.paid=r+q}if(s.debt<U(s)*.1)s.debt=0;if(s.cash<0){s.debt-=s.cash;s.cash=0;if(!s.who||s.who==='학자금')s.who='할부'}for(const[w,k]of[['sav',1.03],['pen',1.045],['irp',1.045]])s[w]*=k;if(s.debt>45*U(s)){s.debt*=.3;s.own=0;s.broke=(s.broke||0)+1;y.broke=1;s.joy-=10}s.age++;s.yrs++;s.kids=s.kids.map(k=>k+1);s.hp=clamp(s.hp+Math.max(2,17-(s.age-30)*.24),5,hpMax(s));s.joy=clamp(s.joy+4,0,100);s.charm-=3;dress(s);return y}
const chaser=()=>S.reap?'저승':s.debt>0?s.who:'물가';
const nextNews=()=>{if(s.yrs<3)return 0;let n;do n=Math.floor(Math.random()*NEWS.length);while(n===s.news||(NEWS[n][2].house&&!s.own)||(NEWS[n][2].rate&&!s.debt));return n};
const TITLES=[[()=>s.age>=115,'염라대왕의 골칫거리','저승사자가 먼저 지쳤어요.'],[()=>s.age>=100&&asset(s)>=500000,'백 살 재벌','상속 설명회에 300명이 왔어요.'],[()=>s.age>=100&&s.debt>30000&&asset(s)<0,'할부보다 오래 산 사람','할부가 장례식에 왔어요. 울면서요.'],[()=>s.age>=100&&s.pen+s.irp>60000,'연금새 대농장 주인','새들이 줄지어 배웅했어요.'],[()=>s.age>=100&&s.joy>70,'웃으며 결승선','꼴찌여도 제일 신났어요.'],[()=>s.age>=100,'백 살 완주','다리는 후들거려도 완주예요.'],[()=>asset(s)>=100000,'못 다 쓴 부자','통장은 남았는데 숨이 먼저 찼어요.'],[()=>asset(s)<0&&s.debt>12000,'할부가 상속됐습니다','가족들이 조용해졌어요.'],[()=>s.age>=80,'동네의 전설','벤치에 이름이 새겨졌어요.'],[()=>s.joy<25,'쉬는 문은 안 보였다','다음 생엔 낮잠 문으로 가요.'],[()=>s.age<45,'너무 빨리 달렸다','몸 문을 한 번만 더 지났다면.'],[()=>1,'숨이 차서 여기까지','그래도 꽤 멀리 왔어요.']];
// 시험용: 그림 없이 한 인생을 달린다. skill 0..1, greedy 할부를 좋아함
const LIFE=(skill,greedy)=>{sim=true;const keep=[S,s];s=dress(fresh('m'));const Y=[];let sec=0;for(;;){S=build();let th=0,aim=0;const h0=s.hp;while(!S.over){const dt=1/40;if((th-=dt)<=0){th=rnd(.08,.42-.3*skill);const gi=GATES.findIndex(g=>g>S.dist&&g<S.dist+14);if(gi>=0&&S.g[gi]){const g=S.g[gi],score=a=>{const t=a[2];let v=Math.random();if(/몸 \+/.test(t))v+=s.hp<55?3:.4;if(/맘 \+/.test(t))v+=s.joy<45?3:.5;if(/돈 \+/.test(t))v+=.8;if(['sav','pen','irp','ins'].includes(a[0]))v+=greedy?0:1.2;if(/할부|대출/.test(t))v+=greedy?2:-1;if(a[0]==='pay')v+=greedy?0:3;if(/몸 -/.test(t)&&s.hp<40)v-=3;return v};aim=score(g[0])>score(g[1])?-1:1}
  else if(Math.random()<(1-skill)*.3)aim=pick(LANE);else{const ob=S.obj.filter(q=>!q.got&&q.d>S.dist-.3&&q.d<S.dist+S.cur*(.7+skill*.5)*(1-.35*S.h.eye)),cost=x=>ob.reduce((c,q)=>{const d=Math.abs(q.x-x),z=(q.d-S.dist)/S.cur;if(q.k==='coin'||q.k==='gift')return c-(d<.5?.3:0);if(GOOD[q.k])return c-(d<.5?1:0);if(q.k==='bag')return c+(d<.6?(greedy?-.5:2):0);if(q.k==='pad')return c-(d<.5?.5:0);const lo=LOW[q.k]&&z>.12,thru=z<.22&&(q.x-S.x)*(q.x-x)<0&&!LOW[q.k]?4:0;return c+thru+(d<.85?(lo?1.2:6)*(1.2-z*.6):0)},Math.abs(x-S.x)*.25);aim=[...LANE].sort((a,b)=>cost(a)-cost(b))[0]}S.tx=aim}
  {const q=S.obj.find(q=>!q.got&&LOW[q.k]&&Math.abs(q.x-S.x)<.72&&q.d-S.dist>.12*S.cur&&q.d-S.dist<.27*S.cur);if(q&&!q.try){q.try=1;if(Math.random()<.35+skill*.62)jump()}}update(dt)}
 sec+=S.t;Y.push([s.age,s.hp|0,s.joy|0,Math.round(asset(s)/U(s)),Math.round(s.debt/U(s)*10)/10,S.hits,S.coins]);if(S.end!=='home')break;newYear(s);s.news=nextNews();}
 const out={age:s.age,asset:Math.round(asset(s)/10000*10)/10,caught:s.caught,er:s.er,own:s.own,runs:Y.length,sec:Math.round(sec/Y.length),end:S.end,t:TITLES.find(x=>x[0]())[1],Y};[S,s]=keep;sim=false;return out};
