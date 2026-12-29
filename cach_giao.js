// Nối thanh cuộn với khu phố 3D (canh.js). Cuộn tới đâu, đơn hàng đi tới đó.
(() => {
const khung = document.querySelector('.chuyen'), cv = khung.querySelector('canvas'), buoc = [...khung.querySelectorAll('li')];
const IT_DONG = matchMedia('(prefers-reduced-motion:reduce)').matches;
let c;
try { c = window.Canh && Canh.tao(cv); } catch { }
if (!c) { khung.classList.add('khong_3d'); return; }          // máy không vẽ được 3D thì chỉ hiện chữ

// Đơn đi tới đâu (u) khi vào từng bước, và máy quay đứng ở đâu (o), nhìn vào đâu
const MOC = [0, .05, .27, .43, .915, 1];
const MAY = [
  [0, [2, 44, 112], [2, 10, -8], 27], [.05, [-44, 8, 27], [-35.5, 4.6, -7], 30], [.17, [-42, 13, 33], [-28.5, 5, -6], 30], [.27, [-38, 21, 35], [-18, 9, -9], 30],
  [.33, [-4, 33, 30], [-14, 15, -12], 31], [.44, [12, 33, 28], [-9, 17, -12], 32], [.56, [12, 47, 48], [4, 21, -8], 33], [.72, [30, 62, 50], [23, 17, -8], 33],
  [.86, [66, 30, 38], [47, 13, -7], 31], [.93, [63, 14, 24], [52, 6, -9], 30], [1, [57.5, 6.6, 13.5], [52.6, 3.6, -9], 30],
];
const tron = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function may_quay(u) {
  let i = MAY.findIndex(m => m[0] >= u); if (i < 1) i = i < 0 ? MAY.length - 1 : 1;
  const a = MAY[i - 1], b = MAY[i], k = Math.min(1, Math.max(0, (u - a[0]) / (b[0] - a[0]))), t = k * k * (3 - 2 * k), dung = innerWidth < 860;
  const nhin = tron(a[2], b[2], t), o = tron(a[1], b[1], t);
  if (dung) for (const [vat, tu, den] of [['shipper', .05, .29], ['drone', .44, .93]]) {   // khung hẹp thì máy quay chạy theo hàng
    const w = Math.min(1, Math.max(0, (u - tu) / .06)) * Math.min(1, Math.max(0, (den - u) / .06)), lech = (c.cho[vat]().x - nhin[0]) * w;
    nhin[0] += lech; o[0] += lech;
  }
  // Màn hình dọc: lùi ra xa và đẩy cảnh lên trên khung chữ. Màn hình ngang: đẩy cảnh sang phải.
  return {nhin, o: dung ? tron(nhin, o, 1.28) : o, goc: a[3] + (b[3] - a[3]) * t, lech: dung ? [0, .17] : [-.13, 0]};
}
function tien_do() {                                          // mỗi bước trải đều theo chiều dài đoạn cuộn của nó
  const y = innerHeight * .5;
  for (let i = 0; i < buoc.length; i++) { const r = buoc[i].getBoundingClientRect(); if (y < r.bottom || i === buoc.length - 1) { const t = Math.min(1, Math.max(0, (y - r.top) / (r.height * (i === buoc.length - 1 ? .62 : 1)))); return MOC[i] + (MOC[i + 1] - MOC[i]) * t; } }
}
let u = tien_do(), thay = true, cho = 0, luc = 0;
function nhip(nay = performance.now()) {
  cho = 0; if (!thay) return;
  const d = tien_do(), dt = Math.min(80, nay - luc); luc = nay; u += (d - u) * (IT_DONG ? 1 : 1 - Math.exp(-dt / 130)); 
  if (Math.abs(d - u) < .0002) u = d;                         // máy nhanh hay chậm đều đuổi theo như nhau
  c.ve(u, may_quay(u), IT_DONG ? 0 : undefined);
  if (!IT_DONG) dat_lich();
}
const dat_lich = () => { cho ||= requestAnimationFrame(nhip); };
new IntersectionObserver(([e]) => { thay = e.isIntersecting; if (thay) dat_lich(); }).observe(khung);
addEventListener('scroll', dat_lich, {passive: true});
new ResizeObserver(() => { c.co(); dat_lich(); }).observe(cv);
window.toi = v => { thay = false; c.ve(v, may_quay(v)); };     // để chụp hình: đứng yên ở một thời điểm
})();
