/* ═══════════════════════════════════════════════════════════
   Avishka Madushan: scroll scenes, snow, filters and dialogs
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

  /* ── Pause or play all animation; the choice is remembered ── */
  var pause = $('.pause'), still = false;
  try { still = localStorage.getItem('am-motion') === 'off'; } catch (e) {}
  if (MOTION || still) {
    pause.hidden = false;
    pause.textContent = still ? 'Play animation' : 'Pause animation';
    pause.addEventListener('click', function () {
      try { localStorage.setItem('am-motion', still ? 'on' : 'off'); } catch (e) { return; }
      location.reload();
    });
  }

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
  $$('.reveal, .rise').forEach(function (el) { seen.observe(el); });

  /* light sweeps run only in the sections on screen */
  var live = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle('live', e.isIntersecting); });
  });
  $$('.opening, .projects, .services, .contact').forEach(function (el) { live.observe(el); });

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
  var city = $('.city'), cityDim = $('.city-dim'), bells = $$('.bells'), swing = 0, lastTop = 0;
  /* scrolling drives down the snowy street */
  function drawCity(t, dt, top, k, mx, my) {
    var a = out(part(t, 0, 2.6)), away = Math.min(1, k * 1.9);
    city.style.transform = 'translate3d(' + px(mx * -14) + ',' + px(my * -6) + ',0) scale(' + (mix(1.22, 1.02, a) + k * 0.55 + sin(t * 0.25) * 0.008).toFixed(4) + ')';
    cityDim.style.opacity = mix(0.9, k * 0.72, a).toFixed(3);
    /* bells swing on their ribbons, harder when the page moves */
    swing += (Math.min(9, Math.abs(top - lastTop) * 0.3) - swing) * Math.min(1, dt * 2.4);
    lastTop = top;
    bells.forEach(function (bell, i) {
      var r = out(part(t, 0.9 + i * 0.2, 2.4 + i * 0.2));
      bell.style.transform = 'translate3d(' + px(mx * -20) + ',' + px((r - 1 - k * 1.2) * vh * 0.5) + ',0) rotate(' +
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
    me.style.transform = 'translate3d(' + px(k * vw * 0.255 - mx * 9) + ',' + px((1 - a) * vh * 0.34) + ',0) scale(' + (mix(0.9, 1, a) + sin(p * Math.PI) * 0.06).toFixed(4) + ')';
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
  var services = $('.services'), items = $$('.orbit li'), objects = items.map(function (li) { return $('.orbit-art', li); });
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
  function drawKeys(t, dt) {
    var rect = toolkit.getBoundingClientRect();
    if (!near(rect)) return;
    keys.forEach(function (li, i) {
      var row = vw > 760 ? Math.floor(i / 7) : 0, col = vw > 760 ? i % 7 : i % 3;
      var top = rect.top + li.offsetTop;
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
    laptop.style.transform = 'translate3d(' + px(mx * -22) + ',' + px((1 - k) * vh * -0.55 + sin(t * 1.3) * 6 * k) + ',0) rotateY(' + turn((1 - k) * -80 + sin(t * 0.7) * 5 + mx * 4) + ') scale(' + mix(0.7, 1, k).toFixed(4) + ')';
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

  /* ── Natural snowfall: a volume of flakes with wind gusts, distance blur and motion streaks ── */
  function createSnow() {
    var canvas = $('#snow');
    if (!root.classList.contains('winter')) return null;
    var gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    var program = gl.createProgram();
    [[gl.VERTEX_SHADER,
      'attribute vec3 pos;attribute vec4 q;uniform vec2 size;uniform float t,sc,ratio;varying float al,asp,ang,soft,sd;varying vec3 tint;' +
      'void main(){float dc=10.,F=720.*1.866*ratio;float asr=max(size.x/size.y,1.);float d=3.6+25.*sqrt(pos.z);float Hh=d*.74,Ww=d*.6*asr+d*.3;' +
      'float s=mix(.012,.036,q.x*q.x*q.x);float v=.55+.55*q.x+.25*q.y;' +
      'float w=.42*t+.75*sin(.31*t)+.32*sin(.83*t+1.)+d*.012*sin(.5*t+d*.4);float dw=.42+.2325*cos(.31*t)+.2656*cos(.83*t+1.);' +
      'float f=1.+2.2*q.z,a=.05+.11*q.w;vec2 p;p.x=mod(pos.x*Ww+w*(.75+.4*q.y)+a*sin(t*f+q.x*40.),Ww)-Ww*.5;' +
      'p.y=mod(pos.y*Hh-t*v+sc,Hh)-Hh*.5+.5*a*cos(t*f*.8+q.w*30.);' +
      'vec2 vel=vec2(dw*(.75+.4*q.y)+a*f*cos(t*f+q.x*40.),-v);float px=s*F/d;float coc=46.*ratio*abs(1./d-1./dc)*(d<dc?1.:.5);' +
      'float st=length(vel)*F/d/62.;float wd=max(px+coc,1.5);float len=wd+st;' +
      'al=pow(px/(px+coc),1.15)*mix(1.,wd/len,.55)*smoothstep(3.6,5.,d)*mix(.5,1.,smoothstep(4.,9.5,d));al*=mix(1.,.55,smoothstep(12.,28.,d));' +
      'asp=wd/len;ang=atan(vel.y,vel.x);soft=clamp(coc/(px+coc),.25,1.);sd=q.w*6.283;tint=mix(vec3(1.),vec3(.7,.81,1.),smoothstep(5.,24.,d));' +
      'gl_Position=vec4(p.x*3.732/d*size.y/size.x,p.y*3.732/d,0.,1.);gl_PointSize=len*1.7;}'],
    [gl.FRAGMENT_SHADER,
      'precision highp float;varying float al,asp,ang,soft,sd;varying vec3 tint;void main(){vec2 c=(gl_PointCoord-.5)*2.;c.y=-c.y;' +
      'float ca=cos(ang),sa=sin(ang);vec2 r=vec2(ca*c.x+sa*c.y,-sa*c.x+ca*c.y);r.y/=asp;float th=atan(r.y,r.x+1e-4);' +
      'float rad=length(r)*1.35*(1.+(1.-soft)*(.09*sin(2.*th+sd)+.06*sin(3.*th+sd*2.)));' +
      'float k=1.-smoothstep(.55-soft*.55,1.,rad);k*=.82+.18*sin(r.x*6.+sd);k*=al;gl_FragColor=vec4(tint*k,k);}']
    ].forEach(function (part) {
      var shader = gl.createShader(part[0]);
      gl.shaderSource(shader, part[1]);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);

    var seed = 7, data = [], count = vw > 760 ? 1300 : 600;
    for (var i = 0; i < count * 7; i++) { seed = (seed * 16807) % 2147483647; data.push(seed / 2147483647); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    [['pos', 3, 0], ['q', 4, 12]].forEach(function (a) {
      var at = gl.getAttribLocation(program, a[0]);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, a[1], gl.FLOAT, false, 28, a[2]);
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var at = {};
    ['size', 't', 'sc', 'ratio'].forEach(function (n) { at[n] = gl.getUniformLocation(program, n); });

    return {
      resize: function () {
        /* soft flakes need no more than about two million pixels, whatever the screen */
        var ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2.1e6 / (vw * vh))) * detail;
        canvas.width = Math.round(vw * ratio);
        canvas.height = Math.round(vh * ratio);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(at.size, canvas.width, canvas.height);
        gl.uniform1f(at.ratio, ratio);
      },
      draw: function (t) {
        gl.uniform1f(at.t, t + 20);
        /* flakes drift past a little as the page moves */
        gl.uniform1f(at.sc, window.scrollY / vh * 0.9);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, Math.round(count * detail));
      }
    };
  }

  /* ── Keeps scrolling smooth: when frames arrive late, the snow gets simpler, then the light effects rest ── */
  var detail = 1, frames = 0, spent = 0;
  function watch(ms) {
    if (detail < 0.4 || clock < 3 || ms > 250) return;
    spent += ms;
    if (++frames < 45) return;
    if (spent / frames > 24) {
      detail = detail === 1 ? 0.6 : 0.36;
      root.classList.toggle('calm', detail < 0.4);
      if (snow) snow.resize();
    }
    frames = spent = 0;
  }

  /* ── One loop draws whatever is on screen; browsers pause it in hidden tabs ── */
  measure();
  var snow = createSnow();
  if (snow) snow.resize();
  window.addEventListener('resize', function () { measure(); if (snow) snow.resize(); });

  function draw(t, dt) {
    drawMe(t, dt);
    drawCards(t, dt);
    drawOrbit(t, dt);
    drawKeys(t, dt);
    drawPath(dt);
    drawContact(t, dt);
    if (snow) snow.draw(t);
  }
  var clock = 0, before;
  function loop(now) {
    var dt = Math.min((now - (before === undefined ? now : before)) / 1000, 0.1);
    var late = before === undefined ? 0 : now - before;
    before = now;
    clock += dt;
    /* the page rests while a dialog or the greeting is in front of it */
    if (!$('dialog[open]') && !(clock > 3 && $('.xmas'))) { watch(late); draw(clock, dt); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
