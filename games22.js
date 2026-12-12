/* 🎮 추가 게임 3종 — 사용자 요청 2026-12-12 「추가 게임 프로그램 자동으로」 (PC · 휴대폰 앱 · 조황 수첩 공용)
 * ① 🔍 바다 틀린 그림 찾기 ② 🚤 부표 줄줄이 항해(뱀 게임형) ③ 🔢 셈 낚시(계산 게임)
 * HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴. 끝나면 onReward({ game, score, coins })
 * 기록은 이 기기 localStorage(game.diff / game.buoyrun / game.mathfish)에만. 결제·광고 없음. 그림은 글자 그림만.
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
  function loop(fn, ms) { const t0 = performance.now(); const iv = setInterval(() => fn(performance.now() - t0), ms || 50); return () => clearInterval(iv); }
  function endCard(ok, title, note, again) { return `<div style="${CARD};text-align:center"><b style="font-size:18px">${ok ? '🎉 ' : ''}${title}</b><div style="font-size:13px">${note}</div><div style="margin-top:6px"><button type="button" data-go style="${BTN};background:#E2572B;padding:0 20px">${again}</button></div></div>`; }

  /* ① 🔍 바다 틀린 그림 찾기 — 위·아래 그림에서 다른 곳 5개를 아래 그림에서 눌러요. 틀리게 누르면 하트가 줄어요. 3단계 */
  const SCENE = ['🐟', '🐠', '🦀', '🐚', '🪸', '🌊', '🐙', '🦑', '⚓', '🪨', '🐡', '🦐'];
  function diffGame(box, onReward) {
    const P = LS.get('game.diff', { open: 0, best: {} }), LV = [5, 6, 6];
    let lv = Math.min(P.open, LV.length - 1), A, B, diffs, found, hearts, over = true, ended = null, stop = null, t = 0;
    const N = () => LV[lv] * LV[lv];
    function start(i) { lv = i; const n = N(); A = Array.from({ length: n }, () => pick(SCENE)); B = A.slice(); diffs = new Set();
      while (diffs.size < 5) diffs.add(Math.random() * n | 0);
      diffs.forEach(k => { let e; do { e = pick(SCENE); } while (e === A[k]); B[k] = e; });
      found = new Set(); hearts = 3; over = false; ended = null; t = 0; draw(); stop && stop(); stop = loop(now => { t = now; if (t >= 90000) finish(false); else paintHud(); }, 250); }
    function tap(k) { if (over || found.has(k)) return;
      if (diffs.has(k)) { found.add(k); sfx('tick'); if (found.size === 5) return finish(true); }
      else { hearts--; sfx('lose'); if (hearts <= 0) return finish(false); }
      draw(); }
    function finish(ok) { over = true; stop && stop(); ended = ok ? 'win' : 'lose';
      if (ok) { const first = !P.best[lv], sec = Math.round(t / 1000); P.best[lv] = P.best[lv] ? Math.min(P.best[lv], sec) : sec; P.open = Math.max(P.open, Math.min(LV.length - 1, lv + 1)); LS.set('game.diff', P);
        reward(onReward, { game: 'diff', score: Math.max(10, 300 + lv * 100 - sec * 2), coins: first ? 5 : 1 }); sfx('win'); }
      else reward(onReward, { game: 'diff', score: found.size * 10, coins: 0 });
      draw(); }
    function paintHud() { const h = box.querySelector('[data-hud]'); if (h) h.innerHTML = `<span>🔍 ${found ? found.size : 0} / 5</span><span>${'❤️'.repeat(Math.max(0, hearts || 0))}</span><span>⏱ ${Math.max(0, 90 - Math.floor(t / 1000))}초</span>`; }
    function grid(arr, clickable) { const n = LV[lv];
      return `<div style="display:grid;grid-template-columns:repeat(${n},1fr);gap:2px;padding:4px;border-radius:10px;background:#12415A">${arr.map((e, k) => `<${clickable ? 'button type="button"' : 'div'} ${clickable ? `data-k="${k}" data-diff="${diffs.has(k) ? 1 : 0}"` : ''} style="aspect-ratio:1;border:0;border-radius:6px;font-size:${n > 5 ? 20 : 24}px;display:grid;place-items:center;background:${clickable && found.has(k) ? '#1D8A5B' : '#1F5E86'};${clickable ? 'cursor:pointer;touch-action:manipulation;padding:0' : ''}">${e}</${clickable ? 'button' : 'div'}>`).join('')}</div>`; }
    function draw() {
      box.innerHTML = `<div data-diffgame style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🔍 <b>바다 틀린 그림 찾기</b> — 위 그림과 다른 곳 <b>5개</b>를 <b>아래 그림</b>에서 눌러요. 틀리게 누르면 하트가 줄어요. 90초.</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${LV.map((n, i) => `<button type="button" data-lv="${i}" ${i > P.open ? 'disabled' : ''} style="${BTN};min-height:38px;padding:0 12px;background:${i === lv ? '#E2572B' : '#2A4650'};${i > P.open ? 'opacity:.45' : ''}">${i + 1}단계 ${n}×${n}${P.best[i] ? ` · ${P.best[i]}초` : ''}</button>`).join('')}</div>
        <div data-hud style="display:flex;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px"></div>
        ${A ? `<div class="small" style="font-weight:700">⬆ 원래 그림</div>${grid(A, false)}<div class="small" style="font-weight:700">⬇ 여기서 다른 곳을 눌러요</div>${grid(B, true)}` : ''}
        ${over ? (ended === 'win' ? endCard(true, `${lv + 1}단계 — 5곳을 모두 찾았어요!`, `${Math.round(t / 1000)}초 걸렸어요. 바닷속을 자세히 보는 눈이 생겼어요.`, lv + 1 < LV.length ? '다음 단계 ▶' : '↻ 다시 하기')
          : ended === 'lose' ? endCard(false, `${found.size}곳 찾았어요`, '천천히 한 칸씩 비교해 봐요.', '↻ 다시 하기')
          : endCard(false, '바닷속 그림 두 장, 다른 곳은 어디?', '단계를 고르고 시작해요.', '▶ 시작')) : ''}</div>`;
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => tap(+b.dataset.k));
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; A = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv);
      paintHud(); }
    draw();
    return () => { over = true; stop && stop(); };
  }

  /* ② 🚤 부표 줄줄이 항해 — 배가 계속 앞으로 가요. 방향만 바꿔 부표(🎈)를 모으면 뒤로 부표 줄이 길어져요. 암초·벽·내 줄에 부딪히면 끝 */
  function buoyGame(box, onReward) {
    const P = LS.get('game.buoyrun', { best: 0 }), W = 12, H = 12;
    let snake, dir, nextDir, food, rocks, score, over = true, ended = null, stop = null, acc = 0, last = 0, speed = 220;
    const key = (x, y) => y * W + x, DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    function free() { const used = new Set(snake.map(p => key(p[0], p[1])).concat(rocks.map(r => key(r[0], r[1])))); let x, y; do { x = Math.random() * W | 0; y = Math.random() * H | 0; } while (used.has(key(x, y))); return [x, y]; }
    function start() { snake = [[5, 6], [4, 6], [3, 6]]; dir = 'right'; nextDir = 'right'; rocks = [];
      for (let i = 0; i < 6; i++) { let r; do { r = [Math.random() * W | 0, Math.random() * H | 0]; } while (r[1] === 6 || rocks.some(q => q[0] === r[0] && q[1] === r[1])); rocks.push(r); }
      food = free(); score = 0; speed = 220; over = false; ended = null; acc = 0; last = 0; draw(); stop && stop(); stop = loop(tick, 30); }
    function turn(d) { if (over) return; const [dx, dy] = DIRS[d], [cx, cy] = DIRS[dir]; if (dx === -cx && dy === -cy) return; nextDir = d; }
    function tick(now) { if (over) return; acc += now - last; last = now; if (acc < speed) return; acc = 0;
      dir = nextDir; const [dx, dy] = DIRS[dir], h = [snake[0][0] + dx, snake[0][1] + dy];
      if (h[0] < 0 || h[1] < 0 || h[0] >= W || h[1] >= H) return finish('벽(방파제)에 부딪혔어요');
      if (rocks.some(r => r[0] === h[0] && r[1] === h[1])) return finish('암초에 부딪혔어요');
      if (snake.slice(0, -1).some(p => p[0] === h[0] && p[1] === h[1])) return finish('내 부표 줄에 걸렸어요');
      snake.unshift(h);
      if (h[0] === food[0] && h[1] === food[1]) { score++; sfx('tick'); food = free(); speed = Math.max(110, speed - 6); } else snake.pop();
      paint(); }
    function finish(why) { over = true; stop && stop(); ended = why; const first = score > P.best && score >= 8; P.best = Math.max(P.best, score); LS.set('game.buoyrun', P);
      reward(onReward, { game: 'buoyrun', score: score * 10, coins: score >= 15 ? (first ? 6 : 2) : score >= 8 ? 1 : 0 }); sfx(score >= 15 ? 'win' : 'lose'); draw(); }
    function paint() {
      const g = box.querySelector('[data-board]'); if (!g) return; const cells = Array(W * H).fill('');
      rocks.forEach(r => cells[key(r[0], r[1])] = '🪨'); cells[key(food[0], food[1])] = '🎈'; snake.forEach((p, i) => cells[key(p[0], p[1])] = i === 0 ? '🚤' : '🟠');
      g.innerHTML = cells.map(c => `<div style="aspect-ratio:1;display:grid;place-items:center;font-size:15px;line-height:1">${c}</div>`).join('');
      g.dataset.head = snake[0].join(','); g.dataset.food = food.join(',');
      const h = box.querySelector('[data-hud]'); if (h) h.innerHTML = `<span>🎈 ${score}개</span><span>줄 길이 ${snake.length}</span><span class="muted">최고 ${P.best}</span>`; }
    const kd = e => { if (!box.isConnected || !box.querySelector('[data-buoy]')) { removeEventListener('keydown', kd); return; } const d = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (d) { e.preventDefault(); turn(d); } };
    addEventListener('keydown', kd);
    function draw() {
      box.innerHTML = `<div data-buoy style="display:grid;gap:8px;max-width:400px;margin:0 auto">
        <div style="${CARD};font-size:14px">🚤 <b>부표 줄줄이 항해</b> — 배는 계속 앞으로 가요. 방향만 바꿔서 <b>부표(🎈)</b>를 모으면 뒤로 부표 줄이 길어져요. <b>암초(🪨)·방파제(가장자리)·내 줄</b>에 부딪히면 끝! 화살표 키나 아래 단추. 15개면 성공.</div>
        <div data-hud style="display:flex;gap:10px;font-weight:700;font-size:14px"></div>
        <div data-board style="display:grid;grid-template-columns:repeat(${W},1fr);border-radius:10px;background:#12415A;border:3px solid #566270"></div>
        ${!over ? `<div style="display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center"><span></span><button type="button" data-d="up" aria-label="위" style="${BTN};background:#2A4650">▲</button><span></span><button type="button" data-d="left" aria-label="왼쪽" style="${BTN};background:#2A4650">◀</button><span></span><button type="button" data-d="right" aria-label="오른쪽" style="${BTN};background:#2A4650">▶</button><span></span><button type="button" data-d="down" aria-label="아래" style="${BTN};background:#2A4650">▼</button><span></span></div>`
          : ended ? endCard(score >= 15, `${ended} — 부표 ${score}개`, '실제 바다에서도 암초·방파제 근처는 천천히, 멀리 돌아가요.', '↻ 다시 하기') : endCard(false, '부표를 모으러 출항!', '부딪히지 않게 방향을 바꿔요.', '▶ 시작')}</div>`;
      box.querySelectorAll('[data-d]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); turn(b.dataset.d); }));
      const go = box.querySelector('[data-go]'); if (go) go.onclick = start;
      if (snake) paint(); }
    draw();
    return () => { over = true; stop && stop(); removeEventListener('keydown', kd); };
  }

  /* ③ 🔢 셈 낚시 — 문제의 답이 적힌 물고기를 눌러 낚아요. 10문제, 단계: 더하기 → 빼기 → 곱하기 */
  function mathGame(box, onReward) {
    const P = LS.get('game.mathfish', { open: 0, best: {} }), LV = ['➕ 더하기', '➖ 빼기', '✖️ 곱하기'], Q = 10;
    let lv = Math.min(P.open, LV.length - 1), q, ans, fish, n, ok, wrong, over = true, ended = null, stop = null, t = 0, msg = '';
    function make() { let a, b; if (lv === 0) { a = 2 + Math.random() * 18 | 0; b = 1 + Math.random() * 9 | 0; q = `${a} + ${b}`; ans = a + b; }
      else if (lv === 1) { a = 8 + Math.random() * 20 | 0; b = 1 + Math.random() * 8 | 0; q = `${a} − ${b}`; ans = a - b; }
      else { a = 2 + Math.random() * 8 | 0; b = 2 + Math.random() * 8 | 0; q = `${a} × ${b}`; ans = a * b; }
      const opts = new Set([ans]); while (opts.size < 4) { const d = (1 + Math.random() * 5 | 0) * (Math.random() < .5 ? -1 : 1); if (ans + d > 0) opts.add(ans + d); }
      fish = [...opts].sort(() => Math.random() - .5).map((v, i) => ({ v, y: 12 + i * 22, x: Math.random() * 70, sp: (Math.random() < .5 ? -1 : 1) * (6 + Math.random() * 8) })); }
    function start(i) { lv = i; n = 0; ok = 0; wrong = 0; over = false; ended = null; t = 0; msg = '답이 적힌 물고기를 눌러요!'; make(); draw(); stop && stop(); let last = 0; stop = loop(now => { const dt = (now - last) / 1000; last = now; t = now; fish.forEach(f => { f.x += f.sp * dt; if (f.x < 0 || f.x > 78) f.sp = -f.sp; }); paintFish(); }, 50); }
    function catchFish(i) { if (over) return; const f = fish[i];
      if (f.v === ans) { ok++; msg = `정답! ${q} = ${ans} 🎣`; sfx('tick'); } else { wrong++; msg = `앗! ${q} = ${ans} 이에요.`; sfx('lose'); }
      n++; if (n >= Q) return finish(); make(); draw(); }
    function finish() { over = true; stop && stop(); ended = true; const win = ok >= 8, sec = Math.round(t / 1000);
      if (win) { const first = !P.best[lv]; P.best[lv] = Math.max(P.best[lv] || 0, ok); P.open = Math.max(P.open, Math.min(LV.length - 1, lv + 1)); LS.set('game.mathfish', P); reward(onReward, { game: 'mathfish', score: ok * 20 + Math.max(0, 120 - sec), coins: first ? 5 : 1 }); sfx('win'); }
      else reward(onReward, { game: 'mathfish', score: ok * 10, coins: 0 });
      draw(); }
    function paintFish() { box.querySelectorAll('[data-f]').forEach(b => { const f = fish[+b.dataset.f]; if (f) { b.style.left = f.x + '%'; b.firstElementChild.style.transform = f.sp < 0 ? 'scaleX(-1)' : ''; } }); }
    function draw() {
      box.innerHTML = `<div data-math style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🔢 <b>셈 낚시</b> — 위에 나온 문제의 <b>답이 적힌 물고기</b>를 눌러 낚아요. 10문제 중 8개 맞히면 다음 단계가 열려요.</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${LV.map((L, i) => `<button type="button" data-lv="${i}" ${i > P.open ? 'disabled' : ''} style="${BTN};min-height:38px;padding:0 12px;background:${i === lv ? '#E2572B' : '#2A4650'};${i > P.open ? 'opacity:.45' : ''}">${L}${P.best[i] ? ` · ${P.best[i]}/10` : ''}</button>`).join('')}</div>
        ${!over ? `<div style="display:flex;gap:10px;font-weight:700;font-size:14px"><span>${n + 1} / ${Q}</span><span>⭕ ${ok}</span><span>❌ ${wrong}</span></div>
          <div style="text-align:center;font-size:30px;font-weight:900" data-q="${ans}">${q} = ?</div>
          <div style="position:relative;height:200px;border-radius:12px;overflow:hidden;background:linear-gradient(#1F6C80,#0A2436)">${fish.map((f, i) => `<button type="button" data-f="${i}" data-v="${f.v}" aria-label="${f.v}" style="position:absolute;top:${f.y}%;left:${f.x}%;border:0;background:none;cursor:pointer;touch-action:manipulation;font-size:34px;padding:0;display:flex;align-items:center;gap:2px"><span style="display:inline-block">🐟</span><b style="font-size:18px;color:#fff;background:#E2572B;border-radius:8px;padding:0 6px">${f.v}</b></button>`).join('')}</div>
          <div style="text-align:center;font-weight:700;min-height:22px">${msg}</div>`
          : ended ? endCard(ok >= 8, `${LV[lv]} — 10문제 중 ${ok}개 정답`, ok >= 8 ? '다음 단계가 열렸어요!' : '8개 이상 맞히면 다음 단계가 열려요.', '↻ 다시 하기') : endCard(false, '물고기마다 숫자가 적혀 있어요', '답을 찾아 낚아 볼까요?', '▶ 시작')}</div>`;
      box.querySelectorAll('[data-f]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); catchFish(+b.dataset.f); }));
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(lv);
      if (!over) paintFish(); }
    draw();
    return () => { over = true; stop && stop(); };
  }

  HotGames.LIST.push(
    { id: 'diff', ic: '🔍', name: '바다 틀린 그림 찾기', desc: '두 바닷속 그림에서 다른 곳 5개 찾기 — 3단계', mount: diffGame },
    { id: 'buoyrun', ic: '🚤', name: '부표 줄줄이 항해', desc: '부표를 모을수록 줄이 길어져요! 암초·벽 조심', mount: buoyGame },
    { id: 'mathfish', ic: '🔢', name: '셈 낚시', desc: '답이 적힌 물고기를 낚아요 — 더하기·빼기·곱하기', mount: mathGame });
})();
