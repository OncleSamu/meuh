// Simulation autonome : aucune mutation de la ferme en phase expérimentale.
export function createService(menu, length = 12, difficulty = 'normal') {
    if (!menu.length || !Number.isInteger(length) || length < 1) throw new Error('Carte vide ou service invalide');
    const rules = difficulty === 'calm' ? { patience: 65, gap: 12, burn: 14 } : difficulty === 'rush' ? { patience: 30, gap: 5, burn: 6 } : { patience: 45, gap: 9, burn: 10 };
    return { menu, length, difficulty, rules, combo: 0, bestCombo: 0, score: 0, discarded: 0, time: 0, next: 0, issued: 0, clients: [], jobs: [], plates: [], served: 0, missed: 0, burned: 0, done: false };
}
export function tick(s, seconds = 1) {
    if (s.done) return;
    s.time += seconds;
    s.clients = s.clients.filter(c => {
        if (c.until > s.time) return true;
        s.missed++;
        s.combo = 0;
        return false;
    });
    s.jobs = s.jobs.filter(j => {
        if (j.burn > s.time) return true;
        s.burned++;
        s.combo = 0;
        return false;
    });
    if (s.issued < s.length && s.clients.length < 3 && s.time >= s.next) {
        const id = s.issued++;
        s.clients.push({ id, dish: s.menu[id % s.menu.length].id, until: s.time + s.rules.patience });
        s.next = s.time + s.rules.gap;
    }
    s.done = s.issued === s.length && !s.clients.length;
}
export function startDish(s, id, preferredSlot = null) {
    const d = s.menu.find(x => x.id === id);
    if (s.done || !d || s.jobs.filter(j => j.station === d.station).length >= 2) return false;
    const free = [0, 1].filter(i => !s.jobs.some(j => j.station === d.station && j.slot === i));
    const slot = preferredSlot === null ? free[0] : preferredSlot;
    if (!free.includes(slot)) return false;
    s.jobs.push({ dish: id, station: d.station, slot, need: { ...d.ing }, ready: null, burn: Infinity });
    return true;
}
export function addIngredient(s, station, id, slot = 0) {
    const j = s.jobs.find(x => x.station === station && x.slot === slot);
    if (s.done || !j || j.ready !== null || !(j.need[id] > 0)) return false;
    j.need[id]--;
    if (Object.values(j.need).every(n => n === 0)) {
        j.ready = s.time + s.menu.find(d => d.id === j.dish).seconds;
        j.burn = j.ready + s.rules.burn;
    }
    return true;
}
export function plate(s, station, slot = 0) {
    const j = s.jobs.find(x => x.station === station && x.slot === slot);
    if (s.done || !j || j.ready === null || s.time < j.ready || s.time >= j.burn || s.plates.length >= 4) return false;
    s.jobs = s.jobs.filter(x => x !== j);
    s.plates.push(j.dish);
    return true;
}
export function serve(s, clientId) {
    const c = s.clients.find(x => x.id === clientId);
    if (s.done || !c || c.until <= s.time) return false;
    const i = s.plates.indexOf(c.dish);
    if (i < 0) return false;
    s.plates.splice(i, 1);
    s.clients = s.clients.filter(x => x !== c);
    s.served++;
    s.combo++;
    s.bestCombo = Math.max(s.bestCombo, s.combo);
    s.score += 100 + Math.round(50 * (c.until - s.time) / s.rules.patience) + Math.min(50, (s.combo - 1) * 5);
    s.done = s.issued === s.length && !s.clients.length;
    return true;
}

export function discard(s, index) {
    if (s.done || !Number.isInteger(index) || index < 0 || index >= s.plates.length) return false;
    s.plates.splice(index, 1);
    s.discarded++;
    s.combo = 0;
    return true;
}
export function cancelJob(s, station, slot) {
    const i = s.jobs.findIndex(j => j.station === station && j.slot === slot);
    if (s.done || i < 0) return false;
    s.jobs.splice(i, 1);
    s.discarded++;
    s.combo = 0;
    return true;
}
export const stars = s => s.served === s.length && !s.burned && !s.discarded ? 3 : s.served >= s.length * 0.75 ? 2 : s.served >= s.length * 0.5 ? 1 : 0;
