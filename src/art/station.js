// La station de recherche (bêta 4) : ses bâtiments et ses deux habitants.
import { BLD, C, E, F, FC, HL, KINDS, L, P, R, SHADOW, people } from './kit.js';
import { bust, face } from './people.js';
import { scaffold, subAny, grey, greyD } from './buildings.js';

// une serre de pollinisation : grande verrière botanique victorienne sur muret de briques
function glasshouse(s) {
    const ruin = s === 0;
    const glass = ruin ? '#d4ccc0' : '#d8f4ff',
        frame = ruin ? greyD : '#fffaf0',
        brick = ruin ? grey : '#c67a58';
    let o =
        SHADOW(50, 87, 45, 3.8) +
        // grande verrière galbée avec lanternon au sommet
        P('M10 86 L10 46 Q10 34 24 30 L50 18 L76 30 Q90 34 90 46 L90 86Z', glass) +
        // soubassement de briques chaudes
        R(10, 71, 80, 15, 1.5, brick) +
        L('M10 78 L90 78 M26 71 L26 78 M50 71 L50 78 M74 71 L74 78 M38 78 L38 86 M62 78 L62 86', 1, 'rgba(58,38,24,.28)');
    if (!ruin) {
        o +=
            // reflets de lumière sur le verre
            F('M14 70 L14 46 Q14 37 26 33 L50 22 L50 70Z', '#ffffff', 0.42) +
            // bancs de fleurs & plants colorés visibles derrière la vitre
            R(14, 64, 24, 5, 1, '#a8693a', 1.2) +
            R(62, 64, 24, 5, 1, '#a8693a', 1.2) +
            [
                [19, 60, '#e8485a'],
                [26, 58, '#ffd23f'],
                [33, 60, '#b58ad6'],
                [67, 60, '#ff8cb0'],
                [74, 58, '#ffd23f'],
                [81, 60, '#e8485a'],
            ]
                .map(([fx, fy, c]) => C(fx, fy + 2, 3.6, '#58a846', 1) + FC(fx, fy, 2.3, c))
                .join('') +
            // arceaux blancs & meneaux fins de la verrière
            L('M28 71 L28 30 M50 71 L50 18 M72 71 L72 30 M10 48 L90 48', 2.2, frame) +
            L('M28 71 L28 30 M50 71 L50 18 M72 71 L72 30 M10 48 L90 48', 1, '#5d9ec4');
    } else {
        o += L('M24 44 L36 60 L30 70 M64 40 L74 58', 2, '#6d6457');
    }
    // contour + porte vitrée cintrée au centre + crête du toit
    o +=
        P('M10 86 L10 46 Q10 34 24 30 L50 18 L76 30 Q90 34 90 46 L90 86Z', 'none') +
        P('M41 86 L41 58 Q41 48 50 48 Q59 48 59 58 L59 86Z', ruin ? greyD : '#eaf8ff', 2) +
        L('M50 48 L50 86 M41 64 L59 64', 1.3, ruin ? '#5e5548' : '#5d9ec4');
    if (s === 2) {
        o +=
            // médaillon fraise + deux petits papillons colorés autour de la serre
            C(50, 17, 7.5, '#fff', 1.8) +
            subAny('item', 'strawberry', 43.5, 10.5, 13) +
            E(22, 22, 2.8, 1.8, '#ffd23f', -25, 1) +
            E(25, 22, 2.8, 1.8, '#ff9a3c', 25, 1) +
            E(76, 24, 2.8, 1.8, '#ff8cb0', -20, 1) +
            E(79, 24, 2.8, 1.8, '#b58ad6', 20, 1);
    }
    if (s === 1) o += scaffold(14, 36, 86);
    return o;
}
// une ruche de sélection : rucher-pavillon en bois abritant deux grandes ruches Dadant
function bighive(s) {
    const ruin = s === 0;
    const wood = ruin ? grey : '#a8693a',
        roof = ruin ? greyD : '#c86a32',
        box1 = ruin ? grey : '#fff4d2',
        box2 = ruin ? grey : '#ffd55a';
    let o =
        SHADOW(50, 87, 40, 3.5) +
        // socle-banc en bois & poteaux d'abri
        R(14, 72, 72, 6, 1.5, wood) +
        R(18, 78, 5, 8, 1, ruin ? greyD : '#6d4423') +
        R(77, 78, 5, 8, 1, ruin ? greyD : '#6d4423') +
        R(16, 30, 5, 42, 1, wood) +
        R(79, 30, 5, 42, 1, wood) +
        // deux ruches Dadant à hausses empilées
        R(25, 42, 22, 30, 1.5, box1) +
        L('M25 52 L47 52 M25 62 L47 62', 1.5, ruin ? greyD : '#c99b42') +
        R(23, 39, 26, 4, 1, ruin ? greyD : '#7ea85a', 1.5) +
        R(30, 68, 12, 3, 1, '#3a2618', 0) +
        R(53, 45, 22, 27, 1.5, box2) +
        L('M53 54 L75 54 M53 63 L75 63', 1.5, ruin ? greyD : '#b88220') +
        R(51, 42, 26, 4, 1, ruin ? greyD : '#5aa9e6', 1.5) +
        R(58, 68, 12, 3, 1, '#3a2618', 0) +
        // toit-auvent en bois du rucher
        P('M8 32 L50 10 L92 32Z', roof) +
        L('M18 28 L50 14', 1.4, 'rgba(255,255,255,.35)');
    if (s === 2) {
        o +=
            // enseigne miel + abeilles & touffes de lavande au pied
            C(50, 22, 7.5, '#fff', 1.8) +
            subAny('item', 'honey', 43.5, 15.5, 13) +
            [
                [34, 34],
                [66, 35],
                [50, 38],
            ]
                .map(([x, y]) => E(x, y, 2.6, 1.8, '#ffd23f', 0, 1.1) + L(`M${x} ${y - 1.5} L${x} ${y + 1.5}`, 1.1, '#3a2618') + E(x + 1.5, y - 2, 1.8, 1.1, '#fff', 0, 0.8))
                .join('') +
            [12, 88].map(x => L(`M${x} 86 L${x - 2} 78 M${x} 86 L${x + 2} 77`, 1.4, '#4e913a') + C(x - 2, 77, 2.2, '#9a6cd6', 1) + C(x + 2, 76, 2.2, '#b58ad6', 1)).join('');
    }
    if (s === 1) o += scaffold(16, 34, 84);
    return o;
}
Object.assign(KINDS, { glasshouse, bighive });
Object.assign(BLD, {
    pollination: { kind: 'glasshouse' },
    breeding: { w: 66, h: 34, wall: '#e9c79a', roof: '#c8453a', sign: ['item', 'milk'] },
    lab: { w: 60, h: 40, wall: '#f7f3ea', roof: '#5aa9e6', sign: ['ui', 'search'], floors: 2 },
    seedbank: { w: 54, h: 32, wall: '#e8f6d8', roof: '#3f8f2e', sign: ['ui', 'packet'] },
    selectHive: { kind: 'bighive' },
    salonHall: { w: 76, h: 40, wall: '#fbe1ea', roof: '#b58ad6', sign: ['ui', 'trophy'], tower: true },
});

Object.assign(people, {
    agathe: () =>
        bust('#ffffff', L('M24 46 L32 60 L40 46', 1.6, '#c9d3dc') + R(40, 50, 6, 8, 1.5, '#5aa9e6', 1.4)) +
        P('M16 34 C12 16 24 12 32 13 C42 12 52 16 48 34 C46 26 40 21 32 21 C24 21 18 26 16 34Z', '#7a4a2a') +
        face() +
        C(32, 9, 6, '#7a4a2a') +
        P('M19 25 C22 17 42 17 45 25 C40 20 26 20 19 25Z', '#7a4a2a') +
        C(27, 30, 4.3, 'none', 1.8) +
        C(37, 30, 4.3, 'none', 1.8) +
        L('M31.3 30 L32.7 30', 1.8) +
        HL(25, 28, 1.4, 1, 0, 0.6),
    victor: () =>
        bust('#3f8f9e', R(26, 46, 12, 14, 2, '#f7f3ea', 1.6) + C(32, 56, 3, '#e8364b', 1.2) + L('M30 56 L34 56 M32 54 L32 58', 1.2, '#fff')) +
        face({ noSmile: true }) +
        L('M28 36 Q32 39 36 36', 2) +
        P('M16.4 32 C11.5 9 52.5 9 47.6 32 C46.6 26.6 43.6 23 38 21.4 C32 25 21.4 22.6 16.4 32Z', '#7a5236', 2.2) +
        L('M20 23 Q22.6 16 29 13.8 M27 22.4 Q30 17.6 36.4 14.4 M44 23.8 Q43.6 18.6 39.6 15.6', 1.2, '#4a2c18') +
        P('M20 40 Q24 46 32 46 Q40 46 44 40 Q40 43 32 43 Q24 43 20 40Z', '#7a5236', 1.6) +
        FC(23.5, 34, 2.6, '#f49a8f', 0.55),
});
