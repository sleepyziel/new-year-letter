/* =========================================================
   CONFIG — GANTI BAGIAN INI SAJA
   ========================================================= */
const CONFIG = {
  // 1) NAMA
  sender: "someone u may know",
  recipient: "nana (i'll keep call u nana ig)",

  // BACKSOUND
  // Kosong = melodi kotak musik bawaan.
  // Mau lagu sendiri? Taruh file di folder "music", lalu isi, contoh: "music/lagu.mp3"
  music: "music/lagu.mp3",

  // 2) FOTO
  // Taruh fotomu di folder "photos", lalu isi src, contoh: "photos/foto1.jpg".
  // src kosong = tampil gambar placeholder.
  // Supaya ringan: kecilkan ke lebar ±800px, format JPG/WebP, di bawah 150 KB.
  // Foto otomatis jadi hitam putih dan dipotong kotak dari tengah.
  photos: [
    { src: "photos/foto1.jpg", caption: "that one day" },
    { src: "photos/foto2.jpg", caption: "other moments" },
    { src: "photos/foto3.jpg", caption: "more of this, please" }
  ],

  // 3) ISI SURAT — satu tanda kutip = satu paragraf.
  // Tip: tambahkan inside joke atau kejadian yang cuma kalian berdua tahu.
  paragraphs: [
    "Hai, it's me again! hmmm sebenernya bisa aja sih kirim \"Happy New Year!\" di chat, tapi aku pengen buat ini, biar kamu bisa koleksi qr code dari aku. Please be impressed. jangan bosen yh",
    "First of all, i'll say thank you so so sooo muchhh for being part of my year. from the very first we meet, u always know how to make my years feel so colorful.",
    "Aku bener2 bersyukur bisa kenal kmu, dan bisa ngabisin waktu bareng. aku ga bilang ini cuma buat formalitas lohyaa. anw mau cerita dikit. tbh, aku sering feel insecure kalo lagi sama kamu, karna kamu kelewat cantikk, ini hoki seumur hidupku lagi kepake kah? sebenernya kemarin i feel so nervous untill i rlly do forget what i must say, wht i must do, and others thing. i want to stare at u for some long time, but u know, i can't. i'm jst too nervous and stuck on ur beauty ",
    "Honestly, I don't really know what the next year has prepared for us. aku gamau sok janji soal hal yang belum pasti. tpi satu hal yang aku harapin: we still get to share more random conversations, laugh at stupid things, and make more memories together, can we? aku mau nemenin kamu sampe dapet kampus impiann kmu, nemenin kamu jalanin hari2 ospek, sampe nemenin kamu menjalani kehidupan semester2 selanjutnya",
    "Kalau nanti ada hari yang berat, semoga kita masih bisa saling nemenin. ga harus selalu punya solusi. Kadang kehadiran aja udah cukup.",
    "Hopefully, next year I'll still get to wish u a happy new year. And the year after that, and maybe many more years to come.i rlly love u, i do"
  ]
};

/* =========================================================
   Mulai dari sini tidak perlu diubah
   ========================================================= */
const $ = (selector) => document.querySelector(selector);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const landing = $("#landing");
const letter = $("#letter");
const sealBtn = $("#sealBtn");
const openBtn = $("#openBtn");
const lightbox = $("#lightbox");

/* ---------- Placeholder foto (SVG kecil, tanpa file tambahan) ---------- */
function placeholder(number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
    <rect width="300" height="300" fill="#C8BEB0"/>
    <circle cx="210" cy="90" r="34" fill="#E5D9C8"/>
    <path d="M0 240 90 140l65 75 45-45 100 100v30H0Z" fill="#8d8378"/>
    <text x="150" y="285" text-anchor="middle" font-family="monospace" font-size="18" fill="#F8F5EF">foto ${number}</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/* ---------- Isi nama ---------- */
document.querySelectorAll("[data-sender]").forEach((el) => { el.textContent = CONFIG.sender; });
$("#greeting").textContent = `Dear ${CONFIG.recipient},`;

/* ---------- Pasang foto polaroid ---------- */
document.querySelectorAll("[data-photo]").forEach((figure) => {
  const index = Number(figure.dataset.photo);
  const photo = CONFIG.photos[index];
  const fallback = placeholder(index + 1);

  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", `Perbesar foto: ${photo.caption}`);

  const img = document.createElement("img");
  img.alt = photo.caption;
  img.width = 300;
  img.height = 300;
  img.loading = index === 2 ? "lazy" : "eager";
  img.onerror = () => { img.onerror = null; img.src = fallback; };
  img.src = photo.src || fallback;

  const caption = document.createElement("figcaption");
  caption.textContent = photo.caption;

  button.append(img, caption);
  button.addEventListener("click", () => {
    $("#lightboxImg").src = img.src;
    $("#lightboxImg").alt = photo.caption;
    $("#lightboxCaption").textContent = photo.caption;
    lightbox.showModal();
  });
  figure.append(button);
});

$("#closeLightbox").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();   // ketuk area gelap untuk menutup
});

/* ---------- Paragraf surat ---------- */
CONFIG.paragraphs.forEach((text) => {
  const p = document.createElement("p");
  p.className = "reveal";
  p.textContent = text;
  $("#letterBody").append(p);
});

/* ---------- Pinggiran kertas sobek ---------- */
function tornEdge() {
  const jitter = () => (Math.random() * 7).toFixed(1);
  const points = [];
  for (let x = 0; x <= 100; x += 2.5) points.push(`${x}% ${jitter()}px`);
  for (let y = 2; y < 100; y += 2) points.push(`calc(100% - ${jitter() / 2}px) ${y}%`);
  for (let x = 100; x >= 0; x -= 2.5) points.push(`${x}% calc(100% - ${jitter()}px)`);
  for (let y = 98; y > 0; y -= 2) points.push(`${jitter() / 2}px ${y}%`);
  return `polygon(${points.join(",")})`;
}
$("#paper").style.clipPath = tornEdge();

/* ---------- Fade-in bertahap saat di-scroll ---------- */
let observer;
function startReveal() {
  const items = letter.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("visible"));
    return;
  }
  observer = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((entry, i) => {
      entry.target.style.transitionDelay = `${i * 0.7}s`;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  items.forEach((el) => observer.observe(el));
}

/* ---------- Backsound ---------- */
const musicBtn = $("#musicBtn");
let playing = false;
let song;          // lagu sendiri (mp3)
let audioCtx;      // melodi bawaan
let loopTimer;
let step = 0;

// Melodi waltz pelan (frekuensi nada dalam Hz, 0 = jeda)
const MELODY = [659, 784, 1047, 988, 784, 0, 880, 1047, 1319, 1175, 1047, 0,
                698, 880, 1047, 988, 880, 784, 659, 784, 587, 523, 0, 0];
const BASS = [131, 165, 175, 131, 175, 165, 147, 131];

function pluck(freq, volume, length) {
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + length);
}

function tick() {
  const note = MELODY[step % MELODY.length];
  if (note) pluck(note, 0.09, 1.6);
  if (step % 3 === 0) pluck(BASS[(step / 3) % BASS.length], 0.07, 2.2);
  step++;
}

function startSynth() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audioCtx = audioCtx || new Ctx();
  audioCtx.resume();
  clearInterval(loopTimer);
  tick();
  loopTimer = setInterval(tick, 520);
}

function setMusic(on) {
  playing = on;
  musicBtn.classList.toggle("off", !on);
  musicBtn.setAttribute("aria-label", on ? "Matikan musik" : "Nyalakan musik");
  clearInterval(loopTimer);
  if (song) song.pause();
  if (!on) return;

  if (!CONFIG.music) return startSynth();
  if (!song) {
    song = new Audio(CONFIG.music);
    song.loop = true;
    song.volume = 0.5;
  }
  // Kalau file lagu gagal diputar, pakai melodi bawaan
  song.play().catch(() => { if (playing) startSynth(); });
}

musicBtn.addEventListener("click", () => setMusic(!playing));
// Berhenti saat pindah aplikasi, lanjut lagi saat kembali
let resumeLater = false;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { resumeLater = playing; if (playing) setMusic(false); }
  else if (resumeLater) setMusic(true);
});

/* ---------- Buka & tutup surat ---------- */
let busy = false;
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, reduceMotion ? 0 : ms));

function openLetter() {
  if (busy || !letter.hidden) return;
  busy = true;
  // Browser HP hanya mengizinkan suara setelah ada ketukan, jadi mulai di sini
  musicBtn.hidden = false;
  setMusic(true);
  sealBtn.classList.add("broken");
  document.body.classList.add("dim");
  // Tombol "back" di HP akan menutup surat, bukan keluar dari website
  history.pushState({ letter: true }, "");

  later(() => landing.classList.add("leaving"), 450);
  later(() => {
    landing.hidden = true;
    letter.hidden = false;
    window.scrollTo(0, 0);
    $("#letterTitle").focus({ preventScroll: true });
    later(startReveal, 900);
    busy = false;
  }, 1000);
}

function closeLetter() {
  timers.forEach(clearTimeout);
  timers = [];
  busy = false;
  if (observer) observer.disconnect();
  letter.querySelectorAll(".reveal").forEach((el) => {
    el.classList.remove("visible");
    el.style.transitionDelay = "";
  });
  letter.hidden = true;
  landing.hidden = false;
  landing.classList.remove("leaving");
  sealBtn.classList.remove("broken");
  document.body.classList.remove("dim");
  window.scrollTo(0, 0);
  openBtn.focus({ preventScroll: true });
}

sealBtn.addEventListener("click", openLetter);
openBtn.addEventListener("click", openLetter);
$("#backBtn").addEventListener("click", () => history.back());
window.addEventListener("popstate", () => {
  if (lightbox.open) lightbox.close();
  if (!history.state?.letter) closeLetter();
});
