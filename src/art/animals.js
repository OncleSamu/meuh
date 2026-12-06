// Les animaux du pâturage.
import { C, E, F, FC, FE, HL, L, O, P, R, SHADOW, animals } from './kit.js';

export const leg = (d, c) => L(d, 7) + L(d, 3.6, c);

export const eye = (x, y) => FC(x, y, 2.3, O) + FC(x + 0.8, y - 0.8, 0.8, '#fff');

// 1.2 : cornes, oreilles et toison selon les gènes (o.horns, o.ears, o.coat ; 0 = l'allure de l'espèce)
const horn = (d, c = '#f3e2b8', w = 3.5) => L(d, w) + L(d, w * 0.46, c);
const curl = (x, y, dir) => horn(`M${x} ${y} Q${x - 9 * dir} ${y - 4} ${x - 8 * dir} ${y + 5} Q${x - 6 * dir} ${y + 11} ${x + 1 * dir} ${y + 8}`, '#d8c39a', 4);
const puffs = (list, r, f) => list.map(([x, y]) => C(x, y, r, f, 1.6)).join('');

const ALP_CREAM = '#f7ecd8',
    ALP_FAWN = '#e6d2ae',
    ALP_DARK = '#b8946a';
const alpLeg = (x, top, h) =>
    L(`M${x} ${top} L${x} ${top + h}`, 5.2) +
    L(`M${x} ${top} L${x} ${top + h}`, 2.6, ALP_CREAM) +
    L(`M${x - 1.8} ${top + h + 0.5} L${x + 1.8} ${top + h + 0.5}`, 3.2, ALP_DARK);
// un nuage de laine : les contours des boules, puis le remplissage seul par-dessus pour effacer les traits intérieurs
const alpCloud = (pts, r, w = 2) =>
    pts.map(([x, y, rr]) => C(x, y, rr || r, ALP_CREAM, w)).join('') + pts.map(([x, y, rr]) => FC(x, y, (rr || r) - 0.6, ALP_CREAM)).join('');

Object.assign(animals, {
    // le canard colvert : tête verte, collier blanc, poitrail brun, ailes grises
    duck: () =>
        SHADOW(38, 72, 20, 3.5) +
        leg('M32 60 L31 70 M28 71 L35 71', '#f5a623') +
        leg('M42 60 L43 70 M40 71 L47 71', '#f5a623') +
        P('M12 44 C6 38 9 30 15 33 C19 38 21 41 21 43Z', '#3a2a26') +
        L('M13 38 Q10 34 13 31', 1.6, '#f7f3ea') +
        P(
            'M16 46 C14 34 24 30 34 34 C40 36 44 38 46 34 C46 26 46 18 54 16 C62 14 66 22 64 28 C62 34 56 36 56 44 C56 58 44 64 32 62 C22 60 17 54 16 46Z',
            '#c9cfd4',
        ) +
        P('M46 34 C46 26 46 18 54 16 C62 14 66 22 64 28 C62 32 58 34 57 36 Q52 37 46 34Z', '#2f8a4a', 0) +
        P('M46 34 Q52 38 57 36', 'none', 0) +
        L('M46 35 Q52 39 57 37', 2.6, '#ffffff') +
        P('M46 37 Q52 41 57 39 Q58 48 52 52 Q46 50 44 42Z', '#8a4a2e', 0) +
        P(
            'M16 46 C14 34 24 30 34 34 C40 36 44 38 46 34 C46 26 46 18 54 16 C62 14 66 22 64 28 C62 34 56 36 56 44 C56 58 44 64 32 62 C22 60 17 54 16 46Z',
            'none',
        ) +
        P('M62 24 L74 26 Q74 30 70 31 L62 30Z', '#f5c542', 2.2) +
        eye(58, 22) +
        E(32, 48, 12, 7, '#a8b0b8', -10) +
        R(30, 44, 8, 3, 1.5, '#3f6fb5', 1.2) +
        L('M24 48 Q30 52 38 48', 1.6) +
        HL(52, 20, 3, 1.6, -20, 0.6),
    rabbit: (o = {}) =>
        SHADOW(40, 72, 22, 3.5) +
        (o.ears === 1
            ? ''
            : E(54, 15, 4.5, 15, '#a7adb4', -12) +
              FE(54, 16, 2, 10, '#f6a5b5', 0.9, -12) +
              E(63, 17, 4.5, 15, '#a7adb4', 14) +
              FE(63, 18, 2, 10, '#f6a5b5', 0.9, 14)) +
        C(17, 54, 7, '#ffffff') +
        E(34, 54, 20, 15, '#a7adb4') +
        E(30, 66, 9, 4, '#a7adb4', 0, 2.2) +
        E(50, 67, 6, 3.5, '#a7adb4', 0, 2.2) +
        C(58, 38, 12, '#a7adb4') +
        FE(58, 45, 7, 5, '#e6e9ec') +
        (o.ears === 1 ? E(48, 42, 4.5, 13, '#a7adb4', 18) + FE(48, 43, 2, 8, '#f6a5b5', 0.9, 18) + E(68, 41, 4.5, 12, '#a7adb4', -22) : '') +
        eye(61, 35) +
        FE(68, 41, 2, 1.6, '#f49a8f') +
        L('M68 44 L74 43 M68 45 L74 47', 1) +
        HL(26, 46, 6, 3, -20, 0.5),
    goat: (o = {}) =>
        SHADOW(40, 74, 25, 3.5) +
        leg('M22 52 L22 70', '#e8dcc6') +
        leg('M30 54 L30 71', '#e8dcc6') +
        leg('M46 54 L46 71', '#e8dcc6') +
        leg('M54 52 L54 70', '#e8dcc6') +
        L('M14 38 Q8 32 12 28', 3) +
        R(12, 32, 48, 26, 13, '#f3ead8') +
        FE(30, 40, 8, 5, '#e2d5bb', 0.9) +
        HL(22, 37, 6, 2, -10, 0.5) +
        (o.horns === 1
            ? ''
            : o.horns === 2
              ? horn('M58 18 Q48 0 34 4', '#c9b89a', 4.5) + horn('M66 18 Q76 0 79 10', '#c9b89a', 4.5)
              : o.horns === 3
                ? horn('M58 18 Q46 8 54 0', '#c9b89a', 4.5) + horn('M66 18 Q78 8 70 0', '#c9b89a', 4.5)
                : horn('M58 18 Q54 6 46 6', '#c9b89a', 4.5) + horn('M66 18 Q68 6 76 8', '#c9b89a', 4.5)) +
        (o.ears === 1 ? E(52, 28, 3, 7, '#f3ead8', 25) + E(72, 30, 3, 7, '#f3ead8', -25) : E(52, 22, 6, 3, '#f3ead8', -30) + E(73, 24, 6, 3, '#f3ead8', 30)) +
        P('M54 22 C54 14 70 14 70 22 L68 38 Q62 44 56 38Z', '#f3ead8') +
        P('M58 40 L62 52 L66 40Z', '#e2d5bb', 2) +
        eye(58, 26) +
        eye(66, 26) +
        FE(59, 36, 1.2, 1, O) +
        FE(65, 36, 1.2, 1, O),

    chicken: () =>
        SHADOW(38, 72, 19, 3.5) +
        leg('M31 60 L30 70 M27 71 L33 71', '#f5a623') +
        leg('M41 60 L42 70 M39 71 L45 71', '#f5a623') +
        P('M17 46 C7 41 7 28 15 26 C18 34 22 37 23 42Z', '#fffaf0') +
        P('M44 18 C44 11 50 11 50 16 C52 10 59 12 56 18 C61 17 61 23 55 23Z', '#e2412f') +
        P('M17 46 C14 34 22 25 34 27 C37 17 49 14 54 23 C58 29 57 36 52 40 C55 54 45 63 33 63 C25 63 19 56 17 46Z', '#fffaf0') +
        P('M57 26 L66 29 L57 32Z', '#f5a623', 2.2) +
        E(56, 36, 2.8, 3.8, '#e2412f', 0, 2) +
        eye(51, 26) +
        E(33, 46, 11, 7, '#f1e2c8', -15) +
        L('M27 46 Q32 49 38 46', 1.6) +
        HL(26, 36, 5, 3, -30, 0.7),
    sheep: (o = {}) => {
        const pts = [
            [18, 40],
            [24, 31],
            [34, 28],
            [45, 29],
            [53, 36],
            [55, 46],
            [47, 55],
            [35, 57],
            [23, 54],
            [16, 47],
        ];
        return (
            SHADOW(38, 72, 22, 3.5) +
            leg('M25 54 L25 69', '#4a3b35') +
            leg('M33 56 L33 70', '#4a3b35') +
            leg('M44 56 L44 70', '#4a3b35') +
            leg('M51 53 L51 68', '#4a3b35') +
            pts.map(([x, y]) => C(x, y, o.coat === 1 ? 10 : 8, '#f7f3ea')).join('') +
            FE(36, 43, o.coat === 1 ? 22 : 20, o.coat === 1 ? 15 : 13, '#f7f3ea') +
            pts.map(([x, y]) => FC(x, y, o.coat === 1 ? 8.6 : 6.6, '#f7f3ea')).join('') +
            (o.coat === 2
                ? [
                      [26, 38],
                      [34, 34],
                      [42, 36],
                      [30, 46],
                      [40, 46],
                      [48, 44],
                      [36, 52],
                  ]
                      .map(([x, y]) => C(x, y, 2.6, 'none', 1.2))
                      .join('')
                : '') +
            HL(27, 34, 6, 3, -20, 0.8) +
            E(60, 40, 9, 11.5, '#4a3b35', 15) +
            E(52, 31, 6, 3, '#4a3b35', -30) +
            E(67, 33, 5, 2.6, '#4a3b35', 35) +
            C(58, 29, 5.5, '#f7f3ea', 2) +
            FC(58, 29, 4.5, '#f7f3ea') +
            FC(58, 41, 2.6, '#fff') +
            FC(64, 39, 2.6, '#fff') +
            FC(58.6, 41.5, 1.4, O) +
            FC(64.6, 39.5, 1.4, O) +
            FE(63, 48, 3, 1.4, '#2f2420') +
            (o.horns >= 2 ? curl(54, 30, 1) + (o.horns === 3 ? curl(68, 32, -1) : '') : '')
        );
    },
    cow: (o = {}) =>
        SHADOW(38, 73, 26, 3.5) +
        leg('M18 52 L18 70', '#ffffff') +
        leg('M28 54 L28 71', '#ffffff') +
        leg('M44 54 L44 71', '#ffffff') +
        leg('M54 52 L54 70', '#ffffff') +
        L('M8 36 Q3 46 6 54', 2.5) +
        FE(6, 55, 2.5, 3.5, '#3a2a26') +
        R(8, 28, 52, 30, 15, '#ffffff') +
        F('M18 30 C24 30 28 36 24 41 C20 45 13 42 12 36 C12 32 15 30 18 30Z', '#3a2a26') +
        F('M38 44 C45 42 50 48 46 53 C42 57 34 55 34 50 C34 47 36 45 38 44Z', '#3a2a26') +
        FE(46, 33, 5, 3.5, '#3a2a26') +
        E(32, 58, 6, 3.2, '#f4a9a0', 0, 2) +
        HL(20, 33, 6, 2, -10, 0.5) +
        P('M58 16 Q56 10 60 8', 'none') +
        (o.horns === 1
            ? ''
            : o.horns === 2
              ? horn('M57 19 Q46 14 42 4') + horn('M71 19 Q82 14 79 4')
              : o.horns === 3
                ? horn('M57 19 Q44 12 52 2') + horn('M71 19 Q84 12 76 2')
                : horn('M57 19 Q54 12 58 9') + horn('M71 19 Q74 12 70 9')) +
        E(52, 24, 6, 3, '#ffffff', -25) +
        E(76, 24, 6, 3, '#ffffff', 25) +
        E(64, 30, 12, 13, '#ffffff') +
        FE(60, 22, 5, 4, '#3a2a26') +
        E(64, 40, 10, 6.5, '#f4a9a0') +
        FE(60, 40, 1.6, 1.2, O) +
        FE(68, 40, 1.6, 1.2, O) +
        eye(59, 29) +
        eye(69, 29),
    pig: (o = {}) =>
        SHADOW(38, 72, 24, 3.5) +
        leg('M24 54 L24 68', '#f6a5b5') +
        leg('M33 58 L33 70', '#f6a5b5') +
        leg('M45 58 L45 70', '#f6a5b5') +
        leg('M52 54 L52 68', '#f6a5b5') +
        L('M14 40 C7 37 9 29 15 32 C19 35 13 40 10 35', 2.5) +
        E(37, 45, 24, 17, '#f6a5b5') +
        HL(28, 35, 8, 3, -15, 0.5) +
        (o.ears === 1 ? '' : P('M49 27 L52 15 L61 25Z', '#e98599') + P('M63 27 L71 17 L72 30Z', '#e98599')) +
        C(60, 40, 13, '#f6a5b5') +
        (o.ears === 1 ? P('M49 30 Q46 22 56 27 Q56 35 50 37Z', '#e98599', 2) + P('M64 27 Q72 20 72 30 Q70 37 64 34Z', '#e98599', 2) : '') +
        E(70, 44, 6.5, 5.5, '#e98599') +
        FE(68, 44, 1.2, 1.8, O) +
        FE(72, 44, 1.2, 1.8, O) +
        eye(57, 36) +
        eye(65, 34) +
        FC(54, 44, 2.5, '#ff8fa6', 0.7),
});

Object.assign(animals, {
    // l'oie grise : long cou, ventre clair, bec orange à bouton
    goose: () =>
        SHADOW(38, 72, 22, 3.5) +
        leg('M32 60 L31 70 M28 71 L35 71', '#f08a24') +
        leg('M44 60 L45 70 M42 71 L49 71', '#f08a24') +
        P('M12 46 C6 40 8 30 14 32 C18 38 20 42 20 44Z', '#8a8f98') +
        P(
            'M14 46 C12 34 24 30 36 36 C42 38 46 36 48 30 C48 18 50 10 56 8 C64 6 68 14 66 20 C64 24 60 26 58 32 C58 46 56 60 34 62 C22 62 15 56 14 46Z',
            '#b4b9c0',
        ) +
        F('M18 52 Q30 60 44 58 Q54 54 56 46 Q46 54 34 54 Q24 54 18 52Z', '#f2f2f0', 1) +
        P('M48 30 C48 18 50 10 56 8 C64 6 68 14 66 20 C64 24 60 26 58 32 Q53 34 48 30Z', '#8a8f98', 0) +
        P(
            'M14 46 C12 34 24 30 36 36 C42 38 46 36 48 30 C48 18 50 10 56 8 C64 6 68 14 66 20 C64 24 60 26 58 32 C58 46 56 60 34 62 C22 62 15 56 14 46Z',
            'none',
        ) +
        P('M64 14 L76 17 Q76 21 72 22 L64 21Z', '#f08a24', 2.2) +
        C(65, 13, 2.2, '#f08a24', 1.6) +
        eye(60, 13) +
        E(34, 46, 14, 8, '#8a8f98', -10) +
        L('M24 44 Q32 49 42 44 M26 48 Q32 52 40 48', 1.4, '#5e6670') +
        HL(22, 40, 6, 3, -20, 0.5),
    bees: () =>
        SHADOW(40, 73, 25, 3.5) +
        // pieds en bois de la ruche
        R(21, 64, 5, 8, 1.2, '#7a4a24', 1.8) +
        R(54, 64, 5, 8, 1.2, '#7a4a24', 1.8) +
        // corps de ruche en planches dorées à deux hausses emboîtées
        R(18, 49, 44, 18, 2.5, '#efc052', 2.4) +
        R(16, 33, 48, 18, 2.5, '#f6d474', 2.4) +
        L('M18 42 L62 42 M20 57 L60 57', 1.2, '#c89228') +
        // planche d'envol, ouverture sombre et filet de miel doré qui dégouline
        R(32, 57, 16, 6, 2, '#4a2a14', 1.8) +
        R(26, 62, 28, 3.5, 1.2, '#c88c3a', 1.6) +
        P('M25 34 Q27 42 30 38 Q32 45 35 38 Q38 41 40 34Z', '#f4a822', 1.4) +
        // petit toit de ruche à double pente en bois chaud
        P('M11 35 L40 20 L69 35 L64 38 L40 25.5 L16 38Z', '#b86432', 2.2) +
        L('M22 30 L58 30', 1.1, '#7d3a18') +
        // fleurs mellifères au pied de la ruche
        L('M12 72 L11 63 M68 72 L69 64', 1.6, '#4f9a38') +
        C(11, 61, 3, '#f6a4b8', 1.2) +
        FC(11, 61, 1.2, '#ffd23f') +
        C(69, 62, 2.8, '#fff7cc', 1.2) +
        FC(69, 62, 1.1, '#f4a822') +
        // trois abeilles ailées qui butinent autour de la ruche
        [
            [15, 19],
            [63, 16],
            [52, 25],
        ]
            .map(
                ([x, y]) =>
                    FE(x - 1.5, y - 4, 3.2, 2, '#eef8ff', 0.9, -15) +
                    FE(x + 1.5, y - 4, 2.8, 1.8, '#eef8ff', 0.85, 15) +
                    E(x, y, 4.6, 3.2, '#ffd23f', 0, 1.6) +
                    L(`M${x - 1} ${y - 2.8} L${x - 1} ${y + 2.8} M${x + 1.6} ${y - 2.8} L${x + 1.6} ${y + 2.8}`, 1.2) +
                    FC(x + 3, y - 0.5, 0.8, O),
            )
            .join(''),
    horse: (o = {}) =>
        SHADOW(40, 74, 27, 3.5) +
        // quatre jambes fines élancées (arrière-plan plus sombre) et sabots noirs
        L('M22 50 Q19 60 21 71 M48 51 L47 71', 5.4, O) +
        L('M22 50 Q19 60 21 71 M48 51 L47 71', 2.6, '#7a4a24') +
        L('M30 52 L29 71 M55 50 Q57 60 56 71', 5.6, O) +
        L('M30 52 L29 71 M55 50 Q57 60 56 71', 2.8, '#9e5e30') +
        L('M18.5 72 L23.5 72 M26.5 72 L31.5 72 M44.5 72 L49.5 72 M53.5 72 L58.5 72', 3.4, '#2a1a10') +
        // queue fournie et ondoyante (variante longue coat 1 conservée)
        (o.coat === 1
            ? P('M14 37 Q0 46 3 70 Q9 58 16 48Z', '#3a2416', 2)
            : P('M14 38 Q3 43 5 61 Q10 53 16 47Z', '#3a2416', 2)) +
        L('M10 44 Q7 51 7 58', 1.1, '#5e3c24') +
        // corps de cheval galbé (croupe arrondie, dos légèrement creusé, poitrail musclé)
        P('M14 42 C13 31 23 30 34 31 C45 32 54 29 60 37 C63 45 58 53 47 54 C36 54 27 52 19 52 C14 51 14 47 14 42Z', '#b46e38', 2.4) +
        F('M18 47 Q34 54 53 51 Q59 48 60 44 Q50 50 36 50 Q24 50 18 47Z', '#8a4c22', 0.35) +
        HL(27, 36, 8, 2.6, -10, 0.4) +
        // encolure noble et tête fine avec liste blanche sur le chanfrein
        P('M49 36 Q55 22 60 11 Q63 6 69 9 L77 19 Q79 25 73 27 L66 25 Q63 34 60 43Z', '#b46e38', 2.4) +
        // crinière fluide (variantes coat 1 longue / coat 2 bouclée conservées)
        (o.coat === 1
            ? P('M59 11 Q45 21 45 44 L54 36 Q56 23 63 14Z', '#3a2416', 2)
            : o.coat === 2
              ? P('M59 12 Q51 21 51 36 L56 34 Q56 23 62 15Z', '#3a2416', 2) +
                puffs(
                    [
                        [57, 16],
                        [55, 21],
                        [54, 26],
                        [53, 31],
                    ],
                    2.4,
                    '#5e3a1e',
                )
              : P('M59 11 Q50 20 50 36 L56 33 Q57 22 63 14Z', '#3a2416', 2)) +
        // oreilles dressées, liste blanche, naseau doux et œil expressif
        P('M61 9 L59 2 L65 7Z', '#b46e38', 1.8) +
        P('M65 9 L66 3 L69 8Z', '#9e5e30', 1.6) +
        P('M68 10 Q72 15 75 21 L73 22 Q70 16 66 11Z', '#fff9ec', 0) +
        FE(73.8, 22.8, 3, 2.6, '#7a4a28', 0.65) +
        FE(74.4, 21.8, 1.3, 0.9, O, 0.95, 15) +
        L('M70.5 25 Q73 26.2 75.5 25', 1.1, O) +
        eye(67.2, 14.2) +
        HL(63, 12, 2.2, 0.8, -25, 0.4),
});

Object.assign(animals, {
    peacock: () =>
        SHADOW(40, 73, 22, 3.5) +
        [-60, -35, -10, 15, 40]
            .map(
                a => `<g transform="rotate(${a} 30 50)">${E(30, 22, 7, 22, '#2f9e8f', 0, 1.8) + C(30, 10, 4.5, '#3f6fb5', 1.4) + FC(30, 10, 2, '#ffd23f')}</g>`,
            )
            .join('') +
        leg('M40 58 L39 70', '#8f8574') +
        leg('M48 58 L49 70', '#8f8574') +
        E(44, 50, 12, 10, '#3f6fb5') +
        P('M50 44 C52 34 54 24 58 20 C62 18 66 22 64 26 C60 30 58 36 56 46Z', '#3f6fb5') +
        P('M64 24 L71 25 L64 28Z', '#f5a623', 1.6) +
        eye(61, 22) +
        L('M60 18 L58 12 M62 18 L62 11 M64 19 L66 13', 1.4) +
        FC(58, 12, 1.6, '#2f9e8f') +
        FC(62, 11, 1.6, '#2f9e8f') +
        FC(66, 13, 1.6, '#2f9e8f') +
        HL(40, 45, 5, 2.5, -20, 0.5),
    // 1.21.3 : alpaga refait (laine en nuage, cou courbe, houppe, oreilles en banane)
    alpaca: (o = {}) => {
        const long = o.coat === 1,
            curly = o.coat === 2;
        const body = [
            [20, 45],
            [25, 39],
            [33, 36.5],
            [42, 37.5],
            [50, 41],
            [53.5, 47],
            [48, 53.5],
            [38, 55.5],
            [28, 55],
            [21, 51.5],
            [36, 46, 13],
        ];
        const fringe = long
            ? [
                  [23, 59, 3.2, 6.5],
                  [31, 60, 3.2, 7.5],
                  [40, 60, 3.2, 7.5],
                  [48, 58, 3.2, 6.5],
              ]
                  .map(([x, y, rx, ry]) => E(x, y, rx, ry, ALP_CREAM, 0, 2))
                  .join('')
            : '';
        return (
            SHADOW(38, 73, 24, 3.4) +
            alpLeg(25, 54, 17) +
            alpLeg(32, 56, 16) +
            alpLeg(47, 56, 16) +
            alpLeg(54, 54, 17) +
            fringe +
            // cou : une courbe douce, qui part du poitrail
            P('M44 47 C45 34 50 25 55 19 L65 23.5 C62 31 60 41 58.5 52Z', ALP_CREAM, 2) +
            (long
                ? alpCloud(
                      [
                          [52, 28],
                          [51.5, 35],
                          [52.5, 42],
                          [56.5, 32],
                          [56, 40],
                      ],
                      3.8,
                  )
                : '') +
            // queue
            alpCloud([[14.5, 44, 4]], 4) +
            // corps
            alpCloud(body, 7) +
            FE(36, 53, 14, 3.6, ALP_FAWN, 0.5) +
            HL(29, 41.5, 5.5, 2.2, -10, 0.75) +
            (curly
                ? [
                      [24, 44],
                      [32, 41],
                      [40, 42.5],
                      [47, 46],
                      [29, 51],
                      [38, 51.5],
                      [45, 51],
                  ]
                      .map(([x, y]) => C(x, y, 2.5, 'none', 1.1))
                      .join('')
                : '') +
            // tête et museau
            E(62, 17, 8.4, 7.4, ALP_CREAM, -10, 2) +
            E(70, 20.6, 4.6, 3.5, ALP_FAWN, -10, 2) +
            FC(71.8, 19.6, 1, O) +
            FC(69.8, 22, 0.7, O, 0.8) +
            L('M68.4 23 Q70.8 24.6 73 22.6', 1.1) +
            // oreilles en banane
            P('M57.5 11.5 Q53.5 4 57.2 2 Q61.2 4 61 11.5Z', ALP_CREAM, 1.8) +
            FE(58.2, 7.8, 1, 3, '#f2b9b0', 0.85) +
            P('M64.5 10.5 Q64 3 67.6 2.6 Q70.4 5.4 68 11.8Z', ALP_CREAM, 1.8) +
            FE(66.8, 7.6, 1, 3, '#f2b9b0', 0.85) +
            // houppe : un seul nuage sur le front
            alpCloud(
                [
                    [57.6, 12.6, 3.2],
                    [61.2, 10.6, 4],
                    [65.4, 11.4, 3.4],
                ],
                3.4,
                1.8,
            ) +
            // œil
            FC(64.2, 16.6, 2.2, O) +
            FC(65, 15.8, 0.75, '#fff') +
            L('M62.2 14 Q64.2 13 66 14', 1.1)
        );
    },
    buffalo: (o = {}) =>
        SHADOW(38, 74, 27, 3.6) +
        // quatre pattes robustes (arrière-plan plus sombre) et sabots noirs
        L('M19 52 L18 71 M46 53 L46 71', 6.4, O) +
        L('M19 52 L18 71 M46 53 L46 71', 3.4, '#3a3f48') +
        L('M28 54 L28 71 M55 52 L55 71', 6.6, O) +
        L('M28 54 L28 71 M55 52 L55 71', 3.6, '#4f5662') +
        L('M15.5 72 L21 72 M25.5 72 L31 72 M43.5 72 L49 72 M52.5 72 L58 72', 3.4, '#22242a') +
        // queue fine à toupet sombre
        L('M10 38 Q4 47 7 56', 2.4, O) +
        P('M5 55 Q7 62 10 56Z', '#2d3138', 1.4) +
        // corps puissant de bufflonne au garrot bombé et robe gris-ardoise lustrée
        P('M9 44 C8 30 18 28 33 27 C45 25 56 27 61 36 C64 46 59 58 47 59 C34 60 22 59 14 55 C9 52 9 48 9 44Z', '#58606c', 2.4) +
        F('M14 50 Q32 59 52 56 Q58 53 60 47 Q48 54 34 54 Q21 54 14 50Z', '#3a404a', 0.45) +
        HL(25, 33, 8, 2.6, -10, 0.35) +
        // oreilles larges derrière les cornes
        P('M52 29 Q45 31 46 37 Q51 36 54 33Z', '#484e58', 1.8) +
        P('M74 29 Q80 31 79 37 Q74 36 72 33Z', '#484e58', 1.8) +
        // grandes cornes striées en croissant (variantes horns 0..3 conservées)
        (o.horns === 1
            ? ''
            : o.horns === 2
              ? P('M52 23 Q30 11 32 30 Q39 22 54 27Z', '#dfd6c4', 1.9) + P('M75 23 Q86 12 84 29 Q80 22 73 27Z', '#dfd6c4', 1.9)
              : o.horns === 3
                ? horn('M55 22 Q41 16 48 4', '#dfd6c4', 4.6) + horn('M73 22 Q83 14 77 4', '#dfd6c4', 4.6)
                : P('M53 23 Q37 14 41 27 Q45 23 54 27Z', '#dfd6c4', 1.9) + P('M75 23 Q86 14 82 27 Q79 23 73 27Z', '#dfd6c4', 1.9)) +
        // tête noble et douce de bufflonne (yeux exactement en [58, 29] et [70, 29] pour genes.js)
        P('M52 32 C52 21 60 19 64 19 C68 19 76 21 76 32 C76 41 72 47 64 47 C56 47 52 41 52 32Z', '#626a78', 2.4) +
        // toupet frontal frisé discret
        P('M58 21 Q64 17 70 21 Q67 24 61 24Z', '#3f444e', 1.4) +
        // large mufle chaud velouté
        E(64, 41, 9.6, 6, '#968b7c', 0, 2) +
        FE(60.2, 40.6, 1.7, 1.2, O) +
        FE(67.8, 40.6, 1.7, 1.2, O) +
        L('M61 44 Q64 45.4 67 44', 1.2, O) +
        eye(58, 29) +
        eye(70, 29),
    donkey: (o = {}) =>
        SHADOW(38, 73, 25, 3.5) +
        // pattes grises fines (arrière-plan plus sombre) et sabots sombres
        L('M20 51 L19 70 M46 52 L46 70', 5.6, O) +
        L('M20 51 L19 70 M46 52 L46 70', 2.8, '#8a909a') +
        L('M28 53 L28 70 M54 51 L54 70', 5.8, O) +
        L('M28 53 L28 70 M54 51 L54 70', 3, '#aeb4bc') +
        L('M16.5 71 L22 71 M25.5 71 L31 71 M43.5 71 L49 71 M51.5 71 L57 71', 3.4, '#32261e') +
        // queue fine à toupet noir
        L('M11 37 Q4 44 6 54', 2.4, O) +
        P('M4 53 Q6 60 9 54Z', '#3a2c24', 1.4) +
        // corps d'ânesse de Provence au ventre crème et croix de Saint-André sur l'épaule
        P('M11 43 C10 31 20 30 33 30 C46 30 56 30 59 39 C61 48 56 55 44 56 C32 56 22 55 15 52 C11 50 11 47 11 43Z', '#aeb4bc', 2.4) +
        F('M18 49 Q34 56 50 53 Q56 50 57 46 Q46 52 34 52 Q23 52 18 49Z', '#eef2f5', 0.92) +
        // bande cruciale (croix de Saint-André) sur le dos et l'épaule
        L('M18 32 Q34 31 49 32 M44 31 L43 44', 2.4, '#5c5856') +
        HL(26, 36, 7, 2.2, -8, 0.4) +
        // encolure et tête expressive
        P('M48 37 Q54 24 58 14 Q62 10 68 13 L75 23 Q77 29 71 32 L63 30 Q60 36 58 43Z', '#aeb4bc', 2.4) +
        // grandes oreilles veloutées d'âne bordées de gris foncé et intérieur rose doux
        E(55.5, 9, 3.6, 8.6, '#aeb4bc', -16, 2) +
        FE(55.6, 9.6, 1.6, 5.4, '#f4b4c0', 0.85, -16) +
        E(64.5, 9, 3.6, 8.6, '#aeb4bc', 16, 2) +
        FE(64.4, 9.6, 1.6, 5.4, '#f4b4c0', 0.85, 16) +
        // crinière brosse ou longue/bouclée selon o.coat
        (o.coat === 1
            ? P('M58 11 Q47 21 48 37 L54 34 Q54 22 61 13Z', '#524c48', 2)
            : o.coat === 2
              ? puffs(
                    [
                        [57, 13],
                        [54, 18],
                        [52, 23],
                        [51, 28],
                        [51, 33],
                    ],
                    2.6,
                    '#524c48',
                )
              : P('M57 14 Q50 22 50 35 L55 34 Q55 24 60 16Z', '#524c48', 1.8)) +
        // museau blanc-crème velouté, sourire doux et grand œil cerclé de clair
        E(71.2, 26.8, 5.4, 4.2, '#f4f7f9', -8, 1.8) +
        FE(72.6, 25.8, 1.2, 0.9, O, 0.9, 15) +
        L('M68.5 29.2 Q71.2 30.6 74 29', 1.1, O) +
        FE(64.2, 18.2, 4, 3.4, '#eef2f5', 0.85) +
        eye(64.2, 18.2),
});

Object.assign(animals, {
    turkey: () =>
        SHADOW(40, 72, 21, 3.5) +
        [-60, -35, -10, 15, 40]
            .map(
                a => `<g transform="rotate(${a} 26 44)">${E(26, 22, 6, 16, '#8b5a2b', 0, 2) + FE(26, 12, 3, 4, '#e8a93a') + FE(26, 10, 1.6, 2, '#f7f3ea')}</g>`,
            )
            .join('') +
        leg('M36 60 L35 70 M32 71 L38 71', '#f5a623') +
        leg('M46 60 L47 70 M44 71 L50 71', '#f5a623') +
        E(40, 48, 15, 14, '#6d4a2e') +
        L('M30 46 Q40 52 50 46 M32 54 Q40 58 48 54', 1.4, '#3a2618') +
        P('M50 44 C48 34 50 24 56 22 C62 22 62 30 58 36 L56 44Z', '#8f8574') +
        C(57, 24, 6, '#a8b0b8') +
        P('M62 24 L68 27 L62 29Z', '#f5a623', 2) +
        P('M58 28 Q62 34 58 40 Q55 34 57 28Z', '#e2412f', 1.8) +
        eye(57, 22),
});
