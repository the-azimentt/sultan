(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;

  // Loader
  const done = () => setTimeout(() => body.classList.add('is-loaded'), reduce ? 0 : 900);
  document.readyState === 'complete' ? done() : addEventListener('load', done);
  setTimeout(() => body.classList.add('is-loaded'), 4000);

  // Header state + parallax + active nav
  const header = $('.site-header'), heroImg = $('.hero__background');
  const links = $$('.main-nav a');
  const bar = $('.progress span');
  $$('img').forEach(i => i.addEventListener('error', () => { i.style.visibility = 'hidden'; }));
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (heroImg && !reduce && y < innerHeight) heroImg.style.transform = `translateY(${y * 0.12}px) scale(1.06)`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  // Mobile menu
  const toggle = $('.menu-toggle');
  const setMenu = open => {
    body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  };
  toggle.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  links.forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

  // Reveal on scroll
  const rev = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      const t = e.target; t.classList.add('is-visible'); rev.unobserve(t);
      setTimeout(() => t.classList.remove('reveal', 'is-visible'), reduce ? 0 : 1000);
    }
  }), { threshold: 0.12 });
  $$('.reveal').forEach(el => rev.observe(el));

  // Custom cursor + magnetic buttons
  if (matchMedia('(pointer: fine)').matches && !reduce) {
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    let mx = 0, my = 0, rx = 0, ry = 0;
    addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx - 2.5}px,${my - 2.5}px)`;
    });
    (function loop() {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      const s = ring.classList.contains('is-hovering') ? 27 : 17;
      ring.style.transform = `translate(${rx - s}px,${ry - s}px)`;
      requestAnimationFrame(loop);
    })();
    $$('a, button, summary, input, select, textarea, .grade-frame').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-hovering'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-hovering'));
    });
    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px,${(e.clientY - r.top - r.height / 2) * 0.2}px)`;
      });
      el.addEventListener('mouseleave', () => (el.style.transform = ''));
    });
  }

  // Project filters
  const cards = $$('.project-card'), fbtn = $$('.filters button');
  fbtn.forEach(b => b.addEventListener('click', () => {
    fbtn.forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); });
    cards.forEach(c => {
      const show = b.dataset.filter === 'all' || c.dataset.category === b.dataset.filter;
      c.hidden = !show;
      c.classList.remove('is-filtered-in', 'reveal');
      if (show) { void c.offsetWidth; c.classList.add('is-filtered-in'); }
    });
  }));

  // Case study modal
  const projects = {
    ridgeline: ['Commercial · 2025', 'Built for the Wild', 'A 60-second brand film cut to the rhythm of boots on gravel, with natural sound carrying the story. Delivered in 16:9, 9:16 and 15s cutdowns.', ['Editing', 'Color', 'Sound', 'Cutdowns']],
    neon: ['Music video · 2025', 'Neon Renegade', 'A night-ride performance piece edited on the beat, with high-contrast neon grading and layered sound design.', ['Editing', 'Color', 'VFX titles']],
    lastlight: ['Short film · 2024', 'Before the Last Light', 'A quiet road-trip drama. The edit leans on silence and long takes, finished with a warm dusk grade.', ['Narrative edit', 'Grade', 'Mix']],
    ironhorse: ['Campaign · 2024', 'No Quiet Roads', 'A launch campaign for a motorcycle maker: one hero film and twelve social edits from the same footage.', ['Editing', 'Social', 'Mastering']],
    dust: ['Live session · 2024', 'Dust & Amplifiers', 'A three-camera live session cut for energy, with the audio remixed from multitrack stems.', ['Multicam', 'Audio mix', 'Color']],
    wayhome: ['Documentary · 2023', 'The Long Way Home', 'A 40-minute documentary shaped from 60 hours of interviews and landscape footage.', ['Story edit', 'Archive', 'Finishing']]
  };
  const modal = $('#case-modal'), reel = $('#reel-modal');
  const open = d => { d.showModal(); };
  $$('.project-open').forEach(b => b.addEventListener('click', () => {
    const p = projects[b.dataset.project]; if (!p) return;
    $('#case-meta').textContent = p[0]; $('#case-title').textContent = p[1]; $('#case-text').textContent = p[2];
    $('#case-tags').innerHTML = p[3].map(t => `<li>${t}</li>`).join('');
    open(modal);
  }));
  $('[data-showreel]').addEventListener('click', () => open(reel));
  $$('dialog').forEach(d => {
    d.addEventListener('click', e => {
      const r = d.getBoundingClientRect();
      const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (outside || e.target.closest('[data-close]')) d.close();
    });
  });

  // Color grade slider
  const frame = $('.grade-frame'), range = $('.grade-range');
  range.addEventListener('input', () => frame.style.setProperty('--grade', range.value + '%'));

  // Counters
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
    const step = t => {
      const k = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + (k === 1 ? suf : '');
      if (k < 1) requestAnimationFrame(step);
    };
    reduce ? (el.textContent = end + suf) : requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  // Testimonials
  const quotes = $$('.quote-slider blockquote'), dots = $$('.quote-dots button');
  let qi = 0, timer;
  const showQ = i => {
    qi = i;
    quotes.forEach((q, n) => q.classList.toggle('is-active', n === i));
    dots.forEach((d, n) => d.classList.toggle('is-active', n === i));
  };
  const auto = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => showQ((qi + 1) % quotes.length), 6000); };
  dots.forEach((d, n) => d.addEventListener('click', () => { showQ(n); auto(); }));
  auto();

  // FAQ: one open at a time
  const det = $$('.faq__list details');
  det.forEach(d => d.addEventListener('toggle', () => d.open && det.forEach(o => o !== d && (o.open = false))));

  // Contact form -> mailto draft
  const form = $('#contact-form'), status = $('.form-status');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form);
    const bad = ['name', 'email', 'message'].filter(k => !String(f.get(k)).trim() || (k === 'email' && !/^\S+@\S+\.\S+$/.test(f.get(k))));
    ['name', 'email', 'message'].forEach(k => form.elements[k].classList.toggle('is-invalid', bad.includes(k)));
    if (bad.length) { status.textContent = 'Please fill in the highlighted fields.'; return; }
    const subj = encodeURIComponent(`${f.get('service')} — ${f.get('name')}`);
    const msg = encodeURIComponent(`${f.get('message')}\n\nFrom: ${f.get('name')} <${f.get('email')}>`);
    location.href = `mailto:hello@highnooncuts.com?subject=${subj}&body=${msg}`;
    status.textContent = 'Opening your email app…';
  });

  $('#year').textContent = new Date().getFullYear();
})();
