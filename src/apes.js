// Gorillas and monkeys: one jointed body, two sets of proportions. Front is -z. Our own designs.
import { THREE, lambert, hash } from './world.js'
import { canvasTex, collapse } from './nature.js'
const O = new THREE.SphereGeometry(1, 15, 11), V = THREE
let fur      // streaky fur, tinted by each animal's colour
export const hair = c => { fur ||= canvasTex(256, 256, (g, w) => { g.fillStyle = '#b9b9b9'; g.fillRect(0, 0, w, w); for (let i = 0; i < 5200; i++) { const x = hash(i) * w, y = hash(i + .3) * w, v = 120 + hash(i + .6) * 135 | 0; g.strokeStyle = `rgba(${v},${v},${v},.55)`; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hash(i + .8) - .5) * 5, y + 9 + hash(i + .9) * 9); g.stroke() } }); return new V.MeshStandardMaterial({ color: c, map: fur, bumpMap: fur, bumpScale: 2.2, roughness: .82, envMapIntensity: .7 }) }
export const ell = (g, m, x, y, z, a, b, c, rx = 0, rz = 0) => { const q = new V.Mesh(O, m); q.position.set(x, y, z); q.scale.set(a, b, c); q.rotation.set(rx, 0, rz); g.add(q); return q }
const limb = (g, m, r0, r1, l) => { const q = new V.Mesh(new V.CylinderGeometry(r0, r1, l, 12).translate(0, -l / 2, 0), m); g.add(q); ell(g, m, 0, 0, 0, r0 * 1.06, r0 * 1.06, r0 * 1.06); ell(g, m, 0, -l, 0, r1 * 1.08, r1 * 1.08, r1 * 1.08) }
const joint = (p, x, y, z) => { const j = new V.Group(); j.position.set(x, y, z); p.add(j); return j }
// Join each joint's own pieces, leaving the joints free to turn.
export function bake(j) { const own = j.children.filter(c => c.isMesh), sub = j.children.filter(c => !c.isMesh); sub.forEach(s => { if (!s.keep) bake(s) }); if (own.length) { const t = new V.Group(); t.add(...own); j.add(...collapse(t).children) } return j }

const COL = {}
const colours = (k, f, s) => COL[k] ||= { fur: hair(f), skin: new V.MeshStandardMaterial({ color: s, roughness: .55, envMapIntensity: .6 }), eye: lambert('#3a1f10'), white: lambert('#e9dccb'), dark: lambert('#120d0c'), pink: lambert('#8a4a44') }
// kind: gorilla, brown (a gorilla with brown fur), monkey or golden (the golden snub-nosed monkey in panda.js). sit: legs out in front.
export function ape(kind = 'gorilla', { sit, size = 1, dress } = {}) {
  const mk = kind === 'monkey' || kind === 'golden', M = kind === 'golden' ? colours('s', '#ffc255', '#6b4a30') : mk ? colours('m', '#a9713c', '#d9a884') : kind === 'brown' ? colours('b', '#8f5834', '#5b4338') : colours('g', '#6a6666', '#3d3836')
  const w = mk ? .58 : 1, L = mk ? .5 : 1, g = new V.Group(), hips = joint(g, 0, sit ? .24 : mk ? .6 : .56, 0), body = joint(hips, 0, 0, 0)
  if (mk) { ell(body, M.fur, 0, .3, 0, .2, .36, .17); ell(body, M.skin, 0, .28, -.06, .15, .27, .14); ell(body, M.fur, 0, .54, 0, .2, .14, .15) }
  else { ell(body, M.fur, 0, .3, 0, .41, .42, .36); ell(body, M.fur, 0, .2, -.1, .36, .33, .33); ell(body, M.fur, 0, .66, -.02, .46, .32, .34); ell(body, M.skin, 0, .7, -.17, .29, .15, .185); ell(body, M.fur, 0, .92, .02, .3, .18, .22) }
  ell(hips, M.fur, 0, 0, .03, .36 * w, .26 * w, .3 * w)
  const head = joint(body, 0, mk ? .84 : 1.1, mk ? -.03 : -.12), h = (m, x, y, z, a, b, c, rx, rz) => ell(head, m, x, y, z, a, b, c, rx, rz)
  if (mk) {
    h(M.fur, 0, .04, .02, .185, .19, .18); for (const x of [-1, 1]) { h(M.fur, x * .19, .03, .02, .05, .075, .03); h(M.skin, x * .195, .03, 0, .035, .055, .02); h(M.skin, x * .06, .07, -.125, .075, .075, .055); h(M.white, x * .062, .065, -.168, .03, .034, .018); h(M.eye, x * .062, .063, -.18, .02, .024, .012); h(M.white, x * .056, .073, -.19, .006, .007, .004); h(M.dark, x * .02, -.022, -.222, .009, .007, .006) }
    h(M.skin, 0, -.05, -.135, .115, .085, .085); h(M.pink, 0, -.075, -.214, .055, .007, .01); h(M.fur, 0, .17, -.06, .05, .05, .04)
  } else {
    h(M.fur, 0, .05, .02, .205, .22, .22); h(M.fur, 0, .2, .07, .11, .15, .18); h(M.fur, 0, -.12, .02, .2, .14, .17); h(M.skin, 0, .0, -.12, .155, .14, .1); h(M.skin, 0, .085, -.185, .165, .042, .06); h(M.skin, 0, -.09, -.2, .135, .1, .105); h(M.skin, 0, -.025, -.27, .062, .04, .045)
    for (const x of [-1, 1]) { h(M.skin, x * .205, .03, 0, .025, .055, .045); h(M.white, x * .068, .028, -.208, .029, .025, .018); h(M.eye, x * .068, .028, -.221, .019, .02, .012); h(M.white, x * .062, .037, -.232, .006, .006, .004); h(M.dark, x * .028, -.028, -.308, .016, .013, .01) }
    h(M.dark, 0, -.115, -.3, .085, .007, .012); h(M.pink, 0, -.13, -.297, .06, .008, .01)
  }
  const arms = [], legs = []
  for (const s of [-1, 1]) {
    const up = joint(body, s * (mk ? .19 : .44), mk ? .56 : .8, 0), r = mk ? .058 : .155, l = mk ? .34 : .5; if (!mk) ell(up, M.fur, 0, 0, 0, .2, .2, .19); limb(up, M.fur, r, r * .8, l)
    const fore = joint(up, 0, -l, 0); limb(fore, M.fur, r * .84, r * .62, l * .92); const hand = joint(fore, 0, -l * .98, 0), k = mk ? .5 : 1; ell(hand, M.skin, 0, -.05 * k, 0, .085 * k, .09 * k, .05 * k); for (let i = 0; i < 4; i++) ell(hand, M.skin, (i - 1.5) * .042 * k, -.15 * k, -.012, .021 * k, .065 * k, .024 * k); ell(hand, M.skin, -s * .085 * k, -.06 * k, -.02, .022 * k, .05 * k, .022 * k, 0, -s * .6)
    arms.push({ up, fore, hand, s })
    const th = joint(hips, s * (mk ? .1 : .2), 0, 0), tl = mk ? .3 : .28, tr = mk ? .075 : .17; limb(th, M.fur, tr, tr * .8, tl); const sh = joint(th, 0, -tl, 0); limb(sh, M.fur, tr * .8, tr * .55, tl * .9); ell(sh, M.skin, 0, -tl * .98, -.07 * L, .06 * (L + .3), .035 * (L + .5), .14 * L + .03); if (sit) { th.rotation.set(1.35, 0, s * .32); sh.rotation.x = mk ? -1.5 : -.9 } legs.push({ th, sh })
  }
  if (mk) { const c = new V.CatmullRomCurve3([[0, 0, .1], [0, -.05, .32], [.05, .1, .55], [.1, .42, .6], [.08, .6, .46], [.06, .55, .36]].map(p => new V.Vector3(...p))), t = new V.Mesh(new V.TubeGeometry(c, 20, .028, 7), M.fur); hips.add(t) }
  dress?.({ head, body, hips, arms, ell }); bake(g); g.scale.setScalar(size); g.traverse(o => { if (o.isMesh) o.castShadow = true })
  const a = { g, kind, body, head, arms, legs, hips, mood: 0, act: -1, y: 0, seed: hash(size * 31 + (dress ? 3 : 1)) * 9 }; g.ape = a
  const to = (j, k, x, y = 0, z = 0) => { j.rotation.x += (x - j.rotation.x) * k; j.rotation.y += (y - j.rotation.y) * k; j.rotation.z += (z - j.rotation.z) * k }
  a.arm = (i, k, fwd, out, bend, twist = 0) => { const q = a.arms[i]; to(q.up, k, fwd, twist * q.s, out * q.s); to(q.fore, k, bend) }
  a.look = (k, x, y, z = 0) => to(head, k, x, y, z)
  a.poke = () => { if (a.mood > 0) return null; a.act = (a.act + 1) % 3; a.mood = [3, 2.6, 1.5][a.act]; return ['beat', 'wave', 'throw'][a.act] }      // what a tap does: beat the chest (or jump), wave, throw a banana
  a.update = (t, dt) => {
    const k = Math.min(1, dt * 11); if (a.mood > 0) {
      a.mood -= dt; const q = t * 21
      if (a.act === 0) { for (const i of [0, 1]) a.arm(i, Math.min(1, dt * 24), .95 + Math.sin(q + i * Math.PI) * .34, .3, mk ? 1.9 : 1.85, .95); a.look(k, .22, 0, Math.sin(q / 4) * .1); hips.position.y = a.base + Math.abs(Math.sin(q / 4)) * (mk ? .3 : .09) }
      else if (a.act === 1) { a.arm(1, k, .2, 2.55 + Math.sin(t * 9) * .35, .25); a.arm(0, k, .3, .2, .5); a.look(k, .05, 0, .16) }
      else { const u = 1 - a.mood / 1.5; a.arm(1, Math.min(1, dt * 20), u < .4 ? -1 - u : 1.9, .25, u < .4 ? 1.7 : .15); a.look(k, 0, 0) }
      return
    }
    hips.position.y += (a.base - hips.position.y) * k; a.idle?.(a, t + a.seed, k); body.scale.setScalar(1 + Math.sin(t * 1.7 + a.seed) * .012)
  }
  a.base = hips.position.y; return a
}
export function banana(g, x = 0, y = 0, z = 0, r = 0) { const m = new V.Mesh(new V.TorusGeometry(.13, .032, 7, 12, 2.1), BAN ||= new V.MeshStandardMaterial({ color: '#f6cf2f', roughness: .5 })); m.position.set(x, y, z); m.rotation.z = r; g.add(m); return m }
let BAN
