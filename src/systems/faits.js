// Ce qu'on fait vraiment dans chaque lieu : un compteur par lieu (les noms de data/lieux.js), quand rien d'autre ne le compte déjà.
// Lu par les projets de la vallée. N'importe que l'état, pour être appelé de partout.
import { state } from '../core/state.js';

export const fait = (id, n = 1) => {
    const F = (state.faits ||= {});
    F[id] = (F[id] || 0) + n;
};
export const faits = id => (state.faits && state.faits[id]) || 0;
