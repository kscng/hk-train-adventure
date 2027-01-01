// The city train, from photos of the South Island line: silver sides, a black face with a red U, bead headlights.
// A plain red disc stands in for the railway's own badge.
import { THREE, part } from './world.js'
import { canvasTex, collapse } from './nature.js'
import { std, soft, roof } from './resorttrain.js'
const L = 22, FL = 1.05, TOP = 3.05, DOORS = [-8, -4, 0, 4, 8], WINS = [-6, -2, 2, 6], V2 = (x, y) => new THREE.Vector2(x, y)
const box = (x, y, w, h, p = new THREE.Path(), r = .1) => { const a = x - w / 2, b = x + w / 2, t = y + h; p.moveTo(a + r, y); p.lineTo(b - r, y); p.quadraticCurveTo(b, y, b, y + r); p.lineTo(b, t - r); p.quadraticCurveTo(b, t, b - r, t); p.lineTo(a + r, t); p.quadraticCurveTo(a, t, a, t - r); p.lineTo(a, y + r); p.quadraticCurveTo(a, y, a + r, y); return p }

// The face, drawn flat from the front. glow: only the parts that shine; back: red tail lights.
const face = (glow, back) => canvasTex(1024, 1120, (c, w, h) => {
  const u = w / 3.2, X = x => w / 2 + x * u, Y = y => h - (y - .45) * u, fill = f => { c.fillStyle = f; c.fill() }
  const U = (a, low) => { c.beginPath(); c.moveTo(X(-a), 0); c.lineTo(X(-a), Y(2.15)); c.bezierCurveTo(X(-a), Y(low + .25), X(-a * .72), Y(low + .02), X(0), Y(low)); c.bezierCurveTo(X(a * .72), Y(low + .02), X(a), Y(low + .25), X(a), Y(2.15)); c.lineTo(X(a), 0); c.closePath() }
  const pane = (pts, f) => { c.beginPath(); pts.forEach(([x, y]) => c.lineTo(X(x), Y(y))); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = f; c.stroke(); fill(f) }
  const dot = (x, y, r, f) => { c.beginPath(); c.arc(X(x), Y(y), r * u, 0, 7); fill(f) }
  c.fillStyle = glow ? '#000' : '#bcc3c9'; c.fillRect(0, 0, w, h)
  if (!glow) {
    c.fillStyle = '#a7afb6'; c.fillRect(0, Y(.95), w, h); U(1.37, 1.25); fill('#d31f30'); U(1.27, 1.42); fill('#14181c')
    c.strokeStyle = '#05070a'; c.lineWidth = 5; c.strokeRect(X(-.6), Y(3.3), 1.2 * u, 2.1 * u); c.fillStyle = '#15181b'; c.fillRect(X(-.62), Y(1.06), 1.24 * u, h)
    pane([[-.33, 2.35], [.33, 2.35], [.33, 3], [-.33, 3]], '#6f8795'); for (const s of [-1, 1]) { pane([[s * .7, 2.08], [s * 1.17, 2.08], [s * 1.19, 3.02], [s * .7, 3.06]], '#6f8795'); c.fillStyle = '#e7ebe8'; c.fillRect(X(s > 0 ? .7 : -1.17), Y(2.3), .47 * u, .22 * u) }
    c.fillStyle = '#ffffff30'; for (const x of [-.95, 0, .95]) { c.beginPath(); c.moveTo(X(x - .05), Y(3)); c.lineTo(X(x + .2), Y(3)); c.lineTo(X(x + .02), Y(2.36)); c.lineTo(X(x - .2), Y(2.36)); fill('#ffffff30') }
    c.strokeStyle = '#090b0d'; c.lineWidth = 7; for (const x of [-.78, .78]) { c.beginPath(); c.moveTo(X(x), Y(1.95)); c.lineTo(X(x * 1.12), Y(2.66)); c.stroke() }
    for (const s of [-1, 1]) pane([[s * .68, 1.62], [s * 1.02, 1.68], [s * 1.06, 1.84], [s * .74, 1.8]], '#2b3137'); dot(0, 1.62, .115, '#d31f30'); c.fillStyle = '#fff'; c.font = '700 46px "PingFang HK",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('港', X(0), Y(1.615)); c.fillStyle = '#2a0f08'; c.fillRect(X(.78), Y(3.3), .36 * u, .15 * u)
  }
  c.fillStyle = '#ff7a2a'; c.font = '700 44px Menlo,monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('006', X(.96), Y(3.22)); c.fillStyle = '#8c2f16'; c.fillRect(X(-.2), Y(3.42), .4 * u, .045 * u)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) dot(s * (.74 + i % 5 * .065), 1.71 + (i > 4) * .065 + i % 5 * .008, i ? .024 : .045, back ? '#5d6468' : '#fffdf0')
    if (back || !glow) { c.strokeStyle = back ? '#ff2b22' : '#8e1420'; c.lineWidth = 13; c.setLineDash([9, 5]); c.beginPath(); c.moveTo(X(s * .72), Y(1.5)); c.quadraticCurveTo(X(s * 1.08), Y(1.56), X(s * 1.2), Y(1.86)); c.stroke(); c.setLineDash([]) }
  }
})

export function cityMaterials() {
  const side = canvasTex(2048, 256, (c, w, h) => { const X = z => (z + 11) / 22 * w, Y = y => h - (y - .75) / 2.3 * h, bar = (y0, y1, f) => { c.fillStyle = f; c.fillRect(0, Y(y1), w, Y(y0) - Y(y1)) }
    bar(.75, 3.05, '#c3cad0'); bar(.75, .98, '#8f989f'); bar(1.3, 1.62, '#7d868d'); bar(2.9, 3.05, '#c9202f'); c.fillStyle = '#23292f'; for (const z of WINS) { c.beginPath(); c.roundRect(X(z - 1.16), Y(2.86), 2.32 / 22 * w, 1.0 / 2.3 * h, 12); c.fill() } for (const d of DOORS) c.fillRect(X(d - .8), Y(3.02), 1.6 / 22 * w, Y(.98) - Y(3.02)) })
  const nose = back => std('#fff', .25, { map: face(false, back), emissive: '#fff', emissiveMap: face(true, back) })
  return { side: std('#fff', .32, { map: side, metalness: .15 }), front: nose(false), back: nose(true), leaf: std('#aeb6bd', .35, { metalness: .15 }), glass: std('#22323c', .08, { transparent: true, opacity: .62, side: 2, depthWrite: false }), rim: std('#1b2025', .5), roof: std('#464c53', .6), dark: std('#2b3035', .8), cream: std('#edf0ee', .6, { emissive: '#edf0ee', emissiveIntensity: .25 }), floor: std('#7f868b', .7), seat: std('#c9ced2', .3, { metalness: .4 }), pole: std('#d9dde0', .25, { metalness: .5 }), red: std('#c9202f', .4), glow: new THREE.MeshBasicMaterial({ color: '#fff8e4' }) }
}

// An object's front is -z. head: -1 = driving cab at the front, 1 = at the back, 0 = middle car.
export function cityCar(M, head) {
  const g = new THREE.Group(), leaf = new THREE.Group(), far = L / 2, end = far - .9, z0 = head < 0 ? -end : -far, z1 = head > 0 ? end : far, len = z1 - z0, mid = (z0 + z1) / 2
  const bar = (m, a, b, r) => { a = new THREE.Vector3(...a); b = new THREE.Vector3(...b); const q = part(g, new THREE.CylinderGeometry(r, r, a.distanceTo(b), 8), m, ...a.clone().add(b).multiplyScalar(.5)); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize()) }
  for (const k of [-1, 1]) {
    for (const [f, x, m] of [[k, 1.5, M.side], [-k, 1.42, M.cream]]) {       // outside and inside walls, f = which way they look
      const a = Math.min(-f * z0, -f * z1), s = new THREE.Shape([V2(a, .75), V2(a + len, .75), V2(a + len, TOP), V2(a, TOP)]); for (const d of DOORS) s.holes.push(box(-f * d, FL, 1.4, 1.84)); for (const z of WINS) s.holes.push(box(-f * z, 1.94, 2.1, .84))
      const geo = new THREE.ShapeGeometry(s, 4), { position: p, uv } = geo.attributes; for (let i = 0; i < p.count; i++) uv.setXY(i, (11 - f * p.getX(i)) / 22, (p.getY(i) - .75) / 2.3); part(g, geo, m, k * x, 0, 0).rotation.y = f * Math.PI / 2
    }
    for (const z of WINS) { part(g, new THREE.PlaneGeometry(2.14, .88), M.glass, k * 1.47, 2.36, z).rotation.y = Math.PI / 2; part(g, soft(.42, .09, 2.3, .03), M.seat, k * 1.18, FL + .45, z); part(g, new THREE.BoxGeometry(.06, .4, 2.3), M.seat, k * 1.38, FL + .7, z); part(g, new THREE.BoxGeometry(.3, .34, 2), M.dark, k * 1.24, FL + .2, z) }
    for (const way of [-1, 1]) { const q = new THREE.Group(); for (const d of DOORS) { const s = box(0, 0, .7, 1.86, new THREE.Shape(), .02), z = d + way * .35; s.holes.push(box(0, .82, .46, .86)); part(q, new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }), M.leaf, k * 1.505, FL, z).rotation.y = k * Math.PI / 2; part(q, new THREE.PlaneGeometry(.48, .88), M.glass, k * 1.53, FL + 1.25, z).rotation.y = Math.PI / 2 } const c = collapse(q); c.way = way; c.side = k; leaf.add(c) }
    part(g, new THREE.BoxGeometry(.1, .025, len - 1), M.glow, k * .7, 3.3, mid)
  }
  for (const d of DOORS) bar(M.pole, [0, FL, d], [0, 3.3, d], .022)
  part(g, new THREE.BoxGeometry(2.84, .03, len), M.cream, 0, 3.33, mid); part(g, new THREE.BoxGeometry(2.96, .1, len), M.floor, 0, FL - .05, mid); part(g, new THREE.BoxGeometry(2.7, .36, len - .6), M.dark, 0, .6, mid)
  part(g, new THREE.ExtrudeGeometry(new THREE.Shape(roof()), { depth: len, bevelEnabled: false }).translate(0, 0, z0), M.roof); for (const z of [-5.5, 0, 5.5]) { part(g, soft(1.8, .2, 3.4, .07), M.roof, 0, 3.9, z); for (const e of [-.9, 0, .9]) part(g, new THREE.BoxGeometry(1.3, .03, .5), M.dark, 0, 4.01, z + e) }
  for (const z of [-7, 7]) { part(g, new THREE.BoxGeometry(2, .4, 3.2), M.dark, 0, .4, z); for (const e of [-1, 1]) for (const x of [-.75, .75]) part(g, new THREE.CylinderGeometry(.42, .42, .12, 18), M.dark, x, .4, z + e * 1.1).rotation.z = Math.PI / 2 }
  for (const e of [-1, 1]) if (head !== e) { part(g, new THREE.BoxGeometry(2.3, 2.5, .6), M.dark, 0, 2.2, e * (far + .2)); part(g, new THREE.BoxGeometry(2.8, 2.3, .06), M.cream, 0, 2.2, e * (far - .12)) }
  if (!head) { const y = 5.2; for (const x of [-.45, .45]) { bar(M.rim, [x, 4, -1.6], [x * .8, 4.65, -2.5], .03); bar(M.rim, [x * .8, 4.65, -2.5], [x * .6, y, -1.5], .025) } for (const z of [-1.62, -1.38]) bar(M.rim, [-.85, y, z], [.85, y, z], .03); part(g, new THREE.BoxGeometry(1.2, .12, 1.5), M.dark, 0, 4, -1.9) }
  if (head) {
    const edge = [...roof(), V2(-1.5, 2.2), V2(-1.5, 1.4), V2(-1.47, .95), V2(-1.32, .6), V2(-.6, .55), V2(.6, .55), V2(1.32, .6), V2(1.47, .95), V2(1.5, 1.4), V2(1.5, 2.2)], N = edge.length, cy = 2.1, p = [], uv = [], ix = [], R = 18, Q = 8
    for (let k = 0; k <= R; k++) { const a = Math.min(1, k / Q) * Math.PI / 2, t = Math.min(1, k / Q), s = k <= Q ? 1 - .09 * (1 - Math.cos(a)) : .91 * (1 - (k - Q) / (R - Q)), d = k <= Q ? Math.sin(a) * .62 : .62 + .26 * (1 - (s / .91) ** 2); for (const v of edge) { const x = v.x * s, y = cy + (v.y - cy) * s; p.push(x, y, -d + t * ((y - 1.4) * (y > 1.4 ? .13 : -.2))); uv.push((1.6 - x) / 3.2, (y - .45) / 3.5) } }
    for (let k = 0; k < R; k++) for (let i = 0; i < N; i++) { const a = k * N + i, b = k * N + (i + 1) % N; ix.push(a, a + N, b, b, a + N, b + N) }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals()
    const f = new THREE.Group(); part(f, q, head < 0 ? M.front : M.back); part(f, soft(.42, .3, .5, .06), M.rim, 0, .72, -.95); part(f, new THREE.BoxGeometry(.9, .1, .3), M.dark, 0, .5, -.7); f.position.z = head * end; if (head > 0) f.rotation.y = Math.PI; g.add(f); part(g, new THREE.BoxGeometry(2.8, 2.3, .06), M.cream, 0, 2.2, head * (end - .1))
  }
  const out = collapse(g); out.add(leaf); out.traverse(o => { if (o.isMesh) o.castShadow = !o.material.transparent }); out.leaf = leaf; return out
}

// White steel ribs over the open track, each carrying the overhead wire. at: list of distances along the path.
export function ribs(path, at) {
  const g = new THREE.Group(), one = new THREE.Group(), white = std('#eef0ea', .5), steel = std('#8b959d', .5), brown = std('#4a2f2a', .5), arch = (r, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const t = -.16 + i / n * (Math.PI + .32); return V2(Math.cos(t) * r, 3 + Math.sin(t) * r * .98) })
  part(one, new THREE.ExtrudeGeometry(new THREE.Shape([...arch(4.5), ...arch(4.12).reverse()]), { depth: .42, bevelEnabled: false }).translate(0, 0, -.21), white); for (const s of [-1, 1]) part(one, new THREE.BoxGeometry(.5, 2.4, .5), white, s * 4.2, 1.1, 0), part(one, new THREE.BoxGeometry(1.2, .4, .5), white, s * 3.75, .1, 0)
  part(one, new THREE.BoxGeometry(.16, 1.5, .16), steel, 1.3, 6.2, 0); part(one, new THREE.BoxGeometry(1.5, .07, .07), steel, .6, 5.62, 0); const i = part(one, new THREE.CylinderGeometry(.11, .11, .36, 10), brown, 1, 5.62, 0); i.rotation.z = Math.PI / 2; part(one, new THREE.BoxGeometry(.04, .3, .04), steel, 0, 5.5, 0)
  const o = new THREE.Object3D(); for (const q of collapse(one).children) { const m = new THREE.InstancedMesh(q.geometry, q.material, at.length); at.forEach((s, i) => { path.place(o, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m) }
  return g
}
