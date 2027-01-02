// Sky with clouds, leafy trees, palms, and a helper that joins many small meshes into a few.
import { THREE, LITE, hash } from './world.js'
// Every picture is painted by the main processor (willReadFrequently): painting this many strokes on a weak graphics chip crashed it, and the screen went blank.
export const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); const k = LITE ? Math.min(1, 1024 / Math.max(w, h), Math.sqrt(4e5 / (w * h))) : 1, g = c.getContext('2d', { willReadFrequently: true }); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); g.scale(c.width / w, c.height / h); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = LITE ? 1 : 8; return t }

// Join everything under `root` that shares a material, so it draws in a few calls.
export function collapse(root) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map(), out = new THREE.Group(), same = {}, one = m => m.isMeshLambertMaterial && !m.map && !m.vertexColors ? same[[m.color.getHexString(), m.opacity, m.side, m.emissive.getHexString()]] ??= m : m      // plain colours are shared
  root.traverse(o => { if (!o.isMesh) return; const m = one(o.material), l = by.get(m) || by.set(m, []).get(m); const mx = inv.clone().multiply(o.matrixWorld), g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(mx); l.push([g, mx.determinant() < 0]); o.geometry.dispose() })
  for (const [m, l] of by) {
    const n = l.reduce((a, [g]) => a + g.attributes.position.count, 0), big = new THREE.BufferGeometry(); let at = 0
    const A = { position: new Float32Array(n * 3), normal: new Float32Array(n * 3), uv: new Float32Array(n * 2) }
    for (const [g, flip] of l) { const c = g.attributes.position.count; for (const k in A) { const s = k === 'uv' ? 2 : 3, a = g.attributes[k]?.array; if (!a) continue; if (!flip) A[k].set(a, at * s); else for (let i = 0; i < c; i++) { const j = i - i % 3 + [0, 2, 1][i % 3]; for (let e = 0; e < s; e++) A[k][(at + i) * s + e] = a[j * s + e] } } at += c; g.dispose() }
    for (const k in A) big.setAttribute(k, new THREE.BufferAttribute(A[k], k === 'uv' ? 2 : 3)); const q = new THREE.Mesh(big, m); q.castShadow = q.receiveShadow = true; out.add(q)
  }
  return out
}

export function dome(scene) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: 0 }, night: { value: 0 }, sun: { value: new THREE.Vector3(.56, .76, -.32) } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position.z = gl_Position.w; }',      // at the very back, and drawn after the solid things, so hidden sky costs nothing
    fragmentShader: `varying vec3 d; uniform float t, night; uniform vec3 sun;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < ${LITE ? 3 : 5}; i++) { s += a * n(p); p = mat2(1.6,1.2,-1.2,1.6) * p; a *= .5; } return s; }
      void main(){ vec3 v = normalize(d); float y = max(v.y, 0.);
        vec3 c = mix(vec3(.47,.68,.86), vec3(.05,.19,.52), pow(y, .5)); float s = max(dot(v, normalize(sun)), 0.); c += vec3(1.,.85,.6) * (pow(s, 900.) * 6. + pow(s, 12.) * .12);
        vec2 p = v.xz / (y + .22) * 1.5 + t * .004; float f = fbm(p + 3.7), k = smoothstep(.43, .6, f), sh = fbm(p + normalize(sun).xz * .22 + 3.7);
        vec3 cl = mix(vec3(1.), vec3(.68,.74,.82), smoothstep(-.02, .22, sh - f + .28 * k - .08)); c = mix(c, cl, k * smoothstep(.0, .12, v.y) * .94);
        ${LITE ? '' : 'c += vec3(.6) * smoothstep(.55, .9, fbm(p * vec2(.5, 2.6) + 11.)) * .35 * smoothstep(.1, .4, v.y);'}
        c = mix(c, vec3(.006,.012,.05) + vec3(.02,.03,.06) * k, night);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), mat); m.frustumCulled = false; m.renderOrder = 10; scene.add(m); return m
}

// Leaf cards are lit as if they were one round canopy, which hides that they are flat.
export const soft = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')) }; return m }
const leaves = () => canvasTex(256, 256, (g, w) => { for (let i = 0; i < 230; i++) { const a = hash(i) * 6.28, r = Math.sqrt(hash(i + .3)) * 104, x = w / 2 + Math.cos(a) * r, y = w / 2 + Math.sin(a) * r; g.save(); g.translate(x, y); g.rotate(hash(i + .7) * 6.28); g.fillStyle = `hsl(${82 + hash(i * 3) * 28},${28 + hash(i * 5) * 16}%,${17 + i / 230 * 24 + hash(i * 7) * 12}%)`; g.beginPath(); g.ellipse(0, 0, 15, 6.5, 0, 0, 7); g.fill(); g.restore() } })
function canopy(cards = 30, R = 1, lift = 4.1, big = 1) {
  const p = [], n = [], uv = [], o = new THREE.Object3D(), v = new THREE.Vector3()
  for (let i = 0; i < cards; i++) {
    const y = 1 - 2 * (i + .5) / cards, a = i * 2.4, r = Math.sqrt(1 - y * y), k = .55 + hash(i) * .4; o.position.set(Math.cos(a) * r * 1.75 * k, y * 1.45 * k, Math.sin(a) * r * 1.75 * k).multiplyScalar(R)
    o.lookAt(v.copy(o.position).multiplyScalar(2).add(new THREE.Vector3(hash(i + 2) - .5, hash(i + 4) - .5, hash(i + 6) - .5).multiplyScalar(3 * R))); o.rotateZ(hash(i + 8) * 6.28); o.updateMatrix(); const s = (1.05 + hash(i + 9) * .35) * big
    for (const [x, q] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { v.set(x * s, q * s, 0).applyMatrix4(o.matrix); p.push(v.x, v.y + lift, v.z); uv.push((x + 1) / 2, (q + 1) / 2); v.y += .5 * R; v.normalize(); n.push(v.x, v.y, v.z) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g
}
// list: [x, z, size?]; grouped in 120 m cells so far ones are skipped.
export function trees(list, height) {
  const out = new THREE.Group(), cells = new Map(); for (const p of list) { const k = Math.floor(p[0] / 120) + ',' + Math.floor(p[1] / 120); cells.has(k) || cells.set(k, []); cells.get(k).push(p) }
  const leaf = LITE ? canopy(13, 1, 4.1, 1.5) : canopy(), stem = new THREE.CylinderGeometry(.11, .24, 3.8, 7).translate(0, 1.8, 0), lm = soft(new THREE.MeshLambertMaterial({ map: leaves(), alphaTest: .42, side: THREE.DoubleSide })), sm = new THREE.MeshLambertMaterial({ color: '#6d5947' }), o = new THREE.Object3D(), c = new THREE.Color()
  for (const l of cells.values()) {
    const a = new THREE.InstancedMesh(leaf, lm, l.length), b = new THREE.InstancedMesh(stem, sm, l.length)
    l.forEach(([x, z, size], i) => { const s = size || .85 + hash(x) * .85; o.position.set(x, height(x, z) - .1, z); o.scale.set(s, s * (.92 + hash(z) * .35), s); o.rotation.y = x * 7; o.updateMatrix(); a.setMatrixAt(i, o.matrix); b.setMatrixAt(i, o.matrix); a.setColorAt(i, c.setHSL(.17 + hash(x + z) * .09, .24, .5 + hash(z * 2) * .2)) })
    a.castShadow = b.castShadow = a.receiveShadow = true; out.add(a, b)
  }
  return out
}
// Huge old shade trees with a wide, low crown.
export function shadeTrees(list, height) {
  const out = new THREE.Group(), lm = soft(new THREE.MeshLambertMaterial({ map: leaves(), alphaTest: .42, side: THREE.DoubleSide, color: '#8f9c86' })), crown = new THREE.InstancedMesh(LITE ? canopy(120, 3.5, 6.6, 1.8) : canopy(330, 3.5, 6.6, 1.15), lm, list.length), g = new THREE.Group(), bark = new THREE.MeshLambertMaterial({ color: '#5a4c40' }), o = new THREE.Object3D()
  list.forEach(([x, z], i) => { o.position.set(x, height(x, z), z); o.rotation.y = x * 3; o.scale.set(1, .9 + hash(x) * .2, 1); o.updateMatrix(); crown.setMatrixAt(i, o.matrix); for (let k = 0; k < 6; k++) { const a = k * 1.05 + x, c = new THREE.CatmullRomCurve3([[0, .4, 0], [Math.cos(a) * .25, 2.2, Math.sin(a) * .25], [Math.cos(a) * 1.5, 4.2, Math.sin(a) * 1.5], [Math.cos(a) * 3, 6, Math.sin(a) * 3]].map(p => new THREE.Vector3(p[0] + x, p[1] + height(x, z), p[2] + z))); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 8, .2, 6), bark); g.add(m) } const t = new THREE.Mesh(new THREE.CylinderGeometry(.42, .62, 2.6, 10), bark); t.position.set(x, height(x, z) + 1.5, z); g.add(t) })
  crown.castShadow = crown.receiveShadow = true; out.add(crown, collapse(g)); return out
}
// A clipped hedge, w long, h high, d thick.
export function hedge(w, h, d, mat) { const b = new THREE.BoxGeometry(w, h, d, Math.ceil(w / 1.5), 2, Math.ceil(d / 1.5)), p = b.attributes.position, uv = b.attributes.uv, n = b.attributes.normal; for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.abs(n.getX(i)) > .5 ? p.getZ(i) : p.getX(i)) / 2, (Math.abs(n.getY(i)) > .5 ? p.getZ(i) : p.getY(i)) / 2); for (let i = 0; i < p.count; i++) { const e = p.getX(i) * 3 + p.getZ(i) * 5 + p.getY(i) * 7; p.setXYZ(i, p.getX(i) + (hash(e) - .5) * .25, p.getY(i) + (p.getY(i) > 0 ? hash(e + 2) * .2 : 0), p.getZ(i) + (hash(e + 4) - .5) * .25) } b.computeVertexNormals(); return new THREE.Mesh(b, mat) }
export const hedgeMat = () => { const m = new THREE.MeshStandardMaterial({ roughness: .95, map: hedgeTex() }); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; return m }
export const frond = () => canvasTex(256, 64, (g, w, h) => { g.lineCap = 'round'; for (let i = 0; i < 46; i++) for (const s of [-1, 1]) { const x = i / 46 * w, l = h * .47 * Math.sin(Math.min(1, .25 + i / 46 * 1.1) * Math.PI * .92 + .12); g.strokeStyle = `hsl(${80 + hash(i) * 20},32%,${22 + hash(i + s) * 18}%)`; g.lineWidth = 3.6; g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 13, h / 2 + s * l); g.stroke() } g.strokeStyle = '#8f9a55'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 6, h / 2); g.stroke() })
// date: short, thick and bushy; otherwise tall and slim.
export function palms(list, height, date = false) {
  const p = [], uv = [], n = [], H = date ? 5.4 : 8
  for (let f = 0; f < (date ? 44 : 17); f++) { const a = f * 2.4, up = date ? 1.25 - f * .05 : .95 - f * .085, L = (date ? 3 : 2.5) + hash(f) * .5, w = date ? .5 : .62, C = Math.cos(a), S = Math.sin(a), at = k => { const r = k * L * (1 - .22 * k * k); return [r, H + k * up * 1.7 - k * k * 1.75] }
    for (let i = 0; i < 6; i++) { const k0 = i / 6, k1 = (i + 1) / 6, [r0, y0] = at(k0), [r1, y1] = at(k1), q = (r, y, e, k) => { p.push(C * r - S * e * w, y - Math.abs(e) * .16, S * r + C * e * w); uv.push(k, (e + 1) / 2); n.push(C * .35, .9, S * .35) }
      for (const [e0, e1] of [[-1, 0], [0, 1]]) { q(r0, y0, e0, k0); q(r1, y1, e0, k1); q(r1, y1, e1, k1); q(r0, y0, e0, k0); q(r1, y1, e1, k1); q(r0, y0, e1, k0) } } }
  const leaf = new THREE.BufferGeometry(); leaf.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); leaf.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); leaf.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  const map = frond()
  const bark = canvasTex(32, 256, (g, w, h) => { g.fillStyle = '#9a9184'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 9) { g.fillStyle = `rgba(70,60,48,${.25 + hash(y) * .3})`; g.fillRect(0, y, w, 2.5) } })
  const stem = new THREE.CylinderGeometry(date ? .27 : .13, date ? .34 : .24, H - .6, 9).translate(0, (H - .6) / 2, 0), crown = new THREE.CylinderGeometry(date ? .2 : .1, date ? .38 : .16, 1, 8).translate(0, H - .3, 0), o = new THREE.Object3D(), out = new THREE.Group()
  for (const [g, m] of [[leaf, soft(new THREE.MeshLambertMaterial({ map, alphaTest: .35, side: THREE.DoubleSide }))], [stem, new THREE.MeshLambertMaterial({ map: bark })], [crown, new THREE.MeshLambertMaterial({ color: '#7e9a55' })]]) { const i = new THREE.InstancedMesh(g, m, list.length); list.forEach(([x, z, s = 1], k) => { o.position.set(x, height(x, z) - .1, z); o.rotation.y = x * 3 + z; o.scale.set(s, s * (.94 + hash(x + z) * .14), s); o.updateMatrix(); i.setMatrixAt(k, o.matrix) }); i.castShadow = i.receiveShadow = true; out.add(i) }
  return out
}
const hedgeTex = () => canvasTex(256, 256, (g, w) => { g.fillStyle = '#2f4a25'; g.fillRect(0, 0, w, w); for (let i = 0; i < 1500; i++) { g.fillStyle = `hsl(${92 + hash(i) * 22},36%,${17 + hash(i + 1) * 24}%)`; g.beginPath(); g.ellipse(hash(i + 2) * w, hash(i + 3) * w, 7, 3.4, hash(i + 4) * 6.28, 0, 7); g.fill() } })
