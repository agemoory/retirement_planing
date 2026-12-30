/* 페이지별 공유 그림(카톡·페이스북 미리보기, 1200×630)을 만드는 도구. 결과: assets/og/<이름>.jpg
   실행: node _tools/gen-og.js [이름 ...]     (playwright 필요. 이름을 안 적으면 전부)
   새 페이지를 만들면 PAGES에 한 줄 더하고, 그 페이지 <head>의 og:image를 새 그림으로 맞출 것 */
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'assets/og');
const HOST = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ROOT, 'assets/og.jpg')).toString('base64');
const C = { ink: '#1A1714', sub: '#5C554D', line: '#E2DDD6', acc: '#1A6B4A', soft: '#EAF3EE', red: '#B32B23', blue: '#2160C4', org: '#C8641E' };

/* ---------- 그림 조각 ---------- */
const T = (x, y, s, t, o = {}) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${o.w || 500}" fill="${o.c || C.sub}" text-anchor="${o.a || 'start'}"${o.f ? ` font-family="${o.f}"` : ''}>${t}</text>`;
const L = (x1, y1, x2, y2, c, w, d) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"${d ? ` stroke-dasharray="${d}"` : ''} stroke-linecap="round"/>`;
const card = s => `<div class="card"><svg viewBox="0 0 460 460" width="460" height="460">${s}</svg></div>`;
const face = '<div class="face"></div>';

const V = {
  retire: card(L(40, 372, 424, 372, C.line, 3) +
    `<path d="M40 340C120 322 190 250 240 118L240 372L40 372Z" fill="${C.acc}"/><path d="M240 118C300 140 370 250 408 372L240 372Z" fill="${C.acc}" opacity=".38"/>` +
    L(240, 84, 240, 372, C.ink, 2.5, '1 8') + T(240, 66, 26, '은퇴', { a: 'middle', w: 700, c: C.ink }) +
    `<circle cx="408" cy="372" r="12" fill="${C.red}" stroke="#fff" stroke-width="5"/>` + T(428, 128, 30, '몇 살까지?', { a: 'end', w: 700, c: C.red }) + L(408, 148, 408, 346, C.red, 3, '1 8') +
    T(40, 414, 24, '35세') + T(240, 414, 24, '60세', { a: 'middle' }) + T(424, 414, 24, '90세', { a: 'end' })),
  silson: `<div class="card paper"><svg viewBox="0 0 460 460" width="460" height="460">` + T(230, 66, 28, '진료비 영수증', { a: 'middle', w: 700, c: C.ink }) +
    [0, 1, 2].map(i => `<rect x="44" y="${104 + i * 38}" width="${[92, 130, 110][i]}" height="14" rx="7" fill="#E9E4DC"/><rect x="${[330, 346, 338][i]}" y="${104 + i * 38}" width="${[84, 68, 76][i]}" height="14" rx="7" fill="#E9E4DC"/>`).join('') +
    L(44, 226, 416, 226, C.line, 3) +
    `<rect x="36" y="244" width="388" height="52" rx="10" fill="${C.soft}"/>` + T(54, 279, 24, '급여 본인부담금', { c: C.ink }) + T(406, 279, 26, '15,000', { a: 'end', w: 700, c: C.ink }) +
    `<rect x="36" y="304" width="388" height="52" rx="10" fill="${C.soft}"/>` + T(54, 339, 24, '비급여', { c: C.ink }) + T(406, 339, 26, '80,000', { a: 'end', w: 700, c: C.ink }) +
    `</svg></div><div class="pill" style="right:-20px;bottom:-14px"><small>2.5세대 실손이라면</small>약 85,000원</div>`,
  coverage: card((() => {
    const n = 8, cx = 230, cy = 232, R = 146, at = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    const poly = r => Array.from({ length: n }, (_, i) => at(i, Array.isArray(r) ? r[i] * R : r).map(v => v.toFixed(1)).join()).join(' ');
    const lab = ['사망', '암', '뇌', '심장', '수술', '입원', '간병', '배상'];
    return [0.34, 0.67, 1].map(k => `<polygon points="${poly(R * k)}" fill="none" stroke="${k === 1 ? C.ink : C.line}" stroke-width="${k === 1 ? 2.5 : 2}"${k === 1 ? ' stroke-dasharray="2 8" stroke-linecap="round"' : ''}/>`).join('') +
      Array.from({ length: n }, (_, i) => L(cx, cy, ...at(i, R), C.line, 2)).join('') +
      `<polygon points="${poly([.95, .86, 1, .88, .8, .92, .72, .9])}" fill="${C.acc}" fill-opacity=".2" stroke="${C.acc}" stroke-width="5" stroke-linejoin="round"/>` +
      `<polygon points="${poly([.62, .3, .42, .22, .52, .36, .14, .5])}" fill="#8A8178" fill-opacity=".35" stroke="#6E665D" stroke-width="4" stroke-linejoin="round"/>` +
      lab.map((t, i) => { const [x, y] = at(i, R + 32); return T(x, y + 9, 25, t, { a: 'middle', w: 700, c: C.ink }); }).join('');
  })()),
  dividend: card((() => {
    let s = L(36, 392, 424, 392, C.line, 3); const w = 19, top = v => 392 - v * 17.2;
    for (let i = 1; i <= 16; i++) s += `<rect x="${36 + (i - 1) * 24.2}" y="${top(i).toFixed(1)}" width="${w}" height="${(i * 17.2).toFixed(1)}" rx="4" fill="${C.acc}" opacity="${i < 15 ? .3 : 1}"/>`;
    return s + L(36, top(14.41), 424, top(14.41), C.ink, 3, '2 9') + T(36, top(14.41) - 18, 26, '지금 주가', { w: 700, c: C.ink }) + T(36, 428, 22, '1년') + T(424, 428, 22, '16년', { a: 'end' }) + T(424, 92, 34, '14.4년', { a: 'end', w: 700, c: C.acc });
  })()),
  pension: card((() => {
    const X = a => 40 + (a - 60) / 32 * 384, Y = v => 388 - v * 11.2, ln = (s, r, c) => `<path d="M${X(s)} ${Y(0)}L${X(92)} ${Y((92 - s) * r).toFixed(1)}" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
    return L(36, 388, 428, 388, C.line, 3) + ln(60, .7, C.org) + ln(65, 1, '#7A7268') + ln(70, 1.36, C.acc) +
      T(40, 428, 22, '60세') + T(X(75), 428, 22, '75세', { a: 'middle' }) + T(424, 428, 22, '92세', { a: 'end' }) +
      `<rect x="36" y="38" width="176" height="126" rx="16" fill="#fff"/>` + [['5년 당겨 받기', C.org], ['제때 받기', '#7A7268'], ['5년 미뤄 받기', C.acc]].map(([t, c], i) => `<rect x="40" y="${50 + i * 40}" width="26" height="8" rx="4" fill="${c}"/>` + T(78, 62 + i * 40, 24, t, { c: C.ink })).join('');
  })()),
  renewal: card(L(36, 380, 428, 380, C.line, 3) +
    `<path d="M40 290L110 236L180 206L250 262L312 380L40 380Z" fill="${C.acc}" opacity=".85"/>` + L(180, 130, 180, 380, C.ink, 2.5, '1 8') + T(180, 112, 26, '납입 끝', { a: 'middle', w: 700, c: C.ink }) +
    `<path d="M312 380L312 318L348 318L348 268L384 268L384 206L424 206" fill="none" stroke="${C.red}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>` + T(428, 178, 26, '다시 내는 돈', { a: 'end', w: 700, c: C.red }) + T(56, 358, 24, '적립금', { w: 700, c: '#fff' }) + T(40, 420, 22, '지금') + T(424, 420, 22, '100세', { a: 'end' })),
  yakgwan: `<div class="card" style="border-color:#1014181a"><svg viewBox="0 0 460 460" width="460" height="460"><rect x="34" y="36" width="392" height="66" rx="12" fill="#fff" stroke="#101418" stroke-width="4"/>` + T(56, 79, 27, '뇌혈관질환 수술비', { w: 700, c: '#101418' }) + `<circle cx="386" cy="66" r="12" fill="none" stroke="#101418" stroke-width="5"/>` + L(395, 75, 404, 84, '#101418', 5) +
    [0, 1, 2].map(i => `<rect x="34" y="${134 + i * 30}" width="${[392, 350, 372][i]}" height="13" rx="6.5" fill="#E6E9EC"/>`).join('') +
    `<rect x="24" y="222" width="412" height="138" rx="12" fill="#FFD84A" opacity=".55"/>` + T(44, 262, 25, '제3조 보험금의 지급사유', { w: 700, c: '#101418' }) + [0, 1].map(i => `<rect x="44" y="${288 + i * 30}" width="${[366, 300][i]}" height="13" rx="6.5" fill="#101418" opacity=".55"/>`).join('') +
    [0, 1].map(i => `<rect x="34" y="${388 + i * 30}" width="${[372, 330][i]}" height="13" rx="6.5" fill="#E6E9EC"/>`).join('') + '</svg></div>',
  font: card((() => {
    let s = ''; const g = '가나다라마바사아자'.split('');
    g.forEach((t, i) => { const x = 40 + i % 3 * 128, y = 40 + (i / 3 | 0) * 128; s += `<rect x="${x}" y="${y}" width="124" height="124" fill="#fff" stroke="#CFC8BD" stroke-width="2"/>` + `<path d="M${x + 62} ${y + 6}V${y + 118}M${x + 6} ${y + 62}H${x + 118}" stroke="#E9E4DC" stroke-width="2" stroke-dasharray="5 6"/>` + T(x + 10, y + 28, 20, t, { c: '#A39A8E' }); });
    return s + `<g transform="translate(268 236) rotate(38)"><rect x="-17" y="-190" width="34" height="176" fill="${C.acc}"/><rect x="-17" y="-190" width="11" height="176" fill="#124D35"/><rect x="-17" y="-206" width="34" height="18" fill="#C9C2B7"/><rect x="-17" y="-232" width="34" height="28" rx="8" fill="#E8A79B"/><path d="M-17 -14L0 34L17 -14Z" fill="#F0D9B5"/><path d="M-6 17L0 34L6 17Z" fill="${C.ink}"/></g>`;
  })()),
  prompter: `<div class="phone"><p style="opacity:.35">안녕하세요.</p><p>오늘은 실손보험<br>이야기를<br>해 볼게요.</p><p style="opacity:.55">먼저 내 실손이<br>몇 세대인지</p></div>`,
  bucket: card([['고래상어와 수영', 1], ['스쿠버다이빙 자격증', 1], ['스카이다이빙', 1], ['프리다이빙', 0], ['배 위에서 돌고래 보기', 0]].map(([t, d], i) => { const y = 42 + i * 78; return `<rect x="30" y="${y}" width="400" height="64" rx="14" fill="${d ? C.soft : '#fff'}" stroke="${d ? '#CFE3D8' : C.line}" stroke-width="2"/><rect x="48" y="${y + 16}" width="32" height="32" rx="8" fill="${d ? C.acc : '#fff'}" stroke="${d ? C.acc : '#D0C9BF'}" stroke-width="3"/>` + (d ? `<path d="M56 ${y + 33}l6 6 11-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : '') + T(100, y + 41, 26, t, { w: 500, c: C.ink }); }).join('')),
  face
};

/* ---------- 페이지 ---------- */
const PAGES = {
  home: { h: '어서 오세요,<br>호스트 조성입니다.', p: '편하게 둘러보고, 즐겁게 놀다 가세요.', v: 'face', size: 62 },
  host: { h: 'Host 조성', p: '재무설계사 · 별재무설계 대표<br>이것저것 만드는 사람', v: 'face', size: 88 },
  apply: { h: '보험 얘기 아니어도<br>괜찮습니다.', p: '상담 신청 · 섭외 문의', v: 'face', size: 66 },
  join: { h: '우리집 보험의 <em>Chef</em>가<br>되어 보세요.', p: '인카금융서비스 용인 스타본부<br>신입 설계사 모집', v: 'face', size: 57 },
  plan: { h: '설계에 필요한 것만<br>여쭤볼게요.', p: '기본 정보만 적어도 보낼 수 있어요.<br>1분이면 끝나요.', v: 'face', size: 66 },
  retire: { h: '60초 은퇴설계', p: '지금 모으는 돈으로<br>은퇴 후 몇 살까지 버틸까?', v: 'retire', tag: 1, size: 82 },
  silson: { h: '내 실손,<br>얼마 나올까?', p: '영수증 숫자 몇 개만 넣어 보세요.', v: 'silson', tag: 1, size: 82 },
  coverage: { h: '보장분석<br>레이더', p: '지금 보장과 제안 후 보장을<br>차트 한 장으로', v: 'coverage', size: 88 },
  dividend: { h: '배당주, 원금은<br>몇 년 만에<br>돌아올까?', p: '주가와 배당금만 넣으면 끝', v: 'dividend', tag: 1 },
  pension: { h: '국민연금,<br>언제 받는 게<br>이득일까?', p: '몇 살까지 살지에 따라 답이 달라요.', v: 'pension', tag: 1 },
  renewal: { h: '1·2세대 실손,<br>납입 끝나도<br>보험료 나간다', p: '적립금이 바닥나는 나이 확인하기', v: 'renewal', tag: 1 },
  yakgwan: { h: '맞춤약관', p: '특약 이름만 넣으면<br>약관 원문에서 그 부분만', v: 'yakgwan', size: 96, bg: '#FFD84A', ink: '#101418', sub: '#2B3036', sans: 1 },
  font: { h: '조성폰트', p: '직접 쓴 손글씨로 만드는<br>무료 한글 폰트', v: 'font', size: 96 },
  prompter: { h: '촬영용<br>프롬프터', p: '대본을 붙여 넣고 시작만 누르면<br>큰 글씨로 천천히 올라가요.', v: 'prompter', size: 88 },
  bucket: { h: '죽기 전에<br>해 볼 것들', p: '하나씩 지워 가는 버킷리스트 방', v: 'bucket', size: 86 },
  life100: { game: 1 }
};

const css = `*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;position:relative;overflow:hidden;font-family:'Noto Sans KR',sans-serif;word-break:keep-all;-webkit-font-smoothing:antialiased}
.brand{position:absolute;left:72px;top:58px;display:flex;align-items:baseline;gap:12px}.brand b{font:700 34px 'Noto Serif KR'}.brand span{font-size:22px;opacity:.7}
.txt{position:absolute;left:72px;top:126px;bottom:56px;width:600px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.tag{font-size:23px;font-weight:700;color:#124D35;background:#EAF3EE;border-radius:99px;padding:7px 20px;margin-bottom:24px}
h1{font-family:'Noto Serif KR';font-weight:700;line-height:1.27;letter-spacing:-.025em}h1 em{font-style:normal;color:#B7791F}.txt p{font-size:31px;line-height:1.5;margin-top:26px}
.vis{position:absolute;right:72px;top:85px;width:460px;height:460px}.card{width:460px;height:460px;background:#fff;border:1px solid #E2DDD6;border-radius:30px;box-shadow:0 26px 60px rgba(26,23,20,.13);overflow:hidden}
.card svg{display:block;font-family:'Noto Sans KR'}.paper{border-radius:12px;height:424px}.pill{position:absolute;background:#1A6B4A;color:#fff;border-radius:24px;padding:16px 30px 20px;font-size:42px;font-weight:700;line-height:1.25;box-shadow:0 18px 40px rgba(18,77,53,.35)}.pill small{display:block;font-size:22px;font-weight:500;opacity:.9}
.face{width:460px;height:460px;border-radius:34px;background:url(${HOST}) center/cover;box-shadow:0 26px 60px rgba(26,23,20,.2)}
.phone{width:290px;height:530px;margin:-35px 0 0 100px;border-radius:44px;background:#0B0B0B;border:10px solid #2B2926;box-shadow:0 30px 60px rgba(26,23,20,.3);color:#fff;padding:44px 22px;font-size:33px;line-height:1.45;font-weight:700;overflow:hidden}.phone p{margin-bottom:26px}`;

const html = o => `<!doctype html><html lang="ko"><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&family=Noto+Sans+KR:wght@400;500;700;800&family=Jua&display=block"><style>${css}</style>
<body style="background:${o.bg || '#F7F5F0'};color:${o.ink || C.ink}"><div class="brand"><b>조성</b><span>josung.kr</span></div>
<div class="txt">${o.tag ? '<span class="tag">무료 계산기</span>' : ''}<h1 style="font-size:${o.size || 70}px${o.sans ? ";font-family:'Noto Sans KR';font-weight:800" : ''}">${o.h}</h1><p style="color:${o.sub || C.sub}">${o.p}</p></div><div class="vis">${V[o.v]}</div></body></html>`;

/* 인생게임은 게임에서 실제로 쓰는 그림을 그대로 */
const game = svg => `<!doctype html><html lang="ko"><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Noto+Serif+KR:wght@700&family=Noto+Sans+KR:wght@400;500;700&display=block"><style>${css}
body{background:#FFEEDE;color:#2A1F2D}h1{font-family:Jua;font-weight:400;font-size:112px;line-height:1.08;letter-spacing:0}.txt p{color:#6D5D6B}.scene{position:absolute;right:56px;top:82px;width:600px;height:466px;border-radius:32px;overflow:hidden;box-shadow:0 26px 60px rgba(42,31,45,.2)}.scene svg{display:block;width:100%;height:100%}.txt{width:480px}</style>
<body><div class="brand"><b>조성</b><span>josung.kr</span></div><div class="txt"><h1>인생게임<br><span style="color:#E8452C">Life100</span></h1><p>30세 사회초년생의<br>100세까지 생존기</p></div><div class="scene">${svg}</div></body></html>`;

(async () => {
  const only = process.argv.slice(2), b = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } } : {});
  const ctx = await b.newContext({ viewport: { width: 1200, height: 630 }, locale: 'ko-KR' }); fs.mkdirSync(OUT, { recursive: true });
  await Promise.all(Object.keys(PAGES).filter(k => !only.length || only.includes(k)).map(async k => {
    const p = await ctx.newPage(); let doc;
    if (PAGES[k].game) {
      await p.route(/^https?:\/\/(?!fonts\.)/, r => r.abort());                // 랭킹·통계 주소에 닿지 않게
      await p.goto('file://' + path.join(ROOT, '100/index.html')); await p.waitForSelector('#scene svg');
      doc = game(await p.evaluate(() => document.querySelector('#scene svg').outerHTML)); await p.goto('about:blank');
    } else doc = html(PAGES[k]);
    await p.setContent(doc, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    const f = path.join(OUT, k + '.jpg'); await p.screenshot({ path: f, type: 'jpeg', quality: 88 }); console.log(k, Math.round(fs.statSync(f).size / 1024) + 'KB'); await p.close();
  }));
  await b.close();
})();
