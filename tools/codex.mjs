// Génère le Codex interactif autonome de Meuh : dessins, produits, génétique, ateliers de création, vignoble, MeuhCG.
// Node.js natif (ESM + zlib), et esbuild pour embarquer les dessins du jeu (tools/codex-art.js).
// Usage : node tools/codex.mjs [--out chemin/vers/codex.html]
import { build, buildSync } from 'esbuild';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import postcss from 'postcss';

import '../src/systems/index.js'; // d'abord : les systèmes s'importent en rond
import { gameCss } from './css.mjs';
import { JOUR_TOUR, JOUR_TOUR_CODES, jourFromCode, jourSteps, jourTimed, jourGoalOf, jourTitle, JOUR_GOALS } from './codex-jour.js';

import { SPR } from '../src/art/index.js';
import { BLD } from '../src/art/kit.js';
import { ITEMS } from '../src/data/items.js';
import { RECIPES, MACHINES } from '../src/data/machines.js';
import { ANIMALS } from '../src/data/animals.js';
import { FISH } from '../src/data/meta.js';
import { SPOTS } from '../src/data/fishing.js';
import { VILLAGERS } from '../src/data/village.js';
import { HONEYS, HONEY_COL } from '../src/data/honey.js';
import { CAVE_ITEMS, CAVE_FAMILIES } from '../src/data/cave.js';
import { PACKS, KIND_NAMES, BOX_VALUE, itemKind } from '../src/data/paquets.js';
import { packSprite } from '../src/art/paquets.js';
import {
    MAISON,
    MAISON_CLIENTS,
    EMBLEMS,
    PALETTES,
    MAISON_ORDERS,
    ORDER_KIND_TXT,
    ORDER_WHO,
    PRESTIGE_BOX_LVL,
    PRESTIGE_COFFRETS,
} from '../src/data/maison.js';
import { QUALITY } from '../src/data/farm.js';
import { FIRST_NAMES, ORIGINS, PROFILES } from '../src/data/camping.js';
import { TRAITS, TRAIT_COUNT, TRAIT_NAMES, TRAIT_LABELS, SKINS, HAIRS, EYES, SHIRTS } from '../src/art/habitants.js';
import { LOOKS, FEATURES, featuresOf, FLAVORS, PLANT_TRAITS, ANIMAL_TRAITS } from '../src/data/genetics.js';
import { COAT } from '../src/data/haras.js';
import {
    ABBEY,
    MALTS,
    MALT_IDS,
    HOP_DOSES,
    NOTES,
    NOTE_COL,
    PAIRS,
    CLASSICS,
    BARRELS,
    CELLAR,
    MEAD,
    MEAD_BASES,
    MEAD_CLASSICS,
    CIDER,
    CIDER_BASES,
    CIDER_IDS,
    CIDER_CLASSICS,
    SAKE,
    SAKE_BASES,
    SAKE_IDS,
    SAKE_CLASSICS,
} from '../src/data/abbey.js';
import {
    CONF_LVL,
    CONF_KINDS,
    CONF_KIND_IDS,
    CONF_BASES,
    CONF_SHAPES,
    CONF_EXTRA,
    CONF_NOTE_COL,
    CONF_CLASSICS,
    CONF_HARMONY,
    CONF_MINI_MULT,
    CONF_MINI_SPEED,
} from '../src/data/confiserie.js';
import {
    PERFUME,
    FACETS,
    FACET_COL,
    PERFUME_PAIRS,
    METHODS,
    METHOD_IDS,
    CONCENTRATIONS,
    CONC_IDS,
    STAGES,
    PERFUME_TOUCHES,
    FAMILIES,
    FAMILY_IDS,
    PERFUME_NOTES,
    HEAD_NOTES,
    HEART_NOTES,
    BASE_NOTES,
    PERFUME_CLASSICS,
    BOTTLES,
    BOTTLE_IDS,
    CAPS,
    CAP_IDS,
} from '../src/data/perfume.js';
import {
    EPICERIE_LVL,
    EPICERIE_NOTES,
    EPICERIE_NOTE_COL,
    EPICERIE_TERROIRS,
    EPICERIE_TERROIR_IDS,
    EPICERIE_KINDS,
    EPICERIE_KIND_IDS,
    EPICERIE_VESSELS,
    EPICERIE_INGS,
    EPICERIE_ING_IDS,
    EPICERIE_PAIRS,
    EPICERIE_CLASSICS,
    EPICERIE_CARNET,
} from '../src/data/epicerie.js';
import {
    FROMAGE_LVL,
    FROMAGE_BATCH,
    FROMAGE_MAX_CREATIONS,
    FROMAGE_CARE_REDUCE,
    FROMAGE_SHAPES,
    FROMAGE_BOARDS,
    FROMAGE_SEALS,
    FROMAGE_MILKS,
    FROMAGE_RINDS,
    FROMAGE_HEARTS,
    FROMAGE_CLASSICS,
    FROMAGE_BOOK_TIERS,
} from '../src/data/fromagerie.js';
import { TABLE_LVL, TABLE_CFG, TABLE_SLOTS, TABLE_THEMES, TABLE_WISHES, TABLE_TOQUES } from '../src/data/table.js';
import { TCG_STATS, TCG_RARITIES, TCG_RARITY_ORDER, TCG_FAMILIES, TCG_SERIES, TCG_SET_IDS, TCG_CARDS } from '../src/data/tcg.js';
import {
    TCG_CONSOLATION,
    TCG_STAKE_ARENA,
    TCG_STAKE_REPLAY,
    TCG_LOCATIONS,
    TCG_ABILITIES,
    TCG_MASTERY_TIERS,
    TCG_ARENA_REWARDS,
    tcgCardAbility,
    tcgCardClashStats,
} from '../src/data/tcg-clash.js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const version = fs.readFileSync(path.join(root, 'VERSION'), 'utf8').trim();
const strip = s => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

// 1. Extraction des sprites SVG (innerHTML de chaque <svg> pour minimiser la taille)
const peopleIds = [...new Set([...Object.keys(SPR.has.people), ...Object.keys(VILLAGERS)])];
const people = {};
for (const id of peopleIds) {
    try {
        people[id] = strip(SPR.villager(id));
    } catch {
        // ignore invalid synthetic keys
    }
}

const plants = {};
for (const it of Object.values(ITEMS)) {
    if (it.type === 'crop') {
        plants[it.id] = [strip(SPR.plant(it.id, 1)), strip(SPR.plant(it.id, 2))];
    } else if (it.type === 'tree') {
        plants[it.id] = [strip(SPR.plant(it.id, 0)), strip(SPR.plant(it.id, 1)), strip(SPR.plant(it.id, 2))];
    }
}

// Toutes les combinaisons de traits morphologiques (cornes, oreilles, plumage, essaim, toison)
const animVars = {};
// Les petits, avec les mêmes traits que les adultes (clé « ! » dans le jeu)
const youngs = {};
const speciesFeatures = {};
for (const a of Object.values(ANIMALS)) {
    const fsList = featuresOf(a.id);
    speciesFeatures[a.id] = fsList;
    if (SPR.hasYoung(a.id)) youngs[a.id] = strip(SPR.animal(`${a.id}!`));
    if (!fsList.length) continue;
    const dims = fsList.map(f => FEATURES[f].list.length);
    const combos = [];
    const walk = (idx, cur) => {
        if (idx === dims.length) {
            combos.push(cur);
            return;
        }
        for (let v = 0; v < dims[idx]; v++) walk(idx + 1, cur + v);
    };
    walk(0, '');
    for (const c of combos) {
        if (/^0*$/.test(c)) continue;
        animVars[`${a.id}~${c}`] = strip(SPR.animal(`${a.id}~${c}`));
        if (youngs[a.id]) youngs[`${a.id}~${c}`] = strip(SPR.animal(`${a.id}~${c}!`));
    }
}

const sprites = {
    items: Object.fromEntries(Object.keys(SPR.has.items).map(k => [k, strip(SPR.item(k))])),
    machines: Object.fromEntries(Object.keys(SPR.has.machines).map(k => [k, strip(SPR.machine(k))])),
    ui: Object.fromEntries(Object.keys(SPR.has.ui).map(k => [k, strip(SPR.ui(k))])),
    animals: Object.fromEntries(Object.keys(SPR.has.animals).map(k => [k, strip(SPR.animal(k))])),
    animVars,
    youngs,
    people,
    buildings: Object.fromEntries(Object.keys(BLD).map(k => [k, strip(SPR.building(k, false))])),
    farmhouses: [0, 1, 2, 3, 4, 5, 6].map(l => strip(SPR.farmhouse(l))),
    vehicles: {
        truck: SPR.truck(),
        loco: SPR.loco(),
        wagon: SPR.wagon('#d9534f'),
        balloon: SPR.balloon(),
    },
    sprout: strip(SPR.plant('wheat', 0)),
    plants,
    packs: Object.fromEntries(
        PACKS.map(p => {
            const sp = packSprite(p.id, { bg: '__BG__', fg: '__FG__' });
            return [p.id, { back: strip(sp.back), front: strip(sp.front) }];
        }),
    ),
};

// 2. Données du jeu
const BREW_EXTRA = {
    caramel: [3, 0, 2, 0, 1],
    sugar: [5, 0, 0, 0, 0],
    brownSugar: [4, 0, 1, 0, 1],
    darkChoc: [1, 0, 5, 0, 1],
    coffee: [0, 1, 5, 0, 1],
    cider: [2, 4, 0, 0, 0],
    espelettePowder: [0, 0, 0, 5, 1],
};
const BREWABLE = Object.values(ITEMS)
    .filter(i => (i.type === 'crop' || i.type === 'tree') && FLAVORS[i.id] && i.id !== 'hop')
    .map(i => i.id);

const data = {
    version,
    items: Object.fromEntries(
        Object.values(ITEMS).map(i => [
            i.id,
            {
                id: i.id,
                name: i.name,
                ...(i.seedName ? { seedName: i.seedName } : {}),
                type: i.type,
                ...(i.sell != null ? { sell: i.sell } : {}),
                ...(i.cost != null ? { cost: i.cost } : {}),
                ...(i.time != null ? { time: i.time } : {}),
                ...(i.reqLvl != null ? { reqLvl: i.reqLvl } : {}),
                ...(i.seasons ? { seasons: i.seasons } : {}),
                ...(i.island ? { island: true } : {}),
                ...(i.oasis ? { oasis: true } : {}),
                ...(i.nord ? { nord: true } : {}),
                ...(i.asie ? { asie: true } : {}),
                ...(i.ghOnly ? { ghOnly: true } : {}),
                ...(i.sea ? { sea: true } : {}),
                ...(i.champi ? { champi: true } : {}),
                ...(i.exotic ? { exotic: true } : {}),
                ...(i.box ? { box: true } : {}),
                ...(i.needProject ? { needProject: i.needProject } : {}),
            },
        ]),
    ),
    machines: Object.fromEntries(
        Object.values(MACHINES).map(m => [m.id, { id: m.id, name: m.name, reqLvl: m.reqLvl || 1, ...(m.needProject ? { needProject: m.needProject } : {}) }]),
    ),
    recipes: Object.fromEntries(
        Object.values(RECIPES).map(r => [
            r.id,
            { id: r.id, machine: r.machine, lvl: r.lvl || 1, time: r.time || 0, ing: r.ing, ...(r.out ? { out: r.out } : {}) },
        ]),
    ),
    animals: Object.fromEntries(
        Object.values(ANIMALS).map(a => [
            a.id,
            {
                id: a.id,
                name: a.name,
                prodId: a.prodId,
                ...(a.extra ? { extra: a.extra } : {}),
                reqLvl: a.reqLvl || 1,
                cost: a.cost,
                time: a.time,
                ...(a.isle ? { isle: true } : {}),
                ...(a.oasis ? { oasis: true } : {}),
                ...(a.nord ? { nord: true } : {}),
                ...(a.asie ? { asie: true } : {}),
            },
        ]),
    ),
    fish: Object.fromEntries(Object.entries(FISH).map(([k, f]) => [k, { spots: f.spots || null, junk: !!f.junk }])),
    spots: Object.fromEntries(Object.entries(SPOTS).map(([k, s]) => [k, s.name])),
    villagers: Object.fromEntries(Object.entries(VILLAGERS).map(([k, v]) => [k, v.name])),
    honeys: HONEYS,
    honeyCol: HONEY_COL,
    cave: {
        items: CAVE_ITEMS,
        families: Object.fromEntries(Object.entries(CAVE_FAMILIES).map(([k, v]) => [k, v.name])),
    },
    packs: PACKS.map(p => ({ id: p.id, name: p.name, bonus: p.bonus, blurb: p.blurb, fits: p.fits, item: p.item })),
    genetics: {
        looks: LOOKS,
        features: FEATURES,
        speciesFeatures,
        flavors: FLAVORS,
        plantTraits: PLANT_TRAITS.map(t => ({ id: t.id, name: t.name, flavor: !!t.flavor, extra: !!t.extra, hint: t.hint || '' })),
        animalTraits: ANIMAL_TRAITS.map(t => ({ id: t.id, name: t.name, flavor: !!t.flavor, extra: !!t.extra, hint: t.hint || '' })),
    },
    haras: { coat: COAT },
    abbey: {
        abbey: ABBEY,
        malts: MALTS,
        maltIds: MALT_IDS,
        hopDoses: HOP_DOSES,
        notes: NOTES,
        noteCol: NOTE_COL,
        pairs: PAIRS,
        classics: CLASSICS,
        barrels: BARRELS,
        cellar: CELLAR,
        mead: MEAD,
        meadBases: MEAD_BASES,
        meadClassics: MEAD_CLASSICS,
        cider: CIDER,
        ciderBases: CIDER_BASES,
        ciderIds: CIDER_IDS,
        ciderClassics: CIDER_CLASSICS,
        sake: SAKE,
        sakeBases: SAKE_BASES,
        sakeIds: SAKE_IDS,
        sakeClassics: SAKE_CLASSICS,
        brewable: BREWABLE,
        brewExtra: BREW_EXTRA,
    },
    epicerie: {
        lvl: EPICERIE_LVL,
        notes: EPICERIE_NOTES,
        noteCol: EPICERIE_NOTE_COL,
        terroirs: EPICERIE_TERROIRS,
        terroirIds: EPICERIE_TERROIR_IDS,
        kinds: EPICERIE_KINDS,
        kindIds: EPICERIE_KIND_IDS,
        vessels: EPICERIE_VESSELS,
        ings: EPICERIE_INGS,
        ingIds: EPICERIE_ING_IDS,
        pairs: EPICERIE_PAIRS,
        classics: EPICERIE_CLASSICS,
        carnet: { steps: EPICERIE_CARNET.steps, ribbonAt: EPICERIE_CARNET.ribbonAt },
    },
    confiserie: {
        lvl: CONF_LVL,
        kinds: CONF_KINDS,
        kindIds: CONF_KIND_IDS,
        bases: CONF_BASES,
        shapes: CONF_SHAPES,
        extra: CONF_EXTRA,
        noteCol: CONF_NOTE_COL,
        classics: CONF_CLASSICS,
        harmony: CONF_HARMONY,
        miniMult: CONF_MINI_MULT,
        miniSpeed: CONF_MINI_SPEED,
        ingIds: [...BREWABLE, ...Object.keys(CONF_EXTRA).filter(id => ITEMS[id])],
    },
    perfume: {
        cfg: PERFUME,
        facets: FACETS,
        facetCol: FACET_COL,
        pairs: PERFUME_PAIRS,
        methods: METHODS,
        methodIds: METHOD_IDS,
        concs: CONCENTRATIONS,
        concIds: CONC_IDS,
        stages: STAGES,
        touches: PERFUME_TOUCHES,
        families: FAMILIES,
        familyIds: FAMILY_IDS,
        notes: PERFUME_NOTES,
        head: HEAD_NOTES,
        heart: HEART_NOTES,
        base: BASE_NOTES,
        classics: PERFUME_CLASSICS,
        bottles: BOTTLES,
        bottleIds: BOTTLE_IDS,
        caps: CAPS,
        capIds: CAP_IDS,
    },
    maison: {
        cfg: MAISON,
        clients: MAISON_CLIENTS,
        emblems: EMBLEMS,
        palettes: PALETTES,
        orders: { ...MAISON_ORDERS, kindTxt: ORDER_KIND_TXT, who: ORDER_WHO },
        packs: PACKS.map(p => ({ id: p.id, name: p.name, tier: p.tier, fits: p.fits, bonus: p.bonus, blurb: p.blurb, item: p.item })),
        kinds: KIND_NAMES,
        boxValue: BOX_VALUE,
        itemKinds: Object.fromEntries(
            Object.values(ITEMS)
                .filter(i => i.sell > 0 && !i.box && itemKind(i.id))
                .map(i => [i.id, itemKind(i.id)]),
        ),
        quality: QUALITY,
        prestigeLvl: PRESTIGE_BOX_LVL,
        prestige: PRESTIGE_COFFRETS.map(({ id, name, desc, mult, renom }) => ({ id, name, desc, mult, renom })),
    },
    camping: {
        names: FIRST_NAMES,
        origins: ORIGINS,
        profiles: Object.values(PROFILES).map(p => p.name),
    },
    fromagerie: {
        lvl: FROMAGE_LVL,
        batch: FROMAGE_BATCH,
        maxCreations: FROMAGE_MAX_CREATIONS,
        careReduce: FROMAGE_CARE_REDUCE,
        shapes: FROMAGE_SHAPES,
        boards: FROMAGE_BOARDS,
        seals: FROMAGE_SEALS,
        milks: FROMAGE_MILKS,
        rinds: FROMAGE_RINDS,
        hearts: FROMAGE_HEARTS,
        classics: FROMAGE_CLASSICS,
        tiers: FROMAGE_BOOK_TIERS,
    },
    table: {
        lvl: TABLE_LVL,
        cfg: TABLE_CFG,
        slots: TABLE_SLOTS,
        themes: TABLE_THEMES,
        wishes: TABLE_WISHES,
        toques: TABLE_TOQUES,
    },
    tcg: {
        rarities: TCG_RARITIES,
        rarityOrder: TCG_RARITY_ORDER,
        families: TCG_FAMILIES,
        series: Object.fromEntries(
            Object.entries(TCG_SERIES).map(([k, s]) => [
                k,
                { id: s.id, name: s.name, sub: s.sub || '', col: s.col || '#d99a1c', price: s.price || 0, lvl: s.lvl || 1 },
            ]),
        ),
        setIds: TCG_SET_IDS,
        cards: TCG_CARDS.map(c => {
            const st = tcgCardClashStats(c);
            const ab = tcgCardAbility(c);
            return {
                id: c.id,
                num: c.num,
                series: c.series,
                rarity: c.rarity,
                family: c.family,
                name: c.name,
                spr: c.spr,
                stats: c.stats,
                ...(c.look ? { look: c.look } : {}),
                flavor: c.flavor || '',
                cost: st.energy,
                power: st.power,
                ability: ab ? ab.id : null,
            };
        }),
        locations: TCG_LOCATIONS,
        abilities: TCG_ABILITIES,
        masteryTiers: TCG_MASTERY_TIERS,
        arenaRewards: TCG_ARENA_REWARDS,
        statNames: TCG_STATS,
        stakes: { arena: TCG_STAKE_ARENA, replay: TCG_STAKE_REPLAY, consolation: TCG_CONSOLATION },
    },
    hab: {
        traits: TRAITS,
        count: TRAIT_COUNT,
        names: TRAIT_NAMES,
        labels: TRAIT_LABELS,
        skins: SKINS,
        hairs: HAIRS,
        eyes: EYES,
        shirts: SHIRTS,
    },
};

// les soixante fermes du Tour de la vallée : leur titre et leurs quatre médailles, calculés une fois pour toutes
const clock = n => `${Math.floor(Math.round(n) / 60)} min ${String(Math.round(n) % 60).padStart(2, '0')}`;
const stepText = (cfg, n, k) => {
    const timed = jourTimed(cfg),
        { unit } = JOUR_GOALS.find(g => g.id === jourGoalOf(cfg));
    if (timed && !k) return 'Au bout';
    return timed === 't' ? clock(n) : `${Math.floor(n).toLocaleString('fr-FR')}${unit === '%' ? ' %' : ''}`;
};
data.jourTour = Object.fromEntries(
    JOUR_TOUR.map(c => [
        c.id,
        JOUR_TOUR_CODES[c.id].map(code => {
            const { cfg, robot } = jourFromCode(code);
            return { title: jourTitle(cfg), steps: jourSteps(cfg, robot).map((n, k) => stepText(cfg, n, k)) };
        }),
    ]),
);
data.people = Object.fromEntries(Object.values(VILLAGERS).map(v => [v.id, v.name]));

const raw = JSON.stringify({ sprites, data });
const gzB64 = zlib.gzipSync(raw, { level: 9 }).toString('base64');

const tplPath = path.join(root, 'tools/codex.template.html');
const tpl = fs.readFileSync(tplPath, 'utf8');
// les dessins faits à la demande (cheval, confiseries, épicerie, pâtisserie, vins, décors de cartes) sont ceux du jeu lui-même
const artJs = buildSync({
    entryPoints: [path.join(root, 'tools/codex-art.js')],
    bundle: true,
    write: false,
    minify: true,
    treeShaking: true,
    format: 'iife',
    globalName: 'ART',
}).outputFiles[0].text;

// la ferme d'un jour : le vrai générateur, sans la sauvegarde ni le calendrier du joueur
const blank = {
    name: 'page-blanche',
    setup(b) {
        const STUB = {
            events: "export const weekKey = () => '';",
            jourplay: 'const J = { hist: [], favs: [], cards: {}, gifts: 0 }; export const ensureJour = () => J;',
            // le Codex ne tire que des fermes d'un jour : aucune n'a d'histoire
            hist: 'export const histStep = () => {}; export const histLack = () => 0; export const histWants = () => [];',
        };
        b.onResolve({ filter: /\/(events|jourplay|hist)\.js$/ }, a =>
            /[\\/]systems[\\/]jour/.test(a.importer) ? { path: path.basename(a.path, '.js'), namespace: 'blank' } : null,
        );
        b.onLoad({ filter: /.*/, namespace: 'blank' }, a => ({ contents: STUB[a.path] }));
    },
};
const jourJs = (
    await build({
        entryPoints: [path.join(root, 'tools/codex-jour.js')],
        bundle: true,
        write: false,
        minify: true,
        format: 'iife',
        globalName: 'FJ',
        plugins: [blank],
    })
).outputFiles[0].text;

// la carte MeuhCG prend les styles du jeu, clairs et sombres : seulement les règles dont toutes les classes servent ici
const CARD_CLASS =
    /^(tcg-(card|ico|holo|glare|sparks|top|top-l|top-r|fam|cost|rar|gem|art|art-bg|art-foil|art-spr|foot-glass|name|stats|st|flavor|meta)|tc2-(fullart-bg|energy|pwr)|rar-[A-Z]|is-(fullart|break)|big|xs|gold|gl|dark)$/;
const cardSelector = sel => /\.t(cg|c2)-/.test(sel) && [...sel.replace(/:not\([^)]*\)/g, '').matchAll(/\.([\w-]+)/g)].every(m => CARD_CLASS.test(m[1]));
const cardRules = [];
postcss.parse(gameCss(root)).walkRules(rule => {
    if (rule.parent.type !== 'root') return;
    const sels = rule.selectors.filter(cardSelector);
    if (sels.length) cardRules.push(rule.clone({ selectors: sels }).toString());
});
if (cardRules.length < 40) throw new Error('Styles des cartes MeuhCG introuvables dans src/styles');

const html = tpl
    .replace('__ART_JS__', () => artJs)
    .replace('__FJ_JS__', () => jourJs)
    .replace('__CARD_CSS__', () => cardRules.join('\n'))
    .replaceAll('__VERSION__', () => version)
    .replace('__DATA_GZ__', () => gzB64);

const outIdx = process.argv.indexOf('--out');
const publish = process.argv.includes('--publish');
const targets = outIdx > 0 ? [path.resolve(process.argv[outIdx + 1])] : [path.join(root, publish ? 'tools/codex.html' : 'dist/codex.html')];

for (const outPath of targets) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');
    console.log(`Codex généré : ${outPath} (${(html.length / 1024).toFixed(1)} ko, payload brut ${(raw.length / 1024).toFixed(0)} ko)`);
}
