/* 📍 내 위치 · 📷 사진 보내기(사용자 요청 2026-12-30) — 휴대폰 앱 전용
 *  - 위치와 사진은 서버로 보내지 않음. 휴대폰의 공유 창·문자 앱을 열고, 받는 사람 고르기와 「보내기」는 사용자가 직접 함(무료).
 *  - 사진은 화면에서 다시 그려 원본 속 숨은 정보(촬영 위치·기기 이름)를 빼고, 적을 글(시각·위치·한 줄)은 사용자가 켜고 끔.
 *  - 문자 링크에는 사진을 붙일 수 없어 사진은 공유 창으로만 보냄. 설치 앱(APK)은 SunsangSave 통로로 공유 창을 엶. */
(function () {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const p2 = n => String(n).padStart(2, '0'), when = t => { const d = new Date(t); return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const dms = v => { let s = Math.round(Math.abs(v) * 36000) / 10; const d = Math.floor(s / 3600); s -= d * 3600; const m = Math.floor(s / 60); return `${d}도 ${m}분 ${(s - m * 60).toFixed(1)}초`; };
  const mapUrl = p => `https://map.kakao.com/link/map/${encodeURIComponent('내 위치')},${p.lat.toFixed(6)},${p.lon.toFixed(6)}`;
  const inApp = () => !!(window.SunsangSave && window.SunsangSave.postMessage), iOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const PKEY = 'send.phone', S = { pos: null, note: '', img: null, blob: null, stampT: true, stampP: true, busy: 0 };
  let el = null;
  const $ = s => el.querySelector(s), say = (t, bad) => { const m = $('[data-msg]'); m.textContent = t; m.style.color = bad ? 'var(--warn)' : 'var(--ok)'; };

  function near(p) { try { const r = nearestRegion(p.lat, p.lon); return `${r.name} 시내에서 약 ${K.distance(p, r).km.toFixed(1)}km`; } catch (e) { return ''; } }
  function text() {
    const p = S.pos; if (!p) return '';
    return [S.note, `📍 내 위치 (${when(p.at)} 확인)`, `북위 ${dms(p.lat)}, 동경 ${dms(p.lon)}`, `${p.lat.toFixed(6)}, ${p.lon.toFixed(6)} (오차 약 ${Math.round(p.acc)}m)`, near(p), `지도: ${mapUrl(p)}`].filter(Boolean).join('\n');
  }
  async function copy(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
    const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok;
  }

  function locate() {
    if (!navigator.geolocation) { say('이 휴대폰 브라우저는 위치를 알려 주지 않아요.', 1); return; }
    $('[data-pos]').textContent = '위치 확인 중… (권한을 허용해 주세요)';
    navigator.geolocation.getCurrentPosition(p => { S.pos = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy || 0, at: p.timestamp || Date.now() }; drawPos(); drawPhoto(); },
      err => { drawPos(); say(err.code === 1 ? '위치 권한이 꺼져 있어요. 휴대폰 설정에서 이 앱(브라우저)의 위치를 허용해 주세요.' : '위치 신호를 받지 못했어요. 하늘이 트인 곳에서 다시 눌러 주세요.', 1); },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  }
  function drawPos() {
    const p = S.pos, old = p ? Math.floor((Date.now() - p.at) / 60000) : 0;
    $('[data-pos]').innerHTML = !p ? '먼저 「내 위치 확인」을 눌러 주세요.' : `<b>북위 ${dms(p.lat)}<br>동경 ${dms(p.lon)}</b><br>${esc(near(p))} · 오차 약 ${Math.round(p.acc)}m · ${esc(when(p.at))} 확인`
      + (p.acc > 100 ? '<br><span style="color:var(--warn)">⚠ 오차가 커요. 하늘이 트인 곳에서 다시 확인하세요.</span>' : '') + (old >= 5 ? `<br><span style="color:var(--warn)">⚠ ${old}분 전 위치예요. 움직였다면 다시 확인하세요.</span>` : '')
      + `<br><a href="${esc(mapUrl(p))}" target="_blank" rel="noopener" style="color:var(--sea)">지도에서 맞는지 보기 ↗</a>`;
    $('[data-locate]').textContent = p ? '🔄 다시 확인' : '📍 내 위치 확인';
    el.querySelectorAll('[data-needpos]').forEach(b => { b.disabled = !p; b.style.opacity = p ? 1 : .45; });
  }
  // 🖥 PC 「보내기」 QR(#pc=): 글만 받음 — 길이 제한, 카카오맵 말고 다른 주소는 지움(남이 만든 QR일 수 있음)
  function fromPc(hash) {
    let t = ''; try { t = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(hash.slice(4).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))); } catch (e) { return ''; }
    return t.replace(/[^\S\n]+/g, ' ').replace(/[\u0000-\u0009\u000b-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').split(/(https:\/\/map\.kakao\.com\/link\/map\/[\d.,-]+(?=\s|$))/).map((s, i) => i % 2 ? s : s.replace(/\S*(?::\/\/|www\.|[\w-]\.[a-z]{2,})\S*/gi, '(주소 지움)')).join('').trim().slice(0, 700);
  }
  function drawPc() {
    const c = $('[data-pc]'); c.hidden = !S.pc; if (!S.pc) return; $('[data-pctext]').textContent = S.pc;
  }
  async function shareText(t) {
    if (!t) return;
    if (navigator.share) { try { await navigator.share({ text: t }); say('공유 창을 열었어요. 카카오톡에서 받는 사람을 고르고 보내기를 눌러야 전달돼요.'); return; } catch (e) { if (e && e.name === 'AbortError') { say('보내기를 그만뒀어요.', 1); return; } } }
    await copy(t) ? say('글을 복사했어요. 카카오톡 대화방에 붙여 넣고 보내 주세요.') : prompt('아래 글을 복사해서 보내 주세요', t);
  }
  function sms(t) {
    if (!t) return;
    const n = $('[data-phone]').value.replace(/[^\d+]/g, ''); try { n ? localStorage.setItem(PKEY, n) : localStorage.removeItem(PKEY); } catch (e) {}
    location.href = `sms:${n}${iOS() ? '&' : '?'}body=${encodeURIComponent(t)}`;
    say('문자 앱을 열었어요. 내용을 보고 보내기를 눌러야 전달돼요.');
  }

  function pick(file, shot) {
    if (!file) return; const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { URL.revokeObjectURL(u); S.img = im; S.shot = shot; S.at = Date.now(); $('[data-photo]').hidden = false; if (!S.pos && S.stampP) locate(); drawPhoto(); };
    im.onerror = () => { URL.revokeObjectURL(u); say('이 사진 파일은 열 수 없어요. 다른 사진을 골라 주세요.', 1); };
    im.src = u;
  }
  function drawPhoto() {
    if (!S.img) return; const im = S.img, k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = $('canvas'), g = c.getContext('2d'), my = ++S.busy;
    c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); g.drawImage(im, 0, 0, c.width, c.height);
    const fs = Math.max(16, Math.round(c.width / 30)), L = []; g.font = `700 ${fs}px 'Noto Sans KR', sans-serif`;
    const wrap = s => { let l = ''; for (const ch of s) { if (g.measureText(l + ch).width > c.width - fs * 1.4) { L.push(l); l = ch; } else l += ch; } if (l) L.push(l); };
    if (S.note) wrap(S.note); if (S.stampT) wrap(`${when(S.at)} ${S.shot ? '찍음' : '보냄'}`); if (S.stampP && S.pos) wrap(`위치 ${S.pos.lat.toFixed(5)}, ${S.pos.lon.toFixed(5)} (${when(S.pos.at).split(' ')[1]} 확인)`);
    if (L.length) { const h = L.length * fs * 1.4 + fs * .8; g.fillStyle = 'rgba(8,20,26,.72)'; g.fillRect(0, c.height - h, c.width, h); g.fillStyle = '#fff'; g.textBaseline = 'top'; L.forEach((t, i) => g.fillText(t, fs * .7, c.height - h + fs * .5 + i * fs * 1.4)); }
    S.blob = null; ready(); c.toBlob(b => { if (my === S.busy) { S.blob = b; ready(); } }, 'image/jpeg', .86);
  }
  const ready = () => el.querySelectorAll('[data-needimg]').forEach(b => { b.disabled = !S.blob; b.style.opacity = S.blob ? 1 : .45; });
  const fname = () => { const d = new Date(S.at); return `낚시사진-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}.jpg`; };
  function appShare() {
    const r = new FileReader(); r.onload = () => { window.SunsangSave.postMessage(JSON.stringify({ name: fname(), mime: 'image/jpeg', b64: String(r.result).split(',')[1] })); say('공유 창을 열었어요. 카카오톡이나 문자를 고르고 받는 사람에게 보내 주세요.'); }; r.readAsDataURL(S.blob);
  }
  function save() { const a = document.createElement('a'), u = URL.createObjectURL(S.blob); a.href = u; a.download = fname(); a.click(); setTimeout(() => URL.revokeObjectURL(u), 20000); say('사진을 저장했어요. 카카오톡이나 문자에서 저장한 사진을 골라 보내 주세요.'); }
  async function sharePhoto() {
    if (!S.blob) return; if (inApp()) { appShare(); return; }
    const f = new File([S.blob], fname(), { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f] }); say('공유 창을 열었어요. 카카오톡이나 문자를 고르고 보내기를 눌러야 전달돼요.'); return; } catch (e) { if (e && e.name === 'AbortError') { say('보내기를 그만뒀어요.', 1); return; } }
    }
    save();
  }

  function open(root, hash) {
    if (hash) { S.pc = fromPc(hash); if (!S.pc) setTimeout(() => say('QR 글을 읽지 못했어요. PC에서 QR을 다시 비춰 주세요.', 1)); }
    if (el) { drawPos(); drawPc(); return; } el = root;
    let phone = ''; try { phone = localStorage.getItem(PKEY) || ''; } catch (e) {}
    el.innerHTML = `
      <section class="card" data-pc hidden><h2>🖥 PC에서 받은 바다 소식 <small>카카오톡 · 문자</small></h2>
        <div data-pctext style="white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6"></div>
        <button class="btn primary" data-pck>💬 카톡으로 보내기</button><button class="btn primary" data-pcs>✉ 문자로 보내기</button><button class="btn" data-pcc>📋 글 복사</button>
        <div class="small muted">PC 프로그램의 QR에서 온 글이에요. 내용이 맞는지 보고 보내세요.</div></section>
      <section class="card"><h2>📍 내 위치 보내기 <small>카카오톡 · 문자</small></h2>
        <div data-pos class="small" role="status"></div>
        <button class="btn" data-locate></button>
        <div class="form"><label class="wide">함께 보낼 말(안 적어도 돼요)<input data-note maxlength="60" placeholder="예: 지금 낚시하는 자리예요"></label>
          <label class="wide">문자 받을 번호(안 적으면 문자 앱에서 고르기)<input data-phone type="tel" inputmode="tel" maxlength="20" autocomplete="off" value="${esc(phone)}" placeholder="이 휴대폰에만 저장돼요"></label></div>
        <button class="btn primary" data-needpos data-kakao>💬 카톡으로 보내기</button>
        <button class="btn primary" data-needpos data-sms>✉ 문자로 보내기</button>
        <button class="btn" data-needpos data-copy>📋 위치 글 복사</button>
        <div class="small muted">급할 때는 글보다 <a href="tel:119" style="color:var(--warn)">119 전화</a>가 빨라요. 위의 북위·동경을 읽어 주세요.</div></section>
      <section class="card"><h2>📷 사진 찍어서 보내기 <small>카카오톡 · 문자</small></h2>
        <div class="chips"><label class="chip" style="flex:1;text-align:center">📷 사진 찍기<input type="file" accept="image/*" capture="environment" data-file hidden></label><label class="chip" style="flex:1;text-align:center">🖼 사진 고르기<input type="file" accept="image/*" data-file hidden></label></div>
        ${inApp() ? '<div class="small muted">설치 앱에서는 두 단추 모두 사진 고르기가 열려요. 휴대폰 카메라로 먼저 찍은 뒤 골라 주세요.</div>' : ''}
        <div data-photo hidden style="display:grid;gap:10px"><canvas style="width:100%;height:auto;border-radius:10px;background:var(--chart)" aria-label="보낼 사진 미리보기"></canvas>
          <label class="small" style="display:flex;gap:8px;align-items:center;min-height:36px"><input type="checkbox" data-st checked> 사진에 시각 적기</label>
          <label class="small" style="display:flex;gap:8px;align-items:center;min-height:36px"><input type="checkbox" data-sp checked> 사진에 내 위치 적기 (낚시 자리를 알리기 싫으면 끄세요)</label>
          <button class="btn primary" data-needimg data-pshare>📤 카톡·문자로 사진 보내기</button><button class="btn" data-needimg data-psave>⬇ 사진 저장</button></div>
        <div class="small muted">사진에 숨어 있는 촬영 위치·기기 정보는 빼고 보내요. 다른 사람 얼굴이나 차 번호가 나왔는지 확인하세요.</div></section>
      <div class="small" data-msg role="status" aria-live="polite" style="min-height:20px"></div>
      <div class="small muted">위치와 사진은 이 앱의 서버로 보내지 않아요. 받는 사람을 고르고 보내기를 누를 때만 전달돼요. 문자 요금은 쓰시는 통신 요금제를 따라요.</div>`;
    $('[data-locate]').onclick = () => { say(''); locate(); }; $('[data-kakao]').onclick = () => shareText(text()); $('[data-sms]').onclick = () => sms(text());
    $('[data-pck]').onclick = () => shareText(S.pc); $('[data-pcs]').onclick = () => sms(S.pc); $('[data-pcc]').onclick = async () => { await copy(S.pc) ? say('글을 복사했어요.') : prompt('아래 글을 복사하세요', S.pc); };
    $('[data-copy]').onclick = async () => { await copy(text()) ? say('위치 글을 복사했어요.') : prompt('아래 글을 복사하세요', text()); };
    $('[data-note]').oninput = e => { S.note = e.target.value.trim(); drawPhoto(); };
    el.querySelectorAll('[data-file]').forEach(i => i.onchange = () => { pick(i.files[0], i.hasAttribute('capture') && !inApp()); i.value = ''; });
    $('[data-st]').onchange = e => { S.stampT = e.target.checked; drawPhoto(); }; $('[data-sp]').onchange = e => { S.stampP = e.target.checked; if (S.stampP && !S.pos) locate(); drawPhoto(); };
    $('[data-pshare]').onclick = sharePhoto; $('[data-psave]').onclick = () => inApp() ? appShare() : save();
    drawPos(); drawPc(); ready(); setInterval(() => { if (S.pos && !el.closest('[hidden]')) drawPos(); }, 60000);
  }
  window.SendHere = { open, text, fromPc, state: S };
})();
