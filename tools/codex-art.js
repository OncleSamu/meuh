// Ce que le Codex emprunte tel quel au jeu : les dessins faits à la demande et les calculs des ateliers sans onglet recopié.
// tools/codex.mjs l'embarque sous le nom ART. Les dessins de produits viennent des données de la page : voir useItems().
import { items } from '../src/art/kit.js';
import { foalOf, horseOf } from '../src/art/animaux/cheval.js';
import { confSvg } from '../src/art/confiserie.js';
import { epicerieSvg } from '../src/art/epicerie.js';
import { patisserieSvg } from '../src/art/patisserie.js';
import { crestMiniSvg, domWineSvg, vinePlotSvg } from '../src/art/domwine.js';
import { tcgCardBackdrop } from '../src/art/tcg-bg.js';
import { tcgGem } from '../src/art/tcg-pack.js';
import * as PAT from '../src/data/patisserie.js';
import * as DW from '../src/data/domwine.js';

export { confSvg, crestMiniSvg, domWineSvg, DW, epicerieSvg, foalOf, horseOf, PAT, patisserieSvg, tcgCardBackdrop, tcgGem, vinePlotSvg };

export function useItems(sprites) {
    for (const [id, inner] of Object.entries(sprites)) items[id] = () => inner;
}

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------------- Pâtisserie (previewPat, src/systems/patisserie.js), sans les bonus de la partie ----------------
export function evalPat(d, sellOf) {
    const sh = PAT.PAT_SHAPE_BY_ID[d.shape];
    const base = PAT.PAT_BASE_BY_ID[d.base];
    const cream = PAT.PAT_CREAM_BY_ID[d.cream];
    const inserts = d.inserts.map(id => PAT.PAT_INSERT_BY_ID[id]);
    const decors = d.decors.map(id => PAT.PAT_DECOR_BY_ID[id]);
    const k = d.shape === 'pieceMontee' ? 2 : 1;
    const cost = { egg: 2 * k, cream: 2 * k, butter: k, sugar: 2 * k };
    const add = (id, n) => (cost[id] = (cost[id] || 0) + n);
    add(d.base, 2 * k);
    add(d.cream, 2 * k);
    for (const id of d.inserts) add(id, 2 * k);
    for (const x of decors) if (x.item) add(x.item, 1);

    const sum = key => inserts.reduce((a, x) => a + (x.axes[key] || 0), 0);
    const axis = v => clamp(Math.round(v), 1, 5);
    const axes = {
        crisp: axis(base.axes.crisp + (cream.axes.crisp || 0) + sum('crisp')),
        melt: axis(Math.round((base.axes.melt + cream.axes.melt) / 1.4) + sum('melt')),
        fresh: axis(base.axes.fresh + cream.axes.fresh + sum('fresh')),
        rich: axis(Math.round((base.axes.rich + cream.axes.rich) / 1.5) + sum('rich')),
    };
    const all = Object.values(axes);
    const balance = clamp(Math.round(52 + Math.min(...all) * 10 + Math.min(18, all.reduce((a, b) => a + b, 0)) * 0.7), 50, 100);
    const classic =
        PAT.PAT_CLASSICS.find(c => c.shape === d.shape && c.base === d.base && c.cream === d.cream && (!c.insert || d.inserts.includes(c.insert))) || null;
    const mult = list => list.reduce((a, x) => a * x.mult, 1);
    const crafted =
        sh.basePrice * base.mult * cream.mult * (mult(inserts) * (inserts.length === 2 ? 1.12 : 1)) * PAT.PAT_GLAZE_STYLE_BY_ID[d.glazeStyle].mult *
        mult(decors) * PAT.PAT_STAND_BY_ID[d.stand].mult * (0.92 + (balance / 100) * 0.36) * (classic ? 1.3 : 1);
    const raw = Object.entries(cost).reduce((a, [id, n]) => a + sellOf(id) * n, 0);
    const reasons = [];
    if (classic) reasons.push(`Grand Classique : ${classic.name} (+30 %)`);
    if (inserts.length === 2) reasons.push('Deux inserts (+12 %)');
    reasons.push(`Équilibre des 4 textures : ${balance} %`);
    return {
        name: classic ? classic.name : `${sh.short} ${cream.short}${inserts[0] ? ` et ${inserts[0].short}` : ''}`.slice(0, 40),
        axes,
        balance,
        classic,
        cost,
        reasons,
        stars: classic || balance >= 88 ? 3 : balance >= 74 || inserts.length === 2 ? 2 : 1,
        value: Math.round(Math.max(crafted, (raw * 1.35) / sh.batch)),
        batch: sh.batch,
        time: Math.max(90, sh.time),
    };
}

// ---------------- Vin du Domaine (previewDomWine, src/systems/domwine.js), sans les bonus de la partie ----------------
// Les raisins d'assemblage qui ne viennent pas des terroirs (domWineSources)
export const OTHER_GRAPES = {
    'g:grape': { name: 'Raisin de la ferme', col: '#6d2b68', axes: { body: 2, fruit: 3, fresh: 2, oak: 1 }, mult: 1 },
    lab: { name: 'Raisin créé au labo', col: '#7a4bb0', axes: { body: 3, fruit: 4, fresh: 3, oak: 2 }, mult: 1.24 },
};
// d.age : l'âge des vignes du Domaine (rang dans VINE_AGES) ; d.weather : le millésime
export function evalWine(d) {
    const by = (list, id) => list.find(x => x.id === id);
    const fam = by(DW.WINE_FAMILIES, d.family);
    const meth = by(DW.WINE_METHODS, d.method);
    const ves = by(DW.WINE_VESSELS, d.vessel);
    const harv = by(DW.HARVEST_STAGES, d.harvest);
    const ripe = by(DW.HARVEST_STAGES, 'maturite');
    const bot = by(DW.BOTTLE_SHAPES, d.bottle);
    const touch = d.touch ? by(DW.WINE_TOUCHES, d.touch) : null;
    const toast = ['oak', 'acacia', 'foudre'].includes(ves.id) ? by(DW.WINE_TOASTS, d.toast) : null;
    const wx = by(DW.VINTAGE_WEATHERS, d.weather);
    const ageMult = DW.VINE_AGES[d.age].mult;

    const sum = { body: 0, fruit: 0, fresh: 0, oak: 0 };
    const add = (a, w = 1) => Object.keys(sum).forEach(k => (sum[k] += (a[k] || 0) * w));
    const regions = new Set();
    let srcMult = 0;
    let own = 0;
    const grapes = {};
    const units = d.bottle === 'magnum' ? 8 : 6;
    let used = 0;
    d.blend.forEach((b, i) => {
        const tr = b.src.startsWith('t:') ? DW.VINE_TERROIR_BY_ID[b.src.slice(2)] : null;
        const w = b.pct / 100;
        add((tr || OTHER_GRAPES[b.src]).axes, w);
        srcMult += (tr ? ageMult : OTHER_GRAPES[b.src].mult) * w;
        if (tr) {
            own += w;
            regions.add(tr.id);
        } else if (b.src === 'lab') regions.add('labo');
        const n = i === d.blend.length - 1 ? Math.max(1, units - used) : Math.max(1, Math.round((units * b.pct) / 100));
        used += n;
        grapes[b.src] = n;
    });
    // le stade de vendange pèse selon la part de raisin du Domaine ; le reste est à pleine maturité
    add(harv.axes, own);
    add(ripe.axes, 1 - own);
    add(meth.axes);
    add(ves.axes);
    if (toast) add(toast.axes);
    if (touch) {
        add(touch.axes);
        if (touch.region !== 'ferme') regions.add(touch.region);
    }
    const axes = Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, clamp(Math.round(v), 1, 5)]));
    const dist = Object.keys(axes).reduce((a, k) => a + Math.abs(axes[k] - fam.target[k]), 0);
    const harmony = clamp(Math.round(100 - dist * 8), 40, 100);

    const main = d.blend[0].src.startsWith('t:') ? d.blend[0].src.slice(2) : null;
    const classic =
        DW.DOMWINE_CLASSICS.find(
            c =>
                (!c.family || c.family === d.family) &&
                (!c.terroir || c.terroir === main) &&
                (!c.vessel || c.vessel === d.vessel) &&
                (!c.method || c.method === d.method) &&
                (!c.harvest || (c.harvest === d.harvest && main)) &&
                (!c.touch || c.touch === d.touch) &&
                (!c.bottle || c.bottle === d.bottle),
        ) || null;
    const cross = d.blend.length >= 2 && regions.size >= 2;
    const fav = wx.fav.includes(d.family);
    const value = Math.round(
        fam.basePrice *
            (srcMult || 1) *
            (harv.mult * own + ripe.mult * (1 - own)) *
            meth.mult *
            ves.mult *
            (toast ? toast.mult : 1) *
            (touch ? touch.mult : 1) *
            bot.mult *
            (0.9 + (harmony / 100) * 0.35) *
            (fav ? wx.mult : 1) *
            (cross ? 1.18 : 1) *
            (classic ? 1.3 : 1),
    );
    const reasons = [];
    if (classic) reasons.push(`Grand Cru : ${classic.name} (+30 %)`);
    if (cross) reasons.push('Assemblage de plusieurs terroirs (+18 %)');
    if (fav) reasons.push(`Millésime favorable (×${String(wx.mult).replace('.', ',')})`);
    reasons.push(`Harmonie des 4 notes : ${harmony} %`);
    const prefix = d.bottle === 'magnum' ? 'Magnum ' : d.blend.length >= 2 ? 'Assemblage ' : '';
    return {
        name: classic ? classic.name : `${prefix}${fam.short}${main ? ` ${DW.VINE_TERROIR_BY_ID[main].short}` : ''}`.slice(0, 26),
        fam,
        axes,
        harmony,
        classic,
        reasons,
        grapes,
        own,
        stars: classic || harmony >= 88 ? 3 : harmony >= 72 || cross ? 2 : 1,
        value,
        batch: bot.batch || 4,
        time: Math.max(120, Math.round(fam.time * meth.timeMult * ves.timeMult)),
    };
}
// 1.253 : la fabrique d'habitants
export { habitantArt, idOf as habIdOf, isHabitant, lookOf as habLookOf, randomId as habRandomId } from '../src/art/habitants.js';
