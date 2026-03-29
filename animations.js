/* ===== KAURA DETAILING - GLOBAL ANIMATIONS JS ===== */

const isMobile = window.innerWidth < 768 || ('ontouchstart' in window);

// Scroll progress bar
(function () {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const pct = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
    bar.style.width = pct + '%';
  }, { passive: true });
})();

// Particle canvas — fewer particles + no line drawing on mobile
(function () {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  // Skip particles entirely on very small/low-end devices
  if (isMobile && window.innerWidth < 480) {
    canvas.style.display = 'none';
    return;
  }

  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 200);
  });

  // Fewer particles on mobile to save CPU/battery
  const COUNT = isMobile ? 20 : 55;
  const LINE_DIST = isMobile ? 0 : 120; // no connecting lines on mobile

  const particles = [];
  for (let i = 0; i < COUNT; i++) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.6 + 0.4,
      dx: (Math.random() - 0.5) * (isMobile ? 0.25 : 0.4),
      dy: (Math.random() - 0.5) * (isMobile ? 0.25 : 0.4),
      alpha: Math.random() * 0.45 + 0.15
    });
  }

  // Pause animation when tab is hidden (saves battery)
  let paused = false;
  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    if (!paused) requestAnimationFrame(draw);
  });

  function draw() {
    if (paused) return;
    ctx.clearRect(0, 0, W, H);

    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(20,184,166,${p.alpha})`;
      ctx.fill();
      p.x += p.dx;
      p.y += p.dy;
      if (p.x < 0 || p.x > W) p.dx *= -1;
      if (p.y < 0 || p.y > H) p.dy *= -1;
    });

    // Connecting lines — desktop only
    if (LINE_DIST > 0) {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < LINE_DIST) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(20,184,166,${0.08 * (1 - dist / LINE_DIST)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
    }

    requestAnimationFrame(draw);
  }
  draw();
})();

// Scroll reveal with IntersectionObserver
(function () {
  const els = document.querySelectorAll('.reveal, .stagger');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08 }); // lower threshold so items trigger earlier on small screens
  els.forEach(el => io.observe(el));
})();

// Stat counter animation
(function () {
  const stats = document.querySelectorAll('[data-count]');
  if (!stats.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const duration = 1600;
      const start = performance.now();
      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        el.textContent = prefix + Math.round(ease * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      io.unobserve(el);
    });
  }, { threshold: 0.4 });
  stats.forEach(el => io.observe(el));
})();

// Parallax on hero — desktop only (iOS breaks with background-attachment:fixed)
(function () {
  if (isMobile) return; // skip entirely on touch/mobile
  const hero = document.querySelector('.hero-parallax');
  if (!hero) return;
  window.addEventListener('scroll', () => {
    hero.style.backgroundPositionY = `calc(50% + ${window.scrollY * 0.25}px)`;
  }, { passive: true });
})();
