// Une ferme de métier au niveau 100, prête à essayer : tout est construit, les bêtes sont adultes, les ateliers ont déjà servi,
// et ce que la ferme a en propre est mené à son terme (Réglages, l'atelier secret de test ; tools/dev/fermesmax.mjs).
// La partie en cours n'est pas touchée : on monte la ferme dans un état à part, puis on rend sa sauvegarde.
import { state, newState, setState, fillGrid, serializeState } from '../core/state.js';
import { now } from '../core/clock.js';
import { dateKey } from '../core/format.js';
import { hush } from '../core/bus.js';
import { FERMES, HORS } from '../data/fermes.js';
import { ITEMS } from '../data/items.js';
import { MACHINES } from '../data/machines.js';
import { ANIMALS } from '../data/animals.js';
import { BUILDINGS, BLD_MAX } from '../data/buildings.js';
import { CHAPTER_ORDER, VILLAGERS, HEART_POINTS } from '../data/village.js';
import { TIPS } from '../data/texts.js';
import { UPGRADES } from '../data/farm.js';
import { FISH, SKILLS } from '../data/meta.js';
import { MASTERY_EXTRA } from '../data/progress.js';
import { METIER_RANKS } from '../data/metiers.js';
import { MINE_GEAR, WORKERS } from '../data/nature.js';
import { TREE_SEASON } from '../data/orchard.js';
import { VINE_TERROIRS, DOMWINE_CLASSICS } from '../data/domwine.js';
import { CAVE_GEAR } from '../data/cave.js';
import { FROMAGE_CLASSICS } from '../data/fromagerie.js';
import { PAT_CLASSICS } from '../data/patisserie.js';
import { EPICERIE_CLASSICS } from '../data/epicerie.js';
import { PERFUME_CLASSICS } from '../data/perfume.js';
import { MINE_DEEP, MINE_UPS } from '../data/mine.js';
import { CHAMPI_IDS, CHAMPI_SUBSTRATES, CHAMPI_UPGRADES } from '../data/champi.js';
import { DISC } from '../data/haras.js';
import { CONF_CLASSICS } from '../data/confiserie.js';
import { DECORS } from '../data/counter.js';
import { VIGNO_COUCHES, VIGNO_LIVRE, VIGNO_TRAITS } from '../data/vignoferme.js';
import { MARA_CARRES, MARA_ANCIENNES, MARA_PALIERS, MARA_ABONNES, MARA_SUITE, maraGroupe } from '../data/maraicher.js';
import { ELV_RANGS, ELV_ETAPES, ELV_SECOND } from '../data/eleveur.js';
import { AGES, CIDRE, CIDRE_FRUITS, CUVEES, CUVEE_TIERS, FERMENTS, FORMES } from '../data/arboferme.js';
import { BRIGADE, CAHIER, HABITUES, TABLEES } from '../data/cuisiferme.js';
import { BATEAUX, CARTE, EQUIPAGE, LEGENDES, LEG_INDICES } from '../data/pecheferme.js';
import { AF_FINITIONS, AF_FORMES, AF_HORLOGE, AF_MATIERES, AF_RANGS } from '../data/artisanferme.js';
import * as G from './index.js';

const JOUR = 86400000;
const RICHE = 1e12; // de quoi tout bâtir ; la bourse de départ est posée à la fin
const auj = () => Math.floor((now() / 60000 - new Date(now()).getTimezoneOffset()) / 1440); // le jour du téléphone
// autant de fois que le jeu l'accepte, sans jamais tourner en rond
const tant = (fn, max = 60) => {
    for (let k = 0; k < max; k++) {
        state.money = RICHE;
        if (!fn(k)) return;
    }
};
const stock = (ids, n) => ids.forEach(id => ITEMS[id] && !G.produitHors(id) && (state.inventory[id] = Math.max(state.inventory[id] || 0, n)));
const existe = d => d.reqLvl < HORS;

// ---------------- ce que toutes les fermes ont ----------------
function base(id) {
    const s = state,
        t = now();
    s.me = { look: 'h514012302620', farm: 'Ferme niveau 100' };
    s.tutorial = { ...s.tutorial, done: true };
    for (const k of Object.keys(TIPS)) s.tips[k] = true;
    s.day = 90;
    s.stats.earned = s.stats.earnedRun = 25e7;
    s.renown = 120;
    s.barn.lvl = 60;
    for (const n of CHAPTER_ORDER) {
        s.story.seen[n] = true;
        for (const p of G.chapterProjects(n)) s.projects[p.id] = { given: {}, done: true };
    }
    G.normalizeState();
    for (const v of Object.keys(VILLAGERS)) Object.assign(s.villagers[v], { hearts: 5, pts: HEART_POINTS[4] });
    for (const u of Object.values(UPGRADES)) s.upgrades[u.id] = u.maxLvl;
    Object.assign(s.metier, { id: FERMES[id].metier, r: { [FERMES[id].metier]: { rank: METIER_RANKS, base: {}, kept: {} } } });
    const branches = Object.keys(SKILLS);
    for (let k = 0; k < 40; k++) for (const b of branches) SKILLS[b].list.forEach((_, i) => G.learnSkill(b, i));
    for (const i of Object.values(ITEMS)) if (G.inBarn(i.id) && !G.produitHors(i.id)) s.inventory[i.id] = 60;
    stock(
        [
            'wood',
            'plank',
            'beam',
            'nail',
            'stone',
            'cutStone',
            'paint',
            'tools',
            'hardwood',
            'resin',
            'charcoal',
            'solidOak',
            'hempRope',
            'linen',
            'cloth',
            'ironIngot',
            'copperIngot',
            'silverIngot',
            'goldIngot',
        ],
        5000,
    );
    s.inventory.feed = s.inventory.fertilizer = s.inventory.ration = 5000;
    // les murs, les champs, les outils
    tant(() => G.upgradeHouse());
    tant(() => G.upgradeHand());
    s.money = RICHE;
    G.buildGreenhouse();
    s.grid.forEach(p => (p.isUnlocked = true));
    s.unlockedPlots = s.grid.length;
    s.greenhouse.plots.forEach(p => (p.isUnlocked = true));
    tant(() => G.buySlot());
    tant(() => G.buyPasture());
    nature();
    s.dog.owned = true;
    s.dog.nextFind = t + 3600e3;
    for (const m of Object.values(MACHINES)) if (existe(m) && !s.machines.some(x => x.type === m.id)) s.machines.push(G.newMachine(m.id));
    batiments();
    champ();
    betes(id);
    verger();
}
// les outils, le bûcheron, le mineur et la charbonnière
function nature() {
    const refaire = () => {
        stock(['tools', 'coal', 'wood', 'plank', 'beam', 'stone', 'cutStone', 'ironIngot', 'copperIngot', 'silverIngot', 'goldIngot'], 5000);
        state.money = RICHE;
    };
    refaire();
    for (const k of Object.keys(MINE_GEAR)) G.buyGear(k);
    for (const k of ['forest', 'mine']) tant(() => (refaire(), G.upgradeTool(k)));
    G.buildKiln();
    for (const k of Object.keys(WORKERS)) {
        G.hireWorker(k);
        tant(() => (refaire(), G.upgradeWorker(k)));
    }
}
function batiments() {
    G.ensureBld();
    for (const m of state.machines) state.bld.m[m.type] = BLD_MAX;
    for (const b of Object.keys(BUILDINGS)) if (G.bldOpen(b)) state.bld.b[b] = BLD_MAX;
}
// des rangées de cultures de saison, la moitié à récolter ; le reste pousse
function champ() {
    const sais = G.season().id,
        l = Object.values(ITEMS).filter(i => i.type === 'crop' && existe(i) && !i.exotic);
    const bonnes = l.filter(i => (i.seasons || []).includes(sais)),
        choix = bonnes.length > 7 ? bonnes : l;
    const semer = (p, d, pret) =>
        Object.assign(p, { terrain: 'plowed', itemId: d.id, growProgress: pret ? d.time : d.time * 0.4, isWatered: true, isReady: pret });
    state.grid.forEach((p, i) => i < 42 && semer(p, choix[Math.floor(i / 6) % choix.length], i < 24));
    state.greenhouse.plots.forEach((p, i) => semer(p, l[(i * 5) % l.length], i % 2 === 0));
}
const adulte = (type, plus = {}) => {
    const a = Object.assign(G.newAnimal(type), { adult: true, age: 1e9, love: 4, food: 5, produced: 40 }, plus);
    if (G.placeAnimal(a) < 0) return null;
    state.animals.push(a);
    return a;
};
function betes(id) {
    const l = Object.values(ANIMALS).filter(a => existe(a) && a.id !== 'horse');
    const n = id === 'eleveur' ? 3 : 2;
    G.ensureGenetics();
    for (let k = 0; k < n; k++) for (const a of l) adulte(a.id, { stack: k ? 0 : 1 });
}
function verger() {
    const sais = G.season().id,
        l = Object.values(ITEMS).filter(i => i.type === 'tree' && existe(i) && !i.island);
    l.sort((a, b) => (TREE_SEASON[b.id] === sais) - (TREE_SEASON[a.id] === sais)); // ceux qui donnent en ce moment d'abord
    state.orchard.slots.forEach((x, k) => {
        const d = l[k % l.length];
        x.open = true;
        x.tree = { id: d.id, age: d.time, drops: 22, ground: k % 3 ? 2 : 0, prog: 0, gq: 0, mat: 25 };
    });
}
// ce que la ferme produit est au livre et maîtrisé au diamant ; le cadeau du jour est déjà pris
function livre() {
    const a = id => state.inventory[id] > 0;
    for (const id of Object.keys(ITEMS)) if (a(id)) state.mastery[id] = Math.max(...MASTERY_EXTRA[G.masteryKind(id)]);
    for (const p of G.bookPages()) {
        if (p.dyn) continue;
        for (const e of p.entries())
            if (e.id && a(e.id) && !state.collection[e.key]) state.collection[e.key] = { n: 1, best: FISH[e.id] ? FISH[e.id].w[1] : 0, day: 80 };
    }
    G.syncBook();
    state.daily = { last: dateKey(new Date(now())), streak: 1, run: 1 };
}

// des produits de toutes les qualités en grange
function qualites() {
    for (const [id, n] of Object.entries(state.inventory)) {
        const type = (ITEMS[id] || {}).type;
        if (n >= 20 && ['crop', 'tree', 'product', 'fish', 'artisan'].includes(type)) state.quality[id] = { s: n >> 2, g: n >> 3, p: n >> 4, d: n >> 4 };
    }
}

// ---------------- les ateliers de création : quelques classiques en réserve, et d'autres en route ----------------
// lancer(k) met en route le modèle k, rendre() le termine : les premiers sont finis, les derniers restent en place
function atelier(n, lancer, places, fin, rendre) {
    for (let k = 0; k < n; k++) {
        state.money = RICHE;
        if (!lancer(k)) continue;
        const i = places().findIndex(Boolean);
        if (i < 0) continue;
        fin(places()[i]);
        rendre(i);
    }
    lancer(0);
}
const finir = x => {
    x.until = now() - 1;
    x.cared = true;
};
const fromages = () => {
    const l = FROMAGE_CLASSICS.slice(0, 5);
    G.ensureFromagerie();
    atelier(
        l.length,
        k => G.fromageStart(l[k], l[k].name, false, true),
        () => state.fromagerie.shelves,
        finir,
        i => G.fromageCollect(i, true),
    );
};
const gateaux = () => {
    const l = PAT_CLASSICS.slice(0, 5);
    G.ensurePatisserie();
    atelier(
        l.length,
        k => G.loadPatClassic(l[k].id) !== false && G.startPatSlot(),
        () => state.patisserie.slots,
        x => ((x.endAt = now() - 1), (x.cared = true)),
        i => G.collectPatSlot(i),
    );
};
const bocaux = () => {
    const l = EPICERIE_CLASSICS.slice(0, 8);
    G.ensureEpicerie();
    const plan = c => ({ ...G.epicerieDraft(c.kind), kind: c.kind, name: c.name, ings: [...c.need] });
    atelier(
        l.length,
        k => G.startEpicerie(l[k].kind, plan(l[k]), true),
        () => state.epicerie.jars,
        finir,
        i => G.collectEpicerieJar(i, true),
    );
};
const bonbons = () => {
    G.ensureConf();
    const formes = G.ensureConf().drafts,
        l = Object.keys(formes).flatMap(g => CONF_CLASSICS.filter(c => c.kind === g).slice(0, 2));
    const plan = c => ({ ...formes[c.kind], base: c.bases[0], ings: [c.any.find(id => !G.produitHors(id) && state.inventory[id] > 0)], name: c.name });
    atelier(
        l.length,
        k => l[k] && G.startConfKettle(l[k].kind, plan(l[k]), true),
        () => state.confiserie.kettles,
        finir,
        i => G.collectConfKettle(i, true),
    );
};
const parfums = () => {
    const P = G.ensurePerfume(),
        l = PERFUME_CLASSICS.filter(c => [c.head, c.heart, c.base].every(x => x && x.length));
    for (const c of l.slice(0, 6)) {
        if (!G.startPerfume(null, { ...P.draft, head: c.head[0], heart: c.heart[0], base: c.base[0] })) continue;
        const i = P.vats.findIndex(Boolean),
            pid = P.vats[i].pid;
        P.vats[i] = null;
        P.creations[pid].made = 12;
        P.stock[pid] = 12;
    }
};
const bieres = () => {
    const B = G.ensureBrew(),
        l = [['maltBlond', 'coriander'], ['maltAmber', 'honey'], ['maltBrown', 'cherry'], ['maltBlack', 'hazelnut']]; // prettier-ignore
    atelier(
        l.length,
        k => G.startBrew(null, { malt: l[k][0], hop: 1, ings: [[l[k][1], 1]] }, true),
        () => B.vats,
        x => (x.until = now() - 1),
        i => G.collectVat(i),
    );
};
const varietes = ids => {
    G.ensureGenetics();
    const E = state.genetics;
    ids.filter(id => !G.produitHors(id)).forEach((id, k) => {
        const g = G.wildPlant(id),
            v = 'max' + k;
        for (const c of ['sweet', 'yield', 'hardy']) if (g.t[c]) g.t[c] = [[5, 1], [5, 1]]; // prettier-ignore
        g.l.color = [[(k % 5) + 1, 1], [(k % 5) + 1, 1]]; // prettier-ignore
        const name = `${ITEMS[id].name} de la ferme`;
        E.vars[v] = { id: v, kind: 'plant', base: id, auto: name, name, g, gen: 4, fixed: true, analyzed: true, mut: false, born: now() - JOUR };
        E.seeds[v] = 20;
        E.stock[v] = 30;
        state.inventory[id] = Math.max(state.inventory[id], 90);
    });
};
const champignons = () => {
    stock(['wood', 'plank', 'stone', 'nail', 'beam'], 5000);
    state.money = RICHE;
    G.champiBuild();
    tant(() => G.champiExpand());
    for (const u of Object.keys(CHAMPI_UPGRADES)) tant(() => G.champiBuyUpgrade(u), 1);
    // les meules : une moitié à cueillir, l'autre en route
    const subs = Object.keys(CHAMPI_SUBSTRATES);
    for (const x of subs) stock(Object.keys(CHAMPI_SUBSTRATES[x].cost), 500);
    G.ensureChampi().beds.forEach((_, k) => {
        G.champiPlant(k, CHAMPI_IDS[k % CHAMPI_IDS.length], subs[k % subs.length]);
        const b = G.ensureChampi().beds[k];
        if (b && k % 2 === 0) b.readyAt = now() - 1;
    });
};
const ruches = n => {
    state.grid.slice(-n).forEach(p => Object.assign(p, { deco: 'hive', honey: 3, itemId: null, isReady: false, growProgress: 0 }));
    const l = G.reineOffer('farm');
    if (l && l.length) G.crownReine('farm', l[0].id);
};

// ---------------- ce que chaque ferme a en propre ----------------
const PROPRE = {
    vigneron() {
        const D = G.ensureDomWine(),
            V = G.vigno(),
            t = now();
        for (const T of VINE_TERROIRS) {
            D.plots[T.id] = { unlocked: true, plantedAt: t - T.growSec * 1050, harvests: 34 };
            D.grapes[T.id] = 400;
            D.lots[T.id] = { precoce: 100, tardive: 100 };
        }
        // douze millésimes baptisés, et un vin de chacun des derniers
        const traits = Object.keys(VIGNO_TRAITS);
        const l = DOMWINE_CLASSICS.slice(0, 10);
        for (let k = 0; k < 12; k++) {
            V.mils.push({ n: ++V.num, j: Array(5).fill(traits[k % 3]) });
            V.genres[traits[k % 3] + 5] = (V.genres[traits[k % 3] + 5] || 0) + 1;
            const c = l[k - 2];
            if (!c || G.loadDomWineClassic(c.id) === false || !G.startDomWineVat(0)) continue;
            Object.assign(D.vats[0], { endAt: t - 1, cared: true });
            G.collectDomWineVat(0);
        }
        V.jours = [traits[0], traits[0], traits[1], traits[2]]; // il ne manque que le temps d'aujourd'hui
        V.last = auj() - 1;
        const vins = G.myDomWines();
        for (const c of vins) D.stock[c.id] = 24;
        if (vins[0]) G.addToOenotheque(vins[0].id);
        V.foudre = {
            l: VIGNO_COUCHES.map((_, k) => ({
                n: k + 1,
                name: (vins[k % vins.length] || {}).name,
                mil: 'Grand millésime solaire',
                fam: (vins[k % vins.length] || {}).family,
            })),
            tire: auj() - 7,
        };
        Object.assign(V.vis, { livre: VIGNO_LIVRE.at(-1).n, tiers: VIGNO_LIVRE.length - 1, total: 60 });
        V.rang.place = 1;
        V.aoc = { name: 'Coteaux de la ferme', r: { family: 'red' }, at: auj() - 7 };
        tant(() => G.buyShelf());
        for (const k of Object.keys(CAVE_GEAR)) tant(() => G.buyCaveGear(k), 1);
        ['redWine', 'whiteWine', 'champagne', 'cognac', 'cheese'].forEach((id, k) => G.putInCave(k, id, 6));
        bieres();
    },
    maraicher() {
        const M = G.mara();
        for (const c of MARA_CARRES) {
            M.jardin.faits[c.id] = 1;
            for (const id of c.ids) M.jardin.la[id] = 1;
        }
        varietes(['carrot', 'tomato', 'strawberry', 'corn', 'pumpkin', 'potato']);
        M.jardin.vars = Object.values(state.genetics.vars)
            .slice(0, 5)
            .map(v => ({ id: v.id, base: v.base, name: v.name, g: JSON.parse(JSON.stringify(v.g)) }));
        M.jardin.gift = auj() - 7;
        for (const v of MARA_ANCIENNES) M.graines.la[v.id] = 1;
        M.graines.tiers = MARA_PALIERS.length - 1;
        Object.assign(M.panier, { grand: true, char: true, abos: MARA_ABONNES.slice(0, 10).map(([v], k) => ({ v, joie: 2 + (k % 4) })), livres: 180 });
        const cult = G.maraCultures();
        M.plan = { on: true, ids: MARA_SUITE.map(g => cult.find(id => maraGroupe(id) === g)) };
        state.settings.autoReplant = true;
        state.grid.forEach((p, i) => {
            p.te = [4, 4, 3, 4, 2, 3][i % 6];
            p.fa = maraGroupe(p.itemId) || 'leg';
        });
        G.maraEnsurePanier();
        champignons();
        bocaux();
    },
    eleveur() {
        const E = G.elvEtat(),
            t = auj();
        E.chien = { rang: ELV_RANGS.length - 1, pts: 0, jour: 0, faits: 0 };
        E.second = { name: ELV_SECOND.name };
        // la race : douze générations au livre, et huit bêtes de la dernière
        const type = 'sheep',
            pur = v => [[v, 1], [v, 1]]; // prettier-ignore
        const race = (gen, k) => {
            const g = G.wildAnimal(type, false);
            for (const c of G.CORE_ANIMAL) g.t[c] = pur(5);
            g.l.color = pur(3);
            return { g, gen, lg: gen, love: 5, ca: 'vive', prize: k < 2 ? 1 : 0 };
        };
        state.animals = state.animals.filter(a => a.type !== type);
        const l = Array.from({ length: 8 }, (_, k) => adulte(type, race(12, k))).filter(Boolean);
        E.race = {
            type, name: 'Mouton de la ferme', vise: G.CORE_ANIMAL[0], etape: ELV_ETAPES.length - 1, robe: 3, ne: t - 90, gift: t - 7,
            pages: Array.from({ length: 12 }, (_, k) => ({ gen: k + 1, name: G.pickName(type), note: 40 + k * 5, g: { l: l[0].g.l, t: {}, halo: false } })),
        }; // prettier-ignore
        E.medailles = [3, 1, 1];
        for (const a of state.animals) if (G.elvPeutMener(a) && !E.meneuses[a.p || 0]) E.meneuses[a.p || 0] = a.uid;
        const C = G.ensureComice();
        Object.assign(C, { cocardes: 60, elixirs: 3 });
        tant(() => G.upgradeStable());
        for (let k = 0; k < 6; k++) {
            const h = adulte('horse', { love: 5 });
            if (h && G.lodge(h.uid)) for (const d of Object.keys(DISC)) G.rec(h).pts[d] = G.aptCap(h, d);
        }
        fromages();
    },
    arbo() {
        const A = G.arbo(),
            t = now();
        A.arbre = { age: AGES.length - 1, pts: 0, last: 0, given: {}, gift: auj() - 7 };
        const formes = Object.keys(FORMES);
        state.orchard.slots.forEach((x, k) => G.formeCan(x.tree) && (x.tree.fo = formes[k % formes.length]));
        const C = A.cidre;
        const lot = c => {
            const crates = Object.entries(c.mix).flatMap(([id, n]) => Array(n).fill(id));
            const score = Math.min(1, 0.72 * G.gouter(crates, c.ferm).bal + 0.2 + 0.05);
            const value = Math.round((crates.reduce((a, id) => a + ITEMS[id].sell * CIDRE.crate, 0) / CIDRE.bottles) * 1.6 * (0.7 + 0.9 * score) * CIDRE.known);
            return { crates, ferm: c.ferm, cuvee: c.id, score, value };
        };
        for (const c of CUVEES) {
            const x = lot(c);
            C.found[c.id] = 1;
            C.stock[`${[...x.crates].sort().join('.')}|${x.ferm}`] = { ...x, n: 18, sold: 0, at: 0 };
        }
        C.tiers = CUVEE_TIERS.length - 1;
        C.big = true;
        C.barrels = CIDRE.barrels.map((_, k) => ({ ...lot(CUVEES[k]), n: CIDRE.bigBottles, end: k < 2 ? t - 1 : t + FERMENTS[CUVEES[k].ferm].time * 1000 }));
        C.garde = [{ ...lot(CUVEES[1]), n: 18, at: t - 7 * JOUR }, { ...lot(CUVEES[4]), n: 18, at: t - 2 * JOUR }]; // prettier-ignore
        C.medals = [4, 2, 1];
        A.plants.done = 9;
        state.orchard.cuttings = ['apple', 'pear', 'cherry', 'plum'].map(id => ({ id, mat: 25 }));
        stock(Object.keys(CIDRE_FRUITS), 200);
        varietes(['apple', 'pear', 'cherry', 'peach']);
        ruches(6);
        bonbons();
    },
    cuisinier() {
        const Z = G.cuisi(),
            r = Z.resto;
        const plats = G.cuPlatsConnus();
        stock(plats, 60);
        qualites();
        Z.eloges = TABLEES.at(-1).eloges + 70;
        Z.banquet = { n: TABLEES.length, given: {}, gift: auj() - 7 };
        for (const id of plats.slice(-CAHIER.at(-1).n)) Z.ardoise.pages[id] = 1;
        Z.ardoise.tiers = CAHIER.length - 1;
        for (const id of Object.keys(BRIGADE)) tant(() => G.cuEmbaucher(id));
        stock(['plank', 'stone', 'cloth'], 500);
        state.money = RICHE;
        G.cuTerrasse();
        HABITUES.forEach((h, k) => (r.hab[h.id] = { n: 6 + k * 4, day: 0 }));
        G.cuMeilleureCarte();
        G.cuOuvrir();
        const maison = plats.find(id => !r.plats.some(p => p.id === id));
        if (maison) {
            r.servis[maison] = 40;
            G.cuMaison(maison);
        }
        r.next = now() - 5 * 3600e3; // une après-midi de clients déjà passée
        G.cuTick();
        const C = G.ensureCounter();
        tant(() => G.upgradeSalon());
        for (const d of Object.keys(DECORS)) tant(() => G.buyDecor(d), 1);
        C.next = 0;
        G.ensureTable();
        gateaux();
    },
    pecheur() {
        const P = G.pch();
        P.bateau = { age: BATEAUX.length - 1, given: {} };
        for (const id of Object.keys(EQUIPAGE)) P.equipe[id] = 1;
        // onze légendes au mur ; la Grande Dame attend au bout du monde
        for (const l of LEGENDES) P.leg[l.id] = l.id === 'baleine' ? { ind: LEG_INDICES, kg: 0 } : { ind: LEG_INDICES, kg: l.kg, day: 60 };
        P.mer = 'bout';
        P.carte = CARTE.parts;
        P.sorties = 80;
        G.ensurePond();
        tant(() => G.buyRod());
        tant(() => G.buyTrap());
        stock(['stone', 'plank', 'wood'], 5000);
        tant(() => G.vivierBuySlot());
        state.money = RICHE;
        G.vivierBuyAerator();
        const bacs = G.ensurePond().vivier.slots;
        const elevables = Object.keys(FISH).filter(f => G.vivierSpeciesOk(f) && !G.produitHors(f) && state.inventory[f] > 0);
        elevables.slice(0, bacs.length).forEach((f, k) => {
            G.vivierStock(k, f);
            if (bacs[k] && k % 2 === 0) bacs[k].start = now() - JOUR;
        });
        tant(() => G.buyIslandPlot());
        const iles = G.islandCrops().filter(d => G.islandCropOk(d));
        G.islandPlots().forEach((x, k) => {
            state.money = RICHE;
            if (G.plantIsland(k, iles[k % iles.length].id, null, true) && k % 2 === 0) x.ready = true;
        });
        tant(() => G.buySlot(null, 'island'));
        G.slotsOf('island').forEach((x, k) => {
            const l = G.treeList('island'),
                d = l[k % l.length];
            if (x.open) x.tree = { id: d.id, age: d.time, drops: 22, ground: 2, prog: 0, gq: 0, mat: 25 };
        });
    },
    artisan() {
        const A = G.afEtat(),
            t = now();
        for (const k of Object.keys(A.mains)) A.mains[k] = AF_RANGS.at(-1).pts;
        A.rep = { last: 0, n: 34 };
        A.big = true;
        // chaque forme dans une matière, à trois étoiles
        const fins = Object.keys(AF_FINITIONS);
        Object.keys(AF_FORMES).forEach((f, k) => {
            const main = AF_FORMES[f].main,
                mats = Object.keys(AF_MATIERES).filter(m => AF_MATIERES[m].main === main),
                ok = fins.filter(x => !(AF_FINITIONS[x].pas || []).includes(main));
            for (let j = 0; j < 2; j++) {
                const m = `${f}.${mats[(k + j) % mats.length]}.${ok[(k + j) % ok.length]}`;
                A.stock[`${m}.3`] = 2;
                A.faits[m] = 4;
            }
        });
        const [a, b, c] = Object.keys(A.stock);
        A.bancs = [{ key: a, s: 'patience', n: 2, end: t - 1 }, { key: b, s: 'soin', n: 2, end: t + 3600e3 }, null]; // prettier-ignore
        A.eleve = { lots: 6, job: { key: c, end: t - 1 } };
        A.salon = { medals: [3, 2, 1] };
        A.hor = { age: AF_HORLOGE.length - 1, given: {}, pieces: {}, gift: auj() - 7 };
        state.money = RICHE;
        G.foundMaison();
        if (state.maison) Object.assign(state.maison, { name: 'La marque de la ferme', rep: 400 });
        const pieces = Object.keys(A.stock).filter((_, k) => k % 7 === 0);
        pieces.slice(0, 4).forEach(k => G.afExposer(k));
        const D = G.ensureMineDeep();
        D.maxFloor = MINE_DEEP.maxFloor;
        stock(
            [
                'wood',
                'plank',
                'stone',
                'nail',
                'coal',
                'ironIngot',
                'copperIngot',
                'silverIngot',
                'goldIngot',
                'ruby',
                'sapphire',
                'emerald',
                'amethyst',
                'quartz',
            ],
            3000,
        );
        for (const u of MINE_UPS) tant(() => G.mineBuyUpgrade(u.id));
        parfums();
    },
};

// la sauvegarde d'une ferme de métier au niveau 100
export function buildFermeMax(id) {
    if (!FERMES[id]) return null;
    const avant = state;
    try {
        return hush(() => {
            const s = newState();
            Object.assign(s, { ferme: id, fermeChoisie: true, essai: true, level: 100, xp: 0, money: RICHE, moved131: true });
            if (avant && avant.settings) s.settings = { ...s.settings, ...JSON.parse(JSON.stringify(avant.settings)) };
            setState(s);
            G.poserFerme();
            fillGrid();
            base(id);
            PROPRE[id]();
            batiments();
            // la grange : de quoi travailler, et de la place
            for (const i of Object.values(ITEMS)) {
                if (!(state.inventory[i.id] > 0)) continue;
                if (G.produitHors(i.id)) state.inventory[i.id] = 0;
                else state.inventory[i.id] = Math.min(state.inventory[i.id], ['material', 'ore', 'ingot', 'gem', 'rare'].includes(i.type) ? 400 : 100);
            }
            state.inventory.feed = state.inventory.fertilizer = state.inventory.ration = 400;
            qualites();
            livre();
            while (G.barnSpace() < 3000 && state.barn.lvl < 5000) state.barn.lvl++;
            Object.assign(state, { level: 100, xp: 0, money: 5e7, lastSaved: now(), lvGoals: null, quests: [] });
            state.stats.maxLevel = 100;
            G.normalizeState();
            G.ensureQuests();
            return serializeState(state);
        });
    } finally {
        setState(avant);
        G.poserFerme();
    }
}
