/* Finca Viñavida · v5
   GSAP + ScrollTrigger + Lenis (incluidos en js/). Sin dependencias externas. */
(function () {
  'use strict';

  var html = document.documentElement;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  if (!hasGsap) { html.classList.remove('js'); }
  else { gsap.registerPlugin(ScrollTrigger); }

  /* ---------- Scroll suave ---------- */
  var lenis = null;
  if (hasGsap && window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  function goTo(target) {
    var el = target === '#inicio' ? 0 : $(target);
    if (el === null) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.6 });
    else if (el === 0) window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- Menú móvil ---------- */
  var menu = $('#menu');
  var menuBtn = $('.hd__menu');
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = window.VV ? VV.t(open ? 'Cerrar' : 'Menú') : (open ? 'Cerrar' : 'Menú');
    if (lenis) { open ? lenis.stop() : lenis.start(); }
    document.body.style.overflow = open ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      e.preventDefault();
      if (!menu.hidden) setMenu(false);
      goTo(id);
    });
  });

  /* ---------- Newsletter (solo interfaz) ---------- */
  var form = $('#news');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('#news-email');
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    form.classList.toggle('is-error', !ok);
    if (!ok) { input.focus(); return; }
    form.hidden = true;
    $('.news__ok').hidden = false;
  });

  /* ---------- Portada: entrada ---------- */
  var introDone = false;
  function intro() {
    if (introDone) return;
    introDone = true;
    if (!hasGsap || reduce) return;
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo('.hero__img', { opacity: 0, scale: 0.82, rotate: -25 }, { opacity: 1, scale: 1, rotate: 0, duration: 2.2 }, 0)
      .fromTo('.hero__ring', { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'power2.out' }, 0.7)
      .fromTo('.hero__word--l .hero__in', { opacity: 0, x: 70 }, { opacity: 1, x: 0, duration: 1.8 }, 0.25)
      .fromTo('.hero__word--r .hero__in', { opacity: 0, x: -70 }, { opacity: 1, x: 0, duration: 1.8 }, 0.25)
      .fromTo('.hero__sub', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out' }, 0.9)
      .fromTo('.hero__foot', { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out' }, 1.1);
  }

  /* ---------- Puerta de edad ---------- */
  var gate = $('#gate');
  var KEY = 'vinavida-age';
  var passed = /[?&]skip\b/.test(location.search);
  try { passed = passed || localStorage.getItem(KEY) === 'si'; } catch (e) {}

  if (passed) {
    html.classList.add('no-gate');
    intro();
  } else {
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
    var first = $('[data-gate="si"]', gate);
    setTimeout(function () { first.focus({ preventScroll: true }); }, 50);
    gate.addEventListener('click', function (e) {
      var b = e.target.closest('[data-gate]');
      if (!b) return;
      if (b.getAttribute('data-gate') === 'si') {
        try { localStorage.setItem(KEY, 'si'); } catch (err) {}
        gate.classList.add('is-out');
        document.body.style.overflow = '';
        if (lenis) lenis.start();
        setTimeout(intro, 280);
        setTimeout(function () { gate.hidden = true; }, 900);
      } else {
        $('.gate__no', gate).hidden = false;
      }
    });
  }

  if (!hasGsap) return;

  /* ---------- Títulos: preparar palabras ---------- */
  function splitWords(el) {
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var o = document.createElement('span'); o.className = 'wm';
            var i = document.createElement('span'); i.className = 'wi'; i.textContent = part;
            o.appendChild(i); frag.appendChild(o);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR' && n.tagName.toLowerCase() !== 'svg') {
          walk(n);
        }
      });
    })(el);
    return $$('.wi', el);
  }
  var splits = reduce ? [] : $$('[data-split]').map(function (el) { return { el: el, words: splitWords(el) }; });
  splits.forEach(function (s) { gsap.set(s.words, { yPercent: 115 }); });

  /* ---------- Pines (escritorio): portada y tramo horizontal ---------- */
  var mm = gsap.matchMedia();
  mm.add({
    desk: '(min-width: 821px) and (prefers-reduced-motion: no-preference)',
    mob: '(max-width: 820px) and (prefers-reduced-motion: no-preference)'
  }, function (ctx) {
    var disc = $('.hero__disc');

    if (ctx.conditions.mob) {
      // Celular: sin fijar, el círculo crece un poco y las palabras se van
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
        .to(disc, { scale: 1.18 }, 0)
        .to('.hero__word--l', { yPercent: -40, opacity: 0 }, 0)
        .to('.hero__word--r', { yPercent: 40, opacity: 0 }, 0)
        .to('.hero__meta', { opacity: 0, duration: 0.4 }, 0);
      return;
    }
    if (!ctx.conditions.desk) return;

    // Portada: el círculo crece y empuja las palabras
    var d0 = function () { return Math.max(150, Math.min(innerWidth * 0.19, 330)); };
    var d1 = function () { return Math.min(innerHeight * 0.74, innerWidth * 0.54, 820); };
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=110%', pin: true, scrub: 0.6, invalidateOnRefresh: true }
    })
      .fromTo(disc, { width: d0, height: d0 }, { width: d1, height: d1, duration: 1 }, 0)
      .to('.hero__word--l', { x: function () { return -innerWidth * 0.16; }, opacity: 0, duration: 0.75 }, 0)
      .to('.hero__word--r', { x: function () { return innerWidth * 0.16; }, opacity: 0, duration: 0.75 }, 0)
      .to('.hero__ring text', { opacity: 0, duration: 0.35 }, 0)
      .to('.hero__meta', { opacity: 0, duration: 0.3 }, 0);

    // Un año en la finca: el scroll vertical mueve el tramo hacia el costado
    var track = $('.year__track');
    var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
    var hz = gsap.to(track, {
      x: function () { return -dist(); },
      ease: 'none',
      scrollTrigger: {
        trigger: '.year', start: 'top top', end: function () { return '+=' + dist(); },
        pin: true, scrub: 0.7, invalidateOnRefresh: true
      }
    });
    gsap.to('.year__bar span', {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: '.year', start: 'top top', end: function () { return '+=' + dist(); }, scrub: 0.7, invalidateOnRefresh: true }
    });
    $$('.year__item').forEach(function (item) {
      gsap.fromTo($('.year__img', item), { clipPath: 'inset(12% 0% 12% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: item, containerAnimation: hz, start: 'left right', end: 'left 45%', scrub: true }
      });
      gsap.fromTo($('img', item), { xPercent: -5 }, {
        xPercent: 5, ease: 'none',
        scrollTrigger: { trigger: item, containerAnimation: hz, start: 'left right', end: 'right left', scrub: true }
      });
      if (item.getBoundingClientRect().left < innerWidth * 0.82) return; // ya visible al llegar
      gsap.fromTo($$('.year__meta, .year__title, .year__txt', item), { opacity: 0, y: 22 }, {
        opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.08,
        scrollTrigger: { trigger: item, containerAnimation: hz, start: 'left 82%', toggleActions: 'play none none reverse' }
      });
    });

    return function () { gsap.set([disc, '.hero__word', '.hero__ring text', '.hero__meta', track], { clearProps: 'all' }); };
  });

  /* ---------- Fondo con imágenes: cambia según la sección ---------- */
  var bgLayers = $$('.bgfx__layer');
  var bgNow = 0;
  function setBg(i) {
    if (i === bgNow || !bgLayers[i]) return;
    bgNow = i;
    bgLayers.forEach(function (l, k) { l.classList.toggle('is-on', k === i); });
  }
  if (bgLayers.length && html.classList.contains('bg-on')) {
    [['#inicio', 0], ['#finca', 1], ['.wide', 1], ['#vinos', 2], ['#chacayes', 3], ['#anio', 4], ['#experiencia', 5], ['#visitanos', 0], ['.ft', 0]].forEach(function (m) {
      var el = $(m[0]);
      if (!el) return;
      ScrollTrigger.create({
        trigger: el, start: 'top 55%', end: 'bottom 55%',
        onToggle: function (self) { if (self.isActive) setBg(m[1]); }
      });
    });
  }

  if (reduce) { ScrollTrigger.refresh(); return; }

  /* ---------- Header: fondo y progreso en el logo ---------- */
  var hd = $('#hd');
  ScrollTrigger.create({
    trigger: '#finca', start: 'top top+=' + 80,
    onEnter: function () { hd.classList.add('is-solid'); },
    onLeaveBack: function () { hd.classList.remove('is-solid'); }
  });
  ScrollTrigger.create({
    trigger: '#experiencia', start: 'top top+=38', end: 'bottom top+=38',
    toggleClass: { targets: hd, className: 'is-dark' }
  });
  var prog = $('.hd__logo .prog');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (self) { prog.style.strokeDashoffset = String(1 - self.progress); }
  });

  /* ---------- Títulos que suben ---------- */
  splits.forEach(function (s) {
    ScrollTrigger.create({
      trigger: s.el, start: 'top 88%', once: true,
      onEnter: function () { gsap.to(s.words, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.06 }); }
    });
  });

  /* ---------- La finca: palabra por palabra y números que cuentan ---------- */
  var lead = $('[data-words]');
  if (lead) {
    lead.innerHTML = lead.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    gsap.fromTo($$('.w', lead), { opacity: 0.14 }, {
      opacity: 1, stagger: 0.08, ease: 'none',
      scrollTrigger: { trigger: lead, start: 'top 82%', end: 'bottom 48%', scrub: true }
    });
  }
  $$('[data-count]').forEach(function (dd) {
    var to = +dd.getAttribute('data-count');
    var o = { v: 0 };
    dd.textContent = '0';
    ScrollTrigger.create({
      trigger: dd, start: 'top 92%', once: true,
      onEnter: function () {
        gsap.to(o, { v: to, duration: 2, ease: 'power2.out', onUpdate: function () { dd.textContent = Math.round(o.v); } });
      }
    });
  });

  /* ---------- Imagen ancha: se abre al bajar ---------- */
  gsap.fromTo('.wide__frame', { clipPath: 'inset(10% 14% 10% 14%)' }, {
    clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
    scrollTrigger: { trigger: '.wide', start: 'top 95%', end: 'top 20%', scrub: true }
  });
  gsap.fromTo('.wide__frame img', { scale: 1.2 }, {
    scale: 1, ease: 'none',
    scrollTrigger: { trigger: '.wide__frame', start: 'top bottom', end: 'bottom top', scrub: true }
  });

  /* ---------- Vinos: las botellas suben ---------- */
  var bottles = $$('.wine__panel img');
  gsap.set(bottles, { yPercent: 16, opacity: 0 });
  ScrollTrigger.create({
    trigger: '.wines__grid', start: 'top 80%', once: true,
    onEnter: function () { gsap.to(bottles, { yPercent: 0, opacity: 1, duration: 1.6, ease: 'expo.out', stagger: 0.14, delay: 0.25 }); }
  });

  /* ---------- Los Chacayes: la foto se abre y las líneas se dibujan ---------- */
  gsap.set('.terroir__img', { clipPath: 'inset(100% 0% 0% 0%)' });
  ScrollTrigger.create({
    trigger: '.terroir__img', start: 'top 82%', once: true,
    onEnter: function () { gsap.to('.terroir__img', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' }); }
  });
  gsap.fromTo('.terroir__img img', { yPercent: -6 }, {
    yPercent: 6, ease: 'none',
    scrollTrigger: { trigger: '.terroir__img', start: 'top bottom', end: 'bottom top', scrub: true }
  });
  var facts = $('.facts');
  var lines = [facts].concat($$('.facts > div'));
  var factTxt = $$('.facts dt, .facts dd');
  gsap.set(lines, { '--lw': '0%' });
  gsap.set(factTxt, { opacity: 0, y: 14 });
  ScrollTrigger.create({
    trigger: facts, start: 'top 85%', once: true,
    onEnter: function () {
      gsap.timeline()
        .to(lines, { '--lw': '100%', duration: 1.2, ease: 'power3.inOut', stagger: 0.12 }, 0)
        .to(factTxt, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06 }, 0.3);
    }
  });

  /* ---------- Experiencia: aparece dentro de un círculo ---------- */
  gsap.fromTo('.exp', { clipPath: 'circle(3% at 50% 30%)' }, {
    clipPath: 'circle(95% at 50% 30%)', ease: 'power2.in',
    scrollTrigger: { trigger: '.exp', start: 'top bottom', end: 'top top', scrub: true }
  });
  gsap.fromTo('.exp__img img', { yPercent: -6 }, {
    yPercent: 6, ease: 'none',
    scrollTrigger: { trigger: '.exp__img', start: 'top bottom', end: 'bottom top', scrub: true }
  });
  gsap.set('.exp__img', { clipPath: 'inset(0% 0% 0% 100%)' });
  ScrollTrigger.create({
    trigger: '.exp__img', start: 'top 75%', once: true,
    onEnter: function () { gsap.to('.exp__img', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' }); }
  });

  /* ---------- Pie: el sello gira con el scroll ---------- */
  gsap.fromTo('.ft__o .mark', { rotate: -120 }, {
    rotate: 0, ease: 'none',
    scrollTrigger: { trigger: '.ft', start: 'top bottom', end: 'bottom bottom', scrub: true }
  });

  /* ---------- Apariciones generales ---------- */
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: function (els) {
      gsap.to(els, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', stagger: 0.09, overwrite: true });
    }
  });

  ScrollTrigger.sort();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
