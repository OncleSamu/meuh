// 1.267 : ce qui rythme les niveaux, en dehors de la grille de levels.js :
// la visite de chaque grande étape, les petites tâches qui complètent les trois objectifs, et le cadeau de passage.
import { GH } from './farm.js';
import { JOUR } from './jour.js';
import { GIANT } from './giants.js';
import { CAVE_LVL } from './cave.js';
import { CHAMPI_LVL } from './champi.js';
import { DOMAINE_LVL } from './domaine.js';
import { DOMWINE_LVL } from './domwine.js';
import { FAMILY } from './family.js';
import { FROMAGE_LVL } from './fromagerie.js';
import { TABLE_LVL } from './table.js';
import { PAT_LVL } from './patisserie.js';
import { EPICERIE_LVL } from './epicerie.js';
import { CONF_LVL } from './confiserie.js';
import { PERFUME_LVL } from './perfume.js';
import { HARAS_LVL } from './haras.js';
import { GENETICS } from './genetics.js';
import { CAMPING } from './camping.js';
import { ISLAND } from './island.js';
import { OASIS } from './oasis.js';
import { NORD } from './nord.js';
import { ASIE } from './asie.js';
import { ABBEY } from './abbey.js';
import { CHAPTERS } from './village.js';

const chapterLvl = n => CHAPTERS.find(c => c.n === n).lvl;

// Les dix premiers niveaux ont déjà leurs trois objectifs et leurs activités à découvrir (goals.js, DISCOVER de player.js).
// Une grande étape s'ouvre : le premier objectif du niveau est d'aller la voir. L'ouvrir suffit, rien n'est imposé ensuite.
// go : là où mène « Y aller » ; at : l'écran (et son volet intérieur) qui compte comme une visite
export const STEPS = {
    greenhouse: { lvl: GH.lvl, icon: ['ui', 'greenhouse'], text: 'la serre', go: 'farm/field', build: true }, // la seule à bâtir : elle se tient sur le champ, que l'on voit déjà
    jour: { lvl: JOUR.lvl, icon: ['ui', 'jour'], text: 'la ferme d’un jour', go: 'sheet:jour' },
    giant: { lvl: GIANT.lvl, icon: ['ui', 'giant'], text: 'le Géant', go: 'sheet:giantNew' },
    cave: { lvl: CAVE_LVL, icon: ['ui', 'barrel'], text: 'la cave', go: 'machines/cave' },
    champi: { lvl: CHAMPI_LVL, icon: ['ui', 'champi'], text: 'la champignonnière', go: 'farm/nature#champi', at: ['natTab', 'champi'] },
    domaine: { lvl: DOMAINE_LVL, icon: ['ui', 'house'], text: 'le domaine', go: 'sheet:domaine' },
    domwine: { lvl: DOMWINE_LVL, icon: ['ui', 'domWine'], text: 'le Grand Domaine Viticole', go: 'village/domaine#vignoble' },
    family: { lvl: FAMILY.lvl, icon: ['ui', 'fmHome'], text: 'la famille', go: 'village/family' },
    port: { lvl: chapterLvl(7), icon: ['ui', 'boat'], text: 'le chapitre du port', go: 'village/village#story' },
    fromagerie: { lvl: FROMAGE_LVL, icon: ['ui', 'fromagerie'], text: 'la Fromagerie d’Artisan', go: 'machines/fromagerie', at: ['creations', 'fromagerie'] },
    abbey: { lvl: ABBEY.lvl, icon: ['ui', 'beer'], text: 'l’abbaye et sa brasserie', go: 'machines/brew', at: ['creations', 'brew'] },
    table: { lvl: TABLE_LVL, icon: ['ui', 'toque'], text: 'la Table d’hôtes', go: 'machines/counter#table' },
    island: { lvl: ISLAND.lvl, icon: ['item', 'coconut'], text: 'l’île aux Alizés', go: 'farm/island#isle', at: ['island', 'isle'] },
    patisserie: { lvl: PAT_LVL, icon: ['ui', 'patisserie'], text: 'la Haute Pâtisserie', go: 'machines/patisserie', at: ['creations', 'patisserie'] },
    lab: { lvl: GENETICS.lvl, icon: ['ui', 'search'], text: 'la station de recherche', go: 'machines/lab' },
    epicerie: { lvl: EPICERIE_LVL, icon: ['ui', 'epicerie'], text: 'l’Épicerie fine', go: 'machines/epicerie', at: ['creations', 'epicerie'] },
    comice: { lvl: chapterLvl(16), icon: ['ui', 'trophy'], text: 'le grand hall du Comice', go: 'animals/comice' },
    haras: { lvl: HARAS_LVL, icon: ['ui', 'hEcuries'], text: 'le Grand Haras', go: 'animals/haras' },
    confiserie: { lvl: CONF_LVL, icon: ['ui', 'confiserie'], text: 'l’Atelier Confiserie', go: 'machines/confiserie', at: ['creations', 'confiserie'] },
    perfume: { lvl: PERFUME_LVL, icon: ['ui', 'senteurs'], text: 'les Senteurs', go: 'machines/perfume', at: ['creations', 'perfume'] },
    casino: { lvl: chapterLvl(27), icon: ['ui', 'casino'], text: 'le chapitre du casino', go: 'village/village#story' },
    alpine: { lvl: chapterLvl(9), icon: ['ui', 'mountain'], text: 'le chapitre de l’alpage', go: 'village/village#story' },
    chateau: { lvl: chapterLvl(19), icon: ['ui', 'star'], text: 'le chapitre du château', go: 'village/village#story' },
    camping: { lvl: CAMPING.lvl, icon: ['ui', 'tent'], text: 'le camping', go: 'village/camping' },
    oasis: { lvl: OASIS.lvl, icon: ['ui', 'oaVoyages'], text: 'l’oasis', go: 'farm/island#oasis', at: ['island', 'oasis'] },
    nord: { lvl: NORD.lvl, icon: ['ui', 'noTraineau'], text: 'le Grand Nord', go: 'farm/island#nord', at: ['island', 'nord'] },
    asie: { lvl: ASIE.lvl, icon: ['ui', 'asJonque'], text: 'les Terres d’Asie', go: 'farm/island#asie', at: ['island', 'asie'] },
};

// Le troisième objectif : une activité de la ferme, jamais la même deux niveaux de suite. Rien qui dépende d'un horaire ou du hasard.
// (une ferme de métier saute celles d'un lieu qu'elle n'a pas)
export const LEVEL_TASKS = [
    { kind: 'orders', n: 3 },
    { kind: 'work', id: 'mined', n: 10 },
    { kind: 'work', id: 'collected', n: 15 },
    { kind: 'work', id: 'fish', n: 4 },
    { kind: 'work', id: 'crafted', n: 12 },
    { kind: 'work', id: 'chopped', n: 6 },
    { kind: 'work', id: 'harvested', n: 40 },
    { kind: 'work', id: 'pets', n: 3 },
];

// Le cadeau de chaque niveau : des pièces, et une petite chose utile qui tourne sur dix niveaux.
export const LEVEL_GIFTS = [
    null, // les dizaines : LEVEL_DECOS
    { id: 'fertilizer', n: 3 },
    { id: 'nail', n: 4 },
    { season: true, n: 8 },
    { id: 'plank', n: 4 },
    { cards: 1 },
    { id: 'feed', n: 20 },
    { id: 'tools', n: 1 },
    { seed: 'saffron', n: 5 },
    { id: 'beam', n: 2 },
];
// Tous les dix niveaux : une décoration, deux boosters MeuhCG et bien plus de pièces.
export const LEVEL_DECOS = { 10: 'lantern', 20: 'miniMill', 30: 'hive', 40: 'oakBench', 50: 'ironLamp', 60: 'duckPond', 70: 'well', 80: 'copperBell', 90: 'flowerArch', 100: 'statue' };
// environ trois centièmes de ce qu'une partie gagne pendant un niveau : un coup de pouce, pas un revenu
export const levelCoins = lvl => {
    const c = (50 + lvl * 20 + lvl ** 3 * 0.4) * (lvl % 10 ? 1 : 4);
    const k = c < 1000 ? 10 : c < 10000 ? 100 : 1000;
    return Math.round(c / k) * k;
};
