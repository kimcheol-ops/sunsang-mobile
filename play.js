/* 🎶 놀이터 — 허락 2026-12-17 사용자 「저작권과 비용이 없는걸로 그리고 공유한 사람끼리만 보게 만들것 낚시 앱 안에 놀이터 적용」
 *  ① 🎤 나만의 노래: 말·글로 주제 → 앱이 정해진 틀로 가사(유료 AI 없음, 고쳐 쓰기 가능) → 앱이 멜로디·반주를 직접 만듦(WebAudio) → 따라 부르며 녹음(녹음은 이 기기에만)
 *  ② 🎵 흥얼거리기: 마이크로 음 높이를 읽어 내 멜로디로(기기 안에서만 계산) → 노래에 쓰기
 *  ③ 📚 책 한 장: 제목·지은이·내 한 줄·별점·추천 대상(본문·표지 복사 안 함, 도서관 검색 링크만)
 *  ④ 🎬 추천 보드: 이야기·애니메이션·웹툰·유튜브 — 제목·내 한 줄·공식 링크만(그림·썸네일 복사 안 함), 하트·숨기기·신고
 *  공유: 조황 수첩(store.shared)에서만 — 수첩을 공유받은 사람끼리. PC·휴대폰 앱은 이 기기에만 + 「공유 코드」로 수첩에 옮기기.
 *  하지 않는 것: 원곡 가사·반주 넣기, 노래 제목 알아내기(유료), 원곡 녹음 공유, 결제.
 *  PlayApp.mount(el, { store?, yt? })  store = { label, shared, load(): {me, docs:[{id, nick, songs, books, recs, hearts, reports}]}, save(doc) }
 */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  // 연락처·계좌처럼 보이는 숫자, 이메일은 가림(함께 낚시와 같은 규칙)
  const mask = s => String(s).replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '(이메일 가림)').replace(/(\d[\d\s-]{7,}\d)/g, '(번호 가림)');
  const safeUrl = u => { u = String(u || '').trim(); try { const x = new URL(u); return x.protocol === 'https:' && u.length <= 300 ? x.href : ''; } catch (e) { return ''; } };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const KINDS = ['이야기', '애니메이션', '웹툰', '유튜브'];
  const MOODS = { '신나게': { root: 60, scale: [0, 2, 4, 7, 9], bpm: 120, prog: [0, 7, 9, 5], beat: true }, '잔잔하게': { root: 57, scale: [0, 3, 5, 7, 10], bpm: 78, prog: [0, 5, 3, 7], beat: false }, '씩씩하게': { root: 55, scale: [0, 2, 4, 7, 9], bpm: 104, prog: [0, 5, 7, 0], beat: true } };

  /* ── 모양 확인(공유 문서는 남이 쓴 것이라 화면에 넣기 전에 늘 다시 확인) ── */
  function cleanSong(s) { if (!s || typeof s !== 'object') return null;
    const lyrics = (Array.isArray(s.lyrics) ? s.lyrics : []).slice(0, 12).map(l => mask(clip(l, 40))).filter(Boolean);
    const notes = (Array.isArray(s.notes) ? s.notes : []).slice(0, 128).filter(n => Array.isArray(n) && n.length === 2).map(([m, d]) => [Math.max(36, Math.min(84, Math.round(+m || 60))), Math.max(.25, Math.min(4, +d || 1))]);
    if (!lyrics.length) return null;
    return { id: clip(s.id, 20) || uid(), title: mask(clip(s.title, 30)) || '이름 없는 노래', topic: mask(clip(s.topic, 40)), mood: MOODS[s.mood] ? s.mood : '신나게', seed: Math.abs(Math.round(+s.seed || 1)) % 1e9, lyrics, notes: notes.length >= 4 ? notes : null, ai: s.ai === true && notes.length >= 4, boat: mask(clip(s.boat, 20)), at: clip(s.at, 10) || today() }; }
  function cleanBook(b) { if (!b || typeof b !== 'object' || !clip(b.title, 60)) return null;
    return { id: clip(b.id, 20) || uid(), title: mask(clip(b.title, 60)), author: mask(clip(b.author, 30)), line: mask(clip(b.line, 120)), stars: Math.max(1, Math.min(5, Math.round(+b.stars || 5))), forWho: mask(clip(b.forWho, 40)), at: clip(b.at, 10) || today() }; }
  function cleanRec(r) { if (!r || typeof r !== 'object' || !clip(r.title, 60)) return null;
    return { id: clip(r.id, 20) || uid(), kind: KINDS.includes(r.kind) ? r.kind : '이야기', title: mask(clip(r.title, 60)), line: mask(clip(r.line, 120)), url: safeUrl(r.url), at: clip(r.at, 10) || today() }; }
  function cleanDoc(d) { d = d && typeof d === 'object' ? d : {};
    const map = o => { const out = {}; if (o && typeof o === 'object') Object.keys(o).slice(0, 500).forEach(k => { if (/^[\w:.-]{3,60}$/.test(k) && o[k] === true) out[k] = true; }); return out; };
    return { nick: mask(clip(d.nick, 12)), songs: (Array.isArray(d.songs) ? d.songs : []).map(cleanSong).filter(Boolean).slice(-30), books: (Array.isArray(d.books) ? d.books : []).map(cleanBook).filter(Boolean).slice(-60),
      recs: (Array.isArray(d.recs) ? d.recs : []).map(cleanRec).filter(Boolean).slice(-60), hearts: map(d.hearts), hide: map(d.hide), reports: map(d.reports), updated: clip(d.updated, 30) }; }

  /* 이 기기 저장(PC·휴대폰 앱) */
  function localStore() {
    const KEY = 'play.v1';
    return { label: '이 기기에만 저장돼요 — 함께 보려면 「공유 코드」로 조황 수첩에 옮기세요', shared: false,
      async load() { let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {} return { me: 'me', docs: [Object.assign(cleanDoc(d), { id: 'me' })] }; },
      async save(doc) { localStorage.setItem(KEY, JSON.stringify(doc)); } };
  }

  /* ── 가사 만들기(정해진 틀 + 주제 낱말, 같은 주제면 같은 가사 — 직접 고쳐 쓸 수 있음) ── */
  function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
  function hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  const BANK = {
    place: ['새벽 바다', '작은 항구', '파란 물결', '등대 아래', '수평선 끝', '갯바위 위', '별빛 바다'],
    thing: ['갈매기', '하얀 파도', '작은 배', '반짝 윤슬', '바닷바람', '고운 모래', '아침 햇살'],
    feel: { '신나게': ['두근두근', '신이 나서', '힘차게', '웃음 가득'], '잔잔하게': ['살며시', '천천히', '고요하게', '포근하게'], '씩씩하게': ['씩씩하게', '용기 내어', '한 걸음씩', '힘을 모아'] },
    end: ['노래해', '달려가', '손 흔들어', '꿈을 꿔', '함께 가', '빛이 나'],
  };
  function words(topic) { return String(topic || '').split(/[\s,.!?·]+/).map(w => w.replace(/[^가-힣a-zA-Z0-9]/g, '')).filter(w => w.length >= 2).slice(0, 6); }
  function makeLyrics(topic, mood, seed) {
    const r = rng(seed), pick = a => a[Math.floor(r() * a.length)], W = words(topic), w = i => W.length ? W[i % W.length] : pick(BANK.thing);
    const F = BANK.feel[mood] || BANK.feel['신나게'];
    return [
      `${pick(BANK.place)}에 ${w(0)} 찾아`, `${pick(F)} 떠나는 길`, `${pick(BANK.thing)}도 따라와`, `${w(1)} 따라 ${pick(BANK.end)}`,
      `오늘은 ${w(2)} 날`, `${pick(BANK.thing)} 위로 ${pick(BANK.end)}`, `라라라 ${w(0)}`, `우리 바다 ${pick(BANK.end)}`];
  }
  const syl = line => [...String(line).replace(/[^가-힣a-zA-Z0-9]/g, '')].slice(0, 12);

  /* 🐟 어종별 기본 가사(허락 2026-12-17 사용자 「잡은 어종별로 노래를 가사를 기본 만들어주세요」) — [철, 낚시법, 생김새, 먹는 법]
   *  {배}는 선상배 이름으로 바뀜(비우면 「우리 배」). 낚시법은 상표 없이 일반 이름만. */
  const SPECIES = {
    '우럭': ['겨울', '카드채비', '바위틈 숨은', '매운탕 끓여'], '광어': ['봄 가을', '다운샷', '납작 엎드린', '회 한 접시'], '참돔': ['봄 가을', '타이라바', '빨간 옷 입은', '구이 한 점'],
    '쭈꾸미': ['가을', '에기 하나', '먹물 쏘는', '샤브샤브'], '갑오징어': ['가을', '에기 둘', '뼈가 단단한', '숙회 한 접시'], '갈치': ['여름 밤', '집어등 아래', '은빛 칼 같은', '조림 한 냄비'],
    '방어': ['겨울', '메탈 지그', '힘이 센', '두툼한 회'], '감성돔': ['겨울', '찌 하나', '은빛 비늘', '귀한 손님'], '문어': ['여름', '문어 에기', '팔이 여덟', '데쳐 먹자'],
    '낙지': ['가을', '낙지 봉돌', '뻘 속 숨은', '연포탕'], '볼락': ['겨울 밤', '작은 루어', '눈이 큰', '노릇노릇 구이'], '농어': ['여름', '루어 던져', '바늘 터는', '맑은 탕'],
  };
  function speciesLyrics(sp, boat) {
    const [season, how, look, eat] = SPECIES[sp] || SPECIES['우럭'], b = boat || '우리 배';
    return [`${b} 타고 바다로`, `${season}엔 ${sp} 잡으러 가자`, `${how} 내려 톡톡톡`, `${look} ${sp}야`,
      `올라와라 ${sp}`, `${b} 선장님 웃음 가득`, `작은 건 바다로 돌려보내`, `${eat} 오늘은 ${sp} 날`];
  }
  /* 📚 노래 틀(바로 고를 수 있는 노래 여러 개) — {배}는 선상배 이름 */
  const PRESETS = {
    '첫 출조 노래': ['두근두근 첫 출조', '{배} 타는 날', '구명조끼 딸깍 잠그고', '새벽 바다로 출발', '선장님 말씀 잘 듣고', '봉돌 내려 기다려', '톡 하고 입질 오면', '나도 이제 낚시꾼'],
    '새벽 항구 노래': ['별이 아직 반짝일 때', '항구에 불이 켜지면', '{배} 엔진 소리', '부릉부릉 출발해', '수평선 위 붉은 해', '갈매기도 인사해', '오늘도 무사히', '돌아오자 우리 항구'],
    '구명조끼 노래': ['배에 타면 맨 먼저', '구명조끼 입어요', '끈은 모두 딸깍딸깍', '어깨 잡고 확인해', '{배} 위에선', '뛰지 말고 걸어요', '바다는 넓고 깊으니', '안전이 첫 번째'],
    '쓰레기 되가져가기 노래': ['낚싯줄 한 가닥', '바늘 하나 줍고', '미끼 봉지 챙겨서', '집으로 가져가요', '{배}도 깨끗', '바다도 반짝', '온 자리보다 깨끗하게', '우리 바다 지켜요'],
    '꽝쳐도 즐거워 노래': ['오늘은 꽝이래도', '바닷바람 시원해', '{배} 위에서', '라면 한 그릇 후루룩', '파도 소리 들으며', '웃음은 만선이야', '다음엔 꼭 잡을 거야', '그래도 즐거워'],
    '가족 낚시 노래': ['엄마 아빠 손잡고', '{배} 타러 가요', '동생은 갈매기 보고', '나는 낚싯대 들고', '하나 둘 셋 던져', '누가 먼저 잡을까', '사진 한 장 찰칵', '우리 가족 바다 여행'],
  };
  const presetLyrics = (name, boat) => (PRESETS[name] || PRESETS['첫 출조 노래']).map(l => l.replace(/\{배\}/g, boat || '우리 배'));

  /* 🤖 AI 멜로디 — Google Magenta(아파치 2.0, 무료, 브라우저 안에서 계산 — 모델만 처음 한 번 받고 내 정보는 보내지 않음) */
  const MM_URL = 'https://cdn.jsdelivr.net/npm/@magenta/music@1.23.1/dist/magentamusic.min.js', RNN_URL = 'https://storage.googleapis.com/magentadata/js/checkpoints/music_rnn/basic_rnn';
  let RNN = null, mmLoading = null;
  function loadMM() { if (window.mm) return Promise.resolve(window.mm);
    if (!mmLoading) mmLoading = new Promise((res, rej) => { const s = document.createElement('script'); s.src = MM_URL; s.async = true; s.onload = () => window.mm ? res(window.mm) : rej(new Error('AI 모델을 불러오지 못했어요'));
      s.onerror = () => { mmLoading = null; rej(new Error('AI 모델을 받지 못했어요(인터넷 연결을 확인하세요)')); }; document.head.appendChild(s); });
    return mmLoading; }
  async function aiMelody(song, temp) {
    const mm = await loadMM();
    if (!RNN) { const r = new mm.MusicRNN(RNN_URL); await r.initialize(); RNN = r; }
    const tune = makeTune(Object.assign({}, song, { notes: null })), mel = tune.seq.filter(n => n.chord == null).slice(0, 6), toSteps = sec => Math.max(1, Math.round(sec / tune.beat * 4));
    let st = 0; const seedNotes = mel.map(n => { const a = st; st += toSteps(n.dur); return { pitch: Math.max(48, Math.min(83, n.midi)), quantizedStartStep: a, quantizedEndStep: st }; });
    const seed = { notes: seedNotes, quantizationInfo: { stepsPerQuarter: 4 }, totalQuantizedSteps: st };
    const need = song.lyrics.reduce((s, l) => s + Math.max(1, syl(l).length), 0), steps = Math.min(256, need * 2 + 8);
    const out = await RNN.continueSequence(seed, steps, temp || 1.1);
    const gen = (out.notes || []).slice().sort((a, b) => a.quantizedStartStep - b.quantizedStartStep).map(n => [n.pitch, Math.max(.25, Math.min(2, (n.quantizedEndStep - n.quantizedStartStep) / 4))]);
    const notes = seedNotes.map(n => [n.pitch, Math.max(.25, (n.quantizedEndStep - n.quantizedStartStep) / 4)]).concat(gen).slice(0, 128);
    if (notes.length < 4) throw new Error('AI가 멜로디를 만들지 못했어요. 다시 눌러 보세요.');
    return notes;
  }
  /* 🗣 기계 목소리로 부르기 — 기기에 들어 있는 음성 합성(무료). 글자마다 음 높이를 바꿔 따라 불러요(녹음 파일에는 들어가지 않음) */
  function singVoice(tune, p) {
    const ss = window.speechSynthesis; if (!ss || !window.SpeechSynthesisUtterance) return null;
    const ko = (ss.getVoices() || []).find(v => /^ko/i.test(v.lang)), timers = [];
    tune.seq.filter(n => n.chord == null).forEach(n => timers.push(setTimeout(() => {
      const u = new SpeechSynthesisUtterance(n.ch || '라'); u.lang = 'ko-KR'; if (ko) u.voice = ko; u.pitch = Math.max(.1, Math.min(2, .3 + (n.midi - 52) / 18)); u.rate = Math.min(2, Math.max(1, .45 / Math.max(.15, n.dur))); u.volume = 1;
      ss.cancel(); ss.speak(u); }, Math.max(0, (p.t0 - p.ctx.currentTime + n.t) * 1000))));
    return () => { timers.forEach(clearTimeout); try { ss.cancel(); } catch (e) {} };
  }

  /* ── 멜로디·반주(앱이 직접 만든 소리, 원곡 없음) ── */
  function makeTune(song) {
    const M = MOODS[song.mood] || MOODS['신나게'], r = rng(song.seed + 7), beat = 60 / M.bpm, seq = [];
    let t = 0, deg = 2, hum = song.notes, hi = 0;
    song.lyrics.forEach((line, li) => {
      const ss = syl(line).length ? syl(line) : ['라'], lineStart = t, chord = M.prog[li % M.prog.length];
      ss.forEach((ch, si) => {
        let midi, dur;
        if (hum) { const n = hum[hi++ % hum.length]; midi = n[0]; dur = Math.min(1.5, n[1]) * beat; }
        else { deg = Math.max(0, Math.min(9, deg + [-2, -1, -1, 0, 1, 1, 2][Math.floor(r() * 7)])); if (si === ss.length - 1) deg = li % 2 ? 0 : 2;
          midi = M.root + 12 + M.scale[deg % 5] + 12 * Math.floor(deg / 5) - 12; dur = (si === ss.length - 1 ? 2 : r() < .25 ? 1 : .5) * beat; }
        seq.push({ t, dur, midi, li, si, ch }); t += dur; });
      const len = Math.max(4 * beat, Math.ceil((t - lineStart) / (4 * beat)) * 4 * beat); t = lineStart + len;
      seq.push({ chord: M.root - 12 + chord, t: lineStart, dur: len, li });
    });
    return { seq, total: t, beat, M };
  }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let AC = null;
  const ac = () => { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); } if (AC.state === 'suspended') AC.resume(); return AC; };
  function playTune(tune, opt) {
    const c = ac(); if (!c) return null; opt = opt || {};
    const out = c.createGain(); out.gain.value = .5; out.connect(c.destination); if (opt.dest) out.connect(opt.dest);
    const t0 = c.currentTime + .15, nodes = [];
    const tone = (f, at, dur, type, vol) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .02); g.gain.setTargetAtTime(0, at + dur * .8, .06); o.connect(g); g.connect(out); o.start(at); o.stop(at + dur + .3); nodes.push(o); };
    tune.seq.forEach(n => { if (n.chord != null) [0, 4, 7].forEach(k => tone(hz(n.chord + k + (tune.M.scale[1] === 3 && k === 4 ? -1 : 0)), t0 + n.t, n.dur, 'sine', .05));
      else if (!opt.noMelody) tone(hz(n.midi), t0 + n.t, n.dur, 'triangle', .16); });
    if (tune.M.beat) for (let b = 0; b * tune.beat < tune.total; b++) { const at = t0 + b * tune.beat, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(b % 2 ? 300 : 120, at); o.frequency.exponentialRampToValueAtTime(40, at + .1);
      g.gain.setValueAtTime(b % 2 ? .08 : .25, at); g.gain.exponentialRampToValueAtTime(.001, at + .12); o.connect(g); g.connect(out); o.start(at); o.stop(at + .15); nodes.push(o); }
    return { t0, ctx: c, stop() { nodes.forEach(o => { try { o.stop(); } catch (e) {} }); try { out.disconnect(); } catch (e) {} } };
  }

  /* ── 흥얼거림 음 높이(자기상관) ── */
  function pitchOf(buf, rate) {
    let rms = 0; for (const v of buf) rms += v * v; rms = Math.sqrt(rms / buf.length); if (rms < .015) return null;
    let best = -1, bestC = 0; const min = Math.floor(rate / 900), max = Math.floor(rate / 80);
    for (let lag = min; lag <= max; lag++) { let s = 0; for (let i = 0; i + lag < buf.length; i++) s += buf[i] * buf[i + lag]; if (s > bestC) { bestC = s; best = lag; } }
    return best > 0 ? rate / best : null;
  }
  function notesFromPitches(ps, stepSec, beat) {   // [hz|null] → [[midi, 박]]
    const out = []; let cur = null, n = 0;
    const flush = () => { if (cur != null && n * stepSec >= .12) out.push([cur, Math.max(.25, Math.round(n * stepSec / beat * 4) / 4)]); };
    ps.forEach(p => { const m = p ? Math.round(69 + 12 * Math.log2(p / 440)) : null; if (m === cur) n++; else { flush(); cur = m; n = 1; } }); flush();
    return out.filter(x => x[0] >= 36 && x[0] <= 84).slice(0, 64);
  }

  /* 녹음은 이 기기 IndexedDB에만 */
  function recDb() { return new Promise((res, rej) => { const q = indexedDB.open('play-rec', 1); q.onupgradeneeded = () => q.result.createObjectStore('r'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
  async function recPut(id, blob) { const db = await recDb(); return new Promise((res, rej) => { const t = db.transaction('r', 'readwrite'); t.objectStore('r').put(blob, id); t.oncomplete = () => res(true); t.onerror = () => rej(t.error); }); }
  async function recGet(id) { const db = await recDb(); return new Promise(res => { const q = db.transaction('r').objectStore('r').get(id); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); }

  /* 공유 코드(앱 → 수첩) */
  const enc = o => 'PLAY1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  const dec = s => { s = String(s || '').trim(); if (!s.startsWith('PLAY1:') || s.length > 20000) throw new Error('놀이터 공유 코드가 아니에요'); return JSON.parse(decodeURIComponent(escape(atob(s.slice(6))))); };

  const CSS = `.pl{display:grid;gap:10px}.pl .tabs{display:flex;gap:6px;flex-wrap:wrap}.pl button{min-height:40px;border:0;border-radius:10px;padding:0 12px;font:700 14px inherit;cursor:pointer;background:#2A4650;color:#fff;touch-action:manipulation}
  .pl button.on,.pl button.pri{background:#E2572B}.pl button:disabled{opacity:.45}.pl .card{padding:12px;border-radius:12px;background:#1B2A38;line-height:1.55}.pl h3{margin:0 0 6px;font-size:16px}
  .pl input,.pl textarea,.pl select{width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:1px solid #2D5070;background:#0E1A26;color:#E6EAEE;font:14px inherit}.pl textarea{min-height:150px}
  .pl .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.pl .small{font-size:12.5px;opacity:.85}.pl .lyr{font-size:18px;line-height:1.9}.pl .lyr span.now{color:#FFD23A;text-shadow:0 0 6px #FFD23A88}
  .pl .item{padding:8px 10px;border-radius:10px;background:#122130;margin-top:6px}.pl a{color:#7FD3F0}.pl .roll{height:60px;background:#0E1A26;border-radius:8px;position:relative;overflow:hidden}.pl .roll i{position:absolute;height:5px;background:#5AD1F0;border-radius:3px}`;

  function mount(el, opt) {
    opt = opt || {}; const store = opt.store || localStore(), yt = opt.yt || window.YT_DATA;
    if (!document.getElementById('play-css')) { const s = document.createElement('style'); s.id = 'play-css'; s.textContent = CSS; document.head.appendChild(s); }
    const S = { tab: 'song', me: null, docs: [], mine: cleanDoc({}), draft: null, player: null, busy: false, msg: '', hum: null };
    let stopFns = [];
    const stopAll = () => { stopFns.forEach(f => { try { f(); } catch (e) {} }); stopFns = []; if (S.player) { S.player.stop(); S.player = null; } };
    async function load() { try { const r = await store.load(); S.me = r.me; S.docs = r.docs.map(d => Object.assign(cleanDoc(d), { id: d.id })); S.mine = S.docs.find(d => d.id === S.me) || Object.assign(cleanDoc({}), { id: S.me }); } catch (e) { S.msg = '기록을 불러오지 못했어요.'; } draw(); }
    async function save(note) { S.mine.updated = new Date().toISOString(); const d = Object.assign({}, S.mine); delete d.id;
      try { await store.save(d); S.msg = note || '저장했어요.'; } catch (e) { S.msg = '저장하지 못했어요(조황 수첩은 로그인·공유가 필요해요).'; } await load(); }
    const key = (owner, id) => `${owner}:${id}`.slice(0, 60);
    const heartN = k => S.docs.filter(d => d.hearts[k]).length, reportN = k => S.docs.filter(d => d.reports[k]).length;
    const visible = (owner, id) => { const k = key(owner, id); return !S.mine.hide[k] && reportN(k) < 3; };
    const allOf = what => S.docs.flatMap(d => d[what].map(x => ({ x, owner: d.id, nick: d.id === S.me ? '나' : (d.nick || '익명') }))).filter(o => o.owner === S.me || visible(o.owner, o.x.id));
    const social = o => { if (!store.shared) return ''; const k = key(o.owner, o.x.id);
      return `<span class="row" style="margin-top:4px"><button type="button" data-heart="${esc(k)}">${S.mine.hearts[k] ? '❤' : '🤍'} ${heartN(k)}</button>${o.owner !== S.me ? `<button type="button" data-hide="${esc(k)}">숨기기</button><button type="button" data-report="${esc(k)}">${S.mine.reports[k] ? '신고함' : '🚩 신고'}</button>` : ''}<span class="small">${esc(o.nick)}</span></span>`; };

    function draw() {
      const T = [['song', '🎤 나만의 노래'], ['hum', '🎵 흥얼거리기'], ['book', '📚 책 한 장'], ['rec', '🎬 추천 보드']];
      el.innerHTML = `<div class="pl"><div class="card"><h3>🎶 놀이터</h3><div class="small">노래·책·추천을 만들어 함께 봐요. <b>${esc(store.label)}</b><br>원곡 가사·반주, 책 본문·표지, 웹툰·영상 그림은 넣지 않아요(저작권). 돈 드는 서비스는 쓰지 않아요.</div>
        ${store.shared ? `<div class="row" style="margin-top:6px"><span class="small">내 별명</span><input data-nick maxlength="12" style="max-width:160px" value="${esc(S.mine.nick)}" placeholder="별명"><button type="button" data-savenick>저장</button></div>` : ''}</div>
        <div class="tabs">${T.map(([k, n]) => `<button type="button" data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
        ${S.msg ? `<div class="small" style="color:#FFD23A">${esc(S.msg)}</div>` : ''}
        <div data-body></div>
        <div class="card"><h3>🔗 공유 코드</h3><div class="small">${store.shared ? '휴대폰·PC 앱에서 복사한 코드를 붙여 넣으면 내 놀이터에 들어와요.' : '노래·책·추천 옆 「코드 복사」를 누른 뒤 조황 수첩 놀이터에 붙여 넣으면 공유한 사람끼리 볼 수 있어요.'}</div>
          <div class="row"><input data-code placeholder="PLAY1:…"><button type="button" data-import>넣기</button></div></div></div>`;
      const B = el.querySelector('[data-body]');
      ({ song: drawSong, hum: drawHum, book: drawBook, rec: drawRec })[S.tab](B);
      el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { stopAll(); S.tab = b.dataset.tab; S.msg = ''; draw(); });
      const sn = el.querySelector('[data-savenick]'); if (sn) sn.onclick = () => { S.mine.nick = mask(clip(el.querySelector('[data-nick]').value, 12)); save('별명을 저장했어요.'); };
      el.querySelector('[data-import]').onclick = () => { try { const o = dec(el.querySelector('[data-code]').value);
          const kind = o.k, x = kind === 'song' ? cleanSong(o.v) : kind === 'book' ? cleanBook(o.v) : kind === 'rec' ? cleanRec(o.v) : null; if (!x) throw new Error('모양이 달라요');
          x.id = uid(); S.mine[kind + 's'].push(x); save('공유 코드를 넣었어요.'); } catch (e) { S.msg = '넣지 못했어요: ' + e.message; draw(); } };
      el.querySelectorAll('[data-heart]').forEach(b => b.onclick = () => { const k = b.dataset.heart; if (S.mine.hearts[k]) delete S.mine.hearts[k]; else S.mine.hearts[k] = true; save('❤'); });
      el.querySelectorAll('[data-hide]').forEach(b => b.onclick = () => { S.mine.hide[b.dataset.hide] = true; save('내 화면에서 숨겼어요.'); });
      el.querySelectorAll('[data-report]').forEach(b => b.onclick = () => { if (confirm('이 글을 신고할까요? 3명이 신고하면 모두에게 숨겨져요.')) { S.mine.reports[b.dataset.report] = true; save('신고했어요.'); } });
      el.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => { const [kind, id] = b.dataset.copy.split('|'), x = S.mine[kind + 's'].find(v => v.id === id); if (!x) return;
        const code = enc({ k: kind, v: x }); let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch (e) {}
        S.msg = ok ? '공유 코드를 복사했어요. 조황 수첩 놀이터에 붙여 넣으세요.' : '복사가 안 돼요. 아래 칸의 코드를 길게 눌러 복사하세요.'; draw(); if (!ok) el.querySelector('[data-code]').value = code; });
      el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { const [kind, id] = b.dataset.del.split('|'); if (!confirm('지울까요?')) return; S.mine[kind + 's'] = S.mine[kind + 's'].filter(v => v.id !== id); save('지웠어요.'); });
    }

    /* ① 노래 */
    function drawSong(B) {
      const d = S.draft; const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const boats = [...new Set(S.mine.songs.map(s => s.boat).filter(Boolean))];
      B.innerHTML = `<div class="card"><h3>🎤 어떤 노래를 만들까요?</h3>
        <div style="display:grid;gap:6px"><select data-kind><option value="free">✍ 내 주제로 새로 만들기</option>
          <optgroup label="🐟 잡은 어종별 노래">${Object.keys(SPECIES).map(k => `<option value="sp:${k}">${k} 노래</option>`).join('')}</optgroup>
          <optgroup label="📚 바로 고르는 노래 틀">${Object.keys(PRESETS).map(k => `<option value="pre:${k}">${k}</option>`).join('')}</optgroup></select>
        <div class="row"><span class="small">🚤 선상배 이름</span><input data-boat maxlength="20" list="pl-boats" placeholder="예: 바다호 (비우면 「우리 배」)" value="${esc(S.boat || '')}" style="flex:1;min-width:160px"><datalist id="pl-boats">${boats.map(b => `<option value="${esc(b)}">`).join('')}</datalist></div></div>
        <div class="small" style="margin-top:4px">자유 주제는 아래에 말하거나 적어요. 어종·노래 틀은 고르기만 하면 기본 가사가 나오고, 배 이름이 가사에 들어가요.</div>
        <div class="row"><input data-topic maxlength="40" placeholder="예: 겨울 새벽 우럭 출조" value="${esc(d ? d.topic : '')}" style="flex:1;min-width:180px">${SR ? '<button type="button" data-voice>🎙 말로 넣기</button>' : ''}</div>
        ${SR ? '<div class="small">🎙 말로 넣기는 휴대폰 브라우저의 음성 인식을 써요 — 목소리가 브라우저 회사(크롬은 구글) 서버로 보내져 글자로 바뀌어요. 싫으면 글자로 적어 주세요.</div>' : ''}
        <div class="row" style="margin-top:6px">${Object.keys(MOODS).map(m => `<label class="small"><input type="radio" name="pl-mood" value="${m}" ${(d ? d.mood : '신나게') === m ? 'checked' : ''} style="width:auto"> ${m}</label>`).join(' ')}
          <button type="button" class="pri" data-make>✨ 가사·멜로디 만들기</button></div></div>
        ${d ? `<div class="card"><h3>📝 ${S.mine.songs.some(s => s.id === d.id) ? '✏️ 고치는 중 — ' : ''}가사 <span class="small">(고쳐 써도 돼요 — 한 줄에 12글자까지 노래해요)</span></h3>
          <input data-title maxlength="30" value="${esc(d.title)}" placeholder="노래 제목" style="margin-bottom:6px"><textarea data-lyr>${esc(d.lyrics.join('\n'))}</textarea>
          <div class="lyr" data-karaoke>${d.lyrics.map((l, li) => { let si = 0; return `<div>${[...l].map(c => /[가-힣a-zA-Z0-9]/.test(c) && si < 12 ? `<span data-s="${li}-${si++}">${esc(c)}</span>` : esc(c)).join('')}</div>`; }).join('')}</div>
          <div class="row"><button type="button" class="pri" data-play>▶ 들어 보기</button><button type="button" data-sing>🎙 반주로 부르며 녹음</button><button type="button" data-stop>■ 멈추기</button>
          <button type="button" data-reroll>🎲 다른 멜로디</button>${d.notes ? `<button type="button" data-unhum>${d.ai ? 'AI' : '흥얼'} 멜로디 빼기</button>` : ''}</div>
          <div class="row"><button type="button" class="pri" data-ai>🤖 AI가 멜로디 짓기</button><button type="button" data-voicesing>🗣 기계 목소리로 부르기</button><button type="button" data-boatin>🚤 배 이름 넣기</button></div>
          <div class="row"><button type="button" class="pri" data-keep>💾 ${S.mine.songs.some(s => s.id === d.id) ? '고친 대로 저장' : '내 노래에 저장'}</button><button type="button" data-dup>📄 새 노래로 복사</button><button type="button" data-close>닫기</button></div>
          <div class="small">${d.ai ? '🤖 AI(Google Magenta 공개 모델)가 지은 멜로디예요. ' : d.notes ? '🎵 흥얼거린 내 멜로디로 불러요. ' : ''}반주는 앱이 직접 만든 소리예요. 🤖 AI 멜로디는 무료 공개 모델(Google Magenta, 아파치 2.0)을 처음 한 번 받아 이 기기 안에서 계산해요(약 5MB, 내 정보는 보내지 않음). 🗣 기계 목소리는 기기의 음성 합성이라 녹음 파일에는 들어가지 않아요. 녹음은 이 기기에만 남아요.</div><div data-recout></div></div>` : ''}
        <div class="card"><h3>🎼 ${store.shared ? '모두의 노래' : '내 노래'}</h3>${allOf('songs').reverse().map(o => `<div class="item"><b>${esc(o.x.title)}</b> <span class="small">${esc(o.x.mood)} · ${esc(o.x.at)}</span><div class="small">${esc(o.x.lyrics.slice(0, 2).join(' / '))}…</div>
          <div class="row"><button type="button" data-open="${esc(o.owner)}|${esc(o.x.id)}">${o.owner === S.me ? '✏️ 열어서 고치기' : '▶ 열기'}</button>${o.owner === S.me ? `<button type="button" data-copy="song|${esc(o.x.id)}">코드 복사</button><button type="button" data-del="song|${esc(o.x.id)}">지우기</button>` : ''}</div>${social(o)}</div>`).join('') || '<div class="small">아직 노래가 없어요. 위에서 하나 만들어 봐요!</div>'}</div>`;
      const q = s => B.querySelector(s), mood = () => (B.querySelector('input[name=pl-mood]:checked') || {}).value || '신나게';
      const v = q('[data-voice]'); if (v) v.onclick = () => { try { const r = new SR(); r.lang = 'ko-KR'; r.interimResults = false; r.maxAlternatives = 1; v.textContent = '🎙 듣는 중…';
        r.onresult = e => { q('[data-topic]').value = clip(e.results[0][0].transcript, 40); }; r.onerror = e => { S.msg = '음성 인식이 안 돼요(' + e.error + '). 글자로 적어 주세요.'; }; r.onend = () => { v.textContent = '🎙 말로 넣기'; if (S.msg) draw(); }; r.start(); stopFns.push(() => r.abort()); } catch (e) { S.msg = '음성 인식을 쓸 수 없어요.'; draw(); } };
      q('[data-boat]').oninput = e => { S.boat = mask(clip(e.target.value, 20)); };
      q('[data-make]').onclick = () => { const kind = q('[data-kind]').value, boat = mask(clip(q('[data-boat]').value, 20)), m = mood(); S.boat = boat;
        let topic, title, lyrics;
        if (kind.startsWith('sp:')) { const sp = kind.slice(3); topic = `${sp} 노래`; title = (boat ? boat + ' ' : '') + sp + ' 노래'; lyrics = speciesLyrics(sp, boat); }
        else if (kind.startsWith('pre:')) { const nm = kind.slice(4); topic = nm; title = (boat ? boat + ' ' : '') + nm; lyrics = presetLyrics(nm, boat); }
        else { topic = mask(clip(q('[data-topic]').value, 40)) || '바다 낚시'; title = topic.slice(0, 20) + '의 노래'; lyrics = makeLyrics(topic, m, hash(topic + m)); if (boat) lyrics[0] = `${boat} 타고 ${lyrics[0]}`.slice(0, 40); }
        const seed = hash(topic + m + boat);
        S.draft = { id: uid(), title: clip(title, 30), topic, mood: m, seed, boat, lyrics, notes: S.hum || null, at: today() }; stopAll(); draw(); };
      if (!d) return bindOpen(B);
      const sync = () => { d.title = mask(clip(q('[data-title]').value, 30)) || '이름 없는 노래'; d.lyrics = q('[data-lyr]').value.split('\n').map(l => mask(clip(l, 40))).filter(Boolean).slice(0, 12); if (!d.lyrics.length) d.lyrics = ['라라라']; };
      q('[data-lyr]').onchange = () => { sync(); draw(); };
      const karaoke = (p, tune) => { const spans = B.querySelectorAll('[data-s]'); const tick = () => { if (!S.player || S.player !== p) return; const now = p.ctx.currentTime - p.t0;
          spans.forEach(s => s.classList.remove('now')); const n = tune.seq.find(x => x.chord == null && now >= x.t && now < x.t + x.dur); if (n) { const s = B.querySelector(`[data-s="${n.li}-${n.si}"]`); if (s) s.classList.add('now'); }
          if (now < tune.total + .3) setTimeout(tick, 60); else { spans.forEach(s => s.classList.remove('now')); S.player = null; } }; setTimeout(tick, 60); };
      q('[data-play]').onclick = () => { sync(); stopAll(); const tune = makeTune(d), p = playTune(tune); if (!p) { S.msg = '이 브라우저는 소리를 낼 수 없어요.'; return draw(); } S.player = p; karaoke(p, tune); };
      q('[data-stop]').onclick = () => stopAll();
      q('[data-reroll]').onclick = () => { sync(); d.seed = (d.seed * 31 + 7) % 1e9; d.notes = null; stopAll(); draw(); };
      const uh = q('[data-unhum]'); if (uh) uh.onclick = () => { d.notes = null; d.ai = false; S.hum = null; draw(); };
      q('[data-ai]').onclick = async () => { sync(); stopAll(); const b = q('[data-ai]'); b.disabled = true; b.textContent = '🤖 AI가 짓는 중…(처음엔 모델 받는 데 시간이 걸려요)';
        try { d.notes = await aiMelody(d, 1.0 + Math.random() * .3); d.ai = true; S.msg = '🤖 AI가 새 멜로디를 지었어요. ▶ 들어 보기를 눌러 보세요.'; }
        catch (e) { S.msg = (e && e.message) || 'AI 멜로디를 만들지 못했어요.'; }
        draw(); };
      q('[data-voicesing]').onclick = () => { sync(); stopAll(); const tune = makeTune(d), p = playTune(tune, { noMelody: true }); if (!p) { S.msg = '이 브라우저는 소리를 낼 수 없어요.'; return draw(); }
        const st = singVoice(tune, p); if (!st) { p.stop(); S.msg = '이 기기에는 음성 합성이 없어요.'; return draw(); } S.player = p; stopFns.push(st); karaoke(p, tune); };
      q('[data-boatin]').onclick = () => { const ta = q('[data-lyr]'), b = S.boat || mask(clip(prompt('선상배 이름을 적어 주세요', d.boat || '') || '', 20)); if (!b) return;
        S.boat = b; d.boat = b; const at = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, at) + b + " " + ta.value.slice(ta.selectionEnd ?? at); sync(); draw(); };
      q('[data-dup]').onclick = () => { sync(); stopAll(); S.draft = Object.assign({}, d, { id: uid(), title: clip(d.title + ' (새)', 30), at: today() }); S.msg = '새 노래로 복사했어요. 고친 뒤 저장하세요.'; draw(); };
      q('[data-close]').onclick = () => { stopAll(); S.draft = null; draw(); };
      q('[data-keep]').onclick = () => { sync(); const x = cleanSong(d); if (!x) return; S.mine.songs = S.mine.songs.filter(s => s.id !== x.id).concat(x); save('내 노래에 저장했어요.'); };
      q('[data-sing]').onclick = async () => { sync(); stopAll(); const c = ac(); if (!c || !window.MediaRecorder || !navigator.mediaDevices) { S.msg = '이 화면에서는 녹음을 할 수 없어요. 휴대폰 앱에서 해 보세요.'; return draw(); }
        let mic; try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { S.msg = '마이크를 쓸 수 없어요(허락이 필요해요). 이어폰을 끼면 반주가 덜 섞여요.'; return draw(); }
        const dest = c.createMediaStreamDestination(), src = c.createMediaStreamSource(mic); src.connect(dest);
        const tune = makeTune(d), p = playTune(tune, { dest, noMelody: false }); S.player = p; karaoke(p, tune);
        const chunks = [], mr = new MediaRecorder(dest.stream); mr.ondataavailable = e => e.data.size && chunks.push(e.data);
        const end = () => { try { mr.state !== 'inactive' && mr.stop(); } catch (e) {} mic.getTracks().forEach(t => t.stop()); try { src.disconnect(); } catch (e) {} };
        mr.onstop = async () => { const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }), id = 'r-' + d.id; try { await recPut(id, blob); } catch (e) {}
          const url = URL.createObjectURL(blob), o = B.querySelector('[data-recout]'); if (o) o.innerHTML = `<div class="small">🎧 내 녹음(이 기기에만)</div><audio controls src="${url}" style="width:100%"></audio><a href="${url}" download="${esc(d.title)}.webm">⬇ 파일로 받기</a>`; };
        mr.start(); const to = setTimeout(end, (tune.total + 1) * 1000); stopFns.push(() => { clearTimeout(to); end(); }); };
      recGet('r-' + d.id).then(b => { if (b) { const o = B.querySelector('[data-recout]'); if (o && !o.innerHTML) { const url = URL.createObjectURL(b); o.innerHTML = `<div class="small">🎧 지난 녹음(이 기기에만)</div><audio controls src="${url}" style="width:100%"></audio>`; } } }).catch(() => {});
      bindOpen(B);
    }
    function bindOpen(B) { B.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { const [owner, id] = b.dataset.open.split('|'), doc = S.docs.find(x => x.id === owner), s = doc && doc.songs.find(x => x.id === id); if (!s) return;
      stopAll(); S.draft = Object.assign({}, s, owner === S.me ? {} : { id: uid() }); draw(); el.scrollIntoView({ block: 'start' }); }); }

    /* ② 흥얼거리기 */
    function drawHum(B) {
      const h = S.hum;
      B.innerHTML = `<div class="card"><h3>🎵 흥얼거려서 내 멜로디 만들기</h3><div class="small">「시작」을 누르고 8초 동안 「라라라」로 흥얼거려요. 들리는 노래를 따라 해도 되지만, 앱에는 <b>내 목소리에서 읽은 음 높이만</b> 남고 원곡 소리는 저장하지 않아요. 계산은 이 기기 안에서만 해요.</div>
        <div class="row" style="margin-top:6px"><button type="button" class="pri" data-hstart>● 시작(8초)</button><button type="button" data-hplay ${h ? '' : 'disabled'}>▶ 내 멜로디 듣기</button><button type="button" data-huse ${h ? '' : 'disabled'}>🎤 이 멜로디로 노래 만들기</button></div>
        <div class="roll" data-roll style="margin-top:8px"></div><div class="small" data-hinfo>${h ? `음 ${h.length}개를 찾았어요.` : '아직 흥얼거린 멜로디가 없어요.'}</div></div>`;
      const roll = B.querySelector('[data-roll]'), paint = notes => { if (!notes || !notes.length) return roll.innerHTML = ''; const tot = notes.reduce((s, n) => s + n[1], 0); let x = 0;
        roll.innerHTML = notes.map(n => { const l = x / tot * 100, w = n[1] / tot * 100; x += n[1]; return `<i style="left:${l}%;width:${Math.max(.8, w - .4)}%;top:${Math.max(0, Math.min(54, (84 - n[0]) * 1.2))}px"></i>`; }).join(''); };
      paint(h);
      B.querySelector('[data-hstart]').onclick = async () => { stopAll(); const c = ac(); if (!c || !navigator.mediaDevices) { S.msg = '이 화면에서는 마이크를 쓸 수 없어요. 휴대폰 앱에서 해 보세요.'; return draw(); }
        let mic; try { mic = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { S.msg = '마이크를 쓸 수 없어요(허락이 필요해요).'; return draw(); }
        const src = c.createMediaStreamSource(mic), an = c.createAnalyser(); an.fftSize = 2048; src.connect(an);
        const buf = new Float32Array(an.fftSize), ps = [], info = B.querySelector('[data-hinfo]'), STEP = .05; let n = 0;
        const iv = setInterval(() => { an.getFloatTimeDomainData(buf); ps.push(pitchOf(buf, c.sampleRate)); n++; info.textContent = `듣는 중… ${Math.max(0, 8 - Math.floor(n * STEP))}초`; if (n * STEP >= 8) done(); }, STEP * 1000);
        const done = () => { clearInterval(iv); mic.getTracks().forEach(t => t.stop()); try { src.disconnect(); } catch (e) {} const notes = notesFromPitches(ps, STEP, .5);
          S.hum = notes.length >= 4 ? notes : null; S.msg = S.hum ? '' : '음을 잘 못 찾았어요. 조용한 곳에서 조금 크게 흥얼거려 봐요.'; draw(); };
        stopFns.push(() => { clearInterval(iv); mic.getTracks().forEach(t => t.stop()); }); };
      B.querySelector('[data-hplay]').onclick = () => { if (!h) return; stopAll(); const beat = .5, seq = []; let t = 0; h.forEach(([m, d], i) => { seq.push({ t, dur: d * beat, midi: m, li: 0, si: i }); t += d * beat; });
        S.player = playTune({ seq, total: t, beat, M: { beat: false, scale: [0, 2] } }); };
      B.querySelector('[data-huse]').onclick = () => { if (!h) return; const topic = '내 멜로디', seed = hash(topic + Date.now());
        S.draft = { id: uid(), title: '흥얼거린 노래', topic, mood: '잔잔하게', seed, lyrics: makeLyrics(topic, '잔잔하게', seed), notes: h, at: today() }; S.tab = 'song'; draw(); };
    }

    /* ③ 책 한 장 */
    function drawBook(B) {
      B.innerHTML = `<div class="card"><h3>📚 오늘 읽은 책 · 추천하고 싶은 책</h3><div class="small">내가 쓴 느낌만 올려요. 책 본문을 옮겨 적거나 표지 사진을 올리지 않아요.</div>
        <div style="display:grid;gap:6px;margin-top:6px"><input data-bt maxlength="60" placeholder="책 제목"><input data-ba maxlength="30" placeholder="지은이">
        <input data-bl maxlength="120" placeholder="내 한 줄 느낌"><input data-bw maxlength="40" placeholder="이런 분께 추천 (예: 바다를 좋아하는 아이)">
        <div class="row"><select data-bs style="max-width:120px">${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${'★'.repeat(n)}</option>`).join('')}</select><button type="button" class="pri" data-badd>📚 올리기</button></div></div></div>
        <div class="card"><h3>📖 ${store.shared ? '모두의 책장' : '내 책장'}</h3>${allOf('books').reverse().map(o => `<div class="item"><b>${esc(o.x.title)}</b> <span class="small">${esc(o.x.author)} · ${'★'.repeat(o.x.stars)} · ${esc(o.x.at)}</span>
          ${o.x.line ? `<div>${esc(o.x.line)}</div>` : ''}${o.x.forWho ? `<div class="small">👍 ${esc(o.x.forWho)}</div>` : ''}
          <div class="row"><a href="https://www.nl.go.kr/NL/contents/search.do?kwd=${encodeURIComponent(o.x.title)}" target="_blank" rel="noopener">🏛 국립중앙도서관에서 찾기</a>${o.owner === S.me ? `<button type="button" data-copy="book|${esc(o.x.id)}">코드 복사</button><button type="button" data-del="book|${esc(o.x.id)}">지우기</button>` : ''}</div>${social(o)}</div>`).join('') || '<div class="small">아직 책이 없어요.</div>'}</div>`;
      B.querySelector('[data-badd]').onclick = () => { const v = s => B.querySelector(s).value, x = cleanBook({ title: v('[data-bt]'), author: v('[data-ba]'), line: v('[data-bl]'), forWho: v('[data-bw]'), stars: v('[data-bs]') });
        if (!x) { S.msg = '책 제목을 적어 주세요.'; return draw(); } S.mine.books.push(x); save('책을 올렸어요.'); };
    }

    /* ④ 추천 보드 */
    function drawRec(B) {
      const Y = (yt && yt.items) || [];
      B.innerHTML = `<div class="card"><h3>🎬 보는 걸 추천해요</h3><div class="small">이야기·애니메이션·웹툰·유튜브의 <b>제목, 내 한 줄, 공식 링크</b>만 올려요(그림·썸네일·내용 복사 없음). 링크는 https 주소만 돼요.</div>
        <div style="display:grid;gap:6px;margin-top:6px"><select data-rk>${KINDS.map(k => `<option>${k}</option>`).join('')}</select><input data-rt maxlength="60" placeholder="제목">
        <input data-rl maxlength="120" placeholder="왜 추천하나요? 한 줄"><input data-ru maxlength="300" placeholder="공식 링크(선택, https://…)"><button type="button" class="pri" data-radd>🎬 올리기</button></div></div>
        <div class="card"><h3>⭐ ${store.shared ? '모두의 추천' : '내 추천'}</h3>${allOf('recs').sort((a, b) => heartN(key(b.owner, b.x.id)) - heartN(key(a.owner, a.x.id))).map(o => `<div class="item"><span class="small">${esc(o.x.kind)}</span> <b>${esc(o.x.title)}</b>
          ${o.x.line ? `<div>${esc(o.x.line)}</div>` : ''}<div class="row">${o.x.url ? `<a href="${esc(o.x.url)}" target="_blank" rel="noopener nofollow">🔗 공식 링크</a>` : ''}${o.owner === S.me ? `<button type="button" data-copy="rec|${esc(o.x.id)}">코드 복사</button><button type="button" data-del="rec|${esc(o.x.id)}">지우기</button>` : ''}</div>${social(o)}</div>`).join('') || '<div class="small">아직 추천이 없어요.</div>'}</div>
        ${Y.length ? `<div class="card"><h3>📺 요즘 올라온 낚시 영상 <span class="small">${esc(yt.at || '')}</span></h3><div class="small">${esc(yt.note || '')} 링크만 모았어요.</div>
          ${Y.slice(0, 8).map(v => `<div class="item"><a href="${esc(safeUrl(v.url))}" target="_blank" rel="noopener">${esc(clip(v.title, 80))}</a> <span class="small">${esc(clip(v.ch, 20))} · ${esc(clip(v.day, 10))}</span></div>`).join('')}</div>` : ''}`;
      B.querySelector('[data-radd]').onclick = () => { const v = s => B.querySelector(s).value, u = v('[data-ru]');
        if (u.trim() && !safeUrl(u)) { S.msg = '링크는 https:// 로 시작하는 주소만 돼요.'; return draw(); }
        const x = cleanRec({ kind: v('[data-rk]'), title: v('[data-rt]'), line: v('[data-rl]'), url: u }); if (!x) { S.msg = '제목을 적어 주세요.'; return draw(); } S.mine.recs.push(x); save('추천을 올렸어요.'); };
    }

    load();
    return { stop: stopAll, reload: load };
  }

  window.PlayApp = { mount, cleanDoc, cleanSong, makeLyrics, makeTune, notesFromPitches, enc, dec };
})();
