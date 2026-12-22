/* 📁 내 템플릿 — 허락 2026-12-22 사용자 「자기만의 템플릿을 저장하고 빠른 검색 및 찾을 수 있도록」
 *  자주 쓰는 글(조황 글·예약 문의·준비물·채비 메모·링크)을 이 기기에만 저장하고, 글자를 치는 즉시 찾기(초성 검색 됨: ㅈㅂㅁ → 준비물).
 *  {배 이름}처럼 중괄호로 쓴 칸은 쓸 때 물어보고 채움. {날짜} {내일} {요일} {시간}은 자동.
 *  저장: localStorage 'tpl.v1' — 서버로 보내지 않음. 다른 기기로는 「내보내기 코드」로만 옮김.
 *  TplApp.mount(el) · TplApp.add({title, cat, tags, body}) — 「요즘 유행」에서 링크 보관할 때도 씀
 */
(function () {
  'use strict';
  const KEY = 'tpl.v1', MAX = 300;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const line = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  const text = (s, n) => String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const CATS = ['조황 글', '예약·문의', '준비물', '채비·포인트', '약속·안내', '유행 보관', '기타'];

  function clean(t) {
    if (!t || typeof t !== 'object') return null;
    const body = text(t.body, 3000), title = line(t.title, 60) || line(body.split('\n')[0], 60); if (!body || !title) return null;
    const tags = [...new Set((Array.isArray(t.tags) ? t.tags : String(t.tags || '').split(/[,\s#]+/)).map(x => line(x, 16).replace(/^#/, '')).filter(Boolean))].slice(0, 8);
    return { id: typeof t.id === 'string' && t.id !== 'undefined' && /^[a-z0-9]{6,20}$/.test(t.id) ? t.id : uid(), title, cat: line(t.cat, 16) || '기타', tags, body, pin: t.pin === true, used: Math.max(0, Math.min(1e6, Math.round(+t.used || 0))), last: Math.max(0, +t.last || 0) };
  }
  function load() { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return (Array.isArray(a) ? a : []).map(clean).filter(Boolean).slice(0, MAX); } catch (e) { return []; } }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); return true; } catch (e) { return false; } }

  /* ── 찾기: 띄어쓰기로 나눈 낱말이 모두 들어 있는 것만, 제목 > 꼬리표 > 분류 > 본문 순서. 초성만 쳐도 찾음 ── */
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const cho = s => [...s].map(c => { const k = c.charCodeAt(0) - 0xAC00; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : c; }).join('');
  const norm = s => String(s).normalize('NFC').toLowerCase().replace(/\s+/g, '');
  function hit(field, w) { const f = norm(field); let i = f.indexOf(w); if (i < 0 && /^[ㄱ-ㅎ]+$/.test(w)) i = cho(f).indexOf(w); return i; }
  function search(list, q, cat) {
    const ws = String(q || '').normalize('NFC').toLowerCase().split(/\s+/).filter(Boolean);
    return list.filter(t => !cat || t.cat === cat).map(t => {
      let s = 0;
      for (const w of ws) { const a = hit(t.title, w); if (a >= 0) { s += a === 0 ? 100 : 60; continue; } if (t.tags.some(x => hit(x, w) >= 0)) { s += 40; continue; } if (hit(t.cat, w) >= 0) { s += 25; continue; } if (hit(t.body, w) >= 0) { s += 10; continue; } return null; }
      return { t, s };
    }).filter(Boolean).sort((a, b) => (ws.length ? b.s - a.s : 0) || (b.t.pin - a.t.pin) || b.t.last - a.t.last || b.t.used - a.t.used || a.t.title.localeCompare(b.t.title, 'ko')).map(o => o.t);
  }

  /* ── 칸 채우기 ── */
  const DOW = '일월화수목금토', auto = () => { const d = new Date(), n = new Date(+d + 864e5), f = x => `${x.getMonth() + 1}월 ${x.getDate()}일(${DOW[x.getDay()]})`; return { 날짜: f(d), 오늘: f(d), 내일: f(n), 요일: DOW[d.getDay()] + '요일', 시간: `${d.getHours()}시 ${String(d.getMinutes()).padStart(2, '0')}분` }; };
  const slots = body => { const a = auto(), out = []; body.replace(/\{([^{}\n]{1,20})\}/g, (_, k) => { k = k.trim(); if (k && !(k in a) && !out.includes(k)) out.push(k); return ''; }); return out; };
  const fill = (body, v) => { const a = auto(); return body.replace(/\{([^{}\n]{1,20})\}/g, (m, k) => { k = k.trim(); return k in a ? a[k] : v && v[k] ? v[k] : m; }); };

  const STARTERS = [
    { title: '오늘 조황 글', cat: '조황 글', tags: ['조황', '기록'], body: '🎣 {날짜} {항구} {배 이름}\n어종: {어종}\n마릿수: {마릿수}마리 / 큰 것 {크기}cm\n채비: {채비}\n한 줄: {한 줄 느낌}\n쓰레기는 되가져왔어요.' },
    { title: '선장님께 예약 문의', cat: '예약·문의', tags: ['예약', '선장'], body: '안녕하세요. {출조 날짜}에 {인원}명 자리가 있는지 여쭙니다.\n1) 출항·입항 시각\n2) 선비와 포함되는 것(미끼·식사)\n3) 대여 장비와 구명조끼\n4) 주차와 화장실\n5) 날씨로 취소될 때 환불 기준\n알려 주시면 고맙겠습니다.' },
    { title: '출조 준비물', cat: '준비물', tags: ['준비물', '체크'], body: '□ 신분증(승선 명부)\n□ 구명조끼\n□ 낚싯대·릴·여분 채비\n□ 장갑·집게·가위\n□ 아이스박스·얼음\n□ 멀미약(타기 30분 전)\n□ 방한복·모자·여벌 양말\n□ 물·간식\n□ 쓰레기봉투' },
    { title: '같이 갈 사람에게', cat: '약속·안내', tags: ['약속', '동행'], body: '{출조 날짜} 출조 안내\n모이는 곳: {모이는 곳}\n모이는 시각: {시각}\n배: {배 이름}\n신분증 꼭 챙기고, 날씨가 나쁘면 선장님 결정에 따라요.' },
    { title: '잘 된 채비 메모', cat: '채비·포인트', tags: ['채비', '봉돌'], body: '{날짜} {지역}\n물때: {물때} / 수심 {수심}m\n봉돌: {봉돌}호\n채비: {채비}\n잘 된 까닭: {까닭}' }];

  const CSS = `.tp{display:grid;gap:10px}.tp .card{padding:12px;border-radius:12px;background:#1B2A38;line-height:1.55}.tp h3{margin:0 0 6px;font-size:16px}
  .tp button{min-height:44px;border:0;border-radius:10px;padding:0 12px;font:700 14px inherit;cursor:pointer;background:#2A4650;color:#fff;touch-action:manipulation}.tp button.on,.tp button.pri{background:#B8431C}.tp button:focus-visible,.tp input:focus-visible,.tp textarea:focus-visible,.tp select:focus-visible{outline:3px solid #7FD3F0;outline-offset:1px}
  .tp input,.tp textarea,.tp select{width:100%;box-sizing:border-box;min-height:44px;padding:8px 10px;border-radius:8px;border:1px solid #3D6584;background:#0E1A26;color:#E6EAEE;font:16px inherit}.tp textarea{min-height:170px;line-height:1.5}
  .tp .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.tp .small{font-size:12.5px;color:#B9C7D2}.tp label{display:grid;gap:3px;font-size:13px;color:#B9C7D2}
  .tp .it{padding:10px;border-radius:10px;background:#122130;margin-top:8px;border:1px solid #223B50}.tp .it b{font-size:15.5px;overflow-wrap:anywhere}.tp .pv{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13.5px;color:#D3DDE5;margin:4px 0 8px;max-height:4.6em;overflow:hidden}.tp .out{white-space:pre-wrap;overflow-wrap:anywhere;background:#0E1A26;border-radius:8px;padding:10px;font-size:15px;-webkit-user-select:text;user-select:text}
  .tp mark{background:#FFD23A;color:#1b1b1b;border-radius:3px}.tp .tag{font-size:12px;color:#8FD8F2}`;
  function mark(s, q) { const ws = String(q || '').split(/\s+/).filter(w => w && !/^[ㄱ-ㅎ]+$/.test(w)).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); if (!ws.length) return esc(s);
    return String(s).split(new RegExp(`(${ws.join('|')})`, 'gi')).map((p, i) => i % 2 ? `<mark>${esc(p)}</mark>` : esc(p)).join(''); }
  async function copy(s) { try { await navigator.clipboard.writeText(s); return true; } catch (e) { const t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} t.remove(); return ok; } }

  function mount(el) {
    if (!document.getElementById('tp-css')) { const s = document.createElement('style'); s.id = 'tp-css'; s.textContent = CSS; document.head.appendChild(s); }
    let list = load(), q = '', cat = '', view = null, undo = null, msg = '';
    const put = note => { msg = save(list) ? note : '저장하지 못했어요. 이 기기의 저장 공간을 확인하세요.'; };
    function home() {
      view = null; list = load(); const cats = [...new Set(list.map(t => t.cat))].sort((a, b) => (CATS.indexOf(a) + 99) % 99 - (CATS.indexOf(b) + 99) % 99); if (cat && !cats.includes(cat)) cat = '';
      el.innerHTML = `<div class="tp"><div class="card"><h3>📁 내 템플릿 <span class="small">${list.length}개 · 이 기기에만 저장</span></h3>
        <label>찾기 <input type="search" data-q value="${esc(q)}" placeholder="제목·꼬리표·내용 · 초성도 돼요(ㅈㅂㅁ)" autocomplete="off"></label>
        <div class="row" style="margin-top:8px"><button type="button" class="pri" data-new>＋ 새 템플릿</button>${STARTERS.some(s => !list.some(t => t.title === s.title)) ? '<button type="button" data-start>기본 틀 5개 넣기</button>' : ''}<button type="button" data-move>옮기기</button></div>
        ${cats.length > 1 ? `<div class="row" style="margin-top:8px" role="group" aria-label="분류">${['', ...cats].map(c => `<button type="button" data-cat="${esc(c)}" class="${c === cat ? 'on' : ''}" aria-pressed="${c === cat}">${esc(c || '전체')} ${c ? list.filter(t => t.cat === c).length : list.length}</button>`).join('')}</div>` : ''}
        <div role="status" class="small" style="color:#FFD23A;margin-top:6px">${esc(msg)}${undo ? ' <button type="button" data-undo>되돌리기</button>' : ''}</div></div><div data-list></div></div>`;
      msg = '';
      const inp = el.querySelector('[data-q]'); inp.oninput = () => { q = inp.value; rows(); };
      el.querySelector('[data-new]').onclick = () => edit(null);
      const st = el.querySelector('[data-start]'); if (st) st.onclick = () => { STARTERS.forEach(s => { if (list.length < MAX && !list.some(t => t.title === s.title)) list.push(clean(s)); }); undo = null; put('기본 틀을 넣었어요. 마음대로 고쳐 쓰세요.'); home(); };
      el.querySelector('[data-move]').onclick = move;
      const u = el.querySelector('[data-undo]'); if (u) u.onclick = () => { list.push(undo); undo = null; put('되돌렸어요.'); home(); };
      el.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { cat = b.dataset.cat; home(); });
      rows();
    }
    function rows() {
      const box = el.querySelector('[data-list]'), r = search(list, q, cat);
      box.innerHTML = r.length ? r.map(t => `<div class="it"><div>${t.pin ? '📌 ' : ''}<b>${mark(t.title, q)}</b> <span class="small">${esc(t.cat)}${t.used ? ` · ${t.used}번 씀` : ''}</span></div>
        ${t.tags.length ? `<div class="tag">${t.tags.map(x => '#' + mark(x, q)).join(' ')}</div>` : ''}<div class="pv">${mark(t.body, q)}</div>
        <div class="row"><button type="button" class="pri" data-use="${t.id}">쓰기</button><button type="button" data-edit="${t.id}">고치기</button><button type="button" data-pin="${t.id}" aria-pressed="${t.pin}">${t.pin ? '고정 풀기' : '📌 고정'}</button></div></div>`).join('')
        : `<div class="card">${list.length ? '맞는 템플릿이 없어요. 낱말을 줄이거나 분류를 「전체」로 바꿔 보세요.' : '아직 템플릿이 없어요. 자주 쓰는 글을 「새 템플릿」에 넣거나 「기본 틀」로 시작하세요.'}</div>`;
      const on = (k, f) => box.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => f(list.find(t => t.id === b.dataset[k])));
      on('use', use); on('edit', edit); on('pin', t => { t.pin = !t.pin; undo = null; put(t.pin ? '맨 위에 고정했어요.' : '고정을 풀었어요.'); home(); });
    }
    function use(t) {
      const ks = slots(t.body), v = {}, url = (t.body.match(/https:\/\/[^\s]+/) || [])[0];
      el.innerHTML = `<div class="tp"><div class="card"><h3>${esc(t.title)}</h3>${ks.length ? `<div style="display:grid;gap:8px;margin-bottom:10px">${ks.map((k, i) => `<label>${esc(k)}<input data-slot="${i}" autocomplete="off"></label>`).join('')}</div>` : ''}
        <div class="out" data-out></div><div class="row" style="margin-top:8px"><button type="button" class="pri" data-copy>복사하기</button>${navigator.share ? '<button type="button" data-share>보내기</button>' : ''}${url ? `<a href="${esc(url)}" target="_blank" rel="noopener" style="color:#7FD3F0;padding:10px">링크 열기</a>` : ''}<button type="button" data-back>목록으로</button></div><div role="status" class="small" data-m style="color:#FFD23A"></div></div></div>`;
      const out = el.querySelector('[data-out]'), m = el.querySelector('[data-m]'), show = () => out.textContent = fill(t.body, v); show();
      const count = () => { const x = list.find(o => o.id === t.id); if (x) { x.used++; x.last = Date.now(); save(list); } };
      el.querySelectorAll('[data-slot]').forEach(i => i.oninput = () => { v[ks[+i.dataset.slot]] = i.value.trim(); show(); });
      el.querySelector('[data-copy]').onclick = async () => { const left = slots(out.textContent); if (await copy(out.textContent)) { count(); m.textContent = '복사했어요. 붙여 넣으면 돼요.' + (left.length ? ` 비어 있는 칸: ${left.join(', ')}` : ''); } else m.textContent = '복사하지 못했어요. 글을 길게 눌러 직접 복사하세요.'; };
      const sh = el.querySelector('[data-share]'); if (sh) sh.onclick = async () => { try { await navigator.share({ text: out.textContent }); count(); } catch (e) {} };
      el.querySelector('[data-back]').onclick = home; const f = el.querySelector('[data-slot]'); if (f) f.focus();
    }
    function edit(t) {
      const n = t || { title: '', cat: cat || CATS[0], tags: [], body: '' }, cs = [...new Set([...CATS, ...list.map(x => x.cat)])];
      el.innerHTML = `<div class="tp"><div class="card" style="display:grid;gap:10px"><h3>${t ? '템플릿 고치기' : '새 템플릿'}</h3>
        <label>제목<input data-t maxlength="60" value="${esc(n.title)}" placeholder="예: 갑오징어 조황 글"></label>
        <label>분류<input data-c maxlength="16" list="tp-cats" value="${esc(n.cat)}"><datalist id="tp-cats">${cs.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>
        <label>꼬리표(쉼표로 나눔)<input data-g value="${esc(n.tags.join(', '))}" placeholder="예: 갑오징어, 오천항"></label>
        <label>내용<textarea data-b maxlength="3000" placeholder="{배 이름}처럼 중괄호로 쓰면 쓸 때 물어봐요">${esc(n.body)}</textarea></label>
        <div class="small">자동으로 채워지는 칸: {날짜} {내일} {요일} {시간}</div>
        <div class="row"><button type="button" class="pri" data-ok>저장</button><button type="button" data-back>취소</button>${t ? '<button type="button" data-del style="margin-left:auto">지우기</button>' : ''}</div><div role="status" class="small" data-m style="color:#FFD23A"></div></div></div>`;
      const g = s => el.querySelector(s);
      g('[data-ok]').onclick = () => { const c = clean({ ...n, title: g('[data-t]').value, cat: g('[data-c]').value, tags: g('[data-g]').value, body: g('[data-b]').value });
        if (!c) { g('[data-m]').textContent = '내용을 적어 주세요.'; g('[data-b]').focus(); return; } if (!t && list.length >= MAX) { g('[data-m]').textContent = `${MAX}개까지 저장돼요. 안 쓰는 것을 지워 주세요.`; return; }
        if (t) list[list.findIndex(x => x.id === t.id)] = c; else { c.last = Date.now(); list.push(c); } undo = null; put('저장했어요.'); home(); };
      g('[data-back]').onclick = home; const d = g('[data-del]'); if (d) d.onclick = () => { undo = t; list = list.filter(x => x.id !== t.id); put(`「${t.title}」을 지웠어요.`); home(); };
      g('[data-t]').focus();
    }
    function move() {
      el.innerHTML = `<div class="tp"><div class="card" style="display:grid;gap:10px"><h3>다른 기기로 옮기기</h3><div class="small">「코드 복사」를 누르고, 다른 기기의 이 화면에 붙여 넣으세요. 코드에는 템플릿 내용이 그대로 들어 있으니 나만 보는 곳으로 보내세요.</div>
        <div class="row"><button type="button" class="pri" data-ex ${list.length ? '' : 'disabled'}>코드 복사(${list.length}개)</button></div><label>받은 코드 넣기<textarea data-in style="min-height:90px" placeholder="TPL1:…"></textarea></label>
        <div class="row"><button type="button" data-im>넣기</button><button type="button" data-back>목록으로</button></div><div role="status" class="small" data-m style="color:#FFD23A"></div></div></div>`;
      const m = el.querySelector('[data-m]');
      el.querySelector('[data-ex]').onclick = async () => { const s = 'TPL1:' + btoa(unescape(encodeURIComponent(JSON.stringify(list)))); m.textContent = await copy(s) ? '코드를 복사했어요.' : '복사하지 못했어요.'; };
      el.querySelector('[data-im]').onclick = () => { try { const s = el.querySelector('[data-in]').value.trim(); if (!s.startsWith('TPL1:')) throw 0; const a = JSON.parse(decodeURIComponent(escape(atob(s.slice(5).replace(/\s/g, ''))))); let n = 0;
          (Array.isArray(a) ? a : []).map(clean).filter(Boolean).forEach(t => { if (list.length < MAX && !list.some(x => x.title === t.title && x.body === t.body)) { if (list.some(x => x.id === t.id)) t.id = uid(); list.push(t); n++; } }); undo = null; put(n ? `${n}개를 넣었어요.` : '새로 넣을 것이 없어요(이미 다 있어요).'); home(); } catch (e) { m.textContent = '코드 모양이 달라요. TPL1:로 시작하는 코드를 통째로 붙여 넣으세요.'; } };
      el.querySelector('[data-back]').onclick = home;
    }
    home();
    return { reload: home };
  }
  function add(t) { const c = clean(t), list = load(); if (!c) return '저장할 내용이 없어요.'; if (list.some(x => x.title === c.title && x.body === c.body)) return '이미 내 템플릿에 있어요.'; if (list.length >= MAX) return `${MAX}개까지 저장돼요.`; c.last = Date.now(); list.push(c); return save(list) ? '내 템플릿에 보관했어요.' : '저장하지 못했어요.'; }
  window.TplApp = { mount, add, search, clean, fill, slots, load };
})();
