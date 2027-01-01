// Finds the trip with the fewest changes between two stations. No browser needed, so it can be tested in node.
export const WALKS = [['HOK', 'CEN'], ['TST', 'ETS']]
export function plan(mtr, from, to) {
  const best = { [from]: 0 }, prev = {}, todo = new Set([from])
  while (todo.size) {
    const a = [...todo].sort((x, y) => best[x] - best[y])[0]; todo.delete(a); if (a === to) break
    const go = (b, cost, leg) => { if (best[a] + cost < (best[b] ?? Infinity)) { best[b] = best[a] + cost; prev[b] = { from: a, to: b, ...leg }; todo.add(b) } }
    for (const r of mtr.routes) { const i = r.stations.indexOf(a); if (i >= 0) r.stations.forEach((b, j) => j !== i && go(b, 30 + Math.abs(j - i), { route: r.id })) }
    for (const w of WALKS) if (w.includes(a)) go(w[0] === a ? w[1] : w[0], 12, { walk: true })
  }
  const legs = []; for (let k = to; k !== from; k = prev[k].from) { if (!prev[k]) return null; legs.unshift(prev[k]) } return legs
}
