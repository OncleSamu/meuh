import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/machines.js';

const stations = {
    kitchen: 'Four', stove: 'Poêle', deli: 'Planche', fishmonger: 'Grill',
    marmite: 'Marmite', bakery: 'Four', pizzeria: 'Four', icecream: 'Glacier',
    islandBakery: 'Four', tajine: 'Marmite', earthOven: 'Four',
    orientalSweets: 'Four', tiledStove: 'Four', taigaPot: 'Marmite',
    wok: 'Poêle', steamer: 'Vapeur', wagashi: 'Planche', counter: 'Comptoir',
    juiceBar: 'Comptoir', chocolatier: 'Saladier', confectionery: 'Saladier',
    crepery: 'Crêpière', pastry: 'Four', pastaworks: 'Marmite', press: 'Comptoir', smokehouse: 'Fumoir',
};
export const catalog = Object.values(RECIPES).filter(r => Object.hasOwn(stations, r.machine) && ITEMS[r.id] && Object.keys(r.ing).length).map(r => {
    const name = ITEMS[r.id].name;
    const category = ['counter', 'juiceBar', 'press'].includes(r.machine) ? 'Boissons' : /soupe|velouté|salade|ceviche/i.test(name) ? 'Entrées'
        : /glace|sorbet|gâteau|tarte sucrée|dessert|chocolat|nougat|flan|poires au vin|crêpe sucrée|macaron|cookie|biscuit|clafoutis|mousse au|éclair|madeleine|brioche|pain d’épices|panna cotta|tiramisu|compote/i.test(name) || ['icecream', 'wagashi', 'orientalSweets', 'confectionery', 'chocolatier', 'pastry'].includes(r.machine) ? 'Desserts'
        : 'Plats';
    return { id: r.id, name, category, station: /soupe|velouté|bourguignon|mijoté|risotto/i.test(name) ? 'Marmite' : /salade|ceviche|tartare/i.test(name) ? 'Planche' : /grillé|grillade/i.test(name) ? 'Grill' : /omelette|poêlé/i.test(name) ? 'Poêle' : stations[r.machine], ing: r.ing, seconds: Math.max(2, Math.min(9, Math.round(r.time / 100))) };
});
export const dishes = Object.fromEntries(catalog.map(d => [d.id, d]));
