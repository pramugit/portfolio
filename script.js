// ---------- preloader ----------
const preloader = document.getElementById('preloader');
document.body.style.overflow = 'hidden';

// network/particle animation — evokes cloud + data connections
const preloaderCanvas = document.getElementById('preloaderCanvas');
let networkRAF = null;

if (preloaderCanvas) {
  const ctx = preloaderCanvas.getContext('2d');
  let w, h, particles;

  function sizeCanvas() {
    w = preloaderCanvas.width = preloaderCanvas.offsetWidth * devicePixelRatio;
    h = preloaderCanvas.height = preloaderCanvas.offsetHeight * devicePixelRatio;
  }

  function makeParticles() {
    const count = Math.min(70, Math.floor((w * h) / 45000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
    }));
  }

  sizeCanvas();
  makeParticles();
  window.addEventListener('resize', () => { sizeCanvas(); makeParticles(); });

  const linkDist = 140 * devicePixelRatio;

  function drawNetwork() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    });
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < linkDist) {
          ctx.strokeStyle = `rgba(201,161,90,${0.16 * (1 - dist / linkDist)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    particles.forEach(p => {
      ctx.fillStyle = 'rgba(201,161,90,0.55)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.6 * devicePixelRatio, 0, Math.PI * 2);
      ctx.fill();
    });
    networkRAF = requestAnimationFrame(drawNetwork);
  }
  drawNetwork();
}

window.addEventListener('load', () => {
  setTimeout(() => {
    preloader.classList.add('is-hidden');
    document.body.style.overflow = '';
    if (networkRAF) cancelAnimationFrame(networkRAF);
  }, 2400);
});

// ---------- nav scroll state ----------
const nav = document.getElementById('siteNav');
const progressBar = document.getElementById('progressBar');

function onScroll(){
  nav.classList.toggle('is-scrolled', window.scrollY > 40);
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = pct + '%';
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- mobile menu ----------
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');

navToggle.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('is-open');
  navToggle.classList.toggle('is-open', open);
  navToggle.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
});

mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('is-open');
    navToggle.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', false);
    document.body.style.overflow = '';
  });
});

// ---------- reveal on scroll ----------
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

revealEls.forEach((el, i) => {
  el.style.transitionDelay = (i % 6) * 60 + 'ms';
  io.observe(el);
});

// ---------- custom cursor ----------
const cursorDot = document.getElementById('cursorDot');
const isTouch = window.matchMedia('(hover: none)').matches;

if (!isTouch && cursorDot) {
  let mouseX = 0, mouseY = 0, curX = 0, curY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.classList.add('is-active');
  });

  function animateCursor() {
    curX += (mouseX - curX) * 0.18;
    curY += (mouseY - curY) * 0.18;
    cursorDot.style.transform = `translate(${curX}px, ${curY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  const hoverTargets = document.querySelectorAll('a, button, .work-card, .chips span');
  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => cursorDot.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => cursorDot.classList.remove('is-hover'));
  });
}

// ---------- magnetic buttons ----------
if (!isTouch) {
  document.querySelectorAll('.btn:not(.btn--icon)').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.4}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0)';
    });
  });
}

// ---------- tilt: work cards ----------
if (!isTouch) {
  document.querySelectorAll('.work-card').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform =
        `perspective(700px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 4).toFixed(2)}deg) translateY(-4px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'perspective(700px) rotateX(0) rotateY(0) translateY(0)';
    });
  });
}

// ---------- hero photo parallax ----------
const heroImage = document.querySelector('.hero__image img');
if (!isTouch && heroImage) {
  document.querySelector('.hero').addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 20;
    heroImage.style.transform = `scale(1.16) translate(${-x}px, ${-y}px)`;
  });
}
