/* 🌦 지금 하늘 — 기준 지역에 눈이 오면 눈이, 비가 오면 비가 내리는 첫 화면 배경 (사용자 요청 2027-01-02)
 * 자료: Open-Meteo 현재 날씨(무료·키 없음, 10분마다). 예보 모형 계산값이라 실제 하늘과 다를 수 있어 화면에 적어 둡니다.
 * 받지 못했거나 90분 넘게 지난 값이면 「모름」으로 두고 아무것도 내리지 않습니다.
 * 쓰는 법: const s = SkyFx.mount(요소, { region: {name, lat, lon}, page: true, pick: 지역 고르기 요소, active: () => true, onKind: k => {} }); s.setRegion({...}) */
(function (W) {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DIR = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
  const STALE = 90 * 60e3, EVERY = 10 * 60e3, DEMO = 15000;
  const num = v => typeof v === 'number' && isFinite(v) ? v : null;

  // WMO 날씨 코드 → 종류(k)와 세기(n 0~3). 모르는 코드는 null
  function kind(code) {
    const R = (k, n, say) => ({ k, n, say });
    if (num(code) == null) return null;
    if (code <= 1) return R('clear', 0, '하늘이 맑아요');
    if (code === 2) return R('cloud', 0, '구름이 조금 있어요');
    if (code === 3) return R('cloud', 1, '하늘이 흐려요');
    if (code === 45 || code === 48) return R('fog', 1, '안개가 끼었어요');
    if ([56, 57, 66, 67].includes(code)) return R('rain', 1, '어는 비가 내려요');
    if ([51, 53, 55].includes(code)) return R('rain', 1, '이슬비가 내려요');
    if (code === 61 || code === 80) return R('rain', 1, code === 80 ? '약한 소나기가 내려요' : '비가 조금 내려요');
    if (code === 63 || code === 81) return R('rain', 2, code === 81 ? '소나기가 내려요' : '비가 내려요');
    if (code === 65 || code === 82) return R('rain', 3, '비가 세차게 내려요');
    if (code === 71 || code === 77 || code === 85) return R('snow', 1, '눈이 조금 내려요');
    if (code === 73) return R('snow', 2, '눈이 내려요');
    if (code === 75 || code === 86) return R('snow', 3, '눈이 펑펑 내려요');
    if (code >= 95 && code <= 99) return R('storm', 3, '천둥번개가 쳐요');
    return null;
  }
  const ICON = { clear: '☀️', cloud: '☁️', fog: '🌫', rain: '🌧', snow: '❄️', storm: '⛈' };
  function tip(d) {
    if (d.k === 'storm') return '낚싯대를 들지 말고 바로 실내로 피하세요.';
    if (d.say.startsWith('어는 비')) return '갑판과 길이 얼어 아주 미끄러워요.';
    if (d.k === 'snow') return '갑판과 선착장이 미끄러워요. 운전도 천천히 하세요.';
    if (d.k === 'rain') return d.n >= 3 ? '앞이 잘 안 보여요. 갯바위와 방파제에서 물러나세요.' : '우비를 챙기고, 젖은 갑판을 조심하세요.';
    if (d.k === 'fog') return '배가 못 뜰 수 있어요. 선장님께 먼저 물어보세요.';
    if (d.wind != null && d.wind >= 9) return '하늘과 달리 바람이 세요. 물가를 조심하세요.';
    return '';
  }

  // Open-Meteo 시각은 한국 시각 글자("2027-01-02T14:15")라 +09:00을 붙여 읽음
  function read(j, now) {
    const c = j && j.current, at = c && Date.parse(c.time + ':00+09:00');
    if (!c || !at || Math.abs(now - at) > STALE) return null;
    const w = kind(c.weather_code); if (!w) return null;
    return { ...w, at, night: c.is_day === 0, temp: num(c.temperature_2m), wind: num(c.wind_speed_10m), dir: num(c.wind_direction_10m) };
  }
  async function load(r) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 10000);
    try {
      const x = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${r.lat.toFixed(2)}&longitude=${r.lon.toFixed(2)}&current=temperature_2m,weather_code,is_day,wind_speed_10m,wind_direction_10m&wind_speed_unit=ms&timezone=Asia%2FSeoul`, { signal: ctl.signal, cache: 'no-store' });
      return x.ok ? read(await x.json(), Date.now()) : null;
    } catch (e) { return null; } finally { clearTimeout(to); }
  }

  // ── 내리는 것 ──
  const count = (d, area) => !d ? 0 : Math.min(160, Math.round(({ rain: [0, 34, 70, 120], storm: [0, 120, 120, 120], snow: [0, 26, 52, 90] }[d.k] || [0, 0, 0, 0])[d.n] * Math.min(1.5, Math.max(.5, area / 300000))));
  const drop = (w, h) => ({ x: Math.random(), y: Math.random(), z: .45 + Math.random() * .55, p: Math.random() * 6.28 });
  // 바람이 부는 쪽으로 기울임: 서풍(270°)이면 오른쪽으로
  const slant = d => num(d.slant) != null ? d.slant : d.wind == null || d.dir == null ? 0 : Math.max(-.6, Math.min(.6, -Math.sin(d.dir * Math.PI / 180) * d.wind / 14));
  function fall(g, w, h, ps, d, t, dt, a) {
    const s = slant(d), snow = d.k === 'snow';
    if (snow) {
      g.fillStyle = `rgba(255,255,255,${a})`; g.strokeStyle = "rgba(70,115,135,.35)"; g.lineWidth = .7;
      for (const p of ps) {
        p.y += dt * (38 + 46 * p.z) / h; p.x += dt * (s * 70 + Math.sin(t * 1.1 + p.p) * 14) / w;
        g.beginPath(); g.arc(p.x * w, p.y * h, 1 + 2.6 * p.z, 0, 6.283); g.fill(); if (a < .6) g.stroke();
      }
    } else {
      g.strokeStyle = a < .6 ? `rgba(125,175,210,${Math.min(1, a * 1.4)})` : `rgba(176,214,240,${a})`; g.lineWidth = 1.3; g.beginPath();
      for (const p of ps) {
        const v = 430 + 330 * p.z, L = 9 + 11 * p.z;
        p.y += dt * v / h; p.x += dt * v * s / w;
        g.moveTo(p.x * w, p.y * h); g.lineTo(p.x * w - s * L, p.y * h - L);
      }
      g.stroke();
    }
    for (const p of ps) { if (p.y > 1.04) { p.y = -.04; p.x = Math.random(); } if (p.x > 1.04) p.x -= 1.08; else if (p.x < -.04) p.x += 1.08; }
  }
  function scene(g, w, h, d, t) {
    const n = d ? d.night : false, grey = d && d.k !== 'clear' && !(d.k === 'cloud' && !d.n);
    const top = !d ? '#22303A' : n ? (grey ? '#121B24' : '#0A1730') : d.k === 'snow' ? '#5E7385' : grey ? '#44586A' : '#2B7FB8', bot = !d ? '#2C3C47' : n ? (grey ? '#26343F' : '#1E3A5C') : d.k === 'snow' ? '#9DB0BF' : grey ? '#73879A' : '#8CC7E4';
    let q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, top); q.addColorStop(1, bot); g.fillStyle = q; g.fillRect(0, 0, w, h);
    if (d && !grey) {
      if (n) { g.fillStyle = '#FFFFFFB0'; for (let i = 0; i < 34; i++) g.fillRect((i * 97.3 % 100) / 100 * w, (i * 53.7 % 60) / 100 * h, i % 5 ? 1.2 : 2, i % 5 ? 1.2 : 2); }
      g.fillStyle = n ? '#F4EFD2' : '#FFE08A'; g.beginPath(); g.arc(w * .86, h * .2, n ? 13 : 18, 0, 6.283); g.fill();
    }
    if (d && d.k !== 'clear' && d.k !== 'fog') {
      g.fillStyle = n ? '#3A4A58B0' : '#DDE6EDA0';
      for (let i = 0; i < (d.k === 'cloud' && !d.n ? 2 : 5); i++) { const x = ((i * .27 + t * .004) % 1.3 - .15) * w, y = h * (.06 + (i % 3) * .07); for (const [a, b, r] of [[-26, 5, 15], [0, 0, 21], [25, 5, 16]]) { g.beginPath(); g.arc(x + a, y + b, r, 0, 6.283); g.fill(); } }
    }
    for (let k = 0; k < 3; k++) {   // 바다
      const y0 = h * (.8 + k * .07), A = 2.5 + Math.min(6, (d && d.wind || 2) * .45);
      g.fillStyle = (n ? ['#173B52', '#12303F', '#0D2532'] : ['#2F7C96', '#256A82', '#1B566C'])[k]; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, y0 + Math.sin(x / 38 + t * (.9 + k * .25) + k * 2) * A);
      g.lineTo(w, h); g.fill();
    }
    if (d && d.k === 'fog') { for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(214,224,230,${.2 + i * .05})`; g.fillRect(0, h * (.2 + i * .19) + Math.sin(t * .3 + i) * 7, w, h * .2); } }
    if (d && d.k === 'storm' && t % 7 < .1) { g.fillStyle = '#FFFFFF30'; g.fillRect(0, 0, w, h); }   // 약한 번쩍임, 7초에 한 번
  }

  const CSS = `.skyc{position:relative;overflow:hidden;border-radius:14px;border:1px solid var(--line,#345);isolation:isolate;min-height:196px;display:grid;align-content:space-between;gap:8px;padding:12px;color:#fff;font-size:14px;line-height:1.45}
.skyc canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1}.skyc .ln{display:grid;gap:6px;justify-items:start}.skyc .who{font-weight:700;font-size:13px;text-shadow:0 1px 3px #000A}
.skyc .bb{background:#FFFFFFF2;color:#14232B;border-radius:4px 14px 14px 14px;padding:8px 12px;max-width:88%;box-shadow:0 1px 3px #0005;overflow-wrap:anywhere}.skyc .bb b{font-size:16px}.skyc .bb.me{justify-self:end;background:#BFE9D6;border-radius:14px 4px 14px 14px}
.skyc .ft{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.skyc .ft small{flex:1 1 200px;font-size:12px;background:#0B1A1FCC;border-radius:8px;padding:4px 8px}
.skyc button,.skyc select{min-height:36px;border:1px solid #FFFFFF55;border-radius:999px;background:#0B1A1FCC;color:#fff;font:600 13px inherit;padding:0 12px;cursor:pointer;max-width:100%}.skyc .demo{background:#F5C46B;color:#2A1E00;font-weight:700;border-radius:8px;padding:4px 10px;font-size:13px}
#skyPage{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:15}`;

  function mount(el, o) {
    if (!document.getElementById('skyCss')) { const s = document.createElement('style'); s.id = 'skyCss'; s.textContent = CSS; document.head.append(s); }
    const get = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
    const calm = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let region = o.region, d, demo = null, demoEnd = 0, full = get('sky.full', '1') === '1', busy = false, last = 0, tried = 0, seq = 0, told = '';
    el.classList.add('skyc'); el.setAttribute('role', 'region'); el.setAttribute('aria-label', '지금 하늘');
    el.innerHTML = '<canvas aria-hidden="true"></canvas><div class="ln" aria-live="polite"></div><div class="ft"><small></small><span class="pk"></span><button type="button" data-a="full"></button><button type="button" data-a="demo">👀 눈·비 미리 보기</button></div>';
    const cv = el.querySelector('canvas'), ln = el.querySelector('.ln'), note = el.querySelector('small'), bf = el.querySelector('[data-a=full]');
    if (o.pick) el.querySelector('.pk').append(o.pick);
    let pg = null; if (o.page) { pg = document.createElement('canvas'); pg.id = 'skyPage'; pg.hidden = true; pg.setAttribute('aria-hidden', 'true'); document.body.append(pg); }
    const shown = () => demo || (d && Date.now() - d.at <= STALE ? d : null);
    function tell() { const x = shown(), m = JSON.stringify(x && (x.k === 'rain' || x.k === 'snow' || x.k === 'storm') && full && !calm ? { kind: x.k, level: x.n, slant: slant(x) } : { kind: '', level: 0, slant: 0 }); if (m !== told) { told = m; if (o.onKind) o.onKind(JSON.parse(m)); } }
    function draw() {
      const x = shown();
      bf.textContent = full ? '🌨 화면 전체 효과 끄기' : '🌨 화면 전체 효과 켜기';
      const hm = t => new Date(t).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
      ln.innerHTML = `<div class="bb me">지금 ${esc(region.name)} 하늘 어때?</div><div class="who">📍 ${esc(region.name)} 바다</div>` + (demo ? '<div class="demo">👀 미리 보기예요 — 지금 실제 날씨가 아니에요</div>' : '')
        + (x ? `<div class="bb"><b>${ICON[x.k]} ${esc(x.say)}</b>${demo ? '' : `<br>기온 ${x.temp == null ? '모름' : x.temp.toFixed(0).replace('-0', '0') + '℃'} · ${x.wind == null ? '바람 모름' : `${x.dir == null ? '' : DIR[Math.round(x.dir / 45) % 8] + '풍 '}${x.wind.toFixed(0)} m/s`}`}</div>${!demo && tip(x) ? `<div class="bb">${esc(tip(x))}</div>` : ''}`
             : `<div class="bb"><b>${busy ? '하늘을 살펴보는 중이에요…' : '지금 날씨를 모르겠어요'}</b>${busy ? '' : '<br>인터넷을 확인해 주세요. 잠시 뒤 다시 살펴볼게요.'}</div>`);
      note.textContent = demo ? '잠시 뒤 실제 날씨로 돌아가요.' : x ? `${hm(x.at)} 기준 · 예보 모형 계산값이라 실제 하늘과 다를 수 있어요 · 특보는 기상청 확인 · 자료 Open-Meteo` : '자료 Open-Meteo(예보 모형)';
      tell(); if (calm) frame(0, true);
    }
    async function refresh() {
      const my = ++seq; busy = true; tried = Date.now(); if (!shown()) draw();
      const x = await load(region); if (my !== seq) return;
      busy = false; if (x) d = x; draw();   // 못 받으면 90분 안의 마지막 값은 두고, 그 뒤엔 「모름」
    }
    const ps = [], pp = [];
    const fit = (a, n) => { while (a.length < n) a.push(drop()); a.length = n; };
    function paper(c) { const r = Math.min(2, W.devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); return [g, w, h]; }
    const on = () => !document.hidden && (!o.active || o.active());
    function frame(ms, once) {
      if (!once) requestAnimationFrame(frame);
      if (demo && Date.now() > demoEnd) { demo = null; draw(); }
      if (!on()) { if (pg) pg.hidden = true; return; }
      if (!once && ms - last < 32) return;   // 1초 30장까지만 — 배터리 아끼기
      const dt = Math.min(.06, (ms - last) / 1000) || .03; last = ms;
      const x = shown(), t = ms / 1000, wet = x && ['rain', 'snow', 'storm'].includes(x.k);
      if (cv.clientWidth && cv.getBoundingClientRect().bottom > 0) { const [g, w, h] = paper(cv); scene(g, w, h, x, t); if (wet) { fit(ps, Math.max(18, count(x, w * h * 2))); fall(g, w, h, ps, x, t, dt, .8); } }
      if (pg) { const show = !!(wet && full && !calm); if (pg.hidden === show) pg.hidden = !show; if (show) { const [g, w, h] = paper(pg); g.clearRect(0, 0, w, h); fit(pp, count(x, w * h)); fall(g, w, h, pp, x, t, dt, x.k === 'snow' ? .5 : .34); } }   // 글씨가 읽히게 옅게
    }
    bf.onclick = () => { full = !full; set('sky.full', full ? '1' : '0'); draw(); };
    let turn = 0;
    el.querySelector('[data-a=demo]').onclick = () => { const L = [[75, 290, 4], [65, 290, 7]], [c, dir, wind] = L[turn++ % 2]; demo = { ...kind(c), night: d ? d.night : false, temp: null, wind, dir, at: Date.now() }; demoEnd = Date.now() + DEMO; draw(); if (calm) setTimeout(() => { if (Date.now() >= demoEnd) { demo = null; draw(); } }, DEMO + 50); };
    setInterval(() => { if (on() && Date.now() - tried >= (d ? EVERY : 60e3)) refresh(); else if (d && Date.now() - d.at > STALE) draw(); }, 20e3);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - tried > EVERY) refresh(); });
    draw(); refresh(); if (!calm) requestAnimationFrame(frame);
    return { setRegion(r) { if (r.name === region.name && r.lat === region.lat) return; region = r; d = undefined; demo = null; refresh(); }, refresh, test: x => { ++seq; busy = false; d = x; draw(); } };
  }
  // PC 메인 화면 안에 끼운 웹 화면: 자기 스크롤을 없애고 길이·휠·자리 이동을 바깥(PC 프로그램)에 알림. set/view가 있으면 보이는 부분에만 눈·비를 내림
  function embed(box, post) {
    document.documentElement.style.overflow = 'hidden';
    let tall = 0; const size = () => { const h = Math.ceil(box.getBoundingClientRect().height); if (h > 0 && h !== tall) { tall = h; post({ type: 'height', h }); } };
    new ResizeObserver(size).observe(box); size();
    W.addEventListener('wheel', e => { if (e.ctrlKey) return; e.preventDefault(); post({ type: 'wheel', dy: e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY }); }, { passive: false });
    W.addEventListener('keydown', e => { const dy = { PageDown: 600, PageUp: -600, ArrowDown: 60, ArrowUp: -60, Home: -1e6, End: 1e6 }[e.key]; if (dy && !e.defaultPrevented && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); post({ type: 'wheel', dy }); } });
    W.addEventListener('focusin', e => { const r = e.target.getBoundingClientRect(); if (e.target.matches && e.target.matches(':focus-visible')) post({ type: 'show', y: r.top, h: r.height }); });
    Element.prototype.scrollIntoView = function () { const r = this.getBoundingClientRect(); post({ type: 'show', y: r.top, h: r.height }); };
    let d = null, pg = null, run = false, last = 0; const ps = [];
    const calm = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function step(ms) {
      if (!d) { run = false; pg.hidden = true; return; }
      requestAnimationFrame(step); if (document.hidden || ms - last < 32) return;
      const dt = Math.min(.06, (ms - last) / 1000) || .03; last = ms;
      const w = pg.clientWidth, h = pg.clientHeight; if (!w || !h) return;
      if (pg.width !== w || pg.height !== h) { pg.width = w; pg.height = h; }
      const g = pg.getContext('2d'); g.clearRect(0, 0, w, h); while (ps.length < count(d, w * h)) ps.push(drop()); ps.length = count(d, w * h);
      fall(g, w, h, ps, d, ms / 1000, dt, d.k === 'snow' ? .5 : .34);
    }
    return {
      set(x) {
        d = x && x.kind && !calm ? { k: x.kind, n: x.level, slant: x.slant } : null; if (!d) return;
        if (!pg) { pg = document.createElement('canvas'); pg.setAttribute('aria-hidden', 'true'); pg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:0;pointer-events:none;z-index:15'; document.body.append(pg); if (this.v) this.view(...this.v); }
        pg.hidden = false; if (!run) { run = true; requestAnimationFrame(step); }
      },
      view(t, h) { this.v = [t, h]; if (pg) { pg.style.top = t + 'px'; pg.style.height = h + 'px'; } },
    };
  }
  W.SkyFx = { mount, kind, read, embed };
})(window);
