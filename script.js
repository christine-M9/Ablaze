document.documentElement.classList.remove('no-js');

const BAND_WHATSAPP = '254798823048';

/* Navbar background on scroll */
const navbar = document.getElementById('navbar');
const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Mobile menu */
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

const setMenu = (open) => {
  navLinks.classList.toggle('show', open);
  menuToggle.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};

menuToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('show')));
navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navLinks.classList.contains('show')) setMenu(false);
});

/* Active nav link */
const navItems = navLinks.querySelectorAll('a[href^="#"]');
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navItems.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => sectionObserver.observe(s));

/* Reveal on scroll */
const revealObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      obs.unobserve(entry.target);
    }
  });
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

/* Gallery lightbox */
const items = [...document.querySelectorAll('.gallery-item')];
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbClose = document.getElementById('lbClose');
let current = 0;
let lastFocus = null;

const show = (i) => {
  current = (i + items.length) % items.length;
  const item = items[current];
  lbImg.src = item.dataset.full;
  lbImg.alt = item.querySelector('img').alt;
};

const openLightbox = (i) => {
  lastFocus = document.activeElement;
  show(i);
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  lbClose.focus();
};

const closeLightbox = () => {
  lightbox.hidden = true;
  document.body.style.overflow = '';
  if (lastFocus) lastFocus.focus();
};

items.forEach((item, i) => item.addEventListener('click', () => openLightbox(i)));
lbClose.addEventListener('click', closeLightbox);
document.getElementById('lbPrev').addEventListener('click', () => show(current - 1));
document.getElementById('lbNext').addEventListener('click', () => show(current + 1));
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

document.addEventListener('keydown', (e) => {
  if (lightbox.hidden) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
  if (e.key === 'Tab') {
    const focusables = [...lightbox.querySelectorAll('button')];
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

let touchX = null;
lightbox.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener('touchend', (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  touchX = null;
});

/* Booking form: opens WhatsApp with the details filled in */
const form = document.getElementById('bookingForm');
const formMessage = document.getElementById('formMessage');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const required = ['name', 'eventType', 'location', 'message'];
  let firstBad = null;

  required.forEach((id) => {
    const field = form.elements[id];
    const bad = !field.value.trim();
    field.classList.toggle('invalid', bad);
    field.setAttribute('aria-invalid', String(bad));
    if (bad && !firstBad) firstBad = field;
  });

  if (firstBad) {
    formMessage.textContent = 'Please fill in the highlighted fields.';
    formMessage.classList.add('error');
    firstBad.focus();
    return;
  }

  const v = (id) => form.elements[id].value.trim();
  let date = 'Not set yet';
  if (v('eventDate')) {
    date = new Date(`${v('eventDate')}T00:00:00`).toLocaleDateString('en-KE', {
      weekday: 'short', day: 'numeric', month: 'long', year: 'numeric',
    });
  }

  const text = [
    'Hello Ablaze In Christ Band, I would like to book you.',
    '',
    `Name: ${v('name')}`,
    `Event: ${v('eventType')}`,
    `Date: ${date}`,
    `Location: ${v('location')}`,
    '',
    v('message'),
  ].join('\n');

  formMessage.classList.remove('error');
  formMessage.textContent = 'Opening WhatsApp. Press send there to reach the band.';
  window.open(`https://wa.me/${BAND_WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});

form.querySelectorAll('input, select, textarea').forEach((field) => {
  field.addEventListener('input', () => {
    field.classList.remove('invalid');
    field.removeAttribute('aria-invalid');
  });
});

document.getElementById('year').textContent = new Date().getFullYear();
