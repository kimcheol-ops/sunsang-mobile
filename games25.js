/* 🎮 오늘의 새 게임 3종 — 2026-12-18 매일 업데이트(허락 3번 「게임·웹툰·이야기(매일)」, 게임은 매일 2~3개)
 * ① 🪣 물고기 통 나누기(색 나누기 정렬 퍼즐형) ② 🔗 같은 부표 줄 잇기(선 잇기 퍼즐형) ③ 🔤 바다 낱말 찾기(낱말 찾기형)
 * 장르 규칙만 빌리고 그림·이름은 모두 이 앱 것(글자 그림). HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴.
 * 끝나면 onReward({ game, score, coins }). 기록은 이 기기 localStorage(game.fishsort / game.buoylink / game.seawords)에만. 결제·광고 없음.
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
  const pick = a => a[Math.random() * a.length | 0];
  function endCard(ok, title, note, again) { return `<div style="${CARD};text-align:center"><b style="font-size:18px">${ok ? '🎉 ' : ''}${title}</b><div style="font-size:13px">${note}</div><div style="margin-top:6px"><button type="button" data-go style="${BTN};background:#E2572B;padding:0 20px">${again}</button></div></div>`; }
  const lvButtons = (LV, lv, open, label, best) => `<div style="display:flex;gap:6px;flex-wrap:wrap">${LV.map((L, i) => `<button type="button" data-lv="${i}" ${i > open ? 'disabled' : ''} style="${BTN};min-height:38px;padding:0 12px;background:${i === lv ? '#E2572B' : '#2A4650'};${i > open ? 'opacity:.45' : ''}">${label(L, i)}${best[i] != null ? ` · ${best[i]}` : ''}</button>`).join('')}</div>`;
  function finishRec(key, P, lv, LV, val, lower) {
    const firstWin = P.best[lv] == null;
    P.best[lv] = firstWin ? val : (lower ? Math.min(P.best[lv], val) : Math.max(P.best[lv], val));
    P.open = Math.max(P.open, Math.min(LV.length - 1, lv + 1)); LS.set(key, P); return firstWin; }

  /* ① 🪣 물고기 통 나누기 — 통 맨 위 물고기를 다른 통으로 옮겨, 통마다 한 어종만 가득 차게.
   *    옮길 곳은 빈 통이거나 맨 위가 같은 어종이고 자리가 남은 통만. 같은 어종이 위에 붙어 있으면 한꺼번에 옮겨요. */
  function sortGame(box, onReward) {
    const KEY = 'game.fishsort', P = LS.get(KEY, { open: 0, best: {} });
    const LV = [{ k: 3, cap: 4 }, { k: 4, cap: 4 }, { k: 5, cap: 4 }, { k: 6, cap: 4 }];
    const SYM = ['🐟', '🐙', '🦀', '🐡', '🦑', '🦐'];
    let lv = Math.min(P.open, LV.length - 1), L, tubes, sel = -1, moves = 0, hist = [], over = true, ended = null, msg = '';
    function solved(t) { return t.every(x => x.length === 0 || (x.length === L.cap && x.every(v => v === x[0]))); }
    function start(i) { lv = i; L = LV[lv];
      do { const all = shuffle([].concat(...[...Array(L.k).keys()].map(c => Array(L.cap).fill(c))));
        tubes = [...Array(L.k).keys()].map(t => all.slice(t * L.cap, t * L.cap + L.cap)); tubes.push([], []); } while (solved(tubes));
      sel = -1; moves = 0; hist = []; over = false; ended = null; msg = '옮길 통을 누르고, 넣을 통을 누르세요(숫자 키도 돼요).'; draw(); }
    function canMove(a, b) { const A = tubes[a], B = tubes[b]; if (a === b || !A.length || B.length >= L.cap) return false; return !B.length || B[B.length - 1] === A[A.length - 1]; }
    function tap(i) { if (over || i >= tubes.length) return;
      if (sel < 0) { if (tubes[i].length) { sel = i; sfx('tick'); } draw(); return; }
      if (i === sel) { sel = -1; draw(); return; }
      if (!canMove(sel, i)) { msg = '거기엔 못 넣어요 — 빈 통이나 맨 위가 같은 어종인 통만!'; sfx('miss'); sel = tubes[i].length ? i : -1; draw(); return; }
      hist.push(tubes.map(t => t.slice()));
      const A = tubes[sel], B = tubes[i], v = A[A.length - 1];
      while (A.length && A[A.length - 1] === v && B.length < L.cap) B.push(A.pop());
      moves++; sel = -1; msg = ''; sfx('tick');
      if (solved(tubes)) return finish(); draw(); }
    function undo() { if (over || !hist.length) return; tubes = hist.pop(); moves++; sel = -1; draw(); }
    function finish() { over = true; ended = 'win'; const first = finishRec(KEY, P, lv, LV, moves, true);
      reward(onReward, { game: 'fishsort', score: Math.max(30, 120 + lv * 100 - moves * 3), coins: first ? 5 : 1 }); sfx('win'); draw(); }
    function draw() {
      const tubeHtml = (t, i) => `<button type="button" data-t="${i}" style="${BTN};width:52px;min-height:0;height:${L.cap * 40 + 26}px;display:flex;flex-direction:column-reverse;align-items:center;justify-content:flex-start;padding:6px 0;background:${i === sel ? '#3E6E8A' : '#183247'};border:2px solid ${i === sel ? '#FFD166' : '#2D5070'};border-radius:10px 10px 18px 18px">
          ${t.map(v => `<span style="font-size:28px;line-height:40px">${SYM[v]}</span>`).join('')}<small style="order:-1;font-size:10px;opacity:.6;margin-top:auto">${i + 1}</small></button>`;
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🪣 통마다 <b>한 어종만 가득</b> 차게 나눠요. 맨 위 물고기만 옮길 수 있어요. 빈 통이나 같은 어종 위에만!</div>
        ${lvButtons(LV, lv, P.open, (L, i) => `${L.k}종`, P.best)}
        ${L ? `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">${tubes.map(tubeHtml).join('')}</div>
        <div style="display:flex;gap:8px;align-items:center;justify-content:center"><span>옮긴 횟수 <b>${moves}</b></span>
          <button type="button" data-undo style="${BTN};min-height:38px;padding:0 12px;background:#2A4650">↶ 되돌리기</button>
          <button type="button" data-new style="${BTN};min-height:38px;padding:0 12px;background:#2A4650">🔀 새로 섞기</button></div>
        <div style="text-align:center;font-size:13px;min-height:20px">${msg}</div>` : ''}
        ${ended ? endCard(true, '다 나눴어요!', `${L.k}종 · ${moves}번 만에. 「신선하게 어종별로 담기」 완성!`, lv + 1 < LV.length ? '다음 단계' : '한 번 더') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => tap(+b.dataset.t));
      const u = box.querySelector('[data-undo]'); if (u) u.onclick = undo;
      const nw = box.querySelector('[data-new]'); if (nw) nw.onclick = () => start(lv);
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; L = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv); }
    const kd = e => { if (over) return; const n = +e.key; if (n >= 1 && n <= 9) { e.preventDefault(); tap(n - 1); } else if (e.key === 'z' || e.key === 'Backspace') { e.preventDefault(); undo(); } };
    addEventListener('keydown', kd); draw();
    return () => { over = true; removeEventListener('keydown', kd); };
  }

  /* ② 🔗 같은 부표 줄 잇기 — 같은 색 부표 둘을 줄로 이어요. 줄끼리 겹치면 안 되고, 모든 칸을 줄로 채우면 성공.
   *    문제는 한 줄로 판 전체를 지나는 길(무작위로 비틀기)을 잘라 만들어서 언제나 풀 수 있어요. */
  function linkGame(box, onReward) {
    const KEY = 'game.buoylink', P = LS.get(KEY, { open: 0, best: {} });
    const LV = [{ n: 5, k: 4 }, { n: 6, k: 5 }, { n: 7, k: 6 }];
    const COL = ['#E2572B', '#2E9BE6', '#3BB273', '#F2C94C', '#B06AD9', '#FF8FB1'];
    let lv = Math.min(P.open, LV.length - 1), L, ends, paths, cur = -1, over = true, ended = null, t0 = 0, sec = 0, msg = '';
    const nb = (a, b) => { const n = L.n; return Math.abs((a / n | 0) - (b / n | 0)) + Math.abs(a % n - b % n) === 1; };
    function makePuzzle() { const n = L.n; let path = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) path.push(r * n + (r % 2 ? n - 1 - c : c));
      for (let it = 0; it < n * n * 30; it++) { // 끝 비틀기(backbite): 끝 칸 옆의 길 칸과 이어 붙이고 나머지를 뒤집기
        if (Math.random() < .5) path.reverse();
        const e = path[path.length - 1], r = e / n | 0, c = e % n;
        const cand = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([y, x]) => y >= 0 && x >= 0 && y < n && x < n).map(([y, x]) => y * n + x).filter(v => v !== path[path.length - 2]);
        const v = pick(cand), i = path.indexOf(v); path = path.slice(0, i + 1).concat(path.slice(i + 1).reverse()); }
      const total = n * n, cuts = []; let left = total;
      for (let k = L.k; k > 0; k--) { const min = 3, max = left - min * (k - 1); const len = k === 1 ? left : Math.max(min, Math.min(max, Math.round(left / k + (Math.random() * 4 - 2)))); cuts.push(len); left -= len; }
      const segs = []; let at = 0; cuts.forEach(len => { segs.push(path.slice(at, at + len)); at += len; });
      return segs.map(s => [s[0], s[s.length - 1]]); }
    function start(i) { lv = i; L = LV[lv]; ends = makePuzzle(); paths = ends.map(() => []); cur = -1; over = false; ended = null; t0 = Date.now(); msg = '부표를 누른 채 옆 칸으로 끌어 줄을 이어요. 1~' + L.k + ' 키로 색을 고르고 방향키로 그어도 돼요.'; draw(); }
    const endOf = cell => ends.findIndex(e => e[0] === cell || e[1] === cell);
    const owner = cell => paths.findIndex(p => p.includes(cell));
    const done = i => { const p = paths[i]; return p.length > 1 && ends[i].includes(p[0]) && ends[i].includes(p[p.length - 1]) && p[0] !== p[p.length - 1]; };
    function begin(cell) { if (over) return; const e = endOf(cell);
      if (e >= 0) { cur = e; paths[e] = [cell]; sfx('tick'); draw(); return; }
      const o = owner(cell); if (o >= 0) { cur = o; paths[o] = paths[o].slice(0, paths[o].indexOf(cell) + 1); draw(); } }
    function extend(cell) { if (over || cur < 0) return; const p = paths[cur]; if (!p.length) return; const last = p[p.length - 1];
      if (cell === last) return;
      const back = p.indexOf(cell); if (back >= 0) { paths[cur] = p.slice(0, back + 1); draw(); return; }
      if (!nb(last, cell) || done(cur)) return;
      const e = endOf(cell); if (e >= 0 && e !== cur) return; // 다른 색 부표는 지나갈 수 없음
      const o = owner(cell); if (o >= 0 && o !== cur) paths[o] = paths[o].slice(0, paths[o].indexOf(cell)); // 다른 줄을 끊음
      p.push(cell); if (done(cur)) sfx('tick'); check(); draw(); }
    function check() { if (!paths.every((p, i) => done(i))) return;
      const filled = new Set([].concat(...paths)).size;
      if (filled < L.n * L.n) { msg = `줄은 다 이었어요! 빈칸 ${L.n * L.n - filled}개도 줄로 채워 보세요.`; return; }
      over = true; ended = 'win'; cur = -1; sec = Math.round((Date.now() - t0) / 1000); const first = finishRec(KEY, P, lv, LV, sec, true);
      reward(onReward, { game: 'buoylink', score: Math.max(30, 160 + lv * 120 - sec), coins: first ? 5 : 1 }); sfx('win'); }
    function draw() {
      const n = L ? L.n : 0, sz = n ? Math.min(52, Math.floor(320 / n)) : 0;
      const cellHtml = k => { const e = endOf(k), o = owner(k), c = o >= 0 ? COL[o] : null;
        const p = o >= 0 ? paths[o] : null, i = p ? p.indexOf(k) : -1, link = d => p && ((i > 0 && p[i - 1] === d) || (i >= 0 && p[i + 1] === d));
        const bar = (cond, st) => cond ? `<i style="position:absolute;background:${c};${st}"></i>` : '';
        return `<div data-c="${k}" style="position:relative;width:${sz}px;height:${sz}px;background:#10283A;border:1px solid #23445E;box-sizing:border-box">
          ${bar(link(k - n), 'left:35%;width:30%;top:0;height:50%')}${bar(link(k + n), 'left:35%;width:30%;bottom:0;height:50%')}${bar(link(k - 1) && k % n, 'top:35%;height:30%;left:0;width:50%')}${bar(link(k + 1) && (k + 1) % n, 'top:35%;height:30%;right:0;width:50%')}
          ${o >= 0 && e < 0 ? `<i style="position:absolute;left:35%;top:35%;width:30%;height:30%;background:${c}"></i>` : ''}
          ${e >= 0 ? `<b style="position:absolute;inset:16%;border-radius:50%;background:${COL[e]};box-shadow:0 0 0 3px ${e === cur ? '#fff' : 'transparent'};display:grid;place-items:center;font-size:${sz / 3}px">${e + 1}</b>` : ''}</div>`; };
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🔗 같은 번호 부표를 줄로 이어요. 줄은 겹칠 수 없고, <b>모든 칸</b>을 채워야 해요. 다른 줄 위로 그으면 그 줄이 끊겨요.</div>
        ${lvButtons(LV, lv, P.open, (L, i) => `${L.n}×${L.n}`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '초'])))}
        ${L ? `<div data-board style="display:grid;grid-template-columns:repeat(${n},${sz}px);justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none">${[...Array(n * n).keys()].map(cellHtml).join('')}</div>
        <div style="text-align:center;font-size:13px;min-height:20px">이은 줄 ${paths.filter((p, i) => done(i)).length}/${L.k} · ${msg}</div>
        <div style="text-align:center"><button type="button" data-clear style="${BTN};min-height:38px;padding:0 12px;background:#2A4650">🧹 줄 모두 지우기</button></div>` : ''}
        ${ended ? endCard(true, '모두 이었어요!', `${sec}초. 부표 줄이 엉키지 않게 정리 완료!`, lv + 1 < LV.length ? '다음 단계' : '새 문제') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      const cl = box.querySelector('[data-clear]'); if (cl) cl.onclick = () => { if (!over) { paths = ends.map(() => []); cur = -1; msg = ''; draw(); } };
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; L = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv); }
    let down = false; // 판을 다시 그려도 끌기가 이어지도록 상자에 한 번만 붙임
    const at = ev => { const t = document.elementFromPoint(ev.clientX, ev.clientY); const c = t && t.closest && t.closest('[data-board] [data-c]'); return c && box.contains(c) ? +c.dataset.c : -1; };
    box.addEventListener('pointerdown', ev => { if (over) return; const k = at(ev); if (k >= 0) { ev.preventDefault(); down = true; begin(k); } });
    box.addEventListener('pointermove', ev => { if (!down || over) return; const k = at(ev); if (k >= 0) extend(k); });
    const pu = () => { down = false; }; addEventListener('pointerup', pu); box.addEventListener('pointercancel', () => { down = false; });
    const kd = e => { if (over) return; const n = +e.key;
      if (n >= 1 && n <= L.k) { e.preventDefault(); begin(Math.min(...ends[n - 1])); return; } // 위·왼쪽 부표부터
      const d = { ArrowUp: -L.n, ArrowDown: L.n, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d == null || cur < 0) return; e.preventDefault();
      const p = paths[cur], last = p[p.length - 1], nx = last + d; if (nx < 0 || nx >= L.n * L.n || (Math.abs(d) === 1 && (last / L.n | 0) !== (nx / L.n | 0))) return; extend(nx); };
    addEventListener('keydown', kd); draw();
    return () => { over = true; removeEventListener('keydown', kd); removeEventListener('pointerup', pu); };
  }

  /* ③ 🔤 바다 낱말 찾기 — 글자판에 숨은 물고기 이름을 찾아요. 첫 글자와 끝 글자를 차례로 누르면 돼요(방향키+Enter도 돼요). */
  function wordGame(box, onReward) {
    const KEY = 'game.seawords', P = LS.get(KEY, { open: 0, best: {} });
    const LV = [{ n: 6, w: 5, dirs: [[0, 1], [1, 0]] }, { n: 7, w: 6, dirs: [[0, 1], [1, 0], [1, 1]] }, { n: 8, w: 7, dirs: [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0]] }];
    const WORDS = ['광어', '우럭', '참돔', '감성돔', '주꾸미', '갑오징어', '방어', '삼치', '고등어', '갈치', '대구', '볼락', '노래미', '문어', '농어', '전갱이', '학꽁치', '숭어', '도다리', '가자미', '멸치', '꽃게', '쥐치', '임연수어', '열기', '돌돔', '벵에돔', '삼세기'];
    const FILL = '가나다라마바사아자차카타파하어오우이고도로모보소조구누두루무부수주게네데레메베세제'.split('');
    let lv = Math.min(P.open, LV.length - 1), L, grid, words, found = [], a = -1, cursor = 0, over = true, ended = null, t0 = 0, sec = 0, msg = '';
    function build() { const n = L.n;
      for (let tries = 0; tries < 60; tries++) { const g = Array(n * n).fill(null), list = [], pool = shuffle(WORDS.filter(w => w.length <= n));
        for (const w of pool) { if (list.length >= L.w) break; let ok = false;
          for (let k = 0; k < 80 && !ok; k++) { const [dr, dc] = pick(L.dirs), r0 = Math.random() * n | 0, c0 = Math.random() * n | 0, cells = [];
            for (let i = 0; i < w.length; i++) { const r = r0 + dr * i, c = c0 + dc * i; if (r < 0 || c < 0 || r >= n || c >= n) break; const v = g[r * n + c]; if (v && v !== w[i]) break; cells.push(r * n + c); }
            if (cells.length === w.length) { cells.forEach((cell, i) => g[cell] = w[i]); list.push({ w, cells }); ok = true; } } }
        if (list.length >= L.w) { grid = g.map(v => v || pick(FILL)); return list; } }
      return null; }
    function start(i) { lv = i; L = LV[lv]; words = build(); found = []; a = -1; cursor = 0; over = false; ended = null; t0 = Date.now(); msg = '첫 글자를 누르고, 끝 글자를 눌러요.'; draw(); }
    function line(s, e) { const n = L.n, r1 = s / n | 0, c1 = s % n, r2 = e / n | 0, c2 = e % n, dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1);
      if (!(r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1))) return null;
      const len = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)) + 1, out = []; for (let i = 0; i < len; i++) out.push((r1 + dr * i) * n + c1 + dc * i); return out; }
    function tap(k) { if (over) return; cursor = k;
      if (a < 0) { a = k; sfx('tick'); draw(); return; }
      const cells = line(a, k); a = -1;
      if (cells) { const hit = words.findIndex((w, i) => !found.includes(i) && w.cells.length === cells.length && (w.cells.every((c, j) => c === cells[j]) || w.cells.every((c, j) => c === cells[cells.length - 1 - j])));
        if (hit >= 0) { found.push(hit); msg = `「${words[hit].w}」 찾았어요!`; sfx('tick');
          if (found.length === words.length) { over = true; ended = 'win'; sec = Math.round((Date.now() - t0) / 1000); const first = finishRec(KEY, P, lv, LV, sec, true);
            reward(onReward, { game: 'seawords', score: Math.max(30, 150 + lv * 120 - sec), coins: first ? 5 : 1 }); sfx('win'); }
          draw(); return; } }
      msg = '그 줄에는 찾는 이름이 없어요. 다시!'; sfx('miss'); draw(); }
    function draw() {
      const n = L ? L.n : 0, sz = n ? Math.min(44, Math.floor(320 / n)) : 0, got = new Set(found.length ? [].concat(...found.map(i => words[i].cells)) : []);
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🔤 글자판에 숨은 <b>물고기 이름</b>을 찾아요. 첫 글자 → 끝 글자 순서로 누르면 돼요(거꾸로 눌러도 OK).${L && L.dirs.length > 2 ? ' 이 단계는 대각선도 있어요!' : ''}</div>
        ${lvButtons(LV, lv, P.open, (L, i) => `${L.w}마리`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '초'])))}
        ${L ? `<div style="display:grid;grid-template-columns:repeat(${n},${sz}px);gap:2px;justify-content:center">${grid.map((ch, k) => `<button type="button" data-k="${k}" style="width:${sz}px;height:${sz}px;border:0;border-radius:8px;font:700 ${Math.round(sz * .45)}px inherit;cursor:pointer;touch-action:manipulation;background:${k === a ? '#FFD166' : got.has(k) ? '#3BB273' : '#183247'};color:${k === a ? '#222' : '#fff'};outline:${k === cursor && !over ? '2px solid #8CC8FF' : 'none'}">${ch}</button>`).join('')}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">${words.map((w, i) => `<span style="padding:2px 8px;border-radius:10px;background:${found.includes(i) ? '#3BB273' : '#2A4650'};${found.includes(i) ? 'text-decoration:line-through' : ''}">${w.w}</span>`).join('')}</div>
        <div style="text-align:center;font-size:13px;min-height:20px">${msg}</div>` : ''}
        ${ended ? endCard(true, '모두 찾았어요!', `${words.length}마리 · ${sec}초. 이름을 알면 도감과 금지체장도 찾기 쉬워요!`, lv + 1 < LV.length ? '다음 단계' : '새 글자판') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => tap(+b.dataset.k));
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; L = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv); }
    const kd = e => { if (over) return; const n = L.n, d = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (d != null) { e.preventDefault(); const nx = cursor + d; if (nx >= 0 && nx < n * n && !(Math.abs(d) === 1 && (cursor / n | 0) !== (nx / n | 0))) { cursor = nx; draw(); } }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(cursor); } };
    addEventListener('keydown', kd); draw();
    return () => { over = true; removeEventListener('keydown', kd); };
  }

  HotGames.LIST.push(
    { id: 'fishsort', ic: '🪣', name: '물고기 통 나누기', desc: '통마다 한 어종만 가득! 맨 위만 옮기는 정렬 퍼즐 — 4단계', mount: sortGame },
    { id: 'buoylink', ic: '🔗', name: '같은 부표 줄 잇기', desc: '같은 번호 부표를 줄로 잇고 모든 칸 채우기 — 3단계', mount: linkGame },
    { id: 'seawords', ic: '🔤', name: '바다 낱말 찾기', desc: '글자판에 숨은 물고기 이름 찾기(대각선도!) — 3단계', mount: wordGame });
})();
