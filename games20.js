/* 🏖 갯벌 게임 4종 — 사용자 요청 2026-12-10 (PC · 휴대폰 앱 · 조황 수첩 공용, games19.js 뒤에 로드)
 * ① 🐚 조개 많이 캐기 ② 🦀 갯벌 속 돌게 잡기 ③ 🐟 짱뚱어 잡기(살금살금) ④ 🪱 갯지렁이 잡기(힘 조절)
 * HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴. 끝나면 onReward({ game, score, coins })
 * 기록은 이 기기 localStorage(game.clam / game.crab / game.mudskip / game.worm)에만. 결제·광고 없음. 그림은 글자 그림만.
 * 안전·규칙 안내: 물때 확인, 정해진 체험장에서만(마을 어장은 허락 없이 캐지 않기), 작은 것은 놓아주기, 장갑·장화.
 */
(function () {
  'use strict';
  if (!window.HotGames) return;
  const sfx = k => window.GameHub && GameHub.sfx && GameHub.sfx(k);
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const BTN = 'min-height:46px;border:0;border-radius:12px;font:700 15px inherit;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;color:#fff';
  const CARD = 'padding:10px 12px;border-radius:12px;background:var(--sea-soft,#1F3A50);line-height:1.55';
  const MUD = '#6B5A44', MUD2 = '#57493A';
  const reward = (cb, r) => { if (cb) try { cb(r); } catch (e) {} };
  const best = (key, score) => { const P = LS.get(key, { best: 0 }); const first = !P.best; P.best = Math.max(P.best, score); LS.set(key, P); return { P, first }; };
  // 공용 틀: 시계(performance.now)와 setInterval로만 움직여 화면이 가려져도 시간 계산이 맞게
  function loop(fn) { const t0 = performance.now(); const iv = setInterval(() => fn(performance.now() - t0), 50); return () => clearInterval(iv); }
  function endCard(ok, title, note, again) { return `<div style="${CARD};text-align:center"><b style="font-size:18px">${ok ? '🎉 ' : ''}${title}</b><div style="font-size:13px">${note}</div><div style="margin-top:6px"><button type="button" data-go style="${BTN};background:#E2572B;padding:0 20px">${again}</button></div></div>`; }

  /* ① 🐚 조개 많이 캐기 — 작은 숨구멍(∘∘) 칸을 두 번 파면 조개. 45초 안에 「돌아가기」를 눌러야 해요(물이 들어와요) */
  function clamGame(box, onReward) {
    const R = 5, C = 6, TOTAL = 45000, WARN = 28000;
    let cells, got = 0, baby = 0, over = true, stop = null, t = 0, msg = '', ended = null;
    function start() {
      const idx = Array.from({ length: R * C }, (_, i) => i).sort(() => Math.random() - .5);
      cells = Array.from({ length: R * C }, () => ({ k: 'mud', dig: 0 }));
      idx.slice(0, 12).forEach(i => cells[i] = { k: Math.random() < .25 ? 'baby' : 'clam', dig: 0 });
      idx.slice(12, 16).forEach(i => cells[i] = { k: 'empty', dig: 0 });   // 숨구멍처럼 보이지만 빈 구멍
      got = 0; baby = 0; over = false; ended = null; t = 0; msg = '작은 숨구멍(∘∘)이 있는 곳을 두 번 파 보세요!';
      draw(); stop && stop(); stop = loop(tick); }
    function tick(now) { if (over) return; t = now;
      if (t >= TOTAL) { over = true; stop(); ended = 'trapped'; sfx('lose'); reward(onReward, { game: 'clam', score: 0, coins: 0 }); return draw(); }
      if (t >= WARN && !msg.startsWith('⚠')) msg = '⚠ 물이 들어오기 시작했어요! 이제 돌아가요.';
      paint(); }
    function dig(i) { if (over) return; const c = cells[i]; if (c.dig >= 2) return; c.dig++; sfx('tick');
      if (c.dig === 2) { if (c.k === 'clam') { got++; msg = '바지락 한 개 캤어요! 🐚'; } else if (c.k === 'baby') { baby++; msg = '아기 조개는 다시 묻어 줘요. 크면 다시 만나요.'; } else if (c.k === 'empty') msg = '빈 구멍이었어요.'; else msg = '여긴 숨구멍이 없어요. 작은 구멍을 찾아요.'; }
      draw(); }
    function back() { if (over) return; over = true; stop(); ended = 'back';
      const s = got * 10 + (t < WARN ? 20 : 0), { first } = best('game.clam', s);
      reward(onReward, { game: 'clam', score: s, coins: got >= 6 ? (first ? 6 : 2) : got >= 3 ? 1 : 0 }); sfx(got >= 6 ? 'win' : 'tick'); draw(); }
    function paint() {
      const lvl = over ? 0 : Math.min(1, t / TOTAL), h = box.querySelector('[data-hud]');
      if (h) h.innerHTML = `<span>🐚 ${got}개</span><span>🌊 물 ${Math.round(lvl * 100)}%</span><span>⏱ ${Math.max(0, Math.ceil((TOTAL - t) / 1000))}초</span>`;
      const w = box.querySelector('[data-water]'); if (w) w.style.height = Math.round(lvl * 100) + '%';
      const s = box.querySelector('[data-say]'); if (s) s.textContent = msg; }
    function draw() {
      box.innerHTML = `<div data-clam style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🐚 <b>조개 많이 캐기</b> — 작은 <b>숨구멍(∘∘)</b>이 있는 칸을 두 번 파면 조개가 나와요. 물이 들어오기 전에 <b>🏃 돌아가기</b>! 물때표를 보고, 정해진 체험장에서만 캐요(마을 어장은 허락 없이 캐면 안 돼요).</div>
        <div data-hud style="display:flex;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px"></div>
        <div style="position:relative;border-radius:12px;overflow:hidden;background:${MUD}">
          <div data-water style="position:absolute;left:0;right:0;top:0;height:0;background:linear-gradient(#2C86B8,#4FA6D2cc);pointer-events:none"></div>
          <div style="position:relative;display:grid;grid-template-columns:repeat(${C},1fr);gap:4px;padding:6px">${(cells || Array(R * C).fill({ k: 'mud', dig: 0 })).map((c, i) => {
            const hint = c.dig === 0 && c.k !== 'mud' ? '∘∘' : '', shown = c.dig === 2 ? (c.k === 'clam' ? '🐚' : c.k === 'baby' ? '🔸' : '·') : c.dig === 1 ? '⛏' : hint;
            return `<button type="button" data-c="${i}" data-k="${c.k}" aria-label="갯벌 ${i + 1}" style="${BTN};min-height:48px;background:${c.dig ? MUD2 : '#7A6650'};font-size:${hint && !c.dig ? 13 : 22}px;color:#F2E6C9">${shown}</button>`; }).join('')}</div></div>
        <div style="text-align:center;font-weight:700;min-height:22px" data-say></div>
        ${!over ? `<button type="button" data-back style="${BTN};background:#1D8A5B">🏃 돌아가기</button>` : ended === 'back' ? endCard(got >= 6, `조개 ${got}개를 들고 무사히 돌아왔어요`, `아기 조개 ${baby}개는 놓아줬어요. 집에 가면 바닷물에 담가 해감해요.`, '↻ 다시 하기')
          : ended === 'trapped' ? endCard(false, '물에 갇힐 뻔했어요!', '갯벌은 물이 들어오는 속도가 빨라요. 물이 들기 시작하면 바로 나와요.', '↻ 다시 하기')
          : endCard(false, '물이 빠진 갯벌로 가 볼까요?', '숨구멍을 찾아 조개를 캐요.', '▶ 시작')}</div>`;
      box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => dig(+b.dataset.c));
      const bk = box.querySelector('[data-back]'); if (bk) bk.onclick = back;
      const go = box.querySelector('[data-go]'); if (go) go.onclick = start;
      paint(); }
    draw();
    return () => { over = true; stop && stop(); };
  }

  /* ② 🦀 갯벌 속 돌게 잡기 — 돌을 뒤집으면 돌게가 잠깐 나와요. 도망가기 전에 눌러 잡아요. 장갑·집게를 꼭! 30초 */
  function crabGame(box, onReward) {
    const N = 8, TOTAL = 30000;
    let rocks, got = 0, ran = 0, hearts = 3, glove = false, over = true, ended = null, stop = null, t = 0, msg = '';
    function start() { rocks = Array.from({ length: N }, () => ({ s: 'rock', crab: Math.random() < .55, until: 0 })); got = 0; ran = 0; hearts = 3; over = false; ended = null; t = 0;
      msg = glove ? '🧤 장갑과 집게 준비 완료! 돌을 뒤집어 봐요.' : '맨손이에요… 돌게 집게발은 아파요!'; draw(); stop && stop(); stop = loop(tick); }
    function tick(now) { if (over) return; t = now;
      rocks.forEach(r => { if (r.s === 'crab' && t > r.until) { r.s = 'gone'; r.until = t + 900; ran++; msg = '앗, 돌게가 옆걸음으로 도망갔어요! 💨'; }
        else if ((r.s === 'gone' || r.s === 'empty' || r.s === 'got') && t > r.until) { r.s = 'rock'; r.crab = Math.random() < .55; } });
      if (t >= TOTAL) return finish('time');
      paint(); }
    function tap(i) { if (over) return; const r = rocks[i];
      if (r.s === 'rock') { if (r.crab) { r.s = 'crab'; r.until = t + Math.max(650, 1300 - t / 40); msg = '돌게다! 빨리 잡아요!'; } else { r.s = 'empty'; r.until = t + 700; msg = '아무도 없네요. 돌은 제자리에 덮어 둬요.'; } sfx('tick'); }
      else if (r.s === 'crab') { r.s = 'got'; r.until = t + 700; got++;
        if (!glove) { hearts--; msg = '아야! 맨손이라 집게발에 물렸어요. 장갑·집게를 써요.'; sfx('lose'); if (hearts <= 0) return finish('hurt'); }
        else { msg = '집게로 쏙! 돌게를 잡았어요 🦀'; sfx('win'); } }
      paint(); }
    function finish(why) { over = true; stop && stop(); ended = why; const s = why === 'hurt' ? 0 : got * 10, { first } = best('game.crab', s);
      reward(onReward, { game: 'crab', score: s, coins: why !== 'hurt' && got >= 8 ? (first ? 6 : 2) : why !== 'hurt' && got >= 4 ? 1 : 0 }); draw(); }
    function paint() {
      const h = box.querySelector('[data-hud]'); if (h) h.innerHTML = `<span>🦀 ${got}마리</span><span>💨 도망 ${ran}</span><span>${glove ? '🧤 장갑' : '✋ 맨손 ' + '❤️'.repeat(Math.max(0, hearts))}</span><span>⏱ ${Math.max(0, Math.ceil((TOTAL - t) / 1000))}초</span>`;
      box.querySelectorAll('[data-r]').forEach(b => { const r = rocks ? rocks[+b.dataset.r] : { s: 'rock' }; b.dataset.s = r.s; b.textContent = r.s === 'crab' ? '🦀' : r.s === 'got' ? '✨' : r.s === 'gone' ? '💨' : r.s === 'empty' ? '·' : '🪨'; b.style.background = r.s === 'crab' ? '#8A2A2D' : r.s === 'rock' ? '#566270' : MUD2; });
      const s = box.querySelector('[data-say]'); if (s) s.textContent = msg; }
    function draw() {
      box.innerHTML = `<div data-crab style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🦀 <b>갯벌 속 돌게 잡기</b> — 돌(🪨)을 눌러 뒤집으면 돌게가 잠깐 나와요. <b>도망가기 전에 눌러 잡아요.</b> 맨손이면 집게발에 물려요 — 시작 전에 <b>🧤 장갑·집게</b>를 챙기세요. 뒤집은 돌은 꼭 제자리에!</div>
        <div data-hud style="display:flex;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px"></div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:8px;border-radius:12px;background:${MUD}">${Array.from({ length: N }, (_, i) => `<button type="button" data-r="${i}" aria-label="돌 ${i + 1}" style="${BTN};height:72px;font-size:34px;background:#566270">🪨</button>`).join('')}</div>
        <div style="text-align:center;font-weight:700;min-height:22px" data-say></div>
        ${over ? `<label style="display:flex;gap:8px;align-items:center;justify-content:center;font-weight:700"><input type="checkbox" data-glove ${glove ? 'checked' : ''}> 🧤 장갑과 집게 챙기기</label>` + (ended === 'hurt' ? endCard(false, '집게발에 너무 많이 물렸어요', '돌게는 작아도 집게 힘이 세요. 장갑을 끼고 집게로 잡아요.', '↻ 다시 하기')
          : ended === 'time' ? endCard(got >= 8, `돌게 ${got}마리를 잡았어요`, `도망간 돌게 ${ran}마리. 뒤집은 돌을 제자리에 두면 돌게 집이 지켜져요.`, '↻ 다시 하기')
          : endCard(false, '썰물 갯벌의 돌 밑을 살펴봐요', '30초 동안 몇 마리 잡을까요?', '▶ 시작')) : ''}</div>`;
      box.querySelectorAll('[data-r]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); tap(+b.dataset.r); }));
      const gl = box.querySelector('[data-glove]'); if (gl) gl.onchange = () => { glove = gl.checked; };
      const go = box.querySelector('[data-go]'); if (go) go.onclick = start;
      paint(); }
    draw();
    return () => { over = true; stop && stop(); };
  }

  /* ③ 🐟 짱뚱어 잡기 — 「살금살금」을 누르고 있으면 다가가요. 짱뚱어가 이쪽을 볼 때(👀) 움직이면 구멍으로 쏙! 세 마리 잡기 */
  function mudskipGame(box, onReward) {
    const NEED = 3, TOTAL = 60000;
    let dist = 0, caught = 0, misses = 0, phase = '', phaseUntil = 0, holding = false, over = true, ended = null, stop = null, t = 0, msg = '';
    const nextPhase = () => { if (phase === 'feed') { phase = 'alert'; phaseUntil = t + 450; } else if (phase === 'alert') { phase = 'look'; phaseUntil = t + 900 + Math.random() * 700; } else { phase = 'feed'; phaseUntil = t + 1300 + Math.random() * 1600; } };
    function start() { dist = 0; caught = 0; misses = 0; phase = 'feed'; phaseUntil = 1500; holding = false; over = false; ended = null; t = 0; msg = '짱뚱어가 먹이를 먹을 때 살금살금 다가가요.'; draw(); stop && stop(); stop = loop(tick); }
    function tick(now) { if (over) return; const dt = now - t; t = now;
      if (t >= phaseUntil) nextPhase();
      if (holding) { if (phase === 'look') { misses++; dist = Math.max(0, dist - 30); holding = false; msg = '들켰어요! 짱뚱어가 구멍으로 쏙 숨었어요. (멈춰 있어야 해요)'; sfx('lose'); if (misses >= 3) return finish('miss'); }
        else { dist = Math.min(100, dist + dt * 0.045); if (dist >= 100) { caught++; dist = 0; msg = `잡았다! 짱뚱어 ${caught}마리 🐟`; sfx('win'); phase = 'feed'; phaseUntil = t + 1500; if (caught >= NEED) return finish('win'); } } }
      if (t >= TOTAL) return finish('time');
      paint(); }
    function finish(why) { over = true; holding = false; stop && stop(); ended = why; const s = caught * 40 + (why === 'win' ? Math.max(0, Math.round((TOTAL - t) / 1000)) : 0), { first } = best('game.mudskip', s);
      reward(onReward, { game: 'mudskip', score: s, coins: why === 'win' ? (first ? 6 : 2) : caught ? 1 : 0 }); sfx(why === 'win' ? 'win' : 'tick'); draw(); }
    function paint() {
      const h = box.querySelector('[data-hud]'); if (h) h.innerHTML = `<span>🐟 ${caught} / ${NEED}</span><span>👀 들킴 ${misses} / 3</span><span>⏱ ${Math.max(0, Math.ceil((TOTAL - (over ? TOTAL : t)) / 1000))}초</span>`;
      const fish = box.querySelector('[data-fish]'); if (fish) { fish.textContent = phase === 'look' ? '👀🐟' : phase === 'alert' ? '❗🐟' : '🐟〰'; fish.dataset.phase = phase || ''; }
      const me = box.querySelector('[data-me]'); if (me) me.style.left = `calc(${Math.round(dist * .78)}% )`;
      const s = box.querySelector('[data-say]'); if (s) s.textContent = msg;
      const b = box.querySelector('[data-hold]'); if (b) b.style.background = holding ? '#1D8A5B' : '#2A4650'; }
    function hold(on) { if (over) return; holding = on; paint(); }
    function draw() {
      box.innerHTML = `<div data-mud style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🐟 <b>짱뚱어 잡기</b> — <b>「살금살금」을 누르고 있으면</b> 다가가요. 짱뚱어가 <b>❗ 하고 이쪽을 보면(👀)</b> 바로 손을 떼고 멈춰요. 움직이다 들키면 구멍으로 쏙! 세 마리 잡으면 성공. 스페이스 키를 눌러도 돼요.</div>
        <div data-hud style="display:flex;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px"></div>
        <div style="position:relative;height:110px;border-radius:12px;background:linear-gradient(${MUD},${MUD2});overflow:hidden">
          <div data-me style="position:absolute;left:0;bottom:16px;font-size:34px;transition:left .05s">🧒</div>
          <div data-fish style="position:absolute;right:10px;bottom:22px;font-size:30px">🐟〰</div>
          <div style="position:absolute;right:8px;bottom:6px;font-size:12px;color:#F2E6C9">구멍 ⚫</div></div>
        <div style="text-align:center;font-weight:700;min-height:22px" data-say></div>
        ${!over ? `<button type="button" data-hold style="${BTN};min-height:64px;font-size:18px;background:#2A4650">🤫 살금살금 (누르고 있기)</button>`
          : ended === 'win' ? endCard(true, `짱뚱어 ${NEED}마리를 잡았어요!`, '짱뚱어는 갯벌 위를 뛰어다니는 물고기예요. 놀라면 구멍으로 숨어요.', '↻ 다시 하기')
          : ended === 'miss' ? endCard(false, '너무 많이 들켰어요', '짱뚱어가 이쪽을 볼 땐 꼼짝 말고 멈춰요.', '↻ 다시 하기')
          : ended === 'time' ? endCard(false, `시간이 다 됐어요 — ${caught}마리`, '먹이를 먹을 때만 조금씩 다가가요.', '↻ 다시 하기')
          : endCard(false, '물 빠진 갯벌에 짱뚱어가 나왔어요', '들키지 않게 다가가 볼까요?', '▶ 시작')}</div>`;
      const hb = box.querySelector('[data-hold]'); if (hb) { hb.addEventListener('pointerdown', e => { e.preventDefault(); hold(true); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => hb.addEventListener(ev, () => hold(false))); }
      const go = box.querySelector('[data-go]'); if (go) go.onclick = start;
      paint(); }
    const kd = e => { if (!box.isConnected || !box.querySelector('[data-mud]')) { removeEventListener('keydown', kd); removeEventListener('keyup', ku); return; } if (e.key === ' ') { e.preventDefault(); if (!e.repeat) hold(true); } };
    const ku = e => { if (e.key === ' ') hold(false); };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    draw();
    return () => { over = true; stop && stop(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
  }

  /* ④ 🪱 갯지렁이 잡기 — 꾹 누르고 있으면 힘이 올라가요. 초록 칸에서 손을 떼면 쏙! 너무 세면 끊어지고, 약하면 쏙 들어가요. 8마리 */
  function wormGame(box, onReward) {
    const N = 8;
    let i = 0, ok = 0, broke = 0, slip = 0, power = 0, holding = false, zone = [55, 75], over = true, ended = null, stop = null, t = 0, msg = '', speed = .06;
    const newWorm = () => { const lo = 45 + Math.random() * 30 | 0; zone = [lo, lo + 14 + (Math.random() * 6 | 0)]; power = 0; speed = .05 + i * .006; };
    function start() { i = 0; ok = 0; broke = 0; slip = 0; holding = false; over = false; ended = null; t = 0; newWorm(); msg = '구멍에서 나온 갯지렁이를 살살 당겨요.'; draw(); stop && stop(); stop = loop(tick); }
    function tick(now) { if (over) return; const dt = now - t; t = now;
      if (holding) { power += dt * speed; if (power >= 100) { holding = false; broke++; msg = '툭! 너무 세게 당겨 끊어졌어요. 끊긴 미끼는 금방 상해요.'; sfx('lose'); next(); } }
      paint(); }
    function release() { if (over || !holding) return; holding = false;
      if (power >= zone[0] && power <= zone[1]) { ok++; msg = '쏙! 갯지렁이를 통째로 잡았어요 🪱'; sfx('win'); }
      else if (power < zone[0]) { slip++; msg = '살짝 약했어요. 갯지렁이가 구멍 속으로 쏙 들어갔어요.'; sfx('tick'); }
      else { broke++; msg = '조금 셌어요. 반쯤 끊어졌어요.'; sfx('lose'); }
      next(); }
    function next() { i++; if (i >= N) return finish(); newWorm(); paint(); }
    function finish() { over = true; stop && stop(); ended = true; const s = ok * 15, { first } = best('game.worm', s);
      reward(onReward, { game: 'worm', score: s, coins: ok >= 5 ? (first ? 6 : 2) : ok >= 3 ? 1 : 0 }); sfx(ok >= 5 ? 'win' : 'tick'); draw(); }
    function paint() {
      const h = box.querySelector('[data-hud]'); if (h) h.innerHTML = `<span>🪱 ${ok}마리</span><span>✂️ 끊어짐 ${broke}</span><span>↩ 놓침 ${slip}</span><span>${Math.min(i + 1, N)} / ${N}</span>`;
      const z = box.querySelector('[data-zone]'); if (z) { z.style.left = zone[0] + '%'; z.style.width = (zone[1] - zone[0]) + '%'; }
      const p = box.querySelector('[data-power]'); if (p) { p.style.width = Math.min(100, power) + '%'; p.dataset.power = Math.round(power); }
      const w = box.querySelector('[data-wormpic]'); if (w) w.textContent = power > zone[1] ? '🪱〰〰❗' : power > 20 ? '🪱〰〰' : '⚫🪱';
      const s = box.querySelector('[data-say]'); if (s) s.textContent = msg;
      const b = box.querySelector('[data-pull]'); if (b) b.style.background = holding ? '#1D8A5B' : '#2A4650'; }
    function hold(on) { if (over) return; if (on) { holding = true; paint(); } else release(); }
    function draw() {
      box.innerHTML = `<div data-worm style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🪱 <b>갯지렁이 잡기</b> — 낚시하기 전에 미끼를 구해요! <b>꾹 누르고 있으면</b> 당기는 힘이 올라가요. <b>초록 칸</b>에서 손을 떼면 통째로 쏙. 세면 끊어지고, 약하면 구멍으로 들어가요. 장갑을 끼고, 필요한 만큼만 잡아요.</div>
        <div data-hud style="display:flex;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px"></div>
        <div style="height:80px;border-radius:12px;background:linear-gradient(${MUD},${MUD2});display:grid;place-items:center;font-size:34px" data-wormpic>⚫🪱</div>
        <div style="position:relative;height:26px;border-radius:13px;background:#2A3440;overflow:hidden">
          <div data-zone style="position:absolute;top:0;bottom:0;background:#1D8A5B88"></div>
          <div data-power style="position:absolute;left:0;top:6px;bottom:6px;width:0;border-radius:7px;background:#F5C46B"></div></div>
        <div style="text-align:center;font-weight:700;min-height:22px" data-say></div>
        ${!over ? `<button type="button" data-pull style="${BTN};min-height:64px;font-size:18px;background:#2A4650">✊ 꾹 당기기 (누르고 있다가 떼기)</button>`
          : ended ? endCard(ok >= 5, `갯지렁이 ${ok}마리를 모았어요`, `끊어짐 ${broke} · 놓침 ${slip}. 미끼는 시원한 곳에 두고, 남으면 갯벌에 돌려줘요.`, '↻ 다시 하기')
          : endCard(false, '낚시 가기 전, 갯벌에서 미끼 구하기', '힘 조절이 중요해요!', '▶ 시작')}</div>`;
      const pb = box.querySelector('[data-pull]'); if (pb) { pb.addEventListener('pointerdown', e => { e.preventDefault(); hold(true); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => pb.addEventListener(ev, () => hold(false))); }
      const go = box.querySelector('[data-go]'); if (go) go.onclick = start;
      paint(); }
    const kd = e => { if (!box.isConnected || !box.querySelector('[data-worm]')) { removeEventListener('keydown', kd); removeEventListener('keyup', ku); return; } if (e.key === ' ') { e.preventDefault(); if (!e.repeat) hold(true); } };
    const ku = e => { if (e.key === ' ') hold(false); };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    draw();
    return () => { over = true; stop && stop(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
  }

  HotGames.LIST.push(
    { id: 'clam', ic: '🐚', name: '조개 많이 캐기', desc: '숨구멍을 찾아 조개를 캐고 물 들기 전에 돌아오기', mount: clamGame },
    { id: 'crab', ic: '🦀', name: '갯벌 속 돌게 잡기', desc: '돌을 뒤집어 돌게를 재빨리! 장갑·집게 필수', mount: crabGame },
    { id: 'mudskip', ic: '🐟', name: '짱뚱어 잡기', desc: '짱뚱어가 볼 땐 멈춰! 살금살금 다가가기', mount: mudskipGame },
    { id: 'worm', ic: '🪱', name: '갯지렁이 잡기', desc: '낚시 미끼 구하기 — 힘 조절해서 통째로 쏙', mount: wormGame });
})();
