/* Projekt EWA – menu, neurónová sieť v hlavičke, animácie pri scrollovaní */
document.documentElement.classList.add('js');

// mobilné menu
const nav = document.querySelector('.nav');
const burger = document.querySelector('.burger');
if (burger && nav) {
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
  });
}

// zvukové vlny – rôzne výšky a oneskorenia
document.querySelectorAll('[data-wave]').forEach(el => {
  const n = +el.dataset.wave || 30;
  for (let i = 0; i < n; i++) {
    const b = document.createElement('i');
    b.style.animationDelay = (i * 0.06) + 's';
    b.style.height = (25 + Math.abs(Math.sin(i * 0.9)) * 75) + '%';
    el.appendChild(b);
  }
});

// neurónová sieť – mätové uzly ako na ikone aplikácie
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('canvas.net').forEach(cv => {
  const ctx = cv.getContext('2d');
  const host = cv.parentElement;
  let W, H, pts = [], mouse = { x: -999, y: -999 }, visible = true;
  function size() {
    const d = devicePixelRatio || 1;
    W = cv.offsetWidth; H = cv.offsetHeight;
    cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(110, W * H / 14000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: 1.5 + Math.random() * 2.5 }));
  }
  function draw() {
    if (visible) {
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 150) { ctx.strokeStyle = `rgba(164,91,255,${(1 - d / 150) * .45})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      for (const p of pts) {
        const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y), hot = dm < 160;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + (hot ? 2 : 0), 0, 7);
        ctx.fillStyle = hot ? '#66FFCC' : 'rgba(102,255,204,.75)';
        ctx.shadowColor = '#66FFCC'; ctx.shadowBlur = hot ? 18 : 8; ctx.fill(); ctx.shadowBlur = 0;
        if (hot) { ctx.strokeStyle = `rgba(102,255,204,${(1 - dm / 160) * .6})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
    }
    if (!reduce) requestAnimationFrame(draw);
  }
  size(); draw();
  addEventListener('resize', size);
  host.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  host.addEventListener('mouseleave', () => { mouse.x = mouse.y = -999; });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(cv);
});

// postupné zobrazovanie sekcií
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12 });
document.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });

// kontaktný formulár – v náhľade otvorí e-mail s vyplnenou správou
const form = document.querySelector('form[data-mailto]');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form);
    const lines = [...f.entries()].filter(([k]) => k !== 'note').map(([k, v]) => `${form.querySelector(`[name="${k}"]`).dataset.label}: ${v}`);
    const body = lines.join('\n') + '\n\n' + (f.get('note') || '');
    location.href = `mailto:${form.dataset.mailto}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(body)}`;
  });
}
