// 시제품 '조금만 더': 규칙. 화면은 proto.js, 3D는 world.js.
// 꾹 누르는 동안 욕심이 쌓인다. 무너지기 전에 손을 떼면 갖고, 늦으면 잃는다.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const won=x=>{const m=Math.round(Math.abs(x)),e=Math.floor(m/10000),r=m%10000;return(x<0?'-':'')+(e?e.toLocaleString()+'억'+(r&&e<100?' '+r.toLocaleString()+'만':''):r.toLocaleString()+'만')};
const short=x=>Math.abs(x)>=10000?(x/10000).toFixed(Math.abs(x)>=1e6?0:1)+'억':Math.round(x).toLocaleString()+'만';
// g: 얻는 것 m 돈, h 건강, j 행복 / b: 무너질 때 잃는 것 / k 돈의 크기 / r 위험 / a 나이 범위
const DEALS=[
{id:'sleep',n:'5분만 더',a:[30,64],set:'bed',day:1,who:'mom',it:'pillow',g:'h',b:{j:-10,m:.05},r:.9,d:'알람을 껐어요. 엄마가 문 앞에 서 있어요.',go:'더 잔다',ok:'개운하게 출근했어요.',no:'지각! 등짝을 맞고 시말서도 썼어요.'},
{id:'pay',n:'연봉 협상',a:[30,59],set:'office',who:'boss',it:'paper',g:'m',k:1,b:{j:-14},r:1,d:'팀장님이 물어요. “그래서, 얼마를 원하나?”',go:'더 부른다',ok:'팀장님이 떨리는 손으로 서명했어요.',no:'팀장님이 결재판을 덮었어요. 동결입니다.'},
{id:'coin',n:'코인 불장',a:[30,80],set:'pub',who:'friend',it:'coin',g:'m',k:1.7,b:{m:.3,j:-8},r:1.35,d:'친구가 말해요. “야, 지금 팔면 바보야.”',go:'더 버틴다',ok:'꼭대기 근처에서 팔았어요. 친구는 못 팔았어요.',no:'한강 수온을 검색했어요. 친구도 같이요.'},
{id:'over',n:'야근 수당',a:[30,59],set:'office',who:'boss',it:'cup',g:'m',k:.8,b:{h:-20},r:.8,d:'시계는 밤 11시. 팀장님은 집에 갈 생각이 없어요.',go:'커피 한 잔 더',ok:'막차를 타고 돈을 벌었어요.',no:'키보드 위에서 기절했어요. 이마에 ㅁㄴㅇㄹ.'},
{id:'call',n:'한 판만 더',a:[30,54],set:'home',who:'lover',it:'pad',g:'j',b:{j:-24},r:1.1,d:'연인이 불러요. “지금 나 만나는 게 중요해, 게임이 중요해?”',go:'한 판만 더',ok:'이기고 달려갔어요. 아슬아슬하게 용서받았어요.',no:'“게임이랑 살아.” 전화가 끊겼어요.'},
{id:'bag',n:'오늘만 이 가격',a:[30,75],set:'shop',who:'clerk',it:'bag',g:'j',cost:.1,b:{m:.18,j:-6},r:1,d:'직원이 속삭여요. “고객님 얼굴이 이 가방 얼굴이세요.”',go:'하나 더 담는다',ok:'한도 직전에 멈췄어요. 카드가 숨을 쉬어요.',no:'“고객님, 한도 초과세요.” 줄 선 사람들이 다 들었어요.'},
{id:'love',n:'눈 마주치기',a:[30,50],set:'street',who:'stranger',it:'heart',g:'j',love:1,b:{j:-18},r:1,d:'횡단보도 건너편에서 눈이 마주쳤어요.',go:'계속 쳐다본다',ok:'그 사람이 먼저 웃었어요. 연인이 생겼어요!',no:'“저기요, 얼굴에 뭐 묻었어요?” 도망쳤어요.'},
{id:'drink',n:'딱 한 잔만 더',a:[30,79],set:'pub',who:'friend',it:'bottle',g:'j',b:{h:-22},r:.95,d:'친구가 또 잔을 채워요. “막잔이야, 진짜 막잔.”',go:'짠!',ok:'기분 좋을 때 일어났어요.',no:'눈을 떠 보니 종점이에요. 신발이 한 짝뿐이에요.'},
{id:'toilet',n:'월급 루팡',a:[30,59],set:'office',who:'boss',it:'roll',g:'j',b:{m:.08,j:-10},r:1.15,d:'화장실에 간 지 30분째. 문밖에 구두 소리가 나요.',go:'더 버틴다',ok:'시급 받으며 쉬었어요. 완벽한 범죄예요.',no:'“자네, 여기가 자리인가?” 책상이 화장실 옆으로 갔어요.'},
{id:'gym',n:'하나만 더!',a:[30,85],set:'park',who:'coach',it:'plate',g:'h',b:{h:-14},r:1,d:'트레이너가 외쳐요. “마지막 하나! (다섯 번째)”',go:'들어 올린다',ok:'어깨가 문에 걸릴 뻔했어요.',no:'허리에서 뚝 소리가 났어요. 트레이너가 사라졌어요.'},
{id:'food',n:'야식 치킨',a:[30,85],set:'pub',who:'doctor',it:'chick',g:'j',b:{h:-18},r:.9,d:'하필 옆자리에 주치의가 앉았어요.',go:'한 조각 더',ok:'의사 선생님도 한 조각 드셨어요.',no:'“내일 병원으로 오세요.” 콜레스테롤이 넘쳤어요.'},
{id:'house',n:'영끌 대출',a:[35,69],set:'bank',who:'clerk',it:'house',g:'m',k:1.5,b:{m:.28,j:-8},r:1.2,d:'은행원이 웃어요. “고객님은 더 나오시는데요?”',go:'더 당긴다',ok:'집값이 올랐어요. 이자는 잠시 잊기로 해요.',no:'금리가 올랐어요. 라면에서 계란을 뺐어요.'},
{id:'boot',n:'친구와 창업',a:[33,64],set:'office',who:'friend',it:'box',g:'m',k:2.1,b:{m:.34,h:-8},r:1.6,d:'친구가 말해요. “이번엔 진짜 유니콘이야.”',go:'더 키운다',ok:'회사를 팔았어요. 친구가 울면서 안겼어요.',no:'남은 건 회사 로고가 박힌 수건 300장이에요.'},
{id:'book',n:'한 권만 더',a:[35,60],need:'mate',set:'home',who:'kid',it:'book',g:'j',b:{h:-12},r:.8,d:'아이가 말똥말똥해요. “하나만 더 읽어 줘.”',go:'더 읽는다',ok:'아이가 잠들었어요. 세상에서 제일 조용한 승리예요.',no:'내가 먼저 잠들었어요. 얼굴에 낙서가 있어요.'},
{id:'latte',n:'나 때는 말이야',a:[45,79],set:'office',who:'junior',it:'cup',g:'j',b:{m:.1,j:-12},r:1.2,d:'신입이 웃고 있어요. 아직은요.',go:'라떼를 더 붓는다',ok:'“와, 진짜요?” 신입의 사회생활이 완벽해요.',no:'사내 게시판 1위: “오늘의 라떼, 제보합니다”.'},
{id:'gostop',n:'고? 스톱?',a:[40,99],set:'home',who:'elder',it:'card',g:'m',k:1.1,b:{m:.2,j:-6},r:1.1,d:'명절 화투판. 큰아버지 눈빛이 흔들려요.',go:'고!',ok:'스톱! 큰아버지가 화장실에 가셨어요.',no:'고박! 세뱃돈까지 토해 냈어요.'},
{id:'sing',n:'한 음만 더',a:[50,99],set:'stage',who:'elder',it:'star',g:'j',b:{j:-14},r:1,d:'전국 노래자랑. 심사위원이 실로폰 채를 들었어요.',go:'고음을 끈다',ok:'딩동댕! 동네에 현수막이 걸렸어요.',no:'땡. 틀니가 마이크까지 날아갔어요.'},
{id:'phish',n:'보이스피싱 역공',a:[55,99],set:'home',who:'stranger',it:'phone',g:'m',k:1,b:{m:.22,j:-8},r:1.15,d:'범인이 돈을 보내래요. 경찰은 “시간을 더 끄세요!”',go:'못 알아듣는 척',ok:'범인이 잡혔어요. 포상금을 받았어요.',no:'정이 들어 버렸어요. 계좌번호를 불러 줬어요.'},
{id:'shot',n:'따끔합니다',a:[55,99],set:'hospital',who:'doctor',it:'pill',g:'h',b:{h:-10,j:-6},r:.85,d:'“조금만 더 참으세요. 거의 다 됐어요.” (거짓말)',go:'참는다',ok:'의사가 놀랐어요. “혈관 나이가 마흔이세요.”',no:'소리를 질렀어요. 대기실이 텅 비었어요.'},
{id:'nap',n:'낮잠 한숨',a:[65,99],set:'park',who:'elder',it:'pillow',g:'h',b:{j:-12},r:.95,d:'공원 벤치. 장기 두던 친구가 흘끔 봐요.',go:'더 잔다',ok:'십 년은 젊어진 기분이에요.',no:'일어나 보니 비둘기가 머리 위에 앉아 있어요.'}];
const REAPER={id:'reaper',n:'저승사자',set:'home',night:1,who:'reaper',it:'cake',g:'y',b:{},r:1,d:'“시간이 됐소.” 생일 케이크를 하나 더 꺼내 볼까요?',go:'조금만 더 산다',ok:'“졌소. 천천히 오시오.” 웃으며 따라나섰어요.',no:'“그만하시오!” 케이크째 끌려갔어요.'};
const born=(sx,rnd=Math.random)=>({age:30,hp:78,joy:58,charm:40,cash:3000,streak:0,near:0,best:0,falls:0,log:[],seen:[],inc:0,out:0,sx,rnd,mate:false,job:'main',p:{life:1},kids:[],pet:0,home:'rent',love:60,car:0});
const dress=s=>{s.home=s.cash<10000?'rent':s.cash<40000?'villa':s.cash<200000?'apt':'han';s.job=s.age<60?'main':'none';s.spouse=s.mate&&s.age>=35;s.gf=s.mate;s.lost=s.cash<0;s.love=s.joy;s.kids=s.spouse?[clamp(s.age-36,0,40)].filter(()=>s.age>=36):[];return s};
// 갈림길 둘: 하나는 지금 필요한 것, 하나는 유혹
function fork(s){const ok=DEALS.filter(d=>s.age>=d.a[0]&&s.age<=d.a[1]&&!s.seen.slice(-4).includes(d.id)&&(d.need!=='mate'||s.mate)&&!(d.love&&s.mate)&&!(d.id==='call'&&!s.mate)),pick=L=>L[Math.floor(s.rnd()*L.length)],by=g=>ok.filter(d=>d.g===g);
 const low=s.hp<=s.joy?'h':'j',urgent=Math.min(s.hp,s.joy)<45||s.rnd()<.45,A=pick(urgent&&by(low).length?by(low):ok.filter(d=>d.g!=='m'))||pick(ok),B=pick(ok.filter(d=>d!==A&&d.g!==A.g&&(d.g==='m'||s.rnd()<.35)))||pick(ok.filter(d=>d!==A))||DEALS[0];
 return s.rnd()<.5?[A,B]:[B,A]}
// 한 판의 욕심. T 무너지는 때, w 무너지기 전에 기우뚱하는 시간(건강할수록 길다)
const haz=(d,t)=>d.r*(.05+.055*t),cum=(d,t)=>d.r*(.05*t+.0275*t*t);
function deal(s,d){const u=-Math.log(1-s.rnd()),q=d.r*.0275,l=d.r*.05,T=.9+(-l+Math.sqrt(l*l+4*q*u))/(2*q),w=(.33+.27*clamp(s.hp,0,100)/100)*(1-Math.min(T,9)*.05);return{d,T,w,fake:s.age>=45&&T>3.2&&s.rnd()<.6?1.4+s.rnd()*(T-3):0,base:1100+.09*Math.max(0,s.cash)}}
const risk=(D,t)=>t<.9?0:1-Math.exp(cum(D.d,t-.9)-cum(D.d,t+.1));
const gain=(s,D,t)=>{const d=D.d,c=1+.12*Math.min(s.streak,8)+s.charm/500;if(d.g==='y')return Math.floor(1.5*(Math.exp(.3*t)-1));return d.g==='m'?Math.round(D.base*d.k*(Math.exp(.4*t)-1)*c/10)*10:Math.min(60,Math.round(8*(Math.exp(.29*t)-1)*c))};
// t 초에 손을 뗐다. 무너진 뒤면 실패
function settle(s,D,t){const d=D.d,out={d,fall:t>=D.T,near:t<D.T&&t>=D.T-D.w,m:0,h:0,j:0,y:0};s.seen.push(d.id);
 if(out.fall){s.streak=0;s.falls++;const b=d.b;out.m=-Math.round((b.m||0)*Math.max(4000,s.cash)/10)*10;out.h=b.h||0;out.j=b.j||0;if(d.g==='y'){out.m=-Math.round(Math.max(0,s.cash)/2)}}
 else{let v=gain(s,D,t);if(out.near){v*=2;s.near++;s.charm=Math.min(100,s.charm+9)}if(v>0)s.streak++;s.best=Math.max(s.best,s.streak);out[d.g]=v;if(d.cost)out.m=-Math.round(d.cost*Math.max(3000,s.cash)*Math.min(1,v/30)/10)*10;if(d.love&&v>=8)s.mate=true;else if(d.love)out.shy=1}
 s.cash+=out.m;if(out.m>0)s.inc+=out.m;else s.out-=out.m;s.hp=clamp(s.hp+out.h,0,100);s.joy=clamp(s.joy+out.j,0,100);s.age+=out.y;s.log.push({a:s.age,id:d.id,n:d.n,fall:out.fall,near:out.near,m:out.m});return out}
// 한 판이 끝나면 열두 해가 흐른다 (여섯 번이면 백 살)
function pass(s){const N=[];s.age=Math.min(100,s.age+12);const p=s.age<=66?2500:500;s.cash+=p;s.inc+=p;s.hp-=12+(s.age-30)*.12;s.joy-=13;s.charm=Math.max(5,s.charm-2);if(s.cash<0){s.joy-=5;N.push('빚 독촉에 잠이 안 와요. 행복 -5')}if(s.joy<=0){s.joy=30;s.hp-=15;N.push('번아웃이 왔어요. 건강 -15')}s.joy=clamp(s.joy,0,100);s.hp=clamp(s.hp,0,100);dress(s);return N}
const over=s=>s.hp<=0||s.age>=100;
const RANKS=[[s=>s.age>=115,'염라대왕의 골칫거리','저승 명부를 세 번 고쳐 썼어요.'],[s=>s.age>=100&&s.cash>=1e6,'걸어 다니는 은행','은행이 인사하러 와요.'],[s=>s.age>=100&&s.falls===0,'손 떼기의 신','욕심을 정확히 다룬 유일한 인간.'],[s=>s.age>=100&&s.cash<0,'빚은 두고 갑니다','채권자들이 가장 슬퍼했어요.'],[s=>s.age>=100&&s.joy>=70,'잘 놀다 갑니다','장례식장이 웃음바다였어요.'],[s=>s.age>=100,'백 살의 품격','동네에서 인사를 제일 많이 받아요.'],[s=>s.falls>=3,'조금만 더의 최후','비석에 적혔어요. “한 번만 더 할걸.”'],[s=>s.cash>=2e5,'두고 간 통장','저승길에는 ATM이 없었어요.'],[s=>s.cash<0,'영혼까지 끌었다','정말로 영혼까지 데려갔어요.'],[()=>1,'너무 이른 퇴근','인생에서도 칼퇴했어요.']];
const rank=s=>RANKS.find(r=>r[0](s)).slice(1);
const key=s=>Math.min(100,s.age)*1e10+Math.max(0,s.cash);
if(typeof module!=='undefined')module.exports={DEALS,REAPER,born,dress,fork,deal,settle,pass,over,rank,gain,risk,won};
