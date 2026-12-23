// 1.68 : l'hydromel. Un cruchon trapu en grès, bouché et cacheté de cire ; une bande de la couleur de son miel,
// l'étiquette montre son ingrédient principal (les autres dessous), les étoiles de son accord sur l'épaule.
import { F, P, R, SHADOW, HL, FE, svg } from '../kit.js';
import { cordonVieilli, etiquetteBrassin, etoilesBrassin } from './etoiles.js';
import { HONEY_COL } from '../../data/honey.js';

export function meadSvg(b) {
    const col = HONEY_COL[b.honey || 'all'] || HONEY_COL.all;
    const base = id => (b.bases && b.bases[id]) || id;
    const ings = b.ings || [];
    const main = ings.length ? base([...ings].sort((x, y) => y[1] - x[1])[0][0]) : 'honey';
    const others = ings.map(([id]) => base(id)).filter(id => id !== main);
    const aged = !!b.aged;
    const clay = aged ? '#b9a48a' : '#d9cbb2';
    const body = 'M24 14 L40 14 L40 19 Q52 24 52 40 Q52 58 32 59 Q12 58 12 40 Q12 24 24 19Z';
    const inner =
        SHADOW(32, 61, 18, 2.6) +
        // l'anse
        P('M45 24 Q57 25 56 36 Q55 44 48 45 L47 41 Q51 40 51.5 35 Q52 29 45 28.5Z', clay, 2) +
        P(body, clay) +
        // le grès : une glaçure bleue en haut, la bande de la couleur du miel
        F('M24.3 19.6 L39.7 19.6 Q46 22 48.5 27 L15.5 27 Q18 22 24.3 19.6Z', '#5a7fae', 0.85) +
        F('M12.8 36 L51.2 36 L51 47 L13 47Z', col, 0.95) +
        HL(16.4, 40, 1.4, 7, 0, 0.4) +
        // l'étiquette
        etiquetteBrassin(main, others, 20.5, 31.5, 23, 24, col) +
        P(body, 'none') +
        // le bouchon cacheté de cire
        R(26, 7, 12, 8, 2.5, '#c9a070', 1.8) +
        P('M24.5 8 Q32 3 39.5 8 Q40 11 37 11 Q32 9.5 27 11 Q24 11 24.5 8Z', aged ? '#7a2a1a' : '#b8321f', 1.6) +
        FE(29.5, 7.5, 1.6, 0.9, '#fff', 0.35) +
        (aged ? cordonVieilli(32, 16.6, 6) : '') +
        etoilesBrassin(b.stars, 32, 25.4);
    return svg(inner);
}
