// Le port et l'alpage : pêche en mer, cargo de livraison, transhumance, saisons de la ferme et fermes à thème.
import { state, scaleLvl, ecoLvl } from '../core/state.js';
import { now } from '../core/clock.js';
import { view } from '../core/view.js';
import { fmt, pickRand, round5 } from '../core/format.js';
import { toast, sfx, buzz, burst, float } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/machines.js';
import { DECOS } from '../data/farm.js';
import { TRANS_KINDS, TRANS_TIME, ALPINE_SPEED } from '../data/animals.js';
import { SEA_NET_TIME } from '../data/nature.js';
import { SEA_ZONES, SEA_UPS } from '../data/ajouts/peche-moderne.js';
import { RARE } from '../data/commerce.js';
import { RIVALS } from '../data/village.js';
import {
    BOAT_STAY,
    BOAT_AWAY,
    BOAT_PAY,
    BOAT_PORTS,
    BOAT_PORT_IDS,
    FARM_SEASON_MS,
    FARM_SEASON_TIERS,
    FARM_SEASONS,
    FARM_SEASON_DEFIS,
    SEASON_RIVAL_F,
    SEASON_RIVAL_BASE,
} from '../data/port.js';
import { BALANCE } from '../data/progress.js';
import { projectDone } from './story.js';
import { tip } from './tips.js';
import { barnBlocked, giveRare } from './barn.js';
import { rank, addXp, earn, spend } from './player.js';
import { addMastery } from './mastery.js';
import { addQuality, ascend, clampQuality } from './farm.js';
import { collect } from './book.js';
import { museumAddSpecimen, museumBonus } from './museum.js';
import { fishLogStep, rollSunkenTreasure } from './fishing.js';
import { pickItems, qtyFor, xpBonus } from './orders.js';
import { isAdult } from './animals.js';
import { addPhoto } from './style.js';
import { stayOf, domStepSum } from './estate.js';
import { talentFx } from './friends.js';
import { addRenom } from './renom.js';
import { ptTransportOk, ptReq, ptEstimate, ptHave, pullPt } from './patisserie.js';
import { dwTransportOk, dwReq, dwEstimate, dwHave, pullDw } from './domwine.js';
import { fait } from './faits.js';

// ---------------- pêche en mer (1.187 : 3 zones de profondeur + 2 équipements + Carnet) ----------------
export const netOpen = () => projectDone('lighthouse');
export function ensureNet() {
    const n = (state.net = state.net || { until: 0 });
    if (!n.zone || !SEA_ZONES[n.zone]) n.zone = 'coast';
    if (!n.ups || typeof n.ups !== 'object') n.ups = {};
    return n;
}
export const netZone = () => ensureNet().zone;
export const netZoneOpen = z => {
    const Z = SEA_ZONES[z];
    return !!Z && netOpen() && state.level >= Z.lvl;
};
export const hasNetUp = id => !!(ensureNet().ups && ensureNet().ups[id]);
export const netDuration = (z = netZone()) => {
    const Z = SEA_ZONES[z] || SEA_ZONES.coast;
    return Math.round((Z.time || SEA_NET_TIME) * (1 - 0.08 * rank('netFast')));
};
export const netReady = () => netOpen() && state.net.until && now() >= state.net.until;

export function setNetZone(z) {
    if (!netZoneOpen(z)) return false;
    const n = ensureNet();
    if (n.until) {
        toast('Attendez de relever le filet avant de changer de profondeur', ['ui', 'net']);
        sfx('error');
        return false;
    }
    n.zone = z;
    sfx('click');
    return true;
}

export function buyNetUp(id, at) {
    if (!netOpen()) return false;
    const n = ensureNet();
    const u = SEA_UPS.find(x => x.id === id);
    if (!u || n.ups[id]) return false;
    if (state.level < u.lvl) {
        toast(`${u.name} : niveau ${u.lvl}`, ['ui', 'net']);
        sfx('error');
        return false;
    }
    const mats = Object.entries(u.cost).filter(([k]) => k !== 'coins');
    if (state.money < (u.cost.coins || 0) || mats.some(([k, q]) => (state.inventory[k] || 0) < q)) {
        const parts = [...(u.cost.coins ? [`${fmt(u.cost.coins)} pièces`] : []), ...mats.map(([k, q]) => `${q} ${ITEMS[k] ? ITEMS[k].name.toLowerCase() : k}`)];
        toast(`Il faut ${parts.join(', ')}`, ['ui', 'net']);
        sfx('error');
        return false;
    }
    if (u.cost.coins) spend(u.cost.coins);
    for (const [k, q] of mats) state.inventory[k] -= q;
    n.ups[id] = true;
    sfx('level');
    if (at) burst(at, 'sparkle', 14);
    toast(`${u.name} installé sur la barque !`, ['ui', 'net']);
    return true;
}

export function castNet(at) {
    if (!netOpen() || state.net.until) return false;
    const n = ensureNet();
    const z = netZoneOpen(n.zone) ? n.zone : 'coast';
    n.zone = z;
    n.until = now() + netDuration(z);
    sfx('water');
    burst(at, 'water', 12);
    tip('seaNet');
    return true;
}

function pickCatch(zone, sonar) {
    const tbl = (SEA_ZONES[zone] || SEA_ZONES.coast).table.map(([id, w]) => [id, sonar && w <= 12 ? w * 1.5 : w]);
    let x = Math.random() * tbl.reduce((a, [, w]) => a + w, 0);
    for (const [id, w] of tbl) {
        x -= w;
        if (x <= 0) return id;
    }
    return 'sardine';
}

export function haulNet(at) {
    if (!netReady()) return false;
    if (barnBlocked()) return false;
    const net = ensureNet();
    const Z = SEA_ZONES[net.zone] || SEA_ZONES.coast;
    const winch = hasNetUp('winch') ? 3 : 0;
    const sonar = hasNetUp('sonar');
    const [lo, hi] = Z.catch;
    const n = (lo + Math.floor(Math.random() * (hi - lo + 1)) + rank('bounty') + winch) * (state.farmTheme === 'coast' ? 2 : 1);
    const got = {};
    for (let k = 0; k < n; k++) {
        const id = pickCatch(net.zone, sonar);
        got[id] = (got[id] || 0) + 1;
    }
    const [ps0, pg0] = Z.quality;
    const ps = Math.min(0.85, sonar ? ps0 * 2 : ps0);
    const pg = Math.min(0.45, sonar ? pg0 * 2 : pg0);
    Object.entries(got).forEach(([id, q]) => {
        state.inventory[id] = (state.inventory[id] || 0) + q;
        for (let k = 0; k < q; k++) {
            const r = Math.random();
            addQuality(id, ascend(id, r < pg ? 2 : r < ps ? 1 : 0), 1);
            collect('f_' + id);
        }
        addMastery(id, q);
        fishLogStep(id, at);
    });
    state.stats.fish = (state.stats.fish || 0) + n;
    state.stats.seaHauls = (state.stats.seaHauls || 0) + 1;
    net.until = 0;
    float(
        at,
        Object.entries(got).flatMap(([id, q]) => [`+${q}`, ['item', id]]),
        '',
        -20,
    );
    addXp(8 * n, at);
    burst(at, 'water', 16);
    sfx('harvest');
    if (got.swordfish) toast('Un espadon des abysses dans le filet !', ['item', 'swordfish']);
    else if (got.lobster) toast('Un homard dans le filet !', ['item', 'lobster']);
    // curiosités aquatiques & coffres engloutis selon la profondeur
    if (state.level >= 12 && Math.random() < (Z.curioChance || 0.1) * (1 + museumBonus('nature'))) {
        const seaCurios = ['msPerle', 'msDentRequin', 'msCorail', ...(state.level >= 30 ? ['msBoussole'] : []), ...(state.level >= 55 ? ['msNacre'] : [])];
        museumAddSpecimen(seaCurios[Math.floor(Math.random() * seaCurios.length)], 1, at);
    }
    if (state.level >= 15 && Math.random() < (Z.treasureChance || 0.08) * (sonar ? 1.5 : 1)) {
        rollSunkenTreasure(at, net.zone === 'abyss' ? 2 : net.zone === 'offshore' ? 1.4 : 1);
    }
    return true;
}

// ---------------- cargo de livraison (1.183 : 3 ports de destination, chargement caisse par caisse et mise à l'échelle haut niveau) ----------------
export const boatOpen = () => projectDone('quay');
export const boatPortId = () => (state.boat && BOAT_PORTS[state.boat.port] ? state.boat.port : 'capitale');
export const boatPort = () => BOAT_PORTS[boatPortId()];
export const boatCanChangePort = () => !state.boat || state.boat.status !== 'here' || !(state.boat.items || []).some(cr => cr.loaded);
export function setBoatPort(pid) {
    if (!BOAT_PORTS[pid] || !boatCanChangePort()) return false;
    state.boat.port = pid;
    if (state.boat.status === 'here' && Array.isArray(state.boat.items)) {
        const port = boatPort();
        state.boat.gold = state.boat.items.reduce((a, cr) => a + round5(cr.gold * port.payMult), 0);
        const curMats = Array.isArray(state.boat.mats) ? state.boat.mats.slice(0, port.mats) : [];
        while (curMats.length < port.mats) curMats.push(pickRand(RARE));
        state.boat.mats = curMats;
    }
    sfx('click');
    return true;
}
// 1.70 : le talent de Morgane
export const boatPay = () => BOAT_PAY * (projectDone('shipyard') ? 1.25 : 1) * (1 + talentFx('boat'));
export const boatAway = () => (BOAT_AWAY - (projectDone('shipyard') ? 60 * 60 * 1000 : 0)) * (1 - domStepSum('quay', 'fast')) * boatPort().awayMult;
export const boatCrateTarget = (L = ecoLvl()) => Math.max(150 + scaleLvl() * 55, L >= 15 ? 480 * Math.pow(1.09, L - 10) : 0);
export const boatCrateMax = (L = ecoLvl()) => Math.round(Math.min(70, 30 + Math.max(0, L - 30) * 1.34));
export const boatCratePay = cr => round5((cr.gold || (ITEMS[cr.id] ? ITEMS[cr.id].sell : 10) * cr.qty * boatPay()) * boatPort().payMult);
export const boatCrateXp = cr =>
    cr.xp !== undefined ? cr.xp : Math.max(5, Math.round((ITEMS[cr.id] ? ITEMS[cr.id].sell : 10) * cr.qty * BOAT_PAY * BALANCE.balloonXp * xpBonus()));
export const boatBonus = () => round5((state.boat && state.boat.items ? state.boat.items : []).reduce((a, cr) => a + boatCratePay(cr), 0) * boatPort().bonusMult);
export const boatBonusXp = () => Math.round((state.boat && state.boat.items ? state.boat.items : []).reduce((a, cr) => a + boatCrateXp(cr), 0) * 0.45);
export const boatCrateHave = cr => (cr.pt ? ptHave(cr.pt) : cr.dw ? dwHave(cr.dw) : state.inventory[cr.id] || 0);
export const boatReady = () =>
    state.boat && state.boat.status === 'here' ? (state.boat.items || []).filter(cr => !cr.loaded && boatCrateHave(cr) >= cr.qty).length : 0;

export function boatTick() {
    if (!boatOpen()) return false;
    const b = state.boat,
        t = now();
    if (b.status === 'idle') {
        Object.assign(b, { status: 'away', arriveAt: t + 30000 });
        return false;
    }
    if (b.status === 'away' && t >= b.arriveAt) {
        const count = 4 + domStepSum('quay', 'line');
        const target = boatCrateTarget();
        const maxQty = boatCrateMax();
        const minSell = target / maxQty / 1.5;
        const its = pickItems(Math.max(10, count + 5))
            .map((it, k) => [it, k])
            .sort((x, y) => (y[0].sell >= minSell) - (x[0].sell >= minSell) || x[1] - y[1])
            .slice(0, count)
            .map(x => x[0]);
        if (its.length < 3) {
            b.arriveAt = t + 60000;
            return false;
        }
        const oldTarget = 150 + scaleLvl() * 55;
        const pay = boatPay();
        const items = its.map(it => {
            const rnd = 0.8 + Math.random() * 0.5;
            const qty = qtyFor(it, target * rnd, maxQty);
            const qtyOld = qtyFor(it, oldTarget * rnd, 30);
            const gold = round5(it.sell * qty * pay);
            const xp = Math.max(8, Math.round(it.sell * qtyOld * BOAT_PAY * BALANCE.balloonXp * xpBonus()));
            return { id: it.id, qty, loaded: false, gold, xp };
        });
        // 1.200 : une caisse de prestige maritime peut demander des Vins du Domaine ou des Gâteaux de Haute Pâtisserie
        const specPool = [];
        if (ptTransportOk()) specPool.push('pt');
        if (dwTransportOk()) specPool.push('dw');
        if (specPool.length && items.length >= 3 && Math.random() < 0.45) {
            const sk = pickRand(specPool);
            if (sk === 'pt') {
                const pt = ptReq();
                const qty = 2 + Math.floor(Math.random() * 3);
                const gold = round5(ptEstimate(pt) * qty * pay * 1.45);
                items[items.length - 1] = { id: 'patisserieCustom', pt, qty, loaded: false, gold, xp: Math.max(12, Math.round(gold * BALANCE.balloonXp * xpBonus() * 0.65)) };
            } else {
                const dw = dwReq();
                const qty = 2 + Math.floor(Math.random() * 4);
                const gold = round5(dwEstimate(dw) * qty * pay * 1.45);
                items[items.length - 1] = { id: 'domWineCustom', dw, qty, loaded: false, gold, xp: Math.max(12, Math.round(gold * BALANCE.balloonXp * xpBonus() * 0.65)) };
            }
        }
        const port = boatPort();
        const gold = items.reduce((a, cr) => a + round5(cr.gold * port.payMult), 0);
        const xp = items.reduce((a, cr) => a + cr.xp, 0);
        const mats = Array.from({ length: port.mats }, () => pickRand(RARE));
        Object.assign(b, {
            status: 'here',
            expiresAt: t + stayOf(BOAT_STAY),
            items,
            gold,
            xp,
            mats,
        });
        if (view.started && !view.hidden) {
            toast('Un cargo accoste au port !', ['ui', 'boat']);
            tip('boat');
            sfx('level');
        }
        return true;
    }
    if (b.status === 'here' && t >= b.expiresAt) {
        const loaded = (b.items || []).filter(cr => cr.loaded).length;
        if (view.started) toast(loaded ? `Le cargo a repris la mer avec ${loaded} caisse${loaded > 1 ? 's' : ''}` : 'Le cargo a repris la mer', ['ui', 'boat']);
        Object.assign(b, { status: 'away', items: [], arriveAt: t + boatAway() });
        return true;
    }
    return false;
}

function finishBoat(at) {
    const b = state.boat;
    const port = boatPort();
    const bonus = boatBonus();
    const bxp = boatBonusXp();
    sfx('level');
    buzz(30);
    burst(at, 'sparkle', 18);
    earn(bonus, at);
    addXp(bxp, at);
    const mats = Array.isArray(b.mats) && b.mats.length ? b.mats.slice(0, port.mats) : Array.from({ length: port.mats }, () => pickRand(RARE));
    while (mats.length < port.mats) mats.push(pickRand(RARE));
    mats.forEach(m => giveRare(m, 1, at));
    if (port.renom) addRenom(port.renom, 'boat', at);
    state.stats.boats = (state.stats.boats || 0) + 1;
    state.income.orders += bonus;
    Object.assign(b, { status: 'away', items: [], arriveAt: now() + boatAway() });
    toast(`Cargo complet vers ${port.name} ! Bonus de cargaison encaissé`, ['ui', 'boat']);
    return true;
}

function consumeBoatCrate(cr) {
    if (cr.pt) {
        const val = pullPt(cr.pt, cr.qty);
        cr.gold = round5(val * boatPay() * 1.45);
    } else if (cr.dw) {
        const val = pullDw(cr.dw, cr.qty);
        cr.gold = round5(val * boatPay() * 1.45);
    } else {
        state.inventory[cr.id] -= cr.qty;
        clampQuality(cr.id);
    }
    cr.loaded = true;
}

export function loadBoatCrate(k, at) {
    const b = state.boat;
    const cr = b && b.status === 'here' && b.items && b.items[k];
    if (!cr || cr.loaded || boatCrateHave(cr) < cr.qty) return false;
    consumeBoatCrate(cr);
    const pay = boatCratePay(cr);
    const xp = boatCrateXp(cr);
    fait('bateau');
    earn(pay, at);
    addXp(xp, at);
    state.income.orders += pay;
    sfx('load');
    buzz(12);
    burst(at, 'crumbs', 8);
    if (b.items.every(x => x.loaded)) finishBoat(at);
    return true;
}

export function sendBoat(at) {
    const b = state.boat;
    if (!b || b.status !== 'here' || !b.items || !b.items.length) return false;
    const todo = b.items.map((cr, k) => [cr, k]).filter(([cr]) => !cr.loaded);
    if (!todo.length || !todo.every(([cr]) => boatCrateHave(cr) >= cr.qty)) return false;
    for (const [cr] of todo) {
        fait('bateau');
        consumeBoatCrate(cr);
        const pay = boatCratePay(cr);
        const xp = boatCrateXp(cr);
        earn(pay, at);
        addXp(xp, at);
        state.income.orders += pay;
    }
    return finishBoat(at);
}

export function dismissBoat() {
    const b = state.boat;
    if (!b || b.status !== 'here') return false;
    const n = (b.items || []).filter(cr => cr.loaded).length;
    Object.assign(b, { status: 'away', items: [], arriveAt: now() + boatAway() });
    sfx('click');
    if (view.started) toast(n ? `Le cargo appareille avec ${n} caisse${n > 1 ? 's' : ''}` : 'Le cargo reprend la mer à vide', ['ui', 'boat']);
    return true;
}
export { BOAT_PORTS, BOAT_PORT_IDS };

// ---------------- transhumance ----------------
export const transOpen = () => projectDone('sheepfold');
export const transMax = () => (projectDone('cablecar') ? 8 : 4);
export const transTime = () => TRANS_TIME / (projectDone('cablecar') ? 2 : 1);
// aux estives, ou en gage au casino (1.283)
export const isAway = a => !!(a && (a.away || a.pawn));
export const alpineMult = a => (a && a.alpine ? ALPINE_SPEED : 1);
// les bêtes qui peuvent monter : [animal, index]
export const transCandidates = () => state.animals.map((a, i) => [a, i]).filter(([a]) => TRANS_KINDS.includes(a.type) && isAdult(a) && !a.pawn);

export function startTrans(picks, at) {
    const pick = (picks || []).filter(i => state.animals[i] && isAdult(state.animals[i]) && !isAway(state.animals[i])).slice(0, transMax());
    if (!transOpen() || !pick.length || state.trans.returnAt) return false;
    const back = now() + transTime();
    pick.forEach(i => (state.animals[i].away = back));
    state.trans.returnAt = back;
    sfx('level');
    burst(at, 'leaf', 14);
    toast(`${pick.length} bête${pick.length > 1 ? 's' : ''} monte${pick.length > 1 ? 'nt' : ''} aux estives`, ['ui', 'mountain']);
    return true;
}

// au retour : du lait d'alpage, et des bêtes plus vigoureuses
export function transTick() {
    const t = state.trans;
    if (!t.returnAt || now() < t.returnAt) return false;
    let milk = 0,
        n = 0;
    state.animals.forEach(a => {
        if (!a.away) return;
        a.away = 0;
        a.alpine = true;
        n++;
        milk += a.type === 'sheep' ? 2 : 6;
        if (a.type === 'sheep') state.inventory.wool = (state.inventory.wool || 0) + 6;
    });
    state.inventory.alpineMilk = (state.inventory.alpineMilk || 0) + milk;
    addMastery('alpineMilk', milk);
    t.returnAt = 0;
    state.stats.trans = (state.stats.trans || 0) + 1;
    if (view.started && n) {
        toast(`Le troupeau redescend des estives : +${milk} lait d’alpage`, ['item', 'alpineMilk']);
        sfx('level');
    }
    return true;
}

// ---------------- saisons de la ferme (4 semaines) ----------------
export const farmSeasonOpen = () => projectDone('chapel');
export const farmSeasonKey = () => Math.floor(now() / FARM_SEASON_MS);
export const farmSeasonTheme = () => FARM_SEASONS.at(farmSeasonKey() % FARM_SEASONS.length);
export const farmSeasonEndsIn = () => ((farmSeasonKey() + 1) * FARM_SEASON_MS - now()) / 1000;

// 1.95 : chaque saison finie laisse un trophée daté (thème, points, paliers) dans l'onglet Défis du livre
export const FSEASON_LOG_MAX = 48;
export const farmSeasonLog = () => state.fseasonLog || [];
// un nombre « au hasard » qui ne change pas pour une saison et une ferme données (le podium ne bouge plus une fois joué)
const seeded = (key, k) => {
    const x = Math.sin(key * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
};
function logFarmSeason() {
    const sn = state.fseason;
    if (!sn || !(sn.pts > 0)) return;
    const th = FARM_SEASONS.at(sn.key % FARM_SEASONS.length);
    const past = (state.fseasonLog || []).slice(-3).map(r => r.pts);
    const avg = past.length ? past.reduce((a, b) => a + b, 0) / past.length : SEASON_RIVAL_BASE;
    const pts = Math.round(sn.pts);
    // 1.96 : le podium face aux quatre fermes rivales (leur force suit votre rythme des dernières saisons)
    const riv = SEASON_RIVAL_F.map((f, k) => Math.round(Math.max(avg, 300) * f * (0.7 + 0.6 * seeded(sn.key, k))));
    const rank = 1 + riv.filter(p => p > pts).length;
    const best = Math.max(0, ...(state.fseasonLog || []).filter(r => r.id === th.id).map(r => r.pts));
    const rec = { key: sn.key, id: th.id, pts, tiers: sn.got.filter(Boolean).length, at: (sn.key + 1) * FARM_SEASON_MS, riv, rank, record: pts > best };
    state.fseasonLog = [...(state.fseasonLog || []), rec].slice(-FSEASON_LOG_MAX);
    if (rank <= 3) addPhoto('ui', th.deco, th.name, ['', 'Première place', 'Deuxième place', 'Troisième place'][rank]);
    if (view.started) toast(`${th.name} : ${rank === 1 ? 'première' : rank + 'e'} place sur 5${rec.record && best ? ' (record !)' : ''}`, ['ui', 'trophy']);
}
// le dernier podium : les cinq fermes classées
export function lastPodium() {
    const r = (state.fseasonLog || []).at(-1);
    if (!r || !r.riv) return null;
    const rows = [{ name: 'Votre ferme', pts: r.pts, me: true }, ...r.riv.map((p, k) => ({ name: RIVALS[k].name, pts: p, owner: RIVALS[k].owner }))];
    return { rec: r, rows: rows.sort((a, b) => b.pts - a.pts) };
}
// les records : la meilleure saison de chaque thème
export const seasonRecords = () => {
    const best = {};
    (state.fseasonLog || []).forEach(r => (best[r.id] = Math.max(best[r.id] || 0, r.pts)));
    return best;
};
// 1.96 : « votre année à la ferme » : les douze dernières saisons (48 semaines) et les médailles de l'année
export function yearReview() {
    const log = (state.fseasonLog || []).slice(-12);
    if (!log.length) return null;
    const since = now() - 12 * FARM_SEASON_MS;
    const runs = ((state.defis && state.defis.history) || []).filter(h => h.at >= since);
    const byTheme = {};
    log.forEach(r => (byTheme[r.id] = (byTheme[r.id] || 0) + r.pts));
    const top = Object.entries(byTheme).sort((a, b) => b[1] - a[1])[0];
    return {
        seasons: log.length,
        tiers: log.reduce((a, r) => a + r.tiers, 0),
        podium: [1, 2, 3].map(k => log.filter(r => r.rank === k).length),
        topTheme: top ? FARM_SEASONS.find(s => s.id === top[0]) : null,
        medals: runs.filter(h => h.medal).length,
        golds: runs.filter(h => h.medal >= 3).length,
        runs: runs.length,
        minis: state.defis && state.defis.miniLog ? state.defis.miniLog.filter(m => m.at >= since).length : 0,
    };
}
// les grands défis de la saison en cours
export const farmSeasonDefis = () => (farmSeasonOpen() ? FARM_SEASON_DEFIS[farmSeasonTheme().id] || [] : []);
export const defiThemed = id => farmSeasonDefis().includes(id);

export function ensureFarmSeason() {
    if (!farmSeasonOpen()) return false;
    const key = farmSeasonKey();
    if (state.fseason && state.fseason.key === key) return false;
    logFarmSeason();
    state.fseason = { key, pts: 0, got: [false, false, false, false, false] };
    if (view.started) {
        toast(`Nouvelle saison de la ferme : ${farmSeasonTheme().name.toLowerCase()}`, ['ui', 'trophy']);
        tip('farmSeason');
    }
    return true;
}

// appelé à chaque production (récolte, ramassage, atelier, pêche)
export function farmSeasonAdd(id, qty) {
    if (!farmSeasonOpen()) return;
    ensureFarmSeason();
    if (farmSeasonTheme().items.includes(id)) state.fseason.pts += qty * (RECIPES[id] ? 3 : 1);
}

export const seasonTierReward = k => ({ coins: Math.round((2000 * (k + 1) * (1 + scaleLvl() * 0.2)) / 50) * 50, rares: k + 1 });

export function claimSeasonTier(k, at) {
    const sn = state.fseason;
    if (!sn || sn.got[k] || sn.pts < FARM_SEASON_TIERS[k]) return false;
    sn.got[k] = true;
    const r = seasonTierReward(k);
    earn(r.coins, at);
    RARE.forEach(id => (state.inventory[id] += r.rares));
    if (k === 4) {
        const deco = farmSeasonTheme().deco;
        state.decorInv[deco] = (state.decorInv[deco] || 0) + 1;
        state.prestige.rubans++;
        addPhoto('ui', deco, farmSeasonTheme().name, 'Dernier palier atteint');
        toast(`${DECOS[deco].name} : posez-la dans le champ (+1 ruban)`, ['ui', deco]);
    }
    burst(at, 'sparkle', 14);
    sfx('level');
    return true;
}

export const farmSeasonClaimable = () =>
    state.fseason && farmSeasonOpen() ? FARM_SEASON_TIERS.filter((t, k) => !state.fseason.got[k] && state.fseason.pts >= t).length : 0;

// ---------------- fermes à thème ----------------
export const themeCropMult = id =>
    state.farmTheme === 'garden' && ITEMS[id] && ITEMS[id].type === 'crop'
        ? 1.15
        : state.farmTheme === 'orchard' && ITEMS[id] && ITEMS[id].type === 'tree'
          ? 1.3
          : 1;
export const themeAnimalMult = () => (state.farmTheme === 'dairy' ? 1.2 : 1);
export const themesOpen = () => projectDone('refuge');
