// Les bâtiments du village (en ruine, en chantier, rénovés) et la maison de la ferme.
import { BLD, C, E, F, FC, FE, HL, KINDS, L, O, P, R, SHADOW, items, svg, ui } from './kit.js';

export const subAny = (kind, id, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s / 64})">${(kind === 'ui' ? ui : items)[id]()}</g>`;

Object.assign(BLD, {
    station: { w: 64, h: 30, wall: '#f2d6a2', roof: '#3f6fb5', sign: ['ui', 'clock'] },
    bakery: { w: 54, h: 34, wall: '#f7e3c0', roof: '#c8453a', sign: ['item', 'bread'] },
    fountain: { kind: 'fountain' },
    inn: { w: 64, h: 40, wall: '#e9c79a', roof: '#6b8f3a', sign: ['item', 'juice'], floors: 2 },
    school: { w: 60, h: 36, wall: '#f7f3ea', roof: '#e8792a', sign: ['ui', 'book'], bell: true },
    florist: { w: 50, h: 32, wall: '#fbe1ea', roof: '#b58ad6', sign: ['item', 'lavender'] },
    pontoon: { kind: 'pontoon' },
    townhall: { w: 76, h: 40, wall: '#f7f3ea', roof: '#3f6fb5', sign: ['ui', 'star'], tower: true },
});

export const grey = '#b9ad9a';

export const greyD = '#8f8574';

export function house(b, s) {
    const x0 = 50 - b.w / 2,
        y0 = 86 - b.h,
        x1 = 50 + b.w / 2;
    const ruin = s === 0,
        site = s === 1;
    const wall = ruin ? grey : b.wall,
        roof = ruin ? greyD : b.roof;
    let o = SHADOW(50, 87, b.w / 2 + 8, 3);
    if (b.tower)
        o +=
            R(42, y0 - 44, 16, 30, 1.5, wall) +
            C(50, y0 - 32, 6, ruin ? '#d8d0c2' : '#fff', 2) +
            L(`M50 ${y0 - 32} L50 ${y0 - 36} M50 ${y0 - 32} L53 ${y0 - 31}`, 1.4) +
            P(`M39 ${y0 - 44} L50 ${y0 - 58} L61 ${y0 - 44}Z`, roof) +
            (ruin ? '' : L(`M50 ${y0 - 58} L50 ${y0 - 70}`, 1.8) + P(`M50 ${y0 - 70} L60 ${y0 - 67} L50 ${y0 - 64}Z`, '#e8364b', 1.6));
    if (!ruin && !b.tower) o += R(x1 - 16, y0 - 22, 8, 16, 1.5, '#a8693a') + FC(x1 - 10, y0 - 28, 4, '#fff', 0.7) + FC(x1 - 6, y0 - 35, 5, '#fff', 0.5);
    o += R(x0, y0, b.w, b.h, 2, wall);
    // toit
    const rh = 20;
    if (ruin)
        o +=
            P(
                `M${x0 - 5} ${y0 + 2} L${50 - 6} ${y0 - rh + 3} L${50 + 2} ${y0 - rh + 8} L${50 + 10} ${y0 - 6} L${x1 - 6} ${y0 - 4} L${x1 + 5} ${y0 + 2}Z`,
                roof,
            ) + L(`M${50 + 2} ${y0 - rh + 8} L${50 + 12} ${y0 - rh + 2} M${50 + 6} ${y0 - 10} L${50 + 16} ${y0 - 15}`, 2, '#6d6457');
    else o += P(`M${x0 - 5} ${y0 + 2} L50 ${y0 - rh} L${x1 + 5} ${y0 + 2}Z`, roof) + L(`M${x0 + 4} ${y0 - 4} L50 ${y0 - rh + 6}`, 1.4, 'rgba(255,255,255,.35)');
    if (b.bell && !ruin) o += R(46, y0 - rh - 12, 8, 10, 1, wall, 2) + C(50, y0 - rh - 5, 2.6, '#ffd23f', 1.4);
    // fenêtres et porte
    const wins = b.floors ? [x0 + 8, x1 - 20, x0 + 8, x1 - 20] : [x0 + 7, x1 - 19];
    wins.forEach((wx, k) => {
        const wy = b.floors ? (k < 2 ? y0 + 5 : y0 + 21) : y0 + 8;
        o += R(wx, wy, 12, 11, 1.5, ruin ? '#5e5548' : '#bfe6fb', 2);
        if (ruin) o += L(`M${wx - 1} ${wy} L${wx + 13} ${wy + 11} M${wx + 13} ${wy} L${wx - 1} ${wy + 11}`, 3, '#a8693a');
        else
            o +=
                F(`M${wx + 2} ${wy + 2} L${wx + 5} ${wy + 2} L${wx + 3} ${wy + 9} L${wx + 1} ${wy + 9}Z`, '#fff', 0.7) +
                L(`M${wx + 6} ${wy} L${wx + 6} ${wy + 11}`, 1.2);
    });
    o += R(44, 86 - 18, 12, 18, 1.5, ruin ? '#6d6457' : '#8b5a2b', 2);
    if (ruin) o += L('M42 74 L58 80 M42 80 L58 74', 3, '#a8693a');
    else o += FC(53, 78, 1.2, '#ffd23f');
    // enseigne
    if (!ruin) o += C(50, y0 - 2, 8.5, '#fff', 2) + subAny(b.sign[0], b.sign[1], 42.5, y0 - 9.5, 15);
    else
        o +=
            L(`M${x0 + 6} ${y0 + 4} L${x0 + 10} ${y0 + 14} L${x0 + 8} ${y0 + 20}`, 1.4, '#6d6457') +
            FE(x0 + 2, 86, 6, 3, '#7fa65a') +
            FE(x1 - 4, 86, 5, 3, '#7fa65a');
    if (s === 2) o += [x0 + 2, x0 + 10, x1 - 10, x1 - 2].map((fx, k) => C(fx, 84, 2.8, ['#e8364b', '#ffd23f', '#f6a5b5', '#b58ad6'][k], 1.4)).join('');
    if (site) o += scaffold(x0, y0, x1);
    return o;
}

export const scaffold = (x0, y0, x1) =>
    L(`M${x0 - 2} 88 L${x0 - 2} ${y0 - 10} M${x1 + 2} 88 L${x1 + 2} ${y0 - 10} M${50} 88 L50 ${y0 - 4}`, 3, '#d9a066') +
    L(`M${x0 - 4} ${y0 + 12} L${x1 + 4} ${y0 + 12} M${x0 - 4} ${y0 - 6} L${x1 + 4} ${y0 - 6}`, 3.4, '#a8693a') +
    L(`M${x0 - 2} ${y0 + 12} L50 ${y0 - 6} L${x1 + 2} ${y0 + 12}`, 1.6, '#d9a066') +
    R(x1 - 10, 78, 10, 8, 1.5, '#5aa9e6', 1.8);

export function fountain(s) {
    const ruin = s === 0;
    const st = ruin ? grey : '#e5dcc8',
        stD = ruin ? greyD : '#c8bca2';
    let o =
        SHADOW(50, 87, 42, 3.8) +
        // socle emmarché en pierre taillée & grand bassin circulaire
        E(50, 81, 40, 8, stD) +
        R(14, 71, 72, 10, 2, st) +
        L('M32 71 L32 81 M50 71 L50 81 M68 71 L68 81', 1.1, stD) +
        E(50, 71, 36, 7.5, st) +
        E(50, 70, 30, 5.2, ruin ? '#7e7566' : '#58aee8', 0, 1.5);
    if (ruin) {
        return (
            o +
            R(45, 50, 10, 21, 1.5, grey) +
            P('M38 50 L62 50 L58 44 L44 46Z', greyD, 1.8) +
            L('M28 76 L34 73 L32 79', 1.3, '#6d6457') +
            R(70, 77, 8, 6, 1.5, greyD, 1.5) +
            R(20, 79, 6, 5, 1.5, greyD, 1.5)
        );
    }
    o +=
        // reflets d'eau + colonne sculptée à double vasque
        HL(38, 69, 9, 1.4, 0, 0.55) +
        P('M44 70 L46 46 L54 46 L56 70Z', st) +
        E(50, 48, 19, 5, stD) +
        E(50, 46, 17, 4.2, '#6cc0f2', 0, 1.4) +
        P('M47 46 L48 31 L52 31 L53 46Z', st) +
        E(50, 32, 9.5, 3, st) +
        C(50, 28, 3, stD, 1.4);
    if (s === 2) {
        o +=
            // panache d'eau central & cascades en arcs depuis les deux vasques
            L('M50 25 L50 13', 3.4, '#bfe8fc') +
            FC(50, 12, 3.6, '#dff5ff') +
            L('M50 15 Q42 18 42 30 M50 15 Q58 18 58 30', 1.8, '#8fd0f7') +
            L('M36 46 Q28 52 26 68 M64 46 Q72 52 74 68', 2.2, '#8fd0f7') +
            L('M42 48 Q38 54 37 68 M58 48 Q62 54 63 68', 1.6, '#cceeff') +
            [
                [26, 69],
                [37, 69],
                [63, 69],
                [74, 69],
            ]
                .map(([x, y]) => FC(x, y, 2, '#fff', 0.9))
                .join('') +
            flowerRow([16, 22, 78, 84]);
    } else o += scaffold(28, 44, 72);
    return o;
}

export function pontoon(s) {
    const ruin = s === 0;
    const wood = ruin ? grey : '#d49a5c',
        woodD = ruin ? greyD : '#6e4522',
        wall = ruin ? grey : '#f3e3c2',
        roof = ruin ? greyD : '#2f7f8f';
    let o =
        // rivière en deux tons & reflets
        F('M0 64 Q50 56 100 64 L100 90 L0 90Z', '#4fa5e0') +
        F('M0 74 Q50 68 100 74 L100 90 L0 90Z', '#3d90cc', 0.45) +
        L('M8 82 Q18 79 28 82 M64 84 Q74 81 84 84', 1.3, '#ccf0fc') +
        // pilotis & tablier en planches du ponton (à droite et centre)
        [34, 54, 74, 90].map(x => R(x - 2.5, 58, 5, 29, 1, woodD)).join('') +
        R(28, 54, 68, 7, 1.5, wood) +
        [38, 48, 58, 68, 78, 88].map(x => (ruin && x === 48 ? '' : L(`M${x} 54 L${x} 61`, 1.1, woodD))).join('') +
        // cabane de pêcheur en bois sur le ponton
        R(54, 28, 34, 26, 1.5, wall) +
        L('M54 36 L88 36 M54 44 L88 44', 1, 'rgba(58,38,24,.22)') +
        P('M49 30 L71 14 L93 30Z', roof) +
        R(60, 38, 11, 16, 1.2, ruin ? '#5e5548' : '#7c4c24', 1.8) +
        R(74, 36, 9, 9, 1.2, ruin ? '#5e5548' : '#bfe6fb', 1.5) +
        // bitte d'amarrage en bois au bout du ponton
        R(32, 46, 5, 9, 1.2, woodD);
    if (s === 2) {
        o +=
            // barque de pêche rouge & crème amarrée DANS L'EAU à gauche + corde & voile
            L('M34 50 Q26 56 26 65', 1.3, '#c9b492') +
            P('M6 68 Q20 79 38 68 L35 61 L9 61Z', '#d94536', 2) +
            L('M10 65 Q22 70 34 65', 1.4, '#fff7e6') +
            L('M21 61 L21 38', 2, '#5e3a1e') +
            P('M22 40 Q33 48 34 58 L22 58Z', '#fff9ea', 1.5) +
            // enseigne truite & lanterne sur la cabane
            C(71, 22, 6.5, '#fff', 1.6) +
            subAny('item', 'trout', 65.5, 16.5, 11) +
            C(49, 36, 2.4, '#ffe066', 1.2);
    }
    if (s === 1) o += scaffold(52, 28, 90);
    return o;
}

Object.assign(KINDS, { fountain, pontoon });

export function building(id, s) {
    const b = BLD[id];
    const inner = b.kind ? KINDS[b.kind](s) : house(b, s);
    return svg(inner, '0 -20 100 110', 'bld');
}

export function farmhouseArt(l, roofColor) {
    const wall = ['#e9dcc4', '#f7e3c0', '#f7e3c0', '#fbe1ea', '#f7f3ea', '#f7f3ea', '#efe6d2'][l],
        roof = roofColor || ['#8f8574', '#c8453a', '#c8453a', '#3f6fb5', '#8e2c22', '#3f6fb5', '#3d6b57'][l];
    const w = 26 + l * 3,
        x0 = 32 - w / 2,
        x1 = 32 + w / 2,
        h = l >= 3 ? 30 : 21,
        y0 = 58 - h;
    let o = SHADOW(32, 59, w / 2 + 7, 2.5);
    if (l >= 1) o += R(x0 + 4, y0 - 12, 6, 12, 1.2, '#a8693a', 1.8) + FC(x0 + 7, y0 - 16, 2.6, '#fff', 0.6);
    if (l >= 4) o += R(x1 + 1, 40, 8, 18, 1.5, wall) + P(`M${x1 - 1} 42 L${x1 + 5} 34 L${x1 + 11} 42Z`, roof) + R(x1 + 3, 46, 4, 5, 1, '#bfe6fb', 1.4);
    o += R(x0, y0, w, h, 2, wall);
    o += P(`M${x0 - 4} ${y0 + 2} L32 ${y0 - 15} L${x1 + 4} ${y0 + 2}Z`, roof) + L(`M${x0 + 2} ${y0 - 2} L32 ${y0 - 11}`, 1.4, 'rgba(255,255,255,.35)');
    if (l === 0) o += L(`M${x0 + 6} ${y0 + 2} L${x0 + 10} ${y0 + 9}`, 1.4, '#8f8574');
    (l >= 3 ? [y0 + 4, y0 + 17] : [y0 + 5]).forEach(y => (o += R(x0 + 3, y, 7, 7, 1, '#bfe6fb', 1.6) + R(x1 - 10, y, 7, 7, 1, '#bfe6fb', 1.6)));
    o += R(28.5, 46, 7, 12, 1.2, '#8b5a2b', 1.8) + FC(34, 52, 0.9, '#ffd23f');
    if (l >= 2) o += R(x0 - 5, 44, w + 10, 3, 1, '#a8693a', 1.6) + L(`M${x0 - 3} 47 L${x0 - 3} 58 M${x1 + 3} 47 L${x1 + 3} 58`, 1.8);
    if (l >= 5) o += L('M32 ' + (y0 - 15) + ' L32 ' + (y0 - 24), 1.6) + P(`M32 ${y0 - 24} L40 ${y0 - 21} L32 ${y0 - 18}Z`, l >= 6 ? '#ffd23f' : '#e8364b', 1.4);
    // le manoir : un soubassement de pierre et deux lucarnes sous le toit
    if (l >= 6)
        o +=
            R(x0 - 1, 52, w + 2, 6, 1.5, '#b8b0a0', 1.8) +
            [x0 + 12, x1 - 20]
                .map(lx => R(lx, y0 - 6, 8, 8, 1, '#bfe6fb', 1.6) + P(`M${lx - 1} ${y0 - 6} L${lx + 4} ${y0 - 11} L${lx + 9} ${y0 - 6}Z`, roof, 1.6))
                .join('');
    if (l >= 1) o += [x0 - 2, x0 + 2, x1 - 2, x1 + 2].map((fx, k) => C(fx, 58, 2, ['#e8364b', '#ffd23f', '#f6a5b5', '#b58ad6'][k], 1.2)).join('');
    return o;
}

Object.assign(BLD, {
    bridge: { kind: 'bridge' },
    washhouse: { kind: 'washhouse' },
    windmill: { kind: 'windmill' },
    bandstand: { kind: 'bandstand' },
    stud: { w: 70, h: 32, wall: '#c8693a', roof: '#5e3a1e', sign: ['item', 'horseshoe'] },
    hall: { w: 72, h: 38, wall: '#f7e3c0', roof: '#b58ad6', sign: ['ui', 'ribbon'], floors: 2 },
});

export const flowerRow = xs => xs.map((fx, k) => C(fx, 85, 2.6, ['#e8364b', '#ffd23f', '#f6a5b5', '#b58ad6'][k % 4], 1.4)).join('');

Object.assign(KINDS, {
    bridge(s) {
        let o = F('M0 72 Q50 64 100 72 L100 92 L0 92Z', '#5aa9e6') + L('M8 82 Q16 79 24 82 M72 84 Q80 81 88 84', 1.4, '#bfe6fb');
        const c = s === 0 ? grey : '#d8cbb4';
        if (s === 0)
            o +=
                P('M2 86 L2 54 L30 54 Q34 62 36 70 L36 86Z', c) +
                P('M64 86 L64 70 Q68 60 72 54 L98 54 L98 86Z', c) +
                R(42, 80, 8, 6, 1.5, greyD, 1.6) +
                R(53, 82, 7, 5, 1.5, greyD, 1.6);
        else
            o +=
                P('M2 86 L2 52 L98 52 L98 86 L76 86 Q76 62 50 62 Q24 62 24 86Z', c) +
                L('M2 58 L98 58', 1.4, '#a89a82') +
                [12, 30, 50, 70, 88].map(x => L(`M${x} 52 L${x} 58`, 1.2, '#a89a82')).join('');
        if (s === 2) o += R(0, 44, 100, 5, 2, '#8b5a2b', 1.8) + [6, 20, 34, 48, 62, 76, 90].map(x => R(x, 38, 4, 12, 1, '#a8693a', 1.6)).join('');
        if (s === 1) o += scaffold(24, 58, 76);
        return o;
    },
    washhouse(s) {
        const ruin = s === 0;
        const st = ruin ? grey : '#dfd4be',
            stD = ruin ? greyD : '#bfb298',
            wood = ruin ? greyD : '#8e5a2e';
        let o =
            SHADOW(50, 87, 45, 3.5) +
            // muret & bassin en pierre de taille avec margelle inclinée
            R(8, 66, 84, 20, 2, st) +
            L('M28 66 L28 86 M50 66 L50 86 M72 66 L72 86', 1.1, stD) +
            R(14, 68, 72, 10, 2, ruin ? greyD : '#5ab2e8', 1.6) +
            (ruin ? '' : HL(34, 72, 14, 1.5, 0, 0.55) + L('M56 75 Q64 73 72 75', 1.1, '#d2f2ff')) +
            // charpente bois avec poteaux & contrefiches
            [14, 50, 86].map(x => R(x - 2.5, 34, 5, 32, 1, wood, 1.7)).join('') +
            L('M16 44 L24 36 M84 44 L76 36 M48 42 L42 36 M52 42 L58 36', 2, wood);
        if (ruin) {
            o += P('M4 38 L50 22 L62 28 L72 24 L96 38 L80 36 L60 35Z', greyD);
        } else {
            // toit à croupes en tuiles terre cuite
            o +=
                P('M4 38 L18 18 L82 18 L96 38Z', '#c8503e') +
                L('M14 32 L86 32 M18 26 L82 26', 1.2, 'rgba(58,38,24,.28)') +
                L('M18 18 L82 18', 2.2, '#8e2c22');
        }
        if (s === 2) {
            // corde souple avec vrai linge suspendu (chemise, drap, tablier) + seau en bois
            o +=
                L('M18 46 Q50 53 82 46', 1.2, '#5e5548') +
                P('M23 48 L35 49 L34 61 L24 60Z', '#f6a5b5', 1.4) +
                P('M42 50 L58 50 L59 55 L55 56 L55 62 L45 62 L45 56 L41 55Z', '#eef8ff', 1.4) +
                P('M65 49 L76 48 L77 60 L64 61Z', '#ffd95a', 1.4) +
                // seau en bois devant
                P('M80 76 L91 76 L89 86 L82 86Z', '#b88248', 1.5) +
                L('M81 80 L90 80', 1.1, '#5e3a1e');
        }
        if (s === 1) o += scaffold(10, 36, 90);
        return o;
    },
    windmill(s) {
        const wall = s === 0 ? grey : '#f2d6a2';
        let o =
            SHADOW(50, 87, 22, 3) +
            P('M34 86 L38 34 L62 34 L66 86Z', wall) +
            R(44, 68, 12, 18, 1.5, s === 0 ? '#6d6457' : '#8b5a2b', 2) +
            R(45, 46, 10, 9, 1.5, s === 0 ? '#5e5548' : '#bfe6fb', 1.8) +
            P('M33 36 L50 16 L67 36Z', s === 0 ? greyD : '#8e2c22');
        const sail = (a, broken) =>
            `<g transform="rotate(${a} 50 28)">` +
            (broken
                ? R(48, 6, 4, 22, 1, greyD, 1.6)
                : R(48, -14, 4, 42, 1, '#8b5a2b', 1.6) + R(52, -12, 10, 26, 1, '#f7f3ea', 1.6) + L('M52 -4 L62 -4 M52 4 L62 4', 1, '#c9b99a')) +
            '</g>';
        o += s === 0 ? sail(160, true) + sail(250, true) : [0, 90, 180, 270].map(a => sail(a + 15)).join('');
        o += C(50, 28, 4, '#5e3a1e', 2);
        if (s === 1) o += scaffold(34, 44, 66);
        if (s === 2) o += flowerRow([30, 36, 64, 70]);
        return o;
    },
    bandstand(s) {
        const ruin = s === 0;
        const st = ruin ? grey : '#dfd4be',
            stD = ruin ? greyD : '#c2b498',
            col = ruin ? greyD : '#fff9ec';
        let o =
            SHADOW(50, 87, 42, 3.5) +
            // podium octogonal en pierre & marches devant
            R(12, 71, 76, 15, 2.5, st) +
            L('M32 71 L32 86 M68 71 L68 86 M12 77 L88 77', 1.1, stD) +
            R(40, 76, 20, 10, 1, ruin ? grey : '#efe6d2', 1.5) +
            L('M40 81 L60 81', 1.2, stD) +
            // colonnes blanches & garde-corps ouvragé
            [18, 38, 62, 82].map((x, k) => (ruin && k === 2 ? '' : R(x - 2, 38, 4, 33, 1, col, 1.5))).join('') +
            (ruin ? '' : R(16, 61, 24, 10, 1, 'none', 1.4) + R(60, 61, 24, 10, 1, 'none', 1.4) + L('M22 61 L22 71 M28 61 L28 71 M34 61 L34 71 M66 61 L66 71 M72 61 L72 71 M78 61 L78 71', 1.1, '#6d5b4a'));
        if (ruin) {
            o += P('M12 42 L40 26 L56 32 L50 40Z', greyD);
        } else {
            // coupole ardoise galbée avec lambrequin doré & épi de faîtage
            o +=
                P('M8 40 Q26 16 50 12 Q74 16 92 40Z', '#3d6ea8') +
                L('M34 19 Q30 28 28 38 M50 12 L50 38 M66 19 Q70 28 72 38', 1.2, 'rgba(255,255,255,.32)') +
                R(9, 37, 82, 5.5, 2, '#f4c648', 1.6) +
                P('M46 13 L50 2 L54 13Z', '#f4c648', 1.4);
        }
        if (s === 2) {
            // guirlandes rouges festives + pupitre à musique au centre + notes
            o +=
                L('M18 42 Q28 49 38 42 Q50 50 62 42 Q72 49 82 42', 1.8, '#e04248') +
                L('M50 71 L50 56', 1.8, '#5e3a1e') +
                P('M44 54 L56 54 L54 59 L46 59Z', '#fff9ec', 1.3) +
                L('M30 28 L30 21 L36 19 L36 26', 1.4) +
                FC(28.8, 28.5, 1.9, O) +
                FC(34.8, 26.5, 1.9, O) +
                flowerRow([14, 86]);
        }
        if (s === 1) o += scaffold(14, 40, 86);
        return o;
    },
});

Object.assign(BLD, {
    lighthouse: { kind: 'lighthouse' },
    fishmarket: { w: 70, h: 30, wall: '#bfe6fb', roof: '#3f6fb5', sign: ['item', 'sardine'] },
    quay: { kind: 'quay' },
    brewhouse: { w: 58, h: 36, wall: '#e8c38c', roof: '#8e2c22', sign: ['item', 'hop'] },
    chocoshop: { w: 54, h: 34, wall: '#fbe1ea', roof: '#7a4a2a', sign: ['item', 'darkChoc'] },
    shipyard: { kind: 'shipyard' },
    sheepfold: { w: 66, h: 30, wall: '#c9c2b8', roof: '#5e3a1e', sign: ['item', 'wool'] },
    chalet: { w: 60, h: 36, wall: '#c08b52', roof: '#7a4a2a', sign: ['item', 'genepi'], floors: 2 },
    alpinedairy: { w: 62, h: 32, wall: '#f7f3ea', roof: '#5e3a1e', sign: ['item', 'beaufort'] },
    cablecar: { kind: 'cablecar' },
    chapel: { w: 44, h: 36, wall: '#f7f3ea', roof: '#8f9aa6', sign: ['ui', 'star'], tower: true },
    refuge: { w: 64, h: 32, wall: '#a8693a', roof: '#3a2618', sign: ['item', 'fondue'] },
});

Object.assign(KINDS, {
    lighthouse(s) {
        const ruin = s === 0;
        const c1 = ruin ? grey : '#f8f4ea',
            c2 = ruin ? greyD : '#d94234';
        let o =
            // mer & rocher granitique au pied du phare
            F('M0 78 Q50 72 100 78 L100 90 L0 90Z', '#4aa0dc') +
            P('M14 86 Q22 72 36 74 Q50 68 66 74 Q78 72 86 86Z', ruin ? greyD : '#8e8a82') +
            L('M10 85 Q24 82 38 85 M62 85 Q76 82 90 85', 1.6, '#dff5ff');
        // faisceaux lumineux doux translucides (avant la lanterne)
        if (s === 2) {
            o +=
                F('M58 14 L98 2 L98 28 L58 20Z', '#ffe47a', 0.42) +
                F('M42 14 L2 2 L2 28 L42 20Z', '#ffe47a', 0.42);
        }
        // tour tronconique rayée rouge & blanc + porte + hublots
        o +=
            P('M36 76 L41 24 L59 24 L64 76Z', c1) +
            P('M38 58 L62 58 L63 67 L37 67Z M39.5 39 L60.5 39 L61.5 48 L38.5 48Z', c2, 1.5) +
            R(46, 66, 8, 10, 1.2, ruin ? '#5e5548' : '#7a4a22', 1.6) +
            C(50, 53, 2.4, ruin ? '#5e5548' : '#bfe6fb', 1.3) +
            C(50, 34, 2.4, ruin ? '#5e5548' : '#bfe6fb', 1.3) +
            // galerie / balcon de la lanterne avec rambarde
            R(35, 22, 30, 4, 1.2, ruin ? greyD : '#4c5866', 1.6) +
            L('M37 18 L63 18 M37 18 L37 22 M44 18 L44 22 M56 18 L56 22 M63 18 L63 22', 1.2, '#3a2618') +
            // chambre vitrée & coupole rouge
            R(41, 10, 18, 12, 1.5, ruin ? '#5e5548' : '#ffe684', 1.8) +
            (ruin ? '' : FE(50, 16, 4.5, 4.5, '#fffdf0', 0.85) + L('M47 10 L47 22 M53 10 L53 22', 1, '#6b4a1e')) +
            P('M39 11 Q50 -2 61 11Z', c2) +
            L('M50 0 L50 -6', 1.8) +
            C(50, -6.5, 1.8, ruin ? grey : '#ffd23f', 1.1);
        if (s === 1) o += scaffold(36, 26, 64);
        return o;
    },
    quay(s) {
        const ruin = s === 0;
        const wood = ruin ? grey : '#a8693a',
            woodD = ruin ? greyD : '#5e3a1e',
            stone = ruin ? grey : '#dfd4be';
        let o =
            // eau du port & reflets
            F('M0 64 Q50 56 100 64 L100 90 L0 90Z', '#4aa0dc') +
            F('M0 74 Q50 68 100 74 L100 90 L0 90Z', '#3b8dc7', 0.45) +
            L('M10 82 Q20 79 30 82 M66 84 Q76 81 86 84', 1.4, '#cceeff') +
            // quai solide en pierre & bois sur pilotis (partie gauche & centre)
            [10, 26, 42, 58].map(x => R(x, 60, 5, 28, 1, woodD)).join('') +
            R(4, 52, 62, 11, 2, stone) +
            R(4, 50, 62, 5, 1.5, wood) +
            L('M20 55 L20 63 M38 55 L38 63 M54 55 L54 63', 1.1, ruin ? greyD : '#b5a88e') +
            // bornes d'amarrage en fonte
            R(12, 46, 5, 5, 1, '#4c5259', 1.4) +
            R(56, 46, 5, 5, 1, '#4c5259', 1.4);
        if (!ruin) {
            // grue portuaire en bois & poulie
            o +=
                R(22, 22, 6, 28, 1.2, '#7c4c24') +
                L('M25 24 L48 16 M28 32 L38 20', 3, '#7c4c24') +
                L('M47 17 L47 32', 1.4, '#3a2618') +
                C(47, 33, 2.4, '#ffd23f', 1.2) +
                // caisses de marée & tonneau sur le quai
                R(30, 40, 12, 10, 1.2, '#d9a066', 1.5) +
                L('M30 45 L42 45', 1.1, '#7c4c24') +
                R(44, 41, 9, 9, 2, '#c8453a', 1.5);
        }
        if (s === 2) {
            // chalutier amarré à droite DANS L'EAU
            o +=
                P('M60 66 Q76 76 95 66 L93 58 L62 58Z', '#2f6ea8', 2) +
                L('M63 62 Q78 67 93 62', 1.5, '#e2412f') +
                R(70, 44, 15, 14, 1.5, '#fff9ea', 1.8) +
                R(73, 47, 9, 6, 1, '#bfe6fb', 1.3) +
                R(80, 36, 4.5, 9, 1, '#d94536', 1.4) +
                FC(83, 32, 2.6, '#fff', 0.72) +
                C(10, 56, 3.6, '#e2412f', 1.3) +
                C(10, 56, 1.4, '#fff', 0.9);
        }
        if (s === 1) o += scaffold(10, 44, 72);
        return o;
    },
    shipyard(s) {
        const ruin = s === 0;
        const wood = ruin ? grey : '#a8693a',
            woodD = ruin ? greyD : '#6d4423',
            hull = ruin ? grey : '#c8453a',
            hullD = ruin ? greyD : '#8e2c22';
        let o =
            F('M0 74 Q50 68 100 74 L100 90 L0 90Z', '#5aa9e6') +
            L('M8 82 Q18 79 28 82 M68 84 Q78 81 88 84', 1.3, '#bfe6fb') +
            // cale inclinée en bois & berceau
            P('M6 86 L6 66 L78 76 L78 86Z', ruin ? greyD : '#c9b392') +
            L('M10 68 L74 77', 1.6, woodD) +
            // grand portique de chantier avec entretoises & palan
            R(12, 20, 6, 60, 1.2, wood) +
            R(82, 20, 6, 60, 1.2, wood) +
            P('M8 22 L50 8 L92 22 L92 27 L8 27Z', ruin ? greyD : '#3f6fb5') +
            L('M18 32 L28 24 M82 32 L72 24', 2.4, woodD) +
            L('M50 26 L50 38', 1.6, ruin ? greyD : '#5e5548') +
            C(50, 39, 3, ruin ? grey : '#ffd23f', 1.5);
        // coque de bateau sur cales
        o +=
            R(30, 68, 6, 8, 1, woodD, 1.4) +
            R(62, 70, 6, 8, 1, woodD, 1.4) +
            P('M22 68 Q50 80 78 68 L74 56 L26 56Z', hull) +
            L('M26 62 Q50 68 74 62', 1.6, ruin ? greyD : '#f7f3ea') +
            L('M28 65 L72 65', 1.2, hullD);
        if (s === 2) {
            o +=
                // cabine, mât & grande voile
                R(34, 46, 16, 10, 1.5, '#f7f3ea', 1.8) +
                C(42, 51, 2.4, '#bfe6fb', 1.2) +
                L('M54 56 L54 30', 2.4, '#5e3a1e') +
                P('M55 32 Q69 42 71 53 L55 53Z', '#fff9ea', 1.6) +
                // pile de planches & bouée
                R(76, 68, 16, 4, 1, '#d9a066', 1.4) +
                R(78, 64, 12, 4, 1, '#e6b87a', 1.4) +
                C(20, 56, 4, '#e2412f', 1.4) +
                C(20, 56, 1.6, '#fff', 1);
        }
        if (s === 1) o += scaffold(22, 46, 78);
        return o;
    },
    cablecar(s) {
        const ruin = s === 0;
        const wall = ruin ? grey : '#f3e7d0',
            roof = ruin ? greyD : '#7a4a2a',
            steel = ruin ? greyD : '#6b7a8c';
        let o =
            SHADOW(50, 87, 42, 3) +
            // câbles porteur & tracteur
            L('M18 22 L92 50', 1.8, ruin ? greyD : '#3a2618') +
            L('M18 27 L92 55', 1.1, steel) +
            // pylône treillis à droite
            P('M76 86 L82 44 L88 44 L94 86Z', ruin ? '#b9ad9a' : '#8fa0b2') +
            L('M78 76 L92 76 M80 64 L90 64 M81 54 L89 54 M79 76 L89 64 M91 76 L81 64', 1.3, steel) +
            R(78, 42, 14, 5, 1.5, steel, 1.6) +
            C(80, 48, 2.6, ruin ? grey : '#ffd23f', 1.2) +
            C(90, 48, 2.6, ruin ? grey : '#ffd23f', 1.2) +
            // gare de départ alpine en pierre & bois à gauche
            R(6, 56, 26, 30, 1.5, ruin ? greyD : '#b8b0a0') +
            R(6, 28, 26, 30, 1.5, wall) +
            P('M2 30 L19 14 L36 30Z', roof) +
            R(14, 66, 10, 20, 1.5, ruin ? '#5e5548' : '#5e3a1e', 1.8) +
            R(11, 36, 16, 10, 1.5, ruin ? '#5e5548' : '#bfe6fb', 1.6) +
            L('M19 36 L19 46', 1.2);
        if (!ruin) {
            // chariot & cabine panoramique rouge/crème
            o +=
                L('M55 36 L55 48', 2.2, '#3a2618') +
                R(49, 34, 12, 4, 1.5, steel, 1.4) +
                R(42, 48, 26, 20, 4, s === 2 ? '#d94235' : '#c9c2b8') +
                R(42, 48, 26, 9, 3, s === 2 ? '#fff7e6' : '#d8d0c2') +
                R(45, 51, 9, 7, 1.2, '#bfe6fb', 1.3) +
                R(56, 51, 9, 7, 1.2, '#bfe6fb', 1.3) +
                L('M42 58 L68 58', 1.5, '#ffd23f');
        }
        if (s === 1) o += scaffold(26, 46, 74);
        return o;
    },
});

Object.assign(BLD, {
    chai: { w: 72, h: 32, wall: '#e9d6a8', roof: '#8e2c22', sign: ['item', 'redWine'] },
    cooperage: { w: 56, h: 32, wall: '#c08b52', roof: '#5e3a1e', sign: ['ui', 'barrel'] },
    affinage: { w: 58, h: 36, wall: '#f7f3ea', roof: '#6b8f3a', sign: ['item', 'camembert'], floors: 2 },
    auctionHall: { w: 72, h: 40, wall: '#f2d6a2', roof: '#2a2f6b', sign: ['ui', 'gavel'], tower: true },
    cidery: { w: 56, h: 32, wall: '#f7e3c0', roof: '#c8453a', sign: ['item', 'cider'] },
    crayere: { kind: 'crayere' },
});

Object.assign(KINDS, {
    crayere(s) {
        const ruin = s === 0;
        const chalk = ruin ? grey : '#f3ede0',
            chalkS = ruin ? greyD : '#dfd6c2',
            grass = ruin ? '#8f9682' : '#7ac454';
        let o =
            SHADOW(50, 87, 45, 3) +
            // coteau de craie blanche surmonté d'herbe & vignes
            P('M4 86 Q10 38 50 32 Q90 38 96 86Z', chalk) +
            P('M12 48 Q50 28 88 48 Q74 34 50 32 Q26 34 12 48Z', grass, 1.8) +
            L('M18 66 Q26 58 32 64 M68 62 Q76 54 84 60', 1.3, chalkS);
        // ceps de vigne sur le haut du coteau
        if (!ruin) {
            o += [26, 40, 60, 74]
                .map(
                    x =>
                        L(`M${x} 38 L${x} 26`, 1.4, '#6d4423') +
                        C(x, 26, 4, '#549c3a', 1.2) +
                        FC(x - 1.5, 29, 1.2, '#7d3b8f') +
                        FC(x + 1.5, 29, 1.2, '#7d3b8f'),
                )
                .join('');
        }
        // portail en pierre taillée & voûte de cave
        o +=
            P('M29 86 L29 63 Q29 45 50 45 Q71 45 71 63 L71 86Z', ruin ? greyD : '#cfc5b0') +
            P('M35 86 L35 64 Q35 51 50 51 Q65 51 65 64 L65 86Z', ruin ? '#5e5548' : '#3d281a') +
            // claveaux autour de l'arche
            L('M32 64 L36 64 M64 64 L68 64 M37 52 L40 55 M63 52 L60 55 M50 45 L50 51', 1.3, '#8f8470');
        if (ruin) {
            o += L('M37 64 L63 82 M63 64 L37 82', 3, '#a8693a');
        } else {
            // lueur chaude intérieure + pupitre / tonneaux
            o +=
                FE(50, 72, 12, 11, '#ffd466', 0.24) +
                `<g transform="translate(39 58) scale(.34)">${ui.riddle()}</g>` +
                // grille fer forgé entrouverte sur les côtés
                L('M39 56 L39 86 M61 56 L61 86', 1.5, '#2b2520');
        }
        if (s === 2) {
            o +=
                // tonneaux & enseigne champagne sur la clé de voûte
                C(50, 43, 7, '#fff', 1.8) +
                subAny('item', 'champagne', 44, 37, 12) +
                R(16, 74, 11, 12, 2.5, '#a8693a', 1.6) +
                L('M16 78 L27 78 M16 82 L27 82', 1.2, '#5e3a1e') +
                R(73, 74, 11, 12, 2.5, '#a8693a', 1.6) +
                L('M73 78 L84 78 M73 82 L84 82', 1.2, '#5e3a1e');
        }
        if (s === 1) o += scaffold(28, 48, 72);
        return o;
    },
});
