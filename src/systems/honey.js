// 1.67 : les miels de fleurs. Les abeilles butinent ce qui est en fleur ; si une fleur domine, le miel prend son nom.
// Ruche posée dans le champ : ses 8 voisines. Ruches du pré (ruche d'élevage) : tout le champ, la serre et,
// au printemps, les arbres du verger.
import { state } from '../core/state.js';
import { toast } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { HONEYS, HONEY_RULE, HONEY_OF } from '../data/honey.js';
import { speedMult } from './player.js';
import { season } from './world.js';
import { harvestVariety } from './genetics.js';
import { addQuality } from './farm.js';
import { reineHas, reineRule } from './reinefx.js';
import { reineHarvest } from './reines.js';
import { REINE_FX } from '../data/reines.js';
import { tip } from './tips.js';

export { HONEYS };
// une parcelle en fleur : la moitié de sa pousse au moins (ou prête)
const inBloom = p => !!(p && p.isUnlocked && p.itemId && ITEMS[p.itemId] && (p.isReady || p.growProgress >= ITEMS[p.itemId].time / speedMult() / 2));
// compte les fleurs : { total, by: { plante: n } }
function tally(plots, trees = []) {
    const by = {};
    let total = 0;
    for (const p of plots) {
        if (!p || !p.isUnlocked) continue;
        if (p.deco === 'flowers') {
            total += 3; // un parterre : des fleurs de toutes sortes
            continue;
        }
        if (!inBloom(p)) continue;
        total++;
        by[p.itemId] = (by[p.itemId] || 0) + 1;
    }
    for (const id of trees) {
        total++;
        by[id] = (by[id] || 0) + 1;
    }
    return { total, by };
}
// le miel que donne ce mélange : { kind (ou null : toutes fleurs), share, flower, n, need }
// 1.69 : land : la contrée du rucher (null : la ferme) ; un miel ne vient que de sa contrée
// La reine du rucher peut assouplir la règle (Fidèle, Curieuse) ou laisser deux fleurs donner leur nom (Deux fleurs) : kinds les liste.
export function judge({ total, by }, land = null) {
    const rule = reineRule(land || 'farm', HONEY_RULE);
    const l = Object.entries(by)
        .filter(([id, c]) => c > 0 && HONEY_OF[id] && (HONEYS[HONEY_OF[id]].land || null) === land)
        .sort((a, b) => b[1] - a[1]);
    const [best, n] = l[0] || [null, 0];
    const share = total ? n / total : 0;
    const pair = rule.two ? l.slice(0, 2).filter(([, c]) => c >= rule.min && c / total >= rule.two) : [];
    const ok = best && ((share >= rule.share && n >= rule.min) || pair.length === 2);
    const kinds = pair.length === 2 ? pair.map(([id]) => HONEY_OF[id]) : ok ? [HONEY_OF[best]] : [];
    // ce qu'il manque pour y arriver : des parcelles de cette fleur (assez pour le compte, et pour la part)
    const need = best ? Math.max(0, rule.min - n, Math.ceil((rule.share * total - n) / (1 - rule.share) - 1e-9)) : rule.min;
    return { kind: ok ? HONEY_OF[best] : null, kinds, flower: best, share, n, need: ok ? 0 : need };
}
const springTrees = () =>
    season().id === 'printemps' && state.orchard && Array.isArray(state.orchard.slots)
        ? state.orchard.slots.filter(s => s && s.tree && s.tree.id && HONEY_OF[s.tree.id]).map(s => s.tree.id)
        : [];
// une ruche posée dans le champ (case i)
export function hiveHoney(i, nb) {
    return judge(tally(nb.map(j => state.grid[j])));
}
// les ruches du pré
export function pastureHoney() {
    const gh = (state.greenhouse && state.greenhouse.built && state.greenhouse.plots) || [];
    return judge(tally([...state.grid, ...gh], springTrees()));
}

// le produit « miel de fleur » dans le registre des variétés et des races (genetics.rv)
export function honeyProd(kind) {
    const G = state.genetics;
    if (!G || !HONEYS[kind]) return null;
    G.rv = G.rv || {};
    const id = 'H' + kind;
    if (!G.rv[id]) G.rv[id] = { id, kind: 'honey', honey: kind, base: 'honey' };
    return id;
}
// n pots viennent d'entrer dans le stock de miel : la part d'un miel de fleur garde son nom
// rank : le rang de tous (0 à 4), ou le compte de chaque rang [, argent, or, platine, diamant]
export function addHoney(kind, n, rank = 0) {
    if (!kind || !(n > 0)) return;
    const id = honeyProd(kind);
    if (!id) return;
    harvestVariety(id, n, rank);
    const s = (state.stats.honeyKinds = state.stats.honeyKinds || {});
    if (!s[kind]) {
        tip('honeyKinds');
        toast(`Premier ${HONEYS[kind].name.toLowerCase()} : les ${flowerName(HONEYS[kind].flower)} dominent autour des ruches`, ['item', 'honey_' + kind]);
    }
    s[kind] = (s[kind] || 0) + n;
}
// Des pots sortent d'une ruche : { miel: pots } ('all' : toutes fleurs), leur rang, et full s'ils viennent d'une ruche pleine.
// Tout le miel de la ferme passe par ici : le stock, les rangs, les noms, puis le règne de la reine.
export function takePots(land, pots, { rank = 0, full = 0 } = {}, at) {
    const ranks = [0, 0, 0, 0, 0];
    let n = 0;
    for (const [kind, c] of Object.entries(pots)) {
        const r = [0, 0, 0, 0, 0];
        for (let k = 0; k < c; k++) r[Math.min(3, rank + (reineHas(land, 'doree') && Math.random() < REINE_FX.doree ? 1 : 0))]++;
        state.inventory.honey = (state.inventory.honey || 0) + c;
        for (let q = 1; q < 5; q++) if (r[q]) addQuality('honey', q, r[q]);
        if (kind !== 'all') addHoney(kind, c, r);
        r.forEach((x, q) => (ranks[q] += x));
        n += c;
    }
    reineHarvest(land, { pots, ranks, n, full }, at);
    return { n, ranks };
}
// « Miel de lavande ×5, mûri jusqu'à l'or »
export const potsSay = (names, n, rank) => (names || `Miel ×${n}`) + (rank ? `, mûri jusqu’à l’${rank > 1 ? 'or' : 'argent'}` : '');
export const potsText = pots =>
    Object.entries(pots)
        .filter(([k]) => k !== 'all')
        .map(([k, n]) => `${HONEYS[k].name} ×${n}`)
        .join(', ');
// la fleur, en mots : « lavande », « pommiers » (un arbre)
export const flowerName = id => (ITEMS[id].type === 'tree' ? ITEMS[id].seedName.toLowerCase() + 's' : ITEMS[id].name.toLowerCase());
export const honeyName = kind => (HONEYS[kind] ? HONEYS[kind].name : 'Miel toutes fleurs');
// une phrase pour la ruche : « Miel de lavande (70 % de lavande) » ou ce qu'il manque
export function honeyForecast(j) {
    if (j.kinds.length > 1) return `${honeyName(j.kinds[0])} et ${honeyName(j.kinds[1]).toLowerCase()}`;
    if (j.kind) return `${honeyName(j.kind)} (${Math.round(j.share * 100)} % de ${flowerName(HONEYS[j.kind].flower)})`;
    if (j.flower && HONEY_OF[j.flower])
        return `Toutes fleurs : encore ${j.need} ${flowerName(j.flower)} en fleur pour un ${honeyName(HONEY_OF[j.flower]).toLowerCase()}`;
    return 'Toutes fleurs : aucune fleur à miel ne domine';
}

// les miels de fleurs déjà récoltés
export const honeyLog = () => Object.keys(state.stats.honeyKinds || {}).filter(k => HONEYS[k]);
