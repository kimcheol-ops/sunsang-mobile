/* 🎮 오늘의 새 게임 3종 — 2027-01-01 매일 업데이트(허락 3번 「게임·웹툰·이야기(매일)」, 게임은 매일 2~3개)
 * ① 🟠 배마다 부표 하나(짝지어 놓는 논리형) ② 🗼 등대 높이 세우기(보이는 개수로 높이 맞히기) ③ 🐾 갈매기 발자국(이어지는 숫자 길 찾기)
 * 장르 규칙만 빌리고 그림·이름은 모두 이 앱 것(글자 그림). HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴.
 * 문제는 모두 답이 하나뿐인 것만 냄. 끝나면 onReward({ game, score, coins }). 기록은 이 기기 localStorage(game.boatbuoy / game.towers / game.footpath)에만. 결제·광고 없음.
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
  const btn = (attr, txt, off) => `<button type="button" ${attr} ${off ? 'disabled' : ''} style="${BTN};padding:0 14px;background:#2A4650;${off ? 'opacity:.45' : ''}">${txt}</button>`;
  const go = (ended, over, lv, LV, card) => ended ? card(lv + 1 < LV.length ? '다음 단계' : '새 문제') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : '';
  const sec = t0 => Math.round((Date.now() - t0) / 1000);
  const points = (lv, s, hint) => Math.max(30, 90 + lv * 60 - hint * 20 - Math.min(40, s / 15 | 0));

  /* ① 🟠 배마다 부표 하나 — 배의 위·아래·왼쪽·오른쪽 한 칸에 부표를 하나씩. 부표끼리는 대각선으로도 닿지 않고, 줄 옆 숫자만큼만. */
  function buoySolve(n, boats, row, col, cap) { // 답(부표 칸 모음)을 cap개까지 찾음
    const isBoat = new Set(boats), out = new Map(), on = new Set(), r = Array(n).fill(0), c = Array(n).fill(0);
    const opts = boats.map(b => { const y = b / n | 0, x = b % n; return [[y - 1, x], [y + 1, x], [y, x - 1], [y, x + 1]].filter(([a, d]) => a >= 0 && d >= 0 && a < n && d < n && !isBoat.has(a * n + d)).map(([a, d]) => a * n + d); });
    const ord = boats.map((_, i) => i).sort((a, b) => opts[a].length - opts[b].length); let node = 0;
    (function dfs(i) { if (out.size >= cap || ++node > 60000) return; if (i === ord.length) { const s = [...on].sort((a, b) => a - b); out.set(s.join(), s); return; }
      for (const k of opts[ord[i]]) { const y = k / n | 0, x = k % n; if (on.has(k) || r[y] >= row[y] || c[x] >= col[x]) continue; let hit = false; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if (x + dx >= 0 && x + dx < n && on.has((y + dy) * n + x + dx)) hit = true; if (hit) continue;
        on.add(k); r[y]++; c[x]++; dfs(i + 1); on.delete(k); r[y]--; c[x]--; } })(0);
    return node > 60000 ? null : [...out.values()]; }
  function buoyMake(n, m) {
    for (;;) { const sol = [], boats = []; let ok = true;
      for (const k of shuffle([...Array(n * n).keys()])) { if (sol.length === m) break; const y = k / n | 0, x = k % n; if (sol.every(s => Math.max(Math.abs((s / n | 0) - y), Math.abs(s % n - x)) > 1)) sol.push(k); } if (sol.length < m) continue;
      for (const s of sol) { const y = s / n | 0, x = s % n, o = [[y - 1, x], [y + 1, x], [y, x - 1], [y, x + 1]].filter(([a, d]) => a >= 0 && d >= 0 && a < n && d < n).map(([a, d]) => a * n + d).filter(k => !sol.includes(k) && !boats.includes(k)); if (!o.length) { ok = false; break; } boats.push(pick(o)); } if (!ok) continue;
      const row = Array(n).fill(0), col = Array(n).fill(0); sol.forEach(s => { row[s / n | 0]++; col[s % n]++; });
      const a = buoySolve(n, boats, row, col, 2); if (a && a.length === 1) return { n, boats, row, col, sol: a[0] }; } }
  function buoyGame(box, onReward) {
    const KEY = 'game.boatbuoy', P = LS.get(KEY, { open: 0, best: {} }), LV = [[5, 5], [6, 7], [7, 10], [8, 12]];
    let lv = Math.min(P.open, LV.length - 1), Q = null, v = [], hint = 0, t0 = 0, used = 0, over = true, ended = false, msg = '';   // v: 0 빈 바다 · 1 부표 · 2 물결 표시
    function start(i) { lv = i; Q = buoyMake(...LV[lv]); v = Array(Q.n * Q.n).fill(0); hint = 0; t0 = Date.now(); over = false; ended = false; msg = '바다를 누르면 🟠 부표 → ✕ 표시 → 빈 바다로 바뀌어요.'; draw(); }
    const on = () => v.flatMap((x, k) => x === 1 ? [k] : []);
    function clash() { const n = Q.n, a = on(), s = new Set(); a.forEach((p, i) => a.slice(i + 1).forEach(q => { if (Math.max(Math.abs((p / n | 0) - (q / n | 0)), Math.abs(p % n - q % n)) < 2) { s.add(p); s.add(q); } })); return s; }
    function check() { const a = on(); if (a.join() !== Q.sol.join()) { if (a.length >= Q.boats.length) msg = '부표 수는 채웠지만 아직 안 맞는 곳이 있어요. 숫자와 겹친 부표를 살펴봐요.'; return; }
      over = true; ended = true; used = sec(t0); const f = finishRec(KEY, P, lv, LV, used + hint * 30); reward(onReward, { game: 'boatbuoy', score: points(lv, used, hint), coins: f ? 5 : 1 }); sfx('win'); }
    function tap(k) { if (over || Q.boats.includes(k)) return; v[k] = (v[k] + 1) % 3; msg = clash().size ? '부표끼리 닿았어요. 대각선도 한 칸 띄워요.' : ''; sfx('tick'); check(); draw(); }
    function help() { if (over) return; const wrong = on().find(k => !Q.sol.includes(k)), miss = Q.sol.find(k => v[k] !== 1); hint++; if (wrong != null) { v[wrong] = 2; msg = '도움: 잘못 놓은 부표를 걷어 냈어요.'; } else if (miss != null) { v[miss] = 1; msg = '도움: 맞는 자리에 부표를 놓았어요.'; } check(); draw(); }
    function draw() {
      const n = Q && Q.n, bad = Q ? clash() : null, num = (have, want, k) => `<div data-num="${k}" style="display:grid;place-items:center;font:800 15px inherit;color:${have > want ? '#FF7A6B' : have === want ? '#8FE3B8' : '#DDEBF2'}">${want}</div>`;
      let g = ''; if (Q) { g = '<div></div>' + Q.col.map((w, x) => num(on().filter(k => k % n === x).length, w, 'c' + x)).join(''); for (let y = 0; y < n; y++) { g += num(on().filter(k => (k / n | 0) === y).length, Q.row[y], 'r' + y); for (let x = 0; x < n; x++) { const k = y * n + x, b = Q.boats.includes(k);
        g += `<button type="button" data-k="${k}" ${over || b ? 'disabled' : ''} aria-label="${y + 1}줄 ${x + 1}칸, ${b ? '배' : ['빈 바다', '부표', '부표 없음 표시'][v[k]]}" style="min-width:0;aspect-ratio:1;border:${bad.has(k) ? '3px solid #FF7A6B' : '1px solid #3B6478'};border-radius:7px;background:${b ? '#35586B' : '#123049'};color:#8FB6C8;font-size:${n > 6 ? 18 : 22}px;padding:0;cursor:pointer;opacity:1;touch-action:manipulation">${b ? '⛵' : ['', '🟠', '✕'][v[k]]}</button>`; } } }
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🟠 배(⛵)마다 바로 옆(위·아래·왼쪽·오른쪽) 바다에 <b>부표를 하나씩</b> 띄워요. 부표끼리는 <b>대각선으로도 닿으면 안 돼요.</b> 숫자는 그 줄에 있는 부표 수예요.</div>
        ${lvButtons(LV, lv, P.open, L => `배 ${L[1]}척`, bestTxt(P, '초'))}
        ${Q ? `<div style="text-align:center;font-weight:800">띄운 부표 ${on().length} / ${Q.boats.length}</div>
        <div style="display:grid;grid-template-columns:24px repeat(${n},minmax(0,1fr));gap:3px;width:100%;max-width:440px;justify-self:center">${g}</div>
        <div style="text-align:center;font-size:13px;min-height:20px" aria-live="polite">${msg}</div>
        ${over ? '' : `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${btn('data-clear', '모두 걷기')}${btn('data-help', '💡 도움(점수 -20)')}</div>`}` : ''}
        ${go(ended, over, lv, LV, a => endCard(true, '부표를 모두 제자리에!', `${used}초${hint ? ` · 도움 ${hint}번` : ''}. 진짜 바다의 부표는 뱃길과 그물 자리를 알려 줘요. 배를 묶거나 옮기지 않아요.`, a))}</div>`;
      wire({ '[data-k]': b => tap(+b.dataset.k), '[data-help]': help, '[data-clear]': () => { v.fill(0); msg = '부표를 모두 걷었어요.'; draw(); }, '[data-lv]': b => { if (over) { lv = +b.dataset.lv; ended = false; Q = null; draw(); } }, '[data-go]': () => start(ended && lv + 1 < LV.length ? lv + 1 : lv) }); }
    const wire = m => Object.entries(m).forEach(([q, f]) => box.querySelectorAll(q).forEach(b => b.onclick = () => f(b)));
    draw();
    return () => { over = true; };
  }

  /* ② 🗼 등대 높이 세우기 — 가로·세로에 1~n층이 한 번씩. 가장자리 숫자는 그쪽에서 보이는 등대 수(높은 등대가 뒤의 낮은 등대를 가림). */
  const seen = a => { let m = 0, c = 0; a.forEach(v => { if (v > m) { m = v; c++; } }); return c; };
  const permMemo = {};
  const perms = n => permMemo[n] || (permMemo[n] = (function f(a) { return a.length < 2 ? [a] : a.flatMap((v, i) => f(a.filter((_, j) => j !== i)).map(r => [v, ...r])); })([...Array(n).keys()].map(i => i + 1)));
  const colOf = (g, n, x) => [...Array(n).keys()].map(y => g[y * n + x]), rowOf = (g, n, y) => g.slice(y * n, y * n + n);
  function towerClues(g, n) { const I = [...Array(n).keys()]; return { t: I.map(x => seen(colOf(g, n, x))), b: I.map(x => seen(colOf(g, n, x).reverse())), l: I.map(y => seen(rowOf(g, n, y))), r: I.map(y => seen(rowOf(g, n, y).reverse())) }; }
  function towerSolve(n, C, give, cap) { const out = [], g = [];
    const R = [...Array(n).keys()].map(y => perms(n).filter(p => (!C.l[y] || seen(p) === C.l[y]) && (!C.r[y] || seen(p.slice().reverse()) === C.r[y]) && p.every((v, x) => !give[y * n + x] || give[y * n + x] === v)));
    (function dfs(y) { if (out.length >= cap) return; if (y === n) { for (let x = 0; x < n; x++) { const c = colOf(g, n, x); if (C.t[x] && seen(c) !== C.t[x] || C.b[x] && seen(c.reverse()) !== C.b[x]) return; } out.push(g.slice()); return; }
      for (const p of R[y]) { let ok = true; for (let x = 0; ok && x < n; x++) { for (let k = 0; k < y; k++) if (g[k * n + x] === p[x]) { ok = false; break; } if (ok && C.t[x]) { let m = 0, c = 0; for (let k = 0; k <= y; k++) { const v = k < y ? g[k * n + x] : p[x]; if (v > m) { m = v; c++; } } if (c > C.t[x] || (m === n && c !== C.t[x])) ok = false; } } if (!ok) continue; g.length = y * n; g.push(...p); dfs(y + 1); g.length = y * n; } })(0);
    return out; }
  function towerMake(n, keep) { // keep: 남길 가장자리 숫자 수
    const sq = []; (function fill(y) { if (y === n) return true; for (const p of shuffle(perms(n))) { if (p.some((v, x) => { for (let k = 0; k < y; k++) if (sq[k * n + x] === v) return true; return false; })) continue; sq.length = y * n; sq.push(...p); if (fill(y + 1)) return true; } sq.length = y * n; return false; })(0);
    const C = towerClues(sq, n), give = Array(n * n).fill(0), cells = shuffle([...Array(n * n).keys()]); for (const k of cells) { if (towerSolve(n, C, give, 2).length === 1) break; give[k] = sq[k]; }
    let left = n * 4; for (const [s, i] of shuffle('tblr'.split('').flatMap(s => [...Array(n).keys()].map(i => [s, i])))) { if (left <= keep) break; const o = C[s][i]; C[s][i] = 0; if (towerSolve(n, C, give, 2).length === 1) left--; else C[s][i] = o; }
    return { n, C, give, sol: sq.slice() }; }
  function towerGame(box, onReward) {
    const KEY = 'game.towers', P = LS.get(KEY, { open: 0, best: {} }), LV = [[4, 16, '4층 쉬움'], [4, 9, '4층'], [5, 20, '5층'], [5, 13, '5층 어려움']];
    let lv = Math.min(P.open, LV.length - 1), Q = null, v = [], sel = -1, hint = 0, t0 = 0, used = 0, over = true, ended = false, msg = '';
    function start(i) { lv = i; Q = towerMake(LV[lv][0], LV[lv][1]); v = Q.give.slice(); sel = v.indexOf(0); hint = 0; t0 = Date.now(); over = false; ended = false; msg = '칸을 고르고, 아래에서 몇 층인지 눌러요.'; draw(); }
    function dup() { const n = Q.n, s = new Set(); v.forEach((a, i) => { if (a) v.forEach((b, j) => { if (j > i && a === b && ((i / n | 0) === (j / n | 0) || i % n === j % n)) { s.add(i); s.add(j); } }); }); return s; }
    function check() { if (v.some(x => !x)) return; if (v.join() !== Q.sol.join()) { msg = dup().size ? '같은 줄에 같은 높이가 있어요(빨간 칸).' : '가장자리 숫자와 안 맞는 줄이 있어요(빨간 숫자).'; return; }
      over = true; ended = true; sel = -1; used = sec(t0); const f = finishRec(KEY, P, lv, LV, used + hint * 30); reward(onReward, { game: 'towers', score: points(lv, used, hint), coins: f ? 5 : 1 }); sfx('win'); }
    function put(x) { if (over || sel < 0 || Q.give[sel]) return; v[sel] = x; msg = x ? `${x}층 등대를 세웠어요.` : '등대를 지웠어요.'; sfx('tick'); check(); draw(); }
    function help() { if (over) return; let k = sel >= 0 && !Q.give[sel] && v[sel] !== Q.sol[sel] ? sel : v.findIndex((x, i) => x !== Q.sol[i]); if (k < 0) return; hint++; sel = k; v[k] = Q.sol[k]; msg = `도움: 여기는 ${v[k]}층이에요.`; check(); draw(); }
    function draw() {
      const n = Q && Q.n, bad = Q ? dup() : null; let g = '';
      if (Q) { const line = { t: x => colOf(v, n, x), b: x => colOf(v, n, x).reverse(), l: y => rowOf(v, n, y), r: y => rowOf(v, n, y).reverse() }, ar = { t: '↓', b: '↑', l: '→', r: '←' };
        const cl = (s, i) => { const c = Q.C[s][i], a = line[s](i), full = a.every(x => x), ok = full && seen(a) === c; return `<div style="display:grid;place-items:center;font:800 15px/1 inherit;color:${!c ? 'transparent' : full ? (ok ? '#8FE3B8' : '#FF7A6B') : '#FFD166'}">${c ? (s === 't' ? c + '<br>' + ar[s] : s === 'b' ? ar[s] + '<br>' + c : s === 'l' ? c + ar[s] : ar[s] + c) : ''}</div>`; };
        const I = [...Array(n).keys()]; g = '<div></div>' + I.map(x => cl('t', x)).join('') + '<div></div>' + I.map(y => cl('l', y) + I.map(x => { const k = y * n + x, h = v[k];
          return `<button type="button" data-k="${k}" ${over ? 'disabled' : ''} aria-pressed="${sel === k}" aria-label="${y + 1}줄 ${x + 1}칸, ${h ? h + '층' : '빈 섬'}${Q.give[k] ? ', 정해진 등대' : ''}" style="min-width:0;aspect-ratio:1;border-radius:9px;border:3px solid ${sel === k ? '#FFD166' : bad.has(k) ? '#FF7A6B' : '#2E5468'};background:linear-gradient(0deg,${Q.give[k] ? '#5B6B3A' : '#1F6C8A'} ${h / n * 100}%,#0E2236 ${h / n * 100}%);color:#fff;font:800 20px inherit;padding:0;cursor:pointer;opacity:1;touch-action:manipulation;text-shadow:0 1px 3px #000">${h || ''}</button>`; }).join('') + cl('r', y)).join('') + '<div></div>' + I.map(x => cl('b', x)).join('') + '<div></div>'; }
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🗼 가로줄·세로줄마다 <b>1층부터 ${n || 4}층까지 등대가 하나씩</b> 서요. 가장자리 숫자는 <b>화살표 쪽으로 볼 때 보이는 등대 수</b>예요. 높은 등대는 뒤에 있는 낮은 등대를 가려요.</div>
        ${lvButtons(LV, lv, P.open, L => L[2], bestTxt(P, '초'))}
        ${Q ? `<div style="display:grid;grid-template-columns:34px repeat(${n},minmax(0,1fr)) 34px;gap:4px;width:100%;max-width:400px;justify-self:center">${g}</div>
        ${over ? '' : `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${[...Array(n).keys()].map(i => `<button type="button" data-put="${i + 1}" style="${BTN};min-width:48px;background:#1F6C8A">${i + 1}층</button>`).join('')}<button type="button" data-put="0" style="${BTN};min-width:48px;background:#2A4650">지우기</button></div>`}
        <div style="text-align:center;font-size:13px;min-height:20px" aria-live="polite">${msg}</div>
        ${over ? '' : `<div style="display:flex;justify-content:center">${btn('data-help', '💡 한 칸 알려 주기(점수 -20)')}</div>`}` : ''}
        ${go(ended, over, lv, LV, a => endCard(true, '등대가 모두 섰어요!', `${used}초${hint ? ` · 도움 ${hint}번` : ''}. 등대는 저마다 깜빡이는 박자가 달라서, 밤바다에서 어느 등대인지 알 수 있어요.`, a))}</div>`;
      const all = (q, f) => box.querySelectorAll(q).forEach(b => b.onclick = () => f(b));
      all('[data-k]', b => { if (over) return; sel = +b.dataset.k; msg = Q.give[sel] ? '처음부터 정해진 등대예요.' : '몇 층일까요?'; draw(); }); all('[data-put]', b => put(+b.dataset.put)); all('[data-help]', help);
      all('[data-lv]', b => { if (over) { lv = +b.dataset.lv; ended = false; Q = null; draw(); } }); all('[data-go]', () => start(ended && lv + 1 < LV.length ? lv + 1 : lv)); }
    const key = e => { if (!over && Q && box.isConnected && /^[0-9]$/.test(e.key) && +e.key <= Q.n && !/INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) put(+e.key); }; addEventListener('keydown', key);
    draw();
    return () => { over = true; removeEventListener('keydown', key); };
  }

  /* ③ 🐾 갈매기 발자국 — 1부터 끝까지 이웃한 칸(대각선 포함)으로 이어지게 숫자를 채워요. */
  const nbMemo = {};
  function neigh(n) { return nbMemo[n] || (nbMemo[n] = [...Array(n * n).keys()].map(k => { const y = k / n | 0, x = k % n, o = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && y + a >= 0 && x + b >= 0 && y + a < n && x + b < n) o.push((y + a) * n + x + b); return o; })); }
  const far = (n, a, b) => Math.max(Math.abs((a / n | 0) - (b / n | 0)), Math.abs(a % n - b % n));
  function pathSolve(n, give, cap) { // give[칸]=숫자(0 빈칸). 답을 cap개까지. 너무 오래 걸리면 null
    const N = n * n, at = {}, v = give.slice(), out = [], nb = neigh(n); give.forEach((x, k) => { if (x) at[x] = k; }); const next = []; let m = 0; for (let i = N; i > 0; i--) { next[i] = m; if (at[i] != null) m = i; } let node = 0;
    (function dfs(k, i) { if (out.length >= cap || ++node > 40000) return; if (i === N) { out.push(v.slice()); return; } const t = next[i]; if (t && far(n, k, at[t]) > t - i) return;
      if (at[i + 1] != null) { if (nb[k].includes(at[i + 1])) dfs(at[i + 1], i + 1); return; } for (const q of nb[k]) if (!v[q]) { v[q] = i + 1; dfs(q, i + 1); v[q] = 0; } })(at[1], 1);
    return node > 40000 ? null : out; }
  function pathMake(n, keep) { const N = n * n, nb = neigh(n);
    for (let tries = 0; ; tries++) { let p = [...Array(N).keys()].map(i => { const y = i / n | 0, x = i % n; return y * n + (y % 2 ? n - 1 - x : x); });
      for (let t = 0; t < N * 30; t++) { if (rnd(2)) p.reverse(); const e = p[N - 1], j = p.indexOf(pick(nb[e])); if (j < N - 2) p = p.slice(0, j + 1).concat(p.slice(j + 1).reverse()); }   // 끝을 물어 이어 붙이며 길 섞기
      const sol = Array(N).fill(0); p.forEach((k, i) => sol[k] = i + 1); const give = sol.slice(); let left = N; for (const k of shuffle([...Array(N).keys()])) { if (left <= keep) break; if (sol[k] === 1 || sol[k] === N) continue; give[k] = 0; const r = pathSolve(n, give, 2); if (r && r.length === 1) left--; else give[k] = sol[k]; }
      if (left <= keep + 3 || tries > 8) return { n, N, give, sol }; } }
  function pathGame(box, onReward) {
    const KEY = 'game.footpath', P = LS.get(KEY, { open: 0, best: {} }), LV = [[4, 7, '16걸음'], [5, 11, '25걸음'], [5, 8, '25걸음 어려움'], [6, 14, '36걸음']];
    let lv = Math.min(P.open, LV.length - 1), Q = null, v = [], cur = 1, hint = 0, t0 = 0, used = 0, over = true, ended = false, msg = '';
    const nextMiss = from => { for (let i = 1; i <= Q.N; i++) { const x = (from + i - 1) % Q.N + 1; if (!v.includes(x)) return x; } return 0; };
    function start(i) { lv = i; Q = pathMake(LV[lv][0], LV[lv][1]); v = Q.give.slice(); cur = nextMiss(0); hint = 0; t0 = Date.now(); over = false; ended = false; msg = '빈칸을 누르면 노란 숫자가 들어가요.'; draw(); }
    const broken = () => { const s = new Set(); for (let i = 1; i < Q.N; i++) { const a = v.indexOf(i), b = v.indexOf(i + 1); if (a >= 0 && b >= 0 && far(Q.n, a, b) !== 1) { s.add(a); s.add(b); } } return s; };
    function check() { if (v.some(x => !x)) return; if (broken().size) { msg = '이어지지 않은 발자국이 있어요(빨간 칸). 눌러서 지우고 다시 놓아요.'; return; }
      over = true; ended = true; used = sec(t0); const f = finishRec(KEY, P, lv, LV, used + hint * 30); reward(onReward, { game: 'footpath', score: points(lv, used, hint), coins: f ? 5 : 1 }); sfx('win'); }
    function tap(k) { if (over) return; if (Q.give[k]) { const x = nextMiss(v[k]); if (x) cur = x; msg = `${v[k]} 다음으로 비어 있는 숫자는 ${cur}이에요.`; return draw(); }
      if (v[k]) { cur = v[k]; v[k] = 0; msg = `${cur}을(를) 지웠어요. 다시 놓아 봐요.`; } else if (cur) { v[k] = cur; msg = broken().has(k) ? `${cur}이(가) 앞뒤 숫자와 떨어져 있어요.` : ''; cur = nextMiss(cur); sfx('tick'); } check(); draw(); }
    function help() { if (over) return; const k = v.findIndex((x, i) => x && x !== Q.sol[i]); hint++; if (k >= 0) { cur = v[k]; v[k] = 0; msg = `도움: 잘못 놓은 ${cur}을(를) 지웠어요.`; } else { const q = Q.sol.indexOf(cur); v[q] = cur; msg = `도움: ${cur}의 자리예요.`; cur = nextMiss(cur); } check(); draw(); }
    function draw() {
      const n = Q && Q.n, bad = Q ? broken() : null;
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🐾 갈매기가 모래밭의 모든 칸을 한 번씩 밟았어요. <b>1부터 차례로 옆 칸(대각선도 돼요)</b>으로 이어지게 숫자를 채워요. 정해진 숫자를 누르면 그다음 숫자부터 놓을 수 있어요.</div>
        ${lvButtons(LV, lv, P.open, L => L[2], bestTxt(P, '초'))}
        ${Q ? `<div style="text-align:center;font-weight:800">${over ? '' : `이번에 놓을 숫자 <span style="background:#FFD166;color:#2A2010;border-radius:8px;padding:2px 10px">${cur || '-'}</span> · `}남은 칸 ${v.filter(x => !x).length}</div>
        <div style="display:grid;grid-template-columns:repeat(${n},minmax(0,1fr));gap:4px;width:100%;max-width:400px;justify-self:center">${v.map((x, k) => `<button type="button" data-k="${k}" ${over ? 'disabled' : ''} aria-label="${(k / n | 0) + 1}줄 ${k % n + 1}칸, ${x ? x + '번 발자국' : '빈 모래'}" style="min-width:0;aspect-ratio:1;border-radius:9px;border:3px solid ${bad.has(k) ? '#E0504F' : x === 1 || x === Q.N ? '#2E9E8F' : 'transparent'};background:${Q.give[k] ? '#B98A4A' : x ? '#F2E6C9' : '#DCC79A'};color:#2A2010;font:800 18px inherit;padding:0;cursor:pointer;opacity:1;touch-action:manipulation">${x || ''}</button>`).join('')}</div>
        <div style="text-align:center;font-size:13px;min-height:20px" aria-live="polite">${msg}</div>
        ${over ? '' : `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${btn('data-clear', '처음부터')}${btn('data-help', '💡 도움(점수 -20)')}</div>`}` : ''}
        ${go(ended, over, lv, LV, a => endCard(true, '발자국이 모두 이어졌어요!', `${used}초${hint ? ` · 도움 ${hint}번` : ''}. 갯벌과 모래밭의 새는 먹고 쉬는 중이에요. 멀리서 조용히 바라봐요.`, a))}</div>`;
      const all = (q, f) => box.querySelectorAll(q).forEach(b => b.onclick = () => f(b));
      all('[data-k]', b => tap(+b.dataset.k)); all('[data-help]', help); all('[data-clear]', () => { v = Q.give.slice(); cur = nextMiss(0); msg = '처음으로 돌아왔어요.'; draw(); });
      all('[data-lv]', b => { if (over) { lv = +b.dataset.lv; ended = false; Q = null; draw(); } }); all('[data-go]', () => start(ended && lv + 1 < LV.length ? lv + 1 : lv)); }
    draw();
    return () => { over = true; };
  }

  HotGames._g33 = { buoyMake, buoySolve, towerMake, towerSolve, towerClues, pathMake, pathSolve, far };   // 시험용
  HotGames.LIST.push(
    { id: 'boatbuoy', ic: '🟠', name: '배마다 부표 하나', desc: '배 옆에 부표를 하나씩, 서로 닿지 않게 — 4단계', mount: buoyGame },
    { id: 'towers', ic: '🗼', name: '등대 높이 세우기', desc: '보이는 등대 수로 높이를 알아내기 — 4단계', mount: towerGame },
    { id: 'footpath', ic: '🐾', name: '갈매기 발자국', desc: '1부터 이어지는 숫자 길 채우기 — 4단계', mount: pathGame });
})();
