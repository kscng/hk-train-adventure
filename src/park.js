// Walking round a theme park laid out from the real map.
import { THREE, LITE, thin, part, lambert, hash, clamp, dispose, sky, sign, person } from './world.js'
import { dome, trees, collapse } from './nature.js'
import { takePavilions, F as FOUNTAIN } from './plaza.js'
import { takeStation, STATION, BOARD, railLand, inTunnel, noTree } from './station.js'
import { takeMain, CASTLE_SPOT, ART_SPOT } from './mainstreet.js'
import { takeSmall, SMALL_SPOT, bridgeLand, underBridge, noSmallTree, musicAt } from './smallworld.js'
import { entrance, START, DOOR, X as GATE } from './entrance.js'
import { pathRide, spinRide, indoorRide, animal } from './rides.js'
import { smallCruise } from './cruise.js'
import { manorRide } from './manorride.js'
import { takeManor, MANOR_SPOT, noManorTree } from './manor.js'
import { takeSnow, noSnowTree, gateLand, underSnow, SLED_SPOT, FJORD_SPOT, BELL_SPOT } from './snow.js'
import { takeHoney, HONEY_SPOT, noHoneyTree } from './honey.js'
import { takeJungle, ground as fineGround, jungle, noJungleTree, underDock } from './jungle.js'
import { X0, X1, Z0, Z1, DOCK_Y } from './river.js'
import { fjordRide } from './fjordride.js'
import { takeOcean, walkOcean, oceanGate, noOceanTree, underRoof, START as SEA, YAW, TOP } from './oceangate.js'
import { takePanda, walkPanda, pandaPark, noPandaTree, underPanda, PANDA_SPOT } from './panda.js'
import { honeyRide } from './honeyride.js'
const SKIP = /^動|Grizzly Gulch|Balinese|Marine Mammal|Garden of Joy|Meet Disney|Mascot|Tech Showcase|Sword|Liki|Rainforest Why|Theater in the Wild/
const HOUSE = { disney: ['#f6d7c3', '#f9e6b3', '#cfe3ee', '#f3c6c9', '#d9e8cf', '#e9dcf2'], ocean: ['#f3ece0', '#dfe7ea', '#f0dcc4', '#d5e4da', '#e8e1ee'] }, ROOF = ['#4f7fae', '#c75f4c', '#5b9c86', '#d99a3d', '#8a6bb0']
const inPoly = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c }

export class Park {
  constructor(G, key, data) {
    Object.assign(this, { G, key, d: data, v: 0, yaw: 0, pitch: .28, zoom: 9, t: 0, face: 0 }); const d = data
    this.W = (d.w - 1) * d.step; this.H = (d.h - 1) * d.step; this.scene = new THREE.Scene(); const S = this.light = sky(this.scene, 3200); this.cam = new THREE.PerspectiveCamera(60, 1, .2, LITE ? 950 : 6000); this.haze = LITE ? [250, 900] : [1100, 3200]; [this.scene.fog.near, this.scene.fog.far] = this.haze; this.glow = LITE ? 2.1 : 1.25
    Object.assign(S.sun, { castShadow: !LITE }); S.hemi.intensity = this.glow; S.sun.intensity = 3.4; S.sun.shadow.mapSize.set(2048, 2048); const c = S.sun.shadow.camera; c.left = c.bottom = -70; c.right = c.top = 70; c.near = 10; c.far = 400; S.sun.shadow.bias = -.0006; S.sun.shadow.normalBias = .4
    this.dome = dome(this.scene); this.scene.fog.color.set('#b4d0e4'); this.sun = key === 'disney' ? new THREE.Vector3(78, 105, -45) : new THREE.Vector3(60, 110, 45); this.dome.material.uniforms.sun.value.copy(this.sun).normalize()
    if (G.gl && !LITE) { const p = new THREE.PMREMGenerator(G.gl), q = new THREE.Scene(); dome(q); this.env = p.fromScene(q, 0, .1, 10); this.scene.environment = this.env.texture; this.scene.environmentIntensity = .55; dispose(q); p.dispose() }
    if (key === 'disney') d.exit = DOOR; else { takeOcean(d); takePanda(d) }
    this.world = new THREE.Group(); this.scene.add(this.world); this.land = (x, z) => this.height(x, z)
    this.tidy(); this.ground(); this.houses(); this.trees(); if (key === 'ocean') { walkOcean(this); walkPanda(this) } this.attractions(); this.crowd(); if (key === 'disney') this.gate = entrance(this); else { this.front = oceanGate(this); this.pandas = pandaPark(this) }
    const out = new THREE.Group(); out.position.set(-d.cx, 0, -d.cz); this.world.add(out); this.city = G.city.view(out, { far: LITE ? 900 : 2200, hole: [d.cx - this.W / 2, d.cz - this.H / 2, d.cx + this.W / 2, d.cz + this.H / 2] }); this.city.update(d.cx, d.cz, 400)
    this.me = this.person(G.save.shirt || '#ff5d6c', 1); this.scene.add(this.me); if (LITE) { const s = new THREE.Mesh(new THREE.CircleGeometry(.55, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .28, depthWrite: false })); s.position.y = .06; this.me.add(s) } const e = this.free(d.exit[0], d.exit[1]); this.me.position.set(e[0], 0, e[1]); const gate = this.spots.find(s => s.exit); const open = a => { let k = 2; while (k < 40 && !this.wall(e[0] + Math.sin(a) * k, e[1] + Math.cos(a) * k)) k++; return k }; this.yaw = [...Array(16).keys()].map(i => i * Math.PI / 8).sort((a, b) => 4 * Math.min(open(b), 14) + Math.min(open(b + Math.PI), 40) - 4 * Math.min(open(a), 14) - Math.min(open(a + Math.PI), 40))[0]; this.fx = []
    if (this.gate) { this.me.position.set(START[0], 9, START[1]); this.yaw = Math.PI; this.face = Math.PI; this.pitch = .03; this.zoom = 8 } else { this.me.position.set(SEA[0], TOP, SEA[1]); this.yaw = this.face = YAW; this.pitch = .03; this.zoom = 8 }
  }
  height(x, z) {
    const e = this.deck?.(x, z); if (e) return e
    if (this.river?.has(x, z)) return this.river.at(x, z)
    const { w, h, step, heights: H } = this.d, u = clamp((x + this.W / 2) / step, 0, w - 1.001), v = clamp((z + this.H / 2) / step, 0, h - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * w + i
    return ((H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + w] * (1 - a) + H[k + w + 1] * a) * b) / 10
  }
  shut(x, z, r) { for (let j = Math.round(z - r); j <= z + r; j++) for (let i = Math.round(x - r); i <= x + r; i++) if (Math.hypot(i - x, j - z) <= r + .5) this.mask[(Math.round(j + this.H / 2) * this.mw + Math.round(i + this.W / 2)) * 4] = 0 }
  tidy() {       // take away buildings that a ride runs through, and keep Disneyland low so the castle stands out
    const d = this.d, on = []; if (this.key === 'disney') { this.pavilions = takePavilions(d); takeStation(d); takeMain(d); takeSmall(d); takeHoney(d); takeManor(d); takeSnow(d); this.river = takeJungle(d, (x, z) => this.height(x, z)) } for (const q of d.paths) if (q.k !== 'cable' && q.k !== 'funicular') for (let i = 0; i + 3 < q.p.length; i += 2) { const [a, b, c, e] = q.p.slice(i, i + 4), n = Math.ceil(Math.hypot(c - a, e - b) / 3); for (let k = 0; k < n; k++) on.push([a + (c - a) * k / n, b + (e - b) * k / n]) }
    for (const { k, n, p: [x, z] } of d.spots) if (/carousel|teacup|bumper|kiddie|wheel|drop_tower|ship|amusement/.test(k) || n === 'RC Racer') for (const [a, b] of [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7]]) on.push([x + a, z + b])
    d.buildings = d.buildings.filter(b => !on.some(([x, z]) => inPoly(b.p, x, z)))
    if (this.key === 'disney') for (const b of d.buildings) if (!b.tint && !/hotel|apartments|train/.test(b.k)) b.h = Math.min(b.h, 5 + hash(b.p[0]) * 4)
    const c = d.spots.find(s => /Castle/.test(s.n)); if (c) { const [x, z] = c.p; d.buildings = d.buildings.filter(b => !/Castle/.test(b.n) && !inPoly(b.p, x, z)); d.buildings.push({ n: 'Castle', k: 'yes', h: 30, p: [x - 14, z - 9, x + 14, z - 9, x + 14, z + 9, x - 14, z + 9, x - 14, z - 9] }) }
  }
  ground() {
    const { d, W, H } = this, k = Math.min(3, (LITE ? 1600 : 4096) / Math.max(W, H)), c = document.createElement('canvas'); c.width = W * k; c.height = H * k
    const m = document.createElement('canvas'); m.width = W; m.height = H          // 1 m walking map: white = can walk
    const g = c.getContext('2d', { willReadFrequently: true }), q = m.getContext('2d', { willReadFrequently: true }), pal = { water: '#4aa3bd', wood: '#557d3d', grass: '#7fa851', sand: '#ecd9a0', flower: '#f0a0b8', plaza: '#ecd8bd', parking: '#b9bbb8' }
    g.scale(k, k); for (const a of [g, q]) a.translate(W / 2, H / 2)
    const poly = (a, p, close) => { a.beginPath(); for (let i = 0; i < p.length; i += 2) a.lineTo(p[i], p[i + 1]); if (close) a.closePath() }
    g.fillStyle = '#8fb065'; g.fillRect(-W, -H, 2 * W, 2 * H); q.fillStyle = '#fff'; q.fillRect(-W, -H, 2 * W, 2 * H)
    for (const a of d.areas) { poly(g, a.p, 1); g.fillStyle = pal[a.k]; g.fill(); if (a.k === 'water') { g.strokeStyle = '#d8c9a4'; g.lineWidth = 1.6; g.stroke(); poly(q, a.p, 1); q.fillStyle = '#000'; q.fill() } else if (a.k === 'plaza') { poly(q, a.p, 1); q.fillStyle = '#fff'; q.fill() } }
    const t2 = document.createElement('canvas'); t2.width = W; t2.height = H; const w = t2.getContext('2d', { willReadFrequently: true }); w.translate(W / 2, H / 2)      // how tall the walls are, for the camera
    for (const b of d.buildings) if (b.k !== 'roof') { poly(q, b.p, 1); q.fillStyle = '#000'; q.fill(); poly(w, b.p, 1); w.fillStyle = w.strokeStyle = `rgb(${Math.min(255, Math.ceil(b.h + 3))},0,0)`; w.lineWidth = 1.5; w.fill(); w.stroke() }
    this.tall = w.getImageData(0, 0, t2.width, t2.height).data
    for (const a of [g, q]) { a.lineCap = a.lineJoin = 'round' }
    for (const [w, road, path] of [[1.4, '#8f9294', '#d9b98e'], [0, '#a5a8a8', '#f5e4c8']]) for (const l of d.lines) { poly(g, l.p); g.strokeStyle = l.k === 'road' ? road : path; g.lineWidth = (l.k === 'road' ? 7 : 4.2) + w; g.stroke() }
    for (const l of d.lines) { poly(q, l.p); q.strokeStyle = '#fff'; q.lineWidth = l.k === 'road' ? 7 : 4; q.stroke() }
    { const c = d.buildings.find(b => b.n === 'Castle'); if (c) { poly(q, c.p, 1); q.fillStyle = '#000'; q.fill() } }
    this.mask = q.getImageData(0, 0, m.width, m.height).data; this.mw = m.width; this.mh = m.height; this.map = c; this.mapk = k
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = LITE ? 2 : 8
    const geo = new THREE.PlaneGeometry(W, H, d.w - 1, d.h - 1).rotateX(-Math.PI / 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const e = i % d.w === 0 || i % d.w === d.w - 1 || i < d.w || i >= p.count - d.w; p.setY(i, e ? -12 : this.river && p.getX(i) > X0 + 1 && p.getX(i) < X1 - 1 && p.getZ(i) > Z0 + 1 && p.getZ(i) < Z1 - 1 ? d.heights[i] / 10 - 8 : d.heights[i] < 6 ? -3 : d.heights[i] / 10) } geo.computeVertexNormals()
    const mat = new THREE.MeshLambertMaterial({ map: t }); mat.onBeforeCompile = s => {      // fine grain, so the ground is not one flat colour up close
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = position.xz;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vG; float gh(vec2 p){ p = mod(p, 511.); return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(gh(i), gh(i+vec2(1,0)), f.x), mix(gh(i+vec2(0,1)), gh(i+vec2(1,1)), f.x), f.y); }`)
        .replace('#include <map_fragment>', `#include <map_fragment>\nfloat near = clamp(1.3 - fwidth(vG.x + vG.y) * 9., 0., 1.); diffuseColor.rgb *= .8 + .24 * gn(vG * .13)${LITE ? '' : ' + .16 * gn(vG * .9) + near * .3 * (gn(mat2(.8, .6, -.6, .8) * vG * 7.) - .5)'};`)
    }; const mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true; this.world.add(mesh); if (this.river) this.world.add(fineGround(this.river, mat, W, H))
  }
  ok(x, z) { const i = Math.round(x + this.W / 2), j = Math.round(z + this.H / 2); return i > 8 && j > 8 && i < this.mw - 8 && j < this.mh - 8 && this.mask[(j * this.mw + i) * 4] > 128 && this.height(x, z) > .7 }
  wall(x, z) { const i = Math.round(x + this.W / 2), j = Math.round(z + this.H / 2); return i < 0 || j < 0 || i >= this.mw || j >= this.mh ? 0 : this.tall[(j * this.mw + i) * 4] }
  free(x, z) { for (let r = 0; r < 120; r += 1.5) for (let a = 0; a < 6.28; a += .35) { const p = x + Math.cos(a) * r, q = z + Math.sin(a) * r; if (!this.wall(p, q) && this.ok(p, q) && this.ok(p + 1.5, q) && this.ok(p - 1.5, q) && this.ok(p, q + 1.5) && this.ok(p, q - 1.5)) return [p, q] } return [x, z] }
  houses() {
    const v = [], c = [], col = new THREE.Color(), pal = HOUSE[this.key]
    this.d.buildings.forEach((b, n) => {
      if (/Castle/.test(b.n) || (b.k === 'train_station' && (this.key === 'disney' || b.n === 'Ocean Park'))) return
      const p = b.p, m = p.length / 2 - 1; let lo = 1e9, area = 0; for (let i = 0; i < m; i++) { lo = Math.min(lo, this.height(p[i * 2], p[i * 2 + 1])); area += p[i * 2] * p[i * 2 + 3] - p[i * 2 + 2] * p[i * 2 + 1] }
      const roof = b.k === 'roof', top = lo + Math.max(3.5, b.h), base = roof ? top - .5 : lo - 2, w = new THREE.Color(b.tint?.[0] || pal[Math.floor(hash(n) * pal.length)]), r = new THREE.Color(b.tint?.[1] || ROOF[Math.floor(hash(n + 5) * ROOF.length)]).lerp(w, this.key === 'ocean' ? .55 : .1)
      const put = (x, y, z, k) => { v.push(x, y, z); c.push(k.r, k.g, k.b) }
      for (let i = 0; i < m; i++) { const [x, z, X, Z] = p.slice(i * 2, i * 2 + 4); let y = base, k = 0; while (y < top - .01) { const Y = Math.min(top, k % 2 ? y + 1.3 : y + 2), f = k % 2 && Math.hypot(X - x, Z - z) > 3 && !roof ? col.copy(w).multiplyScalar(.8).clone() : w; put(x, y, z, f); put(X, y, Z, f); put(X, Y, Z, f); put(x, y, z, f); put(X, Y, Z, f); put(x, Y, z, f); y = Y; k++ } }
      const pts = []; for (let i = 0; i < m; i++) pts.push(new THREE.Vector2(p[i * 2], p[i * 2 + 1])); for (const t of THREE.ShapeUtils.triangulateShape(pts, [])) for (const i of t) put(pts[i].x, top, pts[i].y, r)
      if (roof) for (let i = 0; i < m; i += Math.max(1, Math.round(m / 6))) { const s = part(this.world, new THREE.CylinderGeometry(.14, .14, top - lo, 6), '#f4efe4', p[i * 2], (top + lo) / 2, p[i * 2 + 1]) }
    })
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals()
    const m = new THREE.Mesh(g, lambert('#fff', { vertexColors: true, side: 2 })); m.castShadow = m.receiveShadow = true; this.world.add(m)
  }
  trees() {
    const at = [], t = this.d.trees; const keep = [[...this.d.exit, 22]], castle = this.d.spots.find(s => /Castle/.test(s.n)); if (castle) keep.push([...castle.p, 60]); const clear = (x, z) => !(this.key === 'ocean' && (noOceanTree(x, z) || noPandaTree(x, z))) && !(this.key === 'disney' && x > 424 && x < 534 && z > -485 && z < -425) && !(this.key === 'disney' && (noTree(x, z) || noSmallTree(x, z) || noHoneyTree(x, z) || noManorTree(x, z) || noSnowTree(x, z) || noJungleTree(x, z))) && !(this.key === 'disney' && Math.abs(x - GATE) < 15 && z > -446 && z < -210) && !(this.key === 'disney' && Math.hypot(x - FOUNTAIN[0], z - FOUNTAIN[1]) < 47) && keep.every(([a, b, r]) => Math.hypot(x - a, z - b) > r); for (let i = 0; i < t.length; i += 2) at.push([t[i], t[i + 1]])
    for (const a of this.d.areas) if (a.k === 'wood' || (a.k === 'grass' && hash(a.p[0]) < .5)) { const xs = a.p.filter((_, i) => i % 2 === 0), zs = a.p.filter((_, i) => i % 2), x0 = Math.max(-this.W / 2, Math.min(...xs)), x1 = Math.min(this.W / 2, Math.max(...xs)), z0 = Math.max(-this.H / 2, Math.min(...zs)), z1 = Math.min(this.H / 2, Math.max(...zs)), g = a.k === 'wood' ? Math.max(7, Math.sqrt((x1 - x0) * (z1 - z0) / 2500)) : 14
      for (let x = x0; x < x1; x += g) for (let z = z0; z < z1; z += g) { const X = x + hash(x + z * 3) * g, Z = z + hash(z + x * 5) * g; if (at.length < 8000 && inPoly(a.p, X, Z) && this.ok(X, Z)) at.push([X, Z]) } }
    const tracks = new Set(); for (const p of this.d.paths) if (p.k !== 'cable' && p.k !== 'funicular') for (let i = 0; i < p.p.length; i += 2) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tracks.add((Math.round(p.p[i] / 5) + a) + ',' + (Math.round(p.p[i + 1] / 5) + b))
    const pts = at.filter(([x, z]) => clear(x, z) && !tracks.has(Math.round(x / 5) + ',' + Math.round(z / 5)) && this.height(x, z) > .7); if (this.key === 'disney') for (let i = 0; i < 7; i++) for (const s of [-1, 1]) pts.push([GATE + s * 9, -380.1 + i * 15.3, 1.15], [GATE + s * 17, -384 + i * 15, 1.7], [GATE + s * 21, -377 + i * 15, 1.9])
    this.world.add(trees(pts, this.land))
  }
  attractions() {
    const d = this.d; this.spots = []; this.rides = []; this.jungle = this.river && jungle(this)
    const add = (s, x, z) => { const [a, b] = this.free(x, z); Object.assign(s, { x: a, z: b, y: this.height(a, b) }); this.spots.push(s); return s }, names = new Set(d.paths.map(p => p.n))
    add({ n: 'MTR train station', zh: '港鐵站', exit: true, verb: 'Take the train' }, ...d.exit)
    for (const p of d.paths) {
      const home = /Disneyland Railroad/.test(p.n), from = home ? STATION : d.exit, q = { ...p, p: p.p.slice() }; if (p.k !== 'coaster') { let best = 0, m = 1e9; for (let i = 0; i < q.p.length; i += 2) { const e = Math.hypot(q.p[i] - from[0], q.p[i + 1] - from[1]); if (e < m) { m = e; best = i } } if (p.loop) { const r = q.p.slice(0, -2); q.p = [...r.slice(best), ...r.slice(0, best), r[best], r[best + 1]] } }
      const r = /Jungle River/.test(p.n) ? this.jungle.ride : pathRide(q, home ? gateLand(bridgeLand(railLand(this.land))) : this.land); r.group.parent || this.world.add(r.group); this.rides.push(r)
      if (/Ever After/.test(p.n)) { const f = fjordRide(this.G); f.group.visible = false; this.scene.add(f.group); add({ n: p.n, id: p.n, zh: p.zh, ride: f, verb: 'Ride', big: 1 }, ...FJORD_SPOT); continue }      // the boathouse leads to our own indoor ride; the little boats outside just go round
      r.ends.forEach((e, i) => add({ n: p.n + (r.transit ? (i ? ' (hilltop)' : ' (waterfront)') : ''), id: p.n, zh: p.zh, ride: r, end: i, verb: 'Ride', big: 1 }, ...(home ? BOARD : /Sliding Sleighs/.test(p.n) ? SLED_SPOT : [e.x, e.z])))
    }
    for (const s of d.spots) {
      if (SKIP.test(s.n) || names.has(s.n) || s.k === 'theme_area' || s.k === 'water_slide') continue; const [x, z] = s.p, seed = this.spots.length, r = clamp(s.r, 4.5, 10)
      const kind = s.n === 'RC Racer' ? 'pipe' : { carousel: 'carousel', teacup: 'teacup', bumper_car: 'teacup', kiddie_ride: 'carousel', swing_carousel: /Swing|Whirly/.test(s.n) ? 'swing' : 'flyer', big_wheel: 'wheel', drop_tower: 'drop', pirate_ship: 'ship', amusement_ride: 'teacup' }[s.k], inside = s.k === 'dark_ride' || s.k === 'game_installation' || s.n === 'Hyperspace Mountain'
      const o = { n: s.n.replace(/ - .*/, ''), zh: s.zh, verb: 'Visit' }
      if (inside) { o.ride = this.key === 'disney' && /Small World/.test(s.n) ? smallCruise() : /Winnie/.test(s.n) ? honeyRide() : /Mystic Manor/.test(s.n) ? manorRide(this.G) : indoorRide(s.k !== 'dark_ride', seed); o.ride.group.visible = false; this.scene.add(o.ride.group); o.verb = 'Ride'; o.big = 1 }
      else if (kind) { o.ride = spinRide(kind, r, seed); o.ride.group.position.set(x, this.height(x, z), z); this.world.add(o.ride.group); this.rides.push(o.ride); o.verb = 'Ride'; o.big = 1 }
      else if (/Sichuan/.test(s.n)) Object.assign(o, { verb: 'Feed', label: 'Feed the pandas and monkeys', feed: true, big: 1 }); else if (s.k === 'animal' || /Animal/.test(s.n)) { o.verb = 'Meet'; o.pets = true; o.big = 1 } else if (/Castle/.test(s.n)) { o.verb = 'See fireworks'; o.show = true; o.big = 1 }
      if (o.show) add(o, ...CASTLE_SPOT); else if (s.k === 'dark_ride' && /Small World/.test(s.n)) add(o, ...SMALL_SPOT); else if (o.feed) add(o, ...PANDA_SPOT); else if (/Winnie/.test(s.n)) add(o, ...HONEY_SPOT); else if (s.n === 'Mystic Manor') add(o, ...MANOR_SPOT); else if (s.n === 'Art of Animation') add(o, ...ART_SPOT); else add(o, x + (kind ? r + 3 : 0), z + (kind ? 2 : 0))
      if (o.pets) { o.herd = []; for (let i = 0; i < 4; i++) { const a = animal(s.n), [px, pz] = this.free(o.x + Math.cos(i * 1.6) * 5, o.z + Math.sin(i * 1.6) * 5); a.position.set(px, this.height(px, pz), pz); a.rotation.y = hash(i + seed) * 6; a.home = [px, pz]; this.world.add(a); o.herd.push(a) } }
    }
    if (this.key === 'disney') add({ n: 'Snowbell Harbour', zh: '雪鈴灣', verb: 'Ring the bells at', bells: true, big: 1 }, ...BELL_SPOT)
    const post = lambert('#fff')
    for (const s of this.spots) {
      const g = new THREE.Group(); g.position.set(s.x, s.y, s.z); const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 2, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: s.exit ? '#c8202f' : '#ffc53d', transparent: true, opacity: .9 })); ring.position.y = .12; g.add(ring)
      const t = new THREE.Sprite(new THREE.SpriteMaterial({ map: sign([s.zh, s.n], { bg: s.exit ? '#a8122a' : '#fffdf4', fg: s.exit ? '#fff' : '#22313d', bar: s.exit ? '#fff' : s.big ? '#ffc53d' : '#9fd072', w: 512, h: 150 }), fog: true })); t.scale.set(6.4, 1.9, 1); t.position.y = 4.6; g.add(t); part(g, new THREE.CylinderGeometry(.07, .07, 3.8, 6), post, 0, 1.9, 0); s.mark = g; s.tag = t; t.renderOrder = 2; this.world.add(g)
    }
    this.goal = [...new Set(this.spots.filter(s => !s.exit).map(s => s.id || s.n))]
  }
  person(...a) { return person(...a) }
  crowd() {
    const n = LITE ? 90 : 220, ways = this.d.lines.filter(l => l.k === 'path' && l.p.length > 5), g = this.person('#ffffff', 1, 10), mats = new Map(); this.folk = []
    g.traverse(o => { if (o.isMesh) { const k = o.material.color.getHexString(); mats.has(k) || mats.set(k, o.material); o.material = mats.get(k) } }); this.shirt = mats.get('ffffff')
    for (let i = 0; i < n && ways.length; i++) { const l = ways[Math.floor(hash(i * 1.7) * ways.length)].p; this.folk.push({ p: l, k: 0, t: hash(i), v: .8 + hash(i + 3) * .7, w: 1, off: hash(i + 7) * 2 - 1, s: hash(i + 9) < .35 ? .66 : 1, c: new THREE.Color().setHSL(hash(i + 2), .25 + hash(i + 4) * .4, .35 + hash(i + 6) * .5) }) }
    this.bodies = collapse(g).children.map(m => { const q = new THREE.InstancedMesh(m.geometry, m.material, n); q.castShadow = true; q.frustumCulled = false; this.world.add(q); return q })
  }
  walkers(dt) {
    const o = new THREE.Object3D(), cam = this.cam.position; let m = 0      // only people within 160 m are drawn
    for (const [i, f] of this.folk.entries()) {
      const a = f.k * 2, b = (f.k + f.w) * 2, L = Math.hypot(f.p[b] - f.p[a], f.p[b + 1] - f.p[a + 1]) || 1; f.t += f.v * dt / L; if (f.t >= 1) { f.t = 0; f.k += f.w; if (f.k + f.w < 0 || (f.k + f.w) * 2 >= f.p.length) f.w *= -1; continue }
      const dx = (f.p[b] - f.p[a]) / L, dz = (f.p[b + 1] - f.p[a + 1]) / L, x = f.p[a] + dx * L * f.t - dz * f.off, z = f.p[a + 1] + dz * L * f.t + dx * f.off; if (Math.hypot(x - cam.x, z - cam.z) > (LITE ? 80 : 160)) continue
      o.position.set(x, this.height(x, z) + Math.abs(Math.sin(this.t * 6 + i)) * .04, z); o.rotation.set(0, Math.atan2(-dx, -dz), Math.sin(this.t * 6 + i) * .03); o.scale.setScalar(f.s); o.updateMatrix(); for (const q of this.bodies) { q.setMatrixAt(m, o.matrix); if (q.material === this.shirt) q.setColorAt(m, f.c) } m++
    }
    for (const q of this.bodies) { q.count = m; q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true }
  }
  nearest() { if (this.pandas && underPanda(this.me.position.x, this.me.position.z)) return this.spots.find(s => s.feed); let b = null, m = 7; for (const s of this.spots) { const e = Math.hypot(s.x - this.me.position.x, s.z - this.me.position.z); if (e < m) { m = e; b = s } } return b }
  action() {
    if (this.on) return this.off()
    const s = this.near; if (!s) return; if (s.exit) return this.G.leavePark()
    if (s.ride) { this.on = s; this.look = [0, 0]; this.outside = false; s.ride.start(s.end); if (s.ride.indoor) { this.world.visible = false; s.ride.group.visible = true } if (s.ride.dark) { this.scene.background.set('#070b1c'); this.scene.fog.far = 9000; this.scene.fog.near = 8000 } this.me.visible = false; this.G.sound('doors') }
    else if (s.show) this.fireworks(); else if (s.bells) { this.gate.ring(); [72, 76, 79, 84, 79, 84, 88].forEach((n, i) => setTimeout(() => this.G.tone('harp', n, 2, .8), i * 330)) } else if (s.feed) { this.pandas.feed(); this.G.sound('star') } else if (s.pets) { s.herd.forEach(a => a.happy = 4); this.G.sound('star') } 
    this.stamp(s); this.G.hud()
  }
  stamp(s) { const id = s.id || s.n, new_ = this.G.stamp(this.key, id, this.goal.length); if (new_) this.burst(s.x, s.y + 3, s.z, 60, 7); this.G.say(s.n.replace(/\(.*/, ''), s.zh) }
  off() {
    const s = this.on; if (!s) return; this.on = null; if (s.ride.indoor) { this.world.visible = true; s.ride.group.visible = false } this.scene.background.set('#a9dcf2'); [this.scene.fog.near, this.scene.fog.far] = this.haze; this.me.visible = true
    const to = s.ride.transit && this.finished ? this.spots.find(q => q.ride === s.ride && q.end !== s.end) : s; this.finished = false; this.goTo(to); if (s.ride.kind === 'coaster') s.ride.start(); this.G.rumble(0); this.G.hud()
  }
  goTo(s) { if (this.on) return; const [x, z] = this.free(s.x + 2.5, s.z + 2.5); this.me.position.set(x, this.height(x, z), z); this.yaw = Math.atan2(x - s.x, z - s.z) }
  burst(x, y, z, n = 90, v = 16, c = `hsl(${Math.random() * 360},95%,65%)`) { const p = new Float32Array(n * 3), q = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, b = Math.random() * 2 - 1, r = Math.sqrt(1 - b * b), k = v * (.7 + Math.random() * .3); p.set([x, y, z], i * 3); q.push(Math.cos(a) * r * k, b * k, Math.sin(a) * r * k) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: c, size: v > 10 ? 1.3 : .35, transparent: true, depthWrite: false, fog: false })); m.frustumCulled = false; this.scene.add(m); this.fx.push({ m, q, t: 0 }) }
  tap(x, y) { return this.on?.ride.tap ? this.on.ride.tap(this.cam, x, y) : this.jungle?.tap(this.cam, x, y) || this.pandas?.tap(this.cam, x, y) }
  fireworks() { this.night = 22; this.boom = 0 }
  update(dt, inp) {
    this.t += dt; const { me, cam, G } = this, p = me.position
    for (const r of this.rides) if (!this.on || this.on.ride !== r) r.update(dt, false)
    this.fx = this.fx.filter(f => { f.t += dt; const a = f.m.geometry.attributes.position; for (let i = 0; i < f.q.length; i++) { a.array[i] += f.q[i] * dt; f.q[i] *= 1 - dt * .9; if (i % 3 === 1) f.q[i] -= 5 * dt } a.needsUpdate = true; f.m.material.opacity = Math.max(0, 1 - f.t / 2.4); if (f.t > 2.4) { dispose(f.m); return false } return true })
    if (this.night > 0) { this.night -= dt; const k = clamp(Math.min(22 - this.night, this.night) / 2, 0, 1); this.dome.material.uniforms.night.value = k; this.scene.fog.color.set('#b4d0e4').lerp(new THREE.Color('#0d1434'), k); this.scene.environmentIntensity = .55 - .45 * k; this.light.sun.intensity = 3.4 - 3.1 * k; this.light.hemi.intensity = this.glow * (1 - .4 * k); this.boom -= dt; const s = this.spots.find(s => s.show); if (k >= 1 && this.boom < 0) { this.boom = .35 + Math.random() * .4; this.burst(s.x + (Math.random() - .5) * 60, s.y + 50 + Math.random() * 22, s.z + (Math.random() - .5) * 40, 130, 22); G.sound('boom') } }
    if (this.on) {
      const r = this.on.ride, end = r.update(dt, true); this.look[0] -= inp.lookX * .005; this.look[1] = clamp(this.look[1] - inp.lookY * .004, -1.1, 1.1); if (!inp.looking) this.look[1] *= 1 - Math.min(1, dt)
      r.eye.updateWorldMatrix(true, false); r.eye.getWorldPosition(cam.position); r.eye.getWorldQuaternion(cam.quaternion)
      if (this.outside && r.chase) { r.chase(cam); cam.rotateY(this.look[0]); cam.rotateX(this.look[1]) } else if (this.outside && !r.indoor && !r.dark) { const q = cam.position.clone(), a = this.look[0] + this.t * .1; cam.position.set(q.x + Math.sin(a) * 26, Math.max(q.y + 11, this.height(q.x + Math.sin(a) * 26, q.z + Math.cos(a) * 26) + 3), q.z + Math.cos(a) * 26); cam.lookAt(q) } else { cam.rotateY(this.look[0]); cam.rotateX(this.look[1]) }
      G.rumble(r.speed ? r.speed / 30 : 0); this.light.sun.target.position.copy(cam.position); if (end) { this.finished = true; G.toast(`${this.on.n.replace(/\(.*/, '')}: that was fun!`); this.off() }
    } else {
      this.yaw -= inp.lookX * .0055 + inp.turn * dt * 2; this.pitch = clamp(this.pitch + inp.lookY * .004, -.05, 1.2); const m = Math.hypot(inp.x, inp.y)
      if (m > .1) { const a = this.yaw + Math.atan2(inp.x, inp.y) * 1, v = (inp.run ? 15 : 8.5) * Math.min(1, m) * dt, dx = -Math.sin(this.yaw) * inp.y / m * v + Math.cos(this.yaw) * inp.x / m * v, dz = -Math.cos(this.yaw) * inp.y / m * v - Math.sin(this.yaw) * inp.x / m * v; const stuck = !this.ok(p.x, p.z); if (stuck || this.ok(p.x + dx, p.z)) p.x += dx; if (stuck || this.ok(p.x, p.z + dz)) p.z += dz; const f = Math.atan2(-dx, -dz); this.face += Math.atan2(Math.sin(f - this.face), Math.cos(f - this.face)) * Math.min(1, dt * 11) }
      p.y = this.height(p.x, p.z); me.rotation.y = this.face; const sw = m > .1 ? Math.sin(this.t * (inp.run ? 15 : 11)) * .75 : 0; me.leg.forEach((l, i) => { l.rotation.x = (i === 1 || i === 2 ? -1 : 1) * sw })
      let z = this.zoom; const e = this.pitch, head = p.y + 1.7; for (let k = 1; k < z; k += .5) { const x = p.x + Math.sin(this.yaw) * Math.cos(e) * k, q = p.z + Math.cos(this.yaw) * Math.cos(e) * k, t = this.wall(x, q); if (t && head + Math.sin(e) * k < this.height(x, q) + t) { z = Math.max(1.4, k - 1); break } } this.arm = z < (this.arm ?? z) ? z : Math.min(z, (this.arm ?? z) + dt * 12); z = this.arm
      cam.position.set(p.x + Math.sin(this.yaw) * Math.cos(e) * z, head + Math.sin(e) * z, p.z + Math.cos(this.yaw) * Math.cos(e) * z); cam.position.y = Math.max(cam.position.y, this.height(cam.position.x, cam.position.z) + .6); if (this.gate && (inTunnel(p.x, p.z) || inTunnel(cam.position.x, cam.position.z) || underBridge(p.x, p.z) || underBridge(cam.position.x, cam.position.z) || underSnow(p.x, p.z) || underSnow(cam.position.x, cam.position.z))) cam.position.y = Math.min(cam.position.y, p.y + 2.3); if (this.front && (underRoof(p.x, p.z) || underRoof(cam.position.x, cam.position.z) || underPanda(p.x, p.z) || underPanda(cam.position.x, cam.position.z))) cam.position.y = Math.min(cam.position.y, p.y + 2.3); if (this.river && (underDock(p.x, p.z) || underDock(cam.position.x, cam.position.z))) cam.position.y = Math.min(cam.position.y, DOCK_Y + 2.5); cam.lookAt(p.x, head, p.z)
      const n = this.nearest(); if (n !== this.near) { this.near = n; G.hud() } this.light.sun.target.position.copy(p)
    }
    this.light.sun.position.copy(this.light.sun.target.position).add(this.sun); this.dome.visible = !(this.on && (this.on.ride.dark || this.on.ride.indoor)); this.dome.material.uniforms.t.value = this.t; this.gate?.update(this.t, cam.position); this.front?.update(this.t, cam.position); this.pandas?.update(this.t, cam.position); if (this.world.visible) this.jungle?.update(dt, cam.position); G.music(!this.gate ? 0 : this.on && /Small World/.test(this.on.n) ? .6 : this.on?.ride.indoor ? 0 : this.on ? musicAt(cam.position.x, cam.position.z) : musicAt(p.x, p.z)); this.walkers(dt)
    if (LITE && this.world.visible && !(this.t < this.sift)) { this.sift = this.t + .4; thin(this.world, cam.position) }
    for (const s of this.spots) { const far = Math.hypot(s.x - cam.position.x, s.z - cam.position.z); s.mark.visible = far < 420; s.tag.material.depthTest = far > 45 || /Disneyland Railroad/.test(s.n); s.herd?.forEach((a, i) => { a.happy = Math.max(0, (a.happy || 0) - dt); if (!s.mark.visible) return; const w = this.t * .4 + i * 2; a.position.x = a.home[0] + Math.sin(w) * 1.6; a.position.z = a.home[1] + Math.cos(w * .8) * 1.6; a.rotation.y = a.happy ? Math.atan2(a.position.x - p.x, a.position.z - p.z) : Math.atan2(-Math.cos(w), Math.sin(w * .8)); a.position.y = this.height(a.position.x, a.position.z) + (a.happy ? Math.abs(Math.sin(this.t * 8 + i)) * .8 : 0) }) }
  }
  dispose() { this.city.dispose(); this.env?.dispose(); dispose(this.scene); this.G.rumble(0); this.G.music(0) }
}
