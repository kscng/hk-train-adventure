// Driving a train along one real MTR line.
import { THREE, Path, sweep, sign, part, lambert, hash, clamp, dispose, sky, person } from './world.js'
import { collapse, dome, trees, palms } from './nature.js'
import { trainMaterials, resortCar, openDoors } from './resorttrain.js'
import { disneyHall, sunnyBay } from './resortstation.js'
import { makeCab, EYE } from './cab.js'
const TILE = { CEN: '#c8202f', ADM: '#2f7fc1', WAC: '#9fbf3f', CAB: '#8d6bb1', PRE: '#8a4f9e', MOK: '#c8202f', YMT: '#9fb6c4', JOR: '#3f9b57', TST: '#e0a92f', CHH: '#4aa3df', DIH: '#3c3c44', KOT: '#3b7dbd', LAK: '#d1482f', TSY: '#5f9bbd', SUN: '#8fb9c9', DIS: '#d98fb4', OCP: '#4f9fd0', HOK: '#b9b9c2', KOW: '#9db7c7', OLY: '#3f74b5', TUC: '#8a6db0', NAC: '#a7c4a0' }
const V = 90, ACC = 15, BRK = 22, CARS = 4, CAR = 23, FRONT = CARS * CAR / 2, HALF = 78

export function makeCar(color, head) {
  const g = new THREE.Group(), L = CAR - 1, s = new THREE.Shape(), w = 1.5, h = 3.1, r = .55
  s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r)
  part(g, new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }).translate(0, .75, -L / 2), '#dfe4e8')
  for (const x of [-1, 1]) {
    part(g, new THREE.BoxGeometry(.04, .95, L - 1.2), '#24323d', x * 1.52, 2.55, 0); part(g, new THREE.BoxGeometry(.05, .28, L - .1), color, x * 1.52, 1.35, 0)
    for (let i = 0; i < 4; i++) part(g, new THREE.BoxGeometry(.06, 2.1, 1.5), '#f4f6f7', x * 1.53, 1.95, -L / 2 + 3 + i * (L - 6) / 3)
  }
  for (const z of [-7, 7]) part(g, new THREE.BoxGeometry(2.3, .7, 3.4), '#3a4248', 0, .4, z)
  if (head) {
    part(g, new THREE.BoxGeometry(2.7, 1.35, .12), '#16222b', 0, 2.75, head * (L / 2 + .04)); part(g, new THREE.BoxGeometry(2.95, .5, .14), color, 0, 1.3, head * (L / 2 + .04))
    for (const x of [-1, 1]) part(g, new THREE.BoxGeometry(.42, .22, .1), new THREE.MeshBasicMaterial({ color: head < 0 ? '#fffbe0' : '#ff4a3d' }), x * 1.05, 1.75, head * (L / 2 + .1))
  }
  return g
}

export class Train {
  constructor(G, leg) {
    Object.assign(this, { G, leg, v: 0, view: 0, gap: 1, state: 'doors', clock: 0, yaw: 0, pitch: 0 })
    const r = this.route = G.mtr.routes.find(r => r.id === leg.route), line = G.mtr.lines[r.line]; this.color = line.color; this.line = line
    this.i = r.stations.indexOf(leg.from); this.end = r.stations.indexOf(leg.to); this.way = Math.sign(this.end - this.i)
    const flat = new Path(r.x, r.y, r.z, r.step), y = Array.from(r.y, (v, i) => {       // open-air track stays above the ground
      if (r.u[i] === '1') return v; let top = v
      for (const q of [-.5, -.25, 0, .25, .5]) { const s = (i + q) * r.step, p = flat.pos(s), d = flat.dir(s), l = Math.hypot(d.x, d.z) || 1; for (const w of [-3.5, 0, 3.5]) { const h = G.city.height(p.x - d.z / l * w, p.z + d.x / l * w); if (h < v + 6) top = Math.max(top, h + .8) } }
      return top })
    this.path = new Path(r.x, y, r.z, r.step); this.s = r.at[this.i] + this.way * FRONT
    this.scene = new THREE.Scene(); this.far = 4200; this.light = sky(this.scene, this.far); this.cam = new THREE.PerspectiveCamera(62, 1, .25, 9000)
    this.resort = r.line === 'DRL'; this.doll = collapse(person('#ffffff', 1, 8)).children; if (this.resort) this.fancy()
    this.city = G.city.view(this.scene, this.resort ? { bare: [-8965, 3760, -8575, 3892] } : {}); this.line3d = new THREE.Group(); this.scene.add(this.line3d); this.track()
    this.cars = Array.from({ length: CARS }, (_, k) => { const head = k === 0 ? -1 : k === CARS - 1 ? 1 : 0, c = this.resort ? resortCar(this.paint ||= trainMaterials(), head, k, person) : makeCar(this.color, head); this.scene.add(c); return c }); this.cab = makeCab(); this.scene.add(this.cab); if (G.view) this.view = Math.min(G.view, this.views.length - 1)
    this.stops = new Map(); const p = this.path.pos(this.s); this.city.update(p.x, p.z, 400); this.arrive(true); this.camera(1)
  }
  get views() { return this.resort ? ['Outside', 'Drive inside', 'From the sky', 'Ride inside'] : ['Outside', 'Drive inside', 'From the sky'] }
  look() { this.G.view = this.view = (this.view + 1) % this.views.length; this.yaw = this.pitch = 0; this.G.hud() }
  fancy() {       // the Disneyland line gets real sky, shadows, green banks, trees and palms
    const { G, path, light: { sun, hemi } } = this; this.sky = dome(this.scene); hemi.intensity = 1.3; sun.intensity = 3; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = c.bottom = -75; c.right = c.top = 75; c.near = 10; c.far = 420; sun.shadow.bias = -.0006; sun.shadow.normalBias = .1
    if (G.gl) { const p = new THREE.PMREMGenerator(G.gl), q = new THREE.Scene(); dome(q); this.env = p.fromScene(q, 0, .1, 10); this.scene.environment = this.env.texture; this.scene.environmentIntensity = .6; dispose(q); p.dispose() }
    const bank = lambert('#6d9748', { side: 2 }), wood = [], bush = [], g = new THREE.Group(), R = new Map(), at = (s, r) => { const p = path.pos(s), d = path.dir(s), l = Math.hypot(d.x, d.z); return [p.x - d.z / l * r, p.z + d.x / l * r, p.y] }
    for (let s = -200; s < path.len + 200; s += 20) { const p = path.pos(s), h = G.city.height(p.x, p.z), dis = s < 84 && s > -92, sun = s > path.len - 92; if (this.under(s) || this.under(s + 20) || this.under(s - 20)) continue
      for (const e of [-1, 1]) { const low = Math.abs(p.y - h) < 5 && h > 1.5, edge = dis ? (e < 0 ? 26 : 9) : sun ? (e > 0 ? 16 : 10) : 7.5
        if (low && !dis && !sun) { sweep(g, path, s, s + 20, 10, [[e * 3.3, .55], [e * 7, .2], [e * 20, h - p.y - .6]], bank); for (let i = 0; i < 4; i++) { const [x, z, y] = at(s + i * 5 + hash(s + i) * 2, e * (4.6 + hash(s * 3 + i) * 1.8)); R.set(x + ',' + z, y - .9); bush.push([x, z, .34 + hash(s + i * 7) * .16]) } }
        for (let i = 0; i < 7; i++) { const [x, z, y] = at(s + hash(s + i * 3 + e) * 20, e * (edge + 2 + hash(s * 7 + i + e) * 48)), t = G.city.height(x, z); if (t > 1.5) { R.set(x + ',' + z, Math.max(t, 0) ); wood.push([x, z, 1 + hash(x) * .9]) } } } }
    const H = (x, z) => R.get(x + ',' + z); g.add(trees(wood, H), palms(bush, H, true)); this.scene.add(g); this.green = g
  }
  under(s) { const u = this.route.u; return u[clamp(Math.round(s / this.route.step), 0, u.length - 1)] === '1' }
  track() {
    const { path, route: r, line3d: g, G } = this, len = path.len, bed = lambert('#8f8b84', { side: 2 }), rail = lambert('#6b6f75', { side: 2 }), tube = lambert('#57616b', { side: 2 }), deck = lambert('#d4d0c6', { side: 2 }), lamp = new THREE.MeshBasicMaterial({ color: '#ffe9b0', side: 2 })
    sweep(g, path, -300, len + 300, 20, [[-2.6, .12], [2.6, .12]], bed)
    for (const x of [-.75, .75]) sweep(g, path, -300, len + 300, 20, [[x - .07, .14], [x - .05, .3], [x + .05, .3], [x + .07, .14]], rail)
    // runs of tunnel and open air, tunnels leaving room for the station halls
    let a = -300, u = this.under(0); const runs = []
    for (let s = 0; s <= len; s += r.step) if (this.under(s) !== u) { runs.push([a, s, u]); a = s; u = !u }
    runs.push([a, len + 300, u])
    const R = Array.from({ length: 9 }, (_, i) => { const t = -.25 + i * (Math.PI + .5) / 8; return [Math.cos(t) * 5.6, Math.sin(t) * 5.2 + 1.4] }), pillars = []
    for (const [p, q, dark] of runs) if (dark) {
      let from = p; for (const at of [...r.at, 1e9]) { const b = Math.min(q, at - HALF - 12); if (b > from) { sweep(g, path, from, b, 20, [...R, [-5.4, -.1], [5.4, -.1]], tube, { close: true }); for (const x of [-4.9, 4.9]) sweep(g, path, from, b, 20, [[x, 3.2], [x, 3.45]], lamp) } from = Math.max(from, at + HALF + 12); if (from >= q) break }
    } else {
      sweep(g, path, p, q, 20, [[-3.3, .9], [-3.3, -1], [3.3, -1], [3.3, .9], [3, .9], [3, .05], [-3, .05], [-3, .9]], deck, { close: true })
      for (let s = p; s < q; s += 36) { const o = path.pos(s), h = o.y - Math.max(-6, G.city.height(o.x, o.z)); if (h > 4) pillars.push([o.x, o.y - 1, o.z, h + 6]) }
    }
    if (pillars.length) {
      const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.1, 1.3, 1, 8).translate(0, -.5, 0), deck, pillars.length), o = new THREE.Object3D()
      pillars.forEach(([x, y, z, h], i) => { o.position.set(x, y, z); o.scale.set(1, h, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.frustumCulled = false; g.add(m)
    }
  }
  halls(k) {      // Disneyland Resort and Sunny Bay have stations of their own
    const id = this.route.stations[k], at = this.route.at[k], g = new THREE.Group(); g.id_ = id; g.side = id === 'DIS' ? -1 : 1; g.wide = .6
    if (id === 'DIS') { const h = disneyHall(-1); this.path.place(h, at); h.rotation.x = 0; g.add(h) } else g.add(sunnyBay(this.path, at, HALF))
    return g
  }
  station(k) {
    if (this.resort) return this.waiting(this.halls(k), k)
    const { path, route: r, G } = this, id = r.stations[k], at = r.at[k], st = G.mtr.stations[id], dark = this.under(at), g = new THREE.Group(); g.id_ = id; g.side = g.wide = 1
    const tile = TILE[id] || `hsl(${Math.round(hash(id.charCodeAt(0) * 31 + id.charCodeAt(1) * 7 + id.charCodeAt(2)) * 360)},42%,58%)`, wall = lambert(tile, { side: 2 }), floor = lambert('#d9d6ce', { side: 2 }), A = at - HALF - 12, B = at + HALF + 12
    sweep(g, path, at - HALF, at + HALF, 12, [[1.75, -.6], [1.75, 1.15], [9.5, 1.15], [9.5, -.6]], floor); sweep(g, path, at - HALF, at + HALF, 12, [[1.78, 1.17], [2.15, 1.17]], new THREE.MeshBasicMaterial({ color: '#f7c92b', side: 2 }))
    sweep(g, path, at - HALF, at + HALF, 12, [[9.5, 1.15], [9.5, 5.4]], wall)
    if (dark) { sweep(g, path, A, B, 12, [[-4.6, -.1], [-4.6, 6.4], [9.6, 6.4], [9.6, -.1]], wall, { close: true }); for (const x of [-2, 5.5]) sweep(g, path, A, B, 12, [[x, 6.3], [x + .5, 6.3]], new THREE.MeshBasicMaterial({ color: '#fffbe9', side: 2 })) }
    else { sweep(g, path, at - HALF, at + HALF, 12, [[10.4, 5.2], [5, 6.1], [1.2, 5.7]], lambert('#f2f4f5', { side: 2 })); for (let s = -HALF + 6; s < HALF; s += 18) { const o = new THREE.Group(); path.place(o, at + s); part(o, new THREE.BoxGeometry(.3, 4.8, .3), '#8b969e', 8.6, 3.5, 0); o.rotation.x = 0; g.add(o) } }
    const name = new THREE.MeshBasicMaterial({ map: sign([st.zh, st.en], { bar: this.color, w: 512, h: 160 }) })
    for (let s = -60; s <= 60; s += 24) { const o = new THREE.Group(); path.place(o, at + s); o.rotation.x = 0; const m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.75), name); m.position.set(9.4, 3.4, 0); m.rotation.y = -Math.PI / 2; o.add(m); g.add(o) }
    return this.waiting(g, k)
  }
  waiting(g, k) {       // people on the platform
    const n = 26, at = this.route.at[k], c = new THREE.Color(); g.dolls = this.doll.map(m => { m.material.keep = true; const q = new THREE.InstancedMesh(m.geometry.clone(), m.material, n); q.frustumCulled = false; q.castShadow = true; g.add(q); return q })
    g.folk = Array.from({ length: n }, (_, i) => { for (const q of g.dolls) if (q.material.color.getHexString() === 'ffffff') q.setColorAt(i, c.setHSL(hash(i * 3 + k), .6, .55)); return { s: at + (hash(i + k * 50) - .5) * 84, r: 3 + hash(i * 9 + k) * 4.5 * g.wide, size: hash(i * 5) < .3 ? .68 : 1 } })
    this.people(g, 0); this.scene.add(g); return g
  }
  people(g, t) {       // t 0…1: everyone walks into the train
    const o = new THREE.Object3D(), d = new THREE.Vector3()
    g.folk.forEach((f, i) => {
      const k = clamp(t * 1.6 - (i % 5) * .12, 0, 1), r = (f.r + (.9 - f.r) * k) * g.side; this.path.pos(f.s, o.position); this.path.dir(f.s, d); const l = Math.hypot(d.x, d.z)
      o.position.x -= d.z / l * r; o.position.z += d.x / l * r; o.position.y += 1.15 + (k > 0 && k < 1 ? Math.abs(Math.sin(t * 40 + i)) * .07 : 0); o.scale.setScalar(k >= 1 ? 0 : f.size); o.rotation.y = Math.atan2(-d.z * g.side, d.x * g.side) + (k > 0 ? 0 : (hash(i * 4) - .5) * 2.6); o.updateMatrix(); for (const q of g.dolls) q.setMatrixAt(i, o.matrix)
    }); for (const q of g.dolls) q.instanceMatrix.needsUpdate = true
  }
  name(k) { return this.G.mtr.stations[this.route.stations[k]] }
  get stopAt() { return this.route.at[this.next] + this.way * FRONT }
  arrive(first) {
    this.v = 0; this.state = first ? 'doors' : 'arrived'; this.clock = 0; const st = this.name(this.i); this.next = this.i + this.way; this.G.here(this.route.stations[this.i])
    if (!first) this.G.say(`${st.en}.`, `${st.zh}。`)
    this.G.hud()
  }
  action() {          // the one big button
    if (this.state === 'arrived') { this.state = 'boarding'; this.clock = 0; this.G.sound('doors') }
    else if (this.state === 'doors') {
      if (this.i === this.end) return this.G.legDone()
      this.state = 'drive'; this.G.sound('close'); const st = this.name(this.next); this.G.say(`Please stand back from the doors. Next station: ${st.en}.`, `請勿靠近車門。下一站，${st.zh}。`)
    }
    this.G.hud()
  }
  press(id) {        // a button on the driver's desk
    if (id === 'horn') this.G.sound('horn'); else if (id === 'open' ? this.state === 'arrived' : id !== 'brake' && this.state === 'doors' && this.i !== this.end) this.action()
  }
  skip() { if (this.state !== 'drive') return; const d = (this.stopAt - this.s) * this.way; if (d > 420) { this.s = this.stopAt - this.way * 400; const p = this.path.pos(this.s); this.city.update(p.x, p.z, 400); this.camera(1) } }
  update(dt, inp) {
    this.clock += dt; const { G } = this
    if (this.state === 'drive') {
      const d = (this.stopAt - this.s) * this.way, go = inp.go && !inp.brake, lim = Math.sqrt(Math.max(0, 2 * 13 * d))
      if (go) this.v = Math.min(V, this.v + ACC * dt); else if (inp.brake) this.v = Math.max(0, this.v - BRK * dt); else this.v = Math.max(0, this.v - 1.6 * dt)
      const last = this.next === this.end
      if (G.save.easy || (last && d < 40)) { if (this.v > lim) this.v = Math.max(lim, go ? 2.5 : 0) }
      this.s += this.v * this.way * dt; const e = (this.stopAt - this.s) * this.way
      if ((e < .6 && (G.save.easy || last)) || (this.v < .05 && Math.abs(e) < 14 && !go)) {
        const off = Math.abs(e); this.i = this.next; if (off < 3) G.star(G.save.easy ? 1 : 3); else G.star(1); G.toast(off < 1 ? 'Perfect stop!' : `Good stop! ${off.toFixed(0)} m away`); this.arrive()
      } else if (!G.save.easy && !last && e < -45) { G.toast('Oops, we went past! Let’s go to the next one.'); this.i = this.next; this.next += this.way; G.hud() }
    } else if (this.state === 'boarding') {
      const g = this.stops.get(this.i); if (g) this.people(g, clamp(this.clock / 2.6, 0, 1)); if (this.clock > 2.8) { this.state = 'doors'; G.hud() }
    }
    for (let k = 0; k < this.route.at.length; k++) { const near = Math.abs(this.route.at[k] - this.s) < 900; if (near && !this.stops.has(k)) this.stops.set(k, this.station(k)); else if (!near && this.stops.has(k)) { dispose(this.stops.get(k)); this.stops.delete(k) } }
    const open = this.state === 'doors' || this.state === 'boarding' ? 1 : 0; this.gap += clamp(open - this.gap, -dt * .8, dt * .8); if (this.resort) { const g = this.stops.get(this.i); if (g) for (const c of this.cars) openDoors(c, g.side * this.way, this.gap) }
    this.camera(dt, inp); const p = this.cam.position; if (this.view === 1) { const d = Math.max(0, (this.stopAt - this.s) * this.way), on = this.state === 'drive'; this.cab.update(dt, { v: this.v, go: on && inp.go, brake: on ? inp.brake : true, horn: inp.horn, doors: this.state, lines: on ? ['Next station', this.name(this.next).en, d > 1000 ? `${(d / 1000).toFixed(1)} km to go` : `${Math.round(d / 10) * 10} m to go`] : ['We are at', this.name(this.i).en, this.state === 'arrived' ? 'Open the doors' : this.i === this.end ? 'The end!' : 'Press GO'] }) }
    this.city.update(p.x, p.z, 2); G.rumble(this.v / V, this.dark)
    G.meter(this.v, this.state === 'drive' ? Math.max(0, (this.stopAt - this.s) * this.way) : 0)
  }
  camera(dt, inp) {
    const { path, way, cam, s } = this, d = new THREE.Vector3(), at = new THREE.Vector3()
    this.cars.forEach((c, k) => { path.place(c, s - way * (k + .5) * CAR, way, .12); c.visible = this.view !== 1 || k > 0 }); path.place(this.cab, s - way * .5 * CAR, way, .12); this.cab.visible = this.view === 1; const fov = this.view % 2 ? clamp(Math.atan(Math.tan(.62) / cam.aspect) * 114.6, 62, 96) : 62; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix() }
    if (inp) { this.yaw += inp.lookX * .005; this.pitch = clamp(this.pitch + inp.lookY * .004, -.5, .7); if (!inp.looking && this.view !== 3) { this.yaw *= 1 - Math.min(1, dt * 1.2); this.pitch *= 1 - Math.min(1, dt * 1.2) } }
    const dark = this.under(s - way * 8); if (dark !== this.dark) { this.dark = dark; this.city.group.visible = !dark; const c = dark ? '#151b21' : '#bfe3f0'; this.scene.fog.color.set(c); this.scene.background.set(dark ? c : '#a9dcf2'); this.scene.fog.near = dark ? 30 : this.far * .35; this.scene.fog.far = dark ? 420 : this.far; this.light.hemi.intensity = dark ? 3.4 : this.sky ? 1.3 : 1.9; this.light.sun.intensity = dark ? .9 : this.sky ? 3 : 2.3; if (this.sky) { this.sky.visible = this.green.visible = !dark; this.scene.environmentIntensity = dark ? .15 : .6 } }
    if (this.sky) { path.pos(s - way * 20, this.light.sun.target.position); this.light.sun.position.copy(this.light.sun.target.position).add(at.set(70, 120, 60)) }
    if (this.view % 2) {       // in the driver's seat, or standing among the passengers
      const cab = this.view === 1, o = cab ? this.cab : this.cars[1]; o.updateMatrixWorld(); o.localToWorld(cam.position.copy(cab ? EYE : at.set(.34, 2.66, 7.3))); cam.quaternion.copy(o.quaternion); cam.rotateY(-this.yaw - (cab ? cam.aspect < 1 ? .32 : .2 : -.05)); cam.rotateX(-this.pitch - (cab ? .33 : .06)); return
    }
    const hall = this.resort && [...this.stops].find(([k]) => Math.abs(this.route.at[k] - s) < 116)
    if (this.view === 0 && hall) {      // watch from the platform while the train is in the station
      const mid = this.route.at[hall[0]], q = clamp(s + way * 19, mid - 72, mid + 72); path.pos(q, cam.position); path.dir(q, d); const l = Math.hypot(d.x, d.z), r = hall[1].side * 4.9; cam.position.x -= d.z / l * r; cam.position.z += d.x / l * r; cam.position.y += 3.5; path.pos(s - way * 12, at); at.y += 1.9; cam.lookAt(at); cam.rotateY(-this.yaw); cam.rotateX(-this.pitch); return
    }
    if (this.view === 0) { const back = dark ? 15 : 34; path.pos(s - way * (dark ? -13 : 0), at); at.y += 2.4; path.dir(s, d).multiplyScalar(way); const l = Math.hypot(d.x, d.z)
      if (dark) { path.pos(s + way * 20, cam.position); cam.position.y += 3.4; cam.position.x += d.z / l * 2.6; cam.position.z -= d.x / l * 2.6; path.pos(s - way * 14, at); at.y += 1.9 }
      else { const a = Math.atan2(d.x, d.z) + Math.PI - .42 + this.yaw, e = .3 + this.pitch; cam.position.set(at.x + Math.sin(a) * Math.cos(e) * back, at.y + Math.sin(e) * back + 2, at.z + Math.cos(a) * Math.cos(e) * back) } }
    else { path.pos(s - way * FRONT, at); const a = this.yaw + 1.1, k = dark ? 0 : 1; if (!k) { path.pos(s - way * 1.5, cam.position); cam.position.y += 3; path.pos(s + way * 30, at) } else { cam.position.set(at.x + Math.sin(a) * 110, at.y + 75 + this.pitch * 80, at.z + Math.cos(a) * 110) } }
    if (this.view !== 0 || !dark) { const g = this.G.city.height(cam.position.x, cam.position.z) + 2; if (!dark && cam.position.y < g) cam.position.y = g }
    cam.lookAt(at)
  }
  dispose() { this.env?.dispose(); this.city.dispose(); dispose(this.scene); this.G.rumble(0) }
}
