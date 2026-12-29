// Trang chủ: khung toàn cảnh nở ra khi cuộn, khu phố 3D vẽ trực tiếp trong khung, bốn thẻ xếp chồng
(() => {
const IT_DONG = matchMedia('(prefers-reduced-motion:reduce)').matches;
const san = document.querySelector('.san'), cv = san.querySelector('canvas'), nhan = [...san.querySelectorAll('.nhan span')], chong = document.querySelector('.chong'), the = [...chong.children];
const kep = x => Math.min(1, Math.max(0, x)), em = x => x * x * (3 - 2 * x);

// ---- Khu phố 3D: chuyến bay từ trung tâm sang tủ, lặp lại ----
const DAI = 17, NGHI = 2.2, MO = .7;                                                      // giây: bay, đứng ở tủ, mờ dần để quay lại từ đầu
const DIEM = [[-11.6, 21.5, -17], [20.7, 11, -6], [56, 5, -8]];                     // chỗ gắn nhãn: trung tâm, vùng cấm, tủ
const duong_di = s => .408 + .517 * kep((s - .8) / (DAI - 1.6)) + .03 * kep((s - DAI + .8) / .8);
function may_quay(s, drone, doc) {                                                       // màn hình ngang thấy cả hệ thống, màn hình dọc thì đi theo drone
  const k = em(kep(s / DAI));
  if (doc) { const x = Math.min(50, Math.max(-9, drone.x)); return {nhin: [x, 15, -11], o: [x - 14 + 24 * k, 34, 50], goc: 38, lech: [0, .17]}; }
  return {nhin: [18, 14, -11], o: [6 + 22 * k, 46, 80], goc: 35, lech: [0, .1]};
}
window.TOAN_CANH = {may_quay, duong_di};
async function dung_3d() {
  const nap = t => new Promise((x, l) => document.head.append(Object.assign(document.createElement('script'), {src: t + '?v=' + cv.dataset.v, onload: x, onerror: l})));
  await nap('thu_vien/three.min.js'); await nap('canh.js');
  const c = window.Canh && Canh.tao(cv, {nho: true, chieu_dat: true}); if (!c) return;
  let s = 0, truoc = 0, thay = false, cho = 0, dem = 0, tong = 0;
  function nhip(nay) {
    cho = 0; if (!thay) { truoc = 0; return; }
    const dt = truoc ? Math.min(100, nay - truoc) : 16; truoc = nay; s = (s + dt / 1000) % (DAI + NGHI);
    if (dem >= 0 && (tong += dt, ++dem === 90)) { if (tong / 90 > 30) { c.may.setPixelRatio(1); c.co(); } dem = -1; }   // máy chậm thì vẽ thưa điểm hơn
    c.ve(duong_di(s), may_quay(s, c.cho.drone(), cv.clientHeight > cv.clientWidth * 1.25));
    cv.style.opacity = Math.min(kep(s / MO), kep((DAI + NGHI - s) / MO));
    const d = c.cho.drone();
    nhan.forEach((n, i) => { const [x, y] = c.chieu(...(DIEM[i] || [d.x, d.y + 2, d.z])); n.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; n.classList.toggle('khuat', (i === 3 && (d.x < -3 || d.x > 46)) || x < 70 || x > cv.clientWidth - 70 || y < 70); });
    san.classList.add('co_3d'); dat();
  }
  const dat = () => { cho ||= requestAnimationFrame(nhip); };
  new IntersectionObserver(([e]) => { thay = e.isIntersecting; if (thay) dat(); }, {rootMargin: '-1px'}).observe(san);
  new ResizeObserver(() => c.co()).observe(cv);
}
// Tải sau khi trang đã hiện xong. Máy bật tiết kiệm dữ liệu hoặc không vẽ được 3D thì giữ ảnh tĩnh.
if (!IT_DONG && !navigator.connection?.saveData) { const bat = () => (window.requestIdleCallback || setTimeout)(() => dung_3d().catch(() => {})); if (document.readyState === 'complete') bat(); else addEventListener('load', bat); }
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
