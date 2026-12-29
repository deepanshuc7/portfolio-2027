/* The cursor is a drop of ink. A few smaller drops trail behind it and a goo filter melts them
   into one liquid shape, so it stretches when you move fast and pulls back together when you stop.
   It swells over anything you can click and splashes when you press.
   Only runs with a real mouse or trackpad; touch and keyboard users keep their normal behaviour. */
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var root = document.documentElement, NS = 'http://www.w3.org/2000/svg';
  var css = document.createElement('style');
  css.textContent =
    'html.ink-cur,html.ink-cur *{cursor:none!important}' +
    'html.ink-cur input,html.ink-cur textarea,html.ink-cur [contenteditable="true"]{cursor:text!important}' +
    '.ink-cursor{position:fixed;inset:0;width:100vw;height:100vh;z-index:10000;pointer-events:none;mix-blend-mode:difference;opacity:0;transition:opacity .3s}' +
    '.ink-cursor.on{opacity:1}';
  document.head.appendChild(css);

  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'ink-cursor'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<defs><filter id="inkGoo" x="-50%" y="-50%" width="200%" height="200%">' +
    '<feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/>' +
    '<feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"/></filter></defs>' +
    '<g filter="url(#inkGoo)" fill="#fff"></g>';
  var g = svg.querySelector('g');
  var N = 7, drops = [];
  for (var i = 0; i < N; i++) {
    var c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', 0); g.appendChild(c);
    drops.push({ el: c, x: -100, y: -100, base: 9 - i * 1.05 });
  }
  function mount() { document.body.appendChild(svg); root.classList.add('ink-cur'); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  var mx = -100, my = -100, big = 0, bigT = 0, press = 0, raf = 0, seen = false;
  var CLICK = 'a,button,[role="button"],label,summary,select,.g-canvas.can-open';
  var TEXT = 'input,textarea,[contenteditable="true"]';
  function still() { return root.classList.contains('still'); }

  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    mx = e.clientX; my = e.clientY;
    if (!seen) { seen = true; drops.forEach(function (d) { d.x = mx; d.y = my; }); }
    svg.classList.add('on');
    var t = e.target;
    if (t && t.closest) {
      if (t.closest(TEXT)) { svg.classList.remove('on'); return; }
      bigT = t.closest('[data-cursor="small"]') ? -0.34 : t.closest(CLICK) ? 1 : 0;
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
  addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') press = 1; });
  document.addEventListener('mouseleave', function () { svg.classList.remove('on'); });
  document.addEventListener('mouseenter', function () { svg.classList.add('on'); });
  addEventListener('blur', function () { svg.classList.remove('on'); });

  function tick() {
    raf = 0;
    var calm = still(), moving = false;
    big += (bigT - big) * 0.18;
    press *= 0.86;
    drops.forEach(function (d, i) {
      var tx = i ? drops[i - 1].x : mx, ty = i ? drops[i - 1].y : my;
      var k = calm ? 1 : (i ? 0.42 : 0.5);
      d.x += (tx - d.x) * k; d.y += (ty - d.y) * k;
      if (Math.abs(tx - d.x) > 0.1 || Math.abs(ty - d.y) > 0.1) moving = true;
      var r = d.base;
      if (i === 0) r += big * 18 + press * 8;          // swells over links, splashes on click
      else r *= 1 - Math.abs(big) * 0.5;
      if (calm && i) r = 0;
      d.el.setAttribute('cx', d.x.toFixed(1)); d.el.setAttribute('cy', d.y.toFixed(1)); d.el.setAttribute('r', Math.max(0, r).toFixed(2));
    });
    if (moving || Math.abs(bigT - big) > 0.01 || press > 0.01) raf = requestAnimationFrame(tick);
  }
})();

