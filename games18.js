/* 🎵 리듬 장르 게임 1종 — 허락 3번(게임 매일) 2026-12-08 (PC · 휴대폰 앱 공용, games17.js 뒤에 로드)
 * 「입질 리듬 챔질」 — 세 줄로 내려오는 입질(🐟)이 아래 선에 닿을 때 그 줄을 눌러 챔질. 3단계(잔잔·물살·사리), 연속 성공(콤보).
 * HotGames.LIST에 더해지므로 게임 메뉴에 자동으로 나옴. 끝나면 onReward({ game, score, coins })
 * 기록은 이 기기 localStorage(game.rhythm)에만. 결제·광고 없음, 실제 업체·제품 이름 없음. 그림은 글자 그림만.
 */
(function () {
  'use strict';
  if (!window.HotGames) return;
  const sfx = k => window.GameHub && GameHub.sfx && GameHub.sfx(k);
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const BTN = 'min-height:52px;border:0;border-radius:12px;font:700 15px inherit;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;color:#fff';
  const CARD = 'padding:10px 12px;border-radius:12px;background:var(--sea-soft,#1F3A50);line-height:1.55';
  // [이름, 떨어지는 시간(ms), 박자 간격(ms), 입질 수, 같은 박에 두 줄이 나올 확률]
  const LEVELS = [['🌊 잔잔한 물', 1900, 700, 24, 0], ['🌀 물살 있는 날', 1500, 520, 32, .12], ['⚡ 사리 물때', 1200, 400, 40, .22]];
  const GOOD = 90, OK = 170;   // 판정 창(ms): 딱 맞음 / 챔질 성공
  const KEYS = { ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2, a: 0, s: 1, d: 2, A: 0, S: 1, D: 2 };

  function makeChart(lv, seed) {
    let r = seed; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    const [, , gap, n, dbl] = LEVELS[lv], notes = []; let t = 1500, last = -1;
    while (notes.length < n) {
      let lane = Math.floor(rnd() * 3); if (lane === last && rnd() < .5) lane = (lane + 1) % 3; last = lane;
      notes.push({ t, lane, hit: 0 });
      if (rnd() < dbl && notes.length < n) notes.push({ t, lane: (lane + 1 + Math.floor(rnd() * 2)) % 3, hit: 0 });
      t += gap * (rnd() < .25 ? 2 : 1);
    }
    return notes;
  }

  function rhythmGame(box, onReward) {
    const P = LS.get('game.rhythm', { best: {}, open: 0 });
    let lv = Math.min(P.open, LEVELS.length - 1), notes = [], t0 = 0, iv = 0, score = 0, combo = 0, maxCombo = 0, good = 0, okc = 0, miss = 0, over = true, msg = '';
    const kd = e => { if (!box.isConnected || !box.querySelector('[data-rhythm]')) { removeEventListener('keydown', kd); return; } if (e.key in KEYS) { e.preventDefault(); tap(KEYS[e.key]); } else if (e.key === ' ' && over) { e.preventDefault(); start(lv); } };
    addEventListener('keydown', kd);
    const now = () => performance.now() - t0;
    function start(n) {
      lv = n; notes = makeChart(lv, 7 + lv * 31 + (Date.now() % 997)); score = combo = maxCombo = good = okc = miss = 0; over = false; msg = '아래 선에 🐟가 닿을 때 그 줄을 눌러요!';
      draw(); t0 = performance.now(); clearInterval(iv); iv = setInterval(tick, 30);
    }
    function judge(n, dt) {
      const a = Math.abs(dt); n.hit = 1;
      if (a <= GOOD) { good++; combo++; score += 100 + Math.min(combo, 30) * 5; msg = '딱 맞았어요! 챔질 성공 🎣'; sfx('win'); }
      else { okc++; combo++; score += 50 + Math.min(combo, 30) * 2; msg = dt < 0 ? '조금 빨랐어요. 그래도 걸었어요!' : '조금 늦었어요. 그래도 걸었어요!'; sfx('tick'); }
      maxCombo = Math.max(maxCombo, combo);
    }
    function tap(lane) {
      if (over) return; const t = now();
      let best = null; for (const n of notes) { if (n.hit || n.lane !== lane) continue; const dt = t - n.t; if (Math.abs(dt) <= OK && (!best || Math.abs(dt) < Math.abs(t - best.t))) best = n; }
      if (best) judge(best, t - best.t); else { combo = 0; msg = '헛챔질! 🐟가 선에 닿을 때 눌러요.'; }
      flash(lane, !!best); paint();
    }
    function tick() {
      if (over) return; const t = now();
      for (const n of notes) if (!n.hit && t - n.t > OK) { n.hit = -1; miss++; combo = 0; msg = '놓쳤어요… 다음 입질을 기다려요.'; }
      if (notes.every(n => n.hit) && t > notes[notes.length - 1].t + 400) return finish();
      paint();
    }
    function finish() {
      over = true; clearInterval(iv);
      const total = notes.length, rate = Math.round((good + okc) / total * 100), first = rate >= 70 && !P.best[lv];
      if (rate >= 70) P.open = Math.max(P.open, Math.min(LEVELS.length - 1, lv + 1));
      P.best[lv] = Math.max(P.best[lv] || 0, score); LS.set('game.rhythm', P);
      if (onReward) try { onReward({ game: 'rhythm', score, coins: rate >= 70 ? (first ? 6 : 1) : 0 }); } catch (e) {}
      sfx(rate >= 70 ? 'win' : 'tick'); draw(rate);
    }
    function flash(lane, ok) { const b = box.querySelector(`[data-lane="${lane}"]`); if (!b) return; b.style.background = ok ? '#1D8A5B' : '#8A2A2D'; setTimeout(() => { if (b.isConnected) b.style.background = '#2A4650'; }, 120); }
    function paint() {
      const f = box.querySelector('[data-field]'); if (!f) return;
      const fall = LEVELS[lv][1], t = now(), H = 260;
      f.querySelectorAll('[data-note]').forEach(x => x.remove());
      for (const n of notes) { if (n.hit) continue; const p = 1 - (n.t - t) / fall; if (p < 0 || p > 1.15) continue;
        const d = document.createElement('div'); d.dataset.note = n.lane; d.textContent = '🐟';
        d.style.cssText = `position:absolute;left:${n.lane * 33.33 + 16.66}%;top:${Math.round(p * (H - 30))}px;transform:translateX(-50%);font-size:26px;pointer-events:none`; f.appendChild(d); }
      const h = box.querySelector('[data-hud]'); if (h) h.innerHTML = `<span>점수 ${score}</span><span>🔗 콤보 ${combo}</span><span>🎣 ${good + okc} · 놓침 ${miss}</span>`;
      const s = box.querySelector('[data-say]'); if (s) s.textContent = msg;
    }
    function draw(rate) {
      box.innerHTML = `<div data-rhythm style="display:grid;gap:8px;max-width:420px;margin:0 auto">
        <div style="${CARD};font-size:14px">🎵 <b>입질 리듬 챔질</b> — 세 줄로 내려오는 입질(🐟)이 <b>아래 노란 선</b>에 닿을 때 그 줄을 눌러 챔질해요. 키보드는 ← ↓ → 또는 A S D. 70% 넘게 걸면 다음 물때가 열려요.</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${LEVELS.map((L, i) => `<button type="button" data-lv="${i}" ${i > P.open ? 'disabled' : ''} style="${BTN};min-height:40px;padding:0 10px;background:${i === lv ? '#E2572B' : '#2A4650'};${i > P.open ? 'opacity:.45' : ''}">${L[0]}${P.best[i] ? ` · ${P.best[i]}` : ''}</button>`).join('')}</div>
        <div data-hud style="display:flex;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px"></div>
        <div data-field style="position:relative;height:260px;border-radius:12px;overflow:hidden;background:linear-gradient(#12415A,#0A2436)">
          <div style="position:absolute;left:33.33%;top:0;bottom:0;border-left:1px dashed #3A6A80"></div><div style="position:absolute;left:66.66%;top:0;bottom:0;border-left:1px dashed #3A6A80"></div>
          <div style="position:absolute;left:0;right:0;top:230px;height:3px;background:#F5C46B"></div></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${[0, 1, 2].map(i => `<button type="button" data-lane="${i}" aria-label="${['왼쪽', '가운데', '오른쪽'][i]} 줄 챔질" style="${BTN};background:#2A4650;font-size:22px">${['⬅', '⬇', '➡'][i]}</button>`).join('')}</div>
        <div style="text-align:center;font-weight:700;min-height:22px" data-say></div>
        ${over ? `<div style="${CARD};text-align:center">${rate == null ? '<b>시작을 누르면 입질이 내려와요.</b>' : `<b style="font-size:18px">${rate >= 70 ? '🎉 ' : ''}${LEVELS[lv][0]} — ${rate}% 챔질 성공</b><div class="small">점수 ${score} · 최고 콤보 ${maxCombo} · 딱 맞음 ${good} · 놓침 ${miss}</div><div style="font-size:13px">실제 낚시도 서두르지 않고 입질이 확실할 때 챔질해야 잘 걸려요.</div>`}
          <div style="margin-top:6px"><button type="button" data-go style="${BTN};background:#E2572B;padding:0 20px">${rate == null ? '▶ 시작' : '↻ 다시 하기'}</button></div></div>` : ''}
      </div>`;
      box.querySelectorAll('[data-lane]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); tap(+b.dataset.lane); }));
      box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { if (!over) return; lv = +b.dataset.lv; draw(); });
      const go = box.querySelector('[data-go]'); if (go) go.onclick = () => start(lv);
      paint();
    }
    draw();
    return () => { over = true; clearInterval(iv); removeEventListener('keydown', kd); };
  }
  HotGames.LIST.push({ id: 'rhythm', ic: '🎵', name: '입질 리듬 챔질', desc: '내려오는 입질에 맞춰 챔질! 물때 3단계 리듬 게임', mount: rhythmGame });
  HotGames._rhythm = { LEVELS, makeChart, GOOD, OK };   // 시험용
})();
