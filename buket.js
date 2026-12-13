// ================= 1 Aralık: Buketin İçinde =================
// İrem'in kendi elleriyle yaptığı tel buket: 1 pembe (kendisi), 4 siyah (kötü günler), 4 beyaz (iyi günler).
// Oyuncu yatak odasında buketi bulur, küçülüp buketin içine girer; her gül bir odanın anısı.
// Siyah güller anı açılınca beyaza döner: "Zor sandık… ama seninle kolaydı."
// Deneme: adresin sonuna ?oda=buket eklenince oyun doğrudan bu odadan başlar.
// Normal oyunda şimdilik KAPALI (BUKET_ACIK=false); beğenilirse 18 Kasım ile son oda arasına bağlanacak.
(function () {
const BUKET_ACIK = false;
const TEST = /[?&]oda=buket/.test(location.search);
const BX = 22000, BZ = -3000;          // dev buket dünyasının merkezi
const RX = 26000, RZ = -3000;          // yatak odası
const OX = 3.2, OZ = 2.8, OY = 2.7;    // yatak odası yarı ölçüleri, tavan
const DUNYA_R = 25.5;                  // dev dünyada yürünebilen yarıçap
const MINI = 1 / 62;                   // dev gül → gerçek gül ölçeği
const BK = window.BK = { aktif: false, hazir: false, yer: 'oda', adim: 0, gor: new Set(), msj: null, msjBit: 0, hiz: 1.6, kam: null, zoom: null };
const bul = (id) => document.getElementById(id);
let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const yumusak = (t) => t * t * (3 - 2 * t);

// ---------- anılar: her gül bir oda ----------
// renk: 's' siyah (zor sandığımız), 'b' beyaz (güzel), 't' tomurcuk (henüz açmadı)
// gx,gz: buketteki yeri (ızgara, pembe ortada), r1: gül büyüklüğü
const ANILAR = [
  { ad: 'Buz pisti', renk: 's', gx: -1, gz: 0, r1: 2.35, foto: ['oda1-1.jpg'], sarki: 'kupa-kizi.mp3', bas: 40,
    yazi: 'Buz pisti… Düştük, kalktık, yine düştük.' },
  { ad: 'Motor garajı', renk: 's', gx: 0, gz: -1, r1: 2.6, foto: ['motor-a.jpg', 'motor-b.jpg', 'motor-c.jpg', 'motor-d.jpg'], sarki: 'serseri.mp3', bas: 35,
    yazi: 'Gecenin soğuğu, yolun yorgunluğu…' },
  { ad: 'Eskişehir', renk: 's', gx: -1, gz: 1, r1: 2.45, foto: ['eskisehir-1.jpg', 'eskisehir-4.jpg', 'eskisehir-7.jpg', 'eskisehir-14.jpg'], sarki: 'iki-yabanci.mp3', bas: 45,
    yazi: 'Garın önünden Met helvacısına tam 1600 metre yürüdük…' },
  { ad: 'Kapadokya', renk: 's', gx: 1, gz: 0, r1: 3.05, foto: ['kapadokya-1.jpg', 'kapadokya-3.jpg', 'kapadokya-6.jpg', 'kapadokya-9.jpg'], sarki: 'napim-tabiatim-boyle.mp3', bas: 40,
    yazi: 'Toz, çamur, ATV… Kaskın içinde kum bile vardı.' },
  { ad: 'Çocukluk', renk: 'b', gx: 0, gz: 1, r1: 2.55, foto: ['cocuk1.jpg', 'cocuk2.jpg'], sarki: 'iki-cocuk.mp3', bas: 64,
    yazi: 'Birbirimizi tanımadan önceki iki çocuk.' },
  { ad: 'Eymir', renk: 'b', gx: 1, gz: -1, r1: 2.9, foto: ['eymir-1.jpg', 'eymir-2.jpg', 'eymir-5.jpg', 'eymir-8.jpg'], sarki: 'coban-yildizi.mp3', bas: 55,
    yazi: 'Eymir\'de gün batımı, iki bisiklet, bir göl.' },
  { ad: '18 Kasım', renk: 'b', gx: 1, gz: 1, r1: 2.5, foto: ['dogum-1.jpg', 'dogum-3.jpg', 'dogum-5.jpg'], sarki: 'eriyorum.mp3', bas: 50,
    yazi: 'Doğum günün. Mumlar, pasta, en çok da sen.' },
  { ad: 'Henüz yazılmamış sayfalar', renk: 't', gx: -1, gz: -1, r1: 1.7, foto: [], sarki: null,
    yazi: 'Bu gül henüz açmadı.\nOnu birlikte açacağız.' }
];
const SOZ_IREM = 'Bana demiştin ki:\n“Siyahlar kötü günler, beyazlar iyi günler…\nortadaki pembe de benim.”';
const SON_SATIRLAR = [
  'Bana siyahların kötü günler olduğunu söylemiştin.',
  'Ama seninle geçen hiçbir gün siyah kalmadı.',
  'Zor sandığımız her şey, sen yanımdayken kolaylaştı.',
  'Hepsinin ortasında sen vardın…',
  'hep de sen olacaksın. ♥'
];
const RENK = { s: 0x15121a, b: 0xe6eaf1, t: 0xe6eaf1, p: 0xf0157f, y: 0x1d5a2c };

// ---------- arayüz ----------
const stil = document.createElement('style');
stil.textContent = `
#bkBtn{position:fixed;left:50%;bottom:190px;transform:translateX(-50%);font:inherit;font-size:23px;padding:13px 38px;border-radius:999px;border:2px solid #f07aa8;background:rgba(18,10,16,.82);color:#ffd6e6;opacity:0;pointer-events:none;transition:opacity .4s;z-index:8;box-shadow:0 0 26px rgba(240,21,127,.45);white-space:nowrap;-webkit-user-select:none;user-select:none}
#bkBtn.acik{opacity:1;pointer-events:auto}
#bkKart{position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,rgba(40,20,32,.88),rgba(10,6,10,.96));opacity:0;pointer-events:none;transition:opacity .6s}
#bkKart.acik{opacity:1;pointer-events:auto}
#bkKartIc{width:min(92vw,460px);max-height:92vh;display:flex;flex-direction:column;align-items:center;gap:12px;color:#f6e7dc;text-align:center;padding:10px}
#bkKartAd{font:40px "Great Vibes",cursive;color:#ffd0e2;line-height:1.1}
#bkKartFoto{position:relative;width:100%;aspect-ratio:4/5;max-height:56vh;border-radius:14px;overflow:hidden;background:#140c12;box-shadow:0 10px 40px rgba(0,0,0,.6),0 0 0 6px #efe7d4,0 0 0 7px rgba(90,80,72,.5)}
#bkKartFoto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.2s}
#bkKartFoto img.gor{opacity:1}
#bkKartYazi{font:22px "Caveat",cursive;line-height:1.35;white-space:pre-line;min-height:30px}
#bkKart button{font:inherit;font-size:19px;padding:10px 30px;border-radius:999px;border:1px solid #f07aa8;background:rgba(240,21,127,.12);color:#ffd6e6;margin-top:4px}
#bkSon{position:fixed;inset:0;z-index:21;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:radial-gradient(circle at 50% 45%,rgba(60,14,38,.78),rgba(8,4,8,.95));opacity:0;pointer-events:none;transition:opacity 1.4s;text-align:center}
#bkSon.acik{opacity:1;pointer-events:auto}
#bkSon p{margin:0;font:clamp(24px,6.4vw,38px) "Great Vibes",cursive;color:#ffe1ec;opacity:0;transform:translateY(10px);transition:opacity 1.6s,transform 1.6s;text-shadow:0 0 18px rgba(240,21,127,.55)}
#bkSon p.gor{opacity:1;transform:none}
#bkSon button{margin-top:18px;font:inherit;font-size:19px;padding:11px 32px;border-radius:999px;border:1px solid #f07aa8;background:rgba(240,21,127,.14);color:#ffd6e6;opacity:0;transition:opacity 1s}
#bkSon button.gor{opacity:1}
#bkSay{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));right:14px;z-index:7;font:18px "Caveat",cursive;color:#ffd6e6;background:rgba(18,10,16,.6);border:1px solid rgba(240,122,168,.45);border-radius:999px;padding:4px 14px;opacity:0;transition:opacity .6s;pointer-events:none}
#bkSay.acik{opacity:1}`;
document.head.appendChild(stil);
const btn = document.createElement('button'); btn.id = 'bkBtn'; document.body.appendChild(btn);
const kart = document.createElement('div'); kart.id = 'bkKart';
kart.innerHTML = '<div id="bkKartIc"><div id="bkKartAd"></div><div id="bkKartFoto"></div><div id="bkKartYazi"></div><button id="bkKartKapa">Kapat</button></div>';
document.body.appendChild(kart);
const son = document.createElement('div'); son.id = 'bkSon'; document.body.appendChild(son);
const say = document.createElement('div'); say.id = 'bkSay'; document.body.appendChild(say);
let btnIs = null;
function dugme(yazi, is) { if (btn.textContent !== yazi) btn.textContent = yazi; btnIs = is; btn.classList.add('acik'); }
function dugmeKapa() { btn.classList.remove('acik'); btnIs = null; }
btn.addEventListener('click', () => { const f = btnIs; if (!f) return; dugmeKapa(); f(); });
function yaz(m, sure) { BK.msj = m; BK.msjBit = performance.now() + (sure || 8000); }
function yazKapa() { BK.msj = null; try { yonKutu.classList.remove('acik'); } catch (e) {} }
function gecis(ac) { try { gecisKutu.classList[ac ? 'add' : 'remove']('acik'); } catch (e) {} }

// ---------- dokular ----------
function yildizCiz(x, c, y, r, dolgu) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; x.lineTo(c + Math.cos(a) * rr, y + Math.sin(a) * rr); } x.closePath(); x.fillStyle = dolgu; x.fill(); }
function eyfel(x, cx, by, h) {   // Eyfel Kulesi çizimi
  x.save(); x.strokeStyle = '#4f463f'; x.lineWidth = Math.max(1.5, h / 90); x.lineCap = 'round';
  const w = h * 0.36, ty = by - h;
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * w / 2, by); x.quadraticCurveTo(cx + s * w * 0.16, by - h * 0.45, cx + s * h * 0.012, ty + h * 0.1); x.stroke();
    x.beginPath(); x.moveTo(cx + s * w * 0.3, by); x.quadraticCurveTo(cx + s * w * 0.08, by - h * 0.42, cx + s * h * 0.008, ty + h * 0.12); x.stroke(); }
  x.beginPath(); x.arc(cx, by - h * 0.02, w * 0.26, Math.PI, 0); x.stroke();
  for (const f of [0.28, 0.55, 0.78]) { const yy = by - h * f, ww = w * 0.5 * Math.pow(1 - f, 1.25) + h * 0.015; x.beginPath(); x.moveTo(cx - ww, yy); x.lineTo(cx + ww, yy); x.stroke();
    for (let k = 0; k < 5; k++) { const a = -ww + (2 * ww) * k / 4; x.beginPath(); x.moveTo(cx + a, yy); x.lineTo(cx + a * 0.8, yy - h * 0.06); x.stroke(); } }
  x.beginPath(); x.moveTo(cx, ty + h * 0.1); x.lineTo(cx, ty - h * 0.04); x.stroke(); x.restore();
}
function kagitDoku() {   // Paris desenli ambalaj kâğıdı
  const W = 2048, H = 1024, c = tuval(W, H), x = c.getContext('2d');
  x.fillStyle = '#efe7d4'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${150 + rnd() * 40},${130 + rnd() * 30},${100 + rnd() * 20},${0.03 + rnd() * 0.04})`; x.beginPath(); x.arc(rnd() * W, rnd() * H, 20 + rnd() * 90, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(110,100,92,.22)'; x.lineWidth = 1.4;   // soluk harita çizgileri
  for (let i = 0; i < 26; i++) { x.beginPath(); let px = rnd() * W, py = rnd() * H; x.moveTo(px, py); for (let k = 0; k < 7; k++) { px += (rnd() - 0.5) * 220; py += (rnd() - 0.5) * 140; x.lineTo(px, py); } x.stroke(); }
  const yazilar = ['mon amour', 'Bonjour', 'best wishes for you', 'Paris', 'je t\'aime', 'Just for you', 'avec amour', 'mon cœur'];
  x.fillStyle = 'rgba(70,62,56,.72)';
  for (let i = 0; i < 44; i++) { x.save(); x.translate(rnd() * W, rnd() * H); x.rotate((rnd() - 0.5) * 0.5); x.font = `${22 + rnd() * 26}px "Great Vibes", cursive`; x.fillText(yazilar[Math.floor(rnd() * yazilar.length)], 0, 0); x.restore(); }
  x.fillStyle = 'rgba(70,62,56,.55)'; x.font = '15px serif';
  for (let i = 0; i < 40; i++) { const px = rnd() * W, py = rnd() * H; for (let k = 0; k < 3; k++) x.fillText('Il était une fois à Paris, une lettre pour toi', px, py + k * 17); }
  for (let i = 0; i < 9; i++) eyfel(x, 120 + i * 225 + rnd() * 60, 280 + (i % 2) * 520 + rnd() * 60, 210 + rnd() * 70);
  for (let i = 0; i < 16; i++) {   // pullar
    const px = rnd() * (W - 120), py = rnd() * (H - 140), pw = 66, ph = 84; x.fillStyle = '#e4dac2'; x.fillRect(px, py, pw, ph);
    x.fillStyle = '#efe7d4'; for (let k = 0; k <= 8; k++) { for (const [a, b] of [[px + k * pw / 8, py], [px + k * pw / 8, py + ph], [px, py + k * ph / 8], [px + pw, py + k * ph / 8]]) { x.beginPath(); x.arc(a, b, 3.2, 0, 7); x.fill(); } }
    x.fillStyle = 'rgba(120,104,88,.75)'; x.fillRect(px + 9, py + 9, pw - 18, ph - 30); x.fillStyle = '#4f463f'; x.font = 'bold 15px serif'; x.fillText('5', px + 10, py + ph - 8); x.font = '10px serif'; x.fillText('POSTES', px + 24, py + ph - 8); }
  for (let i = 0; i < 10; i++) {   // damgalar ve dalgalı çizgiler
    const px = rnd() * W, py = rnd() * H; x.strokeStyle = 'rgba(79,70,63,.7)'; x.lineWidth = 2;
    x.beginPath(); x.arc(px, py, 34, 0, 7); x.stroke(); x.beginPath(); x.arc(px, py, 26, 0, 7); x.stroke(); x.fillStyle = 'rgba(79,70,63,.75)'; x.font = '9px serif'; x.fillText('POSTAGE', px - 20, py + 3);
    for (let k = 0; k < 5; k++) { x.beginPath(); for (let s = 0; s < 120; s += 4) x.lineTo(px + 40 + s, py - 12 + k * 6 + Math.sin(s / 9) * 3); x.stroke(); } }
  for (let i = 0; i < 9; i++) {   // "Just For You" etiketleri
    const px = rnd() * (W - 200), py = 40 + rnd() * (H - 90); x.strokeStyle = '#4f463f'; x.lineWidth = 2; x.strokeRect(px, py, 170, 54); x.strokeRect(px + 5, py + 5, 160, 44);
    x.beginPath(); x.moveTo(px + 70, py); x.quadraticCurveTo(px + 85, py - 14, px + 100, py); x.stroke(); x.fillStyle = '#4f463f'; x.font = '26px "Great Vibes", cursive'; x.fillText('Just For You', px + 22, py + 36); }
  x.fillStyle = 'rgba(79,70,63,.8)'; x.font = 'bold 30px serif';
  for (let i = 0; i < 8; i++) { x.save(); x.translate(rnd() * W, rnd() * H); x.rotate(rnd() < 0.5 ? -Math.PI / 2 : 0); x.fillText(i % 2 ? 'FASHION' : 'STYLE', 0, 0); x.restore(); }
  for (let i = 0; i < 70; i++) yildizCiz(x, rnd() * W, rnd() * H, 7 + rnd() * 9, 'rgba(96,80,64,.85)');
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function yorganDoku() {   // yamalı yatak örtüsü: puantiye, çizgili, küçük çiçekli, gül desenli
  const S = 1024, c = tuval(S, S), x = c.getContext('2d'), n = 4, p = S / n;
  const desen = ['nokta', 'cicek', 'cizgi', 'gul', 'cicek', 'nokta', 'gul', 'cizgi', 'cizgi', 'gul', 'nokta', 'cicek', 'cicek', 'cizgi', 'cicek', 'nokta'];
  for (let i = 0; i < n * n; i++) {
    const px = (i % n) * p, py = Math.floor(i / n) * p, d = desen[i]; x.save(); x.beginPath(); x.rect(px, py, p, p); x.clip();
    if (d === 'nokta') { x.fillStyle = '#c9b29a'; x.fillRect(px, py, p, p); x.fillStyle = '#f7f3ee'; for (let a = 0; a < 9; a++) for (let b = 0; b < 9; b++) { x.beginPath(); x.arc(px + 14 + a * 29 + (b % 2) * 14, py + 14 + b * 29, 5.5, 0, 7); x.fill(); } }
    else if (d === 'cizgi') { x.fillStyle = '#efe9e1'; x.fillRect(px, py, p, p); x.fillStyle = '#c4ab92'; for (let a = 0; a < 26; a++) x.fillRect(px, py + a * 10, p, 5); }
    else if (d === 'cicek') { x.fillStyle = '#eef0ee'; x.fillRect(px, py, p, p); for (let a = 0; a < 46; a++) { const fx = px + rnd() * p, fy = py + rnd() * p; x.fillStyle = 'rgba(120,80,70,.85)'; for (let k = 0; k < 5; k++) { const an = k * 1.2566; x.beginPath(); x.arc(fx + Math.cos(an) * 4, fy + Math.sin(an) * 4, 3, 0, 7); x.fill(); } x.strokeStyle = 'rgba(110,120,90,.7)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx + 8, fy + 10); x.stroke(); } }
    else { x.fillStyle = '#f3ece4'; x.fillRect(px, py, p, p); for (let a = 0; a < 5; a++) { const fx = px + 30 + rnd() * (p - 60), fy = py + 30 + rnd() * (p - 60), r = 18 + rnd() * 10;
      for (let k = 3; k >= 0; k--) { x.fillStyle = `rgba(${206 - k * 10},${130 - k * 8},${130 - k * 8},.85)`; x.beginPath(); x.arc(fx, fy, r * (0.4 + k * 0.2), 0, 7); x.fill(); }
      x.fillStyle = 'rgba(120,140,100,.75)'; x.beginPath(); x.ellipse(fx + r, fy + r * 0.6, r * 0.6, r * 0.25, 0.6, 0, 7); x.fill(); } }
    x.restore(); x.strokeStyle = 'rgba(120,100,84,.5)'; x.setLineDash([6, 5]); x.lineWidth = 2; x.strokeRect(px + 3, py + 3, p - 6, p - 6); x.setLineDash([]);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function tuyDoku() {   // şönil telin tüyleri
  const c = tuval(128, 32), x = c.getContext('2d'); x.fillStyle = '#e8e8e8'; x.fillRect(0, 0, 128, 32);
  for (let i = 0; i < 520; i++) { const px = rnd() * 128, py = rnd() * 32, l = 3 + rnd() * 7, a = Math.PI / 2 + (rnd() - 0.5) * 1.1; const v = rnd() < 0.5 ? 255 : 90; x.strokeStyle = `rgba(${v},${v},${v},${0.25 + rnd() * 0.4})`; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function parlakNokta() { const c = tuval(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
function yildizDoku() { const c = tuval(128, 128), x = c.getContext('2d'); x.shadowColor = 'rgba(255,214,150,.9)'; x.shadowBlur = 18; yildizCiz(x, 64, 66, 40, '#ffd9a0'); return new THREE.CanvasTexture(c); }
function yaziDoku(metin, font, renk, w, h) { const c = tuval(w, h), x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font; x.shadowColor = 'rgba(240,120,170,.6)'; x.shadowBlur = 14; x.fillStyle = renk; x.fillText(metin, w / 2, h / 2); return new THREE.CanvasTexture(c); }

// ---------- tel gül ----------
// Şönil tel dikey "U" kıvrımlar hâlinde katlanıp spiral sarılmış: kıvrım genişliği sabit, dışa doğru boy uzar ve açılır.
function gulEgrisi(o) {   // o: {r1, tur, w, hk, acik, f, tom}
  const pts = [], adim = 0.03, r1 = o.r1, r0 = 0.12 * r1 / 2.6; let faz = 0;
  const N = Math.ceil(o.tur * 2 * Math.PI / adim);
  for (let i = 0; i <= N; i++) {
    const t = i / N, th = t * o.tur * 2 * Math.PI, rr = r0 + (r1 - r0) * Math.pow(t, 0.85); faz += (rr * adim) / o.w;
    const k = 0.5 - 0.5 * Math.cos(faz * 2 * Math.PI);                       // 0: alt dönüş, 1: üst dönüş
    const boy = o.hk * r1 * (0.32 + 0.68 * Math.pow(t, 0.7));                 // dış yapraklar daha uzun
    const taban = o.tom ? 0.15 * r1 * (1 - t) : 0.42 * r1 * (1 - Math.pow(t, 1.3));   // göbek yüksek, dış halkalar alçak
    const eg = o.acik * (0.15 + 1.25 * Math.pow(t, 1.2)) * k * boy;           // yaprak uçları dışa açılır
    const dal = 0.06 * r1 * Math.sin(th * 3 + o.f) * t;                       // düzensiz gül hatları
    const R = rr + eg + dal, y = taban + k * boy * (1 - 0.55 * o.acik * Math.pow(t, 1.5));
    pts.push(new THREE.Vector3(Math.cos(th) * R, y, Math.sin(th) * R));
  }
  return { egri: new THREE.CatmullRomCurve3(pts), n: N, pts };
}
let TUY = null, PARL = null;
function gulMat(renk) {
  const m = new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.82, metalness: 0, map: TUY, bumpMap: TUY, bumpScale: 0.035 });
  m.sheen = new THREE.Color(renk === RENK.s ? 0x4a4458 : (renk === RENK.p ? 0xff8cc4 : 0xffffff));
  return m;
}
function gulYap(a, mat) {   // a: {r1, renk, f}
  const tom = a.renk === 't';
  const o = tom ? { r1: a.r1, tur: 3.2, w: 0.5, hk: 0.95, acik: 0.12, f: a.f || 0, tom: true }
                : { r1: a.r1, tur: 5.0 + (a.r1 - 2.6) * 0.5, w: 0.58, hk: 0.42, acik: a.renk === 'b' ? 1.0 : (a.renk === 'p' ? 0.8 : 0.85), f: a.f || 0 };
  const e = gulEgrisi(o);
  const geo = new THREE.TubeGeometry(e.egri, Math.min(1500, e.n), 0.17 * Math.min(1.15, Math.max(0.8, a.r1 / 2.6)), 6, false);
  const m = new THREE.Mesh(geo, mat);
  m.userData.pts = e.pts; return m;
}
function yaprakYap(boy, en, mat) {   // ucu sivri yeşil tel yaprak (kapalı ilmek)
  const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 2, s = Math.sin(t / 2); pts.push(new THREE.Vector3(Math.sin(t) * en * Math.pow(s, 0.6) * 0.5, 0.04 * Math.sin(t * 6), (1 - Math.cos(t / 2 * 2)) * 0.5 * boy)); }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, 0.15, 6, true), mat);
}

// ---------- kurulum ----------
let D = null;   // dev dünya
let O = null;   // yatak odası
function kur() {
  if (BK.hazir) return; BK.hazir = true;
  TUY = tuyDoku(); TUY.repeat.set(160, 1); PARL = parlakNokta();
  const kagit = kagitDoku(), yorgan = yorganDoku();
  D = { g: new THREE.Group(), guller: [], parlak: [] }; D.g.visible = false; sahne.add(D.g);
  const g = D.g;
  // zemin: dev yatak örtüsü (bir yama ≈ 16 m)
  const yt = yorgan.clone(); yt.needsUpdate = true; yt.repeat.set(1.3, 1.3);
  const zemin = new THREE.Mesh(new THREE.CircleGeometry(90, 64), new THREE.MeshStandardMaterial({ map: yt, roughness: 1 }));
  zemin.rotation.x = -Math.PI / 2; zemin.position.set(BX, 0, BZ); g.add(zemin);
  // ambalaj kâğıdı: içi beyaz, dışı Paris desenli; kırışık, huni gibi açılmış
  const kagitMat = new THREE.MeshStandardMaterial({ map: kagit, roughness: 0.92, side: THREE.DoubleSide });
  const beyazMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.95, side: THREE.DoubleSide });
  const kirisik = (geo, gen) => { const p = geo.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const r = Math.hypot(v.x, v.z) || 1, n = gen * (Math.sin(v.y * 0.9 + v.x * 0.35) * 0.6 + Math.sin(v.y * 2.3 - v.z * 0.8) * 0.3 + (rnd() - 0.5) * 0.35); p.setXYZ(i, v.x + v.x / r * n, v.y, v.z + v.z / r * n); } geo.computeVertexNormals(); return geo; };
  const kat = (rt, rb, h, bas, uz, mat, y, rep) => { const geo = kirisik(new THREE.CylinderGeometry(rt, rb, h, 90, 18, true, bas, uz), 0.9); const m = new THREE.Mesh(geo, mat); m.position.set(BX, y, BZ); g.add(m); if (rep && mat.map) { mat.map.repeat.set(rep, 1.2); } return m; };
  kat(47, 30.5, 38, Math.PI * 0.55, Math.PI * 1.55, kagitMat, 19, 3.2);           // arka büyük kâğıt
  kat(41, 31.5, 16, -Math.PI * 0.05, Math.PI * 0.75, kagitMat, 8, 0);            // ön sağa katlanan kanat
  kat(36, 28.5, 22, Math.PI * 0.62, Math.PI * 0.9, beyazMat, 11, 0);             // güllerin arkasındaki beyaz iç kâğıt (yaka)
  // gökyüzü: koyu mor, kâğıttaki yıldızlar gerçek yıldız olmuş
  { const n = 700, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, e = 0.15 + rnd() * 1.3, R = 140; pos.set([BX + Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, BZ + Math.sin(a) * Math.cos(e) * R], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    D.gokYildiz = new THREE.Points(geo, new THREE.PointsMaterial({ map: PARL, size: 1.6, color: 0xfff0dc, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); g.add(D.gokYildiz);
    const yd = yildizDoku(); D.buyukYildiz = [];
    for (let i = 0; i < 18; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: yd, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); const a = rnd() * Math.PI * 2, R = 22 + rnd() * 40; sp.position.set(BX + Math.cos(a) * R, 26 + rnd() * 30, BZ + Math.sin(a) * R); const s = 2 + rnd() * 2.5; sp.scale.set(s, s, 1); sp.userData.f = rnd() * 6; g.add(sp); D.buyukYildiz.push(sp); } }
  // ışıklar
  D.hemi = new THREE.HemisphereLight(0xffeef6, 0x3a2830, 0.75); D.hemi.visible = false; sahne.add(D.hemi);
  D.gun = new THREE.DirectionalLight(0xfff1e2, 0.95); D.gun.position.set(BX + 18, 42, BZ + 26); D.gun.target.position.set(BX, 0, BZ); sahne.add(D.gun); sahne.add(D.gun.target); D.gun.visible = false;
  D.arka = new THREE.DirectionalLight(0x9fb2ff, 0.35); D.arka.position.set(BX - 20, 18, BZ - 30); D.arka.target.position.set(BX, 0, BZ); sahne.add(D.arka); sahne.add(D.arka.target); D.arka.visible = false;
  D.pembeIsik = new THREE.PointLight(0xff4f9e, 0.35, 26, 1.6); D.pembeIsik.position.set(BX, 5.5, BZ); g.add(D.pembeIsik);
  // güller
  const S = 8.3, yesil = gulMat(RENK.y);
  const gulKur = (a, x, z, yuk, mat) => {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
    const sap = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, yuk, 10), yesil); sap.position.y = yuk / 2; grp.add(sap);
    const bas = new THREE.Group(); bas.position.y = yuk; grp.add(bas);
    const gul = gulYap(a, mat); bas.add(gul);
    const cn = a.renk === 't' ? 3 : 4; for (let k = 0; k < cn; k++) { const yp = yaprakYap(a.renk === 't' ? 1.6 : 2.3, 0.9, yesil); const an = k / cn * Math.PI * 2 + a.f; yp.position.set(Math.cos(an) * 0.4, -0.05, Math.sin(an) * 0.4); yp.rotation.y = -an + Math.PI / 2; yp.rotation.x = -0.45; bas.add(yp); }
    // dışa doğru hafif eğim: buketin kubbe şekli
    const dx = x - BX, dz = z - BZ, d = Math.hypot(dx, dz); if (d > 0.1) { bas.rotation.z = -dx / d * 0.22; bas.rotation.x = dz / d * 0.22; }
    return { grp, bas, gul, yuk };
  };
  ANILAR.forEach((a, i) => {
    a.f = i * 1.7; const mat = gulMat(RENK[a.renk]);
    const x = BX + a.gx * S + (rnd() - 0.5) * 1.2, z = BZ + a.gz * S + (rnd() - 0.5) * 1.2, yuk = 1.9 + rnd() * 0.9 + (a.renk === 't' ? 0.4 : 0);
    const k = gulKur(a, x, z, yuk, mat);
    const gul = { a, x, z, mat, ...k, cr: a.r1 * 0.78 + 0.5, gor: false, don: -1 };
    if (a.renk === 's') {   // siyah şönilin parıltıları
      const P = gul.gul.userData.pts, n = 150, pos = new Float32Array(n * 3); for (let j = 0; j < n; j++) { const q = P[Math.floor(rnd() * P.length)]; pos.set([q.x + (rnd() - 0.5) * 0.3, q.y + 0.18, q.z + (rnd() - 0.5) * 0.3], j * 3); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      gul.isilti = new THREE.Points(geo, new THREE.PointsMaterial({ map: PARL, size: 0.16, color: 0xe8e4ff, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending })); gul.bas.add(gul.isilti); }
    const hl = new THREE.Mesh(new THREE.RingGeometry(gul.cr + 0.2, gul.cr + 0.9, 48), new THREE.MeshBasicMaterial({ color: 0xffb3d1, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    hl.rotation.x = -Math.PI / 2; hl.position.set(x, 0.05, z); g.add(hl); gul.halka = hl;
    D.guller.push(gul);
  });
  { const a = { renk: 'p', r1: 3.3, f: 0.4 }; D.pembeMat = gulMat(RENK.p); const k = gulKur(a, BX, BZ, 3.4, D.pembeMat); D.pembe = { a, x: BX, z: BZ, ...k, cr: 3.0, acil: 0 }; k.bas.scale.setScalar(0.82); }
  // yerdeki dev yapraklar ve kopmuş tel parçaları
  for (let i = 0; i < 22; i++) { const yp = yaprakYap(2.6 + rnd() * 1.6, 1.1, yesil); const a = rnd() * Math.PI * 2, R = 6 + rnd() * 17; yp.position.set(BX + Math.cos(a) * R, 0.12, BZ + Math.sin(a) * R); yp.rotation.y = rnd() * 6.3; yp.scale.y = 0.4; g.add(yp); }
  // giriş: ayaklarının dibinde sevgi notu
  { const t = yaziDoku('Just For You', '96px "Great Vibes", cursive', '#4f463f', 1024, 200); const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.75), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(BX, 0.06, BZ + 17.5); g.add(m); }
  // havada süzülen tüyler
  { const n = 260, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([BX + (rnd() - 0.5) * 50, 0.5 + rnd() * 14, BZ + (rnd() - 0.5) * 50], i * 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    D.toz = new THREE.Points(geo, new THREE.PointsMaterial({ map: PARL, size: 0.22, color: 0xffe6f0, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(D.toz); }
  // final için yükselen ışık taneleri
  { const n = 220, pos = new Float32Array(n * 3), hz = new Float32Array(n); for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, R = rnd() * 4; pos.set([BX + Math.cos(a) * R, 3 + rnd() * 6, BZ + Math.sin(a) * R], i * 3); hz[i] = 0.6 + rnd() * 1.4; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    D.isikTane = new THREE.Points(geo, new THREE.PointsMaterial({ map: PARL, size: 0.5, color: 0xff9cc8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); D.isikTane.userData.hz = hz; g.add(D.isikTane); }
  D.patla = [];   // siyah→beyaz dönüşte saçılan parıltılar

  // ---------- yatak odası ----------
  O = { g: new THREE.Group() }; O.g.visible = false; sahne.add(O.g); const og = O.g;
  const La = (r) => new THREE.MeshLambertMaterial({ color: r });
  const kutu = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); og.add(m); return m; };
  const parke = (() => { const c = tuval(512, 512), x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = `rgb(${92 + rnd() * 16},${64 + rnd() * 10},${46 + rnd() * 8})`; x.fillRect(0, i * 64, 512, 62); x.fillStyle = 'rgba(30,20,14,.5)'; x.fillRect(0, i * 64 + 62, 512, 2); x.fillRect((i * 173) % 512, i * 64, 2, 64); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; })();
  const zm = new THREE.Mesh(new THREE.PlaneGeometry(OX * 2, OZ * 2), new THREE.MeshLambertMaterial({ map: parke })); zm.rotation.x = -Math.PI / 2; zm.position.set(RX, 0, RZ); og.add(zm);
  const duvar = La(0x4b3c46);
  kutu(OX * 2, OY, 0.1, duvar, RX, OY / 2, RZ - OZ); kutu(OX * 2, OY, 0.1, duvar, RX, OY / 2, RZ + OZ); kutu(0.1, OY, OZ * 2, duvar, RX - OX, OY / 2, RZ); kutu(0.1, OY, OZ * 2, duvar, RX + OX, OY / 2, RZ);
  kutu(OX * 2, 0.08, OZ * 2, La(0x2e252c), RX, OY, RZ);
  // yatak: başlık arka duvarda
  const ahsap = La(0x4a2f22), YB = { x: RX - 0.6, z: RZ - OZ + 1.15 };
  kutu(1.75, 0.34, 2.2, ahsap, YB.x, 0.17, YB.z); kutu(1.75, 1.05, 0.1, ahsap, YB.x, 0.55, RZ - OZ + 0.08);
  const yt2 = yorgan.clone(); yt2.needsUpdate = true; yt2.repeat.set(0.55, 0.55);
  const yatakM = new THREE.MeshLambertMaterial({ map: yt2 });
  kutu(1.68, 0.26, 2.1, yatakM, YB.x, 0.47, YB.z + 0.03);
  const yastik = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 10), La(0xf3eee6)); yastik.scale.set(1.7, 0.42, 0.85); yastik.position.set(YB.x, 0.68, RZ - OZ + 0.42); og.add(yastik);
  // komodin ve lamba
  kutu(0.5, 0.55, 0.45, ahsap, YB.x + 1.25, 0.275, RZ - OZ + 0.35);
  const lambaM = new THREE.MeshBasicMaterial({ color: 0xffd9a8 }); const ab = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.22, 16, 1, true), lambaM); ab.position.set(YB.x + 1.25, 0.86, RZ - OZ + 0.35); og.add(ab);
  O.lamba = new THREE.PointLight(0xffc48a, 1.1, 7, 1.4); O.lamba.position.set(YB.x + 1.2, 1.0, RZ - OZ + 0.5); og.add(O.lamba);
  O.hemi = new THREE.HemisphereLight(0xffe8f0, 0x3a2a30, 0.35); O.hemi.visible = false; sahne.add(O.hemi);
  // duvarda "1 Aralık"
  { const t = yaziDoku('1 Aralık', '150px "Great Vibes", cursive', '#ffd6e6', 1024, 256); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.5), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(RX + 1.2, 1.75, RZ - OZ + 0.07); og.add(m); }
  // pencere: gece
  { const c = tuval(256, 256), x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0e0a1c'); gr.addColorStop(1, '#2a1a34'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); x.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { x.globalAlpha = 0.4 + rnd() * 0.6; x.fillRect(rnd() * 256, rnd() * 200, 1.5, 1.5); } x.globalAlpha = 1; x.fillStyle = '#fff3d8'; x.beginPath(); x.arc(190, 60, 16, 0, 7); x.fill();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })); m.position.set(RX + OX - 0.06, 1.55, RZ - 0.3); m.rotation.y = -Math.PI / 2; og.add(m);
    kutu(0.06, 1.2, 0.06, ahsap, RX + OX - 0.05, 1.55, RZ - 0.3); kutu(0.06, 0.06, 1.4, ahsap, RX + OX - 0.05, 1.55, RZ - 0.3); }
  // yatağın üstündeki gerçek boyutlu buket (dev gül geometrilerini paylaşır, renkler birlikte değişir)
  O.buket = new THREE.Group(); og.add(O.buket);
  const mb = new THREE.Group(); O.buket.add(mb);
  const koni = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.03, 0.42, 28, 4, true, Math.PI * 0.5, Math.PI * 1.6), kagitMat); koni.position.y = -0.05; mb.add(koni);
  const ic = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.03, 0.34, 20, 2, true, Math.PI * 0.6, Math.PI * 1.1), beyazMat); ic.position.y = -0.02; mb.add(ic);
  [...D.guller, D.pembe].forEach(gl => { const m = new THREE.Mesh(gl.gul.geometry, gl.gul.material); m.scale.setScalar(MINI * (gl === D.pembe ? 0.82 : 1)); const dx = (gl.x - BX) * MINI * 1.05, dz = (gl.z - BZ) * MINI * 1.05; m.position.set(dx, 0.15 + (gl === D.pembe ? 0.02 : 0), dz); m.rotation.copy(gl.bas.rotation); mb.add(m); gl.mini = m; });
  mb.rotation.x = -1.25; mb.rotation.z = 0.5;    // yatağın üstüne yan yatırılmış
  O.buket.position.set(YB.x + 0.25, 0.72, YB.z + 0.25);
  O.buketNok = { x: YB.x + 0.25, z: YB.z + 0.25 };
  O.mumIsik = new THREE.PointLight(0xff6fae, 0, 1.4, 2); O.mumIsik.position.set(YB.x + 0.25, 0.95, YB.z + 0.25); og.add(O.mumIsik);
  O.YB = YB;
}

// ---------- akış ----------
function digerleriniKapa() {
  ['yo', 'kp', 'es', 'ey'].forEach(n => { try { const o = eval(n); if (o && o.aktif) { o.aktif = false; if (o.grup) o.grup.visible = false; if (o.hemi) o.hemi.visible = false; } } catch (e) {} });
  try { if (window.DG) { DG.aktif = false; DG.yatak = false; if (DG.grup) DG.grup.visible = false; if (DG.hemi) DG.hemi.visible = false; if (DG.gun) DG.gun.visible = false; if (DG.ben) DG.ben.visible = false; } } catch (e) {}
}
function odayaGir() {   // yatak odasında başla
  BK.yer = 'oda'; BK.hiz = 1.5; BK.kam = null;
  O.g.visible = true; O.hemi.visible = true; D.g.visible = false; D.hemi.visible = false; D.gun.visible = false; D.arka.visible = false;
  sahne.fog = new THREE.FogExp2(0x1a1218, 0.03); sahne.background = new THREE.Color(0x1a1218); kamera.far = 60; kamera.updateProjectionMatrix();
}
function ac() {
  kur(); dugmeKapa(); digerleriniKapa();
  BK.aktif = true; BK.adim = 0; odayaGir();
  kon.x = RX + 1.6; kon.z = RZ + OZ - 0.7; kon.vx = kon.vz = 0; kon.yaw = Math.atan2(-(O.buketNok.x - kon.x), -(O.buketNok.z - kon.z)); kon.pitch = -0.2; kon.oto = null; ikiliYon = kon.yaw; ikili.visible = true;
  kon.donuk = performance.now() + 1200;
  yaz('1 Aralık… Yatağın üstünde bir buket var. Yanına git.', 9000);
}
BK.ac = ac;
function kucul() {   // buketin içine gir: kamera buketin üstüne dalar
  BK.adim = 2; dugmeKapa(); yazKapa(); kon.donuk = 1e15;
  const hedef = new THREE.Vector3(O.buket.position.x, O.buket.position.y + 0.05, O.buket.position.z);
  BK.zoom = { t: 0, sure: 2.4, a: kamera.position.clone(), b: hedef.clone().add(new THREE.Vector3(0, 0.12, 0.02)), bak: hedef, fov0: kamera.fov, fov1: 28, tur: 'dal' };
  setTimeout(() => { gecis(true); }, 1900);
  setTimeout(() => {
    BK.zoom = null; kamera.fov = BK.fov0 || kamera.fov; try { boyutla(); } catch (e) {}
    BK.yer = 'dunya'; BK.hiz = 3.0; BK.kam = null;
    O.g.visible = false; O.hemi.visible = false; D.g.visible = true; D.hemi.visible = true; D.gun.visible = true; D.arka.visible = true;
    sahne.fog = new THREE.FogExp2(0x140d18, 0.011); sahne.background = new THREE.Color(0x140d18); kamera.far = 320; kamera.updateProjectionMatrix();
    kon.x = BX; kon.z = BZ + 19.5; kon.vx = kon.vz = 0; kon.yaw = 0; kon.pitch = 0.12; ikiliYon = 0; kon.oto = null;
    gecis(false); kon.donuk = performance.now() + 2000; BK.adim = 3; say.classList.add('acik'); sayYaz();
    yaz(SOZ_IREM.replace(/\n/g, ' '), 10000);
    setTimeout(() => { if (BK.adim === 3) yaz('Artık buketin içindesin. Her gül bir anı… Güllerin arasında dolaş.', 9000); }, 10500);
  }, 2600);
}
function sayYaz() { const n = D.guller.filter(g => g.gor).length; say.textContent = '♥ ' + n + ' / ' + D.guller.length; }

// anı kartı
let kartFotoZ = null, kartGul = null;
function aniAc(gl) {
  kartGul = gl; const a = gl.a; kon.donuk = 1e15; dugmeKapa(); yazKapa();
  bul('bkKartAd').textContent = a.ad;
  const fk = bul('bkKartFoto'); fk.innerHTML = ''; fk.style.display = a.foto.length ? '' : 'none';
  a.foto.forEach((f, i) => { const im = new Image(); im.src = 'foto/' + f; im.alt = ''; if (i === 0) im.className = 'gor'; fk.appendChild(im); });
  let k = 0; clearInterval(kartFotoZ); if (a.foto.length > 1) kartFotoZ = setInterval(() => { const ims = fk.querySelectorAll('img'); ims[k].classList.remove('gor'); k = (k + 1) % ims.length; ims[k].classList.add('gor'); }, 2800);
  bul('bkKartYazi').textContent = a.yazi;
  kart.classList.add('acik');
  if (a.sarki) { try { if (BK.ses) BK.ses.pause(); const s = new Audio('muzik/' + a.sarki); s.volume = 0; s.currentTime = a.bas || 0; const p = s.play(); if (p && p.catch) p.catch(() => {}); BK.ses = s; BK.sesHedef = 0.55; } catch (e) {} }
}
bul('bkKartKapa').addEventListener('click', () => {
  kart.classList.remove('acik'); clearInterval(kartFotoZ); BK.sesHedef = 0; kon.donuk = 0;
  const gl = kartGul; if (!gl) return; kartGul = null;
  const ilk = !gl.gor; gl.gor = true; sayYaz();
  if (gl.a.renk === 's' && gl.don < 0) { gl.don = 0; patlat(gl); yaz('Zor sandık… ama seninle kolaydı. ♥', 6500); }
  else if (gl.a.renk === 't') yaz('Henüz yazılmamış sayfalar… Bu tomurcuk, birlikte açacağımız günler için.', 7000);
  else if (ilk) yaz('♥', 2500);
  if (D.guller.every(g => g.gor) && BK.adim === 3) setTimeout(finalBasla, gl.a.renk === 's' ? 4200 : 1500);
});
function patlat(gl) {   // siyah → beyaz dönüşte saçılan parıltılar
  const n = 120, pos = new Float32Array(n * 3), hz = []; const wp = new THREE.Vector3(); gl.bas.getWorldPosition(wp);
  for (let i = 0; i < n; i++) { pos.set([wp.x, wp.y + 1, wp.z], i * 3); hz.push(new THREE.Vector3((rnd() - 0.5) * 6, 2 + rnd() * 5, (rnd() - 0.5) * 6)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ map: PARL, size: 0.45, color: 0xfff2f8, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }));
  D.g.add(p); D.patla.push({ p, hz, t: 0 });
}
function finalBasla() {
  BK.adim = 4; D.pembe.acil = 0.001;
  yaz('Bütün güller beyaza döndü… Ortadaki pembe gül açıyor. Ona yürü.', 12000);
}
function finalSoz() {
  BK.adim = 5; dugmeKapa(); yazKapa(); kon.donuk = 1e15; say.classList.remove('acik');
  son.innerHTML = SON_SATIRLAR.map(s => '<p>' + s + '</p>').join('') + '<button id="bkSonBtn">Geri dön</button>';
  son.classList.add('acik');
  try { if (BK.ses) BK.ses.pause(); const s = new Audio('muzik/eriyorum.mp3'); s.volume = 0; s.currentTime = 50; const p = s.play(); if (p && p.catch) p.catch(() => {}); BK.ses = s; BK.sesHedef = 0.5; } catch (e) {}
  const ps = son.querySelectorAll('p'); ps.forEach((p, i) => setTimeout(() => p.classList.add('gor'), 900 + i * 2600));
  const b = bul('bkSonBtn'); setTimeout(() => b.classList.add('gor'), 900 + ps.length * 2600 + 600);
  b.addEventListener('click', () => { son.classList.remove('acik'); buyu(); });
}
function buyu() {   // geri dön: kamera yükselir, bütün buket görünür, sonra yatak odasında gerçek buket
  BK.adim = 6; BK.sesHedef = 0.32;
  BK.zoom = { t: 0, sure: 4.2, a: kamera.position.clone(), b: new THREE.Vector3(BX + 0.01, 68, BZ + 14), bak: new THREE.Vector3(BX, 0, BZ), fov0: kamera.fov, fov1: kamera.fov, tur: 'yuksel' };
  setTimeout(() => gecis(true), 3900);
  setTimeout(() => {
    BK.zoom = null; try { boyutla(); } catch (e) {} odayaGir();
    O.mumIsik.intensity = 0.9; kon.x = O.buketNok.x + 0.9; kon.z = O.buketNok.z + 1.3; kon.vx = kon.vz = 0;
    kon.yaw = Math.atan2(-(O.buketNok.x - kon.x), -(O.buketNok.z - kon.z)); kon.pitch = -0.32; ikiliYon = kon.yaw;
    gecis(false); kon.donuk = performance.now() + 1500; BK.adim = 7;
    yaz('Hepsinin ortasında sen vardın. ♥', 9000);
    if (TEST) setTimeout(() => yaz('(Deneme sonu: buradan "Henüz yazılmamış sayfalar" odasına geçilecek.)', 12000), 9500);
  }, 4500);
}

// ---------- her kare ----------
BK.guncelle = function (dt, simdi) {
  if (BK.ses) { const v = BK.ses.volume, h = BK.sesHedef || 0; BK.ses.volume = sinir(v + (h - v) * Math.min(1, dt * (h > v ? 0.8 : 1.6)), 0, 1); if (h === 0 && BK.ses.volume < 0.01) { BK.ses.pause(); BK.ses = null; } }
  if (!BK.aktif) return;
  if (BK.msj && simdi < BK.msjBit) { if (yonKutu.textContent !== BK.msj) yonKutu.textContent = BK.msj; yonKutu.classList.add('acik'); } else if (BK.msj) { BK.msj = null; yonKutu.classList.remove('acik'); }
  const t = simdi / 1000;
  if (BK.zoom) { BK.zoom.t = Math.min(1, BK.zoom.t + dt / BK.zoom.sure); }
  if (BK.yer === 'oda') {
    O.lamba.intensity = 1.05 + 0.05 * Math.sin(t * 2.1);
    if (O.mumIsik.intensity > 0) O.mumIsik.intensity = 0.7 + 0.25 * Math.sin(t * 1.6);
    const d = Math.hypot(kon.x - O.buketNok.x, kon.z - O.buketNok.z);
    if (BK.adim === 0 && d < 1.55) { BK.adim = 1; yaz(SOZ_IREM.replace(/\n/g, ' '), 9000); }
    if (BK.adim === 1) { if (d < 1.75) dugme('Buketin içine gir ✨', kucul); else dugmeKapa(); }
    return;
  }
  // dev dünya
  D.buyukYildiz.forEach(s => { s.material.opacity = 0.55 + 0.45 * Math.sin(t * 1.3 + s.userData.f); });
  { const p = D.toz.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + dt * 0.25; if (y > 15) y = 0.4; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t * 0.4 + i) * dt * 0.15); } p.needsUpdate = true; }
  let yakin = null, yd = 1e9;
  D.guller.forEach((g, i) => {
    g.bas.rotation.y = 0.04 * Math.sin(t * 0.35 + i);
    if (g.isilti) g.isilti.material.opacity = 0.45 + 0.3 * Math.sin(t * 2.4 + i * 1.3);
    if (g.don >= 0 && g.don < 1) { g.don = Math.min(1, g.don + dt / 3.6); const e = yumusak(g.don); g.mat.color.setHex(RENK.s).lerp(new THREE.Color(RENK.b), e); g.mat.sheen.setHex(0x4a4458).lerp(new THREE.Color(0xffffff), e); if (g.isilti) g.isilti.material.color.setHex(0xffffff); }
    g.halka.material.opacity = g.gor ? 0.22 + 0.12 * Math.sin(t * 2 + i) : 0.05 + 0.05 * Math.sin(t * 3 + i);
    const d = Math.hypot(kon.x - g.x, kon.z - g.z) - g.cr; if (d < yd) { yd = d; yakin = g; }
  });
  D.patla = D.patla.filter(o => { o.t += dt; const p = o.p.geometry.attributes.position; for (let i = 0; i < o.hz.length; i++) { const v = o.hz[i]; p.setXYZ(i, p.getX(i) + v.x * dt, p.getY(i) + v.y * dt, p.getZ(i) + v.z * dt); v.y -= dt * 1.2; } p.needsUpdate = true; o.p.material.opacity = Math.max(0, 1 - o.t / 2.6); if (o.t > 2.6) { D.g.remove(o.p); o.p.geometry.dispose(); return false; } return true; });
  // pembe gül: final için açılır, diğerleri ona eğilir
  const P = D.pembe;
  if (P.acil > 0 && P.acil < 1) P.acil = Math.min(1, P.acil + dt / 5);
  const pa = yumusak(P.acil);
  P.bas.scale.setScalar(0.82 + 0.42 * pa); P.bas.rotation.y = t * 0.12 * pa + 0.03 * Math.sin(t * 0.5);
  D.pembeIsik.intensity = 0.35 + 2.4 * pa + 0.25 * pa * Math.sin(t * 2);
  D.pembeMat.emissive = D.pembeMat.emissive || new THREE.Color(); D.pembeMat.emissive.setHex(0xff2a8a).multiplyScalar(0.05 + 0.3 * pa);
  if (pa > 0) D.guller.forEach(g => { const dx = g.x - BX, dz = g.z - BZ, d = Math.hypot(dx, dz) || 1; g.bas.rotation.z = -dx / d * (0.22 - 0.42 * pa); g.bas.rotation.x = dz / d * (0.22 - 0.42 * pa); });
  { const m = D.isikTane.material; m.opacity = 0.85 * pa; if (pa > 0) { const p = D.isikTane.geometry.attributes.position, hz = D.isikTane.userData.hz; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + dt * hz[i]; if (y > 22) y = 4; p.setY(i, y); } p.needsUpdate = true; } }
  if (O && O.g.visible === false && P.mini) P.mini.scale.setScalar(MINI * (0.82 + 0.42 * pa));
  // dokunma düğmeleri
  if (BK.adim === 3 && !kart.classList.contains('acik')) {
    if (yakin && yd < 1.9) dugme(yakin.a.renk === 't' ? 'Tomurcuğa dokun' : (yakin.gor ? 'Anıya yeniden bak' : 'Anıyı aç ♥'), () => aniAc(yakin)); else dugmeKapa();
  } else if (BK.adim === 4) {
    const d = Math.hypot(kon.x - BX, kon.z - BZ) - P.cr;
    if (P.acil >= 1 && d < 2.2) dugme('Pembe güle dokun ♥', finalSoz); else dugmeKapa();
  }
};
// ---------- sınırlar ve kamera ----------
const ENGEL = () => { if (BK.yer === 'oda') { const Y = O.YB; return [{ x: Y.x - 0.45, z: Y.z - 0.6, r: 0.7 }, { x: Y.x + 0.45, z: Y.z - 0.6, r: 0.7 }, { x: Y.x - 0.45, z: Y.z + 0.5, r: 0.7 }, { x: Y.x + 0.45, z: Y.z + 0.5, r: 0.7 }, { x: Y.x + 1.25, z: RZ - OZ + 0.35, r: 0.4 }]; }
  return D.guller.map(g => ({ x: g.x, z: g.z, r: g.cr })).concat([{ x: BX, z: BZ, r: D.pembe.cr }]); };
BK.sinir = function () {
  if (BK.yer === 'oda') { kon.x = sinir(kon.x, RX - OX + 0.35, RX + OX - 0.35); kon.z = sinir(kon.z, RZ - OZ + 0.35, RZ + OZ - 0.35); }
  else { const dx = kon.x - BX, dz = kon.z - BZ, d = Math.hypot(dx, dz); if (d > DUNYA_R) { kon.x = BX + dx / d * DUNYA_R; kon.z = BZ + dz / d * DUNYA_R; } }
  try { engelleriItele(kon, 0.26, false, ENGEL()); } catch (e) {}
};
BK.kamSinir = function (cx, cy, cz) {
  if (BK.yer === 'oda') { cx = sinir(cx, RX - OX + 0.2, RX + OX - 0.2); cz = sinir(cz, RZ - OZ + 0.2, RZ + OZ - 0.2); cy = sinir(cy + 0.25, 0.4, OY - 0.2); }
  else { const dx = cx - BX, dz = cz - BZ, d = Math.hypot(dx, dz), R = DUNYA_R + 2; if (d > R) { cx = BX + dx / d * R; cz = BZ + dz / d * R; } cy = sinir(cy, 0.35, 30); }
  if (!BK.kam) BK.kam = new THREE.Vector3(cx, cy, cz); else { BK.kam.x += (cx - BK.kam.x) * 0.3; BK.kam.y += (cy - BK.kam.y) * 0.3; BK.kam.z += (cz - BK.kam.z) * 0.3; }
  return [BK.kam.x, BK.kam.y, BK.kam.z];
};
BK.kamOzel = function (kam) {
  const Z = BK.zoom; if (!Z) return; if (!BK.fov0) BK.fov0 = Z.fov0;
  const e = Z.tur === 'dal' ? Z.t * Z.t * Z.t : yumusak(Z.t);
  kam.position.lerpVectors(Z.a, Z.b, e);
  kam.fov = Z.fov0 + (Z.fov1 - Z.fov0) * e; kam.updateProjectionMatrix();
  kam.lookAt(Z.bak.x, Z.bak.y, Z.bak.z);
};

// ---------- başlatma ----------
BK.acik = BUKET_ACIK;
BK.debugGuller = () => (D ? D.guller : []);
if (TEST) {
  const h = document.querySelector('#giris h1'); if (h) h.textContent = '1 Aralık';
  const b = bul('basla'); if (b) b.addEventListener('click', () => setTimeout(ac, 140));
}
})();
