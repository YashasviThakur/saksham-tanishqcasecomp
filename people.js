// Aarav and Riya. A pose is a row of numbers, so any two poses can be blended; knees and elbows are worked out from where hands and feet are.
(function () {
  const { TAU, clamp, lerp, part, smooth, sample, line, disc, arc, curve, limb } = Art;
  const HX = 0, HY = 1, SX = 2, SY = 3, TILT = 4, FHX = 5, FHY = 6, BHX = 7, BHY = 8, FFX = 9, FFY = 10, BFX = 11, BFY = 12, HAT = 13, MOOD = 14;
  // hip, shoulder, head tilt, front hand, back hand, front foot, back foot, helmet (0 in hand, 1 on), mood (-1 to 1)
  const stand = (x, mood = 0, hat = 0) => [x, 34, x + .4, 51, 0, x + 4.6, 33.6, x - 4.4, 33.6, x + 2.6, 0, x - 3, 0, hat, mood];
  const but = (pose, over) => { const p = pose.slice(); for (const k in over) p[k] = over[k]; return p; };
  const LOOKS = {
    aarav: { skin: '#B9794D', shade: '#99603A', hair: '#1D120C', top: '#FFF1D6', fold: '#DDC59B', legs: '#2B4585', far: '#1C2F5E', shoe: '#2A140B', cloth: '#D22F1B', band: '#8E1A10' },
    riya: { skin: '#C08457', shade: '#A06B42', hair: '#24130C', top: '#8E1B52', fold: '#6E123E', legs: '#FFF1D6', far: '#DDC59B', shoe: '#4A1D10', cloth: '#FFC93C', band: '#8E1B52', long: true },
  };
  const HOME = -8, SIDE = 19, GRIP = [45.4, 40.8], PEG = [40.8, 13.6];

  // the bend between two bones, and the end pulled in if it is out of reach
  function joint(a, b, l1, l2, side) {
    let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01;
    const reach = clamp(d, Math.abs(l1 - l2) + .3, l1 + l2 - .15); dx /= d; dy /= d;
    const m = (l1 * l1 - l2 * l2 + reach * reach) / (2 * reach), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * side;
    return [[a[0] + dx * m - dy * h, a[1] + dy * m + dx * h], [a[0] + dx * reach, a[1] + dy * reach]];
  }

  // walking: each foot stays planted while the other swings past it
  function walk(x0, x1, k, steps, mood, hat) {
    const p = stand(lerp(x0, x1, k), mood, hat), s = (x1 - x0) / steps, now = Math.min(steps - 1, Math.floor(k * steps)), q = k * steps - now;
    const spot = (foot, j) => j < 0 ? x0 + [2.6, -3][foot] : j >= steps - 2 ? x1 + [2.6, -3][foot] : x0 + s * (j + 1.5);
    for (const foot of [0, 1]) {
      const moving = now % 2 === foot, before = moving ? now - 2 : now - 1;
      p[foot ? BFX : FFX] = moving ? lerp(spot(foot, before), spot(foot, now), smooth(q)) : spot(foot, before);
      p[foot ? BFY : FFY] = moving ? Math.sin(q * Math.PI) * 4.6 : 0;
    }
    const swing = (p[FFX] - p[BFX]) * .55, bob = Math.sin(q * Math.PI);
    p[HY] = 32.6 + bob * 1.1; p[SY] = 49.7 + bob * 1.1; p[SX] += Math.sign(x1 - x0) * 1.3;
    p[FHX] = p[HX] + 2 - swing; p[FHY] = 34 + Math.abs(swing) * .25; p[BHX] = p[HX] - 1 + swing; p[BHY] = 34 + Math.abs(swing) * .25;
    return p;
  }

  const CHEER = [
    [0, stand(HOME, 1)],
    [.16, but(stand(HOME, 1), { [HY]: 28.5, [SY]: 45, [SX]: HOME + 2.5, [FHX]: HOME - 3, [FHY]: 33, [BHX]: HOME - 9, [BHY]: 34 })],
    [.38, but(stand(HOME, 1), { [HY]: 41, [SY]: 58.5, [FHX]: HOME + 9, [FHY]: 75, [BHX]: HOME - 8, [BHY]: 74, [FFY]: 6.5, [BFY]: 8, [BFX]: HOME - 6, [TILT]: 10 })],
    [.62, but(stand(HOME, 1), { [HY]: 30, [SY]: 47, [FHX]: HOME + 9, [FHY]: 62, [BHX]: HOME - 8, [BHY]: 61 })],
    [.9, stand(HOME, 1)],
  ];
  const SEAT = [23.5, 33.4, 31, 49.6, 0, ...GRIP, ...GRIP, ...PEG, ...PEG, 1, 1];
  const MOUNT = [
    [0, stand(SIDE, 1, 1)],
    [.2, but(SEAT, { [HX]: 20.5, [HY]: 34.5, [SX]: 29.4, [SY]: 50.5, [BHX]: 16, [BHY]: 36, [FFX]: 22, [FFY]: 0, [BFX]: 9, [BFY]: 5 })],
    [.38, but(SEAT, { [HX]: 20.5, [HY]: 36, [SX]: 30, [SY]: 50, [BHX]: 14, [BHY]: 42, [FFX]: 22.5, [FFY]: 1, [BFX]: -5, [BFY]: 27 })],
    [.55, but(SEAT, { [HX]: 20.5, [HY]: 38, [SX]: 30.5, [SY]: 51, [BHX]: 24, [BHY]: 40, [FFX]: 22.5, [FFY]: 3, [BFX]: 0, [BFY]: 42 })],
    [.72, but(SEAT, { [HX]: 21.5, [HY]: 38, [SX]: 30.5, [SY]: 51.5, [BHX]: 36, [BHY]: 41, [FFX]: 23, [FFY]: 3, [BFX]: 16, [BFY]: 41 })],
    [.9, but(SEAT, { [HY]: 34.8, [FFX]: 24, [FFY]: 1, [BFX]: 36, [BFY]: 25 })],
    [1.05, but(SEAT, { [HY]: 32.4, [SY]: 48.6, [FFX]: 25, [FFY]: 0 })],
    [1.24, but(SEAT, { [HY]: 35, [SY]: 51.5, [FFX]: 36, [FFY]: 19 })],
    [1.38, but(SEAT, { [HY]: 32.2, [SY]: 48, [FFX]: 38, [FFY]: 5, [TILT]: -6 })],
    [1.6, SEAT],
  ];
  const T = { walk: .9, mount: 1.75, start: 3.13, go: 3.4 };          // seconds after the goal is met
  const OFF = { slow: .45, down: 1.1, end: 1.75 };                     // seconds after it is not met any more

  const kick = (up) => but(SEAT, { [HAT]: 0, [HX]: up ? 21 : 23, [HY]: up ? 35 : 31.6, [SX]: 29.6, [SY]: up ? 50.5 : 47.5, [BHX]: 15, [BHY]: up ? 38 : 34, [FFX]: up ? 36 : 38, [FFY]: up ? 19 : 5, [BFX]: 19.5, [BFY]: 0, [MOOD]: up ? .3 : 0 });
  const FAIL = [[0, stand(SIDE, .5)], [.24, kick(true)], [.38, kick(false)], [.66, kick(true)], [.8, kick(false)], [1.12, stand(SIDE, -1)]];
  const F = { walk: .15, kick: .95, back: 2.1, end: 2.9, bang: [1.33, 1.75] };
  const SCRATCH = [[0, stand(HOME, -1)], [.35, but(stand(HOME, -1), { [FHX]: HOME + 2.5, [FHY]: 61, [TILT]: -9 })], [1.35, but(stand(HOME, -1), { [FHX]: HOME + 2.5, [FHY]: 61, [TILT]: -9 })], [1.75, stand(HOME, -1)]];
  const WAVE = [[0, SEAT], [.3, but(SEAT, { [FHX]: 40, [FHY]: 65 })], [1.3, but(SEAT, { [FHX]: 40, [FHY]: 65 })], [1.65, SEAT]];
  const TOSS = [[0, stand(HOME, .4)], [.24, but(stand(HOME, .4), { [FHX]: HOME - 7, [FHY]: 38, [HY]: 32.4, [SY]: 49.2, [SX]: HOME - 1.4 })], [.44, but(stand(HOME, .4), { [FHX]: HOME + 14, [FHY]: 61, [HY]: 35, [SY]: 52, [SX]: HOME + 1.8, [TILT]: 5 })], [.66, but(stand(HOME, .4), { [FHX]: HOME + 12, [FHY]: 46 })], [1, stand(HOME, .4)]];

  // what the person is doing: mode, seconds since it began, a clock for small idle movement
  function act(mode, t, clock, o = {}) {
    const sway = Math.sin(clock * 1.7), idle = (p, k = 1) => { p[SY] += Math.sin(clock * 2.1) * .35 * k; p[HX] += sway * .4 * k; p[SX] += sway * .6 * k; p[TILT] += Math.sin(clock * .9) * 3 * k; p[FHX] += sway * .5 * k; return p; };
    if (mode === 'enter') return t < .95 ? walk(-46, HOME, clamp(t / .95), 5, .3, 0) : idle(stand(HOME, .3), part(t, .95, 1.3));
    if (mode === 'toss') return sample(TOSS, o.beat);
    if (mode === 'off') {                                             // slow down, swing the leg back over, walk away taking the helmet off
      if (t < OFF.slow) return mix(SEAT, sample(MOUNT, .9), smooth(part(t, .22, OFF.slow)));
      if (t < OFF.down) return sample(MOUNT, .9 * (1 - part(t, OFF.slow, OFF.down)));
      const q = part(t, OFF.down, OFF.end), up = Math.sin(q * Math.PI), p = walk(SIDE, HOME, q, 3, 0, 0);
      p[BHX] = lerp(p[BHX], p[SX] - .6, up); p[BHY] = lerp(p[BHY], 63, up); p[HAT] = q < .5 ? 1 : 0; return p;
    }
    if (mode === 'sad') { const c = t % 6; return c > 3 && c < 4.75 ? jitter(sample(SCRATCH, c - 3), clock, part(c, 3.3, 3.4) * (1 - part(c, 4.3, 4.4))) : idle(stand(HOME, -1)); }
    if (mode === 'fail') {
      if (t < F.kick) return walk(HOME, SIDE, part(t, F.walk, F.kick), 4, .5, 0);
      if (t < F.back) return sample(FAIL, t - F.kick);
      if (t < F.end) return walk(SIDE, HOME, part(t, F.back, F.end), 4, -1, 0);
      return act('sad', t - F.end + 2.6, clock);
    }
    if (mode === 'cheer') { const c = t % 2.7; return c < .9 ? sample(CHEER, c) : idle(stand(HOME, 1), part(c, .9, 1.2) * (1 - part(c, 2.4, 2.7))); }
    if (mode === 'ride') {
      if (t < T.walk) return sample(CHEER, t);
      if (t < T.mount) {
        const k = part(t, T.walk, T.mount), p = walk(HOME, SIDE, k, 4, 1, 0), up = smooth(part(k, .1, .5)) * (1 - smooth(part(k, .6, .9)));
        p[BHX] = lerp(p[BHX], p[SX] - .6, up); p[BHY] = lerp(p[BHY], 63, up); p[HAT] = k > .5 ? 1 : 0; return p;
      }
      const p = sample(MOUNT, t - T.mount), s = o.speed || 0, c = (t - T.go) % 9;
      if (t > T.go + 4 && c > 4 && c < 5.65) { const w = sample(WAVE, c - 4); p[FHX] = w[FHX] + Math.sin(clock * 12) * 2.2 * part(w[FHY], 58, 65); p[FHY] = w[FHY]; }
      p[SX] += s * 1.6; p[SY] -= s * .7; p[HX] -= s * .5; p[TILT] -= s * 4;
      return p;
    }
    return idle(stand(HOME, o.mood ?? .3));
  }
  const jitter = (p, clock, k) => { p[FHX] += Math.sin(clock * 24) * 1.1 * k; return p; };
  const mix = (a, b, k) => a.map((v, i) => i === HAT ? b[i] : lerp(v, b[i], k));

  function leg(g, p, near, L) {
    const hip = [p[HX] + (near ? .4 : -.4), p[HY]], foot = near ? [p[FFX], p[FFY] + 2.1] : [p[BFX], p[BFY] + 2.1], [knee, ankle] = joint(hip, foot, 15.6, 16.4, 1), c = near ? L.legs : L.far;
    const air = clamp((near ? p[FFY] : p[BFY]) / 9), toe = [ankle[0] + 4.8 * (1 - air * .25), ankle[1] - .5 - air * 1.8];
    limb(g, [ankle[0] - .6, ankle[1] - .3], toe, 1.9, 1.35, L.shoe);
    limb(g, knee, ankle, 2.7, 1.8, c); limb(g, hip, knee, 3.7, 2.7, c);
  }
  function arm(g, p, near, L) {
    const s = [p[SX] + (near ? .2 : -.2), p[SY] - 1.6], [elbow, hand] = joint(s, near ? [p[FHX], p[FHY]] : [p[BHX], p[BHY]], 9.7, 9.5, -1), c = near ? L.top : L.fold;
    limb(g, elbow, hand, 1.5, 1.2, near ? L.skin : L.shade); limb(g, elbow, [lerp(elbow[0], hand[0], .3), lerp(elbow[1], hand[1], .3)], 1.95, 1.8, c);
    limb(g, s, elbow, 2.5, 1.95, c); if (near) arc(g, elbow[0], elbow[1], .1, 0, 1, .1, c);
    disc(g, hand[0], hand[1], 1.65, near ? L.skin : L.shade);
    return hand;
  }
  function helmet(g, x, y, turn) {
    g.save(); g.translate(x, y); g.rotate(turn);
    curve(g, 'M-6.1 -3.6 C-7.4 6.4 6.6 8.6 6.4 -.2 L6 -4.6 L2.6 -4.9 L1.8 -.9 L-1.4 -1.2 L-2.6 -5.2 Z', '#FFF6E0');
    curve(g, 'M-6.2 1 C-4 7.2 4.6 6.8 6.3 1.4', '#D22F1B', 1.3);
    curve(g, 'M1.6 -1 L6.5 .6 L6.2 -3.6 L2.5 -4 Z', '#23405A'); curve(g, 'M3 -.9 L5.8 0', 'rgba(255,255,255,.65)', .5);
    g.restore();
  }
  function head(g, p, L, clock) {
    const n = [p[SX], p[SY]], x = n[0] + 1.1 - Math.sin(p[TILT] / 57.3) * 5, y = n[1] + 7.4, mood = p[MOOD], shut = clock % 3.7 < .12;
    limb(g, [n[0], n[1] - .5], [x - .4, y - 3], 2, 1.8, L.shade);
    g.save(); g.translate(x, y); g.rotate(p[TILT] / 57.3);
    if (L.long && p[HAT] < .5) { const s = Math.sin(clock * 1.9) * 1.2 - (p[HX] - n[0]) * .3; curve(g, `M-2 4 C-8 4 -7 -4 ${-7 + s} -15 C${-3 + s} -14 -2 -8 -1 -3Z`, L.hair); }
    disc(g, 0, 0, 5, L.skin); curve(g, 'M4.4 1.2 L6 -.9 L4.6 -1.3 Z', L.skin);
    disc(g, 2.7, .7, shut ? .01 : .72, '#1A0D08'); if (shut) line(g, [[2, .6], [3.4, .6]], .4, '#1A0D08');
    const low = clamp(-mood);                              // a worried eye: the lid droops at the outer corner, the brow with it
    if (low > .2) curve(g, `M1.7 ${1.2 - low * .6} L1.7 1.9 L3.9 1.9 L3.7 1.35 Z`, L.skin);
    line(g, [[1.5, 2.35 + Math.max(0, mood) * .3 - low * .75], [2.6, 2.4 + low * .02], [3.7, 2.4 + low * .2]], .42, L.hair);
    if (mood > .6) curve(g, 'M1.4 -1.7 Q3.6 -1.6 4.3 -1.1 Q3.8 -4 1.4 -1.7 Z', '#FFF6E8'); else curve(g, `M1.6 -2.5 Q3 ${-2.5 - mood * (mood < 0 ? .75 : 1.4)} 4.2 ${-2.3 + mood * .3}`, '#5A2413', .5);
    if (p[HAT] < .5) {
      curve(g, L.long ? 'M4.6 2.9 C3 7 -4.6 7 -5.5 .6 C-5.6 -2.4 -4.5 -4 -3 -4.2 C-3.2 -1 -1.5 1.6 1 2.8 C2.2 3.3 3.6 3.2 4.6 2.9 Z' : 'M4.9 2.5 C5.6 6 1.4 7.4 -1.6 6 C-5.4 5.4 -6 1.6 -5 -1.8 L-3.4 -2 L-2.8 1.2 C-1 1.6 1.2 2.6 2 3.7 C3 3.5 4 3.2 4.9 2.5 Z', L.hair);
      disc(g, -1.9, -.7, 1.15, L.shade);
    }
    g.restore();
    if (p[HAT] >= .5) helmet(g, x, y + .3, p[TILT] / 57.3);
  }
  // a cotton gamcha round the neck: hangs when still, streams back in the wind
  function scarf(g, p, L, clock, wind) {
    let x = p[SX] - 1, y = p[SY] + 1.2; const pts = [[x, y]], dir = lerp(262, 184, smooth(wind));
    for (let i = 1; i < 11; i++) { const a = (dir + Math.sin(clock * (2.2 + wind * 13) - i * .85) * (5 + wind * 26) * (i / 8)) * Math.PI / 180; x += Math.cos(a) * 1.75; y += Math.sin(a) * 1.75; pts.push([x, y]); }
    line(g, pts, 3.1, L.cloth); line(g, pts.slice(-2), 3.1, L.band); line(g, pts.slice(-4, -3).concat(pts.slice(-3, -2)), 3.1, L.band);
  }

  const far = (g, p, who) => { const L = LOOKS[who]; leg(g, p, false, L); arm(g, p, false, L); };
  function near(g, p, who, clock, wind) {
    const L = LOOKS[who], lean = Math.atan2(p[SX] - p[HX], p[SY] - p[HY]);
    if (!L.long) scarf(g, p, L, clock, wind);
    if (L.long) { g.save(); g.translate(p[HX], p[HY]); g.rotate(-lean); curve(g, 'M-4.2 3 L4 3 L5.2 -9 L-5.4 -9 Z', L.top); g.restore(); }      // long kurta
    leg(g, p, true, L);
    limb(g, [p[HX], p[HY] + .6], [p[SX], p[SY] - 2.4], L.long ? 4.1 : 4.3, L.long ? 4.3 : 5, L.top);
    line(g, [[p[HX] - 3, p[HY] + 3], [p[SX] - 3.6, p[SY] - 4]], .7, L.fold);
    if (!L.long) limb(g, [p[SX] - 2, p[SY] + 1.3], [p[SX] + 2.4, p[SY] + .9], 1.8, 1.5, L.cloth);
    head(g, p, L, clock);
    const hand = arm(g, p, true, L);
    return hand;
  }
  const carry = (g, p) => { if (p[HAT] < .5) helmet(g, p[BHX] - .8, p[BHY] - 4.5, -.15); };

  window.People = { act, walk, mix, far, near, carry, T, F, OFF, HAND: [FHX, FHY], HAT, SEAT, HOME, stand };
})();
