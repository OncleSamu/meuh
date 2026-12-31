// 1.20 : l'état du domaine, en lecture seule. Ce fichier n'importe presque rien : tous les systèmes peuvent le lire sans cycle.
import { state } from '../core/state.js';
import { maFerme } from '../core/ferme.js';
import { DOMAINE, DOMAINE_LVL, DOMAINE_COINS, PLAN_UPGRADE, WORKS, WORKS_LVL } from '../data/domaine.js';

export const domaineOpen = () => state.level >= DOMAINE_LVL;
export const domMax = () => DOMAINE_COINS.length;
export const domLvl = b => (state.domaine && state.domaine[b]) || 0;
export const planUpMax = () => PLAN_UPGRADE.coins.length;
export const planUpLvl = () => (domaineOpen() && state.domaine && state.domaine.planUp) || 0;
export const planCap = () => (planUpLvl() ? PLAN_UPGRADE.caps[planUpLvl() - 1] : 1);

// somme des effets des paliers atteints d'une branche ; key : champ de l'effet s'il est un objet
export function domStepSum(b, key) {
    if (!domaineOpen()) return 0;
    let sum = 0;
    for (let k = 0; k < domLvl(b); k++) {
        const v = DOMAINE[b].steps[k][1];
        sum += typeof v === 'object' ? v[key] || 0 : v;
    }
    return sum;
}
// les visiteurs restent plus longtemps, sans jamais rester tout l'intervalle
export const stayMult = () => 1 + domStepSum('guests');
export const stayOf = (stay, every) => (every ? Math.min(stay * stayMult(), every - 3600000) : stay * stayMult());

// 1.107 : les dépendances du domaine (trois niveaux chacun) ; workFx : l'effet cumulé au niveau atteint (0 si rien n'est construit)
export const worksOpen = () => state.level >= WORKS_LVL;
export const workMax = () => 3;
// dans une ferme de métier, la tonnellerie et l'œnothèque viennent avec les niveaux
const travauxDeFerme = w => ((maFerme() && maFerme().travaux && maFerme().travaux[w]) || []).filter(l => state.level >= l).length;
export const workLvl = w => travauxDeFerme(w) || (worksOpen() && state.works && state.works[w]) || 0;
export const workFx = w => (workLvl(w) ? WORKS[w].fx[workLvl(w) - 1] : 0);

