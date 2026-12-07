// reBatumi preview: 3D island as the home-page hero background (replaces the hero video).
// Loaded only in the preview copy of the site; production is untouched.
const hero = document.querySelector('.ah');
const media = hero && hero.querySelector('.ah__media');
const webglOK = () => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; } };

if (media && webglOK()) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 760px)').matches;
  const video = media.querySelector('video');
  if (video) { video.pause(); video.removeAttribute('data-auto'); video.remove(); }
  const canvas = document.createElement('canvas');
  canvas.className = 'ah__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  media.appendChild(canvas);
  hero.classList.add('ah--3d');

  // link to the full interactive island page
  const inner = hero.querySelector('.ah__in');
  const base = new URL('./', import.meta.url).href;
  const link = document.createElement('a');
  link.className = 'ah__3d';
  link.href = base;
  const en = (document.documentElement.lang || '').startsWith('en');
  link.innerHTML = '<span aria-hidden="true">◎</span> ' + (en ? 'Ambassadori Island 3D – watch the island grow →' : 'Ambassadori Island 3D – pažiūrėkite, kaip auga sala →');
  inner && inner.insertBefore(link, inner.firstChild);

  try {
    const { createIsland } = await import('./js/island.js');
    const island = createIsland(canvas, { mobile, reduced, frame: mobile ? { y: .2, dist: 1.3 } : { x: .27, dist: 1.12 }, onLost: () => hero.classList.remove('ah--ready') });
    island.setControls(false);
    hero.classList.add('ah--ready');
    if (reduced) island.setProgress(1);
    else {
      const t0 = performance.now(), ms = 11000;
      const step = n => { const k = Math.min(1, (n - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; island.setProgress(e); if (k < 1) requestAnimationFrame(step); else island.setAutoRotate(true); };
      requestAnimationFrame(step);
    }
    new IntersectionObserver(([e]) => island.setRunning(e.isIntersecting && !document.hidden)).observe(hero);
    document.addEventListener('visibilitychange', () => island.setRunning(!document.hidden));
    addEventListener('pointermove', e => island.setPointer(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5), { passive: true });
  } catch (err) {
    console.warn('3D hero unavailable, keeping the poster image', err);
    canvas.remove(); hero.classList.remove('ah--3d');
  }
}
