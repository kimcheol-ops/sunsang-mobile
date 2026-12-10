/* 🎮 하루 게임 3종 — 허락 3번(게임 매일 2~3개, 사용자 요청 2026-12-10) (PC · 휴대폰 앱 · 조황 수첩 공용, games18.js 뒤에 로드)
 * ① 🐦 갈매기 쫓기(두더지 잡기형) ② 🧩 바다 그림 조각 맞추기(3×3 슬라이드) ③ 🚰 물길 잇기(관 돌리기 퍼즐 5단계)
 * HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴. 끝나면 onReward({ game, score, coins })
 * 기록은 이 기기 localStorage(game.gull / game.slide / game.pipe)에만. 결제·광고 없음, 실제 업체·제품 이름 없음. 그림은 글자 그림만.
 */
(function () {
  'use strict';
  if (!window.HotGames) return;
  const sfx = k => window.GameHub && GameHub.sfx && GameHub.sfx(k);
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const BTN = 'min-height:46px;border:0;border-radius:12px;font:700 15px inherit;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;color:#fff';
  const CARD = 'padding:10px 12px;border-radius:12px;background:var(--sea-soft,#1F3A50);line-height:1.55';
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const reward = (cb, r) => { if (cb) try { cb(r); } catch (e) {} };

  /* ① 🐦 갈매기 쫓기 — 미끼통을 노리는 갈매기(🐦)만 눌러요. 물고기 친구(🐟)는 누르면 안 돼요. 30초 */
  function gullGame(box, onReward) {
    const P = LS.get('game.gull', { best: 0 }), DUR = 30000, N = 9;
    let over = true, t0 = 0, iv = 0, score = 0, miss = 0, holes = Array(N).fill(null), nextPop = 0, msg = '';
    const now = () => performance.now() - t0;
    function start() { over = false; score = 0; miss = 0; holes = Array(N).fill(null); nextPop = 400; msg = '갈매기(🐦)를 눌러 미끼를 지켜요!'; t0 = performance.now(); draw(); clearInterval(iv); iv = setInterval(tick, 50); }
    function tick() {
      if (over) return; const t = now();
      holes = holes.map(h => h && t > h.until ? (h.kind === 'gull' && !h.hit ? (miss++, null) : null) : h);
      if (t >= nextPop) { const free = holes.map((h, i) => h ? -1 : i).filter(i => i >= 0);
        if (free.length) { const i = free[Math.random() * free.length | 0], speed = Math.max(550, 1100 - t / 40); holes[i] = { kind: Math.random() < .22 ? 'fish' : 'gull', until: t + speed }; }
        nextPop = t + Math.max(350, 800 - t / 60); }
      if (t >= DUR) return finish();
      paint(); }
    function hit(i) { if (over) return; const h = holes[i]; if (!h) return;
      if (h.kind === 'gull') { score += 10; h.hit = true; holes[i] = null; msg = '휙! 갈매기를 쫓았어요.'; sfx('tick'); }
      else { score = Math.max(0, score - 15); holes[i] = null; msg = '앗, 물고기 친구예요! 갈매기만 눌러요.'; sfx('lose'); }
      paint(); }
    function finish() { over = true; clearInterval(iv); const first = score > P.best; P.best = Math.max(P.best, score); LS.set('game.gull', P);
      reward(onReward, { game: 'gull', score, coins: score >= 150 ? (first ? 6 : 2) : score >= 80 ? 1 : 0 }); sfx(score >= 150 ? 'win' : 'tick'); draw(true); }
    function paint() {
      const t = over ? DUR : now();
      const h = box.querySelector('[data-hud]'); if (h) h.innerHTML = `<span>⏱ ${Math.max(0, Math.ceil((DUR - t) / 1000))}초</span><span>점수 ${score}</span><span>놓친 갈매기 ${miss}</span><span class="muted">최고 ${P.best}</span>`;
      box.querySelectorAll('[data-hole]').forEach(b => { const x = holes[+b.dataset.hole]; b.textContent = x ? (x.kind === 'gull' ? '🐦' : '🐟') : '🪣'; b.dataset.kind = x ? x.kind : ''; b.style.background = x ? (x.kind === 'gull' ? '#3A4652' : '#1D5A6E') : '#12415A'; });
      const s = box.querySelector('[data-say]'); if (s) s.textContent = msg; }
    function draw(ended) {
      box.innerHTML = `<div data-gull style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🐦 <b>갈매기 쫓기</b> — 미끼통을 노리는 <b>갈매기(🐦)</b>만 눌러 쫓아요. <b>물고기 친구(🐟)</b>를 누르면 점수가 깎여요. 30초, 150점이면 성공!</div>
        <div data-hud style="display:flex;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px"></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${holes.map((_, i) => `<button type="button" data-hole="${i}" aria-label="미끼통 ${i + 1}" style="${BTN};height:84px;font-size:38px;background:#12415A">🪣</button>`).join('')}</div>
        <div style="text-align:center;font-weight:700;min-height:22px" data-say></div>
        ${over ? `<div style="${CARD};text-align:center">${ended ? `<b style="font-size:18px">${score >= 150 ? '🎉 미끼를 지켰어요!' : '갈매기가 미끼를 조금 가져갔어요'} — ${score}점</b><div style="font-size:13px">진짜 바다에서도 미끼통·쓰레기 봉투는 꼭 닫아 두면 갈매기가 덜 몰려요.</div>` : '<b>시작을 누르면 갈매기가 날아와요.</b>'}
          <div style="margin-top:6px"><button type="button" data-go style="${BTN};background:#E2572B;padding:0 20px">${ended ? '↻ 다시 하기' : '▶ 시작'}</button></div></div>` : ''}</div>`;
      box.querySelectorAll('[data-hole]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); hit(+b.dataset.hole); }));
      const go = box.querySelector('[data-go]'); if (go) go.onclick = start;
      paint(); }
    draw();
    return () => { over = true; clearInterval(iv); };
  }

  /* ② 🧩 바다 그림 조각 맞추기 — 3×3, 빈칸 옆 조각을 눌러 밀어요. 화살표 키도 돼요 */
  const PIECES = ['🌅', '☁️', '🕊️', '🚤', '🌊', '⚓', '🐟', '🦀', ''];
  function slideGame(box, onReward) {
    const P = LS.get('game.slide', { best: 0, wins: 0 });
    let tiles, moves, over = true;
    const solved = () => tiles.every((v, i) => v === i);
    function start() { tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8]; let blank = 8;
      for (let k = 0; k < 160; k++) { const nb = neighbors(blank); const j = nb[Math.random() * nb.length | 0]; [tiles[blank], tiles[j]] = [tiles[j], tiles[blank]]; blank = j; }
      if (solved()) return start(); moves = 0; over = false; draw(); }
    function neighbors(i) { const r = i / 3 | 0, c = i % 3, out = []; if (r > 0) out.push(i - 3); if (r < 2) out.push(i + 3); if (c > 0) out.push(i - 1); if (c < 2) out.push(i + 1); return out; }
    function move(i) { if (over) return; const blank = tiles.indexOf(8); if (!neighbors(blank).includes(i)) return; [tiles[blank], tiles[i]] = [tiles[i], tiles[blank]]; moves++; sfx('tick');
      if (solved()) { over = true; const first = !P.wins; P.wins++; P.best = P.best ? Math.min(P.best, moves) : moves; LS.set('game.slide', P);
        reward(onReward, { game: 'slide', score: Math.max(10, 400 - moves * 3), coins: first ? 6 : (moves <= 60 ? 2 : 1) }); sfx('win'); }
      draw(); }
    const kd = e => { if (!box.isConnected || !box.querySelector('[data-slide]')) { removeEventListener('keydown', kd); return; }
      const b = tiles ? tiles.indexOf(8) : -1, m = { ArrowUp: b + 3, ArrowDown: b - 3, ArrowLeft: b + 1, ArrowRight: b - 1 }[e.key];
      if (m != null && b >= 0) { e.preventDefault(); if (m >= 0 && m < 9 && (Math.abs((m % 3) - (b % 3)) + Math.abs((m / 3 | 0) - (b / 3 | 0)) === 1)) move(m); } };
    addEventListener('keydown', kd);
    function draw() {
      box.innerHTML = `<div data-slide style="display:grid;gap:8px;max-width:360px;margin:0 auto">
        <div style="${CARD};font-size:14px">🧩 <b>바다 그림 조각 맞추기</b> — 빈칸 옆 조각을 눌러 밀어서, 하늘(맨 위) → 바다 위 배 → 바닷속 친구 순서로 맞춰요. 화살표 키도 돼요.</div>
        <div style="display:flex;gap:10px;font-weight:700;font-size:14px"><span>움직임 ${tiles ? moves : 0}</span><span class="muted">최고 ${P.best || '—'}번 · 성공 ${P.wins}번</span></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${(tiles || [0, 1, 2, 3, 4, 5, 6, 7, 8]).map((v, i) => `<button type="button" data-t="${i}" data-v="${v}" aria-label="${v === 8 ? '빈칸' : (v + 1) + '번 조각'}" style="${BTN};height:88px;font-size:40px;background:${v === 8 ? 'transparent;border:2px dashed #3A6A80' : ['#4A6FA5', '#4A6FA5', '#4A6FA5', '#1F6C80', '#1F6C80', '#1F6C80', '#12415A', '#12415A', '#12415A'][v]};position:relative">${PIECES[v]}${v === 8 ? '' : `<span style="position:absolute;left:6px;top:4px;font-size:11px;opacity:.7">${v + 1}</span>`}</button>`).join('')}</div>
        ${over ? `<div style="${CARD};text-align:center">${tiles ? `<b style="font-size:18px">🎉 바다 그림 완성! ${moves}번 움직였어요</b>` : '<b>시작을 누르면 조각이 섞여요.</b>'}
          <div style="margin-top:6px"><button type="button" data-go style="${BTN};background:#E2572B;padding:0 20px">${tiles ? '↻ 다시 섞기' : '▶ 시작'}</button></div></div>` : ''}</div>`;
      box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => move(+b.dataset.t));
      const go = box.querySelector('[data-go]'); if (go) go.onclick = start; }
    draw();
    return () => { over = true; removeEventListener('keydown', kd); };
  }

  /* ③ 🚰 물길 잇기 — 관 조각을 눌러 돌려서 왼쪽 바닷물(🌊)이 오른쪽 살림통(🪣)까지 흐르게. 5단계 */
  // 방향 비트: 1=위 2=오른쪽 4=아래 8=왼쪽. 길(칸 목록)로 정답을 만들고, 나머지 칸은 장식 관.
  const PIPE_LEVELS = [
    { n: 4, path: [[1, 0], [1, 1], [1, 2], [2, 2], [2, 3]] },
    { n: 4, path: [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3]] },
    { n: 4, path: [[3, 0], [2, 0], [2, 1], [1, 1], [0, 1], [0, 2], [1, 2], [1, 3]] },
    { n: 5, path: [[2, 0], [1, 0], [1, 1], [1, 2], [2, 2], [3, 2], [3, 3], [2, 3], [2, 4]] },
    { n: 5, path: [[4, 0], [3, 0], [3, 1], [2, 1], [1, 1], [1, 2], [1, 3], [2, 3], [3, 3], [3, 4], [2, 4]] },
  ];
  const rot = (m, k) => { let o = 0; for (let d = 0; d < 4; d++) if (m & (1 << d)) o |= 1 << ((d + k) % 4); return o; };
  const DR = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  function pipeBuild(L) {
    const n = L.n, base = Array(n * n).fill(0), onPath = new Set();
    L.path.forEach(([r, c], i) => { onPath.add(r * n + c); let m = 0;
      const link = (a, b) => { for (let d = 0; d < 4; d++) if (a[0] + DR[d][0] === b[0] && a[1] + DR[d][1] === b[1]) return d; return -1; };
      if (i === 0) m |= 8; else m |= 1 << link([r, c], L.path[i - 1]);
      if (i === L.path.length - 1) m |= 2; else m |= 1 << link([r, c], L.path[i + 1]);
      base[r * n + c] = m; });
    for (let k = 0; k < n * n; k++) if (!onPath.has(k)) base[k] = Math.random() < .5 ? 5 : 3;
    return { n, base, start: L.path[0][0], end: L.path[L.path.length - 1][0] };
  }
  function pipeFlow(g, rots) {   // 물이 닿는 칸들, 살림통까지 닿았는지
    const n = g.n, cur = k => rot(g.base[k], rots[k]), wet = new Set(); const q = [];
    const s = g.start * n; if (cur(s) & 8) { wet.add(s); q.push(s); }
    while (q.length) { const k = q.shift(), r = k / n | 0, c = k % n, m = cur(k);
      for (let d = 0; d < 4; d++) { if (!(m & (1 << d))) continue; const rr = r + DR[d][0], cc = c + DR[d][1]; if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
        const kk = rr * n + cc; if (wet.has(kk)) continue; if (cur(kk) & (1 << ((d + 2) % 4))) { wet.add(kk); q.push(kk); } } }
    const e = g.end * n + n - 1; return { wet, done: wet.has(e) && !!(cur(e) & 2) };
  }
  function pipeGame(box, onReward) {
    const P = LS.get('game.pipe', { open: 0, best: {} });
    let lv = Math.min(P.open, PIPE_LEVELS.length - 1), g, rots, taps, over = false;
    function start(i) { lv = i; g = pipeBuild(PIPE_LEVELS[lv]); rots = g.base.map(() => Math.random() * 4 | 0);
      if (pipeFlow(g, rots).done) rots[g.start * g.n] = (rots[g.start * g.n] + 1) % 4; taps = 0; over = false; draw(); }
    function turn(k) { if (over) return; rots[k] = (rots[k] + 1) % 4; taps++; sfx('tick');
      if (pipeFlow(g, rots).done) { over = true; const first = !P.best[lv]; P.best[lv] = P.best[lv] ? Math.min(P.best[lv], taps) : taps; P.open = Math.max(P.open, Math.min(PIPE_LEVELS.length - 1, lv + 1)); LS.set('game.pipe', P);
        reward(onReward, { game: 'pipe', score: Math.max(10, 200 + lv * 100 - taps * 2), coins: first ? 5 : 1 }); sfx('win'); }
      draw(); }
    function tileSvg(m, wet) { const col = wet ? '#4FB8E8' : '#8A9AA8', seg = d => { const [x, y] = [[24, 4], [44, 24], [24, 44], [4, 24]][d]; return `<line x1="24" y1="24" x2="${x}" y2="${y}" stroke="${col}" stroke-width="9" stroke-linecap="round"/>`; };
      return `<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">${[0, 1, 2, 3].filter(d => m & (1 << d)).map(seg).join('')}<circle cx="24" cy="24" r="6" fill="${col}"/></svg>`; }
    function draw() {
      const f = pipeFlow(g, rots), n = g.n;
      box.innerHTML = `<div data-pipe style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🚰 <b>물길 잇기</b> — 관 조각을 눌러 돌려서 <b>왼쪽 바닷물(🌊)</b>이 <b>오른쪽 살림통(🪣)</b>까지 흐르게 이어요. 물이 닿은 관은 파랗게 바뀌어요. 잡은 물고기는 시원한 바닷물에서 살려 둬요!</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${PIPE_LEVELS.map((_, i) => `<button type="button" data-lv="${i}" ${i > P.open ? 'disabled' : ''} style="${BTN};min-width:48px;min-height:38px;background:${i === lv ? '#E2572B' : '#2A4650'};${i > P.open ? 'opacity:.45' : ''}">${i + 1}${P.best[i] ? '✓' : ''}</button>`).join('')}</div>
        <div style="font-weight:700;font-size:14px">${lv + 1}단계 · 돌린 횟수 ${taps}${P.best[lv] ? ` · 내 최고 ${P.best[lv]}번` : ''}</div>
        <div style="display:grid;grid-template-columns:28px repeat(${n},minmax(0,1fr)) 28px;gap:3px;align-items:center">${Array.from({ length: n }, (_, r) => `<span style="font-size:20px;text-align:center">${r === g.start ? '🌊' : ''}</span>${Array.from({ length: n }, (_, c) => { const k = r * n + c; return `<button type="button" data-k="${k}" aria-label="관 ${r + 1}줄 ${c + 1}칸 돌리기" style="aspect-ratio:1;border:0;border-radius:6px;background:#12415A;padding:2px;cursor:pointer;touch-action:manipulation">${tileSvg(rot(g.base[k], rots[k]), f.wet.has(k))}</button>`; }).join('')}<span style="font-size:20px;text-align:center">${r === g.end ? '🪣' : ''}</span>`).join('')}</div>
        ${over ? `<div style="${CARD};text-align:center"><b style="font-size:18px">🎉 ${lv + 1}단계 물길 완성! ${taps}번 돌렸어요</b>${lv + 1 < PIPE_LEVELS.length ? `<div style="margin-top:6px"><button type="button" data-next style="${BTN};background:#E2572B;padding:0 20px">다음 단계 ▶</button></div>` : '<div style="font-size:13px">모든 물길을 이었어요! 살림통 물은 자주 갈아 주면 물고기가 오래 살아요.</div>'}</div>` : ''}
        <button type="button" data-re style="${BTN};background:#2A4650">↻ 다시 섞기</button></div>`;
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => turn(+b.dataset.k));
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => start(+b.dataset.lv));
      box.querySelector('[data-re]').onclick = () => start(lv);
      const nx = box.querySelector('[data-next]'); if (nx) nx.onclick = () => start(lv + 1); }
    start(lv);
    return () => { over = true; };
  }

  HotGames.LIST.push(
    { id: 'gull', ic: '🐦', name: '갈매기 쫓기', desc: '미끼통을 노리는 갈매기만 콕! 30초 두더지 잡기', mount: gullGame },
    { id: 'slide', ic: '🧩', name: '바다 그림 조각 맞추기', desc: '빈칸 옆 조각을 밀어 바다 그림 완성 — 3×3 퍼즐', mount: slideGame },
    { id: 'pipe', ic: '🚰', name: '물길 잇기', desc: '관을 돌려 바닷물을 살림통까지! 물길 퍼즐 5단계', mount: pipeGame });
  HotGames._g19 = { PIECES, PIPE_LEVELS, pipeBuild, pipeFlow, rot };   // 시험용
})();
