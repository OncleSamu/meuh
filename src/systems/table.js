// 1.192 : La Table d'hôtes — menus gastronomiques complets (Entrée, Plat, Dessert + Boisson & Épicerie fine),
// convives attablés, souhait d'Invité d'honneur, thèmes culinaires du jour et Livre d'Or aux 5 Toques.
import { lieuLa, maFerme } from '../core/ferme.js';
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { view } from '../core/view.js';
import { emit, toast, sfx, burst, float } from '../core/bus.js';
import { pickRand } from '../core/format.js';
import { ITEMS } from '../data/items.js';
import { MACHINES, RECIPES } from '../data/machines.js';
import { VILLAGERS } from '../data/village.js';
import { QUALITY } from '../data/farm.js';
import { TABLE_LVL, TABLE_CFG, TABLE_SLOTS, TABLE_EXCLUDE, TABLE_THEMES, TABLE_WISHES, TABLE_TOQUES, TABLE_MACHINE_REGION, TABLE_PROJECT_REGION, TABLE_FISH_REGION } from '../data/table.js';
import { counterOwned, salonLvl, salonStandingMult } from './counter.js';
import { presentVillagers } from './home.js';
import { addFriendship } from './village.js';
import { sellPrice, sellableQty } from './market.js';
import { qual } from './farm.js';
import { earn, addXp, speedMult } from './player.js';
import { addRenom } from './renom.js';
import { islandOpen } from './island.js';
import { oasisOpen } from './oasis.js';
import { nordOpen } from './nord.js';
import { asieOpen } from './asie.js';
import { caveOpen, lotUnit, lotName, rankName } from './cave.js';
import { brewOpen, myBeers, beerStock, beerPrice, takeBeerForVault } from './brewery.js';
import { confOpen, myConfs, confStock, confPrice, takeConfForVault } from './confiserie.js';
import { epicerieOpen, myEpiceries, epicerieStock, epiceriePrice, takeEpicerieUnitsForUse } from './epicerie.js';
import { fromageOpen, myFromages, fromageStock, fromagePrice, takeFromageUnitsForUse } from './fromagerie.js';
import { domWineOpen, myDomWines, domWineStock, domWinePrice, domWineQual, takeDomWineUnitsForUse } from './domwine.js';
import { patisserieOpen, myPatisseries, patStock, patPrice, patQual, takePatUnitsForUse } from './patisserie.js';
import { FROMAGE_MILK_BY_ID } from '../data/fromagerie.js';

const DAY = 86400000;
const dayNum = () => Math.floor((now() - new Date(now()).getTimezoneOffset() * 60000) / DAY);

const SLOT_BY_ID = Object.fromEntries(TABLE_SLOTS.map(s => [s.id, s]));

export const tableOpen = () => counterOwned() && state.level >= TABLE_LVL;
export const tableDomLvl = () => Math.min(3, Math.max(0, (state.estate && state.estate.works && state.estate.works.table) || 0));
export const tableDailyMax = () => TABLE_CFG.dailyBase + (tableDomLvl() >= 2 ? 1 : 0);
export const tableGuestsCount = () => Math.min(7, TABLE_CFG.baseGuests + salonLvl() + (tableDomLvl() >= 1 ? 1 : 0));
export const tableDuration = () => Math.max(TABLE_CFG.minSec, Math.round((TABLE_CFG.baseSec * TABLE_CFG.domaineTime[tableDomLvl()]) / speedMult()));

export function ensureTable() {
    const T = (state.table = state.table || {});
    T.day = T.day || 0;
    T.servedToday = T.servedToday || 0;
    T.draft = T.draft && typeof T.draft === 'object' ? T.draft : {};
    T.guests = Array.isArray(T.guests) ? T.guests : [];
    T.wish = T.wish || null;
    T.active = T.active || null;
    T.ready = T.ready || null;
    T.pts = T.pts || 0;
    T.total = T.total || 0;
    T.bestPay = T.bestPay || 0;
    T.bestToques = T.bestToques || 0;
    T.claimed = T.claimed && typeof T.claimed === 'object' ? T.claimed : {};
    T.themesDone = T.themesDone && typeof T.themesDone === 'object' ? T.themesDone : {};
    T.history = Array.isArray(T.history) ? T.history : [];
    rollDay(T);
    if (!T.guests.length && tableOpen()) rollReservation(T);
    return T;
}

function rollDay(T) {
    const d = dayNum();
    if (T.day !== d) {
        T.day = d;
        T.servedToday = 0;
    }
}

export const tableDailyLeft = () => {
    const T = ensureTable();
    return Math.max(0, tableDailyMax() - T.servedToday);
};

// ---------------- Thème gastronomique & Souhait d'honneur ----------------
function regionOpen(r) {
    if (!r) return true;
    // dans une ferme de métier, la cuisine d'une contrée arrive avec sa première machine
    if (r && maFerme() && !lieuLa('ile')) return Object.values(MACHINES).some(m => TABLE_MACHINE_REGION[m.id] === r && state.level >= m.reqLvl);
    if (r === 'island') return islandOpen();
    if (r === 'oasis') return oasisOpen();
    if (r === 'nord') return nordOpen();
    if (r === 'asie') return asieOpen();
    return true;
}

export function tableTheme() {
    const pool = TABLE_THEMES.filter(t => regionOpen(t.region));
    const list = pool.length ? pool : [TABLE_THEMES[0]];
    const d = dayNum();
    return list[((d % list.length) + list.length) % list.length];
}

function availableWishes() {
    return TABLE_WISHES.filter(w => {
        if (!w.need) return true;
        if (w.need === 'cave') return caveOpen();
        if (w.need === 'brew') return brewOpen();
        if (w.need === 'conf') return confOpen();
        if (w.need === 'epicerie') return epicerieOpen();
        return true;
    });
}

function rollReservation(T) {
    const n = tableGuestsCount();
    const pool = presentVillagers().filter(v => VILLAGERS[v]);
    const picked = [];
    const copy = pool.slice();
    while (picked.length < n && copy.length) {
        const idx = Math.floor(Math.random() * copy.length);
        picked.push(copy.splice(idx, 1)[0]);
    }
    T.guests = picked;
    // Un souhait d'Invité d'honneur est présent à chaque tablée (toujours motivant, jamais obligatoire)
    const wishes = availableWishes();
    const w = wishes.length ? pickRand(wishes) : null;
    const vip = picked[0] || null;
    T.wish = w && vip ? { id: w.id, vid: vip } : null;
}

export function tableWishDef(wish = ensureTable().wish) {
    if (!wish) return null;
    const def = TABLE_WISHES.find(x => x.id === wish.id);
    return def ? { ...def, vid: wish.vid } : null;
}

// ---------------- Résolution des plats, vins, bières, confiseries & épiceries ----------------
function itemBestTier(id) {
    const q = qual(id);
    return q.d > 0 ? 4 : q.p > 0 ? 3 : q.g > 0 ? 2 : q.s > 0 ? 1 : 0;
}

const FAR = ['asie', 'nord', 'oasis'];
const farOf = id => {
    const it = ITEMS[id];
    if (!it) return null;
    const own = FAR.find(r => it[r]) || TABLE_FISH_REGION[id];
    if (own) return own;
    const p = TABLE_PROJECT_REGION.find(([k]) => it.needProject && it.needProject.startsWith(k));
    return p ? p[1] : null;
};
const REGION = new Map();
// 1.278 : la contrée d'un plat, d'après lui-même, sa machine, puis ses ingrédients (tout ce qui venait de loin comptait comme « Vallée »)
export function itemRegion(id) {
    if (REGION.has(id)) return REGION.get(id);
    const it = ITEMS[id],
        r = RECIPES[id];
    let reg = farOf(id) || (it && it.island ? 'island' : null);
    if (!reg && r) {
        reg = TABLE_MACHINE_REGION[r.machine];
        if (!reg) {
            const from = Object.keys(r.ing || {}).map(farOf);
            reg = FAR.find(x => from.includes(x));
        }
    }
    REGION.set(id, reg || 'valley');
    return REGION.get(id);
}

function caveAllLots() {
    if (!state.cave) return [];
    const out = [];
    const add = (arr, src) => {
        if (!Array.isArray(arr)) return;
        arr.forEach((l, idx) => {
            if (l && l.n > 0 && !l.bad && l.id !== 'epicerieVin') out.push({ lot: l, src, idx });
        });
    };
    add(state.cave.reserve, 'reserve');
    add(state.cave.slots, 'slots');
    return out;
}

function findCaveEntry(uid) {
    return caveAllLots().find(x => String(x.lot.uid) === String(uid)) || null;
}

export function tableEntryInfo(slotId, ref) {
    if (!ref || typeof ref !== 'string') return null;
    const sep = ref.indexOf(':');
    if (sep < 0) return null;
    const kind = ref.slice(0, sep);
    const id = ref.slice(sep + 1);
    const slot = SLOT_BY_ID[slotId];
    if (!slot) return null;

    if (kind === 'item') {
        const it = ITEMS[id];
        const r = RECIPES[id];
        const have = state.inventory[id] || 0;
        if (!it || !r || !slot.machines.includes(r.machine) || TABLE_EXCLUDE.has(id)) return null;
        const q = itemBestTier(id);
        const qMult = QUALITY[q] ? QUALITY[q].mult : 1;
        return {
            ref,
            kind,
            id,
            name: it.name,
            value: Math.round(sellPrice(id) * qMult),
            quality: q,
            machine: r.machine,
            region: itemRegion(id),
            sea: !!(it.sea || r.machine === 'fishmonger' || r.machine === 'smokehouse'),
            icon: ['item', id],
            have,
            sub: `${have} en stock${q ? ` · ${QUALITY[q].name}` : ''}`,
        };
    }

    if (kind === 'conf' && slot.allowConf) {
        const c = state.confiserie && state.confiserie.creations && state.confiserie.creations[id];
        const have = confStock(id);
        if (!c) return null;
        return {
            ref,
            kind,
            id,
            name: c.name,
            value: confPrice(id),
            quality: Math.min(4, Math.max(1, (c.stars || 2) - 1)),
            machine: 'confiserie',
            region: 'valley',
            sea: false,
            icon: ['ui', 'confiserie'],
            have,
            sub: `Confiserie ${c.stars || 2}★ · ×${have}`,
        };
    }

    if (kind === 'cave' && slot.allowCave) {
        const hit = findCaveEntry(id);
        if (!hit) return null;
        const { lot } = hit;
        const rk = lot.rank || 0;
        return {
            ref,
            kind,
            id: String(lot.uid),
            name: `${lotName(lot)} (${rankName(lot)})`,
            value: Math.max(50, lotUnit(lot)),
            quality: Math.min(4, rk),
            rank: rk,
            machine: 'cave',
            region: lot.id === 'beer' ? 'valley' : itemRegion(lot.id),
            sea: false,
            icon: lot.id === 'beer' ? ['ui', 'beer'] : ['item', lot.id],
            have: lot.n,
            sub: `Cave · ${rankName(lot)} · ×${lot.n}`,
        };
    }

    if (kind === 'beer' && slot.allowBeer) {
        const b = state.brew && state.brew.beers && state.brew.beers[id];
        const have = beerStock(id);
        if (!b) return null;
        return {
            ref,
            kind,
            id,
            name: b.name,
            value: beerPrice(id),
            quality: Math.min(4, Math.max(1, (b.stars || 2) - 1)),
            machine: 'brewery_custom',
            region: typeof b.malt === 'string' && b.malt.startsWith('sake:') ? 'asie' : 'valley',
            sea: false,
            icon: ['ui', 'beer'],
            have,
            sub: `Brasserie ${b.stars || 2}★ · ×${have}`,
        };
    }

    if (kind === 'ep' && slot.allowEpicerie) {
        const ep = state.epicerie && state.epicerie.creations && state.epicerie.creations[id];
        const have = epicerieStock(id);
        if (!ep) return null;
        const bonus = 0.2 + 0.05 * Math.min(3, ep.stars || 1) + (ep.cuvee ? 0.05 : 0);
        return {
            ref,
            kind,
            id,
            name: ep.name,
            value: epiceriePrice(id),
            quality: Math.min(4, Math.max(1, (ep.stars || 2) - 1)),
            bonus,
            machine: 'epicerie',
            region: 'valley',
            sea: false,
            icon: ['ui', 'epicerie'],
            have,
            sub: `Épicerie +${Math.round(bonus * 100)} % · ×${have}`,
        };
    }

    if (kind === 'fromage' && slot.allowFromage) {
        const fm = state.fromagerie && state.fromagerie.creations && state.fromagerie.creations[id];
        const have = fromageStock(id);
        if (!fm) return null;
        const mReg = FROMAGE_MILK_BY_ID[fm.milk]?.region || 'ferme';
        const region = mReg === 'oasis' || mReg === 'nord' || mReg === 'asie' ? mReg : 'valley';
        return {
            ref,
            kind,
            id,
            name: fm.name,
            value: fromagePrice(id),
            quality: Math.min(4, Math.max(1, (fm.stars || 2) - 1 + (fm.cared ? 1 : 0))),
            machine: 'fromagerie',
            region,
            sea: false,
            icon: ['ui', 'fromagerie'],
            have,
            sub: `Fromagerie ${fm.stars || 2}★ · ×${have}`,
        };
    }

    if (kind === 'domwine' && slot.id === 'drink') {
        const w = state.domWine && state.domWine.creations && state.domWine.creations[id];
        const have = domWineStock(id);
        if (!w) return null;
        return {
            ref,
            kind,
            id,
            name: w.name,
            value: domWinePrice(id),
            quality: Math.min(4, Math.max(1, domWineQual(id) + 1)),
            harmony: w.harmony || 80,
            axes: w.axes || {},
            machine: 'domwine',
            region: 'valley',
            sea: false,
            icon: ['ui', 'domWine'],
            have,
            sub: `Domaine · Harmonie ${w.harmony || 80} % · ×${have}`,
        };
    }

    if (kind === 'pat' && slot.id === 'dessert') {
        const p = state.patisserie && state.patisserie.creations && state.patisserie.creations[id];
        const have = patStock(id);
        if (!p) return null;
        return {
            ref,
            kind,
            id,
            name: p.name,
            value: patPrice(id),
            quality: Math.min(4, Math.max(1, patQual(id) + 1)),
            balance: p.balance || 80,
            machine: 'patisserie',
            region: 'valley',
            sea: false,
            icon: ['ui', 'patisserie'],
            have,
            sub: `Haute Pâtisserie · ${p.balance || 80} % · ×${have}`,
        };
    }

    return null;
}

export function tableCandidates(slotId) {
    const slot = SLOT_BY_ID[slotId];
    if (!slot) return [];
    const out = [];
    // Inventaire standard (machines éligibles)
    if (slot.machines.length) {
        const mSet = new Set(slot.machines);
        for (const r of Object.values(RECIPES)) {
            if (!mSet.has(r.machine) || TABLE_EXCLUDE.has(r.id)) continue;
            if (!((state.inventory[r.id] || 0) > 0)) continue;
            const info = tableEntryInfo(slotId, 'item:' + r.id);
            if (info) out.push(info);
        }
    }
    if (slot.allowFromage && fromageOpen()) {
        for (const fm of myFromages()) {
            if (fromageStock(fm.id) > 0) {
                const info = tableEntryInfo(slotId, 'fromage:' + fm.id);
                if (info) out.push(info);
            }
        }
    }
    if (slot.allowConf && confOpen()) {
        for (const c of myConfs()) {
            if (confStock(c.id) > 0) {
                const info = tableEntryInfo(slotId, 'conf:' + c.id);
                if (info) out.push(info);
            }
        }
    }
    if (slot.id === 'dessert' && patisserieOpen()) {
        for (const p of myPatisseries()) {
            if (patStock(p.id) > 0) {
                const info = tableEntryInfo(slotId, 'pat:' + p.id);
                if (info) out.push(info);
            }
        }
    }
    if (slot.id === 'drink' && domWineOpen()) {
        for (const w of myDomWines()) {
            if (domWineStock(w.id) > 0) {
                const info = tableEntryInfo(slotId, 'domwine:' + w.id);
                if (info) out.push(info);
            }
        }
    }
    if (slot.allowCave && caveOpen()) {
        for (const { lot } of caveAllLots()) {
            const info = tableEntryInfo(slotId, 'cave:' + lot.uid);
            if (info) out.push(info);
        }
    }
    if (slot.allowBeer && brewOpen()) {
        for (const b of myBeers()) {
            if (beerStock(b.id) > 0) {
                const info = tableEntryInfo(slotId, 'beer:' + b.id);
                if (info) out.push(info);
            }
        }
    }
    if (slot.allowEpicerie && epicerieOpen()) {
        for (const ep of myEpiceries()) {
            if (epicerieStock(ep.id) > 0) {
                const info = tableEntryInfo(slotId, 'ep:' + ep.id);
                if (info) out.push(info);
            }
        }
    }
    out.sort((a, b) => b.value - a.value || b.quality - a.quality || a.name.localeCompare(b.name, 'fr'));
    return out;
}

// ---------------- Sélection du brouillon & Meilleur accord auto ----------------
export function tableSetSlot(slotId, ref) {
    const T = ensureTable();
    if (!SLOT_BY_ID[slotId]) return false;
    if (!ref) {
        delete T.draft[slotId];
        return true;
    }
    const info = tableEntryInfo(slotId, ref);
    if (!info || info.have < 1) return false;
    T.draft[slotId] = ref;
    return true;
}

export function tableClearDraft() {
    const T = ensureTable();
    T.draft = {};
    return true;
}

function matchesTheme(entries, theme) {
    if (!theme || !entries.length) return false;
    if (theme.id === 'valley') return entries.filter(e => e.region === 'valley').length >= 2;
    if (theme.id === 'sea') return entries.some(e => e.sea);
    if (theme.region) return entries.some(e => e.region === theme.region);
    return false;
}

// Les plats qui valent la peine d'être essayés : le plus cher de chaque sorte (contrée, mer, atelier…), puis les plus chers tout court
function shortList(cands, max, sameKind) {
    const best = [],
        rest = [],
        seen = new Set();
    for (const c of cands) {
        const k = sameKind(c);
        if (seen.has(k)) rest.push(c);
        else {
            seen.add(k);
            best.push(c);
        }
    }
    return [...best, ...rest].slice(0, Math.max(max, best.length));
}

// 1.278 : « Meilleur accord » essaie les menus et garde celui qui rapporte le plus, thème, souhait et accords compris.
// Il laisse ce qui est verrouillé ou gardé pour une commande ou un plan.
export function tableAutoCompose() {
    const T = ensureTable();
    const ctx = menuCtx(T);
    const free = {};
    for (const slot of TABLE_SLOTS) free[slot.id] = tableCandidates(slot.id).filter(c => c.kind !== 'item' || sellableQty(c.id) > 0);
    const dish = c => [c.region, c.sea, c.kind === 'item' ? c.machine : c.kind].join();
    const starters = shortList(free.starter, 14, dish);
    const mains = shortList(free.main, 14, dish);
    const desserts = shortList(free.dessert, 14, dish);
    const drinks = shortList(free.drink, 6, c => [c.kind, c.region, c.sea, c.rank, (c.harmony || 0) >= 85, c.axes && (c.axes.fresh || 0) >= 3, c.axes && (c.axes.body || 0) >= 3].join());
    const spices = shortList(free.spice, 4, c => c.bonus);
    let menu = {};
    if (starters.length && mains.length && desserts.length) {
        let top = -1;
        const tryMenu = items => {
            const v = scoreMenu(items, ctx).gain;
            if (v > top) {
                top = v;
                menu = items;
            }
        };
        const spice = spices[0];
        for (const starter of starters)
            for (const main of mains)
                for (const dessert of desserts) for (const drink of drinks.length ? drinks : [undefined]) tryMenu({ starter, main, dessert, drink, spice });
        for (const sp of spices) tryMenu({ ...menu, spice: sp });
    } else for (const id in free) menu[id] = free[id][0];
    const next = {};
    for (const slot of TABLE_SLOTS) if (menu[slot.id]) next[slot.id] = menu[slot.id].ref;
    T.draft = next;
    sfx('pop');
    return Object.keys(next).length;
}

// ---------------- Calcul d'aperçu gastronomique (Toques, accords, paiement) ----------------
export function tableToquesPermBonus() {
    const T = ensureTable();
    let best = 0;
    for (const m of TABLE_TOQUES) if (T.claimed[m.n]) best = Math.max(best, m.permBonus);
    return best;
}

export function tableToqueLevel() {
    const T = ensureTable();
    let n = 0;
    for (const m of TABLE_TOQUES) if (T.claimed[m.n]) n = m.n;
    return n;
}

// Ce qui ne dépend pas du menu : le thème, le souhait, et tout ce qui multiplie le gain
function menuCtx(T) {
    const guests = T.guests;
    const nGuests = Math.max(TABLE_CFG.baseGuests, guests.length || tableGuestsCount());
    return {
        theme: tableTheme(),
        wish: tableWishDef(T.wish),
        nGuests,
        base:
            (1 + TABLE_CFG.perGuestMult * Math.max(0, nGuests - 3)) *
            TABLE_CFG.domainePay[tableDomLvl()] *
            (1 + tableToquesPermBonus()) *
            salonStandingMult(),
    };
}

// La note d'un menu, ses accords et son gain (le même calcul pour l'aperçu et pour « Meilleur accord »)
function scoreMenu(items, { theme, wish, base }) {
    const list = TABLE_SLOTS.map(sl => items[sl.id]).filter(Boolean);
    const core = [items.starter, items.main, items.dessert].filter(Boolean);
    const ready = core.length === 3;
    const tags = [];
    let mult = TABLE_CFG.basePayMult;
    let score = 1; // base 1 Toque dès que les 3 plats sont présents

    // 1. Diversité d'ateliers entre Entrée / Plat / Dessert
    const coreMachines = new Set(core.map(x => x.machine));
    const diverse = core.length === 3 && coreMachines.size === 3;
    if (diverse) {
        mult *= 1.25;
        score += 0.7;
        tags.push({ id: 'diverse', label: '3 ateliers variés +25 %', kind: 'ok' });
    }

    // 2. Accord Terroir ou Tour des Terroirs
    const coreRegions = new Set(core.map(x => x.region));
    let terroirHit = false;
    if (core.length === 3 && coreRegions.size === 3) {
        mult *= 1.35;
        score += 0.9;
        terroirHit = true;
        tags.push({ id: 'tour', label: 'Tour des Terroirs +35 %', kind: 'gold' });
    } else if (core.length === 3 && coreRegions.size === 1 && core[0].region !== 'valley') {
        mult *= 1.3;
        score += 0.8;
        terroirHit = true;
        tags.push({ id: 'terroir', label: 'Accord Terroir +30 %', kind: 'gold' });
    } else if (core.length === 3 && coreRegions.size === 2) {
        mult *= 1.15;
        score += 0.4;
        terroirHit = true;
        tags.push({ id: 'terroir2', label: 'Duo de Terroirs +15 %', kind: 'ok' });
    }

    // 3. Accord Boisson (Domaine Viticole / Cave / Brasserie / Comptoir)
    if (items.drink) {
        if (items.drink.kind === 'domwine') {
            const dBonus = (items.drink.harmony || 80) >= 85 ? 0.5 : 0.42;
            mult *= 1 + dBonus;
            score += 1.05;
            tags.push({ id: 'domwine', label: `Grand Domaine +${Math.round(dBonus * 100)} %`, kind: 'gold' });
            if (items.main && items.drink.axes) {
                const matchSea = items.main.sea && (items.drink.axes.fresh || 0) >= 3;
                const matchLand = !items.main.sea && (items.drink.axes.body || 0) >= 3;
                if (matchSea || matchLand) {
                    mult *= 1.18;
                    score += 0.35;
                    tags.push({ id: 'domPair', label: 'Accord Mets et Vins +18 %', kind: 'gold' });
                }
            }
        } else if (items.drink.kind === 'cave') {
            const cBonus = 0.35 + 0.08 * Math.min(4, items.drink.rank || 0);
            mult *= 1 + cBonus;
            score += 0.9 + 0.15 * Math.min(4, items.drink.rank || 0);
            tags.push({ id: 'cave', label: `Accord Cave +${Math.round(cBonus * 100)} %`, kind: 'gold' });
        } else if (items.drink.kind === 'beer') {
            mult *= 1.35;
            score += 0.8;
            tags.push({ id: 'beer', label: 'Accord Brasserie +35 %', kind: 'gold' });
        } else {
            mult *= 1.2;
            score += 0.5;
            tags.push({ id: 'drink', label: 'Accord boisson +20 %', kind: 'ok' });
        }
        if (items.starter && items.starter.kind === 'fromage' && ['cave', 'beer', 'domwine'].includes(items.drink.kind)) {
            mult *= 1.2;
            score += 0.45;
            tags.push({ id: 'fromageAccord', label: 'Accord Fromage et Cuvée +20 %', kind: 'gold' });
        }
    }

    // 3b. Dessert Signature Haute Pâtisserie + Accord Dessert & Boisson
    if (items.dessert && items.dessert.kind === 'pat') {
        mult *= 1.25;
        score += 0.5;
        tags.push({ id: 'patSig', label: 'Dessert Haute Pâtisserie +25 %', kind: 'gold' });
        if (items.drink) {
            mult *= 1.25;
            score += 0.4;
            tags.push({ id: 'patDrink', label: 'Accord Dessert et Boisson +25 %', kind: 'gold' });
        }
    }

    // 4. Touche d'Épicerie fine
    if (items.spice) {
        const spB = items.spice.bonus || 0.25;
        mult *= 1 + spB;
        score += 0.8;
        tags.push({ id: 'spice', label: `Touche d’Épicerie +${Math.round(spB * 100)} %`, kind: 'gold' });
    }

    // 5. Qualité moyenne des plats
    const avgQ = list.length ? list.reduce((a, x) => a + (x.quality || 0), 0) / list.length : 0;
    if (avgQ >= 1) {
        score += Math.min(1, avgQ * 0.35);
        tags.push({ id: 'qual', label: 'Belles qualités', kind: 'ok' });
    }

    // 6. Thème gastronomique du jour
    const themeHit = ready && matchesTheme(list, theme);
    if (themeHit) {
        mult *= theme.mult;
        score += 0.7;
        tags.push({ id: 'theme', label: `Thème : ${theme.name} ×${String(theme.mult).replace('.', ',')}`, kind: 'gold' });
    }

    const toques = ready ? Math.min(5, Math.max(1, Math.round(score))) : 0;

    // 7. Souhait de l'Invité d'honneur
    let wishHit = false;
    if (ready && wish) {
        if (wish.id === 'terroir') wishHit = terroirHit;
        else if (wish.id === 'toques4') wishHit = toques >= 4;
        else if (wish.id === 'cave') wishHit = !!(items.drink && (items.drink.kind === 'cave' || items.drink.kind === 'domwine'));
        else if (wish.id === 'brew') wishHit = !!(items.drink && items.drink.kind === 'beer');
        else if (wish.id === 'conf') wishHit = !!(items.dessert && (items.dessert.kind === 'conf' || items.dessert.kind === 'pat'));
        else if (wish.id === 'epicerie') wishHit = !!items.spice;
        if (wishHit) {
            mult *= wish.mult;
            tags.push({ id: 'wish', label: `Souhait comblé ×${String(wish.mult).replace('.', ',')}`, kind: 'gold' });
        }
    }

    const rawSum = list.reduce((a, x) => a + x.value, 0);
    const gain = ready ? rawSum * mult * (toques ? TABLE_CFG.toquePayMult[toques - 1] : 1) * base : 0;
    return { list, ready, tags, toques, themeHit, wishHit, gain };
}

export function tablePreview(draft = ensureTable().draft) {
    const T = ensureTable();
    const ctx = menuCtx(T);
    const { theme, wish, nGuests } = ctx;
    const items = {};
    for (const slot of TABLE_SLOTS) {
        const info = tableEntryInfo(slot.id, draft[slot.id]);
        if (info && info.have > 0) items[slot.id] = info;
    }
    const { list, ready, tags, toques, themeHit, wishHit, gain } = scoreMenu(items, ctx);
    const coins = Math.round(gain);
    const xp = ready ? Math.round(120 + toques * 60 + nGuests * 25) : 0;
    const renom = ready ? Math.min(3, (toques >= 4 ? 2 : 1) + (wishHit ? 1 : 0)) : 0;
    const friendPts = ready ? 3 + toques + (wishHit ? 2 : 0) : 0;
    const bookPts = ready ? toques + (themeHit ? 1 : 0) + (wishHit ? wish.bonusPts : 0) : 0;

    return {
        ready,
        items,
        list,
        toques,
        tags,
        theme,
        themeHit,
        wish,
        wishHit,
        nGuests,
        coins,
        xp,
        renom,
        friendPts,
        bookPts,
    };
}

// ---------------- Consommation & Service ----------------
function consumeEntry(e) {
    if (!e) return false;
    if (e.kind === 'item') {
        if (!((state.inventory[e.id] || 0) > 0)) return false;
        const q = qual(e.id);
        for (const f of ['d', 'p', 'g', 's']) {
            if (q[f] > 0) {
                q[f]--;
                break;
            }
        }
        state.inventory[e.id]--;
        return true;
    }
    if (e.kind === 'fromage') return !!takeFromageUnitsForUse(e.id, 1);
    if (e.kind === 'domwine') return !!takeDomWineUnitsForUse(e.id, 1);
    if (e.kind === 'pat') return !!takePatUnitsForUse(e.id, 1);
    if (e.kind === 'conf') return !!takeConfForVault(e.id);
    if (e.kind === 'beer') return !!takeBeerForVault(e.id);
    if (e.kind === 'ep') return !!takeEpicerieUnitsForUse(e.id, 1);
    if (e.kind === 'cave') {
        const hit = findCaveEntry(e.id);
        if (!hit || !(hit.lot.n > 0)) return false;
        hit.lot.n--;
        if (hit.lot.n <= 0) {
            if (hit.src === 'slots') state.cave.slots[hit.idx] = null;
            else state.cave.reserve.splice(hit.idx, 1);
        }
        return true;
    }
    return false;
}

export function tableStart(at) {
    const T = ensureTable();
    if (!tableOpen()) return false;
    if (T.active || T.ready) return false;
    if (tableDailyLeft() <= 0) {
        if (view.started) toast('Tous les services du jour sont terminés : rendez-vous demain !', ['ui', 'tableHotes']);
        sfx('error');
        return false;
    }
    const pv = tablePreview(T.draft);
    if (!pv.ready) {
        if (view.started) toast('Choisissez une Entrée, un Plat et un Dessert pour dresser la table', ['ui', 'tableHotes']);
        sfx('error');
        return false;
    }
    for (const e of pv.list) {
        if (!consumeEntry(e)) return false;
    }
    const dur = tableDuration();
    const t0 = now();
    T.servedToday++;
    T.active = {
        startedAt: t0,
        until: t0 + dur * 1000,
        dur,
        courses: pv.list.map(e => ({ name: e.name, icon: e.icon, kind: e.kind })),
        guests: T.guests.slice(),
        wish: T.wish ? { ...T.wish } : null,
        wishHit: pv.wishHit,
        themeId: pv.theme.id,
        themeName: pv.theme.name,
        themeHit: pv.themeHit,
        toques: pv.toques,
        tags: pv.tags.map(t => t.label),
        coins: pv.coins,
        xp: pv.xp,
        renom: pv.renom,
        friendPts: pv.friendPts,
        bookPts: pv.bookPts,
    };
    T.draft = {};
    sfx('machine');
    if (at) float(at, ['Service lancé !'], '', -18);
    if (view.started) toast(`Table dressée (${pv.toques} Toque${pv.toques > 1 ? 's' : ''}) : service en cours !`, ['ui', 'tableHotes']);
    emit('changed', 'table');
    return true;
}

export function tableActivePct() {
    const T = ensureTable();
    if (!T.active) return 0;
    const total = Math.max(1, T.active.until - T.active.startedAt);
    return Math.min(1, Math.max(0, (now() - T.active.startedAt) / total));
}

export function tableTick() {
    if (!tableOpen() || !state.table) return false;
    const T = ensureTable();
    if (T.active && now() >= T.active.until) {
        T.ready = T.active;
        T.active = null;
        if (view.started) toast('Service de la Table d’hôtes terminé et prêt à encaisser !', ['ui', 'tableHotes']);
        return true;
    }
    return false;
}

export function tableOffline() {
    if (!tableOpen() || !state.table) return 0;
    const T = ensureTable();
    if (T.active && now() >= T.active.until) {
        T.ready = T.active;
        T.active = null;
        return 1;
    }
    return 0;
}

export function tableCollect(at) {
    const T = ensureTable();
    const svc = T.ready;
    if (!svc) return null;
    T.ready = null;
    earn(svc.coins, at);
    state.income.counter = (state.income.counter || 0) + svc.coins;
    if (svc.xp) addXp(svc.xp, at);
    if (svc.renom) addRenom(svc.renom, 'table d’hôtes');
    for (const vid of svc.guests || []) {
        if (VILLAGERS[vid]) addFriendship(vid, svc.friendPts || 4, at);
    }
    T.pts = (T.pts || 0) + (svc.bookPts || svc.toques || 1);
    T.total = (T.total || 0) + 1;
    T.bestPay = Math.max(T.bestPay || 0, svc.coins);
    T.bestToques = Math.max(T.bestToques || 0, svc.toques || 1);
    if (svc.themeHit && svc.themeId) T.themesDone[svc.themeId] = 1;
    T.history.unshift({
        day: state.day,
        toques: svc.toques,
        coins: svc.coins,
        names: (svc.courses || []).slice(0, 3).map(c => c.name),
        theme: svc.themeHit ? svc.themeName : null,
        wishHit: !!svc.wishHit,
    });
    if (T.history.length > 8) T.history.length = 8;
    // Prépare la tablée suivante
    rollReservation(T);
    sfx('level');
    if (at) burst(at, 'sparkle', 22);
    if (view.started)
        toast(
            `Service encaissé : +${svc.coins.toLocaleString('fr-FR')} pièces · +${svc.renom} de renom · +${svc.bookPts} points Livre d’Or`,
            ['ui', 'tableHotes'],
        );
    emit('changed', 'table');
    return svc;
}

// ---------------- Livre d'Or : 5 Toques permanentes ----------------
export const tableToqueClaimed = n => !!(ensureTable().claimed && ensureTable().claimed[n]);
export const tableToqueClaimable = n => {
    const m = TABLE_TOQUES.find(x => x.n === n);
    return !!m && ensureTable().pts >= m.pts && !tableToqueClaimed(m.n);
};
export const tableToqueClaimableCount = () => TABLE_TOQUES.filter(m => tableToqueClaimable(m.n)).length;

export function tableClaimToque(n, at) {
    const m = TABLE_TOQUES.find(x => x.n === n);
    if (!m || !tableToqueClaimable(n)) return false;
    const T = ensureTable();
    T.claimed[m.n] = 1;
    earn(m.coins, at);
    state.income.counter = (state.income.counter || 0) + m.coins;
    if (m.renom) addRenom(m.renom, `table d’hôtes : ${m.name.toLowerCase()}`);
    let extra = '';
    if (m.ruban) {
        state.prestige = state.prestige || { rubans: 0 };
        state.prestige.rubans = (state.prestige.rubans || 0) + m.ruban;
        extra = ' + 1 Ruban de Prestige !';
    }
    sfx('level');
    if (at) burst(at, 'sparkle', 26);
    if (view.started) toast(`${m.n}e Toque obtenue : « ${m.name} »${extra}`, ['ui', 'toque']);
    emit('changed', 'table');
    return true;
}

export function tableWaiting() {
    if (!tableOpen() || !state.table) return 0;
    const T = ensureTable();
    return (T.ready ? 1 : 0) + tableToqueClaimableCount();
}
