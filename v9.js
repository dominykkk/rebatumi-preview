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
      var en = cur.dataset.lang === 'en';
      $('.live9__cd', cur).textContent = (en ? 'in ' : 'liko ') + (d ? d + (en ? ' d ' : ' d. ') : '') + two(h) + ':' + two(m) + ':' + two(s % 60);
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---- income calculator ---- */
  var calc = $('.calc9');
  if (calc) {
    var f = $('form', calc), fmt = new Intl.NumberFormat(f && f.dataset.lang === 'en' ? 'en-US' : 'lt-LT', { maximumFractionDigits: 0 });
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
      $('[data-r=totalL]', calc).textContent = f.dataset.lang === 'en' ? (yrs === 1 ? 'over 1 year' : 'over ' + yrs + ' years') : 'per ' + yrs + (yrs < 10 ? ' metus' : ' metų');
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
  /* ---- YouTube cards: topic filter + play in a dialog (youtube-nocookie) ---- */
  $$('[data-yt9]').forEach(function (sec) {
    var btns = $$('.yt9__f button', sec), cards = $$('.yt9__c[data-t]', sec), row = $('.yt9__r', sec);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
        cards.forEach(function (c) { c.hidden = b.dataset.t !== 'all' && c.dataset.t !== b.dataset.t; });
        row.scrollTo({ left: 0, behavior: reduced ? 'auto' : 'smooth' });
      });
    });
  });
  var ytCards = $$('.yt9__c[data-yt], .st9__ph');
  if (ytCards.length) {
    var dlg = document.createElement('div');
    dlg.className = 'yt9__m'; dlg.hidden = true; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', 'YouTube');
    dlg.innerHTML = '<div class="yt9__box"><button type="button" class="yt9__x" aria-label="Uždaryti">×</button><div class="yt9__v"></div><a class="yt9__open" href="https://www.youtube.com/channel/UCdijADU-al9OM1tHESZWrVg" target="_blank" rel="noopener">YouTube ↗</a></div>';
    document.body.appendChild(dlg);
    var last = null;
    var close = function () { dlg.hidden = true; $('.yt9__v', dlg).innerHTML = ''; document.documentElement.style.overflow = ''; if (last) last.focus(); };
    ytCards.forEach(function (c) {
      c.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault(); last = c;
        var id = c.dataset.yt, b = $('b', c);
        $('.yt9__v', dlg).innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1" title="' + (b ? b.textContent.replace(/"/g, '&quot;') : 'YouTube') + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
        $('.yt9__open', dlg).href = c.href;
        dlg.hidden = false; document.documentElement.style.overflow = 'hidden'; $('.yt9__x', dlg).focus();
      });
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('yt9__x')) close(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dlg.hidden) close(); });
  }
  /* ---- why-invest: 2012 ↔ 2026 curtain (drag / keys), one hint swing on first view ---- */
  $$('.ba9').forEach(function (fig) {
    var r = $('.ba9__r', fig);
    var set = function (v) { fig.style.setProperty('--p', v + '%'); };
    r.addEventListener('input', function () { set(r.value); fig.classList.add('used'); });
    if (reduced || !window.IntersectionObserver) return;
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      var t0 = null, dur = 2200;
      var step = function (t) {
        if (fig.classList.contains('used')) return;
        if (!t0) t0 = t; var k = Math.min((t - t0) / dur, 1);
        var v = 50 + Math.sin(k * Math.PI * 2) * 28; set(v); r.value = v;
        if (k < 1) requestAnimationFrame(step); else { set(50); r.value = 50; }
      };
      setTimeout(function () { requestAnimationFrame(step); }, 400);
    }, { threshold: .5 });
    io.observe(fig);
  });

  /* ---- live numbers: count up when the cards come into view ---- */
  $$('.cnt9, [data-dk9]').forEach(function (box) {
    var nums = $$('[data-cnt9]', box).map(function (b) {
      var tn = b.firstChild; if (!tn || tn.nodeType !== 3) return null;
      var m = tn.nodeValue.match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/); if (!m) return null;
      var sep = m[2].indexOf(',') > -1 ? ',' : '.', dec = (m[2].split(/[.,]/)[1] || '').length;
      return { tn: tn, pre: m[1], to: parseFloat(m[2].replace(',', '.')), post: m[3], sep: sep, dec: dec };
    }).filter(Boolean);
    var fmt = function (n, x) { return x.pre + n.toFixed(x.dec).replace('.', x.sep) + x.post; };
    var run = function () {
      box.classList.add('on');
      if (reduced) return;
      var t0 = null, dur = 1400;
      nums.forEach(function (x) { x.tn.nodeValue = fmt(0, x); });
      var step = function (t) {
        if (!t0) t0 = t; var k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
        nums.forEach(function (x) { x.tn.nodeValue = fmt(x.to * e, x); });
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!window.IntersectionObserver) return run();
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: .4 });
    io.observe(box);
  });
  /* ---- video cards: muted preview while the mouse is over the card (desktop only) ---- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced) {
    $$('.yt9__c[data-yt]').forEach(function (c) {
      var t = null;
      c.addEventListener('mouseenter', function () {
        t = setTimeout(function () {
          if ($('.yt9__pv', c)) return;
          var id = c.dataset.yt, f = document.createElement('iframe');
          f.className = 'yt9__pv'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.allow = 'autoplay; encrypted-media';
          f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&mute=1&controls=0&loop=1&playlist=' + id + '&playsinline=1&rel=0&modestbranding=1&disablekb=1';
          $('figure', c).insertBefore(f, $('.yt9__who', c)); c.classList.add('pv');
        }, 300);
      });
      c.addEventListener('mouseleave', function () { clearTimeout(t); var f = $('.yt9__pv', c); if (f) f.remove(); c.classList.remove('pv'); });
    });
  }
  /* ---- listings deck: the top card flies off, goes to the back (pauses on hover) ---- */
  $$('[data-dk9]').forEach(function (dk) {
    var cards = $$('.dk9__c', dk), order = cards.map(function (_, i) { return i; }), hold = false;
    var lay = function () { order.forEach(function (ci, pos) { cards[ci].style.setProperty('--p', Math.min(pos, 5)); }); };
    lay();
    if (reduced || cards.length < 2) return;
    dk.addEventListener('mouseenter', function () { hold = true; }); dk.addEventListener('mouseleave', function () { hold = false; });
    setInterval(function () {
      if (hold || document.hidden) return;
      var top = cards[order[0]]; top.classList.add('out');
      setTimeout(function () { order.push(order.shift()); top.style.transition = 'none'; top.classList.remove('out'); lay(); top.offsetWidth; top.style.transition = ''; lay(); }, 620);
    }, 2600);
  });

  /* ---- live screen: countdown to the next webinar ---- */
  $$('[data-lv9] .lv9__cd').forEach(function (el) {
    var at = Date.parse(el.dataset.at), two = function (n) { return (n < 10 ? '0' : '') + n; };
    var tick = function () {
      var ms = at - Date.now();
      if (ms <= 0) { el.textContent = 'vyksta / įvyko'; return; }
      var t = Math.floor(ms / 1000), d = Math.floor(t / 86400);
      el.textContent = 'iki pradžios ' + (d ? d + ' d. ' : '') + two(Math.floor(t % 86400 / 3600)) + ':' + two(Math.floor(t % 3600 / 60)) + ':' + two(t % 60);
    };
    tick(); setInterval(tick, 1000);
  });

  /* ---- stories phone: our videos one by one, tap opens the current one ---- */
  $$('[data-st9]').forEach(function (st) {
    var ph = $('.st9__ph', st), sl = $$('.st9__s', st), bars = $$('.st9__bars i', st), i = 0, D = 4000;
    var show = function (k) {
      sl.forEach(function (s, j) { s.classList.toggle('on', j === k); });
      bars.forEach(function (b, j) { b.classList.remove('on'); b.classList.toggle('done', j < k); });
      var b = bars[k]; b.offsetWidth; b.style.setProperty('--d', D + 'ms'); b.classList.add('on');
      ph.href = 'https://www.youtube.com/watch?v=' + sl[k].dataset.id; ph.dataset.yt = sl[k].dataset.id;
    };
    show(0);
    if (reduced) return;
    setInterval(function () { if (!document.hidden) { i = (i + 1) % sl.length; show(i); } }, D);
  });
})();
