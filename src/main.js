import { AT, drawMap } from './map.js'
import { THREE, LITE, City } from './world.js'
import { Train } from './train.js'
import { Park } from './park.js'
import { plan } from './trip.js'
const $ = s => document.querySelector(s), touch = matchMedia('(pointer:coarse)').matches
if (!$('#lite') && !sessionStorage.getItem('again')) { sessionStorage.setItem('again', 1); await fetch('./', { cache: 'reload' }); location.reload(); await new Promise(() => { }) }      // an older page with this newer code: get the newer page
const PARKS = { DIS: ['disney', 'Disneyland'], OCP: ['ocean', 'Ocean Park'] }
const save = { easy: true, voice: true, stars: 0, at: 'ADM', stamps: {}, ...JSON.parse(localStorage.getItem('hk-train') || '{}') }, keep = () => localStorage.setItem('hk-train', JSON.stringify(save))
const gl = new THREE.WebGLRenderer({ canvas: $('#view'), antialias: true, powerPreference: 'high-performance' }); gl.shadowMap.enabled = !LITE
$('#view').addEventListener('webglcontextlost', () => { const b = $('#load'); b.textContent = 'The pictures stopped. Tap here to start again.'; b.hidden = false; b.onclick = () => location.reload() })
let mode = null, legs = [], dpr = Math.min(devicePixelRatio, LITE ? 1 : touch ? 1.5 : 2)
const fit = () => { gl.setPixelRatio(dpr); gl.setSize(innerWidth, innerHeight, false); if (mode) { mode.cam.aspect = innerWidth / innerHeight; mode.cam.updateProjectionMatrix() } }; addEventListener('resize', fit)

// ---- sound and voice
let ac, hum, humGain
function audio() { if (ac) return ac.resume(); ac = new AudioContext(); const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) d[i] = l = l * .97 + (Math.random() * 2 - 1) * .12; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; hum = ac.createBiquadFilter(); hum.type = 'lowpass'; humGain = ac.createGain(); humGain.gain.value = 0; s.connect(hum).connect(humGain).connect(ac.destination); s.start() }
addEventListener('pointerdown', audio, { capture: true }); addEventListener('keydown', audio, { capture: true })
function note(f, t, len = .25, v = .12, type = 'sine', to = ac?.destination) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .015); g.gain.exponentialRampToValueAtTime(.0008, s + len); o.connect(g).connect(to); o.start(s); o.stop(s + len) }
// Music near "it's a small world": the family's own recording from the music folder if there is one, otherwise a home-made music-box waltz.
const WALTZ = [[65, 1], [69, 1], [74, 1], [72, 2], [69, 1], [67, 1], [70, 1], [74, 1], [72, 3], [77, 1], [76, 1], [72, 1], [74, 2], [70, 1], [69, 1], [67, 1], [72, 1], [65, 3], [70, 1], [74, 1], [77, 1], [76, 2], [72, 1], [69, 1], [72, 1], [76, 1], [74, 3], [70, 1], [69, 1], [67, 1], [72, 2], [64, 1], [67, 1], [65, 1], [64, 1], [65, 3]], BASS = [53, 53, 46, 53, 53, 46, 48, 53, 46, 48, 53, 50, 43, 48, 48, 53], BEAT = .36
let band      // { gain, file, src, next }
async function findSong() { for (const e of ['mp3', 'm4a']) try { const r = await fetch(`music/small-world.${e}`); if (r.ok) return await ac.decodeAudioData(await r.arrayBuffer()) } catch (x) { console.warn('Could not play the song file', x) } return null }
function music(v) {
  if (!ac || (!band && !v)) return; if (!band) { band = { gain: ac.createGain(), next: 0 }; band.gain.gain.value = 0; band.gain.connect(ac.destination); findSong().then(f => band.file = f) }
  band.gain.gain.setTargetAtTime(v, ac.currentTime, .4); if (band.file === undefined) return      // still looking for the file
  if (band.file) { if (v && !band.src) { band.src = ac.createBufferSource(); band.src.buffer = band.file; band.src.loop = true; band.src.connect(band.gain); band.src.start() } else if (!v && band.src) { band.src.stop(ac.currentTime + 2); band.src = null } return }
  if (!v || band.next > ac.currentTime + .5) return; let t = Math.max(.1, band.next - ac.currentTime); const hz = m => 440 * 2 ** ((m - 69) / 12), ting = (m, t, len, vol) => { note(hz(m), t, len, vol, 'sine', band.gain); note(hz(m + 12), t, len * .6, vol * .3, 'triangle', band.gain) }
  BASS.forEach((m, i) => { for (const b of [0, 1, 2]) ting(m + (b ? 7 : 0), t + (i * 3 + b) * BEAT, .5, b ? .07 : .12) }); for (const [m, b] of WALTZ) { ting(m + 12, t, .5 + b * .3, .2); t += b * BEAT } band.next = ac.currentTime + t
}
document.addEventListener('visibilitychange', () => ac?.[document.hidden ? 'suspend' : 'resume']())
// The manor's instruments. The cello is two saw waves with a slow bow attack and vibrato, warmed by the wooden body (two resonances and a low-pass).
function tone(kind, midi, len = .5, v = 1) {
  if (!ac || v < .02) return; const f = 440 * 2 ** ((midi - 69) / 12)
  if (kind === 'pluck') { note(f, 0, .5, .05 * v, 'sawtooth'); note(f * 2, 0, .3, .03 * v, 'square') } else if (kind === 'harp') { note(f, 0, len, .09 * v); note(f * 2, 0, len * .6, .03 * v, 'triangle') }
  else if (kind === 'organ') for (const [k, a] of [[1, .05], [2, .025], [4, .012]]) { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime; o.frequency.value = f * k; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(a * v, s + .12); g.gain.setValueAtTime(a * v, s + Math.max(.13, len - .15)); g.gain.linearRampToValueAtTime(0, s + len); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + len) }
  else if (kind === 'cello') {
    const s = ac.currentTime, e = s + len + .12, out = ac.createGain(), low = ac.createBiquadFilter(), vib = ac.createOscillator(), deep = ac.createGain(); let to = low; low.type = 'lowpass'; low.frequency.setValueAtTime(700, s); low.frequency.linearRampToValueAtTime(2100, s + .18); low.connect(out).connect(ac.destination)
    for (const [hz, db] of [[230, 7], [520, 5]]) { const b = ac.createBiquadFilter(); b.type = 'peaking'; b.frequency.value = hz; b.Q.value = 1.4; b.gain.value = db; b.connect(to); to = b }
    out.gain.setValueAtTime(0, s); out.gain.linearRampToValueAtTime(.085 * v, s + .09); out.gain.setValueAtTime(.085 * v, Math.max(s + .1, s + len - .05)); out.gain.linearRampToValueAtTime(0, e); vib.frequency.value = 5.4; deep.gain.setValueAtTime(0, s); deep.gain.linearRampToValueAtTime(f * .007, s + Math.min(.5, len)); vib.connect(deep); vib.start(s); vib.stop(e)
    for (const d of [-3, 4]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; deep.connect(o.frequency); o.connect(to); o.start(s); o.stop(e) }
  }
}
const G = {
  save, gl, music, tone,
  sound(k) { ({ doors: () => [784, 988, 1175].forEach((f, i) => note(f, i * .14)), close: () => { for (let i = 0; i < 6; i++) note(1050, i * .13, .08, .07, 'square') }, star: () => [660, 880, 1100, 1320].forEach((f, i) => note(f, i * .09, .3)), horn: () => { for (const f of [311, 370, 466]) note(f, 0, 1.1, .09, 'sawtooth') }, chest: () => { for (let i = 0; i < 14; i++) note(i % 2 ? 92 : 78, i * .1, .14, .32) }, ape: () => [150, 190, 140].forEach((f, i) => note(f, i * .2, .24, .12, 'sawtooth')), monkey: () => { for (let i = 0; i < 7; i++) note(620 + (i % 2) * 320 + i * 30, i * .085, .09, .09, 'triangle') }, splash: () => { for (let i = 0; i < 9; i++) note(260 + Math.random() * 900, i * .025, .12, .035, 'triangle') }, elephant: () => [[420, 0], [560, .09], [690, .2], [640, .42], [520, .6]].forEach(([f, t]) => { note(f, t, .34, .09, 'sawtooth'); note(f * 1.5, t, .3, .04, 'square') }), calf: () => [700, 920, 1080, 860].forEach((f, i) => note(f, i * .11, .22, .07, 'sawtooth')), zebra: () => { for (let i = 0; i < 8; i++) note(900 - i * 55 + (i % 2) * 190, i * .075, .09, .07, 'sawtooth') }, giraffe: () => [190, 175].forEach((f, i) => note(f, i * .3, .4, .14, 'triangle')), hippo: () => { for (let i = 0; i < 6; i++) note(95 - i * 4, i * .17, .15, .2, 'sawtooth') }, rhino: () => [130, 105, 150].forEach((f, i) => note(f, i * .16, .22, .15, 'sawtooth')), croc: () => { for (let i = 0; i < 5; i++) note(1500, i * .14, .04, .1, 'square') }, drum: () => { note(88, 0, .22, .22); note(150, .195, .12, .12) }, bird: () => { const f = 1700 + Math.random() * 1300; for (let i = 0; i < 4; i++) note(f + (i % 2) * 420, i * .11, .08, .025) }, hiss: () => { for (let i = 0; i < 26; i++) note(1400 + Math.random() * 3800, i * .035, .12, .02, 'triangle') }, fire: () => { for (let i = 0; i < 18; i++) note(70 + Math.random() * 130, i * .045, .2, .09, 'triangle') }, boom: () => { note(70, 0, .5, .3); note(1900, .1, .2, .02) } })[k]?.() },
  rumble(v, dark) { if (!ac) return; humGain.gain.setTargetAtTime(Math.min(1, v) * (dark ? .5 : .28), ac.currentTime, .15); hum.frequency.setTargetAtTime(150 + v * (dark ? 900 : 550), ac.currentTime, .2) },
  say(en, zh) { if (!save.voice || !window.speechSynthesis) return; speechSynthesis.cancel(); for (const [t, l] of [[en, 'en-GB'], [zh, 'zh-HK']]) if (t) { const u = new SpeechSynthesisUtterance(t); u.lang = l; u.rate = .95; speechSynthesis.speak(u) } },
  toast(t, ms = 2600) { const e = $('#toast'); e.textContent = t; e.classList.toggle('talk', ms > 2600); e.classList.add('on'); clearTimeout(G.tt); G.tt = setTimeout(() => e.classList.remove('on'), ms) },
  star(n) { save.stars += n; keep(); G.sound('star') }, here(id) { save.at = id; keep() },
  stamp(park, id, total) { const l = save.stamps[park] ||= []; if (l.includes(id)) return false; l.push(id); keep(); const n = mode.goal.filter(g => l.includes(g)).length; G.sound('star'); G.toast(n >= total ? 'You collected every stamp!' : `New stamp: ${id} (${n} of ${total})`); return true },
  meter(v, d) { $('#speed b').textContent = Math.round(v); $('#speed div').textContent = d > 1000 ? `${(d / 1000).toFixed(1)} km to go` : d > 0 ? `${Math.round(d / 10) * 10} m to go` : 'At the platform' },
  hud() {
    if (!mode) return; const tr = mode instanceof Train, b = $('#board b'), s = $('#board span'), act = $('#act'); for (const [q, on] of [['#speed', tr && mode.view !== 1], ['#pedals', tr && mode.state === 'drive' && mode.view !== 1], ['#mini', !tr && !mode.on], ['#stick', !tr && !mode.on && touch]]) $(q).hidden = !on
    let label = ''
    if (tr) {
      const nm = k => { const x = mode.name(k); return `${x.en} ${x.zh}` }, drive = mode.state === 'drive'; document.documentElement.style.setProperty('--line', mode.color); b.textContent = drive ? `Next: ${nm(mode.next)}` : nm(mode.i); s.textContent = `${mode.line.en} to ${G.mtr.stations[legs.at(-1).to].en}`
      label = mode.state === 'arrived' ? 'Open the doors' : mode.state === 'doors' ? (mode.i !== mode.end ? 'Close doors and go' : legs.length > 1 ? (legs[1].walk ? `Walk to ${G.mtr.stations[legs[1].to].en}` : `Change to the ${G.mtr.lines[G.route(legs[1]).line].en}`) : PARKS[legs[0].to] ? `Go into ${PARKS[legs[0].to][1]}` : 'We’re here! Back to the map') : ''
      tools([[mode.views[(mode.view + 1) % mode.views.length], () => mode.look()], drive && ['Skip ahead', () => mode.skip()], ['Map', home]])
    } else {
      const got = mode.goal.filter(g => (save.stamps[mode.key] || []).includes(g)).length; document.documentElement.style.setProperty('--line', mode.key === 'disney' ? '#F550A8' : '#1f8fc4'); b.textContent = mode.on ? mode.on.n : mode.key === 'disney' ? 'Disneyland 迪士尼樂園' : 'Ocean Park 海洋公園'; s.textContent = `${got} of ${mode.goal.length} stamps`
      label = mode.on ? 'Get off' : mode.near ? mode.near.label || (mode.near.exit || mode.near.show ? mode.near.verb : mode.near.pets ? 'Say hello to the animals' : `${mode.near.verb} ${mode.near.n}`) : ''; tools(mode.on ? [!mode.on.ride.dark && ['View', () => mode.outside = !mode.outside]] : [['Places', places], ['Map', home]])
    }
    const cab = tr && mode.view === 1; if (cab && (mode.i !== mode.end || mode.state === 'arrived')) label = ''; act.style.left = cab ? '26%' : ''; act.textContent = label; act.hidden = !label
  },
  route: l => G.mtr.routes.find(r => r.id === l.route),
  legDone() { legs.shift(); while (legs[0]?.walk) { G.here(legs[0].to); G.toast(`We walked to ${G.mtr.stations[legs[0].to].en}`); legs.shift() } if (legs.length) return play(() => new Train(G, legs[0])); if (PARKS[save.at]) return enter(PARKS[save.at][0]); home() },
  leavePark() { save.at = mode.key === 'disney' ? 'DIS' : 'OCP'; keep(); home() }
}
function tools(l) { $('#tools').replaceChildren(...l.filter(Boolean).map(([t, f]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { f(); b.blur() }; return b })) }
async function play(make) {
  $('#load').textContent = 'On our way…'; $('#load').hidden = false; $('#home').hidden = true; await new Promise(r => setTimeout(r, 60))
  mode?.dispose(); mode = null; try { mode = await make(); G.mode = mode; gl.toneMapping = mode instanceof Park ? THREE.NeutralToneMapping : THREE.NoToneMapping; fit(); $('#hud').hidden = false; G.hud() } catch (e) { console.error(e); home(); G.toast('Something broke. Try again!') } $('#load').hidden = true; slow = 0
}
const enter = async key => play(async () => new Park(G, key, await (await fetch(`data/${key}.json`)).json()))
function travel(to, from = save.at) { if (to === from) return PARKS[to] ? enter(PARKS[to][0]) : null; legs = plan(G.mtr, from, to); while (legs[0]?.walk) { G.here(legs[0].to); legs.shift() } if (!legs.length) return home(); play(() => new Train(G, legs[0])) }
function home() {
  mode?.dispose(); mode = G.mode = null; speechSynthesis?.cancel(); $('#hud').hidden = $('#places').hidden = true; $('#home').hidden = false; $('#load').hidden = true
  $('#where').textContent = `You are at ${G.mtr.stations[save.at].en}. Tap any station to drive there. Stars: ${save.stars}`; $('#easy').textContent = save.easy ? 'Easy stopping: on' : 'Easy stopping: off'; $('#voice').textContent = save.voice ? 'Voice: on' : 'Voice: off'; $('#lite').textContent = LITE ? 'Graphics: light' : 'Graphics: full'
  $('#pin')?.setAttribute('transform', `translate(${AT[save.at].slice(0, 2)})`); size()
}
let big = null      // map size: null = whatever suits the screen
function size() {        // the whole map, or twice as big and scrolled to where you are
  const box = $('#mapbox'), svg = $('#netmap'), fit = Math.min(box.clientWidth / 1822, box.clientHeight / 1146), on = big ?? fit < .36, k = on ? Math.max(fit * 2, .8) : fit
  svg.style.width = (on ? 1822 * k : box.clientWidth) + 'px'; svg.style.height = (on ? 1146 * k : box.clientHeight) + 'px'; $('#zoom').textContent = on ? 'Whole map' : 'Bigger map'; $('#zoom').onclick = () => { big = !on; size() }
  if (on) { const [x, y] = AT[save.at]; box.scrollTo((x - 90) * k - box.clientWidth / 2, (y - 176) * k - box.clientHeight / 2) }
}
addEventListener('resize', () => mode || size())
function places() {
  const got = save.stamps[mode.key] || [], seen = new Set(); $('#places h2').textContent = 'Where next?'; $('#count').textContent = 'Tap a place to go straight there. Gold means you have the stamp.'
  $('#list').replaceChildren(...mode.spots.filter(s => !seen.has(s.id || s.n) && seen.add(s.id || s.n)).sort((a, b) => !!b.exit - !!a.exit || (b.big || 0) - (a.big || 0)).map(s => { const b = document.createElement('button'); b.textContent = s.id || s.n; const z = document.createElement('small'); z.textContent = [s.zh, s.exit ? '' : s.verb].filter(Boolean).join(' · '); b.append(z); b.className = got.includes(s.id || s.n) ? 'got' : ''; b.onclick = () => { mode.goTo(s); $('#places').hidden = true }; return b })); $('#places').hidden = false
}
$('#shut').onclick = () => $('#places').hidden = true; $('#easy').onclick = () => { save.easy = !save.easy; keep(); home() }; $('#voice').onclick = () => { save.voice = !save.voice; keep(); home() }; $('#lite').onclick = () => { save.lite = !LITE; keep(); location.reload() }; $('#act').onclick = () => { mode?.action(); $('#act').blur() }

// ---- controls
const keys = {}, inp = { lookX: 0, lookY: 0 }, held = {}; let drag = null, stick = [0, 0]
addEventListener('keydown', e => { if (!mode || e.metaKey || e.ctrlKey) return; if (!$('#places').hidden) { if (e.code === 'Escape') $('#places').hidden = true; return } if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (!e.repeat) { if (['KeyE', 'Enter'].includes(e.code) || (e.code === 'Space' && (mode instanceof Park || mode.state !== 'drive'))) { e.preventDefault(); if (!$('#act').hidden) mode.action(); held.wait = true } if (e.code === 'KeyC') mode instanceof Train ? mode.look() : mode.outside = !mode.outside } keys[e.code] = true })
addEventListener('keyup', e => { keys[e.code] = false; held.wait = false }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; held.go = held.brake = held.horn = false })
for (const k of ['go', 'brake']) { const b = $('#' + k); b.onpointerdown = e => { b.setPointerCapture(e.pointerId); held[k] = true; b.classList.add('on') }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { held[k] = false; b.classList.remove('on') } }
const view = $('#view'), finger = {}      // buttons on the driver's desk: which finger is on which
const lift = e => { const b = finger[e.pointerId]; if (b) { delete finger[e.pointerId]; held[b] = false } }
view.onpointerdown = e => { const b = mode instanceof Train && mode.view === 1 && mode.cab.hit(mode.cam, e.clientX, e.clientY, innerWidth, innerHeight); if (b) { view.setPointerCapture(e.pointerId); finger[e.pointerId] = b; held[b] = true; mode.press(b); return } if (drag) return; drag = [e.pointerId, e.clientX, e.clientY, e.clientX, e.clientY]; view.setPointerCapture(e.pointerId) }; view.onpointermove = e => { if (!drag || drag[0] !== e.pointerId) return; inp.lookX += e.clientX - drag[1]; inp.lookY += e.clientY - drag[2]; drag[1] = e.clientX; drag[2] = e.clientY }; view.onpointerup = view.onpointercancel = e => { lift(e); if (drag?.[0] === e.pointerId) { if (e.type === 'pointerup' && mode instanceof Park && Math.hypot(e.clientX - drag[3], e.clientY - drag[4]) < 9) mode.tap(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); drag = null } }
view.onwheel = e => { if (mode instanceof Park) mode.zoom = Math.max(4, Math.min(40, mode.zoom * (1 + Math.sign(e.deltaY) * .1))) }
const pad = $('#stick'), nub = $('#stick i'); pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); pad.onpointermove(e) }; pad.onpointermove = e => { if (!pad.hasPointerCapture(e.pointerId)) return; const r = pad.getBoundingClientRect(); let x = (e.clientX - r.left - 68) / 50, y = (e.clientY - r.top - 68) / 50; const m = Math.max(1, Math.hypot(x, y)); x /= m; y /= m; stick = [x, -y]; nub.style.transform = `translate(${x * 38}px,${y * 38}px)` }; pad.onpointerup = pad.onpointercancel = () => { stick = [0, 0]; nub.style.transform = '' }

function mini() {
  const c = $('#mini').getContext('2d'), m = mode, k = m.mapk, p = m.me.position, r = 130; c.save(); c.clearRect(0, 0, 380, 380); c.beginPath(); c.arc(190, 190, 190, 0, 7); c.clip(); c.fillStyle = '#4db8d8'; c.fillRect(0, 0, 380, 380); c.translate(190, 190); c.rotate(m.yaw); const z = 190 / r
  c.drawImage(m.map, (p.x + m.W / 2 - r * 1.45) * k, (p.z + m.H / 2 - r * 1.45) * k, r * 2.9 * k, r * 2.9 * k, -r * 1.45 * z, -r * 1.45 * z, r * 2.9 * z, r * 2.9 * z)
  for (const s of m.spots) { const x = (s.x - p.x) * z, y = (s.z - p.z) * z; if (Math.hypot(x, y) < 200) { c.beginPath(); c.arc(x, y, s.exit ? 11 : 8, 0, 7); c.fillStyle = s.exit ? '#c8202f' : (save.stamps[m.key] || []).includes(s.id || s.n) ? '#ffc53d' : '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1d2b36'; c.stroke() } }
  c.rotate(-m.face); c.beginPath(); c.moveTo(0, -17); c.lineTo(12, 13); c.lineTo(0, 6); c.lineTo(-12, 13); c.fillStyle = '#e02f3c'; c.fill(); c.restore()
}
let last = performance.now(), slow = 0
function input() { const K = (...a) => a.some(k => keys[k]) ? 1 : 0; inp.go = held.go || (!held.wait && K('KeyW', 'ArrowUp', 'Space')); inp.brake = held.brake || K('KeyS', 'ArrowDown'); inp.horn = held.horn; inp.x = K('KeyD') - K('KeyA') + stick[0]; inp.y = K('KeyW', 'ArrowUp') - K('KeyS', 'ArrowDown') + stick[1]; inp.turn = K('ArrowRight') - K('ArrowLeft'); inp.run = K('ShiftLeft', 'ShiftRight') || (touch && Math.hypot(...stick) > .95); inp.looking = !!drag }
// Adds up the time spent on slow pictures. First draw fewer dots; if that is not enough, switch to light graphics, once, unless the player chose for themselves.
function pace(real) {
  if (real > 1) return; slow = real > .036 ? slow + real : Math.max(0, slow - real * 2); if (slow < 2) return
  const low = LITE ? .6 : .8; if (dpr > low) { dpr = Math.max(low, dpr * .8); slow = 0; fit() } else if (!LITE && save.lite === undefined && real > .045 && slow > 4 && !(mode instanceof Park && mode.on)) { if (mode instanceof Park) { const p = mode.me.position; lighten([mode.key, p.x, p.z, mode.yaw]) } else if (mode.state !== 'drive') lighten(['train', legs]) }
}
function lighten(back) { save.lite = true; keep(); sessionStorage.setItem('back', JSON.stringify(back)); location.reload() }
function frame(now) {
  const real = (now - last) / 1000, dt = Math.min(.05, real); last = now
  if (mode && $('#places').hidden) { input(); mode.update(dt, inp); inp.lookX = inp.lookY = 0; if (mode) { if (mode instanceof Park && !mode.on) mini(); gl.render(mode.scene, mode.cam); pace(real) } }
}
Object.assign(window, { G, travel, enter, step(n = 60, go) { if (go !== undefined) held.go = go; for (let i = 0; i < n && mode; i++) { input(); mode.update(1 / 60, inp) } if (mode) gl.render(mode.scene, mode.cam) } })
try {
  const [c, m] = await Promise.all([new City().load(), fetch('data/mtr.json').then(r => r.json())]); G.city = c; G.mtr = m; if (!m.stations[save.at]) save.at = 'ADM'; drawMap($('#netmap'), m, PARKS, id => travel(id))
  const card = (t, sub, bg, f) => { const b = document.createElement('button'); b.className = 'trip'; b.style.background = bg; b.textContent = t; const s = document.createElement('small'); s.textContent = sub; b.append(s); b.onclick = f; $('#trips').append(b) }
  card('Train to Disneyland', 'From Sunny Bay, one stop', '#b92d79', () => travel('DIS', 'SUN')); card('Train to Ocean Park', 'From Admiralty, one stop', '#1a6f9e', () => travel('OCP', 'ADM')); card('Play in Disneyland', 'Skip the train', '#6b4aa0', () => enter('disney')); card('Play in Ocean Park', 'Skip the train', '#1f7a4d', () => enter('ocean'))
  home(); gl.setAnimationLoop(frame); sessionStorage.removeItem('again')
  const back = JSON.parse(sessionStorage.getItem('back')); sessionStorage.removeItem('back')      // just switched to light graphics: carry on from the same place
  if (back?.length > 3) enter(back[0]).then(() => { if (mode) { const [, x, z, yaw] = back, p = mode.me.position; p.set(x, mode.height(x, z), z); mode.yaw = yaw; G.toast('Lighter graphics are on, so it runs smoother', 4000) } }); else if (back) { legs = back[1]; play(() => new Train(G, legs[0])) }
  // Keep a copy for playing without internet. Not on localhost, where it would hide new changes (add ?offline to try it there).
  if (navigator.serviceWorker && (!/^(localhost|127\.)/.test(location.hostname) || location.search === '?offline')) navigator.serviceWorker.register('sw.js').then(r => { if (r.waiting && r.active) { navigator.serviceWorker.addEventListener('controllerchange', () => mode || location.reload()); r.waiting.postMessage('go') } return navigator.serviceWorker.ready }).then(() => { $('#offline').textContent = 'Saved on this device: you can play without internet.' }).catch(e => console.warn('No offline copy', e))
} catch (e) { console.error(e); $('#load').textContent = 'The map files did not load. Start the game with “npm start”, then reload.' }
