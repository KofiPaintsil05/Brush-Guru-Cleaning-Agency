/* Brush Guru account UI.
   This frontend expects the future Express API:
   POST /api/auth/register, POST /api/auth/login, GET /api/auth/me,
   POST /api/auth/logout, GET /api/bookings/my
*/

/* ============================================================
   Brush Guru — main.js
   ============================================================ */

/* ---------- 1. Cleaning quotes (used for "Get a Free Quote" +
   contact form thank-you alerts) ---------- */
const CLEANING_QUOTES = [
  "\"A clean space is a canvas for a clear mind.\" — Brush Guru",
  "\"Cleanliness is not a chore; it is the quiet luxury of everyday life.\"",
  "\"A spotless home doesn't just shine — it lifts the spirit of everyone in it.\"",
  "\"The merit of cleaning is measured not in hours, but in the peace it restores.\"",
  "\"Order in your surroundings creates order in your thoughts.\"",
  "\"A clean environment is the foundation of health, focus, and happiness.\"",
  "\"We don't just remove dust — we make room for fresh beginnings.\"",
  "\"Clean today, breathe easier tomorrow.\"",
  "\"A polished space tells the world you value what happens inside it.\"",
  "\"Great living starts with great cleaning.\" — The Guru"
];

const randomQuote = () => CLEANING_QUOTES[Math.floor(Math.random() * CLEANING_QUOTES.length)];

/* ---------- 2. Navbar: shrink + blur on scroll ---------- */
const navbar = document.getElementById('navbar');
const setNavState = () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
};
window.addEventListener('scroll', setNavState, { passive: true });
setNavState();

/* ---------- 3. Mobile hamburger menu ---------- */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', open);
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

/* ---------- 4. Scroll-reveal animations ---------- */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ---------- 5. Animated hero counters ---------- */
const animateCounter = el => {
  const target = +el.dataset.count;
  const duration = 1600;
  const start = performance.now();
  const tick = now => {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString();
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.6 });
document.querySelectorAll('.stat-num').forEach(c => counterObserver.observe(c));

/* ---------- 6. Active nav link on scroll ---------- */
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-link');
if (sections.length) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAnchors.forEach(a =>
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => sectionObserver.observe(s));
}

/* ---------- 7. Footer year ---------- */
document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- 8. "Get a Free Quote" buttons → random quote alert ---------- */
document.querySelectorAll('.quote-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    alert('✨ Quote of the Moment\n\n' + randomQuote());
    /* default navigation to contact.html continues after the alert */
  });
});

/* ---------- 9. Booking modal ---------- */
const bookingModal  = document.getElementById('bookingModal');
const bookingForm   = document.getElementById('bookingForm');
const bkServiceSel  = document.getElementById('bk-service');
const dateInput     = document.getElementById('bk-date');
if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

const openBooking = service => {
  if (service) bkServiceSel.value = service;
  bookingModal.classList.add('open');
  bookingModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
};
const closeBooking = () => {
  bookingModal.classList.remove('open');
  bookingModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
};

document.querySelectorAll('.service-link, .open-booking').forEach(el => {
  el.addEventListener('click', () => openBooking(el.dataset.service));
});
document.getElementById('modalClose').addEventListener('click', closeBooking);
bookingModal.addEventListener('click', e => { if (e.target === bookingModal) closeBooking(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && bookingModal.classList.contains('open')) closeBooking();
});

if (bookingForm) {
  const bkRules = {
    'bk-name':    v => v.trim().length >= 2,
    'bk-phone':   v => /^[\d\s()+-]{7,20}$/.test(v.trim()),
    'bk-email':   v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    'bk-service': v => v.trim() !== '',
    'bk-date':    v => v && new Date(v) >= new Date(new Date().toDateString()),
    'bk-time':    v => v.trim() !== '',
    'bk-notes':   v => v.trim().length <= 500
  };
  const bkValidate = name => {
    const input = bookingForm.querySelector(`[name="${name}"]`);
    const wrap  = bookingForm.querySelector(`[data-field="${name}"]`);
    const ok    = bkRules[name](input.value);
    wrap.classList.toggle('error', !ok);
    return ok;
  };
  Object.keys(bkRules).forEach(name => {
    const input = bookingForm.querySelector(`[name="${name}"]`);
    input.addEventListener('blur', () => bkValidate(name));
    input.addEventListener('input', () => {
      const wrap = bookingForm.querySelector(`[data-field="${name}"]`);
      if (wrap.classList.contains('error')) bkValidate(name);
    });
  });

  bookingForm.addEventListener('submit', e => {
    e.preventDefault();
    const allValid = Object.keys(bkRules).map(bkValidate).every(Boolean);
    if (!allValid) {
      const firstErr = bookingForm.querySelector('.field.error input, .field.error select');
      if (firstErr) firstErr.focus();
      return;
    }
    /* Save booking locally so the data persists between visits */
    const booking = Object.fromEntries(new FormData(bookingForm).entries());
    booking.savedAt = new Date().toISOString();
    const saved = JSON.parse(localStorage.getItem('bg-bookings') || '[]');
    saved.push(booking);
    localStorage.setItem('bg-bookings', JSON.stringify(saved));

    const name = booking['bk-name'].trim().split(' ')[0];
    alert(`✅ Booking Saved!\n\nThank you, ${name}! Your ${booking['bk-service']} booking for ${booking['bk-date']} (${booking['bk-time']}) has been saved.\n\nOur team will call you shortly to confirm.`);
    bookingForm.reset();
    closeBooking();
  });
}

/* ---------- 10. Gallery lightbox ---------- */
const lightbox    = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
if (lightbox) {
  document.querySelectorAll('.gallery-item img').forEach(img => {
    img.addEventListener('click', () => {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  });
  const closeLightbox = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };
  lightbox.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
  });
}

/* ---------- 11. Contact form validation + quote alert ---------- */
const form = document.getElementById('contactForm');
if (form) {
  const rules = {
    name:    v => v.trim().length >= 2,
    phone:   v => /^[\d\s()+-]{7,20}$/.test(v.trim()),
    email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    service: v => v.trim() !== '',
    date:    v => !v || new Date(v) >= new Date(new Date().toDateString()),
    message: v => v.trim().length >= 10
  };
  const validateField = name => {
    const input = form.querySelector(`[name="${name}"]`);
    const wrap  = form.querySelector(`[data-field="${name}"]`);
    const ok    = rules[name](input.value);
    wrap.classList.toggle('error', !ok);
    return ok;
  };
  Object.keys(rules).forEach(name => {
    const input = form.querySelector(`[name="${name}"]`);
    input.addEventListener('blur', () => validateField(name));
    input.addEventListener('input', () => {
      const wrap = form.querySelector(`[data-field="${name}"]`);
      if (wrap.classList.contains('error')) validateField(name);
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const allValid = Object.keys(rules).map(validateField).every(Boolean);
    const success = document.getElementById('formSuccess');

    if (allValid) {
      const name = form.querySelector('[name="name"]').value.trim().split(' ')[0];
      alert(`🙏 Thank you, ${name}!\n\nYour request has been sent successfully. We'll be in touch within one business day.\n\n✨ Quote of the moment:\n${randomQuote()}`);
      success.classList.add('show');
      form.reset();
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => success.classList.remove('show'), 6000);
    } else {
      success.classList.remove('show');
      const firstErr = form.querySelector('.field.error input, .field.error select, .field.error textarea');
      if (firstErr) firstErr.focus();
    }
  });
}


