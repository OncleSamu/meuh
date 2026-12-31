// 1.61 : les objectifs de niveau. À chaque niveau, trois petites tâches (1.267 : deux auparavant après le niveau 10) tirées de ce qu'il vient d'ouvrir
// (une machine à acheter, une culture à récolter, une bête à acheter, un arbre à planter, une recette à préparer).
// L'expérience continue de s'accumuler, mais le niveau suivant attend que les objectifs soient faits.
// Jamais d'objectif qui dépend du hasard ou d'un chantier pas encore fini ; sans nouveauté accessible : deux commandes du village.
import { state, lvOk } from '../core/state.js';
import { cheminLa, lieuLa } from '../core/ferme.js';
import { view } from '../core/view.js';
import { ITEMS } from '../data/items.js';
import { ANIMALS } from '../data/animals.js';
import { MACHINES, RECIPES } from '../data/machines.js';
import { MAX_LEVEL } from '../data/progress.js';
import { MEAD } from '../data/abbey.js';
import { APIARY } from '../data/apiary.js';
import { FISH } from '../data/meta.js';
import { NATURE } from '../data/nature.js';
import { SEASONS, DAYS_PER_SEASON } from '../data/world.js';
import { STEPS, LEVEL_TASKS } from '../data/niveaux.js';
const LAND_PROJECT = { island: 'ferry', oasis: 'oasisWell', nord: 'northStove', asie: 'asiaSluice' };

// lu directement dans l'état (pas d'import des autres systèmes : goals.js est chargé par player.js)
const projectDone = id => !!(state.projects[id] && state.projects[id].done);
const masteryCount = id => (state.mastery && state.mastery[id]) || 0;
const treesOf = id =>
    [
        state.orchard && state.orchard.slots,
        state.island && state.island.orchard,
        state.oasis && state.oasis.grove,
        state.nord && state.nord.grove,
        state.asie && state.asie.grove,
    ]
        .filter(Boolean)
        .flat()
        .filter(sl => sl && sl.tree && sl.tree.id === id).length;

export const GOALS_FROM = 2; // le niveau 1 est celui du tutoriel

// ce qui se fait vraiment à ce niveau : pas d'objet exotique, pas de contrée pas encore ouverte
const reachable = d => !!d && lvOk(d) && (!d.needProject || projectDone(d.needProject)) && !d.exotic;
const owns = type => state.machines.some(m => m.type === type);
// 1.105 : pas de recette qui demande une pierre précieuse (fossile, pépite, améthyste… : elles se trouvent par chance à la mine)
// 1.105 : on descend dans les ingrédients des ingrédients, et on écarte aussi ce qui ne pousse qu'en serre quand il n'y a pas de serre
// (avant : « préparer une glace à la vanille » pouvait attendre une serre que rien n'annonçait)
const hasGreenhouse = () => !!(state.greenhouse && state.greenhouse.plots && state.greenhouse.plots.length);
const fishSeasons = k => (FISH[k] && FISH[k].when && FISH[k].when.seasons) || null;
const seasonNow = () => (state.challenge === 'winter' ? 'hiver' : SEASONS[Math.floor((state.day - 1) / DAYS_PER_SEASON) % 4].id);
// une recette qui attend un poisson hors saison, sans de quoi la faire en stock
const outOfSeason = (id, n = 1, depth = 0) =>
    !!RECIPES[id] &&
    depth < 4 &&
    Object.entries(RECIPES[id].ing).some(([k, q]) => {
        const miss = q * n - (state.inventory[k] || 0);
        if (miss <= 0) return false;
        const s = fishSeasons(k);
        return s ? !s.includes(seasonNow()) : outOfSeason(k, miss, depth + 1);
    });
const cooking = id => state.machines.some(m => m.queue.includes(id) || (m.out && m.out[id] > 0));
function canGet(k, depth = 0) {
    const d = ITEMS[k];
    if (!d || d.type === 'gem') return false;
    // un poisson : seulement s'il se pêche couramment depuis la berge ou les roseaux (pas un esturgeon « très rare, au ponton, avec un vif »)
    // 1.219 : ni un poisson qui ne mord qu'à certaines saisons (la truite des niveaux 13 et 14 pouvait faire attendre une heure)
    if (d.type === 'fish')
        return !fishSeasons(k) && state.level >= NATURE.pond.lvl && !!FISH[k] && FISH[k].odds >= 10 && (FISH[k].spots || []).some(sp => sp === 'bank' || sp === 'reeds');
    const r = RECIPES[k];
    if (r) return lvOk(r, r.lvl) && (depth >= 3 || Object.keys(r.ing).every(x => canGet(x, depth + 1)));
    // 1.267 : le produit d'une bête : elle est à la ferme, ou elle s'achète sans attendre une contrée
    const from = Object.values(ANIMALS).filter(a => a.prodId === k || a.extra === k);
    if (from.length) return from.some(a => state.animals.some(x => x.type === a.id) || (lvOk(a) && !a.needProject && !landOf(a) && !a.isle));
    // ce qui vient d'ailleurs (champignonnière, filet de mer, ruches, alpage, mine) : seulement si l'on en a déjà eu en main
    if (['product', 'ore', 'ingot'].includes(d.type) && !known(k)) return false;
    return reachable(d) && (!d.ghOnly || hasGreenhouse());
}
const ingOk = r => Object.keys(r.ing).every(k => canGet(k));

// ---------------- 1.214 : le niveau 100 ----------------
// Au sommet, trois objectifs par étoile de renommée : une recette, une récolte, une activité de la vallée.
// Ils ne bloquent rien et ne se perdent pas : faits et récupérés, les suivants arrivent avec la prochaine étoile.
export const STAR_GOALS_XP = 25000; // un dixième d'étoile
export const STAR_WORKS = {
    trucks: { n: 2, icon: ['ui', 'trainIcon'], go: 'village/orders#ship', text: 'Remplir 2 trains' },
    balloons: { n: 2, icon: ['ui', 'balloon'], go: 'village/orders#ship', text: 'Remplir 2 montgolfières' },
    fish: { n: 10, icon: ['ui', 'rod'], go: 'farm/pond', text: n => `Pêcher ${n} poissons` },
    mined: { n: 20, icon: ['ui', 'pickaxe'], go: 'farm/nature#deep', text: n => `Creuser ${n} cases à la mine` },
};
// 1.263 : les petites tâches qui complètent les trois objectifs du début de partie
export const EARLY_WORKS = {
    chopped: { icon: ['item', 'wood'], go: 'farm/nature', text: n => `Abattre ${n} arbres dans la forêt` },
    pets: { icon: ['ui', 'heart'], go: 'animals/pasture', text: n => (n > 1 ? `Câliner ${n} bêtes (gardez le doigt dessus)` : 'Câliner une bête (gardez le doigt dessus)') },
    collected: { icon: ['item', 'egg'], go: 'animals/pasture', text: n => `Ramasser ${n} produits de vos bêtes` },
    crafted: { icon: ['machine', 'bakery'], go: 'machines/workshop', text: n => `Préparer ${n} produits à l’atelier` },
    harvested: { icon: ['ui', 'basket'], go: 'farm/field', text: n => `Récolter ${n} produits au champ ou au verger` },
};
export const WORKS = { ...STAR_WORKS, ...EARLY_WORKS };
export const EARLY_TO = 10; // jusque-là, les objectifs du début de partie ; ensuite, les nouveautés du niveau et une activité
const EARLY_FILL = {
    3: [{ kind: 'work', id: 'chopped', n: 3 }],
    5: [{ kind: 'work', id: 'pets', n: 1 }, { kind: 'orders', n: 5 }],
    7: [{ kind: 'orders', n: 5 }, { kind: 'work', id: 'pets', n: 2 }],
};
const RECIPE_FROM = 40; // des recettes de la deuxième moitié du jeu
const PICKS = 12; // tirage parmi les moins maîtrisées, pour faire découvrir

const known = k => (state.inventory[k] || 0) > 0 || ((state.made && state.made[k]) || 0) > 0 || masteryCount(k) > 0;
const pick = list => list[Math.floor(Math.random() * list.length)];
const leastDone = ids => pick([...ids].sort((a, b) => masteryCount(a) - masteryCount(b)).slice(0, PICKS));

function starGoals(prev = []) {
    const fresh = id => !prev.some(g => g.id === id);
    const out = [];
    // une recette dans une machine qu'on a, avec des ingrédients qu'on a déjà eus en main
    const rec = Object.values(RECIPES).filter(
        x =>
            x.lvl >= RECIPE_FROM &&
            owns(x.machine) &&
            !x.teacher &&
            !x.fete &&
            !x.holiday &&
            x.machine !== 'counter' &&
            x.machine !== 'emballerie' &&
            fresh(x.id) &&
            ingOk(x) &&
            Object.keys(x.ing).every(known),
    );
    if (rec.length) out.push({ kind: 'make', id: leastDone(rec.map(x => x.id)), n: 3 });
    // une culture du champ, ou d'une contrée où on l'a déjà cueillie
    const crops = Object.values(ITEMS).filter(
        d => d.type === 'crop' && d.reqLvl >= 20 && fresh(d.id) && canGet(d.id) && (known(d.id) || !(d.island || d.oasis || d.nord || d.asie)),
    );
    if (crops.length) out.push({ kind: 'make', id: leastDone(crops.map(d => d.id)), n: 20 });
    // une activité déjà pratiquée, ou les commandes du village
    const works = Object.keys(STAR_WORKS).filter(k => (k !== 'balloons' || lieuLa('montgolfiere')) && cheminLa(STAR_WORKS[k].go) && state.stats[k] > 0 && fresh(k));
    const w = pick([...works, null]);
    out.push(w ? { kind: 'work', id: w, n: STAR_WORKS[w].n } : { kind: 'orders', n: 8 });
    return out;
}

// le point de départ de chaque compteur
function setBases(list) {
    for (const g of list) {
        if (g.kind === 'make') g.mbase = (state.made && state.made[g.id]) || 0;
        g.base =
            g.kind === 'make'
                ? masteryCount(g.id)
                : g.kind === 'orders'
                  ? state.stats.orders || 0
                  : g.kind === 'work'
                    ? state.stats[g.id] || 0
                    : g.kind === 'mead'
                      ? state.stats.meads || 0
                      : 0;
    }
    return list;
}

// 1.267 : combien de temps demande un produit quand on part de rien (secondes de pousse et d'atelier).
// Entre plusieurs recettes d'un même niveau, l'objectif prend la plus courte, jamais un poisson précis : il mord quand il veut
// (les goujons et les ablettes des niveaux 13 et 14 faisaient attendre une heure).
const FISH_WAIT = 1e6;
function prepTime(id, depth = 0) {
    const d = ITEMS[id];
    if (!d) return 0;
    if (d.type === 'fish') return FISH_WAIT;
    const r = RECIPES[id];
    if (!r) return d.time || 0;
    return (r.time || 0) + (depth < 4 ? Object.keys(r.ing).reduce((a, k) => a + prepTime(k, depth + 1), 0) : 0);
}
const goalRecipe = x => !x.teacher && !x.fete && !x.holiday && x.machine !== 'counter' && x.machine !== 'emballerie' && ingOk(x);
const quickest = list =>
    list
        .map(r => [prepTime(r.id), r])
        .filter(x => x[0] < FISH_WAIT)
        .sort((a, b) => a[0] - b[0])
        .map(x => x[1]);
const landOf = d => ['island', 'oasis', 'nord', 'asie'].find(k => d[k]);
// une bête à câliner : il en faut assez dont le cœur n'est pas déjà plein ; des bêtes et une machine pour les autres tâches
const taskOk = g =>
    !cheminLa((WORKS[g.id] || {}).go)
        ? false
        : g.id === 'pets'
        ? state.animals.filter(a => a.love < 4).length >= g.n
        : g.id === 'collected'
          ? state.animals.length >= 3
          : g.id === 'crafted'
            ? state.machines.length >= 3
            : true;

export function makeGoals(L, prev) {
    if (L >= MAX_LEVEL) return setBases(starGoals(prev));
    if (L < GOALS_FROM) return [];
    const out = [];
    const early = L <= EARLY_TO;
    const push = g => out.length < 3 && !out.some(x => x.kind === g.kind && x.id === g.id) && out.push(g);
    // 1.267 : après le niveau 10, la dernière place est gardée pour une activité de la ferme
    const pushNew = g => (early || out.length < 2) && push(g);
    // 1.267 : une grande étape s'ouvre, on va la voir
    if (!early) for (const [id, st] of Object.entries(STEPS)) if (st.lvl === L && !stepDone({ id })) pushNew({ kind: 'see', id });
    // 1.68 : l'hydromel s'ouvre à la brasserie
    if (L === MEAD.lvl && projectDone('brewhall')) pushNew({ kind: 'mead', n: 1 });
    // 1.69 : le rucher d'une contrée déjà ouverte
    for (const [land, a] of Object.entries(APIARY)) if (L === a.lvl && projectDone(LAND_PROJECT[land])) pushNew({ kind: 'hive', id: land });
    // une machine du niveau, et une de ses recettes
    const mach = Object.values(MACHINES).find(m => m.reqLvl === L && reachable({ ...m, reqLvl: m.reqLvl }) && m.id !== 'counter' && m.id !== 'emballerie'); // 1.105 : l'emballerie ne sert qu'avec la Maison
    if (mach) {
        pushNew({ kind: 'machine', id: mach.id });
        const list = Object.values(RECIPES).filter(x => x.machine === mach.id && lvOk(x, x.lvl) && goalRecipe(x));
        const r = early ? list[0] : quickest(list)[0];
        if (r) pushNew({ kind: 'make', id: r.id, n: 1 });
    }
    // une culture du niveau : la récolter
    const gh = hasGreenhouse();
    const crop = Object.values(ITEMS).find(d => d.type === 'crop' && d.reqLvl === L && reachable(d) && !landOf(d) && (!d.ghOnly || gh));
    if (crop) pushNew({ kind: 'make', id: crop.id, n: 5 });
    // une bête du niveau : en avoir une
    const beast = Object.values(ANIMALS).find(a => a.reqLvl === L && !a.oasis && !a.nord && !a.asie && !a.isle && !a.needProject && a.id !== 'horse');
    if (beast) pushNew({ kind: 'animal', id: beast.id });
    // un arbre du niveau : le planter
    const tree = Object.values(ITEMS).find(d => d.type === 'tree' && d.reqLvl === L && reachable(d) && !landOf(d));
    if (tree) pushNew({ kind: 'tree', id: tree.id });
    // une recette du niveau dans une machine qu'on a déjà
    const recs = Object.values(RECIPES).filter(x => x.lvl === L && owns(x.machine) && goalRecipe(x));
    if (early) {
        if (recs[0]) push({ kind: 'make', id: recs[0].id, n: 1 });
        // sans bête à câliner (défi « Sans animaux », ou toutes déjà au mieux), la tâche suivante prend la place
        for (const g of EARLY_FILL[L] || []) if (taskOk(g)) push(g);
        push({ kind: 'orders', n: 3 });
        if (L >= NATURE.forest.lvl) push({ kind: 'work', id: 'chopped', n: 3 });
        // la récolte d'abord : elle paie la machine qui vient après
        const isCrop = g => g.kind === 'make' && ITEMS[g.id].type === 'crop';
        out.sort((a, b) => isCrop(b) - isCrop(a));
        return setBases(out);
    }
    // deux recettes au plus, de deux machines différentes tant que c'est possible
    const [r1, ...rest] = quickest(recs);
    if (r1) pushNew({ kind: 'make', id: r1.id, n: 1 });
    const r2 = r1 && (rest.find(x => x.machine !== r1.machine) || rest[0]);
    if (r2) pushNew({ kind: 'make', id: r2.id, n: 1 });
    // un niveau dont les nouveautés sont dans une contrée encore fermée : un plat des niveaux d'avant, jamais préparé
    if (out.length < 2) {
        const old = Object.values(RECIPES).filter(x => x.lvl < L && x.lvl >= L - 15 && owns(x.machine) && !masteryCount(x.id) && goalRecipe(x));
        for (const r of quickest(old).slice(0, 2)) pushNew({ kind: 'make', id: r.id, n: 1 });
    }
    // l'activité du niveau ; si elle n'est pas possible, la suivante
    for (let k = 0; k < LEVEL_TASKS.length && out.length < 3; k++) {
        const t = LEVEL_TASKS[(L + k) % LEVEL_TASKS.length];
        if (taskOk(t)) push({ ...t });
    }
    return setBases(out);
}

// 1.267 : la visite d'une grande étape. L'interface signale l'écran ouvert ; la serre, elle, est à construire
const stepDone = g => !!(g.seen || (STEPS[g.id].build && state[g.id] && state[g.id].built));
export function seeStep(path, sel = {}, sheet = '') {
    if (!state.lvGoals) return;
    for (const g of state.lvGoals.list) {
        if (g.kind !== 'see' || g.seen || !STEPS[g.id] || STEPS[g.id].build) continue;
        const { go, at } = STEPS[g.id];
        if (go.startsWith('sheet:')) {
            if (go === 'sheet:' + sheet) g.seen = true;
            continue;
        }
        const here = at && at[0] === 'creations' ? 'machines/creations' : go.split('#')[0];
        if (path === here && (!at || (sel[at[0]] || STEP_FIRST[at[0]]) === at[1])) g.seen = true;
    }
}
// le volet montré quand on n'en a pas encore choisi
const STEP_FIRST = { island: 'isle', creations: 'brew' };

// les objectifs du niveau en cours (créés à l'arrivée au niveau, ou au premier chargement)
export function levelGoals() {
    if (!state.lvGoals || state.lvGoals.lvl !== state.level) state.lvGoals = { lvl: state.level, list: makeGoals(state.level) };
    const L = state.lvGoals;
    // niveau 100 : une partie d'avant la 1.214 (liste vide), ou une étoile de plus depuis la dernière récompense
    if (state.level >= MAX_LEVEL && (!L.list.length || (L.claimed !== undefined && (state.renown || 0) > L.claimed)))
        state.lvGoals = { lvl: state.level, list: makeGoals(state.level, L.list) };
    // 1.219 : une partie d'avant, arrêtée sur un poisson hors saison : un autre objectif du niveau le remplace
    if (state.level < MAX_LEVEL) {
        const stuck = L.list.findIndex(g => g.kind === 'make' && !goalDone(g) && !cooking(g.id) && outOfSeason(g.id, g.n));
        if (stuck >= 0) {
            const other = makeGoals(state.level).find(g => !L.list.some(x => x.kind === g.kind && x.id === g.id));
            L.list.splice(stuck, 1, ...(other ? [other] : L.list.length > 1 ? [] : setBases([{ kind: 'orders', n: 2 }])));
        }
    }
    return state.lvGoals.list;
}
// niveau 100 : la récompense est-elle prise (on attend l'étoile suivante), ou prête ?
export const starGoalsClaimed = () => state.level >= MAX_LEVEL && levelGoals() && state.lvGoals.claimed !== undefined;
export const starGoalsReady = () => state.level >= MAX_LEVEL && goalsDone() && !starGoalsClaimed();

export function goalProgress(g) {
    if (g.kind === 'see') return [stepDone(g) ? 1 : 0, 1];
    if (g.kind === 'machine') return [owns(g.id) ? 1 : 0, 1];
    if (g.kind === 'animal') return [state.animals.some(a => a.type === g.id) ? 1 : 0, 1];
    if (g.kind === 'tree') return [treesOf(g.id) > 0 ? 1 : 0, 1];
    if (g.kind === 'orders') return [Math.min(g.n, (state.stats.orders || 0) - g.base), g.n];
    if (g.kind === 'work') return [Math.max(0, Math.min(g.n, (state.stats[g.id] || 0) - g.base)), g.n];
    if (g.kind === 'hive') return [(state.apiary && state.apiary[g.id] && state.apiary[g.id].hives) > 0 ? 1 : 0, 1];
    if (g.kind === 'mead') return [Math.max(0, Math.min(g.n, (state.stats.meads || 0) - g.base)), g.n];
    // 1.71.1 : un produit sans prix de vente n'a pas de maîtrise : on compte ce qui a été fabriqué depuis l'objectif,
    // et pour les anciens objectifs (avant ce compteur), le stock suffit
    if (ITEMS[g.id] && !ITEMS[g.id].sell) {
        const made = ((state.made && state.made[g.id]) || 0) - (g.mbase || 0);
        // 1.87.1 : un objectif récent ne compte que ce qui a été fabriqué (avoir déjà des clous en stock ne le valide plus)
        return [Math.max(0, Math.min(g.n, g.mbase === undefined ? Math.max(made, state.inventory[g.id] || 0) : made)), g.n];
    }
    return [Math.max(0, Math.min(g.n, masteryCount(g.id) - g.base)), g.n];
}
export const goalDone = g => {
    const [a, b] = goalProgress(g);
    return a >= b;
};
export const goalsDone = () => levelGoals().every(goalDone);
// le passage de niveau n'attend que pendant une vraie partie (pas pour les essais et le robot)
export const levelGate = () => !view.started || !state.tutorial.done || goalsDone();

export function lvGoalText(g) {
    const [a, b] = goalProgress(g);
    const cnt = b > 1 ? ` (${Math.min(a, b)}/${b})` : '';
    if (g.kind === 'see') return `${STEPS[g.id].build ? 'Construire' : 'Découvrir'} ${STEPS[g.id].text}`;
    if (g.kind === 'machine') return `Acheter la machine « ${MACHINES[g.id].name} »`;
    if (g.kind === 'animal') return `Adopter un animal : ${ANIMALS[g.id].name.toLowerCase()}`;
    if (g.kind === 'tree') return `Planter : ${ITEMS[g.id].seedName.toLowerCase()}`;
    if (g.kind === 'orders') return `Livrer ${g.n} commandes du village${cnt}`;
    if (g.kind === 'work') {
        const t = WORKS[g.id].text;
        return (typeof t === 'function' ? t(g.n) : t) + cnt;
    };
    if (g.kind === 'mead') return 'Mettre en bouteille un hydromel à la brasserie';
    if (g.kind === 'hive') return `Poser une ruche : ${APIARY[g.id].name.toLowerCase()}`;
    const d = ITEMS[g.id];
    return `${d.type === 'crop' || d.type === 'tree' ? 'Récolter' : RECIPES[g.id] ? 'Préparer' : 'Produire'}${g.n > 1 ? ` ${g.n} × ` : ' : '}${d.name.toLowerCase()}${cnt}`;
}
export const lvGoalIcon = g =>
    g.kind === 'machine'
        ? ['machine', g.id]
        : g.kind === 'animal'
          ? ['animal', g.id]
          : g.kind === 'orders'
            ? ['ui', 'scroll']
            : g.kind === 'work' || g.kind === 'see'
              ? (WORKS[g.id] || STEPS[g.id]).icon
              : g.kind === 'mead'
                ? ['item', 'mead']
                : g.kind === 'hive'
                  ? ['ui', APIARY[g.id].icon]
                  : ['item', g.id];
