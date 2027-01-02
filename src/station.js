// The ticket gates, flower bank and brick railway station at the front of the park, built from two photos on the real map layout.
// Local frame: origin on the railway, x to the right as you walk in, z towards the visitor, y = 0 on the ground.
import { THREE, LITE, part, hash } from './world.js'
import { canvasTex, collapse, shadeTrees } from './nature.js'
import { sheet } from './plaza.js'
export const O = [367.7, -202.5]
const c0 = -.171, s0 = .985, Y = 8, DECK = 4, TUN = 30.5
export const std = (color, roughness = .7, o) => new THREE.MeshStandardMaterial({ color, roughness, ...o })
export const out = (x, z) => [O[0] + c0 * x + s0 * z, O[1] - s0 * x + c0 * z]
export const loc = (X, Z) => { const a = X - O[0], b = Z - O[1]; return [c0 * a - s0 * b, s0 * a + c0 * b] }
const front = x => 3.3 + 8.7 * (1 - (x / 27) ** 2)          // where the curved brick wall stands
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t) }
export const STATION = O, BOARD = out(0, -20)
export const railLand = land => (X, Z) => { const [x, z] = loc(X, Z), h = land(X, Z); return Math.abs(z) > 45 ? h : h + (Y + DECK - .1 - h) * smooth((105 - Math.abs(x)) / 65) }      // the railway climbs to the station deck
export const inTunnel = (X, Z) => { const [x, z] = loc(X, Z); return Math.abs(Math.abs(x) - TUN) < 3.4 && z > -12 && z < 3.5 }
export const noTree = (X, Z) => { const [x, z] = loc(X, Z); return (Math.abs(x) < 46 && z > -20 && z < 46) || (Math.abs(x) < 105 && Math.abs(z) < 16) || (Math.abs(x) < 42 && z > -71 && z < -10) || (x > -9 && x < 13 && z > -182 && z < -66) || (x / 24) ** 2 + ((z - 62) / 22) ** 2 < 1 }
export function takeStation(d) { d.buildings = d.buildings.filter(b => { let x = 0, z = 0; const n = b.p.length / 2; for (let i = 0; i < n * 2; i += 2) { x += b.p[i] / n; z += b.p[i + 1] / n } const [a, c] = loc(x, z); return b.n || Math.abs(a) > 20 || c < -18 || c > 42 }) }

// A box whose top can be smaller than its base: walls, hipped roofs, spires. Texture is in metres.
export function fr(g, m, x, y, z, w, h, d, w1 = w, d1 = d) {
  const q = (a, b, e) => [[-a / 2, e, b / 2], [a / 2, e, b / 2], [a / 2, e, -b / 2], [-a / 2, e, -b / 2]], A = q(w, d, 0), B = q(w1, d1, h), p = [], uv = [], put = (...v) => v.forEach(([P, s, t]) => { p.push(...P); uv.push(s, t) })
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, [l, l1, r] = i % 2 ? [d, d1, (w - w1) / 2] : [w, w1, (d - d1) / 2], H = Math.hypot(h, r), a = [A[i], -l / 2, 0], b = [A[j], l / 2, 0], c = [B[j], l1 / 2, H], e = [B[i], -l1 / 2, H]; put(a, b, c, a, c, e) }
  const t = B.map(v => [v, v[0], v[2]]); put(t[0], t[1], t[2], t[0], t[2], t[3]); const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.computeVertexNormals(); return part(g, G, m, x, y, z)
}
export const ext = (g, m, pts, depth, x, y, z) => part(g, new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth, bevelEnabled: false }), m, x, y, z)
export const archPts = (w, h, rise) => [[-w / 2, 0], [w / 2, 0], ...[...Array(13).keys()].map(i => { const a = i / 12 * Math.PI; return [Math.cos(a) * w / 2, h - rise + Math.sin(a) * rise] })]
export const cyl = (g, m, x, y, z, r0, r1, h, n = 10) => part(g, new THREE.CylinderGeometry(r1, r0, h, n), m, x, y + h / 2, z)
export const rep = (t, k) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(k, k); return t }

export function materials() {
  const brick = (a, b, mortar) => rep(canvasTex(512, 512, (c, w) => { c.fillStyle = mortar; c.fillRect(0, 0, w, w); for (let j = 0; j < 24; j++) for (let i = -1; i < 9; i++) { const k = hash(((i + 9) % 9) * 3.1 + j * 17); c.fillStyle = `hsl(${a + k * 7},${b - 6 + k * 12}%,${40 + hash(j * 5 + i) * 11}%)`; c.fillRect(i * w / 9 + (j % 2) * w / 18 + 2, j * w / 24 + 2, w / 9 - 3, w / 24 - 3) } }), .5)
  const tile = (hue, sat, light) => rep(canvasTex(512, 512, (c, w) => { c.fillStyle = `hsl(${hue},${sat}%,${light - 20}%)`; c.fillRect(0, 0, w, w); const n = 8, s = w / n; for (let j = n * 2 + 1; j >= -1; j--) for (let i = -1; i <= n; i++) { const y = w - j * s / 2, x = i * s + (j % 2 ? s / 2 : 0); c.fillStyle = `hsl(${hue + hash(((i + n) % n) + (j + 32) % 16 * 9) * 6},${sat}%,${light - 5 + hash(((i + n) % n) * 7 + (j + 32) % 16) * 10}%)`; c.beginPath(); c.moveTo(x + 2, y - s); c.lineTo(x + s - 2, y - s); c.lineTo(x + s - 2, y - s * .3); c.lineTo(x + s / 2, y); c.lineTo(x + 2, y - s * .3); c.fill() } }), .4)
  const iron = draw => { const t = canvasTex(256, 256, c => { c.clearRect(0, 0, 256, 256); c.strokeStyle = c.fillStyle = '#fff'; draw(c) }); t.wrapS = THREE.RepeatWrapping; return t }
  const fence = iron(c => { for (let i = 0; i < 8; i++) { c.fillRect(i * 32 + 12, 26, 8, 230); c.beginPath(); c.moveTo(i * 32 + 16, 0); c.lineTo(i * 32 + 25, 20); c.lineTo(i * 32 + 16, 36); c.lineTo(i * 32 + 7, 20); c.fill() } for (const y of [52, 226]) c.fillRect(0, y, 256, 10) })
  const crest = iron(c => { c.fillRect(0, 236, 256, 20); c.fillRect(0, 120, 256, 12); c.lineWidth = 10; for (let i = 0; i < 4; i++) { c.fillRect(i * 64 + 27, 30, 10, 220); c.beginPath(); c.arc(i * 64 + 32, 24, 14, 0, 7); c.fill(); c.beginPath(); c.arc(i * 64 + 64, 186, 24, 0, 7); c.stroke(); c.beginPath(); c.arc(i * 64, 186, 24, 0, 7); c.stroke() } })
  const wall = rep(canvasTex(512, 512, (c, w) => { c.fillStyle = '#b9ae98'; c.fillRect(0, 0, w, w); for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) { c.fillStyle = `hsl(42,26%,${79 + hash(((i + 3) % 3) + j * 5) * 7}%)`; c.fillRect(i * w / 3 + (j % 2) * w / 6 + 3, j * 128 + 3, w / 3 - 6, 122) } }), .5)
  const cut = (map, color) => std(color, .5, { map, alphaTest: .4, side: THREE.DoubleSide, metalness: .2 })
  return { brick: std('#fff', .9, { map: brick(8, 46, '#b79c8c') }), low: std('#fff', .9, { map: brick(13, 48, '#9c7766') }), tile: std('#fff', .8, { map: tile(35, 42, 52) }), rose: std('#fff', .8, { map: tile(9, 30, 52) }), slate: std('#fff', .8, { map: tile(212, 24, 44) }), wall: std('#fff', .85, { map: wall }), fence: cut(fence, '#1f5748'), black: cut(fence, '#25302e'), crest: cut(crest, '#33483f'), teal: cut(crest, '#2f7d68'),
    cream: std('#efe2c0', .7), trim: std('#dcc793', .7), stone: std('#b9b2a2', .9), green: std('#1f6a55', .5, { metalness: .1 }), wood: std('#8a4a24', .55), glass: std('#39505a', .12, { metalness: .4 }), lens: std('#f3eee0', .3, { emissive: '#fff1cf', emissiveIntensity: .25 }), iron: std('#2a3633', .5, { metalness: .4 }), dark: std('#26302e', .6), gravel: std('#8b8173', 1), paver: std('#b58f78', .9), soil: std('#4a5a2e', 1), steel: std('#c6cbcc', .3, { metalness: .6 }) }
}
// a see-through iron strip from a to b
export const strip = (g, m, x0, z0, x1, z1, y, h) => { const L = Math.hypot(x1 - x0, z1 - z0), p = new THREE.PlaneGeometry(L, h), uv = p.attributes.uv; for (let i = 0; i < 4; i++) uv.setX(i, uv.getX(i) * Math.max(1, Math.round(L / h / 1))); const q = part(g, p, m, (x0 + x1) / 2, y + h / 2, (z0 + z1) / 2); q.rotation.y = -Math.atan2(z1 - z0, x1 - x0); return q }
export const crown = (g, m, x, y, z, w, d, h) => { strip(g, m, x - w / 2, z + d / 2, x + w / 2, z + d / 2, y, h); strip(g, m, x - w / 2, z - d / 2, x + w / 2, z - d / 2, y, h); strip(g, m, x - w / 2, z - d / 2, x - w / 2, z + d / 2, y, h); strip(g, m, x + w / 2, z - d / 2, x + w / 2, z + d / 2, y, h) }

export const lamp = (g, M, x, z, shut, k = 1) => { const c = (m, y, a, b, h, n) => cyl(g, m, x, y * k, z, a * k, b * k, h * k, n); c(M.green, 0, .24, .2, .55); c(M.green, .55, .12, .07, 2.9); c(M.green, 3.4, .07, .17, .14); c(M.lens, 3.54, .13, .24, .5, 8); c(M.green, 4.04, .3, .04, .3, 8); part(g, new THREE.SphereGeometry(.05 * k, 8, 6), M.green, x, 4.38 * k, z); shut(x, z, .3) }
function station(M, flags) {        // y = 0 on the platform
  const g = new THREE.Group(), f = new THREE.Group(), zc = -7.4
  // opening with an arched cream surround: a door or a window, on the front of f
  const hole = (x, y, w, h, z, door) => {
    ext(f, M.cream, archPts(w + .5, h + .28, .5), .12, x, y, z); ext(f, M.glass, archPts(w, h, .36), .15, x, y, z); fr(f, M.trim, x, y + h + .1, z + .1, .3, .42, .24)
    if (door) { for (const s of [-1, 1]) { fr(f, M.wood, x + s * w / 4, y, z + .15, w / 2 - .04, h * .74, .12); for (const e of [0, 1]) fr(f, M.glass, x + s * w / 4, y + h * (.37 + e * .17), z + .2, w / 2 - .34, h * .14, .05); fr(f, M.trim, x + s * w / 4, y + .22, z + .19, w / 2 - .4, h * .24, .05) } fr(f, M.cream, x, y + h * .74, z + .14, w, .12, .14) }
    else { fr(f, M.cream, x, y, z + .13, .07, h - .05, .07); for (const k of [.33, .64]) fr(f, M.cream, x, y + h * k, z + .13, w, .07, .07); fr(f, M.trim, x, y - .14, z + .12, w + .6, .16, .34) }
  }
  const quoin = (x, s, y0, y1, z) => { for (let y = y0, i = 0; y < y1 - .1; y += .46, i++) fr(f, M.cream, x - s * (i % 2 ? .2 : .29), y, z - .18, i % 2 ? .44 : .62, .42, .46) }
  const dormer = (x, y, z, w = 1.1) => { fr(f, M.cream, x, y, z - .7, w, 1.35, 1.6); fr(f, M.glass, x, y + .2, z + .1, w - .36, 1, .05); fr(f, M.cream, x, y + .66, z + .13, w - .36, .06, .05); ext(f, M.cream, [[-w * .78, 0], [w * .78, 0], [0, .72]], 1.9, x, y + 1.32, z - 1.65); ext(f, M.tile, [[-w * .9, 0], [-w * .78, 0], [0, .72], [w * .78, 0], [w * .9, 0], [0, .88]], 2, x, y + 1.32, z - 1.7) }
  const bracket = (x, y, z, n, step, h = .42) => { for (let i = 0; i < n; i++) fr(f, M.trim, x + (i - (n - 1) / 2) * step, y, z, .16, h, .3, .16, .62) }
  // middle
  fr(g, M.brick, 0, 0, zc, 11, 4.8, 5.4); hole(0, 0, 2, 3.1, 2.7, 1); for (const s of [-1, 1]) { hole(s * 3.5, .9, 1.25, 2.2, 2.7); part(f, new THREE.SphereGeometry(.17, 12, 8), M.lens, s * 1.9, 2.95, 2.95) } fr(g, M.stone, 0, 0, zc, 11.1, .5, 5.5)
  fr(g, M.cream, 0, 4.75, zc, 10.9, .28, 7); bracket(0, 4.35, 2.95, 9, 1.2); fr(g, M.tile, 0, 5.03, zc, 10.9, 3.1, 7, 10.9, 2); fr(g, M.cream, 0, 8.1, zc, 10.9, .16, 2.2); for (const s of [-1, 1]) strip(g, M.crest, -5.4, zc + s, 5.4, zc + s, 8.24, .5)
  for (const x of [-3.5, 0, 3.5]) dormer(x, 5.55, 3.05)
  // square pavilion with the steep roof, and the clock tower
  for (const [x, top] of [[-8.3, 5.6], [8.3, 9.6]]) { fr(g, M.brick, x, 0, zc, 5.3, top, 6.6); fr(g, M.stone, x, 0, zc, 5.42, .55, 6.72); hole(x, 0, 2, 3.1, 3.3, 1); for (const s of [-1, 1]) quoin(x + s * 2.66, s, .55, top, 3.33 + .06); fr(g, M.cream, x, top, zc, 5.8, .22, 7.1); fr(g, M.cream, x, top + .22, zc, 6.3, .34, 7.6); bracket(x, top - .36, 3.4, 5, 1.1) }
  fr(g, M.tile, -8.3, 6.16, zc, 5.9, 4, 7.2, 2.5, 3); fr(g, M.cream, -8.3, 10.16, zc, 2.8, .22, 3.3); crown(g, M.crest, -8.3, 10.36, zc, 2.6, 3.1, .6); dormer(-8.3, 6.9, 3.1, 1.2); cyl(g, M.cream, -8.3, 10.3, zc, .06, .04, 5.2); part(g, new THREE.SphereGeometry(.13, 10, 8), M.trim, -8.3, 15.55, zc)
  fr(g, M.cream, 8.3, 4.75, zc, 5.55, .3, 6.85); hole(8.3, 5.9, 1.5, 2.2, 3.3); strip(f, M.black, 7.2, 3.75, 9.4, 3.75, 5.75, .75); fr(f, M.dark, 8.3, 5.66, 3.55, 2.3, .1, .5)
  fr(g, M.tile, 8.3, 10.16, zc, 5.7, 7, 7, .7, .8); fr(g, M.cream, 8.3, 17.1, zc, .9, .3, 1); fr(g, M.cream, 8.3, 17.4, zc, .55, 1.3, .6, .1, .1)
  // clock in its own little gable
  fr(f, M.cream, 8.3, 10.16, 2.4, 2.5, 1.5, 1.7); part(f, new THREE.CylinderGeometry(1.25, 1.25, 1.7, 32).rotateX(Math.PI / 2), M.cream, 8.3, 11.45, 2.4); part(f, new THREE.TorusGeometry(1.08, .1, 8, 36), M.trim, 8.3, 11.45, 3.26); part(f, new THREE.ConeGeometry(.16, .7, 8), M.trim, 8.3, 13, 2.6)
  for (const s of [-1, 1]) { fr(g, M.cream, 8.3 + s * 2.1, 10.16, zc, .9, 1.3, 1.2); const r = fr(g, M.tile, 8.3 + s * 2.15, 11.46, zc, 1.2, .5, 1.5, .2, .4); r.castShadow = true }
  // crow's nest and weather vane
  const nest = new THREE.Group(); nest.position.set(8.3, 17.9, zc); g.add(nest); for (const [r, y] of [[.55, 0], [1, .5], [1, 1.1]]) part(nest, new THREE.TorusGeometry(r, .05, 6, 26).rotateX(Math.PI / 2), M.iron, 0, y, 0); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, C = Math.cos(a), S = Math.sin(a); part(nest, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.15, -.5], [.55, 0], [1, .5], [1, 1.35]].map(([r, y]) => new THREE.Vector3(C * r, y, S * r))), 8, .028, 5), M.iron) } cyl(nest, M.iron, 0, .6, 0, .05, .03, 2.6); fr(nest, M.iron, 0, 2.4, 0, 1.3, .06, .06); const tip = part(nest, new THREE.ConeGeometry(.15, .4, 4), M.trim, .75, 2.43, 0); tip.rotation.z = -Math.PI / 2; part(nest, new THREE.SphereGeometry(.13, 10, 8), M.trim, 0, 3.2, 0)
  // open platforms on both sides, ending in small pavilions
  for (const s of [-1, 1]) {
    const mid = s * 18.6, w = 15.4; fr(g, M.cream, mid, 3.5, zc + .4, w, .34, 7.2); fr(g, M.tile, mid, 3.84, zc + .4, w, 1.2, 7.3, w, 1.4); fr(g, M.cream, mid, 5.04, zc + .4, w, .12, 1.5); for (const e of [-.7, .7]) strip(g, M.crest, mid - w / 2, zc + .4 + e, mid + w / 2, zc + .4 + e, 5.14, .42)
    for (let i = 0; i < 5; i++) { const x = s * (11.9 + i * 3.35); for (const z of [-3.9, -10.4]) { cyl(g, M.iron, x, 0, z, .16, .12, 3.1); cyl(g, M.cream, x, 3, z, .12, .3, .5); for (const e of [-1, 1]) { const b = part(g, new THREE.TorusGeometry(.62, .05, 5, 10, Math.PI / 2), M.trim, x + e * .7, 2.86, z); b.rotation.z = e > 0 ? Math.PI / 2 : 0 } } if (i < 4) ext(f, M.trim, [[-.85, 0], [.85, 0], [0, .62]], .8, x + s * 1.67, 3.9, 2.8), ext(f, M.tile, [[-1, 0], [-.85, 0], [0, .62], [.85, 0], [1, 0], [0, .76]], .95, x + s * 1.67, 3.9, 2.75) }
    strip(g, M.black, s * 11.2, -10.9, s * 36, -10.9, 0, 1.05); const x = s * 29.6; fr(g, M.cream, x, 3.6, zc, 7, .4, 8.4); fr(g, M.tile, x, 4, zc, 6.9, 3, 8.2, 3.2, 3.8); fr(g, M.cream, x, 7, zc, 3.5, .2, 4.1); crown(g, M.crest, x, 7.2, zc, 3.3, 3.9, .55); dormer(x, 4.35, 3.45); for (const a of [-2.8, 2.8]) for (const b of [-3.3, 3.3]) { cyl(g, M.iron, x + a, 0, zc + b, .17, .14, 3.2); cyl(g, M.cream, x + a, 3.1, zc + b, .14, .36, .55) } cyl(g, M.cream, x, 7, zc, .05, .035, 3.4)
  }
  const back = f.clone(); f.position.z = zc; back.position.z = zc; back.scale.z = -1; g.add(f, back)
  // names, clock faces with the real time, flags
  const live = new THREE.Group(), name = canvasTex(1024, 128, (c, w) => { c.fillStyle = '#7c2723'; c.fillRect(0, 0, w, 128); c.strokeStyle = '#e8cf93'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, 112); c.fillStyle = '#f2dfae'; c.textAlign = 'center'; c.font = '700 68px Georgia, serif'; c.letterSpacing = '5px'; c.fillText('DISNEYLAND', w / 2, 92); c.letterSpacing = '0px'; c.font = '600 22px Georgia, serif'; c.fillText('HONG KONG', 104, 58); c.fillText('RAILROAD', 104, 88); c.font = '600 28px Georgia, serif'; c.fillText('香港', w - 104, 58); c.fillText('鐵路', w - 104, 92) })
  const back2 = canvasTex(1024, 128, c => { c.fillStyle = '#1f5c5a'; c.fillRect(0, 0, 1024, 128); c.strokeStyle = '#e8cf93'; c.lineWidth = 8; c.strokeRect(8, 8, 1008, 112); c.fillStyle = '#f6ecd0'; c.textAlign = 'center'; c.font = '700 60px Georgia, serif'; c.fillText('MAIN STREET STATION', 512, 86) })
  const face = canvasTex(256, 256, c => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, 256, 256); c.translate(128, 128); c.fillStyle = '#1d1d1d'; c.font = '700 30px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; 'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((n, i) => { c.save(); c.rotate(i * Math.PI / 6); c.fillText(n, 0, -94); c.restore() }) }), hands = []
  for (const s of [1, -1]) {
    const b = part(live, new THREE.PlaneGeometry(8.6, 1.05), std('#fff', .6, { map: s > 0 ? name : back2 }), 0, 4.1, zc + s * 3.16), k = new THREE.Group(); b.rotation.y = k.rotation.y = s > 0 ? 0 : Math.PI; k.position.set(8.3, 11.45, zc + s * 3.28); live.add(k); part(k, new THREE.CircleGeometry(1.03, 36), std('#fff', .5, { map: face, emissive: '#fff6dc', emissiveIntensity: .12 })); const hand = (w, l) => { const p = new THREE.Group(); p.position.z = .04; part(p, new THREE.BoxGeometry(w, l, .03), M.dark, 0, l / 2 - .1, 0); k.add(p); return p }; hands.push([hand(.11, .62), hand(.07, .92)])
  }
  const flag = (x, y, c) => { const t = canvasTex(128, 80, q => { q.fillStyle = c; q.fillRect(0, 0, 128, 80); q.fillStyle = '#fff6d8'; q.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 11 : 26; q.lineTo(64 + Math.cos(a) * r, 40 + Math.sin(a) * r) } q.fill() }), m = part(live, new THREE.PlaneGeometry(1.7, 1.05).translate(.85, 0, 0), std('#fff', .8, { map: t, side: THREE.DoubleSide }), x, y, zc); flags.push(m) }
  flag(-8.3, 14.9, '#e5b51f'); flag(-29.6, 9.8, '#5d8fbd'); flag(29.6, 9.8, '#7fae3c'); const all = new THREE.Group(); all.add(collapse(g), live); return { group: all, hands }
}

// The flower picture: a smiling whale in a red and white oval (the real one shows a Disney character), daisies and clipped hedges.
function bank(M) {
  const g = new THREE.Group(), W = 1620, H = 300, at = (x, t) => { const a = front(x), e = 1 - (1 - t) ** 1.25; return [x, 1.32 + (DECK - 1.25) * e, a + (2.9 - a) * t] }
  const pic = document.createElement('canvas'); pic.width = W; pic.height = H; const c = pic.getContext('2d', { willReadFrequently: true })
  const oval = (r, k) => { c.fillStyle = k; c.beginPath(); c.ellipse(0, 0, r, r, 0, 0, 7); c.fill() }, px = W / 54
  c.save(); c.translate(W / 2, H * .53); c.scale(8 * px, H * .43); oval(1, '#c3202f'); oval(.84, '#f4f1ea')
  c.fillStyle = '#5a2b4e'; c.beginPath(); c.moveTo(-.62, .1); c.bezierCurveTo(-.62, -.55, .1, -.6, .34, -.12); c.bezierCurveTo(.42, .04, .5, 0, .54, -.16); c.bezierCurveTo(.4, -.2, .36, -.42, .4, -.5); c.bezierCurveTo(.5, -.5, .58, -.4, .6, -.3); c.bezierCurveTo(.64, -.42, .74, -.48, .82, -.42); c.bezierCurveTo(.82, -.26, .74, -.16, .64, -.14); c.bezierCurveTo(.64, .3, .36, .52, -.1, .52); c.bezierCurveTo(-.45, .52, -.62, .4, -.62, .1); c.fill()
  c.fillStyle = '#e58aa5'; c.beginPath(); c.moveTo(-.61, .18); c.bezierCurveTo(-.3, .34, .1, .34, .4, .2); c.bezierCurveTo(.25, .48, .05, .52, -.1, .52); c.bezierCurveTo(-.45, .52, -.6, .4, -.61, .18); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-.34, -.04, .1, .15, 0, 0, 7); c.fill(); c.fillStyle = '#221820'; c.beginPath(); c.ellipse(-.35, -.01, .05, .08, 0, 0, 7); c.fill()
  c.strokeStyle = '#4f8fd0'; c.lineWidth = .07; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-.16, -.42); c.quadraticCurveTo(-.16 + s * .03, -.8, -.16 + s * .2, -.62); c.stroke() } c.restore()
  for (const [x, t, k] of [[-12.2, .42, '#e0507f'], [12.2, .42, '#e7b52c'], [-17.2, .6, '#e7b52c'], [17.2, .6, '#e0507f'], [-20.6, .36, '#e0507f'], [20.6, .36, '#e7b52c']]) { c.save(); c.translate(W / 2 + x * px, H * (1 - t)); c.scale(2 * px, H * .24); c.fillStyle = k; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.ellipse(Math.cos(a) * .6, Math.sin(a) * .6, .38, .2, a, 0, 7); c.fill() } oval(.27, '#f7f3e6'); c.restore() }
  // the slope itself
  const nx = 72, nt = 12, p = [], uv = [], ix = []; for (let j = 0; j <= nt; j++) for (let i = 0; i <= nx; i++) { const x = -27 + 54 * i / nx, q = at(x, j / nt); p.push(...q); uv.push(x / 4, j / nt * 2.5); if (i < nx && j < nt) { const k = j * (nx + 1) + i; ix.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1) } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ix); geo.computeVertexNormals()
  const lawn = rep(canvasTex(256, 256, (q, w) => { q.fillStyle = '#6d9a3e'; q.fillRect(0, 0, w, w); for (let i = 0; i < 4200; i++) { q.fillStyle = `hsl(${82 + hash(i) * 20},45%,${30 + hash(i + 1) * 18}%)`; q.fillRect(hash(i + 2) * w, hash(i + 3) * w, 2, 5) } }), 1); const turf = part(g, geo, std('#fff', .95, { map: lawn })); turf.receiveShadow = true
  // plants: one little bush each, coloured from the picture
  const list = [], px4 = c.getImageData(0, 0, W, H).data, add = (x, t, s, k) => { const [a, b, z] = at(x, t); list.push([a, b + s * .25, z, s, k]) }
  const step = LITE ? 1.6 : 1; for (let x = -24; x < 24; x += .21 * step) for (let t = .03; t < .97; t += .024 * step) { const X = x + (hash(x * 9 + t * 71) - .5) * .14, i = (Math.floor(H * (1 - t)) * W + Math.floor((X + 27) * px)) * 4; if (px4[i + 3] > 128) add(X, t, .17 * step, new THREE.Color(`rgb(${px4[i]},${px4[i + 1]},${px4[i + 2]})`).offsetHSL((hash(X) - .5) * .02, 0, (hash(t * 50 + X) - .5) * .09)) }
  const green = new THREE.Color(), hedge = (fn, n, s = .36) => { for (let i = 0; i <= n; i++) { const [x, t] = fn(i / n); if (t > .01 && t < 1 && Math.abs(x) < 26.6) add(x, t, s * (.9 + hash(i) * .2), green.setHSL(.26 + hash(i) * .03, .6, .1 + hash(i + 7) * .05).clone()) } }
  for (const r of [1.06, 1.1]) hedge(k => { const a = k * 6.2832; return [Math.cos(a) * 8 * r, .47 + Math.sin(a) * .43 * r] }, 230); for (const s of [-1, 1]) for (const o of [0, .035, .07]) { hedge(k => [s * (8.6 + k * 18), .9 - .62 * k * k + o], 95); hedge(k => [s * (9.2 + k * 17), .17 + .42 * Math.sin(k * 2.6) * (1 - k * .3) + o], 95) } for (const t of [.95, .99]) hedge(k => [-26.5 + 53 * k, t], 230, .42)
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial(), list.length), o = new THREE.Object3D(); list.forEach(([x, y, z, s, k], i) => { o.position.set(x, y, z); o.rotation.set(i, i * 2, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, k) }); m.castShadow = m.receiveShadow = true; g.add(m)
  // curved brick wall with its stone top
  const ring = (a, b) => { const q = []; for (let i = 0; i <= 60; i++) { const x = -27.3 + 54.6 * i / 60; q.push([x, -(front(x) + a)]) } for (let i = 60; i >= 0; i--) { const x = -27.3 + 54.6 * i / 60; q.push([x, -(front(x) + b)]) } return q.reverse() }, w = new THREE.Group()
  ext(w, M.low, ring(.35, -.15), 1.3, 0, 0, 0).rotation.x = -Math.PI / 2; ext(w, M.stone, ring(.47, -.25), .14, 0, 1.3, 0).rotation.x = -Math.PI / 2; g.add(collapse(w)); return g
}

function gates(g, M, boards, shut) {
  const board = canvasTex(512, 96, (c, w) => { c.fillStyle = '#2b3331'; c.fillRect(0, 0, w, 96); c.fillStyle = '#f6efdb'; c.textAlign = 'center'; c.font = '600 44px Georgia, serif'; c.fillText('Welcome  歡迎光臨', w / 2, 63) }), bm = std('#fff', .6, { map: board })
  for (const s of [-1, 1]) {
    const q = new THREE.Group(), a = s * .165; q.position.set(s * 16.2, 0, 35.8); q.rotation.y = a; g.add(q); const put = (x, z) => [s * 16.2 + Math.cos(a) * x + Math.sin(a) * z, 35.8 - Math.sin(a) * x + Math.cos(a) * z]
    fr(q, M.cream, 0, 3.55, 0, 24.4, .55, 12.4); fr(q, M.trim, 0, 4.1, 0, 25, .14, 13); fr(q, M.rose, 0, 4.24, 0, 24.6, .5, 12.6, 22.6, 10.6); fr(q, M.cream, 0, 4.74, 0, 22.8, .4, 10.8); fr(q, M.rose, 0, 5.14, 0, 22.2, 1.5, 10.2, 17, 4); fr(q, M.cream, 0, 6.64, 0, 17.2, .14, 4.2); crown(q, M.teal, 0, 6.76, 0, 17, 4, .6)
    ext(q, M.cream, [[-2, 0], [2, 0], [0, 1.5]], .5, 0, 4.2, 5.95); part(q, new THREE.CylinderGeometry(.5, .5, .1, 24).rotateX(Math.PI / 2), M.green, 0, 4.75, 6.48)
    for (let i = 0; i < 5; i++) for (const z of [-5, 5]) { const x = -10.8 + i * 5.4; cyl(q, M.green, x, 0, z, .17, .14, 3.1); cyl(q, M.green, x, 0, z, .3, .24, .5); cyl(q, M.cream, x, 3, z, .14, .42, .55); for (const e of [-1, 1]) { const b = part(q, new THREE.TorusGeometry(.8, .06, 5, 10, Math.PI / 2), M.trim, x + e * .9, 2.75, z); b.rotation.z = e > 0 ? Math.PI / 2 : 0 } shut(...put(x, z), .2) }
    for (let i = 0; i < 8; i++) { const x = -10.8 + i * 3.086; fr(q, M.green, x, 0, 0, .44, 1, 1.7); fr(q, M.steel, x, 1, 0, .5, .07, 1.76); for (const e of [-.5, 0, .5]) { const b = cyl(q, M.steel, x + .45, .55 + e * .3, 0, .03, .03, .6); b.rotation.z = 1.57 } for (const z of [-.6, .6]) shut(...put(x, z), .1) }
    for (const x of [-5.4, 5.4]) { const b = part(boards, new THREE.BoxGeometry(4.6, .86, .08), bm); b.position.set(0, 2.95, 0); const [X, Z] = put(x, 5.1); b.position.x = X; b.position.z = Z; b.rotation.y = a }
    // open iron gates in the middle, and the fence out to the next building
    const gate = (x0, z0, x1, z1, h = 2.1) => { strip(g, M.fence, x0, z0, x1, z1, .05, h); const L = Math.hypot(x1 - x0, z1 - z0); for (let k = 0; k <= L; k += .5) shut(x0 + (x1 - x0) * k / L, z0 + (z1 - z0) * k / L, .1) }, post = (x, z) => { fr(g, M.green, x, 0, z, .36, 2.5, .36); fr(g, M.green, x, 2.5, z, .56, .12, .56); part(g, new THREE.SphereGeometry(.2, 12, 8), M.trim, x, 2.8, z); shut(x, z, .2) }
    post(s * 3.9, 37.8); gate(s * 3.9, 37.8, s * 3.3, 34.6); gate(s * 27.8, 33.9, s * 42, 30.5); for (const k of [0, .5, 1]) post(s * (27.8 + 14.2 * k), 33.9 - 3.4 * k)
  }
}

const RED = ['#a96a57', '#b57663', '#9d604f', '#bb806d'], PINK = ['#b08a84', '#b9958e', '#a88079', '#bf9d95']
function paving(park) {
  const x0 = 346, x1 = 452, z0 = -262, z1 = -146
  const tex = canvasTex(3072, Math.round(3072 * (z1 - z0) / (x1 - x0)), (c, w) => {
    const u = w / (x1 - x0); c.scale(u, u); c.translate(-x0, -z0); c.transform(c0, -s0, s0, c0, O[0], O[1])
    const edge = k => { for (let i = 0; i <= 40; i++) { const x = -30 + 60 * i / 40; c.lineTo(x, Math.max(3, front(x)) + k) } }
    c.save(); c.beginPath(); c.roundRect(-44, 3, 88, 42, 9); c.ellipse(0, 62, 25, 22, 0, 0, 7); c.rect(-7.5, 50, 15, 42); for (const s of [-1, 1]) c.rect(s * TUN - 3.6, -16, 7.2, 24); c.clip()
    c.fillStyle = '#c39173'; c.fillRect(-80, -40, 160, 160); c.strokeStyle = 'rgba(110,66,48,.45)'; c.lineWidth = .05; for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(i * 4, 0); c.lineTo(i * 7, 46); c.stroke() } for (const k of [9, 14, 19]) { c.beginPath(); edge(k); c.stroke() }
    const bricks = (clip, pal = RED) => { c.save(); c.beginPath(); clip(); c.clip(); c.fillStyle = '#8a5546'; c.fillRect(-50, -20, 100, 120); let n = 0; for (let z = -16; z < 86; z += .3, n++) for (let x = -44 - (n % 2) * .3; x < 44; x += .6) { c.fillStyle = pal[Math.floor(hash(x * 3.3 + n * 7.7) * 4)]; c.fillRect(x + .01, z + .01, .575, .275) } c.restore() }
    const band = (a, b) => { c.beginPath(); edge(a); for (let i = 40; i >= 0; i--) { const x = -30 + 60 * i / 40; c.lineTo(x, Math.max(3, front(x)) + b) } c.closePath() }
    bricks(() => band(0, 4.4)); band(4.4, 5.1); c.fillStyle = '#767c7d'; c.fill(); for (const s of [-1, 1]) bricks(() => c.rect(s * TUN - 3, -15, 6, 19))
    // outside the gates: pink brick rounds between grey slate ribbons
    c.beginPath(); c.ellipse(0, 64, 26, 19, 0, 0, 7); c.fillStyle = '#86918d'; c.fill(); for (const [x, z, a, b] of [[0, 52.5, 9.5, 5], [-15.5, 57, 5.2, 6], [15.5, 57, 5.2, 6], [-9.5, 69.5, 8, 6.4], [9.5, 69.5, 8, 6.4]]) { bricks(() => c.ellipse(x, z, a, b, 0, 0, 7), PINK); c.strokeStyle = 'rgba(70,84,82,.6)'; c.lineWidth = .09; for (const k of [.7, 1.3]) { c.beginPath(); c.ellipse(x, z, a + k, b + k, 0, 0, 7); c.stroke() } }
    for (let i = 0; i < 9000; i++) { c.fillStyle = hash(i) < .5 ? 'rgba(255,240,225,.08)' : 'rgba(50,25,20,.07)'; const s = .04 + hash(i + .5) ** 3 * .3; c.beginPath(); c.ellipse(-46 + hash(i + .1) * 92, -16 + hash(i + .2) * 102, s, s * .7, i, 0, 7); c.fill() } c.restore()
  }); return sheet(park, x0, x1, z0, z1, tex)
}

// A grass bank under the railway wherever it is above the ground and `here(x, z)` says so.
export function bankUp(park, here) {
  const P = park.rides.find(r => r.path && r.path.len > 500 && r.kind === 'train').path, pos = [], ix = [], a = new THREE.Vector3(), d = new THREE.Vector3(); let last = false
  for (let i = 0; i <= P.n; i++) { P.pos(i * P.step, a); P.dir(i * P.step, d); const h = a.y - .35 - park.land(a.x, a.z), on = h > .25 && here(a.x, a.z); if (on) { const k = pos.length / 3, L = Math.hypot(d.x, d.z), nx = -d.z / L, nz = d.x / L; for (const [o, y] of [[-2 - h * 1.5, -h - .3], [-1.9, -.05], [1.9, -.05], [2 + h * 1.5, -h - .3]]) pos.push(a.x + nx * o, a.y - .35 + y, a.z + nz * o); if (last) for (let q = 0; q < 3; q++) ix.push(k - 4 + q, k - 3 + q, k + q, k - 3 + q, k + 1 + q, k + q); if (h > 1) park.shut(a.x, a.z, 1.6 + h * .9) } last = on }
  const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); e.setIndex(ix); e.computeVertexNormals(); const em = new THREE.Mesh(e, new THREE.MeshLambertMaterial({ color: '#6f9a45', side: THREE.DoubleSide })); em.receiveShadow = true; return em
}
export function parkFront(park) {
  const g = new THREE.Group(), s = new THREE.Group(), boards = new THREE.Group(), flags = [], M = materials(), shut = (x, z, r) => park.shut(...out(x, z), r); g.position.set(O[0], Y, O[1]); g.rotation.y = Math.atan2(s0, c0)
  // what can be walked on, and how high the walls are for the camera
  for (let X = 318; X < 400; X++) for (let Z = -250; Z < -155; Z++) {
    const [x, z] = loc(X, Z), a = Math.abs(x), i = (Math.round(Z + park.H / 2) * park.mw + Math.round(X + park.W / 2)) * 4; if (inTunnel(X, Z)) { park.mask[i] = Math.abs(a - TUN) < 2.5 ? 255 : 0; park.tall[i] = 0; continue }
    if (a < 37.5 && z > -11.9 && z < (a < 27.3 ? front(x) + .8 : 3.5)) { park.mask[i] = 0; park.tall[i] = z < -3.5 && z > -11 ? (a < 11 ? 16 : 9.5) : z < 3 ? 4.5 : 3 } else if (a < 3.9 && z > -17.6 && z < -11) park.mask[i] = 0
  }
  // deck with the two tunnels, platform, track bed and the steps on the park side
  const arch = x => archPts(6, 3.25, 1.4).slice(1).map(([a, b]) => [x - a, b]), pts = [[-37.5, 0], ...arch(-TUN), [-TUN + 3, 0], ...arch(TUN), [TUN + 3, 0], [37.5, 0], [37.5, DECK], [-37.5, DECK]]
  ext(s, M.wall, pts, 15, 0, 0, -12); for (const x of [-TUN, TUN]) for (const z of [3.02, -12.14]) ext(s, M.cream, [...archPts(6.7, 3.6, 1.6).slice(1), [-3.35, 0], [-3, 0], ...archPts(6, 3.25, 1.4).slice(2).reverse(), [3, 0]], .12, x, 0, z)
  fr(s, M.paver, 0, DECK, -6.65, 75, .4, 10.5); fr(s, M.stone, 0, DECK, -1.5, 75, .42, .34); fr(s, M.gravel, 0, DECK, .3, 75, .06, 3.2); fr(s, M.cream, 0, DECK, 2.8, 75, .22, .5); fr(s, M.cream, 0, DECK, -11.95, 75, .5, .3); for (const e of [-1, 1]) strip(s, M.fence, e * 27, 2.8, e * 37.4, 2.8, DECK + .2, 1)
  for (let i = 0; i < 13; i++) fr(s, M.stone, 0, 0, -12 - i * .4, 6, DECK + .4 - i * .34, .42); for (const e of [-1, 1]) { ext(s, M.wall, [[0, 0], [5.4, 0], [5.4, .9], [0, DECK + 1.1]], .5, e * 3.3 + .25, 0, -12).rotation.y = Math.PI / 2 }
  for (const x of [-15, 15]) { ext(s, M.cream, archPts(2.3, 2.9, .9), .12, x, 0, -12.12); ext(s, M.wood, archPts(1.7, 2.5, .7), .16, x, 0, -12.16); const a = part(s, new THREE.SphereGeometry(1.35, 18, 8, Math.PI, Math.PI, 0, Math.PI / 2), M.green, x, 2.1, -12.1); a.scale.set(1, .85, .9); for (const e of [-1, 1]) part(s, new THREE.SphereGeometry(.2, 12, 8), M.lens, x + e * 1.9, 2.2, -12.35) }      // doors under round green awnings, park side
  const st = station(M, flags); st.group.position.y = DECK + .4; gates(s, M, boards, shut)
  // brick planters for the two big trees, and lamps along the wall
  const trees = [[-21.1, 19.5], [21.1, 19.5]]; for (const [x, z] of trees) { cyl(s, M.low, x, 0, z, 3.3, 3.3, .75, 40); part(s, new THREE.TorusGeometry(3.2, .17, 6, 44).rotateX(Math.PI / 2), M.stone, x, .78, z); cyl(s, M.soil, x, .7, z, 3, 2.9, .2, 30); for (let i = 0; i < 60; i++) { const a = hash(i) * 6.28, r = 1.3 + hash(i + 2) * 1.6; part(s, new THREE.IcosahedronGeometry(.22 + hash(i + 5) * .1, 0), i % 3 ? M.soil : i % 2 ? (M.red ??= std('#c93240', .9)) : (M.pink ??= std('#e99ab5', .9)), x + Math.cos(a) * r, 1, z + Math.sin(a) * r) } shut(x, z, 3.6) }
  const post = (x, z) => lamp(s, M, x, z, shut); for (const x of [-26.5, -17, -8.5, 8.5, 17, 26.5]) post(x, front(x) + 1.3); for (const e of [-1, 1]) { post(e * 9, 47); post(e * 20, 52); post(e * 36, 20) }
  for (const e of [-1, 1]) { const x = e * 36.5; fr(s, M.cream, x, 0, 12, 2.6, .5, .6); fr(s, M.wood, x, .5, 12, 2.5, .08, .6); shut(x - .7, 12, .4); shut(x + .7, 12, .4) }
  // grassy bank that carries the railway up to the deck
  const em = bankUp(park, (X, Z) => { const [x, z] = loc(X, Z); return Math.abs(z) < 45 && Math.abs(x) > 36.8 && Math.abs(x) < 105 })
  g.add(collapse(s), st.group, bank(M), boards); const all = new THREE.Group(); all.add(g, em, paving(park), shadeTrees(trees.map(p => out(...p)), park.land)); let was = -1
  return { group: all, update(t) { flags.forEach((m, i) => { m.rotation.y = Math.sin(t * 1.9 + i * 2) * .35 - .2; m.scale.y = 1 + Math.sin(t * 5 + i) * .05 }); const n = Math.floor(t); if (n !== was) { was = n; const D = new Date(), q = D.getMinutes() + D.getSeconds() / 60; for (const [h, m] of st.hands) { h.rotation.z = -(D.getHours() % 12 + q / 60) * Math.PI / 6; m.rotation.z = -q * Math.PI / 30 } } } }
}
