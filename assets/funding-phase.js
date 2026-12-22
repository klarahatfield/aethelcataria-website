/* 『비밀정원』 텀블벅 펀딩 시기별 문구 자동 전환 (한국 시간 기준)
   - data-live      : 11/20(금) 18:00 펀딩 오픈 뒤 보여 줄 문구
   - data-ended     : 12/26 00:00 (12/25 마감) 뒤 보여 줄 문구
   - data-*-href    : 같은 시점에 바꿀 링크 (없으면 그대로)
   - data-hide-ended: 마감 뒤 숨길 요소
   - data-sale-before: 책 판매 시작(2027-01-30 00:00) 전에만 보일 요소
   - data-sale-after : 책 판매 시작 뒤에만 보일 요소 (hidden 속성으로 시작) */
(function () {
  try {
    var START = new Date('2026-11-20T18:00:00+09:00').getTime();
    var END   = new Date('2026-12-26T00:00:00+09:00').getTime();
    var SALE  = new Date('2027-01-30T00:00:00+09:00').getTime();
    var now = Date.now();
    // 미리보기: 주소 뒤에 ?preview=live (오픈 뒤 화면) 또는 ?preview=ended (마감 뒤 화면)를 붙이면 그 시점 화면으로 보인다.
    // ?preview=sale 은 판매 시작 뒤 화면입니다.
    var pv = /[?&]preview=(live|ended|sale)/.exec(location.search);
    if (pv) now = (pv[1] === 'live') ? START : (pv[1] === 'ended') ? END : SALE;
    function swap(attr) {
      document.querySelectorAll('[' + attr + ']').forEach(function (el) {
        el.textContent = el.getAttribute(attr);
        var href = el.getAttribute(attr + '-href');
        if (href) el.setAttribute('href', href);
      });
    }
    if (now >= START) swap('data-live');
    if (now >= END) {
      swap('data-ended');
      document.querySelectorAll('[data-hide-ended]').forEach(function (el) { el.style.display = 'none'; });
    }
    var saleOpen = now >= SALE;
    document.querySelectorAll('[data-sale-before]').forEach(function (el) { if (saleOpen) el.style.display = 'none'; });
    document.querySelectorAll('[data-sale-after]').forEach(function (el) { if (saleOpen) { el.hidden = false; el.style.display = ''; } });
  } catch (e) {}
})();
