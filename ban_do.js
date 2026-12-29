// Bản đồ đầu trang. Vị trí, đường bay và số phút nằm trong du_lieu.js, do phần mềm điều phối tính sẵn.
const $ = id => document.getElementById(id), SVG = 'http://www.w3.org/2000/svg';
const MAU = {xanh: '#1D3F6E', cam: '#F05A1A', hop: '#FF6525', bay: '#2459AA', muc: '#09192D', cam_bay: '#A3216B', xe: '#7D8B9E'};
const GIAY_MOI_PHUT = .42, IT_DONG = matchMedia('(prefers-reduced-motion:reduce)').matches;
const so = v => v.toLocaleString('vi', {maximumFractionDigits: 1});
let chon = {ch: 0, kh: 1}, don, bat_dau = 0, khung_hinh = 0, dong = {};

function ve(loai, tt, cha, chu) {
  const e = document.createElementNS(SVG, loai);
  for (const k in tt) e.setAttribute(k, tt[k]);
  if (chu) e.textContent = chu;
  cha.append(e);
  return e;
}
const nhom = id => ve('g', {id}, $('bd'));

// ---- Nền: đường, sông, vùng cấm, trung tâm, tủ ----
function ve_nen() {
  const g = nhom('nen'), KIEU = {nuoc: ['#C5DBE8', '#C5DBE8', 1], song: ['none', '#ADCDE0', 6], nho: ['none', '#D3DBE6', 3], lon: ['none', '#fff', 8]};
  for (const k of ['nuoc', 'song', 'nho', 'lon']) if (DL.net[k]) ve('path', {d: DL.net[k], fill: KIEU[k][0], stroke: KIEU[k][1], 'stroke-width': KIEU[k][2], 'stroke-linejoin': 'round'}, g);
  for (const v of DL.cam) {
    ve('circle', {cx: v.xy[0], cy: v.xy[1], r: v.r, fill: MAU.cam_bay, 'fill-opacity': .12, stroke: MAU.cam_bay, 'stroke-width': 3, 'stroke-dasharray': '7 6'}, g);
    ve('text', {x: v.xy[0], y: v.xy[1] + 7, 'text-anchor': 'middle', style: 'fill:#7E1450'}, g, 'Cấm bay');
  }
  nhom('duong');
  const d = nhom('diem');
  for (const p of DL.diem) {
    const [x, y] = p.xy, n = ve('g', {id: 'd_' + p.ma, transform: `translate(${x} ${y})`}, d);
    if (p.loai === 'tram') { ve('circle', {r: 19, fill: MAU.xanh, stroke: '#fff', 'stroke-width': 3}, n); ve('path', {d: 'M-7-8V8M7-8V8M-7 0H7', stroke: '#fff', 'stroke-width': 3.6}, n); }
    else { ve('rect', {x: -18, y: -18, width: 36, height: 36, rx: 3, fill: '#fff', stroke: MAU.xanh, 'stroke-width': 4}, n); for (const [a, b] of [[-11, -11], [2, -11], [-11, 2], [2, 2]]) ve('rect', {x: a, y: b, width: 9, height: 9, fill: MAU.xanh}, n); }
  }
  nhom('nhan'); nhom('chay');
}

// ---- Một đơn: hai đường đi và ba thứ di chuyển ----
const gop = ds => 'M' + ds.map(p => p.join(' ')).join('L');
const giua = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function doc_duong(ds, t) {                                  // đi được t phần của đường gấp khúc thì ở đâu
  const dai = ds.slice(1).map((p, i) => Math.hypot(p[0] - ds[i][0], p[1] - ds[i][1]));
  let con = dai.reduce((a, b) => a + b, 0) * t;
  for (let i = 0; i < dai.length; i++) { if (con <= dai[i]) return giua(ds[i], ds[i + 1], dai[i] ? con / dai[i] : 0); con -= dai[i]; }
  return ds.at(-1);
}
function dung_don() {
  don = DL.don.find(d => d.ch === chon.ch && d.kh === chon.kh);
  const A = DL.ch[don.ch].xy, B = DL.kh[don.kh].xy, T = DL.diem.find(d => d.ma === don.tt), U = DL.diem.find(d => d.ma === don.tu), g = $('duong');
  g.replaceChildren(); $('nhan').replaceChildren(); $('chay').replaceChildren(); dong = {};
  ve('path', {d: gop([A, B]), stroke: MAU.xe, 'stroke-width': 3, 'stroke-dasharray': '3 9', 'stroke-linecap': 'round', fill: 'none'}, g);
  if (don.nhan) {
    ve('path', {d: gop([A, T.xy]), stroke: MAU.cam, 'stroke-width': 6, 'stroke-dasharray': '12 8', fill: 'none'}, g);
    ve('path', {d: gop(don.duong), stroke: MAU.bay, 'stroke-width': 6, 'stroke-dasharray': '1 13', 'stroke-linecap': 'round', fill: 'none'}, g);
  }
  for (const [p, mau] of [[A, MAU.cam], [B, MAU.muc]]) ve('circle', {cx: p[0], cy: p[1], r: 9, fill: '#fff', stroke: mau, 'stroke-width': 5}, g);
  for (const d of DL.diem) $('d_' + d.ma).style.opacity = don.nhan && (d === T || d === U) ? 1 : .45;
  // Tên đặt ở phía không có đường đi
  const ten = (p, q, chu, lech = 40, neo = 'middle') => { const duoi = p[1] >= q[1]; ve('text', {x: Math.min(Math.max(p[0], 215), 860), y: p[1] + (duoi ? lech + 8 : -lech + 8), 'text-anchor': neo}, $('nhan'), chu); };
  if (don.nhan) { ten(T.xy, A, T.ten); ten(U.xy, [0, U.xy[1] < 410 ? 999 : 0], U.ten); }
  ten(A, don.nhan ? T.xy : B, 'Cửa hàng', 32, don.ch === 1 ? 'start' : 'middle');      // Văn Phú sát vùng cấm bay, đẩy chữ sang phải

  const chay = $('chay');
  dong.may = ve('g', {}, chay); ve('circle', {r: 11, fill: MAU.xe, stroke: '#fff', 'stroke-width': 3}, dong.may);
  if (don.nhan) {
    dong.shipper = ve('g', {}, chay); ve('circle', {r: 15, fill: MAU.cam, stroke: '#fff', 'stroke-width': 3}, dong.shipper); ve('rect', {x: -6, y: -6, width: 12, height: 12, fill: '#fff'}, dong.shipper);
    dong.bong = ve('ellipse', {rx: 21, ry: 9, fill: MAU.muc, 'fill-opacity': .22}, chay);
    dong.drone = ve('g', {}, chay);
    ve('path', {d: 'M-20-14L20 14M20-14L-20 14', stroke: MAU.muc, 'stroke-width': 5}, dong.drone);
    for (const [a, b] of [[-20, -14], [20, -14], [-20, 14], [20, 14]]) ve('circle', {cx: a, cy: b, r: 10, fill: '#fff', stroke: MAU.muc, 'stroke-width': 3.5}, dong.drone);
    ve('rect', {x: -10, y: -9, width: 20, height: 18, rx: 2, fill: MAU.hop, stroke: MAU.muc, 'stroke-width': 2.5}, dong.drone);
  }
  // Hai thanh thời gian, cùng một thước đo
  const dai = Math.max(...DL.don.map(d => Math.max(d.nhan ? d.tong : 0, d.xe_may))), doan = (lop, phut) => `<i class="${lop}" style="width:calc(${phut / dai * 100}% - 2px)"></i>`;
  const air = don.nhan ? doan('xe', don.phut_xe) + doan('gan', don.phut_gan) + doan('air', don.phut_bay) : '', may = doan('may', don.xe_may);
  $('t_air').innerHTML = `<div>${air}</div><div>${air}</div>`; $('t_xe').innerHTML = `<div>${may}</div><div>${may}</div>`;
  dong.dai = dai;
  const hon = don.xe_may - don.tong, bo = `Hàng nằm ở ${U.ten[0].toLowerCase() + U.ten.slice(1)}, cách nhà khách ${don.di_bo} m.`;
  $('ket').textContent = !don.nhan ? `Drone không nhận đơn này: phải bay ${so(don.km_bay)} km, tối đa 5 km. Shipper giao thẳng.`
    : hon >= 1 ? `Drone nhanh hơn khoảng ${Math.round(hon)} phút. ${bo}` : hon > -1 ? `Hai cách mất thời gian gần bằng nhau, để shipper giao thẳng cho tiện.` : `Xe máy nhanh hơn khoảng ${Math.round(-hon)} phút. Đơn gần như thế này nên để shipper giao thẳng.`;
}
const cho = (e, p, lech = 0) => e.setAttribute('transform', `translate(${p[0].toFixed(1)} ${(p[1] - lech).toFixed(1)})`);
function o_phut(t) {                                         // vẽ mọi thứ ở phút thứ t
  const A = DL.ch[don.ch].xy, B = DL.kh[don.kh].xy;
  cho(dong.may, giua(A, B, Math.min(1, t / don.xe_may)));
  $('p_xe').textContent = so(Math.min(t, don.xe_may)) + ' phút'; $('p_air').textContent = don.nhan ? so(Math.min(t, don.tong)) + ' phút' : 'không bay';
  const cat = phan => `inset(0 ${100 - Math.min(100, phan * 100)}% 0 0)`;
  $('t_air').lastChild.style.clipPath = $('t_xe').lastChild.style.clipPath = cat(t / dong.dai);
  if (!don.nhan) return;
  const T = DL.diem.find(d => d.ma === don.tt).xy, tay = don.phut_xe + don.phut_gan, bay = t - tay;
  cho(dong.shipper, giua(A, T, Math.min(1, t / don.phut_xe))); dong.shipper.style.display = t < tay ? '' : 'none';
  const di = Math.min(1, Math.max(0, (bay - 1) / (don.phut_bay - 2))), cao = 26 * Math.min(1, Math.max(0, bay), Math.max(0, don.phut_bay - bay)), p = doc_duong(don.duong, di);   // một phút lên, một phút xuống
  cho(dong.drone, p, cao); cho(dong.bong, [p[0], p[1] + 10]);
  dong.drone.style.display = dong.bong.style.display = bay > -don.phut_gan ? '' : 'none';
}
function chay() {
  cancelAnimationFrame(khung_hinh);
  const het = Math.max(don.nhan ? don.tong : 0, don.xe_may);
  if (IT_DONG) return o_phut(het);
  bat_dau = performance.now(); o_phut(0);
  const nhip = nay => { const t = Math.max(0, nay - bat_dau) / 1000 / GIAY_MOI_PHUT; o_phut(Math.min(t, het)); if (t < het) khung_hinh = requestAnimationFrame(nhip); };
  khung_hinh = requestAnimationFrame(nhip);
}

for (const [k, ds] of [['ch', DL.ch], ['kh', DL.kh]]) ds.forEach((d, i) => {
  const l = document.createElement('label'), o = document.createElement('input'), s = document.createElement('span');
  o.type = 'radio'; o.name = k; o.checked = chon[k] === i; o.onchange = () => { chon[k] = i; dung_don(); chay(); };
  s.textContent = d.ten; l.append(o, s); $('chon_' + k).append(l);
});
$('lai').onclick = chay;

// Bảng so chín đơn, bấm một dòng thì bản đồ chạy đơn đó
for (const d of DL.don) {
  const r = document.createElement('tr'), air = d.nhan && d.tong < d.xe_may - 1, xe = !d.nhan || d.xe_may < d.tong - 1;
  r.className = 'duoc'; r.tabIndex = 0;
  r.innerHTML = `<th scope="row">${DL.ch[d.ch].ten} tới ${DL.kh[d.kh].ten}</th><td data-c="GrabAir" class="so ${air ? 'thang' : ''}">${d.nhan ? so(d.tong) + ' phút' : 'Không bay, quá 5 km'}</td><td data-c="Xe máy" class="so ${xe ? 'thang' : ''}">${so(d.xe_may)} phút</td><td>${air ? 'Để drone bay' : xe ? 'Shipper giao thẳng' : 'Ngang nhau, shipper giao thẳng'}</td>`;
  const mo = () => { for (const k of ['ch', 'kh']) { chon[k] = d[k]; document.getElementsByName(k)[d[k]].checked = true; } dung_don(); chay(); scrollTo({top: document.querySelector('.trang_bd').offsetTop}); };
  r.onclick = mo; r.onkeydown = e => { if (e.key === 'Enter') mo(); };
  $('bang').append(r);
}
ve_nen(); dung_don(); chay();
