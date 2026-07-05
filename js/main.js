document.documentElement.classList.remove('no-js');

const preferReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- Preloader ---
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    preloader.classList.add('hidden');
    setTimeout(() => { preloader.style.display = 'none'; }, 700);
  }
});

// --- Custom Cursor ---
if (!preferReduceMotion && window.matchMedia('(pointer: fine)').matches) {
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  });

  function cursorLoop() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(cursorLoop);
  }
  cursorLoop();

  const hoverTargets = 'a, button, input, textarea, select, .card';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverTargets)) {
      dot.classList.add('hover');
      ring.classList.add('hover');
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverTargets)) {
      dot.classList.remove('hover');
      ring.classList.remove('hover');
    }
  });
}

// --- Typed Effect ---
const typedEl = document.getElementById('typed');
if (typedEl && !preferReduceMotion) {
  const phrases = [
    'Café de especialidad tostado con alma.',
    'Donde cada taza cuenta una historia.',
    'Hecho a mano, con granos de origen.',
    'Tu nuevo rincón favorito de la ciudad.'
  ];
  let pIndex = 0, cIndex = 0, deleting = false;

  function typeLoop() {
    const current = phrases[pIndex];
    cIndex = deleting ? cIndex - 1 : cIndex + 1;
    typedEl.textContent = current.substring(0, cIndex);

    let delay = deleting ? 30 : 70;
    if (!deleting && cIndex === current.length) { delay = 2000; deleting = true; }
    else if (deleting && cIndex === 0) { deleting = false; pIndex = (pIndex + 1) % phrases.length; delay = 500; }
    setTimeout(typeLoop, delay);
  }
  typeLoop();
} else if (typedEl) {
  typedEl.textContent = 'Café de especialidad tostado con alma.';
}

// --- Intersection Observer for Reveal ---
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// --- Split Text ---
document.querySelectorAll('.split-text').forEach(title => {
  const words = title.textContent.trim().split(/\s+/);
  title.innerHTML = words.map(w => `<span class="word"><span>${w}</span></span>`).join(' ');
  revealObserver.observe(title);
});

// --- Counters ---
if (!preferReduceMotion) {
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const duration = 1800;
      const start = performance.now();

      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(eased * target);
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }
      requestAnimationFrame(tick);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.6 });

  document.querySelectorAll('[data-count]').forEach(el => countObserver.observe(el));
} else {
  document.querySelectorAll('[data-count]').forEach(el => {
    el.textContent = el.dataset.count;
  });
}

// --- Spotlight Effect on Cards ---
document.querySelectorAll('.spotlight').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

// --- Magnetic Buttons ---
if (window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.magnetic').forEach(el => {
    const strength = 0.3;
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });
}

// --- Nav Scroll Effect ---
const header = document.querySelector('.header');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (y > 80) { header.classList.add('scrolled'); }
  else { header.classList.remove('scrolled'); }
  lastScroll = y;
}, { passive: true });

// --- Mobile Menu Toggle ---
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', !isOpen);
    navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-label', isOpen ? 'Abrir menú de navegación' : 'Cerrar menú de navegación');
    document.body.style.overflow = isOpen ? '' : 'hidden';
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('open');
      navToggle.setAttribute('aria-label', 'Abrir menú de navegación');
      document.body.style.overflow = '';
    });
  });

  document.addEventListener('click', e => {
    if (navMenu.classList.contains('open') &&
        !navMenu.contains(e.target) &&
        !navToggle.contains(e.target)) {
      navToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('open');
      navToggle.setAttribute('aria-label', 'Abrir menú de navegación');
      document.body.style.overflow = '';
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) {
      navToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('open');
      navToggle.setAttribute('aria-label', 'Abrir menú de navegación');
      document.body.style.overflow = '';
      navToggle.focus();
    }
  });
}

// --- Form Validation ---
const form = document.getElementById('reservationForm');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const date = document.getElementById('date');
    const time = document.getElementById('time');
    const guests = document.getElementById('guests');

    let valid = true;
    [name, email, date, time, guests].forEach(field => {
      field.style.borderColor = '';
    });

    if (!name.value.trim()) { valid = false; name.style.borderColor = '#ef4444'; }
    if (!email.value.trim() || !email.validity.valid) { valid = false; email.style.borderColor = '#ef4444'; }
    if (!date.value) { valid = false; date.style.borderColor = '#ef4444'; }
    if (!time.value) { valid = false; time.style.borderColor = '#ef4444'; }
    if (!guests.value) { valid = false; guests.style.borderColor = '#ef4444'; }

    if (valid) {
      const btn = form.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.textContent = '¡Reservado!';
      btn.style.pointerEvents = 'none';
      setTimeout(() => {
        btn.textContent = original;
        btn.style.pointerEvents = '';
        form.reset();
      }, 2500);
    }
  });
}

// --- Parallax Hero Background ---
if (!preferReduceMotion) {
  const hero = document.querySelector('.hero');
  if (hero) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      const maxTranslate = 60;
      hero.style.setProperty('--parallax-y', Math.min(scrollY * 0.12, maxTranslate) + 'px');
    }, { passive: true });
  }
}

// --- SVG Draw Animation on Scroll ---
if (!preferReduceMotion) {
  const plantImg = document.querySelector('.story-image-frame img');
  if (plantImg) {
    const plantObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          plantImg.style.opacity = '0';
          plantImg.style.transform = 'scale(0.9)';
          plantImg.style.transition = 'opacity 1.2s var(--ease), transform 1.2s var(--ease)';
          requestAnimationFrame(() => {
            plantImg.style.opacity = '1';
            plantImg.style.transform = 'scale(1)';
          });
          plantObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    plantObserver.observe(plantImg);
  }
}

// --- Nav Link Active State on Scroll ---
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');
if (sections.length && navLinks.length) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.style.color = '';
        });
        const activeLink = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (activeLink) {
          activeLink.style.color = 'var(--brand3)';
        }
      }
    });
  }, { threshold: 0.3, rootMargin: '-80px 0px 0px 0px' });

  sections.forEach(section => navObserver.observe(section));
}

// --- Scroll to Top ---
const scrollTopBtn = document.getElementById('scrollTop');
if (scrollTopBtn) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 600) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  }, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// --- Set min date on date input ---
const dateInput = document.getElementById('date');
if (dateInput) {
  const today = new Date().toISOString().split('T')[0];
  dateInput.setAttribute('min', today);

  const todayDate = new Date();
  const tomorrow = new Date(todayDate);
  tomorrow.setDate(todayDate.getDate() + 1);
  dateInput.value = tomorrow.toISOString().split('T')[0];
}

// --- Pause marquee on reduced motion ---
if (preferReduceMotion) {
  document.querySelectorAll('.marquee-track').forEach(el => {
    el.style.animation = 'none';
  });
}