// La station de recherche (bêta 4) : ses bâtiments et ses deux habitants.
import { BLD, C, E, F, FC, HL, KINDS, L, P, R, SHADOW, people } from './kit.js';
import { bust, face } from './people.js';
import { scaffold, subAny, grey, greyD } from './buildings.js';

// une serre en verre (pollinisation)
function glasshouse(s) {
    const ruin = s === 0;
    let o = SHADOW(50, 87, 40, 4);
    o += P('M14 86 L14 52 L50 30 L86 52 L86 86Z', ruin ? '#d8d0c2' : '#dff4ff');
    if (!ruin)
        o +=
            F('M18 84 L18 54 L50 34 L50 84Z', '#ffffff', 0.35) +
            L('M32 86 L32 42 M50 86 L50 30 M68 86 L68 42 M14 68 L86 68', 1.6, '#5aa9e6') +
            [24, 40, 60, 76].map((x, k) => C(x, 80, 4, ['#e8364b', '#ffd23f', '#b58ad6', '#f6a5b5'][k], 1.4)).join('');
    else o += L('M30 50 L40 64 L34 76 M62 44 L70 58', 2, '#6d6457') + L('M14 86 L14 52 L50 30 L86 52 L86 86', 2, greyD);
    o += P('M14 86 L14 52 L50 30 L86 52 L86 86Z', 'none');
    if (s === 2) o += C(50, 22, 8.5, '#fff', 2) + subAny('item', 'strawberry', 42.5, 14.5, 15);
    if (s === 1) o += scaffold(14, 40, 86);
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
        P('M17 27 C17 13 47 13 47 27 C44 21 38 18 32 18 C26 18 20 21 17 27Z', '#3a2618') +
        P('M20 40 Q24 46 32 46 Q40 46 44 40 Q40 43 32 43 Q24 43 20 40Z', '#5e3a1e', 1.4) +
        FC(23.5, 34, 2.6, '#f49a8f', 0.55),
});
