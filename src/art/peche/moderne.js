// 1.187 : dessins SVG de la Grande Pêche (10 nouveaux poissons, 18 plats, 2 coins, 2 amorces, vivier, coffre englouti).
import { C, E, F, FC, HL, L, P, R, SHADOW, items, ui } from '../kit.js';
import { fishBody2 } from '../items2.js';

const O = '#3a2618';
const spots = (list, c, r = 1.5) => list.map(([x, y]) => C(x, y, r, c, 0)).join('');
const eye = (x, y, r = 2.8) => C(x, y, r, '#ffffff', 1.4) + FC(x + 0.6, y, r / 2, O);
const plate = (rim = '#f6eedc', fill = '#fffaf0', inner = '') =>
    SHADOW(32, 56, 24, 3.6) +
    E(32, 41, 26, 15, rim, 2) +
    E(32, 40, 21, 11.5, fill, 1.4) +
    inner;
const bowl = (col = '#3f5a74', rim = '#d6c4a0', soup = '#f3d49c', inner = '') =>
    SHADOW(32, 56, 20, 3.4) +
    P('M10 34 Q10 54 32 54 Q54 54 54 34Z', col, 2) +
    E(32, 34, 22, 7.5, rim, 2) +
    E(32, 34, 19, 5.5, soup, 1.2) +
    inner;
const steam = () => L('M23 18 Q21 13 24 9 M32 16 Q30 11 33 7 M41 18 Q39 13 42 9', 1.5, 'rgba(255,255,255,.85)');

const NEW_FISH = {
    // omble chevalier : dos bleu-ardoise, ventre braise orangé, points crème
    arcticChar: fishBody2(
        '#4c6c82',
        '#f48844',
        '#3a586c',
        spots(
            [
                [19, 30],
                [26, 28],
                [33, 30],
                [40, 28],
                [23, 35],
                [31, 34],
                [38, 35],
            ],
            '#ffe8c8',
            1.7,
        ) + P('M25 43 L29 50 L34 44Z', '#e4622a', 1.4),
        '#f48844',
    ),
    // morue arctique : corps trapu gris-olive tacheté, barbillon au menton
    arcticCod: fishBody2(
        '#6f7b6a',
        '#edf0e6',
        '#5a6656',
        spots(
            [
                [20, 28],
                [26, 26],
                [32, 28],
                [39, 27],
                [44, 30],
                [24, 33],
                [35, 33],
            ],
            '#465042',
            1.8,
        ) +
            L('M12 41 Q10 46 13 48', 1.6, O) +
            L('M16 34 Q32 31 50 34', 1.2, '#f8faf4'),
        '#8b9684',
    ),
    // flétan : grand poisson plat losange brun-gris moucheté, yeux du même côté
    halibut:
        SHADOW(32, 57, 23, 3.2) +
        P('M6 34 Q18 14 36 16 Q50 20 55 31 L62 24 L60 34 L62 44 L55 37 Q50 48 36 52 Q18 54 6 34Z', '#8a7a62', 2) +
        F('M10 34 Q22 19 37 21 Q48 24 52 34 Q48 44 37 47 Q22 49 10 34Z', '#a4947a', 0.85) +
        spots(
            [
                [22, 26],
                [30, 24],
                [38, 27],
                [26, 36],
                [35, 38],
                [44, 33],
                [29, 44],
            ],
            '#5e503c',
            1.8,
        ) +
        eye(15, 29, 2.6) +
        eye(18, 36, 2.6) +
        HL(24, 24, 6, 1.4, -15, 0.45),
    // crabe royal : carapace rouge-orangé épineuse, longues pattes articulées
    kingCrab:
        SHADOW(32, 58, 24, 3.2) +
        L('M20 34 L8 24 L4 32 M20 38 L6 36 L3 46 M21 43 L8 48 L7 56 M44 34 L56 24 L60 32 M44 38 L58 36 L61 46 M43 43 L56 48 L57 56', 2.6, '#c43e26') +
        P('M18 28 Q14 14 23 12 Q26 16 22 24Z', '#d84e30', 1.8) +
        P('M46 28 Q50 14 41 12 Q38 16 42 24Z', '#d84e30', 1.8) +
        P('M19 28 Q32 20 45 28 Q48 42 39 48 L25 48 Q16 42 19 28Z', '#d84e30', 2) +
        spots(
            [
                [26, 32],
                [38, 32],
                [32, 28],
                [32, 38],
                [26, 42],
                [38, 42],
            ],
            '#f7c580',
            1.5,
        ) +
        eye(27, 25, 2.3) +
        eye(37, 25, 2.3) +
        HL(28, 30, 5, 1.5, -10, 0.45),
    // ayu : poisson fin argent-vert olive avec tache jaune derrière l'ouïe
    sweetfish: fishBody2(
        '#7da878',
        '#f4faf2',
        '#648f60',
        C(21, 32, 3.2, '#f5d442', 0) + L('M18 29 Q21 34 18 39', 1.5, '#466644'),
        '#9ec498',
        'M5 35 Q14 25 32 26 Q47 26 54 33 L61 25 L59 35 L61 45 L54 37 Q47 43 32 43 Q14 44 5 35Z',
    ),
    // anguille unagi : corps sinueux brun-noir brillant, ventre doré
    unagi:
        SHADOW(32, 56, 22, 3.2) +
        P('M8 38 Q16 20 28 28 Q38 36 46 24 Q53 16 58 24 Q55 34 45 40 Q34 46 24 38 Q16 34 10 44Z', '#3a342e', 2) +
        F('M11 40 Q18 30 26 35 Q36 42 46 34 Q52 29 56 26 Q53 33 44 38 Q34 44 24 37 Q16 33 11 40Z', '#d8ba78', 0.9) +
        HL(22, 27, 5, 1.3, -20, 0.5) +
        HL(46, 24, 4, 1.2, -25, 0.45) +
        eye(13, 35, 2.4),
    // carpe koï : blanche nacrée à larges taches vermillon et dorées, nageoires amples
    koi:
        SHADOW(32, 57, 22, 3.2) +
        P('M26 24 Q33 13 42 22Z', '#f8f4ea', 1.8) +
        P('M24 44 Q29 53 36 46Z', '#f2a43a', 1.6) +
        P('M6 34 Q14 20 32 21 Q46 22 52 31 L62 21 L59 34 L62 47 L52 37 Q46 46 32 46 Q14 47 6 34Z', '#fffbf2', 2) +
        P('M14 25 Q22 21 29 27 Q25 35 16 32Z', '#e4422c', 0) +
        P('M34 22 Q44 23 47 32 Q38 35 33 28Z', '#e4422c', 0) +
        P('M26 35 Q34 34 39 42 Q30 45 25 40Z', '#f2b838', 0) +
        L('M7 37 Q4 42 6 45 M9 38 Q7 43 9 46', 1.4, '#e4422c') +
        eye(14, 32, 2.8) +
        P('M6 34 Q14 20 32 21 Q46 22 52 31 L62 21 L59 34 L62 47 L52 37 Q46 46 32 46 Q14 47 6 34Z', 'none', 2),
    // fugu impérial : poisson-globe rebondi, dos bleu-gris tacheté, ventre crème, petites épines
    fugu:
        SHADOW(32, 57, 20, 3.2) +
        P('M50 32 L60 25 L58 34 L60 43 L50 36Z', '#d8c28a', 1.8) +
        C(31, 34, 19, '#f6eed6', 2) +
        F('M13 30 Q18 15 32 15 Q46 15 49 30 Q39 34 31 33 Q21 34 13 30Z', '#5a788c', 0.95) +
        spots(
            [
                [22, 22],
                [29, 19],
                [36, 21],
                [42, 25],
                [26, 27],
                [35, 28],
            ],
            '#2b3e4c',
            2,
        ) +
        L('M15 22 L11 19 M22 15 L20 11 M32 14 L32 10 M42 16 L45 12 M15 44 L11 47 M25 51 L23 55 M37 51 L39 55', 1.4, O) +
        eye(20, 30, 3.4) +
        P('M12 35 Q15 38 18 35', 'none', 1.6) +
        C(31, 34, 19, 'none', 2),
    // lotte de mer (baudroie) : large tête marbrée, lanterne lumineuse sur le front
    monkfish:
        SHADOW(32, 57, 23, 3.2) +
        P('M10 38 Q12 20 28 21 Q42 22 52 31 L60 24 L58 35 L60 45 L52 38 Q42 48 26 48 Q12 48 10 38Z', '#6d5c54', 2) +
        F('M14 41 Q24 47 38 45 Q46 42 50 37 Q38 41 26 41 Q18 41 14 41Z', '#d8cab8', 0.9) +
        spots(
            [
                [22, 28],
                [30, 26],
                [37, 30],
                [27, 35],
                [42, 34],
            ],
            '#463a34',
            2.1,
        ) +
        L('M17 24 Q10 10 19 9', 1.6, O) +
        C(20, 9, 3.2, '#ffe878', 1.4) +
        eye(18, 32, 2.8) +
        L('M11 40 Q18 43 24 40', 1.8, O),
    // espadon : long rostre effilé, haute nageoire dorsale bleu nuit, flanc argenté
    swordfish:
        SHADOW(32, 56, 24, 3.2) +
        P('M26 27 Q32 11 42 14 Q38 22 39 28Z', '#244b7a', 1.8) +
        P('M2 33 L20 29 Q34 25 50 31 L61 21 L57 33 L61 46 L50 36 Q35 42 20 37 L2 33Z', '#3b73a8', 2) +
        F('M18 35 Q33 40 48 35 Q36 37 18 35Z', '#e4f0fa', 0.95) +
        L('M2 33 L18 33', 2, '#244b7a') +
        eye(22, 32, 2.5) +
        HL(32, 29, 7, 1.4, -6, 0.55),
};

const NEW_DISHES = {
    monkfishSaffron: plate('#f2e6cf', '#fff9ee', E(32, 39, 15, 7, '#f6d67a', 1.4) + P('M21 38 Q32 30 43 38 Q38 44 26 44Z', '#f6efe4', 1.6) + C(42, 36, 4, '#f5d24a', 1.3)),
    monkfishStew: bowl('#4b6278', '#e5d4b6', '#f2dec0', C(24, 34, 4, '#f4ebe0', 1.3) + C(34, 33, 4.2, '#f2d684', 1.3) + C(41, 35, 3, '#6da856', 1.2) + steam()),
    monkfishTartare: plate('#e6eff4', '#f8fcfe', C(32, 38, 10, '#f4e8de', 1.6) + spots([[28, 36], [35, 37], [31, 41]], '#d8786a', 1.8) + P('M30 29 Q34 24 38 29 Q34 32 30 29Z', '#4ea044', 1.2)),
    grilledSwordfish: plate('#f0e5d4', '#fffaf2', P('M17 40 Q24 30 45 34 Q44 45 22 45Z', '#d89a64', 1.8) + L('M23 34 L27 44 M30 33 L34 44 M37 34 L40 43', 1.5, '#6e3a1e') + C(44, 36, 4.2, '#f5d446', 1.4)),
    smokedSwordfish: plate('#dcc39c', '#eed8b6', P('M16 40 Q26 32 38 35 Q32 44 18 44Z', '#d67c5a', 1.6) + P('M26 41 Q36 33 48 36 Q42 45 28 45Z', '#e49270', 1.6) + C(42, 33, 2.5, '#6da856', 1.2)),
    swordfishCarpaccio: plate('#eef3f6', '#ffffff', E(24, 39, 8, 5, '#f2b8a8', 1.3) + E(35, 38, 8, 5, '#f6c4b4', 1.3) + E(30, 43, 8, 4.5, '#eea898', 1.3) + C(43, 35, 4, '#7ac64e', 1.3)),
    arcticCharGravlax: plate('#e6eff4', '#f8fcfe', P('M18 41 Q26 33 46 36 Q40 45 20 45Z', '#f27652', 1.6) + spots([[24, 38], [32, 37], [38, 40], [28, 42]], '#c82a3e', 2.2)),
    smokedArcticChar: plate('#e0cdb2', '#f4e6cf', P('M16 39 Q32 31 48 39 Q38 46 22 45Z', '#e46c44', 1.8) + L('M23 37 L41 37 M25 41 L39 41', 1.2, '#9e3c20') + C(22, 36, 2.6, '#f5d446', 1.2)),
    arcticCharBaked: plate('#ece3d2', '#fcf7ec', P('M14 40 Q26 30 48 36 Q44 45 18 45Z', '#d87646', 1.8) + P('M26 34 L36 34 L34 39 L26 39Z', '#f8dc6a', 1.2) + C(44, 39, 3.8, '#f4d044', 1.3)),
    arcticCodSoup: bowl('#5d7d96', '#e8eef2', '#f7f2e4', C(25, 34, 4, '#ffffff', 1.2) + C(35, 33, 3.8, '#e8d898', 1.2) + spots([[30, 36], [39, 34], [22, 33]], '#5aa04e', 1.8) + steam()),
    bakedArcticCod: plate('#d8c4a6', '#f2e4cc', P('M18 39 Q32 29 46 39 Q40 46 22 46Z', '#a87846', 1.8) + P('M22 39 Q32 34 42 39 Q36 43 26 43Z', '#f4efe6', 1.4) + C(32, 35, 2.6, '#f4d25a', 1.2)),
    smokedArcticCod: plate('#d4c2a8', '#ece0ca', P('M16 40 Q26 33 40 35 Q36 44 18 44Z', '#f0e2c4', 1.6) + P('M25 42 Q36 35 48 38 Q42 46 26 45Z', '#e6d2aa', 1.6) + spots([[28, 39], [36, 40]], '#b08448', 1.4)),
    halibutCloudberry: plate('#e4edf2', '#fafdff', P('M18 40 Q32 31 46 39 Q40 46 22 45Z', '#f4f0e4', 1.8) + spots([[26, 36], [32, 35], [38, 37], [30, 40]], '#f4a434', 2.6)),
    halibutButter: plate('#f0e4cc', '#fffaf0', P('M18 39 Q32 31 46 39 Q40 46 22 45Z', '#e8c488', 1.8) + P('M25 35 L39 33 L37 39 L27 40Z', '#f8dc6a', 1.3) + L('M36 33 L45 27 M39 31 L43 32', 1.6, '#3e7c44')),
    halibutSoup: bowl('#4f738a', '#e6eef4', '#f6edd4', E(32, 34, 12, 3.5, '#fffdf6', 0) + spots([[26, 34], [36, 35], [31, 32]], '#64a652', 1.8) + steam()),
    kingCrabButter: plate('#f4e8d2', '#fffaf0', P('M16 42 Q26 30 46 34 L44 40 Q28 38 18 45Z', '#d84a2c', 1.8) + P('M20 44 Q32 36 48 41 L46 46 Q32 42 22 47Z', '#e25c3c', 1.8) + C(43, 35, 4.2, '#f8dc68', 1.4)),
    kingCrabBisque: bowl('#9a3e2e', '#f0dfc4', '#e86f42', E(32, 34, 10, 3, '#fff6e4', 0) + spots([[25, 34], [38, 35], [31, 32]], '#c42c3e', 2) + steam()),
    kingCrabSalad: bowl('#eef4ec', '#d8e4d4', '#86c864', P('M20 35 Q28 29 42 34 Q36 39 22 38Z', '#e45c3c', 1.5) + spots([[26, 33], [36, 35], [32, 31]], '#f6b23c', 2.2)),
    grilledAyu: plate('#d8c8ae', '#f4ead8', L('M12 45 L52 33', 2, '#9a7040') + P('M18 41 Q30 33 46 36 Q38 44 20 44Z', '#b89462', 1.8) + C(46, 40, 4.2, '#f2d03e', 1.4)),
    ayuTempura: plate('#e8dcc6', '#fbf5ea', P('M15 41 Q26 31 46 35 Q40 44 17 44Z', '#e8b654', 1.8) + P('M20 44 Q32 36 49 40 Q43 47 22 47Z', '#f2c868', 1.6) + C(43, 35, 3.2, '#5aa44c', 1.2)),
    ayuSteamed: bowl('#b48a54', '#e0bc84', '#c9a46c', P('M16 34 Q28 29 44 33 Q36 39 18 38Z', '#8eb082', 1.6) + R(34, 30, 10, 4, 1.5, '#e8d898', 1.3) + steam()),
    unagiDon: bowl('#2c2420', '#c83c2b', '#f8f5ec', P('M17 34 Q28 28 45 33 Q39 39 20 38Z', '#7a3a18', 1.8) + L('M23 32 L26 37 M30 31 L33 37 M37 32 L40 36', 1.3, '#f0c478') + steam()),
    unagiSushi: plate('#2f2a28', '#46403c', R(17, 36, 13, 8, 3, '#fffdf6', 1.5) + R(17, 33, 13, 5, 2, '#7a3a18', 1.5) + R(34, 37, 13, 8, 3, '#fffdf6', 1.5) + R(34, 34, 13, 5, 2, '#7a3a18', 1.5) + R(22, 33, 3, 11, 0.8, '#263424', 0) + R(39, 34, 3, 11, 0.8, '#263424', 0)),
    unagiSteamed: plate('#e4ebe2', '#f7faf6', C(23, 38, 6.5, '#f0d8c0', 1.4) + spots([[21, 36], [25, 36], [23, 40]], '#a8846a', 1.2) + P('M26 39 Q36 32 48 37 Q42 45 28 44Z', '#6e361a', 1.8)),
    koiBroth: bowl('#2d4a5a', '#e6c878', '#e8d49a', P('M20 34 Q30 29 42 34 Q36 38 22 37Z', '#f6b274', 1.4) + spots([[26, 33], [36, 34]], '#5aa04e', 2.2) + steam()),
    koiGrilled: plate('#efe4d0', '#fffaf0', P('M15 40 Q28 30 48 36 Q42 46 18 45Z', '#c8682e', 1.8) + spots([[25, 37], [31, 36], [37, 38], [29, 41]], '#f6df98', 1.4) + C(44, 39, 3.6, '#f4c640', 1.2)),
    koiSteamed: bowl('#3e5f58', '#d8c494', '#e8e2cc', P('M17 34 Q30 28 46 34 Q38 39 20 38Z', '#f4c8a2', 1.5) + C(40, 33, 3.5, '#f4d23c', 1.2) + steam()),
    fuguSashimi: plate('#2c3c4c', '#eef6fa', P('M32 39 L20 32 L28 31Z', '#f6f2ec', 1.2) + P('M32 39 L34 29 L41 32Z', '#f6f2ec', 1.2) + P('M32 39 L45 37 L42 43Z', '#f6f2ec', 1.2) + P('M32 39 L35 46 L27 46Z', '#f6f2ec', 1.2) + P('M32 39 L19 42 L20 36Z', '#f6f2ec', 1.2) + C(32, 39, 3.6, '#f4d23c', 1.3)),
    fuguHotpot: bowl('#342e2c', '#c85032', '#f2e0b6', C(24, 34, 4.2, '#f8f2e6', 1.2) + C(35, 33, 4.5, '#6cb056', 1.2) + C(41, 35, 3.5, '#f4d23c', 1.2) + steam()),
    fuguSteamed: plate('#d8e4ea', '#f4f9fc', C(25, 38, 6, '#f0d8c0', 1.3) + P('M28 39 Q36 32 47 37 Q42 44 29 43Z', '#f6f2ec', 1.5) + C(43, 35, 3.6, '#f4d23c', 1.2) + steam()),
};

Object.assign(items, Object.fromEntries(Object.entries({ ...NEW_FISH, ...NEW_DISHES }).map(([k, v]) => [k, () => v])));

// ---------------- Nouvelles icônes UI (Fjord, Rivière de bambou, amorces, vivier, coffre) ----------------
ui.spotFjord = () =>
    P('M2 28 Q18 24 34 28 Q50 32 62 28 L62 58 Q32 62 2 58Z', '#2d6ea4') +
    P('M2 42 Q20 38 38 42 Q52 46 62 42 L62 58 Q32 62 2 58Z', '#4d92c4') +
    P('M4 28 L16 10 L28 26 L42 14 L58 28Z', '#d8eaf5', 1.8) +
    P('M12 22 L16 10 L22 20Z', '#ffffff', 0) +
    P('M10 46 Q22 40 34 46 Q26 52 10 50Z', '#eaf6fc', 1.6) +
    P('M40 50 Q50 45 58 50 Q52 54 40 53Z', '#eaf6fc', 1.4);

ui.spotBamboo = () =>
    P('M2 30 Q18 26 34 30 Q50 34 62 30 L62 58 Q32 62 2 58Z', '#3b9b84') +
    P('M2 44 Q20 40 38 44 Q52 48 62 44 L62 58 Q32 62 2 58Z', '#5cbca2') +
    R(8, 6, 4.5, 28, 1.5, '#4b9e44', 1.6) +
    R(16, 10, 4.5, 24, 1.5, '#5db352', 1.6) +
    L('M8 14 L12.5 14 M8 22 L12.5 22 M16 18 L20.5 18 M16 26 L20.5 26', 1.4, '#2d6a28') +
    P('M12 12 Q20 8 24 12 Q18 15 12 14Z', '#74c65c', 1.2) +
    E(44, 48, 8, 3.6, '#4fa856', 1.4) +
    C(44, 46, 3.8, '#f8a4bc', 1.3);

ui.nordBait = () =>
    SHADOW(32, 54, 16, 3.2) +
    C(32, 34, 17, '#c29258', 2) +
    C(26, 28, 4.2, '#d83244', 1.4) +
    C(38, 32, 4, '#d83244', 1.4) +
    C(30, 41, 3.8, '#d83244', 1.4) +
    spots([[22, 36], [35, 24], [41, 40], [32, 33]], '#7c562c', 1.8) +
    HL(25, 24, 4, 1.5, -20, 0.5);

ui.asiaBait = () =>
    SHADOW(32, 54, 16, 3.2) +
    C(32, 34, 17, '#f2e8d2', 2) +
    C(32, 34, 11, '#f4b4c6', 1.5) +
    spots([[28, 31], [36, 31], [32, 38], [27, 37], [37, 37]], '#c46c86', 1.6) +
    P('M44 20 Q52 14 54 22 Q48 26 44 20Z', '#5cb356', 1.4) +
    HL(24, 24, 4, 1.5, -20, 0.55);

ui.vivier = () =>
    SHADOW(32, 56, 24, 3.4) +
    E(32, 36, 26, 16, '#8b6848', 2.2) +
    E(32, 36, 21, 12, '#4ba8d8', 1.8) +
    E(32, 35, 16, 8, '#7ad0f0', 0) +
    P('M22 35 Q28 30 35 34 L40 30 L39 35 L40 40 L35 36 Q28 40 22 35Z', '#f4863c', 1.4) +
    C(26, 34, 1.2, O, 0) +
    L('M16 42 Q22 40 28 42 M36 28 Q42 26 48 28', 1.4, '#e6f8ff');

ui.chest = () =>
    SHADOW(32, 56, 22, 3.4) +
    R(10, 26, 44, 26, 4, '#9a6232', 2) +
    P('M10 28 Q10 14 32 14 Q54 14 54 28Z', '#b8783e', 2) +
    L('M10 28 L54 28', 2.2, O) +
    R(16, 15, 5, 37, 1, '#f2c14e', 1.5) +
    R(43, 15, 5, 37, 1, '#f2c14e', 1.5) +
    R(28, 24, 8, 10, 2, '#f8d85c', 1.8) +
    C(32, 29, 1.6, O, 0);
