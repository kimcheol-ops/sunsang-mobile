/* 오늘의 바다 소식 — 하루치 콘텐츠 데이터 (daily-sea-content 스킬이 매일 이 파일만 새로 씁니다)
 * 규칙: 행사 사진은 한국관광공사 TourAPI 이미지만(출처 표기), 조과 사진은 앱 사용자·선장이 올린 것만.
 *       확인되지 않은 항목은 sample:true 로 표시하고 화면에 '예시'로 보입니다.
 */
window.TODAY_DATA = {
  date: '2026-12-02',
  collectedAt: '2026-12-02 20:30',
  scoreDay: '2026-12-03',
  // 출조 지수(PC 2026-12-02 20:08 계산 · 기상청 단기예보, 모바일과 같은 공식) — 지역명: [지수, 등급, 최적 시간]
  scores: { 고성: [92, '양호', '04:00–07:59'], 통영: [91, '양호', '04:00–07:59'], 사천: [90, '양호', '04:00–07:59'], 창원: [87, '양호', '04:00–07:59'], 영덕: [86, '양호', '08:00–11:59'], 인천: [85, '양호', '10:00–15:59'], 남해: [83, '양호', '04:00–07:59'], 거제: [83, '양호', '04:00–07:59'], 부산: [82, '양호', '04:00–07:59'], 포항: [82, '양호', '09:00–09:59'], 울산: [80, '양호', '04:00–06:59'], 서귀포: [76, '양호', '04:00–08:59'], 무안: [72, '보통', '09:00–10:59'], 목포: [69, '보통', '07:00–08:59'], 부안: [68, '보통', '08:00–09:59'], 여수: [67, '보통', '04:00–07:59'], 보령: [66, '보통', '08:00–10:59'], 태안: [63, '보통', '조건 충족 없음'], 서천: [63, '보통', '08:00–09:59'], 강릉: [51, '보통', '08:00–09:59'], 군산: [37, '주의', '조건 충족 없음'] },

  // 조과: 오늘 올라온 것이 없으면 이번 주(7일)를 보여 줍니다. source: 휴대폰 수첩 / 선장 등록 / 조황 수첩 / 사용자 직접
  // 공개 조황 요약(⑤-2): 공개 글에서 어디·어종·마릿수·봉돌만 요약 + 출처 링크. 못 찾으면 비워 둠(지어내지 않음)
  reportsAt: '2026-12-02 검색 — 날짜·장소·어종·마릿수가 함께 확인된 공개 글 1건(업체 글 기준), 나머지는 마릿수가 없어 목록 링크만',
  reportStat: { checked: 4, withCount: 1 },   // 열어 본 글 수 · 마릿수가 적힌 글 수
  reports: [
    { day: '2026-12-02', region: '당진', port: '한진포구', sp: '우럭', count: '1인 몇 마리~15수 이상(사람마다 다름, 업체 글)', sinker: '', url: 'https://thefishing.kr/gallery/ship.php?list=1&page=1&wr_uid=2046580' },
  ],
  // 조황 글 목록(링크만 — 내용 복사 안 함). 마릿수는 글을 열어 확인
  reportLinks: [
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
  gearAt: '2026-12-02 검색',
  gear: [
    { kind: '신제품', title: '2026년 12월 신제품 — 쇼어라인 샤이나 SL(쇼어지깅 루어), 질리언 SV TW 100(베이트 릴) 등', who: '다이와 코리아', when: '2026-12', note: '공식 신제품 목록(희망소비자가 표기). 12월은 배스·계류 제품이 많아요.', url: 'https://www.daiwa.com/kr/product/newproductlist', checked: '2026-12-02' },
    { kind: '신제품', title: '2026 가을·겨울 신제품 특설 페이지(일본) — 선상 지깅 릴 등', who: '시마노', when: '2026 AW', note: '일본 발표 자료라 국내 출시·가격은 수입사에서 확인하세요(12/2에는 페이지를 다시 열지 못해 11/23 확인 내용).', url: 'https://fish.shimano.com/ja-JP/product/new_product/2026aw.html', checked: '2026-11-23' },
    { kind: '이벤트', title: '대회·이벤트 공지 게시판', who: '다이와 코리아', when: '상시', note: '공식 이벤트·대회 공지(12/2 확인: 진행 중인 이벤트 없음).', url: 'https://www.daiwa.com/kr/competition_event', checked: '2026-12-02' },
  ],
  gearNote: '국내 중소 제조사(조구사·로드 공방 등)의 12월 신제품·이벤트는 아직 공식 글로 확인된 것이 없어요. 낚시점·제조사가 직접 알려 주면 확인 후 올립니다.',

  // 선상·낚시 대회 (주최 측 공지·지자체 보도자료로 확인된 것만, 없으면 빈 배열)
  //   { title, region, where, start: "YYYY-MM-DD", end: "YYYY-MM-DD", apply: ["접수 시작", "접수 마감"], note, img } — 기간·접수 기간을 꼭 넣음
  tournaments: [],
  tournamentNote: '이번 주 확인된 국내 선상낚시 대회가 없습니다. 주최 측·선장님이 등록하면 지역별로 함께 홍보됩니다.',

  // 지역 행사 (한국관광공사 TourAPI · 2026-11-30~12-06 이번 주 진행·시작 + 다가오는 바닷가 행사)
  events: [
    { id: '3576410', title: '광복로 겨울빛 트리축제', addr: '부산 중구 광복로 72-1 광복로·광복중앙로 일원', start: '2026-12-04', end: '2027-01-31', lat: 35.0986, lon: 129.0327, tel: '051-600-4085', img: 'https://tong.visitkorea.or.kr/cms/resource/83/4182583_image2_1.JPG', tags: ['가족', '야간'] },
    { id: '2048902', title: '해운대 빛축제', addr: '부산 해운대구 구남로·해운대해수욕장 일원', start: '2026-11-28', end: '2027-01-10', lat: 35.1592, lon: 129.1615, tel: '051-749-4062', img: 'https://tong.visitkorea.or.kr/cms/resource/41/4155841_image2_1.jpg', tags: ['바다', '가족', '야간'] },
    { id: '4095478', title: '부산브릿지마라톤', addr: '부산 해운대구 APEC로 55 (우동)', start: '2026-12-06', end: '2026-12-06', lat: 35.1691, lon: 129.1360, tel: '070-4111-5620', img: 'https://tong.visitkorea.or.kr/cms/resource/64/4095564_image2_1.png', tags: ['바다', '가족'] },
    { id: '3437916', title: '크리스마스 빌리지 부산 2026', addr: '부산 해운대구 수영강변대로 120 (우동)', start: '2026-11-26', end: '2026-12-25', lat: 35.1710, lon: 129.1270, tel: '070-4680-1718', img: 'https://tong.visitkorea.or.kr/cms/resource/49/4130849_image2_1.png', tags: ['가족', '야간'] },
    { id: '2786391', title: '광안리 M 드론 × 레이저쇼', addr: '부산 수영구 광안해변로 219', start: '2026-01-01', end: '2026-12-31', lat: 35.1538, lon: 129.1185, tel: '051-610-6518', img: 'https://tong.visitkorea.or.kr/cms/resource/97/4163097_image2_1.jpg', tags: ['바다', '가족', '야간'] },
    { id: '1032770', title: '부산국제매직페스티벌', addr: '부산 해운대구 수영강변대로 120', start: '2026-06-28', end: '2026-12-26', lat: 35.1710, lon: 129.1271, tel: '051-626-7002', img: 'https://tong.visitkorea.or.kr/cms/resource/20/4064420_image2_1.jpg', tags: ['가족'] },
    { id: '3522322', title: '오슬로우 빈티지 크리스마스 마켓', addr: '인천 제물포구 월미로 33 (북성동1가)', start: '2026-12-04', end: '2026-12-20', lat: 37.4766, lon: 126.6144, tel: '010-2258-9475', img: 'https://tong.visitkorea.or.kr/cms/resource/24/4136124_image2_1.jpg', tags: ['바다', '먹거리', '가족'] },
    { id: '4144190', title: '2026 인천공항 온-아트 페스티벌', addr: '인천 영종구 공항로 271 (운서동)', start: '2026-12-05', end: '2026-12-05', lat: 37.4477, lon: 126.4522, tel: '02-2138-0094', img: 'https://tong.visitkorea.or.kr/cms/resource/92/4144192_image2_1.jpg', tags: ['가족', '교육'] },
    { id: '3578130', title: '울산 크리스마스 마켓', addr: '울산 남구 대공원로 94 (옥동)', start: '2026-11-27', end: '2026-12-26', lat: 35.5317, lon: 129.2935, tel: '052-271-8701', img: 'https://tong.visitkorea.or.kr/cms/resource/40/4153340_image2_1.jpg', tags: ['먹거리', '가족', '야간'] },
    { id: '4067214', title: '2026 섬 방문의 해 (여수)', addr: '여수시 선어시장길 6 (중앙동)', start: '2026-03-01', end: '2026-12-31', lat: 34.7396, lon: 127.7364, tel: '070-4337-5058', img: 'https://tong.visitkorea.or.kr/cms/resource/13/4067313_image2_1.jpg', tags: ['바다', '교육', '힐링'] },
    { id: '1762432', title: '양평빙송어축제', addr: '경기 양평군 곱다니길 55-2 봉상2리 일원', start: '2026-12-05', end: '2027-03-07', lat: 37.5145, lon: 127.6574, tel: '031-775-5205', img: 'https://tong.visitkorea.or.kr/cms/resource/82/4164382_image2_1.JPG', tags: ['낚시', '가족'] },
    { id: '4088149', title: '발코니 뮤직쇼 앤 스트릿 페스타', addr: '부산 중구 광복로 72-1 광복로 일원', start: '2026-12-12', end: '2026-12-12', lat: 35.0986, lon: 129.0327, tel: '051-780-4151', img: 'https://tong.visitkorea.or.kr/cms/resource/37/4166437_image2_1.jpg', tags: ['가족', '야간'], upcoming: true },
    { id: '2930662', title: '부안 설(雪)숭어축제', addr: '전북 부안군 부안읍 서외리 55-3 부안상설시장 야외주차장', start: '2026-12-11', end: '2026-12-12', lat: 35.7272, lon: 126.7312, tel: '010-4679-3810', img: 'https://tong.visitkorea.or.kr/cms/resource/01/4181801_image2_1.jpg', tags: ['바다', '먹거리', '가족'], upcoming: true },
    { id: '674023', title: '정미년 해맞이 행사 with 주문진 도깨비 불꽃 축제', addr: '강원 강릉시 주문진 도깨비 방파제·경포해변·정동진', start: '2026-12-31', end: '2027-01-01', lat: 37.8052, lon: 128.9067, tel: '033-640-5130', img: 'https://tong.visitkorea.or.kr/cms/resource/77/4175077_image2_1.jpg', tags: ['바다', '가족', '야간'], upcoming: true },
    { id: '141375', title: '간절곶 해맞이', addr: '울산 울주군 서생면 대송리 간절곶', start: '2026-12-31', end: '2027-01-01', lat: 35.3591, lon: 129.3619, tel: '052-980-2236', img: 'https://tong.visitkorea.or.kr/cms/resource/59/4180859_image2_1.jpg', tags: ['바다', '가족', '힐링'], upcoming: true },
    { id: '3432658', title: '함평 겨울빛축제', addr: '함평군 함평읍 곤재로 27 함평엑스포공원', start: '2026-12-18', end: '2026-12-31', lat: 35.0562, lon: 126.5199, tel: '061-320-2247', img: 'https://tong.visitkorea.or.kr/cms/resource/51/4159151_image2_1.jpg', tags: ['가족', '야간', '힐링'], upcoming: true },
    { id: 'up-hwacheon', title: '얼음나라화천 산천어축제', addr: '강원 화천군 화천읍 산천어길 137', start: '2027-01-09', end: '2027-01-31', lat: 38.1126, lon: 127.7099, tel: '1688-3005', img: 'https://tong.visitkorea.or.kr/cms/resource/46/4071246_image2_1.jpg', tags: ['낚시', '가족', '교육'], upcoming: true },
  ],

  // 오늘의 편집 제안 (Claude가 조과·지수·행사를 엮어 고른 코스)
  picks: [
    { title: '인천 낮 출조 + 월미도 크리스마스 마켓(주말)', region: '인천', event: '3522322', why: '12/3 인천 지수 85, 오전 10시~오후 4시가 좋습니다. 12/4부터 월미로에서 빈티지 크리스마스 마켓이 열려 주말 가족 나들이와 묶기 좋아요.' },
    { title: '부산 새벽 출조 + 광복로 겨울빛 트리축제', region: '부산', event: '3576410', why: '12/3 부산 지수 82, 새벽 4~8시가 좋습니다. 12/4부터 광복로에서 트리축제가 열려 저녁 코스로 엮을 수 있어요.' },
    { title: '군산은 쉬는 날 — 12/11 부안 설숭어축제 미리 계획', region: '군산', event: '2930662', why: '12/3 군산 지수 37(주의, 바람 최대 9.7m/s). 무리하지 말고 쉬면서, 12/11~12 부안 설숭어축제 나들이를 계획해 보세요.' },
  ],
};
