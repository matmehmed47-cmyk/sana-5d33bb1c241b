// ================= 1 Aralık: Gülleri Yaparken (buket odası, 2. sürüm) =================
// İrem'in kendi elleriyle yaptığı şönil tel buket: 1 pembe (kendisi), 4 siyah (kötü günler), 4 beyaz (iyi günler).
// Oyuncu odaya girer, İrem'in yanına oturur. İrem masada gülleri tel tel, yaprak yaprak yapar; sen izlersin.
// Pembe gül baştan sona yapılır (tel kesme → yaprak bağlama → bastırma → kırpma → kıvırma → yapraklar → birleştirme).
// Sonra diğer 8 gül hızlanan zamanla yapılır; her gül bir anıdır. Siyah güller anı açılınca beyaza döner.
// En sonda buket Paris desenli kâğıda sarılır, çantaya konur ve sana uzatılır.
// Deneme: adresin sonuna ?oda=buket eklenince oyun doğrudan bu odadan başlar.
// Normal oyunda AÇIK (BUKET_ACIK=true): doğum günü odasının son kapısından gelinir. Eski sürüm: buket-v1-yedek.js
(function () {
const BUKET_ACIK = true;   // normal oyunda 18 Kasım → 1 Aralık → Henüz yazılmamış sayfalar
const TEST = /[?&]oda=buket/.test(location.search);
const RX = 26000, RZ = -3000;           // oda merkezi
const OX = 2.0, OZ0 = -1.78, OZ1 = 1.6, OY = 2.65;   // oda sınırları (x: ±OX, z: OZ0..OZ1)
const MASA_Y = 0.75;
const DUVAR_Z = OZ0 + 0.12;   // masanın dayandığı duvar (2. odanın batı duvarı)
const BK = window.BK = { aktif: false, hazir: false, hiz: 0, hizCarp: 1, dt: 0.016 };
const bul = (id) => document.getElementById(id);
let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const yumusak = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const W = (x, y, z) => new THREE.Vector3(RX + x, y, RZ + z);   // oda içi koordinat → dünya

// ---------- anılar (yapım sırasıyla: siyah, beyaz, siyah, beyaz…) ----------
// renk: 's' siyah, 'b' beyaz, 't' tomurcuk (beyaz, henüz açmamış)
const ANILAR = [
  { ad: 'Buz pisti', renk: 's', foto: ['oda1-1.jpg'], sarki: 'kupa-kizi.mp3', bas: 40,
    yazi: 'Buz pisti… Düştük, kalktık, yine düştük.' },
  { ad: 'Çocukluk', renk: 'b', foto: ['cocuk1.jpg', 'cocuk2.jpg'], sarki: 'iki-cocuk.mp3', bas: 64,
    yazi: 'Birbirimizi tanımadan önceki iki çocuk.' },
  { ad: 'Motor garajı', renk: 's', foto: ['motor-a.jpg', 'motor-b.jpg', 'motor-c.jpg', 'motor-d.jpg'], sarki: 'serseri.mp3', bas: 35,
    yazi: 'Gecenin soğuğu, yolun yorgunluğu…' },
  { ad: 'Eymir', renk: 'b', foto: ['eymir-1.jpg', 'eymir-2.jpg', 'eymir-5.jpg', 'eymir-8.jpg'], sarki: 'coban-yildizi.mp3', bas: 55,
    yazi: 'Eymir\'de gün batımı, iki bisiklet, bir göl.' },
  { ad: 'Eskişehir', renk: 's', foto: ['eskisehir-1.jpg', 'eskisehir-4.jpg', 'eskisehir-7.jpg', 'eskisehir-14.jpg'], sarki: 'iki-yabanci.mp3', bas: 45,
    yazi: 'Garın önünden Met helvacısına tam 1600 metre yürüdük…' },
  { ad: '18 Kasım', renk: 'b', foto: ['dogum-1.jpg', 'dogum-3.jpg', 'dogum-5.jpg'], sarki: 'eriyorum.mp3', bas: 50,
    yazi: 'Doğum günün. Mumlar, pasta, en çok da sen.' },
  { ad: 'Kapadokya', renk: 's', foto: ['kapadokya-1.jpg', 'kapadokya-3.jpg', 'kapadokya-6.jpg', 'kapadokya-9.jpg'], sarki: 'napim-tabiatim-boyle.mp3', bas: 40,
    yazi: 'Toz, çamur, ATV… Kaskın içinde kum bile vardı.' },
  { ad: 'Henüz yazılmamış sayfalar', renk: 't', foto: [], sarki: null,
    yazi: 'Bu gül henüz açmadı.\nOnu birlikte açacağız.' }
];
// Yazılar TASLAK: Mehmetnur değiştirebilir.
const YAZI = {
  kapi: 'İrem odasında. Kapıya yürü, kapıyı aç.',
  gel: 'İrem sana bir şey vermek istiyor. Yanına git. ♥',
  giris1: '1 Aralık…',
  giris2: 'Bu buketi sen yaparken ben yanında yoktum.',
  giris3: 'Şimdi yanındayım. İzliyorum.',
  pembe: 'Önce pembe tel…',
  kes: 'Kesip parçalara ayırdın.',
  bagla: 'Yan yana dizip bağladın…',
  bastir: 'Bastırdın, şekil verdin.',
  kirp: 'Uçlarını yuvarladın.',
  kivir: 'Biraz da kıvırdın… ilk yaprak.',
  hizli: 'Bir yaprak… bir yaprak daha…',
  yesil: 'Biraz da yeşil.',
  birlestir: 'Ve yaprak yaprak… bir gül.',
  pembeSoz: '“Ortadaki pembe de benim,” demiştin.',
  siyah: 'Bir siyah… zor sandığımız bir gün.',
  beyaz: 'Bir beyaz… güzel bir gün.',
  tomurcuk: 'Bir de tomurcuk…',
  donus: 'Zor sandık… ama seninle kolaydı. ♥',
  topla: 'Hepsini bir araya topladın…',
  sar: 'Paris desenli kâğıda sardın.',
  uzat: 'Ve bana uzattın.',
  birak: 'Onu masaya, yapıldığı yere bırak. ♥',
  kalk: 'İrem ayağa kalktı…',
  saril: 'Ona sarıl. ♥',
  cikis: 'Kapıdan çık… Koridorda yeni bir kapı seni bekliyor.',
  aldi: 'Buketi eline aldı…',
  don: 'Şimdi İrem’in yanına dön. ♥'
};
const SON_SATIRLAR = [
  'Bana siyahların kötü günler olduğunu söylemiştin.',
  'Ama seninle geçen hiçbir gün siyah kalmadı.',
  'Zor sandığımız her şey, sen yanımdayken kolaylaştı.',
  'Hepsinin ortasında sen vardın…',
  'hep de sen olacaksın. ♥'
];
const RENK = { p: 0xff2585, s: 0x19171c, b: 0xf3f5f9, y: 0x2e7a33 };

// ---------- arayüz ----------
const stil = document.createElement('style');
stil.textContent = `
#bkBtn{position:fixed;left:50%;bottom:calc(64px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);font:inherit;font-size:22px;padding:12px 36px;border-radius:999px;border:2px solid #f07aa8;background:rgba(18,10,16,.82);color:#ffd6e6;opacity:0;pointer-events:none;transition:opacity .5s;z-index:9;box-shadow:0 0 26px rgba(240,21,127,.45);white-space:nowrap;-webkit-user-select:none;user-select:none}
#bkBtn.acik{opacity:1;pointer-events:auto}
#bkAlt{position:fixed;left:50%;bottom:calc(132px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(92vw,720px);text-align:center;font:clamp(24px,5.6vw,34px) "Caveat",cursive;color:#fff3e6;text-shadow:0 2px 12px rgba(0,0,0,.9),0 0 22px rgba(0,0,0,.6);opacity:0;transition:opacity 1.1s;z-index:8;pointer-events:none;line-height:1.25}
#bkAlt.acik{opacity:1}
#bkHiz{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9;font:16px system-ui,sans-serif;color:#ffd6e6;background:rgba(18,10,16,.55);border:1px solid rgba(240,122,168,.45);border-radius:999px;padding:7px 14px;opacity:0;pointer-events:none;transition:opacity .6s}
#bkHiz.acik{opacity:.85;pointer-events:auto}
#bkKam{position:fixed;right:14px;top:calc(14px + env(safe-area-inset-top,0px));z-index:9;font:15px system-ui,sans-serif;color:#ffd6e6;background:rgba(18,10,16,.55);border:1px solid rgba(240,122,168,.45);border-radius:999px;padding:7px 14px;opacity:0;pointer-events:none;transition:opacity .6s}
#bkKam.acik{opacity:.85;pointer-events:auto}
#bkPerde{position:fixed;inset:0;background:#000;z-index:7;opacity:0;pointer-events:none;transition:opacity 1.6s}
#bkPerde.acik{opacity:1}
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
#bkSon button.gor{opacity:1}`;
document.head.appendChild(stil);
const btn = document.createElement('button'); btn.id = 'bkBtn'; document.body.appendChild(btn);
const alt = document.createElement('div'); alt.id = 'bkAlt'; document.body.appendChild(alt);
const kamBtn = document.createElement('button'); kamBtn.id = 'bkKam'; kamBtn.textContent = '🎥 Yakın çekim'; document.body.appendChild(kamBtn);
kamBtn.addEventListener('click', () => { if (!O) return; O.sinema = !O.sinema; kamBtn.textContent = O.sinema ? '🚶 Serbest bak' : '🎥 Yakın çekim'; kamP = null; O.kamV = null; if (O.sinema) { O.bak.yaw0 = kon.yaw; O.bak.pitch0 = kon.pitch; } });
const hizBtn = document.createElement('button'); hizBtn.id = 'bkHiz'; hizBtn.textContent = '⏩ Hızlandır'; document.body.appendChild(hizBtn);
const perde = document.createElement('div'); perde.id = 'bkPerde'; document.body.appendChild(perde);
const kart = document.createElement('div'); kart.id = 'bkKart';
kart.innerHTML = '<div id="bkKartIc"><div id="bkKartAd"></div><div id="bkKartFoto"></div><div id="bkKartYazi"></div><button id="bkKartKapa">Kapat</button></div>';
document.body.appendChild(kart);
const son = document.createElement('div'); son.id = 'bkSon'; document.body.appendChild(son);
let btnIs = null;
function dugme(yazi, is) { if (btn.textContent !== yazi) btn.textContent = yazi; btnIs = is; btn.classList.add('acik'); }
function dugmeKapa() { btn.classList.remove('acik'); btnIs = null; }
btn.addEventListener('click', () => { const f = btnIs; if (!f) return; dugmeKapa(); f(); });
['pointerdown', 'touchstart'].forEach(ev => btn.addEventListener(ev, (e) => { if (O && O.sarilMod) { O.saril = true; if (e.cancelable) e.preventDefault(); } }, { passive: false }));
['pointerup', 'pointercancel', 'pointerleave', 'touchend', 'touchcancel'].forEach(ev => btn.addEventListener(ev, () => { if (O) O.saril = false; }));
hizBtn.addEventListener('click', () => { BK.hizCarp = BK.hizCarp > 1 ? 1 : 2.5; hizBtn.textContent = BK.hizCarp > 1 ? '▶ Normal hız' : '⏩ Hızlandır'; });
let altZ = null, altZ2 = null;
function yaz(m, sure) {
  clearTimeout(altZ); clearTimeout(altZ2); const dolu = alt.classList.contains('acik'); alt.classList.remove('acik');
  altZ2 = setTimeout(() => { alt.textContent = m; alt.classList.add('acik'); if (sure !== 0) altZ = setTimeout(() => alt.classList.remove('acik'), sure || 4200); }, dolu ? 600 : 0);
}

// ---------- sesler ----------
function ses() { try { return (typeof sesBagl !== 'undefined' && sesBagl) ? sesBagl : null; } catch (e) { return null; } }
function gurultu(sure, frek, q, guc) {
  const c = ses(); if (!c) return; const t = c.currentTime;
  const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * sure)), c.sampleRate), d = b.getChannelData(0);
  for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / d.length, 2);
  const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = frek; f.Q.value = q;
  const g = c.createGain(); g.gain.value = guc; s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
}
function makas() { gurultu(0.05, 5200, 1.4, 0.5); setTimeout(() => gurultu(0.03, 3000, 2, 0.25), 45); }
function hisirti() { gurultu(0.35, 1800, 0.6, 0.12); }
function bant() { gurultu(0.5, 900, 0.8, 0.14); }
// küçük müzik kutusu ezgisi (özgün, sade)
const MK = { acik: false, z: null, i: 0, ses: 0.05 };
const EZGI = [[72, 1], [76, 1], [79, 1], [76, 1], [74, 2], [71, 2], [72, 1], [76, 1], [81, 1], [79, 1], [77, 2], [76, 2],
  [74, 1], [77, 1], [81, 1], [77, 1], [76, 2], [72, 2], [71, 1], [74, 1], [79, 1], [77, 1], [76, 3], [0, 1]];
function nota(m, t, sure, guc) {
  const c = ses(); if (!c || !m) return; const f = 440 * Math.pow(2, (m - 69) / 12);
  [[1, 1], [2, 0.18], [3.01, 0.06]].forEach(([k, a]) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f * k;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(guc * a, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + sure + 0.05); });
}
function ezgiBasla() {
  if (MK.acik) return; const c = ses(); if (!c) return; MK.acik = true;
  const vur = 0.42; let sonraki = c.currentTime + 0.3;
  MK.z = setInterval(() => { if (!MK.acik) return; const c2 = ses(); if (!c2) return;
    if (sonraki < c2.currentTime) sonraki = c2.currentTime + 0.05;
    while (sonraki < c2.currentTime + 0.6) { const [m, u] = EZGI[MK.i % EZGI.length]; nota(m, sonraki, 2.2, MK.ses); if (MK.i % 4 === 0 && m) nota(m - 24, sonraki, 2.6, MK.ses * 0.45); sonraki += u * vur; MK.i++; } }, 150);
}
function ezgiDur() { MK.acik = false; clearInterval(MK.z); MK.z = null; }

// ---------- dokular ----------
function yildizCiz(x, c, y, r, dolgu) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; x.lineTo(c + Math.cos(a) * rr, y + Math.sin(a) * rr); } x.closePath(); x.fillStyle = dolgu; x.fill(); }
function eyfel(x, cx, by, h) {
  x.save(); x.strokeStyle = '#4f463f'; x.lineWidth = Math.max(1.5, h / 90); x.lineCap = 'round';
  const w = h * 0.36, ty = by - h;
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * w / 2, by); x.quadraticCurveTo(cx + s * w * 0.16, by - h * 0.45, cx + s * h * 0.012, ty + h * 0.1); x.stroke();
    x.beginPath(); x.moveTo(cx + s * w * 0.3, by); x.quadraticCurveTo(cx + s * w * 0.08, by - h * 0.42, cx + s * h * 0.008, ty + h * 0.12); x.stroke(); }
  x.beginPath(); x.arc(cx, by - h * 0.02, w * 0.26, Math.PI, 0); x.stroke();
  for (const f of [0.28, 0.55, 0.78]) { const yy = by - h * f, ww = w * 0.5 * Math.pow(1 - f, 1.25) + h * 0.015; x.beginPath(); x.moveTo(cx - ww, yy); x.lineTo(cx + ww, yy); x.stroke();
    for (let k = 0; k < 5; k++) { const a = -ww + (2 * ww) * k / 4; x.beginPath(); x.moveTo(cx + a, yy); x.lineTo(cx + a * 0.8, yy - h * 0.06); x.stroke(); } }
  x.beginPath(); x.moveTo(cx, ty + h * 0.1); x.lineTo(cx, ty - h * 0.04); x.stroke(); x.restore();
}
function kagitDoku() {   // fotoğraftaki Paris desenli ambalaj kâğıdı: harita çizgileri, yıldız, pul, damga, Eyfel, "lim" formülleri, FASHION/STYLE
  const Wd = 2048, H = 1024, c = tuval(Wd, H), x = c.getContext('2d');
  x.fillStyle = '#f1ece1'; x.fillRect(0, 0, Wd, H);
  for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(${150 + rnd() * 40},${135 + rnd() * 30},${110 + rnd() * 20},${0.025 + rnd() * 0.035})`; x.beginPath(); x.arc(rnd() * Wd, rnd() * H, 20 + rnd() * 90, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(110,104,98,.28)'; x.lineWidth = 1.3;
  for (let i = 0; i < 34; i++) { x.beginPath(); let px = rnd() * Wd, py = rnd() * H; x.moveTo(px, py); for (let k = 0; k < 8; k++) { px += (rnd() - 0.5) * 200; py += (rnd() - 0.5) * 130; x.lineTo(px, py); } x.stroke(); }
  x.fillStyle = 'rgba(60,55,50,.82)';
  const formul = ['lim x→∞ (x+1)/x', 'lim x→0 sin x / x', 'lim (x²−1)/(x−1)', 'lim xchgTx', 'x² + 3x − 1', 'lim x→a f(x)'];
  for (let i = 0; i < 16; i++) { x.save(); x.translate(rnd() * Wd, rnd() * H); x.rotate((rnd() - 0.5) * 0.6); x.font = `italic ${20 + rnd() * 10}px "Caveat", cursive`; x.fillText(formul[i % formul.length], 0, 0); x.restore(); }
  const yazilar = ['fashion', 'STYLE', 'FASHION', 'Paris', 'style'];
  for (let i = 0; i < 40; i++) { x.save(); x.translate(rnd() * Wd, rnd() * H); x.rotate(rnd() < 0.35 ? -Math.PI / 2 + (rnd() - 0.5) * 0.3 : (rnd() - 0.5) * 0.3);
    const y = yazilar[Math.floor(rnd() * yazilar.length)]; x.font = (y === y.toUpperCase() ? 'bold ' : 'italic ') + (16 + rnd() * 14) + 'px serif'; x.fillText(y, 0, 0); x.restore(); }
  x.fillStyle = 'rgba(70,62,56,.5)'; x.font = '13px serif';
  for (let i = 0; i < 30; i++) { const px = rnd() * Wd, py = rnd() * H; for (let k = 0; k < 3; k++) x.fillText('Il était une fois à Paris, une lettre pour toi', px, py + k * 15); }
  for (let i = 0; i < 7; i++) { x.save(); const px = 150 + i * 290 + rnd() * 60, py = 260 + (i % 2) * 500 + rnd() * 60; x.translate(px, py); x.rotate((rnd() - 0.5) * 0.5 - (i % 3 === 0 ? 1.2 : 0)); eyfel(x, 0, 0, 200 + rnd() * 80); x.restore(); }
  for (let i = 0; i < 14; i++) {
    const px = rnd() * (Wd - 120), py = rnd() * (H - 140), pw = 66, ph = 84; x.fillStyle = '#e4dccb'; x.fillRect(px, py, pw, ph);
    x.fillStyle = '#f1ece1'; for (let k = 0; k <= 8; k++) { for (const [a, b] of [[px + k * pw / 8, py], [px + k * pw / 8, py + ph], [px, py + k * ph / 8], [px + pw, py + k * ph / 8]]) { x.beginPath(); x.arc(a, b, 3.2, 0, 7); x.fill(); } }
    x.fillStyle = 'rgba(120,108,96,.75)'; x.fillRect(px + 9, py + 9, pw - 18, ph - 30); x.fillStyle = '#4f463f'; x.font = 'bold 15px serif'; x.fillText('5', px + 10, py + ph - 8); }
  for (let i = 0; i < 10; i++) {
    const px = rnd() * Wd, py = rnd() * H; x.strokeStyle = 'rgba(79,70,63,.7)'; x.lineWidth = 2;
    x.beginPath(); x.arc(px, py, 34, 0, 7); x.stroke(); x.beginPath(); x.arc(px, py, 26, 0, 7); x.stroke();
    for (let k = 0; k < 6; k++) { x.beginPath(); for (let s = 0; s < 140; s += 4) x.lineTo(px + 40 + s, py - 15 + k * 6 + Math.sin(s / 9) * 3); x.stroke(); } }
  for (let i = 0; i < 8; i++) { const px = rnd() * (Wd - 200), py = 40 + rnd() * (H - 90); x.strokeStyle = '#4f463f'; x.lineWidth = 2; x.strokeRect(px, py, 150, 70); x.strokeRect(px + 5, py + 5, 140, 60);
    x.fillStyle = '#4f463f'; x.font = '24px "Great Vibes", cursive'; x.fillText('Just For You', px + 14, py + 42); }
  for (let i = 0; i < 60; i++) yildizCiz(x, rnd() * Wd, rnd() * H, 8 + rnd() * 10, 'rgba(70,58,48,.9)');
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
function tuyDoku() {   // şönil tel: ortada bükülmüş tel izi (enine kabartı) + dağınık tüyler
  const c = tuval(256, 64), x = c.getContext('2d'); x.fillStyle = '#d8d8d8'; x.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 16; i++) { const g = x.createLinearGradient(i * 16, 0, i * 16 + 16, 0); g.addColorStop(0, 'rgba(70,70,70,.35)'); g.addColorStop(0.5, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(70,70,70,.35)'); x.fillStyle = g; x.fillRect(i * 16, 0, 16, 64); }
  for (let i = 0; i < 1400; i++) { const px = rnd() * 256, py = rnd() * 64, l = 3 + rnd() * 8, a = Math.PI / 2 + (rnd() - 0.5) * 1.4; const v = rnd() < 0.55 ? 255 : 70; x.strokeStyle = `rgba(${v},${v},${v},${0.2 + rnd() * 0.35})`; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function orguDoku() {   // beyaz triko kazak
  const c = tuval(256, 256), x = c.getContext('2d'); x.fillStyle = '#ece6da'; x.fillRect(0, 0, 256, 256);
  for (let col = 0; col < 16; col++) for (let r = 0; r < 32; r++) { const px = col * 16, py = r * 8; x.fillStyle = `rgba(255,255,255,${0.35 + rnd() * 0.1})`;
    x.beginPath(); x.ellipse(px + 4, py + 4, 3.6, 4.6, -0.5, 0, 7); x.fill(); x.beginPath(); x.ellipse(px + 12, py + 4, 3.6, 4.6, 0.5, 0, 7); x.fill();
    x.fillStyle = 'rgba(120,108,90,.18)'; x.fillRect(px + 7.5, py, 1, 8); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
}
function kumasDoku(renk) {   // eşarp kumaşı: ince dokuma + yumuşak kıvrım gölgeleri
  const c = tuval(256, 256), x = c.getContext('2d'); x.fillStyle = renk; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 2) { x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(i, 0, 1, 256); x.fillStyle = 'rgba(255,255,255,.04)'; x.fillRect(0, i, 256, 1); }
  for (let i = 0; i < 10; i++) { const g = x.createLinearGradient(i * 26, 0, i * 26 + 26, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(i * 26, 0, 26, 256); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function ahsapDoku(a, b) {
  const c = tuval(512, 256), x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 90; i++) { x.strokeStyle = b; x.globalAlpha = 0.08 + rnd() * 0.15; x.lineWidth = 1 + rnd() * 2; x.beginPath(); const y0 = rnd() * 256; x.moveTo(0, y0); for (let k = 0; k <= 512; k += 32) x.lineTo(k, y0 + Math.sin(k / 70 + i) * 5 + (rnd() - 0.5) * 2); x.stroke(); }
  x.globalAlpha = 1; const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function duvarDoku() { const c = tuval(256, 256), x = c.getContext('2d'); x.fillStyle = '#e9dccb'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '120,100,80'},${0.03 + rnd() * 0.04})`; x.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3); return t; }
function gokDoku() { const c = tuval(256, 256), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#070a1c'); g.addColorStop(0.7, '#17183a'); g.addColorStop(1, '#3a2a4a'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.7})`; x.fillRect(rnd() * 256, rnd() * 170, 1.2, 1.2); }
  for (let i = 0; i < 26; i++) { const bx = rnd() * 256, bw = 12 + rnd() * 26, bh = 20 + rnd() * 50; x.fillStyle = '#0b0b16'; x.fillRect(bx, 256 - bh, bw, bh);
    for (let k = 0; k < 6; k++) if (rnd() < 0.6) { x.fillStyle = `rgba(255,${200 + rnd() * 40},${120 + rnd() * 60},.85)`; x.fillRect(bx + 2 + rnd() * (bw - 5), 256 - bh + 4 + rnd() * (bh - 8), 2.5, 2.5); } }
  x.fillStyle = '#fff6dc'; x.shadowColor = '#fff6dc'; x.shadowBlur = 14; x.beginPath(); x.arc(190, 50, 13, 0, 7); x.fill(); x.shadowBlur = 0; x.fillStyle = '#17183a'; x.beginPath(); x.arc(196, 46, 12, 0, 7); x.fill();
  return new THREE.CanvasTexture(c); }
function saatDoku() { const c = tuval(256, 256), x = c.getContext('2d'); x.fillStyle = '#f7f1e6'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = '#3a3030'; x.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.lineWidth = i % 3 ? 3 : 6; x.beginPath(); x.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); x.lineTo(128 + Math.sin(a) * 86, 128 - Math.cos(a) * 86); x.stroke(); }
  return new THREE.CanvasTexture(c); }
function parlakNokta() { const c = tuval(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
// yüz: başın küre dokusu (eşit-açılı; önü u=0.25). bak=0: gözler aşağıda (işine bakıyor), bak=1: sana bakıp gülümsüyor
function yuzDoku(bak) {
  const c = tuval(1024, 512), x = c.getContext('2d'); x.fillStyle = '#f0cdb6'; x.fillRect(0, 0, 1024, 512);
  const g0 = x.createRadialGradient(256, 270, 20, 256, 270, 210); g0.addColorStop(0, 'rgba(255,225,210,.5)'); g0.addColorStop(1, 'rgba(200,150,130,0)'); x.fillStyle = g0; x.fillRect(0, 0, 1024, 512);
  const cx = 256, ey = 262;
  [-1, 1].forEach(s => { const ex = cx + s * 54;
    x.fillStyle = 'rgba(232,130,130,.22)'; x.beginPath(); x.ellipse(cx + s * 78, 318, 34, 20, 0, 0, 7); x.fill();
    x.strokeStyle = '#3a2620'; x.lineCap = 'round'; x.lineWidth = 7; x.beginPath(); x.moveTo(ex - s * 30, ey - 34); x.quadraticCurveTo(ex, ey - 46 - (bak ? 4 : 0), ex + s * 32, ey - 36); x.stroke();
    if (bak) { x.fillStyle = '#fbf7f2'; x.beginPath(); x.ellipse(ex, ey, 22, 12, 0, 0, 7); x.fill(); x.fillStyle = '#3b2418'; x.beginPath(); x.arc(ex, ey + 1, 10, 0, 7); x.fill(); x.fillStyle = '#120a08'; x.beginPath(); x.arc(ex, ey + 1, 5, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex + 3, ey - 3, 2.6, 0, 7); x.fill();
      x.strokeStyle = '#1e1410'; x.lineWidth = 4.5; x.beginPath(); x.ellipse(ex, ey + 2, 24, 14, 0, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); }
    else { x.strokeStyle = '#1e1410'; x.lineWidth = 5; x.beginPath(); x.ellipse(ex, ey - 2, 22, 9, 0, 0.12, Math.PI - 0.12); x.stroke();
      x.lineWidth = 2.2; for (let k = 0; k < 6; k++) { const a = 0.35 + k * 0.48; x.beginPath(); x.moveTo(ex + Math.cos(a) * 22, ey - 2 + Math.sin(a) * 9); x.lineTo(ex + Math.cos(a) * 25, ey + 3 + Math.sin(a) * 11); x.stroke(); } } });
  x.strokeStyle = 'rgba(150,90,70,.35)'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx - 8, 300); x.quadraticCurveTo(cx - 14, 318, cx + 2, 322); x.stroke();
  x.fillStyle = '#c4566a'; x.beginPath();
  if (bak) { x.moveTo(cx - 30, 350); x.quadraticCurveTo(cx, 372, cx + 30, 350); x.quadraticCurveTo(cx, 360, cx - 30, 350); x.fill(); x.strokeStyle = '#a23c50'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 32, 349); x.quadraticCurveTo(cx, 366, cx + 32, 349); x.stroke(); }
  else { x.ellipse(cx, 352, 20, 6, 0, 0, 7); x.fill(); x.strokeStyle = '#9a3a4c'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(cx - 20, 352); x.quadraticCurveTo(cx, 357, cx + 20, 352); x.stroke(); }
  return new THREE.CanvasTexture(c);
}

// ---------- geometri yardımcıları ----------
function birlestir(list) {   // birden çok BufferGeometry'yi tek geometriye birleştir (konum, normal, uv, indeks)
  let nv = 0, ni = 0; list.forEach(g => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), ix = new Uint32Array(ni);
  let ov = 0, oi = 0;
  list.forEach(g => { const c = g.attributes.position.count; pos.set(g.attributes.position.array, ov * 3); nor.set(g.attributes.normal.array, ov * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, ov * 2);
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) ix[oi + i] = a[i] + ov; oi += a.length; } else { for (let i = 0; i < c; i++) ix[oi + i] = ov + i; oi += c; }
    ov += c; g.dispose(); });
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(pos, 3)); r.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); r.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); r.setIndex(new THREE.BufferAttribute(ix, 1));
  return r;
}
const TEL_R = 0.0029;   // şönil tel yarıçapı (yaklaşık 6 mm kalınlık)
function telGeo(pts, r, seg) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg || 18, r || TEL_R, 6, false); }
// Taç yaprağı: N kısa tel yan yana. m: {sekil, cukur, kirp, kivir} (0..1). Videodaki gibi: dizilir → bağlanır → bastırılır → üstü yuvarlak kırpılır → dışa kıvrılır.
function yaprakNoktalar(N, L, Wd, m, tohum) {
  const teller = [];
  for (let i = 0; i < N; i++) {
    const xi = N > 1 ? (i / (N - 1)) * 2 - 1 : 0, pts = [];
    const Lw = L * ((1 - m.kirp) + m.kirp * Math.sqrt(Math.max(0.05, 1 - 0.7 * xi * xi)));
    for (let k = 0; k <= 10; k++) {
      const u = k / 10, y = u * Lw;
      const gf = (1 - m.sekil) + m.sekil * (0.34 + 0.66 * Math.sin(Math.min(1, u * 1.45 + 0.12) * Math.PI / 2));
      const xx = xi * Wd / 2 * gf + 0.0007 * Math.sin(u * 9 + i * 2.3 + tohum);
      const z = -m.cukur * xi * xi * Wd * 0.34 * (0.25 + 0.75 * u) - m.cukur * 0.05 * Wd * Math.sin(u * Math.PI)
              + m.kivir * Math.pow(u, 2.4) * Lw * 0.34 * (1 - 0.25 * xi * xi) + 0.0006 * Math.sin(u * 7 + tohum + i);
      pts.push(V(xx, y, z));
    }
    teller.push(pts);
  }
  return teller;
}
function baglayiciGeo(Wd, m) {   // tabanı saran tel (3 tur sarmal)
  const pts = [], R = Wd / 2 * ((1 - m.sekil) + m.sekil * 0.36) + TEL_R * 1.2;
  for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 6, y = 0.004 + i / 60 * 0.007; pts.push(V(Math.cos(a) * R, y, Math.sin(a) * R * 0.45 - m.cukur * 0.002)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, TEL_R * 0.95, 6, false);
}
function yaprakGeo(N, L, Wd, m, tohum) {
  return birlestir(yaprakNoktalar(N, L, Wd, m, tohum || 0).map(p => telGeo(p)).concat([baglayiciGeo(Wd, m)]));
}
// halkalar: iç (sıkı, dik), orta, dış (açık) — toplam 12 yaprak
const HALKA = [{ n: 3, L: 0.03, Wd: 0.024, N: 4, r: 0.0035, egim: 0.1, y: 0.012, m: { sekil: 1, cukur: 1, kirp: 1, kivir: 0.1 } },
               { n: 4, L: 0.039, Wd: 0.03, N: 5, r: 0.0095, egim: 0.4, y: 0.006, m: { sekil: 1, cukur: 0.85, kirp: 1, kivir: 0.35 } },
               { n: 5, L: 0.047, Wd: 0.035, N: 6, r: 0.0155, egim: 0.78, y: 0, m: { sekil: 1, cukur: 0.7, kirp: 1, kivir: 0.7 } }];
const TOMURCUK = [{ n: 3, L: 0.026, Wd: 0.022, N: 4, r: 0.003, egim: 0.05, y: 0.008, m: { sekil: 1, cukur: 1, kirp: 1, kivir: 0.05 } },
                  { n: 4, L: 0.033, Wd: 0.027, N: 5, r: 0.007, egim: 0.18, y: 0.003, m: { sekil: 1, cukur: 0.95, kirp: 1, kivir: 0.15 } }];
const YGEO = {};
function yGeo(h, j) { const k = (h === TOMURCUK ? 't' : 'g') + j; if (!YGEO[k]) { const d = h[j]; YGEO[k] = yaprakGeo(d.N, d.L, d.Wd, d.m, j * 1.7); } return YGEO[k]; }
let TUY = null, PARL = null, CANAK_GEO = null;
const MAT = {};
function telMat(renk) {
  if (MAT[renk]) return MAT[renk];
  const m = new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.9, metalness: 0, map: TUY, bumpMap: TUY, bumpScale: 0.0012 });
  m.sheen = new THREE.Color(renk === RENK.s ? 0x6a6470 : (renk === RENK.p ? 0xffa0cc : (renk === RENK.y ? 0x9ad89a : 0xffffff)));
  if (renk === RENK.b) m.emissive = new THREE.Color(0x101014);
  MAT[renk] = m; return m;
}
function ilmekYaprakGeo(boy, en) {   // yeşil tel yaprak: kapalı ilmek + orta damar
  const pts = []; for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 2; pts.push(V(Math.sin(t) * en * 0.5 * Math.sqrt(Math.abs(Math.sin(t / 2))), (1 - Math.cos(t)) * 0.5 * boy, 0.002 * Math.sin(t * 3))); }
  const a = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, TEL_R * 0.9, 6, true);
  const b = telGeo([V(0, 0, 0), V(0, boy * 0.5, 0.001), V(0, boy * 0.95, 0)], TEL_R * 0.85, 10);
  return birlestir([a, b]);
}
// gül: 12 taç yaprağı + çanak yapraklar + sap. Yapraklar ayrı ayrı görünür olur (yapım animasyonu için).
function gulYap(renk, tomurcuk) {
  const g = new THREE.Group(), bas = new THREE.Group(); g.add(bas);
  const H = tomurcuk ? TOMURCUK : HALKA, mat = telMat(renk);
  const yapraklar = [];
  H.forEach((d, j) => { for (let k = 0; k < d.n; k++) {
    const piv = new THREE.Group(); piv.rotation.y = k * Math.PI * 2 / d.n + j * 0.72; bas.add(piv);
    const m = new THREE.Mesh(yGeo(H, j), mat); m.position.set(0, d.y, d.r); m.rotation.x = d.egim; m.castShadow = true; piv.add(m);
    piv.userData = { hedefDon: piv.rotation.y, m }; yapraklar.push(piv); } });
  const yesil = telMat(RENK.y), canak = new THREE.Group(); bas.add(canak);
  for (let k = 0; k < 5; k++) { const p = new THREE.Group(); p.rotation.y = k * Math.PI * 2 / 5 + 0.3; canak.add(p); const m = new THREE.Mesh(CANAK_GEO, yesil); m.position.set(0, 0.002, 0.008); m.rotation.x = 2.1; m.castShadow = true; p.add(m); }
  const sap = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.22, 6), new THREE.MeshPhongMaterial({ color: 0x24502a, shininess: 20 })); sap.position.y = -0.11; bas.add(sap);
  g.userData = { bas, yapraklar, canak, sap, mat, renk };
  return g;
}
function gulGoster(g, oran) {   // 0..1: yapraklar sırayla belirir (hızlı güller için)
  const Y = g.userData.yapraklar, n = Y.length;
  Y.forEach((p, i) => { const a = Math.max(0, Math.min(1, oran * (n + 3) - i)); const e = a <= 0 ? 0 : 1 + 0.18 * Math.sin(a * Math.PI);
    p.visible = a > 0; p.position.set(0, 0, 0); p.rotation.y = p.userData.hedefDon; p.scale.setScalar(Math.max(0.001, yumusak(a) * e)); });
  const c = Math.max(0, Math.min(1, oran * (n + 3) - n)); g.userData.canak.visible = c > 0; g.userData.canak.scale.setScalar(Math.max(0.001, yumusak(c)));
  g.userData.sap.visible = c > 0.5;
}

// ---------- insan: oturan İrem (Gülüm kuklasının gerçekçi hâli) ----------
const TEN = 0xf0cdb6;
function tenMat() { return new THREE.MeshPhongMaterial({ color: TEN, emissive: 0x2a120a, shininess: 14, specular: 0x221a18 }); }
function elYap(s) {   // s: +1 sağ el, -1 sol el. Bilek orijinde; parmaklar +Y, avuç +Z yönünde; başparmak s yönünde (+X sağ el)
  const g = new THREE.Group(), ten = tenMat(), tirnak = new THREE.MeshPhongMaterial({ color: 0xf4c6c0, shininess: 60, specular: 0x555555 });
  const avuc = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), ten); avuc.scale.set(0.038, 0.047, 0.0135); avuc.position.set(0, 0.046, 0.002); avuc.castShadow = true; g.add(avuc);
  const bilek = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.03, 12), ten); bilek.scale.z = 0.6; bilek.position.y = 0.006; g.add(bilek);
  const parmak = [];
  [[0.024, 0.066, 0.0082], [0.008, 0.073, 0.0085], [-0.008, 0.068, 0.0080], [-0.023, 0.054, 0.0070]].forEach(([dx, boy, r]) => {
    const ana = new THREE.Group(); ana.position.set(s * dx, 0.088 - Math.abs(dx) * 0.25, 0.001); g.add(ana);
    const zincir = []; let ust = ana; const oran = [0.44, 0.31, 0.25];
    oran.forEach((o, k) => { const j = k === 0 ? ana : new THREE.Group(); if (k > 0) { j.position.y = boy * oran[k - 1]; ust.add(j); }
      const L = boy * o, rr = r * (1 - k * 0.08), m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr * 1.04, L, 10), ten); m.position.y = L / 2; m.castShadow = true; j.add(m);
      j.add(new THREE.Mesh(new THREE.SphereGeometry(rr, 10, 8), ten));
      if (k === 2) { const uc = new THREE.Mesh(new THREE.SphereGeometry(rr * 0.92, 10, 8), ten); uc.position.y = L; j.add(uc);
        const t = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), tirnak); t.scale.set(rr * 0.72, rr * 0.9, rr * 0.32); t.position.set(0, L * 0.72, -rr * 0.62); j.add(t); }
      zincir.push(j); ust = j; });
    parmak.push(zincir); });
  const bp = new THREE.Group(); bp.position.set(s * 0.03, 0.022, 0.008); g.add(bp);
  const bz = []; let u = bp; [0.032, 0.026, 0.022].forEach((L, k) => { const j = k === 0 ? bp : new THREE.Group(); if (k > 0) { j.position.y = [0.032, 0.026][k - 1]; u.add(j); }
    const r = 0.0098 - k * 0.0008, m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r, L, 10), ten); m.position.y = L / 2; m.castShadow = true; j.add(m); j.add(new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), ten));
    if (k === 2) { const uc = new THREE.Mesh(new THREE.SphereGeometry(r * 0.85, 10, 8), ten); uc.position.y = L; j.add(uc); const t = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), tirnak); t.scale.set(r * 0.7, r * 0.9, r * 0.3); t.position.set(0, L * 0.72, -r * 0.6); j.add(t); }
    bz.push(j); u = j; });
  g.userData = { s, parmak, bp: bz };
  return g;
}
function elPoz(el, kivrim, cimdik) {   // kivrim: 0 açık … 1 yumruk; cimdik: başparmak-işaret parmağı buluşması
  const U = el.userData, s = U.s;
  U.parmak.forEach((z, i) => { const c = Math.min(1, kivrim + (i === 0 ? cimdik * 0.25 : 0) + (i === 3 ? 0.08 : 0) + i * 0.02);
    z[0].rotation.x = c * 1.05; z[1].rotation.x = c * 1.35; z[2].rotation.x = c * 0.95; z[0].rotation.z = -s * (i - 1.5) * 0.05 * (1 - c); });
  U.bp[0].rotation.set(0.35 + cimdik * 0.55 + kivrim * 0.2, 0, -s * (0.75 - cimdik * 0.35));
  U.bp[1].rotation.x = 0.2 + cimdik * 0.35; U.bp[2].rotation.x = 0.15 + cimdik * 0.45;
}
const CIMDIK = (s) => V(s * 0.016, 0.105, 0.03);   // elin yerel uzayında başparmak-işaret buluşma noktası
function iremYap() {
  const g = new THREE.Group();
  const kazak = new THREE.MeshPhongMaterial({ color: 0xf4efe6, map: orguDoku(), shininess: 4 });
  const esarpM = new THREE.MeshPhongMaterial({ color: 0xffffff, map: kumasDoku('#5d2026'), shininess: 18, specular: 0x2a1416, side: THREE.DoubleSide });
  const pant = new THREE.MeshPhongMaterial({ color: 0x3e2219, shininess: 6 }), ten = tenMat();
  // bacaklar (oturuyor): uyluk ileri (+z yerel), baldır aşağı
  const bacak = [-1, 1].map(s => { const h = new THREE.Group(); h.position.set(s * 0.09, 0.5, -0.01); g.add(h);   // kalça: uyluk +z yönünde
    const u = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.42, 12), pant); u.rotation.x = Math.PI / 2; u.position.set(0, 0, 0.21); h.add(u);
    const k = new THREE.Group(); k.position.set(s * 0.005, 0, 0.42); h.add(k);   // diz: baldır -y yönünde
    const dz = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 8), pant); k.add(dz);
    const bl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.44, 12), pant); bl.position.set(0, -0.22, 0); k.add(bl);
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.06, 0.23), new THREE.MeshPhongMaterial({ color: 0x23232c })); a.position.set(0, -0.47, 0.06); k.add(a);
    return { h, k }; });
  // gövde (öne eğik)
  const gv = new THREE.Group(); gv.position.set(0, 0.47, 0); gv.rotation.x = 0.2; g.add(gv);
  const prof = [[0.0, 0.145], [0.06, 0.15], [0.16, 0.128], [0.28, 0.142], [0.38, 0.158], [0.45, 0.16], [0.49, 0.13], [0.52, 0.07]].map(([y, r]) => new THREE.Vector2(r, y));
  const govde = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), kazak); govde.scale.z = 0.66; gv.add(govde);
  // omuzlar: yerel -x kişinin sağı (ileri +z), bu yüzden sol omuz (s=-1) +x'te
  const omuz = [-1, 1].map(s => { const o = new THREE.Object3D(); o.position.set(-s * 0.165, 0.455, 0.0); gv.add(o); const k = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 10), kazak); k.position.copy(o.position); gv.add(k); return o; });
  // baş ve eşarp
  const bas = new THREE.Group(); bas.position.set(0, 0.64, 0.025); gv.add(bas);
  const yuz = [yuzDoku(0), yuzDoku(1)];
  const yuzM = new THREE.MeshPhongMaterial({ map: yuz[0], color: 0xffffff, emissive: 0x1a0a06, shininess: 10, specular: 0x1a1412 });
  const kafa = new THREE.Mesh(new THREE.SphereGeometry(0.088, 32, 24), yuzM); kafa.scale.set(0.92, 1.12, 0.98); bas.add(kafa);
  const burun = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), ten); burun.scale.set(0.8, 1.4, 1); burun.position.set(0, -0.012, 0.085); bas.add(burun);
  const esarp = new THREE.Mesh(new THREE.SphereGeometry(0.097, 32, 24, Math.PI / 2 + 0.78, Math.PI * 2 - 1.56, 0, Math.PI), esarpM); esarp.scale.set(0.95, 1.13, 1.0); bas.add(esarp);
  const tepe = new THREE.Mesh(new THREE.SphereGeometry(0.0975, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.3), esarpM); tepe.scale.set(0.95, 1.13, 1.0); bas.add(tepe);
  const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.2, 0.2, 28, 1, true), esarpM); drape.scale.z = 0.72; drape.position.set(0, 0.5, 0.0); gv.add(drape);
  const drape2 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.18), esarpM); drape2.scale.set(1, 1, 0.72); drape2.position.set(0, 0.47, 0.0); gv.add(drape2);
  // kollar (her karede IK ile yerleştirilir); sahneye doğrudan eklenir
  const kol = [-1, 1].map(s => { const ust = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 1, 12), kazak), on = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.031, 1, 12), kazak),
      dirsek = new THREE.Mesh(new THREE.SphereGeometry(0.041, 12, 10), kazak), kol2 = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 16), kazak);
    const el = elYap(s);
    [ust, on, dirsek, kol2, el].forEach(m => { m.traverse(o => { if (o.isMesh) o.castShadow = true; }); m.visible = false; sahne.add(m); });
    return { s, ust, on, dirsek, kol2, el, kiv: 0.3, cim: 0, hP: V(0, 0, 0), hQ: new THREE.Quaternion(), hKiv: 0.3, hCim: 0 }; });
  g.userData = { gv, bas, yuzM, omuz, kol, yuz, bacak };
  return g;
}
const _a = V(0, 0, 0), _y = V(0, 1, 0), _m = new THREE.Matrix4();
function uzuv(m, A, B) { _a.subVectors(B, A); const L = _a.length(); m.position.addVectors(A, B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(_y, _a.normalize()); m.scale.set(1, Math.max(0.001, L), 1); }
const _qx = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2);
function uzuvB(m, A, B, n) {   // kararlı yön: Y kemik boyunca, Z dirsek düzleminin normali (kol kendi etrafında dönmez)
  _a.subVectors(B, A); const L = _a.length(); m.position.addVectors(A, B).multiplyScalar(0.5);
  const Y = _a.clone().divideScalar(L || 1), X = new THREE.Vector3().crossVectors(Y, n).normalize(), Z = new THREE.Vector3().crossVectors(X, Y);
  _m.makeBasis(X, Y, Z); m.quaternion.setFromRotationMatrix(_m); m.scale.set(1, Math.max(0.001, L), 1);
}
const BILEK_MAX = 0.85;   // el ile ön kol arasındaki en büyük açı (radyan, ~49°)
function kolCoz(I, k) {   // iki kemikli IK: omuz → dirsek → bilek
  const S = new THREE.Vector3(); I.userData.omuz[k.s > 0 ? 1 : 0].getWorldPosition(S);
  const T = k.el.position, L1 = 0.275, L2 = 0.245;
  const dir = T.clone().sub(S); const d0 = dir.length(); dir.normalize(); const d = Math.min(Math.max(d0, 0.06), L1 + L2 - 0.004);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const pole = V(-k.s * 0.9, -1.0, -0.55).applyQuaternion(I.quaternion);   // dirsekler dışa, aşağı ve geriye
  let perp = pole.sub(dir.clone().multiplyScalar(pole.dot(dir)));
  if (perp.lengthSq() < 1e-6) perp = k.perp ? k.perp.clone() : V(0, -1, 0); perp.normalize();
  // kol masanın tablasına giriyorsa dirsek, omuz-bilek ekseni etrafında dışa/yukarı döndürülür (insan dirseğini açar)
  if (O && O.masa) { const yan = dir.clone().cross(perp).normalize().multiplyScalar(-k.s); const ac = (A, B) => { for (let q = 0; q <= 6; q++) { _mk.lerpVectors(A, B, q / 6); if (masadaMi(_mk)) return true; } return false; };
    const Wr0 = S.clone().add(dir.clone().multiplyScalar(d));
    for (let fi = 0; fi <= 16; fi++) { const f = Math.ceil(fi / 2) * 0.14 * (fi % 2 ? 1 : -1), pp = perp.clone().multiplyScalar(Math.cos(f)).add(yan.clone().multiplyScalar(Math.sin(f))), E0 = S.clone().add(dir.clone().multiplyScalar(a)).add(pp.clone().multiplyScalar(h));
      if (E0.y > S.y - 0.02) continue;   // dirsek omuzdan yukarı çıkmasın
      if (!ac(S, E0) && !ac(E0, Wr0)) { perp = pp; break; } } }
  if (k.perp) {   // dirsek yönü ani sıçramasın
    k.perp.lerp(perp, 0.18); k.perp.sub(dir.clone().multiplyScalar(k.perp.dot(dir)));
    if (k.perp.lengthSq() < 1e-6) k.perp.copy(perp); k.perp.normalize(); perp = k.perp.clone();
  } else k.perp = perp.clone();
  const E = S.clone().add(dir.clone().multiplyScalar(a)).add(perp.clone().multiplyScalar(h));
  const Wr = S.clone().add(dir.clone().multiplyScalar(d));
  if (d0 > d) k.el.position.copy(Wr);   // kol yetişmiyorsa el kolun ucunda kalır
  const n = dir.clone().cross(perp).normalize();
  uzuvB(k.ust, S, E, n); k.dirsek.position.copy(E); uzuvB(k.on, E, Wr, n);
  k.kol2.position.copy(Wr).lerp(E, 0.06); k.kol2.quaternion.copy(k.on.quaternion).multiply(_qx);
  // bilek sınırı: el ön koldan fazla bükülmez
  const D = Wr.clone().sub(E).normalize(), Yh = V(0, 1, 0).applyQuaternion(k.el.quaternion), ac = Math.acos(Math.max(-1, Math.min(1, Yh.dot(D))));
  if (ac > BILEK_MAX) { const ax = Yh.clone().cross(D); if (ax.lengthSq() > 1e-8) { ax.normalize(); k.el.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, ac - BILEK_MAX)); } }
}
const _mk = new THREE.Vector3();
function masadaMi(P) {   // nokta masa tablasının içinde mi (kol kalınlığı payıyla)
  return P.x > RX + O.masa.x - 0.66 && P.x < RX + O.masa.x + 0.66 && P.z > RZ + DUVAR_Z && P.z < RZ + O.masa.z + 0.37 && P.y < MASA_Y + 0.04 && P.y > MASA_Y - 0.09; }
function masaKoru(k) {   // elin hiçbir parçası masanın içine girmez: en alçak nokta masanın üstündeyse el yukarı itilir
  if (!O || !O.masa) return; const x0 = RX + O.masa.x - 0.62, x1 = RX + O.masa.x + 0.62, z0 = RZ + DUVAR_Z, z1 = RZ + O.masa.z + 0.34;
  k.el.updateMatrixWorld(true); let enAlt = 1e9;
  k.el.traverse(m => { if (!m.isMesh) return; m.getWorldPosition(_mk); if (_mk.x > x0 && _mk.x < x1 && _mk.z > z0 && _mk.z < z1) { const r = m.geometry.boundingSphere ? 0 : 0; enAlt = Math.min(enAlt, _mk.y - 0.009); } });
  const fark = MASA_Y + 0.003 - enAlt; if (fark > 0) { k.el.position.y += fark; k.el.updateMatrixWorld(true); }
}
function yonQ(F, N) {   // parmak yönü F, avuç normali N → dörtlü
  const Y = F.clone().normalize(), Z = N.clone().sub(Y.clone().multiplyScalar(N.dot(Y))).normalize(), X = new THREE.Vector3().crossVectors(Y, Z);
  _m.makeBasis(X, Y, Z); return new THREE.Quaternion().setFromRotationMatrix(_m);
}
function cimdikNokta(k, hedef) { return (hedef || new THREE.Vector3()).copy(CIMDIK(k.s)).applyQuaternion(k.el.quaternion).add(k.el.position); }
// el hedefi: çimdik noktası P'ye gelecek şekilde bilek konumunu hesapla
function elHedef(k, P, F, N, kiv, cim) { const q = yonQ(F, N); k.hQ.copy(q); k.hP.copy(CIMDIK(k.s).applyQuaternion(q).negate().add(P)); k.hKiv = kiv; k.hCim = cim; }

// orijinal 2. oda koordinatı ↔ buradaki dünya koordinatı (kopya -90° döndürülmüş)
const OB = (x, z) => ({ x: O.cx - z, z: O.cz + x });
const BO = (x, z) => ({ x: z - O.cz, z: O.cx - x });
// ---------- 2. odanın kopyası ----------
// Oyundaki İrem'in odası (dünya: x 8..17.5, z -23.6..-13.8, masa batı duvarında) döndürülüp buraya kopyalanır:
// dünya -x (duvara doğru) → oda içi -z. Geometri ve malzemeler paylaşılır (ek yük yok).
function odaKopyala(MX, MZ, SX, SZ) {
  const C = new THREE.Group(); C.rotation.y = -Math.PI / 2;
  C.position.set(RX + MX + MASA.z, 0, RZ + MZ + 0.04 - MASA.x); sahne.add(C); C.visible = false; O.cx = C.position.x; O.cz = C.position.z;
  // holden odaya açılan çift kanatlı kapı (sadece burada)
  const kM = new THREE.MeshPhongMaterial({ color: 0xf3eee4, shininess: 25, specular: 0x222222 }), kolM = new THREE.MeshPhongMaterial({ color: 0xd8b25a, shininess: 90, specular: 0xfff1c0 });
  const ust = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 1.6), new THREE.MeshPhongMaterial({ color: 0xcdb99a, shininess: 4 })); ust.position.set(HOL_SON - 0.05, 2.25 + 0.45, HOL_Z); C.add(ust);
  O.kanat = [-1, 1].map(s => { const h = new THREE.Group(); h.position.set(HOL_SON, 0, HOL_Z + s * 0.8); C.add(h);
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.045, 2.22, 0.79), kM); k.position.set(0, 1.11, -s * 0.395); h.add(k);
    [0.55, 1.6].forEach(y => { const c = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.62, 0.6), new THREE.MeshPhongMaterial({ color: 0xe9e2d4, shininess: 20 })); c.position.set(0, y, -s * 0.395); h.add(c); });
    [-1, 1].forEach(t => { const kl = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), kolM); kl.position.set(t * 0.04, 1.05, -s * 0.72); h.add(kl); });
    h.userData.s = s; return h; });
  O.kapiAci = 0; O.kapiAcik = false;
  { // koridorun sonu: yeni kapı (Henüz yazılmamış sayfalar). İleride İrem'in odası ayrı kalır.
    const UX = ODA_X + 0.14, dM = (typeof matDuvar2 !== 'undefined') ? matDuvar2 : new THREE.MeshPhongMaterial({ color: 0xe8e0d4 }), cev = new THREE.MeshPhongMaterial({ color: 0x5a3220, shininess: 25 }), alt = new THREE.MeshPhongMaterial({ color: 0xd6b160, shininess: 90 });
    const kt = (w, h, d, m, x, y, z, par) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); (par || C).add(o); o.receiveShadow = true; return o; };
    [-1, 1].forEach(s => { kt(0.1, 3.1, 0.35, dM, UX - 0.06, 1.55, HOL_Z + s * 0.675); kt(0.12, 2.24, 0.06, alt, UX + 0.01, 1.12, HOL_Z + s * 0.52); });
    kt(0.1, 0.9, 1.0, dM, UX - 0.06, 2.65, HOL_Z); kt(0.12, 0.06, 1.1, alt, UX + 0.01, 2.23, HOL_Z);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.2), new THREE.MeshBasicMaterial({ color: 0xffd9a0 })); glow.rotation.y = Math.PI / 2; glow.position.set(UX - 0.1, 1.1, HOL_Z); glow.visible = false; C.add(glow);
    const h = new THREE.Group(); h.position.set(UX, 0, HOL_Z - 0.5); C.add(h);
    kt(0.05, 2.18, 0.98, cev, 0, 1.09, 0.49, h); [[1.5, 0.66], [0.6, 0.78]].forEach(q => kt(0.06, q[1], 0.7, new THREE.MeshPhongMaterial({ color: 0x6b3d26, shininess: 25 }), 0, q[0], 0.49, h));
    kt(0.07, 0.035, 0.12, alt, 0.03, 1.0, 0.86, h);
    const c = document.createElement('canvas'); c.width = 1024; c.height = 200; const x = c.getContext('2d'), ciz = () => { x.clearRect(0, 0, 1024, 200); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '84px "Great Vibes", cursive'; x.shadowColor = 'rgba(255,210,120,.8)'; x.shadowBlur = 16; x.fillStyle = '#e8c070'; x.fillText('Henüz yazılmamış sayfalar', 512, 100); };
    ciz(); const lt = new THREE.CanvasTexture(c); if (document.fonts && document.fonts.load) document.fonts.load('84px "Great Vibes"').then(() => { ciz(); lt.needsUpdate = true; }).catch(() => {});
    const lv = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.29), new THREE.MeshBasicMaterial({ map: lt, transparent: true, opacity: 0.3, depthWrite: false })); lv.rotation.y = Math.PI / 2; lv.position.set(UX + 0.005, 2.62, HOL_Z); C.add(lv);
    const isik = new THREE.PointLight(0xffc98a, 0, 3.5, 2); isik.position.set(UX + 0.7, 1.9, HOL_Z); C.add(isik);
    O.cikis = { h, aci: 0, ac: false, isik, lv, glow }; }
  O.kopyaC = C; O.kopya = new Map(); O.kaynak = new Set(); O.taraT = 0; O.taraN = 0;
  const esle = (a, b) => { O.kopya.set(a, b); for (let i = 0; i < a.children.length; i++) esle(a.children[i], b.children[i]); };
  const x0 = (typeof ODA_X !== 'undefined' ? ODA_X : 6) + 0.2;
  const bx = new THREE.Box3(), c = new THREE.Vector3(), sz = new THREE.Vector3();
  O.tara = function () {
    sahne.children.slice().forEach(o => {
      if (O.kaynak.has(o) || o === O.g || o === C || o.isLight || !o.visible) return;
      try { if (o === ikili) return; } catch (e) {}
      bx.setFromObject(o); if (bx.isEmpty()) return; bx.getCenter(c); bx.getSize(sz);
      if (c.x < x0 || c.x > 17.65 || c.z < -23.75 || c.z > -13.65 || c.y > 3.4 || Math.max(sz.x, sz.z) > 11) return;
      O.kaynak.add(o); const k = o.clone(); esle(o, k); C.add(k);
      k.traverse(m => { if (m.isMesh) m.receiveShadow = true; });
    });
  };
  O.tara();
  // masa: üstü boşaltılır (bilgisayar, kâğıtlar, kulaklık, çerçeve), sandalye İrem'in altına çekilir
  const mg = sahne.children.find(o => o.isGroup && Math.abs(o.position.x - MASA.x) < 1e-3 && Math.abs(o.position.z - MASA.z) < 1e-3);
  const mk = mg && O.kopya.get(mg);
  if (mk) mk.children.forEach(ch => {
    if (ch.isGroup && Math.abs(ch.position.x + 0.22) < 1e-3 && Math.abs(ch.position.z - 0.74) < 1e-3) { ch.position.set(SX - MX, 0, SZ - MZ - 0.04); ch.rotation.y = Math.PI; }
    else if (ch.isGroup && ch.scale.x > 1.4) ch.visible = false;
    else if (ch.isMesh && ch.position.y > 0.745 && ch.position.y < 0.83 && ch.position.x < 0.35) ch.visible = false;
  });
  // rüzgâr gülü: masanın ön kenarından arka sağ köşeye (yakın çekimde görüşü kapatmasın)
  try { const rk = O.kopya.get(ruzgarGulu.bas.parent); if (rk) { const bx = 0.44, bz = -1.6; rk.position.x = MASA.x + (bz - (MZ + 0.04)); rk.position.z = MASA.z - (bx - MX); O.ruzgar = O.kopya.get(ruzgarGulu.bas); } } catch (e) {}
  // vantilatör (Kıvanç) döner, ampulün renkli ışığı
  try { O.fanK = O.kopya.get(vantilator.kanatlar); O.fanB = O.kopya.get(vantilator.bas); } catch (e) {}
  O.ampIsik = new THREE.PointLight(0xffd9a0, 0.6, 16, 1.5);
  try { O.ampIsik.position.copy(isik2.position); } catch (e) { O.ampIsik.position.set(12.75, 2.7, -18.7); }
  C.add(O.ampIsik);
}
function odaGuncelle(dt, t) {
  if (!O.kopyaC) return;
  try { ampulGuncelle(t); O.ampIsik.color.copy(isik2.color); O.ampIsik.intensity = isik2.intensity * 0.4; } catch (e) {}
  if (O.ruzgar) O.ruzgar.rotation.z -= dt * 1.2;   // yavaşça döner
  if (O.fanK && O.fanB) { O.fanK.rotation.z = t * 14; O.fanB.rotation.y = -2.16 + Math.sin(t * 0.5) * 0.4; }
  try { cocukFoto.forEach(f => { f.net.material.color.setRGB(0.95, 0.95, 0.95); f.bul.material.color.setRGB(0.95, 0.95, 0.95); f.bul.material.opacity = 0; }); } catch (e) {}
  if (O.taraT < 15) { O.taraT += dt; if (++O.taraN % 40 === 0) O.tara(); }   // geç yüklenen duvar fotoğrafları
}

// ---------- sahne kurulumu ----------
let O = null;
function kur() {
  if (BK.hazir) return; BK.hazir = true;
  TUY = tuyDoku(); TUY.repeat.set(5, 1); PARL = parlakNokta();
  CANAK_GEO = ilmekYaprakGeo(0.02, 0.008);
  const g = new THREE.Group(); g.visible = false; sahne.add(g);
  O = { g, parca: [], parilti: [], bak: { yaw0: 0, pitch0: 0, yawOf: 0, pitOf: 0 } };
  // oda: oyundaki 2. odanın (İrem'in odası) birebir kopyası; İrem kendi masasında, kendi sandalyesinde
  const MX = -0.1, MZ = OZ0 + 0.38;   // masa merkezi (oda içi)
  O.masa = { x: MX, z: MZ };
  const SX = -0.12, SZ = MZ + 0.68; O.sand = { x: SX, z: SZ };
  odaKopyala(MX, MZ, SX, SZ);
  const odaI = new THREE.PointLight(0xffb070, 0.3, 5, 2); odaI.position.set(RX + 0.6, 2.2, RZ + 0.6); g.add(odaI);
  // masa lambası: sıcak ışık, gölgeli
  const lM = new THREE.MeshPhongMaterial({ color: 0x2b2b30, shininess: 60, specular: 0x666666 });
  const LB = W(MX - 0.5, MASA_Y, MZ - 0.18);
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.02, 24), lM); lb.position.copy(LB).add(V(0, 0.01, 0)); g.add(lb);
  const LH = W(MX - 0.3, MASA_Y + 0.44, MZ - 0.08);
  const k1 = V(LB.x + 0.02, LB.y + 0.32, LB.z - 0.04); [[LB.clone().add(V(0, 0.02, 0)), k1], [k1, LH]].forEach(([A, B]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 8), lM); uzuv(m, A, B); g.add(m); });
  const HEDEF = W(MX + 0.05, MASA_Y + 0.08, MZ + 0.2);
  const sapka = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.11, 24, 1, true), new THREE.MeshPhongMaterial({ color: 0x2b2b30, side: THREE.DoubleSide, shininess: 40 }));
  sapka.position.copy(LH); sapka.lookAt(HEDEF); sapka.rotateX(-Math.PI / 2); g.add(sapka);
  const ampul = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff1d0 })); ampul.position.copy(LH).lerp(HEDEF, 0.06); g.add(ampul);
  const spot = new THREE.SpotLight(0xffd9a6, 2.6, 3.2, 0.95, 0.65, 1.6); spot.position.copy(LH); spot.target.position.copy(HEDEF);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = 0.05; spot.shadow.camera.far = 3; spot.shadow.bias = -0.0006;
  g.add(spot); g.add(spot.target); O.spot = spot;
  O.dolgu = new THREE.HemisphereLight(0xb9b4d8, 0x3a2418, 0.22); O.dolgu.visible = false; sahne.add(O.dolgu);
  // duvarda zincir ışıklar + mandallı fotoğraflar
  const ip = []; for (let i = 0; i <= 30; i++) { const t = i / 30; ip.push(W(-0.75 + t * 1.3, 1.62 - 0.1 * Math.sin(t * Math.PI), DUVAR_Z + 0.03)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ip), 60, 0.0015, 4, false), new THREE.MeshBasicMaterial({ color: 0x3a3330 })));
  const ampulM = new THREE.SpriteMaterial({ map: PARL, color: 0xffc884, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  O.zincir = []; for (let i = 1; i < 30; i += 2) { const s = new THREE.Sprite(ampulM.clone()); s.position.copy(ip[i]).add(V(0, -0.012, 0.01)); s.scale.setScalar(0.05); g.add(s); O.zincir.push(s);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe2b0 })); b.position.copy(s.position); g.add(b); }
  const yuk = new THREE.TextureLoader();
  [['dogum-5.jpg', 0.12, -0.02], ['eymir-1.jpg', 0.42, 0.06], ['kapadokya-1.jpg', 0.74, 0.0], ['cocuk1.jpg', 0.98, -0.07]].forEach(([f, t, r]) => {
    const p = ip[Math.round(t * 30)]; const c = new THREE.Group(); c.position.copy(p).add(V(0, -0.075, 0.006)); c.rotation.z = r; g.add(c);
    c.add(new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.12), new THREE.MeshPhongMaterial({ color: 0xfbf8f2 })));
    const im = new THREE.Mesh(new THREE.PlaneGeometry(0.086, 0.086), new THREE.MeshPhongMaterial({ map: yuk.load('foto/' + f) })); im.position.set(0, 0.01, 0.001); c.add(im);
    const md = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.03, 0.008), new THREE.MeshPhongMaterial({ color: 0xc9a27a })); md.position.set(0, 0.06, 0.004); c.add(md); });
  // duvar saati (zaman hızlanınca akrep-yelkovan döner)
  const saat = new THREE.Group(); saat.position.copy(W(-1.05, 1.95, DUVAR_Z + 0.02)); g.add(saat);
  saat.add(new THREE.Mesh(new THREE.CircleGeometry(0.13, 32), new THREE.MeshPhongMaterial({ map: saatDoku() })));
  const iM = new THREE.MeshBasicMaterial({ color: 0x2a2222 });
  const akrep = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.07), iM); akrep.geometry.translate(0, 0.03, 0.002); saat.add(akrep);
  const yelk = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.1), iM); yelk.geometry.translate(0, 0.045, 0.003); saat.add(yelk);
  O.saat = { akrep, yelk, dk: 23 * 60 + 10 };
  // masadaki malzemeler: tel demetleri, makas, yeşil bant, kâğıt rulo, kavanoz
  O.demet = {};
  [['p', RENK.p, -0.33, 0.32], ['s', RENK.s, -0.42, 0.16], ['b', RENK.b, -0.34, 0.12], ['y', RENK.y, -0.26, 0.17]].forEach(([k, renk, x, z], ii) => {
    const dg = new THREE.Group(); dg.position.copy(W(MX + x, MASA_Y + TEL_R, MZ + z - 0.2)); dg.rotation.y = 0.35 + ii * 0.12; g.add(dg);
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(telGeo([V(-0.15, 0, 0), V(0, 0.0005, 0), V(0.15, 0, 0)], TEL_R, 16), telMat(renk)); m.position.set((rnd() - 0.5) * 0.01, (i % 3) * TEL_R * 1.7, (i - 4) * TEL_R * 1.9); m.rotation.y = (rnd() - 0.5) * 0.06; m.castShadow = true; dg.add(m); }
    O.demet[k] = dg; });
  O.makas = makasYap(); O.makas.position.copy(W(MX + 0.28, MASA_Y + 0.006, MZ + 0.2)); O.makas.rotation.set(-Math.PI / 2, 0, 0.6); g.add(O.makas);
  O.makasYer = { p: O.makas.position.clone(), q: O.makas.quaternion.clone() };
  O.bant = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.009, 12, 28), new THREE.MeshPhongMaterial({ color: 0x2f6b34, shininess: 30 })); O.bant.position.copy(W(MX + 0.38, MASA_Y + 0.009, MZ - 0.12)); O.bant.rotation.x = Math.PI / 2; O.bant.castShadow = true; g.add(O.bant);
  O.kagitTex = kagitDoku();
  O.rulo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 24), new THREE.MeshPhongMaterial({ map: O.kagitTex, shininess: 8 })); O.rulo.rotation.z = Math.PI / 2; O.rulo.position.copy(W(MX + 0.16, MASA_Y + 0.03, MZ - 0.21)); O.rulo.castShadow = true; g.add(O.rulo);
  O.kavanoz = new THREE.Group(); O.kavanoz.position.copy(W(MX - 0.36, MASA_Y, MZ + 0.02)); g.add(O.kavanoz);
  const cam = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.14, 28, 1, true), new THREE.MeshPhongMaterial({ color: 0xcfe6ea, transparent: true, opacity: 0.28, shininess: 120, specular: 0xffffff, side: THREE.DoubleSide, depthWrite: false })); cam.position.y = 0.07; O.kavanoz.add(cam);
  const camT = new THREE.Mesh(new THREE.CircleGeometry(0.05, 28), new THREE.MeshPhongMaterial({ color: 0xcfe6ea, transparent: true, opacity: 0.35 })); camT.rotation.x = -Math.PI / 2; camT.position.y = 0.002; O.kavanoz.add(camT);
  O.yigin = W(MX + 0.16, MASA_Y + 0.004, MZ + 0.16);   // biten yaprakların yığını
  // ben: doğum günündeki kuklanın aynısı
  try { O.ben = DG.kisiYap({ ad: 'ben', ten: '#e2bc9a', sac: 'yukari', sakal: 1, kas: '#1e1612', ust: 0x4b3934, icust: 0xffffff, fermuar: 1, yaka: 1, pant: 0xa9c3dd, genisPaca: 1, ayak: 0xf4f1ec, taban: 0xff4a2a });
    O.ben.scale.setScalar(0.95); O.ben.visible = false; O.ben.traverse(m => { if (m.isMesh) m.castShadow = true; }); sahne.add(O.ben); O.benYur = 0; } catch (e) { O.ben = null; }
  // İrem
  O.irem = iremYap(); O.irem.position.copy(W(SX, 0, SZ - 0.02)); O.irem.rotation.y = Math.PI; g.add(O.irem);
  O.irem.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // 9 gül (yapım sırasına göre): pembe + 8 anı
  O.siralama = [{ renk: RENK.p, a: null }].concat(ANILAR.map(a => ({ renk: a.renk === 's' ? RENK.s : RENK.b, tom: a.renk === 't', a })));
  O.siralama.forEach((s, i) => { const gl = gulYap(s.renk, s.tom); g.add(gl); s.g = gl; s.i = i; s.don = -1; gulGoster(gl, 0); gl.visible = false; });
  // ilk gülün gösterim yaprağı (morf edilir) + kesilen parçalar
  O.ornek = new THREE.Mesh(new THREE.BufferGeometry(), telMat(RENK.p)); O.ornek.castShadow = true; O.ornek.visible = false; O.ornek.frustumCulled = false; g.add(O.ornek);
  O.ornekBag = new THREE.Mesh(new THREE.BufferGeometry(), telMat(RENK.p)); O.ornekBag.castShadow = true; O.ornekBag.visible = false; O.ornekBag.frustumCulled = false; g.add(O.ornekBag);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(telGeo([V(0, -0.025, 0), V(0.0004, 0, 0.0003), V(0, 0.025, 0)], TEL_R, 12), telMat(RENK.p)); m.castShadow = true; m.visible = false; g.add(m); O.parca.push(m); }
  O.kesTel = new THREE.Mesh(telGeo([V(0, 0, 0), V(0.5, 0.0015, 0), V(1, 0, 0)], TEL_R, 40), telMat(RENK.p)); O.kesTel.visible = false; O.kesTel.castShadow = true; O.kesTel.frustumCulled = false; g.add(O.kesTel);
  O.uzunTel = new THREE.Mesh(telGeo([V(-0.15, 0, 0), V(0, 0.001, 0), V(0.15, 0, 0)], TEL_R, 30), telMat(RENK.p)); O.uzunTel.visible = false; O.uzunTel.castShadow = true; g.add(O.uzunTel);
  // yeşil yapraklar (3'lü) gösterimi
  O.ucluYaprak = new THREE.Group(); O.ucluYaprak.visible = false; g.add(O.ucluYaprak);
  const ilm = ilmekYaprakGeo(0.045, 0.022); [-0.75, 0, 0.75].forEach(a => { const m = new THREE.Mesh(ilm, telMat(RENK.y)); m.rotation.z = a; m.castShadow = true; O.ucluYaprak.add(m); });
  // buket: kâğıt koni, mint katman, çanta
  O.buket = new THREE.Group(); g.add(O.buket);
  O.kagit = kagitKur(O.kagitTex, 0xffffff, 1, 0); O.kagit.visible = false; g.add(O.kagit);
  O.mint = kagitKur(null, 0xbfe8d6, 0.42, 0.9); O.mint.visible = false; g.add(O.mint);
  O.canta = cantaYap(); O.canta.visible = false; g.add(O.canta);
}
function makasYap() {   // kırmızı saplı yan keski
  const g = new THREE.Group(), kir = new THREE.MeshPhongMaterial({ color: 0xc8202a, shininess: 40 }), cel = new THREE.MeshPhongMaterial({ color: 0xc9ccd2, shininess: 120, specular: 0xffffff });
  g.userData.agiz = [];
  [-1, 1].forEach(s => { const sap = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.09, 10), kir); sap.position.set(s * 0.012, -0.05, 0); sap.rotation.z = s * 0.12; g.add(sap);
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.035, 0.004), cel); a.position.set(s * 0.004, 0.015, 0); a.rotation.z = -s * 0.15; g.add(a); a.userData.s = s; g.userData.agiz.push(a); });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function kagitKur(tex, renk, opak, kay) {   // düz kâğıttan koniye dönüşebilen ızgara
  const C = 40, R = 12, geo = new THREE.PlaneGeometry(1, 1, C, R);
  const m = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color: renk, map: tex || null, side: THREE.DoubleSide, transparent: opak < 1, opacity: opak, shininess: tex ? 6 : 60, specular: 0x333333, depthWrite: opak >= 1 }));
  m.castShadow = opak >= 1; m.receiveShadow = true; m.frustumCulled = false;
  m.userData = { C, R, kay };
  return m;
}
function kagitGuncelle(m, d, merkez, duzMerkez) {   // d: 0 masada düz, 1 buketin etrafında koni (köşe noktaları dünya koordinatında)
  const U = m.userData, p = m.geometry.attributes.position, C = U.C, R = U.R, e = yumusak(d);
  const th0 = 0.35 + U.kay, thL = Math.PI * 1.78, H = 0.3, Hm = 0.36;
  for (let r = 0; r <= R; r++) for (let c = 0; c <= C; c++) {
    const i = r * (C + 1) + c, u = c / C, v = 1 - r / R;   // v: 0 alt, 1 üst
    const th = th0 + u * thL, rad = 0.03 + 0.14 * Math.pow(v, 1.15) + (U.kay ? 0.012 : 0), kat = 0.011 * Math.sin(th * 6 + U.kay * 3) * Math.pow(v, 2.5);
    const kx = merkez.x + Math.cos(th) * (rad + kat), kz = merkez.z + Math.sin(th) * (rad + kat), ky = merkez.y - 0.29 + v * H + 0.02 * Math.sin(th * 3) * v;
    const dx = duzMerkez.x + (u - 0.5) * 0.6, dz = duzMerkez.z + (0.5 - v) * Hm * 0.9 - 0.05, dy = duzMerkez.y + 0.002 + 0.01 * Math.sin(u * 7) * (1 - e);
    const ara = Math.sin(e * Math.PI) * 0.12 * v;
    p.setXYZ(i, dx + (kx - dx) * e, dy + (ky - dy) * e + ara, dz + (kz - dz) * e);
  }
  p.needsUpdate = true; m.geometry.computeVertexNormals();
}
function cantaYap() {
  const g = new THREE.Group(), M = new THREE.MeshPhongMaterial({ color: 0xf1ead9, shininess: 12, side: THREE.DoubleSide });
  const w = 0.24, h = 0.27, d = 0.13;
  [[w, h, 0, -d / 2, 0], [w, h, 0, d / 2, 0], [d, h, w / 2, 0, Math.PI / 2], [d, h, -w / 2, 0, Math.PI / 2]].forEach(([a, b, x, z, ry]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b), M); m.position.set(x, b / 2, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; g.add(m); });
  const taban = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M); taban.rotation.x = -Math.PI / 2; taban.position.y = 0.002; g.add(taban);
  const jut = new THREE.MeshPhongMaterial({ color: 0xb08a5a, shininess: 4, map: TUY });
  [-1, 1].forEach(s => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(V(-0.06 + t * 0.12, h + Math.sin(t * Math.PI) * 0.09, s * (d / 2))); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.004, 6, false), jut); m.castShadow = true; g.add(m); });
  return g;
}

// ---------- akış (zaman çizelgesi) ----------
// Her adım: {sure, bas(), gun(p, dt)}; sure=Infinity olan adım, BK.devam() çağrılana kadar bekler.
let ADIM = [], ai = 0, at = 0;
const isNok = () => W(O.masa.x - 0.04, MASA_Y + 0.15, O.masa.z + 0.24);   // ellerin çalıştığı yer (masanın önü, göğüs hizasının altı)
const kesYer = () => W(O.masa.x - 0.04, MASA_Y + TEL_R, O.masa.z + 0.2);
const gosterYer = () => isNok().add(V(0.06, 0.12, 0.06));
function adimlar() {
  const A = [];
  const P = (sure, gun, bas) => A.push({ sure, gun: gun || (() => {}), bas: bas || (() => {}) });
  const KL = () => O.irem.userData.kol[0], KR = () => O.irem.userData.kol[1];
  const solTut = (N, kiv) => elHedef(KL(), N, V(0.55, 0.55, -0.6), V(1, 0, 0.25), kiv || 0.55, 0.85);
  // 0) holde: kapıyı aç, içeri gir
  P(Infinity, () => { kamHedef('genis'); dinlenme(); const p = BO(kon.x, kon.z);
    if (!O.kapiAcik) { if (Math.hypot(p.x - HOL_SON, p.z - HOL_Z) < 1.5) dugme('Kapıyı aç', () => { dugmeKapa(); O.kapiAcik = true; kapiSesi(); }); else dugmeKapa(); }
    else if (p.x > HOL_SON + 0.55) BK.devam(); },
    () => { yaz(YAZI.kapi, 30000); });
  P(7.5, () => { kamHedef('genis'); dinlenme(); }, () => { ezgiBasla(); yaz(YAZI.giris1, 2200); setTimeout(() => yaz(YAZI.giris2, 3000), 2600); });
  P(4, () => { kamHedef('genis'); dinlenme(); }, () => { yaz(YAZI.giris3, 3200); hizBtn.classList.add('acik'); });
  // 1) sol el pembe teli demetten çekip göğüs hizasına kaldırır; sağ el keskiyi alır (videodaki gibi: iş havada yapılır)
  P(3.4, (p) => { kamHedef('yakin'); const d = O.demet.p.position, G0 = tutYer(), e = yumusak((p - 0.35) / 0.65);
    if (p < 0.35) elHedef(KL(), d.clone().add(V(0.05, 0.012, 0.01)), V(0.6, -0.35, -0.7), V(0.1, -0.9, 0.3), 0.4, Math.min(1, p / 0.3));
    else teliTut(KL(), d.clone().add(V(0.05, 0.012, 0.01)).lerp(G0, e));
    O.kesTel.visible = p > 0.3; if (O.kesTel.visible) { const c = cimdikNokta(KL()); O.kesTel.position.copy(c).add(V(-0.265, 0, 0)); O.kesTel.scale.x = 0.35; O.kesTel.rotation.set(0, 0.35 * (1 - e), -0.12 * (1 - e)); }
    if (p > 0.3 && !O.telSes) { O.telSes = true; hisirti(); }
    const M0 = O.makasYer.p; if (p < 0.55) elHedef(KR(), M0.clone().add(V(0.0, 0.03, 0.03)), V(-0.3, -0.5, -0.8), V(-0.6, -0.6, 0.4), 0.4, 0.2);
    else keskiEl(KR(), kesNokta().add(V(0.04, -0.06, 0.04).multiplyScalar(1 - yumusak((p - 0.55) / 0.45))), 0); },
    () => { O.telSes = false; yaz(YAZI.pembe, 3000); });
  // 2) kes (Gemini kare analizi): keski yerinde durur, sadece parmaklar sıkar; sol el teli parmaklarının arasından 5 cm ileri iter; parça zıplamadan masaya düşer
  P(7, (p) => { kamHedef('yakin'); const T = tutYer(), k = p * 5, i = Math.min(4, Math.floor(k)), u = k - i;
    const it = i < 4 ? yumusak((u - 0.62) / 0.38) : 0;   // teli ileri itme
    teliTut(KL(), T.clone().add(V(0.004 * Math.sin(it * Math.PI), 0, 0)));
    const C = kesNokta(), kes = u > 0.55 ? i + 1 : i, boy = 0.35 - 0.05 * kes, E = C.x + (u < 0.55 ? 0.05 : 0.05 * it);
    O.kesTel.visible = true; O.kesTel.position.set(E - boy, C.y, C.z); O.kesTel.rotation.set(0, 0, 0); O.kesTel.scale.x = boy;
    const f = u < 0.45 ? 0.55 * yumusak(u / 0.45) : (u < 0.56 ? 0.55 * (1 - (u - 0.45) / 0.11) : 0.12 * yumusak((u - 0.6) / 0.4));
    keskiEl(KR(), C.clone().add(V(0, 0.002 * Math.sin(u * 6), 0)), f);
    if (u > 0.54 && O.sonKes !== i) { O.sonKes = i; makas(); }
    for (let j = 0; j < 5; j++) { const m = O.parca[j]; if (j > i || (j === i && u < 0.56)) { m.visible = false; continue; }
      m.visible = true; const t = j < i ? 1 : Math.min(1, (u - 0.56) / 0.3), A = C.clone().add(V(0.025, 0, 0)), B = parcaYer(j), e = t * t;
      m.position.set(A.x + (B.x - A.x) * t, A.y + (B.y - A.y) * e, A.z + (B.z - A.z) * t); m.rotation.set(0, B.ry * t, Math.PI / 2 + 0.15 * Math.sin(t * Math.PI)); } },
    () => { O.sonKes = -1; yaz(YAZI.kes, 3500); });
  // keskiyi masaya bırakır
  P(1.3, (p) => { kamHedef('yakin'); teliTut(KL(), tutYer()); const C = kesNokta(); O.kesTel.position.set(C.x - 0.1, C.y, C.z); O.kesTel.scale.x = 0.1;
    const e = yumusak(p), M0 = O.makasYer.p.clone().add(V(0.0, 0.03, 0.03));
    if (p < 0.8) { const Pm = C.clone().lerp(M0, e); Pm.y += Math.sin(e * Math.PI) * 0.04; keskiEl(KR(), Pm, 0); } else { makasBirak(); elHedef(KR(), M0.clone().add(V(0.03, 0.05, 0.03)), V(-0.3, -0.3, -0.9), V(-0.4, -0.8, 0.3), 0.35, 0.2); } });
  // 3) sağ el parçaları masadan tek tek alıp sol elin parmaklarına dik dizer; elde kalan tel yatay kalır (artı biçimi)
  P(6, (p) => { kamHedef('yakin'); makasBirak(); const N = isNok(); solTut(N, 0.55);
    const c = cimdikNokta(KL()); O.kesTel.position.copy(c).add(V(-0.05, -0.004, 0.004)); O.kesTel.scale.x = 0.1; O.kesTel.rotation.set(0, 0.1, 0);
    const k = p * 5, i = Math.min(4, Math.floor(k)), u = k - i;
    for (let j = 0; j < 5; j++) { const m = O.parca[j], yer = N.clone().add(V((j - 2) * 0.0068 - 0.004, 0.022, 0.004)); m.visible = true;
      if (j < i || (j === i && u >= 0.9)) { m.position.copy(yer); m.rotation.set(0, 0, 0); }
      else if (j > i) { const Y = parcaYer(j); m.position.copy(Y); m.rotation.set(0, Y.ry, Math.PI / 2); } }
    const m = O.parca[i], S = parcaYer(i), yer = N.clone().add(V((i - 2) * 0.0068 - 0.004, 0.022, 0.004));
    if (u < 0.4) elHedef(KR(), S.clone().add(V(0.004, 0.006, 0.004)).lerp(S.clone().add(V(0.03, 0.06, 0.05)), 1 - yumusak(u / 0.4)), V(-0.25, -0.75, -0.6), V(-0.1, -0.6, 0.8), 0.3, yumusak(u / 0.4) * 0.7);
    else if (u < 0.9) { const e = yumusak((u - 0.4) / 0.5), P0 = S.clone().add(V(0.004, 0.006, 0.004)), P1 = yer.clone().add(V(0.006, 0.028, 0.012)), Pm = P0.clone().lerp(P1, e); Pm.y += Math.sin(e * Math.PI) * 0.04;
      elHedef(KR(), Pm, V(-0.25, -0.75 + 1.2 * e, -0.6 + 0.1 * e), V(-0.1, -0.6 + 0.4 * e, 0.8), 0.3, 0.9);
      const cp = cimdikNokta(KR()); m.position.copy(cp).add(V(0, -0.022 * e, 0)); m.rotation.set(0, 0, (1 - e) * Math.PI / 2); }
    else elHedef(KR(), yer.clone().add(V(0.04, 0.03, 0.03)), V(-0.4, 0.4, -0.8), V(-0.5, -0.6, 0.3), 0.35, 0.2); },
    () => { yaz(YAZI.bagla, 3600); });
  // 4) bağlama: sağ el tabanın etrafında döner, bağlayıcı sarmal belirir
  P(4, (p) => { kamHedef('yakin'); const N = isNok(); solTut(N, 0.55);
    sarEl(KR(), N, p * Math.PI * 6, 0.012 + p * 0.006);
    for (let i = 0; i < 5; i++) O.parca[i].visible = false; O.parca[5].visible = false; O.kesTel.visible = p < 0.08;
    ornekCiz(0, 0, 0, 0, p, N); });
  // 5) bastır (çanak)
  P(2.8, (p) => { kamHedef('yakin'); const N = isNok(), e = yumusak(p); solTut(N, 0.55 + 0.2 * e);
    elHedef(KR(), N.clone().add(V(0.035 - 0.012 * Math.sin(p * Math.PI * 3), 0.03, 0.012)), V(-0.3, 0.8, -0.4), V(-1, 0, 0.1), 0.25 + 0.3 * e, 0.3);
    ornekCiz(e, e, 0, 0, 1, N); }, () => yaz(YAZI.bastir, 3000));
  // 6) kırp: üst kenar makasla yuvarlatılır
  P(3.2, (p) => { kamHedef('yakin'); const N = isNok(), c = Math.min(2, Math.floor(p * 3)), f = (p * 3) % 1; solTut(N, 0.75);
    makasEl(KR(), N.clone().add(V(0.012 - (c - 1) * 0.012, 0.075 - Math.abs(c - 1) * 0.008, 0.012)), f);
    if (c !== O.sonKes && f > 0.4) { O.sonKes = c; makas(); tuyUcur(N.clone().add(V(0, 0.07, 0.01))); }
    ornekCiz(1, 1, yumusak(p), 0, 1, N); }, () => { O.sonKes = -1; yaz(YAZI.kirp, 3000); });
  // 7) kıvır
  P(2.8, (p) => { kamHedef('yakin'); makasBirak(); const N = isNok(); solTut(N, 0.75);
    elHedef(KR(), N.clone().add(V(0.0, 0.06 - 0.012 * yumusak(p), 0.03)), V(-0.4, -0.2, -1), V(0, 0, -1), 0.2, 0.2);
    ornekCiz(1, 1, 1, yumusak(p), 1, N); }, () => yaz(YAZI.kivir, 3200));
  // 8) ilk yaprak yığına
  P(1.6, (p) => { kamHedef('yakin'); const N = isNok(), e = yumusak(p);
    O.ornek.position.lerpVectors(N, yiginYeri(0), e); O.ornek.position.y += Math.sin(e * Math.PI) * 0.04; O.ornek.rotation.set(-e * Math.PI / 2 * 0.85, 0.2 * e - 0.5 * (1 - e), 0);
    elHedef(KR(), O.ornek.position.clone().add(V(0.012, 0.01, 0.01)), V(-0.3, 0.3, -0.9), V(-0.2, -1, 0), 0.3, 0.85); elHedef(KL(), N.clone().add(V(-0.03, -0.03, 0.03)), V(0.5, 0.4, -0.7), V(1, 0, 0.25), 0.4, 0); });
  // 9) diğer 11 yaprak hızla yapılır
  P(8, (p) => { kamHedef('genis'); const N = isNok(), k = p * 11, i = Math.floor(k), f = k - i;
    solTut(N, 0.55 + 0.2 * Math.sin(f * Math.PI)); sarEl(KR(), N, f * Math.PI * 4, 0.02 + f * 0.02, 0.8);
    yiginGuncelle(i + 1, f); hisirtiAra(f); }, () => yaz(YAZI.hizli, 4500));
  // 10) yeşil: 3'lü yaprak + bant
  P(6, (p) => { kamHedef('yakin'); const N = isNok(); O.ucluYaprak.visible = true; O.ucluYaprak.position.copy(N).add(V(0, -0.01, 0)); O.ucluYaprak.rotation.set(-0.3, 0.5, 0);
    O.ucluYaprak.children.forEach((m, i) => { m.scale.setScalar(Math.max(0.001, yumusak(Math.min(1, p * 2 - i * 0.3)))); });
    elHedef(KL(), N.clone().add(V(0, -0.03, 0)), V(0.55, 0.55, -0.6), V(1, 0, 0.25), 0.6, 0.8);
    if (p > 0.55) { sarEl(KR(), N, p * Math.PI * 8, -0.035); O.bant.rotation.z += 0.25;
      if (!O.bantCaldi) { O.bantCaldi = true; bant(); } }
    else elHedef(KR(), N.clone().add(V(0.04, 0.02 + 0.02 * Math.sin(p * 20), 0.02)), V(-0.5, 0.5, -0.6), V(-1, 0, 0), 0.35, 0.5); },
    () => { O.bantCaldi = false; yaz(YAZI.yesil, 3000); });
  // 11) birleştirme: 12 yaprak yığından tek tek güle uçar
  P(9.5, (p) => { kamHedef('yakin'); O.ucluYaprak.visible = p < 0.05; const G = O.siralama[0].g, N = isNok().add(V(0, 0.02, 0));
    G.visible = true; G.position.copy(N); G.rotation.set(0, 0, 0); G.updateMatrixWorld(true);
    const Y = G.userData.yapraklar, n = Y.length, k = p * (n + 1.2); let aktif = null;
    Y.forEach((piv, i) => { const a = Math.max(0, Math.min(1, k - i));
      if (a <= 0) { piv.visible = false; return; } piv.visible = true; piv.scale.setScalar(1);
      if (a < 1) { aktif = piv; const e = yumusak(a), yg = G.worldToLocal(yiginYeri(i)); piv.position.lerpVectors(yg, V(0, 0, 0), e); piv.position.y += Math.sin(e * Math.PI) * 0.03; piv.rotation.y = piv.userData.hedefDon + (1 - e) * 1.2; }
      else { piv.position.set(0, 0, 0); piv.rotation.y = piv.userData.hedefDon; } });
    O.ornek.visible = k < 1; (O.yiginM || []).forEach((m, i) => { if (m) m.visible = i >= k; });
    sapTut(KL(), G, -0.085);
    if (aktif) { const wp = new THREE.Vector3(); aktif.userData.m.getWorldPosition(wp); const ak = Math.max(0, Math.min(1, k - Math.floor(k))), geri = yumusak((ak - 0.45) / 0.45);
      const yan = N.clone().add(V(0.07, -0.03, 0.035)); elHedef(KR(), wp.add(V(0.008, 0.012, 0.012)).lerp(yan, geri), V(-0.55, 0.15, -0.8), V(-0.3, -1, 0), 0.35, 0.9 - 0.4 * geri); }
    else sarEl(KR(), N, p * 40, -0.035);
    if (Math.floor(k) !== O.sonYap) { O.sonYap = Math.floor(k); hisirti(); } }, () => { O.sonYap = -1; yaz(YAZI.birlestir, 4200); });
  P(2.5, (p) => { kamHedef('yakin'); const G = O.siralama[0].g, N = isNok().add(V(0, 0.02, 0)); G.position.copy(N); O.ornek.visible = false;
    const c = G.userData.canak; c.visible = true; c.scale.setScalar(Math.max(0.001, yumusak(p))); G.userData.sap.visible = p > 0.3;
    sapTut(KL(), G, -0.085); sarEl(KR(), N, p * Math.PI * 6, -0.035); });
  // 12) göster: gül sana doğru kalkar, döner
  P(6.5, (p) => { kamHedef('gul'); gulGosterAn(O.siralama[0].g, p * 6.5, Math.min(1, p * 2)); },
    () => { yaz(YAZI.pembeSoz, 5200); parilti(gosterYer(), 40, 0xff9ccc); });
  P(2.6, (p) => kavanozaKoy(0, p));
  // 13) diğer 8 gül: zaman hızlanır, her biri bir anı
  for (let k = 1; k <= 8; k++) {
    const s = () => O.siralama[k];
    P(6.5, (p) => { kamHedef('genis'); const G = s().g, N = isNok().add(V(0, 0.02, 0)); G.visible = true; G.position.copy(N); G.rotation.set(0, 0, 0); gulGoster(G, Math.min(1, p * 1.08));
      sapTut(KL(), G, -0.085); sarEl(KR(), N, p * Math.PI * 14, -0.035);
      hisirtiAra((p * 12) % 1); },
      () => { const a = s().a; yaz(a.renk === 's' ? YAZI.siyah : (a.renk === 't' ? YAZI.tomurcuk : YAZI.beyaz), 4800); O.zamanHizli = true; });
    P(Infinity, () => { kamHedef('gul'); gulGosterAn(s().g, at, Math.min(1, at / 1.6));
      if (at > 1.4 && !s().soruldu) { s().soruldu = true; dugme('Anıya bak ♥', () => aniAc(s())); } },
      () => { O.zamanHizli = false; s().soruldu = false; });
    P(3.6, (p) => { kamHedef('gul'); const gl = s(); gulGosterAn(gl.g, 9 + p * 3.6, 1); if (gl.a.renk !== 's') return;
      if (gl.don < 0) { gl.don = 0; parilti(gosterYer(), 70, 0xffffff); yaz(YAZI.donus, 4600); }
      gl.don = yumusak(p); renkVer(gl, new THREE.Color(RENK.s).lerp(new THREE.Color(RENK.b), gl.don)); },
      () => { if (s().a.renk !== 's') at = 1e9; });
    P(2.6, (p) => kavanozaKoy(k, p));
  }
  // 14) buket: güller kavanozdan buket düzenine, kâğıda sarma, mint katman, çanta
  P(6, (p) => { kamHedef('buket'); toplaGuncelle(p); }, () => { yaz(YAZI.topla, 4200); O.buket.position.copy(buketYeri()); O.siralama.forEach(s => { s.topBas = s.g.position.clone(); }); });
  P(5.5, (p) => { kamHedef('buket'); toplaGuncelle(1); O.kagit.visible = true; kagitGuncelle(O.kagit, p, O.buket.position, W(O.masa.x + 0.05, MASA_Y, O.masa.z + 0.05)); if (p > 0.2 && !O.kagitSes) { O.kagitSes = true; hisirti(); setTimeout(hisirti, 500); } },
    () => { O.kagitSes = false; yaz(YAZI.sar, 4200); O.rulo.visible = false; });
  P(2.5, (p) => { kamHedef('buket'); toplaGuncelle(1); O.mint.visible = true; kagitGuncelle(O.mint, p, O.buket.position, O.buket.position.clone().add(V(0, 0.3, 0))); O.mint.material.opacity = 0.42 * p; });
  P(3.2, (p) => { kamHedef('buket'); toplaGuncelle(1); O.canta.visible = true;
    const B = O.buket.position, e = yumusak(p); O.canta.position.set(B.x, B.y - 0.33 - 0.25 * (1 - e), B.z); O.canta.rotation.y = 0.3; });
  // 15) İrem buketi kendisi alır, ayağa kalkar, odanın ortasına yürür, orada sana verir
  const ORTA = () => W(-1.3, 0, 0.3);
  P(2.2, (p) => { const e = yumusak(p); O.donus = -1.5 * e; O.bakSana = 0.3; const I = O.irem.position, Bp = I.clone().add(iremOnu().multiplyScalar(0.28)); Bp.y = 1.15;
    const P0 = buketYeri().lerp(Bp, e); P0.y += 0.06 * Math.sin(Math.PI * e); buketTasiYer(P0); O.canta.rotation.y = 0.3 + (O.irem.rotation.y - Math.PI) * e; cantaEller(); },
    () => { O.final = true; O.sinema = false; kamBtn.textContent = '🎥 Yakın çekim'; if (O.yakin) { O.yakin = false; O.otur = false; O.kamV = null; } O.kilit = true; kamBtn.classList.remove('acik'); hizBtn.classList.remove('acik'); BK.hizCarp = 1; yaz(YAZI.aldi, 3000); });
  P(2.6, (p) => { O.kalk = p; O.donus = -1.5; O.bakSana = 0.3; cantaIremde(1.15 + 0.07 * p); cantaEller(); },
    () => { const U = O.irem.userData; U.yuzM.map = U.yuz[1]; U.yuzM.needsUpdate = true; });
  P(Infinity, () => { O.kalk = 1; if (iremYuru(ORTA())) BK.devam(); cantaIremde(1.22); cantaEller(); },
    () => { const I = O.irem.position; O.iremPoz = V(I.x, 0, I.z); gelDedimBasla(); });
  P(Infinity, () => { iremDur(); sonDon(true, 1); cantaIremde(1.22); cantaEller();
    if (yakinMi(1.5)) BK.devam(); else if (!O.cagirdi) { O.cagirdi = true; yaz(YAZI.gel, 30000); } }, () => { O.cagirdi = false; });
  P(Infinity, () => { iremDur(); sonDon(true, 1); const I = iremYer(), d = V(kon.x - I.x, 0, kon.z - I.z), L = d.length() || 1; d.divideScalar(L);
    const vardi = otoYuru(V(I.x + d.x * 0.74, 0, I.z + d.z * 0.74), 0.8) || at > 3; if (vardi) yonVer(Math.atan2(I.x - kon.x, I.z - kon.z));
    if (vardi) O.uzE = Math.min(1, (O.uzE || 0) + (BK.dt || 0.016) / 1.4); const e = yumusak(O.uzE || 0);
    const Bp = I.clone().add(iremOnu().multiplyScalar(0.28)).add(d.multiplyScalar(0.17 * e)); Bp.y = 1.22 - 0.03 * e; buketTasiYer(Bp); O.canta.rotation.y = O.irem.rotation.y - Math.PI; cantaEller();
    if ((O.uzE || 0) >= 1 && !O.uzatildi) { O.uzatildi = true; yaz(YAZI.uzat, 0); dugme('Buketi al ♥', () => { alt.classList.remove('acik'); BK.devam(); }); } },
    () => { O.son = true; O.sonV = null; O.uzE = 0; O.uzatildi = false; alt.classList.remove('acik'); });
  P(0.9, (p) => { iremDur(); sonDon(true, 1); const e = yumusak(p), P0 = O.koyBas.clone().lerp(alNokta(), e); buketTasiYer(P0); O.canta.rotation.y = ikiliYon;
    if (p < 0.45) cantaEller(); else ayaktaKollar(); O.benTut = p > 0.45; kon.donuk = 0; O.son = false; O.otoHiz = null; },
    () => { O.koyBas = O.buket.position.clone(); parilti(O.buket.position, 90, 0xffc4dd); });
  // 16) buket sende: masaya götür, bırak; sonra İrem'e dön, sarılın
  P(Infinity, () => { iremDur(); sonDon(true, 1); ayaktaKollar(); buketTasiYer(alNokta()); O.canta.rotation.y = ikiliYon; O.benTut = true;
    const B = BIRAK(), dd = Math.hypot(kon.x - B.x, kon.z - B.z);
    if (dd < 1.6) { if (!O.birakDug) { O.birakDug = true; dugme('Buketi masaya bırak 🌹', () => BK.devam()); } } else if (O.birakDug) { O.birakDug = false; dugmeKapa(); } },
    () => { O.son = false; O.sinema = false; O.yakin = false; O.otoHiz = null; kon.donuk = 0; O.kamV = null; O.birakDug = false; yaz(YAZI.birak, 9000); });
  P(Infinity, () => { iremDur(); sonDon(true, 1); ayaktaKollar(); if (otoYuru(W(0.42, 0, -0.56), 0.8) || at > 3) BK.devam(); buketTasiYer(alNokta()); O.canta.rotation.y = ikiliYon; },
    () => { alt.classList.remove('acik'); });
  P(1.7, (p) => { iremDur(); sonDon(true, 1); ayaktaKollar(); yonVer(Math.atan2(BIRAK().x - kon.x, BIRAK().z - kon.z)); buketKoy(p); O.benEgil = 0.32 * Math.sin(Math.PI * Math.min(1, p * 1.15)); O.benTut = p < 0.7; kon.donuk = performance.now() + 250; },
    () => { O.koyBas = O.buket.position.clone(); });
  P(0.9, () => { iremDur(); sonDon(true, 1); ayaktaKollar(); otoYuru(W(0.5, 0, -0.32), 0.7); O.benEgil = 0; O.benTut = false; },
    () => { parilti(O.buket.position, 60, 0xffc4dd); yaz(YAZI.don, 7000); });
  P(Infinity, () => { iremDur(); sonDon(true, 1); ayaktaKollar(); if (yakinMi(1.15)) BK.devam(); },
    () => { O.otoHiz = null; kon.donuk = 0; O.kamV = null; });
  P(Infinity, () => { O.kalk = 1; iremDur(); sonDon(true, 1); const I = iremYer(), d = V(kon.x - I.x, 0, kon.z - I.z), L = d.length() || 1;
    if (!O.sarHazir) { if (otoYuru(V(I.x + d.x / L * 0.42, 0, I.z + d.z / L * 0.42), 0.6) || at > 2.5) { O.sarHazir = true; O.sarBas = { x: kon.x, z: kon.z }; O.sarilMod = true; yaz(YAZI.saril, 5000); } else { ayaktaKollar(); return; } }
    O.otoHiz = 0; kon.donuk = performance.now() + 250; yonVer(Math.atan2(I.x - kon.x, I.z - kon.z));
    if ((O.sarK || 0) > 0.02) sarilKollar(); else ayaktaKollar();
    const sk = O.sarK || 0; if (O.saril && !O.eriyorum) eriyorumBasla();
    dugme(O.saril ? 'Sarılıyorsunuz… ♥' : ((O.sarT || 0) >= 3.2 ? 'Bırakınca devam ♥' : 'Sarılmak için basılı tut ♥'), null);
    if ((O.sarT || 0) >= 3.2 && !O.saril && sk <= 0) { O.sarilMod = false; dugmeKapa(); BK.devam(); } },
    () => { O.son = false; O.sinema = false; O.sarHazir = false; O.sarilMod = false; O.saril = false; O.sarT = 0; O.sarK = 0; });
  P(Infinity, () => { iremDur(); sonDon(true, 1); ayaktaKollar(); O.otoHiz = 0; }, finalSoz);
  // 17) aynı kapıdan çıkarsın; koridorun sonunda yeni kapı: Henüz yazılmamış sayfalar
  P(Infinity, () => { iremDur(); const I = iremYer(); sonDon(true, 1); const d = Math.hypot(kon.x - I.x, kon.z - I.z); if (d > 1.3 && !O.cikti) elSalla(); else ayaktaKollar();
    const p = BO(kon.x, kon.z); if (p.x < HOL_SON - 0.3 && O.cikis && !O.cikis.ac) cikisAc(); },
    () => { O.son = false; O.otoHiz = null; kon.donuk = 0; O.kamV = null; O.kapiAcik = true; kapiSesi();
      const kp = OB(HOL_SON, HOL_Z); kon.yaw = Math.atan2(-(kp.x - kon.x), -(kp.z - kon.z)); kon.pitch = -0.1; yaz(YAZI.cikis, 12000); });
  return A;
}
// --- adım yardımcıları ---
const tutYer = () => W(O.masa.x - 0.13, MASA_Y + 0.2, O.masa.z + 0.25);   // sol elin teli havada tuttuğu yer (göğüs hizasının altı)
function teliTut(k, P) { elHedef(k, P, V(0.78, 0.05, -0.62), V(0.15, -0.95, 0.25), 0.45, 0.95); }   // başparmak-işaret çimdiği, tel parmak uçlarından sağa uzanır
function kesNokta() { return tutYer().add(V(0.035, 0, 0)); }   // kesim yeri: sol el çimdiğinin 3.5 cm sağı (iki el arası 4–7 cm)
function parcaYer(i) { const C = kesNokta(), v = V(C.x + 0.03 + [0, 0.012, -0.01, 0.02, 0.006][i], MASA_Y + TEL_R * (1 + 1.6 * (i % 2)), C.z + [0.0, 0.014, -0.012, 0.022, -0.02][i]); v.ry = [0.1, -0.25, 0.3, -0.1, 0.45][i]; return v; }   // masaya düştüğü yer (üst üste yığılır)
function keskiEl(k, kes, f) {   // keski sağdan, tele ~60° açıyla; tam avuç tutuşu; ağzın iki çenesi telin üstünde ve altında
  const F = V(-0.5, 0.3, -0.81).normalize(); elHedef(k, kes.clone().sub(F.clone().multiplyScalar(0.028)), F, V(-0.81, -0.25, 0.5), 0.68, 0.5);
  O.makas.userData.elde = k; O.makas.userData.acik = f; }
function iremYer() { return O.irem.position; }
function yakinMi(r) { const I = iremYer(); return Math.hypot(kon.x - I.x, kon.z - I.z) < r; }
function donusHedef() {   // İrem sandalyede sana doğru ne kadar dönebilir (oturduğu için en çok ~85°)
  const I = iremYer(), a = Math.atan2(kon.x - I.x, kon.z - I.z); let d = Math.PI - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.max(-1.5, Math.min(1.5, d)); }
function kapiSesi() { const c = ses(); if (!c) return; gurultu(0.25, 400, 1.2, 0.25); setTimeout(() => gurultu(0.6, 220, 0.8, 0.12), 180); }
// sağ el tel sararken: gülün/yaprağın sağ yanında küçük halkalar çizer, parmaklar hep işe dönük (bilek fırıl fırıl dönmez)
function sarEl(k, N, a, dy, r) { r = r || 1;
  elHedef(k, N.clone().add(V(0.03 + 0.011 * r * Math.cos(a), dy + 0.007 * r * Math.sin(2 * a), 0.012 + 0.011 * r * Math.sin(a))),
    V(-0.72 + 0.12 * Math.cos(a), 0.22, -0.62 + 0.12 * Math.sin(a)), V(-0.25, -1, 0.1), 0.45, 0.9); }
// sol el gülü sapından, başın altından tutar (parmaklar yatay, gülün içine girmez)
function sapTut(k, G, dy, kiv) { G.updateMatrixWorld(true); const P = G.localToWorld(V(0, dy, 0)), up = V(0, 1, 0).applyQuaternion(G.quaternion);
  const F = V(0.62, 0, -0.78); F.sub(up.clone().multiplyScalar(F.dot(up))).normalize();
  elHedef(k, P, F, V(1, 0, 0.35), kiv || 0.72, 0.65); }
function dinlenme() { const N = isNok(), K = O.irem.userData.kol;
  elHedef(K[0], N.clone().add(V(-0.06, -0.12, 0.06)), V(0.6, 0.2, -1), V(0.3, -1, 0), 0.35, 0); elHedef(K[1], N.clone().add(V(0.08, -0.12, 0.06)), V(-0.5, 0.2, -1), V(-0.3, -1, 0), 0.35, 0); }
function gulGosterAn(G, zaman, e) {   // gül sana doğru kaldırılır ve yavaşça döndürülür
  const N = isNok().add(V(0, 0.02, 0)), H = gosterYer(), K = O.irem.userData.kol;
  G.position.lerpVectors(N, H, yumusak(e)); G.rotation.set(0.15 * e, zaman * 0.22, -0.25 * e);
  sapTut(K[0], G, -0.09);
  elHedef(K[1], G.position.clone().add(V(0.1, -0.14, 0.06)), V(-0.3, 0.6, -0.7), V(-1, 0, 0), 0.3, 0);
  O.donus = 0.25 * e; O.bakSana = 0.5 * e;
}
function makasEl(k, P, f) {   // sağ el makası tutar, ağzı f ile açılıp kapanır
  elHedef(k, P.clone().add(V(0.02, -0.035, 0.035)), V(-0.5, 0.6, -0.6), V(-0.6, -0.3, -0.5), 0.6, 0.6);
  O.makas.userData.elde = k; O.makas.userData.acik = 0.35 * Math.max(0, Math.sin(f * Math.PI));
}
function makasBirak() { O.makas.userData.elde = null; O.makas.userData.acik = 0; }
function ornekCiz(sekil, cukur, kirp, kivir, bag, N) {   // gösterim yaprağını o anki biçimiyle yeniden çiz
  const m = { sekil, cukur, kirp, kivir };
  const anah = [sekil, cukur, kirp, kivir, bag].map(v => v.toFixed(2)).join('|');
  if (O.ornekAnah !== anah) { O.ornekAnah = anah;
    const list = yaprakNoktalar(5, 0.05, 0.034, m, 0.7).map(p => telGeo(p, TEL_R, 16));
    if (bag < 1) { const bg = baglayiciGeo(0.034, m); bg.setDrawRange(0, Math.floor(bg.index.count * bag / 3) * 3);
      O.ornekBag.geometry.dispose(); O.ornekBag.geometry = bg; O.ornekBag.visible = bag > 0.01; O.ornek.geometry.dispose(); O.ornek.geometry = birlestir(list); }
    else { O.ornekBag.visible = false; O.ornek.geometry.dispose(); O.ornek.geometry = birlestir(list.concat([baglayiciGeo(0.034, m)])); } }
  O.ornek.visible = true; O.ornek.position.copy(N); O.ornek.rotation.set(0.1, -0.5, 0);
  O.ornekBag.position.copy(O.ornek.position); O.ornekBag.rotation.copy(O.ornek.rotation);
}
function yiginYeri(i) { const a = i * 2.4, r = 0.012 + 0.004 * i; return O.yigin.clone().add(V(Math.cos(a) * r, 0.001 * i, Math.sin(a) * r * 0.7)); }
function yiginGuncelle(n, f) {   // n: elde yapılmakta olan yaprak sırası (yığında n tane yaprak var)
  O.yiginM = O.yiginM || [];
  const Y = O.siralama[0].g.userData.yapraklar, N = isNok();
  for (let i = 1; i < 12; i++) { let m = O.yiginM[i]; if (!m) { m = new THREE.Mesh(Y[i].userData.m.geometry, telMat(RENK.p)); m.castShadow = true; O.g.add(m); O.yiginM[i] = m; }
    if (i < n) { m.visible = true; m.position.copy(yiginYeri(i)); m.rotation.set(-Math.PI / 2 * 0.85, i * 0.9, 0); m.scale.setScalar(1); }
    else if (i === n) { m.visible = true; const e = yumusak(Math.max(0, (f - 0.7) / 0.3));
      m.position.lerpVectors(N, yiginYeri(i), e); m.position.y += Math.sin(e * Math.PI) * 0.03; m.rotation.set(-e * Math.PI / 2 * 0.85, i * 0.9 * e - 0.5 * (1 - e), 0); m.scale.setScalar(Math.max(0.001, Math.min(1, f / 0.6))); }
    else m.visible = false; }
}
let sonHis = 0; function hisirtiAra(f) { if (f < 0.1 && performance.now() - sonHis > 700) { sonHis = performance.now(); hisirti(); } }
function renkVer(gl, c) { if (!gl.ozelMat) { const t = telMat(RENK.s); gl.ozelMat = t.clone(); gl.ozelMat.sheen = t.sheen.clone(); gl.g.userData.yapraklar.forEach(p => { p.userData.m.material = gl.ozelMat; }); }
  gl.ozelMat.color.copy(c); gl.ozelMat.sheen.copy(new THREE.Color(0x6a6470).lerp(new THREE.Color(0xffffff), gl.don)); gl.ozelMat.emissive.setHex(0x101014).multiplyScalar(gl.don); }
function kavanozYeri(i) { if (i === 0) return O.kavanoz.position.clone().add(V(0, 0.22, 0)); const a = (i - 1) * Math.PI / 4; return O.kavanoz.position.clone().add(V(Math.cos(a) * 0.05, 0.2 - 0.01 * (i % 2), Math.sin(a) * 0.05)); }
function kavanozaKoy(i, p) {
  kamHedef('genis'); const s = O.siralama[i], G = s.g, H = kavanozYeri(i), e = yumusak(p);
  if (!s.kavBas) s.kavBas = G.position.clone();
  G.position.lerpVectors(s.kavBas, H, e); G.position.y += Math.sin(e * Math.PI) * 0.08;
  const a = (i - 1) * Math.PI / 4; G.rotation.set(i ? 0.18 * e * Math.sin(a) : 0, G.rotation.y, i ? -0.18 * e * Math.cos(a) - (1 - e) * 0.25 : -(1 - e) * 0.25);
  O.donus = 0.25 * (1 - e); O.bakSana = 0;
  const K = O.irem.userData.kol; sapTut(K[0], G, -0.07);
  if (e > 0.7) { const b = yumusak((e - 0.7) / 0.3); K[0].hP.lerp(isNok().add(V(-0.08, -0.1, 0.07)), b); K[0].hKiv = 0.72 - 0.35 * b; K[0].hCim = 0.65 * (1 - b); }
  elHedef(K[1], W(O.masa.x + 0.04, MASA_Y + 0.05, O.masa.z + 0.28), V(-0.5, 0.2, -1), V(-0.3, -1, 0), 0.35, 0);
  if (p >= 1) s.kavBas = null;
}
function buketYeri() { return W(O.masa.x + 0.02, MASA_Y + 0.34, O.masa.z + 0.2); }
function buketDuzen(i) { if (i === 0) return V(0, 0.025, 0); const a = (i - 1) * Math.PI / 4 + 0.2; return V(Math.cos(a) * 0.072, 0.0, Math.sin(a) * 0.072); }
function toplaGuncelle(p) {   // güller kavanozdan buket grubuna tek tek uçar
  const B = O.buket.position, K = O.irem.userData.kol;
  O.siralama.forEach((s, i) => { const G = s.g, a = yumusak(Math.max(0, Math.min(1, p * 10.5 - i * 1.05))); if (!s.topBas) s.topBas = G.position.clone();
    const d = buketDuzen(i); G.position.lerpVectors(s.topBas, B.clone().add(d), a); G.position.y += Math.sin(a * Math.PI) * 0.06;
    if (a > 0) { const r = Math.hypot(d.x, d.z) || 1; G.rotation.set(d.z / r * 0.32 * a * (i ? 1 : 0), G.rotation.y, -d.x / r * 0.32 * a * (i ? 1 : 0)); G.userData.sap.scale.y = 1 + 0.25 * a; } });
  elHedef(K[1], B.clone().add(V(0.005, -0.115, 0.035)), V(-0.35, 0.9, -0.25), V(-1, 0, 0.3), 0.8, 0.5);   // sağ el demeti alttan toplar
  const j = Math.min(8, Math.floor(p * 10)), Gj = O.siralama[j].g; Gj.updateMatrixWorld(true); elHedef(K[0], Gj.localToWorld(V(0, -0.08, 0)), V(0.6, 0.05, -0.8), V(1, 0, 0.3), 0.7, 0.65);   // sol el kavanozdan alır
}
function buketiTasi(e) {   // e: 0 masada, 1 sana uzatılmış, 2 eline geçti
  const B0 = buketYeri(); let uz, al;
  if (O.yakin && O.kamPoz) { const cam = O.kamPoz; uz = B0.clone().lerp(cam, 0.38).add(V(0, -0.1, 0)); al = B0.clone().lerp(cam, 0.82).add(V(0, -0.14, 0)); }   // gözünün önüne
  else { const gog = V(kon.x, 1.05, kon.z); uz = B0.clone().lerp(gog, 0.4).add(V(0, -0.06, 0));
    const yy = (typeof ikiliYon !== 'undefined' ? ikiliYon : kon.yaw) + Math.PI; al = V(kon.x + Math.sin(yy) * 0.36, 1.14, kon.z + Math.cos(yy) * 0.36); }   // kuklanın elleri
  const P = e <= 1 ? B0.clone().lerp(uz, yumusak(e)) : uz.clone().lerp(al, yumusak(e - 1));
  const d = P.clone().sub(O.buket.position);
  O.buket.position.add(d); O.siralama.forEach(s => s.g.position.add(d));
  O.kagit.position.add(d); O.mint.position.add(d); O.canta.position.add(d);
  const K = O.irem.userData.kol;
  if (e <= 1.3) {   // çantayı iki yanından tutar (eller güllerin altında kalır)
    const cp = O.canta; cp.updateMatrixWorld(true); O.irem.updateMatrixWorld(true);
    const yan = [cp.localToWorld(V(0.132, 0.12, 0)), cp.localToWorld(V(-0.132, 0.12, 0))], merk = cp.localToWorld(V(0, 0.12, 0));
    const om = K.map(k => O.irem.userData.omuz[k.s > 0 ? 1 : 0].getWorldPosition(new THREE.Vector3()));
    if (yan[0].distanceTo(om[0]) + yan[1].distanceTo(om[1]) > yan[1].distanceTo(om[0]) + yan[0].distanceTo(om[1])) yan.reverse();
    K.forEach((k, j) => { const F = yan[j].clone().sub(om[j]); F.y = 0; F.normalize(); F.y = 0.3; elHedef(k, yan[j], F, merk.clone().sub(yan[j]).normalize(), 0.45, 0.15); });
  }
  else dinlenme();
}

// ---------- parıltı ----------
function parilti(merkez, n, renk) {
  const pos = new Float32Array(n * 3), hz = [];
  for (let i = 0; i < n; i++) { pos.set([merkez.x, merkez.y, merkez.z], i * 3); hz.push(V((rnd() - 0.5) * 0.35, 0.05 + rnd() * 0.3, (rnd() - 0.5) * 0.35)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ map: PARL, size: 0.012, color: renk, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }));
  p.frustumCulled = false; O.g.add(p); O.parilti.push({ p, hz, t: 0 });
}
function tuyUcur(m) { parilti(m, 14, 0xffb3d6); }

// ---------- kamera (oda içi koordinat) ----------
const KAM = {
  genis: { p: [0.62, 1.2, -0.78], b: [-0.12, 0.86, -1.18], fov: 50 },
  yakin: { p: [0.34, 1.12, -1.0], b: [-0.12, 0.88, -1.17], fov: 40 },
  gul: { p: [0.38, 1.1, -0.92], b: [-0.06, 0.99, -1.1], fov: 40 },
  buket: { p: [0.6, 1.22, -0.75], b: [-0.08, 0.98, -1.2], fov: 50 },
  uzat: { p: [0.6, 1.16, -0.5], b: [0.05, 1.07, -0.82], fov: 52 },
  al: { p: [0.62, 1.14, -0.46], b: [0.3, 1.0, -0.62], fov: 56 }
};
function kamHedef(ad) { BK.kamAd = ad; }
let kamP = null, kamB = null, kamF = 50;
BK.kamOzel = function (kam) {
  if (!O) return;
  if (O.son) {   // son: ikinizi yandan gören sinematik kamera
    const I = iremYer(), hedefOrta = (BK.kamAd === 'koy') ? BIRAK() : null, mx = (kon.x + I.x) / 2, mz = (kon.z + I.z) / 2;
    let dx = I.x - kon.x, dz = I.z - kon.z; const d = Math.hypot(dx, dz) || 1; let sx = -dz / d, sz = dx / d; if (sz < 0) { sx = -sx; sz = -sz; }
    const a = BO(mx + sx * 1.9, mz + sz * 1.9); a.x = sinir(a.x, HOL_SON + 0.3, ODA2_X1 - 0.3); a.z = sinir(a.z, ODA2_Z0 + 0.3, ODA2_Z1 - 0.3); const w = OB(a.x, a.z);
    const hp = V(w.x, 1.5, w.z), hb = V(mx, 1.08, mz); if (hedefOrta) hb.lerp(hedefOrta, 0.3);
    const k = 1 - Math.exp(-(BK.dt || 0.016) * 2);
    if (!O.sonV) { O.sonV = kam.position.clone(); O.sonB = hb.clone(); } O.sonV.lerp(hp, k); O.sonB.lerp(hb, k);
    kam.position.copy(O.sonV); kam.lookAt(O.sonB);
    const f = window.innerWidth < window.innerHeight ? 76 : 55; if (Math.abs(kam.fov - f) > 0.01) { kam.fov += (f - kam.fov) * k; kam.updateProjectionMatrix(); }
    return;
  }
  if (!O.sinema && !O.yakin) {   // serbest: kuklanın omzunun üstünden, nereye bakarsan
    const sy = Math.sin(kon.yaw), cy = Math.cos(kon.yaw), fx = -sy, fz = -cy, rx = cy, rz = -sy;
    let hx = kon.x - fx * 1.9 + rx * 0.3, hz = kon.z - fz * 1.9 + rz * 0.3;
    const p = BO(kon.x, kon.z), q = BO(hx, hz);
    if (p.x < HOL_SON + 0.1) { q.z = sinir(q.z, HOL_Z - 0.62, HOL_Z + 0.62); q.x = Math.max(q.x, ODA_X + 0.38); if (q.x > HOL_SON - 0.1 && !O.kapiAcik) q.x = HOL_SON - 0.1; }
    else { q.x = sinir(q.x, HOL_SON + 0.15, ODA2_X1 - 0.15); q.z = sinir(q.z, ODA2_Z0 + 0.15, ODA2_Z1 - 0.15); }
    const w = OB(q.x, q.z), hy = sinir(1.72 - kon.pitch * 1.2, 1.15, ODA2_Y - 0.25);
    if (!O.kamV) O.kamV = V(w.x, hy, w.z); else { O.kamV.x += (w.x - O.kamV.x) * 0.16; O.kamV.y += (hy - O.kamV.y) * 0.16; O.kamV.z += (w.z - O.kamV.z) * 0.16; }
    kam.position.copy(O.kamV); kam.lookAt(kon.x + fx * 1.6, 1.0 + kon.pitch * 2.2, kon.z + fz * 1.6);
    const f = window.innerWidth < window.innerHeight ? 78 : 60; if (Math.abs(kam.fov - f) > 0.01) { kam.fov = f; kam.updateProjectionMatrix(); }
    return;
  }
 const K = KAM[BK.kamAd || 'genis'];
  const hp = W(K.p[0], K.p[1], K.p[2]), hb = W(K.b[0], K.b[1], K.b[2]);
  const k = 1 - Math.exp(-(BK.dt || 0.016) * 1.6);
  if (!kamP) { kamP = hp.clone(); kamB = hb.clone(); kamF = K.fov; }
  kamP.lerp(hp, k); kamB.lerp(hb, k); kamF += (K.fov - kamF) * k;
  kam.position.copy(kamP); kam.position.y += 0.004 * Math.sin(performance.now() / 1300); O.kamPoz = kamP;
  // parmakla etrafa bakma (sınırlı)
  let dy = kon.yaw - O.bak.yaw0, dp = kon.pitch - O.bak.pitch0;
  if (dy > 0.55) { kon.yaw = O.bak.yaw0 + 0.55; dy = 0.55; } if (dy < -0.55) { kon.yaw = O.bak.yaw0 - 0.55; dy = -0.55; }
  if (dp > 0.35) { kon.pitch = O.bak.pitch0 + 0.35; dp = 0.35; } if (dp < -0.35) { kon.pitch = O.bak.pitch0 - 0.35; dp = -0.35; }
  O.bak.yawOf += (dy - O.bak.yawOf) * 0.2; O.bak.pitOf += (dp - O.bak.pitOf) * 0.2;
  const ileri = kamB.clone().sub(kamP), L = ileri.length(); ileri.normalize();
  ileri.applyAxisAngle(V(0, 1, 0), O.bak.yawOf); const yan = V(0, 1, 0).cross(ileri).normalize(); ileri.applyAxisAngle(yan, -O.bak.pitOf);
  kam.lookAt(kam.position.clone().add(ileri.multiplyScalar(L)));
  const f = window.innerWidth < window.innerHeight ? kamF * 1.38 : kamF;
  if (Math.abs(kam.fov - f) > 0.01) { kam.fov = f; kam.updateProjectionMatrix(); }
};
BK.kamSinir = function (cx, cy, cz) { return [cx, cy, cz]; };
BK.sinir = function () {   // holde ve odada yürü; eşyalar, balonlar ve İrem engel
  if (!O || O.cx === undefined) return; const p = BO(kon.x, kon.z);
  if (!O.kapiAcik) p.x = Math.max(p.x, HOL_SON + 0.3);   // giriş kapısı arkanda kapalı
  if (p.x < HOL_SON + 0.25) { p.z = sinir(p.z, HOL_Z - 0.45, HOL_Z + 0.45); p.x = Math.max(p.x, ODA_X + 0.6); if (!O.kapiAcik || O.kapiAci < 0.8) p.x = Math.min(p.x, HOL_SON - 0.3); }
  else { p.z = sinir(p.z, ODA2_Z0 + 0.4, ODA2_Z1 - 0.4); p.x = Math.min(p.x, ODA2_X1 - 0.4); if (p.x < HOL_SON + 0.4 && Math.abs(p.z - HOL_Z) > 0.45) p.x = HOL_SON + 0.4; }
  if (!O.engel) { O.engel = []; try { ENGELLER2.forEach(e => O.engel.push(e)); } catch (e) {} try { balonlar.forEach(b => O.engel.push({ x: b.x, z: b.z, r: 0.3 })); } catch (e) {}
    O.irEngel = { x: 0, z: 0, r: 0.42 }; O.engel.push(O.irEngel); }
  { const ayak = (O.kalk || 0) > 0.5, q = ayak ? BO(O.irem.position.x, O.irem.position.z) : BO(RX + O.sand.x, RZ + O.sand.z); O.irEngel.x = q.x; O.irEngel.z = q.z; O.irEngel.r = (O.son || O.sarilMod) ? 0.001 : (ayak ? 0.34 : 0.42); }
  if (O.cikis && O.cikis.aci > 0.6 && p.x < ODA_X + 0.95 && !O.cikti) { O.cikti = true; dugmeKapa(); BK.bitti(); }
  try { engelleriItele(p, 0.26, false, O.engel); } catch (e) {}
  const w = OB(p.x, p.z); kon.x = w.x; kon.z = w.z;
};

// ---------- anı kartı ----------
let kartFotoZ = null, kartGul = null;
function aniAc(gl) {
  kartGul = gl; const a = gl.a; dugmeKapa(); alt.classList.remove('acik');
  bul('bkKartAd').textContent = a.ad;
  const fk = bul('bkKartFoto'); fk.innerHTML = ''; fk.style.display = a.foto.length ? '' : 'none';
  a.foto.forEach((f, i) => { const im = new Image(); im.src = 'foto/' + f; im.alt = ''; if (i === 0) im.className = 'gor'; fk.appendChild(im); });
  let k = 0; clearInterval(kartFotoZ); if (a.foto.length > 1) kartFotoZ = setInterval(() => { const ims = fk.querySelectorAll('img'); ims[k].classList.remove('gor'); k = (k + 1) % ims.length; ims[k].classList.add('gor'); }, 2800);
  bul('bkKartYazi').textContent = a.yazi;
  kart.classList.add('acik');
  if (a.sarki) { ezgiDur(); try { if (BK.ses) BK.ses.pause(); const s = new Audio('muzik/' + a.sarki); s.volume = 0; s.currentTime = a.bas || 0; const p = s.play(); if (p && p.catch) p.catch(() => {}); BK.ses = s; BK.sesHedef = 0.55; } catch (e) {} }
}
bul('bkKartKapa').addEventListener('click', () => {
  kart.classList.remove('acik'); clearInterval(kartFotoZ); BK.sesHedef = 0;
  if (!kartGul) return; kartGul = null; setTimeout(ezgiBasla, 1500); BK.devam();
});
function finalSoz() {
  dugmeKapa(); alt.classList.remove('acik'); hizBtn.classList.remove('acik'); ezgiDur();
  son.innerHTML = SON_SATIRLAR.map(s => '<p>' + s + '</p>').join('') + '<button id="bkSonBtn">Devam</button>';
  son.classList.add('acik');
  if (!O.eriyorum) eriyorumBasla();
  const ps = son.querySelectorAll('p'); ps.forEach((p, i) => setTimeout(() => p.classList.add('gor'), 900 + i * 2600));
  const b = bul('bkSonBtn'); setTimeout(() => b.classList.add('gor'), 900 + ps.length * 2600 + 600);
  b.addEventListener('click', () => { son.classList.remove('acik'); BK.sesHedef = 0.45; BK.devam(); });
}
function gelDedimBasla() { O.eriyorum = true; ezgiDur();   // İrem ortaya yürürken başlar, odadan çıkana kadar çalar
  try { if (BK.ses) BK.ses.pause(); const s = new Audio('muzik/gel-dedim-geldin.mp3'); s.loop = true; s.volume = 0; s.currentTime = 0; const p = s.play(); if (p && p.catch) p.catch(() => {}); BK.ses = s; BK.sesHedef = 0.55; } catch (e) {} }
function eriyorumBasla() { O.eriyorum = true; ezgiDur();
  try { if (BK.ses) BK.ses.pause(); const s = new Audio('muzik/eriyorum.mp3'); s.volume = 0; s.currentTime = 50; const p = s.play(); if (p && p.catch) p.catch(() => {}); BK.ses = s; BK.sesHedef = 0.5; } catch (e) {} }

// ---------- son: buketi bırak, İrem kalkar, sarılma, gül kapısı ----------
const BIRAK = () => W(0.4, MASA_Y + 0.34, -1.16);   // masanın sağ ucunda boş yer (makas ile rüzgâr gülü arası)
function yonVer(a) { const h = a - Math.PI; let f = h - ikiliYon; f = Math.atan2(Math.sin(f), Math.cos(f)); ikiliYon += f * Math.min(1, (BK.dt || 0.016) * 6); }
function otoYuru(H, hiz) { const dt = BK.dt || 0.016, dx = H.x - kon.x, dz = H.z - kon.z, d = Math.hypot(dx, dz);
  kon.vx = kon.vz = 0; kon.donuk = performance.now() + 250;
  if (d < 0.015) { O.otoHiz = 0; return true; }
  const v = Math.min(d, dt * hiz); kon.x += dx / d * v; kon.z += dz / d * v; O.otoHiz = d > 0.04 ? hiz * 1.6 : 0; yonVer(Math.atan2(dx, dz)); return false; }
function buketTasiYer(P) { const d = P.clone().sub(O.buket.position); O.buket.position.add(d); O.siralama.forEach(s => s.g.position.add(d)); O.kagit.position.add(d); O.mint.position.add(d); O.canta.position.add(d); }
function buketKoy(p) { const A = O.koyBas || O.buket.position.clone(), B = BIRAK(), e = yumusak(p), P = A.clone().lerp(B, e); P.y += Math.sin(Math.PI * e) * 0.06; buketTasiYer(P); }
function sonDon(ayakta, p, aci) {   // İrem sana döner (otururken en çok ~85°, ayağa kalkınca tam)
  const I = iremYer(), a = aci !== undefined ? aci : Math.atan2(kon.x - I.x, kon.z - I.z); let tam = Math.PI - a;
  const sinirli = donusHedef(), e = ayakta ? (p === undefined ? 1 : yumusak(p)) : 0, cur = O.donusA || 0;
  let hedef = sinirli + Math.atan2(Math.sin(tam - sinirli), Math.cos(tam - sinirli)) * e;
  O.donus = cur + Math.atan2(Math.sin(hedef - cur), Math.cos(hedef - cur)); O.bakSana = 1;
  if (!ayakta) dinlenmeYan(); if (O.son) kon.donuk = performance.now() + 250; }
function dinlenmeYan() { const K = O.irem.userData.kol, U = O.irem.userData; if ((O.kalk || 0) > 0.02) return ayaktaKollar();
  const I = O.irem; I.updateMatrixWorld(true); K.forEach(k => { const P = I.localToWorld(V(-k.s * 0.11, 0.56, 0.26)); elHedef(k, P, I.localToWorld(V(-k.s * 0.02, 0.5, 0.4)).sub(P).normalize(), V(0, -1, 0), 0.4, 0); }); }   // eller dizlerinde
function omuzW(k) { return O.irem.userData.omuz[k.s > 0 ? 1 : 0].getWorldPosition(new THREE.Vector3()); }
function ayaktaKollar() { const I = O.irem, K = I.userData.kol, f = V(Math.sin(I.rotation.y), 0, Math.cos(I.rotation.y)); I.updateMatrixWorld(true);
  const kl = O.kalk || 0, gv = I.userData.gv.getWorldPosition(new THREE.Vector3());
  K.forEach(k => { const o = omuzW(k), ic = gv.clone().sub(o); ic.y = 0; ic.normalize(); const P = o.clone().add(V(0, -0.66 + 0.36 * (1 - kl), 0)).add(f.clone().multiplyScalar(0.02 + 0.15 * (1 - kl))).add(ic.clone().multiplyScalar(-0.045));   // kollar yanlarda düz sarkar
    elHedef(k, P, V(0, -1, 0).add(f.clone().multiplyScalar(0.06)).normalize(), ic, 0.22, 0); }); }
function sarilKollar() { const I = iremYer(), K = O.irem.userData.kol, d = V(kon.x - I.x, 0, kon.z - I.z).normalize(), yan = V(-d.z, 0, d.x);
  O.irem.updateMatrixWorld(true);
  K.forEach((k, j) => { const o = omuzW(k), sg = Math.sign(o.clone().sub(I).dot(yan)) || 1, e = yumusak(O.sarK);
    const S = V(kon.x, 1.22 + (sg > 0 ? 0.07 : -0.03), kon.z).add(d.clone().multiplyScalar(0.1)).add(yan.clone().multiplyScalar(sg * 0.08));
    const R0 = o.clone().add(V(0, -0.42, 0)).add(d.clone().multiplyScalar(0.07)), P = R0.lerp(S, e);
    elHedef(k, P, yan.clone().multiplyScalar(-sg).add(d.clone().multiplyScalar(0.3)).normalize(), d.clone().negate(), 0.5, 0); }); }
function elSalla() { const I = O.irem, K = I.userData.kol, f = V(Math.sin(I.rotation.y), 0, Math.cos(I.rotation.y)), t = performance.now() / 1000; I.updateMatrixWorld(true);
  ayaktaKollar(); const k = K[1], o = omuzW(k), yan = o.clone().sub(I.position); yan.y = 0; yan.normalize();
  const P = o.clone().add(V(0, 0.2, 0)).add(f.clone().multiplyScalar(0.12)).add(yan.clone().multiplyScalar(0.12 + 0.05 * Math.sin(t * 7)));
  elHedef(k, P, V(0, 1, 0).add(yan.clone().multiplyScalar(0.25 * Math.sin(t * 7))).normalize(), f, 0.08, 0); }
function cikisAc() { if (!O.cikis || O.cikis.ac) return; O.cikis.ac = true; kapiSesi(); }
function iremOnu() { const r = O.irem.rotation.y; return V(Math.sin(r), 0, Math.cos(r)); }
function cantaIremde(y) { const P = O.irem.position.clone().add(iremOnu().multiplyScalar(0.28)); P.y = y; buketTasiYer(P); O.canta.rotation.y = O.irem.rotation.y - Math.PI; }
function alNokta() { const yy = ikiliYon + Math.PI; return V(kon.x + Math.sin(yy) * 0.36, 1.14, kon.z + Math.cos(yy) * 0.36); }
function cantaEller() { const K = O.irem.userData.kol, cp = O.canta; cp.updateMatrixWorld(true); O.irem.updateMatrixWorld(true);
  const yan = [cp.localToWorld(V(0.132, 0.12, 0)), cp.localToWorld(V(-0.132, 0.12, 0))], merk = cp.localToWorld(V(0, 0.12, 0)), om = K.map(k => omuzW(k));
  if (yan[0].distanceTo(om[0]) + yan[1].distanceTo(om[1]) > yan[1].distanceTo(om[0]) + yan[0].distanceTo(om[1])) yan.reverse();
  K.forEach((k, j) => { const F = yan[j].clone().sub(om[j]); F.y = 0; F.normalize(); F.y = 0.3; elHedef(k, yan[j], F, merk.clone().sub(yan[j]).normalize(), 0.45, 0.15); }); }
function iremYuru(M) {   // ayakta yürür: adım adım, yürüdüğü yöne bakar; varınca durur
  const dt = BK.dt || 0.016, P = O.iremPoz, dx = M.x - P.x, dz = M.z - P.z, d = Math.hypot(dx, dz);
  if (d < 0.03) { iremDur(); return (O.iremYurK || 0) < 0.05; }
  const v = Math.min(d, dt * 0.55 * Math.max(0.25, O.iremYurK || 0)); P.x += dx / d * v; P.z += dz / d * v;
  O.iremYurK = Math.min(1, (O.iremYurK || 0) + dt * 2.5); O.iremFaz = (O.iremFaz || 0) + dt * 5.2 * O.iremYurK;
  sonDon(true, 1, Math.atan2(dx, dz)); O.bakSana = 0.15; return false; }
function iremDur() { const dt = BK.dt || 0.016; O.iremYurK = Math.max(0, (O.iremYurK || 0) - dt * 3); if (O.iremYurK > 0) O.iremFaz = (O.iremFaz || 0) + dt * 5.2 * O.iremYurK; }
BK._son = () => ({ kalk: O.kalk, sarK: O.sarK, sarT: O.sarT, irem: [O.irem.position.x - RX, O.irem.position.y, O.irem.position.z - RZ].map(v => +v.toFixed(2)), ben: [kon.x - RX, kon.z - RZ].map(v => +v.toFixed(2)), buket: [O.buket.position.x - RX, O.buket.position.y, O.buket.position.z - RZ].map(v => +v.toFixed(2)), cikis: O.cikis ? +O.cikis.aci.toFixed(2) : null, kapi: +O.kapiAci.toFixed(2), adim: ai });

// ---------- giriş ----------
function digerleriniKapa() {
  ['yo', 'kp', 'es', 'ey'].forEach(n => { try { const o = eval(n); if (o && o.aktif) { o.aktif = false; if (o.grup) o.grup.visible = false; if (o.hemi) o.hemi.visible = false; } } catch (e) {} });
  try { if (window.DG) { DG.aktif = false; DG.yatak = false; if (DG.grup) DG.grup.visible = false; if (DG.hemi) DG.hemi.visible = false; if (DG.gun) DG.gun.visible = false; if (DG.ben) DG.ben.visible = false; } } catch (e) {}
}
function ac() {
  kur(); dugmeKapa(); digerleriniKapa();
  BK.aktif = true; ADIM = adimlar(); ai = 0; at = 0;
  O.g.visible = true; O.dolgu.visible = true; if (O.kopyaC) O.kopyaC.visible = true; O.irem.userData.kol.forEach(k => { [k.ust, k.on, k.dirsek, k.kol2, k.el].forEach(m => { m.visible = true; }); });
  try { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; } catch (e) {}
  sahne.fog = null; sahne.background = new THREE.Color(0x0d0a0c); kamera.near = 0.02; kamera.far = 30; kamera.updateProjectionMatrix();
  { const w = OB(HOL_SON + 0.9, HOL_Z); kon.x = w.x; kon.z = w.z; }   // tek kapı: doğrudan odanın içinden başlarsın (kapı arkanda kapalı) kon.vx = kon.vz = 0; kon.oto = null; kon.donuk = 0; kon.yaw = Math.PI; kon.pitch = -0.1;
  try { ikiliYon = kon.yaw; } catch (e) {} O.bak.yaw0 = kon.yaw; O.bak.pitch0 = kon.pitch; BK.hiz = 1.6; O.kamV = null;
  if (O.ben) O.ben.visible = true; kamBtn.classList.add('acik');
  try { ikili.visible = false; } catch (e) {}
  ['ipucu', 'yukariBtn'].forEach(id => { const e = bul(id); if (e) e.style.display = 'none'; });
  dinlenme(); O.irem.updateMatrixWorld(true); O.irem.userData.kol.forEach(k => { k.el.position.copy(k.hP); k.el.quaternion.copy(k.hQ); k.kiv = k.hKiv; k.cim = k.hCim; });
  perde.classList.add('acik'); setTimeout(() => perde.classList.remove('acik'), 250);
  O.kapiAcik = false; O.kapiAci = 0; ai = 1; ADIM[1].bas();
}
BK.ac = ac;
BK.bitti = function () {   // normal oyun: buket bitti → son oda (Henüz yazılmamış sayfalar)
  dugmeKapa(); BK.sesHedef = 0; O.son = false; ezgiDur(); kamBtn.classList.remove('acik');
  const kapat = () => { BK.aktif = false; O.yakin = false; O.sinema = false;
    O.g.visible = false; O.dolgu.visible = false; if (O.kopyaC) O.kopyaC.visible = false; if (O.ben) O.ben.visible = false;
    O.irem.userData.kol.forEach(k => { [k.ust, k.on, k.dirsek, k.kol2, k.el].forEach(m => { m.visible = false; }); });
    ['ipucu', 'yukariBtn'].forEach(id => { const e = bul(id); if (e) e.style.display = ''; });
    kamera.near = 0.05; kamera.fov = innerWidth / innerHeight < 1 ? 78 : 66; kamera.updateProjectionMatrix(); };
  if (window.DG && DG.sonOdayaGec) { DG.sonOdayaGec(); setTimeout(kapat, 620); }
  else { kapat(); try { ikili.visible = true; yoAc(); } catch (e) {} }
};
BK.durum = () => ({ ai, at: +at.toFixed(2), n: ADIM.length, kam: BK.kamAd, kopya: O && O.kaynak ? O.kaynak.size : 0 });
BK._O = () => O; BK._OB = (x, z) => OB(x, z); BK._BO = (x, z) => BO(x, z);
BK.devam = function () { if (!ADIM[ai]) return; ai++; at = 0; if (ADIM[ai]) ADIM[ai].bas(); };

// ---------- her kare ----------
BK.guncelle = function (dt, simdi) {
  if (BK.ses) { const v = BK.ses.volume, h = BK.sesHedef || 0; BK.ses.volume = Math.max(0, Math.min(1, v + (h - v) * Math.min(1, dt * (h > v ? 0.8 : 1.6)))); if (h === 0 && BK.ses.volume < 0.01) { BK.ses.pause(); BK.ses = null; } }
  if (!BK.aktif || !O) return;
  dt = Math.min(dt, 0.05); BK.dt = dt; const t = simdi / 1000, hdt = dt * BK.hizCarp;
  // zaman çizelgesi
  const A = ADIM[ai];
  if (A) { at += hdt; A.gun(A.sure === Infinity ? 0 : Math.min(1, at / A.sure), hdt); if (A.sure !== Infinity && at >= A.sure && ADIM[ai] === A) { ai++; at = 0; if (ADIM[ai]) ADIM[ai].bas(); } }
  // İrem: gövde dönüşü (sana doğru), baş, nefes
  const I = O.irem, U = I.userData;
  O.donusA = (O.donusA || 0) + ((O.donus || 0) - (O.donusA || 0)) * (1 - Math.exp(-dt * 2.2));
  I.rotation.y = Math.PI - O.donusA; I.position.x = RX + O.sand.x; I.position.z = RZ + O.sand.z - 0.02 + 0.1 * Math.min(1, Math.abs(O.donusA)); I.position.y = 0;
  U.gv.rotation.x = 0.2 - 0.08 * Math.min(1, Math.abs(O.donusA)) + 0.006 * Math.sin(t * 1.6);
  { const kl = O.kalk || 0, th = yumusak(kl) * Math.PI / 2; U.bacak.forEach(b => { b.h.rotation.x = th; b.k.rotation.x = -th; });
    if (kl > 0) { const f = V(Math.sin(I.rotation.y), 0, Math.cos(I.rotation.y)), ile = 0.42 * (1 - Math.cos(th)) * 0.85;
      I.position.x += f.x * ile; I.position.z += f.z * ile; I.position.y = 0.42 * Math.sin(th);
      U.gv.rotation.x = (0.2 - 0.08 * Math.min(1, Math.abs(O.donusA))) * (1 - kl) + 0.42 * Math.sin(Math.PI * Math.min(1, kl * 1.1)) + 0.015 + 0.006 * Math.sin(t * 1.6); }
    if (O.iremPoz && kl >= 1) { I.position.x = O.iremPoz.x; I.position.z = O.iremPoz.z; const yk = O.iremYurK || 0, fz = O.iremFaz || 0;
      I.position.y = 0.42 - 0.014 * Math.abs(Math.cos(fz)) * yk;
      U.bacak.forEach((bc, j) => { const sg = j ? -1 : 1, a = sg * Math.sin(fz) * 0.34 * yk, bk = 0.5 * yk * Math.max(0, -sg * Math.cos(fz)); bc.h.rotation.x = Math.PI / 2 - a; bc.k.rotation.x = -(Math.PI / 2 - a) + bk; }); } }
  if (O.sarilMod || (O.sarK || 0) > 0) {   // sarılma: ikiniz birbirinize doğru birer adım
    O.sarK = Math.max(0, Math.min(1, (O.sarK || 0) + (O.saril && O.sarilMod ? dt / 0.9 : -dt / 0.7))); if (O.saril && O.sarilMod) O.sarT = (O.sarT || 0) + dt;
    const e = yumusak(O.sarK), B0 = O.sarBas || { x: kon.x, z: kon.z }, dx = I.position.x - B0.x, dz = I.position.z - B0.z, d0 = Math.hypot(dx, dz) || 1, yar = Math.max(0, d0 - 0.3) / 2 * e;
    kon.x = B0.x + dx / d0 * yar; kon.z = B0.z + dz / d0 * yar; kon.vx = kon.vz = 0; kon.donuk = performance.now() + 250;
    I.position.x -= dx / d0 * yar; I.position.z -= dz / d0 * yar;
    if (O.saril && O.sarilMod) { O.kalpT = (O.kalpT || 0) - dt; if (O.kalpT <= 0) { O.kalpT = 0.5; parilti(V((kon.x + I.position.x) / 2, 1.62, (kon.z + I.position.z) / 2), 16, 0xff7fb0); } } }
  O.bakSanaA = (O.bakSanaA || 0) + ((O.bakSana || 0) - (O.bakSanaA || 0)) * (1 - Math.exp(-dt * 2));
  let bakY = Math.atan2(kon.x - I.position.x, kon.z - I.position.z) - I.rotation.y; bakY = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(bakY), Math.cos(bakY))));   // başını sana çevirir
  U.bas.rotation.set(0.42 * (1 - O.bakSanaA) * (1 - 0.7 * (O.kalk || 0)) + 0.03 * Math.sin(t * 0.7), bakY * O.bakSanaA + 0.04 * Math.sin(t * 0.4), 0.04 * Math.sin(t * 0.5) + 0.05 * O.bakSanaA + 0.2 * yumusak(O.sarK || 0));
  I.updateMatrixWorld(true);
  // eller: hedefe yumuşak yaklaşım + kollar (IK)
  const ke = 1 - Math.exp(-dt * 7 * Math.min(2, BK.hizCarp));
  U.kol.forEach((k, j) => { const tit = V(0.0012 * Math.sin(t * 2.3 + j), 0.001 * Math.sin(t * 1.7 + j * 2), 0.001 * Math.sin(t * 2.9 + j));
    k.el.position.lerp(k.hP.clone().add(tit), ke); k.el.quaternion.slerp(k.hQ, ke); k.kiv += (k.hKiv - k.kiv) * ke; k.cim += (k.hCim - k.cim) * ke; elPoz(k.el, k.kiv, k.cim);
    masaKoru(k); kolCoz(I, k); });
  // makas elde mi?
  const M = O.makas;
  if (M.userData.elde) { const k = M.userData.elde; M.position.copy(cimdikNokta(k)).add(V(0, 0.012, 0)); M.quaternion.copy(k.el.quaternion); }
  else { M.position.lerp(O.makasYer.p, ke); M.quaternion.slerp(O.makasYer.q, ke); }
  M.userData.agiz.forEach(a => { a.rotation.z = -a.userData.s * (0.15 + (M.userData.acik || 0)); });
  // kapı
  if (O.cikis) { const c = O.cikis; c.aci += ((c.ac ? 1 : 0) - c.aci) * Math.min(1, dt * 1.2); c.h.rotation.y = 1.5 * yumusak(c.aci);
    const yan = O.final && ai >= ADIM.length - 1 ? 1 : 0; c.lv.material.opacity += ((0.3 + 0.7 * yan) - c.lv.material.opacity) * Math.min(1, dt * 1.5);
    c.isik.intensity = (0.35 * yan + 1.1 * c.aci) * (0.92 + 0.08 * Math.sin(t * 2.2)); c.glow.visible = c.aci > 0.02; }
  if (O.kanat) { O.kapiAci += ((O.kapiAcik ? 1 : 0) - O.kapiAci) * Math.min(1, dt * 1.6); O.kanat.forEach(h => { h.rotation.y = -h.userData.s * 1.45 * yumusak(O.kapiAci); }); }
  // yanına gelince: yanına oturursun, kamera senin gözünden (yakın çekim); uzaklaşınca kukla geri gelir
  if (ai > 0 && !O.final) { const I = O.irem.position, d = Math.hypot(kon.x - I.x, kon.z - I.z), T = kon.tus || {}, J = Math.hypot(kon.joyX || 0, kon.joyY || 0) > 0.2 || T['w'] || T['s'] || T['a'] || T['d'] || T['arrowup'] || T['arrowdown'];
    if (O.kilit && d > 1.75) O.kilit = false;
    if (!O.yakin && !O.kilit && d < 1.35 && !J) { O.yakin = true; O.otur = true; kamP = kamera.position.clone(); const fw = new THREE.Vector3(); kamera.getWorldDirection(fw); kamB = kamP.clone().add(fw.multiplyScalar(1.4)); kamF = kamera.fov; O.bak.yaw0 = kon.yaw; O.bak.pitch0 = kon.pitch; O.bak.yawOf = O.bak.pitOf = 0; }
    else if (O.yakin && d > 1.75) { O.yakin = false; O.otur = false; O.kamV = kamera.position.clone(); }
    if (O.yakin && J) { O.yakin = false; O.otur = false; O.kilit = true; O.kamV = kamera.position.clone(); }   // yürümeye başlayınca kukla geri gelir
    if (O.yakin && O.otur) { const S = W(0.62, 0, -0.78), k = Math.min(1, dt * 2.5); kon.x += (S.x - kon.x) * k; kon.z += (S.z - kon.z) * k; kon.vx = kon.vz = 0; } }
  if (O.ben) O.ben.visible = !O.yakin;
  // ben (kukla): yürürken bacaklar, kollar; buketi alınca kucaklar
  if (O.ben) { const b = O.ben, u = b.userData, hz0 = O.otoHiz != null ? O.otoHiz : Math.hypot(kon.vx, kon.vz);
    if (hz0 > 0.35 && performance.now() - (typeof sonBakZaman !== 'undefined' ? sonBakZaman : 0) > 1000 && !O.sinema && !O.yakin) { let f = ikiliYon - kon.yaw; f = Math.atan2(Math.sin(f), Math.cos(f)); if (Math.abs(f) < 2.4) kon.yaw += f * Math.min(1, dt * 1.4); }
    b.position.set(kon.x, 0, kon.z); b.rotation.y = ikiliYon + Math.PI;
    O.benYur += dt * Math.min(hz0, 2.6) * 3.4; const ad = Math.sin(O.benYur) * 0.5 * Math.min(1, hz0 / 1.6); u.bacak[0].rotation.x = ad; u.bacak[1].rotation.x = -ad;
    const hk = Math.min(1, dt * 7);
    if (u.ub) u.ub.rotation.x += ((O.benEgil || 0) - u.ub.rotation.x) * hk; if (u.bas) u.bas.rotation.z = -0.18 * yumusak(O.sarK || 0);
    [0, 1].forEach(j => { const sg = j ? -1 : 1, P = (O.sarK || 0) > 0.05 ? [-1.15, 0.62, -0.85] : O.benTut ? [-0.35, 0.12, -1.25] : [-ad * 0.7 * (j ? -1 : 1), 0.06, -0.15 - Math.abs(ad) * 0.3];
      u.kol[j].rotation.x += (P[0] - u.kol[j].rotation.x) * hk; u.kol[j].rotation.z += (sg * P[1] - u.kol[j].rotation.z) * hk; u.dirsek[j].rotation.x += (P[2] - u.dirsek[j].rotation.x) * hk; });
    b.position.y = Math.abs(Math.sin(O.benYur)) * 0.025 * Math.min(1, hz0 / 1.6); }
  // saat, zincir ışıklar, lamba
  O.saat.dk += hdt * (O.zamanHizli ? 70 : 0.05); const dk = O.saat.dk; O.saat.yelk.rotation.z = -(dk % 60) / 60 * Math.PI * 2; O.saat.akrep.rotation.z = -((dk / 60) % 12) / 12 * Math.PI * 2;
  O.zincir.forEach((s, i) => { s.material.opacity = 0.75 + 0.25 * Math.sin(t * 1.3 + i * 1.7); });
  O.spot.intensity = 2.6 + 0.04 * Math.sin(t * 3.1);
  odaGuncelle(dt, t);
  // parıltılar
  O.parilti = O.parilti.filter(o => { o.t += dt; const p = o.p.geometry.attributes.position; for (let i = 0; i < o.hz.length; i++) { const v = o.hz[i]; p.setXYZ(i, p.getX(i) + v.x * dt, p.getY(i) + v.y * dt, p.getZ(i) + v.z * dt); v.y -= dt * 0.25; v.multiplyScalar(1 - dt * 0.9); } p.needsUpdate = true; o.p.material.opacity = Math.max(0, 1 - o.t / 2.4); if (o.t > 2.4) { O.g.remove(o.p); o.p.geometry.dispose(); return false; } return true; });
};

// ---------- başlatma ----------
BK.acik = BUKET_ACIK;
if (TEST) {
  const h = document.querySelector('#giris h1'); if (h) h.textContent = '1 Aralık';
  const b = bul('basla'); if (b) b.addEventListener('click', () => setTimeout(ac, 140));
}
})();
