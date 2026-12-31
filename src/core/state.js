// L'état de la partie : création, chargement, sauvegarde.
// La forme de l'état est celle de la 6.2 : les anciennes sauvegardes se rechargent telles quelles.
import { ITEMS } from '../data/items.js';
import { GRID } from '../data/farm.js';
import { now } from './clock.js';
import { newChateau } from '../data/chateau.js';
import { oldLvl, MAX_OLD } from '../data/lv80.js';
import { oldLvl80 } from '../data/lv100.js';

export const SAVE_KEY = 'meuhSave';
export const BACKUP_KEY = SAVE_KEY + '_secours';
export const BROKEN_KEY = SAVE_KEY + '_abimee'; // 1.44 : une sauvegarde illisible, gardée de côté
export const SAVE_VERSION = 2;

export function newState() {
    const inventory = {};
    const seeds = {};
    for (const i of Object.values(ITEMS)) {
        inventory[i.id] = 0;
        if (i.type === 'crop' || i.type === 'tree') seeds[i.id] = 0;
    }
    inventory.feed = 5;
    seeds.wheat = 6;
    return {
        version: SAVE_VERSION,
        lv14: true, // échelle des 50 niveaux
        lv136: true, // échelle des 60 niveaux
        lv156: true, // échelle des 64 niveaux
        lv1109: true, // 1.109 : échelle des 80 niveaux
        lv1174: true, // 1.174 : échelle des 100 niveaux
        lv1267: true, // 1.267 : nouvelle grille des 100 niveaux
        lv18: true, // machines et recettes aux niveaux de la 1.8
        lvKeep: {}, // ce qu'une ancienne partie avait déjà ouvert (posé à la conversion)
        moved131: false,
        money: 100,
        xp: 0,
        level: 1,
        gameTimeMinutes: 480,
        lastSaved: now(),
        unlockedPlots: GRID.basePlots,
        selectedTool: 'hand',
        inventory,
        seeds,
        grid: [],
        animals: [],
        pastures: [],
        orchard: null,
        island: null,
        oasis: null, // 1.48 : l'oasis (cases, citerne, source, chadouf)
        nord: null, // 1.51 : le Grand Nord (cases, poêles, bois)
        asie: null, // 1.171 : Les Terres d'Asie (terrasses, bassin, rigoles, pavillon, jonque)
        mineDeep: null, // 1.172 : La Mine souterraine (40 étages, grille 5×5, géodes, lanterne, améliorations)
        museum: null, // 1.172 : Le Musée de la vallée (32 spécimens, 4 ailes, paliers, atelier de géodes)
        champi: null, // 1.186 : La Champignonnière (12 espèces, 5 substrats, volées, brumisation, carnet)
        genetics: null,
        cepage: null, // 1.62 : les vins de cépage
        brew: null, // 1.6 : la brasserie de l'abbaye
        cargo: null, // 1.8 : l'avion-cargo
        me: null, // 1.113 : la carte de visite { look, farm }
        ferme: null, // la ferme choisie : vide pour la ferme entière, sinon un métier (data/fermes.js)
        fermeChoisie: false,
        metier: { id: null, r: {}, c: {}, changes: 0, at: 0 }, // 1.114 : la spécialité de la ferme
        works: {}, // 1.107 : niveaux des grands travaux du domaine { table: n, … }
        domaine: {}, // 1.20 : paliers du domaine par branche { barn: n, … }
        armand: null, // 1.19.1 : Armand, le chef du Grand Hôtel (produit phare, commande, fidélité)
        nat: null, // 1.11 : la nature (mine, ouvriers, charbonnière, carnet, défi de Gaspard)
        bld: null, // 1.11 : les bâtiments améliorés
        pond: null, // 1.10 : la pêche (coins, appâts, nasses, défis, concours)
        defis: null,
        night: null,
        counter: null, // 1.17 : le comptoir (salon, décors, clients)
        show: null, // 1.24 : les concours du haras (division, rosettes, inscription, résultats)
        giants: null, // 1.237 : le Géant qui pousse et ceux de la grange
        jour: null, // 1.245 : la ferme d'un jour (médailles, records, dernières parties)
        compan: null, // 1.25 : les cultures compagnes (carnet du potager, conseil de Mamie)
        plans: null, // 1.85 : les plans du champ (disposition des cultures à replanter d'un clic)
        mamie: null, // 1.83 : le plat de la semaine de Mamie (semaine, plat)
        nmarket: null, // 1.26 : le marché des voisines (étals, demandes d'achat, fidélité)
        haras: null, // 1.23 : les grandes écuries (niveau, fiches des chevaux logés)
        machines: [],
        levain: null, // 1.272 : le levain du four à pain (goûts, repas, jour du dernier)
        eleveur: null, // ce que la ferme de l'éleveur a en propre (le chien de berger, les meneuses, les demandes, le livre des lignées)
        peche: null, // 1.300 : ce que la ferme du pêcheur a en propre (le bateau, les sorties, les légendes, la criée)
        arbo: null, // 1.298 : ce que la ferme de l'arboriculteur a en propre (le vieil arbre, la cidrerie, les plants)
        artisan: null, // 1.305 : ce que la ferme de l'artisan a en propre (savoir-faire, établi, boutique, grande horloge)
        cuisi: null, // ce que la ferme du cuisinier a en propre (l'ardoise, le restaurant, le banquet)
        mara: null, // ce que la ferme du maraîcher a en propre (le jardin conservatoire, la rotation, les paniers)
        vigno: null, // ce que la ferme du vigneron a en propre (millésimes, visites, foudre du siècle, classement, appellation)
        reines: null, // les reines du rucher (règnes, vœux, ruchettes, arbre de famille)
        nbatch: null, // 1.219 : la fournée de nuit (recette, lots, heure de fin)
        quests: [],
        upgrades: { speed: 0, price: 0, yield: 0, feeder: 0, seeder: 0, harvester: 0, plan: 0 },
        tools: { axe: 0, pick: 0 },
        settings: {
            music: true,
            sfx: true,
            musicVol: 0.6,
            sfxVol: 0.8,
            haptics: true,
            autoReplant: false,
            confirmBuy: true,
            reserve: true,
            calm: false,
            remind: false,
            fireflies: true, // 1.9 : les lucioles la nuit (pur décor)
            textSize: 0,
            contrast: false,
            bigText: false,
            lastView: 'farm',
        },
        day: 1,
        weather: 'sun',
        nextWeather: 'cloudy',
        stats: {
            harvested: 0,
            golden: 0,
            earned: 0,
            earnedRun: 0,
            collected: 0,
            crafted: 0,
            orders: 0,
            trucks: 0,
            crows: 0,
            maxLevel: 1,
            maxPlots: GRID.basePlots,
            prestiges: 0,
            cooked: 0,
            hearts: 0,
            goldQ: 0,
            eventsDone: 0,
            contracts: 0,
            dogFinds: 0,
            honey: 0,
            pets: 0,
            fish: 0,
            chopped: 0,
            mined: 0,
            playSec: 0,
            wagons: 0,
            balloons: 0,
            projects: 0,
            incidents: 0,
            pests: 0,
            rares: 0,
            contestWins: 0,
            houseMax: 0,
            bestLeague: 0,
            handWork: 0,
        },
        villagers: {},
        greenhouse: { built: false, plots: [] },
        quality: {},
        market: { f: {}, hot: null, hotDay: 0 },
        event: null,
        trophies: {},
        egg: null,
        tutorial: { step: 0, done: false },
        skills: {},
        skills161: false, // 1.61 : compétences refondues (points rendus une fois)
        skillsRefund: false,
        lvGoals: null, // 1.61 : les objectifs du niveau en cours
        forest: [],
        mine: [],
        collection: {},
        pagesDone: {},
        challenge: null,
        challengesDone: {},
        income: { market: 0, stall: 0, orders: 0, trucks: 0, cave: 0 },
        dayEarn: {},
        sold: {},
        decorInv: {},
        dog: { owned: false, name: 'Biscotte', found: null, nextFind: 0, petDay: 0 },
        achievements: {},
        prestige: { rubans: 0 },
        truck: { status: 'away', arriveAt: 0, expiresAt: 0, slots: [], gold: 0, xp: 0 },
        balloon: { status: 'away', arriveAt: 0, expiresAt: 0, items: [], gold: 0, xp: 0, mats: [] },
        barn: { lvl: 0 },
        projects: {},
        story: { seen: {} },
        incident: null,
        nextIncident: 0,
        camping: null,
        maison: null,
        fete: null,
        merchant: { status: 'away', arriveAt: 0, expiresAt: 0, stock: [] },
        contest: null,
        lastContest: null,
        contestHist: [],
        cup: {}, // 1.40 : la Coupe de la vallée // 1.39 : vos derniers scores au concours (les rivales s'y calent)
        tips: {},
        stall: { slots: [] },
        locked: {},
        neighbors: {},
        house: { lvl: 0 },
        farmhand: { lvl: 0, t: 0 },
        team: null,
        mastery: {},
        renown: 0,
        league: 0,
        legend: false,
        style: { fence: 'wood', path: 'grass', roof: 'auto', barn: '#c8453a', owned: {} },
        album: [],
        rare: { type: null, until: 0, next: 0, offers: [], dish: null, served: false },
        contract: null,
        stories: {},
        net: { until: 0 },
        boat: { status: 'idle', arriveAt: 0, expiresAt: 0, items: [], gold: 0, xp: 0, mats: [] },
        trans: { returnAt: 0 },
        fseason: null,
        farmTheme: 'none',
        chateau: newChateau(),
        cave: { slots: [], shelves: 0, gear: {}, temp: 50, hum: 50, climAt: 0, reserve: [], cote: 0, auction: null, lastSale: null, uid: 0 },
        vault: { lvl: 0, slots: [] },
        holiday: null,
        records: {},
        bookQuarters: [],
        bookTiers: {},
        qmade: {},
        // 1.69 : les ruchers des contrées ; 1.70 : les histoires à deux ; 1.71.1 : ce qu'on fabrique (objectifs)
        apiary: {},
        duos: {},
        made: {},
        crow: null,
        daily: { last: '', streak: 0 },
    };
}

// l'état courant : les modules lisent `state` (liaison vivante) et le remplacent par setState
export let state = newState();
export const setState = s => (state = s);
// 1.4 : le jeu passe de 40 à 50 niveaux ; les gains et les tailles de commandes gardent l'échelle des 40 niveaux
// 1.4 : ce qu'une ancienne partie avait déjà débloqué reste ouvert (state.lvKeep, posé à la conversion)
// 1.61 : le rang d'une compétence (lu par tous les systèmes)
export const skill = id => (state.skills && state.skills[id]) || 0;
export const lvOk = (d, lvl = d.reqLvl) => state.level >= (lvl || 1) || !!(state.lvKeep && state.lvKeep[d.id]);
// 1.36 : les gains gardent l'échelle des 50 niveaux : jusqu'au 57, la même pente ; de 58 à 64, elle s'adoucit (1.56)
// 1.109 → 1.174 : 100 niveaux. L'économie reste réglée sur l'ancienne échelle (64 niveaux) : ecoLvl() est l'ancien niveau équivalent
export const ecoLvl = () => Math.min(MAX_OLD, oldLvl(oldLvl80(state.level)));
export const scaleLvl = () => {
    const L = ecoLvl();
    return L <= 57 ? 1 + ((L - 1) * 39) / 59 : 1 + (56 * 39) / 59 + ((L - 57) * 2.6) / 7;
};

// champs remis à zéro à chaque chargement (états passagers)
const TRANSIENT_KEYS = ['crow', 'egg'];
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

// fusionne une sauvegarde avec une partie neuve : les champs inconnus prennent leur valeur par défaut
export function fromSave(parsed) {
    const base = newState();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return base;
    const s = { ...base };
    for (const [k, def] of Object.entries(base)) {
        if (TRANSIENT_KEYS.includes(k) || !Object.prototype.hasOwnProperty.call(parsed, k)) continue;
        const v = parsed[k];
        if (Array.isArray(def)) s[k] = Array.isArray(v) ? v : def;
        else if (def && typeof def === 'object') {
            const merged = k === 'inventory' || k === 'seeds' ? Object.fromEntries(Object.keys(def).map(id => [id, 0])) : { ...def };
            if (v && typeof v === 'object' && !Array.isArray(v)) {
                for (const [sk, sv] of Object.entries(v)) {
                    if (FORBIDDEN_KEYS.has(sk)) continue;
                    if (sv === null && def[sk] !== null && typeof def[sk] === 'object') continue;
                    merged[sk] = sv;
                }
            }
            s[k] = merged;
        } else if (typeof def === 'number') s[k] = Number.isFinite(v) ? v : def;
        else s[k] = v;
    }
    // 1.71.1 : les parties ajoutées sans valeur de départ ici (comice, foire, livre généalogique, ruchers, duos…)
    // étaient perdues au chargement : on garde tout ce que la sauvegarde contient
    for (const k of Object.keys(parsed)) if (!(k in base) && !TRANSIENT_KEYS.includes(k) && !FORBIDDEN_KEYS.has(k)) s[k] = parsed[k];
    // 1.149 : bornes de sécurité sur niveau, jour, argent, horodatage, grille et stocks (protège contre NaN / 0 / Infinity)
    if (!Number.isFinite(s.level) || s.level < 1) s.level = 1;
    if (!Number.isFinite(s.day) || s.day < 1) s.day = 1;
    if (!Number.isFinite(s.xp) || s.xp < 0) s.xp = 0;
    if (!Number.isFinite(s.money) || s.money < 0) s.money = 0;
    if (!Number.isFinite(s.lastSaved) || s.lastSaved < 0) s.lastSaved = now();
    if (!Number.isFinite(s.gameTimeMinutes) || s.gameTimeMinutes < 0) s.gameTimeMinutes = base.gameTimeMinutes;
    s.grid = Array.isArray(s.grid) ? s.grid.map((p, i) => (p && typeof p === 'object' && !Array.isArray(p) ? p : createEmptyPlot(i))) : [];
    // les objets apparus depuis la sauvegarde (nouveaux produits, nouvelles graines) commencent à zéro
    for (const id of Object.keys(base.inventory)) if (!Number.isFinite(s.inventory[id]) || s.inventory[id] < 0) s.inventory[id] = 0;
    for (const id of Object.keys(base.seeds)) if (!Number.isFinite(s.seeds[id]) || s.seeds[id] < 0) s.seeds[id] = 0;
    s.version = SAVE_VERSION;
    // une sauvegarde d'avant la 1.4 est convertie aux 50 niveaux (normalizeState)
    if (!parsed.lv14) s.lv14 = false;
    if (!parsed.lv18) s.lv18 = false;
    if (!parsed.lv136) s.lv136 = false;
    if (!parsed.lv156) s.lv156 = false;
    if (!parsed.lv1109) s.lv1109 = false;
    if (!parsed.lv1174) s.lv1174 = false;
    if (!parsed.lv1267) s.lv1267 = false;
    return s;
}

export const createEmptyPlot = index => ({
    id: index,
    isUnlocked: index < GRID.basePlots,
    terrain: 'grass',
    itemId: null,
    growProgress: 0,
    isWatered: false,
    isReady: false,
});

export function fillGrid(s = state) {
    while (s.grid.length < GRID.maxPlots) s.grid.push(createEmptyPlot(s.grid.length));
    s.unlockedPlots = s.grid.filter(p => p.isUnlocked).length;
}

// ---------------- Sauvegarde ----------------
// le stockage est injecté : localStorage dans le navigateur, une mémoire dans les tests
let store = (() => {
    try {
        return globalThis.localStorage || null;
    } catch {
        return null; // navigation privée sans stockage
    }
})();
export const setStore = s => (store = s);
export const getStore = () => store;

export function serializeState(s = state) {
    const inv = {};
    if (s.inventory) for (const [k, v] of Object.entries(s.inventory)) if (v) inv[k] = v;
    const seeds = {};
    if (s.seeds) for (const [k, v] of Object.entries(s.seeds)) if (v) seeds[k] = v;
    return JSON.stringify({ ...s, inventory: inv, seeds });
}

let lastSavedJson = null;
export const getLastSavedJson = () => lastSavedJson;

export function readSave() {
    try {
        const raw = store && store.getItem(SAVE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function writeSave() {
    if (!store) return false;
    state.lastSaved = now();
    try {
        const json = serializeState(state);
        store.setItem(SAVE_KEY, json);
        lastSavedJson = json;
        return true;
    } catch {
        return false;
    }
}
