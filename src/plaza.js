// The fountain plaza between the avenue and the park gates. The layout (starfish pool, planters, pavilions) is from the map;
// the look is from a 360 photo. Sea animals stand where the real park has its characters.
import { THREE, part, hash } from './world.js'
import { canvasTex, collapse, hedge, hedgeMat, palms, shadeTrees } from './nature.js'
export const F = [534.5, -230.6]
const Y = 9, std = (color, roughness = .5, o) => new THREE.MeshStandardMaterial({ color, roughness, ...o }), V = (x, y, z) => new THREE.Vector3(x, y, z), rad = (x, z) => Math.hypot(x - F[0], z - F[1])
const pairs = p => { const o = []; for (let i = 0; i + 1 < p.length; i += 2) o.push([p[i], p[i + 1]]); if (Math.hypot(o[0][0] - o.at(-1)[0], o[0][1] - o.at(-1)[1]) < .01) o.pop(); return o }
const mid = p => { const q = pairs(p); return [q.reduce((a, v) => a + v[0], 0) / q.length, q.reduce((a, v) => a + v[1], 0) / q.length] }
const inside = (q, x, z) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > z) !== (q[j][1] > z) && x < (q[j][0] - q[i][0]) * (z - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c }
// Small eight-sided "buildings" on the map are really open pavilions; take them out before walls are made.
export function takePavilions(d) { const is = b => { const q = pairs(b.p), xs = q.map(v => v[0]), [x, z] = mid(b.p); return q.length === 8 && Math.max(...xs) - Math.min(...xs) < 11 && Math.abs(x - 534) < 40 && z > -425 && z < -185 }; const l = d.buildings.filter(is).map(b => mid(b.p)); d.buildings = d.buildings.filter(b => !is(b)); return l }

// A smooth body along a curve with a changing thickness: whales, tails, tentacles.
function body(pts, radii, squash = 1, n = 30, m = 14) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), fr = c.computeFrenetFrames(n), p = [], ix = [], v = V()
  for (let i = 0; i <= n; i++) { const t = i / n, o = c.getPoint(t), f = t * (radii.length - 1), k = Math.min(radii.length - 2, Math.floor(f)), e = f - k, s = e * e * (3 - 2 * e), r = radii[k] * (1 - s) + radii[k + 1] * s; for (let j = 0; j < m; j++) { const a = j / m * 6.2832; v.copy(o).addScaledVector(fr.normals[i], Math.cos(a) * r * squash).addScaledVector(fr.binormals[i], Math.sin(a) * r); p.push(v.x, v.y, v.z); if (i < n) { const A = i * m + j, B = i * m + (j + 1) % m; ix.push(A, B, A + m, B, B + m, A + m) } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g
}
const ball = (g, m, x, y, z, a, b = a, c = a, rx = 0, ry = 0, rz = 0) => { const q = part(g, new THREE.SphereGeometry(1, 18, 12), m, x, y, z); q.scale.set(a, b, c); q.rotation.set(rx, ry, rz); return q }
const B = { side: THREE.DoubleSide }
const SEA = {
  dolphin(g, m, s = 1) { const d = new THREE.Group(); d.scale.setScalar(s); g.add(d); part(d, body([[0, -.16, -1.5], [0, .1, -1.15], [0, .42, -.5], [0, .45, .2], [0, .1, .85], [0, -.42, 1.25]], [.05, .1, .34, .33, .16, .05]), m); ball(d, m, 0, .32, -.86, .2, .2, .3, .4); const f = part(d, body([[0, .66, .0], [0, .98, .22], [0, 1.1, .5]], [.2, .1, .02], .25, 8, 8), m); for (const e of [-1, 1]) { ball(d, m, e * .42, .1, -.42, .34, .05, .15, .2, e * -.5, e * -.6); ball(d, m, e * .25, -.46, 1.35, .32, .05, .16, .6, e * .5, 0) } return d },
  turtle(g, m) { ball(g, m, 0, .62, 0, .95, .5, 1.15, -.12); ball(g, m, 0, .5, 0, 1.06, .18, 1.26, -.12); part(g, body([[0, .55, -.95], [0, .78, -1.35], [0, .98, -1.62]], [.2, .17, .2], 1, 8, 10), m); ball(g, m, 0, 1.02, -1.74, .24, .2, .3); for (const e of [-1, 1]) { ball(g, m, e * 1.25, .62, -.72, .8, .09, .3, 0, e * .5, e * .35); ball(g, m, e * .9, .34, .95, .42, .08, .22, 0, e * -.7, 0) } for (let i = 0; i < 7; i++) { const a = i * 1.047; ball(g, m, i < 6 ? Math.cos(a) * .5 : 0, i < 6 ? .98 : 1.1, i < 6 ? Math.sin(a) * .62 : 0, .26, .08, .28) } },
  seahorse(g, m) { part(g, body([[0, .3, .2], [0, .12, -.12], [0, .3, -.38], [0, .66, -.22], [0, 1.1, .2], [0, 1.7, .12], [0, 2.3, -.1], [0, 2.68, .12], [0, 2.95, .02]], [.04, .07, .1, .15, .24, .34, .25, .16, .15], .8, 46), m); ball(g, m, 0, 2.98, -.1, .24, .24, .3); part(g, body([[0, 2.95, -.28], [0, 2.82, -.55], [0, 2.74, -.8]], [.12, .065, .09], 1, 8, 8), m); for (let i = 0; i < 5; i++) part(g, new THREE.ConeGeometry(.06, .24, 6), m, 0, 3.24 - i * .1, -.04 + i * .09).rotation.x = .2 + i * .3; ball(g, m, 0, 1.7, .5, .04, .34, .24); for (let i = 0; i < 7; i++) { const t = part(g, new THREE.TorusGeometry(.31 - Math.abs(i - 3) * .035, .03, 6, 18), m, 0, 1.15 + i * .18, .16 - i * .03); t.rotation.x = Math.PI / 2 } },
  octopus(g, m) { ball(g, m, 0, 1.45, .1, .62, .75, .68, .25); ball(g, m, 0, .85, 0, .55, .42, .55); for (const e of [-1, 1]) ball(g, m, e * .26, 1.15, -.52, .14); for (let i = 0; i < 8; i++) { const a = i * .785 + .39, c = Math.cos(a), s = Math.sin(a), u = .5 + hash(i) * .5, r = 1.25 + hash(i + 3) * .3; part(g, body([[c * .25, .75, s * .25], [c * .8, .55, s * .8], [c * r, .22, s * r], [c * (r + .35), .5 + u * .3, s * (r + .35)], [c * (r + .2), .75 + u * .5, s * (r + .2)], [c * r, .65 + u * .4, s * r]], [.22, .19, .15, .1, .07, .03], 1, 22, 9), m) } },
  seal(g, m) { part(g, body([[0, .2, 1.25], [0, .32, .6], [0, .62, 0], [0, 1.3, -.28], [0, 1.85, -.3]], [.1, .34, .5, .36, .22]), m); ball(g, m, 0, 1.98, -.4, .25, .24, .34, -.5); ball(g, m, 0, 2.12, -.66, .12, .1, .14); for (const e of [-1, 1]) { ball(g, m, e * .55, .4, -.25, .5, .07, .2, 0, e * .4, e * -.75); ball(g, m, e * .22, .16, 1.45, .2, .05, .34, 0, e * .5) } ball(g, m, 0, 2.58, -.72, .38) }
}

const streaks = () => { const t = canvasTex(512, 512, (c, w) => { c.clearRect(0, 0, w, w); for (let i = 0; i < 900; i++) { const x = hash(i) * w, y = hash(i + .3) * w, h = 18 + hash(i + .6) * 90; c.fillStyle = `rgba(${225 + hash(i) * 30 | 0},245,255,${.1 + hash(i + 2) * .5})`; for (const o of [0, -w]) c.fillRect(x, y + o, 1 + hash(i + 4) * 3.4, h) } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t }

function fountain(park, pool, bed) {
  const g = new THREE.Group(), cx = F[0], cz = F[1], M = { bronze: std('#49554f', .36, { metalness: .55 }), stone: std('#a39b85', .9), cap: std('#b5ad96', .85), rock: std('#5d5c56', .95), dark: std('#39444a', .6) }, loc = q => q.map(([x, z]) => [x - cx, z - cz])
  const area = q => q.reduce((a, [x, z], i) => { const [X, Z] = q[(i + 1) % q.length]; return a + x * Z - X * z }, 0), grow = (q, d) => { const s = Math.sign(area(q)), n = q.length; return q.map(([x, z], i) => { const a = q[(i + n - 1) % n], b = q[(i + 1) % n], X = b[0] - a[0], Z = b[1] - a[1], l = Math.hypot(X, Z) || 1; return [x + Z / l * d * s, z - X / l * d * s] }) }
  // flat slab with a hole, lying on the ground
  const slab = (out, hole, h, m, y = 0) => { const sh = new THREE.Shape(out.map(([x, z]) => new THREE.Vector2(x, -z))); if (hole) sh.holes.push(new THREE.Path(hole.map(([x, z]) => new THREE.Vector2(x, -z)))); const q = part(g, new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }), m, 0, y, 0); q.rotation.x = -Math.PI / 2; return q }
  const P = loc(pool), O = loc(bed), flowers = std('#fff', .95, { map: canvasTex(512, 512, (c, w) => { c.fillStyle = '#40562a'; c.fillRect(0, 0, w, w); for (let i = 0; i < 5200; i++) { const r = hash(i + .9); c.fillStyle = r < .1 ? '#b8433f' : r < .15 ? '#d9b65a' : r < .19 ? '#cf8aa0' : `hsl(${75 + hash(i) * 30},38%,${20 + hash(i + 1) * 24}%)`; c.beginPath(); c.ellipse(hash(i + 2) * w, hash(i + 3) * w, 6, 3.4, i, 0, 7); c.fill() } }) }); flowers.map.wrapS = flowers.map.wrapT = THREE.RepeatWrapping; flowers.map.repeat.set(.3, .3)
  const purple = std('#5b3038', .95)
  slab(grow(O, .55), grow(O, -.05), .58, M.stone); slab(grow(O, .62), grow(O, -.1), .09, M.cap, .55); slab(grow(O, -.1), grow(O, -.5), .72, purple); slab(grow(O, -.5), grow(P, .2), .56, flowers); slab(grow(P, .28), P, .5, M.stone)
  const wtex = canvasTex(512, 512, (c, w) => { c.fillStyle = '#9fc4cc'; c.fillRect(0, 0, w, w); for (let i = 0; i < 700; i++) { c.strokeStyle = hash(i) < .5 ? 'rgba(255,255,255,.22)' : 'rgba(20,70,90,.2)'; c.lineWidth = 1 + hash(i + 1) * 3; c.beginPath(); const x = hash(i + 2) * w, y = hash(i + 3) * w, r = 8 + hash(i + 4) * 26; c.arc(x, y, r, i, i + 1.6); c.stroke() } }); wtex.wrapS = wtex.wrapT = THREE.RepeatWrapping; wtex.repeat.set(.16, .16)
  const water = std('#35748a', .08, { map: wtex, metalness: .15 })
  // drum, whale and the dolphin riding the spout
  const cyl = (r0, r1, h, y, m, n = 56) => part(g, new THREE.CylinderGeometry(r1, r0, h, n), m, 0, y + h / 2, 0); cyl(5.1, 5, 1.75, .1, M.dark); cyl(5.2, 5.2, .14, 1.8, M.cap); cyl(4.9, 4.9, .05, 1.93, water)
  const w = new THREE.Group(); w.position.set(0, 1.75, 0); w.rotation.y = Math.PI * .62; w.scale.setScalar(1.18); g.add(w)
  part(w, body([[0, 1.1, -2.35], [0, 1.42, -1.7], [0, 1.5, -.5], [0, 1.15, .9], [0, .8, 2], [0, 1.15, 2.9], [0, 2.05, 3.3]], [.5, 1.32, 1.55, 1.15, .6, .34, .16], 1, 40, 26), M.bronze); ball(w, M.bronze, 0, 1.3, -2.05, 1.16, 1.02, .8); ball(w, M.bronze, 0, .62, -1.6, 1.1, .5, 1.25)
  const lip = new THREE.CatmullRomCurve3([[-1.42, 1.2, -1.1], [-1.05, .88, -2.2], [0, .84, -2.78], [1.05, .88, -2.2], [1.42, 1.2, -1.1]].map(p => V(...p))); part(w, new THREE.TubeGeometry(lip, 30, .06, 6), M.rock)
  for (const e of [-1, 1]) { ball(w, M.bronze, e * 1.75, .6, -.5, .95, .12, .46, 0, e * .5, e * -.4); ball(w, M.bronze, e * .62, 2.25, 3.35, .8, .12, .42, 0, e * .35, e * .35); ball(w, M.rock, e * 1.25, 1.62, -1.72, .12) }
  const top = new THREE.Group(); top.position.set(0, 7.1, 0); top.rotation.set(0, Math.PI * .62, 0); g.add(top); SEA.dolphin(top, M.bronze, 1.05).rotation.x = .28
  cyl(.12, .07, 3, 4.1, M.bronze, 10)
  // five sea animals, one in each arm of the star
  const r = P.map(([x, z]) => Math.hypot(x, z)), tips = P.filter((_, i) => r[i] > 12 && [-4, -3, -2, -1, 1, 2, 3, 4].every(k => r[(i + k + r.length) % r.length] <= r[i])), pots = []
  tips.slice(0, 5).forEach(([x, z], i) => {
    let k = .74; while (k > .5 && !inside(P, x * k, z * k)) k -= .03; const s = new THREE.Group(), a = Math.atan2(x, z); s.position.set(x * k, .1, z * k); s.rotation.y = a + Math.PI; g.add(s)
    for (let j = 0; j < 7; j++) { const q = part(s, new THREE.DodecahedronGeometry(.62 + hash(i * 7 + j) * .35), M.rock, Math.cos(j * .9) * .75, .18, Math.sin(j * .9) * .75); q.rotation.set(j, i, j * 2) } cylTo(s, M.rock)
    const t = new THREE.Group(); t.position.y = .72; s.add(t); const kind = ['dolphin', 'turtle', 'seahorse', 'octopus', 'seal'][i]; if (kind === 'dolphin') { t.position.y = 1.3; SEA.dolphin(t, M.bronze, 1.05).position.x = -.5; const d = SEA.dolphin(t, M.bronze, .85); d.position.set(.55, -.35, .35); d.rotation.y = .35 } else SEA[kind](t, M.bronze)
  })
  function cylTo(s, m) { part(s, new THREE.CylinderGeometry(.85, 1.05, .8, 12), m, 0, .4, 0) }
  // stone pots standing on the wall
  for (let i = 0; i < O.length; i += 8) { const [x, z] = O[i]; part(g, new THREE.CylinderGeometry(.78, .66, .98, 20), M.stone, x, .5, z); part(g, new THREE.CylinderGeometry(.84, .8, .12, 20), M.cap, x, 1.02, z); pots.push([x, z]) }
  const out = new THREE.Group(); out.add(collapse(g))
  const sh = new THREE.ShapeGeometry(new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2), pw = part(out, sh, water, 0, .34, 0); pw.castShadow = false; pw.receiveShadow = true
  // falling water: a sheet round the drum and a dome off the spout
  const s1 = streaks(), s2 = streaks(), wet = (map, opacity) => new THREE.MeshStandardMaterial({ color: '#fff', map, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, roughness: .25, emissive: '#9fc4d4', emissiveIntensity: .12 }); s1.repeat.set(9, 1); s2.repeat.set(5, 1)
  const sheet = part(out, new THREE.CylinderGeometry(5.22, 5.42, 1.6, 64, 1, true), wet(s1, .95), 0, 1.12, 0), prof = [...Array(15).keys()].map(i => { const k = i / 14; return new THREE.Vector2(.16 + 3.75 * Math.pow(k, .8), 6.95 + .35 * Math.sin(k * 2.2) - 5 * k * k) }), veil = part(out, new THREE.LatheGeometry(prof, 48), wet(s2, .9))
  const foam = part(out, new THREE.RingGeometry(5.2, 6.7, 56, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .9, map: canvasTex(512, 512, (c, w) => { const q = c.createRadialGradient(256, 256, 196, 256, 256, 256); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w) }) }), 0, .37, 0); for (const m of [sheet, veil, foam]) m.castShadow = false
  const N = 1900, pos = new Float32Array(N * 3), jet = []
  for (let i = 0; i < N; i++) { const q = i % 5, h = k => hash(i * 1.3 + k), j = (h(1) - .5) * .35
    if (q < 3) { const n = Math.floor(h(2) * 15), a = n / 15 * 6.283 + .1, r0 = 7.1 + (n % 3) * .5, d = a + (n % 2 ? 1 : -1) * 1.4; jet.push([Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(d) * 1.5 + j, 4 + j, Math.sin(d) * 1.5 + j, .34, h(3)]) }        // little hoops of water in the pool
    else if (q === 3) { const a = h(4) * 6.283, v = 2.2 + h(5); jet.push([0, 0, Math.cos(a) * v, 2.4 + j * 3, Math.sin(a) * v, 6.9, h(6), 1.45]) }
    else { const a = h(7) * 6.283; jet.push([Math.cos(a) * 5.4, Math.sin(a) * 5.4, Math.cos(a) * (.5 + h(8) * .9), 1.3 + h(9) * 1.4, Math.sin(a) * (.5 + h(8) * .9), .36, h(6)]) } }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const drops = new THREE.Points(pg, new THREE.PointsMaterial({ map: canvasTex(32, 32, c => { const r = c.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 32, 32) }), size: .3, transparent: true, opacity: .85, depthWrite: false })); drops.frustumCulled = false; out.add(drops)
  out.position.set(cx, Y, cz); out.flow = t => { s1.offset.y = t * .85; s2.offset.y = t * .6; wtex.offset.set(t * .012, Math.sin(t * .3) * .03); jet.forEach(([x, z, vx, vy, vz, y, ph, life], i) => { const T = life || vy / 4.9, k = ((t / T + ph) % 1) * T; pos[i * 3] = x + vx * k; pos[i * 3 + 1] = y + vy * k - 4.9 * k * k; pos[i * 3 + 2] = z + vz * k }); pg.attributes.position.needsUpdate = true }
  for (let x = -20; x <= 20; x++) for (let z = -20; z <= 20; z++) if (inside(grow(O, .9), x, z)) park.shut(cx + x, cz + z, .4); return out
}

function pavilion(g, M, x, z, shut) {
  const R = 4.5, at = (r, i) => [x + Math.cos(i * Math.PI / 4 + .39) * r, z + Math.sin(i * Math.PI / 4 + .39) * r], oct = (r0, r1, h, y, m, flat = true) => { const q = part(g, new THREE.CylinderGeometry(r1, r0, h, 8, 1).toNonIndexed(), m, x, Y + y + h / 2, z); q.rotation.y = Math.PI / 8; if (flat) q.geometry.computeVertexNormals(); return q }
  oct(R + .5, R + .45, .1, 0, M.slab)
  for (let i = 0; i < 8; i++) {
    const [a, b] = at(R - .5, i), [c, d] = at(R - .5, i + 1); part(g, new THREE.BoxGeometry(.5, .5, .5), M.slab, a, Y + .3, b); part(g, new THREE.CylinderGeometry(.11, .14, 2.5, 10), M.green, a, Y + 1.7, b); part(g, new THREE.CylinderGeometry(.24, .12, .22, 10), M.green, a, Y + 2.92, b); shut(a, b, .3)
    const beam = part(g, new THREE.BoxGeometry(Math.hypot(c - a, d - b), .34, .16), M.green, (a + c) / 2, Y + 3.12, (b + d) / 2); beam.rotation.y = -Math.atan2(d - b, c - a)
    for (const k of [.16, .84]) { const e = part(g, new THREE.TorusGeometry(.5, .04, 5, 10, Math.PI / 2), M.green, a + (c - a) * k, Y + 2.48, b + (d - b) * k); e.rotation.y = -Math.atan2(d - b, c - a); e.rotation.z = k < .5 ? Math.PI / 2 : 0 }
    const [p, q] = at(R + .75, i), [u, v] = at(.95, i); const rib = new THREE.TubeGeometry(new THREE.LineCurve3(V(p, Y + 3.27, q), V(u, Y + 4.98, v)), 1, .055, 5); part(g, rib, M.seam, 0, 0, 0)
    const [p2, q2] = at(R + .75, i + 1), [u2, v2] = at(.95, i + 1); for (let n = 1; n < 7; n++) { const k = n / 7; part(g, new THREE.TubeGeometry(new THREE.LineCurve3(V(p + (p2 - p) * k, Y + 3.27, q + (q2 - q) * k), V(u + (u2 - u) * k, Y + 4.98, v + (v2 - v) * k)), 1, .022, 4), M.seam, 0, 0, 0) }
  }
  oct(R + .78, R + .78, .16, 3.14, M.seam); oct(R + .75, .95, 1.72, 3.26, M.roof)
  oct(.82, .82, .78, 4.95, M.green); oct(.84, .84, .46, 5.1, M.glass); for (let i = 0; i < 8; i++) { const [a, b] = at(.84, i); part(g, new THREE.BoxGeometry(.1, .6, .1), M.green, a, Y + 5.33, b) } oct(1.16, 1.16, .07, 5.7, M.seam); oct(1.14, .06, .66, 5.76, M.roof); part(g, new THREE.SphereGeometry(.11, 10, 8), M.seam, x, Y + 6.5, z); part(g, new THREE.ConeGeometry(.045, .4, 6), M.seam, x, Y + 6.76, z)
  part(g, new THREE.CylinderGeometry(.95, .75, .62, 20), M.slab, x, Y + .4, z); part(g, new THREE.SphereGeometry(.9, 14, 8), M.leaf, x, Y + .75, z).scale.y = .6; shut(x, z, 1)
}
function lamp(g, M, x, z, shut) {
  const c = (r0, r1, y0, y1, n = 12) => part(g, new THREE.CylinderGeometry(r1, r0, y1 - y0, n), M.lamp, x, Y + (y0 + y1) / 2, z); c(.4, .38, 0, .14); c(.34, .2, .14, .5); c(.26, .26, .5, .58); c(.17, .11, .58, 1.05); c(.1, .07, 1.05, 4.3); c(.15, .15, 3.1, 3.18); c(.16, .22, 4.15, 4.35); shut(x, z, .5)
  const head = (a, y, b) => { const q = [[.05, 0], [.12, .06], [.2, .34], [.235, .58], [.2, .66]].map(p => new THREE.Vector2(...p)); part(g, new THREE.LatheGeometry(q, 10), M.lens, a, y, b); for (let i = 0; i < 5; i++) { const t = i * 1.2566, A = Math.cos(t), S = Math.sin(t); part(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map(p => V(a + A * (p.x + .012), y + p.y, b + S * (p.x + .012)))), 6, .013, 4), M.lamp) } part(g, new THREE.ConeGeometry(.27, .2, 10), M.lamp, a, y + .75, b); part(g, new THREE.SphereGeometry(.045, 8, 6), M.lamp, a, y + .88, b); part(g, new THREE.SphereGeometry(.09, 8, 6), M.lamp, a, y, b) }
  head(x, Y + 4.72, z); part(g, new THREE.CylinderGeometry(.04, .05, .5, 8), M.lamp, x, Y + 4.5, z); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .6, C = Math.cos(a), S = Math.sin(a); part(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x, Y + 4.05, z), V(x + C * .26, Y + 3.98, z + S * .26), V(x + C * .44, Y + 4.26, z + S * .44)]), 8, .035, 6), M.lamp); head(x + C * .44, Y + 4.26, z + S * .44) }
}

// A painted sheet laid on the terrain's own grid, so it never sinks into a slope.
export function sheet(park, x0, x1, z0, z1, tex) {
  tex.flipY = false
  const { step, w, heights } = park.d, i0 = Math.ceil((x0 + park.W / 2) / step), i1 = Math.floor((x1 + park.W / 2) / step), j0 = Math.ceil((z0 + park.H / 2) / step), j1 = Math.floor((z1 + park.H / 2) / step), p = [], uv = [], ix = [], n = i1 - i0 + 1
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i * step - park.W / 2, z = j * step - park.H / 2, k = (j - j0) * n + i - i0; p.push(x, heights[j * w + i] / 10 + .06, z); uv.push((x - x0) / (x1 - x0), (z - z0) / (z1 - z0)); if (i < i1 && j < j1) ix.push(k, k + n, k + 1, k + n, k + n + 1, k + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals()
  const m = new THREE.Mesh(g, std('#fff', .78, { map: tex, alphaTest: .5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); m.receiveShadow = true; park.map.getContext('2d', { willReadFrequently: true }).drawImage(tex.image, x0, z0, x1 - x0, z1 - z0); return m
}
// Pale stone with pink tile, and green slate ribbons that sweep out from the pool.
function paving(park, holes) {
  const x0 = 452, x1 = 594, z0 = -291, z1 = -160, [cx, cz] = F
  const tex = canvasTex(3072, Math.round(3072 * (z1 - z0) / (x1 - x0)), (c, w) => {
    const u = w / (x1 - x0); c.scale(u, u); c.translate(-x0, -z0)
    const strip = (a, b, C, D, W) => { c.save(); c.translate(a, b); c.rotate(Math.atan2(D - b, C - a)); c.rect(0, -W / 2, Math.hypot(C - a, D - b), W); c.restore() }
    c.beginPath(); c.arc(cx, cz, 57, 0, 7); strip(511, -227, 451, -216, 13); strip(537, -207, 544, -159, 15); c.clip(); c.fillStyle = '#b3a59b'; c.fillRect(x0, z0, 200, 200)
    c.strokeStyle = 'rgba(92,78,72,.55)'; c.lineWidth = .05; for (const r of [31, 38.5, 46, 53.5]) { c.beginPath(); c.arc(cx, cz, r, 0, 7); c.stroke() } for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18; c.beginPath(); c.moveTo(cx + Math.cos(a) * 24, cz + Math.sin(a) * 24); c.lineTo(cx + Math.cos(a) * 62, cz + Math.sin(a) * 62); c.stroke() }
    const pink = ['#927775', '#a28a86', '#ae9b95', '#86696a', '#9b817e', '#b4a49d'], tiles = clip => { c.save(); c.beginPath(); clip(); c.clip(); c.fillStyle = '#7b6664'; c.fillRect(x0, z0, 200, 200); let n = 0; for (let z = z0; z < z1; z += .6, n++) for (let x = x0 - hash(n) * 1.2; x < x1; x += 1.2) { c.fillStyle = pink[Math.floor(hash(x * 1.7 + n * 9.1) * 6)]; c.fillRect(x + .012, z + .012, 1.176, .576) } c.restore() }
    tiles(() => c.arc(cx, cz, 24.5, 0, 7)); tiles(() => { c.arc(cx, cz, 52, -1.86, -1.28); c.arc(cx, cz, 34, -1.28, -1.86, true); c.closePath() }); tiles(() => { c.arc(cx, cz, 52, 2.75, 3.2); c.arc(cx, cz, 33, 3.2, 2.75, true); c.closePath() }); tiles(() => { c.arc(cx, cz, 52, 1.28, 1.62); c.arc(cx, cz, 33, 1.62, 1.28, true); c.closePath() })
    const slate = clip => { c.save(); c.beginPath(); clip(); c.fillStyle = '#66796f'; c.fill(); c.clip(); for (let i = 0; i < 5200; i++) { const x = cx - 58 + hash(i) * 116, z = cz - 58 + hash(i + .4) * 116, s = .5 + hash(i + .7) * 1; c.fillStyle = `hsla(${150 + hash(i + 1) * 18},${6 + hash(i + 2) * 9}%,${36 + hash(i + 3) * 22}%,.6)`; c.beginPath(); for (let k = 0; k < 5; k++) c.lineTo(x + Math.cos(k * 1.257 + i) * s * (.6 + hash(i + k) * .6), z + Math.sin(k * 1.257 + i) * s * (.6 + hash(i + k + 5) * .6)); c.fill() } c.restore() }
    slate(() => { for (let i = 0; i < 5; i++) { const at = t => { const r = 17 + 34 * t, a = i * 1.2566 + .35 + 1.75 * Math.pow(t, .75); return [cx + Math.cos(a) * r, cz + Math.sin(a) * r] }, edge = e => [...Array(41).keys()].map(k => { const t = .02 + k / 40 * .96, [x, z] = at(t), [X, Z] = at(t + .01), l = Math.hypot(X - x, Z - z), w = e * (1.9 * Math.sin(Math.PI * t) + .1); return [x - (Z - z) / l * w, z + (X - x) / l * w] }); [...edge(1), ...edge(-1).reverse()].forEach((p, k) => k ? c.lineTo(...p) : c.moveTo(...p)); c.closePath() } })
    for (let i = 0; i < 16000; i++) { c.fillStyle = hash(i) < .5 ? 'rgba(255,245,235,.07)' : 'rgba(40,30,30,.06)'; const s = .03 + hash(i + .5) ** 3 * .16; c.beginPath(); c.ellipse(x0 + hash(i + .1) * 142, z0 + hash(i + .2) * 131, s, s * .7, i, 0, 7); c.fill() }
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; for (const p of holes) { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill() }
  }); return sheet(park, x0, x1, z0, z1, tex)
}

export function plaza(park) {
  const d = park.d, g = new THREE.Group(), s = new THREE.Group(), shut = (x, z, r) => park.shut(x, z, r), near = (a, r) => { const [x, z] = mid(a.p); return rad(x, z) < r }, size = a => { const x = pairs(a.p).map(v => v[0]); return Math.max(...x) - Math.min(...x) }
  const pool = d.areas.find(a => a.k === 'water' && near(a, 6)), bed = d.areas.find(a => a.k === 'grass' && near(a, 6)), rings = d.areas.filter(a => a.k === 'grass' && near(a, 48) && size(a) < 12).map(a => mid(a.p)), woods = d.areas.filter(a => a.k === 'wood')
  const M = { slab: std('#aaa08f', .9), green: std('#5b9384', .55, { metalness: .1 }), roof: std('#8cc7b3', .5, { metalness: .15 }), seam: std('#74b09c', .5, { metalness: .15 }), glass: std('#31484a', .15, { metalness: .3 }), leaf: std('#4b6a35', .95), lamp: std('#3c7a6a', .45, { metalness: .2 }), lens: std('#dfe8e2', .2, { emissive: '#fff1cf', emissiveIntensity: .2 }), soil: std('#4a5a2e', 1), cap: std('#bdb4a0', .85) }
  const f = fountain(park, pairs(pool.p), pairs(bed.p)); for (const [x, z] of park.pavilions) pavilion(s, M, x, z, shut)
  for (const [x, z] of rings) { part(s, new THREE.CylinderGeometry(4.3, 4.4, .5, 40), M.slab, x, Y + .25, z); part(s, new THREE.TorusGeometry(4.2, .2, 6, 44).rotateX(Math.PI / 2), M.cap, x, Y + .5, z).scale.y = .5; part(s, new THREE.CylinderGeometry(3.8, 3.95, .3, 32), M.soil, x, Y + .58, z); for (let i = 0; i < 16; i++) { const a = i * .393, q = part(s, new THREE.SphereGeometry(.62, 9, 6), M.leaf, x + Math.cos(a) * 3.3, Y + .72, z + Math.sin(a) * 3.3); q.scale.y = .62 } shut(x, z, 4.6) }
  const busy = [...rings.map(r => [...r, 6.5]), ...park.pavilions.map(r => [...r, 7.5]), [534.4, -270, 9], [537, -200, 7], [505, -226, 7]], ok = (x, z) => busy.every(([a, b, r]) => Math.hypot(a - x, b - z) > r) && !woods.some(w => inside(pairs(w.p), x, z))
  for (const [r, n, o] of [[26.5, 10, .2], [43.5, 16, .1]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + o, x = F[0] + Math.cos(a) * r, z = F[1] + Math.sin(a) * r; if (ok(x, z)) lamp(s, M, x, z, shut) } for (const e of [-1, 1]) lamp(s, M, 534.4 + e * 11, -279, shut)
  // stone bowls and green bins
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .35, x = F[0] + Math.cos(a) * 38, z = F[1] + Math.sin(a) * 38; if (!ok(x, z)) continue; if (i % 3) { part(s, new THREE.CylinderGeometry(1, .6, .6, 20), M.slab, x, Y + .36, z); part(s, new THREE.SphereGeometry(.92, 12, 7), M.leaf, x, Y + .66, z).scale.y = .5; shut(x, z, 1) } else for (const e of [-.4, .4]) { part(s, new THREE.BoxGeometry(.68, 1.05, .68), M.lamp, x + e, Y + .53, z); part(s, new THREE.BoxGeometry(.74, .1, .74), M.green, x + e, Y + 1.1, z); shut(x + e, z, .4) } }
  const hm = hedgeMat(); for (const w of woods) { const q = pairs(w.p); q.forEach(([x, z], i) => { const [X, Z] = q[(i + 1) % q.length], L = Math.hypot(X - x, Z - z); if (rad(x, z) > 58 || rad(X, Z) > 58 || L < .5) return; const b = hedge(L + .8, 1.9, 1.5, hm); b.position.set((x + X) / 2, park.height((x + X) / 2, (z + Z) / 2) + .9, (z + Z) / 2); b.rotation.y = -Math.atan2(Z - z, X - x); s.add(b); for (let k = 0; k <= L; k++) shut(x + (X - x) * k / L, z + (Z - z) * k / L, .6) }) }
  const dates = [[517.5, -279], [551.3, -279], [586, -236], [583, -212], [492, -262], [576, -192], [506, -181]].map(([x, z], i) => [x, z, 1 + hash(i) * .2])
  g.add(f, collapse(s), paving(park, [...woods.map(a => a.p), pool.p]), shadeTrees(rings, park.land), palms(dates, park.land, true)); return { group: g, flow: f.flow }
}
