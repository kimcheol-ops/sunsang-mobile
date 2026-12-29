/* 🎮 오늘의 새 게임 3종 — 2026-12-29 매일 업데이트(허락 3번 「게임·웹툰·이야기(매일)」, 게임은 매일 2~3개)
 * ① 🚤 막힌 항구에서 배 빼기(길 터 주기 퍼즐형) ② 🪞 거울 등대(빛 반사 퍼즐형) ③ ⚖️ 진주 조개 찾기(저울 추리형)
 * 장르 규칙만 빌리고 그림·이름은 모두 이 앱 것(글자 그림·SVG). HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴.
 * 끝나면 onReward({ game, score, coins }). 기록은 이 기기 localStorage(game.portout / game.mirror / game.pearl)에만. 결제·광고 없음.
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
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function endCard(ok, title, note, again) { return `<div style="${CARD};text-align:center"><b style="font-size:18px">${ok ? '🎉 ' : ''}${title}</b><div style="font-size:13px">${note}</div><div style="margin-top:6px"><button type="button" data-go style="${BTN};background:#E2572B;padding:0 20px">${again}</button></div></div>`; }
  const lvButtons = (LV, lv, open, label, best) => `<div style="display:flex;gap:6px;flex-wrap:wrap">${LV.map((L, i) => `<button type="button" data-lv="${i}" ${i > open ? 'disabled' : ''} style="${BTN};min-height:38px;padding:0 12px;background:${i === lv ? '#E2572B' : '#2A4650'};${i > open ? 'opacity:.45' : ''}">${label(L, i)}${best[i] != null ? ` · ${best[i]}` : ''}</button>`).join('')}</div>`;
  const bestTxt = (P, unit) => Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + unit]));
  function finishRec(key, P, lv, LV, val) { // 작을수록 좋은 기록
    const firstWin = P.best[lv] == null; P.best[lv] = firstWin ? val : Math.min(P.best[lv], val);
    P.open = Math.max(P.open, Math.min(LV.length - 1, lv + 1)); LS.set(key, P); return firstWin; }

  /* ① 🚤 막힌 항구에서 배 빼기 — 6×6 항구. 배는 제 방향으로만 움직여요. 빨간 배(0번)를 오른쪽 출구로!
   *    문제는 배를 놓은 뒤 갈 수 있는 모든 모양을 살펴, 나가기까지 가장 적은 횟수를 정확히 세고 나서 내요(언제나 풀 수 있음). */
  const PN = 6, EXIT_ROW = 2;
  // 배: { h: 가로?, line: 줄(가로면 행, 세로면 열), len }  위치는 pos[]
  function portGrid(B, pos, skip) { const g = new Int8Array(PN * PN).fill(-1); B.forEach((b, i) => { if (i === skip) return; for (let k = 0; k < b.len; k++) g[b.h ? b.line * PN + pos[i] + k : (pos[i] + k) * PN + b.line] = i; }); return g; }
  function portRange(B, pos, i) { const g = portGrid(B, pos, i), b = B[i], at = k => g[b.h ? b.line * PN + k : k * PN + b.line]; let lo = pos[i], hi = pos[i];
    while (lo > 0 && at(lo - 1) < 0) lo--; while (hi + b.len < PN && at(hi + b.len) < 0) hi++; return [lo, hi]; }
  function portNext(B, pos) { const o = []; for (let i = 0; i < B.length; i++) { const [lo, hi] = portRange(B, pos, i); for (let p = lo; p <= hi; p++) if (p !== pos[i]) { const q = pos.slice(); q[i] = p; o.push(q); } } return o; }
  const portWon = (B, pos) => pos[0] + B[0].len === PN;
  function portDist(B, pos, cap) { // 갈 수 있는 모든 모양 → 출구까지 남은 횟수. 너무 많으면 null
    const all = new Map([[pos.join(''), pos]]), q = [pos]; for (let k = 0; k < q.length; k++) for (const n of portNext(B, q[k])) { const s = n.join(''); if (!all.has(s)) { all.set(s, n); q.push(n); if (q.length > cap) return null; } }
    const dist = new Map(), w = []; q.forEach(p => { if (portWon(B, p)) { dist.set(p.join(''), 0); w.push(p); } });
    for (let k = 0; k < w.length; k++) { const d = dist.get(w[k].join('')); for (const n of portNext(B, w[k])) { const s = n.join(''); if (!dist.has(s)) { dist.set(s, d + 1); w.push(n); } } }
    return { dist, all }; }
  function portMake(lo, hi, boats) { let best = null; const t0 = Date.now();
    for (let tries = 0; tries < 400 && (Date.now() - t0 < 1500 || !best); tries++) {
      const B = [{ h: true, line: EXIT_ROW, len: 2 }], pos = [rnd(3)];
      for (let k = 0; k < 60 && B.length < boats; k++) { const b = { h: Math.random() < 0.42, line: rnd(PN), len: Math.random() < 0.7 ? 2 : 3 }; if (b.h && b.line === EXIT_ROW) continue; const p = rnd(PN - b.len + 1), g = portGrid(B, pos);
        let ok = true; for (let j = 0; j < b.len; j++) if (g[b.h ? b.line * PN + p + j : (p + j) * PN + b.line] >= 0) ok = false; if (ok) { B.push(b); pos.push(p); } }
      const D = portDist(B, pos, 5000); if (!D || !D.dist.size) continue;
      const c = []; let far = null, fd = -1; D.dist.forEach((d, s) => { if (d >= lo && d <= hi) c.push(s); if (d > fd) { fd = d; far = s; } });
      if (c.length) { const s = pick(c); return { B, pos: D.all.get(s).slice(), min: D.dist.get(s) }; }
      if (fd > 0 && (!best || Math.abs(fd - lo) < Math.abs(best.min - lo))) best = { B, pos: D.all.get(far).slice(), min: fd }; }
    return best; }
  function portGame(box, onReward) {
    const KEY = 'game.portout', P = LS.get(KEY, { open: 0, best: {} }), LV = [[3, 4, 7, '쉬움'], [6, 7, 9, '보통'], [9, 11, 11, '어려움'], [13, 40, 12, '선장님']];
    const COL = ['#D9382F', '#2E8DB8', '#3BB273', '#C98A1E', '#8A5CC9', '#C95C8E', '#4A7A8A', '#A0663A', '#5C7FD0', '#6E8B3D', '#B5533C', '#3E9E96', '#7A6A9A'];
    let lv = Math.min(P.open, LV.length - 1), Q = null, pos = null, hist = [], used = 0, hint = 0, over = true, ended = false, sel = 0, last = -1, drag = null, msg = '';
    function start(i) { lv = i; last = -1; Q = portMake(LV[lv][0], LV[lv][1], LV[lv][2]); pos = Q.pos.slice(); hist = []; used = 0; hint = 0; over = false; ended = false; sel = 0; msg = '배를 끌거나, 배를 누르고 화살표로 옮겨요.'; draw(); }
    function move(i, p) { if (over || p === pos[i]) return false; const [lo, hi] = portRange(Q.B, pos, i); if (p < lo || p > hi) return false;
      hist.push(pos.slice()); pos = pos.slice(); pos[i] = p; if (i !== last) used++; last = i; msg = '';   // 같은 배를 이어서 밀면 1번 sfx('tick');
      if (portWon(Q.B, pos)) { over = true; ended = true; const f = finishRec(KEY, P, lv, LV, used - Q.min + hint * 5); reward(onReward, { game: 'portout', score: Math.max(30, 80 + lv * 70 - (used - Q.min) * 4 - hint * 20), coins: f ? 5 : 1 }); sfx('win'); }
      return true; }
    function help() { if (over) return; const D = portDist(Q.B, pos, 60000), d = D.dist.get(pos.join('')), n = portNext(Q.B, pos).find(x => D.dist.get(x.join('')) === d - 1); if (!n) return; hint++; const i = n.findIndex((v, k) => v !== pos[k]); sel = i; move(i, n[i]); if (!over) msg = `도움: 배 하나를 옮겨 줬어요. 이제 ${d - 1}번 남았어요.`; draw(); }
    const S = 60;
    function draw() {
      const boat = (b, i) => { const p = drag && drag.i === i ? drag.p : pos[i], x = b.h ? p * S : b.line * S, y = b.h ? b.line * S : p * S, w = b.h ? b.len * S : S, h = b.h ? S : b.len * S;
        return `<g data-b="${i}" style="cursor:grab"><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="16" fill="${COL[i % COL.length]}" stroke="${i === sel && !over ? '#FFD166' : 'rgba(255,255,255,.35)'}" stroke-width="${i === sel && !over ? 4 : 2}"/><text x="${x + w / 2}" y="${y + h / 2 + 10}" text-anchor="middle" font-size="28" pointer-events="none">${i ? (b.len === 3 ? '🚢' : '⛵') : '🚤'}</text></g>`; };
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🚤 <b>빨간 배</b>를 오른쪽 출구로 내보내요. 가로로 놓인 배는 왼쪽·오른쪽, 세로로 놓인 배는 위·아래로만 움직여요. 같은 배를 이어서 밀면 몇 칸이든 1번이에요.</div>
        ${lvButtons(LV, lv, P.open, L => L[3], Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v ? '+' + v : '최소!'])))}
        ${Q ? `<div style="text-align:center;font-weight:800">옮긴 횟수 ${used} · 가장 적은 횟수 ${Q.min}</div>
        <svg viewBox="-6 -6 ${PN * S + 30} ${PN * S + 12}" role="img" aria-label="항구, 배 ${Q.B.length}척" style="width:100%;max-width:420px;justify-self:center;touch-action:none;user-select:none;-webkit-user-select:none">
          <rect x="-4" y="-4" width="${PN * S + 8}" height="${PN * S + 8}" rx="10" fill="#0E2236" stroke="#8A7550" stroke-width="6"/><rect x="${PN * S - 2}" y="${EXIT_ROW * S + 3}" width="12" height="${S - 6}" fill="#0E2236"/><text x="${PN * S + 13}" y="${EXIT_ROW * S + 38}" text-anchor="middle" font-size="20" fill="#FFD166">➜</text>
          ${[...Array(PN * PN)].map((_, i) => `<circle cx="${i % PN * S + S / 2}" cy="${(i / PN | 0) * S + S / 2}" r="3" fill="#2A4E68"/>`).join('')}${Q.B.map(boat).join('')}</svg>
        <div style="text-align:center;font-size:13px;min-height:20px" aria-live="polite">${msg}</div>
        ${over ? '' : `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap"><button type="button" data-step="-1" aria-label="고른 배를 왼쪽 또는 위로" style="${BTN};min-width:52px;background:#2A4650">${Q.B[sel].h ? '◀' : '▲'}</button><button type="button" data-step="1" aria-label="고른 배를 오른쪽 또는 아래로" style="${BTN};min-width:52px;background:#2A4650">${Q.B[sel].h ? '▶' : '▼'}</button><button type="button" data-undo ${hist.length ? '' : 'disabled'} style="${BTN};padding:0 14px;background:#2A4650;${hist.length ? '' : 'opacity:.45'}">↺ 한 번 뒤로</button><button type="button" data-help style="${BTN};padding:0 14px;background:#2A4650">💡 도움(점수 -20)</button></div>`}` : ''}
        ${ended ? endCard(true, '무사히 출항했어요!', `${used}번 만에 나왔어요(가장 적은 횟수 ${Q.min}번)${hint ? ` · 도움 ${hint}번` : ''}. 진짜 항구에서는 다른 배가 지나간 뒤 천천히 나가요.`, lv + 1 < LV.length ? '다음 단계' : '새 항구') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      const s = box.querySelector('svg'); if (s) s.onpointerdown = e => { const g = e.target.closest('[data-b]'); if (over || !g) return; e.preventDefault(); const i = +g.dataset.b; sel = i; drag = { i, p: pos[i], x: e.clientX, y: e.clientY, k: s.getBoundingClientRect().width / (PN * S + 30) * S, r: portRange(Q.B, pos, i) }; draw(); };
      box.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { move(sel, pos[sel] + +b.dataset.step); draw(); });
      const u = box.querySelector('[data-undo]'); if (u) u.onclick = () => { if (hist.length) { pos = hist.pop(); used++; last = -1; msg = '뒤로 돌린 것도 1번으로 세요.'; draw(); } };
      const h = box.querySelector('[data-help]'); if (h) h.onclick = help;
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = false; Q = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended && lv + 1 < LV.length ? lv + 1 : lv); }
    const mv = e => { if (!drag) return; const b = Q.B[drag.i], d = (b.h ? e.clientX - drag.x : e.clientY - drag.y) / drag.k; const p = Math.max(drag.r[0], Math.min(drag.r[1], pos[drag.i] + d)); if (p !== drag.p) { drag.p = p; draw(); } };
    const up = () => { if (!drag) return; const d = drag; drag = null; move(d.i, Math.round(d.p)); draw(); };
    const cancel = () => { if (drag) { drag = null; draw(); } };
    const kd = e => { if (over || !Q) return; const b = Q.B[sel], m = { ArrowLeft: [true, -1], ArrowRight: [true, 1], ArrowUp: [false, -1], ArrowDown: [false, 1] }[e.key]; if (!m) return; e.preventDefault(); if (m[0] === b.h) { move(sel, pos[sel] + m[1]); draw(); } };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', cancel); addEventListener('keydown', kd); draw();
    return () => { over = true; drag = null; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); removeEventListener('keydown', kd); };
  }

  /* ② 🪞 거울 등대 — 등대 빛(왼쪽)이 거울에 꺾여 배까지 가게. 거울을 누르면 ╱ ↔ ╲. 별 부표도 모두 비춰야 해요.
   *    문제는 빛이 지나는 길을 먼저 만들고 거울을 섞어서 언제나 풀 수 있어요. 칸: 0 바다, 1 ╱, 2 ╲, 3 바위, 4 부표, 5 배 */
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];   // 동 남 서 북
  const turn = (d, m) => m === 1 ? [3, 2, 1, 0][d] : [1, 0, 3, 2][d];
  function beam(N, g, row) { const path = [[-1, row]], lit = new Set(); let x = 0, y = row, d = 0;
    for (let k = 0; k < N * N * 4; k++) { if (x < 0 || y < 0 || x >= N || y >= N) { path.push([x, y]); return { path, lit, end: 'out' }; }
      const i = y * N + x, c = g[i]; if (c === 3) { path.push([x - DX[d] * .5, y - DY[d] * .5]); return { path, lit, end: 'rock' }; } path.push([x, y]);
      if (c === 5) return { path, lit, end: 'boat' }; if (c === 4) lit.add(i); if (c === 1 || c === 2) d = turn(d, c); x += DX[d]; y += DY[d]; }
    return { path, lit, end: 'loop' }; }
  function mirrorMake(N, M, stars) {
    for (let t = 0; t < 4000; t++) { const g = Array(N * N).fill(0), used = new Map(), row = rnd(N); let x = 0, y = row, d = 0, m = 0, run = 0, ok = true;
      for (let k = 0; k < N * N * 2; k++) { if (x < 0 || y < 0 || x >= N || y >= N) { ok = false; break; } const i = y * N + x, seen = used.get(i); if (seen === 'm') { ok = false; break; }
        if (!seen && m === M && run >= 1) { g[i] = 5; used.set(i, 'b'); break; }
        if (!seen && m < M && k > 0 && Math.random() < 0.45) { const inside = v => { const a = x + DX[v], b = y + DY[v]; return a >= 0 && b >= 0 && a < N && b < N; }, c = [1, 2].filter(v => inside(turn(d, v))); if (!c.length) { ok = false; break; } g[i] = pick(c); used.set(i, 'm'); d = turn(d, g[i]); m++; run = 0; }
        else { if (!seen) used.set(i, 'o'); run++; } x += DX[d]; y += DY[d]; }
      if (!ok || !g.includes(5)) continue;
      const open = shuffle([...used].filter(([, v]) => v === 'o').map(([i]) => i)); if (open.length < stars) continue; open.slice(0, stars).forEach(i => g[i] = 4);
      const free = shuffle([...Array(N * N).keys()].filter(i => !used.has(i))); free.slice(0, Math.min(free.length, N)).forEach((i, k) => g[i] = k % 3 === 2 ? 3 : 1 + rnd(2));
      const sol = g.slice(), r = beam(N, sol, row); if (r.end !== 'boat' || r.lit.size !== stars) continue;
      const ms = [...used].filter(([, v]) => v === 'm').map(([i]) => i); const flip = shuffle(ms).slice(0, Math.max(2, Math.ceil(M * .6)));
      flip.forEach(i => g[i] = 3 - g[i]); const b = beam(N, g, row); if (b.end === 'boat' && b.lit.size === stars) continue;
      return { N, g, sol, row, stars, min: flip.length }; }
    return null; }
  function mirrorGame(box, onReward) {
    const KEY = 'game.mirror', P = LS.get(KEY, { open: 0, best: {} }), LV = [[5, 3, 1], [6, 5, 2], [7, 7, 3], [8, 9, 4]];
    let lv = Math.min(P.open, LV.length - 1), Q = null, taps = 0, hint = 0, over = true, ended = false, cur = 0;
    function start(i) { lv = i; Q = mirrorMake(...LV[lv]); taps = 0; hint = 0; over = false; ended = false; cur = Q.g.findIndex(c => c === 1 || c === 2); draw(); }
    function check() { const r = beam(Q.N, Q.g, Q.row); if (r.end === 'boat' && r.lit.size === Q.stars) { over = true; ended = true; const extra = Math.max(0, taps - Q.min), f = finishRec(KEY, P, lv, LV, extra + hint * 5); reward(onReward, { game: 'mirror', score: Math.max(30, 80 + lv * 60 - extra * 3 - hint * 20), coins: f ? 5 : 1 }); sfx('win'); } }
    function flip(i) { if (over || !(Q.g[i] === 1 || Q.g[i] === 2)) return; cur = i; Q.g[i] = 3 - Q.g[i]; taps++; sfx('tick'); check(); draw(); }
    function help() { if (over) return; const i = Q.g.findIndex((c, k) => (c === 1 || c === 2) && c !== Q.sol[k]); if (i < 0) return; hint++; Q.g[i] = Q.sol[i]; cur = i; check(); draw(); }
    function draw() {
      const S = 50, r = Q && beam(Q.N, Q.g, Q.row), X = v => v * S + S / 2;
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🪞 거울을 누르면 방향이 바뀌어요(╱ ↔ ╲). 등대 빛을 꺾어 <b>⭐ 별 부표를 모두 비추고 ⛵ 배까지</b> 이어 주세요. 바위(🪨)는 빛을 막아요. (화살표 키로 고르고 스페이스로 돌려도 돼요)</div>
        ${lvButtons(LV, lv, P.open, L => `${L[0]}×${L[0]}`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v ? '+' + v : '딱 맞게!'])))}
        ${Q ? `<div style="text-align:center;font-weight:800">⭐ ${r.lit.size} / ${Q.stars} · 돌린 횟수 ${taps} · ${r.end === 'boat' ? '배에 닿았어요' : r.end === 'rock' ? '바위에 막혔어요' : '빛이 바다로 빠져나가요'}</div>
        <svg viewBox="${-S} 0 ${(Q.N + 1) * S} ${Q.N * S}" role="img" aria-label="거울 등대 ${Q.N}×${Q.N}" style="width:100%;max-width:440px;justify-self:center;border-radius:12px;background:#081624;touch-action:manipulation;overflow:hidden">
          <text x="${-S / 2}" y="${X(Q.row) + 11}" text-anchor="middle" font-size="32">🗼</text>
          ${Q.g.map((c, i) => { const x = i % Q.N * S, y = (i / Q.N | 0) * S, mir = c === 1 || c === 2; return `<g ${mir ? `data-m="${i}" style="cursor:pointer"` : ''}><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="8" fill="${mir ? '#27506B' : '#12304A'}" stroke="${mir && i === cur && !over ? '#FFD166' : 'none'}" stroke-width="2"/></g>`; }).join('')}
          <polyline points="${r.path.map(p => X(p[0]) + ',' + X(p[1])).join(' ')}" fill="none" stroke="#FFE27A" stroke-width="12" opacity=".28" stroke-linejoin="round" pointer-events="none"/><polyline points="${r.path.map(p => X(p[0]) + ',' + X(p[1])).join(' ')}" fill="none" stroke="#FFE27A" stroke-width="4" stroke-linejoin="round" pointer-events="none"/>
          ${Q.g.map((c, i) => { const cx = X(i % Q.N), cy = X(i / Q.N | 0), k = 15; return c === 1 ? `<path d="M${cx - k} ${cy + k} L${cx + k} ${cy - k}" stroke="#E9F6FF" stroke-width="6" stroke-linecap="round" pointer-events="none"/>` : c === 2 ? `<path d="M${cx - k} ${cy - k} L${cx + k} ${cy + k}" stroke="#E9F6FF" stroke-width="6" stroke-linecap="round" pointer-events="none"/>` : c ? `<text x="${cx}" y="${cy + 9}" text-anchor="middle" font-size="26" opacity="${c === 4 && !r.lit.has(i) ? .5 : 1}" pointer-events="none">${['', '', '', '🪨', '⭐', '⛵'][c]}</text>` : ''; }).join('')}</svg>
        ${over ? '' : `<div style="display:flex;justify-content:center"><button type="button" data-help style="${BTN};padding:0 14px;background:#2A4650">💡 거울 하나 맞추기(점수 -20)</button></div>`}` : ''}
        ${ended ? endCard(true, '배가 등대 빛을 찾았어요!', `거울을 ${taps}번 돌렸어요${hint ? ` · 도움 ${hint}번` : ''}. 밤바다에서 등대와 부표 불빛은 배의 길잡이예요.`, lv + 1 < LV.length ? '다음 단계' : '새 바다') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-m]').forEach(m => m.onclick = () => flip(+m.dataset.m));
      const h = box.querySelector('[data-help]'); if (h) h.onclick = help;
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = false; Q = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended && lv + 1 < LV.length ? lv + 1 : lv); }
    const kd = e => { if (over || !Q) return; if (e.key === ' ') { e.preventDefault(); return flip(cur); } const d = { ArrowRight: 0, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 3 }[e.key]; if (d == null) return; e.preventDefault();
      const cx = cur % Q.N, cy = cur / Q.N | 0; let b = -1, bv = 1e9; Q.g.forEach((c, i) => { if (!(c === 1 || c === 2) || i === cur) return; const a = i % Q.N - cx, o = (i / Q.N | 0) - cy, f = a * DX[d] + o * DY[d], s = Math.abs(a * DY[d]) + Math.abs(o * DX[d]); if (f > 0 && f + s * 2 < bv) { bv = f + s * 2; b = i; } }); if (b >= 0) { cur = b; draw(); } };
    addEventListener('keydown', kd); draw();
    return () => { over = true; removeEventListener('keydown', kd); };
  }

  /* ③ ⚖️ 진주 조개 찾기 — 겉은 똑같은 조개 가운데 하나만 무게가 달라요. 저울을 정한 횟수만 써서 찾아요. */
  const weigh = (L, R, odd, diff) => { const v = a => a.length + (a.includes(odd) ? diff * .5 : 0), d = v(L) - v(R); return d > 0 ? 1 : d < 0 ? -1 : 0; };
  function pearlGame(box, onReward) {
    const KEY = 'game.pearl', P = LS.get(KEY, { open: 0, best: {} }), LV = [[6, 2, false], [9, 2, false], [12, 3, false], [12, 3, true]];
    let lv = Math.min(P.open, LV.length - 1), odd = 0, diff = 1, at = [], log = [], tilt = 0, over = true, ended = null, picking = false, msg = '', chosen = -1;
    function start(i) { lv = i; const [n, , unk] = LV[lv]; odd = rnd(n); diff = unk && Math.random() < .5 ? -1 : 1; at = Array(n).fill(0); log = []; tilt = 0; over = false; ended = null; picking = false; chosen = -1; msg = '조개를 눌러 저울에 올려요(왼쪽 → 오른쪽 → 바닥).'; draw(); }
    const side = k => at.map((v, i) => v === k ? i : -1).filter(i => i >= 0);
    function tap(i) { if (over) return; if (picking) return answer(i); at[i] = (at[i] + 1) % 3; tilt = 0; msg = ''; sfx('tick'); draw(); }
    function scale() { if (over || picking || log.length >= LV[lv][1]) return; const L = side(1), R = side(2); if (!L.length || L.length !== R.length) { msg = '양쪽에 같은 개수를 올려야 견줄 수 있어요.'; sfx('miss'); return draw(); }
      tilt = weigh(L, R, odd, diff); log.push([L, R, tilt]); msg = tilt ? `${tilt > 0 ? '왼쪽' : '오른쪽'}이 더 무거워요!` : '양쪽 무게가 같아요.'; sfx('tick'); if (log.length >= LV[lv][1]) { picking = true; msg += ' 저울을 다 썼어요. 이제 진주 조개를 골라요.'; } draw(); }
    function answer(i) { over = true; chosen = i; picking = false; const n = LV[lv][0];
      if (i === odd) { ended = 'win'; const f = finishRec(KEY, P, lv, LV, log.length); reward(onReward, { game: 'pearl', score: 60 + lv * 60 + (LV[lv][1] - log.length) * 20, coins: f ? 5 : 1 }); sfx('win'); }
      else { ended = 'lose'; reward(onReward, { game: 'pearl', score: 10, coins: 0 }); sfx('miss'); } draw(); }
    const num = a => a.map(i => i + 1).join('·');
    function draw() {
      const [n, max, unk] = LV[lv];
      const shell = i => `<button type="button" data-s="${i}" ${over ? 'disabled' : ''} aria-label="${i + 1}번 조개, ${['바닥', '왼쪽 접시', '오른쪽 접시'][at[i]]}" style="min-width:0;min-height:54px;border-radius:12px;border:2px solid ${over && i === odd ? '#FFD166' : ['#2A4650', '#4FC0E8', '#FF9A6B'][at[i]]};background:${['#17303F', '#1E5A7A', '#7A3A26'][at[i]]};color:#fff;font:800 13px inherit;cursor:pointer;touch-action:manipulation"><div style="font-size:20px;line-height:1.1">${over && i === odd ? '🫧' : '🐚'}</div>${i + 1}${at[i] ? ['', ' 왼', ' 오'][at[i]] : ''}</button>`;
      const pan = (k, x) => { const y = 74 + (k === 1 ? tilt : -tilt) * 16, a = side(k); return `<path d="M${x} ${y} L${x - 44} ${y + 38} L${x + 44} ${y + 38} Z" fill="none" stroke="#8FB6C8" stroke-width="2"/><path d="M${x - 50} ${y + 38} Q${x} ${y + 62} ${x + 50} ${y + 38} Z" fill="${k === 1 ? '#1E5A7A' : '#7A3A26'}"/><text x="${x}" y="${y + 33}" text-anchor="middle" font-size="16" fill="#fff" font-weight="800">🐚 ${a.length}</text>`; };
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">⚖️ 조개 ${n}개 가운데 <b>진주가 든 하나만 ${unk ? '무게가 달라요(더 무거울 수도, 더 가벼울 수도!)' : '조금 더 무거워요'}</b>. 저울을 <b>${max}번</b>까지 쓰고 어느 조개인지 맞혀요. 알겠으면 저울을 다 쓰기 전에 골라도 돼요.</div>
        ${lvButtons(LV, lv, P.open, L => `${L[0]}개${L[2] ? ' ?' : ''}`, bestTxt(P, '번'))}
        ${at.length ? `<svg viewBox="0 0 320 160" role="img" aria-label="저울" style="width:100%;max-width:360px;justify-self:center;background:#0E2236;border-radius:12px"><path d="M160 40 L160 140 M120 144 L200 144" stroke="#C9A24A" stroke-width="8" stroke-linecap="round"/><path d="M80 ${74 + tilt * 16} L160 ${74} L240 ${74 - tilt * 16}" fill="none" stroke="#C9A24A" stroke-width="7" stroke-linejoin="round"/>${pan(1, 80)}${pan(2, 240)}<text x="80" y="22" text-anchor="middle" font-size="13" fill="#8FD8F2">왼쪽</text><text x="240" y="22" text-anchor="middle" font-size="13" fill="#FFB899">오른쪽</text></svg>
        <div style="text-align:center;font-size:14px;font-weight:800;min-height:21px" aria-live="polite">${msg}</div>
        <div style="display:grid;grid-template-columns:repeat(${n > 9 ? 6 : n > 6 ? 5 : 6},minmax(0,1fr));gap:5px">${at.map((_, i) => shell(i)).join('')}</div>
        ${log.length ? `<div style="${CARD};font-size:13px">${log.map(([L, R, t], k) => `<div>${k + 1}번째: ${num(L)} <b>${t > 0 ? '＞' : t < 0 ? '＜' : '＝'}</b> ${num(R)}</div>`).join('')}</div>` : ''}
        ${over ? '' : `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${picking && log.length >= max ? '' : `<button type="button" data-w ${picking ? 'disabled' : ''} style="${BTN};padding:0 16px;background:#2E8DB8;${picking ? 'opacity:.45' : ''}">⚖️ 달기 (남은 ${max - log.length}번)</button><button type="button" data-clear style="${BTN};padding:0 14px;background:#2A4650">모두 내리기</button><button type="button" data-pick aria-pressed="${picking}" style="${BTN};padding:0 14px;background:${picking ? '#E2572B' : '#2A4650'}">${picking ? '고르는 중 — 다시 저울로' : '🫧 이제 고르기'}</button>`}</div>`}` : ''}
        ${ended ? endCard(ended === 'win', ended === 'win' ? '진주 조개를 찾았어요!' : `아쉬워요, 진주는 ${odd + 1}번에 있었어요`, ended === 'win' ? `저울을 ${log.length}번 썼어요.` : '세 무더기로 똑같이 나눠 두 무더기를 먼저 견줘 보세요. 같으면 남은 무더기에 있어요!', ended === 'win' && lv + 1 < LV.length ? '다음 단계' : '한 번 더') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-s]').forEach(b => b.onclick = () => tap(+b.dataset.s));
      const w = box.querySelector('[data-w]'); if (w) w.onclick = scale;
      const c = box.querySelector('[data-clear]'); if (c) c.onclick = () => { at.fill(0); tilt = 0; msg = ''; draw(); };
      const p = box.querySelector('[data-pick]'); if (p) p.onclick = () => { picking = !picking; msg = picking ? '진주가 들었다고 생각하는 조개를 눌러요.' : ''; draw(); };
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; at = []; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv); }
    draw();
    return () => { over = true; };
  }

  HotGames._g30 = { portMake, portDist, portNext, portWon, portRange, beam, mirrorMake, weigh };   // 시험용
  HotGames.LIST.push(
    { id: 'portout', ic: '🚤', name: '막힌 항구에서 배 빼기', desc: '앞을 막은 배를 밀어 빨간 배를 출구로 — 4단계', mount: portGame },
    { id: 'mirror', ic: '🪞', name: '거울 등대', desc: '거울을 돌려 등대 빛을 별 부표와 배까지 — 4단계', mount: mirrorGame },
    { id: 'pearl', ic: '⚖️', name: '진주 조개 찾기', desc: '저울을 몇 번만 써서 무게가 다른 조개 하나 찾기 — 4단계', mount: pearlGame });
})();
