import collections, json
ks = [chr(c) for c in range(0xAC00, 0xD7A4)]
ks = [s for s in ks if len(s.encode('euc-kr', errors='ignore'))==2]
assert len(ks)==2350, len(ks)
ksset=set(ks)
cnt=collections.Counter(); boosted=set()
with open('/home/claude/corpus/nsmc.txt', encoding='utf-8') as f:
    for line in f:
        for ch in line:
            if ch in ksset: cnt[ch]+=1
# 대표님 분야·브랜드 단어는 앞으로 끌어올림
boost = ("조성 별재무설계 재무설계 보험 연금 국민연금 은퇴 상담 신청 계산기 실손 보장분석 배당 갱신 "
 "보험료 보험금 설계사 대리점 강의 유튜브 구독 좋아요 감사합니다 안녕하세요 대표 호스트 슈어메이트 "
 "폰트 손글씨 다운로드 무료 저축 투자 금리 세금 절세 노후 자산 부채 대출 상환 적립 해지 환급 "
 "진단비 암 뇌 심장 수술 입원 통원 간병 치아 운전자 사망 장해 연말정산 퇴직 노령 수령 월급 "
 "용인 처인구 카카오톡 채널 문의 원 만원 억 년 월 일 시 분 초")
for w in boost.split():
    for ch in w:
        if ch in ksset: boosted.add(ch)
order = sorted(ks, key=lambda c:(c not in boosted, -cnt[c], c))
json.dump(order, open('order.json','w'), ensure_ascii=False)
print(''.join(order[:120]))
print('zero-count:', sum(1 for c in ks if cnt[c]==0))
print(''.join(order[990:1010]), ''.join(order[-20:]))
