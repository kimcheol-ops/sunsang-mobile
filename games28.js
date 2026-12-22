/* 🎮 오늘의 새 게임 3종 — 2026-12-22 매일 업데이트(허락 3번 「게임·웹툰·이야기(매일)」, 게임은 매일 2~3개)
 * ① 🌉 섬 다리 놓기(다리 잇기 퍼즐형) ② 🕸 그물 칸 짓기(점 잇기 상자 대결형) ③ 🦐 마지막 미끼(가져가기 대결형)
 * 장르 규칙만 빌리고 그림·이름은 모두 이 앱 것(글자 그림·SVG). HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴.
 * 끝나면 onReward({ game, score, coins }). 기록은 이 기기 localStorage(game.isbridge / game.netbox / game.lastbait)에만. 결제·광고 없음.
 */
(function () {
  'use strict';
  if (!window.HotGames) return;
  const sfx = k => window.GameHub && GameHub.sfx && GameHub.sfx(k);
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const BTN = 'min-height:46px;border:0;border-radius:12px;font:700 15px inherit;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;color:#fff';
  const CARD = 'padding:10px 12px;border-radius:12px;background:var(--sea-soft,#1F3A50);line-height:1.55';
  const reward = (cb, r) => { if (cb) try { cb(r); } catch (e) {} };
  const pick = a => a[Math.random() * a.length | 0];
  function endCard(ok, title, note, again) { return `<div style="${CARD};text-align:center"><b style="font-size:18px">${ok ? '🎉 ' : ''}${title}</b><div style="font-size:13px">${note}</div><div style="margin-top:6px"><button type="button" data-go style="${BTN};background:#E2572B;padding:0 20px">${again}</button></div></div>`; }
  const lvButtons = (LV, lv, open, label, best) => `<div style="display:flex;gap:6px;flex-wrap:wrap">${LV.map((L, i) => `<button type="button" data-lv="${i}" ${i > open ? 'disabled' : ''} style="${BTN};min-height:38px;padding:0 12px;background:${i === lv ? '#E2572B' : '#2A4650'};${i > open ? 'opacity:.45' : ''}">${label(L, i)}${best[i] != null ? ` · ${best[i]}` : ''}</button>`).join('')}</div>`;
  function finishRec(key, P, lv, LV, val, lower) {
    const firstWin = P.best[lv] == null;
    P.best[lv] = firstWin ? val : (lower ? Math.min(P.best[lv], val) : Math.max(P.best[lv], val));
    P.open = Math.max(P.open, Math.min(LV.length - 1, lv + 1)); LS.set(key, P); return firstWin; }
  // SVG 안 단추(섬·줄·미끼)는 Tab으로 옮기고 Enter·Space로 누름
  function keyPress(box, sel, fn) { box.onkeydown = e => { const t = e.target.closest && e.target.closest(sel); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fn(t); } }; }

  /* ① 🌉 섬 다리 놓기 — 섬의 숫자만큼 다리를 놓아요. 두 섬 사이엔 다리 0·1·2개, 다리끼리 엇갈리면 안 되고, 모든 섬이 이어져야 해요.
   *    문제는 다리를 먼저 놓아 보고 숫자를 적어서 언제나 풀 수 있어요. */
  const BD = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  function makeBridge(W, H, n) {
    for (let tries = 0; tries < 400; tries++) {
      const isl = [], br = {}, at = {}, occ = {}; // at: 섬 칸, occ: 다리 칸 → 'h'|'v'
      const put = (r, c) => { at[r * W + c] = isl.length; isl.push({ r, c }); };
      put(Math.random() * H | 0, Math.random() * W | 0);
      let guard = 0;
      while (isl.length < n && guard++ < 600) {
        const a = pick(isl), ai = at[a.r * W + a.c], [dr, dc] = pick(BD), len = 2 + (Math.random() * 3 | 0);
        const r = a.r + dr * len, c = a.c + dc * len;
        if (r < 0 || c < 0 || r >= H || c >= W || at[r * W + c] != null || occ[r * W + c]) continue;
        let ok = true;
        for (let k = 1; k < len; k++) { const q = (a.r + dr * k) * W + a.c + dc * k; if (at[q] != null || occ[q]) { ok = false; break; } }
        if (!ok) continue;
        if (BD.some(([y, x]) => { const rr = r + y, cc = c + x; return rr >= 0 && cc >= 0 && rr < H && cc < W && at[rr * W + cc] != null && !(rr === r - dr && cc === c - dc && len === 1); })) continue;
        for (let k = 1; k < len; k++) occ[(a.r + dr * k) * W + a.c + dc * k] = dr ? 'v' : 'h';
        const bi = isl.length; put(r, c);
        br[Math.min(ai, bi) + '-' + Math.max(ai, bi)] = Math.random() < 0.4 ? 2 : 1;
      }
      if (isl.length < n) continue;
      const need = isl.map(() => 0);
      Object.entries(br).forEach(([k, v]) => { const [x, y] = k.split('-').map(Number); need[x] += v; need[y] += v; });
      return { W, H, isl, need, sol: br };
    }
    return null;
  }
  function bridgePath(Q, i, j) { // 두 섬 사이 칸 목록(같은 줄·사이에 섬 없음) 또는 null
    const a = Q.isl[i], b = Q.isl[j]; if (i === j || (a.r !== b.r && a.c !== b.c)) return null;
    const dr = Math.sign(b.r - a.r), dc = Math.sign(b.c - a.c), cells = [];
    for (let r = a.r + dr, c = a.c + dc; r !== b.r || c !== b.c; r += dr, c += dc) {
      if (Q.isl.some(s => s.r === r && s.c === c)) return null; cells.push(r * Q.W + c); }
    return { cells, dir: dr ? 'v' : 'h' };
  }
  function bridgeOcc(Q, B, skip) { const occ = {};
    Object.entries(B).forEach(([k, v]) => { if (!v || k === skip) return; const [x, y] = k.split('-').map(Number), p = bridgePath(Q, x, y); p.cells.forEach(q => occ[q] = p.dir); });
    return occ; }
  function bridgeDone(Q, B) {
    const have = Q.isl.map(() => 0), adj = Q.isl.map(() => []);
    Object.entries(B).forEach(([k, v]) => { if (!v) return; const [x, y] = k.split('-').map(Number); have[x] += v; have[y] += v; adj[x].push(y); adj[y].push(x); });
    if (have.some((h, i) => h !== Q.need[i])) return false;
    const seen = new Set([0]), st = [0]; while (st.length) { const u = st.pop(); adj[u].forEach(w => { if (!seen.has(w)) { seen.add(w); st.push(w); } }); }
    return seen.size === Q.isl.length;
  }
  function bridgeGame(box, onReward) {
    const KEY = 'game.isbridge', P = LS.get(KEY, { open: 0, best: {} }), LV = [[5, 5, 5], [6, 6, 7], [7, 7, 9], [7, 8, 12]];
    let lv = Math.min(P.open, LV.length - 1), Q = null, B = {}, sel = -1, taps = 0, over = true, ended = null, msg = '';
    function start(i) { lv = i; Q = makeBridge(...LV[lv]); B = {}; sel = -1; taps = 0; over = false; ended = null; msg = '섬 하나를 누르고, 같은 줄의 다른 섬을 눌러 다리를 놓아요.'; draw(); }
    function tap(i) { if (over) return;
      if (sel < 0) { sel = i; msg = '이을 섬을 눌러요(같은 섬을 다시 누르면 취소).'; sfx('tick'); return draw(); }
      if (sel === i) { sel = -1; msg = ''; return draw(); }
      const a = sel; sel = -1; const p = bridgePath(Q, a, i);
      if (!p) { msg = '가로나 세로 한 줄로, 사이에 다른 섬이 없을 때만 이을 수 있어요.'; sfx('miss'); return draw(); }
      const k = Math.min(a, i) + '-' + Math.max(a, i), occ = bridgeOcc(Q, B, k);
      if (p.cells.some(q => occ[q])) { msg = '다리끼리 엇갈리면 안 돼요!'; sfx('miss'); return draw(); }
      B[k] = ((B[k] || 0) + 1) % 3; taps++; msg = B[k] ? `다리 ${B[k]}개` : '다리를 걷었어요.'; sfx('tick');
      if (bridgeDone(Q, B)) { over = true; ended = 'win'; const first = finishRec(KEY, P, lv, LV, taps, true);
        reward(onReward, { game: 'isbridge', score: Math.max(30, 100 + lv * 80 - Math.max(0, taps - Object.keys(Q.sol).length * 2) * 3), coins: first ? 5 : 1 }); sfx('win'); }
      draw(); }
    function draw() {
      const S = 44, have = Q ? Q.isl.map(() => 0) : [];
      if (Q) Object.entries(B).forEach(([k, v]) => { const [x, y] = k.split('-').map(Number); have[x] += v; have[y] += v; });
      const lines = Q ? Object.entries(B).filter(([, v]) => v).map(([k, v]) => { const [x, y] = k.split('-').map(Number), a = Q.isl[x], b = Q.isl[y], hz = a.r === b.r;
        const x1 = a.c * S + S / 2, y1 = a.r * S + S / 2, x2 = b.c * S + S / 2, y2 = b.r * S + S / 2;
        return (v === 1 ? [0] : [-4, 4]).map(o => `<line x1="${x1 + (hz ? 0 : o)}" y1="${y1 + (hz ? o : 0)}" x2="${x2 + (hz ? 0 : o)}" y2="${y2 + (hz ? o : 0)}" stroke="#C8A165" stroke-width="4" stroke-linecap="round"/>`).join(''); }).join('') : '';
      const isl = Q ? Q.isl.map((s, i) => { const done = have[i] === Q.need[i], over2 = have[i] > Q.need[i];
        return `<g data-i="${i}" tabindex="0" role="button" aria-label="섬 ${Q.need[i]}, 지금 다리 ${have[i]}개" style="cursor:pointer;outline:none">
          <circle cx="${s.c * S + S / 2}" cy="${s.r * S + S / 2}" r="17" fill="${over2 ? '#B33A3A' : done ? '#3BB273' : '#2E8DB8'}" stroke="${i === sel ? '#FFD166' : '#E6EAEE'}" stroke-width="${i === sel ? 4 : 2}"/>
          <text x="${s.c * S + S / 2}" y="${s.r * S + S / 2 + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" style="pointer-events:none">${Q.need[i]}</text></g>`; }).join('') : '';
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🌉 섬의 숫자만큼 다리를 놓아요. 두 섬 사이엔 <b>0·1·2개</b>(같은 두 섬을 다시 이으면 늘고, 세 번째엔 걷혀요). <b>다리끼리 엇갈리면 안 되고, 모든 섬이 하나로 이어져야</b> 해요.</div>
        ${lvButtons(LV, lv, P.open, L => `섬 ${L[2]}개`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '번'])))}
        ${Q ? `<svg viewBox="0 0 ${Q.W * S} ${Q.H * S}" style="width:100%;max-width:${Q.W * 56}px;justify-self:center;background:#123047;border-radius:12px;touch-action:manipulation">
          ${[...Array(Q.H)].map((_, r) => [...Array(Q.W)].map((_, c) => `<circle cx="${c * S + S / 2}" cy="${r * S + S / 2}" r="1.6" fill="#3E5F75"/>`).join('')).join('')}${lines}${isl}</svg>
        <div style="display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap"><span>누른 횟수 <b>${taps}</b> · 초록 섬 ${have.filter((h, i) => h === Q.need[i]).length}/${Q.isl.length}</span>${over ? '' : `<button type="button" data-re style="${BTN};min-height:44px;padding:0 12px;background:#2A4650">↺ 다리 모두 걷기</button>`}</div>
        <div style="text-align:center;font-size:13px;min-height:20px">${msg}</div>` : ''}
        ${ended ? endCard(true, '모든 섬이 이어졌어요!', `${taps}번 눌러 완성. 섬에 갈 땐 마지막 배 시간을 꼭 확인해요!`, lv + 1 < LV.length ? '다음 단계' : '새 지도') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-i]').forEach(g => g.onclick = () => tap(+g.dataset.i));
      keyPress(box, '[data-i]', g => tap(+g.dataset.i));
      const re = box.querySelector('[data-re]'); if (re) re.onclick = () => { B = {}; sel = -1; msg = '다리를 모두 걷었어요.'; draw(); };
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; Q = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended && lv + 1 < LV.length ? lv + 1 : lv); }
    draw();
    return () => { over = true; box.onkeydown = null; };
  }

  /* ② 🕸 그물 칸 짓기 — 점 사이에 그물줄을 하나씩 번갈아 그어요. 네 변을 닫은 사람이 그 칸을 갖고 한 번 더! 칸이 많은 쪽이 이겨요. */
  function netNew(N) { return { N, h: [...Array(N + 1)].map(() => Array(N).fill(0)), v: [...Array(N)].map(() => Array(N + 1).fill(0)), own: [...Array(N)].map(() => Array(N).fill(0)) }; }
  const netSides = (G, r, c) => G.h[r][c] + G.h[r + 1][c] + G.v[r][c] + G.v[r][c + 1];
  const netBoxesOf = (G, L) => L[0] === 'h' ? [[L[1] - 1, L[2]], [L[1], L[2]]].filter(([r]) => r >= 0 && r < G.N) : [[L[1], L[2] - 1], [L[1], L[2]]].filter(([, c]) => c >= 0 && c < G.N);
  function netFree(G) { const o = []; G.h.forEach((row, r) => row.forEach((x, c) => { if (!x) o.push(['h', r, c]); })); G.v.forEach((row, r) => row.forEach((x, c) => { if (!x) o.push(['v', r, c]); })); return o; }
  function netPlay(G, L, who) { G[L[0]][L[1]][L[2]] = 1; let got = 0; netBoxesOf(G, L).forEach(([r, c]) => { if (netSides(G, r, c) === 4 && !G.own[r][c]) { G.own[r][c] = who; got++; } }); return got; }
  const netClone = G => ({ N: G.N, h: G.h.map(a => a.slice()), v: G.v.map(a => a.slice()), own: G.own.map(a => a.slice()) });
  const netGives = (G, L) => netBoxesOf(G, L).some(([r, c]) => netSides(G, r, c) === 2);   // 이 줄을 그으면 상대에게 세 변짜리 칸을 줌
  function netChain(G, L) { // 이 줄을 주면 상대가 욕심껏 가져갈 칸 수(흉내)
    const g = netClone(G); netPlay(g, L, 9); let n = 0;
    for (;;) { const t = netFree(g).find(M => netBoxesOf(g, M).some(([r, c]) => netSides(g, r, c) === 3)); if (!t) break; n += netPlay(g, t, 9); }
    return n; }
  function netAI(G, lv) {
    const free = netFree(G);
    const take = free.find(L => netBoxesOf(G, L).some(([r, c]) => netSides(G, r, c) === 3));
    if (lv === 0 && Math.random() < 0.5) return take || pick(free);
    if (take) return take;
    const safe = free.filter(L => !netGives(G, L)); if (safe.length) return pick(safe);
    if (lv === 0) return pick(free);
    let best = null, bv = 1e9; free.forEach(L => { const v = netChain(G, L); if (v < bv) { bv = v; best = L; } }); return best;
  }
  function netGame(box, onReward) {
    const KEY = 'game.netbox', P = LS.get(KEY, { open: 0, best: {} }), LV = [[3, '살살'], [4, '보통'], [4, '선장님']];
    let lv = Math.min(P.open, LV.length - 1), G = null, turn = 1, over = true, ended = null, msg = '', timer = 0, last = null;
    const score = w => G ? G.own.flat().filter(x => x === w).length : 0;
    function start(i) { lv = i; G = netNew(LV[lv][0]); turn = 1; over = false; ended = null; last = null; msg = '내 차례 — 점 사이 줄을 눌러 그물줄을 그어요.'; draw(); }
    function finish() { if (netFree(G).length) return false; over = true; const me = score(1), ai = score(2);
      ended = me > ai ? 'win' : me === ai ? 'draw' : 'lose';
      if (ended === 'win') { const first = finishRec(KEY, P, lv, LV, me, false); reward(onReward, { game: 'netbox', score: 60 + lv * 70 + (me - ai) * 10, coins: first ? 5 : 1 }); sfx('win'); }
      else { reward(onReward, { game: 'netbox', score: ended === 'draw' ? 30 : 10, coins: 0 }); sfx(ended === 'draw' ? 'tick' : 'miss'); }
      draw(); return true; }
    function aiTurn() { if (over) return; const L = netAI(G, lv); last = L; const got = netPlay(G, L, 2); sfx('tick');
      if (finish()) return;
      if (got) { msg = `🦀 게가 칸 ${got}개를 가져가고 한 번 더!`; draw(); timer = setTimeout(aiTurn, 520); }
      else { turn = 1; msg = '내 차례예요.'; draw(); } }
    function tap(L) { if (over || turn !== 1 || G[L[0]][L[1]][L[2]]) return; last = L; const got = netPlay(G, L, 1); sfx(got ? 'win' : 'tick');
      if (finish()) return;
      if (got) { msg = `🐟 칸 ${got}개를 지었어요! 한 번 더 그어요.`; return draw(); }
      turn = 2; msg = '🦀 게가 생각 중…'; draw(); timer = setTimeout(aiTurn, 520); }
    function draw() {
      const S = 56, M = 16, N = G ? G.N : LV[lv][0], W = N * S + M * 2;
      const isLast = (t, r, c) => last && last[0] === t && last[1] === r && last[2] === c;
      const seg = (t, r, c, on) => { const x1 = M + c * S, y1 = M + r * S, x2 = t === 'h' ? x1 + S : x1, y2 = t === 'h' ? y1 : y1 + S;
        return `<g data-l="${t},${r},${c}" ${on ? '' : 'tabindex="0" role="button"'} aria-label="${t === 'h' ? '가로' : '세로'} 줄 ${r + 1}-${c + 1}${on ? ', 그어짐' : ''}" style="cursor:${on ? 'default' : 'pointer'};outline:none">
          <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="transparent" stroke-width="22"/>
          <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on ? (isLast(t, r, c) ? '#FFD166' : '#E6EAEE') : '#33536A'}" stroke-width="${on ? 5 : 3}" stroke-linecap="round" ${on ? '' : 'stroke-dasharray="3 6"'}/></g>`; };
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🕸 번갈아 그물줄을 하나씩 그어요. <b>네 변을 닫으면 그 칸을 갖고 한 번 더!</b> 칸이 많은 쪽이 이겨요. 세 번째 변을 그으면 상대가 가져가기 쉬우니 조심!</div>
        ${lvButtons(LV, lv, P.open, L => `게 ${L[1]}`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '칸'])))}
        ${G ? `<div style="display:flex;justify-content:center;gap:14px;font:800 15px inherit"><span style="color:${turn === 1 && !over ? '#FFD166' : 'inherit'}">🐟 나 ${score(1)}</span><span style="color:${turn === 2 && !over ? '#FFD166' : 'inherit'}">🦀 게 ${score(2)}</span></div>
        <svg viewBox="0 0 ${W} ${W}" style="width:100%;max-width:${N * 72 + 32}px;justify-self:center;background:#123047;border-radius:12px;touch-action:manipulation">
          ${G.own.map((row, r) => row.map((o, c) => o ? `<rect x="${M + c * S + 3}" y="${M + r * S + 3}" width="${S - 6}" height="${S - 6}" rx="6" fill="${o === 1 ? '#2E8DB8' : '#B5533C'}" opacity=".55"/><text x="${M + c * S + S / 2}" y="${M + r * S + S / 2 + 9}" text-anchor="middle" font-size="24" style="pointer-events:none">${o === 1 ? '🐟' : '🦀'}</text>` : '').join('')).join('')}
          ${G.h.map((row, r) => row.map((x, c) => seg('h', r, c, x)).join('')).join('')}${G.v.map((row, r) => row.map((x, c) => seg('v', r, c, x)).join('')).join('')}
          ${[...Array(N + 1)].map((_, r) => [...Array(N + 1)].map((_, c) => `<circle cx="${M + c * S}" cy="${M + r * S}" r="5" fill="#FFD166" style="pointer-events:none"/>`).join('')).join('')}</svg>
        <div style="text-align:center;font-size:13px;min-height:20px">${msg}</div>` : ''}
        ${ended ? endCard(ended === 'win', ended === 'win' ? '그물 칸을 더 많이 지었어요!' : ended === 'draw' ? '비겼어요!' : '게가 더 많이 지었어요', `나 ${score(1)}칸 · 게 ${score(2)}칸. 쓰다 남은 그물·줄은 바다에 두지 말고 가져와요.`, ended === 'win' && lv + 1 < LV.length ? '다음 단계' : '한 판 더') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기(내가 먼저)</button>` : ''}</div>`;
      const hit = g => { const [t, r, c] = g.dataset.l.split(','); tap([t, +r, +c]); };
      box.querySelectorAll('[data-l]').forEach(g => g.onclick = () => hit(g));
      keyPress(box, '[data-l]', hit);
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; G = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv); }
    draw();
    return () => { over = true; clearTimeout(timer); box.onkeydown = null; };
  }

  /* ③ 🦐 마지막 미끼 — 미끼통 여러 개에서 번갈아 미끼를 가져가요. 한 번에 한 통에서만, 1마리 이상. 마지막 미끼를 가져가는 쪽이 이겨요. */
  const nimSum = a => a.reduce((x, y) => x ^ y, 0);
  function nimBest(piles) { const s = nimSum(piles); if (!s) return null;
    for (let i = 0; i < piles.length; i++) { const t = piles[i] ^ s; if (t < piles[i]) return [i, piles[i] - t]; } return null; }
  function nimMake(k, max) { for (;;) { const p = [...Array(k)].map(() => 1 + (Math.random() * max | 0)); if (nimSum(p)) return p; } }   // 내가 먼저 두면 이길 길이 늘 있는 판
  function nimAI(piles, lv) {
    const smart = lv === 2 || (lv === 1 && Math.random() < 0.6) || (lv === 0 && Math.random() < 0.2);
    const b = smart && nimBest(piles); if (b) return b;
    const idx = piles.map((x, i) => x ? i : -1).filter(i => i >= 0), i = pick(idx); return [i, 1 + (Math.random() * Math.min(piles[i], 3) | 0)];
  }
  function baitGame(box, onReward) {
    const KEY = 'game.lastbait', P = LS.get(KEY, { open: 0, best: {} }), LV = [[3, 5, '살살'], [4, 7, '보통'], [4, 9, '선장님']];
    let lv = Math.min(P.open, LV.length - 1), piles = null, sel = null, turn = 1, over = true, ended = null, msg = '', timer = 0, moves = 0;
    function start(i) { lv = i; piles = nimMake(LV[lv][0], LV[lv][1]); sel = null; turn = 1; moves = 0; over = false; ended = null; msg = '내 차례 — 한 통에서 가져갈 미끼를 눌러요(누른 미끼부터 끝까지).'; draw(); }
    function after(who) { if (piles.some(x => x)) return false; over = true; ended = who === 1 ? 'win' : 'lose';
      if (ended === 'win') { const first = finishRec(KEY, P, lv, LV, moves, true); reward(onReward, { game: 'lastbait', score: 60 + lv * 70, coins: first ? 5 : 1 }); sfx('win'); }
      else { reward(onReward, { game: 'lastbait', score: 10, coins: 0 }); sfx('miss'); }
      draw(); return true; }
    function aiTurn() { if (over) return; const [i, n] = nimAI(piles, lv); piles[i] -= n; sfx('tick'); msg = `🐙 문어가 ${i + 1}번 통에서 ${n}마리를 가져갔어요. 내 차례!`;
      if (after(2)) return; turn = 1; draw(); }
    function choose(i, j) { if (over || turn !== 1) return; sel = [i, piles[i] - j]; msg = `${i + 1}번 통에서 ${sel[1]}마리 — 「가져가기」를 눌러요.`; sfx('tick'); draw(); }
    function take() { if (over || turn !== 1 || !sel) return; piles[sel[0]] -= sel[1]; moves++; msg = ''; sel = null; sfx('tick');
      if (after(1)) return; turn = 2; msg = '🐙 문어가 생각 중…'; draw(); timer = setTimeout(aiTurn, 650); }
    function draw() {
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🦐 번갈아 미끼를 가져가요. <b>한 번에 한 통에서만, 1마리 이상</b>. <b>마지막 미끼를 가져가는 쪽이 이겨요!</b> 내가 먼저 하고, 잘 생각하면 언제나 이길 수 있어요.</div>
        ${lvButtons(LV, lv, P.open, L => `문어 ${L[2]}`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '번'])))}
        ${piles ? `<div style="display:grid;gap:6px">${piles.map((n, i) => `<div style="display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:12px;background:#14293A;min-height:48px">
            <b style="width:52px;font-size:13px">🪣 ${i + 1}번</b>
            <div style="display:flex;flex-wrap:wrap;gap:3px">${[...Array(n)].map((_, j) => { const on = sel && sel[0] === i && j >= n - sel[1];
              return `<button type="button" data-p="${i},${j}" aria-label="${i + 1}번 통, ${n - j}마리 가져가기" style="width:34px;height:38px;border:0;border-radius:9px;font-size:20px;cursor:pointer;touch-action:manipulation;background:${on ? '#FFD166' : '#2A4650'}">🦐</button>`; }).join('') || '<span style="font-size:13px;opacity:.6">빈 통</span>'}</div></div>`).join('')}</div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">${over ? '' : `<button type="button" data-take ${sel && turn === 1 ? '' : 'disabled'} style="${BTN};padding:0 18px;background:${sel && turn === 1 ? '#E2572B' : '#2A4650'}">🤲 가져가기${sel ? ` (${sel[1]}마리)` : ''}</button>`}</div>
        <div style="text-align:center;font-size:13px;min-height:20px">${msg}</div>` : ''}
        ${ended ? endCard(ended === 'win', ended === 'win' ? '마지막 미끼를 내가 가져갔어요!' : '문어가 마지막 미끼를 가져갔어요', ended === 'win' ? '비결: 통마다 미끼 수를 1·2·4·8 묶음으로 나눠 보고, 묶음마다 짝수가 되게 남겨 봐요. 남은 미끼는 바다에 버리지 말고 가져가요!' : '다시 해 봐요. 힌트: 두 통이 같은 수면, 상대가 한 통에서 가져간 만큼 다른 통에서 똑같이!', ended === 'win' && lv + 1 < LV.length ? '다음 단계' : '한 판 더') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기(내가 먼저)</button>` : ''}</div>`;
      box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const [i, j] = b.dataset.p.split(',').map(Number); choose(i, j); });
      const t = box.querySelector('[data-take]'); if (t) t.onclick = take;
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; piles = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv); }
    const kd = e => { if (!over && e.key === 'Enter' && sel && !(e.target.closest && e.target.closest('[data-p]'))) { e.preventDefault(); take(); } };
    addEventListener('keydown', kd); draw();
    return () => { over = true; clearTimeout(timer); removeEventListener('keydown', kd); };
  }

  HotGames._g28 = { makeBridge, bridgePath, bridgeOcc, bridgeDone, netNew, netPlay, netFree, netAI, netChain, nimSum, nimBest, nimMake, nimAI };   // 시험용
  HotGames.LIST.push(
    { id: 'isbridge', ic: '🌉', name: '섬 다리 놓기', desc: '섬 숫자만큼 다리를 놓아 모든 섬 잇기 — 다리 잇기 퍼즐 4단계', mount: bridgeGame },
    { id: 'netbox', ic: '🕸', name: '그물 칸 짓기', desc: '네 변을 닫으면 내 칸! 점 잇기 상자 대결 — 상대 3단계', mount: netGame },
    { id: 'lastbait', ic: '🦐', name: '마지막 미끼', desc: '마지막 미끼를 가져가면 승리 — 가져가기 대결 3단계', mount: baitGame });
})();
