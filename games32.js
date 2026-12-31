/* 🎮 오늘의 새 게임 3종 — 2026-12-31 매일 업데이트(허락 3번 「게임·웹툰·이야기(매일)」, 게임은 매일 2~3개)
 * ① 🐟 물고기 줄 세우기(통째로 뒤집어 정렬하는 논리형) ② ⚓ 배 균형 맞추기(시소 무게 맞추기) ③ 🧶 엉킨 낚싯줄 풀기(선이 겹치지 않게 끌어 옮기기)
 * 장르 규칙만 빌리고 그림·이름은 모두 이 앱 것(글자 그림·SVG). HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴.
 * 끝나면 onReward({ game, score, coins }). 기록은 이 기기 localStorage(game.fishflip / game.trim / game.untangle)에만. 결제·광고 없음.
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
  const minTxt = P => Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v ? '+' + v : '최소!']));

  /* ① 🐟 물고기 줄 세우기 — 누른 물고기부터 맨 위까지 통째로 뒤집어요. 위는 작게, 아래는 크게.
   *    다 된 모양에서 거꾸로 모든 순서를 살펴(BFS) 가장 적은 횟수를 세고 문제를 내요. */
  const flip = (a, k) => a.slice(0, k + 1).reverse().concat(a.slice(k + 1));
  const flipMemo = {};
  function flipDist(n) { if (flipMemo[n]) return flipMemo[n]; const s = [...Array(n).keys()], d = new Map([[s.join(), 0]]), q = [s];
    for (let i = 0; i < q.length; i++) { const v = d.get(q[i].join()); for (let k = 1; k < n; k++) { const b = flip(q[i], k), y = b.join(); if (!d.has(y)) { d.set(y, v + 1); q.push(b); } } } return flipMemo[n] = d; }
  function flipMake(n, lo) { const d = flipDist(n); for (;;) { const a = shuffle([...Array(n).keys()]), m = d.get(a.join()); if (m >= lo) return { n, a, min: m }; } }
  function flipGame(box, onReward) {
    const KEY = 'game.fishflip', P = LS.get(KEY, { open: 0, best: {} }), LV = [[4, 3], [5, 4], [6, 5], [7, 6]], COL = ['#4FC0E8', '#3B9A66', '#B98A1E', '#C95C8E', '#8A5CC9', '#C0563B', '#4E7480'];
    let lv = Math.min(P.open, LV.length - 1), Q = null, a = [], hist = [], used = 0, hint = 0, over = true, ended = false, msg = '';
    function start(i) { lv = i; Q = flipMake(...LV[lv]); a = Q.a.slice(); hist = []; used = 0; hint = 0; over = false; ended = false; msg = '뒤집을 묶음의 맨 아래 물고기를 눌러요.'; draw(); }
    function tap(k) { if (over) return; if (!k) { msg = '맨 위 한 마리만 뒤집으면 그대로예요. 더 아래를 눌러요.'; return draw(); }
      hist.push(a); a = flip(a, k); used++; msg = `위에서 ${k + 1}마리를 통째로 뒤집었어요.`; sfx('tick');
      if (a.every((v, i) => v === i)) { over = true; ended = true; const f = finishRec(KEY, P, lv, LV, used - Q.min + hint * 5); reward(onReward, { game: 'fishflip', score: Math.max(30, 80 + lv * 60 - (used - Q.min) * 5 - hint * 20), coins: f ? 5 : 1 }); sfx('win'); } draw(); }
    function help() { if (over) return; const D = flipDist(Q.n), v = D.get(a.join()); for (let k = 1; k < Q.n; k++) if (D.get(flip(a, k).join()) === v - 1) { hint++; tap(k); if (!over) { msg = `도움: 위에서 ${k + 1}마리를 뒤집었어요. 앞으로 ${v - 1}번 남았어요.`; draw(); } return; } }
    function draw() {
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🐟 물고기를 누르면 <b>그 물고기부터 맨 위까지 통째로</b> 뒤집혀요. 위에는 작은 물고기, 아래로 갈수록 큰 물고기가 오게 줄을 세워요.</div>
        ${lvButtons(LV, lv, P.open, L => `${L[0]}마리`, minTxt(P))}
        ${Q ? `<div style="text-align:center;font-weight:800">뒤집은 횟수 ${used} · 가장 적은 횟수 ${Q.min}</div>
        <div style="display:grid;gap:5px;justify-items:center">${a.map((v, i) => { const w = 34 + (v + 1) / Q.n * 62; return `<button type="button" data-k="${i}" ${over ? 'disabled' : ''} aria-label="위에서 ${i + 1}번째, 크기 ${v + 1} 물고기" style="${BTN};min-height:44px;width:${w}%;background:${COL[v]};display:flex;align-items:center;justify-content:space-between;padding:0 12px;border-radius:22px"><span style="font-size:${17 + v * 2}px;line-height:1">🐟</span><span>크기 ${v + 1}</span></button>`; }).join('')}</div>
        <div style="text-align:center;font-size:13px;min-height:20px" aria-live="polite">${msg}</div>
        ${over ? '' : `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap"><button type="button" data-undo ${hist.length ? '' : 'disabled'} style="${BTN};padding:0 14px;background:#2A4650;${hist.length ? '' : 'opacity:.45'}">↺ 한 번 뒤로</button><button type="button" data-help style="${BTN};padding:0 14px;background:#2A4650">💡 도움(점수 -20)</button></div>`}` : ''}
        ${ended ? endCard(true, '줄을 딱 맞췄어요!', `${used}번 뒤집었어요(가장 적은 횟수 ${Q.min}번)${hint ? ` · 도움 ${hint}번` : ''}. 진짜 물고기는 크기를 재고, 작은 것은 바로 놓아줘요.`, lv + 1 < LV.length ? '다음 단계' : '새 문제') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      const on = (q, f) => { const b = box.querySelector(q); if (b) b.onclick = f; };
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => tap(+b.dataset.k));
      on('[data-help]', help); on('[data-undo]', () => { if (hist.length) { a = hist.pop(); used++; msg = '뒤로 돌린 것도 1번으로 세요.'; draw(); } });
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = false; Q = null; draw(); } });
      on('[data-go]', () => start(ended && lv + 1 < LV.length ? lv + 1 : lv)); }
    draw();
    return () => { over = true; };
  }

  /* ② ⚓ 배 균형 맞추기 — 짐 무게 × 가운데에서 떨어진 칸 수가 왼쪽·오른쪽 똑같게(시소 원리). 풀 수 있는 문제만 내요. */
  const trimSpots = half => [...Array(half * 2).keys()].map(i => i < half ? i - half : i - half + 1);   // -3 -2 -1 1 2 3
  function trimSolve(ws, sp) { // 답 하나(짐마다 자리 번호)와 답의 수
    let n = 0, one = null; const used = Array(sp.length).fill(false), cur = [];
    (function go(i, m) { if (i === ws.length) { if (!m) { n++; if (!one) one = cur.slice(); } return; } for (let k = 0; k < sp.length; k++) if (!used[k]) { used[k] = true; cur[i] = k; go(i + 1, m + ws[i] * sp[k]); used[k] = false; } })(0, 0);
    return { n, one }; }
  function trimMake(c, half, max) { const sp = trimSpots(half); for (;;) { const ws = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, c), r = trimSolve(ws, sp); if (r.n && r.n <= max) return { ws, sp, sol: r.one, n: r.n }; } }
  function trimGame(box, onReward) {
    const KEY = 'game.trim', P = LS.get(KEY, { open: 0, best: {} }), LV = [[3, 2, 6, '짐 3'], [4, 3, 16, '짐 4'], [5, 3, 20, '짐 5'], [6, 3, 20, '짐 6']];
    let lv = Math.min(P.open, LV.length - 1), Q = null, at = [], sel = -1, used = 0, hint = 0, over = true, ended = false, msg = '';
    const force = s => at.reduce((t, k, i) => t + (k >= 0 && Math.sign(Q.sp[k]) === s ? Q.ws[i] * Math.abs(Q.sp[k]) : 0), 0);
    function start(i) { lv = i; Q = trimMake(...LV[lv].slice(0, 3)); at = Q.ws.map(() => -1); sel = -1; used = 0; hint = 0; over = false; ended = false; msg = '짐을 누르고, 배 위의 빈칸을 눌러요.'; draw(); }
    function check() { if (at.some(k => k < 0)) return; const d = force(-1) - force(1);
      if (d) { msg = `${d > 0 ? '왼쪽' : '오른쪽'}으로 기울었어요. 자리를 바꿔 봐요.`; return; }
      over = true; ended = true; const f = finishRec(KEY, P, lv, LV, used - Q.ws.length + hint * 5); reward(onReward, { game: 'trim', score: Math.max(30, 80 + lv * 60 - Math.min(40, (used - Q.ws.length) * 3) - hint * 20), coins: f ? 5 : 1 }); sfx('win'); }
    function crate(i) { if (over) return; sel = sel === i ? -1 : i; msg = sel < 0 ? '' : `${Q.ws[i]}kg 짐을 어디에 놓을까요?`; draw(); }
    function spot(k) { if (over) return; const i = at.indexOf(k); if (sel < 0) { if (i >= 0) { at[i] = -1; msg = `${Q.ws[i]}kg 짐을 내렸어요.`; } else msg = '먼저 짐을 골라요.'; return draw(); }
      if (i >= 0 && i !== sel) at[i] = at[sel]; at[sel] = k; sel = -1; used++; msg = '시소처럼, 멀리 놓을수록 더 세게 기울어요.'; sfx('tick'); check(); draw(); }
    function help() { if (over) return; const i = at.findIndex((k, j) => k !== Q.sol[j]); if (i < 0) return; hint++; const j = at.indexOf(Q.sol[i]); if (j >= 0) at[j] = -1; at[i] = Q.sol[i]; used++; sel = -1; msg = `도움: ${Q.ws[i]}kg 짐의 자리를 맞췄어요.`; check(); draw(); }
    function draw() {
      let L = 0, R = 0; if (Q) { L = force(-1); R = force(1); } const tilt = Math.max(-9, Math.min(9, (R - L) * .7));
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">⚓ 짐을 모두 싣고 배가 <b>기울지 않게</b> 해요. 기우는 힘은 <b>무게 × 가운데에서 떨어진 칸 수</b>예요. 왼쪽과 오른쪽 힘을 똑같이 만들어요.</div>
        ${lvButtons(LV, lv, P.open, L => L[3], minTxt(P))}
        ${Q ? `<div style="text-align:center;font-weight:800">⬅ 왼쪽 힘 ${L} · 오른쪽 힘 ${R} ➡</div>
        <div style="background:linear-gradient(#0E2236 62%,#1F6C8A 62%);border-radius:12px;padding:26px 8px 22px;overflow:hidden"><div data-boat style="transform:rotate(${tilt}deg);transition:transform .3s;display:grid;gap:0">
          <div style="display:grid;grid-template-columns:repeat(${Q.sp.length},minmax(0,1fr));gap:4px">${Q.sp.map((d, k) => { const i = at.indexOf(k); return `<button type="button" data-spot="${k}" ${over ? 'disabled' : ''} aria-label="${d < 0 ? '왼쪽' : '오른쪽'} ${Math.abs(d)}칸, ${i < 0 ? '빈칸' : Q.ws[i] + '킬로그램'}" style="min-width:0;min-height:58px;border-radius:8px;border:2px ${i < 0 ? 'dashed #8FB6C8' : 'solid #FFD166'};background:${i < 0 ? 'transparent' : '#7A4A1E'};color:#fff;font:800 14px inherit;cursor:pointer;padding:0;touch-action:manipulation;${d === 1 ? 'margin-left:4px' : ''}">${i < 0 ? '' : `📦<br>${Q.ws[i]}kg`}</button>`; }).join('')}</div>
          <div style="display:grid;grid-template-columns:repeat(${Q.sp.length},minmax(0,1fr));gap:4px;background:#C0563B;color:#fff;border-radius:4px 4px 40px 40px;text-align:center;font:800 13px inherit;padding:6px 0 12px;margin-top:3px">${Q.sp.map(d => `<span>×${Math.abs(d)}</span>`).join('')}</div></div></div>
        <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;min-height:50px">${Q.ws.map((w, i) => at[i] >= 0 ? '' : `<button type="button" data-w="${i}" aria-pressed="${sel === i}" style="${BTN};min-width:64px;background:#7A4A1E;border:3px solid ${sel === i ? '#FFD166' : 'transparent'}">📦 ${w}kg</button>`).join('')}</div>
        <div style="text-align:center;font-size:13px;min-height:20px" aria-live="polite">${msg}</div>
        ${over ? '' : `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap"><button type="button" data-clear style="${BTN};padding:0 14px;background:#2A4650">모두 내리기</button><button type="button" data-help style="${BTN};padding:0 14px;background:#2A4650">💡 도움(점수 -20)</button></div>`}` : ''}
        ${ended ? endCard(true, '배가 반듯해졌어요!', `양쪽 힘이 ${force(1)}로 똑같아요${hint ? ` · 도움 ${hint}번` : ''}. 진짜 배에서도 한쪽에 몰려 서지 말고 선장님이 정해 준 자리에 앉아요.`, lv + 1 < LV.length ? '다음 단계' : '새 문제') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      const all = (q, f) => box.querySelectorAll(q).forEach(b => b.onclick = () => f(b));
      all('[data-w]', b => crate(+b.dataset.w)); all('[data-spot]', b => spot(+b.dataset.spot)); all('[data-help]', help);
      all('[data-clear]', () => { at.fill(-1); sel = -1; msg = '짐을 모두 내렸어요.'; draw(); });
      all('[data-lv]', b => { if (over) { lv = +b.dataset.lv; ended = false; Q = null; draw(); } }); all('[data-go]', () => start(ended && lv + 1 < LV.length ? lv + 1 : lv)); }
    draw();
    return () => { over = true; };
  }

  /* ③ 🧶 엉킨 낚싯줄 풀기 — 매듭을 끌어 줄끼리 겹치지 않게(평면 그래프 풀기). 겹치지 않는 그림을 먼저 만든 뒤 섞으므로 언제나 풀 수 있어요. */
  const W = 360, GAP = 7;
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const hitLine = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  function nearLine(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
  function tangles(pt, ed) { // 겹친 줄 번호 모음: 서로 가로지르거나, 다른 매듭 위를 지나는 줄
    const bad = new Set(); ed.forEach((e, i) => { for (let j = i + 1; j < ed.length; j++) { const f = ed[j]; if (e.includes(f[0]) || e.includes(f[1])) continue; if (hitLine(pt[e[0]], pt[e[1]], pt[f[0]], pt[f[1]])) { bad.add(i); bad.add(j); } }
      pt.forEach((p, k) => { if (!e.includes(k) && nearLine(p, pt[e[0]], pt[e[1]]) < GAP) bad.add(i); }); }); return bad; }
  function tangleMake(n, m, lo) {
    for (;;) { const sol = []; for (let t = 0; t < 4000 && sol.length < n; t++) { const p = [30 + rnd(W - 60), 30 + rnd(W - 60)]; if (sol.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 58)) sol.push(p); } if (sol.length < n) continue;
      const all = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) all.push([i, j]); all.sort((a, b) => Math.hypot(sol[a[0]][0] - sol[a[1]][0], sol[a[0]][1] - sol[a[1]][1]) - Math.hypot(sol[b[0]][0] - sol[b[1]][0], sol[b[0]][1] - sol[b[1]][1]));
      let ed = []; all.forEach(e => { if (!tangles(sol, ed.concat([e])).size) ed.push(e); });
      const deg = (E, k) => E.filter(e => e.includes(k)).length; for (const e of shuffle(ed)) { if (ed.length <= m) break; if (deg(ed, e[0]) > 2 && deg(ed, e[1]) > 2) ed = ed.filter(x => x !== e); }
      if (sol.some((_, k) => deg(ed, k) < 2)) continue;
      for (let t = 0; t < 60; t++) { const o = shuffle([...Array(n).keys()]), pt = o.map(k => { const a = k / n * Math.PI * 2; return [W / 2 + Math.cos(a) * 145, W / 2 + Math.sin(a) * 145]; }); if (tangles(pt, ed).size >= lo) return { n, ed, pt, sol }; } } }
  function tangleGame(box, onReward) {
    const KEY = 'game.untangle', P = LS.get(KEY, { open: 0, best: {} }), LV = [[6, 8, 4], [8, 12, 6], [10, 16, 8], [13, 21, 10]];
    let lv = Math.min(P.open, LV.length - 1), Q = null, pt = [], moves = 0, hint = 0, t0 = 0, sec = 0, over = true, ended = false, drag = -1, last = '';
    function start(i) { lv = i; Q = tangleMake(...LV[lv]); pt = Q.pt.map(p => p.slice()); moves = 0; hint = 0; t0 = Date.now(); over = false; ended = false; drag = -1; draw(); }
    const clamp = v => Math.max(16, Math.min(W - 16, v));
    function done() { if (over || tangles(pt, Q.ed).size) return; over = true; ended = true; sec = Math.round((Date.now() - t0) / 1000); const f = finishRec(KEY, P, lv, LV, sec + hint * 30); reward(onReward, { game: 'untangle', score: Math.max(30, 90 + lv * 60 - hint * 20 - Math.min(40, sec / 15 | 0)), coins: f ? 5 : 1 }); sfx('win'); draw(); }
    function paint() { const bad = tangles(pt, Q.ed); Q.ed.forEach((e, i) => { const l = box.querySelector(`[data-e="${i}"]`), a = pt[e[0]], b = pt[e[1]]; l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]); l.setAttribute('stroke', bad.has(i) ? '#FF7A6B' : '#8FE3B8'); l.setAttribute('stroke-dasharray', bad.has(i) ? '7 5' : ''); });
      pt.forEach((p, k) => box.querySelector(`[data-n="${k}"]`).setAttribute('transform', `translate(${p[0]} ${p[1]})`)); const s = `엉킨 줄 ${bad.size}개 · 옮긴 횟수 ${moves}`; if (s !== last) box.querySelector('[data-st]').textContent = last = s; }
    function help() { if (over) return; hint++; const c = pt.map((p, k) => [Math.hypot(p[0] - Q.sol[k][0], p[1] - Q.sol[k][1]), k]).sort((a, b) => b[0] - a[0])[0][1]; pt[c] = Q.sol[c].slice(); moves++; paint(); done(); }
    function draw() { last = '';
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🧶 매듭(🟡)을 끌어 옮겨 <b>줄이 서로 겹치지 않게</b> 풀어요. 겹친 줄은 빨간 점선, 풀린 줄은 초록이에요. (키보드: Tab으로 고르고 방향키로 옮기기)</div>
        ${lvButtons(LV, lv, P.open, L => `매듭 ${L[0]}`, bestTxt(P, '초'))}
        ${Q ? `<div data-st style="text-align:center;font-weight:800" aria-live="polite"></div>
        <svg viewBox="0 0 ${W} ${W}" role="group" aria-label="엉킨 낚싯줄" style="width:100%;max-width:440px;justify-self:center;background:#0E2236;border-radius:12px;touch-action:none;user-select:none;-webkit-user-select:none">${Q.ed.map((_, i) => `<line data-e="${i}" stroke-width="3" stroke-linecap="round"/>`).join('')}
          ${pt.map((_, k) => `<g data-n="${k}" ${over ? '' : 'tabindex="0" role="button"'} aria-label="매듭 ${k + 1}" style="cursor:grab"><circle r="22" fill="transparent"/><circle r="11" fill="#F5C46B" stroke="#7A4A1E" stroke-width="3"/></g>`).join('')}</svg>
        ${over ? '' : `<div style="display:flex;justify-content:center"><button type="button" data-help style="${BTN};padding:0 14px;background:#2A4650">💡 매듭 하나 옮겨 주기(점수 -20)</button></div>`}` : ''}
        ${ended ? endCard(true, '줄이 술술 풀렸어요!', `${sec}초 · ${moves}번 옮겼어요${hint ? ` · 도움 ${hint}번` : ''}. 옆 사람과 줄이 엉키면 당기지 말고 선장님께 알려요. 자른 줄은 꼭 되가져가기!`, lv + 1 < LV.length ? '다음 단계' : '새 줄') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      if (Q) { paint(); const svg = box.querySelector('svg'), pos = e => { const r = svg.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width * W), clamp((e.clientY - r.top) / r.height * W)]; };
        if (!over) { box.querySelectorAll('[data-n]').forEach(g => { const k = +g.dataset.n; g.onpointerdown = e => { e.preventDefault(); drag = k; try { svg.setPointerCapture(e.pointerId); } catch (x) {} };
            g.onkeydown = e => { const d = { ArrowRight: [12, 0], ArrowLeft: [-12, 0], ArrowDown: [0, 12], ArrowUp: [0, -12] }[e.key]; if (!d || over) return; e.preventDefault(); pt[k] = [clamp(pt[k][0] + d[0]), clamp(pt[k][1] + d[1])]; paint(); }; g.onkeyup = e => { if (/^Arrow/.test(e.key) && !over) { moves++; paint(); done(); } }; });
          svg.onpointermove = e => { if (drag < 0 || over) return; pt[drag] = pos(e); paint(); };
          svg.onpointerup = svg.onpointercancel = () => { if (drag < 0 || over) return; drag = -1; moves++; sfx('tick'); paint(); done(); }; } }
      const h = box.querySelector('[data-help]'); if (h) h.onclick = help;
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = false; Q = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended && lv + 1 < LV.length ? lv + 1 : lv); }
    draw();
    return () => { over = true; };
  }

  HotGames._g32 = { flip, flipDist, flipMake, trimMake, trimSolve, trimSpots, tangleMake, tangles };   // 시험용
  HotGames.LIST.push(
    { id: 'fishflip', ic: '🐟', name: '물고기 줄 세우기', desc: '통째로 뒤집어 작은 것부터 큰 것까지 줄 세우기 — 4단계', mount: flipGame },
    { id: 'trim', ic: '⚓', name: '배 균형 맞추기', desc: '짐 무게와 자리를 맞춰 배가 기울지 않게 — 4단계', mount: trimGame },
    { id: 'untangle', ic: '🧶', name: '엉킨 낚싯줄 풀기', desc: '매듭을 끌어 줄이 겹치지 않게 풀기 — 4단계', mount: tangleGame });
})();
