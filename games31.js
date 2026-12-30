/* 🎮 오늘의 새 게임 3종 — 2026-12-30 매일 업데이트(허락 3번 「게임·웹툰·이야기(매일)」, 게임은 매일 2~3개)
 * ① 🛶 섬 나룻배(강 건너기 논리형) ② 🪣 활어조 물 맞추기(물통 재기형) ③ 🗼 등대 자리 정하기(구역 논리형)
 * 장르 규칙만 빌리고 그림·이름은 모두 이 앱 것(글자 그림). HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴.
 * 끝나면 onReward({ game, score, coins }). 기록은 이 기기 localStorage(game.ferry / game.jug / game.lightspot)에만. 결제·광고 없음.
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


  /* ① 🛶 섬 나룻배 — 강 건너기 논리형. 선장님이 저어 섬까지 모두 옮겨요. 선장님이 없는 쪽에 함께 두면 안 되는 짝이 있어요.
   *    어떤 짐으로 할지 고른 뒤 모든 경우를 살펴(BFS) 가장 적은 건너기 횟수를 세고 나서 문제를 내요(언제나 풀 수 있음). */
  const FI = [['🐱', '고양이'], ['🐟', '생선'], ['🦐', '새우'], ['🐦', '갈매기'], ['🍙', '주먹밥'], ['🐶', '강아지'], ['🦀', '꽃게'], ['🧵', '낚싯줄']];
  const FX = [[0, 1, '고양이가 생선을 먹어요'], [1, 2, '산 생선이 새우를 먹어요'], [3, 1, '갈매기가 생선을 채 가요'], [3, 4, '갈매기가 주먹밥을 채 가요'], [5, 4, '강아지가 주먹밥을 먹어요'], [5, 0, '강아지와 고양이가 다퉈요'], [6, 7, '꽃게가 낚싯줄을 끊어요'], [0, 7, '고양이가 낚싯줄을 헝클어요'], [3, 2, '갈매기가 새우를 채 가요']];
  const ferryRules = it => FX.filter(r => it.includes(r[0]) && it.includes(r[1])).map(r => [it.indexOf(r[0]), it.indexOf(r[1]), r[2]]);
  const ferryBad = (rules, side, cap, k) => rules.find(r => side[r[0]] === k && side[r[1]] === k && cap !== k);   // k쪽에 선장님 없이 함께 있는 짝
  const ferryKey = s => s.side.join('') + s.cap;
  function ferryNext(rules, C, s) { // 다음에 갈 수 있는 안전한 상태들
    const here = s.side.map((v, i) => v === s.cap ? i : -1).filter(i => i >= 0), out = [];
    for (let m = 0; m < 1 << here.length; m++) { const load = here.filter((_, b) => m >> b & 1); if (load.length > C) continue;
      const side = s.side.slice(); load.forEach(i => side[i] = 1 - s.cap); if (!ferryBad(rules, side, 1 - s.cap, s.cap)) out.push({ side, cap: 1 - s.cap, load }); }
    return out; }
  function ferryDist(n, rules, C) { // 모두 섬에 도착한 상태에서 거꾸로 — 상태마다 남은 횟수
    const end = { side: Array(n).fill(1), cap: 1 }, dist = new Map([[ferryKey(end), 0]]), q = [end];
    for (let k = 0; k < q.length; k++) { const d = dist.get(ferryKey(q[k])); for (const s of ferryNext(rules, C, q[k])) { const y = ferryKey(s); if (!ferryBad(rules, q[k].side, q[k].cap, 1 - q[k].cap) && !dist.has(y)) { dist.set(y, d + 1); q.push(s); } } }
    return dist; }
  function ferryMake(n, C, lo, hi) { const ok = [];
    for (let m = 0; m < 256; m++) { const it = [...Array(8).keys()].filter(i => m >> i & 1); if (it.length !== n) continue; const rules = ferryRules(it); if (rules.length < 2) continue;
      const min = ferryDist(n, rules, C).get('0'.repeat(n) + '0'); if (min >= lo && min <= hi) ok.push({ it, rules, min }); }
    const Q = pick(ok); return { ...Q, C, dist: ferryDist(n, Q.rules, C), it: Q.it }; }
  function ferryGame(box, onReward) {
    const KEY = 'game.ferry', P = LS.get(KEY, { open: 0, best: {} }), LV = [[3, 1, 7, 7, '짐 3'], [4, 2, 5, 7, '짐 4'], [5, 2, 7, 11, '짐 5'], [6, 2, 7, 9, '짐 6']];
    let lv = Math.min(P.open, LV.length - 1), Q = null, s = null, load = [], hist = [], used = 0, hint = 0, over = true, ended = false, msg = '';
    function start(i) { lv = i; Q = ferryMake(...LV[lv].slice(0, 4)); s = { side: Array(Q.it.length).fill(0), cap: 0 }; load = []; hist = []; used = 0; hint = 0; over = false; ended = false; msg = '실을 짐을 누르고 「건너가기」를 눌러요.'; draw(); }
    function tap(i) { if (over || s.side[i] !== s.cap) return; if (load.includes(i)) load = load.filter(x => x !== i); else if (load.length < Q.C) load.push(i); else msg = `배에는 짐을 ${Q.C}개까지만 실어요.`; sfx('tick'); draw(); }
    function cross() { if (over) return; const side = s.side.slice(); load.forEach(i => side[i] = 1 - s.cap); const b = ferryBad(Q.rules, side, 1 - s.cap, s.cap);
      if (b) { msg = `⚠️ 그대로 떠나면 ${b[2]}! 다시 골라요.`; sfx('miss'); return draw(); }
      hist.push(s); s = { side, cap: 1 - s.cap }; load = []; used++; msg = s.cap ? '섬에 닿았어요.' : '부두로 돌아왔어요.'; sfx('tick');
      if (s.side.every(v => v)) { over = true; ended = true; const f = finishRec(KEY, P, lv, LV, used - Q.min + hint * 5); reward(onReward, { game: 'ferry', score: Math.max(30, 80 + lv * 60 - (used - Q.min) * 5 - hint * 20), coins: f ? 5 : 1 }); sfx('win'); } draw(); }
    function help() { if (over) return; const d = Q.dist.get(ferryKey(s)), n = ferryNext(Q.rules, Q.C, s).find(x => Q.dist.get(ferryKey(x)) === d - 1); if (!n) return; hint++; load = n.load; msg = `도움: ${load.length ? load.map(i => FI[Q.it[i]][1]).join('·') + '을(를) 싣고' : '빈 배로'} 건너가요. 앞으로 ${d}번 남았어요.`; draw(); }
    function draw() {
      const one = i => { const on = load.includes(i), f = FI[Q.it[i]]; return `<button type="button" data-i="${i}" aria-pressed="${on}" ${over || s.side[i] !== s.cap ? 'disabled' : ''} style="min-width:62px;min-height:62px;border-radius:12px;border:2px solid ${on ? '#FFD166' : 'transparent'};background:${on ? '#7A4A1E' : 'rgba(255,255,255,.14)'};color:#fff;font:700 12px inherit;cursor:pointer;touch-action:manipulation"><div style="font-size:26px;line-height:1.15">${f[0]}</div>${f[1]}</button>`; };
      const bank = (k, name, bg) => `<div data-bank="${k}" style="background:${bg};border-radius:12px;padding:8px;min-height:104px"><div style="font-weight:800;font-size:13px;margin-bottom:4px">${name}${s.cap === k ? ' · 🧑‍✈️ 선장님 여기' : ''}</div><div style="display:flex;gap:6px;flex-wrap:wrap">${Q.it.map((_, i) => s.side[i] === k ? one(i) : '').join('')}</div></div>`;
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🛶 선장님이 노를 저어 짐을 모두 <b>섬</b>으로 옮겨요. 배에는 정한 개수까지만 싣고, <b>선장님이 없는 쪽</b>에 다투는 짝을 함께 두면 안 돼요.</div>
        ${lvButtons(LV, lv, P.open, L => L[4], Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v ? '+' + v : '최소!'])))}
        ${Q ? `<div style="${CARD};font-size:13px">🚫 함께 두면 안 돼요: ${Q.rules.map(r => `<span style="white-space:nowrap">${FI[Q.it[r[0]]][0]}·${FI[Q.it[r[1]]][0]}</span>`).join(' / ')}</div>
        <div style="text-align:center;font-weight:800">건넌 횟수 ${used} · 가장 적은 횟수 ${Q.min}</div>
        ${bank(1, '🏝 섬', '#2F6B4A')}
        <div style="background:#12435F;border-radius:12px;padding:8px;text-align:center;display:grid;align-items:${s.cap ? 'start' : 'end'};min-height:74px"><div style="font-size:15px">🛶 ${load.length ? load.map(i => FI[Q.it[i]][0]).join(' ') : '빈 배'} <span style="font-size:12px">(${load.length}/${Q.C})</span></div></div>
        ${bank(0, '⚓ 부두', '#5A4630')}
        <div style="text-align:center;font-size:13px;min-height:20px" aria-live="polite">${msg}</div>
        ${over ? '' : `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap"><button type="button" data-cross style="${BTN};padding:0 18px;background:#2E8DB8">${s.cap ? '⬇ 부두로' : '⬆ 섬으로'} 건너가기</button><button type="button" data-undo ${hist.length ? '' : 'disabled'} style="${BTN};padding:0 14px;background:#2A4650;${hist.length ? '' : 'opacity:.45'}">↺ 한 번 뒤로</button><button type="button" data-help style="${BTN};padding:0 14px;background:#2A4650">💡 도움(점수 -20)</button></div>`}` : ''}
        ${ended ? endCard(true, '모두 섬에 도착했어요!', `${used}번 건넜어요(가장 적은 횟수 ${Q.min}번)${hint ? ` · 도움 ${hint}번` : ''}. 진짜 배도 정한 인원과 짐을 넘기지 않아요.`, lv + 1 < LV.length ? '다음 단계' : '새 문제') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => tap(+b.dataset.i));
      const on = (q, f) => { const b = box.querySelector(q); if (b) b.onclick = f; };
      on('[data-cross]', cross); on('[data-help]', help); on('[data-undo]', () => { if (hist.length) { s = hist.pop(); load = []; used++; msg = '뒤로 돌린 것도 1번으로 세요.'; draw(); } });
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = false; Q = null; draw(); } });
      on('[data-go]', () => start(ended && lv + 1 < LV.length ? lv + 1 : lv)); }
    draw();
    return () => { over = true; };
  }

  /* ② 🪣 활어조 물 맞추기 — 눈금 없는 물통으로 정한 양 만들기(물통 재기형). 1·2단계는 수도를 쓰고, 3·4단계는 처음 받은 물만 옮겨 담아요.
   *    갈 수 있는 모든 상태를 살펴 가장 적은 횟수를 세고 문제를 내요. */
  function jugNext(cap, tap, a) { const o = []; for (let i = 0; i < cap.length; i++) { if (tap && a[i] < cap[i]) { const b = a.slice(); b[i] = cap[i]; o.push([b, ['fill', i]]); } if (tap && a[i]) { const b = a.slice(); b[i] = 0; o.push([b, ['dump', i]]); }
      for (let j = 0; j < cap.length; j++) if (i !== j && a[i] && a[j] < cap[j]) { const v = Math.min(a[i], cap[j] - a[j]), b = a.slice(); b[i] -= v; b[j] += v; o.push([b, ['pour', i, j]]); } } return o; }
  function jugSolve(cap, tap, from, T) { // 가장 짧은 길(움직임 목록). 없으면 null
    const seen = new Map([[from.join(), null]]), q = [from];
    for (let k = 0; k < q.length; k++) { if (q[k].includes(T)) { const p = []; let c = q[k].join(); while (seen.get(c)) { const [pr, mv] = seen.get(c); p.unshift(mv); c = pr; } return p; }
      for (const [b, mv] of jugNext(cap, tap, q[k])) { const y = b.join(); if (!seen.has(y)) { seen.set(y, [q[k].join(), mv]); q.push(b); } } }
    return null; }
  function jugMake(n, tap, lo, hi) {
    for (let t = 0; t < 3000; t++) { let cap; if (tap) cap = shuffle([3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, n).sort((a, b) => b - a); else { const b = 3 + rnd(5), c = 2 + rnd(b - 2); cap = [b + c + rnd(3), b, c]; }
      if (new Set(cap).size < n) continue; const from = cap.map((c, i) => !tap && i === 0 ? c : 0), T = 1 + rnd(cap[0] - 1); if (cap.includes(T)) continue; const p = jugSolve(cap, tap, from, T); if (p && p.length >= lo && p.length <= hi) return { cap, tap, from, T, min: p.length }; }
    return tap ? { cap: [5, 3], tap, from: [0, 0], T: 4, min: 6 } : { cap: [8, 5, 3], tap, from: [8, 0, 0], T: 4, min: 6 }; }
  function jugGame(box, onReward) {
    const KEY = 'game.jug', P = LS.get(KEY, { open: 0, best: {} }), LV = [[2, true, 3, 5, '쉬움'], [2, true, 6, 8, '보통'], [3, false, 4, 6, '물 아끼기'], [3, false, 7, 11, '선장님']];
    let lv = Math.min(P.open, LV.length - 1), Q = null, a = [], sel = -1, used = 0, hint = 0, over = true, ended = false, msg = '';
    function start(i) { lv = i; Q = jugMake(...LV[lv].slice(0, 4)); a = Q.from.slice(); sel = -1; used = 0; hint = 0; over = false; ended = false; msg = '물통을 누르고, 부을 물통을 눌러요.'; draw(); }
    function act(mv) { if (over) return; const n = jugNext(Q.cap, Q.tap, a).find(x => x[1].join() === mv.join()); sel = -1; if (!n) { msg = '더 붓거나 담을 수 없어요.'; return draw(); }
      const [k, i, j] = mv; a = n[0]; used++; msg = k === 'fill' ? `${Q.cap[i]}L 물통을 가득 채웠어요.` : k === 'dump' ? `${Q.cap[i]}L 물통을 비웠어요.` : `${Q.cap[i]}L 물통에서 ${Q.cap[j]}L 물통으로 부었어요.`; sfx('tick');
      if (a.includes(Q.T)) { over = true; ended = true; const f = finishRec(KEY, P, lv, LV, used - Q.min + hint * 5); reward(onReward, { game: 'jug', score: Math.max(30, 80 + lv * 60 - (used - Q.min) * 5 - hint * 20), coins: f ? 5 : 1 }); sfx('win'); } draw(); }
    function tapJ(i) { if (over) return; if (sel < 0) { if (!a[i]) { msg = '빈 물통이에요. 물이 있는 통을 먼저 골라요.'; return draw(); } sel = i; msg = '어느 물통에 부을까요?'; return draw(); } if (sel === i) { sel = -1; msg = ''; return draw(); } act(['pour', sel, i]); }
    function help() { if (over) return; const p = jugSolve(Q.cap, Q.tap, a, Q.T); if (!p || !p.length) return; hint++; act(p[0]); if (!over) { msg = '도움: ' + msg + ` 앞으로 ${p.length - 1}번 남았어요.`; draw(); } }
    function draw() {
      const mx = Q ? Math.max(...Q.cap) : 1;
      const jug = i => { const h = 40 + Q.cap[i] / mx * 110, w = h * a[i] / Q.cap[i], hit = over && a[i] === Q.T; return `<div style="display:grid;gap:5px;justify-items:center;align-content:end"><button type="button" data-j="${i}" ${over ? 'disabled' : ''} aria-label="${Q.cap[i]}리터 물통, 지금 ${a[i]}리터" style="position:relative;width:78px;height:${h}px;border:3px solid ${hit || sel === i ? '#FFD166' : '#8FB6C8'};border-top-width:${sel === i ? 3 : 1}px;border-radius:6px 6px 16px 16px;background:#0E2236;overflow:hidden;cursor:pointer;padding:0;touch-action:manipulation"><span style="position:absolute;left:0;right:0;bottom:0;height:${w}px;background:linear-gradient(#4FC0E8,#1F6C8A)"></span><b style="position:absolute;left:0;right:0;bottom:8px;color:#fff;font-size:17px;text-shadow:0 1px 3px #000">${a[i]}L</b></button><div style="font-size:13px;font-weight:800">${Q.cap[i]}L 통</div>${Q.tap && !over ? `<button type="button" data-fill="${i}" style="${BTN};min-height:38px;width:78px;font-size:13px;background:#2E8DB8">채우기</button><button type="button" data-dump="${i}" style="${BTN};min-height:38px;width:78px;font-size:13px;background:#2A4650">비우기</button>` : ''}</div>`; };
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🪣 눈금 없는 물통으로 활어조에 넣을 물을 <b>딱 맞게</b> 재요. 물통을 누르고 다른 물통을 누르면 옮겨 부어요(가득 차거나 빌 때까지). ${LV[lv][1] ? '수도에서 채우고 비울 수 있어요.' : '이번엔 <b>처음 받은 물만</b> 써요. 버리지 않아요!'}</div>
        ${lvButtons(LV, lv, P.open, L => L[4], Object.fromEntries(Object.entries(P.best).map(([k, v]) => [k, v ? '+' + v : '최소!'])))}
        ${Q ? `<div style="text-align:center;font-weight:800;font-size:17px">🎯 한 통에 딱 ${Q.T}L 만들기</div><div style="text-align:center;font-weight:800">움직인 횟수 ${used} · 가장 적은 횟수 ${Q.min}</div>
        <div style="display:flex;gap:14px;justify-content:center;align-items:flex-end">${Q.cap.map((_, i) => jug(i)).join('')}</div>
        <div style="text-align:center;font-size:13px;min-height:20px" aria-live="polite">${msg}</div>
        ${over ? '' : `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap"><button type="button" data-reset style="${BTN};padding:0 14px;background:#2A4650">처음부터</button><button type="button" data-help style="${BTN};padding:0 14px;background:#2A4650">💡 도움(점수 -20)</button></div>`}` : ''}
        ${ended ? endCard(true, `딱 ${Q.T}L 완성!`, `${used}번 만에 쟀어요(가장 적은 횟수 ${Q.min}번)${hint ? ` · 도움 ${hint}번` : ''}. 물도 꼭 쓸 만큼만!`, lv + 1 < LV.length ? '다음 단계' : '새 문제') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      const all = (q, f) => box.querySelectorAll(q).forEach(b => b.onclick = () => f(b));
      all('[data-j]', b => tapJ(+b.dataset.j)); all('[data-fill]', b => act(['fill', +b.dataset.fill])); all('[data-dump]', b => act(['dump', +b.dataset.dump])); all('[data-help]', help);
      all('[data-reset]', () => { a = Q.from.slice(); used = 0; sel = -1; msg = '처음으로 돌아왔어요.'; draw(); });
      all('[data-lv]', b => { if (over) { lv = +b.dataset.lv; ended = false; Q = null; draw(); } }); all('[data-go]', () => start(ended && lv + 1 < LV.length ? lv + 1 : lv)); }
    draw();
    return () => { over = true; };
  }

  /* ③ 🗼 등대 자리 정하기 — 가로줄·세로줄·색 바다마다 등대 하나씩, 서로 닿지 않게(구역 논리형). 답이 하나뿐인 문제만 내요. */
  function lightSolve(N, reg, max) { const out = [], cur = []; (function go(r, cols, regs) { if (out.length >= max) return; if (r === N) { out.push(cur.slice()); return; }
      for (let c = 0; c < N; c++) { const g = reg[r * N + c]; if (cols >> c & 1 || regs >> g & 1 || (r && Math.abs(cur[r - 1] - c) < 2)) continue; cur[r] = c; go(r + 1, cols | 1 << c, regs | 1 << g); } })(0, 0, 0); return out; }
  const nb4 = (N, i) => { const r = i / N | 0, c = i % N, o = []; if (r) o.push(i - N); if (r < N - 1) o.push(i + N); if (c) o.push(i - 1); if (c < N - 1) o.push(i + 1); return o; };
  function joined(N, reg, g, skip) { const cells = reg.map((v, i) => v === g && i !== skip ? i : -1).filter(i => i >= 0); if (!cells.length) return false; const on = new Set([cells[0]]), st = [cells[0]]; while (st.length) nb4(N, st.pop()).forEach(j => { if (j !== skip && reg[j] === g && !on.has(j)) { on.add(j); st.push(j); } }); return on.size === cells.length; }
  function lightMake(N) { const t0 = Date.now();
    for (;;) { const sol = []; (function go(r) { if (r === N) return true; for (const c of shuffle([...Array(N).keys()])) if (!sol.slice(0, r).includes(c) && !(r && Math.abs(sol[r - 1] - c) < 2)) { sol[r] = c; if (go(r + 1)) return true; } sol.length = r; return false; })(0);
      const reg = Array(N * N).fill(-1); sol.forEach((c, r) => reg[r * N + c] = r);
      while (reg.includes(-1)) { const edge = []; reg.forEach((v, i) => { if (v < 0) nb4(N, i).forEach(j => { if (reg[j] >= 0) edge.push([i, reg[j]]); }); }); const [i, g] = pick(edge); reg[i] = g; }
      // 다른 답이 있으면 그 답에만 쓰이는 칸을 옆 구역으로 넘겨 없애기
      for (let k = 0; k < 120; k++) { const other = lightSolve(N, reg, 3).find(s => s.some((c, r) => c !== sol[r])); if (!other) return { N, reg, sol };
        const mv = []; other.forEach((c, r) => { const i = r * N + c; if (c === sol[r]) return; new Set(nb4(N, i).map(j => reg[j])).forEach(g => { if (g !== reg[i] && joined(N, reg, reg[i], i)) mv.push([i, g]); }); });
        if (!mv.length) break; const [i, g] = pick(mv); reg[i] = g; }
      if (Date.now() - t0 > 2500 && N > 5) return lightMake(N - 1); } }
  function lightGame(box, onReward) {
    const KEY = 'game.lightspot', P = LS.get(KEY, { open: 0, best: {} }), LV = [5, 6, 7, 8], COL = ['#C0563B', '#2E8DB8', '#3B9A66', '#B98A1E', '#8A5CC9', '#C95C8E', '#4E7480', '#7A5A3A'], TAG = '가나다라마바사아';
    let lv = Math.min(P.open, LV.length - 1), Q = null, m = [], hint = 0, t0 = 0, sec = 0, over = true, ended = false, cur = 0;
    function start(i) { lv = i; Q = lightMake(LV[lv]); m = Array(Q.N * Q.N).fill(0); hint = 0; t0 = Date.now(); over = false; ended = false; cur = 0; draw(); }
    function clash() { const { N, reg } = Q, L = m.map((v, i) => v === 2 ? i : -1).filter(i => i >= 0), bad = new Set(); L.forEach(a => L.forEach(b => { if (a >= b) return; const ra = a / N | 0, rb = b / N | 0, ca = a % N, cb = b % N; if (ra === rb || ca === cb || reg[a] === reg[b] || (Math.abs(ra - rb) < 2 && Math.abs(ca - cb) < 2)) { bad.add(a); bad.add(b); } })); return { L, bad }; }
    function check() { const c = clash(); if (c.L.length === Q.N && !c.bad.size) { over = true; ended = true; sec = Math.round((Date.now() - t0) / 1000); const f = finishRec(KEY, P, lv, LV, sec + hint * 30); reward(onReward, { game: 'lightspot', score: Math.max(30, 90 + lv * 60 - hint * 20 - Math.min(40, sec / 15 | 0)), coins: f ? 5 : 1 }); sfx('win'); } }
    function tap(i) { if (over) return; cur = i; m[i] = (m[i] + 1) % 3; sfx('tick'); check(); draw(true); }
    function help() { if (over) return; const wrong = m.findIndex((v, i) => v === 2 && Q.sol[i / Q.N | 0] !== i % Q.N); hint++; if (wrong >= 0) { m[wrong] = 1; cur = wrong; } else { const r = Q.sol.findIndex((c, k) => m[k * Q.N + c] !== 2); if (r >= 0) { cur = r * Q.N + Q.sol[r]; m[cur] = 2; } } check(); draw(); }
    function draw(focus) {
      const c = Q && clash(), N = Q && Q.N;
      box.innerHTML = `<div style="display:grid;gap:8px">
        <div style="${CARD};font-size:13px">🗼 <b>가로줄·세로줄·색 바다마다 등대를 하나씩</b> 세워요. 등대끼리는 대각선으로도 닿으면 안 돼요. 누를 때마다 빈칸 → ✕(아님) → 🗼. 답은 하나뿐이에요!</div>
        ${lvButtons(LV, lv, P.open, L => `${L}×${L}`, bestTxt(P, '초'))}
        ${Q ? `<div style="text-align:center;font-weight:800">🗼 ${c.L.length} / ${N}${c.bad.size ? ' · 빨간 테두리 등대가 규칙에 어긋나요' : ''}</div>
        <div role="group" aria-label="등대 자리 ${N}×${N}" style="display:grid;grid-template-columns:repeat(${N},minmax(0,1fr));width:100%;max-width:420px;justify-self:center;border:2px solid #0B1A26;border-radius:8px;overflow:hidden">${m.map((v, i) => { const g = Q.reg[i], r = i / N | 0, x = i % N, e = (o, d) => o || Q.reg[i + d] !== g ? '3px solid #0B1A26' : '1px solid rgba(0,0,0,.22)'; return `<button type="button" data-c="${i}" ${over ? 'disabled' : ''} aria-label="${r + 1}줄 ${x + 1}칸, ${TAG[g]} 바다, ${['빈칸', '아님 표시', '등대'][v]}" style="aspect-ratio:1;min-width:0;padding:0;border:0;border-right:${x === N - 1 ? 0 : e(false, 1)};border-bottom:${r === N - 1 ? 0 : e(false, N)};background:${COL[g]};color:#fff;font:800 ${v === 2 ? 22 : 15}px inherit;cursor:pointer;touch-action:manipulation;position:relative;${c.bad.has(i) ? 'box-shadow:inset 0 0 0 4px #FF3B30' : ''}"><span style="position:absolute;left:3px;top:1px;font-size:9px;opacity:.75">${TAG[g]}</span>${['', '✕', '🗼'][v]}</button>`; }).join('')}</div>
        ${over ? '' : `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap"><button type="button" data-clear style="${BTN};padding:0 14px;background:#2A4650">모두 지우기</button><button type="button" data-help style="${BTN};padding:0 14px;background:#2A4650">💡 도움(점수 -20)</button></div>`}` : ''}
        ${ended ? endCard(true, '바다가 환해졌어요!', `${sec}초 걸렸어요${hint ? ` · 도움 ${hint}번` : ''}. 등대마다 불빛 색과 깜빡이는 방식이 달라서 배가 자리를 알 수 있어요.`, lv + 1 < LV.length ? '다음 단계' : '새 바다') : over ? `<button type="button" data-go style="${BTN};background:#E2572B">시작하기</button>` : ''}</div>`;
      box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => tap(+b.dataset.c)); if (focus && !over) { const b = box.querySelector(`[data-c="${cur}"]`); if (b) b.focus({ preventScroll: true }); }
      const on = (q, f) => { const b = box.querySelector(q); if (b) b.onclick = f; }; on('[data-help]', help); on('[data-clear]', () => { m.fill(0); draw(); });
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (over) { lv = +b.dataset.lv; ended = false; Q = null; draw(); } });
      on('[data-go]', () => start(ended && lv + 1 < LV.length ? lv + 1 : lv)); }
    const kd = e => { if (over || !Q) return; const N = Q.N, d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: N, ArrowUp: -N }[e.key]; if (d == null) return; e.preventDefault(); const n = cur + d; if (n < 0 || n >= N * N || (Math.abs(d) === 1 && (n / N | 0) !== (cur / N | 0))) return; cur = n; const b = box.querySelector(`[data-c="${n}"]`); if (b) b.focus(); };
    addEventListener('keydown', kd); draw();
    return () => { over = true; removeEventListener('keydown', kd); };
  }

  HotGames._g31 = { ferryMake, ferryDist, ferryNext, ferryKey, jugMake, jugSolve, jugNext, lightMake, lightSolve };   // 시험용
  HotGames.LIST.push(
    { id: 'ferry', ic: '🛶', name: '섬 나룻배', desc: '다투는 짐은 떼어 놓고 모두 섬으로 옮기기 — 4단계', mount: ferryGame },
    { id: 'jug', ic: '🪣', name: '활어조 물 맞추기', desc: '눈금 없는 물통으로 물을 딱 맞게 재기 — 4단계', mount: jugGame },
    { id: 'lightspot', ic: '🗼', name: '등대 자리 정하기', desc: '줄마다, 색 바다마다 등대 하나씩 — 4단계', mount: lightGame });
})();
