// La ferme d'un jour dans le Codex : ses listes et son générateur, tels que le jeu les a.
// tools/codex.mjs l'embarque sous le nom FJ, en remplaçant la sauvegarde du joueur par une page blanche.
export * from '../src/data/jour.js';
export * from '../src/data/jour3.js';
export { BETS, ELAN, ENDLESS, MONTHS, MONTH_STEPS, RIVAL_TEMPER, TEMPERS } from '../src/data/jour4.js';
export { JOUR_TOUR, JOUR_TOUR_GIFT } from '../src/data/jourtour.js';
export { JOUR_TOUR_CODES } from '../src/data/jourtourcodes.js';
export { jourFromCode, jourGoalText, jourPlural, jourTitle } from '../src/systems/jourgen.js';
export { JOUR_FIELDS, jourCompose, jourName, jourRows } from '../src/systems/jourcomp.js';
export { jourGoalOf, jourSteps, jourTimed } from '../src/systems/jour.js';
export { jourMeet, jourPerk, jourStarText } from '../src/systems/jourplus.js';
import { JOUR_GOALS } from '../src/data/jour.js';
import { jourGoalText } from '../src/systems/jourgen.js';

// les buts dont le jeu détaille les produits : ici, sans produit précis
const GENERIC = {
    basket: 'Un panier réunit trois produits, dans des quantités données. On compte les paniers complets.',
    orders: 'Servez le plus de clients. Chaque ferme a sa liste de produits demandés.',
    chain: 'Une suite complète, de la récolte au plat fini. Le plus petit total compte.',
    happy: 'Chaque client donne jusqu’à 5 cœurs, un de moins par tranche d’attente.',
    relay: 'Un produit par quart de la partie. Seul le produit du moment compte.',
    menu: 'Un repas de six produits, un de chaque, le plus vite possible.',
    secret: 'Un de trois buts sera le bon, et il se montre à mi-temps.',
    wave: 'Seul votre meilleur quart de partie compte, sur un seul produit.',
    steady: 'Un même produit à chaque quart : le plus faible des trois derniers fait le score.',
};
export const goalHow = id => GENERIC[id] || jourGoalText({ goal: id, list: [] });
export const goalMissing = () => JOUR_GOALS.filter(g => !goalHow(g.id)).map(g => g.id);
