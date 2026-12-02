/* 📦 밀기 퍼즐 장르 게임 1종 — 허락 3번(게임 매일) 2026-12-02 (PC · 휴대폰 앱 · 조황 수첩 공용, games15.js 뒤에 로드)
 * 「아이스박스 나르기」 — 아이스박스를 밀어서(당길 수는 없음) 노란 자리에 모두 놓으면 성공. 5단계, 되돌리기·처음부터.
 * HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴. 끝나면 onReward({ game, score, coins })
 * 기록은 이 기기 localStorage(game.push)에만. 결제·광고 없음, 실제 업체·제품 이름 없음. 그림은 글자 그림만.
 */
(function () {
  'use strict';
  if (!window.HotGames) return;
  const sfx = k => window.GameHub && GameHub.sfx && GameHub.sfx(k);
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const BTN = 'min-height:46px;border:0;border-radius:12px;font:700 15px inherit;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;color:#fff';
  const CARD = 'padding:10px 12px;border-radius:12px;background:var(--sea-soft,#1F3A50);line-height:1.55';
  // # 벽(난간) · 빈칸 갑판 · $ 아이스박스 · . 놓을 자리 · @ 나 · * 자리에 놓인 아이스박스
  const LEVELS = [
    ['########', '#      #', '#@ $  .#', '#      #', '########'],
    ['#######', '#. .  #', '#  $  #', '# $@  #', '#     #', '#######'],
    ['########', '#   #  #', '# $  . #', '# @# $ #', '#   .  #', '########'],
    ['########', '#  .   #', '# $##  #', '#  @ $ #', '# .$ . #', '#      #', '########'],
    ['########', '#  ..  #', '#  $   #', '## ## ##', '#  $ $ #', '# @  . #', '########'],
  ];
  const MOVES = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
  function parse(lv) { const s = { w: new Set(), g: new Set(), b: new Set(), p: 0, R: lv.length, C: lv[0].length };
    lv.forEach((row, r) => [...row].forEach((ch, c) => { const k = r * 20 + c; if (ch === '#') s.w.add(k); if (ch === '.' || ch === '*') s.g.add(k); if (ch === '$' || ch === '*') s.b.add(k); if (ch === '@') s.p = k; })); return s; }
  function step(s, d) { const v = d[0] * 20 + d[1], n = s.p + v; if (s.w.has(n)) return null;
    if (s.b.has(n)) { const m = n + v; if (s.w.has(m) || s.b.has(m)) return null; const b = new Set(s.b); b.delete(n); b.add(m); return Object.assign({}, s, { p: n, b, pushed: true }); }
    return Object.assign({}, s, { p: n, pushed: false }); }
  const won = s => [...s.b].every(k => s.g.has(k));
  function pushGame(box, onReward) {
    const P = LS.get('game.push', { best: {}, open: 0 });
    let lv = Math.min(P.open, LEVELS.length - 1), s, hist, moves, over;
    const kd = e => { if (!box.isConnected || !box.querySelector('[data-push]')) return removeEventListener('keydown', kd); const d = MOVES[e.key]; if (d) { e.preventDefault(); go(d); } };
    addEventListener('keydown', kd);
    function start(n) { lv = n; s = parse(LEVELS[lv]); hist = []; moves = 0; over = false; draw(); }
    function go(d) { if (over) return; const n = step(s, d); if (!n) return; hist.push(s); s = n; moves++; if (n.pushed) sfx('tick');
      if (won(s)) { over = true; const first = !P.best[lv]; P.best[lv] = Math.min(P.best[lv] || 1e9, moves); P.open = Math.max(P.open, Math.min(LEVELS.length - 1, lv + 1)); LS.set('game.push', P); sfx('win');
        if (onReward) try { onReward({ game: 'push', score: Math.max(10, 200 + lv * 100 - moves), coins: first ? 6 : 1 }); } catch (e) {} }
      draw(); }
    function draw() {
      const cells = []; for (let r = 0; r < s.R; r++) for (let c = 0; c < s.C; c++) { const k = r * 20 + c, wall = s.w.has(k), goal = s.g.has(k), bx = s.b.has(k), me = s.p === k;
        cells.push(`<div style="aspect-ratio:1;border-radius:6px;display:grid;place-items:center;font-size:22px;background:${wall ? '#3A4652' : goal ? '#B88A1E' : '#12415A'};${bx && goal ? 'outline:3px solid #6FD3A4;outline-offset:-3px' : ''}">${wall ? '' : bx ? '🧊' : me ? '🧍' : goal ? '⭕' : ''}</div>`); }
      box.innerHTML = `<div data-push style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">📦 <b>아이스박스 나르기</b> — 아이스박스(🧊)를 <b>밀어서</b> 노란 자리(⭕)에 모두 놓아요. 당길 수는 없으니 구석에 밀어 넣지 않게 조심! 화살표 키나 아래 단추로 움직여요.</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${LEVELS.map((_, i) => `<button type="button" data-lv="${i}" ${i > P.open ? 'disabled' : ''} style="${BTN};min-width:52px;background:${i === lv ? '#E2572B' : '#2A4650'};${i > P.open ? 'opacity:.45' : ''}">${i > P.open ? '🔒' : i + 1}${P.best[i] ? ' ⭐' : ''}</button>`).join('')}</div>
        <div style="font-weight:700;font-size:14px">${lv + 1}단계 · 걸음 ${moves}${P.best[lv] ? ` · 내 최고 ${P.best[lv]}걸음` : ''}</div>
        <div style="display:grid;grid-template-columns:repeat(${s.C},minmax(0,1fr));gap:3px">${cells.join('')}</div>
        ${over ? `<div style="${CARD};text-align:center"><b style="font-size:18px">🎉 ${lv + 1}단계 성공! ${moves}걸음</b><div style="font-size:13px">무거운 짐은 천천히, 통로를 막지 않게 정리하면 배 위가 안전해요.</div>${lv + 1 < LEVELS.length ? `<button type="button" data-next style="${BTN};background:#E2572B;padding:0 18px;margin-top:6px">다음 단계 ▶</button>` : '<div>모든 단계를 끝냈어요! 🏆</div>'}</div>` : ''}
        <div style="display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center"><span></span><button type="button" data-d="ArrowUp" aria-label="위" style="${BTN};background:#2A4650">▲</button><span></span><button type="button" data-d="ArrowLeft" aria-label="왼쪽" style="${BTN};background:#2A4650">◀</button><button type="button" data-d="ArrowDown" aria-label="아래" style="${BTN};background:#2A4650">▼</button><button type="button" data-d="ArrowRight" aria-label="오른쪽" style="${BTN};background:#2A4650">▶</button></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><button type="button" data-undo style="${BTN};background:#2A4650">↩ 되돌리기</button><button type="button" data-re style="${BTN};background:#2A4650">↻ 처음부터</button></div></div>`;
      const q = x => box.querySelector(x);
      box.querySelectorAll('[data-d]').forEach(b => b.onclick = () => go(MOVES[b.dataset.d]));
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => start(+b.dataset.lv));
      q('[data-undo]').onclick = () => { if (!over && hist.length) { s = hist.pop(); moves--; draw(); } };
      q('[data-re]').onclick = () => start(lv);
      const nx = q('[data-next]'); if (nx) nx.onclick = () => start(lv + 1);
    }
    start(lv);
  }
  HotGames.LIST.push({ id: 'push', ic: '📦', name: '아이스박스 나르기', desc: '밀어서 노란 자리에 쏙! 되돌리기 되는 밀기 퍼즐 5단계', mount: pushGame });
  HotGames._push = { LEVELS, parse, step, won, MOVES };   // 시험용
})();
