// reBatumi preview: the developer's fly-through over Ambassadori Island as the home-page hero video.
// Loaded only in the preview copy of the site; production is untouched.
const hero = document.querySelector('.ah');
const media = hero && hero.querySelector('.ah__media');
const video = media && media.querySelector('video');

if (video) {
  const base = new URL('./', import.meta.url).href;
  const small = matchMedia('(max-width: 860px)').matches || (navigator.connection && navigator.connection.saveData);
  const poster = base + 'assets/fly-poster.jpg';
  const img = media.querySelector('img');
  if (img) img.src = poster;
  video.poster = poster;
  video.innerHTML = '';
  video.src = base + (small ? 'assets/fly-960.mp4' : 'assets/fly-1280.mp4');
  video.muted = true; video.loop = true;
  video.load();
  const play = () => { const p = video.play(); if (p && p.catch) p.catch(() => {}); };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { play(); video.addEventListener('canplay', play, { once: true }); }
  hero.classList.add('ah--fly');

  // link to the island page where the flight can be scrubbed by hand
  const inner = hero.querySelector('.ah__in');
  const en = (document.documentElement.lang || '').startsWith('en');
  const link = document.createElement('a');
  link.className = 'ah__3d';
  link.href = base;
  link.innerHTML = '<span aria-hidden="true">◎</span> ' + (en ? 'Ambassadori Island – fly over the island →' : 'Ambassadori Island – skriskite virš salos →');
  inner && inner.insertBefore(link, inner.firstChild);

  const credit = document.createElement('p');
  credit.className = 'ah__credit';
  credit.textContent = (en ? 'Visualisation' : 'Vizualizacija') + ': Ambassadori Island Batumi (islandambassadori.com)';
  hero.appendChild(credit);
}
