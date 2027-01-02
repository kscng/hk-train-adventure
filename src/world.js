// Shared pieces: paths, swept geometry, and the real Hong Kong terrain and buildings.
import * as ALL from '../vendor/three.module.js'
// Light graphics for slow devices: chosen on the home screen (save.lite), otherwise guessed for small phones and tablets; main.js also turns it on when the game is measured to be slow.
const old = () => { try { return JSON.parse(localStorage.getItem('hk-train') || '{}').lite } catch { } }
export const LITE = !!(globalThis.localStorage && (old() ?? (matchMedia('(pointer:coarse)').matches && ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4))))
// Every module takes THREE from here, so the light version swaps in simple shading and rounder-than-needed shapes with fewer sides, all in one place.
const few = (n, min) => n <= min ? n : Math.max(min, Math.round(n * .6))
export const THREE = !LITE ? ALL : { ...ALL,
  MeshStandardMaterial: class extends ALL.MeshLambertMaterial { constructor({ roughness, metalness, roughnessMap, metalnessMap, envMap, envMapIntensity, ...o } = {}) { super(o) } },
  SphereGeometry: class extends ALL.SphereGeometry { constructor(r, w = 32, h = 16, ...a) { super(r, few(w, 7), few(h, 5), ...a) } },
  CylinderGeometry: class extends ALL.CylinderGeometry { constructor(a, b, h, n = 32, ...o) { super(a, b, h, few(n, 8), ...o) } },
  TorusGeometry: class extends ALL.TorusGeometry { constructor(r, t, a = 12, b = 48, ...o) { super(r, t, few(a, 5), few(b, 12), ...o) } },
  LatheGeometry: class extends ALL.LatheGeometry { constructor(p, n = 12, ...o) { super(p, few(n, 8), ...o) } },
  ExtrudeGeometry: class extends ALL.ExtrudeGeometry { constructor(s, o = {}) { super(s, { ...o, curveSegments: few(o.curveSegments ?? 12, 4), bevelSegments: Math.min(o.bevelSegments ?? 3, 1) }) } }
}
// Hides things too small to notice from where you are. Uses layers, so it never fights with code that sets .visible.
export function thin(root, cam) {
  const c = new THREE.Vector3(), s = new THREE.Vector3()
  root.traverse(o => { if (!(o.isMesh || o.isSprite) || !o.frustumCulled) return; if (o.isInstancedMesh ? !o.boundingSphere : o.isMesh && !o.geometry.boundingSphere) (o.isInstancedMesh ? o : o.geometry).computeBoundingSphere(); const b = o.isInstancedMesh ? o.boundingSphere : o.isMesh ? o.geometry.boundingSphere : { center: s.set(0, 0, 0), radius: 1 }; c.copy(b.center).applyMatrix4(o.matrixWorld); const r = b.radius * o.matrixWorld.getMaxScaleOnAxis(); o.layers.mask = c.distanceTo(cam) - r < 25 + r * 45 ? 1 : 0 })
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }
export const lambert = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o })
export function part(parent, geo, color, x = 0, y = 0, z = 0, o) {
  const m = new THREE.Mesh(geo, color.isMaterial ? color : lambert(color, o)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m
}
export function dispose(root) {
  root.removeFromParent()
  root.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m && !m.keep) { m.map?.dispose(); m.dispose() }; o.isInstancedMesh && o.dispose() })
}

// A line through space, sampled every `step` metres; at(s) also works past the ends.
export class Path {
  constructor(x, y, z, step, loop = false) { Object.assign(this, { x, y, z, step, loop, n: x.length, len: (x.length - (loop ? 0 : 1)) * step }) }
  static from(p, yOf, step, loop) {       // p: flat [x, z, …]
    const v = []; for (let i = 0; i < p.length; i += 2) v.push(new THREE.Vector3(p[i], 0, p[i + 1]))
    if (loop && v[0].distanceTo(v.at(-1)) < 1) v.pop()
    const c = new THREE.CatmullRomCurve3(v, loop, 'centripetal'); c.arcLengthDivisions = v.length * 12
    const n = Math.max(4, Math.round(c.getLength() / step)), q = c.getSpacedPoints(n); if (loop) q.pop()
    return new Path(q.map(a => a.x), q.map(a => yOf(a.x, a.z)), q.map(a => a.z), c.getLength() / n, loop)
  }
  pos(s, out = new THREE.Vector3()) {
    let f = s / this.step, i
    if (this.loop) { f = ((f % this.n) + this.n) % this.n; i = Math.floor(f) } else i = clamp(Math.floor(f), 0, this.n - 2)
    const j = (i + 1) % this.n, k = f - i, { x, y, z } = this
    return out.set(x[i] + (x[j] - x[i]) * k, y[i] + (y[j] - y[i]) * k, z[i] + (z[j] - z[i]) * k)
  }
  dir(s, out = new THREE.Vector3(), e = this.step) { return out.copy(this.pos(s + e, _a)).sub(this.pos(s - e, _b)).normalize() }
  // Stand `obj` on the line at s, facing along it (an object's front is -z).
  place(obj, s, way = 1, lift = 0, roll = 0) {
    this.pos(s, obj.position); obj.position.y += lift; this.dir(s, _c).multiplyScalar(way)
    obj.rotation.set(Math.asin(clamp(_c.y, -1, 1)), Math.atan2(-_c.x, -_c.z), roll, 'YXZ')
  }
  smoothY(r) {
    const { y, n } = this, o = new Float64Array(n)
    for (let i = 0; i < n; i++) { let a = 0, w = 0; for (let k = -r; k <= r; k++) { const j = this.loop ? (i + k + n * 9) % n : clamp(i + k, 0, n - 1), q = r + 1 - Math.abs(k); a += y[j] * q; w += q } o[i] = a / w }
    this.y = Array.from(o); return this
  }
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3()

// Pulls a cross-section [[right, up], …] along the path; split into pieces so far ones are culled.
export function sweep(parent, path, s0, s1, ds, section, mat, { close = false, piece = 800 } = {}) {
  for (let a = s0; a < s1 - .01; a += piece) {
    const b = Math.min(s1, a + piece), n = Math.max(1, Math.round((b - a) / ds)), o = path.pos(a), rows = [], m = section.length
    for (let i = 0; i <= n; i++) {
      const s = a + (b - a) * i / n, p = path.pos(s).sub(o), d = path.dir(s), l = Math.hypot(d.x, d.z) || 1
      rows.push(section.map(([r, u]) => [p.x - d.z / l * r, p.y + u, p.z + d.x / l * r]))
    }
    const v = []
    for (let i = 0; i < n; i++) for (let j = 0; j < (close ? m : m - 1); j++) {
      const k = (j + 1) % m, A = rows[i][j], B = rows[i][k], C = rows[i + 1][k], D = rows[i + 1][j]; v.push(...A, ...B, ...C, ...A, ...C, ...D)
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals()
    const mesh = new THREE.Mesh(g, mat); mesh.position.copy(o); mesh.receiveShadow = true; parent.add(mesh)
  }
}
export function sign(lines, { bg = '#fff', fg = '#1b2733', w = 512, h = 128, bar } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true })
  g.fillStyle = bg; g.fillRect(0, 0, w, h); if (bar) { g.fillStyle = bar; g.fillRect(0, h - 14, w, 14) }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'
  const use = lines.filter(Boolean), room = h - (bar ? 14 : 0)
  use.forEach((t, i) => { let z = room / use.length * .72; do g.font = `700 ${z}px "Avenir Next","PingFang HK",sans-serif`; while (g.measureText(t).width > w * .93 && (z -= 3) > 9); g.fillText(t, w / 2, room * (i + .5) / use.length) })
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
}

// Window rows drawn on box buildings in the shader.
function windows(mat) {
  mat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; varying vec3 vO;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vO = normal; vL = position;
      #ifdef USE_INSTANCING
        vL *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      #endif`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; varying vec3 vO;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      if (abs(vO.y) < .5) {
        vec2 g = vec2((abs(vO.x) > .5 ? vL.z : vL.x) / 3.4, vL.y / 3.1), f = fract(g);
        float w = step(.2, f.x) * step(f.x, .8) * step(.3, f.y) * step(f.y, .82);
        diffuseColor.rgb = mix(diffuseColor.rgb * .86, mix(diffuseColor.rgb, vec3(.27, .38, .47), w * .8), clamp(1.4 - max(fwidth(g.x), fwidth(g.y)) * 1.6, 0., 1.));
      }`)
  }
  mat.keep = true; return mat
}
const WALLS = ['#f3e7d3', '#e8d5c4', '#f0c9b0', '#d9e3e8', '#cfe0d6', '#f5dfa8', '#e7c6c6', '#d3d6e6', '#f7f3ea', '#c9d8e6', '#e3b9a0', '#dfe6cf'].map(c => new THREE.Color(c))

export class City {
  async load() {
    const get = (f, k) => fetch('data/' + f).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r[k]() })
    const [t, h, b] = await Promise.all([get('terrain.json', 'json'), get('terrain.bin', 'arrayBuffer'), get('buildings.bin', 'arrayBuffer')])
    Object.assign(this, t); this.hgt = new Int16Array(h); this.b = new Int16Array(b); this.cells = new Map(); this.town = new Uint16Array(this.w * this.h)
    for (let i = 0; i < this.b.length; i += 7) {
      const x = this.b[i] * 2, z = this.b[i + 1] * 2, k = Math.floor(x / 800) + ',' + Math.floor(z / 800)
      this.cells.has(k) || this.cells.set(k, []); this.cells.get(k).push(i)
      this.town[Math.round((z - this.z0) / this.step) * this.w + Math.round((x - this.x0) / this.step)]++
    }
    this.box = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0); this.walls = windows(lambert('#fff')); this.land = lambert('#fff', { vertexColors: true }); this.land.keep = true
    return this
  }
  raw(i, j) { return this.hgt[clamp(j, 0, this.h - 1) * this.w + clamp(i, 0, this.w - 1)] / 10 }
  height(x, z) {
    const u = (x - this.x0) / this.step, v = (z - this.z0) / this.step, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j
    const p = this.raw(i + 1, j), q = this.raw(i, j + 1)          // the same two triangles the land is drawn with
    if (a + b < 1) { const o = this.raw(i, j); return o + a * (p - o) + b * (q - o) }
    const o = this.raw(i + 1, j + 1); return o + (1 - a) * (q - o) + (1 - b) * (p - o)
  }
  // A view of the city that fills in round a moving point. hole: a rectangle drawn by someone else. bare: one with no buildings.
  view(parent, { far = 3200, hole, bare } = {}) {
    const group = new THREE.Group(), made = new Map(), N = 24, size = N * this.step; parent.add(group)
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000).rotateX(-Math.PI / 2), lambert('#3fa7c9')); sea.position.y = .2; group.add(sea)
    const inside = (x, z, m) => hole && x > hole[0] + m && x < hole[2] - m && z > hole[1] + m && z < hole[3] - m
    const land = (ci, cj) => {
      const p = [], c = [], ix = [], col = new THREE.Color(), ox = this.x0 + ci * size, oz = this.z0 + cj * size
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
        const gi = ci * N + i, gj = cj * N + j, h = this.raw(gi, gj), x = ox + i * this.step, z = oz + j * this.step
        p.push(i * this.step, (h < .8 ? -8 : h) - (inside(x, z, 0) ? 30 : 0), j * this.step)
        const t = gi >= 0 && gj >= 0 && gi < this.w && gj < this.h ? this.town[gj * this.w + gi] : 0
        col.set(h < 2.5 ? '#d8cfae' : t > 2 ? '#bdbcae' : t ? '#a9bd8c' : h > 250 ? '#7fa35f' : '#8cb868').offsetHSL(0, 0, (hash(gi * 7 + gj * 131) - .5) * .04); c.push(col.r, col.g, col.b)
        if (i < N && j < N) { const a = j * (N + 1) + i; ix.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2) }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals()
      const m = new THREE.Mesh(g, this.land); m.position.set(ox, 0, oz); return m
    }
    const block = k => {
      const list = (this.cells.get(k) || []).filter(i => { const x = this.b[i] * 2, z = this.b[i + 1] * 2; return !inside(x, z, -10) && !(bare && x > bare[0] && x < bare[2] && z > bare[1] && z < bare[3]) }); if (!list.length) return null
      const m = new THREE.InstancedMesh(this.box, this.walls, list.length), o = new THREE.Object3D(), [cx, cz] = k.split(',').map(v => v * 800), b = this.b
      list.forEach((i, n) => {
        const base = b[i + 6] / 10 - 4; o.position.set(b[i] * 2 - cx, base, b[i + 1] * 2 - cz); o.rotation.y = -b[i + 4] / 1e4; o.scale.set(b[i + 2] / 2, b[i + 5] / 10 + 4, b[i + 3] / 2)
        o.updateMatrix(); m.setMatrixAt(n, o.matrix); m.setColorAt(n, WALLS[Math.floor(hash(i) * WALLS.length)])
      })
      m.position.set(cx, 0, cz); m.computeBoundingSphere(); return m
    }
    const drop = m => { if (!m) return; m.removeFromParent(); m.isInstancedMesh ? m.dispose() : m.geometry.dispose() }
    const update = (x, z, budget = 3) => {
      sea.position.x = x; sea.position.z = z; const want = []
      const ring = (cell, off, r, kind) => {
        for (let i = Math.floor((x - r - off[0]) / cell); i <= (x + r - off[0]) / cell; i++) for (let j = Math.floor((z - r - off[1]) / cell); j <= (z + r - off[1]) / cell; j++) {
          const d = Math.hypot((i + .5) * cell + off[0] - x, (j + .5) * cell + off[1] - z); if (d < r + cell * .5) want.push([d, kind + i + ',' + j, kind, i, j])
        }
      }
      ring(size, [this.x0, this.z0], far * 2, 'L'); ring(800, [0, 0], far, 'B'); want.sort((a, b) => a[0] - b[0])
      const keep = new Set(want.map(w => w[1]))
      for (const [k, m] of made) if (!keep.has(k)) { drop(m); made.delete(k) }
      for (const [, k, kind, i, j] of want) if (!made.has(k)) { const m = kind === 'L' ? land(i, j) : block(i + ',' + j); made.set(k, m); if (m) { group.add(m); if (--budget <= 0) break } }
    }
    return { group, update, dispose() { for (const m of made.values()) drop(m); sea.geometry.dispose(); group.removeFromParent() } }
  }
}
export function sky(scene, far) {
  scene.background = new THREE.Color('#a9dcf2'); scene.fog = new THREE.Fog('#bfe3f0', far * .35, far)
  const hemi = new THREE.HemisphereLight('#eaf6ff', '#a89f86', 1.9), sun = new THREE.DirectionalLight('#fff2d6', 2.3); sun.position.set(60, 110, 45); scene.add(hemi, sun, sun.target)
  return { hemi, sun }
}
// A little person, facing -z, about 1.8 m tall. leg: two legs, then two arms.
export function person(shirt, s, fine = 18) {
  const g = new THREE.Group(), leg = [], skin = '#dba983', hair = '#2b211d', jeans = '#3d5878', O = new THREE.SphereGeometry(1, fine, fine * .75 | 0), ball = (p, c, x, y, z, a, b, d) => { const m = part(p, O, c, x, y, z); m.scale.set(a, b, d); return m }
  for (const x of [-.1, .1]) { const p = new THREE.Group(); p.position.set(x, .86, 0); part(p, new THREE.CylinderGeometry(.095, .07, .78, 10), jeans, 0, -.38, 0); ball(p, '#f2f2f0', 0, -.8, -.05, .075, .06, .15); g.add(p); leg.push(p) }
  ball(g, jeans, 0, .88, 0, .2, .13, .14); part(g, new THREE.CylinderGeometry(.2, .18, .46, 14), shirt, 0, 1.12, 0).scale.z = .68; ball(g, shirt, 0, 1.34, 0, .215, .1, .145)
  for (const x of [-.245, .245]) { const p = new THREE.Group(); p.position.set(x, 1.35, 0); p.rotation.z = x * .35; part(p, new THREE.CapsuleGeometry(.062, .16, 4, 8), shirt, 0, -.1, 0); part(p, new THREE.CapsuleGeometry(.043, .36, 4, 8), skin, 0, -.34, 0); ball(p, skin, 0, -.58, 0, .05, .065, .05); g.add(p); leg.push(p) }
  part(g, new THREE.CylinderGeometry(.055, .065, .14, 8), skin, 0, 1.45, 0); ball(g, skin, 0, 1.62, 0, .125, .155, .14); ball(g, hair, 0, 1.66, .025, .14, .145, .15); ball(g, skin, 0, 1.6, -.135, .018, .025, .025); for (const x of [-.045, .045]) ball(g, '#1c1715', x, 1.635, -.125, .013, .017, .012)
  part(g, new THREE.CapsuleGeometry(.13, .16, 4, 10), '#c99432', 0, 1.15, .2).scale.z = .7; g.leg = leg; g.scale.setScalar(s); return g
}
