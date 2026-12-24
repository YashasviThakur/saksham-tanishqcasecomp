// The street behind everything, in two moods: orange while the goal is out of reach, green once it is covered.
(function () {
  const { TAU, lerp, clamp, smooth, line, disc, fill } = Art;
  const HIGH = 300;                                          // height of the town drawings, in px
  const MOODS = {
    orange: {
      sky: ['#983005', '#BD450B', '#EC7A1C', '#FFC866'], sun: ['#FFF3C4', '#FFC04A'], glow: '255,206,110', cloud: '255,228,178',
      far: '#DE6D1D', near: '#AE430C', palace: '#8D3407', trim: '#C8590F', win: '#FFE09A', tree: '#692507', tree2: '#7E2F09', bird: '#5E1F06',
      road: '#37190F', dash: '#FFE2AE', kerb: ['#FFD27A', '#2A110A'], field: ['#82310A', '#471704'], row: '#93400F', kite: ['#FFF3DC', '#7A1F05', '#FFD04A'], leaf: '#FFD27A',
    },
    green: {
      sky: ['#29600F', '#3B7915', '#8FC436', '#F1F7A8'], sun: ['#FFFDE6', '#FFF0A0'], glow: '255,250,190', cloud: '255,255,236',
      far: '#8FC13A', near: '#549620', palace: '#3C7A17', trim: '#6DAE2A', win: '#FFFBD2', tree: '#20560F', tree2: '#2C6B14', bird: '#20500D',
      road: '#28351B', dash: '#F8FFDA', kerb: ['#FFE06A', '#1C2A10'], field: ['#3F8518', '#1C4A0A'], row: '#569C22', kite: ['#FFFDEB', '#D8431B', '#FFC629'], leaf: '#E6F58F',
    },
  };

  let seed = 3;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cache = {};
  const layer = (W, draw) => {
    const d = Math.min(devicePixelRatio || 1, 2), c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = Math.ceil(W * d); c.height = HIGH * d; g.setTransform(d, 0, 0, d, 0, 0); draw(g); return c;
  };
  const dome = (g, x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r * 1.25, y - r * .9, x - r * .35, y - r * 1.05, x, y - r * 1.6); g.bezierCurveTo(x + r * .35, y - r * 1.05, x + r * 1.25, y - r * .9, x + r, y); g.fill(); g.fillRect(x - .8, y - r * 2, 1.6, r * .6); };
  const low = (x, W) => { const d = Math.abs(x / W - .5); return d < .2 ? .42 : d < .3 ? .7 : 1; };      // low in the middle, so the goal stands against open sky

  function town(W, m) {
    seed = 11;
    const far = layer(W, g => {
      for (let x = 0; x < W;) {
        const w = Math.min(30 + rnd() * 48, W - x), h = (70 + rnd() * 105) * low(x + w / 2, W);
        g.fillStyle = m.far; g.fillRect(x, HIGH - h, w, h);
        const kind = rnd();
        if (kind < .22 && w > 30) dome(g, x + w / 2, HIGH - h + 1, w * .24, m.far);
        else if (kind < .5) { g.fillRect(x + w * .2, HIGH - h - 9, w * .28, 10); }          // stair room on the roof
        else if (kind < .7) { g.fillRect(x + w * .7, HIGH - h - 20, 1.5, 20); g.fillRect(x + w * .7 - 6, HIGH - h - 17, 13, 1.5); }
        x += w + (rnd() < .3 ? 6 : 0);
      }
    });
    const near = layer(W, g => {
      for (let x = 0; x < W - 14;) {
        const w = Math.min(44 + rnd() * 56, W - x), h = (34 + rnd() * 60) * low(x + w / 2, W);
        const top = HIGH - h;
        g.fillStyle = m.near; g.fillRect(x, top, w, h); g.fillRect(x - 2, top, w + 4, 4);
        if (rnd() < .5) { const tx = x + w * (.2 + rnd() * .5); g.fillRect(tx, top - 13, 15, 10); g.fillRect(tx + 1, top - 4, 2, 5); g.fillRect(tx + 12, top - 4, 2, 5); }   // water tank
        else if (rnd() < .5) {                                                                  // washing line
          g.strokeStyle = m.near; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 5, top); g.lineTo(x + 5, top - 13); g.quadraticCurveTo(x + w / 2, top - 8, x + w - 6, top - 13); g.lineTo(x + w - 6, top); g.stroke();
          for (let k = 0; k < 4; k++) { g.globalAlpha = .55; g.fillStyle = k % 2 ? m.win : m.trim; g.fillRect(x + 11 + k * (w - 24) / 4, top - 10.5, 6, 8); } g.globalAlpha = 1;
        }
        for (let wy = top + 11; wy < HIGH - 14; wy += 16) for (let wx = x + 8; wx < x + w - 11; wx += 14)
          if (rnd() < .42) { g.globalAlpha = rnd() < .45 ? .85 : .2; g.fillStyle = m.win; g.fillRect(wx, wy, 5.5, 8); g.globalAlpha = 1; }
        x += w + (rnd() < .5 ? 0 : 8 + rnd() * 26);
      }
      // a tiered palace front after Indore's Rajwada
      const px = palaceX(W), pw = palaceW(W);
      let y = HIGH;
      for (let i = 0; i < 6; i++) {
        const w = pw * (1 - i * .09), h = i ? 24 : 42, x = px + (pw - w) / 2; y -= h;
        g.fillStyle = m.palace; g.fillRect(x, y, w, h);
        g.fillStyle = m.trim; g.fillRect(x - 4, y, w + 8, 3);
        const n = Math.max(3, Math.floor(w / 19));
        for (let k = 0; k < n; k++) {
          const wx = x + (k + .5) * w / n - 3.5, wy = y + (i ? 10 : 18);
          g.globalAlpha = rnd() < .7 ? .85 : .2; g.fillStyle = m.win;
          g.beginPath(); g.arc(wx + 3.5, wy, 3.5, Math.PI, 0); g.fill(); g.fillRect(wx, wy, 7, i ? 9 : 24); g.globalAlpha = 1;
        }
      }
      const top = px + pw / 2;
      dome(g, top, y + 1, pw * .1, m.palace); dome(g, top - pw * .2, y + 1, pw * .06, m.palace); dome(g, top + pw * .2, y + 1, pw * .06, m.palace);
    });
    return { far, near };
  }
  const palaceX = W => Math.max(14, W * .06), palaceW = W => Math.min(172, W * .3);

  const wrap = (x, n) => ((x % n) + n) % n;

  // o: W, H, ground (top edge of the road), top (highest line the town may reach), textEnd (sky stays dark above this),
  //    clock, ride (px travelled), speed (0..1), sun {x, y, r}, quiet (0..1 fades the town behind a chart)
  function draw(g, mood, o) {
    const m = MOODS[mood], { W, H, ground, clock, ride, speed } = o, key = mood + W, set = cache[key] || (cache[key] = town(W, m));
    const tall = clamp(ground - o.top + 30, 110, HIGH), wind = 1 + speed * 2.2;

    const sky = g.createLinearGradient(0, 0, 0, ground), a = clamp(o.textEnd / ground, .15, .7);
    sky.addColorStop(0, m.sky[0]); sky.addColorStop(a, m.sky[1]); sky.addColorStop(lerp(a, 1, .5), m.sky[2]); sky.addColorStop(1, m.sky[3]);
    g.globalAlpha = 1; g.fillStyle = sky; g.fillRect(0, 0, W, ground + 2);

    // sun: slow rays, a soft glow, then the disc
    const s = o.sun, halo = g.createRadialGradient(s.x, s.y, s.r * .6, s.x, s.y, s.r * 3.2);
    halo.addColorStop(0, `rgba(${m.glow},.6)`); halo.addColorStop(1, `rgba(${m.glow},0)`);
    g.save(); g.beginPath(); g.rect(0, 0, W, ground); g.clip();
    g.fillStyle = halo; g.fillRect(s.x - s.r * 3.2, s.y - s.r * 3.2, s.r * 6.4, s.r * 6.4);
    const rays = g.createRadialGradient(s.x, s.y, s.r, s.x, s.y, s.r * 5.6);
    rays.addColorStop(0, `rgba(${m.glow},.2)`); rays.addColorStop(1, `rgba(${m.glow},0)`); g.fillStyle = rays;
    for (let i = 0; i < 14; i++) { const t = i / 14 * TAU + clock * .035, w = .09 + .03 * Math.sin(clock * .6 + i * 2); g.beginPath(); g.moveTo(s.x, s.y); g.arc(s.x, s.y, s.r * 5.6, t - w, t + w); g.fill(); }
    const face = g.createLinearGradient(0, s.y - s.r, 0, s.y + s.r); face.addColorStop(0, m.sun[0]); face.addColorStop(1, m.sun[1]);
    disc(g, s.x, s.y, s.r, face);

    // long evening clouds
    g.fillStyle = `rgba(${m.cloud},.3)`;
    for (const [x, y, w, v] of [[.12, .1, 190, 6], [.5, .3, 150, 9], [.86, .16, 230, 5], [.3, .44, 120, 11]]) {
      const cx = wrap(x * W + clock * v - ride * .05, W + 320) - 160, cy = o.top + y * (ground - o.top) * .8;
      g.beginPath(); g.ellipse(cx, cy, w / 2, 7, 0, 0, TAU); g.ellipse(cx + w * .16, cy - 7, w * .28, 7, 0, 0, TAU); g.ellipse(cx - w * .2, cy + 6, w * .24, 5, 0, 0, TAU); g.fill();
    }
    g.restore();

    // kites on long strings, birds going home
    for (const [x, y, size, k] of o.quiet < 1 ? [] : W < 700 ? [[.9, .1, 11, 0], [.07, .2, 9, 1]] : [[.8, .12, 15, 0], [.9, .34, 11, 1], [.24, .2, 12, 2]]) {
      const t = clock * (.5 + k * .13) + k * 2, px = wrap(x * W - ride * .03, W), kx = px + Math.sin(t) * 16 * wind * .6, ky = o.top + y * (ground - o.top) + Math.cos(t * 1.4) * 9, turn = .35 + Math.sin(t * 1.3) * .22;
      g.globalAlpha = .5; line(g, [0, .25, .5, .75, 1].map(q => [kx + q * (k % 2 ? 60 : -70), ky + q * (ground - ky) - Math.sin(q * Math.PI) * -24]), .8, m.kite[0]); g.globalAlpha = 1;
      g.save(); g.translate(kx, ky); g.rotate(turn);
      fill(g, [[0, -size], [size * .8, 0], [0, size], [-size * .8, 0]], m.kite[k % 2 ? 2 : 0]); fill(g, [[0, -size], [size * .8, 0], [0, size]], m.kite[1]);
      line(g, Array.from({ length: 9 }, (_, i) => [Math.sin(clock * 5 * Math.min(wind, 1.8) - i * .8) * i * .7, size + i * 4.5]), 1.6, m.kite[k % 2 ? 1 : 2]);
      g.restore();
    }
    const flock = wrap(clock * 34, W + 900) - 200;
    if (flock < W + 120) for (let i = 0; i < 7; i++) {
      const bx = flock - Math.abs(i - 3) * 19 - i * 2, by = o.top + (ground - o.top) * .12 + (i - 3) * 10 + Math.sin(clock * 1.3 + i) * 4, flap = Math.sin(clock * 9 + i * 1.7) * 4;
      g.beginPath(); g.moveTo(bx - 7, by - flap); g.quadraticCurveTo(bx - 3, by - 2.5, bx, by); g.quadraticCurveTo(bx + 3, by - 2.5, bx + 7, by - flap); g.lineWidth = 1.8; g.strokeStyle = m.bird; g.lineCap = 'round'; g.stroke();
    }

    // the town, each row faster than the one behind it
    const loop = (img, rate) => { const off = wrap(ride * rate, W), h = HIGH * Math.min(1, tall / 230); g.drawImage(img, -off, ground - h, W, h); if (off) g.drawImage(img, W - off, ground - h, W, h); return [off, h / HIGH]; };
    g.globalAlpha = o.quiet; loop(set.far, .1);
    const [off, sc] = loop(set.near, .26);
    const fx = wrap(palaceX(W) + palaceW(W) / 2 - off, W), fy = ground - (162 + palaceW(W) * .19) * sc;      // flags on the three domes
    for (const [dx, dy] of [[0, 0], [-.2, .085], [.2, .085]]) {
      const x = fx + dx * palaceW(W), y = fy + dy * palaceW(W) * sc;
      g.beginPath(); g.moveTo(x, y - 9); for (let i = 1; i <= 6; i++) g.lineTo(x + i * 3, y - 9 + i * .5 + Math.sin(clock * 6 * Math.min(wind, 2) - i * .9) * i * .34); g.lineTo(x, y - 2); g.fillStyle = m.kite[1]; g.fill(); line(g, [[x, y - 10], [x, y + 4]], 1.2, m.palace);
    }
    // trees and lamps
    seed = 41;
    const span = Math.max(W + 240, 900), n = Math.round(span / 190);
    for (let i = 0; i < (o.quiet < 1 ? 0 : n); i++) {
      const r = 13 + rnd() * 10, x0 = i * span / n + rnd() * 70, x = wrap(x0 - ride * .7, span) - 100, sway = Math.sin(clock * 1.1 * Math.min(wind, 2) + i * 1.9) * (1.6 + speed * 3) - speed * 5, kind = rnd();
      if (kind < .3 && Math.abs((x0 - 100) / W - .5) > .24) {                          // no lamp post behind the picture at rest
        line(g, [[x, ground], [x, ground - 128], [x + 24, ground - 136]], 3.2, m.tree); g.fillStyle = m.win; g.fillRect(x + 18, ground - 135, 15, 5);
      } else {
        g.beginPath(); g.moveTo(x - 3, ground); g.quadraticCurveTo(x - 1, ground - r, x + sway * .5, ground - r * 1.9); g.lineTo(x + sway * .5 + 3, ground - r * 1.9); g.quadraticCurveTo(x + 3, ground - r, x + 4, ground); g.fillStyle = m.tree; g.fill();
        for (const [ox, oy, q, c] of [[-.8, 1.7, .72, m.tree], [.85, 1.75, .74, m.tree], [0, 2.2, 1, m.tree], [-.35, 2.55, .6, m.tree2], [.45, 2.35, .5, m.tree2]]) disc(g, x + ox * r + sway * (oy - .8), ground - oy * r, q * r, c);
      }
    }
    g.globalAlpha = 1;

    // road, painted kerb, fields
    g.fillStyle = m.road; g.fillRect(0, ground, W, 34);
    g.fillStyle = m.dash; for (let x = -wrap(ride, 84); x < W; x += 84) g.fillRect(x, ground + 20, 40, 3);
    for (let x = -wrap(ride * 1.12, 72), i = 0; x < W; x += 36, i++) { g.fillStyle = m.kerb[i % 2]; g.fillRect(x, ground + 32, 36.5, 6); }
    const field = g.createLinearGradient(0, ground + 38, 0, Math.max(ground + 200, H)); field.addColorStop(0, m.field[0]); field.addColorStop(1, m.field[1]);
    g.fillStyle = field; g.fillRect(0, ground + 38, W, H);
    for (const [low_, high, len, rate, alpha, color] of [[54, 9, 620, 1.2, .5, m.row], [104, 15, 470, 1.6, .55, m.field[0]], [168, 20, 700, 2, .5, m.field[1]]]) {
      g.globalAlpha = alpha; g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W + 14; x += 14) g.lineTo(x, ground + low_ + Math.sin((x + ride * rate) / len * TAU) * high + Math.sin((x + ride * rate) / (len * .41) * TAU) * high * .3);
      g.lineTo(W, H); g.fill();
    }
    g.globalAlpha = 1;
  }

  // the other mood spreads out from a point, like colour through wet cloth
  function spread(g, x, y, r, clock, rim) {
    const edge = extra => { g.beginPath(); for (let i = 0; i <= 72; i++) { const t = i / 72 * TAU, q = (r + extra) * (1 + .05 * Math.sin(t * 5 + clock * 3) + .03 * Math.sin(t * 9 - clock * 4)); g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } g.closePath(); };
    g.fillStyle = rim; g.globalAlpha = .55; edge(16); g.fill(); g.globalAlpha = .4; edge(34); g.fill(); g.globalAlpha = 1;
    edge(0); g.clip();
  }

  window.Scene = { MOODS, draw, spread };
})();
