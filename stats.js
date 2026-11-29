/* 📈 방문자 수 — Cloudflare Web Analytics(무료, 쿠키 없음, 이름·위치 같은 개인 정보 없이 방문 수만)
 * 사장님이 Cloudflare에서 사이트(kimcheol-ops.github.io)를 등록하면 나오는 「사이트 토큰」을 아래 TOKEN에 넣습니다.
 * 토큰은 원래 페이지에 공개되는 값이라 비밀 키가 아닙니다. 비어 있으면 아무것도 보내지 않습니다.
 * GitHub Pages 주소에서 열렸을 때만 동작합니다(PC 프로그램·로컬 시험에서는 보내지 않음). */
(function () {
  var TOKEN = '';
  if (!TOKEN || !/\.github\.io$/.test(location.hostname)) return;
  var s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token: TOKEN }));
  document.head.appendChild(s);
})();
