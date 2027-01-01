// The start map, laid out like the MTR system map (positions read off it, drawn by us). Units are that map's pixels.
// Station: [x, y, label side, second marker x, y (for interchanges)]
export const AT = {
  LOW: [711, 255, 'a'], SHS: [799, 255, 'a', 799, 264], LMC: [651, 288, 'b'], FAN: [887, 255, 'b'], TWO: [975, 255, 'b'], TAP: [1063, 255, 'b'], UNI: [1165, 255, 'b'], FOT: [1207, 348, 'l'], SHT: [1207, 420, 'l'], TAW: [1207, 491, 'l', 1216, 491],
  KOT: [1207, 588, 'al', 1207, 597], MKK: [1207, 706, 'l'], HUH: [1160, 888, 'br', 1168, 896], EXC: [1066, 998, 'r'], ADM: [972, 1029, 'b', 972, 1052],
  WKS: [1858, 255, 'b'], MOS: [1766, 255, 'b'], HEO: [1675, 255, 'b'], TSH: [1583, 255, 'b'], SHM: [1492, 255, 'b'], CIO: [1400, 255, 'b'], STW: [1352, 348, 'r'], CKT: [1352, 420, 'r'], HIK: [1321, 523, 'a'], DIH: [1467, 588, 'al', 1467, 597], KAT: [1467, 654, 'r'], SUW: [1430, 729, 'r'], TKW: [1378, 781, 'r'],
  HOM: [1252, 809, 'a', 1252, 817], ETS: [1066, 921, 'b'], AUS: [922, 868, 'r'], NAC: [733, 670, 'r', 741, 670], MEF: [741, 588, 'ar', 741, 597], TWW: [318, 516, 'a'], KSR: [284, 437, 'r'], YUL: [284, 368, 'r'], LOP: [284, 307, 'r'], TIS: [251, 247, 'a'], SIH: [218, 368, 'l'], TUM: [218, 464, 'b'],
  TSW: [318, 588, 'a'], TWH: [416, 588, 'a'], KWH: [500, 588, 'a'], KWF: [585, 588, 'a'], LAK: [663, 588, 'a', 663, 600], LCK: [817, 588, 'b'], CSW: [900, 588, 'a'], SSP: [982, 588, 'a'], PRE: [1032, 644, 'l', 1040, 644], MOK: [1032, 701, 'l', 1040, 701], YMT: [1032, 759, 'l', 1040, 759], JOR: [1032, 822, 'l'], TST: [1032, 886, 'r'],
  WHA: [1330, 844, 'r'], SKM: [1090, 588, 'b'], LOF: [1268, 588, 'a'], WTS: [1338, 588, 'a'], CHH: [1530, 588, 'a'], KOB: [1594, 600, 'r'], NTK: [1604, 654, 'r'], KWT: [1604, 717, 'r'], LAT: [1604, 780, 'r'], YAT: [1652, 833, 'b', 1652, 841], TIK: [1734, 833, 'b', 1734, 841],
  TKO: [1815, 841, 'al'], LHP: [1862, 911, 'l'], HAH: [1862, 733, 'l'], POA: [1862, 654, 'l'],
  AWE: [363, 740, 'a'], AIR: [310, 815, 'l'], TUC: [350, 876, 'b'], SUN: [474, 752, 'b'], DIS: [533, 826, 'b'], TSY: [557, 656, 'br', 566, 660], OLY: [733, 781, 'r'], KOW: [725, 872, 'l', 733, 872], HOK: [878, 1000, 'r', 878, 1008],
  KET: [494, 1037, 'b'], HKU: [590, 1037, 'b'], SYP: [686, 1037, 'b'], SHW: [782, 1037, 'b'], CEN: [878, 1029, 'b', 878, 1037], WAC: [1066, 1037, 'b'], CAB: [1162, 1037, 'b'], TIH: [1258, 1037, 'b'], FOH: [1353, 1037, 'b'], NOP: [1448, 1029, 'b', 1448, 1037], QUB: [1543, 1029, 'b', 1543, 1037], TAK: [1638, 1037, 'b'], SWH: [1733, 1037, 'b'], SKW: [1818, 1105, 'l'], HFC: [1862, 1190, 'l'], CHW: [1862, 1271, 'l'],
  OCP: [1032, 1137, 'r'], WCH: [917, 1189, 'b'], LET: [773, 1248, 'b'], SOH: [646, 1248, 'b']
}
const NUDGE = { TKO: 14, SSP: 30, CSW: -4, LOF: -4, WTS: -8, DIH: 7, YAT: -8, TIK: 10, WAC: 8, TWW: 42, SWH: -16, SKM: 12, TUM: 20, MEF: 4, ETS: 22 }      // names moved sideways to keep clear of each other
// Corner points of each line, in the same order as its stations
export const WAY = {
  AEL: [878, 1008, 725, 1008, 725, 605, 621, 605, 516, 710, 505, 707, 366, 846, 310, 846, 310, 793, 363, 740], TCL: [878, 1000, 733, 1000, 733, 597, 613, 597, 509, 701, 513, 713, 350, 876], DRL: [533, 826, 533, 734, 496, 734, 476, 754],
  EAL: [972, 1046, 1018, 1046, 1207, 857, 1207, 255, 711, 255], 'EAL-LMC': [972, 1046, 1018, 1046, 1207, 857, 1207, 255, 799, 255, 799, 288, 651, 288],
  TML: [1858, 255, 1352, 255, 1352, 459, 1216, 459, 1216, 523, 1467, 523, 1467, 692, 1342, 817, 1231, 817, 1127, 921, 975, 921, 741, 687, 741, 516, 284, 516, 284, 247, 218, 247, 218, 464],
  ISL: [494, 1037, 1750, 1037, 1862, 1149, 1862, 1271], TWL: [878, 1029, 1032, 1029, 1032, 588, 318, 588], KTL: [1330, 844, 1295, 809, 1040, 809, 1040, 588, 1604, 588, 1604, 833, 1734, 833],
  TKL: [1448, 1029, 1604, 1029, 1604, 841, 1862, 841, 1862, 654], 'TKL-TKS': [1734, 841, 1862, 841, 1862, 911], SIL: [972, 1052, 1032, 1052, 1032, 1189, 872, 1189, 813, 1248, 646, 1248]
}
const LAND = [[140, 186, 700, 186, 1246, 186, 1246, 426, 1322, 426, 1322, 186, 1910, 186, 1910, 426, 1780, 426, 1780, 594, 1900, 594, 1900, 936, 1680, 936, 1566, 822, 1566, 694, 1500, 694, 1256, 936, 656, 936, 656, 846, 700, 800, 700, 614, 286, 614, 286, 546, 132, 546, 132, 186], [444, 986, 1780, 986, 1900, 1106, 1900, 1312, 944, 1312, 832, 1200, 444, 1200], [622, 1224, 790, 1224, 880, 1312, 622, 1312],
  [98, 882, 318, 882, 498, 690, 578, 690, 578, 850, 360, 1070, 98, 1070], [256, 714, 436, 714, 300, 872, 256, 872], [540, 638, 584, 638, 584, 682, 540, 682]]
export const trace = (p, r, shut) => {       // straight runs with rounded corners
  const n = p.length / 2, P = i => [p[(i + n) % n * 2], p[(i + n) % n * 2 + 1]], go = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(d, l / 2) / l; return `${(a[0] + (b[0] - a[0]) * k).toFixed(1)},${(a[1] + (b[1] - a[1]) * k).toFixed(1)}` }
  let s = shut ? '' : `M${P(0)}`; for (let i = shut ? 0 : 1; i < (shut ? n : n - 1); i++) s += `${s ? 'L' : 'M'}${go(P(i), P(i - 1), r)}Q${P(i)} ${go(P(i), P(i + 1), r)}`; return s + (shut ? 'Z' : `L${P(n - 1)}`)
}

export function drawMap(svg, mtr, parks, tap) {
  const put = (t, a, p = svg, txt) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; p.append(e); return e }, ink = '#12264a', spots = []
  svg.setAttribute('viewBox', '90 176 1822 1146')
  for (const l of LAND) put('path', { d: trace(l, 22, true), fill: '#fff' })
  for (const [x, y, zh, en] of [[940, 410, '新界', 'New Territories'], [1318, 690, '九龍', 'Kowloon'], [1340, 1190, '港島', 'Hong Kong Island'], [216, 976, '大嶼山', 'Lantau Island']]) { put('text', { x, y, class: 'area', 'font-size': 26 }, svg, zh); put('text', { x, y: y + 21, class: 'area', 'font-size': 17 }, svg, en) }
  for (const r of mtr.routes) put('path', { d: trace(WAY[r.id], 40), fill: 'none', stroke: mtr.lines[r.line].color, 'stroke-width': 8, 'stroke-linecap': 'round' })
  for (const [a, b] of [['TST', 'ETS'], ['HOK', 'CEN']]) put('path', { d: `M${AT[a].slice(0, 2)}L${AT[b].slice(0, 2)}`, stroke: ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' })
  const pin = put('g', { id: 'pin' }); put('circle', { r: 25, fill: '#ffc53d' }, pin)
  for (const id in AT) {
    const [x, y, side, x2 = x, y2 = y] = AT[id], s = mtr.stations[id], big = parks[id], g = put('g', { class: 'st', tabindex: 0, role: 'button', 'aria-label': `${s.en} ${s.zh}` }), line = { x1: x, y1: y, x2, y2, 'stroke-linecap': 'round' }
    put('line', { ...line, stroke: ink, 'stroke-width': big ? 27 : 16 }, g); put('line', { ...line, stroke: big ? '#ffc53d' : '#fff', 'stroke-width': big ? 21 : 11 }, g); if (big) put('path', { d: `M${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 3.8 : 9; return `${x + Math.sin(a) * r},${y - Math.cos(a) * r}` }).join('L')}Z`, fill: ink }, g)
    const gap = big ? 20 : 14, low = Math.max(y, y2), cx = (x + x2) / 2, left = side.endsWith('l') && side !== 'l', right = side.endsWith('r') && side !== 'r', end = side.endsWith('l'), start = side.endsWith('r')
    const tx = (NUDGE[id] || 0) + (side === 'l' ? Math.min(x, x2) - gap : side === 'r' ? Math.max(x, x2) + gap : left ? Math.min(x, x2) - 12 : right ? Math.max(x, x2) + 8 : cx), ty = side[0] === 'a' ? y - gap - 15 : side[0] === 'b' ? low + gap + 15 : (y + y2) / 2 - 2, o = { x: tx, 'text-anchor': end ? 'end' : start ? 'start' : 'middle', fill: ink }
    put('text', { ...o, y: ty, 'font-size': 18 }, g, s.zh); put('text', { ...o, y: ty + 15, 'font-size': 14 }, g, s.en); const half = s.en.length * 3.7; spots.push([id, cx, (y + y2) / 2, tx + (end ? -half : start ? half : 0), ty])
    g.onkeydown = e => { if (e.key === 'Enter') tap(id) }
  }
  svg.onclick = e => {       // small fingers: the closest station or name wins
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); let best, m = 55
    for (const [id, x, y, X, Y] of spots) { const d = Math.min(Math.hypot(p.x - x, p.y - y), Math.hypot((p.x - X) * .6, p.y - Y)); if (d < m) { m = d; best = id } } if (best) tap(best)
  }
}
