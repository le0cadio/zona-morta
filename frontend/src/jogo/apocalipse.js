// a selva vai virando um incêndio quando o Cavaleiro chega
const AP = {
  a: new T3.Color('#1d0b0a'),
  b: new T3.Color('#ff6a26'),
  f: new T3.Color('#6e2a16'),
  s: new T3.Color('#ff7a3a'),
  h: new T3.Color('#ffb089'),
};
function updApoc(dt) {
  if (!W.burn) return;
  W.ap = Math.min(1, (W.ap || 0) + dt / 14);
  const k = dt * 0.35;
  skyMat.uniforms.a.value.lerp(AP.a, k);
  skyMat.uniforms.b.value.lerp(AP.b, k);
  scene.fog.color.lerp(AP.f, k);
  sun.color.lerp(AP.s, k);
  hemi.color.lerp(AP.h, k);
  hemi.intensity += (0.42 - hemi.intensity) * k;
  scene.fog.far += (72 - scene.fog.far) * k;
  dust.visible = true;
  dust.material.color.set('#ff8a3a');
  if (time > (W.nf || 0) && (W.fires || []).length < 60) {
    W.nf = time + 0.45;
    const a = rnd(6.28),
      q = rnd(9, 34),
      x = clamp(P.x + Math.cos(a) * q, -W.hx + 3, W.hx - 3),
      z = clamp(P.z + Math.sin(a) * q, -W.hz + 3, W.hz - 3);
    if (!hits(W, x, 0.1, z, 0.5, 1)) addFire(x, z, rnd(10, 22));
  }
}
