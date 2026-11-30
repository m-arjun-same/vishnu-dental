/* Vishnu Dental Wellness — V1 motion + behaviour. Own code written from the measured spec.
   Libraries (vendored, unmodified): GSAP 3.15 + ScrollTrigger + SplitText + CustomEase, Lenis 1.3. */
(function () {
  'use strict';
  /* start only once the faces are in: line splits and fit-text are measured with the real fonts */
  var started = false, start = function () { if (started) return; started = true; main(); };
  if (document.fonts && document.fonts.load) {
    Promise.all(['400 20px "VDW Display"', '400 20px "VDW Script"', '400 20px "VDW Sans"', '700 20px "VDW Sans"'].map(function (f) { return document.fonts.load(f); })).then(start, start);
    setTimeout(start, 2500);
  } else start();
  function main() {
  var C = window.VDW || {}, html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var Q = new URLSearchParams(location.search);
  var mobile = window.matchMedia('(max-width:991px)').matches;
  var store = function (k, v) { try { if (v === undefined) return window[k[0]].getItem(k[1]); window[k[0]].setItem(k[1], v); } catch (e) { return null; } };

  /* ---------- real routes only: WhatsApp, Instagram DM, phone ---------- */
  var waText = 'Hello Vishnu Dental Wellness, I would like to book an appointment.';
  var wa = function (t) { return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(t || waText); };
  var H = { tel: 'tel:' + C.phoneHref, wa: wa(), ig: 'https://ig.me/m/' + C.instagram, igp: 'https://www.instagram.com/' + C.instagram + '/', maps: C.maps };
  $$('[data-href]').forEach(function (a) { a.href = H[a.dataset.href]; });
  var bSend = $('#b-send');
  ['b-name', 'b-day', 'b-msg'].forEach(function (id) {
    $('#' + id).addEventListener('input', function () {
      var n = $('#b-name').value.trim(), d = $('#b-day').value.trim(), m = $('#b-msg').value.trim();
      bSend.href = wa(waText + (n ? '\nName: ' + n : '') + (d ? '\nPreferred day: ' + d : '') + (m ? '\n' + m : ''));
    });
  });

  /* ---------- photos: listed files replace the labelled placeholders ---------- */
  $$('.ph').forEach(function (p) {
    var f = (C.photos || {})[p.dataset.slot];
    if (f) { p.style.backgroundImage = 'url(' + ((window.VDW_IMG || {})[f] || 'assets/img/' + f) + ')'; p.classList.add('has-img'); }
  });

  /* ---------- failsafe: without the libraries the page stays readable ---------- */
  if (!window.gsap || !window.ScrollTrigger || !window.Lenis) { html.classList.remove('js'); window.__vdwReady = 'nolibs'; return; }
  var hasSplit = !!window.SplitText;
  gsap.registerPlugin(ScrollTrigger);
  if (hasSplit) gsap.registerPlugin(SplitText);
  var E = { InOut: 'power3.inOut', Out: 'power3.out', In: 'power3.in', Ease: 'power1.inOut', diveIn: 'power4.inOut', horScroll: 'sine.inOut', loader: 'power1.inOut' };
  if (window.CustomEase) {
    gsap.registerPlugin(CustomEase);
    E.InOut = CustomEase.create('vInOut', '0.75,0,0.25,1'); E.Out = CustomEase.create('vOut', '0.25,1,0.5,1'); E.In = CustomEase.create('vIn', '0.5,0,0.75,0');
    E.Ease = CustomEase.create('vEase', '0.25,0.1,0.25,1'); E.diveIn = CustomEase.create('vDive', '0.6,0,0,1'); E.horScroll = CustomEase.create('vHor', '0.25,0,0.75,1');
    E.loader = CustomEase.create('vLoad', 'M0,0,C0,0,0.13,0.34,0.238,0.442,0.305,0.506,0.322,0.514,0.396,0.54,0.478,0.568,0.468,0.56,0.522,0.584,0.572,0.606,0.61,0.719,0.714,0.826,0.798,0.912,1,1,1,1');
  }
  var D = { S: 0.4, M: 0.8, L: 1.2 };
  var vw = function () { return window.innerWidth; }, vh = function () { return window.innerHeight; };
  var u = function (px1440) { return px1440 * vw() / 1440; };          // a px value measured at 1440 wide
  var pad = function () { return parseFloat(getComputedStyle(html).fontSize) * (mobile ? 24 : 48); };

  /* ---------- Lenis ---------- */
  var lenis = new Lenis({ duration: 1.2, smoothWheel: true, touchMultiplier: 2, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, infinite: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
  gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis;

  /* own line splitter for first-line-indented ("red line") text: keeps the indent on line one only */
  function redLines(el) {
    var ind = getComputedStyle(el).textIndent, words = el.textContent.trim().split(/\s+/);
    el.style.textIndent = 0; el.textContent = '';
    var sp = document.createElement('span'); sp.style.cssText = 'display:inline-block;width:' + ind; el.appendChild(sp);
    var spans = words.map(function (w) { var x = document.createElement('span'); x.style.display = 'inline-block'; x.textContent = w; el.appendChild(x); el.appendChild(document.createTextNode(' ')); return x; });
    var rows = [], top = null;
    spans.forEach(function (x) { if (top === null || Math.abs(x.offsetTop - top) > 2) { rows.push([]); top = x.offsetTop; } rows[rows.length - 1].push(x.textContent); });
    el.textContent = '';
    return rows.map(function (r, i) {
      var m = document.createElement('span'), l = document.createElement('span');
      m.style.cssText = 'display:block;overflow:hidden' + (i ? '' : ';padding-left:' + ind); l.style.cssText = 'display:block;white-space:nowrap';
      l.textContent = r.join(' '); m.appendChild(l); el.appendChild(m); return l;
    });
  }

  /* ---------- reveal kinds ---------- */
  function make(el, kind) {
    var t = [], from, to, out, stag = 0.1, ease = E.Out, delay = 0;
    if (kind === 'h' || kind === 'a') {
      if (hasSplit) { var long = el.textContent.trim().length > 44; var sp = SplitText.create(el, { type: long ? 'words' : 'words,chars' }); t = long ? sp.words : sp.chars; } else t = [el];
      if (kind === 'h') { from = { opacity: 0, yPercent: 50, rotateY: 90 }; to = { opacity: 1, yPercent: 0, rotateY: 0 }; stag = 0.05; }
      else { from = { opacity: 0, rotateX: 90, x: u(144) }; to = { opacity: 1, rotateX: 0, x: 0 }; delay = 0.3; }
      out = { opacity: 0, yPercent: -50 };
    } else if (kind === 'p') {
      if (el.classList.contains('red')) t = redLines(el);
      else if (hasSplit) t = SplitText.create(el, { type: 'lines', mask: 'lines' }).lines;
      else t = [el];
      from = { yPercent: 110 }; to = { yPercent: 0 }; out = { yPercent: -110 };
    } else if (kind === 'ctn') {
      t = [el]; from = { opacity: 0, y: mobile ? u(45 * 1440 / 390) : u(48) }; to = { opacity: 1, y: 0 }; out = { opacity: 0 };
    } else if (kind === 'line') {
      t = [el]; from = { clipPath: 'inset(0% 0% 100% 0%)' }; to = { clipPath: 'inset(0% 0% 0% 0%)' }; out = { clipPath: 'inset(100% 0% 0% 0%)' };
    } else if (kind === 'slide') {
      var ch = el.firstElementChild;
      var set0 = function () { gsap.set(el, { clipPath: 'polygon(100% 0%,100% 0%,101% 100%,125% 100%)' }); gsap.set(ch, { scale: 1.5, xPercent: 25 }); };
      set0();
      return {
        reset: set0,
        in: function (d) { return gsap.timeline({ delay: d || 0 }).to(el, { clipPath: 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)', duration: D.L, ease: E.InOut }, 0).to(ch, { scale: 1, xPercent: 0, duration: D.L, ease: E.InOut }, 0); },
        out: function () { return gsap.timeline().to(el, { clipPath: 'polygon(0% 0%,0% 0%,0% 100%,0% 100%)', duration: D.L, ease: E.InOut }, 0).to(ch, { scale: 1.5, xPercent: -25, duration: D.L, ease: E.InOut }, 0); }
      };
    }
    gsap.set(t, from);
    return {
      reset: function () { gsap.set(t, from); },
      in: function (d) { return gsap.to(t, Object.assign({}, to, { duration: D.L, ease: ease, stagger: stag, delay: (d || 0) + delay, overwrite: true })); },
      out: function () { return gsap.to(t, Object.assign({}, out, { duration: D.M, ease: E.In, stagger: 0.02, overwrite: true })); }
    };
  }

  /* reveal watcher: plain rect test per frame (an IntersectionObserver never fires for a target whose own clip-path is collapsed) */
  var pending = [];
  function checkReveals() {
    if (!pending.length) return;
    var h = window.innerHeight, w = window.innerWidth;
    pending = pending.filter(function (el) {
      if (!el.__play) return false;
      var r = el.getBoundingClientRect();
      if (!r.width && !r.height) return true;
      if (r.bottom > 0 && r.top < h && r.right > 0 && r.left < w) { el.__play(); el.__play = null; return false; }
      return true;
    });
  }
  var watch = [];
  $$('[data-rv]').forEach(function (el) {
    var k = el.dataset.rv;
    if (k === 'w') {
      var parts = $$('[data-part]', el).map(function (p) { return make(p, p.dataset.part); });
      el.__play = function () { parts.forEach(function (p, i) { p.in(i * 0.1); }); };
    } else { var m = make(el, k); el.__play = function () { m.in(0); }; }
    el.classList.add('rv-in'); watch.push(el);
  });
  function startReveals() { var hs = $('#hero'); if (hs) hs.classList.add('is-in'); pending = watch.slice(); gsap.ticker.add(checkReveals); }

  /* ---------- sliders (old out -> new image in -> wait .8 -> new text in) ---------- */
  $$('[data-slider]').forEach(function (root) {
    var slides = $$('.slide', root), idx = 0, busy = false, seen = false;
    var items = slides.map(function (s) { return $$('[data-text]', s).map(function (el) { return { k: el.dataset.text, a: make(el, el.dataset.text) }; }); });
    var cur = $('[data-cur]', root), nxt = $('[data-nxt]', root), bar = $('.pag_line b', root), auto = parseFloat(root.dataset.auto || 0), tw;
    var label = function () { cur.textContent = idx + 1; nxt.textContent = (idx + 1) % slides.length + 1; };
    var enter = function (i, d) {
      items[i].forEach(function (it) { it.a.reset(); });
      items[i].forEach(function (it) { if (it.k === 'slide') it.a.in(d); });
      var n = 0; items[i].forEach(function (it) { if (it.k !== 'slide') it.a.in(d + D.M + (n++) * 0.1); });
    };
    var timer = function () {
      if (tw) tw.kill();
      gsap.set(bar, { scaleX: 0 });
      if (auto) tw = gsap.to(bar, { scaleX: 1, duration: auto, ease: 'none', onComplete: function () { go(idx + 1); } });
    };
    function go(n) {
      if (busy) return; busy = true; n = (n + slides.length) % slides.length;
      if (tw) tw.kill();
      var old = idx; items[old].forEach(function (it) { it.a.out(); });
      gsap.delayedCall(D.L, function () {
        slides[old].classList.remove('is-on'); slides[n].classList.add('is-on'); idx = n; label(); enter(n, 0);
        gsap.delayedCall(D.L, function () { busy = false; timer(); });
      });
    }
    $('[data-prev]', root).addEventListener('click', function () { go(idx - 1); });
    $('[data-next]', root).addEventListener('click', function () { go(idx + 1); });
    label();
    new IntersectionObserver(function (es) {
      var on = es[0].isIntersecting;
      if (on && !seen) { seen = true; enter(0, 0); timer(); }
      else if (tw) { on ? tw.resume() : tw.pause(); }
    }, { threshold: 0.2 }).observe(root);
  });

  /* ---------- hero image pair ---------- */
  $$('[data-tab]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('[data-tab]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      $$('[data-tabpane]').forEach(function (p) { p.classList.toggle('is-on', p.dataset.tabpane === b.dataset.tab); });
    });
  });

  /* ---------- inside-the-clinic tabs ---------- */
  (function () {
    var root = $('[data-tabs]'); if (!root) return;
    var slides = $$('.amen_slide', root), btns = $$('.amen_tabs button', root), hi = $('.amen_line b', root), idx = 0, seen = false;
    var items = slides.map(function (s) { return $$('[data-text]', s).map(function (el) { return make(el, 'p'); }); });
    function go(n) {
      if (n === idx) return; var old = idx; idx = n;
      btns.forEach(function (b, i) { b.classList.toggle('is-on', i === n); });
      gsap.to(hi, { y: btns[n].offsetTop - btns[0].offsetTop, duration: D.M, ease: E.InOut });
      items[old].forEach(function (a) { a.out(); });
      slides[n].classList.add('is-on'); gsap.set(slides[n], { zIndex: 1 }); gsap.set(slides[old], { zIndex: 0 });
      items[n].forEach(function (a) { a.reset(); });
      gsap.fromTo(slides[n], { opacity: 0 }, { opacity: 1, duration: D.M, ease: E.InOut, onComplete: function () { if (idx === n) { slides[old].classList.remove('is-on'); } } });
      items[n].forEach(function (a, i) { a.in(D.S + i * 0.1); });
    }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); });
    new IntersectionObserver(function (es) { if (es[0].isIntersecting && !seen) { seen = true; items[0].forEach(function (a, i) { a.in(i * 0.1); }); } }, { threshold: 0.3 }).observe(root);
  })();

  /* ---------- accordion: single open, height auto, 1.2s Out ---------- */
  $$('[data-acc] .acc').forEach(function (a, _, all) {
    $('.acc_n', a).addEventListener('click', function () {
      var open = !a.classList.contains('is-open');
      all.forEach(function (o) {
        var on = o === a && open; o.classList.toggle('is-open', on); $('.acc_n', o).setAttribute('aria-expanded', on);
        gsap.to($('.acc_i', o), { height: on ? 'auto' : 0, duration: D.L, ease: E.Out, onUpdate: function () { ScrollTrigger.refresh; }, onComplete: function () { ScrollTrigger.refresh(); } });
      });
    });
  });

  /* ---------- fit text ---------- */
  function fit() { $$('[data-fit]').forEach(function (el) { el.style.fontSize = ''; var w = el.scrollWidth, pw = el.parentNode.clientWidth, fs = parseFloat(getComputedStyle(el).fontSize); var probe = document.createElement('span'); probe.style.cssText = 'display:inline-block;white-space:nowrap'; probe.textContent = el.textContent; el.textContent = ''; el.appendChild(probe); w = probe.getBoundingClientRect().width; el.textContent = probe.textContent; el.style.fontSize = (fs * pw / w) + 'px'; }); }

  /* ---------- scroll-driven scenes ---------- */
  function scenes() {
    var st = function (o) { return Object.assign({ invalidateOnRefresh: true }, o); };
    // S01 hero
    var hb = $('.hero_bg'), hin = $('.hero_bg_in');
    gsap.set(hin, { transformOrigin: '50% 75%' });
    var ht = gsap.timeline({ scrollTrigger: st({ trigger: '.hero_area', start: 'top top', end: 'bottom bottom', scrub: true }) });
    ht.to('.hero_big', { yPercent: -35, opacity: 0, ease: 'none', duration: 0.35 }, 0)
      .to('.hero_left,.hero_right', { autoAlpha: 0, ease: 'none', duration: 0.2 }, 0)
      .to('.hero_tilt', { scale: mobile ? 1.25 : 1.4, rotation: 8, ease: 'none', duration: 0.6 }, 0)
      .to('.hero_tilt', { y: function () { return -0.12 * vh(); }, ease: 'none', duration: 0.6 }, 0);
    // S02 curved line
    gsap.fromTo('.arcT', { wordSpacing: 0 }, { wordSpacing: mobile ? 39 : 144, ease: 'none', scrollTrigger: st({ trigger: '.arch1', start: 'top bottom', end: 'bottom top', scrub: true }) });
    // parallax kinds
    var PAR = { 'img': [-15, 15], 'img-out': [0, 20], 'img-in': [-20, 0], 'ctn-down': [-10, 10], 'ctn-up': [10, -10] };
    $$('[data-par]').forEach(function (el) {
      var k = el.dataset.par, p = PAR[k], ctn = k.indexOf('ctn') === 0;
      if (ctn && mobile) return;   // content parallax is desktop-only (reference columns sit flush at 390px)
      gsap.fromTo(el, { yPercent: p[0] }, { yPercent: p[1], ease: 'none', scrollTrigger: st({ trigger: el.parentNode, start: ctn ? 'top 125%' : 'top bottom', end: ctn ? 'bottom -25%' : 'bottom top', scrub: k === 'img-in' ? true : 0.5 }) });
    });
    if ($('.aer_bg_in')) gsap.fromTo('.aer_bg_in', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: st({ trigger: '.aer', start: 'top bottom', end: 'bottom top', scrub: 0.25 }) });
    // S05 horizontal track (desktop only)
    gsap.fromTo('.loc_info_s', { opacity: 0, scale: 0.75, yPercent: -20 }, { opacity: 1, scale: 1, yPercent: 0, ease: 'none', scrollTrigger: st({ trigger: '.loc', start: 'top 30%', end: 'top top', scrub: 0.5 }) });
    var lines = $$('.loc_title span'), a = [-5, 25, -15], b = [5, -25, 25];
    lines.forEach(function (l, i) { gsap.fromTo(l, { xPercent: a[i] }, { xPercent: b[i], ease: 'none', scrollTrigger: st({ trigger: '.loc', start: 'top bottom', end: 'bottom top', scrub: true }) }); });
    if (!mobile) {
      var track = $('.loc_track');
      gsap.to(track, { x: function () { return -(track.scrollWidth - vw() + 2 * pad()); }, ease: E.horScroll, scrollTrigger: st({ trigger: '.loc_area', start: '2.5% top', end: '97.5% bottom', scrub: 0.25 }) });
    }
    var route = $('[data-route] .route_line');
    gsap.set(route, { clipPath: 'inset(0% 100% 0% 0%)' });
    new IntersectionObserver(function (es, ob) { if (es[0].isIntersecting) { ob.disconnect(); gsap.to(route, { clipPath: 'inset(0% 0% 0% 0%)', duration: 2.4, ease: E.Out, delay: 0.8 }); } }, { threshold: 0.4 }).observe(route.parentNode);
    // S06 mobile: drag sideways
    if (mobile && $('.aer_bg_in')) {
      var bg = $('.aer_bg_in'), x0 = 0, cx = 0, lim = function () { return (bg.offsetWidth - vw()) / 2; };
      bg.addEventListener('pointerdown', function (e) { x0 = e.clientX - cx; bg.setPointerCapture(e.pointerId); });
      bg.addEventListener('pointermove', function (e) { if (!bg.hasPointerCapture(e.pointerId)) return; cx = Math.max(-lim(), Math.min(lim(), e.clientX - x0)); gsap.to(bg, { x: cx, duration: 0.4, ease: E.Out }); });
    }
    // S09 exit
    gsap.timeline({ scrollTrigger: st({ trigger: '.amen_area', start: 'top top', end: 'bottom bottom', scrub: true }) })
      .to('.amen_slides', { scale: 2, ease: E.In, duration: 1 }, 0).to('.amen', { opacity: 0, ease: 'none', duration: 1 }, 0);
    // S11 window intro (desktop only)
    if (!mobile) {
      var fr = $('.xp_frame'), w = $('.xp_w');
      gsap.set(w, { scale: 0.75 });
      gsap.timeline({ scrollTrigger: st({ trigger: '.xp_area', start: 'top bottom', end: function () { return '+=' + vh() * 3; }, scrub: true }) })
        .to(fr, { '--ly0': '18.500%', '--ly1': '81.500%', '--ry0': '18.500%', '--ry1': '81.500%', ease: 'none', duration: 0.5 }, 0)
        .to(fr, { '--lx1': '50%', '--rx0': '50%', ease: 'none', duration: 0.1 }, 0.5)
        .to(fr, { scale: 1.84, ease: E.InOut, duration: 0.4 }, 0.6)
        .to('.sp-xl', { xPercent: -50, ease: E.InOut, duration: 0.4 }, 0.6).to('.sp-xr', { xPercent: 50, ease: E.InOut, duration: 0.4 }, 0.6)
        .to(w, { scale: 1, ease: E.InOut, duration: 0.4 }, 0.6);
      gsap.to('.xp_bg', { yPercent: 25, ease: 'none', scrollTrigger: st({ trigger: '.xp_area', start: '55% top', end: 'bottom top', scrub: true }) });
    }
    var xpt = $$('.xp_t [data-text], [data-xp-text] [data-text]').map(function (el) { return make(el, el.dataset.text); });
    ScrollTrigger.create({ trigger: mobile ? '.xp_w' : '.xp_area', start: mobile ? 'top 90%' : '30% top', once: true, onEnter: function () { xpt.forEach(function (m, i) { m.in(i * 0.1); }); } });
    // S13 / S14
    gsap.fromTo('[data-footer-clip]', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: mobile ? 'inset(4% 32% 4% 32%)' : 'inset(8% 22% 8% 22%)', ease: 'none', scrollTrigger: st({ trigger: '.foot', start: 'top 30%', end: 'bottom bottom', scrub: 0.5 }) });
    gsap.fromTo('.foot_s', { opacity: 0, scale: 0.75 }, { opacity: 1, scale: 1, ease: 'none', scrollTrigger: st({ trigger: '.foot', start: 'top 30%', end: 'bottom bottom', scrub: 0.5 }) });
  }

  /* ---------- fixed chrome: zone colours, counter, rotating ring, scroll cue ---------- */
  var chrome = $$('.chrome'), zones = $$('[data-zone]'), ring = $('.logo_ring'), sTrack = $('.sbar_track'), sNum = $('.sbar_n'), sDown = $('.sdown'), foot = $('.foot'), rot = 0;
  function tick(time, dt) {
    var zr = zones.map(function (z) { return z.getBoundingClientRect(); });
    chrome.forEach(function (c) {
      var r = c.getBoundingClientRect(); if (!r.width) return;
      var x = r.left + r.width / 2, y = r.top + r.height / 2, zone = null;
      for (var i = 0; i < zr.length; i++) if (zr[i].top <= y && zr[i].bottom > y && zr[i].left <= x && zr[i].right >= x) zone = zones[i].dataset.zone;
      if (zone && c.__z !== zone) { c.__z = zone; c.classList.remove('c-light', 'c-color', 'c-dark'); c.classList.add('c-' + zone); }
    });
    var p = lenis.limit ? Math.max(0, Math.min(1, lenis.scroll / lenis.limit)) : 0, n = Math.round(p * 100);
    sTrack.style.setProperty('--p', p.toFixed(4)); sNum.textContent = (n < 10 ? '0' : '') + n;
    rot += (30 + 10 * Math.abs(lenis.velocity || 0)) * (dt / 1000); ring.style.transform = 'rotate(' + (rot % 360).toFixed(2) + 'deg)';
    sDown.style.opacity = foot.getBoundingClientRect().top < vh() ? 0 : 1;
  }
  gsap.ticker.add(tick);

  /* ---------- soft snap (>=992): 40ms debounce, section more than half visible ---------- */
  if (!mobile && !Q.has('nosnap')) {
    var snaps = $$('[data-snap]'), sto;
    lenis.on('scroll', function () {
      clearTimeout(sto);
      sto = setTimeout(function () {
        if (html.classList.contains('lock')) return;
        var best = null, br = 0.5;
        snaps.forEach(function (s) { var r = s.getBoundingClientRect(), vis = (Math.min(r.bottom, vh()) - Math.max(r.top, 0)) / r.height; if (vis > br) { br = vis; best = s; } });
        if (best && Math.abs(best.getBoundingClientRect().top) > 1) lenis.scrollTo(best, { duration: 1.2, easing: function (t) { return E.Ease(t); } });
      }, 40);
    });
  }

  /* ---------- anchors ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); var id = a.getAttribute('href'), t = id === '#top' ? 0 : $(id);
      closeAll(); lenis.start(); lenis.scrollTo(t, { duration: 1.6 });
    });
  });

  /* ---------- modals ---------- */
  var openEl = null;
  function lock(on) { on ? lenis.stop() : lenis.start(); }
  function openModal(name) {
    if (openEl) closeAll(true);
    var m = $('#m-' + name); if (!m) return; m.hidden = false; openEl = m; lock(true);
    var dim = $('.modal_dim', m); if (dim) gsap.fromTo(dim, { opacity: 0 }, { opacity: 1, duration: D.M, ease: E.Out });
    if (name === 'book') gsap.fromTo($('.book', m), { scale: 0, rotateX: -90, yPercent: -100, rotate: -25 }, { scale: 1, rotateX: 0, yPercent: 0, rotate: 0, duration: D.L, ease: E.Out, onComplete: function () { var f = $('#b-name'); if (f && !mobile) f.focus(); } });
    else if (name === 'menu') { gsap.fromTo(m, { yPercent: -100 }, { yPercent: 0, duration: D.M, ease: E.Out }); gsap.fromTo($$('.menu_l li, .menu_t > *', m), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: D.L, ease: E.Out, stagger: 0.1, delay: 0.2 }); }
    else gsap.fromTo($('.sheet_c', m), { yPercent: 110 }, { yPercent: 0, duration: D.M, ease: E.Out });
  }
  function closeAll(instant) {
    var m = openEl; if (!m) return; openEl = null; lock(false);
    var done = function () { m.hidden = true; gsap.set(m, { clearProps: 'transform' }); };
    if (instant) return done();
    var dim = $('.modal_dim', m); if (dim) gsap.to(dim, { opacity: 0, duration: D.M, ease: E.In });
    if (m.id === 'm-book') gsap.to($('.book', m), { rotateX: 90, yPercent: 200, rotate: 25, duration: D.M, ease: E.In, onComplete: done });
    else if (m.id === 'm-menu') gsap.to(m, { yPercent: -100, duration: D.M, ease: E.In, onComplete: done });
    else gsap.to($('.sheet_c', m), { yPercent: 110, duration: D.S, ease: E.In, onComplete: done });
  }
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openModal(b.dataset.open); }); });
  $$('[data-close]').forEach(function (b) { if (b.tagName !== 'A') b.addEventListener('click', function () { closeAll(); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  /* ---------- phones: the round logo steps aside once you leave the hero ---------- */
  (function () {
    var on = false;
    window.addEventListener('scroll', function () { var s = window.scrollY > window.innerHeight * 0.6; if (s !== on) { on = s; document.documentElement.classList.toggle('is-scrolled', s); } }, { passive: true });
  })();

  /* ---------- about: reveal once in view, rotating text ---------- */
  (function () {
    var ab = $('.ab'); if (!ab) return;
    new IntersectionObserver(function (es, ob) { if (es[0].isIntersecting) { ob.disconnect(); ab.classList.add('is-in'); } }, { threshold: 0.25 }).observe(ab);
    var its = $$('.ab_it', ab), dots = $$('.ab_dots button', ab), cur = 0, tm;
    function go(n) { cur = (n + its.length) % its.length; its.forEach(function (x, i) { x.classList.toggle('is-on', i === cur); }); dots.forEach(function (x, i) { x.classList.toggle('is-on', i === cur); }); clearInterval(tm); tm = setInterval(function () { go(cur + 1); }, 5000); }
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); }); });
    go(0);
  })();

  /* ---------- care showcase: reveal, thumbnail switch, scroll drift ---------- */
  (function () {
    var r = $('.res'); if (!r) return;
    new IntersectionObserver(function (es, ob) { if (es[0].isIntersecting) { ob.disconnect(); r.classList.add('is-in'); } }, { threshold: 0.2 }).observe(r);
    var bigs = $$('.res_big .ph', r), ths = $$('.res_th', r), cap = $('.res_cap span', r), cur = 0;
    function go(i) {
      if (i === cur) return; cur = i;
      bigs.forEach(function (x, k) { x.classList.toggle('is-on', k === i); }); ths.forEach(function (x, k) { x.classList.toggle('is-on', k === i); });
      cap.style.opacity = 0; setTimeout(function () { cap.textContent = ths[i].dataset.cap; cap.style.opacity = 1; }, 300);
    }
    var hov = window.matchMedia('(hover:hover)').matches;
    ths.forEach(function (t, i) { t.addEventListener('click', function () { go(i); }); if (hov) t.addEventListener('mouseenter', function () { go(i); }); });
    var stg = { trigger: r, start: 'top bottom', end: 'bottom top', scrub: true };
    gsap.fromTo('.res_ghost', { xPercent: 14 }, { xPercent: -6, ease: 'none', scrollTrigger: stg });
    gsap.fromTo('.res_big_in', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: Object.assign({}, stg) });
  })();

  /* ---------- hero art: image source, pointer tilt, hover / tap pop ---------- */
  $$('[data-img]').forEach(function (el) { var f = el.dataset.img; el.src = (window.VDW_IMG || {})[f] || 'assets/img/' + f; });
  $$('[data-tilt]').forEach(function (art) {
    var pop = $('.hero_pop', art);
    if (window.matchMedia('(hover:hover)').matches) {
      art.addEventListener('mouseenter', function () { art.classList.add('is-hot'); });
      art.addEventListener('mousemove', function (e) { var r = art.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; gsap.to(pop.parentNode, { rotationY: x * 22, rotationX: -y * 18, x: x * 24, duration: 0.8, ease: 'power3', overwrite: 'auto' }); });
      art.addEventListener('mouseleave', function () { art.classList.remove('is-hot'); gsap.to(pop.parentNode, { rotationY: 0, rotationX: 0, x: 0, duration: 1.2, ease: 'power3', overwrite: 'auto' }); });
    } else art.addEventListener('click', function () { art.classList.add('is-hot'); setTimeout(function () { art.classList.remove('is-hot'); }, 900); });
  });

  /* ---------- hero pins: floating card (desktop) / bottom sheet (mobile) ---------- */
  var tips = $$('.tip');
  $$('.pin').forEach(function (p) {
    var t = tips[+p.dataset.tip];
    if (mobile) { p.addEventListener('click', function () { $('#m-tip .h5').textContent = $('.h5', t).textContent; $('#m-tip .p1').textContent = $('.p1', t).textContent; openModal('tip'); }); return; }
    var mv = function (e) { gsap.to(t, { x: e.clientX + u(28.8), y: e.clientY - t.offsetHeight / 2, duration: 2.4, ease: 'power3' }); };
    p.addEventListener('mouseenter', function (e) { gsap.set(t, { x: e.clientX + u(28.8), y: e.clientY - t.offsetHeight / 2 }); gsap.to(t, { opacity: 1, duration: D.S }); });
    p.addEventListener('mousemove', mv);
    p.addEventListener('mouseleave', function () { gsap.to(t, { opacity: 0, duration: D.S }); });
  });

  /* ---------- magnetic (>=992), strength 25 ---------- */
  if (!mobile && window.matchMedia('(hover:hover)').matches) $$('[data-mag]').forEach(function (b) {
    b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); gsap.to(b, { x: ((e.clientX - r.left) / r.width - 0.5) * 50, y: ((e.clientY - r.top) / r.height - 0.5) * 50, duration: D.M, ease: E.Out, overwrite: 'auto' }); });
    b.addEventListener('mouseleave', function () { gsap.to(b, { x: 0, y: 0, duration: D.L, ease: E.Out, overwrite: 'auto' }); });
  });

  /* ---------- notice card ---------- */
  function note() {
    var n = $('#note'); if (store(['localStorage', 'vdwNote']) || Q.has('nonote')) return;
    n.hidden = false; gsap.fromTo(n, { yPercent: 120 }, { yPercent: 0, duration: D.M, ease: E.Out, delay: 0.3 });
    $$('[data-note-close]', n).forEach(function (b) { b.addEventListener('click', function () { store(['localStorage', 'vdwNote'], '1'); gsap.to(n, { yPercent: 120, duration: D.M, ease: E.In, onComplete: function () { n.hidden = true; } }); }); });
    /* the card slides away by itself once the visitor scrolls past the hero, so it never covers the page copy */
    var gone = false; window.addEventListener('scroll', function () { if (!gone && window.scrollY > window.innerHeight * 1.5) { gone = true; gsap.to(n, { yPercent: 120, duration: D.M, ease: E.In, onComplete: function () { n.hidden = true; } }); } }, { passive: true });
  }

  /* ---------- preloader ---------- */
  var pre = $('#pre'), finished = false;
  function finish() {
    if (finished) return; finished = true;
    pre.classList.add('done'); html.classList.remove('lock'); lenis.start(); gsap.set('.hero_bg_in', { scale: 1, transformOrigin: '50% 75%' });
    ScrollTrigger.refresh(); startReveals(); note();
  }
  function intro() {
    var first = !store(['sessionStorage', 'hasVisited']); store(['sessionStorage', 'hasVisited'], '1');
    if (Q.get('pre') === '0') return finish();
    if (Q.get('pre') === '1') first = true;
    html.classList.add('lock'); lenis.stop(); window.scrollTo(0, 0);
    var hin = $('.hero_bg_in'), items = $$('[data-pre]', pre).map(function (el) { return make(el, el.dataset.pre); });
    gsap.set(hin, { scale: 1.15, transformOrigin: '50% 40%' });
    /* tooth-shaped opening: a vector hole in the cover, centred on the drawn tooth, scaled until it clears the screen */
    var tb = $('.pre_tooth').getBoundingClientRect(), k = tb.width / 48;
    $('#pmc').setAttribute('transform', 'translate(' + (tb.left + 22 * k) + ' ' + (tb.top + 24.25 * k) + ')');
    var hole = { s: 0 }, pms = $('#pms'), big = Math.max(window.innerWidth, window.innerHeight) * 0.6;
    function setHole() { pms.setAttribute('transform', 'scale(' + hole.s + ')'); } setHole();
    var tl = gsap.timeline({ onComplete: finish });
    window.__pre = tl;
    if (first) {
      tl.to('.pre_draw', { strokeDashoffset: 0, duration: 1.4, ease: E.InOut }, 0.2)
        .fromTo('.pre_leaf', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.6, ease: E.Out }, 1.2)
        .add(function () { items.forEach(function (m, i) { m.in(i * 0.08); }); }, 0.6)
        .fromTo('.pre_fill', { scaleX: 0 }, { scaleX: 1, duration: 2, ease: E.InOut }, 0.2)
        .to({}, { duration: 0.3 });
    } else gsap.set('.pre_in', { autoAlpha: 0 });
    tl.to('.pre_in', { autoAlpha: 0, duration: 0.4, ease: E.Out }, first ? '>' : 0.1)
      .to(hole, { s: k, duration: 0.5, ease: E.Out, onUpdate: setHole }, '<')
      .to(hole, { s: big, duration: 1.5, ease: E.diveIn, onUpdate: setHole }, '>')
      .to(hin, { scale: 1, duration: 1.5, ease: E.InOut }, '<')
      .add(function () { html.classList.remove('lock'); lenis.start(); startReveals(); }, '<40%');
    setTimeout(function () { if (!finished) { tl.kill(); finish(); } }, 14000);   // loader failsafe
  }

  /* ---------- boot ---------- */
  var bp = mobile; window.addEventListener('resize', function () { var m = window.matchMedia('(max-width:991px)').matches; if (m !== bp) location.reload(); else { fit(); } });
  function boot() { fit(); scenes(); ScrollTrigger.refresh(); intro(); window.__vdwReady = true; }
  var booted = false, go = function () { if (!booted) { booted = true; boot(); } };
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(go); setTimeout(go, 2500); } else go();
  }
})();
