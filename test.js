// Checks the exported data and the trip finder: node test.js
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { plan } from './src/trip.js'
const json = f => JSON.parse(readFileSync(new URL('data/' + f, import.meta.url))), mtr = json('mtr.json')
for (const r of mtr.routes) {
  assert.equal(r.stations.length, r.at.length); assert.equal(r.x.length, r.u.length)
  for (let i = 1; i < r.at.length; i++) assert(r.at[i] - r.at[i - 1] > 250, `${r.id} ${r.stations[i]} too close`)
  for (let i = 1; i < r.x.length; i++) assert(Math.abs(r.y[i] - r.y[i - 1]) / r.step < .25, `${r.id} too steep at ${i}`)
}
const ids = [...new Set(mtr.routes.flatMap(r => r.stations))]
for (const a of ids) for (const b of ids) if (a !== b) { const l = plan(mtr, a, b); assert(l?.length && l.length < 7, a + b); assert.equal(l[0].from, a); assert.equal(l.at(-1).to, b); l.slice(1).forEach((x, i) => assert.equal(x.from, l[i].to)) }
assert.deepEqual(plan(mtr, 'ADM', 'OCP').map(l => l.route), ['SIL']); assert.deepEqual(plan(mtr, 'HOK', 'DIS').map(l => l.route), ['TCL', 'DRL'])
for (const k of ['disney', 'ocean']) { const p = json(k + '.json'); assert.equal(p.heights.length, p.w * p.h); assert(p.paths.length >= 5); assert(p.paths.every(q => q.p.length >= 8)) }
console.log('ok', ids.length, 'stations')
// "It's a Small World": the boat gets home, and no scenery stands in its way
const { smallCruise } = await import('./src/cruise.js'), { honeyRide } = await import('./src/honeyride.js'), { manorRide } = await import('./src/manorride.js'), { fjordRide, lift } = await import('./src/fjordride.js')
for (const [name, ride, gap] of [['small world', smallCruise(), 2.2], ['honey ride', honeyRide(), 1.9], ['manor ride', manorRide(), 1.9], ['fjord ride', fjordRide(), 2.2]]) {
  ride.start()
  for (const r of ride.rooms) for (let i = r.scene * 3; i < r.verts.length; i += 3) if (r.verts[i + 1] < 2.9) for (let k = 0; k < ride.path.n; k++) if (Math.hypot(ride.path.x[k] - r.verts[i], ride.path.z[k] - r.verts[i + 2]) < gap) throw Error(`${name}: scenery in the way, room ${r.i}`)
  let secs = 0; while (!ride.update(.1, true)) if ((secs += .1) > 600) throw Error(name + ' never comes home')
  console.log(`ok ${name},`, Math.round(secs), 'seconds')
}
for (let q = 0; q < 320; q += .5) assert(lift(q) >= 0 && lift(q) <= 3 && Math.abs(lift(q + .5) - lift(q)) < .5, 'fjord chute too steep at ' + q); assert(lift(0) === 0 && lift(180) === 3 && lift(204) === 0)
// The jungle river: room for the boat all the way round, and a trip that ends
{ const { river, pace } = await import('./src/river.js'), d = json('disney.json'), r = river(d, () => 10), P = r.path; let s = 0, secs = 0
  for (let i = 0; i < P.n; i++) assert(r.edge(P.x[i], P.z[i]) < -1.9, `jungle boat hits the bank at ${Math.round(i * P.step)} m`)
  while (s < P.len) { s += pace(r, s) * .1; assert((secs += .1) < 400, 'jungle boat never comes home') } console.log('ok jungle river,', Math.round(secs), 'seconds') }
// Snowbell Harbour: the snow hills leave both rides clear
{ const { takeSnow, hill } = await import('./src/snow.js'), d = json('disney.json'); takeSnow(d); let top = 0
  for (const p of d.paths.filter(p => /Sliding Sleighs|Ever After/.test(p.n))) for (let i = 0; i + 3 < p.p.length; i += 2) for (let t = 0; t < 1; t += .1) assert(hill(p.p[i] + (p.p[i + 2] - p.p[i]) * t, p.p[i + 1] + (p.p[i + 3] - p.p[i + 1]) * t) < .05, 'snow on the track of ' + p.n)
  for (let x = -240; x < -150; x += 2) for (let z = -226; z < -160; z += 2) top = Math.max(top, hill(x, z)); assert(top > 20, 'the mountain is gone'); console.log('ok snow hills,', Math.round(top), 'm high') }
// The start map: every station has a place, on its own lines, in the right order
const { AT, WAY } = await import('./src/map.js')
for (const r of mtr.routes) { const w = WAY[r.id]; let was = -1
  for (const id of r.stations) { const q = AT[id]; assert(q, id + ' is not on the map'); let best = 1e9, at = 0, run = 0
    for (let i = 0; i + 3 < w.length; i += 2) { const [x, y, X, Y] = w.slice(i, i + 4), l = Math.hypot(X - x, Y - y); for (const [a, b] of [[q[0], q[1]], [q[3] ?? q[0], q[4] ?? q[1]]]) { const t = Math.max(0, Math.min(1, ((a - x) * (X - x) + (b - y) * (Y - y)) / l / l)), d = Math.hypot(x + (X - x) * t - a, y + (Y - y) * t - b); if (d < best) { best = d; at = run + t * l } } run += l }
    assert(best < 12, `${id} is ${best | 0} off ${r.id}`); assert(at > was, `${id} out of order on ${r.id}`); was = at } }
console.log('ok start map')
// The offline copy lists every file, in its newest version
const o = await import('./tools/offline.js'); assert(o.old === o.fresh, 'run: npm run offline'); console.log('ok offline copy')
