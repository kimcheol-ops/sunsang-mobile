/* 🌅 새해 해돋이 카드 — 허락 2026-12-20(제안 2번). NewYear.mount(el, { now?, get? })
 * 해 뜨는 시각: 한국천문연구원(newyear-data.js) · 바람·물결: Open-Meteo(키 없음) · 주차장: 전국주차장정보표준데이터
 * 2027-01-01이 지나면 스스로 숨는다. 위치·개인정보는 쓰지 않음. 예보를 못 받으면 시각과 주차만 보여 준다. */
(function () {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = '2027-01-01';
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const num = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5;
  const left = (day, now) => Math.round(num(day) - num(ymd(now || new Date())));
  const hm = s => /^\d{4}$/.test(s || '') ? `${+s.slice(0, 2)}시 ${s.slice(2)}분` : '확인 안 됨';
  async function getJson(url) { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
    try { const r = await fetch(url, { signal: c.signal }); return r.ok ? await r.json() : null; } catch (e) { return null; } finally { clearTimeout(t); } }
  // 1월 1일 아침 6~8시 가운데 가장 센 바람·비, 가장 높은 물결
  function morning(j, key) { const h = j && j.hourly; if (!h || !h.time || !h[key]) return null;
    const v = h.time.map((t, i) => t >= DAY + 'T06' && t < DAY + 'T09' ? h[key][i] : null).filter(x => x != null); return v.length ? Math.max(...v) : null; }
  async function weather(spots, get) { const la = spots.map(s => s.lat).join(','), lo = spots.map(s => s.lon).join(','), q = `latitude=${la}&longitude=${lo}&timezone=Asia%2FSeoul&start_date=${DAY}&end_date=${DAY}`;
    const [a, b] = await Promise.all([get(`https://api.open-meteo.com/v1/forecast?${q}&hourly=wind_speed_10m,cloud_cover,precipitation&wind_speed_unit=ms`), get(`https://marine-api.open-meteo.com/v1/marine?${q}&hourly=wave_height`)]);
    const A = Array.isArray(a) ? a : a ? [a] : [], B = Array.isArray(b) ? b : b ? [b] : [];
    return spots.map((s, i) => ({ wind: morning(A[i], 'wind_speed_10m'), cloud: morning(A[i], 'cloud_cover'), rain: morning(A[i], 'precipitation'), wave: morning(B[i], 'wave_height') })); }
  function wxHtml(w, d) { if (!w) return '<span class="muted">예보 받는 중…</span>';
    if (w.wind == null && w.wave == null) return `<span class="muted">${d > 15 ? '1월 1일 예보는 아직 나오지 않았어요.' : '예보를 받지 못했어요. 나중에 다시 열어 주세요.'}</span>`;
    const p = []; if (w.wind != null) p.push(`💨 바람 ${w.wind.toFixed(1)}m/s`); p.push(w.wave != null ? `🌊 물결 ${w.wave.toFixed(1)}m` : d > 7 ? '🌊 물결 예보는 일주일쯤 전부터 나와요' : '🌊 물결 예보 없음');
    if (w.rain != null && w.rain >= .1) p.push('🌧 비·눈 올 수 있음'); else if (w.cloud != null) p.push(w.cloud >= 80 ? '☁️ 구름 많음' : w.cloud >= 40 ? '🌥 구름 조금' : '🌤 맑은 편');
    const bad = (w.wind != null && w.wind >= 7) || (w.wave != null && w.wave >= 1.5);
    return p.join(' · ') + (bad ? '<br><b style="color:#FF8A8D">⚠ 바람·물결이 세요. 방파제·갯바위는 가지 말고 넓은 곳에서 보세요.</b>' : ''); }
  function mount(el, o) { o = o || {}; const D = window.NEWYEAR_DATA, now = o.now || new Date(), d = left(DAY, now);
    if (!el || !D || !Array.isArray(D.spots) || !D.spots.length || d < 0 || d > 20) { if (el) el.hidden = true; return Promise.resolve(); }
    el.hidden = false; const list = D.spots.slice().sort((a, b) => (a.rise || '9').localeCompare(b.rise || '9'));
    const draw = wx => { el.innerHTML = `<h2><b>🌅 2027 새해 해돋이</b><span>${d ? `D-${d}` : '오늘이에요!'} · 해가 일찍 뜨는 순서</span></h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:8px">${list.map((s, i) => `<div style="display:grid;gap:4px;align-content:start;padding:9px 10px;border:1px solid var(--line);border-radius:8px;background:var(--panel2);font-size:13px;line-height:1.45">
        <b style="font-size:14px">${esc(s.name)}</b><span class="muted" style="font-size:12px">${esc(s.where)}</span>
        <span>☀️ 1/1 해돋이 <b style="color:#F5C46B;font-size:15px">${hm(s.rise)}</b></span>
        <span class="muted" style="font-size:12px">밝아지기 시작 ${hm(s.light)} · 12/31 해넘이 ${hm(s.set)}</span>
        <span data-wx="${esc(s.id)}">${wxHtml(wx && wx[i], d)}</span>
        <span style="font-size:12px">🅿 ${(s.park || []).length ? s.park.map(p => `${esc(p[0])}(${p[1]}km${p[2] ? ' · ' + esc(p[2]) : ''}${+p[3] ? ` · ${+p[3]}대` : ''})`).join(', ') : '가까운 공공 주차장 자료가 없어요. 행사 안내에 문의하세요.'}</span>
        <span class="muted" style="font-size:12px">☎ 행사 문의 ${esc(s.tel)}</span></div>`).join('')}</div>
      <div class="muted" style="font-size:12px;margin-top:6px">예보는 1/1 아침 6~8시 가운데 가장 센 값이에요.${d > 5 ? ' <b>아직 먼 날이라 많이 바뀔 수 있어요.</b>' : ''} 행사 날에는 길과 주차장이 막히거나 통제될 수 있으니 떠나기 전에 확인하세요. 해를 맨눈으로 오래 보지 마세요. · 자료: 한국천문연구원 · Open-Meteo · 전국주차장정보표준데이터 · 한국관광공사</div>`; };
    draw(null); return weather(list, o.get || getJson).then(draw, () => draw(list.map(() => ({})))); }
  window.NewYear = { mount, left };
})();
