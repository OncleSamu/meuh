// 1.35 : six animaux de plus. Même cadre que les autres (80 × 80, ombre vers y = 72).
import { C, E, F, FC, FE, HL, L, P, SHADOW, animals } from '../kit.js';
import { eye } from '../animals.js';

const O = '#3a2618';

// ---- le pigeon biset : plumage gris bleuté lustré, cou irisé émeraude-améthyste, aile barrée de noir et pattes corail ----
animals.pigeon = () =>
    SHADOW(40, 72, 18, 3.2) +
    // pattes fines rose corail
    L('M35 60 L34 70 M30 71 L37 71 M44 60 L45 70 M42 71 L49 71', 2.6, O) +
    L('M35 60 L34 70 M30 71 L37 71 M44 60 L45 70 M42 71 L49 71', 1.3, '#e87886') +
    // queue fuselée bordée de gris anthracite
    P('M17 48 L6 59 L22 57Z', '#626d7d', 2) +
    L('M10 56 L17 54', 2, '#3a404c') +
    // corps dodu élancé gris bleuté avec poitrail bombé
    P('M14 50 C14 37 25 35 39 36 C45 36 47 26 54 25 C62 24 64 32 61 38 C59 42 58 50 53 56 C46 63 26 64 14 50Z', '#9aa8bc', 2.4) +
    F('M22 55 Q35 63 51 56 Q44 61 32 61 Q25 60 22 55Z', '#c8d2de', 0.85) +
    // col irisé émeraude et améthyste
    FE(53, 39, 7.2, 3.6, '#52a684', 0.88, 28) +
    FE(50, 42.5, 5.6, 2.5, '#b674c4', 0.78, 18) +
    // aile galbée claire aux deux barres noires emblématiques
    P('M21 44 Q33 38 46 46 Q41 56 25 55 Q20 51 21 44Z', '#b4bfd0', 1.9) +
    L('M26 44 L31 53.5 M33 42.5 L38 52.5', 2.3, '#3c4350') +
    // bec fin à cire blanche et œil cerclé d'ambre
    P('M61 30 L69 32.5 L61 35Z', '#5a6270', 1.8) +
    C(62, 30.5, 1.5, '#fffaf0', 1) +
    C(57, 29.5, 3, '#f6a83a', 1) +
    eye(57, 29.5) +
    HL(26, 42, 5, 1.8, -12, 0.5);

// ---- la pintade : plumage gris-indigo perlé de blanc, aile galbée, tête bleutée à casque corné et barbillons rouges ----
animals.guinea = () =>
    SHADOW(40, 72, 20, 3.4) +
    // pattes fines gris-orange
    L('M34 61 L33 70 M29 71 L36 71 M45 61 L46 70 M43 71 L50 71', 2.6, O) +
    L('M34 61 L33 70 M29 71 L36 71 M45 61 L46 70 M43 71 L50 71', 1.3, '#c88c52') +
    // queue tombante typique de la pintade
    P('M15 47 Q7 55 12 63 Q19 58 22 52Z', '#4d5464', 2) +
    // corps dodu bombé gris ardoise-indigo
    P('M14 50 C14 36 25 32 38 33 C51 34 57 42 56 52 C54 62 42 64 29 63 C19 62 14 57 14 50Z', '#586074', 2.4) +
    F('M20 56 Q34 64 50 57 Q42 62 30 62 Q23 61 20 56Z', '#3b404e', 0.45) +
    // aile galbée distincte
    P('M21 44 Q33 38 46 46 Q41 56 26 55 Q20 52 21 44Z', '#666f86', 1.8) +
    // fines perles blanches régulières sur tout le plumage
    [
        [24, 44],
        [30, 41],
        [36, 44],
        [42, 41],
        [48, 45],
        [27, 50],
        [33, 49],
        [39, 51],
        [46, 52],
        [22, 53],
        [32, 56],
        [41, 57],
        [50, 50],
    ]
        .map(([x, y]) => FC(x, y, 1.5, '#f6f6f2'))
        .join('') +
    // cou souple gris-lavande et tête blanche-bleutée
    P('M47 41 Q49 28 54 22 Q60 20 62 28 Q61 36 57 42Z', '#8a94a8', 2.2) +
    E(58, 22, 6.4, 5.8, '#cde2f4', 0, 2) +
    // casque corné brun-rouge sur le sommet du crâne
    P('M54 18 Q57 9 63 16 Q60 19 54 18Z', '#b86c3a', 1.8) +
    // bec recourbé, barbillon rouge vif et œil alerte
    P('M63 22 L70 24.5 L63 27.5Z', '#e4b868', 1.8) +
    P('M60 26 Q65 32 61 35 Q57 32 59 26Z', '#e23b2f', 1.6) +
    eye(59, 21.5) +
    HL(27, 40, 5, 1.8, -12, 0.4);

// ---- le faisan : longue queue barrée fauve-or, plumage cuivré écaillé, tête vert émeraude, joue écarlate et collier blanc ----
animals.pheasant = () =>
    SHADOW(40, 72, 21, 3.2) +
    // longue queue effilée barrée typique du faisan de Colchide
    P('M21 51 Q7 52 -1 66 Q11 63 26 57Z', '#c97832', 2.2) +
    L('M4 62 L9 57 M9 61 L14 55 M14 59 L19 54', 1.3, '#5c3014') +
    // pattes fines élancées
    L('M36 61 L35 70 M31 71 L38 71 M45 61 L46 70 M43 71 L50 71', 2.6, O) +
    L('M36 61 L35 70 M31 71 L38 71 M45 61 L46 70 M43 71 L50 71', 1.3, '#b89f78') +
    // corps galbé cuivré-acajou au poitrail chatoyant
    P('M15 51 C14 39 25 36 39 37 C51 38 58 43 58 53 C56 62 44 64 31 63 C20 62 15 57 15 51Z', '#cf782c', 2.4) +
    F('M22 57 Q36 64 52 57 Q44 62 32 62 Q25 61 22 57Z', '#8a4216', 0.65) +
    // aile galbée dorée ornée d'écailles brunes
    P('M21 44 Q33 38 46 46 Q41 56 26 55 Q20 51 21 44Z', '#dfa04c', 1.9) +
    [
        [26, 46],
        [33, 44],
        [40, 47],
        [29, 51],
        [36, 52],
        [48, 52],
        [52, 48],
    ]
        .map(([x, y]) => FE(x, y, 2.2, 1.3, '#6b3614', 0.88, 18))
        .join('') +
    // cou et tête vert-émeraude lustré + collier blanc net
    P('M44 43 Q46 30 52 25 Q60 23 62 31 Q62 38 56 44Z', '#226b50', 2.2) +
    P('M52 25 Q54 21 57 24Z', '#1b5842', 1.2) +
    L('M45.5 42 Q52.5 46.5 59.5 42', 3.4, '#fffaf0') +
    // joue caronculée rouge vif, bec clair et œil doré
    E(59.5, 30, 4.4, 3.4, '#e23a2c', -6, 1.5) +
    P('M62.5 29.5 L70 32 L62.5 35Z', '#ead89e', 1.8) +
    C(58, 28.5, 2.4, '#f6c848', 0.9) +
    eye(58, 28.5) +
    HL(27, 43, 5, 1.8, -12, 0.45);

// ---- l'autruche : corps noir lustré à panaches blancs, long cou gracieux, regard malicieux à grands cils et longues jambes ----
animals.ostrich = () =>
    SHADOW(40, 74, 21, 3.5) +
    // longues jambes musclées roses articulées au genou avec deux doigts typiques
    L('M35 55 Q33 63 34 71 M29 72 L37 72 M45 55 Q48 63 46 71 M42 72 L50 72', 5.6, O) +
    L('M35 55 Q33 63 34 71 M29 72 L37 72 M45 55 Q48 63 46 71 M42 72 L50 72', 2.8, '#e8a49c') +
    // cuisses charnues roses
    E(35, 57, 4.2, 5.2, '#e8a49c', 10, 1.8) +
    E(45, 57, 4.2, 5.2, '#f0b6ae', -10, 1.8) +
    // panache de plumes blanches soyeuses à la queue
    P('M16 37 Q4 36 5 46 Q9 45 7 54 Q14 54 19 48Z', '#fffaf0', 2) +
    L('M9 44 Q14 43 17 44 M10 49 Q14 48 18 48', 1.1, '#d8ceb8') +
    // corps ovale noir-bleuté profond
    P('M14 43 C14 31 24 27 38 28 C51 29 58 37 56 48 C54 58 43 61 30 59 C19 57 14 51 14 43Z', '#2d2f38', 2.4) +
    // grande aile bordée de plumes blanches ondulées
    P('M21 41 Q34 33 48 40 Q47 50 40 50 Q36 54 30 51 Q24 54 20 48Z', '#fffaf0', 1.8) +
    P('M23 41 Q34 35 45 41 Q41 47 26 47Z', '#3b3e4a', 1.2) +
    // collerette de duvet blanc à la base du cou
    P('M49 35 Q54 32 58 36 Q55 40 49 39Z', '#fffaf0', 1.4) +
    // long cou gracieux en S, petite tête vive à huppe fine et grands cils
    L('M54 36 Q59 24 58 11', 6.4, O) +
    L('M54 36 Q59 24 58 11', 3.4, '#f0b2a8') +
    E(60.5, 10, 6.4, 5, '#f0b2a8', 6, 2) +
    // bec aplati ocre rosé et sourire
    P('M65 8.5 L74 11 L65 13.5Z', '#eba868', 1.8) +
    L('M66 11 L73 11', 1, '#b87438') +
    // grand œil expressif + petits cils + toupet de plumes sur la tête
    C(61, 9.2, 2.8, '#fff', 1.2) +
    FC(61.5, 9.2, 1.7, O) +
    FC(62, 8.6, 0.6, '#fff') +
    L('M56 5 Q57 2 59 1 M59 4.5 Q61 1.5 63 1', 1.3, '#2d2f38') +
    HL(27, 35, 5, 1.8, -12, 0.32);

// ---- la chèvre angora : toison mohair soyeuse en boucles crème, cornes ivoire, oreilles tombantes et barbiche ; coat 1 = longue, 2 = frisée ----
const MH = '#fcf8ef',
    MHD = '#ddd0b6';
const cloud = (pts, r, w = 2.1) => pts.map(([x, y, rr]) => C(x, y, rr || r, MH, w)).join('') + pts.map(([x, y, rr]) => FC(x, y, (rr || r) - 0.7, MH)).join('');
animals.mohairGoat = (o = {}) => {
    const long = o.coat === 1,
        curly = o.coat === 2;
    const body = [
        [21, 46],
        [27, 39.5],
        [36, 37.5],
        [45, 39.5],
        [52, 44.5],
        [52, 52],
        [44, 56.5],
        [34, 57.5],
        [25, 55.5],
        [20, 51],
        [36, 47, 12.5],
    ];
    const skirt = long
        ? [
              [23, 60, 3.4, 7.8],
              [31, 61.5, 3.4, 8.6],
              [40, 61.5, 3.4, 8.6],
              [49, 59.5, 3.4, 7.2],
          ]
              .map(([x, y, rx, ry]) => E(x, y, rx, ry, MH, 0, 2))
              .join('')
        : '';
    return (
        SHADOW(38, 73, 23, 3.4) +
        // pattes fines (arrière-plan crème ombré) et petits sabots beiges
        L('M26 56 L26 70 M44 57 L44 70', 5.2, O) +
        L('M26 56 L26 70 M44 57 L44 70', 2.6, MHD) +
        L('M33 57 L33 70 M51 56 L51 70', 5.4, O) +
        L('M33 57 L33 70 M51 56 L51 70', 2.8, MH) +
        L('M24 70.5 L28.5 70.5 M31 70.5 L35.5 70.5 M42 70.5 L46.5 70.5 M49 70.5 L53.5 70.5', 3.2, '#6b4e34') +
        skirt +
        P('M47 45 C49 38 54 34 58 32 L64 38 C62 44 60 50 57 54Z', MH, 2.2) +
        cloud([[15.5, 45.5, 4.2]], 4.2) +
        cloud(body, 7.4) +
        F('M21 53 Q35 61 51 53 Q44 58 34 58 Q25 58 21 53Z', MHD, 0.55) +
        HL(30, 42, 5.5, 2, -10, 0.72) +
        // mèches soyeuses ondulées de mohair
        (curly
            ? [
                  [25, 46],
                  [33, 42],
                  [41, 43],
                  [49, 47],
                  [30, 52],
                  [39, 52],
                  [46, 52],
              ]
                  .map(([x, y]) => C(x, y, 2.5, 'none', 1.1))
                  .join('')
            : L('M25 46 Q29 50 33 46 M35 44 Q39 48 43 44 M42 51 Q46 54 50 50 M27 52 Q31 55 35 52', 1.3, MHD)) +
        (long
            ? cloud(
                  [
                      [53, 40],
                      [55, 46],
                      [52, 50],
                  ],
                  3.8,
              )
            : '') +
        // cornes striées recourbées vers l'arrière
        L('M58 28 Q51 19 44 21 M63 27 Q59 17 52 15', 4.4, O) +
        L('M58 28 Q51 19 44 21 M63 27 Q59 17 52 15', 2.2, '#ebd9b2') +
        // tête douce, museau beige, barbiche soyeuse et oreille tombante doublée de rose
        E(63, 33, 8.2, 7.2, MH, -14, 2.2) +
        E(70.2, 37, 4.8, 4, '#ede0c6', -14, 2) +
        FC(72, 36, 0.95, O) +
        L('M69 39.4 Q71 40.8 73.2 39.2', 1.1, O) +
        P('M67.5 41 Q70 50 65.5 52 Q63.5 47 64.5 41Z', MH, 1.7) +
        P('M56 31 Q49 32 49.5 39 Q55.5 39 59 35Z', MH, 1.9) +
        FE(54.2, 35.4, 2.4, 1.2, '#f4b4bc', 0.75, -18) +
        cloud(
            [
                [59.5, 27, 3.2],
                [64, 26, 3.6],
            ],
            3.4,
            1.8,
        ) +
        FE(65.5, 36.2, 2.2, 1.2, '#f29ea6', 0.45) +
        eye(64, 32)
    );
};

// ---- le yack : toison chocolat-acajou à jupe ondulée, grandes cornes en lyre, queue panache et collier himalayen rouge ----
const YK = '#523426',
    YKD = '#342016',
    YKL = '#7a523c';
animals.yak = (o = {}) => {
    const long = o.coat === 1,
        curly = o.coat === 2;
    return (
        SHADOW(40, 74, 26, 3.6) +
        // pattes robustes et sabots sombres sous la jupe de laine
        L('M25 58 L25 71 M33 60 L33 71 M49 60 L49 71 M57 58 L57 71', 6.8, O) +
        L('M25 58 L25 71 M33 60 L33 71 M49 60 L49 71 M57 58 L57 71', 3.6, YKD) +
        L('M22 71 L28 71 M30 71 L36 71 M46 71 L52 71 M54 71 L60 71', 3.2, '#22140d') +
        // queue touffue en panache (typique du yack)
        P('M14 43 Q4 46 6 62 Q12 58 17 51Z', YK, 2) +
        L('M9 50 Q8 55 9 59', 1.2, YKL) +
        // corps massif avec forte bosse au garrot et dos chaud ombré
        P('M14 50 C12 36 22 33 32 30 C41 23 53 24 60 32 C66 38 66 51 60 57 C50 61 24 61 14 50Z', YK, 2.4) +
        FE(39, 36, 15, 5.5, YKL, 0.45, -10) +
        // longue jupe laineuse retombant en mèches souples
        P(
            `M13 51 Q14 ${long ? 73 : 66} 20 ${long ? 72 : 65} Q25 ${long ? 67 : 61} 30 ${long ? 74 : 66} Q35 ${long ? 68 : 62} 41 ${long ? 74 : 66} Q46 ${long ? 68 : 62} 52 ${long ? 73 : 66} Q57 ${long ? 69 : 62} 62 ${long ? 70 : 63} L63 51 Q40 57 13 51Z`,
            YKD,
            2.1,
        ) +
        L('M21 53 Q20 59 21 63 M31 54 Q30 60 31 64 M42 54 Q41 60 42 64 M53 53 Q52 59 53 63', 1.4, YKL) +
        (curly
            ? [
                  [22, 44],
                  [30, 40],
                  [40, 38],
                  [50, 40],
                  [57, 44],
                  [28, 51],
                  [40, 51],
                  [52, 51],
              ]
                  .map(([x, y]) => C(x, y, 2.5, 'none', 1.1))
                  .join('')
            : '') +
        // collier himalayen tressé rouge et pompon doré au cou
        L('M55 34 Q59 46 62 52', 3.4, '#c93832') +
        C(60, 48, 2.4, '#f4c644', 1.2) +
        // grandes cornes en lyre ivoire recourbées vers le haut
        L('M61 33 Q52 30 50 21 Q50 17 54 16', 4.6, O) +
        L('M61 33 Q52 30 50 21 Q50 17 54 16', 2.4, '#f4e6c6') +
        L('M70 31 Q78 27 78 19 Q77 16 73 16', 4.6, O) +
        L('M70 31 Q78 27 78 19 Q77 16 73 16', 2.4, '#f4e6c6') +
        // tête expressive avec frange touffue, museau clair et œil chaleureux
        P('M59 35 C61 27 71 27 75 35 C78 43 75 53 67 54 C60 54 57 46 59 35Z', YK, 2.3) +
        P('M61 32 Q66 27 72 32 Q68 37 62 36Z', YKD, 1.5) +
        E(71.5, 48.5, 5.6, 4.4, '#9a8a78', -16, 1.8) +
        FC(70.5, 48, 0.95, O) +
        FC(73.4, 47.4, 0.95, O) +
        L('M70 50.6 Q72 51.8 74 50.2', 1.1, O) +
        P('M59 37 Q54 38 55 44 Q59 43 61 40Z', YKD, 1.5) +
        eye(67.2, 40) +
        HL(33, 35, 6, 2, -10, 0.32)
    );
};
export const ANIMALS_135_ART = ['pigeon', 'guinea', 'pheasant', 'ostrich', 'mohairGoat', 'yak'];
