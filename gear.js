/* 🛒 낚시용품 추천(허락 2026-12-29) — PC(gear.html)·휴대폰(gear.html)·조황 수첩이 같은 파일을 씀.
 *   GearApp.mount(el, { gear: GEAR_DATA, brand: BRAND_DATA, today: TODAY_DATA, thumbs: true })
 *   제품 이름·후기·공식 신상품/베스트·판매 페이지 링크. 순위·결제·제휴 수수료 없음.
 *   색은 --gr-* 로 바꿈(기본은 어두운 화면). thumbs:false 면 바깥 그림을 부르지 않음(수첩은 바깥 그림이 막혀 있음). */
(function () {
  const KEEP = 4;         // 카카오 검색 결과는 최신으로 유지해야 해서, 이보다 오래되면 후기를 보여 주지 않음
  const FRESH = 14;       // 공식 목록에 처음 보인 날부터 이만큼 「새로 올라옴」 표시
  const BRAND_OLD = 14;   // 공식 목록을 이만큼 못 읽었으면 「오래된 목록」이라고 알림
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safe = u => /^https:\/\//.test(u || '') ? u : '#', arr = x => Array.isArray(x) ? x : [], e = encodeURIComponent;
  const ICON = { jukku: '🎣', bait: '⚙️', power: '🔌', batt: '🔋', egi: '🦑', tai: '🐟', line: '🧵', life: '🦺', cool: '🧊', wear: '🧥' };
  const U = {
    best: q => `https://www.coupang.com/np/search?q=${e(q)}&sorter=saleCountDesc`, fresh: q => `https://www.coupang.com/np/search?q=${e(q)}&sorter=latestAsc`, coupang: q => `https://www.coupang.com/np/search?q=${e(q)}`,
    naver: q => `https://search.shopping.naver.com/search/all?query=${e(q)}`, img: q => `https://search.daum.net/search?w=img&q=${e(q)}`, blog: q => `https://search.daum.net/search?w=blog&q=${e(q + ' 사용후기')}`, yt: q => `https://www.youtube.com/results?search_query=${e(q + ' 후기')}` };
  const CSS = `
  .gr { --a: var(--gr-panel, #1D242C); --b: var(--gr-well, #151B21); --l: var(--gr-line, #2C343D); --f: var(--gr-fg, #E6EAEE); --m: var(--gr-muted, #A9B4BE); --k: var(--gr-accent, #7FD3F0); --s: var(--gr-sel, #1E6F82); --st: var(--gr-selfg, #fff); --bt: var(--gr-btn, #1B2A38); --w: var(--gr-warn, #F5C46B); display: grid; gap: 12px; color: var(--f); min-width: 0; }
  .gr [hidden] { display: none !important; } .gr a { color: inherit; } .gr * { box-sizing: border-box; }
  .gr h2, .gr h3 { font-size: 15.5px; margin: 4px 0 0; display: block; } .gr h3 { font-size: 14.5px; } .gr .dim { color: var(--m); font-size: 12.5px; font-weight: 400; }
  .gr-row { display: flex; flex-wrap: wrap; gap: 6px; }
  .gr-row button, .gr .btn { min-height: 40px; border: 1px solid var(--l); border-radius: 10px; background: var(--bt); color: var(--f); font: inherit; font-weight: 600; font-size: 13.5px; cursor: pointer; padding: 6px 12px; text-decoration: none; display: inline-flex; align-items: center; }
  .gr button[aria-pressed=true], .gr .btn.main { background: var(--s); border-color: var(--k); color: var(--st); }
  .gr-top { scroll-margin-top: var(--gr-top, 8px); display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; } .gr-top button { min-height: 46px; border: 1px solid var(--l); border-radius: 10px; background: var(--bt); color: var(--f); font: inherit; font-weight: 700; font-size: 14px; cursor: pointer; padding: 4px; }
  .gr button:focus-visible, .gr a:focus-visible, .gr input:focus-visible { outline: 3px solid var(--k); outline-offset: 1px; }
  .gr form { display: flex; gap: 6px; } .gr input { flex: 1; min-width: 0; min-height: 42px; border-radius: 10px; border: 1px solid var(--l); background: var(--b); color: var(--f); font: inherit; font-size: 14px; padding: 0 12px; width: auto; }
  .gr-box { background: var(--a); border: 1px solid var(--l); border-radius: 12px; padding: 12px; display: grid; gap: 8px; align-content: start; min-width: 0; }
  .gr-note { border: 1px solid var(--w); color: var(--w); border-radius: 10px; padding: 8px 11px; font-size: 13px; }
  .gr-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 330px), 1fr)); gap: 12px; }
  .gr-name { font-size: 15.5px; font-weight: 700; overflow-wrap: anywhere; }
  .gr-post { display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 9px; text-decoration: none; padding: 6px; border-radius: 8px; background: var(--b); }
  .gr-ph { border-radius: 7px; background: var(--a); display: grid; place-items: center; overflow: hidden; position: relative; width: 52px; height: 52px; font-size: 20px; }
  .gr-ph img { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; }
  .gr-t { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; font-size: 13.5px; line-height: 1.4; }
  .gr-vid { grid-template-columns: 116px minmax(0, 1fr); } .gr-vid .gr-ph { width: 116px; height: 66px; }
  .gr.nothumb .gr-post { grid-template-columns: minmax(0, 1fr); padding: 8px 10px; } .gr.nothumb .gr-ph { display: none; }
  .gr-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr)); gap: 6px; }
  .gr-item { background: var(--b); border-radius: 8px; padding: 9px 11px; display: grid; gap: 4px; align-content: start; min-width: 0; }
  .gr-item > a { font-weight: 600; font-size: 14px; overflow-wrap: anywhere; text-decoration-color: var(--k); text-underline-offset: 3px; }

  .gr-new { color: var(--w); font-size: 12px; font-weight: 700; } .gr-news { display: grid; gap: 2px; background: var(--b); border-radius: 8px; padding: 9px 11px; text-decoration: none; overflow-wrap: anywhere; font-size: 14px; } .gr-news.warn { border: 1px solid var(--w); }
  .gr-item span a { margin-right: 12px; padding: 4px 0; display: inline-block; }`;

  function mount(el, opt) {
    const o = opt || {}, G = o.gear || { at: '', cats: [] }, B = o.brand || { at: '', brands: [] }, T = o.today || {}, cats = arr(G.cats), brands = arr(B.brands), thumbs = o.thumbs !== false;
    if (!document.getElementById('gr-css')) { const s = document.createElement('style'); s.id = 'gr-css'; s.textContent = CSS; document.head.appendChild(s); }
    const S = { top: 'cat', cat: 'jukku', brand: 'daiwa' };
    try { Object.assign(S, JSON.parse(localStorage.getItem('gear.view') || '{}')); } catch (x) {}
    const keep = () => { try { localStorage.setItem('gear.view', JSON.stringify(S)); } catch (x) {} };
    const age = at => { const m = /^(\d+)-(\d+)-(\d+)/.exec(at || ''); if (!m) return 999; const n = new Date(); return Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(+m[1], m[2] - 1, +m[3])) / 864e5); };
    const oldGear = () => age(G.at) > KEEP || age(G.at) < -1, md = d => /^\d{4}-\d\d-\d\d/.test(d || '') ? `${+d.slice(0, 4)}.${+d.slice(5, 7)}.${+d.slice(8, 10)}` : '';
    const btn = (u, t, main) => `<a class="btn${main ? ' main' : ''}" href="${esc(safe(u))}" target="_blank" rel="noopener">${t}</a>`;
    const pic = (u, ic) => thumbs ? `<span class="gr-ph" aria-hidden="true">${ic}${/^https:/.test(u || '') ? `<img src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>` : '';
    const post = (p, vid) => `<a class="gr-post${vid ? ' gr-vid' : ''}" href="${esc(safe(p.u))}" target="_blank" rel="noopener">${pic(p.th, vid ? '▶' : '📝')}<span><span class="gr-t">${esc(p.t)}</span><span class="dim">${esc(p.by)} · ${md(p.d)}</span></span></a>`;
    const isNew = p => { const a = age(p.s); return a >= 0 && a <= FRESH; }, newTag = p => isNew(p) ? `<span class="gr-new">✨ 새로 올라옴 ${md(p.s)}</span>` : '';
    const newsRow = (n, who) => `<a class="gr-news${n.w ? ' warn' : ''}" href="${esc(safe(n.u))}" target="_blank" rel="noopener"><span>${n.w ? '⚠ ' : ''}${esc(n.t)}</span><span class="dim">${who ? esc(who) + ' · ' : ''}${md(n.d)}${n.w ? ' · 가진 제품이 해당되는지 확인하세요' : ''}</span></a>`;
    const shopRow = q => `<div class="gr-row">${btn(U.best(q), '🔥 많이 산 순서로 보기', 1)}${btn(U.fresh(q), '🆕 새로 나온 순서')}${btn(U.naver(q), '네이버쇼핑')}</div>`;
    const card = p => `<article class="gr-box"><div><div class="gr-name">${esc(p.n)}</div><div class="dim">최근 1년 후기 ${+p.cnt}곳 확인${+p.ad ? ` · 협찬 표시 글 ${+p.ad}개 뺌` : ''}</div></div>${arr(p.posts).map(x => post(x)).join('')}<div class="gr-row">${btn(U.img(p.n), '🖼 제품 사진', 1)}${btn(U.coupang(p.n), '🛒 쿠팡', 1)}${btn(U.naver(p.n), '🛒 네이버쇼핑', 1)}${btn(U.blog(p.n), '📝 후기 더')}${btn(U.yt(p.n), '▶ 영상')}</div></article>`;
    const pills = (list, cur, key) => `<div class="gr-row" role="group">${list.map(([k, n]) => `<button type="button" data-${key}="${esc(k)}" aria-pressed="${k === cur}">${esc(n)}</button>`).join('')}</div>`;

    function catView() {
      const c = cats.find(x => x.k === S.cat) || cats[0]; if (!c) return '<div class="gr-note">용품 자료가 아직 없어요.</div>';
      S.cat = c.k; const ic = ICON[c.k] || '🛒';
      return pills(cats.map(x => [x.k, `${ICON[x.k] || '🛒'} ${x.n}`]), c.k, 'cat')
        + `<div class="gr-box"><h2>${ic} ${esc(c.n)}</h2><div><b>고를 때 기준</b> · ${esc(c.spec)}</div>${shopRow(c.q)}<div class="dim">판매량 순서와 제품 사진은 판매 사이트에서 직접 보여 줘요.</div></div>`
        + (oldGear() ? `<div class="gr-note">후기 자료가 ${G.at ? age(G.at) + '일 지나' : '없어'} 보여 드리지 않아요. 위 버튼으로 찾아보세요.</div>`
          : (arr(c.items).length ? `<h2>⭐ 여러 사람이 후기를 쓴 제품 <span class="dim">가나다순 · 순위 아님</span></h2><div class="gr-grid">${c.items.map(card).join('')}</div>` : '<div class="gr-note">후기를 쓴 곳이 3곳 이상인 제품을 아직 찾지 못했어요. 위 버튼으로 찾아보세요.</div>')
          + (arr(c.videos).length ? `<h2>🎬 고르는 법 · 후기 영상</h2><div class="gr-grid">${c.videos.map(v => post(v, 1)).join('')}</div>` : ''));
    }
    // 브랜드: 공식 누리집 신상품 · 베스트(공식몰이 올린 것만) · 후기 많은 제품
    function brandView() {
      const b = brands.find(x => x.k === S.brand) || brands[0]; if (!b) return '<div class="gr-note">브랜드 자료가 아직 없어요.</div>';
      S.brand = b.k; const q = n => (n.replace(/\s/g, '').includes(b.key) ? '' : b.key + ' ') + n, d = age(b.at);
      const list = l => `<div class="gr-list">${l.map(p => `<div class="gr-item">${newTag(p)}<a href="${esc(safe(p.u))}" target="_blank" rel="noopener">${esc(p.n)}</a>${p.d ? `<span class="dim">${esc(p.d)}</span>` : ''}<span class="dim"><a href="${esc(U.img(q(p.n)))}" target="_blank" rel="noopener">🖼 사진</a><a href="${esc(U.blog(q(p.n)))}" target="_blank" rel="noopener">📝 후기</a><a href="${esc(U.coupang(q(p.n)))}" target="_blank" rel="noopener">🛒 쿠팡</a></span></div>`).join('')}</div>`;
      const rev = oldGear() ? [] : cats.flatMap(c => arr(c.items)).filter(p => p.n.startsWith(b.key));
      const best = arr(b.best), nw = arr(b.new);
      return pills(brands.map(x => [x.k, x.n]), b.k, 'brand')
        + `<div class="gr-box"><h2>🏷 ${esc(b.n)}</h2><div>${esc(b.intro)}</div><div class="gr-row">${btn(b.home, '🏠 공식 누리집', 1)}${arr(b.links).map(l => btn(l.u, esc(l.t))).join('')}</div><div class="dim">${b.at ? `공식 누리집 확인 ${md(b.at)}` : '공식 목록을 아직 읽지 못했어요'}${b.at && d > BRAND_OLD ? ' · <b>오래된 목록이에요</b>' : ''}</div></div>`
        + (arr(b.news).length ? `<h2>📢 최신 소식 <span class="dim">공식 공지 · 최근 6개월</span></h2><div class="gr-list">${b.news.map(n => newsRow(n)).join('')}</div>` : '')
        + `<h2>🆕 신상 제품 <span class="dim">공식 누리집 신제품 칸</span></h2>` + (nw.length ? list(nw) : '<div class="gr-note">신상품 목록을 읽지 못했어요.</div>') + `<div class="gr-row">${btn(b.newUrl, '신제품 화면 열기')}</div>`
        + `<h2>🔥 히트 상품 <span class="dim">${best.length ? '공식몰 베스트·인기 칸' : '공식 베스트 칸이 없어 후기로 골랐어요'}</span></h2>` + (best.length ? list(best) : '')
        + (rev.length ? (best.length ? '<h3>📝 후기가 확인된 제품</h3>' : '') + `<div class="gr-grid">${rev.map(card).join('')}</div>` : best.length ? '' : '<div class="gr-note">후기를 쓴 곳이 3곳 이상인 제품을 아직 찾지 못했어요. 아래 판매량 순서로 확인하세요.</div>')
        + `<div class="gr-box"><b>${esc(b.key)} 제품을 판매 사이트에서 보기</b>${shopRow('낚시 ' + b.key)}</div>`;
    }
    function newView() {
      const L = arr(T.gear).filter(g => /^https:\/\//.test(g.url || ''));
      const add = brands.flatMap(b => arr(b.new).concat(arr(b.best)).filter((p, i, a) => isNew(p) && a.findIndex(x => x.n === p.n) === i).map(p => [b, p])).sort((x, y) => x[1].s < y[1].s ? 1 : -1).slice(0, 12);
      const nws = brands.flatMap(b => arr(b.news).map(n => [b, n])).sort((x, y) => (y[1].w || 0) - (x[1].w || 0) || (x[1].d < y[1].d ? 1 : -1)).slice(0, 8);
      return `<h2>✨ 새로 올라온 제품 <span class="dim">최근 ${FRESH}일</span></h2>` + (add.length ? `<div class="gr-list">${add.map(([b, p]) => `<div class="gr-item">${newTag(p)}<a href="${esc(safe(p.u))}" target="_blank" rel="noopener">${esc(p.n)}</a><span class="dim">${esc(b.n)}</span></div>`).join('')}</div>` : `<div class="gr-note">최근 ${FRESH}일 동안 공식 목록에 새로 올라온 제품이 없어요. 매일 확인해요.</div>`)
        + (nws.length ? `<h2>📢 브랜드 최신 소식 <span class="dim">⚠ 는 회수·안전 안내</span></h2><div class="gr-list">${nws.map(([b, n]) => newsRow(n, b.n)).join('')}</div>` : '')
        + `<h2>🏷 브랜드별 신상 제품</h2><div class="gr-grid">${brands.map(b => `<div class="gr-box"><div class="gr-name">${esc(b.n)}</div>${arr(b.new).slice(0, 4).map(p => `<a href="${esc(safe(p.u))}" target="_blank" rel="noopener">${esc(p.n)}${p.d ? ` <span class="dim">${esc(p.d.split(' · ')[0])}</span>` : ''}</a>`).join('')}<div class="gr-row"><button type="button" data-open="${esc(b.k)}">${esc(b.n)} 더 보기</button></div></div>`).join('')}</div>`
        + `<h2>📰 제조사 소식 · 이벤트 <span class="dim">${esc(T.gearAt || T.date || '')}</span></h2>` + (L.length ? `<div class="gr-grid">${L.map(g => `<a class="gr-box" style="text-decoration:none" href="${esc(g.url)}" target="_blank" rel="noopener"><span class="dim">${esc(g.kind)} · ${esc(g.who)} · ${esc(g.when)}</span><b>${esc(g.title)}</b><span class="dim">${esc(g.note)}</span></a>`).join('')}</div>` : '<div class="gr-note">확인된 소식이 없어요.</div>');
    }
    el.innerHTML = `<div class="gr${thumbs ? '' : ' nothumb'}"><div class="dim" data-at></div>
      <form><input type="search" placeholder="찾는 용품이나 제품 이름 (예: 갑오징어 낚싯대)" aria-label="용품 검색어"><button class="btn main" type="submit">찾기</button></form>
      <div class="gr-box" data-found hidden></div>
      <div class="gr-top" role="group" aria-label="보기">${[['cat', '⭐ 용품별'], ['brand', '🏷 브랜드별'], ['new', '🆕 신상품']].map(([k, n]) => `<button type="button" data-top="${k}">${n}</button>`).join('')}</div>
      <div data-body style="display:grid;gap:12px;min-width:0"></div><div class="dim" data-foot></div></div>`;
    const $ = s => el.querySelector(s), body = $('[data-body]'), found = $('[data-found]');
    $('[data-foot]').innerHTML = `⚠ 직접 써 보고 고른 추천이 아니에요. 용품별 제품은 후기를 쓴 블로그가 3곳 이상인 것, 히트 상품은 회사 공식몰이 스스로 베스트로 올린 것이에요. <b>후기에는 광고가 섞여 있을 수 있어요.</b> 협찬 표시가 보이는 글, 판매 글, 제목이 거의 같은 글은 뺐지만 모두 걸러지지는 않아요. 값·재고·규격은 판매 페이지에서 확인하세요.<br>광고비나 판매 수수료를 받지 않고, 앱에서 결제하지 않아요. ${thumbs ? '작은 사진은 후기 글의 미리보기라 그 제품 사진이 아닐 수 있어요. ' : ''}후기: 다음(카카오) 검색, 저작권은 글쓴이에게 있어요.`;
    function render() {
      if (!['cat', 'brand', 'new'].includes(S.top)) S.top = 'cat';
      $('[data-at]').textContent = [G.at ? `후기 ${G.at}` : '', B.at ? `공식 신상품·소식 ${B.at}` : ''].filter(Boolean).join(' · ') + (G.at || B.at ? ' 기준 · 매일 새로 모아요' : '자료가 아직 없어요');
      el.querySelectorAll('[data-top]').forEach(b => b.setAttribute('aria-pressed', b.dataset.top === S.top));
      body.innerHTML = S.top === 'brand' ? brandView() : S.top === 'new' ? newView() : catView(); keep();
    }
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b || !el.contains(b)) return; const d = b.dataset;
      if (d.top) S.top = d.top; else if (d.cat) { S.top = 'cat'; S.cat = d.cat; } else if (d.brand) S.brand = d.brand; else if (d.open) { S.top = 'brand'; S.brand = d.open; } else return;
      render(); if (d.open || b.closest('[data-found]')) $('.gr-top').scrollIntoView();
    });
    $('form').onsubmit = ev => {
      ev.preventDefault(); const q = $('input').value.trim(), flat = s => s.replace(/\s/g, '').toLowerCase(), f = flat(q); found.hidden = !q; if (!q) return;
      const hit = [...brands.filter(b => flat(b.n + ' ' + b.key).includes(f)).map(b => `<button type="button" data-open="${esc(b.k)}">🏷 ${esc(b.n)}</button>`),
        ...cats.flatMap(c => arr(c.items).filter(p => flat(p.n).includes(f)).map(p => `<button type="button" data-cat="${esc(c.k)}">${esc(p.n)} — ${esc(c.n)}</button>`)),
        ...brands.flatMap(b => arr(b.new).concat(arr(b.best)).filter((p, i, a) => flat(p.n).includes(f) && a.findIndex(x => x.n === p.n) === i).map(p => btn(p.u, `${esc(b.n)} · ${esc(p.n)}`)))].slice(0, 10);
      found.innerHTML = `<b>「${esc(q)}」 찾기</b>${hit.length ? `<div class="gr-row">${hit.join('')}</div>` : ''}${shopRow(q)}<div class="gr-row">${btn(U.blog(q), '📝 블로그 후기')}${btn(U.yt(q), '▶ 후기 영상')}</div>`;
    };
    render();
    return { render, state: S };
  }
  window.GearApp = { mount };
})();
