// The motorcycle, drawn part by part. Units: x right, y UP, wheels touching y = 0.
(function () {
  const { TAU, clamp, lerp, back, line, fill, disc, arc } = Art;
  const R = 11.6, RW = [12, 11.6], FW = [61.5, 11.6];
  const COLORS = {
    tyre: '#141210', rim: '#E9E2D4', spoke: '#CFC8BA', paint: '#17181C', gold: '#E9B44C', chrome: '#F1ECE2',
    chromeDark: '#8F8A80', engine: '#55514D', frame: '#24232A', seat: '#5A2E18', lamp: '#FFF0BC', tail: '#E2334B',
  };
  const WET = Object.fromEntries(Object.keys(COLORS).map(k => [k, '#FFD257']));      // fresh paint, for a moment
  const FRONT = 96 / 1323;                                                          // the front wheel's share of the bike

  function wheel(g, x, y, spin, speed, C) {
    arc(g, x, y, R - 1.5, 0, 360, 3, C.tyre);
    arc(g, x, y, R - 1.3, 105, 165, .35, 'rgba(255,255,255,.3)');     // light on the rubber stays put
    arc(g, x, y, R - 3.3, 0, 360, .9, C.rim);
    const keep = g.globalAlpha;
    g.globalAlpha = keep * (1 - speed * .6);                          // spokes thin out as they blur
    for (let i = 0; i < 16; i++) {
      const a = spin + i * TAU / 16;
      line(g, [[x + Math.cos(a) * 2, y + Math.sin(a) * 2], [x + Math.cos(a + .12) * (R - 3.6), y + Math.sin(a + .12) * (R - 3.6)]], .28, C.spoke);
    }
    if (speed > .25) { g.globalAlpha = keep * speed * .5; for (const [r, a] of [[4.6, 0], [6.2, 2.1], [7.4, 4.2]]) arc(g, x, y, r, (spin * .3 + a) * 57.3, (spin * .3 + a) * 57.3 + 150, .8, C.spoke); }
    g.globalAlpha = keep;
    disc(g, x, y, 3.5, C.chromeDark); disc(g, x, y, 1.9, C.chrome); disc(g, x, y, .7, C.tyre);
  }

  function body(g, C) {
    // rear mudguard, tail lamp, swingarm and chain
    arc(g, RW[0], RW[1], R + 2.1, 52, 162, 2.1, C.paint);
    arc(g, RW[0], RW[1], R + 2.9, 62, 150, .35, C.gold);
    disc(g, 6.4, 30.6, 1.6, C.tail);
    line(g, [[RW[0], RW[1]], [33, 13]], 2.3, C.frame);
    line(g, [[RW[0], RW[1] + 2.4], [33, 15.6]], .55, C.chromeDark); line(g, [[RW[0], RW[1] - 2.4], [33, 9]], .55, C.chromeDark);
    // frame
    line(g, [[50.6, 31], [48.6, 9.5], [34, 8]], 1.8, C.frame);
    line(g, [[23, 27], [34, 27], [50.6, 31]], 1.6, C.frame);
    line(g, [[33, 26], [32, 12]], 1.8, C.frame);
    // rear shock: rod and spring
    line(g, [[23, 26], [14.6, 13.4]], .9, C.chromeDark);
    line(g, Array.from({ length: 9 }, (_, i) => [22.4 - i * .86 + (i % 2 ? 1.1 : -1.1), 25 - i * 1.3]), .65, C.chrome);
    // engine: barrel with fins, then the crankcase
    fill(g, [[36.6, 15], [47.4, 14.6], [48.6, 24.8], [39, 25.8]], C.engine);
    for (let i = 0; i < 5; i++) line(g, [[36.6 + i * .4, 16.4 + i * 2.1], [48 + i * .15, 16 + i * 2.1]], .7, C.chrome);
    fill(g, [[31, 7.4], [46.2, 7.4], [47.8, 11], [46, 16], [36, 18], [31.4, 13.6]], C.engine);
    disc(g, 35, 12.4, 5.5, C.chromeDark); disc(g, 35, 12.4, 3.4, C.chrome); disc(g, 35, 12.4, 1.2, C.engine);
    for (const [x, y] of [[44.6, 9.4], [44.4, 14.2], [39.8, 15.8]]) disc(g, x, y, .55, C.chrome);
    line(g, [[38, 8], [42.5, 8]], 1.3, C.tyre);
    // exhaust
    line(g, [[47.8, 19.5], [51.4, 11], [45.8, 5.2], [28, 5.2]], 1.9, C.chrome);
    fill(g, [[29, 3.4], [29, 7], [5.4, 11.6], [4.2, 7.2]], C.chrome);
    line(g, [[27, 4.4], [6, 8.2]], .55, C.chromeDark); line(g, [[27, 6.1], [7, 10.3]], .35, '#fff');
    line(g, [[24, 4], [24, 7.6]], .7, C.chromeDark);
    // side panel
    g.beginPath(); g.moveTo(21, 27.6); g.lineTo(34.4, 26.6); g.quadraticCurveTo(33.6, 20, 31, 18.8); g.lineTo(25, 18); g.quadraticCurveTo(21.5, 21, 21, 27.6); g.fillStyle = C.paint; g.fill();
    line(g, [[24, 23.6], [31.4, 23]], .55, C.gold);
    // seat
    g.beginPath(); g.moveTo(35, 27.2); g.quadraticCurveTo(28, 26.6, 22, 29.2); g.quadraticCurveTo(14, 33.6, 8.2, 33.6); g.quadraticCurveTo(5.8, 31.4, 8.6, 30.2);
    g.quadraticCurveTo(16, 29, 22, 26); g.quadraticCurveTo(28, 24.6, 35, 26); g.fillStyle = C.seat; g.fill();
    g.beginPath(); g.moveTo(9, 32.8); g.quadraticCurveTo(15, 32.8, 22, 28.8); g.quadraticCurveTo(28, 26.4, 33.6, 26.8); g.lineWidth = .35; g.strokeStyle = 'rgba(255,230,200,.55)'; g.stroke();
    // tank
    g.beginPath(); g.moveTo(33.4, 27.2); g.bezierCurveTo(34.6, 35, 38.5, 37, 43, 36.6); g.bezierCurveTo(49, 36.2, 52.4, 33.4, 51.8, 30.4);
    g.quadraticCurveTo(50.8, 27.6, 47, 26.4); g.lineTo(36, 26); g.closePath(); g.fillStyle = C.paint; g.fill();
    g.beginPath(); g.moveTo(36.8, 33.4); g.quadraticCurveTo(42, 36, 48.4, 33.6); g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.38)'; g.stroke();
    g.beginPath(); g.moveTo(35.4, 29.6); g.quadraticCurveTo(43, 31.6, 50.2, 29.8); g.lineWidth = .8; g.strokeStyle = C.gold; g.stroke();
    disc(g, 41.6, 36.7, 1, C.chrome);
    // front fork and mudguard
    line(g, [[52, 35.8], FW], 1.5, C.chrome); line(g, [[54.2, 35], [63, 12]], 1.5, C.chromeDark);
    line(g, [[51.6, 35.6], [55.6, 34.4]], 2.2, C.frame);
    arc(g, FW[0], FW[1], R + 1.7, 56, 142, 1.9, C.paint);
    disc(g, FW[0], FW[1], 1.4, C.chrome);
    // headlamp, handlebar, mirror
    disc(g, 57.4, 33.4, 4, C.paint);
    g.beginPath(); g.arc(58.2, 33.4, 3.4, -Math.PI * .45, Math.PI * .45); g.closePath(); g.fillStyle = C.lamp; g.fill();
    arc(g, 57.4, 33.4, 4, -70, 70, .6, C.chrome);
    disc(g, 54.6, 29.4, 1.1, '#F59B23');
    line(g, [[52.6, 35.4], [50.2, 39.8], [44.8, 40.4]], 1.2, C.chromeDark);
    line(g, [[44.2, 40.45], [47.2, 40.3]], 2.1, C.tyre);
    line(g, [[50, 39.8], [48.4, 43.8]], .6, C.chromeDark); disc(g, 48.1, 44.8, 1.8, C.chrome);
  }

  // the unpaid part, sketched: what the money does not yet cover
  function sketch(g, color) {
    g.save(); g.setLineDash([1.3, 1.2]);
    const w = .5, run = pts => line(g, [...pts, pts[0]], w, color);
    run([[33.4, 27.2], [37, 35.4], [43, 36.6], [50, 34], [51.8, 30.4], [47, 26.4]]);
    run([[35, 27.2], [22, 29.2], [8.2, 33.6], [8.6, 30.2], [22, 26], [35, 26]]);
    run([[31, 7.4], [46.2, 7.4], [47.8, 11], [46, 16], [36, 18], [31.4, 13.6]]);
    run([[29, 3.4], [29, 7], [5.4, 11.6], [4.2, 7.2]]);
    line(g, [[52, 35.8], FW], w, color); line(g, [[52.6, 35.4], [50.2, 39.8], [44.8, 40.4]], w, color);
    arc(g, 57.4, 33.4, 4, 0, 360, w, color);
    arc(g, FW[0], FW[1], R + 1.7, 56, 142, w, color);
    g.restore();
  }

  // marigolds over the headlamp, the way a new bike leaves the showroom
  function garland(g, k, speed, clock) {
    const drop = back(k), dip = [55 - speed * 5 + Math.sin(clock * (2 + speed * 9)) * (.5 + speed * .8), lerp(44, 23, drop)];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, q = 1 - t, x = q * q * 48.6 + 2 * q * t * dip[0] + t * t * 62, y = q * q * 39.6 + 2 * q * t * (dip[1] - 6) + t * t * 36.4;
      disc(g, x, y + (1 - drop) * 14, 1.55, i % 2 ? '#FF8A15' : '#FFC928'); disc(g, x, y + (1 - drop) * 14, .65, i % 2 ? '#E0640A' : '#F09A12');
    }
  }

  // the edge of the paint is a moving wave, not a ruler line
  function paint(g, from, to, clock, amp) {
    g.beginPath(); g.moveTo(from, -14); g.lineTo(to, -14);
    for (let y = -14; y <= 70; y += 2) g.lineTo(to + Math.sin(y * .32 + clock * 5) * amp + Math.sin(y * .13 - clock * 3.1) * amp * .7, y);
    g.lineTo(from, 70); g.closePath(); g.clip();
  }

  /* o: x (canvas x of unit 38), y (ground), u (px per unit), k (share paid), next (share a fix would pay), blink, spin, speed,
     dy, pitch (the body on its springs), wheelie, slosh, wet, beam, garland (0 to 1), clock, ghost, due, far(), near() */
  function draw(g, o) {
    const cutOf = k => k >= 1 - FRONT ? 100 : lerp(-2, 73, clamp(k / (1 - FRONT))), frontOf = k => clamp((k - 1 + FRONT) / FRONT + .004);
    const cut = cutOf(o.k), front = frontOf(o.k), next = o.next > o.k ? o.next : 0, ready = cut >= 100;
    g.save(); g.translate(o.x, o.y); g.scale(o.u, -o.u); g.translate(-38, 0);
    g.fillStyle = 'rgba(20,8,2,.38)'; g.beginPath(); g.ellipse(37, -.5, 37 - o.wheelie * 50, 1.8, 0, 0, TAU); g.fill();
    g.translate(RW[0], 0); g.rotate(o.wheelie); g.translate(-RW[0], 0);
    const sprung = f => { g.save(); g.translate(36, 14 + o.dy); g.rotate(o.pitch); g.translate(-36, -14); f(); g.restore(); };
    const amp = .5 + o.slosh;

    if (o.far) sprung(o.far);
    if (!ready) sprung(() => { g.save(); g.beginPath(); g.rect(cut, -14, 100, 90); g.clip(); sketch(g, o.ghost); g.restore(); });
    if (next && !ready) { g.save(); g.globalAlpha = o.blink; paint(g, cut, cutOf(next), o.clock, .4); body(g, COLORS); g.restore(); }

    wheel(g, RW[0], RW[1], o.spin, o.speed, COLORS); wheel(g, FW[0], FW[1], o.spin, o.speed, COLORS);      // both tyres are always whole; a dashed ring says the front one is not paid for
    if (front < 1) {
      g.save(); g.setLineDash([1.7, 1.5]); g.lineDashOffset = -o.clock * 1.6;
      g.globalAlpha = frontOf(next) > front ? o.blink : 1; arc(g, FW[0], FW[1], R + 1, 90 + front * 360, 450, .75, o.due); g.restore();
    }
    g.save(); if (!ready) paint(g, -30, cut, o.clock, amp); sprung(() => body(g, COLORS)); g.restore();
    if (!ready && o.wet > .12) { g.save(); paint(g, cut - 2.4 * Math.min(1, o.wet), cut, o.clock, amp); body(g, WET); g.restore(); }

    if (o.beam > 0) sprung(() => {
      const light = g.createLinearGradient(61, 0, 122, 0); light.addColorStop(0, `rgba(255,244,200,${.7 * o.beam})`); light.addColorStop(1, 'rgba(255,244,200,0)');
      g.fillStyle = light; g.beginPath(); g.moveTo(61, 36); g.lineTo(122, 44); g.lineTo(122, 2); g.lineTo(61, 31); g.fill();
      disc(g, 60, 33.4, 2.6 + .4 * Math.sin(o.clock * 30), `rgba(255,250,226,${o.beam})`);
    });
    if (o.garland > 0) sprung(() => garland(g, o.garland, o.speed, o.clock));
    if (o.near) sprung(o.near);
    g.restore();
  }

  window.Bike = { draw, FRONT, FW, cutX: k => lerp(-2, 73, clamp(k / (1 - FRONT))) };
})();
