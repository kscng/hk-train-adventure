// The Disneyland Resort line train, outside and inside, from photos.
// Star windows, star hand straps and little sea-animal statues stand in for the real train's characters.
import { THREE, part, hash } from './world.js'
import { canvasTex, collapse } from './nature.js'
const L = 22, FL = 1.05, TOP = 3.05, DOORS = [-7.6, 0, 7.6], STARS = [-5.55, -3.8, -2.05, 2.05, 3.8, 5.55], WY = 2.42, WR = .74
export const std = (color, roughness = .5, o) => new THREE.MeshStandardMaterial({ color, roughness, ...o })
const V2 = (x, y) => new THREE.Vector2(x, y)
// a chubby star with rounded tips
export function star(x, y, R, p = new THREE.Shape(), inner = .56) {
  const at = i => { const r = i % 2 ? R * inner : R, a = Math.PI / 2 + i * Math.PI / 5; return V2(x + Math.cos(a) * r, y + Math.sin(a) * r) }
  for (let i = 0; i < 10; i++) { const c = at(i), a = c.clone().lerp(at((i + 9) % 10), .32), b = c.clone().lerp(at((i + 1) % 10), .32); i ? p.lineTo(a.x, a.y) : p.moveTo(a.x, a.y); p.quadraticCurveTo(c.x, c.y, b.x, b.y) }
  p.closePath(); return p
}
const oval = (x, y, a, b, p = new THREE.Shape()) => (p.absellipse(x, y, a, b, 0, Math.PI * 2, false, 0), p)
const box = (x, y, w, h, p = new THREE.Shape()) => { p.moveTo(x - w / 2, y); p.lineTo(x + w / 2, y); p.lineTo(x + w / 2, y + h); p.lineTo(x - w / 2, y + h); p.closePath(); return p }
// a soft-edged block
export const soft = (w, h, d, r = .06) => { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); s.absarc(a - r, -b + r, r, Math.PI * 1.5, Math.PI * 2); return new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelSize: r, bevelThickness: r, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -d / 2 + r) }

export function trainMaterials() {
  const side = canvasTex(2048, 256, (c, w, h) => {
    const X = z => (z + 11) / 22 * w, Y = y => h - (y - .75) / 2.3 * h; c.fillStyle = '#f7f8f8'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e3f96'; c.fillRect(0, Y(1.27), w, h)
    for (const [color, lw, up] of [['#f2b632', 9, .1], ['#9fb8e2', 5, -.06], ['#f2b632', 4, -.2]]) { c.strokeStyle = color; c.lineWidth = lw; c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, Y(1.22 + up + Math.sin(x / w * Math.PI * 6) * .07)); c.stroke() }
    for (let i = 0; i < 60; i++) { c.fillStyle = '#ffffffb0'; c.fillRect(hash(i) * w, Y(1.02) + hash(i + 2) * 24, 3, 3) }
  })
  const coat = canvasTex(512, 512, (c, w) => { c.fillStyle = '#1f2f63'; c.fillRect(0, 0, w, w); for (let i = 0; i < 160; i++) { const s = 1 + hash(i) * 2.4; c.fillStyle = '#dfe8ff'; c.globalAlpha = .35 + hash(i + 1) * .6; c.fillRect(hash(i + 2) * w, hash(i + 3) * w, s, s) } c.globalAlpha = 1 }); coat.wrapS = coat.wrapT = THREE.RepeatWrapping
  const nose = canvasTex(1024, 1120, (c, w, h) => {
    const X = x => (x + 1.6) / 3.2 * w, Y = y => h - (y - .45) / 3.5 * h, poly = (p, f) => { c.beginPath(); p.forEach(([x, y]) => c.lineTo(X(x), Y(y))); c.closePath(); c.fillStyle = f; c.fill() }
    const U = (wide, low, f) => { c.beginPath(); c.moveTo(X(-wide), 0); c.lineTo(X(-wide), Y(2)); c.bezierCurveTo(X(-wide), Y(low - .02), X(-wide * .5), Y(low), X(0), Y(low)); c.bezierCurveTo(X(wide * .5), Y(low), X(wide), Y(low - .02), X(wide), Y(2)); c.lineTo(X(wide), 0); c.closePath(); c.fillStyle = f; c.fill() }
    c.fillStyle = '#f5f6f6'; c.fillRect(0, 0, w, h); c.fillStyle = '#223a86'; c.fillRect(0, Y(1.02), w, h); c.fillStyle = '#b9bec2'; c.fillRect(0, Y(.9), w, h); c.fillStyle = '#8b9196'; c.fillRect(0, Y(.7), w, 5)
    U(1.3, 1.16, '#f2b632'); U(1.2, 1.28, '#1d2c6e'); poly([[-1.02, 1.72], [1.02, 1.72], [.86, 1.46], [.4, 1.38], [-.4, 1.38], [-.86, 1.46]], '#b3202c')
    poly([[-.45, 1.84], [.45, 1.84], [.45, 3.08], [-.45, 3.08]], '#0c1320'); for (const s of [-1, 1]) poly([[s * .56, 1.84], [s * 1.04, 1.96], [s * 1.1, 2.95], [s * .56, 3.08]], '#0c1320')
    c.fillStyle = '#ffffff18'; for (const s of [-.8, 0, .8]) { c.beginPath(); c.moveTo(X(s - .2), Y(3)); c.lineTo(X(s + .1), Y(3)); c.lineTo(X(s - .05), Y(1.9)); c.lineTo(X(s - .25), Y(1.9)); c.fill() }
    c.strokeStyle = '#0b1433'; c.lineWidth = 5; for (const s of [-.51, .51]) { c.beginPath(); c.moveTo(X(s), Y(3.2)); c.lineTo(X(s), Y(1.2)); c.stroke() }
    for (const s of [-1, 1]) { c.fillStyle = '#18213c'; c.beginPath(); c.ellipse(X(s * 1.22), Y(1.36), 48, 40, 0, 0, 7); c.fill() }
  })
  return { side: std('#fff', .3, { map: side }), cove: std('#fff', .2, { map: coat, side: 2, emissive: '#1a2a5c', emissiveIntensity: .25 }), nose: std('#fff', .22, { map: nose }), blue: std('#24469c', .35), navy: std('#1a2244', .4), white: std('#f5f6f6', .35), cream: std('#f4efe3', .55, { emissive: '#f4efe3', emissiveIntensity: .16 }), silver: std('#cdd1d6', .35, { emissive: '#cdd1d6', emissiveIntensity: .14 }), rim: std('#12161d', .35), glass: std('#3a7f88', .08, { transparent: true, opacity: .4, side: 2, depthWrite: false }), clear: std('#dff0ee', .05, { transparent: true, opacity: .16, side: 2, depthWrite: false }),
    floor: std('#59626e', .6), seat: std('#2343a8', .9, { emissive: '#16308a', emissiveIntensity: .18 }), shell: std('#18224d', .35), steel: std('#c9ced3', .25, { metalness: .6 }), yellow: std('#f6c417', .4, { emissive: '#b98a00', emissiveIntensity: .2 }), red: std('#b3173a', .3), under: std('#333a41', .8), bronze: std('#8a5a35', .35, { metalness: .5, emissive: '#5a3318', emissiveIntensity: .35 }), glow: new THREE.MeshBasicMaterial({ color: '#fff3cf' }), warm: new THREE.MeshBasicMaterial({ color: '#e9bd80' }), head: new THREE.MeshBasicMaterial({ color: '#fffbe0' }), tail: new THREE.MeshBasicMaterial({ color: '#ff3b30' }) }
}
export const roof = (w = 1.5, y0 = TOP, h = .8) => [...Array(21).keys()].map(i => { const t = i / 20 * Math.PI, c = Math.cos(t), s = Math.sin(t); return V2(Math.sign(c) * Math.abs(c) ** .55 * w, y0 + s ** .8 * h) })

function statue(g, M, kind, x, y, z) {
  const f = new THREE.Group(), b = (x, y, z, a, h, d, r = 0) => { const m = part(f, new THREE.SphereGeometry(1, 14, 10), M.bronze, x, y, z); m.scale.set(a, h, d); m.rotation.z = r }
  part(f, new THREE.CylinderGeometry(.1, .14, .1, 16), M.rim, 0, .05, 0)
  if (kind === 0) { b(0, .25, 0, .09, .14, .08); b(0, .43, 0, .065, .065, .065); b(-.08, .42, 0, .05, .015, .02); for (const s of [-1, 1]) b(0, .26, s * .09, .03, .1, .015, .2) }       // penguin
  else if (kind === 1) { b(0, .3, 0, .06, .19, .06, .5); b(-.1, .47, 0, .055, .05, .05); b(-.17, .46, 0, .05, .018, .02); b(.07, .3, 0, .06, .015, .03, .9); b(.13, .14, 0, .03, .04, .09) }       // dolphin
  else { b(.02, .2, 0, .15, .08, .09, .3); b(-.1, .33, 0, .06, .1, .055, .3); b(-.13, .44, 0, .058, .052, .05); part(f, new THREE.SphereGeometry(.05, 12, 10), M.red, -.15, .54, 0); for (const s of [-1, 1]) b(-.07, .15, s * .1, .1, .015, .04) }       // seal with a ball
  f.position.set(x, y, z); f.rotation.y = x > 0 ? 0 : Math.PI; g.add(f)
}
// An object's front is -z. head: -1 = driving cab at the front, 1 = at the back, 0 = middle car. person: makes the passengers.
export function resortCar(M, head, n, person) {
  const g = new THREE.Group(), leaf = new THREE.Group(), cab = z => head && z * head > 0, end = head ? L / 2 - 1.35 : L / 2, far = L / 2
  const bar = (m, x0, y0, z0, x1, y1, z1, r = .018) => { const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), q = part(g, new THREE.CylinderGeometry(r, r, a.distanceTo(b), 8), m, ...a.clone().add(b).multiplyScalar(.5)); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize()) }
  const z0 = head < 0 ? -end : -far, z1 = head > 0 ? end : far
  // walls: k turns the sheet to face out (+1/-1 = which way it looks along x)
  const sheet = (k, x, mat) => { const lo = Math.min(-k * z0, -k * z1), hi = Math.max(-k * z0, -k * z1), s = new THREE.Shape([V2(lo, .75), V2(hi, .75), V2(hi, TOP), V2(lo, TOP)])
    for (const d of DOORS) s.holes.push(box(-k * d, FL, 1.44, 1.94, new THREE.Path())); for (const z of STARS) s.holes.push(star(-k * z, WY, WR, new THREE.Path()))
    const geo = new THREE.ShapeGeometry(s, 5), p = geo.attributes; for (let i = 0; i < p.position.count; i++) p.uv.setXY(i, (p.position.getX(i) + 11) / 22, (p.position.getY(i) - .75) / 2.3); part(g, geo, mat, x, 0, 0).rotation.y = k * Math.PI / 2 }
  const leaves = [[], []], rim = (shape, hole, m, x, y, z, k, to = g) => { shape.holes.push(hole); const q = part(to, new THREE.ExtrudeGeometry(shape, { depth: .15, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -.11), m, x, y, z); q.rotation.y = k * Math.PI / 2 }
  for (const k of [-1, 1]) {
    sheet(k, k * 1.5, M.side); sheet(-k, k * 1.41, M.cream)
    for (const z of STARS) { rim(star(0, 0, WR + .06), star(0, 0, WR - .03, new THREE.Path()), M.rim, k * 1.5, WY, z, k); part(g, new THREE.ShapeGeometry(star(0, 0, WR), 5), M.glass, k * 1.46, WY, z).rotation.y = Math.PI / 2 }
    for (const d of DOORS) { for (const e of [-.74, .74]) part(g, new THREE.BoxGeometry(.13, 2, .05), M.rim, k * 1.455, FL + 1, d + e); part(g, new THREE.BoxGeometry(.13, .06, 1.5), M.rim, k * 1.455, TOP - .04, d); part(g, new THREE.BoxGeometry(.1, .04, 1.44), M.yellow, k * 1.455, FL - .01, d) }
    for (const way of [-1, 1]) { const q = new THREE.Group(); for (const d of DOORS) { const s = box(0, 0, .71, 1.94); s.holes.push(oval(0, 1.28, .2, .42, new THREE.Path())); const z = d + way * .36; part(q, new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false, curveSegments: 12 }), M.white, k * 1.52, FL, z).rotation.y = k * Math.PI / 2; rim(oval(0, 1.28, .24, .46), oval(0, 1.28, .19, .41, new THREE.Path()), M.rim, k * 1.56, FL, z, k, q); part(q, new THREE.ShapeGeometry(oval(0, 1.28, .2, .42), 12), M.glass, k * 1.54, FL, z).rotation.y = Math.PI / 2 } const c = collapse(q); c.way = way; c.side = k; leaf.add(c) }
    // inside: blue sofas, statues in glass cases, lights
    for (const b of [-3.8, 3.8]) {
      part(g, soft(.52, .2, 4, .07), M.seat, k * 1.12, FL + .4, b); const back = part(g, soft(.16, .5, 4, .07), M.seat, k * 1.33, FL + .68, b); back.rotation.z = -k * .16; part(g, new THREE.BoxGeometry(.4, .3, 3.7), M.shell, k * 1.18, FL + .15, b)
      for (const e of [-1, 1]) { const a = part(g, soft(.56, .46, .12, .05), M.shell, k * 1.12, FL + .56, b + e * 2.06); a.rotation.y = -k * e * .2; const s = part(g, new THREE.TorusGeometry(.13, .022, 8, 14, Math.PI), M.yellow, k * 1.05, FL + .78, b + e * 2.06); s.rotation.y = Math.PI / 2 }
      const z = b > 0 ? 6.5 : -6.5; part(g, new THREE.CylinderGeometry(.19, .22, .85, 18), M.cream, k * 1.2, FL + .42, z); part(g, new THREE.CylinderGeometry(.19, .19, .78, 18, 1, true), M.clear, k * 1.2, FL + 1.24, z); part(g, new THREE.PlaneGeometry(.34, .76), M.warm, k * 1.385, FL + 1.24, z).rotation.y = -k * Math.PI / 2; part(g, new THREE.CylinderGeometry(.19, .19, .34, 18), M.cream, k * 1.2, FL + 1.8, z); statue(g, M, Math.abs(n + (b > 0) + (k > 0) * 2) % 3, k * 1.19, FL + .85, z)
    }
    const cove = new THREE.PlaneGeometry(1, 1), { uv, position: q4 } = cove.attributes; [[.84, 3.45, z0], [.84, 3.45, z1], [1.42, 2.96, z0], [1.42, 2.96, z1]].forEach(([x, y, z], i) => { q4.setXYZ(i, k * x, y, z); uv.setX(i, uv.getX(i) * 20) }); cove.computeVertexNormals(); part(g, cove, M.cove)
    for (let z = z0 + 1.2; z < z1 - .6; z += 2.1) { const l = part(g, soft(.2, .05, 1.35, .02), M.glow, k * .74, 3.42, z); l.rotation.z = k * .3; const q = part(g, soft(.16, .04, .95, .015), M.glow, k * 1.36, 2.98, z + 1); q.rotation.z = k * .7 }
  }
  const mid = (z0 + z1) / 2, len = z1 - z0; part(g, new THREE.BoxGeometry(1.7, .03, len), M.silver, 0, 3.46, mid); part(g, new THREE.BoxGeometry(2.96, .1, len), M.floor, 0, FL - .05, mid); part(g, new THREE.BoxGeometry(2.8, .3, len - .4), M.under, 0, .62, mid)
  part(g, new THREE.ExtrudeGeometry(new THREE.Shape([...roof(), ...roof(1.45, TOP, .74).reverse()]), { depth: len, bevelEnabled: false }).translate(0, 0, z0), M.blue); for (const z of [-5, 5]) { part(g, soft(1.7, .22, 3.6, .08), M.blue, 0, 3.9, z); for (const e of [-.8, .8]) part(g, new THREE.BoxGeometry(1.1, .03, 1.1), M.navy, 0, 4.02, z + e) }
  for (const z of [-7, 7]) { part(g, new THREE.BoxGeometry(2, .4, 3.2), M.under, 0, .4, z); for (const e of [-1, 1]) for (const x of [-.75, .75]) { const w = part(g, new THREE.CylinderGeometry(.42, .42, .12, 20), M.under, x, .4, z + e * 1.1); w.rotation.z = Math.PI / 2 } }
  // overhead rail, star straps and poles
  bar(M.steel, 0, 3.12, z0 + .5, 0, 3.12, z1 - .5, .024); for (let z = -8.6, i = 0; z < 6.5; z += .78, i++) { if (DOORS.some(d => Math.abs(z - d) < .2)) continue; part(g, new THREE.SphereGeometry(.05, 10, 8), M.red, 0, 3.1, z); part(g, new THREE.BoxGeometry(.04, .26, .012), M.yellow, 0, 2.94, z); part(g, new THREE.TorusGeometry(.1, .017, 8, 22), M.rim, 0, 2.72, z); for (const s of [-1, 1]) part(g, new THREE.ExtrudeGeometry(star(0, 0, .068), { depth: .022, bevelEnabled: false, curveSegments: 3 }), M.rim, s * .115, 2.825, z - .011).rotation.z = -s * .4 }
  for (const z of DOORS) { bar(M.steel, 0, FL + 1, z, 0, 3.46, z, .02); bar(M.yellow, 0, FL, z, 0, FL + 1.1, z, .024) } for (const z of [-6.05, 6.05, -1.55, 1.55]) for (const x of [-.86, .86]) bar(M.steel, x, FL + .5, z, x, 3.42, z)
  for (const e of [-1, 1]) { const z = e < 0 ? z0 : z1; if (cab(e)) { part(g, new THREE.BoxGeometry(2.9, 2.4, .08), M.cream, 0, FL + 1.2, z - e * .1); part(g, new THREE.BoxGeometry(.8, 1.9, .05), M.silver, 0, FL + .96, z - e * .15); part(g, new THREE.BoxGeometry(.4, .6, .03), M.rim, 0, FL + 1.4, z - e * .18); continue }
    for (const x of [-1, 1]) { part(g, new THREE.BoxGeometry(.82, 2.35, .08), M.cream, x * 1.07, FL + 1.18, z - e * .05); part(g, new THREE.BoxGeometry(.07, 2.1, .6), M.under, x * .7, FL + 1.05, z + e * .25) } part(g, new THREE.BoxGeometry(1.4, .36, .08), M.cream, 0, FL + 2.24, z - e * .05); part(g, new THREE.BoxGeometry(1.47, .07, .6), M.under, 0, FL + 2.1, z + e * .25); part(g, new THREE.BoxGeometry(1.4, .07, .6), M.under, 0, FL - .03, z + e * .25) }
  if (head) {        // the rounded blue nose
    const edge = [...roof(), V2(-1.5, 2), V2(-1.5, 1.2), V2(-1.47, .8), V2(-1.25, .58), V2(0, .55), V2(1.25, .58), V2(1.47, .8), V2(1.5, 1.2), V2(1.5, 2)], N = edge.length, cy = 2.05, p = [], uv = [], ix = [], R = 16
    for (let k = 0; k <= R; k++) { const a = Math.min(1, k / 9) * Math.PI / 2, s = k <= 9 ? 1 - .17 * (1 - Math.cos(a)) : .83 * (1 - (k - 9) / (R - 9)), z = k <= 9 ? -Math.sin(a) * 1.15 : -1.15 - .3 * (1 - (s / .83) ** 2); for (const v of edge) { const x = v.x * s, y = cy + (v.y - cy) * s; p.push(x, y, z); uv.push((x + 1.6) / 3.2, (y - .45) / 3.5) } }
    for (let k = 0; k < R; k++) for (let i = 0; i < N; i++) { const a = k * N + i, b = k * N + (i + 1) % N; ix.push(a, a + N, b, b, a + N, b + N) }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals()
    const f = new THREE.Group(); part(f, q, M.nose); for (const s of [-1, 1]) for (const [dx, m] of [[.07, head < 0 ? M.head : M.tail], [-.1, M.steel]]) { const l = part(f, new THREE.SphereGeometry(.075, 14, 10), m, s * (1.12 + dx), 1.36, -1.2); l.scale.z = .5 } part(f, soft(2.3, .26, .3, .1), M.steel, 0, .68, -1.15); part(f, new THREE.BoxGeometry(.3, .2, .7), M.under, 0, .5, -1.3)
    f.position.z = head * end; if (head > 0) f.rotation.y = Math.PI; g.add(f)
  }
  if (!head && person) for (const [x, z, c, s] of [[1, -4.9, '#e0533d', 1], [1, -4.2, '#f0c33c', .7], [-1, -2.7, '#3c7fc0', 1], [-1, 3.1, '#5aa469', 1], [-1, 4, '#b56bb0', .7], [1, 4.8, '#e8e6df', 1]].filter((_, i) => hash(i + n * 7) < .8)) {
    const p = person(c, s, 9); for (const l of p.leg.slice(0, 2)) { l.children[1].removeFromParent(); part(p, new THREE.SphereGeometry(1, 10, 8), '#f2f2f0', l.position.x, .42, -.47).scale.set(.06, .05, .12); l.rotation.x = Math.PI / 2; l.scale.set(1, .55, 1); const q = part(p, new THREE.CylinderGeometry(.06, .05, .42, 8), '#3d5878', l.position.x, .64, -.42); q.rotation.x = 0 } for (const a of p.leg.slice(2)) a.rotation.x = .6
    p.position.set(x * 1.08, FL + .5 - .76 * s, z); p.rotation.y = x * Math.PI / 2; g.add(p)
  }
  const out = collapse(g); out.add(leaf); out.traverse(o => { if (o.isMesh) o.castShadow = !o.material.transparent }); out.leaf = leaf; return out
}
export const openDoors = (car, side, k) => { for (const l of car.leaf.children) l.position.z = l.side === side ? l.way * .69 * k : 0 }
