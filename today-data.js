/* 오늘의 바다 소식 — 하루치 콘텐츠 데이터 (daily-sea-content 스킬이 매일 이 파일만 새로 씁니다)
 * 규칙: 행사 사진은 한국관광공사 TourAPI 이미지만(출처 표기), 조과 사진은 앱 사용자·선장이 올린 것만.
 *       확인되지 않은 항목은 sample:true 로 표시하고 화면에 '예시'로 보입니다.
 */
window.TODAY_DATA = {
  date: '2026-12-14',
  collectedAt: '2026-12-14 20:30',
  scoreDay: '2026-12-13',
  // 출조 지수(PC 2026-12-13 15:00 계산 · 기상청 단기예보, 모바일과 같은 공식 — 12/14 04:00 수집 기록은 없음). 함평·강진 95, 당진·보령 93 / 동해 5·강릉 8·기장 0·울릉 11·삼척 20은 「주의」(파고 2~2.5m)
  scores: {  },

  // 조과: 오늘 올라온 것이 없으면 이번 주(7일)를 보여 줍니다. source: 휴대폰 수첩 / 선장 등록 / 조황 수첩 / 사용자 직접
  // 공개 조황 요약(⑤-2): 공개 글에서 어디·어종·마릿수·봉돌만 요약 + 출처 링크. 못 찾으면 비워 둠(지어내지 않음)
  reportsAt: '2026-12-14 20:10 — 공개 게시판 2곳(더피싱 선상 조황·바낙 점주조황) 12/12~12/14 글 33개 제목 확인, 마릿수가 적힌 글 3개',
  reportStat: { checked: 33, withCount: 3 },   // 열어 본 글 수 · 마릿수가 적힌 글 수
  reports: [
    { day: '2026-12-14', region: '고흥', port: '외나로도', sp: '참돔(타이라바)', count: '200수 넘게(업체 글 제목)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047440' },
    { day: '2026-12-14', region: '서산', port: '삼길포', sp: '우럭·농어', count: '합계 150마리, 농어 8마리(업체 글 제목)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047444' },
    { day: '2026-12-13', region: '보령', port: '오천항', sp: '쭈꾸미', count: '80수 이상(업체 글 제목)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047422' },
    { day: '2026-12-10', region: '고흥', port: '외나로도', sp: '쭈꾸미', count: '최고 80여 수(업체 글 제목)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047186' },
    { day: '2026-12-07', region: '고흥', port: '외나로도', sp: '쭈꾸미', count: '최고 80여 수(업체 글 제목)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2047029' },
  ],
  // 조황 글 목록(링크만 — 내용 복사 안 함). 마릿수는 글을 열어 확인
  reportLinks: [
    { title: '세계일보 12/4 — 제철 방어·대구 낚시(고성 공현진·강릉 주문진·삼척 임원 대구, 포항 양포 방어·삼치 출항 시간·요금, 마릿수 없음)', url: 'https://www.segye.com/newsView/20261204505688', region: '동해' },
    { title: '더피싱 선상 조황 게시판 — 12/12~14 인천남항·오이도·전곡항 우럭, 마검포·당암포 낙지, 홍원항·방포항·오천항 우럭·광어 다운샷, 진도 서망항 농어 타이라바 글(마릿수 없는 글이 대부분)', url: 'https://thefishing.kr/gallery/ship.php', region: '서해' },
    { title: '조황센터 — 물때와 조황 검색', url: 'https://us-in.io/fishing-result', region: '전국' },
    { title: '바낙 점주조황 — 12/12~14 창원·통영·고성·사천 감성돔(흘림, 40~50cm대 글), 사천 쭈꾸미·문어 글(마릿수 없음)', url: 'https://banak.co.kr/board/board.jsp', region: '남해' },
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
  gearAt: '2026-12-14 검색 — 다이와 신제품 목록에서 12월 발매 계류 낚싯대 1개 새로 확인 · 공모전은 오늘(12/14) 마감',
  gear: [
    { kind: '이벤트', title: '『26 토너먼트』 ISO 릴 4개 모델 회수·무상 점검 안내', who: '한국다이와', when: '2026-11-24 공지 · 점검 후 출하 12/18 예정', note: '11월 발매 제품 중 4개 모델, 예방 차원의 무상 점검(공지: 실제 낚시에는 영향 없음). 갖고 계시면 공지에서 모델 확인 후 고객센터로.', url: 'https://www.daiwa.com/kr/news/2026/20261124', checked: '2026-12-14' },
    { kind: '이벤트', title: '2026년 건전한 낚시문화 콘텐츠 공모전(영상·수필) — 오늘(12/14) 접수 마감', who: '해양수산부 주최 · 한국어촌어항공단 주관', when: '2026-11-23 ~ 2026-12-14', note: '총상금 2,000만 원(부문별 대상 500만 원). 공고문대로 이메일 접수 — 자세한 내용은 공고 페이지에서 확인하세요.', url: 'https://www.all-con.co.kr/view/contest/545358?device=pc', checked: '2026-12-14' },
    { kind: '신제품', title: '텐카라 X LT 33 — 2026년 12월 발매 계류(민물) 낚싯대', who: '다이와 코리아', when: '2026-12', note: '공식 제품 페이지에 12월 발매로 표기(길이 3.33m, 일본 희망소비자가 표기). 바다낚시용은 아니에요.', url: 'https://www.daiwa.com/kr/product/3c3sj6k', checked: '2026-12-14' },
    { kind: '신제품', title: '2026년 12월 신제품 — 스티즈 BF TW 파워튠·질리언 SV TW 100(베이트 릴), 엑스퍼트 제로 TT 커스텀(계류 로드) 등', who: '다이와 코리아', when: '2026-12', note: '공식 신제품 목록(일본 희망소비자가 표기). 12월은 배스·계류 제품이 많아요.', url: 'https://www.daiwa.com/kr/product/newproductlist', checked: '2026-12-07' },
    { kind: '신제품', title: '2026 가을·겨울 신제품 특설 페이지(일본) — 선상 지깅 릴 등', who: '시마노', when: '2026 AW', note: '일본 발표 자료라 국내 출시·가격은 수입사에서 확인하세요(11/23 확인 내용).', url: 'https://fish.shimano.com/ja-JP/product/new_product/2026aw.html', checked: '2026-11-23' },
    { kind: '이벤트', title: '대회·이벤트 공지 게시판', who: '다이와 코리아', when: '상시', note: '공식 이벤트·대회 공지(12/7 확인: 진행 중인 이벤트 없음, 모두 완료).', url: 'https://www.daiwa.com/kr/competition_event', checked: '2026-12-07' },
  ],
  gearNote: '국내 중소 제조사(조구사·로드 공방 등)의 12월 신제품·이벤트는 아직 공식 글로 확인된 것이 없어요(12/14 다시 검색). 조황 게시판의 선비 이벤트 글은 업체 광고라 넣지 않았어요. 낚시점·제조사가 직접 알려 주면 확인 후 올립니다.',

  // 선상·낚시 대회 (주최 측 공지·지자체 보도자료로 확인된 것만, 없으면 빈 배열)
  //   { title, region, where, start: "YYYY-MM-DD", end: "YYYY-MM-DD", apply: ["접수 시작", "접수 마감"], note, img } — 기간·접수 기간을 꼭 넣음
  tournaments: [],
  tournamentNote: '이번 주(12/14~20) 확인된 국내 선상낚시 대회가 없습니다. 해양수산부 「건전한 낚시문화 콘텐츠 공모전」은 오늘(12/14) 접수 마감이에요(🛒 신제품·이벤트 칸). 주최 측·선장님이 등록하면 지역별로 함께 홍보됩니다.',

  // 지역 행사 (한국관광공사 TourAPI · 2026-12-14 검색: 이번 주(12/14~20) 진행·시작 + 다가오는 바닷가 행사)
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
    { id: '3315407', title: '2026 제5차 제물포웨이브마켓', addr: '인천 제물포구 월미로 33 (북성동1가)', start: '2026-12-19', end: '2026-12-20', lat: 37.4761, lon: 126.6147, tel: '010-9265-3796', img: 'https://tong.visitkorea.or.kr/cms/resource/34/4188834_image2_1.jpg', tags: ['바다', '먹거리', '가족'], upcoming: true },
    { id: '3434800', title: '온천천 빛축제', addr: '부산 동래구 온천천로 151 온천천 일원', start: '2026-12-18', end: '2027-02-10', lat: 35.2059, lon: 129.0790, tel: '051-550-6642', img: 'https://tong.visitkorea.or.kr/cms/resource/92/4185492_image2_1.jpg', tags: ['가족', '야간', '힐링'], upcoming: true },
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
    { title: '보령 오천항 새벽 출조(쭈꾸미·우럭) + 대천겨울바다사랑축제 미리 보기', region: '보령', event: '3067459', why: '12/13 계산 보령 93 — 새벽 4~10시가 좋았고, 13일 오천항 쭈꾸미 80수 이상 글도 있었어요. 12/24~27 대천 겨울바다사랑축제와 엮으면 성탄 가족 코스가 돼요. 출조 날 아침 지수로 다시 확인하세요.' },
    { title: '당진·서산·인천 새벽 출조 + 월미도 크리스마스 마켓', region: '인천', event: '3522322', why: '12/13 계산 당진 93·인천·서산 91, 새벽 5~11시가 좋았어요(삼길포 우럭·농어 150마리 글). 월미로 빈티지 크리스마스 마켓은 12/20까지, 같은 자리 제물포웨이브마켓은 12/19~20이에요.' },
    { title: '강진·장흥 오후 출조 + 함평 겨울빛축제(12/18부터)', region: '강진', event: '3432658', why: '12/13 계산 강진 95·장흥 92, 오전 11시~오후 5시가 좋았어요. 남쪽 고흥 외나로도에서는 참돔 타이라바 200수 넘는 글도 올라왔어요. 함평 겨울빛축제는 12/18~31 저녁 나들이로 좋아요.' },
    { title: '동해안은 쉬는 날 — 강릉 로컬 푸드 팝업스토어', region: '강릉', event: '4185155', why: '12/13 계산 동해 5·강릉 8·기장 0·삼척 20, 파고 2~2.5m로 동해안 출조는 쉬는 게 좋아요. 강릉 시내 로컬 푸드 팝업스토어(12/27까지)로 가족 나들이를 바꿔 보세요.' },
  ],
};
