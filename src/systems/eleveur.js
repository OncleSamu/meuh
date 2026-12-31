// La ferme de l'éleveur : le chien de berger et son troupeau du jour, le caractère des bêtes et leurs meneuses, les bêtes
// demandées, et le livre des lignées. Tout est dans state.eleveur (et a.ca, a.lg sur les bêtes), et n'existe que dans cette ferme.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt } from '../core/format.js';
import { emit, toast, sfx, buzz, burst, changed } from '../core/bus.js';
import { ANIMALS, BIRTHS } from '../data/animals.js';
import { RIVALS } from '../data/village.js';
import {
    ELV, ELV_RANGS, ELV_CONCOURS, ELV_SECOND, ELV_CARACTERES, ELV_CA_IDS, ELV_HERITE, ELV_MENEUSE,
    ELV_DEMANDES, ELV_LIVRE, ELV_ETAPES,
} from '../data/eleveur.js'; // prettier-ignore
import { conduiteFinie, conduiteGrille, conduitePas, conduiteRejoue } from './conduite.js';
import { earn, addXp } from './player.js';
import { isAdult, collectAnimal, animalSellBlock } from './animals.js';
import { CORE_ANIMAL, animalTrait, animalBase, animalGain, looksOf } from './genetics.js';
import { addElevRep } from './fair.js';
import { ensureComice } from './comice.js';

export const elvFerme = () => state.ferme === 'eleveur';
const des = lvl => elvFerme() && state.level >= lvl;
export function elvEtat() {
    const E = (state.eleveur ||= {});
    E.chien ||= { rang: 0, pts: 0, jour: 0, faits: 0 };
    E.meneuses ||= {}; // pré : uid
    E.dem ||= { list: [], next: 0, done: 0 };
    return E; // E.race : le livre, une fois ouvert
}
const jourTel = () => Math.floor((now() / 60000 - new Date(now()).getTimezoneOffset()) / 1440); // le jour du téléphone
const semaine = () => Math.floor((jourTel() + 3) / 7); // du lundi au dimanche, comme au Comice
const pick = l => l[Math.floor(Math.random() * l.length)];
const commune = a => !!a && !BIRTHS.skip.includes(a.type); // ni chevaux (le haras) ni ruches
const refus = (texte, icon, at) => {
    toast(texte, icon);
    sfx('error');
    emit('shake', at);
    return false;
};

// ======================= le chien de berger =======================
export const elvChienOpen = () => des(ELV.chien);
export const elvChienLa = () => elvChienOpen() && state.dog.owned;
export const elvRang = () => (elvFerme() && state.eleveur ? elvEtat().chien.rang : 0);
export const elvRangNext = () => ELV_RANGS[elvRang() + 1] || null;
export const elvRangPret = () => elvChienLa() && !!elvRangNext() && state.level >= elvRangNext().lvl && elvEtat().chien.pts >= elvRangNext().stars;
export function elvMonter(at) {
    if (!elvRangPret()) return false;
    const c = elvEtat().chien,
        N = elvRangNext();
    c.pts -= N.stars;
    c.rang++;
    addXp(60 + N.lvl * 12, at);
    sfx('level');
    sfx('bark');
    buzz(30);
    burst(at, 'sparkle', 18);
    toast(`${state.dog.name}, ${N.name.toLowerCase()} : toutes vos bêtes vont ${N.rate} % plus vite`, ['ui', 'dog']);
    changed('animals');
    return true;
}
// le second chien : un deuxième troupeau à rentrer chaque jour
export const elvSecond = () => (elvFerme() && state.eleveur && state.eleveur.second) || null;
export const elvSecondOpen = () => des(ELV.second) && state.dog.owned && !elvSecond();
export function elvAdopter(at) {
    if (!elvSecondOpen()) return false;
    if (state.money < ELV_SECOND.coins) return refus('Pas assez de pièces', ['ui', 'coin'], at);
    state.money -= ELV_SECOND.coins;
    elvEtat().second = { name: ELV_SECOND.name };
    sfx('bark');
    burst(at, 'sparkle', 14);
    toast(`${ELV_SECOND.name} rejoint la ferme : deux troupeaux à rentrer par jour`, ['ui', 'elvChien2']);
    changed('animals');
    return true;
}
export function elvRenameSecond(name) {
    const n = String(name || '').trim().slice(0, 16); // prettier-ignore
    if (!n || !elvSecond()) return false;
    elvSecond().name = n;
    return true;
}

// ---------------- le troupeau du jour ----------------
const parJour = () => (elvSecond() ? 2 : 1);
const faits = () => {
    const c = elvEtat().chien;
    return c.jour === jourTel() ? c.faits : 0;
};
export const elvJourReste = () => (elvChienLa() ? Math.max(0, parJour() - faits()) : 0);
// quel chien travaille : le second mène le deuxième troupeau
export const elvAuTravail = () => (elvSecond() && faits() === 1 ? elvSecond().name : state.dog.name);
// les bêtes qu'on voit dans la grille : l'espèce la plus nombreuse des prés
function espece() {
    const n = {};
    for (const a of state.animals) if (commune(a) && !a.box) n[a.type] = (n[a.type] || 0) + 1;
    return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || 'sheep';
}
// la partie en cours ; quoi : 'jour' ou 'concours'
export function elvJeu(quoi = 'jour') {
    const E = elvEtat();
    if (quoi === 'concours') {
        if (!elvConcoursOpen()) return null;
        if (!E.essai || E.essai.s !== semaine()) E.essai = { s: semaine(), g: conduiteGrille(semaine() * 7919 + 77, ELV_CONCOURS.jeu), type: espece(), pas: '', gestes: 0, fini: false };
        return E.essai;
    }
    if (!elvChienLa()) return null;
    const cle = `${jourTel()}:${faits()}`;
    // une fois le dernier troupeau rentré, on garde sa grille à l'écran jusqu'au lendemain
    if (E.jeu && E.jeu.fini && E.jeu.jour === jourTel() && !elvJourReste()) return E.jeu;
    if (!elvJourReste()) return null;
    if (!E.jeu || E.jeu.cle !== cle) E.jeu = { cle, jour: jourTel(), g: conduiteGrille(jourTel() * 31 + faits() * 13 + 5, ELV_RANGS[elvRang()].jeu), type: espece(), pas: '', fini: false };
    return E.jeu;
}
export const elvPosition = j => conduiteRejoue(j.g, j.pas);
export const elvGestes = j => (j.gestes === undefined ? j.pas.length : j.gestes);
// les étoiles pour ce nombre de pas
export const elvLimites = court => [Math.ceil(court * 1.25), Math.ceil(court * 1.8)];
export const elvEtoiles = (court, pas) => (pas <= elvLimites(court)[0] ? 3 : pas <= elvLimites(court)[1] ? 2 : 1);
export function elvPas(quoi, dir, at) {
    const j = elvJeu(quoi);
    if (!j || j.fini) return false;
    const pos = conduitePas(j.g, elvPosition(j), dir);
    if (!pos) return false;
    j.pas += dir;
    if (j.gestes !== undefined) j.gestes++;
    sfx('click');
    if (conduiteFinie(j.g, pos)) quoi === 'concours' ? finConcours(j, at) : finJour(j, at);
    return true;
}
export function elvRetour(quoi) {
    const j = elvJeu(quoi);
    if (!j || j.fini || !j.pas) return false;
    j.pas = j.pas.slice(0, -1); // au concours, le pas repris reste compté
    return true;
}
export function elvRecommencer(quoi) {
    const j = elvJeu(quoi);
    if (!j || j.fini || !j.pas) return false;
    j.pas = '';
    return true;
}
function finJour(j, at) {
    const c = elvEtat().chien,
        n = elvEtoiles(j.g.court, j.pas.length);
    j.fini = true;
    j.etoiles = n;
    if (c.jour !== jourTel()) Object.assign(c, { jour: jourTel(), faits: 0 });
    c.faits++;
    if (elvRangNext()) c.pts += n;
    state.stats.conduites = (state.stats.conduites || 0) + 1;
    // la moins aimée du troupeau prend confiance
    const l = state.animals.filter(a => commune(a) && isAdult(a) && !a.box && (a.love || 0) < 5).sort((a, b) => (a.love || 0) - (b.love || 0));
    if (l.length) {
        l[0].love = (l[0].love || 0) + 1;
        j.coeur = l[0].name;
    }
    addXp((20 + state.level * 4) * n, at);
    sfx('bark');
    sfx('level');
    buzz(25);
    burst(at, 'sparkle', 16);
    changed('animals');
}
// ce qui attend : un troupeau à rentrer
export const elvChienAttend = () => elvJourReste() > 0;

// ---------------- le concours des chiens de berger, une fois par semaine ----------------
export const elvConcoursOpen = () => des(ELV.concours) && state.dog.owned;
export const elvConcoursFait = () => !!(elvFerme() && state.eleveur && state.eleveur.concours && state.eleveur.concours.s === semaine());
export const elvConcoursPret = () => elvConcoursOpen() && !elvConcoursFait();
function finConcours(j, at) {
    const E = elvEtat();
    j.fini = true;
    const note = Math.max(20, Math.min(100, Math.round((100 * j.g.court) / j.gestes)));
    const rivaux = [...RIVALS]
        .sort(() => Math.random() - 0.5)
        .slice(0, ELV_CONCOURS.rivals)
        .map(r => ({ name: r.owner, note: 55 + Math.floor(Math.random() * 40) }));
    const rang = 1 + rivaux.filter(r => r.note > note).length;
    E.concours = { s: semaine(), note, rang, rivaux, gestes: j.gestes, court: j.g.court };
    const P = ELV_CONCOURS.prize[rang - 1];
    if (P) {
        E.medailles ||= [0, 0, 0];
        E.medailles[rang - 1]++;
        E.concours.coins = P.coins(state.level);
        E.concours.cocardes = P.cocardes;
        earn(E.concours.coins, at);
        ensureComice().cocardes += P.cocardes;
    }
    addXp(500 + state.level * 30, at);
    sfx(P ? 'level' : 'pop');
    if (P) burst(at, 'sparkle', 18);
    changed('animals');
}

// ======================= le caractère =======================
export const elvCaOpen = () => des(ELV.caractere);
const hash = t => [...String(t)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
export const elvCaDe = a => (ELV_CARACTERES[a.ca] ? a.ca : ELV_CA_IDS[(hash(`${a.uid || a.name}!`) >>> 7) % ELV_CA_IDS.length]);
export const elvACaractere = a => elvCaOpen() && commune(a);
export const elvMeneuse = k => {
    const uid = elvFerme() && state.eleveur && state.eleveur.meneuses && state.eleveur.meneuses[k];
    return (uid && state.animals.find(a => a.uid === uid && (a.p || 0) === k && !a.box && isAdult(a))) || null;
};
export const elvPeutMener = a => elvACaractere(a) && isAdult(a) && !a.box && (a.love || 0) >= ELV_MENEUSE;
export function elvNommer(uid, at) {
    const a = state.animals.find(x => x.uid === uid);
    if (!a || !elvPeutMener(a)) return false;
    const k = a.p || 0,
        M = elvEtat().meneuses;
    if (M[k] === uid) return false;
    M[k] = uid;
    cache.t = -1;
    sfx('pop');
    buzz(12);
    burst(at, 'sparkle', 10);
    toast(`${a.name} mène le troupeau : ${ELV_CARACTERES[elvCaDe(a)].fx(elvHumeur(k).pct)}`, ['ui', 'elvCloche']);
    changed('animals');
    return true;
}
// le caractère de chaque pré, recalculé au plus une fois par seconde : { pré: { ca, force, pct, part } }
const cache = { t: -1, s: null, map: {} };
function humeurs() {
    const t = Math.floor(now() / 1000);
    if (cache.t === t && cache.s === state) return cache.map;
    const map = {};
    if (elvCaOpen() && state.eleveur && state.eleveur.meneuses)
        for (const k of Object.keys(state.eleveur.meneuses).map(Number)) {
            const m = elvMeneuse(k);
            if (!m) continue;
            const ca = elvCaDe(m),
                l = state.animals.filter(a => (a.p || 0) === k && !a.box && isAdult(a) && commune(a)),
                part = l.filter(a => elvCaDe(a) === ca).length / l.length,
                force = ELV_CARACTERES[ca].max * (0.5 + 0.5 * part);
            map[k] = { ca, part, force, pct: Math.round(force * 100), m };
        }
    Object.assign(cache, { t, s: state, map });
    return map;
}
export const elvHumeur = k => humeurs()[k] || null;
const force = (a, ca) => {
    if (!elvFerme() || !a || a.box || !commune(a)) return 0;
    const h = humeurs()[a.p || 0];
    return h && h.ca === ca ? h.force : 0;
};
// la vitesse d'une bête : le rang du chien, un troupeau vif, sa race
export const elvMult = a => (a && elvFerme() && state.eleveur ? (1 + ELV_RANGS[elvRang()].rate / 100) * (1 + force(a, 'vive')) * (1 + elvRaceRate(a) / 100) : 1);
export const elvPlus = a => (Math.random() < force(a, 'genereuse') ? 1 : 0);
export const elvSobre = a => Math.random() < force(a, 'sobre');
export const elvQualite = (a, q) => (q < 4 && Math.random() < force(a, 'calme') ? q + 1 : q);
export const elvNaissance = k => (elvHumeur(k) && elvHumeur(k).ca === 'tendre' ? 1 - elvHumeur(k).force : 1); // × l'attente entre deux petits
// deux parents du livre : leur petit, même né au pré, garde leurs bons gènes
export const elvGarde = (a, b) => elvDeRace(a) && elvDeRace(b);
// un petit vient de naître (au pré ou à l'étable) : le caractère d'un parent le plus souvent, et sa place dans la lignée
export function elvNe(baby, a, b) {
    if (!elvFerme() || !commune(baby)) return;
    if (Math.random() < ELV_HERITE) baby.ca = elvCaDe(Math.random() < 0.5 ? a : b);
    else baby.ca = pick(ELV_CA_IDS);
    const R = elvRace();
    if (R && baby.type === R.type && a.lg && b.lg) baby.lg = Math.ceil((a.lg + b.lg) / 2) + 1;
}

// ======================= les bêtes demandées =======================
export const elvDemOpen = () => des(ELV.demandes);
export function elvDemandes() {
    const D = elvEtat().dem;
    if (!elvDemOpen()) return D.list;
    if (!D.next) D.next = now();
    while (D.list.length < ELV_DEMANDES.max && now() >= D.next) {
        const libre = t => !BIRTHS.skip.includes(t) && !D.list.some(o => o.type === t);
        const chez = [...new Set(state.animals.map(a => a.type))].filter(libre),
            tous = Object.values(ANIMALS).filter(d => d.reqLvl <= state.level && !d.needProject && libre(d.id)).map(d => d.id); // prettier-ignore
        const type = pick(chez.length && Math.random() < 0.75 ? chez : tous.length ? tous : chez);
        if (!type) break;
        const who = pick(ELV_DEMANDES.who.filter(w => !D.list.some(o => o.who === w)));
        const pay = Math.round(Math.max(ELV_DEMANDES.min(state.level), ANIMALS[type].cost * ELV_DEMANDES.pay * (1 + state.level * ELV_DEMANDES.perLvl)) / 50) * 50;
        D.list.push({ type, ca: pick(ELV_CA_IDS), who, pay });
        D.next = Math.max(D.next + ELV_DEMANDES.every * 1000, now() - ELV_DEMANDES.every * 1000);
    }
    return D.list;
}
// les bêtes qui conviennent ; ni meneuse ni bête du livre, elles restent à la ferme
export const elvPourDemande = o =>
    state.animals
        .filter(a => a.type === o.type && isAdult(a) && !a.box && !a.sick && elvCaDe(a) === o.ca && !a.lg && !Object.values(elvEtat().meneuses).includes(a.uid) && !animalSellBlock(a))
        .sort((a, b) => (a.love || 0) - (b.love || 0) || animalGain(a) - animalGain(b));
export const elvDemPretes = () => (elvDemOpen() ? elvDemandes().filter(o => elvPourDemande(o).length).length : 0);
const suite = D => {
    if (D.next < now()) D.next = now() + ELV_DEMANDES.every * 1000;
};
export function elvConfier(i, uid, at) {
    const D = elvEtat().dem,
        o = D.list[i],
        a = o && elvPourDemande(o).find(x => x.uid === uid);
    if (!a) return false;
    if (a.stack > 0) collectAnimal(a);
    state.animals.splice(state.animals.indexOf(a), 1);
    suite(D);
    D.list.splice(i, 1);
    D.done++;
    state.stats.animalsSold = (state.stats.animalsSold || 0) + 1;
    earn(o.pay, at);
    addElevRep(1);
    addXp(80 + state.level * 6, at);
    sfx('coin');
    emit('hearts', { at, n: 4 });
    toast(`${a.name} a trouvé sa nouvelle maison : ${fmt(o.pay)} pièces`, ['animal', a.type]);
    changed('animals');
    return true;
}
export function elvPasser(i) {
    const D = elvEtat().dem;
    if (!D.list[i]) return false;
    suite(D);
    D.list.splice(i, 1);
    changed('animals');
    return true;
}

// ======================= le livre des lignées =======================
export const elvLivreOpen = () => des(ELV.livre);
export const elvRace = () => (elvFerme() && state.eleveur && state.eleveur.race) || null;
// de la race : une bête du livre, à la bonne espèce
export const elvDeRace = a => !!(a && a.lg && elvRace() && a.type === elvRace().type);
export const elvRaceRate = a => (elvDeRace(a) ? ELV_ETAPES[elvRace().etape].rate : 0);
export const elvTroupeau = () => state.animals.filter(a => elvDeRace(a) && isAdult(a));
const fondable = a => commune(a) && isAdult(a) && !a.sick;
export const elvEspeces = () => [...new Set(state.animals.filter(fondable).map(a => a.type))].filter(t => state.animals.filter(a => a.type === t && fondable(a)).length >= ELV_LIVRE.fondatrices);
export const elvFondables = type => state.animals.filter(a => a.type === type && fondable(a) && !a.lg).sort((a, b) => animalGain(b) - animalGain(a) || (b.love || 0) - (a.love || 0));
export function elvFonder({ type, name, vise, uids }, at) {
    const n = String(name || '').trim().slice(0, 22); // prettier-ignore
    const l = elvFondables(type).filter(a => (uids || []).includes(a.uid));
    if (!elvLivreOpen() || elvRace() || !CORE_ANIMAL.includes(vise) || l.length !== ELV_LIVRE.fondatrices) return false;
    if (!n) return refus('Donnez un nom à votre race', ['ui', 'elvLivre'], at);
    for (const a of l) a.lg = 1;
    elvEtat().race = { type, name: n, vise, etape: 0, robe: null, pages: [], ne: jourTel() };
    sfx('level');
    buzz(30);
    burst(at, 'sparkle', 20);
    toast(`Le livre de la race « ${n} » est ouvert`, ['ui', 'elvLivre']);
    changed('animals');
    return true;
}
export function elvRenameRace(name) {
    const n = String(name || '').trim().slice(0, 22); // prettier-ignore
    if (!n || !elvRace()) return false;
    elvRace().name = n;
    return true;
}
// du sang neuf : une bête de la même espèce entre au livre à la première génération
export function elvEntrer(uid, at) {
    const R = elvRace(),
        a = R && elvFondables(R.type).find(x => x.uid === uid);
    if (!a) return false;
    a.lg = 1;
    sfx('pop');
    burst(at, 'sparkle', 8);
    toast(`${a.name} entre au livre, à la première génération`, ['ui', 'elvLivre']);
    changed('animals');
    return true;
}
// la robe du standard se choisit parmi celles des bêtes de la race
export const elvRobes = () => [...new Set(elvTroupeau().map(a => (a.g ? looksOf(a.g).color : 0)))].sort((a, b) => a - b);
export const elvRobeOpen = () => !!elvRace() && state.level >= ELV_ETAPES.find(e => e.robe).lvl;
export function elvChoisirRobe(i) {
    const R = elvRace();
    if (!elvRobeOpen() || R.etape >= ELV_ETAPES.length - 1 || !elvRobes().includes(i)) return false;
    R.robe = i;
    sfx('pop');
    changed('animals');
    return true;
}
// la note d'une bête sur 100, et son détail
export function elvNote(a) {
    const R = elvRace(),
        N = ELV_LIVRE.note;
    const robe = a.g ? looksOf(a.g).color : 0;
    const parts = {
        genes: Math.round(Math.min(1, animalGain(a) / N.genesFull) * N.genes),
        vise: Math.round(Math.min(1, Math.max(0, animalTrait(a, R.vise) - animalBase(a, R.vise)) / N.viseFull) * N.vise),
        robe: R.robe === null ? N.robe / 2 : robe === R.robe ? N.robe : 0,
        hearts: Math.round(((a.love || 0) / 5) * N.hearts),
    };
    return { parts, score: parts.genes + parts.vise + parts.robe + parts.hearts };
}
// les pages : une bête par génération, choisie par le joueur
export const elvGenEcrite = () => (elvRace() ? elvRace().pages.reduce((m, p) => Math.max(m, p.gen), 0) : 0);
export const elvAEcrire = () => {
    if (!elvRace()) return [];
    const ecrites = elvRace().pages.map(p => p.gen);
    return [...new Set(elvTroupeau().map(a => a.lg))].filter(g => g <= ELV_LIVRE.pages && !ecrites.includes(g)).sort((a, b) => a - b);
};
export const elvCandidates = gen => elvTroupeau().filter(a => a.lg === gen).sort((a, b) => elvNote(b).score - elvNote(a).score);
export function elvEcrire(uid, at) {
    const R = elvRace(),
        a = R && elvTroupeau().find(x => x.uid === uid);
    if (!a || !elvAEcrire().includes(a.lg)) return false;
    R.pages.push({ gen: a.lg, name: a.name, note: elvNote(a).score, g: a.g ? JSON.parse(JSON.stringify({ l: a.g.l, t: {}, halo: a.g.halo })) : null });
    R.pages.sort((x, y) => x.gen - y.gen);
    const p = ELV_LIVRE.page(a.lg);
    earn(p, at);
    addXp(60 + a.lg * 30, at);
    sfx('level');
    burst(at, 'sparkle', 12);
    toast(`${a.name} entre au livre : ${fmt(p)} pièces`, ['ui', 'elvLivre']);
    changed('animals');
    return true;
}
// ---------------- la reconnaissance de la race, étape par étape ----------------
export const elvEtapeNext = () => (elvRace() ? ELV_ETAPES[elvRace().etape + 1] || null : null);
// ce que demande l'étape : [texte, fait, sur]
export function elvConditions() {
    const N = elvEtapeNext(),
        R = elvRace();
    if (!N) return [];
    const l = elvTroupeau(),
        out = [
            { id: 'gen', text: 'Génération au livre', n: Math.min(N.gen, elvGenEcrite()), of: N.gen },
            { id: 'tetes', text: 'Bêtes adultes de la race', n: Math.min(N.tetes, l.length), of: N.tetes },
        ];
    if (N.robe) out.push({ id: 'robe', text: 'Robe du standard choisie', n: R.robe === null ? 0 : 1, of: 1 });
    if (N.notes) out.push({ id: 'notes', text: `Bêtes notées ${N.notes[1]} ou plus`, n: Math.min(N.notes[0], l.filter(a => elvNote(a).score >= N.notes[1]).length), of: N.notes[0] });
    if (N.prime) out.push({ id: 'prime', text: 'Bête primée au Comice', n: l.some(a => a.prize > 0) ? 1 : 0, of: 1 });
    return out;
}
export const elvEtapePrete = () => !!elvEtapeNext() && state.level >= elvEtapeNext().lvl && elvConditions().every(c => c.n >= c.of);
export function elvFranchir(at) {
    if (!elvEtapePrete()) return false;
    const R = elvRace(),
        N = elvEtapeNext();
    if (state.money < N.coins) return refus('Pas assez de pièces', ['ui', 'coin'], at);
    state.money -= N.coins;
    R.etape++;
    R.gift = jourTel();
    addXp(80 + N.lvl * 14, at);
    if (elvEtapeNext()) {
        sfx('level');
        toast(`${R.name}, ${N.name.toLowerCase()} : ses bêtes vont ${N.rate} % plus vite`, ['ui', 'elvLivre']);
    } else emit('celebrate', { icon: ['ui', 'elvLivre'], title: `${R.name} : une race reconnue !`, sub: 'Au grand Salon, le jury s’est levé. Votre race est inscrite au livre du pays.', lines: [[['animal', R.type], `Ses bêtes vont ${N.rate} % plus vite`], [['ui', 'ribbon'], `${ELV_LIVRE.cadeauCocardes} cocardes et un élixir de lignée chaque semaine`]] });
    buzz(40);
    burst(at, 'sparkle', 22);
    changed('animals');
    return true;
}
export const elvReconnue = () => !!elvRace() && !elvEtapeNext();
export const elvCadeauJours = () => (elvReconnue() ? Math.max(0, ELV_LIVRE.cadeau - (jourTel() - elvRace().gift)) : null);
export const elvCadeauPret = () => elvCadeauJours() === 0;
export function elvPrendreCadeau(at) {
    if (!elvCadeauPret()) return false;
    elvRace().gift = jourTel();
    const c = ensureComice();
    c.cocardes += ELV_LIVRE.cadeauCocardes;
    c.elixirs++;
    sfx('level');
    burst(at, 'sparkle', 14);
    toast(`${ELV_LIVRE.cadeauCocardes} cocardes et un élixir de lignée`, ['ui', 'ribbon']);
    changed('animals');
    return true;
}
// ce qui attend dans chaque volet
export const elvPret = () => ({
    chien: (elvRangPret() ? 1 : 0) + (elvConcoursPret() ? 1 : 0),
    lignee: elvLivreOpen() ? elvAEcrire().length + (elvEtapePrete() ? 1 : 0) + (elvCadeauPret() ? 1 : 0) : 0,
});
