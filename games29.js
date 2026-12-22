/* 🎮 오늘의 새 게임 3종 — 2026-12-23 매일 업데이트(허락 3번 「게임·웹툰·이야기(매일)」, 게임은 매일 2~3개)
 * ① 🎨 바다 물들이기(색 번지기 퍼즐형) ② 🥣 조개 옮겨 담기(씨앗 나누기 대결형) ③ ⛵ 한 번에 도는 항로(한붓그리기 길 퍼즐형)
 * 장르 규칙만 빌리고 그림·이름은 모두 이 앱 것(글자 그림·SVG). HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴.
 * 끝나면 onReward({ game, score, coins }). 기록은 이 기기 localStorage(game.seapaint / game.shellsow / game.onesail)에만. 결제·광고 없음.
 */
(function () {
  'use strict';
  if (!window.HotGames) return;
  const sfx = k => window.GameHub && GameHub.sfx && GameHub.sfx(k);
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const BTN = 'min-height:46px;border:0;border-radius:12px;font:700 15px inherit;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;color:#fff';
  const CARD = 'padding:10px 12px;border-radius:12px;background:var(--sea-soft,#1F3A50);line-height:1.55';
  const reward = (cb, r) => { if (cb) try { cb(r); } catch (e) {} };
  const rnd = n => Math.random() * n | 0, pick = a => a[rnd(a.length)];
  function endCard(ok, title, note, again) { return `<div style="${CARD};text-align:center"><b style="font-size:18px">${ok ? '🎉 ' : ''}${title}</b><div style="font-size:13px">${note}</div><div style="margin-top:6px"><button type="button" data-go style="${BTN};background:#E2572B;padding:0 20px">${again}</button></div></div>`; }
  const lvButtons = (LV, lv, open, label, best) => `<div style="display:flex;gap:6px;flex-wrap:wrap">${LV.map((L, i) => `<button type="button" data-lv="${i}" ${i > open ? 'disabled' : ''} style="${BTN};min-height:38px;padding:0 12px;background:${i === lv ? '#E2572B' : '#2A4650'};${i > open ? 'opacity:.45' : ''}">${label(L, i)}${best[i] != null ? ` · ${best[i]}` : ''}</button>`).join('')}</div>`;
  const bestTxt = (P, unit) => Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + unit]));
  function finishRec(key, P, lv, LV, val, lower) {
    const firstWin = P.best[lv] == null;
    P.best[lv] = firstWin ? val : (lower ? Math.min(P.best[lv], val) : Math.max(P.best[lv], val));
    P.open = Math.max(P.open, Math.min(LV.length - 1, lv + 1)); LS.set(key, P); return firstWin; }
  const dirs = (N, i) => { const r = i / N | 0, c = i % N, o = []; if (r) o.push(i - N); if (r < N - 1) o.push(i + N); if (c) o.push(i - 1); if (c < N - 1) o.push(i + 1); return o; };

  /* ① 🎨 바다 물들이기 — 왼쪽 위 칸에서 시작해 고른 색으로 번져요. 정한 횟수 안에 바다 전체를 한 색으로!
   *    횟수는 앱이 먼저 풀어 본 수 + 여유라서 언제나 풀 수 있어요. 색을 가리기 어려운 분을 위해 칸마다 그림도 함께. */
  const PC = [['#2E8DB8', '🐟', '파랑'], ['#E2572B', '🦀', '주황'], ['#3BB273', '🌿', '초록'], ['#F2C94C', '⭐', '노랑'], ['#9B6DD6', '🐙', '보라'], ['#E88BB3', '🐚', '분홍']];
  function floodArea(N, g) { const on = new Set([0]), st = [0]; while (st.length) dirs(N, st.pop()).forEach(j => { if (!on.has(j) && g[j] === g[0]) { on.add(j); st.push(j); } }); return on; }
  function floodTo(N, g, k) { const a = floodArea(N, g), o = g.slice(); a.forEach(i => o[i] = k); return o; }
  function floodSolve(N, K, g) { // 두 수 앞까지 보고 가장 넓게 번지는 색 고르기
    const seq = []; g = g.slice();
    while (g.some(x => x !== g[0])) { let best = -1, bv = -1;
      for (let k = 0; k < K; k++) { if (k === g[0]) continue; const a = floodTo(N, g, k), n1 = floodArea(N, a).size; let v = n1;
        for (let m = 0; m < K; m++) if (m !== k) v = Math.max(v, floodArea(N, floodTo(N, a, m)).size); v = v * 100 + n1; if (v > bv) { bv = v; best = k; } }
      g = floodTo(N, g, best); seq.push(best); }
    return seq; }
  function paintGame(box, onReward) {
    const KEY = 'game.seapaint', P = LS.get(KEY, { open: 0, best: {} }), LV = [[6, 4, 3], [8, 5, 2], [10, 5, 2], [11, 6, 1]];
    let lv = Math.min(P.open, LV.length - 1), g = null, first = null, max = 0, used = 0, over = true, ended = null;
    function start(i, again) { lv = i; const [N, K, extra] = LV[lv]; g = again && first ? first.slice() : [...Array(N * N)].map(() => rnd(K)); first = g.slice(); max = floodSolve(N, K, g).length + extra; used = 0; over = false; ended = null; draw(); }
    function paint(k) { if (over || !g || k === g[0]) return; const [N] = LV[lv]; g = floodTo(N, g, k); used++; sfx('tick');
      if (g.every(x => x === g[0])) { over = true; ended = 'win'; const f = finishRec(KEY, P, lv, LV, used, true); reward(onReward, { game: 'seapaint', score: 60 + lv * 60 + (max - used) * 10, coins: f ? 5 : 1 }); sfx('win'); }
      else if (used >= max) { over = true; ended = 'lose'; reward(onReward, { game: 'seapaint', score: 10, coins: 0 }); sfx('miss'); }
      draw(); }
    function draw() {
      const [N, K] = LV[lv], a = g ? floodArea(N, g) : null;
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🎨 <b>왼쪽 위 칸</b>에서 물감이 번져요. 아래에서 색을 고르면 이어진 칸이 그 색으로 바뀌고, 옆의 같은 색도 함께 이어져요. <b>정한 횟수 안에 바다를 한 색으로!</b> (숫자 키 1~${K}도 돼요)</div>
        ${lvButtons(LV, lv, P.open, L => `${L[0]}×${L[0]} · ${L[1]}색`, bestTxt(P, '번'))}
        ${g ? `<div style="text-align:center;font-weight:800">남은 횟수 ${max - used} / ${max} · 물든 칸 ${a.size}/${N * N}</div>
        <div role="img" aria-label="바다 ${N}×${N}칸 중 ${a.size}칸 물듦" style="display:grid;grid-template-columns:repeat(${N},1fr);gap:1px;width:100%;max-width:400px;justify-self:center;border-radius:12px;overflow:hidden">${g.map((k, i) => `<div data-cell="${i}" style="aspect-ratio:1;display:grid;place-items:center;font-size:${N > 8 ? 13 : 18}px;line-height:1;background:${PC[k][0]};${a.has(i) ? 'box-shadow:inset 0 0 0 2px rgba(255,255,255,.75)' : ''}">${PC[k][1]}</div>`).join('')}</div>
        ${over ? '' : `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${PC.slice(0, K).map((c, k) => `<button type="button" data-k="${k}" ${k === g[0] ? 'disabled' : ''} aria-label="${c[2]}으로 물들이기" style="${BTN};min-width:50px;min-height:50px;font-size:22px;background:${c[0]};${k === g[0] ? 'opacity:.35' : ''}">${c[1]}</button>`).join('')}</div>`}` : ''}
        ${ended ? endCard(ended === 'win', ended === 'win' ? '바다가 한 색이 됐어요!' : '횟수를 모두 썼어요', ended === 'win' ? `${used}번 만에 완성(정한 횟수 ${max}번).` : '물든 곳과 많이 맞닿은 색부터 골라 보세요. 같은 바다로 다시 해 볼 수 있어요.', ended === 'win' ? (lv + 1 < LV.length ? '다음 단계' : '새 바다') : '같은 바다 다시') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => paint(+b.dataset.k));
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; g = first = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv, ended === 'lose'); }
    const kd = e => { const k = +e.key - 1; if (!over && k >= 0 && k < LV[lv][1]) paint(k); };
    addEventListener('keydown', kd); draw();
    return () => { over = true; removeEventListener('keydown', kd); };
  }

  /* ② 🥣 조개 옮겨 담기 — 칸 6개씩. 0~5 내 칸, 6 내 바구니, 7~12 게의 칸, 13 게 바구니. 조개를 집어 한 칸에 하나씩 놓아요(상대 바구니는 건너뜀). */
  const sowNew = n => [...Array(14)].map((_, i) => i === 6 || i === 13 ? 0 : n);
  const sowMoves = (b, who) => [0, 1, 2, 3, 4, 5].map(i => i + (who ? 7 : 0)).filter(i => b[i]);
  function sowPlay(b, i, who) { // → { b, again, took, end }
    b = b.slice(); const mine = who ? 13 : 6, skip = who ? 6 : 13; let n = b[i], p = i, took = 0; b[i] = 0;
    while (n) { p = (p + 1) % 14; if (p === skip) continue; b[p]++; n--; }
    const own = who ? p >= 7 && p < 13 : p < 6;
    if (own && b[p] === 1 && b[12 - p]) { took = b[12 - p] + 1; b[mine] += took; b[p] = b[12 - p] = 0; }
    const end = !sowMoves(b, 0).length || !sowMoves(b, 1).length;
    if (end) for (let k = 0; k < 6; k++) { b[6] += b[k]; b[13] += b[k + 7]; b[k] = b[k + 7] = 0; }
    return { b, again: !end && p === mine, took, end }; }
  function sowVal(b, who, d, al, be) { // 게(1)에게 좋은 만큼 큰 값
    const ms = sowMoves(b, who); if (!d || !ms.length) return b[13] - b[6];
    let v = who ? -99 : 99;
    for (const m of ms) { const r = sowPlay(b, m, who), x = r.end ? r.b[13] - r.b[6] : sowVal(r.b, r.again ? who : 1 - who, d - 1, al, be);
      if (who) { v = Math.max(v, x); al = Math.max(al, v); } else { v = Math.min(v, x); be = Math.min(be, v); } if (al >= be) break; }
    return v; }
  function sowAI(b, lv) { const ms = sowMoves(b, 1); if (lv === 0 && Math.random() < 0.6) return pick(ms);
    const d = [0, 1, 5][lv]; let best = [], bv = -999;
    ms.forEach(m => { const r = sowPlay(b, m, 1), x = r.end ? r.b[13] - r.b[6] : sowVal(r.b, r.again ? 1 : 0, d, -99, 99); if (x > bv) { bv = x; best = [m]; } else if (x === bv) best.push(m); });
    return pick(best); }
  function sowGame(box, onReward) {
    const KEY = 'game.shellsow', P = LS.get(KEY, { open: 0, best: {} }), LV = [[3, '살살'], [4, '보통'], [4, '선장님']];
    let lv = Math.min(P.open, LV.length - 1), b = null, turn = 0, over = true, ended = null, msg = '', timer = 0, last = -1;
    function start(i) { lv = i; b = sowNew(LV[lv][0]); turn = 0; over = false; ended = null; last = -1; msg = '내 차례 — 아래 줄에서 조개를 집을 칸을 눌러요.'; draw(); }
    function play(i) { const who = turn, r = sowPlay(b, i, who); b = r.b; last = i; sfx(r.took ? 'win' : 'tick');
      if (r.end) { over = true; ended = b[6] > b[13] ? 'win' : b[6] === b[13] ? 'draw' : 'lose';
        msg = ''; if (ended === 'win') { const f = finishRec(KEY, P, lv, LV, b[6], false); reward(onReward, { game: 'shellsow', score: 60 + lv * 70 + (b[6] - b[13]) * 3, coins: f ? 5 : 1 }); sfx('win'); }
        else { reward(onReward, { game: 'shellsow', score: ended === 'draw' ? 30 : 10, coins: 0 }); sfx('miss'); } return draw(); }
      if (!r.again) turn = 1 - who;
      msg = (r.took ? `${who ? '🦀 게가' : '🐟 내가'} 마주 보는 칸까지 ${r.took}개를 담았어요! ` : '') + (r.again ? `바구니에 딱! ${who ? '게가' : ''} 한 번 더.` : turn ? '🦀 게가 생각 중…' : '내 차례예요.');
      draw(); if (turn) timer = setTimeout(() => { if (!over) play(sowAI(b, lv)); }, 800); }
    function draw() {
      const cell = i => { const mine = i < 6, on = mine && !over && !turn && b[i]; return `<button type="button" data-p="${i}" ${on ? '' : 'disabled'} aria-label="${mine ? '내' : '게'} 칸, 조개 ${b[i]}개" style="min-width:0;padding:4px 0;min-height:62px;border:${i === last ? '3px solid #FFD166' : '2px solid ' + (on ? '#8FD8F2' : '#2A4650')};border-radius:14px;background:${mine ? '#1E5A7A' : '#5A3328'};color:#fff;font:800 20px inherit;cursor:${on ? 'pointer' : 'default'};touch-action:manipulation"><div style="font-size:12px;line-height:1.1;min-height:14px">${'🐚'.repeat(Math.min(3, b[i]))}</div>${b[i]}</button>`; };
      const store = (i, t) => `<div style="grid-row:1/3;grid-column:${i === 6 ? 8 : 1};display:grid;place-content:center;text-align:center;border-radius:14px;background:${i === 6 ? '#2E8DB8' : '#B5533C'};font-weight:900"><span style="font-size:12px">${t}</span><span style="font-size:24px">${b[i]}</span></div>`;
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🥣 내 칸(아래 줄) 하나의 조개를 모두 집어, 시계 반대쪽으로 <b>한 칸에 하나씩</b> 놓아요. <b>마지막 조개가 내 바구니에 들어가면 한 번 더!</b> 마지막이 내 빈칸이면 마주 보는 게의 조개까지 내 것. 한쪽 줄이 비면 끝나고, 많이 담은 쪽이 이겨요.</div>
        ${lvButtons(LV, lv, P.open, L => `게 ${L[1]}`, bestTxt(P, '개'))}
        ${b ? `<div style="display:grid;grid-template-columns:44px repeat(6,minmax(0,1fr)) 44px;gap:4px;max-width:520px;width:100%;justify-self:center">${store(13, '🦀 게')}${[12, 11, 10, 9, 8, 7].map(cell).join('')}${store(6, '🐟 나')}${[0, 1, 2, 3, 4, 5].map(cell).join('')}</div>
        <div style="text-align:center;font-size:13px;min-height:20px" aria-live="polite">${msg}</div>` : ''}
        ${ended ? endCard(ended === 'win', ended === 'win' ? '조개를 더 많이 담았어요!' : ended === 'draw' ? '똑같이 담았어요!' : '게가 더 많이 담았어요', `나 ${b[6]}개 · 게 ${b[13]}개. 진짜 갯벌에서는 어린 조개를 놓아주고, 먹을 만큼만!`, ended === 'win' && lv + 1 < LV.length ? '다음 단계' : '한 판 더') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기(내가 먼저)</button>` : ''}</div>`;
      box.querySelectorAll('[data-p]').forEach(x => x.onclick = () => { if (!over && !turn && b[+x.dataset.p]) play(+x.dataset.p); });
      box.querySelectorAll('[data-lv]').forEach(x => x.onclick = () => { if (over) { lv = +x.dataset.lv; ended = null; b = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv); }
    draw();
    return () => { over = true; clearTimeout(timer); };
  }

  /* ③ ⛵ 한 번에 도는 항로 — 배가 모든 바다 칸을 한 번씩만 지나게. 문제는 길을 먼저 만들고 남는 칸을 섬으로 바꿔서 언제나 풀 수 있어요. */
  function sailMake(N, islands) {
    let p = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) p.push(r * N + (r % 2 ? N - 1 - c : c));
    for (let k = 0; k < N * N * 12; k++) { if (Math.random() < 0.5) p.reverse();   // 끝을 이웃 칸에 붙이고 그 뒤를 뒤집기 — 모든 칸을 지나는 길이 유지됨
      const e = p[p.length - 1], j = p.indexOf(pick(dirs(N, e).filter(x => x !== p[p.length - 2]))); p = p.slice(0, j + 1).concat(p.slice(j + 1).reverse()); }
    return { N, path: p.slice(0, N * N - islands), start: p[0] }; }
  function sailGame(box, onReward) {
    const KEY = 'game.onesail', P = LS.get(KEY, { open: 0, best: {} }), LV = [[4, 3], [5, 4], [6, 6], [7, 8]];
    let lv = Math.min(P.open, LV.length - 1), Q = null, sea = null, path = [], back = 0, over = true, ended = null, msg = '', hint = 0, drag = false;
    function start(i) { lv = i; Q = sailMake(...LV[lv]); sea = new Set(Q.path); path = [Q.start]; back = 0; hint = 0; over = false; ended = null; msg = '배에서 옆 칸으로 끌거나 눌러 가요.'; draw(); }
    function step(i) { if (over || !sea.has(i)) return false; const at = path[path.length - 1], k = path.indexOf(i);
      if (i === at) return false;
      if (k >= 0) { if (drag && k !== path.length - 2) return false; path = path.slice(0, k + 1); back++; msg = '되돌아왔어요.'; sfx('tick'); draw(); return true; }
      if (!dirs(Q.N, at).includes(i)) return false;
      path.push(i); msg = ''; sfx('tick');
      if (path.length === sea.size) { over = true; ended = 'win'; drag = false; const f = finishRec(KEY, P, lv, LV, back + hint * 5, true); reward(onReward, { game: 'onesail', score: Math.max(30, 90 + lv * 70 - back * 3 - hint * 20), coins: f ? 5 : 1 }); sfx('win'); }
      else if (!dirs(Q.N, i).some(x => sea.has(x) && !path.includes(x))) { msg = '막다른 바다예요! 지나온 칸을 눌러 되돌아가요.'; sfx('miss'); }
      draw(); return true; }
    function help() { if (over) return; hint++; let k = 0; while (k < path.length && path[k] === Q.path[k]) k++; path = Q.path.slice(0, Math.min(Q.path.length - 1, k + 2)); msg = '맞는 길로 조금 옮겨 줬어요.'; draw(); }
    const cellAt = e => { const s = box.querySelector('svg'); if (!s) return -1; const r = s.getBoundingClientRect(), c = (e.clientX - r.left) / r.width * Q.N | 0, y = (e.clientY - r.top) / r.height * Q.N | 0; return e.clientX < r.left || e.clientY < r.top || c >= Q.N || y >= Q.N ? -1 : y * Q.N + c; };
    function draw() {
      const S = 50, X = i => i % Q.N * S + S / 2, Y = i => (i / Q.N | 0) * S + S / 2;
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">⛵ 배를 옆 칸(위·아래·왼쪽·오른쪽)으로 움직여 <b>모든 바다 칸을 한 번씩만</b> 지나요. 섬(🏝)은 지날 수 없어요. 막히면 지나온 칸을 눌러 되돌아가요. (화살표 키 · 지우기 키도 돼요)</div>
        ${lvButtons(LV, lv, P.open, L => `${L[0]}×${L[0]}`, bestTxt(P, '번 되돌림'))}
        ${Q ? `<div style="text-align:center;font-weight:800">지난 칸 ${path.length} / ${sea.size} · 되돌림 ${back}</div>
        <svg viewBox="0 0 ${Q.N * S} ${Q.N * S}" role="img" aria-label="항로 ${path.length}/${sea.size}칸" style="width:100%;max-width:420px;justify-self:center;background:#0E2236;border-radius:12px;touch-action:none;cursor:pointer">
          ${[...Array(Q.N * Q.N)].map((_, i) => `<rect x="${X(i) - S / 2 + 2}" y="${Y(i) - S / 2 + 2}" width="${S - 4}" height="${S - 4}" rx="9" fill="${!sea.has(i) ? '#4A5A3A' : path.includes(i) ? '#2E8DB8' : '#1B3E55'}"/>${sea.has(i) ? '' : `<text x="${X(i)}" y="${Y(i) + 9}" text-anchor="middle" font-size="25">🏝</text>`}`).join('')}
          <polyline points="${path.map(i => X(i) + ',' + Y(i)).join(' ')}" fill="none" stroke="#FFD166" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="${X(path[0])}" cy="${Y(path[0])}" r="9" fill="#E2572B" stroke="#fff" stroke-width="2"/><text x="${X(path[path.length - 1])}" y="${Y(path[path.length - 1]) + 10}" text-anchor="middle" font-size="28">⛵</text></svg>
        <div style="text-align:center;font-size:13px;min-height:20px" aria-live="polite">${msg}</div>
        ${over ? '' : `<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" data-re style="${BTN};padding:0 14px;background:#2A4650">↺ 처음부터</button><button type="button" data-help style="${BTN};padding:0 14px;background:#2A4650">💡 도움(점수 -20)</button></div>`}` : ''}
        ${ended ? endCard(true, '모든 바다를 한 번에 돌았어요!', `되돌림 ${back}번${hint ? ` · 도움 ${hint}번` : ''}. 진짜 출항 전에도 갈 길과 돌아올 시간을 미리 정해요.`, lv + 1 < LV.length ? '다음 단계' : '새 항로') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      const s = box.querySelector('svg'); if (s) s.onpointerdown = e => { e.preventDefault(); const i = cellAt(e); if (!over && i >= 0) { step(i); drag = !over; } };
      const re = box.querySelector('[data-re]'); if (re) re.onclick = () => { if (path.length > 1) back++; path = [Q.start]; msg = '처음부터 다시!'; draw(); };
      const h = box.querySelector('[data-help]'); if (h) h.onclick = help;
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; Q = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended && lv + 1 < LV.length ? lv + 1 : lv); }
    const mv = e => { if (drag && !over && Q) { const i = cellAt(e); if (i >= 0) step(i); } }, up = () => { drag = false; };
    const kd = e => { if (over || !Q) return; const at = path[path.length - 1], N = Q.N, c = at % N; let i = -1;
      if (e.key === 'ArrowUp') i = at - N; else if (e.key === 'ArrowDown') i = at + N; else if (e.key === 'ArrowLeft') i = c ? at - 1 : -1; else if (e.key === 'ArrowRight') i = c < N - 1 ? at + 1 : -1;
      else if (e.key === 'Backspace') i = path.length > 1 ? path[path.length - 2] : -1; else return;
      e.preventDefault(); if (i >= 0 && (path.indexOf(i) < 0 || path.indexOf(i) === path.length - 2)) step(i); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', kd); draw();
    return () => { over = true; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', kd); };
  }

  HotGames._g29 = { floodArea, floodTo, floodSolve, sowNew, sowMoves, sowPlay, sowAI, sailMake, dirs };   // 시험용
  HotGames.LIST.push(
    { id: 'seapaint', ic: '🎨', name: '바다 물들이기', desc: '색을 골라 번지게 — 정한 횟수 안에 바다를 한 색으로, 4단계', mount: paintGame },
    { id: 'shellsow', ic: '🥣', name: '조개 옮겨 담기', desc: '한 칸에 하나씩 나눠 담아 바구니 채우기 — 상대 3단계', mount: sowGame },
    { id: 'onesail', ic: '⛵', name: '한 번에 도는 항로', desc: '모든 바다 칸을 한 번씩만 지나는 길 찾기 — 4단계', mount: sailGame });
})();
