// 1.35 : six animaux de plus. Même cadre que les autres (80 × 80, ombre vers y = 72).
import { C, E, F, FC, FE, HL, L, P, SHADOW, animals } from '../kit.js';
import { leg, eye } from '../animals.js';

const O = '#3a2618';

// ---- le pigeon biset : gris bleuté, cou irisé, deux barres noires sur l'aile ----
animals.pigeon = () =>
    SHADOW(40, 72, 16, 3) +
    leg('M36 60 L35 69 M32 70 L38 70', '#e87a8a') +
    leg('M45 60 L46 69 M43 70 L49 70', '#e87a8a') +
    P('M16 48 L8 58 L22 56Z', '#7a8696', 2) +
    P('M14 50 Q14 38 28 36 Q36 36 42 38 Q56 38 58 48 Q56 62 38 63 Q20 63 14 50Z', '#9aa6b8') +
    F('M22 54 Q34 62 50 56 Q42 60 30 60 Q24 58 22 54Z', '#c4cbd6', 0.9) +
    P('M24 44 Q34 40 44 46 Q38 56 26 54Z', '#a9b4c4', 1.8) +
    L('M27 44 L32 53 M33 42 L38 52', 2.2, '#4a5260') +
    P('M44 38 Q46 28 54 26 Q62 26 62 34 Q62 40 56 44Z', '#8794a8') +
    FE(54, 40, 7, 3.4, '#6aa88a', 0.85, 30) +
    FE(51, 43, 5, 2.4, '#b878c0', 0.7, 20) +
    P('M60 30 L68 32 L61 35Z', '#e8d8c0', 1.8) +
    C(61, 30, 1.2, '#f2f2f2', 0) +
    eye(57, 29) +
    FC(57, 28, 3.4, '#f6a23a', 0) +
    eye(57, 29) +
    HL(24, 42, 5, 2, -10, 0.5);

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

// ---- le faisan : plumage cuivré moucheté, tête verte, joue rouge, collier blanc, longue queue barrée ----
animals.pheasant = () =>
    SHADOW(40, 72, 20, 3) +
    P('M18 52 Q4 54 0 66 Q12 62 24 58Z', '#b8662a', 2) +
    L('M6 62 L12 55 M10 64 L16 57', 1.2, '#6a3a1a') +
    leg('M36 62 L35 70 M32 71 L38 71', '#a89878') +
    leg('M46 62 L47 70 M44 71 L50 71', '#a89878') +
    P('M14 52 Q12 40 28 38 Q38 36 46 40 Q58 42 58 54 Q54 64 36 64 Q18 64 14 52Z', '#c8742a') +
    [
        [24, 46],
        [32, 44],
        [40, 46],
        [28, 54],
        [36, 56],
        [44, 52],
        [20, 52],
    ]
        .map(([x, y]) => FE(x, y, 2.2, 1.6, '#6a3a1a', 0.9, 20))
        .join('') +
    F('M24 58 Q36 64 50 58 Q42 61 32 61 Q27 60 24 58Z', '#8a4a1a', 0.9) +
    P('M44 42 Q46 30 52 26 Q60 24 62 32 Q62 38 56 44Z', '#2f7a58') +
    L('M46 42 Q54 46 60 42', 3, '#fffaf0') +
    E(60, 30, 4, 3.4, '#e2412f', 0, 1.6) +
    P('M62 30 L68 32 L62 35Z', '#e8d8a0', 1.8) +
    eye(58, 28) +
    HL(24, 44, 6, 2, -10, 0.45);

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

// ---- la chèvre angora : toute en boucles blanches, petites cornes, barbiche ; coat 1 = longue, 2 = frisée ----
const MH = '#fbf7ee',
    MHD = '#d8cdb2';
const cloud = (pts, r, w = 2) => pts.map(([x, y, rr]) => C(x, y, rr || r, MH, w)).join('') + pts.map(([x, y, rr]) => FC(x, y, (rr || r) - 0.6, MH)).join('');
animals.mohairGoat = (o = {}) => {
    const long = o.coat === 1,
        curly = o.coat === 2;
    const body = [
        [22, 46],
        [28, 40],
        [36, 38],
        [45, 40],
        [52, 45],
        [52, 52],
        [44, 56],
        [34, 57],
        [26, 55],
        [21, 51],
        [36, 47, 12],
    ];
    const skirt = long
        ? [
              [24, 60, 3.2, 7.5],
              [32, 61, 3.2, 8.5],
              [41, 61, 3.2, 8.5],
              [49, 59, 3.2, 7],
          ]
              .map(([x, y, rx, ry]) => E(x, y, rx, ry, MH, 0, 2))
              .join('')
        : '';
    return (
        SHADOW(38, 73, 22, 3.4) +
        L('M27 56 L27 70 M33 58 L33 70 M45 58 L45 70 M51 56 L51 70', 5, O) +
        L('M27 56 L27 70 M33 58 L33 70 M45 58 L45 70 M51 56 L51 70', 2.6, MH) +
        L('M25.5 70.5 L29 70.5 M31.5 70.5 L35 70.5 M43.5 70.5 L47 70.5 M49.5 70.5 L53 70.5', 3, '#8a6a4a') +
        skirt +
        P('M48 44 C50 38 54 34 58 32 L64 38 C62 44 60 50 58 54Z', MH, 2) +
        cloud([[16, 46, 4]], 4) +
        cloud(body, 7) +
        FE(36, 54, 14, 3.4, MHD, 0.5) +
        HL(30, 43, 5, 2, -10, 0.7) +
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
                  .map(([x, y]) => C(x, y, 2.4, 'none', 1.1))
                  .join('')
            : '') +
        (long
            ? cloud(
                  [
                      [53, 40],
                      [55, 46],
                      [52, 50],
                  ],
                  3.6,
              )
            : '') +
        // la tête : museau court, barbiche, deux cornes en arrière
        L('M58 28 Q52 20 46 22 M63 27 Q60 18 54 16', 4.2) +
        L('M58 28 Q52 20 46 22 M63 27 Q60 18 54 16', 2, '#e8d8b8') +
        E(63, 33, 8, 7, MH, -15, 2) +
        E(70, 37, 4.6, 4, MHD, -15, 2) +
        FC(72, 36, 0.9, O) +
        L('M69 39.5 Q71 40.5 73 39', 1.1) +
        P('M68 41 Q70 49 66 51 Q64 46 65 41Z', MH, 1.6) +
        P('M56 31 Q50 31 50 37 Q56 38 59 34Z', MH, 1.8) +
        cloud(
            [
                [60, 27, 3],
                [64, 26, 3.4],
            ],
            3.2,
            1.8,
        ) +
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
