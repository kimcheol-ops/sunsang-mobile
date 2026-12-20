/* 🎮 오늘의 새 게임 3종 — 2026-12-20 매일 업데이트(허락 3번 「게임·웹툰·이야기(매일)」, 게임은 매일 2~3개)
 * ① 🔐 봉돌 상자 암호(암호 추리형) ② 💡 부두 등불 모두 켜기(불 켜고 끄기 퍼즐형) ③ ⚪ 바다 돌 뒤집기(돌 뒤집기 대결형)
 * 장르 규칙만 빌리고 그림·이름은 모두 이 앱 것(글자 그림). HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴.
 * 끝나면 onReward({ game, score, coins }). 기록은 이 기기 localStorage(game.sinkcode / game.pierlight / game.seaflip)에만. 결제·광고 없음.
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


  /* ① 🔐 봉돌 상자 암호 — 봉돌 호수를 순서대로 맞혀요. 🟢 = 호수·자리 모두 맞음, 🟡 = 호수만 맞음(자리는 다름). */
  // 채점: 같은 호수가 두 번 나와도 한 번씩만 세어요.
  function judge(code, g) {
    let hit = 0, near = 0; const a = [], b = [];
    code.forEach((c, i) => { if (c === g[i]) hit++; else { a.push(c); b.push(g[i]); } });
    b.forEach(v => { const k = a.indexOf(v); if (k >= 0) { near++; a.splice(k, 1); } });
    return [hit, near]; }
  function codeGame(box, onReward) {
    const KEY = 'game.sinkcode', P = LS.get(KEY, { open: 0, best: {} });
    const LV = [{ n: 3, k: 5, t: 8, dup: false }, { n: 4, k: 6, t: 9, dup: false }, { n: 4, k: 6, t: 9, dup: true }];
    const HO = [10, 20, 30, 40, 50, 60], COL = ['#2E9BE6', '#3BB273', '#B8860B', '#E2572B', '#B06AD9', '#D6457A'];
    let lv = Math.min(P.open, LV.length - 1), L, code, cur, log, over = true, ended = null, msg = '';
    function start(i) { lv = i; L = LV[lv]; const all = [...Array(L.k).keys()];
      code = L.dup ? [...Array(L.n)].map(() => pick(all)) : shuffle(all).slice(0, L.n);
      cur = []; log = []; over = false; ended = null; msg = `봉돌 ${L.n}개를 순서대로 골라요(1~${L.k} 키, 지우기는 ⌫).`; draw(); }
    function add(v) { if (over || cur.length >= L.n) return; cur.push(v); sfx('tick'); draw(); }
    function del() { if (over || !cur.length) return; cur.pop(); draw(); }
    function check() { if (over) return; if (cur.length < L.n) { msg = `${L.n}개를 모두 골라야 확인할 수 있어요.`; sfx('miss'); return draw(); }
      const r = judge(code, cur); log.push({ g: cur, r }); cur = []; msg = '';
      if (r[0] === L.n) { over = true; ended = 'win'; const first = finishRec(KEY, P, lv, LV, log.length, true);
        reward(onReward, { game: 'sinkcode', score: Math.max(30, 140 + lv * 100 + (L.t - log.length) * 12), coins: first ? 5 : 1 }); sfx('win'); }
      else if (log.length >= L.t) { over = true; ended = 'lose'; reward(onReward, { game: 'sinkcode', score: 10, coins: 0 }); sfx('miss'); }
      draw(); }
    const chip = v => `<span style="display:inline-grid;place-items:center;width:42px;height:34px;border-radius:17px;font-weight:800;color:#fff;background:${v == null ? '#183247' : COL[v]};border:1px solid #2D5070">${v == null ? '' : HO[v]}</span>`;
    function draw() {
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🔐 봉돌 상자가 잠겼어요! 호수 순서를 추리해요. <b>🟢 호수·자리 모두 맞음 · 🟡 호수만 맞음</b>(자리 순서대로 보여 주는 건 아니에요).${L && L.dup ? ' 이 단계는 같은 호수가 두 번 나올 수 있어요!' : ''}</div>
        ${lvButtons(LV, lv, P.open, (L, i) => ['3칸', '4칸', '4칸·겹침'][i], Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '번'])))}
        ${L ? `<div style="display:grid;gap:4px;justify-content:center">${log.map((x, i) => `<div style="display:flex;gap:4px;align-items:center"><small style="width:18px">${i + 1}</small>${x.g.map(chip).join('')}<span style="min-width:76px">${'🟢'.repeat(x.r[0])}${'🟡'.repeat(x.r[1])}${x.r[0] + x.r[1] ? '' : '없음'}</span></div>`).join('')}
        ${over ? '' : `<div style="display:flex;gap:4px;align-items:center"><small style="width:18px">▶</small>${[...Array(L.n).keys()].map(i => chip(cur[i])).join('')}<span style="min-width:76px;font-size:12px">남은 기회 ${L.t - log.length}</span></div>`}</div>
        ${over ? '' : `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">${[...Array(L.k).keys()].map(v => `<button type="button" data-v="${v}" style="${BTN};width:52px;background:${COL[v]}">${HO[v]}호</button>`).join('')}</div>
        <div style="display:flex;gap:8px;justify-content:center"><button type="button" data-del style="${BTN};padding:0 14px;background:#2A4650">⌫ 지우기</button><button type="button" data-ok style="${BTN};padding:0 18px;background:#E2572B">열어 보기</button></div>`}
        <div style="text-align:center;font-size:13px;min-height:20px">${msg}</div>` : ''}
        ${ended ? endCard(ended === 'win', ended === 'win' ? '상자가 열렸어요!' : '아쉬워요', ended === 'win' ? `${log.length}번 만에 맞혔어요. 배에서는 선장님이 말한 호수로 모두 맞춰야 줄이 덜 엉켜요.` : `정답은 ${code.map(v => HO[v] + '호').join(' · ')}. 🟡가 나오면 자리를 바꿔 봐요.`, ended === 'win' && lv + 1 < LV.length ? '다음 단계' : '한 번 더') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => add(+b.dataset.v));
      const d = box.querySelector('[data-del]'); if (d) d.onclick = del;
      const o = box.querySelector('[data-ok]'); if (o) o.onclick = check;
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; L = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv); }
    const kd = e => { if (over) return; const n = +e.key;
      if (n >= 1 && n <= L.k) { e.preventDefault(); add(n - 1); } else if (e.key === 'Backspace') { e.preventDefault(); del(); } else if (e.key === 'Enter') { e.preventDefault(); check(); } };
    addEventListener('keydown', kd); draw();
    return () => { over = true; removeEventListener('keydown', kd); };
  }

  /* ② 💡 부두 등불 모두 켜기 — 등불을 누르면 그 등불과 위·아래·왼쪽·오른쪽이 함께 켜지고 꺼져요.
   *    다 켜진 판에서 거꾸로 눌러 만든 문제라 언제나 풀 수 있어요. */
  function press(on, n, k) { const r = k / n | 0, c = k % n;
    [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const y = r + a, x = c + b; if (y >= 0 && x >= 0 && y < n && x < n) on[y * n + x] = !on[y * n + x]; }); }
  function lightGame(box, onReward) {
    const KEY = 'game.pierlight', P = LS.get(KEY, { open: 0, best: {} });
    const LV = [{ n: 3, p: 3 }, { n: 4, p: 5 }, { n: 5, p: 7 }, { n: 5, p: 11 }];
    let lv = Math.min(P.open, LV.length - 1), L, on, first0, ans, moves = 0, cursor = 0, over = true, ended = null, tip = -1;
    function start(i, same) { lv = i; L = LV[lv];
      if (!same) do { on = Array(L.n * L.n).fill(true); ans = new Set(shuffle([...Array(L.n * L.n).keys()]).slice(0, L.p)); ans.forEach(k => press(on, L.n, k)); first0 = { on: on.slice(), ans: [...ans] }; } while (on.every(Boolean));
      else { on = first0.on.slice(); ans = new Set(first0.ans); }
      moves = 0; cursor = 0; tip = -1; over = false; ended = null; draw(); }
    function tap(k) { if (over) return; cursor = k; tip = -1; press(on, L.n, k); moves++; ans.has(k) ? ans.delete(k) : ans.add(k); sfx('tick');
      if (on.every(Boolean)) { over = true; ended = 'win'; const first = finishRec(KEY, P, lv, LV, moves, true);
        reward(onReward, { game: 'pierlight', score: Math.max(30, 120 + lv * 90 - moves * 3), coins: first ? 5 : 1 }); sfx('win'); }
      draw(); }
    function hint() { if (over || !ans.size) return; tip = [...ans][0]; moves++; draw(); }   // 도움말은 1번 누른 것으로 셈
    function draw() {
      const n = L ? L.n : 0, sz = n ? Math.min(64, Math.floor(310 / n)) : 0;
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">💡 등불 하나를 누르면 <b>위·아래·왼쪽·오른쪽 등불도 함께</b> 바뀌어요. 부두의 등불을 모두 켜요! (방향키 + Enter도 돼요)</div>
        ${lvButtons(LV, lv, P.open, (L, i) => `${L.n}×${L.n}${i === 3 ? ' 어려움' : ''}`, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '번'])))}
        ${L ? `<div style="display:grid;grid-template-columns:repeat(${n},${sz}px);gap:4px;justify-content:center">${on.map((v, k) => `<button type="button" data-k="${k}" aria-label="${(k / n | 0) + 1}줄 ${k % n + 1}칸 ${v ? '켜짐' : '꺼짐'}" style="width:${sz}px;height:${sz}px;border:0;border-radius:12px;font-size:${Math.round(sz * .45)}px;cursor:pointer;touch-action:manipulation;background:${v ? '#FFD166' : '#14293A'};outline:${k === tip ? '3px solid #E2572B' : k === cursor && !over ? '2px solid #8CC8FF' : 'none'}">${v ? '💡' : '🌑'}</button>`).join('')}</div>
        <div style="display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap"><span>누른 횟수 <b>${moves}</b> · 꺼진 등불 ${on.filter(v => !v).length}</span>${over ? '' : `<button type="button" data-re style="${BTN};min-height:38px;padding:0 12px;background:#2A4650">↺ 처음부터</button><button type="button" data-tip style="${BTN};min-height:38px;padding:0 12px;background:#2A4650">🧜 도움말(+1번)</button>`}</div>` : ''}
        ${ended ? endCard(true, '부두가 환해졌어요!', `${moves}번 만에. 밤 선착장에선 머리 전등도 꼭 챙겨요.`, lv + 1 < LV.length ? '다음 단계' : '새 문제') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => tap(+b.dataset.k));
      const re = box.querySelector('[data-re]'); if (re) re.onclick = () => start(lv, true);
      const tp = box.querySelector('[data-tip]'); if (tp) tp.onclick = hint;
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; L = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended && lv + 1 < LV.length ? lv + 1 : lv); }
    const kd = e => { if (over) return; const n = L.n, d = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (d != null) { e.preventDefault(); const nx = cursor + d; if (nx >= 0 && nx < n * n && !(Math.abs(d) === 1 && (cursor / n | 0) !== (nx / n | 0))) { cursor = nx; draw(); } }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(cursor); } };
    addEventListener('keydown', kd); draw();
    return () => { over = true; removeEventListener('keydown', kd); };
  }

  /* ③ ⚪ 바다 돌 뒤집기 — 6×6 판에서 내 조개(🐚)로 상대 게(🦀)를 줄로 끼우면 모두 내 것으로 뒤집혀요. 많은 쪽이 이겨요. */
  const FN = 6, DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  function flips(bd, k, me) { if (bd[k]) return []; const r = k / FN | 0, c = k % FN, out = [];
    DIRS.forEach(([a, b]) => { const run = []; let y = r + a, x = c + b;
      while (y >= 0 && x >= 0 && y < FN && x < FN && bd[y * FN + x] === 3 - me) { run.push(y * FN + x); y += a; x += b; }
      if (run.length && y >= 0 && x >= 0 && y < FN && x < FN && bd[y * FN + x] === me) out.push(...run); });
    return out; }
  const legal = (bd, me) => bd.map((v, k) => k).filter(k => flips(bd, k, me).length);
  const put = (bd, k, me) => { const b = bd.slice(); flips(bd, k, me).forEach(i => b[i] = me); b[k] = me; return b; };
  const newBoard = () => { const b = Array(FN * FN).fill(0); b[14] = b[21] = 2; b[15] = b[20] = 1; return b; };
  function value(bd, me) { const corner = [0, 5, 30, 35], risky = [[1, 0], [6, 0], [7, 0], [4, 5], [11, 5], [10, 5], [24, 30], [31, 30], [25, 30], [34, 35], [29, 35], [28, 35]]; let s = 0;
    bd.forEach(v => { if (v) s += v === me ? 1 : -1; });
    corner.forEach(k => { if (bd[k]) s += bd[k] === me ? 25 : -25; });
    risky.forEach(([k, c]) => { if (bd[k] && !bd[c]) s += bd[k] === me ? -7 : 7; });
    return s + 2 * (legal(bd, me).length - legal(bd, 3 - me).length); }
  function aiMove(bd, me, lv) { const ms = legal(bd, me); if (!ms.length) return -1; if (lv === 0) return pick(ms);
    const sc = ms.map(k => { const b = put(bd, k, me); if (lv === 1) return value(b, me);
      const rs = legal(b, 3 - me); return rs.length ? Math.min(...rs.map(q => value(put(b, q, 3 - me), me))) : value(b, me) + 10; });
    const top = Math.max(...sc); return pick(ms.filter((k, i) => sc[i] === top)); }
  function flipGame(box, onReward) {
    const KEY = 'game.seaflip', P = LS.get(KEY, { open: 0, best: {} }), LV = ['아기 게', '꽃게', '대왕 게'];
    let lv = Math.min(P.open, LV.length - 1), bd = null, turn = 1, cursor = 14, last = -1, over = true, ended = null, msg = '', timer = 0;
    const cnt = me => bd.filter(v => v === me).length;
    function start(i) { clearTimeout(timer); lv = i; bd = newBoard(); turn = 1; last = -1; cursor = 14; over = false; ended = null; msg = '노란 점이 놓을 수 있는 자리예요.'; draw(); }
    function next() { const me = legal(bd, 1).length, you = legal(bd, 2).length;
      if (!me && !you) return finish();
      if (turn === 2 && !you) { turn = 1; msg = '게가 놓을 곳이 없어서 한 번 더 내 차례!'; }
      else if (turn === 1 && !me) { turn = 2; msg = '놓을 곳이 없어서 게 차례로 넘어가요.'; }
      draw(); if (turn === 2) { clearTimeout(timer); timer = setTimeout(() => { if (over) return; const k = aiMove(bd, 2, lv); last = k; bd = put(bd, k, 2); turn = 1; msg = ''; next(); }, 450); } }
    function tap(k) { if (over || turn !== 1) return; cursor = k; if (!flips(bd, k, 1).length) { msg = '거기엔 못 놓아요 — 게를 줄로 끼울 수 있는 노란 점 자리에!'; sfx('miss'); return draw(); }
      bd = put(bd, k, 1); last = k; turn = 2; msg = ''; sfx('tick'); next(); }
    function finish() { over = true; const a = cnt(1), b = cnt(2); ended = a > b ? 'win' : a === b ? 'draw' : 'lose';
      if (ended === 'win') { const first = finishRec(KEY, P, lv, LV, a, false); reward(onReward, { game: 'seaflip', score: 100 + lv * 100 + (a - b) * 4, coins: first ? 5 : 1 }); sfx('win'); }
      else { reward(onReward, { game: 'seaflip', score: 20 + a, coins: 0 }); sfx('miss'); } draw(); }
    function draw() {
      const ok = bd && !over && turn === 1 ? new Set(legal(bd, 1)) : new Set();
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">⚪ 내 🐚와 🐚 사이에 🦀를 <b>가로·세로·대각선</b>으로 끼우면 모두 🐚가 돼요. 끝났을 때 많은 쪽이 이겨요. 모서리는 다시 뒤집히지 않아요!</div>
        ${lvButtons(LV, lv, P.open, L => L, Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v + '개'])))}
        ${bd ? `<div style="text-align:center;font-weight:800">🐚 ${cnt(1)} : ${cnt(2)} 🦀 ${over ? '' : turn === 1 ? '· 내 차례' : '· 게가 생각 중…'}</div>
        <div style="display:grid;grid-template-columns:repeat(${FN},48px);gap:3px;justify-content:center">${bd.map((v, k) => `<button type="button" data-k="${k}" aria-label="${(k / FN | 0) + 1}줄 ${k % FN + 1}칸" style="width:48px;height:48px;border:0;border-radius:8px;font-size:26px;cursor:pointer;touch-action:manipulation;color:#FFD166;background:${v === 1 ? '#2E6E8A' : v === 2 ? '#7A3A2A' : '#183247'};outline:${k === last ? '2px solid #fff' : k === cursor && !over ? '2px solid #8CC8FF' : 'none'}">${v === 1 ? '🐚' : v === 2 ? '🦀' : ok.has(k) ? '•' : ''}</button>`).join('')}</div>
        <div style="text-align:center;font-size:13px;min-height:20px">${msg}</div>` : ''}
        ${ended ? endCard(ended === 'win', ended === 'win' ? '이겼어요!' : ended === 'draw' ? '비겼어요' : '게가 이겼어요', `🐚 ${cnt(1)} : ${cnt(2)} 🦀${ended === 'win' ? '' : ' — 모서리를 먼저 차지해 봐요.'}`, ended === 'win' && lv + 1 < LV.length ? '더 센 게와' : '한 판 더') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => tap(+b.dataset.k));
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = null; bd = null; draw(); } });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(ended === 'win' && lv + 1 < LV.length ? lv + 1 : lv); }
    const kd = e => { if (over) return; const d = { ArrowUp: -FN, ArrowDown: FN, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (d != null) { e.preventDefault(); const nx = cursor + d; if (nx >= 0 && nx < FN * FN && !(Math.abs(d) === 1 && (cursor / FN | 0) !== (nx / FN | 0))) { cursor = nx; draw(); } }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(cursor); } };
    addEventListener('keydown', kd); draw();
    return () => { over = true; clearTimeout(timer); removeEventListener('keydown', kd); };
  }

  HotGames._g26 = { judge, press, legal, put, aiMove, newBoard };   // 시험용
  HotGames.LIST.push(
    { id: 'sinkcode', ic: '🔐', name: '봉돌 상자 암호', desc: '🟢🟡 힌트로 봉돌 호수 순서를 추리해 상자 열기 — 3단계', mount: codeGame },
    { id: 'pierlight', ic: '💡', name: '부두 등불 모두 켜기', desc: '하나를 누르면 옆 등불도 함께 바뀌는 퍼즐 — 4단계', mount: lightGame },
    { id: 'seaflip', ic: '🐚', name: '바다 돌 뒤집기', desc: '조개로 게를 끼워 뒤집는 6×6 대결 — 상대 3단계', mount: flipGame });
})();
