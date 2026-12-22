/* 🔥 요즘 유행 — 허락 2026-12-22 사용자 「유행하는 노래·영상 제목과 출처, 트렌드, 나이 층별 유행·이벤트·찾아가는 곳·놀이」
 *  노래·영상·검색어: trend-data.js(공식 공개 RSS, tools\bake-trend.ps1이 매일) / 나이대별 이야기·장소·놀이: trend-ages.js(출처 확인한 것만)
 *  제목·부른 사람·순위·링크만 보여 줌(그림·가사·영상 복사 없음). 나이 구분은 이 앱이 나눈 추천이고 순위는 나이별이 아님을 화면에 밝힘.
 *  🎵 오늘의 유행 퀴즈: 그날 순위로 다섯 문제가 저절로 만들어짐(날짜로 고정 — 매일 새 문제). 기록은 이 기기 localStorage(trend.quiz)에만.
 *  TrendApp.mount(el, { data, ages, today })
 */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const url = u => /^https:\/\/[^\s"'<>]+$/.test(u || '') ? u : '';
  const AGES = [['all', '모두'], ['kid', '🧒 어린이'], ['teen', '🎒 청소년'], ['young', '✨ 20·30대'], ['mid', '👔 40·50대'], ['senior', '🌿 60대부터']];
  // 바닷가 행사(today-data.js)의 꼬리표 → 어울리는 나이. 이 앱이 나눈 추천
  const TAG = { 가족: ['kid', 'mid', 'senior'], 교육: ['kid', 'teen'], 야간: ['teen', 'young'], 먹거리: ['young', 'mid', 'senior'], 힐링: ['mid', 'senior'], 바다: ['young', 'mid'] };
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const cho = s => [...s].map(c => { const k = c.charCodeAt(0) - 0xAC00; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : c; }).join('');
  const rng = seed => { let a = 2166136261; for (const c of seed) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function quiz(songs, day) {
    const r = rng('trend' + day), pool = shuffle(songs, r), plain = s => s.t.replace(/\s*\(.*?\)\s*/g, '').trim(), out = [];
    const ko = pool.filter(s => (plain(s).match(/[가-힣]/g) || []).length >= 3 && !/[A-Za-z]/.test(plain(s))), seen = new Set();
    const opts = (right, all) => shuffle([right, ...shuffle([...new Set(all)].filter(x => x !== right), r).slice(0, 3)], r);
    ko.slice(0, 3).forEach(s => { seen.add(s.u); out.push({ q: `${cho(plain(s))}`, hint: `${s.a}의 노래 제목은?`, a: plain(s), o: opts(plain(s), ko.map(plain)), s }); });
    pool.filter(s => !seen.has(s.u) && !s.a.includes('&')).forEach(s => { if (out.length < 5 && !out.some(x => x.a === s.a)) out.push({ q: `「${s.t}」`, hint: '누가 불렀을까요?', a: s.a, o: opts(s.a, songs.filter(x => !x.a.includes('&')).map(x => x.a)), s }); });
    return out.filter(x => x.o.length === 4);
  }

  const CSS = `.tr{display:grid;gap:10px}.tr .card{padding:12px;border-radius:12px;background:#1B2A38;line-height:1.55;min-width:0}.tr h3{margin:0 0 4px;font-size:16px}
  .tr button{min-height:44px;border:0;border-radius:10px;padding:0 12px;font:700 14px inherit;cursor:pointer;background:#2A4650;color:#fff;touch-action:manipulation}.tr button.on{background:#B8431C}.tr button:focus-visible,.tr a:focus-visible{outline:3px solid #7FD3F0;outline-offset:1px}
  .tr .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.tr .small{font-size:12.5px;color:#B9C7D2}.tr a{color:#8FD8F2}
  .tr ol{list-style:none;margin:6px 0 0;padding:0}.tr li{display:grid;grid-template-columns:30px 1fr auto;gap:8px;align-items:center;padding:7px 0;border-top:1px solid #2A3D4E}.tr li>b{font:800 16px ui-monospace,monospace;color:#FFD23A;text-align:right}.tr li a{font-weight:700;overflow-wrap:anywhere;text-decoration:none}.tr li a:hover{text-decoration:underline}
  .tr .it{padding:10px;border-radius:10px;background:#122130;margin-top:8px}.tr .it b{font-size:15px;overflow-wrap:anywhere}.tr .q{font:800 26px/1.4 inherit;text-align:center;margin:8px 0;overflow-wrap:anywhere}.tr .opt{display:grid;gap:6px}.tr .opt button{width:100%;padding:8px 12px;font-size:15px}.tr .opt .ok{background:#1F7A46}.tr .opt .no{background:#8E2F2F}`;

  function mount(el, o) {
    o = o || {}; const D = o.data || window.TREND_DATA || {}, A = o.ages || window.TREND_AGES || {}, T = o.today || window.TODAY_DATA || {};
    if (!document.getElementById('tr-css')) { const s = document.createElement('style'); s.id = 'tr-css'; s.textContent = CSS; document.head.appendChild(s); }
    let age = LS.get('trend.age', 'all'); if (!AGES.some(a => a[0] === age)) age = 'all'; let more = false, note = ''; const Q = { i: 0, ok: 0, pick: null };
    const day = iso(new Date()), fits = x => age === 'all' || (x.ages || []).includes(age);
    const songs = ((D.songs || {}).items || []).filter(s => url(s.u)), vids = ((D.videos || {}).items || []).filter(s => url(s.u)), words = (D.words || {}).items || [];
    const qs = quiz(songs, day), when = x => x && x.at ? `${x.at.slice(5, 16).replace('-', '/')} 받음` : '아직 받지 못함';
    const old = x => { const t = x && x.at ? new Date(x.at.slice(0, 10) + 'T12:00:00') : null; return !t || Date.now() - t > 3 * 864e5 ? ' <b style="color:#FFB547">오래된 자료</b>' : ''; };
    const md = s => `${+s.slice(5, 7)}/${+s.slice(8, 10)}`, KEEP = [];
    const keep = (title, body) => { KEEP.push({ title, body }); return window.TplApp ? `<button type="button" data-keep="${KEEP.length - 1}" aria-label="${esc(title)} 내 템플릿에 보관">📁</button>` : ''; };
    const link = (u, t) => url(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t);

    function places() {
      const sea = (T.events || []).map(e => ({ ages: [...new Set((e.tags || []).flatMap(t => TAG[t] || []))], title: e.title, where: e.addr, start: e.start, end: e.end, note: e.tel || '', src: '한국관광공사', url: '' }));
      const seen = new Set(); return [...(A.go || []), ...sea].filter(p => p.end >= day && fits(p) && !seen.has(p.title) && seen.add(p.title)).sort((a, b) => (a.start > day) - (b.start > day) || (a.start > day ? a.start.localeCompare(b.start) : a.end.localeCompare(b.end)));
    }
    function draw() {
      KEEP.length = 0; const minor = age === 'kid' || age === 'teen', nm = AGES.find(a => a[0] === age)[1], talk = (A.talk || []).filter(fits), go = places(), n = more ? 30 : 10;
      el.innerHTML = `<div class="tr"><div class="card"><h3>🔥 요즘 유행</h3><div class="row" role="group" aria-label="나이대">${AGES.map(([k, t]) => `<button type="button" data-age="${k}" class="${k === age ? 'on' : ''}" aria-pressed="${k === age}">${t}</button>`).join('')}</div>
          <div class="small" style="margin-top:6px">나이대를 고르면 이야기·찾아가는 곳·놀이가 바뀌어요. 어울리는 나이는 이 앱이 나눈 추천이에요.</div><div role="status" class="small" style="color:#FFD23A">${esc(note)}</div></div>
        ${talk.length || (A.gap || {})[age] ? `<div class="card"><h3>💬 ${age === 'all' ? '나이대별 이야기' : nm + ' 이야기'}</h3>${talk.map(t => `<div class="it">${t.ic || ''} <b>${esc(t.title)}</b>${age === 'all' ? ` <span class="small">${t.ages.map(a => (AGES.find(x => x[0] === a) || [])[1]).filter(Boolean).map(x => x.replace(/^\S+ /, '')).join('·')}</span>` : ''}<div>${esc(t.note)}</div><div class="small">${esc(t.by)} · ${link(t.url, t.src)} · ${esc(t.day)}</div></div>`).join('')}${(A.gap || {})[age] ? `<div class="small" style="margin-top:8px">${esc(A.gap[age])}</div>` : ''}</div>` : ''}
        <div class="card"><h3>🎈 찾아가는 곳 · 행사 ${go.length}</h3>${go.slice(0, more ? 40 : 6).map(p => `<div class="it"><b>${esc(p.title)}</b> <span class="small" style="color:#FFD23A">${p.start > day ? `${md(p.start)}부터` : '지금'} ~${md(p.end)}</span><div>${esc(p.where)}</div><div class="small">${p.note ? esc(p.note) + ' · ' : ''}${link(p.url || 'https://korean.visitkorea.or.kr/search/search_list.do?keyword=' + encodeURIComponent(p.title), p.url ? p.src : p.src + '에서 찾기')}</div></div>`).join('') || '<div class="small">지금 넣을 만한 행사를 찾지 못했어요.</div>'}<div class="small" style="margin-top:6px">가기 전에 전화나 누리집으로 날짜를 한 번 더 확인하세요.</div></div>
        <div class="card"><h3>🤸 돈 안 드는 놀이</h3>${(A.play || []).filter(fits).map(p => `<div class="it">${p.ic || ''} <b>${esc(p.title)}</b><div>${esc(p.how)}</div></div>`).join('')}</div>
        <div class="card" data-quiz></div>
        ${(A.games || []).length ? `<div class="card"><h3>🎮 새로 나온 게임 <span class="small">${esc((A.date || '').slice(5).replace('-', '/'))}</span></h3>${A.games.map(g => `<div>${g.ic} <b>${esc(g.name)}</b> <span class="small">${esc(g.desc)}</span></div>`).join('')}<div class="small" style="margin-top:4px">「게임」 화면에서 할 수 있어요. 매일 새 게임이 더해져요.</div></div>` : ''}
        <div class="card"><h3>🎵 많이 듣는 노래</h3><div class="small">출처: Apple Music 한국 인기곡 · ${when(D.songs)}${old(D.songs)} · 모든 나이를 합친 순위예요. 성인 표시 곡은 뺐어요.</div>
          <ol>${songs.slice(0, n).map(s => `<li><b>${s.r}</b><span>${link(s.u, s.t)}<br><span class="small">${esc(s.a)}${s.d ? ` · ${s.d.slice(0, 4)}년` : ''}</span></span>${keep('🎵 ' + s.t, `${s.t} — ${s.a}\n${s.u}`)}</li>`).join('')}</ol></div>
        <div class="card"><h3>📺 많이 보는 음악 영상</h3><div class="small">출처: YouTube Music 한국 인기곡 100 목록의 앞쪽 · ${when(D.videos)}${old(D.videos)}</div>
          <ol>${vids.slice(0, n).map(s => `<li><b>${s.r}</b><span>${link(s.u, s.t)}<br><span class="small">${esc(s.c)} · ${esc(s.d.slice(0, 7).replace('-', '.'))}${s.v ? ` · 조회 ${s.v >= 1e8 ? (s.v / 1e8).toFixed(1) + '억' : Math.round(s.v / 1e4).toLocaleString() + '만'}` : ''}</span></span>${keep('📺 ' + s.t, `${s.t} — ${s.c}\n${s.u}`)}</li>`).join('')}</ol></div>
        ${songs.length > 10 ? `<button type="button" data-more>${more ? '접기' : '더 보기(노래 30곡·행사 모두)'}</button>` : ''}
        ${minor ? '' : `<div class="card"><h3>🔎 지금 많이 찾는 말</h3><div class="small">출처: Google 트렌드 한국 · ${when(D.words)}${old(D.words)} · 사건·정치·도박 낱말은 뺐어요.</div><div class="row" style="margin-top:8px">${words.map(w => `<span class="it" style="margin:0;padding:8px 10px">${link(w.u, w.t)} <span class="small">${esc(w.n)}</span></span>`).join('')}</div></div>`}
        <div class="small">제목·부른 사람·순위·링크만 보여 드려요. 노래와 영상은 출처 화면에서 듣고 보세요(그쪽 이용권이 필요할 수 있어요).</div></div>`;
      note = '';
      el.querySelectorAll('[data-age]').forEach(b => b.onclick = () => { age = b.dataset.age; LS.set('trend.age', age); draw(); const x = el.querySelector(`[data-age="${age}"]`); if (x) x.focus({ preventScroll: true }); });
      const m = el.querySelector('[data-more]'); if (m) m.onclick = () => { more = !more; const y = scrollY; draw(); scrollTo(0, y); };
      el.querySelectorAll('[data-keep]').forEach(b => b.onclick = () => { const k = KEEP[+b.dataset.keep], r = window.TplApp.add({ title: k.title, body: k.body, cat: '유행 보관', tags: ['유행', day.slice(5)] }); b.textContent = '✔'; b.setAttribute('aria-label', r); b.title = r; });
      drawQuiz();
    }
    function drawQuiz() {
      const B = el.querySelector('[data-quiz]'), rec = LS.get('trend.quiz', {}); if (qs.length < 3) { B.remove(); return; }
      if (Q.i >= qs.length) { if (rec.day !== day) LS.set('trend.quiz', { day, ok: Q.ok, days: (+rec.days || 0) + 1 }); const r = LS.get('trend.quiz', {});
        B.innerHTML = `<h3>🎯 오늘의 유행 퀴즈</h3><div class="q">${Q.ok} / ${qs.length}</div><div>${Q.ok === qs.length ? '모두 맞혔어요!' : Q.ok >= 3 ? '유행에 밝으시네요.' : '아래 순위를 보고 내일 다시 해 봐요.'} <span class="small">지금까지 ${+r.days || 1}일 했어요. 내일은 새 문제가 나와요.</span></div><div class="row" style="margin-top:8px"><button type="button" data-re>다시 풀기</button></div>`;
        B.querySelector('[data-re]').onclick = () => { Q.i = Q.ok = 0; Q.pick = null; drawQuiz(); }; return; }
      const q = qs[Q.i], done = Q.pick != null;
      B.innerHTML = `<h3>🎯 오늘의 유행 퀴즈 <span class="small">${Q.i + 1} / ${qs.length} · 매일 새 문제${rec.day === day ? ` · 오늘 기록 ${+rec.ok || 0}개` : ''}</span></h3><div class="q">${esc(q.q)}</div><div style="text-align:center;margin-bottom:8px">${esc(q.hint)}</div>
        <div class="opt">${q.o.map((x, i) => `<button type="button" data-o="${i}" ${done ? 'disabled' : ''} class="${done && x === q.a ? 'ok' : done && i === Q.pick ? 'no' : ''}">${done && x === q.a ? '⭕ ' : done && i === Q.pick ? '❌ ' : ''}${esc(x)}</button>`).join('')}</div>
        ${done ? `<div class="row" role="status" style="margin-top:8px"><span style="flex:1">${q.o[Q.pick] === q.a ? '맞았어요!' : `답은 「${esc(q.a)}」예요.`} ${link(q.s.u, '들으러 가기')}</span><button type="button" class="on" data-next>${Q.i + 1 < qs.length ? '다음' : '결과 보기'}</button></div>` : ''}`;
      B.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { Q.pick = +b.dataset.o; if (q.o[Q.pick] === q.a) Q.ok++; drawQuiz(); B.querySelector('[data-next]').focus({ preventScroll: true }); });
      const n = B.querySelector('[data-next]'); if (n) n.onclick = () => { Q.i++; Q.pick = null; drawQuiz(); };
    }
    draw();
    return { redraw: draw };
  }
  window.TrendApp = { mount, quiz, cho };
})();
