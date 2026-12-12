/* 🎮 새 게임 3종 — 2026-12-12 매일 게임(허락 3번 · 사용자 요청 2026-12-10 「게임은 매일 여러개」) — PC · 휴대폰 앱 · 조황 수첩 공용, games20.js 뒤에 로드
 * ① 🐟 물고기 떼 키우기(꼬리 길어지기 장르) ② 🧊 얼음 바다 항로 열기(벽돌 깨기 장르) ③ 🐬 돌고래 파도 넘기(한 손 점프 장르)
 * 장르 규칙만 빌리고 그림·이름은 모두 새로(글자 그림 + 캔버스 도형). HotGames.LIST에 더해져 게임 메뉴에 자동으로 나옴.
 * 끝나면 onReward({ game, score, coins }). 기록은 이 기기 localStorage(game.school / game.icebreak / game.dolphin)에만. 결제·광고·외부 서비스 없음.
 */
(function () {
  'use strict';
  if (!window.HotGames) return;
  const sfx = k => window.GameHub && GameHub.sfx && GameHub.sfx(k);
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const BTN = 'min-height:46px;border:0;border-radius:12px;font:700 15px inherit;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;color:#fff';
  const CARD = 'padding:10px 12px;border-radius:12px;background:var(--sea-soft,#1F3A50);line-height:1.55';
  const reward = (cb, r) => { if (cb) try { cb(r); } catch (e) {} };
  const best = (key, score) => { const P = LS.get(key, { best: 0 }); const first = score > 0 && !P.best; P.best = Math.max(P.best || 0, score); LS.set(key, P); return { P, first }; };
  // 시계(performance.now) + setInterval — 화면이 가려져도 시간 계산이 맞게(dt 상한 60ms)
  function loop(fn) { let last = performance.now(); const iv = setInterval(() => { const now = performance.now(), dt = Math.min(60, now - last); last = now; fn(dt); }, 30); return () => clearInterval(iv); }
  function endCard(ok, title, note, again) { return `<div style="${CARD};text-align:center"><b style="font-size:18px">${ok ? '🎉 ' : ''}${title}</b><div style="font-size:13px">${note}</div><div style="margin-top:6px"><button type="button" data-go style="${BTN};background:#E2572B;padding:0 20px">${again}</button></div></div>`; }
  function emoji(g, ch, x, y, size) { g.font = `${size}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, x, y); }
  // 손가락 밀기 방향 (캔버스 위)
  function swipe(el, cb) { let sx = 0, sy = 0, on = false;
    el.addEventListener('pointerdown', e => { on = true; sx = e.clientX; sy = e.clientY; });
    el.addEventListener('pointerup', e => { if (!on) return; on = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; cb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); }); }

  /* ① 🐟 물고기 떼 키우기 — 새우(🦐)를 먹으면 떼가 길어져요. 벽·그물(🕸)·내 떼에 부딪히면 끝. 비닐(🛍)은 주우면 보너스(바다 청소) */
  function schoolGame(box, onReward) {
    const N = 14, CELL = 22, W = N * CELL;
    let body, dir, want, food, trash, nets, eaten = 0, picked = 0, over = true, ended = false, stop = null, acc = 0, step = 170, msg = '';
    const D = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }, OPP = { U: 'D', D: 'U', L: 'R', R: 'L' };
    const free = () => { for (let k = 0; k < 400; k++) { const p = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)];
      if (!body.some(b => b[0] === p[0] && b[1] === p[1]) && !nets.some(b => b[0] === p[0] && b[1] === p[1]) && !(food && food[0] === p[0] && food[1] === p[1]) && !(trash && trash[0] === p[0] && trash[1] === p[1]) && Math.abs(p[0] - body[0][0]) + Math.abs(p[1] - body[0][1]) > 2) return p; } return null; };
    function start() { body = [[5, 7], [4, 7], [3, 7]]; dir = want = 'R'; nets = []; food = null; trash = null; food = free(); eaten = 0; picked = 0; over = false; ended = false; acc = 0; step = 170; msg = '방향키·밀기·버튼으로 떼를 이끌어요!';
      draw(); stop && stop(); stop = loop(tick); }
    function turn(d) { if (over) return; if (d !== OPP[dir]) want = d; }
    function finish() { over = true; ended = true; stop && stop(); const s = eaten * 10 + picked * 15, { first } = best('game.school', s);
      reward(onReward, { game: 'school', score: s, coins: eaten >= 15 ? (first ? 6 : 3) : eaten >= 8 ? 2 : eaten >= 3 ? 1 : 0 }); sfx(eaten >= 8 ? 'win' : 'lose'); draw(); }
    function tick(dt) { if (over) return; acc += dt; if (acc < step) return; acc = 0; dir = want;
      const h = [body[0][0] + D[dir][0], body[0][1] + D[dir][1]];
      const hit = h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N ? '벽' : nets.some(b => b[0] === h[0] && b[1] === h[1]) ? '그물' : body.slice(0, -1).some(b => b[0] === h[0] && b[1] === h[1]) ? '내 떼' : '';
      if (hit) { msg = hit === '그물' ? '그물에 걸렸어요! 버려진 그물은 바다 생물에게 위험해요.' : hit + '에 부딪혔어요!'; return finish(); }
      body.unshift(h);
      if (food && h[0] === food[0] && h[1] === food[1]) { eaten++; sfx('tick'); msg = `새우 냠! 떼가 ${body.length}마리가 됐어요.`; food = free(); step = Math.max(95, 170 - eaten * 4);
        if (eaten % 4 === 0) { const p = free(); if (p) { nets.push(p); msg = '🕸 버려진 그물이 떠내려왔어요. 피해 가요!'; } }
        if (!trash && eaten % 3 === 0) trash = free(); }
      else body.pop();
      if (trash && h[0] === trash[0] && h[1] === trash[1]) { picked++; trash = null; sfx('tick'); msg = '🛍 비닐을 치웠어요! 깨끗한 바다 보너스 +15'; }
      paint(); }
    function paint() { const c = box.querySelector('canvas'); if (!c) return; const g = c.getContext('2d');
      c.dataset.head = body[0].join(','); c.dataset.food = food ? food.join(',') : ''; c.dataset.dir = dir || '';   // 화면 시험용(칸 번호만)
      g.fillStyle = '#0F3550'; g.fillRect(0, 0, W, W); g.strokeStyle = '#ffffff10';
      for (let i = 1; i < N; i++) { g.beginPath(); g.moveTo(i * CELL, 0); g.lineTo(i * CELL, W); g.moveTo(0, i * CELL); g.lineTo(W, i * CELL); g.stroke(); }
      if (food) emoji(g, '🦐', food[0] * CELL + CELL / 2, food[1] * CELL + CELL / 2 + 1, 17);
      if (trash) emoji(g, '🛍', trash[0] * CELL + CELL / 2, trash[1] * CELL + CELL / 2 + 1, 16);
      nets.forEach(n => emoji(g, '🕸', n[0] * CELL + CELL / 2, n[1] * CELL + CELL / 2 + 1, 18));
      body.forEach((b, i) => { if (i === 0) { g.save(); g.translate(b[0] * CELL + CELL / 2, b[1] * CELL + CELL / 2); if (dir === 'L') g.scale(1, 1); else if (dir === 'R') g.scale(-1, 1); emoji(g, '🐟', 0, 1, 19); g.restore(); }
        else { g.fillStyle = i % 2 ? '#7CC6E8' : '#A9DDF2'; g.beginPath(); g.arc(b[0] * CELL + CELL / 2, b[1] * CELL + CELL / 2, CELL / 2 - 4, 0, 7); g.fill(); } });
      const hud = box.querySelector('[data-hud]'); if (hud) hud.innerHTML = `<span>🐟 떼 ${body.length}마리</span><span>🦐 ${eaten}</span><span>🛍 ${picked}</span><span>최고 ${LS.get('game.school', { best: 0 }).best}</span>`;
      const s = box.querySelector('[data-say]'); if (s) s.textContent = msg; }
    function draw() {
      box.innerHTML = `<div data-school style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🐟 <b>물고기 떼 키우기</b> — 새우(🦐)를 먹으면 떼가 길어져요. 벽·버려진 그물(🕸)·내 떼에 부딪히면 끝! 비닐(🛍)을 주우면 바다 청소 보너스.</div>
        <div data-hud style="display:flex;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px"></div>
        <canvas width="${W}" height="${W}" style="width:100%;max-width:${W}px;margin:0 auto;border-radius:12px;touch-action:none;display:block"></canvas>
        <div style="text-align:center;font-weight:700;min-height:22px" data-say></div>
        ${!over ? `<div style="display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center"><span></span><button type="button" data-d="U" style="${BTN};background:#2A4650">▲</button><span></span><button type="button" data-d="L" style="${BTN};background:#2A4650">◀</button><button type="button" data-d="D" style="${BTN};background:#2A4650">▼</button><button type="button" data-d="R" style="${BTN};background:#2A4650">▶</button></div>`
          : ended ? endCard(eaten >= 8, `떼 ${body.length}마리 · 새우 ${eaten} · 비닐 ${picked}`, '바다에 버린 그물은 오래도록 물고기를 잡아요(유령 그물). 쓰레기는 꼭 되가져가요.', '↻ 다시 하기')
          : endCard(false, '작은 물고기 세 마리가 떼를 키우러 출발!', '방향키·WASD·밀기·버튼으로 움직여요.', '▶ 시작')}</div>`;
      box.querySelectorAll('[data-d]').forEach(b => b.onclick = () => turn(b.dataset.d));
      swipe(box.querySelector('canvas'), turn);
      const go = box.querySelector('[data-go]'); if (go) go.onclick = start;
      if (!body) { body = [[5, 7], [4, 7], [3, 7]]; nets = []; dir = 'R'; }
      paint(); }
    const KEY = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R' };
    const kd = e => { if (!box.isConnected || !box.querySelector('[data-school]')) return removeEventListener('keydown', kd); const d = KEY[e.key]; if (d && !over) { e.preventDefault(); turn(d); } };
    addEventListener('keydown', kd);
    draw();
    return () => { over = true; stop && stop(); removeEventListener('keydown', kd); };
  }

  /* ② 🧊 얼음 바다 항로 열기 — 쇄빙선(받침)으로 쇄빙 공을 튕겨 얼음을 모두 깨면 항로가 열려요. 공 3개 */
  function iceGame(box, onReward) {
    const W = 320, H = 400, PW = 64, PH = 12, R = 7, COLS = 8, ROWS = 5;
    let ice, px, ball, lives = 3, broken = 0, fish = 0, over = true, ended = null, stop = null, stuck = true, msg = '', keys = {};
    function start() { ice = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) ice.push({ x: 6 + c * 39, y: 40 + r * 22, w: 35, h: 18, hp: r < 1 ? 2 : 1, fish: Math.random() < .12 });
      px = W / 2; lives = 3; broken = 0; fish = 0; over = false; ended = null; msg = '화면을 누르거나 스페이스로 공을 쏴요!'; serve(); draw(); stop && stop(); stop = loop(tick); }
    function serve() { stuck = true; ball = { x: px, y: H - 40 - R, vx: 0, vy: 0 }; }
    function launch() { if (over || !stuck) return; stuck = false; const a = (Math.random() * .6 - .3); ball.vx = 220 * Math.sin(a); ball.vy = -260; sfx('tick'); }
    function finish(win) { over = true; ended = win ? 'win' : 'lose'; stop && stop(); const s = broken * 10 + fish * 20 + (win ? lives * 50 : 0), { first } = best('game.icebreak', s);
      reward(onReward, { game: 'icebreak', score: s, coins: win ? (first ? 6 : 3) : broken >= 20 ? 1 : 0 }); sfx(win ? 'win' : 'lose'); draw(); }
    function tick(dt) { if (over) return; const t = dt / 1000;
      if (keys.L) px -= 300 * t; if (keys.R) px += 300 * t; px = Math.max(PW / 2, Math.min(W - PW / 2, px));
      if (stuck) { ball.x = px; ball.y = H - 40 - R; return paint(); }
      ball.x += ball.vx * t; ball.y += ball.vy * t;
      if (ball.x < R) { ball.x = R; ball.vx = Math.abs(ball.vx); } if (ball.x > W - R) { ball.x = W - R; ball.vx = -Math.abs(ball.vx); } if (ball.y < R) { ball.y = R; ball.vy = Math.abs(ball.vy); }
      const py = H - 40;
      if (ball.vy > 0 && ball.y + R >= py && ball.y + R <= py + PH + 8 && Math.abs(ball.x - px) <= PW / 2 + R) {
        const off = (ball.x - px) / (PW / 2), sp = Math.min(420, Math.hypot(ball.vx, ball.vy) * 1.02); ball.vx = sp * Math.sin(off * 1.0); ball.vy = -Math.abs(sp * Math.cos(off * 1.0)); if (Math.abs(ball.vy) < 120) ball.vy = -120; ball.y = py - R; sfx('tick'); }
      for (const b of ice) { if (b.hp <= 0) continue;
        if (ball.x + R > b.x && ball.x - R < b.x + b.w && ball.y + R > b.y && ball.y - R < b.y + b.h) {
          const ox = Math.min(ball.x + R - b.x, b.x + b.w - (ball.x - R)), oy = Math.min(ball.y + R - b.y, b.y + b.h - (ball.y - R));
          if (ox < oy) ball.vx = -ball.vx; else ball.vy = -ball.vy;
          b.hp--; if (b.hp <= 0) { broken++; if (b.fish) { fish++; msg = '얼음 밑에 있던 물고기가 숨을 쉬어요! 🐟 +20'; } } sfx('tick'); break; } }
      if (ice.every(b => b.hp <= 0)) { msg = '항로가 활짝 열렸어요!'; return finish(true); }
      if (ball.y > H + R) { lives--; if (lives <= 0) { msg = '공이 모두 가라앉았어요.'; return finish(false); } msg = `공을 놓쳤어요! 남은 공 ${lives}개`; serve(); }
      paint(); }
    function paint() { const c = box.querySelector('canvas'); if (!c) return; const g = c.getContext('2d');
      const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#163C5A'); grd.addColorStop(1, '#0B2236'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
      (ice || []).forEach(b => { if (b.hp <= 0) { if (b.fish) emoji(g, '🐟', b.x + b.w / 2, b.y + b.h / 2, 13); return; } g.fillStyle = b.hp > 1 ? '#CFEAF7' : '#9FD3EC'; g.fillRect(b.x, b.y, b.w, b.h); g.strokeStyle = '#ffffffaa'; g.strokeRect(b.x + .5, b.y + .5, b.w - 1, b.h - 1);
        if (b.hp > 1) { g.strokeStyle = '#6FA8C4'; g.beginPath(); g.moveTo(b.x + 6, b.y + 4); g.lineTo(b.x + 14, b.y + 12); g.lineTo(b.x + 24, b.y + 6); g.stroke(); } });
      const py = H - 40; g.fillStyle = '#D8402E'; g.beginPath(); g.moveTo(px - PW / 2, py); g.lineTo(px + PW / 2, py); g.lineTo(px + PW / 2 - 8, py + PH); g.lineTo(px - PW / 2 + 8, py + PH); g.closePath(); g.fill();
      g.fillStyle = '#F5F5F0'; g.fillRect(px - 10, py - 8, 20, 8);
      if (ball) c.dataset.bx = Math.round(ball.x);   // 화면 시험용
      if (ball) { g.fillStyle = '#FFE27A'; g.beginPath(); g.arc(ball.x, ball.y, R, 0, 7); g.fill(); }
      g.fillStyle = '#4F9FC0'; g.fillRect(0, H - 18, W, 18);
      const hud = box.querySelector('[data-hud]'); if (hud) hud.innerHTML = `<span>🧊 ${broken} / ${COLS * ROWS}</span><span>⚪ 공 ${lives}</span><span>🐟 ${fish}</span><span>최고 ${LS.get('game.icebreak', { best: 0 }).best}</span>`;
      const s = box.querySelector('[data-say]'); if (s) s.textContent = msg; }
    function draw() {
      box.innerHTML = `<div data-ice style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🧊 <b>얼음 바다 항로 열기</b> — 쇄빙선(빨간 받침)을 움직여 공을 튕기고, 얼음을 모두 깨면 항로가 열려요. 두꺼운 얼음은 두 번! 진짜 바다 얼음 위에는 절대 올라가지 않아요.</div>
        <div data-hud style="display:flex;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px"></div>
        <canvas width="${W}" height="${H}" style="width:100%;max-width:${W}px;margin:0 auto;border-radius:12px;touch-action:none;display:block"></canvas>
        <div style="text-align:center;font-weight:700;min-height:22px" data-say></div>
        ${!over ? `<div class="small muted" style="text-align:center;font-size:12px">손가락·마우스로 끌거나 ←→ 키, 공 쏘기는 화면 누르기·스페이스</div>`
          : ended === 'win' ? endCard(true, `항로를 열었어요! 남은 공 ${lives}개`, `얼음 ${broken}개를 깨고 물고기 ${fish}마리가 숨을 쉬었어요.`, '↻ 다시 하기')
          : ended === 'lose' ? endCard(false, `얼음 ${broken}개를 깼어요`, '공이 받침 가운데에 맞으면 곧게, 끝에 맞으면 비스듬히 튀어요.', '↻ 다시 하기')
          : endCard(false, '얼어붙은 바다에 항로를 열어요', '쇄빙선을 움직여 공을 튕겨요.', '▶ 시작')}</div>`;
      const c = box.querySelector('canvas');
      const mv = e => { if (over) return; const r = c.getBoundingClientRect(); px = Math.max(PW / 2, Math.min(W - PW / 2, (e.clientX - r.left) * W / r.width)); };
      c.addEventListener('pointermove', mv); c.addEventListener('pointerdown', e => { mv(e); launch(); });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = start;
      if (px == null) px = W / 2;
      paint(); }
    const kd = e => { if (!box.isConnected || !box.querySelector('[data-ice]')) { removeEventListener('keydown', kd); removeEventListener('keyup', ku); return; } if (over) return;
      if (e.key === 'ArrowLeft') { keys.L = true; e.preventDefault(); } else if (e.key === 'ArrowRight') { keys.R = true; e.preventDefault(); } else if (e.key === ' ') { e.preventDefault(); launch(); } };
    const ku = e => { if (e.key === 'ArrowLeft') keys.L = false; if (e.key === 'ArrowRight') keys.R = false; };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    draw();
    return () => { over = true; stop && stop(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
  }

  /* ③ 🐬 돌고래 파도 넘기 — 누르면 뛰어올라요. 위의 갈매기 떼와 아래 그물 부표 사이 틈으로 지나가요. 10개 넘으면 성공 */
  function dolphinGame(box, onReward) {
    const W = 320, H = 400, X = 80, GAP = 130, SPEED = 120, G = 900, JUMP = -300, GOAL = 10;
    let y, vy, gates, passed, over = true, ended = null, stop = null, dist = 0, msg = '';
    function start() { y = H / 2; vy = 0; gates = []; passed = 0; dist = 0; over = false; ended = null; msg = '누르거나 스페이스로 뛰어요!'; for (let i = 0; i < 3; i++) addGate(W + 60 + i * 170); draw(); stop && stop(); stop = loop(tick); }
    function addGate(x) { const top = 50 + Math.random() * (H - 140 - GAP); gates.push({ x, top, done: false }); }
    function jump() { if (over) return; vy = JUMP; sfx('tick'); }
    function finish() { over = true; stop && stop(); ended = passed >= GOAL ? 'win' : 'lose'; const s = passed * 10, { first } = best('game.dolphin', s);
      reward(onReward, { game: 'dolphin', score: s, coins: passed >= 20 ? (first ? 6 : 3) : passed >= GOAL ? 2 : passed >= 4 ? 1 : 0 }); sfx(passed >= GOAL ? 'win' : 'lose'); draw(); }
    function tick(dt) { if (over) return; const t = dt / 1000; vy += G * t; y += vy * t; dist += SPEED * t;
      gates.forEach(gt => gt.x -= SPEED * t);
      if (gates.length && gates[0].x < -40) { gates.shift(); addGate(gates[gates.length - 1].x + 170); }
      for (const gt of gates) { if (!gt.done && gt.x + 20 < X) { gt.done = true; passed++; sfx('tick'); msg = passed === GOAL ? '10개 통과! 성공이에요 — 더 가 볼까요?' : `${passed}개 통과!`; }
        if (X + 13 > gt.x - 18 && X - 13 < gt.x + 18 && (y - 12 < gt.top || y + 12 > gt.top + GAP)) { msg = y - 12 < gt.top ? '갈매기 떼에 부딪혔어요!' : '그물 부표에 걸렸어요!'; return finish(); } }
      if (y > H - 20) { msg = '너무 깊이 잠수했어요!'; return finish(); } if (y < 10) { y = 10; vy = 0; }
      paint(); }
    function paint() { const c = box.querySelector('canvas'); if (!c) return; const g = c.getContext('2d');
      const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#7EC8E8'); grd.addColorStop(.45, '#3D93C2'); grd.addColorStop(1, '#0E3A5A'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#ffffff55'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, H * .45 + Math.sin((x + dist) / 18) * 4); g.stroke(); g.lineWidth = 1;
      (gates || []).forEach(gt => { g.fillStyle = '#ffffff22'; g.fillRect(gt.x - 18, 0, 36, gt.top); g.fillRect(gt.x - 18, gt.top + GAP, 36, H - gt.top - GAP);
        for (let yy = gt.top - 14; yy > 0; yy -= 26) emoji(g, '🕊', gt.x, yy, 20);
        g.strokeStyle = '#E8EEF2'; for (let yy = gt.top + GAP + 14; yy < H; yy += 18) { g.beginPath(); g.moveTo(gt.x - 16, yy); g.lineTo(gt.x + 16, yy + 9); g.moveTo(gt.x + 16, yy); g.lineTo(gt.x - 16, yy + 9); g.stroke(); }
        g.fillStyle = '#E8553D'; g.beginPath(); g.arc(gt.x, gt.top + GAP + 10, 9, 0, 7); g.fill(); });
      { const nx = (gates || []).find(gt => gt.x + 20 >= X); c.dataset.y = Math.round(y); c.dataset.gap = nx ? Math.round(nx.top + GAP / 2) : ''; }   // 화면 시험용
      if (y != null) { g.save(); g.translate(X, y); g.rotate(Math.max(-.5, Math.min(.6, vy / 600))); g.scale(-1, 1); emoji(g, '🐬', 0, 0, 28); g.restore(); }
      const hud = box.querySelector('[data-hud]'); if (hud) hud.innerHTML = `<span>🌊 통과 ${passed} / ${GOAL}</span><span>최고 ${LS.get('game.dolphin', { best: 0 }).best}</span>`;
      const s = box.querySelector('[data-say]'); if (s) s.textContent = msg; }
    function draw() {
      box.innerHTML = `<div data-dolphin style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🐬 <b>돌고래 파도 넘기</b> — 화면을 누르면(스페이스) 돌고래가 뛰어올라요. 위의 갈매기 떼와 아래 그물 부표 사이 틈으로 지나가요. ${GOAL}개 넘으면 성공! 바다에서 돌고래를 만나면 배를 천천히, 멀리서 지켜봐요.</div>
        <div data-hud style="display:flex;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px"></div>
        <canvas width="${W}" height="${H}" style="width:100%;max-width:${W}px;margin:0 auto;border-radius:12px;touch-action:none;display:block"></canvas>
        <div style="text-align:center;font-weight:700;min-height:22px" data-say></div>
        ${!over ? '' : ended ? endCard(ended === 'win', `틈 ${passed}개를 지나왔어요`, ended === 'win' ? '멋진 점프! 다음엔 20개에 도전해요.' : '짧게 여러 번 눌러 높이를 맞춰요.', '↻ 다시 하기')
          : endCard(false, '돌고래와 파도를 넘어요', '누를 때마다 위로 뛰어요.', '▶ 시작')}</div>`;
      box.querySelector('canvas').addEventListener('pointerdown', e => { e.preventDefault(); jump(); });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = start;
      if (y == null) { y = H / 2; gates = []; passed = 0; }
      paint(); }
    const kd = e => { if (!box.isConnected || !box.querySelector('[data-dolphin]')) return removeEventListener('keydown', kd); if ((e.key === ' ' || e.key === 'ArrowUp') && !over) { e.preventDefault(); jump(); } };
    addEventListener('keydown', kd);
    draw();
    return () => { over = true; stop && stop(); removeEventListener('keydown', kd); };
  }

  HotGames.LIST.push(
    { id: 'school', ic: '🐟', name: '물고기 떼 키우기', desc: '새우를 먹고 떼를 길게! 버려진 그물은 피하고 비닐은 줍기', mount: schoolGame },
    { id: 'icebreak', ic: '🧊', name: '얼음 바다 항로 열기', desc: '쇄빙선으로 공을 튕겨 얼음을 모두 깨기', mount: iceGame },
    { id: 'dolphin', ic: '🐬', name: '돌고래 파도 넘기', desc: '눌러서 뛰어올라 갈매기 떼와 그물 사이 틈 지나기', mount: dolphinGame });
})();
