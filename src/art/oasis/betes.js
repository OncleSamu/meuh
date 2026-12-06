// 1.49 : les bêtes de l'oasis (le dromadaire, le zébu), leurs produits, l'enclos de la palmeraie, la noria,
// la caravane, le souk, la tempête de sable, et Yasmine l'herboriste. Animaux : cadre 80 × 80, ombre vers y = 72.
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, animals, items, ui, people, BLD, KINDS } from '../kit.js';
import { house2 } from '../buildings2.js';
import { scaffold, grey, greyD, subAny } from '../buildings.js';
import { eye } from '../animals.js';
import { milkB } from '../items2.js';
import { bust, face } from '../people.js';
import { palmFrond } from './oasis.js';

const O = '#3a2618';

// ======================= le dromadaire =======================
// sable doré, bosse laineuse, tapis berbère brodé, long cou en S, regard doux ; coat 1 = longue, 2 = frisée
const DR = '#deb070',
    DRD = '#b88244',
    DRL = '#f6d6a0';
animals.dromedary = (o = {}) => {
    const long = o.coat === 1,
        curly = o.coat === 2;
    const tuft = (pts, r = 3) => pts.map(([x, y]) => C(x, y, r, DRD, 1.4)).join('');
    const thin = (d, c) => L(d, 5.2, O) + L(d, 2.6, c);
    return (
        SHADOW(38, 74, 24, 3.2) +
        // quatre longues jambes fines articulées et coussinets plantaires larges
        thin('M22 45 Q19 56 21 70', '#a47238') +
        thin('M48 45 Q46 57 47 70', '#a47238') +
        thin('M30 46 Q32 57 31 70', DR) +
        thin('M56 44 Q58 57 56 70', DR) +
        // genoux doux et larges coussinets de sable
        E(21, 70.5, 3.6, 1.8, '#8a5a2c', 0, 1.6) +
        E(31, 70.5, 3.6, 1.8, '#9e6b38', 0, 1.6) +
        E(47, 70.5, 3.6, 1.8, '#8a5a2c', 0, 1.6) +
        E(56, 70.5, 3.6, 1.8, '#9e6b38', 0, 1.6) +
        // queue fine à touffe sable
        L('M17 34 Q12 40 13 48', 2.2, O) +
        P('M11 46 Q12 52 15.5 48Z', DRD, 1.4) +
        // long cou en S gracieux qui plonge puis se redresse
        P('M50 30 Q58 31 60 34 Q62 27 62 17 L70 18 Q72 32 67 42 Q61 49 53 45Z', DR, 2.4) +
        F('M57 42 Q63 45 67 39 Q65 44 60 45Z', DRD, 0.5) +
        // corps du dromadaire et sa grande bosse ronde laineuse
        P('M17 39 C15 30 22 29 26 26 C27 11 48 10 50 26 C53 29 60 30 60 38 C60 46 51 47 38 47 C24 47 18 46 17 39Z', DR, 2.4) +
        F('M20 42 Q35 48 53 44 Q58 41 59 37 Q51 43 37 43 Q25 43 20 42Z', DRD, 0.45) +
        // couverture berbère brodée grenat et or posée sur la bosse
        P('M26 24 Q38 19 50 24 L52 38 Q38 42 24 38Z', '#c43238', 1.8) +
        L('M27 29 Q38 26 49 29 M26 34 Q38 32 50 34', 1.4, '#f4c848') +
        [27, 33, 39, 45, 50].map(x => FC(x, 39.2, 1.2, '#f4c848')).join('') +
        HL(35, 16, 4.4, 2, -25, 0.45) +
        (long
            ? tuft(
                  [
                      [31, 14],
                      [37, 10],
                      [43, 10.5],
                      [47, 15],
                      [63, 22],
                      [63.5, 28],
                  ],
                  3,
              )
            : '') +
        (curly
            ? [
                  [33, 18],
                  [40, 15],
                  [44, 21],
                  [24, 34],
                  [52, 34],
              ]
                  .map(([x, y]) => C(x, y, 2.4, 'none', 1.1))
                  .join('')
            : '') +
        // petite oreille ronde, tête allongée expressive et museau doux
        E(63.5, 11.4, 1.9, 2.6, DRD, -22, 1.4) +
        P('M61 17 C60 11 66 10 72 12 C76 14 80 17 78 21 C76 23 72 23 68 23 C63 22 61 20 61 17Z', DR, 2.2) +
        FE(74.8, 18.2, 3.8, 3.2, DRL, 0.92) +
        L('M71.5 21.2 Q75 21 78 19.6', 1.1, O) +
        L('M76 15.2 Q77.4 16 77 17.4', 1.1, O) +
        // regard doux à longs cils
        eye(67.2, 15.2) +
        P('M64.5 14.4 Q67.2 12.2 69.8 14.4 Q67.2 13.6 64.5 14.4Z', DR, 1.1) +
        FE(68.2, 18.6, 2, 1.1, '#ef9080', 0.4) +
        HL(66, 12.2, 2.4, 0.9, -10, 0.48)
    );
};

// ======================= le zébu =======================
// robe blanc-crème nacrée, bosse ronde sculptée, fanon souple, collier tissé et cornes en croissant ; horns 0..3
const ZB = '#ece6da',
    ZBD = '#b8afa0',
    ZBL = '#faf6ee';
animals.zebu = (o = {}) => {
    const h = o.horns || 0;
    const horn = d => L(d, 4.4, O) + L(d, 2.2, '#f2e4c2');
    const horns =
        h === 1
            ? FC(60, 22, 1.8, '#c8bfa8') + FC(68, 22, 1.8, '#c8bfa8')
            : h === 2
              ? horn('M60 24 Q51 17 49 7') + horn('M68 24 Q77 17 79 7')
              : h === 3
                ? horn('M60 24 Q49 20 51 9 Q53 5 58 7') + horn('M68 24 Q79 20 77 9 Q75 5 70 7')
                : horn('M60 24 Q53 17 56 10') + horn('M68 24 Q75 17 72 10');
    return (
        SHADOW(40, 74, 26, 3.6) +
        // pattes élégantes avec arrière-plan ombré et sabots sombres
        L('M23 55 L22 70 M49 56 L49 70', 6, O) +
        L('M23 55 L22 70 M49 56 L49 70', 3, ZBD) +
        L('M31 56 L31 70 M57 55 L57 70', 6.2, O) +
        L('M31 56 L31 70 M57 55 L57 70', 3.2, ZB) +
        L('M19.5 71 L25 71 M28.5 71 L34 71 M46.5 71 L52 71 M54.5 71 L60 71', 3.4, '#3a2c24') +
        // queue fine terminée par un toupet sombre
        L('M13 40 Q7 49 10 60', 2.4, O) +
        P('M7.5 58 Q10 66 13.5 59Z', '#5a4e44', 1.5) +
        // corps galbé blanc-crème et grande bosse ronde caractéristique sur le garrot
        P('M12 46 C11 33 21 31 36 31 C43 31 44 17 52 17 C60 17 61 29 63 36 C65 46 61 58 49 59 C36 60 24 60 16 56 C12 54 12 50 12 46Z', ZB, 2.4) +
        F('M16 52 Q30 60 52 58 Q60 54 62 47 Q50 56 35 56 Q22 56 16 52Z', ZBD, 0.45) +
        HL(52, 22, 3.6, 1.8, -15, 0.65) +
        HL(28, 37, 7, 2.2, -8, 0.45) +
        // fanon souple pendant sous la gorge + collier ocre et or d'apparat
        P('M53 39 Q50 51 56 59 Q61 53 63 42Z', ZBL, 2) +
        L('M53 42 Q59 46 63 43', 3.2, '#c84232') +
        C(58, 46.5, 2, '#f4c848', 1.2) +
        // grandes oreilles tombantes, cornes et tête noble (yeux exactement en [61, 32] et [68, 32] pour genes.js)
        P('M57 29 Q48 31 49 39 Q55 37 58 33Z', ZBD, 1.8) +
        P('M71 29 Q80 31 79 39 Q73 37 70 33Z', ZBD, 1.8) +
        horns +
        P('M56 26 Q64 20 72 26 Q76 36 70 44 Q64 47 59 42 Q55 35 56 26Z', ZB, 2.2) +
        E(65.5, 42, 6, 4.2, '#9a9086', 0, 1.8) +
        FC(63.6, 41.8, 1, O) +
        FC(67.4, 41.8, 1, O) +
        L('M63.5 44.6 Q65.5 45.8 67.5 44.6', 1.1, O) +
        eye(61, 32) +
        eye(68, 32)
    );
};

// ======================= le mouton barbarin =======================
// toison crème en nuage épais, tête et pattes fauves, grosse queue plate, cornes courbes ; coat 1 = longue, 2 = frisée ; horns 1 sans, 2 longues, 3 en lyre
const MB = '#f6eedc',
    MBD = '#dccba8',
    MBH = '#be763c',
    MBHD = '#8a4e22';
animals.barbarySheep = (o = {}) => {
    const long = o.coat === 1,
        curly = o.coat === 2;
    const h = o.horns || 0;
    const horn = d => L(d, 4.2, O) + L(d, 2, '#f0deb2');
    const horns =
        h === 1
            ? ''
            : h === 2
              ? horn('M58 30 Q49 24 51 15 Q56 11 60 15')
              : h === 3
                ? horn('M58 30 Q51 22 55 15 Q62 11 64 19 M66 28 Q73 21 75 15')
                : horn('M58 30 Q51 28 51 21 Q53 16 58 18 Q61 20 59 24');
    const fleece = [
        [22, 40],
        [30, 35.5],
        [39, 34.5],
        [47, 37],
        [53, 43],
        [20, 50],
        [29, 53],
        [40, 53],
        [49, 51],
        [36, 44],
    ];
    return (
        SHADOW(40, 74, 24, 3.4) +
        // pattes fauves avec arrière-plan ombré et sabots sombres
        L('M25 56 L25 70 M45 57 L45 70', 5.8, O) +
        L('M25 56 L25 70 M45 57 L45 70', 2.8, MBHD) +
        L('M32 57 L32 70 M52 56 L52 70', 6, O) +
        L('M32 57 L32 70 M52 56 L52 70', 3, MBH) +
        L('M22.5 71 L28 71 M29.5 71 L35 71 M42.5 71 L48 71 M49.5 71 L55 71', 3.2, '#322014') +
        // grosse queue plate caractéristique du mouton barbarin
        P('M18 42 Q7 44 7 56 Q8 65 15 64 Q22 62 21 54 Q21 48 23 45Z', MBD, 2.2) +
        F('M10 54 Q11 61 16 61 Q15 56 12 52Z', '#fff9ec', 0.6) +
        // toison épaisse en nuage sans coutures internes
        fleece.map(([x, y]) => C(x, y + (long ? 2.5 : 0), 7.8, MB, 2.4)).join('') +
        FE(36, 44 + (long ? 2.5 : 0), 15.5, 10, MB) +
        fleece.map(([x, y]) => FC(x, y + (long ? 2.5 : 0), 6.8, MB)).join('') +
        F('M21 53 Q35 60 50 53 Q44 58 34 58 Q25 57 21 53Z', MBD, 0.55) +
        (long ? L('M18 60 Q22 66 26 62 Q30 67 34 62 Q38 67 42 62 Q46 67 50 61', 2, MBD) : '') +
        (curly
            ? [
                  [26, 42],
                  [35, 39],
                  [44, 42],
                  [31, 49],
                  [42, 49],
              ]
                  .map(([x, y]) => C(x, y, 2.3, 'none', 1.1))
                  .join('')
            : L('M28 42 Q32 45 36 42 M38 47 Q42 50 46 47', 1.2, MBD)) +
        HL(30, 36, 6, 2, -10, 0.55) +
        // tête fauve allongée, oreille tombante, cornes, toupet de laine et œil doux en [65, 34]
        horns +
        P('M54 33 C56 24 65 24 71 29 C76 34 76 43 71 46 C65 48 58 45 55 39Z', MBH, 2.3) +
        FE(70, 42.2, 4.4, 3.2, MBHD, 0.55) +
        FC(72.6, 41.2, 0.95, O) +
        L('M69.5 44.6 Q71.8 45.8 74 44.2', 1.1, O) +
        P('M58 32 Q49 34 50 42 Q55 40 59 36Z', MBHD, 1.8) +
        C(60.5, 27.5, 3.2, MB, 1.6) +
        C(65, 26, 3.4, MB, 1.6) +
        FC(62.5, 27, 2.8, MB) +
        FE(66, 38, 2.2, 1.2, '#f08e7c', 0.4) +
        eye(65, 34)
    );
};

// ======================= les produits =======================
const yarn2 = (c, d) =>
    SHADOW(30, 58, 22, 3) +
    C(30, 34, 22, c) +
    L('M12 24 Q30 34 48 22 M10 34 Q30 46 52 32 M14 46 Q30 52 46 46 M20 14 Q16 34 22 54 M34 12 Q42 34 36 56', 1.4, d) +
    C(30, 34, 22, 'none') +
    L('M50 44 Q58 52 54 58 Q50 62 58 62', 1.8, d) +
    HL(20, 24, 4, 2, -30, 0.6);
Object.assign(items, {
    camelMilk: () => milkB('#c8945e', '#f6ead6', 'dromedary', '#fffaf0', 'jug'),
    zebuMilk: () => milkB('#8e877e', '#efece6', 'zebu', '#fffdf6'),
    camelWool: () => yarn2('#c8945e', '#8a5a2e'),
    barbaryWool: () => yarn2('#f4ead6', '#b8a07a'),
});

// ======================= l'oasis, suite =======================
const water = '#5aa9e6';
// l'enclos de la palmeraie : une palissade en palmes, un abreuvoir, un palmier
const iconEnclos = () =>
    SHADOW(32, 60, 28, 3) +
    E(32, 48, 28, 10, '#e8c690', 0, 2.2) +
    `<g transform="translate(46 44)">${L('M0 0 Q-1 -12 1 -22', 3.4)}${L('M0 0 Q-1 -12 1 -22', 1.6, '#a8834e')}${palmFrond(1, -22, 16, -165, '#5f9a3a', -0.4)}${palmFrond(1, -22, 16, -15, '#7cc04a', 0.4)}${palmFrond(1, -22, 13, -130, '#7cc04a', -0.3)}${palmFrond(1, -22, 13, -50, '#5f9a3a', 0.3)}${palmFrond(1, -22, 10, -92, '#7cc04a', 0.1)}</g>` +
    [8, 14, 20, 26, 32, 38, 44, 50, 56]
        .map(
            (x, k) =>
                L(`M${x} ${58 - Math.abs(k - 4) * 0.8} L${x} ${46 - Math.abs(k - 4) * 0.8}`, 3.6) +
                L(`M${x} ${58 - Math.abs(k - 4) * 0.8} L${x} ${46 - Math.abs(k - 4) * 0.8}`, 1.8, '#c8a46a'),
        )
        .join('') +
    L('M6 50 Q32 46 58 50 M6 55 Q32 51 58 55', 2, '#8b5a2b') +
    R(14, 36, 16, 6, 2, '#a8834e', 1.8) +
    E(22, 36.5, 7, 1.4, water, 0, 0);
// l'abreuvoir
const iconTrough = () =>
    SHADOW(32, 58, 26, 3) +
    P('M8 34 L56 34 L52 54 L12 54Z', '#c8945e', 2.4) +
    E(32, 34, 24, 4, '#a8784a', 0, 2.2) +
    E(32, 34.5, 21, 2.6, water, 0, 0) +
    FE(24, 34, 5, 0.8, '#fff', 0.6) +
    L('M14 42 L50 42 M16 48 L48 48', 1.2, '#8a5a2e');
// la noria : une grande roue à godets, un zébu qui tourne le manège
const iconNoria = () => {
    let o = SHADOW(32, 60, 28, 3) + E(32, 56, 28, 5, '#e8c690', 0, 2) + E(18, 55, 12, 3, water, 0, 1.4);
    // la roue
    o += C(18, 34, 16, 'none', 3) + C(18, 34, 16, 'none', 1.4).replace('stroke="#3a2618"', 'stroke="#c8945e"');
    for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        o += L(`M18 34 L${18 + 15 * Math.cos(a)} ${34 + 15 * Math.sin(a)}`, 1.8, '#8b5a2b');
        o += P(`M${18 + 16 * Math.cos(a) - 2.4} ${34 + 16 * Math.sin(a) - 2} l4.8 0 l-0.8 4 l-3.2 0Z`, '#a8693a', 1.2);
    }
    o += C(18, 34, 3, '#8b5a2b', 1.6);
    // l'arbre de transmission et le petit zébu
    o += L('M18 34 L44 30', 2.6, '#8b5a2b') + L('M44 22 L44 50', 3, '#8b5a2b');
    o += `<g transform="translate(36 30) scale(.36)">${animals.zebu()}</g>`;
    return o;
};
// la caravane : trois dromadaires à la file, chargés
const loaded = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${animals.dromedary()}` +
    R(24, 20, 22, 10, 3, '#c8453a', 2) +
    L('M28 20 L28 30 M35 20 L35 30 M42 20 L42 30', 1.2, '#ffd23f') +
    `</g>`;
const iconCaravan = () =>
    P('M0 60 Q20 52 40 56 Q54 58 64 54 L64 64 L0 64Z', '#e8c690', 2) +
    loaded(-4, 20, 0.36) +
    loaded(16, 22, 0.38) +
    loaded(36, 24, 0.4) +
    L('M14 38 L22 40 M34 40 L42 42', 1.2, '#8b5a2b');
// le souk : un étal sous un auvent, des sacs d'épices
const sack = (x, y, c) =>
    P(`M${x - 6} ${y + 10} Q${x - 7} ${y} ${x - 4} ${y - 2} L${x + 4} ${y - 2} Q${x + 7} ${y} ${x + 6} ${y + 10}Z`, '#e8d6aa', 1.8) +
    E(x, y - 1, 4.4, 1.8, c, 0, 1.2);
const iconSouk = () =>
    SHADOW(32, 60, 28, 3) +
    L('M8 22 L8 58 M56 22 L56 58', 3) +
    L('M8 22 L8 58 M56 22 L56 58', 1.4, '#c8945e') +
    [0, 1, 2, 3, 4, 5]
        .map(k => P(`M${6 + k * 9} 14 L${15 + k * 9} 14 L${15 + k * 9} 22 Q${10.5 + k * 9} 27 ${6 + k * 9} 22Z`, k % 2 ? '#2f4a8a' : '#e8a03a', 1.6))
        .join('') +
    P('M4 14 L60 14 L56 8 L8 8Z', '#c8453a', 2.2) +
    R(10, 44, 44, 14, 2, '#a8693a', 2) +
    sack(18, 38, '#e8701a') +
    sack(32, 36, '#c8302a') +
    sack(46, 38, '#d9b030') +
    FC(52, 30, 2.4, '#fff8e0', 0.9);
// la tempête de sable : un tourbillon ocre qui avance
const iconStorm = () =>
    P('M0 56 Q20 50 40 54 Q52 56 64 52 L64 64 L0 64Z', '#e8c690', 2) +
    P('M14 50 Q4 48 6 38 Q4 28 14 26 Q16 14 30 14 Q40 8 48 16 Q60 16 60 28 Q64 38 56 44 Q56 52 44 50 Q34 56 24 50 Q18 54 14 50Z', '#d9a868', 2.4) +
    F('M14 44 Q24 48 34 44 Q46 48 54 42 Q50 50 40 49 Q30 52 22 48 Q16 50 14 44Z', '#b8844a', 0.6) +
    L('M20 30 Q28 24 36 30 Q42 34 36 38 Q30 40 30 34', 2, '#b8844a') +
    FE(26, 22, 6, 2.4, '#f0d6a0', 0.7, -10) +
    L('M2 22 L12 22 M0 32 L6 32 M54 8 L62 8 M58 54 L64 54', 2.2, '#c8945e') +
    [
        [8, 56],
        [52, 58],
        [62, 46],
        [4, 42],
    ]
        .map(([x, y]) => FC(x, y, 1.4, '#c8945e'))
        .join('');
Object.assign(ui, {
    oaEnclos: iconEnclos,
    oaAbreuvoir: iconTrough,
    oaNoria: iconNoria,
    oaCaravane: iconCaravan,
    oaSouk: iconSouk,
    oaTempete: iconStorm,
});

// ======================= Yasmine, l'herboriste =======================
const DARK = '#d6a07a',
    DARK_SH = '#bb845e';
const tint = s => s.replaceAll('#f6cfa6', DARK).replaceAll('#e9b48a', DARK_SH).replaceAll('#d9967a', '#9a6a4a').replaceAll('#c98a62', '#9a6a4a');
people.yasmine = () =>
    tint(
        bust(
            '#3f8a6a',
            P('M24 46 L32 56 L40 46', '#e8c060', 1.6) +
                // un bouquet d'herbes dans les bras
                `<g transform="translate(40 50)">${L('M0 12 L-2 0 M3 12 L4 -1 M6 12 L9 1', 1.6, '#4f8a3a')}${E(-2, 0, 2.6, 4, '#7cc04a', -15, 1.2)}${E(4, -1, 2.4, 4, '#5fa83f', 5, 1.2)}${E(9, 1, 2.2, 3.6, '#7cc04a', 25, 1.2)}${FC(1, -3, 1.4, '#b898d8')}${FC(7, -2, 1.3, '#fff')}</g>`,
        ),
    ) +
    tint(face()) +
    // le foulard vert sauge, noué sur le côté, un pan qui tombe sur l'épaule
    P('M14 32 C12 10 52 10 50 32 C48 22 42 18 32 18 C22 18 16 22 14 32Z', '#5fa88a', 2.2) +
    P('M14 30 C12 40 14 48 18 50 C18 42 18 36 18 30Z', '#5fa88a', 2) +
    P('M50 30 Q56 40 52 52 Q48 46 47 34Z', '#4f9878', 2) +
    L('M17 22 C24 16 40 16 47 22', 1.2, '#e8c060') +
    FC(48, 33, 2.2, '#e8c060') +
    P('M28.2 36.2 Q32 40 35.8 36.2 Q32 37.4 28.2 36.2Z', '#b5523f', 1.2);

// ======================= le chapitre 22 : les chantiers =======================
const ADOBE = '#e2c08a';
const OA2 = {
    caravanserai: {
        cfg: { w: 64, h: 28, wall: '#e8cc98', roof: '#c8945e', sign: ['ui', 'oaCaravane'] },
        st: {
            roof: 'flat',
            door: 'arch',
            wins: [28, 64],
            ww: 8,
            wh: 9,
            warch: true,
            top: ({ x0, x1, y0, ruin, g }) =>
                ruin
                    ? ''
                    : [x0 + 4, x1 - 4]
                          .map(
                              x =>
                                  R(x - 4, y0 - 10, 8, 10, 1, g('#e8cc98'), 1.8) +
                                  P(`M${x - 4} ${y0 - 10} Q${x} ${y0 - 16} ${x + 4} ${y0 - 10}Z`, g('#c8945e'), 1.6),
                          )
                          .join(''),
            noFlowers: true,
        },
    },
    soukStalls: {
        cfg: { w: 54, h: 26, wall: ADOBE, roof: '#2f4a8a', sign: ['item', 'cumin'] },
        st: {
            shop: 'l',
            awn: '#e8a03a',
            goods: (x, y) => [3, 9, 15].map((d, k) => C(x + d + 2, y + 8, 3, ['#e8701a', '#c8302a', '#d9b030'][k], 1.1)).join(''),
            hang: 'r',
            roof: 'flat',
        },
    },
};
for (const [id, d] of Object.entries(OA2)) {
    BLD[id] = { ...d.cfg, st: d.st, kind: 'h2_' + id };
    KINDS['h2_' + id] = st => house2(BLD[id], st);
}

// L'enclos de la palmeraie : abri en pisé ombragé de palmes, clôture en bois, abreuvoir d'eau claire & palmier
BLD.oasisPen = { kind: 'oa_pen' };
KINDS.oa_pen = s => {
    const ruin = s === 0;
    const adobe = ruin ? grey : '#e6c690',
        adobeD = ruin ? greyD : '#c4945a',
        wood = ruin ? greyD : '#9c6838';
    let o =
        SHADOW(50, 87, 46, 3.8) +
        // sol sablonneux de l'enclos
        E(50, 82, 44, 7, ruin ? grey : '#edd29c', 0, 1.5);
    // palmier dattier qui ombrage l'enclos à droite
    if (!ruin) {
        o +=
            P('M76 80 Q80 54 74 30 L80 30 Q86 54 82 80Z', '#a87442', 1.8) +
            L('M76 68 L83 66 M77 56 L83 54 M76 44 L82 42', 1.1, '#6e4522') +
            palmFrond(77, 30, 21, -165, '#4e963a', -0.4) +
            palmFrond(77, 30, 19, -125, '#62ad48', -0.3) +
            palmFrond(77, 30, 15, -88, '#7cc04a', 0.1) +
            palmFrond(77, 30, 19, -45, '#4e963a', 0.3) +
            palmFrond(77, 30, 20, -10, '#62ad48', 0.4) +
            FC(75, 34, 2.2, '#b86824') +
            FC(79, 34, 2.2, '#c8782c');
    }
    // abri ouvert en pisé & auvent de palmes tressées à gauche
    o +=
        R(10, 44, 44, 40, 2, adobe) +
        R(16, 56, 32, 28, 1.5, ruin ? '#5e5548' : '#734b2a', 1.6) +
        // arc mauresque sur l'abri
        P('M16 58 Q32 45 48 58 L48 56 L16 56Z', adobeD, 1.3) +
        // toit plat en pisé + canisse de palmes en surplomb
        R(6, 40, 52, 6, 1.5, adobeD) +
        (ruin ? '' : R(54, 42, 20, 5, 1.5, '#d6b05c', 1.5) + R(70, 47, 4, 37, 1, wood, 1.4));
    // clôture bois de l'enclos au premier plan (droite et devant)
    o +=
        [52, 64, 76, 88].map(x => R(x - 1.8, 66, 3.6, 18, 1, wood, 1.4)).join('') +
        L('M50 71 L90 71 M50 78 L90 78', 2.2, wood);
    if (s === 2) {
        // abreuvoir en pierre rempli d'eau turquoise + foin doré + médaillon lait de chamelle
        o +=
            R(54, 72, 24, 12, 2, '#d8ccb4', 1.6) +
            R(57, 74, 18, 5, 1.2, '#4fb5e0', 1.2) +
            HL(64, 76, 5, 1, 0, 0.65) +
            P('M20 76 Q32 68 44 76 L42 84 L22 84Z', '#e8c052', 1.4) +
            C(32, 37, 7.5, '#fff', 1.8) +
            subAny('item', 'camelMilk', 25.5, 30.5, 13);
    }
    if (s === 1) o += scaffold(14, 44, 84);
    return o;
};

export const OASIS_ANIMALS_ART = ['dromedary', 'zebu', 'barbarySheep'];
