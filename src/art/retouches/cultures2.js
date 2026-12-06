// Lot 2 : refonte de 35 cultures au champ (solanacées, céréales, aromatiques, baies, racines et tropiques).
import { C, E, F, FC, FE, HL, L, P, R, leaf, mound, readyExtra, stem } from '../kit.js';

const blossom = (x, y, petal = '#fffaf0', core = '#f4c430', r = 2) =>
    C(x - r * 0.9, y, r, petal, 1) +
    C(x + r * 0.9, y, r, petal, 1) +
    C(x, y - r * 0.9, r, petal, 1) +
    C(x, y + r * 0.9, r, petal, 1) +
    FC(x, y, r * 0.65, core);

const starFlower = (x, y, petal = '#6cb6f2', core = '#f4d448', r = 3.2) =>
    `<g transform="translate(${x} ${y})">` +
    [0, 60, 120, 180, 240, 300]
        .map(a => `<g transform="rotate(${a})">${E(0, -r * 0.78, r * 0.36, r * 0.72, petal, 0, 1)}</g>`)
        .join('') +
    FC(0, 0, r * 0.36, core) +
    `</g>`;

const brambleBerry = (x, y, col, hi, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    [
        [-2.2, -1.6],
        [2.2, -1.6],
        [0, -2.8],
        [-2.4, 1.2],
        [2.4, 1.2],
        [0, 0.2],
        [-1.3, 3.2],
        [1.3, 3.2],
        [0, 4.2],
    ]
        .map(([dx, dy]) => C(dx, dy, 2, col, 1.1) + FC(dx - 0.6, dy - 0.6, 0.55, hi, 0.75))
        .join('') +
    `</g>`;

const chili = (x, y, rot, col, hi, s = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M-2.2 -7 C-4.2 -1 -3.2 5 1.5 9.5 C3.2 6 4.4 -1 2.2 -7 Q0 -8.5 -2.2 -7Z', col, 1.6) +
    L('M-0.8 -4 Q-1.4 1 0.8 6', 0.9, hi) +
    L('M0 -7.5 L0 -10', 1.4, '#448c2e') +
    `</g>`;

const bellPepper = (x, y, col, shade, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    P('M-7 -4 C-8.5 7.5 -3.2 10.5 0 8.5 C3.2 10.5 8.5 7.5 7 -4 C4.2 -7 -4.2 -7 -7 -4Z', col, 1.9) +
    F('M2 -6 C6.5 -5 7.8 4 4 8.2 C2 9.2 0.8 8.4 0 7.6 C2.5 5 3.4 -1 2 -6Z', shade, 0.45) +
    L('M0 -5 L0 7.5', 1.1, 'rgba(58,38,24,.35)') +
    HL(-3, -1, 1.6, 3.4, 10, 0.52) +
    R(-1.8, -9.8, 3.6, 4.6, 1.4, '#4c9c36', 1.5) +
    `</g>`;

const cottonBoll = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    P('M-6.5 3.5 L-3.5 0 L0 4.5 L3.5 0 L6.5 3.5 L3.5 6.8 L0 5 L-3.5 6.8Z', '#7a502c', 1.4) +
    C(-3.2, -0.5, 4, '#fffdf8', 1.6) +
    C(3.2, -0.5, 4, '#fffdf8', 1.6) +
    C(0, -3.2, 4.2, '#fffdf8', 1.6) +
    FC(-1.4, -3.8, 1.4, '#e6eef4', 0.65) +
    FC(2.2, 0.6, 1.2, '#e6eef4', 0.6) +
    `</g>`;

const riceEar = (x, y, rot, s = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    L('M0 0 Q3 -16 14 -26', 1.8, '#b8963e') +
    [0.28, 0.42, 0.56, 0.7, 0.84, 0.96]
        .map(
            (t, k) =>
                E(3 * t + 11 * t * t + (k % 2 ? -2.2 : 2.2), -26 * t + 2, 1.9, 3.2, k % 2 ? '#f4d97c' : '#e4be52', 26 + t * 28, 1.2),
        )
        .join('') +
    `</g>`;

const spear = (x, y, h, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    P(`M-2.6 0 L-2.2 ${-h + 7} Q0 ${-h - 2} 2.2 ${-h + 7} L2.6 0Z`, '#58a83e', 1.7) +
    F(`M-2 ${-h + 8} Q0 ${-h - 1.5} 2 ${-h + 8} Q0 ${-h + 10.5} -2 ${-h + 8}Z`, '#784878', 0.85) +
    L(`M-2 ${-h + 13} L0 ${-h + 10} L2 ${-h + 13} M-2.2 ${-h + 20} L0 ${-h + 17} L2.2 ${-h + 20}`, 1, '#366e26') +
    L(`M-1 -2 L-0.8 ${-h + 10}`, 0.9, '#9ae270') +
    `</g>`;

const globeArtichoke = (x, y, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M0 -12 C7.5 -10 10.5 -1 8 7 C5 11 -5 11 -8 7 C-10.5 -1 -7.5 -10 0 -12Z', '#5a944c', 1.9) +
    // écailles superposées aux pointes violacées
    P('M-6.5 4 Q-2 -2 0 4 Q2 -2 6.5 4 Q0 9 -6.5 4Z', '#74b062', 1.3) +
    P('M-7 -2 Q-3 -7 0 -1 Q3 -7 7 -2 Q0 2 -7 -2Z', '#629c52', 1.3) +
    P('M-4.5 -7.5 Q0 -12 4.5 -7.5 Q0 -4.5 -4.5 -7.5Z', '#885888', 1.3) +
    HL(-3, -4, 1.5, 3, 16, 0.35) +
    `</g>`;

const shallotBulb = (x, y, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M0 -11 C5 -6 7.5 3 0 10 C-7.5 3 -5 -6 0 -11Z', '#c87252', 1.8) +
    F('M1 -9 C5.5 -4 6.5 3 0 9.5 C3 4 3.5 -3 1 -9Z', '#944236', 0.55) +
    L('M0 -9 L0 8.5 M-3 -4 Q-4.5 2 -2 7 M3 -4 Q4.5 2 2 7', 0.9, '#7a3428') +
    HL(-2.2, -2, 1.1, 2.8, 12, 0.5) +
    `</g>`;

Object.assign(readyExtra, {
    // 1. Tomates : pied tuteuré de tomates grappes bien rouges avec feuillage et fleur jaune
    tomato: () => {
        const tom = (x, y, r = 6.8) =>
            C(x, y, r, '#e23a2c', 1.9) +
            F(`M${x + r * 0.2} ${y - r * 0.8} A${r} ${r} 0 0 1 ${x - r * 0.25} ${y + r * 0.88} Q${x + r * 0.55} ${y + r * 0.25} ${x + r * 0.2} ${y - r * 0.8}Z`, '#b22018', 0.45) +
            HL(x - r * 0.35, y - r * 0.35, r * 0.3, r * 0.2, -25, 0.55) +
            P(`M${x - 4} ${y - r + 0.5} L${x} ${y - r + 2.5} L${x + 4} ${y - r + 0.5} L${x} ${y - r - 1.5}Z`, '#4c9e36', 1.3);
        return (
            mound() +
            R(30, 12, 4, 45, 1.2, '#8a5c32', 1.8) +
            stem('M32 54 Q26 40 31 24 Q35 16 30 12', '#449230', 2.2) +
            leaf(29, 44, 16, -158, '#469634', 0.44) +
            leaf(35, 43, 16, -22, '#469634', 0.44) +
            leaf(30, 30, 15, -142, '#5cb242', 0.44) +
            leaf(34, 28, 15, -38, '#5cb242', 0.44) +
            leaf(31, 18, 12, -105, '#72c650', 0.42) +
            blossom(38, 17, '#ffd844', '#e08618', 1.7) +
            tom(20, 40, 6.8) +
            tom(43, 38, 6.6) +
            tom(31, 45, 6.4) +
            tom(28, 28, 5.8)
        );
    },

    // 2. Pommes de terre : fanes fleuries lilas et trio de pommes de terre dorées dans la butte
    potato: () => {
        const pot = (x, y, rx, ry, rot) =>
            E(x, y, rx, ry, '#d4a25e', rot, 1.9) +
            F(`M${x - rx * 0.5} ${y + ry * 0.25} Q${x} ${y + ry * 0.95} ${x + rx * 0.65} ${y + ry * 0.2} Q${x + rx * 0.55} ${y + ry * 0.85} ${x} ${y + ry * 0.92}Z`, '#a87636', 0.48) +
            FC(x - rx * 0.3, y - 0.5, 0.9, '#7a5224') +
            FC(x + rx * 0.3, y + 1, 0.9, '#7a5224') +
            HL(x - rx * 0.3, y - ry * 0.35, rx * 0.28, ry * 0.2, rot, 0.5);
        return (
            leaf(24, 44, 17, -152, '#3e8e2e', 0.42) +
            leaf(40, 44, 17, -28, '#3e8e2e', 0.42) +
            leaf(28, 38, 18, -122, '#54aa3c', 0.42) +
            leaf(36, 38, 18, -58, '#54aa3c', 0.42) +
            leaf(32, 35, 17, -90, '#6ec24e', 0.42) +
            blossom(25, 22, '#d8c4f4', '#f4c838', 2.1) +
            blossom(39, 24, '#e6d8fa', '#f4c838', 1.9) +
            mound() +
            pot(21, 50, 8.6, 6.2, -12) +
            pot(43, 50, 8.4, 6, 14) +
            pot(32, 53, 7.6, 5.4, 4)
        );
    },

    // 3. Fraises : plant touffu fleuri blanc et 4 belles fraises brillantes piquetées d'or
    strawberry: () => {
        const sb = (x, y, s = 1, rot = 0) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M0 -5 C6.8 -8.5 8.5 1 0 9 C-8.5 1 -6.8 -8.5 0 -5Z', '#e43248', 1.8) +
            F('M2 -6 C7 -6 7.5 2 0 8.5 C3 4 4 -2 2 -6Z', '#b41a32', 0.42) +
            [
                [-2.6, -1],
                [2.6, -1],
                [0, 2.5],
                [-2.2, 3.6],
                [2.2, 3.6],
                [0, -2.5],
            ]
                .map(([dx, dy]) => FE(dx, dy, 0.75, 1.15, '#ffe26a'))
                .join('') +
            P('M-4.5 -6 L0 -4 L4.5 -6 L0 -8.8Z', '#4ca036', 1.4) +
            `</g>`;
        return (
            mound() +
            leaf(20, 50, 17, -158, '#3c8c2e', 0.46) +
            leaf(44, 50, 17, -22, '#3c8c2e', 0.46) +
            leaf(26, 46, 18, -126, '#54aa3c', 0.46) +
            leaf(38, 46, 18, -54, '#54aa3c', 0.46) +
            leaf(32, 44, 18, -90, '#6cc24c', 0.44) +
            blossom(23, 28, '#fffaf0', '#f4c838', 2.1) +
            blossom(42, 29, '#fffaf0', '#f4c838', 1.9) +
            sb(19, 43, 0.88, 12) +
            sb(45, 43, 0.88, -12) +
            sb(32, 34, 0.94, 0) +
            sb(32, 48, 0.82, 4)
        );
    },

    // 4. Poivrons : buisson fourni portant 3 beaux poivrons rouge, jaune et orange
    pepper: () =>
        mound() +
        stem('M32 55 L32 22 M32 42 L20 34 M32 40 L44 33', '#448e2e', 2.4) +
        leaf(20, 42, 16, -155, '#3e8e2e', 0.42) +
        leaf(44, 42, 16, -25, '#3e8e2e', 0.42) +
        leaf(26, 31, 16, -130, '#58ae3e', 0.42) +
        leaf(38, 31, 16, -50, '#58ae3e', 0.42) +
        leaf(32, 24, 14, -90, '#72c450', 0.4) +
        bellPepper(20, 41, '#e4382c', '#b01c14', 0.96) +
        bellPepper(44, 39, '#f6be2a', '#cc8e12', 0.94) +
        bellPepper(32, 45, '#f07822', '#c04e10', 0.92),

    // 5. Aubergines : plant buissonnant fleuri lilas et 3 belles aubergines vernissées
    eggplant: () => {
        const aub = (x, y, rot, s = 1) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M-4 -4 C-7 3 -7 12 0 13 C7 12 7 3 4 -4 Q0 -7 -4 -4Z', '#622e92', 1.9) +
            F('M1.5 -4 C5 2 6 10 0 12.2 C3 9 3.5 2 1.5 -4Z', '#3e1664', 0.5) +
            HL(-2.6, 4, 1.4, 4.2, 6, 0.5) +
            P('M-5 -5 L0 -2.5 L5 -5 L2.5 -8.5 L0 -11 L-2.5 -8.5Z', '#4c9e36', 1.6) +
            `</g>`;
        return (
            mound() +
            stem('M32 55 L32 20 M32 42 L20 32 M32 40 L44 31', '#488c34', 2.4) +
            leaf(20, 44, 16, -155, '#3c8630', 0.46) +
            leaf(44, 44, 16, -25, '#3c8630', 0.46) +
            leaf(26, 30, 16, -130, '#52a23e', 0.46) +
            leaf(38, 30, 16, -50, '#52a23e', 0.46) +
            blossom(32, 19, '#c89cf0', '#f4c838', 2.2) +
            aub(20, 39, 14, 0.96) +
            aub(44, 38, -14, 0.94) +
            aub(32, 42, 0, 0.92)
        );
    },

    // 6. Coton : arbuste ramifié aux 5 capsules éclatées en nuages de coton moelleux
    cotton: () =>
        mound() +
        stem('M32 56 L32 20 M32 44 L17 31 M32 40 L47 28 M32 31 L22 21 M32 30 L42 20', '#784e2a', 2.3) +
        leaf(20, 46, 14, -155, '#469634', 0.46) +
        leaf(44, 45, 14, -25, '#469634', 0.46) +
        leaf(26, 36, 13, -130, '#5cb242', 0.46) +
        leaf(38, 35, 13, -50, '#5cb242', 0.46) +
        cottonBoll(17, 30, 0.95) +
        cottonBoll(47, 28, 0.95) +
        cottonBoll(32, 18, 1.02) +
        cottonBoll(24, 42, 0.9) +
        cottonBoll(40, 41, 0.9),

    // 7. Riz : touffe verte luxuriante aux 5 panicules dorées arquées chargées de grains
    rice: () =>
        mound() +
        [-138, -118, -98, -82, -62, -42]
            .map((a, k) => leaf(32 + (k - 2.5) * 3, 55, 24 + (k % 2) * 5, a, k % 2 ? '#4ca038' : '#6cc04c', 0.11))
            .join('') +
        riceEar(24, 54, -26, 0.96) +
        riceEar(29, 54, -10, 1.04) +
        riceEar(35, 54, 8, 1.04) +
        riceEar(40, 54, 24, 0.96) +
        riceEar(32, 54, 0, 1.08),

    // 8. Canne à sucre : touffe de 4 tiges annelées vert-or et longues feuilles retombantes
    sugarcane: () => {
        const cane = (x, h, c) =>
            R(x - 3, 56 - h, 6, h, 2, c, 1.8) +
            F(`M${x + 0.5} ${57 - h} L${x + 2.8} ${57 - h} L${x + 2.8} 55.5 L${x + 0.5} 55.5Z`, '#4c7822', 0.48) +
            [12, 22, 32, 42]
                .filter(d => d < h - 4)
                .map(d => L(`M${x - 3} ${56 - d} L${x + 3} ${56 - d}`, 1.6, '#486820'))
                .join('') +
            HL(x - 1.4, 56 - h * 0.55, 0.8, h * 0.25, 0, 0.35);
        return (
            mound() +
            leaf(22, 30, 22, -152, '#4ca238', 0.14) +
            leaf(42, 28, 22, -28, '#4ca238', 0.14) +
            leaf(28, 22, 20, -130, '#6ec44e', 0.14) +
            leaf(36, 22, 20, -50, '#6ec44e', 0.14) +
            cane(22, 38, '#7eb446') +
            cane(42, 36, '#8ac04e') +
            cane(29, 44, '#98cc52') +
            cane(36, 42, '#86be4a') +
            leaf(29, 15, 18, -118, '#7cd458', 0.13) +
            leaf(36, 16, 18, -62, '#7cd458', 0.13)
        );
    },

    // 9. Lin : gerbe souple de tiges fines couronnées de 6 fleurs bleu céleste
    flax: () =>
        mound() +
        L('M32 56 Q22 40 16 25 M32 56 Q26 38 24 18 M32 56 L32 14 M32 56 Q38 38 40 18 M32 56 Q42 40 48 25 M32 56 Q30 42 29 29', 1.9, '#5aa240') +
        leaf(24, 44, 11, -140, '#62b246', 0.14) +
        leaf(40, 44, 11, -40, '#62b246', 0.14) +
        leaf(28, 36, 10, -135, '#78c658', 0.14) +
        leaf(36, 36, 10, -45, '#78c658', 0.14) +
        starFlower(16, 24, '#6eb8f6', '#f4dc58', 4.2) +
        starFlower(24, 17, '#82c8fa', '#f4dc58', 4.4) +
        starFlower(32, 13, '#6eb8f6', '#f4dc58', 4.8) +
        starFlower(40, 17, '#82c8fa', '#f4dc58', 4.4) +
        starFlower(48, 24, '#6eb8f6', '#f4dc58', 4.2) +
        starFlower(31, 27, '#9ad4fc', '#f4dc58', 3.8),

    // 10. Patate douce : tapis de feuilles en cœur et 3 beaux tubercules cuivrés-rosés dans la butte
    sweetPotato: () => {
        const heart = (x, y, s, rot, c) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M0 6 C-8.5 0 -8.5 -7.5 -3 -7.5 C-1 -7.5 0 -5 0 -4 C0 -5 1 -7.5 3 -7.5 C8.5 -7.5 8.5 0 0 6Z', c, 1.8 / s) +
            L('M0 5 L0 -3', 1 / s, '#2c6822') +
            `</g>`;
        const tub = (x, y, rot, s = 1) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M-10 0 C-9 -5.5 -2 -6.5 5 -5 C10 -3.5 11 2 7 4.5 C1 6.5 -7 5.5 -10 0Z', '#c44c3c', 1.8) +
            F('M-6 2 Q1 5.8 7 3.8 Q9 1 7 -2 Q4 3 -6 2Z', '#8e2820', 0.5) +
            HL(-3, -2.5, 2.8, 1.1, -10, 0.48) +
            `</g>`;
        return (
            L('M10 50 Q22 38 32 42 Q44 46 54 38', 2.2, '#6c4462') +
            heart(15, 42, 0.95, -35, '#429636') +
            heart(49, 41, 0.95, 35, '#429636') +
            heart(24, 34, 1.05, -18, '#5cb244') +
            heart(40, 34, 1.05, 18, '#5cb244') +
            heart(32, 31, 1.08, 0, '#74c852') +
            mound() +
            tub(21, 50, -14, 0.96) +
            tub(43, 50, 16, 0.94) +
            tub(32, 53, 4, 0.9)
        );
    },

    // 11. Manioc : tige tropicale à feuilles palmées et éventail de racines brunes au pied
    cassava: () => {
        const palm = (x, y, s, rot, c) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            [-140, -115, -90, -65, -40].map(a => leaf(0, 0, 13, a, c, 0.2)).join('') +
            `</g>`;
        const root = (x, y, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P('M-11 0 C-9 -4.5 2 -4.5 10 -2.5 C12 -1 12 1.5 10 2.5 C2 4.5 -9 4.5 -11 0Z', '#94623c', 1.8) +
            L('M-6 -1 L6 -0.5 M-4 1.8 L5 1.5', 0.9, '#5e3a1e') +
            HL(-3, -1.8, 3, 0.8, 0, 0.32) +
            `</g>`;
        return (
            stem('M32 52 L32 22 M32 36 L22 28 M32 34 L42 26', '#8a6842', 2.8) +
            palm(21, 28, 0.95, -24, '#429638') +
            palm(43, 26, 0.95, 24, '#429638') +
            palm(32, 22, 1.08, 0, '#5cb244') +
            mound() +
            root(21, 51, 20) +
            root(43, 51, -20) +
            root(32, 54, -4)
        );
    },

    // 12. Gingembre : tiges tropicales élancées, fleur torche rosée et gros rhizome doré au pied
    ginger: () =>
        stem('M24 52 Q21 36 18 20 M32 52 L32 15 M40 52 Q43 36 46 21', '#4c9638', 2.2) +
        leaf(21, 38, 14, -150, '#469634', 0.22) +
        leaf(19, 28, 13, -145, '#62b644', 0.22) +
        leaf(43, 38, 14, -30, '#469634', 0.22) +
        leaf(45, 28, 13, -35, '#62b644', 0.22) +
        leaf(32, 32, 14, -150, '#58aa3e', 0.22) +
        leaf(32, 26, 14, -30, '#72c450', 0.22) +
        // bourgeon floral rose de gingembre
        E(32, 15, 3.6, 5.8, '#e85a6c', 0, 1.6) +
        L('M29.5 14 Q32 16 34.5 14 M30 11.5 Q32 13 34 11.5', 0.9, '#b0283c') +
        mound() +
        P('M17 51 C17 45 24 44 27 47 C29 42 36 42 38 47 C42 44 48 46 47 51 C47 55 41 56 37 54 C33 56.5 26 55.5 23 54 C19 55 17 53.5 17 51Z', '#e4be7e', 1.9) +
        L('M23 49 Q26 50.5 29 49 M36 50 Q39 51.5 42 50', 1, '#a87e42') +
        HL(25, 47.5, 2.8, 1.1, -8, 0.5),

    // 13. Poireaux : trio de fûts blanc-ivoire bien charnus épanouis en feuilles bleu-vert
    leek: () => {
        const stalk = (x, s, rot) =>
            `<g transform="translate(${x} 52) rotate(${rot}) scale(${s})">` +
            leaf(0, -16, 21, -118, '#3f8c44', 0.16) +
            leaf(0, -16, 23, -90, '#58a852', 0.15) +
            leaf(0, -16, 21, -62, '#3f8c44', 0.16) +
            P('M-4.2 3 L-3.6 -18 Q0 -20 3.6 -18 L4.2 3 Q0 5 -4.2 3Z', '#f6f2e4', 1.8) +
            F('M-3.4 -18 Q0 -20 3.4 -18 L3.2 -8 Q0 -6 -3.2 -8Z', '#8ec46a', 0.72) +
            HL(-1.6, -6, 0.9, 5.5, 0, 0.55) +
            `</g>`;
        return stalk(21, 0.88, -10) + stalk(43, 0.88, 10) + stalk(32, 1.02, 0) + mound();
    },

    // 14. Basilic : buisson touffu aux larges feuilles bombées vert brillant et épis fleuris blancs
    basil: () => {
        const bLeaf = (x, y, s, rot, c) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M0 6 C-8.5 3 -9 -7 -3 -11 C0 -13 0 -13 3 -11 C9 -7 8.5 3 0 6Z', c, 1.8) +
            L('M0 5 L0 -9 M0 -1 L-4 -5 M0 -1 L4 -5', 1, '#266620') +
            HL(-2.8, -5.5, 1.5, 2.8, 16, 0.35) +
            `</g>`;
        return (
            mound() +
            stem('M32 55 L32 16', '#3d882e', 2.4) +
            bLeaf(19, 46, 0.95, -48, '#368c32') +
            bLeaf(45, 46, 0.95, 48, '#368c32') +
            bLeaf(21, 35, 0.95, -36, '#48a43e') +
            bLeaf(43, 35, 0.95, 36, '#48a43e') +
            bLeaf(25, 25, 0.85, -24, '#5ebc4c') +
            bLeaf(39, 25, 0.85, 24, '#5ebc4c') +
            bLeaf(32, 41, 0.98, 0, '#52ae44') +
            bLeaf(32, 29, 0.88, 0, '#6ec858') +
            // petites fleurs blanches au sommet
            FC(32, 15, 2, '#fffaf0') +
            FC(29.5, 18, 1.6, '#fffaf0') +
            FC(34.5, 18, 1.6, '#fffaf0') +
            C(32, 15, 2, 'none', 1.1)
        );
    },

    // 15. Lentilles : buisson léger à feuillage penné, petites fleurs lilas et gousses plates dorées
    lentil: () => {
        const pod = (x, y, rot) => E(x, y, 2.8, 4.4, '#c8b454', rot, 1.4) + FC(x - 0.6, y - 1.2, 0.8, '#efe29a', 0.8);
        return (
            mound() +
            stem('M32 55 Q24 42 19 26 M32 55 L32 20 M32 55 Q40 42 45 26', '#4a9436', 2) +
            leaf(21, 44, 11, -155, '#4c9c38', 0.34) +
            leaf(43, 44, 11, -25, '#4c9c38', 0.34) +
            leaf(23, 33, 11, -148, '#62b646', 0.34) +
            leaf(41, 33, 11, -32, '#62b646', 0.34) +
            leaf(32, 26, 11, -135, '#72c454', 0.34) +
            leaf(32, 26, 11, -45, '#72c454', 0.34) +
            pod(20, 39, -22) +
            pod(27, 44, -8) +
            pod(37, 44, 10) +
            pod(44, 39, 22) +
            pod(32, 34, 4) +
            blossom(19, 24, '#e4d4fa', '#f4c838', 1.6) +
            blossom(32, 18, '#e4d4fa', '#f4c838', 1.7) +
            blossom(45, 24, '#e4d4fa', '#f4c838', 1.6)
        );
    },

    // 16. Moutarde : rosette basale et grappes aériennes de fleurs jaune d'or
    mustard: () =>
        mound() +
        leaf(20, 50, 16, -152, '#3e8e2e', 0.42) +
        leaf(44, 50, 16, -28, '#3e8e2e', 0.42) +
        leaf(27, 46, 15, -125, '#58ae3e', 0.4) +
        leaf(37, 46, 15, -55, '#58ae3e', 0.4) +
        stem('M32 52 Q23 36 20 20 M32 52 L32 14 M32 52 Q41 36 44 20', '#4c9634', 2) +
        blossom(20, 20, '#ffd838', '#d48610', 2.4) +
        blossom(24, 29, '#ffe252', '#d48610', 2) +
        blossom(32, 14, '#ffd838', '#d48610', 2.6) +
        blossom(32, 24, '#ffe252', '#d48610', 2.2) +
        blossom(44, 20, '#ffd838', '#d48610', 2.4) +
        blossom(40, 29, '#ffe252', '#d48610', 2),

    // 17. Asperges : bouquet serré de 5 turions vert-violet aux écailles nettes
    asparagus: () =>
        spear(18, 54, 30, -8) +
        spear(46, 54, 30, 8) +
        spear(25, 54, 37, -4) +
        spear(39, 54, 37, 4) +
        spear(32, 54, 42, 0) +
        mound(),

    // 18. Artichaut : rosette de feuilles argentées portant 2 gros artichauts écailleux à pointes violettes
    artichoke: () =>
        mound() +
        leaf(18, 52, 22, -150, '#5a8e62', 0.34) +
        leaf(46, 52, 22, -30, '#5a8e62', 0.34) +
        leaf(24, 48, 22, -126, '#76aa78', 0.34) +
        leaf(40, 48, 22, -54, '#76aa78', 0.34) +
        stem('M32 54 Q26 42 25 32 M32 54 Q40 42 42 36', '#568c58', 2.8) +
        globeArtichoke(43, 35, 0.78, 16) +
        globeArtichoke(27, 29, 1.06, -8),

    // 19. Framboises : tiges arquées feuillues, fleurs blanches et 5 framboises rubis-rose
    raspberry: () =>
        mound() +
        stem('M32 56 Q20 40 18 22 M32 56 Q44 40 46 22 M32 56 L32 18', '#6e482c', 2.2) +
        leaf(20, 42, 14, -155, '#429434', 0.46) +
        leaf(44, 42, 14, -25, '#429434', 0.46) +
        leaf(24, 28, 14, -140, '#5ab042', 0.46) +
        leaf(40, 28, 14, -40, '#5ab042', 0.46) +
        leaf(32, 22, 13, -90, '#6ec450', 0.44) +
        blossom(24, 20, '#fffaf0', '#f4c838', 1.7) +
        blossom(40, 20, '#fffaf0', '#f4c838', 1.7) +
        brambleBerry(18, 35, '#df2c56', '#ff94b0', 0.95) +
        brambleBerry(46, 35, '#df2c56', '#ff94b0', 0.95) +
        brambleBerry(29, 32, '#e83862', '#ffa4bc', 1.02) +
        brambleBerry(36, 42, '#df2c56', '#ff94b0', 0.92) +
        brambleBerry(25, 45, '#e83862', '#ffa4bc', 0.88),

    // 20. Piment d'Espelette : buisson vigoureux garni de 5 piments rouge carmin galbés
    espelette: () =>
        mound() +
        stem('M32 55 L32 22 M32 42 L19 32 M32 40 L45 31', '#428e2e', 2.2) +
        leaf(20, 44, 15, -155, '#3c8c2e', 0.42) +
        leaf(44, 44, 15, -25, '#3c8c2e', 0.42) +
        leaf(24, 30, 15, -135, '#54aa3c', 0.42) +
        leaf(40, 30, 15, -45, '#54aa3c', 0.42) +
        leaf(32, 22, 14, -90, '#6cc24e', 0.4) +
        chili(18, 39, 18, '#d82222', '#ff8078', 0.95) +
        chili(46, 39, -18, '#d82222', '#ff8078', 0.95) +
        chili(27, 45, 8, '#e62c28', '#ff9088', 0.92) +
        chili(37, 45, -8, '#e62c28', '#ff9088', 0.92) +
        chili(32, 32, 4, '#d82222', '#ff8078', 0.96),

    // 21. Fèves : tiges robustes à feuilles ovales, fleurs bicolores et 4 grosses cosses charnues
    favaBean: () => {
        const fPod = (x, y, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P('M-3.2 -9 C-5.5 -2 -5 6 0 10 C5 6 5.5 -2 3.2 -9 Q0 -11 -3.2 -9Z', '#5eb240', 1.7) +
            FC(0, -4, 1.8, '#a8e478', 0.85) +
            FC(0, 1, 1.9, '#a8e478', 0.85) +
            FC(0, 5.8, 1.6, '#a8e478', 0.85) +
            `</g>`;
        return (
            mound() +
            stem('M24 55 L24 16 M40 55 L40 18', '#489036', 2.6) +
            leaf(24, 44, 13, -150, '#4e9c42', 0.48) +
            leaf(40, 44, 13, -30, '#4e9c42', 0.48) +
            leaf(24, 28, 13, -145, '#64b252', 0.48) +
            leaf(40, 28, 13, -35, '#64b252', 0.48) +
            fPod(18, 37, -18) +
            fPod(31, 41, 12) +
            fPod(46, 37, 18) +
            fPod(33, 27, -10) +
            blossom(24, 16, '#fffaf0', '#3a2618', 1.8) +
            blossom(40, 18, '#fffaf0', '#3a2618', 1.8)
        );
    },

    // 22. Échalotes : grappe serrée de 4 bulbes cuivré-rose aux fines tiges vertes
    shallot: () =>
        leaf(20, 44, 24, -110, '#4c9c38', 0.1) +
        leaf(28, 42, 28, -96, '#62b646', 0.1) +
        leaf(36, 42, 28, -84, '#62b646', 0.1) +
        leaf(44, 44, 24, -70, '#4c9c38', 0.1) +
        shallotBulb(18, 49, 0.84, -14) +
        shallotBulb(46, 49, 0.84, 14) +
        shallotBulb(27, 46, 0.96, -6) +
        shallotBulb(37, 46, 0.94, 6) +
        mound(),

    // 23. Brocoli : larges feuilles bleu-vert entourant un dôme généreux de fleurettes vert profond
    broccoli: () =>
        mound() +
        leaf(18, 50, 18, -155, '#468a5c', 0.46) +
        leaf(46, 50, 18, -25, '#468a5c', 0.46) +
        leaf(24, 48, 16, -125, '#5ca470', 0.44) +
        leaf(40, 48, 16, -55, '#5ca470', 0.44) +
        R(27.5, 38, 9, 15, 3, '#72b858', 1.9) +
        // couronne grumeleuse de brocoli vert profond
        C(21, 35, 8.2, '#2e7e34', 1.9) +
        C(43, 35, 8.2, '#2e7e34', 1.9) +
        C(32, 30, 10.5, '#3a943c', 2) +
        FE(27, 26, 4.5, 2.8, '#5eb854', 0.65, -18) +
        FC(20, 33, 1.3, '#5eb854', 0.8) +
        FC(31, 29, 1.5, '#68c45c', 0.8) +
        FC(36, 31, 1.4, '#246628', 0.7) +
        FC(42, 34, 1.3, '#5eb854', 0.75),

    // 24. Chou-fleur : grandes feuilles vert pâle enveloppant une belle pomme crème-ivoire grumeleuse
    cauliflower: () =>
        mound() +
        leaf(17, 50, 20, -155, '#4fa046', 0.46) +
        leaf(47, 50, 20, -25, '#4fa046', 0.46) +
        leaf(24, 46, 19, -125, '#68ba58', 0.44) +
        leaf(40, 46, 19, -55, '#68ba58', 0.44) +
        // pomme ivoire rebondie de chou-fleur
        C(23, 41, 7.6, '#f6f0dc', 1.9) +
        C(41, 41, 7.6, '#f6f0dc', 1.9) +
        C(32, 37, 10, '#fffaf0', 2) +
        F('M21 44 C26 49 38 49 43 44 C41 47 23 47 21 44Z', '#dcd0b4', 0.65) +
        L('M27 36 Q30 33 33 36 M34 39 Q37 36 39 39 M24 41 Q27 38 29 41', 1.2, '#c8ba98') +
        HL(28, 33, 3.2, 1.6, -20, 0.65),

    // 25. Chicorée : rosette basale dentelée et tiges ramifiées couvertes de 4 fleurs bleu azur
    chicory: () =>
        mound() +
        leaf(20, 52, 16, -155, '#3c882e', 0.36) +
        leaf(44, 52, 16, -25, '#3c882e', 0.36) +
        leaf(27, 50, 14, -125, '#54a43e', 0.34) +
        leaf(37, 50, 14, -55, '#54a43e', 0.34) +
        stem('M32 54 L32 16 M32 42 L20 28 M32 38 L44 26', '#4c9436', 2) +
        starFlower(32, 15, '#6ab8f8', '#f6dc58', 4.6) +
        starFlower(20, 27, '#7ec4fa', '#f6dc58', 4.2) +
        starFlower(44, 25, '#7ec4fa', '#f6dc58', 4.2) +
        starFlower(32, 31, '#94d0fc', '#f6dc58', 3.6),

    // 26. Pois chiche : plant buissonnant léger à feuilles fines, fleurs blanches et petites gousses renflées
    chickpea: () => {
        const cp = (x, y, rot) =>
            E(x, y, 3.6, 4.8, '#c8c468', rot, 1.5) + FC(x - 1, y - 1.2, 1, '#f0ec9c', 0.8);
        return (
            mound() +
            stem('M32 55 L32 20 M32 44 L19 31 M32 42 L45 30', '#4c9434', 2) +
            leaf(19, 32, 11, -150, '#4c9c38', 0.38) +
            leaf(45, 30, 11, -30, '#4c9c38', 0.38) +
            leaf(25, 38, 11, -140, '#62b646', 0.38) +
            leaf(39, 38, 11, -40, '#62b646', 0.38) +
            leaf(32, 22, 11, -120, '#72c654', 0.38) +
            leaf(32, 22, 11, -60, '#72c654', 0.38) +
            cp(21, 44, -20) +
            cp(43, 44, 20) +
            cp(27, 33, -12) +
            cp(38, 34, 14) +
            cp(32, 46, 0) +
            blossom(23, 24, '#fffaf0', '#f4c838', 1.6) +
            blossom(41, 23, '#fffaf0', '#f4c838', 1.6)
        );
    },

    // 27. Mûres : roncier arqué fleuri rose pâle et 5 belles mûres noir-violet luisantes
    blackberry: () =>
        mound() +
        stem('M32 56 Q18 42 18 22 M32 56 Q46 42 46 22 M32 56 L32 18', '#5e3c24', 2.3) +
        leaf(19, 42, 14, -155, '#347c2e', 0.46) +
        leaf(45, 42, 14, -25, '#347c2e', 0.46) +
        leaf(24, 28, 14, -140, '#48983a', 0.46) +
        leaf(40, 28, 14, -40, '#48983a', 0.46) +
        blossom(24, 19, '#ffdce8', '#f4c838', 1.8) +
        blossom(41, 20, '#ffdce8', '#f4c838', 1.7) +
        brambleBerry(18, 35, '#2c1c3e', '#8868b8', 0.96) +
        brambleBerry(46, 35, '#2c1c3e', '#8868b8', 0.96) +
        brambleBerry(32, 28, '#38244e', '#9a78c8', 1.04) +
        brambleBerry(26, 44, '#2c1c3e', '#8868b8', 0.92) +
        brambleBerry(38, 44, '#2c1c3e', '#8868b8', 0.92),

    // 28. Cassis : arbuste touffu à feuilles lobées et grappes pendantes de baies noir brillant
    blackcurrant: () => {
        const cur = (x, y) => C(x, y, 2.7, '#221a32', 1.3) + FC(x - 0.8, y - 0.8, 0.8, '#9688c4', 0.85);
        return (
            mound() +
            L('M32 56 L32 36 M32 46 L20 32 M32 46 L44 32', 2.4, '#664226') +
            P('M12 44 C8 32 16 21 26 22 C29 15 37 15 40 22 C50 21 56 32 52 44 C48 50 40 50 32 48 C24 50 16 50 12 44Z', '#3c8c34', 2) +
            F('M14 44 C22 49 42 49 50 44 C52 37 48 30 44 27 C44 36 39 42 32 42 C24 42 18 41 14 44Z', '#246020', 0.5) +
            FE(24, 28, 7.5, 4.4, '#5eb248', 0.65, -14) +
            // trois grappes pendantes de cassis brillants
            L('M22 29 L20 42 M33 25 L32 42 M43 29 L44 42', 1.2, '#4a6828') +
            cur(20, 34) +
            cur(23, 37) +
            cur(19, 41) +
            cur(31, 30) +
            cur(34, 34) +
            cur(31, 38) +
            cur(34, 42) +
            cur(44, 34) +
            cur(41, 38) +
            cur(45, 41)
        );
    },

    // 29. Curcuma : grandes feuilles tropicales plissées, épi floral rose-crème et rhizomes safran au pied
    turmeric: () =>
        leaf(22, 48, 22, -146, '#388a36', 0.34) +
        leaf(42, 48, 22, -34, '#388a36', 0.34) +
        leaf(28, 46, 23, -118, '#50a642', 0.34) +
        leaf(36, 46, 23, -62, '#50a642', 0.34) +
        // épi floral lotus du curcuma (bractées crème et rose vif au sommet)
        P('M27 42 Q25 28 32 16 Q39 28 37 42Z', '#f6dce4', 1.8) +
        P('M28 28 Q32 14 36 28 Q32 24 28 28Z', '#eb6a94', 1.5) +
        P('M27 35 Q32 23 37 35 Q32 31 27 35Z', '#f29ab4', 1.4) +
        mound() +
        // rhizomes orange safran vifs
        E(24, 51, 7.4, 4.2, '#eb861e', -12, 1.8) +
        E(39, 51, 7.6, 4.4, '#f29824', 14, 1.8) +
        HL(22, 49.5, 2.2, 0.9, -12, 0.5) +
        HL(37, 49.5, 2.2, 0.9, 14, 0.5),

    // 30. Haricot rouge : buisson fourni chargé de 5 gousses carmin-bordeaux aux grains rouges
    redBean: () => {
        const rbPod = (x, y, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P('M-2.2 -8 Q-5.5 0 -1.5 8.5 Q2.5 10 3.8 5 Q5 -2 2 -8 Q0 -10 -2.2 -8Z', '#b8323e', 1.6) +
            FC(0, -4, 1.5, '#e86870', 0.8) +
            FC(0.5, 0.8, 1.6, '#e86870', 0.8) +
            FC(0.2, 5, 1.4, '#e86870', 0.8) +
            `</g>`;
        return (
            mound() +
            stem('M32 55 L32 20 M32 43 L19 31 M32 41 L45 30', '#4a9032', 2.2) +
            leaf(19, 32, 12, -155, '#469634', 0.46) +
            leaf(45, 30, 12, -25, '#469634', 0.46) +
            leaf(25, 24, 12, -135, '#5eb242', 0.46) +
            leaf(39, 24, 12, -45, '#5eb242', 0.46) +
            rbPod(19, 42, -18) +
            rbPod(45, 42, 18) +
            rbPod(27, 34, -10) +
            rbPod(38, 35, 12) +
            rbPod(32, 46, 4) +
            blossom(32, 17, '#ffdce4', '#f4c838', 1.7)
        );
    },

    // 31. Piment des îles : arbuste tropical garni de piments rouge, orange et jaune vif
    islandChili: () =>
        mound() +
        stem('M32 55 L32 22 M32 44 L19 34 M32 42 L45 33', '#428c2e', 2.2) +
        leaf(19, 44, 15, -155, '#388c30', 0.42) +
        leaf(45, 44, 15, -25, '#388c30', 0.42) +
        leaf(24, 30, 15, -135, '#52a83e', 0.42) +
        leaf(40, 30, 15, -45, '#52a83e', 0.42) +
        leaf(32, 23, 14, -90, '#6cc24e', 0.4) +
        chili(18, 37, 22, '#e82c24', '#ff9488', 0.86) +
        chili(46, 37, -22, '#f68a1e', '#ffd478', 0.86) +
        chili(26, 45, 10, '#f4c824', '#fff29c', 0.84) +
        chili(38, 45, -10, '#e82c24', '#ff9488', 0.84) +
        chili(32, 31, 0, '#f68a1e', '#ffd478', 0.9),

    // 32. Patchouli : buisson aromatique dentelé à nervures claires et épis floraux mauves
    patchouli: () => {
        const pLeaf = (x, y, s, rot, c) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M0 6 C-9 3 -10 -7 -4 -12 Q0 -15 4 -12 C10 -7 9 3 0 6Z', c, 1.8) +
            L('M0 5 L0 -10 M0 -1 L-4.5 -5 M0 -1 L4.5 -5', 1, '#84c472') +
            `</g>`;
        return (
            mound() +
            stem('M32 55 L32 16', '#467838', 2.2) +
            pLeaf(19, 47, 0.96, -44, '#3e8444') +
            pLeaf(45, 47, 0.96, 44, '#3e8444') +
            pLeaf(22, 36, 0.92, -32, '#529c52') +
            pLeaf(42, 36, 0.92, 32, '#529c52') +
            pLeaf(32, 42, 0.98, 0, '#4a944a') +
            pLeaf(32, 29, 0.88, 0, '#64b25e') +
            // épis floraux lilas-mauve au sommet
            C(32, 14, 2.6, '#b88ae0', 1.3) +
            C(29.5, 18, 2.2, '#c89cf0', 1.2) +
            C(34.5, 18, 2.2, '#c89cf0', 1.2) +
            FC(32, 13.5, 0.9, '#fff', 0.65)
        );
    },

    // 33. Wasabi : grandes feuilles en cœur vert intense et rhizome bosselé vert jade au pied
    wasabi: () => {
        const wLeaf = (x, y, s, rot, c) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M0 9 C-11 6 -12 -6 -6 -11 C-2 -14 0 -10 0 -8 C0 -10 2 -14 6 -11 C12 -6 11 6 0 9Z', c, 1.8) +
            L('M0 7 L0 -7 M0 1 L-5 -4 M0 1 L5 -4', 1.1, '#7ed268') +
            `</g>`;
        return (
            stem('M28 50 Q21 38 19 28 M36 50 Q43 38 45 28 M32 50 L32 23', '#4c9c3a', 2.4) +
            wLeaf(19, 27, 0.86, -24, '#368a36') +
            wLeaf(45, 27, 0.86, 24, '#368a36') +
            wLeaf(32, 22, 1, 0, '#4ca644') +
            // rhizome vert jade noueux caractéristique du wasabi
            P('M21 50 Q27 45 36 47 Q43 49 42 54 Q34 56 23 54 Q19 52.5 21 50Z', '#78ba48', 1.9) +
            L('M26 48 L26 54 M32 47.5 L32 54.5 M37.5 48.5 L37.5 54', 1.2, '#4a7c26') +
            HL(28, 49, 3, 1, -6, 0.45) +
            mound()
        );
    },

    // 34. Citronnelle : touffe dense de bulbes crème-vert et longues lames arquées parfumées
    lemongrass: () =>
        mound() +
        // longues lames arquées en fontaine
        P('M27 44 Q18 26 9 20 Q20 20 29 40Z', '#52a43c', 1.7) +
        P('M37 44 Q46 26 55 20 Q44 20 35 40Z', '#52a43c', 1.7) +
        P('M29 42 Q22 22 18 11 Q27 18 31 40Z', '#6ec04c', 1.7) +
        P('M35 42 Q42 22 46 11 Q37 18 33 40Z', '#6ec04c', 1.7) +
        P('M31 42 Q31 20 32 8 Q35 20 33 42Z', '#86d65e', 1.7) +
        // base renflée crème-vert des tiges de citronnelle
        E(26, 49, 3.6, 7.5, '#e8ecd2', -10, 1.7) +
        E(38, 49, 3.6, 7.5, '#e8ecd2', 10, 1.7) +
        E(32, 48, 4.2, 8.5, '#f2f4de', 0, 1.8) +
        L('M29 44 Q32 46 35 44 M29 48 Q32 50 35 48', 1, '#98b472'),

    // 35. Topinambour : grandes tiges fleuries de petits soleils d'or et tubercules noueux au pied
    topinambour: () =>
        stem('M26 52 Q22 36 21 20 M38 52 Q42 36 43 22 M32 52 L32 14', '#4e9634', 2.2) +
        leaf(22, 38, 13, -148, '#469634', 0.4) +
        leaf(42, 38, 13, -32, '#469634', 0.4) +
        leaf(27, 29, 12, -135, '#5cb242', 0.4) +
        leaf(37, 29, 12, -45, '#5cb242', 0.4) +
        starFlower(21, 19, '#ffd238', '#8a5422', 4.6) +
        starFlower(43, 21, '#ffd238', '#8a5422', 4.4) +
        starFlower(32, 13, '#ffdc4c', '#8a5422', 5.2) +
        mound() +
        // tubercules beiges-rosés noueux
        E(23, 51, 6.8, 4.6, '#d6b494', -14, 1.8) +
        E(40, 51, 7.2, 4.8, '#c89e82', 12, 1.8) +
        E(32, 53.5, 6, 4, '#e0c0a2', 4, 1.7) +
        HL(21, 49.5, 2, 1, -14, 0.5),
});
