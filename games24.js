/* 🎮 오늘의 새 게임 3종 — 2026-12-17 매일 업데이트(허락 3번 「게임·웹툰·이야기(매일)」, 게임은 매일 2~3개)
 * ① 🐟 어종 칸 채우기(숫자 칸 채우기형 — 가로·세로·굵은 칸에 같은 어종 한 번씩) ② 🗼 등대 불빛 기억하기(순서 기억형) ③ 🖼 바다 그림 로직(숫자 그림 퍼즐형)
 * 장르 규칙만 빌리고 그림·이름은 모두 이 앱 것(글자 그림). HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴.
 * 끝나면 onReward({ game, score, coins }). 기록은 이 기기 localStorage(game.fishgrid / game.lightmem / game.piclogic)에만. 결제·광고 없음.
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
  function endCard(ok, title, note, again) { return `<div style="${CARD};text-align:center"><b style="font-size:18px">${ok ? '🎉 ' : ''}${title}</b><div style="font-size:13px">${note}</div><div style="margin-top:6px"><button type="button" data-go style="${BTN};background:#E2572B;padding:0 20px">${again}</button></div></div>`; }
  const lvButtons = (LV, lv, open, label, best) => `<div style="display:flex;gap:6px;flex-wrap:wrap">${LV.map((L, i) => `<button type="button" data-lv="${i}" ${i > open ? 'disabled' : ''} style="${BTN};min-height:38px;padding:0 12px;background:${i === lv ? '#E2572B' : '#2A4650'};${i > open ? 'opacity:.45' : ''}">${label(L, i)}${best[i] != null ? ` · ${best[i]}` : ''}</button>`).join('')}</div>`;

  /* ① 🐟 어종 칸 채우기 — 가로줄·세로줄·굵은 칸 안에 같은 어종이 한 번씩만. 빈칸을 누르고 아래에서 어종을 골라요(숫자 키도 돼요).
   *    정답이 여러 개여도 규칙만 맞으면 통과. 겹치는 칸은 빨갛게 보여요. */
  function gridGame(box, onReward) {
    const P = LS.get('game.fishgrid', { open: 0, best: {} });
    const LV = [{ n: 4, br: 2, bc: 2, blank: 6 }, { n: 4, br: 2, bc: 2, blank: 10 }, { n: 6, br: 2, bc: 3, blank: 18 }];
    const SYM = ['🐟', '🐙', '🦑', '🦀', '🐡', '🦐'];
    let lv = Math.min(P.open, LV.length - 1), L, given, cur, sel = -1, over = true, ended = null, t0 = 0, sec = 0, hint = 0;
    function make(L) { const { n, br, bc } = L, g = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) g.push((bc * (r % br) + (r / br | 0) + c) % n);
      const sym = shuffle([...Array(n).keys()]);
      const rows = [], cols = [];
      shuffle([...Array(n / br).keys()]).forEach(b => shuffle([...Array(br).keys()]).forEach(k => rows.push(b * br + k)));
      shuffle([...Array(n / bc).keys()]).forEach(b => shuffle([...Array(bc).keys()]).forEach(k => cols.push(b * bc + k)));
      const out = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out.push(sym[g[rows[r] * n + cols[c]]]); return out; }
    function clash(k) { const { n, br, bc } = L, v = cur[k]; if (v < 0) return false; const r = k / n | 0, c = k % n;
      for (let j = 0; j < n * n; j++) { if (j === k || cur[j] !== v) continue; const r2 = j / n | 0, c2 = j % n;
        if (r2 === r || c2 === c || ((r2 / br | 0) === (r / br | 0) && (c2 / bc | 0) === (c / bc | 0))) return true; } return false; }
    function start(i) { lv = i; L = LV[lv]; const sol = make(L), hide = new Set(shuffle([...Array(L.n * L.n).keys()]).slice(0, L.blank));
      given = sol.map((v, k) => !hide.has(k)); cur = sol.map((v, k) => hide.has(k) ? -1 : v); sel = [...hide][0]; over = false; ended = null; hint = 0; t0 = Date.now(); draw(); }
    function put(v) { if (over || sel < 0 || given[sel]) return; cur[sel] = cur[sel] === v ? -1 : v; sfx('tick');
      if (cur.every(x => x >= 0) && cur.every((x, k) => !clash(k))) return finish(); draw(); }
    function finish() { over = true; ended = 'win'; sec = Math.round((Date.now() - t0) / 1000);
      const firstWin = P.best[lv] == null; P.best[lv] = P.best[lv] == null ? sec : Math.min(P.best[lv], sec); P.open = Math.max(P.open, Math.min(LV.length - 1, lv + 1)); LS.set('game.fishgrid', P);
      reward(onReward, { game: 'fishgrid', score: Math.max(20, 150 + lv * 120 - sec), coins: firstWin ? 5 : 1 }); sfx('win'); draw(); }
    function draw() {
      const n = L ? L.n : 0, fz = n > 4 ? 22 : 30;
      box.innerHTML = `<div style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🐟 <b>어종 칸 채우기</b> — 가로줄·세로줄·굵은 칸 안에 <b>같은 어종이 한 번씩만</b> 들어가요. 빈칸을 누르고 아래에서 어종을 골라요(숫자 키·화살표도 돼요).</div>
        ${lvButtons(LV, lv, P.open, (X, i) => `${i + 1}단계 ${X.n}×${X.n}`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '초'])))}
        ${L && !over ? `<div style="display:grid;grid-template-columns:repeat(${n},1fr);gap:0;border:3px solid #BFE6F5;border-radius:8px;overflow:hidden;background:#0A2436">${cur.map((v, k) => { const r = k / n | 0, c = k % n, bad = clash(k);
            return `<button type="button" data-k="${k}" data-v="${v}" style="aspect-ratio:1;padding:0;font-size:${fz}px;cursor:pointer;touch-action:manipulation;border:0;border-right:${(c + 1) % L.bc === 0 ? 3 : 1}px solid ${(c + 1) % L.bc === 0 ? '#BFE6F5' : '#2D5070'};border-bottom:${(r + 1) % L.br === 0 ? 3 : 1}px solid ${(r + 1) % L.br === 0 ? '#BFE6F5' : '#2D5070'};background:${k === sel ? '#2C7FA8' : bad ? '#7A2B2B' : given[k] ? '#16334A' : '#0E2236'}">${v >= 0 ? SYM[v] : ''}</button>`; }).join('')}</div>
          <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${SYM.slice(0, n).map((s, i) => `<button type="button" data-s="${i}" style="${BTN};width:52px;font-size:26px;background:#1F6C80">${s}<small style="display:block;font-size:10px">${i + 1}</small></button>`).join('')}</div>
          <div style="text-align:center;font-size:13px;opacity:.8">진하게 칠해진 칸은 처음부터 있던 칸이라 바꿀 수 없어요. 빨간 칸은 겹친 곳이에요.</div>` : ''}
        ${over ? (ended === 'win' ? endCard(true, `${lv + 1}단계 완성! ${sec}초`, '줄마다 한 번씩, 정리 끝! 배 위 아이스박스도 이렇게 칸칸이 정리하면 좋아요.', lv + 1 < LV.length ? '다음 단계 ▶' : '↻ 다시 하기')
          : endCard(false, '같은 어종이 겹치지 않게 칸을 채워요', '단계를 고르고 시작해요.', '▶ 시작')) : ''}</div>`;
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (!given[+b.dataset.k]) { sel = +b.dataset.k; draw(); } });
      box.querySelectorAll('[data-s]').forEach(b => b.onclick = () => put(+b.dataset.s));
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv); }
    const kd = e => { if (over || !L || !box.isConnected) return; const n = L.n, d = +e.key;
      if (d >= 1 && d <= n) { e.preventDefault(); return put(d - 1); }
      const mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key];
      if (mv) { e.preventDefault(); let k = sel; for (let s = 0; s < n * n; s++) { k = (k + mv + n * n) % (n * n); if (!given[k]) break; } sel = k; draw(); } };
    addEventListener('keydown', kd); draw();
    return () => { over = true; removeEventListener('keydown', kd); };
  }

  /* ② 🗼 등대 불빛 기억하기 — 등대 네 개가 차례로 반짝여요. 본 순서 그대로 눌러요. 맞히면 한 개씩 길어져요.
   *    1단계 5개 · 2단계 7개 · 3단계 9개까지 이어 가면 통과. 키보드 1~4도 돼요. */
  function lightGame(box, onReward) {
    const P = LS.get('game.lightmem', { open: 0, best: {} }), LV = [5, 7, 9];
    const LAMP = [['🔴', '#E8553D', '빨간 등대'], ['🟢', '#3DBE6A', '초록 등대'], ['🟡', '#F2C230', '노란 등대'], ['🔵', '#3A8DE0', '파란 등대']];
    let lv = Math.min(P.open, LV.length - 1), seq = [], pos = 0, showing = false, over = true, ended = null, lit = -1, timers = [], msg = '';
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    function start(i) { clear(); lv = i; seq = []; lit = -1; over = false; ended = null; msg = ''; next(); }
    function next() { seq.push(Math.random() * 4 | 0); pos = 0; showing = true; msg = `${seq.length}번째 — 잘 보세요!`; draw();
      const gap = Math.max(380, 700 - seq.length * 30);
      seq.forEach((v, i) => { timers.push(setTimeout(() => { lit = v; sfx('tick'); paint(); }, 500 + i * gap)); timers.push(setTimeout(() => { lit = -1; paint(); }, 500 + i * gap + gap * 0.6)); });
      timers.push(setTimeout(() => { showing = false; msg = '이제 같은 순서로 눌러요!'; paint(); }, 500 + seq.length * gap)); }
    function press(v) { if (over || showing) return; lit = v; paint(); timers.push(setTimeout(() => { lit = -1; paint(); }, 180));
      if (seq[pos] !== v) { sfx('lose'); return finish(false); }
      pos++; sfx('tick');
      if (pos === seq.length) { if (seq.length >= LV[lv]) return finish(true); msg = '맞았어요! 하나 더 늘어나요.'; paint(); timers.push(setTimeout(next, 700)); } }
    function finish(ok) { over = true; clear(); ended = ok ? 'win' : 'lose'; const got = ok ? seq.length : seq.length - 1;
      if (ok) { const firstWin = P.best[lv] == null; P.best[lv] = Math.max(P.best[lv] || 0, got); P.open = Math.max(P.open, Math.min(LV.length - 1, lv + 1)); LS.set('game.lightmem', P);
        reward(onReward, { game: 'lightmem', score: got * 30 + lv * 60, coins: firstWin ? 5 : 1 }); sfx('win'); }
      else reward(onReward, { game: 'lightmem', score: got * 10, coins: 0 });
      draw(); }
    function paint() { box.querySelectorAll('[data-l]').forEach(b => { const i = +b.dataset.l; b.style.filter = lit === i ? 'brightness(1.6)' : 'brightness(.55)'; b.style.transform = lit === i ? 'scale(1.06)' : 'none'; b.disabled = showing; });
      const m = box.querySelector('[data-msg]'); if (m) m.textContent = msg;
      const h = box.querySelector('[data-hud]'); if (h) h.innerHTML = `<span>🗼 목표 ${LV[lv]}개</span><span>지금 ${seq.length}개</span><span>${showing ? '👀 보는 중' : '👆 누를 차례'}</span>`; }
    function draw() {
      box.innerHTML = `<div style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🗼 <b>등대 불빛 기억하기</b> — 밤바다 등대 네 개가 차례로 반짝여요. <b>본 순서 그대로</b> 눌러요. 맞힐 때마다 하나씩 길어져요(키보드 1~4).</div>
        ${lvButtons(LV, lv, P.open, (X, i) => `${i + 1}단계 ${X}개`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '개'])))}
        ${!over ? `<div data-hud style="display:flex;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px;border-radius:14px;background:#06101E">${LAMP.map((L, i) => `<button type="button" data-l="${i}" aria-label="${L[2]}" style="${BTN};height:96px;font-size:40px;background:${L[1]};transition:filter .12s,transform .12s">🗼<small style="display:block;font-size:11px">${i + 1}</small></button>`).join('')}</div>
          <div data-msg style="text-align:center;font-weight:800;min-height:22px"></div>` : ''}
        ${over ? (ended === 'win' ? endCard(true, `${lv + 1}단계 — ${seq.length}개 모두 기억!`, '실제 바다의 등대·등부표도 색과 깜빡임으로 길을 알려 줘요.', lv + 1 < LV.length ? '다음 단계 ▶' : '↻ 다시 하기')
          : ended === 'lose' ? endCard(false, `${Math.max(0, seq.length - 1)}개까지 기억했어요`, `목표는 ${LV[lv]}개예요. 색 이름을 속으로 말하며 외워 봐요.`, '↻ 다시 하기')
          : endCard(false, '반짝이는 순서를 기억해요', '단계를 고르고 시작해요.', '▶ 시작')) : ''}</div>`;
      box.querySelectorAll('[data-l]').forEach(b => b.onclick = () => press(+b.dataset.l));
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv);
      paint(); }
    const kd = e => { const d = +e.key; if (!over && box.isConnected && d >= 1 && d <= 4) { e.preventDefault(); press(d - 1); } };
    addEventListener('keydown', kd); draw();
    return () => { over = true; clear(); removeEventListener('keydown', kd); };
  }

  /* ③ 🖼 바다 그림 로직 — 줄 옆 숫자는 「칠할 칸이 몇 개씩 이어져 있는지」예요. 숫자대로 칸을 칠하면 바다 그림이 나타나요.
   *    ✖ 표시로 비울 칸을 적어 둘 수 있어요. 틀린 칸이 있어도 끝까지 맞추면 통과. */
  function logicGame(box, onReward) {
    const P = LS.get('game.piclogic', { open: 0, best: {} });
    const LV = [
      ['물고기', '🐟', ['00000', '01101', '11111', '01101', '00000']],
      ['돛단배', '⛵', ['00100', '00110', '00111', '11111', '01110']],
      ['닻', '⚓', ['00100', '01110', '00100', '10101', '01110']],
      ['오징어', '🦑', ['001100', '011110', '011110', '111111', '010010', '101101']],
    ];
    let lv = Math.min(P.open, LV.length - 1), pic, n, mark, xMode = false, over = true, ended = null, t0 = 0, sec = 0;
    const runs = a => { const r = []; let c = 0; a.forEach(v => { if (v) c++; else if (c) { r.push(c); c = 0; } }); if (c) r.push(c); return r.length ? r : [0]; };
    function start(i) { lv = i; pic = LV[lv][2].map(s => s.split('').map(Number)); n = pic.length; mark = pic.map(r => r.map(() => 0)); xMode = false; over = false; ended = null; t0 = Date.now(); draw(); }
    function tap(r, c) { if (over) return; const v = mark[r][c]; mark[r][c] = xMode ? (v === 2 ? 0 : 2) : (v === 1 ? 0 : 1); sfx('tick');
      if (pic.every((row, y) => row.every((p, x) => (p === 1) === (mark[y][x] === 1)))) return finish(); draw(); }
    function finish() { over = true; ended = 'win'; sec = Math.round((Date.now() - t0) / 1000);
      const firstWin = P.best[lv] == null; P.best[lv] = P.best[lv] == null ? sec : Math.min(P.best[lv], sec); P.open = Math.max(P.open, Math.min(LV.length - 1, lv + 1)); LS.set('game.piclogic', P);
      reward(onReward, { game: 'piclogic', score: Math.max(20, 120 + lv * 80 - sec), coins: firstWin ? 5 : 1 }); sfx('win'); draw(); }
    function draw() {
      let grid = '';
      if (pic && !over) { const rowC = pic.map(runs), colC = pic[0].map((_, x) => runs(pic.map(r => r[x]))), fz = n > 5 ? 12 : 14;
        const done = (line, clue) => runs(line.map(v => v === 1 ? 1 : 0)).join() === clue.join();
        grid = `<div style="display:grid;grid-template-columns:64px repeat(${n},1fr);gap:3px;padding:6px;border-radius:10px;background:#0A2436">
          <div></div>${colC.map((cl, x) => `<div style="text-align:center;font-size:${fz}px;line-height:1.2;color:${done(mark.map(r => r[x]), cl) ? '#7CE0A0' : '#BFE6F5'}">${cl.join('<br>')}</div>`).join('')}
          ${mark.map((row, y) => `<div style="display:flex;align-items:center;justify-content:flex-end;gap:4px;font-size:${fz}px;padding-right:4px;color:${done(row, rowC[y]) ? '#7CE0A0' : '#BFE6F5'}">${rowC[y].join(' ')}</div>${row.map((v, x) => `<button type="button" data-r="${y}" data-c="${x}" data-m="${v}" style="aspect-ratio:1;border:0;border-radius:4px;padding:0;font-size:18px;cursor:pointer;touch-action:manipulation;background:${v === 1 ? '#F2C230' : '#1B3550'};color:#E8553D">${v === 2 ? '✖' : ''}</button>`).join('')}`).join('')}</div>`; }
      box.innerHTML = `<div style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🖼 <b>바다 그림 로직</b> — 줄 옆 숫자는 <b>칠할 칸이 몇 개씩 이어져 있는지</b>예요(「1 2」는 1칸, 띄고, 2칸). 숫자대로 칠하면 그림이 나타나요. 맞은 줄의 숫자는 초록색이 돼요.</div>
        ${lvButtons(LV, lv, P.open, (X, i) => `${i + 1}. ${over && P.best[i] != null ? X[1] : '❔'}`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '초'])))}
        ${grid}
        ${pic && !over ? `<button type="button" data-x style="${BTN};background:${xMode ? '#E2572B' : '#2A4650'}">${xMode ? '✖ 비움 표시 켜짐 — 누르면 칠하기로' : '🖌 칠하는 중 — 눌러서 ✖ 비움 표시로'}</button>` : ''}
        ${over ? (ended === 'win' ? endCard(true, `${LV[lv][1]} ${LV[lv][0]} 완성! ${sec}초`, '숫자만 보고 그림을 찾았어요.', lv + 1 < LV.length ? '다음 그림 ▶' : '↻ 다시 하기')
          : endCard(false, '숫자를 보고 바다 그림을 찾아요', '그림을 고르고 시작해요. 무슨 그림인지는 완성하면 보여요!', '▶ 시작')) : ''}</div>`;
      box.querySelectorAll('[data-r]').forEach(b => b.onclick = () => tap(+b.dataset.r, +b.dataset.c));
      const xb = box.querySelector('[data-x]'); if (xb) xb.onclick = () => { xMode = !xMode; draw(); };
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv); }
    draw();
    return () => { over = true; };
  }

  HotGames.LIST.push(
    { id: 'fishgrid', ic: '🐟', name: '어종 칸 채우기', desc: '가로·세로·굵은 칸에 같은 어종이 한 번씩 — 3단계', mount: gridGame },
    { id: 'lightmem', ic: '🗼', name: '등대 불빛 기억하기', desc: '반짝인 순서 그대로 누르기 — 5·7·9개', mount: lightGame },
    { id: 'piclogic', ic: '🖼', name: '바다 그림 로직', desc: '줄 옆 숫자대로 칸을 칠해 숨은 바다 그림 찾기 — 4장', mount: logicGame });
})();
