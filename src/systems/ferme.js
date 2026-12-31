// La ferme de métier : pose sur les tables du jeu les réglages de data/fermes.js (niveaux, prix, chantiers, lieux absents).
// Tous les systèmes lisent ces tables : un lieu absent est un lieu dont le niveau n'arrive jamais (HORS).
// Chaque changement est noté et se défait : la ferme entière retrouve toujours ses tables d'origine.
import { state } from '../core/state.js';
import { maFerme, lieuLa, HORS, AVANCES } from '../core/ferme.js';
import { FERMES, MACHINES_METIER, CHANTIERS } from '../data/fermes.js';
import { ITEMS } from '../data/items.js';
import { MACHINES, RECIPES } from '../data/machines.js';
import { ANIMALS } from '../data/animals.js';
import { itemKind } from '../data/paquets.js';
import { METIERS } from '../data/metiers.js';
import { CHAPTERS, CHAPTER_ORDER, PROJECTS, setNEIGHBOR_LVL } from '../data/village.js';
import { STEPS } from '../data/niveaux.js';
import { VINE_TERROIR_BY_ID, setDOMWINE_LVL } from '../data/domwine.js';
import { setCAVE_LVL } from '../data/cave.js';
import { ABBEY, MEAD, CIDER, SAKE } from '../data/abbey.js';
import { setHARAS_LVL } from '../data/haras.js';
import { setPERFUME_LVL, HEAD_NOTES, HEART_NOTES, BASE_NOTES, ALL_NOTE_IDS } from '../data/perfume.js';
import { setEPICERIE_LVL, EPICERIE_KINDS, EPICERIE_ING_IDS, EPICERIE_CLASSICS, EPICERIE_CARNET } from '../data/epicerie.js';
import { setMUSEUM_LVL } from '../data/museum.js';
import { setFROMAGE_LVL, FROMAGE_RINDS, FROMAGE_RIND_BY_ID, FROMAGE_CLASSICS, FROMAGE_BOOK_TIERS } from '../data/fromagerie.js';
import { ARMAND, CARGO, NMARKET, VAULT, setCONTRACT_LVL, setCONTEST_LVL } from '../data/commerce.js';
import { setCONF_LVL } from '../data/confiserie.js';
import { setCHAMPI_LVL, CHAMPI_BY_ID, CHAMPI_UPGRADES } from '../data/champi.js';
import { setTABLE_LVL, TABLE_SLOTS, TABLE_THEMES } from '../data/table.js';
import { setPRESTIGE_BOX_LVL } from '../data/maison.js';
import { setCOMP_LVL } from '../data/companions.js';
import { setPAT_LVL, PAT_SHAPES, PAT_CREAMS, PAT_CLASSICS, PAT_BOOK_TIERS } from '../data/patisserie.js';
import { COMICE, FAIR, ROBEBOOK, setASSOC_LVL } from '../data/elevage.js';
import { setDOMAINE_LVL, setWORKS_LVL } from '../data/domaine.js';
import { GIANT, GIANT_SIZES, GIANT_GROUPS } from '../data/giants.js';
import { BRANCH } from '../data/branches.js';
import { MINE_DEEP, MINE_STRATA } from '../data/mine.js';
import { BAITS, POND_UNLOCKS, TRAPS, MARCEL, FISH_CONTEST, SPOTS } from '../data/fishing.js';
import { VIVIER } from '../data/ajouts/peche-moderne.js';
import { DECOS, ORCHARD } from '../data/farm.js';
import { FISH } from '../data/meta.js';
import { FORAGE, NATURE } from '../data/nature.js';
import { ISLAND } from '../data/island.js';
import { BLANCHE } from '../data/blanche.js';
import { OASIS } from '../data/oasis.js';
import { NORD } from '../data/nord.js';
import { ASIE } from '../data/asie.js';
import { GENETICS } from '../data/genetics.js';
import { LEVAIN } from '../data/levain.js';
import { CAMPING } from '../data/camping.js';
import { FAMILY } from '../data/family.js';
import { DEFI } from '../data/defis.js';
import { NIGHT } from '../data/night.js';
import { REINES } from '../data/reines.js';
import { APIARY } from '../data/apiary.js';
import { VALLEE } from '../data/projets.js';
import { CASINO } from '../data/casino.js';
import * as SEUILS from '../data/seuils.js';
import { MAMIE_LVL, setMAMIE_LVL } from './mamie.js';
import { CONF_ING_IDS } from './confiserie.js';
import { chooseMetier, metierId } from './metier.js';
import { resetStoryIndex } from './story.js';

// ce qui ferme avec chaque lieu : un seuil (sa pose, le nom de sa valeur) ou des objets qui portent « lvl »
const PORTES = {
    compagnes: [[setCOMP_LVL, 'COMP_LVL']],
    geant: [GIANT],
    greffes: [BRANCH],
    mine: [MINE_DEEP],
    champi: [[setCHAMPI_LVL, 'CHAMPI_LVL']],
    canne: [NATURE.pond, MARCEL, FISH_CONTEST, BAITS.worm, BAITS.live, ...Object.values(SPOTS)],
    verger: [ORCHARD],
    carriere: [NATURE.mine],
    nasses: [TRAPS],
    vivier: [VIVIER],
    ile: [ISLAND, APIARY.island],
    blanche: [BLANCHE],
    oasis: [OASIS, APIARY.oasis],
    nord: [NORD, APIARY.nord],
    asie: [ASIE, APIARY.asie],
    rucher: [REINES],
    robes: [ROBEBOOK, [setASSOC_LVL, 'ASSOC_LVL']],
    'labo selection': [GENETICS],
    comice: [COMICE],
    foire: [FAIR],
    ecuries: [[setHARAS_LVL, 'HARAS_LVL']],
    levain: [LEVAIN],
    table: [[setTABLE_LVL, 'TABLE_LVL']],
    fromagerie: [[setFROMAGE_LVL, 'FROMAGE_LVL']],
    patisserie: [[setPAT_LVL, 'PAT_LVL']],
    epicerie: [[setEPICERIE_LVL, 'EPICERIE_LVL']],
    confiserie: [[setCONF_LVL, 'CONF_LVL']],
    senteurs: [[setPERFUME_LVL, 'PERFUME_LVL']],
    marque: [[setPRESTIGE_BOX_LVL, 'PRESTIGE_BOX_LVL']],
    voisins: [[setNEIGHBOR_LVL, 'NEIGHBOR_LVL']],
    mamie: [[setMAMIE_LVL, 'MAMIE_LVL']],
    contrat: [[setCONTRACT_LVL, 'CONTRACT_LVL']],
    armand: [ARMAND],
    avion: [CARGO],
    famille: [FAMILY],
    domaine: [
        [setDOMAINE_LVL, 'DOMAINE_LVL'],
        [setWORKS_LVL, 'WORKS_LVL'],
    ],
    camping: [CAMPING, VALLEE],
    concours: [[setCONTEST_LVL, 'CONTEST_LVL']],
    musee: [[setMUSEUM_LVL, 'MUSEUM_LVL']],
    defi: [DEFI],
    place: [NMARKET],
    coffre: [VAULT],
    vignoble: [[setDOMWINE_LVL, 'DOMWINE_LVL']],
    cave: [[setCAVE_LVL, 'CAVE_LVL']],
    brasserie: [ABBEY, MEAD, CIDER, SAKE],
};
const POSES = { DOMWINE_LVL: setDOMWINE_LVL, CAVE_LVL: setCAVE_LVL };
const NIVEAUX = { ABBEY, MEAD, CIDER, SAKE };
// les étapes à découvrir (data/niveaux.js) et leur lieu
const ETAPES = {
    greenhouse: 'serre', jour: 'jour', giant: 'geant', cave: 'cave', champi: 'champi', domaine: 'domaine', domwine: 'vignoble', family: 'famille',
    port: ['mer', 'bateau'], fromagerie: 'fromagerie', abbey: 'brasserie', table: 'table', island: 'ile', patisserie: 'patisserie', lab: ['labo', 'selection'], epicerie: 'epicerie',
    comice: 'comice', haras: 'ecuries', confiserie: 'confiserie', perfume: 'senteurs', casino: 'chapitre-casino', alpine: 'alpage', camping: 'camping',
    oasis: 'oasis', nord: 'nord', asie: 'asie', chateau: 'vignoble',
}; // prettier-ignore
// celles qui suivent un chapitre
const ETAPE_CH = { port: 7, lab: 15, casino: 27, alpine: 9, chateau: 19, abbey: 17 };
const CONTREES = ['island', 'oasis', 'nord', 'asie', 'isle', 'drink', 'cold', 'wet'];
// ces bêtes vivent dans la mer : elles restent sur leur île
const MARINES = ['coconutCrab', 'pearlOyster'];
// ce qui se ramasse sans bête : les ruches du champ, les arbres et la carrière
const LIBRES = ['honey', 'wax', 'truffle'];

const journal = [];
let posee = null;
const set = (o, k, v) => {
    const had = k in o,
        old = o[k];
    if (had && old === v) return;
    journal.push(() => (had ? (o[k] = old) : delete o[k]));
    if (v === undefined) delete o[k];
    else o[k] = v;
};
// retire d'une liste ce qui ne va pas, et la rend entière et dans l'ordre à la ferme entière
const oter = (liste, garde) => {
    const tout = [...liste];
    if (tout.every(garde)) return;
    journal.push(() => liste.splice(0, liste.length, ...tout));
    liste.splice(0, liste.length, ...tout.filter(garde));
};
const seuil = (pose, nom, v) => {
    const old = nom === 'MAMIE_LVL' ? MAMIE_LVL : SEUILS[nom];
    if (old === v) return;
    journal.push(() => pose(old));
    pose(v);
};

// Les produits, machines et recettes absents : ceux des machines d'un autre métier, de la pêche et de la champignonnière,
// et tout ce qui en dépend
function absents(F) {
    const memo = {};
    const deBete = {};
    const coins = Object.entries(SPOTS).filter(([, s]) => s.lvl < HORS).map(([k]) => k); // les coins de pêche ouverts
    const nage = id => (FISH[id] ? (FISH[id].spots ? FISH[id].spots.some(k => coins.includes(k)) : lieuLa('canne')) : ITEMS[id].sea ? lieuLa('mer') : lieuLa('ile')); // l'étang et le lagon, la mer, l'île
    for (const a of Object.values(ANIMALS)) if (!MARINES.includes(a.id) || lieuLa('ile')) for (const p of [a.prodId, a.extra]) if (p) deBete[p] = true;
    const machineHors = m => !!MACHINES_METIER[m] && MACHINES_METIER[m] !== F.metier;
    const hors = id => {
        if (id in memo) return memo[id];
        memo[id] = false;
        const i = ITEMS[id],
            r = RECIPES[id];
        const v = !i
            ? true
            : r
              ? machineHors(r.machine) || Object.keys(r.ing).some(hors)
              : ((i.type === 'fish' || i.sea || itemKind(id) === 'mer') && !nage(id)) || (!!i.champi && !lieuLa('champi')) || (i.type === 'product' && !i.champi && !deBete[id] && !ITEMS[id].sea && !LIBRES.includes(id) && !(id === 'alpineMilk' && lieuLa('alpage')));
        return (memo[id] = v);
    };
    return { hors, machineHors };
}

// Une machine ou une culture du métier avancée : ses recettes la suivent dès que leurs ingrédients existent,
// et tout se vend, se paie et rapporte de l'expérience à la mesure du nouveau niveau
function avancer(F) {
    const part = (n, old) => (n + 5) / (old + 5);
    const reduire = (id, q, min = 0) => {
        const i = ITEMS[id];
        set(i, 'sell', Math.max(5, Math.round(Math.min(i.sell, Math.max(min, i.sell * q)) / 5) * 5));
        if (i.cost) set(i, 'cost', Math.max(1, Math.round(i.cost * q)));
        if (i.xp) set(i, 'xp', Math.max(1, Math.round(i.xp * q)));
    };
    for (const [id, lvl] of Object.entries(F.plantes || {})) {
        const old = ITEMS[id].reqLvl;
        set(ITEMS[id], 'reqLvl', lvl);
        reduire(id, part(lvl, old));
    }
    const pret = id => (RECIPES[id] ? RECIPES[id].lvl : (ITEMS[id] && ITEMS[id].reqLvl) || deMine(id) || deBete(id));
    const deMine = id => (F.strates && ['ore', 'gem'].includes((ITEMS[id] || {}).type) ? Math.min(...MINE_STRATA.filter(s => [...s.ores, ...s.gems].some(x => x[0] === id)).map(s => s.lvl), 45) : 0);
    const deBete = id => Math.min(HORS, ...Object.values(ANIMALS).filter(a => a.prodId === id || a.extra === id).map(a => a.reqLvl));
    for (const [m, lvl] of Object.entries(F.avance || {})) {
        const old = MACHINES[m].reqLvl;
        set(MACHINES[m], 'reqLvl', lvl);
        set(MACHINES[m], 'cost', Math.round((MACHINES[m].cost * part(lvl, old)) / 500) * 500);
        for (const r of Object.values(RECIPES)) {
            if (r.machine !== m || r.lvl > old + 30) continue;
            const besoins = Object.keys(r.ing).map(pret).filter(n => n < HORS);
            const n = Math.min(r.lvl, Math.max(lvl, r.lvl - (old - lvl), ...besoins));
            if (n === r.lvl) continue;
            const cout = Object.entries(r.ing).reduce((t, [k, q]) => t + ((ITEMS[k] || {}).sell || 0) * q, 0);
            reduire(r.id, part(n, r.lvl), cout * 1.35);
            set(r, 'lvl', n);
        }
    }
}

function poser(F) {
    // 1. les lieux absents, et ceux du métier qui s'ouvrent plus tôt
    for (const k of Object.keys(AVANCES)) delete AVANCES[k];
    const niveau = p => (Array.isArray(p) ? (p[1] === 'MAMIE_LVL' ? MAMIE_LVL : SEUILS[p[1]]) : p.lvl);
    const regler = (p, v) => (Array.isArray(p) ? seuil(p[0], p[1], v) : p && set(p, 'lvl', v));
    for (const [cle, portes] of Object.entries(PORTES)) {
        const lieux = cle.split(' ');
        if (!lieuLa(lieux)) {
            for (const p of portes) regler(p, HORS);
            continue;
        }
        const tot = Math.min(...lieux.filter(l => lieuLa(l)).map(l => F.ouvre[l] || HORS)),
            base = niveau(portes[0]);
        if (tot >= HORS || tot === base) continue;
        AVANCES[lieux[0]] = [tot, base];
        for (const p of portes) if (niveau(p) <= base + 6) regler(p, Math.max(1, niveau(p) + tot - base));
    }
    // les lignes de l'étang et les tailles du Géant suivent leur nouveau niveau
    if (F.etang) for (const u of POND_UNLOCKS) if (F.etang[u[0]]) set(u, 0, F.etang[u[0]]);
    if (AVANCES.geant) for (const z of [...GIANT_SIZES, ...Object.values(GIANT_GROUPS).flatMap(s => s.sizes || [])]) if (z.lvl === AVANCES.geant[1]) set(z, 'lvl', GIANT.lvl);
    // et ce qui s'ouvre plus tard dans un atelier avance avec lui
    const suivre = (lieu, liste) => AVANCES[lieu] && liste.forEach(x => x && x.lvl > 1 && set(x, 'lvl', x.lvl + AVANCES[lieu][0] - AVANCES[lieu][1]));
    suivre('patisserie', PAT_SHAPES);
    suivre('epicerie', Object.values(EPICERIE_KINDS).flatMap(k => Object.values(k.bases || {})));
    suivre('champi', [...Object.values(CHAMPI_BY_ID), ...Object.values(CHAMPI_UPGRADES)]);
    if (F.strates) MINE_STRATA.forEach((s, i) => set(s, 'lvl', F.strates[i]));
    if (!lieuLa('nord')) set(SPOTS.fjord, 'lvl', HORS);
    if (!lieuLa('asie')) set(SPOTS.bambooRiver, 'lvl', HORS);
    if (!lieuLa('nuit')) set(NIGHT, 'marketLvl', HORS);
    // 2. les lieux du métier, plus tôt
    for (const [k, v] of Object.entries(F.seuils || {})) POSES[k] ? seuil(POSES[k], k, v) : set(NIVEAUX[k], 'lvl', v);
    for (const [k, [lvl, cost]] of Object.entries(F.terroirs || {})) {
        set(VINE_TERROIR_BY_ID[k], 'lvl', lvl);
        set(VINE_TERROIR_BY_ID[k], 'cost', cost);
    }
    // 3. l'histoire
    const ordre = [...CHAPTER_ORDER];
    journal.push(() => CHAPTER_ORDER.splice(0, CHAPTER_ORDER.length, ...ordre));
    CHAPTER_ORDER.splice(0, CHAPTER_ORDER.length, ...F.chapitres.map(c => c[0]));
    const dedans = new Map(F.chapitres.map(c => [c[0], c[1]]));
    for (const c of CHAPTERS) {
        set(c, 'lvl', dedans.get(c.n) || HORS);
        if (F.intros[c.n]) set(c, 'intro', F.intros[c.n]);
        if (F.cartes && F.cartes[c.n]) set(c, 'map', F.cartes[c.n]);
        if (F.noms && F.noms[c.n]) set(c, 'name', F.noms[c.n]);
    }
    // un chapitre peut n'avoir qu'une partie de ses chantiers : les autres passent à l'Asie, qui n'ouvre jamais ici
    for (const [n, , garde] of F.chapitres) if (garde) for (const p of Object.values(PROJECTS)) if (p.ch === n && !garde.includes(p.id)) set(p, 'ch', 26);
    for (const [id, p] of Object.entries({ ...CHANTIERS, ...F.chantiers })) for (const [k, v] of Object.entries(p)) set(PROJECTS[id], k, v);
    const finie = d => d.needProject && !dedans.has(PROJECTS[d.needProject].ch); // son chantier n'existe pas : elle vient avec son niveau
    // 4. les machines, les recettes, les cultures et les bêtes
    for (const d of [...Object.values(ITEMS), ...Object.values(MACHINES), ...Object.values(RECIPES)]) if (finie(d)) set(d, 'needProject', undefined);
    // l'île reste une île pour le pêcheur ; partout ailleurs, ce qui vient de loin pousse et vit chez soi
    const deLIle = d => lieuLa('ile') && !d.oasis && !d.nord && !d.asie;
    for (const d of Object.values(ITEMS)) if (!deLIle(d)) for (const k of CONTREES) if (d[k] !== undefined) set(d, k, undefined);
    const { hors, machineHors } = absents(F);
    for (const a of Object.values(ANIMALS)) {
        if (deLIle(a)) continue;
        if (MARINES.includes(a.id)) {
            set(a, 'reqLvl', HORS);
            continue;
        }
        if (finie(a)) set(a, 'needProject', undefined);
        for (const k of CONTREES) if (a[k] !== undefined) set(a, k, undefined);
    }
    for (const [id, [lvl, sell, cost]] of Object.entries(F.items || {})) {
        set(ITEMS[id], 'reqLvl', lvl);
        if (sell) set(ITEMS[id], 'sell', sell);
        if (cost) set(ITEMS[id], 'cost', cost);
    }
    for (const [id, [lvl, sell]] of Object.entries(F.recettes || {})) {
        set(RECIPES[id], 'lvl', lvl);
        if (sell) set(ITEMS[id], 'sell', sell);
    }
    for (const [id, [lvl, cost]] of Object.entries(F.machines || {})) {
        set(MACHINES[id], 'reqLvl', lvl);
        set(MACHINES[id], 'cost', cost);
    }
    avancer(F);
    if (F.decos) for (const [id, lvl] of Object.entries(F.decos)) set(DECOS[id], 'reqLvl', lvl);
    if (dedans.has(27) || F.ouvre.casino) set(CASINO, 'lvl', dedans.get(27) || F.ouvre.casino);
    const sert = {};
    for (const r of Object.values(RECIPES)) {
        if (hors(r.id)) set(r, 'lvl', HORS);
        else sert[r.machine] = true;
    }
    for (const i of Object.values(ITEMS)) if (hors(i.id) && !RECIPES[i.id]) set(i, 'reqLvl', HORS);
    for (const m of Object.values(MACHINES)) if (machineHors(m.id) || !sert[m.id]) set(m, 'reqLvl', HORS);
    for (const k of Object.keys(FORAGE.by)) set(FORAGE.by, k, FORAGE.by[k].filter(x => !hors(x)));
    // dans les ateliers de création, ni ingrédient introuvable, ni grand classique impossible, ni palier hors d'atteinte
    const bon = id => !ITEMS[id] || !hors(id);
    for (const l of [PAT_CREAMS, HEAD_NOTES, HEART_NOTES, BASE_NOTES, ALL_NOTE_IDS, EPICERIE_ING_IDS, CONF_ING_IDS]) oter(l, x => bon(x.id || x));
    for (const k of Object.values(EPICERIE_KINDS)) oter(k.bases, b => !b.item || bon(b.item));
    oter(TABLE_SLOTS, x => x.id !== 'spice' || lieuLa('epicerie'));
    oter(TABLE_THEMES, x => x.id !== 'sea' || lieuLa(['canne', 'mer']));
    oter(FROMAGE_RINDS, x => !x.need || bon(x.need));
    oter(PAT_CLASSICS, c => bon(c.cream) && bon(c.insert));
    oter(FROMAGE_CLASSICS, c => FROMAGE_RINDS.includes(FROMAGE_RIND_BY_ID[c.rind]));
    oter(EPICERIE_CLASSICS, c => c.need.every(bon));
    for (const [paliers, n] of [
        [PAT_BOOK_TIERS, PAT_CLASSICS.length],
        [FROMAGE_BOOK_TIERS, FROMAGE_CLASSICS.length],
    ])
        for (const p of paliers) {
            if (p.need <= n) continue;
            set(p, 'need', n);
            if (p.n) set(p, 'n', n);
            if (p.desc) set(p, 'desc', p.desc.replace(/\d+/, n));
        }
    EPICERIE_CARNET.steps.forEach((x, i, l) => x > EPICERIE_CLASSICS.length && set(l, i, EPICERIE_CLASSICS.length));
    // 5. les étapes à découvrir et le métier
    for (const [id, lieu] of Object.entries(ETAPES)) {
        const la = lieu === 'chapitre-casino' ? dedans.has(27) : lieuLa(lieu);
        const v = !la ? HORS : ETAPE_CH[id] ? dedans.get(ETAPE_CH[id]) || HORS : (typeof lieu === 'string' && F.ouvre[lieu]) || STEPS[id].lvl;
        set(STEPS[id], 'lvl', v);
    }
    if (lieuLa('vignoble')) set(STEPS.domwine, 'text', 'votre vignoble');
    const M = METIERS[F.metier];
    if (F.desc) set(M, 'desc', F.desc);
    for (const [k, l] of Object.entries(F.lecons || {}))
        set(
            M.lessons,
            k,
            M.lessons[k].map((x, j) => l[j] || x),
        );
}

// À chaque chargement d'une partie, avant tout le reste
export function poserFerme() {
    const id = state.ferme && FERMES[state.ferme] ? state.ferme : null;
    if (id === posee) return;
    while (journal.length) journal.pop()();
    posee = id;
    if (id) poser(FERMES[id]);
    resetStoryIndex();
}

// Au premier lancement : la ferme entière (null) ou une ferme de métier. Ensuite, le choix est fait.
export const peutChoisirFerme = () => state.level <= 1 && !state.fermeChoisie;
export function choisirFerme(id) {
    if (!peutChoisirFerme() || (id && !FERMES[id])) return false;
    state.ferme = id || null;
    state.fermeChoisie = true;
    poserFerme();
    const F = maFerme();
    if (F && !metierId()) chooseMetier(F.metier, true);
    return true;
}

// Le casino n'a pas son chapitre dans une ferme de métier : ses salles ouvrent avec le niveau
const CASINO_CH = [27, 28, 29, 30];
export function fermeTick() {
    if (!maFerme() || maFerme().chapitres.some(c => c[0] === 27) || state.level < CASINO.lvl || (state.projects[CASINO.hall] && state.projects[CASINO.hall].done)) return;
    for (const p of Object.values(PROJECTS)) if (CASINO_CH.includes(p.ch)) state.projects[p.id] = { given: {}, done: true };
}
// un produit qui n'existe pas dans cette partie : ni à semer, ni à préparer, ni à ramasser
export const produitHors = id => {
    if (!maFerme()) return false;
    const d = RECIPES[id];
    return (d ? d.lvl : (ITEMS[id] && ITEMS[id].reqLvl) || 0) >= HORS;
};
