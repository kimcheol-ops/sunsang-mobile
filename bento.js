/* 🍱 관제 첫 화면 벤토(휴대폰) — PC 운전 개요의 벤토(HomeBrain)와 같은 말과 차례. 외부 AI 없이 app.js가 계산한 출조 지수를 풀어 말함.
 * 휴대폰은 기상특보를 받지 못하므로 「추천」이나 「나가기 좋아요」라고 하지 않고, 특보는 늘 「모름」으로 적음. */
'use strict';
window.Bento = (function () {
  const box = document.getElementById('bento'); if (!box) return null;
  const KMA = 'https://www.weather.go.kr/w/special-report/overall.do', DOW = '일월화수목금토';
  const css = document.createElement('style'); css.textContent = `
  .bt{background:#F4EFE4;color:#0B2B33;border-radius:24px;padding:10px;display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:12px;color-scheme:light;word-break:keep-all;overflow-wrap:anywhere}
  .bt>*{grid-column:1/-1;border-radius:18px;padding:16px;background:#fff;min-width:0}.bt>.half{grid-column:auto;padding:14px}
  .bt h3{margin:0 0 8px;font-size:15.5px}.bt p{margin:0}.bt :focus-visible{outline:3px solid #FF5A1F;outline-offset:2px}
  .bt .ans{background:#0B4450;color:#fff}.bt .ans .q{color:#C9E6E1;font-size:14px}.bt .ans h2{display:block;font-size:27px;line-height:1.22;margin:4px 0 6px;letter-spacing:-.02em}
  .bt .n{display:flex;align-items:flex-end;gap:10px;margin:10px 0 0}.bt .n strong{font-size:76px;line-height:.86;letter-spacing:-.04em;font-variant-numeric:tabular-nums}.bt .n span{font-weight:700;font-size:17px;line-height:1.3}.bt .n small{display:block;font-weight:400;font-size:13px;color:#C9E6E1}
  .bt .sp{display:block;margin-top:14px;padding:10px 12px;border-radius:12px;background:#FFD23F;color:#0B2B33;text-decoration:none;font-size:14px}.bt .sp u{white-space:nowrap;font-weight:700}
  .bt .tm{background:#FFD23F}.bt .hr{display:grid;grid-template-columns:repeat(13,1fr);gap:3px;height:38px}.bt .hr i{background:#E0B21E;border-radius:4px}.bt .hr .on{background:#0B4450}.bt .ax{display:flex;justify-content:space-between;font-size:13px;margin-top:4px}
  .bt .ask{background:#C9E6E1}.bt .ch{display:flex;flex-wrap:wrap;gap:7px}.bt button{min-height:44px;border:1px solid #8FA5A4;border-radius:12px;background:#fff;color:#0B2B33;font:500 14px inherit;font-family:inherit;padding:0 12px;cursor:pointer}.bt button:disabled{opacity:.45}
  .bt form{display:flex;gap:7px;margin-top:8px}.bt form input{flex:1;min-width:0;min-height:44px;border:1px solid #8FA5A4;border-radius:12px;background:#fff;color:#0B2B33;font:16px inherit;font-family:inherit;padding:0 12px}.bt form button{background:#FF5A1F;border-color:#FF5A1F;color:#1C0A02;font-weight:700}
  .bt summary{font-weight:700;font-size:15.5px;min-height:28px;cursor:pointer}.bt ol{list-style:none;margin:8px 0 0;padding:0}.bt li.s{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:1px 10px;padding:9px 0;border-top:1px solid #D9DFDB}
  .bt li.s i{grid-row:span 2;width:26px;height:26px;border-radius:50%;background:#FFD23F;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:13px}.bt li.s small{grid-column:2/-1;font-size:13px;color:#48636A}.bt li.bad b,.bt li.bad em{color:#B32C16}.bt em{font-style:normal;font-weight:700}
  .bt li.go{animation:btin .3s both}@keyframes btin{from{opacity:.15}}
  .bt label{display:block;font-size:14px}.bt output{display:block;font-weight:700;font-size:17px}.bt input[type=range]{width:100%;height:32px;margin:0 0 4px;accent-color:#FF5A1F}.bt .half button{width:100%;margin-top:8px}
  .bt .unk{background:#FF8A5C}.bt .unk ul{margin:0;padding:0;list-style:none;font-size:14px;display:grid;gap:7px}.bt .unk li{padding-left:15px;position:relative}.bt .unk li::before{content:"?";position:absolute;left:0;font-weight:800}.bt .unk a{color:inherit;font-weight:700}
  @media(prefers-reduced-motion:reduce){.bt li.go{animation:none}}@media(max-width:339px){.bt>.half{grid-column:1/-1}}`;
  document.head.append(css);

  const last = w => { const c = w.replace(/\(.*$/, '').trim().slice(-1).charCodeAt(0) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 > 0; };
  const eun = w => w + (last(w) ? '은' : '는'), iga = w => w + (last(w) ? '이' : '가');
  const dayOf = R => { const c = {}; R.list.forEach(x => { if (x.s != null && x.day >= iso(new Date())) c[x.day] = (c[x.day] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a] || (a < b ? -1 : 1))[0] || null; };   // 지난 날짜(오래된 저장본)는 쓰지 않음
  const dayWord = d => { const t = new Date(); if (d === iso(t)) return '오늘'; t.setDate(t.getDate() + 1); return d === iso(t) ? '내일' : `${+d.slice(5, 7)}월 ${+d.slice(8)}일`; };
  const dayText = d => `${+d.slice(5, 7)}월 ${+d.slice(8)}일 ${DOW[new Date(d + 'T12:00:00').getDay()]}요일`;
  const win = x => { const m = /^(\d\d):00–(\d\d):59$/.exec(x && x.best || ''); return m ? [+m[1], +m[2]] : null; };
  const timeSay = x => win(x) ? `바람·물결이 좋은 시간은 ${win(x)[0]}시부터 ${win(x)[1] + 1}시 전까지예요.` : '바람·물결이 모두 좋은 시간은 없어요.';
  const fits = (x, m, d) => x.s != null && x.day === d && x.g !== '주의' && x.wind <= m.w && x.wave <= m.v;
  const pick = (R, m) => { const d = dayOf(R); return R.list.filter(x => fits(x, m, d)).sort((a, b) => b.s - a.s || a.wind - b.wind)[0] || null; };

  /** 물어본 글 → [무엇, 지역] (PC HomeBrain.Read와 같은 규칙) */
  function read(q, d) {
    const f = q.replace(/\s/g, ''), has = (...w) => w.some(x => f.includes(x)), t = new Date(), tm = new Date(t.getTime() + 864e5);
    const r = f.includes('고성') ? (f.includes('강원') ? '고성(강원)' : '고성') : (REGIONS.map(x => x.name).sort((a, b) => b.length - a.length).find(n => f.includes(n.replace(/\s/g, ''))) || (f.includes('제주') ? '제주시' : f.includes('흑산') ? '신안 흑산' : null));
    if (has('모레', '글피', '주말', '다음주', '이번주', '다음달', '어제') || (d && ((has('오늘') && d !== iso(t)) || (has('내일') && d !== iso(tm)) || [...DOW].some((w, i) => f.includes(w + '요일') && i !== new Date(d + 'T12:00:00').getDay())))) return ['day', r];
    if (has('특보', '위험')) return ['warn', r];
    if (has('몇시', '시간', '언제')) return ['when', r];
    if (!r && has('어디', '추천', '갈만한')) return ['where', null];
    return [r || has('왜', '점수', '지수', '바람', '물결', '파도', '파고', '어때', '비와', '비오') ? 'why' : 'none', r];
  }
  function answer(R, k, name, m) {
    const d = R && dayOf(R), x = R && name ? R.list.find(o => o.r.name === name) || null : null, say = (h, t, about) => ({ h, t, x: about || null });
    if (!R) return say('바다를 살펴보는 중이에요', '예보를 받으면 바로 답해 드릴게요.');
    if (!d) return say('지금은 계산할 수 없어요', '바람이나 물결 예보를 받지 못했어요. 인터넷을 확인하고, 기상청 해상예보를 봐 주세요.');
    if (k === 'none') return say('아직 답할 줄 모르는 질문이에요', '지역 이름이나 바람, 시간을 넣어 물어봐 주세요.', x);
    if (k === 'day') return say('다른 날은 아직 답할 수 없어요', `이 칸은 ${dayText(d)} 04~16시만 계산해요.`, x);
    if (k === 'warn') return say('특보는 이 앱이 알 수 없어요', '휴대폰 앱은 특보를 받지 못해요. 아래 노란 칸을 눌러 기상청에서 확인해 주세요.', x);
    if (k === 'where') { const b = pick(R, m); if (!b) return say(`${dayWord(d)}은 쉬는 게 좋아요`, `내 기준에 맞는 곳이 감시하는 ${R.list.length}곳에 없어요.`);
      const same = R.list.filter(o => fits(o, m, d) && o.s === b.s).length - 1; return say(`숫자로는 ${iga(b.r.name)} 가장 좋아요`, `감시하는 ${R.list.length}곳의 바람·물결·비만 견준 결과예요.${same ? ` 점수가 같은 곳이 ${same}곳 더 있어요.` : ''} ${timeSay(b)}`, b); }
    if (!x) return name ? say(`${eun(name)} 감시하고 있지 않아요`, '「더보기 → 감시 지역」에서 켜면 계산해 드려요.') : say('어느 지역인지 알려 주세요', '예: 부산은 어때?');
    const n = x.r.name; if (x.s == null || x.day < iso(new Date())) return say(`${eun(n)} 점수를 매기지 못했어요`, '예보를 다 받지 못했어요. 기상청 해상예보를 확인하세요.', x.day && x.day >= iso(new Date()) ? x : null);
    const nums = `바람 ${x.wind.toFixed(1)}m/s, 물결 ${x.wave.toFixed(1)}m`;
    if (k === 'when') return win(x) ? say(`${win(x)[0]}시부터 잔잔해요`, `${n}에서 ${timeSay(x)} 물때는 넣지 않았어요.`, x) : say(`${eun(n)} 좋은 시간이 없어요`, (x.why || '바람과 물결이 모두 좋은 때가 없음') + '.', x);
    if (x.g === '주의') return say(`${eun(n)} 나가지 않는 게 좋아요`, `${nums}로 거칠어요.`, x);
    return fits(x, m, x.day) ? say(`${eun(n)} 내 기준 안이에요`, `${nums}예요. ${timeSay(x)}`, x) : say(`${eun(n)} 내 기준보다 거칠어요`, `점수는 ${x.s}점이지만 ${nums}로 내가 정한 기준을 넘어요.`, x);
  }
  function steps(x, m) {
    const mi = v => v > .049 ? `−${Math.round(v * 10) / 10}` : '0', pw = Math.max(0, x.wind - 3) * 6, L = [];
    L.push(['바람을 봤어요', mi(pw), `가장 셀 때 ${x.wind.toFixed(1)}m/s. ${pw > 0 ? '3m/s를 넘는 만큼 뺐어요.' : '3m/s를 넘지 않아 빼지 않았어요.'}`, x.wind > 7]);
    if (x.wave == null) L.push(['물결을 봤어요', '모름', '물결 예보를 받지 못했어요.', 1]);
    else { const pv = Math.max(0, x.wave - .5) * 25; L.push(['물결을 봤어요', mi(pv), `가장 높을 때 ${+x.wave.toFixed(2)}m. ${pv > 0 ? '0.5m를 넘는 만큼 뺐어요.' : '0.5m를 넘지 않아 빼지 않았어요.'}`, x.wave >= 1.5]); }
    if (x.rain >= 0) L.push(['비를 봤어요', x.rain >= 3 ? '−10' : '−5', `한 시간에 ${+x.rain.toFixed(1)}mm까지 오는 비가 있어요.`, x.rain >= 3]);
    L.push(['특보는 확인하지 못했어요', '모름', '이 점수에는 특보가 들어 있지 않아요.', 1]);
    L.push(x.s == null ? ['점수를 정했어요', '안 매김', '모르는 값이 있어 점수를 매기지 않았어요.', 1] : ['점수를 정했어요', x.s + '점', '100점에서 뺀 값을 반올림했어요.', x.g === '주의']);
    const ok = fits(x, m, x.day); L.push(['내 기준과 맞춰 봤어요', ok ? '맞음' : '안 맞음', `바람 ${m.w}m/s, 물결 ${m.v}m까지 괜찮다고 정했어요.`, !ok]);
    return L;
  }

  const clampN = (v, a, b, d) => typeof v === 'number' && v >= a && v <= b ? v : d, sv = ls.get('m.limits', null) || {};
  let R = null, S = { k: 'where', r: null, q: '', w: clampN(sv.w, 2, 9, 5), v: clampN(sv.v, .3, 2, 1) }, held = null;
  const undo = [];
  box.className = 'bt';
  box.innerHTML = `<section class="ans"><div aria-live="polite"><p class="q" id="btQ"></p><h2 id="btH"></h2><p id="btM"></p></div><div class="n" id="btN"></div><a class="sp" href="${KMA}" target="_blank" rel="noopener"><b>특보는 들어 있지 않아요.</b> 나가기 전에 꼭 확인하세요. <u>기상청 특보 보기</u></a><div class="small" id="btT" style="margin-top:8px;color:#C9E6E1"></div></section>
    <section class="tm"><h3 id="btTh"></h3><div class="hr" id="btHr"></div><div class="ax"><span>04시</span><span>10시</span><span>16시</span></div></section>
    <section class="ask"><h3>물어보기</h3><div class="ch"><button data-k="where" id="btW"></button><button data-k="why">왜 이 점수야?</button><button data-k="when">몇 시에 나가면 좋아?</button><button data-list>지역별 점수 보기</button></div>
      <form><input id="btA" aria-label="바다에 대해 물어보기" placeholder="예: 부산은 어때?" maxlength="80" autocomplete="off" enterkeyhint="send"><button>묻기</button></form></section>
    <details id="btD"><summary id="btDs"></summary><ol id="btS"></ol></details>
    <section class="half"><h3>내 기준</h3><label>바람은 여기까지<output id="btWo"></output><input type="range" id="btWr" min="2" max="9" step=".5"></label><label>물결은 여기까지<output id="btVo"></output><input type="range" id="btVr" min=".3" max="2" step=".1"></label><p id="btF" style="font-size:14px"></p><button id="btU">되돌리기</button></section>
    <section class="half unk"><h3>내가 모르는 것</h3><ul id="btK"></ul></section>`;
  const E = id => document.getElementById(id);
  const whereQ = () => { const d = R && dayOf(R); return `${d ? dayWord(d) + ' ' : ''}어디로 나가면 좋아?`; };
  const about = () => S.k === 'where' ? (R && (pick(R, S) || {}).r || {}).name || null : S.r;
  function draw(think) {
    const a = answer(R, S.k, S.r, S), x = a.x, d = R && dayOf(R), w = win(x), none = R && d && S.k === 'where' && !x;
    E('btQ').textContent = S.k === 'where' ? whereQ() : S.q; E('btW').textContent = whereQ(); E('btH').textContent = a.h; E('btM').textContent = a.t;
    E('btN').innerHTML = x ? `<strong>${x.s ?? '모름'}</strong><span>${esc(x.r.name)} · ${x.g}<small>${x.day ? dayText(x.day) + ' 04~16시' : ''}</small></span>` : none ? '<strong>0곳</strong><span>내 기준에 맞는 바다</span>' : '';
    E('btT').textContent = R ? `${new Date(R.at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}에 받은 예보${R.offline ? ' · 지금은 인터넷이 안 돼요' : ''} · Open-Meteo` : '';
    E('btTh').textContent = !x ? '좋은 시간' : w ? `${x.r.name}의 좋은 시간 ${w[0]}~${w[1] + 1}시` : x.s == null ? `${x.r.name}의 좋은 시간을 몰라요` : `${x.r.name}에는 좋은 시간이 없어요`;
    E('btHr').innerHTML = Array.from({ length: 13 }, (_, i) => `<i${w && i + 4 >= w[0] && i + 4 <= w[1] ? ' class="on"' : ''}></i>`).join('');
    const L = x ? steps(x, S) : []; E('btD').hidden = !x; E('btDs').textContent = x ? `${x.r.name}, 이렇게 생각했어요` : '';
    E('btS').innerHTML = L.map((s, i) => `<li class="s${s[3] ? ' bad' : ''}${think ? ' go' : ''}" style="animation-delay:${i * .25}s"><i>${i + 1}</i><b>${s[0]}</b><em>${s[1]}</em><small>${esc(s[2])}</small></li>`).join('');
    E('btWr').value = S.w; E('btVr').value = S.v; E('btWo').textContent = S.w.toFixed(1) + ' m/s'; E('btVo').textContent = S.v.toFixed(1) + ' m';
    E('btF').textContent = d ? `맞는 곳 ${R.list.filter(o => fits(o, S, d)).length}곳` : ''; E('btU').disabled = !undo.length;
    const un = R ? R.list.filter(o => o.s == null).map(o => o.r.name) : [];
    E('btK').innerHTML = `<li>기상특보 — <a href="${KMA}" target="_blank" rel="noopener">기상청</a></li>${un.length ? `<li>점수를 못 매긴 ${un.length}곳: ${esc(un.slice(0, 4).join(', '))}${un.length > 4 ? ' 등' : ''}</li>` : ''}<li>먼바다의 실제 물결</li><li>배가 뜨는지 — 선장님께 확인</li>`;
  }
  const save = () => ls.set('m.limits', { w: S.w, v: S.v });
  const set = n => { undo.push(S); S = { ...S, ...n }; draw(true); };
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) { set({ k: b.dataset.k, r: about(), q: b.textContent }); if (b.dataset.k === 'why') E('btD').open = true; }
    else if (b.dataset.list !== undefined) E2('regions').closest('section').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    else if (b.id === 'btU' && undo.length) { S = undo.pop(); save(); draw(); }
  });
  const E2 = id => document.getElementById(id);
  box.querySelector('form').onsubmit = e => { e.preventDefault(); const q = E('btA').value.trim(); if (!q) return; const [k, r] = read(q, R && dayOf(R)); E('btA').value = ''; E('btA').blur(); set({ k, r: r || about(), q }); };
  for (const [id, k] of [['btWr', 'w'], ['btVr', 'v']]) {
    E(id).oninput = () => { held = held || S; S = { ...S, [k]: +E(id).value }; draw(); };
    E(id).onchange = () => { if (held && (held.w !== S.w || held.v !== S.v)) undo.push(held); held = null; save(); draw(); };
  }
  draw();
  return { show(r) { R = r; draw(); }, _t: { answer, steps, read, pick, fits } };
})();
if (window.Bento && results) Bento.show(results);   // app.js가 먼저 그린 저장본
