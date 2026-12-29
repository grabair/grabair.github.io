// Hiệu ứng khi cuộn ở trang chủ: khung video nở ra, bốn thẻ xếp chồng
(() => {
const IT_DONG = matchMedia('(prefers-reduced-motion:reduce)').matches;
const san = document.querySelector('.san'), video = san.querySelector('video'), chong = document.querySelector('.chong'), the = [...chong.children];
const kep = x => Math.min(1, Math.max(0, x)), em = x => x * x * (3 - 2 * x);

const DOC = innerWidth < innerHeight * .8;                                               // màn hình dọc thì dùng bản quay dọc
if (DOC) video.poster = video.poster.replace('.webp', '_doc.webp');
// Video tải ngầm sau khi trang hiện xong, đủ dữ liệu mới chạy nên mạng yếu cũng không khựng; trong lúc chờ là ảnh khung đầu.
// Chỉ chạy khi đang nhìn thấy. Máy bật tiết kiệm dữ liệu thì giữ ảnh tĩnh.
if (!IT_DONG && !navigator.connection?.saveData) {
  let thay = false, du = false;
  const chay = () => { if (thay && du) video.play().catch(() => {}); else video.pause(); };
  const tai = () => { video.preload = 'auto'; video.src = video.dataset[DOC ? 'doc' : 'ngang']; };
  video.addEventListener('canplaythrough', () => { du = true; chay(); }, {once: true});
  if (document.readyState === 'complete') tai(); else addEventListener('load', tai);
  new IntersectionObserver(([e]) => { thay = e.isIntersecting; chay(); }, {rootMargin: '10% 0px'}).observe(san);
}
if (IT_DONG) return;

san.classList.add('dong'); chong.classList.add('xep'); the.forEach((t, i) => t.style.setProperty('--i', i));
let no = 0, chu = 0, cho = 0, luc = 0;
function nhip(nay) {
  cho = 0; const H = innerHeight, dinh = san.getBoundingClientRect().top, k = 1 - Math.exp(-Math.min(80, nay - luc) / 90); luc = nay;
  const no_den = kep((H * .75 - dinh) / (H * 1.02)), chu_den = kep((-dinh - H * .3) / (H * .5));
  no += (no_den - no) * k; chu += (chu_den - chu) * k;
  if (Math.abs(no_den - no) < .001) no = no_den; if (Math.abs(chu_den - chu) < .001) chu = chu_den;
  san.style.setProperty('--no', em(no).toFixed(4)); san.style.setProperty('--chu', em(chu).toFixed(4));
  const o = the.map(t => t.getBoundingClientRect());                                     // thẻ sau đè lên bao nhiêu thì thẻ trước lùi lại bấy nhiêu
  the.forEach((t, i) => t.style.setProperty('--lui', o[i + 1] ? kep((o[i].bottom - o[i + 1].top) / o[i].height).toFixed(3) : 0));
  if (no !== no_den || chu !== chu_den) dat_lich();
}
const dat_lich = () => { cho ||= requestAnimationFrame(nhip); };
addEventListener('scroll', dat_lich, {passive: true}); addEventListener('resize', dat_lich); dat_lich();
})();
