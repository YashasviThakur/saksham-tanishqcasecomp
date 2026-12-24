// The two pages with figures: What if (a hill of money next to a shop whose floor keeps rising) and Mix (three jars).
(function () {
  const { TAU, clamp, lerp, part, smooth, out, back, spring, line, fill, disc, oval } = Art;
  const rupees = v => '₹' + Math.round(v).toLocaleString('en-IN');
  const TONE = {
    orange: { deep: '#4A1604', money: ['#FFD766', '#F0980F'], edge: '#D97908', shop: '#7D2706', trim: '#FFB23E', win: '#FFE09A' },
    green: { deep: '#17390A', money: ['#FFE873', '#EDB51C'], edge: '#C98F0C', shop: '#285D0F', trim: '#B4DB4E', win: '#FFFBD2' },
  };
  // canvas lettering with a dark edge, readable on any part of the sky
  function tag(g, text, x, y, size, tone, align = 'center', color = '#FFF8E7', face = "'Yatra One'") {
    g.font = `${size}px ${face}, serif`; g.textAlign = align; g.lineJoin = 'round'; g.lineWidth = Math.max(3, size * .24); g.strokeStyle = tone.deep; g.strokeText(text, x, y); g.fillStyle = color; g.fillText(text, x, y);
  }
  function coin(g, x, y, r, turn = 0) {
    const w = Math.max(.16, Math.abs(Math.cos(turn)));
    oval(g, x + r * .1, y + r * .1, r * w, r, '#B86A06'); oval(g, x, y, r * w, r, '#FFCB47'); oval(g, x, y, r * w * .76, r * .76, '#F3A81E');
    if (w > .55 && r > 6) { g.save(); g.translate(x, y); g.scale(w, 1); g.font = `${r * 1.15}px 'Yatra One', serif`; g.textAlign = 'center'; g.fillStyle = '#7A3A04'; g.fillText('₹', 0, r * .4); g.restore(); }
  }

  /* ---------- What if ---------- */
  const H = { key: '', S: [], G: [], walk: 0, changed: 0, seen: {}, top: 0, geo: null };
  let scales = null;
  function pattern(g) {                                      // coins lying over one another like roof tiles
    if (scales) return scales;
    const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 26; c.height = 20;
    for (const [x, y] of [[0, 0], [26, 0], [13, 10], [0, 20], [26, 20]]) { q.beginPath(); q.arc(x, y, 12.5, 0, TAU); q.lineWidth = 1.4; q.strokeStyle = 'rgba(140,66,0,.3)'; q.stroke(); }
    return scales = g.createPattern(c, 'repeat');
  }

  /* o: p (plan), base (plan without events), marks, met, kind, who, mood, box, ground, now, dt, clock, calm, fresh */
  function hill(g, o) {
    const { p, now, clock, ground } = o, n = p.months, tone = TONE[o.mood], narrow = o.box.width < 620;
    const key = [p.price, p.months, p.saved, p.sip, p.inflation, p.rate, p.shocks].join();
    if (o.fresh || H.S.length !== n + 1) { H.S = Array.from({ length: n + 1 }, () => ({ x: o.calm ? NaN : p.saved, v: 0, to: p.saved })); H.G = Array.from({ length: n + 1 }, () => ({ x: o.calm ? NaN : p.price, v: 0, to: p.price })); H.walk = 0; H.seen = {}; H.top = 0; H.key = ''; H.on = 0; }
    if (H.key !== key) { H.key = key; H.changed = now; }
    const wave = (now - H.changed) / 1000;
    let most = 0;
    for (let m = 0; m <= n; m++) {
      const s = H.S[m], c = H.G[m];
      if (o.calm || wave > m / n * .4) { s.to = Pace.savings(p, m); c.to = Pace.goal(p, m); }
      if (o.calm) { s.x = s.to; c.x = c.to; } else { spring(s, s.to, 90, 13, o.dt); spring(c, c.to, 90, 13, o.dt); }
      most = Math.max(most, s.to, c.to);
    }
    H.top = H.top && !o.calm ? lerp(most, H.top, Math.pow(.02, o.dt)) : most;
    const shopW = narrow ? 88 : 150, left = o.box.left, right = o.box.right - shopW - (narrow ? 0 : 12), high = ground - o.box.top - (narrow ? 58 : 74);
    const X = m => lerp(left, right, m / n), Y = v => ground - v / H.top * high, at = (arr, m) => { const i = Math.min(n - 1, Math.floor(m)); return lerp(arr[i].x, arr[i + 1].x, m - i); };
    H.geo = { left, right, n, at, ground, top: o.box.top };
    const road = H.S.map((s, m) => [X(m), Y(s.x)]), end = road[n];

    // the hill is the money saved
    const gold = g.createLinearGradient(0, Y(H.top), 0, ground); gold.addColorStop(0, tone.money[0]); gold.addColorStop(1, tone.money[1]);
    const shape = [[left, ground], ...road, [right, ground]];
    fill(g, shape, gold); g.save(); Art.path(g, shape); g.clip(); g.fillStyle = pattern(g); g.fillRect(left, Y(H.top), right - left, high);
    g.fillStyle = tone.edge; g.fillRect(right - 5, end[1], 5, ground); g.restore();
    line(g, road, 9, '#2B1409'); g.setLineDash([12, 11]); line(g, road.slice(0, -1), 1.8, '#FFE9BF'); g.setLineDash([]);

    // where the plan stood before anything happened
    if (o.marks.length) {
      g.globalAlpha = .9; g.setLineDash([2, 7]);
      for (const [now_, was] of [[H.S, Pace.savings], [H.G, Pace.goal]]) { const moved = now_.map((c, m) => [X(m), Y(was(o.base, m)), Y(c.x)]).filter(q => Math.abs(q[1] - q[2]) > 5); if (moved.length > 1) line(g, moved, 2.6, '#FFF8E7'); }
      g.setLineDash([]); g.globalAlpha = 1;
    }

    // the price, a string of paper flags that climbs to the shop
    const rope = H.G.map((c, m) => [X(m), Y(c.x)]), roof = Y(H.G[n].x), shopX = right + (narrow ? 0 : 12);
    const flags = Math.floor((right - left) / 24);
    for (let i = 0; i < flags; i++) {
      const m = (i + .5) / flags * n, x = X(m), y = Y(at(H.G, m)), flap = Math.sin(clock * 3 + i * .8) * 2.4, show = o.calm ? 1 : clamp(back(part(now - o.since, i * 22, i * 22 + 380)));
      fill(g, [[x - 8, y], [x + 8, y], [x + flap, y + 15 * show]], ['#FFF8E7', '#D8321B', '#FFCB47'][i % 3]);
    }
    line(g, rope, 1.8, '#FFF8E7');

    // the shop
    g.fillStyle = tone.shop; g.fillRect(shopX, roof, shopW, ground - roof + 1);
    g.fillStyle = tone.trim; g.fillRect(shopX - 5, roof, shopW + 10, 5);
    for (let y = Math.max(roof, end[1]) + (narrow ? 50 : 58); y < ground - 54; y += 30) for (let k = 0; k < (narrow ? 3 : 5); k++) { g.globalAlpha = (k * 7 + Math.round((ground - y) / 30) * 3) % 4 ? .3 : .8; g.fillStyle = tone.win; g.fillRect(shopX + shopW * (k + .5) / (narrow ? 3 : 5) - 6, y, 12, 15); }
    g.globalAlpha = 1;
    const missing = Math.max(0, end[1] - roof - 5), label = roof + missing;            // the striped floor is the part the money does not reach
    if (missing > 1) {
      g.save(); g.beginPath(); g.rect(shopX, roof + 5, shopW, missing); g.clip(); g.fillStyle = '#FFF1D6'; g.fillRect(shopX, roof, shopW, missing + 6);
      const slide = clock * 14 % 20; for (let x = -missing - 40; x < shopW + 40; x += 20) fill(g, [[shopX + x + slide, roof + missing + 6], [shopX + x + 10 + slide, roof + missing + 6], [shopX + x + 16 + missing + slide, roof], [shopX + x + 6 + missing + slide, roof]], '#D8321B');
      g.restore();
    }
    const awn = shopW / 8; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#FFF1D6' : '#D8321B'; g.beginPath(); g.moveTo(shopX + i * awn, ground - 38); g.lineTo(shopX + (i + 1) * awn, ground - 38); g.lineTo(shopX + (i + 1) * awn, ground - 28); g.arc(shopX + (i + .5) * awn, ground - 28, awn / 2, 0, Math.PI); g.fill(); }
    g.fillStyle = tone.win; g.fillRect(shopX + shopW * .12, ground - 20, shopW * .76, 20);
    tag(g, 'price', shopX + shopW / 2, label + (narrow ? 21 : 24), narrow ? 13 : 15, tone, 'center', '#FFF8E7', 'Kalam'); tag(g, rupees(H.G[n].x), shopX + shopW / 2, label + (narrow ? 39 : 47), narrow ? 17 : 24, tone, 'center', '#FFCB47');

    // the goal waits on the roof
    const mini = narrow ? .78 : 1.35, small = { x: shopX + shopW / 2 + (narrow ? 5 : 14), y: roof, u: mini, k: 1, next: 0, blink: 1, slosh: 0, wet: 0, clock, ghost: '#FFF8E7' };
    if (o.kind === 'bike') Bike.draw(g, { ...small, spin: 0, speed: 0, dy: 0, pitch: 0, wheelie: 0, due: '#FFCB47', beam: o.met ? .8 : 0, garland: o.met ? 1 : 0 });
    else Goods.draw(g, { ...small, kind: o.kind, t: -1 });

    // signposts where something happened

    for (const e of o.marks) H.seen[e.key] ??= now;
    const size = narrow ? .8 : 1; g.font = "15px 'Yatra One', serif";
    const place = marks => marks.reduce((signs, e) => {
      const w = (g.measureText(e.text).width + 18) * size, x = Math.max(X(e.month), left + w / 2), y = Y(at(H.S, (x - left) / (right - left) * n)), k = o.calm ? 1 : back(part(now - H.seen[e.key], 0, 420));
      const top = up => y - (26 + up * 24) * size, hits = up => signs.some(s => Math.abs(s.top - top(up)) < 23 * size && Math.abs(s.x - x) < (s.w + w) / 2 + 12 * size);
      let up = 1; while (hits(up)) up++;                        // a sign that would cover another goes a level higher
      return [...signs, { e, up, x, y, w, top: top(up), k }];
    }, []);
    let marks = [...o.marks].sort((a, b) => H.seen[a.key] - H.seen[b.key]), signs = place(marks);
    while (marks.length > 1 && signs.some(s => s.top < o.box.top + 12)) signs = place(marks = marks.slice(1));      // no room under the text: the newest signs stay
    for (const { x, y, top, k } of signs) line(g, [[x, y], [x, lerp(y, top, k)]], 3, '#3A1A0C');
    for (const { e, up, x, top, k } of signs) {                 // boards after all the poles, so no pole crosses a word
      const w = g.measureText(e.text).width + 18;
      g.save(); g.translate(x, top); g.rotate((up % 2 ? -.05 : .05) + Math.sin((now - H.seen[e.key]) * .012) * .16 * Math.exp(-(now - H.seen[e.key]) / 420)); g.scale(k * size, k * size);
      fill(g, [[-w / 2, -10], [w / 2 - 2, -11], [w / 2 + 7, 0], [w / 2 - 1, 11], [-w / 2 + 1, 10]], '#FFF1D6'); g.fillStyle = '#5A1B06'; g.textAlign = 'center'; g.fillText(e.text, 1, 5); g.restore();
    }
    for (const k in H.seen) if (!o.marks.some(e => e.key === k)) delete H.seen[k];

    // months along the foot of the hill, what is saved at both ends
    g.font = `${narrow ? 13 : 15}px 'Yatra One', serif`; g.fillStyle = tone.deep; g.textAlign = 'center';
    const every = Math.max(1, Math.round(n / (narrow ? 2 : 4))); for (let m = every; m < n - every * .5; m += every) g.fillText(m, X(m), ground - 9);
    g.textAlign = 'left'; g.fillText('now', left + 7, ground - 9); g.textAlign = 'right'; g.fillText(`month ${n}`, right - 11, ground - 9);
    const saved = narrow ? 17 : 24;
    if (ground - road[0][1] > 62) { g.textAlign = 'left'; g.font = `${saved}px 'Yatra One', serif`; g.fillText(rupees(p.saved), left + 7, road[0][1] + saved + 11); }
    g.textAlign = 'right'; g.font = `${saved}px 'Yatra One', serif`; const amount = rupees(H.S[n].x), from = right - 12 - g.measureText(amount).width;
    g.fillText(amount, right - 12, Math.min(ground - 26, Math.max(Y(at(H.S, Math.max(0, (from - left) / (right - left) * n))) + saved + 7, Y(at(H.G, n)) + saved + (narrow ? 20 : 26))));

    // somebody walks it: up the road, then a wait at the edge or a step onto the roof
    const scale = narrow ? .74 : 1.05, far = (right - 16 - left) / scale, secs = 2.6;
    H.walk = o.calm ? 1 : clamp((now - o.since - 250) / 1000 / secs);
    const onRoof = H.walk >= 1 && o.met; H.on = o.calm ? +onRoof : clamp((H.on || 0) + (onRoof ? 1 : -1) * o.dt / .55);
    const heightAt = x => (ground - Y(at(H.S, clamp((x * scale) / (right - left)) * n))) / scale, X0 = 6;
    let pose, shiftX = 0, lift = 0;
    if (H.walk < 1) {
      pose = People.walk(X0, far, H.walk, Math.max(4, Math.round(far / 15)), .4, 0);
      const here = heightAt(pose[0]); lift = here; pose[10] += heightAt(pose[9]) - here; pose[12] += heightAt(pose[11]) - here;
    } else {
      pose = o.met ? People.act(H.on >= 1 ? 'cheer' : 'idle', (now - o.metAt) / 1000, clock) : People.act('sad', (now - H.changed) / 1000 + .6, clock);
      if (!o.met) pose[4] += 13;                              // looks up at the roof
      shiftX = lerp(far, (shopX - left + (narrow ? 12 : 22)) / scale, smooth(H.on)) + 8;
      lift = lerp(heightAt(far), (ground - roof) / scale, smooth(H.on)) + Math.sin(H.on * Math.PI) * 14;
    }
    g.save(); g.translate(left, ground - 4 * (1 - H.on)); g.scale(scale, -scale); g.translate(shiftX, lift);
    People.far(g, pose, o.who); People.near(g, pose, o.who, clock, 0); g.restore();
    return [shopX, roof];
  }
  // what the hill shows under the pointer
  hill.read = x => { const q = H.geo; if (!q || x < q.left || x > q.right) return null; const m = Math.round((x - q.left) / (q.right - q.left) * q.n); return { m, saved: H.S[m].to, price: H.G[m].to, x: lerp(q.left, q.right, m / q.n) }; };

  /* ---------- Mix ---------- */
  const COINS = 48, COLS = 4;
  const fall = (t, drop) => { const land = Math.sqrt(drop / 1500), q = t - land; return t < land ? drop - 1500 * t * t : Math.abs(Math.sin(Math.min(q / .16, 1) * Math.PI)) * 9 * (q < .16); };
  /* o: mix, mood, box, ground, now, since, calm */
  function jars(g, o) {
    const tone = TONE[o.mood], { ground, box, mix } = o, t = o.calm ? 99 : (o.now - o.since) / 1000 - .25, wide = Math.min(box.width, 860), narrow = wide < 620;
    const h = Math.min(330, ground - box.top - (narrow ? 72 : 112), wide * .55), w = Math.min(wide * .29, h * .74), list = [['Debt funds', mix.debt], ['Savings', mix.savings], ['Shares', mix.equity]];
    const cx = i => box.left + box.width / 2 + (i - 1) * wide * .335, inW = w * .8, inH = h * .8, cw = inW / COLS, ch = inH / (COINS / COLS);
    const slab = (x, y) => { const rx = cw * .47, ry = Math.min(ch * .42, rx * .34), th = Math.max(2, ch * .62); g.fillStyle = '#C97A08'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI); g.lineTo(x - rx, y - th); g.lineTo(x + rx, y - th); g.lineTo(x + rx, y); g.fill(); oval(g, x, y - th, rx, ry, '#FFD257'); oval(g, x, y - th, rx * .7, ry * .7, '#F6B52E'); };
    // coins that change jars: up out of one neck, over, down into the other
    const COUNT = s => Math.round(s / 100 * COINS), moved = o.moved || { from: mix.savings, at: 0 }, tm = o.calm ? 99 : (o.now - moved.at) / 1000, was = COUNT(moved.from), is = COUNT(mix.savings), hops = Math.abs(is - was), GAP = .07, HOP = .95, flying = tm < hops * GAP + HOP;
    const slot = (i, c) => [cx(i) - inW / 2 + (c % COLS + .5) * cw + Math.sin(c * 7.3) * cw * .04, ground - h * .035 - Math.floor(c / COLS) * ch], there = flying ? Array.from({ length: hops }, (_, j) => clamp((tm - j * GAP) / HOP)) : [], done = flying ? there.filter(q => q >= 1).length : hops;
    // coins that try the shares jar and bounce off its lid into debt
    const tries = [], lidY = ground - h - 6; let hit = 0;
    if (!o.calm) for (let i = 0; i < 40; i++) { const q = t - 1.5 - i * 3.4; if (q > 0 && q < 1.7) tries.push(q); if (q > .42 && q < .9) hit = Math.sin((q - .42) * 40) * Math.exp(-(q - .42) * 9); }

    let index = 0;
    list.forEach(([name, share], i) => {
      const x = cx(i), sent = there.filter(q => q > 0).length, n = i === 2 || !flying ? COUNT(share) : (i === 1) === is > was ? COUNT(i ? moved.from : 100 - moved.from) + done : COUNT(i ? moved.from : 100 - moved.from) - sent, k = o.calm ? 1 : back(part(t, -.25 + i * .09, .2 + i * .09)), foot = ground + (1 - k) * 60;
      g.save(); g.globalAlpha = clamp(k * 1.5);
      const jar = y0 => { g.beginPath(); g.moveTo(x - w * .34, y0 - h); g.lineTo(x + w * .34, y0 - h); g.lineTo(x + w * .34, y0 - h * .93); g.bezierCurveTo(x + w * .5, y0 - h * .9, x + w * .5, y0 - h * .86, x + w * .5, y0 - h * .8); g.lineTo(x + w * .5, y0 - h * .07); g.quadraticCurveTo(x + w * .5, y0, x + w * .42, y0); g.lineTo(x - w * .42, y0); g.quadraticCurveTo(x - w * .5, y0, x - w * .5, y0 - h * .07); g.lineTo(x - w * .5, y0 - h * .8); g.bezierCurveTo(x - w * .5, y0 - h * .86, x - w * .5, y0 - h * .9, x - w * .34, y0 - h * .93); g.closePath(); };
      oval(g, x, foot + 2, w * .56, 6, 'rgba(20,8,2,.35)');
      jar(foot); g.fillStyle = 'rgba(255,250,232,.2)'; g.fill();
      let landed = 0;
      for (let c = 0; c < n; c++, index++) {
        const row = Math.floor(c / COLS), rest = foot - h * .035 - row * ch, x0 = x - inW / 2 + (c % COLS + .5) * cw + Math.sin(c * 7.3) * cw * .04, q = t - .25 - index * .036;
        if (q < 0) break;
        const up = fall(q, rest - (box.top - 60)); if (up < 10) landed++;
        g.globalAlpha = clamp(k * 1.5) * clamp((rest - up - box.top + 6) / 34); slab(x0, rest - up);
      }
      g.globalAlpha = clamp(k * 1.5); jar(foot); g.lineWidth = narrow ? 2 : 3; g.strokeStyle = 'rgba(255,250,232,.9)'; g.stroke();
      line(g, [[x - w * .4, foot - h * .72], [x - w * .4, foot - h * .22]], narrow ? 3 : 5, 'rgba(255,255,255,.45)');
      if (i === 2) {
        g.save(); g.translate(x, foot - h); g.rotate(hit * .05); g.translate(0, hit * -2); g.fillStyle = '#3A1A0C'; g.fillRect(-w * .39, -11, w * .78, 15); g.fillStyle = '#FFCB47'; g.fillRect(-w * .39, -11, w * .78, 4); g.restore();
        tag(g, 'closed', x, foot - h * .45, narrow ? 15 : 20, tone, 'center', '#FFCB47', 'Kalam');
      }
      tag(g, `${flying && i < 2 ? Math.round(lerp(i ? moved.from : 100 - moved.from, share, done / hops)) : o.calm || landed === n ? share : Math.round(landed / COINS * 100)}%`, x, foot - h - (narrow ? 32 : 42), narrow ? 24 : 34, tone, 'center', share ? '#FFCB47' : '#FFF8E7');
      tag(g, name, x, foot - h - (narrow ? 15 : 19), narrow ? 14 : 19, tone, 'center', '#FFF8E7', 'Kalam');
      g.restore();
    });
    const over = ground - h - (narrow ? 58 : 84), [A, B] = is > was ? [0, 1] : [1, 0], full = [COUNT(100 - moved.from), was];
    there.forEach((q, j) => {
      if (q <= 0 || q >= 1) return;
      const p0 = slot(A, full[A] - 1 - j), p1 = slot(B, full[B] + j), up = smooth(q / .36), across = smooth((q - .3) / .36), down = clamp((q - .62) / .38);
      slab(q < .3 ? lerp(p0[0], cx(A), up) : q < .66 ? lerp(cx(A), cx(B), across) : lerp(cx(B), p1[0], down), q < .36 ? lerp(p0[1], over, up) : q < .62 ? over - Math.sin((q - .36) / .26 * Math.PI) * 14 : lerp(over, p1[1], down * down));
    });
    const a = cx(2), b = cx(0) + w * .1, r = narrow ? 8 : 12;
    for (const q of tries) {
      if (q < .42) { g.globalAlpha = clamp(q * 8); coin(g, a, lerp(box.top - 30, lidY - r, (q / .42) ** 2), r, q * 9); g.globalAlpha = 1; }
      else { const k = (q - .42) / 1.28, y = lerp(lidY - r, ground - h * .9, k * k) - Math.sin(k * Math.PI) * Math.min(70, lidY - box.top); g.globalAlpha = k > .9 ? (1 - k) * 10 : 1; coin(g, lerp(a, b, k), y, r, q * 9); g.globalAlpha = 1; }
    }
    return [cx(0), ground - h / 2];
  }

  window.Charts = { hill, jars, tag, coin, TONE, rupees };
})();
