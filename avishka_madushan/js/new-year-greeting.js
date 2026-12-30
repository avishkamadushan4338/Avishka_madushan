/* ═══════════════════════════════════════════════════════════
   NEW YEAR GREETING
   "Happy New Year 2027" with fireworks in the sky behind the
   hero, for about 5 seconds after the page opens. Shown on
   1 January 2027 only (Sri Lanka time). Nothing covers the page.
   On any other day this file does nothing: no images, font or
   styles are loaded. To see it early, open the page with
   ?new-year at the end of the address.

   To remove it: delete this file, css/new-year-greeting.css,
   images/new-year/, fonts/mea-culpa/mea-culpa-new-year.woff2 and
   the script tag at the end of index.html.

   Font: Mea Culpa, SIL Open Font License 1.1
   (https://github.com/googlefonts/mea-culpa)
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var GREETING_DAY = '2027-01-01';
  var SRI_LANKA_OFFSET = 5.5 * 60 * 60 * 1000;
  var today = new Date(Date.now() + SRI_LANKA_OFFSET).toISOString().slice(0, 10);
  if (today !== GREETING_DAY && !/[?&]new-year\b/.test(location.search)) return;

  var LENGTH = 5.4;      /* seconds, with the fade at the end */
  var FADE = 0.8;
  var STILL_TIME = 2.3;  /* moment shown when reduced motion is on */
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var stage = document.querySelector('.stage'), city = document.querySelector('.city');
  if (!stage || !city) return;

  /* ── Fireworks ──
     Every spark is placed by a formula from the age of its shell, so the graphics card does the work. */
  var GOLD = [1, 0.66, 0.22], AMBER = [1, 0.42, 0.12], ICE = [0.45, 0.78, 1], BLUE = [0.16, 0.42, 1], WHITE = [1, 0.94, 0.82], VIOLET = [0.55, 0.36, 1];
  var ROUND = 0, WILLOW = 1, GLITTER = 2;
  /* burst time, place on the screen (0 to 1), size, kind, colours */
  var SHOW = [
    [0.55, 0.24, 0.16, 1, ROUND, GOLD, AMBER], [0.85, 0.77, 0.14, 1.05, ROUND, BLUE, ICE],
    [1.25, 0.5, 0.1, 1.15, WILLOW, GOLD, GOLD], [1.6, 0.1, 0.2, 0.8, GLITTER, WHITE, GOLD],
    [1.95, 0.9, 0.2, 0.9, ROUND, VIOLET, ICE], [2.3, 0.33, 0.1, 0.95, ROUND, ICE, BLUE],
    [2.65, 0.68, 0.12, 1.1, WILLOW, GOLD, GOLD], [3, 0.16, 0.12, 0.95, ROUND, AMBER, GOLD],
    [3.3, 0.84, 0.1, 0.9, GLITTER, GOLD, WHITE], [3.6, 0.42, 0.13, 1, ROUND, BLUE, ICE],
    [3.9, 0.6, 0.09, 1.1, ROUND, GOLD, WHITE], [4.1, 0.26, 0.18, 0.9, WILLOW, GOLD, GOLD]
  ];
  var RISE = 0.6, SPARKS = 180, TRAIL = 40;

  /* sparks and glows stay behind the buildings: the skyline picture is white where there is sky */
  var MASK = 'uniform sampler2D skyline;uniform vec2 pixels;float sky(){return texture2D(skyline,gl_FragCoord.xy/pixels).r;}';
  var SHADERS = {
    spark: [
      'attribute vec4 d,q;uniform vec2 size;uniform vec3 at;uniform float age,kind,ratio,seed;uniform vec3 first,then;varying vec3 c;' +
      'float h(float n){return fract(sin(n*127.1+seed)*43758.5);}' +
      'void main(){bool w=kind==1.;float k=d.w,life=(w?3.:kind==2.?2.2:2.)*(.8+.4*q.x);float t=age-k*(w?.85:.5)*min(1.,age*1.6);' +
      'float go=1.-exp(-(w?1.7:2.3)*max(t,0.));float speed=(.8+.28*q.y)*(w?.75+.3*q.z:1.);' +
      'vec2 p=at.xy+vec2(d.x,-d.y)*at.z*speed*go;p.y+=(w?.2:.1)*at.z*t*t;' +
      'float f=age/life;float b=t<0.||f>1.?0.:pow(1.-f,w?.9:1.3)*pow(1.-k,1.6);' +
      'float head=k<.02?1.:0.;vec3 col=mix(first,then,smoothstep(.25,.6,f+q.y*.15));' +
      'col=mix(col,vec3(1.,.95,.85),clamp(.8*exp(-age*6.)+head*.3,0.,1.));' +
      'if(kind==2.&&f>.22)b*=step(.62,h(floor(age*22.)+q.w*91.+floor(k*9.)))*2.6;else if(f>.55)b*=.45+.9*h(floor(age*18.)+q.w*77.);' +
      'c=col*b*(head>0.?1.5:.62);gl_PointSize=(head>0.?7.4:4.6)*(.8+.5*q.w)*ratio;' +
      'gl_Position=b<=0.?vec4(9.):vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,0.,1.);}',
      MASK + 'varying vec3 c;void main(){float a=pow(max(0.,1.-length(gl_PointCoord-.5)*2.),1.8)*sky();gl_FragColor=vec4(c*a,max(c.r,max(c.g,c.b))*a*.6);}'
    ],
    glow: [
      'attribute vec2 v;uniform vec2 size;uniform vec3 at;varying vec2 u;void main(){u=v;vec2 p=at.xy+v*at.z;gl_Position=vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,0.,1.);}',
      MASK + 'varying vec2 u;uniform vec4 tint;void main(){float a=pow(max(0.,1.-length(u)),2.4)*tint.a*sky();gl_FragColor=vec4(tint.rgb*a,a*.4);}'
    ],
    /* a deeper night, so the fireworks stand out */
    night: [
      'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}',
      MASK + 'void main(){float a=.72*smoothstep(0.,.45,gl_FragCoord.y/pixels.y)*sky();gl_FragColor=vec4(vec3(.01,.025,.12)*a,a);}'
    ]
  };

  function createFireworks(canvas, skyline) {
    var gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: REDUCED });
    if (!gl) return null;

    /* the canvas lies in the street picture; the shells are placed on the screen */
    var W = canvas.clientWidth, H = canvas.clientHeight, vw = stage.clientWidth, vh = stage.clientHeight;
    var left = (vw - city.offsetWidth) / 2, top = city.offsetTop;
    var ratio = Math.min(window.devicePixelRatio || 1, 2, 2200 / W);
    var reach = Math.min(vw * 0.36, vh * 0.23);
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(H * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);

    var programs = {};
    Object.keys(SHADERS).forEach(function (name) {
      var program = gl.createProgram(), at = {};
      [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].forEach(function (type, i) {
        var shader = gl.createShader(type);
        gl.shaderSource(shader, (i ? 'precision mediump float;' : 'precision highp float;') + SHADERS[name][i]);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      });
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('greeting shader: ' + name);
      gl.useProgram(program);
      ['size', 'at', 'age', 'kind', 'ratio', 'seed', 'first', 'then', 'tint', 'pixels'].forEach(function (u) { at[u] = gl.getUniformLocation(program, u); });
      gl.uniform2f(at.size, W, H);
      gl.uniform2f(at.pixels, canvas.width, canvas.height);
      programs[name] = { program: program, at: at };
    });

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, skyline);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    function buffer(data) {
      var b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      return b;
    }
    /* directions spread evenly over a ball; every spark is drawn as a trail of points */
    var data = [], i, k;
    for (i = 0; i < SPARKS; i++) {
      var y = 1 - 2 * (i + 0.5) / SPARKS, a = i * 2.39996 + Math.random() * 0.25, r = Math.sqrt(1 - y * y);
      var q = [Math.random(), Math.random(), Math.random(), Math.random()];
      for (k = 0; k < TRAIL; k++) data.push(r * Math.cos(a), y, r * Math.sin(a), k / TRAIL, q[0], q[1], q[2], q[3]);
    }
    var sparks = buffer(data), square = buffer([-1, -1, 1, -1, -1, 1, 1, 1]);

    function use(name, source, attributes) {
      var p = programs[name];
      gl.useProgram(p.program);
      gl.bindBuffer(gl.ARRAY_BUFFER, source);
      for (var j = 0; j < 2; j++) gl.disableVertexAttribArray(j);
      attributes.forEach(function (key, j) {
        var size = attributes.length > 1 ? 4 : 2, at = gl.getAttribLocation(p.program, key);
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, size, gl.FLOAT, false, attributes.length * size * 4, j * 16);
      });
      return p.at;
    }
    function glow(at, x, y, size, colour, light) {
      gl.uniform3f(at.at, x, y, size);
      gl.uniform4f(at.tint, colour[0], colour[1], colour[2], light);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    var shells = SHOW.map(function (s, n) {
      return { time: s[0], x: s[1] * vw - left, y: s[2] * vh - top, size: s[3] * reach, kind: s[4], first: s[5], then: s[6], seed: n * 7.3 };
    });
    gl.enable(gl.BLEND);

    return function (t) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      use('night', square, ['v']);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.blendFunc(gl.ONE, gl.ONE);

      var at = use('glow', square, ['v']);
      shells.forEach(function (s) {
        var age = t - s.time;
        if (age < 0 && age > -RISE) {
          for (var j = 0; j < 24; j++) {
            var v = 1 + age / RISE - j * 0.013;
            if (v < 0) break;
            glow(at, s.x + Math.sin(v * 5 + s.seed) * 3, H + (s.y - H) * (1 - Math.pow(1 - v, 2.2)), j ? 5 - j * 0.14 : 10, j ? GOLD : WHITE, (1 - j / 24) * 0.8);
          }
        } else if (age >= 0 && age < 3) {
          var start = Math.min(1, age * 14);
          glow(at, s.x, s.y, s.size * 2.2, s.first, start * (0.45 * Math.exp(-age * 3.2) + 0.15 * Math.exp(-age)));
          glow(at, s.x, s.y, s.size * 0.45, WHITE, 0.8 * Math.exp(-age * 9));
        }
      });
      at = use('spark', sparks, ['d', 'q']);
      gl.uniform1f(at.ratio, ratio * Math.max(0.62, Math.min(2.4, reach / 215)));
      shells.forEach(function (s) {
        var age = t - s.time;
        if (age < 0 || age > 3.6) return;
        gl.uniform3f(at.at, s.x, s.y, s.size);
        gl.uniform1f(at.age, age);
        gl.uniform1f(at.kind, s.kind);
        gl.uniform1f(at.seed, s.seed);
        gl.uniform3fv(at.first, s.first);
        gl.uniform3fv(at.then, s.then);
        gl.drawArrays(gl.POINTS, 0, SPARKS * TRAIL);
      });
    };
  }

  /* ── Loading: everything is ready before the greeting starts ── */
  function loadImage(name) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = 'images/new-year/' + name + '.webp';
    });
  }
  function loadStyles() {
    return new Promise(function (resolve, reject) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'css/new-year-greeting.css';
      link.onload = resolve;
      link.onerror = reject;
      document.head.appendChild(link);
    }).then(function () { return document.fonts.load('100px "Mea Culpa New Year"', 'Happy New Year'); });
  }

  function half(word, img) {
    var el = document.createElement('div'), text = document.createElement('span');
    el.className = 'ny-half';
    text.className = 'ny-word';
    text.textContent = word;
    img.className = 'ny-year';
    img.alt = '';
    el.appendChild(text);
    el.appendChild(img);
    return el;
  }

  function play(skyline, twenty, twentySeven) {
    /* someone who has already scrolled on, or came by a link to a section, is not interrupted */
    if (window.scrollY > window.innerHeight * 0.5) return;

    var canvas = document.createElement('canvas'), greeting = document.createElement('div'), said = document.createElement('p');
    canvas.className = 'ny-sky';
    greeting.className = 'ny';
    greeting.appendChild(half('Happy', twenty));
    greeting.appendChild(half('New Year', twentySeven));
    said.className = 'ny-said';
    said.textContent = 'Happy New Year 2027';
    root.classList.add('ny-on');
    city.insertBefore(canvas, city.children[1]);
    greeting.setAttribute('aria-hidden', 'true');
    var hero = document.getElementById('home-section');
    /* on a phone held sideways the greeting stands beside the portrait, above the shade that keeps the words readable */
    if (window.matchMedia('(max-height: 560px) and (min-aspect-ratio: 1/1)').matches) hero.insertBefore(greeting, hero.firstChild);
    else stage.insertBefore(greeting, stage.querySelector('.me'));
    hero.appendChild(said);

    var fireworks = null;
    try { fireworks = createFireworks(canvas, skyline); } catch (e) { /* the greeting still shows without fireworks */ }

    function end() {
      root.classList.remove('ny-on');
      canvas.remove();
      greeting.remove();
      said.remove();
    }
    if (REDUCED) {
      if (fireworks) fireworks(STILL_TIME);
      setTimeout(end, LENGTH * 1000);
      return;
    }
    var clock = 0, before;
    requestAnimationFrame(function draw(now) {
      clock += before === undefined ? 0 : Math.min((now - before) / 1000, 0.5);
      before = now;
      /* it fades at the end, and sooner when the visitor scrolls on */
      var scrolled = window.scrollY / (window.innerHeight * 0.3);
      if (clock >= LENGTH || scrolled >= 1) { end(); return; }
      var light = Math.min(1, clock / 0.4, (LENGTH - clock) / FADE) * (1 - scrolled);
      canvas.style.opacity = light;
      greeting.style.opacity = light;
      if (fireworks) fireworks(clock);
      requestAnimationFrame(draw);
    });
  }

  Promise.all([loadImage('skyline'), loadImage('20'), loadImage('27'), loadStyles()])
    .then(function (ready) { play(ready[0], ready[1], ready[2]); })
    .catch(function () { /* if anything fails to load, the page simply opens without the greeting */ });
})();
