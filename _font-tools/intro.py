import html

def build_intro(box_svg, cell, comp_initial, comp_final, comp_medial, pages, TIER1):
    # 섹션별 칸 수·원고 페이지 범위
    def rng(pred):
        ps = [i for i, p in enumerate(pages, 1) if any(c['type'] == 'cell' and pred(c) for c in p['items'])]
        n = sum(1 for p in pages for c in p['items'] if c['type'] == 'cell' and pred(c))
        return n, (f'{ps[0]}' if ps[0] == ps[-1] else f'{ps[0]}~{ps[-1]}')
    rows = [
        ('0', '시험지', lambda c: c['kind'] == 'test', '<b>맨 먼저</b> — 써서 사진 보내기'),
        ('1', '영문 · 숫자 · 기호', lambda c: c['kind'] == 'latin', '필수'),
        ('2', '낱자모 (ㅋ ㅠ …)', lambda c: c['kind'] == 'compat', '필수'),
        ('3', '조합 부품 · 첫소리', lambda c: c['kind'] == 'cho', '필수'),
        ('4', '조합 부품 · 가운데소리 · 받침', lambda c: c['kind'] in ('jung', 'jong'), '필수'),
        ('5-1', '자주 쓰는 글자 1~1,000', lambda c: c['kind'] == 'syl' and c['idx'] <= TIER1, '필수'),
        ('5-2', '자주 쓰는 글자 1,001~2,350', lambda c: c['kind'] == 'syl' and c['idx'] > TIER1, '여유 되면'),
        ('6', '다시 쓰기 칸', lambda c: c['kind'] == 'redo', '틀렸을 때만'),
    ]
    tr = []
    req = 0
    for no, name, pred, note in rows:
        n, pr = rng(pred)
        if note == '필수': req += n
        tr.append(f'<tr><td>{no}</td><td>{name}</td><td class="r">{n:,}</td><td class="r">{pr}</td><td>{note}</td></tr>')

    def ex(c, overlay):
        svg = box_svg(c).replace('</svg>', overlay + '</svg>')
        return svg

    T = lambda x, y, s, t, fs='Noto Sans CJK KR': f'<text x="{x}" y="{y}" font-size="{s}" text-anchor="middle" font-family="{fs}" fill="#111">{t}</text>'
    e1 = ex(cell('syl', '가'), T(500, 820, 780, '가'))
    e2 = ex(cell('latin', 'g', box='en'), T(500, 780, 700, 'g'))
    e3 = ex(comp_initial('ㄱ', 'A', 0), T(335, 760, 560, 'ㄱ'))
    e4 = ex(comp_final('ㄴ', 'A'), T(500, 920, 420, 'ㄴ'))
    e5 = ex(comp_medial('ㅗ', 0), T(500, 800, 600, 'ㅗ'))
    exs = ''.join(f'<figure>{s}<figcaption>{c}</figcaption></figure>' for s, c in [
        (e1, '보통 칸<br>점선 네모에 꽉 차게'), (e2, '영문 칸<br>파란 실선 위에'),
        (e3, '첫소리 부품 (ㄱ → 가)<br>분홍 자리에 ㄱ만'), (e5, '모음 부품 (ㅗ → 오)<br>분홍 자리에 ㅗ만'),
        (e4, '받침 부품 (ㄴ → 안)<br>아래 분홍 자리에 ㄴ만')])

    css = """
    <style>
    .intro{padding:16mm 16mm 0;font-size:9.6pt;line-height:1.55}
    .intro h1{font-size:20pt;letter-spacing:-0.5pt;margin-bottom:1mm}
    .intro .lead{color:#444;margin-bottom:5mm}
    .intro h2{font-size:11pt;margin:5mm 0 1.6mm;padding-top:1.6mm;border-top:0.3mm solid #333}
    .intro table{border-collapse:collapse;width:100%;font-size:9pt}
    .intro td,.intro th{border-bottom:0.2mm solid #ddd;padding:1.1mm 1.5mm;text-align:left}
    .intro th{font-weight:700;color:#555;font-size:8pt}
    .intro td.r,.intro th.r{text-align:right}
    .intro ul{padding-left:5mm}
    .intro li{margin:0.6mm 0}
    .intro .ex{display:flex;gap:6mm;margin-top:2mm}
    .intro figure{width:30mm;text-align:center}
    .intro figure svg{width:22mm;height:22mm;margin:0 auto}
    .intro figcaption{font-size:7.6pt;color:#555;line-height:1.35;margin-top:1mm}
    .intro .two{display:grid;grid-template-columns:1fr 1fr;gap:8mm}
    .intro .note{background:#f5f5f2;padding:2.5mm 3.5mm;border-radius:2mm;font-size:9pt}
    </style>"""
    body = f"""
    <section class="page intro">
    <h1>조성폰트 손글씨 원고 — 쓰는 법</h1>
    <p class="lead">이 원고를 쓰면 <b>한글 11,172자 전부 + 영문·숫자·기호</b>가 들어간 조성폰트가 만들어집니다.
    5번에 직접 쓴 글자는 그 모양 그대로 들어가고, 쓰지 않은 글자는 3·4번 부품을 맞춰 만듭니다.
    그래서 <b>5번을 많이 쓸수록 진짜 내 글씨</b>에 가까워집니다.</p>

    <table><tr><th>번호</th><th>내용</th><th class="r">칸 수</th><th class="r">원고 쪽</th><th></th></tr>{''.join(tr)}</table>
    <p style="font-size:8.4pt;color:#666;margin-top:1.4mm">필수만 {req:,}칸 — 한 칸 7~8초 잡으면 2시간 반~3시간. 끊어서 써도 됩니다. 쪽 번호는 각 장 오른쪽 위 숫자.</p>

    <h2>준비 · 인쇄</h2>
    <ul>
    <li><b>펜은 처음부터 끝까지 한 자루.</b> 펜 굵기가 곧 폰트 굵기입니다. 검정 사인펜·플러스펜(0.8~1mm)을 권합니다. 0.3~0.5mm 볼펜은 폰트가 아주 가늘어져요.</li>
    <li>A4 <b>실제 크기(100%)</b>로, '용지에 맞춤'은 끄고, <b>한 면만</b> 인쇄. 컬러가 좋지만 흑백도 됩니다.</li>
    </ul>

    <h2>쓰는 법</h2>
    <div class="ex">{exs}</div>
    <ul style="margin-top:2mm">
    <li><b>평소 글씨 그대로.</b> 예쁘게 쓰려고 애쓰기보다 크기와 굵기를 고르게 하는 게 더 중요합니다.</li>
    <li>하늘색 선·자모는 스캔 뒤 지워집니다. 신경 쓰지 말고 그 위에 써도 됩니다.</li>
    <li>부품 칸: 칸 위 작은 글씨(예: <b style="color:#d0284b">ㄱ</b> 가)는 '가를 쓸 때의 ㄱ'이라는 뜻. 그 글자를 쓰는 것처럼 크기·위치를 맞춰 <b>빨간 자모만</b> 쓰세요.</li>
    <li>틀리면 지우지 말고 칸에 크게 X → 맨 뒤 '다시 쓰기' 칸 위에 글자를 적고 다시 쓰기. 수정테이프도 괜찮습니다.</li>
    <li>네 귀퉁이 검은 네모와 위쪽 작은 네모 줄(쪽 번호)은 가리거나 접지 마세요.</li>
    </ul>

    <h2>스캔 · 보내기</h2>
    <div class="two"><ul>
    <li>스캐너 300dpi 이상(600dpi면 더 좋음), 또는 폰 스캔 앱(아이폰 메모 '문서 스캔', vFlat 등).</li>
    <li>그림자 없이, 위에서 반듯하게. 네 귀퉁이 검은 네모가 다 나오게.</li>
    </ul><div class="note"><b>시험지(원고 1쪽)부터</b> 써서 보내 주세요. 펜 굵기·크기·스캔이 괜찮은지 확인한 뒤 나머지를 쓰면 다시 쓸 일이 없습니다.</div></div>
    </section>"""
    return css + body
