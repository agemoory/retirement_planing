"""새해 인사 페이지(/2027)의 손글씨 글꼴 만들기: 편지 문구에 쓰는 글자만 조성폰트에서 뽑아 2027/hand.woff2로 저장
실행: python3 _tools/gen-2027-font.py <조성폰트.otf>   (pip install fonttools brotli)"""
import re, sys, pathlib
from fontTools import subset
d = pathlib.Path(__file__).resolve().parent.parent / '2027'
src = (d / 'index.html').read_text(encoding='utf-8')
cards = src[src.index('const CARDS'):src.index('const HOST')]
chars = ''.join(sorted(set(''.join(re.findall(r"'([^']*)'", cards)).replace('\\n', '') + '조성 드림.,')))
subset.main([sys.argv[1], '--text=' + chars, '--flavor=woff2', f'--output-file={d / "hand.woff2"}'])
print(len(chars), '글자:', chars)
