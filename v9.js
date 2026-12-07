/* reBatumi v9 — live parts of the page: webinar countdown, income calculator, hub lines with pulses, sticky steps. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- next webinar pill with a live countdown ---- */
  var lives = $$('.live9');
  if (lives.length) {
    var label = $('.ah__label');
    var pick = function () {
      var now = Date.now(), next = null;
      lives.forEach(function (a) { var t = Date.parse(a.dataset.at); if (!next && t > now) next = a; a.hidden = true; });
      if (next) { next.hidden = false; if (label) label.hidden = true; } else if (label) label.hidden = false;
      return next;
    };
    var cur = pick();
    var two = function (n) { return (n < 10 ? '0' : '') + n; };
    var tick = function () {
      if (!cur) return;
      var ms = Date.parse(cur.dataset.at) - Date.now();
      if (ms <= 0) { cur = pick(); return; }
      var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
      $('.live9__cd', cur).textContent = 'liko ' + (d ? d + ' d. ' : '') + two(h) + ':' + two(m) + ':' + two(s % 60);
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---- income calculator ---- */
  var calc = $('.calc9');
  if (calc) {
    var f = $('form', calc), fmt = new Intl.NumberFormat('lt-LT', { maximumFractionDigits: 0 });
    var num = function (n) { return fmt.format(Math.round(n)).replace(/ | /g, ' '); };
    var run = function () {
      var price = +f.price.value, y = +f.yield.value, yrs = +f.years.value, tax = f.tax.checked ? 0.05 : 0;
      var year = price * y / 100 * (1 - tax);
      $('[data-o=price]', calc).textContent = num(price) + ' USD';
      $('[data-o=yield]', calc).textContent = String(y).replace('.', ',') + ' %';
      $('[data-o=years]', calc).textContent = yrs;
      $('[data-r=month]', calc).textContent = num(year / 12);
      $('[data-r=year]', calc).textContent = num(year) + ' USD';
      $('[data-r=total]', calc).textContent = num(year * yrs) + ' USD';
      $('[data-r=totalL]', calc).textContent = 'per ' + yrs + (yrs === 1 ? ' metus' : yrs < 10 ? ' metus' : ' metų');
      $$('input[type=range]', f).forEach(function (r) { r.style.setProperty('--v', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); });
    };
    f.addEventListener('input', run); run();
  }

  /* ---- hub: lines from each direction to the team, then to the result, with pulses ---- */
  var hub = $('.hub9__g');
  if (hub) {
    var svg = $('.hub9__svg', hub), NS = 'http://www.w3.org/2000/svg';
    var draw = function () {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (innerWidth <= 900) return;
      var g = hub.getBoundingClientRect(), node = $('.hub9__node', hub).getBoundingClientRect(), res = $('.hub9__r', hub).getBoundingClientRect();
      svg.setAttribute('viewBox', '0 0 ' + g.width + ' ' + g.height);
      var nx = node.left - g.left, ny = node.top - g.top + node.height / 2, i = 0;
      var add = function (d, delay) {
        var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', 'hub9__ln'); svg.appendChild(p);
        if (reduced) return;
        var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '3.5'); c.setAttribute('class', 'hub9__dot');
        var a = document.createElementNS(NS, 'animateMotion'); a.setAttribute('dur', '3s'); a.setAttribute('repeatCount', 'indefinite'); a.setAttribute('begin', delay + 's'); a.setAttribute('path', d);
        c.appendChild(a); svg.appendChild(c);
      };
      $$('.hub9__c', hub).forEach(function (c) {
        var r = c.getBoundingClientRect(), x = r.right - g.left, y = r.top - g.top + r.height / 2, mx = (x + nx) / 2;
        add('M' + x + ' ' + y + ' C' + mx + ' ' + y + ' ' + mx + ' ' + ny + ' ' + nx + ' ' + ny, (i++) * 0.6);
      });
      var ox = node.right - g.left, rx = res.left - g.left, ry = res.top - g.top + res.height / 2;
      add('M' + ox + ' ' + ny + ' C' + (ox + rx) / 2 + ' ' + ny + ' ' + (ox + rx) / 2 + ' ' + ry + ' ' + rx + ' ' + ry, 0.3);
    };
    draw(); addEventListener('resize', draw); addEventListener('load', draw);
    if (window.ResizeObserver) new ResizeObserver(draw).observe(hub);
  }

  /* ---- steps: the picture follows the step in the middle of the screen ---- */
  var stp = $('.stp9');
  if (stp) {
    var items = $$('.stp9__l li', stp), frames = $$('.stp9__f', stp);
    var set = function (i) {
      items.forEach(function (li, k) { li.classList.toggle('on', k === i); });
      frames.forEach(function (fr, k) { fr.classList.toggle('on', k === i); });
    };
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) set(+e.target.dataset.step); }); }, { rootMargin: '-45% 0px -45% 0px' });
    items.forEach(function (li) { io.observe(li); li.addEventListener('click', function () { set(+li.dataset.step); }); });
  }
})();
