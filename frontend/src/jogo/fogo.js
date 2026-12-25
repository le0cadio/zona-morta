// ---------- fogo ----------
// Partículas macias: nascem amarelas, sobem, ficam laranja e vermelhas e viram fumaça. Uma chamada de desenho para tudo.
const FN = touch ? 420 : 760,
  FL = [];
let fogo = null,
  fi = 0,
  brasa,
  cinza;
const FMAX = 90,
  QMAX = 110;
function boot3f() {
  const g = new T3.BufferGeometry();
  for (const [k, n] of [
    ['position', 3],
    ['cor', 4],
    ['tam', 1],
  ])
    g.setAttribute(k, new T3.BufferAttribute(new Float32Array(FN * n), n).setUsage(T3.DynamicDrawUsage));
  for (let i = 0; i < FN; i++) FL.push({ t: 0 });
  fogo = new T3.Points(
    g,
    new T3.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T3.CustomBlending,
      blendEquation: T3.AddEquation,
      blendSrc: T3.OneFactor,
      blendDst: T3.OneMinusSrcAlphaFactor,
      uniforms: { h: { value: 600 } },
      vertexShader:
        'attribute vec4 cor;attribute float tam;uniform float h;varying vec4 c;void main(){c=cor;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(tam*h/max(.3,-m.z),h*.6);}',
      fragmentShader:
        'varying vec4 c;void main(){vec2 p=gl_PointCoord*2.-1.;p.x*=1.+max(0.,-p.y)*.7;float d=dot(p,p);if(d>1.)discard;float a=(1.-d);a*=a;gl_FragColor=vec4(c.rgb*a,c.a*a);}',
    }),
  );
  fogo.frustumCulled = false;
  fogo.renderOrder = 5;
  scene.add(fogo);
  const D = (c, o, b, n) => {
    const m = new T3.InstancedMesh(
      G.disc,
      new T3.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: b }),
      n,
    );
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };
  cinza = D('#0d0908', 0.4, T3.NormalBlending, QMAX);
  brasa = D('#ff5a14', 0.13, T3.AdditiveBlending, FMAX);
}
function flama(x, y, z, s = 1, fum = 0, vx = 0, vz = 0, vy) {
  const p = FL[(fi = (fi + 1) % FN)];
  p.x = x;
  p.y = y;
  p.z = z;
  p.s = s * rnd(0.75, 1.25);
  p.f = fum;
  p.l = p.t = fum === 2 ? rnd(0.05, 0.09) : fum ? rnd(1.6, 2.8) : rnd(0.45, 0.95);
  if (fum === 2) p.f = 0;
  p.vx = vx + rnd(-0.35, 0.35);
  p.vz = vz + rnd(-0.35, 0.35);
  p.vy = vy ?? (fum ? rnd(1.2, 2) : rnd(1.7, 3.4)) * Math.sqrt(s);
  p.w = rnd(6.28);
}
function queima(x, z, r) {
  const Q = W.queim || (W.queim = []);
  if (Q.length >= QMAX) Q.shift();
  Q.push([x, z, r * rnd(0.85, 1.2), rnd(6.28)]);
  W.qN = 1;
}
function addFire(x, z, life, s) {
  const F = W.fires || (W.fires = []);
  if (F.length >= FMAX) F.shift();
  F.push({ x, z, t: life, l: life, s: s || rnd(0.75, 1.35), p: rnd(6) });
  queima(x, z, 1.1);
}
function updFire(dt) {
  if (!fogo) boot3f();
  const F = W.fires || [],
    A = fogo.geometry.attributes,
    q = touch ? 0.6 : 1;
  fogo.material.uniforms.h.value = (innerHeight * R.getPixelRatio() * 0.62) / Math.tan(cam.fov * 0.00873);
  let perto = null,
    pd = 26;
  for (const f of F) {
    f.t -= dt;
    const d = Math.hypot(f.x - P.x, f.z - P.z);
    if (d < pd) {
      pd = d;
      perto = f;
    }
    if (d > 58) continue;
    const k = Math.min(1, f.t * 0.6, (f.l - f.t) * 2 + 0.2);
    if (RND() < dt * 26 * q * k * (F.length > 45 ? 0.6 : 1))
      flama(f.x + rnd(-0.5, 0.5) * f.s, 0.15, f.z + rnd(-0.5, 0.5) * f.s, f.s * k * rnd(0.8, 1.25));
    if (RND() < dt * 1.6 * q * k) flama(f.x, 1.4 * f.s, f.z, f.s * 1.3, 1);
  }
  W.fires = F.filter(f => f.t > 0);
  for (let i = 0; i < FN; i++) {
    const p = FL[i];
    if (p.t <= 0) {
      if (A.tam.array[i]) {
        A.tam.array[i] = 0;
      }
      continue;
    }
    p.t -= dt;
    const k = 1 - Math.max(0, p.t) / p.l;
    p.vy *= 1 - dt * 0.7;
    p.x += (p.vx + Math.sin(time * 7 + p.w) * 0.5) * dt;
    p.y += p.vy * dt;
    p.z += (p.vz + Math.cos(time * 6 + p.w) * 0.5) * dt;
    A.position.setXYZ(i, p.x, p.y, p.z);
    if (p.f) {
      const a = Math.sin(Math.min(1, k) * Math.PI) * 0.3;
      A.cor.setXYZW(i, 0.1 * a, 0.085 * a, 0.08 * a, a);
      A.tam.array[i] = p.s * (0.9 + k * 1.7);
    } else {
      const e = 1 - k,
        b = e * e * 0.9 + 0.1 * e;
      A.cor.setXYZW(
        i,
        1.25 * b * (1.1 - k * 0.35),
        (0.95 - k * 1.02 > 0 ? 0.95 - k * 1.02 : 0.02) * b,
        (0.42 - k * 1.3 > 0 ? 0.42 - k * 1.3 : 0) * b,
        b * 0.42,
      );
      A.tam.array[i] = p.s * (0.62 + Math.sin(Math.min(1, k * 1.4) * Math.PI) * 0.55);
    }
    if (p.t <= 0) A.tam.array[i] = 0;
  }
  A.position.needsUpdate = A.cor.needsUpdate = A.tam.needsUpdate = true;
  const flat = (m, i, x, y, z, r, a) => {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(-Math.PI / 2, 0, a)), _s.set(r, r, 1));
    m.setMatrixAt(i, _m);
  };
  for (let i = 0; i < FMAX; i++) {
    const f = W.fires[i];
    if (!f) {
      _m.makeScale(0, 0, 0);
      brasa.setMatrixAt(i, _m);
    } else flat(brasa, i, f.x, 0.07, f.z, 1.5 * f.s * Math.min(1, f.t) * (1 + Math.sin(time * 11 + f.p) * 0.12), 0);
  }
  brasa.instanceMatrix.needsUpdate = true;
  if (W.qN || cinza.W !== W) {
    cinza.W = W;
    W.qN = 0;
    const Q = W.queim || [];
    for (let i = 0; i < QMAX; i++) {
      const c = Q[i];
      if (!c) {
        _m.makeScale(0, 0, 0);
        cinza.setMatrixAt(i, _m);
      } else flat(cinza, i, c[0], 0.055, c[1], c[2], c[3]);
    }
    cinza.instanceMatrix.needsUpdate = true;
  }
  const cv = boss?.ty === 'cavaleiro' && !boss.dead && Math.hypot(boss.x - P.x, boss.z - P.z) < 24 ? boss : null,
    L = cv || perto;
  if (L) luz.position.set(L.x, cv ? 3 : 1.4, L.z);
  if (clar && (clar.t -= dt) > 0) {
    luz.position.set(clar.x, clar.y, clar.z);
    luz.intensity = 1.8 * clar.f;
  } else
    luz.intensity +=
      ((L ? 1.5 + Math.sin(time * 13) * 0.25 + Math.sin(time * 31) * 0.15 : 0) - luz.intensity) * Math.min(1, dt * 7);
  P.burn = (P.burn || 0) - dt;
  if (
    mode === 'play' &&
    P.burn < 0 &&
    P.y < 1.1 &&
    P.ride == null &&
    // fogo que acabou de nascer ainda não queima: dá tempo de sair de cima
    W.fires.some(f => f.l - f.t > 0.6 && Math.hypot(f.x - P.x, f.z - P.z) < 0.95 * f.s)
  ) {
    P.burn = 0.55;
    hurtP(5, P.x, P.z, 'fogo');
  }
}
