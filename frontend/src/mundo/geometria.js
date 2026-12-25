// Geometria low poly, personagens e geração de mapas
const T3 = THREE,
  rnd = (a = 1, b) => (b === undefined ? RND() * a : a + RND() * (b - a)),
  pick = a => a[(RND() * a.length) | 0],
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// luz de borda: separa as silhuetas do fundo
const rim = m => {
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <output_fragment>',
      'float rimF=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);outgoingLight+=rimF*.16*vec3(.85,.94,1.)*(.4+diffuseColor.rgb);\n#include <output_fragment>',
    );
  };
  return m;
};
const mats = {};
const mat = (c, o) => {
  c = tom(c);
  const k = c + (o ? JSON.stringify(o) : '');
  return mats[k] || (mats[k] = rim(new T3.MeshLambertMaterial(Object.assign({ color: c, flatShading: true }, o))));
};
const glow = (c, op = 1) => {
  const k = 'g' + c + op;
  return (
    mats[k] ||
    (mats[k] = new T3.MeshBasicMaterial({
      color: c,
      transparent: op < 1,
      opacity: op,
      depthWrite: op >= 1,
      side: T3.DoubleSide,
    }))
  );
};
// inimigos do mundo 2: clareiam com a distância, para não sumirem no chão escuro
const claroLonge = m => {
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <output_fragment>',
      'float rimE=pow(1.-saturate(dot(normalize(vViewPosition),normal)),2.);float lonE=smoothstep(3.,16.,length(vViewPosition));outgoingLight+=vec3(1.,.93,.78)*(rimE*.2*(.5+diffuseColor.rgb)+lonE*(.09+diffuseColor.rgb*.42));\n#include <output_fragment>',
    );
  };
  m.customProgramCacheKey = () => 'claroLonge';
  return m;
};
// só onde o chão é escuro; em chão claro o inimigo escuro já se destaca
const CLARO_LONGE = new Set(['deserto', 'selva', 'neve', 'pantano']);
const VCE = claroLonge(new T3.MeshLambertMaterial({ vertexColors: true }));
const VC = rim(new T3.MeshLambertMaterial({ vertexColors: true })),
  CLOUD = new T3.MeshLambertMaterial({ vertexColors: true, fog: false, emissive: '#8fa6b5', emissiveIntensity: 0.45 });
const flat = g => {
  const q = g.index ? g.toNonIndexed() : g;
  q.computeVertexNormals();
  return q;
};
function bevel(b = 0.09) {
  const p = [],
    h = 0.5,
    q = 0.5 - b,
    V = (s, a) => s.map((v, i) => v * (i === a ? h : q)),
    T = (...t) => {
      const [a, b, c] = t,
        u = b.map((v, i) => v - a[i]),
        v = c.map((x, i) => x - a[i]),
        n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
        o = n[0] * (a[0] + b[0] + c[0]) + n[1] * (a[1] + b[1] + c[1]) + n[2] * (a[2] + b[2] + c[2]);
      p.push(...a, ...(o > 0 ? b : c), ...(o > 0 ? c : b));
    },
    Q = (a, b, c, d) => {
      T(a, b, c);
      T(a, c, d);
    };
  for (let a = 0; a < 3; a++) {
    const u = (a + 1) % 3,
      v = (a + 2) % 3;
    for (const s of [-1, 1]) {
      const k = (x, y) => {
        const r = [0, 0, 0];
        r[a] = s;
        r[u] = x;
        r[v] = y;
        return V(r, a);
      };
      Q(k(-1, -1), k(1, -1), k(1, 1), k(-1, 1));
      for (const t of [-1, 1]) {
        const e = (z, ax) => {
          const r = [0, 0, 0];
          r[a] = s;
          r[u] = t;
          r[v] = z;
          return V(r, ax);
        };
        Q(e(-1, a), e(1, a), e(1, u), e(-1, u));
      }
    }
  }
  for (const x of [-1, 1])
    for (const y of [-1, 1]) for (const z of [-1, 1]) T(V([x, y, z], 0), V([x, y, z], 1), V([x, y, z], 2));
  const g = new T3.BufferGeometry();
  g.setAttribute('position', new T3.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}
const G = {
  bev: bevel(),
  tuft: flat(new T3.ConeGeometry(0.5, 1, 3, 1, true)),
  box: flat(new T3.BoxGeometry(1, 1, 1)),
  cyl: flat(new T3.CylinderGeometry(0.5, 0.5, 1, 8)),
  cone: flat(new T3.ConeGeometry(0.5, 1, 7)),
  rock: flat(new T3.IcosahedronGeometry(0.5, 0)),
  ball: flat(new T3.IcosahedronGeometry(0.5, 1)),
  torus: flat(new T3.TorusGeometry(1, 0.14, 6, 16)),
  disc: new T3.CircleGeometry(1, 20),
};
const shared = new Set(Object.values(G));
const _m = new T3.Matrix4(),
  _q = new T3.Quaternion(),
  _e = new T3.Euler(),
  _p = new T3.Vector3(),
  _s = new T3.Vector3(),
  _a = new T3.Vector3(),
  _b = new T3.Vector3(),
  _c = new T3.Vector3(),
  _col = new T3.Color();
class Bld {
  // junta tudo que é estático numa malha só
  constructor(ao = true) {
    this.ao = ao;
    this.p = [];
    this.n = [];
    this.c = [];
  }
  add(g, x, y, z, sx, sy, sz, col, rx = 0, ry = 0, rz = 0, jit = 0.05) {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
    const a = g.attributes.position;
    _col.set(tom(col));
    for (let i = 0; i < a.count; i += 3) {
      _a.fromBufferAttribute(a, i).applyMatrix4(_m);
      _b.fromBufferAttribute(a, i + 1).applyMatrix4(_m);
      _c.fromBufferAttribute(a, i + 2).applyMatrix4(_m);
      this.p.push(_a.x, _a.y, _a.z, _b.x, _b.y, _b.z, _c.x, _c.y, _c.z);
      _b.sub(_a);
      _c.sub(_a);
      _b.cross(_c).normalize();
      const j = 1 + (((((i / 6) | 0) * 7919 + this.p.length) % 11) / 11 - 0.5) * jit;
      const L = this.p.length;
      for (let k = 0; k < 3; k++) {
        const y = this.p[L - 8 + k * 3],
          f = j * (this.ao && Math.abs(_b.y) < 0.75 && y > -0.2 ? 0.66 + 0.34 * Math.min(1, Math.max(0, y) / 1.7) : 1);
        this.n.push(_b.x, _b.y, _b.z);
        this.c.push(_col.r * f, _col.g * f, _col.b * f);
      }
    }
  }
  box(x, y, z, w, h, d, col, ry = 0) {
    this.add(G.box, x, y + h / 2, z, w, h, d, col, 0, ry, 0);
  }
  mesh(cast = true, mt = VC) {
    const g = new T3.BufferGeometry();
    for (const [k, v] of [
      ['position', this.p],
      ['normal', this.n],
      ['color', this.c],
    ])
      g.setAttribute(k, new T3.Float32BufferAttribute(v, 3));
    const m = new T3.Mesh(g, mt);
    m.castShadow = cast;
    m.receiveShadow = true;
    return m;
  }
}
const part = (p, g, c, x, y, z, sx, sy, sz, o) => {
  const m = new T3.Mesh(g, typeof c === 'string' ? mat(c) : c);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  p.add(m);
  if (o) m.rotation.set(...o);
  return m;
};

// junta as peças soltas de um grupo numa malha: menos chamadas de desenho
function bake(g, ao = false) {
  const b = new Bld(ao);
  for (const m of g.children.slice()) {
    if (!m.isMesh || m.userData.keep || m.material.type !== 'MeshLambertMaterial' || m.material.vertexColors) continue;
    const e = m.rotation,
      p = m.position,
      s = m.scale;
    b.add(m.geometry, p.x, p.y, p.z, s.x, s.y, s.z, m.material.color, e.x, e.y, e.z, 0);
    g.remove(m);
  }
  if (b.p.length) g.add(b.mesh());
  return g;
}
const free3 = o =>
  o.traverse(m => {
    if (m.geometry && !shared.has(m.geometry)) m.geometry.dispose();
  });
