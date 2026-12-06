# 조성폰트 손글씨 원고 생성기
# - 모든 칸 위치를 layout.json에 저장 (스캔 후 자동 잘라내기용)
# - 좌표: mm, 페이지 왼쪽 위 기준
import json, html, unicodedata

ORDER = json.load(open('order.json', encoding='utf-8'))
TIER1 = 1000

PAGE_W, PAGE_H = 210, 297
FID = 6                       # 귀퉁이 검은 네모 크기
FID_POS = [(6, 6), (198, 6), (6, 285), (198, 285)]
GRID_L, GRID_R = 12, 198
GRID_T, GRID_B = 24, 284
COLS = 9
PITCH_X = (GRID_R - GRID_L) / COLS
BOX = 17.0
LABEL_H = 4.6
ROW_H = LABEL_H + BOX + 1.6
HEAD_H = 10.5

GUIDE = '#9ccbe8'      # 하늘색: 스캔 후 지워지는 안내선
PARTNER = '#8cc0e4'    # 하늘색 자리 안내 자모
TARGET = '#f2a0b2'     # 분홍 점선: 써야 할 자리

# ---------- 한글 자모 ----------
CHO = list('ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ')
JUNG = list('ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ')
JONG = list(' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ')

def syl(c, v, t=' '):
    return chr(0xAC00 + (CHO.index(c) * 21 + JUNG.index(v)) * 28 + JONG.index(t))

VCLASS = {'A': 'ㅏㅑㅓㅕㅣ', 'AE': 'ㅐㅒㅔㅖ', 'O': 'ㅗㅛㅡ', 'U': 'ㅜㅠ', 'OA': 'ㅘㅙㅚㅢ', 'UO': 'ㅝㅞㅟ'}
VREP = {'A': 'ㅏ', 'AE': 'ㅐ', 'O': 'ㅗ', 'U': 'ㅜ', 'OA': 'ㅘ', 'UO': 'ㅝ'}
VNAME = {'A': 'ㅏ·ㅑ·ㅓ·ㅕ·ㅣ', 'AE': 'ㅐ·ㅒ·ㅔ·ㅖ', 'O': 'ㅗ·ㅛ·ㅡ', 'U': 'ㅜ·ㅠ',
         'OA': 'ㅘ·ㅙ·ㅚ·ㅢ', 'UO': 'ㅝ·ㅞ·ㅟ'}
def vclass(v):
    return next(k for k, s in VCLASS.items() if v in s)

# 칸 안 좌표 (0~1000, 아래→위). (클래스, 받침유무) → 초성 자리, 모음 선, 모음 자리, 받침 자리
L = {}
L[('A', 0)] = dict(I=(90, 300, 580, 860), V=[(700, 110, 700, 900), (700, 500, 860, 500)],
                   Z=[(620, 80), (940, 80), (940, 930), (620, 930)])
L[('AE', 0)] = dict(I=(70, 300, 470, 860), V=[(600, 130, 600, 880), (820, 110, 820, 900), (600, 500, 820, 500)],
                    Z=[(540, 80), (940, 80), (940, 930), (540, 930)])
L[('O', 0)] = dict(I=(220, 470, 780, 900), V=[(90, 290, 910, 290), (500, 290, 500, 440)],
                   Z=[(60, 200), (940, 200), (940, 470), (60, 470)])
L[('U', 0)] = dict(I=(220, 560, 780, 920), V=[(90, 500, 910, 500), (500, 500, 500, 120)],
                   Z=[(60, 80), (940, 80), (940, 540), (60, 540)])
L[('OA', 0)] = dict(I=(80, 500, 520, 900), V=[(60, 340, 600, 340), (320, 340, 320, 470), (760, 90, 760, 930), (760, 520, 900, 520)],
                    Z=[(40, 200), (640, 200), (640, 80), (960, 80), (960, 950), (640, 950), (640, 480), (40, 480)])
L[('UO', 0)] = dict(I=(80, 580, 520, 920), V=[(60, 520, 620, 520), (330, 520, 330, 220), (640, 560, 760, 560), (760, 90, 760, 930)],
                    Z=[(40, 180), (620, 180), (620, 80), (960, 80), (960, 950), (620, 950), (620, 570), (40, 570)])
F = (170, 70, 830, 400)
L[('A', 1)] = dict(I=(90, 520, 560, 900), V=[(700, 460, 700, 930), (700, 690, 850, 690)],
                   Z=[(620, 430), (940, 430), (940, 960), (620, 960)], F=F)
L[('AE', 1)] = dict(I=(70, 520, 460, 900), V=[(600, 470, 600, 910), (820, 450, 820, 930), (600, 690, 820, 690)],
                    Z=[(540, 430), (940, 430), (940, 960), (540, 960)], F=F)
L[('O', 1)] = dict(I=(240, 640, 760, 930), V=[(100, 480, 900, 480), (500, 480, 500, 600)],
                   Z=[(60, 430), (940, 430), (940, 630), (60, 630)], F=(200, 60, 800, 400))
L[('U', 1)] = dict(I=(240, 700, 760, 940), V=[(100, 640, 900, 640), (500, 640, 500, 460)],
                   Z=[(60, 430), (940, 430), (940, 680), (60, 680)], F=(200, 60, 800, 400))
L[('OA', 1)] = dict(I=(80, 650, 520, 930), V=[(60, 520, 600, 520), (320, 520, 320, 620), (760, 440, 760, 940), (760, 690, 890, 690)],
                    Z=[(40, 460), (640, 460), (640, 420), (960, 420), (960, 960), (640, 960), (640, 640), (40, 640)], F=(170, 60, 830, 390))
L[('UO', 1)] = dict(I=(80, 690, 520, 940), V=[(60, 640, 600, 640), (330, 640, 330, 470), (640, 690, 760, 690), (760, 430, 760, 940)],
                    Z=[(40, 440), (620, 440), (620, 420), (960, 420), (960, 960), (620, 960), (620, 680), (40, 680)], F=(170, 60, 830, 390))

def sy(y): return 1000 - y

def svg_rect(z, color, dash=True, w=14):
    x0, y0, x1, y1 = z
    d = f'stroke-dasharray="40 30"' if dash else ''
    return f'<rect x="{x0}" y="{sy(y1)}" width="{x1-x0}" height="{y1-y0}" rx="30" fill="none" stroke="{color}" stroke-width="{w}" {d}/>'

def svg_poly(pts, color):
    p = ' '.join(f'{x},{sy(y)}' for x, y in pts)
    return f'<polygon points="{p}" fill="none" stroke="{color}" stroke-width="14" stroke-dasharray="40 30" stroke-linejoin="round"/>'

def svg_lines(lines, color):
    return ''.join(f'<line x1="{a}" y1="{sy(b)}" x2="{c}" y2="{sy(d)}" stroke="{color}" stroke-width="34" stroke-linecap="round"/>'
                   for a, b, c, d in lines)

def svg_circle(z, color):
    x0, y0, x1, y1 = z
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    rx, ry = (x1 - x0) * 0.30, (y1 - y0) * 0.32
    return f'<ellipse cx="{cx}" cy="{sy(cy)}" rx="{rx}" ry="{ry}" fill="none" stroke="{color}" stroke-width="34"/>'

# ---------- 칸 정의 ----------
def cell(kind, char, label=None, sub=None, svg='', box='ko'):
    return dict(kind=kind, char=char, label=label if label is not None else char, sub=sub, svg=svg, box=box)

def comp_initial(c, cls, b):
    lay = L[(cls, b)]
    s = svg_lines(lay['V'], PARTNER) + svg_rect(lay['I'], TARGET)
    if b: s += svg_circle(lay['F'], PARTNER)
    ex = syl(c, VREP[cls], 'ㅇ' if b else ' ')
    return cell('cho', c, sub=ex, svg=s)

def comp_medial(v, b):
    cls = vclass(v); lay = L[(cls, b)]
    s = svg_circle(lay['I'], PARTNER) + svg_poly(lay['Z'], TARGET)
    if b: s += svg_circle(lay['F'], PARTNER)
    ex = syl('ㅇ', v, 'ㅇ' if b else ' ')
    return cell('jung', v, sub=ex, svg=s)

def comp_final(t, cls):
    lay = L[(cls, 1)]
    s = svg_circle(lay['I'], PARTNER) + svg_lines(lay['V'], PARTNER) + svg_rect(lay['F'], TARGET)
    ex = syl('ㅇ', VREP[cls], t)
    return cell('jong', t, sub=ex, svg=s)

LATIN = [chr(c) for c in range(ord('A'), ord('Z') + 1)] + [chr(c) for c in range(ord('a'), ord('z') + 1)] + list('0123456789')
PUNCT = list('.,!?\'"()-~:;/@#$%&*+=<>[]{}_\\|^`')
EXTRA = list('₩·…‘’“”※°←→↑↓○●×♡♥★☆「」『』《》')
COMPAT = list('ㄱㄲㄳㄴㄵㄶㄷㄸㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅃㅄㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ') + JUNG

# ---------- 원고 흐름 ----------
flow = []   # ('page', title) / ('head', text, note) / cell / ('break',)
def page(title): flow.append(('page', title))
def head(t, n=''): flow.append(('head', t, n))

TEST = [cell('test', c) for c in '조성폰트한글쓰기의를꽃밟넓'] + \
       [cell('test', c, box='en') for c in 'ABgyQ12?!,.'] + [cell('test', c, sub='낱자') for c in 'ㅋㅠ']
page('0. 시험지')
head('0. 시험지 — 이 페이지만 먼저 써서 사진 보내 주세요',
     '펜 굵기·글씨 크기·스캔 상태를 먼저 확인합니다. 괜찮으면 여기 쓴 글자도 그대로 폰트에 씁니다.')
flow.extend(TEST)

page('1. 영문·숫자·기호')
head('1-1. 영문 대문자 · 소문자 · 숫자', '파란 실선(기준선) 위에 앉히세요. 소문자 몸통은 점선(x높이)까지, 대문자·숫자는 위 점선까지. g·j·p·q·y 꼬리는 기준선 아래로.')
flow.extend(cell('latin', c, box='en') for c in LATIN)
head('1-2. 문장부호 · 기호', '마침표·쉼표는 기준선에, 따옴표는 위쪽에. 평소 쓰는 위치 그대로.')
flow.extend(cell('latin', c, box='en') for c in PUNCT + EXTRA)

page('2. 낱자모')
head('2. 낱자모 (ㅋㅋ, ㅠㅠ처럼 자음·모음만 쓸 때)', '점선 네모 안에 글자 하나 크기로 쓰세요.')
flow.extend(cell('compat', c) for c in COMPAT)

page('3. 조합 부품 — 첫소리')
CLS_ORDER = ['A', 'AE', 'O', 'U', 'OA', 'UO']
n = 1
for b in (0, 1):
    for cls in CLS_ORDER:
        exs = ' '.join(syl('ㄱ', v, 'ㅇ' if b else ' ') for v in VCLASS[cls])
        head(f'3-{n}. 첫소리 · 모음 {VNAME[cls]} · 받침 {"있음" if b else "없음"}  ({exs} …)',
             '하늘색은 자리 안내입니다(쓰지 마세요). 분홍 점선 자리에 빨간 자음만 쓰세요.')
        flow.extend(comp_initial(c, cls, b) for c in CHO)
        n += 1
page('4. 조합 부품 — 가운데소리·끝소리')
head('4-1. 가운데소리(모음) · 받침 없음  (아 애 야 …)', '분홍 점선 자리에 빨간 모음만 쓰세요. 하늘색 동그라미는 첫소리 자리.')
flow.extend(comp_medial(v, 0) for v in JUNG)
head('4-2. 가운데소리(모음) · 받침 있음  (앙 앵 양 …)', '받침이 들어갈 아래 자리를 남겨 두고, 모음을 조금 위로 짧게.')
flow.extend(comp_medial(v, 1) for v in JUNG)
for i, (cls, nm) in enumerate([('A', 'ㅏ처럼 세로 모음 아래'), ('O', 'ㅗ·ㅜ처럼 가로 모음 아래'), ('OA', 'ㅘ·ㅝ처럼 섞인 모음 아래')]):
    head(f'4-{i+3}. 끝소리(받침) · {nm}', '분홍 점선 자리(아래)에 빨간 받침만 쓰세요.')
    flow.extend(comp_final(t, cls) for t in JONG[1:])

page('5. 자주 쓰는 글자')
for start in range(0, 2350, 99 * 2):
    pass
for i, ch in enumerate(ORDER):
    if i == 0:
        head('5-1. 자주 쓰는 글자 1~1,000 (필수)', '많이 쓰는 순서입니다. 점선 네모에 꽉 차게, 평소 글씨 그대로.')
    if i == TIER1:
        flow.append(('page', '5. 자주 쓰는 글자'))
        head('5-2. 자주 쓰는 글자 1,001~2,350 (여유 되면)', '쓸수록 실제 글씨에 가까워집니다. 안 쓴 글자는 부품 조합으로 만들어집니다.')
    flow.append(dict(cell('syl', ch), idx=i + 1))

page('6. 다시 쓰기')
head('6. 다시 쓰기 칸', '틀린 칸은 크게 X만 치고, 여기 위 작은 칸에 무슨 글자인지 적은 뒤 다시 쓰세요.')
flow.extend(cell('redo', '', label='') for _ in range(54))
flow.extend(cell('redo', '', label='', box='en') for _ in range(36))

# ---------- 배치 ----------
pages = []
cur = None
y = GRID_T
col = 0

def new_page(title):
    global cur, y, col
    cur = dict(title=title, items=[])
    pages.append(cur)
    y, col = GRID_T, 0

def end_row():
    global y, col
    if col:
        y += ROW_H
        col = 0

for it in flow:
    if isinstance(it, tuple) and it[0] == 'page':
        if cur is None or cur['items']:
            new_page(it[1])
        else:
            cur['title'] = it[1]
        continue
    if isinstance(it, tuple) and it[0] == 'head':
        end_row()
        if y + HEAD_H + ROW_H > GRID_B:
            new_page(cur['title'])
        cur['items'].append(dict(type='head', text=it[1], note=it[2], y=y))
        y += HEAD_H
        cur['last_head'] = (it[1], it[2])
        continue
    if col == 0 and y + ROW_H > GRID_B:
        t = cur['title']; lh = cur.get('last_head')
        new_page(t)
        if lh:
            cur['items'].append(dict(type='head', text=lh[0] + ' (이어서)', note='', y=y)); y += HEAD_H
    x = GRID_L + col * PITCH_X + (PITCH_X - BOX) / 2
    c = dict(it, type='cell', x=round(x, 3), y=round(y + LABEL_H, 3), w=BOX, h=BOX)
    cur['items'].append(c)
    col += 1
    if col == COLS:
        end_row()

N = len(pages)

def flow_counts():
    from collections import Counter
    return Counter((c['kind'], c.get('idx', 0) > TIER1) for p in pages for c in p['items'] if c['type'] == 'cell')

# ---------- HTML ----------
def box_svg(c):
    g = []
    if c['box'] == 'ko':
        # 칸 = 1000단위, 글자 영역 안내 점선 + 가운데 십자
        g.append(f'<rect x="80" y="80" width="840" height="840" fill="none" stroke="{GUIDE}" stroke-width="7" stroke-dasharray="25 25"/>')
        if c['kind'] in ('syl', 'compat', 'test', 'redo'):
            g.append(f'<line x1="500" y1="80" x2="500" y2="920" stroke="{GUIDE}" stroke-width="5" stroke-dasharray="10 30"/>')
            g.append(f'<line x1="80" y1="500" x2="920" y2="500" stroke="{GUIDE}" stroke-width="5" stroke-dasharray="10 30"/>')
    else:
        # 영문 칸: 칸 위 780 / 아래 -220. 대문자 690, x높이 490, 기준선 0, 내림 -190
        def yy(e): return (780 - e)
        g.append(f'<line x1="0" y1="{yy(690)}" x2="1000" y2="{yy(690)}" stroke="{GUIDE}" stroke-width="7" stroke-dasharray="25 25"/>')
        g.append(f'<line x1="0" y1="{yy(490)}" x2="1000" y2="{yy(490)}" stroke="{GUIDE}" stroke-width="7" stroke-dasharray="25 25"/>')
        g.append(f'<line x1="0" y1="{yy(0)}" x2="1000" y2="{yy(0)}" stroke="{GUIDE}" stroke-width="14"/>')
        g.append(f'<line x1="0" y1="{yy(-190)}" x2="1000" y2="{yy(-190)}" stroke="{GUIDE}" stroke-width="5" stroke-dasharray="10 30"/>')
    g.append(c.get('svg', ''))
    g.append(f'<rect x="4" y="4" width="992" height="992" fill="none" stroke="{GUIDE}" stroke-width="8"/>')
    return f'<svg viewBox="0 0 1000 1000" width="{BOX}mm" height="{BOX}mm">{"".join(g)}</svg>'

def label_html(c):
    k = c['kind']
    if k == 'redo':
        return f'<div class="lab redo"><span></span></div>'
    idx = f'<i>{c["idx"]}</i>' if 'idx' in c else ''
    ch = html.escape(c['label'])
    if k in ('cho', 'jung', 'jong'):
        return f'<div class="lab comp"><b>{ch}</b><em>{html.escape(c["sub"])}</em></div>'
    if k == 'latin' or c['box'] == 'en':
        name = ''
        if c['char'] in PUNCT + EXTRA:
            name = ''
        return f'<div class="lab lat">{idx}<b>{ch}</b></div>'
    return f'<div class="lab">{idx}<b>{ch}</b></div>'

parts = []
for pi, p in enumerate(pages, 1):
    o = [f'<section class="page">']
    for (fx, fy) in FID_POS:
        o.append(f'<div class="fid" style="left:{fx}mm;top:{fy}mm"></div>')
    # 페이지 번호 코드 (8비트)
    for b in range(8):
        on = (pi >> (7 - b)) & 1
        o.append(f'<div class="bit {"on" if on else ""}" style="left:{142 + b*4.2}mm;top:7.5mm"></div>')
    o.append(f'<div class="hdr"><b>조성폰트 손글씨 원고</b> <span>{html.escape(p["title"])}</span></div>')
    o.append(f'<div class="pno">{pi} / {N}</div>')
    for it in p['items']:
        if it['type'] == 'head':
            o.append(f'<div class="head" style="top:{it["y"]}mm"><b>{html.escape(it["text"])}</b><span>{html.escape(it["note"])}</span></div>')
        else:
            o.append(f'<div class="cell" style="left:{it["x"]}mm;top:{it["y"]-LABEL_H}mm">{label_html(it)}{box_svg(it)}</div>')
    if p['title'].startswith('0.'):
        o.append('<div class="free"><b>자유롭게 쓰기</b> — 아래 문장을 평소처럼 한 줄에 써 주세요. 글자 사이 간격·크기를 볼 때 씁니다.'
                 '<p>조성폰트는 내 손글씨로 만든 폰트입니다. Hello, josung.kr! 2026</p>'
                 + ''.join('<div class="line"></div>' for _ in range(3)) + '</div>')
    o.append('</section>')
    parts.append(''.join(o))

CSS = f"""
@page {{ size: A4; margin: 0 }}
* {{ box-sizing: border-box; margin: 0; padding: 0 }}
body {{ font-family: 'Noto Sans CJK KR', sans-serif; color: #222 }}
.page {{ position: relative; width: 210mm; height: 297mm; page-break-after: always; overflow: hidden }}
.fid {{ position: absolute; width: {FID}mm; height: {FID}mm; background: #000 }}
.bit {{ position: absolute; width: 3mm; height: 3mm; border: 0.25mm solid {GUIDE} }}
.bit.on {{ background: #000; border-color: #000 }}
.hdr {{ position: absolute; left: 15mm; top: 6.2mm; font-size: 9pt; line-height: 1.3 }}
.hdr span {{ color: #666; margin-left: 2mm }}
.hdr b {{ letter-spacing: -0.2pt }}
.pno {{ position: absolute; right: 15mm; top: 6.2mm; font-size: 9pt; color: #666 }}
.head {{ position: absolute; left: 12mm; width: 186mm; height: 10mm; padding-top: 1.6mm; border-top: 0.3mm solid #333 }}
.head b {{ display: block; font-size: 8.6pt; line-height: 1.25 }}
.head span {{ display: block; font-size: 6.8pt; color: #666; line-height: 1.25 }}
.cell {{ position: absolute; width: {BOX}mm; height: {LABEL_H + BOX}mm }}
.cell svg {{ display: block }}
.lab {{ height: {LABEL_H}mm; position: relative; text-align: center; font-size: 8.6pt; line-height: {LABEL_H}mm; color: #444 }}
.lab b {{ font-weight: 500 }}
.lab i {{ position: absolute; left: 0; font-style: normal; font-size: 5pt; color: #999 }}
.lab.lat b {{ font-family: 'Noto Sans CJK KR', sans-serif; font-size: 9.5pt }}
.lab.comp b {{ color: #d0284b; font-weight: 700; margin-right: 1.4mm }}
.lab.comp em {{ font-style: normal; color: #999; font-size: 7.5pt }}
.free {{ position:absolute; left:12mm; top:108mm; width:186mm; font-size:8.6pt; color:#444 }}
.free p {{ margin:1.5mm 0 0; color:#888; font-size:9pt }}
.free .line {{ height:16mm; border-bottom:0.3mm solid {GUIDE} }}
.lab.redo span {{ display: inline-block; width: 8mm; height: 3.6mm; border-bottom: 0.25mm solid #999 }}
"""

from intro import build_intro
INTRO = build_intro(box_svg, cell, comp_initial, comp_final, comp_medial, pages, TIER1)
doc = f'<!doctype html><html lang="ko"><meta charset="utf-8"><style>{CSS}</style><body>{INTRO}{"".join(parts)}</body></html>'
open('template.html', 'w', encoding='utf-8').write(doc)

# 스캔 처리용 배치표 (안내 페이지 수만큼 번호를 밀어 저장)
INTRO_PAGES = INTRO.count('class="page')
layout = dict(page_size=[PAGE_W, PAGE_H], fiducials=FID_POS, fid_size=FID, intro_pages=INTRO_PAGES,
              ko_box_em=[-120, 880], en_box_em=[-220, 780], pages=[])
for pi, p in enumerate(pages, 1):
    layout['pages'].append(dict(page=pi, pdf_page=pi + INTRO_PAGES, title=p['title'], cells=[
        dict(kind=c['kind'], char=c['char'], ex=c.get('sub'), box=c['box'], x=c['x'], y=c['y'], w=BOX, h=BOX)
        for c in p['items'] if c['type'] == 'cell']))
json.dump(layout, open('layout.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)

from collections import Counter
cnt = Counter(c['kind'] for p in pages for c in p['items'] if c['type'] == 'cell')
print('pages', N, 'intro', INTRO_PAGES, dict(cnt))
for i, p in enumerate(pages, 1):
    print(i, p['title'], sum(1 for c in p['items'] if c['type'] == 'cell'))
