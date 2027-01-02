// The driver's cab, from photos: three windows, and a desk whose buttons and dials really work.
// Same space as a car: front is -z, floor at 1.05, nose at about z = -11.
import { THREE, part, clamp } from './world.js'
import { canvasTex, collapse } from './nature.js'
import { std, soft } from './resorttrain.js'
const V = (x, y, z) => new THREE.Vector3(x, y, z), FZ = -10.75, PW = .86, PH = .62
export const EYE = V(.36, 2.78, -9.1)
const BTN = [['brake', -.27, -.145, .088, '#d9252b'], ['go', -.055, -.145, .088, '#1f9d48'], ['open', .16, -.11, .05, '#2f6fd6', 1], ['close', .31, -.11, .05, '#f0b81c', 1], ['horn', .19, -.255, .038, '#f0b81c']]

export function makeCab() {
  const g = new THREE.Group(), fix = new THREE.Group(), M = { white: std('#eceeed', .6, { side: 2, emissive: '#fff4dd', emissiveIntensity: .12 }), grey: std('#9aa19f', .55), mid: std('#7d8583', .6), dark: std('#23282b', .7), black: std('#101417', .5), rubber: std('#14181b', .9), red: std('#c8242a', .35), steel: std('#c6cbcd', .3, { metalness: .5 }), floor: std('#3a3f42', .9) }, f = (geo, m, x, y, z) => part(fix, geo, m, x, y, z)
  const tube = (m, r, pts, n = 24) => f(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), n, r, 7), m, 0, 0, 0)
  // front wall with its windows
  const wall = new THREE.Shape([[-1.5, 1.05], [1.5, 1.05], [1.5, 3.5], [-1.5, 3.5]].map(p => new THREE.Vector2(...p))), mid = [[-.4, 1.98], [.4, 1.98], [.4, 3.02], [-.4, 3.02]].map(p => new THREE.Vector2(...p)); wall.holes.push(new THREE.Path(mid))
  const win = (s, k, P) => { const x = a => s * (.96 + (a - .96) * k), y = b => 2.5 + (b - 2.5) * k, p = new P(); p.moveTo(x(.64), y(3.08)); p.lineTo(x(1.36), y(3.08)); p.quadraticCurveTo(x(1.28), y(2.4), x(.9), y(1.94)); p.lineTo(x(.57), y(1.94)); p.closePath(); return p }
  for (const s of [-1, 1]) { wall.holes.push(win(s, 1, THREE.Path)); const r = win(s, 1.06, THREE.Shape); r.holes.push(win(s, .95, THREE.Path)); f(new THREE.ExtrudeGeometry(r, { depth: .05, bevelEnabled: false }), M.rubber, 0, 0, FZ) }
  f(new THREE.ExtrudeGeometry(wall, { depth: .06, bevelEnabled: false }), M.white, 0, 0, FZ - .04)
  for (const [x, y, w, h] of [[0, 3.04, .88, .05], [0, 1.97, .88, .05], [-.42, 2.5, .05, 1.1], [.42, 2.5, .05, 1.1]]) f(new THREE.BoxGeometry(w, h, .08), M.dark, x, y, FZ + .04)
  for (const [a, b] of [[-1.05, -.78], [.72, 1.02]]) for (const e of [0, .05]) tube(M.black, .007, [[a + e, 1.93, FZ - .06], [b + e - .1, 2.75, FZ - .06]], 2)
  // the emergency door in the middle
  f(new THREE.BoxGeometry(.92, .9, .06), M.dark, 0, 1.5, FZ + .05); f(new THREE.BoxGeometry(.98, .26, .2), M.dark, 0, 3.27, FZ + .12); f(new THREE.BoxGeometry(.9, .03, .12), M.white, 0, 1.94, FZ + .08); tube(M.red, .019, [[-.36, 1.96, FZ + .14], [-.35, 2.05, FZ + .15], [-.3, 2.08, FZ + .15], [0, 2.08, FZ + .15], [.3, 2.08, FZ + .15], [.35, 2.05, FZ + .15], [.36, 1.96, FZ + .14]])
  const exit = std('#fff', .6, { map: canvasTex(128, 400, (c, w, h) => { c.fillStyle = '#eceeed'; c.fillRect(0, 0, w, h); c.fillStyle = '#12913f'; c.beginPath(); c.arc(64, 66, 58, 0, 7); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 25px "PingFang HK",sans-serif'; c.fillText('緊急出口', 64, 66); c.font = '600 14px sans-serif'; c.fillText('Emergency Exit', 64, 88); for (const y of [180, 262, 344]) { c.fillStyle = '#b9d9e6'; c.beginPath(); c.arc(64, y, 34, 0, 7); c.fill(); c.fillStyle = '#2b4a5c'; c.beginPath(); c.arc(64, y - 12, 8, 0, 7); c.fill(); c.fillRect(54, y - 2, 20, 26) } }) })
  for (const s of [-1, 1]) { f(soft(.15, 2.4, .2, .03), M.white, s * .525, 2.25, FZ + .12); f(new THREE.PlaneGeometry(.13, .4), exit, s * .525, 2.95, FZ + .222); f(new THREE.BoxGeometry(.05, 2.4, 1.7), M.white, s * 1.43, 2.3, FZ + .85) }
  f(new THREE.BoxGeometry(2.9, .05, 1.9), M.white, 0, 3.42, FZ + .9); f(soft(1.5, .08, 1, .03), M.grey, 0, 3.37, FZ + .8); f(new THREE.BoxGeometry(2.9, .05, 1.9), M.floor, 0, 1.03, FZ + .9)
  // left: cupboard, extinguisher, telephone
  f(soft(.84, .86, .5, .04), M.grey, -1.02, 1.48, FZ + .3); f(new THREE.BoxGeometry(.2, .5, .02), M.dark, -.74, 1.42, FZ + .555); f(new THREE.CylinderGeometry(.06, .065, .34, 16), M.red, -.74, 1.38, FZ + .6); f(new THREE.CylinderGeometry(.02, .04, .1, 10), M.black, -.74, 1.6, FZ + .6)
  for (const s of [-1, 1]) {
    f(soft(.12, .44, .3, .02), s < 0 ? M.dark : M.mid, s * 1.35, 2.5, FZ + .62); f(soft(.07, .15, .1, .025), M.black, s * 1.27, 2.72, FZ + .4); const c = []; for (let i = 0; i <= 120; i++) { const k = i / 120, a = i * 1.05; c.push([s * (1.27 - Math.sin(k * 3.14) * .05) + Math.cos(a) * .013, 2.64 - Math.sin(k * Math.PI) * .42 + k * .02, FZ + .4 + k * .3 + Math.sin(a) * .013]) } tube(M.black, .005, c, 480)
    for (let i = 0; i < 3; i++) f(new THREE.BoxGeometry(.01, .02, .03), new THREE.MeshBasicMaterial({ color: '#39e07b' }), s * 1.285, 2.64 - i * .05, FZ + .55)
  }
  // right: the desk
  f(soft(.9, .55, .5, .05), M.mid, 1, 1.32, FZ + .32); f(soft(.16, .74, .6, .05), M.mid, 1.36, 1.3, FZ + .9); f(new THREE.CylinderGeometry(.06, .065, .1, 20), M.steel, 1.36, 1.69, FZ + .76)
  const desk = new THREE.Group(); desk.position.set(.97, 1.83, FZ + .4); desk.rotation.set(-.72, -.16, 0, 'YXZ'); g.add(desk)
  const face = canvasTex(1376, 992, (c, w, h) => {
    const u = w / PW, X = x => w / 2 + x * u, Y = y => h / 2 - y * u, disc = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(X(x), Y(y), r * u, 0, 7); c.fill() }, text = (t, x, y, px, col = '#1e2628', wt = 700) => { c.fillStyle = col; c.font = `${wt} ${px}px "Avenir Next",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, X(x), Y(y)) }
    c.fillStyle = '#9aa39e'; c.fillRect(0, 0, w, h); c.fillStyle = '#6f797a'; c.fillRect(X(.09), Y(-.035), .32 * u, .265 * u); c.fillStyle = '#818b8a'; c.fillRect(X(-.4), Y(-.04), .47 * u, .26 * u)
    for (const [x, y, r, max, by, unit] of [[.0, .12, .115, 100, 20, 'km/h'], [-.27, .12, .115, 10, 2, 'brake']]) { disc(x, y, r + .013, '#1a1e20'); disc(x, y, r, '#0c0f11'); for (let i = 0; i <= 20; i++) { const a = (225 - i * 13.5) * Math.PI / 180, big = i % 4 === 0, r0 = r * (big ? .8 : .88); c.strokeStyle = '#fff'; c.lineWidth = big ? 5 : 2.5; c.beginPath(); c.moveTo(X(x + Math.cos(a) * r0), Y(y + Math.sin(a) * r0)); c.lineTo(X(x + Math.cos(a) * r * .97), Y(y + Math.sin(a) * r * .97)); c.stroke(); if (big) text(i / 4 * by, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, 27, '#fff') } text(unit, x, y - r * .66, 25, '#d8e2e2') }
    text('BRAKE 停', -.27, -.28, 36); text('GO 開', -.055, -.28, 36); text('OPEN 開門', .155, -.196, 21, '#fff'); text('CLOSE 關門', .315, -.196, 21, '#fff'); text('HORN 響號', .31, -.255, 21, '#fff')
    for (let i = 0; i < 6; i++) { disc(.13 + i * .048, .02, .012, '#3a4244'); disc(.13 + i * .048, .02, .009, ['#4bd37b', '#f4c531', '#7a1f22', '#f4c531', '#7a1f22', '#4bd37b'][i]) }
  })
  const top = part(desk, soft(PW + .04, PH + .04, .12, .03), M.grey, 0, 0, -.064); part(desk, new THREE.PlaneGeometry(PW, PH), std('#fff', .5, { map: face }), 0, 0, .002)
  const scr = document.createElement('canvas'); scr.width = 512; scr.height = 300; const st = new THREE.CanvasTexture(scr); st.colorSpace = THREE.SRGBColorSpace; part(desk, soft(.27, .175, .02, .008), M.black, .28, .155, .008); part(desk, new THREE.PlaneGeometry(.245, .1436), new THREE.MeshBasicMaterial({ map: st }), .28, .155, .02)
  const needles = [[0, .12], [-.27, .12]].map(([x, y], i) => { const n = new THREE.Group(); n.position.set(x, y, .008); part(n, new THREE.BoxGeometry(.088, .007, .004), new THREE.MeshBasicMaterial({ color: i ? '#ffffff' : '#c8f23c' }), .034, 0, 0); part(n, new THREE.CylinderGeometry(.013, .013, .008, 14), M.black, 0, 0, 0).rotation.x = Math.PI / 2; desk.add(n); return n })
  const btn = {}; for (const [id, x, y, r, color, sq] of BTN) {
    const b = new THREE.Group(), m = std(color, .35, { emissive: color, emissiveIntensity: .12 }); b.position.set(x, y, 0); if (sq) { part(desk, soft(r * 2 + .025, r * 2 + .025, .016, .006), M.steel, x, y, .006); part(b, soft(r * 2, r * 2, .03, .008), m, 0, 0, .018) }
    else { const q = part(desk, new THREE.CylinderGeometry(r + .014, r + .018, .018, 32), M.steel, x, y, .007); q.rotation.x = Math.PI / 2; const k = part(b, new THREE.CylinderGeometry(r * .94, r, .045, 32), m, 0, 0, .028); k.rotation.x = Math.PI / 2; const d = part(b, new THREE.SphereGeometry(r * .94, 24, 8, 0, 6.3, 0, Math.PI / 2), m, 0, 0, .05); d.rotation.x = Math.PI / 2; d.scale.y = .16 }
    desk.add(b); btn[id] = Object.assign(b, { r, m })
  }
  const lever = new THREE.Group(); lever.position.set(1.36, 1.76, FZ + .76); part(lever, soft(.05, .05, .15, .01), M.red, 0, 0, -.06); part(lever, new THREE.SphereGeometry(.042, 16, 12), M.red, 0, .01, -.15); g.add(lever); g.add(collapse(fix)); g.traverse(o => { o.castShadow = false; o.receiveShadow = true })
  let was = ''; const at = V(0, 0, 0)
  return Object.assign(g, {
    // which button is under a finger? x, y in CSS pixels; generous, for small hands
    hit(cam, x, y, W, H) { let best = null, m = 1; for (const id in btn) { btn[id].getWorldPosition(at); const d = at.distanceTo(cam.position), px = btn[id].r / d / Math.tan(cam.fov * Math.PI / 360) * H / 2; at.project(cam); const k = Math.hypot((at.x + 1) / 2 * W - x, (1 - at.y) / 2 * H - y) / Math.max(24, px * 1.15); if (at.z < 1 && k < m) { m = k; best = id } } return best },
    update(dt, { v, go, brake, horn, doors, lines }) {
      const ease = (o, k, to, f = 14) => o[k] += (to - o[k]) * Math.min(1, dt * f); needles[0].rotation.z = (225 - clamp(v, 0, 100) * 2.7) * Math.PI / 180; needles[1].rotation.z += ((225 - (brake ? 8 : go ? 1 : 3) * 27) * Math.PI / 180 - needles[1].rotation.z) * Math.min(1, dt * 5); ease(lever.rotation, 'y', go ? -.12 : brake ? .6 : .25, 8)
      for (const [id, on, glow] of [['go', go, doors !== 'arrived'], ['brake', brake, v > 1], ['horn', horn], ['open', false, doors === 'arrived'], ['close', false, doors === 'doors']]) { ease(btn[id].position, 'z', on ? -.03 : 0); btn[id].m.emissiveIntensity = on ? .9 : glow ? .45 : .1 }
      const key = lines.join('|'); if (key !== was) { was = key; const c = scr.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#071a22'; c.fillRect(0, 0, 512, 300); c.textAlign = 'center'; lines.forEach((t, i) => { let z = [40, 46, 62][i]; c.fillStyle = ['#8fd6ff', '#ffffff', '#ffd45a'][i]; do c.font = `700 ${z}px "Avenir Next","PingFang HK",sans-serif`; while (c.measureText(t).width > 480 && --z > 14); c.fillText(t, 256, [66, 148, 250][i]) }); st.needsUpdate = true }
    }
  })
}
