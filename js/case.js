/* Shared by the case study pages: the same menu, theme, smooth scrolling and ink as the home page. */
(function () {
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var motion = !root.classList.contains('still');
  var listeners = [];
  function onMotion(fn) { listeners.push(fn); }
  var themeListeners = [];
  function onTheme(fn) { themeListeners.push(fn); }
  function isDark() { return root.classList.contains('dark'); }

  /* ---------- animations switch (shared with the other pages through localStorage) ---------- */
  /* ---------- buttons: give each pill a second copy of its label to roll to ---------- */
  $$('.pill').forEach(function (b) {
    var roll = document.createElement('span'); roll.className = 'pl-roll';
    var a = document.createElement('span'), c = document.createElement('span');
    Array.prototype.slice.call(b.childNodes).forEach(function (n) {
      if (n.nodeType === 1 && n.classList.contains('sr-only')) return;
      a.appendChild(n);
    });
    c.innerHTML = a.innerHTML; c.setAttribute('aria-hidden', 'true');
    roll.appendChild(a); roll.appendChild(c);
    b.insertBefore(roll, b.firstChild);
  });
  function setLabel(b, t) { $$('.pl-roll > span', b).forEach(function (s) { s.textContent = t; }); }
  /* ...and let them lean toward the cursor */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('.pill, .bars, .top-link').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        if (!motion) return;
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  var motionBtn = $('#motionToggle'), motionBtns = $$('#motionToggle, #navMotion');
  function setMotion(on, save) {
    motion = on;
    root.classList.toggle('still', !on);
    motionBtns.forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (save) { try { localStorage.setItem('dc-motion', on ? '1' : '0'); } catch (e) {} }
    listeners.forEach(function (fn) { fn(on); });
  }
  motionBtns.forEach(function (b) {
    b.setAttribute('aria-pressed', motion ? 'true' : 'false');
    b.addEventListener('click', function () { setMotion(!motion, true); });
  });

  /* ---------- dark mode (saved in localStorage as dc-theme, so other pages can pick it up) ----------
     The new colour spills out of whichever switch you pressed, like the loading screen's drop. */
  var themeBtn = $('#themeBtn'), themeToggle = $('#themeToggle'), themeMeta = $('meta[name="theme-color"]');
  var bits = document.createElement('div'); bits.className = 'tgl-bits'; bits.setAttribute('aria-hidden', 'true'); document.body.appendChild(bits);
  function paintTheme() {
    var dark = isDark();
    themeBtn.setAttribute('aria-checked', dark ? 'true' : 'false');
    themeToggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#0F0F11' : '#E9E9E6');
    themeListeners.forEach(function (fn) { fn(dark); });
  }
  /* the splash: champagne glitter sprays up when it goes dark, ink drops fall when it goes light */
  function burst(toDark) {
    if (!motion || !Element.prototype.animate) return;
    var knob = $('.tgl-knob', themeBtn);
    knob.animate([{ scale: '1 1' }, { scale: '1.5 .7', offset: .35 }, { scale: '.86 1.14', offset: .7 }, { scale: '1 1' }], { duration: 720, easing: 'ease-out' });
    var k = knob.getBoundingClientRect(), cx = k.left + k.width / 2 + (toDark ? 32 : -32), cy = k.top + k.height / 2;
    for (var i = 0; i < 18; i++) {
      var s = document.createElement('i'), a = rand(0, 6.283), dist = rand(26, 78);
      var sz = toDark ? rand(2, 5) : rand(3, 8);
      s.className = 'tgl-bit' + (toDark ? ' sv' + (i % 4 === 0 ? ' star' : '') : '');
      if (toDark && i % 4 === 0) sz = rand(7, 11);
      s.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;width:' + sz + 'px;height:' + sz + 'px';
      bits.appendChild(s);
      var dx = Math.cos(a) * dist, dy = Math.sin(a) * dist * 0.8 - (toDark ? 18 : 6);
      var c = 'translate(-50%,-50%) ';
      var kf = toDark
        ? [{ transform: c + 'scale(0)', opacity: 1 }, { transform: c + 'translate(' + dx + 'px,' + dy + 'px) scale(1) rotate(60deg)', opacity: 1, offset: .55 }, { transform: c + 'translate(' + dx * 1.25 + 'px,' + (dy * 1.25 - 6) + 'px) scale(0) rotate(120deg)', opacity: 0 }]
        : [{ transform: c + 'scale(.3)', opacity: 1 }, { transform: c + 'translate(' + dx * 0.8 + 'px,' + (dy - 14) + 'px) scale(1)', opacity: 1, offset: .35 }, { transform: c + 'translate(' + dx + 'px,' + (dy + 46) + 'px) scale(.7)', opacity: 0 }];
      s.animate(kf, { duration: rand(650, 1050), easing: toDark ? 'cubic-bezier(.2,.7,.2,1)' : 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' }).onfinish = s.remove.bind(s);
    }
  }
  function setTheme(dark, from) {
    if (dark === isDark()) return;
    try { localStorage.setItem('dc-theme', dark ? 'dark' : 'light'); } catch (e) {}
    function apply() { root.classList.toggle('dark', dark); paintTheme(); }
    var b = from.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    if (from === themeBtn) {
      var tr = $('.tgl-track', themeBtn).getBoundingClientRect(); x = tr.left + tr.width / 2; y = tr.top + tr.height / 2;
      burst(dark);
      /* a drop of the new colour lands in whichever pool is behind the switch */
      [[inkTop, $('#top')], [inkFoot, $('#contact')]].forEach(function (pair) {
        if (!pair[0]) return;
        var hr = pair[1].getBoundingClientRect();
        if (y > hr.top && y < hr.bottom) setTimeout(function () { pair[0].dropAt(x - hr.left - 40, y - hr.top - 40, 1.2); }, motion ? 260 : 0);
      });
    }
    if (!motion || !document.startViewTransition) { apply(); return; }
    var r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var t = document.startViewTransition(apply);
    t.ready.then(function () {
      root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 1100, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(function () {});
  }
  [themeBtn, themeToggle].forEach(function (b) { b.addEventListener('click', function () { setTheme(!isDark(), b); }); });
  paintTheme();

  /* the switch tucks away while you scroll down to read, and comes back when you scroll up or reach the end */
  (function () {
    var lastY = scrollY, acc = 0;
    addEventListener('scroll', function () {
      var y = scrollY, d = y - lastY; lastY = y;
      acc = (d > 0) === (acc > 0) ? acc + d : d;
      var end = y + innerHeight > document.documentElement.scrollHeight - 80;
      if (y < 120 || end || acc < -40) themeBtn.classList.remove('tgl-away');
      else if (acc > 40) themeBtn.classList.add('tgl-away');
    }, { passive: true });
  })();

  /* ---------- menu: a full-screen sheet with its own name and close button ---------- */
  var menu = $('#menu'), menuBtn = $('#menuBtn'), menuClose = $('#menuClose'), menuOpen = false;
  function setMenu(open, focusBack) {
    menuOpen = open; menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
    if (open) { var a = $('nav a', menu); if (a) a.focus(); }
    else if (focusBack) menuBtn.focus();
  }
  menuBtn.addEventListener('click', function () { setMenu(true); });
  menuClose.addEventListener('click', function () { setMenu(false, true); });
  menu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && !/^#/.test(a.getAttribute('href'))) setMenu(false, false); });
  document.addEventListener('keydown', function (e) {
    if (!menuOpen) return;
    if (e.key === 'Escape') { setMenu(false, true); return; }
    if (e.key === 'Tab') {
      var items = $$('a,button', menu);
      var i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
    }
  });


  /* ---------- folded nav: takes over once the header has scrolled away ---------- */
  (function () {
    var dock = $('#dock'), btn = $('#dockBtn'), links = $$('#dockLinks a'), hero = $('#top'), open = false;
    if (!dock) return;
    var wide = matchMedia('(min-width:861px)');
    function setOpen(v, focusBtn) {
      open = v; dock.classList.toggle('open', v);
      btn.setAttribute('aria-expanded', String(v));
      links.forEach(function (a) { a.tabIndex = v ? 0 : -1; });
      if (!v && focusBtn) btn.focus({ preventScroll: true });
    }
    btn.addEventListener('click', function () {
      if (!wide.matches) { setOpen(false); setMenu(true); return; }   // phones: the full-screen menu
      setOpen(!open);
    });
    links.forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (open && e.key === 'Escape') setOpen(false, true); });
    document.addEventListener('pointerdown', function (e) { if (open && !dock.contains(e.target)) setOpen(false); });
    function check() {
      var past = hero ? hero.getBoundingClientRect().bottom < 60 : scrollY > innerHeight * .9;
      dock.classList.toggle('in', past);
      if (!past && open) setOpen(false);
    }
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    check();
  })();

  /* ---------- landing on the right spot ----------
     A #section in the address (like /#work) lands straight on it. And coming back to the homepage
     from a case study (its "All projects" link, or the name) lands on the work reel with that
     project in front of you, so nobody has to scroll past the hero and intro again. */
  (function () {
    var id = location.hash.slice(1), from = '';
    try {
      var nav = performance.getEntriesByType('navigation')[0];
      var ref = document.referrer ? new URL(document.referrer) : null;
      if (!id && ref && ref.origin === location.origin && (!nav || nav.type === 'navigate')) {
        var p = ref.pathname.replace(/\/(index\.html)?$/, '').split('/').pop().replace(/\.html$/, '');
        if (p && p !== 'index') from = p;
      }
    } catch (e) {}
    if (!id && !from) return;
    function go() {
      var t = document.getElementById(id || 'work'); if (!t) return;
      var y = t.getBoundingClientRect().top + scrollY;
      if (from) {
        var card = $$('.w-card').filter(function (c) {
          var a = $('.w-head', c); if (!a) return false;
          var p = new URL(a.getAttribute('href') || '#', location.href).pathname.replace(/\/(index\.html)?$/, '').split('/').pop().replace(/\.html$/, '');
          return p === from;
        })[0];
        if (card) {
          y = card.getBoundingClientRect().top + scrollY - 24;
        }
      }
      if (window.dcLenis) window.dcLenis.scrollTo(y, { immediate: true, force: true });
      else scrollTo(0, y);
    }
    addEventListener('load', function () { setTimeout(go, 80); });
    document.addEventListener('dc:loaded', go);
  })();

  /* ---------- smooth scrolling (Lenis). Skipped when animations are off. ---------- */
  var lenis = null, lenisRaf = 0; window.dcLenis = null;
  function startLenis() {
    if (lenis || !window.Lenis || !motion) return;
    lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true }); window.dcLenis = lenis;
    (function raf(t) { if (!lenis) return; lenis.raf(t); lenisRaf = requestAnimationFrame(raf); })(performance.now());
  }
  function stopLenis() { if (!lenis) return; cancelAnimationFrame(lenisRaf); lenis.destroy(); lenis = null; window.dcLenis = null; }
  startLenis();
  onMotion(function (on) { if (on) startLenis(); else stopLenis(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1), t = id ? document.getElementById(id) : null;
    if (!t) return;
    e.preventDefault();
    if (menuOpen) setMenu(false, false);
    if (lenis) lenis.scrollTo(t, { offset: 0, duration: 1.4 });
    else t.scrollIntoView({ behavior: motion ? 'smooth' : 'auto' });
    if (id !== 'top') { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  });

  /* ---------- ink in water ----------
     Plain WebGL, no library.
     Ink lives in a float texture. Each step carries it along a slow curl-noise flow, adds what the
     cursor stirred in, and lets it fade. A second pass paints it as ink in milk.
     makeInk() runs twice: once for the hero, once for the footer. */
  var NOISE = 'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);' +
    'return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),f.y);}';
  var VS = 'attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}';
  var ADVECT = [
    'precision highp float;',
    'uniform sampler2D uPrev;uniform vec2 uRes;uniform float uTime;uniform float uAspect;uniform float uDecay;',
    'uniform vec4 uMouse;uniform vec2 uMouseVel;uniform vec4 uDrops[4];uniform vec4 uDropVel[4];',
    'uniform sampler2D uTarget;uniform float uPull;uniform float uFlow;uniform float uTAsp;',
    'float tl(vec2 t){return dot(texture2D(uTarget,t).rgb,vec3(0.299,0.587,0.114));}',
    'float tb(vec2 t,vec2 e){return (tl(t)*2.0+tl(t+vec2(e.x,e.y))+tl(t-vec2(e.x,e.y))+tl(t+vec2(e.x,-e.y))+tl(t-vec2(e.x,-e.y)))/6.0;}',
    NOISE,
    'float field(vec2 p){return noise(p*1.7+vec2(0.0,uTime*0.06))+0.5*noise(p*3.4-vec2(uTime*0.05,0.0));}',
    'vec2 curl(vec2 p){float e=0.02;float a=field(p+vec2(0.0,e)),b=field(p-vec2(0.0,e));float c=field(p+vec2(e,0.0)),d=field(p-vec2(e,0.0));return vec2(a-b,-(c-d))/(2.0*e);}',
    'void main(){',
    '  vec2 uv=gl_FragCoord.xy/uRes;vec2 p=vec2(uv.x*uAspect,uv.y);',
    '  vec2 vel=(curl(p*1.6)*0.0017+curl(p*4.2+7.0)*0.0005)*uFlow;float add=0.0;',
    '  vec2 d=(uv-uMouse.xy)*vec2(uAspect,1.0);float f=exp(-dot(d,d)/(uMouse.w*uMouse.w));',
    '  vel+=uMouseVel*f;add+=uMouse.z*f;',
    '  for(int i=0;i<4;i++){vec4 dr=uDrops[i];if(dr.z<=0.0)continue;vec2 dd=(uv-dr.xy)*vec2(uAspect,1.0);float ff=exp(-dot(dd,dd)/(dr.w*dr.w));vel+=uDropVel[i].xy*ff;add+=dr.z*ff;}',
    '  vec2 src=uv-vel;vec2 px=1.0/uRes;float c0=texture2D(uPrev,src).r;',
    '  float blur=(texture2D(uPrev,src+vec2(px.x,0.0)).r+texture2D(uPrev,src-vec2(px.x,0.0)).r+texture2D(uPrev,src+vec2(0.0,px.y)).r+texture2D(uPrev,src-vec2(0.0,px.y)).r)*0.25;',
    '  float ink=mix(c0,blur,0.012*uFlow);ink=ink*uDecay+add;',
    /* portrait mode: ink slowly floods a soft, uneven pool. It spreads fastest next to ink that's already
       there, so it blooms out from the first drops instead of fading in evenly. */
    '  if(uPull>0.0){',
    '    float fall=smoothstep(0.52,0.16,length((uv-vec2(0.5,0.53))*vec2(1.0,1.12))+(noise(uv*2.4+uTime*0.04)-0.5)*0.3);',
    '    ink=mix(ink,fall*1.2,uPull*(0.08+4.0*blur));}',
    '  gl_FragColor=vec4(clamp(ink,0.0,2.0),0.0,0.0,1.0);',
    '}'
  ].join('\n');
  var DISPLAY = [
    'precision highp float;',
    'uniform sampler2D uInk;uniform vec2 uRes;uniform float uVig;uniform sampler2D uPhoto;uniform float uPortrait;uniform float uAsp;uniform float uPAsp;',
    'uniform float uDark;uniform float uTime;uniform float uPx;uniform float uFlow;',
    NOISE,
    'float den(vec2 t){return texture2D(uInk,t).r;}',
    'float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
    /* the same current the simulation uses, so the glitter can drift along with the glitter */
    'float field(vec2 p){return noise(p*1.7+vec2(0.0,uTime*0.06))+0.5*noise(p*3.4-vec2(uTime*0.05,0.0));}',
    'vec2 curl(vec2 p){float e=0.02;float a=field(p+vec2(0.0,e)),b=field(p-vec2(0.0,e));float c=field(p+vec2(e,0.0)),d=field(p-vec2(e,0.0));return vec2(a-b,-(c-d))/(2.0*e);}',
    /* one layer of glitter. A grid of tiny cells (about 2px), each may hold one flake. The flake
       only exists if the glitter here is dense enough, so thin glitter is a sparse sprinkle and thick
       glitter is packed. Every flake has its own brightness and flickers on its own clock, and it
       flashes when the moving surface tilts it toward the light. */
    'const vec3 LH=vec3(-0.247,0.329,0.911);',   /* halfway between the light and your eye */
    'float glit(vec2 q,float seed,float dens,vec3 n){',
    '  vec2 gp=q*uRes/max(uPx*1.7,2.2);vec2 c=floor(gp)+seed;vec2 f=fract(gp)-0.5;',
    '  float r1=h1(c),r2=h1(c+17.31),r3=h1(c+43.7);',
    '  if(r1>dens)return 0.0;',
    '  vec2 o=(vec2(r2,r3)-0.5)*0.4;',
    '  float dm=1.0-smoothstep(0.1,0.42,length(f-o));',
    '  float tw=pow(0.5+0.5*sin(uTime*(1.1+r3*4.0)+r1*90.0),12.0);',
    '  vec3 fN=normalize(n+vec3((r2-0.5)*2.2,(r3-0.5)*2.2,0.0));',
    '  float hit=pow(max(dot(fN,LH),0.0),140.0);',
    '  return dm*(0.3+0.55*r2+tw*1.5+hit*2.6);',
    '}',
    'void main(){',
    '  vec2 uv=gl_FragCoord.xy/uRes;float d=den(uv);vec2 e=1.5/uRes;',
    '  float gx=den(uv+vec2(e.x,0.0))-den(uv-vec2(e.x,0.0));',
    '  float gy=den(uv+vec2(0.0,e.y))-den(uv-vec2(0.0,e.y));',
    '  float edge=clamp(length(vec2(gx,gy))*6.0,0.0,1.0);',
    '  float asp=uRes.x/uRes.y;',
    '  if(uDark>0.5){',
    /* ---- dark mode: champagne glitter suspended in the water ---- */
    '    vec3 night=vec3(0.059,0.059,0.067);',   /* the dark page background */
    '    night+=0.016*(1.0-smoothstep(0.1,0.85,length(uv-0.5)*1.3))*uVig;',
    '    night+=(noise(uv*vec2(asp,1.0)*300.0)-0.5)*0.01*uVig;',
    '    vec2 p=vec2(uv.x*asp,uv.y);',
    '    vec2 vel=(curl(p*1.6)*0.0017+curl(p*4.2+7.0)*0.0005)*uFlow*36.0;',   /* screen widths per second, a touch slower than the ink */
    '    vec3 n=normalize(vec3(-gx*3.0,-gy*3.0,0.4));',   /* how the glitter is tilted right here: changes as it flows */
    /* two layers of glitter take turns: each one drifts with the current for a second, then fades out
       and comes back fresh while the other takes over, so the flakes travel without ever smearing */
    '    float T=0.7;float ph=uTime/T;float pa=fract(ph),pb=fract(ph+0.5);',
    '    float wa=1.0-abs(2.0*pa-1.0),wb=1.0-wa;',
    '    float sa=mod(floor(ph),61.0)*7.13,sb=mod(floor(ph+0.5),61.0)*7.13+311.7;',
    '    vec2 qa=uv-vel*pa*T,qb=uv-vel*pb*T;',
    '    float cover=1.0-exp(-d*2.0);',
    '    vec3 tint=vec3(0.96,0.85,0.64);',   /* champagne: pale warm gold. Bright flashes clip toward white, like real sparkle */
    '    float dens=cover*0.78;',
    '    float g=glit(qa,sa,dens,n)*wa+glit(qb,sb,dens,n)*wb;',
    '    vec3 col=night+tint*cover*0.075+tint*g;',   /* a faint glow so the cloud holds together, then the flakes */
    /* the portrait develops in glitter: more flakes where the photo is light */
    '    if(uPortrait>0.5){float s=uAsp/uPAsp;vec2 t=uv;if(s<1.0)t.x=0.5+(t.x-0.5)*s;else t.y=0.5+(t.y-0.5)/s;',
    '      float l=dot(texture2D(uPhoto,t).rgb,vec3(0.299,0.587,0.114));l=smoothstep(0.06,0.92,l);',
    '      float dev=smoothstep(0.08,0.85,d);float pd=dev*(0.06+0.86*l);',
    '      float g2=glit(qa,sa,pd,n)*wa+glit(qb,sb,pd,n)*wb;',
    '      col=night+tint*l*dev*0.34+tint*g2*0.85;}',
    '    gl_FragColor=vec4(col,1.0);return;',
    '  }',
    '  vec3 milk=vec3(0.914,0.914,0.902);',   /* the page background, so the pool melts into the page */
    '  milk-=0.025*smoothstep(0.35,1.0,length(uv-0.5)*1.3)*uVig;',
    '  milk+=(noise(uv*vec2(uRes.x/uRes.y,1.0)*300.0)-0.5)*0.012*uVig;',
    '  vec3 thin=vec3(0.36,0.40,0.50);vec3 thick=vec3(0.05,0.05,0.07);',
    '  float cover=1.0-exp(-d*2.3);vec3 ink=mix(thin,thick,smoothstep(0.15,0.9,d));',
    '  vec3 col=mix(milk,ink,cover);col-=edge*0.08*(1.0-cover*0.6);',
    /* darkroom print: where the ink has reached, the photo shows through as a two-tone ink print */
    '  if(uPortrait>0.5){float s=uAsp/uPAsp;vec2 t=uv;if(s<1.0)t.x=0.5+(t.x-0.5)*s;else t.y=0.5+(t.y-0.5)/s;',
    '    float l=dot(texture2D(uPhoto,t).rgb,vec3(0.299,0.587,0.114));l=smoothstep(0.06,0.92,l);',
    '    vec3 print=mix(vec3(0.07,0.075,0.1),milk,l);',
    '    float dev=smoothstep(0.08,0.85,d);',
    '    col=mix(milk,print,dev);',
    '    col-=vec3(0.16,0.15,0.12)*edge*(1.0-dev*0.7);}',
    '  gl_FragColor=vec4(col,1.0);',
    '}'
  ].join('\n');

  function makeInk(canvas, host, seeds, hint, o) {
    o = o || {};
    var opts = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false };
    var gl = canvas.getContext('webgl2', opts), gl2 = !!gl;
    if (!gl) gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
    if (!gl) return null;

    function compile(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    }
    function program(fs) {
      var v = compile(gl.VERTEX_SHADER, VS), f = compile(gl.FRAGMENT_SHADER, fs);
      if (!v || !f) return null;
      var p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(p, i); u[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, info.name); }
      return { p: p, u: u };
    }
    var advect = program(ADVECT), display = program(DISPLAY);
    /* the photo the portrait settles into (only used in portrait mode) */
    var target = null, tAsp = 1, dummy = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, dummy); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    function setTarget(img) {
      target = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, target);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); }
      catch (e) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); target = null; return; }   /* opened from a folder (file://): the photo can't go into WebGL, so the plain ink runs instead */
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      tAsp = img.naturalWidth / img.naturalHeight;
    }
    if (o.target) {
      if (o.target.complete && o.target.naturalWidth) setTarget(o.target);
      else o.target.addEventListener('load', function () { setTarget(o.target); });
    }
    if (!advect || !display) return null;

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    function makeTarget(w, h, f) {
      var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, f.internal, w, h, 0, f.format, f.type, null);
      var fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      var ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { tex: tex, fb: fb, ok: ok };
    }
    /* pick the best texture format this device can render into */
    var formats = [];
    if (gl2) {
      if (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) formats.push({ internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT, decay: 0.9978 });
      formats.push({ internal: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE, decay: 0.975 });
    } else {
      var hf = gl.getExtension('OES_texture_half_float'); gl.getExtension('OES_texture_half_float_linear');
      if (hf) formats.push({ internal: gl.RGBA, format: gl.RGBA, type: hf.HALF_FLOAT_OES, decay: 0.9978 });
      formats.push({ internal: gl.RGBA, format: gl.RGBA, type: gl.UNSIGNED_BYTE, decay: 0.975 });
    }
    var fmt = null;
    for (var fi = 0; fi < formats.length; fi++) { var test = makeTarget(4, 4, formats[fi]); gl.deleteTexture(test.tex); gl.deleteFramebuffer(test.fb); if (test.ok) { fmt = formats[fi]; break; } }
    if (!fmt) return null;

    var SIM = o.sim || 0.55, A = null, B = null, W = 0, H = 0, simW = 0, simH = 0, dpr = 1;
    function build() {
      var r = host.getBoundingClientRect();
      W = Math.max(2, Math.round(r.width)); H = Math.max(2, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      simW = Math.max(2, Math.floor(W * SIM)); simH = Math.max(2, Math.floor(H * SIM));
      [A, B].forEach(function (t) { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); } });
      A = makeTarget(simW, simH, fmt); B = makeTarget(simW, simH, fmt);
    }
    build();

    var drops = [], mouse = { x: -1, y: -1, px: -1, py: -1, inside: false, down: false }, lastTouch = -10, nextDrop = 0, simTime = 0;
    function drop(x, y, amt, vx, vy) {
      drops.push({ x: x, y: y, amt: amt, vx: vx == null ? rand(-0.004, 0.004) : vx, vy: vy == null ? rand(-0.006, -0.002) : vy, life: 1 });
      if (drops.length > 4) drops.shift();
    }
    var DV = new Float32Array(16), DVEL = new Float32Array(16);
    function step(auto) {
      simTime += 1 / 60;
      var t = simTime;
      if (auto && o.auto !== false && t > nextDrop) { nextDrop = t + rand(2.2, 3.6); if (t - lastTouch > 2.5) drop(rand(0.15, 0.85), rand(0.2, 0.8), rand(0.5, 0.9)); }
      var mvx = 0, mvy = 0, amount = 0, radius = (mouse.down ? 0.035 : 0.016) * (o.radius || 1);
      if (mouse.inside && mouse.px >= 0) {
        mvx = (mouse.x - mouse.px) / W; mvy = -(mouse.y - mouse.py) / H;
        amount = (mouse.down ? 0.09 : 0.035 * Math.min(1, Math.hypot(mvx, mvy) * 40)) * (o.stir == null ? 1 : o.stir);
      }
      mouse.px = mouse.x; mouse.py = mouse.y;
      for (var i = 0; i < 4; i++) {
        var d = drops[i];
        if (d) {
          d.life -= 0.02; d.x += d.vx * 0.4; d.y += d.vy * 0.4;
          DV.set([d.x, d.y, Math.max(0, d.life) * d.amt * 0.16, 0.018 + (1 - d.life) * 0.022], i * 4);
          DVEL.set([d.vx, d.vy, 0, 0], i * 4);
        } else { DV.set([0, 0, 0, 0.01], i * 4); DVEL.set([0, 0, 0, 0], i * 4); }
      }
      drops = drops.filter(function (d) { return d.life > 0; });

      gl.bindFramebuffer(gl.FRAMEBUFFER, B.fb);
      gl.viewport(0, 0, simW, simH);
      gl.useProgram(advect.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.tex);
      var u = advect.u;
      gl.uniform1i(u.uPrev, 0);
      gl.uniform2f(u.uRes, simW, simH);
      gl.uniform1f(u.uTime, t);
      gl.uniform1f(u.uAspect, W / H);
      gl.uniform1f(u.uDecay, o.decay || fmt.decay);
      gl.uniform1f(u.uFlow, o.flow == null ? 1 : o.flow);
      gl.uniform1f(u.uPull, target ? (o.pull || 0.03) : 0);
      gl.uniform1f(u.uTAsp, tAsp);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, target || dummy); gl.uniform1i(u.uTarget, 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform4f(u.uMouse, mouse.x / W, 1 - mouse.y / H, amount, radius);
      gl.uniform2f(u.uMouseVel, clamp(mvx, -0.03, 0.03) * (o.push || 0.8), clamp(mvy, -0.03, 0.03) * (o.push || 0.8));
      gl.uniform4fv(u.uDrops, DV);
      gl.uniform4fv(u.uDropVel, DVEL);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      var s = A; A = B; B = s;
    }
    function draw() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(display.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.tex);
      gl.uniform1i(display.u.uInk, 0);
      gl.uniform2f(display.u.uRes, canvas.width, canvas.height);
      gl.uniform1f(display.u.uVig, o.target ? 0 : 1);
      gl.uniform1f(display.u.uPortrait, target ? 1 : 0);
      gl.uniform1f(display.u.uAsp, W / H); gl.uniform1f(display.u.uPAsp, tAsp);
      gl.uniform1f(display.u.uDark, isDark() ? 1 : 0);
      gl.uniform1f(display.u.uTime, simTime);
      gl.uniform1f(display.u.uPx, dpr);
      gl.uniform1f(display.u.uFlow, o.flow == null ? 1 : o.flow);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, target || dummy); gl.uniform1i(display.u.uPhoto, 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    /* with animations off, run the flow ahead to a settled frame and hold it */
    function settle(n) { for (var i = 0; i < n; i++) step(false); draw(); }

    var raf = 0, last = 0, acc = 0, visible = false;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - last) / 1000); last = now; acc += dt;
      var n = 0;
      while (acc >= 1 / 60 && n < 3) { step(true); acc -= 1 / 60; n++; }
      if (n) draw();
    }
    function start() { if (raf || !motion || !visible || document.hidden) return; last = performance.now(); acc = 0; raf = requestAnimationFrame(frame); }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

    seeds.forEach(function (s) { drop(s[0], s[1], s[2], s[3], s[4]); });
    settle(motion ? 20 : 160);

    onMotion(function (on) { if (on) start(); else { stop(); draw(); } });
    onTheme(draw);   /* repaint straight away, even when animations are off */
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); else stop(); }).observe(host);
    else { visible = true; start(); }

    var lastW = W, lastH = H, rt;
    addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        var r = host.getBoundingClientRect();
        if (Math.round(r.width) === lastW && Math.abs(r.height - lastH) < 140) return; /* ignore mobile address bar jumps */
        build(); lastW = W; lastH = H;
        drop(0.5, 0.5, 0.9, 0, 0);
        settle(motion ? 10 : 120);
      }, 150);
    });

    function pos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, r: r }; }
    var hintGone = false;
    function hideHint() { if (hintGone || !hint) return; hintGone = true; setTimeout(function () { hint.classList.add('gone'); }, 2500); }
    addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || !visible) return;
      var p = pos(e);
      mouse.inside = p.x > 0 && p.y > 0 && p.x < p.r.width && p.y < p.r.height;
      if (mouse.px < 0 || !mouse.inside) { mouse.px = p.x; mouse.py = p.y; }
      mouse.x = p.x; mouse.y = p.y;
      if (mouse.inside) { lastTouch = simTime; hideHint(); }
    }, { passive: true });
    host.addEventListener('pointerdown', function (e) {
      if (e.target.closest('a,button')) return;
      var p = pos(e);
      lastTouch = simTime; hideHint();
      if (e.pointerType !== 'touch') mouse.down = true;
      drop(p.x / W, 1 - p.y / H, 1.2, 0, 0);
      if (!motion) settle(50);
    });
    addEventListener('pointerup', function () { mouse.down = false; });

    return {
      dropAt: function (x, y, amt) { drop(x / W, 1 - y / H, amt, rand(-0.002, 0.002), rand(-0.002, 0.002)); if (!motion) settle(40); }
    };
  }

  /* ---------- reveals: anything with .rv opens once, the first time it scrolls into view ---------- */
  (function () {
    var els = $$('.rv');
    /* project pictures start as blank paper. Ink blooms across, then thins out and leaves the picture */
    if (motion) $$('.w-card .w-media').forEach(function (m) { var c = document.createElement('canvas'); c.className = 'w-ink'; m.appendChild(c); m.parentNode.classList.add('ink'); });
    function rgb(v) { var p = document.createElement('i'); p.style.color = 'var(' + v + ')'; root.appendChild(p); var c = getComputedStyle(p).color.match(/[\d.]+/g).slice(0, 3).map(function (n) { return n / 255; }); p.remove(); return c; }
    function inkOpen(c) {
      var r = c.getBoundingClientRect(), gl = c.getContext('webgl', { premultipliedAlpha: false, antialias: false });
      if (!gl) { c.remove(); return; }
      c.width = Math.max(2, r.width * 0.8); c.height = Math.max(2, r.height * 0.8); gl.viewport(0, 0, c.width, c.height);
      function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
      var P = gl.createProgram();
      gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
      gl.attachShader(P, sh(gl.FRAGMENT_SHADER, [
        'precision highp float;uniform vec2 R;uniform float T,S;uniform vec3 P,K;',
        'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
        'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
        'float b(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+17.1;a*=.5;}return v;}',
        'void main(){vec2 u=gl_FragCoord.xy/R;float A=R.x/R.y;vec2 q=u*vec2(A,1.);',
        '  vec2 w=vec2(b(q*2.+S),b(q*2.+S+5.2))-.5;vec2 z=q+w*.9;float d=9.;',
        '  for(int i=0;i<3;i++){vec2 c=vec2(h(vec2(S,float(i)*1.7)),h(vec2(float(i)*2.3,S+3.)));d=min(d,length(z-(c*.7+.15)*vec2(A,1.)));}',
        '  float s=T*2.1-d/max(A,1.)*1.1-.32;',                          /* below 0: paper. around 0: ink. above: picture */
        '  float t=pow(1.-abs(b(z*4.+T*.6)*2.-1.),4.);',                  /* fine threads where the ink folds */
        '  float al=1.-smoothstep(.02,.42,s-t*.22);if(T>=1.)al=0.;',
        '  gl_FragColor=vec4(mix(P,K,smoothstep(-.3,-.02,s+t*.08)),al);}'].join('\n')));
      gl.linkProgram(P);
      if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { c.remove(); return; }
      gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var at = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      var U = function (k) { return gl.getUniformLocation(P, k); }, T = U('T');
      gl.uniform2f(U('R'), c.width, c.height); gl.uniform1f(U('S'), rand(1, 40)); gl.uniform3fv(U('P'), rgb('--bg'));
      gl.uniform3fv(U('K'), isDark() ? [0.85, 0.74, 0.53] : [0.06, 0.06, 0.08]);
      var t0 = performance.now();
      (function go() {
        var t = Math.min(1, (performance.now() - t0) / 2100);
        gl.uniform1f(T, t); gl.drawArrays(gl.TRIANGLES, 0, 3); c.style.background = 'none';
        if (t < 1) requestAnimationFrame(go); else { var x = gl.getExtension('WEBGL_lose_context'); c.remove(); if (x) x.loseContext(); }
      })();
    }
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('seen'); }); return; }
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var cv = $('.w-ink', e.target);
        e.target.classList.add('seen'); if (cv) inkOpen(cv);
      });
    }, { threshold: 0.18 });
    els.forEach(function (e) { io.observe(e); });
  })();

    $$('[data-roll]').forEach(function (a) {
    var text = a.textContent; a.textContent = '';
    var sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = text; a.appendChild(sr);
    var r = document.createElement('span'); r.className = 'roll'; r.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < text.length; i++) { var c = document.createElement('span'); c.className = 'ch'; c.style.setProperty('--i', i); c.textContent = text[i]; r.appendChild(c); }
    a.appendChild(r);
  });

  var inkTop = makeInk($('#inkTop'), $('#top'), [[0.3, 0.62, 0.9, 0.004, -0.002], [0.7, 0.42, 0.8, -0.003, 0.003]], $('#hintTop'));
  var inkFoot = makeInk($('#inkFoot'), $('#contact'), [[0.25, 0.68, 0.9, 0.003, -0.003], [0.78, 0.35, 0.8, -0.004, 0.002]], null);

  /* the title comes up out of the ink, letter by letter */
  if (motion && Element.prototype.animate) $$('.c-title .ch').forEach(function (l, i) {
    l.animate([{ opacity: 0, transform: 'translateY(40%)', filter: 'blur(16px)' }, { opacity: 1, transform: 'none', filter: 'blur(0px)' }],
      { duration: 1200, delay: 150 + i * 50, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  });

  /* scroll-driven: the cover opens to the full screen, and the statement fills in word by word */
  var cover = $('.c-cover'), intro = $('.intro'), bar = $('#introBar'), words = [];
  var st = $('#statement'), txt = st.textContent; st.textContent = '';
  txt.split(/(\s+)/).forEach(function (p) {
    if (/^\s*$/.test(p)) { st.appendChild(document.createTextNode(p)); return; }
    var w = document.createElement('span'); w.className = 'w'; w.textContent = p; st.appendChild(w); words.push(w);
  });
  function prog(el) { var r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1); }
  function update() {
    var r = cover.getBoundingClientRect();
    var c = motion ? clamp((innerHeight * 0.75 - r.top) / (innerHeight * 1.05), 0, 1) : 1;
    cover.style.setProperty('--o', (1 - Math.pow(1 - c, 2)).toFixed(4));
    var p = motion ? prog(intro) : 1, k = clamp(p / 0.8, 0, 1) * (words.length + 1);
    words.forEach(function (w, i) { w.style.opacity = motion ? (0.14 + clamp(k - i, 0, 1) * 0.86).toFixed(3) : ''; });
    bar.style.setProperty('--p', p.toFixed(3));
  }
  var queued = false;
  function queue() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; update(); }); } }
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); onMotion(queue); update();

  /* ---------- the typing loop, small enough to try on the page ---------- */
  (function () {
    var box = $('#typer'); if (!box) return;
    var input = $('input', box), line = $('.ty-line', box), text = line.textContent.trim(), t0 = 0, state = '';
    var steps = $$('[data-state]'), say = $('.ty-say', box);
    line.textContent = '';
    var L = text.split('').map(function (c) { var s = document.createElement('span'); s.textContent = c; line.appendChild(s); return s; });
    input.maxLength = text.length;
    function set(s) { if (s === state) return; state = s; steps.forEach(function (e) { e.classList.toggle('on', e.dataset.state === s); }); }
    function paint() {
      var v = input.value, bad = 0;
      L.forEach(function (s, i) {
        var miss = i < v.length && v[i] !== text[i]; if (miss) bad++;
        s.className = (i < v.length ? (miss ? 'no' : 'ok') : '') + (i === v.length ? ' at' : '');
      });
      if (!v.length) { t0 = 0; set('idle'); say.textContent = 'Select the line and start typing.'; return; }
      if (!t0) t0 = performance.now();
      if (v.length === text.length) {
        var min = (performance.now() - t0) / 60000;
        set('done'); input.readOnly = true;
        say.textContent = Math.round(text.length / 5 / Math.max(min, 0.01)) + ' words per minute, ' + Math.round((1 - bad / text.length) * 100) + '% accurate.';
      } else { set('active'); say.textContent = bad ? bad + (bad === 1 ? ' mistake' : ' mistakes') + ' so far. Backspace fixes them.' : 'No mistakes so far.'; }
    }
    input.addEventListener('input', paint);
    $('#tyReset').addEventListener('click', function () { input.readOnly = false; input.value = ''; paint(); input.focus({ preventScroll: true }); });
    paint();
  })();

  /* design system: click a colour to copy its hex value */
  $$('.ds-c').forEach(function (b) {
    b.addEventListener('click', function () {
      var hex = b.dataset.hex, out = $('.ds-hex', b);
      function say(m) { out.textContent = m; setTimeout(function () { out.textContent = hex; }, 1400); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(hex).then(function () { say('Copied'); }, function () { say(hex); }); else say(hex);
    });
  });

})();
