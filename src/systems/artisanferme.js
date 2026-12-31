// La ferme de l'artisan. Les réparations du jour, les savoir-faire, l'établi et ses commandes sur mesure, l'élève, la boutique,
// les ensembles, le Salon et la grande horloge. Tout est dans state.artisan, et n'existe que dans cette ferme.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt, s } from '../core/format.js';
import { emit, toast, sfx, buzz, burst, changed } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { DAYS_PER_SEASON } from '../data/world.js';
import { RIVALS } from '../data/village.js';
import {
    AF, AF_MAINS, AF_RANGS, AF_REPARE, AF_CASSES, AF_FORMES, AF_MATIERES, AF_FINITIONS, AF_SOINS, AF_ETOILES, AF_ETABLI,
    AF_CLIENTS, AF_BOUTIQUE, AF_ACCORDS, AF_ELEVE, AF_ENSEMBLE, AF_SALON, AF_HORLOGE, AF_CADEAU,
} from '../data/artisanferme.js'; // prettier-ignore
import { earn, addXp } from './player.js';
import { clampQuality } from './farm.js';
import { addFriendship } from './village.js';
import { presentVillagers } from './home.js';
import { maisonBuilt, maisonTier } from './maison.js';
import { myPerfumes, perfumeStock } from './perfume.js';

export const afFerme = () => state.ferme === 'artisan';
const des = lvl => afFerme() && state.level >= lvl;
export function afEtat() {
    const A = (state.artisan ||= {});
    A.mains ||= { bois: 0, etoffe: 0, metal: 0, terre: 0, joyau: 0 };
    A.rep ||= { last: 0, n: 0 };
    A.bancs ||= [null];
    A.draft ||= { f: 'tabouret', m: 'sapin', x: 'simple', s: 'soin' };
    A.stock ||= {};
    A.faits ||= {};
    A.cl ||= { list: [], next: 0 };
    A.eleve ||= { lots: 0, job: null };
    A.vit ||= { list: [], accord: null, next: 0, caisse: 0, vendus: 0 };
    A.ens ||= { o: null, next: 0 };
    A.salon ||= { medals: [0, 0, 0] };
    A.hor ||= { age: 0, given: {}, pieces: {}, gift: 0 };
    return A;
}
const today = () => Math.floor((now() / 60000 - new Date(now()).getTimezoneOffset()) / 1440); // le jour du téléphone
const inv = id => state.inventory[id] || 0;
const pick = l => l[Math.floor(Math.random() * l.length)];
const non = (text, icon) => {
    toast(text, icon);
    sfx('error');
    return false;
};
const assez = need => Object.keys(need).every(id => inv(id) >= need[id]);
const prendre = need => {
    for (const [id, n] of Object.entries(need)) {
        state.inventory[id] -= n;
        clampQuality(id);
    }
};
const manque = (need, at) => {
    const id = Object.keys(need).find(k => inv(k) < need[k]);
    emit('shake', at);
    return non(`Il manque ${need[id] - inv(id)} ${ITEMS[id].name.toLowerCase()}`, ['item', id]);
};
// une suite de nombres qui ne dépend que du jour : les mêmes objets devant la porte toute la journée
const suite = seed => {
    let x = (seed * 2654435761) >>> 0;
    return () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) >>> 8) / 16777216;
};
const pierre = () => pick(state.level < 22 ? ['quartz', 'amethyst'] : ['amethyst', 'ruby', 'sapphire', 'emerald']);
const donnePierre = () => {
    const id = pierre();
    state.inventory[id] = inv(id) + 1;
    return ITEMS[id].name.toLowerCase();
};

// ---------------- les savoir-faire ----------------
export const afMainOuverte = k => des(AF_MAINS[k].lvl);
export const afMainPts = k => afEtat().mains[k] || 0;
export const afRang = k => AF_RANGS.filter(r => afMainPts(k) >= r.pts).length - 1;
function apprendre(k, pts, at) {
    const avant = afRang(k);
    afEtat().mains[k] = afMainPts(k) + pts;
    const r = afRang(k);
    if (r === avant) return;
    sfx('level');
    burst(at, 'sparkle', 14);
    toast(`${AF_MAINS[k].name} : ${AF_RANGS[r].name.toLowerCase()}. Vos pièces seront plus belles`, ['ui', 'afEtabli']);
}

// ---------------- les réparations ----------------
export const afRepareOuverte = () => des(AF.repare);
export const afRepareFaite = () => afEtat().rep.last >= today();
export const afRepareAttend = () => afRepareOuverte() && !afRepareFaite();
export function afCasses() {
    const la = presentVillagers();
    const bons = AF_CASSES.filter(c => state.level >= AF_MAINS[c.main].repare && la.includes(c.who));
    const r = suite(today()),
        out = [];
    while (bons.length && out.length < AF_REPARE.choix) {
        // d'abord des savoir-faire et des gens différents, pour laisser un vrai choix
        const neufs = bons.filter(c => !out.some(o => o.main === c.main) && !out.some(o => o.who === c.who));
        const l = neufs.length ? neufs : bons;
        out.push(bons.splice(bons.indexOf(l[Math.floor(r() * l.length)]), 1)[0]);
    }
    return out;
}
export function afReparer(id, at) {
    const c = afRepareAttend() && afCasses().find(x => x.id === id);
    if (!c) return false;
    const cost = AF_MAINS[c.main].cost;
    if (!assez(cost)) return manque(cost, at);
    prendre(cost);
    const R = afEtat().rep;
    R.last = today();
    R.lastId = id;
    R.n++;
    addXp(20 + state.level * 6, at);
    sfx('craft');
    buzz(12);
    burst(at, 'sparkle', 9);
    toast(
        R.n % AF_REPARE.merci === 0
            ? `${R.n} objets réparés : le village vous offre une pierre (${donnePierre()})`
            : `${c.name} : réparé. +${AF_REPARE.pts} pour ${AF_MAINS[c.main].name.toLowerCase()}`,
        ['villager', c.who],
    );
    addFriendship(c.who, AF_REPARE.ami, at);
    apprendre(c.main, AF_REPARE.pts, at);
    changed('machines');
    return true;
}

// ---------------- les pièces ----------------
// une pièce : « forme.matière.finition.étoiles »
export const afPiece = key => {
    const [f, m, x, e] = key.split('.');
    return { key, f, m, x, stars: +e, main: AF_FORMES[f].main };
};
export const afNom = p => [AF_FORMES[p.f].name, AF_MATIERES[p.m].nom, AF_FINITIONS[p.x].nom].filter(Boolean).join(' ');
export const afBesoin = d => {
    const need = { ...AF_MATIERES[d.m].need };
    for (const [id, n] of Object.entries(AF_FINITIONS[d.x].need)) need[id] = (need[id] || 0) + n;
    return need;
};
export const afValeur = p => {
    const cout = Object.entries(afBesoin(p)).reduce((a, [id, n]) => a + (ITEMS[id].sell || 60) * n, 0);
    const v = cout * 1.5 + AF_FORMES[p.f].work + 28 * AF_MATIERES[p.m].lvl;
    return Math.round((v * AF_ETABLI.etoile[p.stars - 1]) / 5) * 5;
};
export const afStock = () =>
    Object.entries(afEtat().stock)
        .filter(([, n]) => n > 0)
        .map(([key, n]) => ({ ...afPiece(key), n }))
        .sort((a, b) => afValeur(b) - afValeur(a));
const ranger = (key, n = 1) => (afEtat().stock[key] = (afEtat().stock[key] || 0) + n);
const sortir = (key, n = 1) => {
    const S = afEtat().stock;
    if ((S[key] || 0) < n) return false;
    S[key] -= n;
    if (!S[key]) delete S[key];
    return true;
};

// ---------------- l'établi ----------------
export const afEtabliOuvert = () => des(AF.etabli);
export const afFormes = k => Object.keys(AF_FORMES).filter(f => AF_FORMES[f].main === k);
export const afMatieres = k => Object.keys(AF_MATIERES).filter(m => AF_MATIERES[m].main === k);
export const afFinitions = k => Object.keys(AF_FINITIONS).filter(x => !(AF_FINITIONS[x].pas || []).includes(k));
export function afChoisir(part, id) {
    const D = afEtat().draft;
    if (part === 'main') {
        if (!AF_MAINS[id] || !afMainOuverte(id) || AF_FORMES[D.f].main === id) return false;
        Object.assign(D, { f: afFormes(id)[0], m: afMatieres(id)[0], x: afFinitions(id).includes(D.x) ? D.x : 'simple' });
        return true;
    }
    const k = AF_FORMES[D.f].main;
    if (part === 'f' && afFormes(k).includes(id)) D.f = id;
    else if (part === 'm' && afMatieres(k).includes(id) && state.level >= AF_MATIERES[id].lvl) D.m = id;
    else if (part === 'x' && afFinitions(k).includes(id) && state.level >= AF_FINITIONS[id].lvl) D.x = id;
    else if (part === 's' && AF_SOINS[id]) D.s = id;
    else return false;
    return true;
}
export const afEtoiles = (k, soin) => {
    const pts = afRang(k) * 10 + AF_SOINS[soin].pts;
    return AF_ETOILES.filter(n => pts >= n).length;
};
export const afPieces = () => (afEtat().big ? 2 : 1); // le grand atelier fait deux pièces à la fois
export function afBloque() {
    const A = afEtat(),
        need = afBesoin(A.draft);
    if (!A.bancs.includes(null)) return A.bancs.length > 1 ? 'Tous les établis sont pris.' : 'L’établi est pris.';
    const m = Object.keys(need).find(id => inv(id) < need[id]);
    return m ? `Il manque ${need[m] - inv(m)} ${ITEMS[m].name.toLowerCase()}.` : '';
}
export function afFabriquer(at) {
    if (!afEtabliOuvert()) return false;
    const pb = afBloque();
    if (pb) return non(pb.slice(0, -1), ['ui', 'afEtabli']);
    const A = afEtat(),
        D = A.draft,
        k = AF_FORMES[D.f].main;
    prendre(afBesoin(D));
    A.bancs[A.bancs.indexOf(null)] = { key: `${D.f}.${D.m}.${D.x}.${afEtoiles(k, D.s)}`, s: D.s, n: afPieces(), end: now() + AF_SOINS[D.s].time * 1000 };
    sfx('craft');
    buzz(15);
    burst(at, 'sparkle', 8);
    changed('machines');
    return true;
}
export const afBancPret = b => !!b && now() >= b.end;
export const afBancsPrets = () => (afEtabliOuvert() ? afEtat().bancs.filter(afBancPret).length : 0);
const modele = p => `${p.f}.${p.m}.${p.x}`;
export const afModeles = () => Object.keys(afEtat().faits).length;
export function afRecuperer(i, at) {
    const A = afEtat(),
        b = A.bancs[i];
    if (!afBancPret(b)) return false;
    A.bancs[i] = null;
    const p = afPiece(b.key);
    ranger(b.key, b.n);
    A.faits[modele(p)] = (A.faits[modele(p)] || 0) + b.n;
    state.stats.surMesure = (state.stats.surMesure || 0) + b.n;
    addXp(40 + state.level * 5, at);
    sfx('harvest');
    burst(at, 'sparkle', 10);
    toast(`${afNom(p)} : ${p.stars} étoile${s(p.stars)}`, ['ui', 'afEtabli']);
    apprendre(p.main, 1, at);
    changed('machines');
    return true;
}
export const afBancPrix = () => AF_ETABLI.prix[afEtat().bancs.length] || 0;
export function afAcheterBanc() {
    const p = afBancPrix();
    if (!afEtabliOuvert() || !p || state.money < p) return false;
    state.money -= p;
    afEtat().bancs.push(null);
    sfx('buy');
    changed('machines');
    return true;
}
export const afAtelierOuvert = () => des(AF.atelier) && !afEtat().big;
export function afAcheterAtelier() {
    const { coins, ...need } = AF_ETABLI.atelier;
    if (!afAtelierOuvert() || state.money < coins || !assez(need)) return false;
    state.money -= coins;
    prendre(need);
    afEtat().big = true;
    sfx('level');
    changed('machines');
    return true;
}

// ---------------- les commandes sur mesure ----------------
export function afClients() {
    const C = afEtat().cl;
    if (!afEtabliOuvert()) return C.list;
    if (!C.next) C.next = now();
    while (C.list.length < AF_CLIENTS.max && now() >= C.next) {
        const la = presentVillagers();
        const who = AF_CLIENTS.who.filter(w => la.includes(w) && !C.list.some(o => o.who === w));
        const mains = Object.keys(AF_MAINS).filter(afMainOuverte);
        const formes = mains.flatMap(afFormes).filter(f => !C.list.some(o => o.f === f));
        const f = pick(formes),
            k = AF_FORMES[f].main;
        const m = pick(afMatieres(k).filter(x => state.level >= AF_MATIERES[x].lvl));
        const x = pick(afFinitions(k).filter(y => state.level >= AF_FINITIONS[y].lvl));
        C.list.push({ who: pick(who) || 'odette', f, m, x });
        C.next = Math.max(C.next + AF_CLIENTS.every * 1000, now() - AF_CLIENTS.every * 1000);
    }
    return C.list;
}
export const afDemande = o => `Il me faudrait ${AF_FORMES[o.f].dit}, ${AF_MATIERES[o.m].dit}. ${AF_FINITIONS[o.x].dit}`;
export const afAccorde = (o, p) => (o.f === p.f ? 1 + (o.m === p.m ? 1 : 0) + (o.x === p.x ? 1 : 0) : 0);
// la pièce à proposer : la plus juste, puis la plus belle
export const afPourClient = o => {
    const l = afStock()
        .map(p => ({ p, n: afAccorde(o, p) }))
        .filter(x => x.n >= 2)
        .sort((a, b) => b.n - a.n || b.p.stars - a.p.stars);
    return l[0] || null;
};
export const afClientPaie = x => Math.round((afValeur(x.p) * (x.n === 3 ? AF_CLIENTS.juste : AF_CLIENTS.presque)) / 5) * 5;
export const afClientsPrets = () => (afEtabliOuvert() ? afClients().filter(o => (afPourClient(o) || {}).n === 3).length : 0);
const relance = (C, every) => {
    if (C.next < now()) C.next = now() + every * 1000;
};
export function afServir(i, at) {
    const C = afEtat().cl,
        o = C.list[i],
        x = o && afPourClient(o);
    if (!x) return false;
    const paie = afClientPaie(x);
    sortir(x.p.key);
    relance(C, AF_CLIENTS.every);
    C.list.splice(i, 1);
    state.stats.surMesureLivres = (state.stats.surMesureLivres || 0) + 1;
    earn(paie, at);
    addXp((x.n === 3 ? 90 : 50) + state.level * (x.n === 3 ? 8 : 4), at);
    addFriendship(o.who, x.n === 3 ? 4 : 1, at);
    sfx('coin');
    burst(at, 'sparkle', 10);
    toast(
        x.n === 3
            ? 'C’est exactement ce qui était demandé !'
            : `Presque : il fallait ${o.m === x.p.m ? AF_FINITIONS[o.x].name.toLowerCase() : AF_MATIERES[o.m].name.toLowerCase()}`,
        ['villager', o.who],
    );
    if (x.n === 3) apprendre(x.p.main, 1, at);
    changed('machines');
    return paie;
}
export function afPasser(i) {
    const C = afEtat().cl;
    if (!C.list[i]) return false;
    relance(C, AF_CLIENTS.every);
    C.list.splice(i, 1);
    changed('machines');
    return true;
}
export function afVendre(key, at) {
    const p = afPiece(key);
    if (!sortir(key)) return false;
    earn(afValeur(p), at);
    sfx('coin');
    changed('machines');
    return true;
}

// ---------------- l'élève ----------------
export const afEleveOuvert = () => des(AF.eleve);
// un modèle qu'on a déjà fait trois fois ; ses étoiles : une de moins que les vôtres, puis autant quand elle a appris
export const afEleveModeles = () => Object.keys(afEtat().faits).filter(k => afEtat().faits[k] >= AF_ELEVE.connu);
export const afEleveEtoiles = f => Math.max(1, afEtoiles(AF_FORMES[f].main, 'patience') - (afEtat().eleve.lots >= AF_ELEVE.appris ? 0 : 1));
export const afEleveBesoin = k => Object.fromEntries(Object.entries(afBesoin(afPiece(`${k}.1`))).map(([id, n]) => [id, n * AF_ELEVE.lot]));
export const afElevePret = () => afEleveOuvert() && !!afEtat().eleve.job && now() >= afEtat().eleve.job.end;
export function afEleveConfier(k, at) {
    const E = afEtat().eleve;
    if (!afEleveOuvert() || E.job || !afEleveModeles().includes(k)) return false;
    const need = afEleveBesoin(k);
    if (!assez(need)) return manque(need, at);
    prendre(need);
    E.job = { key: `${k}.${afEleveEtoiles(k.split('.')[0])}`, end: now() + AF_ELEVE.time * 1000 };
    sfx('craft');
    changed('machines');
    return true;
}
export function afEleveRendre(at) {
    if (!afElevePret()) return false;
    const E = afEtat().eleve;
    ranger(E.job.key, AF_ELEVE.lot);
    E.job = null;
    E.lots++;
    addXp(60 + state.level * 6, at);
    sfx('harvest');
    burst(at, 'sparkle', 12);
    toast(E.lots === AF_ELEVE.appris ? 'Lucie travaille maintenant aussi bien que vous' : `${AF_ELEVE.lot} pièces de plus sur l’étagère`, [
        'villager',
        AF_ELEVE.who,
    ]);
    changed('machines');
    return true;
}

// ---------------- la boutique ----------------
export const afBoutiqueOuverte = () => des(AF.boutique);
export const afPlaces = () => AF_BOUTIQUE.places + (maisonBuilt() ? 1 : 0) + (maisonTier() >= 3 ? 1 : 0);
export function afEnvie() {
    const l = Object.keys(AF_MAINS).filter(afMainOuverte);
    return l[Math.floor(suite(Math.floor((today() + 3) / 7) + 11)() * l.length)] || 'bois';
}
export function afAccordDe(keys) {
    const l = keys.map(afPiece);
    if (l.length < 3) return null;
    const mains = new Set(l.map(p => p.main)).size;
    if (mains >= 4) return 'tour';
    if (l[0].x !== 'simple' && l.every(p => p.x === l[0].x)) return 'finition';
    return mains === 1 ? 'famille' : null;
}
export const afPrixVitrine = key => {
    const B = AF_BOUTIQUE,
        p = afPiece(key),
        a = afEtat().vit.accord;
    return (
        Math.round(
            (afValeur(p) * (B.base + (a ? AF_ACCORDS[a].plus : 0) + (p.main === afEnvie() ? B.envie : 0) + (maisonBuilt() ? B.maison * maisonTier() : 0))) / 5,
        ) * 5
    );
};
// les passants : une vente toutes les deux heures, même jeu fermé
export function afPassants() {
    const V = afEtat().vit;
    if (!afBoutiqueOuverte()) return V;
    while (V.list.length && now() >= V.next) {
        const key = V.list.shift();
        V.caisse += afPrixVitrine(key);
        V.vendus++;
        state.stats.boutique = (state.stats.boutique || 0) + 1;
        if (maisonBuilt()) state.maison.rep++; // la boutique porte votre marque
        V.next += AF_BOUTIQUE.every * 1000;
    }
    if (!V.list.length) V.accord = null;
    return V;
}
export function afExposer(key, at) {
    const V = afPassants();
    if (!afBoutiqueOuverte() || V.list.length >= afPlaces() || !sortir(key)) return false;
    if (!V.list.length) V.next = now() + AF_BOUTIQUE.every * 1000;
    V.list.push(key);
    V.accord = afAccordDe(V.list);
    sfx('pop');
    burst(at, 'sparkle', 6);
    changed('machines');
    return true;
}
export function afReprendre(i) {
    const V = afPassants();
    if (!V.list[i]) return false;
    ranger(V.list.splice(i, 1)[0]);
    V.accord = afAccordDe(V.list);
    changed('machines');
    return true;
}
export function afEncaisser(at) {
    const V = afPassants(),
        n = V.caisse;
    if (!n) return false;
    V.caisse = 0;
    earn(n, at);
    addXp(Math.round(n * 0.03) + 20, at);
    sfx('coin');
    burst(at, 'sparkle', 10);
    changed('machines');
    return n;
}

// ---------------- l'ensemble : trois pièces assorties ----------------
export const afEnsembleOuvert = () => des(AF.ensemble);
export function afEnsemble() {
    const E = afEtat().ens;
    if (!afEnsembleOuvert() || E.o || now() < E.next) return E.o;
    const k = pick(Object.keys(AF_MAINS).filter(afMainOuverte));
    const [qui, but] = pick(AF_ENSEMBLE.who);
    const par = Math.random() < 0.5 ? 'm' : 'x';
    const v =
        par === 'm'
            ? pick(afMatieres(k).filter(x => state.level >= AF_MATIERES[x].lvl))
            : pick(afFinitions(k).filter(x => x !== 'simple' && state.level >= AF_FINITIONS[x].lvl));
    return (E.o = { qui, but, k, par, v });
}
// une pièce de chaque forme du savoir-faire, à deux étoiles au moins, toutes de la même matière ou de la même finition
export const afEnsemblePieces = o =>
    afFormes(o.k).map(
        f =>
            afStock()
                .filter(p => p.f === f && p.stars >= 2 && p[o.par] === o.v)
                .pop() || null,
    );
export const afEnsemblePaie = l => Math.round((l.reduce((a, p) => a + afValeur(p), 0) * AF_ENSEMBLE.paie) / 10) * 10;
export const afEnsemblePret = () => {
    const o = afEnsembleOuvert() && afEnsemble();
    return !!o && afEnsemblePieces(o).every(Boolean);
};
export function afEnsembleLivrer(at) {
    if (!afEnsemblePret()) return false;
    const E = afEtat().ens,
        l = afEnsemblePieces(E.o),
        paie = afEnsemblePaie(l);
    l.forEach(p => sortir(p.key));
    toast(`${E.o.qui} : ${fmt(paie)} pièces, et une pierre (${donnePierre()})`, ['ui', 'afVitrine']);
    E.o = null;
    E.next = now() + AF_ENSEMBLE.every * 1000;
    state.stats.ensembles = (state.stats.ensembles || 0) + 1;
    earn(paie, at);
    addXp(300 + state.level * 14, at);
    if (maisonBuilt()) state.maison.rep += 5;
    sfx('level');
    burst(at, 'sparkle', 16);
    changed('machines');
    return paie;
}
export function afEnsemblePasser() {
    const E = afEtat().ens;
    if (!E.o) return false;
    E.o = null;
    E.next = now() + (AF_ENSEMBLE.every * 1000) / 3;
    changed('machines');
    return true;
}

// ---------------- le Salon des métiers d'art, une fois par saison : trois pièces, qu'on vous rend ----------------
const saison = () => Math.floor((state.day - 1) / DAYS_PER_SEASON);
export const afSalonOuvert = () => des(AF.salon);
export const afSalonFait = () => !!afEtat().salon.r && afEtat().salon.r.s === saison();
export const afSalonPret = () => afSalonOuvert() && !afSalonFait() && afSalonStand().length === 3;
export const afSalonNote = l =>
    Math.round((l.reduce((a, p) => a + p.stars, 0) / 9) * 70 + (new Set(l.map(p => p.main)).size / 3) * 18 + (new Set(l.map(p => p.x)).size / 3) * 12);
// le meilleur stand que donne l'étagère : la plus belle pièce de chaque savoir-faire, en variant les finitions
export function afSalonStand() {
    const S = afStock().sort((a, b) => b.stars - a.stars),
        out = [];
    while (out.length < 3) {
        const reste = S.filter(p => out.filter(o => o.key === p.key).length < p.n);
        if (!reste.length) return out;
        const gain = p => p.stars * 8 + (out.some(o => o.main === p.main) ? 0 : 6) + (out.some(o => o.x === p.x) ? 0 : 4);
        out.push(reste.reduce((a, b) => (gain(b) > gain(a) ? b : a)));
    }
    return out;
}
export function afSalonPresenter(at) {
    if (!afSalonPret()) return false;
    const S = afEtat().salon,
        l = afSalonStand(),
        note = afSalonNote(l);
    const rivaux = [...RIVALS]
        .sort(() => Math.random() - 0.5)
        .slice(0, AF_SALON.rivals)
        .map(r => ({ name: r.owner, note: 58 + Math.floor(Math.random() * 38) }));
    const rang = 1 + rivaux.filter(r => r.note > note).length;
    S.r = { s: saison(), note, rang, rivaux, keys: l.map(p => p.key) };
    const P = AF_SALON.prize[rang - 1];
    if (P) {
        S.medals[rang - 1]++;
        S.r.coins = P(state.level);
        earn(S.r.coins, at);
        if (rang === 1) S.r.gem = donnePierre();
    }
    addXp(150 + state.level * 8, at);
    sfx(rang <= 3 ? 'level' : 'pop');
    if (rang <= 3) burst(at, 'sparkle', 18);
    changed('machines');
    return rang;
}

// ---------------- la grande horloge ----------------
export const afHorlogeOuverte = () => des(AF.horloge);
export const afHorlogeAge = () => (afFerme() && state.artisan ? afEtat().hor.age : 0);
export const afHorlogeSuite = () => AF_HORLOGE[afHorlogeAge() + 1] || null;
export const afRythme = () => 1 + AF_HORLOGE[afHorlogeAge()].rate / 100;
export const afHorlogeReste = id => Math.max(0, afHorlogeSuite().need[id] - (afEtat().hor.given[id] || 0));
export function afHorlogeDonner(id, at) {
    const N = afHorlogeSuite();
    if (!afHorlogeOuverte() || !N || !N.need[id] || state.level < N.lvl) return false;
    const n = Math.min(afHorlogeReste(id), inv(id));
    if (n <= 0) return false;
    prendre({ [id]: n });
    const g = afEtat().hor.given;
    g[id] = (g[id] || 0) + n;
    sfx('pop');
    burst(at, 'sparkle', 6);
    changed('machines');
    return true;
}
// les pièces de l'étagère qui iraient à l'horloge, la moins chère d'abord
export const afHorlogePieces = k =>
    afStock()
        .filter(p => p.main === k && p.stars >= afHorlogeSuite().pieces[k])
        .reverse();
export function afHorlogePoser(key, at) {
    const N = afHorlogeSuite(),
        p = afPiece(key),
        P = afEtat().hor.pieces;
    if (!afHorlogeOuverte() || !N || state.level < N.lvl || !N.pieces[p.main] || P[p.main] || p.stars < N.pieces[p.main] || !sortir(key)) return false;
    P[p.main] = key;
    sfx('pop');
    burst(at, 'sparkle', 10);
    changed('machines');
    return true;
}
export const afParfums = () => myPerfumes().filter(p => perfumeStock(p.id) > 0);
export function afHorlogeParfumer(pid, at) {
    const N = afHorlogeSuite(),
        p = afParfums().find(x => x.id === pid);
    if (!N || !N.senteur || state.level < N.lvl || afEtat().hor.senteur || !p) return false;
    state.perfume.stock[pid]--;
    afEtat().hor.senteur = p.name;
    sfx('pop');
    burst(at, 'sparkle', 10);
    changed('machines');
    return true;
}
export const afHorlogePrete = () => {
    const N = afHorlogeOuverte() && afHorlogeSuite(),
        H = N && afEtat().hor;
    return (
        !!N &&
        state.level >= N.lvl &&
        Object.keys(N.need).every(id => !afHorlogeReste(id)) &&
        Object.keys(N.pieces).every(k => H.pieces[k]) &&
        (!N.senteur || !!H.senteur)
    );
};
export function afHorlogeBatir(at) {
    if (!afHorlogePrete()) return false;
    const H = afEtat().hor,
        N = afHorlogeSuite();
    if (state.money < N.coins) return non('Pas assez de pièces', ['ui', 'coin']);
    state.money -= N.coins;
    Object.assign(H, { age: H.age + 1, given: {}, pieces: {}, gift: today() });
    addXp(150 + N.lvl * 14, at);
    sfx('level');
    buzz(40);
    burst(at, 'sparkle', 20);
    toast(`${N.name} : toutes vos machines vont ${N.rate} % plus vite`, ['ui', 'afHorloge']);
    changed('machines');
    return true;
}
export const afCadeauJours = () => Math.max(0, AF_CADEAU - (today() - afEtat().hor.gift));
export const afCadeauPret = () => afHorlogeOuverte() && !afHorlogeSuite() && !afCadeauJours();
export function afCadeau(at) {
    if (!afCadeauPret()) return false;
    afEtat().hor.gift = today();
    const l = [donnePierre(), donnePierre(), donnePierre()];
    sfx('level');
    burst(at, 'sparkle', 14);
    toast(`Le village vous remercie : ${l.join(', ')}`, ['ui', 'afHorloge']);
    changed('machines');
    return true;
}

// ce qui attend dans chaque volet
export const afPret = () => ({
    etabli: afBancsPrets() + afClientsPrets() + (afElevePret() ? 1 : 0),
    boutique: afBoutiqueOuverte() ? (afPassants().caisse > 0 ? 1 : 0) + (afEnsemblePret() ? 1 : 0) + (afSalonPret() ? 1 : 0) : 0,
    horloge: (afHorlogePrete() ? 1 : 0) + (afCadeauPret() ? 1 : 0),
});
