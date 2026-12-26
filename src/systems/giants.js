// 1.237 : les Géants : semis, croissance, signes et soins, fusion avec les cases voisines, coupe, grange, cuisine, lignées, pesée.
// Le Géant qui pousse et ceux de la grange sont dans state.giants (ils partent avec la ferme) ; le carnet (records, graines
// de lignée, signes compris) est dans state.stats.giants, comme les miels : il reste acquis.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt } from '../core/format.js';
import { view } from '../core/view.js';
import { toast, sfx, buzz, burst, float, changed, emit } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { COLS } from '../data/farm.js';
import { ASIE } from '../data/asie.js';
import { ISLAND } from '../data/island.js';
import { RIVALS } from '../data/village.js';
import {
    GIANT,
    GIANT_SPECIES,
    GIANT_SIGNS,
    GIANT_CARES,
    GIANT_TEMPERS,
    GIANT_RANKS,
    GIANT_RANK_NAMES,
    GIANT_MIN_CARES,
    giantGroup,
    giantSizes,
    giantShapes,
    giantFeastNeed,
    giantCares,
    GIANT_PRIZES,
} from '../data/giants.js';
import { barnBlocked, barnSpace } from './barn.js';
import { addQuality } from './farm.js';
import { season } from './world.js';
import { islandOpen, islandPlots } from './island.js';
import { asieOpen, asiePlots, canCanal, isIrrigated } from './asie.js';
import { masteryStars, masteryExtra } from './mastery.js';
import { sellPrice } from './market.js';
import { earn, addXp, spend } from './player.js';
import { recipeUnlocked } from './workshop.js';
import { presentVillagers } from './home.js';
import { addFriendship } from './village.js';
import { addPhoto } from './style.js';
import { weekKey, weekStart } from './events.js';
import { fait } from './faits.js';

const DAY = 864e5;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------------- état ----------------
export const giantOpen = () => state.level >= GIANT.lvl;
export function ensureGiants() {
    const F = (state.giants = state.giants || {});
    F.barn = F.barn || [];
    F.grow = F.grow || null;
    return F;
}
export function giantBook() {
    const B = (state.stats.giants = state.stats.giants || {});
    B.next = B.next || 1;
    B.best = B.best || {};
    B.signs = B.signs || {};
    B.seeds = B.seeds || [];
    B.lines = B.lines || {};
    return B;
}
export const giantGrow = () => (state.giants && state.giants.grow) || null;
export const giantBarn = () => (state.giants && state.giants.barn) || [];
export const giantsOf = sp => giantBarn().filter(x => x.sp === sp);
export const giantById = id => giantBarn().find(x => x.id === +id) || null;

// ---------------- la place au champ ----------------
// le champ, les plantations de l'île ou les terrasses d'Asie : un voyageur ne pousse que dans sa contrée
const ZONES = {
    champ: { cols: COLS, area: 'farm', open: () => true, plots: () => state.grid },
    ile: { cols: ISLAND.cols, area: 'island', open: () => islandOpen(), plots: () => islandPlots() },
    asie: { cols: ASIE.cols, area: 'asie', open: () => asieOpen(), plots: () => asiePlots() },
};
export const giantZone = g => (g && g.zone) || 'champ';
export const giantZoneOf = z => ZONES[z] || ZONES.champ;
const redraw = g => changed(giantZoneOf(giantZone(g)).area);
export const giantCells = (g = giantGrow()) => (g ? rectCells(g) : []);
const rectCells = ({ c, r, w, h, zone }) => Array.from({ length: w * h }, (_, k) => (r + Math.floor(k / w)) * giantZoneOf(zone).cols + c + (k % w));
export const plotFree = (i, z = 'champ') => {
    const p = giantZoneOf(z).plots()[i];
    if (!p || p.giant) return false;
    if (z === 'asie') return canCanal(i);
    if (z === 'ile') return !!p.open && !p.id;
    return p.isUnlocked && p.terrain === 'plowed' && !p.itemId && !p.deco && !p.pest;
};
const takeCells = g => {
    const z = giantZone(g),
        plots = giantZoneOf(z).plots();
    rectCells(g).forEach(i => {
        Object.assign(plots[i], z === 'champ' ? { giant: true, itemId: null, v: null, hand: null, growProgress: 0, isReady: false, isWatered: false, fert: false } : { giant: true, id: null, v: null, prog: 0, ready: false });
    });
};
// les cases suivent toujours le Géant : un marquage resté seul (sauvegarde abîmée) est effacé
export function syncGiantCells() {
    const g = giantGrow();
    for (const z of Object.keys(ZONES)) {
        const mine = new Set(g && giantZone(g) === z ? giantCells(g) : []);
        ZONES[z].plots().forEach((p, i) => {
            if (p.giant && !mine.has(i)) delete p.giant;
            else if (!p.giant && mine.has(i)) p.giant = true;
        });
    }
}

// ---------------- semer ----------------
// zone : seulement les légumes de cette contrée
export const giantSpecies = zone => Object.values(GIANT_SPECIES).filter(s => (!zone || giantZone(s) === zone) && giantZoneOf(s.zone).open() && state.level >= Math.max(GIANT.lvl, ITEMS[s.id].reqLvl));
export const giantSeeds = sp => giantBook().seeds.filter(s => s.sp === sp);
export function sowGiant(sp, i, seedId = null, at) {
    const F = ensureGiants(),
        S = GIANT_SPECIES[sp],
        zone = giantZone(S),
        cols = giantZoneOf(zone).cols;
    if (!giantOpen() || !S || !giantZoneOf(zone).open() || F.grow || !plotFree(i, zone)) return false;
    const B = giantBook();
    const seed = seedId ? B.seeds.find(s => s.id === +seedId && s.sp === sp) : null;
    if (!seed) {
        if (state.seeds[sp] > 0) state.seeds[sp]--;
        else if (state.money >= ITEMS[sp].cost) spend(ITEMS[sp].cost);
        else {
            toast('Pas assez d’argent pour une graine', ['ui', 'coin']);
            sfx('error');
            return false;
        }
    } else B.seeds = B.seeds.filter(s => s !== seed);
    const t = now();
    // une graine de lignée garde son tempérament parmi les trois fleurs
    const pool = Object.keys(GIANT_TEMPERS)
        .filter(k => !(giantGroup(sp).no || []).includes(k))
        .sort(() => Math.random() - 0.5);
    const flowers = (seed && seed.temper ? [seed.temper, ...pool.filter(k => k !== seed.temper)] : pool).slice(0, 3).sort(() => Math.random() - 0.5);
    F.grow = {
        sp,
        zone,
        c: i % cols,
        r: Math.floor(i / cols),
        w: 1,
        h: 1,
        kg: GIANT.seedKg,
        sown: t,
        born: 0,
        last: t,
        temper: null,
        flowers,
        good: 0,
        total: 0,
        recent: [],
        careAt: 0,
        sign: null,
        signAt: 0,
        tool: null,
        scar: false,
        line: seed ? seed.line : null,
        gen: seed ? seed.gen : 0,
        bonus: seed ? seed.bonus : 0,
    };
    takeCells(F.grow);
    fait('geant');
    sfx('plant');
    buzz(12);
    burst(at, 'dirt', 8);
    redraw(F.grow);
    return true;
}

// ---------------- les fleurs, puis la croissance ----------------
export const giantStage = (g = giantGrow(), t = now()) => (!g ? null : g.born ? 'grow' : t - g.sown >= GIANT.flowerMs ? 'flowers' : 'seed');
export function pickGiantFlower(k, at) {
    const g = giantGrow();
    if (giantStage(g) !== 'flowers' || !g.flowers.includes(k)) return false;
    const t = now();
    Object.assign(g, { temper: k, born: t, last: t, careAt: t - GIANT.careMs, kg: 1 });
    nextSign(g, t);
    sfx('harvest');
    burst(at, 'leaf', 8);
    redraw(g);
    return true;
}
export const giantDays = (g = giantGrow(), t = now()) => (g && g.born ? (t - g.born) / DAY : 0);
const temperOf = g => GIANT_TEMPERS[g.temper] || {};
const oldAt = g => (giantGroup(g.sp).old || GIANT.old) + (temperOf(g).later || 0);
const primeAt = g => (giantGroup(g.sp).prime || GIANT.prime) + (temperOf(g).later || 0);
export const giantAge = (g = giantGrow(), t = now()) => {
    const d = giantDays(g, t);
    return d >= oldAt(g) ? 'old' : d >= primeAt(g) ? 'prime' : 'young';
};
// la moyenne des soins : elle décide du poids maximal ; les derniers soins décident de la vitesse
export const giantCare = g => (g.total ? g.good / g.total : 1);
export const giantForm = g => (g.recent.length ? g.recent.reduce((a, b) => a + b, 0) / g.recent.length : 1);
const sizeOf = (sp, n) => giantSizes(sp).find(s => s.n === n);
export const giantCap = (g, n = g.w * g.h) =>
    sizeOf(g.sp, n).kg * giantGroup(g.sp).scale * (0.4 + 0.6 * giantCare(g)) * (1 + (g.bonus || 0)) * (temperOf(g).cap || 1);
export const giantFill = g => clamp(g.kg / giantCap(g), 0, 1);
const paceAt = (g, day) => {
    const T = temperOf(g);
    return GIANT.pace * (0.5 + 0.5 * giantForm(g)) * (T.pace || 1) * (T.slow && day < 5 ? T.slow : 1) * (day >= oldAt(g) ? GIANT.oldPace : 1);
};
const sleepAt = g => g.careAt + (giantAge(g, g.last) === 'old' ? GIANT.oldSleepMs : GIANT.sleepMs);
export const giantAsleep = (g = giantGrow(), t = now()) => !!g && !!g.born && t >= sleepAt(g);
// avance jusqu'à t : par pas d'une demi-journée au plus, pour que l'âge compte aussi pendant une absence
export function growGiant(g, t = now()) {
    if (!g.born) return;
    const end = Math.min(t, sleepAt(g));
    while (g.last < end) {
        const step = Math.min(DAY / 2, end - g.last);
        const cap = giantCap(g);
        if (g.kg < cap) g.kg = cap - (cap - g.kg) * Math.exp(-paceAt(g, giantDays(g, g.last)) * (step / DAY));
        g.last += step;
    }
    g.last = Math.max(g.last, t);
}

// ---------------- les signes et les soins ----------------
export const giantCareReady = (g = giantGrow(), t = now()) => !!g && !!g.born && t >= g.careAt + GIANT.careMs;
function nextSign(g, t) {
    // dans les contrées, tout est toujours de saison ; sur l'île, il pleut assez pour ne jamais avoir soif
    const z = giantZone(g),
        wet = z === 'asie' && giantCells(g).some(isIrrigated);
    const s = z === 'champ' ? season().id : 'ete',
        w = state.weather,
        T = temperOf(g),
        age = giantAge(g, t);
    const base = {
        soif: z === 'ile' || wet ? 0 : z === 'asie' ? 3 : s === 'ete' || w === 'heat' ? 2 : w === 'rain' ? 0.4 : 1.2,
        faim: 1.3,
        soleil: recipeUnlocked('linen') ? (w === 'heat' ? 2 : s === 'ete' ? 1.5 : s === 'hiver' ? 0.2 : 0.7) : 0,
        vite: age === 'prime' ? 2 : age === 'old' ? 1.2 : 0.8,
        humide: wet ? 2 : w === 'rain' ? 1.8 : s === 'automne' ? 1.3 : 0.7,
        limaces: s === 'hiver' ? 0.4 : w === 'rain' ? 1.5 : 1,
        tiges: age === 'young' ? 1.2 : 0.6,
        courbe: giantGroup(g.sp).straight ? 2.4 : 0,
        vent: giantGroup(g.sp).tall ? (w === 'storm' ? 5 : w === 'rain' ? 3 : 2.2) : 0,
        oiseaux: giantGroup(g.sp).birds ? (s === 'hiver' ? 1.6 : w === 'rain' || w === 'storm' ? 1.4 : 2.6) : 0,
    };
    const often = giantGroup(g.sp).sign;
    const list = Object.keys(base)
        .filter(k => k !== g.sign && often[k] !== 0)
        .map(k => [k, base[k] * (often[k] || 1) * ((T.sign && T.sign[k]) || 1)])
        .filter(([, n]) => n > 0);
    let x = Math.random() * list.reduce((a, [, n]) => a + n, 0);
    g.sign = (list.find(([, n]) => (x -= n) < 0) || list[0])[0];
    g.signAt = t;
}
// le signe se voit dès que le prochain soin est possible
export const giantSign = (g = giantGrow()) => (giantCareReady(g) ? g.sign : null);
export const giantCareCan = k => Object.entries(GIANT_CARES[k].cost || {}).every(([id, n]) => (state.inventory[id] || 0) >= n);
export function careGiant(k, at) {
    const g = giantGrow(),
        t = now();
    if (!giantCareReady(g, t) || !giantCares(g.sp).includes(k)) return null;
    if (!giantCareCan(k)) {
        toast(`Il manque : ${Object.keys(GIANT_CARES[k].cost).map(id => ITEMS[id].name.toLowerCase())}`, GIANT_CARES[k].icon);
        sfx('error');
        return null;
    }
    growGiant(g, t);
    for (const [id, n] of Object.entries(GIANT_CARES[k].cost || {})) state.inventory[id] -= n;
    const sign = g.sign,
        S = GIANT_SIGNS[sign];
    const res = k === S.good ? 'good' : k === S.bad ? 'bad' : 'none';
    const pts = { good: 1, none: 0.5, bad: 0 }[res];
    g.good += pts;
    fait('geant');
    g.total++;
    g.recent = [...g.recent, pts].slice(-4);
    g.tool = res === 'good' && ['paille', 'ombrelle', 'tuteur', 'epouvantail'].includes(k) ? k : null;
    let cracked = false;
    if (sign === 'vite' && res === 'bad' && Math.random() < (temperOf(g).tough || 1)) {
        cracked = g.scar = true;
        g.kg *= 1 - GIANT.crack;
    }
    // mal soutenu, un long garde sa courbure et un haut sa tige pliée, un fruité ses coups de bec
    const bent = ['courbe', 'vent', 'oiseaux'].includes(sign) && res === 'bad' && !g.scar;
    if (bent) g.scar = true;
    g.careAt = t;
    const learned = res === 'good' && !giantBook().signs[sign];
    if (learned) giantBook().signs[sign] = true;
    nextSign(g, t);
    sfx(res === 'good' ? 'harvest' : res === 'bad' ? 'error' : 'click');
    buzz(10);
    burst(at, k === 'eau' ? 'water' : res === 'good' ? 'sparkle' : 'leaf', 8);
    if (view.started)
        toast(
            cracked
                ? 'Il s’est fendu : 15 % de poids en moins, et une cicatrice'
                : bent
                  ? `Il gardera ${giantGroup(g.sp).scar}`
                  : res === 'good'
                  ? `Bon geste. ${learned ? 'Ce signe est noté dans son carnet' : 'Il a l’air mieux'}`
                  : res === 'bad'
                    ? 'Mauvais geste : son état empire'
                    : 'Ce geste n’a rien changé',
            GIANT_CARES[k].icon,
        );
    redraw(g);
    return { res, sign, cracked, learned };
}

// ---------------- fusionner ----------------
export const giantNext = g => giantSizes(g.sp).find(s => s.n > g.w * g.h) || null;
// ce qui empêche de l'étendre, ou null
export function giantBlock(g = giantGrow()) {
    const nx = g && giantNext(g);
    if (!g || !g.born) return 'young';
    if (!nx) return 'max';
    if (state.level < nx.lvl) return 'lvl';
    if (giantFill(g) < GIANT.full) return 'fill';
    if (nx.n > 6 && giantCare(g) < GIANT.bigCare) return 'care';
    return giantSpots(g).length ? null : 'room';
}
// toutes les places possibles à la taille suivante : elles contiennent l'actuelle, les cases ajoutées sont libres
export function giantSpots(g = giantGrow()) {
    const nx = g && giantNext(g);
    if (!nx) return [];
    const mine = new Set(giantCells(g)),
        zone = giantZone(g),
        { cols, plots } = giantZoneOf(zone),
        rows = Math.ceil(plots().length / cols),
        out = [];
    for (const [w, h] of giantShapes(g.sp, nx.n)) {
        if (w < g.w || h < g.h) continue;
        for (let r = g.r + g.h - h; r <= g.r; r++)
            for (let c = g.c + g.w - w; c <= g.c; c++) {
                if (r < 0 || c < 0 || c + w > cols || r + h > rows) continue;
                const spot = { zone, c, r, w, h };
                if (rectCells(spot).every(i => mine.has(i) || plotFree(i, zone))) out.push(spot);
            }
    }
    return out;
}
export function mergeGiant(k, at) {
    const g = giantGrow();
    if (!g) return false;
    growGiant(g);
    if (giantBlock(g)) return false;
    const spot = giantSpots(g)[+k];
    if (!spot) return false;
    Object.assign(g, spot);
    takeCells(g);
    sfx('level');
    buzz(30);
    burst(at, 'dirt', 12);
    redraw(g);
    return true;
}

// ---------------- couper ----------------
// la largeur en mètres, la longueur pour un long, la hauteur pour un haut
export const giantWidth = (sp, kg) => (giantGroup(sp).length ? giantGroup(sp).length * Math.pow(kg / giantGroup(sp).goal, 0.6) : GIANT_SPECIES[sp].width * Math.cbrt(kg));
export function giantRank(g) {
    // une lignée d'au moins trois générations rattrape un soin manqué
    const care = g.total < GIANT_MIN_CARES ? 0 : Math.min(1, (g.good + (g.gen >= 3 ? 1 : 0)) / g.total);
    if (care >= GIANT_RANKS[4] && !g.scar && masteryExtra(g.sp) >= 1) return 4;
    if (care >= GIANT_RANKS[3] && !g.scar && masteryStars(g.sp) >= 3) return 3;
    return care >= GIANT_RANKS[2] ? 2 : care >= GIANT_RANKS[1] ? 1 : 0;
}
export const giantName = x => (x.line && giantBook().lines[x.line] ? giantBook().lines[x.line].name : GIANT_SPECIES[x.sp].name);
export const giantCanCut = (g = giantGrow()) => !!g && giantDays(g) >= GIANT.minCut;
export function cutGiant(at) {
    const g = giantGrow(),
        F = ensureGiants(),
        B = giantBook();
    if (!giantCanCut(g) || barnBlocked()) return null;
    growGiant(g);
    const id = B.next++,
        rank = giantRank(g),
        kg = Math.max(1, Math.round(g.kg)),
        care = giantCare(g);
    // la lignée : la première coupe en fonde une, les graines prennent sa suite
    let line = g.line;
    if (!line || !B.lines[line]) {
        line = id;
        B.lines[line] = { sp: g.sp, name: '', log: [] };
    }
    const L = B.lines[line];
    L.log = [...L.log, { gen: g.gen, kg, rank, temper: g.temper, day: state.day }].slice(-12);
    const n = 1 + (care >= 0.7) + (care >= 0.9);
    for (let k = 0; k < n; k++)
        B.seeds.push({
            id: B.next++,
            sp: g.sp,
            line,
            gen: g.gen + 1,
            temper: g.temper,
            bonus: Math.min(GIANT.lineMax, g.bonus + (Math.random() < 0.3 + 0.5 * care ? GIANT.lineStep : 0)),
        });
    B.seeds = B.seeds.sort((a, b) => b.bonus - a.bonus || b.gen - a.gen).slice(0, 12);
    const x = { id, sp: g.sp, kg, left: kg, rank, care, w: g.w, h: g.h, age: artAge(g), scar: g.scar, temper: g.temper, line, gen: g.gen, show: null };
    F.barn.push(x);
    const b = B.best[g.sp] || { kg: 0, rank: 0, n: 0 };
    const rec = kg > b.kg;
    B.best[g.sp] = { kg: Math.max(b.kg, kg), rank: Math.max(b.rank, rank), n: b.n + 1 };
    F.grow = null;
    syncGiantCells();
    addXp(Math.round(kg * ITEMS[g.sp].xp * 0.5), at);
    if (rec) addPhoto('item', g.sp, `${GIANT_SPECIES[g.sp].name} de ${fmt(kg)} kg`, rank ? `Géant ${GIANT_RANK_NAMES[rank]}` : 'Un Géant de la ferme');
    sfx('golden');
    buzz(40);
    burst(at, 'sparkle', 18);
    redraw(g);
    return { ...x, seeds: n, rec };
}
export function renameGiantLine(line, name) {
    const L = giantBook().lines[line];
    if (!L) return false;
    L.name = String(name || '')
        .trim()
        .slice(0, 24);
    return true;
}
// l'âge du dessin : jeune, gros, géant
export const artAge = g => (g.kg < 18 * giantGroup(g.sp).scale ? 0 : g.w * g.h >= 9 || giantDays(g, g.last) >= (giantGroup(g.sp).prime || GIANT.prime) ? 2 : 1);

// ---------------- dans la grange et en cuisine ----------------
const dropGiant = x => (state.giants.barn = state.giants.barn.filter(y => y !== x));
export const giantWhole = x => x.left >= x.kg;
// un kilo donne une part, qui remplace un légume normal dans toutes les recettes et garde le rang du Géant
export function sliceGiant(id, n, at) {
    const x = giantById(id);
    if (!x) return 0;
    n = Math.min(Math.floor(n), x.left, Math.max(0, barnSpace()));
    if (n < 1) {
        barnBlocked();
        return 0;
    }
    x.left -= n;
    x.show = null;
    state.inventory[x.sp] = (state.inventory[x.sp] || 0) + n;
    addQuality(x.sp, x.rank, n);
    if (x.left < 1) dropGiant(x);
    sfx('harvest');
    float(at, [`+${n}`, ['item', x.sp]], '', -20);
    changed('farm');
    return n;
}
// entier, il se vend au poids : 15 % de plus que ses parts, sans faire baisser la demande
export const giantPrice = x => Math.round((x.left * sellPrice(x.sp) * (1 + 0.25 * x.rank) * 1.15) / 10) * 10;
export function sellGiant(id, at) {
    const x = giantById(id);
    if (!x || !giantWhole(x)) return false;
    const pay = giantPrice(x);
    dropGiant(x);
    earn(pay, at);
    changed('farm');
    return pay;
}
// la grande tablée : une par semaine, tous les habitants sont servis
export const giantFeastDone = () => giantBook().feast === weekKey();
export function feastGiant(id, at) {
    const x = giantById(id);
    if (!x || x.left < giantFeastNeed(x.sp) || giantFeastDone()) return false;
    x.left -= giantFeastNeed(x.sp);
    x.show = null;
    if (x.left < 1) dropGiant(x);
    const B = giantBook();
    B.feast = weekKey();
    B.feasts = (B.feasts || 0) + 1;
    const guests = presentVillagers();
    guests.forEach(v => addFriendship(v, GIANT.feastPts + 2 * x.rank));
    emit('hearts', { at, n: 6 });
    sfx('level');
    toast(`${giantGroup(x.sp).feast.name} : ${guests.length} habitants servis`, ['item', x.sp]);
    changed('village');
    return guests.length;
}
// exposé devant la maison jusqu'à la fin de la saison
export const giantShown = () => giantBarn().find(x => x.show && x.show === season().id && giantWhole(x)) || null;
export function showGiant(id) {
    const x = giantById(id);
    if (!x || !giantWhole(x)) return false;
    const on = giantShown() === x;
    giantBarn().forEach(y => (y.show = null));
    if (!on) x.show = season().id;
    changed('farm');
    return true;
}
export const giantCharm = () => {
    const x = giantShown();
    return x ? 10 + 5 * x.rank + Math.round(x.kg / 50) : 0;
};

// ---------------- la pesée du dimanche ----------------
export const giantFairOpen = (t = now()) => giantOpen() && [0, 6].includes(new Date(t).getDay());
export const giantFairKey = () => weekKey();
export const giantFairResult = () => {
    const r = giantBook().fair;
    return r && r.key === giantFairKey() ? r : null;
};
const seedRand = seed => {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), a | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};
const bestSize = sp => giantSizes(sp)
        .filter(s => state.level >= s.lvl)
        .pop() || giantSizes(sp)[0];
// ce que vaut un Géant pour un prix : comparé au record visé de son espèce
export const giantNote = (x, prize) =>
    prize === 'lourd'
        ? (x.kg / giantGroup(x.sp).goal) * 100
        : prize === 'grand'
          ? (giantWidth(x.sp, x.kg) / giantWidth(x.sp, giantGroup(x.sp).goal)) * 100
          : clamp(35 + 13 * x.rank + 12 * x.care - (x.scar ? 15 : 0), 5, 100);
export function giantRivals(prize) {
    const rnd = seedRand(Math.floor(weekStart().getTime() / 1000) + Object.keys(GIANT_PRIZES).indexOf(prize) * 977);
    // chaque voisin vient avec le légume qu'il a réussi cette semaine, parmi ceux qu'on sait élever ici
    const list = giantSpecies(),
        week = Math.round(weekStart().getTime() / (7 * DAY));
    return RIVALS.map((r, k) => {
        const sp = (list[(week + k) % list.length] || GIANT_SPECIES.pumpkin).id;
        const kg = Math.round(bestSize(sp).kg * giantGroup(sp).scale * (0.42 + 0.5 * rnd()));
        const rank = Math.floor(rnd() * 2.6),
            care = 0.45 + 0.5 * rnd();
        const x = { sp, kg, rank, care, scar: rnd() < 0.15 };
        return { name: r.name, owner: r.owner, x, note: giantNote(x, prize) };
    });
}
export const giantFairPay = place => {
    const n = [0, 1, 0.55, 0.35, 0.2, 0.1][place];
    return Math.round((1500 * (1 + state.level * 0.3 + state.level ** 2 * 0.01) * n) / 10) * 10;
};
export function enterGiantFair(id, prize, at) {
    const x = giantById(id),
        B = giantBook();
    if (!giantFairOpen() || giantFairResult() || !x || !giantWhole(x) || !GIANT_PRIZES[prize]) return null;
    const list = [...giantRivals(prize), { name: 'Votre ferme', me: true, x: { sp: x.sp, kg: x.kg, rank: x.rank, care: x.care, scar: x.scar, w: x.w, h: x.h }, note: giantNote(x, prize) }];
    const order = [...list].sort((a, b) => b.note - a.note || (a.me ? -1 : 1));
    const place = order.findIndex(e => e.me) + 1,
        coins = giantFairPay(place);
    B.fair = { key: giantFairKey(), prize, place, coins, list };
    B.wins = (B.wins || 0) + (place === 1);
    earn(coins, at);
    if (place === 1) {
        state.prestige.rubans++;
        addPhoto('item', x.sp, `Pesée du dimanche : ${GIANT_PRIZES[prize].name.toLowerCase()}`, giantName(x));
    }
    sfx(place === 1 ? 'golden' : 'level');
    changed('village');
    return B.fair;
}

// ---------------- le temps qui passe ----------------
export function giantTick() {
    // la saison finie, l'exposé rentre à la grange
    giantBarn().forEach(x => x.show && x.show !== season().id && (x.show = null));
    const g = giantGrow();
    if (!g || !g.born) return false;
    const t = now(),
        before = giantFill(g) >= GIANT.full,
        ready = g.careReady;
    // un capricieux change de signe quand on le fait attendre
    if (temperOf(g).moody && t - Math.max(g.signAt, g.careAt + GIANT.careMs) >= GIANT.careMs) {
        nextSign(g, t);
        redraw(g);
    }
    growGiant(g, t);
    g.careReady = giantCareReady(g, t);
    return before !== giantFill(g) >= GIANT.full || ready !== g.careReady;
}
export function giantTodo() {
    const g = giantGrow();
    if (!g) return null;
    if (giantStage(g) === 'flowers') return 'Le Géant a trois fleurs : gardez-en une';
    if (giantCareReady(g)) return 'Le Géant attend un soin';
    return giantBlock(g) === null ? 'Le Géant peut s’étendre' : null;
}
