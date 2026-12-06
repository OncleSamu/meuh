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
    // le canard colvert : tête vert émeraude irisée, collier blanc, poitrail acajou, aile à miroir bleu et boucle noire
    duck: () =>
        SHADOW(38, 72, 20, 3.5) +
        // pattes palmées orange vif
        L('M32 60 L31 70 M27 71 L35 71 M42 60 L43 70 M40 71 L48 71', 3.4, O) +
        L('M32 60 L31 70 M27 71 L35 71 M42 60 L43 70 M40 71 L48 71', 1.8, '#f59c24') +
        // queue relevée à plume bouclée noire de mâle colvert
        P('M13 45 C6 39 9 30 16 33 C20 38 22 41 22 44Z', '#342824', 2.1) +
        L('M13 39 Q9 34 13 30 Q16 29 16 33', 1.8, '#fffaf0') +
        // corps gris perle galbé
        P(
            'M16 46 C14 34 24 30 34 34 C40 36 44 38 46 34 C46 25 46 17 54 15 C62 13 67 21 64 28 C62 34 56 36 56 44 C56 58 44 64 32 62 C22 60 17 54 16 46Z',
            '#d2d8de',
            2.4,
        ) +
        F('M20 53 Q34 63 52 54 Q45 61 32 61 Q23 60 20 53Z', '#9ca5b0', 0.55) +
        // tête vert émeraude profond avec reflet sarcelle, collier blanc net et poitrail marron glacé
        P('M46 34 C46 25 46 17 54 15 C62 13 67 21 64 28 C62 32 58 34 57 36 Q52 38 46 34Z', '#227e46', 0) +
        FE(53, 20, 4.4, 2.2, '#4cc47c', 0.45, -20) +
        P('M46 37 Q52 41 57 39 Q59 48 52 53 Q45 51 43 42Z', '#8c482a', 0) +
        L('M46 35 Q52 39.5 57 37', 3, '#ffffff') +
        P(
            'M16 46 C14 34 24 30 34 34 C40 36 44 38 46 34 C46 25 46 17 54 15 C62 13 67 21 64 28 C62 34 56 36 56 44 C56 58 44 64 32 62 C22 60 17 54 16 46Z',
            'none',
            2.4,
        ) +
        // aile sculptée à miroir bleu roi bordé de blanc
        P('M21 44 Q33 38 44 45 Q40 55 25 54 Q20 51 21 44Z', '#aeb7c2', 1.9) +
        R(28, 44.5, 9, 3.6, 1.5, '#3468b8', 1.3) +
        L('M28 48.8 L37 48.8', 1.4, '#fffaf0') +
        // bec jaune bouton d'or à ongle sombre et œil malicieux
        P('M62 23.5 L75 26 Q75 30.5 70 31.5 L62 30.5Z', '#f6c83c', 2.1) +
        L('M64 28.5 L73 28.5', 1.1, '#c88c1a') +
        FC(72.6, 27.6, 1, '#5a3a18') +
        eye(58, 22) +
        HL(52, 19, 2.8, 1.3, -20, 0.55),
    rabbit: (o = {}) =>
        SHADOW(40, 72, 23, 3.5) +
        // longues oreilles dressées (ou tombantes si o.ears === 1)
        (o.ears === 1
            ? ''
            : E(53.5, 15, 4.6, 14.5, '#aeb5be', -14, 2.2) +
              FE(53.6, 16, 2.1, 9.6, '#f6aab8', 0.9, -14) +
              E(63, 16.5, 4.6, 14.5, '#aeb5be', 14, 2.2) +
              FE(63, 17.5, 2.1, 9.6, '#f6aab8', 0.9, 14)) +
        // pompon de queue blanc tout doux
        C(16.5, 54, 7.2, '#fffdf8', 2.2) +
        // corps rond blotti gris-argenté avec ventre clair et cuisse repliée
        P('M15 54 C14 40 25 36 38 38 C50 40 56 47 55 57 C54 66 43 69 30 68 C19 67 15 62 15 54Z', '#b2b9c2', 2.4) +
        F('M22 61 Q36 69 51 62 Q44 67 32 67 Q25 66 22 61Z', '#e4e8ee', 0.9) +
        P('M23 52 Q34 48 39 58 Q36 67 24 65 Q20 60 23 52Z', '#a2aab4', 1.8) +
        // grande patte arrière et petite patte avant dodue
        E(32, 67, 9.5, 4, '#cfd5dc', 0, 2.1) +
        E(51, 67.5, 5.8, 3.6, '#cfd5dc', 0, 2.1) +
        // tête ronde attachante, joues claires, nez rose et moustaches
        C(58, 38, 12.2, '#b8bfc8', 2.4) +
        FE(59, 44.5, 7.5, 5, '#edf0f4', 0.92) +
        (o.ears === 1
            ? E(47.5, 42, 4.6, 13, '#aeb5be', 18, 2.1) +
              FE(47.5, 43, 2, 8.2, '#f6aab8', 0.9, 18) +
              E(68.5, 41, 4.4, 12, '#aeb5be', -22, 2.1)
            : '') +
        // œil exactement en [61, 35] pour genes.js EYES
        eye(61, 35) +
        FE(61.5, 41.2, 2.6, 1.5, '#f69aa8', 0.55) +
        P('M67 40 Q69 39 70.5 41 Q69 43.2 67 41.8Z', '#f48c98', 1.2) +
        L('M67 43 Q69 44.5 71 43 M69 43.5 L75 42.5 M69 44.8 L75 46.5', 1.1, O) +
        HL(27, 45, 5.5, 2.4, -18, 0.48),
    goat: (o = {}) =>
        SHADOW(40, 74, 25, 3.5) +
        // pattes agiles (arrière-plan plus sombre) et sabots fendus
        L('M22 52 L21 70 M46 53 L46 70', 5.4, O) +
        L('M22 52 L21 70 M46 53 L46 70', 2.6, '#d6c6aa') +
        L('M30 53 L29 70 M54 52 L54 70', 5.6, O) +
        L('M30 53 L29 70 M54 52 L54 70', 2.8, '#efe4ce') +
        L('M18.5 71 L24 71 M26.5 71 L32 71 M43.5 71 L49 71 M51.5 71 L57 71', 3.4, '#3a2a1e') +
        // petite queue gaie dressée
        P('M14 38 Q7 33 10 26 Q15 28 17 36Z', '#e4d6bc', 2) +
        // corps de chèvre alpine galbé avec selle fauve douce
        P('M13 43 C12 31 22 30 34 31 C45 32 54 30 58 38 C60 47 55 55 44 56 C32 56 22 55 16 51 C13 49 13 46 13 43Z', '#f5ecda', 2.4) +
        F('M21 32 Q34 29 44 35 Q40 46 27 45 Q19 42 21 32Z', '#dfc9a4', 0.75) +
        F('M18 49 Q34 56 51 52 Q56 49 57 45 Q46 52 34 52 Q23 52 18 49Z', '#d6c4a4', 0.45) +
        HL(25, 36, 6, 2, -10, 0.5) +
        // collier de pré vert sauge et petite clochette dorée
        L('M50 38 Q56 44 62 40', 3, '#4c8e58') +
        C(56, 44, 2.2, '#f0be42', 1.3) +
        // cornes striées (variantes o.horns 0..3 conservées)
        (o.horns === 1
            ? ''
            : o.horns === 2
              ? horn('M58 18 Q48 0 34 4', '#d4c09c', 4.5) + horn('M66 18 Q76 0 79 10', '#d4c09c', 4.5)
              : o.horns === 3
                ? horn('M58 18 Q46 8 54 0', '#d4c09c', 4.5) + horn('M66 18 Q78 8 70 0', '#d4c09c', 4.5)
                : horn('M58 18 Q53 6 45 6', '#d4c09c', 4.5) + horn('M66 18 Q69 6 77 8', '#d4c09c', 4.5)) +
        // oreilles mobiles ou tombantes (o.ears)
        (o.ears === 1
            ? E(51.5, 29, 3.2, 7.2, '#f5ecda', 25, 2) + E(72.5, 30, 3.2, 7.2, '#f5ecda', -25, 2)
            : E(51.5, 22, 6.4, 3.2, '#f5ecda', -28, 2) +
              FE(51.5, 22.4, 3.6, 1.3, '#f2b4b8', 0.75, -28) +
              E(73, 24, 6.4, 3.2, '#f5ecda', 28, 2) +
              FE(73, 24.4, 3.6, 1.3, '#f2b4b8', 0.75, 28)) +
        // tête fine de chèvre, barbiche soyeuse et sourire espiègle
        P('M54 22 C54 14 70 14 70 22 L68 38 Q62 44 56 38Z', '#f5ecda', 2.4) +
        P('M58 40 Q62 53 66 40 Q62 44 58 40Z', '#e2d2b4', 1.8) +
        E(62, 37, 5, 3.2, '#eadbc2', 0, 0) +
        eye(58, 26) +
        eye(66, 26) +
        FE(59.4, 36.2, 1.3, 1, O) +
        FE(64.6, 36.2, 1.3, 1, O) +
        L('M59.5 39 Q62 40.4 64.5 39', 1.1, O),
    chicken: () =>
        SHADOW(38, 72, 19, 3.5) +
        // pattes fines orange doré à trois doigts
        L('M32 60 L31 70 M27 71 L35 71 M42 60 L43 70 M39 71 L47 71', 3.2, O) +
        L('M32 60 L31 70 M27 71 L35 71 M42 60 L43 70 M39 71 L47 71', 1.6, '#f5a024') +
        // queue en éventail de trois plumes crème relevées
        P('M17 45 C7 41 6 29 14 25 C17 31 19 36 22 41Z', '#f7eedc', 2.2) +
        P('M19 42 C12 35 13 24 20 23 C22 29 23 35 24 40Z', '#fffaf0', 2) +
        // crête rouge vif bien découpée
        P('M43 18 C43 11 49 11 50 16 C52 9 59 11 56 18 C61 17 61 23 55 23Z', '#e23a2c', 2.1) +
        // corps rond chaleureux de poule fermière
        P('M17 46 C14 34 22 26 34 27 C37 17 49 14 54 23 C58 29 57 36 53 41 C56 54 46 63 33 63 C24 63 18 56 17 46Z', '#fffaf0', 2.4) +
        F('M21 54 Q34 63 50 54 Q45 61 33 61 Q24 61 21 54Z', '#e6d6bc', 0.65) +
        // aile galbée à plumes douces
        P('M22 43 Q33 36 44 43 Q41 54 26 53 Q21 49 22 43Z', '#f4e6ce', 2) +
        L('M26 45 Q32 48 39 45 M28 49 Q33 51 38 49', 1.3, '#cbb694') +
        // bec doré, barbillon rouge, joue rosée et œil vif
        P('M57 26 L66.5 29 L57 32.5Z', '#f5a623', 2) +
        E(56, 36, 2.8, 3.8, '#e23a2c', 0, 1.8) +
        FE(52, 31, 2.4, 1.4, '#f49aa0', 0.5) +
        eye(51, 26) +
        HL(26, 35, 5, 2.4, -28, 0.7),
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
            SHADOW(38, 72, 23, 3.5) +
            // pattes fines sombres (#342824 arrière-plan, #4a3b35 avant-plan — remplacées par brun sur la brebis)
            L('M25 54 L25 69 M44 55 L44 69', 5.6, O) +
            L('M25 54 L25 69 M44 55 L44 69', 2.6, '#342824') +
            L('M33 55 L33 70 M51 53 L51 69', 5.8, O) +
            L('M33 55 L33 70 M51 53 L51 69', 2.8, '#4a3b35') +
            L('M22.5 70 L27.5 70 M30.5 71 L35.5 71 M41.5 70 L46.5 70 M48.5 70 L53.5 70', 3.2, '#241a16') +
            // toison nuageuse bien rebondie avec modelé crème doux
            pts.map(([x, y]) => C(x, y, o.coat === 1 ? 10.2 : 8.4, '#faf5ea', 2.4)).join('') +
            FE(36, 43, o.coat === 1 ? 22 : 20, o.coat === 1 ? 15 : 13, '#faf5ea') +
            pts.map(([x, y]) => FC(x, y, o.coat === 1 ? 8.8 : 7, '#faf5ea')).join('') +
            F('M19 52 Q35 61 52 52 Q46 58 35 58 Q25 58 19 52Z', '#e0d2ba', 0.6) +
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
                : L('M26 39 Q30 42 34 39 M38 45 Q42 48 46 45 M28 49 Q32 51 35 49', 1.2, '#dcd0ba')) +
            HL(27, 34, 6, 2.6, -20, 0.78) +
            // oreilles tombantes, tête expressive et toupet laineux
            E(51.5, 32, 6.2, 3.2, '#4a3b35', -28, 2) +
            E(67.5, 34, 5.4, 2.8, '#4a3b35', 34, 2) +
            E(60, 40.5, 9.2, 11.5, '#4a3b35', 14, 2.4) +
            // toupet de laine en nuage sur le front
            C(55.5, 29.5, 4.4, '#faf5ea', 2) +
            C(60.5, 28.5, 4.8, '#faf5ea', 2) +
            FC(58, 29.5, 4.4, '#faf5ea') +
            // yeux exactement centrés en [58.6, 41.5] et [64.6, 39.5] pour genes.js EYES
            FC(58, 41, 2.7, '#fff') +
            FC(64, 39, 2.7, '#fff') +
            FC(58.6, 41.5, 1.5, O) +
            FC(64.6, 39.5, 1.5, O) +
            FC(59.2, 40.8, 0.5, '#fff') +
            FC(65.2, 38.8, 0.5, '#fff') +
            FE(56.6, 45.2, 1.8, 1.1, '#ef9690', 0.45) +
            FE(66, 43.2, 1.8, 1.1, '#ef9690', 0.45) +
            FE(62.8, 47.4, 2.8, 1.4, '#241a16') +
            L('M60.8 49.4 Q63 50.6 65 49', 1.1, '#241a16') +
            (o.horns >= 2 ? curl(54, 30, 1) + (o.horns === 3 ? curl(68, 32, -1) : '') : '')
        );
    },
    cow: (o = {}) =>
        SHADOW(38, 73, 27, 3.6) +
        // pattes laitières (arrière-plan crème ombré, avant-plan blanc) et sabots noirs
        L('M19 52 L18 70 M44 53 L44 70', 6.2, O) +
        L('M19 52 L18 70 M44 53 L44 70', 3.2, '#e2ddd4') +
        L('M28 53 L28 71 M54 52 L54 70', 6.4, O) +
        L('M28 53 L28 71 M54 52 L54 70', 3.4, '#ffffff') +
        L('M15.5 71 L21 71 M25.5 72 L31 72 M41.5 71 L47 71 M51.5 71 L57 71', 3.4, '#2f2420') +
        // queue souple à toupet noir
        L('M10 37 Q3 46 6 54', 2.4, O) +
        P('M4 53 Q6 60 9.5 54Z', '#3a2a26', 1.5) +
        // pis rose doux avec petits trayons
        E(32.5, 58, 6.4, 3.6, '#f6aca4', 0, 2) +
        L('M30 60 L29.5 62.5 M35 60 L35.5 62.5', 1.8, '#e88b82') +
        // corps galbé de vache laitière Holstein (dos doucement creusé, flancs pleins)
        P('M9 43 C8 30 19 29 33 29 C46 29 56 28 60 37 C63 47 58 57 46 58 C33 59 22 58 14 54 C9 52 9 47 9 43Z', '#fffdf8', 2.4) +
        F('M14 50 Q32 58 52 55 Q58 52 59 47 Q48 54 34 54 Q21 54 14 50Z', '#e4ddd0', 0.5) +
        // taches Holstein organiques bien équilibrées
        F('M18 30 C25 30 29 36 24 42 C20 46 13 43 12 37 C12 32 15 30 18 30Z', '#3a2a26') +
        F('M37 44 C45 42 50 48 46 54 C42 57 34 55 34 50 C34 46 35 45 37 44Z', '#3a2a26') +
        F('M44 30 Q51 30 53 36 Q48 39 43 35 Q42 32 44 30Z', '#3a2a26') +
        HL(23, 33, 6, 2, -10, 0.5) +
        // cornes ivoire (variantes o.horns 0..3 conservées)
        (o.horns === 1
            ? ''
            : o.horns === 2
              ? horn('M57 19 Q46 14 42 4') + horn('M71 19 Q82 14 79 4')
              : o.horns === 3
                ? horn('M57 19 Q44 12 52 2') + horn('M71 19 Q84 12 76 2')
                : horn('M57 19 Q54 11 58 8') + horn('M71 19 Q74 11 70 8')) +
        // grandes oreilles veloutées doublées de rose
        E(51.5, 24.5, 6.4, 3.2, '#fffdf8', -24, 2) +
        FE(51.5, 25, 3.6, 1.3, '#f6b2b0', 0.85, -24) +
        E(76.5, 24.5, 6.4, 3.2, '#fffdf8', 24, 2) +
        FE(76.5, 25, 3.6, 1.3, '#f6b2b0', 0.85, 24) +
        // tête douce de vache, tache sur l'œil, mufle rose souriant et yeux en [59,29] et [69,29]
        P('M52 31 C52 20 59 17 64 17 C69 17 76 20 76 31 C76 41 72 46 64 46 C56 46 52 41 52 31Z', '#fffdf8', 2.4) +
        F('M54 22 Q60 18 65 23 Q64 29 57 30 Q53 27 54 22Z', '#3a2a26') +
        E(64, 40, 10.4, 6.5, '#f6aea6', 0, 2.1) +
        FE(60, 39.6, 1.7, 1.2, O) +
        FE(68, 39.6, 1.7, 1.2, O) +
        L('M61 43 Q64 44.6 67 43', 1.2, O) +
        eye(59, 29) +
        eye(69, 29),
    pig: (o = {}) =>
        SHADOW(38, 72, 24, 3.5) +
        // pattes dodues roses (arrière-plan plus soutenu) et petits sabots sombres
        L('M24 54 L24 68 M45 56 L45 69', 6, O) +
        L('M24 54 L24 68 M45 56 L45 69', 3, '#e48c9e') +
        L('M33 56 L33 70 M52 54 L52 68', 6.2, O) +
        L('M33 56 L33 70 M52 54 L52 68', 3.2, '#f8acc0') +
        L('M21.5 69 L26.5 69 M30.5 71 L35.5 71 M42.5 70 L47.5 70 M49.5 69 L54.5 69', 3.2, '#4a2e28') +
        // petite queue en tire-bouchon joyeuse
        L('M14 40 C7 37 9 29 15 32 C19 35 13 40 10 35', 2.5, O) +
        // corps rond grassouillet de cochon avec modelé corail tendre
        E(37, 45, 24, 17, '#f8aec0', 0, 2.4) +
        F('M17 50 Q36 63 56 52 Q49 60 36 60 Q24 60 17 50Z', '#e48498', 0.48) +
        HL(28, 35, 8, 2.8, -15, 0.55) +
        // oreilles dressées (ou rabattues si o.ears === 1)
        (o.ears === 1
            ? ''
            : P('M48 27 L52 15 L61 25Z', '#ee8ca2', 2.2) +
              P('M52 24 L53.5 19 L58 24Z', '#f9c2d0', 0) +
              P('M63 27 L71 17 L72 30Z', '#ee8ca2', 2.2) +
              P('M65 26 L69.5 21 L70 28Z', '#f9c2d0', 0)) +
        // tête ronde souriante, groin ovale et yeux exactement en [57,36] et [65,34]
        C(60, 40, 13.2, '#f8b2c4', 2.4) +
        (o.ears === 1
            ? P('M48 30 Q45 22 56 27 Q56 35 50 37Z', '#ee8ca2', 2) + P('M64 27 Q72 20 72 30 Q70 37 64 34Z', '#ee8ca2', 2)
            : '') +
        E(70, 43.8, 6.6, 5.5, '#ee8ca2', 0, 2) +
        FE(68, 43.6, 1.3, 1.9, O) +
        FE(72, 43.6, 1.3, 1.9, O) +
        L('M61 48 Q64.5 50.2 68 48', 1.3, O) +
        eye(57, 36) +
        eye(65, 34) +
        FE(54.2, 43.6, 2.8, 1.8, '#ff7d9a', 0.65),
});

Object.assign(animals, {
    // l'oie grise : port altier, long cou courbe, ventre neige, aile stratifiée et bec orange à tubercule
    goose: () =>
        SHADOW(38, 72, 22, 3.5) +
        // pattes palmées orange vif
        L('M32 60 L31 70 M27 71 L35 71 M44 60 L45 70 M41 71 L49 71', 3.4, O) +
        L('M32 60 L31 70 M27 71 L35 71 M44 60 L45 70 M41 71 L49 71', 1.8, '#f08a24') +
        // queue relevée bordée de blanc
        P('M12 46 C5 40 8 29 15 32 C19 37 20 41 21 44Z', '#888f9a', 2.1) +
        L('M10 38 Q13 36 16 39', 1.4, '#f8f8f5') +
        // corps noble gris perle à long cou gracieux et ventre neige
        P(
            'M14 46 C12 34 24 30 36 36 C42 38 46 36 48 30 C48 18 50 10 56 8 C64 6 68 14 66 20 C64 24 60 26 58 32 C58 46 56 60 34 62 C22 62 15 56 14 46Z',
            '#bec4cc',
            2.4,
        ) +
        F('M17 51 Q30 61 46 58 Q55 54 57 45 Q47 54 34 54 Q23 54 17 51Z', '#f8f8f4', 1) +
        P('M48 30 C48 18 50 10 56 8 C64 6 68 14 66 20 C64 24 60 26 58 32 Q53 34 48 30Z', '#8a919c', 0) +
        P(
            'M14 46 C12 34 24 30 36 36 C42 38 46 36 48 30 C48 18 50 10 56 8 C64 6 68 14 66 20 C64 24 60 26 58 32 C58 46 56 60 34 62 C22 62 15 56 14 46Z',
            'none',
            2.4,
        ) +
        // grande aile stratifiée à liserés clairs
        P('M21 43 Q34 36 48 43 Q44 54 27 54 Q20 50 21 43Z', '#969da8', 2) +
        L('M25 45 Q34 49 44 45 M27 50 Q34 53 42 49', 1.4, '#e6eaef') +
        // bec orange puissant avec bouton frontal et œil vif
        P('M64 14 L76 17 Q76 21.5 71.5 22.5 L64 21.5Z', '#f08a24', 2.1) +
        L('M65 19.2 L74 19.5', 1.1, '#b85a10') +
        C(65, 13.2, 2.3, '#f08a24', 1.6) +
        eye(60, 13.2) +
        HL(24, 39, 5.5, 2.2, -18, 0.5),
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
        SHADOW(40, 73, 23, 3.5) +
        // roue majestueuse de 7 plumes émeraude-turquoise ornées d'ocelles saphir et or
        [-64, -44, -24, -4, 16, 36, 54]
            .map(
                (a, k) =>
                    `<g transform="rotate(${a} 34 50)">` +
                    E(34, 23, 6.2, 22, k % 2 ? '#238e84' : '#2ea894', 0, 1.8) +
                    E(34, 11.5, 4.2, 5.2, '#f2c848', 0, 1.2) +
                    E(34, 11, 2.7, 3.4, '#2f5cb0', 0, 0) +
                    FC(34, 10.6, 1.3, '#182b5c') +
                    `</g>`,
            )
            .join('') +
        // pattes fines et doigts posés
        L('M40 58 L39 70 M35.5 71 L42.5 71 M48 58 L49 70 M45.5 71 L52.5 71', 2.8, O) +
        L('M40 58 L39 70 M35.5 71 L42.5 71 M48 58 L49 70 M45.5 71 L52.5 71', 1.4, '#b8a890') +
        // corps galbé bleu royal profond avec aile bronze-doré repliée
        P('M32 50 C31 41 39 38 48 40 C56 42 58 51 54 57 C48 62 34 61 32 50Z', '#2d5eb0', 2.3) +
        P('M36 46 Q44 42 52 48 Q48 55 37 54Z', '#c9944a', 1.5) +
        L('M39 48 L47 48 M40 51 L46 51', 1, '#7a4f22') +
        // long cou royal bleu-saphir irisé et petite tête à masque blanc
        P('M49 46 C51 35 53 23 58 19 C63 17 67 21 65 26 C61 30 59 38 57 48Z', '#2754a4', 2.3) +
        FE(60.5, 22.8, 3.4, 2.2, '#fffaf0', 0.92, -8) +
        // bec doré, œil brillant et aigrette couronnée à trois perles turquoise-or
        P('M64.5 23 L72 25 L64.5 28Z', '#f4a828', 1.8) +
        eye(61, 22.2) +
        L('M59 18 L56.5 11.5 M61.5 18 L61.5 10.5 M63.8 19 L66.5 12.5', 1.5, O) +
        C(56.5, 11.2, 1.9, '#2ea894', 1.1) +
        C(61.5, 10.2, 2, '#f2c848', 1.1) +
        C(66.5, 12.2, 1.9, '#2ea894', 1.1) +
        HL(54, 29, 1.6, 4.5, 12, 0.35),
    // alpaga : laine en nuage moelleux, collier andin brodé à pompons, cou courbe, houppe et oreilles en banane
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
            // cou : une courbe douce qui part du poitrail
            P('M44 47 C45 34 50 25 55 19 L65 23.5 C62 31 60 41 58.5 52Z', ALP_CREAM, 2.2) +
            // cordon andin tissé cramoisi et or autour du cou
            L('M50 32 Q56 36 62 33', 3, '#d43c44') +
            C(54, 36, 1.7, '#f4c848', 1) +
            C(58.5, 36.2, 1.7, '#4aa8c8', 1) +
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
            // queue en pompon
            alpCloud([[14.5, 44, 4.2]], 4.2) +
            // corps laineux moelleux
            alpCloud(body, 7.2) +
            F('M21 52 Q36 59 51 52 Q44 57 35 57 Q26 56 21 52Z', ALP_FAWN, 0.58) +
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
                : L('M28 45 Q32 48 36 45 M39 48 Q43 51 47 48', 1.2, ALP_FAWN)) +
            // tête douce, joue rosée et museau souriant
            E(62, 17, 8.6, 7.5, ALP_CREAM, -10, 2.2) +
            E(70.2, 20.6, 4.6, 3.6, ALP_FAWN, -10, 2) +
            FC(72, 19.6, 1, O) +
            L('M68.4 23 Q70.8 24.6 73 22.6', 1.1, O) +
            FE(64.5, 20.6, 2.2, 1.2, '#f29ea6', 0.48) +
            // oreilles en banane doublées de rose
            P('M57.5 11.5 Q53.5 4 57.2 2 Q61.2 4 61 11.5Z', ALP_CREAM, 1.9) +
            FE(58.2, 7.8, 1.1, 3, '#f2b9b0', 0.85) +
            P('M64.5 10.5 Q64 3 67.6 2.6 Q70.4 5.4 68 11.8Z', ALP_CREAM, 1.9) +
            FE(66.8, 7.6, 1.1, 3, '#f2b9b0', 0.85) +
            // houppe nuageuse sur le front
            alpCloud(
                [
                    [57.6, 12.6, 3.3],
                    [61.2, 10.6, 4.1],
                    [65.4, 11.4, 3.5],
                ],
                3.5,
                1.9,
            ) +
            // œil doux
            eye(64.2, 16.6) +
            L('M62 13.8 Q64.2 12.6 66.2 13.8', 1.1, O)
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
        SHADOW(40, 72, 22, 3.5) +
        // roue opulente de 7 plumes bronze à bandeau sombre et liseré crème
        [-64, -44, -24, -4, 16, 36, 54]
            .map(
                (a, k) =>
                    `<g transform="rotate(${a} 28 46)">` +
                    E(28, 22, 5.8, 17, k % 2 ? '#7c4c26' : '#965c2c', 0, 1.9) +
                    FE(28, 12, 3.6, 3.4, '#3a2214', 0.9) +
                    FE(28, 8.6, 3.2, 2.2, '#f4e6cc', 0.95) +
                    `</g>`,
            )
            .join('') +
        // pattes robustes orange doré
        L('M36 60 L35 70 M31 71 L38 71 M46 60 L47 70 M43 71 L50 71', 3.4, O) +
        L('M36 60 L35 70 M31 71 L38 71 M46 60 L47 70 M43 71 L50 71', 1.8, '#e89830') +
        // corps rond bombé brun-bronze à reflets cuivrés et aile galbée
        P('M25 48 C24 36 33 33 44 34 C54 35 58 43 56 52 C53 61 42 63 32 61 C26 59 25 54 25 48Z', '#6b4428', 2.4) +
        F('M29 55 Q41 63 53 55 Q48 61 38 61 Q32 60 29 55Z', '#462a16', 0.6) +
        P('M29 44 Q40 38 51 45 Q47 55 32 54 Q28 50 29 44Z', '#8c5630', 1.9) +
        L('M33 46 Q40 49 47 46 M34 50.5 Q40 53 46 50', 1.3, '#d89b4e') +
        // cou nu bleu-gris bleuté, caroncules rouge vif et pendeloque sur le bec
        P('M49 44 C47 34 50 23 56 21 C62 21 63 29 59 36 L57 44Z', '#7f90a4', 2.2) +
        C(57, 24, 6.2, '#96aac0', 2.1) +
        // barbillons caronculés rouge écarlate
        C(55.5, 34, 2.4, '#e03628', 1.4) +
        C(57.5, 37.5, 2.6, '#e03628', 1.4) +
        C(59.5, 33, 2.2, '#e03628', 1.4) +
        // bec doré et pendeloque (caroncule frontale) qui retombe devant le bec
        P('M62 24 L69.5 27 L62 29.5Z', '#f2a830', 1.8) +
        P('M61 23 Q66 23 65.5 31 Q63 31 61.5 26Z', '#e03628', 1.4) +
        eye(57.5, 22.5) +
        HL(36, 41, 4.5, 1.8, -14, 0.35),
});
