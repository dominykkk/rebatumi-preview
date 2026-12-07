// reBatumi preview-3d — interface logic (separate from the 3D scene in island.js)
document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileQ = matchMedia('(max-width: 860px)');

/* ---------------- i18n (LT is in the HTML; EN here) ---------------- */
const EN = {
  skip: 'Skip to content', n_sala: 'Island', n_first: 'Ambassadori First', n_butai: 'Apartments', n_build: 'Construction', n_web: 'Webinar', n_gal: 'Gallery', n_contact: 'Contact', m_island: 'Ambassadori Island', m_site: 'reBatumi website', s_home: 'Home', s_obj: 'Properties', s_new: 'New projects', s_rent: 'Rentals', s_serv: 'Services', s_bank: 'Banks & finance', s_why: 'Why invest', s_blog: 'Blog', s_about: 'About us', s_cont: 'Contacts',
  cta_offer: 'Get an offer', menu: 'Menu', loading: 'Preparing the 3D model…', h_label: 'Ambassadori Island · Batumi', h1a: 'The island', h1b: 'changing Batumi.',
  h_p: "Georgia's largest real-estate project: 84 hectares in the sea, the first 58-storey tower and pre-sales at launch prices. We help you choose and buy an apartment — in Lithuanian.",
  cta_web: 'Webinar on 8 December', b_title: 'How the island rises', rotate: 'Rotate', scrub: 'Construction progress',
  s1y: '2026', s1: 'Land formation – 48 ha accepted', s2y: 'Oct–Nov 2026', s2: '199 piles × 65 m, parking for 300+ cars', s3y: 'Master plan', s3: '49 % green, villas, yacht club', s4y: 'Planned 2029', s4: 'Ambassadori First – 58 floors',
  disclaimer: 'Illustration based on the public master plan – not an exact project model.',
  num1: 'island and peninsulas', num2: 'of the area – parks and leisure', floors_u: 'floors', num3: 'first tower, First Tower', num4: 'apartments already bought by buyers from 40 countries',
  about_l: 'About the island', about_h1: 'A future city', about_h2: 'by the sea.',
  about_p1: 'Ambassadori Island Batumi is an artificial island and two peninsulas in the Black Sea. Mixed-use towers, private villas, hotels, shopping and entertainment centres, a yacht club and public spaces are planned here.',
  about_p2: 'Almost half of the territory is green: 49 % of the area is for parks and leisure, including a 9-hectare central park. The project is built on sustainable urbanism, green transport and energy-efficient buildings.',
  partners_h: 'Who is building the island', pa1: 'Since 2004 – hotels, a golf resort, vineyards and restaurants in Georgia.', pa2: 'Master plan and the “smart city” concept.', pa3: 'Architecture of “The Gate” tower.', pa4: 'Island engineering and construction solutions.', pa5: 'Market research and feasibility.',
  first_l: 'The first tower', first_h2: 'your new address.', first_p: 'A 58-storey tower with studios, one- and two-bedroom apartments. Inside – workspaces, resident services, restaurants, leisure and wellness areas, and a helipad on the roof.',
  of1: 'launch price – from', of2: 'down payment', of3: 'planned completion', of4: 'tax when selling after 2 years*',
  of_note: '* In Georgia, when the property is held for more than 2 years and the legal exemption applies. Prices and terms are the developer’s – please confirm before buying.',
  show_tower: 'Show the tower in 3D', apt_l: 'Apartments', apt_h1: 'Choose', apt_h2: 'your apartment.', apt_p: 'All apartments have sea and city views. We will send exact prices and availability via WhatsApp.',
  apt_t1: 'Studio', apt_t2: '1 bedroom', apt_t3: '2 bedrooms', apt_d1: 'Studio with sea and city views.', apt_d2: 'One-bedroom apartment with sea and city views.', apt_d3: 'Two-bedroom apartment with sea and city views.', get_prices: 'Get prices',
  rent_l: 'Rental income', rent_h1: 'An island that works', rent_h2: 'all year round.', rent_p: 'The tourist season is not the only source of income: the island’s infrastructure is designed to keep apartments occupied all year.',
  r1h: 'Events centre for 5,000 people', r1p: 'Concerts, international fairs and conferences – demand for accommodation beyond summer.', r2h: 'Water park and entertainment centre', r2p: 'Planned to open next to the building in 2029.', r3h: 'Tickets + accommodation', r3p: 'Ambassadori Hospitality plans to combine event tickets and apartment bookings in one system.', r4h: 'Professional rental management', r4p: 'A management team rents out and looks after your apartment – you don’t need to be in Batumi.',
  gal_l: 'Gallery', gal_p: 'Developer visualisations. Tap a photo to enlarge.', src: 'Information, visualisations and video – developer Ambassadori Island Batumi (islandambassadori.com), December 2026.',
  st_l: 'Construction', st_h1: 'Construction', st_h2: 'is under way.', st_p: 'Data from the developer’s construction reports and news. Tap a stage to see it on the 3D model.',
  tl1: 'The project moved from land formation to active construction. 48 ha of reclaimed land officially accepted.', tl2: 'All 199 piles installed and concreted – each 65 m deep. A four-storey car park for more than 300 cars completed.', tl3y: 'Next', tl3: 'Structure of the first tower – the 58-storey First Tower.', show3d: 'Show in 3D',
  web_l: 'Webinar', web_h1: 'Free webinar', web_h2: '8 December, 18:00.', web_p: 'Konstantin Salnikov will present the island concept, the first building, prices, layouts, payment terms, rental management, advantages and risks live on Google Meet. Lithuanian time.', web_btn: 'Register for free',
  f_h1: 'Get', f_h2: 'an offer.', f_p: 'Choose an apartment type and leave your contacts – we will send available apartments, prices and the payment schedule.', c_mail: 'Email', c_addr: 'Address',
  f_type: 'Apartment type', other: 'Other', f_name: 'Name', f_phone: 'WhatsApp number', f_email: 'Email', f_msg: 'Briefly about your question', f_ok: 'I agree that reBatumi may contact me about this request.', f_send: 'Send request', f_demo: 'Demo version: no data is sent anywhere.',
  e_name: 'Please enter your name.', e_phone: 'Enter a number with the country code, e.g. +370 600 00000.', e_email: 'Please check the email address.', e_ok: 'Please tick the consent box.',
  ok_h: 'Thank you!', ok_p: 'On the real site the request would open WhatsApp with your details. Nothing was sent in this demo.', ok_again: 'Fill in again',
  ftr: 'reBatumi – real estate, investment and relocation to Batumi. 20 Luka Asatiani St, Batumi.', ftr_demo: '3D model – illustration based on the public Ambassadori Island master plan. Demo version for review.',
};
const HS = {
  lt: {
    h_first: ['Pirmasis dangoraižis', 'Ambassadori First', '58 aukštai: studijos, vieno ir dviejų miegamųjų butai. Startinė kaina – nuo 2 800 USD/m², planuojamas užbaigimas – 2029 m.', '#first', 'Plačiau apie bokštą'],
    h_dome: ['Salos gale', 'Centrinis kupolas', 'Didžiausias generalinio plano statinys. Saloje planuojamas renginių centras 5 000 žmonių ir jachtklubas.', '#statybos', 'Statybų eiga'],
    h_park: ['49 % – žaluma', 'Centrinis parkas', '9 hektarų centrinis parkas. Beveik pusė salos ploto skirta parkams ir poilsiui.', '#sala', 'Apie salą'],
    h_villas: ['Pusiasaliai', 'Privačios vilos', 'Generaliniame plane – privačios vilos, viešbučiai ir viešosios erdvės prie vandens.', '#galerija', 'Žiūrėti galeriją'],
    h_yacht: ['Prie jūros', 'Jachtklubas', 'Generaliniame plane – jachtklubas ir prieplaukos jachtoms.', '#galerija', 'Žiūrėti galeriją'],
    pin: { h_first: 'Ambassadori First', h_dome: 'Kupolas', h_park: 'Parkas 9 ha', h_villas: 'Vilos', h_yacht: 'Jachtklubas' },
    floors: n => `${n} / 58 aukštų`,
  },
  en: {
    h_first: ['The first tower', 'Ambassadori First', '58 floors: studios, one- and two-bedroom apartments. Launch price from 2,800 USD/m², planned completion 2029.', '#first', 'More about the tower'],
    h_dome: ['At the island’s tip', 'Central dome', 'The largest structure of the master plan. An events centre for 5,000 people and a yacht club are planned on the island.', '#statybos', 'Construction progress'],
    h_park: ['49 % green', 'Central park', 'A 9-hectare central park. Almost half of the island is for parks and leisure.', '#sala', 'About the island'],
    h_villas: ['Peninsulas', 'Private villas', 'The master plan includes private villas, hotels and public spaces by the water.', '#galerija', 'See the gallery'],
    h_yacht: ['By the sea', 'Yacht club', 'The master plan includes a yacht club and marinas.', '#galerija', 'See the gallery'],
    pin: { h_first: 'Ambassadori First', h_dome: 'Dome', h_park: 'Park 9 ha', h_villas: 'Villas', h_yacht: 'Yacht club' },
    floors: n => `${n} / 58 floors`,
  },
};
const ARIA = { lt: { play: 'Pakartoti statybą', zin: 'Priartinti', zout: 'Atitolinti', reset: 'Pradinis vaizdas', close: 'Uždaryti', prev: 'Ankstesnė', next: 'Kita' }, en: { play: 'Replay construction', zin: 'Zoom in', zout: 'Zoom out', reset: 'Reset view', close: 'Close', prev: 'Previous', next: 'Next' } };

const LT = {}; $$('[data-i18n]').forEach(el => { LT[el.dataset.i18n] ??= el.textContent; });
let lang = 'lt';
try { const s = localStorage.getItem('rb3d-lang'); if (s === 'en') lang = 'en'; } catch {}
function setLang(l) {
  lang = l; document.documentElement.lang = l;
  $$('[data-i18n]').forEach(el => { const k = el.dataset.i18n, v = l === 'en' ? EN[k] : LT[k]; if (v != null) el.textContent = v; });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  const a = ARIA[l]; $('#bPlay').ariaLabel = a.play; $('#bZoomIn').ariaLabel = a.zin; $('#bZoomOut').ariaLabel = a.zout; $('#bReset').ariaLabel = a.reset;
  $$('.sheet__x,.lb__x').forEach(b => (b.ariaLabel = a.close)); $('.lb__prev').ariaLabel = a.prev; $('.lb__next').ariaLabel = a.next;
  renderPins(); updateFloorTag(true);
  try { localStorage.setItem('rb3d-lang', l); } catch {}
}
$$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

/* ---------------- header, progress, active section ---------------- */
const hdr = $('#hdr'), bar = $('.progress i');
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  hdr.classList.toggle('solid', y > innerHeight * .55 || mobileQ.matches && y > 40);
  bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  if (island) island.setScroll(Math.min(1, y / innerHeight));
}
addEventListener('scroll', onScroll, { passive: true });
const navLinks = $$('.nav a');
const secObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
['sala', 'first', 'butai', 'statybos', 'vebinaras'].forEach(id => secObs.observe(document.getElementById(id)));

/* ---------------- mobile menu (focus trap + Escape) ---------------- */
const burger = $('.burger'), menu = $('#menu');
let lastFocus = null;
function trap(container, e) { const f = $$('a[href],button:not([disabled]),input,textarea,[tabindex]:not([tabindex="-1"])', container).filter(x => x.offsetParent !== null); if (!f.length) return; const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
function openMenu(v) {
  burger.setAttribute('aria-expanded', String(v));
  if (v) { lastFocus = document.activeElement; menu.hidden = false; requestAnimationFrame(() => menu.classList.add('open')); document.body.style.overflow = 'hidden'; $('a', menu).focus(); }
  else { menu.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => (menu.hidden = true), 300); lastFocus && lastFocus.focus(); }
}
burger.addEventListener('click', () => openMenu(burger.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); });
menu.addEventListener('keydown', e => { if (e.key === 'Tab') trap(menu, e); });

/* ---------------- reveal + counters ---------------- */
$$('.sec .sh, .sec .split > *, .nums li, .cards li, .gal li, .tl li, .tabs').forEach(el => el.classList.add('rv'));
const rvObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rvObs.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(el => rvObs.observe(el));
const cObs = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; cObs.unobserve(e.target); const el = e.target, to = +el.dataset.count; if (reduced) return; const t0 = performance.now(); const step = n => { const k = Math.min(1, (n - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }), { threshold: .6 });
$$('[data-count]').forEach(el => cObs.observe(el));

/* ---------------- tabs (roving tabindex, arrow keys) ---------------- */
const tabs = $$('[role=tab]');
function selectTab(i, focus) { tabs.forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; }); if (focus) tabs[i].focus(); }
tabs.forEach((t, i) => { t.addEventListener('click', () => selectTab(i)); t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') selectTab((i + 1) % tabs.length, true); if (e.key === 'ArrowLeft') selectTab((i - 1 + tabs.length) % tabs.length, true); if (e.key === 'Home') selectTab(0, true); if (e.key === 'End') selectTab(tabs.length - 1, true); }); });

/* ---------------- dialogs: hotspot sheet + gallery lightbox ---------------- */
function openDialog(el, focusEl) { lastFocus = document.activeElement; el.hidden = false; requestAnimationFrame(() => el.classList.add('open')); document.body.style.overflow = 'hidden'; (focusEl || el.querySelector('button')).focus(); }
function closeDialog(el) { el.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => (el.hidden = true), 280); lastFocus && lastFocus.focus(); }
const sheet = $('#sheet');
sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('.sheet__x')) closeDialog(sheet); if (e.target.closest('#sheet-a')) closeDialog(sheet); });
sheet.addEventListener('keydown', e => { if (e.key === 'Tab') trap(sheet, e); });
function showHotspot(key) { const [l, h, p, href, a] = HS[lang][key]; $('#sheet-l').textContent = l; $('#sheet-h').textContent = h; $('#sheet-p').textContent = p; const A = $('#sheet-a'); A.href = href; A.textContent = a; openDialog(sheet, $('.sheet__x')); }

const lb = $('#lb'), gal = $$('#gal button'); let gi = 0;
function showImg(i) { gi = (i + gal.length) % gal.length; const img = $('img', gal[gi]); $('#lbImg').src = img.src; $('#lbImg').alt = img.alt; $('#lbCap').textContent = `${img.alt} · ${gi + 1}/${gal.length}`; }
gal.forEach((b, i) => b.addEventListener('click', () => { showImg(i); openDialog(lb, $('.lb__x')); }));
$('.lb__prev').addEventListener('click', () => showImg(gi - 1)); $('.lb__next').addEventListener('click', () => showImg(gi + 1));
lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.lb__x')) closeDialog(lb); });
lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') showImg(gi + 1); if (e.key === 'ArrowLeft') showImg(gi - 1); if (e.key === 'Tab') trap(lb, e); });
let sx = null; lb.addEventListener('touchstart', e => (sx = e.touches[0].clientX), { passive: true }); lb.addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) showImg(gi + (d < 0 ? 1 : -1)); sx = null; });
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!lb.hidden) closeDialog(lb); else if (!sheet.hidden) closeDialog(sheet); else if (burger.getAttribute('aria-expanded') === 'true') openMenu(false); });

/* ---------------- form: preselect + validation (demo, nothing is sent) ---------------- */
const form = $('#form');
$$('[data-pick]').forEach(b => b.addEventListener('click', () => { const r = $(`input[name=type][value="${b.dataset.pick}"]`, form); if (r) r.checked = true; document.getElementById('forma').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); setTimeout(() => $('input[name=name]', form).focus({ preventScroll: true }), reduced ? 0 : 700); }));
const rules = { name: v => v.trim().length >= 2, phone: v => /^\+?[\d\s()-]{8,}$/.test(v.trim()) && v.replace(/\D/g, '').length >= 8, email: v => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) };
function check(name, show) { const el = form.elements[name], ok = rules[name](el.value); if (show) { el.setAttribute('aria-invalid', String(!ok)); $('#e-' + name).hidden = ok; } return ok; }
Object.keys(rules).forEach(n => { const el = form.elements[n]; el.addEventListener('blur', () => el.value && check(n, true)); el.addEventListener('input', () => el.getAttribute('aria-invalid') === 'true' && check(n, true)); });
form.addEventListener('submit', e => {
  e.preventDefault();
  const okAll = Object.keys(rules).map(n => check(n, true)); const cons = form.elements.ok.checked; $('#e-ok').hidden = cons;
  if (okAll.every(Boolean) && cons) { $('#formOk').hidden = false; $('#formAgain').focus(); }
  else { const bad = Object.keys(rules).find(n => !rules[n](form.elements[n].value)); (bad ? form.elements[bad] : form.elements.ok).focus(); }
});
$('#formAgain').addEventListener('click', () => { form.reset(); $$('[aria-invalid]', form).forEach(x => x.removeAttribute('aria-invalid')); $$('.err', form).forEach(x => (x.hidden = true)); $('#formOk').hidden = true; form.elements.name.focus(); });

/* ---------------- 3D island ---------------- */
let island = null, anim = null;
const hero = $('.hero'), canvas = $('#island'), scrub = $('#scrub'), stageEls = $$('#stages li'), floorTag = $('#floorTag'), hsWrap = $('#hotspots');
let STAGES = [{ at: 0, end: .3 }, { at: .3, end: .46 }, { at: .46, end: .72 }, { at: .72, end: 1 }];

function webglOK() { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; } }
function setUI(p) {
  scrub.value = Math.round(p * 1000); scrub.style.setProperty('--v', (p * 100).toFixed(1) + '%');
  const cur = STAGES.findIndex(s => p < s.end - 1e-4); const idx = cur < 0 ? STAGES.length - 1 : cur;
  stageEls.forEach((li, i) => { li.classList.toggle('on', i === idx); li.classList.toggle('done', p >= STAGES[i].end - 1e-4); });
  updateFloorTag();
}
let lastFloors = -1;
function updateFloorTag(force) { if (!island) return; const f = island.floors; if (f === lastFloors && !force) return; lastFloors = f; floorTag.hidden = f <= 0; floorTag.textContent = HS[lang].floors(f); }
function animateTo(to, ms, from) {
  if (!island) return; cancelAnimationFrame(anim); const a = from ?? island.progress, t0 = performance.now();
  if (reduced) { island.setProgress(to); setUI(to); return; }
  const step = n => { const k = Math.min(1, (n - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; const p = a + (to - a) * e; island.setProgress(p); setUI(p); if (k < 1) anim = requestAnimationFrame(step); else if (to >= 1) island.setAutoRotate(true); };
  anim = requestAnimationFrame(step);
}
function showStage(i) { const s = STAGES[i]; island.releaseIntro(); animateTo(s.end, 2200, s.at); }

// hotspots
const rectOf = sel => { const e = $(sel); if (!e || e.offsetParent === null) return null; const r = e.getBoundingClientRect(), c = canvas.getBoundingClientRect(); return { left: r.left - c.left, right: r.right - c.left, top: r.top - c.top, bottom: r.bottom - c.top }; };
const copyRect = () => (mobileQ.matches ? null : rectOf('.hero__copy h1') && (() => { const a = rectOf('.hero__copy .pill-label'), b = rectOf('.hero__copy .btns'); return a && b ? { left: a.left, right: Math.max(rectOf('.hero__copy h1').right, rectOf('.hero__p').right), top: a.top, bottom: b.bottom } : null; })());
const buildRect = () => (mobileQ.matches ? null : rectOf('.build'));
let pins = [];
function renderPins() {
  if (!island) return; hsWrap.innerHTML = '';
  pins = island.hotspots.map(h => { const b = document.createElement('button'); b.type = 'button'; b.className = 'hs'; b.textContent = HS[lang].pin[h.key]; b.addEventListener('click', () => showHotspot(h.key)); hsWrap.append(b); return { h, b }; });
}
function placePins() {
  if (island && !hero.hidden) {
    const p = island.progress, W = canvas.clientWidth, H = canvas.clientHeight;
    for (const { h, b } of pins) { const s = island.project(h.pos); const cr = copyRect(), br = buildRect(), hw = b.offsetWidth / 2 + 12; const inCopy = cr && s.x > cr.left - hw && s.x < cr.right + hw && s.y > cr.top - 10 && s.y < cr.bottom + 30; const inBuild = br && s.x > br.left - hw && s.x < br.right + hw && s.y > br.top - 10 && s.y < br.bottom + 30;
      const vis = p >= STAGES[h.stage].end - .02 && !s.behind && !inCopy && !inBuild && s.x > 30 && s.x < W - 30 && s.y > 70 && s.y < H - 10; b.classList.toggle('vis', vis); b.tabIndex = vis ? 0 : -1; b.style.left = s.x + 'px'; b.style.top = s.y + 'px'; }
    updateFloorTag();
  }
  requestAnimationFrame(placePins);
}

async function boot() {
  if (!webglOK()) { $('#loader').hidden = true; $('.build').hidden = true; return; }
  try {
    const mod = await import('./island.js');
    island = mod.createIsland(canvas, { mobile: mobileQ.matches || (navigator.hardwareConcurrency || 8) <= 4, reduced, onLost: () => hero.classList.remove('ready') });
    STAGES = mod.STAGES;
  } catch (err) { console.warn('3D unavailable, showing image fallback', err); $('#loader').hidden = true; $('.build').hidden = true; return; }
  hero.classList.add('ready'); renderPins(); requestAnimationFrame(placePins); onScroll();
  if (reduced) { island.releaseIntro(); island.setProgress(1); setUI(1); } else setTimeout(() => animateTo(1, 10500, 0), 500);
  scrub.addEventListener('input', () => { cancelAnimationFrame(anim); island.releaseIntro(); const p = scrub.value / 1000; island.setProgress(p); setUI(p); });
  stageEls.forEach((li, i) => $('button', li).addEventListener('click', () => showStage(i)));
  $('#bPlay').addEventListener('click', () => { island.setAutoRotate(false); animateTo(1, 9000, 0); });
  $('#bZoomIn').addEventListener('click', () => island.zoom(.85)); $('#bZoomOut').addEventListener('click', () => island.zoom(1.18)); $('#bReset').addEventListener('click', () => island.reset());
  const rot = $('#bRotate');
  rot.addEventListener('click', () => { const on = rot.getAttribute('aria-pressed') !== 'true'; rot.setAttribute('aria-pressed', String(on)); hero.classList.toggle('rotating', on); island.setControls(on); });
  const syncControls = () => { const desk = !mobileQ.matches; island.setControls(desk || rot.getAttribute('aria-pressed') === 'true'); };
  mobileQ.addEventListener('change', syncControls); syncControls();
  $$('[data-show-stage]').forEach(b => b.addEventListener('click', () => { hero.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); setTimeout(() => showStage(+b.dataset.showStage), reduced ? 0 : 650); }));
  // pointer parallax (desktop only)
  hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = hero.getBoundingClientRect(); island.setPointer((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
  hero.addEventListener('pointerleave', () => island.setPointer(0, 0));
  // pause rendering off-screen / hidden tab
  let onScreen = true; new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; island.setRunning(onScreen && !document.hidden); }).observe(hero);
  document.addEventListener('visibilitychange', () => island.setRunning(onScreen && !document.hidden));
}
if (lang !== 'lt') setLang(lang);
onScroll();
boot();
window.__rb3d = { get island() { return island; }, go(p) { cancelAnimationFrame(anim); island.releaseIntro(); island.setProgress(p); setUI(p); } }; // test hook
