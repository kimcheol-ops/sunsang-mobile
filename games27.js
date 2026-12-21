/* 🎮 오늘의 새 게임 3종 — 2026-12-21 매일 업데이트(허락 3번 「게임·웹툰·이야기(매일)」, 게임은 매일 2~3개)
 * ① 🧺 어상자 옮겨 쌓기(탑 옮기기형) ② 🐚 조개 뛰어넘기(말 뛰어넘어 하나 남기기형) ③ 🟠 부표 넷 잇기(넷 잇기 대결형)
 * 장르 규칙만 빌리고 그림·이름은 모두 이 앱 것(글자 그림). HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴.
 * 끝나면 onReward({ game, score, coins }). 기록은 이 기기 localStorage(game.cratetower / game.shelljump / game.buoyfour)에만. 결제·광고 없음.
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



  /* ① 🧺 어상자 옮겨 쌓기 — 큰 상자는 작은 상자 위에 못 올려요. 왼쪽 탑을 오른쪽 배 자리로 모두 옮겨요. 가장 적은 횟수 = 2^n − 1 */
  const canMove = (T, a, b) => a !== b && T[a].length > 0 && (!T[b].length || T[b][T[b].length - 1] > T[a][T[a].length - 1]);
  function towerGame(box, onReward) {
    const KEY = 'game.cratetower', P = LS.get(KEY, { open: 0, best: {} }), LV = [3, 4, 5, 6];
    const COL = ['#2E9BE6', '#3BB273', '#B8860B', '#E2572B', '#B06AD9', '#D6457A'], NAME = ['부두', '수레', '배'];
    let lv = Math.min(P.open, LV.length - 1), T = null, from = -1, moves = 0, hist = [], over = true, ended = null, msg = '';
    function start(i) { lv = i; T = [[...Array(LV[lv]).keys()].reverse(), [], []]; from = -1; moves = 0; hist = []; over = false; ended = null; msg = '옮길 상자가 있는 자리를 먼저 눌러요(1·2·3 키).'; draw(); }
    function tap(k) { if (over) return;
      if (from < 0) { if (!T[k].length) { msg = '거기엔 상자가 없어요.'; sfx('miss'); } else { from = k; msg = `${NAME[k]}의 맨 위 상자를 들었어요. 놓을 자리를 눌러요.`; sfx('tick'); } return draw(); }
      if (from === k) { from = -1; msg = '상자를 다시 내려놓았어요.'; return draw(); }
      if (!canMove(T, from, k)) { from = -1; msg = '큰 상자는 작은 상자 위에 못 올려요 — 아래 상자가 찌그러져요!'; sfx('miss'); return draw(); }
      T[k].push(T[from].pop()); hist.push([from, k]); from = -1; moves++; msg = ''; sfx('tick');
      if (T[2].length === LV[lv]) { over = true; ended = 'win'; const min = 2 ** LV[lv] - 1, first = finishRec(KEY, P, lv, LV, moves, true);
        reward(onReward, { game: 'cratetower', score: Math.max(30, 120 + lv * 90 - (moves - min) * 4), coins: first ? 5 : 1 }); sfx('win'); }
      draw(); }
    function undo() { if (over || !hist.length) return; const [a, b] = hist.pop(); T[a].push(T[b].pop()); moves++; from = -1; msg = '한 번 되돌렸어요(횟수는 늘어나요).'; draw(); }
    function draw() {
      const n = LV[lv];
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🧺 부두의 어상자를 <b>배로 모두 옮겨</b> 쌓아요. 한 번에 맨 위 하나만, <b>큰 상자는 작은 상자 위에 못 올려요.</b></div>
        ${lvButtons(LV, lv, P.open, L => `${L}개`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '번'])))}
        ${T ? `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${T.map((s, k) => `<button type="button" data-k="${k}" aria-label="${NAME[k]}, 상자 ${s.length}개" style="border:0;border-radius:12px;background:#14293A;color:#E6EAEE;padding:8px 4px;cursor:pointer;touch-action:manipulation;outline:${k === from ? '3px solid #FFD166' : 'none'}">
          <div style="height:${n * 24 + 16}px;display:flex;flex-direction:column-reverse;align-items:center;gap:2px">${s.map((v, i) => `<div style="height:22px;width:${34 + v * 64 / Math.max(1, n - 1)}%;border-radius:5px;background:${COL[v]};color:#fff;font:800 12px/22px inherit;${k === from && i === s.length - 1 ? 'transform:translateY(-12px)' : ''}">${v + 1}</div>`).join('')}</div>
          <div style="border-top:4px solid #5A6A7A;margin-top:3px;padding-top:4px;font:800 13px inherit">${['🏗 부두', '🛒 수레', '🚤 배'][k]} <small>${k + 1}</small></div></button>`).join('')}</div>
        <div style="display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap"><span>옮긴 횟수 <b>${moves}</b> · 가장 적게 ${2 ** n - 1}번</span>${over ? '' : `<button type="button" data-un style="${BTN};min-height:44px;padding:0 12px;background:#2A4650">↩ 되돌리기</button><button type="button" data-re style="${BTN};min-height:44px;padding:0 12px;background:#2A4650">↺ 처음부터</button>`}</div>
        <div style="text-align:center;font-size:13px;min-height:20px">${msg}</div>` : ''}
        ${ended ? endCard(true, '배에 모두 실었어요!', `${moves}번 만에(가장 적게 ${2 ** n - 1}번). 배에서도 무거운 짐은 아래, 가벼운 짐은 위에!`, lv + 1 < LV.length ? '다음 단계' : '한 번 더') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => tap(+b.dataset.k));
      const u = box.querySelector('[data-un]'); if (u) u.onclick = undo;
      const re = box.querySelector('[data-re]'); if (re) re.onclick = () => start(lv);
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; T = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended && lv + 1 < LV.length ? lv + 1 : lv); }
    const kd = e => { if (over) return; if (+e.key >= 1 && +e.key <= 3) { e.preventDefault(); tap(+e.key - 1); } else if (e.key === 'Backspace') { e.preventDefault(); undo(); } };
    addEventListener('keydown', kd); draw();
    return () => { over = true; removeEventListener('keydown', kd); };
  }

  /* ② 🐚 조개 뛰어넘기 — 조개로 옆 조개를 뛰어넘어 빈자리에 앉으면 넘은 조개가 바다로 돌아가요. 하나만 남기면 성공!
   *    문제는 조개 하나에서 거꾸로 만들어서 언제나 풀 수 있어요. */
  const JN = 5, JD = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  function jumps(bd, k) { if (!bd[k]) return []; const r = k / JN | 0, c = k % JN, out = [];
    JD.forEach(([a, b]) => { const y = r + 2 * a, x = c + 2 * b; if (y < 0 || x < 0 || y >= JN || x >= JN) return;
      const mid = (r + a) * JN + c + b, to = y * JN + x; if (bd[mid] && !bd[to]) out.push([k, mid, to]); });
    return out; }
  const allJumps = bd => bd.flatMap((v, k) => jumps(bd, k));
  function makeJump(n) { // 거꾸로: 조개 하나를 두 칸 뒤로 물리고, 사이와 원래 자리 → 사이·뒤에 조개를 놓음
    for (;;) { const bd = Array(JN * JN).fill(false), sol = []; bd[Math.random() * JN * JN | 0] = true;
      while (sol.length < n - 1) { const op = [];
        bd.forEach((v, k) => { if (!v) return; const r = k / JN | 0, c = k % JN; JD.forEach(([a, b]) => { const y = r + 2 * a, x = c + 2 * b; if (y < 0 || x < 0 || y >= JN || x >= JN) return;
          const mid = (r + a) * JN + c + b, fr = y * JN + x; if (!bd[mid] && !bd[fr]) op.push([fr, mid, k]); }); });
        if (!op.length) break; const m = pick(op); bd[m[2]] = false; bd[m[1]] = bd[m[0]] = true; sol.unshift(m); }
      if (sol.length === n - 1) return { bd, sol }; } }
  function jumpGame(box, onReward) {
    const KEY = 'game.shelljump', P = LS.get(KEY, { open: 0, best: {} }), LV = [4, 6, 8, 10];
    let lv = Math.min(P.open, LV.length - 1), Q = null, bd = null, sel = -1, cursor = 12, hist = [], tries = 1, tip = null, over = true, ended = null, msg = '';
    function start(i, same) { lv = i; if (!same || !Q) { Q = makeJump(LV[lv]); tries = 1; } else tries++; bd = Q.bd.slice(); sel = -1; hist = []; tip = null; over = false; ended = null; msg = '움직일 조개를 누르고, 노란 자리를 눌러요.'; draw(); }
    function tap(k) { if (over) return; cursor = k; tip = null;
      if (bd[k]) { sel = sel === k ? -1 : k; msg = sel >= 0 && !jumps(bd, k).length ? '이 조개는 지금 뛰어넘을 곳이 없어요.' : ''; return draw(); }
      const m = sel >= 0 && jumps(bd, sel).find(j => j[2] === k); if (!m) { msg = '바로 옆 조개 하나를 뛰어넘은 빈자리에만 갈 수 있어요.'; sfx('miss'); return draw(); }
      hist.push(bd.slice()); bd[m[0]] = bd[m[1]] = false; bd[m[2]] = true; sel = jumps(bd, k).length ? k : -1; msg = ''; sfx('tick');
      if (bd.filter(Boolean).length === 1) { over = true; ended = 'win'; const first = finishRec(KEY, P, lv, LV, tries, true);
        reward(onReward, { game: 'shelljump', score: Math.max(30, 120 + lv * 90 - (tries - 1) * 15), coins: first ? 5 : 1 }); sfx('win'); }
      else if (!allJumps(bd).length) { msg = `더 뛸 곳이 없어요. 조개 ${bd.filter(Boolean).length}개가 남았어요 — 되돌리거나 처음부터 다시!`; sfx('miss'); }
      draw(); }
    function undo() { if (over || !hist.length) return; bd = hist.pop(); sel = -1; tip = null; msg = '한 번 되돌렸어요.'; draw(); }
    function hint() { if (over) return; bd = Q.bd.slice(); hist = []; sel = -1; tip = Q.sol[0]; tries++; msg = '처음으로 돌아왔어요. 반짝이는 조개를 먼저 뛰어 보세요.'; draw(); }
    function draw() {
      const can = bd && sel >= 0 ? new Set(jumps(bd, sel).map(j => j[2])) : new Set();
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🐚 조개로 <b>바로 옆 조개를 뛰어넘어</b> 빈자리에 앉으면, 넘은 조개는 바다로 돌아가요. <b>하나만 남기면</b> 성공!</div>
        ${lvButtons(LV, lv, P.open, L => `${L}개`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '번째'])))}
        ${bd ? `<div style="display:grid;grid-template-columns:repeat(${JN},56px);gap:4px;justify-content:center">${bd.map((v, k) => `<button type="button" data-k="${k}" aria-label="${(k / JN | 0) + 1}줄 ${k % JN + 1}칸 ${v ? '조개' : '빈자리'}" style="width:56px;height:56px;border:0;border-radius:28px;font-size:28px;cursor:pointer;touch-action:manipulation;color:#FFD166;background:${k === sel ? '#2E6E8A' : v ? '#1F3A50' : '#14293A'};outline:${tip && (k === tip[0] || k === tip[2]) ? '3px solid #E2572B' : k === sel ? '3px solid #FFD166' : k === cursor && !over ? '2px solid #8CC8FF' : 'none'}">${v ? '🐚' : can.has(k) ? '●' : ''}</button>`).join('')}</div>
        <div style="display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap"><span>남은 조개 <b>${bd.filter(Boolean).length}</b> · ${tries}번째 도전</span>${over ? '' : `<button type="button" data-un style="${BTN};min-height:44px;padding:0 12px;background:#2A4650">↩ 되돌리기</button><button type="button" data-re style="${BTN};min-height:44px;padding:0 12px;background:#2A4650">↺ 처음부터</button><button type="button" data-tip style="${BTN};min-height:44px;padding:0 12px;background:#2A4650">🧜 도움말</button>`}</div>
        <div style="text-align:center;font-size:13px;min-height:20px">${msg}</div>` : ''}
        ${ended ? endCard(true, '조개 하나만 남았어요!', `${tries}번째 도전에 성공. 갯벌에서도 작은 조개는 바다로 돌려보내요.`, lv + 1 < LV.length ? '다음 단계' : '새 문제') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => tap(+b.dataset.k));
      const on = (s, f) => { const b = box.querySelector(s); if (b) b.onclick = f; };
      on('[data-un]', undo); on('[data-re]', () => start(lv, true)); on('[data-tip]', hint);
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; bd = Q = null; draw(); } });
      on('[data-go]', () => start(ended && lv + 1 < LV.length ? lv + 1 : lv)); }
    const kd = e => { if (over) return; const d = { ArrowUp: -JN, ArrowDown: JN, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (d != null) { e.preventDefault(); const nx = cursor + d; if (nx >= 0 && nx < JN * JN && !(Math.abs(d) === 1 && (cursor / JN | 0) !== (nx / JN | 0))) { cursor = nx; draw(); } }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(cursor); } else if (e.key === 'Backspace') { e.preventDefault(); undo(); } };
    addEventListener('keydown', kd); draw();
    return () => { over = true; removeEventListener('keydown', kd); };
  }

  /* ③ 🟠 부표 넷 잇기 — 줄을 골라 부표를 떨어뜨려요. 가로·세로·대각선으로 내 부표 넷을 먼저 이으면 이겨요(7칸×6줄). */
  const FW = 7, FH = 6;
  const dropRow = (bd, c) => { for (let r = FH - 1; r >= 0; r--) if (!bd[r * FW + c]) return r; return -1; };
  const LINES = (() => { const o = []; for (let r = 0; r < FH; r++) for (let c = 0; c < FW; c++) [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(([a, b]) => { const y = r + 3 * a, x = c + 3 * b; if (y < FH && x >= 0 && x < FW) o.push([0, 1, 2, 3].map(i => (r + a * i) * FW + c + b * i)); }); return o; })();
  const four = (bd, me) => LINES.find(l => l.every(k => bd[k] === me)) || null;
  const dropTo = (bd, c, me) => { const b = bd.slice(); b[dropRow(bd, c) * FW + c] = me; return b; };
  const cols = bd => [3, 2, 4, 1, 5, 0, 6].filter(c => dropRow(bd, c) >= 0);
  function rate(bd, me) { let s = 0; LINES.forEach(l => { let a = 0, b = 0; l.forEach(k => { if (bd[k] === me) a++; else if (bd[k]) b++; }); if (!b) s += [0, 1, 4, 16, 1000][a]; else if (!a) s -= [0, 1, 4, 18, 1000][b]; }); return s; }
  function look(bd, me, turn, d, al, be) { if (four(bd, 3 - turn)) return turn === me ? -1e5 - d : 1e5 + d; const cs = cols(bd); if (!cs.length) return 0; if (!d) return rate(bd, me);
    let best = turn === me ? -1e9 : 1e9; for (const c of cs) { const v = look(dropTo(bd, c, turn), me, 3 - turn, d - 1, al, be); if (turn === me) { best = Math.max(best, v); al = Math.max(al, v); } else { best = Math.min(best, v); be = Math.min(be, v); } if (al >= be) break; } return best; }
  function fourMove(bd, me, lv) { const cs = cols(bd); if (lv === 0 && Math.random() < .45) return pick(cs);
    const sc = cs.map(c => look(dropTo(bd, c, me), me, 3 - me, [0, 1, 4][lv], -1e9, 1e9)), top = Math.max(...sc); return pick(cs.filter((c, i) => sc[i] === top)); }
  function fourGame(box, onReward) {
    const KEY = 'game.buoyfour', P = LS.get(KEY, { open: 0, best: {} }), LV = ['아기 물범', '갈매기', '문어 박사'];
    let lv = Math.min(P.open, LV.length - 1), bd = null, turn = 1, cur = 3, last = -1, win = null, cnt = 0, over = true, ended = null, msg = '', timer = 0;
    function start(i) { clearTimeout(timer); lv = i; bd = Array(FW * FH).fill(0); turn = 1; last = -1; cur = 3; win = null; cnt = 0; over = false; ended = null; msg = '떨어뜨릴 줄을 눌러요(1~7 키).'; draw(); }
    function drop(c, me) { const r = dropRow(bd, c); if (r < 0) return false; bd[r * FW + c] = me; last = r * FW + c; win = four(bd, me);
      if (win) finish(me === 1 ? 'win' : 'lose'); else if (!cols(bd).length) finish('draw'); return true; }
    function tap(c) { if (over || turn !== 1) return; cur = c; if (dropRow(bd, c) < 0) { msg = '그 줄은 가득 찼어요.'; sfx('miss'); return draw(); }
      cnt++; msg = ''; sfx('tick'); drop(c, 1); if (over) return; turn = 2; draw();
      timer = setTimeout(() => { if (over) return; drop(fourMove(bd, 2, lv), 2); if (over) return; turn = 1; draw(); }, 420); }
    function finish(r) { over = true; ended = r;
      if (r === 'win') { const first = finishRec(KEY, P, lv, LV, cnt, true); reward(onReward, { game: 'buoyfour', score: Math.max(60, 160 + lv * 110 - cnt * 4), coins: first ? 5 : 1 }); sfx('win'); }
      else { reward(onReward, { game: 'buoyfour', score: r === 'draw' ? 40 : 15, coins: 0 }); sfx('miss'); } draw(); }
    function draw() {
      const w = new Set(win || []);
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🟠 내 주황 부표 <b>넷을 가로·세로·대각선</b>으로 먼저 이으면 이겨요. 상대가 셋을 이으면 꼭 막아요!</div>
        ${lvButtons(LV, lv, P.open, L => L, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '개'])))}
        ${bd ? `<div style="text-align:center;font-weight:800">🟠 나 : ${LV[lv]} 🟣 ${over ? '' : turn === 1 ? '· 내 차례' : '· 생각 중…'}</div>
        <div style="display:grid;grid-template-columns:repeat(${FW},minmax(0,44px));gap:3px;justify-content:center">${bd.map((v, k) => `<button type="button" data-c="${k % FW}" ${k < FW ? '' : 'tabindex="-1"'} aria-label="${k % FW + 1}번 줄" style="aspect-ratio:1;padding:0;border:0;border-radius:10px;font-size:26px;line-height:1;cursor:pointer;touch-action:manipulation;background:${w.has(k) ? '#B8860B' : k % FW === cur && !over && turn === 1 ? '#1F4560' : '#14293A'};outline:${k === last ? '2px solid #fff' : 'none'}">${v === 1 ? '🟠' : v === 2 ? '🟣' : ''}</button>`).join('')}</div>
        <div style="text-align:center;font-size:13px;min-height:20px">${msg}</div>` : ''}
        ${ended ? endCard(ended === 'win', ended === 'win' ? '부표 넷을 이었어요!' : ended === 'draw' ? '비겼어요' : `이번엔 ${LV[lv]} 승리!`, ended === 'win' ? `내 부표 ${cnt}개 만에. 바다의 진짜 부표에는 배를 묶거나 가까이 가지 않아요.` : '가운데 줄을 먼저 차지하면 이을 수 있는 길이 많아져요.', ended === 'win' && lv + 1 < LV.length ? '더 센 상대와' : '한 판 더') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => tap(+b.dataset.c));
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; bd = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv); }
    const kd = e => { if (over) return; if (+e.key >= 1 && +e.key <= FW) { e.preventDefault(); tap(+e.key - 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); cur = (cur + (e.key === 'ArrowLeft' ? FW - 1 : 1)) % FW; draw(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(cur); } };
    addEventListener('keydown', kd); draw();
    return () => { over = true; clearTimeout(timer); removeEventListener('keydown', kd); };
  }

  HotGames._g27 = { canMove, jumps, allJumps, makeJump, four, dropTo, cols, fourMove };   // 시험용
  HotGames.LIST.push(
    { id: 'cratetower', ic: '🧺', name: '어상자 옮겨 쌓기', desc: '큰 상자는 작은 상자 위에 못 올려요 — 탑 옮기기 퍼즐 4단계', mount: towerGame },
    { id: 'shelljump', ic: '🐚', name: '조개 뛰어넘기', desc: '옆 조개를 뛰어넘어 하나만 남기기 — 4단계, 늘 풀 수 있는 새 문제', mount: jumpGame },
    { id: 'buoyfour', ic: '🟠', name: '부표 넷 잇기', desc: '부표 넷을 먼저 이으면 승리 — 상대 3단계', mount: fourGame });
})();
