// Simulation autonome : aucune mutation de la ferme en phase expérimentale.
export function createService(menu, length = 12) {
    if (!menu.length || !Number.isInteger(length) || length < 1) throw new Error('Carte vide ou service invalide');
    return { menu, length, time: 0, next: 0, issued: 0, clients: [], jobs: [], plates: [], served: 0, missed: 0, burned: 0, done: false };
}
export function tick(s, seconds = 1) {
    if (s.done) return;
    s.time += seconds;
    s.clients = s.clients.filter(c => {
        if (c.until > s.time) return true;
        s.missed++;
        return false;
    });
    s.jobs = s.jobs.filter(j => {
        if (j.burn > s.time) return true;
        s.burned++;
        return false;
    });
    if (s.issued < s.length && s.clients.length < 3 && s.time >= s.next) {
        const id = s.issued++;
        s.clients.push({ id, dish: s.menu[id % s.menu.length].id, until: s.time + 40 });
        s.next = s.time + 7;
    }
    s.done = s.issued === s.length && !s.clients.length;
}
export function startDish(s, id) {
    const d = s.menu.find(x => x.id === id);
    if (s.done || !d || s.jobs.some(j => j.station === d.station)) return false;
    s.jobs.push({ dish: id, station: d.station, need: { ...d.ing }, ready: null, burn: Infinity });
    return true;
}
export function addIngredient(s, station, id) {
    const j = s.jobs.find(x => x.station === station);
    if (s.done || !j || j.ready !== null || !(j.need[id] > 0)) return false;
    j.need[id]--;
    if (Object.values(j.need).every(n => n === 0)) {
        j.ready = s.time + s.menu.find(d => d.id === j.dish).seconds;
        j.burn = j.ready + 8;
    }
    return true;
}
export function plate(s, station) {
    const j = s.jobs.find(x => x.station === station);
    if (s.done || !j || j.ready === null || s.time < j.ready || s.time >= j.burn || s.plates.length >= 3) return false;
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
    s.done = s.issued === s.length && !s.clients.length;
    return true;
}
