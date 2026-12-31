// La ferme de métier : pose sur les tables du jeu les réglages de data/fermes.js (niveaux, prix, chantiers, lieux absents).
// Tous les systèmes lisent ces tables : un lieu absent est un lieu dont le niveau n'arrive jamais (HORS).
// Chaque changement est noté et se défait : la ferme entière retrouve toujours ses tables d'origine.
import { state } from '../core/state.js';
import { maFerme, lieuLa, HORS } from '../core/ferme.js';
import { FERMES, MACHINES_METIER } from '../data/fermes.js';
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
import { setPERFUME_LVL } from '../data/perfume.js';
import { setEPICERIE_LVL } from '../data/epicerie.js';
import { setMUSEUM_LVL } from '../data/museum.js';
import { setFROMAGE_LVL } from '../data/fromagerie.js';
import { ARMAND, CARGO, NMARKET, VAULT, setCONTRACT_LVL, setCONTEST_LVL } from '../data/commerce.js';
import { setCONF_LVL } from '../data/confiserie.js';
import { setCHAMPI_LVL } from '../data/champi.js';
import { setTABLE_LVL } from '../data/table.js';
import { setPRESTIGE_BOX_LVL } from '../data/maison.js';
import { setCOMP_LVL } from '../data/companions.js';
import { setPAT_LVL } from '../data/patisserie.js';
import { COMICE, FAIR, ROBEBOOK, setASSOC_LVL } from '../data/elevage.js';
import { setDOMAINE_LVL, setWORKS_LVL } from '../data/domaine.js';
import { GIANT } from '../data/giants.js';
import { BRANCH } from '../data/branches.js';
import { MINE_DEEP } from '../data/mine.js';
import { TRAPS, MARCEL, FISH_CONTEST, SPOTS } from '../data/fishing.js';
import { VIVIER } from '../data/ajouts/peche-moderne.js';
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
import { chooseMetier, metierId } from './metier.js';
import { resetStoryIndex } from './story.js';

// ce qui ferme avec chaque lieu : un seuil (sa pose, le nom de sa valeur) ou des objets qui portent « lvl »
const PORTES = {
    compagnes: [[setCOMP_LVL, 'COMP_LVL']],
    geant: [GIANT],
    greffes: [BRANCH],
    mine: [MINE_DEEP],
    champi: [[setCHAMPI_LVL, 'CHAMPI_LVL']],
    canne: [NATURE.pond, MARCEL, FISH_CONTEST, ...Object.values(SPOTS)],
    nasses: [TRAPS],
    vivier: [VIVIER],
    ile: [ISLAND, APIARY.island],
    blanche: [BLANCHE],
    oasis: [OASIS, APIARY.oasis],
    nord: [NORD, APIARY.nord],
    asie: [ASIE, APIARY.asie],
    rucher: [REINES],
    robes: [ROBEBOOK, [setASSOC_LVL, 'ASSOC_LVL']],
    selection: [GENETICS],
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
    port: 'bateau', fromagerie: 'fromagerie', abbey: 'brasserie', table: 'table', island: 'ile', patisserie: 'patisserie', lab: 'labo', epicerie: 'epicerie',
    comice: 'comice', haras: 'ecuries', confiserie: 'confiserie', perfume: 'senteurs', casino: 'chapitre-casino', alpine: 'chapitre-alpage', camping: 'camping',
    oasis: 'oasis', nord: 'nord', asie: 'asie', chateau: 'vignoble',
}; // prettier-ignore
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
    for (const a of Object.values(ANIMALS)) if (!MARINES.includes(a.id)) for (const p of [a.prodId, a.extra]) if (p) deBete[p] = true;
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
              : i.type === 'fish' || itemKind(id) === 'mer' || !!i.champi || (i.type === 'product' && !deBete[id] && !LIBRES.includes(id));
        return (memo[id] = v);
    };
    return { hors, machineHors };
}

function poser(F) {
    // 1. les lieux absents
    for (const [lieu, portes] of Object.entries(PORTES)) {
        if (lieuLa(lieu)) continue;
        for (const p of portes) Array.isArray(p) ? seuil(p[0], p[1], HORS) : p && set(p, 'lvl', HORS);
    }
    if (!lieuLa('nuit')) set(NIGHT, 'marketLvl', HORS);
    // 2. les lieux du métier, plus tôt
    for (const [k, v] of Object.entries(F.seuils)) POSES[k] ? seuil(POSES[k], k, v) : set(NIVEAUX[k], 'lvl', v);
    for (const [k, [lvl, cost]] of Object.entries(F.terroirs || {})) {
        set(VINE_TERROIR_BY_ID[k], 'lvl', lvl);
        set(VINE_TERROIR_BY_ID[k], 'cost', cost);
    }
    // 3. l'histoire
    const ordre = [...CHAPTER_ORDER];
    journal.push(() => CHAPTER_ORDER.splice(0, CHAPTER_ORDER.length, ...ordre));
    CHAPTER_ORDER.splice(0, CHAPTER_ORDER.length, ...F.chapitres.map(c => c[0]));
    const dedans = new Map(F.chapitres);
    for (const c of CHAPTERS) {
        set(c, 'lvl', dedans.get(c.n) || HORS);
        if (F.intros[c.n]) set(c, 'intro', F.intros[c.n]);
    }
    for (const [id, p] of Object.entries(F.chantiers)) for (const [k, v] of Object.entries(p)) set(PROJECTS[id], k, v);
    const finie = d => d.needProject && !dedans.has(PROJECTS[d.needProject].ch); // son chantier n'existe pas : elle vient avec son niveau
    // 4. les machines, les recettes, les cultures et les bêtes
    for (const d of [...Object.values(ITEMS), ...Object.values(MACHINES), ...Object.values(RECIPES)]) if (finie(d)) set(d, 'needProject', undefined);
    for (const d of Object.values(ITEMS)) for (const k of CONTREES) if (d[k] !== undefined) set(d, k, undefined);
    const { hors, machineHors } = absents(F);
    for (const a of Object.values(ANIMALS)) {
        if (MARINES.includes(a.id)) {
            set(a, 'reqLvl', HORS);
            continue;
        }
        if (finie(a)) set(a, 'needProject', undefined);
        for (const k of CONTREES) if (a[k] !== undefined) set(a, k, undefined);
    }
    for (const [id, [lvl, sell, cost]] of Object.entries(F.items)) {
        set(ITEMS[id], 'reqLvl', lvl);
        if (sell) set(ITEMS[id], 'sell', sell);
        if (cost) set(ITEMS[id], 'cost', cost);
    }
    for (const [id, [lvl, sell]] of Object.entries(F.recettes)) {
        set(RECIPES[id], 'lvl', lvl);
        if (sell) set(ITEMS[id], 'sell', sell);
    }
    for (const [id, [lvl, cost]] of Object.entries(F.machines)) {
        set(MACHINES[id], 'reqLvl', lvl);
        set(MACHINES[id], 'cost', cost);
    }
    const sert = {};
    for (const r of Object.values(RECIPES)) {
        if (hors(r.id)) set(r, 'lvl', HORS);
        else sert[r.machine] = true;
    }
    for (const i of Object.values(ITEMS)) if (hors(i.id) && !RECIPES[i.id]) set(i, 'reqLvl', HORS);
    for (const m of Object.values(MACHINES)) if (machineHors(m.id) || !sert[m.id]) set(m, 'reqLvl', HORS);
    for (const k of Object.keys(FORAGE.by)) set(FORAGE.by, k, FORAGE.by[k].filter(x => !hors(x)));
    // 5. les étapes à découvrir et le métier
    for (const [id, lieu] of Object.entries(ETAPES)) {
        const v = !lieuLa(lieu)
            ? HORS
            : id === 'chateau'
              ? dedans.get(19) || HORS
              : id === 'cave'
                ? F.seuils.CAVE_LVL
                : id === 'domwine'
                  ? F.seuils.DOMWINE_LVL
                  : id === 'abbey'
                    ? ABBEY.lvl
                    : STEPS[id].lvl;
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
    if (!maFerme() || state.level < CASINO.lvl || (state.projects[CASINO.hall] && state.projects[CASINO.hall].done)) return;
    for (const p of Object.values(PROJECTS)) if (CASINO_CH.includes(p.ch)) state.projects[p.id] = { given: {}, done: true };
}
// un produit qui n'existe pas dans cette partie : ni à semer, ni à préparer, ni à ramasser
export const produitHors = id => {
    if (!maFerme()) return false;
    const d = RECIPES[id];
    return (d ? d.lvl : (ITEMS[id] && ITEMS[id].reqLvl) || 0) >= HORS;
};
