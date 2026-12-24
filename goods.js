// The other goals. Each is a list of parts [path, colour, line width?]; the same list gives the painted picture and the dashed sketch.
(function () {
  const { TAU, clamp, lerp, part, smooth, out, back, curve, disc, line } = Art;
  const ring = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;
  const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
  const INK = '#17181C', CREAM = '#FFF1D6', GOLD = '#E9B44C', BLUE = '#2B4585', RED = '#A3230F', BROWN = '#5A2E18';
  const GOODS = {
    camera: [
      ['M9 33 C-5 45 -3 6 9 6', BROWN, 1.8], ['M8 5 Q8 2 11 2 L65 2 Q68 2 68 5 L68 33 Q68 36 65 36 L53 36 L49 43 L27 43 L23 36 L11 36 Q8 36 8 33 Z', INK],
      [box(8, 9, 60, 19), BROWN], [box(55, 36, 8, 3), RED], [box(12, 36, 7, 2.4), GOLD], ['M31 37.5 L45 37.5 L44 41.4 L32 41.4 Z', '#FFF0BC'],
      [ring(38, 18.5, 14.6), CREAM], [ring(38, 18.5, 13), INK], [ring(38, 18.5, 9.6), '#28465C'], [ring(38, 18.5, 5.2), '#6FA6BC'], [ring(34.5, 22, 1.9), '#FFFFFF'], [ring(62, 32, 1.5), '#FFF0BC'],
    ],
    house: [
      ['M17 29 L17 44 L24 44 L24 33 Z', BROWN], [box(13, 0, 50, 27), CREAM], ['M13 26.5 L38 43 L63 26.5 Z', '#F2D9A8'], ['M4 25 L38 48 L72 25 L68.5 21 L38 41.5 L7.5 21 Z', RED],
      ['M33 0 L44 0 L44 15 Q38.5 20 33 15 Z', BLUE], [ring(42, 8, .8), GOLD], [box(17, 8, 11, 11), INK], [box(49, 8, 11, 11), INK], [ring(38, 31, 3.4), INK],
      ['M22.5 8 V19 M17 13.5 H28 M54.5 8 V19 M49 13.5 H60', CREAM, .9], [box(30, 0, 17, 1.8), GOLD], ['M64 0 L71 0 L72 6 L63 6 Z', BROWN], ['M67.5 6 C62 9 63 14 67 16 C72 14 73 9 67.5 6 Z', '#2F6B1D'],
    ],
    cap: [
      [box(13, 0, 50, 7), RED], [box(18, 7, 45, 6), BLUE], [box(14, 13, 44, 6), CREAM], ['M17 1.5 V5.5 M22 8.5 V11.5 M18 14.5 V17.5', GOLD, 1.2],
      ['M22 22 L22 34 L54 34 L54 22 Q38 16 22 22 Z', INK], ['M7 37 L38 48 L69 37 L38 27 Z', '#2A2B34'], ['M38 37.5 L60 34 L60.5 25', GOLD, 1.2], ['M58.5 25 L62.5 25 L63.4 17 L57.6 17 Z', GOLD], [ring(38, 37.5, 1.4), GOLD],
    ],
    trip: [
      ['M29 35 V44 H47 V35', INK, 2.2], ['M9 5 Q9 2 12 2 L64 2 Q67 2 67 5 L67 33 Q67 36 64 36 L12 36 Q9 36 9 33 Z', BLUE], [box(18, 2, 4.5, 34), GOLD], [box(53.5, 2, 4.5, 34), GOLD],
      [ring(33, 24, 6), CREAM], [ring(33, 24, 4), RED], ['M40 8 L51 8 L45.5 18 Z', '#8FC436'], ['M26 9 L36 9 L36 15 L26 15 Z', CREAM], ['M28 12 H34', RED, 1], [ring(17, 1.5, 2), INK], [ring(59, 1.5, 2), INK],
    ],
  };

  /* o: kind, x (canvas x of unit 38), y (ground), u, k (share paid), next, blink, slosh, wet, t (seconds since it was fully paid, or -1), clock, ghost */
  function draw(g, o) {
    const parts = GOODS[o.kind], X = k => lerp(3, 75, clamp(k)), full = o.k >= .995, t = o.t;
    const beat = t < 0 ? 1 : t % 2.7, jump = t < 0 ? 0 : Math.sin(part(beat, .14, .6) * Math.PI) * 7, squash = t < 0 ? 0 : Math.sin(part(beat, 0, .16) * Math.PI) * .1 + Math.sin(part(beat, .58, .82) * Math.PI) * .07;
    const paint = to => { g.beginPath(); g.moveTo(-20, -14); g.lineTo(to, -14); for (let y = -14; y <= 70; y += 2) g.lineTo(to + Math.sin(y * .32 + o.clock * 5) * (.5 + o.slosh) + Math.sin(y * .13 - o.clock * 3.1) * .4, y); g.lineTo(-20, 70); g.closePath(); g.clip(); };
    const picture = color => { for (const [d, c, w] of parts) curve(g, d, color || c, w); };
    g.save(); g.translate(o.x, o.y); g.scale(o.u, -o.u); g.translate(-38, 0);
    g.fillStyle = 'rgba(20,8,2,.36)'; g.beginPath(); g.ellipse(38, -.6, 34 - jump * 1.5, 1.8, 0, 0, TAU); g.fill();
    if (t >= 0 && o.kind === 'camera' && beat > .5) { const q = out((beat - .5) / .7); g.save(); g.globalAlpha = 1 - part(beat, 2.2, 2.6); g.translate(66 + q * 11, 18 + q * 9); g.rotate(-.25 + q * .4); curve(g, box(-7, -8, 14, 16), '#FFF6E8'); curve(g, box(-5.5, -4.5, 11, 11), '#5DA9C9'); disc(g, 2, 3, 1.8, '#FFD257'); curve(g, 'M-5.5 -4.5 L-1 1 L2 -2 L5.5 -4.5 Z', '#3B7915'); g.restore(); }
    g.translate(38, jump); g.scale(1 + squash * .7, 1 - squash); g.translate(-38, 0);
    if (!full) {
      g.save(); g.setLineDash([1.5, 1.3]); g.beginPath(); g.rect(X(o.k), -14, 90, 90); g.clip(); for (const [d] of parts) curve(g, d, o.ghost, .55); g.restore();
      if (o.next > o.k) { g.save(); g.globalAlpha = o.blink; paint(X(o.next)); g.beginPath(); g.rect(X(o.k), -14, 90, 90); g.clip(); picture(); g.restore(); }
    }
    g.save(); if (!full) paint(X(o.k)); picture(); g.restore();
    if (!full && o.wet > .12) { g.save(); paint(X(o.k)); g.beginPath(); g.rect(X(o.k) - 2.4 * Math.min(1, o.wet), -14, 6, 90); g.clip(); picture('#FFD257'); g.restore(); }
    if (t >= 0) {
      if (o.kind === 'house') { const on = clamp((t - .2) * 3); g.globalAlpha = on; for (const x of [17, 49]) { curve(g, box(x, 8, 11, 11), '#FFE38A'); curve(g, `M${x + 5.5} 8 V19 M${x} 13.5 H${x + 11}`, CREAM, .9); } disc(g, 38, 31, 3.4, '#FFE38A'); g.globalAlpha = 1;
        for (let i = 0; i < 4; i++) { const q = (o.clock * .35 + i / 4) % 1; disc(g, 20.5 + Math.sin(q * 6 + i) * 2 + q * 7, 45 + q * 15, 1.4 + q * 3, `rgba(255,250,235,${.55 * (1 - q)})`); } }
      if (o.kind === 'camera' && beat > .28 && beat < .62) { const q = part(beat, .28, .62), f = g.createRadialGradient(38, 39, 1, 38, 39, 46); f.addColorStop(0, `rgba(255,255,255,${1 - q})`); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(-12, -8, 100, 96); }
      if (o.kind === 'trip') { const q = (o.clock * .22) % 1, x = lerp(-60, 140, q), y = 56 + Math.sin(q * 7) * 4; g.save(); g.setLineDash([2, 2.5]); curve(g, `M${x - 34} ${y - 3} Q${x - 18} ${y - 3} ${x - 7} ${y}`, '#FFFFFF', .7); g.setLineDash([]); g.translate(x, y); g.rotate(.12 + Math.cos(q * 7) * .12); curve(g, 'M-7 0 L6 .6 Q9 1.6 6 2.4 L1 2.6 L-3 7 L-5 7 L-2.5 2.6 L-6 2.4 L-7.5 4.5 L-9 4.5 L-8 1 Z', '#FFFFFF'); g.restore(); }
    }
    g.restore();
  }
  window.Goods = { draw, X: k => lerp(3, 75, clamp(k)) };
})();
