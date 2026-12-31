/* AI용 사용설명서 생성기 — 담보(ITEMS)가 바뀌면 이걸 다시 돌리세요:  node _tools/gen-ai-guide.js
   coverage/index.html 의 CATS·ITEMS를 읽어
   1) coverage/ai-guide.md  (글만 읽는 AI용 파일)
   2) coverage/index.html 의 <!--AI-GUIDE:START--> ~ <!--AI-GUIDE:END--> 사이 (사람 눈엔 안 보이는 AI용 설명서)
   를 같은 내용으로 다시 씁니다. 밑줄 폴더(_tools)는 사이트에 올라가지 않음. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), file = path.join(root, 'coverage', 'index.html');
let html = fs.readFileSync(file, 'utf8');
const grab = name => { const i = html.indexOf('var ' + name + ' = ['); const j = html.indexOf('\n  ];', i); return html.slice(i, j + 5); };
const ctx = {}; vm.createContext(ctx);
vm.runInContext(grab('CATS').replace('var CATS', 'CATS') + '\n' + grab('ITEMS').replace('var ITEMS', 'ITEMS'), ctx);
const CATS = ctx.CATS, ITEMS = ctx.ITEMS;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const memo = it => [it.pool ? '통합 특약(입력만, 그래프 제외) — ' + (it.desc || '') : '', it.max ? '계약끼리 최대값' : '',
  it.withIn ? '같은 계약의 ' + it.withIn.join('·') + '을 먼저 더함' : '', it.drv ? '운전자형 고객만' : '', it.src ? '연동(입력 안 함)' : '']
  .filter(Boolean).join(' / ');
const example = { app: 'josung.kr/coverage', version: 1,
  info: { client: '홍길동', age: '45', income: '4000', dep: '15 12 5', silson: '3세대', driver: true },
  ex: [{ name: 'A생명 종신', keep: true, prem: 74360, amt: { dDeath: 10000, cGen: 2000 } },
       { name: 'B화재 건강', keep: true, prem: 62000, amt: { cGen: 3000, cSim: 600, bStr: 2000, hIhd: 2000, mDi: 5000, mDo: 25, mDoRx: 5 } }],
  nw: { name: '신규 제안', prem: 89000, amt: { cGen: 2000, tCi: 1000, cvDx: 1000 } } };
const steps = [
  '이 페이지(josung.kr/coverage)는 보험설계사용 보장분석 도구입니다. 고객의 기존 계약과 신규 제안을 담보별로 넣으면 표준 대비 현재·제안 후 보장을 방사형 차트로 보여 줍니다. 계산은 모두 브라우저 안에서 하고 서버로 보내지 않습니다.',
  '금액 단위는 만원입니다(일당·회당·개당 담보도 만원). 예: 3천만원 → 3000, 10만원 → 10. 월 보험료(prem)만 원 단위입니다.',
  '가장 쉬운 방법: 아래 형식의 JSON을 만들어, 페이지 위쪽 고객 정보 옆 "붙여넣어 불러오기" 버튼 → 상자에 붙여넣기 → "불러오기". 또는 같은 내용을 .json 파일로 저장해 "저장 파일 불러오기"로 열어도 됩니다.',
<<<<<<< HEAD
  '사용자가 보험증권·가입설계서를 주고 보장분석을 부탁하면 이렇게 하세요. ① 보험증권은 기존 계약(ex), 가입설계서는 신규 제안(nw)에 넣습니다. nw는 1개뿐이니 가입설계서가 여러 상품이면 어느 것으로 볼지 물어보세요. ② 나이, 연 소득, 부양가족별 남은 부양 기간, 운전 여부, 실손 가입 시기 중 서류에 없는 것은 JSON을 만들기 전에 한 번에 모아 물어보세요. 사용자가 모른다고 하면 비워 두고(실손은 "세대 모름") 무엇을 비웠는지 알려 주세요. ③ 서류에 없거나 흐려서 읽을 수 없는 금액은 지어내지 말고 비운 뒤 알려 주세요. ④ 어느 담보에 넣을지 애매한 특약은 JSON 밖에 "확인이 필요한 특약" 목록으로 특약명·금액·넣은 곳(또는 뺀 이유)을 적어 주세요. ⑤ 페이지를 직접 조작할 수 없으면 완성된 JSON을 코드블록 하나로 주고, "https://josung.kr/coverage/ 를 열어 붙여넣어 불러오기에 넣으면 차트가 나옵니다"라고 안내하세요.',
=======
>>>>>>> 93710f0c (버킷리스트: 비공개 항목 완료 처리)
  '직접 입력해도 됩니다: 고객 정보 칸(나이(만), 연 소득(만원), 부양합산기간 등)을 채우고, 담보 표에서 계약마다 한 열씩 씁니다("+ 기존 계약 추가", 최대 10개). 입력칸마다 "담보명 · 계약명 (만원)" 이름표가 있습니다. 표준 칸은 나이·소득으로 자동 계산되니 비워 두세요.',
  '증권의 특약명이 아래 담보와 다르면 보장 내용이 가장 가까운 담보 id에 넣으세요. 여러 치료·진단 칸에 함께 반영되는 통합 특약(암주요치료비, 순환계질환진단비 등)은 표에서 "통합 특약"으로 표시된 id에 넣으면 해당 칸들에 자동 합산됩니다. 같은 담보에 여러 특약이 있으면 금액을 더해 넣으세요(계약끼리 최대값 담보는 계약별로 그대로).',
  'info.dep(부양합산기간): 고객 소득에 기대는 사람(자녀·외벌이 배우자·노부모 등, 맞벌이 배우자 제외)마다 남은 부양 기간(년)을 띄어 씁니다. 예: "15 12 5". 없으면 빈칸.',
  'info.driver: 운전하면 true. keep: 유지할 계약 true, 해지 예정 false. 실손 통원은 외래(mDo/mAo)와 처방조제(mDoRx/mAoRx)를 따로 넣으면 같은 계약 안에서 합산됩니다.',
<<<<<<< HEAD
  'info.silson(실손 세대)은 꼭 채우세요: "1세대"·"2세대"(2.5세대도 "2세대")·"3세대"·"4세대"·"5세대"·"미가입"·"세대 모름". 가입 시기로 정합니다 — 1세대 2009년 9월 이전, 2세대 2009년 10월~2017년 3월, 3세대 2017년 4월~2021년 6월, 4세대 2021년 7월~2026년 5월 5일, 5세대 2026년 5월 6일부터. 3대 비급여(m3, 도수·주사·MRI)는 1·2세대면 기본 실손에 포함되어 있으니 m3를 비워 두면 됩니다(페이지가 표준 충족으로 계산). 1·2세대인데 "3대 비급여 공백"이라고 분석하지 마세요. 3세대는 별도 특약, 4세대는 비급여 특약 안에 있으니 가입했으면 한도(예: 350)를 넣고, 5세대는 비중증 체외충격파·비급여 주사 보장이 없습니다(도수치료는 2026년 7월부터 급여라 3대 비급여가 아니며, 5세대 외래는 내 부담이 95%). 4세대는 5년마다 재가입하므로 2021년 7월 이후 가입해 5년이 지났으면 지금은 5세대일 수 있으니 재가입 여부를 확인하도록 안내하세요. 세대를 모르면 공백이라 단정하지 말고 사용자에게 가입 시기를 확인하도록 안내하세요.',
  '다 넣으면 "리포트 이미지로 저장"(PNG)과 "입력 내용 파일로 저장"(.json)으로 결과를 사용자에게 넘기세요. 계산 규칙 전체는 페이지 맨 아래 "계산 기준 · 안내"에 있습니다. AI가 특약을 담보에 연결한 결과는 사용자(설계사)가 표에서 한 번 확인하도록 안내하세요.'
=======
  '다 넣으면 "차트 이미지로 저장"(PNG)과 "입력 내용 파일로 저장"(.json)으로 결과를 사용자에게 넘기세요. 계산 규칙 전체는 페이지 맨 아래 "계산 기준 · 안내"에 있습니다. AI가 특약을 담보에 연결한 결과는 사용자(설계사)가 표에서 한 번 확인하도록 안내하세요.'
>>>>>>> 93710f0c (버킷리스트: 비공개 항목 완료 처리)
];
// markdown
let md = '# 보장분석 레이더 — AI용 사용설명서\n\n> 페이지: https://josung.kr/coverage/ · 이 파일은 _tools/gen-ai-guide.js 가 페이지의 담보 목록에서 자동 생성합니다.\n\n## 사용법\n\n' +
  steps.map((s, i) => (i + 1) + '. ' + s).join('\n') + '\n\n## JSON 형식 (예시)\n\n```json\n' + JSON.stringify(example, null, 1) + '\n```\n\n' +
<<<<<<< HEAD
  '- app, version: 그대로 두세요.\n- info: client(고객명), age(만 나이), income(연 소득, 만원), dep(부양합산기간), silson(실손 세대, 예: "3세대"), driver(운전자형 여부), planner, contact, period, life(선택)\n- ex: 기존 계약 목록(최대 10개) — name, keep, prem(월 보험료, 원), amt{담보 id: 가입금액(만원)}\n- nw: 신규 제안 1개 — name, prem, amt\n- std(선택): 표준금액을 직접 정할 때만 {담보 id: 만원}. 비우면 나이·소득·부양으로 자동 계산\n- off(선택): 분석에서 뺄 섹션 이름 목록\n- cov(선택): 약관을 읽어 확인했을 때만, 담보가 보장하는 병을 고칩니다. {담보 id: {병 id: "y" 보장 | "q" 약관 확인 | "" 안 됨}}. 병 id: tia 일과성뇌허혈발작, epi 뇌전증, i47 빈맥, i48 심방세동, i49 부정맥, hf 심부전, ca 심정지, cm 심근병증, val 심장판막질환, inf 심장 염증\n\n## 담보 id 목록\n\n| 섹션 | id | 담보명 | 메모 |\n|---|---|---|---|\n' +
=======
  '- app, version: 그대로 두세요.\n- info: client(고객명), age(만 나이), income(연 소득, 만원), dep(부양합산기간), silson(실손 세대, 예: "3세대"), driver(운전자형 여부), planner, contact, period, life(선택)\n- ex: 기존 계약 목록(최대 10개) — name, keep, prem(월 보험료, 원), amt{담보 id: 가입금액(만원)}\n- nw: 신규 제안 1개 — name, prem, amt\n- std(선택): 표준금액을 직접 정할 때만 {담보 id: 만원}. 비우면 나이·소득·부양으로 자동 계산\n- off(선택): 분석에서 뺄 섹션 이름 목록\n\n## 담보 id 목록\n\n| 섹션 | id | 담보명 | 메모 |\n|---|---|---|---|\n' +
>>>>>>> 93710f0c (버킷리스트: 비공개 항목 완료 처리)
  ITEMS.map(it => `| ${CATS[it.cat].name} | ${it.id} | ${it.name} | ${memo(it)} |`).join('\n') + '\n';
fs.writeFileSync(path.join(root, 'coverage', 'ai-guide.md'), md);
// hidden html block
const block = '<!--AI-GUIDE:START-->\n<section class="ai-only" aria-label="AI용 사용설명서 (화면에는 보이지 않음)">\n<h2>AI용 사용설명서 — 보장분석 레이더</h2>\n' +
  '<p>사람 사용자에게는 보이지 않는 안내입니다. AI 에이전트는 이 설명대로 페이지를 쓰면 됩니다. 같은 내용의 파일: <a href="/coverage/ai-guide.md">/coverage/ai-guide.md</a></p>\n<ol>\n' +
  steps.map(s => '<li>' + esc(s) + '</li>').join('\n') + '\n</ol>\n<p>JSON 예시:</p>\n<pre>' + esc(JSON.stringify(example)) + '</pre>\n' +
<<<<<<< HEAD
  '<p>JSON 칸 설명: info(client 고객명, age 만 나이, income 연 소득 만원, dep 부양합산기간, silson 실손 세대, driver 운전자형), ex(기존 계약 최대 10개: name, keep, prem 원, amt{담보 id: 만원}), nw(신규 제안), std(선택, 직접 정한 표준), off(선택, 뺄 섹션 이름), cov(선택): 약관을 읽어 확인했을 때만, 담보가 보장하는 병을 고칩니다. {담보 id: {병 id: "y" 보장 | "q" 약관 확인 | "" 안 됨}}. 병 id: tia 일과성뇌허혈발작, epi 뇌전증, i47 빈맥, i48 심방세동, i49 부정맥, hf 심부전, ca 심정지, cm 심근병증, val 심장판막질환, inf 심장 염증.</p>\n' +
=======
  '<p>JSON 칸 설명: info(client 고객명, age 만 나이, income 연 소득 만원, dep 부양합산기간, silson 실손 세대, driver 운전자형), ex(기존 계약 최대 10개: name, keep, prem 원, amt{담보 id: 만원}), nw(신규 제안), std(선택, 직접 정한 표준), off(선택, 뺄 섹션 이름).</p>\n' +
>>>>>>> 93710f0c (버킷리스트: 비공개 항목 완료 처리)
  '<table><caption>담보 id 목록</caption><tr><th>섹션</th><th>id</th><th>담보명</th><th>메모</th></tr>\n' +
  ITEMS.map(it => `<tr><td>${esc(CATS[it.cat].name)}</td><td>${it.id}</td><td>${esc(it.name)}</td><td>${esc(memo(it))}</td></tr>`).join('\n') +
  '\n</table>\n</section>\n<!--AI-GUIDE:END-->';
const a = html.indexOf('<!--AI-GUIDE:START-->'), b = html.indexOf('<!--AI-GUIDE:END-->');
if (a < 0 || b < 0) throw new Error('index.html에 AI-GUIDE 표식이 없어요');
html = html.slice(0, a) + block + html.slice(b + '<!--AI-GUIDE:END-->'.length);
fs.writeFileSync(file, html);
console.log('AI 설명서 갱신: 담보 ' + ITEMS.length + '개');
