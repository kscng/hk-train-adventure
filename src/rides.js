// Everything you can ride. Each ride: { group, eye, update(dt, riding), start(), time }. `eye` is where a rider's head is.
import { THREE, Path, sweep, part, lambert, hash, clamp } from './world.js'
import { collapse } from './nature.js'
import { bus } from './mainstreet.js'
const C = ['#ff5d6c', '#ffc53d', '#3fb8f0', '#5cc96b', '#a77bf3', '#ff8f3f', '#ff7fc0', '#38cfc0']
const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cyl = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n), ball = r => new THREE.SphereGeometry(r, 14, 10)
const eyeIn = (o, x, y, z) => { const e = new THREE.Object3D(); e.position.set(x, y, z); o.add(e); return e }
function rider(o, x, y, z, i) { part(o, new THREE.CapsuleGeometry(.24, .4, 3, 8), C[Math.abs(Math.round(i)) % C.length], x, y + .35, z); part(o, ball(.2), '#eec19c', x, y + .98, z) }

export function pathRide(d, land) {      // d: { n, k, p, loop } from the map
  const g = new THREE.Group(), k = d.k, coaster = k === 'coaster', transit = k === 'cable' || k === 'funicular'
  const P = Path.from(d.p, (x, z) => land(x, z), k === 'cable' ? 6 : 1.5, d.loop || coaster); P.smoothY(coaster ? 30 : k === 'cable' ? 12 : 8)
  if (k === 'boat') P.y = P.y.map(v => v + .1)
  if (k === 'train') P.y = P.y.map(v => v + .35)
  if (k === 'cable') { P.y = P.y.map(v => v + 26); P.smoothY(14) }
  let top = 0
  if (coaster) {        // ponytail: the map has no track heights, so hills are made up; track may cross itself at the same height
    const H = clamp(P.len / 26, 8, 30), hills = Math.max(2, Math.round(P.len / 130))
    P.y = P.y.map((v, i) => { const u = i / P.n, t = (u - .24) / .76; return Math.max(v, land(P.x[i], P.z[i])) + 2 + (u < .05 ? 0 : u < .2 ? H * (1 - Math.cos((u - .05) / .15 * Math.PI)) / 2 : u < .24 ? H : H * (1 - t) ** .8 * (.5 + .5 * Math.cos(t * hills * 2 * Math.PI))) }); P.smoothY(4); top = Math.max(...P.y)
  }
  // track
  const steel = lambert(coaster ? (/Hair/.test(d.n) ? '#e8452f' : /Arctic|Sleigh/.test(d.n) ? '#4fb6e8' : /Dragon/.test(d.n) ? '#f2b632' : '#9a5b34') : '#6a6660', { side: 2 }), L = P.len
  if (coaster || k === 'train') {
    for (const x of [-.55, .55]) sweep(g, P, 0, L, 1.5, [[x - .08, 0], [x, .14], [x + .08, 0], [x, -.1]], steel, { close: true, piece: 400 })
    if (coaster) sweep(g, P, 0, L, 1.5, [[-.18, -.35], [0, -.2], [.18, -.35], [0, -.55]], steel, { close: true, piece: 400 })
    const n = Math.floor(L / (coaster ? 2.5 : 1.3)), ties = new THREE.InstancedMesh(box(1.5, .1, .25), lambert(coaster ? '#dfe3e6' : '#7a5a3c'), n), o = new THREE.Object3D(), legs = []
    for (let i = 0; i < n; i++) { P.place(o, i * L / n, 1, -.1); o.scale.setScalar(1); o.updateMatrix(); ties.setMatrixAt(i, o.matrix); if (coaster && i % 4 === 0) { const h = o.position.y - land(o.position.x, o.position.z); h > 1.5 && legs.push([o.position.x, o.position.y - .4, o.position.z, h + 1]) } }
    g.add(ties); const m = new THREE.InstancedMesh(cyl(.16, .22, 1, 7).translate(0, -.5, 0), lambert('#f2f2ee'), legs.length || 1); o.rotation.set(0, 0, 0)
    legs.forEach(([x, y, z, h], i) => { o.position.set(x, y, z); o.scale.set(1, h, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.castShadow = true; if (legs.length) g.add(m)
  } else if (k === 'cable') {
    sweep(g, P, 0, L, 6, [[-.06, 0], [0, .1], [.06, 0]], lambert('#3b4248', { side: 2 }), { close: true })
    for (let s = 0; s < L / 2; s += 120) { const p = P.pos(s), y = land(p.x, p.z); part(g, cyl(.45, .8, p.y - y + 3, 8), '#e4e8ea', p.x, (p.y + y) / 2, p.z) }
  } else if (k === 'funicular') {
    for (let i = 0; i < P.n; i++) P.y[i] -= 14; P.smoothY(20)
    sweep(g, P, 0, L, 4, Array.from({ length: 9 }, (_, i) => [Math.cos(i * Math.PI / 4) * 4, Math.sin(i * Math.PI / 4) * 4 + 2]), new THREE.MeshBasicMaterial({ color: '#0c3e5c', side: 2 }))
    for (let s = 0; s < L; s += 7) { const o = new THREE.Group(); P.place(o, s); const t = new THREE.Mesh(new THREE.TorusGeometry(3.8, .12, 6, 28), new THREE.MeshBasicMaterial({ color: C[Math.round(s / 7) % C.length] })); t.position.y = 2; o.add(t); g.add(o) }
  }
  // vehicles
  const cars = [], N = k === 'cable' ? Math.floor(L / 75) : k === 'boat' ? (L > 300 ? 3 : 2) : k === 'train' ? 4 : k === 'funicular' ? 3 : k === 'bus' ? 1 : 5, gap = k === 'cable' ? L / N : k === 'boat' ? L / N : k === 'train' ? (L < 120 ? 2.6 : 7.2) : k === 'funicular' ? 6.5 : 2.9
  for (let i = 0; i < N; i++) {
    const c = new THREE.Group(), col = C[(i + d.n.length) % C.length], small = k === 'train' && L < 120
    if (k === 'bus') c.add(bus())
    else if (k === 'cable') { part(c, new THREE.SphereGeometry(1.25, 14, 10), col, 0, -2.9, 0).scale.y = .55; part(c, cyl(1.2, 1.2, .5), col, 0, -3.2, 0); part(c, box(.1, 2.2, .1), '#444', 0, -1.1, 0); part(c, cyl(1.15, 1.15, .9), lambert('#bfe6f5', { transparent: true, opacity: .45 }), 0, -2.6, 0) }
    else if (k === 'boat') { const h = part(c, cyl(1.25, .9, 5.2, 10), /Rapids/.test(d.n) ? '#e0a02e' : '#8a5a35', 0, .35, 0); h.rotation.x = Math.PI / 2; h.scale.set(1, 1, .6); part(c, box(2, .12, 4), '#d9b27c', 0, .72, 0); if (!/Rapids/.test(d.n)) { for (const [x, z] of [[-.9, -1.8], [.9, -1.8], [-.9, 1.8], [.9, 1.8]]) part(c, cyl(.05, .05, 1.9), '#fff', x, 1.6, z); part(c, box(2.3, .12, 4.3), col, 0, 2.6, 0) } for (const z of [0, 1.2]) for (const x of [-.5, .5]) rider(c, x, .75, z, i * 4 + x * 2 + 3) }
    else if (k === 'train' && !small && i === 0) {        // steam engine; its front is -z
      const G = '#1f6a4a', R = '#a8282a', K = '#24282a', Y = lambert('#d9a93a'), b = (r, l, c1, y, z) => part(c, cyl(r, r, l, 20).rotateX(Math.PI / 2), c1, 0, y, z)
      b(.62, 3.3, G, 1.5, -.9); b(.64, .5, K, 1.5, -2.6); for (const z of [-2.2, -1.2, -.2]) b(.65, .07, Y, 1.5, z); part(c, cyl(.17, .2, .75), K, 0, 2.35, -2.35); part(c, cyl(.42, .17, .45), K, 0, 2.9, -2.35); part(c, cyl(.24, .24, .4), Y, 0, 2.25, -1.4); part(c, ball(.24), Y, 0, 2.45, -1.4); part(c, cyl(.2, .2, .35), Y, 0, 2.2, -.5)
      part(c, box(1.7, .22, 5.9), R, 0, .78, 0); part(c, box(1.75, 1.15, 1.7), R, 0, 1.45, 1.6); for (const x of [-.8, .8]) for (const z of [.82, 2.38]) part(c, box(.12, 1, .12), R, x, 2.5, z); part(c, box(2.1, .14, 2.2), K, 0, 3.05, 1.6); part(c, box(.4, .4, .3), Y, 0, 2.3, -2.95); part(c, ball(.14), '#fff6cf', 0, 2.3, -3.1); rider(c, .3, 1.3, 1.6, 3)
      const f = part(c, new THREE.ConeGeometry(1.05, 1, 4, 1), R, 0, .45, -2.95); f.rotation.set(-Math.PI / 2, Math.PI / 4, 0); f.scale.z = .5; for (const x of [-.72, .72]) { for (const z of [-.9, .3, 1.5]) { const w = part(c, cyl(.48, .48, .12, 20).rotateZ(Math.PI / 2), R, x, .5, z); part(c, cyl(.14, .14, .16).rotateZ(Math.PI / 2), Y, x, .5, z) } part(c, box(.06, .1, 2.6), '#b9bfc2', x * 1.14, .5, .3) }
    }
    else if (k === 'train' && i === 0) { const b = part(c, cyl(small ? .35 : .75, small ? .35 : .75, small ? 1.4 : 3.4), '#2f7d4f', 0, small ? .7 : 1.45, small ? -.3 : -.8); b.rotation.x = Math.PI / 2; part(c, box(small ? .9 : 1.9, small ? 1.1 : 2.3, small ? .8 : 1.9), '#c8392f', 0, small ? .8 : 1.6, small ? .7 : 1.9); part(c, cyl(small ? .18 : .35, small ? .1 : .2, small ? .5 : 1), '#333', 0, small ? 1.2 : 2.6, small ? -.7 : -2) }
    else if (k === 'train') { const q = small ? .42 : 1; part(c, box(1.9 * q, .9 * q, 6 * q), col, 0, .9 * q, 0); part(c, box(2.1 * q, .12, 6.3 * q), '#fff3d6', 0, 2.9 * q, 0); for (const z of [-2.8, 0, 2.8]) for (const x of [-.9, .9]) part(c, box(.08, 1.7 * q, .08), '#fff', x * q, 2 * q, z * q); if (!small) for (const z of [-2, 2]) for (const x of [-.72, .72]) part(c, cyl(.34, .34, .1, 16).rotateZ(Math.PI / 2), '#2c2f31', x, .36, z); if (!small) for (const z of [-1.4, 1.4]) rider(c, hash(i + z) - .5, 1, z, i * 2 + z + 4) }
    else if (k === 'funicular') { part(c, box(2.4, 2.4, 6), '#2aa7c9', 0, 1.5, 0); part(c, box(2.45, .9, 5.4), '#0e2d3d', 0, 1.9, 0) }
    else { part(c, box(1.35, .5, 2.5), col, 0, .45, 0); part(c, box(1.35, .6, .15), '#333', 0, .95, 1); if (i) for (const x of [-.32, .32]) rider(c, x, .5, .35, i * 2 + x * 2); else { const f = part(c, new THREE.ConeGeometry(.66, 1, 4), col, 0, .5, -1.7); f.rotation.set(-Math.PI / 2, Math.PI / 4, 0) } }
    const q = collapse(c); g.add(q); cars.push(q)      // one piece per colour
  }
  const eye = k === 'bus' ? eyeIn(cars[0], .4, 4.3, -1.3) : k === 'cable' ? eyeIn(cars[0], 0, -2.45, 0) : k === 'funicular' ? eyeIn(cars[0], 0, 2.2, -3.4) : k === 'boat' ? eyeIn(cars[0], 0, 2, -1.2) : k === 'train' ? eyeIn(cars[L < 120 ? 1 : 1], L < 120 ? 0 : .45, L < 120 ? 1.6 : 2.15, 0) : eyeIn(cars[0], 0, 1.5, .1)
  let s = coaster ? L * .01 : 0, v = 0, done = 0, goal = transit ? L / 2 : L, roll = 0, from = 0; const d1 = new THREE.Vector3(), d2 = new THREE.Vector3()
  const put = dt => cars.forEach((c, i) => {
    let r = 0; const q = s - i * gap
    if (coaster) { P.dir(q - 3, d1); P.dir(q + 3, d2); const turn = d1.x * d2.z - d1.z * d2.x; r = clamp(-turn * v * v * .018, -.9, .9); if (!i) { roll += (r - roll) * Math.min(1, dt * 5); r = roll } }
    if (k === 'boat') r = Math.sin(performance.now() / 700 + i) * .025
    P.place(c, q, 1, k === 'boat' ? .15 * Math.sin(performance.now() / 900 + i) * .4 : 0, r); if (k === 'cable') { c.rotation.x = 0; c.rotation.z = Math.sin(performance.now() / 1300 + i) * .03 }
  }); put(1)
  return {
    group: g, eye, path: P, kind: k, dark: k === 'funicular', transit,
    ends: transit ? [P.pos(0), P.pos(L / 2)] : [P.pos(0)],
    start(end = 0) { from = s = end ? L / 2 : 0; done = 0; v = 0; put(1) },
    update(dt, riding) {
      if (!riding && k === 'funicular') return false
      const u = (((s % L) + L) % L) / L
      if (coaster) { if (!riding) v = 0; else if (u < .05) v += (6 - v) * dt * 2; else if (u < .2) v += (7.5 - v) * dt * 2; else if (u > .965) v += (5 - v) * dt * 2.5; else v += (Math.sqrt(36 + 13 * Math.max(0, top - P.pos(s).y)) - v) * Math.min(1, dt * 3) }
      else v = k === 'cable' ? (riding ? 24 : 5) : k === 'funicular' ? 9 : k === 'train' ? (L < 120 ? 3 : riding ? 16 : 7) : /Rapids/.test(d.n) ? 7.5 : k === 'bus' ? (riding ? 7 : 3.5) : riding ? 8 : 3
      s += v * dt; if (riding) done += v * dt; put(dt); return riding && done >= goal * (L < 120 ? 2 : 1) - (coaster ? 2 : 0)
    }, get speed() { return v }, get far() { return from ? 0 : 1 }
  }
}

const horse = (g, col) => { part(g, new THREE.CapsuleGeometry(.24, .7, 4, 8).rotateX(Math.PI / 2), col, 0, 1, 0); const n = part(g, new THREE.CapsuleGeometry(.14, .4, 3, 8), col, 0, 1.4, -.5); n.rotation.x = -.5; part(g, box(.2, .22, .45), col, 0, 1.68, -.75); part(g, box(.4, .1, .4), '#ffcf3f', 0, 1.28, .05); for (const [x, z] of [[-.15, -.35], [.15, -.35], [-.15, .35], [.15, .35]]) part(g, box(.1, .6, .1), col, x, .6, z); part(g, cyl(.04, .04, 3.3, 6), '#ffd76a', 0, 1.9, 0) }
export function spinRide(kind, r, seed = 0) {     // carousel, teacups, flyers, swings, wheel, drop tower, ship, half-pipe
  const g = new THREE.Group(), top = new THREE.Group(), seats = []; g.add(top); let eye, time = 32, step
  const ring = (n, rad, f) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, o = new THREE.Group(); o.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad); o.rotation.y = -a; f(o, i, a); top.add(o); seats.push(o) } }
  if (kind === 'carousel') {
    part(g, cyl(r, r + .3, .35, 32), '#f7e3c0', 0, .18, 0); part(top, cyl(.9, .9, 3.6), '#ffd76a', 0, 2, 0)
    const roof = new THREE.Group(); top.add(roof); for (let i = 0; i < 16; i++) part(roof, new THREE.CylinderGeometry(.1, r + .2, 1.9, 2, 1, false, i * Math.PI / 8, Math.PI / 8), C[(i % 2) * 2 + seed % 3], 0, 4.5, 0, { side: 2 }); part(roof, ball(.35), '#ffd76a', 0, 5.6, 0)
    ring(10, r * .76, (o, i) => horse(o, ['#fff', '#f6d9e6', '#d8e9f7', '#f7ecc9'][i % 4])); eye = eyeIn(seats[0], 0, 2.35, .25); step = (t, p) => { top.rotation.y = -p * .55; seats.forEach((s, i) => { s.position.y = .25 + Math.sin(p * 2 + i * 1.9) * .22 }) }
  } else if (kind === 'teacup') {
    part(g, cyl(r, r + .2, .3, 32), '#e9d7f5', 0, .15, 0); ring(6, r * .64, (o, i) => { part(o, cyl(1.35, .9, 1.1, 20), C[i], 0, .9, 0); part(o, cyl(1.7, 1.5, .12, 20), '#fff', 0, .36, 0); const h = part(o, new THREE.TorusGeometry(.35, .1, 6, 12), C[i], 1.45, .95, 0); part(o, cyl(.35, .35, .08), '#ffd76a', 0, 1.6, 0) })
    eye = eyeIn(seats[0], 0, 1.95, .75); step = (t, p) => { top.rotation.y = p * .4; seats.forEach((s, i) => { s.rotation.y = -p * (1.1 + i % 2 * .3) }) }
  } else if (kind === 'flyer' || kind === 'swing') {
    const sw = kind === 'swing', H = sw ? 8 : 4.5; part(g, cyl(sw ? .6 : 1, sw ? 1.1 : 1.8, H), C[seed % 8], 0, H / 2, 0); part(top, sw ? new THREE.ConeGeometry(r * .7, 1.6, 20) : ball(1.1), '#ffd76a', 0, H + .6, 0)
    ring(sw ? 12 : 8, .1, (o, i) => { const arm = new THREE.Group(); arm.position.y = sw ? H : H - 1; o.add(arm); o.arm = arm; const car = new THREE.Group(); arm.add(car); o.car = car
      if (sw) { arm.position.x = r * .62; part(car, cyl(.02, .02, 5, 4), '#555', 0, -2.5, 0); part(car, box(.6, .1, .6), C[i % 8], 0, -5, 0); part(car, box(.6, .6, .08), C[i % 8], 0, -4.7, .3); if (i) rider(car, 0, -5, 0, i) } else { part(arm, box(r * .9, .16, .16), '#f4f4f4', r * .45, 0, 0); car.position.x = r * .92; part(car, new THREE.CapsuleGeometry(.5, 1.1, 4, 10).rotateX(Math.PI / 2), C[i], 0, 0, 0); for (const x of [-.75, .75]) part(car, box(.8, .06, .5), '#fff', x, .1, 0); part(car, ball(.3), C[(i + 3) % 8], 0, .25, -.85) } })
    eye = eyeIn(seats[0].car, 0, sw ? -4 : 1, .1); step = (t, p, k) => { top.rotation.y = -p * (sw ? .95 : .6); seats.forEach((s, i) => { if (sw) s.car.rotation.z = .75 * k; else { const a = (.28 + .3 * Math.sin(t * .8 + i * .4)) * k - .12; s.arm.rotation.z = a; s.car.rotation.z = -a } }) }
  } else if (kind === 'wheel') {
    const R = clamp(r * 1.6, 5, 16); top.position.y = R + 1.6; for (const z of [-.9, .9]) { const t = part(top, new THREE.TorusGeometry(R, .12, 6, 48), C[seed % 8], 0, 0, z); for (let i = 0; i < 6; i++) { const b = part(top, box(R * 2, .1, .1), '#fff', 0, 0, z); b.rotation.z = i * Math.PI / 6 } for (const x of [-1, 1]) { const l = part(g, box(.3, R + 2.5, .3), '#e9edf0', x * R * .28, (R + 1.6) / 2, z * 1.7); l.rotation.z = x * .5 } }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2, o = new THREE.Group(); o.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); part(o, cyl(.85, .6, .8, 12), C[i % 8], 0, -1.1, 0); part(o, new THREE.ConeGeometry(1, .5, 12), C[i % 8], 0, .5, 0); part(o, cyl(.05, .05, 1.6, 5), '#fff', 0, -.2, 0); top.add(o); seats.push(o) }
    eye = eyeIn(seats[0], 0, .1, -.9); time = 40; step = (t, p) => { top.rotation.z = p * .165; seats.forEach(s => { s.rotation.z = -top.rotation.z }) }
  } else if (kind === 'drop') {
    const H = r > 7 ? 26 : 11; part(g, box(1.5, H, 1.5), '#5f8f4e', 0, H / 2, 0); part(g, cyl(3.4, 3.4, .5, 20), '#ffc53d', 0, H, 0); const o = new THREE.Group(); top.add(o); seats.push(o); part(o, cyl(2.3, 2.3, .4, 20), C[0], 0, .8, 0); for (let i = 1; i < 8; i++) rider(o, Math.sin(i * .785) * 2, .9, -Math.cos(i * .785) * 2, i)
    eye = eyeIn(o, 0, 2.1, -2.1); time = 30; step = t => { const q = (t % 10) / 10, h = q < .5 ? q / .5 : q < .62 ? 1 : q < .74 ? 1 - ((q - .62) / .12) ** 2 * .85 : .15 * (1 - (q - .74) / .26); o.position.y = h * (H - 4); o.rotation.y = t * .1 }
  } else if (kind === 'ship') {
    for (const z of [-2.2, 2.2]) for (const x of [-1, 1]) { const l = part(g, box(.35, 11, .35), '#7b5a3a', x * 2.6, 5, z); l.rotation.z = x * .5 } top.position.y = 9.5; const b = part(top, cyl(1.5, .9, 10, 10), '#a5522d', 0, -8, 0); b.rotation.z = Math.PI / 2; b.scale.set(.6, 1, 1); part(top, box(9, .15, 2.4), '#e2b66f', 0, -7.3, 0); for (const x of [-1.5, 1.5]) part(top, box(.2, 7.5, .2), '#7b5a3a', x, -3.7, 0); for (const x of [-3, -1.5, 1.5]) for (const z of [-.5, .5]) rider(top, x, -7.3, z, Math.round(x * 2 + z * 2) + 8)
    eye = eyeIn(top, 3.9, -5.7, 0); eye.rotation.y = Math.PI / 2; step = (t, p, k) => { top.rotation.z = Math.sin(t * 1.45) * 1.05 * k }
  } else {                                       // half-pipe racer
    const R = 11, arc = new THREE.TorusGeometry(R, .22, 6, 40, Math.PI * .96); for (const z of [-.7, .7]) { const t = part(g, arc, '#ff8f3f', 0, R + .6, z); t.rotation.z = Math.PI * 1.02 } for (const x of [-1, 1]) for (const z of [-1.4, 1.4]) part(g, cyl(.2, .2, R + 1, 8), '#3fb8f0', x * (R + .3), R / 2, z)
    top.position.y = R + .6; const o = new THREE.Group(); o.position.y = -R + .3; top.add(o); seats.push(o); part(o, box(4.6, .6, 1.7), '#e8452f', 0, .5, 0); part(o, box(1, .7, 1.5), '#24323d', -1.6, 1, 0); for (const x of [-.6, .5]) for (const z of [-.4, .4]) rider(o, x, .7, z, Math.round(x + z * 4) + 5); eye = eyeIn(o, 1.9, 2, 0); eye.rotation.y = -Math.PI / 2; step = (t, p, k) => { top.rotation.z = Math.sin(t * 1.7) * 1.4 * k }
  }
  let t = hash(seed) * 9, p = t, run = 0
  return { group: g, eye, time, kind, start() { t = 0; p = 0; run = 0 }, update(dt, riding) { t += dt; if (riding) { run += dt; const k = Math.min(1, run / 5, Math.max(0, (time - run) / 4)); p += dt * (riding ? .35 + k * 1.3 : .6); step(t, p, k) } else { p += dt * .6; step(t, p, kind === 'ship' || kind === 'pipe' ? .35 : .5) } return riding && run > time } }
}

// Indoor rides: a short track through a dark room of glowing things. fast = a star coaster, slow = a boat or car ride.
export function indoorRide(fast, seed) {
  const g = new THREE.Group(), pts = [], n = 14; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = (fast ? 46 : 26) * (.65 + hash(seed + i) * .5); pts.push(Math.cos(a) * r, Math.sin(a) * r) }
  const P = Path.from(pts, () => 0, 1, true); P.y = P.y.map((_, i) => fast ? 16 + 13 * Math.sin(i / P.n * 6 * Math.PI + seed) : .2); const L = P.len
  const glow = c => new THREE.MeshBasicMaterial({ color: c, side: 2 })
  sweep(g, P, 0, L, 2, fast ? [[-.6, 0], [-.5, .1], [-.4, 0]] : [[-2, 0], [2, 0]], glow(fast ? '#4f7bff' : '#2d6fae'), { close: fast }); if (fast) sweep(g, P, 0, L, 2, [[.4, 0], [.5, .1], [.6, 0]], glow('#ff4fc3'), { close: true })
  const stars = new Float32Array(2400); for (let i = 0; i < 800; i++) { const a = hash(i) * 6.28, b = hash(i + .5) * 2 - 1, r = 75 + hash(i + .2) * 30, q = Math.sqrt(1 - b * b); stars.set([Math.cos(a) * q * r, b * r + 12, Math.sin(a) * q * r], i * 3) }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(stars, 3)); g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#fff', size: fast ? .9 : .5 })))
  const toys = [], o = new THREE.Vector3(), d = new THREE.Vector3()
  for (let i = 0; i < 46; i++) { const s = i / 46 * L, side = i % 2 ? 1 : -1, off = side * (4.5 + hash(i) * 4); P.pos(s, o); P.dir(s, d); const c = C[i % 8], m = new THREE.Group(); m.position.set(o.x - d.z * off, o.y + (fast ? hash(i + 9) * 8 - 4 : 0), o.z + d.x * off)
    if (fast) part(m, [new THREE.IcosahedronGeometry(1.4), new THREE.TorusGeometry(1.6, .25, 6, 20), new THREE.OctahedronGeometry(1.5)][i % 3], glow(c))
    else { part(m, cyl(.1, .9, 1.7, 14), c, 0, 1, 0, { emissive: c, emissiveIntensity: .5 }); part(m, ball(.55), ['#f5cfae', '#c98f63', '#8d5a3b'][i % 3], 0, 2.25, 0, { emissive: '#553', emissiveIntensity: .5 }); part(m, new THREE.ConeGeometry(.5, .6, 10), C[(i + 3) % 8], 0, 2.95, 0, { emissive: C[(i + 3) % 8], emissiveIntensity: .5 }) }
    g.add(m); toys.push(m) }
  const car = new THREE.Group(), eye = eyeIn(car, 0, 1.5, 0); part(car, box(1.5, .55, 2.2), C[seed % 8], 0, .35, -.6, { emissive: C[seed % 8], emissiveIntensity: .3 }); g.add(car); let s = 0, v = 0
  return { group: g, eye, dark: true, indoor: true, kind: 'indoor', start() { s = 0; v = 0; P.place(car, 0) }, update(dt, riding) { if (!riding) return false; const t = performance.now() / 1000; v += ((fast ? 13 + (29 - P.pos(s).y) * .5 : 4.6) - v) * dt * 2; s += v * dt; P.place(car, s); toys.forEach((m, i) => { m.rotation.y = t * (i % 2 ? 1 : -1); if (!fast) m.position.y = Math.abs(Math.sin(t * 2.5 + i)) * .5 }); return s > L * (fast ? 2 : 1) } }
}

// Animals to meet
export function animal(name) {
  const g = new THREE.Group(), q = (body, limb, ear, s = 1, snout = .2) => { part(g, ball(.55 * s), body, 0, .75 * s, 0).scale.z = 1.45; part(g, ball(.4 * s), body, 0, 1.2 * s, -.85 * s); part(g, ball(snout * s), limb, 0, 1.08 * s, -1.2 * s); for (const x of [-1, 1]) { part(g, ear ? new THREE.ConeGeometry(.13 * s, .35 * s, 6) : ball(.15 * s), limb, x * .27 * s, 1.58 * s, -.8 * s); part(g, ball(.07 * s), '#111', x * .17 * s, 1.27 * s, -1.2 * s); for (const z of [-.45, .5]) part(g, cyl(.15 * s, .15 * s, .55 * s, 8), limb, x * .32 * s, .28 * s, z * s) } }
  const up = (a, b, beak, s = 1) => { part(g, new THREE.CapsuleGeometry(.33 * s, .6 * s, 4, 12), a, 0, .75 * s, 0); part(g, new THREE.CapsuleGeometry(.25 * s, .5 * s, 4, 12), b, 0, .68 * s, -.13 * s); part(g, ball(.27 * s), a, 0, 1.4 * s, 0); part(g, new THREE.ConeGeometry(.08 * s, .28 * s, 6).rotateX(-Math.PI / 2), beak, 0, 1.38 * s, -.35 * s); for (const x of [-1, 1]) { part(g, ball(.05 * s), '#111', x * .12 * s, 1.5 * s, -.22 * s); part(g, box(.08, .6 * s, .25 * s), a, x * .37 * s, .85 * s, 0) } }
  const fish = (c, s = 1) => { part(g, ball(.5 * s), c, 0, 1.6, 0).scale.set(.5, .8, 1.3); part(g, new THREE.ConeGeometry(.4 * s, .6 * s, 4), c, 0, 1.6, .85 * s).rotation.x = -Math.PI / 2; for (const x of [-1, 1]) part(g, ball(.07 * s), '#111', x * .2 * s, 1.7, -.45 * s) }
  if (/panda|sichuan/i.test(name)) q('#fbfbf8', '#26262a', false, 1.25); else if (/south pole/i.test(name)) up('#262b38', '#fff', '#f5a623'); else if (/fox/i.test(name)) q('#fff', '#e7edf2', true, .8); else if (/north pole|theatre|pier|marine/i.test(name)) /bird/i.test(name) ? up('#e8452f', '#ffc53d', '#333', .8) : (part(g, ball(.6), '#7c8894', 0, .6, 0).scale.z = 1.9, part(g, ball(.42), '#7c8894', 0, 1.15, -.95), part(g, ball(.2), '#c9d1d8', 0, 1.02, -1.3), part(g, ball(.06), '#111', .16, 1.28, -1.3), part(g, ball(.06), '#111', -.16, 1.28, -1.3))
  else if (/gator|croc/i.test(name)) { q('#5f8f4e', '#49733b', false, .8, .28); part(g, new THREE.ConeGeometry(.35, 2, 8).rotateX(Math.PI / 2), '#5f8f4e', 0, .55, 1.6); part(g, box(.35, .18, .9), '#5f8f4e', 0, .85, -1.3) } else if (/meerkat/i.test(name)) up('#c79a62', '#ecd5ac', '#4a3524', .75); else if (/jelly/i.test(name)) { part(g, new THREE.SphereGeometry(.7, 16, 8, 0, 6.3, 0, 1.6), lambert('#ff9fd8', { transparent: true, opacity: .75, side: 2 }), 0, 2, 0); for (let i = 0; i < 6; i++) part(g, cyl(.04, .02, 1.3, 4), '#ffc6ea', Math.cos(i) * .35, 1.35, Math.sin(i) * .35) } else if (/goldfish|aqua/i.test(name)) fish('#ff8f2e', 1.2); else q('#b98a5a', '#8a6238', true, .9)
  return g
}
