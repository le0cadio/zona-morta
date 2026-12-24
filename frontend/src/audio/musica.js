// Trilha original das fases, gerada na hora: cordas, coro e tambores. Três camadas: explorar, combate e chefe
const music = {
  i: 0,
  next: 0,
  tm: null,
  out: null,
  on: false,
  start() {
    this.on = true;
    this.i = 0;
    if (!this.tm) this.tm = setInterval(() => this.tick(), 60);
  },
  stop() {
    this.on = false;
    if (this.out && snd.ctx) this.out.gain.setTargetAtTime(0, snd.ctx.currentTime, 0.4);
  },
  // nota sustentada, com entrada e saída suaves
  str(f, t, d, v, cut, type = 'sawtooth', at = 0.25) {
    const c = snd.ctx,
      q = c.createBiquadFilter(),
      g = c.createGain();
    q.type = 'lowpass';
    q.frequency.value = cut;
    q.Q.value = 0.4;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + Math.min(at, d * 0.4));
    g.gain.setValueAtTime(v, t + d * 0.7);
    g.gain.linearRampToValueAtTime(0.0001, t + d);
    q.connect(g).connect(this.out);
    for (const dt of [-5, 5]) {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.value = f;
      o.detune.value = dt;
      o.connect(q);
      o.start(t);
      o.stop(t + d + 0.05);
    }
  },
  drum(t, v, f = 78) {
    const c = snd.ctx,
      o = c.createOscillator(),
      g = c.createGain();
    o.frequency.setValueAtTime(f * 1.7, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.22);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + 0.75);
    this.n(t, 0.12, v * 0.22, 400);
  },
  n(t, d, v, hp) {
    const c = snd.ctx,
      s = c.createBufferSource(),
      q = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = snd.buf;
    q.type = 'highpass';
    q.frequency.value = hp;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(q).connect(g).connect(this.out);
    s.start(t);
    s.stop(t + d);
  },
  tick() {
    const c = snd.ctx;
    if (!c || c.state !== 'running' || !snd.buf) return;
    if (!this.out) {
      const k = c.createDynamicsCompressor();
      this.out = c.createGain();
      this.out.gain.value = 0;
      const w = c.createDelay(1),
        f = c.createGain(),
        m = c.createGain();
      w.delayTime.value = 0.33;
      f.gain.value = 0.38;
      m.gain.value = 0.3;
      this.out.connect(k);
      this.out.connect(w);
      w.connect(f).connect(w);
      w.connect(m).connect(k);
      k.connect(c.destination);
    }
    const play = this.on && S.mus && !document.hidden;
    this.out.gain.setTargetAtTime(play ? (ui ? 0.16 : 0.4) : 0, c.currentTime, 0.35);
    if (!play) {
      this.next = 0;
      return;
    }
    if (this.next < c.currentTime) this.next = c.currentTime + 0.08;
    const L = boss ? 2 : P.seen || P.hurtT < 5 ? 1 : 0,
      d = 60 / (L === 2 ? 96 : L ? 84 : 72) / 2;
    while (this.next < c.currentTime + 0.25) {
      this.step(this.i++, this.next, L, d);
      this.next += d;
    }
  },
  step(i, t, L, d) {
    const s = i % 8,
      b = ((i / 8) | 0) % 8,
      N = k => 146.83 * Math.pow(2, k / 12),
      root = [0, 0, -4, -4, 3, 3, -2, -5][b],
      third = [3, 3, 4, 4, 4, 4, 4, 4][b],
      mel = [
        [0, , , 3, , 2, , 0],
        [-2, , , 0, , , ,],
        [-4, , , 0, , 3, , 5],
        [7, , , 5, , 3, ,],
        [7, , , 10, , 8, , 7],
        [3, , , 5, , 7, ,],
        [5, , , 2, , -2, , 2],
        [2, , , -1, , 2, ,],
      ][b][s];
    if (s === 0) {
      const len = d * 8.4,
        v = L ? 0.075 : 0.06;
      this.str(N(root) / 2, t, len, v * 1.3, L ? 700 : 460);
      for (const k of [0, third, 7]) this.str(N(root + k), t, len, v, L ? 1500 : 950, 'sawtooth', 0.6);
      if (L || b % 2 === 0) this.str(N(root + 12), t, len, 0.035, 1800, 'triangle', 0.9);
      this.str(N(root) / 4, t, len, 0.16, 240, 'triangle', 0.1);
    }
    if (mel !== undefined && (L || b >= 4 || i >= 64)) {
      const len = d * (s === 0 ? 3 : 2.2);
      this.str(N(mel + 12), t, len, L === 2 ? 0.085 : 0.06, L === 2 ? 2600 : 1700, 'sawtooth', 0.09);
      if (L === 2) this.str(N(mel), t, len, 0.05, 1300, 'sawtooth', 0.09);
    }
    if (L === 0) {
      if (s === 0 && b % 2 === 0) this.drum(t, 0.35, 58);
    } else if (L === 1) {
      if (s === 0 || s === 3 || s === 6) this.drum(t, s ? 0.38 : 0.62, s ? 82 : 62);
      if (s % 2 === 1) this.n(t, 0.06, 0.03, 5200);
      this.str(N(root) / 2, t, d * 0.8, 0.09, 900, 'sawtooth', 0.02);
    } else {
      if ([0, 2, 3, 5, 6].includes(s)) this.drum(t, s === 0 ? 0.85 : 0.5, s === 0 ? 55 : s % 2 ? 96 : 74);
      if (s === 4) this.n(t, 0.5, 0.11, 1500);
      if (s === 0 && b % 4 === 0) this.n(t, 1.8, 0.16, 2600);
      this.str(N(root) / 2, t, d * 0.7, 0.12, 1200, 'sawtooth', 0.015);
      if (s % 2) this.str(N(root + 7) / 2, t, d * 0.6, 0.07, 1200, 'sawtooth', 0.015);
    }
  },
};
