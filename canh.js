// KHU PHỐ 3D: dựng bằng code, không dùng ảnh. Cần thư viện three.js.
// Canh.tao(khung_ve, cai_dat) trả về {ve(u, may_quay), co()}; u từ 0 tới 1 là đơn hàng đi được bao nhiêu phần đường.
(() => {
const T = window.THREE;
if (!T) return;
const TROI = 0xC9E2F7, CAM = 0xFF6525, DEM = 0x09192D, XAM = 0x3A424E, BAY = 0x2459AA, V = (x, y, z) => new T.Vector3(x, y, z);
let hat = 7;                                                  // số ngẫu nhiên nhưng lần nào cũng giống nhau
const rd = (a = 1, b = 0) => { hat = (hat * 16807) % 2147483647; return b + (hat / 2147483647) * (a - b); };
const lay = ds => ds[Math.floor(rd() * ds.length)];

// ---- Gom khối: mọi hộp vẽ một lượt, mọi trụ vẽ một lượt, nên máy yếu vẫn chạy ----
const HINH = {
  hop: new T.BoxGeometry(1, 1, 1), tru: new T.CylinderGeometry(.5, .5, 1, 14), cau: new T.IcosahedronGeometry(.5, 2),
};
const kho = {hop: [], tru: [], cau: []}, tam = new T.Object3D();
function dat(loai, x, y, z, w, h, d, mau, rx = 0, ry = 0, rz = 0) {
  tam.position.set(x, y, z); tam.rotation.set(rx, ry, rz); tam.scale.set(w, h, d); tam.updateMatrix();
  kho[loai].push([tam.matrix.clone(), mau]);
}
const hop = (...a) => dat('hop', ...a), tru = (...a) => dat('tru', ...a), cau = (...a) => dat('cau', ...a);
function dung_kho(canh) {
  for (const k in kho) {
    const m = new T.InstancedMesh(HINH[k], new T.MeshLambertMaterial(), kho[k].length), c = new T.Color();
    kho[k].forEach(([mt, mau], i) => { m.setMatrixAt(i, mt); m.setColorAt(i, c.set(mau)); });
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; canh.add(m); kho[k] = [];
  }
}

// ---- Nhà ống ----
const TUONG = [0xFFD977, 0xFFE6A3, 0xFFFFFF, 0xFAF7EE, 0xDCE6F2, 0xB4DDF0, 0xFFD0BC, 0xFFFFFF, 0xFFF6E0, 0xF3E3C8, 0xFFFFFF];
const CUA = [0x3B5A80, 0x4F6E93, 0x6B4A32, 0x33586B, 0xF4F2EA], BAT = [0x3D5F8C, 0xC5443C, 0x3B6EA5, 0xE8E4D8, 0xE0A03A, 0xB9477A];
function nha(x, z, w, d, tang, quay = 1, dac_biet = null) {      // z là mặt tiền, quay=1 nhìn ra phía người xem
  const h = tang * 3.3 + .4, mau = dac_biet?.tuong || lay(TUONG), cua = lay(CUA), g = z - quay * d / 2, m = z;
  hop(x, h / 2, g, w - .12, h, d, mau);
  for (let i = 1; i < tang; i++) {
    const y = i * 3.3 + .4, kieu = rd();
    hop(x, y + 1.35, m + quay * .02, w * .62, 2.3, .16, 0x5C8FA6);                                  // kính tối
    hop(x, y + 1.35, m + quay * .1, .1, 2.3, .12, 0xF4F2EA);
    if (kieu > .35) for (const s of [-1, 1]) hop(x + s * w * .36, y + 1.35, m + quay * .12, w * .17, 2.3, .12, cua);   // cánh chớp
    if (kieu > .2) {                                                                                // ban công
      hop(x, y, m + quay * .55, w * .94, .2, 1.1, 0xF2F0E8);
      hop(x, y + .95, m + quay * 1.05, w * .94, .09, .09, 0x3C4A4A);
      for (let k = -4; k <= 4; k++) hop(x + k * w * .115, y + .5, m + quay * 1.05, .06, .85, .06, 0x3C4A4A);
      if (rd() > .55) for (let k = 0; k < 3; k++) cau(x + rd(w * .4, -w * .4), y + .55, m + quay * .8, rd(.9, .5), rd(.9, .6), .7, lay([0x5E9A55, 0x7DB465, 0x4B8653]));
    } else hop(x, y + .05, m + quay * .12, w * .8, .16, .3, 0xF2F0E8);
    if (rd() > .6) { hop(x + w * .34, y + 2.75, m + quay * .4, .95, .6, .5, 0xF7F7F2); }             // cục nóng điều hoà
  }
  // Tầng trệt: cửa hàng, mái hiên, biển hiệu
  hop(x, 1.5, m + quay * .02, w * .84, 2.8, .14, 0x4A6E7C);
  hop(x, .7, m + quay * .2, w * .7, 1, .3, 0xD8CDB6);
  const bat = dac_biet?.bat || lay(BAT), n = 6;
  for (let k = 0; k < n; k++) hop(x + (k - (n - 1) / 2) * w * .16, 3.02, m + quay * .95, w * .16, .09, 2, k % 2 ? 0xF7F5EE : bat, quay * .3);
  if (!dac_biet) hop(x, 3.85, m + quay * .16, w * .9, .85, .22, lay(BAT));
  // Mái: tường chắn, tum, bồn nước
  for (const s of [-1, 1]) hop(x + s * (w / 2 - .14), h + .4, g, .16, .8, d, mau);
  hop(x, h + .4, m - quay * .1, w - .12, .8, .16, mau); hop(x, h + .02, g, w - .5, .06, d - .4, 0xC9C6BC);
  if (rd() > .3) { hop(x - w * .1, h + 1.2, g - quay * d * .2, w * .62, 2.4, d * .3, 0xEFECE2); hop(x - w * .1, h + 2.5, g - quay * d * .2, w * .76, .14, d * .4, lay([0xB9554A, 0x5E86A6, 0x8A94A3]), quay * .13); }
  if (rd() > .25) { const zz = g + quay * d * .22; for (const s of [-1, 1]) hop(x + w * .1 + s * .55, h + .5, zz, .1, 1, .8, 0x7F8A8C); tru(x + w * .1, h + 1.5, zz, 1.15, 2, 1.15, 0xC9D3D6, 0, 0, Math.PI / 2); }
  if (rd() > .6) for (let k = 0; k < 4; k++) cau(x + rd(w * .4, -w * .4), h + .6, m - quay * rd(2, .6), 1, 1.1, 1, lay([0x5E9A55, 0x7DB465]));
}
function day_nha(x0, x1, z, quay, thap = 3, cao = 5, bo = []) {
  for (let x = x0; x < x1;) {
    const w = rd(5.6, 4), c = x + w / 2, tranh = bo.find(([a, b]) => c + w / 2 > a && c - w / 2 < b);
    if (tranh) { x = tranh[1]; continue; }
    nha(c, z, w, rd(14, 10), Math.round(rd(cao + .4, thap - .4)), quay); x += w;
  }
}
function chung_cu(x, z, w, d, tang, mau = 0xF1EFE8, vach = 0xC98F63) {
  const h = tang * 3.1;
  hop(x, h / 2, z, w, h, d, mau); hop(x, h + .7, z, w * .5, 1.8, d * .5, 0xE2DFD5);
  for (const s of [-1, 1]) hop(x + s * w * .32, h / 2, z + d / 2, w * .06, h, .7, vach);
  for (let i = 0; i < tang; i++) {
    const y = i * 3.1 + 1.7, n = Math.round(w / 3.4);
    for (let k = 0; k < n; k++) { const xx = x - w / 2 + (k + .5) * w / n; hop(xx, y, z + d / 2 + .02, w / n * .66, 1.7, .12, 0x6FA3BA); if ((k + i) % 2) hop(xx, y - .95, z + d / 2 + .5, w / n * .8, .9, 1, 0xFAF8F2); }
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) hop(x + s * (w / 2 + .02), y, z - d / 2 + (k + .5) * d / 3, .12, 1.6, d / 3 * .5, 0x6FA3BA);
  }
}
function cay(x, z, s = 1) {
  const c = lay([0x5B9A57, 0x6FA95E, 0x4F8C5A, 0x86B768]);
  tru(x, 1.3 * s, z, .35 * s, 2.6 * s, .35 * s, 0x7A5B43);
  for (let i = 0; i < 4; i++) cau(x + rd(.9, -.9) * s, (3.1 + rd(1.2)) * s, z + rd(.8, -.8) * s, rd(3, 2) * s, rd(2.5, 1.8) * s, rd(3, 2) * s, c);
}

// ---- Bảng chữ vẽ bằng canvas ----
function bang(chu, rong, cao, nen, mau, co = .62) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * cao / rong);
  const g = c.getContext('2d'); g.fillStyle = nen; g.fillRect(0, 0, c.width, c.height); g.fillStyle = mau; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `800 ${c.height * co}px Archivo, "Segoe UI", Arial, sans-serif`; g.fillText(chu, 256, c.height * .54, 480);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return new T.Mesh(new T.PlaneGeometry(rong, cao), new T.MeshLambertMaterial({map: t}));
}
const LOGO_A = new Path2D('M1 73 56 6H75L92 73H71L60 28 25 73ZM35 73 58 45 62 61 52 73Z'), LOGO_DRONE = new Path2D('M135 112 224 112 236 100 147 100ZM288 112 377 112 389 100 300 100ZM169 120 198 120 204 135.7 220 141.8 232 128 292 128 304 141.8 320 135.7 326 120 355 120 347 147.5 306 165 293 179.5 231 179.5 218 165 177 147.5ZM238.5 143.7 285.5 143.7 276 159.8 248 159.8ZM200.5 167.5 218 175 194.5 217 175 217ZM323.5 167.5 306 175 329.5 217 349 217Z'), LOGO_HOP = new Path2D('M222.3 189.7 252 189.7 252 217 262 211.6 272 217 272 189.7 301.7 189.7 301.7 252.5 222.3 252.5Z');
function bang_logo(rong, cao, nen = '#09192D', chu = '#FFFFFF') {       // biển có logo, vẽ lại bằng nét của tệp logo
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * cao / rong);
  const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const ve = () => {
    const h = c.height * .44, k = h / 67, d = h * 1.2 / 152.5, y = c.height / 2 + h / 2; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = nen; g.fillRect(0, 0, c.width, c.height);
    g.font = `800 ${h / .686}px Archivo, "Segoe UI", Arial, sans-serif`; g.textBaseline = 'alphabetic';
    const o = [254 * d, h * .2, g.measureText('Grab').width, 91 * k + h * .1, g.measureText('ir').width]; let x = (c.width - o.reduce((a, b) => a + b)) / 2;
    g.setTransform(d, 0, 0, d, x - 135 * d, c.height / 2 - 176.2 * d); g.fillStyle = chu; g.fill(LOGO_DRONE, 'evenodd'); g.fillStyle = '#FF6525'; g.fill(LOGO_HOP);
    x += o[0] + o[1]; g.setTransform(1, 0, -.11, 1, x, y); g.fillStyle = chu; g.fillText('Grab', 0, 0);
    x += o[2]; g.setTransform(k, 0, 0, k, x + h * .04, y - 73 * k); g.fillStyle = '#FF6525'; g.fill(LOGO_A, 'evenodd');
    x += o[3]; g.setTransform(1, 0, -.11, 1, x, y); g.fillStyle = chu; g.fillText('ir', 0, 0); t.needsUpdate = true;
  };
  ve(); document.fonts.load('800 40px Archivo', 'GrabAir').then(ve).catch(() => {});      // chữ tải xong thì vẽ lại
  return new T.Mesh(new T.PlaneGeometry(rong, cao), new T.MeshLambertMaterial({map: t}));
}
function o_dap(r) {                                            // ô đáp có chữ H
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#F6F7F3'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#FF6525'; g.lineWidth = 17; g.beginPath(); g.arc(128, 128, 103, 0, 7); g.stroke();
  g.strokeStyle = '#09192D'; g.lineWidth = 24; g.beginPath(); g.moveTo(94, 76); g.lineTo(94, 180); g.moveTo(162, 76); g.lineTo(162, 180); g.moveTo(94, 128); g.lineTo(162, 128); g.stroke();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.Mesh(new T.CircleGeometry(r, 40), new T.MeshLambertMaterial({map: t, transparent: true})); m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
  return m;
}

// ---- Drone: thân trắng, bốn vòng bảo vệ cánh, hộp cam ----
const mat = (mau, them) => new T.MeshLambertMaterial({color: mau, ...them});
function drone(co_hop) {
  const g = new T.Group(), trang = mat(0xFBFCFA), den = mat(0x27303B), them = (hinh, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new T.Mesh(hinh, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; g.add(o); return o; };
  const tron = new T.SphereGeometry(.5, 28, 18), khoi = HINH.hop;
  them(tron, trang, 0, 0, 0, 1.25, .72, 1.7); them(tron, trang, 0, .36, -.1, .55, .28, .55);
  for (const s of [-1, 1]) them(khoi, mat(CAM), s * .45, .15, .1, .07, .12, 1);                       // vệt cam hai bên thân
  them(tron, den, 0, -.1, .8, .5, .4, .3); tru_nho(0, .42, -.1, .3, .12);
  function tru_nho(x, y, z, r, h, m = den) { return them(HINH.tru, m, x, y, z, r, h, r); }
  g.canh = [];
  for (const [x, z] of [[-1.3, -1.05], [1.3, -1.05], [-1.3, 1.05], [1.3, 1.05]]) {
    const tay = them(khoi, den, x / 2, .05, z / 2, 1.75, .13, .17); tay.rotation.y = -Math.atan2(z, x);
    tru_nho(x, .12, z, .36, .42); tru_nho(x, .1, z, .38, .07, mat(CAM));
    const dia = them(new T.CircleGeometry(.95, 28), new T.MeshBasicMaterial({color: 0x27303B, transparent: true, opacity: .13, side: T.DoubleSide}), x, .36, z); dia.rotation.x = -Math.PI / 2; dia.castShadow = false;
    g.canh.push(them(khoi, den, x, .36, z, 1.85, .03, .13));
  }
  for (const s of [-1, 1]) { for (const z of [-.45, .45]) { const c = them(khoi, den, s * .72, -.7, z, .08, 1.25, .08); c.rotation.z = s * .3; } them(khoi, den, s * .92, -1.3, 0, .1, .1, 1.9); }
  g.hang = new T.Group(); g.hang.add(goi(.95)); g.hang.position.y = -.82; g.hang.visible = co_hop; g.add(g.hang);
  return g;
}
function goi(s) {                                              // kiện hàng màu cam, dây đai đen
  const g = new T.Group(), a = new T.Mesh(HINH.hop, mat(CAM)), b = new T.Mesh(HINH.hop, mat(0x2B323C));
  a.scale.set(s, s * .8, s); b.scale.set(s * 1.02, s * .82, s * .2); a.castShadow = true; g.add(a, b);
  return g;
}

// ---- Xe cộ: danh sách phần nhỏ, nhân ra nhiều chiếc ----
const XE_MAY = [['hop', 0, .62, 0, 1.25, .4, .42, 1], ['hop', .62, .95, 0, .16, .75, .5, 1], ['hop', -.25, .88, 0, .85, .16, .4, 0x2B3336], ['tru', .72, .32, 0, .64, .16, .64, 0x2B3336, Math.PI / 2], ['tru', -.6, .32, 0, .64, .16, .64, 0x2B3336, Math.PI / 2],
  ['hop', -.1, 1.38, 0, .42, .85, .56, 2], ['hop', .22, 1.5, 0, .6, .15, .6, 2], ['hop', .12, .95, 0, .55, .2, .52, 0x39424A], ['cau', .02, 2.05, 0, .52, .52, .52, 3]];
const O_TO = [['hop', 0, .85, 0, 4.2, .8, 1.85, 1], ['hop', -.2, 1.5, 0, 2.3, .7, 1.6, 0x5C8FA6], ['hop', -.2, 1.9, 0, 2.1, .12, 1.55, 1]].concat([[-1.3, .9], [1.3, .9], [-1.3, -.9], [1.3, -.9]].map(([x, z]) => ['tru', x, .4, z, .8, .3, .8, 0x23292B, Math.PI / 2]));
class Doan_xe {
  constructor(canh, kieu, n) {
    this.kieu = kieu; this.n = n; this.m = {};
    for (const k of ['hop', 'tru', 'cau']) { const so = kieu.filter(p => p[0] === k).length * n; if (so) { const m = new T.InstancedMesh(HINH[k], new T.MeshLambertMaterial(), so); m.castShadow = true; m.frustumCulled = false; canh.add(m); this.m[k] = m; } }
    this.nho = kieu.map(p => { tam.position.set(p[1], p[2], p[3]); tam.rotation.set(p[8] || 0, 0, 0); tam.scale.set(p[4], p[5], p[6]); tam.updateMatrix(); return tam.matrix.clone(); });
  }
  to_mau(i, bo) { const c = new T.Color(), d = {}; this.kieu.forEach(p => { const k = p[0]; d[k] ??= i * this.kieu.filter(q => q[0] === k).length; this.m[k].setColorAt(d[k]++, c.set(p[7] < 4 ? bo[p[7] - 1] : p[7])); }); }
  dat(i, x, z, quay) { tam.position.set(x, .06, z); tam.rotation.set(0, quay, 0); tam.scale.set(1.12, 1.12, 1.12); tam.updateMatrix(); const d = {}, a = this.t ??= new T.Matrix4(); this.kieu.forEach((p, j) => { const k = p[0]; d[k] ??= i * this.kieu.filter(q => q[0] === k).length; this.m[k].setMatrixAt(d[k]++, a.multiplyMatrices(tam.matrix, this.nho[j])); }); }
  xong() { for (const k in this.m) this.m[k].instanceMatrix.needsUpdate = true; }
}

// ---- Các mốc trong câu chuyện ----
const CUA_HANG = V(-38, 0, -6), TRUNG_TAM = V(-12, 0, -6), NOC = 17.2, DAP = V(-8.5, NOC + 1.7, -10.5), THANG = V(-21.2, 0, -5.6), TU = V(52, 0, -9), DAP_TU = V(52, 7.9, -9);
const DUONG_BO = new T.CatmullRomCurve3([V(-37, 0, -4.4), V(-35.6, 0, -2.9), V(-32, 0, -2.4), V(-27, 0, -2.4), V(-23, 0, -2.9), V(-20.6, 0, -4)]);
const DUONG_BAY = new T.CatmullRomCurve3([DAP, V(-8, 23, -10), V(-2, 28, -6.5), V(9, 29.5, .5), V(21, 29, 3.4), V(34, 26.5, .5), V(45, 20, -6), V(51, 14, -8.8), DAP_TU], false, 'centripetal');
const PHA = {lay: .07, chay: .27, len: .4, bay: .92};           // lấy hàng, chạy tới trung tâm, hàng lên nóc, bay
const kep = v => Math.min(1, Math.max(0, v)), em = t => t * t * (3 - 2 * t), phan = (u, a, b) => kep((u - a) / (b - a));

function tao(cv, cd = {}) {
  hat = 7;
  const nho = cd.nho ?? innerWidth < 760, may = new T.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'});
  may.setPixelRatio(Math.min(devicePixelRatio, nho ? 1.6 : 1.8)); may.shadowMap.enabled = true; may.shadowMap.type = T.PCFSoftShadowMap; may.setClearColor(TROI);
  const canh = new T.Scene(); canh.fog = new T.Fog(TROI, cd.suong?.[0] ?? 120, cd.suong?.[1] ?? 215);
  const quay = new T.PerspectiveCamera(26, 1, 5, 420);
  canh.add(new T.HemisphereLight(0xEAF6FF, 0xD9D6C4, 2.15));
  const nang = new T.DirectionalLight(0xFFF0D2, 2.5); nang.position.set(-46, 74, 52); nang.target.position.set(8, 0, -8); nang.castShadow = true;
  nang.shadow.mapSize.set(nho ? 2048 : 4096, nho ? 2048 : 4096); Object.assign(nang.shadow.camera, {left: -84, right: 84, top: 62, bottom: -52, near: 10, far: 210}); nang.shadow.bias = -.0006; nang.shadow.normalBias = .06; nang.shadow.radius = 3;
  canh.add(nang, nang.target);

  // Mặt đất, đường, vỉa hè
  const dat_nen = new T.Mesh(new T.PlaneGeometry(700, 500), mat(0xDCE5E4)); dat_nen.rotation.x = -Math.PI / 2; dat_nen.receiveShadow = true; canh.add(dat_nen);
  hop(0, .02, 0, 420, .06, 11.4, 0xA9B4B7); hop(0, .08, -7.4, 420, .2, 3.6, 0xE6E3DA); hop(0, .08, 7.6, 420, .2, 4, 0xE6E3DA);
  for (let x = -200; x < 200; x += 5) hop(x, .07, 0, 2.4, .04, .16, 0xF7F7F2);
  for (const x of [-52, 40]) { hop(x, .03, -60, 7, .06, 110, 0xA9B4B7); for (let k = -5; k <= 5; k++) hop(x + k * .62, .08, -4.2 + (x < 0 ? 0 : 0), .34, .04, 2.6, 0xF7F7F2); }
  hop(0, .03, -40, 420, .06, 7, 0xA9B4B7);

  // Dãy nhà sát đường, chừa chỗ cho các nơi chính
  const chua = [[-56.5, -47.5], [CUA_HANG.x - 2.9, CUA_HANG.x + 2.9], [-23, -.5], [8, 33.5], [36, 44], [44, 63]];
  day_nha(-120, 128, -9.4, 1, 3, 5, chua); day_nha(-120, 128, -35.6, -1, 3, 5, [[-56.5, -47.5], [8, 33], [36, 70]]);
  day_nha(-120, 128, -44.6, 1, 3, 6, [[-56.5, -47.5], [36, 44]]); day_nha(-110, 120, -72, 1, 4, 7, [[-56.5, -47.5], [36, 44]]);
  nha(CUA_HANG.x, -9.4, 5.6, 12, 3, 1, {tuong: 0xF6F4EC, bat: 0x2459AA});
  chung_cu(57, -31, 15, 13, 12); chung_cu(84, -58, 18, 14, 17, 0xE9EDEE, 0x7FA3AF); chung_cu(-78, -62, 18, 14, 15, 0xF3E9DA, 0xB9785A); chung_cu(10, -92, 20, 14, 18, 0xEDEFEA, 0x94A98F); chung_cu(-30, -100, 18, 14, 14, 0xF1EAE0, 0xC98F63);

  // Công viên có vùng cấm bay
  hop(20.7, .1, -20, 25, .16, 22, 0xB5D3A2); hop(20.7, .2, -20, 2.4, .06, 22, 0xE9E2CF); hop(20.7, .2, -20, 25, .06, 2.4, 0xE9E2CF); tru(20.7, .3, -20, 7, .3, 7, 0xE9E2CF); tru(20.7, .5, -20, 5, .3, 5, 0x9CCBDD);
  for (let i = 0; i < 26; i++) { const x = rd(32, 9.5), z = rd(-10.5, -30); if (Math.hypot(x - 20.7, z + 20) > 5 && Math.abs(x - 20.7) > 2 && Math.abs(z + 20) > 2) cay(x, z, rd(1.25, .8)); }
  const cam = new T.Mesh(new T.CylinderGeometry(12.6, 12.6, 33, 56, 1, true), new T.MeshBasicMaterial({color: 0xB0246F, transparent: true, opacity: .09, side: T.DoubleSide, depthWrite: false})); cam.position.set(20.7, 16.5, -18.5); canh.add(cam);
  for (const y of [.4, 11, 22, 33]) { const v = new T.Mesh(new T.TorusGeometry(12.6, .09, 6, 90), new T.MeshBasicMaterial({color: 0xB0246F, transparent: true, opacity: y === 33 ? .85 : .32})); v.rotation.x = Math.PI / 2; v.position.set(20.7, y, -18.5); canh.add(v); }

  // Trung tâm điều phối
  const tx = TRUNG_TAM.x + .4, rong = 20.6; hop(tx, 8, -17.4, rong, 16, 16, 0xF7F7F3);
  for (let i = 0; i < 4; i++) { hop(tx, i * 4 + 2.2, -9.36, rong - 2.4, 2.5, .16, i ? 0x5F9BB3 : 0x2A3646); for (let k = 0; k < 8; k++) hop(tx - 9.1 + k * 2.6, i * 4 + 2.2, -9.24, .22, 2.6, .18, 0xF7F7F3); hop(tx + rong / 2 + .02, i * 4 + 2.2, -17.4, .16, 2.4, 13, 0x5F9BB3); hop(tx, i * 4 + 4, -9.3, rong, .34, .5, i === 3 ? CAM : 0xE9ECF0); }
  hop(tx, 16.2, -17.4, rong + .4, .5, 16.4, XAM); hop(tx, 16.55, -17.4, rong - .4, .3, 15.6, 0xD9DDD8); hop(tx, 3.5, -8.4, rong * .5, .2, 2.4, XAM);
  for (let k = 0; k <= 16; k++) hop(tx - rong / 2 + .2 + k * (rong - .4) / 16, 17.3, -9.5, .09, 1.2, .09, 0xF7F7F3); hop(tx, 17.9, -9.5, rong - .3, .1, .1, 0xF7F7F3);
  hop(tx + 6.6, 18.6, -22.6, 6, 3.6, 3, 0xF7F7F3); hop(tx + 6.6, 18.6, -21.05, 5.2, 2.6, .12, 0x5F9BB3); hop(tx + 6.6, 20.5, -22.6, 6.3, .2, 3.3, CAM);
  const ten = bang_logo(9.4, 2.4); ten.position.set(tx, 5.6, -8.95); canh.add(ten); hop(tx, 5.6, -9.1, 9.8, 2.8, .2, DEM);
  const san = [[DAP.x, DAP.z - 2.4], [DAP.x - 8, DAP.z - 2.4], [DAP.x - 8, DAP.z - 9.4], [DAP.x, DAP.z - 9.4]]; DAP.z = san[0][1]; DUONG_BAY.points[0].copy(DAP); DUONG_BAY.points[1].z = -12.4; DUONG_BAY.updateArcLengths();
  san.forEach(([x, z], i) => { const o = o_dap(2.9); o.position.set(x, 16.76, z); canh.add(o); if (i === 1 || i === 2) { const d = drone(false); d.scale.setScalar(1.55); d.position.set(x, 16.76 + 2, z); d.rotation.y = i * .5; canh.add(d); } });
  // Thang kính đưa hàng lên nóc
  const kinh = new T.Mesh(new T.BoxGeometry(2.4, 18.6, 2.4), new T.MeshLambertMaterial({color: 0xBFE0EA, transparent: true, opacity: .34, depthWrite: false})); kinh.position.set(THANG.x - 1.6, 9.3, -10.6); canh.add(kinh);
  for (const [a, b] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) hop(THANG.x - 1.6 + a, 9.3, -10.6 + b, .16, 18.6, .16, XAM); hop(THANG.x - 1.6, 18.7, -10.6, 2.8, .3, 2.8, CAM);

  // Tủ nhận hàng
  const [ux, uz] = [TU.x, TU.z]; hop(ux, .2, uz, 9, .3, 6, 0xEFECE3); hop(ux, 3.1, uz, 4.6, 5.8, 2.5, XAM); hop(ux, 6.15, uz, 7, .34, 4.8, XAM); hop(ux, 6, uz + 2.42, 7.04, .1, .06, CAM); tru(ux, 6.5, uz, 5.8, .4, 5.8, 0xE8EBE6);
  const cua_o = []; for (let c = 0; c < 2; c++) for (let r = 0; r < 4; r++) { if (!c && r === 2) { hop(ux - 1.08, 3.95, uz + 1.3, 1.9, 1.2, .12, 0x1E2A2E); hop(ux - 1.08, 3.95, uz + 1.38, 1.4, .8, .06, 0xDCE9F7); continue; } const m = new T.Mesh(HINH.hop, mat(0xF7F8F5)); m.scale.set(1.98, 1.26, .14); m.position.set(ux - 1.08 + c * 2.16, 1.15 + r * 1.4, uz + 1.3); m.castShadow = true; canh.add(m); cua_o.push(m); hop(ux - .3 + c * 2.16, 1.15 + r * 1.4, uz + 1.42, .1, .4, .08, 0x46535A); }
  const od = o_dap(2.75); od.position.set(ux, 6.72, uz); canh.add(od); hop(ux + 4.1, 6.4, uz + .6, 2.2, .1, 2.6, 0x24406B, .2, 0, -.45);
  const o_nhan = cua_o[4], den_o = new T.Mesh(HINH.hop, new T.MeshBasicMaterial({color: 0xFF7A2E, transparent: true, opacity: 0})); den_o.scale.set(2.16, 1.42, .1); den_o.position.copy(o_nhan.position); den_o.position.z -= .05; canh.add(den_o);
  for (const [x, z] of [[46, -8], [58.6, -8.4], [60.5, -13], [46.4, -15], [48, -18]]) cay(x, z, 1);
  hop(53, .1, -14, 19, .14, 10, 0xE9E5DA);

  // Biển nhà thuốc
  const bien = bang('Nhà thuốc', 5, 1.15, '#2459AA', '#FFFFFF', .74); bien.position.set(CUA_HANG.x, 4.05, -9); canh.add(bien); hop(CUA_HANG.x, 4.05, -9.14, 5.2, 1.35, .22, 0x2459AA);
  hop(CUA_HANG.x + 3.1, 6.4, -8.4, .22, 2, .7, 0x2459AA); hop(CUA_HANG.x + 3.1, 6.4, -8.4, .22, .7, 2, 0x2459AA);

  // Cây, đèn, cột điện và dây điện
  for (let x = -118; x < 124; x += rd(11, 7)) { if (Math.abs(x - CUA_HANG.x) > 5 && (x < -24 || x > 1) && !(x > 34 && x < 62) && Math.abs(x + 52) > 5) cay(x, -7.6, rd(.95, .7)); if (rd() > .45 && !(x > -62 && x < -22) && !(x > 38 && x < 70)) cay(x + 3, 8.6, rd(.95, .7)); }
  for (let i = 0; i < 60; i++) { const x = rd(150, -140), z = rd(34, 12); if (x > -62 && x < 76 && (z > 17 || x < -20 || x > 38)) continue; /* chừa chỗ cho máy quay */ cay(x, z, rd(1.4, .9)); }
  const cot = []; for (let x = -116; x < 126; x += 22) { tru(x, 5.6, 6.6, .36, 11.2, .36, 0xB4B8B4); hop(x, 10.4, 6.6, .16, .16, 2.4, 0x7E8685); hop(x, 9.5, 6.6, .16, .16, 1.8, 0x7E8685); cot.push(x); }
  const day = []; for (let i = 0; i + 1 < cot.length; i++) for (const [y, z] of [[10.5, 5.5], [10.5, 7.7], [10.5, 6.6], [9.6, 5.8], [9.6, 7.4]]) for (let k = 0; k < 10; k++) for (const s of [k, k + 1]) { const t = s / 10; day.push(cot[i] + t * 22, y - 4 * t * (1 - t) * 1.1, z); }
  const gd = new T.BufferGeometry(); gd.setAttribute('position', new T.Float32BufferAttribute(day, 3)); canh.add(new T.LineSegments(gd, new T.LineBasicMaterial({color: 0x3F4B4C, transparent: true, opacity: .55})));
  dung_kho(canh);

  // Dòng xe đông, nhích từng chút
  const N = nho ? 80 : 150, xm = new Doan_xe(canh, XE_MAY, N), xe = [], ot = new Doan_xe(canh, O_TO, 11), oto = [];
  const AO = [0xE7ECEF, 0x3F6F9E, 0x8A9BA8, 0xC9D1DC, 0x5E6B78, 0xB7465A, 0xD8C9A3], MU = [0xF4F4F0, 0x3E6EA0, 0xB0384B, 0x30393D, 0xE2D36B, 0x7C93B5];
  for (let i = 0; i < 11; i++) { const xuoi = i % 2; oto.push({x: -112 + i * 21 + rd(6), z: xuoi ? 1.7 : -3.4, xuoi}); ot.to_mau(i, [lay([0xF2F2EE, 0xB9C2C6, 0x39444A, 0xA33B3F, 0x3B5F86])]); }
  for (let i = 0; i < N; i++) { const xuoi = rd() > .42; xe.push({x: rd(125, -115), z: xuoi ? rd(5, .7) : rd(-1, -2.1), xuoi, v: rd(1.2, .7), p: rd(6.3)}); xm.to_mau(i, [lay([0xC23B3B, 0x2D3F4A, 0xE9ECEC, 0x3B6EA5, 0x7D8B91]), lay(AO), lay(MU)]); }
  // Shipper của mình
  const sp = new T.Group(); for (const p of XE_MAY) { const m = new T.Mesh(HINH[p[0]], mat(p[7] === 1 ? 0xF4F6F9 : p[7] === 2 ? CAM : p[7] === 3 ? 0xFBFCFA : p[7])); m.position.set(p[1], p[2], p[3]); m.rotation.x = p[8] || 0; m.scale.set(p[4], p[5], p[6]); m.castShadow = true; sp.add(m); }
  const goi_sp = goi(.95); goi_sp.position.set(-.85, 1.45, 0); sp.add(goi_sp); sp.scale.setScalar(1.6); canh.add(sp);
  const goi_le = goi(1.5); canh.add(goi_le);
  const dr = drone(true); dr.scale.setScalar(1.75); canh.add(dr);

  // Vệt đường đi: gạch cam dưới đất, chấm xanh dương trên trời
  const ve_vet = (duong, n, hinh, mau, y) => { const m = new T.InstancedMesh(hinh, new T.MeshBasicMaterial({color: mau}), n); for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = duong.getPointAt(t), h = duong.getTangentAt(t); tam.position.copy(p); tam.position.y += y; tam.rotation.set(0, -Math.atan2(h.z, h.x), 0); tam.scale.set(1, 1, 1); tam.updateMatrix(); m.setMatrixAt(i, tam.matrix); } m.frustumCulled = false; canh.add(m); return m; };
  const vet_bo = ve_vet(DUONG_BO, 9, new T.BoxGeometry(1.25, .1, .42), CAM, .16), vet_bay = ve_vet(DUONG_BAY, 58, new T.SphereGeometry(.2, 10, 8), BAY, -.2);

  // Nhìn từ xa thì khó biết drone ở trước hay trong vùng cấm, nên chiếu đường bay xuống đất (chỉ khi cd.chieu_dat)
  let vet_dat = null, day_roi = null;
  if (cd.chieu_dat) {
    const phang = new T.CatmullRomCurve3(DUONG_BAY.getSpacedPoints(60).map(p => V(p.x, 0, p.z)).filter(p => p.x > .5 && p.x < 46));
    vet_dat = ve_vet(phang, 26, new T.BoxGeometry(1.15, .12, .5), BAY, .3); vet_dat.dau = .5; vet_dat.cuoi = 46;
    day_roi = new T.Mesh(new T.BoxGeometry(.14, 1, .14), new T.MeshBasicMaterial({color: BAY, transparent: true, opacity: .55})); canh.add(day_roi);
  }
  const nhin = V(0, 0, 0), h = V(0, 0, 0);
  let truoc = 0, dem = 0;
  may.shadowMap.autoUpdate = false;                            // bóng đổ rất tốn, ba khung hình mới vẽ lại một lần
  function ve(u, mq, gio = performance.now() / 1000) {
    const dt = Math.min(.05, Math.max(0, gio - truoc)); truoc = gio;
    // Xe đông: lúc đi lúc dừng
    xe.forEach((c, i) => { c.x += (c.xuoi ? 1 : -1) * c.v * 1.5 * Math.max(0, Math.sin(gio * .7 + c.p + c.x * .06) + .35) * dt; if (c.x > 126) c.x = -116; if (c.x < -116) c.x = 126; xm.dat(i, c.x, c.z, c.xuoi ? 0 : Math.PI); });
    oto.forEach((c, i) => { c.x += (c.xuoi ? 1 : -1) * 1.1 * Math.max(0, Math.sin(gio * .7 + c.x * .06) + .35) * dt; if (c.x > 126) c.x = -116; if (c.x < -116) c.x = 126; ot.dat(i, c.x, c.z, c.xuoi ? 0 : Math.PI); }); xm.xong(); ot.xong();

    // Chặng 1: shipper
    const s = em(phan(u, PHA.lay, PHA.chay)), p = DUONG_BO.getPointAt(s); DUONG_BO.getTangentAt(s, h);
    sp.position.set(p.x, .1, p.z); sp.rotation.y = -Math.atan2(h.z, h.x); goi_sp.visible = u >= PHA.lay * .6 && u < PHA.chay + .015;
    vet_bo.count = Math.round(9 * s);
    // Chặng 2: hàng vào thang, lên nóc, gắn vào drone
    const l = phan(u, PHA.chay + .015, PHA.len), tx1 = THANG.x - 1.6; goi_le.visible = (l > 0 && l < 1) || (u < PHA.lay * .6) || (u > PHA.bay + .022 && u < .985);
    if (u < PHA.lay * .6) goi_le.position.set(-37.4, .9 + .7, -7.6);
    else if (l < .18) goi_le.position.set(tx1 + (1 - l / .18) * 1.4, 1.4, -10.6 + (1 - l / .18) * 5);
    else if (l < .68) goi_le.position.set(tx1, 1.4 + em(phan(l, .18, .68)) * 16.3, -10.6);
    else if (l < 1) { const k = em(phan(l, .68, 1)); goi_le.position.set(tx1 + (DAP.x - tx1) * k, 17.7, -10.6 + (DAP.z + 10.6) * k); }
    // Chặng 3: drone
    const b = phan(u, PHA.len + .01, PHA.bay), t = em(b), q = DUONG_BAY.getPointAt(t), toi = u > PHA.bay + .02;
    DUONG_BAY.getTangentAt(Math.min(.97, Math.max(.05, t)), h);
    dr.position.copy(q); if (b > 0 && b < 1) dr.position.y += Math.sin(gio * 2.2) * .12; dr.rotation.set(0, Math.atan2(h.x, h.z), 0); dr.hang.visible = l >= 1 && !toi;
    const quayc = b > 0 && b < 1; dr.canh.forEach((c, i) => { c.rotation.y = quayc ? gio * 40 * (i % 2 ? 1 : -1) : i; });
    vet_bay.count = Math.round(58 * t);
    if (vet_dat) { const k = kep((q.x - vet_dat.dau) / (vet_dat.cuoi - vet_dat.dau)); vet_dat.count = Math.round(26 * k); day_roi.visible = k > 0 && k < 1; day_roi.scale.y = Math.max(.1, q.y - 2.6); day_roi.position.set(q.x, (q.y - 2.6) / 2, q.z); }
    // Chặng 4: hàng xuống ô tủ, đèn cam, cửa mở
    const r = phan(u, PHA.bay + .022, .985); if (r > 0 && r < 1) goi_le.position.set(ux + 1.08 * em(r), 6.2 - em(r) * 3.6, uz + 1.9);
    den_o.material.opacity = phan(u, .975, .99); o_nhan.rotation.y = 1.5 * em(phan(u, .985, 1)); o_nhan.position.x = ux + 1.08 + .99 * (1 - Math.cos(o_nhan.rotation.y)); o_nhan.position.z = uz + 1.3 + .99 * Math.sin(o_nhan.rotation.y);

    quay.position.set(...mq.o); nhin.set(...mq.nhin); quay.fov = mq.goc ?? 26; quay.updateProjectionMatrix(); quay.lookAt(nhin);
    if (mq.lech) quay.setViewOffset(R, C, mq.lech[0] * R, mq.lech[1] * C, R, C); else quay.clearViewOffset();
    may.shadowMap.needsUpdate = dem++ % 3 === 0; may.render(canh, quay);
  }
  let R = 1, C = 1;
  function co() { R = cv.clientWidth || 1; C = cv.clientHeight || 1; may.setSize(R, C, false); quay.aspect = R / C; }
  co();
  return {ve, co, cho: {shipper: () => sp.position, drone: () => dr.position}, may, chieu: (x, y, z) => { h.set(x, y, z).project(quay); return [(h.x + 1) / 2 * R, (1 - h.y) / 2 * C]; }};
}
window.Canh = {tao, PHA};
})();
