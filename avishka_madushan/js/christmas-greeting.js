/* ═══════════════════════════════════════════════════════════
   CHRISTMAS GREETING
   A "Merry Christmas" popup, shown on 25 December 2026 only
   (Sri Lanka time). On any other day this file does nothing:
   no images, font or styles are loaded.

   To remove it: delete this file, css/christmas-greeting.css,
   images/christmas/, fonts/mea-culpa/ and the script tag at
   the end of index.html.

   Font: Mea Culpa, SIL Open Font License 1.1
   (https://github.com/googlefonts/mea-culpa)
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var GREETING_DAY = '2026-12-25';
  var SRI_LANKA_OFFSET = 5.5 * 60 * 60 * 1000;

  function isGreetingDay() {
    return new Date(Date.now() + SRI_LANKA_OFFSET).toISOString().slice(0, 10) === GREETING_DAY;
  }
  if (!isGreetingDay()) return;

  var DURATION = 14;      /* seconds before the popup closes by itself */
  var STILL_TIME = 9.5;   /* moment shown when reduced motion is on */
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PHONE = window.matchMedia('(max-width: 760px) and (orientation: portrait)').matches;

  /* Scene size in its own units; CSS scales the canvas and the SVG to the popup. */
  var LAYOUT = PHONE ? {
    w: 358, h: 600, skyX: -505, skyH: 1.04,
    path: [[-330, -430], [-20, -300], [90, -178], [152, -126], [184, -112]], size: [0.66, 0.325], sleigh: 1.35,
    lines: [{ from: 0, to: 5, k: 0.52, x: 58, y: 304 }, { from: 5, to: 14, k: 0.52, x: 28, y: 398, shift: 500.4 }],
    snow: 750, sparks: 150
  } : {
    w: 1030, h: 640, skyX: 0, skyH: 1.12,
    path: [[-620, -520], [-40, -330], [330, -150], [600, -112], [728, -98]], size: [1.12, 0.6], sleigh: 1.22,
    lines: [{ from: 0, to: 14, k: 0.67, x: 178, y: 345, shift: 0 }],
    snow: 1500, sparks: 240
  };
  var W = LAYOUT.w, H = LAYOUT.h;

  /* Pen strokes that uncover each letter, in font units at 200px. */
  var LETTERS = [
    { c: 'M', x: 0.0, w: 142.7, p: ['M-42 13L-42 25L-35 34L-13 42L17 38L44 23L59 11L86 -25L135 -116L124 -120L103 -119L88 -114L75 -103L68 -86L70 -71L80 -58L96 -47L80 -58L70 -71L68 -86L75 -103L92 -116L110 -120L132 -119L135 -116L139 -118L154 -111L157 -124L167 -142L179 -154L186 -153L155 -154L115 -150L81 -141L59 -131L36 -114L19 -95L9 -76L3 -51L4 -31L12 -11L26 4L49 16L26 4L12 -11L4 -31L3 -51L9 -76L17 -92L51 -126L71 -137L105 -148L166 -154L166 -150L139 -119L167 -153L178 -153L167 -142L157 -124L151 -63L144 -33L132 -8L121 -1L140 -10L152 -22L171 -47L212 -115L247 -156L270 -168L284 -167L293 -159L294 -139L281 -110L246 -75L222 -60L213 -62L202 -45L194 -13L197 2L208 8L228 -1L255 -39L228 -1L215 7L205 8L197 2L194 -11L202 -46L192 -49L171 -45L192 -49L202 -45L206 -49L227 -91L264 -146L233 -101L213 -62L222 -60L234 -67L273 -100L283 -113L295 -144L293 -159L284 -167L270 -168L254 -161L231 -140L208 -109L171 -47L165 -41L153 -41L149 -45L153 -41L165 -40L144 -13L132 -8L145 -40L113 -43L102 -49L113 -43L145 -40L151 -63L155 -104L165 -99L169 -83L165 -99L159 -104L154 -103L153 -112L139 -118L135 -116L94 -38L59 12L69 15L86 9L100 -9'] },
    { c: 'e', x: 241.4, w: 24.9, p: ['M60 -42L45 -15L24 0L17 -1L12 -8L14 -35L32 -60L43 -62L46 -48L39 -34L26 -24L14 -28'] },
    { c: 'r', x: 287.4, w: 26.0, p: ['M1 -18L20 -53L20 -73L19 -63L22 -58L35 -59L38 -55L22 -9L27 0L43 -8L62 -40'] },
    { c: 'r', x: 336.2, w: 26.0, p: ['M1 -18L20 -53L20 -73L19 -63L22 -58L35 -59L38 -55L22 -9L27 0L43 -8L62 -40'] },
    { c: 'y', x: 385.0, w: 55.7, p: ['M0 -20L18 -52L31 -61L33 -50L19 -15L19 -5L21 -1L32 -4L44 -19L51 -22L64 -56L75 -65L63 -54L50 -21L45 2L22 54L7 74L-3 78L-7 68L11 35L31 13L39 10L22 22L2 48L-7 68L-3 78L3 77L16 64L44 3L61 -4L83 -36L69 -12L49 3'] },
    { c: 'C', x: 500.4, w: 98.6, p: ['M46 -119L32 -121L20 -116L2 -93L-1 -66L12 -41L22 -39L26 -57L39 -82L65 -110L87 -128L91 -128L108 -108L120 -84L123 -71L121 -53L112 -37L92 -24L69 -19L51 -20L21 -28L21 -37L23 -11L34 5L51 12L69 11L84 6L117 -16L137 -40L127 -26L106 -7L84 6L63 12L46 11L34 5L23 -11L21 -28L51 -20L69 -19L92 -24L109 -34L122 -57L120 -81L144 -93L163 -110L172 -125L172 -143L158 -152L139 -151L106 -139L91 -129L106 -139L139 -151L158 -152L172 -143L172 -125L163 -110L144 -93L109 -77L71 -74L47 -79L43 -83L47 -79L71 -74L99 -75L120 -81L112 -102L92 -127L56 -147L41 -150L22 -147L9 -137L5 -127L11 -109L5 -123L9 -137L16 -144L33 -150L62 -145L85 -131L87 -128L65 -110L42 -83L28 -89L11 -105'] },
    { c: 'h', x: 638.4, w: 47.3, p: ['M2 -2L13 -27L21 -32L39 -55L47 -57L49 -54L49 -47L34 -9L39 0L49 -3L58 -12L75 -41L58 -12L41 0L36 -2L34 -9L49 -47L48 -56L39 -55L21 -32L14 -29L21 -56L40 -101L56 -125L68 -130L71 -122L64 -102L39 -68L31 -61L25 -61L28 -62'] },
    { c: 'r', x: 698.8, w: 26.0, p: ['M1 -18L20 -53L20 -73L19 -63L22 -58L35 -59L38 -55L22 -9L27 0L43 -8L62 -40'] },
    { c: 'i', x: 747.6, w: 22.9, p: ['M1 -21L18 -52L28 -61L34 -56L19 -17L19 -5L23 0L31 -2L40 -10L58 -40', 'M44 -81L45 -81'] },
    { c: 's', x: 791.8, w: 31.9, p: ['M15 -26L8 -28L8 -31L22 -57L35 -69L44 -67L37 -65L32 -58L33 -24L29 -11L19 -1L6 -2L1 -7L0 -15L8 -27L1 -19L1 -7L13 0L31 -1L42 -6L51 -15L67 -42'] },
    { c: 't', x: 844.4, w: 28.3, p: ['M16 -58L24 -57L28 -60L40 -85L49 -91L40 -85L28 -64L30 -58L44 -59L27 -60L11 -29L7 -15L11 -1L19 -3L31 -14L46 -40'] },
    { c: 'm', x: 877.2, w: 41.7, p: ['M3 -23L18 -52L31 -61L34 -56L32 -41L11 -1L16 -6L31 -41L37 -42L47 -53L57 -57L60 -54L60 -42L44 -8L36 0L44 -8L59 -42L66 -44L78 -56L84 -57L87 -49L71 -9L78 0L92 -8L111 -40'] },
    { c: 'a', x: 974.8, w: 31.4, p: ['M60 -62L38 -60L22 -48L7 -19L8 -5L13 0L19 -1L33 -17L39 -18L53 -49L62 -56L53 -49L40 -23L38 -8L42 -1L51 -3L59 -10L77 -39'] },
    { c: 's', x: 1038.2, w: 31.9, p: ['M15 -26L8 -28L8 -31L22 -57L35 -69L44 -67L37 -65L32 -58L33 -24L29 -11L19 -1L6 -2L1 -7L0 -15L8 -27L1 -19L1 -7L13 0L31 -1L42 -6L51 -15L67 -42'] }
  ];

  /* ── Helpers ── */
  var sin = Math.sin, cos = Math.cos;
  function clamp(x) { return Math.min(1, Math.max(0, x)); }
  function part(t, a, b) { return clamp((t - a) / (b - a)); }
  function easeOut(x) { return 1 - Math.pow(1 - x, 4); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function smooth(a, b, x) { var k = part(x, a, b); return k * k * (3 - 2 * k); }
  function hash(i) { var x = sin(i * 127.1) * 43758.5; return x - Math.floor(x); }

  /* ── Loading: everything is ready before the popup opens ── */
  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = src;
    });
  }
  function loadStyles() {
    return new Promise(function (resolve, reject) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'css/christmas-greeting.css';
      link.onload = resolve;
      link.onerror = reject;
      document.head.appendChild(link);
    }).then(function () {
      return document.fonts.load('200px "Mea Culpa"', 'Merry Christmas');
    }).then(function (faces) {
      if (!faces.length) throw new Error('greeting font did not load');
    });
  }
  function splashGone() {
    var splash = document.getElementById('splash-screen');
    return new Promise(function (resolve) {
      (function check() {
        if (!splash || splash.classList.contains('splash-hide')) setTimeout(resolve, 900);
        else setTimeout(check, 150);
      })();
    });
  }

  /* ── Popup markup ── */
  function buildPopup() {
    var root = document.createElement('div');
    root.className = 'xmas';
    root.innerHTML =
      '<div class="xmas-card" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="xmas-title" aria-describedby="xmas-text">' +
        '<canvas class="xmas-scene" aria-hidden="true"></canvas>' +
        '<h2 class="xmas-title" id="xmas-title">Merry Christmas</h2>' +
        '<svg class="xmas-writing" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"></svg>' +
        '<div class="xmas-message">' +
          '<p id="xmas-text">Thank you for visiting. I wish you a peaceful holiday and a bright new year.</p>' +
          '<p class="xmas-sign">Avishka</p>' +
        '</div>' +
        '<button type="button" class="xmas-close" aria-label="Close greeting">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
        '</button>' +
      '</div>';
    return root;
  }

  /* ── Live handwriting: each letter is uncovered along its own pen strokes ── */
  function createWriting(svg) {
    var defs = '<linearGradient id="xmas-gold" x1="0" y1="-150" x2="0" y2="60" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#FFF6DE"/><stop offset="1" stop-color="#FFC44D"/></linearGradient>' +
      '<radialGradient id="xmas-pen"><stop stop-color="#fff"/><stop offset=".25" stop-color="#ffe3a0"/>' +
      '<stop offset="1" stop-color="#ffc44d" stop-opacity="0"/></radialGradient>';
    var body = '';
    LAYOUT.lines.forEach(function (line) {
      body += '<g transform="translate(' + line.x + ' ' + line.y + ') scale(' + line.k + ')">';
      for (var i = line.from; i < line.to; i++) {
        var g = LETTERS[i], pen = g.c === 'M' || g.c === 'C' ? 21 : 27;
        defs += '<mask id="xmas-m' + i + '" maskUnits="userSpaceOnUse" x="-200" y="-250" width="600" height="450">' +
          g.p.map(function (d) {
            return '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="' + pen + '" stroke-linecap="round" stroke-linejoin="round"/>';
          }).join('') + '</mask>';
        body += '<g transform="translate(' + (g.x - (line.shift || 0)) + ' 0)"><g mask="url(#xmas-m' + i + ')">' +
          '<text font-family="Mea Culpa" font-size="200" fill="url(#xmas-gold)">' + g.c + '</text></g></g>';
      }
      body += '</g>';
    });
    svg.innerHTML = '<defs>' + defs + '</defs>' + body + '<circle r="16" fill="url(#xmas-pen)"/>';

    var pen = svg.querySelector('circle');
    var total = LETTERS.reduce(function (s, g) { return s + g.w; }, 0);
    var clock = 1.5;
    var letters = LETTERS.map(function (g, i) {
      var line = LAYOUT.lines.filter(function (l) { return i >= l.from && i < l.to; })[0];
      var strokes = [].map.call(svg.querySelectorAll('#xmas-m' + i + ' path'), function (el) {
        return { el: el, length: el.getTotalLength() };
      });
      var start = clock, end = clock + g.w / total * 4.9;
      clock = end - 0.02 + (g.c === 'y' ? 0.16 : 0);
      return {
        start: start, end: end, strokes: strokes, line: line, x: g.x - (line.shift || 0),
        length: strokes.reduce(function (s, o) { return s + o.length; }, 0)
      };
    });

    return function (t) {
      var penOn = false;
      letters.forEach(function (l) {
        var k = part(t, l.start, l.end), left = k * l.length;
        l.strokes.forEach(function (s) {
          var v = clamp(left / s.length);
          s.el.style.strokeDasharray = s.length * v + ' ' + s.length * 3;
          s.el.style.visibility = v > 0 ? 'visible' : 'hidden';
          if (k > 0 && k < 1 && left > 0) {
            var q = s.el.getPointAtLength(Math.min(left, s.length));
            pen.setAttribute('cx', l.line.x + l.line.k * (l.x + q.x));
            pen.setAttribute('cy', l.line.y + l.line.k * q.y);
            penOn = true;
          }
          left -= s.length;
        });
      });
      pen.style.visibility = penOn ? 'visible' : 'hidden';
    };
  }

  /* ── WebGL scene: night sky, reindeer, sleigh, gold sparks and snow ── */
  var POSITION = 'vec4(p.x/size.x*2.-1.,1.+p.y/size.y*2.,0.,1.)';
  var SHADERS = {
    sky: [
      'attribute vec2 p,uv;uniform vec2 size;varying vec2 u;void main(){u=uv;gl_Position=' + POSITION + ';}',
      'uniform sampler2D map;uniform float t;varying vec2 u;' +
      'float h(vec2 q){return fract(sin(dot(q,vec2(41.3,17.1)))*4375.5);}' +
      'void main(){vec3 k=texture2D(map,u).rgb;float y=1.-u.y;' +
      /* village windows flicker, stars twinkle */
      'float warm=smoothstep(.12,.35,k.r-k.b)*step(y,.3);float a=h(floor(u*vec2(60.,40.)));' +
      'k*=1.+warm*(.35*sin(t*(1.5+3.*a)+a*40.)+.15*sin(t*7.+a*90.));' +
      'float star=smoothstep(.12,.5,max(k.r,k.b))*step(.33,y)*step(u.x,.6);float b=h(floor(u*vec2(90.,60.)));' +
      'k*=1.+star*.7*sin(t*(1.+3.*b)+b*50.);gl_FragColor=vec4(k,1.);}'
    ],
    sprite: [
      'attribute vec2 p,uv;uniform vec2 size;varying vec2 u;void main(){u=uv;gl_Position=' + POSITION + ';}',
      'uniform sampler2D map;uniform vec4 tint;uniform float solid;varying vec2 u;' +
      'void main(){gl_FragColor=mix(texture2D(map,u),vec4(1.),solid)*tint;}'
    ],
    spark: [
      'attribute vec4 p;uniform vec2 size;uniform float ratio;varying float l;' +
      'void main(){l=p.w;gl_Position=' + POSITION + ';gl_PointSize=p.z*ratio;}',
      'varying float l;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.2);' +
      'gl_FragColor=vec4(mix(vec3(1.,.72,.25),vec3(1.,.96,.85),a)*a*l,0.);}'
    ],
    /* natural snowfall: a volume of flakes with wind gusts, distance blur and motion streaks */
    snow: [
      'attribute vec3 pos;attribute vec4 q;uniform vec2 size;uniform float t,ratio;varying float al,asp,ang,soft,sd;varying vec3 tint;' +
      'void main(){float dc=10.,F=size.y*ratio*1.866;float d=3.6+25.*sqrt(pos.z);float Hh=d*.74,Ww=d*1.35;' +
      'float s=mix(.012,.036,q.x*q.x*q.x);float v=.55+.55*q.x+.25*q.y;' +
      'float w=.42*t+.75*sin(.31*t)+.32*sin(.83*t+1.)+d*.012*sin(.5*t+d*.4);float dw=.42+.2325*cos(.31*t)+.2656*cos(.83*t+1.);' +
      'float f=1.+2.2*q.z,a=.05+.11*q.w;vec2 p;p.x=mod(pos.x*Ww+w*(.75+.4*q.y)+a*sin(t*f+q.x*40.),Ww)-Ww*.5;' +
      'p.y=mod(pos.y*Hh-t*v,Hh)-Hh*.5+.5*a*cos(t*f*.8+q.w*30.);' +
      'vec2 vel=vec2(dw*(.75+.4*q.y)+a*f*cos(t*f+q.x*40.),-v);float px=s*F/d;float coc=46.*ratio*abs(1./d-1./dc)*(d<dc?1.:.5);' +
      'float st=length(vel)*F/d/62.;float wd=max(px+coc,1.5);float len=wd+st;' +
      'al=pow(px/(px+coc),1.15)*mix(1.,wd/len,.55)*smoothstep(3.6,5.,d)*mix(.5,1.,smoothstep(4.,9.5,d));al*=mix(1.,.55,smoothstep(12.,28.,d));' +
      'asp=wd/len;ang=atan(vel.y,vel.x);soft=clamp(coc/(px+coc),.25,1.);sd=q.w*6.283;tint=mix(vec3(1.),vec3(.7,.81,1.),smoothstep(5.,24.,d));' +
      'gl_Position=vec4(p.x*3.732/d*size.y/size.x,p.y*3.732/d,0.,1.);gl_PointSize=len*1.7;}',
      'varying float al,asp,ang,soft,sd;varying vec3 tint;void main(){vec2 c=(gl_PointCoord-.5)*2.;c.y=-c.y;' +
      'float ca=cos(ang),sa=sin(ang);vec2 r=vec2(ca*c.x+sa*c.y,-sa*c.x+ca*c.y);r.y/=asp;float th=atan(r.y,r.x+1e-4);' +
      'float rad=length(r)*1.35*(1.+(1.-soft)*(.09*sin(2.*th+sd)+.06*sin(3.*th+sd*2.)));' +
      'float k=1.-smoothstep(.55-soft*.55,1.,rad);k*=.82+.18*sin(r.x*6.+sd);k*=al*.8;gl_FragColor=vec4(tint*k,k);}'
    ]
  };

  function createScene(canvas, images) {
    var gl = canvas.getContext('webgl', { alpha: false, antialias: true, preserveDrawingBuffer: REDUCED });
    if (!gl) return null;

    var programs = {};
    Object.keys(SHADERS).forEach(function (name) {
      var program = gl.createProgram();
      [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].forEach(function (type, i) {
        var shader = gl.createShader(type);
        gl.shaderSource(shader, (i ? 'precision highp float;' : '') + SHADERS[name][i]);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      });
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('greeting shader: ' + name);
      programs[name] = program;
    });

    function use(name, uniforms) {
      var program = programs[name];
      gl.useProgram(program);
      gl.uniform2f(gl.getUniformLocation(program, 'size'), W, H);
      Object.keys(uniforms).forEach(function (key) {
        var value = uniforms[key], at = gl.getUniformLocation(program, key);
        if (value.length) gl.uniform4fv(at, value); else gl.uniform1f(at, value);
      });
      return program;
    }
    function attribute(program, name, buffer, size, stride, offset) {
      var at = gl.getAttribLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride || 0, offset || 0);
    }
    function buffer(data, target) {
      var b = gl.createBuffer();
      gl.bindBuffer(target || gl.ARRAY_BUFFER, b);
      gl.bufferData(target || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return b;
    }
    function texture(img) {
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tex;
    }

    /* A picture on a bendable grid, w × h in the picture's own units */
    function sprite(img, w, h, nx, ny) {
      var uv = [], index = [], x, y;
      for (y = 0; y <= ny; y++) for (x = 0; x <= nx; x++) uv.push(x / nx, y / ny);
      for (y = 0; y < ny; y++) for (x = 0; x < nx; x++) {
        var a = y * (nx + 1) + x, b = a + nx + 1;
        index.push(a, b, a + 1, a + 1, b, b + 1);
      }
      return {
        w: w, h: h, uv: uv, tex: texture(img), points: new Float32Array(uv.length),
        uvs: buffer(new Float32Array(uv)), index: buffer(new Uint16Array(index), gl.ELEMENT_ARRAY_BUFFER),
        count: index.length, buffer: gl.createBuffer()
      };
    }
    /* joints: [pivotX, pivotY, angle, weight(x, y)]; place(x, y) returns the point on the scene */
    function drawSprite(s, program, joints, place) {
      for (var i = 0; i < s.uv.length; i += 2) {
        var X = s.uv[i] * s.w, Y = s.uv[i + 1] * s.h, x = X, y = Y;
        for (var j = 0; j < joints.length; j++) {
          var weight = joints[j][3](X, Y);
          if (weight > 0) {
            var q = joints[j][2] * weight, dx = x - joints[j][0], dy = y - joints[j][1];
            x = joints[j][0] + cos(q) * dx - sin(q) * dy;
            y = joints[j][1] + sin(q) * dx + cos(q) * dy;
          }
        }
        var at = place(x, y);
        s.points[i] = at[0];
        s.points[i + 1] = at[1];
      }
      gl.bindTexture(gl.TEXTURE_2D, s.tex);
      gl.bindBuffer(gl.ARRAY_BUFFER, s.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, s.points, gl.DYNAMIC_DRAW);
      attribute(program, 'p', s.buffer, 2);
      attribute(program, 'uv', s.uvs, 2);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.index);
      gl.drawElements(gl.TRIANGLES, s.count, gl.UNSIGNED_SHORT, 0);
    }

    var sky = sprite(images[0], 1, 1, 1, 1);
    var sleigh = sprite(images[1], 1100, 734, 44, 30);
    var deerPicture = sprite(images[2], 900, 600, 36, 24);
    /* the two at the back are drawn first and darker */
    var deer = [[448, 22, 0.6, 0.62], [652, 10, 2.1, 0.62], [420, 46, 0, 0.95], [624, 34, 1.5, 0.95]];
    var ropeBuffer = gl.createBuffer(), sparkBuffer = gl.createBuffer();
    var sparkData = new Float32Array(LAYOUT.sparks * 4);

    var seed = 7, flakes = [];
    function random() { return (seed = (seed * 16807) % 2147483647) / 2147483647; }
    for (var n = 0; n < LAYOUT.snow * 7; n++) flakes.push(random());
    var snowBuffer = buffer(new Float32Array(flakes));

    /* flight: in from the left over the village, close to us, then up to the moon */
    var points = LAYOUT.path;
    function curve(u) {
      var s = Math.min(u, 0.9999) * (points.length - 1), i = Math.floor(s), k = s - i;
      var p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
      return [0, 1].map(function (c) {
        return 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * k + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * k * k +
          (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * k * k * k);
      });
    }
    function flight(t) {
      var k = part(t, 0.5, 6.4), u = 1 - Math.pow(1 - k, 1.7);
      var p = curve(u), a = curve(Math.max(0, u - 0.02)), b = curve(Math.min(1, u + 0.02));
      return {
        x: p[0], y: p[1] + sin(t * 1.6) * 5 * (1 - 0.4 * k) * W / 1030,
        angle: Math.atan2(b[1] - a[1], b[0] - a[0]) * 0.55 + 0.05 + sin(t * 1.3) * 0.015,
        size: mix(LAYOUT.size[0], LAYOUT.size[1], smooth(0.1, 1, u))
      };
    }
    /* team units (x right, y down, centred on 450,145) to the scene */
    function onTeam(f, x, y) {
      var dx = (x - 450) * f.size, dy = (145 - y) * f.size;
      return [f.x + cos(f.angle) * dx - sin(f.angle) * dy, f.y + sin(f.angle) * dx + cos(f.angle) * dy];
    }

    /* Santa's sleigh is drawn larger than the reindeer, growing back from the point where the reins are tied */
    function onSleigh(f, x, y) {
      return onTeam(f, 398 + (x - 398) * LAYOUT.sleigh, 131 + (y - 131) * LAYOUT.sleigh);
    }

    function drawRope(program, f, from, to) {
      var strip = [], steps = 16;
      var via = [(from[0] + to[0]) / 2, Math.max(from[1], to[1]) + 5];
      for (var i = 0; i <= steps; i++) {
        var k = i / steps, a = (1 - k) * (1 - k), b = 2 * k * (1 - k), c = k * k;
        var x = a * from[0] + b * via[0] + c * to[0], y = a * from[1] + b * via[1] + c * to[1];
        strip.push.apply(strip, onTeam(f, x, y - 1.2).concat(onTeam(f, x, y + 1.2)));
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, ropeBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.DYNAMIC_DRAW);
      attribute(program, 'p', ropeBuffer, 2);
      attribute(program, 'uv', ropeBuffer, 2);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, strip.length / 2);
    }

    function resize() {
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      return h / H;
    }

    return function (t) {
      var ratio = resize(), program;
      gl.disable(gl.BLEND);

      /* sky, slowly pulling back */
      var zoom = LAYOUT.skyH - 0.03 * part(t, 0, DURATION), skyW = Math.max(W, H * 1.5) * zoom, skyTall = skyW / 1.5;
      var left = PHONE ? LAYOUT.skyX : -(zoom - 1) * W * 0.9, top = (skyTall - H) / 2 - 4;
      program = use('sky', { t: t });
      drawSprite(sky, program, [], function (x, y) { return [left + x * skyW, Math.max(top, 0) - y * skyTall]; });

      /* gold trail behind the sleigh */
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      var f = flight(t), reach = W / 1030;
      for (var i = 0; i < LAYOUT.sparks; i++) {
        var life = 1.1 + hash(i) * 1.1, phase = hash(i + 900);
        var born = (Math.floor(t / life + phase) - phase) * life, age = t - born, light = 0, s = [0, 0];
        if (born > 0.4) {
          s = onSleigh(flight(born), 20 + hash(i + 50) * 330, 255 + hash(i + 77) * 30);
          s[0] -= age * 18 * hash(i + 5) * reach;
          s[1] += (sin(age * 5 + i) * 3 - age * age * 16 - age * 10) * reach;
          light = Math.pow(1 - age / life, 1.5) * (0.6 + 0.4 * sin(t * 14 + i * 3));
        }
        sparkData.set([s[0], s[1], 7, light], i * 4);
      }
      program = use('spark', { ratio: ratio });
      gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, sparkData, gl.DYNAMIC_DRAW);
      attribute(program, 'p', sparkBuffer, 4);
      gl.drawArrays(gl.POINTS, 0, LAYOUT.sparks);

      /* reindeer, reins, then Santa in the sleigh */
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      var necks = [];
      deer.forEach(function (d) {
        var swing = t * 8.2 + d[2], a = sin(swing), b = sin(swing + 0.9), k = 230 / 900;
        var dy = d[1] + cos(swing) * 7, tilt = -a * 0.045, shade = d[3];
        program = use('sprite', { tint: [shade, shade, Math.min(1, shade * 1.06), 1], solid: 0 });
        drawSprite(deerPicture, program, [
          [585, 420, -a * 0.42 + 0.05, function (x, y) { return smooth(540, 660, x) * smooth(385, 470, y); }],
          [790, 520, a * 0.35, function (x, y) { return smooth(760, 830, x) * smooth(440, 480, y); }],
          [255, 330, b * 0.4 - 0.05, function (x, y) { return (1 - smooth(180, 330, x)) * smooth(300, 380, y); }],
          [120, 430, -b * 0.4, function (x, y) { return (1 - smooth(70, 140, x)) * smooth(380, 430, y); }],
          [690, 260, sin(swing * 0.5) * 0.05, function (x, y) { return smooth(620, 740, x) * (1 - smooth(300, 400, y)); }]
        ], function (x, y) {
          x *= k; y *= k;
          return onTeam(f, d[0] + cos(tilt) * x - sin(tilt) * y, dy + sin(tilt) * x + cos(tilt) * y);
        });
        necks.push([d[0] + 130, dy + 81]);
      });
      program = use('sprite', { tint: [0.16, 0.1, 0.06, 1], solid: 1 });
      drawRope(program, f, [398, 131], necks[2]);
      drawRope(program, f, [398, 123], necks[2]);
      drawRope(program, f, necks[2], necks[3]);
      program = use('sprite', { tint: [1, 1, 1, 1], solid: 0 });
      drawSprite(sleigh, program, [
        [588, 150, sin(t * 5) * 0.24, function (x, y) { return smooth(545, 572, x) * (1 - smooth(660, 700, x)) * (1 - smooth(96, 168, y)); }],
        [400, 80, sin(t * 7) * 0.16, function (x, y) { return (1 - smooth(340, 400, x)) * (1 - smooth(115, 135, y)) * smooth(300, 308, x); }],
        [911, 335, sin(t * 3.4) * 0.16, function (x, y) { return smooth(872, 880, x) * (1 - smooth(944, 952, x)) * smooth(340, 352, y) * (1 - smooth(475, 485, y)); }]
      ], function (x, y) { return onSleigh(f, x * 400 / 1100, 14 + y * 400 / 1100); });

      /* lantern glow */
      var lamp = onSleigh(f, 912 * 400 / 1100 - sin(t * 3.4) * 4, 14 + 410 * 400 / 1100);
      gl.blendFunc(gl.ONE, gl.ONE);
      program = use('spark', { ratio: ratio });
      sparkData.set([lamp[0], lamp[1], (150 + 14 * sin(t * 9) + 8 * sin(t * 14)) * f.size * LAYOUT.sleigh, 0.8], 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, sparkData.subarray(0, 4), gl.DYNAMIC_DRAW);
      attribute(program, 'p', sparkBuffer, 4);
      gl.drawArrays(gl.POINTS, 0, 1);

      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      program = use('snow', { t: t + 40, ratio: ratio });
      attribute(program, 'pos', snowBuffer, 3, 28, 0);
      attribute(program, 'q', snowBuffer, 4, 28, 12);
      gl.drawArrays(gl.POINTS, 0, LAYOUT.snow);
    };
  }

  /* ── Open, play, close ── */
  function open(images) {
    if (!isGreetingDay()) return;
    var root = buildPopup();
    var closeButton = root.querySelector('.xmas-close');
    var message = root.querySelector('.xmas-message');
    var before = document.activeElement;
    var closed = false, frame, started;

    document.body.appendChild(root);
    var write, scene;
    try {
      write = createWriting(root.querySelector('.xmas-writing'));
      scene = createScene(root.querySelector('.xmas-scene'), images);
    } catch (e) { scene = null; }
    if (!write) { root.remove(); return; }
    /* without WebGL the card keeps the night picture from the stylesheet */
    if (!scene) root.classList.add('xmas-plain');

    function draw(t) {
      if (scene) scene(t);
      write(t);
      var m = easeOut(part(t, 6.7, 7.7));
      message.style.opacity = m;
      message.style.transform = 'translateY(' + (1 - m) * 28 + 'px)';
    }
    function play(now) {
      if (closed) return;
      if (started === undefined) started = now;
      var t = (now - started) / 1000;
      if (t >= DURATION) { close(); return; }
      draw(t);
      frame = requestAnimationFrame(play);
    }
    function onKey(e) {
      if (e.key === 'Escape') close();
      /* the close button is the only control, so focus goes there and stays */
      if (e.key === 'Tab') { e.preventDefault(); closeButton.focus(); }
    }
    function redraw() { draw(STILL_TIME); }
    function close() {
      if (closed) return;
      closed = true;
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', redraw);
      document.documentElement.classList.remove('xmas-open');
      root.classList.remove('xmas-in');
      if (before && before.focus) before.focus({ preventScroll: true });
      setTimeout(function () { root.remove(); }, REDUCED ? 0 : 650);
    }

    closeButton.addEventListener('click', close);
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('xmas-open');
    void root.offsetWidth; /* start the opening transition from the hidden state */
    root.classList.add('xmas-in');
    root.querySelector('.xmas-card').focus({ preventScroll: true });

    if (REDUCED) {
      redraw();
      window.addEventListener('resize', redraw);
    } else {
      frame = requestAnimationFrame(play);
    }
  }

  Promise.all([
    Promise.all(['sky', 'santa', 'deer'].map(function (name) { return loadImage('images/christmas/' + name + '.webp'); })),
    loadStyles(),
    splashGone()
  ]).then(function (ready) { open(ready[0]); }).catch(function () {
    /* if anything fails to load, the page simply opens without the greeting */
  });
})();
