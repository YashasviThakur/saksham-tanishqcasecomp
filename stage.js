// Everything that moves. Reads the plan from app.js each frame and draws it.
(function () {
  const { TAU, clamp, lerp, part, smooth, out, back, spring, line, disc, oval, words } = Art, { tag, coin, TONE } = Charts, T = People.T;
  const canvas = $('#c'), g = canvas.getContext('2d'), stage = $('#stage'), header = $('header'), why = $('.why');
  const LEFT = -21, WIDE = 109, HIGH = 72;                          // the picture's frame, in bike units
  const still = () => ({ x: 0, v: 0 });
  const M = {                                                       // what is moving right now
    view: '', kind: '', inSavings: 0, moved: null, since: 0, paid: still(), to: 0, holdUntil: 0, wholeAt: null, offAt: null, failAt: null, bangs: 0,
    mode: '', modeAt: 0, pose: null, from: null, beat: -1,
    speed: 0, ride: 0, spin: 0, lead: still(), body: still(), pitch: still(), wheelie: still(), sign: still(), signGone: 0, price: 0, priceTo: 0, bumpAt: 0, sat: false, gone: false,
    coins: [], puffs: [], petals: [], puffAt: 0,
    mood: 'orange', was: null, moodAt: -9e9, wish: false, wishAt: 0, at: [0, 0], sunX: still(), sunY: still(), ground: null, count: 0,
  };
  let W = 0, H = 0, last = 0;
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }

  const throwCoin = (from, to, wait, now, flight = 520, high = 26) => M.coins.push({ from, to, born: now + wait, flight, high, spin: Math.random() * 6 });
  const puff = (x, y, vx, vy, r, color, life = 900) => M.puffs.push({ x, y, vx, vy, r, color, life, age: 0 });

  /* the page ends on the same street: Aarav still waiting beside the bike, or riding it */
  const end = $('#end'), eg = end.getContext('2d'); let tail = 0;
  function lastStreet(now, dt) {
    const box = end.getBoundingClientRect(), w = box.width, h = box.height, d = Math.min(2, devicePixelRatio || 1);
    if (box.top > innerHeight || box.bottom < 0) return;
    if (end.width !== Math.round(w * d) || end.height !== Math.round(h * d)) { end.width = Math.round(w * d); end.height = Math.round(h * d); }
    const p = shown(), paid = gap(p) <= 0, clock = calm ? 0 : now / 1000, foot = h - end.nextElementSibling.offsetHeight - 84, u = Math.min(w / 105, (foot - 40) / 74), x = w / 2 - 34 * u, speed = paid && !calm ? .8 : 0;
    tail += speed * dt * 110 * u;
    eg.setTransform(d, 0, 0, d, 0, 0); eg.setLineDash([]); eg.globalAlpha = 1;
    Scene.draw(eg, paid ? 'green' : 'orange', { W: w, H: h, ground: foot, top: 20, textEnd: 30, clock, ride: tail, speed, sun: { x: w * .8, y: foot * .5, r: Math.min(70, w * .1) }, quiet: 1 });
    const pose = paid ? People.SEAT.slice() : People.act('idle', clock, clock, { beat: 0, speed: 0, mood: .1 }), rider = f => () => f(eg, pose, 'aarav', clock, .9);
    Bike.draw(eg, { x: x + 38 * u, y: foot, u, k: paid ? 1 : savings(p, p.months) / goal(p, p.months), next: 0, blink: 1, slosh: 0, wet: 0, clock, ghost: '#FFF3D0', spin: -tail / 11.6 / u, speed, dy: speed ? Math.sin(now * .012) * .35 : 0, pitch: 0, wheelie: 0, due: '#FFCB47', beam: paid ? 1 : 0, garland: paid ? 1 : 0, far: paid ? rider(People.far) : null, near: paid ? rider(People.near) : null });
    if (!paid) { eg.save(); eg.translate(x, foot); eg.scale(u, -u); People.carry(eg, pose); People.far(eg, pose, 'aarav'); People.near(eg, pose, 'aarav', clock, 0); eg.restore(); }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (canvas.clientWidth !== W || canvas.clientHeight !== H) size();
    if (state.view === 'home') lastStreet(now, dt);
    if (state.view === 'home' && why.getBoundingClientRect().top < 0) return;      // the story is off the screen
    const p = shown(), view = state.view, home = view === 'home', clock = calm ? 0 : now / 1000, box = stage.getBoundingClientRect(), chart = view === 'whatif' || view === 'mix';
    const kind = who().kind, fresh = M.view !== view || M.kind !== kind || (home && state.playAt !== M.playAt), bike = kind === 'bike', name = kind === 'camera' ? 'riya' : 'aarav';
    if (fresh) { Object.assign(M, { view, kind, playAt: state.playAt, since: now, paid: still(), to: 0, holdUntil: 0, wholeAt: null, offAt: null, failAt: null, bangs: 0, beat: -1, coins: [], signGone: 0, price: 0, mode: '', pose: null, sat: false, gone: false, count: 0 }); }
    const age = (now - M.since) / 1000, u = Math.min(box.width / WIDE, (box.height - 6) / HIGH);

    /* time: 24 months go by in about six seconds */
    if (home && state.playing && age > 1.15) {
      state.month = Math.min(p.months, state.month + dt * p.months / 5.8);
      const beat = Math.floor(state.month / 3 + .56);
      if (beat !== M.beat) { if (M.beat >= 0) for (let i = 0; i < 3; i++) throwCoin([People.HOME + 14, 62], [Bike.cutX(M.to) + i * 2, 24 - i * 6], i * 55, now, 380 + M.to * 260, 14); M.beat = beat; }
      if (state.month >= p.months) { state.playing = false; refresh(); }
    }
    const month = home ? state.month : p.months, done = month >= p.months - .01, short = gap(p) > 0, share = clamp(!short && done ? 1 : Math.min(savings(p, month) / goal(p, month), short || !done ? .9985 : 1));
    if (home) { $('#month').value = month; meter('#count', `Saved by month ${Math.round(month)}`, rupees(savings(p, Math.round(month)))); }

    /* the share paid runs after the money, with a little weight to it */
    if (Math.abs(share - M.to) > .012 && !(home && state.playing && age > 1.15)) {
      const from = bike ? Bike.cutX(M.to) : Goods.X(M.to), upto = bike ? (share > 1 - Bike.FRONT ? 61 : Bike.cutX(share)) : Goods.X(share), n = clamp(Math.round(Math.abs(share - M.to) * 34), 7, 14);
      if (!chart && !calm) for (let i = 0; i < n; i++) share > M.to ? throwCoin([upto - 34 + i * 3, 84], [upto - (upto - from) * .5 * (i / n), 10 + (i * 7) % 20], i * 42, now, 460, 6) : throwCoin([from, 18 + (i * 5) % 16], [from + 8 + i * 4, 1], i * 26, now, 620, 30);
      if (share > M.to) M.holdUntil = now + 330;
    }
    M.to = share;
    if (calm) M.paid.x = share; else if (now > M.holdUntil) spring(M.paid, share, home && state.playing ? 90 : 42, home && state.playing ? 15 : 11.5, dt);
    const k = clamp(M.paid.x), whole = !short && done && k > .992;
    if (!whole) {
      if (M.sat && !calm) { M.offAt = now; if (M.signGone > 60) M.signGone = -130; }      // he gets off again; the next price board comes up ahead
      M.wholeAt = null; M.sat = M.gone = false; if (M.offAt !== null && now - M.offAt > People.OFF.end * 1000) M.offAt = null;
    } else if (M.wholeAt === null) { M.wholeAt = now; M.offAt = null; if (!calm && !chart) for (let i = 0; i < 54; i++) M.petals.push({ x: lerp(-60, 130, Math.random()), y: 86 + Math.random() * 70, vy: 13 + Math.random() * 13, s: Math.random() * TAU, r: .8 + Math.random() * .8, c: i % 3 }); }
    const t = whole ? calm ? 99 : (now - M.wholeAt) / 1000 : 0;

    /* mood: orange until the goal is covered, then green spreads out from the last thing paid for */
    const met = chart ? !short : whole || (!home && !short && M.mood === 'green');      // a goal that is covered stays green from page to page
    if (met !== M.wish) { M.wish = met; M.wishAt = now; }
    const mood = M.wish && now - M.wishAt >= (chart && !calm ? 750 : 0) ? 'green' : 'orange';
    if (mood !== M.mood) { M.was = calm ? null : M.mood; M.mood = mood; M.moodAt = now; document.body.classList.toggle('met', mood === 'green'); $('meta[name=theme-color]').content = Scene.MOODS[mood].sky[0]; }

    /* the street */
    const groundTo = box.bottom - 6 + scrollY; M.ground = M.ground === null || calm ? groundTo : lerp(groundTo, M.ground, Math.pow(.0004, dt));
    const ground = M.ground - scrollY, scroll = -scrollY, r = clamp(Math.min(W, H) * .115, 42, 92), late = home ? month / p.months : view === 'plan' || view === 'approve' ? .82 : .1;
    const sunTo = M.mood === 'green' ? [W * .8, box.top + scrollY + r * 1.1] : [lerp(W * .9, W * .64, late), lerp(box.top + scrollY + r * .9, groundTo - r * .25, late)];
    if (fresh && !M.sunX.x) { M.sunX.x = sunTo[0]; M.sunY.x = sunTo[1]; }
    if (calm) { M.sunX.x = sunTo[0]; M.sunY.x = sunTo[1]; } else { spring(M.sunX, sunTo[0], 16, 7, dt); spring(M.sunY, sunTo[1], 16, 7, dt); }
    const ox = box.left + (box.width - WIDE * u) / 2 - LEFT * u, X = x => ox + x * u, Y = y => ground - y * u;
    const look = { W, H, ground, top: box.top, textEnd: header.getBoundingClientRect().bottom, clock, ride: M.ride, speed: M.speed, sun: { x: M.sunX.x, y: M.sunY.x + scroll, r }, quiet: chart ? .4 : 1 };
    const turning = (now - M.moodAt) / 1300;
    g.setLineDash([]); g.globalAlpha = 1;
    if (M.was && turning < 1) {
      Scene.draw(g, M.was, look); g.save(); Scene.spread(g, M.at[0], M.at[1], smooth(turning) * Math.hypot(W, H) * 1.15, clock, M.mood === 'green' ? '#FFE88A' : '#FFB04A'); Scene.draw(g, M.mood, look); g.restore();
    } else Scene.draw(g, M.mood, look);

    if (chart) {
      M.speed = 0;
      const base = make({ ...state.me, ...WORLDS[state.world] }), common = { mood: M.mood, box, ground, now, since: M.since, calm, clock };
      if (view === 'whatif') { const marks = EVENTS.filter(e => e[4] && state.shocks.has(e[0])).map(e => ({ key: e[0], text: e[4], month: Math.max(0, from(p, e[2], e[5] || 1) - 1) })); M.at = Charts.hill(g, { ...common, p, base, marks, met: !short, metAt: M.wishAt, kind, who: name, dt, fresh }); }
      else {
        const mix = moment().mix; if (fresh) M.moved = null; else if (mix.savings !== M.inSavings) M.moved = { from: M.inSavings, at: now }; M.inSavings = mix.savings;
        M.at = Charts.jars(g, { ...common, mix, moved: M.moved });
      }
      if (view === 'whatif') { M.count = M.count && !calm ? lerp(savings(p, p.months), M.count, Math.pow(.004, dt)) : savings(p, p.months); meter('#count2', `Saved by month ${p.months}`, rupees(M.count)); }
      return;
    }

    /* who is doing what */
    if (home && done && short && !state.choice && !calm) { if (M.failAt === null && !M.coins.length && Math.abs(M.paid.v) < .03) M.failAt = now; } else if (!done || !short) M.failAt = null;
    const mode = whole ? bike ? 'ride' : 'cheer' : M.offAt !== null ? 'off' : age < .95 && !calm ? 'enter' : home && state.playing ? 'toss' : home && state.choice === 'keep' || state.decided === 'no' ? 'sad' : M.failAt !== null && !state.choice && home ? 'fail' : 'idle';
    if (mode !== M.mode) { M.from = M.mode ? M.pose : null; M.mode = mode; M.modeAt = now; }
    const act = { enter: age, ride: t, cheer: t, fail: (now - M.failAt) / 1000 }[mode] ?? (now - M.modeAt) / 1000;
    let pose = calm && mode === 'ride' ? People.SEAT.slice() : People.act(calm && mode === 'cheer' ? 'idle' : mode, act, clock, { beat: (month / 3) % 1, speed: M.speed, mood: whole ? 1 : .3 });
    const blend = (now - M.modeAt) / 300; if (M.from && blend < 1) pose = People.mix(M.from, pose, smooth(blend));
    M.pose = pose;
    const mounted = mode === 'ride' && t > T.mount + .5 || mode === 'off' && act < lerp(People.OFF.slow, People.OFF.down, .45), engine = mode === 'ride' && !calm && t > T.start;

    /* weight: the body on its springs, a kick from every coin, the start and the road */
    if (mode === 'fail' && M.bangs < 2 && act > People.F.bang[M.bangs]) { M.bangs++; M.body.v -= 26; M.pitch.v += .9; for (let i = 0; i < 7; i++) puff(4, 9, -10 - i * 3, 3 + i * 2, 1.2 + i * .2, '60,34,24', 1100); }
    if (mounted && !M.sat && t > T.mount + .95) { M.sat = true; M.body.v -= 34; }
    if (engine && !M.gone && t > T.go) { M.gone = true; M.wheelie.v = 1.5; for (let i = 0; i < 16; i++) puff(6 + Math.random() * 8, 1, -34 - Math.random() * 60, 3 + Math.random() * 16, 1.6, M.mood === 'green' ? '226,236,170' : '255,214,150', 1000); }
    const wants = M.gone && whole ? 1 : 0; M.speed = calm ? 0 : lerp(wants, M.speed, Math.pow(wants ? .42 : .003, dt)); if (!wants && M.speed < .01) M.speed = 0;
    if (M.speed > .5 && now > M.bumpAt) { M.bumpAt = now + 500 + Math.random() * 1300; M.body.v -= 9 + Math.random() * 13; M.pitch.v += (Math.random() - .5) * .5; }
    spring(M.body, 0, 260, 9, dt); spring(M.pitch, wants * (1 - M.speed) * .05, 150, 9, dt); spring(M.wheelie, 0, 34, 5, dt); if (M.wheelie.x < 0) { M.wheelie.x = 0; if (M.wheelie.v < -.1) M.body.v -= 20; M.wheelie.v = 0; }
    spring(M.lead, wants * (1 - M.speed) * 13 + M.speed * Math.sin(clock * .45) * 3, 20, 8, dt);
    const step = M.speed * dt * 118; M.ride += step * u; M.spin -= step / 11.6; M.signGone = wants ? M.signGone + step : Math.abs(M.signGone) > .05 ? lerp(0, clamp(M.signGone, -150, 150), Math.pow(.01, dt)) : 0;
    const bx = X(38 + M.lead.x), size1 = u;

    /* wind behind the rider */
    if (M.speed > .25) for (let i = 0; i < 11; i++) { const run = (now * .0011 * (1 + i % 3 * .25) + i * .618) % 1, y = 5 + (i * 23) % 58, len = (10 + i % 4 * 7) * M.speed; g.globalAlpha = .6 * M.speed * Math.sin(run * Math.PI); line(g, [[X(74 - run * 112), Y(y)], [X(74 - run * 112 - len), Y(y)]], 2, '#FFFDF0'); }
    g.globalAlpha = 1;

    /* the price board */
    const priceNow = goal(p, home ? month : p.months); if (Math.abs(priceNow - M.priceTo) > 900 && M.price && !calm) M.sign.v += 2.4; M.priceTo = priceNow;
    M.price = !M.price || calm || Math.abs(priceNow - M.price) < .6 ? priceNow : lerp(priceNow, M.price, Math.pow(.002, dt)); if (home && state.playing && !calm) M.sign.v += Math.sin(now * .004) * dt * 1.6;
    spring(M.sign, 0, 26, 1.7, dt);
    const enter = calm ? 1 : back(part(age, .1, .6));
    if (M.signGone < 220) {
      g.save(); g.translate(X(85 - M.signGone), ground); g.scale(u, -u);
      line(g, [[0, 0], [0, 67 * enter]], 1.7, '#3A1A0C'); disc(g, 0, 67 * enter, 1.5, '#E9B44C'); line(g, [[0, 65 * enter], [-34, 65 * enter]], 1.3, '#3A1A0C');
      const swing = clamp(M.sign.x, -.5, .5) + Math.sin(clock * 1.3) * .03, drift = swing * 5, tilt = swing * .16;      // the board hangs from two ropes
      g.translate(-18, 65 * enter); for (const x of [-11, 11]) line(g, [[x, 0], [x + drift, -4.4 + x * tilt]], .4, '#FFF1D6'); g.translate(drift, 0); g.rotate(tilt);
      Art.fill(g, [[-17, -4], [16.6, -3.5], [17, -17], [-16.6, -17.4]], '#3A1A0C'); Art.fill(g, [[-16, -4.9], [15.7, -4.5], [16, -16.1], [-15.7, -16.4]], '#FFF1D6');
      words(g, 'price', 0, -8.6, 3.7, '#8A3A16', 'center', 'Kalam'); words(g, rupees(M.price), 0, -14.4, 6.1 * Math.min(1, 9.4 / rupees(M.price).length), '#7A1F05'); g.restore();
    }

    /* the goal itself */
    const proposed = view === 'approve' && !state.decided && state.lever, next = proposed ? applied(p, state.lever) : null, up = calm ? 1 : back(part(age, .05, .55));
    const lively = { y: ground, u: size1, k, next: next ? Math.min(1, savings(next, next.months) / goal(next, next.months)) : 0, blink: calm ? .8 : .76 + .24 * Math.sin(clock * 4.5), slosh: Math.min(2.6, Math.abs(M.paid.v) * 5), wet: calm ? 0 : Math.abs(M.paid.v) * 9, clock, ghost: '#FFF3D0' };
    const holding = () => { People.far(g, pose, name); People.near(g, pose, name, clock, mounted ? .18 + M.speed * .82 : 0); };
    g.save(); g.translate(0, ground); g.scale(1, lerp(.4, 1, up)); g.translate(0, -ground); g.globalAlpha = clamp(up * 1.4);
    if (bike) Bike.draw(g, { ...lively, x: bx, spin: M.spin, speed: M.speed, dy: clamp(M.body.x, -2.4, 2.4) + (engine ? Math.sin(now * .075) * .16 : 0), pitch: M.pitch.x, wheelie: M.wheelie.x, due: '#FFCB47', beam: engine ? part(t, T.start, T.start + .2) : 0, garland: whole ? part(t, .15, .75) : mode === 'off' ? 1 - part(act, .1, .5) : 0,
      far: mounted ? () => People.far(g, pose, name) : null, near: mounted ? () => People.near(g, pose, name, clock, .18 + M.speed * .82) : null });
    else Goods.draw(g, { ...lively, x: X(38), kind, t: whole && !calm ? t : -1 });
    g.restore();
    M.at = bike ? [X(61.5), Y(11.6)] : [X(38), Y(22)];
    if (!mounted) {
      g.save(); g.translate(X(mode === 'off' ? M.lead.x : 0), ground); g.scale(u, -u); if (bike) People.carry(g, pose); holding();
      if (mode === 'toss' && (month / 3) % 1 < .44 && !calm) { g.save(); g.translate(pose[People.HAND[0]] + 1, pose[People.HAND[1]] + 1.5); g.scale(1, -1); coin(g, 0, 0, 2.3, clock * 3); g.restore(); }
      g.restore();
    }

    /* exhaust, dust, coins, petals */
    if (engine && now > M.puffAt) { M.puffAt = now + 85; puff(3 + M.lead.x, 9, -16 - M.speed * 70, 3 + Math.random() * 5, .9, '255,252,240', 800); }
    M.puffs = M.puffs.filter(q => (q.age += dt * 1000) < q.life);
    for (const q of M.puffs) { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.pow(.25, dt); const a = q.age / q.life; disc(g, X(q.x), Y(q.y), q.r * (1 + a * 3.4) * u, `rgba(${q.color},${.5 * (1 - a) * (1 - a)})`); }
    M.coins = M.coins.filter(c => {
      const q = (now - c.born) / c.flight; if (q < 0) return true;
      const x = lerp(c.from[0], c.to[0], q), y = lerp(c.from[1], c.to[1], q * (c.from[1] > c.to[1] ? q : 1)) + Math.sin(Math.min(1, q) * Math.PI) * c.high;
      if (q < 1) { coin(g, X(x), Y(y), 2.3 * u, c.spin + q * 11); return true; }
      if (!c.hit) { c.hit = true; if (c.to[1] > 2) M.body.v -= 4.5; }
      const s = (q - 1) * 2.4; if (s < 1) { g.globalAlpha = 1 - s; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + c.spin; line(g, [[X(c.to[0] + Math.cos(a) * (2 + s * 5)), Y(c.to[1] + Math.sin(a) * (2 + s * 5))], [X(c.to[0] + Math.cos(a) * (3 + s * 6.5)), Y(c.to[1] + Math.sin(a) * (3 + s * 6.5))]], 2, '#FFF3C4'); } g.globalAlpha = 1; }
      return s < 1;
    });
    M.petals = M.petals.filter(q => (q.y -= q.vy * dt) > -14);
    for (const q of M.petals) { q.x -= M.speed * 80 * dt; const a = q.s + clock * 3; oval(g, X(q.x + Math.sin(a) * 2.2), Y(q.y), q.r * u, q.r * u * (.3 + .7 * Math.abs(Math.cos(a * 1.3))), ['#FF8A15', '#FFC928', '#FFF1B8'][q.c], a); }
  }

  /* point at the hill to read a month */
  function explain(e) {
    const tip = $('#tip'), q = state.view === 'whatif' && Charts.hill.read(e.clientX); if (!q) return tip.hidden = true;
    tip.textContent = `Month ${q.m}: ${rupees(q.saved)} saved, price ${rupees(q.price)}`; tip.hidden = false;
    tip.style.left = `${Math.max(8, Math.min(q.x + 12, innerWidth - tip.offsetWidth - 10))}px`; tip.style.top = `${e.clientY - 46}px`;
  }
  stage.addEventListener('pointermove', explain); stage.addEventListener('pointerdown', explain);
  stage.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') $('#tip').hidden = true; });
  addEventListener('scroll', () => $('#tip').hidden = true);

  size(); requestAnimationFrame(frame);
})();
