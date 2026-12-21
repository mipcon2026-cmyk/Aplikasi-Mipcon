// Pustaka kartun 2D untuk adegan "cerita": latar, pemeran, benda, gelembung.
// Dipakai di stage-keuangan.html (kanvas global `ctx`, `MOUTH`, `FPS`, `VERT`, `W`, `H`) dan dibaca build.js (validasi & suara).
// Koordinat desain: tinggi 1080, lebar 1920 (landscape) atau 1080 (vertikal). Pemeran: kaki di (0,0), tinggi ±790.

const SUARA_PEMERAN = {
  dimas: { nama: 'id-ID-Chirp3-HD-Puck' },
  rani: { nama: 'id-ID-Chirp3-HD-Kore' },
  sales: { nama: 'id-ID-Chirp3-HD-Fenrir' },
  bang: { nama: 'id-ID-Chirp3-HD-Charon' },
};
const KARTUN = {
  latar: ['dealer', 'kantor', 'kos', 'hp', 'loket', 'sekolah', 'rumah', 'warung', 'bank', 'toko', 'jalan'],
  pemeran: Object.keys(SUARA_PEMERAN),
  ekspresi: ['netral', 'senang', 'senyum', 'kaget', 'bingung', 'sedih', 'mikir', 'panik'],
  pose: ['diam', 'kaget', 'tunjuk', 'pinggang', 'hp', 'mikir', 'sorak', 'dadah'],
  benda: ['motor', 'papan', 'uang', 'dompet', 'kalender', 'label', 'notif', 'tagihan', 'celengan'],
};
if (typeof module !== 'undefined') module.exports = { SUARA_PEMERAN, KARTUN };

const INK = '#1A1A1A', MERAH = '#E63946', HIJAU = '#2A9D8F', KUNING = '#FFD23F';
const KWARNA = { red: MERAH, green: HIJAU, gold: '#E9A23B', blue: '#3A86C8', purple: '#7B6CD9' };
const kcol = c => KWARNA[c] || c || MERAH;

// ---------- primitif ----------
const _P = new Map();
const P2 = d => { let p = _P.get(d); if (!p) { p = new Path2D(d); _P.set(d, p); } return p; };
function kpaint(fill, sw, stroke = INK) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (sw) { ctx.lineWidth = sw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
function kpath(d, fill, sw = 7, stroke = INK) {
  const p = P2(d);
  if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
  if (sw) { ctx.lineWidth = sw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(p); }
}
function kell(x, y, rx, ry, fill, sw = 7) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); kpaint(fill, sw); }
function krect(x, y, w, h, r, fill, sw = 7) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); kpaint(fill, sw); }
function kline(x1, y1, x2, y2, sw = 7, color = INK) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); kpaint(null, sw, color); }
function ktext(s, x, y, size, color = INK, o = {}) {
  ctx.font = `${o.w || 900} ${size}px Inter, "Noto Color Emoji"`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  if (o.maxW) { const m = ctx.measureText(s).width; if (m > o.maxW) { size *= o.maxW / m; ctx.font = `${o.w || 900} ${size}px Inter, "Noto Color Emoji"`; } }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
  return size;
}
// teks dengan bagian *merah*: "Total *Rp42 juta?!*"
function ktextMerah(s, x, y, size, maxW) {
  const parts = s.split('*'); ctx.font = `900 ${size}px Inter, "Noto Color Emoji"`;
  let w = parts.reduce((a, p) => a + ctx.measureText(p).width, 0);
  if (maxW && w > maxW) { size *= maxW / w; ctx.font = `900 ${size}px Inter, "Noto Color Emoji"`; w = parts.reduce((a, p) => a + ctx.measureText(p).width, 0); }
  let cx = x - w / 2; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  parts.forEach((p, i) => { ctx.fillStyle = i % 2 ? MERAH : INK; ctx.fillText(p, cx, y); cx += ctx.measureText(p).width; });
  return w;
}
function pil(s, x, y, warna) { // label angka di bawah benda
  ctx.font = '900 44px Inter, "Noto Color Emoji"'; const w = Math.min(ctx.measureText(s).width + 56, 420);
  krect(x - w / 2, y - 38, w, 76, 38, '#fff', 6); ktext(s, x, y + 2, 44, warna, { maxW: w - 36 });
}
const kback = x => { x = Math.max(0, Math.min(1, x)); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

// ---------- latar ----------
// Tiap latar: (w, top, bottom) menggambar dinding (sampai y=620) & lantai. top/bottom = batas yang harus tertutup.
function lantai(w, bottom, warna, garis) {
  ctx.fillStyle = warna; ctx.fillRect(0, 620, w, bottom - 620);
  ctx.strokeStyle = garis; ctx.lineWidth = 3;
  for (const y of [700, 800, 920, 1060]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  for (let i = -4; i <= 4; i++) { const x0 = w / 2 + i * 400; ctx.beginPath(); ctx.moveTo(x0, 620); ctx.lineTo(w / 2 + i * 1150, 1080); ctx.stroke(); }
  ctx.fillStyle = INK; ctx.fillRect(0, 606, w, 16);
}
const LATAR = {
  dealer(w, top, bottom, sc) {
    ctx.fillStyle = '#FFF3D1'; ctx.fillRect(0, top, w, 620 - top);
    lantai(w, bottom, '#ECE6D8', '#DDD5C3');
    const g = ctx.createLinearGradient(0, 200, 0, 580); g.addColorStop(0, '#CFE9F7'); g.addColorStop(1, '#EAF6FC');
    krect(70, 200, w - 140, 380, 8, g, 8);
    for (let x = 70 + (w - 140) / 4; x < w - 80; x += (w - 140) / 4) kline(x, 200, x, 580, 6);
    for (let x = 140; x < w - 200; x += 460) kline(x, 520, x + 110, 270, 14, 'rgba(255,255,255,.7)');
    const sp = (sc && sc.spanduk) || 'PROMO AKHIR TAHUN', sw = Math.min(720, w * 0.62);
    krect(w - sw - 70, 50, sw, 110, 14, MERAH, 6);
    ktext(sp, w - 70 - sw / 2, 107, 56, '#fff', { maxW: sw - 50 });
  },
  kantor(w, top, bottom) {
    ctx.fillStyle = '#E4EEF2'; ctx.fillRect(0, top, w, 620 - top);
    lantai(w, bottom, '#D9D2C3', '#C9C0AE');
    const ww = Math.min(900, w * 0.6), wx = w / 2 - ww / 2;
    krect(wx, 170, ww, 360, 8, '#BFE3F5', 8);
    const bld = [[0.05, 0.55, 0.16], [0.24, 0.3, 0.14], [0.41, 0.48, 0.18], [0.62, 0.22, 0.13], [0.78, 0.42, 0.17]];
    ctx.save(); ctx.beginPath(); ctx.rect(wx, 170, ww, 360); ctx.clip();
    for (const [fx, fh, fw] of bld) { krect(wx + ww * fx, 530 - 360 * fh, ww * fw, 360 * fh + 20, 0, '#8FB3C7', 5);
      for (let y = 530 - 360 * fh + 25; y < 520; y += 45) for (let x = wx + ww * fx + 18; x < wx + ww * (fx + fw) - 20; x += 36) { ctx.fillStyle = '#E8F6FF'; ctx.fillRect(x, y, 16, 22); } }
    ctx.restore();
    kline(w / 2, 170, w / 2, 530, 6);
    kell(w - 160, 170, 62, 62, '#fff', 7); kline(w - 160, 170, w - 160, 130, 6); kline(w - 160, 170, w - 130, 185, 6);
    krect(60, 300, 120, 160, 6, '#fff', 6); ctx.fillStyle = MERAH; ctx.fillRect(63, 303, 114, 34);
    for (let i = 0; i < 4; i++) kline(80, 370 + i * 25, 160, 370 + i * 25, 4, '#B8B8B8');
    krect(w - 250, 470, 90, 100, 10, '#C0703F', 6);
    for (const [dx, dy] of [[-40, -90], [0, -130], [40, -90], [-20, -60], [25, -55]]) kell(w - 205 + dx, 470 + dy, 34, 50, '#4CAF7A', 5);
  },
  kos(w, top, bottom) {
    ctx.fillStyle = '#FCE3D0'; ctx.fillRect(0, top, w, 620 - top);
    ctx.fillStyle = '#C89F73'; ctx.fillRect(0, 620, w, bottom - 620);
    ctx.strokeStyle = '#A98258'; ctx.lineWidth = 4;
    for (let y = 680; y < bottom; y += 70) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.fillRect(0, 606, w, 16);
    krect(w * 0.12, 180, 300, 260, 6, '#BFE3F5', 8);
    kline(w * 0.12 + 150, 180, w * 0.12 + 150, 440, 6); kline(w * 0.12, 310, w * 0.12 + 300, 310, 6);
    kpath(`M${w * 0.12 - 20} 165 L${w * 0.12 + 60} 165 Q${w * 0.12 + 40} 300 ${w * 0.12 + 60} 460 L${w * 0.12 - 20} 460 Z`, '#E07A5F', 6);
    krect(w * 0.6, 200, 200, 270, 4, '#fff', 6); kell(w * 0.6 + 100, 300, 55, 55, KUNING, 5); ktext('HEMAT!', w * 0.6 + 100, 420, 34, MERAH);
    krect(w - 420, 470, 460, 160, 18, '#fff', 7); krect(w - 420, 520, 460, 110, 12, '#7FB3D5', 7); krect(w - 400, 440, 150, 70, 30, '#fff', 6);
  },
  hp(w, top, bottom) {
    ctx.fillStyle = KUNING; ctx.fillRect(0, top, w, bottom - top);
    ctx.save(); ctx.translate(w / 2, 560); ctx.fillStyle = 'rgba(255,255,255,.28)';
    for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1400, -120); ctx.lineTo(1400, 120); ctx.fill(); }
    ctx.restore();
    const pw = 560, ph = 1000, px = w / 2 - pw / 2, py = 60;
    krect(px, py, pw, ph, 60, INK, 0); krect(px + 22, py + 70, pw - 44, ph - 120, 18, '#F7F7F7', 0);
    krect(w / 2 - 70, py + 22, 140, 26, 13, '#333', 0);
    ktext('21:47', px + 70, py + 95, 26, '#333', { w: 700 });
  },

  loket(w, top, bottom, sc) { // kantor layanan / pembayaran (pajak kendaraan, BPJS, dll.)
    ctx.fillStyle = '#E3EFE6'; ctx.fillRect(0, top, w, 620 - top);
    lantai(w, bottom, '#E2E2DC', '#CFCFC6');
    const sp = (sc && sc.spanduk) || 'PEMBAYARAN PAJAK KENDARAAN', bw = Math.min(1100, w * 0.9);
    krect(w / 2 - bw / 2, 40, bw, 90, 10, '#2F6E5A', 6); ktext(sp, w / 2, 87, 46, '#fff', { maxW: bw - 40 });
    const n = w > 1500 ? 3 : 2, lw = (w - 160) / n;
    for (let i = 0; i < n; i++) { const x = 80 + i * lw;
      krect(x + 20, 190, lw - 40, 260, 8, '#CDE8F5', 7); kline(x + lw / 2, 190, x + lw / 2, 450, 5);
      krect(x + lw / 2 - 90, 160, 180, 56, 10, KUNING, 5); ktext('LOKET ' + (i + 1), x + lw / 2, 189, 30, INK); }
    krect(0, 450, w, 170, 0, '#B98B5E', 7); kline(0, 480, w, 480, 5, '#8E6A45');
    krect(w - 330, 250, 250, 120, 10, INK, 0); ktext('ANTRIAN', w - 205, 280, 26, '#fff'); ktext('A-27', w - 205, 335, 56, '#FF5A5A');
  },
  sekolah(w, top, bottom, sc) { // ruang kelas; spanduk = tulisan di papan tulis
    ctx.fillStyle = '#FFF1D6'; ctx.fillRect(0, top, w, 620 - top);
    lantai(w, bottom, '#D8C7A8', '#C4B08C');
    const bw = Math.min(980, w * 0.78); krect(w / 2 - bw / 2, 150, bw, 360, 10, '#2E5E4E', 10);
    ctx.strokeStyle = '#8B5E3C'; ctx.lineWidth = 14; ctx.strokeRect(w / 2 - bw / 2, 150, bw, 360);
    [].concat((sc && sc.spanduk) || ['Daftar ulang', 'tahun ajaran baru']).slice(0, 3).forEach((l, i) => ktext(l, w / 2, 240 + i * 95, 58, '#F4F1DE', { w: 700, maxW: bw - 80 }));
    kell(110, 140, 52, 52, '#fff', 7); kline(110, 140, 110, 105, 6); kline(110, 140, 135, 152, 6);
    if (w > 1500) { krect(w - 230, 200, 150, 270, 6, '#BFE3F5', 7); kline(w - 155, 200, w - 155, 470, 5); }
  },
  rumah(w, top, bottom, sc) { // ruang tamu keluarga; sc.lebaran = hiasan ketupat
    ctx.fillStyle = '#D9EEE9'; ctx.fillRect(0, top, w, 620 - top);
    ctx.fillStyle = '#B5835A'; ctx.fillRect(0, 620, w, bottom - 620);
    ctx.strokeStyle = '#9A6C46'; ctx.lineWidth = 4; for (let y = 690; y < bottom; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.fillRect(0, 606, w, 16);
    krect(w / 2 - 110, 170, 220, 160, 6, '#F6E7C1', 8); kell(w / 2, 250, 45, 45, '#E9A23B', 5);
    krect(w / 2 - 330, 420, 660, 150, 30, '#C0504D', 7); krect(w / 2 - 360, 470, 70, 150, 20, '#A8423F', 7); krect(w / 2 + 290, 470, 70, 150, 20, '#A8423F', 7);
    krect(w / 2 - 300, 520, 600, 70, 16, '#D3625E', 6);
    if (sc && sc.lebaran) {
      for (let i = 0; i < 5; i++) { const x = w * (0.12 + i * 0.19), y = 120 + (i % 2) * 40;
        kline(x, top, x, y - 45, 4); kpath(`M${x} ${y - 45} L${x + 40} ${y} L${x} ${y + 45} L${x - 40} ${y} Z`, '#5FAE5A', 5); kline(x - 20, y - 22, x + 20, y + 22, 4, '#3E7D3A'); }
      ktext((sc.spanduk) || 'Selamat Hari Raya', w / 2, 380, 44, '#2F6E5A', { maxW: w * 0.6 });
    }
  },
  warung(w, top, bottom, sc) { // warung/kedai (UMKM); spanduk = nama warung
    ctx.fillStyle = '#FFF6E0'; ctx.fillRect(0, top, w, 620 - top);
    lantai(w, bottom, '#E3D5BF', '#CDBDA3');
    for (let x = 0, i = 0; x < w; x += 120, i++) kpath(`M${x} 40 L${x + 120} 40 L${x + 120} 150 Q${x + 60} 185 ${x} 150 Z`, i % 2 ? '#fff' : MERAH, 5);
    const nm = (sc && sc.spanduk) || 'KEDAI KOPI'; krect(w / 2 - 260, 190, 520, 90, 12, INK, 0); ktext(nm, w / 2, 237, 50, KUNING, { maxW: 480 });
    krect(80, 300, 260, 220, 10, '#3B3B3B', 7); ktext('MENU', 210, 335, 34, '#fff');
    for (let i = 0; i < 3; i++) kline(110, 380 + i * 45, 310, 380 + i * 45, 5, '#bbb');
    krect(0, 470, w, 150, 0, '#A0522D', 7);
    for (let i = 0; i < 6; i++) { const x = w * 0.5 + i * 95 - 140; if (x < w - 60) { krect(x, 395, 70, 75, 12, '#E8F4F8', 5); krect(x + 8, 425, 54, 40, 6, ['#F4A261', '#7BC67E', '#E9C46A'][i % 3], 0); } }
  },
  bank(w, top, bottom) {
    ctx.fillStyle = '#E6ECF5'; ctx.fillRect(0, top, w, 620 - top);
    lantai(w, bottom, '#E4E1DA', '#D0CCC2');
    for (let x = 140; x < w; x += 360) krect(x, 120, 60, 420, 8, '#F7F7F7', 6);
    krect(w / 2 - 300, 160, 600, 90, 10, '#2B4C7E', 6); ktext('TELLER', w / 2, 207, 50, '#fff');
    krect(w / 2 - 420, 300, 840, 180, 8, '#CDE8F5', 7); kline(w / 2, 300, w / 2, 480, 5);
    krect(0, 470, w, 150, 0, '#8A9BB5', 7);
  },
  toko(w, top, bottom, sc) { // toko/mal saat promo; spanduk = tulisan diskon
    ctx.fillStyle = '#FDEBEC'; ctx.fillRect(0, top, w, 620 - top);
    lantai(w, bottom, '#EDE7E3', '#DDD3CD');
    const C3 = ['#F4A261', '#7BC67E', '#5DADE2', '#E9C46A', '#B39DDB'];
    for (let r = 0; r < 3; r++) { const y = 200 + r * 130; krect(60, y + 100, w - 120, 18, 4, '#8B5E3C', 5);
      for (let x = 90, i = r; x < w - 160; x += 130, i++) krect(x, y + 20 + (i % 2) * 15, 100, 80 - (i % 2) * 15, 8, C3[i % 5], 5); }
    const sp = (sc && sc.spanduk) || 'DISKON 50%'; ctx.save(); ctx.translate(w / 2, 100); ctx.rotate(-0.03);
    krect(-300, -55, 600, 110, 16, MERAH, 7); ktext(sp, 0, 3, 64, '#fff', { maxW: 560 }); ctx.restore();
  },
  jalan(w, top, bottom, sc) { // luar ruangan / perjalanan mudik
    const g = ctx.createLinearGradient(0, top, 0, 620); g.addColorStop(0, '#8ECDF0'); g.addColorStop(1, '#D8F0FB'); ctx.fillStyle = g; ctx.fillRect(0, top, w, 620 - top);
    for (const [x, y, r] of [[0.15, 160, 60], [0.22, 150, 75], [0.7, 120, 55], [0.78, 130, 70]]) kell(w * x, y, r * 1.6, r * 0.8, '#fff', 0);
    kpath(`M0 620 L${w * 0.25} 430 L${w * 0.45} 620 Z`, '#7FB77E', 6); kpath(`M${w * 0.35} 620 L${w * 0.62} 380 L${w * 0.9} 620 Z`, '#6AA56A', 6);
    ctx.fillStyle = '#6B6B6B'; ctx.fillRect(0, 620, w, bottom - 620); ctx.fillStyle = INK; ctx.fillRect(0, 606, w, 16);
    for (let x = 40; x < w; x += 220) { ctx.fillStyle = '#F4F1DE'; ctx.fillRect(x, 1000, 120, 16); }
    if (sc && sc.spanduk) { kline(w / 2, 230, w / 2, 620, 12); krect(w / 2 - 180, 110, 360, 120, 10, '#2F6E5A', 7); ktext(sc.spanduk, w / 2, 172, 44, '#fff', { maxW: 330 }); }
  },
};
const HP_LAYAR = { x0: -238, y0: 190, w: 476 }; // area notifikasi pada latar hp (relatif tengah)

// ---------- pemeran ----------
const CAST = {
  dimas: { kulit: '#D9A066', rambut: 'cepak', atas: 'jaket', warna: HIJAU, celana: '#2B3A55' },
  rani: { kulit: '#E3B184', rambut: 'hijab', hijab: '#F4A261', atas: 'blus', warna: '#457B9D', celana: '#3D3D4E' },
  sales: { kulit: '#C98E5A', rambut: 'rapi', atas: 'kemeja', warna: '#FFFFFF', dasi: MERAH, celana: '#26282C' },
  bang: { kulit: '#B9804F', rambut: 'cepak', kacamata: true, atas: 'kaos', warna: KUNING, celana: '#6B4F3A' },
};
const LENGAN = { // posisi kontrol siku & tangan untuk lengan sisi kanan (+x); sisi kiri dicerminkan
  turun: [118, -440, 112, -318], pinggang: [178, -430, 98, -352], pipi: [172, -405, 52, -648], tunjuk: [175, -520, 255, -540],
  angkat: [165, -620, 140, -792], hp: [150, -400, 42, -470], dagu: [140, -410, 28, -612],
};
const POSE = { diam: ['turun', 'turun'], kaget: ['pipi', 'pipi'], tunjuk: ['turun', 'tunjuk'], pinggang: ['pinggang', 'pinggang'],
  hp: ['turun', 'hp'], mikir: ['pinggang', 'dagu'], sorak: ['angkat', 'angkat'], dadah: ['turun', 'angkat'] };

function lengan(c, nama, sisi) {
  const [cx, cy, hx, hy] = LENGAN[nama] || LENGAN.turun, s = sisi;
  const d = `M${92 * s} -535 Q${cx * s} ${cy} ${hx * s} ${hy}`;
  kpath(d, null, 56); kpath(d, null, 42, c.warna);
  if (nama === 'hp') { krect(hx * s - 26, hy - 70, 52, 88, 8, INK, 0); krect(hx * s - 20, hy - 62, 40, 66, 5, '#9AD1F0', 0); }
  kell(hx * s, hy, 23, 23, c.kulit, 6);
  if (nama === 'tunjuk') kline(hx * s + 22 * s, hy - 4, hx * s + 52 * s, hy - 10, 14, c.kulit);
}

function wajah(eks, m, kedip) {
  const mata = (r = 7) => kedip ? (kline(-34, -3, -16, -3, 6), kline(16, -3, 34, -3, 6)) : (kell(-25, -3, r, r + 2, INK, 0), kell(25, -3, r, r + 2, INK, 0));
  const putih = (r, pr, dx = 0, dy = 0) => { if (kedip) return mata(); kell(-25, -3, r, r, '#fff', 5); kell(25, -3, r, r, '#fff', 5); kell(-25 + dx, -1 + dy, pr, pr, INK, 0); kell(25 + dx, -1 + dy, pr, pr, INK, 0); };
  const alis = (l, r) => { kpath(l, null, 6); kpath(r, null, 6); };
  const buka = (w, h) => kell(0, 46, w, h, '#7A1F2B', 5);
  switch (eks) {
    case 'senang': mata(8); alis('M-40 -32 Q-25 -42 -12 -34', 'M12 -34 Q25 -42 40 -32');
      kpath(`M-28 32 Q0 ${70 + m * 12} 28 32 Z`, '#7A1F2B', 5); kpath('M-22 34 L22 34 L18 42 L-18 42 Z', '#fff', 0); break;
    case 'senyum': if (kedip) mata(); else { kpath('M-36 0 Q-25 -14 -14 0', null, 6); kpath('M14 0 Q25 -14 36 0', null, 6); }
      alis('M-40 -30 Q-25 -38 -12 -32', 'M12 -32 Q25 -38 40 -30');
      if (m > 0.05) buka(16, 4 + m * 14); else kpath('M-30 36 Q0 66 30 36 Z', '#fff', 6); break;
    case 'kaget': putih(17, 6); alis('M-42 -40 Q-25 -56 -10 -44', 'M10 -44 Q25 -56 42 -40'); buka(15, 19 + m * 6); break;
    case 'panik': putih(18, 4); alis('M-44 -34 L-12 -46', 'M12 -46 L44 -34');
      krect(-26, 30, 52, 30 + m * 10, 12, '#7A1F2B', 5); krect(-20, 33, 40, 9, 3, '#fff', 0); break;
    case 'bingung': mata(); alis('M-40 -40 Q-26 -52 -12 -40', 'M12 -30 L40 -36');
      if (m > 0.05) buka(10, 3 + m * 12); else kpath('M-18 46 Q-9 38 0 46 Q9 54 18 46', null, 6); break;
    case 'sedih': mata(); alis('M-40 -26 L-14 -38', 'M14 -38 L40 -26');
      if (m > 0.05) buka(10, 3 + m * 10); else kpath('M-18 52 Q0 38 18 52', null, 6);
      kpath('M-30 14 Q-36 30 -30 36 Q-24 30 -30 14 Z', '#7CC6F2', 3); break;
    case 'mikir': putih(12, 5, 4, -5); alis('M-40 -36 Q-26 -46 -12 -36', 'M12 -30 L40 -30');
      if (m > 0.05) buka(10, 3 + m * 10); else kline(-8, 48, 16, 42, 6); break;
    default: mata(); alis('M-40 -32 L-12 -34', 'M12 -34 L40 -32');
      if (m > 0.05) buka(12, 3 + m * 14); else kpath('M-16 42 Q0 52 16 42', null, 6);
  }
}

function kepala(c, eks, m, kedip, t) {
  if (c.rambut === 'hijab') {
    kpath('M-88 -640 Q-118 -555 -72 -515 Q0 -490 72 -515 Q118 -555 88 -640 Z', c.hijab, 7);
    kell(0, -690, 82, 92, c.hijab, 7); kell(0, -680, 56, 64, c.kulit, 6);
  } else {
    kell(-63, -678, 16, 18, c.kulit, 6); kell(63, -678, 16, 18, c.kulit, 6);
    kell(0, -685, 64, 72, c.kulit, 7);
    if (c.rambut === 'rapi') kpath('M-59 -700 Q-63 -762 0 -764 Q65 -764 59 -700 Q35 -738 -15 -732 Q-45 -725 -59 -700 Z', INK, 6);
    else kpath('M-66 -697 Q-70 -770 0 -773 Q76 -773 68 -695 Q50 -735 20 -737 Q-10 -725 -40 -735 Q-60 -723 -66 -697 Z', INK, 6);
  }
  ctx.save(); ctx.translate(0, c.rambut === 'hijab' ? -678 : -685); wajah(eks, m, kedip);
  if (c.kacamata) { kell(-25, -3, 21, 19, null, 5); kell(25, -3, 21, 19, null, 5); kline(-4, -5, 4, -5, 5); }
  ctx.restore();
  if (eks === 'kaget' || eks === 'panik') { kpath('M76 -760 Q88 -740 76 -730 Q64 -740 76 -760 Z', '#7CC6F2', 4);
    kline(-120, -770, -90, -745, 6); kline(-130, -715, -98, -710, 6); kline(120, -770, 90, -745, 6); }
  if (eks === 'bingung') ktext('?', 95, -800 + Math.sin(t * 3) * 6, 80, INK);
  if (eks === 'mikir') { kell(80, -790, 10, 10, '#fff', 4); kell(105, -830, 15, 15, '#fff', 4); }
}

function badan(c) {
  kell(-45, -8, 52, 20, INK, 0); kell(45, -8, 52, 20, INK, 0);
  kpath('M-75 -335 L-62 -22 L-12 -22 L0 -270 L12 -22 L62 -22 L75 -335 Z', c.celana);
  krect(-22, -640, 44, 80, 0, c.kulit, 6);
  if (c.atas === 'blus') kpath('M-100 -555 Q0 -585 100 -555 L114 -290 L-114 -290 Z', c.warna);
  else kpath('M-100 -555 Q0 -585 100 -555 L105 -315 L-105 -315 Z', c.atas === 'jaket' ? '#FFFFFF' : c.warna);
  if (c.atas === 'jaket') { kpath('M-100 -555 Q-60 -570 -28 -575 L-34 -315 L-105 -315 Z', c.warna); kpath('M100 -555 Q60 -570 28 -575 L34 -315 L105 -315 Z', c.warna); }
  if (c.atas === 'kemeja') { kpath('M0 -563 L-15 -543 L-6 -425 L0 -405 L6 -425 L15 -543 Z', c.dasi, 5); kpath('M-30 -575 L0 -555 L-8 -538 Z', '#fff', 4); kpath('M30 -575 L0 -555 L8 -538 Z', '#fff', 4); }
  if (c.atas === 'kaos') kpath('M-32 -574 Q0 -540 32 -574', null, 6);
}

// p: definisi pemeran dari episode; st: keadaan saat ini
function gambarPemeran(p, st, t) {
  const c = CAST[p.id] || CAST.dimas, [kl, kr] = POSE[st.pose] || POSE.diam;
  ctx.save();
  ctx.translate(st.x, 975 + st.dy); ctx.scale(st.skala * (st.hadap < 0 ? -1 : 1), st.skala);
  ctx.globalAlpha *= st.alpha;
  const napas = Math.sin(t * 2.2 + st.fase) * 0.008;
  ctx.scale(1, 1 + napas);
  badan(c);
  ctx.save(); if (st.eks === 'sedih') ctx.translate(0, 10); kepala(c, st.eks, st.m, st.kedip, t); ctx.restore();
  lengan(c, kl, -1); lengan(c, kr, 1);
  ctx.restore();
}

// ---------- benda ----------
const BENDA = {
  motor(b) { // skuter (koordinat sketsa asli, tengah 1285, tanah 975)
    ctx.translate(-1285, -975);
    if (b.panggung) kell(1290, 965, 300, 42, '#D3CCBC', 5);
    kell(1130, 880, 78, 78, INK, 7); kell(1130, 880, 34, 34, '#9AA0A6', 7); kell(1440, 880, 78, 78, INK, 7); kell(1440, 880, 34, 34, '#9AA0A6', 7);
    kline(1150, 640, 1130, 880, 18);
    kpath('M1185 830 Q1175 705 1305 692 L1478 700 Q1528 722 1505 805 L1462 845 L1185 845 Z', kcol(b.warna || MERAH));
    krect(1170, 815, 170, 34, 6, '#4A4F57');
    kpath('M1150 850 L1118 630 Q1140 598 1180 604 L1215 830 Z', kcol(b.warna || MERAH));
    kpath('M1292 694 Q1300 655 1385 655 L1482 664 Q1496 690 1474 702 Z', INK);
    kline(1092, 590, 1205, 578, 16); kell(1132, 650, 22, 16, '#FFE27A', 7);
  },
  papan(b) { // papan harga berdiri: teks [judul, besar, baris3, baris4]
    const t = [].concat(b.teks || []);
    kline(0, -155, 0, -20, 16); kell(0, -15, 70, 16, '#4A4F57', 7);
    krect(-155, -455, 310, 305, 16, '#fff'); krect(-155, -455, 310, 70, 16, MERAH);
    if (t[0]) ktext(t[0], 0, -419, 38, '#fff', { maxW: 280 });
    if (t[1]) ktext(t[1], 0, -330, 62, MERAH, { maxW: 285 });
    kline(-125, -298, 125, -298, 4, '#DDD');
    if (t[2]) ktext(t[2], 0, -245, 36, INK, { w: 700, maxW: 285 });
    if (t[3]) ktext(t[3], 0, -195, 36, INK, { w: 700, maxW: 285 });
  },
  uang(b, t) { // tumpukan uang melayang + label
    ctx.translate(0, -470 + Math.sin(t * 2.5) * 8);
    for (let i = 2; i >= 0; i--) { krect(-90 + i * 12, -50 - i * 16, 180, 92, 10, '#7BC67E', 6); kell(i * 12, -4 - i * 16, 26, 26, '#A8DCA9', 4); }
    ktext('Rp', 0, -36, 26, '#2E6B30');
    if (b.teks) pil(b.teks, 0, 100, kcol(b.warna || HIJAU));
  },
  dompet(b, t) {
    ctx.translate(0, -470 + Math.sin(t * 2.5 + 1) * 8);
    krect(-95, -60, 190, 125, 16, '#8B5E3C'); kpath('M-95 -20 L95 -20 L95 25 L20 25 Q0 0 -20 25 L-95 25 Z', '#A9744F', 6);
    kell(60, 2, 10, 10, KUNING, 4);
    if (b.kosong) { ctx.globalAlpha *= 0.8; for (let i = 0; i < 3; i++) kpath(`M${-40 + i * 40} -80 q10 -20 0 -40 q-10 -20 0 -40`, null, 5, '#9A9A9A'); }
    if (b.teks) pil(b.teks, 0, 120, kcol(b.warna || MERAH));
  },
  kalender(b) { // menempel di dinding
    ctx.translate(0, -780);
    krect(-110, -120, 220, 240, 10, '#fff'); krect(-110, -120, 220, 60, 10, MERAH);
    ktext(b.judul || 'GAJIAN', 0, -90, 32, '#fff', { maxW: 200 });
    ktext(String(b.teks || '25'), 0, 20, 110, INK, { maxW: 200 });
    kell(-60, -125, 9, 9, INK, 0); kell(60, -125, 9, 9, INK, 0);
  },
  label(b, t) { // tulisan melayang
    ctx.translate(0, (b.y ?? -900) + Math.sin(t * 2) * 5);
    ctx.font = '900 54px Inter, "Noto Color Emoji"'; const w = Math.min(ctx.measureText(b.teks || '').width + 70, 900);
    ctx.rotate(-0.025); krect(-w / 2, -48, w, 96, 48, kcol(b.warna || MERAH), 6);
    ktext(b.teks || '', 0, 2, 54, '#fff', { maxW: w - 50 });
  },
  notif(b, t, urut) { // kartu notifikasi; di latar hp tersusun di layar
    ctx.translate(0, urut * 150);
    krect(-230, -60, 460, 124, 22, '#fff', 5);
    kell(-178, 2, 34, 34, kcol(b.warna || MERAH), 0); ktext(b.ikon || '🔔', -178, 4, 32, '#fff');
    ktext(b.judul || 'Notifikasi', -128, -22, 30, INK, { align: 'left', maxW: 340 });
    ktext(b.teks || '', -128, 22, 28, '#444', { align: 'left', w: 700, maxW: 340 });
  },

  tagihan(b, t) { // kertas tagihan melayang: judul + nominal
    ctx.translate(0, (b.y ?? -500) + Math.sin(t * 2.2) * 6); ctx.rotate(0.04);
    kpath('M-130 -170 L130 -170 L130 150 L105 170 L80 150 L55 170 L30 150 L5 170 L-20 150 L-45 170 L-70 150 L-95 170 L-130 150 Z', '#fff', 6);
    ktext(b.judul || 'TAGIHAN', 0, -125, 34, INK, { maxW: 230 }); kline(-100, -90, 100, -90, 4, '#ccc');
    for (let i = 0; i < 3; i++) kline(-100, -50 + i * 35, 60 - i * 30, -50 + i * 35, 5, '#ddd');
    ktext(b.teks || 'Rp0', 0, 95, 44, kcol(b.warna || MERAH), { maxW: 240 });
  },
  celengan(b, t) { // celengan babi di lantai + label
    kell(0, -110, 120, 95, '#F6A5B8', 7); kell(110, -125, 32, 28, '#F48FA8', 6); kell(102, -130, 5, 7, INK, 0); kell(120, -130, 5, 7, INK, 0);
    kpath('M-20 -200 L-5 -240 L15 -198 Z', '#F48FA8', 6); kell(45, -150, 8, 8, INK, 0); krect(-35, -205, 70, 12, 6, INK, 0);
    for (const x of [-70, -20, 30, 70]) krect(x - 15, -35, 30, 35, 8, '#F48FA8', 6);
    if (b.teks) pil(b.teks, 0, -270 + Math.sin(t * 2) * 4, kcol(b.warna || HIJAU));
  },
};
const BENDA_TANAH = { motor: 1, papan: 1, celengan: 1 };

// ---------- gelembung ----------
function gelembung(g, x, yKepala, w, k) {
  const pad = 46; ctx.font = '900 48px Inter';
  const tw = Math.min(ctx.measureText(g.teks.replace(/\*/g, '')).width, w * 0.72), bw = tw + pad * 2, bh = 112;
  const cx = Math.max(bw / 2 + 20, Math.min(w - bw / 2 - 20, x + (x < w / 2 ? 150 : -150))), cy = Math.max(70, yKepala - 150);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(kback(k), kback(k)); ctx.translate(-cx, -cy);
  if (g.jenis === 'pikir') { kell(x + (cx - x) * 0.25, yKepala - 20, 12, 12, '#fff', 5); kell(x + (cx - x) * 0.5, yKepala - 60, 18, 18, '#fff', 5); }
  else kpath(`M${cx - 22} ${cy + bh / 2 - 4} L${x + (cx - x) * 0.3} ${yKepala - 10} L${cx + 26} ${cy + bh / 2 - 4} Z`, '#fff', 6);
  krect(cx - bw / 2, cy - bh / 2, bw, bh, bh / 2, '#fff', 6);
  if (g.jenis !== 'pikir') { ctx.fillStyle = '#fff'; ctx.fillRect(cx - 18, cy + bh / 2 - 8, 40, 10); }
  ktextMerah(g.teks, cx, cy + 3, 48, tw);
  ctx.restore();
}

// ---------- adegan cerita ----------
function adeganCerita(sc, t) {
  const dw = VERT ? 1080 : 1920, s = W / dw, oy = VERT ? 400 : 0;
  const lines = sc.lines, idx = Math.max(0, lines.reduce((a, l, i) => t >= l.start - 0.05 ? i : a, 0));
  const lt = t - sc.start, durasi = Math.max(1, sc.end - sc.start);
  const muncul = n => (n && lines[n - 1]) ? lines[n - 1].start : sc.start + 0.25;
  const per = (v, i) => Array.isArray(v) ? v[Math.min(i, v.length - 1)] : v;
  const frame = Math.min(MOUTH.length - 1, Math.round(t * FPS)), m = MOUTH[frame] || 0;
  const bicara = lines.find(l => t >= l.start && t < l.end);

  ctx.save(); ctx.scale(s, s); ctx.translate(0, oy);
  const z = 1 + 0.045 * Math.min(1, lt / durasi);
  ctx.translate(dw / 2, 640); ctx.scale(z, z); ctx.translate(-dw / 2, -640);
  (LATAR[sc.latar] || LATAR.dealer)(dw, -oy - 120, (VERT ? H / s - oy : 1080) + 120, sc);

  // tata letak
  const pem = sc.pemeran || [], benda = (sc.benda || []).map(b => typeof b === 'string' ? { id: b } : b);
  const slotP = { 1: [0.3], 2: [0.2, 0.8], 3: [0.14, 0.5, 0.86] }[pem.length] || [0.5];
  const xs = pem.map((p, i) => (p.x ?? slotP[i]) * dw);
  const tanah = benda.filter(b => BENDA_TANAH[b.id]).sort((a, b) => (a.id === 'motor' ? -1 : 0) - (b.id === 'motor' ? -1 : 0)), terbang = benda.filter(b => !BENDA_TANAH[b.id]);
  const slotB = (arr, i) => { const n = arr.length; if (pem.length === 1) return n === 1 ? 0.68 : 0.55 + 0.27 * i / (n - 1);
    if (pem.length >= 2) return n === 1 ? 0.5 : 0.4 + 0.2 * i / (n - 1); return n === 1 ? 0.5 : 0.25 + 0.5 * i / (n - 1); };
  const skB = VERT ? 0.72 : 1, skP = VERT ? 0.9 : 1;
  const gambarBenda = (b, i, arr, urut) => {
    const t0 = muncul(b.baris), k = Math.min(1, (t - t0) / 0.45); if (k <= 0) return;
    const hp = sc.latar === 'hp' && b.id === 'notif';
    const x = hp ? dw / 2 : ((VERT && BENDA_TANAH[b.id] ? null : b.x) ?? slotB(arr, i)) * dw;
    ctx.save(); ctx.translate(x, hp ? HP_LAYAR.y0 + 60 : 975); ctx.scale(skB * kback(k), skB * kback(k)); ctx.globalAlpha *= Math.min(1, k * 2);
    BENDA[b.id] && BENDA[b.id](b.id === 'motor' && b.panggung == null ? { ...b, panggung: sc.latar === 'dealer' } : b, t, urut); ctx.restore();
  };
  tanah.forEach((b, i) => gambarBenda(b, i, tanah, 0));
  pem.forEach((p, i) => {
    const t0 = sc.start + 0.15 + i * 0.25, k = Math.min(1, Math.max(0, (t - t0) / 0.5)), e = 1 - Math.pow(1 - k, 3);
    if (k <= 0) return;
    const eks = per(p.ekspresi || 'netral', idx), prev = idx > 0 ? per(p.ekspresi || 'netral', idx - 1) : eks;
    const ganti = eks !== prev ? lines[idx].start : -9, dtg = t - ganti;
    const lompat = (eks === 'kaget' || eks === 'panik') && dtg < 0.35 ? -40 * Math.sin(Math.PI * dtg / 0.35) : 0;
    const arah = p.hadap ? (p.hadap === 'kiri' ? -1 : 1) : (xs[i] < dw / 2 ? 1 : -1);
    const ngomong = bicara && bicara.bicara === p.id;
    const kedip = (t + i * 1.3) % 3.7 < 0.13;
    gambarPemeran(p, { x: xs[i] + (1 - e) * (xs[i] < dw / 2 ? -260 : 260), dy: lompat, skala: skP * (p.skala || 1), hadap: arah, alpha: e,
      eks, pose: per(p.pose || 'diam', idx), m: ngomong ? m : 0, kedip, fase: i * 1.7 }, t);
  });
  let urut = 0;
  terbang.forEach((b, i) => { gambarBenda(b, i, terbang, b.id === 'notif' ? urut : 0); if (b.id === 'notif') urut++; });
  [].concat(sc.gelembung || []).forEach(g => {
    const t0 = muncul(g.baris || lines.length), k = Math.min(1, (t - t0) / 0.4); if (k <= 0) return;
    const pi = Math.max(0, pem.findIndex(p => p.id === g.oleh));
    gelembung(g, xs[pi] ?? dw / 2, 975 - 800 * skP, dw, k);
  });
  ctx.restore();
  if (sc.teks) { // keterangan singkat
    const k = Math.min(1, Math.max(0, (t - muncul(sc.teks_baris)) / 0.4));
    if (k > 0) { ctx.save(); ctx.globalAlpha *= k; ctx.scale(s, s);
      const y = VERT ? (H / s) - 330 : 205; ctx.font = '900 50px Inter'; const w = Math.min(ctx.measureText(sc.teks).width + 80, dw - 60);
      krect(dw / 2 - w / 2, y - 44, w, 88, 44, INK, 0); ktext(sc.teks, dw / 2, y + 2, 50, KUNING, { maxW: w - 40 }); ctx.restore(); }
  }
}
