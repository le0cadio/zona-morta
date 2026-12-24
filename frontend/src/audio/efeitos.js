const snd = {
  ctx: null,
  buf: null,
  on() {
    if (!S.snd) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      if (!this.buf) {
        const b = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.6, this.ctx.sampleRate),
          d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = RND() * 2 - 1;
        this.buf = b;
      }
    } catch (e) {
      this.ctx = null;
    }
  },
  quiet: 1,
  noise(dur, f, v) {
    if (!this.ctx || !S.snd) return;
    v *= this.quiet;
    const c = this.ctx,
      s = c.createBufferSource(),
      q = c.createBiquadFilter(),
      g = c.createGain(),
      t = c.currentTime;
    s.buffer = this.buf;
    q.type = 'lowpass';
    q.frequency.setValueAtTime(f, t);
    q.frequency.exponentialRampToValueAtTime(Math.max(60, f * 0.15), t + dur);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(q).connect(g).connect(c.destination);
    s.start(t);
    s.stop(t + dur);
  },
  tone(a, b, dur, v, type = 'square') {
    if (!this.ctx || !S.snd) return;
    v *= this.quiet;
    const c = this.ctx,
      o = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(a, t);
    o.frequency.exponentialRampToValueAtTime(b, t + dur);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur);
  },
  play(k) {
    switch (k) {
      case 'pistola':
      case 'r38':
        this.noise(0.14, 3200, 0.3);
        this.tone(300, 80, 0.08, 0.12);
        break;
      case 'deagle':
        this.noise(0.24, 2600, 0.45);
        this.tone(200, 50, 0.14, 0.2);
        break;
      case 'dinamite':
        this.noise(0.1, 1500, 0.12);
        break;
      case 'besta':
        this.noise(0.07, 1900, 0.12);
        this.tone(420, 150, 0.09, 0.06, 'triangle');
        break;
      case 'm16':
      case 'qbz':
      case 'akm':
      case 'an94':
      case 'uzi':
      case 'p90':
      case 'm249':
      case 'mk14':
        this.noise(0.16, 2400, 0.34);
        this.tone(190, 60, 0.1, 0.14);
        break;
      case 'doze':
      case 'cano2':
        this.noise(0.32, 2000, 0.5);
        this.tone(130, 45, 0.2, 0.2);
        break;
      case 'winchester':
        this.noise(0.45, 4200, 0.45);
        this.tone(220, 40, 0.25, 0.2);
        break;
      case 'missil':
        this.noise(0.5, 900, 0.5);
        break;
      case 'faca':
      case 'adaga':
      case 'espada':
      case 'katana':
      case 'machado':
      case 'martelo':
      case 'pe':
      case 'taco':
      case 'facao':
      case 'lanca':
      case 'foice':
      case 'soco':
      case 'corrente':
        this.noise(0.12, 1200, 0.14);
        break;
      case 'some':
        this.noise(0.18, 1800, 0.12);
        this.tone(520, 900, 0.1, 0.05, 'sine');
        break;
      case 'fall':
        this.noise(0.22, 520, 0.55);
        this.tone(105, 38, 0.2, 0.34, 'sine');
        setTimeout(() => this.noise(0.12, 900, 0.16), 110);
        break;
      case 'grunt':
        this.tone(rnd(190, 250), rnd(80, 105), 0.26, 0.13, 'sawtooth');
        this.noise(0.2, 1100, 0.1);
        break;
      case 'heal':
        [520, 780, 1170].forEach((f, i) => setTimeout(() => this.tone(f, f * 1.05, 0.16, 0.1, 'sine'), i * 55));
        break;
      case 'boom':
        this.noise(0.6, 700, 0.8);
        this.tone(90, 30, 0.5, 0.35, 'sine');
        break;
      case 'hit':
        this.tone(900, 700, 0.05, 0.07, 'sine');
        break;
      case 'head':
        this.tone(1500, 1100, 0.09, 0.12, 'sine');
        break;
      case 'hurt':
        this.tone(170, 70, 0.18, 0.2, 'sawtooth');
        break;
      case 'coin':
        this.tone(1100, 1700, 0.09, 0.06, 'sine');
        break;
      case 'item':
        this.tone(520, 1040, 0.22, 0.1, 'triangle');
        break;
      case 'reload':
        this.noise(0.06, 2600, 0.14);
        break;
      case 'chest':
        this.tone(300, 900, 0.3, 0.1, 'triangle');
        break;
      case 'jump':
        this.tone(240, 420, 0.1, 0.05, 'sine');
        break;
      case 'enemy':
        this.noise(0.1, 1700, 0.1);
        break;
      case 'empty':
        this.tone(200, 180, 0.04, 0.06);
        break;
      case 'win':
        [520, 660, 780, 1040].forEach((f, i) => setTimeout(() => this.tone(f, f, 0.22, 0.09, 'triangle'), i * 110));
    }
  },
};
