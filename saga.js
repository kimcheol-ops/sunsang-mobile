/* 🧜 물결이 모험 (시즌 1 「꺼진 등대」 1~5화 · 시즌 2 「첫 출조 대작전」 6화~ 매일 한 화) — 만화 한 화를 보고 → 그 화 게임을 깨면 → 다음 화가 열리는 연재 (2026-11-26)
 * PC 「섬 · 바다 속」 탭 · 휴대폰 앱 · 바다 조황 수첩 공용. 그림은 comic3d.js(이 앱 고유 캐릭터), 게임은 코드로 그림.
 * 기록(진행·별)은 이 기기 브라우저에만 저장. 외부 서비스·결제 없음.
 * 쓰는 법: Saga.view(el) → 멈춤 함수 반환
 */
(function () {
  'use strict';
  const KEY = 'saga.s1';
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // [제목, [칸: [그림 키, 말]]×4, 한 줄 교훈, 게임 id, 게임 이름, 게임 설명]
  const EP = [
    ['등대가 꺼진 밤', [
      ['night', '바로: 물결아! 등대 불이 꺼졌어. 고깃배들이 항구를 못 찾고 있어!'],
      ['mermaid', '물결이: 등대지기 할아버지가 편찮으셔서 그래. 오늘 밤은 우리가 배들을 안내하자!'],
      ['boat', '물결이: 어두운 밤엔 부표 두 개 사이가 안전한 길이야. 바위 쪽으론 절대 가지 마.'],
      ['ok', '물결이: 천천히, 불빛을 따라서! 그리고 내일은 등대를 고치러 가자.']],
      '밤바다는 부표 사이 안전한 길로, 천천히 다녀요.', 'buoy', '🚤 밤바다 길 안내', '부표 두 개 사이로 배를 몰아 10개 문을 지나요. 바위는 피하세요. (← → 키 · 화면을 누른 채 좌우로)'],
    ['그물에 걸린 바다거북', [
      ['trash', '물결이: 큰일이야! 등대 가는 길에 바다거북이 버려진 그물에 걸렸어!'],
      ['angler', '바로: 제가 건질게요! 그런데 물고기 친구들은 다치지 않게 조심조심…'],
      ['clean', '바로: 그물·끊어진 줄·비닐·캔까지 다 건졌어요! 배에 싣고 가서 버릴게요.'],
      ['ok', '물결이: 거북이가 고맙대! 쓰레기를 되가져가면 바다 친구들이 살아.']],
      '쓰레기·끊어진 줄은 바다에 버리지 않고 꼭 되가져가요.', 'clean', '🤿 바다 청소 잠수', '40초 안에 쓰레기 15개를 눌러 건져요. 물고기·거북이는 누르지 마세요!'],
    ['너울이 몰려온다', [
      ['boat', '바로: 와, 바다가 잔잔하다~ 등대 섬까지 금방이겠어요!'],
      ['wave', '(갑자기 저 멀리서 큰 너울이 철썩!)'],
      ['mermaid', '물결이: 모두 구명조끼! 배 가운데로 와서 낮은 자세로 손잡이를 꽉 잡아!'],
      ['ok', '물결이: 휴, 다 같이 무사해! 구명조끼는 너울이 오기 전에 입는 거야.']],
      '배에서는 늘 구명조끼, 너울이 오면 배 가운데에서 낮은 자세로.', 'swell', '🌊 너울 버티기', '먼저 승객 5명에게 구명조끼를 입히고(누르기), 너울이 표시 칸에 닿을 때 「꽉 잡기!」를 눌러요.'],
    ['물때의 문', [
      ['flat', '물결이: 등대 부품은 저 작은 섬에 있대. 물이 빠지면 바닷길이 열려!'],
      ['tide', '바로: 그런데 물이 다시 들어오면 섬에 갇히겠어요…'],
      ['mermaid', '물결이: 그래서 물때를 봐야 해. 물이 낮은 시간 안에 갔다가 돌아오자.'],
      ['ok', '물결이: 부품 찾았다! 물이 차오르기 전에 넉넉하게 돌아왔어.']],
      '바닷길·갯벌은 물때를 확인하고, 물이 들기 전에 넉넉히 돌아와요.', 'tide', '⏰ 물때 퍼즐', '물 높이 그래프를 보고 출발 시각을 골라요. 가고·찾고·오는 2시간 30분 동안 물이 선 아래여야 해요. (낮 시간만)'],
    ['다시 켜진 불빛', [
      ['night', '바로: 부품을 끼웠어요! 그런데 불빛 신호 순서를 맞춰야 켜진대요.'],
      ['mermaid', '물결이: 등대마다 깜빡이는 방식이 달라. 배들은 그걸 보고 어느 등대인지 알아.'],
      ['sun', '(등대가 다시 반짝! 고깃배들이 줄지어 항구로 돌아온다)'],
      ['ok', '물결이: 해냈다! 바다에서 위급할 땐 119! 시즌 1 끝, 또 만나!']],
      '바다에서도 육지에서도 위급하면 119(해경에 이어 줘요).', 'lamp', '💡 등대 불빛 기억하기', '등대 불빛이 켜지는 순서를 기억해서 똑같이 눌러요. 6개까지 맞히면 등대가 켜져요.'],
    // ── 시즌 2 「첫 출조 대작전」 (2026-11-27~, 매일 한 화) ──
    ['출조 전날 밤', [
      ['angler', '새봄: 바로 형! 나 내일 처음으로 배낚시 가! 뭘 챙겨야 해?'],
      ['mermaid', '물결이: 먼저 바다 날씨랑 주의보부터 확인! 주의보가 뜨면 배가 못 나가거나 미뤄져.'],
      ['boat', '바로: 구명조끼, 신분증, 물, 모자, 미끄럽지 않은 신발! 배에 탈 때 승선 명부를 쓰고 신분증을 확인하거든.'],
      ['ok', '물결이: 쓰레기봉투도 꼭! 바닷바람은 차가우니 겉옷도 하나 더 챙기자.']],
      '출조 전날엔 바다 날씨·주의보 확인, 구명조끼·신분증·물·쓰레기봉투 챙기기.', 'pack', '🎒 출조 가방 싸기', '30초 안에 바다에 꼭 필요한 물건 8개를 눌러 가방에 넣어요. 위험하거나 바다에 맞지 않는 물건은 넣지 마세요! 마지막엔 날씨 문제가 나와요.'],
    ['배에 오르는 순서', [
      ['boat', '새봄: 와, 배다! 얼른 올라타서 제일 좋은 자리 잡을래!'],
      ['mermaid', '물결이: 잠깐! 배에 오를 때도 순서가 있어. 먼저 승선 명부를 쓰고 신분증을 보여 드려.'],
      ['angler', '바로: 구명조끼를 입고, 선장님 안전 안내를 끝까지 들어. 배 위에서는 뛰지 말고 손잡이를 잡고 걸어.'],
      ['ok', '물결이: 낚싯바늘은 통에 넣어 두고, 뱃전에는 걸터앉지 않기! 이제 출발~']],
      '배에 오를 땐 명부·신분증 → 구명조끼 → 안전 안내 순서, 배 위에선 뛰지 않기.', 'board', '⛴ 승선 순서 맞히기', '배에 오르는 순서대로 카드를 눌러요(틀리면 하트가 줄어요). 다음엔 배 위 그림 카드 중 위험한 행동 4개를 찾아요.'],
    ['첫 입질!', [
      ['angler', '새봄: 찌가 흔들려! 지금 당겨?'],
      ['mermaid', '물결이: 파도에 살랑살랑 흔들리는 거랑 물고기가 무는 건 달라. 찌가 쏙 잠길 때 챔질!'],
      ['boat', '바로: 던지기 전엔 뒤에 사람이 없는지 꼭 보고, 바늘 뺄 땐 장갑 끼고 집게로 천천히.'],
      ['fish', '새봄: 잡았다! 내 인생 첫 물고기!']],
      '찌가 쏙 잠길 때 챔질, 던지기 전 뒤 확인, 바늘은 장갑·집게로.', 'bite', '🎣 찌 보고 챔질', '찌를 잘 보다가 쏙 잠길 때만 「챔질!」을 눌러요(스페이스 키도 돼요). 파도에 살짝 흔들릴 때 누르면 실수예요. 입질 6번 중 4번 이상 걸면 성공!'],
    ['작은 물고기는 돌려보내요', [
      ['fish', '새봄: 이번엔 손바닥보다 작은 물고기가 잡혔어!'],
      ['mermaid', '물결이: 물고기마다 잡으면 안 되는 크기와 시기가 정해져 있어. 작으면 바다로 돌려보내자.'],
      ['release', '바로: 손에 물을 적시고 살살 잡아서, 물 가까이에서 놓아 줘.'],
      ['ok', '물결이: 다 자라면 알을 낳아 친구들이 많아져. 진짜 기준 길이는 「도감」에서 꼭 확인해!']],
      '작은 물고기는 놓아주고, 어종별 기준 길이·금어기는 도감에서 확인해요.', 'measure', '📏 재고 놓아주기', '자에 물고기 길이가 나와요. 기준보다 작으면 「놓아주기」, 크면 「담기」를 눌러요. 게임 속 기준 길이는 연습용이에요.'],
    ['무사히 집으로', [
      ['sun', '(해가 기울고, 배가 항구로 돌아온다)'],
      ['clean', '바로: 앉았던 자리 쓰레기, 끊어진 줄, 쓰던 바늘까지 다 모으자!'],
      ['mermaid', '물결이: 바늘은 다치지 않게 통에 담아 가져가. 집에 갈 때 졸리면 꼭 쉬었다 가기!'],
      ['ok', '새봄: 첫 출조 대성공! 다음엔 내가 친구한테 알려 줄래! (시즌 2 끝)']],
      '돌아갈 땐 쓰레기·줄·바늘 되가져가기, 졸리면 쉬었다 운전해요.', 'sort', '♻️ 항구 분리수거', '배에서 모은 물건이 하나씩 나와요. 알맞은 통을 눌러요. 바늘처럼 날카로운 건 「바늘 통」에! (분리 기준은 사는 곳 안내를 따라요)'],
    // ── 시즌 3 「바닷가 안전 탐험대」 (2026-11-27) ──
    ['갯벌의 물때', [
      ['flat', '새봄: 물이 쫙 빠졌어! 저 멀리까지 조개 캐러 가자!'],
      ['tide', '물결이: 잠깐! 갯벌은 물때부터 봐야 해. 밀물은 생각보다 훨씬 빨리, 옆과 뒤에서도 차올라.'],
      ['mermaid', '물결이: 물이 빠진 갯고랑은 물이 들면 제일 먼저 깊어져. 너무 멀리 가지 말고, 물이 들기 전에 넉넉히 나오자.'],
      ['ok', '바로: 정해진 체험장 안에서, 알람 맞추고, 시간 되면 바로 나오기! 약속!']],
      '갯벌은 물때 확인, 멀리 가지 않기, 물이 들기 전에 넉넉히 나오기.', 'mud', '🐚 밀물 전에 돌아오기', '갯벌에서 조개를 눌러 모아요. 물이 차오르기 전에 「돌아가기」를 눌러야 해요! 조개 5개 이상 모으고 일찍 나올수록 별이 많아요.'],
    ['테트라포드는 위험해', [
      ['wave', '새봄: 방파제 끝 큰 콘크리트 블록 위에 올라가면 물고기가 더 많대!'],
      ['mermaid', '물결이: 그건 테트라포드야. 둥글고 미끄러워서 틈 사이로 떨어지면 혼자서는 못 나와.'],
      ['angler', '바로: 출입 금지 표지가 있으면 절대 들어가지 않기. 난간 있는 정해진 자리에서 구명조끼 입고 낚시하자.'],
      ['ok', '물결이: 그리고 혼자 말고 꼭 둘 이상 함께!']],
      '테트라포드·출입 금지 구역엔 올라가지 않고, 정해진 자리에서 둘 이상 함께.', 'zone', '🚧 여기서 낚시해도 될까?', '장소 카드를 보고 「괜찮아요」 또는 「위험해요」를 골라요. 카드마다 6초 안에 골라야 해요.'],
    ['갯바위의 너울', [
      ['wave', '(갯바위에 갑자기 큰 너울이 철썩 올라온다!)'],
      ['mermaid', '물결이: 갯바위는 젖은 곳·초록 이끼가 아주 미끄러워. 마른 바위만 골라 디뎌.'],
      ['angler', '바로: 바다를 등지지 말고, 미끄럼 막는 신발과 구명조끼! 파도가 바위를 넘으면 바로 높은 곳으로.'],
      ['ok', '새봄: 마른 바위만 밟고 무사히 올라왔어!']],
      '갯바위에선 마른 바위만 딛고, 바다를 등지지 말고, 너울이 넘치면 바로 물러나요.', 'rock', '🪨 마른 바위 디디기', '아래에서 위로 한 칸씩 올라가요. 지금 칸 바로 위나 옆 대각선 칸만 갈 수 있어요. 회색 마른 바위만 밟고, 젖은 바위·초록 이끼는 피해요.'],
    ['겨울 바다와 구명환', [
      ['night', '새봄: 으, 겨울 바다는 바람이 너무 차가워…'],
      ['mermaid', '물결이: 겨울엔 옷을 여러 겹, 젖으면 바로 갈아입기. 손발이 떨리면 따뜻한 곳에서 쉬자.'],
      ['boat', '바로: 누가 물에 빠지면 직접 뛰어들지 말고, 크게 알리고 119 신고! 구명환이나 물에 뜨는 걸 던져 줘.'],
      ['ok', '물결이: 구조는 「알리고·신고하고·던지기」. 뛰어들면 두 사람 다 위험해져.']],
      '물에 빠진 사람을 보면 뛰어들지 말고 알리고, 119 신고, 뜨는 것을 던져요.', 'rescue', '🛟 구명환 던지기', '먼저 문제를 풀고, 움직이는 표시가 친구 위에 올 때 「던지기」를 눌러요(스페이스 키도 돼요). 5번 중 3번 이상 맞히면 성공!'],
    ['바다 친구 지키기', [
      ['fish', '새봄: 어, 바닷가에 바다거북이 다친 채로 있어!'],
      ['mermaid', '물결이: 만지거나 데려가지 말고, 그대로 두고 119에 알리자. 다친 바다 동물은 전문가가 돌봐야 해.'],
      ['clean', '바로: 버려진 그물·낚싯줄이 바다 친구들을 다치게 해. 우리가 쓰레기를 되가져가는 이유야.'],
      ['ok', '물결이: 바닷가 안전 탐험대, 시즌 3 끝! 모두 무사히, 바다 친구들도 무사히!']],
      '다친 바다 동물은 만지지 말고 119에 알리고, 그물·줄은 꼭 되가져가요.', 'friends', '🐢 바다 친구 짝 맞추기', '카드를 두 장씩 뒤집어 같은 바다 친구를 찾아요. 적게 뒤집을수록 별이 많아요. 마지막에 문제가 하나 나와요.'],
    ['하늘이 알려 주는 출조 날씨', [
      ['sun', '새봄: 내일 하늘이 맑대! 그럼 바다낚시 가도 되겠지?'],
      ['mermaid', '물결이: 하늘만 보면 안 돼. 바다에선 바람 세기(풍속)와 물결 높이(파고)를 꼭 봐야 해.'],
      ['wave', '바로: 이 앱은 풍속 7m/s나 파고 1.5m를 넘으면 「주의」로 알려 줘. 초보는 그날 쉬는 게 좋아.'],
      ['ok', '물결이: 풍랑주의보 같은 기상특보가 나오면 배가 나가지 않아. 출조 전날과 아침에 공식 예보를 다시 보자!']],
      '맑아도 풍속·파고·특보를 보고, 주의 수준이면 출조를 미뤄요.', 'sky', '🌤️ 출조할까 쉴까', '예보 카드를 보고 「가요」나 「쉬어요」를 골라요. 풍속 7m/s 미만·파고 1.5m 미만·특보 없음이면 가도 돼요. 마지막에 문제가 하나 나와요.'],
    ['안개가 낀 아침', [
      ['boat', '새봄: 어? 바다가 하얗게 변했어. 앞이 하나도 안 보여!'],
      ['mermaid', '물결이: 바다 안개야. 1km 앞도 안 보일 만큼 짙으면 안개라고 불러. 이럴 땐 배가 못 나갈 수도 있어.'],
      ['angler', '바로: 바다에서 만나면 속도를 줄이고, 불을 켜고, 소리를 잘 들어야 해. 우리는 구명조끼 입고 자리에 앉아 있자.'],
      ['ok', '물결이: 안개는 걷힐 때까지 기다리면 돼. 선장님과 해경 안내를 따르면 안심!']],
      '안개가 끼면 서두르지 말고 천천히, 선장님·해경 안내에 따라 기다려요.', 'fog', '🌫️ 안개 속 조심조심', '위·아래·옆으로 한 칸씩 움직여 항구(⚓)까지 가요(화면 누르기 · 화살표 키). 숫자는 둘레 여덟 칸에 숨은 바위 수예요. 「소리 듣기」로 바로 옆 네 칸을 살필 수 있어요.'],
    ['천둥이 들리면', [
      ['night', '새봄: 저 멀리 번쩍! 그런데 소리는 한참 뒤에 들려.'],
      ['mermaid', '물결이: 빛은 바로 오고 소리는 1초에 약 340m를 가. 번쩍하고 3초 뒤 쾅이면 약 1km 떨어진 곳이야.'],
      ['angler', '바로: 천둥이 들리면 번개가 닿을 만큼 가까운 거야. 낚싯대는 바로 내려놓고, 배에선 선실로 들어가자.'],
      ['ok', '물결이: 마지막 천둥이 그치고도 30분은 기다렸다가 다시 나가자. 서두르지 않는 게 낚시꾼의 실력!']],
      '천둥이 들리면 낚싯대를 내려놓고 실내·선실로, 그친 뒤 30분 기다려요.', 'thunder', '⚡ 번쩍, 몇 초 뒤 쾅?', '번개가 번쩍이면 「쾅」이 들릴 때까지 초를 세어 거리를 맞혀요(3초 ≈ 1km). 마지막에 문제가 하나 나와요.'],
    ['날씨에 맞춘 출조 계획', [
      ['sun', '새봄: 이번 주말엔 꼭 낚시 가고 싶어! 뭐부터 하면 돼?'],
      ['mermaid', '물결이: 전날 예보를 보고, 출발하는 아침에 한 번 더 봐. 날씨는 하루 사이에도 바뀌거든.'],
      ['boat', '바로: 집에는 어디로 가서 언제 오는지 알려 두고, 바다에선 선장님이 「오늘은 못 나가요」하면 그 말을 따르자.'],
      ['ok', '물결이: 계획을 세우고, 다시 확인하고, 안 되면 미루는 것. 그게 시즌 4의 날씨 박사 약속이야!']],
      '전날·당일 아침 예보 확인 → 집에 일정 알리기 → 선장님 결정 따르기.', 'plan', '🗓️ 출조 계획 순서 맞히기', '출조 준비를 순서대로 눌러요. 다 맞히면 「이럴 땐?」 문제 4개가 나와요.'],
    ['먼바다에서 오는 너울', [
      ['sun', '새봄: 오늘은 바람이 하나도 없네! 방파제 끝에서 낚시하자.'],
      ['wave', '(잔잔하던 바다에 갑자기 큰 물결이 줄지어 밀려온다!)'],
      ['mermaid', '물결이: 너울이야. 먼바다의 센 바람이 만든 물결이 멀리까지 와서, 바람이 약한 날에도 갑자기 크게 넘칠 수 있어.'],
      ['ok', '바로: 그래서 바람만 보지 말고 파고와 너울 안내도 보고, 방파제 끝·물가에서 떨어지는 거야. 시즌 4 끝! 우리 모두 바다 날씨 박사!']],
      '바람이 약해도 너울은 올 수 있어요. 파고·너울 안내를 보고 물가에서 떨어져요.', 'far', '🌊 먼바다 너울 살피기', '먼바다(왼쪽)에서 큰 너울(🌊)이 다가와요. 방파제(오른쪽)에 닿기 전에 「높은 안쪽」으로 물러나고, 잔물결일 땐 물가에서 낚시해요(↑·↓ 키). 마지막에 문제가 하나 나와요.'],
    ['배 멀미를 이기는 법', [
      ['boat', '새봄: 이번 주말엔 엄마 아빠랑 배낚시! 그런데 지난번엔 멀미 때문에 너무 힘들었어…'],
      ['mermaid', '물결이: 배는 가운데가 덜 흔들려. 낮고 가운데 자리에 앉아서 먼 수평선을 바라보면 훨씬 나아.'],
      ['angler', '바로: 전날 푹 자고, 빈속이나 배부른 상태는 피하자. 멀미약은 약 설명서에 적힌 시간에 맞춰 미리 먹어야 해.'],
      ['ok', '물결이: 배 안에서 휴대폰을 오래 보면 더 어지러워. 시즌 5 「가족 바다 나들이」 시작이야!']],
      '멀미는 배 가운데 자리, 먼 수평선 보기, 푹 자고 알맞게 먹기로 줄여요.', 'seasick', '🤢 멀미 없는 자리 찾기', '먼저 배에서 가장 덜 흔들리는 자리를 골라요. 그다음 멀미에 좋은 행동과 나쁜 행동을 나눠요.'],
    ['아이 구명조끼는 꼭 맞게', [
      ['boat', '새봄: 동생도 구명조끼 입었어! 그런데 좀 헐렁한 것 같아…'],
      ['mermaid', '물결이: 구명조끼는 몸무게에 맞는 크기여야 해. 크면 물에 빠졌을 때 쑥 벗겨질 수 있어.'],
      ['angler', '바로: 끈은 전부 잠그고, 아이용은 다리 사이로 지나는 끈(가랑이 끈)도 꼭 채워. 어깨를 잡고 들어 봤을 때 턱 위로 올라오면 다시 조여야 해.'],
      ['ok', '물결이: 어른이 먼저 입고 아이 것을 확인해 주기! 가족 나들이 약속 둘째!']],
      '구명조끼는 몸무게에 맞는 크기로, 끈을 모두 잠그고 들어 봐서 턱 위로 올라오지 않게.', 'vest', '🦺 꼭 맞는 구명조끼', '먼저 아이들 몸무게에 맞는 구명조끼를 짝지어요. 그다음 입히는 순서를 맞혀요.'],
    ['추운 바다, 따뜻하게', [
      ['wave', '새봄: 겨울 바다 바람이 너무 차가워! 손가락이 얼어서 낚싯줄이 안 잡혀…'],
      ['mermaid', '물결이: 옷은 얇은 걸 여러 겹 입고, 바람 막는 겉옷에 모자·목도리까지! 젖은 장갑은 더 차가우니 여벌로 바꿔.'],
      ['angler', '바로: 따뜻한 물을 조금씩 마시고, 몸이 덜덜 떨리면 낚시를 멈추고 따뜻한 곳에서 쉬어야 해. 술은 몸을 더 차게 만들어.'],
      ['ok', '물결이: 몸이 따뜻해야 오래 즐길 수 있어. 가족 나들이 약속 셋째!']],
      '겨울 낚시는 여러 겹 옷·모자·여벌 장갑, 따뜻한 물. 몸이 떨리면 멈추고 쉬어요.', 'warm', '🧤 체온 지키며 낚시하기', '20초 동안 낚시해요. 체온이 내려가면 따뜻한 물을 마시거나 차에서 쉬고, 장갑이 젖으면 바꿔요(1~4 키). 체온이 바닥나면 실패!'],
    ['잡은 물고기는 신선하게', [
      ['fish', '새봄: 우럭 잡았다! 집에 갈 때까지 양동이에 넣어 둘까?'],
      ['mermaid', '물결이: 바로 얼음 든 아이스박스에! 햇볕 아래 두면 금방 상하고 냄새가 나. 바닷물에 얼음을 섞으면 더 빨리 차가워져.'],
      ['angler', '바로: 넣고 나면 뚜껑은 꼭 닫기. 열어 두면 얼음이 금방 녹아. 얼음이 줄면 미리 채워 두고.'],
      ['clean', '물결이: 집에 가면 바로 손질하고, 아이스박스는 깨끗이 씻어 말리기! 가족 나들이 약속 넷째!']],
      '잡은 물고기는 바로 얼음 든 아이스박스에 넣고 뚜껑을 닫아요. 얼음이 줄면 미리 채워요.', 'cool', '🧊 신선하게 아이스박스', '20초 동안 잡힌 물고기를 아이스박스에 넣어요(1). 넣은 뒤엔 뚜껑을 닫고(3), 얼음이 줄면 채워요(2). 갑판에 오래 둔 물고기는 상해요!'],
    ['온 자리보다 깨끗하게', [
      ['clean', '새봄: 낚시 끝! 이제 집에 가자. 어, 바닥에 끊어진 낚싯줄이 있네?'],
      ['mermaid', '물결이: 버린 낚싯줄과 바늘은 새나 물고기 몸에 감기고 걸려. 작은 조각도 꼭 주워 가 줘.'],
      ['angler', '바로: 미끼 봉지·컵·캔은 가져온 봉투에 담아 집으로! 게나 조개 같은 바다 친구는 그 자리에 그대로 두고.'],
      ['release', '물결이: 온 자리보다 깨끗하게! 가족 나들이 약속 다섯째 — 시즌 5 「가족 바다 나들이」 끝!']],
      '쓰레기는 봉투에 담아 가져가요. 낚싯줄·바늘 조각까지, 바다 친구는 그대로 두고.', 'litter', '🗑️ 내 자리 깨끗하게', '40번의 박자(20초) 동안 칸에 나타나는 쓰레기만 눌러 봉투에 담아요(1~6 키). 게·불가사리·조개는 누르지 말아요.'],
    ['부서지기 전에 주워요', [
      ['trash', '새봄: 해변에 떠밀려 온 페트병이 햇볕에 바래서 바삭바삭해졌어.'],
      ['mermaid', '물결이: 큰 플라스틱은 햇빛과 파도에 부서져서 아주 작은 조각이 돼. 5mm보다 작은 조각을 미세플라스틱이라고 불러.'],
      ['fish', '바로: 작은 조각은 줍기도 어렵고, 물고기가 먹이로 알고 삼킬 수도 있대.'],
      ['clean', '물결이: 그러니까 크게 있을 때 하나 줍는 게 제일 쉬워! 시즌 6 「작은 조각 큰 바다」 첫째 약속!']],
      '플라스틱은 부서지면 작은 조각이 여럿 생겨요. 크게 있을 때 바로 주워요.', 'micro', '🧩 부서지기 전에 줍기', '20초 동안 떠밀려 온 쓰레기를 눌러 주워요(1~9 키). 오래 두면 작은 조각 여러 개로 부서져요 — 조각은 금방 모래에 묻혀요!'],
    ['낚싯줄 한 뭉치의 약속', [
      ['angler', '새봄: 바위틈에 누가 버린 낚싯줄이 엉켜 있어. 봉돌이랑 바늘도 그대로 달렸네!'],
      ['mermaid', '물결이: 낚싯줄은 물속에서 잘 썩지 않아. 새나 물고기가 감기면 혼자서는 풀 수가 없어.'],
      ['fish', '바로: 확 잡아당기면 끊어져서 바다에 남아. 바늘에 찔릴 수도 있으니 장갑 끼고 살살 감자!'],
      ['clean', '물결이: 바늘은 뚜껑 있는 통에, 봉돌은 봉돌 통에, 줄은 봉투에. 시즌 6 둘째 약속!']],
      '쓰고 난 낚싯줄·바늘·봉돌은 나눠 담아 모두 가져가요. 엉킨 줄은 장갑을 끼고 살살 감아요.', 'line', '🧵 엉킨 낚싯줄 감기', '「감기」(스페이스)를 눌러 줄 100을 모두 감아요. 팽팽함이 100이 되면 끊어져요 — 잠깐 쉬면 느슨해져요. 걸린 것은 바늘 통(1)·봉돌 통(2)·줄 봉투(3)에 나눠 담아요. 40초!'],
    ['하얀 알갱이의 정체', [
      ['flat', '새봄: 모래밭에 눈이 왔나 봐! 하얀 알갱이가 반짝반짝해.'],
      ['mermaid', '물결이: 눈이 아니라 스티로폼이야. 낡은 부표나 상자가 햇볕과 파도에 부서지면 이렇게 돼.'],
      ['wave', '바로: 가벼워서 바람만 불어도 날아가고, 물에 떠서 멀리까지 가. 새가 먹이로 알고 먹을 수도 있어!'],
      ['clean', '물결이: 그러니까 큰 덩어리일 때 줍고, 알갱이는 바람을 등지고 뜰채로 모으자. 시즌 6 셋째 약속!']],
      '스티로폼은 잘 부서지고 잘 날아가요. 큰 덩어리일 때 줍고, 스티로폼 상자는 날아가지 않게 묶어 두었다가 가져가요.', 'foam', '⚪ 날아가는 알갱이 뜰채로 막기', '30초 동안 바람에 날리는 스티로폼을 뜰채로 받아요. 줄을 누르거나 ↑↓ 키로 뜰채를 옮겨요. 도요새(🐦)는 바다로 가게 비켜 주세요!'],
    ['함께 주우면 바다가 넓어져요', [
      ['flat', '새봄: 친구들이랑 바닷가 쓰레기 줍기 모임을 열었어! 어디부터 주울까?'],
      ['tide', '물결이: 먼저 물때를 보자. 물이 빠질 때 시작하고, 물이 들어오기 전에 다 같이 돌아오는 거야.'],
      ['trash', '바로: 무거운 건 혼자 들지 말고 함께! 깨진 유리나 주사기, 모르는 통은 만지지 말고 어른께 알리자.'],
      ['clean', '물결이: 장갑 끼고, 신발 신고, 모두 모였는지 세어 보기! 시즌 6 넷째 약속!']],
      '쓰레기 줍기는 물이 빠질 때 함께 해요. 무거운 건 같이 들고, 위험한 건 만지지 말고 알려요.', 'team', '🧤 다 함께 바닷가 줍기', '화살표(또는 칸)로 움직여 쓰레기를 주워요. 🛢️ 큰 것은 친구 둘을 모두 만나야 들 수 있고, ⚠️ 위험한 것은 옆에서 「알리기」(스페이스)로 표시만! 움직일수록 물이 차올라요. ⛺로 돌아와 끝내요.'],
    ['비우고, 헹구고, 떼고, 나눠요', [
      ['clean', '새봄: 바닷가에서 주운 걸 다 모았어! 이제 통에 와르르 쏟으면 끝이지?'],
      ['trash', '바로: 물이 남거나 모래가 묻은 채로 섞이면 다시 쓰기 어려워. 비우고, 헹구고, 붙은 건 떼자!'],
      ['mermaid', '물결이: 낚싯줄이나 씻어도 안 지는 더러운 비닐은 일반 쓰레기야. 모르겠으면 동네 안내를 봐.'],
      ['ok', '물결이: 주운 조각이 새 물건이 될 수 있어! 다섯째 약속까지 다 지켰네. 시즌 6 끝, 고마워!']],
      '비우고 → 헹구고 → 붙은 것 떼고 → 종류대로 나눠요. 버리는 방법은 사는 곳마다 조금씩 달라요.', 'recycle', '♻️ 비우고 헹구고 떼고 나누기', '물건에 뜬 표시(💧 남은 물 · 🟤 묻은 것 · 🏷️ 붙은 것)를 보고 먼저 손질한 다음 알맞은 통에 넣어요. 10개를 정리해요. 실수 4번이면 끝! (숫자 키 1~9도 돼요)'],
    ['칼과 도마부터 나눠요', [
      ['fish', '새봄: 오늘 잡은 우럭이랑 상추랑, 이 도마에 한꺼번에 썰면 되겠다!'],
      ['mermaid', '물결이: 잠깐! 생선을 만진 칼과 도마에는 눈에 안 보이는 세균이 남을 수 있어. 상추로 옮겨 가면 배가 아파.'],
      ['clean', '바로: 그럼 채소부터 썰고 생선은 나중에! 순서가 바뀔 땐 손이랑 칼이랑 도마를 씻으면 되지?'],
      ['ok', '물결이: 맞아! 생선은 수돗물을 틀어 흐르는 물에 씻고, 썰기 전까지는 냉장고에. 시즌 7 첫째 약속!']],
      '바로 먹을 채소·과일을 먼저 썰고, 생선은 나중에. 순서가 바뀌면 손·칼·도마를 씻어요. 생선은 흐르는 수돗물에!', 'board7', '🔪 안전한 도마 순서', '앞에 놓인 재료 3개 가운데 무엇부터 썰지 골라요. 날생선·조개를 썬 뒤 바로 먹을 재료를 썰려면 먼저 🧼 씻기! 생선은 밖에 오래 두면 안 돼요(⏳). 씻기를 아껴 12개를 모두 썰어요. (숫자 키 1~3, 스페이스는 씻기)'],
    ['속까지 푹 익혀요', [
      ['fish', '새봄: 겉이 노릇노릇해! 다 익었나 봐. 얼른 먹자!'],
      ['mermaid', '물결이: 잠깐! 겉은 익어도 속은 아직 차가울 수 있어. 두꺼운 토막일수록 더 오래 걸려.'],
      ['angler', '바로: 가운데에 온도계를 꽂으니 60도야. 생선이랑 조개는 가운데가 85도까지 오르고 1분은 더 있어야 한대.'],
      ['ok', '물결이: 겉만 보고 꺼내지 말고, 가장 두꺼운 곳을 재는 거야. 속까지 푹! 시즌 7 둘째 약속!']],
      '생선·조개는 가운데가 85℃로 1분 넘게 익혀요(식품의약품안전처 안내). 겉만 보고 꺼내지 않기!', 'grill', '🌡️ 속까지 익히기', '불판 3칸의 온도계를 봐요. 가운데가 85℃를 넘고 시계(1분)가 다 차면 눌러서 꺼내요. 너무 빨리 꺼내면 덜 익고, 너무 오래 두면 타요. 10접시를 내요. 실수 4번이면 끝! (숫자 키 1~3)'],
    ['모르면 먹지 않아요', [
      ['fish', '새봄: 통통하고 귀여운 물고기를 잡았어! 처음 보는데, 푹 끓이면 괜찮지 않을까?'],
      ['mermaid', '물결이: 안 돼! 그건 복어야. 알과 내장에 센 독이 있고, 끓여도 구워도 없어지지 않아.'],
      ['angler', '바로: 그럼 복어는 자격 있는 조리사님만 다루는 거구나. 이름을 모르는 물고기도 그냥 놓아줄래.'],
      ['ok', '물결이: 맞아! 먹은 뒤 입술이나 혀가 저리면 기다리지 말고 바로 119. 시즌 7 셋째 약속!']],
      '복어와 이름 모르는 물고기는 먹지 않아요. 복어 독은 끓여도 남아요(식품의약품안전처 안내). 저리거나 숨이 차면 바로 119!', 'unknown', '🐡 먹어도 될까?', '카드에 적힌 일을 읽고 셋 가운데 하나를 골라요. ① 🍽️ 밥상에 올려요 ② 🚫 먹지 않아요 ③ 🚑 바로 119. 카드마다 12초! 10장을 풀고, 실수 3번이면 끝이에요. (숫자 키 1~3)'],
    ['내장은 바로, 회는 깐깐하게', [
      ['fish', '새봄: 방금 잡은 고등어야! 배 속은 집에 가서 천천히 꺼내도 되지?'],
      ['mermaid', '물결이: 바로 꺼내는 게 좋아! 고래회충이라는 작은 벌레가 내장에 살다가, 시간이 지나면 살 속으로 옮겨 가거든.'],
      ['angler', '바로: 그럼 잡자마자 내장을 빼고 얼음에 넣을게. 날로 먹고 싶으면 어떻게 해?'],
      ['ok', '물결이: 영하 20도 아래에서 꼬박 하루 얼리거나, 속까지 푹 익히기! 회를 먹고 배가 많이 아프면 병원으로. 넷째 약속!']],
      '잡은 물고기는 내장을 바로 빼요. 고래회충은 60℃ 이상에서 1분 이상 익히거나, 영하 20℃ 이하에서 24시간 얼리면 막을 수 있어요(정부 정책브리핑 안내).', 'gut', '🧊 바로 빼고, 익히거나 얼리기', '물고기마다 세 단계를 해요. ① 싱싱함이 떨어지기 전에 내장 빼기 ② 주문에 맞는 온도 고르기 ③ 맞는 시간 고르기. 6마리를 손질하고, 실수 3번이면 끝이에요. (숫자 키 1~3)'],
    ['딱 먹을 만큼, 함께 나눠요', [
      ['fish', '새봄: 오늘 잡은 물고기를 전부 구워서 산더미처럼 쌓아 놓자! 많으면 좋잖아?'],
      ['mermaid', '물결이: 잠깐! 먹을 만큼만 굽자. 그리고 생선을 못 먹는 친구가 있는지 먼저 물어봐야 해.'],
      ['angler', '바로: 아, 알레르기! 그럼 한 사람씩 물어보고 접시에 맞게 담을게. 남은 건 식탁에 두면 안 되지?'],
      ['ok', '물결이: 맞아. 남은 건 바로 냉장고에 넣고, 다시 먹을 땐 속까지 데우기. 고맙게 먹고 남기지 않기 — 시즌 7 다섯 약속 완성!']],
      '굽기 전에 몇 토막 먹을지, 못 먹는 음식이 있는지 물어봐요. 남은 음식은 식탁에 오래 두지 말고 바로 냉장고에 넣어요.', 'share', '🍽️ 딱 먹을 만큼 나누기', '친구들의 말을 기억해 접시를 눌러 토막 수를 맞춰요(0~3). 알레르기가 있는 친구는 0토막! 3번째 밥상부터는 말이 잠시 뒤에 가려져요. 밥상 5개를 차리고, 실수 3번이면 끝이에요. (숫자 키 1~4 접시, Enter 나누기)'],
  ];
  // 시즌 표: [시즌 이름, 시작 화(0부터), 끝(미포함), 배지 그림, 배지 이름, 완주 문구]
  const SEASONS = [
    ['꺼진 등대', 0, 5, '🏅⚓', '등대 지킴이', '밤바다 부표 · 쓰레기 되가져가기 · 구명조끼 · 물때 · 119 신고 — 다섯 가지 바다 약속을 모두 배웠어요.'],
    ['첫 출조 대작전', 5, 10, '🎒⭐', '첫 출조 박사', '초보 새봄이와 함께 첫 배낚시를 준비부터 귀항까지 무사히 마쳤어요.'],
    ['바닷가 안전 탐험대', 10, 15, '🦀🛟', '바닷가 안전 대장', '갯벌 물때 · 테트라포드 · 갯바위 너울 · 구조는 알리고·신고하고·던지기 · 바다 친구 지키기를 모두 배웠어요.'],
    ['하늘과 바다 일기예보', 15, 20, '🌤️🌊', '바다 날씨 박사', '풍속·파고·특보 읽기부터 바다 날씨에 맞춘 안전한 출조 계획까지 배웠어요.'],
    ['가족 바다 나들이', 20, 25, '👨‍👩‍👧🎣', '가족 낚시 대장', '멀미 줄이기부터 가족이 함께 안전하고 즐겁게 바다를 즐기는 법까지 배웠어요.'],
    ['작은 조각 큰 바다', 25, 30, '🧩🌏', '바다 조각 지킴이', '플라스틱이 부서져 미세플라스틱이 되는 과정과, 바다 쓰레기를 줄이는 방법을 배웠어요.'],
    ['안전한 바다 밥상', 30, 35, '🐟🍽️', '바다 밥상 지킴이', '잡은 물고기를 깨끗하고 안전하게 손질하고 익혀 나누는 법을 배웠어요.'],
  ];
  const seasonOf = i => Math.max(0, SEASONS.findIndex(s => i >= s[1] && i < s[2]));

  /* ---------- 공용: 소리 ---------- */
  let AC = null;
  function beep(f, d, type, vol) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.value = vol || .08; g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + (d || .15)); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + (d || .15)); } catch (e) {} }
  const good = () => { beep(660, .12); setTimeout(() => beep(880, .14), 90); };
  const bad = () => beep(160, .25, 'sawtooth', .06);

  function css() {
    if (document.getElementById('saga-css')) return;
    const s = document.createElement('style'); s.id = 'saga-css';
    s.textContent = `
    .saga{display:grid;gap:10px;color:#E6EAEE}
    .saga .sbox{background:#1E242B;border:1px solid #343C45;border-radius:12px;padding:10px 12px;display:grid;gap:8px}
    .saga .smap{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
    .saga .node{border:2px solid #3A4652;background:#11151A;color:#9AA5B1;border-radius:999px;min-width:44px;height:44px;padding:0 10px;font:800 13px/1 inherit;cursor:pointer;display:grid;place-items:center}
    .saga .node[data-st=open]{border-color:#7FD6E8;color:#7FD6E8}
    .saga .node[data-st=done]{border-color:#6FD3A4;background:#173428;color:#C8F5DE}
    .saga .node[aria-current=true]{box-shadow:0 0 0 3px #F5C46B}
    .saga .node[disabled]{opacity:.5;cursor:not-allowed}
    .saga .line{flex:0 0 14px;height:3px;background:#3A4652;border-radius:2px}
    .saga .sttl{font-weight:900;font-size:16px}
    .saga .muted{color:#9AA5B1;font-size:12.5px}
    .saga .sbtn{border:1px solid #2F7F95;background:#1F6C80;color:#fff;border-radius:9px;padding:9px 14px;font:800 14px inherit;cursor:pointer}
    .saga .sbtn.ghost{background:transparent;color:#7FD6E8}
    .saga .sbtn:disabled{opacity:.45;cursor:not-allowed}
    .saga .gwrap{position:relative;border-radius:12px;overflow:hidden;background:#0A1424;touch-action:none;user-select:none;-webkit-user-select:none}
    .saga canvas{display:block;width:100%}
    .saga .hud{display:flex;gap:10px;flex-wrap:wrap;font-weight:800;font-size:13px}
    .saga .msg{position:absolute;inset:0;display:grid;place-items:center;text-align:center;background:rgba(6,12,24,.72);padding:16px;gap:8px;align-content:center}
    .saga .msg b{font-size:20px}
    .saga .stars{font-size:26px;letter-spacing:4px}
    .saga .pax{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:12px}
    .saga .pax button{font-size:34px;width:62px;height:62px;border-radius:14px;border:2px solid #3A4652;background:#11151A;cursor:pointer}
    .saga .pax button[data-on=true]{border-color:#F5C46B;background:#3A2E12}
    .saga .lamps{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:12px;max-width:360px;margin:0 auto}
    .saga .lamps button{height:84px;border-radius:16px;border:3px solid #2A3440;cursor:pointer;font:800 15px inherit;color:#0B1220;opacity:.38;transition:opacity .08s,transform .08s}
    .saga .lamps button.on{opacity:1;transform:scale(1.04);box-shadow:0 0 26px currentColor}
    .saga .quiz{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
    .saga input[type=range]{width:100%}
    .saga .toast{background:#3A2E12;border:1px solid #F5C46B;color:#FFE7B0;border-radius:9px;padding:8px 10px;font-weight:700}
    .saga .badge{font-size:44px;text-align:center}
    .saga .stabs{display:flex;gap:6px;flex-wrap:wrap}
    .saga .stabs button{border:1px solid #3A4652;background:#11151A;color:#9AA5B1;border-radius:999px;padding:6px 12px;font:800 13px inherit;cursor:pointer}
    .saga .stabs button[aria-pressed=true]{border-color:#F5C46B;color:#FFE7B0;background:#3A2E12}
    .saga .node[data-st=soon]{border-style:dashed;opacity:.45;cursor:default}
    .saga .pack{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:10px 4px}
    .saga .pack button{border:2px solid #3A4652;background:#11151A;color:#E6EAEE;border-radius:12px;padding:8px 2px;cursor:pointer;display:grid;gap:2px;justify-items:center;min-height:74px}
    .saga .pack button span{font-size:30px;line-height:1}
    .saga .pack button small{font-size:11px;line-height:1.2;word-break:keep-all}
    .saga .pack button[data-in=true]{border-color:#6FD3A4;background:#173428;opacity:.55}
    .saga .pack button[data-no=true]{border-color:#FF8A8D;background:#3A1416}
    .saga .steps{display:grid;gap:8px;padding:10px 4px}
    .saga .steps button{display:flex;align-items:center;gap:10px;border:2px solid #3A4652;background:#11151A;color:#E6EAEE;border-radius:12px;padding:10px 12px;font:800 14px inherit;cursor:pointer;text-align:left}
    .saga .steps button span{font-size:24px}
    .saga .steps button[data-ok=true]{border-color:#6FD3A4;background:#173428;opacity:.5}
    .saga ol.done{margin:0;padding-left:22px;color:#C8F5DE;font-weight:700;font-size:13px}
    .saga .pond{position:relative;height:170px;border-radius:12px;overflow:hidden;background:linear-gradient(#5C8FB8,#123B5E)}
    .saga .pond::after{content:'';position:absolute;left:0;right:0;top:78px;height:2px;background:rgba(255,255,255,.35)}
    .saga .bob{position:absolute;left:50%;top:40px;width:18px;height:60px;margin-left:-9px;transition:transform .12s;animation:sagaBob 2.2s ease-in-out infinite}
    .saga .bob i{display:block;width:18px;height:60px;border-radius:9px;background:linear-gradient(#FF4D4D 0 40%,#F4F7FA 40% 100%)}
    .saga .pond[data-state=wave] .bob{animation:sagaWave .35s ease-in-out infinite}
    .saga .pond[data-state=bite] .bob{animation:none;transform:translateY(46px)}
    .saga .pond[data-state=hooked] .bob{animation:none;transform:translateY(-30px) rotate(-20deg)}
    .saga .ring{position:absolute;left:50%;top:78px;width:80px;height:16px;margin:-8px 0 0 -40px;border:2px solid rgba(255,255,255,0);border-radius:50%}
    .saga .pond[data-state=bite] .ring{border-color:rgba(255,255,255,.7)}
    @keyframes sagaBob{50%{transform:translateY(4px)}}
    @keyframes sagaWave{0%,100%{transform:translateY(-6px) rotate(-8deg)}50%{transform:translateY(8px) rotate(8deg)}}
    .saga .ruler{position:relative;height:96px;margin:8px 6px 4px;background:#F2E6C9;border-radius:8px}
    .saga .ruler .fishbar{position:absolute;left:0;top:30px;height:34px;background:#3E8FB0;border-radius:0 20px 20px 0;display:flex;align-items:center;justify-content:flex-end}
    .saga .ruler .fishbar span{font-size:30px;margin-right:-6px}
    .saga .ruler .limit{position:absolute;top:0;bottom:18px;border-left:3px dashed #E0473F}
    .saga .ruler .limit span{position:absolute;top:2px;left:4px;font:800 11px sans-serif;color:#B02A23;white-space:nowrap}
    .saga .ruler .ticks span{position:absolute;bottom:2px;transform:translateX(-50%);font:700 11px sans-serif;color:#5A4A2A}
    .saga .ruler .ticks span:first-child{transform:none}.saga .ruler .ticks span:last-child{transform:translateX(-100%)}
    .saga .bins{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;padding-top:6px}
    .saga .bins button{border:2px solid #3A4652;background:#11151A;color:#E6EAEE;border-radius:12px;padding:8px 2px;cursor:pointer;display:grid;gap:2px;justify-items:center;font:800 11.5px inherit;word-break:keep-all}
    .saga .bins button span{font-size:26px}
    .saga .bins button[data-ok=true]{border-color:#6FD3A4;background:#173428}
    .saga .bins button[data-no=true]{border-color:#FF8A8D;background:#3A1416}
    @media (max-width:420px){.saga .bins{grid-template-columns:repeat(3,minmax(0,1fr))}}
    .saga .mud{position:relative;height:220px;border-radius:12px;overflow:hidden;background:linear-gradient(#8A7356,#6B5A44)}
    .saga .mud .sea{position:absolute;left:0;right:0;top:0;height:0;background:linear-gradient(#2C86B8,#4FA6D2cc);transition:height .1s linear}
    .saga .mud .shore{position:absolute;left:0;right:0;bottom:0;height:34px;background:#C9B488;color:#3A2E12;font:800 13px/34px inherit;text-align:center}
    .saga .mud .shell{position:absolute;font-size:28px;background:none;border:0;cursor:pointer;padding:4px;transform:translate(-50%,-50%)}
    .saga .rocks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-width:320px;margin:8px auto}
    .saga .rk{height:48px;border-radius:12px;border:2px solid #2A3440;font-size:24px;cursor:default;background:#566270}
    .saga .rk[data-can=true]{cursor:pointer;border-color:#F5C46B;box-shadow:0 0 0 2px #F5C46B55}
    .saga .rk[data-t=wet]{background:#2B4E6E}.saga .rk[data-t=moss]{background:#2F6B3E}
    .saga .lane{position:relative;height:150px;border-radius:12px;overflow:hidden;background:linear-gradient(#1F5E86,#0D2C47);margin-bottom:8px}
    .saga .lane .who{position:absolute;top:40px;font-size:34px;transform:translateX(-50%)}
    .saga .lane .aim{position:absolute;top:0;bottom:0;width:4px;margin-left:-2px;background:#F5C46B;box-shadow:0 0 10px #F5C46B}
    .saga .lane .ring2{position:absolute;top:44px;font-size:30px;transform:translateX(-50%);opacity:0;transition:opacity .2s}
    .saga .mem{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:360px;margin:8px auto}
    .saga .mem button{height:64px;border-radius:12px;border:2px solid #3A4652;background:#1A4A6E;font-size:30px;cursor:pointer}
    .saga .mem button[data-open]{background:#11151A}
    .saga .mem button[data-done=true]{border-color:#6FD3A4;background:#173428}
    @media (max-width:420px){.saga .pack{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media (max-width:420px){.saga .node{min-width:38px;height:38px}.saga .line{flex-basis:8px}}`;
    document.head.appendChild(s);
  }

  /* ---------- 게임 틀: 캔버스 + 끝 화면 ---------- */
  function stage(el, h) {
    el.innerHTML = `<div class="hud" data-hud></div><div class="gwrap"><canvas></canvas><div data-ov></div></div>`;
    const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), wrap = el.querySelector('.gwrap');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = () => { const w = Math.max(280, wrap.clientWidth || 360); cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return w; };
    return { cv, ctx, wrap, size, hud: html => { el.querySelector('[data-hud]').innerHTML = html; }, ov: html => { el.querySelector('[data-ov]').innerHTML = html ? `<div class="msg">${html}</div>` : ''; return el.querySelector('[data-ov]'); } };
  }
  const starTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n);

  /* 1) 밤바다 길 안내 */
  function gBuoy(el, done) {
    const S = stage(el, 340); let W = S.size(), raf = 0, on = true, keys = {}, tx = null;
    let bx = W / 2, gates = [], rocks = [], passed = 0, lives = 3, t = 0, last = 0, flash = 0, spawn = 0, over = false;
    const GOAL = 10, BY = 340 - 54;
    const kd = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = 1; e.preventDefault(); } };
    const ku = e => { keys[e.key] = 0; };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    const pt = e => { const r = S.cv.getBoundingClientRect(); tx = e.clientX - r.left; };
    S.cv.addEventListener('pointerdown', e => { pt(e); try { S.cv.setPointerCapture(e.pointerId); } catch (x) {} });
    S.cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') pt(e); });
    S.cv.addEventListener('pointerup', () => { tx = null; });
    function addGate() { const gap = Math.max(110, 150 - passed * 3), m = gap / 2 + 26, gx = m + Math.random() * (W - 2 * m); gates.push({ x: gx, y: -20, gap, done: false });
      if (Math.random() < .7) { let rx; do { rx = 24 + Math.random() * (W - 48); } while (Math.abs(rx - gx) < gap / 2 + 26); rocks.push({ x: rx, y: -90, hit: false }); } }
    function loop(ts) { if (!on) return; const dt = Math.min(.05, last ? (ts - last) / 1000 : 0); last = ts; t += dt;
      if (!over) {
        const sp = 90 + passed * 6;
        if (keys.ArrowLeft) bx -= 260 * dt; if (keys.ArrowRight) bx += 260 * dt;
        if (tx != null) bx += Math.max(-300 * dt, Math.min(300 * dt, tx - bx));
        bx = Math.max(18, Math.min(W - 18, bx));
        spawn -= dt; if (spawn <= 0 && gates.filter(g => !g.done).length < 2 && passed + gates.filter(g => !g.done).length < GOAL) { addGate(); spawn = 2.4 - Math.min(1, passed * .08); }
        gates.forEach(g => { g.y += sp * dt; if (!g.done && g.y >= BY) { g.done = true; if (Math.abs(bx - g.x) < g.gap / 2 - 12) { passed++; good(); } else { lives--; flash = .4; bad(); } } });
        rocks.forEach(r => { r.y += sp * dt; if (!r.hit && Math.hypot(r.x - bx, r.y - BY) < 26) { r.hit = true; lives--; flash = .4; bad(); } });
        gates = gates.filter(g => g.y < 380); rocks = rocks.filter(r => r.y < 380);
        if (lives <= 0) { over = true; end(false); } else if (passed >= GOAL) { over = true; end(true); }
      }
      draw(); flash = Math.max(0, flash - dt); raf = requestAnimationFrame(loop); }
    function draw() { const c = S.ctx, H = 340; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#050B1E'); g.addColorStop(1, '#0B2440'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 30; i++) { c.fillRect((i * 97) % W, (i * 53 + t * 20) % H, 1.5, 1.5); }
      c.strokeStyle = 'rgba(120,180,230,.18)'; c.lineWidth = 1; for (let y = (t * 60) % 26; y < H; y += 26) { c.beginPath(); for (let x = 0; x <= W; x += 20) c.lineTo(x, y + Math.sin(x / 30 + t * 2) * 3); c.stroke(); }
      const buoy = (x, y, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - 9, y + 10); c.lineTo(x, y - 14); c.lineTo(x + 9, y + 10); c.closePath(); c.fill(); c.fillStyle = col; c.globalAlpha = .25 + .2 * Math.sin(t * 6); c.beginPath(); c.arc(x, y - 16, 12, 0, 7); c.fill(); c.globalAlpha = 1; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - 16, 3, 0, 7); c.fill(); };
      gates.forEach(gt => { if (gt.done) c.globalAlpha = .35; buoy(gt.x - gt.gap / 2, gt.y, '#FF5A5A'); buoy(gt.x + gt.gap / 2, gt.y, '#3BD67A'); c.setLineDash([4, 6]); c.strokeStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(gt.x - gt.gap / 2 + 10, gt.y); c.lineTo(gt.x + gt.gap / 2 - 10, gt.y); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; });
      rocks.forEach(r => { c.fillStyle = '#4A4F5A'; c.beginPath(); c.ellipse(r.x, r.y, 20, 13, 0, 0, 7); c.fill(); c.fillStyle = '#6A707C'; c.beginPath(); c.ellipse(r.x - 5, r.y - 4, 8, 5, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(r.x, r.y + 6, 26, 6, 0, 0, 7); c.stroke(); });
      const cone = c.createRadialGradient(bx, BY - 10, 4, bx, BY - 80, 120); cone.addColorStop(0, 'rgba(255,240,170,.35)'); cone.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = cone; c.beginPath(); c.moveTo(bx, BY - 10); c.lineTo(bx - 70, BY - 170); c.lineTo(bx + 70, BY - 170); c.fill();
      c.fillStyle = '#F2F5F8'; c.beginPath(); c.moveTo(bx, BY - 22); c.quadraticCurveTo(bx + 16, BY, bx + 13, BY + 18); c.lineTo(bx - 13, BY + 18); c.quadraticCurveTo(bx - 16, BY, bx, BY - 22); c.fill(); c.fillStyle = '#E25B3A'; c.fillRect(bx - 7, BY - 2, 14, 10); c.fillStyle = '#FFE9A0'; c.beginPath(); c.arc(bx, BY - 16, 3, 0, 7); c.fill();
      if (flash > 0) { c.fillStyle = `rgba(255,60,60,${flash})`; c.fillRect(0, 0, W, H); }
      S.hud(`<span>🚩 문 ${passed} / ${GOAL}</span><span>❤️ ${'♥'.repeat(Math.max(0, lives))}</span>`); }
    function end(win) { setTimeout(() => done(win ? lives : 0, win ? '배들이 모두 부표 사이로 무사히 지나갔어요!' : '바위에 너무 가까웠어요. 부표 두 개 사이 가운데로!'), 300); }
    raf = requestAnimationFrame(loop);
    const ro = () => { W = S.size(); }; addEventListener('resize', ro);
    return () => { on = false; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', ro); };
  }

  /* 2) 바다 청소 잠수 */
  function gClean(el, done) {
    const S = stage(el, 340); let W = S.size(), raf = 0, on = true, last = 0, left = 40, got = 0, miss = 0, items = [], spawn = 0, pops = [], over = false;
    const GOAL = 15, TRASH = ['🥫', '🧴', '🛍️', '🪢', '🥤'], LIFE = ['🐟', '🐠', '🐢', '🦀', '🐡'];
    function add() { const bad = Math.random() < .35; items.push({ e: bad ? LIFE[Math.random() * 5 | 0] : TRASH[Math.random() * 5 | 0], life: bad, x: Math.random() < .5 ? -20 : W + 20, y: 50 + Math.random() * 250, vx: 0, vy: -8 - Math.random() * 10, ph: Math.random() * 6 }); const it = items[items.length - 1]; it.vx = (it.x < 0 ? 1 : -1) * (40 + Math.random() * 50); }
    S.cv.addEventListener('pointerdown', e => { if (over) return; const r = S.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let hit = null, bd = 30;
      items.forEach(it => { const d = Math.hypot(it.x - x, it.y - y); if (d < bd) { bd = d; hit = it; } });
      if (!hit) return; items = items.filter(i => i !== hit);
      if (hit.life) { miss++; left = Math.max(0, left - 3); bad(); pops.push({ x: hit.x, y: hit.y, t: 1, s: '앗! 친구예요 -3초' }); items.push(Object.assign(hit, { x: hit.x })); }
      else { got++; good(); pops.push({ x: hit.x, y: hit.y, t: 1, s: '+1' }); } });
    function loop(ts) { if (!on) return; const dt = Math.min(.05, last ? (ts - last) / 1000 : 0); last = ts;
      if (!over) { left -= dt; spawn -= dt; if (spawn <= 0 && items.length < 9) { add(); spawn = .55; }
        items.forEach(it => { it.x += it.vx * dt; it.y += it.vy * dt + Math.sin((it.ph += dt * 2)) * .4; if (it.y < 30) it.vy = Math.abs(it.vy); if (it.y > 320) it.vy = -Math.abs(it.vy); });
        items = items.filter(it => it.x > -40 && it.x < W + 40);
        if (got >= GOAL) { over = true; setTimeout(() => done(miss === 0 ? 3 : miss <= 2 ? 2 : 1, `쓰레기 ${got}개를 건졌어요! 바다거북이 자유롭게 헤엄쳐요.`), 300); }
        else if (left <= 0) { over = true; setTimeout(() => done(0, `시간이 끝났어요. ${got}개 건짐 — 15개가 목표예요.`), 300); } }
      const c = S.ctx, H = 340, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1B7FB0'); g.addColorStop(1, '#0A3150'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(i * W / 4 + Math.sin(ts / 900 + i) * 20, 0); c.lineTo(i * W / 4 + 60, 0); c.lineTo(i * W / 4 - 40, H); c.lineTo(i * W / 4 - 90, H); c.fill(); }
      c.fillStyle = '#C9B488'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 30) c.lineTo(x, H - 14 - Math.sin(x / 50) * 6); c.lineTo(W, H); c.fill();
      c.font = '30px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      items.forEach(it => { c.save(); c.translate(it.x, it.y); if (it.vx < 0 && it.life) c.scale(-1, 1); c.fillText(it.e, 0, 0); c.restore(); });
      c.font = '800 15px sans-serif'; pops.forEach(p => { c.globalAlpha = p.t; c.fillStyle = p.s === '+1' ? '#B9F5D5' : '#FFC2C4'; c.fillText(p.s, p.x, p.y - (1 - p.t) * 30); p.t -= dt * 1.4; }); c.globalAlpha = 1; pops = pops.filter(p => p.t > 0);
      S.hud(`<span>🗑 건진 쓰레기 ${got} / ${GOAL}</span><span>⏱ ${Math.ceil(Math.max(0, left))}초</span><span>🐢 실수 ${miss}</span>`);
      raf = requestAnimationFrame(loop); }
    raf = requestAnimationFrame(loop); const ro = () => { W = S.size(); }; addEventListener('resize', ro);
    return () => { on = false; cancelAnimationFrame(raf); removeEventListener('resize', ro); };
  }

  /* 3) 너울 버티기: 구명조끼 → 타이밍 */
  function gSwell(el, done) {
    let on = true, raf = 0, timers = [];
    el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800">⏱ <span data-t>10</span>초 안에 모두 구명조끼를 입혀요!</div><div class="pax">${[0, 1, 2, 3, 4].map(i => `<button type="button" data-p="${i}" aria-label="승객 ${i + 1}">🧑</button>`).join('')}</div></div>`;
    let worn = 0, tl = 10;
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { if (b.dataset.on === 'true') return; b.dataset.on = 'true'; b.textContent = '🦺'; worn++; good(); if (worn === 5) { clearInterval(iv); timers.push(setTimeout(phase2, 500)); } });
    const iv = setInterval(() => { tl--; const s = el.querySelector('[data-t]'); if (s) s.textContent = tl; if (tl <= 0) { clearInterval(iv); if (worn < 5) done(0, '구명조끼를 다 입히지 못했어요. 너울은 기다려 주지 않아요!'); } }, 1000);
    timers.push(() => clearInterval(iv));
    function phase2() { if (!on) return;
      el.innerHTML = `<div class="hud" data-hud></div><div class="gwrap"><canvas></canvas></div><div style="display:flex;justify-content:center;padding-top:8px"><button type="button" class="sbtn" data-hold style="font-size:18px;padding:14px 30px">✊ 꽉 잡기! (스페이스)</button></div>`;
      const cv = el.querySelector('canvas'), c = cv.getContext('2d'), wrap = el.querySelector('.gwrap'), dpr = Math.min(2, devicePixelRatio || 1), H = 220;
      let W = 360; const size = () => { W = Math.max(280, wrap.clientWidth || 360); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); }; size();
      const TOTAL = 8, ZX = 70; let waves = [], sent = 0, okN = 0, res = 0, next = .8, last = 0, msg = '', mt = 0, shake = 0, over = false;
      function hold() { if (over) return; const w = waves.find(w => !w.done && Math.abs(w.x - ZX) < 60); if (!w) { msg = '아직이에요!'; mt = .7; beep(220, .1); return; }
        w.done = true; res++; if (Math.abs(w.x - ZX) < 26) { okN++; msg = '좋아요! 꽉 잡았어요'; good(); } else { msg = '조금 어긋났어요'; shake = .5; bad(); } mt = .8; }
      el.querySelector('[data-hold]').onclick = hold;
      const kd = e => { if (e.code === 'Space') { e.preventDefault(); hold(); } }; addEventListener('keydown', kd); timers.push(() => removeEventListener('keydown', kd));
      function loop(ts) { if (!on) return; const dt = Math.min(.05, last ? (ts - last) / 1000 : 0); last = ts;
        if (!over) { next -= dt; if (next <= 0 && sent < TOTAL) { waves.push({ x: W + 30, done: false, v: 150 + Math.random() * 40 }); sent++; next = 1 + Math.random() * .8; }
          waves.forEach(w => { w.x -= w.v * dt; if (!w.done && w.x < ZX - 40) { w.done = true; res++; msg = '놓쳤어요! 휘청~'; mt = .8; shake = .6; bad(); } });
          waves = waves.filter(w => w.x > -60);
          if (res >= TOTAL) { over = true; const st = okN >= 8 ? 3 : okN >= 7 ? 2 : okN >= 6 ? 1 : 0; setTimeout(() => done(st, st ? `너울 ${okN}/8번을 잘 버텼어요. 모두 무사해요!` : `너울 ${okN}/8번 — 6번 이상 버텨야 해요.`), 400); } }
        const sx = shake > 0 ? Math.sin(ts / 20) * 6 * shake : 0; shake = Math.max(0, shake - dt); mt = Math.max(0, mt - dt);
        c.save(); c.translate(sx, 0); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5C6E86'); g.addColorStop(1, '#1D3A56'); c.fillStyle = g; c.fillRect(-10, 0, W + 20, H);
        c.fillStyle = 'rgba(245,196,107,.25)'; c.fillRect(ZX - 26, 40, 52, 150); c.strokeStyle = '#F5C46B'; c.lineWidth = 2; c.strokeRect(ZX - 26, 40, 52, 150);
        c.fillStyle = '#F2F5F8'; c.beginPath(); c.moveTo(ZX - 30, 150); c.lineTo(ZX + 34, 150); c.lineTo(ZX + 24, 170); c.lineTo(ZX - 22, 170); c.fill(); c.font = '20px "Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.fillText('🦺', ZX, 140);
        waves.forEach(w => { if (w.done) c.globalAlpha = .3; c.fillStyle = '#2C86B8'; c.beginPath(); c.moveTo(w.x - 40, 190); c.quadraticCurveTo(w.x - 10, 70, w.x + 30, 90); c.quadraticCurveTo(w.x + 5, 110, w.x + 40, 190); c.fill(); c.strokeStyle = '#E8F8FF'; c.lineWidth = 4; c.beginPath(); c.moveTo(w.x - 22, 120); c.quadraticCurveTo(w.x, 76, w.x + 30, 90); c.stroke(); c.globalAlpha = 1; });
        c.fillStyle = '#18476A'; c.fillRect(-10, 186, W + 20, 40);
        if (mt > 0) { c.font = '800 18px sans-serif'; c.fillStyle = '#fff'; c.fillText(msg, W / 2, 30); }
        c.restore();
        const hud = el.querySelector('[data-hud]'); if (hud) hud.innerHTML = `<span>🌊 너울 ${res} / ${TOTAL}</span><span>✊ 잘 버팀 ${okN}</span><span class="muted">노란 칸에 닿을 때 누르기</span>`;
        raf = requestAnimationFrame(loop); }
      raf = requestAnimationFrame(loop); addEventListener('resize', size); timers.push(() => removeEventListener('resize', size)); }
    return () => { on = false; cancelAnimationFrame(raf); timers.forEach(t => typeof t === 'function' ? t() : clearTimeout(t)); };
  }

  /* 4) 물때 퍼즐: 물 높이 곡선(약 12시간 25분 주기 — 하루 두 번 들고 남, 연습용 모형) */
  function gTide(el, done) {
    // 간조(가장 낮은 때)가 낮 9~14시쯤 오도록 → 날마다 답이 2시간 넘게 있음
    const ROUNDS = [9.3, 13, 11].map(low => low + Math.random() * 1.2 - 6.21), TRIP = 2.5, LINE = 35, D0 = 6, D1 = 18;
    let r = 0, fails = 0, on = true, raf = 0;
    const hAt = (t, ph) => 50 + 45 * Math.cos(2 * Math.PI * (t - ph) / 12.42);
    const fmt = t => { const h = Math.floor(t), m = Math.round((t - h) * 60); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };
    function round() {
      const ph = ROUNDS[r];
      el.innerHTML = `<div class="hud"><span>🗓 ${r + 1} / 3번째 날</span><span>❌ 실패 ${fails}</span></div>
        <div class="gwrap"><canvas></canvas></div>
        <div class="sbox"><div>출발 시각: <b data-st></b> → 돌아오는 시각: <b data-en></b></div>
        <input type="range" min="${D0 * 4}" max="${(D1 - TRIP) * 4}" step="1" value="${D0 * 4}" aria-label="출발 시각">
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="sbtn" data-go>🚶 이 시각에 출발</button><span class="muted">파란 선 = 물 높이 · 빨간 점선 = 이보다 낮아야 바닷길이 열려요 · 회색 = 밤(출발 안 함)</span></div></div>`;
      const cv = el.querySelector('canvas'), c = cv.getContext('2d'), wrap = el.querySelector('.gwrap'), dpr = Math.min(2, devicePixelRatio || 1), H = 220, rng = el.querySelector('input');
      let W = 360; const size = () => { W = Math.max(280, wrap.clientWidth || 360); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); draw(); };
      const X = t => 30 + (W - 40) * t / 24, Y = h => H - 24 - (H - 44) * h / 100;
      let anim = null;
      function draw() { const s = rng.value / 4; c.fillStyle = '#0D1B2C'; c.fillRect(0, 0, W, H);
        c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(X(0), 0, X(D0) - X(0), H); c.fillRect(X(D1), 0, X(24) - X(D1), H);
        c.fillStyle = 'rgba(245,196,107,.18)'; c.fillRect(X(s), 10, X(s + TRIP) - X(s), H - 34);
        c.strokeStyle = '#FF7B7B'; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(X(0), Y(LINE)); c.lineTo(X(24), Y(LINE)); c.stroke(); c.setLineDash([]);
        c.strokeStyle = '#4FC3F7'; c.lineWidth = 3; c.beginPath(); for (let t = 0; t <= 24; t += .1) c.lineTo(X(t), Y(hAt(t, ph))); c.stroke(); c.lineWidth = 1;
        c.fillStyle = '#9AA5B1'; c.font = '11px sans-serif'; c.textAlign = 'center'; for (let t = 0; t <= 24; t += 3) c.fillText(t + '시', X(t), H - 8);
        if (anim) { const t = anim.t, hx = X(t), hy = Y(hAt(t, ph)); c.fillStyle = hAt(t, ph) < LINE ? '#6FD3A4' : '#FF8A8D'; c.beginPath(); c.arc(hx, hy, 7, 0, 7); c.fill(); c.font = '18px "Segoe UI Emoji",sans-serif'; c.fillText('🚶', hx, hy - 14); }
        el.querySelector('[data-st]').textContent = fmt(s); el.querySelector('[data-en]').textContent = fmt(s + TRIP); }
      rng.oninput = draw; size(); addEventListener('resize', size);
      el.querySelector('[data-go]').onclick = () => { if (anim) return; const s = rng.value / 4; let okAll = true, minH = 99; for (let t = s; t <= s + TRIP + 1e-6; t += .05) { const h = hAt(t, ph); if (h >= LINE) okAll = false; } rng.disabled = true;
        anim = { t: s }; let t0 = null;
        const step = now => { if (!on) return; if (t0 == null) t0 = now; anim.t = Math.min(s + TRIP, s + (now - t0) / 1000 * 1.4); draw(); if (anim.t < s + TRIP && !(hAt(anim.t, ph) >= LINE && !okAll && anim.t > s)) { raf = requestAnimationFrame(step); return; }
          removeEventListener('resize', size);
          if (okAll) { good(); r++; if (r >= 3) done(Math.max(1, 3 - fails), `3일 모두 물때에 맞춰 다녀왔어요! 등대 부품을 찾았어요.`); else { const b = el.querySelector('[data-go]'); b.textContent = '✔ 무사히 돌아왔어요! 다음 날 ▶'; b.onclick = round; } }
          else { bad(); fails++; const b = el.querySelector('[data-go]'); b.textContent = '🌊 물이 차올랐어요! 다시 고르기'; b.onclick = round; } };
        raf = requestAnimationFrame(step); };
      stopR = () => removeEventListener('resize', size);
    }
    let stopR = () => {};
    round();
    return () => { on = false; cancelAnimationFrame(raf); stopR(); };
  }

  /* 5) 등대 불빛 기억하기 + 119 퀴즈 */
  function gLamp(el, done) {
    const L = [['빨강', '#FF5A5A', 392], ['초록', '#3BD67A', 494], ['노랑', '#FFD34E', 587], ['하양', '#F4F7FA', 659]];
    let seq = [], inp = 0, lives = 3, busy = true, on = true, timers = [];
    el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#081426"><div style="text-align:center;font-weight:800" data-say>불빛을 잘 보세요…</div><div class="lamps">${L.map(([n, c], i) => `<button type="button" data-l="${i}" style="background:${c};color:${c}"><span style="color:#0B1220">${n}</span></button>`).join('')}</div></div>`;
    const hud = () => { el.querySelector('[data-hud]').innerHTML = `<span>💡 ${seq.length} / 6 개</span><span>❤️ ${'♥'.repeat(lives)}</span>`; };
    const say = s => { el.querySelector('[data-say]').textContent = s; };
    const btn = i => el.querySelector(`[data-l="${i}"]`);
    function flash(i, d) { const b = btn(i); if (!b) return; b.classList.add('on'); beep(L[i][2], d / 1000, 'triangle', .1); timers.push(setTimeout(() => b.classList.remove('on'), d)); }
    function play() { busy = true; inp = 0; say('불빛을 잘 보세요…'); hud(); seq.forEach((v, k) => timers.push(setTimeout(() => flash(v, 420), 600 + k * 650))); timers.push(setTimeout(() => { busy = false; say('이제 같은 순서로 눌러요!'); }, 600 + seq.length * 650)); }
    function grow() { seq.push(Math.random() * 4 | 0); play(); }
    el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { if (busy || !on) return; const i = +b.dataset.l; flash(i, 220);
      if (i !== seq[inp]) { lives--; bad(); hud(); if (lives <= 0) { busy = true; timers.push(setTimeout(() => done(0, '불빛 순서가 헷갈렸어요. 천천히 다시 해 봐요!'), 500)); return; } say('앗, 순서가 달라요! 다시 보여 줄게요'); busy = true; timers.push(setTimeout(play, 900)); return; }
      inp++; if (inp === seq.length) { busy = true; if (seq.length >= 6) { good(); timers.push(setTimeout(quiz, 700)); } else { say('좋아요!'); timers.push(setTimeout(grow, 800)); } } });
    function quiz() { if (!on) return; el.innerHTML = `<div class="sbox" style="text-align:center"><div class="badge">💡✨</div><b>등대가 켜졌어요! 마지막 문제</b><div>바다에서 사람이 물에 빠졌을 때 가장 먼저 신고할 번호는?</div><div class="quiz">${['119', '122', '112', '114'].map(n => `<button type="button" class="sbtn ghost" data-q="${n}">${n}</button>`).join('')}</div><div class="muted" data-qm></div></div>`;
      el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { if (b.dataset.q === '119') { good(); done(lives, '정답! 바다 사고도 119예요. 119가 해양경찰에 바로 이어 줘요.'); } else { bad(); el.querySelector('[data-qm]').textContent = b.dataset.q === '122' ? '122는 예전 해양 신고 번호예요. 2016년에 119로 합쳐졌어요. 다시 골라 보세요.' : '다시 골라 보세요. (112는 경찰, 114는 안내)'; } }); }
    seq = [Math.random() * 4 | 0, Math.random() * 4 | 0]; grow();
    return () => { on = false; timers.forEach(clearTimeout); };
  }

  /* 6) 출조 가방 싸기 + 날씨 문제 (시즌 2 · 6화) */
  function gPack(el, done) {
    const NEED = [['🦺', '구명조끼'], ['🪪', '신분증'], ['💧', '마실 물'], ['🧢', '모자'], ['👟', '미끄럽지 않은 신발'], ['🛍️', '쓰레기봉투'], ['🧥', '여벌 겉옷'], ['🧤', '장갑']];
    const NO = [['🩴', '슬리퍼', '젖은 갑판에서 미끄러져요!'], ['🍾', '유리병', '깨지면 다쳐요. 바다에 떨어지면 쓰레기가 돼요.'], ['🎈', '풍선', '바람에 날아가 바다 쓰레기가 돼요.'], ['👠', '굽 높은 신발', '흔들리는 배에서 넘어지기 쉬워요.']];
    const cards = NEED.map(x => ({ e: x[0], n: x[1], ok: true })).concat(NO.map(x => ({ e: x[0], n: x[1], ok: false, why: x[2] })));
    for (let i = cards.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [cards[i], cards[j]] = [cards[j], cards[i]]; }
    let on = true, left = 30, got = 0, miss = 0, over = false, timers = [];
    el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say>바다에 꼭 필요한 물건만 눌러 가방에 넣어요!</div>
      <div class="pack">${cards.map((c, k) => `<button type="button" data-c="${k}" aria-label="${esc(c.n)}"><span>${c.e}</span><small>${esc(c.n)}</small></button>`).join('')}</div>
      <div style="text-align:center;font-size:28px" data-bag aria-label="가방">🎒</div></div>`;
    const hud = () => { const h = el.querySelector('[data-hud]'); if (h) h.innerHTML = `<span>🎒 챙긴 물건 ${got} / ${NEED.length}</span><span>⏱ ${Math.max(0, Math.ceil(left))}초</span><span>❌ 실수 ${miss}</span>`; };
    const say = s => { const d = el.querySelector('[data-say]'); if (d) d.textContent = s; };
    hud();
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { if (over || !on || b.disabled) return; const c = cards[+b.dataset.c];
      if (c.ok) { b.disabled = true; b.dataset.in = 'true'; got++; good(); el.querySelector('[data-bag]').textContent = '🎒 ' + cards.filter((x, k) => x.ok && el.querySelector(`[data-c="${k}"]`).dataset.in).map(x => x.e).join(''); say(`좋아요! ${c.n} 챙겼어요.`);
        if (got === NEED.length) { over = true; clearInterval(iv); timers.push(setTimeout(quiz, 600)); } }
      else { miss++; left = Math.max(0, left - 3); bad(); b.dataset.no = 'true'; say(`앗! ${c.n}: ${c.why} (-3초)`); }
      hud(); });
    const iv = setInterval(() => { if (!on || over) return; left -= 1; hud(); if (left <= 0) { over = true; clearInterval(iv); done(0, `시간이 끝났어요. ${got}개 챙김 — 꼭 필요한 물건 8개를 모두 넣어야 해요.`); } }, 1000);
    timers.push(() => clearInterval(iv));
    function quiz() { if (!on) return;
      el.innerHTML = `<div class="sbox" style="text-align:center"><div class="badge">🎒✨</div><b>가방 완성! 마지막 문제</b><div>출조 전날 밤, 바다에 풍랑주의보가 떴어요. 어떻게 할까요?</div>
        <div class="quiz">${[['a', '그래도 새벽에 몰래 나간다'], ['b', '선장님 안내를 듣고 출조를 미룬다'], ['c', '구명조끼만 입으면 괜찮다']].map(([k, t]) => `<button type="button" class="sbtn ghost" data-q="${k}">${t}</button>`).join('')}</div><div class="muted" data-qm></div></div>`;
      el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { if (b.dataset.q === 'b') { good(); done(miss === 0 ? 3 : miss <= 1 ? 2 : 1, `정답! 주의보가 뜨면 바다는 쉬어 가요. 가방 ${NEED.length}개 완벽 · 실수 ${miss}번.`); }
        else { bad(); el.querySelector('[data-qm]').textContent = b.dataset.q === 'c' ? '구명조끼는 꼭 입지만, 큰 바람·높은 파도 날엔 그것만으로 안전하지 않아요. 다시 골라 보세요.' : '주의보 날 몰래 나가는 건 아주 위험해요. 다시 골라 보세요.'; } }); }
    return () => { on = false; timers.forEach(t => typeof t === 'function' ? t() : clearTimeout(t)); };
  }

  /* 7) 승선 순서 맞히기 → 위험한 행동 찾기 (시즌 2 · 7화) */
  function gBoard(el, done) {
    const STEPS = [['📝', '승선 명부 쓰기'], ['🪪', '신분증 보여 드리기'], ['🦺', '구명조끼 입기'], ['📢', '선장님 안전 안내 듣기'], ['🪑', '정해진 자리에 앉기']];
    const ACTS = [['🏃', '갑판에서 뛰어다니기', true, '젖은 갑판에서 미끄러져 넘어지거나 바다에 빠질 수 있어요.'], ['🦵', '뱃전에 걸터앉기', true, '배가 흔들리면 바다로 떨어질 수 있어요.'], ['🎣', '바늘 단 채 낚싯대 휘두르기', true, '옆 사람이 바늘에 다칠 수 있어요.'], ['🦺', '더워서 구명조끼 벗기', true, '구명조끼는 배 위에서 내내 입어요.'],
      ['✊', '손잡이 잡고 걷기', false], ['🧰', '바늘은 통에 넣어 두기', false], ['🗑️', '쓰레기는 봉투에 모으기', false], ['🙋', '멀미 나면 선장님께 말하기', false]];
    let on = true, lives = 3, miss = 0, timers = [];
    const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function phase1() {
      let next = 0; const order = shuf(STEPS.map((s, k) => k));
      el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say>배에 오르는 순서대로 눌러요! (1번부터)</div>
        <div class="steps">${order.map(k => `<button type="button" data-s="${k}"><span>${STEPS[k][0]}</span>${esc(STEPS[k][1])}</button>`).join('')}</div><ol class="done" data-list></ol></div>`;
      const hud = () => { el.querySelector('[data-hud]').innerHTML = `<span>⛴ 순서 ${next} / ${STEPS.length}</span><span>❤️ ${'♥'.repeat(Math.max(0, lives))}</span>`; };
      const say = s => { el.querySelector('[data-say]').textContent = s; };
      hud();
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (!on || b.disabled || lives <= 0) return; const k = +b.dataset.s;
        if (k === next) { b.disabled = true; b.dataset.ok = 'true'; next++; good(); el.querySelector('[data-list]').insertAdjacentHTML('beforeend', `<li>${STEPS[k][0]} ${esc(STEPS[k][1])}</li>`); say(next < STEPS.length ? `좋아요! 다음은?` : '배에 잘 올랐어요!'); hud();
          if (next === STEPS.length) timers.push(setTimeout(phase2, 700)); }
        else { lives--; miss++; bad(); hud(); say(`앗, 아직이에요! 「${STEPS[next][1]}」를 먼저 해야 해요.`);
          if (lives <= 0) timers.push(setTimeout(() => done(0, '순서가 헷갈렸어요. 명부·신분증 → 구명조끼 → 안전 안내 → 자리 순서예요!'), 600)); } });
    }
    function phase2() { if (!on) return;
      const cards = shuf(ACTS); let found = 0; const NEED = ACTS.filter(a => a[2]).length;
      el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say>배 위에서 위험한 행동 ${NEED}개를 찾아 눌러요!</div>
        <div class="pack">${cards.map((c, k) => `<button type="button" data-a="${k}" aria-label="${esc(c[1])}"><span>${c[0]}</span><small>${esc(c[1])}</small></button>`).join('')}</div></div>`;
      const hud = () => { el.querySelector('[data-hud]').innerHTML = `<span>⚠️ 찾은 위험 ${found} / ${NEED}</span><span>❤️ ${'♥'.repeat(Math.max(0, lives))}</span>`; };
      const say = s => { el.querySelector('[data-say]').textContent = s; };
      hud();
      el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (!on || b.disabled || lives <= 0) return; const c = cards[+b.dataset.a]; b.disabled = true;
        if (c[2]) { found++; b.dataset.no = 'true'; good(); say(`맞아요! ${c[3]}`); hud();
          if (found === NEED) timers.push(setTimeout(() => done(miss === 0 ? 3 : miss <= 1 ? 2 : 1, `안전하게 출발했어요! 순서·위험 찾기 실수 ${miss}번.`), 700)); }
        else { lives--; miss++; b.dataset.in = 'true'; bad(); hud(); say(`「${c[1]}」는 안전한 행동이에요!`);
          if (lives <= 0) timers.push(setTimeout(() => done(0, '안전한 행동을 위험하다고 골랐어요. 다시 찾아봐요!'), 600)); } });
    }
    phase1();
    return () => { on = false; timers.forEach(clearTimeout); };
  }

  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* 8) 찌 보고 챔질 + 바늘 빼기 문제 (시즌 2 · 8화) */
  function gBite(el, done) {
    const EV = shuffle(['b', 'b', 'b', 'b', 'b', 'b', 'w', 'w', 'w', 'w']), BITES = 6;
    let on = true, k = -1, st = 'idle', hooked = 0, early = 0, missed = 0, win = 0, timers = [];
    el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say>찌를 잘 보세요… 쏙 잠기면 챔질!</div>
      <div class="pond" data-pond data-state="idle"><div class="bob"><i></i></div><div class="ring"></div></div>
      <div style="display:flex;justify-content:center"><button type="button" class="sbtn" data-hook style="font-size:18px;padding:14px 30px">🎣 챔질! (스페이스)</button></div></div>`;
    const pond = el.querySelector('[data-pond]');
    const set = s => { st = s; pond.dataset.state = s; };
    const hud = () => { const h = el.querySelector('[data-hud]'); if (h) h.innerHTML = `<span>🐟 건 물고기 ${hooked} / ${BITES}</span><span>⏳ 남은 찌 ${Math.max(0, EV.length - k - 1)}</span><span>❌ 실수 ${early + missed}</span>`; };
    const say = s => { const d = el.querySelector('[data-say]'); if (d) d.textContent = s; };
    const T = (f, ms) => { const id = setTimeout(() => { if (on) f(); }, ms); timers.push(id); return id; };
    function next() { k++; hud(); if (k >= EV.length) return finish();
      T(() => { const bite = EV[k] === 'b'; set(bite ? 'bite' : 'wave'); if (bite) beep(330, .08, 'square', .05);
        win = T(() => { if (st === 'bite') { missed++; bad(); say('놓쳤어요! 쏙 잠기면 바로 눌러요.'); } set('idle'); next(); }, bite ? 1300 : 1100); }, 900 + Math.random() * 900); }
    function hook() { if (!on || k >= EV.length) return;
      if (st === 'bite') { clearTimeout(win); hooked++; good(); say('걸었다! 🐟'); set('hooked'); hud(); T(() => { set('idle'); next(); }, 600); }
      else if (st !== 'hooked') { early++; bad(); say(st === 'wave' ? '파도에 흔들린 거예요. 쏙 잠길 때까지 기다려요!' : '아직 입질이 없어요. 기다려요!'); hud(); } }
    el.querySelector('[data-hook]').onclick = hook;
    const kd = e => { if (e.code === 'Space') { e.preventDefault(); hook(); } }; addEventListener('keydown', kd);
    function finish() { removeEventListener('keydown', kd);
      const s = hooked >= 6 && early === 0 ? 3 : hooked >= 5 && early <= 1 ? 2 : hooked >= 4 && early <= 3 ? 1 : 0;
      if (!s) return done(0, `물고기 ${hooked}마리, 실수 ${early + missed}번 — 쏙 잠길 때만 눌러서 4마리 이상 걸어 봐요.`);
      el.innerHTML = `<div class="sbox" style="text-align:center"><div class="badge">🐟✨</div><b>${hooked}마리 걸었어요! 마지막 문제</b><div>물고기 입에서 바늘을 뺄 때는?</div>
        <div class="quiz">${[['a', '맨손으로 빨리 잡아 뺀다'], ['b', '장갑 끼고 집게로 천천히 뺀다'], ['c', '낚싯대를 휘둘러 털어 낸다']].map(([q, t]) => `<button type="button" class="sbtn ghost" data-q="${q}">${t}</button>`).join('')}</div><div class="muted" data-qm></div></div>`;
      el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { if (b.dataset.q === 'b') { good(); done(s, `정답! 바늘과 지느러미 가시는 장갑·집게로. 건 물고기 ${hooked}마리 · 실수 ${early + missed}번.`); }
        else { bad(); el.querySelector('[data-qm]').textContent = b.dataset.q === 'a' ? '지느러미 가시와 바늘에 손을 다칠 수 있어요. 다시 골라 보세요.' : '휘두르면 옆 사람이 바늘에 다칠 수 있어요. 다시 골라 보세요.'; } }); }
    hud(); next();
    return () => { on = false; timers.forEach(clearTimeout); removeEventListener('keydown', kd); };
  }

  /* 9) 재고 놓아주기 (시즌 2 · 9화) — 기준 길이는 연습용 */
  function gMeasure(el, done) {
    const LIMIT = [18, 20, 23, 25][Math.random() * 4 | 0], N = 8, MAX = 40, FISH = ['🐟', '🐠', '🐡'];
    const list = []; for (let i = 0; i < N; i++) { let len; do { len = LIMIT - 12 + Math.round(Math.random() * 24); } while (Math.abs(len - LIMIT) < 2); list.push({ len, e: FISH[i % 3] }); }
    if (!list.some(f => f.len < LIMIT)) list[0].len = LIMIT - 5; if (!list.some(f => f.len > LIMIT)) list[1].len = LIMIT + 5;
    let on = true, i = 0, miss = 0, timers = [];
    function show() { if (!on) return; if (i >= N) return done(miss === 0 ? 3 : miss === 1 ? 2 : miss === 2 ? 1 : 0, miss <= 2 ? `물고기 ${N}마리를 잘 재었어요! 실수 ${miss}번. 놓아준 물고기는 자라서 다시 만나요.` : `실수 ${miss}번 — 기준보다 작은 물고기는 꼭 놓아줘요. 다시 해 봐요!`);
      const f = list[i];
      el.innerHTML = `<div class="hud"><span>📏 ${i + 1} / ${N}마리</span><span>❌ 실수 ${miss}</span><span class="muted">연습 기준 ${LIMIT}cm</span></div>
        <div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say>이 물고기는 몇 cm? 기준 ${LIMIT}cm보다 작으면 놓아줘요.</div>
        <div class="ruler" data-len="${f.len}"><div class="limit" style="left:${LIMIT / MAX * 100}%"><span>기준 ${LIMIT}</span></div><div class="fishbar" style="width:${f.len / MAX * 100}%"><span>${f.e}</span></div>
          <div class="ticks">${[0, 10, 20, 30, 40].map(t => `<span style="left:${t / MAX * 100}%">${t}</span>`).join('')}</div></div>
        <div style="text-align:center;font-size:20px;font-weight:900">${f.len}cm</div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" class="sbtn" data-act="free">🌊 놓아주기</button><button type="button" class="sbtn ghost" data-act="keep">🪣 담기</button></div></div>`;
      el.querySelectorAll('[data-act]').forEach(b => b.onclick = () => { if (!on || el.dataset.busy) return; el.dataset.busy = '1'; const small = f.len < LIMIT, ok = (b.dataset.act === 'free') === small;
        if (ok) { good(); el.querySelector('[data-say]').textContent = small ? '좋아요! 손에 물을 적시고 살살 놓아줘요 🌊' : '좋아요! 기준보다 큰 물고기예요.'; }
        else { miss++; bad(); el.querySelector('[data-say]').textContent = small ? `앗! ${f.len}cm는 기준 ${LIMIT}cm보다 작아요. 놓아줘야 해요.` : `${f.len}cm는 기준보다 커서 담아도 돼요.`; }
        timers.push(setTimeout(() => { delete el.dataset.busy; i++; show(); }, 900)); }); }
    show();
    return () => { on = false; timers.forEach(clearTimeout); delete el.dataset.busy; };
  }

  /* 10) 항구 분리수거 (시즌 2 · 10화) */
  function gSort(el, done) {
    const BINS = [['can', '🥫', '캔'], ['pla', '🧴', '플라스틱'], ['vin', '🛍️', '비닐'], ['gen', '🗑️', '일반 쓰레기'], ['hook', '🧰', '바늘 통']];
    const ITEMS = shuffle([['🥤', '음료 캔', 'can'], ['🥫', '통조림 캔', 'can'], ['🍼', '플라스틱 물병', 'pla'], ['🧃', '플라스틱 컵', 'pla'], ['🍬', '사탕 비닐 껍질', 'vin'], ['🛍️', '과자 봉지', 'vin'], ['🪢', '끊어진 낚싯줄', 'gen'], ['🧻', '쓴 휴지', 'gen'], ['🪝', '쓰던 낚싯바늘', 'hook'], ['🎣', '바늘 달린 채비', 'hook']]);
    let on = true, i = 0, miss = 0, timers = [];
    function show() { if (!on) return; if (i >= ITEMS.length) { const s = miss === 0 ? 3 : miss <= 1 ? 2 : miss <= 3 ? 1 : 0; return done(s, s ? `${ITEMS.length}개를 모두 정리했어요! 실수 ${miss}번. 항구가 깨끗해졌어요.` : `실수 ${miss}번 — 바늘은 바늘 통, 낚싯줄은 일반 쓰레기예요. 다시 해 봐요!`); }
      const it = ITEMS[i];
      el.innerHTML = `<div class="hud"><span>♻️ ${i + 1} / ${ITEMS.length}</span><span>❌ 실수 ${miss}</span></div>
        <div class="sbox" style="background:#0E2236"><div style="text-align:center;font-size:54px" data-item="${it[2]}">${it[0]}</div><div style="text-align:center;font-weight:900">${esc(it[1])}</div>
        <div style="text-align:center" class="muted" data-say>어느 통에 넣을까요?</div>
        <div class="bins">${BINS.map(b => `<button type="button" data-bin="${b[0]}"><span>${b[1]}</span>${esc(b[2])}</button>`).join('')}</div></div>`;
      el.querySelectorAll('[data-bin]').forEach(b => b.onclick = () => { if (!on || el.dataset.busy) return; el.dataset.busy = '1'; const ok = b.dataset.bin === it[2], right = BINS.find(x => x[0] === it[2]);
        if (ok) { good(); b.dataset.ok = 'true'; el.querySelector('[data-say]').textContent = it[2] === 'hook' ? '좋아요! 날카로운 건 통에 담아 가져가요.' : '좋아요!'; }
        else { miss++; bad(); b.dataset.no = 'true'; el.querySelector('[data-say]').textContent = `정답: ${right[1]} ${right[2]}.${it[2] === 'hook' ? ' 바늘은 다른 사람이 다치지 않게 따로 담아요.' : ''}`; }
        timers.push(setTimeout(() => { delete el.dataset.busy; i++; show(); }, ok ? 600 : 1300)); }); }
    show();
    return () => { on = false; timers.forEach(clearTimeout); delete el.dataset.busy; };
  }

  /* 공용: 마지막 문제 상자 — opts [[키, 글]], okKey, 틀렸을 때 {키: 설명} */
  function quizBox(el, icon, title, q, opts, okKey, why, onOk) {
    el.innerHTML = `<div class="sbox" style="text-align:center"><div class="badge">${icon}</div><b>${esc(title)}</b><div>${esc(q)}</div>
      <div class="quiz">${opts.map(([k, t]) => `<button type="button" class="sbtn ghost" data-q="${k}">${esc(t)}</button>`).join('')}</div><div class="muted" data-qm></div></div>`;
    el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { if (b.dataset.q === okKey) { good(); onOk(); } else { bad(); el.querySelector('[data-qm]').textContent = (why[b.dataset.q] || '') + ' 다시 골라 보세요.'; } });
  }

  /* 11) 밀물 전에 돌아오기 (시즌 3 · 11화) */
  function gMud(el, done) {
    const END = 20, WARN = 10, DANGER = 16;
    let on = true, t = 0, got = 0, over = false, iv = 0, shells = [];
    el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say>조개를 눌러 모아요. 물이 들기 전에 돌아가요!</div>
      <div class="mud" data-mud data-t="0"><div class="sea" data-sea></div><div class="shore">🏠 바닷가</div></div>
      <div style="display:flex;justify-content:center"><button type="button" class="sbtn" data-back style="font-size:17px;padding:12px 26px">🏃 돌아가기</button></div></div>`;
    const mud = el.querySelector('[data-mud]'), sea = el.querySelector('[data-sea]');
    const say = s => { el.querySelector('[data-say]').textContent = s; };
    const level = () => Math.min(1, t / END);
    const hud = () => { el.querySelector('[data-hud]').innerHTML = `<span>🐚 조개 ${got}</span><span>🌊 물 ${Math.round(level() * 100)}%</span>${t >= WARN ? '<span style="color:#FF8A8D">⚠️ 밀물!</span>' : ''}`; };
    function add() { const b = document.createElement('button'); b.type = 'button'; b.className = 'shell'; b.textContent = Math.random() < .5 ? '🐚' : '🦪'; b.setAttribute('aria-label', '조개');
      b.style.left = (6 + Math.random() * 82) + '%'; b.style.top = (24 + Math.random() * 46) + '%'; b.dataset.y = parseFloat(b.style.top);
      b.onclick = () => { if (over) return; got++; good(); b.remove(); shells = shells.filter(x => x !== b); hud(); add(); };
      mud.appendChild(b); shells.push(b); }
    for (let k = 0; k < 4; k++) add();
    function tick() { if (!on || over) return; t += .1; mud.dataset.t = t.toFixed(1); sea.style.height = (level() * 100) + '%';
      shells.forEach(s => { if (+s.dataset.y < level() * 100) { s.remove(); } }); shells = shells.filter(s => s.isConnected);
      if (Math.abs(t - WARN) < .05) { say('물이 들어오기 시작했어요! 이제 돌아갈 때예요.'); beep(300, .2, 'square', .05); }
      if (t >= DANGER) { over = true; clearInterval(iv); bad(); return done(0, '물에 갇힐 뻔했어요! 밀물이 시작되면 바로 나와야 해요.'); }
      hud(); }
    iv = setInterval(tick, 100);
    el.querySelector('[data-back]').onclick = () => { if (over || !on) return;
      if (got < 5) { say(`아직 조개 ${got}개예요. 5개는 모으고 물이 들기 전에 나와요!`); beep(220, .1); return; }
      over = true; clearInterval(iv); const s = t <= 12 ? 3 : t <= 14 ? 2 : 1;
      done(s, `조개 ${got}개를 들고 물이 ${Math.round(level() * 100)}% 찼을 때 돌아왔어요.${s === 3 ? ' 넉넉하게 나왔어요!' : ' 다음엔 조금 더 일찍!'}`); };
    hud();
    return () => { on = false; clearInterval(iv); };
  }

  /* 12) 여기서 낚시해도 될까? (시즌 3 · 12화) */
  function gZone(el, done) {
    const CARDS = shuffle([['🚧', '난간이 있는 정해진 낚시 자리', true, '네, 정해진 자리는 안전하게 만들어 둔 곳이에요.'], ['🦺', '구명조끼 입고 둘 이상 함께', true, '맞아요, 혼자보다 둘 이상이 안전해요.'], ['🧱', '바닥이 마르고 평평한 방파제 안쪽', true, '맞아요, 미끄럽지 않은 자리가 좋아요.'], ['🪧', '출입 가능 안내가 있는 낚시 공원', true, '맞아요, 안내를 따르면 돼요.'],
      ['🔺', '테트라포드 위', false, '둥글고 미끄러워 틈에 빠지면 혼자 못 나와요.'], ['⛔', '출입 금지 표지가 있는 방파제 끝', false, '금지 표지가 있으면 들어가지 않아요.'], ['🌙', '밤에 혼자 테트라포드', false, '밤·혼자·테트라포드는 가장 위험한 조합이에요.'], ['🌊', '파도가 넘치는 방파제 끝', false, '파도가 넘치면 휩쓸릴 수 있어요. 바로 물러나요.']]);
    let on = true, i = 0, miss = 0, timers = [], iv = 0, left = 6;
    function show() { clearInterval(iv); if (!on) return; if (i >= CARDS.length) { const s = miss === 0 ? 3 : miss <= 1 ? 2 : miss <= 2 ? 1 : 0; return done(s, s ? `${CARDS.length}곳 중 ${CARDS.length - miss}곳을 맞혔어요! 안전한 자리에서 낚시해요.` : `실수 ${miss}번 — 테트라포드와 금지 구역은 꼭 피해요. 다시 해 봐요!`); }
      const c = CARDS[i]; left = 6;
      el.innerHTML = `<div class="hud"><span>🚧 ${i + 1} / ${CARDS.length}</span><span>❌ 실수 ${miss}</span><span data-left>⏱ 6초</span></div>
        <div class="sbox" style="background:#0E2236;text-align:center"><div style="font-size:56px">${c[0]}</div><div style="font-weight:900;font-size:17px" data-card="${c[2] ? 'ok' : 'no'}">${esc(c[1])}</div><div class="muted" data-say>여기서 낚시해도 될까요?</div>
        <div style="display:flex;gap:8px;justify-content:center"><button type="button" class="sbtn" data-a="ok">⭕ 괜찮아요</button><button type="button" class="sbtn" style="background:#8A2A2D;border-color:#B5474A" data-a="no">❌ 위험해요</button></div></div>`;
      const ans = a => { if (!on || el.dataset.busy) return; el.dataset.busy = '1'; clearInterval(iv); const ok = a === (c[2] ? 'ok' : 'no');
        if (ok) good(); else { miss++; bad(); } el.querySelector('[data-say]').textContent = (a == null ? '시간이 지났어요! ' : ok ? '정답! ' : '앗! ') + c[3];
        timers.push(setTimeout(() => { delete el.dataset.busy; i++; show(); }, ok ? 900 : 1500)); };
      el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => ans(b.dataset.a));
      iv = setInterval(() => { left--; const l = el.querySelector('[data-left]'); if (l) l.textContent = `⏱ ${Math.max(0, left)}초`; if (left <= 0) ans(null); }, 1000); }
    show();
    return () => { on = false; clearInterval(iv); timers.forEach(clearTimeout); delete el.dataset.busy; };
  }

  /* 13) 마른 바위 디디기 (시즌 3 · 13화) */
  function gRock(el, done) {
    const C = 4, R = 6; let on = true, lives = 3, row = R, col = -1, timers = [];
    const path = []; let pc = Math.random() * C | 0; for (let r = R - 1; r >= 0; r--) { path[r] = pc; pc = Math.max(0, Math.min(C - 1, pc + (Math.random() * 3 | 0) - 1)); }
    const grid = []; for (let r = 0; r < R; r++) { grid[r] = []; for (let c = 0; c < C; c++) grid[r][c] = c === path[r] ? 'dry' : Math.random() < .3 ? 'dry' : Math.random() < .5 ? 'wet' : 'moss'; }
    const TXT = { dry: ['🪨', '마른 바위'], wet: ['💧', '젖은 바위'], moss: ['🌿', '이끼 바위'] };
    function draw(msg) {
      el.innerHTML = `<div class="hud"><span>🪨 ${R - row} / ${R}칸</span><span>❤️ ${'♥'.repeat(Math.max(0, lives))}</span></div>
        <div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say>${esc(msg || '바로 위·대각선 위 칸 중 마른 바위를 골라요!')}</div>
        <div class="rocks">${grid.map((rw, r) => rw.map((t, c) => { const can = r === row - 1 && (col < 0 || Math.abs(c - col) <= 1); const me = r === row && c === col;
          return `<button type="button" class="rk" data-r="${r}" data-c="${c}" data-t="${t}" ${can ? 'data-can="true"' : ''} aria-label="${TXT[t][1]}">${me ? '🧒' : TXT[t][0]}</button>`; }).join('')).join('')}</div>
        <div style="text-align:center" class="muted">${row === R ? '🧒 출발: 아래 해안' : ''} · 꼭대기 = 안전한 높은 곳</div></div>`;
      el.querySelectorAll('[data-can]').forEach(b => b.onclick = () => { if (!on || lives <= 0) return; const r = +b.dataset.r, c = +b.dataset.c, t = grid[r][c];
        if (t === 'dry') { row = r; col = c; good(); if (row === 0) { draw('꼭대기 도착!'); return timers.push(setTimeout(() => done(lives === 3 ? 3 : lives === 2 ? 2 : 1, `높은 곳까지 무사히 올라왔어요! 남은 하트 ${lives}개.`), 500)); }
          // 막다른 길 방지: 다음 줄 이웃 칸에 마른 바위가 하나도 없으면 하나를 마른 바위로
          const nb = [col - 1, col, col + 1].filter(x => x >= 0 && x < C); if (!nb.some(x => grid[row - 1][x] === 'dry')) grid[row - 1][nb[Math.random() * nb.length | 0]] = 'dry';
          draw('좋아요! 다음 칸은?'); }
        else { lives--; bad(); if (lives <= 0) { draw('미끄러졌어요!'); return timers.push(setTimeout(() => done(0, '젖은 바위와 이끼에서 너무 많이 미끄러졌어요. 회색 마른 바위만 밟아요!'), 600)); }
          draw(t === 'moss' ? '앗! 초록 이끼는 얼음처럼 미끄러워요.' : '앗! 젖은 바위는 미끄러워요.'); } }); }
    draw();
    return () => { on = false; timers.forEach(clearTimeout); };
  }

  /* 14) 구명환 던지기 (시즌 3 · 14화) */
  function gRescue(el, done) {
    let on = true, iv = 0, timers = [];
    quizBox(el, '🆘', '친구가 물에 빠졌어요!', '가장 먼저 어떻게 할까요?', [['a', '바로 뛰어들어 구한다'], ['b', '크게 알리고 119 신고, 뜨는 것 찾기'], ['c', '사진부터 찍는다']], 'b',
      { a: '뛰어들면 두 사람 모두 위험해져요.', c: '먼저 알리고 신고해야 해요.' }, () => timers.push(setTimeout(throwing, 500)));
    function throwing() { if (!on) return;
      const TRIES = 5; let tri = 0, hit = 0, m = 10, dir = 1, px = 30 + Math.random() * 40, pv = (Math.random() < .5 ? -1 : 1) * .25, busy = false;
      el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say>노란 표시가 친구 위에 오면 던져요!</div>
        <div class="lane" data-lane><div class="who" data-who>🙋</div><div class="aim" data-aim></div><div class="ring2" data-ring>🛟</div></div>
        <div style="display:flex;justify-content:center"><button type="button" class="sbtn" data-throw style="font-size:17px;padding:12px 28px">🛟 던지기! (스페이스)</button></div></div>`;
      const who = el.querySelector('[data-who]'), aim = el.querySelector('[data-aim]'), ring = el.querySelector('[data-ring]'), lane = el.querySelector('[data-lane]');
      const hud = () => { el.querySelector('[data-hud]').innerHTML = `<span>🛟 던진 횟수 ${tri} / ${TRIES}</span><span>🙌 구조 ${hit}</span>`; };
      const say = s => { el.querySelector('[data-say]').textContent = s; };
      hud();
      iv = setInterval(() => { if (!on || busy) return; m += dir * 1.6; if (m >= 96) dir = -1; else if (m <= 4) dir = 1; px += pv; if (px >= 85) pv = -Math.abs(pv); else if (px <= 15) pv = Math.abs(pv);
        aim.style.left = m + '%'; who.style.left = px + '%'; lane.dataset.m = m.toFixed(1); lane.dataset.p = px.toFixed(1); }, 30);
      function fire() { if (!on || busy || tri >= TRIES) return; busy = true; tri++; const ok = Math.abs(m - px) < 8;
        ring.style.left = m + '%'; ring.style.opacity = 1; if (ok) { hit++; good(); say('잡았다! 친구가 구명환을 꽉 잡았어요.'); } else { bad(); say(m < px ? '조금 왼쪽에 떨어졌어요.' : '조금 오른쪽에 떨어졌어요.'); } hud();
        timers.push(setTimeout(() => { ring.style.opacity = 0; busy = false;
          if (tri >= TRIES) { clearInterval(iv); removeEventListener('keydown', kd); const s = hit >= 4 ? 3 : hit === 3 ? 2 : 0; done(s, s ? `${TRIES}번 중 ${hit}번 구명환을 닿게 던졌어요. 알리고·신고하고·던지기!` : `${hit}번 맞혔어요 — 3번 이상 맞혀 봐요. 표시가 친구와 겹칠 때 던져요.`); } }, 800)); }
      el.querySelector('[data-throw]').onclick = fire;
      const kd = e => { if (e.code === 'Space') { e.preventDefault(); fire(); } }; addEventListener('keydown', kd); timers.push(() => removeEventListener('keydown', kd)); }
    return () => { on = false; clearInterval(iv); timers.forEach(t => typeof t === 'function' ? t() : clearTimeout(t)); };
  }

  /* 15) 바다 친구 짝 맞추기 (시즌 3 · 15화) */
  function gFriends(el, done) {
    const F = [['🐢', '바다거북'], ['🐬', '돌고래'], ['🦭', '물범'], ['🐋', '고래'], ['🪸', '산호'], ['🦀', '게']];
    const deck = shuffle(F.concat(F).map(([e, n], k) => ({ e, n, k: e })));
    let on = true, open = [], found = 0, moves = 0, lock = false, timers = [];
    el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say>카드를 두 장씩 뒤집어 같은 친구를 찾아요!</div>
      <div class="mem">${deck.map((c, k) => `<button type="button" data-m="${k}" data-k="${c.k}" aria-label="뒤집힌 카드">🌊</button>`).join('')}</div></div>`;
    const H = () => { el.querySelector('[data-hud]').innerHTML = `<span>🐢 찾은 짝 ${found} / ${F.length}</span><span>🔄 뒤집기 ${moves}번</span>`; };
    const say = s => { el.querySelector('[data-say]').textContent = s; };
    H();
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (!on || lock || b.dataset.open) return; const c = deck[+b.dataset.m];
      b.dataset.open = '1'; b.textContent = c.e; b.setAttribute('aria-label', c.n); open.push(b);
      if (open.length < 2) return; moves++; const [x, y] = open; open = [];
      if (x.dataset.k === y.dataset.k) { found++; good(); x.dataset.done = y.dataset.done = 'true'; say(`${c.n} 찾았어요! 다치거나 그물에 걸린 바다 친구는 만지지 말고 119에 알려요.`); H();
        if (found === F.length) timers.push(setTimeout(() => { const s = moves <= 10 ? 3 : moves <= 14 ? 2 : 1;
          quizBox(el, '🐢💙', '모두 찾았어요! 마지막 문제', '바닷가에서 다친 바다거북을 발견하면?', [['a', '집에 데려가 돌본다'], ['b', '만지지 말고 119에 알린다'], ['c', '바다로 밀어 넣는다']], 'b',
            { a: '바다 동물은 전문가가 돌봐야 해요.', c: '다친 동물을 옮기면 더 다칠 수 있어요.' }, () => done(s, `정답! 바다 친구 짝 ${F.length}개를 ${moves}번 만에 찾았어요.`)); }, 600)); }
      else { lock = true; bad(); H(); timers.push(setTimeout(() => { [x, y].forEach(z => { delete z.dataset.open; z.textContent = '🌊'; z.setAttribute('aria-label', '뒤집힌 카드'); }); lock = false; }, 700)); } });
    return () => { on = false; timers.forEach(clearTimeout); };
  }

  /* 16) 출조할까 쉴까 (시즌 4 · 16화) — 앱의 주의 기준: 풍속 7m/s · 파고 1.5m, 기상특보 */
  function gSky(el, done) {
    const W_LIM = 7, H_LIM = 1.5;
    const CARDS = shuffle([['☀️', '맑음', 3, .5, ''], ['⛅', '구름 조금', 5, .8, ''], ['🌤️', '맑음', 4, 1.0, ''], ['🌥️', '흐림', 6, 1.2, ''],
      ['☀️', '맑음', 11, 1.8, ''], ['🌬️', '구름 많음', 8, 1.0, ''], ['⛅', '구름 조금', 5, 2.0, ''], ['☀️', '맑음', 15, 3.2, '풍랑주의보']]);
    let on = true, i = 0, miss = 0, timers = [];
    const reason = c => c[4] ? `${c[4]}가 나오면 배가 나가지 않아요.` : c[2] >= W_LIM && c[3] >= H_LIM ? `풍속 ${c[2]}m/s, 파고 ${c[3]}m — 둘 다 주의 수준이에요.` : c[2] >= W_LIM ? `풍속 ${c[2]}m/s는 ${W_LIM}m/s 이상이라 주의예요.` : c[3] >= H_LIM ? `파고 ${c[3]}m는 ${H_LIM}m 이상이라 주의예요.` : `풍속·파고가 낮고 특보도 없어요.`;
    function show() { if (!on) return;
      if (i >= CARDS.length) { const s = miss === 0 ? 3 : miss <= 1 ? 2 : miss <= 2 ? 1 : 0;
        if (!s) return done(0, `실수 ${miss}번 — 맑아도 바람·물결이 세면 쉬어요. 다시 해 봐요!`);
        return quizBox(el, '🌤️🌊', '예보 카드를 모두 봤어요! 마지막 문제', '하늘은 맑은데 풍랑주의보가 나왔어요. 어떻게 할까요?', [['a', '맑으니까 출조한다'], ['b', '출조를 미루고 공식 특보를 확인한다'], ['c', '가까운 바다만 잠깐 나간다']], 'b',
          { a: '특보가 나오면 배가 나가지 않아요. 하늘보다 특보가 먼저예요.', c: '가까운 바다도 바람과 파도는 똑같이 위험해요.' }, () => done(s, `정답! 예보 ${CARDS.length}장 중 ${CARDS.length - miss}장을 맞혔어요. 출조 전날과 아침에 예보를 꼭 다시 봐요.`)); }
      const c = CARDS[i], go = c[2] < W_LIM && c[3] < H_LIM && !c[4];
      el.innerHTML = `<div class="hud"><span>🌤️ ${i + 1} / ${CARDS.length}</span><span>❌ 실수 ${miss}</span><span class="muted">주의 기준: 풍속 ${W_LIM}m/s · 파고 ${H_LIM}m</span></div>
        <div class="sbox" style="background:#0E2236;text-align:center"><div style="font-size:56px">${c[0]}</div><div style="font-weight:900;font-size:17px">내일 예보: ${esc(c[1])}</div>
        <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap;font-weight:800" data-go="${go ? 'go' : 'rest'}"><span>💨 풍속 ${c[2]}m/s</span><span>🌊 파고 ${c[3]}m</span>${c[4] ? `<span style="color:#FF8A8D">⚠️ ${esc(c[4])}</span>` : '<span class="muted">특보 없음</span>'}</div>
        <div class="muted" data-say>출조해도 될까요?</div>
        <div style="display:flex;gap:8px;justify-content:center"><button type="button" class="sbtn" data-a="go">🚤 가요</button><button type="button" class="sbtn" style="background:#8A2A2D;border-color:#B5474A" data-a="rest">🏠 쉬어요</button></div></div>`;
      el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (!on || el.dataset.busy) return; el.dataset.busy = '1'; const ok = (b.dataset.a === 'go') === go;
        if (ok) good(); else { miss++; bad(); }
        el.querySelector('[data-say]').textContent = (ok ? '정답! ' : '앗! ') + reason(c) + (go ? ' 출조해도 좋아요.' : ' 오늘은 쉬어요.');
        timers.push(setTimeout(() => { delete el.dataset.busy; i++; show(); }, ok ? 1000 : 1700)); }); }
    show();
    return () => { on = false; timers.forEach(clearTimeout); delete el.dataset.busy; };
  }

  /* 17) 안개 속 조심조심 (시즌 4 · 17화) — 숫자 단서로 숨은 바위를 피해 항구까지 */
  function gFog(el, done) {
    const R = 6, C = 5, ROCKS = 8, at = (r, c) => r * C + c, inB = (r, c) => r >= 0 && r < R && c >= 0 && c < C;
    let on = true, r = R - 1, c = 2, hits = 0, ears = 4, timers = [], msg = '안개가 짙어요. 천천히 한 칸씩!';
    // 안전한 길을 먼저 정하고(아래 → 위), 남은 칸에만 바위를 숨김 — 언제나 갈 수 있는 길이 있음
    const path = new Set([at(R - 1, 2)]); { let pr = R - 1, pc = 2; while (pr > 0) { const d = Math.floor(Math.random() * 3); if (d === 0 && pc > 0) pc--; else if (d === 1 && pc < C - 1) pc++; else pr--; path.add(at(pr, pc)); } }
    const goal = [...path].pop(), rest = shuffle([...Array(R * C).keys()].filter(k => !path.has(k) && k !== at(R - 1, 1) && k !== at(R - 1, 3)));
    const rock = new Set(rest.slice(0, ROCKS)), seen = new Set([at(r, c)]), found = new Set();
    const near = (y, x) => { let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dy || dx) && inB(y + dy, x + dx) && rock.has(at(y + dy, x + dx))) n++; return n; };
    const adj = (y, x) => Math.abs(y - r) + Math.abs(x - c) === 1;
    function draw() {
      el.innerHTML = `<div class="hud"><span>🛟 하트 ${'❤️'.repeat(3 - hits)}${'🖤'.repeat(hits)}</span><span>👂 소리 듣기 ${ears}번</span></div>
        <div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say>${esc(msg)}</div>
        <div data-fog style="display:grid;grid-template-columns:repeat(${C},minmax(0,1fr));gap:5px;width:100%;max-width:340px;margin:0 auto">${[...Array(R * C).keys()].map(k => { const y = Math.floor(k / C), x = k % C, me = y === r && x === c, s = seen.has(k), f = found.has(k);
          return `<button type="button" data-c="${k}" ${adj(y, x) ? '' : 'tabindex="-1"'} aria-label="${me ? '내 배' : f ? '바위' : k === goal ? '항구' : s ? '지나온 물, 둘레 바위 ' + near(y, x) : '안개'}" style="aspect-ratio:1;border-radius:10px;font:800 18px inherit;color:#fff;cursor:pointer;touch-action:manipulation;border:2px solid ${adj(y, x) ? '#F5C46B' : '#3A4652'};background:${me ? '#1F6C80' : f ? '#4A3A34' : s ? '#16405E' : '#6E7F8E'}">${me ? '🚤<span style="font-size:12px">' + near(y, x) + '</span>' : f ? '🪨' : k === goal ? '⚓' : s ? near(y, x) || '·' : '🌫️'}</button>`; }).join('')}</div>
        <div style="display:flex;justify-content:center"><button type="button" class="sbtn" data-ear ${ears ? '' : 'disabled'}>👂 소리 듣기</button></div></div>`;
      el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => go(Math.floor(+b.dataset.c / C), +b.dataset.c % C));
      el.querySelector('[data-ear]').onclick = listen;
    }
    function listen() { if (!on || !ears) return; ears--; let n = 0;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dy, dx]) => { const y = r + dy, x = c + dx; if (!inB(y, x)) return; const k = at(y, x); if (rock.has(k)) { found.add(k); n++; } else seen.add(k); });
      msg = n ? `철썩! 바로 옆에 바위 ${n}개가 있어요.` : '조용해요. 바로 옆 네 칸은 안전해요.'; beep(520, .1); draw(); }
    function go(y, x) { if (!on || !inB(y, x) || !adj(y, x)) return; const k = at(y, x);
      if (found.has(k)) { msg = '거긴 바위예요. 돌아가요!'; draw(); return; }
      if (rock.has(k)) { found.add(k); hits++; bad(); msg = '쿵! 바위예요. 더 천천히 살펴요.'; draw();
        if (hits >= 3) { on = false; timers.push(setTimeout(() => done(0, '바위에 세 번 부딪혔어요. 숫자와 소리를 살피며 다시 해 봐요!'), 700)); } return; }
      r = y; c = x; seen.add(k); beep(440, .06);
      if (k === goal) { on = false; good(); const s = 3 - hits;
        return quizBox(el, '🌫️⚓', '항구에 도착했어요! 마지막 문제', '바다에 짙은 안개가 끼었어요. 어떻게 할까요?', [['a', '안개가 더 짙어지기 전에 빨리 달린다'], ['b', '속도를 줄이고 선장님·해경 안내에 따라 기다린다'], ['c', '앞을 보려고 뱃머리에 올라선다']], 'b',
          { a: '앞이 안 보일 때 빨리 달리면 부딪히기 쉬워요.', c: '뱃머리는 떨어지기 쉬워요. 자리에 앉아 손잡이를 잡아요.' }, () => done(s, `정답! 바위에 ${hits}번 부딪히고 항구까지 왔어요.`)); }
      const n = near(r, c); msg = n ? `둘레에 바위 ${n}개가 숨어 있어요.` : '둘레에 바위가 없어요.'; draw(); }
    const kd = e => { const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (!d || !on || !el.isConnected) return; e.preventDefault(); go(r + d[0], c + d[1]); };
    addEventListener('keydown', kd); draw();
    return () => { on = false; removeEventListener('keydown', kd); timers.forEach(clearTimeout); };
  }

  /* 18) 번쩍, 몇 초 뒤 쾅? (시즌 4 · 18화) — 소리 약 340m/s: 3초 ≈ 1km */
  function gThunder(el, done) {
    const ROUNDS = shuffle([3, 6, 9, 12, 15]).slice(0, 4);
    let on = true, i = 0, miss = 0, timers = [];
    function round() { if (!on) return;
      if (i >= ROUNDS.length) { const s = miss === 0 ? 3 : miss <= 1 ? 2 : miss <= 2 ? 1 : 0;
        if (!s) return done(0, `실수 ${miss}번 — 초 수를 3으로 나누면 km예요. 다시 해 봐요!`);
        return quizBox(el, '⚡🎣', '번개 거리 맞히기 끝! 마지막 문제', '낚시 중에 천둥이 들려요. 어떻게 할까요?', [['a', '한 마리만 더 잡고 정리한다'], ['b', '낚싯대를 내려놓고 실내·선실로 간다'], ['c', '우산을 쓰고 계속한다']], 'b',
          { a: '천둥이 들리면 이미 번개가 닿을 수 있는 거리예요.', c: '우산·낚싯대처럼 길고 뾰족한 물건은 더 위험해요.' }, () => done(s, `정답! 거리 ${ROUNDS.length}문제 중 ${ROUNDS.length - miss}문제를 맞혔어요. 천둥이 그치고 30분 뒤에 다시 나가요.`)); }
      const sec = ROUNDS[i], km = sec / 3;
      el.innerHTML = `<div class="hud"><span>⚡ ${i + 1} / ${ROUNDS.length}</span><span>❌ 실수 ${miss}</span><span class="muted">3초 ≈ 1km</span></div>
        <div class="sbox" style="background:#0E2236;text-align:center"><div style="font-size:60px" data-sky>☁️</div><div style="font-weight:900;font-size:22px" data-count data-sec="${sec}">준비…</div>
        <div class="muted" data-say>번쩍 다음 「쾅」까지 초를 세어요(화면은 4배 빠르게 세요).</div><div class="quiz" data-opts hidden>${shuffle([km, km + 1, Math.max(1, km - 1) === km ? km + 2 : km - 1]).map(k => `<button type="button" class="sbtn ghost" data-km="${k}">약 ${k}km</button>`).join('')}</div></div>`;
      const sky = el.querySelector('[data-sky]'), cnt = el.querySelector('[data-count]');
      timers.push(setTimeout(() => { if (!on) return; sky.textContent = '⚡'; beep(1200, .08, 'square', .05); let t = 0; cnt.textContent = '0초';
        const iv = setInterval(() => { if (!on) return clearInterval(iv); t++; cnt.textContent = `${t}초`; sky.textContent = '☁️';
          if (t >= sec) { clearInterval(iv); sky.textContent = '💥'; cnt.textContent = `${sec}초 뒤 쾅!`; beep(90, .5, 'sawtooth', .08); el.querySelector('[data-opts]').hidden = false; } }, 250);
        timers.push(() => clearInterval(iv)); }, 700));
      el.querySelectorAll('[data-km]').forEach(b => b.onclick = () => { if (!on || el.dataset.busy) return; el.dataset.busy = '1'; const ok = +b.dataset.km === km;
        if (ok) good(); else { miss++; bad(); }
        el.querySelector('[data-say]').textContent = `${ok ? '정답! ' : '앗! '}${sec}초 ÷ 3 = 약 ${km}km. 그래도 천둥이 들리면 바로 피해요.`;
        timers.push(setTimeout(() => { delete el.dataset.busy; i++; round(); }, ok ? 1100 : 1700)); }); }
    round();
    return () => { on = false; timers.forEach(t => typeof t === 'function' ? t() : clearTimeout(t)); delete el.dataset.busy; };
  }

  /* 19) 출조 계획 순서 맞히기 + 이럴 땐? (시즌 4 · 19화) */
  function gPlan(el, done) {
    const STEPS = [['📅', '전날 예보(바람·파고·특보) 보기'], ['🏠', '가족에게 어디로·언제 오는지 알리기'], ['🎒', '구명조끼·따뜻한 옷 챙기기'], ['🌅', '출발 아침에 예보 다시 보기'], ['⚓', '항구에서 선장님 안내 듣기']];
    const CASES = shuffle([['아침 예보에 풍랑주의보가 나왔어요', 'rest', '특보가 나오면 배가 나가지 않아요. 다음에 가요.'], ['바람 3m/s, 파고 0.5m, 특보 없음', 'go', '바람과 물결이 약해서 괜찮아요.'], ['선장님이 「오늘은 못 나가요」라고 했어요', 'rest', '선장님 결정을 따라요. 바다를 가장 잘 아는 분이에요.'], ['출발 전 천둥소리가 들려요', 'rest', '천둥이 그치고 30분 뒤에 다시 판단해요.']]);
    let on = true, miss = 0, timers = [];
    function phase1() { let next = 0; const order = shuffle(STEPS.map((s, k) => k));
      el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say>출조 준비를 순서대로 눌러요! (1번부터)</div>
        <div class="steps">${order.map(k => `<button type="button" data-s="${k}"><span>${STEPS[k][0]}</span>${esc(STEPS[k][1])}</button>`).join('')}</div><ol class="done" data-list></ol></div>`;
      const hud = () => { el.querySelector('[data-hud]').innerHTML = `<span>🗓️ 순서 ${next} / ${STEPS.length}</span><span>❌ 실수 ${miss}</span>`; };
      const say = s => { el.querySelector('[data-say]').textContent = s; };
      hud();
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (!on || b.disabled) return; const k = +b.dataset.s;
        if (k === next) { b.disabled = true; b.dataset.ok = 'true'; next++; good(); el.querySelector('[data-list]').insertAdjacentHTML('beforeend', `<li>${STEPS[k][0]} ${esc(STEPS[k][1])}</li>`); hud();
          say(next < STEPS.length ? '좋아요! 다음은?' : '계획 완성! 이제 「이럴 땐?」 문제예요.'); if (next === STEPS.length) timers.push(setTimeout(phase2, 800)); }
        else { miss++; bad(); hud(); say(`앗, 아직이에요! 「${STEPS[next][1]}」가 먼저예요.`); } }); }
    function phase2() { if (!on) return; let i = 0;
      const show = () => { if (!on) return;
        if (i >= CASES.length) { const s = miss === 0 ? 3 : miss <= 2 ? 2 : miss <= 4 ? 1 : 0;
          return done(s, s ? `계획과 판단 모두 마쳤어요! 실수 ${miss}번. 날씨 박사 배지까지 한 화 남았어요!` : `실수 ${miss}번 — 예보를 두 번 보고, 특보·천둥·선장님 말엔 쉬어요. 다시 해 봐요!`); }
        const c = CASES[i];
        el.innerHTML = `<div class="hud"><span>🤔 이럴 땐? ${i + 1} / ${CASES.length}</span><span>❌ 실수 ${miss}</span></div>
          <div class="sbox" style="background:#0E2236;text-align:center"><div style="font-weight:900;font-size:17px" data-case="${c[1]}">${esc(c[0])}</div><div class="muted" data-say>어떻게 할까요?</div>
          <div style="display:flex;gap:8px;justify-content:center"><button type="button" class="sbtn" data-a="go">🚤 출발해요</button><button type="button" class="sbtn" style="background:#8A2A2D;border-color:#B5474A" data-a="rest">🏠 미뤄요</button></div></div>`;
        el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (!on || el.dataset.busy) return; el.dataset.busy = '1'; const ok = b.dataset.a === c[1];
          if (ok) good(); else { miss++; bad(); } el.querySelector('[data-say]').textContent = (ok ? '정답! ' : '앗! ') + c[2];
          timers.push(setTimeout(() => { delete el.dataset.busy; i++; show(); }, ok ? 1000 : 1700)); }); };
      show(); }
    phase1();
    return () => { on = false; timers.forEach(clearTimeout); delete el.dataset.busy; };
  }

  /* 20) 먼바다 너울 살피기 (시즌 4 · 20화) — 바람이 약해도 멀리서 온 너울이 무리 지어 덮침 */
  function gFar(el, done) {
    const N = 12, TOTAL = 44, TICK = 600;
    let on = true, t = 0, hearts = 3, fish = 0, up = false, lane = Array(N).fill(0), plan = [0, 0, 0, 0], timers = [], msg = '바람은 약해요. 그래도 먼바다를 잘 살펴요!';
    // 0 = 잔물결, 1 = 큰 너울. 큰 너울은 2~3개씩 무리 지어 와요(사이사이 잔물결)
    function feed() { if (!plan.length) { const gap = 5 + Math.floor(Math.random() * 4), n = 2 + (Math.random() < .5 ? 1 : 0);
        for (let k = 0; k < gap; k++) plan.push(0); for (let k = 0; k < n; k++) { plan.push(1); if (k < n - 1) plan.push(0); } }
      return plan.shift(); }
    el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say></div>
      <div class="muted" style="display:flex;justify-content:space-between;font-size:12px"><span>⬅ 먼바다</span><span>방파제 ➡</span></div>
      <div style="display:flex;gap:4px;align-items:flex-end"><div data-lane style="flex:1;display:grid;grid-template-columns:repeat(${N},minmax(0,1fr));gap:3px;align-items:end;min-height:46px"></div>
        <div style="width:46px;display:flex;flex-direction:column;gap:3px;text-align:center;font-size:20px"><div data-hi style="height:30px;border-radius:6px"></div><div data-lo style="height:30px;border-radius:6px"></div></div></div>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" class="sbtn" data-mv="up">⬆️ 높은 안쪽으로</button><button type="button" class="sbtn ghost" data-mv="down">🎣 물가에서 낚시</button></div></div>`;
    const $ = s => el.querySelector(s);
    function draw() {
      $('[data-hud]').innerHTML = `<span>🛟 하트 ${'❤️'.repeat(hearts)}${'🖤'.repeat(3 - hearts)}</span><span>🐟 ${fish}마리</span><span>⏱ ${Math.max(0, TOTAL - t)}</span><span class="muted">💨 바람 2m/s(약함)</span>`;
      $('[data-say]').textContent = msg;
      const L = $('[data-lane]'); L.dataset.lane = lane.join('');
      L.innerHTML = lane.map(v => `<div style="height:${v ? 44 : 18}px;border-radius:8px;background:${v ? '#2F7FB5' : '#1B4A6B'};display:flex;align-items:center;justify-content:center;font-size:${v ? 18 : 11}px">${v ? '🌊' : '〰'}</div>`).join('');
      const hi = $('[data-hi]'), lo = $('[data-lo]'); el.dataset.up = up ? '1' : '0';
      hi.style.background = up ? '#1F6C80' : '#3A4652'; hi.textContent = up ? '🧍' : '';
      lo.style.background = up ? '#3A4652' : '#1F6C80'; lo.textContent = up ? '' : '🎣'; }
    function move(u) { if (!on) return; up = u; draw(); }
    function finish() { on = false; clearInterval(iv);
      if (hearts <= 0) return done(0, '너울에 세 번 맞았어요. 먼바다에 큰 물결이 보이면 미리 물러나요!');
      let s = hearts; if (fish < 3) s = Math.min(s, 1);
      quizBox(el, '🌊⚓', '너울을 모두 지켜봤어요! 마지막 문제', '바람은 약한데 「너울」 안내가 나왔어요. 방파제 낚시는?', [['a', '바람이 약하니 물가 끝에서 한다'], ['b', '물가에서 떨어지고, 큰 너울이 계속되면 낚시를 쉰다'], ['c', '파도 사진을 찍으러 가까이 간다']], 'b',
        { a: '너울은 바람이 약해도 멀리서 밀려와 갑자기 넘칠 수 있어요.', c: '파도 구경·사진은 방파제 끝에서 가장 위험해요.' },
        () => done(s, `정답! 너울에 ${3 - hearts}번 맞고 ${fish}마리를 낚았어요.${fish < 3 ? ' 잔물결일 땐 물가로 돌아와 낚시해도 돼요.' : ''} 시즌 4 「바다 날씨 박사」 도전 완료!`)); }
    function tick() { if (!on) return;
      const arrive = lane[N - 1]; lane.pop(); lane.unshift(t < TOTAL - N ? feed() : 0); t++;
      if (arrive === 1) { if (up) { beep(520, .1); msg = '휴, 물러나 있어서 무사해요! 너울은 몇 개씩 이어서 와요.'; }
        else { hearts--; bad(); msg = '철썩! 너울이 방파제를 넘었어요. 큰 물결이 보이면 미리 물러나요!'; } }
      else if (!up && t % 3 === 0) { fish++; beep(780, .08); msg = '잔물결이라 낚시하기 좋아요. 한 마리!'; }
      else if (lane.slice(N - 4).includes(1) && !up) msg = '큰 너울이 가까이 왔어요! 물러나요!';
      draw();
      if (hearts <= 0 || t >= TOTAL) finish(); }
    el.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => move(b.dataset.mv === 'up'));
    const kd = e => { if (!on || !el.isConnected) return; if (e.key === 'ArrowUp') { e.preventDefault(); move(true); } else if (e.key === 'ArrowDown') { e.preventDefault(); move(false); } };
    addEventListener('keydown', kd); draw();
    const iv = setInterval(tick, TICK);
    return () => { on = false; clearInterval(iv); removeEventListener('keydown', kd); timers.forEach(clearTimeout); };
  }

  /* 21) 멀미 없는 자리 찾기 (시즌 5 · 21화) — 배 가운데·낮은 자리가 덜 흔들림 */
  function gSeasick(el, done) {
    const SEATS = [['bow', '🔺 뱃머리 맨 앞', '앞쪽은 파도를 먼저 받아 위아래로 가장 크게 흔들려요.'], ['front', '⬆️ 앞쪽 자리', '앞쪽은 가운데보다 많이 흔들려요.'], ['mid', '⏺ 배 가운데 낮은 자리', ''], ['back', '⬇️ 뒤쪽 자리', '가운데보다는 흔들려요. 엔진 냄새가 나기도 해요.'], ['roof', '🔼 높은 조타실 옆', '높은 곳일수록 좌우로 크게 흔들려요.']];
    const CARDS = shuffle([['🌅', '먼 수평선 바라보기', true], ['😴', '전날 푹 자기', true], ['💊', '멀미약은 설명서에 적힌 시간에 미리', true], ['🌬️', '바깥 바람 쐬기', true],
      ['📱', '배 안에서 휴대폰 오래 보기', false], ['🍔', '출항 직전 배부르게 먹기', false], ['📖', '흔들리는 선실에서 책 읽기', false], ['🫗', '빈속으로 타기', false]]);
    let on = true, miss = 0, timers = [];
    function phase1() {
      el.innerHTML = `<div class="hud"><span>🚤 자리 고르기</span><span>❌ 실수 ${miss}</span></div><div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say>가장 덜 흔들리는 자리는 어디일까요?</div>
        <div class="steps">${shuffle(SEATS).map(s => `<button type="button" data-seat="${s[0]}">${esc(s[1])}</button>`).join('')}</div></div>`;
      el.querySelectorAll('[data-seat]').forEach(b => b.onclick = () => { if (!on || el.dataset.busy) return; const s = SEATS.find(x => x[0] === b.dataset.seat);
        if (s[0] === 'mid') { good(); b.dataset.ok = 'true'; el.dataset.busy = '1'; el.querySelector('[data-say]').textContent = '정답! 배는 가운데 낮은 곳이 가장 덜 흔들려요.'; timers.push(setTimeout(() => { delete el.dataset.busy; phase2(); }, 1000)); }
        else { miss++; bad(); b.disabled = true; el.querySelector('[data-say]').textContent = '앗! ' + s[2]; el.querySelector('.hud').lastElementChild.textContent = `❌ 실수 ${miss}`; } }); }
    function phase2() { if (!on) return; let i = 0;
      const show = () => { if (!on) return;
        if (i >= CARDS.length) { const s = miss === 0 ? 3 : miss <= 2 ? 2 : miss <= 4 ? 1 : 0;
          return done(s, s ? `자리도 행동도 골랐어요! 실수 ${miss}번. 멀미 걱정 덜고 가족 나들이 출발!` : `실수 ${miss}번 — 가운데 자리, 먼 수평선, 푹 자고 알맞게 먹기! 다시 해 봐요.`); }
        const c = CARDS[i];
        el.innerHTML = `<div class="hud"><span>🤢 ${i + 1} / ${CARDS.length}</span><span>❌ 실수 ${miss}</span></div>
          <div class="sbox" style="background:#0E2236;text-align:center"><div style="font-size:52px">${c[0]}</div><div style="font-weight:900;font-size:17px" data-card="${c[2] ? 'ok' : 'no'}">${esc(c[1])}</div><div class="muted" data-say>멀미에 좋을까요?</div>
          <div style="display:flex;gap:8px;justify-content:center"><button type="button" class="sbtn" data-a="ok">👍 좋아요</button><button type="button" class="sbtn" style="background:#8A2A2D;border-color:#B5474A" data-a="no">👎 나빠요</button></div></div>`;
        el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (!on || el.dataset.busy) return; el.dataset.busy = '1'; const ok = (b.dataset.a === 'ok') === c[2];
          if (ok) good(); else { miss++; bad(); } el.querySelector('[data-say]').textContent = (ok ? '정답! ' : '앗! ') + (c[2] ? '멀미를 줄여 줘요.' : '멀미가 더 심해질 수 있어요.');
          timers.push(setTimeout(() => { delete el.dataset.busy; i++; show(); }, ok ? 900 : 1500)); }); };
      show(); }
    phase1();
    return () => { on = false; timers.forEach(clearTimeout); delete el.dataset.busy; };
  }

  /* 22) 꼭 맞는 구명조끼 (시즌 5 · 22화) — 몸무게에 맞는 크기, 끈 모두, 가랑이 끈, 들어 보기 */
  function gVest(el, done) {
    const VESTS = [['S', '🦺 작은 조끼 (15~25kg)', 15, 25], ['M', '🦺 중간 조끼 (25~40kg)', 25, 40], ['L', '🦺 큰 조끼 (40kg 넘음)', 40, 999]];
    const KIDS = shuffle([['👶', '동생 하늘', 18], ['🧒', '새봄', 32], ['🧑', '사촌 형', 47]]);
    const STEPS = [['🦺', '몸무게에 맞는 조끼 고르기'], ['🔒', '앞쪽 끈·지퍼 모두 잠그기'], ['🩲', '가랑이 끈 채우기(아이용)'], ['🙌', '어깨 잡고 들어 보기 — 턱 위로 안 올라오면 OK']];
    let on = true, miss = 0, timers = [];
    function phase1() { let i = 0;
      const show = () => { if (!on) return; if (i >= KIDS.length) return phase2();
        const k = KIDS[i], right = VESTS.find(v => k[2] >= v[2] && k[2] < v[3])[0];
        el.innerHTML = `<div class="hud"><span>🦺 ${i + 1} / ${KIDS.length}</span><span>❌ 실수 ${miss}</span></div>
          <div class="sbox" style="background:#0E2236;text-align:center"><div style="font-size:52px">${k[0]}</div><div style="font-weight:900;font-size:17px" data-kid="${right}">${esc(k[1])} · 몸무게 ${k[2]}kg</div><div class="muted" data-say>어떤 조끼가 맞을까요?</div>
          <div class="steps">${VESTS.map(v => `<button type="button" data-v="${v[0]}">${esc(v[1])}</button>`).join('')}</div></div>`;
        el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if (!on || el.dataset.busy) return; el.dataset.busy = '1'; const ok = b.dataset.v === right;
          if (ok) { good(); b.dataset.ok = 'true'; } else { miss++; bad(); }
          el.querySelector('[data-say]').textContent = ok ? '딱 맞아요!' : `앗! ${k[2]}kg에는 「${VESTS.find(v => v[0] === right)[1]}」가 맞아요. 크면 벗겨질 수 있어요.`;
          timers.push(setTimeout(() => { delete el.dataset.busy; i++; show(); }, ok ? 800 : 1600)); }); };
      show(); }
    function phase2() { if (!on) return; let next = 0; const order = shuffle(STEPS.map((s, k) => k));
      el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236"><div style="text-align:center;font-weight:800" data-say>구명조끼 입히는 순서대로 눌러요!</div>
        <div class="steps">${order.map(k => `<button type="button" data-s="${k}"><span>${STEPS[k][0]}</span>${esc(STEPS[k][1])}</button>`).join('')}</div><ol class="done" data-list></ol></div>`;
      const hud = () => { el.querySelector('[data-hud]').innerHTML = `<span>🔒 순서 ${next} / ${STEPS.length}</span><span>❌ 실수 ${miss}</span>`; };
      const say = s => { el.querySelector('[data-say]').textContent = s; };
      hud();
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (!on || b.disabled) return; const k = +b.dataset.s;
        if (k === next) { b.disabled = true; b.dataset.ok = 'true'; next++; good(); el.querySelector('[data-list]').insertAdjacentHTML('beforeend', `<li>${STEPS[k][0]} ${esc(STEPS[k][1])}</li>`); hud();
          if (next === STEPS.length) { const s = miss === 0 ? 3 : miss <= 2 ? 2 : miss <= 4 ? 1 : 0;
            timers.push(setTimeout(() => done(s, s ? `구명조끼 확인 끝! 실수 ${miss}번. 어른이 먼저 입고 아이 것을 확인해 줘요.` : `실수 ${miss}번 — 맞는 크기, 끈 모두, 가랑이 끈, 들어 보기! 다시 해 봐요.`), 700)); }
          else say('좋아요! 다음은?'); }
        else { miss++; bad(); hud(); say(`앗, 아직이에요! 「${STEPS[next][1]}」가 먼저예요.`); } }); }
    phase1();
    return () => { on = false; timers.forEach(clearTimeout); delete el.dataset.busy; };
  }

  /* 23) 체온 지키며 낚시하기 (시즌 5 · 23화) — 체온 게이지 관리: 젖은 장갑·찬 바람은 체온을 더 빨리 뺏음 */
  function gWarm(el, done) {
    const TICK = 500, END = 40;
    let on = true, t = 0, temp = 100, low = 100, fish = 0, wet = false, wind = false, rest = 0, busy = 0, cup = 0, timers = [], msg = '체온을 지키며 물고기를 낚아요!';
    const ACT = [['fish', '🎣 낚시', '1'], ['glove', '🧤 장갑 바꾸기', '2'], ['tea', '☕ 따뜻한 물', '3'], ['car', '🚐 차에서 쉬기', '4']];
    el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236;text-align:center">
      <div style="height:18px;border-radius:9px;background:#22364A;overflow:hidden;margin:4px 0"><div data-bar style="height:100%;width:100%;background:#E8553D;transition:width .3s"></div></div>
      <div style="font-size:42px;min-height:52px" data-pic>🧍🎣</div><div style="font-weight:800;min-height:40px" data-say></div>
      <div class="steps">${ACT.map(a => `<button type="button" data-act="${a[0]}">${a[1]} <small>(${a[2]})</small></button>`).join('')}</div></div>`;
    const draw = () => {
      el.querySelector('[data-hud]').innerHTML = `<span>⏱ ${Math.max(0, Math.ceil((END - t) / 2))}초</span><span>🐟 ${fish}</span><span>🌡 ${Math.round(temp)}</span>`;
      const bar = el.querySelector('[data-bar]'); bar.style.width = Math.max(0, temp) + '%'; bar.style.background = temp > 50 ? '#E8553D' : temp > 30 ? '#E8B04A' : '#5BA8E0';
      el.querySelector('[data-pic]').textContent = rest ? '🚐💤' : (temp <= 30 ? '🥶' : '🧍') + (wet ? '💧' : '') + (wind ? '🌬️' : '') + '🎣';
      el.querySelector('[data-say]').textContent = msg; };
    function act(k) { if (!on || rest) return;
      if (k === 'fish') { if (busy) return; if (temp <= 30) { bad(); msg = '손이 얼어서 챔질 실패! 몸부터 녹여요.'; } else { fish++; good(); busy = 2; msg = '한 마리 낚았어요!'; } }
      else if (k === 'glove') { if (wet) { wet = false; good(); msg = '마른 장갑으로 바꿨어요. 손이 덜 시려요.'; } else msg = '장갑은 아직 말라 있어요.'; }
      else if (k === 'tea') { if (cup) { msg = '조금씩 나눠 마셔요. 잠시 뒤에 다시!'; } else { temp = Math.min(100, temp + 15); cup = 6; good(); msg = '따뜻한 물 한 모금! 체온이 올라요.'; } }
      else if (k === 'car') { rest = 4; temp = 100; msg = '따뜻한 차 안에서 잠깐 쉬어요(낚시는 잠시 멈춤).'; }
      draw(); }
    function tick() { if (!on) return; t++;
      if (busy) busy--; if (cup) cup--;
      if (rest) { rest--; if (!rest) msg = '다시 낚시하러 가요!'; }
      else { temp -= 2 + (wet ? 2.5 : 0) + (wind ? 2 : 0);
        if (!wet && t % 9 === 4) { wet = true; msg = '앗, 물이 튀어 장갑이 젖었어요! 💧'; }
        if (t % 12 === 6) { wind = !wind; msg = wind ? '찬 바람이 세졌어요! 🌬️' : '바람이 잦아들었어요.'; } }
      low = Math.min(low, temp);
      if (temp <= 0) { on = false; clearInterval(iv); bad(); draw(); return done(0, '체온이 바닥났어요! 몸이 덜덜 떨리면 낚시를 멈추고 따뜻한 곳에서 쉬어야 해요. 다시 해 봐요.'); }
      draw();
      if (t >= END) { on = false; clearInterval(iv);
        const s = fish >= 12 ? 3 : fish >= 8 ? 2 : fish >= 4 ? 1 : 0;
        done(s, s ? `${fish}마리를 낚고 체온도 지켰어요(가장 낮을 때 ${Math.round(low)}). 따뜻해야 오래 즐겨요!` : `${fish}마리 — 체온을 지키면서 틈틈이 낚아 봐요. 다시 도전!`); } }
    el.querySelectorAll('[data-act]').forEach(b => b.onclick = () => act(b.dataset.act));
    const kd = e => { const a = ACT.find(x => x[2] === e.key); if (a) { e.preventDefault(); act(a[0]); } };
    addEventListener('keydown', kd); draw();
    const iv = setInterval(tick, TICK);
    return () => { on = false; clearInterval(iv); removeEventListener('keydown', kd); timers.forEach(clearTimeout); };
  }

  function gCool(el, done) {
    const TICK = 500, END = 40;
    let on = true, t = 0, deck = [], fresh = 0, spoil = 0, ice = 100, lid = true, msg = '물고기가 잡히면 바로 아이스박스에!';
    const ACT = [['put', '🐟➡🧊 넣기', '1'], ['ice', '🧊 얼음 채우기', '2'], ['lid', '📦 뚜껑 닫기', '3']];
    el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236;text-align:center">
      <div style="display:flex;gap:6px;align-items:center;justify-content:center"><span>얼음</span><div style="flex:1;max-width:240px;height:16px;border-radius:8px;background:#22364A;overflow:hidden"><div data-bar style="height:100%;width:100%;background:#5AD1F0;transition:width .3s"></div></div></div>
      <div style="font-size:30px;min-height:44px;margin-top:6px" data-deck></div>
      <div style="font-size:40px;min-height:50px" data-box></div><div style="font-weight:800;min-height:40px" data-say></div>
      <div class="steps">${ACT.map(a => `<button type="button" data-act="${a[0]}">${a[1]} <small>(${a[2]})</small></button>`).join('')}</div></div>`;
    const draw = () => {
      el.querySelector('[data-hud]').innerHTML = `<span>⏱ ${Math.max(0, Math.ceil((END - t) / 2))}초</span><span>✨ 신선 ${fresh}</span><span>🤢 상함 ${spoil}</span>`;
      const bar = el.querySelector('[data-bar]'); bar.style.width = Math.max(0, ice) + '%'; bar.style.background = ice > 40 ? '#5AD1F0' : ice > 15 ? '#E8B04A' : '#E8553D';
      el.querySelector('[data-deck]').innerHTML = deck.length ? deck.map(a => a > 5 ? '🥵🐟' : '🐟').join(' ') : '<small class="muted">갑판이 깨끗해요</small>';
      el.querySelector('[data-box]').textContent = (lid ? '📦' : '📭') + (ice <= 0 ? '💧' : '🧊');
      el.querySelector('[data-say]').textContent = msg; };
    function act(k) { if (!on) return;
      if (k === 'put') { if (!deck.length) { msg = '아직 잡힌 물고기가 없어요.'; } else if (ice <= 0) { bad(); msg = '얼음이 없어요! 먼저 얼음을 채워요.'; } else { deck.shift(); fresh++; lid = false; good(); msg = '쏙! 이제 뚜껑을 닫아요.'; } }
      else if (k === 'ice') { if (ice > 70) msg = '얼음은 아직 넉넉해요.'; else { ice = 100; good(); msg = '얼음을 가득 채웠어요.'; } }
      else if (k === 'lid') { if (lid) msg = '뚜껑은 이미 닫혀 있어요.'; else { lid = true; good(); msg = '뚜껑 닫기 완료! 찬 기운이 안 빠져요.'; } }
      draw(); }
    function tick() { if (!on) return; t++;
      ice = Math.max(0, ice - (lid ? 1.5 : 6));
      deck = deck.map(a => a + 1); const bad1 = deck.filter(a => a >= 8).length;
      if (bad1) { spoil += bad1; deck = deck.filter(a => a < 8); bad(); msg = '갑판에 오래 둔 물고기가 상했어요! 🤢'; }
      if (t % 4 === 1 || (t > 20 && t % 3 === 0)) { deck.push(0); msg = '한 마리 올라왔어요! 🐟'; }
      if (!lid && t % 3 === 0) msg = '뚜껑이 열려 있어요! 얼음이 빨리 녹아요.';
      draw();
      if (t >= END) { on = false; clearInterval(iv); spoil += deck.length;
        const s = spoil === 0 && fresh >= 12 ? 3 : spoil <= 1 && fresh >= 9 ? 2 : spoil <= 3 && fresh >= 5 ? 1 : 0;
        done(s, s ? `신선하게 ${fresh}마리 챙겼어요(상한 물고기 ${spoil}). 바로 넣고, 뚜껑 닫고, 얼음 채우기!` : `신선 ${fresh} · 상함 ${spoil} — 잡자마자 넣고 뚜껑을 닫아 봐요. 다시 도전!`); } }
    el.querySelectorAll('[data-act]').forEach(b => b.onclick = () => act(b.dataset.act));
    const kd = e => { const a = ACT.find(x => x[2] === e.key); if (a) { e.preventDefault(); act(a[0]); } };
    addEventListener('keydown', kd); draw();
    const iv = setInterval(tick, TICK);
    return () => { on = false; clearInterval(iv); removeEventListener('keydown', kd); };
  }
  /* 25) 내 자리 쓰레기 되가져가기 (시즌 5 · 25화) — 칸 6개에 나타나는 쓰레기만 봉투에, 바다 친구는 그대로 두기 */
  function gLitter(el, done) {
    const TICK = 500, END = 40;
    const TRASH = [['🧵', '끊어진 낚싯줄'], ['🛍️', '미끼 봉지'], ['🥤', '음료 컵'], ['🪝', '버린 바늘'], ['🥫', '빈 캔'], ['🚬', '꽁초']];
    const PAL = [['🦀', '게'], ['⭐', '불가사리'], ['🐚', '조개']];
    let on = true, t = 0, cells = [null, null, null, null, null, null], got = 0, miss = 0, oops = 0, msg = '내 자리에 생긴 쓰레기만 봉투에 담아요! (1~6 키)';
    el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#0E2236;text-align:center">
      <div data-grid style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:300px;margin:6px auto"></div>
      <div style="font-size:30px">🗑️<span data-bag style="font-size:18px"></span></div><div style="font-weight:800;min-height:40px" data-say></div></div>`;
    const grid = el.querySelector('[data-grid]');
    const draw = () => {
      el.querySelector('[data-hud]').innerHTML = `<span>⏱ ${Math.max(0, Math.ceil((END - t) / 2))}초</span><span>🗑️ ${got}</span><span>🌊 놓침 ${miss}</span><span>🦀 ${oops}</span>`;
      grid.innerHTML = cells.map((c, i) => `<button type="button" data-cell="${i}" style="height:64px;font-size:34px;border-radius:12px;background:#1B3550;border:1px solid #2D5070;color:#fff">${c ? c.e : ''}<small style="display:block;font-size:10px;opacity:.6">${i + 1}</small></button>`).join('');
      grid.querySelectorAll('[data-cell]').forEach(b => b.onclick = () => pick(+b.dataset.cell));
      el.querySelector('[data-bag]').textContent = ' × ' + got;
      el.querySelector('[data-say]').textContent = msg; };
    function pick(i) { if (!on) return; const c = cells[i]; if (!c) return;
      if (c.trash) { got++; good(); msg = `${c.n} 담기 완료!`; }
      else { oops++; bad(); msg = `${c.n}는 바다 친구예요. 그대로 두어요!`; }
      cells[i] = null; draw(); }
    function tick() { if (!on) return; t++;
      cells = cells.map(c => { if (!c) return c; c.age++;
        if (c.age >= 6) { if (c.trash) { miss++; bad(); msg = `${c.n}가 바다로 쓸려 갔어요… 🌊`; } return null; } return c; });
      if (t % 2 === 1 || t > 20) { const free = cells.map((c, i) => c ? -1 : i).filter(i => i >= 0);
        if (free.length) { const i = free[Math.floor(Math.random() * free.length)], isT = Math.random() < 0.7, src = isT ? TRASH : PAL, x = src[Math.floor(Math.random() * src.length)];
          cells[i] = { e: x[0], n: x[1], trash: isT, age: 0 }; } }
      draw();
      if (t >= END) { on = false; clearInterval(iv);
        const s = got >= 14 && miss <= 1 && oops === 0 ? 3 : got >= 10 && miss <= 3 && oops <= 1 ? 2 : got >= 6 && miss <= 6 ? 1 : 0;
        done(s, s ? `쓰레기 ${got}개를 챙겼어요(놓침 ${miss}, 바다 친구 실수 ${oops}). 온 자리보다 깨끗하게!` : `담은 쓰레기 ${got} · 놓침 ${miss} — 쓸려 가기 전에 빨리 담아 봐요. 다시 도전!`); } }
    const kd = e => { const n = +e.key; if (n >= 1 && n <= 6) { e.preventDefault(); pick(n - 1); } };
    addEventListener('keydown', kd); draw();
    const iv = setInterval(tick, TICK);
    return () => { on = false; clearInterval(iv); removeEventListener('keydown', kd); };
  }
  /* 26화 게임 — 큰 쓰레기는 오래 두면 작은 조각 둘로 부서지고, 조각은 금방 모래에 묻혀 놓침이 돼요. */
  function gMicro(el, done) {
    const TICK = 500, END = 40, N = 9;
    const BIG = [['🧴', '페트병'], ['🛍️', '비닐봉지'], ['🥤', '음료 컵'], ['🧵', '낚싯줄 뭉치'], ['📦', '스티로폼 상자']];
    let on = true, t = 0, cells = Array(N).fill(null), big = 0, small = 0, lost = 0, broke = 0, msg = '떠밀려 온 쓰레기를 부서지기 전에 주워요! (1~9 키)';
    el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="background:#3A3222;text-align:center">
      <div data-grid style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:300px;margin:6px auto"></div>
      <div style="font-weight:800;min-height:40px" data-say></div></div>`;
    const grid = el.querySelector('[data-grid]');
    const draw = () => {
      el.querySelector('[data-hud]').innerHTML = `<span>⏱ ${Math.max(0, Math.ceil((END - t) / 2))}초</span><span>🧴 ${big}</span><span>🧩 ${small}</span><span>💥 부서짐 ${broke}</span><span>🏖 묻힘 ${lost}</span>`;
      grid.innerHTML = cells.map((c, i) => `<button type="button" data-cell="${i}" style="height:60px;font-size:${c && c.bit ? 16 : 32}px;border-radius:12px;background:${c && c.big && c.age >= 3 ? '#6B4E2A' : '#5C4E33'};border:1px solid #7D6A45;color:#fff">${c ? (c.bit ? '🔸' : c.e) : ''}<small style="display:block;font-size:10px;opacity:.6">${i + 1}</small></button>`).join('');
      grid.querySelectorAll('[data-cell]').forEach(b => b.onclick = () => pick(+b.dataset.cell));
      el.querySelector('[data-say]').textContent = msg; };
    function pick(i) { if (!on) return; const c = cells[i]; if (!c) return;
      if (c.big) { big++; good(); msg = `${c.n} 하나를 통째로 주웠어요!`; } else { small++; good(); msg = '작은 조각까지 찾았어요. 하지만 줍기 어려웠죠?'; }
      cells[i] = null; draw(); }
    function tick() { if (!on) return; t++;
      for (let i = 0; i < N; i++) { const c = cells[i]; if (!c) continue; c.age++;
        if (c.big && c.age >= 5) { cells[i] = { bit: true, age: 0 }; broke++; bad(); msg = `${c.n}가 햇볕과 파도에 부서져 작은 조각이 됐어요!`;
          const free = cells.map((x, k) => x ? -1 : k).filter(k => k >= 0); if (free.length) cells[free[Math.floor(Math.random() * free.length)]] = { bit: true, age: 0 }; }
        else if (c.bit && c.age >= 4) { cells[i] = null; lost++; msg = '조각이 모래에 묻혔어요… 이제는 찾기 어려워요.'; } }
      if (t % 3 === 1 && t < END - 4) { const free = cells.map((c, i) => c ? -1 : i).filter(i => i >= 0);
        if (free.length) { const x = BIG[Math.floor(Math.random() * BIG.length)]; cells[free[Math.floor(Math.random() * free.length)]] = { big: true, e: x[0], n: x[1], age: 0 }; } }
      draw();
      if (t >= END) { on = false; clearInterval(iv);
        const s = big >= 10 && broke === 0 ? 3 : big >= 8 && broke <= 2 ? 2 : big + small >= 6 ? 1 : 0;
        done(s, s ? `통째로 ${big}개, 조각 ${small}개를 주웠어요(부서짐 ${broke}, 묻힘 ${lost}). 크게 있을 때 줍는 게 제일 쉬워요!` : `통째로 ${big}개 · 부서짐 ${broke} — 오래 두면 부서져요. 다시 도전!`); } }
    const kd = e => { const n = +e.key; if (n >= 1 && n <= 9) { e.preventDefault(); pick(n - 1); } };
    addEventListener('keydown', kd); draw();
    const iv = setInterval(tick, TICK);
    return () => { on = false; clearInterval(iv); removeEventListener('keydown', kd); };
  }
  /* 27화 게임 — 감으면 팽팽해지고 쉬면 느슨해져요. 줄이 바위에 걸린 동안(⚠)은 훨씬 빨리 팽팽해져요. 20마다 나오는 것을 알맞은 통에 나눠 담아요. */
  function gLine(el, done) {
    const THINGS = [['🪝', '녹슨 바늘', 0], ['⚙️', '봉돌', 1], ['🧵', '줄 조각', 2]], BOX = ['🪝 바늘 통', '⚙️ 봉돌 통', '🧵 줄 봉투'];
    let on = true, len = 0, ten = 0, snag = 0, t = 0, cut = 0, miss = 0, got = 0, item = null, next = 20, msg = '장갑 끼고, 살살 감아요!';
    const bag = [THINGS[0], THINGS[1], THINGS[2], THINGS[Math.floor(Math.random() * 3)]].sort(() => Math.random() - .5);
    el.innerHTML = `<div class="hud" data-hud></div><div class="sbox" style="text-align:center">
      <div style="height:18px;border-radius:9px;background:#14293A;overflow:hidden"><div data-len style="height:100%;width:0;background:#3BB273"></div></div>
      <div style="height:18px;border-radius:9px;background:#14293A;overflow:hidden;margin-top:6px"><div data-ten style="height:100%;width:0"></div></div>
      <div style="font-weight:800;min-height:44px;margin-top:6px" data-say></div>
      <button type="button" class="sbtn" data-reel style="min-height:56px;width:100%;touch-action:manipulation">🌀 감기 (스페이스)</button>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px">${BOX.map((b, i) => `<button type="button" class="sbtn ghost" data-box="${i}" style="min-height:52px;padding:4px">${b}<small style="display:block">${i + 1}</small></button>`).join('')}</div></div>`;
    const q = s => el.querySelector(s);
    function draw() { q('[data-hud]').innerHTML = `<span>⏱ ${Math.max(0, Math.ceil((200 - t) / 5))}초</span><span>🧵 감은 줄 ${Math.floor(len)}/100</span><span>📦 나눠 담음 ${got}/4</span><span>💥 끊어짐 ${cut}</span>`;
      q('[data-len]').style.width = len + '%'; const b = q('[data-ten]'); b.style.width = ten + '%'; b.style.background = ten > 75 ? '#E2572B' : ten > 45 ? '#F2C94C' : '#2E9BE6';
      q('[data-say]').textContent = item ? `${item[0]} ${item[1]}이(가) 딸려 왔어요! 어느 통에 담을까요?` : snag ? '⚠ 줄이 바위에 걸렸어요! 멈추고 느슨해지기를 기다려요.' : msg;
      q('[data-reel]').disabled = !!item; }
    function end(s, txt) { on = false; clearInterval(iv); done(s, txt); }
    function reel() { if (!on || item) return; ten += snag ? 26 : 9; len = Math.min(100, len + (snag ? .5 : 2.2));
      if (ten >= 100) { cut++; bad(); ten = 0; snag = 0; len = Math.max(next - 20, len - 8); msg = '툭! 줄이 끊어졌어요. 남은 줄을 다시 찾아 감아요.'; if (cut >= 3) return end(0, '줄이 세 번 끊어졌어요. 팽팽해지면 손을 멈추고 기다려 봐요. 다시 도전!'); }
      else if (len >= next && next < 100) { len = next; item = bag[next / 20 - 1]; next += 20; }
      else if (len >= 100) { const s = !cut && !miss ? 3 : cut + miss <= 2 ? 2 : 1; good(); return end(s, `엉킨 줄을 모두 감았어요(끊어짐 ${cut}, 잘못 담음 ${miss}). 바늘·봉돌·줄을 나눠 담아 집으로!`); }
      draw(); }
    function put(i) { if (!on || !item) return; if (item[2] === i) { good(); got++; msg = `${BOX[i]}에 잘 담았어요!`; item = null; } else { miss++; bad(); msg = ''; } draw(); }
    function tick() { if (!on) return; t++; ten = Math.max(0, ten - 4.5); if (snag) snag--; else if (!item && len < 97 && t % 5 === 0 && Math.random() < .16) snag = 7;
      if (t >= 200) return end(len >= 70 ? 1 : 0, `시간이 다 됐어요. 감은 줄 ${Math.floor(len)}/100 — 느슨할 때 여러 번, 걸리면 잠깐 멈추기!`); draw(); }
    q('[data-reel]').onclick = reel; el.querySelectorAll('[data-box]').forEach(b => b.onclick = () => put(+b.dataset.box));
    const kd = e => { if (e.code === 'Space') { e.preventDefault(); reel(); } else if (+e.key >= 1 && +e.key <= 3) { e.preventDefault(); put(+e.key - 1); } };
    addEventListener('keydown', kd); draw();
    const iv = setInterval(tick, 200);
    return () => { on = false; clearInterval(iv); removeEventListener('keydown', kd); };
  }
  /* 28화 게임 — 다섯 줄로 날아오는 스티로폼을 뜰채로 받아요. 도요새는 받지 말고 보내 줘요. */
  function gFoam(el, done) {
    const TICK = 100, END = 300, ROWS = 5, NET = 80; let on = true, t = 0, net = 2, got = 0, miss = 0, oops = 0, msg = '바람이 불어와요! 바다로 가기 전에 받아요.', items = [], lastRow = 2;
    el.innerHTML = `<div class="hud" data-hud></div><div class="gwrap" data-field style="height:250px;background:linear-gradient(90deg,#6B5A3A 0 78%,#1E5A7A 90%)">
      ${[0, 1, 2, 3, 4].map(i => `<button type="button" data-row="${i}" aria-label="${i + 1}번째 줄" style="position:absolute;left:0;right:0;top:${i * 50}px;height:50px;border:0;border-bottom:1px dashed rgba(255,255,255,.18);background:transparent;cursor:pointer;touch-action:manipulation"></button>`).join('')}
      <div data-items style="pointer-events:none"></div><div data-net style="position:absolute;left:${NET - 3}%;width:44px;height:50px;font-size:34px;line-height:50px;pointer-events:none;border:3px solid #F5C46B;border-radius:14px;box-sizing:border-box;background:rgba(245,196,107,.25)"></div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><button type="button" class="sbtn ghost" data-mv="-1" style="min-height:48px">▲ 위로</button><button type="button" class="sbtn ghost" data-mv="1" style="min-height:48px">▼ 아래로</button></div>
      <div style="text-align:center;font-weight:800;min-height:24px;margin-top:6px" data-say></div>`;
    const q = s => el.querySelector(s);
    function draw() {
      q('[data-hud]').innerHTML = `<span>⏱ ${Math.max(0, Math.ceil((END - t) / 10))}초</span><span>🥅 받음 ${got}</span><span>🌊 놓침 ${miss}</span><span>🐦 실수 ${oops}</span>`;
      q('[data-items]').innerHTML = items.map(o => `<span style="position:absolute;left:${o.x}%;top:${o.r * 50}px;height:50px;font-size:${o.k === 2 ? 28 : o.k ? 30 : 18}px;line-height:50px">${o.k === 2 ? '🐦' : o.k ? '⬜' : '⚪'}</span>`).join('');
      q('[data-net]').style.top = net * 50 + 'px'; q('[data-say]').textContent = msg; }
    function go(r) { if (!on) return; net = Math.max(0, Math.min(ROWS - 1, r)); draw(); }
    function tick() { if (!on) return; t++;
      if (t <= END - 40 && t % (t > 150 ? 8 : 10) === 1) { let r = Math.floor(Math.random() * ROWS); if (Math.abs(r - lastRow) > 3) r = 2; lastRow = r; items.push({ r, x: -6, k: Math.random() < .2 ? 2 : Math.random() < .35 ? 1 : 0 }); }
      items = items.filter(o => { const was = o.x; o.x += t > 150 ? 3.4 : 2.8;
        if (was < NET && o.x >= NET && o.r === net) { if (o.k === 2) { oops++; bad(); msg = '앗, 도요새는 비켜 줘야 해요!'; } else { got++; good(); msg = o.k ? '큰 덩어리째로 받았어요!' : '알갱이를 받았어요!'; } return false; }
        if (o.x > 97) { if (o.k !== 2) { miss++; msg = '알갱이가 바다로 날아갔어요… 🌊'; } return false; }
        return true; });
      draw();
      if (t >= END) { on = false; clearInterval(iv);
        const s = miss <= 2 && !oops ? 3 : miss <= 6 && oops <= 1 ? 2 : miss <= 12 && oops <= 3 ? 1 : 0;
        done(s, s ? `스티로폼 ${got}개를 받았어요(놓침 ${miss}, 도요새 실수 ${oops}). 묶어서 되가져가요!` : `받음 ${got} · 놓침 ${miss} · 도요새 실수 ${oops} — 맨 앞 알갱이의 줄에 미리 가 있어요. 다시 도전!`); } }
    el.querySelectorAll('[data-row]').forEach(b => b.onpointerdown = () => go(+b.dataset.row));
    el.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => go(net + +b.dataset.mv));
    const kd = e => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (d) { e.preventDefault(); go(net + d); } else if (+e.key >= 1 && +e.key <= ROWS) { e.preventDefault(); go(+e.key - 1); } };
    addEventListener('keydown', kd); draw();
    const iv = setInterval(tick, TICK);
    return () => { on = false; clearInterval(iv); removeEventListener('keydown', kd); };
  }
  /* 29화 게임 — 한 걸음마다 시간이 가고 물이 아래에서 차올라요. 친구 둘을 모아야 큰 쓰레기를 들고, 위험한 것은 만지지 않고 옆에서 알려요. */
  function gTeam(el, done) {
    const W = 6, H = 7, FIRST = 14, EVERY = 9, HOME = 2;
    let on = true, at = HOME, steps = 0, sea = 1, pals = 0, got = 0, told = 0, lost = 0, oops = 0, msg = '아래쪽부터 주워요. 물이 먼저 차올라요!';
    const cell = Array(W * H).fill(null), R = i => i / W | 0, C = i => i % W;
    const put = (k, ok) => { const f = cell.map((c, i) => i).filter(i => !cell[i] && i !== HOME && R(i) >= 1 && R(i) <= H - 2 && ok(i)); cell[f[Math.random() * f.length | 0]] = k; };
    for (let k = 0; k < 2; k++) put('warn', i => C(i) > 0 && C(i) < W - 1 && R(i) > 1 && cell.every((c, j) => c !== 'warn' || Math.abs(R(i) - R(j)) + Math.abs(C(i) - C(j)) > 2));
    for (let k = 0; k < 2; k++) put('pal', i => R(i) <= 3);
    for (let k = 0; k < 2; k++) put('big', i => R(i) <= 4);
    for (let k = 0; k < 7; k++) put(['🥤', '🧴', '🥫', '🛍️'][k % 4], () => true);
    const ICON = { warn: '⚠️', told: '🚩', pal: '🧒', big: '🛢️' }, wet = i => R(i) >= H - sea, near = (a, b) => Math.abs(R(a) - R(b)) + Math.abs(C(a) - C(b)) === 1;
    el.innerHTML = `<div class="hud" data-hud></div><div data-map style="display:grid;grid-template-columns:repeat(${W},1fr);gap:3px;max-width:380px;margin:0 auto;touch-action:manipulation"></div>
      <div style="text-align:center;font-weight:800;min-height:44px;margin-top:6px" data-say aria-live="polite"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" class="sbtn ghost" data-tell style="min-height:48px">🚩 알리기 (스페이스)</button><button type="button" class="sbtn" data-home style="min-height:48px">⛺ 모임 끝내기</button></div>`;
    const q = s => el.querySelector(s);
    const left = () => cell.filter((c, i) => c && c !== 'pal' && c !== 'told').length;
    function draw() {
      const nx = FIRST + (sea - 1) * EVERY - steps;
      q('[data-hud]').innerHTML = `<span>🌊 물 차기까지 ${nx}걸음</span><span>🧤 주움 ${got}/9</span><span>🚩 알림 ${told}/2</span><span>🧒 친구 ${pals}/2</span>`;
      q('[data-map]').innerHTML = cell.map((c, i) => `<button type="button" data-c="${i}" aria-label="${R(i) + 1}줄 ${C(i) + 1}칸" style="aspect-ratio:1;min-width:0;padding:0;border:${i === at ? '3px solid #FFD166' : '0'};border-radius:9px;font-size:24px;line-height:1;cursor:pointer;background:${wet(i) ? '#1E5A7A' : R(i) === 0 ? '#5E7A4A' : '#8A7347'}">${i === at ? '🧑‍🌾' : wet(i) ? '🌊' : i === HOME ? '⛺' : ICON[c] || c || ''}</button>`).join('');
      q('[data-map]').querySelectorAll('[data-c]').forEach(b => b.onclick = () => go(+b.dataset.c));
      q('[data-home]').disabled = at !== HOME; q('[data-say]').textContent = msg; }
    function end(s, txt) { on = false; draw(); done(s, txt); }
    function go(i) { if (!on || i === at) return;
      if (!near(at, i)) { msg = '바로 옆 칸(위·아래·왼쪽·오른쪽)으로만 움직여요.'; return draw(); }
      if (wet(i)) { msg = '물이 들어온 곳이에요. 들어가지 말아요!'; return draw(); }
      const c = cell[i];
      if (c === 'warn') { oops++; bad(); msg = '위험한 것은 만지지 말아요! 옆에서 「알리기」를 눌러요.'; return draw(); }
      if (c === 'told') { msg = '깃발로 표시한 곳은 돌아가요.'; return draw(); }
      at = i; steps++; msg = '';
      if (c === 'pal') { pals++; cell[i] = null; good(); msg = pals === 2 ? '친구 둘이 모였어요! 이제 큰 것도 함께 들 수 있어요.' : '친구가 함께해요!'; }
      else if (c === 'big') { if (pals < 2) msg = '혼자 들기엔 무거워요. 친구 둘을 먼저 만나요!'; else { got++; cell[i] = null; good(); msg = '하나, 둘, 셋! 함께 들었어요.'; } }
      else if (c) { got++; cell[i] = null; good(); msg = '봉투에 쏙!'; }
      if (steps >= FIRST + (sea - 1) * EVERY) { sea++; for (let k = 0; k < W; k++) { const j = (H - sea) * W + k; if (cell[j] && cell[j] !== 'pal' && cell[j] !== 'told') lost++; cell[j] = null; }
        if (wet(at)) return end(0, '물이 발밑까지 들어왔어요! 아래쪽부터 줍고, 물이 차기 전에 위로 올라와요. 다시 도전!');
        msg = '🌊 물이 한 줄 차올랐어요!'; }
      draw(); }
    function tell() { if (!on) return; const j = cell.findIndex((c, i) => c === 'warn' && near(at, i));
      if (j < 0) msg = '바로 옆에 위험한 것이 없어요.'; else { cell[j] = 'told'; told++; good(); msg = '깃발을 세우고 어른께 알렸어요. 잘했어요!'; } draw(); }
    function home() { if (!on || at !== HOME) return; const n = got + told, s = n >= 10 && !oops ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0;
      end(s, s ? `모두 무사히 모였어요! 주움 ${got}, 알림 ${told}, 떠내려감 ${lost}${oops ? `, 위험한 것에 손댐 ${oops}` : ''}.` : `주움 ${got}, 알림 ${told} — 아직 ${left()}개가 남았어요. 조금 더 둘러봐요. 다시 도전!`); }
    q('[data-tell]').onclick = tell; q('[data-home]').onclick = home;
    const kd = e => { const d = { ArrowUp: -W, ArrowDown: W, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (d) { e.preventDefault(); const i = at + d; if (i >= 0 && i < W * H && near(at, i)) go(i); } else if (e.code === 'Space') { e.preventDefault(); tell(); } };
    addEventListener('keydown', kd); draw();
    return () => { on = false; removeEventListener('keydown', kd); };
  }
  /* 30화 게임 — 표시를 보고 손질(비우기 → 헹구기 → 떼기)한 뒤 알맞은 통으로. 25화 전의 「항구 분리수거」(어느 통?)와 달리 손질 순서가 핵심. */
  function gRecycle(el, done) {
    const PREP = [['wet', '💧', '비우기'], ['dirt', '🟤', '헹구기'], ['tag', '🏷️', '떼기']];
    const BIN = [['pet', '🧴', '투명 페트'], ['can', '🥫', '캔'], ['glass', '🍾', '유리병'], ['vinyl', '🛍️', '비닐'], ['foam', '⬜', '스티로폼'], ['gen', '🗑️', '일반 쓰레기']];
    const ALL = [['🧴', '투명 물병', 'pet', ['wet', 'tag']], ['🧴', '모래 묻은 투명 물병', 'pet', ['dirt', 'tag']], ['🧴', '음료가 남은 투명 병', 'pet', ['wet', 'dirt', 'tag']], ['🥫', '음료 캔', 'can', ['wet', 'dirt']], ['🥫', '통조림 캔', 'can', ['dirt']], ['🍾', '유리 음료병', 'glass', ['wet', 'dirt']], ['🛍️', '모래 든 과자 봉지', 'vinyl', ['dirt']], ['🛍️', '깨끗한 비닐봉지', 'vinyl', []], ['⬜', '테이프 붙은 스티로폼 상자', 'foam', ['tag']], ['⬜', '물 고인 스티로폼 상자', 'foam', ['wet', 'tag']]];
    const GEN = [['🧵', '엉킨 낚싯줄', 'gen', []], ['🧻', '쓴 물티슈', 'gen', []], ['🛢️', '씻어도 안 지는 기름 묻은 비닐', 'gen', []]];
    const Q = shuffle(shuffle(ALL).slice(0, 8).concat(shuffle(GEN).slice(0, 2)));
    let on = true, i = 0, miss = 0, left = Q[0][3].slice(), lock = false, say = '표시가 있으면 먼저 손질해요.', tm = 0;
    function draw() { const it = Q[i];
      el.innerHTML = `<div class="hud"><span>♻️ ${i + 1} / ${Q.length}</span><span>❌ 실수 ${miss} / 4</span></div>
        <div class="sbox" style="background:#0E2236"><div style="text-align:center;font-size:50px;line-height:1.1">${it[0]}</div><div style="text-align:center;font-weight:900">${esc(it[1])}</div>
        <div style="display:flex;gap:6px;justify-content:center;min-height:30px;flex-wrap:wrap" data-marks>${left.length ? PREP.filter(p => left.includes(p[0])).map(p => `<span style="padding:3px 9px;border-radius:99px;background:#3A2A16;font-weight:800">${p[1]} ${{ wet: '물이 남음', dirt: '묻은 것', tag: '붙은 것' }[p[0]]}</span>`).join('') : '<span style="font-weight:800;color:#6FD3A4">✨ 손질할 것 없음</span>'}</div>
        <div style="text-align:center;min-height:42px" class="muted" data-say aria-live="polite">${esc(say)}</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${PREP.map(p => `<button type="button" class="sbtn ghost" data-prep="${p[0]}" style="min-height:48px;padding:6px 2px">${p[1]} ${p[2]}</button>`).join('')}</div>
        <div class="bins" style="grid-template-columns:repeat(3,minmax(0,1fr))">${BIN.map(b => `<button type="button" data-bin="${b[0]}"><span>${b[1]}</span>${b[2]}</button>`).join('')}</div></div>`;
      el.querySelectorAll('[data-prep]').forEach(b => b.onclick = () => prep(b.dataset.prep));
      el.querySelectorAll('[data-bin]').forEach(b => b.onclick = () => bin(b.dataset.bin)); }
    function oops(t) { miss++; bad(); say = t; draw(); if (miss >= 4) { lock = true; tm = setTimeout(() => { if (on) done(0, `${i}개를 정리했어요. 표시를 먼저 보고 비우기 → 헹구기 → 떼기, 그다음 통! 다시 도전!`); }, 900); } }
    function prep(k) { if (!on || lock) return;
      if (!left.includes(k)) return oops({ wet: '남은 물이 없어요.', dirt: '헹굴 것이 없어요. 물도 아껴요!', tag: '떼어 낼 것이 없어요.' }[k]);
      if (k === 'dirt' && left.includes('wet')) { say = '먼저 남은 물을 비워요!'; return draw(); }
      left = left.filter(x => x !== k); beep(620, .1); say = left.length ? '좋아요! 아직 손질할 것이 있어요.' : '손질 끝! 어느 통일까요?'; draw(); }
    function bin(k) { if (!on || lock) return; const it = Q[i], r = BIN.find(b => b[0] === it[2]);
      if (left.length) return oops('아직 손질이 덜 됐어요. 표시를 봐요!');
      if (k !== it[2]) return oops(it[2] === 'gen' ? '이건 다시 쓰기 어려워요. 일반 쓰레기로!' : `여기가 아니에요. ${r[2]} 통을 찾아요.`);
      good(); i++; if (i >= Q.length) { lock = true; const s = miss === 0 ? 3 : miss === 1 ? 2 : 1; return done(s, `${Q.length}개를 모두 깨끗하게 나눴어요! 실수 ${miss}번. 버리는 방법은 사는 곳 안내도 꼭 확인해요.`); }
      left = Q[i][3].slice(); say = '쏙! 다음 물건이에요.'; draw(); }
    const kd = e => { const n = +e.key; if (n >= 1 && n <= 3) prep(PREP[n - 1][0]); else if (n >= 4 && n <= 9) bin(BIN[n - 4][0]); };
    addEventListener('keydown', kd); draw();
    return () => { on = false; clearTimeout(tm); removeEventListener('keydown', kd); };
  }
  /* 31화 게임 — 도마 순서 정하기. 앞의 재료 3개 중 하나를 골라 썰어요. 날것(생선·조개)을 썰면 손·칼·도마가 더러워지고, 그대로 바로 먹을 재료를 썰면 실수.
     날것은 앞에 놓인 뒤 4번 안에 썰지 않으면 상해요. 가장 적은 씻기 횟수는 앱이 미리 풀어 보고 별을 정해요. */
  const B7 = { FRESH: 4, HAND: 3 };
  function b7Step(q, st, k) { // st: { hand:[[번호, 나이]], next, dirty } → 썰고 난 상태와 실수
    const hand = st.hand.map(h => h.slice()), [id] = hand.splice(k, 1)[0], raw = q[id][2]; let spoil = 0;
    hand.forEach(h => { h[1]++; }); for (let i = hand.length - 1; i >= 0; i--) if (q[hand[i][0]][2] && hand[i][1] >= B7.FRESH) { hand.splice(i, 1); spoil++; }
    let next = st.next; while (hand.length < B7.HAND && next < q.length) hand.push([next++, 0]);
    return { hand, next, dirty: st.dirty || raw, cross: !raw && st.dirty, spoil }; }
  const b7Start = q => ({ hand: q.slice(0, B7.HAND).map((_, i) => [i, 0]), next: Math.min(B7.HAND, q.length), dirty: false });
  function b7Solve(q) { const memo = new Map();   // 실수 없이 끝내는 가장 적은 씻기 횟수(안 되면 Infinity)
    const go = st => { if (!st.hand.length) return 0; const key = st.hand.map(h => h.join(':')).join(',') + '|' + st.dirty; if (memo.has(key)) return memo.get(key); let best = Infinity;
      st.hand.forEach((h, k) => { const wash = st.dirty && !q[h[0]][2], n = b7Step(q, wash ? { ...st, dirty: false } : st, k); if (n.spoil) return; best = Math.min(best, (wash ? 1 : 0) + go(n)); });
      memo.set(key, best); return best; };
    return go(b7Start(q)); }
  function gBoard7(el, done) {
    const RAW = [['🐟', '우럭'], ['🐠', '참돔'], ['🦑', '오징어'], ['🐚', '조개'], ['🐙', '문어']], RDY = [['🥬', '상추'], ['🥒', '오이'], ['🍅', '토마토'], ['🍎', '사과'], ['🍋', '레몬'], ['🥕', '당근 스틱'], ['🍐', '배']];
    let Q, need; do { Q = shuffle(shuffle(RAW).slice(0, 5).map(a => [a[0], a[1], true]).concat(shuffle(RDY).map(a => [a[0], a[1], false]))); need = b7Solve(Q); } while (need < 2 || need > 3);
    let on = true, st = b7Start(Q), wash = 0, miss = 0, cut = 0, say = '바로 먹을 것부터? 생선부터? 순서를 정해요.', tm = 0, lock = false;
    const end = () => { lock = true; const extra = wash - need, s = miss === 0 && extra <= 0 ? 3 : miss <= 1 && extra <= 1 ? 2 : 1; done(s, `재료를 모두 썰었어요! 씻기 ${wash}번(가장 적게는 ${need}번) · 실수 ${miss}번. 채소 먼저, 생선은 나중에!`); };
    function pick7(k) { if (!on || lock || !st.hand[k]) return; const it = Q[st.hand[k][0]], n = b7Step(Q, st, k); cut++; miss += (n.cross ? 1 : 0) + n.spoil;
      say = n.cross ? `앗! 생선을 만진 도마에 ${it[1]}을(를) 썰었어요. 먼저 씻어야 해요.` : n.spoil ? '생선을 밖에 너무 오래 두었어요. 바로 썰지 않을 땐 냉장고에!' : it[2] ? `${it[1]} 손질 끝! 이제 손·칼·도마에 묻었어요.` : `${it[1]} 싹둑! 깨끗해요.`;
      st = { hand: n.hand, next: n.next, dirty: n.dirty }; if (n.cross || n.spoil) bad(); else beep(620, .1); draw();
      if (miss >= 3) { lock = true; tm = setTimeout(() => { if (on) done(0, '실수가 3번이에요. 날생선을 썬 뒤 바로 먹을 재료를 썰려면 꼭 씻고, ⏳ 표시가 급한 생선도 챙겨요. 다시 도전!'); }, 1000); }
      else if (!st.hand.length) { lock = true; tm = setTimeout(() => { if (on) { good(); end(); } }, 700); } }
    function doWash() { if (!on || lock) return; if (!st.dirty) { say = '이미 깨끗해요. 물도 아껴요!'; return draw(); } st = { ...st, dirty: false }; wash++; good(); say = '뽀득뽀득! 손·칼·도마가 깨끗해졌어요.'; draw(); }
    function draw() {
      el.innerHTML = `<div class="hud"><span>🔪 ${Math.min(cut, Q.length)} / ${Q.length}</span><span>🧼 씻기 ${wash}</span><span>❌ 실수 ${miss} / 3</span></div>
        <div class="sbox" style="background:#0E2236"><div style="display:flex;gap:10px;align-items:center;justify-content:center;padding:10px;border-radius:14px;background:${st.dirty ? '#5A2E22' : '#1F4A3A'}" data-board="${st.dirty ? 'dirty' : 'clean'}"><span style="font-size:34px">${st.dirty ? '🦠' : '✨'}</span><b>${st.dirty ? '도마·칼·손에 생선이 묻었어요' : '도마·칼·손이 깨끗해요'}</b></div>
        <div style="text-align:center;min-height:42px" class="muted" data-say aria-live="polite">${esc(say)}</div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${st.hand.map((h, k) => { const it = Q[h[0]], left = B7.FRESH - h[1]; return `<button type="button" class="sbtn ghost" data-pick="${k}" style="min-height:104px;padding:8px 2px"><div style="font-size:34px;line-height:1.1">${it[0]}</div>${esc(it[1])}<div style="font-size:12px;font-weight:700;color:${it[2] ? (left <= 1 ? '#FF9A6B' : '#8FD8F2') : '#6FD3A4'}">${it[2] ? `날것 ⏳${left}` : '바로 먹어요'}</div></button>`; }).join('')}</div>
        <button type="button" class="sbtn" data-wash style="min-height:50px">🧼 손·칼·도마 씻기</button></div>`;
      el.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => pick7(+b.dataset.pick)); el.querySelector('[data-wash]').onclick = doWash; }
    const kd = e => { if (e.key >= '1' && e.key <= '3') pick7(+e.key - 1); else if (e.code === 'Space') { e.preventDefault(); doWash(); } };
    addEventListener('keydown', kd); draw();
    return () => { on = false; clearTimeout(tm); removeEventListener('keydown', kd); };
  }
  /* 32화 게임 — 속까지 익히기. 불판 3칸에서 재료마다 두께가 달라 익는 빠르기가 달라요. 가운데 85℃ → 1분 시계가 다 차면 꺼내기(식약처 안내: 어패류 중심온도 85℃ 1분 이상).
     게임 속 1분은 2초쯤으로 줄였어요. 창이 숨으면 시간이 멈춘 듯 천천히 가요(한 번에 0.25초까지만). */
  function gGrill(el, done) {
    const FOOD = [['🐟', '얇은 우럭살', 24], ['🐠', '참돔 토막', 15], ['🦐', '새우', 27], ['🦑', '오징어', 25], ['🐚', '조개', 20], ['🐟', '두꺼운 대구살', 11], ['🦀', '꽃게', 13]], NEED = 10, HOLD = 2, SAFE = 4.5;
    let on = true, lock = false, left = 0, ok = 0, miss = 0, say = '겉이 노릇해도 속지 마세요. 온도계를 봐요!', last = performance.now(), tm = 0;
    const put = wait => ({ f: FOOD[Math.random() * FOOD.length | 0], t: 5 + Math.random() * 5, hold: 0, wait, v: .9 + Math.random() * .25 });
    const S = [put(0), put(1.2), put(2.4)];
    el.innerHTML = `<div class="hud"><span data-ok></span><span data-miss></span></div><div class="sbox" style="background:#2A1712">
      <div style="text-align:center;min-height:42px" class="muted" data-say aria-live="polite"></div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${[0, 1, 2].map(k => `<button type="button" class="sbtn ghost" data-p="${k}" style="min-height:190px;padding:8px 2px;display:grid;gap:4px;justify-items:center;align-content:start;touch-action:manipulation"><span data-e style="font-size:36px;line-height:1.1"></span><span data-n style="font-size:12px;min-height:30px"></span>
        <span style="position:relative;display:block;width:80%;height:14px;border-radius:8px;background:#14222E;overflow:hidden"><i data-bar style="position:absolute;left:0;top:0;bottom:0;background:#4FC0E8"></i><i style="position:absolute;left:85%;top:0;bottom:0;width:2px;background:#FFD166"></i></span><b data-t style="font-size:17px;color:#fff"></b><span data-h style="font-size:13px;font-weight:800;min-height:18px"></span></button>`).join('')}</div>
      <div class="muted" style="text-align:center;font-size:12px">노란 줄이 85℃예요. 게임에서는 1분을 짧게 줄였어요.</div></div>`;
    const q = (k, s) => el.querySelector(`[data-p="${k}"] [data-${s}]`);
    function paint() { el.querySelector('[data-ok]').textContent = `🍽️ ${ok} / ${NEED}`; el.querySelector('[data-miss]').textContent = `❌ 실수 ${miss} / 4`; const sy = el.querySelector('[data-say]'); if (sy.textContent !== say) sy.textContent = say;
      S.forEach((p, k) => { const w = p.wait > 0, T = Math.min(100, p.t), hot = p.t >= 85, full = p.hold >= HOLD, burn = p.hold > HOLD + SAFE * .55;
        q(k, 'e').textContent = w ? '🍳' : p.f[0]; q(k, 'n').textContent = w ? '다음 재료 준비' : p.f[1]; q(k, 't').textContent = w ? '' : `${Math.round(T)}℃`; const b = q(k, 'bar'); b.style.width = (w ? 0 : T) + '%'; b.style.background = burn ? '#E0504F' : full ? '#6FD3A4' : hot ? '#FFD166' : '#4FC0E8';
        const h = q(k, 'h'); h.textContent = w ? '' : burn ? '🔥 곧 타요!' : full ? '⏰ 1분 끝' : hot ? `⏳ ${Math.floor(p.hold / HOLD * 60)}초` : '속이 아직'; h.style.color = burn ? '#FF9A6B' : full ? '#6FD3A4' : '#D9E6EE'; el.querySelector(`[data-p="${k}"]`).dataset.state = w ? 'wait' : full ? 'ready' : 'raw'; }); }
    function after() { if (miss >= 4) { lock = true; tm = setTimeout(() => { if (on) done(0, '실수가 4번이에요. 가운데가 85℃를 넘은 다음 1분 시계까지 다 차면 꺼내요. 다시 도전!'); }, 900); }
      else if (ok >= NEED) { lock = true; good(); tm = setTimeout(() => { if (on) done(miss === 0 ? 3 : miss <= 2 ? 2 : 1, `10접시를 속까지 익혔어요! 실수 ${miss}번. 두꺼운 토막은 더 오래, 가운데 온도를 꼭 확인해요.`); }, 700); } }
    function take(k) { const p = S[k]; if (!on || lock || !p || p.wait > 0) return;
      if (p.hold >= HOLD) { ok++; say = `${p.f[1]}, 속까지 잘 익었어요!`; beep(720, .1); S[k] = put(.7); }
      else { miss++; say = p.t >= 85 ? '온도는 됐지만 1분을 못 채웠어요. 조금만 더!' : `앗, 가운데가 ${Math.round(p.t)}℃예요. 겉만 익었어요. 다시 올려요.`; bad(); }
      paint(); after(); }
    const iv = setInterval(() => { const n = performance.now(), dt = Math.min(.25, (n - last) / 1000); last = n; if (!on || lock) return;
      S.forEach((p, k) => { if (p.wait > 0) { p.wait -= dt; return; } if (p.t < 85) p.t += p.f[2] * p.v * dt; else { p.t = Math.min(99, p.t + 2 * dt); p.hold += dt; if (p.hold > HOLD + SAFE) { miss++; say = `${p.f[1]}이(가) 탔어요. 1분이 차면 바로 꺼내요.`; bad(); S[k] = put(.9); after(); } } }); paint(); }, 100);
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => take(+b.dataset.p));
    const kd = e => { if (e.key >= '1' && e.key <= '3') take(+e.key - 1); }; addEventListener('keydown', kd); paint();
    return () => { on = false; clearInterval(iv); clearTimeout(tm); removeEventListener('keydown', kd); };
  }
  /* 33화 게임 — 먹어도 될까? 물고기 생김새를 외우게 하지 않고 「확실히 알 때만 먹기 · 복어는 조리사만 · 저리면 119」를 익혀요(식약처 안내 기준). */
  function gUnknown(el, done) {
    const T = 12, NEED = 10, ANS = [['🍽️', '밥상에 올려요'], ['🚫', '먹지 않아요'], ['🚑', '바로 119']], CARD = [
      ['🐟', '선장님이 우럭이라고 알려 주셨고, 도감과도 맞아요. 속까지 푹 익혔어요.', 0, '이름을 확실히 알고 잘 익혔으니 좋아요!'],
      ['🐠', '선장님과 도감으로 참돔인 걸 확인했어요. 기준보다 크고, 얼음에 잘 보관했어요.', 0, '이름·크기·보관을 모두 확인했어요.'],
      ['🦑', '수산시장에서 산 싱싱한 오징어를 바로 냉장고에 넣었다가 푹 익혔어요.', 0, '믿을 수 있는 곳에서 사고 잘 익혔어요.'],
      ['🍲', '복어 조리 자격이 있는 조리사님이 식당에서 만든 복어 요리예요.', 0, '복어는 자격 있는 조리사님이 만든 것만!'],
      ['🐡', '낚시로 복어를 잡았어요. 집에서 살만 발라 먹자고 해요.', 1, '복어는 자격 있는 조리사만 다뤄요.'],
      ['🔥', '복어를 아주 오래 끓였어요. 이제 독이 없어졌을까요?', 1, '복어 독은 오래 끓여도 없어지지 않아요.'],
      ['❓', '이름을 아무도 모르는 물고기예요. 맛있어 보이긴 해요.', 1, '모르면 먹지 않기! 살살 놓아줘요.'],
      ['📱', '사진을 견줘 보니 「아마 먹는 물고기 같다」고 해요. 확실하진 않아요.', 1, '「아마」는 안 돼요. 확실할 때만 먹어요.'],
      ['🎁', '옆 사람이 준 물고기인데, 무엇인지 모른다고 해요.', 1, '고마워도 이름을 모르면 먹지 않아요.'],
      ['🌡️', '이름은 알지만, 햇볕에 반나절 두어서 냄새가 이상해요.', 1, '상한 것 같으면 아까워도 먹지 않아요.'],
      ['🥚', '복어 알이 노란 게 꼭 명란 같아요.', 1, '복어 알과 내장에는 센 독이 있어요.'],
      ['😵', '복어를 먹은 뒤 입술과 혀가 저려요.', 2, '기다리지 말고 바로 119!'],
      ['😮‍💨', '모르는 물고기를 먹고 숨쉬기가 힘들어요.', 2, '숨이 차면 아주 급해요. 바로 119!'],
      ['🤢', '낚은 복어를 먹고 토하고 말이 잘 안 나와요.', 2, '무엇을 먹었는지도 119에 알려 줘요.'],
      ['🖐️', '처음 보는 물고기를 맨손으로 만진 뒤 숨이 차고 온몸에 힘이 빠져요.', 2, '만지기만 해도 위험한 물고기가 있어요. 바로 119!']];
    const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const by = k => mix(CARD.filter(c => c[2] === k)), Q = mix([...by(0).slice(0, 3), ...by(1).slice(0, 4), ...by(2).slice(0, 3)]);
    let on = true, lock = false, i = 0, miss = 0, left = T, say = '천천히 읽고 골라요.', tm = 0, last = performance.now();
    function draw() { const c = Q[i];
      el.innerHTML = `<div class="hud"><span>🃏 ${i + 1} / ${NEED}</span><span>❌ 실수 ${miss} / 3</span></div><div class="sbox" style="background:#0E2236">
        <div style="height:10px;border-radius:6px;background:#14222E;overflow:hidden"><i data-tb style="display:block;height:100%;width:100%;background:#4FC0E8"></i></div>
        <div data-card="${c[2]}" style="text-align:center;padding:12px 8px;border-radius:14px;background:#F2E6C9;color:#2A2010;min-height:132px;display:grid;align-content:center;gap:6px"><div style="font-size:44px;line-height:1.1">${c[0]}</div><b style="font-size:16px;line-height:1.5;word-break:keep-all">${esc(c[1])}</b></div>
        <div style="text-align:center;min-height:42px" class="muted" data-say aria-live="polite">${esc(say)}</div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${ANS.map((a, k) => `<button type="button" class="sbtn ghost" data-a="${k}" style="min-height:84px;padding:8px 2px"><div style="font-size:28px;line-height:1.2">${a[0]}</div>${a[1]}</button>`).join('')}</div></div>`;
      el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => take(+b.dataset.a)); }
    function take(k) { if (!on || lock) return; lock = true; const c = Q[i], hit = k === c[2]; say = (hit ? '⭕ ' : k < 0 ? '⏰ 시간이 다 됐어요. ' : '❌ ') + c[3]; if (hit) good(); else { miss++; bad(); }
      el.querySelector('[data-say]').textContent = say; el.querySelectorAll('[data-a]').forEach(b => { b.disabled = true; if (+b.dataset.a === c[2]) { b.style.borderColor = '#6FD3A4'; b.style.opacity = 1; } });
      tm = setTimeout(() => { if (!on) return; if (miss >= 3) return done(0, '실수가 3번이에요. 모르면 먹지 않기, 복어는 조리사만, 저리면 119! 다시 도전!');
        if (++i >= NEED) return done(miss === 0 ? 3 : miss === 1 ? 2 : 1, `${NEED}장을 모두 풀었어요! 실수 ${miss}번. 확실히 아는 물고기만 먹고, 몸이 이상하면 바로 119예요.`);
        left = T; last = performance.now(); say = '다음 카드예요.'; lock = false; draw(); }, hit ? 1300 : 2400); }
    const iv = setInterval(() => { const n = performance.now(), dt = Math.min(.25, (n - last) / 1000); last = n; if (!on || lock) return; left -= dt; const b = el.querySelector('[data-tb]'); if (b) { b.style.width = Math.max(0, left / T * 100) + '%'; b.style.background = left < 3 ? '#E0504F' : '#4FC0E8'; } if (left <= 0) take(-1); }, 100);
    const kd = e => { if (e.key >= '1' && e.key <= '3') take(+e.key - 1); }; addEventListener('keydown', kd); draw();
    return () => { on = false; clearInterval(iv); clearTimeout(tm); removeEventListener('keydown', kd); };
  }
  /* 34화 게임 — 내장은 바로 빼고, 익힘(속 85℃·1분)·얼림(-20℃ 이하·24시간)을 순서대로. 32화와 같은 익힘 기준을 쓰고, 고래회충 기준(60℃ 1분)은 교훈에 적음. */
  function gGut(el, done) {
    const NEED = 6, FISH = ['고등어', '오징어', '붕장어', '노래미', '광어'];   // 정책브리핑 안내에 나온 수산물
    const WAY = { cook: ['🔥 구워서 먹을래요', [['속 온도 85℃', 1], ['속 온도 45℃', 0], ['겉만 따뜻하게', 0]], [['1분 넘게', 1], ['5초만', 0], ['10초만', 0]], '속까지 85℃로 1분 넘게! 고래회충도, 다른 세균도 함께 막아요.'],
      ice: ['🧊 얼렸다가 회로 먹을래요', [['영하 20℃ 이하', 1], ['영하 5℃', 0], ['냉장고 4℃', 0]], [['24시간 꼬박', 1], ['1시간', 0], ['6시간', 0]], '영하 20℃ 이하에서 24시간! 집 냉동실은 온도계로 꼭 확인해요.'] };
    const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const Q = mix(['cook', 'cook', 'cook', 'ice', 'ice', 'ice']).map(w => ({ w, f: FISH[Math.random() * FISH.length | 0] }));
    let on = true, lock = false, i = 0, step = 0, miss = 0, left = 0, full = 1, opt = [], say = '싱싱할 때 내장부터 빼요!', tm = 0, last = performance.now();
    const ask = () => ['먼저 무엇을 할까요?', '몇 도로 할까요?', '얼마나 둘까요?'][step];
    function set() { const W = WAY[Q[i].w]; opt = mix(step === 0 ? [['🔪 어른과 함께 내장 빼기', 1], ['☀️ 햇볕에 놓아두기', 0], ['📷 사진부터 오래 찍기', 0]] : W[step]); full = left = step ? 12 : 9; last = performance.now(); lock = false; draw(); }
    function draw() { const q = Q[i];
      el.innerHTML = `<div class="hud"><span>🐟 ${i + 1} / ${NEED}마리</span><span>❌ 실수 ${miss} / 3</span></div><div class="sbox" style="background:#0E2236">
        <div style="display:flex;gap:8px;align-items:center"><span class="muted">${step ? '시간' : '싱싱함'}</span><div style="flex:1;height:10px;border-radius:6px;background:#14222E;overflow:hidden"><i data-tb style="display:block;height:100%;width:100%;background:#4FC0E8"></i></div></div>
        <div style="text-align:center;padding:12px 8px;border-radius:14px;background:#F2E6C9;color:#2A2010;display:grid;gap:4px"><div style="font-size:40px;line-height:1.1">${q.f === '오징어' ? '🦑' : '🐟'}</div><b style="font-size:16px">${q.f} · ${WAY[q.w][0]}</b><div>${[0, 1, 2].map(k => `${k < step ? '✅' : k === step ? '👉' : '⬜'} ${['내장', '온도', '시간'][k]}`).join(' &nbsp; ')}</div></div>
        <b style="text-align:center">${ask()}</b>
        <div style="text-align:center;min-height:42px" class="muted" data-say aria-live="polite">${esc(say)}</div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${opt.map((a, k) => `<button type="button" class="sbtn ghost" data-a="${k}" data-ok="${a[1]}" style="min-height:76px;padding:6px 2px;word-break:keep-all">${a[0]}</button>`).join('')}</div></div>`;
      el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => take(+b.dataset.a)); }
    function take(k) { if (!on || lock) return; lock = true; const hit = k >= 0 && opt[k][1] === 1, why = step ? WAY[Q[i].w][3] : '내장을 바로 빼면 벌레가 살로 옮겨 가는 것을 막아요.';
      say = (hit ? '⭕ ' : k < 0 ? '⏰ 늦었어요. ' : '❌ ') + why; if (hit) good(); else { miss++; bad(); }
      el.querySelector('[data-say]').textContent = say; el.querySelectorAll('[data-a]').forEach(b => { b.disabled = true; if (b.dataset.ok === '1') { b.style.borderColor = '#6FD3A4'; b.style.opacity = 1; } });
      tm = setTimeout(() => { if (!on) return; if (miss >= 3) return done(0, '실수가 3번이에요. 내장은 바로 빼고, 속까지 익히거나 영하 20℃ 이하로 24시간! 다시 도전!');
        if (++step > 2) { step = 0; if (++i >= NEED) return done(miss === 0 ? 3 : miss === 1 ? 2 : 1, `6마리를 모두 안전하게 손질했어요! 실수 ${miss}번. 회를 먹을 땐 눈으로 잘 살피고 꼭꼭 씹어요.`); say = '다음 물고기! 내장부터 빼요.'; } set(); }, hit ? 900 : 2400); }
    const iv = setInterval(() => { const n = performance.now(), dt = Math.min(.25, (n - last) / 1000); last = n; if (!on || lock) return; left -= dt; const b = el.querySelector('[data-tb]'); if (b) { b.style.width = Math.max(0, left / full * 100) + '%'; b.style.background = left < 3 ? '#E0504F' : '#4FC0E8'; } if (left <= 0) take(-1); }, 100);
    const kd = e => { if (e.key >= '1' && e.key <= '3') take(+e.key - 1); }; addEventListener('keydown', kd); set();
    return () => { on = false; clearInterval(iv); clearTimeout(tm); removeEventListener('keydown', kd); };
  }
  /* 35화 게임 — 말을 기억해 먹을 만큼만 담기(알레르기는 0) → 남은 음식 고르기. */
  function gShare(el, done) {
    const NEED = 5, WHO = ['👧 새봄', '👦 바로', '👵 할머니', '👨 아빠', '👩 엄마', '🧑‍✈️ 선장님'], SAY = ['생선 알레르기가 있어요', '한 토막이면 돼요', '두 토막 주세요', '배고파요, 세 토막!'];
    const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let on = true, lock = false, i = 0, miss = 0, step = 0, G = [], left = 0, full = 1, seen = 0, opt = [], say = '친구들의 말을 잘 들어요!', tm = 0, last = performance.now();
    const hid = () => i >= 2 && seen <= 0;
    function set() { const n = i < 1 ? 3 : 4, w = mix(WHO).slice(0, n), k = mix([0, 1, 2, 3]).slice(0, n); G = w.map((p, j) => ({ p, want: k[j], got: 1 })); step = 0; seen = 5; full = left = 20; lock = false; last = performance.now(); draw(); }
    function draw() {
      el.innerHTML = `<div class="hud"><span>🍽️ 밥상 ${i + 1} / ${NEED}</span><span>❌ 실수 ${miss} / 3</span></div><div class="sbox" style="background:#0E2236">
        <div style="height:10px;border-radius:6px;background:#14222E;overflow:hidden"><i data-tb style="display:block;height:100%;width:100%;background:#4FC0E8"></i></div>
        ${step === 0 ? `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px">${G.map((g, k) => `<button type="button" class="sbtn ghost" data-p="${k}" data-want="${g.want}" aria-label="${g.p} 접시, ${g.got}토막" style="min-height:104px;padding:6px 4px;word-break:keep-all;display:grid;gap:2px;justify-items:center"><span>${g.p}</span><span style="font-size:13px;color:#F2E6C9;min-height:34px">${hid() ? '💭 뭐라고 했더라?' : `“${SAY[g.want]}”`}</span><b style="font-size:16px">${g.got ? '🐟'.repeat(g.got) + ` ${g.got}토막` : '🚫 0토막'}</b></button>`).join('')}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center"><button type="button" class="sbtn" data-ok>나눠 주기</button>${hid() ? '<button type="button" class="sbtn ghost" data-re>다시 듣기(-4초)</button>' : ''}</div>`
        : `<b style="text-align:center">다 먹고 조금 남았어요. 어떻게 할까요?</b><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${opt.map((a, k) => `<button type="button" class="sbtn ghost" data-a="${k}" data-ok2="${a[1]}" style="min-height:76px;padding:6px 2px;word-break:keep-all">${a[0]}</button>`).join('')}</div>`}
        <div style="text-align:center;min-height:42px" class="muted" data-say aria-live="polite">${esc(say)}</div></div>`;
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => tap(+b.dataset.p)); el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => pickA(+b.dataset.a));
      const o = el.querySelector('[data-ok]'), r = el.querySelector('[data-re]'); if (o) o.onclick = give; if (r) r.onclick = () => { if (!lock) { left -= 4; seen = 3; draw(); } }; }
    function tap(k) { if (!on || lock || step || !G[k]) return; G[k].got = (G[k].got + 1) % 4; draw(); }
    function judge(hit, text, next) { lock = true; say = (hit ? '⭕ ' : '❌ ') + text; if (hit) good(); else { miss++; bad(); } el.querySelector('[data-say]').textContent = say; el.querySelectorAll('button').forEach(b => b.disabled = true);
      tm = setTimeout(() => { if (!on) return; if (miss >= 3) return done(0, '실수가 3번이에요. 먼저 물어보고, 먹을 만큼만! 알레르기가 있는 친구는 꼭 기억해요. 다시 도전!'); next(); }, hit ? 1000 : 2600); }
    function give() { if (!on || lock || step) return; const w = G.find(g => g.want === 0 && g.got) || G.find(g => g.want !== g.got);
      if (!w) judge(true, '모두 딱 맞게 담았어요!', () => { step = 1; opt = mix([['🧊 식혀서 바로 냉장고에', 1], ['🌙 식탁에 밤새 두기', 0], ['🌊 바다에 버리기', 0]]); full = left = 10; last = performance.now(); say = '남은 음식도 소중해요.'; lock = false; draw(); });
      else judge(false, w.want === 0 ? `${w.p}: 생선 알레르기가 있어요. 조금도 담으면 안 돼요!` : `${w.p}: 「${SAY[w.want]}」라고 했어요.`, () => { say = '새 밥상이에요. 다시 잘 들어 봐요.'; set(); }); }
    function nextTable() { if (++i >= NEED) return done(miss === 0 ? 3 : miss === 1 ? 2 : 1, `밥상 5개를 남김없이 나눴어요! 실수 ${miss}번. 잡은 만큼 고맙게, 먹을 만큼만!`); say = '다음 밥상! 말을 잘 들어요.'; set(); }
    function pickA(k) { if (!on || lock || !step) return; const hit = opt[k][1] === 1; judge(hit, hit ? '냉장고에 넣고, 다시 먹을 땐 속까지 데워요.' : '상온에 오래 두면 상하고, 바다에 버리면 바다가 더러워져요. 냉장고로!', nextTable); }
    const iv = setInterval(() => { const n = performance.now(), dt = Math.min(.25, (n - last) / 1000); last = n; if (!on || lock) return; left -= dt; if (!step && i >= 2 && seen > 0 && (seen -= dt) <= 0) draw(); const b = el.querySelector('[data-tb]'); if (b) { b.style.width = Math.max(0, left / full * 100) + '%'; b.style.background = left < 4 ? '#E0504F' : '#4FC0E8'; }
      if (left <= 0) judge(false, '시간이 다 됐어요.', step ? nextTable : () => { say = '새 밥상이에요. 천천히 들어 봐요.'; set(); }); }, 100);
    const kd = e => { if (e.key >= '1' && e.key <= '4') step ? (opt[+e.key - 1] && pickA(+e.key - 1)) : tap(+e.key - 1); else if (e.key === 'Enter' && !step && (e.target || {}).tagName !== 'BUTTON') give(); }; addEventListener('keydown', kd); set();
    return () => { on = false; clearInterval(iv); clearTimeout(tm); removeEventListener('keydown', kd); };
  }
  const GAMES = { share: gShare, gut: gGut, unknown: gUnknown, grill: gGrill, board7: gBoard7, recycle: gRecycle, team: gTeam, foam: gFoam, line: gLine, micro: gMicro, litter: gLitter, cool: gCool, warm: gWarm, vest: gVest, seasick: gSeasick, far: gFar, thunder: gThunder, plan: gPlan, fog: gFog, sky: gSky, buoy: gBuoy, clean: gClean, swell: gSwell, tide: gTide, lamp: gLamp, pack: gPack, board: gBoard, bite: gBite, measure: gMeasure, sort: gSort, mud: gMud, zone: gZone, rock: gRock, rescue: gRescue, friends: gFriends };

  /* ---------- 화면 ---------- */
  function view(el, opts) {
    css(); opts = opts || {};
    const P = Object.assign({ at: 0, stars: {} }, lsGet(KEY, {}));
    const save = () => lsSet(KEY, P);
    const unlocked = i => i === 0 || (P.stars[i - 1] || 0) > 0;
    let stops = [];
    const stopAll = () => { stops.forEach(f => { try { f(); } catch (e) {} }); stops = []; };
    function render(scrollGame) {
      stopAll();
      const i = Math.max(0, Math.min(EP.length - 1, P.at)), e = EP[i], si = seasonOf(i), S = SEASONS[si];
      const sDone = s => { for (let k = s[1]; k < s[2]; k++) if (k >= EP.length || !((P.stars[k] || 0) > 0)) return false; return true; };
      const sStars = s => { let n = 0; for (let k = s[1]; k < s[2]; k++) n += P.stars[k] || 0; return n; };
      const allDone = sDone(S), total = sStars(S), maxStars = (S[2] - S[1]) * 3;
      const slots = []; for (let k = S[1]; k < S[2]; k++) slots.push(k);
      el.innerHTML = `<div class="saga">
        <div class="sbox">${SEASONS.length > 1 ? `<div class="stabs">${SEASONS.map((s, k) => `<button type="button" data-season="${k}" aria-pressed="${k === si}">시즌 ${k + 1}${sDone(s) ? ' ' + s[3] : ''}</button>`).join('')}</div>` : ''}
          <div class="sttl">🗺 물결이 모험 시즌 ${si + 1} 「${esc(S[0])}」</div>
          <div class="muted">만화 한 화를 보고 → 그 화 게임을 깨면 → 다음 화가 열려요. 모은 별 ⭐ ${total} / ${maxStars}${allDone ? ` · ${S[3]} ${esc(S[4])}` : ''}${S[2] > EP.length ? ` · ${EP.length - S[1]}화 공개 — 매일 한 화씩 이어져요` : ''}</div>
          <div class="smap">${slots.map((k, n) => { const x = EP[k]; const line = n ? '<span class="line"></span>' : '';
            if (!x) return `${line}<button type="button" class="node" data-st="soon" disabled title="곧 공개 — 매일 한 화씩">📅</button>`;
            return `${line}<button type="button" class="node" data-ep="${k}" data-st="${(P.stars[k] || 0) > 0 ? 'done' : unlocked(k) ? 'open' : 'lock'}" aria-current="${k === i}" ${unlocked(k) ? '' : 'disabled'} title="${esc(x[0])}">${unlocked(k) ? (k + 1) + ((P.stars[k] || 0) ? ' ' + '★'.repeat(P.stars[k]) : '') : '🔒'}</button>`; }).join('')}</div></div>
        <div data-comic></div>
        <div class="sbox" data-gamebox><div class="sttl">${e[4]} <span class="muted">— ${i + 1}화 게임</span></div><div class="muted">${esc(e[5])}</div>
          ${(P.stars[i] || 0) ? `<div>지난 기록 <span class="stars" style="font-size:18px">${starTxt(P.stars[i])}</span></div>` : ''}
          <div data-game><button type="button" class="sbtn" data-start>▶ 게임 시작</button></div></div>
        ${allDone ? `<div class="sbox" style="text-align:center"><div class="badge">${S[3]}</div><b>시즌 ${si + 1} 완주! 「${esc(S[4])}」 배지</b><div class="muted">${esc(S[5])} ${si + 1 < SEASONS.length ? `위의 「시즌 ${si + 2}」 버튼으로 다음 이야기를 이어 보세요.` : '다음 시즌은 매일 업데이트에서 이어집니다.'}</div></div>` : ''}
        <div class="muted">그림·이야기·게임은 이 앱이 직접 만든 고유 캐릭터예요. 기록은 이 기기에만 저장돼요. 물때 퍼즐의 그래프는 연습용 모형이에요 — 실제 바닷길은 「물때」 탭과 현지 안내를 확인하세요.</div>
      </div>`;
      el.querySelectorAll('[data-ep]').forEach(b => b.onclick = () => { const k = +b.dataset.ep; if (!unlocked(k)) return; P.at = k; save(); render(); });
      el.querySelectorAll('[data-season]').forEach(b => b.onclick = () => { const s = SEASONS[+b.dataset.season]; if (s[1] >= EP.length) return;
        if (!unlocked(s[1])) { toast(`시즌 ${+b.dataset.season + 1} 「${s[0]}」 — 앞 시즌 마지막 화 게임을 깨면 열려요.`); return; }
        let k = s[1]; while (k + 1 < Math.min(s[2], EP.length) && (P.stars[k] || 0) > 0) k++; P.at = k; save(); render(); });
      const cbox = el.querySelector('[data-comic]');
      const comic = [e[0], e[1], e[2]];
      if (window.Comic3D) {
        const shareTxt = () => `🧜 물결이 모험 시즌${si + 1} ${i + 1}화 「${e[0]}」\n` + e[1].map((p, j) => `${j + 1}. ${p[1]}`).join('\n') + `\n💡 ${e[2]}\n— 출조 관제 우주 프로 https://kimcheol-ops.github.io/sunsang-mobile/`;
        stops.push(Comic3D.view(cbox, { comic, idx: i, total: EP.length, onNav: d => { const k = i + d; if (k < 0 || k >= EP.length) return; if (!unlocked(k)) { toast('이 화 게임을 깨면 다음 화가 열려요! 아래 「게임 시작」을 눌러 보세요.'); el.querySelector('[data-gamebox]').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; } P.at = k; save(); render(); },
          share: async b => { try { await navigator.clipboard.writeText(shareTxt()); b.textContent = '✔ 복사했어요'; } catch (x) { prompt('아래 글을 복사하세요', shareTxt()); } } }) || (() => {}));
      } else cbox.innerHTML = `<div class="sbox"><b>${i + 1}화 「${esc(e[0])}」</b>${e[1].map((p, j) => `<div>${j + 1}. ${esc(p[1])}</div>`).join('')}<div>💡 ${esc(e[2])}</div></div>`;
      function toast(s) { let t = el.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; el.querySelector('[data-gamebox]').prepend(t); } t.textContent = s; }
      const gbox = el.querySelector('[data-game]');
      const start = () => { stopAll2(); const fn = GAMES[e[3]];
        const g = fn(gbox, (stars, msg) => {
          if (stars > 0) { P.stars[i] = Math.max(P.stars[i] || 0, stars); save(); }
          const nextOpen = stars > 0 && i + 1 < EP.length;
          const ov = document.createElement('div'); ov.className = 'sbox'; ov.style.textAlign = 'center';
          ov.innerHTML = `<b style="font-size:18px">${stars > 0 ? '🎉 성공!' : '😅 아쉬워요'}</b><div class="stars">${starTxt(stars)}</div><div>${esc(msg)}</div>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" class="sbtn ghost" data-again>↻ 다시 하기</button>${nextOpen ? `<button type="button" class="sbtn" data-next>📖 ${i + 2}화 보러 가기 ▶</button>` : ''}${stars > 0 && i + 1 === S[2] ? `<button type="button" class="sbtn" data-fin>${S[3]} 완주 배지 보기</button>` : ''}</div>${stars > 0 && i + 1 === EP.length && i + 1 < S[2] ? '<div class="muted">🆕 다음 화는 매일 업데이트에서 하루에 한 화씩 공개돼요. 내일 또 만나요!</div>' : ''}`;
          gbox.innerHTML = ''; gbox.appendChild(ov); stopAll2();
          ov.querySelector('[data-again]').onclick = start;
          const n = ov.querySelector('[data-next]'); if (n) n.onclick = () => { P.at = i + 1; save(); render(); el.scrollIntoView({ block: 'start' }); };
          const f = ov.querySelector('[data-fin]'); if (f) f.onclick = () => render();
        });
        gstop = g || (() => {}); };
      let gstop = () => {}; const stopAll2 = () => { try { gstop(); } catch (x) {} gstop = () => {}; };
      stops.push(() => stopAll2());
      el.querySelector('[data-start]').onclick = start;
      if (scrollGame) el.querySelector('[data-gamebox]').scrollIntoView({ block: 'center' });
    }
    render();
    if (opts.setStop) opts.setStop(stopAll);
    return stopAll;
  }

  window.Saga = { view, EP, SEASONS, GAMES: Object.keys(GAMES) };
})();
