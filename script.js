/* ============================================================
   ДентаПро — интерактивность и анимации
   ============================================================ */

'use strict';

document.documentElement.classList.add('js');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ---------- Header: compact on scroll + active nav link ---------- */
const header = $('#header');
const floatingCta = $('.floating-cta');

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle('is-scrolled', y > 30);
  floatingCta.classList.toggle('is-visible', y > window.innerHeight * 0.8);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Active section highlight */
const navLinks = $$('.nav__link');
const sections = navLinks
  .map((l) => document.querySelector(l.getAttribute('href')))
  .filter(Boolean);

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = `#${entry.target.id}`;
      navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === id));
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);
sections.forEach((s) => sectionObserver.observe(s));

/* ---------- Mobile menu ---------- */
const burger = $('#burger');
const mobileMenu = $('#mobileMenu');

function toggleMenu(force) {
  const open = force !== undefined ? force : !mobileMenu.classList.contains('is-open');
  mobileMenu.classList.toggle('is-open', open);
  burger.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
}
burger.addEventListener('click', () => toggleMenu());
$$('.mobile-menu__link, .mobile-menu__cta').forEach((el) =>
  el.addEventListener('click', () => toggleMenu(false))
);

/* ---------- Scroll Reveal (Intersection Observer) ---------- */
const revealEls = $$('.reveal');

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
}

/* ---------- Image fade-in on load ---------- */
$$('img').forEach((img) => {
  if (img.complete && img.naturalWidth) {
    img.classList.add('is-loaded');
  } else {
    img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
    img.addEventListener('error', () => img.classList.add('is-loaded'), { once: true });
  }
});

/* ---------- Counters ---------- */
function animateCounter(el) {
  const target = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const duration = 1600;
  const start = performance.now();

  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = Math.round(target * eased);
    el.textContent = val.toLocaleString('ru-RU') + suffix;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const counterEls = $$('.hero-card__num');
if (prefersReducedMotion) {
  counterEls.forEach((el) => { el.textContent = parseFloat(el.dataset.count).toLocaleString('ru-RU'); });
} else {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  counterEls.forEach((el) => counterObserver.observe(el));
}

/* ---------- Hero entrance + parallax ---------- */
const heroTitleLines = $$('.hero__title-line');
heroTitleLines.forEach((line, i) => {
  line.style.opacity = '0';
  line.style.transform = 'translateY(40px)';
  line.style.transition = `opacity .9s var(--ease-out) ${.25 + i * .18}s, transform .9s var(--ease-out) ${.25 + i * .18}s`;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    line.style.opacity = '1';
    line.style.transform = 'translateY(0)';
  }));
});

const heroImage = $('.hero__image');
let heroTicking = false;
if (!prefersReducedMotion && heroImage) {
  window.addEventListener(
    'scroll',
    () => {
      if (heroTicking) return;
      heroTicking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight);
        heroImage.style.transform = `translateY(${y * 0.12}px) scale(1.04)`;
        heroTicking = false;
      });
    },
    { passive: true }
  );
}

/* ---------- Reviews slider ---------- */
const track = $('#reviewsTrack');
const cards = $$('.review-card', track);
const dotsWrap = $('#reviewsDots');
const prevBtn = $('#reviewsPrev');
const nextBtn = $('#reviewsNext');
let currentSlide = 0;
let autoTimer = null;
const AUTOPLAY_MS = 6000;

cards.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.className = 'reviews__dot' + (i === 0 ? ' is-active' : '');
  dot.setAttribute('aria-label', `Отзыв ${i + 1}`);
  dot.addEventListener('click', () => goToSlide(i));
  dotsWrap.appendChild(dot);
});
const dots = $$('.reviews__dot', dotsWrap);

function goToSlide(i) {
  currentSlide = (i + cards.length) % cards.length;
  track.style.transform = `translateX(-${currentSlide * 100}%)`;
  dots.forEach((d, di) => d.classList.toggle('is-active', di === currentSlide));
  restartAutoplay();
}

function nextSlide() { goToSlide(currentSlide + 1); }
function prevSlide() { goToSlide(currentSlide - 1); }

prevBtn.addEventListener('click', prevSlide);
nextBtn.addEventListener('click', nextSlide);

function restartAutoplay() {
  clearInterval(autoTimer);
  if (prefersReducedMotion) return;
  autoTimer = setInterval(nextSlide, AUTOPLAY_MS);
}
restartAutoplay();

/* Pause autoplay on hover */
track.addEventListener('mouseenter', () => clearInterval(autoTimer));
track.addEventListener('mouseleave', restartAutoplay);

/* Touch swipe for reviews (mobile) */
let touchStartX = 0;
track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
track.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) (dx < 0 ? nextSlide : prevSlide)();
}, { passive: true });

/* ---------- Gallery lightbox ---------- */
const lightbox = $('#lightbox');
const lightboxImg = $('#lightboxImg');
const galleryItems = $$('.gallery__item');
let lbIndex = 0;
const lbImages = galleryItems.map((item) => item.dataset.src);

function openLightbox(i) {
  lbIndex = i;
  showLbImage();
  lightbox.hidden = false;
  requestAnimationFrame(() => lightbox.classList.add('is-open'));
  document.body.style.overflow = 'hidden';
}

function showLbImage() {
  lightboxImg.style.opacity = '0';
  const src = lbImages[lbIndex];
  const img = new Image();
  img.onload = () => {
    lightboxImg.src = src;
    lightboxImg.alt = galleryItems[lbIndex].querySelector('img').alt;
    lightboxImg.style.transition = 'opacity .4s';
    lightboxImg.style.opacity = '1';
  };
  img.src = src;
}

function closeLightbox() {
  lightbox.classList.remove('is-open');
  document.body.style.overflow = '';
  setTimeout(() => { lightbox.hidden = true; }, 450);
}

galleryItems.forEach((item, i) => item.addEventListener('click', () => openLightbox(i)));
$('#lightboxClose').addEventListener('click', closeLightbox);
$('#lightboxPrev').addEventListener('click', () => { lbIndex = (lbIndex - 1 + lbImages.length) % lbImages.length; showLbImage(); });
$('#lightboxNext').addEventListener('click', () => { lbIndex = (lbIndex + 1) % lbImages.length; showLbImage(); });
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

document.addEventListener('keydown', (e) => {
  if (lightbox.hidden) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') $('#lightboxPrev').click();
  if (e.key === 'ArrowRight') $('#lightboxNext').click();
});

/* ---------- Appointment form ---------- */
const form = $('#appointmentForm');
const formSuccess = $('#formSuccess');
const formError = $('#formError');
const submitBtn = $('#submitBtn');

const phoneInput = $('#fPhone');
phoneInput.addEventListener('input', () => {
  let digits = phoneInput.value.replace(/\D/g, '');
  if (digits.startsWith('8')) digits = '7' + digits.slice(1);
  if (digits && !digits.startsWith('7')) digits = '7' + digits;
  digits = digits.slice(0, 11);
  let out = '';
  if (digits.length > 0) out = '+7';
  if (digits.length > 1) out += ' (' + digits.slice(1, 4);
  if (digits.length >= 4) out += ') ' + digits.slice(4, 7);
  if (digits.length >= 7) out += '-' + digits.slice(7, 9);
  if (digits.length >= 9) out += '-' + digits.slice(9, 11);
  phoneInput.value = out;
});

function setInvalid(field, invalid) {
  field.closest('.form__field').classList.toggle('is-invalid', invalid);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  formError.textContent = '';

  const name = $('#fName');
  const service = $('#fService');
  const comment = $('#fComment');
  const phoneDigits = phoneInput.value.replace(/\D/g, '');

  let ok = true;
  setInvalid(name, name.value.trim().length < 2);
  setInvalid(phoneInput, phoneDigits.length !== 11);
  setInvalid(service, !service.value);
  if (name.value.trim().length < 2) ok = false;
  if (phoneDigits.length !== 11) ok = false;
  if (!service.value) ok = false;

  if (!ok) {
    formError.textContent = 'Пожалуйста, заполните имя, телефон и выберите услугу.';
    return;
  }

  submitBtn.disabled = true;
  submitBtn.querySelector('.btn__text').textContent = 'Отправляем…';

  /* Simulated submit — replace with fetch() to your backend */
  setTimeout(() => {
    submitBtn.disabled = false;
    submitBtn.querySelector('.btn__text').textContent = 'Записаться на приём';
    form.hidden = true;
    formSuccess.hidden = false;
  }, 900);
});

$$('#appointmentForm input, #appointmentForm textarea, #appointmentForm select').forEach((el) =>
  el.addEventListener('input', () => {
    setInvalid(el, false);
    if (formError.textContent) formError.textContent = '';
  })
);

$('#resetForm').addEventListener('click', () => {
  form.reset();
  formSuccess.hidden = true;
  form.hidden = false;
});

/* ---------- Price calculator ---------- */
const calcChecks = $$('.calc-item__check');
const calcTotalEl = $('#calcTotal');
const calcCountEl = $('#calcCount');
const calcBreakdown = $('#calcBreakdown');
const calcCta = $('#calcCta');
const calcReset = $('#calcReset');
const commentInput = $('#fComment');

const fmtPrice = (n) => n.toLocaleString('ru-RU') + ' ₽';

function getQtyFor(check) {
  const wrap = check.closest('.calc-item--qty');
  if (!wrap) return 1;
  const valEl = wrap.querySelector('.calc-qty__val');
  return valEl ? parseInt(valEl.textContent, 10) : 1;
}

function recalc() {
  let total = 0;
  let count = 0;
  const lines = [];
  const selected = [];

  calcChecks.forEach((check) => {
    if (!check.checked) return;
    const name = check.dataset.name;
    const price = parseInt(check.dataset.price, 10);
    const qty = getQtyFor(check);
    const sum = price * qty;
    total += sum;
    count += qty;
    lines.push({ name: qty > 1 ? `${name} × ${qty}` : name, sum });
    selected.push(name + (qty > 1 ? ` ×${qty}` : ''));
  });

  calcTotalEl.textContent = fmtPrice(total);
  calcCountEl.textContent = `Выбрано позиций: ${count}`;

  calcBreakdown.innerHTML = lines
    .map((l) => `<li><span>${l.name}</span><strong>${fmtPrice(l.sum)}</strong></li>`)
    .join('');

  calcCta.dataset.summary = selected.join(', ');
  calcTotalEl.classList.remove('is-bump');
  void calcTotalEl.offsetWidth;
  calcTotalEl.classList.add('is-bump');
}

/* Qty steppers */
$$('.calc-qty__btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const qty = btn.closest('.calc-qty');
    const valEl = qty.querySelector('.calc-qty__val');
    let val = parseInt(valEl.textContent, 10) + parseInt(btn.dataset.dir, 10);
    val = Math.max(1, Math.min(20, val));
    valEl.textContent = val;
    recalc();
  });
});

calcChecks.forEach((check) => {
  check.addEventListener('change', () => {
    check.closest('.calc-item').classList.toggle('is-checked', check.checked);
    recalc();
  });
});

calcReset.addEventListener('click', () => {
  calcChecks.forEach((c) => { c.checked = false; c.closest('.calc-item').classList.remove('is-checked'); });
  $$('.calc-qty__val').forEach((v) => { v.textContent = '1'; });
  recalc();
});

/* Prefill appointment comment with calculator selection */
calcCta.addEventListener('click', () => {
  const summary = calcCta.dataset.summary;
  if (summary && !commentInput.value.trim()) {
    commentInput.value = 'Интересуют услуги: ' + summary;
    commentInput.dispatchEvent(new Event('input', { bubbles: true }));
  }
});

recalc();

/* Smooth anchor offset for fixed header */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const target = document.querySelector(a.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  const y = target.getBoundingClientRect().top + window.scrollY - 70;
  window.scrollTo({ top: y, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
});
