// Le joueur : argent, expérience et niveaux, équipement, compétences, succès et cadeau du jour.
import { JOUR } from '../data/jour.js';
import { PRESTIGE_BOX_LVL } from '../data/maison.js';
import { PUZZLES } from '../data/puzzles.js';
import { GIANT, GIANT_SIZES, GIANT_SPECIES } from '../data/giants.js';
import { state, lvOk } from '../core/state.js';
import { today, now } from '../core/clock.js';
import { fmt, dateKey, fill } from '../core/format.js';
import { emit, toast, sfx, buzz, burst, float } from '../core/bus.js';
import { RONDE_LVL } from '../data/ronde.js';
import { ITEMS } from '../data/items.js';
import { ANIMALS, BIRTHS } from '../data/animals.js';
import { FAIR, COMICE, ASSOC_LVL } from '../data/elevage.js';
import { MACHINES, RECIPES } from '../data/machines.js';
import { UPGRADES, DECOS, DOG, GH, STYLE_LVL, ORCHARD, CROW_LVL } from '../data/farm.js';
import { NIGHT } from '../data/night.js';
import { CHAPTERS, PROJECTS, NEIGHBOR_LVL, chapterNum, chapterAfter } from '../data/village.js';
import { NATURE } from '../data/nature.js';
import { POND_UNLOCKS } from '../data/fishing.js';
import { NATURE_UNLOCKS } from '../data/nature.js';
import { ORCHARD_UNLOCKS, ORCHARD_UNLOCKS_2 } from '../data/orchard.js';
import { ISLAND } from '../data/island.js';
import { GENETICS } from '../data/genetics.js';
import { CAVE_LVL } from '../data/cave.js';
import { PERFUME_LVL } from '../data/perfume.js';
import { CONF_LVL } from '../data/confiserie.js';
import { EPICERIE_LVL } from '../data/epicerie.js';
import { TABLE_LVL } from '../data/table.js';
import { FROMAGE_LVL } from '../data/fromagerie.js';
import { DOMWINE_LVL } from '../data/domwine.js';
import { PAT_LVL } from '../data/patisserie.js';
import { HARAS_LVL } from '../data/haras.js';
import { COMP_LVL } from '../data/companions.js';
import { INCIDENT_LVL, RARE_EVENT_LVL } from '../data/surprises.js';
import { CONTRACT_LVL, CONTEST_LVL, LEAGUES, CARGO, ARMAND, NMARKET, VAULT } from '../data/commerce.js';
import { DOMAINE_LVL, WORKS_LVL, WORK_IDS } from '../data/domaine.js';
import { MEAD } from '../data/abbey.js';
import { FAMILY } from '../data/family.js';
import { LEVEL_GIFTS, LEVEL_DECOS, levelCoins } from '../data/niveaux.js';
import { LATER_1267 } from '../data/legacy-levels.js';
import { CAMPING } from '../data/camping.js';
import { OASIS } from '../data/oasis.js';
import { NORD } from '../data/nord.js';
import { ASIE } from '../data/asie.js';
import { BLANCHE } from '../data/blanche.js';
import { VALLEE } from '../data/projets.js';
import { LEVAIN } from '../data/levain.js';
import { REINES } from '../data/reines.js';
import { MUSEUM_WINGS, MUSEUM_BY_WING } from '../data/museum.js';
import { CHAMPI_LVL } from '../data/champi.js';
import { APIARY } from '../data/apiary.js';
import { DAILY_REWARDS, HOLIDAY_LVL } from '../data/world.js';
import { levelGate, starGoalsReady, STAR_GOALS_XP } from './goals.js';
import { NIGHT_BATCH, MACH_CHAR, LANE2_LVL, BALANCE, MAX_LEVEL, MAX_LEVEL_80, MAX_LEVEL_64, MAX_LEVEL_60, RENOWN_XP, ACH_REWARDS, MEDALS, CAP_REQ, MASTERY_LVL, HOUSE, FARMHAND, ALBUM_LEVELS } from '../data/progress.js';
import { ACHIEVEMENTS, SKILLS } from '../data/meta.js';
import { trackDayEarn, record } from './book.js';
import { renownStar } from './mastery.js';
import { addPhoto } from './style.js';
import { tip } from './tips.js';
import { isInSeason } from './world.js';
import { tcgGivePacks, tcgOwnedCount } from './tcg.js';
import { MAMIE_LVL } from './mamie.js';
import { cheminLa, ligneLa, maFerme } from '../core/ferme.js';
import { ensureQuests } from './orders.js';
import { STALL_LEVELS } from './stall.js';
import { lv80, oldLvl } from '../data/lv80.js';
import { lv100, oldLvl80 } from '../data/lv100.js';
import { ambShare } from './lantern.js';
import { blessing } from './bienfaits.js';

// ---------------- argent ----------------
export function earn(amount, at) {
    if (!Number.isFinite(amount)) return;
    amount = Math.floor(amount);
    if (amount <= 0) return;
    state.money += amount;
    state.stats.earned += amount;
    state.stats.earnedRun += amount;
    trackDayEarn(amount);
    emit('earn', { amount, at });
}

export function spend(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    state.money -= amount;
    emit('spend', amount);
}

// ---------------- multiplicateurs généraux ----------------
const msBonus = key => {
    const M = state.museum;
    if (!M || !M.donated) return 0;
    const w = MUSEUM_WINGS.find(x => x.bonusKey === key);
    if (!w) return 0;
    const ids = MUSEUM_BY_WING[w.id] || [];
    const n = ids.filter(id => M.donated[id]).length;
    return n >= ids.length ? w.fullPct / 100 : n >= Math.ceil(ids.length / 2) ? w.halfPct / 100 : 0;
};
export const effectiveRubans = (r = (state.prestige && state.prestige.rubans) || 0) => (r <= 15 ? r : 15 + Math.sqrt((r - 15) * 15));
const feastMult = () => {
    const f = state.family;
    return f && f.feastUntil && now() < f.feastUntil ? 1 + (f.feastLvl >= 2 ? 0.25 : 0.15) : 1;
};
export const speedMult = () => (1 + state.upgrades.speed * 0.1) * (1 + effectiveRubans() * 0.03) * feastMult() * (1 + blessing('speed'));
export const priceMult = () => (1 + state.upgrades.price * 0.1) * (1 + effectiveRubans() * 0.05) * (1 + rank('gab') * 0.04) * (1 + msBonus('sell') + blessing('sell'));
export const rollYield = kind =>
    Math.random() < state.upgrades.yield * 0.1 + (kind === 'crop' ? rank('bounty') * 0.04 : kind === 'animal' ? rank('pasture') * 0.05 : 0) ? 2 : 1;

// ---------------- expérience et niveaux ----------------
// la courbe des 40 niveaux (jusqu'à la 1.3)
export const getXpReqOld = lvl => {
    const B = BALANCE,
        early = l => B.xpBase * Math.pow(B.xpGrowth, l - 1);
    const xp = lvl <= B.xpKnee ? early(lvl) : early(B.xpKnee) + B.xpA * Math.pow(lvl - B.xpKnee, B.xpP);
    return Math.round(xp / 10) * 10;
};
// 1.4 : 50 niveaux. La courbe reprend celle des 40 niveaux, étirée (×39/49) et un peu allongée (xpK)
const cumOld = x => {
    let s = 0,
        i = 1;
    for (; i + 1 <= x; i++) s += getXpReqOld(i);
    return s + (x - i) * getXpReqOld(i);
};
const REQ50 = [];
export const getXpReq50 = lvl => {
    if (REQ50[lvl] === undefined) {
        const cum = L => BALANCE.xpK * cumOld(1 + ((L - 1) * 39) / 49);
        REQ50[lvl] = Math.round((cum(lvl + 1) - cum(lvl)) / 10) * 10;
    }
    return REQ50[lvl];
};
// 1.36 : 60 niveaux. La même forme de courbe, étirée sur 60 niveaux (×39/59) et réglée (xpK60) avec le robot :
// environ 5 heures de jeu de plus qu'avec les 50 niveaux pour atteindre le maximum
const REQ60 = [];
export const getXpReq60 = lvl => {
    if (REQ60[lvl] === undefined) {
        const cum = L => BALANCE.xpK60 * cumOld(1 + ((L - 1) * 39) / 59);
        REQ60[lvl] = Math.round((cum(lvl + 1) - cum(lvl)) / 10) * 10;
    }
    return REQ60[lvl];
};
// 1.56 : 64 niveaux. Jusqu'au 49, la courbe des 60 niveaux ; de 50 à 63, une pente douce (127 000 puis environ 2 000 de plus par niveau)
// 1.60 : les premiers niveaux allaient trop vite ; du 2 au 14, il faut plus d'expérience (× 2,2 au niveau 2, de moins en moins jusqu'au 15)
export const earlySlow = lvl => (lvl >= 2 && lvl < BALANCE.slowTo ? 1 + (BALANCE.slowMax - 1) * ((BALANCE.slowTo - lvl) / (BALANCE.slowTo - 2)) : 1);
export const getXpReq64 = lvl =>
    lvl < BALANCE.xp64.from
        ? Math.round((getXpReq60(lvl) * earlySlow(lvl)) / 10) * 10
        : Math.round((BALANCE.xp64.first + (lvl - BALANCE.xp64.from) * BALANCE.xp64.step) / 10) * 10;
// 1.109 → 1.174 : 100 niveaux. De 1 à 39 rien ne change ; de 40 à 99 une pente progressive plus exigeante (~47-49 h au total)
export const getXpReq = lvl => {
    if (lvl === 1) return BALANCE.xpLvl1;
    if (lvl < BALANCE.xp80.from) return getXpReq64(lvl);
    if (lvl < BALANCE.xp100.from) return Math.round((BALANCE.xp80.first + (lvl - BALANCE.xp80.from) * BALANCE.xp80.step) / 10) * 10;
    const d = lvl - BALANCE.xp100.from;
    return Math.round((BALANCE.xp100.first + d * BALANCE.xp100.step + d * d * BALANCE.xp100.quad) / 10) * 10;
};
// expérience totale pour atteindre un niveau
export const xpToReach = (L, req = getXpReq) => {
    let s = 0;
    for (let l = 1; l < L; l++) s += req(l);
    return s;
};

// 1.4 : une partie des 40 niveaux passe à l'échelle des 50, à expérience totale égale (on garde l'avance)
export function migrateLevels14() {
    const OLD_MAX = 40,
        NEW_MAX = 50;
    const toNew = (lvl, xp) => {
        if (lvl >= OLD_MAX) return [NEW_MAX, xp];
        const tot = xpToReach(lvl, getXpReqOld) + xp;
        let L = 1;
        while (L < NEW_MAX && xpToReach(L + 1, getXpReq50) <= tot) L++;
        return [L, Math.max(0, tot - xpToReach(L, getXpReq50))];
    };
    const before = Math.min(state.level, OLD_MAX);
    [state.level, state.xp] = toNew(before, state.xp);
    // ce qui était ouvert avec l'ancien niveau le reste (lvOldLvl : niveau d'avant la 1.4)
    state.lvKeep = {};
    for (const o of [ITEMS, ANIMALS, MACHINES, DECOS, UPGRADES])
        for (const d of Object.values(o)) if (d.lvOld !== undefined && d.lvOld <= before && d.reqLvl > state.level) state.lvKeep[d.id] = true;
    for (const r of Object.values(RECIPES)) if (r.lvOld !== undefined && r.lvOld <= before && r.lvl > state.level) state.lvKeep[r.id] = true;
    state.stats.maxLevel = Math.max(state.level, toNew(Math.min(state.stats.maxLevel || 1, OLD_MAX), 0)[0]);
}

// 1.36 : les niveaux d'avant ne changent pas ; ce qui était ouvert le reste (lv135 : niveau d'avant la 1.36)
export function migrateLevels60() {
    const OLD_MAX = 50;
    const before = Math.min(state.level, OLD_MAX);
    const prevMax = state.stats.maxLevel || 1;
    // au niveau maximum d'avant, les étoiles de renommée redeviennent de l'expérience
    let total = xpToReach(before, getXpReq50) + state.xp + (state.level >= OLD_MAX ? (state.renown || 0) * RENOWN_XP : 0);
    let L = 1;
    while (L < MAX_LEVEL_60 && xpToReach(L + 1, getXpReq60) <= total) L++;
    total -= xpToReach(L, getXpReq60);
    state.level = L;
    state.renown = 0;
    if (L >= MAX_LEVEL_60) {
        state.renown = Math.floor(total / RENOWN_XP);
        total -= state.renown * RENOWN_XP;
    }
    state.xp = total;
    state.lvKeep = state.lvKeep || {};
    for (const o of [ITEMS, ANIMALS, MACHINES, DECOS, UPGRADES])
        for (const d of Object.values(o)) if (d.lv135 !== undefined && d.lv135 <= before && d.reqLvl > state.level) state.lvKeep[d.id] = true;
    for (const r of Object.values(RECIPES)) if (r.lv135 !== undefined && r.lv135 <= before && r.lvl > state.level) state.lvKeep[r.id] = true;
    state.stats.maxLevel = Math.max(state.level, prevMax >= OLD_MAX ? OLD_MAX : 1);
}

// 1.56 : les 60 niveaux passent à 64 ; l'expérience totale est gardée, et ce qui était ouvert le reste (lv155 : niveau d'avant la 1.56)
export function migrateLevels64() {
    const before = Math.min(state.level, MAX_LEVEL_60);
    const prevMax = Math.min(state.stats.maxLevel || 1, MAX_LEVEL_60);
    // au maximum d'avant, les étoiles de renommée redeviennent de l'expérience (elles se refont au nouveau maximum)
    let total = xpToReach(before, getXpReq60) + state.xp + (state.level >= MAX_LEVEL_60 ? (state.renown || 0) * RENOWN_XP : 0);
    let L = 1;
    while (L < MAX_LEVEL_64 && xpToReach(L + 1, getXpReq64) <= total) L++;
    total -= xpToReach(L, getXpReq64);
    state.level = L;
    state.renown = 0;
    if (L >= MAX_LEVEL_64) {
        state.renown = Math.floor(total / RENOWN_XP);
        total -= state.renown * RENOWN_XP;
    }
    state.xp = total;
    state.lvKeep = state.lvKeep || {};
    for (const o of [ITEMS, ANIMALS, MACHINES, DECOS, UPGRADES])
        for (const d of Object.values(o)) if (d.lv155 !== undefined && d.lv155 <= before && d.reqLvl > state.level) state.lvKeep[d.id] = true;
    for (const r of Object.values(RECIPES)) if (r.lv155 !== undefined && r.lv155 <= before && r.lvl > state.level) state.lvKeep[r.id] = true;
    state.stats.maxLevel = Math.max(state.level, prevMax >= MAX_LEVEL_60 ? state.level : prevMax);
}

// 1.109 : les 64 niveaux passent à 80. Une partie au-dessus du niveau 30 arrive au début de sa nouvelle tranche et garde
// tout ce qu'elle avait ouvert (lv108 : niveau d'avant la 1.109)
export function migrateLevels80() {
    const before = Math.min(state.level, MAX_LEVEL_64);
    if (before <= 30) return;
    state.level = before >= MAX_LEVEL_64 ? MAX_LEVEL_80 : lv80(before);
    if (state.level < MAX_LEVEL_80) state.xp = Math.min(state.xp, getXpReq(state.level));
    state.lvKeep = state.lvKeep || {};
    for (const o of [ITEMS, ANIMALS, MACHINES, DECOS, UPGRADES])
        for (const d of Object.values(o)) if (d.lv108 !== undefined && d.lv108 <= before && d.reqLvl > state.level) state.lvKeep[d.id] = true;
    for (const r of Object.values(RECIPES)) if (r.lv108 !== undefined && r.lv108 <= before && r.lvl > state.level) state.lvKeep[r.id] = true;
    state.stats.maxLevel = Math.max(state.level, (state.stats.maxLevel || 1) >= MAX_LEVEL_64 ? MAX_LEVEL_80 : lv80(Math.min(state.stats.maxLevel || 1, MAX_LEVEL_64)));
}

// 1.174 → 1.184 : garde en lvKeep tout ce qu'une sauvegarde pré-1.174 (échelle 80) ou existante avait déjà acquis
export function migrateLevels100() {
    state.lvKeep = state.lvKeep || {};
    const ownedMachines = new Set((state.machines || []).map(m => m.type));
    const ownedAnimals = new Set((state.animals || []).map(a => a.type));
    for (const id of ownedMachines) if (MACHINES[id] && (MACHINES[id].reqLvl || 1) > state.level) state.lvKeep[id] = true;
    for (const id of ownedAnimals) if (ANIMALS[id] && (ANIMALS[id].reqLvl || 1) > state.level) state.lvKeep[id] = true;
    for (const r of Object.values(RECIPES)) {
        if (r.lvl > state.level && ((state.made && state.made[r.id]) || (state.collection && state.collection[r.id]))) state.lvKeep[r.id] = true;
    }
    const isLegacy80 = state.level > 40 && state.level <= MAX_LEVEL_80 && !state.confiserie && !state.mineDeep && !state.asie && !state.tcg;
    if (isLegacy80) {
        const before = state.level;
        for (const o of [ITEMS, ANIMALS, MACHINES, DECOS, UPGRADES])
            for (const d of Object.values(o)) if (d.reqLvl > state.level && Math.floor(oldLvl80(d.reqLvl)) <= before) state.lvKeep[d.id] = true;
        for (const r of Object.values(RECIPES)) if (r.lvl > state.level && Math.floor(oldLvl80(r.lvl)) <= before) state.lvKeep[r.id] = true;
    }
}

// 1.267 : la nouvelle grille des 100 niveaux. Ce qui s'ouvre désormais plus tard reste ouvert dans une partie qui l'avait déjà
export function migrateLevels1267() {
    state.lvKeep = state.lvKeep || {};
    for (const [k, table, field] of [
        ['items', ITEMS, 'reqLvl'],
        ['animals', ANIMALS, 'reqLvl'],
        ['recipes', RECIPES, 'lvl'],
    ])
        for (const [id, was] of Object.entries(LATER_1267[k])) if (table[id] && was <= state.level && table[id][field] > state.level) state.lvKeep[id] = true;
    if (state.level >= 25 && state.level < DOMWINE_LVL) state.lvKeep.domwine = true;
}

export function addXp(amount, at) {
    if (!Number.isFinite(amount)) return;
    amount = Math.floor(amount * (1 + msBonus('xp') + blessing('xp') + (state.ribbonShop && state.ribbonShop.xpBoost ? 0.1 : 0) + 0.03 * ambShare('fete')));
    if (!Number.isFinite(amount) || amount <= 0) return;
    state.xp += amount;
    if (at !== undefined) emit('float', { at, parts: [`+${fmt(amount)}`, ['ui', 'xp']], cls: 'xp', dy: 0, dx: 18 });
    checkLevel();
}

// 1.79 : la réserve d'expérience quand les objectifs du niveau ne sont pas faits : la barre pleine, plus 25 % du niveau suivant
export const XP_RESERVE = 0.25;
export const xpCap = (lvl = state.level) => getXpReq(lvl) + Math.floor(XP_RESERVE * getXpReq(lvl + 1));
export const xpReserveFull = () => state.level < MAX_LEVEL && state.xp >= xpCap();
// 1.61 : le passage de niveau attend que les objectifs du niveau soient faits (l'expérience, elle, continue de monter)
export function checkLevel() {
    const start = state.level;
    let req = getXpReq(state.level);
    while (state.level < MAX_LEVEL && state.xp >= req && levelGate()) {
        state.xp -= req;
        state.level++;
        req = getXpReq(state.level);
    }
    // 1.79 : objectifs pas faits, la réserve d'expérience s'arrête à 25 % du niveau suivant
    if (state.level < MAX_LEVEL && state.xp > xpCap()) {
        state.xp = xpCap();
        if (state.tutorial.done) tip('xpReserve');
    }
    // au niveau maximum, l'expérience se change en étoiles de renommée
    if (state.level >= MAX_LEVEL && state.xp >= RENOWN_XP) {
        let guard = 0;
        while (state.xp >= RENOWN_XP && guard++ < 50) {
            state.xp -= RENOWN_XP;
            renownStar();
        }
        if (state.xp >= RENOWN_XP) state.xp %= RENOWN_XP;
    }
    for (let l = start + 1; l <= state.level; l++) {
        emit('levelUp', { l, gift: giveLevelGift(l) });
        if (ALBUM_LEVELS.includes(l)) addPhoto('ui', 'star', `Niveau ${l}`, 'Un cap pour la ferme');
        // un mot de Mamie aux deux grands paliers de la fin (une seule fois par partie)
        const mot = LEVEL_TIPS[l];
        if (mot && !state.tips[mot] && state.tutorial.done) {
            state.tips[mot] = true;
            emit('tip', mot);
        }
    }
    state.stats.maxLevel = Math.max(state.stats.maxLevel, state.level);
    if (state.level > start) ensureQuests();
}

// 1.267 : le cadeau de passage, versé à chaque niveau. Une ligne par chose reçue : { icon, name }
export function levelGift(lvl) {
    if (lvl < 2) return [];
    const out = [{ icon: ['ui', 'coin'], name: `${fmt(levelCoins(lvl))} pièces`, give: () => earn(levelCoins(lvl)) }];
    const cards = n => out.push({ icon: ['ui', 'meuhcg'], name: n > 1 ? `${n}\u00a0boosters MeuhCG` : '1\u00a0booster MeuhCG', give: () => tcgGivePacks(n) });
    const deco = DECOS[LEVEL_DECOS[lvl]];
    if (deco) {
        out.push({ icon: ['ui', deco.id], name: `${deco.name} (décoration)`, give: () => (state.decorInv[deco.id] = (state.decorInv[deco.id] || 0) + 1) });
        cards(2);
        return out;
    }
    const g = LEVEL_GIFTS[lvl % 10];
    if (!g) return out;
    const n = (g.n || 0) * (1 + Math.floor(lvl / 20)); // les quantités suivent la taille de la ferme
    const named = name => (n > 1 ? `${name} ×${n}` : name);
    if (g.cards) cards(g.cards);
    else if (g.id) out.push({ icon: ['item', g.id], name: named(ITEMS[g.id].name), give: () => (state.inventory[g.id] = (state.inventory[g.id] || 0) + n) });
    else {
        const id = g.seed || seasonSeed();
        out.push({
            icon: ['seed', id],
            // la culture de saison dépend du jour du passage : la fiche d'un niveau à venir ne la nomme pas
            name: named(g.season && lvl > state.level ? 'Graines de saison' : ITEMS[id].seedName),
            give: () => (state.seeds[id] = (state.seeds[id] || 0) + n),
        });
    }
    return out;
}
// le cadeau sur une ligne : l'icône de la décoration quand il y en a une, et la liste
export const giftLine = (lvl, list) => [
    list[lvl % 10 ? 0 : 1].icon,
    `${lvl % 10 ? 'Cadeau du niveau' : 'Cadeau des dix niveaux'} : ${list.map(x => x.name).join(', ')}`,
];
function giveLevelGift(lvl) {
    const list = levelGift(lvl);
    list.forEach(x => x.give());
    return list;
}

// 1.214 : la récompense des objectifs du niveau 100, un dixième d'étoile de renommée
export function claimStarGoals(at) {
    if (!starGoalsReady()) return false;
    state.lvGoals.claimed = state.renown || 0; // avant l'expérience : si elle donne l'étoile, les objectifs suivants arrivent aussitôt
    state.xp += STAR_GOALS_XP;
    sfx('level');
    burst(at, 'gold', 12);
    toast(`Objectifs du niveau ${MAX_LEVEL} faits : +${fmt(STAR_GOALS_XP)} d’expérience de renommée`, ['ui', 'star']);
    checkLevel();
    return true;
}

// expérience qu'il reste à gagner pour atteindre le niveau L
export function xpToLevel(L) {
    let need = -state.xp;
    for (let l = state.level; l < L; l++) need += getXpReq(l);
    return Math.max(0, need);
}

// Ce que débloque un niveau : [{ icon: [sorte, id], name }]
// 1.263 : les nouveautés à montrer au passage du niveau, trois au plus. Les grandes étapes et les machines d'abord,
// puis les bêtes et les cultures, enfin les activités ; les recettes, les décorations et le point de compétence en dernier.
const unlockRank = u => {
    if (u.big) return 0;
    const k = ['machine', 'animal', 'seed'].indexOf(u.icon[0]);
    if (k >= 0) return k + 1;
    if (u.icon[1] === 'skillbook') return 6;
    return /^Décoration|nouvelles? recettes? :|\(au magasin\)$/.test(u.name) ? 5 : 4;
};
export const topUnlocks = (lvl, n = 3) =>
    unlocksAt(lvl)
        .map((u, i) => [unlockRank(u), i, u])
        .sort((a, b) => a[0] - b[0] || a[1] - b[1])
        .slice(0, n)
        .map(x => x[2]);

// 1.263 : les activités du début de partie, proposées dans la ligne de but quand les objectifs du niveau sont faits.
// Une seule par niveau, celle du niveau en cours : on ne rattrape pas toute la liste d'un coup.
export const DISCOVER = [
    { id: 'skills', lvl: 2, icon: ['ui', 'skillbook'], text: 'votre premier point de compétence', go: 'sheet:progress', done: () => skillsSpent() > 0 },
    { id: 'metier', lvl: 3, icon: ['ui', 'star'], text: 'le métier de votre ferme', go: 'sheet:metier', done: () => !!(state.metier && state.metier.id) },
    { id: 'contest', lvl: 4, icon: ['ui', 'podium'], text: 'le concours de la semaine', go: 'village/village#contest' },
    { id: 'puzzles', lvl: 5, icon: ['ui', 'whitefence'], text: 'les casse-tête du jour', go: 'sheet:enclos' },
    { id: 'neighbors', lvl: 6, icon: ['ui', 'heart'], text: 'les fermes voisines', go: 'village/orders' },
    { id: 'dog', lvl: 7, icon: ['ui', 'dog'], text: 'un chien de ferme à adopter', go: 'market/shop#decos', done: () => state.dog.owned },
    { id: 'museum', lvl: 8, icon: ['ui', 'museum'], text: 'le Musée de la vallée', go: 'sheet:museum' },
    { id: 'pond', lvl: 9, icon: ['ui', 'rod'], text: 'la pêche à l’étang', go: 'farm/pond', done: () => state.stats.fish > 0 },
    { id: 'orchard', lvl: 10, icon: ['item', 'apple'], text: 'le verger', go: 'farm/orchard' },
];
export function nextDiscover() {
    const d = DISCOVER.find(x => x.lvl === state.level && cheminLa(x.go) && (x.id !== 'metier' || !maFerme()));
    return d && !state.tips['voir_' + d.id] && !(d.done && d.done()) ? d : null;
}
export const seeDiscover = id => (state.tips['voir_' + id] = true);

export function unlocksAt(lvl) {
    if (!(lvl >= 1)) return [];
    if (lvl === 1) return [{ icon: ['seed', 'wheat'], name: 'Graines de blé, le champ et le magasin', go: 'market/shop#seeds' }];
    const list = [{ icon: ['ui', 'skillbook'], name: '1 point de compétence à placer dans Progrès' }];
    const add = (icon, name) => list.push({ icon, name });
    // les grandes étapes, en tête de liste
    const big = (icon, name) => list.splice(1, 0, { icon, name, big: true });
    Object.values(ITEMS).forEach(x => {
        if (x.reqLvl !== lvl || x.exotic) return;
        if (x.type === 'crop' || x.type === 'tree')
            add(
                ['seed', x.id],
                x.seedName +
                    (x.needProject
                        ? ` (après « ${PROJECTS[x.needProject].name} »)`
                        : x.asie
                          ? ' (aux Terres d’Asie)'
                          : x.nord
                            ? ' (au Grand Nord)'
                            : x.oasis
                              ? ' (à l’oasis)'
                              : x.island
                                ? ' (sur l’île)'
                                : ''),
            );
        else add(['item', x.id], `${x.name} (au magasin)`);
    });
    Object.values(ANIMALS).forEach(x => x.reqLvl === lvl && add(['animal', x.id], x.name));
    // 1.8 : une machine arrive toujours avec ses premières recettes
    Object.values(MACHINES).forEach(x => {
        if (x.reqLvl !== lvl) return;
        const first = Object.values(RECIPES).filter(r => r.machine === x.id && r.lvl === lvl && !r.teacher && !r.fete && !r.holiday);
        add(
            ['machine', x.id],
            x.name +
                (x.needProject ? ` (après « ${PROJECTS[x.needProject].name} »)` : '') +
                (first.length ? ` : ${first.map(r => ITEMS[r.id].name.toLowerCase()).join(', ')}` : ''),
        );
    });
    const recs = Object.values(RECIPES).filter(r => r.lvl === lvl && !r.teacher && r.lvl > MACHINES[r.machine].reqLvl);
    if (recs.length)
        add(
            ['item', recs[0].id],
            `${recs.length} nouvelle${recs.length > 1 ? 's' : ''} recette${recs.length > 1 ? 's' : ''} : ${recs.map(r => ITEMS[r.id].name.toLowerCase()).join(', ')}`,
        );
    Object.values(DECOS).forEach(x => x.reqLvl === lvl && !x.rare && add(['ui', x.id], `Décoration : ${x.name.toLowerCase()}`));
    CHAPTERS.forEach(c => {
        if (c.lvl === lvl && c.n > 1)
            add(
                ['ui', 'village'],
                `${{ hamlet: 'Hameau', port: 'Port', abbey: 'Abbaye', alpine: 'Alpage', domaine: 'Domaine', island: 'Île', station: 'Station', chateau: 'Château', casino: 'Casino' }[c.map] || 'Village'} : chapitre ${chapterNum(c.n)}, « ${c.name} » (après le chapitre ${chapterNum(chapterAfter(c.n))})`,
            );
    });
    Object.values(UPGRADES).forEach(u => u.reqLvl === lvl && add(['ui', u.id], `${u.name} (au magasin)`));
    if (lvl === CARGO.lvl) add(['ui', 'plane'], 'L’avion-cargo : toutes les 48 heures, d’énormes soutes à remplir (onglet Village, commandes)');
    if (lvl === ARMAND.lvl)
        add(
            ['villager', 'armand'],
            'Armand, chef du Grand Hôtel : une fois par semaine, il commande en énorme quantité votre produit phare (onglet Village, commandes)',
        );
    if (lvl === DOMAINE_LVL) {
        add(
            ['ui', 'house'],
            'L’amélioration du domaine : grange, cuisines, aide au champ, commerce, annexes, Armand, cargo, quai et réception (onglet Village)',
        );
        list.push({
            icon: ['ui', 'loop'],
            name: 'Le Tableau d’intendance (Domaine) : 4 paliers pour enchaîner jusqu’à 8 plats ou bières maison dans un même plan de production (Village › Domaine)',
            go: 'sheet:domaine',
        });
    }
    // 1.83.3 : le plat de la semaine de Mamie
    if (lvl === MAMIE_LVL)
        list.push({
            icon: ['villager', 'odette'],
            name: 'Le plat de la semaine de Mamie : chaque lundi, un plat, une boisson ou une de vos bières, à lui livrer : elle paie +50 % tout de suite (Village | Commandes)',
            go: 'village/orders',
        });
    if (lvl === VAULT.lvl) add(['ui', 'vault'], 'Le coffre-fort de la grange : gardez vos plus beaux produits et vos grands crus à l’abri (Grange)');
    if (lvl === NMARKET.lvl)
        add(['ui', 'nmEtal'], 'Le marché des voisins : leurs étals et la demande d’achat, meilleurs avec l’amitié (Marché | Place)');
    if (lvl === COMP_LVL)
        add(
            ['ui', 'cpCarnet'],
            'Les cultures compagnes : des cultures voisines qui s’entraident (ou se gênent), le carnet du potager et le conseil de Mamie (Ferme | Champ)',
        );
    if (lvl === HARAS_LVL)
        big(
            ['ui', 'hEcuries'],
            'Grande étape : le Grand Haras. Écuries et mini-jeux (galop, endurance, dressage, saut), concours de la semaine, élevage et lignées (onglet Animaux)',
        );
    if (lvl === CHAPTERS.find(c => c.n === 19).lvl)
        big(
            ['ui', 'star'],
            'Grande étape : le château et ses vignes. Deux chapitres avec Margaux et l’œnologue Octave, cuvées classées, vente en primeur, boutique et visiteurs, concours des vins (onglet Village, puis Atelier | Cave)',
        );
    if (lvl === CAVE_LVL) add(['ui', 'cave'], 'La cave : affinez fromages et cidres, et vendez-les aux enchères (onglet Atelier, puis Cave)');
    if (lvl === CHAPTERS[0].lvl) add(['ui', 'village'], 'Rénovez le village : premier chapitre (onglet Village)');
    if (lvl === INCIDENT_LVL) add(['ui', 'pest'], 'Des imprévus surviennent à la ferme : réagissez vite !');
    if (lvl === DOG.reqLvl) add(['ui', 'dog'], 'Un chien de ferme à adopter');
    if (lvl === ASSOC_LVL)
        add(['ui', 'cpCarnet'], 'Les associations au pré : certaines espèces s’entraident dans un même pré, d’autres se gênent (Animaux | Prés)');
    if (lvl === COMICE.lvl) add(['ui', 'ribbon'], 'Le Comice agricole : chaque semaine, présentez vos plus belles bêtes (Animaux | Comice)');
    if (lvl === FAIR.lvl) {
        add(['ui', 'hEcusson'], 'La foire aux bestiaux : des acheteurs pour vos bêtes, la réputation de votre élevage (Marché | Foire)');
        add(['animal', 'cow'], 'Les bêtes de choix des voisins, avec un bon gène (Marché | Place)');
    }
    if (lvl === BIRTHS.lvl)
        add(['ui', 'heart'], 'Les naissances au pré : allumez-les pré par pré, deux bêtes de la même espèce auront parfois un petit (Animaux | Prés)');
    if (lvl === BIRTHS.lvl) add(['ui', 'cpCarnet'], 'Le carnet des robes : chaque couleur et chaque motif de vos bêtes, espèce par espèce (Menu, Carnets)');
    if (lvl === NATURE.forest.lvl) add(['item', 'wood'], 'La forêt : coupez du bois (Ferme | Nature)');
    if (lvl === NATURE.mine.lvl) add(['item', 'stone'], 'La mine : cassez des rochers (Ferme | Nature)');
    ORCHARD_UNLOCKS_2.forEach(([l, t]) => l === lvl && add(['item', 'apple'], t.includes('(Ferme') ? t : `${t} (Ferme | Verger)`));
    ORCHARD_UNLOCKS.forEach(([l, t]) => l === lvl && add(['item', 'apple'], t.includes('(Ferme') ? t : `${t} (Ferme | Verger)`));
    NATURE_UNLOCKS.forEach(([l, t]) => l === lvl && add(['ui', 'pickaxe'], t.includes('(Ferme') ? t : `${t} (Ferme | Nature)`));
    POND_UNLOCKS.forEach(([l, t]) => l === lvl && add(['ui', 'rod'], t.includes('(Ferme') ? t : `${t} (Ferme | Pêche)`));
    if (lvl === GH.lvl) add(['ui', 'greenhouse'], 'Serre (à construire dans la ferme)');
    if (lvl === CONTRACT_LVL) add(['ui', 'calendar'], 'Contrats de saison : une grosse livraison par saison, avec un ruban (onglet Village, volet Commandes)');
    if (lvl === RARE_EVENT_LVL) add(['ui', 'fair'], 'Événements rares : foire aux bestiaux, critique gastronomique, nuée de papillons');
    if (lvl === STYLE_LVL) add(['item', 'brush'], 'Personnalisation : clôture, allées, toit et grange (touchez la maison)');
    if (lvl === MASTERY_LVL) {
        add(['ui', 'medalB'], 'Maîtrise des produits : produisez beaucoup pour gagner des étoiles (Livre de la ferme)');
        add(['villager', 'odette'], 'Les histoires de Mamie Odette : une par recette maîtrisée, dans la fiche de chaque plat (Livre de la ferme)');
    }
    if (lvl === HOLIDAY_LVL) add(['ui', 'basket'], 'Les fêtes : Pâques, Halloween et Noël, avec leur recette et leur panier (aux vraies dates)');
    if (lvl === CROW_LVL) add(['ui', 'crow'], 'Les corbeaux viennent picorer le champ : touchez-les pour les chasser');
    if (lvl === CONTEST_LVL) add(['ui', 'podium'], 'Le concours de la semaine : gagnez des points, montez de ligue (onglet Village)');
    if (lvl === NEIGHBOR_LVL) add(['ui', 'heart'], 'Les fermes voisines : aidez-les, gagnez leur amitié et leurs cadeaux (onglet Village, volet Commandes)');
    if (STALL_LEVELS.includes(lvl)) add(['ui', 'stall'], 'Une place de plus à l’étal (onglet Marché)');
    if (lvl === NIGHT.lvl)
        add(['ui', 'firefly'], 'La nuit : au printemps et en été, vos récoltes de nuit remplissent un bocal de lucioles ; étoiles filantes pour faire un vœu');
    if (lvl === ORCHARD.lvl) add(['ui', 'appleCart'], 'Le verger : plantez vos arbres, ils donnent des fruits longtemps (Ferme | Verger)');
    if (lvl === NIGHT.marketLvl) add(['ui', 'lantern'], 'Le marché de nuit : les soirs d’été, des graines et des décorations rares (Marché | Place)');
    HOUSE.forEach((h, k) => h.lvl === lvl && add(['ui', 'house'], `Maison de la ferme, niveau ${k} : ${h.bonus.toLowerCase()}`));
    FARMHAND.forEach((h, k) => h && h.lvl === lvl && add(['villager', 'theo'], `Commis de ferme, niveau ${k} : ${h.plots} parcelles`));
    LEAGUES.forEach(g => {
        if (g.lvl === lvl && g.lvl > CONTEST_LVL) add(['ui', 'podium'], `Concours : la ligue ${g.name.toLowerCase()} est ouverte (gagnez pour y monter)`);
    });
    // 1.139 : ce qui manquait à la liste (famille, camping, oasis, Grand Nord, ruchers, dépendances, deuxième poste, métier)
    const addGo = (go, icon, name) => list.push({ icon, name, go });
    const bigGo = (go, icon, name) => list.splice(1, 0, { icon, name, big: true, go });
    if (lvl === NATURE.mine.lvl) {
        addGo('farm/nature#deep', ['ui', 'mineDeep'], 'La mine souterraine : 40 étages à explorer, géodes et reliques (Ferme › Nature)');
        addGo('sheet:museum', ['ui', 'museum'], 'Le Musée de la vallée : 32 pièces à exposer et 4 bonus permanents (Menu › Musée)');
    }
    if (lvl === CHAMPI_LVL)
        bigGo('farm/nature#champi', ['ui', 'champi'], 'Grande étape : la Champignonnière (12 espèces nobles, 5 substrats, volées successives et Carnet du myciculteur), Ferme › Nature');
    if (lvl === 28) addGo('sheet:house', ['villager', 'lina'], 'L’Équipe du Domaine : Lina aux prés (Maison › Équipe)');
    if (lvl === 30) addGo('sheet:house', ['villager', 'milo'], 'L’Équipe du Domaine : Milo pour les nasses, le filet de mer, les ruches, le verger et la forêt (Maison › Équipe)');
    if (lvl === 32) addGo('sheet:house', ['villager', 'henri'], 'L’Équipe du Domaine : Henri à l’atelier pour maintenir vos stocks (Maison › Équipe)');
    if (lvl === 60) addGo('farm/nature#deep', ['ui', 'mineDeep'], 'Mine souterraine : les abysses d’obsidienne (étages 31 à 40)');
    if (lvl === PRESTIGE_BOX_LVL && maFerme()) bigGo('machines/maison', ['ui', 'maison'], 'Grande étape : la Maison. Composez des paquets de trois produits et vendez-les sous votre marque (Atelier › Maison)');
    if (lvl === 62 && !maFerme()) addGo('machines/maison', ['ui', 'maison'], 'La Maison Prestige : composez des Coffrets Prestige multi-ateliers (Cave/Brasserie + Confiserie + Parfum)');
    if (lvl === 65) addGo('sheet:house', ['villager', 'camille'], 'L’Équipe du Domaine : Camille, intendante des contrées (Maison › Équipe)');
    if (lvl === 3) addGo('sheet:metier', ['ui', 'star'], 'Votre métier : maraîcher, éleveur, arboriculteur, cuisinier, vigneron, pêcheur ou artisan (Menu, Métiers)');
    for (const [go, icon, name] of (maFerme() && maFerme().annonces && maFerme().annonces[lvl]) || []) addGo(go, icon, name);
    if (lvl === LANE2_LVL) addGo('machines/workshop', ['machine', 'mill'], 'Le deuxième poste : une machine fait deux lots à la fois (fiche de la machine)');
    if (lvl === MACH_CHAR.lvl) addGo('machines/workshop', ['ui', 'plVive'], `Le caractère des machines : après ${MACH_CHAR.lots[0]} lots, une machine devient vive, économe ou soignée (fiche de la machine)`);
    if (lvl === NIGHT_BATCH.lvl) addGo('machines/workshop', ['ui', 'lantern'], 'La fournée de nuit : une recette en grande quantité, prête à votre retour (Atelier | Production)');
    if (lvl === WORKS_LVL) addGo('village/village', ['ui', 'house'], `Les dépendances du domaine : ${WORK_IDS.length} bâtiments d’apparat, trois niveaux chacun (Village › Domaine)`);
    Object.entries(APIARY).forEach(([k, a]) => a && a.lvl === lvl && a.name && addGo(`farm/island#${k === 'island' ? 'isle' : k}-grove`, ['ui', a.icon], `${a.name} : des ruches qui ne butinent que leur contrée`));
    if (lvl === DOMWINE_LVL)
        bigGo(
            'village/domaine#vignoble',
            ['ui', 'domWine'],
            'Grande étape : le Grand Domaine Viticole (5 terroirs, vignes centenaires, assemblages au Chai et bouteilles personnalisées), Village › Domaine',
        );
    if (lvl === FROMAGE_LVL)
        bigGo(
            'machines/fromagerie',
            ['ui', 'fromagerie'],
            'Grande étape : la Fromagerie d’Artisan (11 laits, 6 croûtes, 20 cœurs de terroir, claies d’affinage et 18 Grands Classiques), Atelier › Créations',
        );
    if (lvl === TABLE_LVL)
        bigGo(
            'machines/counter#table',
            ['ui', 'toque'],
            'Grande étape : la Table d’hôtes (menus gastronomiques en 5 choix, accords Mets et Vins et Livre d’Or à 5 Toques), Atelier › Comptoir',
        );
    if (lvl === PAT_LVL)
        bigGo(
            'machines/patisserie',
            ['ui', 'patisserie'],
            'Grande étape : la Haute Pâtisserie (entremets, tartes haute couture et pièces montées sur mesure à 7 couches), Atelier › Créations',
        );
    if (lvl === EPICERIE_LVL)
        bigGo(
            'machines/epicerie',
            ['ui', 'epicerie'],
            'Grande étape : l’Atelier d’Épicerie fine (moutardes, huiles infusées, vinaigres balsamiques et condiments de terroir), Atelier › Créations',
        );
    if (lvl === CONF_LVL)
        bigGo('machines/confiserie', ['ui', 'confiserie'], 'Grande étape : l’Atelier Confiserie (chocolats, caramels aux miels de fleurs, berlingots et 3 mini-jeux inédits), Atelier › Créations');
    if (lvl === PERFUME_LVL)
        bigGo('machines/perfume', ['ui', 'senteurs'], 'Grande étape : les Senteurs (vos parfums en flacon, vos bougies et la lanterne du champ), Atelier › Créations');
    for (const [k, d] of Object.entries(PUZZLES)) if (lvl === d.lvl) addGo(`sheet:${k}`, d.icon, `${d.name} : trois casse-tête par jour, du plus petit au plus grand (Menu › Casse-tête)`);
    if (lvl === GIANT.lvl) bigGo('farm/field', ['ui', 'giant'], 'Grande étape : le Géant, un légume gardé des semaines au champ, à soigner et à peser (Ferme › Champ)');
    if (lvl === JOUR.lvl) bigGo('sheet:jour', ['ui', 'jour'], 'Grande étape : la ferme d’un jour, une petite partie à part avec un but, un temps et des règles tirées au sort (Menu)');
    const size = GIANT_SIZES.find(z => z.lvl === lvl && z.lvl > GIANT.lvl);
    const giant = Object.values(GIANT_SPECIES).find(s => lvl > GIANT.lvl && ITEMS[s.id].reqLvl === lvl);
    if (giant && !giant.zone) addGo('farm/field', ['item', giant.id], `${ITEMS[giant.id].name} : ce légume peut aussi devenir géant (Ferme › Champ)`);
    if (giant && giant.zone)
        addGo(`farm/island${giant.zone === 'asie' ? '#asie' : ''}`, ['item', giant.id], `${ITEMS[giant.id].name} : cette culture peut aussi devenir géante, dans sa contrée (Ferme › Voyages)`);
    if (size) addGo('farm/field', ['ui', 'giant'], `Le Géant peut s’étendre sur ${size.n} cases (Ferme › Champ)`);
    if (lvl === MEAD.lvl)
        addGo('machines/creations', ['ui', 'beer'], 'L’hydromel : du miel, de l’eau et du temps, dans les cuves de la brasserie (Atelier › Créations)');
    if (lvl === FAMILY.lvl) bigGo('village/family', ['ui', 'fmHome'], 'Grande étape : la famille (faire la cour, se marier, des enfants), Village › Famille');
    if (lvl === CAMPING.lvl) bigGo('village/camping', ['ui', 'tent'], 'Grande étape : le camping, la Maison de la ferme et la fête de la vallée (Village › Camping, Atelier › Maison)');
    if (lvl === OASIS.lvl) bigGo('farm/island#oasis', ['ui', 'oaVoyages'], 'Grande étape : l’oasis, après « La source d’Idris » (Ferme › Voyages)');
    if (lvl === NORD.lvl) bigGo('farm/island#nord', ['ui', 'noTraineau'], 'Grande étape : le Grand Nord, après « Le poêle de Tuomas » (Ferme › Voyages)');
    if (lvl === VALLEE.lvl) addGo('sheet:vallee', ['ui', 'village'], 'Les projets de la vallée : un villageois a une idée, et il lui faut l’aide de huit lieux de la ferme');
    if (lvl === RONDE_LVL) addGo('sheet:ronde', ['ui', 'dog'], 'La ronde de la ferme : un seul geste pour ramasser partout, avec le bilan au bout (Menu)');
    if (lvl === LEVAIN.lvl) addGo('sheet:levain', ['ui', 'lv_deborde_doux_1'], 'Le levain : un bocal à nourrir chaque jour, qui donne son goût à vos pains (Atelier, four à pain)');
    if (lvl === REINES.lvl) addGo('sheet:rucher', ['ui', 'reine'], 'Les reines du rucher : un caractère, un vœu et une lignée pour vos ruches (touchez une ruche vide)');
    if (lvl === BLANCHE.lvl) addGo('farm/island#blanche', ['ui', 'bl_carte'], 'La carte blanche : une terre inconnue à explorer chaque semaine (Ferme › Voyages)');
    if (lvl === ASIE.lvl) bigGo('farm/island#asie', ['ui', 'asJonque'], 'Grande étape : les Terres d’Asie, après « Les rizières de Mei » (Ferme › Voyages)');
    if (lvl === ORCHARD.lvl) big(['ui', 'appleCart'], 'Grande étape : le verger');
    if (lvl === GH.lvl) big(['ui', 'greenhouse'], 'Grande étape : la serre');
    if (lvl === DOMAINE_LVL) big(['ui', 'house'], 'Grande étape : le domaine, un puits pour vos pièces');
    if (lvl === CAVE_LVL) big(['ui', 'barrel'], 'Grande étape : la cave et ses enchères');
    if (lvl === CHAPTERS[4].lvl) big(['villager', 'theo'], 'Grande étape : le hameau, puis Théo le commis (avec le pont)');
    if (lvl === CHAPTERS[6].lvl) big(['ui', 'boat'], 'Grande étape : le port (pêche en mer, bateau de livraison)');
    if (lvl === CHAPTERS[16].lvl) big(['ui', 'beer'], 'Grande étape : l’abbaye et sa brasserie (vos propres bières)');
    if (lvl === CHAPTERS[16].lvl)
        add(['ui', 'vat'], 'La brasserie : un malt, du houblon et vos ingrédients ; nommez vos bières (après « La salle de brassage »)');
    if (lvl === CHAPTERS[17].lvl) add(['ui', 'barrel'], 'Les bières en fût, à la cave (après « Le cellier à fûts »)');
    if (lvl === ISLAND.lvl) big(['item', 'coconut'], 'Grande étape : l’île aux Alizés (cultures et verger tropicaux)');
    if (lvl === GENETICS.lvl) big(['ui', 'search'], 'Grande étape : la station de recherche et la génétique');
    if (lvl === CHAPTERS[15].lvl) big(['ui', 'trophy'], 'Grande étape : le grand hall du Comice (une catégorie de plus, des prix doublés)');
    if (lvl === CHAPTERS[8].lvl) big(['ui', 'mountain'], 'Grande étape : l’alpage et la transhumance');
    if (lvl === MAX_LEVEL) {
        big(['ui', 'cupGold'], 'Grande étape : grands défis, renommée, prestige et Ferme légendaire');
        add(['ui', 'star'], 'Niveau maximum : l’expérience vous rapporte désormais des étoiles de renommée');
        add(['ui', 'goldCow'], 'Visez le titre de Ferme légendaire (Livre de la ferme)');
        add(['ui', 'ribbon'], 'Vendre la ferme : repartez de zéro avec des rubans, des bonus pour toujours (Progrès)');
        add(['ui', 'cupGold'], 'Les grands défis : un défi de deux semaines, des médailles et des décorations uniques (volet Commandes)');
    }
    return list.map(u => ({ ...u, go: unlockGo(u) })).filter(ligneLa);
}

// 1.42 : où mène chaque ligne de la fiche des niveaux (un toucher y emmène)
const UNLOCK_GO = [
    ['amélioration du domaine', 'sheet:domaine'],
    ['point de compétence', 'sheet:progress'],
    ['Graines de blé, le champ', 'market/shop#seeds'],
    ['nouvelle recette', null], // voir plus bas : la machine de la recette
    ['avion-cargo', 'village/orders'],
    ['Armand', 'village/orders'],
    ['coffre-fort', 'sheet:vault'],
    ['marché des voisins', 'market/place'],
    ['cultures compagnes', 'sheet:companions'],
    ['Grand Haras', 'animals/haras'],
    ['naissances au pré', 'animals/pasture'],
    ['associations au pré', 'animals/pasture'],
    ['carnet des robes', 'sheet:herdbook'],
    ['foire aux bestiaux', 'market/fair'],
    ['bêtes de choix des voisins', 'market/place'],
    ['château et ses vignes', 'machines/cave'],
    ['La cave : affinez', 'machines/cave'],
    ['Grande étape : la cave', 'machines/cave'],
    ['bières en fût', 'machines/cave'],
    ['Rénovez le village', 'village/village#story'],
    ['chapitre', 'village/village#story'],
    ['imprévus', 'farm/field'],
    ['chien de ferme', 'market/shop#decos'],
    ['La forêt', 'farm/nature#surface'],
    ['La mine', 'farm/nature#quarry'],
    ['(Ferme | Nature)', 'farm/nature'],
    ['(Ferme | Verger)', 'farm/orchard'],
    ['(Ferme | Pêche)', 'farm/pond'],
    ['Serre', 'farm/field'],
    ['la serre', 'farm/field'],
    ['Contrats de saison', 'village/orders'],
    ['Événements rares', 'village/orders'],
    ['Personnalisation', 'sheet:house'],
    ['Maîtrise des produits', 'sheet:book'],
    ['histoires de Mamie', 'sheet:book'],
    ['Les fêtes', 'village/orders'],
    ['corbeaux', 'farm/field'],
    ['concours de la semaine', 'village/village#contest'],
    ['Concours : la ligue', 'village/village#contest'],
    ['fermes voisines', 'village/orders'],
    ['place de plus à l’étal', 'market/sell'],
    ['La nuit', 'farm/field'],
    ['Le verger', 'farm/orchard'],
    ['le verger', 'farm/orchard'],
    ['marché de nuit', 'market/place'],
    ['le domaine', 'sheet:domaine'],
    ['le hameau', 'village/village#story'],
    ['le port', 'village/village#story'],
    ['abbaye', 'machines/brew'],
    ['La brasserie', 'machines/brew'],
    ['île aux Alizés', 'farm/island#isle'],
    ['oasis', 'farm/island#oasis'],
    ['Grand Nord', 'farm/island#nord'],
    ['Terres d’Asie', 'farm/island#asie'],
    ['génétique', 'machines/lab'],
    ['grand hall du Comice', 'animals/comice'],
    ['Comice agricole', 'animals/comice'],
    ['alpage', 'animals'],
    ['grands défis, renommée', 'village/orders'],
    ['Les grands défis', 'village/orders'],
    ['étoiles de renommée', 'sheet:progress'],
    ['Ferme légendaire', 'sheet:book'],
    ['Vendre la ferme', 'sheet:prestige'],
    ['Maison de la ferme', 'sheet:house'],
    ['Commis de ferme', 'sheet:house'],
];
const LEVEL_TIPS = { [lv100(lv80(61))]: 'lvl61', [MAX_LEVEL]: 'lvl64' }; // 1.174 : 80 et 100
const plain = t => String(t).replace(/[\u00a0\u202f]/g, ' ');
export function unlockGo(u) {
    if (u.go) return u.go;
    const [kind, id] = u.icon || [];
    const name = plain(u.name);
    if (kind === 'seed')
        return ITEMS[id] && ITEMS[id].asie
            ? 'farm/island#asie'
            : ITEMS[id] && ITEMS[id].nord
              ? 'farm/island#nord'
              : ITEMS[id] && ITEMS[id].oasis
                ? 'farm/island#oasis'
                : ITEMS[id] && ITEMS[id].island
                  ? 'farm/island#isle'
                  : 'market/shop#seeds';
    if (kind === 'animal') return 'market/shop#animals';
    if (kind === 'machine') return (state.machines || []).some(m => m.type === id) ? 'machines/workshop' : 'market/shop#machines';
    if (kind === 'item' && /nouvelles? recettes?/.test(name)) return 'produce:' + id;
    if (name.includes('(au magasin)')) return 'market/shop#gear';
    if (kind === 'ui' && DECOS[id] && name.startsWith('Décoration')) return 'market/shop#decos';
    const hit = UNLOCK_GO.find(([k, g]) => g && name.includes(plain(k)));
    return hit ? hit[1] : null;
}

// ---------------- équipement de la ferme ----------------
export const upgradeCost = id => Math.floor(UPGRADES[id].baseCost * Math.pow(UPGRADES[id].mult, state.upgrades[id] || 0));
export const upgradeOpen = id => lvOk(UPGRADES[id]);

export function buyUpgrade(id, at) {
    const u = UPGRADES[id];
    state.upgrades[id] = state.upgrades[id] || 0;
    if (state.upgrades[id] >= u.maxLvl || !upgradeOpen(id)) return false;
    const cost = upgradeCost(id);
    if (state.money < cost) return false;
    spend(cost);
    state.upgrades[id]++;
    sfx('level');
    buzz(20);
    burst(at, 'sparkle', 14);
    float(at, [`${u.name} niv. ${state.upgrades[id]}`], '', -20);
    return true;
}

// ---------------- cadeau du jour ----------------
// 1.219 : la somme suit mieux le niveau (au 16, 170 pièces ne valaient plus le détour)
export const dailyCoins = r => Math.round((r.coins * (1 + state.level * 0.15 + (state.level - 1) ** 2 * 0.02)) / 10) * 10;
// la plus belle culture du champ qui pousse en ce moment
function seasonSeed() {
    const best = Object.values(ITEMS)
        .filter(d => d.type === 'crop' && !d.exotic && !d.ghOnly && !d.island && !d.oasis && !d.nord && !d.asie && !d.needProject && lvOk(d))
        .filter(d => isInSeason(d.id))
        .sort((a, b) => b.reqLvl - a.reqLvl)[0];
    return best ? best.id : 'wheat';
}
// la surprise du jour, avec les pièces : { icon, n, name, give }
export function dailyExtra(r, ahead = 0) {
    const item = (id, n) => ({ icon: ['item', id], n, name: `${ITEMS[id].name}`, give: () => (state.inventory[id] = (state.inventory[id] || 0) + n) });
    const seed = (id, n) => ({ icon: ['seed', id], n, name: ITEMS[id].seedName, give: () => (state.seeds[id] = (state.seeds[id] || 0) + n) });
    const feed = item('feed', 5 + 5 * Math.min(5, Math.floor(state.level / 10)));
    if (r.gift === 'season') return seed(seasonSeed(), 8);
    if (r.gift === 'rare') return seed('saffron', 5);
    if (r.gift === 'cards') return { icon: ['ui', 'meuhcg'], n: r.n, name: r.n > 1 ? 'Boosters MeuhCG' : 'Booster MeuhCG', give: () => tcgGivePacks(r.n) };
    if (r.gift === 'graft' && state.level >= ORCHARD.lvl) {
        const week = Math.floor((today().getTime() / 86400000 + ahead) / 7);
        return item(['graftGold', 'graftDouble', 'graftGold', 'graftDouble', 'graftEternal'][week % 5], 1);
    }
    if (r.gift === 'deco') {
        // une décoration du magasin, celle que la ferme a le moins
        const n = id => state.grid.filter(p => p.deco === id).length + (state.decorInv[id] || 0);
        const d = Object.values(DECOS)
            .filter(x => x.cost > 0 && state.level >= x.reqLvl)
            .sort((a, b) => n(a.id) - n(b.id) || b.reqLvl - a.reqLvl || b.cost - a.cost)[0];
        return { icon: ['ui', d.id], n: 1, name: d.name, give: () => (state.decorInv[d.id] = (state.decorInv[d.id] || 0) + 1) };
    }
    return feed;
}

// le cadeau du jour s'il n'a pas encore été ouvert : { today, streak (la case de la semaine, 1 à 7), run (la vraie série) }
export function dailyDue() {
    const t = today(),
        d = dateKey(t);
    if (state.daily.last === d) return null;
    const y = new Date(t.getFullYear(), t.getMonth(), t.getDate() - 1);
    const yesterday = dateKey(y);
    const follows = state.daily.last === yesterday;
    const streak = follows ? (state.daily.streak % 7) + 1 : 1;
    const run = follows ? (state.daily.run || state.daily.streak) + 1 : 1;
    return { today: d, streak, run };
}

export function claimDaily(at) {
    const d = dailyDue();
    if (!d) return false;
    const r = DAILY_REWARDS[d.streak - 1];
    earn(dailyCoins(r), at);
    const x = dailyExtra(r);
    x.give();
    toast(`Cadeau du jour : ${x.name}${x.n > 1 ? ` ×${x.n}` : ''}`, x.icon);
    state.daily = { last: d.today, streak: d.streak, run: d.run };
    record('streak', d.run);
    sfx('level');
    buzz(20);
    burst(at, 'sparkle', 16, -20);
    return true;
}

// ---------------- succès ----------------
export const achClaimed = a => state.achievements[a.id] || 0;
// 1.71 : quelques succès comptent une valeur calculée (produits adorés trouvés, miels différents, récoltes des contrées)
const ACH_CALC = {
    lovesFound: () => Object.values(state.villagers || {}).filter(v => v && v.love).length,
    honeyKinds: () => Object.keys(state.stats.honeyKinds || {}).length,
    showWins: () => (state.show && state.show.wins) || 0,
    fixedVars: () => (state.genetics ? Object.values(state.genetics.vars).filter(v => v && v.fixed).length : 0),
    landHarvest: () => (state.stats.islandHarvest || 0) + (state.stats.oasisHarvest || 0) + (state.stats.nordHarvest || 0) + (state.stats.asieHarvest || 0),
    museumDonated: () => (state.museum && state.museum.donated ? Object.keys(state.museum.donated).filter(k => state.museum.donated[k]).length : 0),
    tcgCards: () => tcgOwnedCount(),
    epicerieClassics: () => (state.epicerie && state.epicerie.carnet ? Object.keys(state.epicerie.carnet).length : 0),
};
export const achValue = a => (a.calc && ACH_CALC[a.id] ? ACH_CALC[a.id]() : state.stats[a.id] || 0);
export const achClaimable = a => achClaimed(a) < 3 && achValue(a) >= a.tiers[achClaimed(a)];
// 1.71 : la récompense suit le niveau (jamais moins qu'avant) : pièces ~ niveau², expérience en part du niveau en cours
const ACH_SCALE = [
    { coins: 20, xp: 0.03, ruban: 0 },
    { coins: 120, xp: 0.1, ruban: 1 },
    { coins: 600, xp: 0.25, ruban: 2 },
];
export function achReward(tier, lvl = state.level) {
    const base = ACH_REWARDS[tier],
        k = ACH_SCALE[tier];
    const eq = oldLvl(oldLvl80(lvl));
    return {
        // 1.109 → 1.174 : les récompenses gardent l'ancienne échelle des niveaux
        coins: Math.max(base.coins, Math.round((k.coins * eq * eq) / 100) * 100),
        xp: Math.max(base.xp, Math.round((k.xp * getXpReq64(Math.min(Math.round(eq), MAX_LEVEL_64 - 1))) / 10) * 10),
        ruban: k.ruban,
    };
}
export const claimableCount = () => ACHIEVEMENTS.filter(achClaimable).length;
export const achDesc = (a, n) => fill(a.desc, n);

export function claimAchievement(id, at) {
    const a = ACHIEVEMENTS.find(x => x.id === id);
    if (!a || !achClaimable(a)) return false;
    const tier = achClaimed(a),
        r = achReward(tier);
    state.achievements[id] = tier + 1;
    sfx('level');
    buzz(25);
    burst(at, 'sparkle', 16);
    earn(r.coins, at);
    addXp(r.xp, at);
    if (r.ruban) {
        state.prestige.rubans += r.ruban;
        float(at, [`+${r.ruban}`, ['ui', 'ribbon']], '', -50);
    }
    toast(`Succès « ${a.name} » : médaille ${['de bronze', 'd’argent', 'd’or'][tier]} !`, ['ui', MEDALS[tier]]);
    return true;
}

// annonce un nouveau succès à réclamer
let lastClaimable = null;
export function checkNewAchievements() {
    const n = claimableCount();
    if (lastClaimable !== null && n > lastClaimable) {
        toast('Nouveau succès à réclamer dans le Livre de la ferme', ['ui', 'trophy']);
        sfx('pop');
    }
    lastClaimable = n;
}

// ---------------- compétences ----------------
export const rank = id => (state.skills && state.skills[id]) || 0;
export const skillsSpent = () => Object.values(state.skills || {}).reduce((a, b) => a + b, 0);
export const skillsTotalCap = () => Object.values(SKILLS).reduce((a, br) => a + br.list.reduce((s, sk) => s + sk.max, 0), 0);
export const skillPoints = () => Math.max(0, Math.min(state.level - 1, skillsTotalCap()) - skillsSpent());
export const branchSpent = b => SKILLS[b].list.reduce((a, sk) => a + rank(sk.id), 0);
export const respecCost = () => 400 * state.level;
export const skillDesc = (sk, r) => fill(sk.desc, 0, r * (sk.per || 0));

export function skillReq(b, k) {
    const br = SKILLS[b];
    const sk = br.list[k];
    if (state.level < (br.lvl || 1)) return `Cette branche s’ouvre au niveau ${br.lvl}`;
    if (sk.req) {
        const reqs = Array.isArray(sk.req) ? sk.req : [sk.req];
        const ok = reqs.some(id => rank(id) >= 1);
        if (!ok) {
            const names = reqs.map(id => (br.list.find(x => x.id === id) || {}).name || id);
            return names.length > 1 ? `Apprenez d’abord l’une de ces bases : ${names.join(' ou ')}` : `Apprenez d’abord « ${names[0]} »`;
        }
    } else if (k > 0 && rank(br.list[k - 1].id) < 1) {
        return `Apprenez d’abord « ${br.list[k - 1].name} »`;
    }
    if (sk.cap && branchSpent(b) < CAP_REQ) return `Placez ${CAP_REQ} points en ${br.name.toLowerCase()} pour le débloquer`;
    return null;
}

export function learnSkill(b, k, at) {
    const sk = SKILLS[b].list[k];
    if (skillPoints() < 1 || rank(sk.id) >= sk.max || skillReq(b, k)) return false;
    state.skills[sk.id] = rank(sk.id) + 1;
    sfx('level');
    buzz(20);
    burst(at, 'sparkle', 12);
    float(at, [sk.name], '', -24);
    return true;
}

// la confirmation (second appui) est demandée par l'interface
export function respecSkills() {
    const cost = respecCost();
    if (state.money < cost) {
        toast('Pas assez d’argent pour réinitialiser', ['ui', 'coin']);
        sfx('error');
        return false;
    }
    spend(cost);
    state.skills = {};
    sfx('buy');
    toast('Points de compétence rendus : replacez-les comme vous voulez', ['ui', 'skillbook']);
    return true;
}
