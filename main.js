const hdr = document.getElementById('hdr');
const onScroll = () => hdr.classList.toggle('solid', scrollY > 40);
onScroll(); addEventListener('scroll', onScroll, { passive: true });
const menu = document.getElementById('menu'), burger = document.getElementById('burger');
const setMenu = o => { menu.classList.toggle('open', o); menu.setAttribute('aria-hidden', !o); burger.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; };
burger.onclick = () => setMenu(true); document.getElementById('close').onclick = () => setMenu(false);
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

// WhatsApp button: hidden over hero / contact blocks / footer and whenever a button sits under it
const wa = document.querySelector('.wa'), seen = new Set();
if (wa) {
  const btns = [...document.querySelectorAll('main .pill,.chip,.sort,.gal__nav,.pc__more,.cf__btn')];
  const overBtn = () => { const a = wa.getBoundingClientRect(), m = 12; return btns.some(e => { const r = e.getBoundingClientRect(); return r.width && r.left < a.right + m && r.right > a.left - m && r.top < a.bottom + m && r.bottom > a.top - m; }); };
  let raf = 0; const upd = () => { raf = 0; wa.classList.toggle('hide', seen.size > 0 || overBtn()); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); addEventListener('resize', upd);
  const wo = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); upd(); });
  document.querySelectorAll('.hero,.js-nowa,.ftr').forEach(el => wo.observe(el)); upd();
}

// Category page: sort
const grid = document.querySelector('[data-grid]'), sort = document.querySelector('.sort');
if (grid && sort) {
  const items = [...grid.children];
  sort.onchange = () => {
    const v = sort.value, key = el => +el.dataset.price || (v === 'asc' ? Infinity : -1);
    const list = v === 'default' ? items.slice().sort((a, b) => a.dataset.i - b.dataset.i) : items.slice().sort((a, b) => v === 'asc' ? key(a) - key(b) : key(b) - key(a));
    list.forEach(el => grid.appendChild(el));
  };
}

// Property gallery + lightbox
const gal = document.querySelector('[data-gal]');
if (gal) {
  const srcs = JSON.parse(gal.dataset.gal), big = JSON.parse(gal.dataset.big); let i = 0;
  const main = gal.querySelector('.gal__main img'), cnt = gal.querySelector('.gal__count'), th = [...document.querySelectorAll('.thumbs button')];
  const lb = document.querySelector('.lb'), lbi = lb.querySelector('img'), lbc = lb.querySelector('.lb__c');
  const show = n => { i = (n + srcs.length) % srcs.length; main.src = srcs[i]; cnt.textContent = `${i + 1} / ${srcs.length}`; th.forEach((b, k) => b.classList.toggle('on', k === i)); if (lb.classList.contains('open')) { lbi.src = big[i]; lbc.textContent = cnt.textContent; } };
  gal.querySelector('.gal__prev')?.addEventListener('click', e => { e.stopPropagation(); show(i - 1); });
  gal.querySelector('.gal__next')?.addEventListener('click', e => { e.stopPropagation(); show(i + 1); });
  th.forEach((b, k) => b.onclick = () => show(k));
  const open = () => { lb.classList.add('open'); document.body.style.overflow = 'hidden'; show(i); };
  const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };
  gal.querySelector('.gal__main').onclick = open;
  lb.querySelector('.lb__x').onclick = close; lb.querySelector('.lb__p').onclick = () => show(i - 1); lb.querySelector('.lb__n').onclick = () => show(i + 1);
  lb.onclick = e => { if (e.target === lb) close(); };
  addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  let x0 = null; const sw = el => { el.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true }); el.addEventListener('touchend', e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) show(i + (d < 0 ? 1 : -1)); x0 = null; }); };
  sw(gal.querySelector('.gal__main')); sw(lb);
}

// chips: fade on the right only while more chips are hidden
document.querySelectorAll('.chips').forEach(c => { const f = () => c.classList.toggle('more', c.scrollWidth - c.clientWidth - c.scrollLeft > 4); f(); c.addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); const on = c.querySelector('.on'); if (on && on.offsetLeft > c.clientWidth - 80) c.scrollLeft = on.offsetLeft - 16; });
