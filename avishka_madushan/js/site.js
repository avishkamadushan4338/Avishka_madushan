/* ═══════════════════════════════════════════════════════════
   Avishka Madushan: scroll scenes, filters and dialogs
   The page is complete without this file. Scenes run only when
   <html> has the class "motion" (set in the page head).
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var root = document.documentElement;
  var MOTION = root.classList.contains('motion');
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };

  /* ── Dialogs: case studies, articles and the phone menu ── */
  function openDialog(id) {
    var dialog = document.getElementById(id);
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  $$('[data-open]').forEach(function (button) {
    button.addEventListener('click', function () { openDialog(button.dataset.open); });
  });
  $('.menu-open').addEventListener('click', function () { openDialog('menu'); });
  $$('dialog').forEach(function (dialog) {
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('[data-close]') || e.target.closest('a[href^="#"]')) dialog.close();
    });
  });

  /* ── Project filters ── */
  var filters = $$('[data-filter]');
  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      filters.forEach(function (b) { b.setAttribute('aria-pressed', b === button); });
      $$('.card').forEach(function (card) {
        var match = button.dataset.filter === 'all' || card.dataset.type.split(' ').indexOf(button.dataset.filter) > -1;
        card.classList.toggle('off', !match);
        card.inert = !match;
      });
    });
  });

  if (!MOTION) {
    $$('.path li').forEach(function (li) { li.classList.add('lit'); });
    return;
  }

  /* ── Reveals ── */
  $$('.reveal, .name').forEach(function (el) {
    $$('i', el).forEach(function (word, i) { word.style.setProperty('--i', i); });
  });
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  $$('.reveal, .rise, .cables').forEach(function (el) { seen.observe(el); });

  /* light sweeps run only in the sections on screen */
  var live = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle('live', e.isIntersecting); });
  });
  $$('.opening, .projects, .services, .education, .blog, .contact').forEach(function (el) { live.observe(el); });

  /* ── Helpers ── */
  var sin = Math.sin, cos = Math.cos;
  function clamp(x) { return Math.min(1, Math.max(0, x)); }
  function part(x, a, b) { return clamp((x - a) / (b - a)); }
  function out(x) { return 1 - Math.pow(1 - x, 4); }
  function inOut(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function turn(x) { return x.toFixed(2) + 'deg'; }
  function px(x) { return x.toFixed(1) + 'px'; }

  var vw, vh, rem, wide, deck, orbiting, phone;
  function measure() {
    vw = root.clientWidth;
    vh = window.innerHeight;
    wide = vw >= 1000;
    /* these match the media queries in css/site.css */
    deck = wide && vh >= 740;
    orbiting = wide && vh >= 600;
    phone = vw <= 760 || vh <= 560 || vw <= vh;
    rem = parseFloat(getComputedStyle(root).fontSize);
  }

  /* scroll values are eased a little, so scenes glide instead of stepping */
  var eased = {};
  function ease(key, target, dt) {
    if (eased[key] === undefined) eased[key] = target;
    eased[key] += (target - eased[key]) * (1 - Math.exp(-dt * 14));
    if (Math.abs(target - eased[key]) < 0.0004) eased[key] = target;
    return eased[key];
  }
  function near(rect) { return rect.bottom > -vh * 0.3 && rect.top < vh * 1.3; }

  var pointer = { x: 0, y: 0 };
  if (window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('pointermove', function (e) {
      pointer.x = e.clientX / vw * 2 - 1;
      pointer.y = e.clientY / vh * 2 - 1;
    }, { passive: true });
  }

  /* ── Scene 1: the portrait walks from the hero to the introduction ── */
  var opening = $('.opening'), me = $('.me'), photo = $('.me-photo'), light = $$('.me-light'), glow = $('.me-glow');
  var name = $('.name'), intro = [$('.hero-intro'), $('.hero-actions')];
  var city = $('.city'), cityDim = $('.city-dim'), marks = $$('.mark'), door = $('.door'), swing = 0, lastTop = 0;
  /* scrolling drives down the street */
  function drawCity(t, dt, top, k, mx, my) {
    var a = out(part(t, 0, 2.6)), away = Math.min(1, k * 1.9);
    city.style.transform = 'translate3d(' + px(mx * -14) + ',' + px(my * -6) + ',0) scale(' + (mix(1.22, 1.02, a) + k * 0.55 + sin(t * 0.25) * 0.008).toFixed(4) + ')';
    cityDim.style.opacity = mix(0.9, k * 0.72, a).toFixed(3);
    /* the code symbols swing, harder when the page moves */
    swing += (Math.min(9, Math.abs(top - lastTop) * 0.3) - swing) * Math.min(1, dt * 2.4);
    lastTop = top;
    marks.forEach(function (mark, i) {
      var r = out(part(t, 0.9 + i * 0.2, 2.4 + i * 0.2));
      mark.style.transform = 'translate3d(' + px(mx * -20) + ',' + px((r - 1 - k * 1.2) * vh * 0.5) + ',0) rotate(' +
        turn(sin(t * 2.1 + i * 1.3) * (3.2 + swing) + (1 - r) * 14) + ')';
    });
  }

  function drawMe(t, dt) {
    var rect = opening.getBoundingClientRect();
    if (rect.bottom < 0) return;
    var p = ease('me', phone ? 0 : part(-rect.top, vh * 0.08, vh * 0.92), dt), k = inOut(p);
    var a = out(part(t, 0.2, 2.2));
    var mx = ease('mx', pointer.x, dt * 0.45), my = ease('my', pointer.y, dt * 0.45);
    drawCity(t, dt, rect.top, k, mx, my);
    /* nearer than the city, so the photo moves more; it steps forward while it crosses the street */
    me.style.transform = 'translate3d(' + px(k * vw * 0.255 - mx * 9) + ',' + px((1 - a) * vh * 0.34) + ',0) scale(' + (mix(0.9, 1, a) + sin(p * Math.PI) * 0.06 - k * 0.14).toFixed(4) + ')';
    /* a glass door full of code rises behind the portrait */
    var d = phone ? 0 : out(part(k, 0.3, 1));
    door.style.visibility = d ? 'visible' : 'hidden';
    door.style.opacity = Math.min(1, d * 1.4).toFixed(3);
    door.style.transform = 'perspective(1200px) translate3d(' + px(mx * 6) + ',' + px((1 - d) * vh * 0.4) + ',0) rotateY(' + turn((1 - d) * 70 + sin(t * 0.6) * 3) + ')';
    me.style.opacity = part(t, 0.2, 0.9);
    var breath = 'scaleY(' + (1 + sin(t * 1.4) * 0.0022).toFixed(5) + ')';
    photo.style.transform = breath;
    light.forEach(function (el) { el.style.transform = breath; });
    glow.style.transform = 'scale(' + (1 + sin(t * 0.8) * 0.03).toFixed(4) + ')';

    name.classList.toggle('in', t > 1.1);
    var gone = phone ? 0 : part(-rect.top, vh * 0.03, vh * 0.3);
    if (!phone) {
      name.style.opacity = 1 - gone;
      name.style.transform = 'translateY(-50%) scale(' + (1 + gone * 0.1).toFixed(4) + ')';
    }
    intro.forEach(function (el, i) {
      var k2 = out(part(t, 1.5 + i * 0.15, 2.6 + i * 0.15));
      el.style.opacity = k2 * (1 - gone);
      el.style.visibility = gone === 1 ? 'hidden' : '';
      el.style.transform = 'translateY(' + px((1 - k2) * 34) + ')';
    });
  }

  /* ── Scene 2: project cards turn into place ── */
  var projects = $('.projects'), cards = $$('.card'), arts = cards.map(function (c) { return $('.card-art', c); });
  function drawCards(t, dt) {
    var rect = projects.getBoundingClientRect();
    if (!near(rect)) return;
    var p = deck ? ease('deck', part(vh * 0.55 - rect.top, 0, vh * 1.35), dt) : 0;
    cards.forEach(function (card, i) {
      var k, pop;
      if (deck) {
        k = out(part(p, i * 0.14, 0.5 + i * 0.14));
        pop = out(part(p, 0.24 + i * 0.14, 0.72 + i * 0.14));
      } else {
        /* offsetTop ignores the card's own transform */
        var top = rect.top + card.offsetTop;
        var q = ease('card' + i, part(vh - top, vh * 0.02, vh * (wide ? 0.6 : 0.5)), dt);
        k = out(clamp(q * 1.05)); pop = out(part(q, 0.35, 1));
      }
      var side = wide ? 1 - i : i % 2 ? -1 : 1;
      card.style.transform = 'translate3d(' + px((1 - k) * side * -vw * 0.05) + ',' + px((1 - k) * vh * (wide ? 0.75 : 0.22)) + ',' + px((1 - k) * -420) + ') rotateY(' +
        turn((1 - k) * (wide ? -95 : side * -38) + (wide ? side * 3 + sin(t * 1.1 + i * 0.8) * 2.4 + pointer.x * 2 : sin(t + i) * 1.4)) + ') rotateX(' + turn((1 - k) * 34) + ')';
      card.style.setProperty('--lie', out(part(pop, 0.25, 1)).toFixed(3));
      arts[i].style.transform = 'translate3d(' + px(sin(t * 1.3 + i) * 4) + ',' + px(sin(t * 1.7 + i) * 6) + ',' + px(mix(48, 90, pop)) + ') scale(' + mix(0.72, 1, pop).toFixed(3) +
        ') rotateY(' + turn(sin(t * 1.4 + i) * 7) + ') rotateZ(' + turn(i === 1 ? sin(t * 2.2) * 3 : 0) + ')';
    });
  }

  /* ── Scene 3: services orbit, the one in front is explained ── */
  var services = $('.services'), podium = $('.podium'), items = $$('.orbit li'), objects = items.map(function (li) { return $('.orbit-art', li); });
  var step = Math.PI * 2 / items.length;
  function drawOrbit(t, dt) {
    var rect = services.getBoundingClientRect();
    if (!near(rect)) return;
    if (!orbiting) {
      items.forEach(function (li, i) {
        var q = ease('item' + i, part(vh - rect.top - li.offsetTop, 0, vh * 0.5), dt), k = out(q), side = i % 2 ? 1 : -1;
        objects[i].style.transform = 'translate3d(' + px((1 - k) * side * vw * 0.4) + ',' + px(sin(t * 1.5 + i) * 6) + ',0) rotateY(' + turn((1 - k) * side * 90 + sin(t + i) * 9) + ')';
        li.classList.remove('front');
      });
      return;
    }
    var enter = out(ease('enter', part(vh - rect.top, vh * 0.25, vh * 1.05), dt));
    var scroll = part(-rect.top, vh * 0.1, rect.height - vh * 1.15) * (items.length - 1);
    /* rest on each service, then turn quickly to the next */
    var whole = Math.floor(scroll), spin = ease('spin', whole + inOut(part(scroll - whole, 0.3, 0.9)), dt);
    var radius = Math.min(vw * 0.36, 38.75 * rem), current = Math.round(spin);
    podium.style.transform = 'translate3d(0,' + px((1 - enter) * vh * 0.36 + sin(t * 0.9) * 3) + ',0) scale(' + mix(0.7, 1, enter).toFixed(4) + ')';
    items.forEach(function (li, i) {
      var a = (i - spin) * step + (1 - enter) * 2.4, f = 0.5 + 0.5 * cos(a);
      var s = mix(0.42, 1.12, f) * mix(0.5, 1, enter);
      objects[i].style.transform = 'translate3d(' + px(sin(a) * radius * mix(1.7, 1, enter)) + ',' + px(mix(-vh * 0.13, -vh * 0.02, f) + sin(t * 1.5 + i) * 7 + (1 - enter) * vh * 0.5) +
        ',0) scale(' + s.toFixed(3) + ') rotateY(' + turn(sin(a) * 28 + sin(t + i) * 7) + ')';
      objects[i].style.zIndex = Math.round(f * 20);
      objects[i].style.filter = 'brightness(' + mix(0.42, 1, f).toFixed(2) + ')';
      li.classList.toggle('front', enter > 0.9 && i === current);
    });
  }

  /* ── Scene 4: the toolkit builds itself as a keyboard, then a wave of light types on it ── */
  var toolkit = $('.toolkit'), keys = $$('.keys li'), caps = keys.map(function (li) { return $('.key', li); });
  var board = $('.board'), panels = $$('.keys');
  /* distance from the top of the section, without the element's own transform */
  function topOf(el) { var y = 0; while (el && el !== toolkit) { y += el.offsetTop; el = el.offsetParent; } return y; }
  function drawKeys(t, dt) {
    var rect = toolkit.getBoundingClientRect();
    if (!near(rect)) return;
    /* the panel rises first, then the keys land on it */
    (vw > 760 ? [board] : panels).forEach(function (panel, i) {
      var k = out(ease('panel' + i, part(vh - rect.top - topOf(panel), -vh * 0.1, vh * 0.3), dt));
      panel.style.transform = k === 1 ? '' : 'translate3d(0,' + px((1 - k) * vh * 0.3) + ',0) scale(' + mix(0.86, 1, k).toFixed(4) + ')';
    });
    keys.forEach(function (li, i) {
      var row = vw > 760 ? Math.floor(i / 7) : 0, col = vw > 760 ? i % 7 : i % 3;
      var top = rect.top + topOf(li);
      var k = out(ease('key' + i, part(vh - top - col * vh * 0.035, 0, vh * 0.42), dt));
      li.style.transform = k === 1 ? '' : 'translate3d(' + px((1 - k) * (col - (vw > 760 ? 3 : 1)) * 60) + ',' + px((1 - k) * vh * 0.5) + ',' + px((1 - k) * -500) + ') rotateX(' + turn((1 - k) * 80) +
        ') rotateY(' + turn((1 - k) * (i % 2 ? 110 : -110)) + ')';
      li.style.opacity = clamp(k * 1.6);
      var press = k === 1 ? Math.pow(Math.max(0, sin(t * 1.9 - col * 0.42 - row * 0.9)), 18) : 0;
      caps[i].style.transform = press > 0.01 ? 'translateY(' + px(press * 7) + ') scaleY(' + (1 - press * 0.05).toFixed(3) + ')' : '';
      caps[i].style.filter = press > 0.01 ? 'brightness(' + (1 + press * 0.85).toFixed(2) + ')' : '';
    });
  }

  /* ── Scene 5: light runs down the education path ── */
  var path = $('.path'), stops = $$('.path li');
  function drawPath(dt) {
    var rect = path.getBoundingClientRect();
    if (!near(rect)) return;
    var p = ease('path', part(vh * 0.66 - rect.top, 0, rect.height - 60), dt);
    path.style.setProperty('--p', p.toFixed(4));
    stops.forEach(function (li) { li.classList.toggle('lit', p * (rect.height - 54) + 14 > li.offsetTop); });
  }

  /* ── Scene 6: the square at the end of the street, where the laptop writes code ── */
  var contact = $('.contact'), plaza = $('.plaza-city'), laptop = $('.laptop'), beam = $('.laptop-beam'), code = $('.laptop-code');
  /* lower edge of every code line at the left of the screen and its slope, in thousandths of the picture; then where the line starts and ends */
  var lines = [[161, 12, 95, 220], [191, 10, 105, 305], [217, 8, 110, 290], [239, 5, 115, 370], [264, 2, 120, 245], [289, 2, 125, 465], [317, -10, 140, 315], [343, -24, 150, 320], [374, -46, 155, 435],
    [407, -56, 160, 330], [441, -72, 170, 415], [473, -82, 175, 510], [504, -92, 215, 370], [536, -104, 220, 455], [580, -110, 230, 410]];
  function typed(row, x) {
    function edge(i, at) { return i < 0 ? 0 : (lines[i][0] + lines[i][1] * (at - 150) / 200) / 10; }
    var y = function (i, at) { return edge(i, at).toFixed(2) + '%'; };
    if (row >= lines.length) return 'none';
    return 'polygon(0 0,100% 0,100% ' + y(row - 1, 1000) + ',' + x / 10 + '% ' + y(row - 1, x) + ',' + x / 10 + '% ' + y(row, x) + ',0 ' + y(row, 0) + ')';
  }
  function drawContact(t, dt) {
    var rect = contact.getBoundingClientRect();
    if (!near(rect)) return;
    var p = ease('contact', part(vh - rect.top, vh * 0.15, phone ? Math.min(rect.height, vh * 1.25) : rect.height), dt), k = out(part(p, phone ? 0.25 : 0.18, phone ? 0.95 : 0.72));
    var mx = ease('mx', pointer.x, dt * 0.45);
    plaza.style.transform = 'translate3d(' + px(mx * -12) + ',0,0) scale(' + (mix(1.34, 1, inOut(p)) + sin(t * 0.25) * 0.006).toFixed(4) + ')';
    laptop.style.transform = 'translate3d(' + px(mx * -22) + ',' + px((1 - k) * vh * (phone ? -0.16 : -0.55) + sin(t * 1.3) * 6 * k) + ',0) rotateY(' + turn((1 - k) * -80 + sin(t * 0.7) * 5 + mx * 4) + ') scale(' + mix(0.7, 1, k).toFixed(4) + ')';
    laptop.style.opacity = phone ? clamp(k * 1.6).toFixed(3) : '';
    beam.style.opacity = (k * (0.82 + sin(t * 1.7) * 0.18)).toFixed(3);
    /* one line after another, a pause to read it, then a new file */
    var cycle = k > 0.9 ? (t * 1.9) % (lines.length + 9) : lines.length, row = Math.floor(cycle), line = lines[row];
    code.style.clipPath = line ? typed(row, Math.round(mix(line[2], line[3], Math.min(1, (cycle - row) * 1.25)))) : 'none';
  }

  /* ── Header hides while reading down, returns on the way up ── */
  var top = $('.top'), last = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    top.classList.toggle('solid', y > vh * 0.5);
    if (Math.abs(y - last) > 6) { top.classList.toggle('away', y > last && y > vh * 0.5); last = y; }
  }, { passive: true });
  top.addEventListener('focusin', function () { top.classList.remove('away'); });

  /* ── Keeps scrolling smooth: when frames keep arriving late, the light effects rest ── */
  var frames = 0, spent = 0, slow = 0;
  function watch(ms) {
    if (slow > 1 || clock < 3 || ms > 250) return;
    spent += ms;
    if (++frames < 45) return;
    if (spent / frames > 24 && ++slow > 1) root.classList.add('calm');
    frames = spent = 0;
  }

  /* ── One loop draws whatever is on screen; browsers pause it in hidden tabs ── */
  measure();
  window.addEventListener('resize', measure);

  function draw(t, dt) {
    drawMe(t, dt);
    drawCards(t, dt);
    drawOrbit(t, dt);
    drawKeys(t, dt);
    drawPath(dt);
    drawContact(t, dt);
  }
  var clock = 0, before;
  function loop(now) {
    var dt = Math.min((now - (before === undefined ? now : before)) / 1000, 0.1);
    var late = before === undefined ? 0 : now - before;
    before = now;
    clock += dt;
    /* the page rests while a dialog is in front of it */
    if (!$('dialog[open]')) { watch(late); draw(clock, dt); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
