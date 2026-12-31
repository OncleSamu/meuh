// 1.298 : la ferme de l'arboriculteur. La forme des arbres, le vieil arbre à soigner jour après jour, la cidrerie
// (assembler, fermenter, vendre, garder) et les plants à livrer. Tout est dans state.arbo, et n'existe que dans cette ferme.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt } from '../core/format.js';
import { emit, toast, sfx, buzz, burst, changed } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { DAYS_PER_SEASON } from '../data/world.js';
import { RIVALS } from '../data/village.js';
import { GRAFTS, RARE_GRAFTS } from '../data/orchard.js';
import {
    ARBO, FORMES, FORME_RESIN, SANS_FORME, GESTES, MAUX, AGES, ARBRE_CADEAU,
    CIDRE_FRUITS, CIDRE, FERMENTS, CUVEES, CUVEE_TIERS, ENVIES, CIDRE_CLIENTS, COUPE, GARDE, PLANTS,
} from '../data/arboferme.js'; // prettier-ignore
import { earn, addXp } from './player.js';
import { clampQuality } from './farm.js';
import { slotsOf, treeStage, treeUnlocked, cuttingPlain } from './orchard.js';

const DAY = 86400000;
export const arboFerme = () => state.ferme === 'arbo';
const des = lvl => arboFerme() && state.level >= lvl;
export function arbo() {
    const A = (state.arbo ||= {});
    A.arbre ||= { age: 0, pts: 0, last: 0, given: {}, gift: 0 };
    A.cidre ||= { draft: [null, null, null, null], ferm: 'demi', barrels: [null], stock: {}, found: {}, tiers: 0, orders: [], next: 0, garde: [], medals: [0, 0, 0] };
    A.plants ||= { list: [], next: 0, done: 0 };
    return A;
}
const today = () => Math.floor((now() / 60000 - new Date(now()).getTimezoneOffset()) / 1440); // le jour du téléphone
const inv = id => state.inventory[id] || 0;
const pick = l => l[Math.floor(Math.random() * l.length)];
const prendre = need => {
    for (const [id, n] of Object.entries(need)) {
        state.inventory[id] -= n;
        clampQuality(id);
    }
};
const manque = (id, at) => {
    toast(`Pas assez de ${ITEMS[id].name.toLowerCase()}`, ['item', id]);
    sfx('error');
    emit('shake', at);
    return false;
};
function greffonRare() {
    let r = Math.random() * RARE_GRAFTS.reduce((a, x) => a + x[1], 0);
    return (RARE_GRAFTS.find(x => (r -= x[1]) < 0) || RARE_GRAFTS[0])[0];
}
const donneGreffon = id => {
    const it = GRAFTS[id].item;
    state.inventory[it] = inv(it) + 1;
    return GRAFTS[id].name.toLowerCase();
};

// ---------------- la forme des arbres ----------------
export const formeOpen = () => des(ARBO.forme);
export const formeOf = t => (arboFerme() && t.fo && FORMES[t.fo]) || null;
export const formeCan = t => formeOpen() && !SANS_FORME.includes(t.id) && ['adult', 'old'].includes(treeStage(t));
export const formeLife = t => (formeOf(t) || {}).life || 1;
export function donnerForme(k, id, at) {
    const t = (slotsOf('farm')[k] || {}).tree;
    if (!t || !FORMES[id] || !formeCan(t) || t.fo === id) return false;
    if (t.fo) {
        // sans sa hauteur, un arbre trop vieux ne tiendrait pas
        const { fo, ...nu } = t;
        if (FORMES[fo].life && treeStage(nu) === 'dead') {
            sfx('error');
            toast('L’arbre est trop vieux pour changer de forme', ['item', t.id]);
            return false;
        }
        if (inv('resin') < FORME_RESIN) return manque('resin', at);
        prendre({ resin: FORME_RESIN });
    }
    t.fo = id;
    sfx('plant');
    buzz(12);
    burst(at, 'leaf', 10);
    toast(`${ITEMS[t.id].seedName} ${FORMES[id].name.toLowerCase()}`, ['ui', 'pruners']);
    changed('orchard');
    return true;
}

// ---------------- le vieil arbre ----------------
export const arbreOpen = () => des(ARBO.arbre);
export const arbreAge = () => (arboFerme() ? arbo().arbre.age : 0);
export const arbreNext = () => AGES[arbreAge() + 1] || null;
export const arbreRate = () => (arboFerme() && state.arbo ? 1 + AGES[arbreAge()].rate / 100 : 1);
export const arbreSoigne = () => arbo().arbre.last >= today();
export const arbreMal = () => MAUX[((today() * 7 + 3) % 31) % MAUX.length];
export const arbreAttend = () => arbreOpen() && !!arbreNext() && !arbreSoigne() && arbo().arbre.pts < arbreNext().soins;
export function soignerArbre(id, at) {
    const g = GESTES[id];
    if (!g || !arbreOpen() || !arbreNext() || arbreSoigne()) return false;
    for (const [k, n] of Object.entries(g.cost || {})) if (inv(k) < n) return manque(k, at);
    prendre(g.cost || {});
    const a = arbo().arbre,
        bon = arbreMal()[0] === id;
    a.pts += bon ? 2 : 1;
    a.last = today();
    sfx('water');
    buzz(12);
    burst(at, bon ? 'sparkle' : 'leaf', 9);
    toast(bon ? 'C’est ce qu’il lui fallait : deux soins d’un coup' : 'Il apprécie, mais il lui fallait autre chose : un soin', ['ui', 'vieilArbre']);
    changed('orchard');
    return true;
}
export const arbreReste = id => Math.max(0, arbreNext().need[id] - (arbo().arbre.given[id] || 0));
export function donnerArbre(id, at) {
    const N = arbreNext();
    if (!arbreOpen() || !N || !N.need[id] || state.level < N.lvl) return false;
    const n = Math.min(arbreReste(id), inv(id));
    if (n <= 0) return arbreReste(id) ? manque(id, at) : false;
    prendre({ [id]: n });
    const g = arbo().arbre.given;
    g[id] = (g[id] || 0) + n;
    sfx('pop');
    burst(at, 'leaf', 6);
    changed('orchard');
    return true;
}
export const arbrePret = () => {
    const N = arbreOpen() && arbreNext();
    return !!N && state.level >= N.lvl && arbo().arbre.pts >= N.soins && Object.keys(N.need).every(id => !arbreReste(id));
};
export function grandirArbre(at) {
    if (!arbrePret()) return false;
    const a = arbo().arbre;
    if (state.money < AGES[a.age + 1].coins) {
        sfx('error');
        toast('Pas assez de pièces', ['ui', 'coin']);
        return false;
    }
    a.age++;
    const N = AGES[a.age];
    state.money -= N.coins;
    Object.assign(a, { pts: 0, given: {}, gift: today() });
    addXp(60 + N.lvl * 12, at);
    sfx('level');
    buzz(40);
    burst(at, 'sparkle', 20);
    toast(`${N.name} : tous vos arbres vont ${N.rate} % plus vite`, ['ui', 'vieilArbre']);
    changed('orchard');
    return true;
}
export const arbreCadeau = () => arbreOpen() && !arbreNext() && today() - arbo().arbre.gift >= ARBRE_CADEAU;
export const arbreCadeauJours = () => Math.max(0, ARBRE_CADEAU - (today() - arbo().arbre.gift));
export function prendreCadeau(at) {
    if (!arbreCadeau()) return false;
    arbo().arbre.gift = today();
    const nom = donneGreffon(greffonRare());
    sfx('level');
    burst(at, 'sparkle', 14);
    toast(`L’arbre millénaire vous laisse un ${nom}`, ['ui', 'vieilArbre']);
    changed('orchard');
    return true;
}

// ---------------- la cidrerie : l'assemblage ----------------
export const cidreOpen = () => des(ARBO.cidre);
export const cidreFruits = () => Object.keys(CIDRE_FRUITS).filter(id => inv(id) > 0 || treeUnlocked(ITEMS[id]));
const mixOf = crates => crates.filter(Boolean).reduce((m, id) => ({ ...m, [id]: (m[id] || 0) + 1 }), {});
export const cuveeOf = (crates, ferm) => {
    const m = mixOf(crates),
        ids = Object.keys(m);
    return CUVEES.find(c => c.ferm === ferm && Object.keys(c.mix).length === ids.length && ids.every(id => c.mix[id] === m[id])) || null;
};
// ce que donne un assemblage : le goût, l'équilibre (0 à 1), et ce qui cloche
export function gouter(crates, ferm) {
    const l = crates.filter(Boolean).map(id => CIDRE_FRUITS[id]),
        F = FERMENTS[ferm];
    if (!l.length) return null;
    const moy = k => l.reduce((a, x) => a + x[k], 0) / l.length;
    const taste = [moy('s') * F.keep, moy('v'), moy('c')];
    const ecarts = taste.map((x, k) => x - F.aim[k]);
    const known = cuveeOf(crates, ferm);
    let bal = Math.max(0, 1 - ecarts.reduce((a, x) => a + Math.max(0, Math.abs(x) - 0.2), 0) / 5);
    if (known) bal = Math.max(bal, 0.9);
    const pire = ecarts.reduce((a, x, k) => (Math.abs(x) > Math.abs(ecarts[a]) ? k : a), 0);
    const mot = bal >= 0.85 ? 'Bien équilibré' : [['Trop sec', 'Trop sucré'], ['Trop mou', 'Trop acide'], ['Trop léger', 'Trop âpre']][pire][ecarts[pire] > 0 ? 1 : 0];
    return { taste, bal, known, mot };
}
const mele = crates => {
    const l = crates.map(id => CIDRE_FRUITS[id].col);
    const ch = i => Math.round(l.reduce((a, c) => a + parseInt(c.slice(i, i + 2), 16), 0) / l.length);
    return '#' + [1, 3, 5].map(i => ch(i).toString(16).padStart(2, '0')).join('');
};
export const cidreCouleur = crates => mele(crates.filter(Boolean));
export const cidreNom = c => {
    const k = CUVEES.find(x => x.id === c.cuvee);
    if (k) return k.name;
    const noms = Object.keys(mixOf(c.crates)).map(id => ITEMS[id].name.toLowerCase());
    return `Cidre ${FERMENTS[c.ferm].name.toLowerCase()} : ${noms.join(', ')}`;
};
export const cidreStars = score => (score >= 0.85 ? 3 : score >= 0.6 ? 2 : 1);
export const cidreBottles = () => (arbo().cidre.big ? CIDRE.bigBottles : CIDRE.bottles);
export const cidreBesoin = () => Object.fromEntries(Object.entries(mixOf(arbo().cidre.draft)).map(([id, n]) => [id, n * CIDRE.crate]));
// ce qui empêche de presser, en une phrase, ou vide
export function cidreBloque() {
    const C = arbo().cidre,
        need = cidreBesoin();
    if (C.draft.some(x => !x)) return 'Remplissez les quatre caisses.';
    if (C.draft.filter(id => CIDRE_FRUITS[id].base).length < 2) return 'Il faut au moins deux caisses de pommes, de poires ou de coings.';
    const m = Object.keys(need).find(id => inv(id) < need[id]);
    if (m) return `Il manque ${need[m] - inv(m)} ${ITEMS[m].name.toLowerCase()}.`;
    if (!C.barrels.includes(null)) return 'Tous les tonneaux sont pleins.';
    return '';
}
export function choisirCaisse(i, id) {
    const C = arbo().cidre;
    if (i < 0 || i >= CIDRE.crates || (id && !CIDRE_FRUITS[id])) return false;
    C.draft[i] = id || null;
    return true;
}
export function choisirFerment(id) {
    if (!FERMENTS[id]) return false;
    arbo().cidre.ferm = id;
    return true;
}
export const basculerBeaux = () => (arbo().cidre.best = !arbo().cidre.best);
// prend n fruits et rend leur qualité moyenne (0 à 1) ; les plus beaux d'abord si on l'a demandé
function presserFruits(id, n, best) {
    const q = (state.quality[id] ||= {}),
        avant = { ...q };
    if (best) {
        let r = n;
        for (const k of ['d', 'p', 'g', 's']) {
            const d = Math.min(q[k] || 0, r);
            q[k] = (q[k] || 0) - d;
            r -= d;
        }
    }
    state.inventory[id] -= n;
    clampQuality(id);
    const pts = { s: 0.5, g: 1, p: 1, d: 1 };
    return Object.keys(pts).reduce((a, k) => a + Math.max(0, (avant[k] || 0) - (q[k] || 0)) * pts[k], 0) / n;
}
export function presser(at) {
    if (!cidreOpen()) return false;
    const pb = cidreBloque();
    if (pb) {
        sfx('error');
        toast(pb, ['ui', 'cidreTonneau']);
        return false;
    }
    const C = arbo().cidre,
        crates = [...C.draft],
        need = cidreBesoin(),
        g = gouter(crates, C.ferm),
        total = CIDRE.crates * CIDRE.crate;
    let qual = 0;
    for (const id in need) qual += presserFruits(id, need[id], C.best) * need[id];
    qual /= total;
    const score = Math.min(1, 0.72 * g.bal + 0.28 * qual + (g.known ? 0.05 : 0));
    const fruits = Object.entries(need).reduce((a, [id, n]) => a + ITEMS[id].sell * n, 0);
    const value = Math.round((fruits / CIDRE.bottles) * 1.6 * (0.7 + 0.9 * score) * (g.known ? CIDRE.known : 1));
    C.barrels[C.barrels.indexOf(null)] = { crates, ferm: C.ferm, cuvee: g.known ? g.known.id : null, score, value, n: cidreBottles(), end: now() + FERMENTS[C.ferm].time * 1000 };
    state.stats.cidres = (state.stats.cidres || 0) + 1;
    addXp(80 + state.level * 6, at);
    sfx('plant');
    buzz(15);
    burst(at, 'sparkle', 10);
    changed('orchard');
    return true;
}
export const tonneauPret = b => !!b && now() >= b.end;
export const tonneauxPrets = () => (cidreOpen() ? arbo().cidre.barrels.filter(tonneauPret).length : 0);
const cle = c => `${[...c.crates].sort().join('.')}|${c.ferm}`;
export function tirer(i, at) {
    const C = arbo().cidre,
        b = C.barrels[i];
    if (!tonneauPret(b)) return false;
    C.barrels[i] = null;
    const k = cle(b),
        s = C.stock[k];
    if (s) {
        // les pressées se mêlent : le goût et le prix font la moyenne
        const t = s.n + b.n;
        s.score = (s.score * s.n + b.score * b.n) / t;
        s.value = Math.round((s.value * s.n + b.value * b.n) / t);
        s.n = t;
    } else C.stock[k] = { crates: b.crates, ferm: b.ferm, cuvee: b.cuvee, score: b.score, value: b.value, n: b.n, sold: 0, at: 0 };
    const neuf = b.cuvee && !C.found[b.cuvee];
    if (neuf) C.found[b.cuvee] = 1;
    sfx(neuf ? 'level' : 'harvest');
    burst(at, 'sparkle', 12);
    toast(neuf ? `Cuvée trouvée : ${cidreNom(b)}` : `${b.n} bouteilles : ${cidreNom(b)}`, ['ui', 'cidreBouteille']);
    changed('orchard');
    return true;
}
export const tonneauPrix = () => CIDRE.barrels[arbo().cidre.barrels.length] || 0;
export function acheterTonneau() {
    const p = tonneauPrix();
    if (!cidreOpen() || !p || state.money < p) return false;
    state.money -= p;
    arbo().cidre.barrels.push(null);
    sfx('buy');
    changed('orchard');
    return true;
}
export const pressoirOpen = () => des(ARBO.pressoir) && !arbo().cidre.big;
export function acheterPressoir() {
    const { coins, ...need } = CIDRE.pressoir;
    if (!pressoirOpen() || state.money < coins || Object.keys(need).some(id => inv(id) < need[id])) return false;
    state.money -= coins;
    prendre(need);
    arbo().cidre.big = true;
    sfx('level');
    changed('orchard');
    return true;
}

// ---------------- vendre, garder ----------------
export const cidreStock = () => Object.entries(arbo().cidre.stock).filter(([, s]) => s.n > 0).sort((a, b) => b[1].value - a[1].value);
const vendus = s => (s.sold || 0) * Math.pow(0.5, (now() - (s.at || 0)) / 1000 / CIDRE.demandHalf);
export const cidrePrix = s => Math.max(5, Math.round((s.value * Math.max(CIDRE.demandFloor, 1 - CIDRE.demandPer * vendus(s))) / 5) * 5);
export function vendreCidre(k, n, at) {
    const s = arbo().cidre.stock[k];
    if (!s) return false;
    n = Math.min(+n || 0, s.n);
    if (n <= 0) return false;
    const total = cidrePrix(s) * n;
    s.sold = vendus(s) + n;
    s.at = now();
    s.n -= n;
    earn(total, at);
    sfx('coin');
    changed('orchard');
    return total;
}
export const gardeOpen = () => des(ARBO.garde);
export const gardePlus = l => {
    const F = FERMENTS[l.ferm];
    return F.age * Math.min(1, Math.max(0, now() - l.at) / DAY / F.days);
};
export const gardePrix = l => Math.round((l.value * (1 + gardePlus(l)) * l.n) / 5) * 5;
export const gardeMure = l => now() - l.at >= FERMENTS[l.ferm].days * DAY;
export const gardesMures = () => (gardeOpen() ? arbo().cidre.garde.filter(gardeMure).length : 0);
export function garder(k, at) {
    const C = arbo().cidre,
        s = C.stock[k];
    if (!gardeOpen() || !s || s.n <= 0) return false;
    if (C.garde.length >= GARDE.lots) {
        sfx('error');
        toast('Le cellier est plein', ['ui', 'cidreTonneau']);
        return false;
    }
    const n = Math.min(GARDE.max, s.n);
    s.n -= n;
    C.garde.push({ crates: s.crates, ferm: s.ferm, cuvee: s.cuvee, score: s.score, value: s.value, n, at: now() });
    sfx('pop');
    burst(at, 'sparkle', 6);
    changed('orchard');
    return true;
}
export function vendreGarde(i, at) {
    const l = arbo().cidre.garde[i];
    if (!l) return false;
    const p = gardePrix(l);
    arbo().cidre.garde.splice(i, 1);
    earn(p, at);
    sfx('coin');
    changed('orchard');
    return p;
}

// ---------------- les clients ----------------
export const cidreClientsOpen = () => des(ARBO.clients);
export function convient(s, envie) {
    if (FERMENTS[envie]) return s.ferm === envie;
    const part = ids => s.crates.filter(id => ids.includes(id)).length;
    const [, v, c] = gouter(s.crates, s.ferm).taste;
    if (envie === 'poire') return part(['pear', 'nashi']) >= 2;
    if (envie === 'rouge') return part(['cherry', 'pomegranate', 'plum', 'grape', 'fig', 'elderberry', 'aronia']) >= 1;
    return envie === 'vif' ? v >= 2.5 : c >= 2.5;
}
// une nouvelle demande de temps en temps, même jeu fermé ; jamais deux fois la même
export function ensureClients() {
    const C = arbo().cidre;
    if (!cidreClientsOpen()) return C.orders;
    if (!C.next) C.next = now();
    while (C.orders.length < CIDRE_CLIENTS.max && now() >= C.next) {
        const l = ENVIES.filter(e => !C.orders.some(o => o.envie === e.id)),
            who = CIDRE_CLIENTS.who.filter(w => !C.orders.some(o => o.who === w));
        C.orders.push({ envie: pick(l).id, who: pick(who), n: 2 + Math.floor(Math.random() * 5) });
        C.next = Math.max(C.next + CIDRE_CLIENTS.every * 1000, now() - CIDRE_CLIENTS.every * 1000);
    }
    return C.orders;
}
// la bouteille à livrer : la moins chère de celles qui vont
export const pourClient = o =>
    cidreStock()
        .filter(([, s]) => s.n >= o.n && convient(s, o.envie))
        .pop() || null;
export const clientPaie = (o, s) => Math.round((s.value * o.n * CIDRE_CLIENTS.pay) / 5) * 5;
export const clientsPrets = () => (cidreClientsOpen() ? ensureClients().filter(pourClient).length : 0);
const suite = (L, every) => {
    if (L.next < now()) L.next = now() + every * 1000;
};
export function servirClient(i, at) {
    const C = arbo().cidre,
        o = C.orders[i],
        b = o && pourClient(o);
    if (!b) return false;
    const p = clientPaie(o, b[1]);
    b[1].n -= o.n;
    suite(C, CIDRE_CLIENTS.every);
    C.orders.splice(i, 1);
    state.stats.cidreClients = (state.stats.cidreClients || 0) + 1;
    earn(p, at);
    addXp(60 + state.level * 5, at);
    sfx('coin');
    burst(at, 'sparkle', 10);
    changed('orchard');
    return true;
}
export function passerClient(i) {
    const C = arbo().cidre;
    if (!C.orders[i]) return false;
    suite(C, CIDRE_CLIENTS.every);
    C.orders.splice(i, 1);
    changed('orchard');
    return true;
}

// ---------------- le carnet des cuvées ----------------
export const cuveesTrouvees = () => Object.keys(arbo().cidre.found).length;
export const cuveePalier = () => CUVEE_TIERS[arbo().cidre.tiers] || null;
export const cuveePrete = () => cidreOpen() && !!cuveePalier() && cuveesTrouvees() >= cuveePalier().n;
export const cuveeLvl = c => Math.max(ARBO.cidre, ...Object.keys(c.mix).map(id => ITEMS[id].reqLvl));
export function claimCuvees(at) {
    if (!cuveePrete()) return false;
    const T = cuveePalier();
    arbo().cidre.tiers++;
    earn(T.coins, at);
    const nom = donneGreffon(T.graft);
    sfx('level');
    toast(`${T.n} cuvées trouvées : ${fmt(T.coins)} pièces et un ${nom}`, ['ui', 'cidreBouteille']);
    changed('orchard');
    return true;
}

// ---------------- la coupe des cidres, une fois par saison ----------------
const saison = () => Math.floor((state.day - 1) / DAYS_PER_SEASON);
export const coupeOpen = () => des(ARBO.coupe);
export const coupeFaite = () => arbo().cidre.coupe && arbo().cidre.coupe.s === saison();
export const coupePrete = () => coupeOpen() && !coupeFaite() && cidreStock().length > 0;
export function concourir(k, at) {
    const C = arbo().cidre,
        s = C.stock[k];
    if (!coupeOpen() || coupeFaite() || !s || s.n < 1) return false;
    s.n--;
    const note = Math.round(s.score * 100);
    const rivaux = [...RIVALS]
        .sort(() => Math.random() - 0.5)
        .slice(0, COUPE.rivals)
        .map(r => ({ name: r.owner, note: 58 + Math.floor(Math.random() * 36) }));
    const rang = 1 + rivaux.filter(r => r.note > note).length;
    C.coupe = { s: saison(), note, rang, rivaux, nom: cidreNom(s) };
    const P = COUPE.prize[rang - 1];
    if (P) {
        C.medals[rang - 1]++;
        C.coupe.coins = P.coins(state.level);
        earn(C.coupe.coins, at);
        if (P.graft) C.coupe.graft = donneGreffon(greffonRare());
    }
    addXp(100 + state.level * 6, at);
    sfx(rang <= 3 ? 'level' : 'pop');
    if (rang <= 3) burst(at, 'sparkle', 18);
    changed('orchard');
    return rang;
}

// ---------------- les plants à livrer ----------------
export const plantsOpen = () => des(ARBO.plants);
export function ensurePlants() {
    const P = arbo().plants;
    if (!plantsOpen()) return P.list;
    if (!P.next) P.next = now();
    while (P.list.length < PLANTS.max && now() >= P.next) {
        // des arbres déjà connus au verger d'abord, sinon ceux que l'on peut planter
        const ids = Object.values(ITEMS).filter(d => d.type === 'tree' && treeUnlocked(d) && !P.list.some(x => x.id === d.id)).map(d => d.id);
        const chez = ids.filter(id => slotsOf('farm').some(x => x.tree && x.tree.id === id) || (state.orchard.cuttings || []).some(c => c.id === id));
        const id = pick(chez.length && Math.random() < 0.75 ? chez : ids);
        const mat = pick(PLANTS.mats);
        P.list.push({ id, mat, who: pick(CIDRE_CLIENTS.who), pay: Math.round((ITEMS[id].sell * PLANTS.pay * (1 + mat / 40)) / 50) * 50 });
        P.next = Math.max(P.next + PLANTS.every * 1000, now() - PLANTS.every * 1000);
    }
    return P.list;
}
// la bouture à donner : une simple, la moins mûre de celles qui vont
export function pourPlant(o) {
    let best = -1;
    const l = state.orchard.cuttings || [];
    l.forEach((c, k) => c.id === o.id && cuttingPlain(c) && c.mat >= o.mat && (best < 0 || c.mat < l[best].mat) && (best = k));
    return best;
}
export const plantsPrets = () => (plantsOpen() ? ensurePlants().filter(o => pourPlant(o) >= 0).length : 0);
export function livrerPlant(i, at) {
    const P = arbo().plants,
        o = P.list[i],
        c = o ? pourPlant(o) : -1;
    if (c < 0) return false;
    state.orchard.cuttings.splice(c, 1);
    suite(P, PLANTS.every);
    P.list.splice(i, 1);
    P.done++;
    earn(o.pay, at);
    addXp(80 + state.level * 6, at);
    sfx('coin');
    burst(at, 'leaf', 10);
    if (P.done % PLANTS.graftEvery === 0) toast(`${P.done} plants livrés : Odile vous donne un ${donneGreffon(greffonRare())}`, ['villager', 'odile']);
    changed('orchard');
    return true;
}
export function passerPlant(i) {
    const P = arbo().plants;
    if (!P.list[i]) return false;
    suite(P, PLANTS.every);
    P.list.splice(i, 1);
    changed('orchard');
    return true;
}
// ce qui attend dans chaque volet
export const arboPret = () => ({
    arbre: (arbrePret() ? 1 : 0) + (arbreCadeau() ? 1 : 0),
    cidre: tonneauxPrets() + clientsPrets() + (cuveePrete() ? 1 : 0) + (coupePrete() ? 1 : 0) + gardesMures(),
});
