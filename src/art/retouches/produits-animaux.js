// Refonte de 36 produits animaliers : 9 œufs en nid, 11 laines/plumes/soies, miels/laits/truffe/bois et 6 coupes classiques.
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, items } from '../kit.js';

// --- Aides partagées : nid de paille, pelote texturée, flocon soyeux, œuf ombré ---
const strawNest = (cy = 50, rx = 20) =>
    SHADOW(32, cy + 7, rx + 2, 3) +
    E(32, cy, rx, 7.5, '#cfa04e', 0, 2) +
    F(`M${32 - rx + 2} ${cy + 1} Q32 ${cy + 10} ${32 + rx - 2} ${cy + 1} Q32 ${cy + 5.5} ${32 - rx + 2} ${cy + 1}Z`, '#a27428', 0.7) +
    L(
        `M${32 - rx + 4} ${cy - 1} Q32 ${cy + 4} ${32 + rx - 4} ${cy - 1} M${32 - rx + 7} ${cy + 3} Q32 ${cy + 6} ${32 + rx - 7} ${cy + 3} M${32 - rx + 1} ${cy - 3} L${32 - rx + 7} ${cy - 5} M${32 + rx - 1} ${cy - 3} L${32 + rx - 7} ${cy - 5}`,
        1.2,
        '#8a5e1e',
    );

const eggShape = (cx, cy, rx, ry, col, shade, spots = [], rot = 0) =>
    `<g transform="translate(${cx} ${cy}) rotate(${rot})">` +
    P(
        `M0 ${-ry} C${rx * 0.72} ${-ry} ${rx} ${-ry * 0.1} ${rx} ${ry * 0.25} C${rx} ${ry * 0.82} ${rx * 0.52} ${ry} 0 ${ry} C${-rx * 0.52} ${ry} ${-rx} ${ry * 0.82} ${-rx} ${ry * 0.25} C${-rx} ${-ry * 0.1} ${-rx * 0.72} ${-ry} 0 ${-ry}Z`,
        col,
        2,
    ) +
    F(
        `M${rx * 0.2} ${-ry * 0.88} C${rx * 0.85} ${-ry * 0.5} ${rx * 0.98} ${ry * 0.5} ${rx * 0.15} ${ry * 0.94} C${rx * 0.55} ${ry * 0.55} ${rx * 0.55} ${-ry * 0.35} ${rx * 0.2} ${-ry * 0.88}Z`,
        shade,
        0.55,
    ) +
    spots.map(([sx, sy, sr, sc]) => FC(sx, sy, sr, sc, 0.78)).join('') +
    HL(-rx * 0.34, -ry * 0.32, rx * 0.24, ry * 0.24, -18, 0.58) +
    `</g>`;

const yarnBall = (col, shade, hi, strand = '#8a7a6a') =>
    SHADOW(32, 57, 20, 3) +
    // brin qui s'échappe avec grâce
    L('M42 48 Q51 54 57 48 Q61 44 57 40', 3.4, '#3a2618') +
    L('M42 48 Q51 54 57 48 Q61 44 57 40', 1.8, col) +
    C(32, 33, 19.5, col, 2.2) +
    F('M37 15 A19.5 19.5 0 0 1 17 46 C27 50 42 44 46 31 C47 24 43 18 37 15Z', shade, 0.52) +
    // faisceaux de fils croisés en volume
    L(
        'M16 25 Q30 19 46 28 M14 34 Q30 28 48 36 M17 43 Q31 38 45 44 M22 16 Q32 32 23 50 M34 14 Q42 32 33 51 M42 18 Q48 31 41 47',
        1.4,
        strand,
    ) +
    HL(24, 23, 5.5, 2.8, -28, 0.45) +
    FE(24, 24, 5, 2.4, hi, 0.38, -28);

const fleeceCloud = (col, shade, curl) =>
    SHADOW(32, 57, 21, 3) +
    P(
        'M15 44 C9 42 8 32 15 28 C14 19 23 14 30 18 C34 11 46 13 48 22 C56 23 58 34 51 40 C52 48 42 52 35 48 C29 53 16 51 15 44Z',
        col,
        2.1,
    ) +
    F('M17 44 C24 50 41 50 49 41 C53 36 53 28 48 25 C49 34 42 41 32 42 C24 43 19 42 17 44Z', shade, 0.55) +
    L('M22 27 Q26 23 29 27 M36 24 Q40 20 43 25 M24 38 Q29 34 33 38 M38 36 Q43 32 46 36', 1.3, curl) +
    HL(25, 22, 5.2, 2.4, -20, 0.55);

const parchment = () =>
    SHADOW(32, 56, 23, 3) +
    P('M8 48 L15 39 L51 39 L56 49 L49 54 L13 54Z', '#f7edd8', 2) +
    F('M13 54 L49 54 L54 49 L11 49Z', '#e2d0b0', 0.65);

const herbSprig = (x, y) =>
    L(`M${x} ${y} Q${x + 5} ${y - 4} ${x + 11} ${y - 7}`, 1.4, '#387426') +
    FE(x + 4, y - 3, 2.6, 1.1, '#58a83e', 0.95, -50) +
    FE(x + 7, y - 5, 2.6, 1.1, '#6ec04e', 0.95, -20) +
    FE(x + 9, y - 3, 2.4, 1.1, '#4c9634', 0.95, 20);

Object.assign(items, {
    // =============== 9 ŒUFS EN NID / PLUMES ===============
    egg: () =>
        strawNest(48, 20) +
        eggShape(25, 36, 10, 13.5, '#f6e2c4', '#d8b68a', [], -12) +
        eggShape(39, 38, 10.5, 14, '#fff8eb', '#e2d0b4', [], 10),

    gooseEgg: () =>
        SHADOW(32, 57, 20, 3) +
        // coussin de duvet blanc d'oie
        P('M12 49 C10 43 18 40 26 42 C32 38 42 40 48 43 C54 44 54 52 46 54 C36 56 18 56 12 49Z', '#eef2f8', 1.8) +
        eggShape(32, 32, 14.5, 19.5, '#fffdf8', '#dce0e8', [
            [-5, 6, 1.1, '#c8ccd4'],
            [6, -3, 0.9, '#c8ccd4'],
        ]),

    turkeyEgg: () =>
        strawNest(49, 19) +
        eggShape(32, 34, 13.5, 17.5, '#f2e2c8', '#d4b892', [
            [-5, -4, 1.4, '#a66238'],
            [4, -7, 1.2, '#b87242'],
            [6, 3, 1.5, '#9e5830'],
            [-3, 6, 1.3, '#a66238'],
            [1, 0, 1.1, '#b87242'],
            [-7, 2, 1, '#9e5830'],
        ]),

    ptarmiganEgg: () =>
        SHADOW(32, 57, 19, 3) +
        // nid de mousse nordique et lichen
        P('M12 49 C11 43 19 40 32 41 C45 40 53 43 52 49 C46 55 18 55 12 49Z', '#8aa67a', 1.9) +
        eggShape(32, 34, 12.5, 16.5, '#e8cfa0', '#c4a46e', [
            [-4, -5, 2.2, '#5a341c'],
            [5, -2, 2.4, '#4e2a16'],
            [-2, 4, 2, '#5a341c'],
            [3, 8, 1.8, '#6a3e22'],
            [-6, 3, 1.4, '#4e2a16'],
        ]),

    pigeonEgg: () =>
        strawNest(48, 19) +
        eggShape(25, 38, 8.8, 11.5, '#fffdf8', '#dde0e6', [], -14) +
        eggShape(39, 39, 8.8, 11.5, '#f8f6f0', '#d8dce2', [], 14),

    guineaEgg: () =>
        strawNest(49, 19) +
        eggShape(32, 34, 12.5, 17, '#dfb47a', '#b8884c', [
            [-4, -6, 0.9, '#7a4a22'],
            [3, -4, 0.9, '#7a4a22'],
            [-2, 1, 0.9, '#7a4a22'],
            [5, 2, 0.9, '#7a4a22'],
            [-5, 6, 0.9, '#7a4a22'],
            [2, 7, 0.9, '#7a4a22'],
            [0, -9, 0.8, '#7a4a22'],
        ]),

    pheasantEgg: () =>
        strawNest(49, 19) +
        eggShape(32, 34, 12.8, 16.8, '#989a64', '#727644', [
            [-4, -3, 1, '#585c32'],
            [4, 4, 1.1, '#585c32'],
        ]) +
        // petite plume cuivrée glissée dans le nid
        P('M43 48 Q54 42 57 34 Q50 38 44 45Z', '#c8722c', 1.4),

    ostrichEgg: () =>
        SHADOW(32, 58, 21, 3) +
        // sable chaud d'oasis
        E(32, 53, 21, 5.5, '#e2c48a', 0, 1.8) +
        eggShape(32, 31, 18.5, 23, '#f7f0dc', '#dcd0b2', [
            [-7, -6, 0.9, '#c8baa0'],
            [8, -2, 0.9, '#c8baa0'],
            [-4, 7, 0.9, '#c8baa0'],
            [6, 9, 0.9, '#c8baa0'],
            [1, -11, 0.9, '#c8baa0'],
        ]),

    silkieEgg: () =>
        SHADOW(32, 57, 19, 3) +
        P('M13 49 C11 43 20 40 32 41 C44 40 53 43 51 49 C45 55 19 55 13 49Z', '#fff6f0', 1.8) +
        eggShape(32, 34, 11.5, 15.5, '#fae8d8', '#dfc2a8') +
        P('M41 44 Q52 38 54 28 Q47 33 41 41Z', '#fff', 1.4),

    // =============== 11 LAINES, PLUMES, CRIN ET SOIES ===============
    wool: () => yarnBall('#f8f4ec', '#dcd4c4', '#ffffff', '#b2a692'),
    alpacaWool: () => yarnBall('#e4c694', '#be965c', '#f8e4bc', '#8c6434'),
    camelWool: () => yarnBall('#c68c4e', '#96622c', '#e4b278', '#6e441c'),
    qiviut: () => yarnBall('#665446', '#42342a', '#947e6c', '#2e221a'),

    angora: () => fleeceCloud('#fff6f8', '#e4d4dc', '#d2bcc6'),
    mohair: () => fleeceCloud('#f8f4e8', '#dcd4be', '#beb49a'),
    barbaryWool: () => fleeceCloud('#efe2c6', '#ccb690', '#a68e68'),

    royalFleece: () =>
        SHADOW(32, 57, 22, 3) +
        fleeceCloud('#fff8e6', '#e4cc92', '#c8a656') +
        // couronne dorée posée sur la toison royale
        P('M22 18 L24 8 L29 14 L32 7 L35 14 L40 8 L42 18Z', '#f6c838', 1.8) +
        FC(32, 13.5, 1.4, '#e23a4a') +
        FC(26.5, 14.5, 1.1, '#4ca2e8') +
        FC(37.5, 14.5, 1.1, '#4ca2e8'),

    feather: () =>
        SHADOW(32, 57, 16, 2.5) +
        P('M16 52 C17 34 28 16 48 8 C50 22 42 40 24 48 L27 42 L21 44 C20 47 18 50 16 52Z', '#fffaf2', 2) +
        F('M23 47 C36 42 47 26 48 10 C42 26 34 39 23 47Z', '#dcd6cc', 0.65) +
        L('M14 55 Q28 32 47 10', 1.8, '#8a7a68') +
        L('M24 38 L20 33 M30 30 L26 24 M37 22 L33 17 M34 34 L40 32 M40 26 L45 24', 1, '#b8aea0'),

    peacockFeather: () =>
        SHADOW(32, 57, 16, 2.5) +
        L('M15 55 Q27 38 42 18', 2.2, '#4a7a42') +
        // barbules fines vert émeraude-turquoise
        L('M22 46 L16 40 M26 41 L19 35 M30 36 L23 30 M24 44 L31 44 M28 39 L35 38 M32 34 L39 33', 1.3, '#2fa888') +
        // ocelle majestueux irisé
        E(43, 19, 10, 12.5, '#1e9a8a', 26, 2) +
        E(43.5, 18.5, 6.8, 8.6, '#d8b42c', 26, 1.4) +
        E(44, 18, 4.2, 5.4, '#2458b8', 26, 1.2) +
        E(44.2, 18.2, 2.2, 3, '#1a2048', 26, 0) +
        FC(42.8, 16.5, 1, '#fff', 0.8),

    silkieFeather: () =>
        SHADOW(32, 57, 16, 2.5) +
        P('M17 51 C15 36 24 18 46 10 C49 23 44 39 27 48 C23 50 19 51 17 51Z', '#fffdf8', 2) +
        F('M25 47 C38 41 47 26 46 12 C41 28 34 39 25 47Z', '#e4eaf4', 0.65) +
        L('M15 54 Q28 33 45 12', 1.6, '#c8bfb2') +
        L('M24 38 Q19 32 22 27 M30 29 Q26 23 29 18 M36 33 Q43 32 44 26', 1.1, '#d8d0c4'),

    horsehair: () =>
        SHADOW(32, 57, 17, 2.8) +
        P('M21 16 C17 28 16 44 19 54 L28 53 C28 42 29 30 31 20Z', '#5a361e', 2) +
        P('M33 20 C35 30 36 42 36 53 L45 54 C48 44 47 28 43 16Z', '#6e4426', 2) +
        P('M26 16 C25 28 25 42 27 54 L37 54 C39 42 39 28 38 16Z', '#7c4e2c', 2) +
        L('M23 22 Q22 36 23 51 M32 20 L32 52 M41 22 Q42 36 41 51', 1.1, '#a47044') +
        // ruban écarlate noué autour de l'écheveau de crin
        R(21, 14, 22, 6, 2.2, '#dc3434', 1.8) +
        P('M32 18 L24 26 L28 28 L32 21 L36 28 L40 26Z', '#dc3434', 1.5),

    silkThread: () =>
        SHADOW(32, 57, 17, 2.8) +
        L('M42 46 Q52 49 55 43 Q58 38 52 36', 2.4, '#f6f0e4') +
        // bobine de bois tourné garnie de fil de soie ivoire nacré
        R(21, 18, 22, 30, 3, '#faf4e8', 2) +
        F('M35 19 L42 19 L42 47 L35 47Z', '#dcd2be', 0.65) +
        L('M22 24 L42 24 M22 30 L42 30 M22 36 L42 36 M22 42 L42 42', 1.1, '#d2c6b0') +
        HL(26, 32, 2.2, 9, 0, 0.6) +
        R(16, 12, 32, 7, 2.5, '#a46c3a', 2) +
        R(16, 47, 32, 7, 2.5, '#a46c3a', 2),

    goldenSilk: () =>
        SHADOW(32, 57, 17, 2.8) +
        L('M42 46 Q52 49 55 43 Q58 38 52 36', 2.4, '#f6ca42') +
        R(21, 18, 22, 30, 3, '#f6c838', 2) +
        F('M35 19 L42 19 L42 47 L35 47Z', '#c89216', 0.6) +
        L('M22 24 L42 24 M22 30 L42 30 M22 36 L42 36 M22 42 L42 42', 1.1, '#d49a18') +
        HL(26, 32, 2.2, 9, 0, 0.58) +
        R(16, 12, 32, 7, 2.5, '#8a562a', 2) +
        R(16, 47, 32, 7, 2.5, '#8a562a', 2),

    // =============== TRUFFE, MIEL, CIRE, LAITS & BOIS ===============
    truffle: () =>
        SHADOW(32, 57, 21, 3) +
        // grosse truffe noire du Périgord bosselée en diamants
        P('M12 36 C10 22 21 15 32 16 C44 15 51 24 49 36 C47 47 39 51 28 50 C17 50 13 44 12 36Z', '#3a2c26', 2.1) +
        F('M36 18 C46 21 50 32 46 42 C41 48 31 50 23 48 C34 45 41 35 36 18Z', '#221814', 0.65) +
        // facettes pyramidales de la truffe
        L('M18 28 L23 25 L26 30 M28 22 L33 20 L35 25 M37 28 L42 26 L44 31 M20 38 L25 35 L28 40 M31 33 L36 31 L38 36', 1.2, '#5e4c42') +
        HL(22, 24, 3.6, 2, -25, 0.25) +
        // demi-truffe tranchée montrant le marbré précieux ivoire-cacao
        E(43, 45, 11, 8.5, '#3a2c26', -10, 2) +
        E(43, 45, 8.4, 6.2, '#62483c', -10, 1.2) +
        L('M37 44 Q42 42 46 46 M39 48 Q44 45 49 44 M42 41 Q44 46 43 49', 1.1, '#ebe0cc'),

    honey: () =>
        SHADOW(32, 57, 19, 3) +
        // cuillère à miel en bois posée de biais
        L('M42 26 L56 10', 2.6, '#9e6834') +
        E(55, 11, 4.2, 5.2, '#c88c48', 40, 1.6) +
        L('M53 9 L57 13 M51 11 L55 15', 1, '#8a5624') +
        // pot de miel galbé en verre lumineux
        P('M17 24 L45 24 Q49 34 47 47 Q45 54 31 54 Q17 54 15 47 Q13 34 17 24Z', '#f4a81e', 2.1) +
        F('M36 25 L44 25 Q47 36 45 47 Q43 52 34 53 Q39 43 36 25Z', '#cf7810', 0.55) +
        // étiquette alvéole dorée
        R(22, 33, 18, 13, 2.5, '#fff8e2', 1.5) +
        P('M31 36 L34.5 38 L34.5 41.5 L31 43.5 L27.5 41.5 L27.5 38Z', '#f4b422', 1.3) +
        // couvercle en tissu vichy noué d'une ficelle
        P('M16 22 Q18 14 31 14 Q44 14 46 22 Q41 25 36 23 Q31 26 26 23 Q21 25 16 22Z', '#e44236', 1.9) +
        L('M18 22 L44 22', 1.8, '#e8c474') +
        HL(21, 31, 2, 5.5, 8, 0.55),

    wax: () =>
        SHADOW(32, 56, 21, 3) +
        // pain de cire d'abeille doré en 2 disques empilés avec alvéoles
        E(32, 47, 19, 7, '#d4981c', 0, 2) +
        R(13, 39, 38, 8, 2, '#eab42c', 2) +
        E(32, 39, 19, 6.5, '#f6cc46', 0, 2) +
        R(18, 29, 28, 9, 2, '#f0bc32', 2) +
        E(32, 29, 14, 5.2, '#fae06c', 0, 2) +
        P('M29 27 L32 25.6 L35 27 L35 30 L32 31.4 L29 30Z', '#d4961a', 1.2) +
        HL(24, 28, 3.8, 1.4, -12, 0.55),

    milk: () =>
        SHADOW(32, 58, 15, 2.8) +
        // bouteille de lait fermier en verre avec collerette et bouchon vichy rouge
        P('M25 12 L39 12 L39 20 Q45 25 45 34 L45 53 Q45 56 32 56 Q19 56 19 53 L19 34 Q19 25 25 20Z', '#fffdf8', 2.1) +
        F('M36 22 Q43 26 44 35 L44 53 Q40 55 34 55 Q37 42 36 22Z', '#dce6ee', 0.65) +
        F('M21 26 L43 26 L43 31 L21 31Z', '#f4ebd4', 0.75) +
        // étiquette bleue et petite vache
        R(21, 34, 22, 14, 2, '#e8f2fa', 1.4) +
        E(32, 41, 6.5, 4.5, '#fff', 0, 1.3) +
        FC(30, 40, 1.7, '#3a2618') +
        FC(34.5, 42, 1.4, '#3a2618') +
        R(24, 8, 16, 5.5, 2, '#e23c36', 1.8) +
        HL(23.5, 36, 1.6, 8, 0, 0.65),

    whey: () =>
        SHADOW(32, 58, 14, 2.8) +
        P('M26 14 L38 14 L38 22 Q44 27 44 36 L44 52 Q44 56 32 56 Q20 56 20 52 L20 36 Q20 27 26 22Z', '#f4ebb8', 2.1) +
        F('M36 24 Q42 28 43 36 L43 52 Q39 55 34 55 Q37 42 36 24Z', '#dcd088', 0.6) +
        C(32, 41, 6.5, '#fffaf0', 1.4) +
        P('M32 37 Q35.5 41.5 32 45 Q28.5 41.5 32 37Z', '#e4c854', 1.2) +
        R(25, 9, 14, 5.5, 2, '#5aa442', 1.8) +
        HL(24, 36, 1.6, 7.5, 0, 0.6),

    royalJelly: () =>
        SHADOW(32, 57, 17, 2.8) +
        // précieux pot hexagonal de gelée royale à couvercle doré et couronne
        P('M18 22 L46 22 L49 32 L46 53 L18 53 L15 32Z', '#fff6d4', 2.1) +
        F('M36 23 L45 23 L48 32 L45 52 L35 52Z', '#e8d492', 0.55) +
        R(21, 31, 22, 15, 2, '#fffdf6', 1.4) +
        P('M26 42 L27.5 34 L30.5 38 L32 33.5 L33.5 38 L36.5 34 L38 42Z', '#f4bc28', 1.4) +
        R(17, 15, 30, 7.5, 2.5, '#f2b828', 2) +
        HL(21, 34, 1.8, 7, 0, 0.6),

    antler: () =>
        SHADOW(32, 57, 20, 2.8) +
        // grande ramure de renne arquée à 5 andouillers sculptés
        P(
            'M15 53 C14 40 19 29 27 23 C22 20 15 19 11 16 C12 12 18 13 24 16 C27 18 30 19 32 18 C36 13 43 10 51 11 C53 14 48 17 42 18 C46 19 52 21 54 24 C51 27 45 26 40 24 C43 28 45 33 44 37 C40 37 37 32 34 28 C28 33 24 42 23 53 Q19 56 15 53Z',
            '#e6d6b8',
            2,
        ) +
        F(
            'M21 53 C22 42 26 33 33 27 C37 31 40 35 43 36 C41 31 38 26 36 23 C42 24 48 26 52 24 C47 22 42 20 38 19 C43 17 48 15 51 12 C43 13 36 17 31 22 C24 28 20 39 19 53Z',
            '#b89c72',
            0.55,
        ) +
        L('M18 48 Q21 35 31 24 Q39 16 48 13', 1.2, '#fffaf0'),

    velvetAntler: () =>
        SHADOW(32, 57, 17, 2.8) +
        P('M21 54 Q24 40 31 28 Q26 21 20 18 Q21 13 26 15 Q31 19 34 24 Q38 15 44 10 Q48 13 44 19 Q39 25 36 32 Q32 42 28 54Z', '#9e6840', 2) +
        F('M26 53 Q30 42 35 31 Q40 23 45 16 Q38 24 33 33 Q28 43 24 53Z', '#6e4222', 0.58) +
        HL(29, 34, 2, 7, 22, 0.25),

    goatHorn: () =>
        SHADOW(32, 57, 17, 2.8) +
        P('M16 52 C14 34 24 14 47 11 C49 14 42 18 36 23 C28 31 26 42 26 53 Q21 55 16 52Z', '#d4c4a2', 2.1) +
        F('M23 53 C24 41 27 30 36 22 C41 18 46 15 47 12 C40 16 28 24 22 40 C20 46 21 51 23 53Z', '#9a8664', 0.58) +
        L('M17 44 Q21 46 25 45 M19 36 Q23 38 27 37 M23 28 Q27 30 31 29 M29 21 Q32 23 36 22', 1.3, '#7a684a') +
        HL(23, 34, 1.8, 6.5, 16, 0.45),

    // =============== 6 COUPES CLASSIQUES SUBLIMÉES ===============
    lard: () =>
        parchment() +
        P('M14 45 L18 31 L47 26 L50 40 L45 47 L16 49Z', '#d65252', 2) +
        // belles strates de gras nacré et maigre fumé
        P('M15 39 L48 33 L49 38 L16 44Z', '#f8ece0', 1.3) +
        P('M17 34 L47 28.5 L48 31.5 L17.5 37Z', '#f8ece0', 1.2) +
        P('M18 31 L47 26 L46 24 L17 29Z', '#9e5630', 1.5) +
        herbSprig(36, 29),

    beef: () =>
        parchment() +
        // belle entrecôte persillée sur papier boucher avec brin de romarin
        P('M14 43 C13 31 24 24 38 26 C49 27 52 36 47 44 C41 50 19 50 14 43Z', '#b82c2c', 2.1) +
        F('M17 44 C25 49 41 49 46 43 C48 39 48 35 45 33 C45 41 37 45 17 44Z', '#841818', 0.52) +
        // persillage nacré réaliste
        L('M22 33 Q28 31 32 36 Q36 33 42 35 M25 41 Q32 39 39 42 M30 29 Q33 34 31 41', 1.6, '#f6e4d4') +
        HL(24, 31, 4.2, 1.6, -16, 0.35) +
        herbSprig(35, 31),

    magret: () =>
        parchment() +
        P('M13 43 C14 31 24 25 36 26 C46 27 51 34 49 43 C44 49 18 49 13 43Z', '#b63038', 2.1) +
        // peau dorée quadrillée en losanges
        P('M16 34 C22 25 42 25 47 34 Q32 38 16 34Z', '#e4a448', 1.7) +
        L('M22 30 L28 35 M28 28 L35 35 M35 28 L41 34 M27 29 L21 34 M34 28 L28 35 M40 29 L35 35', 1.1, '#a6621c') +
        herbSprig(37, 29),

    turkeyFillet: () =>
        parchment() +
        P('M14 43 C14 31 25 25 38 27 C49 29 51 38 46 45 C39 50 19 49 14 43Z', '#f4c8be', 2) +
        F('M17 43 C25 48 39 48 45 43 C47 39 46 35 43 33 C43 40 35 44 17 43Z', '#d69c92', 0.55) +
        L('M22 34 Q31 31 41 35 M24 40 Q33 38 41 41', 1.1, '#e6aba0') +
        HL(26, 32, 4.5, 1.6, -12, 0.48) +
        herbSprig(36, 31),

    lambLeg: () =>
        parchment() +
        // os manchonné à droite
        R(41, 34, 12, 5.5, 2.5, '#f6f0e2', 1.8) +
        C(53, 35.5, 2.8, '#f6f0e2', 1.6) +
        C(53, 39, 2.8, '#f6f0e2', 1.6) +
        // gigot galbé rosé-rubis
        P('M13 42 C12 30 23 24 36 28 C43 31 45 38 42 43 C35 49 18 49 13 42Z', '#c83e42', 2.1) +
        F('M16 42 C24 48 36 48 41 42 C43 38 42 35 39 33 C39 40 32 44 16 42Z', '#942228', 0.5) +
        L('M21 35 Q28 32 34 37 M23 41 Q30 39 36 42', 1.4, '#f6e2d4') +
        HL(24, 31, 4, 1.6, -16, 0.35) +
        herbSprig(26, 29),

    chickenMeat: () =>
        parchment() +
        // beau poulet fermier doré-crème ficelé avec herbes
        E(30, 39, 14.5, 9.5, '#f4d2a2', -4, 2) +
        F('M18 42 C25 48 39 47 43 40 C44 37 43 34 40 32 C40 39 33 44 18 42Z', '#d4a266', 0.52) +
        E(41, 35, 6.2, 4.2, '#ecc28c', -25, 1.8) +
        R(45, 30, 6.5, 3.6, 1.6, '#fff8ec', 1.4) +
        L('M25 31 Q26 39 24 47 M34 31 Q35 39 33 47', 1.2, '#b8864a') +
        HL(26, 35, 4.5, 1.8, -14, 0.5) +
        herbSprig(16, 36),
});
