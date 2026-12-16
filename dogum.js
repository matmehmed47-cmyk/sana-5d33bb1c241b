// ================= 18 Kasım: Doğum günü odası =================
// Deneme: adresin sonuna ?oda=dogum eklenince oyun doğrudan bu odanın kapısından başlar.
// Normal oyunda şimdilik kapalı (DOGUM_ACIK=false), bitince son odadan bağlanacak.
(function () {
const DOGUM_ACIK = true;   // normal oyunda Kapadokya → 18 Kasım → 1 Aralık (buket, BUKET_ACIK) → Henüz yazılmamış sayfalar
const TEST = /[?&]oda=dogum/.test(location.search);
const DX = 15000, DZ = -3000, OX = 5.2, OZ = 4.2, YUK = 2.75, KOR = 5.5, KG = 1.2, KAP = 0.7;   // KG: koridor yarı genişliği, KAP: kapı yarı genişliği   // salon yarı ölçüleri, koridor boyu
const KAPI_Z = DZ + OZ;
const DG = window.DG = { alkisBit: 0, aktif: false, hazir: false, adim: 0, t0: 0, isik: 0, isikHedef: 0.12, kapiAci: 0, kapiAciliyor: false, kisiler: [], konfeti: null, duman: [], yuru: [] };
const bul = (id) => document.getElementById(id);

// ---------- arayüz: tek düğme + hediye bakma ekranı ----------
const stil = document.createElement('style');
stil.textContent = `
#dgBtn{position:fixed;left:50%;bottom:190px;transform:translateX(-50%);font:inherit;font-size:24px;padding:13px 40px;border-radius:999px;border:2px solid #e8a86b;background:rgba(14,10,12,.82);color:#f3d2a8;opacity:0;pointer-events:none;transition:opacity .4s;z-index:8;box-shadow:0 0 24px rgba(232,168,107,.5);white-space:nowrap;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none}
#dgBtn.acik{opacity:1;pointer-events:auto}
#dgHd{position:fixed;inset:0;background:radial-gradient(circle at 50% 45%,rgba(60,38,30,.93),rgba(14,10,12,.97));z-index:20;display:none;touch-action:none}
#dgHd.acik{display:block}
#dgHd canvas{width:100%;height:100%;display:block;touch-action:none}
#dgHdUst{position:absolute;top:calc(16px + env(safe-area-inset-top,0px));left:0;right:0;text-align:center;color:#f3d2a8;font:26px "Great Vibes",cursive;pointer-events:none;padding:0 16px}
#dgHdAlt{position:absolute;left:0;right:0;bottom:calc(26px + env(safe-area-inset-bottom,0px));display:flex;gap:12px;justify-content:center;flex-wrap:wrap;padding:0 12px}
#dgHdAlt button{font:inherit;font-size:19px;padding:11px 24px;border-radius:999px;border:1px solid #e8a86b;background:rgba(14,10,12,.82);color:#f3d2a8}
#dgSoru{position:fixed;left:50%;top:12%;transform:translate(-50%,-12px);width:min(92vw,440px);padding:16px 18px;border-radius:16px;background:rgba(14,10,12,.84);border:1px solid rgba(232,168,107,.5);text-align:center;opacity:0;pointer-events:none;transition:opacity .6s,transform .6s;z-index:9;backdrop-filter:blur(4px);color:#f3d2a8}
#dgSoru.acik{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#dgSoruB{font-size:20px;margin-bottom:12px}
#dgSoruS{display:flex;flex-direction:column;gap:9px}
#dgSoruS button{font:inherit;font-size:16px;padding:10px 14px;border-radius:12px;border:1px solid #e8a86b;background:transparent;color:#f3d2a8;line-height:1.3}
#dgSoruS button:active{background:#e8a86b;color:#140e0c}
#dgSoruS button.solgun{opacity:.35;border-style:dashed}
#dgSoruS button.sal{animation:dgSal .4s}
@keyframes dgSal{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
#dgSoruM{min-height:22px;margin-top:12px;font-size:16px;opacity:.92}
#dgSoruM.dogru{color:#f7c8d2;font-size:19px}
#dgDilek{position:fixed;left:50%;top:50%;transform:translate(-50%,-46%);width:min(90vw,400px);padding:18px;border-radius:18px;background:rgba(14,10,12,.9);border:1px solid rgba(232,168,107,.55);color:#f3d2a8;text-align:center;opacity:0;pointer-events:none;transition:opacity .5s,transform .5s;z-index:12}
#dgDilek.acik{opacity:1;pointer-events:auto;transform:translate(-50%,-50%)}
#dgDilek h3{margin:0 0 6px;font:34px "Great Vibes",cursive;color:#f7d9a0;font-weight:normal}
#dgDilek p{margin:0 0 12px;font-size:15px;opacity:.85}
#dgDilek textarea{width:100%;box-sizing:border-box;min-height:74px;border-radius:12px;border:1px solid rgba(232,168,107,.5);background:rgba(255,255,255,.06);color:#fff3e0;font:16px system-ui,sans-serif;padding:10px;resize:none}
#dgDilek button{margin-top:12px;font:inherit;font-size:19px;padding:11px 28px;border-radius:999px;border:1px solid #e8a86b;background:rgba(232,168,107,.15);color:#f3d2a8}
#dgFlas{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:15;transition:opacity .8s}
#dgHdIp{position:absolute;left:0;right:0;bottom:calc(86px + env(safe-area-inset-bottom,0px));text-align:center;color:rgba(243,210,168,.75);font-size:14px;pointer-events:none}`;
document.head.appendChild(stil);
const btn = document.createElement('button'); btn.id = 'dgBtn'; document.body.appendChild(btn);
const hd = document.createElement('div'); hd.id = 'dgHd';
hd.innerHTML = '<canvas id="dgHdC"></canvas><div id="dgHdUst"></div><div id="dgHdIp">Parmağınla çevir · iki parmakla yakınlaştır</div><div id="dgHdAlt"></div>';
document.body.appendChild(hd);
const flas = document.createElement('div'); flas.id = 'dgFlas'; document.body.appendChild(flas);
const dilekK = document.createElement('div'); dilekK.id = 'dgDilek';
dilekK.innerHTML = '<h3>Bir dilek tut</h3><p>Yaz ya da boş bırak. Fener onu yukarı taşıyacak.</p><textarea id="dgDilekY" maxlength="90" placeholder="Dileğim…"></textarea><button id="dgDilekB">Feneri bırak ✨</button>';
document.body.appendChild(dilekK);
// giriş kapısının sorusu
const soruK = document.createElement('div'); soruK.id = 'dgSoru'; soruK.innerHTML = '<div id="dgSoruB"></div><div id="dgSoruS"></div><div id="dgSoruM"></div>'; document.body.appendChild(soruK);
const DSORU = { metin: 'Neden doğum günümü erken kutladın?', dogru: 'Sürpriz olsun diye',
  secenekler: ['Ceren memlekete gidecekti', 'Sürpriz olsun diye', 'Ananın karnında 9 ay bekleyememişsindir diye düşündüm'],
  yanlis: { 'Ceren memlekete gidecekti': 'Bahane sağlam ama asıl sebep o değil. 😄', 'Ananın karnında 9 ay bekleyememişsindir diye düşündüm': 'Hahaha! Haklı olabilirsin ama cevap bu değil. 😄' },
  dogruMesaj: 'Bildin! Sürpriz! ♥' };
bul('dgSoruB').textContent = DSORU.metin;
DSORU.secenekler.forEach(sc => { const b = document.createElement('button'); b.textContent = sc;
  b.addEventListener('click', () => { if (DG.soruCoz) return; const m = bul('dgSoruM');
    if (sc === DSORU.dogru) { DG.soruCoz = true; m.textContent = DSORU.dogruMesaj; m.className = 'dogru'; bul('dgSoruS').style.display = 'none'; setTimeout(() => soruK.classList.remove('acik'), 2200); }
    else { m.textContent = DSORU.yanlis[sc] || 'Bir daha dene.'; m.className = ''; b.classList.add('sal', 'solgun'); setTimeout(() => b.classList.remove('sal'), 400); } });
  bul('dgSoruS').appendChild(b); });
let btnIs = null;
function dugme(yazi, is) { if (btn.textContent !== yazi) btn.textContent = yazi; btnIs = is; btn.classList.add('acik'); }
function dugmeKapa() { btn.classList.remove('acik'); btnIs = null; }
btn.addEventListener('click', () => { const f = btnIs; if (!f) return; dugmeKapa(); f(); });
const tutBasla = (e) => { if (DG.adim === 10) { DG.saril = true; e.preventDefault(); } }, tutBit = () => { DG.saril = false; };
btn.addEventListener('pointerdown', tutBasla); btn.addEventListener('pointerup', tutBit); btn.addEventListener('pointercancel', tutBit); btn.addEventListener('pointerleave', tutBit);
btn.addEventListener('contextmenu', e => e.preventDefault());
function yaz(m, sure) { DG.msj = m; DG.msjBit = performance.now() + (sure || 9000); }
function yazKapa() { DG.msj = null; yonKutu.classList.remove('acik'); }

// ---------- yardımcılar ----------
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const Ph = (r, k) => new THREE.MeshPhongMaterial({ color: r, shininess: k || 8, specular: 0x111111 });
const La = (r) => new THREE.MeshLambertMaterial({ color: r });
let sd = 18; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
function kutu(g, w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); g.add(m); return m; }
function silindir(g, rt, rb, h, mat, x, y, z, seg) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 16), mat); m.position.set(x, y, z); g.add(m); return m; }
function kure(g, r, mat, x, y, z) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat); m.position.set(x, y, z); g.add(m); return m; }

// ---------- ses ----------
function nota(f, t, sure, ses, tip) { const c = sesBagl; if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.type = tip || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(ses, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + sure + 0.05); }
function iyiKiDogdun() {   // "Happy Birthday" ezgisi (halka açık)
  try { if (!sesBagl) return; const c = sesBagl, t0 = c.currentTime + 0.1, G = 392, A = 440, B = 494, C = 523, D = 587, E = 659, F = 698, G2 = 784;
    const s = [[G, .38], [G, .12], [A, .5], [G, .5], [C, .5], [B, 1], [G, .38], [G, .12], [A, .5], [G, .5], [D, .5], [C, 1], [G, .38], [G, .12], [G2, .5], [E, .5], [C, .5], [B, .5], [A, 1], [F, .38], [F, .12], [E, .5], [C, .5], [D, .5], [C, 1.2]];
    let t = t0; s.forEach(n => { nota(n[0], t, n[1] * 1.05 + 0.25, 0.09); nota(n[0] / 2, t, n[1] * 1.05 + 0.2, 0.03, 'sine'); t += n[1] * 0.95; }); } catch (e) {}
}
function alkis(sure) {
  try { if (!sesBagl) return; const c = sesBagl, n = Math.floor(sure * 14);
    for (let i = 0; i < n; i++) { const t = c.currentTime + rnd() * sure, b = c.createBuffer(1, 2200, c.sampleRate), d = b.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = (rnd() * 2 - 1) * Math.pow(1 - k / d.length, 4);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1200 + rnd() * 1400; g.gain.value = 0.18; s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); } } catch (e) {}
}
function fis() { try { if (!sesBagl) return; const c = sesBagl, b = c.createBuffer(1, c.sampleRate * 0.7, c.sampleRate), d = b.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * Math.sin(Math.PI * k / d.length) * 0.5;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = 900; g.gain.value = 0.25; s.connect(f); f.connect(g); g.connect(c.destination); s.start(); } catch (e) {} }

// ---------- dokular ----------
function duvarKagidi() { const c = tuval(512, 512), x = c.getContext('2d'); x.fillStyle = '#e8d9bb'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const px = rnd() * 512, py = rnd() * 512; x.strokeStyle = 'rgba(176,150,104,' + (0.12 + rnd() * 0.18) + ')'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, py); x.bezierCurveTo(px + 6, py - 5, px + 10, py + 5, px + 18, py - 1); x.stroke(); }
  const d = new THREE.CanvasTexture(c); d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(4, 2); return d; }
function parke() { const c = tuval(512, 512), x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = ['#b88a5c', '#ad7f52', '#c09265'][i % 3]; x.fillRect(0, i * 64, 512, 62); x.fillStyle = 'rgba(70,40,15,.35)'; x.fillRect(0, i * 64 + 62, 512, 2); x.fillRect((i * 173) % 512, i * 64, 2, 64);
    for (let k = 0; k < 30; k++) { x.fillStyle = 'rgba(90,55,20,.08)'; x.fillRect(rnd() * 512, i * 64 + rnd() * 60, 40 + rnd() * 80, 1); } }
  const d = new THREE.CanvasTexture(c); d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(4, 4); d.anisotropy = 4; return d; }
function hali() { const c = tuval(1024, 680), x = c.getContext('2d'); x.fillStyle = '#1e2747'; x.fillRect(0, 0, 1024, 680); x.strokeStyle = '#b5372b'; x.lineWidth = 26; x.strokeRect(20, 20, 984, 640); x.strokeStyle = '#d98a3a'; x.lineWidth = 5; x.strokeRect(52, 52, 920, 576);
  const cicek = (px, py, r) => { const renk = ['#c0392b', '#e07b39', '#d9a441', '#c75a6a'][Math.floor(rnd() * 4)]; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; x.fillStyle = renk; x.beginPath(); x.ellipse(px + Math.cos(a) * r * 0.6, py + Math.sin(a) * r * 0.6, r * 0.55, r * 0.32, a, 0, 7); x.fill(); } x.fillStyle = '#f3d27a'; x.beginPath(); x.arc(px, py, r * 0.3, 0, 7); x.fill();
    x.strokeStyle = '#2e7d6b'; x.lineWidth = 3; x.beginPath(); x.moveTo(px + r, py); x.quadraticCurveTo(px + r * 2, py - r, px + r * 2.6, py + r * 0.3); x.stroke(); };
  for (let i = 0; i < 46; i++) cicek(90 + rnd() * 844, 90 + rnd() * 500, 12 + rnd() * 18);
  for (let i = 0; i < 36; i++) { x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(40 + i * 27, 4, 3, 14); x.fillRect(40 + i * 27, 662, 3, 14); }
  return new THREE.CanvasTexture(c); }
function kabeLevha() { const c = tuval(256, 320), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 256, 320); g.addColorStop(0, '#e9d49a'); g.addColorStop(0.5, '#b8944e'); g.addColorStop(1, '#e2c682'); x.fillStyle = g; x.fillRect(0, 0, 256, 320);
  x.strokeStyle = 'rgba(80,55,20,.6)'; x.lineWidth = 2; for (let i = 0; i < 18; i++) { x.beginPath(); x.moveTo(0, 150 + i * 9); x.lineTo(256, 140 + i * 9); x.stroke(); }
  x.fillStyle = '#3d2f1c'; x.fillRect(84, 170, 88, 80); x.fillStyle = '#d6b45c'; x.fillRect(84, 186, 88, 8);
  [[44, 40], [212, 40]].forEach(p => { x.fillStyle = '#8a6a32'; x.fillRect(p[0] - 6, p[1], 12, 120); x.beginPath(); x.moveTo(p[0] - 7, p[1]); x.lineTo(p[0], p[1] - 24); x.lineTo(p[0] + 7, p[1]); x.fill(); });
  x.fillStyle = 'rgba(70,45,15,.7)'; x.font = '22px serif'; x.fillText('ﷲ', 110, 70); x.fillText('ﷴ', 150, 98);
  return new THREE.CanvasTexture(c); }
function hatLevha() { const c = tuval(256, 96), x = c.getContext('2d'); x.fillStyle = '#e6d79a'; x.fillRect(0, 0, 256, 96); x.strokeStyle = '#3e5a3a'; x.lineWidth = 10; x.strokeRect(0, 0, 256, 96); x.fillStyle = '#4a3a20'; x.font = '34px serif'; x.textAlign = 'center'; x.fillText('لا اله الا الله', 128, 60); return new THREE.CanvasTexture(c); }
function yastikGul() { const c = tuval(256, 256), x = c.getContext('2d'); x.fillStyle = '#f3e6e3'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9; i++) { const px = rnd() * 256, py = rnd() * 256, r = 18 + rnd() * 22; ['#c9768a', '#e0a3b0', '#a86a8f'].forEach((cc, k) => { x.fillStyle = cc; x.beginPath(); x.arc(px + k * 4, py - k * 3, r - k * 6, 0, 7); x.fill(); }); x.fillStyle = '#8fa07a'; x.beginPath(); x.ellipse(px + r, py + r * 0.6, r * 0.5, r * 0.22, 0.5, 0, 7); x.fill(); }
  return new THREE.CanvasTexture(c); }
function yastikKare() { const c = tuval(128, 128), x = c.getContext('2d'); x.fillStyle = '#d6d1c6'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#26262a'; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64); return new THREE.CanvasTexture(c); }

// ---------- kişiler (sade tasvir) ----------
function yuzDoku(o) { const c = tuval(256, 256), x = c.getContext('2d');
  if (o.esarp) { x.fillStyle = o.ten; x.beginPath(); x.ellipse(128, 136, 92, 112, 0, 0, 7); x.fill(); }
  // gözler, kaşlar, gülümseme, yanaklar
  [-36, 36].forEach(dx => { x.fillStyle = '#2a1d16'; x.beginPath(); x.ellipse(128 + dx, 122, 10, 12, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(128 + dx + 3, 118, 3.5, 0, 7); x.fill();
    x.strokeStyle = o.kas || '#2a1d16'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(128 + dx - 18, 96); x.quadraticCurveTo(128 + dx, 86, 128 + dx + 18, 94); x.stroke();
    x.fillStyle = 'rgba(233,140,140,.35)'; x.beginPath(); x.ellipse(128 + dx * 1.45, 160, 18, 10, 0, 0, 7); x.fill(); });
  x.strokeStyle = 'rgba(150,90,70,.45)'; x.lineWidth = 4; x.beginPath(); x.moveTo(128, 132); x.quadraticCurveTo(122, 150, 130, 156); x.stroke();
  x.strokeStyle = o.dudak || '#a8444a'; x.lineWidth = 7; x.beginPath(); x.arc(128, 160, 26, 0.35, Math.PI - 0.35); x.stroke();
  if (o.sakal) { x.fillStyle = 'rgba(40,28,22,.42)'; x.beginPath(); x.ellipse(128, 192, 74, 48, 0, 0, Math.PI); x.fill(); x.fillStyle = 'rgba(40,28,22,.5)'; x.beginPath(); x.ellipse(128, 146, 30, 7, 0, 0, 7); x.fill(); }
  if (o.gozluk) { x.strokeStyle = '#8a5a48'; x.lineWidth = 5; [-36, 36].forEach(dx => { x.beginPath(); x.arc(128 + dx, 122, 26, 0, 7); x.stroke(); }); x.beginPath(); x.moveTo(118, 120); x.lineTo(138, 120); x.stroke(); }
  return new THREE.CanvasTexture(c); }
function kisiYap(o) {
  const g = new THREE.Group(), ten = La(o.ten), pant = Ph(o.pant, 6), ust = Ph(o.ust, 6);
  const bacak = []; [-0.09, 0.09].forEach(dx => { const b = new THREE.Group(); b.position.set(dx, 0.86, 0); g.add(b);
    silindir(b, 0.065, o.genisPaca ? 0.1 : 0.06, 0.84, pant, 0, -0.42, 0); kutu(b, 0.12, 0.07, 0.26, Ph(o.ayak, 20), 0, -0.85, 0.05); bacak.push(b); });
  const ub = new THREE.Group(); ub.position.y = 0.88; g.add(ub); const Y = (y) => y - 0.88;   // üst beden: kalçadan eğilir
  const govde = silindir(ub, 0.17, 0.19, 0.6, ust, 0, Y(1.17), 0); govde.scale.z = 0.62;
  if (o.icust) kutu(ub, 0.09, 0.2, 0.02, La(o.icust), 0, Y(1.38), 0.115);
  if (o.fermuar) kutu(ub, 0.012, 0.5, 0.01, La(0x444444), 0, Y(1.2), 0.122);
  if (o.kusak) kutu(ub, 0.36, 0.035, 0.25, La(0xffffff), 0, Y(1.0), 0);
  if (o.yaka) [-1, 1].forEach(s => { const y = kutu(ub, 0.11, 0.05, 0.13, ust, s * 0.07, Y(1.47), 0.06); y.rotation.set(0.35, s * 0.5, s * -0.35); });
  if (o.taban) bacak.forEach(b => kutu(b, 0.125, 0.025, 0.27, La(o.taban), 0, -0.88, 0.05));
  if (o.baski) kutu(ub, 0.12, 0.03, 0.01, La(0x555555), 0, Y(1.28), 0.122);
  // kollar: omuz + dirsek
  const kol = [], dirsek = []; [-1, 1].forEach(s => { const k = new THREE.Group(); k.position.set(s * 0.215, Y(1.43), 0); ub.add(k);
    silindir(k, 0.055, 0.05, 0.3, ust, 0, -0.145, 0); const d = new THREE.Group(); d.position.y = -0.29; k.add(d);
    silindir(d, 0.05, 0.045, 0.27, ust, 0, -0.13, 0); kure(d, 0.045, ten, 0, -0.29, 0); kol.push(k); dirsek.push(d); });
  // baş
  const bas = new THREE.Group(); bas.position.set(0, Y(1.62), 0); ub.add(bas);
  silindir(ub, 0.05, 0.055, 0.1, ten, 0, Y(1.5), 0);
  if (o.esarp) { const es = Ph(o.esarp, 12); const k = kure(bas, 0.14, es, 0, 0.02, -0.005); k.scale.set(1, 1.12, 1);
    const drape = silindir(ub, 0.12, 0.24, 0.2, es, 0, Y(1.47), 0); drape.scale.z = 0.7; }
  else { const k = kure(bas, 0.118, ten, 0, 0, 0); k.scale.set(1, 1.12, 1); kure(bas, 0.02, ten, -0.118, 0, 0); kure(bas, 0.02, ten, 0.118, 0, 0); }
  const yuz = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshLambertMaterial({ map: yuzDoku(o), transparent: true }));
  yuz.position.set(0, -0.005, o.esarp ? 0.142 : 0.122); bas.add(yuz);
  if (o.sac === 'dalgali') { const sm = Ph(0x1c1512, 20); const s = kure(bas, 0.125, sm, 0, 0.045, -0.012); s.scale.set(1.02, 0.78, 1.02); for (let i = 0; i < 9; i++) kure(bas, 0.04, sm, -0.08 + i * 0.02, 0.12 + rnd() * 0.02, 0.04 - rnd() * 0.1); }
  if (o.sac === 'kivircik') { const sm = Ph(0x1a1210, 12);
    const kep = kure(bas, 0.132, sm, 0, 0.035, -0.03); kep.scale.set(1.08, 0.9, 1.08);   // tepe ve arka dolu
    for (let i = 0; i < 140; i++) {   // üst yarıküre boyunca bukleler
      const u = rnd(), v = rnd(), th = u * Math.PI * 2, y = 0.02 + v * 0.13, r = Math.sqrt(Math.max(0, 0.145 * 0.145 - (y - 0.03) * (y - 0.03))) * 1.06;
      const x = Math.cos(th) * r, z = Math.sin(th) * r - 0.015; if (z > 0.07 && y < 0.1) continue; kure(bas, 0.032 + rnd() * 0.022, sm, x, y, z); }
    for (let i = 0; i < 90; i++) {   // yanlar ve arka: omuzlara kadar
      const th = Math.PI * (0.05 + rnd() * 0.9) + Math.PI, y = -0.3 + rnd() * 0.33, r = 0.12 + rnd() * 0.05 + (y < -0.1 ? 0.03 : 0);
      const x = Math.cos(th) * r * 1.15, z = Math.sin(th) * r * 0.9 - 0.02; kure(bas, 0.036 + rnd() * 0.022, sm, x, y, z); }
    [-1, 1].forEach(sg => { for (let i = 0; i < 14; i++) kure(bas, 0.034 + rnd() * 0.02, sm, sg * (0.115 + rnd() * 0.04), -0.28 + rnd() * 0.3, 0.0 + rnd() * 0.05); });
    for (let i = 0; i < 9; i++) kure(bas, 0.03, sm, -0.08 + i * 0.02, 0.1 + rnd() * 0.012, 0.085 + rnd() * 0.012); }   // perçem
  if (o.sac === 'yukari') { const sm = Ph(0x1e1612, 22); const s = kure(bas, 0.123, sm, 0, 0.03, -0.02); s.scale.set(1.0, 0.75, 1.0);
    for (let i = 0; i < 12; i++) { const a = i / 12; kure(bas, 0.05, sm, -0.075 + a * 0.15, 0.115 + Math.sin(a * Math.PI) * 0.025, 0.05 - a * 0.02); }
    for (let i = 0; i < 6; i++) kure(bas, 0.045, sm, -0.06 + i * 0.024, 0.13, -0.03); }
  g.userData = { bacak, kol, dirsek, bas, ub, o };
  return g;
}
// kol duruşları: her kol için [omuz x, omuz z (içe +), dirsek x]
const POZ = { sarilB: [[-1.15, 0.62, -0.85], [-1.15, 0.62, -0.85]], sarilG: [[-0.85, 0.8, -1.35], [-0.85, 0.8, -1.35]], telefon: [[0, 0.06, -0.08], [-1.2, 0.3, -1.25]], dur: [[0, 0.06, -0.08], [0, 0.06, -0.08]], tasi: [[-0.35, 0.12, -1.25], [-0.35, 0.12, -1.25]], canta: [[0, 0.06, -0.08], [-0.1, -0.05, -0.15]] };
function pozHedef(k, t, i) {
  if (k.poz === 'gel') return [POZ.dur[0], [-1.05, -0.05, -0.9 - 0.45 * Math.sin(performance.now() / 160)]];
  if (k.poz && POZ[k.poz]) return POZ[k.poz];
  if (k.o.sallar && t < DG.alkisBit) return [POZ.dur[0], [0, -2.5 - 0.35 * Math.sin(performance.now() / 140), -0.4]];
  if (t < DG.alkisBit && !(k.yol && k.yol.length)) { const c = 0.35 + 0.22 * Math.max(0, Math.sin(performance.now() / 62 + i)); return [[-0.6, c, -0.9], [-0.6, c, -0.9]]; }
  return POZ.dur;
}

// ---------- krampon (gerçek fotoğraflarla kaplı) ----------
let KP = null, SW = null; const kpDoku = {};
function kramponYap() {
  const P = KP; const N = P.N, M = 48, pos = [], idx = [];
  const sec = (i) => { const yt = P.Hn - P.top[i], yb = P.Hn - P.alt[i]; return { ym: (yt + yb) / 2, hh: Math.max(0.002, (yt - yb) / 2), w: Math.max(0.002, P.gen[i]), zc: P.mer[i] }; };
  const sg = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  for (let i = 0; i < N; i++) { const x = i / (N - 1), s = sec(i); for (let j = 0; j < M; j++) { const th = j / M * Math.PI * 2, co = Math.cos(th), si = Math.sin(th), n = si > 0 ? 2.3 : 7; pos.push(x, s.ym + s.hh * sg(si, 2 / n), s.zc + s.w * sg(co, 2 / n) * (si > 0 ? 1 - 0.25 * si * si : 1)); } }
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M, c = a + M, d = b + M; idx.push(a, c, b, b, c, d); }
  for (const [i, dir] of [[0, -1], [N - 1, 1]]) { const s = sec(i), k = pos.length / 3; pos.push(i / (N - 1) + dir * 0.004, s.ym, s.zc); for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; dir < 0 ? idx.push(k, a, b) : idx.push(k, b, a); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const mat = new THREE.ShaderMaterial({ uniforms: { tYan: { value: kpDoku.yan }, tIc: { value: kpDoku.icyan }, tUst: { value: kpDoku.ust }, tTab: { value: kpDoku.taban }, Hn: { value: P.Hn }, ustW: { value: P.ustBoy[0] }, tabW: { value: P.tabBoy[0] } },
    vertexShader: 'varying vec3 vP;varying vec3 vN;varying vec3 vW;void main(){vP=position;vN=normal;vW=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform sampler2D tYan,tIc,tUst,tTab;uniform float Hn,ustW,tabW;varying vec3 vP;varying vec3 vN;varying vec3 vW;void main(){vec3 n=normalize(vN);vec2 uS=vec2(clamp(vP.x,0.001,0.999),clamp(vP.y/Hn,0.001,0.999));vec2 uT=vec2(0.5+vP.z/ustW,vP.x);vec2 uB=vec2(0.5-vP.z/tabW,vP.x);vec4 a=texture2D(tYan,uS),b=texture2D(tIc,uS),c=texture2D(tUst,uT),d=texture2D(tTab,uB);float xx=n.x*n.x;float wa=(pow(max(n.z,0.0),1.5)+(n.z>=0.0?xx:0.0))*(a.a+0.02);float wb=(pow(max(-n.z,0.0),1.5)+(n.z<0.0?xx:0.0))*(b.a+0.02);float wc=pow(max(n.y,0.0),2.0)*(c.a+0.02)*1.3;float wd=pow(max(-n.y,0.0),2.0)*(d.a+0.02)*1.3;float t=wa+wb+wc+wd+1e-4;vec3 col=(a.rgb*wa+b.rgb*wb+c.rgb*wc+d.rgb*wd)/t;if(t<0.03)col=vec3(0.93,0.89,0.83);float l=0.82+0.28*max(dot(normalize(vW),normalize(vec3(0.4,0.8,0.6))),0.0);gl_FragColor=vec4(col*l,1.0);}' });
  const grup = new THREE.Group(); grup.add(new THREE.Mesh(geo, mat));
  P.dis.forEach(d => { const i = Math.round(d.x * (N - 1)), yb = P.Hn - P.alt[i], w = P.gen[i], zc = P.mer[i];
    [-0.55, 0.55].forEach(k => { const g = new THREE.CylinderGeometry(0.010, 0.022, d.boy, 10); g.translate(d.x, yb - d.boy / 2 + 0.002, zc + k * w); g.computeVertexNormals(); grup.add(new THREE.Mesh(g, mat)); }); });
  grup.position.set(-0.5, -P.Hn / 2, 0); const dis = new THREE.Group(); dis.add(grup); return dis;   // merkezli, boy = 1
}
function sweatYap() {
  const S = SW, swd = kpDoku.sweat;
  function geo(yon) { const GW = S.GW, GH = S.GH, id = new Int32Array(GW * GH).fill(-1), pos = [], uv = [], ix = [];
    const ic = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH && S.k[y][x] === '1'; const yakin = (x, y) => ic(x, y) || ic(x + 1, y) || ic(x - 1, y) || ic(x, y + 1) || ic(x, y - 1);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (yakin(x, y)) { id[y * GW + x] = pos.length / 3; const h = ic(x, y) ? S.h[y][x] : 0; pos.push((x + 0.5) / GW - 0.5, (GH - y - 0.5) / GW - GH / GW / 2, yon * h * 0.075); uv.push((x + 0.5) / GW, 1 - (y + 0.5) / GH); }
    for (let y = 0; y < GH - 1; y++) for (let x = 0; x < GW - 1; x++) { const a = id[y * GW + x], b = id[y * GW + x + 1], c = id[(y + 1) * GW + x], d = id[(y + 1) * GW + x + 1]; if (a < 0 || b < 0 || c < 0 || d < 0) continue; if (yon > 0) ix.push(a, c, b, b, c, d); else ix.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo(1), new THREE.MeshLambertMaterial({ map: swd, alphaTest: 0.4 }))); g.add(new THREE.Mesh(geo(-1), new THREE.MeshLambertMaterial({ map: swd, alphaTest: 0.4, color: 0xd8d2cc }))); return g;   // genişlik = 1
}
function pumaKutu(kapakla) {   // boy 1 (x), en 0.62 (z), yükseklik 0.36
  const L = 1, W = 0.62, H = 0.36, g = new THREE.Group(), kraft = La(0xc9a77a), kirmizi = La(0xd9482e);
  const yanM = new THREE.MeshLambertMaterial({ map: kpDoku.kutuYan });
  const govde = new THREE.Mesh(new THREE.BoxGeometry(L * 0.98, H * 0.92, W * 0.98), [kirmizi, kirmizi, kraft, kirmizi, yanM, yanM]); govde.position.y = H * 0.46; g.add(govde);
  const ic = new THREE.Mesh(new THREE.PlaneGeometry(L * 0.94, W * 0.94), new THREE.MeshLambertMaterial({ color: 0xfaf6ef })); ic.rotation.x = -Math.PI / 2; ic.position.y = H * 0.93; g.add(ic);   // beyaz kâğıt
  const kapak = new THREE.Group(); kapak.position.y = H; g.add(kapak);
  const kyan = new THREE.MeshLambertMaterial({ map: kpDoku.kutuKapakYan }), ust = new THREE.MeshLambertMaterial({ map: kpDoku.kutuUst });
  const km = new THREE.Mesh(new THREE.BoxGeometry(L * 1.01, H * 0.28, W * 1.01), [kirmizi, kirmizi, ust, kraft, kyan, kyan]); km.position.y = -H * 0.1; kapak.add(km);
  g.userData.kapak = kapak; return g;
}

// ---------- oda ----------
function kur() {
  if (DG.hazir) return; DG.hazir = true;
  const g = new THREE.Group(); g.visible = false; sahne.add(g); DG.grup = g;
  const duvM = new THREE.MeshLambertMaterial({ map: duvarKagidi() }), beyaz = La(0xf7f4ee), ceviz = Ph(0x6b3f1f, 30), ceviz2 = Ph(0x4e2c14, 30);
  // zemin, tavan
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(OX * 2, OZ * 2 + KOR * 2), new THREE.MeshLambertMaterial({ map: parke() })); zemin.rotation.x = -Math.PI / 2; zemin.position.set(DX, 0, DZ + KOR); g.add(zemin);
  const tavan = new THREE.Mesh(new THREE.PlaneGeometry(OX * 2, OZ * 2), La(0xf6f3ec)); tavan.rotation.x = Math.PI / 2; tavan.position.set(DX, YUK, DZ); g.add(tavan);
  // duvarlar (güney duvarında kapı boşluğu)
  kutu(g, OX * 2, YUK, 0.12, duvM, DX, YUK / 2, DZ - OZ - 0.06);
  kutu(g, 0.12, YUK, OZ * 2, duvM, DX - OX - 0.06, YUK / 2, DZ); kutu(g, 0.12, YUK, OZ * 2, duvM, DX + OX + 0.06, YUK / 2, DZ);
  kutu(g, OX - KAP - 0.05, YUK, 0.12, duvM, DX - (OX + KAP + 0.05) / 2, YUK / 2, KAPI_Z + 0.06); kutu(g, OX - KAP - 0.05, YUK, 0.12, duvM, DX + (OX + KAP + 0.05) / 2, YUK / 2, KAPI_Z + 0.06);
  kutu(g, KAP * 2 + 0.1, YUK - 2.1, 0.12, duvM, DX, 2.1 + (YUK - 2.1) / 2, KAPI_Z + 0.06);
  // kartonpiyer
  [[OX * 2, 0.1, DX, DZ - OZ + 0.05], [OX * 2, 0.1, DX, KAPI_Z - 0.05]].forEach(k => kutu(g, k[0], 0.1, k[1], beyaz, k[2], YUK - 0.05, k[3]));
  [-1, 1].forEach(s => kutu(g, 0.1, 0.1, OZ * 2, beyaz, DX + s * (OX - 0.05), YUK - 0.05, DZ));
  [-1, 1].forEach(s => kutu(g, OX * 2, 0.06, 0.03, beyaz, DX, 0.03, DZ + s * (OZ - 0.015)));   // süpürgelik
  // koridor
  const kdk = duvarKagidi(); kdk.repeat.set(2.2, 1.2); const korM = new THREE.MeshLambertMaterial({ map: kdk, color: 0xf2e6d0 });
  [-1, 1].forEach(s => kutu(g, 0.12, YUK, KOR, korM, DX + s * KG, YUK / 2, KAPI_Z + KOR / 2));
  kutu(g, KG * 2 + 0.1, YUK, 0.12, korM, DX, YUK / 2, KAPI_Z + KOR + 0.06); const kt = new THREE.Mesh(new THREE.PlaneGeometry(KG * 2, KOR), La(0xf3efe6)); kt.rotation.x = Math.PI / 2; kt.position.set(DX, YUK, KAPI_Z + KOR / 2); g.add(kt);
  const kLamba = new THREE.PointLight(0xffe2b0, 0.6, 5, 2); kLamba.position.set(DX, YUK - 0.3, KAPI_Z + 2.2); kLamba.distance = 8; g.add(kLamba); kure(g, 0.09, new THREE.MeshBasicMaterial({ color: 0xfff1d0 }), DX, YUK - 0.1, KAPI_Z + 2.2);
  // kapı (beyaz, menteşe solda)
  const kapi = new THREE.Group(); kapi.position.set(DX - KAP, 0, KAPI_Z + 0.02); g.add(kapi);
  kutu(kapi, KAP * 2, 2.08, 0.05, La(0xfbfaf6), KAP, 1.04, 0); kutu(kapi, KAP * 2 - 0.14, 1.9, 0.01, La(0xefe9dc), KAP, 1.04, 0.03);
  kutu(kapi, 0.14, 0.03, 0.04, Ph(0xc9a24e, 80), KAP * 2 - 0.12, 1.0, 0.06); DG.kapi = kapi;
  [-(KAP + 0.06), KAP + 0.06].forEach(dx => kutu(g, 0.06, 2.12, 0.16, beyaz, DX + dx, 1.06, KAPI_Z)); kutu(g, KAP * 2 + 0.18, 0.06, 0.16, beyaz, DX, 2.13, KAPI_Z);
  koridorSusle(g, beyaz, ceviz, ceviz2);
  // yönlendirme halkası (yerde yanıp söner)
  DG.halka = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.45, 40), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide, fog: false })); DG.halka.rotation.x = -Math.PI / 2; DG.halka.position.set(DX, 0.02, KAPI_Z + 0.9); g.add(DG.halka);
  // halı
  const hm = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.4), new THREE.MeshLambertMaterial({ map: hali() })); hm.rotation.x = -Math.PI / 2; hm.position.set(DX + 0.3, 0.008, DZ - 1.6); g.add(hm);
  // kanepe (kuzey duvarı)
  const kx = DX + 0.3, kz = DZ - OZ + 0.5, krem = Ph(0xf1ead9, 30), vizon = Ph(0xa99683, 6);
  kutu(g, 2.3, 0.28, 0.85, krem, kx, 0.2, kz); kutu(g, 2.0, 0.16, 0.72, vizon, kx, 0.42, kz + 0.04); kutu(g, 2.0, 0.5, 0.2, vizon, kx, 0.72, kz - 0.32); kutu(g, 2.3, 0.6, 0.12, krem, kx, 0.62, kz - 0.4);
  [-1, 1].forEach(s => { kutu(g, 0.18, 0.5, 0.85, krem, kx + s * 1.1, 0.5, kz); const r = silindir(g, 0.09, 0.09, 0.85, krem, kx + s * 1.1, 0.74, kz); r.rotation.x = Math.PI / 2; });
  kutu(g, 2.3, 0.05, 0.86, Ph(0x2c2420, 10), kx, 0.33, kz);
  for (let i = 0; i < 4; i++) kure(g, 0.012, Ph(0x8f7d6a), kx - 0.75 + i * 0.5, 0.78, kz - 0.215);
  const yg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.12), new THREE.MeshLambertMaterial({ map: yastikGul() })); yg.position.set(kx + 0.75, 0.68, kz - 0.12); yg.rotation.set(-0.25, -0.15, 0.08); g.add(yg);
  const yk = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.12), new THREE.MeshLambertMaterial({ map: yastikKare() })); yk.position.set(kx - 0.8, 0.67, kz - 0.12); yk.rotation.set(-0.25, 0.2, -0.12); g.add(yk);
  // Kâbe levhası
  kutu(g, 0.62, 0.76, 0.05, Ph(0x5e1c1c, 40), kx, 1.75, DZ - OZ + 0.03); kutu(g, 0.52, 0.66, 0.02, La(0xefe6cf), kx, 1.75, DZ - OZ + 0.06);
  const kl = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.55), new THREE.MeshPhongMaterial({ map: kabeLevha(), shininess: 60, specular: 0x887744 })); kl.position.set(kx, 1.75, DZ - OZ + 0.075); g.add(kl);
  // vitrin (doğu duvarı)
  const vx = DX + OX - 0.3, vz = DZ - 1.2;
  kutu(g, 0.5, 2.1, 1.1, ceviz, vx, 1.05, vz); kutu(g, 0.56, 0.12, 1.2, ceviz2, vx, 2.16, vz); kutu(g, 0.52, 0.5, 1.12, ceviz2, vx, 0.27, vz);
  const cam = new THREE.MeshPhongMaterial({ color: 0xa9b7b0, transparent: true, opacity: 0.45, shininess: 90, specular: 0xffffff });
  [-0.27, 0.27].forEach(dz => { const c = kutu(g, 0.02, 1.4, 0.5, cam, vx - 0.255, 1.25, vz + dz); });
  [0.75, 1.2, 1.65].forEach(y => kutu(g, 0.4, 0.02, 1.0, Ph(0xdfe8e4, 60), vx + 0.02, y, vz));
  for (let i = 0; i < 6; i++) { const c = silindir(g, 0.035, 0.03, 0.1, new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, shininess: 100 }), vx, 0.81 + (i % 3) * 0.45, vz - 0.3 + Math.floor(i / 3) * 0.6); }
  DG.vitrin = { x: vx - 0.7, z: vz };
  // yan sehpa (yuvarlak) ve orta sehpa
  silindir(g, 0.3, 0.3, 0.04, ceviz, DX - 1.35, 0.55, kz + 0.1, 24); silindir(g, 0.03, 0.03, 0.53, ceviz2, DX - 1.35, 0.27, kz + 0.1); kutu(g, 0.24, 0.08, 0.18, Ph(0x2a2a30, 30), DX - 1.35, 0.61, kz + 0.1);
  const os = new THREE.Group(); os.position.set(DX + 0.3, 0, DZ - 2.3); g.add(os); kutu(os, 1.0, 0.04, 0.55, ceviz, 0, 0.42, 0); [[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.22], [0.45, 0.22]].forEach(p => kutu(os, 0.04, 0.4, 0.04, ceviz2, p[0], 0.2, p[1]));
  DG.ortaSehpa = { x: DX + 0.3, z: DZ - 2.3, y: 0.44 };
  // pencere (batı duvarı) ve tül
  const px = DX - OX + 0.02; kutu(g, 0.04, 1.5, 1.6, La(0xffffff), px, 1.45, DZ - 1.6);
  DG.gokD = [gokDoku(0), gokDoku(1), gokDoku(2)]; DG.gokFaz = 0; const gok = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.4), new THREE.MeshBasicMaterial({ map: DG.gokD[0] })); DG.gok = gok; gok.position.set(px + 0.03, 1.45, DZ - 1.6); gok.rotation.y = Math.PI / 2; g.add(gok);
  const tul = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.3), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })); tul.position.set(px + 0.12, 1.3, DZ - 1.6); tul.rotation.y = Math.PI / 2; g.add(tul);
  // yemek masası (batı tarafı, girişin solunda)
  const mx = DX - 3.2, mz = DZ + 1.4; DG.masa = { x: mx, z: mz };
  kutu(g, 1.7, 0.05, 0.95, Ph(0x7a4a26, 30), mx, 0.76, mz); [[-0.78, -0.4], [0.78, -0.4], [-0.78, 0.4], [0.78, 0.4]].forEach(p => kutu(g, 0.05, 0.74, 0.05, ceviz2, mx + p[0], 0.37, mz + p[1]));
  kutu(g, 1.8, 0.01, 1.05, La(0xfbf8f1), mx, 0.79, mz); kutu(g, 1.8, 0.22, 0.01, La(0xf6f1e6), mx, 0.68, mz + 0.53); kutu(g, 1.8, 0.22, 0.01, La(0xf6f1e6), mx, 0.68, mz - 0.53);
  const tabak = (x, z, r) => { const t = silindir(g, r, r * 0.8, 0.02, Ph(0xffffff, 60), x, 0.805, z, 24); return t; };
  // dolma tabağı: sarma yaprak dolmalar
  tabak(mx - 0.35, mz, 0.2); for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283, r = i < 8 ? 0.11 : 0.04; const d = silindir(g, 0.022, 0.022, 0.08, Ph(0x5e6b2c, 14), mx - 0.35 + Math.cos(a) * r, 0.835, mz + Math.sin(a) * r, 8); d.rotation.z = Math.PI / 2; d.rotation.y = a; }
  kure(g, 0.025, Ph(0xf3e36a, 30), mx - 0.18, 0.83, mz + 0.12);   // limon dilimi
  // salata kasesi
  const kase = silindir(g, 0.17, 0.1, 0.1, Ph(0xffffff, 60), mx + 0.3, 0.85, mz, 24);
  for (let i = 0; i < 26; i++) kure(g, 0.025, Ph([0x6fa84a, 0x8cc25e, 0xc0392b, 0xe8e2c0, 0x4f7f33][i % 5], 10), mx + 0.3 + (rnd() - 0.5) * 0.22, 0.9 + rnd() * 0.03, mz + (rnd() - 0.5) * 0.22);
  // boş tabaklar ve bardaklar
  [[-0.65, -0.3], [0.65, -0.3], [-0.65, 0.3], [0.65, 0.3], [0, -0.32], [0, 0.32]].forEach(p => { tabak(mx + p[0], mz + p[1], 0.11); silindir(g, 0.03, 0.026, 0.11, new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, shininess: 100 }), mx + p[0] + 0.14, 0.86, mz + p[1]); });
  // sandalyeler
  [[-0.5, -0.75], [0.5, -0.75], [-0.5, 0.75], [0.5, 0.75]].forEach(p => { const sx = mx + p[0], sz = mz + p[1]; kutu(g, 0.42, 0.05, 0.42, ceviz, sx, 0.46, sz); kutu(g, 0.42, 0.5, 0.04, ceviz, sx, 0.72, sz + (p[1] < 0 ? -0.19 : 0.19)); [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(q => kutu(g, 0.035, 0.46, 0.035, ceviz2, sx + q[0], 0.23, sz + q[1])); });
  // avize
  const av = new THREE.Group(); av.position.set(DX + 0.3, YUK, DZ - 1.2); g.add(av); const pir = Ph(0xc9a24e, 90);
  silindir(av, 0.012, 0.012, 0.3, pir, 0, -0.15, 0); silindir(av, 0.12, 0.06, 0.07, pir, 0, -0.33, 0);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, x = Math.cos(a) * 0.28, z = Math.sin(a) * 0.28; const kol = silindir(av, 0.008, 0.008, 0.3, pir, x / 2, -0.33, z / 2); kol.rotation.z = Math.PI / 2; kol.rotation.y = -a;
    const lale = silindir(av, 0.07, 0.04, 0.12, new THREE.MeshPhongMaterial({ color: 0xfff6e2, emissive: 0x000000, transparent: true, opacity: 0.92, shininess: 80 }), x, -0.36, z, 12); (DG.laleler = DG.laleler || []).push(lale); }
  DG.avizeIsik = new THREE.PointLight(0xffe2b0, 0, 12, 1.6); DG.avizeIsik.position.set(DX + 0.3, YUK - 0.45, DZ - 1.2); g.add(DG.avizeIsik);
  DG.hemi = new THREE.HemisphereLight(0xfff5e6, 0x6a5040, 0.1); DG.hemi.visible = false; sahne.add(DG.hemi);
  DG.gun = new THREE.DirectionalLight(0xfff2dc, 0.0); DG.gun.position.set(DX - 6, 6, DZ + 1); DG.gun.target.position.set(DX, 0, DZ); sahne.add(DG.gun); sahne.add(DG.gun.target); DG.gun.visible = false;
  // duvar fotoğrafları (18 Kasım)
  DG.fotolar = [];
  const fotoAs = (dosya, w, h, x, y, z, ry) => { const fg = new THREE.Group(); fg.position.set(x, y, z); fg.rotation.y = ry; g.add(fg);
    kutu(fg, w + 0.12, h + 0.12, 0.04, Ph(0x5a3418, 30), 0, 0, 0); kutu(fg, w + 0.05, h + 0.05, 0.045, La(0xf7f2e8), 0, 0, 0.003);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff }); const fm = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); fm.position.z = 0.03; fg.add(fm);
    const bmat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, depthWrite: false, visible: false }); const bm = new THREE.Mesh(new THREE.PlaneGeometry(w, h), bmat); bm.position.z = 0.034; fg.add(bm);
    new THREE.TextureLoader().load('foto/' + dosya, t => { t.anisotropy = 4; mat.map = t; mat.needsUpdate = true;
      // bulanık kopya: önce çok küçültülür, sonra büyütülür
      const im = t.image, k1 = tuval(40, Math.round(40 * h / w)), k2 = tuval(14, Math.round(14 * h / w)), b = tuval(256, Math.round(256 * h / w));
      k1.getContext('2d').drawImage(im, 0, 0, k1.width, k1.height); k2.getContext('2d').drawImage(k1, 0, 0, k2.width, k2.height);
      const bx = b.getContext('2d'); bx.imageSmoothingEnabled = true; bx.drawImage(k2, 0, 0, b.width, b.height);
      bmat.map = new THREE.CanvasTexture(b); bmat.visible = true; bmat.needsUpdate = true; });
    const n = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)); DG.fotolar.push({ dosya, mat, bmat, dx: x, dz: z, x: x + n.x * 1.1, z: z + n.z * 1.1 }); };
  const PW = 0.5, PH = 0.667;
  fotoAs('dogum-3.jpg', PW, PH, DX - 1.45, 1.65, DZ - OZ + 0.03, 0);              // kuzey duvarı, Kâbe levhasının solu
  fotoAs('dogum-4.jpg', PW, PH, DX + 3.6, 1.65, DZ - OZ + 0.03, 0);               // kuzey duvarı, kapının sağı
  // Gülüm'ün odasına kapı (kanepenin sağı)
  { const yx = DX + 2.35, yz = DZ - OZ; DG.yKapiYer = { x: yx, z: yz + 0.75 };
    const yk = new THREE.Group(); yk.position.set(yx - 0.46, 0, yz + 0.07); g.add(yk); DG.yKapi = yk; DG.yKapiAci = 0;
    kutu(yk, 0.92, 2.05, 0.05, La(0xfbfaf6), 0.46, 1.025, 0); kutu(yk, 0.78, 1.86, 0.01, La(0xefe9dc), 0.46, 1.025, 0.03); kutu(yk, 0.12, 0.03, 0.04, Ph(0xc9a24e, 80), 0.82, 1.0, 0.06);
    const kara = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 2.05), new THREE.MeshBasicMaterial({ color: 0x1a1412 })); kara.position.set(yx, 1.025, yz + 0.02); g.add(kara);
    [-0.52, 0.52].forEach(dx => kutu(g, 0.06, 2.1, 0.14, beyaz, yx + dx, 1.05, yz + 0.07)); kutu(g, 1.1, 0.06, 0.14, beyaz, yx, 2.1, yz + 0.07); }
  fotoAs('dogum-2.jpg', 0.9, 0.675, DX - OX + 0.03, 1.62, DZ + 1.4, Math.PI / 2);  // batı duvarı, yemek masasının üstü (toplu)
  fotoAs('dogum-6.jpg', PW, PH, DX - OX + 0.03, 1.62, DZ - 3.3, Math.PI / 2);      // batı duvarı, pencerenin öbür yanı
  fotoAs('dogum-1.jpg', PW, PH, DX - 2.4, 1.6, KAPI_Z - 0.03, Math.PI);            // güney duvarı (kapının iç tarafı)
  fotoAs('dogum-5.jpg', PW, PH, DX + 2.4, 1.6, KAPI_Z - 0.03, Math.PI);
  // çıkış kapısı: "Henüz yazılmamış sayfalar" odasına (doğu duvarı)
  { const ex = DX + OX, ez = DZ + 3.1; DG.cKapiYer = { x: ex - 0.75, z: ez };
    const ck = new THREE.Group(); ck.position.set(ex - 0.07, 0, ez - 0.46); ck.rotation.y = -Math.PI / 2; g.add(ck); DG.cKapi = ck; DG.cKapiAci = 0;
    const cevizK = Ph(0x5a3220, 25); kutu(ck, 0.92, 2.1, 0.06, cevizK, 0.46, 1.05, 0);
    [[0.46, 1.5, 0.66, 0.7], [0.46, 0.6, 0.66, 0.8]].forEach(q => kutu(ck, q[2], q[3], 0.01, Ph(0x6b3d26, 25), q[0], q[1], 0.035));
    kutu(ck, 0.12, 0.035, 0.05, Ph(0xd6b160, 90), 0.82, 1.0, 0.06);
    const isikK = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 2.1), new THREE.MeshBasicMaterial({ color: 0xffd9a0, fog: false })); isikK.position.set(ex - 0.03, 1.05, ez); isikK.rotation.y = -Math.PI / 2; g.add(isikK);
    const altin = Ph(0xd6b160, 90); [-0.53, 0.53].forEach(dz => kutu(g, 0.14, 2.2, 0.08, altin, ex - 0.07, 1.1, ez + dz)); kutu(g, 0.14, 0.08, 1.14, altin, ex - 0.07, 2.22, ez);
    const c = tuval(1024, 220), x = c.getContext('2d'); const ciz = () => { x.clearRect(0, 0, 1024, 220); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '96px "Great Vibes", cursive'; x.shadowColor = 'rgba(255,210,120,.8)'; x.shadowBlur = 18; x.fillStyle = '#e8c070'; x.fillText((window.BK && BK.acik) ? '1 Aralık ♥' : 'Henüz yazılmamış sayfalar', 512, 110); };
    ciz(); const lt = new THREE.CanvasTexture(c); if (document.fonts && document.fonts.load) document.fonts.load('96px "Great Vibes"').then(() => { ciz(); lt.needsUpdate = true; }).catch(() => {});
    const lv = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.34), new THREE.MeshBasicMaterial({ map: lt, transparent: true, depthWrite: false, opacity: 0.25 })); lv.position.set(ex - 0.08, 2.48, ez); lv.rotation.y = -Math.PI / 2; g.add(lv); DG.cLevha = lv;
    DG.cParla = new THREE.PointLight(0xffc880, 0, 3.5, 2); DG.cParla.position.set(ex - 0.6, 1.6, ez); g.add(DG.cParla); }
  // süsler: peri ışıkları, harf balonları, balon demetleri
  periIsiklari(g); harfBalonlari(g);
  balonDemeti(g, DX - 2.0, DZ - OZ + 0.45, 6); balonDemeti(g, DX + OX - 0.4, DZ - 2.55, 5); balonDemeti(g, DX - OX + 0.45, KAPI_Z - 0.5, 6);
  // kişiler: soldan sağa (kapıdan bakınca)
  const K = [
    { ad: 'arkadas1', soz: 'İyi ki doğdun kardeşim! 🎉', ten: 0xe8c2a0, sac: 'dalgali', ust: 0xb0875a, icust: 0xffffff, fermuar: 1, pant: 0x2b3a57, ayak: 0x333333, x: -1.35 },
    { ad: 'gulum', soz: 'İyi ki doğdun canım ♥', ten: 0xf3d3bf, esarp: 0x5a1f23, ust: 0xf7f4ee, pant: 0x3e2219, ayak: 0x1e1e2a, kusak: 1, genisPaca: 1, dudak: '#b03a48', x: -0.45, pasta: 1 },
    { ad: 'arkadas2', soz: 'Nice mutlu yıllara! 🎂', ten: 0xefcdb4, esarp: 0x1c1c1e, ust: 0xc9cbcd, baski: 1, pant: 0x3a3a3e, ayak: 0x2a2a2a, x: 0.45 },
    { ad: 'arkadas3', soz: 'Pasta efsane oldu, iyi ki doğdun! 😄', ten: 0xf0c9b0, sac: 'kivircik', gozluk: 1, ust: 0x8a1c24, pant: 0x2b2b30, ayak: 0x2a2a2a, x: 1.35, sallar: 1 }];
  K.forEach(o => { const ts = (h) => '#' + h.toString(16).padStart(6, '0'); const k = kisiYap(Object.assign({}, o, { ten: ts(o.ten) }));
    k.position.set(DX + 0.3 + o.x, 0, DZ - 0.3); k.rotation.y = 0; g.add(k);
    const kb = konusmaBalonu(o.soz); kb.position.set(0, 2.08, 0); k.add(kb);
    DG.kisiler.push({ o, g: k, kb, x: k.position.x, z: k.position.z, yon: 0, hedef: null, hiz: 1.0, yur: 0 }); });
  // ben (Mehmetnur): fotoğraftaki gibi
  DG.ben = kisiYap({ ad: 'ben', ten: '#e2bc9a', sac: 'yukari', sakal: 1, kas: '#1e1612', ust: 0x4b3934, icust: 0xffffff, fermuar: 1, yaka: 1, pant: 0xa9c3dd, genisPaca: 1, ayak: 0xf4f1ec, taban: 0xff4a2a });
  DG.ben.scale.setScalar(0.95); DG.ben.visible = false; g.add(DG.ben); DG.benYur = 0;
  DG.polaroidResim = new Image(); DG.polaroidResim.src = 'foto/dogum-5.jpg';
  // pasta (Gülüm'ün elinde)
  const gk = DG.kisiler[1]; const pasta = pastaYap(); pasta.position.set(0, 0.344, 0.30); gk.g.userData.ub.add(pasta); DG.pasta = pasta; gk.poz = 'tasi';
  // hediye kutusu vitrinin yanında yerde
  DG.kutu = pumaKutu(); DG.kutu.scale.setScalar(0.34); DG.kutu.position.set(DX + OX - 0.45, 0, DZ + 0.15); DG.kutu.rotation.y = Math.PI / 2; g.add(DG.kutu);
  // hediye çantası (arkadaşların) kanepenin yanında
  DG.canta = cantaYap(); DG.canta.position.set(DX - 1.0, 0, DZ - OZ + 0.9); g.add(DG.canta);
  // konfeti
  const KN = 260, km = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.035, 0.018), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), KN); km.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const renk = [0x7a1f2b, 0xe8a0b4, 0xd4af37, 0xf6eccd, 0xc9452f], cc = new THREE.Color(); DG.konf = [];
  for (let i = 0; i < KN; i++) { km.setColorAt(i, cc.setHex(renk[i % 5])); DG.konf.push({ x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, r: rnd() * 6, w: 2 + rnd() * 6 }); }
  km.visible = false; g.add(km); DG.konfeti = km;
  // ışık: iyi ki doğdun yazısı (3D)
  { const c = tuval(1024, 200), x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '120px "Great Vibes", cursive'; x.shadowColor = 'rgba(255,200,120,.8)'; x.shadowBlur = 24; x.fillStyle = '#f7d9a0'; x.fillText('İyi ki doğdun!', 512, 100);
    const y = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0, fog: false })); y.position.set(DX + 0.3, 2.25, DZ - 0.5); g.add(y); DG.yazi = y; }
}
function parlakDoku(kalp) { const c = tuval(64, 64), x = c.getContext('2d');
  if (kalp) { x.fillStyle = '#ff7a9a'; x.beginPath(); x.moveTo(32, 54); x.bezierCurveTo(4, 34, 10, 8, 32, 22); x.bezierCurveTo(54, 8, 60, 34, 32, 54); x.fill(); }
  else { const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,240,190,1)'); r.addColorStop(0.35, 'rgba(255,205,110,.8)'); r.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); }
  return new THREE.CanvasTexture(c); }
let PARL = null, KALP = null; DG.parca = [];
function parilti(x, y, z, n, yayil) { if (!PARL) PARL = parlakDoku(false);
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PARL, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); const a = rnd() * 6.283, r = rnd() * (yayil || 0.4);
    s.position.set(x + Math.cos(a) * r, y + rnd() * 1.6, z + Math.sin(a) * r); s.scale.setScalar(0.06 + rnd() * 0.08); DG.grup.add(s); DG.parca.push({ s, vx: Math.cos(a) * 0.4, vy: 0.3 + rnd() * 0.8, vz: Math.sin(a) * 0.4, t: 0, om: 1.1 + rnd() * 0.7, kalp: false }); } }
function kalpCikar(x, y, z) { if (!KALP) KALP = parlakDoku(true); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: KALP, transparent: true, depthWrite: false, fog: false })); s.position.set(x + (rnd() - 0.5) * 0.4, y, z + (rnd() - 0.5) * 0.4); s.scale.setScalar(0.12 + rnd() * 0.06); DG.grup.add(s);
  DG.parca.push({ s, vx: (rnd() - 0.5) * 0.1, vy: 0.35, vz: (rnd() - 0.5) * 0.1, t: 0, om: 2.4, kalp: true }); }
function polaroidYap() { const c = tuval(512, 620), x = c.getContext('2d'); x.fillStyle = '#fbf9f4'; x.fillRect(0, 0, 512, 620);
  const im = DG.polaroidResim; try { const k = Math.min(im.width, im.height); x.drawImage(im, (im.width - k) / 2, (im.height - k) / 2 * 0.6, k, k, 32, 32, 448, 448); } catch (e) { x.fillStyle = '#d9c9b0'; x.fillRect(32, 32, 448, 448); }
  x.fillStyle = '#5a3a2a'; x.font = '64px "Great Vibes", cursive'; x.textAlign = 'center'; x.fillText('18 Kasım ♥', 256, 562);
  try { DG.polaroidURL = c.toDataURL('image/jpeg', 0.9); } catch (e) {}
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.484), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide })); return m; }
function deklansor() { try { if (!sesBagl) return; const c = sesBagl; [0, 0.09].forEach(d => { const b = c.createBuffer(1, 1800, c.sampleRate), v = b.getChannelData(0); for (let k = 0; k < v.length; k++) v[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / v.length, 3);
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = 0.35; s.connect(g); g.connect(c.destination); s.start(c.currentTime + d); }); } catch (e) {} }
function gokDoku(faz) {   // 0: gündüz, 1: altın saat, 2: akşam
  const c = tuval(256, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  const R = [['#9fd0f0', '#e6f4fb'], ['#f4a46a', '#ffe2b0'], ['#141a3a', '#4a3a6a']][faz]; g.addColorStop(0, R[0]); g.addColorStop(1, R[1]); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  if (faz === 0) { x.fillStyle = 'rgba(255,255,255,.85)'; [[60, 60], [170, 90], [110, 40]].forEach(b => { x.beginPath(); x.ellipse(b[0], b[1], 34, 12, 0, 0, 7); x.fill(); }); }
  if (faz === 1) { x.fillStyle = 'rgba(255,236,190,.95)'; x.beginPath(); x.arc(190, 150, 26, 0, 7); x.fill(); }
  if (faz === 2) for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,250,230,' + (0.3 + rnd() * 0.6) + ')'; x.fillRect(rnd() * 256, rnd() * 120, 2, 2); }
  let sd2 = 9; const r2 = () => { sd2 = (sd2 * 16807) % 2147483647; return (sd2 - 1) / 2147483646; };
  for (let b = 0; b < 9; b++) { const w = 20 + r2() * 26, h = 50 + r2() * 90, bx = b * 29 - 6; x.fillStyle = ['#8a97a6', '#6a5a5a', '#1e2236'][faz]; x.fillRect(bx, 256 - h, w, h);
    for (let yy = 256 - h + 8; yy < 250; yy += 12) for (let xx = bx + 4; xx < bx + w - 4; xx += 8) { if (faz === 2 ? r2() < 0.6 : r2() < 0.12) { x.fillStyle = faz === 2 ? '#ffd98a' : 'rgba(255,255,255,.5)'; x.fillRect(xx, yy, 4, 5); } } }
  return new THREE.CanvasTexture(c); }
function periIsiklari(g) {   // tavan kenarlarında sarkan zincir lambalar + pencerede perde ışık
  const noktalar = [], tel = [];
  const hat = (x0, z0, x1, z1, y0) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.17), seg = 0.95; const hp = [];
    for (let i = 0; i <= n; i++) { const d = i / n * L, f = (d % seg) / seg, y = y0 - 0.13 * Math.sin(Math.PI * f); const p = [x0 + (x1 - x0) * d / L, y, z0 + (z1 - z0) * d / L]; hp.push(p); if (i % 1 === 0) noktalar.push(p); }
    tel.push(hp); };
  const Y = YUK - 0.1, e = 0.06;
  hat(DX - OX + e, DZ - OZ + e, DX + OX - e, DZ - OZ + e, Y); hat(DX + OX - e, DZ - OZ + e, DX + OX - e, KAPI_Z - e, Y);
  hat(DX + OX - e, KAPI_Z - e, DX - OX + e, KAPI_Z - e, Y); hat(DX - OX + e, KAPI_Z - e, DX - OX + e, DZ - OZ + e, Y);
  for (let k = 0; k < 9; k++) { const z = DZ - 1.6 - 0.95 + k * 0.24, hp = []; for (let j = 0; j < 9; j++) { const p = [DX - OX + 0.17, 2.15 - j * 0.16 - (k % 2) * 0.08, z]; noktalar.push(p); hp.push(p); } tel.push(hp); }
  tel.forEach(hp => { const geo = new THREE.BufferGeometry().setFromPoints(hp.map(p => new THREE.Vector3(p[0], p[1], p[2]))); g.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x3a3a2a }))); });
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.024, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), noktalar.length);
  const m4 = new THREE.Matrix4(), cc = new THREE.Color(); noktalar.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(i, m4); im.setColorAt(i, cc.setRGB(0.3, 0.25, 0.15)); });
  g.add(im); DG.peri = { im, n: noktalar.length, faz: noktalar.map(() => rnd() * 6.28), hiz: noktalar.map(() => 1 + rnd() * 2.5) };
}
function harfBalonlari(g) {   // batı duvarı, yemek masasının üstü
  const yazi = 'İYİ Kİ DOĞDUN', adim = 0.23, W = yazi.length * adim, zc = DZ + 1.4; DG.harfler = [];
  [...yazi].forEach((h, i) => { if (h === ' ') return; const c = tuval(128, 160), x = c.getContext('2d');
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 128px "Arial Black", Arial, sans-serif';
    const gr = x.createLinearGradient(0, 20, 0, 150); gr.addColorStop(0, '#fff2c0'); gr.addColorStop(0.45, '#e2b552'); gr.addColorStop(0.55, '#c89434'); gr.addColorStop(1, '#f6dc8a');
    x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = '#a27424'; x.strokeText(h, 64, 88); x.fillStyle = gr; x.fillText(h, 64, 88);
    x.globalAlpha = 0.55; x.fillStyle = '#ffffff'; x.font = '900 128px "Arial Black", Arial, sans-serif'; x.save(); x.beginPath(); x.rect(0, 30, 128, 22); x.clip(); x.fillText(h, 64, 88); x.restore();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    m.position.set(DX - OX + 0.07, 2.36, zc + W / 2 - i * adim - adim / 2); m.rotation.y = Math.PI / 2; g.add(m); DG.harfler.push({ m, f: i * 0.7, y: 2.36 }); });
}
function balonDemeti(g, x, z, n) {
  const renk = [0x7a1f2b, 0xe8a0b4, 0xd4af37, 0xf6eccd, 0xb8324a]; DG.balonlar = DG.balonlar || [];
  kutu(g, 0.08, 0.06, 0.08, Ph(0xd4af37, 80), x, 0.03, z);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(), r = 0.1 + rnd() * 0.12, bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r, by = 1.75 + rnd() * 0.45;
    const b = kure(g, 0.15, new THREE.MeshPhongMaterial({ color: renk[i % 5], shininess: 110, specular: 0xffffff }), bx, by, bz); b.scale.set(1, 1.18, 1);
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(bx, by - 0.17, bz), new THREE.Vector3(x, 0.06, z)]); const ip = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xe8e2d6 })); g.add(ip);
    DG.balonlar.push({ b, ip, x: bx, y: by, z: bz, ax: x, az: z, f: rnd() * 6 }); }
}
function konusmaBalonu(metin) { const c = tuval(512, 150), x = c.getContext('2d');
  x.fillStyle = 'rgba(255,250,242,.96)'; x.strokeStyle = 'rgba(160,110,70,.5)'; x.lineWidth = 4; const r = 28;
  x.beginPath(); x.moveTo(r, 4); x.lineTo(512 - r, 4); x.quadraticCurveTo(508, 4, 508, r); x.lineTo(508, 112 - r); x.quadraticCurveTo(508, 112, 512 - r, 112); x.lineTo(280, 112); x.lineTo(256, 144); x.lineTo(232, 112); x.lineTo(r, 112); x.quadraticCurveTo(4, 112, 4, 112 - r); x.lineTo(4, r); x.quadraticCurveTo(4, 4, r, 4); x.fill(); x.stroke();
  x.fillStyle = '#5a3a2a'; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 40; x.font = '600 ' + f + 'px system-ui, sans-serif'; while (x.measureText(metin).width > 470 && f > 22) { f -= 2; x.font = '600 ' + f + 'px system-ui, sans-serif'; } x.fillText(metin, 256, 58);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0, fog: false })); sp.scale.set(0.95, 0.28, 1); return sp; }
function koridorSusle(g, beyaz, ceviz, ceviz2) {
  const Z0 = KAPI_Z, Z1 = KAPI_Z + KOR;
  // süpürgelik
  [-1, 1].forEach(sg => kutu(g, 0.03, 0.08, KOR, beyaz, DX + sg * (KG - 0.075), 0.04, Z0 + KOR / 2));
  // yolluk
  { const c = tuval(256, 768), x = c.getContext('2d'); x.fillStyle = '#7a1f2b'; x.fillRect(0, 0, 256, 768); x.strokeStyle = '#e0b878'; x.lineWidth = 10; x.strokeRect(14, 14, 228, 740); x.strokeStyle = '#2b3a57'; x.lineWidth = 6; x.strokeRect(30, 30, 196, 708);
    for (let i = 0; i < 7; i++) { const cy = 90 + i * 98; x.fillStyle = '#e0b878'; x.beginPath(); x.moveTo(128, cy - 34); x.lineTo(168, cy); x.lineTo(128, cy + 34); x.lineTo(88, cy); x.closePath(); x.fill(); x.fillStyle = '#2b3a57'; x.beginPath(); x.arc(128, cy, 12, 0, 7); x.fill(); }
    for (let i = 0; i < 20; i++) { x.fillStyle = '#f4ead8'; x.fillRect(16 + i * 12, 0, 3, 10); x.fillRect(16 + i * 12, 758, 3, 10); }
    const y = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 3.6), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) })); y.rotation.x = -Math.PI / 2; y.position.set(DX, 0.009, Z0 + 2.4); g.add(y); }
  // dış kapı (arkada) ve paspas
  { const dk = new THREE.Group(); dk.position.set(DX, 0, Z1 - 0.07); dk.rotation.y = Math.PI; g.add(dk);
    kutu(dk, 1.0, 2.1, 0.06, Ph(0x5a3a28, 20), 0, 1.05, 0); [[0, 1.55, 0.74, 0.62], [0, 0.6, 0.74, 0.8]].forEach(q => kutu(dk, q[2], q[3], 0.01, Ph(0x6a4630, 20), q[0], q[1], 0.035));
    kutu(dk, 0.14, 0.035, 0.05, Ph(0xc9a24e, 90), 0.36, 1.0, 0.06); const dur = silindir(dk, 0.018, 0.018, 0.02, Ph(0xc9a24e, 90), 0, 1.58, 0.04, 12); dur.rotation.x = Math.PI / 2;
    [-0.56, 0.56].forEach(dx => kutu(g, 0.07, 2.16, 0.14, beyaz, DX + dx, 1.08, Z1 - 0.07)); kutu(g, 1.2, 0.07, 0.14, beyaz, DX, 2.15, Z1 - 0.07);
    const c = tuval(256, 128), x = c.getContext('2d'); x.fillStyle = '#7a5a3a'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#4e3824'; x.lineWidth = 8; x.strokeRect(6, 6, 244, 116); x.fillStyle = '#f3e2c0'; x.font = '40px "Great Vibes", cursive'; x.textAlign = 'center'; x.fillText('Hoş geldin', 128, 76);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.45), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) })); p.rotation.x = -Math.PI / 2; p.rotation.z = Math.PI; p.position.set(DX, 0.012, Z1 - 0.45); g.add(p); }
  // ayakkabılık (doğu duvarı) + ayna + anahtar + çiçek
  { const ax = DX + KG - 0.2, az = Z0 + 3.9; kutu(g, 0.34, 0.52, 1.1, ceviz, ax, 0.26, az); kutu(g, 0.36, 0.03, 1.14, ceviz2, ax, 0.53, az); [0.17, 0.37].forEach(y => kutu(g, 0.005, 0.02, 1.0, ceviz2, ax - 0.17, y, az));
    const ayna = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.9), new THREE.MeshPhongMaterial({ color: 0xb9c6cc, shininess: 140, specular: 0xffffff })); ayna.position.set(DX + KG - 0.045, 1.45, az); ayna.rotation.y = -Math.PI / 2; g.add(ayna);
    kutu(g, 0.03, 1.0, 0.72, Ph(0xc9a24e, 80), DX + KG - 0.055, 1.45, az);
    silindir(g, 0.09, 0.07, 0.025, Ph(0x8a6a4a, 30), ax, 0.56, az + 0.3, 16); kutu(g, 0.03, 0.01, 0.06, Ph(0xd0d0d0, 90), ax + 0.02, 0.585, az + 0.3);
    silindir(g, 0.045, 0.035, 0.16, new THREE.MeshPhongMaterial({ color: 0xe8f0f0, transparent: true, opacity: 0.7, shininess: 100 }), ax, 0.63, az - 0.32, 12);
    [0xe8758a, 0xf6eccd, 0xd94a5a].forEach((r, i) => { silindir(g, 0.004, 0.004, 0.2, La(0x4f7f33), ax + (i - 1) * 0.02, 0.78, az - 0.32, 5); kure(g, 0.035, Ph(r, 20), ax + (i - 1) * 0.025, 0.89, az - 0.32 + (i - 1) * 0.015); });
    // 4 çift ayakkabı: içeride birileri var
    const ayk = (x, z, r, tb, yon) => [-0.06, 0.06].forEach(d => { const a = kutu(g, 0.1, 0.07, 0.25, Ph(r, 20), x + d, 0.035, z); a.rotation.y = yon; if (tb) kutu(g, 0.105, 0.015, 0.255, La(tb), x + d, 0.008, z).rotation.y = yon; });
    ayk(ax - 0.42, az - 0.45, 0x2a2a2a, 0xffffff, 0.2); ayk(ax - 0.42, az - 0.1, 0x1e1e2a, 0, -0.1); ayk(ax - 0.44, az + 0.25, 0x5a3a2a, 0x2a1a10, 0.15); ayk(ax - 0.4, az + 0.6, 0xf4f1ec, 0xd9a0b0, -0.2); }
  // askılık (batı duvarı) ve montlar, eşarplar
  { const hx = DX - KG + 0.06, hz = Z0 + 3.0; kutu(g, 0.04, 0.12, 1.3, ceviz, hx, 1.75, hz);
    const mont = (z, renk, uzun, esarp) => { kure(g, 0.025, Ph(0xc9a24e, 80), hx + 0.04, 1.75, z);
      const m = silindir(g, 0.11, 0.2, uzun, Ph(renk, 8), hx + 0.17, 1.72 - uzun / 2, z, 12); m.scale.z = 1.35; kure(g, 0.09, Ph(renk, 8), hx + 0.12, 1.68, z).scale.set(0.8, 0.6, 1.2);
      if (esarp) { const e = kutu(g, 0.05, 0.7, 0.16, Ph(esarp, 12), hx + 0.27, 1.38, z + 0.04); e.rotation.z = 0.08; } };
    mont(hz - 0.5, 0xb0875a, 0.85); mont(hz - 0.18, 0x7a2430, 1.0, 0x5a1f23); mont(hz + 0.14, 0xc9cbcd, 0.75, 0x1c1c1e); mont(hz + 0.46, 0x26262a, 0.9); }
  // aplikler ve sarkıt lamba
  [[DX - KG + 0.06, Z0 + 1.6, 1], [DX + KG - 0.06, Z0 + 1.6, -1]].forEach(a => { kutu(g, 0.04, 0.14, 0.1, Ph(0xc9a24e, 80), a[0], 1.9, a[1]); const k = silindir(g, 0.07, 0.11, 0.14, new THREE.MeshBasicMaterial({ color: 0xffe6b8, fog: false }), a[0] + a[2] * 0.1, 2.0, a[1], 14);
    const l = new THREE.PointLight(0xffd29a, 0.35, 4, 2); l.position.set(a[0] + a[2] * 0.2, 1.95, a[1]); g.add(l); });
  silindir(g, 0.008, 0.008, 0.45, Ph(0x2a2a2a, 10), DX, YUK - 0.225, Z0 + 3.2, 6); silindir(g, 0.08, 0.2, 0.18, Ph(0xc9a24e, 80), DX, YUK - 0.5, Z0 + 3.2, 18); kure(g, 0.06, new THREE.MeshBasicMaterial({ color: 0xfff1d0, fog: false }), DX, YUK - 0.6, Z0 + 3.2);
  // salon kapısının altından sızan, titreyen ışık + kapı koluna bağlı balon
  DG.kapiAlti = new THREE.Mesh(new THREE.PlaneGeometry(KAP * 2 - 0.04, 0.03), new THREE.MeshBasicMaterial({ color: 0xffb860, transparent: true, opacity: 0.8, fog: false })); DG.kapiAlti.position.set(DX, 0.015, KAPI_Z + 0.06); g.add(DG.kapiAlti);
  DG.kapiAltiYer = new THREE.Mesh(new THREE.PlaneGeometry(KAP * 2, 0.5), new THREE.MeshBasicMaterial({ map: (() => { const c = tuval(64, 64), x = c.getContext('2d'), r = x.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, 'rgba(255,180,90,.55)'); r.addColorStop(1, 'rgba(255,180,90,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, fog: false }));
  DG.kapiAltiYer.rotation.x = -Math.PI / 2; DG.kapiAltiYer.position.set(DX, 0.011, KAPI_Z + 0.3); g.add(DG.kapiAltiYer);
  DG.kapiBalon = kure(g, 0.15, new THREE.MeshPhongMaterial({ color: 0xe8a0b4, shininess: 110, specular: 0xffffff }), DX + KAP - 0.15, 1.75, KAPI_Z + 0.35); DG.kapiBalon.scale.set(1, 1.18, 1);
  { const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(DX + KAP - 0.15, 1.57, KAPI_Z + 0.35), new THREE.Vector3(DX + KAP - 0.12, 1.0, KAPI_Z + 0.08)]); DG.kapiBalonIp = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xe8e2d6 })); g.add(DG.kapiBalonIp); }
}
function pastaYap() {
  const p = new THREE.Group(); silindir(p, 0.2, 0.2, 0.025, Ph(0x7f8584, 40), 0, 0, 0, 28);
  silindir(p, 0.15, 0.15, 0.11, Ph(0xf3e6a8, 20), 0, 0.068, 0, 28);
  const ust = silindir(p, 0.152, 0.152, 0.01, Ph(0xf6eccd, 20), 0, 0.127, 0, 28);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; kure(p, 0.014, Ph(0xf2c6d0, 30), Math.cos(a) * 0.15, 0.128, Math.sin(a) * 0.15); kure(p, 0.013, Ph(0xf2c6d0, 30), Math.cos(a) * 0.152, 0.018, Math.sin(a) * 0.152); }
  for (let i = 0; i < 90; i++) { const a = -Math.PI / 2 + (rnd() - 0.5) * Math.PI, r = Math.sqrt(rnd()) * 0.14; kure(p, 0.009, Ph(0xa3122a, 80), Math.cos(a) * r * (Math.cos(a) > 0 ? 1 : 0.2) + 0.03, 0.134, Math.sin(a) * r); }
  [[-0.06, 0.04], [-0.1, -0.03]].forEach(q => { const k = kure(p, 0.016, La(0xffffff), q[0], 0.07, 0.15); });
  DG.mumlar = [];
  [[-0.06, -0.05], [0.03, -0.07], [0.07, 0.03]].forEach(q => { silindir(p, 0.007, 0.007, 0.08, La(0xf2a6c0), q[0], 0.17, q[1], 8);
    const alev = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffcc55 })); alev.scale.y = 1.8; alev.position.set(q[0], 0.225, q[1]); p.add(alev);
    const isik = new THREE.PointLight(0xffb050, 0.35, 1.6, 2); isik.position.set(q[0], 0.25, q[1]); p.add(isik); DG.mumlar.push({ alev, isik, x: q[0], z: q[1] }); });
  return p;
}
function cantaYap() { const g = new THREE.Group(); const m = La(0x7a1f2b); kutu(g, 0.36, 0.42, 0.14, m, 0, 0.21, 0);
  const sap = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 6, 16, Math.PI), La(0xd4af37)); sap.position.set(0, 0.42, 0); g.add(sap);
  const c = tuval(256, 128), x = c.getContext('2d'); x.fillStyle = '#7a1f2b'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#f3d2a8'; x.font = '44px "Great Vibes", cursive'; x.textAlign = 'center'; x.fillText('İyi ki doğdun', 128, 76);
  const yz = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.15), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })); yz.position.set(0, 0.24, 0.072); g.add(yz);
  for (let i = 0; i < 5; i++) { const k = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.14), La(0xf7f2ea)); k.position.set(-0.08 + i * 0.04, 0.46, 0); k.rotation.z = (i - 2) * 0.25; g.add(k); }
  return g; }

// ---------- hediye bakma ekranı ----------
const HD = { r: null, s: null, k: null, obj: null, rx: 0.25, ry: 0.6, uz: 2.2, oto: true, kutu: null, kp: null, acilis: -1 };
function hdKur() {
  if (HD.r) return; const c = bul('dgHdC');
  HD.r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); HD.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  HD.s = new THREE.Scene(); HD.k = new THREE.PerspectiveCamera(35, 1, 0.01, 30);
  HD.s.add(new THREE.AmbientLight(0xffffff, 0.75)); const d = new THREE.DirectionalLight(0xffffff, 0.5); d.position.set(1, 2, 2); HD.s.add(d);
  const yer = (() => { const c2 = tuval(128, 128), x = c2.getContext('2d'), r = x.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(0,0,0,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c2); })();
  HD.golge = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshBasicMaterial({ map: yer, transparent: true, depthWrite: false })); HD.golge.rotation.x = -Math.PI / 2; HD.golge.position.y = -0.3; HD.s.add(HD.golge);
  HD.don = new THREE.Group(); HD.s.add(HD.don);
  const p = new Map(); let son = 0;
  c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); p.set(e.pointerId, { x: e.clientX, y: e.clientY }); HD.oto = false; });
  c.addEventListener('pointermove', e => { if (!p.has(e.pointerId)) return; const o = p.get(e.pointerId);
    if (p.size === 1) { HD.ry += (e.clientX - o.x) * 0.012; HD.rx = Math.max(-1.4, Math.min(1.4, HD.rx + (e.clientY - o.y) * 0.01)); }
    else if (p.size === 2) { const v = [...p.values()]; const d0 = Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); o.x = e.clientX; o.y = e.clientY; const v2 = [...p.values()]; const d1 = Math.hypot(v2[0].x - v2[1].x, v2[0].y - v2[1].y); HD.uz = Math.max(0.9, Math.min(4, HD.uz * d0 / Math.max(1, d1))); return; }
    o.x = e.clientX; o.y = e.clientY; });
  const bit = e => p.delete(e.pointerId); c.addEventListener('pointerup', bit); c.addEventListener('pointercancel', bit);
  c.addEventListener('wheel', e => { HD.uz = Math.max(0.9, Math.min(4, HD.uz * (1 + e.deltaY * 0.001))); }, { passive: true });
}
function hdAc(baslik, nesne, dugmeler, uz) {
  hdKur(); HD.don.clear(); HD.cikti = false; HD.kutu = null; HD.kp = null; HD.don.rotation.set(0, 0, 0); HD.don.add(nesne); HD.obj = nesne; HD.rx = 0.3; HD.ry = 0.7; HD.uz = uz || 2.2; HD.oto = true;
  bul('dgHdUst').textContent = baslik; const alt = bul('dgHdAlt'); alt.innerHTML = '';
  dugmeler.forEach(d => { const b = document.createElement('button'); b.textContent = d[0]; b.onclick = d[1]; alt.appendChild(b); });
  hd.classList.add('acik'); kon.donuk = 1e15; dugmeKapa(); yazKapa();
}
function hdKapa() { hd.classList.remove('acik'); kon.donuk = 0; HD.acilis = -1; HD.cikti = false; if (HD.kutuDis) { HD.s.remove(HD.kutuDis); HD.kutuDis = null; } bul('dgHdIp').textContent = 'Parmağınla çevir · iki parmakla yakınlaştır'; }
function hdCiz(dt) {
  if (!hd.classList.contains('acik')) return;
  const w = innerWidth, h = innerHeight; if (HD.r.domElement.width !== Math.floor(w * HD.r.getPixelRatio())) HD.r.setSize(w, h, false); HD.k.aspect = w / h; HD.k.updateProjectionMatrix();
  if (HD.oto) HD.ry += dt * 0.5;
  HD.don.rotation.set(HD.rx, HD.ry, 0, 'XYZ');
  if (HD.acilis >= 0 && HD.kutu) { HD.acilis += dt; const a = Math.min(1, HD.acilis / 1.2), k = HD.kutu.userData.kapak; k.position.y = 0.36 + a * 0.5; k.position.x = a * 0.55; k.rotation.z = -a * 0.6;
    if (HD.kp && !HD.cikti) { const b = Math.max(0, Math.min(1, (HD.acilis - 0.8) / 1.2)); HD.kp.position.y = 0.05 + b * 0.6; }
    // krampon kutudan çıkar: kutu aşağı iner ve kaybolur, krampon ortaya gelip büyür, artık yalnız o döner
    if (HD.kp && !HD.cikti && HD.acilis > 2.2) { HD.cikti = true;
      const wp = new THREE.Vector3(), wq = new THREE.Quaternion(); HD.kp.getWorldPosition(wp); HD.kp.getWorldQuaternion(wq);
      HD.kutu.parent.remove(HD.kutu); HD.kutuDis = new THREE.Group(); HD.kutuDis.add(HD.kutu); HD.kutuDis.rotation.copy(HD.don.rotation); HD.s.add(HD.kutuDis);
      HD.kutu.remove(HD.kp); HD.don.rotation.set(0, 0, 0); HD.rx = 0.2; HD.ry = 0.6; HD.don.add(HD.kp); HD.kp.position.copy(wp); HD.kp.quaternion.copy(wq); HD.kp.scale.setScalar(0.75); HD.cikT = 0; HD.oto = true;
      HD.kpQ0 = wq.clone(); bul('dgHdIp').textContent = 'Kramponu parmağınla çevir · iki parmakla yakınlaştır'; }
    if (HD.cikti && HD.cikT < 1) { HD.cikT = Math.min(1, HD.cikT + dt / 0.9); const e = HD.cikT * HD.cikT * (3 - 2 * HD.cikT);
      HD.kp.position.multiplyScalar(1 - e * 0.35); if (HD.cikT >= 1) HD.kp.position.set(0, 0, 0);
      HD.kp.quaternion.slerp(new THREE.Quaternion(), e * 0.3); HD.kp.scale.setScalar(0.75 + 0.45 * e); HD.uz += (1.9 - HD.uz) * e * 0.2;
      HD.kutuDis.position.y = -2.2 * e; if (HD.cikT >= 1) HD.kutuDis.visible = false; } }
  HD.k.position.set(0, 0.15, HD.uz); HD.k.lookAt(0, 0.05, 0);
  HD.r.render(HD.s, HD.k);
}

// ---------- akış ----------
function ac() {
  kur(); dugmeKapa();
  ['yo', 'kp', 'es', 'ey'].forEach(n => { try { const o = window[n] || eval(n); if (o && o.aktif) { o.aktif = false; if (o.grup) o.grup.visible = false; if (o.hemi) o.hemi.visible = false; } } catch (e) {} });
  DG.aktif = true; DG.grup.visible = true; DG.hemi.visible = true; DG.gun.visible = true;
  sahne.fog = new THREE.FogExp2(0x2a2420, 0.02); sahne.background = new THREE.Color(0x2a2420); kamera.far = 60; kamera.updateProjectionMatrix();
  kon.x = DX; kon.z = KAPI_Z + 3.2; kon.vx = 0; kon.vz = 0; kon.yaw = 0; kon.pitch = -0.08; kon.oto = null; ikiliYon = 0; ikili.visible = true; DG.kam = null;
  DG.adim = 0; DG.t0 = performance.now(); DG.isikHedef = 0.08; kon.donuk = performance.now() + 1500;
  yaz('18 Kasım… Kapının arkasından fısıltılar geliyor. Kapıya doğru yürü.', 9000);
}
DG.ac = ac;
function kapiyiAc() {
  sarkiBaslat();
  DG.adim = 1; DG.kapiAciliyor = true; DG.isikHedef = 1; yazKapa(); kon.donuk = performance.now() + 2200;
  parilti(kon.x, 0.1, kon.z, 46, 0.45); DG.harfSol = 0;
  setTimeout(() => { try { gecisKutu.classList.add('acik'); } catch (e) {} }, 550);
  setTimeout(() => { const gk = DG.kisiler[1]; kon.x = DX; kon.z = KAPI_Z - 1.4; kon.vx = 0; kon.vz = 0; DG.kam = null; kon.yaw = Math.atan2(-(gk.x - kon.x), -(gk.z - kon.z)); kon.pitch = -0.06; ikiliYon = kon.yaw; DG.icerde = true; setTimeout(() => { DG.kapiKapan = true; }, 2200); ikili.visible = false; ikili.scale.set(1, 1, 1); DG.harfSol = null; DG.benAktif = true; DG.hiz = 1.6; DG.kamV = null; DG.ben.visible = true; DG.benBelir = 0; DG.bakEk = 0.42; DG.kamEk = 0.5; parilti(kon.x, 0.1, kon.z, 50, 0.4); }, 1050);
  setTimeout(() => { try { gecisKutu.classList.remove('acik'); } catch (e) {} konfetiPatlat(); DG.yaziT = performance.now(); DG.alkisBit = performance.now() + 11000; }, 1250);
  setTimeout(() => yaz('Pastayı tutan Gülüm\'e yürü.', 20000), 6000);
}
function gicirtiYap() { try { if (typeof gicirti === 'function') gicirti(1.0); } catch (e) {} }
function konfetiPatlat() { DG.konfeti.visible = true; DG.konf.forEach(k => { const a = rnd() * 6.283; k.x = DX + 0.3 + (rnd() - 0.5) * 3; k.y = 1.9 + rnd() * 0.6; k.z = DZ - 0.3 + (rnd() - 0.5) * 1.2; k.vx = Math.cos(a) * (0.4 + rnd()); k.vz = Math.sin(a) * (0.4 + rnd()) + 1.2; k.vy = 1.2 + rnd() * 2; }); DG.konfT = 0; }
function mumlariUfle() {
  DG.adim = 3; fis(); DG.benEgil = 0;
  DG.mumlar.forEach((m, i) => setTimeout(() => { m.alev.visible = false; m.isik.visible = false; dumanEkle(m); }, 200 + i * 220));
  setTimeout(() => { yaz('İyi ki doğdun! ♥', 4000); DG.alkisBit = performance.now() + 2600; DG.gokFaz = 1; }, 900);
  setTimeout(dilekAc, 1900);
}
function dumanEkle(m) { const v = new THREE.Vector3(m.x, 0.24, m.z); DG.pasta.localToWorld(v);
  for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xdddddd, transparent: true, opacity: 0.5, depthWrite: false })); s.position.copy(v); s.scale.set(0.03, 0.03, 1); DG.grup.add(s); DG.duman.push({ s, t: -i * 0.12, vx: (rnd() - 0.5) * 0.05 }); } }
function gulumHediyeyeGit() {
  const gk = DG.kisiler[1], S = DG.ortaSehpa;
  yaz('Gülüm pastayı sehpaya bırakıyor…', 8000);
  gk.yol = [{ x: S.x - 0.1, z: S.z + 0.62 }];
  gk.varinca = () => { gk.yonHedef = Math.PI; gk.egil = 0; };   // sehpaya dön, eğil
}
function gulumEgilmeBitti() {
  const gk = DG.kisiler[1]; gk.poz = 'dur'; gk.yonHedef = null;
  yaz('Gülüm bir şey getiriyor…', 14000);
  // sıranın arkasından dolaşıp vitrinin yanındaki kutuya
  gk.yol = [{ x: DX + 1.0, z: DZ - 1.5 }, { x: DX + 3.1, z: DZ - 1.35 }, { x: DG.kutu.position.x - 0.55, z: DG.kutu.position.z }];
  gk.varinca = () => {
    gk.yonHedef = Math.PI / 2; setTimeout(() => {   // kutuyu al
      DG.kutu.parent.remove(DG.kutu); DG.kutu.position.set(0, 0.33, 0.3); DG.kutu.rotation.set(0, Math.PI / 2, 0); gk.g.userData.ub.add(DG.kutu); gk.poz = 'tasi'; gk.yonHedef = null;
      const h = onune(1.25); gk.yol = [{ x: DX + 3.0, z: DZ + 1.0 }, h];
      gk.varinca = () => { gk.bak = true; DG.adim = 4; otoBakDG(gk.x, gk.z); yaz('Gülüm hediyeni uzatıyor. Ona yaklaş.', 20000); }; }, 600); };
}

function kramponHediyesi() {
  const kutuK = pumaKutu(); const kp = kramponYap(); kp.scale.setScalar(0.75); kp.position.y = 0.05; kp.rotation.y = 0;
  const gr = new THREE.Group(); kutuK.position.set(0, -0.2, 0); kutuK.add(kp); kp.position.set(0, 0.05, 0); gr.add(kutuK); kp.visible = false;
  const gk = DG.kisiler[1]; if (DG.kutu.parent) DG.kutu.parent.remove(DG.kutu); gk.poz = 'dur';
  hdAc('Gülüm\'den', gr, [['Kutuyu aç', function () { kp.visible = true; HD.acilis = 0; this.remove(); }], ['Tamam', () => { hdKapa(); kramponuSergile(); }]], 2.4);
  HD.kutu = kutuK; HD.kp = kp;
}
function kramponuSergile() {
  // kutu orta sehpanın yanında, krampon sehpanın üstünde
  const k = pumaKutu(); k.scale.setScalar(0.34); k.position.set(DG.ortaSehpa.x + 0.85, 0, DG.ortaSehpa.z + 0.1); k.rotation.y = 0.3; k.userData.kapak.position.set(0.1, 0.09, -0.8); DG.grup.add(k);
  const kp = kramponYap(); kp.scale.setScalar(0.3); kp.position.set(DG.ortaSehpa.x + 0.3, DG.ortaSehpa.y + 0.08, DG.ortaSehpa.z); kp.rotation.y = 0.4; DG.grup.add(kp); DG.sergiKp = kp;
  DG.adim = 20; DG.sarT = 0; DG.sarK = 0; DG.foto = true; setTimeout(gulumCagirir, 1200);
}
function gulumCagirir() {
  const gk = DG.kisiler[1], Y = DG.yKapiYer; gk.bak = true; gk.poz = 'gel'; yaz('"Canım, gel bir dakika…"', 6000); otoBakDG(gk.x, gk.z);
  setTimeout(() => { gk.poz = null; gk.bak = false;
    const sira = DZ - 0.3; gk.yol = (gk.z > sira - 0.4 ? [{ x: Math.max(gk.x, DX + 2.45), z: Math.max(gk.z, sira + 0.6) }, { x: DX + 2.45, z: Y.z + 0.6 }] : []).concat([{ x: Y.x, z: Y.z + 0.35 }, { x: Y.x, z: Y.z - 0.1 }]);
    gk.varinca = () => { DG.yKapiAcil = true; gk.yonHedef = Math.atan2(kon.x - gk.x, kon.z - gk.z); gk.poz = 'gel';
      setTimeout(() => { gk.poz = null; gk.yonHedef = null; gk.yol = [{ x: Y.x, z: Y.z - 1.0 }]; gk.varinca = () => { gk.g.visible = false; setTimeout(() => { if (Math.hypot(kon.x - Y.x, kon.z - Y.z) < 2.2) return; DG.yKapiAcil = false; }, 300); }; DG.adim = 21; yaz('Gülüm seni odasına çağırıyor. Kapıya yürü.', 30000); }, 1500); }; }, 1800);
}
function yatakGir() {
  DG.adim = 22; dugmeKapa(); yazKapa(); kon.donuk = performance.now() + 1400; try { gecisKutu.classList.add('acik'); } catch (e) {}
  setTimeout(() => { const gk = DG.kisiler[1];
    DG.aktif = false; DG.yatak = true; DG.grup.visible = false; DG.hemi.visible = false; DG.gun.visible = false;
    sahne.add(DG.ben); sahne.add(gk.g); gk.g.visible = true; gk.yol = null; gk.varinca = null; gk.poz = null; gk.yonHedef = null;
    DG.k2Eski = kapi2.acik; kapi2.acik = true;
    if (!DG.yIsik) { DG.yIsik = new THREE.PointLight(0xffd6a0, 0, 16, 1.3); DG.yIsik.position.set(11.6, 2.75, -20.2); sahne.add(DG.yIsik); DG.yHemi = new THREE.HemisphereLight(0xfff0dc, 0x5a4a40, 0); sahne.add(DG.yHemi); }
    DG.yIsik.visible = true; DG.yHemi.visible = true; DG.yAydin = 0;
    // odadaki tüm ışıkları kaydet: karanlıktan başlayıp sarılınca eski hâline dönecek
    DG.yLamba = []; sahne.traverse(o => { if (o.isLight && o !== DG.yIsik && o !== DG.yHemi && o.visible) DG.yLamba.push({ l: o, i: o.intensity }); });
    sahne.fog = new THREE.FogExp2(ZEMIN, 0.024); sahne.background = new THREE.Color(ZEMIN); kamera.far = 60; kamera.updateProjectionMatrix();
    gk.x = 10.7; gk.z = -20.5; kon.x = 9.3; kon.z = -19.1; kon.vx = kon.vz = 0; kon.yaw = Math.atan2(-(gk.x - kon.x), -(gk.z - kon.z)); kon.pitch = -0.06; ikiliYon = kon.yaw; kon.oto = null; DG.kamV = null; gk.bak = true;
    DG.kamKutu = { x0: HOL_SON + 0.35, x1: ODA2_X1 - 0.3, z0: ODA2_Z0 + 0.3, z1: ODA2_Z1 - 0.3, y1: ODA2_Y - 0.25 };
    DG.adim = 10; DG.sarT = 0; DG.sarK = 0; gk.sarBas = null; DG.foto = false;
    setTimeout(() => { try { gecisKutu.classList.remove('acik'); } catch (e) {} yaz('Gülüm\'e sarılmak için düğmeyi basılı tut. ♥', 30000); }, 250); }, 650);
}
function ozcekim() {   // sarılmadan sonra Gülüm telefonla ikinizi çeker
  DG.adim = 23; const gk = DG.kisiler[1]; gk.poz = 'telefon'; yaz('"Canım, dur bir fotoğraf çekelim!"', 5000);
  const tel = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.14, 0.012), La(0x1a1a1e)); tel.position.set(0, -0.32, 0.03); tel.rotation.x = Math.PI / 2; gk.g.userData.dirsek[1].add(tel);
  setTimeout(() => { flas.style.transition = 'none'; flas.style.opacity = '0.6'; requestAnimationFrame(() => requestAnimationFrame(() => { flas.style.transition = 'opacity .8s'; flas.style.opacity = '0'; }));
    const p = polaroidYap(), wp = new THREE.Vector3(); tel.getWorldPosition(wp); p.position.copy(wp); p.scale.setScalar(0.3); sahne.add(p); DG.yatakObje = (DG.yatakObje || []).concat([p]);
    DG.polUc = { m: p, t: 0, a: wp.clone(), b: new THREE.Vector3(11.55, 1.5, ODA2_Z0 + 0.04), ry: 0, oda2: true }; }, 1500);
  setTimeout(() => { gk.poz = null; tel.parent.remove(tel); DG.adim = 24; yaz('Herkes salonda bekliyor.', 20000); }, 3200);
}
function yatakCik() {
  DG.adim = 25; dugmeKapa(); yazKapa(); kon.donuk = performance.now() + 1400; try { gecisKutu.classList.add('acik'); } catch (e) {}
  setTimeout(() => { const gk = DG.kisiler[1], Y = DG.yKapiYer;
    DG.yatak = false; DG.aktif = true; if (DG.yIsik) { DG.yIsik.visible = false; DG.yHemi.visible = false; } (DG.yLamba || []).forEach(o => { o.l.intensity = o.i; }); DG.yLamba = null; DG.grup.visible = true; DG.hemi.visible = true; DG.gun.visible = true; DG.kamKutu = null;
    DG.grup.add(DG.ben); DG.grup.add(gk.g); kapi2.acik = DG.k2Eski;
    sahne.fog = new THREE.FogExp2(0x2a2420, 0.02); sahne.background = new THREE.Color(0x2a2420); kamera.far = 60; kamera.updateProjectionMatrix();
    kon.x = Y.x; kon.z = Y.z + 0.6; kon.vx = kon.vz = 0; kon.yaw = Math.PI; kon.pitch = -0.06; ikiliYon = kon.yaw; DG.kamV = null; DG.yKapiAcil = false;
    gk.x = Y.x - 0.7; gk.z = Y.z + 0.5; gk.bak = true; DG.sarK = 0; DG.gokFaz = 2;
    setTimeout(() => { try { gecisKutu.classList.remove('acik'); } catch (e) {} sarilmaBitti(); }, 250); }, 650);
}
function dilekAc() {
  dilekK.classList.add('acik'); kon.donuk = 1e15; dugmeKapa(); yazKapa();
  bul('dgDilekB').onclick = () => { const y = (bul('dgDilekY').value || '').trim(); DG.dilek = y; try { localStorage.setItem('dg_dilek', y); } catch (e) {}
    try { bul('dgDilekY').blur(); } catch (e) {} dilekK.classList.remove('acik'); kon.donuk = 0; fenerBirak(); };
}
function fenerBirak() {
  const p = new THREE.Vector3(); DG.pasta.getWorldPosition(p); p.y += 0.25;
  const f = new THREE.Group(); f.position.copy(p); DG.grup.add(f);
  const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.2, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0.92, side: THREE.DoubleSide, fog: false })); f.add(govde);
  const tepe = new THREE.Mesh(new THREE.CircleGeometry(0.1, 14), new THREE.MeshBasicMaterial({ color: 0xffd9a0, side: THREE.DoubleSide, transparent: true, fog: false })); tepe.rotation.x = -Math.PI / 2; tepe.position.y = 0.1; f.add(tepe);
  const alev = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffeeaa, fog: false })); alev.position.y = -0.07; f.add(alev);
  const isik = new THREE.PointLight(0xffb060, 0.9, 3, 2); f.add(isik);
  DG.fener = { f, t: 0, x0: p.x, z0: p.z, y0: p.y, govde, tepe, isik };
  yaz(DG.dilek ? 'Dileğin gökyüzüne yükseliyor… ✨' : 'Fener yükseliyor… ✨', 4500);
  setTimeout(() => gulumHediyeyeGit(), 4200);
}
function sonOdayaGec() {
  DG.adim = 9; dugmeKapa(); yazKapa(); kon.donuk = performance.now() + 1400; try { gecisKutu.classList.add('acik'); } catch (e) {}
  setTimeout(() => {
    try { yoKur(); } catch (e) {}
    DG.aktif = false; DG.yatak = false; DG.benAktif = false; DG.gecti = true; try { DG.grup.visible = false; DG.hemi.visible = false; DG.gun.visible = false; DG.ben.visible = false; } catch (e) {}
    ikili.visible = true; ikili.scale.set(1, 1, 1); try { zerPuan.visible = true; } catch (e) {} DG.bakEk = 0; DG.kamEk = 0; yonKutu.classList.remove('acik');
    try { yo.bekle = true; yo.aktif = true; yo.grup.visible = true; yo.hemi.visible = true; yo.isik.forEach(l => { l.visible = true; });
      sahne.fog = new THREE.FogExp2(0x1c1622, 0.004); sahne.background = new THREE.Color(0x1c1622); kamera.far = 300; kamera.updateProjectionMatrix();
      kon.x = HX; kon.z = HZ + 5.3; kon.vx = 0; kon.vz = 0; kon.yaw = 0; kon.pitch = -0.12; kon.oto = null; ikiliYon = 0;
      yo.giris = performance.now(); yo.ipucuBitis = yo.giris + 9000; } catch (e) {}
    try { gecisKutu.classList.remove('acik'); } catch (e) {}
    setTimeout(() => { try { const x = HX + 1.6, y = YO_YUK - 0.02, z = HZ - 1.2; yoYildizEkle(x, y, z); const yl = yo.yildiz[yo.yildiz.length - 1]; if (yl) { yl.c.scale.set(1.8, 3.0, 1.8); yl.c.material.color.set(0xffd27a); }
      if (DG.dilek) { const c = tuval(1024, 160), xx = c.getContext('2d'); xx.textAlign = 'center'; xx.textBaseline = 'middle'; xx.font = '64px "Great Vibes", cursive'; xx.shadowColor = 'rgba(255,210,120,.9)'; xx.shadowBlur = 16; xx.fillStyle = '#ffe2a8'; xx.fillText(DG.dilek, 512, 80);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false })); sp.scale.set(2.6, 0.41, 1); sp.position.set(x, y - 0.55, z); yo.grup.add(sp); }
      DG.sonMsj = DG.dilek ? 'Dileğin burada, tavanda yeni bir yıldız oldu. ✨' : 'Fenerin burada, tavanda yeni bir yıldız oldu. ✨'; DG.sonMsjBit = performance.now() + 7000; } catch (e) {} }, 9600); }, 650);
}
// 1 Aralık (buket odası) kapısının sorusu. TASLAK: Mehmetnur değiştirebilir.
const SORU_BK = { metin: "Gül buketini yaptığında ne gibi zorluklar yaşadın?", secenekler: ['Bacağımı yaktım', 'Uykusuz kaldım', "Zorluk yaşamadım, Mehmetnur'a feda olsun"], dogru: "Zorluk yaşamadım, Mehmetnur'a feda olsun",
  yanlis: { 'Bacağımı yaktım': 'Yaktın ama hiç dert etmedin, değil mi? 🙈', 'Uykusuz kaldım': 'Uykusuz da kaldın ama sen öyle demezsin 😄' },
  ipucu: 'İpucu: Sen hiç şikâyet etmedin. ♥', dogruMesaj: "Bildin! Mehmetnur'a feda olsun… Kapı açılıyor ♥" };
function buketeGec() {   // 18 Kasım → 1 Aralık (buket odası); buket bitince BK.bitti → sonOdayaGec
  DG.adim = 9; dugmeKapa(); yazKapa(); kon.donuk = performance.now() + 1400; try { gecisKutu.classList.add('acik'); soru5.classList.remove('acik'); } catch (e) {}
  setTimeout(() => {
    DG.aktif = false; DG.yatak = false; DG.benAktif = false; DG.gecti = true; DG.grup.visible = false; DG.hemi.visible = false; DG.gun.visible = false; DG.ben.visible = false;
    DG.bakEk = 0; DG.kamEk = 0; DG.sonMsj = null; yonKutu.classList.remove('acik');
    try { BK.ac(); } catch (e) { console.error(e); sonOdayaGec(); return; }
    try { gecisKutu.classList.remove('acik'); } catch (e) {} }, 650);
}
DG.sonOdayaGec = sonOdayaGec;
DG.kapadokyadan = function () {   // normal oyunda Kapadokya kapısından buraya (DOGUM_ACIK=true iken)
  if (DG.aktif || DG.gelis) return; DG.gelis = true; try { gecisKutu.classList.add('acik'); } catch (e) {}
  setTimeout(() => { try { kp.aktif = false; if (kp.grup) kp.grup.visible = false; if (kp.hemi) kp.hemi.visible = false; if (kp.gun) kp.gun.visible = false; if (kp.atv) { kp.atv = false; motorSesiDur(); } atvBtn.classList.remove('acik'); (kp.kask || []).forEach(k => { k.g.visible = false; }); ikili.position.y = 0; } catch (e) {}
    sarkiHazirla(); ac(); try { gecisKutu.classList.remove('acik'); } catch (e) {} }, 650);
};
function sarilmaBitti() {
  DG.adim = 11; const gk = DG.kisiler[1]; gk.bak = false; gk.yonHedef = null;
  gk.yol = [{ x: sinir(gk.x + (gk.x > DX ? 0.9 : -0.9), DX - OX + 0.8, DX + OX - 0.8), z: sinir(gk.z - 0.6, DZ - 1.6, KAPI_Z - 1.0) }]; gk.varinca = () => { gk.bak = true; };
  setTimeout(() => { DG.adim = 5; yaz('Arkadaşların da bir şey hazırlamış…', 10000); arkadaslarGelsin(); }, 1800);
}
function fotoCek() {
  DG.foto = true; const k3 = DG.kisiler[3], gk = DG.kisiler[1]; const mx = (kon.x + gk.x) / 2, mz = (kon.z + gk.z) / 2;
  k3.yonHedef = Math.atan2(mx - k3.x, mz - k3.z); k3.poz = 'telefon'; k3.bak = false;
  const tel = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.14, 0.012), La(0x1a1a1e)); tel.position.set(0, -0.32, 0.03); tel.rotation.x = Math.PI / 2; k3.g.userData.dirsek[1].add(tel);
  setTimeout(() => { flas.style.transition = 'none'; flas.style.opacity = '0.9'; requestAnimationFrame(() => requestAnimationFrame(() => { flas.style.transition = 'opacity .8s'; flas.style.opacity = '0'; }));
    const p = polaroidYap(), wp = new THREE.Vector3(); tel.getWorldPosition(wp); p.position.copy(wp); p.scale.setScalar(0.3); DG.grup.add(p);
    DG.polUc = { m: p, t: 0, a: wp.clone(), b: new THREE.Vector3(DX + OX - 0.035, 1.55, DZ + 2.9) }; }, 1100);
  setTimeout(() => { k3.poz = null; k3.yonHedef = null; k3.bak = true; tel.parent.remove(tel); }, 2600);
}
function arkadaslarGelsin() {
  const a1 = DG.kisiler[0];   // çantayı kahve ceketli arkadaş getirir, diğerleri yanında
  a1.yol = [{ x: DG.canta.position.x + 0.15, z: DG.canta.position.z + 0.5 }]; a1.varinca = () => {
    DG.canta.parent.remove(DG.canta); DG.canta.position.set(0.24, -0.52, 0.06); DG.canta.rotation.set(0, 0, 0); a1.g.userData.ub.add(DG.canta); a1.poz = 'canta';
    const h = onune(1.25, -0.3);
    a1.yol = [h]; a1.varinca = () => { a1.bak = true; a1.poz = 'tasi'; DG.canta.position.set(0, 0.3, 0.32); DG.adim = 6; otoBakDG(a1.x, a1.z); yaz('Arkadaşların hediyeni uzatıyor. Yaklaş.', 20000); }; };
  [DG.kisiler[2], DG.kisiler[3]].forEach((k, i) => { setTimeout(() => { const h = onune(1.75, 0.35 + i * 0.65); k.yol = [h]; k.varinca = () => { k.bak = true; }; }, 900 + i * 500); });
}

function sweatHediyesi() {
  const s = sweatYap(); s.scale.setScalar(0.95); const a1 = DG.kisiler[0]; if (DG.canta.parent) DG.canta.parent.remove(DG.canta); a1.poz = 'dur';
  hdAc('Arkadaşlarından', s, [['Tamam', () => { hdKapa(); sweatAs(); }]], 2.0);
}
function sweatAs() {
  const s = sweatYap(); s.scale.setScalar(0.72); s.position.set(DX + OX - 0.08, 1.55, DZ + 1.6); s.rotation.y = -Math.PI / 2; DG.grup.add(s);
  kutu(DG.grup, 0.04, 0.04, 0.08, Ph(0xc9a24e, 80), DX + OX - 0.04, 1.85, DZ + 1.6);
  DG.adim = 7; yaz('İyi ki varsınız. ♥', 6000);
  setTimeout(() => { DG.adim = 8; yaz((window.BK && BK.acik) ? 'Bir kapı daha var… 1 Aralık seni bekliyor. ♥' : 'Bir kapı daha var… Henüz yazılmamış sayfalar seni bekliyor.', 30000); }, 6500);
}

// ---------- her kare ----------
const kuaterY = new THREE.Vector3();
DG.guncelle = function (dt, simdi) {
  hdCiz(dt);
  sarkiGuncelle(dt, simdi);
  if (DG.sonMsj && simdi < DG.sonMsjBit) { if (yonKutu.textContent !== DG.sonMsj) yonKutu.textContent = DG.sonMsj; yonKutu.classList.add('acik'); } else if (DG.sonMsj) { DG.sonMsj = null; yonKutu.classList.remove('acik'); }
  if (!DG.aktif && !DG.yatak) return;
  { const t2 = simdi / 1000;
    if (DG.peri) { const P = DG.peri, cc = new THREE.Color(), k = DG.isik; for (let i = 0; i < P.n; i++) { const b = k * (0.6 + 0.4 * Math.sin(t2 * P.hiz[i] + P.faz[i])); P.im.setColorAt(i, cc.setRGB(0.25 + 0.75 * b, 0.2 + 0.62 * b, 0.12 + 0.33 * b)); } P.im.instanceColor.needsUpdate = true; }
    (DG.harfler || []).forEach(h => { h.m.rotation.z = 0.05 * Math.sin(t2 * 1.2 + h.f); h.m.position.y = h.y + 0.012 * Math.sin(t2 * 1.6 + h.f); h.m.material.color.setScalar(0.35 + 0.65 * DG.isik); });
    (DG.balonlar || []).forEach(b => { const ox = 0.03 * Math.sin(t2 * 0.9 + b.f), oy = 0.025 * Math.sin(t2 * 1.3 + b.f); b.b.position.set(b.x + ox, b.y + oy, b.z); const a = b.ip.geometry.attributes.position; a.setXYZ(0, b.x + ox, b.y + oy - 0.17, b.z); a.needsUpdate = true; });
    if (DG.gok && DG.gok.material.map !== DG.gokD[DG.gokFaz]) { DG.gok.material.map = DG.gokD[DG.gokFaz]; DG.gok.material.needsUpdate = true; }
    if (DG.fener) { const F = DG.fener; F.t += dt; F.f.position.set(F.x0 + 0.12 * Math.sin(F.t * 1.3), F.y0 + F.t * 0.32, F.z0 + 0.1 * Math.cos(F.t * 1.1)); F.isik.intensity = 0.8 + 0.2 * Math.sin(t2 * 9);
      const tavan = YUK - 0.15, kalan = tavan - F.f.position.y; if (kalan < 0.5) { const o = Math.max(0, kalan / 0.5); F.govde.material.opacity = 0.92 * o; F.tepe.material.opacity = o; F.tepe.material.transparent = true; F.isik.intensity *= o; F.f.scale.setScalar(0.6 + 0.4 * o); }
      if (kalan <= 0) { DG.grup.remove(F.f); DG.fener = null; parilti(F.f.position.x, YUK - 0.3, F.f.position.z, 18, 0.2); } }
    // konuşma balonları: yaklaşınca
    DG.kisiler.forEach(k => { if (!k.kb) return; const yak = (DG.adim === 2 || DG.adim === 99) && !hd.classList.contains('acik') && !(k.yol && k.yol.length) && !(DG.sarK > 0) && Math.hypot(kon.x - k.x, kon.z - k.z) < 1.9; const h = yak ? 1 : 0; k.kb.material.opacity += (h - k.kb.material.opacity) * Math.min(1, dt * 5); k.kb.visible = k.kb.material.opacity > 0.02; }); }
  const t = simdi / 1000;
  if (DG.msj && simdi < DG.msjBit && !hd.classList.contains('acik')) { if (yonKutu.textContent !== DG.msj) yonKutu.textContent = DG.msj; yonKutu.classList.add('acik'); }
  else if (DG.msj && simdi >= DG.msjBit) yazKapa();
  { let hedef = null; const gk0 = DG.kisiler[1];
    if (DG.adim === 0) hedef = { x: DX, z: KAPI_Z + 0.9 }; else if (DG.adim === 21) hedef = { x: DG.yKapiYer.x, z: DG.yKapiYer.z - 0.55 }; else if (DG.adim === 8) hedef = { x: DG.cKapiYer.x + 0.1, z: DG.cKapiYer.z }; else if ((DG.adim === 2 || DG.adim === 4) && !(gk0.yol && gk0.yol.length)) hedef = gk0; else if (DG.adim === 6) hedef = DG.kisiler[0];
    DG.halka.visible = !!hedef; if (hedef) { DG.halka.position.x = hedef.x; DG.halka.position.z = hedef.z + (DG.adim === 0 ? 0 : 0.55); const p = 0.5 + 0.5 * Math.sin(t * 4); DG.halka.material.opacity = 0.25 + 0.5 * p; DG.halka.scale.setScalar(0.9 + 0.2 * p); } }
  // ışık
  DG.isik += (DG.isikHedef - DG.isik) * Math.min(1, dt * 1.6);
  (DG.fotolar || []).forEach(f => { const uz = Math.hypot(kon.x - f.dx, kon.z - f.dz), net = yumusak(5.0, 1.8, uz), p = (0.3 + 0.7 * DG.isik) * (0.75 + 0.25 * net);
    f.mat.color.setScalar(p); f.bmat.color.setScalar(p); f.bmat.opacity = 1 - net; });
  DG.avizeIsik.intensity = 1.1 * DG.isik; DG.hemi.intensity = 0.15 + 0.55 * DG.isik; DG.gun.intensity = 0.45 * DG.isik;
  (DG.laleler || []).forEach(l => l.material.emissive.setRGB(0.55 * DG.isik, 0.45 * DG.isik, 0.25 * DG.isik));
  if (DG.cKapi) { const ac = DG.adim >= 8 ? 1 : 0; DG.cLevha.material.opacity += ((0.25 + 0.75 * ac) - DG.cLevha.material.opacity) * Math.min(1, dt * 1.5); DG.cParla.intensity = ac * (0.9 + 0.3 * Math.sin(t * 2.4));
    DG.cKapiAci += ((DG.cKapiAcil ? 1.5 : 0) - DG.cKapiAci) * Math.min(1, dt * 3); DG.cKapi.rotation.y = -Math.PI / 2 - DG.cKapiAci; }
  if (DG.yKapi) { DG.yKapiAci += ((DG.yKapiAcil ? 1.5 : 0) - DG.yKapiAci) * Math.min(1, dt * 3); DG.yKapi.rotation.y = -DG.yKapiAci; }
  // kapı
  if (DG.kapiKapan) { DG.kapiAci = Math.max(0, DG.kapiAci - dt * 1.3); DG.kapi.rotation.y = DG.kapiAci; if (DG.kapiAci <= 0 && !DG.kapiKapandi) { DG.kapiKapandi = true; } }
  else if (DG.kapiAciliyor) { DG.kapiAci = Math.min(1.75, DG.kapiAci + dt * 1.6); DG.kapi.rotation.y = DG.kapiAci; }
  if (DG.kapiAlti) { const v = DG.adim < 1 ? 0.65 + 0.25 * Math.sin(t * 11) + 0.1 * Math.sin(t * 27) : Math.max(0, DG.kapiAlti.material.opacity - dt); DG.kapiAlti.material.opacity = v; DG.kapiAltiYer.material.opacity = v * 0.9;
    if (DG.kapiBalon.visible) { const bx = DX + KAP - 0.15 + 0.03 * Math.sin(t * 1.1), by = 1.75 + 0.03 * Math.sin(t * 1.7); DG.kapiBalon.position.set(bx, by, KAPI_Z + 0.35); const a = DG.kapiBalonIp.geometry.attributes.position; a.setXYZ(0, bx, by - 0.18, KAPI_Z + 0.35); a.needsUpdate = true; if (DG.adim >= 1) { DG.kapiBalon.visible = false; DG.kapiBalonIp.visible = false; } } }
  // yazı
  if (DG.yaziT) { const s = (simdi - DG.yaziT) / 1000; DG.yazi.material.opacity = s < 1 ? s : (s < 7 ? 1 : Math.max(0, 1 - (s - 7))); }
  // mum alevi
  DG.mumlar && DG.mumlar.forEach((m, i) => { if (m.alev.visible) { const n = 0.85 + 0.15 * Math.sin(t * 13 + i * 2); m.alev.scale.set(n, 1.8 * n, n); m.isik.intensity = 0.35 * n; } });
  // duman
  DG.duman = DG.duman.filter(d => { d.t += dt; if (d.t < 0) return true; d.s.position.y += dt * 0.25; d.s.position.x += d.vx * dt; const k = d.t / 2.2; d.s.scale.setScalar(0.03 + k * 0.12); d.s.material.opacity = 0.45 * (1 - k); if (k >= 1) { DG.grup.remove(d.s); return false; } return true; });
  // konfeti
  if (DG.konfeti.visible) { DG.konfT += dt; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
    DG.konf.forEach((k, i) => { k.vy -= dt * 2.2; k.vx *= 1 - dt * 1.2; k.vz *= 1 - dt * 1.2; if (k.vy < -0.6) k.vy = -0.6; k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; if (k.y < 0.01) { k.y = 0.01; k.vx = k.vz = 0; } k.r += dt * k.w * (k.y > 0.02 ? 1 : 0);
      p.set(k.x, k.y, k.z); e.set(k.r, k.r * 0.7, k.r * 0.3); q.setFromEuler(e); m4.compose(p, q, sc); DG.konfeti.setMatrixAt(i, m4); });
    DG.konfeti.instanceMatrix.needsUpdate = true; }
  // harfler kapıda küçülüp kaybolur
  if (DG.harfSol != null) { DG.harfSol += dt; const s = Math.max(0.01, 1 - DG.harfSol / 0.5); ikili.scale.set(s, s, s); }
  // parıltı ve kalpler
  DG.parca = DG.parca.filter(p => { p.t += dt; const k = p.t / p.om; p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt; p.vx *= 1 - dt; p.vz *= 1 - dt; p.s.material.opacity = k < 0.2 ? k * 5 : Math.max(0, 1 - (k - 0.2) / 0.8); if (k >= 1) { DG.grup.remove(p.s); return false; } return true; });
  // sarılma
  if (DG.adim === 10 || (DG.sarK || 0) > 0) { const gk = DG.kisiler[1];
    if (DG.adim === 10 && DG.saril && !gk.sarBas) { gk.sarBas = { x: gk.x, z: gk.z }; const cxk = kamera.position.x - kon.x, czk = kamera.position.z - kon.z, dx = gk.x - kon.x, dz = gk.z - kon.z; DG.sarYan = (cxk * dz - czk * dx) >= 0 ? 1 : -1; }
    const hedefK = (DG.adim === 10 && DG.saril) ? 1 : 0; DG.sarK = sinir((DG.sarK || 0) + (hedefK ? dt / 0.9 : -dt / 0.7), 0, 1);
    if (gk.sarBas) { const d0x = gk.sarBas.x - kon.x, d0z = gk.sarBas.z - kon.z, d0 = Math.hypot(d0x, d0z) || 1, e = DG.sarK * DG.sarK * (3 - 2 * DG.sarK), hd = d0 + (0.34 - d0) * e;
      gk.x = kon.x + d0x / d0 * hd; gk.z = kon.z + d0z / d0 * hd; gk.poz = DG.sarK > 0.08 ? 'sarilG' : null; gk.g.userData.bas.rotation.z = -0.18 * e; DG.ben.userData.bas.rotation.z = 0.18 * e; }
    if (DG.sarK > 0) { kon.donuk = performance.now() + 150; DG.isikHedef = 1 - 0.3 * DG.sarK; }
    if (DG.saril && DG.adim === 10) { DG.sarT += dt; DG.kalpT = (DG.kalpT || 0) - dt; if (DG.kalpT <= 0) { DG.kalpT = 0.45; kalpCikar((kon.x + gk.x) / 2, 1.95, (kon.z + gk.z) / 2); } }
    if (DG.adim === 10 && !DG.saril && DG.sarK <= 0 && DG.sarT >= 3.2) { gk.sarBas = null; gk.poz = null; DG.isikHedef = 1; if (DG.yatak) ozcekim(); else sarilmaBitti(); }
    if (DG.sarK <= 0 && gk.sarBas && !DG.saril) { gk.x = gk.sarBas.x; gk.z = gk.sarBas.z; } }
  // polaroid duvara uçar
  if (DG.polUc) { const u = DG.polUc; u.t = Math.min(1, u.t + dt / 1.5); const e = u.t * u.t * (3 - 2 * u.t);
    u.m.position.lerpVectors(u.a, u.b, e); u.m.position.y += Math.sin(e * Math.PI) * 0.5; u.m.scale.setScalar(0.3 + 0.7 * e); const ry = u.ry != null ? u.ry : -Math.PI / 2; u.m.rotation.set(0, ry * e + (1 - e) * 2 * Math.PI, (1 - e) * 0.6);
    if (u.t >= 1 && u.oda2) { u.m.rotation.set(0, 0, -0.04); DG.polUc = null; }
    else if (u.t >= 1) { u.m.rotation.set(0, -Math.PI / 2, 0.04); DG.fotolar.push({ dosya: 'dogum-5.jpg', mat: { color: { setScalar() {} } }, bmat: { color: { setScalar() {} }, opacity: 0 }, dx: u.b.x, dz: u.b.z, x: u.b.x - 1.1, z: u.b.z }); DG.polUc = null; } }
  try { zerPuan.visible = !(DG.benAktif && (DG.aktif || DG.yatak)); } catch (e) {}   // harflerin kalp izi kuklada çıkmasın
  if (DG.yatak && DG.yIsik) { const sk = DG.sarK || 0, e = sk * sk * (3 - 2 * sk), hedef = Math.max(e, DG.sarT >= 3.2 ? 1 : 0); DG.yAydin += (hedef - DG.yAydin) * Math.min(1, dt * (hedef > DG.yAydin ? 0.9 : 1.5));
    const f = 0.06 + 0.94 * DG.yAydin; (DG.yLamba || []).forEach(o => { o.l.intensity = o.i * f; });
    DG.yIsik.intensity = 0.05 + 1.2 * DG.yAydin; DG.yHemi.intensity = 0.6 * DG.yAydin; if (sahne.fog && sahne.fog.density !== undefined) sahne.fog.density = 0.05 - 0.043 * DG.yAydin; }
  // ben (kukla)
  if (DG.benAktif && !(DG.sarK > 0) && Math.hypot(kon.vx, kon.vz) > 0.35 && performance.now() - (typeof sonBakZaman !== 'undefined' ? sonBakZaman : 0) > 1000 && !kon.oto) {
    let f = ikiliYon - kon.yaw; f = Math.atan2(Math.sin(f), Math.cos(f)); if (Math.abs(f) < 2.4) kon.yaw += f * Math.min(1, dt * 1.4); }
  if (DG.benAktif) { const b = DG.ben, u = b.userData, hiz = Math.hypot(kon.vx, kon.vz); b.position.set(kon.x, 0, kon.z);
    if (DG.benBelir != null) { DG.benBelir = Math.min(1, DG.benBelir + dt / 0.7); const e = DG.benBelir; b.scale.setScalar(0.95 * (0.2 + 0.8 * e * e * (3 - 2 * e))); if (e >= 1) DG.benBelir = null; }
    let yon = ikiliYon + Math.PI; if ((DG.sarK || 0) > 0) { const gk = DG.kisiler[1]; const hy = Math.atan2(gk.x - kon.x, gk.z - kon.z); let f = hy - yon; f = Math.atan2(Math.sin(f), Math.cos(f)); yon += f * Math.min(1, DG.sarK * 1.4) + 0.05 * Math.sin(t * 1.6) * DG.sarK; }
    b.rotation.y = yon;
    DG.benYur += dt * Math.min(hiz, 2.6) * 3.4; const ad = Math.sin(DG.benYur) * 0.5 * Math.min(1, hiz / 1.6); u.bacak[0].rotation.x = ad; u.bacak[1].rotation.x = -ad;
    const sk = DG.sarK || 0, hz = Math.min(1, dt * 7);
    [0, 1].forEach(j => { const sgn = j ? -1 : 1, P = sk > 0.05 ? POZ.sarilB[j] : [-ad * 0.7 * (j ? -1 : 1), 0.06, -0.15 - Math.abs(ad) * 0.3];
      u.kol[j].rotation.x += (P[0] - u.kol[j].rotation.x) * hz; u.kol[j].rotation.z += (sgn * P[1] - u.kol[j].rotation.z) * hz; u.dirsek[j].rotation.x += (P[2] - u.dirsek[j].rotation.x) * hz; });
    if (DG.benEgil != null) { DG.benEgil += dt; u.ub.rotation.x = 0.32 * Math.sin(Math.min(1, DG.benEgil / 1.4) * Math.PI); if (DG.benEgil > 1.4) { DG.benEgil = null; u.ub.rotation.x = 0; } }
    b.position.y = Math.abs(Math.sin(DG.benYur)) * 0.025 * Math.min(1, hiz / 1.6); }
  // kişiler: yürüme (çarpmadan), duruş, eğilme, bakma
  const esya = ENG_ESYA();
  DG.kisiler.forEach((k, i) => { const u = k.g.userData; if (k.yolVerT > 0) k.yolVerT -= dt;
    if (k.yol && k.yol.length) { const h = k.yol[0], dx = h.x - k.x, dz = h.z - k.z, d = Math.hypot(dx, dz); k.wt = (k.wt || 0) + dt;
      if (d < 0.12 || k.wt > 9) { k.yol.shift(); k.wt = 0; if (!k.yol.length && k.varinca) { const f = k.varinca; k.varinca = null; f(); } }
      else { const v = Math.min(d, dt * 1.1); k.x += dx / d * v; k.z += dz / d * v;
        // takılma kurtarması: 1 sn'de 15 cm'den az ilerlerse kısa süre engelleri yok sayar
        k.ilT = (k.ilT || 0) + dt; if (k.ilX == null) { k.ilX = k.x; k.ilZ = k.z; }
        if (k.ilT > 1) { if (Math.hypot(k.x - k.ilX, k.z - k.ilZ) < 0.15) k.hayalet = 1.4; k.ilT = 0; k.ilX = k.x; k.ilZ = k.z; }
        if (k.hayalet > 0) k.hayalet -= dt;
        // önünde duran kişi yana çekilip yol verir
        DG.kisiler.forEach(o => { if (o === k || !o.g.visible || (o.yol && o.yol.length) || o.sarBas || (o.yolVerT || 0) > 0) return;
          const ox = o.x - k.x, oz = o.z - k.z, od = Math.hypot(ox, oz); if (od > 0.95 || od < 1e-3) return;
          if ((ox * dx + oz * dz) / (od * d) < 0.35) return;
          const px = -dz / d, pz = dx / d, yan = (ox * px + oz * pz) >= 0 ? 1 : -1;
          o.yol = [{ x: sinir(o.x + px * yan * 0.8, DX - OX + 0.5, DX + OX - 0.5), z: sinir(o.z + pz * yan * 0.8, DZ - OZ + 0.6, KAPI_Z - 0.6) }]; o.varincaEski = o.varinca; o.varinca = null; o.yolVerT = 3; });
        const liste = esya.concat(DG.kisiler.filter(o => o !== k && o.g.visible).map(o => ({ x: o.x, z: o.z, r: 0.34 })), [{ x: kon.x, z: kon.z, r: 0.4 }]);
        if (d > 0.5 && !(k.hayalet > 0)) engelleriItele(k, 0.25, false, liste);
        const hy = Math.atan2(dx, dz); let f = hy - k.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); k.yon += f * Math.min(1, dt * 8); k.yur += dt * 7; } }
    else { k.yur = 0; const hedefYon = k.yonHedef != null ? k.yonHedef : ((DG.adim >= 1 || k.bak) ? Math.atan2(kon.x - k.x, kon.z - k.z) : 0); let f = hedefYon - k.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); k.yon += f * Math.min(1, dt * 3); }
    const yuruyor = k.yol && k.yol.length, ad = Math.sin(k.yur) * 0.45 * (yuruyor ? 1 : 0); u.bacak[0].rotation.x = ad; u.bacak[1].rotation.x = -ad;
    // kol duruşu (yumuşak geçiş)
    const ph = pozHedef(k, simdi, i), hz = Math.min(1, dt * 7);
    [0, 1].forEach(j => { const sgn = j ? -1 : 1, P = ph[j]; u.kol[j].rotation.x += (P[0] - u.kol[j].rotation.x) * hz; u.kol[j].rotation.z += (sgn * P[1] - u.kol[j].rotation.z) * hz; u.dirsek[j].rotation.x += (P[2] - u.dirsek[j].rotation.x) * hz;
      if (yuruyor && (!k.poz || k.poz === 'dur')) u.kol[j].rotation.x = -ad * 0.6 * (j ? -1 : 1); });
    // eğilme: pastayı sehpaya bırakma
    if (k.egil != null) { k.egil += dt; const e = k.egil;
      u.ub.rotation.x = 0.75 * (e < 0.9 ? Math.sin(e / 0.9 * Math.PI / 2) : (e < 1.5 ? 1 : Math.max(0, 1 - (e - 1.5) / 0.8)));
      if (e > 0.9 && DG.pasta.parent === u.ub) { const wp = new THREE.Vector3(); DG.pasta.getWorldPosition(wp); u.ub.remove(DG.pasta); DG.pasta.position.copy(wp); DG.pasta.rotation.set(0, k.yon, 0); DG.grup.add(DG.pasta); DG.pastaKay = 0; k.poz = 'dur'; }
      if (e > 2.4) { u.ub.rotation.x = 0; k.egil = null; gulumEgilmeBitti(); } }
    u.bas.position.y = 0.74 + 0.01 * Math.sin(t * 2 + i);
    k.g.position.set(k.x, Math.abs(Math.sin(k.yur)) * 0.02, k.z); k.g.rotation.y = k.yon; });
  if (DG.pastaKay != null) { DG.pastaKay = Math.min(1, DG.pastaKay + dt / 0.45); const S = DG.ortaSehpa, e = DG.pastaKay;
    DG.pasta.position.x += (S.x - DG.pasta.position.x) * e; DG.pasta.position.z += (S.z - DG.pasta.position.z) * e; DG.pasta.position.y += (S.y + 0.013 - DG.pasta.position.y) * e; if (e >= 1) DG.pastaKay = null; }
  // düğmeler ve ipuçları
  const gk = DG.kisiler[1], dk = Math.hypot(kon.x - DX, kon.z - KAPI_Z), dG = Math.hypot(kon.x - gk.x, kon.z - gk.z);
  if (hd.classList.contains('acik')) return;
  let adimDug = null;
  if (DG.adim === 0) { const yakin = dk < 2.2; if (!DG.soruCoz) soruK.classList.toggle('acik', yakin); else if (yakin && !soruK.classList.contains('acik') && dk < 1.9) adimDug = ['Kapıyı aç', kapiyiAc]; }
  else if (soruK.classList.contains('acik')) soruK.classList.remove('acik');
  else if (DG.adim === 1) { if (DG.kapiAci > 1.2) DG.adim = 2; }
  else if (DG.adim === 2) { if (dG < 1.9) adimDug = ['Mumları üfle', mumlariUfle]; }
  else if (DG.adim === 4) { if (dG < 2.2) adimDug = ['Hediyeni al', kramponHediyesi]; }
  else if (DG.adim === 8) { const u = Math.hypot(kon.x - DG.cKapiYer.x, kon.z - DG.cKapiYer.z), bk = !!(window.BK && BK.acik && BK.ac);
    if (bk && !DG.bkSoruCozuldu) {   // buket odasının kapısı: önce soru
      if (u < 2.2) { if (!DG.bkSoruKuruldu) { DG.bkSoruKuruldu = true; try { soruKur(SORU_BK, () => { DG.bkSoruCozuldu = true; setTimeout(() => { DG.cKapiAcil = true; }, 600); setTimeout(() => soru5.classList.remove('acik'), 2600); }); } catch (e) { DG.bkSoruCozuldu = true; } }
        try { soru5.classList.add('acik'); } catch (e) {} }
      else if (u > 2.8) { try { soru5.classList.remove('acik'); } catch (e) {} } }
    else { if (u < 2.0) DG.cKapiAcil = true; if (u < 1.2 && DG.cKapiAci > 1.0) { if (bk) buketeGec(); else sonOdayaGec(); } } }
  else if (DG.adim === 21) { const u = Math.hypot(kon.x - DG.yKapiYer.x, kon.z - DG.yKapiYer.z), gkGitti = !DG.kisiler[1].g.visible;
    if (gkGitti && u < 2.0 && !DG.yKapiAcil) { DG.yKapiAcil = true; }
    if (gkGitti && u < 1.3 && DG.yKapiAci > 1.0) yatakGir(); }
  else if (DG.adim === 24) { const pu = Math.hypot(kon.x - 11.55, kon.z - (ODA2_Z0 + 0.1)); if (pu < 2.9 && DG.polaroidURL && !fotoBak.classList.contains('acik')) adimDug = ['Fotoğrafa bak', () => fotoAc(DG.polaroidURL)]; else if (!fotoBak.classList.contains('acik')) adimDug = ['Salona dön', yatakCik]; }
  else if (DG.adim === 10) { if (dG < 2.6 || DG.saril) adimDug = [DG.saril ? 'Sarılıyorsunuz… ♥' : (DG.sarT >= 3.2 ? 'Sarıl ♥ (bırakınca devam)' : 'Sarılmak için basılı tut ♥'), null]; }
  else if (DG.adim === 6) { const a1 = DG.kisiler[0]; if (Math.hypot(kon.x - a1.x, kon.z - a1.z) < 2.3) adimDug = ['Hediyeni al', sweatHediyesi]; }
  if (adimDug) { if (btn.textContent !== adimDug[0]) btn.textContent = adimDug[0]; btnIs = adimDug[1]; btn.classList.add('acik'); }
  else { let en = null, eu = 1.5; if (DG.adim >= 2 && !fotoBak.classList.contains('acik')) (DG.fotolar || []).forEach(f => { const u = Math.hypot(kon.x - f.x, kon.z - f.z); if (u < eu) { eu = u; en = f; } });
    if (en) dugme('Fotoğrafa bak', () => fotoAc(en.dosya)); else dugmeKapa(); }
};
// ---------- sınırlar ve kamera ----------
const ENG = () => { const e = ENG_ESYA(); DG.kisiler.forEach(k => { if (k === DG.kisiler[1] && (DG.sarK || 0) > 0.01) return; e.push({ x: k.x, z: k.z, r: 0.26 }); }); return e; };
const ENG_ESYA = () => [{ x: DX + 0.3, z: DZ - OZ + 0.5, r: 1.0 }, { x: DX + 1.2, z: DZ - OZ + 0.5, r: 0.5 }, { x: DX - 0.6, z: DZ - OZ + 0.5, r: 0.5 }, { x: DG.masa.x - 0.5, z: DG.masa.z, r: 0.62 }, { x: DG.masa.x + 0.5, z: DG.masa.z, r: 0.62 },
  { x: DX + OX - 0.3, z: DZ - 1.2, r: 0.65 }, { x: DG.ortaSehpa.x - 0.3, z: DG.ortaSehpa.z, r: 0.38 }, { x: DG.ortaSehpa.x + 0.3, z: DG.ortaSehpa.z, r: 0.38 }, { x: DX - 1.35, z: DZ - OZ + 0.6, r: 0.35 }];
DG.sinir = function () {
  const koridor = kon.z > KAPI_Z - 0.15;
  if (koridor) { kon.x = sinir(kon.x, DX - KG + 0.45, DX + KG - 0.45); kon.z = Math.min(kon.z, KAPI_Z + KOR - 0.35); if (DG.adim < 2) kon.z = Math.max(kon.z, KAPI_Z + 0.45); if (kon.z < KAPI_Z + 0.6) kon.x = sinir(kon.x, DX - KAP + 0.35, DX + KAP - 0.35); }
  else { kon.x = sinir(kon.x, DX - OX + 0.4, DX + OX - 0.4); kon.z = sinir(kon.z, DZ - OZ + 0.4, KAPI_Z - 0.3); }
  if (!koridor && kon.z > KAPI_Z - 0.35 && Math.abs(kon.x - DX) > KAP - 0.3) kon.z = KAPI_Z - 0.35;
  engelleriItele(kon, 0.24, false, ENG());
};
DG.kamSinir = function (cx, cy, cz) {
  const odada = kon.z < KAPI_Z - 0.15;
  if (!odada) { cx = sinir(cx, DX - KG + 0.15, DX + KG - 0.15); cz = sinir(cz, KAPI_Z + 0.3, KAPI_Z + KOR - 0.1); }
  else if (cz > KAPI_Z - 0.1) { cx = sinir(cx, DX - KAP + 0.25, DX + KAP - 0.25); cz = Math.min(cz, KAPI_Z + KOR - 0.1); }
  else { cx = sinir(cx, DX - OX + 0.2, DX + OX - 0.2); cz = sinir(cz, DZ - OZ + 0.2, KAPI_Z - 0.12); }
  cy = sinir(cy + (DG.kamEk || 0), 0.3, YUK - 0.2);
  if (!DG.kam) DG.kam = new THREE.Vector3(cx, cy, cz); else { DG.kam.x += (cx - DG.kam.x) * 0.3; DG.kam.y += (cy - DG.kam.y) * 0.3; DG.kam.z += (cz - DG.kam.z) * 0.3; }
  return [DG.kam.x, DG.kam.y, DG.kam.z];
};
DG.kamOzel = function (kam) {
  // odada: omuz üstü kamera (yüksek, hafif sağda, öne bakar); kukla görüşü kapatmaz
  if (DG.benAktif) { const sy = Math.sin(kon.yaw), cy = Math.cos(kon.yaw), fx = -sy, fz = -cy, rx = cy, rz = -sy;
    let hx = kon.x - fx * 2.3 + rx * 0.38, hz = kon.z - fz * 2.3 + rz * 0.38;
    const KK = DG.kamKutu || { x0: DX - OX + 0.25, x1: DX + OX - 0.25, z0: DZ - OZ + 0.25, z1: KAPI_Z - 0.15, y1: YUK - 0.25 };
    hx = sinir(hx, KK.x0, KK.x1); hz = sinir(hz, KK.z0, KK.z1);
    const hy = sinir(1.95 - kon.pitch * 1.2, 1.4, KK.y1);
    if (!DG.kamV) DG.kamV = new THREE.Vector3(hx, hy, hz); else { DG.kamV.x += (hx - DG.kamV.x) * 0.16; DG.kamV.y += (hy - DG.kamV.y) * 0.16; DG.kamV.z += (hz - DG.kamV.z) * 0.16; }
    kam.position.copy(DG.kamV); kam.lookAt(kon.x + fx * 1.9, 1.05 + kon.pitch * 2.2, kon.z + fz * 1.9); }
  const k = DG.sarK || 0; if (k < 0.005) return; const gk = DG.kisiler[1], e = k * k * (3 - 2 * k);
  const mx = (kon.x + gk.x) / 2, mz = (kon.z + gk.z) / 2, dx = gk.x - kon.x, dz = gk.z - kon.z, d = Math.hypot(dx, dz) || 1, sx = dz / d * DG.sarYan, sz = -dx / d * DG.sarYan;
  const KK = DG.kamKutu || { x0: DX - OX + 0.3, x1: DX + OX - 0.3, z0: DZ - OZ + 0.3, z1: KAPI_Z - 0.2 };
  const hx = sinir(mx + sx * 2.1, KK.x0, KK.x1), hz = sinir(mz + sz * 2.1, KK.z0, KK.z1);
  kam.position.set(kam.position.x + (hx - kam.position.x) * e, kam.position.y + (1.5 - kam.position.y) * e, kam.position.z + (hz - kam.position.z) * e);
  const lx = kon.x + (mx - kon.x) * e, ly = 1.25 + 0.1 * e, lz = kon.z + (mz - kon.z) * e; kam.lookAt(lx, ly, lz);
};
function onune(m, yan) {   // oyuncunun önünde, oda içinde bir nokta
  const fx = -Math.sin(kon.yaw), fz = -Math.cos(kon.yaw), sx = Math.cos(kon.yaw), sz = -Math.sin(kon.yaw);
  return { x: sinir(kon.x + fx * m + sx * (yan || 0), DX - OX + 0.6, DX + OX - 0.6), z: sinir(kon.z + fz * m + sz * (yan || 0), DZ - OZ + 0.9, KAPI_Z - 0.7) };
}
function fotoAc(dosya) { const k = fotoBak.querySelector('.fg'); k.innerHTML = ''; const im = new Image(); im.src = /^data:/.test(dosya) ? dosya : 'foto/' + dosya; im.alt = ''; k.appendChild(im); fotoBak.classList.add('acik'); try { fotoAcildi = performance.now(); } catch (e) {} }
function otoBakDG(x, z) { try { otoBak(x, z); } catch (e) {} }

// ---------- arka plan şarkısı: Rafat Hasanlı - Eriyorum ----------
function sarkiHazirla() {   // dokunuşun içinde başlatılmalı (telefonlar sesi ancak böyle açar)
  if (DG.muzik) return; try { const m = new Audio('muzik/eriyorum.mp3'); m.loop = true; m.volume = 0; const p = m.play(); if (p && p.catch) p.catch(() => {}); DG.muzik = m; } catch (e) {} }
function sarkiBaslat() {   // "Kapıyı aç" dokunuşunun içinde: telefon sesi burada kesin açar
  try { if (!DG.muzik) { DG.muzik = new Audio('muzik/eriyorum.mp3'); DG.muzik.loop = true; }
    const m = DG.muzik; DG.sarkiBasladi = true; m.currentTime = 0; m.volume = 0.25; const p = m.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
function sarkiDevam() { const m = DG.muzik; if (!m || !DG.sarkiBasladi || document.hidden || !(DG.aktif || DG.yatak) || !m.paused) return; try { const p = m.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
['pointerdown', 'touchend', 'click'].forEach(t => document.addEventListener(t, sarkiDevam, true));   // durmuşsa ilk dokunuşta yeniden başlar
document.addEventListener('visibilitychange', () => { const m = DG.muzik; if (!m) return; if (document.hidden) m.pause(); else sarkiDevam(); });
function sarkiGuncelle(dt, simdi) {
  const m = DG.muzik; if (!m) return;
  let h = 0;
  if (DG.aktif && DG.icerde) { if (!DG.sarkiBasladi) { DG.sarkiBasladi = true; try { m.currentTime = 0; const p = m.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} } h = hd.classList.contains('acik') ? 0.3 : 0.55; }
  const v = m.volume, hiz = h > v ? 0.25 : 0.9; m.volume = sinir(v + (h - v) * Math.min(1, dt * hiz * 2), 0, 1);
}

// ---------- yükleme ve başlatma ----------
const yk = new THREE.TextureLoader();
const doku = (u, ad) => { kpDoku[ad] = yk.load(u); kpDoku[ad].anisotropy = 4; };
doku('hediye/krampon-yan.webp', 'yan'); doku('hediye/krampon-icyan.webp', 'icyan'); doku('hediye/krampon-ust.webp', 'ust'); doku('hediye/krampon-taban.webp', 'taban');
doku('hediye/sweat.webp', 'sweat'); doku('hediye/kutu-ust.jpg', 'kutuUst'); doku('hediye/kutu-yan.jpg', 'kutuYan'); doku('hediye/kutu-kapak-yan.jpg', 'kutuKapakYan');
fetch('hediye/krampon.json').then(r => r.json()).then(j => { KP = j; }).catch(() => {});
fetch('hediye/sweat.json').then(r => r.json()).then(j => { SW = j; }).catch(() => {});
DG.acik = DOGUM_ACIK;
const TEST_KP = /[?&]oda=kapadokya/.test(location.search);   // deneme: doğrudan Kapadokya'dan başlar
{ const b = bul('basla'); if (b) b.addEventListener('click', () => { if (TEST || DOGUM_ACIK) sarkiHazirla(); if (TEST) setTimeout(ac, 120);
  if (TEST_KP) setTimeout(() => { try { if (!ey.grup) ey.grup = new THREE.Group(); if (!ey.hemi) ey.hemi = new THREE.Object3D(); if (!ey.gun) ey.gun = new THREE.Object3D(); if (!ey.mumIsik) ey.mumIsik = []; kpAc(); setTimeout(() => { try { const kd = kp.kapiD; if (kd && !kd.acik) { kd.acik = true; kd.panel.visible = true; } } catch (e) {} }, 1500); } catch (e) { console.error(e); } }, 120); }); }
if (TEST_KP) { const h = document.querySelector('#giris h1'); if (h) h.textContent = 'Kapadokya'; }
// sadece gezmek için: ?oda=dogum&gez → akış yok, doğrudan salonun içi, ışıklar ve süsler açık
const GEZ = TEST && /[?&]gez\b/.test(location.search);
function gezAc() {
  DG.soruCoz = true; DG.adim = 99; DG.isik = 1; DG.isikHedef = 1; DG.kapiAci = 0; DG.kapiKapandi = true;
  kon.x = DX + 0.3; kon.z = KAPI_Z - 1.6; kon.yaw = 0; kon.pitch = -0.06; ikiliYon = 0; DG.kam = null; DG.kamV = null;
  ikili.visible = false; DG.icerde = true; DG.benAktif = true; DG.hiz = 1.6; DG.ben.visible = true; DG.bakEk = 0.42; DG.kamEk = 0.5;
  yaz('Odayı gez. Fotoğraflara ve arkadaşlarına yaklaşabilirsin.', 7000);
}
if (GEZ) { const h = document.querySelector('#giris h1'); if (h) h.textContent = '18 Kasım · Gezinti'; const b = bul('basla'); if (b) b.addEventListener('click', () => setTimeout(gezAc, 260)); }
DG.kisiYap = kisiYap;   // buket odası da aynı kuklayı kullanır
if (TEST || DOGUM_ACIK) {
  if (TEST) { const h = document.querySelector('#giris h1'); if (h) h.textContent = '18 Kasım'; }
}
})();
