// Small drawing and timing tools shared by every picture. Units: y points up inside pictures.
(function () {
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const part = (t, a, b) => clamp((t - a) / (b - a));                 // where t sits between a and b, 0 to 1
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const out = t => 1 - Math.pow(1 - clamp(t), 3);
  const back = t => { t = clamp(t) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };   // runs a little past the end, then settles

  // a weight on a spring: { x, v }. Small fixed steps, so it behaves the same at any frame rate.
  function spring(s, to, stiff, damp, dt) {
    for (let left = Math.min(dt, .1); left > 0; left -= .006) {
      const h = Math.min(left, .006);
      s.v += ((to - s.x) * stiff - s.v * damp) * h; s.x += s.v * h;
    }
    return s.x;
  }

  // a smooth path through poses: keys = [[time, [numbers]], ...]
  function sample(keys, t) {
    if (t <= keys[0][0]) return keys[0][1].slice();
    const last = keys.length - 1;
    if (t >= keys[last][0]) return keys[last][1].slice();
    let i = 0; while (keys[i + 1][0] < t) i++;
    const [t0, a] = keys[i], [t1, b] = keys[i + 1], d = t1 - t0, s = (t - t0) / d;
    const slope = (k, j) => k === 0 || k === last ? 0 : (keys[k + 1][1][j] - keys[k - 1][1][j]) / (keys[k + 1][0] - keys[k - 1][0]);
    const h1 = 2 * s ** 3 - 3 * s ** 2 + 1, h2 = s ** 3 - 2 * s ** 2 + s, h3 = 3 * s ** 2 - 2 * s ** 3, h4 = s ** 3 - s ** 2;
    return a.map((v, j) => h1 * v + h2 * d * slope(i, j) + h3 * b[j] + h4 * d * slope(i + 1, j));
  }

  const path = (g, pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
  const line = (g, pts, width, color) => { path(g, pts); g.lineWidth = width; g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
  const fill = (g, pts, color) => { path(g, pts); g.closePath(); g.fillStyle = color; g.fill(); };
  const disc = (g, x, y, r, color) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fillStyle = color; g.fill(); };
  const oval = (g, x, y, rx, ry, color, turn = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), turn, 0, TAU); g.fillStyle = color; g.fill(); };
  const arc = (g, x, y, r, a1, a2, width, color) => { g.beginPath(); g.arc(x, y, r, a1 * Math.PI / 180, a2 * Math.PI / 180); g.lineWidth = width; g.strokeStyle = color; g.lineCap = 'round'; g.stroke(); };
  const curve = (g, d, color, width) => { const p = new Path2D(d); if (width) { g.lineWidth = width; g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(p); } else { g.fillStyle = color; g.fill(p); } };
  // a limb: thick at one end, thin at the other
  function limb(g, a, b, ra, rb, color) {
    const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
    g.beginPath(); g.arc(a[0], a[1], ra, t + Math.PI / 2, t - Math.PI / 2); g.arc(b[0], b[1], rb, t - Math.PI / 2, t + Math.PI / 2); g.closePath();
    g.fillStyle = color; g.fill();
  }
  const words = (g, text, x, y, size, color, align = 'center', face = "'Yatra One'") => { g.save(); g.translate(x, y); g.scale(1, -1); g.font = `${size}px ${face}, serif`; g.textAlign = align; g.fillStyle = color; g.fillText(text, 0, 0); g.restore(); };

  window.Art = { TAU, clamp, lerp, part, smooth, out, back, spring, sample, path, line, fill, disc, oval, arc, curve, limb, words };
})();
