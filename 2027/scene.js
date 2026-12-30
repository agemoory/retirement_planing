/* 새해 인사 카드의 풍경: 밤바다 → 불꽃놀이 → 일출. 외부 라이브러리 없이 WebGL과 Web Audio로 그리고 연주함.
   Scene.night()  닫힌 카드(밤, 별)      Scene.play(이름)  여는 연출 약 20초      Scene.day()  연출 없이 해 뜬 뒤
   Scene.launch(x, y)  누른 자리에 불꽃   Scene.sound()  소리 켜고 끄기 → 켜졌는지
   좌표는 화면 높이를 1로 봄: x는 가운데가 0, y는 아래가 0 */
const Scene = (() => {
  const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const HZ = .27, SUNX = .06, now = () => performance.now() / 1000, T0 = now();
  const box = $('scene'), bgC = $('bg'), fxC = $('fx'), clC = $('cliff');
  const GR = .162; let edge = .4;               // 땅 높이, 땅을 그릴 오른쪽 끝
  let W = 1, H = 1, A = 1, dpr = 1, q = .7;

  /* ---------- WebGL 준비 ---------- */
  function gl(c, opt, vs, fs) {
    const g = c.getContext('webgl', opt); if (!g) return null;
    const p = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { console.error(g.getShaderInfoLog(o)); return null; } g.attachShader(p, o); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null; g.useProgram(p);
    return { g, p, u: n => g.getUniformLocation(p, n) };
  }

  const SKY = `
precision highp float;
uniform vec2 R; uniform float T, D; uniform vec4 F[5]; uniform vec3 C[5];
const float HZ=${HZ}, SX=${SUNX};
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float stars(vec2 p,float s,float k){vec2 g=p*s,i=floor(g);float r=h(i);vec2 o=vec2(h(i+7.),h(i+13.))*.7+.15;float d=length(fract(g)-o);return step(k,r)*smoothstep(.09,.0,d)*(.55+.45*sin(T*(1.+r*3.)+r*90.))*(.4+.6*h(i+3.));}
vec3 sky(vec2 p,float fine){
  float y=max(0.,(p.y-HZ)/(1.-HZ)), d=smoothstep(0.,1.,D*1.7-y*.7);
  vec3 ni=mix(vec3(.105,.095,.27),vec3(.016,.022,.085),smoothstep(0.,.75,y));
  vec3 da=mix(vec3(1.,.66,.36),vec3(.95,.38,.36),smoothstep(0.,.2,y));
  da=mix(da,vec3(.50,.21,.45),smoothstep(.14,.46,y)); da=mix(da,vec3(.13,.15,.40),smoothstep(.4,1.,y));
  vec3 c=mix(ni,da,d);
  if(fine>.5){
    vec2 m=mat2(.82,.57,-.57,.82)*(p-vec2(.05,.72)); float b=exp(-m.y*m.y*26.), f=fbm(m*vec2(3.,7.)+3.);
    c+=(1.-d)*b*(vec3(.13,.12,.26)*f*1.5+vec3(.25,.12,.18)*pow(f,4.)*2.);
    c+=(1.-d*.96)*(stars(p,34.,.72)*.9+stars(p+3.,62.,.62)*(.35+b*.8))*vec3(1.,.95,.86)*smoothstep(.02,.25,y);
  }
  float sy=HZ-.10+.215*smoothstep(.3,1.,D); vec2 s=p-vec2(SX,sy); float r=length(s), up=smoothstep(.25,.7,D);
  c+=up*(vec3(1.,.55,.25)*exp(-r*7.5)*.75+vec3(1.,.35,.2)*exp(-r*2.6)*.25);
  float cl=fbm(vec2(p.x*1.7+T*.006,(p.y-HZ)*8.5-T*.004)+11.);
  float ca=smoothstep(.47,.78,cl)*smoothstep(.0,.07,y)*smoothstep(.72,.22,y);
  vec3 cn=vec3(.085,.08,.19), cd=mix(vec3(.55,.2,.38),vec3(1.,.70,.42),exp(-r*2.8)+.25*smoothstep(.78,.5,cl));
  vec3 lit=vec3(0.);
  for(int i=0;i<5;i++){float e=length(p-F[i].xy); lit+=C[i]*F[i].z*exp(-e*3.6); c+=C[i]*F[i].z*exp(-e*F[i].w)*.32;}
  c=mix(c,mix(cn,cd,d)+lit*.55,ca*.82);
  float disc=smoothstep(.0675,.0645,r)*up;
  c=mix(c,mix(vec3(2.1,1.05,.42),vec3(2.6,2.2,1.5),smoothstep(-.06,.05,s.y)),disc*(1.-ca*.3)*mix(.42,1.,fine));
  return c;
}
void main(){
  vec2 p=gl_FragCoord.xy/R.y; p.x-=.5*R.x/R.y; vec3 c; float d=smoothstep(.1,.8,D);
  if(p.y>HZ){
    c=sky(p,1.);
    float y=p.y-HZ, m1=.018+.055*fbm(vec2(p.x*3.1+5.,1.))*smoothstep(-.05,.45,abs(p.x-.1)+.12), m2=.004+.05*fbm(vec2(p.x*5.+40.,2.))*smoothstep(.12,.7,abs(p.x-.02));
    c=mix(c,mix(vec3(.075,.07,.20),mix(vec3(.72,.33,.42),vec3(.95,.5,.4),exp(-abs(p.x-SX)*5.)),d),smoothstep(.0015,-.0015,y-m1)*.85);
    c=mix(c,mix(vec3(.04,.04,.13),vec3(.40,.17,.33),d),smoothstep(.0012,-.0012,y-m2));
    c+=mix(vec3(.05,.05,.12),vec3(.40,.22,.16),d)*exp(-y*70.)*.6;
  }else{
    float k=(HZ-p.y)/HZ, z=1./(k*.96+.045);
    float w=n(vec2(p.x*z*2.6+T*.12,z*3.6+T*.55))+.5*n(vec2(p.x*z*6.-T*.2,z*8.+T*.8))+.25*n(vec2(p.x*z*15.,z*19.+T*1.3)); w=w/1.75-.5;
    vec2 q=vec2(p.x+w*.10*(.2+k),HZ+(HZ-p.y)*1.25+w*.16*(.12+k));
    c=sky(q,0.)*mix(.86,.42,k)+mix(vec3(.004,.008,.03),vec3(.05,.012,.05),d)*k;
    float g=pow(clamp(w+.5,0.,1.),5.)*7.;
    c+=smoothstep(.35,.95,D)*vec3(1.,.66,.36)*g*exp(-abs(p.x-SX+w*.05)/(.022+k*.11))*mix(1.,.55,k);
    for(int i=0;i<5;i++) c+=C[i]*F[i].z*g*.55*exp(-abs(p.x-F[i].x+w*.06)/(.035+k*.13))*smoothstep(1.2,.1,k);
    c+=mix(vec3(.05,.05,.12),vec3(.40,.22,.16),d)*exp(-(HZ-p.y)*90.)*.5;
  }
  vec2 v=gl_FragCoord.xy/R-.5; c*=1.-dot(v,v)*.45;
  c=c/(1.+max(vec3(0.),c-.75)*.55);
  gl_FragColor=vec4(c+(h(gl_FragCoord.xy+fract(T))-.5)/200.,1.);
}`;

  /* 불꽃 알갱이: 태어난 뒤의 위치를 시간으로 바로 계산하므로, 새로 터질 때만 자료를 보냄 */
  const PV = `
precision highp float;
attribute vec4 a,b,c; uniform float T,A,PX,M; varying vec4 V;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  float t=T-b.x-b.z, L=b.y, k=c.w, al=0., s=b.w; vec2 p=a.xy; vec3 col=c.rgb;
  if(t>0.&&t<L){
    float u=t/L, r=h(a.zw+c.rg+b.x);
    if(k<.5){ float e=1.9; p+=a.zw*(1.-exp(-e*t))/e; p.y-=.030*t*t; al=pow(1.-u,1.25)*(u>.55?.35+.65*step(.45,fract(sin(floor(T*22.)*7.+r*99.)*43.)):1.); col=mix(vec3(1.,.97,.88),col,smoothstep(0.,.22,u)); }
    else if(k<1.5){ float e=t/1.25; e=1.-pow(1.-min(e,1.),3.); vec2 d=a.zw-a.xy; p=mix(a.xy,a.zw,e)+vec2(-d.y,d.x)*sin(e*3.1416)*.35*(r-.3);
      float o=max(0.,t-(L-1.3)); p+=vec2(h(a.zw)-.5,h(a.wz+1.)-.62)*o*o*.32; p+=.0011*vec2(sin(T*3.+r*50.),cos(T*2.6+r*70.));
      al=min(1.,t*3.)*(1.-o/1.3)*(.62+.38*sin(T*7.+r*300.)); col=mix(vec3(1.,.96,.84),col,.35+.65*r); }
    else if(k<2.5){ p+=a.zw*(1.-pow(1.-min((T-b.x-b.z)/L,1.),2.2)); p.x+=(r-.5)*b.z*.03; p.y-=b.z*b.z*.12; al=.95; }
    else { float e=1.15; p+=a.zw*(1.-exp(-e*t))/e; p.y-=.052*t*t; al=pow(1.-u,.9)*(.55+.45*sin(T*19.+r*200.)); }
    al*=exp(-b.z*(k>1.5&&k<2.5?3.4:k>2.5?2.:5.)); if(k<1.5&&k>.5) al*=1.; s*=1.-b.z*.9;
  }
  if(M>.5){ float y0=p.y; al*=step(${HZ},p.y)*.34*smoothstep(1.15,.35,p.y); p.y=${HZ}-(p.y-${HZ})*.62; p.x+=sin(p.y*230.+T*3.)*.007+sin(p.y*90.-T*2.)*.005; s*=1.5; }
  gl_Position=al<.004?vec4(3.,3.,0.,1.):vec4(p.x/(A*.5),p.y*2.-1.,0.,1.);
  gl_PointSize=max(2.,s*PX); V=vec4(col,al);
}`;
  const PF = `precision mediump float; varying vec4 V; void main(){ vec2 d=gl_PointCoord-.5; float r=dot(d,d)*4.; float g=exp(-r*17.)*1.25+exp(-r*4.2)*.26*(1.-r); if(r>1.)discard; vec3 c=V.rgb*g*V.a+vec3(1.)*exp(-r*42.)*V.a*.55; gl_FragColor=vec4(c,min(1.,max(c.r,max(c.g,c.b)))); }`;

  const bg = gl(bgC, { antialias: false, alpha: false, powerPreference: 'high-performance' }, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', SKY);
  const fx = bg && gl(fxC, { antialias: false, alpha: true, premultipliedAlpha: true }, PV, PF);
  const ok = !!(bg && fx); if (!ok) document.body.classList.add('nogl');
  const N = 42000, S = 12; let head = 0, bu = {}, fu = {}, alive = 0;
  if (ok) {
    let g = bg.g; g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(g.getAttribLocation(bg.p, 'a'), 2, g.FLOAT, false, 0, 0);
    for (const n of ['R', 'T', 'D', 'F', 'C']) bu[n] = bg.u(n);
    g = fx.g; g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, N * S * 4, g.DYNAMIC_DRAW);
    ['a', 'b', 'c'].forEach((n, i) => { const l = g.getAttribLocation(fx.p, n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 4, g.FLOAT, false, S * 4, i * 16); });
    for (const n of ['T', 'A', 'PX', 'M']) fu[n] = fx.u(n);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.clearColor(0, 0, 0, 0);
  }
  function put(rows) {                         // rows: 숫자 12개씩
    if (!ok) return; for (let i = 4; i < rows.length; i += S) rows[i] -= T0;   // 알갱이 시계는 T0 기준
    const g = fx.g, n = rows.length / S; if (n > N) return; if (head + n > N) head = 0;
    g.bufferSubData(g.ARRAY_BUFFER, head * S * 4, new Float32Array(rows)); head += n;
    for (let i = 0; i < rows.length; i += S * 40) alive = Math.max(alive, rows[i + 4] + rows[i + 5] + 1);
  }

  /* ---------- 불꽃 종류 ---------- */
  const PAL = [[1, .72, .32], [1, .36, .34], [.45, .78, 1], [1, .5, .78], [.62, 1, .72], [.78, .6, 1], [1, .9, .66]];
  const pick = a => a[Math.random() * a.length | 0], rn = (a, b) => a + Math.random() * (b - a);
  let lights = [];
  const light = (x, y, c, i, t, w = 7) => { lights.push({ x, y, c, i, t, w }); if (lights.length > 24) lights.shift(); };
  function burst(x, y, t, size, type, col = pick(PAL)) {
    const o = [], c2 = pick(PAL), willow = type === 'willow', tr = willow ? 16 : 9, n = { willow: 85, ring: 64, heart: 72, peony: 120 }[type] || 110;
    for (let i = 0; i < n; i++) {
      let vx, vy, k = 1;
      if (type === 'heart') { const a = i / n * 6.283; vx = Math.pow(Math.sin(a), 3) * 1.05; vy = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 15; }
      else if (type === 'ring') { const a = i / n * 6.283; vx = Math.cos(a); vy = Math.sin(a) * .42 + Math.cos(a) * .22; if (i % 2) { vx *= .5; vy *= .5; } }
      else { const z = rn(-1, 1), a = rn(0, 6.283), r = Math.sqrt(1 - z * z); vx = r * Math.cos(a); vy = r * Math.sin(a); k = type === 'peony' && i % 3 === 0 ? .52 : rn(.9, 1.06); }
      const v = size * 1.25 * k * (willow ? 1.25 : 1.95), L = willow ? rn(2.6, 3.6) : rn(1.5, 2.3), c = willow ? [1, .74, .36] : k < .6 || (type === 'ring' && i % 2) ? c2 : col;
      for (let j = 0; j < tr; j++) o.push(x, y, vx * v, vy * v, t, L, j * (willow ? .036 : .019), (j ? 7.6 : 11.5) * (1 - j / tr * .35) * (willow ? .85 : 1), c[0], c[1], c[2], willow ? 3 : 0);
    }
    put(o); light(x, y, willow ? [1, .7, .35] : col, willow ? 1.5 : 1.05, t);
  }
  function rocket(x0, x, y, t, d, size = 5.5) {
    const o = []; for (let j = 0; j < 46; j++) o.push(x0, HZ + .01, x - x0, y - HZ - .01, t, d, j * .011, size * (j ? .8 : 1.7), 1, .8, .5, 2);
    put(o);
  }
  function shell(x, y, t, size, type, col) { rocket(x + rn(-.05, .05), x, y, t - .95, .95); burst(x, y, t, size, type, col); boomAt(t, size, x / A, type === 'willow'); }

  /* 글자를 알갱이로: 글자 그림에서 점을 골라 그 자리로 모음 */
  function words(text, cy, maxW, maxH, t, hold, from, count, col) {
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), F = s => `700 ${s}px "Gowun Batang","Noto Sans KR",serif`;
    g.font = F(100); const wide = g.measureText(text).width / 100, em = Math.min(maxW / wide, maxH), sc = 150;
    c.width = Math.ceil(wide * sc) + 20; c.height = sc * 1.4; g.font = F(sc); g.textBaseline = 'middle'; g.fillText(text, 10, c.height / 2);
    const d = g.getImageData(0, 0, c.width, c.height).data, pts = [], st = 3;
    for (let y = 0; y < c.height; y += st) for (let x = 0; x < c.width; x += st) if (d[(y * c.width + x) * 4 + 3] > 120) pts.push(x + rn(-1, 1), y + rn(-1, 1));
    const m = pts.length / 2, n = Math.min(count, m * 2), o = [];
    for (let i = 0; i < n; i++) {
      const j = Math.floor((i + Math.random()) / n * m) % m, X = (pts[j * 2] - c.width / 2) / sc * em, Y = cy - (pts[j * 2 + 1] - c.height / 2) / sc * em, f = from[i % from.length], a = rn(0, 6.283), r = Math.sqrt(Math.random()) * .13;
      o.push(f[0] + Math.cos(a) * r, f[1] + Math.sin(a) * r, X, Y, t + rn(0, .35), hold, 0, rn(5, 8.6) * Math.min(1, .6 + em * 3), ...(i % 5 ? col : [1, .97, .9]), 1);
    }
    put(o);
  }

  /* ---------- 땅과 소나무 ---------- */
  let seed = 1; const sr = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const land = [document.createElement('canvas'), document.createElement('canvas')];
  function drawLand(c, day) {
    c.width = clC.width; c.height = clC.height; const g = c.getContext('2d'), h = c.height, w = c.width, X0 = w / 2 - Math.min(A, .95) / 2 * h; seed = 77;
    g.setTransform(h, 0, 0, -h, X0, h);        // 왼쪽 아래가 (0,0), 위가 +
    const dark = day ? '#1D0B22' : '#050614', mid = day ? '#4A1B34' : '#0A0C24', rim = day ? '#FF9C62' : '#2B2F66', left = -X0 / h - .02;
    const sc = Math.min(1, A / .46); g.scale(sc, sc); const L = left / sc;
    // 땅
    // 땅은 화면 오른쪽 끝까지 이어짐: 양 앞에 바다나 낭떠러지가 오지 않게
    const E = edge / sc, top = u => GR + .004 * Math.sin(u * 9 + 1) + .003 * Math.sin(u * 23);
    const cliff = new Path2D(); cliff.moveTo(L, -.01); let x = L;
    for (; x < E; x += .006) cliff.lineTo(x, top(x) + (sr() - .5) * .003); cliff.lineTo(E, -.01); cliff.closePath();
    const cg = g.createLinearGradient(0, GR + .01, .02, -.01); cg.addColorStop(0, day ? '#7A3440' : '#141634'); cg.addColorStop(.35, mid); cg.addColorStop(1, dark); g.fillStyle = cg; g.fill(cliff);
    g.lineCap = 'round';
    // 풀
    for (let i = 0, m = (E - L) * 620; i < m; i++) { const a = rnd2(L, E + .02), y = top(a) - .003, l = .003 + Math.pow(sr(), 2) * .011; g.strokeStyle = i % 4 ? dark : rim; g.globalAlpha = i % 4 ? 1 : .55; g.lineWidth = .0011; g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo(a + .002, y + l * .6, a + (sr() - .35) * .010, y + l); g.stroke(); } g.globalAlpha = 1;
    // 소나무: 휘어진 줄기, 가지, 바늘잎 뭉치
    const limb = (p, w0, w1) => { const n = 26; for (const [col, off] of [[dark, 0], [rim, .30]]) { g.fillStyle = g.strokeStyle = col; g.globalAlpha = off ? (day ? .45 : .22) : 1; for (let i = 0; i < n; i++) { const b = u => { const v = 1 - u; return [0, 1].map(k => v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]); }, q0 = b(i / n), q1 = b((i + 1) / n), wd = w0 + (w1 - w0) * i / n; g.lineWidth = off ? wd * .16 : wd; g.beginPath(); g.moveTo(q0[0] + wd * off, q0[1]); g.lineTo(q1[0] + wd * off, q1[1]); g.stroke(); } } g.globalAlpha = 1; };
    limb([[.030, .160], [.060, .235], [-.010, .285], [.045, .360]], .021, .011);
    limb([[.045, .358], [.070, .395], [.060, .420], [.085, .440]], .011, .004);
    limb([[.028, .262], [.070, .280], [.110, .278], [.160, .300]], .009, .003);
    limb([[.030, .320], [.000, .345], [-.030, .345], [-.060, .365]], .008, .003);
    limb([[.050, .365], [.095, .365], [.120, .372], [.150, .385]], .007, .002);
    const tuft = (cx, cy, rx, ry) => { for (let i = 0; i < 230; i++) { const a = sr() * 6.283, r = Math.sqrt(sr()), px = cx + Math.cos(a) * r * rx, py = cy + Math.abs(Math.sin(a)) * r * ry - ry * .15, lit = (px - cx) / rx * .6 + (py - cy) / ry * .5; for (let j = 0; j < 4; j++) { const b = 1.57 + (px - cx) / rx * .9 * -1 + (sr() - .5) * 1.9, l = .008 + sr() * .009; g.strokeStyle = lit > .45 && sr() > .45 ? rim : sr() > .7 ? mid : dark; g.globalAlpha = g.strokeStyle === rim ? .8 : 1; g.lineWidth = .0011; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l); g.stroke(); } } g.globalAlpha = 1; };
    [[-.055, .366, .050, .020], [.000, .352, .040, .017], [.160, .300, .046, .018], [.110, .287, .034, .014], [.150, .388, .044, .018], [.095, .378, .040, .018], [.040, .412, .048, .020], [.090, .442, .050, .022], [.020, .384, .034, .015]].forEach(a => tuft(...a));
  }
  const rnd2 = (a, b) => a + sr() * (b - a);
  function paintLand(d) { const g = clC.getContext('2d'); g.clearRect(0, 0, clC.width, clC.height); g.globalAlpha = 1; g.drawImage(land[0], 0, 0); if (d > 0) { g.globalAlpha = d; g.drawImage(land[1], 0, 0); } }

  /* ---------- 소리: 불꽃과 짧은 오르골 곡 (직접 지은 것) ---------- */
  let ac, out, wet, mute = false, noise;
  function audio() {
    if (ac) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = mute ? 0 : .8; const lim = ac.createDynamicsCompressor(); out.connect(lim); lim.connect(ac.destination);
    const n = ac.sampleRate, ir = ac.createBuffer(2, n * 2.8, n); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.8); }
    const cv = ac.createConvolver(); cv.buffer = ir; wet = ac.createGain(); wet.gain.value = .32; wet.connect(cv); cv.connect(out);
    noise = ac.createBuffer(1, n * 2, n); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const when = t => ac.currentTime + Math.max(0, t - now());
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  function hiss(t, f0, f1, dur, vol, type, pan = 0) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.Q.value = type === 'bandpass' ? 5 : .5; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); env(g, t, .02, vol, dur); s.connect(f); f.connect(g); let e = g; if (ac.createStereoPanner) { e = ac.createStereoPanner(); e.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(e); } e.connect(out); e.connect(wet); s.start(t, Math.random()); s.stop(t + dur + .2); }
  function boomAt(time, size, pan, long) {
    if (!ac) return; const t = when(time) + .06, v = Math.min(.5, size * 1.5);
    hiss(when(time - .95), 500, 2100, .85, .018, 'bandpass', pan * 1.4);
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(34, t + .45); env(g, t, .005, v, .7); o.connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + 1);
    hiss(t, 1400, 120, .8, v * .5, 'lowpass', pan * 1.4);
    for (let i = 0; i < (long ? 26 : 9); i++) hiss(t + .5 + Math.random() * (long ? 2 : .9), 5200, 3200, .03, .018 + Math.random() * .02, 'bandpass', pan * 1.4 + rn(-.4, .4));
  }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function bell(t, m, v) { [[1, 1, 2.6], [2, .35, 1.5], [4.07, .16, .5]].forEach(([k, a, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz(m) * k; env(g, t, .004, v * a, d); o.connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + d + .1); }); }
  function pad(t, ms, d) { ms.forEach((m, i) => [-4, 4].forEach(c => { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz(m); o.detune.value = c; f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.028, t + 1.2); g.gain.linearRampToValueAtTime(.0001, t + d + 1.4); o.connect(f); f.connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + d + 1.6); })); }
  function music(t0) {
    if (!ac) return; const b = .46, t = when(t0);
    [[50, 57, 62, 66], [47, 54, 59, 66], [43, 55, 59, 62], [45, 52, 57, 64], [50, 57, 62, 66], [42, 54, 57, 61], [43, 55, 59, 62], [45, 57, 61, 64], [43, 55, 59, 66], [45, 57, 61, 64], [50, 57, 62, 66]].forEach((c, i) => pad(t + i * 4 * b, c, 4 * b + (i === 10 ? 3 : 0)));
    const M = '78:1 81:1 86:2 85:1 83:1 78:2 79:1 83:1 86:2 85:1.5 83:.5 81:2 78:1 81:1 86:1 90:1 88:1 85:1 81:2 83:1 86:1 91:1 90:1 88:3 85:1 91:1 90:1 86:2 88:1 90:1 85:2 86:4';
    let p = 0; M.split(' ').forEach(s => { const [m, d] = s.split(':').map(Number); bell(t + p * b, m, .085); if (d >= 2) bell(t + (p + d - .5) * b, m - 12, .035); p += d; });
    for (let i = 0; i < 40; i++) bell(t + (i + .5) * b, [62, 69, 74, 69][i % 4] + [0, -3, -7, -5, 0, -1, -7, -5, -7, -5][i / 4 | 0], .022);
  }

  /* ---------- 진행 ---------- */
  let mode = 'night', t1 = 0, raf = 0, dawn = 0, landD = -1, slow = 0, frames = 0, lastT = 0, vis = true, auto = 0;
  const ease = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const FA = new Float32Array(20), CA = new Float32Array(15);
  function frame() {
    raf = 0; const t = now(), e = t - t1;
    dawn = mode === 'night' ? 0 : mode === 'day' ? 1 : ease(5.6, 16.5, e);
    const ld = Math.round(ease(.25, .85, dawn) * 40) / 40; if (ld !== landD) paintLand(landD = ld);
    if (ok) {
      const L = lights.filter(l => t >= l.t && t < l.t + 3).map(l => [l, l.i * Math.exp(-(t - l.t) * 1.9) * Math.min(1, (t - l.t) * 14 + .2)]).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const starOn = mode === 'night' ? 1 : mode === 'play' ? Math.max(0, 1 - e * 2.5) : 0; if (starOn) L.splice(4, 1), L.unshift([{ x: 0, y: starY(), c: [1, .72, .36], w: 5.5 }, starOn * (.95 + .10 * Math.sin((t - T0) * 1.7))]);
      FA.fill(0); CA.fill(0); L.forEach(([l, i], k) => { FA.set([l.x, l.y, i * (1 - dawn * .55), l.w], k * 4); CA.set(l.c, k * 3); });
      let g = bg.g; g.uniform2f(bu.R, bgC.width, bgC.height); g.uniform1f(bu.T, t - T0 + 40); g.uniform1f(bu.D, dawn); g.uniform4fv(bu.F, FA); g.uniform3fv(bu.C, CA); g.drawArrays(g.TRIANGLES, 0, 3);
      g = fx.g; g.clear(g.COLOR_BUFFER_BIT);
      if (t - T0 < alive) { g.uniform1f(fu.T, t - T0); g.uniform1f(fu.A, A); g.uniform1f(fu.PX, fxC.height / 900 * (A < .8 ? 1.25 : 1.45)); for (const m of [1, 0]) { g.uniform1f(fu.M, m); g.drawArrays(g.POINTS, 0, N); } }
      // 느린 기기에서는 배경 해상도를 낮춤
      const dt = t - lastT; lastT = t; if (dt < .3 && ++frames > 20) { slow = slow * .92 + dt * .08; if (slow > .027 && q > .32) { q *= .8; slow = .016; frames = 0; fitBg(); } }
    }
    if (mode === 'play' && auto && t > auto) { auto = e < 34 ? t + rn(2.2, 4) : 0; if (!document.hidden && vis) shell((e | 0) % 2 ? rn(.18, .42) * A : -rn(.12, .42) * A, rn(.62, .9), t + 1, rn(.07, .11), pick(['peony', 'ring', 'chrys'])); }
    if (!still && vis && ok && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const starY = () => { const r = $('star').getBoundingClientRect(), b = box.getBoundingClientRect(); return r.height ? 1 - (r.top + r.height / 2 - b.top) / b.height : .58; };
  const fitBg = () => { bgC.width = Math.max(2, W * q * Math.min(dpr, 1.5) | 0); bgC.height = Math.max(2, H * q * Math.min(dpr, 1.5) | 0); if (ok) bg.g.viewport(0, 0, bgC.width, bgC.height); };
  function fit() {
    const w = box.clientWidth, h = box.clientHeight; if (w === W && h === H) return; W = w; H = h; A = W / H; dpr = Math.min(devicePixelRatio || 1, 2);
    fitBg(); fxC.width = clC.width = W * dpr; fxC.height = clC.height = H * dpr; if (ok) fx.g.viewport(0, 0, fxC.width, fxC.height);
    edge = (W / 2 + Math.min(A, .95) / 2 * H) / H + .03;
    box.style.setProperty('--ground', GR * Math.min(1, A / .46) * H + 'px');
    drawLand(land[0], false); drawLand(land[1], true); landD = -1; wake();
  }
  new ResizeObserver(fit).observe(box);
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) wake(); }).observe(box);
  document.addEventListener('visibilitychange', () => { if (document.hidden) ac?.suspend(); else { ac?.resume(); wake(); } });
  [bgC, fxC].forEach(c => c.addEventListener('webglcontextlost', () => document.body.classList.add('nogl')));


  function reset() { auto = 0; lights = []; if (ok) { fx.g.bufferSubData(fx.g.ARRAY_BUFFER, 0, new Float32Array(N * S)); head = 0; alive = 0; } if (ac) { ac.close(); ac = null; } }
  return {
    night() { reset(); mode = 'night'; fit(); wake(); },
    day() { reset(); mode = 'day'; wake(); },
    launch(x, y) { const b = box.getBoundingClientRect(), Y = 1 - (y - b.top) / b.height; shell((x - b.left - b.width / 2) / b.height, Math.max(.45, Y), now() + .95, rn(.08, .13), pick(['peony', 'willow', 'heart', 'ring', 'chrys'])); wake(); },
    sound() { mute = !mute; if (ac) out.gain.setTargetAtTime(mute ? 0 : .8, ac.currentTime, .05); return !mute; },
    play(name) {
      reset(); mode = 'play'; const t = t1 = now(); audio(); ac?.resume(); const sy = starY(), w = Math.min(A, 1.5), nm = Math.min(A * .86, .95);
      // 별이 떠올라 크게 터지고, 그 불꽃이 이름을 그림
      const o = []; for (let j = 0; j < 80; j++) o.push(0, sy, 0, .80 - sy, t + .25, .85, j * .010, j ? 7 : 13, 1, .84, .5, 2); put(o);
      burst(0, .80, t + 1.1, .19, 'willow'); burst(0, .80, t + 1.12, .13, 'peony', [1, .5, .4]); boomAt(t + 1.1, .3, 0, true);
      words(name, .70, nm, .17, t + 1.75, 4.6, [[0, .8], [-.1, .74], [.1, .74]], 2600, [1, .80, .46]);
      shell(-w * .30, .86, t + 3.4, .065, 'ring'); shell(w * .30, .88, t + 4.1, .065, 'chrys');
      // 양쪽에서 터진 불꽃이 2027로
      shell(-w * .27, .66, t + 5.9, .13, 'peony', [1, .38, .36]); shell(w * .27, .68, t + 6.1, .13, 'peony', [1, .74, .34]);
      words('2027', yearY(), Math.min(A * .80, .80), .40, t + 6.4, 4.1, [[-w * .27, .66], [w * .27, .68]], 3200, [1, .74, .36]);
      [[-.34, .60, .09, 'chrys', 8.3], [.36, .56, .09, 'ring', 8.9], [-.30, .84, .10, 'willow', 9.7], [.34, .86, .11, 'willow', 10.5], [-.38, .62, .09, 'heart', 11.6], [.36, .60, .10, 'peony', 12.3], [-.30, .90, .09, 'peony', 13.1], [.22, .92, .09, 'chrys', 13.6], [-.37, .74, .13, 'willow', 14.6], [.38, .76, .13, 'willow', 14.9]].forEach(([x, y, s, k, d]) => shell(x * w, y, t + d, s, k));
      music(t + 1.9); auto = t + 17.5; wake();
    }
  };
  function yearY() { const e = document.querySelector('.year').getBoundingClientRect(), b = box.getBoundingClientRect(); return e.height ? 1 - (e.top + e.height / 2 - b.top) / b.height : .76; }
})();
