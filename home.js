/* reBatumi v5 — home: original photo slideshow (arrows, dots, swipe, autoplay). */
(function () {
  var sl = document.querySelector('[data-sl]'); if (!sl) return;
  var track = sl.querySelector('.sl__track'), dots = [].slice.call(sl.querySelectorAll('.sl__dots button')), n = dots.length, cur = 0;
  function go(k) { cur = (k + n) % n; track.style.transform = 'translateX(' + (-cur * 100) + '%)'; dots.forEach(function (d, i) { d.classList.toggle('on', i === cur); }); }
  sl.querySelector('.sl__prev').onclick = function () { stop(); go(cur - 1); };
  sl.querySelector('.sl__next').onclick = function () { stop(); go(cur + 1); };
  dots.forEach(function (d, i) { d.onclick = function () { stop(); go(i); }; });
  var x0 = null;
  sl.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  sl.addEventListener('touchend', function (e) { if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) { stop(); go(cur + (d < 0 ? 1 : -1)); } x0 = null; });
  var timer = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : setInterval(function () { if (!document.hidden) go(cur + 1); }, 5000);
  function stop() { if (timer) { clearInterval(timer); timer = 0; } }
})();
