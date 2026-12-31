// Le prestige : vendre la ferme, rubans et défis.
import { ensureOrchard, newOrchard } from './orchard.js';
import { ensurePastures } from './pastures.js';
import { ensureIsland } from './island.js';
import { ensureOasis } from './oasis.js';
import { ensureNord } from './nord.js';
import { ensureAsie } from './asie.js';
import { ensureGenetics } from './genetics.js';
import { state, newState, setState, fillGrid } from '../core/state.js';
import { now } from '../core/clock.js';
import { emit, toast, sfx, buzz } from '../core/bus.js';
import { PRESTIGE_LVL, CHALLENGE_BONUS } from '../data/progress.js';
import { ensureVillagers } from './village.js';
import { addPhoto } from './style.js';
import { ensureQuests } from './orders.js';
import { newChateau } from '../data/chateau.js';

export const rubansGain = () => Math.floor(Math.sqrt(state.stats.earnedRun / 25000));
export const canPrestige = () => !state.ferme && state.level >= PRESTIGE_LVL && rubansGain() >= 1;
export const prestigeGain = () => rubansGain() + (state.challenge ? CHALLENGE_BONUS : 0);
export const challengeOn = id => state.challenge === id;

// challenge : le défi choisi pour la ferme suivante ; theme : son thème
export function doPrestige(challenge, theme) {
    const base = rubansGain();
    if (state.ferme || state.level < PRESTIGE_LVL || base < 1) return false; // une ferme de métier ne se vend pas
    const won = state.challenge;
    const gain = base + (won ? CHALLENGE_BONUS : 0);
    const keep = {
        prestige: { rubans: state.prestige.rubans + gain },
        collection: state.collection,
        pagesDone: state.pagesDone,
        income: state.income,
        dayEarn: state.dayEarn,
        sold: state.sold,
        challengesDone: won ? { ...state.challengesDone, [won]: true } : state.challengesDone,
        challenge: challenge || null,
        achievements: state.achievements,
        settings: state.settings,
        daily: state.daily,
        villagers: state.villagers,
        stats: { ...state.stats, prestiges: state.stats.prestiges + 1, earnedRun: 0, maxPlots: state.stats.maxPlots },
        dog: state.dog,
        tutorial: { step: 0, done: true },
        decorInv: (() => {
            const inv = { ...state.decorInv };
            state.grid.forEach(p => {
                if (p.deco) inv[p.deco] = (inv[p.deco] || 0) + 1;
            });
            return inv;
        })(),
        // le village rénové et la grange restent acquis
        projects: state.projects,
        // la génétique garde ses créations, ses variétés et leurs graines ; produits, bêtes, chef et catalogue partent avec la ferme
        genetics: state.genetics ? { ...state.genetics, stock: {}, q: {}, crosses: [], breeds: [], litters: [], chef: null, cat: null } : null,
        // la brasserie garde ses recettes et son livre ; bouteilles, cuves, fûts et commandes partent avec la ferme
        brew: state.brew ? { ...state.brew, stock: {}, q: {}, vats: [], barrels: [], orders: [], demand: {} } : null,
        // 1.143 : la parfumerie garde ses créations, son Orgue et sa signature ; flacons, dame-jeannes et commandes partent avec la ferme
        perfume: state.perfume ? { ...state.perfume, stock: {}, q: {}, vats: [], orders: [], demand: {} } : null,
        // 1.178 : la confiserie garde ses créations et son Grimoire ; stock, chaudrons et commandes partent avec la ferme
        confiserie: state.confiserie ? { ...state.confiserie, stock: {}, q: {}, kettles: [], orders: [], demand: {} } : null,
        // 1.188 : l'épicerie fine garde ses créations et son Carnet ; stock, bocaux et commandes partent avec la ferme
        epicerie: state.epicerie ? { ...state.epicerie, stock: {}, q: {}, jars: [], orders: [], demand: {} } : null,
        // 1.195 : la fromagerie garde ses créations et son Carnet ; stock, claies et commandes partent avec la ferme
        fromagerie: state.fromagerie ? { ...state.fromagerie, stock: {}, q: {}, shelves: [], orders: [], demand: {} } : null,
        // 1.200 : le Grand Domaine Viticole garde ses créations, son Œnothèque permanente et son Carnet des 18 Grands Crus
        domWine: state.domWine
            ? {
                  ...state.domWine,
                  stock: {},
                  q: {},
                  vats: [],
                  orders: [],
                  demand: {},
                  grapes: { calcaire: 6 },
                  lots: {},
              }
            : null,
        // 1.200 : la Haute Pâtisserie garde ses créations, son Livre de recettes et son Carnet des 18 Grands Classiques
        patisserie: state.patisserie
            ? {
                  ...state.patisserie,
                  stock: {},
                  q: {},
                  slots: [],
                  salonShowcase: [null, null, null],
                  orders: [],
                  demand: {},
              }
            : null,
        // 1.192 : la Table d'hôtes garde son Livre d'Or (points, Toques, records, thèmes et historique) ; le service en cours repart
        table: state.table
            ? {
                  pts: state.table.pts || 0,
                  total: state.table.total || 0,
                  bestPay: state.table.bestPay || 0,
                  bestToques: state.table.bestToques || 0,
                  claimed: state.table.claimed || {},
                  themesDone: state.table.themesDone || {},
                  history: (state.table.history || []).slice(),
              }
            : null,
        // 1.179 : le Comice garde son palmarès, ses paliers, ses cocardes et ses élixirs ; les épreuves en cours repartent avec la ferme
        comice: state.comice
            ? {
                  wins: state.comice.wins || {},
                  cocardes: state.comice.cocardes || 0,
                  palmClaimed: state.comice.palmClaimed || {},
                  elixirs: state.comice.elixirs || 0,
                  goldHayUntil: 0,
                  cats: [],
              }
            : null,
        // 1.180 : les Concours hippiques gardent palmarès, victoires, rosettes, éperons et élixirs ; les épreuves en cours repartent
        show: state.show
            ? {
                  rose: (state.show.rose || [0, 0, 0, 0, 0]).slice(),
                  cups: state.show.cups || 0,
                  wins: state.show.wins || 0,
                  titles: {},
                  div: 0,
                  entries: [],
                  gp: null,
                  last: null,
                  lastAll: null,
                  gpDone: state.show.gpDone || 0,
                  spurs: state.show.spurs || 0,
                  palmClaimed: state.show.palmClaimed || {},
                  goldOatsUntil: 0,
                  elixirs: state.show.elixirs || 0,
                  preps: {},
                  express: [],
                  deco1: !!state.show.deco1,
                  deco2: !!state.show.deco2,
                  deco3: !!state.show.deco3,
                  deco4: !!state.show.deco4,
              }
            : null,
        // les grands défis gardent leurs trophées ; le défi en cours, le mini-défi et l'offre sont mis de côté
        defis: state.defis ? { ...state.defis, cur: null, mini: null, offer: null } : null,
        // 1.270 : la carte blanche garde tout : terres, bienfaits, bêtes apprivoisées et rang ; l'expédition en cours et le sac s'arrêtent là
        blanche: state.blanche ? { ...state.blanche, trip: null, wild: null, bag: [], comp: '' } : null,
        // 1.274 : les projets de la vallée restent ouverts, avec leurs bonus, et les lieux déjà visités le restent
        projets: state.projets,
        faits: state.faits,
        lieux: state.lieux,
        levain: state.levain, // 1.272 : le levain suit la nouvelle ferme, avec son âge, son goût et son nom
        reines: state.reines, // 1.290 : les reines, les ruchettes et la lignée suivent ; chacune attend que son rucher soit reposé
        night: state.night,
        // les chapitres gardés à la conversion 1.4 ne survivent pas à une nouvelle ferme
        story: { ...state.story, keep: {} },
        barn: state.barn,
        farmhand: state.farmhand,
        team: state.team
            ? {
                  lina: { ...state.team.lina, t: 0 },
                  henri: { ...state.team.henri, t: 0, rules: (state.team.henri.rules || []).map(r => ({ ...r })) },
                  milo: { ...state.team.milo, t: 0, fg: 0 },
                  camille: state.team.camille ? { ...state.team.camille, t: 0 } : { lvl: 0, t: 0, off: false, mode: 'both' },
              }
            : null,
        metier: state.metier || null,
        maison: state.maison ? { ...state.maison, stock: [], work: null, queue: [], wait: {}, orders: [] } : null,
        prestigeBoxes: state.prestigeBoxes ? { ...state.prestigeBoxes, draft: { drink: null, conf: null, perf: null } } : null,
        domaine: state.domaine || {},
        works: state.works || {},
        ribbonShop: state.ribbonShop || {},
        mastery: state.mastery,
        renown: state.renown,
        cup: state.cup, // 1.40 : la Coupe de la vallée (points, rangs, mécénat) se garde
        league: state.league,
        legend: state.legend,
        style: state.style,
        album: state.album,
        stories: state.stories,
        fseason: state.fseason,
        fseasonLog: state.fseasonLog,
        records: state.records,
        bookQuarters: state.bookQuarters,
        bookTiers: state.bookTiers,
        qmade: state.qmade,
        duos: state.duos,
        herdbook: state.herdbook,
        me: state.me,
        family: state.family,
        tcg: state.tcg,
        jour: state.jour,
        museum: state.museum,
        casino: state.casino, // 1.280 : les salles restent rénovées, la bourse, la carte et les lots suivent
        // 1.277 : les trophées des fêtes et les carnets (bûcheron et mineur, verger, potager) restent acquis, avec leurs paliers déjà réclamés
        trophies: state.trophies || {},
        nat: state.nat ? { log: state.nat.log || {}, logClaimed: state.nat.logClaimed || {} } : null,
        orchard: state.orchard
            ? {
                  ...newOrchard(),
                  log: state.orchard.log || {},
                  logClaimed: state.orchard.logClaimed || {},
                  ...(state.orchard.greffes ? { greffes: state.orchard.greffes } : {}),
              }
            : null,
        compan: state.compan ? { ...state.compan, defi: null } : null,
        mineDeep: state.mineDeep ? { ...state.mineDeep, floor: 1, grid: null, sonarUsed: false } : null,
        champi: state.champi
            ? {
                  built: false,
                  tier: 0,
                  beds: [],
                  humidity: 100,
                  lastMist: 0,
                  up: {},
                  book: { ...(state.champi.book || {}) },
                  claimed: [...(state.champi.claimed || [])],
                  lastPick: null,
              }
            : null,
        holiday: state.holiday,
        farmTheme: theme || 'none',
        // la cave garde ses étagères, son équipement, sa cote, son palmarès et ses trophées ; les lots partent avec la ferme
        cave: {
            ...newState().cave,
            shelves: state.cave.shelves,
            gear: state.cave.gear,
            cote: state.cave.cote,
            uid: state.cave.uid,
            legends: state.cave.legends || {},
            mill: state.cave.mill || null,
            seen: state.cave.seen || {},
        },
        // le château garde sa réputation, ses classements et ses médailles ; visiteurs et primeurs repartent avec la ferme
        chateau: {
            ...newChateau(),
            rep: (state.chateau || {}).rep || 0,
            classes: (state.chateau && state.chateau.classes) || newChateau().classes,
            medals: (state.chateau && state.chateau.medals) || newChateau().medals,
        },
        // le coffre garde sa taille ; ce qu'il contient part avec la ferme
        vault: { lvl: (state.vault && state.vault.lvl) || 0, slots: [] },
        contest: state.contest,
        lastContest: state.lastContest,
        contestHist: state.contestHist,
        day: state.day,
        weather: state.weather,
        nextWeather: state.nextWeather,
    };
    setState({ ...newState(), ...keep, skills161: true, lv14: true, lv18: true, lv136: true, lv156: true, lv1109: true, lv1174: true, lv1267: true });
    fillGrid();
    ensurePastures();
    ensureOrchard();
    ensureIsland();
    ensureOasis();
    ensureNord();
    ensureAsie();
    ensureGenetics();
    state.truck.arriveAt = now() + 60000;
    ensureVillagers();
    addPhoto('ui', 'ribbon', 'Une nouvelle ferme', `${state.prestige.rubans} rubans en poche`);
    ensureQuests();
    sfx('level');
    buzz(60);
    emit('reset', 'prestige');
    toast(`Nouvelle ferme ! Vous gardez ${state.prestige.rubans} ruban${state.prestige.rubans > 1 ? 's' : ''}`, ['ui', 'ribbon']);
    return true;
}

export function abandonChallenge() {
    state.challenge = null;
    toast('Défi abandonné : la ferme reprend ses règles normales', ['ui', 'flag']);
    return true;
}

// ---------------- 1.187 : Boutique des Rubans (conforts & titres permanents) ----------------
export const RIBBON_SHOP = [
    { id: 'vaultPlus', name: 'Grand Coffre-Fort', desc: '+10 places permanentes au Coffre de la grange', cost: 6, icon: ['ui', 'vault'] },
    { id: 'henriPlus', name: 'Contremaître d’Élite', desc: '+1 recette maintenue simultanément par Henri', cost: 8, icon: ['villager', 'henri'] },
    { id: 'stallPlus', name: 'Étal Royal', desc: '+2 places permanentes à l’étal de la ferme', cost: 8, icon: ['ui', 'stall'] },
    { id: 'xpBoost', name: 'Bourse du Domaine', desc: '+10 % d’expérience sur toutes vos actions, pour toujours', cost: 10, icon: ['ui', 'xp'] },
    { id: 'titleBaron', name: 'Titre « Baron de la Vallée »', desc: 'Sceau honorifique permanent sur votre fiche de Prestige', cost: 4, icon: ['ui', 'hCouronne'] },
    { id: 'goldCrest', name: 'Blason d’Or', desc: 'Insigne doré d’héritage permanent du domaine', cost: 5, icon: ['ui', 'ribbon'] },
];

export const ribbonHas = id => !!(state.ribbonShop && state.ribbonShop[id]);

export function buyRibbonPerk(id, at) {
    const p = RIBBON_SHOP.find(x => x.id === id);
    if (!p || ribbonHas(id)) return false;
    if ((state.prestige.rubans || 0) < p.cost) {
        toast(`Il faut ${p.cost} rubans pour « ${p.name} »`, ['ui', 'ribbon']);
        sfx('error');
        return false;
    }
    state.prestige.rubans -= p.cost;
    state.ribbonShop = state.ribbonShop || {};
    state.ribbonShop[id] = true;
    sfx('level');
    buzz(24);
    toast(`Boutique des Rubans : « ${p.name} » débloqué pour toujours !`, p.icon);
    return true;
}
