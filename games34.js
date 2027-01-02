/* 🎮 오늘의 새 게임 3종 — 2027-01-02 매일 업데이트(허락 3번 「게임·웹툰·이야기(매일)」, 게임은 매일 2~3개)
 * ① 🗺️ 어장 나누기(숫자만큼 네모로 나누는 논리형) ② 🌊 밀물 썰물 채우기(두 가지로 채우는 논리형) ③ 🪨 물수제비 뜨기(각도·힘 맞추기)
 * 장르 규칙만 빌리고 그림·이름은 모두 이 앱 것(글자 그림). HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴.
 * ①②는 답이 하나뿐인 문제만 냄. 끝나면 onReward({ game, score, coins }). 기록은 이 기기 localStorage(game.seaplot / game.ebbflow / game.skipstone)에만. 결제·광고 없음.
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
  const btn = (attr, txt, off) => `<button type="button" ${attr} ${off ? 'disabled' : ''} style="${BTN};padding:0 14px;background:#2A4650;${off ? 'opacity:.45' : ''}">${txt}</button>`;
  const go = (ended, over, lv, LV, card) => ended ? card(lv + 1 < LV.length ? '다음 단계' : '새 문제') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : '';
  const sec = t0 => Math.round((Date.now() - t0) / 1000);
  const points = (lv, s, hint) => Math.max(30, 90 + lv * 60 - hint * 20 - Math.min(40, s / 15 | 0));

  /* ① 🗺️ 어장 나누기 — 바다를 네모로 나눠요. 네모마다 숫자가 하나, 숫자 = 칸 수. */
  const COLORS = ['#1F6C8A', '#2E7D5B', '#8A5A2E', '#6A4C93', '#A0443E', '#3F6FB0', '#7A7A2E', '#2E8C8C', '#8C4A74', '#4E6B3A', '#B0702E', '#4A5A9A'];
  const cellsOf = (n, y, x, h, w) => { const o = []; for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) o.push((y + a) * n + x + b); return o; };
  function plotSolve(n, clue, cap) { // 첫 빈칸이 늘 다음 네모의 왼쪽 위 → 빠짐없이 셈. 너무 오래 걸리면 null
    const own = Array(n * n).fill(-1), out = [], cur = []; let node = 0;
    (function dfs() { if (out.length >= cap || ++node > 60000) return; const k = own.indexOf(-1); if (k < 0) { out.push(cur.map(r => r.slice())); return; }
      const y = k / n | 0, x = k % n; for (let w = 1; x + w <= n && own[k + w - 1] < 0; w++) for (let h = 1; y + h <= n; h++) { const c = cellsOf(n, y, x, h, w); if (c.some(q => own[q] >= 0)) break; const nums = c.filter(q => clue[q]); if (nums.length > 1) break; if (!nums.length || clue[nums[0]] !== w * h) continue;
        c.forEach(q => own[q] = 1); cur.push([y, x, h, w]); dfs(); cur.pop(); c.forEach(q => own[q] = -1); } })();
    return node > 60000 ? null : out; }
  function plotMake(n, max) {
    for (;;) { const own = Array(n * n).fill(-1), rects = []; let ok = true;
      for (let k; (k = own.indexOf(-1)) >= 0;) { const y = k / n | 0, x = k % n, o = []; for (let w = 1; x + w <= n && own[k + w - 1] < 0; w++) for (let h = 1; y + h <= n && w * h <= max; h++) if (w * h > 1) o.push([y, x, h, w]); if (!o.length) { ok = false; break; } const r = pick(o); cellsOf(n, ...r).forEach(q => own[q] = rects.length); rects.push(r); }
      if (!ok) continue;
      for (let t = 0; t < 12; t++) { const clue = Array(n * n).fill(0); rects.forEach(r => { const c = cellsOf(n, ...r); clue[pick(c)] = c.length; }); const a = plotSolve(n, clue, 2); if (a && a.length === 1) return { n, clue, sol: a[0] }; } } }
  function plotGame(box, onReward) {
    const KEY = 'game.seaplot', P = LS.get(KEY, { open: 0, best: {} }), LV = [[4, 6], [5, 6], [6, 8], [7, 9]];
    let lv = Math.min(P.open, LV.length - 1), Q = null, rs = [], a = -1, hint = 0, t0 = 0, used = 0, over = true, ended = false, msg = '';
    const same = (p, q) => p.join() === q.join(), at = k => rs.findIndex(r => cellsOf(Q.n, ...r).includes(k)), good = r => { const c = cellsOf(Q.n, ...r).filter(q => Q.clue[q]); return c.length === 1 && Q.clue[c[0]] === r[2] * r[3]; };
    function start(i) { lv = i; Q = plotMake(...LV[lv]); rs = []; a = -1; hint = 0; t0 = Date.now(); over = false; ended = false; msg = '네모의 한쪽 모서리 칸을 누르고, 맞은편 모서리 칸을 눌러요.'; draw(); }
    function add(r) { const c = new Set(cellsOf(Q.n, ...r)); rs = rs.filter(q => !cellsOf(Q.n, ...q).some(k => c.has(k))); rs.push(r); }
    function check() { if (rs.length !== Q.sol.length || !rs.every(r => Q.sol.some(s => same(s, r)))) return; over = true; ended = true; used = sec(t0); const f = finishRec(KEY, P, lv, LV, used + hint * 30); reward(onReward, { game: 'seaplot', score: points(lv, used, hint), coins: f ? 5 : 1 }); sfx('win'); }
    function tap(k) { if (over) return; const n = Q.n;
      if (a < 0) { const i = at(k); if (i >= 0) { rs.splice(i, 1); msg = '어장을 지웠어요. 다시 나눠 봐요.'; } else { a = k; msg = '맞은편 모서리 칸을 눌러요. 같은 칸을 누르면 취소예요.'; } sfx('tick'); return draw(); }
      if (a === k) { a = -1; msg = '취소했어요.'; return draw(); }
      const y = Math.min(a / n | 0, k / n | 0), x = Math.min(a % n, k % n), r = [y, x, Math.abs((a / n | 0) - (k / n | 0)) + 1, Math.abs(a % n - k % n) + 1]; a = -1; add(r); msg = good(r) ? `${r[2] * r[3]}칸 어장이에요.` : `${r[2] * r[3]}칸이에요. 숫자 하나만 들어가고, 칸 수와 같아야 해요.`; sfx('tick'); check(); draw(); }
    function help() { if (over) return; const r = Q.sol.find(s => !rs.some(q => same(q, s))); if (!r) return; hint++; a = -1; add(r); msg = '도움: 맞는 어장 하나를 나눴어요.'; check(); draw(); }
    function draw() { let g = '';
      if (Q) { const n = Q.n; for (let k = 0; k < n * n; k++) { const i = at(k), r = rs[i], y = k / n | 0, x = k % n, bad = r && !good(r), L = '3px solid #F2E6C9', T = '1px solid #2E5468';
        const bd = r ? `border-top:${y === r[0] ? L : T};border-left:${x === r[1] ? L : T};border-bottom:${y === r[0] + r[2] - 1 ? L : T};border-right:${x === r[1] + r[3] - 1 ? L : T}` : `border:${T}`, ci = r ? Q.clue.slice(0, 1 + cellsOf(n, ...r).find(q => Q.clue[q]) || 1).filter(Boolean).length : 0;
        g += `<button type="button" data-k="${k}" ${over ? 'disabled' : ''} aria-label="${y + 1}줄 ${x + 1}칸${Q.clue[k] ? ', 숫자 ' + Q.clue[k] : ''}${r ? ', 나눈 어장' : ''}" style="min-width:0;aspect-ratio:1;${bd};background:${a === k ? '#FFD166' : bad ? '#7A2E2E' : r ? COLORS[ci % COLORS.length] : '#123049'};color:${a === k ? '#2A2010' : '#fff'};font:800 ${n > 6 ? 17 : 20}px inherit;padding:0;cursor:pointer;opacity:1;touch-action:manipulation">${Q.clue[k] || ''}</button>`; } }
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🗺️ 바다를 <b>네모난 어장</b>으로 모두 나눠요. 어장마다 <b>숫자가 하나씩</b> 들어가고, 숫자는 그 어장의 <b>칸 수</b>예요.</div>
        ${lvButtons(LV, lv, P.open, L => `${L[0]}×${L[0]}`, bestTxt(P, '초'))}
        ${Q ? `<div style="text-align:center;font-weight:800">나눈 어장 ${rs.length} / ${Q.sol.length}</div>
        <div style="display:grid;grid-template-columns:repeat(${Q.n},minmax(0,1fr));width:100%;max-width:400px;justify-self:center">${g}</div>
        <div style="text-align:center;font-size:13px;min-height:20px" aria-live="polite">${msg}</div>
        ${over ? '' : `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${btn('data-clear', '모두 지우기')}${btn('data-help', '💡 도움(점수 -20)')}</div>`}` : ''}
        ${go(ended, over, lv, LV, t => endCard(true, '어장을 모두 나눴어요!', `${used}초${hint ? ` · 도움 ${hint}번` : ''}. 진짜 바다에도 마을이 함께 가꾸는 어장이 있어요. 표시가 있는 곳에서는 잡지 않고, 미리 물어봐요.`, t))}</div>`;
      wire(box, { '[data-k]': b => tap(+b.dataset.k), '[data-help]': help, '[data-clear]': () => { rs = []; a = -1; msg = '모두 지웠어요.'; draw(); }, '[data-lv]': b => { if (over) { lv = +b.dataset.lv; ended = false; Q = null; draw(); } }, '[data-go]': () => start(ended && lv + 1 < LV.length ? lv + 1 : lv) }); }
    draw();
    return () => { over = true; };
  }
  const wire = (box, m) => Object.entries(m).forEach(([q, f]) => box.querySelectorAll(q).forEach(b => b.onclick = () => f(b)));

  /* ② 🌊 밀물 썰물 채우기 — 줄마다 밀물·썰물이 같은 수, 같은 것이 셋 이어지지 않게. 값: 0 빈칸 · 1 밀물 · 2 썰물 */
  const rowMemo = {};
  const rowsOf = n => rowMemo[n] || (rowMemo[n] = [...Array(1 << n).keys()].map(m => [...Array(n).keys()].map(i => (m >> i & 1) + 1)).filter(r => r.filter(v => v === 1).length === n / 2 && !r.some((v, i) => i > 1 && v === r[i - 1] && v === r[i - 2])));
  function tideSolve(n, give, cap, mix) { const out = [], g = [], R = [...Array(n).keys()].map(y => rowsOf(n).filter(r => r.every((v, x) => !give[y * n + x] || give[y * n + x] === v)));
    (function dfs(y) { if (out.length >= cap) return; if (y === n) { out.push(g.flat()); return; }
      for (const r of mix ? shuffle(R[y]) : R[y]) { let ok = true; for (let x = 0; ok && x < n; x++) { if (y > 1 && g[y - 1][x] === r[x] && g[y - 2][x] === r[x]) ok = false; else { let c = 1; for (let k = 0; k < y; k++) if (g[k][x] === r[x]) c++; if (c > n / 2) ok = false; } } if (!ok) continue; g.push(r); dfs(y + 1); g.pop(); if (out.length >= cap) return; } })(0);
    return out; }
  function tideMake(n, keep) { const sol = tideSolve(n, Array(n * n).fill(0), 1, true)[0], give = sol.slice(); let left = n * n;
    for (const k of shuffle([...Array(n * n).keys()])) { if (left <= keep) break; give[k] = 0; if (tideSolve(n, give, 2).length === 1) left--; else give[k] = sol[k]; } return { n, give, sol }; }
  function tideGame(box, onReward) {
    const KEY = 'game.ebbflow', P = LS.get(KEY, { open: 0, best: {} }), LV = [[4, 6, '4×4'], [6, 16, '6×6'], [6, 11, '6×6 어려움'], [8, 24, '8×8']];
    let lv = Math.min(P.open, LV.length - 1), Q = null, v = [], hint = 0, t0 = 0, used = 0, over = true, ended = false, msg = '';
    function start(i) { lv = i; Q = tideMake(LV[lv][0], LV[lv][1]); v = Q.give.slice(); hint = 0; t0 = Date.now(); over = false; ended = false; msg = '빈칸을 누르면 밀물 → 썰물 → 빈칸으로 바뀌어요.'; draw(); }
    function bad() { const n = Q.n, s = new Set(), line = c => { c.forEach((k, i) => { if (i > 1 && v[k] && v[k] === v[c[i - 1]] && v[k] === v[c[i - 2]]) [k, c[i - 1], c[i - 2]].forEach(q => s.add(q)); }); [1, 2].forEach(t => { const a = c.filter(k => v[k] === t); if (a.length > n / 2) a.forEach(q => s.add(q)); }); }; for (let i = 0; i < n; i++) { line([...Array(n).keys()].map(x => i * n + x)); line([...Array(n).keys()].map(y => y * n + i)); } return s; }
    function check() { if (v.some(x => !x)) return; if (v.join() !== Q.sol.join()) { msg = '다 채웠지만 규칙에 안 맞는 줄이 있어요(빨간 칸).'; return; } over = true; ended = true; used = sec(t0); const f = finishRec(KEY, P, lv, LV, used + hint * 30); reward(onReward, { game: 'ebbflow', score: points(lv, used, hint), coins: f ? 5 : 1 }); sfx('win'); }
    function tap(k) { if (over || Q.give[k]) return; v[k] = (v[k] + 1) % 3; msg = bad().size ? '빨간 칸을 살펴봐요. 셋이 이어졌거나 한쪽이 너무 많아요.' : ''; sfx('tick'); check(); draw(); }
    function help() { if (over) return; let k = v.findIndex((x, i) => x && x !== Q.sol[i]); if (k < 0) k = v.indexOf(0); if (k < 0) return; hint++; v[k] = Q.sol[k]; msg = `도움: ${(k / Q.n | 0) + 1}줄 ${k % Q.n + 1}칸은 ${v[k] === 1 ? '밀물' : '썰물'}이에요.`; check(); draw(); }
    function draw() { const n = Q && Q.n, b = Q ? bad() : null;
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🌊 모든 칸을 <b>밀물 ▲</b>과 <b>썰물 ▼</b>로 채워요. 가로줄·세로줄마다 <b>둘의 수가 같고</b>, 같은 것이 <b>셋 이어지면 안 돼요.</b></div>
        ${lvButtons(LV, lv, P.open, L => L[2], bestTxt(P, '초'))}
        ${Q ? `<div style="text-align:center;font-weight:800">남은 칸 ${v.filter(x => !x).length}</div>
        <div style="display:grid;grid-template-columns:repeat(${n},minmax(0,1fr));gap:4px;width:100%;max-width:400px;justify-self:center">${v.map((x, k) => `<button type="button" data-k="${k}" ${over ? 'disabled' : ''} aria-label="${(k / n | 0) + 1}줄 ${k % n + 1}칸, ${['빈칸', '밀물', '썰물'][x]}${Q.give[k] ? ', 정해진 칸' : ''}" style="min-width:0;aspect-ratio:1;border-radius:9px;border:3px solid ${b.has(k) ? '#FF7A6B' : Q.give[k] ? '#F2E6C9' : 'transparent'};background:${['#123049', '#2E8DB8', '#C9A66B'][x]};color:${x === 2 ? '#2A2010' : '#fff'};font:800 ${n > 6 ? 16 : 20}px inherit;padding:0;cursor:pointer;opacity:1;touch-action:manipulation">${['', '▲', '▼'][x]}</button>`).join('')}</div>
        <div style="text-align:center;font-size:13px;min-height:20px" aria-live="polite">${msg}</div>
        ${over ? '' : `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${btn('data-clear', '처음부터')}${btn('data-help', '💡 도움(점수 -20)')}</div>`}` : ''}
        ${go(ended, over, lv, LV, t => endCard(true, '물때가 딱 맞았어요!', `${used}초${hint ? ` · 도움 ${hint}번` : ''}. 우리 바다는 보통 하루에 두 번쯤 밀물과 썰물이 바뀌어요. 갯벌에 가기 전엔 물때표부터 봐요.`, t))}</div>`;
      wire(box, { '[data-k]': q => tap(+q.dataset.k), '[data-help]': help, '[data-clear]': () => { v = Q.give.slice(); msg = '처음으로 돌아왔어요.'; draw(); }, '[data-lv]': q => { if (over) { lv = +q.dataset.lv; ended = false; Q = null; draw(); } }, '[data-go]': () => start(ended && lv + 1 < LV.length ? lv + 1 : lv) }); }
    draw();
    return () => { over = true; };
  }

  /* ③ 🪨 물수제비 뜨기 — 움직이는 눈금을 두 번 멈춰 각도(20도쯤)와 힘(초록 자리)을 맞춰요. 다섯 번 던져 튄 수를 모음. */
  const hops = (ang, pow, wave) => Math.max(0, Math.round(12 - Math.abs(ang - 20) * .55 - Math.abs(pow - 80) * .14 - wave));   // ang 0~60도 · pow 0~100 · wave 물결(0~3)
  const sweep = (ms, period) => { const t = ms % period / period; return t < .5 ? t * 2 : 2 - t * 2; };   // 0→1→0
  function skipGame(box, onReward) {
    const KEY = 'game.skipstone', P = LS.get(KEY, { open: 0, best: {} }), LV = [['잔잔한 물', 2600, 0, 24], ['살랑 바람', 2000, 1, 26], ['빠른 손', 1500, 1, 27], ['잔물결', 1300, 2, 28]], N = 5;
    let lv = Math.min(P.open, LV.length - 1), st = 'idle', ang = 0, throws = [], t0 = 0, iv = 0, tm = 0, msg = '', on = true, win = false;
    const val = () => sweep(performance.now() - t0, LV[lv][1]), sum = () => throws.reduce((a, b) => a + b, 0);
    function phase(s) { st = s; t0 = performance.now(); draw(); }
    function start(i) { lv = i; throws = []; msg = '20도쯤에서 멈춰요!'; phase('ang'); }
    function stop() { if (st === 'ang') { ang = val() * 60; msg = `각도 ${ang.toFixed(0)}도! 이제 힘을 초록 자리에서 멈춰요.`; sfx('tick'); phase('pow'); }
      else if (st === 'pow') { const pw = val() * 100, h = hops(ang, pw, LV[lv][2]); throws.push(h); sfx(h > 5 ? 'win' : 'tick'); msg = `${h ? `통통통! ${h}번 튀었어요.` : '퐁당! 바로 가라앉았어요.'} ${Math.abs(ang - 20) > 6 ? (ang > 20 ? '각도를 더 눕혀요.' : '각도를 조금 더 세워요.') : Math.abs(pw - 80) > 15 ? (pw < 80 ? '조금 더 세게!' : '힘을 조금 빼요.') : '딱 좋아요!'}`; phase('show'); tm = setTimeout(() => { if (on) throws.length < N ? phase('ang') : finish(); }, 1300); } }
    function finish() { win = sum() >= LV[lv][3]; const first = P.best[lv] == null; if (win) { P.best[lv] = Math.max(P.best[lv] || 0, sum()); P.open = Math.max(P.open, Math.min(LV.length - 1, lv + 1)); LS.set(KEY, P); } reward(onReward, { game: 'skipstone', score: sum() * 4 + (win ? lv * 20 : 0), coins: win ? (first ? 5 : 1) : 0 }); sfx(win ? 'win' : 'tick'); st = 'end'; draw(); }
    function draw() { const G = { ang: ['각도', 60, 20, 6, '도'], pow: ['힘', 100, 80, 12, ''] }[st], h = throws[throws.length - 1] || 0, play = st !== 'idle' && st !== 'end';
      const sea = st === 'show' ? [...Array(h).keys()].map(i => { const x = 40 + i * 300 / Math.max(6, h), w = 300 / Math.max(6, h); return `<path d="M${x} 78 q${w / 2} ${-44 + i * 2.6} ${w} 0" fill="none" stroke="#F2E6C9" stroke-width="2" stroke-dasharray="4 4"/><ellipse cx="${x}" cy="80" rx="11" ry="3" fill="none" stroke="#BFE8FF" stroke-width="2"/>`; }).join('') + `<text x="${40 + h * 300 / Math.max(6, h)}" y="74" font-size="20" text-anchor="middle">${h ? '🪨' : '💦'}</text>` : '<text x="24" y="74" font-size="22">🧒</text><text x="46" y="66" font-size="14">🪨</text>';
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🪨 납작한 돌을 물 위로 통통! 움직이는 눈금을 <b>두 번 멈춰</b> 각도와 힘을 맞춰요. 다섯 번 던져 <b>목표만큼</b> 튀면 성공이에요.</div>
        ${lvButtons(LV, lv, P.open, L => L[0], bestTxt(P, '번'))}
        ${st === 'idle' ? '' : `<div style="text-align:center;font-weight:800">던진 돌 ${throws.length} / ${N} · 튄 수 ${sum()} / 목표 ${LV[lv][3]}</div>
        <svg viewBox="0 0 380 120" style="width:100%;max-width:440px;justify-self:center;border-radius:12px;display:block" role="img" aria-label="잔잔한 바닷가"><rect width="380" height="80" fill="#8FC7DE"/><rect y="78" width="380" height="42" fill="#1F6C8A"/><path d="M0 78 h34 l10 42 h-44z" fill="#DCC79A"/><path d="M90 98 h40 M210 106 h50 M300 94 h34" stroke="#5AA7C4" stroke-width="2"/>${sea}</svg>
        ${G ? `<div style="display:grid;gap:4px;max-width:440px;width:100%;justify-self:center"><div style="display:flex;justify-content:space-between;font-size:13px"><b>${G[0]}</b><span>초록 자리에서 멈춰요${G[4] ? ` (${G[2]}도쯤)` : ''}</span></div><div style="position:relative;height:30px;border-radius:9px;background:#123049;overflow:hidden"><i style="position:absolute;top:0;bottom:0;left:${(G[2] - G[3]) / G[1] * 100}%;width:${G[3] * 2 / G[1] * 100}%;background:#2E7D5B"></i><i data-mk style="position:absolute;top:0;bottom:0;width:6px;margin-left:-3px;left:0;background:#FFD166"></i></div></div>` : ''}
        <div style="text-align:center;font-size:13px;min-height:20px" aria-live="polite">${msg}</div>`}
        ${play ? `<button type="button" data-stop ${G ? '' : 'disabled'} style="${BTN};background:#E2572B;min-height:58px;font-size:18px;${G ? '' : 'opacity:.45'}">${st === 'ang' ? '각도 멈추기' : st === 'pow' ? '던지기!' : '통통통…'}</button>` : ''}
        ${st === 'end' ? endCard(win, win ? '물수제비 성공!' : '조금만 더!', `모두 ${sum()}번 튀었어요(목표 ${LV[lv][3]}번). 진짜 바닷가에서는 사람·새·배가 없는 잔잔한 물에서만, 어른과 함께 해요.`, win && lv + 1 < LV.length ? '다음 단계' : '다시 던지기') : st === 'idle' ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      wire(box, { '[data-stop]': stop, '[data-lv]': b => { if (!play) { lv = +b.dataset.lv; st = 'idle'; draw(); } }, '[data-go]': () => start(st === 'end' && win && lv + 1 < LV.length ? lv + 1 : lv) }); }
    iv = setInterval(() => { const m = box.querySelector('[data-mk]'); if (m) m.style.left = val() * 100 + '%'; }, 30);
    const key = e => { if (e.code === 'Space' && (st === 'ang' || st === 'pow') && box.isConnected && !/INPUT|TEXTAREA|BUTTON/.test((e.target || {}).tagName || '')) { e.preventDefault(); stop(); } }; addEventListener('keydown', key);
    draw();
    return () => { on = false; clearInterval(iv); clearTimeout(tm); removeEventListener('keydown', key); };
  }

  HotGames._g34 = { plotMake, plotSolve, tideMake, tideSolve, hops, sweep };   // 시험용
  HotGames.LIST.push(
    { id: 'seaplot', ic: '🗺️', name: '어장 나누기', desc: '숫자만큼 네모로 바다 나누기 — 4단계', mount: plotGame },
    { id: 'ebbflow', ic: '🌊', name: '밀물 썰물 채우기', desc: '같은 물이 셋 이어지지 않게 채우기 — 4단계', mount: tideGame },
    { id: 'skipstone', ic: '🪨', name: '물수제비 뜨기', desc: '각도와 힘을 맞춰 돌을 통통 — 4단계', mount: skipGame });
})();
