// ====== PENGATURAN ======
const UMUR = 21;                           // jumlah lilin + angka di kue
const TAHUN = 2026, BULAN = 11, TANGGAL = 13; // BULAN: 0 = Januari, 11 = Desember
const LAGU = [ // src = file mp3 di folder lagu/, judul = keterangan yang tampil
  { src: 'lagu/lagu0.mp3', judul: 'Lagu pembuka' },
  { src: 'lagu/lagu1.mp3', judul: 'Lagu surat 1' },
  { src: 'lagu/lagu2.mp3', judul: 'Lagu surat 2' },
  { src: 'lagu/lagu3.mp3', judul: 'Lagu surat 3' },
  { src: 'lagu/lagu4.mp3', judul: 'Lagu surat 4' },
  { src: 'lagu/lagu5.mp3', judul: 'Lagu penutup' }
];
const PESAN = [ // kata-kata di botol, boleh diganti/ditambah
  'Kamu lebih kuat dari yang kamu kira.',
  'Pelan-pelan tidak apa-apa, yang penting terus berjalan.',
  'Hari ini kamu boleh bangga pada dirimu sendiri.',
  'Kamu selalu punya tempat untuk pulang.',
  'Semoga mimpi-mimpi kecilmu pelan-pelan jadi nyata.',
  'Tertawalah lebih sering, kamu pantas bahagia.',
  'Tidak semua hari harus sempurna, cukup dijalani dengan hati.',
  'Kamu dicintai, hari ini dan seterusnya.',
  'Terima kasih sudah bertahan sampai sini.'
];
// teks berjalan di halaman penutup surat (\n\n = ganti paragraf)
const KETIK = 'Mungkin ini yang akan mereka ucapkan, mereka yang sudah diambil oleh Tuhan.\n\n' +
  'Mereka sebenarnya dekat dengan kita, dan mereka pasti melihat kita, hanya saja kita tidak menyadarinya.\n\n' +
  'Kita banggakan orang yang sudah tidak ada ya, Des. Kita sama-sama berjuang supaya mereka bangga.\n\n' +
  'Kita sama. Sama-sama ditinggal sosok ibu.';
const KECEPATAN_KETIK = 55; // milidetik per huruf, makin kecil makin cepat

const BURUNG = [ // badan, perut, sayap, paruh, berjambul
  ['#FF6FA5', '#FFD3E4', '#E8457F', '#FFA800', 0],
  ['#6EC1FF', '#E6F5FF', '#2F8FE0', '#FF9A3C', 1],
  ['#FFD84D', '#FFF3B8', '#F0A500', '#FF7A3C', 0],
  ['#FFFFFF', '#F3EEFB', '#CFC6E6', '#FF9A3C', 1],
  ['#B993E6', '#EFE4FA', '#8B5FC7', '#FF9A3C', 0] // surat nenek
];
const svgBurung = n => { const [b, p, s, k, j] = BURUNG[n]; return `<svg viewBox="0 0 240 180" aria-hidden="true">
<path d="M168 58L214 38L206 62L216 78L168 72Z" fill="${s}"/>
<ellipse cx="130" cy="62" rx="48" ry="32" fill="${b}"/><ellipse cx="118" cy="74" rx="32" ry="19" fill="${p}"/>
<circle cx="84" cy="48" r="22" fill="${b}"/>${j ? `<path d="M80 28Q76 6 94 14Q85 18 89 29Z" fill="${s}"/>` : ''}
<circle cx="76" cy="44" r="3.5" fill="#3b0a24"/><circle cx="77" cy="43" r="1.2" fill="#fff"/>
<circle cx="80" cy="56" r="5" fill="#FF6FA5" opacity=".45"/><path d="M63 47L45 54L63 59Z" fill="${k}"/>
<path class="sayap" d="M118 52Q140 4 192 22Q160 34 150 68Z" fill="${s}"/>
<path d="M116 92L113 110M134 92L131 110" stroke="${k}" stroke-width="3" stroke-linecap="round"/>
<rect x="75" y="108" width="90" height="62" rx="6" fill="#fff" stroke="#5C1237" stroke-width="2.5"/>
<path d="M76 111L120 144L164 111" fill="none" stroke="#5C1237" stroke-width="2.5"/><circle cx="120" cy="143" r="8" fill="${s}"/></svg>`; };

const $ = s => document.querySelector(s);
const kue = $('#kue'), hint = $('#hint');
const halaman = [...document.querySelectorAll('.halaman')];
let sudah = [false, false, false, false, false];

// ====== suara ======
let ctx; const AC = () => ctx || (ctx = new (window.AudioContext || window.webkitAudioContext)());
const NADA = { C: 261.6, D: 293.7, E: 329.6, F: 349.2, G: 392, A: 440, B: 493.9, c: 523.3, d: 587.3, e: 659.3 };
const POLA = ['EGcGEGDFAFDF', 'CEGEcGEG', 'DFAdAFDA', 'GBdBGBFAcAFA', 'EGBGeBGB', 'CGcGEGcE']; // musik kotak bawaan (cadangan)
function bunyi(c, f) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(.25, c.currentTime + .02);
  g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + 1.2); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 1.3); }
function synth(i) { let t = null, k = 0; return {
  play() { if (t) return; const c = AC(); c.resume && c.resume(); t = setInterval(() => { const f = NADA[POLA[i][k++ % POLA[i].length]]; f && bunyi(c, f); }, 420); },
  pause() { clearInterval(t); t = null; } }; }
function boom() { try { const c = AC(), o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(160, c.currentTime); o.frequency.exponentialRampToValueAtTime(30, c.currentTime + .5);
  g.gain.setValueAtTime(.7, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .6);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + .7); } catch (e) {} }

// lagu: satu pemutar dipakai bergantian; pakai file mp3 kalau ada, kalau belum ada otomatis musik kotak bawaan
const pemutar = new Audio(); pemutar.loop = true;
const synths = LAGU.map((_, i) => synth(i)), bawaan = LAGU.map(() => false);
let aktif = -1, jeda = false, tertahan = false;
const stopSemua = () => { pemutar.pause(); synths.forEach(s => s.pause()); };
function putar(i) {
  if (bawaan[i]) { synths[i].play(); return; }
  const p = pemutar.play();
  p && p.catch(e => { if (e.name === 'NotAllowedError') tertahan = true;
    else if (e.name !== 'AbortError') { bawaan[i] = true; if (aktif === i && !jeda) synths[i].play(); } perbaruiLagu(); });
}
pemutar.addEventListener('error', () => { if (aktif < 0) return; bawaan[aktif] = true; if (!jeda) synths[aktif].play(); perbaruiLagu(); });
function mainkan(i) { if (i !== aktif) { stopSemua(); aktif = i; jeda = false; /* lagu baru selalu otomatis jalan */ if (!bawaan[i]) pemutar.src = LAGU[i].src; } if (!jeda) putar(i); perbaruiLagu(); }
document.addEventListener('click', () => { if (tertahan && !jeda && aktif >= 0) { tertahan = false; putar(aktif); } }, true);
function perbaruiLagu() { document.querySelectorAll('.lagu').forEach(el => {
  const i = +el.closest('.halaman').dataset.trek, main = aktif === i && !jeda;
  el.classList.toggle('main', main); el.querySelector('button').textContent = main ? '♪' : '▶';
  el.querySelector('.jl').textContent = (main ? 'Sedang diputar: ' : 'Dijeda: ') + LAGU[i].judul + (bawaan[i] ? ' (musik bawaan, taruh mp3 di folder lagu)' : ''); }); }
document.querySelectorAll('.lagu').forEach(el => {
  el.innerHTML = '<button type="button" aria-label="Putar atau jeda lagu">▶</button><span class="jl"></span>';
  el.querySelector('button').addEventListener('click', () => { const i = +el.closest('.halaman').dataset.trek;
    if (aktif === i && !jeda) { jeda = true; stopSemua(); } else { jeda = false; mainkan(i); } perbaruiLagu(); }); });
perbaruiLagu();

// ====== dekorasi ======
$('.plaque').textContent = UMUR;
$('.candles').innerHTML = '<span class="candle"><span class="flame"></span></span>'.repeat(UMUR);
document.querySelectorAll('.candle .flame').forEach(f => f.style.animationDelay = -Math.random() * .5 + 's');
[['.t1', [18, 50, 82]], ['.t2', [12, 32, 68, 88]], ['.t3', [8, 28, 50, 72, 92]]].forEach(([t, xs]) => {
  xs.forEach((x, i) => { const e = document.createElement('span'); e.className = i % 2 ? 'hati' : 'bunga';
    if (i % 2) e.textContent = '♥'; e.style.left = x + '%'; $(t).appendChild(e); }); });
const EM = ['🌸', '🌷', '🌺', '🌼', '💮', '🌹'], lebar = innerWidth >= 900; // di layar lebar, bunga jatuh di sisi kiri/kanan saja
for (let i = 0; i < 24; i++) { const f = document.createElement('span'); f.className = 'bg'; f.textContent = EM[i % EM.length];
  const x = i % 2 ? Math.random() * (lebar ? 14 : 7) : (lebar ? 86 : 92) + Math.random() * (lebar ? 12 : 5); // hanya di pinggir kiri/kanan supaya tidak menimpa tulisan
  f.style.cssText = `left:${x}%;font-size:${lebar ? 20 + Math.random() * 16 : 16 + Math.random() * 10}px;animation-duration:${14 + Math.random() * 12}s;animation-delay:${-Math.random() * 22}s`; $('#hias').appendChild(f); }
for (let i = 0; i < 12; i++) { const h = document.createElement('span'); h.className = 'hs'; h.textContent = i % 3 ? '♥' : '✦';
  h.style.cssText = `left:${Math.random() * 100}%;font-size:${14 + Math.random() * 22}px;animation-duration:${12 + Math.random() * 14}s;animation-delay:${-Math.random() * 20}s`;
  $('#hias').appendChild(h); }

// kalender
(() => { const NB = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const hr = ['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(h => `<span class="hr">${h}</span>`).join('');
  const off = (new Date(TAHUN, BULAN, 1).getDay() + 6) % 7, n = new Date(TAHUN, BULAN + 1, 0).getDate();
  let c = '<span></span>'.repeat(off); for (let d = 1; d <= n; d++) c += `<span class="tg${d === TANGGAL ? ' ttl' : ''}">${d}</span>`;
  $('#kal').innerHTML = `<h3>${NB[BULAN]} ${TAHUN}</h3><div class="grid">${hr}${c}</div>`; })();

// ====== burung & surat ======
function siapSurat(t, n) {
  t.querySelector('.panggung').hidden = sudah[n]; t.querySelector('.petunjuk').hidden = sudah[n];
  t.querySelector('.isi').hidden = !sudah[n];
  t.querySelector('.burung').className = 'burung ' + (n === 0 && !sudah[n] ? 'terbang' : 'diam'); // terbang dari pohon hanya surat pertama
}
document.querySelectorAll('.burung').forEach(b => {
  const t = b.closest('.halaman'), n = +t.dataset.no; b.innerHTML = svgBurung(n);
  b.addEventListener('animationend', e => { if (e.animationName === 'terbang') b.className = 'burung diam'; });
  b.addEventListener('click', () => { b.className = 'burung pergi';
    setTimeout(() => { sudah[n] = true; siapSurat(t, n); t.querySelector('.isi').classList.add('masuk'); }, 900); });
});

// ====== pindah halaman ======
function buka(id) {
  halaman.forEach(h => h.hidden = h.id !== id);
  const t = document.getElementById(id); t.classList.remove('masuk'); void t.offsetWidth; t.classList.add('masuk');
  scrollTo(0, 0);
  if (t.dataset.no !== undefined) siapSurat(t, +t.dataset.no);
  if (t.dataset.trek !== undefined) mainkan(+t.dataset.trek);
  if (id === 'p8') $('#kertas').hidden = true;
  if (id === 'p10') resetKetik(); else clearTimeout(tKetik);
}
document.querySelectorAll('[data-ke]').forEach(b => b.addEventListener('click', () => buka(b.dataset.ke)));

// amplop berdetak di awal
$('#amplopAwal').addEventListener('click', () => {
  $('#amplopAwal').hidden = true; $('#petAwal').hidden = true;
  $('#isiAwal').hidden = false; $('#isiAwal').classList.add('masuk'); $('#navAwal').hidden = false; mainkan(0);
});

// ====== tiup lilin -> duar -> kalender ======
function bunga() { const e = ['🌸', '🌷', '🌺', '🌼', '💮', '🌹'];
  for (let i = 0; i < 70; i++) { const s = document.createElement('span'); s.className = 'jatuh'; s.textContent = e[i % e.length];
    s.style.cssText = `left:${Math.random() * 100}vw;font-size:${18 + Math.random() * 18}px;animation-duration:${4 + Math.random() * 4}s;animation-delay:${Math.random() * 1.5}s`;
    document.body.appendChild(s); setTimeout(() => s.remove(), 10000); } }
const tiup = () => {
  if (kue.classList.contains('out')) return;
  kue.classList.add('out'); hint.textContent = 'Tutup matamu, buat satu permintaan.';
  boom(); const d = document.createElement('div'); d.className = 'duar'; d.textContent = 'DUAR!'; document.body.appendChild(d); setTimeout(() => d.remove(), 1700);
  bunga(); setTimeout(() => buka('p2'), 3400);
};
$('.candles').addEventListener('click', tiup);
$('.candles').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tiup(); } });

// ====== hati di surat mamah ======
$('#love').addEventListener('click', () => { $('#loveTeks').hidden = false; });

// ====== halaman penutup surat: amplop + teks berjalan ======
let tKetik = null;
function resetKetik() {
  clearTimeout(tKetik);
  $('#amplopAkhir').hidden = false; $('#petAkhir').hidden = false;
  $('#isiAkhir').hidden = true; $('#navAkhir').hidden = true;
  $('#teksKetik').textContent = ''; $('#teksKetik').classList.remove('mengetik');
}
$('#amplopAkhir').addEventListener('click', () => {
  $('#amplopAkhir').hidden = true; $('#petAkhir').hidden = true;
  $('#isiAkhir').hidden = false; $('#isiAkhir').classList.add('masuk');
  const el = $('#teksKetik'); el.classList.add('mengetik'); let i = 0;
  (function jalan() {
    el.textContent = KETIK.slice(0, ++i);
    if (i < KETIK.length) tKetik = setTimeout(jalan, KECEPATAN_KETIK);
    else { el.classList.remove('mengetik'); $('#navAkhir').hidden = false; }
  })();
});

// ====== botol shake ======
let terakhir = -1, tShake = 0;
function goyangBotol() {
  const b = $('#botol'); if (b.classList.contains('goyang')) return;
  $('#kertas').hidden = true; b.classList.add('goyang');
  setTimeout(() => { b.classList.remove('goyang'); let n; do { n = Math.floor(Math.random() * PESAN.length); } while (n === terakhir);
    terakhir = n; $('#isiBotol').textContent = PESAN[n]; $('#kertas').hidden = false; }, 950);
}
$('#botol').addEventListener('click', () => {
  if (window.DeviceMotionEvent && DeviceMotionEvent.requestPermission) DeviceMotionEvent.requestPermission().catch(() => {});
  goyangBotol(); });
addEventListener('devicemotion', e => { const a = e.accelerationIncludingGravity; if (!a || $('#p8').hidden) return;
  if (Math.abs(a.x) + Math.abs(a.y) + Math.abs(a.z) > 35 && Date.now() - tShake > 1500) { tShake = Date.now(); goyangBotol(); } });

// ====== kado: pilih satu, hanya sekali (tersimpan di browser) ======
const KADO = [ // nama = tulisan yang tampil, foto = lokasi dan nama file fotonya (ganti sesuai nama file kamu)
  { nama: 'Jedai',           foto: 'foto/kado1.jpg' },
  { nama: 'Parfum',          foto: 'foto/kado2.jpg' },
  { nama: 'Gantungan kunci', foto: 'foto/kado3.jpg' },
  { nama: 'Jepitan',         foto: 'foto/kado4.jpg' },
  { nama: 'Gelang',          foto: 'foto/kado5.jpg' }
], KUNCI = 'kadoDesi';
const ambil = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const simpan = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
let pilihan = ambil(KUNCI) === null ? -1 : +ambil(KUNCI);
$('#kadoGrid').innerHTML = KADO.map((n, i) => `<button type="button" class="kado" aria-label="Kado ${i + 1}"><span class="no">${i + 1}</span></button>`).join('');
function tampilKado() {
  document.querySelectorAll('.kado').forEach((b, i) => { b.classList.toggle('terbuka', i === pilihan);
    b.classList.toggle('kunci', pilihan >= 0 && i !== pilihan); b.disabled = pilihan >= 0; });
  const ada = pilihan >= 0; $('#kadoIsi').hidden = !ada;
  $('#ketKado').textContent = ada ? 'Kamu sudah memilih. Kado lainnya terkunci dan tidak bisa dibuka lagi.' : 'Pilih satu kado. Hanya bisa sekali, jadi pilih dengan hati-hati ya!';
  if (ada) { $('#kadoFig').classList.remove('kosong'); $('#kadoFoto').src = KADO[pilihan].foto;
    $('#kadoNama').textContent = KADO[pilihan].nama; $('#kadoJudul').textContent = 'Kamu dapat: ' + KADO[pilihan].nama; }
}
document.querySelectorAll('.kado').forEach((b, i) => b.addEventListener('click', () => {
  if (pilihan >= 0) return; pilihan = i; simpan(KUNCI, i); tampilKado(); bunga(); }));
tampilKado();

// ====== bingkai meme di halaman terakhir ======
const AREA = 'abcdefghijlm'.split('');
$('#bingkai').innerHTML = AREA.map((a, i) => `<figure class="mm" style="grid-area:${a};--r:${(i % 2 ? 1 : -1) * (1 + (i % 3))}deg"><img src="foto/meme${i + 1}.jpg" alt="Foto lucu ${i + 1}"></figure>`).join('') +
  '<article class="maaf"><h2>Maaf ya</h2><p>Kalau webnya kurang bagus. Dibuat sepenuh hati, walau belum sempurna.</p></article>';
document.querySelectorAll('.mm img').forEach(im => im.addEventListener('error', () => im.parentNode.classList.add('kosong')));

// ====== ulang dari awal (kado yang sudah dipilih tetap terkunci) ======
$('#ulang').addEventListener('click', () => {
  sudah = [false, false, false, false, false]; kue.classList.remove('out');
  hint.textContent = 'Pencet lilinnya untuk lanjut ke halaman selanjutnya'; $('#loveTeks').hidden = true;
  $('#amplopAwal').hidden = false; $('#petAwal').hidden = false; $('#isiAwal').hidden = true; $('#navAwal').hidden = true;
  buka('p0');
});