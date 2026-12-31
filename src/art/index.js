// API des dessins : chaque fonction renvoie un <svg> prêt à insérer.
// L’ordre des imports compte : les fichiers chargés plus bas surchargent les dessins précédents
// (en particulier items2/buildings2/plants2 puis les dossiers retouches/).
import { habitantArt } from './habitants.js';
import { featuresOf } from '../data/genetics.js';
import { ITEMS } from '../data/items.js';
import { items, animals, machines, ui, people, svg } from './kit.js';
import { tree, sprout, youngPlant, readyPlant } from './plants.js';
import { building, farmhouseArt } from './buildings.js';
import { truck, loco, wagon } from './vehicles.js';
import { animalExtrasArt } from './genes.js';
import { babyArt, childArt } from './famille.js';

// --- 1. Socle de base ---
import './items.js';
import './camping.js';
import './paquets.js';
import './animals.js';
import './people.js';
import './machines.js';
import './icons.js';
import './glyphs.js';
import './island.js';
import './station.js';
import './defis.js';
import './nuit.js';

// --- 2. Refontes principales (remplacent les premiers dessins) ---
import { balloon2 } from './misc2.js';
import './items2.js';
import './buildings2.js';
import './plants2.js';

// --- 3. Extensions, contrées et métiers ---
import './champ/nouvelles-cultures.js';
import './cuisine/plats-cultures.js';
import './verger/arbres.js';
import './ile/cultures.js';
import './ile/plats.js';
import './peche/poissons.js';
import './cuisine/plats-poissons.js';
import './cuisine/cultures-arbres-machines.js';
import './cuisine/saloir.js';
import './cuisine/complements.js';
import './champ/cultures-caille-creperie.js';
import './abbey.js';
import './retouches/sept-produits.js';
import './avion.js';
import './retouches/lavande-salades.js';
import './peche/poissons-etang.js';
import './nature/foret-mine.js';
import './verger/outils.js';
import './verger/vivant.js';
import './comptoir/cave.js';
import './animaux/nouveaux.js';
import './animaux/produits.js';
import './cuisine/plats-animaux.js';
import './village/chateau-plats.js';
import './village/chateau.js';
import './village/coupe.js';
import './comptoir/boissons.js';
import './retouches/kakis-lardons.js';
import './village/decos-defis.js';
import './champ/serre.js';
import './village/armand.js';
import './haras/ecuries.js';
import './haras/concours.js';
import './haras/sellerie.js';
import './haras/robes.js';
import './champ/compagnes.js';
import './village/voisins.js';
import './village/coffre.js';
import './oasis/oasis.js';
import './oasis/betes.js';
import './oasis/cuisine.js';
import './nord/nord.js';
import './nord/betes.js';
import './nord/cuisine.js';
import './asie/asie.js';
import './asie/betes.js';
import './asie/cuisine.js';
import './mine-museum.js';
import './comptoir/boissons-oasis.js';
import './comptoir/boissons-nord.js';
import './verger/fruits-sur-arbre.js';
import './oasis/sorgho.js';
import './verger/contrees.js';
import { graftedTree } from './verger/greffes.js';
import './verger/vignoferme.js';
import './peche/pecheferme.js';
import { formeTree } from './verger/arboferme.js';
import './artisanferme.js';
import './cuisine/cuisiferme.js';
import './champ/maraicher.js';
import './eleveur.js';

// --- 4. Ajouts tardifs et retouches prioritaires (passent en dernier) ---
import './retouches/fromages.js';
import './cuisine/pizzeria.js';
import './cuisine/dernieres.js';
import './miel/miels.js';
import './miel/ruchers.js';
import './village/amis.js';
import './village/salon.js';
import './animaux/ration.js';
import './animaux/seconds.js';
import './retouches/produits-uniques.js';
import './ajouts-152.js';
import './tcg.js';
import './tcg-secrets.js';
import { perfumeUiIcon } from './perfume.js';
ui.perfume = perfumeUiIcon;
import { senteursIcon, bougieIcon } from './candles.js';
ui.bougie = bougieIcon;
ui.senteurs = () => senteursIcon(perfumeUiIcon());
import './jour.js';
import './jour2.js';
import './jour3.js';
import './jour4.js';
import { giantIcons } from './geants.js';
Object.assign(ui, giantIcons);
import { confUiIcon } from './confiserie.js';
ui.confiserie = confUiIcon;
import { epicerieUiIcon } from './epicerie.js';
ui.epicerie = epicerieUiIcon;
import './champi.js';
import './peche/moderne.js';
import './retouches/cultures.js';
import './retouches/cultures2.js';
import './retouches/cultures3.js';
import './retouches/poissons.js';
import './retouches/produits-animaux.js';
import './retouches/decors.js';
import './retouches/icones-ui.js';
import './retouches/minerais-champis.js';
import './retouches/recoltes-verger.js';
import './retouches/recoltes-champs.js';
import './retouches/recoltes-champs2.js';
import './retouches/artisan-phase1.js';
import './retouches/artisan-phase2.js';
import './retouches/artisan-phase3.js';
import './retouches/artisan-phase4.js';
import './retouches/artisan-phase5.js';
import './retouches/artisan-phase6.js';
import './retouches/lot-b.js';
import './retouches/viandes-recoltes.js';
import './retouches/ateliers.js';
import './retouches/revue-icones.js';
import './retouches/revue-plantes.js';
import './retouches/revue-recoltes.js';
import './retouches/revue-plats.js';
import './retouches/revue-ateliers.js';
import './retouches/mine-profonde.js';
import { cadrePlante } from './retouches/cadres.js';
import './plaques.js';
import './ile/crique.js';
import './sentiers.js';
// les bêtes redessinées, adultes et petits, gènes compris
import './animaux/ferme.js';
import './animaux/basse-cour.js';
import './animaux/troupeau.js';
import './animaux/lointains.js';
import './animaux/rivages.js';
import './retouches/plats-bols.js';
import './retouches/plats-assiettes.js';
import './retouches/plats-douceurs.js';
import './blanche.js';
import './levain.js';
import { reineSvg } from './reines.js';
import { reinePotSvg } from './reinevie.js';
import './casino/plaques.js';
import './casino/gages.js';
import './casino/tournoi.js';
import './casino/cartes.js';
import './casino/casino.js';
import './casino/machines.js';
import './casino/courses.js';
import './casino/des.js';
import './tcg-rucher-casino.js';
import { NATIVE, YOUNG } from './animaux/outils.js';

const sprCache = new Map();
const memoSpr = (key, fn) => {
    let s = sprCache.get(key);
    if (s === undefined) {
        s = fn();
        sprCache.set(key, s);
    }
    return s;
};

// les bêtes au pelage foncé : leurs motifs de robe se dessinent en clair (gl-d dans styles/68-lab.css)
const DARK = new Set([
    'yak',
    'yak!',
    'ostrich',
    'muskox',
    'muskox!',
    'peacock',
    'turkey',
    'guinea',
    'duck',
    'buffalo',
    'buffalo!',
    'horse',
    'horse!',
    'coconutCrab',
]);
const LIGHT_ROBES = ['isabelle', 'louvet', 'palomino', 'gris', 'creme'];

export const SPR = {
    farmhouse(l, roof) {
        const cl = Math.max(0, Math.min(6, l));
        return memoSpr(`fh:${cl}:${roof || ''}`, () => svg(farmhouseArt(cl, roof), '0 0 64 64', 'farmhouse'));
    },
    plant(id, stage) {
        // 1.298 : « apple+pear@palmette » : un arbre conduit, dans la ferme de l'arboriculteur
        if (id.includes('@')) return svg(formeTree(id.split('@')[0], stage, id.split('@')[1]), '0 0 64 64', 'plant');
        // 1.235 : « apple+pear+quince- » : un arbre et ses branches greffées
        if (id.includes('+')) return svg(graftedTree(id, stage), '0 0 64 64', 'plant');
        const d = ITEMS[id];
        const inner = d.type === 'tree' ? tree(id, stage) : stage === 0 ? sprout() : stage === 1 ? youngPlant(id) : readyPlant(id);
        return svg(cadrePlante(id, stage, inner), '0 0 64 64', 'plant');
    },
    item(id) {
        return items[id] ? svg(items[id]()) : ui.star ? svg(ui.star()) : '';
    },
    // « cow~201 » : la vache avec ses traits de gènes (cornes, oreilles, toison dans l'ordre de featuresOf)
    animal(key) {
        // « cow~201! » : le petit de cette vache, avec les mêmes gènes
        const young = String(key).endsWith('!');
        const [id, rest] = String(key).replace(/!$/, '').split('~');
        const [code, robe] = String(rest || '').split('@');
        const o = young ? { baby: 1 } : {};
        if (code) featuresOf(id.startsWith('horseS') ? 'horse' : id).forEach((k, j) => (o[k] = +code[j] || 0));
        // 1.24.2 : « horse~0@bai.etoile+balzanes.1 » : la robe, les marques et l'âge du cheval
        if (robe) {
            const [r, m, st, fl] = robe.split('.');
            o.robe = r;
            o.marks = m ? m.split('+') : [];
            if (st !== undefined && st !== '') o.stage = +st;
            if (fl && fl.includes('f')) o.shoes = fl.includes('fa') ? 2 : 1; // 1.24.5 : fers en fer (f) ou en argent (fa)
        }
        // 1.122 + 1.154 : traits génétiques posés par-dessus (queue, crinière, plumage, essaim, charme Capybara, regard)
        const kind = id.startsWith('horseS') ? 'horse' : id;
        const dark = DARK.has(kind + (young ? '!' : '')) && !LIGHT_ROBES.includes(o.robe);
        return svg(animals[id](o) + (NATIVE.has(id) ? '' : animalExtrasArt(id, o)), '0 0 80 80', `animal-spr${dark ? ' sombre' : ''}`);
    },
    machine(id) {
        return svg(machines[id]());
    },
    ui(id) {
        // « reine_douce_fidele » : une reine du rucher, d'après ses traits
        if (id.startsWith('reine_')) return reineSvg(id);
        if (id.startsWith('reinePot_')) return reinePotSvg(id);
        return svg(ui[id]());
    },
    villager(id) {
        // 1.124 : « b:… » un bébé (« B:… » une petite fille), « c:… » un enfant ; le reste est un habitant
        const s = String(id);
        if (s[1] === ':' && 'bBc'.includes(s[0])) return svg(s[0] === 'c' ? childArt(s.slice(2)) : babyArt(s.slice(2), s[0] === 'B'), '0 0 64 64', 'villager');
        return svg(people[id] ? people[id]() : habitantArt(id), '0 0 64 64', 'villager');
    },
    truck() {
        return memoSpr('truck', () => svg(truck(), '0 0 120 64', 'truck-spr'));
    },
    loco() {
        return memoSpr('loco', () => svg(loco(), '0 0 64 64', 'loco-spr'));
    },
    wagon(c) {
        return memoSpr(`wagon:${c || ''}`, () => svg(wagon(c), '0 0 64 64', 'wagon-spr'));
    },
    balloon(a = '#e8364b', b = '#ffd23f') {
        return memoSpr(`balloon:${a}|${b}`, () => svg(balloon2(a, b), '0 0 64 80', 'balloon-spr'));
    },
    building(id, st = 2) {
        return memoSpr(`bld:${id}:${st}`, () => building(id, st));
    },
    // les arbres se montrent en arbre, les graines en produit
    seed(id) {
        return ITEMS[id].type === 'tree' ? svg(cadrePlante(id, 2, tree(id, 2))) : svg(items[id]());
    },
    has: { items, animals, machines, ui, people },
    // l'espèce a un dessin propre pour son petit
    hasYoung: id => YOUNG.has(id),
};

// un dessin par sorte : villager, item, animal, machine, seed, et ui par défaut
const KIND = { villager: SPR.villager, item: SPR.item, animal: SPR.animal, machine: SPR.machine, seed: SPR.seed };
export const sprite = (kind, id) => (KIND[kind] || SPR.ui)(id);
