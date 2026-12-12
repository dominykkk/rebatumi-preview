/* reBatumi v7 — background videos that really autoplay, request forms -> WhatsApp (later amoCRM), YouTube facade, preset links. */
(function () {
  // videos: muted autoplay, fade in only once playing (no play icon / black frame)
  document.querySelectorAll('video[data-auto]').forEach(function (v) {
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', '');
    var on = function () { v.classList.add('on'); };
    v.addEventListener('playing', on);
    var play = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    if (v.readyState >= 2) play(); else v.addEventListener('canplay', play, { once: true });
    play();
    ['touchstart', 'scroll', 'click'].forEach(function (ev) { window.addEventListener(ev, play, { once: true, passive: true }); });
  });
  // forms
  document.querySelectorAll('.agf__form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var d = new FormData(f), svc = d.get('svc') || '—';
      var lines = [f.dataset.intro, (f.dataset.kind || 'Paslauga') + ': ' + svc, 'Vardas: ' + d.get('name'), 'WhatsApp: ' + d.get('phone')];
      if (d.get('use')) lines.push('Naudojimas: ' + d.get('use'));
      if (d.get('email')) lines.push('El. paštas: ' + d.get('email'));
      if (d.get('msg')) lines.push('Klausimas: ' + d.get('msg'));
      if (f.dataset.mail) { location.href = 'mailto:' + f.dataset.mail + '?subject=' + encodeURIComponent(lines[0]) + '&body=' + encodeURIComponent(lines.slice(1).join('\n')); return; }
      window.open(f.dataset.wa + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });
  });
  // links that preselect a chip in the form
  document.querySelectorAll('[data-svc]').forEach(function (a) {
    a.addEventListener('click', function () {
      var r = document.querySelector('.agf__form input[name="svc"][value="' + a.dataset.svc.replace(/"/g, '\\"') + '"]');
      if (r) r.checked = true;
    });
  });
  // YouTube facade
  document.querySelectorAll('.yt[data-yt]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0';
      f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label') || 'Video';
      var box = document.createElement('div'); box.className = 'yt'; box.appendChild(f); b.replaceWith(box);
    });
  });
})();
