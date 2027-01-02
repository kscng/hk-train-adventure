// The jungle river's lie of the land: level water, banks, and the boat's route. No drawing here, so test.js can check it.
import { Path, clamp } from './world.js'
export const WATER = 9, X0 = -72, X1 = 186, Z0 = -57, Z1 = 93      // the box of finer ground, lined up with the park's 6 m grid
export const CAMP = [62, 61.4]                                      // the gorillas' beach, on the small south island
// where each scene sits, in metres along the route (the treehouse is a place on the map)
export const SCENES = { fall: 41, mother: 61, joker: 54, tree: [126.2, -4], crocs: 84, grass: 280, hippo: 348, rhino: 388, drums: 414, geyser: 431, canyon: 458, bye: 506 }
const SLOW = [[30, 66, 1.9], [78, 90, 2.2], [277, 318, 2.1], [343, 366, 2], [379, 393, 1.7], [405, 419, 1.7], [428, 474, 2], [498, 511, 2]]
const DK = [70, 1], U = [.8944, -.4472], N = [.4472, .8944]         // the dock: U runs along its edge the way boats go, N points to the water
export const dockIn = (X, Z) => { const a = X - DK[0], b = Z - DK[1]; return [a * U[0] + b * U[1], a * N[0] + b * N[1]] }
export const dockOut = (x, z) => [DK[0] + U[0] * x + N[0] * z, DK[1] + U[1] * x + N[1] * z]
export const DOCK_Y = WATER + .9, onDock = (X, Z, m = 0) => { const [x, z] = dockIn(X, Z); return Math.abs(x) < 12 + m && z > -11 - m && z < 1.6 + m }
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c }
export const toLine = (p, x, z, loop) => { let m = 1e18; for (let i = 0; i + (loop ? 0 : 3) < p.length; i += 2) { const a = p[i], b = p[i + 1], c = p[(i + 2) % p.length] - a, d = p[(i + 3) % p.length] - b, k = ((x - a) * c + (z - b) * d) / (c * c + d * d || 1), t = k < 0 ? 0 : k > 1 ? 1 : k, e = a + c * t - x, f = b + d * t - z, q = e * e + f * f; if (q < m) m = q } return Math.sqrt(m) }      // squared until the end: this runs a few million times

export function river(d, old) {       // old(x, z): the height of the ground before
  const at = (k, x, z) => d.areas.find(a => a.k === k && a.p.length > (k === 'water' ? 90 : 20) && inside(a.p, x, z)).p
  const shore = at('water', 75, 5), big = at('wood', 60, 35), small = at('wood', 62, 66), wet = (x, z) => inside(shore, x, z) && !inside(big, x, z) && !inside(small, x, z)
  const edge = (x, z) => (wet(x, z) ? -1 : 1) * Math.min(toLine(shore, x, z, 1), toLine(big, x, z, 1), toLine(small, x, z, 1))      // metres from the water's edge, minus in the water
  const nx = X1 - X0 + 1, nz = Z1 - Z0 + 1, h = new Float32Array(nx * nz), e = new Float32Array(nx * nz)
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = X0 + i, z = Z0 + j, s = edge(x, z), k = j * nx + i, bank = WATER + .75 * (1 - Math.exp(-s / 1.1)), rim = Math.min(i, j, nx - 1 - i, nz - 1 - j); e[k] = s
    const up = s < 0 ? WATER - .15 - Math.min(1.2, -s * .5) : inside(small, x, z) ? bank : bank + (Math.max(old(x, z), WATER + .7) - bank) * smooth(2, 16, s)
    h[k] = s > 0 && rim < 6 ? old(x, z) + (up - old(x, z)) * rim / 6 : up; if (s > -.5 && onDock(x, z, .8)) h[k] = DOCK_Y - .03
  }
  const look = a => (x, z) => { const u = clamp(x - X0, 0, nx - 1.001), v = clamp(z - Z0, 0, nz - 1.001), i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, k = j * nx + i; return (a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + nx] * (1 - p) + a[k + nx + 1] * p) * q }
  const r = d.paths.find(p => /Jungle River/.test(p.n)).p, line = [66, 6.5, 76, 1.5, ...r.slice(4, -2), 46, 15.8, 57, 11, 66, 6.5]      // the real route, pulled in to the dock
  const path = Path.from(line, () => WATER, 1.5, true), near = (x, z) => { let b = 0, m = 1e9; for (let i = 0; i < path.n; i++) { const q = Math.hypot(path.x[i] - x, path.z[i] - z); if (q < m) { m = q; b = i } } return b * path.step }
  const camp = near(CAMP[0], CAMP[1] - 7), arches = [[152.5, 37], [133, 53.5], [113, 61.8]].map(a => near(...a))
  return { shore, h, nx, nz, path, near, camp, arches, edge: look(e), at: look(h), has: (x, z) => x >= X0 && x <= X1 && z >= Z0 && z <= Z1 }
}
// How fast the boat goes: gently everywhere, slower through the temple, slowest at the gorillas.
export const pace = (r, s) => s > r.camp - 17 && s < r.camp + 13 ? 1.05 : s > r.arches[0] - 12 && s < r.arches[2] + 6 ? 2 : SLOW.find(([a, b]) => s > a && s < b)?.[2] ?? 3.3
