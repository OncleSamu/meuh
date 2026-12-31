// La ferme du vigneron : le millésime fait jour après jour, les visites de cave, le foudre du siècle,
// le classement des grands crus et l'appellation. Tout est dans state.vigno, et n'existe que dans cette ferme.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt } from '../core/format.js';
import { emit, toast, sfx, buzz, burst } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { WINE_FAMILY_BY_ID, WINE_VESSEL_BY_ID, HARVEST_STAGE_BY_ID, VINE_TERROIR_BY_ID, VINE_AGES } from '../data/domwine.js';
import {
    VIGNO, VIGNO_JOURS, VIGNO_TRAITS, VIGNO_TEMPS, VIGNO_FORCE, VIGNO_GARDES, VIGNO_VISITES, VIGNO_ENVIES, VIGNO_LIVRE, VIGNO_LIVRE_PAY,
    VIGNO_COUCHE, VIGNO_COUCHES, VIGNO_COUCHE_VAL, VIGNO_FIN_VAL, VIGNO_SIECLE, VIGNO_MAISONS, VIGNO_PRIX, VIGNO_DEFI, VIGNO_AOC,
} from '../data/vignoferme.js'; // prettier-ignore
import { earn, spend, addXp } from './player.js';
import { clampQuality } from './farm.js';
import { addFriendship } from './village.js';
import { ensureDomWine, domWineOf, domWineStock, domWinePrice, domWineQual, myDomWines, takeDomWineUnitsForUse, vineAgeOf } from './domwine.js';

export const vignoFerme = () => state.ferme === 'vigneron';
const des = lvl => vignoFerme() && state.level >= lvl;
export function vigno() {
    const V = (state.vigno ||= {});
    V.jours ||= []; // les marques du millésime en cours
    V.mils ||= []; // les millésimes baptisés, le dernier est au chai
    V.genres ||= {}; // les sortes de millésimes déjà connues
    V.last ||= 0;
    V.num ||= 0;
    V.vis ||= { list: [], next: 0, livre: 0, tiers: 0, grande: 0, total: 0 };
    V.foudre ||= { l: [], tire: 0 };
    V.rang ||= { place: VIGNO_MAISONS.length + 1, last: 0, def: 0, hist: null };
    V.aoc ||= { name: '', r: {}, at: 0 };
    return V;
}
const today = () => Math.floor((now() / 60000 - new Date(now()).getTimezoneOffset()) / 1440); // le jour du téléphone
const pick = l => l[Math.floor(Math.random() * l.length)];
const fini = (at, son, n) => {
    sfx(son);
    burst(at, son === 'level' ? 'gold' : 'sparkle', n);
    emit('domWine');
};
const non = (msg, icon = ['ui', 'domWine']) => {
    sfx('error');
    toast(msg, icon);
    return false;
};
// vendre, présenter ou verser des bouteilles : elles quittent le caveau et comptent comme vendues
function sortir(cid, n) {
    if (!takeDomWineUnitsForUse(cid, n)) return false;
    const D = ensureDomWine();
    D.sold = (D.sold || 0) + n;
    state.stats.domWineSold = (state.stats.domWineSold || 0) + n;
    return true;
}
const encaisser = (n, at) => {
    earn(n, at);
    state.income.domwine = (state.income.domwine || 0) + n;
};

// ---------------- le millésime ----------------
export const vignoMilOpen = () => des(VIGNO.mil);
// un temps par jour, le même pour tous les téléphones : les huit temps, battus comme des cartes tous les huit jours
const semer = k => Math.abs(Math.sin(k * 12.9898 + 4.1) * 43758.5453) % 1;
function battre(b) {
    const l = VIGNO_TEMPS.map((T, k) => [semer(b * 8 + k), T]).sort((x, y) => x[0] - y[0]);
    return l.map(x => x[1]);
}
export function vignoTemps(d = today()) {
    const n = VIGNO_TEMPS.length,
        b = Math.floor(d / n),
        l = battre(b);
    if (l[0] === battre(b - 1).at(-1)) [l[0], l[1]] = [l[1], l[0]]; // jamais deux jours de suite le même
    return l[d % n];
}
export const vignoDemain = () => vignoTemps(today() + 1);
export const vignoFait = () => vigno().last >= today();
export const vignoPlein = () => vigno().jours.length >= VIGNO_JOURS;
export const vignoAttend = () => vignoMilOpen() && !vignoFait() && !vignoPlein();
export const vignoBapteme = () => vignoMilOpen() && vignoPlein();
export function vignoGeste(i, at) {
    const G = vignoTemps().gestes[i];
    if (!G || !vignoAttend()) return false;
    for (const [id, n] of Object.entries(G.cost || {})) if ((state.inventory[id] || 0) < n) return non(`Il manque ${n - (state.inventory[id] || 0)} ${ITEMS[id].name.toLowerCase()}`, ['item', id]);
    for (const [id, n] of Object.entries(G.cost || {})) {
        state.inventory[id] -= n;
        clampQuality(id);
    }
    const V = vigno();
    V.jours.push(G.trait);
    V.last = today();
    addXp(10 + state.level * 2, at);
    buzz(12);
    toast(`${VIGNO_TRAITS[G.trait].name} : le millésime s’en souviendra`, VIGNO_TRAITS[G.trait].icon);
    fini(at, 'harvest', 8);
    return true;
}
// ce que donnent cinq marques : la robe favorisée et la force
export function vignoProfil(jours) {
    const n = {};
    for (const t of jours) n[t] = (n[t] || 0) + 1;
    const [t, max] = Object.entries(n).sort((a, b) => b[1] - a[1])[0] || [null, 0];
    const force = Math.max(2, Math.min(5, max)),
        F = VIGNO_FORCE[force],
        eq = force < 3;
    return {
        force,
        trait: eq ? null : t,
        mult: F.mult,
        name: F.name(t && VIGNO_TRAITS[t].nom),
        fav: eq ? Object.values(VIGNO_TRAITS).flatMap(x => x.fams) : VIGNO_TRAITS[t].fams,
        genre: eq ? 'eq' : t + force,
    };
}
export const vignoPrime = force => Math.round((VIGNO_FORCE[force].prix * (20 + state.level * state.level)) / 2500) * 50;
export function vignoBaptiser(at) {
    if (!vignoBapteme()) return false;
    const V = vigno(),
        p = vignoProfil(V.jours);
    V.num++;
    V.mils.push({ n: V.num, j: V.jours });
    while (V.mils.length > VIGNO_GARDES) V.mils.shift();
    V.jours = [];
    const neuf = !V.genres[p.genre];
    V.genres[p.genre] = (V.genres[p.genre] || 0) + 1;
    addXp(40 + state.level * 8, at);
    if (neuf) {
        const prime = vignoPrime(p.force);
        earn(prime, at);
        toast(`${p.name}, une première : ${fmt(prime)} pièces`, ['ui', 'vignoFruit']);
    } else toast(`${p.name} : il est au chai`, ['ui', 'vignoFruit']);
    fini(at, 'level', 14);
    return true;
}
// le millésime au chai, ou rien tant qu'aucun n'est baptisé
export function vignoMil() {
    const m = vignoFerme() && state.vigno && state.vigno.mils && state.vigno.mils.at(-1);
    return m ? { n: m.n, ...vignoProfil(m.j) } : null;
}
// la même chose, telle que le chai lit le temps de l'année
export function vignoAnnee() {
    const m = vignoMil();
    return m && { id: 'mil' + m.n, name: `${m.name} (n° ${m.n})`, desc: 'Le millésime que vous avez mené dans vos vignes.', fav: m.fav, mult: m.mult };
}
export const vignoMarque = () => {
    const m = vignoMil();
    return m ? { n: m.n, name: m.name, force: m.force, trait: m.trait, fav: m.fav } : null;
};

// ---------------- la valeur des vins : le foudre et l'appellation ----------------
export const vignoCouches = () => (vignoFerme() && state.vigno && state.vigno.foudre ? state.vigno.foudre.l.length : 0);
export const vignoFoudreVal = () => (vignoCouches() >= VIGNO_COUCHES.length ? VIGNO_FIN_VAL : vignoCouches() * VIGNO_COUCHE_VAL);
export const vignoAocOpen = () => des(VIGNO.aoc);
export const vignoAocRegles = () => (vignoAocOpen() ? Object.entries(vigno().aoc.r).filter(([, v]) => v) : []);
export const vignoAocNom = () => vigno().aoc.name || 'Coteaux de la ferme';
const terroirDe = c => {
    const b = [...(c.blend || [])].sort((x, y) => y.pct - x.pct)[0];
    return b && b.src.startsWith('t:') ? b.src.slice(2) : null;
};
export const vignoSuit = c => {
    const r = vignoAocRegles();
    return r.length > 0 && r.every(([k, v]) => (k === 'terroir' ? terroirDe(c) : c[k]) === v);
};
export const vignoMult = c => (vignoFerme() ? (1 + vignoFoudreVal()) * (vignoSuit(c) ? 1 + VIGNO_AOC.bonus[vignoAocRegles().length] : 1) : 1);
const REGLES = { family: WINE_FAMILY_BY_ID, terroir: VINE_TERROIR_BY_ID, vessel: WINE_VESSEL_BY_ID, harvest: HARVEST_STAGE_BY_ID };
export const vignoAocReste = () => (vigno().aoc.at ? Math.max(0, VIGNO_AOC.jours - (today() - vigno().aoc.at)) : 0);
// déposer la règle : la première fois quand on veut, puis une fois par semaine
export function vignoAocDeposer(r, at) {
    if (!vignoAocOpen() || vignoAocReste()) return false;
    const ok = Object.fromEntries(Object.entries(r).filter(([k, v]) => REGLES[k] && REGLES[k][v]));
    if (!Object.keys(ok).length) return non('Choisissez au moins une règle.');
    const A = vigno().aoc;
    A.r = ok;
    A.at = today();
    toast(`Appellation ${vignoAocNom()} : la règle est déposée`, ['ui', 'vignoSceau']);
    fini(at, 'level', 14);
    return true;
}
export function vignoAocRenommer(n) {
    n = String(n || '').trim().slice(0, 24);
    if (!n) return false;
    vigno().aoc.name = n;
    emit('domWine');
    return true;
}

// ---------------- les visites de cave ----------------
export const vignoVisitesOpen = () => des(VIGNO.visites);
export const vignoGrandeOpen = () => des(VIGNO.grande);
export const vignoGrandeReste = () => (vigno().vis.grande ? Math.max(0, VIGNO_VISITES.grande.wait - (today() - vigno().vis.grande)) : 0);
export function vignoGroupes() {
    const S = vigno().vis;
    if (!vignoVisitesOpen()) return S.list;
    if (!S.next) S.next = now();
    while (S.list.length < VIGNO_VISITES.max && now() >= S.next) {
        S.list.push({
            id: ++S.total,
            who: pick(VIGNO_VISITES.who.filter(w => !S.list.some(v => v.who === w))),
            envie: pick(VIGNO_ENVIES.filter(e => !S.list.some(v => v.envie === e.id))).id,
        });
        S.next = Math.max(S.next + VIGNO_VISITES.every * 1000, now() - VIGNO_VISITES.every * 1000);
    }
    return S.list;
}
// la grande dégustation change d'envie chaque semaine
export const vignoGrandeEnvie = () => VIGNO_ENVIES[Math.floor(today() / 7) % VIGNO_ENVIES.length].id;
export const vignoVisiteN = id => (id === 'grande' ? VIGNO_VISITES.grande.n : VIGNO_VISITES.n);
export const vignoEnvieDe = id => (id === 'grande' ? vignoGrandeEnvie() : (vigno().vis.list.find(v => v.id === +id) || {}).envie);
const axe = (c, k) => (c.axes && c.axes[k]) || 1;
// de 1 à 13 : le corps et le bois en donnent, la fraîcheur en retire
export const vignoPuissance = c => axe(c, 'body') + axe(c, 'oak') - axe(c, 'fresh') + 4;
export function vignoCombler(envie, l) {
    const tous = f => l.every(f),
        fin = l.at(-1);
    switch (envie) {
        case 'robes':
            return new Set(l.map(c => c.family)).size === l.length;
        case 'terroir':
            return !!terroirDe(l[0]) && tous(c => terroirDe(c) === terroirDe(l[0]));
        case 'bois':
            return tous(c => axe(c, 'oak') >= 3);
        case 'frais':
            return tous(c => axe(c, 'fresh') >= 3);
        case 'fruit':
            return tous(c => axe(c, 'fruit') >= 3);
        case 'bulles':
            return fin.family === 'champagne';
        case 'doux':
            return fin.family === 'sweet';
        case 'cru':
            return l.some(c => c.classic);
        default:
            return new Set(l.map(c => (c.mil ? c.mil.n : 0))).size >= 2;
    }
}
// les cœurs d'une dégustation : un par verre servi dans le bon ordre, deux pour l'envie, un pour la variété
export function vignoDeguster(id, cids) {
    const n = vignoVisiteN(id),
        envie = vignoEnvieDe(id),
        l = cids.map(domWineOf);
    if (!envie || cids.length !== n || l.some(c => !c) || new Set(cids).size !== n) return null;
    const ordre = l.slice(1).filter((c, i) => vignoPuissance(c) >= vignoPuissance(l[i])).length;
    const voeu = vignoCombler(envie, l),
        varie = new Set(l.map(c => c.family)).size >= (n > 3 ? 3 : 2);
    const coeurs = ordre + (voeu ? 2 : 0) + (varie ? 1 : 0);
    const S = vigno().vis,
        V = VIGNO_VISITES;
    const mult = (V.base + (id === 'grande' ? V.grande.per : V.per) * coeurs) * (1 + VIGNO_LIVRE_PAY * S.tiers);
    const paie = Math.round((cids.reduce((a, c) => a + domWinePrice(c), 0) * mult) / 5) * 5;
    return { ordre, voeu, varie, coeurs, max: n + 2, paie };
}
export function vignoServir(id, cids, at) {
    const S = vigno().vis,
        grande = id === 'grande',
        v = grande ? null : S.list.find(x => x.id === +id);
    if (grande ? !vignoGrandeOpen() || vignoGrandeReste() : !v) return false;
    const r = vignoDeguster(id, cids);
    if (!r || cids.some(c => domWineStock(c) < 1)) return false;
    for (const c of cids) sortir(c, 1);
    if (grande) S.grande = today();
    else {
        S.list = S.list.filter(x => x !== v);
        if (S.next < now()) S.next = now() + VIGNO_VISITES.every * 1000;
        addFriendship(v.who, r.coeurs >= 4 ? 2 : 1);
    }
    S.livre += r.coeurs * (grande ? 2 : 1);
    encaisser(r.paie, at);
    addXp(60 + state.level * (grande ? 12 : 5), at);
    toast(`${r.coeurs} cœur${r.coeurs > 1 ? 's' : ''} sur ${r.max} : ${fmt(r.paie)} pièces`, ['ui', 'heart']);
    fini(at, r.coeurs === r.max ? 'level' : 'coin', 12);
    return r;
}
export function vignoPasser(id) {
    const S = vigno().vis,
        n = S.list.length;
    S.list = S.list.filter(v => v.id !== +id);
    if (S.list.length === n) return false;
    if (S.next < now()) S.next = now() + VIGNO_VISITES.every * 1000;
    emit('domWine');
    return true;
}
export const vignoEnReserve = () => myDomWines().filter(c => domWineStock(c.id) > 0);
export const vignoVisitesPretes = () => (vignoVisitesOpen() && vignoEnReserve().length >= VIGNO_VISITES.n ? vignoGroupes().length : 0);
export const vignoGrandePrete = () => vignoGrandeOpen() && !vignoGrandeReste() && vignoEnReserve().length >= VIGNO_VISITES.grande.n;
export const vignoPalier = () => VIGNO_LIVRE[vigno().vis.tiers] || null;
export const vignoLivrePret = () => vignoVisitesOpen() && !!vignoPalier() && vigno().vis.livre >= vignoPalier().n;
export function vignoLivre(at) {
    if (!vignoLivrePret()) return false;
    const T = vignoPalier();
    vigno().vis.tiers++;
    earn(T.coins, at);
    if (T.rubans) state.prestige.rubans = (state.prestige.rubans || 0) + T.rubans;
    toast(`Livre d’or : ${fmt(T.coins)} pièces${T.rubans ? ` et ${T.rubans} ruban${T.rubans > 1 ? 's' : ''}` : ''}`, ['ui', 'book']);
    fini(at, 'level', 14);
    return true;
}

// ---------------- le foudre du siècle ----------------
export const vignoFoudreOpen = () => des(VIGNO.foudre);
export const vignoCouche = () => VIGNO_COUCHES[vignoCouches()] || null;
// ce qui empêche ce vin d'entrer dans la prochaine couche, ou vide
export function vignoRefus(c) {
    const N = vignoCouche(),
        haut = vigno().foudre.l.at(-1);
    if (!N || !c) return 'Le foudre est plein.';
    if (c.siecle) return 'Il en vient déjà.';
    if (!c.mil) return 'Mis en cuve avant votre premier millésime.';
    if (haut && c.mil.n <= haut.n) return `Il faut un millésime plus récent que le n° ${haut.n}.`;
    if (N.force && c.mil.force < N.force) return 'Il faut un vin de Grand millésime.';
    if ((c.stars || 1) < N.stars) return N.stars > 2 ? 'Il faut 3 étoiles, comme en a tout Grand Cru.' : `Il faut ${N.stars} étoiles.`;
    if (domWineStock(c.id) < VIGNO_COUCHE) return `${domWineStock(c.id)} bouteille${domWineStock(c.id) > 1 ? 's' : ''} sur ${VIGNO_COUCHE}.`;
    return '';
}
export const vignoPourFoudre = () => vignoEnReserve().filter(c => !vignoRefus(c));
export const vignoCouchePrete = () => vignoFoudreOpen() && !!vignoCouche() && state.level >= vignoCouche().lvl && state.money >= vignoCouche().coins && vignoPourFoudre().length > 0;
export function vignoVerser(cid, at) {
    const N = vignoCouche(),
        c = domWineOf(cid);
    if (!vignoFoudreOpen() || !N || state.level < N.lvl || vignoRefus(c)) return false;
    if (state.money < N.coins) return non('Pas assez de pièces', ['ui', 'coin']);
    if (!takeDomWineUnitsForUse(cid, VIGNO_COUCHE)) return false;
    spend(N.coins);
    const V = vigno().foudre;
    V.l.push({ n: c.mil.n, name: c.name, mil: c.mil.name, fam: c.family });
    addXp(100 + N.lvl * 14, at);
    buzz(30);
    if (V.l.length >= VIGNO_COUCHES.length) {
        V.tire = today() - VIGNO_SIECLE.jours; // la première tirée n'attend pas
        toast('Le foudre du siècle est plein. La Cuvée du siècle vous attend !', ['ui', 'vignoFoudre']);
    } else toast(`Couche ${V.l.length} sur ${VIGNO_COUCHES.length} : tous vos vins valent ${String(vignoFoudreVal() * 100).slice(0, 4).replace('.', ',')} % de plus`, ['ui', 'vignoFoudre']);
    fini(at, 'level', 20);
    return true;
}
export const vignoSiecleReste = () => Math.max(0, VIGNO_SIECLE.jours - (today() - vigno().foudre.tire));
export const vignoSieclePret = () => vignoFoudreOpen() && !vignoCouche() && !vignoSiecleReste();
export const VIGNO_CUVEE = {
    id: 'siecle', siecle: true, sig: 'siecle', name: 'Cuvée du siècle', family: 'red', blend: [{ src: 't:volcan', pct: 100 }], harvest: 'tardive', touch: null, method: 'maceration', vessel: 'foudre', toast: 'strong',
    bottle: 'magnum', glass: 'noir', seal: 'cireOr', labelShape: 'ecusson', paper: 'velours', crest: 'couronne', yearFmt: 'an', customYear: 'An 100',
    axes: { body: 5, fruit: 5, fresh: 5, oak: 5 }, harmony: 100, stars: 3, classic: null, batch: VIGNO_SIECLE.n, timeSec: 0,
}; // prettier-ignore
export function vignoTirer(at) {
    if (!vignoSieclePret()) return false;
    const D = ensureDomWine();
    D.creations.siecle ||= { ...VIGNO_CUVEE, year: 1 };
    D.creations.siecle.unitPrice = VIGNO_SIECLE.prix;
    D.creations.siecle.mil ||= vignoMarque();
    D.stock.siecle = (D.stock.siecle || 0) + VIGNO_SIECLE.n;
    D.q.siecle ||= [0, 0, 0, 0, 0];
    D.q.siecle[4] += VIGNO_SIECLE.n;
    D.total += VIGNO_SIECLE.n;
    vigno().foudre.tire = today();
    toast(`${VIGNO_SIECLE.n} magnums de Cuvée du siècle rejoignent votre caveau`, ['ui', 'vignoFoudre']);
    fini(at, 'level', 20);
    return true;
}

// ---------------- le classement des grands crus ----------------
export const vignoRangOpen = () => des(VIGNO.rang);
// la note d'une bouteille, et d'où elle vient
export function vignoNote(c) {
    const age = blend => {
        const D = ensureDomWine();
        return blend.reduce((a, b) => a + (b.src.startsWith('t:') ? VINE_AGES.indexOf(vineAgeOf((D.plots[b.src.slice(2)] || {}).harvests || 0)) * 2 : 3) * b.pct, 0) / 100;
    };
    const l = [
        ['Harmonie', c.harmony * 0.45],
        ['Qualité', domWineQual(c.id) * 5],
        ['Soutirage', c.cared ? 4 : 0],
        ['Âge des vignes', age(c.blend || [])],
        ['Millésime', c.mil && c.mil.fav.includes(c.family) ? { 2: 3, 3: 5, 4: 7, 5: 10 }[c.mil.force] : 0],
        ['Fût', { amphora: 4, foudre: 6, oak: 2, acacia: 2 }[c.vessel] || 0],
        ['Grand Cru', c.classic || c.siecle ? 8 : 0],
        ['Assemblage', (c.blend || []).length > 1 ? 3 : 0],
    ].map(([n, x]) => [n, Math.round(x)]);
    return { note: Math.min(100, l.reduce((a, x) => a + x[1], 0)), l };
}
const hasard = (k, n) => Math.floor((Math.abs(Math.sin(k * 78.233 + 1.7) * 43758.5453) % 1) * n);
// la maison à battre : celle du dessus, ou le prétendant de la semaine quand on est premier
export function vignoRival() {
    const p = vigno().rang.place;
    if (p > 1) return VIGNO_MAISONS[VIGNO_MAISONS.length + 1 - p];
    const sem = Math.floor(today() / VIGNO_DEFI.jours),
        M = VIGNO_MAISONS[hasard(sem, VIGNO_MAISONS.length)],
        [a, b] = VIGNO_DEFI.note;
    return { ...M, note: a + hasard(sem + 50, b - a + 1) };
}
export const vignoRangFait = () => {
    const R = vigno().rang;
    return R.place > 1 ? R.last >= today() : R.last >= today() || R.def >= Math.floor(today() / VIGNO_DEFI.jours);
};
export const vignoCandidats = () => vignoEnReserve().filter(c => c.family === vignoRival().fam);
export const vignoRangPret = () => vignoRangOpen() && !vignoRangFait() && vignoCandidats().some(c => vignoNote(c).note >= vignoRival().note);
export function vignoConcourir(cid, at) {
    const c = domWineOf(cid),
        R = vigno().rang,
        M = vignoRival();
    if (!vignoRangOpen() || vignoRangFait() || !c || c.family !== M.fam || domWineStock(cid) < 1) return false;
    const { note } = vignoNote(c),
        gagne = note >= M.note,
        prem = R.place === 1;
    if (!sortir(cid, 1)) return false;
    R.last = today();
    R.hist = { nom: c.name, note, rival: M.name, sa: M.note, gagne };
    if (gagne) {
        if (prem) R.def = Math.floor(today() / VIGNO_DEFI.jours);
        else R.place--;
        const p = prem ? VIGNO_DEFI.coins : VIGNO_PRIX(R.place);
        R.hist.coins = p;
        earn(p, at);
        toast(prem ? `Première place gardée : ${fmt(p)} pièces` : `${R.place === 1 ? 'Premier' : `${R.place}e`} du classement : ${fmt(p)} pièces`, ['ui', 'trophy']);
    } else toast(`${note} contre ${M.note} : ${M.name} garde sa place`, ['ui', 'trophy']);
    addXp(80 + state.level * (gagne ? 10 : 4), at);
    fini(at, gagne ? 'level' : 'pop', gagne ? 16 : 4);
    return { gagne, note };
}

// ce qui attend dans chaque volet
export const vignoPret = () => ({
    vigne: vignoBapteme() ? 1 : 0,
    crus: vignoVisitesPretes() + (vignoGrandePrete() ? 1 : 0) + (vignoLivrePret() ? 1 : 0) + (vignoCouchePrete() ? 1 : 0) + (vignoSieclePret() ? 1 : 0) + (vignoRangPret() ? 1 : 0),
});
