import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/machines.js';

const stations = {
    kitchen: 'Four', stove: 'Poêle', deli: 'Planche', fishmonger: 'Grill',
    marmite: 'Marmite', bakery: 'Four', pizzeria: 'Four', icecream: 'Glacier',
    islandBakery: 'Four', tajine: 'Marmite', earthOven: 'Four',
    orientalSweets: 'Four', tiledStove: 'Four', taigaPot: 'Marmite',
    wok: 'Poêle', steamer: 'Vapeur', wagashi: 'Planche', counter: 'Comptoir',
    juiceBar: 'Comptoir', chocolatier: 'Saladier', confectionery: 'Saladier',
    creperie: 'Crêpière',
};
export const catalog = Object.values(RECIPES).filter(r => Object.hasOwn(stations, r.machine) && ITEMS[r.id] && Object.keys(r.ing).length).map(r => {
    const name = ITEMS[r.id].name;
    const category = /soupe|velouté|salade|ceviche/i.test(name) ? 'Entrées'
        : /glace|sorbet|gâteau|tarte sucrée|dessert|chocolat|nougat|flan|poires au vin/i.test(name) || ['icecream', 'wagashi', 'orientalSweets', 'confectionery', 'chocolatier'].includes(r.machine) ? 'Desserts'
        : ['counter', 'juiceBar'].includes(r.machine) ? 'Boissons' : 'Plats';
    return { id: r.id, name, category, station: r.id === 'bakedBream' ? 'Four' : stations[r.machine], ing: r.ing, seconds: Math.max(3, Math.min(12, Math.round(r.time / 60))) };
});
export const dishes = Object.fromEntries(catalog.map(d => [d.id, d]));
