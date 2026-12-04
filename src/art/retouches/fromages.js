// 1.59.1 : dix fromages qui se ressemblaient (une meule entaillée) ont chacun leur silhouette et leur croûte.
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, items } from '../kit.js';

// quelques taches sur une zone (x, y, couleur, rayon)
const spots = (list, o = 0.85) => list.map(([x, y, c, r]) => FC(x, y, r || 1.3, c, o)).join('');
// une petite fleur à cinq pétales
const flower = (x, y, c, r = 2.2) =>
    [0, 72, 144, 216, 288].map(a => FC(x + Math.cos((a * Math.PI) / 180) * r, y + Math.sin((a * Math.PI) / 180) * r * 0.6, r * 0.75, c)).join('') +
    FC(x, y, r * 0.55, '#ffd23f');

// le beaufort : une grande meule basse aux flancs creusés (le « talon »), sa plaque bleue
items.beaufort = () =>
    SHADOW(32, 55, 27, 4) +
    P('M7 27 Q14 36.5 7 46 Q32 57 57 46 Q50 36.5 57 27 Z', '#a8743a', 2.4) +
    F('M10 41 Q32 51 54 41 Q52 44 54 46 Q32 55 10 46 Q12 44 10 41Z', '#7a4f22', 0.45) +
    E(32, 27, 25, 7.5, '#d4a862', 0, 2.4) +
    E(32, 27, 19, 5, 'none', 0, 1.2) +
    E(32, 40, 7, 3.4, '#5aa9e6', 0, 1.6) +
    L('M27.5 40 L36.5 40', 1, '#fff') +
    HL(20, 25, 6, 1.6, -4, 0.45);

// le comté : une haute part, pâte dorée et petits cristaux, croûte brune, l'étiquette verte
items.comte = () =>
    SHADOW(32, 56, 24, 3.5) +
    P('M9 50 L45 50 L45 14 Z', '#f2cf5e', 2.4) +
    P('M45 14 L55 21 L55 54 L45 50 Z', '#8a5a2a', 2.4) +
    P('M9 50 L45 50 L55 54 L19 54 Z', '#d6a840', 2.2) +
    R(47.5, 34, 5, 6, 1, '#4caf50', 1.4) +
    spots([
        [30, 40, '#fff6c8', 1.1],
        [38, 33, '#fff6c8', 0.9],
        [24, 45, '#fff6c8', 0.9],
        [40, 44, '#fff6c8', 1.1],
    ]) +
    HL(36, 30, 2.4, 9, 35, 0.4);

// la tomme de montagne : petite meule épaisse, croûte grise fleurie de moisissures
items.tomme = () =>
    SHADOW(32, 55, 23, 4) +
    P('M11 27 L11 42 Q32 53 53 42 L53 27 Z', '#7d7c70', 2.4) +
    E(32, 27, 21, 7, '#a3a294', 0, 2.4) +
    spots([
        [18, 26, '#e8e4c8', 1.8],
        [28, 23, '#d8d3a0', 1.4],
        [40, 29, '#e8e4c8', 2],
        [46, 25, '#f2e7a8', 1.2],
        [33, 30, '#d0cc98', 1.1],
        [16, 37, '#c9c6a8', 1.6],
        [26, 43, '#e0dcb8', 1.3],
        [40, 44, '#c9c6a8', 1.7],
        [49, 37, '#e8e4c8', 1.2],
        [22, 33, '#f2e7a8', 1],
    ]) +
    HL(21, 24, 5, 1.4, -6, 0.35);

// la tomme de brebis : croûte orangée marquée par la faisselle tressée, une tête de brebis en relief
items.sheepTomme = () =>
    SHADOW(32, 55, 25, 4) +
    P('M9 28 L9 42 Q32 52 55 42 L55 28 Z', '#c47f37', 2.4) +
    L('M13 32 L17 45 M19 32 L23 47 M25 33 L29 48 M31 33 L34 48 M37 33 L40 48 M43 32 L46 47 M49 31 L52 45', 1.1, '#8f5520') +
    L('M11 37 Q32 46 53 37', 1.1, '#8f5520') +
    E(32, 28, 23, 7, '#e0a65c', 0, 2.4) +
    E(32, 28, 6, 3.6, '#f3d4a0', 0, 1.4) +
    FE(28.5, 26.5, 1.8, 1, '#8f5520', 0.9, -30) +
    FE(35.5, 26.5, 1.8, 1, '#8f5520', 0.9, 30) +
    FC(30.5, 28.4, 0.6, '#3a2618') +
    FC(33.5, 28.4, 0.6, '#3a2618') +
    HL(18, 26, 5, 1.4, -6, 0.4);

// le munster : petit fromage plat à croûte orange lavée, ridée, sur sa planche, avec du cumin
items.munster = () =>
    SHADOW(32, 56, 26, 3.5) +
    R(7, 44, 50, 9, 3.5, '#c48a4a', 2.2) +
    L('M12 48.5 L52 48.5', 1, '#a06a32') +
    P('M14 35 L14 43 Q32 50 50 43 L50 35 Z', '#cc5418', 2.4) +
    E(32, 35, 18, 6.5, '#ee8a36', 0, 2.4) +
    L('M20 34 Q24 31 28 34 Q32 37 36 34 Q40 31 44 34 M24 38 Q28 36 32 38 Q36 40 40 38', 1.1, '#c4501a') +
    FE(12, 50, 1.4, 0.6, '#5a3a1a', 1, 20) +
    FE(51, 51, 1.4, 0.6, '#5a3a1a', 1, -30) +
    FE(48, 46.5, 1.4, 0.6, '#5a3a1a', 1, 10) +
    HL(24, 32, 4, 1.2, -8, 0.5);

// le cantal : une haute fourme, croûte grise et fleurie, sa plaque rouge
items.cantal = () =>
    SHADOW(32, 57, 20, 3.5) +
    P('M15 13 L15 48 Q32 56 49 48 L49 13 Z', '#b9a274', 2.4) +
    E(32, 13, 17, 5.5, '#d6c296', 0, 2.4) +
    spots([
        [19, 22, '#8a7550', 1.2],
        [24, 40, '#8a7550', 1.4],
        [44, 24, '#8a7550', 1.1],
        [41, 44, '#8a7550', 1.3],
        [20, 32, '#e6dcc0', 1.4],
        [45, 35, '#e6dcc0', 1.2],
    ]) +
    R(25, 25, 14, 9, 1.5, '#c8453a', 1.6) +
    L('M28 29.5 L36 29.5', 1.2, '#fff') +
    HL(19, 20, 1.6, 8, 0, 0.35);

// le fromage aux fleurs d'alpage : une meule dont la croûte est couverte de fleurs séchées
items.alpineFlowerCheese = () =>
    SHADOW(32, 55, 25, 4) +
    P('M9 29 L9 41 Q32 51 55 41 L55 29 Z', '#c9b27a', 2.4) +
    E(32, 29, 23, 7, '#e8daa6', 0, 2.4) +
    flower(19, 28, '#b06ad0') +
    flower(28, 25, '#f59ab1') +
    flower(38, 26, '#5aa9e6') +
    flower(46, 30, '#b06ad0') +
    flower(32, 31, '#ffffff') +
    flower(22, 33, '#f59ab1', 1.8) +
    flower(15, 39, '#5aa9e6', 1.8) +
    flower(30, 44, '#b06ad0', 1.8) +
    flower(45, 41, '#f59ab1', 1.8) +
    L('M24 30 l3 -1 M41 32 l3 1 M35 24 l2 -2', 1.2, '#4caf50');

// le fromage de yack : des cubes séchés, durs comme du bois, enfilés sur une cordelette
const cube = (x, y, a) =>
    `<g transform="rotate(${a} ${x} ${y})">` +
    R(x - 4.5, y - 4.5, 9, 9, 1.8, '#f3ead2', 2) +
    F(`M${x - 4.5} ${y + 1} L${x + 4.5} ${y + 1} L${x + 4.5} ${y + 4.5} L${x - 4.5} ${y + 4.5}Z`, '#d8c9a0', 0.7) +
    FC(x, y - 1, 0.9, '#3a2618') +
    `</g>`;
items.yakCheese = () =>
    SHADOW(32, 56, 22, 3) +
    L('M6 12 Q32 58 58 12', 3, '#8a5a2a') +
    cube(12, 26, -40) +
    cube(21, 37, -22) +
    cube(32, 41, 0) +
    cube(43, 37, 22) +
    cube(52, 26, 40) +
    FC(6, 12, 2.4, '#c8453a') +
    FC(58, 12, 2.4, '#c8453a');

// la tomme de yack : meule à croûte sombre, ceinte d'une sangle tissée rouge et jaune, nouée dessus
items.yakTomme = () =>
    SHADOW(32, 55, 25, 4) +
    P('M9 28 L9 42 Q32 52 55 42 L55 28 Z', '#4e3b28', 2.4) +
    E(32, 28, 23, 7, '#6e5638', 0, 2.4) +
    P('M9 33 Q32 42 55 33 L55 38 Q32 47 9 38 Z', '#b8342a', 1.8) +
    L('M14 37 l3 1 M22 39.5 l3 0.6 M30 40.6 l3 0 M38 40.2 l3 -0.4 M46 38.4 l3 -0.8', 1.4, '#ffd23f') +
    P('M30 28 Q27 21 23 22 Q27 25 29 29 Z', '#b8342a', 1.6) +
    P('M34 28 Q37 21 41 22 Q37 25 35 29 Z', '#b8342a', 1.6) +
    C(32, 28, 2.4, '#d04a3a', 1.6) +
    HL(19, 26, 4, 1.2, -6, 0.3);

// le fromage de renne : une galette épaisse dorée au four, tachetée de brun, sur une planche de bouleau
items.reindeerCheese = () =>
    SHADOW(32, 56, 27, 3.5) +
    E(32, 47, 27, 8, '#e8dcc4', 0, 2.2) +
    L('M10 46 Q32 52 54 46', 1, '#b8ab90') +
    P('M11 37 L11 42 Q32 51 53 42 L53 37 Z', '#e6c27a', 2.2) +
    E(32, 37, 21, 7.5, '#f6e3b0', 0, 2.2) +
    spots(
        [
            [22, 35, '#b8763a', 2.4],
            [30, 39, '#9a5a2a', 1.8],
            [38, 34, '#b8763a', 2.6],
            [44, 38, '#9a5a2a', 1.6],
            [27, 33, '#c98a4a', 1.4],
            [35, 40.5, '#c98a4a', 1.6],
            [17, 39, '#c98a4a', 1.3],
            [47, 35, '#b8763a', 1.2],
        ],
        0.8,
    ) +
    HL(24, 34, 5, 1.2, -6, 0.4);

// ---------------- 1.195 : Refonte haute qualité des 6 fromages de la laiterie ----------------

// 1. Roquefort : vraie part triangulaire 3D persillée de veines bleu-vert, papier d'argent plissé au dos et sceau rouge
items.roquefort = () =>
    SHADOW(32, 56, 25, 3.8) +
    // Papier d'argent plissé dépassant légèrement au dos de la part
    P('M44 17 L57 24 L59 42 L48 49 L44 34 Z', '#c4d0db', 2) +
    P('M46 19 L55 24 L57 41 L51 45 Z', '#e2eaf2', 1.4) +
    L('M51 24 L52 42 M54 27 L55 40', 1, '#8c9aa8') +
    // Face supérieure triangulaire bien pointue (vraie part de Roquefort)
    P('M8 35 L46 19 Q52 24 54 31 L8 35 Z', '#fbf7e8', 2.2) +
    F('M26 27.5 L46 19 Q51 24 53 30 L28 32.5 Z', '#ede4c8', 0.5) +
    // Face avant coupée (haute tranche persillée lumineuse)
    P('M8 35 L54 31 L54 47 L8 49 Z', '#f4eed9', 2.2) +
    F('M8 43.5 L54 41 L54 47 L8 49 Z', '#ded3b2', 0.45) +
    // Dos courbe enveloppé de la part
    P('M54 31 L58 29 L58 44 L54 47 Z', '#c8c0a6', 1.8) +
    // Veines bleu-vert organiques (dessus + face coupée)
    L('M24 30 Q32 27 38 28 M36 24 Q42 25 46 23', 1.4, '#2b6b68') +
    L('M16 38 Q21 42 18 46.5 M27 36 Q32 41 28 46 M38 34.5 Q43 39.5 40 44.5 M23 41.5 Q30 39.5 36 42.5', 1.65, '#225d5a') +
    spots(
        [
            [23, 38.5, '#2b6b68', 1.3],
            [34, 37.5, '#3c857e', 1.2],
            [45, 36.5, '#225d5a', 1.3],
            [31, 44.5, '#3c857e', 1.1],
            [47, 42, '#2b6b68', 1.1],
            [31, 29, '#3c857e', 1],
        ],
        0.9,
    ) +
    // Sceau rouge emblématique posé sur la base droite
    C(47, 46, 5.2, '#c9382e', 1.7) +
    C(47, 46, 3.4, 'none', 0.9) +
    FE(47, 46, 2.2, 1.3, '#fff4e6', 0.92) +
    HL(24, 30.5, 5.5, 1.1, -18, 0.5);

// 2. Brie truffé : large meule plate à croûte fleurie veloutée, vraie découpe 3D en V révélant la double strate de truffe noire
items.truffleBrie = () =>
    SHADOW(32, 56, 27, 4) +
    // Petite planche fine dorée dessous
    E(32, 49, 27, 7.5, '#c78c48', 0, 2) +
    E(32, 47.5, 25, 6, '#e2b06f', 0, 1.2) +
    // Petite croûte droite entre 0° et 22°
    P('M52.5 34.5 L52.5 44.5 A22 8.2 0 0 0 54 42 L54 32 A22 8.2 0 0 1 52.5 34.5 Z', '#d4cab5', 2) +
    // Face coupée intérieure droite (pâte crémeuse + strate de truffe noire centrale)
    P('M32 32 L52.5 34.5 L52.5 44.5 L32 42 Z', '#fff2c2', 1.9) +
    P('M32 36.2 L52.5 38.7 L52.5 40.9 L32 38.4 Z', '#2b221e', 0.8) +
    spots(
        [
            [38, 35, '#3b2f2a', 1.1],
            [45, 36.5, '#2b221e', 1.2],
            [42, 41.5, '#3b2f2a', 1.1],
            [49, 42, '#2b221e', 1],
        ],
        0.9,
    ) +
    // Face coupée intérieure gauche (ombrée)
    P('M32 32 L29.6 40.1 L29.6 50.1 L32 42 Z', '#e6cf8a', 1.8) +
    // Croûte extérieure courbe avant-gauche (180° → 96°)
    P('M10 32 L10 42 A22 8.2 0 0 0 29.6 50.1 L29.6 40.1 A22 8.2 0 0 1 10 32 Z', '#dfd7c5', 2.1) +
    // Dessus croûte fleurie veloutée (Pac-Man 286°)
    P('M32 32 L29.6 40.1 A22 8.2 0 1 1 52.5 34.5 Z', '#faf6eb', 2.1) +
    // Duvet blanc & lamelles de truffe noire sur le dessus
    spots(
        [
            [18, 31, '#ffffff', 1.4],
            [24, 27, '#ffffff', 1.2],
            [40, 27, '#ffffff', 1.3],
        ],
        0.75,
    ) +
    E(28, 29, 5.5, 2.7, '#29211d', -10, 1.5) +
    L('M24.5 29 Q28 27.6 31.5 29', 0.9, '#8c7a70') +
    E(35, 30.5, 3.8, 1.9, '#3a2f2a', 12, 1.3) +
    HL(19, 29, 5, 1.3, -12, 0.55);

// 3. Fromage au poivre : tomme bombée 3D enrobée de poivre noir & baies roses concassés, entamée proprement
items.pepperCheese = () =>
    SHADOW(32, 55, 25, 4) +
    // Petite croûte droite
    P('M51.5 34.5 L51.5 47.5 A21 8.8 0 0 0 53 44.5 C53.8 40 53.8 36 53 31.5 A21 8.8 0 0 1 51.5 34.5 Z', '#967c56', 2) +
    // Paroi coupée intérieure (pâte crème piquetée de poivre fin)
    P('M32 29 Q42 30.5 51.5 34.5 L51.5 47.5 L32 44 Z', '#fff0bf', 1.9) +
    F('M32 29 Q42 30.5 51.5 34.5 L51.5 37.5 Q42 33.5 32 32 Z', '#e3c778', 0.35) +
    spots(
        [
            [37, 36, '#362c26', 1.1],
            [43, 39, '#52443c', 1.2],
            [48, 37.5, '#362c26', 1],
            [40, 42.5, '#362c26', 1.1],
            [47, 43.5, '#b83c35', 1.1],
        ],
        0.9,
    ) +
    // Croûte bombée avant-gauche (180° → 88°)
    P('M11 31.5 C9.8 37 9.8 41 11 45 A21 8.8 0 0 0 32.8 53.8 L32.8 40.3 A21 8.8 0 0 1 11 31.5 Z', '#b5996e', 2.1) +
    // Dessus bombé recouvert de poivre concassé
    P('M32 29 L32.8 40.3 A21 8.8 0 1 1 51.5 34.5 Q42 30.5 32 29 Z', '#dbc497', 2.1) +
    // Grains de poivre concassés (noir, gris, baies roses) sur le dessus et le flanc
    spots(
        [
            [18, 30, '#2e2622', 1.4],
            [23, 27, '#4a3f38', 1.2],
            [29, 25.5, '#2e2622', 1.5],
            [36, 26, '#c23b34', 1.3],
            [43, 28, '#2e2622', 1.4],
            [26, 32, '#2e2622', 1.3],
            [20, 34.5, '#c23b34', 1.2],
            [29, 36, '#4a3f38', 1.2],
            [15, 39, '#2e2622', 1.3],
            [21, 43, '#2e2622', 1.4],
            [27, 46, '#c23b34', 1.3],
            [18, 45, '#4a3f38', 1.1],
            [30, 49, '#2e2622', 1.2],
        ],
        0.95,
    ) +
    HL(21, 28, 4.5, 1.2, -14, 0.45);

// 4. Valençay : véritable pyramide tronquée cendrée 3D sur feuille de châtaignier, coupe fine sur le flanc droit
items.valencay = () =>
    SHADOW(32, 56, 25, 3.8) +
    // Feuille de châtaignier nervurée dessous
    P('M6 48 Q16 37 33 38 Q50 38 58 47 Q49 56 32 56 Q16 56 6 48 Z', '#478f3c', 2) +
    L('M9 48 Q32 43 55 47', 1.4, '#88d474') +
    L('M22 46 L17 42 M33 45 L30 40 M44 45 L47 42 M26 48 L22 53 M39 48 L42 53', 1, '#265c1f') +
    // Corps de la pyramide tronquée cendrée (face gauche lumineuse, arête centrale, coupe droite)
    P('M21 15 L43 15 L52 46 L12 46 Z', '#5b6370', 2.2) +
    F('M21 15 L33 15 L33 46 L12 46 Z', '#6e7887', 0.6) +
    // Poudre de cendre subtile sur le flanc gauche
    spots(
        [
            [20, 32, '#343a42', 1.1],
            [26, 24, '#343a42', 1],
            [18, 40, '#8994a6', 1.1],
            [27, 38, '#343a42', 1.1],
            [24, 30, '#8994a6', 0.9],
        ],
        0.65,
    ) +
    // Tranche coupée à droite révélant la pâte de chèvre blanc pur
    P('M33 18 L43.5 16.5 L50.5 46 L33 48.5 Z', '#fffef7', 2) +
    F('M33 18 L38 17.3 L38 47.8 L33 48.5 Z', '#ebe4d1', 0.45) +
    // Fine ligne de cendre + ombre intérieure sur la pâte
    L('M34.5 33 Q41 34 47.5 32.5', 1.3, '#464d59') +
    // Sommet tronqué plat caractéristique du Valençay
    E(32, 15, 11, 3.6, '#6e7785', 0, 2) +
    L('M12 46 Q32 51 52 46', 2, '#3a2618') +
    HL(27, 14.5, 4, 1, -4, 0.45);

// 5. Fromage de chèvre : bûche fermière affinée 3D sur planche de chêne avec rondelle tranchée devant et brin de thym
items.goatCheese = () =>
    SHADOW(32, 56, 26, 3.8) +
    // Planche de chêne
    P('M52 45 L60 45 C62 45 62 49 60 49 L52 49 Z', '#9e6230', 1.7) +
    E(30, 48, 24, 7, '#a86b38', 0, 2) +
    E(30, 46.5, 22.5, 5.5, '#d49558', 0, 1.1) +
    // Bûche cylindrique posée en biais
    P('M12 24 C7 27 7 40 13 43 L42 46 C48 45 50 31 43 26 Z', '#f5eedc', 2.2) +
    F('M10 35 C12 41 28 44 42 46 L44 39 C29 38 14 36 10 35 Z', '#dfd5bc', 0.65) +
    L('M15 29 L38 31 M14 35 L37 37', 1.1, '#cfc3a6') +
    // Tranche coupée à l'extrémité droite de la bûche
    E(43, 36, 6.8, 10, '#dfd5bc', 0, 2.1) +
    E(43, 36, 5.1, 8.2, '#fffef7', 0, 1.1) +
    FC(43, 36, 1.2, '#c8b88a', 0.8) +
    // Rondelle de chèvre fraîchement coupée posée en avant sur la planche
    P('M43 44 L43 48.5 A9 4.5 0 0 0 58 48.5 L58 44 Z', '#dfd5bc', 1.9) +
    E(50.5, 44, 7.5, 4, '#fffef7', 0, 1.9) +
    FC(50.5, 44, 1.1, '#c8b88a', 0.75) +
    // Petit brin de thym frais sur la bûche
    L('M21 25 Q27 22 34 21', 1.4, '#2f6627') +
    FE(24, 22.5, 2.5, 1.2, '#4f9940', 1, -28) +
    FE(29.5, 21, 2.5, 1.2, '#7bc466', 1, 20) +
    FE(32.5, 23.5, 2.2, 1.1, '#4f9940', 1, -15) +
    HL(22, 27, 6, 1.4, 5, 0.55);

// 6. Caillé doux au lait de sika : bol céramique indigo sur soucoupe bambou, caillé soyeux blanc-ivoire, zeste de yuzu, goutte de miel & cuillère bois
items.sikaTofuCheese = () =>
    SHADOW(32, 56, 25, 3.8) +
    // Soucoupe ronde en bambou clair
    E(32, 49, 25, 6.5, '#c99b52', 0, 2) +
    E(32, 47.5, 23, 5.2, '#e6c27a', 0, 1.1) +
    // Petite cuillère en bois glissée sur le rebord droit
    P('M41 25 L56 15 C58 14 59.5 16.5 57.5 18 L43 29 Z', '#b87a3d', 1.8) +
    // Bol en céramique japonaise bleu indigo profond
    P('M12 29 C12 44 20 50 32 50 C44 50 52 44 52 29 Z', '#2e4a6b', 2.2) +
    F('M14 38 C17 45 24 49 32 49 C40 49 47 45 50 38 C45 43 39 46 32 46 C25 46 19 43 14 38 Z', '#1d324a', 0.65) +
    // Liseré doré / grès sur le bol
    L('M15 35 Q32 41 49 35', 1.3, '#8fb4d9') +
    // Caillé soyeux blanc-crème bombé et brillant
    E(32, 29, 20, 7.5, '#3b5d85', 0, 2.1) +
    P('M14 29 Q20 18 32 18 Q44 18 50 29 Q32 35 14 29 Z', '#fffdf4', 2) +
    F('M16 28.5 Q32 33.5 48 28.5 Q44 31.5 32 32.5 Q20 31.5 16 28.5 Z', '#ede2c5', 0.75) +
    // Goutte de miel doré nappée sur le caillé
    P('M25 22 Q32 19.5 39 22.5 Q37 26 33.5 26 Q32 29 30.5 26 Q26 26 25 22 Z', '#eba117', 1.3) +
    L('M28 22 Q32 21 36 22.5', 1.2, '#ffe885') +
    // Zeste / quartier de yuzu jaune-or + petite feuille fraîche
    P('M20 26 A6.5 6.5 0 0 1 32 24 Z', '#f5c71a', 1.5) +
    P('M22 25.3 A4.5 4.5 0 0 1 30 23.8 Z', '#fff099', 0.8) +
    FE(40, 24.5, 3.6, 1.8, '#58a845', 1, -24) +
    HL(21, 21.5, 3.5, 1.1, -25, 0.7);

