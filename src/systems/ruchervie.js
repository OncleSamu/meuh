// La vie du rucher (1.291) : les imprévus d'un règne, les filles offertes aux fermes voisines et les pots des reines.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt } from '../core/format.js';
import { toast, sfx, buzz, burst } from '../core/bus.js';
import { HONEYS } from '../data/honey.js';
import { IMPREVUS, REINES, REINE_GIVEN, REINE_POT, REINE_RARE, REINE_TRAITS } from '../data/reines.js';
import { NEIGHBOR_LVL, RIVALS, VILLAGERS } from '../data/village.js';
import { earn } from './player.js';
import { rollRare, barnBlocked } from './barn.js';
import { addQuality } from './farm.js';
import { hiveCap, neighbors } from './farmlife.js';
import { addHoney, hiveHoney } from './honey.js';
import { apiaryCap, apiaryJudge, apiaryOf } from './apiary.js';
import { fillPots, reineOf, reinesOpen } from './reinefx.js';
import { addFriendship, heartsOf } from './village.js';
import { presentVillagers } from './home.js';
import { addNeighborPts, ensureNeighbors } from './stall.js';
import { commonAt, ensureReines, landKinds, newReine, newReineName, reineArt, voeuCoins } from './reines.js';

const pick = l => l[Math.floor(Math.random() * l.length)];
const give = (id, n) => (state.inventory[id] = (state.inventory[id] || 0) + n);
const evCoins = () => Math.round(voeuCoins() / 20) * 10;

// ---------------- les imprévus ----------------
export const imprevuOf = land => (reineOf(land) && reineOf(land).ev) || null;
const fill = (t, q) => t.replace('{reine}', q.name).replace('{ami}', VILLAGERS[q.ev.vid].name).replace('{pieces}', fmt(evCoins()));
// ce qu'on lit : { id, title, text, does: [{ label, gain, why }] } ; why : ce qui manque pour cette réponse
export function imprevuView(land) {
    const q = reineOf(land);
    if (!q || !q.ev) return null;
    const D = IMPREVUS[q.ev.id];
    return {
        id: q.ev.id,
        title: D.title,
        text: fill(D.text, q),
        does: D.does.map((d, k) => ({
            label: d.label,
            gain: fill(d.gain, q),
            why: q.ev.id === 'apiculteur' && !k && q.days >= REINES.days ? 'Son règne est déjà accompli' : d.honey && !((state.inventory.honey || 0) >= d.honey) ? `Il faut ${d.honey} miels` : d.nuc && ensureReines().nucs.length >= REINES.nucs ? 'Vos ruchettes sont prises' : '',
        })),
    };
}
const FX = {
    'essaim-0': () => give('honey', 10),
    'essaim-1': (q, land, at) => addFriendship(q.ev.vid, 6, at),
    'ours-0': (q, land, at) => {
        give('honey', -3);
        rollRare(1, at);
        rollRare(1, at);
    },
    'ours-1': () => give('wax', 5),
    'apiculteur-0': q => {
        q.days++;
        if (q.days === REINES.days) toast(`${q.name} a fini son règne : ses filles peuvent naître`, reineArt(q));
    },
    'apiculteur-1': (q, land, at) => earn(evCoins(), at),
    'floraison-0': (q, land) => {
        if (land !== 'farm') {
            const r = apiaryOf(land),
                cap = apiaryCap(land),
                before = r.honey;
            r.honey = Math.max(before, cap);
            fillPots(r, before, r.honey, () => apiaryJudge(land).kinds, cap, 0, 0);
            return;
        }
        state.grid.forEach((p, i) => {
            if (p.deco !== 'hive' || !p.isUnlocked) return;
            const before = p.honey || 0;
            p.honey = Math.max(before, hiveCap());
            fillPots(p, before, p.honey, () => hiveHoney(i, neighbors(i)).kinds, hiveCap(), 0, 0);
        });
    },
    'floraison-1': () => give('wax', 6),
    'asile-0': (q, land) => {
        const a = pick(commonAt(land)),
            b = Math.random() < 0.5 ? pick(REINE_RARE) : pick(commonAt(land).filter(t => t !== a));
        ensureReines().nucs.push(newReine([a, b], { name: newReineName() }));
    },
    'asile-1': () => give('royalJelly', 2),
    'ecole-0': (q, land, at) => {
        const here = presentVillagers(),
            l = here.filter(v => heartsOf(v) < 5),
            pool = l.length >= 3 ? l : here;
        for (let k = 0; k < 3; k++) addFriendship(pool.splice(Math.floor(Math.random() * pool.length), 1)[0], 3, k ? null : at);
    },
    'ecole-1': (q, land, at) => earn(evCoins(), at),
};
export function answerImprevu(land, k, at) {
    const q = reineOf(land),
        v = imprevuView(land);
    if (!v || !v.does[k] || v.does[k].why) return false;
    FX[`${v.id}-${k}`](q, land, at);
    const id = v.id;
    delete q.ev;
    sfx('buy');
    buzz(15);
    if (at) burst(at, 'sparkle', 12);
    toast(`${v.does[k].label} : ${v.does[k].gain}`, ['ui', 'rv_' + id]);
    return true;
}

// ---------------- une fille offerte à une ferme voisine ----------------
export const givenOpen = () => reinesOpen() && state.level >= NEIGHBOR_LVL;
export const givenTo = k => ensureReines().given[k] || null;
export function giveReine(id, k, at) {
    const R = ensureReines(),
        q = R.nucs.find(x => x.id === +id);
    if (!q || !RIVALS[k] || !givenOpen()) return false;
    R.nucs = R.nucs.filter(x => x !== q);
    const kinds = landKinds('farm');
    // sa fleur ne change plus : celle qui pousse autour de sa nouvelle ruche
    R.given[k] = { id: q.id, name: q.name, tr: q.tr, gen: q.gen, kind: kinds.length ? pick(kinds) : null, at: now() };
    ensureNeighbors();
    sfx('buy');
    buzz(15);
    if (at) burst(at, 'sparkle', 12);
    toast(`${q.name} s’installe chez ${RIVALS[k].owner}`, reineArt(q));
    addNeighborPts(k, REINE_GIVEN.pts);
    return true;
}
export const friendPotsOf = k => {
    const g = state.reines && state.reines.given && state.reines.given[k];
    return g && reinesOpen() ? Math.max(0, Math.min(REINE_GIVEN.max, Math.floor((now() - g.at) / REINE_GIVEN.every))) : 0;
};
export const friendPots = () => RIVALS.reduce((a, r, k) => a + friendPotsOf(k), 0);
// l'heure du prochain pot, ou 0 quand l'étagère du voisin est pleine
export const friendNext = k => {
    const g = givenTo(k),
        n = friendPotsOf(k);
    return g && n < REINE_GIVEN.max ? g.at + (n + 1) * REINE_GIVEN.every : 0;
};
export const friendRank = g => (g.tr.some(t => REINE_TRAITS[t] && REINE_TRAITS[t].r) ? 2 : 1);
export function harvestFriends() {
    if (!friendPots() || barnBlocked()) return 0;
    let all = 0;
    RIVALS.forEach((r, k) => {
        const g = givenTo(k),
            n = friendPotsOf(k);
        if (!n) return;
        // au plus haut, le compte repart d'ici ; sinon le pot commencé continue
        g.at = n >= REINE_GIVEN.max ? now() : g.at + n * REINE_GIVEN.every;
        give('honey', n);
        const rank = friendRank(g);
        addQuality('honey', rank, n);
        if (g.kind) addHoney(g.kind, n, rank);
        state.stats.honey = (state.stats.honey || 0) + n;
        all += n;
    });
    return all;
}

// ---------------- les pots des reines ----------------
export const reinePots = () => ensureReines().pots;
const potOf = id => reinePots().find(p => p.id === +id);
// ceux à qui l'offrir : d'abord ceux dont l'amitié peut encore monter
export const potFriends = () => presentVillagers().sort((a, b) => (heartsOf(a) >= 5) - (heartsOf(b) >= 5));
// une longue lignée, des vœux exaucés et un miel rare le font valoir plus
export const potPrice = p => Math.round((voeuCoins() * (1 + 0.5 * p.w + 0.1 * Math.min(10, p.gen - 1)) * (p.best && HONEYS[p.best] ? HONEYS[p.best].mult : 1)) / 10) * 10;
export const potPts = p => REINE_POT.pts + REINE_POT.wish * p.w;
const takePot = p => (state.reines.pots = state.reines.pots.filter(x => x !== p));
export function sellPot(id, at) {
    const p = potOf(id),
        price = p && potPrice(p);
    if (!p) return false;
    takePot(p);
    earn(price, at);
    sfx('buy');
    buzz(12);
    toast(`Le pot de ${p.name} est vendu : +${fmt(price)} pièces`, ['ui', 'reinePot_' + (p.best || 'all')]);
    return true;
}
export function giftPot(id, vid, at) {
    const p = potOf(id);
    if (!p || !state.villagers[vid]) return false;
    takePot(p);
    addFriendship(vid, potPts(p), at);
    sfx('buy');
    buzz(15);
    if (at) burst(at, 'sparkle', 14);
    toast(`${VILLAGERS[vid].name} garde le pot de ${p.name} pour les grands jours`, ['villager', vid]);
    return true;
}
