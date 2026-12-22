/* 오늘의 바다 소식 — 하루치 콘텐츠 데이터 (daily-sea-content 스킬이 매일 이 파일만 새로 씁니다)
 * 규칙: 행사 사진은 한국관광공사 TourAPI 이미지만(출처 표기), 조과 사진은 앱 사용자·선장이 올린 것만.
 *       확인되지 않은 항목은 sample:true 로 표시하고 화면에 '예시'로 보입니다.
 */
window.TODAY_DATA = {
  date: '2026-12-23',
  collectedAt: '2026-12-23 04:00',
  scoreDay: '2026-12-23',
  // 출조 지수(PC 2026-12-23 04:00 수집 · 기상청 단기예보, 모바일과 같은 공식 · 오늘 04~16시 예보). 52곳 중 51곳 양호, 추자도 71 보통(바람 7.8m/s). 04:00 수집 때 발효 중인 기상특보 없음
  scores: { 통영: [100, '양호', '06:00–11:59'], 거제: [100, '양호', '06:00–11:59'], 남해: [100, '양호', '06:00–11:59'], 사천: [100, '양호', '06:00–11:59'], 강릉: [100, '양호', '14:00–16:59'], 울산: [100, '양호', '04:00–09:59'], 포항: [100, '양호', '조건 충족 없음'], 부산: [100, '양호', '05:00–10:59'], 부안: [100, '양호', '12:00–16:59'], 당진: [100, '양호', '04:00–16:59'], 창원: [100, '양호', '06:00–11:59'], 목포: [100, '양호', '11:00–16:59'], 울릉: [100, '양호', '14:00–16:59'], 여수: [100, '양호', '06:00–11:59'], 동해: [100, '양호', '14:00–16:59'], 서산: [99, '양호', '13:00–16:59'], 인천: [99, '양호', '04:00–06:59'], 서천: [97, '양호', '12:00–16:59'], 완도: [97, '양호', '07:00–12:59'], 속초: [95, '양호', '13:00–16:59'], 보령: [95, '양호', '12:00–16:59'], 고흥: [95, '양호', '06:00–11:59'], 태안: [92, '양호', '13:00–16:59'], 군산: [88, '양호', '12:00–16:59'], 서귀포: [85, '양호', '10:00–12:59'] },

  // 조과: 오늘 올라온 것이 없으면 이번 주(7일)를 보여 줍니다. source: 휴대폰 수첩 / 선장 등록 / 조황 수첩 / 사용자 직접
  // 공개 조황 요약(⑤-2): 공개 글에서 어디·어종·마릿수·봉돌만 요약 + 출처 링크. 못 찾으면 비워 둠(지어내지 않음)
  reportsAt: '2026-12-23 07:30 — 더피싱 선상 조황 12/20~12/22 글 27개를 열어 확인, 마릿수가 적힌 새 글 4개(바낚 점주조황은 목록만 확인)',
  reportStat: { checked: 27, withCount: 4 },   // 열어 본 글 수 · 마릿수가 적힌 글 수
  reports: [
    { day: '2026-12-22', region: '제주시', port: '신창항', sp: '갑오징어', count: '열몇 마리부터 50마리 가까이(업체 글)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047862' },
    { day: '2026-12-21', region: '태안', port: '마검포항', sp: '낙지', count: '가장 많게 23마리, 중간 10~19마리, 적게 3~9마리(업체 글)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047839' },
    { day: '2026-12-21', region: '당진', port: '(항구 이름 없음)', sp: '우럭', count: '한 사람 20~40마리(업체 글, 8명 출조)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047816' },
    { day: '2026-12-21', region: '인천', port: '남항', sp: '우럭', count: '많이 잡은 분 20여 마리(업체 글)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047837' },
    { day: '2026-12-21', region: '인천', port: '연안부두', sp: '우럭', count: '많이 잡은 분 17마리·16마리·14마리(업체 글)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047827' },
    { day: '2026-12-20', region: '태안', port: '당암포', sp: '낙지', count: '가장 많게 27마리 정도, 10~20여 마리 여러 명(업체 글)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047793' },
    { day: '2026-12-20', region: '태안', port: '마검포항', sp: '낙지', count: '가장 많게 24마리, 평균 5~18마리(업체 글)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047797' },
    { day: '2026-12-20', region: '태안', port: '영목항', sp: '주꾸미', count: '평균 60마리, 가장 많게 100마리 정도(업체 글, 올해 마지막 출조)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047799' },
    { day: '2026-12-20', region: '인천', port: '연안부두', sp: '우럭', count: '많이 잡은 분 12마리(업체 글)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047782' },
    { day: '2026-12-19', region: '창원', port: '진해', sp: '감성돔(흘림)', count: '합계 32마리, 큰 것 50cm(업체 글 제목)', sinker: '', url: 'https://banak.co.kr/board/view.jsp?bo=sunjang&wr_id=24157' },
    { day: '2026-12-18', region: '인천', port: '연안부두', sp: '우럭', count: '많이 잡은 분 19마리·15마리(업체 글)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047697' },
    { day: '2026-12-18', region: '당진', port: '한진포구', sp: '우럭', count: '개인 출조 10수 이상(업체 글)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047690' },
    { day: '2026-12-18', region: '사천', port: '삼천포항', sp: '돌문어', count: '가장 많이 잡은 분 1kg급 5마리(업체 글)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047701' },
    { day: '2026-12-17', region: '보령', port: '오천항', sp: '쭈꾸미', count: '세 자리 수 넘게(업체 글 제목)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047632' },
  ],
  // 조황 글 목록(링크만 — 내용 복사 안 함). 마릿수는 글을 열어 확인
  reportLinks: [
    { title: '뉴스1 12/19 — 강원 동해안 어획 동향(12/9~15, 어선 어획량): 방어 192톤(전주보다 93% 늘어남)·양미리 67톤(58% 늘어남), 대구 26톤(43% 줄어듦), 수온 11.6~16.3도. 선상낚시 마릿수는 아니에요', url: 'https://m.news.nate.com/view/20261219n02063', region: '동해' },
    { title: '세계일보 12/4 — 제철 방어·대구 낚시(고성 공현진·강릉 주문진·삼척 임원 대구, 포항 양포 방어·삼치 출항 시간·요금, 마릿수 없음)', url: 'https://www.segye.com/newsView/20261204505688', region: '동해' },
    { title: '더피싱 선상 조황 게시판 — 12/22 태안 신진도·안흥·모항·방포 우럭, 홍성 남당항·서천 우럭·열기, 보령 대천항 우럭(크기는 좋고 마릿수는 적었다고 적음), 오천항·홍원항 광어·우럭 다운샷(마릿수 없는 글이 대부분)', url: 'https://thefishing.kr/gallery/ship.php', region: '서해' },
    { title: '조황센터 — 물때와 조황 검색', url: 'https://us-in.io/fishing-result', region: '전국' },
    { title: '바낚 점주조황 — 12/21~22 통영 내만 감성돔·참돔, 창원 감성돔(흘림), 사천 돌문어·주꾸미, 여수 갈치 글(목록만 확인, 마릿수 미확인)', url: 'https://banak.co.kr/board/board.jsp', region: '남해' },
  ],

  catches: [
    // 실제 기록(사용자 직접 알림 2026-11-23): 주말 군산 비응항 선상 — 날씨 때문에 점심 전 귀항, 0마리. 영상 제목 조황과 비교용
    { day: '2026-11-22', region: '군산', port: '비응항', sp: '선상낚시', size: '날씨로 점심 전 귀항', count: '0마리 (주말 출조)', source: '사용자 직접', real: true },
    { day: '2026-11-05', region: '여수', port: '국동항', sp: '갑오징어', size: '최대 28cm', count: '1인 12수', source: '선장 등록', sample: true },
    { day: '2026-11-04', region: '보령', port: '오천항', sp: '쭈꾸미', size: '', count: '1인 60수', source: '휴대폰 수첩', sample: true },
    { day: '2026-11-03', region: '통영', port: '도남항', sp: '참돔', size: '52cm', count: '배 전체 9수', source: '선장 등록', sample: true },
    { day: '2026-11-02', region: '제주시', port: '도두항', sp: '무늬오징어', size: '1.2kg', count: '1인 4수', boat: '', source: '조황 수첩', sample: true },
    { day: '2026-10-31', region: '포항', port: '구룡포항', sp: '방어', size: '78cm', count: '배 전체 21수', boat: '', source: '휴대폰 수첩', sample: true },
  ],

  // 🛒 낚시 신제품·이벤트 (제조사·수입사 공식 페이지에서 확인된 것만, 링크·한 줄 요약만 — 광고비 받지 않음)
  //   { kind: '신제품'|'이벤트'|'기획전', title, who, when, note, url, checked: 'YYYY-MM-DD' }
  gearAt: '2026-12-23 검색 — 다이와 공식 공지·이벤트 게시판을 다시 확인했어요(새 제품·진행 중 이벤트 없음). 국내 제조사 새 글은 찾지 못했어요',
  gear: [
    { kind: '이벤트', title: '연말 임시 휴무 안내 — 12/28(월)~12/31(목) 쉬고 1/4(월) 업무 시작', who: '한국다이와', when: '2026-12-28 ~ 2026-12-31', note: '공식 공지. 쉬는 동안 받은 수리품은 1/4 업무 시작 뒤 보내 달라고 적혀 있어요. 수리 맡길 장비가 있으면 미리 챙기세요.', url: 'https://www.daiwa.com/kr/news/2026/20261221', checked: '2026-12-23' },
    { kind: '신제품', title: '2027년 1월 신제품 목록 — 리오마스터 참돔 EX·코마세 마다이 X·쿄쿠에이 토라후구 EX·모어댄 스위치 히터 슬림·긴로 오우가(갯바위) 등 10개', who: '다이와 코리아', when: '2027-01', note: '공식 신제품 목록의 2027년 1월 칸에서 확인했어요. 국내 판매일·가격은 판매점에 확인하세요.', url: 'https://www.daiwa.com/kr/product/newproductlist', checked: '2026-12-21' },
    { kind: '이벤트', title: '『26 토너먼트』 ISO 릴 4개 모델 회수·무상 점검 안내', who: '한국다이와', when: '2026-11-24 공지 · 점검 후 출하 12/18 예정(바뀐 공지 없음)', note: '11월 발매 제품 중 4개 모델, 예방 차원의 무상 점검(공지: 실제 낚시에는 영향 없음). 갖고 계시면 공지에서 모델 확인 후 고객센터로.', url: 'https://www.daiwa.com/kr/news/2026/20261124', checked: '2026-12-21' },
    { kind: '신제품', title: '텐카라 X LT 33 — 2026년 12월 발매 계류(민물) 낚싯대', who: '다이와 코리아', when: '2026-12', note: '공식 제품 페이지에 12월 발매로 표기(길이 3.33m, 일본 희망소비자가 표기). 바다낚시용은 아니에요.', url: 'https://www.daiwa.com/kr/product/3c3sj6k', checked: '2026-12-14' },
    { kind: '신제품', title: '2026년 12월 신제품 — 스티즈 BF TW 파워튠·질리언 SV TW 100(베이트 릴), 엑스퍼트 제로 TT 커스텀(계류 로드) 등', who: '다이와 코리아', when: '2026-12', note: '공식 신제품 목록(일본 희망소비자가 표기). 12월은 배스·계류 제품이 많아요.', url: 'https://www.daiwa.com/kr/product/newproductlist', checked: '2026-12-21' },
    { kind: '신제품', title: '2026 가을·겨울 신제품 특설 페이지(일본) — 선상 지깅 릴 등', who: '시마노', when: '2026 AW', note: '일본 발표 자료라 국내 출시·가격은 수입사에서 확인하세요(11/23 확인 내용).', url: 'https://fish.shimano.com/ja-JP/product/new_product/2026aw.html', checked: '2026-11-23' },
    { kind: '이벤트', title: '대회·이벤트 공지 게시판', who: '다이와 코리아', when: '상시', note: '공식 이벤트·대회 공지(12/23 확인: 진행 중인 이벤트 없음, 모두 완료).', url: 'https://www.daiwa.com/kr/competition_event', checked: '2026-12-23' },
  ],
  gearNote: '국내 중소 제조사(조구사·로드 공방 등)의 12월 신제품·이벤트는 아직 공식 글로 확인된 것이 없어요(12/23 다시 검색 — 쇼핑몰 연말 기획전도 공식 기간이 확인된 것이 없어 넣지 않았어요). 조황 게시판의 선비 이벤트 글은 업체 광고라 넣지 않았어요. 낚시점·제조사가 직접 알려 주면 확인 후 올립니다.',

  // 선상·낚시 대회 (주최 측 공지·지자체 보도자료로 확인된 것만, 없으면 빈 배열)
  //   { title, region, where, start: "YYYY-MM-DD", end: "YYYY-MM-DD", apply: ["접수 시작", "접수 마감"], note, img } — 기간·접수 기간을 꼭 넣음
  tournaments: [],
  tournamentNote: '지금 접수 중인 국내 선상낚시 대회를 공식 공지로 확인하지 못했어요(12/23 다시 검색). 「2027 강릉 바다사랑 원투루어 낚시대회」 누리집은 있지만 날짜·접수 기간을 확인하지 못해 넣지 않았어요. 주최 측·선장님이 등록하면 지역별로 함께 홍보됩니다.',

  // 지역 행사 (한국관광공사 TourAPI · 2026-12-23 검색: 이번 주(12/21~27) 진행·시작 + 다가오는 바닷가 행사)
  events: [
    { id: '3576410', title: '광복로 겨울빛 트리축제', addr: '부산 중구 광복로 72-1 광복로·광복중앙로 일원', start: '2026-12-04', end: '2027-01-31', lat: 35.0986, lon: 129.0327, tel: '051-600-4085', img: 'https://tong.visitkorea.or.kr/cms/resource/83/4182583_image2_1.JPG', tags: ['가족', '야간'] },
    { id: '2048902', title: '해운대 빛축제', addr: '부산 해운대구 구남로·해운대해수욕장 일원', start: '2026-11-28', end: '2027-01-10', lat: 35.1592, lon: 129.1615, tel: '051-749-4062', img: 'https://tong.visitkorea.or.kr/cms/resource/41/4155841_image2_1.jpg', tags: ['바다', '가족', '야간'] },
    { id: '3437916', title: '크리스마스 빌리지 부산 2026', addr: '부산 해운대구 수영강변대로 120 (우동)', start: '2026-11-26', end: '2026-12-25', lat: 35.1710, lon: 129.1270, tel: '070-4680-1718', img: 'https://tong.visitkorea.or.kr/cms/resource/49/4130849_image2_1.png', tags: ['가족', '야간'] },
    { id: '2786391', title: '광안리 M 드론 × 레이저쇼', addr: '부산 수영구 광안해변로 219', start: '2026-01-01', end: '2026-12-31', lat: 35.1538, lon: 129.1185, tel: '051-610-6518', img: 'https://tong.visitkorea.or.kr/cms/resource/97/4163097_image2_1.jpg', tags: ['바다', '가족', '야간'] },
    { id: '1032770', title: '부산국제매직페스티벌', addr: '부산 해운대구 수영강변대로 120', start: '2026-06-28', end: '2026-12-26', lat: 35.1710, lon: 129.1271, tel: '051-626-7002', img: 'https://tong.visitkorea.or.kr/cms/resource/20/4064420_image2_1.jpg', tags: ['가족'] },
    { id: '4185155', title: '2026 강릉 로컬 푸드 팝업스토어', addr: '강원 강릉시 성남동 109-1', start: '2026-12-01', end: '2026-12-27', lat: 37.7517, lon: 128.8966, tel: '033-655-3230', img: 'https://tong.visitkorea.or.kr/cms/resource/56/4185156_image2_1.jpg', tags: ['먹거리', '가족'] },
    { id: '3578130', title: '울산 크리스마스 마켓', addr: '울산 남구 대공원로 94 (옥동)', start: '2026-11-27', end: '2026-12-26', lat: 35.5317, lon: 129.2935, tel: '052-271-8701', img: 'https://tong.visitkorea.or.kr/cms/resource/40/4153340_image2_1.jpg', tags: ['먹거리', '가족', '야간'] },
    { id: '4067214', title: '2026 섬 방문의 해 (여수)', addr: '여수시 선어시장길 6 (중앙동)', start: '2026-03-01', end: '2026-12-31', lat: 34.7396, lon: 127.7364, tel: '070-4337-5058', img: 'https://tong.visitkorea.or.kr/cms/resource/13/4067313_image2_1.jpg', tags: ['바다', '교육', '힐링'] },
    { id: '4179229', title: '거제 K-푸드로드 92데이 - 삼겹로드', addr: '경남 거제시 옥포로6길 16 옥포 삼겹살 거리', start: '2026-12-23', end: '2026-12-28', lat: 34.8908, lon: 128.6953, tel: '0507-1312-9577', img: 'https://tong.visitkorea.or.kr/cms/resource/75/4288675_image2_1.jpg', tags: ['먹거리', '가족'] },
    { id: '1762432', title: '양평빙송어축제', addr: '경기 양평군 곱다니길 55-2 봉상2리 일원', start: '2026-12-05', end: '2027-03-07', lat: 37.5145, lon: 127.6574, tel: '031-775-5205', img: 'https://tong.visitkorea.or.kr/cms/resource/82/4164382_image2_1.JPG', tags: ['낚시', '가족'] },
    { id: '3434800', title: '온천천 빛축제', addr: '부산 동래구 온천천로 151 온천천 일원', start: '2026-12-18', end: '2027-02-10', lat: 35.2059, lon: 129.0790, tel: '051-550-6642', img: 'https://tong.visitkorea.or.kr/cms/resource/92/4185492_image2_1.jpg', tags: ['가족', '야간', '힐링'] },
    { id: '3067459', title: '대천겨울바다사랑축제', addr: '충남 보령시 고잠2길 55 보령머드테마파크·머드광장', start: '2026-12-24', end: '2026-12-27', lat: 36.3150, lon: 126.5134, tel: '041-930-0891', img: 'https://tong.visitkorea.or.kr/cms/resource/66/4184066_image2_1.jpg', tags: ['바다', '가족'], upcoming: true },
    { id: '2802702', title: '포천백운계곡 동장군축제', addr: '경기 포천시 이동면 포화로 259 백운계곡관광단지', start: '2026-12-24', end: '2027-02-09', lat: 38.0735, lon: 127.4120, tel: '031-536-9917', img: 'https://tong.visitkorea.or.kr/cms/resource/21/3580521_image2_1.jpg', tags: ['가족'], upcoming: true },
    { id: '140682', title: '서천 마량진항 해넘이 해돋이 행사', addr: '충남 서천군 서면 서인로 58', start: '2026-12-31', end: '2027-01-01', lat: 36.1297, lon: 126.5037, tel: '041-952-9123', img: 'https://tong.visitkorea.or.kr/cms/resource/87/4184787_image2_1.jpg', tags: ['바다', '가족', '힐링'], upcoming: true },
    { id: '2702333', title: '카운트다운 부산', addr: '부산 수영구 광안해변로 219 광안리해수욕장 일원', start: '2026-12-31', end: '2027-01-01', lat: 35.1538, lon: 129.1185, tel: '051-987-1924', img: 'https://tong.visitkorea.or.kr/cms/resource/90/4184190_image2_1.png', tags: ['바다', '가족', '야간'], upcoming: true },
    { id: '674023', title: '정미년 해맞이 행사 with 주문진 도깨비 불꽃 축제', addr: '강원 강릉시 주문진 도깨비 방파제·경포해변·정동진', start: '2026-12-31', end: '2027-01-01', lat: 37.8052, lon: 128.9067, tel: '033-640-5130', img: 'https://tong.visitkorea.or.kr/cms/resource/77/4175077_image2_1.jpg', tags: ['바다', '가족', '야간'], upcoming: true },
    { id: '141375', title: '간절곶 해맞이', addr: '울산 울주군 서생면 대송리 간절곶', start: '2026-12-31', end: '2027-01-01', lat: 35.3591, lon: 129.3619, tel: '052-980-2236', img: 'https://tong.visitkorea.or.kr/cms/resource/59/4180859_image2_1.jpg', tags: ['바다', '가족', '힐링'], upcoming: true },
    { id: '3432658', title: '함평 겨울빛축제', addr: '함평군 함평읍 곤재로 27 함평엑스포공원', start: '2026-12-18', end: '2026-12-31', lat: 35.0562, lon: 126.5199, tel: '061-320-2247', img: 'https://tong.visitkorea.or.kr/cms/resource/51/4159151_image2_1.jpg', tags: ['가족', '야간', '힐링'] },
    { id: '661446', title: '여수향일암일출제', addr: '여수시 돌산읍 향일암로 60 향일암 일출공원 일원', start: '2026-12-31', end: '2027-01-01', lat: 34.5938, lon: 127.8030, tel: '061-659-4743', img: 'https://tong.visitkorea.or.kr/cms/resource/34/4278334_image2_1.jpg', tags: ['바다', '가족', '힐링'], upcoming: true },
    { id: '4278637', title: '도민화합 새해맞이 타종식 (영덕 삼사해상공원)', addr: '경북 영덕군 강구면 삼사리 185-1 삼사해상공원', start: '2026-12-31', end: '2027-01-01', lat: 36.3484, lon: 129.3858, tel: '054-730-5852', img: 'https://tong.visitkorea.or.kr/cms/resource/54/4278654_image2_1.jpg', tags: ['바다', '가족', '야간'], upcoming: true },
    { id: '4178087', title: '제3회 익산 크리스마스 마켓', addr: '전북 익산시 중앙로 12-151', start: '2026-12-18', end: '2026-12-25', lat: 35.9381, lon: 126.9480, tel: '063-853-6783', img: 'https://tong.visitkorea.or.kr/cms/resource/91/4178091_image2_1.png', tags: ['먹거리', '가족', '야간'] },
    { id: '386053', title: '평창송어축제', addr: '강원 평창군 진부면 경강로 3562 오대천', start: '2027-01-08', end: '2027-02-09', lat: 37.6332, lon: 128.5570, tel: '033-336-4000', img: 'https://tong.visitkorea.or.kr/cms/resource/08/4234408_image2_1.JPG', tags: ['낚시', '가족'], upcoming: true },
    { id: '507599', title: '얼음나라화천 산천어축제', addr: '강원 화천군 화천읍 산천어길 79 화천천', start: '2027-01-09', end: '2027-01-31', lat: 38.1087, lon: 127.7116, tel: '1688-3005', img: 'https://tong.visitkorea.or.kr/cms/resource/46/4071246_image2_1.jpg', tags: ['낚시', '가족', '교육'], upcoming: true },
    { id: '4001518', title: '무안겨울숭어축제', addr: '무안군 해제면 해제중앙로 13 양간다리 수산시장 일원', start: '2027-01-23', end: '2027-01-24', lat: 35.1126, lon: 126.2949, tel: '061-450-5473', img: 'https://tong.visitkorea.or.kr/cms/resource/51/4288951_image2_1.jpg', tags: ['바다', '먹거리', '가족'], upcoming: true },
  ],

  // 오늘의 편집 제안 (Claude가 조과·지수·행사를 엮어 고른 코스)
  picks: [
    { title: '거제·통영 아침 바다 + 옥포 삼겹로드(오늘부터 12/28까지)', region: '거제', event: '4179229', why: '오늘 예보 거제·통영 100, 바람 2m/s 안팎·물결 0.5m로 오전 6시~12시가 가장 좋아요. 아침 출조를 마치고 옥포에서 따뜻한 저녁을 먹는 코스예요.' },
    { title: '보령 한낮 출조 + 대천겨울바다사랑축제(내일 12/24~27)', region: '보령', event: '3067459', why: '오늘 예보 보령 95, 낮 12시~오후 5시가 좋아요(바람 4m/s 안팎, 물결 0.5m). 축제는 내일부터라 성탄 연휴에 엮으면 좋고, 그날 바다 예보는 다시 확인하세요.' },
    { title: '부산 이른 아침 바다 + 해운대 빛축제(1/10까지) 저녁 산책', region: '부산', event: '2048902', why: '오늘 예보 부산 100, 오전 5시~11시가 좋아요(바람 2m/s 안팎). 일찍 돌아와 쉬고 저녁에는 해운대 빛축제로. 새벽엔 추우니 장갑·핫팩을 챙기세요.' },
    { title: '강릉 오후 바다 + 강릉 로컬 푸드 팝업(12/27까지)', region: '강릉', event: '4185155', why: '오늘 예보 강릉 100, 오후 2시~5시가 좋아요(바람 2m/s, 물결 0.5m). 팝업스토어는 이번 일요일에 끝나요.' },
  ],
};
