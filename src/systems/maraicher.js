// La ferme du maraîcher : la terre et la rotation, le jardin conservatoire, les graines anciennes, les paniers de saison
// et les visites. Tout est dans state.mara (et dans te et fa de chaque parcelle), et n'existe que dans cette ferme.
import { state, lvOk } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt } from '../core/format.js';
import { emit, toast, sfx, buzz, burst, changed } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { SEASONS } from '../data/world.js';
import { ASSOCS, isBad } from '../data/companions.js';
import {
    MARA, MARA_GROUPES, MARA_SUITE, MARA_TERRES, MARA_TERRE_DEBUT, MARA_LUNES, MARA_LUNE_QUALITE, MARA_CARRES, MARA_FIN,
    MARA_CHANCE, MARA_ANCIENNES, MARA_PALIERS, MARA_PANIER, MARA_PAS_PANIER, MARA_ABONNES, MARA_VISITE, maraGroupe,
} from '../data/maraicher.js'; // prettier-ignore
import { earn, addXp } from './player.js';
import { clampQuality, addQuality, qCount } from './farm.js';
import { season } from './world.js';
import { storyOk } from './story.js';
import { varieties, varName, takeVarUnits } from './genetics.js';

export const maraFerme = () => state.ferme === 'maraicher';
const des = lvl => maraFerme() && state.level >= lvl;
export function mara() {
    const M = (state.mara ||= {});
    M.jardin ||= { la: {}, faits: {}, vars: [], jour: 0, n: 0, lune: false, gift: 0 };
    M.plan ||= { on: false, ids: [null, null, null, null] };
    M.graines ||= { la: {}, tiers: 0 };
    M.panier ||= { cases: [], abos: [], next: 0, avant: [], bilan: null, mot: null, livres: 0 };
    M.visite ||= { next: 0, qui: null, q: null, i: 0, bon: 0, fin: null };
    return M;
}
const maraJour = () => Math.floor((now() / 60000 - new Date(now()).getTimezoneOffset()) / 1440); // le jour du téléphone
const inv = id => state.inventory[id] || 0;
const pick = l => l[Math.floor(Math.random() * l.length)];
const melange = l => [...l].sort(() => Math.random() - 0.5);
const prendre = (id, n) => {
    state.inventory[id] -= n;
    clampQuality(id);
};
const non = (at, texte, icone) => {
    toast(texte, icone);
    sfx('error');
    emit('shake', at);
    return false;
};
const safran = n => (state.seeds.saffron = (state.seeds.saffron || 0) + n);
const ouverte = id => lvOk(ITEMS[id]) && storyOk(ITEMS[id]) && !ITEMS[id].exotic;
export const maraCultures = () => Object.keys(ITEMS).filter(id => ITEMS[id].type === 'crop' && maraGroupe(id) && ouverte(id));
export const maraPanierable = id => !!maraGroupe(id) && ouverte(id) && !MARA_PAS_PANIER.includes(id);

// ---------------- la terre et la rotation ----------------
export const maraTerreOpen = () => des(MARA.terre);
export const maraTerre = i => (maraTerreOpen() && state.grid[i] ? (state.grid[i].te ?? MARA_TERRE_DEBUT) : MARA_TERRE_DEBUT);
export const maraSuiteDe = g => MARA_SUITE[(MARA_SUITE.indexOf(g) + 1) % MARA_SUITE.length];
// la terre après cette culture : la même famille la fatigue, une autre la rend riche, la bonne suite la rend noire
export function maraApres(te, avant, g) {
    if (!avant) return te;
    if (avant === g) return Math.max(0, te - 1);
    if (MARA_SUITE.includes(avant) && maraSuiteDe(avant) === g) return Math.min(4, te + 1);
    return te > 3 ? 3 : Math.min(3, te + 1);
}
export const maraVitesse = i => (maraFerme() && i >= 0 && i < 1000 ? (1 + maraRate() / 100) * MARA_TERRES[maraTerre(i)].speed : 1);
export const maraQualite = id => (des(MARA.jardin) && maraLune().groupes.includes(maraGroupe(id)) ? MARA_LUNE_QUALITE : 0);
// à la récolte d'une parcelle du champ : un légume de plus, une graine ancienne, et la terre qui change. Rend la récolte en plus.
export function maraRecolte(plot, id, gi) {
    const g = maraGroupe(id);
    if (!maraTerreOpen() || gi < 0 || !g) return 0;
    const te = maraTerre(gi);
    if (te >= 3) chercherGraine(id, plot.fa);
    plot.te = maraApres(te, plot.fa, g);
    plot.fa = g;
    return Math.random() < MARA_TERRES[te].extra ? 1 : 0;
}
// le compost remonte la terre d'un cran, sans dépasser la terre riche
export function maraCompost(plot, i) {
    if (!maraTerreOpen() || i < 0 || i >= 1000) return;
    const te = maraTerre(i);
    if (te < 3) plot.te = te + 1;
}
// le plan : une culture par famille ; une parcelle qui porte l'une d'elles passe toute seule à la suivante
export const maraPlanOpen = () => des(MARA.plan);
export const maraPlanPlein = () => mara().plan.ids.every(Boolean);
export function maraSuivante(id) {
    if (!maraPlanOpen() || !state.mara || !mara().plan.on || !maraPlanPlein()) return id;
    const l = mara().plan.ids,
        k = l.indexOf(id);
    return k < 0 ? id : l[(k + 1) % l.length];
}
export function maraPlanChoix(k, id) {
    if (!maraPlanOpen() || !MARA_SUITE[k] || maraGroupe(id) !== MARA_SUITE[k] || !ouverte(id)) return false;
    mara().plan.ids[k] = id;
    changed('farm');
    return true;
}
export function maraPlanBascule() {
    const P = mara().plan;
    if (!P.on && !maraPlanPlein()) return false;
    P.on = !P.on;
    if (P.on) state.settings.autoReplant = true; // sans replantation, le plan ne ferait rien
    changed('farm');
    return true;
}
export const maraTerresCompte = () => MARA_TERRES.map((_, te) => state.grid.filter((p, i) => p.isUnlocked && maraTerre(i) === te).length);

// ---------------- le jardin conservatoire ----------------
export const maraJardinOpen = () => des(MARA.jardin);
export const maraLune = () => MARA_LUNES[maraJour() % MARA_LUNES.length];
export const maraLa = id => !!mara().jardin.la[id];
export const maraCarre = id => MARA_CARRES.find(c => c.id === id) || MARA_CARRES[0];
export const maraCarreOuvert = c => des(c.lvl);
export const maraCarreFait = c => !!(state.mara && mara().jardin.faits[c.id]);
export const maraCarreN = c => (c.varietes ? mara().jardin.vars.length : c.ids.filter(maraLa).length);
export const maraCarreTot = c => c.varietes || c.ids.length;
export const maraCarrePlein = c => maraCarreN(c) >= maraCarreTot(c);
export const maraPlantees = () => Object.keys(mara().jardin.la).length + mara().jardin.vars.length;
export const maraTotal = () => MARA_CARRES.reduce((a, c) => a + maraCarreTot(c), 0);
export const maraFaits = () => MARA_CARRES.filter(maraCarreFait).length;
// chaque carré inauguré ajoute sa part ; tous ensemble : 25 %
export const maraGain = c => c.rate - (MARA_CARRES[MARA_CARRES.indexOf(c) - 1] || { rate: 0 }).rate;
export const maraRate = () => (maraFerme() && state.mara ? MARA_CARRES.filter(maraCarreFait).reduce((a, c) => a + maraGain(c), 0) : 0);
export const maraFini = () => maraFaits() === MARA_CARRES.length;
// une plante par jour ; si elle va avec la lune, une seconde (une seule fois)
export const maraReste = () => {
    if (!maraJardinOpen()) return 0;
    const J = mara().jardin;
    if (J.jour < maraJour()) return 1;
    return J.lune && J.n < 2 ? 1 : 0;
};
const compte = lune => {
    const J = mara().jardin,
        j = maraJour();
    if (J.jour < j) Object.assign(J, { jour: j, n: 1, lune });
    else J.n++;
};
export const maraPlantable = id => MARA_CARRES.some(c => c.ids.includes(id) && maraCarreOuvert(c)) && !maraLa(id);
export const maraAPlanter = () => maraReste() > 0 && MARA_CARRES.some(c => maraCarreOuvert(c) && !maraCarrePlein(c));
export const maraDefaut = () => MARA_CARRES.find(c => maraCarreOuvert(c) && !maraCarreFait(c)) || MARA_CARRES[MARA_CARRES.length - 1];
export function maraPlanter(id, at) {
    const c = MARA_CARRES.find(x => x.ids.includes(id));
    if (!c || !maraPlantable(id)) return false;
    if (!maraReste()) return non(at, 'Le jardin a eu sa plante du jour', ['ui', 'maraJardin']);
    if (inv(id) < c.qty) return non(at, `Il manque ${fmt(c.qty - inv(id))} ${ITEMS[id].name.toLowerCase()}`, ['item', id]);
    const lune = maraLune().groupes.includes(maraGroupe(id)),
        premiere = mara().jardin.jour < maraJour();
    prendre(id, c.qty);
    mara().jardin.la[id] = 1;
    compte(lune);
    sfx('plant');
    buzz(12);
    burst(at, 'leaf', 10);
    addXp(20 + state.level * 3, at);
    toast(lune && premiere ? 'C’est son jour : il vous reste le temps d’en planter une autre' : `${ITEMS[id].name} : une place au jardin`, ['item', id]);
    changed('farm');
    return true;
}
// les variétés du labo, pour le dernier carré : cinq plantes différentes
export const maraVarietes = () =>
    varieties().filter(v => ITEMS[v.base] && ITEMS[v.base].type === 'crop' && !mara().jardin.vars.some(x => x.id === v.id || x.base === v.base));
export const maraVarStock = id => (state.genetics.stock && state.genetics.stock[id]) || 0;
export function maraPlanterVar(id, at) {
    const c = MARA_CARRES.find(x => x.varietes),
        v = maraVarietes().find(x => x.id === id),
        J = mara().jardin;
    if (!v || !maraCarreOuvert(c) || maraCarrePlein(c)) return false;
    if (!maraReste()) return non(at, 'Le jardin a eu sa plante du jour', ['ui', 'maraJardin']);
    if (Math.min(maraVarStock(id), inv(v.base)) < c.qty) return non(at, `Il faut ${c.qty} ${varName(v).toLowerCase()}`, ['item', v.base]);
    takeVarUnits(id, c.qty);
    prendre(v.base, c.qty);
    // une copie : la variété peut quitter le labo, elle reste au jardin
    J.vars.push({ id, base: v.base, name: varName(v), g: JSON.parse(JSON.stringify(v.g)) });
    compte(maraLune().groupes.includes(maraGroupe(v.base)));
    sfx('plant');
    burst(at, 'sparkle', 12);
    toast(`${varName(v)} : une place au jardin`, ['item', v.base]);
    changed('farm');
    return true;
}
export const maraAInaugurer = () => (maraJardinOpen() ? MARA_CARRES.filter(c => maraCarreOuvert(c) && maraCarrePlein(c) && !maraCarreFait(c)) : []);
export function maraInaugurer(id, at) {
    const c = maraAInaugurer().find(x => x.id === id);
    if (!c) return false;
    if (state.money < c.coins) return non(at, 'Pas assez de pièces', ['ui', 'coin']);
    state.money -= c.coins;
    mara().jardin.faits[c.id] = 1;
    if (maraFini()) mara().jardin.gift = maraJour();
    addXp(60 + c.lvl * 12, at);
    sfx('level');
    buzz(40);
    burst(at, 'sparkle', 20);
    toast(`${c.name} : tout le champ pousse ${maraRate()} % plus vite`, ['ui', 'maraJardin']);
    changed('farm');
    return true;
}
export const maraCadeauJours = () => Math.max(0, MARA_FIN.jours - (maraJour() - mara().jardin.gift));
export const maraCadeau = () => maraJardinOpen() && maraFini() && !maraCadeauJours();
export function maraPrendreCadeau(at) {
    if (!maraCadeau()) return false;
    const id = pick(MARA_CARRES.flatMap(c => c.ids));
    mara().jardin.gift = maraJour();
    state.inventory[id] = inv(id) + MARA_FIN.qty;
    addQuality(id, 4, MARA_FIN.qty);
    safran(MARA_FIN.saffron);
    sfx('level');
    burst(at, 'sparkle', 14);
    toast(`Le jardin vous donne ${MARA_FIN.qty} ${ITEMS[id].name.toLowerCase()} de qualité diamant et ${MARA_FIN.saffron} bulbes de safran`, ['item', id]);
    changed('farm');
    return true;
}

// ---------------- les graines anciennes ----------------
export const maraGrainesOpen = () => des(MARA.graines);
export const maraTrouvee = id => !!(state.mara && mara().graines.la[id]);
export const maraTrouvees = () => MARA_ANCIENNES.filter(v => maraTrouvee(v.id)).length;
export const maraAncienneDe = base => MARA_ANCIENNES.find(v => v.base === base && maraTrouvee(v.id)) || null;
function chercherGraine(id, avant) {
    if (!maraGrainesOpen()) return;
    const v = MARA_ANCIENNES.find(x => x.base === id && x.apres === avant && x.saison === season().id);
    if (!v || maraTrouvee(v.id) || Math.random() >= MARA_CHANCE) return;
    mara().graines.la[v.id] = 1;
    sfx('level');
    buzz(30);
    toast(`Une graine ancienne dans la terre : ${v.name.toLowerCase()}`, ['ui', `mara_${v.id}`]);
}
export const maraPalier = () => MARA_PALIERS[mara().graines.tiers] || null;
export const maraPalierPret = () => maraGrainesOpen() && !!maraPalier() && maraTrouvees() >= maraPalier().n;
export function maraReclamer(at) {
    if (!maraPalierPret()) return false;
    const T = maraPalier();
    mara().graines.tiers++;
    earn(T.coins, at);
    safran(T.saffron);
    sfx('level');
    toast(`${T.n} graines anciennes : ${fmt(T.coins)} pièces et ${T.saffron} bulbes de safran`, ['ui', 'seedPack']);
    changed('farm');
    return true;
}

// ---------------- les paniers de saison ----------------
export const maraPanierOpen = () => des(MARA.paniers);
export const maraMotsOpen = () => des(MARA.mots);
export const maraPlaces = () => (mara().panier.char ? MARA_PANIER.charrette : MARA_PANIER.max);
export const maraCases = () => (mara().panier.grand ? MARA_PANIER.grandes : MARA_PANIER.cases);
const nouvelAbo = () => {
    const P = mara().panier,
        libre = MARA_ABONNES.filter(([v]) => !P.abos.some(a => a.v === v));
    if (libre.length) P.abos.push({ v: libre[0][0], joie: 2 });
    return libre.length ? libre[0][0] : null;
};
const nouveauMot = () => {
    const P = mara().panier;
    P.mot = maraMotsOpen() && P.abos.length ? { v: pick(P.abos).v, id: pick(maraCultures().filter(id => maraPanierable(id) && !P.avant.includes(id))) } : null;
};
// les premiers abonnés, et le petit mot de la tournée à venir
export function maraEnsurePanier() {
    const P = mara().panier;
    if (!maraPanierOpen()) return P;
    while (P.abos.length < MARA_PANIER.debut) nouvelAbo();
    if (maraMotsOpen() && (!P.mot || !P.abos.some(a => a.v === P.mot.v))) nouveauMot();
    while (P.cases.length < maraCases()) P.cases.push(null);
    return P;
}
export const maraParCase = () => mara().panier.abos.length * MARA_PANIER.part;
export const maraPartir = () => maraPanierOpen() && now() >= mara().panier.next;
export function maraMettre(k, id) {
    const P = maraEnsurePanier();
    if (k < 0 || k >= maraCases() || (id && (!maraPanierable(id) || P.cases.includes(id)))) return false;
    P.cases[k] = id || null;
    return true;
}
export const maraVider = () => (mara().panier.cases = mara().panier.cases.map(() => null));
const belle = id => (inv(id) ? Math.min(1, qCount(state.quality[id] || {}) / inv(id)) : 0);
// ce que vaut le panier pour tout le monde : quatre notes de 0 à 1
export function maraNotes(cases = mara().panier.cases) {
    const l = cases.filter(Boolean);
    if (!l.length) return null;
    const part = f => l.filter(f).length / l.length;
    return {
        familles: Math.min(1, new Set(l.map(maraGroupe)).size / 4),
        saison: part(id => (ITEMS[id].seasons || []).length === 0 || ITEMS[id].seasons.includes(season().id)),
        nouveau: part(id => !mara().panier.avant.includes(id)),
        beaute: l.reduce((a, id) => a + belle(id), 0) / l.length,
    };
}
export function maraAvis(abo, cases = mara().panier.cases) {
    const N = maraNotes(cases);
    if (!N) return 0;
    const [, aime, boude] = MARA_ABONNES.find(x => x[0] === abo.v),
        l = cases.filter(Boolean),
        a = g => l.some(id => maraGroupe(id) === g);
    const mot = mara().panier.mot;
    return Math.max(
        0,
        Math.min(
            1,
            0.35 * N.familles + 0.3 * N.saison + 0.15 * N.nouveau + 0.1 * N.beaute + (a(aime) ? 0.12 : 0) - (a(boude) ? 0.1 : 0) + (l.some(maraAncienneDe) ? 0.08 : 0) + (mot && mot.v === abo.v && l.includes(mot.id) ? 0.3 : 0),
        ),
    );
}
export function maraPanierBloque() {
    const P = maraEnsurePanier(),
        n = maraParCase();
    if (P.cases.slice(0, maraCases()).some(x => !x)) return 'Remplissez toutes les cases.';
    const m = P.cases.find(id => inv(id) < n);
    if (m) return `Il manque ${fmt(n - inv(m))} ${ITEMS[m].name.toLowerCase()}.`;
    return maraPartir() ? '' : 'La prochaine tournée n’est pas encore partie.';
}
const valeur = cases => cases.filter(Boolean).reduce((a, id) => a + ITEMS[id].sell * MARA_PANIER.part, 0);
export const maraPaie = (abo, cases = mara().panier.cases) => {
    const mot = mara().panier.mot,
        voeu = mot && mot.v === abo.v && cases.includes(mot.id);
    return Math.round((valeur(cases) * MARA_PANIER.pay * (0.7 + 0.6 * maraAvis(abo, cases)) * (1 + abo.joie * 0.04) * (voeu ? 1.5 : 1)) / 5) * 5;
};
export function maraLivrer(at) {
    const pb = maraPanierOpen() ? maraPanierBloque() : 'non';
    if (pb) return maraPanierOpen() ? non(at, pb, ['ui', 'maraPanier']) : false;
    const P = mara().panier,
        n = maraParCase(),
        cases = [...P.cases];
    const avis = P.abos.map(a => ({ v: a.v, note: maraAvis(a), coins: maraPaie(a) }));
    cases.forEach(id => prendre(id, n));
    let total = 0;
    P.abos.forEach((a, k) => {
        const x = avis[k];
        total += x.coins;
        x.d = x.note >= 0.8 ? 1 : x.note >= 0.6 ? 0 : -1;
        a.joie = Math.min(MARA_PANIER.joie, a.joie + x.d);
    });
    const partis = P.abos.filter(a => a.joie < 0).map(a => a.v);
    P.abos = P.abos.filter(a => a.joie >= 0);
    const moyenne = avis.reduce((a, x) => a + x.note, 0) / avis.length;
    let venu = null;
    if (moyenne >= 0.75 && P.abos.length < maraPlaces()) venu = nouvelAbo();
    P.bilan = { avis, total, moyenne, partis, venu };
    P.avant = cases;
    P.cases = cases.map(() => null);
    P.next = now() + MARA_PANIER.every * 1000;
    P.livres += avis.length;
    P.mot = null;
    maraEnsurePanier();
    state.stats.paniers = (state.stats.paniers || 0) + avis.length;
    earn(total, at);
    addXp(80 + state.level * 6, at);
    sfx('coin');
    buzz(20);
    burst(at, 'sparkle', 14);
    changed('farm');
    return true;
}
// le grand panier et la charrette
export const maraAchatOpen = k => (k === 'grand' ? des(MARA.grand) : des(MARA.charrette)) && !mara().panier[k];
export function maraAcheter(k, at) {
    if (!['grand', 'char'].includes(k) || !maraAchatOpen(k)) return false;
    const { coins, ...need } = MARA_PANIER[k];
    if (state.money < coins || Object.keys(need).some(id => inv(id) < need[id])) return non(at, 'Il manque de quoi le construire', ['ui', 'maraPanier']);
    state.money -= coins;
    for (const id in need) prendre(id, need[id]);
    mara().panier[k] = true;
    maraEnsurePanier();
    sfx('level');
    burst(at, 'sparkle', 14);
    changed('farm');
    return true;
}
export const maraTourneePrete = () => maraPanierOpen() && maraPartir();

// ---------------- les visites du jardin ----------------
export const maraVisiteOpen = () => des(MARA.visites);
export const maraVisiteLa = () => maraVisiteOpen() && maraPlantees() >= MARA_VISITE.plantes && now() >= mara().visite.next;
// une question : une bonne plante du jardin parmi quatre, les trois autres ne conviennent pas
function question() {
    const la = Object.keys(mara().jardin.la);
    const genres = melange(['saison', 'famille', 'voisine']);
    for (const genre of genres) {
        const essais =
            genre === 'saison'
                ? SEASONS.map(s => [`Laquelle est de saison ${s.id === 'printemps' ? 'au printemps' : `en ${s.name.toLowerCase()}`} ?`, id => (ITEMS[id].seasons || []).includes(s.id)])
                : genre === 'famille'
                  ? Object.entries(MARA_GROUPES).map(([g, x]) => [`Laquelle est ${x.un} ?`, id => maraGroupe(id) === g])
                  : la.map(o => [`Laquelle aide ${ITEMS[o].name.toLowerCase()} quand elles se touchent ?`, id => id !== o && amies(id, o), id => id === o || amies(id, o) || genees(id, o)]);
        for (const [t, ok, exclue] of melange(essais)) {
            const oui = la.filter(ok),
                nons = la.filter(id => !(exclue || ok)(id));
            if (!oui.length || nons.length < 3) continue;
            const bonne = pick(oui);
            return { t, bonne, choix: melange([bonne, ...melange(nons).slice(0, 3)]) };
        }
    }
    return null;
}
const lien = (a, x, y) => (a.a.includes(x) && (a.b === '*' || a.b.includes(y))) || (a.to === 'both' && a.a.includes(y) && a.b.includes(x));
const amies = (x, y) => ASSOCS.some(a => !isBad(a) && lien(a, x, y));
const genees = (x, y) => ASSOCS.some(a => isBad(a) && (lien(a, x, y) || lien(a, y, x)));
export function maraVisite() {
    const V = mara().visite;
    if (maraVisiteLa() && !V.q) Object.assign(V, { qui: pick(MARA_ABONNES)[0], q: question(), i: 0, bon: 0, rep: null });
    return V;
}
export function maraRepondre(id, at) {
    const V = mara().visite;
    if (!maraVisiteLa() || !V.q || V.rep || !V.q.choix.includes(id)) return false;
    V.rep = id;
    const ok = id === V.q.bonne;
    if (ok) {
        V.bon++;
        earn(MARA_VISITE.coins(state.level, maraPlantees()), at);
        burst(at, 'sparkle', 10);
    }
    sfx(ok ? 'coin' : 'error');
    changed('farm');
    return true;
}
export function maraSuiteVisite(at) {
    const V = mara().visite;
    if (!V.rep) return false;
    V.i++;
    V.rep = null;
    V.q = V.i < MARA_VISITE.questions ? question() : null;
    if (!V.q) {
        V.next = now() + MARA_VISITE.every * 1000;
        V.fin = { qui: V.qui, bon: V.bon };
        if (V.bon === MARA_VISITE.questions) {
            safran(3);
            toast('Trois bonnes réponses : trois bulbes de safran en cadeau', ['seed', 'saffron']);
        }
        addXp(40 + V.bon * state.level * 3, at);
    }
    changed('farm');
    return true;
}
