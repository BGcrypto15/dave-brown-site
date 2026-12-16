(function () {
  'use strict';

  // DEMO = true simulates the form (for previews). Live site posts to Formspree.
  var DEMO = false;
  var FORM_ENDPOINT = 'https://formspree.io/f/xpqvvdga';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Nav turns to glass after 40px */
  var nav = $('#nav');
  function onScroll() { nav.classList.toggle('glass', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Hero headline blur-in */
  var hero = $('.hero');
  var words = $$('.hero h1 .w');
  words.forEach(function (w, i) { w.style.transitionDelay = (reduce ? 0 : 120 + i * 90) + 'ms'; });
  requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('in'); }); });

  /* Count-ups (real figures only, from the bio) */
  function countUp(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (reduce || !end) { el.textContent = end; return; }
    var t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(end * e);
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  }
  setTimeout(function () { $$('.hero [data-count]').forEach(countUp); }, reduce ? 0 : 700);
  var later = $$('[data-count]').filter(function (el) { return !el.closest('.hero'); });
  if ('IntersectionObserver' in window && !reduce) {
    var countIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { countUp(en.target); countIo.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    later.forEach(function (el) { countIo.observe(el); });
  }

  /* Scroll reveals */
  var targets = $$('.rv, .mission-text, .foot-mark');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* Gallery filmstrip + filters */
  var strip = $('#filmstrip');
  var shots = $$('.shot', strip);
  var visible = shots.slice();
  var countLabel = $('#stripCount');
  var labels = { all: 'All', compete: 'Competition', service: 'Service', life: 'Life' };
  $$('.chip i').forEach(function (i) {
    var k = i.getAttribute('data-n');
    i.textContent = k === 'all' ? shots.length : shots.filter(function (s) { return s.getAttribute('data-cat') === k; }).length;
  });
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      visible = [];
      shots.forEach(function (s) {
        var show = f === 'all' || s.getAttribute('data-cat') === f;
        s.hidden = !show;
        if (show) visible.push(s);
      });
      strip.scrollTo({ left: 0, behavior: reduce ? 'auto' : 'smooth' });
      countLabel.textContent = visible.length + ' photos' + (f === 'all' ? '' : ' · ' + labels[f]) + ' · tap any photo to enlarge';
    });
  });
  function stripBy(dir) {
    strip.scrollBy({ left: dir * strip.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
  }
  $('#stripPrev').addEventListener('click', function () { stripBy(-1); });
  $('#stripNext').addEventListener('click', function () { stripBy(1); });

  /* Lightbox: Escape closes, arrows only work while open, body scroll locked */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), lbCount = $('#lbCount');
  var idx = 0, lastFocus = null, list = [];
  function show(i) {
    idx = (i + list.length) % list.length;
    var img = $('img', list[idx]);
    lbImg.src = img.getAttribute('src');
    lbImg.alt = img.alt;
    lbCount.textContent = (idx + 1) + ' / ' + list.length;
  }
  function openLb(items, i) {
    list = items;
    lastFocus = document.activeElement;
    lb.hidden = false;
    show(i);
    document.body.classList.add('locked');
    requestAnimationFrame(function () { lb.classList.add('open'); });
    $('#lbClose').focus();
  }
  function closeLb() {
    lb.classList.remove('open');
    document.body.classList.remove('locked');
    setTimeout(function () { lb.hidden = true; lbImg.removeAttribute('src'); }, reduce ? 0 : 300);
    if (lastFocus) lastFocus.focus();
  }
  shots.forEach(function (s) {
    s.addEventListener('click', function () { openLb(visible, visible.indexOf(s)); });
  });
  var certs = $$('.cert');
  certs.forEach(function (c, i) {
    c.addEventListener('click', function () { openLb(certs, i); });
  });
  $$('[data-zoom]').forEach(function (z) {
    z.addEventListener('click', function () { openLb([z], 0); });
  });
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', function () { show(idx - 1); });
  $('#lbNext').addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === 'Tab') {
      var f = $$('button', lb);
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* Offer rows preselect the form */
  var form = $('#inquiryForm');
  var select = $('#f-inquiry');
  $$('.offer').forEach(function (o) {
    o.addEventListener('click', function () {
      select.value = o.getAttribute('data-inquiry');
      $('#contact').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { $('#f-name').focus({ preventScroll: true }); }, reduce ? 0 : 600);
    });
  });

  /* Next meet: days-out counter (local date) and sponsor shortcut */
  var cd = $('#countdown');
  if (cd) {
    var meet = new Date(2027, 3, 17);
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var days = Math.round((meet - today) / 86400000);
    if (days > 1) cd.textContent = '\u00b7 ' + days + ' days out';
    else if (days === 1) cd.textContent = '\u00b7 Tomorrow';
    else if (days === 0) cd.textContent = '\u00b7 Meet day';
  }
  var sponsorBtn = $('#sponsorBtn');
  if (sponsorBtn) {
    sponsorBtn.addEventListener('click', function () {
      select.value = 'Sponsorship';
      var m = $('#f-msg');
      if (!m.value.trim()) m.value = "I'm interested in sponsoring Dave for the Broad Street Bully Primetime Flight on April 17, 2027.";
      $('#contact').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { $('#f-name').focus({ preventScroll: true }); }, reduce ? 0 : 600);
    });
  }

  /* Form: stays on the page, generic errors only */
  var status = $('#formStatus');
  var btn = $('button[type="submit"]', form);
  function say(msg, kind) {
    status.hidden = false;
    status.className = 'form-status ' + kind;
    status.textContent = msg;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#f-name').value.trim();
    var email = $('#f-email').value.trim();
    var msg = $('#f-msg').value.trim();
    if (!name || !msg || !select.value || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      say('Please fill in your name, a valid email, what you are reaching out about, and a message.', 'err');
      return;
    }
    if ($('#f-gotcha').value) { say('Thanks, your note is on its way.', 'ok'); form.reset(); return; }
    btn.disabled = true;
    if (DEMO) {
      setTimeout(function () {
        btn.disabled = false;
        form.reset();
        say('Demo preview: nothing was sent. On the live site this goes straight to Dave’s inbox.', 'ok');
      }, 700);
      return;
    }
    fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('failed');
        form.reset();
        say('Thanks, your note is on its way. Dave will get back to you soon.', 'ok');
      })
      .catch(function () {
        say('Something went wrong sending your note. Please try again in a minute, or message Dave on Instagram @dbdad76.', 'err');
      })
      .then(function () { btn.disabled = false; });
  });


  $('#yr').textContent = new Date().getFullYear();
})();
