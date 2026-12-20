/* 📆 내 낚시 한 해 결산 (허락 2026-12-20) — 휴대폰 앱 전용, app.js 뒤에 로드
 * 이 기기의 조과 기록(m.logs)과 깨끗한 바다 도장(places.clean.v1)만 읽어 한 해를 그림 한 장으로 만듦. 서버로 보내지 않음.
 * 빈손으로 온 날은 조과 기록에 남지 않으므로 사용자가 직접 셈(m.yearend = { "2026": 3 }).
 * 그림에는 위치·지역·메모·사진을 넣지 않음.
 */
(function () {
  'use strict';
  const root = document.getElementById('yearEnd'); if (!root) return;
  const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const arr = k => { const v = get(k, []); return Array.isArray(v) ? v : []; };
  const whole = v => isFinite(+v) ? Math.max(0, Math.floor(+v)) : 0;
  const DAY = /^(\d{4})-(\d\d)-\d\d/;
  const top = m => Object.keys(m).map(k => ({ k, n: m[k] })).sort((a, b) => b.n - a.n || a.k.localeCompare(b.k, 'ko'));
  let year = null, url = null, madeFrom = '';

  function blanks() { const v = get('m.yearend', {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function logsOf(y) { return arr('m.logs').filter(e => e && typeof e.at === 'string' && DAY.test(e.at) && +e.at.slice(0, 4) === y); }
  function years() {
    const s = new Set([new Date().getFullYear()]);
    arr('m.logs').forEach(e => { const m = e && typeof e.at === 'string' && DAY.exec(e.at); if (m) s.add(+m[1]); });
    arr('places.clean.v1').forEach(e => { const m = e && typeof e.d === 'string' && DAY.exec(e.d); if (m) s.add(+m[1]); });
    Object.keys(blanks()).forEach(k => { if (/^\d{4}$/.test(k) && whole(blanks()[k])) s.add(+k); });
    return [...s].sort();
  }
  function stats(y) {
    const days = new Set(), sp = {}, tide = {}, months = Array(12).fill(0); let fish = 0, freed = 0, best = null;
    logsOf(y).forEach(e => {
      const n = Math.max(1, whole(e.count)), name = String(e.sp || '이름 없음').slice(0, 12), len = +e.len;
      days.add(e.at.slice(0, 10)); fish += n; sp[name] = (sp[name] || 0) + n; if (e.released) freed += n;
      const mo = +e.at.slice(5, 7); if (mo >= 1 && mo <= 12) months[mo - 1] += n;
      const t = String(e.mul || '').split(' ')[0].slice(0, 6); if (t) tide[t] = (tide[t] || 0) + n;
      if (len > 0 && isFinite(len) && (!best || len > best.len)) best = { sp: name, len };
    });
    const bags = arr('places.clean.v1').filter(e => e && typeof e.d === 'string' && DAY.test(e.d) && +e.d.slice(0, 4) === y).reduce((s, e) => s + whole(e.bags), 0);
    const tides = top(tide), blank = Math.min(366, whole(blanks()[y]));
    return { y, caughtDays: days.size, blank, trips: days.size + blank, fish, freed, species: top(sp), tide: tides[0] || null,
      tideTie: tides.filter(t => t.n === (tides[0] || {}).n).length > 1, best, bags, months };
  }
  const tideText = s => s.tide ? (s.tideTie ? s.tide.k + ' 등' : s.tide.k) : '—';

  /* ── 그림 한 장(1080×1350) ── */
  const FONT = "'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif";
  function draw(s) {
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const text = (t, x, y, size, color, o = {}) => {
      t = String(t); let z = size; do { g.font = `${o.w || 700} ${z}px ${FONT}`; z -= 2; } while (o.max && g.measureText(t).width > o.max && z > 16);
      g.fillStyle = color; g.textAlign = o.a || 'left'; g.textBaseline = 'alphabetic'; g.fillText(t, x, y); };
    const box = (x, y, w, h, r, fill) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fillStyle = fill; g.fill(); };
    const FG = '#F2F8FA', MUTED = '#A9C3CB', SEA = '#63D2E2', BUOY = '#FF9A6E', PANEL = 'rgba(10,32,42,.72)';

    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0B2036'); sky.addColorStop(.3, '#14506A'); sky.addColorStop(1, '#071A24');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = '#FFE9B8'; g.beginPath(); g.arc(900, 130, 62, 0, 7); g.fill();                                         // 달
    g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 40; i++) { const x = (i * 211 + 60) % 1060, y = (i * 67) % 190 + 14; if ((x < 780 && y > 44) || Math.hypot(x - 900, y - 130) < 80) continue;   // 글자·달 자리는 비움
      g.beginPath(); g.arc(x, y, i % 3 ? 1.6 : 2.6, 0, 7); g.fill(); }
    [['rgba(99,210,226,.16)', 236], ['rgba(99,210,226,.12)', 262]].forEach(([col, y0], k) => {                          // 물결
      g.fillStyle = col; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y0); for (let x = 0; x <= W; x += 12) g.lineTo(x, y0 + Math.sin(x / 70 + k * 2) * 12); g.lineTo(W, H); g.closePath(); g.fill(); });

    const now = new Date(), part = s.y === now.getFullYear() && !(now.getMonth() === 11 && now.getDate() === 31);
    text(`${s.y}년 내 낚시 한 해`, 60, 120, 68, FG, { w: 800, max: 740 });
    text(part ? `1월 1일 ~ ${now.getMonth() + 1}월 ${now.getDate()}일 기록` : '1월 1일 ~ 12월 31일 기록', 62, 172, 30, MUTED, { w: 500 });

    const tile = (x, y, w, h, label, value, sub, col) => { box(x, y, w, h, 26, PANEL); text(label, x + 28, y + 48, 28, MUTED, { w: 500, max: w - 56 });
      text(value, x + 28, y + 116, 60, col || FG, { w: 800, max: w - 56 }); if (sub) text(sub, x + 28, y + 156, 25, MUTED, { w: 500, max: w - 56 }); };
    const num = n => n.toLocaleString('ko-KR');
    tile(60, 300, 304, 180, '바다에 나간 날', `${num(s.trips)}일`, s.blank ? `빈손으로 온 날 ${s.blank}일` : '', SEA);
    tile(388, 300, 304, 180, '잡은 물고기', `${num(s.fish)}마리`, s.species.length ? `어종 ${s.species.length}가지` : '', SEA);
    tile(716, 300, 304, 180, '놓아준 물고기', `${num(s.freed)}마리`, '', SEA);

    box(60, 504, 960, 316, 26, PANEL); text('많이 잡은 어종', 88, 554, 30, MUTED, { w: 500 });
    const five = s.species.slice(0, 5), most = five.length ? five[0].n : 1;
    if (!five.length) text('잡은 기록이 없어요', 88, 660, 34, FG, { w: 500 });
    five.forEach((o, i) => { const y = 582 + i * 46; text(o.k, 88, y + 29, 30, FG, { max: 210 });
      box(316, y + 6, Math.max(26, 520 * o.n / most), 26, 13, i ? '#3E9DB0' : BUOY); text(`${num(o.n)}마리`, 992, y + 29, 28, FG, { a: 'right', max: 140 }); });

    tile(60, 844, 304, 180, '많이 잡은 물때', tideText(s), s.tide ? `${num(s.tide.n)}마리` : '물때 기록 없음', BUOY);
    tile(388, 844, 304, 180, '가장 큰 물고기', s.best ? `${+s.best.len.toFixed(1)}cm` : '—', s.best ? s.best.sp : '길이 기록 없음', BUOY);
    tile(716, 844, 304, 180, '깨끗한 바다 도장', `${num(s.bags)}봉지`, '', BUOY);

    box(60, 1048, 960, 216, 26, PANEL); text('달마다 잡은 물고기', 88, 1094, 28, MUTED, { w: 500 });
    const hi = Math.max(1, ...s.months);
    s.months.forEach((n, i) => { const x = 92 + i * 76, h = n ? Math.max(12, 84 * n / hi) : 4; box(x, 1222 - h, 52, h, Math.min(10, h / 2), n ? SEA : 'rgba(169,195,203,.35)');
      if (n) text(num(n), x + 26, 1214 - h, 20, FG, { a: 'center', max: 72 }); text(`${i + 1}월`, x + 26, 1250, 20, MUTED, { a: 'center', w: 500 }); });
    text('출조 관제 우주 프로 · 내 휴대폰 기록으로 만든 그림', W / 2, 1314, 25, MUTED, { a: 'center', w: 500 });
    return c;
  }

  /* ── 화면 ── */
  root.innerHTML = `<div class="chips" data-years role="group" aria-label="해 고르기"></div>
    <div data-sum></div>
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span class="small">빈손으로 온 날</span>
      <button type="button" class="chip" data-minus aria-label="빈손으로 온 날 하루 빼기">−</button><b data-blank aria-live="polite"></b><button type="button" class="chip" data-plus aria-label="빈손으로 온 날 하루 더하기">＋</button></div>
    <div class="chips"><button type="button" class="btn primary" data-make>🖼 그림 한 장 만들기</button><button type="button" class="btn" data-save hidden>⬇ 그림 저장</button></div>
    <div class="small" data-msg role="status"></div>
    <img data-img alt="" hidden style="width:100%;border-radius:14px;display:block">
    <div class="small muted">이 휴대폰에 있는 기록으로만 만들고 서버로 보내지 않아요. 그림에 위치·지역·메모·사진은 넣지 않아요. 빈손으로 온 날은 조과 기록에 남지 않아 직접 세어 넣어요.</div>`;
  const q = s => root.querySelector(s), msg = t => { q('[data-msg]').textContent = t; };
  const has = s => s.trips || s.bags;

  function clear() { if (url) URL.revokeObjectURL(url); url = null; madeFrom = ''; q('[data-img]').hidden = true; q('[data-img]').removeAttribute('src'); q('[data-save]').hidden = true; }
  function render() {
    const ys = years(), now = new Date();
    if (year == null) year = now.getMonth() === 0 && ys.includes(now.getFullYear() - 1) ? now.getFullYear() - 1 : now.getFullYear();   // 1월에는 지난해 결산을 먼저
    if (!ys.includes(year)) year = now.getFullYear();
    const s = stats(year);
    if (madeFrom && madeFrom !== JSON.stringify(s)) { clear(); msg('기록이 바뀌었어요. 그림을 다시 만들어 주세요.'); }
    const yb = q('[data-years]'); yb.textContent = ''; yb.hidden = ys.length < 2;
    ys.forEach(y => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = y + '년'; b.setAttribute('aria-pressed', y === year); b.onclick = () => { year = y; clear(); msg(''); render(); }; yb.appendChild(b); });
    const lines = has(s) ? [`바다에 나간 날 ${s.trips}일 · 잡은 물고기 ${s.fish}마리(놓아준 ${s.freed}마리)`,
      s.species.length ? '어종: ' + s.species.slice(0, 3).map(o => `${o.k} ${o.n}`).join(' · ') + (s.species.length > 3 ? ` 외 ${s.species.length - 3}가지` : '') : '',
      [s.tide && `많이 잡은 물때 ${tideText(s)}`, s.best && `가장 큰 물고기 ${s.best.sp} ${s.best.len}cm`, `깨끗한 바다 도장 ${s.bags}봉지`].filter(Boolean).join(' · ')]
      : [`${year}년 기록이 아직 없어요. 위에서 조과를 기록하거나 빈손으로 온 날을 넣으면 결산을 만들 수 있어요.`];
    const box = q('[data-sum]'); box.textContent = ''; lines.filter(Boolean).forEach((t, i) => { const d = document.createElement('div'); d.className = i || !has(s) ? 'small' : ''; if (!i && has(s)) d.style.fontWeight = '700'; d.textContent = t; box.appendChild(d); });
    q('[data-blank]').textContent = s.blank + '일'; q('[data-minus]').disabled = !s.blank; q('[data-make]').disabled = !has(s);
  }
  function step(d) { const b = blanks(), n = Math.min(366, Math.max(0, whole(b[year]) + d)); if (n) b[year] = n; else delete b[year];
    try { localStorage.setItem('m.yearend', JSON.stringify(b)); } catch (e) { msg('저장 공간이 부족해 넣지 못했어요.'); } render(); }
  q('[data-minus]').onclick = () => step(-1); q('[data-plus]').onclick = () => step(1);
  q('[data-make]').onclick = () => { const s = stats(year); if (!has(s)) return;
    draw(s).toBlob(b => { if (!b) { msg('그림을 만들지 못했어요.'); return; } clear(); url = URL.createObjectURL(b); madeFrom = JSON.stringify(s);
      const im = q('[data-img]'); im.src = url; im.alt = `${s.y}년 내 낚시 한 해 결산: 나간 날 ${s.trips}일, 잡은 물고기 ${s.fish}마리`; im.hidden = false; q('[data-save]').hidden = false; msg('그림을 만들었어요. 저장이 안 되면 그림을 길게 눌러 저장하세요.'); }, 'image/png'); };
  q('[data-save]').onclick = () => { if (!url) return; const a = document.createElement('a'); a.href = url; a.download = `내낚시_${year}_한해결산.png`; a.click(); };
  render();
  window.YearEnd = { render, stats, draw };
})();
