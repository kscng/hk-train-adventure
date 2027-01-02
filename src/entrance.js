// The welcome arch, plaza, avenue and fountain outside Disneyland Resort station, built from a photo.
// Arch sizes are metres read off the photo (a person by the post = 1.7 m), then scaled by K to fill the real gap between the hedges.
import { THREE, LITE, part, hash } from './world.js'
import { canvasTex, collapse, palms, hedge as hedgeBox, hedgeMat } from './nature.js'
import { plaza, F } from './plaza.js'
import { parkFront } from './station.js'
import { mainStreet } from './mainstreet.js'
import { smallWorld } from './smallworld.js'
import { honeyCorner } from './honey.js'
import { manor } from './manor.js'
import { snowHarbour } from './snow.js'
import { resortFront } from './resortstation.js'
export const X = 534.4, ARCH = -403, START = [X, -418], DOOR = [507, -434], K = 1.3
const std = (color, roughness = .5, o) => new THREE.MeshStandardMaterial({ color, roughness, ...o })

function arch() {
  const g = new THREE.Group(), M = { green: std('#0d5544', .42, { metalness: .15 }), dark: std('#0a4034', .5, { metalness: .15 }), stone: std('#b5ad9b', .9), glass: std('#fdf6e2', .25, { emissive: '#fff1cc', emissiveIntensity: .28 }), gold: std('#ffc233', .35, { metalness: .2, emissive: '#a86a00', emissiveIntensity: .35 }), red: std('#b3242c', .7, { side: THREE.DoubleSide }), rim: std('#7d1a22', .5) }
  const cyl = (x, y0, y1, r0, r1, m = M.green, n = 20) => part(g, new THREE.CylinderGeometry(r1, r0, y1 - y0, n), m, x, (y0 + y1) / 2, 0), tube = (pts, r = .035, m = M.green, seg = pts.length * 3) => part(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z = 0]) => new THREE.Vector3(x, y, z))), seg, r, 6), m)
  // an S-shaped curl: a spiral at the end of a short stem
  const curl = (x, y, r, a0, turn = 1, r0 = .028) => { const p = []; for (let i = 0; i <= 15; i++) { const k = i / 15, a = a0 + turn * k * 8.2, q = r * (1 - k * .82); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]) } tube(p, r0, M.green, 30); part(g, new THREE.SphereGeometry(r0 * 1.9, 8, 6), M.green, ...p.at(-1), 0) }
  const globe = (x, y, r = .2) => { cyl(x, y - r - .16, y - r + .02, .1, .16); part(g, new THREE.SphereGeometry(r, 20, 14), M.glass, x, y, 0); for (let i = 0; i < 4; i++) { const t = part(g, new THREE.TorusGeometry(r * 1.02, .013, 5, 28), M.dark, x, y, 0); t.rotation.y = i * Math.PI / 4 } const e = part(g, new THREE.TorusGeometry(r * 1.02, .016, 5, 28), M.dark, x, y, 0); e.rotation.x = Math.PI / 2; part(g, new THREE.SphereGeometry(r * .75, 12, 6, 0, 6.3, 0, 1), M.dark, x, y + r * .36, 0) }
  const flags = [], pole = (x, y0, y1) => { cyl(x, y0, y1, .022, .016, M.dark, 6); part(g, new THREE.ConeGeometry(.04, .16, 8), M.gold, x, y1 + .07, 0); flags.push([x, y1 - .22]) }
  const column = (x, top, r) => {
    part(g, new THREE.BoxGeometry(r * 3.9, .42, r * 3.9), M.stone, x, .21, 0); part(g, new THREE.BoxGeometry(r * 3.6, .06, r * 3.6), M.stone, x, .45, 0)
    for (const [a, b, p, q] of [[.46, .6, 1.62, 1.55], [.6, .74, 1.5, 1.3], [.74, 1.5, 1.24, 1.16], [1.5, 1.6, 1.36, 1.36], [1.6, 1.7, 1.2, 1]]) cyl(x, a, b, r * p, r * q)
    cyl(x, 1.7, top - .55, r, r * .88, M.green, 12); for (let i = 0; i < 12; i++) part(g, new THREE.CylinderGeometry(.022, .022, top - 2.35, 5), M.green, x + Math.cos(i * .5236) * r * .96, (top + 1.1) / 2, Math.sin(i * .5236) * r * .96)
    for (const [a, b, p, q] of [[.55, .47, 1.25, 1.25], [.47, .3, 1, 1], [.3, .2, 1.05, 1.45], [.2, .08, 1.5, 1.5], [.08, 0, 1.3, .8]]) cyl(x, top - a, top - b, r * p, r * q)
  }
  for (const s of [-1, 1]) { column(s * 4.35, 6, .24); globe(s * 4.35, 6.32, .22); pole(s * 4.35, 6.5, 7.95); column(s * 9.7, 4.35, .2); globe(s * 9.7, 4.66, .2); pole(s * 9.7, 4.85, 6.35) }
  // sign board
  const top = x => 6.62 - .9 * (x / 4.15) ** 2, low = x => 5.16 - .42 * (x / 4.15) ** 2, W = 4.15, xs = [...Array(41).keys()].map(i => -W + i * W / 20), sh = new THREE.Shape(); xs.forEach((x, i) => i ? sh.lineTo(x, low(x)) : sh.moveTo(x, low(x))); [...xs].reverse().forEach(x => sh.lineTo(x, top(x)))
  part(g, new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false }), M.dark, 0, 0, -.15)
  const box = [-4.2, 4.6, 8.4, 2.1], face = canvasTex(2048, 512, (c, w, h) => {
    const u = w / box[2], P = (x, y) => [(x - box[0]) * u, h - (y - box[1]) * h / box[3]]; c.fillStyle = '#12493c'; c.fillRect(0, 0, w, h)
    for (let x = 0; x < w; x += 37) { c.fillStyle = `rgba(0,20,14,${.1 + hash(x) * .12})`; c.fillRect(x, 0, 37, h); c.fillStyle = '#082b23'; c.fillRect(x, 0, 3, h); c.fillStyle = 'rgba(120,190,165,.16)'; c.fillRect(x + 3, 0, 2, h) }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'
    const word = (t, x, y, px, font, fill, edge, wide) => { c.font = `${font} ${px}px "Iowan Old Style","Palatino","Georgia",serif`; const k = wide / c.measureText(t).width, [X, Y] = P(x, y); c.save(); c.translate(X, Y); c.scale(k, 1); c.lineWidth = px * .2; c.strokeStyle = 'rgba(0,18,12,.75)'; c.strokeText(t, 5, 7); c.strokeStyle = edge; c.lineWidth = px * .1; c.strokeText(t, 0, 0); c.fillStyle = fill; c.fillText(t, 0, 0); c.restore() }
    word('HONG KONG', 0, 6.3, 82, '700', '#f3ead2', '#8d7440', 620); word('Disneyland', -1.1, 5.77, 140, '700 italic', '#d8412a', '#f2bb45', 1040); word('Resort', 2.38, 5.75, 124, '700', '#d8412a', '#f2bb45', 500)
  })
  const fg = new THREE.ShapeGeometry(sh), a = fg.attributes; for (let i = 0; i < a.position.count; i++) a.uv.setXY(i, (a.position.getX(i) - box[0]) / box[2], (a.position.getY(i) - box[1]) / box[3])
  const fm = std('#fff', .55, { map: face }); part(g, fg, fm, 0, 0, .156); part(g, fg.clone(), fm, 0, 0, -.156).rotation.y = Math.PI
  for (const z of [-.15, .15]) { tube(xs.map(x => [x, top(x), z]), .05); tube(xs.map(x => [x, low(x), z]), .05) }
  // red Chinese plaque
  const rr = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return s }
  part(g, new THREE.ExtrudeGeometry(rr(1.98, .44, .22), { depth: .44, bevelEnabled: false }), M.dark, 0, 4.94, -.22); part(g, new THREE.ExtrudeGeometry(rr(1.9, .37, .19), { depth: .48, bevelEnabled: false }), M.red, 0, 4.94, -.24)
  const zh = new THREE.MeshStandardMaterial({ roughness: .6, transparent: true, map: canvasTex(1024, 200, (c, w, h) => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f4e6dc'; c.font = '600 58px "Songti TC","Songti SC","PMingLiU",serif'; c.fillText('歡 迎 蒞 臨', w / 2, 38); c.font = '700 102px "Songti TC","Songti SC","PMingLiU",serif'; c.fillText('香港迪士尼樂園度假區', w / 2, 128, 985) }) })
  for (const s of [1, -1]) { const m = part(g, new THREE.PlaneGeometry(3.6, .7), zh, 0, 4.94, s * .25); if (s < 0) m.rotation.y = Math.PI }
  // crest, "WELCOME" and star
  const cr = new THREE.Shape([[-.68, 6.55], [.68, 6.55], [.6, 6.72], [.6, 6.9], [.74, 7], [-.74, 7], [-.6, 6.9], [-.6, 6.72]].map(p => new THREE.Vector2(...p))); part(g, new THREE.ExtrudeGeometry(cr, { depth: .4, bevelEnabled: false }), M.green, 0, 0, -.2)
  const wm = new THREE.MeshStandardMaterial({ roughness: .6, transparent: true, map: canvasTex(512, 100, (c, w, h) => { c.fillStyle = '#e9efe2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 72px "Gill Sans","Avenir Next",sans-serif'; c.letterSpacing = '8px'; c.fillText('WELCOME', w / 2, h / 2 + 4, w - 20) }) })
  for (const s of [1, -1]) { const m = part(g, new THREE.PlaneGeometry(1.08, .22), wm, 0, 6.78, s * .206); if (s < 0) m.rotation.y = Math.PI }
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .27 : .6, q = Math.PI / 2 + i * Math.PI / 5; st[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r) } part(g, new THREE.ExtrudeGeometry(st, { depth: .12, bevelSize: .05, bevelThickness: .08, bevelSegments: 3 }), M.gold, 0, 7.62, -.06)
  for (const s of [-1, 1]) {
    cyl(s * 1.55, 6.4, 6.72, .1, .1); globe(s * 1.55, 6.96, .2); pole(s * 1.55, 7.14, 8.6)
    for (const [x, r, f] of [[.95, .17, 1], [1.24, .11, -1], [1.95, .2, 1], [2.34, .15, -1], [2.66, .11, 1]]) curl(s * x, top(x) + r + .03, r, s > 0 ? 3.4 : -.3, s * f)
    for (const [x, r, f] of [[2.16, .15, -1], [2.5, .1, 1]]) curl(s * x, low(x) - r - .03, r, s > 0 ? 2.8 : .3, s * f)
    // side arches: two rails with ironwork between
    const A = k => [4.55 + 5 * k, 5.78 - 1.48 * k ** 2.1], B = k => [4.55 + 5 * k, 4.8 + .62 * Math.sin(Math.min(1, k * 1.5) * Math.PI / 2) * (1 - k * .55) - 1.02 * k ** 2.6], ks = [...Array(21).keys()].map(i => i / 20), fl = ([x, y], z = 0) => [s * x, y, z]
    for (const z of [-.06, .06]) { tube(ks.map(k => fl(A(k), z)), .04); tube(ks.map(k => fl(B(k), z)), .034) }
    let side = 1; for (let k = .045; k < .93;) { const [x, y] = A(k), y1 = B(k)[1], gap = Math.max(.1, y - y1), r = Math.min(.24, gap * .29); curl(s * x, side > 0 ? y - r - .05 : y1 + r + .05, r, side * 1.5, s * side); if (gap > .5) curl(s * (x + .1), side > 0 ? y1 + gap * .2 : y - gap * .2, gap * .15, 0, -s * side, .022); k += r * 2.05 / 5; side *= -1 }
    for (const k of [.3, .6, .86]) tube([fl(A(k)), fl([(A(k)[0] + B(k)[0]) / 2, (A(k)[1] + B(k)[1]) / 2]), fl(B(k))], .022)
  }
  const all = collapse(g); all.flags = flags.map(([x, y]) => { const s = new THREE.Shape(); s.moveTo(0, .17); s.quadraticCurveTo(.3, .22, .74, .05); s.lineTo(.55, -.02); s.lineTo(.76, -.12); s.quadraticCurveTo(.3, -.08, 0, -.17); const m = part(all, new THREE.ShapeGeometry(s, 6), M.red, x, y, 0); return m })
  all.scale.setScalar(K); return all
}

// Patterned stone plaza, drawn from above. Canvas covers x0..x1, z0..z1 in metres.
function paving(park) {
  const [x0, x1, z0, z1] = [434, 600, -441.5, -394], k = 34, holes = park.d.areas.filter(a => a.k === 'wood'), pink = '#b98573', cream = '#cbbfa9', teal = '#5f7c7b', brick = ['#8d5b4b', '#96634f', '#85523f', '#9c6a57', '#7f5347']
  const bricks = (c, X0, Z0, X1, Z1, L = .3, D = .15) => { if (LITE) { L *= 2; D *= 2 } let r = 0; for (let z = Z0; z < Z1; z += D, r++) for (let x = X0 - (r % 2) * L / 2; x < X1; x += L) { c.fillStyle = brick[Math.floor(hash(x * 3.1 + z * 7.7) * 5)]; c.fillRect(x + .012, z + .012, L - .024, D - .024) } }
  const stone = canvasTex(4096, Math.round((z1 - z0) / (x1 - x0) * 4096), (c, w, h) => {
    const u = w / (x1 - x0); c.scale(u, u); c.translate(-x0, -z0); c.fillStyle = '#6d5046'; c.fillRect(x0, z0, x1 - x0, z1 - z0); bricks(c, x0, z0, x1, z1)
    const cx = X, cz = -417.5, ring = (r, f, e) => { c.beginPath(); c.arc(cx, cz, r, 0, 7); c.fillStyle = f; c.fill(); if (e) { c.lineWidth = .09; c.strokeStyle = e; c.stroke() } }
    for (let i = 0; i < 8; i++) { c.save(); c.translate(cx, cz); c.rotate(i * Math.PI / 4 + Math.PI / 8); c.fillStyle = cream; c.fillRect(11, -1.5, 40, 3); for (let x = 11.5; x < 50; x += .6) for (let j = -2; j < 2; j++) { c.fillStyle = (Math.round(x / .6) + j) % 2 ? '#8d9a9b' : '#d6ccb8'; c.fillRect(x, j * .42 + .01, .56, .4) } c.restore() }
    ring(13.2, '#a67766', '#6b5148'); ring(12.9, cream)
    for (let i = 0; i < 6; i++) { c.save(); c.translate(cx, cz); c.rotate(i * Math.PI / 3 + .35)
      c.beginPath(); c.moveTo(1, 0); c.bezierCurveTo(4, -4.6, 9.6, -5.4, 13.6, -.6); c.bezierCurveTo(10, 2.3, 5.4, 2.6, 1, 0); c.fillStyle = pink; c.fill(); c.lineWidth = .05; c.strokeStyle = '#8d6355'; c.stroke()
      c.beginPath(); c.moveTo(1, 0); c.bezierCurveTo(5.4, 2.6, 10, 2.3, 15.6, -2.6); c.bezierCurveTo(12, 4.6, 5.4, 4.9, 1, 0); c.fillStyle = teal; c.fill(); c.restore() }
    c.save(); c.beginPath(); c.arc(cx, cz, 13.1, 0, 7); c.clip(); c.strokeStyle = 'rgba(70,52,46,.3)'; c.lineWidth = .025; for (let r = 1; r < 13; r += .85) { c.beginPath(); c.arc(cx, cz, r, 0, 7); c.stroke(); for (let a = 0, n = Math.round(r * 6.28 / 1.2); a < n; a++) { const q = (a + hash(r) * 1) / n * 6.283; c.beginPath(); c.moveTo(cx + Math.cos(q) * r, cz + Math.sin(q) * r); c.lineTo(cx + Math.cos(q) * (r + .85), cz + Math.sin(q) * (r + .85)); c.stroke() } } c.restore()
    ring(2.9, '#8d6c70', '#6c5156'); ring(2, '#a5807f', '#6c5156'); ring(.9, '#8d6c70', '#6c5156')
    for (let i = 0; i < (LITE ? 5000 : 26000); i++) { c.fillStyle = hash(i) < .5 ? 'rgba(255,240,220,.06)' : 'rgba(30,20,20,.07)'; const s = .04 + hash(i + .5) ** 3 * .3; c.beginPath(); c.ellipse(x0 + hash(i + .1) * (x1 - x0), z0 + hash(i + .2) * (z1 - z0), s, s * .6, i, 0, 7); c.fill() }
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; for (const a of holes) { c.beginPath(); for (let i = 0; i < a.p.length; i += 2) c.lineTo(a.p[i], a.p[i + 1]); c.fill() } c.fillRect(x0, -427, 482 - x0, 40); for (const s of [-1, 1]) c.fillRect(s < 0 ? x0 : X + 13.6, -403, X - 13.6 - x0 + (s > 0 ? 99 : 0), 12)
  })
  const walk = canvasTex(1024, 1024, (c, w) => { const u = w / 27; c.scale(u, u); c.fillStyle = '#6d5046'; c.fillRect(0, 0, 27, 27); bricks(c, 0, 0, 27, 27, .36, .18); for (const z of [0, 13.5]) { c.fillStyle = cream; c.fillRect(0, z, 27, 1.1); c.fillStyle = teal; c.fillRect(0, z + .4, 27, .3) } for (const x of [3, 22.9]) { c.fillStyle = cream; c.fillRect(x, 0, 1.1, 27) } })
  walk.wrapS = walk.wrapT = THREE.RepeatWrapping; walk.repeat.set(1, 110 / 27)
  const g = new THREE.Group(), lay = (w, h, x, z, map, y, o) => { const m = part(g, new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), std('#fff', .72, { map, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o }), x, y, z); m.castShadow = false; m.receiveShadow = true }
  lay(27, 110, X, -394 + 55, walk, 9.05); lay(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2, stone, 9.07, { alphaTest: .5 }); const c = park.map.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#9a6a59'; c.fillRect(X - 13.5, -394, 27, 110); c.drawImage(stone.image, x0, z0, x1 - x0, z1 - z0); return g
}

function avenue(park, block) {
  const g = new THREE.Group(), green = std('#123f33', .45), glass = std('#fff3d0', .3, { emissive: '#ffe9b0', emissiveIntensity: .3 }), wood = std('#6b4a33', .7), stone = std('#b5ad9b', .9), y = 9, add = (geo, m, x, h, z) => part(g, geo, m, x, y + h, z)
  const art = [0, 1, 2].map(n => std('#fff', .8, { side: THREE.DoubleSide, map: canvasTex(128, 192, (c, w, h) => { c.fillStyle = '#d8d3b4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4f6b52'; c.lineWidth = 5; c.strokeRect(9, 9, w - 18, h - 18); c.fillStyle = ['#8a5b4b', '#456f7c', '#6b7f4c'][n]; c.beginPath(); if (n === 0) { c.moveTo(64, 34); c.lineTo(96, 130); c.lineTo(32, 130) } else if (n === 1) { for (let i = 0; i < 10; i++) { const r = i % 2 ? 16 : 40, a = i * .628 - 1.57; c.lineTo(64 + Math.cos(a) * r, 84 + Math.sin(a) * r) } } else c.arc(64, 84, 34, 0, 7); c.fill(); c.fillRect(30, 146, 68, 6) }) }))
  const lamp = (x, z, n) => { block(x, z, .6); const s = Math.sign(X - x); add(new THREE.CylinderGeometry(.16, .22, .5, 10), green, x, .25, z); add(new THREE.CylinderGeometry(.05, .08, 3.4, 8), green, x, 2.1, z); add(new THREE.CylinderGeometry(.2, .12, .5, 6), glass, x, 4.05, z); add(new THREE.ConeGeometry(.28, .26, 6), green, x, 4.43, z); add(new THREE.SphereGeometry(.05, 8, 6), green, x, 4.6, z); add(new THREE.BoxGeometry(.9, .04, .04), green, x + s * .45, 3.5, z); add(new THREE.PlaneGeometry(.78, 1.15), art[n % 3], x + s * .5, 2.9, z) }
  const bench = (x, z) => { block(x, z, 1); for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(.1, .04, 1.7), wood, x - .2 + i * .13, .46, z); for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(.04, .1, 1.7), wood, x + Math.sign(x - X) * .28, .62 + i * .14, z); for (const e of [-.75, .75]) add(new THREE.BoxGeometry(.56, .46, .06), green, x, .23, z + e) }
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { lamp(X + s * 7.6, -387.5 + i * 15.3, i + (s > 0)); if (i < 7) bench(X + s * 10.6, -380 + i * 15.3); }
  for (const s of [-1, 1]) { lamp(X + s * 15.5, -407.5, 1); if (s > 0) lamp(X + 24, -432, 2) }
  const hm = hedgeMat(), hedge = (x, z, w, d, h = 1.7) => { const m = hedgeBox(w, h, d, hm); m.position.set(x, y + h / 2 - .05, z); g.add(m) }
  for (const s of [-1, 1]) { hedge(X + s * 13.4, -333, 1.3, 104); hedge(X + s * 19, -400.6, 9.5, 1.5, 1.9); for (let z = -385; z < -281; z += 1) block(X + s * 13.4, z, 1); for (let x = 14.5; x < 24; x++) block(X + s * x, -400.6, 1) }
  return collapse(g)
}

export function entrance(park) {
  const g = new THREE.Group(), y = 9, block = (x, z, r) => park.shut(x, z, r)
  const a = arch(); a.position.set(X, y, ARCH); a.rotation.y = Math.PI; for (const s of [-1, 1]) { block(X + s * 4.35 * K, ARCH, .9); block(X + s * 9.7 * K, ARCH, .9) }
  const f = plaza(park), st = parkFront(park), ms = mainStreet(park), sw = smallWorld(park), sn = snowHarbour(park)
  const tall = []; for (const s of [-1, 1]) { tall.push([X + s * 8.9, -396, 1.25], [X + s * 16, -398, 1.3], [X + s * 23, -397, 1.15], [X + s * 30, -404, 1.25]); for (let i = 0; i < 7; i++) tall.push([X + s * 11.8, -388 + i * 15.3, .95 + hash(i + s) * .15]) }
  const folk = new THREE.Group(); [[-3.6, -410, '#26262b', 1], [5.4, -407, '#39424e', 2], [8.6, -413, '#62c04a', .4], [9.5, -413.4, '#f3f3f3', 3.6], [13, -408, '#e9e4ea', 2.4, 1], [-15, -411, '#c9554a', 1], [-14.2, -411.6, '#e6c35a', 4, 0, .68], [-7, -424, '#4b7fc0', .2], [17, -419, '#a85b6f', 5], [1.5, -392, '#dd8b45', 3.1], [-2.6, -380, '#7c5bb0', .3], [-1.8, -380, '#f0f0f0', .2, 0, .68]].forEach(([x, z, c, r, um, s]) => { const p = park.person(c, s || 1); p.position.set(X + x, y, z); p.rotation.y = r; if (um) { part(p, new THREE.ConeGeometry(.72, .34, 12, 1, true), '#e0508a', .2, 2.25, 0, { side: 2 }); part(p, new THREE.CylinderGeometry(.015, .015, 1.1, 5), '#444', .2, 1.75, 0) } folk.add(p) })
  const mats = new Map(); folk.traverse(o => { if (o.isMesh) { const k = o.material.color.getHexString() + o.material.side; mats.has(k) || mats.set(k, o.material); o.material = mats.get(k) } })
  g.add(a, resortFront(park), f.group, st.group, ms.group, sw.group, honeyCorner(park), manor(park), sn.group, paving(park), avenue(park, block), palms(tall, park.land), collapse(folk)); park.world.add(g)
  return { group: g, ring: sn.ring, update(t, cam) { sn.update(t, cam); a.flags.forEach((m, i) => { m.rotation.y = Math.sin(t * 2.1 + i) * .35 + .15; m.scale.y = 1 + Math.sin(t * 5 + i * 2) * .06 }); if (Math.hypot(cam.x - F[0], cam.z - F[1]) < 260) f.flow(t); st.update(t); sw.update(t, cam) } }
}
