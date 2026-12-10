/* 오늘의 바다 소식 — 하루치 콘텐츠 데이터 (daily-sea-content 스킬이 매일 이 파일만 새로 씁니다)
 * 규칙: 행사 사진은 한국관광공사 TourAPI 이미지만(출처 표기), 조과 사진은 앱 사용자·선장이 올린 것만.
 *       확인되지 않은 항목은 sample:true 로 표시하고 화면에 '예시'로 보입니다.
 */
window.TODAY_DATA = {
  date: '2026-12-10',
  collectedAt: '2026-12-10 21:50',
  scoreDay: '2026-12-10',
  // 출조 지수(PC 2026-12-10 04:00 계산 · 기상청 단기예보, 모바일과 같은 공식) — 지역명: [지수, 등급, 최적 시간]. 동해 강릉·동해·울릉은 「보통」(조건 맞는 시간 없음)
  scores: {  },

  // 조과: 오늘 올라온 것이 없으면 이번 주(7일)를 보여 줍니다. source: 휴대폰 수첩 / 선장 등록 / 조황 수첩 / 사용자 직접
  // 공개 조황 요약(⑤-2): 공개 글에서 어디·어종·마릿수·봉돌만 요약 + 출처 링크. 못 찾으면 비워 둠(지어내지 않음)
  reportsAt: '2026-12-09 다시 검색 — 12월 날짜·장소·어종·마릿수가 함께 확인된 새 글 없음(12/2 글 유지)',
  reportStat: { checked: 0, withCount: 0 },   // 열어 본 글 수 · 마릿수가 적힌 글 수
  reports: [
    { day: '2026-12-02', region: '당진', port: '한진포구', sp: '우럭', count: '1인 몇 마리~15수 이상(사람마다 다름, 업체 글)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2046580' },
  ],
  // 조황 글 목록(링크만 — 내용 복사 안 함). 마릿수는 글을 열어 확인
  reportLinks: [
    { title: '세계일보 12/4 — 제철 방어·대구 낚시(고성 공현진·강릉 주문진·삼척 임원 대구, 포항 양포 방어·삼치 출항 시간·요금, 마릿수 없음)', url: 'https://www.segye.com/newsView/20261204505688', region: '동해' },
    { title: '더피싱 선상 조황 게시판 — 12/2 안흥·남당·무창포·오천·인천 우럭·광어·쭈꾸미 글(마릿수 없는 글 많음)', url: 'https://thefishing.kr/gallery/ship.php', region: '서해' },
    { title: '조황센터 — 물때와 조황 검색', url: 'https://us-in.io/fishing-result', region: '전국' },
    { title: '바낙 점주조황 — 12/1~2 사천 쭈꾸미·돌문어, 통영·거제 감성돔 글', url: 'https://banak.co.kr/board/board.jsp', region: '남해' },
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
  gearAt: '2026-12-09 검색',
  gear: [
    { kind: '이벤트', title: '『26 토너먼트』 ISO 릴 4개 모델 회수·무상 점검 안내', who: '한국다이와', when: '2026-11-24 공지 · 점검 후 출하 12/18 예정', note: '11월 발매 제품 중 4개 모델, 예방 차원의 무상 점검(공지: 실제 낚시에는 영향 없음). 갖고 계시면 공지에서 모델 확인 후 고객센터로.', url: 'https://www.daiwa.com/kr/news/2026/20261124', checked: '2026-12-09' },
    { kind: '이벤트', title: '2026년 건전한 낚시문화 콘텐츠 공모전(영상·수필) — 12/14 접수 마감', who: '해양수산부 주최 · 한국어촌어항공단 주관', when: '2026-11-23 ~ 2026-12-14', note: '총상금 2,000만 원(부문별 대상 500만 원). 공고문대로 이메일 접수 — 자세한 내용은 공고 페이지에서 확인하세요.', url: 'https://www.all-con.co.kr/view/contest/545358?device=pc', checked: '2026-12-07' },
    { kind: '신제품', title: '2026년 12월 신제품 — 스티즈 BF TW 파워튠·질리언 SV TW 100(베이트 릴), 엑스퍼트 제로 TT 커스텀(계류 로드) 등', who: '다이와 코리아', when: '2026-12', note: '공식 신제품 목록(일본 희망소비자가 표기). 12월은 배스·계류 제품이 많아요.', url: 'https://www.daiwa.com/kr/product/newproductlist', checked: '2026-12-07' },
    { kind: '신제품', title: '2026 가을·겨울 신제품 특설 페이지(일본) — 선상 지깅 릴 등', who: '시마노', when: '2026 AW', note: '일본 발표 자료라 국내 출시·가격은 수입사에서 확인하세요(12/2에는 페이지를 다시 열지 못해 11/23 확인 내용).', url: 'https://fish.shimano.com/ja-JP/product/new_product/2026aw.html', checked: '2026-11-23' },
    { kind: '이벤트', title: '대회·이벤트 공지 게시판', who: '다이와 코리아', when: '상시', note: '공식 이벤트·대회 공지(12/7 확인: 진행 중인 이벤트 없음, 모두 완료).', url: 'https://www.daiwa.com/kr/competition_event', checked: '2026-12-07' },
  ],
  gearNote: '국내 중소 제조사(조구사·로드 공방 등)의 12월 신제품·이벤트는 아직 공식 글로 확인된 것이 없어요. 낚시점·제조사가 직접 알려 주면 확인 후 올립니다.',

  // 선상·낚시 대회 (주최 측 공지·지자체 보도자료로 확인된 것만, 없으면 빈 배열)
  //   { title, region, where, start: "YYYY-MM-DD", end: "YYYY-MM-DD", apply: ["접수 시작", "접수 마감"], note, img } — 기간·접수 기간을 꼭 넣음
  tournaments: [],
  tournamentNote: '이번 주(12/7~13) 확인된 국내 선상낚시 대회가 없습니다. 대신 해양수산부 「건전한 낚시문화 콘텐츠 공모전」이 12/14에 접수 마감돼요(🛒 신제품·이벤트 칸). 주최 측·선장님이 등록하면 지역별로 함께 홍보됩니다.',

  // 지역 행사 (한국관광공사 TourAPI · 2026-12-09 검색: 이번 주 진행·시작 + 다가오는 바닷가 행사)
  events: [
    { id: '3576410', title: '광복로 겨울빛 트리축제', addr: '부산 중구 광복로 72-1 광복로·광복중앙로 일원', start: '2026-12-04', end: '2027-01-31', lat: 35.0986, lon: 129.0327, tel: '051-600-4085', img: 'https://tong.visitkorea.or.kr/cms/resource/83/4182583_image2_1.JPG', tags: ['가족', '야간'] },
    { id: '2048902', title: '해운대 빛축제', addr: '부산 해운대구 구남로·해운대해수욕장 일원', start: '2026-11-28', end: '2027-01-10', lat: 35.1592, lon: 129.1615, tel: '051-749-4062', img: 'https://tong.visitkorea.or.kr/cms/resource/41/4155841_image2_1.jpg', tags: ['바다', '가족', '야간'] },
    { id: '3437916', title: '크리스마스 빌리지 부산 2026', addr: '부산 해운대구 수영강변대로 120 (우동)', start: '2026-11-26', end: '2026-12-25', lat: 35.1710, lon: 129.1270, tel: '070-4680-1718', img: 'https://tong.visitkorea.or.kr/cms/resource/49/4130849_image2_1.png', tags: ['가족', '야간'] },
    { id: '2786391', title: '광안리 M 드론 × 레이저쇼', addr: '부산 수영구 광안해변로 219', start: '2026-01-01', end: '2026-12-31', lat: 35.1538, lon: 129.1185, tel: '051-610-6518', img: 'https://tong.visitkorea.or.kr/cms/resource/97/4163097_image2_1.jpg', tags: ['바다', '가족', '야간'] },
    { id: '1032770', title: '부산국제매직페스티벌', addr: '부산 해운대구 수영강변대로 120', start: '2026-06-28', end: '2026-12-26', lat: 35.1710, lon: 129.1271, tel: '051-626-7002', img: 'https://tong.visitkorea.or.kr/cms/resource/20/4064420_image2_1.jpg', tags: ['가족'] },
    { id: '3522322', title: '오슬로우 빈티지 크리스마스 마켓', addr: '인천 제물포구 월미로 33 (북성동1가)', start: '2026-12-04', end: '2026-12-20', lat: 37.4766, lon: 126.6144, tel: '010-2258-9475', img: 'https://tong.visitkorea.or.kr/cms/resource/24/4136124_image2_1.jpg', tags: ['바다', '먹거리', '가족'] },
    { id: '4185155', title: '2026 강릉 로컬 푸드 팝업스토어', addr: '강원 강릉시 성남동 109-1', start: '2026-12-01', end: '2026-12-27', lat: 37.7517, lon: 128.8966, tel: '033-655-3230', img: 'https://tong.visitkorea.or.kr/cms/resource/56/4185156_image2_1.jpg', tags: ['먹거리', '가족'] },
    { id: '3578130', title: '울산 크리스마스 마켓', addr: '울산 남구 대공원로 94 (옥동)', start: '2026-11-27', end: '2026-12-26', lat: 35.5317, lon: 129.2935, tel: '052-271-8701', img: 'https://tong.visitkorea.or.kr/cms/resource/40/4153340_image2_1.jpg', tags: ['먹거리', '가족', '야간'] },
    { id: '4067214', title: '2026 섬 방문의 해 (여수)', addr: '여수시 선어시장길 6 (중앙동)', start: '2026-03-01', end: '2026-12-31', lat: 34.7396, lon: 127.7364, tel: '070-4337-5058', img: 'https://tong.visitkorea.or.kr/cms/resource/13/4067313_image2_1.jpg', tags: ['바다', '교육', '힐링'] },
    { id: '1762432', title: '양평빙송어축제', addr: '경기 양평군 곱다니길 55-2 봉상2리 일원', start: '2026-12-05', end: '2027-03-07', lat: 37.5145, lon: 127.6574, tel: '031-775-5205', img: 'https://tong.visitkorea.or.kr/cms/resource/82/4164382_image2_1.JPG', tags: ['낚시', '가족'] },
    { id: '4088149', title: '발코니 뮤직쇼 앤 스트릿 페스타', addr: '부산 중구 광복로 72-1 광복로 일원', start: '2026-12-12', end: '2026-12-12', lat: 35.0986, lon: 129.0327, tel: '051-780-4151', img: 'https://tong.visitkorea.or.kr/cms/resource/37/4166437_image2_1.jpg', tags: ['가족', '야간'] },
    { id: '2930662', title: '부안 설(雪)숭어축제', addr: '전북 부안군 부안읍 서외리 55-3 부안상설시장 야외주차장', start: '2026-12-11', end: '2026-12-12', lat: 35.7272, lon: 126.7312, tel: '010-4679-3810', img: 'https://tong.visitkorea.or.kr/cms/resource/01/4181801_image2_1.jpg', tags: ['바다', '먹거리', '가족'] },
    { id: '3067459', title: '대천겨울바다사랑축제', addr: '충남 보령시 고잠2길 55 보령머드테마파크·머드광장', start: '2026-12-24', end: '2026-12-27', lat: 36.3150, lon: 126.5134, tel: '041-930-0891', img: 'https://tong.visitkorea.or.kr/cms/resource/66/4184066_image2_1.jpg', tags: ['바다', '가족'], upcoming: true },
    { id: '140682', title: '서천 마량진항 해넘이 해돋이 행사', addr: '충남 서천군 서면 서인로 58', start: '2026-12-31', end: '2027-01-01', lat: 36.1297, lon: 126.5037, tel: '041-952-9123', img: 'https://tong.visitkorea.or.kr/cms/resource/87/4184787_image2_1.jpg', tags: ['바다', '가족', '힐링'], upcoming: true },
    { id: '2702333', title: '카운트다운 부산', addr: '부산 수영구 광안해변로 219 광안리해수욕장 일원', start: '2026-12-31', end: '2027-01-01', lat: 35.1538, lon: 129.1185, tel: '051-987-1924', img: 'https://tong.visitkorea.or.kr/cms/resource/90/4184190_image2_1.png', tags: ['바다', '가족', '야간'], upcoming: true },
    { id: '674023', title: '정미년 해맞이 행사 with 주문진 도깨비 불꽃 축제', addr: '강원 강릉시 주문진 도깨비 방파제·경포해변·정동진', start: '2026-12-31', end: '2027-01-01', lat: 37.8052, lon: 128.9067, tel: '033-640-5130', img: 'https://tong.visitkorea.or.kr/cms/resource/77/4175077_image2_1.jpg', tags: ['바다', '가족', '야간'], upcoming: true },
    { id: '141375', title: '간절곶 해맞이', addr: '울산 울주군 서생면 대송리 간절곶', start: '2026-12-31', end: '2027-01-01', lat: 35.3591, lon: 129.3619, tel: '052-980-2236', img: 'https://tong.visitkorea.or.kr/cms/resource/59/4180859_image2_1.jpg', tags: ['바다', '가족', '힐링'], upcoming: true },
    { id: '3432658', title: '함평 겨울빛축제', addr: '함평군 함평읍 곤재로 27 함평엑스포공원', start: '2026-12-18', end: '2026-12-31', lat: 35.0562, lon: 126.5199, tel: '061-320-2247', img: 'https://tong.visitkorea.or.kr/cms/resource/51/4159151_image2_1.jpg', tags: ['가족', '야간', '힐링'], upcoming: true },
    { id: 'up-hwacheon', title: '얼음나라화천 산천어축제', addr: '강원 화천군 화천읍 산천어길 137', start: '2027-01-09', end: '2027-01-31', lat: 38.1126, lon: 127.7099, tel: '1688-3005', img: 'https://tong.visitkorea.or.kr/cms/resource/46/4071246_image2_1.jpg', tags: ['낚시', '가족', '교육'], upcoming: true },
  ],

  // 오늘의 편집 제안 (Claude가 조과·지수·행사를 엮어 고른 코스)
  picks: [
    { title: '부안 오후 출조 + 설(雪)숭어축제(12/11~12)', region: '부안', event: '2930662', why: '12/10 부안 지수 93, 오후 1~5시가 좋았습니다. 내일(금)과 모레(토) 부안상설시장 앞에서 설숭어축제가 열려 가족 나들이와 묶기 좋아요. 그날 아침 지수로 다시 확인하세요.' },
    { title: '고성·창원 아침 출조 + 해운대 빛축제(저녁)', region: '창원', event: '2048902', why: '12/10 고성 92·창원 91, 오전 7시~오후 1시가 좋았습니다. 귀항 뒤 부산으로 넘어가 해운대 빛축제(1월 10일까지)를 저녁 코스로 엮을 수 있어요.' },
    { title: '인천 하루 출조 + 월미도 크리스마스 마켓', region: '인천', event: '3522322', why: '12/10 인천 지수 87, 새벽부터 오후까지 고르게 좋았습니다. 월미로 빈티지 크리스마스 마켓은 12/20까지예요.' },
    { title: '서천 새벽 출조 + 마량진항 해넘이·해돋이 미리 계획', region: '서천', event: '140682', why: '12/10 서천 지수 90, 새벽 4~7시가 좋았습니다. 12/31~1/1 마량진항 해넘이·해돋이 행사를 연말 가족 나들이로 미리 계획해 보세요.' },
  ],
};
