/* 🎮 오늘의 새 게임 3종 — 2026-12-14 매일 업데이트(허락 3번 「게임·웹툰·이야기(매일)」, 게임은 매일 2~3개)
 * ① 🪨 암초 지도 그리기(지뢰찾기형) ② 🌀 바닷속 미로 탈출(미로) ③ 🔤 물고기 이름 글자 맞추기(낱말 퍼즐)
 * 장르 규칙만 빌리고 그림·이름은 모두 이 앱 것(글자 그림). HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴.
 * 끝나면 onReward({ game, score, coins }). 기록은 이 기기 localStorage(game.reefmap / game.maze / game.fishword)에만. 결제·광고 없음.
 */
(function () {
  'use strict';
  if (!window.HotGames) return;
  const sfx = k => window.GameHub && GameHub.sfx && GameHub.sfx(k);
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const BTN = 'min-height:46px;border:0;border-radius:12px;font:700 15px inherit;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;color:#fff';
  const CARD = 'padding:10px 12px;border-radius:12px;background:var(--sea-soft,#1F3A50);line-height:1.55';
  const reward = (cb, r) => { if (cb) try { cb(r); } catch (e) {} };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function loop(fn, ms) { const t0 = performance.now(); const iv = setInterval(() => fn(performance.now() - t0), ms || 250); return () => clearInterval(iv); }
  function endCard(ok, title, note, again) { return `<div style="${CARD};text-align:center"><b style="font-size:18px">${ok ? '🎉 ' : ''}${title}</b><div style="font-size:13px">${note}</div><div style="margin-top:6px"><button type="button" data-go style="${BTN};background:#E2572B;padding:0 20px">${again}</button></div></div>`; }
  const lvButtons = (LV, lv, open, label, best) => `<div style="display:flex;gap:6px;flex-wrap:wrap">${LV.map((L, i) => `<button type="button" data-lv="${i}" ${i > open ? 'disabled' : ''} style="${BTN};min-height:38px;padding:0 12px;background:${i === lv ? '#E2572B' : '#2A4650'};${i > open ? 'opacity:.45' : ''}">${label(L, i)}${best[i] ? ` · ${best[i]}` : ''}</button>`).join('')}</div>`;

  /* ① 🪨 암초 지도 그리기 — 칸을 눌러 바닷속을 살펴요. 숫자는 둘레 8칸에 숨은 암초 수. 암초라고 생각되면 「🎈 부표 표시」로 표시.
   *    암초를 뺀 모든 칸을 열면 안전한 뱃길 지도 완성. 첫 칸은 늘 안전해요. */
  function reefGame(box, onReward) {
    const P = LS.get('game.reefmap', { open: 0, best: {} }), LV = [[6, 5], [8, 10], [9, 14]];
    let lv = Math.min(P.open, LV.length - 1), W, M, rock, num, seen, flag, first, flagMode = false, over = true, ended = null, stop = null, t = 0;
    const around = k => { const x = k % W, y = k / W | 0, r = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < W) r.push(ny * W + nx); } return r; };
    function start(i) { lv = i; [W, M] = LV[lv]; rock = new Array(W * W).fill(false); num = new Array(W * W).fill(0); seen = new Array(W * W).fill(false); flag = new Array(W * W).fill(false);
      first = true; flagMode = false; over = false; ended = null; t = 0; draw(); stop && stop(); stop = loop(now => { t = now; paintHud(); }); }
    function plant(safe) { const ban = new Set([safe, ...around(safe)]); let n = 0;
      while (n < M) { const k = Math.random() * W * W | 0; if (!rock[k] && !ban.has(k)) { rock[k] = true; n++; } }
      for (let k = 0; k < W * W; k++) num[k] = around(k).filter(j => rock[j]).length; }
    function openCell(k) { const q = [k]; while (q.length) { const c = q.pop(); if (seen[c] || flag[c]) continue; seen[c] = true; if (!num[c] && !rock[c]) around(c).forEach(j => { if (!seen[j]) q.push(j); }); } }
    function tap(k) { if (over || seen[k]) return;
      if (flagMode) { flag[k] = !flag[k]; sfx('tick'); return draw(); }
      if (flag[k]) return;
      if (first) { plant(k); first = false; }
      if (rock[k]) { seen[k] = true; sfx('lose'); return finish(false); }
      openCell(k); sfx('tick');
      if (seen.filter(Boolean).length === W * W - M) return finish(true);
      draw(); }
    function finish(ok) { over = true; stop && stop(); ended = ok ? 'win' : 'lose'; const sec = Math.round(t / 1000);
      if (ok) { const firstWin = !P.best[lv]; P.best[lv] = P.best[lv] ? Math.min(P.best[lv], sec) : sec; P.open = Math.max(P.open, Math.min(LV.length - 1, lv + 1)); LS.set('game.reefmap', P);
        reward(onReward, { game: 'reefmap', score: Math.max(20, 200 + lv * 150 - sec), coins: firstWin ? 5 : 1 }); sfx('win'); }
      else reward(onReward, { game: 'reefmap', score: seen.filter(Boolean).length, coins: 0 });
      draw(); }
    function paintHud() { const h = box.querySelector('[data-hud]'); if (h && W) h.innerHTML = `<span>🪨 암초 ${M}개</span><span>🎈 ${flag.filter(Boolean).length}</span><span>⏱ ${Math.round(t / 1000)}초</span>`; }
    const COL = ['#BFE6F5', '#7FD3F0', '#7CE0A0', '#FFD36B', '#FF9F6B', '#FF6B8B', '#E08BFF', '#FFFFFF', '#FFFFFF'];
    function cell(k) { const s = seen[k], fz = W > 7 ? 17 : 20;
      const body = s ? (rock[k] ? '💥' : (num[k] ? `<b style="color:${COL[num[k]]}">${num[k]}</b>` : '')) : (flag[k] ? '🎈' : (over && rock[k] ? '🪨' : ''));
      return `<button type="button" data-k="${k}" data-rock="${rock && rock[k] ? 1 : 0}" style="aspect-ratio:1;border:0;border-radius:5px;padding:0;font-size:${fz}px;display:grid;place-items:center;cursor:pointer;touch-action:manipulation;background:${s ? (rock[k] ? '#8A2B2B' : '#0E3550') : '#2C7FA8'}">${body}</button>`; }
    function draw() {
      box.innerHTML = `<div data-reef style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🪨 <b>암초 지도 그리기</b> — 칸을 눌러 바닷속을 살펴요. 숫자는 <b>둘레 8칸에 숨은 암초 수</b>예요. 암초 같으면 <b>🎈 부표 표시</b>를 켜고 눌러 두세요. 암초를 뺀 칸을 모두 열면 뱃길 지도 완성!</div>
        ${lvButtons(LV, lv, P.open, (L, i) => `${i + 1}단계 ${L[0]}×${L[0]}`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '초'])))}
        ${W ? `<div data-hud style="display:flex;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px"></div>
        <div style="display:grid;grid-template-columns:repeat(${W},1fr);gap:3px;padding:4px;border-radius:10px;background:#0A2436">${seen.map((_, k) => cell(k)).join('')}</div>
        ${!over ? `<button type="button" data-flag style="${BTN};background:${flagMode ? '#E2572B' : '#2A4650'}">${flagMode ? '🎈 부표 표시 켜짐 — 누르면 표시/해제' : '🔍 살펴보기 중 — 눌러서 🎈 부표 표시로 바꾸기'}</button>` : ''}` : ''}
        ${over ? (ended === 'win' ? endCard(true, `${lv + 1}단계 — 안전한 뱃길 지도 완성!`, `${Math.round(t / 1000)}초 걸렸어요. 실제 바다에서도 해도·어탐으로 암초를 먼저 확인해요.`, lv + 1 < LV.length ? '다음 단계 ▶' : '↻ 다시 하기')
          : ended === 'lose' ? endCard(false, '💥 암초에 닿았어요', '숫자를 보고 둘레 칸을 차근차근 따져 봐요.', '↻ 다시 하기')
          : endCard(false, '바닷속 암초를 찾아 지도를 그려요', '단계를 고르고 시작해요. 첫 칸은 늘 안전해요.', '▶ 시작')) : ''}</div>`;
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => tap(+b.dataset.k));
      const fb = box.querySelector('[data-flag]'); if (fb) fb.onclick = () => { flagMode = !flagMode; draw(); };
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; W = 0; ended = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv);
      paintHud(); }
    draw();
    return () => { over = true; stop && stop(); };
  }

  /* ② 🌀 바닷속 미로 탈출 — 잠수부(🤿)를 움직여 산소가 떨어지기 전에 출구(🛟)로. 길에 있는 조개(🐚) 3개를 다 모으면 별 하나 더.
   *    방향키 · 화면 밀기 · 아래 버튼 모두 돼요. */
  function mazeGame(box, onReward) {
    const P = LS.get('game.maze', { open: 0, best: {} }), LV = [[6, 60], [8, 90], [10, 120]];
    let lv = Math.min(P.open, LV.length - 1), N, S, wall, me, goal, shells, got, over = true, ended = null, stop = null, t = 0, limit = 60;
    function build(n) { S = 2 * n + 1; wall = new Array(S * S).fill(true); const vis = new Array(n * n).fill(false), st = [0]; vis[0] = true; wall[S + 1] = false;
      while (st.length) { const c = st[st.length - 1], cx = c % n, cy = c / n | 0;
        const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [cx + dx, cy + dy, dx, dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < n && y < n && !vis[y * n + x]);
        if (!nb.length) { st.pop(); continue; }
        const [x, y, dx, dy] = nb[Math.random() * nb.length | 0]; vis[y * n + x] = true;
        wall[(2 * cy + 1 + dy) * S + (2 * cx + 1 + dx)] = false; wall[(2 * y + 1) * S + (2 * x + 1)] = false; st.push(y * n + x); } }
    function start(i) { lv = i; [N, limit] = LV[lv]; build(N); me = S + 1; goal = (S - 2) * S + (S - 2);
      const open = []; for (let k = 0; k < S * S; k++) if (!wall[k] && k !== me && k !== goal) open.push(k);
      shells = new Set(shuffle(open).slice(0, 3)); got = 0; over = false; ended = null; t = 0; draw(); stop && stop();
      stop = loop(now => { t = now; if (t >= limit * 1000) finish(false); else paintHud(); }); }
    function move(dx, dy) { if (over) return; const x = me % S + dx, y = (me / S | 0) + dy, k = y * S + x;
      if (x < 0 || y < 0 || x >= S || y >= S || wall[k]) { sfx('tick'); return; }
      me = k; if (shells.has(k)) { shells.delete(k); got++; sfx('tick'); }
      if (me === goal) return finish(true);
      paintBoard(); }
    function finish(ok) { over = true; stop && stop(); ended = ok ? 'win' : 'lose'; const sec = Math.round(t / 1000);
      if (ok) { const firstWin = !P.best[lv], stars = 1 + (got === 3 ? 1 : 0) + (sec <= limit / 2 ? 1 : 0); P.best[lv] = Math.max(P.best[lv] || 0, stars); P.open = Math.max(P.open, Math.min(LV.length - 1, lv + 1)); LS.set('game.maze', P);
        reward(onReward, { game: 'maze', score: 100 + lv * 100 + got * 30 + Math.max(0, limit - sec), coins: firstWin ? 5 : 1 }); sfx('win'); }
      else reward(onReward, { game: 'maze', score: got * 10, coins: 0 });
      draw(); }
    function paintHud() { const h = box.querySelector('[data-hud]'); if (h) { const left = Math.max(0, limit - Math.floor(t / 1000)); h.innerHTML = `<span>🫧 산소 ${left}초</span><span>🐚 ${got} / 3</span><span style="flex:1;min-width:80px;height:10px;align-self:center;border-radius:6px;background:#0A2436;overflow:hidden"><i style="display:block;height:100%;width:${left / limit * 100}%;background:${left < 15 ? '#FF6B6B' : '#5AD1F0'}"></i></span>`; } }
    function paintBoard() { const g = box.querySelector('[data-board]'); if (!g) return;
      g.innerHTML = wall.map((w, k) => `<i data-c="${k}" style="display:grid;place-items:center;font-style:normal;font-size:${S > 17 ? 11 : 14}px;line-height:1;background:${w ? '#123E5C' : '#2E8DB8'}">${k === me ? '🤿' : k === goal ? '🛟' : shells.has(k) ? '🐚' : ''}</i>`).join(''); }
    const pad = (d, l) => `<button type="button" data-mv="${d}" style="${BTN};background:#2A4650;font-size:20px">${l}</button>`;
    function draw() {
      box.innerHTML = `<div data-mazegame style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🌀 <b>바닷속 미로 탈출</b> — 🤿 잠수부를 움직여 산소가 떨어지기 전에 <b>🛟 출구</b>로 나가요. 🐚 조개 3개를 다 모으면 별 하나 더! (방향키 · 화면 밀기 · 버튼)</div>
        ${lvButtons(LV, lv, P.open, (L, i) => `${i + 1}단계 ${L[0]}×${L[0]}`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, '⭐'.repeat(v)])))}
        ${!over ? `<div data-hud style="display:flex;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px"></div>
        <div data-board style="display:grid;grid-template-columns:repeat(${S},1fr);aspect-ratio:1;border-radius:10px;overflow:hidden;touch-action:none"></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:240px;margin:0 auto;width:100%"><span></span>${pad('0,-1', '⬆')}<span></span>${pad('-1,0', '⬅')}${pad('0,1', '⬇')}${pad('1,0', '➡')}</div>`
          : ended === 'win' ? endCard(true, `${lv + 1}단계 탈출! ${'⭐'.repeat(1 + (got === 3 ? 1 : 0) + (t / 1000 <= limit / 2 ? 1 : 0))}`, `조개 ${got}개 · ${Math.round(t / 1000)}초. 실제 잠수는 꼭 짝과 함께, 공기가 반쯤 남으면 돌아와요.`, lv + 1 < LV.length ? '다음 단계 ▶' : '↻ 다시 하기')
          : ended === 'lose' ? endCard(false, '🫧 산소가 다 떨어졌어요', '갈림길에서는 출구 쪽(오른쪽 아래)을 먼저 살펴봐요.', '↻ 다시 하기')
          : endCard(false, '바닷속 미로에 들어가 볼까요?', '단계를 고르고 시작해요.', '▶ 시작')}</div>`;
      box.querySelectorAll('[data-mv]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); const [dx, dy] = b.dataset.mv.split(',').map(Number); move(dx, dy); }));
      const g = box.querySelector('[data-board]'); if (g) { let sx = 0, sy = 0;
        g.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
        g.addEventListener('pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1, 0); else move(0, dy > 0 ? 1 : -1); }); }
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv);
      paintBoard(); paintHud(); }
    const key = e => { if (over || !box.isConnected) return; const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (m) { e.preventDefault(); move(m[0], m[1]); } };
    window.addEventListener('keydown', key);
    draw();
    return () => { over = true; stop && stop(); window.removeEventListener('keydown', key); };
  }

  /* ③ 🔤 물고기 이름 글자 맞추기 — 뒤섞인 글자 카드를 차례로 눌러 물고기 이름을 만들어요. 한 줄 힌트가 있어요.
   *    8문제 중 6개 맞히면 다음 단계. 3단계는 헷갈리게 하는 글자가 하나 더 섞여요. */
  const WORDS = [
    ['우럭', '서해 선상 겨울 단골, 바위 사이에 숨어요'], ['광어', '눈이 한쪽에 몰린 납작한 물고기'], ['참돔', '붉은 몸, 타이라바로 잡아요'], ['방어', '겨울 동해·제주의 큰 회 물고기'],
    ['삼치', '가을·겨울 빠르게 헤엄치는 등푸른 물고기'], ['갈치', '은빛 칼처럼 긴 물고기'], ['대구', '입이 커서 이름이 붙은 겨울 물고기'], ['볼락', '밤에 잘 무는 눈 큰 바위 물고기'],
    ['감성돔', '찌낚시로 잡는 겨울 갯바위 인기 물고기'], ['쭈꾸미', '에기로 잡는 다리 여덟 개 작은 친구'], ['고등어', '등에 물결무늬가 있는 등푸른 물고기'], ['노래미', '바위 근처 사는 갈색 무늬 물고기'],
    ['도다리', '봄 쑥국으로 유명한 납작 물고기'], ['학꽁치', '아래턱이 바늘처럼 긴 물고기'], ['열기', '빨간 볼락 무리, 선상에서 줄줄이'], ['농어', '입이 크고 힘센 은빛 물고기'],
    ['갑오징어', '몸 안에 단단한 뼈(갑)가 있는 오징어'], ['무늬오징어', '몸에 무늬가 반짝이는 큰 오징어'], ['쥐노래미', '노래미보다 큰 사촌, 겨울에 맛있어요'], ['돌문어', '돌 틈에 사는 문어'],
    ['붉바리', '귀하고 비싼 붉은 점박이 바리'], ['벵에돔', '갯바위 찌낚시 인기 물고기, 입이 작아요'], ['전갱이', '꼬리 쪽에 단단한 비늘 줄이 있어요'], ['임연수어', '동해 겨울 구이로 유명해요'],
  ];
  const DECOY = ['바', '어', '돔', '치', '미', '리', '고', '오', '징', '문'];
  function wordGame(box, onReward) {
    const P = LS.get('game.fishword', { open: 0, best: {} }), LV = ['두 글자', '세 글자', '긴 이름 + 헷갈리는 글자'], Q = 8;
    let lv = Math.min(P.open, LV.length - 1), list, qi, word, hint, cards, picked, tries, ok, over = true, ended = null, msg = '';
    const pool = i => WORDS.filter(([w]) => i === 0 ? w.length === 2 : i === 1 ? w.length === 3 : w.length >= 3);
    function start(i) { lv = i; list = shuffle(pool(lv)).slice(0, Q); qi = 0; ok = 0; over = false; ended = null; msg = '글자를 차례로 눌러 이름을 만들어요!'; next(); }
    function next() { [word, hint] = list[qi]; const ch = [...word];
      if (lv === 2) { let d; do { d = DECOY[Math.random() * DECOY.length | 0]; } while (ch.includes(d)); ch.push(d); }
      let s; do { s = shuffle(ch.map((c, i) => ({ c, i }))); } while (s.map(x => x.c).join('') === word || s.slice(0, word.length).map(x => x.c).join('') === word);
      cards = s; picked = []; tries = 2; draw(); }
    function pick(ci) { if (over || picked.includes(ci)) return; picked.push(ci); sfx('tick');
      if (picked.length === word.length) { const made = picked.map(i => cards[i].c).join('');
        if (made === word) { ok++; msg = `정답! 「${word}」 🎣`; sfx('win'); return advance(); }
        tries--; sfx('lose');
        if (tries <= 0) { msg = `아쉬워요, 「${word}」였어요.`; return advance(); }
        msg = `「${made}」은 아니에요. 한 번 더!`; picked = []; }
      draw(); }
    function advance() { qi++; if (qi >= Q) return finish(); next(); }
    function finish() { over = true; ended = true; const win = ok >= 6;
      if (win) { const firstWin = !P.best[lv]; P.best[lv] = Math.max(P.best[lv] || 0, ok); P.open = Math.max(P.open, Math.min(LV.length - 1, lv + 1)); LS.set('game.fishword', P);
        reward(onReward, { game: 'fishword', score: ok * 25 + lv * 50, coins: firstWin ? 5 : 1 }); }
      else reward(onReward, { game: 'fishword', score: ok * 10, coins: 0 });
      draw(); }
    function draw() {
      box.innerHTML = `<div data-wordgame style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🔤 <b>물고기 이름 글자 맞추기</b> — 뒤섞인 글자 카드를 <b>차례로</b> 눌러 물고기 이름을 만들어요. 한 문제에 두 번 기회. 8문제 중 6개 맞히면 다음 단계!</div>
        ${lvButtons(LV, lv, P.open, L => L, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '/8'])))}
        ${!over ? `<div style="display:flex;gap:10px;font-weight:700;font-size:14px"><span>${qi + 1} / ${Q}</span><span>⭕ ${ok}</span><span>${'💧'.repeat(tries)}</span></div>
          <div style="${CARD};font-size:15px">💡 ${hint}</div>
          <div data-answer="${word}" style="display:flex;gap:6px;justify-content:center;min-height:56px">${[...word].map((_, i) => `<span style="width:52px;height:52px;border-radius:10px;display:grid;place-items:center;font-size:26px;font-weight:900;background:#0A2436;border:2px dashed #5AD1F0">${picked[i] != null ? cards[picked[i]].c : ''}</span>`).join('')}</div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">${cards.map((c, i) => `<button type="button" data-ch="${i}" data-c="${c.c}" ${picked.includes(i) ? 'disabled' : ''} style="${BTN};width:60px;height:60px;font-size:26px;background:${picked.includes(i) ? '#2A4650' : '#1F6C80'};${picked.includes(i) ? 'opacity:.4' : ''}">${c.c}</button>`).join('')}</div>
          <div style="display:flex;gap:8px;justify-content:center"><button type="button" data-undo style="${BTN};background:#2A4650;padding:0 16px">↩ 한 글자 지우기</button></div>
          <div style="text-align:center;font-weight:700;min-height:22px">${msg}</div>`
          : ended ? endCard(ok >= 6, `${LV[lv]} — 8문제 중 ${ok}개 정답`, ok >= 6 ? '물고기 이름 박사! 다음 단계가 열렸어요.' : '6개 이상 맞히면 다음 단계가 열려요. 도감에서 이름을 살펴봐요.', '↻ 다시 하기')
          : endCard(false, '뒤섞인 글자로 물고기 이름 만들기', '단계를 고르고 시작해요.', '▶ 시작')}</div>`;
      box.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => pick(+b.dataset.ch));
      const u = box.querySelector('[data-undo]'); if (u) u.onclick = () => { picked.pop(); draw(); };
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(lv); }
    draw();
    return () => { over = true; };
  }

  HotGames.LIST.push(
    { id: 'reefmap', ic: '🪨', name: '암초 지도 그리기', desc: '숫자로 숨은 암초를 찾아 안전한 뱃길 지도 완성 — 3단계', mount: reefGame },
    { id: 'maze', ic: '🌀', name: '바닷속 미로 탈출', desc: '산소가 떨어지기 전에 출구로! 조개 3개 모으면 별 하나 더', mount: mazeGame },
    { id: 'fishword', ic: '🔤', name: '물고기 이름 글자 맞추기', desc: '뒤섞인 글자로 물고기 이름 만들기 — 힌트 있어요', mount: wordGame });
})();
