// 1.299 : la ferme du pêcheur. Le bateau à remettre à flot, les sorties au large (une carte à découvrir case après case),
// la marée et la pêche à pied, les poissons de légende et la criée. Tout est dans state.peche, et n'existe que dans cette ferme.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { emit, toast, sfx, buzz, burst, changed } from '../core/bus.js';
import { fmt, qtyName } from '../core/format.js';
import { ITEMS } from '../data/items.js';
import { FISH } from '../data/meta.js';
import { PCH, BATEAUX, SORTIE, MERS, EQUIPAGE, CARTE, LEGENDES, LEG_INDICES, COMBAT, GESTES_MER, MAREE, PIED, CRIEE } from '../data/pecheferme.js';
import { earn, addXp } from './player.js';
import { addQuality, ascend, clampQuality } from './farm.js';
import { barnBlocked } from './barn.js';
import { collect } from './book.js';
import { fishLogStep } from './fishing.js';
import { sellPrice } from './market.js';

export const pecheFerme = () => state.ferme === 'pecheur';
const des = lvl => pecheFerme() && state.level >= lvl;
export function pch() {
    const P = (state.peche ||= {});
    P.bateau ||= { age: 0, given: {} };
    P.next ||= 0;
    P.mer ||= 'baie';
    P.leg ||= {};
    P.carte ||= 0;
    P.equipe ||= {};
    P.pied ||= { cycle: -1, sol: [], vu: [] };
    P.criee ||= { day: 0, left: 0, lot: null };
    return P;
}
const today = () => Math.floor((now() / 60000 - new Date(now()).getTimezoneOffset()) / 1440);
const inv = id => state.inventory[id] || 0;
const rnd = n => Math.floor(Math.random() * n);
const pick = l => l[rnd(l.length)];
const donner = (id, n) => (state.inventory[id] = inv(id) + n);
const refuse = (text, icon) => {
    sfx('error');
    toast(text, icon);
    return false;
};

// ---------------- le bateau ----------------
export const pchBateauOpen = () => des(PCH.bateau);
export const pchBateau = () => BATEAUX[pch().bateau.age];
export const pchBateauNext = () => BATEAUX[pch().bateau.age + 1] || null;
export const pchReste = id => Math.max(0, pchBateauNext().need[id] - (pch().bateau.given[id] || 0));
export function pchApporter(id, at) {
    const N = pchBateauNext();
    if (!pchBateauOpen() || !N || !N.need[id]) return false;
    const n = Math.min(pchReste(id), inv(id));
    if (n <= 0) return false;
    state.inventory[id] -= n;
    clampQuality(id);
    const g = pch().bateau.given;
    g[id] = (g[id] || 0) + n;
    sfx('pop');
    burst(at, 'dirt', 6);
    changed('pond');
    return true;
}
export const pchBateauPret = () => {
    const N = pchBateauOpen() && pchBateauNext();
    return !!N && state.level >= N.lvl && Object.keys(N.need).every(id => !pchReste(id));
};
export function pchConstruire(at) {
    if (!pchBateauPret() || pch().sortie) return false;
    const N = pchBateauNext();
    if (state.money < N.coins) return refuse('Pas assez de pièces', ['ui', 'coin']);
    state.money -= N.coins;
    pch().bateau = { age: pch().bateau.age + 1, given: {} };
    addXp(60 + N.lvl * 12, at);
    sfx('level');
    buzz(40);
    burst(at, 'water', 20);
    toast(`${N.name} est à l’eau`, ['ui', 'pchBateau']);
    changed('pond');
    return true;
}

// ---------------- la marée ----------------
export const pchMareeOpen = () => des(PCH.maree);
// phase 0 : pleine mer ; 0,5 : basse mer
export function pchMaree(t = now()) {
    const p = (t % MAREE.cycle) / MAREE.cycle;
    const [id, name, end] = p < 1 / 6 ? ['haute', 'Marée haute', 1 / 6] : p < 1 / 3 ? ['descend', 'La mer descend', 1 / 3] : p < 2 / 3 ? ['basse', 'Marée basse', 2 / 3] : p < 5 / 6 ? ['monte', 'La mer monte', 5 / 6] : ['haute', 'Marée haute', 7 / 6];
    return { id, name, h: (1 + Math.cos(p * 2 * Math.PI)) / 2, until: t + (end - p) * MAREE.cycle, cycle: Math.floor(t / MAREE.cycle) };
}
export const pchBasseDans = (t = now()) => {
    const p = (t % MAREE.cycle) / MAREE.cycle;
    return t + ((p < 1 / 3 ? 1 / 3 : 4 / 3) - p) * MAREE.cycle;
};
export function pchPied() {
    const M = pchMaree();
    if (!pchMareeOpen() || M.id !== 'basse') return null;
    const P = pch().pied;
    if (P.cycle !== M.cycle) {
        const sol = Array(PIED.cases).fill('');
        const libres = sol.map((_, i) => i).sort(() => Math.random() - 0.5);
        const butin = ['shrimp', 'shrimp', 'shrimp', 'crayfish', Math.random() < 0.3 ? 'lobster' : 'shrimp', 'coins'];
        libres.slice(0, PIED.trous).forEach((i, k) => (sol[i] = '*' + butin[k]));
        libres.slice(PIED.trous).forEach(i => Math.random() < 0.3 && (sol[i] = 'crayfish'));
        Object.assign(P, { cycle: M.cycle, sol, vu: [] });
    }
    return P;
}
export const pchPiedPret = () => {
    const P = pchPied();
    return !!P && P.vu.length < PIED.coups;
};
export function pchCreuser(i, at) {
    const P = pchPied();
    if (!P || P.vu.length >= PIED.coups || P.vu.includes(i) || !(i >= 0 && i < PIED.cases) || barnBlocked()) return false;
    P.vu.push(i);
    const id = P.sol[i].replace('*', '');
    sfx(id ? 'harvest' : 'plant');
    burst(at, id ? 'water' : 'dirt', 8);
    if (id === 'coins') {
        const n = 40 + state.level * 12;
        earn(n, at);
        toast(`Une vieille bourse dans le sable : ${fmt(n)} pièces`, ['ui', 'coin']);
    } else if (id) {
        const n = id === 'lobster' ? 1 : 2 + rnd(3);
        prises({ [id]: n }, 0.2, at);
        toast(`${qtyName(n, ITEMS[id].name).toLowerCase()}`, ['item', id]);
    }
    changed('pond');
    return true;
}
// des poissons qui rejoignent la grange, le carnet et les records
function prises(got, beau, at) {
    let tot = 0;
    for (const [id, n] of Object.entries(got)) {
        donner(id, n);
        for (let k = 0; k < n; k++) {
            const r = Math.random();
            addQuality(id, ascend(id, r < beau * 0.3 ? 2 : r < beau ? 1 : 0), 1);
            collect('f_' + id);
        }
        fishLogStep(id, at);
        tot += n;
    }
    state.stats.fish = (state.stats.fish || 0) + tot;
    return tot;
}

// ---------------- les sorties au large ----------------
const N = SORTIE.cols * SORTIE.rows;
export const PCH_DEPART = N - SORTIE.cols + 2;
export const pchVoisins = i => {
    const x = i % SORTIE.cols,
        y = Math.floor(i / SORTIE.cols),
        l = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && x + dx >= 0 && x + dx < SORTIE.cols && y + dy >= 0 && y + dy < SORTIE.rows) l.push((y + dy) * SORTIE.cols + x + dx);
    return l;
};
export const pchSortieOpen = () => des(PCH.sortie) && pch().bateau.age > 0;
export const pchMerOpen = m => state.level >= m.lvl && pch().bateau.age >= m.bat;
export const pchMer = () => MERS.find(m => m.id === pch().mer && pchMerOpen(m)) || MERS[0];
export function pchChoisirMer(id) {
    const m = MERS.find(x => x.id === id);
    if (!m || !pchMerOpen(m) || pch().sortie) return false;
    pch().mer = id;
    return true;
}
export const pchAutonomie = () => pchBateau().pas + (pch().equipe.mousse ? 3 : 0) + (pchMareeOpen() && pchMaree().id === 'haute' ? SORTIE.hautePas : 0);
export const pchSortiePrete = () => pchSortieOpen() && !pch().sortie && now() >= pch().next;
export function pchPartir(at) {
    if (!pchSortiePrete()) return false;
    if (barnBlocked()) return false;
    const P = pch(),
        M = pchMer();
    const t = Array(N).fill('.');
    const pres = pchVoisins(PCH_DEPART);
    const libres = t.map((_, i) => i).filter(i => i !== PCH_DEPART).sort(() => Math.random() - 0.5);
    const poser = (sorte, n, ok = () => true) => {
        for (let k = 0; k < libres.length && n > 0; ) {
            if (ok(libres[k])) {
                t[libres.splice(k, 1)[0]] = sorte;
                n--;
            } else k++;
        }
    };
    // la légende et le trésor attendent loin du port ; aucun écueil juste devant
    const loin = i => i < SORTIE.cols * 3;
    if (pchLegendePrete(M.id)) poser('L', 1, loin);
    if (P.carte >= CARTE.parts) poser('T', 1, loin);
    poser('r', SORTIE.recifs, i => !pres.includes(i));
    poser('b', SORTIE.bancs);
    poser('c', SORTIE.courants);
    poser('e', SORTIE.epaves);
    poser('p', SORTIE.phares);
    poser('o', SORTIE.bouteilles);
    const pas = pchAutonomie();
    P.sortie = { mer: M.id, t, vu: [PCH_DEPART], pos: PCH_DEPART, left: pas, max: pas, got: {}, coins: 0, sait: [], mot: 'Cap au large. Chaque case dit combien de bancs la touchent.' };
    P.next = now() + SORTIE.every;
    savoir();
    sfx('water');
    burst(at, 'water', 12);
    changed('pond');
    return true;
}
// la vigie montre les écueils voisins
function savoir() {
    const S = pch().sortie;
    if (pch().equipe.vigie) for (const i of pchVoisins(S.pos)) if (S.t[i] === 'r' && !S.sait.includes(i)) S.sait.push(i);
}
export const pchBancsAutour = i => pchVoisins(i).filter(k => 'bB'.includes(pch().sortie.t[k])).length;
export const pchCale = () => Object.values(pch().sortie.got).reduce((a, n) => a + n, 0);
const tirage = table => {
    let r = Math.random() * table.reduce((a, x) => a + x[1], 0);
    return (table.find(x => (r -= x[1]) < 0) || table[0])[0];
};
export function pchAller(i, at) {
    const P = pch(),
        S = P.sortie;
    if (!S || P.combat || S.left <= 0 || !pchVoisins(S.pos).includes(i)) return false;
    const M = MERS.find(m => m.id === S.mer),
        k = MERS.indexOf(M);
    S.left--;
    S.pos = i;
    const neuf = !S.vu.includes(i);
    if (neuf) S.vu.push(i);
    const c = neuf ? S.t[i] : '.';
    let son = 'pop';
    S.mot = neuf ? (pchBancsAutour(i) ? 'Des mouettes tournent : un banc est tout près.' : 'Rien par ici.') : 'Vous repassez dans votre sillage.';
    if (c === 'b') {
        const place = pchBateau().cale - pchCale();
        const n = Math.min(place, 2 + k + rnd(3) + (P.equipe.treuil ? 1 : 0));
        const id = tirage(M.fish);
        if (n > 0) S.got[id] = (S.got[id] || 0) + n;
        S.t[i] = 'B'; // pêché : il compte encore pour les cases voisines
        S.mot = n > 0 ? `Un banc : ${qtyName(n, ITEMS[id].name).toLowerCase()} à bord.` : 'Un banc, mais la cale est pleine.';
        son = 'harvest';
    } else if (c === 'r') {
        S.left -= SORTIE.recifPas;
        S.mot = 'Un écueil ! Le détour coûte deux milles.';
        son = 'error';
    } else if (c === 'c') {
        S.left += SORTIE.courantPas + 1;
        S.mot = 'Un bon courant : deux milles de gagnés.';
        son = 'water';
    } else if (c === 'e') {
        const n = Math.round(M.pay * (0.7 + Math.random() * 0.8));
        S.coins += n;
        S.mot = `Une épave : ${fmt(n)} pièces dans la soute.`;
        if (des(PCH.carte) && P.carte < CARTE.parts && Math.random() < CARTE.chance) {
            P.carte++;
            S.mot = P.carte === CARTE.parts ? 'Le dernier morceau de la carte ! Le trésor sera sur votre prochaine sortie.' : `Un morceau de carte (${P.carte} sur ${CARTE.parts}), et ${fmt(n)} pièces.`;
        }
        son = 'coin';
    } else if (c === 'p') {
        const l = S.t.map((x, j) => j).filter(j => !S.vu.includes(j) && 'br'.includes(S.t[j]));
        for (const j of l.sort(() => Math.random() - 0.5).slice(0, 5)) if (!S.sait.includes(j)) S.sait.push(j);
        S.mot = 'Le gardien du phare vous montre cinq endroits sur la carte.';
        son = 'level';
    } else if (c === 'o') {
        S.mot = bouteille(M);
        son = 'pop';
    } else if (c === 'T') {
        P.carte = 0;
        const n = CARTE.coins(state.level);
        S.coins += n;
        for (const [id, q] of Object.entries(CARTE.gems)) donner(id, q);
        S.mot = `Le trésor ! ${fmt(n)} pièces, deux rubis et deux émeraudes.`;
        son = 'level';
        buzz(40);
    } else if (c === 'L') {
        const l = pchLegendePrete(S.mer);
        if (l) {
            P.combat = { id: l.id, ok: 0, bad: 0 };
            signe();
            S.mot = `${l.name} est là !`;
            son = 'level';
            buzz(40);
        }
    }
    S.left = Math.max(0, S.left);
    savoir();
    sfx(son);
    burst(at, 'water', 6);
    changed('pond');
    return true;
}
export function pchRentrer(at) {
    const P = pch(),
        S = P.sortie;
    if (!S || P.combat) return false;
    const k = MERS.findIndex(m => m.id === S.mer);
    const n = prises(S.got, 0.15 + k * 0.08, at);
    if (S.coins) earn(S.coins, at);
    addXp((20 + n * 6) * (1 + k * 0.6), at);
    P.sortie = null;
    P.sorties = (P.sorties || 0) + 1;
    sfx('harvest');
    burst(at, 'water', 14);
    toast(`Retour au port : ${n} poisson${n > 1 ? 's' : ''}${S.coins ? ` et ${fmt(S.coins)} pièces` : ''}`, ['ui', 'pchBateau']);
    changed('pond');
    return true;
}
export const pchEquipageOpen = () => des(PCH.equipage) && pch().bateau.age > 0;
export function pchEmbaucher(id) {
    const E = EQUIPAGE[id];
    if (!E || !pchEquipageOpen() || state.level < E.lvl || pch().equipe[id]) return false;
    if (state.money < E.coins) return refuse('Pas assez de pièces', ['ui', 'coin']);
    state.money -= E.coins;
    pch().equipe[id] = 1;
    sfx('buy');
    changed('pond');
    return true;
}

// ---------------- les légendes ----------------
export const pchLegOpen = () => des(PCH.legendes);
const fiche = id => (pch().leg[id] ||= { ind: 0, kg: 0 });
export const pchVues = () => (pecheFerme() ? LEGENDES.filter(l => (pch().leg[l.id] || {}).kg).length : 0);
// la Grande Dame ne vient saluer qu'un bateau fini, quand toutes les autres sont au mur
const cherchable = l =>
    pchLegOpen() && state.level >= l.lvl && !fiche(l.id).kg && (l.id !== 'baleine' || (pchVues() === LEGENDES.length - 1 && pch().bateau.age === BATEAUX.length - 1));
export const pchLegendePrete = mer => LEGENDES.find(l => l.mer === mer && cherchable(l) && fiche(l.id).ind >= LEG_INDICES) || null;
function bouteille(M) {
    const l = LEGENDES.find(x => x.mer === M.id && cherchable(x) && fiche(x.id).ind < LEG_INDICES);
    if (l) {
        const f = fiche(l.id);
        f.ind++;
        return `Une bouteille : ${l.clues[f.ind - 1]}${f.ind === LEG_INDICES ? ' Vous savez où chercher : à la prochaine sortie.' : ''}`;
    }
    const n = Math.round(M.pay * 0.5);
    pch().sortie.coins += n;
    return `Une bouteille, avec ${fmt(n)} pièces et un mot : « Pour qui la trouvera. »`;
}
function signe() {
    const C = pch().combat;
    C.g = pick(Object.keys(GESTES_MER).filter(g => g !== C.g || Math.random() < 0.4));
    C.cue = pick(GESTES_MER[C.g].cues);
}
export const pchCombat = () => (pecheFerme() && pch().combat) || null;
export function pchGeste(g, at) {
    const P = pch(),
        C = P.combat;
    if (!C || !GESTES_MER[g]) return false;
    const l = LEGENDES.find(x => x.id === C.id),
        bon = g === C.g;
    C.rate = bon ? null : C.g; // le geste qu'il fallait
    if (bon) C.ok++;
    else C.bad++;
    sfx(bon ? 'water' : 'error');
    if (!bon) emit('shake', at);
    if (C.bad > COMBAT.max) {
        P.combat = null;
        P.sortie.mot = `${l.name} s’est échappé. Il reviendra à la prochaine sortie.`;
        changed('pond');
        return true;
    }
    if (C.ok >= COMBAT.need) {
        P.combat = null;
        const f = fiche(l.id);
        f.kg = Math.max(1, Math.round(l.kg * (0.9 + Math.random() * 0.25) * 10) / 10);
        f.day = state.day;
        earn(l.coins, at);
        addXp(200 + state.level * 15, at);
        sfx('level');
        buzz(60);
        burst(at, 'water', 24);
        P.sortie.mot = l.id === 'baleine' ? 'Elle a soufflé trois fois, puis elle est repartie. Personne n’a parlé jusqu’au port.' : `${l.name} pose pour la photo, puis vous le rendez à la mer.`;
        toast(l.id === 'baleine' ? 'La Grande Dame vous a salué' : `${l.name} rejoint le mur des légendes`, ['ui', 'pchLegende']);
        changed('pond');
        return true;
    }
    signe();
    changed('pond');
    return true;
}
const poisson = id => !!((FISH[id] && !FISH[id].junk) || (ITEMS[id] && ITEMS[id].sea));
// chaque légende au mur : vos poissons se vendent 1 % plus cher
export const pchPrix = id => (state.peche && pecheFerme() && poisson(id) ? 1 + pchVues() / 100 : 1);

// ---------------- la criée ----------------
export const pchCrieeOpen = () => des(PCH.criee);
export function pchCriee() {
    const C = pch().criee;
    if (C.day !== today()) Object.assign(C, { day: today(), left: C.lot ? CRIEE.lots - 1 : CRIEE.lots });
    return C;
}
export const pchLots = () => {
    const q = CRIEE.qty(state.level);
    return [...new Set([...Object.keys(FISH), ...Object.keys(ITEMS).filter(id => ITEMS[id].sea)])].filter(id => poisson(id) && ITEMS[id] && inv(id) >= q).sort((a, b) => sellPrice(b) - sellPrice(a));
};
export const pchCrieePrete = () => pchCrieeOpen() && (!!pchCriee().lot || (pchCriee().left > 0 && pchLots().length > 0));
export function pchPresenter(id, at) {
    const C = pchCriee(),
        q = CRIEE.qty(state.level);
    if (!pchCrieeOpen() || C.lot || C.left <= 0 || !pchLots().includes(id)) return false;
    const unit = sellPrice(id);
    state.inventory[id] -= q;
    clampQuality(id);
    C.left--;
    C.lot = { id, q, unit, mult: CRIEE.start, qui: CRIEE.buyers.map(() => 'la'), tour: 0 };
    sfx('pop');
    burst(at, 'water', 6);
    changed('pond');
    return true;
}
export const pchLotPrix = (L = pchCriee().lot) => Math.round((L.unit * L.q * L.mult) / 5) * 5;
function adjuger(at) {
    const C = pchCriee(),
        L = C.lot,
        p = pchLotPrix();
    C.lot = null;
    C.best = Math.max(C.best || 0, p);
    earn(p, at);
    addXp(20 + state.level * 2, at);
    sfx('coin');
    burst(at, 'sparkle', 10);
    changed('pond');
    return [p, L];
}
export function pchVendreLot(at) {
    if (!pchCriee().lot) return false;
    const [p, L] = adjuger(at);
    toast(`Adjugé : ${qtyName(L.q, ITEMS[L.id].name).toLowerCase()} pour ${fmt(p)} pièces`, ['item', L.id]);
    return p;
}
// attendre : le prix monte tant qu'il reste du monde ; qui hésite peut partir
export function pchAttendre(at) {
    const L = pchCriee().lot;
    if (!L) return false;
    L.tour++;
    L.qui = L.qui.map(q => (q === 'hesite' ? (Math.random() < 0.65 ? 'parti' : 'la') : q === 'la' && Math.random() < 0.25 + L.tour * 0.06 ? 'hesite' : q));
    const reste = L.qui.filter(q => q !== 'parti').length;
    if (!reste) {
        L.mult = CRIEE.floor;
        const [p] = adjuger(at);
        toast(`Plus personne : le lot part au prix de fin, ${fmt(p)} pièces`, ['item', L.id]);
        return true;
    }
    L.mult = Math.min(CRIEE.max, L.mult * (1 + 0.05 * reste));
    sfx('tap');
    changed('pond');
    return true;
}
export const pchAuLarge = () => pecheFerme() && !!pch().sortie;
export const pchPret = () =>
    !pecheFerme() ? 0 : (pchSortiePrete() ? 1 : 0) + (pchBateauPret() ? 1 : 0) + (pch().sortie ? 1 : 0);
