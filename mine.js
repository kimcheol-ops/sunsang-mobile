/* 📱 내 것 정리 (허락 2026-12-02) — 휴대폰 앱 전용, app.js 뒤에 로드
 * ① 🎟 이번 출조 한 장: 내가 적는 비용 합계 + 준비물 체크 (결제 기능 없음, m.trip에만 저장)
 * ② 🔓 내 기록 내보내기·다시 넣기: 이 기기 localStorage 기록을 파일로. 서버로 보내지 않음
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const day = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  /* ── ① 🎟 이번 출조 한 장 ── */
  const COST = ['배값', '주차', '미끼·채비', '기름값·통행료', '식사·간식', '그 밖'];
  const READY = ['구명조끼', '신분증', '물·간식', '멀미약(출항 30분~1시간 전)', '겉옷·장갑', '바늘 빼는 집게', '쓰레기봉투', '휴대폰 충전·방수', '가족에게 배·항구·귀항 시각 알리기', '날씨·특보 다시 확인'];
  const TIDY = ['낚싯줄·바늘 조각 주움', '미끼 봉지 챙김', '캔·컵·페트병 챙김'];
  const won = n => n.toLocaleString('ko-KR') + '원';
  function trip() {
    const el = $('tripSheet'); if (!el) return;
    const raw = get('m.trip', {}), T = { date: typeof raw.date === 'string' ? raw.date : '', place: typeof raw.place === 'string' ? raw.place : '', cost: Object.assign({}, raw.cost), ok: Object.assign({}, raw.ok), tidy: Object.assign({}, raw.tidy), stamped: raw.stamped === true };
    const total = () => COST.reduce((s, _, i) => s + Math.max(0, Math.round(+T.cost[i] || 0)), 0);
    el.innerHTML = `<div class="form" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <label>출조 날짜<input type="date" data-date></label><label>항구·배 이름<input type="text" maxlength="30" data-place placeholder="예: 오천항"></label>
        ${COST.map((c, i) => `<label>${c}(원)<input type="number" inputmode="numeric" min="0" max="9999999" step="1000" data-cost="${i}" placeholder="0"></label>`).join('')}</div>
      <div style="font-size:18px;font-weight:800">합계 <span data-total></span></div>
      <div class="small"><b>준비물</b> <span data-left></span></div>
      <div class="chips">${READY.map((r, i) => `<button type="button" class="chip" data-ready="${i}" aria-pressed="${!!T.ok[i]}">${r}</button>`).join('')}</div>
      <div class="small" style="margin-top:4px"><b>🗑️ 귀항 전 내 자리 정리</b> <span data-cleft></span></div>
      <div class="chips">${TIDY.map((r, i) => `<button type="button" class="chip" data-tidy="${i}" aria-pressed="${!!T.tidy[i]}">${r}</button>`).join('')}</div>
      <div data-stamp></div>
      <button type="button" class="btn" data-new>↻ 새 출조로 비우기</button>
      <div class="small muted">내가 적어 두는 표예요. 결제·예약 기능은 없고, 이 기기에만 저장돼요.</div>`;
    const q = s => el.querySelector(s);
    q('[data-date]').value = T.date; q('[data-place]').value = T.place;
    el.querySelectorAll('[data-cost]').forEach(b => { b.value = T.cost[b.dataset.cost] || ''; });
    const sum = () => { q('[data-total]').textContent = won(total()); const n = READY.filter((_, i) => T.ok[i]).length; q('[data-left]').textContent = n === READY.length ? '· 다 챙겼어요 ✅' : `· ${READY.length - n}개 남음`; };
    const tidyUi = () => {
      const n = TIDY.filter((_, i) => T.tidy[i]).length, all = n === TIDY.length;
      q('[data-cleft]').textContent = all ? '· 다 챙겼어요 ✅' : `· ${TIDY.length - n}개 남음`;
      q('[data-stamp]').innerHTML = T.stamped ? '<div class="small">🧹 깨끗한 바다 도장에 1봉지를 찍었어요. 고마워요!</div>'
        : all ? '<button type="button" class="btn pri" data-stampgo>🧹 깨끗한 바다 도장 찍기 (1봉지)</button>' : '';
      const g = q('[data-stampgo]'); if (g) g.onclick = () => {
        const log = get('places.clean.v1', []), list = Array.isArray(log) ? log : [];
        list.push({ id: 'c' + Date.now().toString(36), d: day(), region: (T.place || '내 출조').slice(0, 30), bags: 1, kinds: ['낚싯줄·바늘', '미끼 봉지', '페트병·캔'], ph: false });
        if (set('places.clean.v1', list.slice(-300))) { T.stamped = true; set('m.trip', T); try { navigator.vibrate && navigator.vibrate(40); } catch (e) {} }
        tidyUi(); };
    };
    const save = () => { set('m.trip', T); sum(); tidyUi(); };
    q('[data-date]').onchange = e => { T.date = e.target.value; save(); };
    q('[data-place]').oninput = e => { T.place = e.target.value.slice(0, 30); save(); };
    el.querySelectorAll('[data-cost]').forEach(b => b.oninput = () => { T.cost[b.dataset.cost] = Math.min(9999999, Math.max(0, Math.round(+b.value || 0))); save(); });
    el.querySelectorAll('[data-ready]').forEach(b => b.onclick = () => { T.ok[b.dataset.ready] = !T.ok[b.dataset.ready]; b.setAttribute('aria-pressed', !!T.ok[b.dataset.ready]); save(); });
    el.querySelectorAll('[data-tidy]').forEach(b => b.onclick = () => { T.tidy[b.dataset.tidy] = !T.tidy[b.dataset.tidy]; b.setAttribute('aria-pressed', !!T.tidy[b.dataset.tidy]); save(); });
    q('[data-new]').onclick = () => { if (confirm('적어 둔 비용과 체크를 비울까요?')) { localStorage.removeItem('m.trip'); trip(); } };
    sum(); tidyUi();
  }

  /* ── ② 🔓 내 기록 내보내기·다시 넣기 ── */
  const FORMAT = 'sunsang-backup/1', SKIP = ['m.cache', 'm.sstMine'];
  const mineKey = k => /^(m|play|tpl|art|fun|game|saga|walk|legend|sea|stu|places|space|trend|fish|glb|rigcast|smp|comic3d|mapstyle|phonekit|g6|sfx)\.[A-Za-z0-9._-]{1,40}$/.test(k) && !SKIP.includes(k);
  // 조과 기록은 화면에 그대로 그려지는 값이 있어 모양을 확인하고 넣음
  function cleanLogs(text) {
    const a = JSON.parse(text); if (!Array.isArray(a)) throw new Error('조과 기록 모양이 달라요');
    const num = v => (v == null || v === '' || !isFinite(+v)) ? null : +v;
    return JSON.stringify(a.filter(e => e && typeof e === 'object' && typeof e.at === 'string' && /^[0-9T:. Z+-]{10,30}$/.test(e.at)).map(e => Object.assign({}, e, {
      id: num(e.id) || Date.now(), len: num(e.len), wt: num(e.wt), count: Math.max(1, num(e.count) || 1),
      photo: typeof e.photo === 'string' && /^data:image\/[a-z+]+;base64,[A-Za-z0-9+/=]+$/.test(e.photo) ? e.photo : null,
      pos: e.pos && num(e.pos.lat) != null && num(e.pos.lon) != null ? { lat: num(e.pos.lat), lon: num(e.pos.lon), src: String(e.pos.src || '').replace(/[<>&"']/g, '').slice(0, 20) } : null,
      wx: e.wx && typeof e.wx === 'object' ? { wind: num(e.wx.wind) || 0, gust: num(e.wx.gust), wave: num(e.wx.wave), sst: num(e.wx.sst), wdir: String(e.wx.wdir || '').replace(/[<>&"']/g, '').slice(0, 8) } : null })));
  }
  function readBackup(text) {
    let o; try { o = JSON.parse(text); } catch (e) { throw new Error('이 앱에서 내보낸 파일이 아니에요'); }
    if (!o || o.format !== FORMAT || !o.data || typeof o.data !== 'object' || Array.isArray(o.data)) throw new Error('이 앱에서 내보낸 파일이 아니에요');
    const out = {};
    Object.keys(o.data).forEach(k => { const v = o.data[k]; if (!mineKey(k) || typeof v !== 'string') return; out[k] = k === 'm.logs' ? cleanLogs(v) : v; });
    if (!Object.keys(out).length) throw new Error('넣을 기록이 없어요');
    return { at: String(o.at || '').slice(0, 10), data: out };
  }
  function restore(data) {   // 다 넣지 못하면 원래대로 되돌림
    const old = {}; Object.keys(data).forEach(k => { old[k] = localStorage.getItem(k); });
    try { Object.keys(data).forEach(k => localStorage.setItem(k, data[k])); return true; }
    catch (e) { Object.keys(old).forEach(k => localStorage.removeItem(k)); Object.keys(old).forEach(k => { if (old[k] != null) localStorage.setItem(k, old[k]); }); return false; }
  }
  function collect() { const data = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (mineKey(k)) data[k] = localStorage.getItem(k); } return { format: FORMAT, at: day(), data }; }
  function backup() {
    const el = $('backupBox'); if (!el) return;
    el.innerHTML = `<div class="small">이 앱의 모든 기능은 <b>무료</b>이고 앱 안 결제가 없어요. 내 기록은 언제든 파일로 받아 두었다가 새 휴대폰에서 다시 넣을 수 있어요.</div>
      <div class="chips"><button type="button" class="btn primary" data-out>⬇ 내 기록 모두 내보내기</button><button type="button" class="btn" data-in>⬆ 파일에서 다시 넣기</button></div>
      <input type="file" accept=".json,application/json" data-file hidden>
      <div class="small" data-msg role="status"></div>
      <div class="small muted">파일에는 조과 기록·사진·저장한 포인트 <b>위치</b>가 들어 있어요. 다른 사람에게 보내지 말고, 내가 내보낸 파일만 다시 넣어 주세요. 그림 전시관·얼굴 사진·지도에 붙인 사진은 따로 저장돼 이 파일에 들어가지 않아요. 서버로는 보내지 않아요.</div>`;
    const msg = t => { el.querySelector('[data-msg]').textContent = t; };
    el.querySelector('[data-out]').onclick = () => {
      const o = collect(), n = Object.keys(o.data).length; if (!n) { msg('아직 내보낼 기록이 없어요.'); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o)], { type: 'application/json' })); a.download = `출조관제_내기록_${day()}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000); msg(`기록 ${n}가지를 파일로 만들었어요.`); };
    const f = el.querySelector('[data-file]');
    el.querySelector('[data-in]').onclick = () => { f.value = ''; f.click(); };
    f.onchange = async () => { const file = f.files[0]; if (!file) return;
      if (file.size > 12e6) { msg('파일이 너무 커요(12MB까지).'); return; }
      try { const b = readBackup(await file.text()), n = Object.keys(b.data).length;
        if (!confirm(`${b.at} 파일의 기록 ${n}가지를 넣을까요?\n이 휴대폰에 있는 같은 종류의 기록은 파일 내용으로 바뀌어요.`)) { msg('넣지 않았어요.'); return; }
        if (restore(b.data)) { msg('다시 넣었어요. 화면을 새로 엽니다…'); setTimeout(() => location.reload(), 900); } else msg('저장 공간이 부족해 넣지 못했어요. 원래 기록은 그대로예요.');
      } catch (e) { msg(e && e.message && !/JSON/.test(e.message) ? e.message : '파일을 읽지 못했어요.'); } };
  }
  trip(); backup();
  window.MineKit = { readBackup, restore, collect };   // 시험용
})();
