/* ============================================================
   Youssef & Gana — Our Love Story
   Lock screen · Book navigation · Live counter · Music · Videos
   ============================================================ */

// ---------- Config ----------
const PASSWORD = 'MY#LOVE';
const START_DATE = new Date('2025-11-10T00:00:00'); // 10 / 11 / 2025

// ---------- Elements ----------
const lockScreen = document.getElementById('lock-screen');
const coverScreen = document.getElementById('cover-screen');
const book = document.getElementById('book');
const songPopup = document.getElementById('song-popup');
const songCard = document.getElementById('song-card');
const audio = document.getElementById('audio');
const playBtn = document.getElementById('p-btn');

// ---------- Lock Screen ----------
function unlock() {
    const value = document.getElementById('pw').value;
    const error = document.getElementById('lock-error');
    if (value === PASSWORD) {
        error.textContent = '';
        lockScreen.classList.add('fade');
        setTimeout(() => lockScreen.remove(), 850);
        coverScreen.classList.remove('hidden');
        audio.play().catch(() => {});
        startHearts();
    } else {
        error.textContent = 'كلمة السر خطأ يا قلبي 💔';
    }
}
document.getElementById('unlock-btn').addEventListener('click', unlock);
document.getElementById('pw').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') unlock();
});

// ---------- Open / Close the Book (tap the book cover itself — no button) ----------
function openBook() {
    coverScreen.classList.add('hidden');
    book.classList.remove('hidden');
    showPage(1);
    window.scrollTo(0, 0);
}
const bookCover = document.getElementById('book-cover');
bookCover.addEventListener('click', openBook);
bookCover.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBook(); }
});
document.getElementById('close-book-btn').addEventListener('click', () => {
    book.classList.add('hidden');
    coverScreen.classList.remove('hidden');
    window.scrollTo(0, 0);
});

// ---------- Page Navigation ----------
const pages = [...document.querySelectorAll('.page')];
const dotsWrap = document.getElementById('dots');
const pageCount = document.getElementById('page-count');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
let current = 1;

pages.forEach(() => {
    const dot = document.createElement('i');
    dotsWrap.appendChild(dot);
});

function showPage(n) {
    current = Math.min(Math.max(n, 1), pages.length);
    pages.forEach((p) => p.classList.toggle('active', Number(p.dataset.page) === current));
    [...dotsWrap.children].forEach((d, i) => d.classList.toggle('on', i === current - 1));
    pageCount.textContent = `صفحة ${current} من ${pages.length}`;
    prevBtn.disabled = current === 1;
    nextBtn.disabled = current === pages.length;
    window.scrollTo(0, 0);
}
prevBtn.addEventListener('click', () => showPage(current - 1));
nextBtn.addEventListener('click', () => showPage(current + 1));

// Touch swipe — ONLY for clearly horizontal swipes.
// A mostly-vertical gesture is page scrolling and must never flip the page
// or snap the scroll back to the top.
let touchX = null;
let touchY = null;
document.addEventListener('touchstart', (e) => {
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
}, { passive: true });
document.addEventListener('touchend', (e) => {
    if (touchX === null || book.classList.contains('hidden')) return;
    const dx = e.changedTouches[0].clientX - touchX;
    const dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) {
        showPage(current + (dx < 0 ? -1 : 1));
    }
    touchX = null;
    touchY = null;
}, { passive: true });

// ---------- Live Counter (since 10.11.2025) ----------
function updateCounter() {
    let diff = Math.max(0, Date.now() - START_DATE.getTime());
    const secs = Math.floor(diff / 1000);
    const years = Math.floor(secs / (365.25 * 24 * 3600));
    const months = Math.floor((secs - years * 365.25 * 24 * 3600) / (30.44 * 24 * 3600));
    const days = Math.floor((secs % (30.44 * 24 * 3600)) / (24 * 3600));
    const hours = Math.floor((secs % (24 * 3600)) / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    const set = (id, v) => { document.getElementById(id).textContent = v; };
    set('c-years', years); set('c-months', months); set('c-days', days);
    set('c-hours', hours); set('c-mins', mins); set('c-secs', s);
}
updateCounter();
setInterval(updateCounter, 1000);

// ---------- Music Player ----------
function fmt(t) {
    if (!isFinite(t)) return '0:00';
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
}
function togglePlay() {
    if (audio.paused) { audio.play().catch(() => {}); playBtn.textContent = '⏸️'; }
    else { audio.pause(); playBtn.textContent = '▶️'; }
}
playBtn.addEventListener('click', togglePlay);

// Song popup: the «الأغنية» button opens it; ✖ or tapping outside closes it — the music keeps playing
document.getElementById('music-toggle').addEventListener('click', () => songPopup.classList.add('open'));
document.getElementById('song-close').addEventListener('click', () => songPopup.classList.remove('open'));
songPopup.addEventListener('click', (e) => { if (e.target === songPopup) songPopup.classList.remove('open'); });
document.getElementById('back-btn').addEventListener('click', () => { audio.currentTime -= 10; });
document.getElementById('fwd-btn').addEventListener('click', () => { audio.currentTime += 10; });
audio.addEventListener('timeupdate', () => {
    if (audio.duration) {
        document.getElementById('prog-bar').style.width = (audio.currentTime / audio.duration) * 100 + '%';
        document.getElementById('t-dur').textContent = fmt(audio.duration);
    }
    document.getElementById('t-cur').textContent = fmt(audio.currentTime);
});
audio.addEventListener('play', () => { playBtn.textContent = '⏸️'; songCard.classList.add('playing'); });
audio.addEventListener('pause', () => { playBtn.textContent = '▶️'; songCard.classList.remove('playing'); });

// ---------- Videos ----------
const overlay = document.getElementById('overlay');
const videoEl = document.getElementById('v-play');
document.querySelectorAll('.video-box').forEach((box) => {
    box.addEventListener('click', () => {
        audio.pause();
        videoEl.src = box.dataset.video;
        overlay.classList.add('show');
        videoEl.play().catch(() => {});
    });
});
document.getElementById('v-close').addEventListener('click', () => {
    overlay.classList.remove('show');
    videoEl.pause();
    videoEl.removeAttribute('src');
    videoEl.load();
    audio.play().catch(() => {});
});

// ---------- Envelope Surprise ----------
const envelope = document.getElementById('envelope');
envelope.addEventListener('click', () => {
    envelope.classList.add('open');
    setTimeout(() => {
        document.getElementById('forever-letter').classList.remove('hidden');
        document.getElementById('close-book-btn').classList.remove('hidden');
    }, 650);
});

// ---------- Floating Hearts ----------
function startHearts() {
    setInterval(() => {
        const h = document.createElement('div');
        h.className = 'heart';
        h.textContent = ['❤️', '💖', '✨', '🌹'][Math.floor(Math.random() * 4)];
        h.style.left = Math.random() * 100 + 'vw';
        h.style.fontSize = (Math.random() * 20 + 15) + 'px';
        h.style.animationDuration = (Math.random() * 3 + 3) + 's';
        document.body.appendChild(h);
        setTimeout(() => h.remove(), 6000);
    }, 420);
}
