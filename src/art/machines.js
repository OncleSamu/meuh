// Les machines de l’atelier.
import { BLUE_B, C, CLAY, E, F, FC, FE, GOLD, HL, L, P, R, SHADOW, dots, fishShape, grapesArt, machines } from './kit.js';
import { sunHead } from './plants.js';

Object.assign(machines, {
    kitchen: () =>
        SHADOW(32, 61, 26, 3) +
        R(8, 30, 48, 30, 4, '#f7f3ea') +
        R(8, 26, 48, 7, 3, '#8a8f98') +
        R(14, 40, 36, 16, 3, '#3a2618', 2) +
        F('M18 52 C17 48 21 46 22 43 C24 46 26 44 26 41 C29 44 31 48 30 52Z', '#f5a623') +
        F('M34 52 C33 48 37 46 38 43 C40 46 42 44 42 41 C45 44 47 48 46 52Z', '#f5a623') +
        C(16, 35, 2.4, '#e2412f', 1.6) +
        C(48, 35, 2.4, '#e2412f', 1.6) +
        P('M18 12 L46 12 L44 26 L20 26Z', '#c8453a') +
        R(15, 9, 34, 5, 2.5, '#8e2c22') +
        L('M15 17 L10 15 M49 17 L54 15', 3) +
        L('M26 8 Q23 3 26 -2 M38 8 Q35 3 38 -2', 2, '#c9d3dc') +
        HL(22, 16, 1.5, 4, 0, 0.5),
    mill: () =>
        SHADOW(32, 60, 20, 3) +
        P('M18 58 L23 24 L41 24 L46 58Z', '#e8c38c') +
        L('M20 44 L44 44', 1.5, '#c08b52') +
        R(28, 45, 8, 13, 4, '#8b5a2b', 2.2) +
        C(32, 34, 3.2, '#5aa9e6', 2) +
        P('M20 26 L32 12 L44 26Z', '#c8453a') +
        `<g class="sails">` +
        [45, 135, 225, 315]
            .map(a => `<g transform="rotate(${a} 32 20)">${P('M32 20 L29.5 3 L35.5 2 L35 19Z', '#f7f3ea', 2)}${L('M32 18 L32 5', 1, '#c08b52')}</g>`)
            .join('') +
        C(32, 20, 2.8, '#7a4a2a', 2) +
        `</g>`,
    bakery: () =>
        SHADOW(32, 60, 26, 3) +
        R(40, 6, 9, 16, 1.5, '#8a8f98') +
        P('M7 55 L7 34 C7 14 57 14 57 34 L57 55Z', '#c8453a') +
        L('M13 28 L21 28 M27 22 L37 22 M43 28 L51 28 M10 40 L18 40 M48 40 L54 40 M24 33 L30 33 M36 33 L41 33', 1.6, '#8e2c22') +
        P('M19 55 L19 41 C19 30 45 30 45 41 L45 55Z', '#3a2618') +
        F('M24 55 C22 49 27 46 28 41 C31 45 33 41 33 37 C37 42 41 47 40 55Z', '#f5a623') +
        F('M28 55 C27 51 30 49 31 46 C33 49 35 51 35 55Z', '#ffd23f') +
        R(3, 53, 58, 8, 2.5, '#8a8f98'),
    press: () =>
        SHADOW(32, 60, 26, 3) +
        R(9, 12, 6, 47, 1.5, '#7a4a2a') +
        R(49, 12, 6, 47, 1.5, '#7a4a2a') +
        R(6, 8, 52, 8, 2.5, '#a8693a') +
        L('M32 16 L32 26', 4.5) +
        L('M32 16 L32 26', 2, '#c0c7cf') +
        L('M22 12 L42 12', 3) +
        P('M17 32 L47 32 L45 58 L19 58Z', '#a8693a') +
        R(19, 26, 26, 6, 2, '#8a8f98') +
        L('M18 40 L46 40 M19 50 L45 50', 3, '#5b3820') +
        F('M24 58 L40 58 L39 61 L25 61Z', '#f6b93b'),
    loom: () =>
        SHADOW(32, 60, 26, 3) +
        R(7, 8, 6, 51, 1.5, '#a8693a') +
        R(51, 8, 6, 51, 1.5, '#a8693a') +
        R(5, 8, 54, 7, 2.5, '#7a4a2a') +
        R(5, 52, 54, 7, 2.5, '#7a4a2a') +
        [17, 22, 27, 32, 37, 42, 47].map(x => L(`M${x} 15 L${x} 36`, 1.4, '#efe7fb')).join('') +
        R(14, 34, 36, 18, 1, '#5aa9e6', 2) +
        L('M15 39 L49 39 M15 44 L49 44 M15 49 L49 49', 1.6, '#e2412f') +
        R(10, 26, 44, 5, 2, '#d9a441', 2) +
        P('M40 24 L56 22 L54 27 Z', '#e8c38c', 2),
    dairy: () =>
        SHADOW(32, 60, 27, 3) +
        // pot à lait en fer blanc à gauche derrière
        P('M6 56 L7 34 L10 29 L10 24 L18 24 L18 29 L21 34 L22 56Z', '#d4dce4', 2) +
        R(9, 21.5, 10, 3.2, 1.2, '#b6c2cc', 1.6) +
        L('M7 36 L21 36', 1.2, '#8d99a6') +
        HL(10.5, 42, 1.4, 6, 0, 0.65) +
        // baratte à beurre en douelles de chêne cerclées
        R(27.5, 5, 5, 17, 1.5, '#a8693a', 2) +
        R(24, 4, 12, 3.5, 1.5, '#8b5a2b', 1.8) +
        P('M17 22 L43 22 L46 57 Q30 60 14 57Z', '#dfb87c', 2.4) +
        F('M35 23 L42 23 L45 56 L36 58Z', '#a87d44', 0.3) +
        L('M24 24 L23 57 M30 24 L30 58 M36 24 L37 57', 1.1, '#a87d44') +
        P('M16.2 31 Q30 34 43.8 31 L44.2 34.5 Q30 37.5 15.8 34.5Z', '#6c747e', 1.5) +
        P('M15 46 Q30 49 45 46 L45.3 49.5 Q30 52.5 14.7 49.5Z', '#6c747e', 1.5) +
        E(30, 22, 13.5, 4, '#c08b52', 0, 2.2) +
        HL(21, 39, 1.6, 5.5, 5, 0.45) +
        // meule de fromage doré et part entamée au premier plan droit
        P('M40 46 L59 46 L59 56 Q49.5 59 40 56Z', '#e4a832', 2) +
        E(49.5, 46, 9.5, 3.8, '#f6cc56', 0, 2) +
        P('M49.5 46 L58 48 L58 55 L49.5 52Z', '#fff0a6', 1.4) +
        FC(53.5, 51, 1.1, '#d99824') +
        FC(56, 53, 0.85, '#d99824') +
        // motte de beurre frais posée sur petite planchette devant
        R(10, 54, 16, 4.5, 1.5, '#a8693a', 1.6) +
        R(12, 49.5, 12, 5.5, 1.8, '#fff4b8', 1.6) +
        HL(15, 51.2, 2.2, 0.8, 0, 0.6),
});

Object.assign(machines, {
    smokehouse: () =>
        SHADOW(32, 60, 27, 3) +
        // fumée odorante de bois de hêtre sortant de la cheminée
        L('M43 9 Q39 5 44 2 M47 10 Q51 6 47 2.5', 1.8, '#cbd4dc') +
        // cheminée en pierre sur le versant droit
        R(39, 10, 9, 14, 1.5, '#8a8f98', 2) +
        R(37.5, 8.5, 12, 3.2, 1.2, '#696e76', 1.6) +
        // cabane de fumage en madriers sombres sur soubassement de pierre
        P('M9 58 L9 27 L32 12 L55 27 L55 58Z', '#8c5a2c', 2.4) +
        R(8, 51, 48, 7, 1.8, '#8a8f98', 2) +
        L('M9 34 L55 34 M9 41 L55 41 M9 48 L55 48', 1.3, '#5c3618') +
        // toiture en bardeaux de bois débordante
        P('M4 29 L32 10 L60 29 L56 32 L32 15.5 L8 32Z', '#5e381c', 2.2) +
        L('M15 24 L49 24 M22 19 L42 19', 1.1, '#3a2210') +
        // ouverture de fumage sombre avec braises douces en bas
        R(18, 30, 28, 25, 2, '#2d1c12', 2.2) +
        F('M21 54 Q26 48 32 50 Q38 48 43 54Z', '#e86820', 0.9) +
        F('M26 54 Q32 49 38 54Z', '#ffcf48', 0.9) +
        // barre de suspension en bois + poisson fumé doré + saucisse
        L('M19 34 L45 34', 2, '#a8693a') +
        L('M27 34 L27 37 M38 34 L38 37', 1.2, '#dfd4c0') +
        fishShape(27, 43, '#e88a56', 0.36, 90) +
        P('M36 37 Q41 37 41 42 Q41 47 36 47 Q35 42 36 37Z', '#a83c2a', 1.4) +
        // volets bois ouverts sur les côtés
        R(10, 30, 7, 22, 1.2, '#a8693a', 1.8) +
        R(47, 30, 7, 22, 1.2, '#a8693a', 1.8) +
        L('M12 37 L15 37 M12 45 L15 45 M49 37 L52 37 M49 45 L52 45', 1.1, '#6b3e1e'),
    tailor: () =>
        SHADOW(32, 60, 26, 3) +
        R(4, 50, 56, 8, 3, '#a8693a') +
        P('M10 50 L10 22 Q10 14 18 14 L50 14 Q56 14 56 20 L56 30 L46 30 L46 24 L20 24 L20 50Z', '#5aa9e6') +
        R(42, 30, 8, 10, 2, '#b8c4cc') +
        L('M46 40 L46 48', 2.2) +
        C(56, 22, 6, '#b8c4cc', 2) +
        F('M14 18 L18 18 L18 46 L14 46Z', '#fff', 0.35) +
        P('M24 50 L40 50 L38 44 L26 44Z', '#f6a5b5', 1.8),
    confectionery: () =>
        SHADOW(32, 60, 28, 3) +
        // comptoir bois pastel mouluré de la confiserie
        R(7, 41, 50, 17, 2.5, '#f6cadf', 2.4) +
        R(11, 45, 42, 9, 1.8, '#fdebf3', 1.5) +
        L('M7 42 L57 42', 2, '#e298b8') +
        // montants soutenant l'auvent rayé rouge et blanc
        R(8, 22, 4, 20, 1, '#f4e8dc', 1.8) +
        R(52, 22, 4, 20, 1, '#f4e8dc', 1.8) +
        // bonbonnières en verre remplies de bonbons multicolores posées sur le comptoir
        R(14, 28, 12, 14, 4, '#e6f6ff', 1.8) +
        R(16, 25.5, 8, 3, 1.2, '#e8364b', 1.5) +
        R(38, 28, 12, 14, 4, '#e6f6ff', 1.8) +
        R(40, 25.5, 8, 3, 1.2, '#5aa9e6', 1.5) +
        dots(
            [
                [18, 38, '#e8364b'],
                [22, 37, '#f2c14e'],
                [20, 34, '#9bd35a'],
                [42, 38, '#b58ad6'],
                [46, 37, '#5aa9e6'],
                [44, 34, '#f28ca8'],
            ],
            2.1,
        ) +
        // pot central de sucettes tourbillon et sucre d'orge
        R(28, 35, 8, 7, 1.8, '#fff7ec', 1.6) +
        L('M30 35 L29 29 M34 35 L35 28', 1.5, '#fff') +
        C(29, 27, 3.4, '#e8364b', 1.5) +
        L('M27.5 27 Q29 25.2 30.5 27', 1.1, '#fff') +
        C(35, 26.5, 3.2, '#5aa9e6', 1.5) +
        L('M33.8 26.5 Q35 25 36.2 26.5', 1.1, '#fff') +
        // store festonné rouge framboise et crème
        P('M4 11 L60 11 L58 21 L6 21Z', '#e8364b', 2.2) +
        [13, 27, 41].map(x => F(`M${x} 12 L${x + 8} 12 L${x + 8} 20.5 L${x} 20.5Z`, '#fffaf4')).join('') +
        P('M4 11 L60 11 L58 21 L6 21Z', 'none', 2.2) +
        [9.5, 18.5, 27.5, 36.5, 45.5, 54.5].map((x, k) => P(`M${x - 4.5} 21 a4.5 3.4 0 0 0 9 0Z`, k % 2 ? '#fffaf4' : '#e8364b', 1.6)).join('') +
        // petit panneau sucre d'orge sur la façade
        R(24, 47, 16, 5, 1.5, '#e8364b', 1.3) +
        L('M27 49.5 L37 49.5', 1.3, '#fff'),
    icecream: () =>
        SHADOW(32, 60, 27, 3) +
        // mât du parasol rayé rose et crème
        L('M30 31 L30 9', 2.6, '#8b5a2b') +
        P('M6 16 Q30 -1 54 16 Q46 19 38 15.5 Q30 19 22 15.5 Q14 19 6 16Z', '#f48aa4', 2.2) +
        F('M22 15 Q30 5 38 15 Q30 18 22 15Z', '#fffaf2') +
        L('M30 5 L30 16 M18 9 L14 16 M42 9 L46 16', 1.3, '#3a2618') +
        C(30, 5.5, 2, '#f4c842', 1.4) +
        // poignée de poussée en bois à gauche
        L('M4 28 L10 34', 2.8, '#8b5a2b') +
        C(4, 28, 2, '#c88c4a', 1.5) +
        // cornets gaufrés et boules de glace exposées sur le chariot
        P('M16 32 L21 32 L18.5 24Z', '#e4aa5a', 1.4) +
        C(18.5, 23, 3.6, '#fff2b2', 1.6) +
        C(27, 26.5, 4.4, '#f69ab2', 1.8) +
        C(34.5, 26.5, 4.4, '#9ee0b8', 1.8) +
        C(42, 27, 4, '#ffe696', 1.8) +
        // vitrine réfrigérée et caisse du chariot vintage menthe et crème
        R(10, 29, 42, 23, 4, '#fffaf2', 2.4) +
        F('M11 38 L51 38 L51 51 Q51 51.5 48 51.5 L14 51.5 Q11 51.5 11 51Z', '#9cd8cc') +
        L('M10 38 L52 38', 2.2, '#f48aa4') +
        R(14, 31.5, 34, 5, 1.5, '#dff5fc', 1.4) +
        // roues rétro à rayons
        C(20, 54, 6.2, '#4a4e58', 2.2) +
        C(20, 54, 3.4, '#fffaf2', 1.4) +
        FC(20, 54, 1.2, '#e85a7a') +
        C(43, 54, 6.2, '#4a4e58', 2.2) +
        C(43, 54, 3.4, '#fffaf2', 1.4) +
        FC(43, 54, 1.2, '#e85a7a'),
    soapworks: () =>
        SHADOW(32, 60, 27, 3) +
        // socle de briques et foyer doux
        P('M8 58 L10 47 L42 47 L44 58Z', '#b86246', 2.2) +
        L('M10 52 L42 52 M18 47 L18 52 M34 47 L34 52 M26 52 L26 58', 1.2, '#7d3a24') +
        P('M19 58 L19 52 Q26 48 33 52 L33 58Z', '#3a2618', 1.6) +
        F('M21 58 Q23 52 26 54 Q28 50 31 54 Q32 56 31 58Z', '#f5a623') +
        F('M24 58 Q26 54 28 58Z', '#ffe066') +
        // spatule en bois qui dépasse du chaudron
        L('M32 23 L43 10', 3.4, '#3a2618') +
        L('M32 23 L43 10', 1.8, '#c08b52') +
        // chaudron de cuivre martelé
        P('M8 25 L44 25 Q46 46 35 49 L17 49 Q6 46 8 25Z', '#cf7838', 2.4) +
        F('M32 27 L42 27 Q43 44 34 47 L28 47 Q35 42 32 27Z', '#8a4318', 0.35) +
        L('M8 31 Q26 35 44 31', 1.4, '#944a1c') +
        HL(15, 35, 2.2, 6.5, 10, 0.45) +
        // anses latérales en fer
        L('M7 29 Q3 31 7 35 M45 29 Q49 31 45 35', 2.2, '#3a2618') +
        // bord roulé et pâte de savon à la lavande
        E(26, 25, 18.5, 5, '#e8a258', 0, 2.2) +
        E(26, 25, 15.5, 3.6, '#d3b5f0', 0, 1.4) +
        // mousse crémeuse et bulles irisées
        FC(17, 23, 3.2, '#f6efff') +
        FC(23, 22, 3.6, '#fff8ff') +
        FC(30, 23, 3, '#efe4ff') +
        FC(36, 24, 2.4, '#f6efff') +
        C(17, 14, 3.2, '#e8f4ff', 1.4) +
        FC(15.8, 12.8, 0.9, '#fff', 0.9) +
        C(27, 9, 4, '#f5e4ff', 1.4) +
        FC(25.5, 7.6, 1.2, '#fff', 0.9) +
        C(35, 16, 2.3, '#e4f7ff', 1.2) +
        FC(34.3, 15.2, 0.7, '#fff', 0.9) +
        // clayette en bois et pains de savon empilés à droite
        R(41, 54, 19, 4.5, 1.5, '#a8693a', 1.8) +
        R(43, 47, 15, 7, 2, '#f6eedb', 1.8) +
        L('M45 50.5 L56 50.5', 1, 'rgba(58,38,24,.22)') +
        R(44, 40, 13, 7, 2, '#c8a6e8', 1.8) +
        HL(48, 42.2, 2.5, 0.9, 0, 0.55) +
        R(46, 34, 10, 6, 1.8, '#a7cf82', 1.8) +
        // brin de lavande décoratif
        L('M57 46 L59 35', 1.4, '#5a8f3a') +
        FC(59, 34, 1.5, '#9b6ad6') +
        FC(58.4, 37, 1.4, '#b58ae8'),
});

Object.assign(machines, {
    sawmill: () =>
        SHADOW(32, 60, 28, 3) +
        // abri charpenté ouvert en fond
        R(7, 19, 4.5, 36, 1.2, '#7a4a2a', 2) +
        R(52.5, 19, 4.5, 36, 1.2, '#7a4a2a', 2) +
        P('M3 22 L32 8 L61 22 L57 25 L32 13 L7 25Z', '#9e442c', 2.2) +
        // pile de planches fraîchement débitées à droite
        R(41, 47, 17, 4, 1, '#e6c286', 1.6) +
        R(42, 43, 16, 4, 1, '#d8aa66', 1.6) +
        R(43, 39, 14, 4, 1, '#ebd09a', 1.6) +
        // tas de sciure dorée sous le banc de scie
        P('M18 58 Q28 49 38 58Z', '#f0cf88', 1.6) +
        // banc de sciage en chêne solide
        R(10, 44, 4, 14, 1, '#7a4a2a', 1.8) +
        R(42, 44, 4, 14, 1, '#7a4a2a', 1.8) +
        R(5, 39, 44, 6, 1.8, '#a8693a', 2.2) +
        // lame circulaire en acier dentée dépassant du banc
        C(28, 34, 11.5, '#cbd5de', 2) +
        [0, 36, 72, 108, 144, 180, 216, 252, 288, 324]
            .map(a => `<g transform="rotate(${a} 28 34)">${P('M27 20.5 L31 23 L27.5 24Z', '#8a949e', 1)}</g>`)
            .join('') +
        C(28, 34, 3.4, '#6d757e', 1.6) +
        HL(24, 30, 2, 3.5, -25, 0.5) +
        // grume de bois brut avancée sur le banc vers la lame
        R(6, 33, 21, 9, 3, '#8b5a2b', 2) +
        L('M10 36 L24 36 M11 39.5 L23 39.5', 1.1, '#5a3618') +
        E(8, 37.5, 3.4, 4.4, '#e8c488', 0, 1.6) +
        C(8, 37.5, 1.4, 'none', 1),
    forge: () =>
        SHADOW(32, 60, 28, 3) +
        // fumée de cheminée
        L('M20 7 Q16 4 21 1.5 M24 8 Q27 4 23 1', 1.8, '#c9d3dc') +
        // hotte et cheminée de pierre
        R(15, 8, 12, 11, 1.8, '#7c818a', 2.2) +
        R(13, 6, 16, 4, 1.5, '#636870', 2) +
        P('M9 28 L15 17 L27 17 L33 28Z', '#8e939c', 2.2) +
        // corps de forge en pierres taillées
        R(5, 28, 31, 30, 3, '#979ca6', 2.4) +
        F('M28 30 L35 30 L35 57 L28 57Z', '#5a5f68', 0.25) +
        L('M6 36 L35 36 M6 44 L35 44 M6 52 L35 52 M15 28 L15 36 M26 28 L26 36 M11 36 L11 44 M30 36 L30 44', 1.2, '#5e636d') +
        // foyer voûté rempli de braises et de flammes
        P('M10 56 L10 42 Q20.5 34 31 42 L31 56Z', '#2d1c12', 2.2) +
        F('M12 56 Q16 50 20 52 Q24 49 29 56Z', '#d9451c') +
        F('M13 55 C12 49 16 47 18 42 C20 46 22 43 23 40 C26 44 29 49 27 55Z', '#f59820') +
        F('M17 55 C16 51 19 49 20.5 46 C22 49 24 51 24 55Z', '#ffe262') +
        FC(16, 39, 1.1, '#ffe262') +
        FC(26, 37, 0.9, '#ffa630') +
        // billot de chêne à droite
        P('M41 44 L57 44 L59 58 L39 58Z', '#8b5a2b', 2.2) +
        L('M45 45 L44 57 M50 45 L50 57 M54 45 L55 57', 1.1, '#5a3618') +
        E(49, 44, 8, 2.2, '#c89b62', 0, 1.8) +
        // enclume de forgeron (corne à gauche, table plate, talon)
        P('M35 35 L58 35 L58 39 L53 40 L54 44 L44 44 L45 40 L40 39 Q36 38 35 35Z', '#434852', 2.2) +
        L('M37 36.2 L56.5 36.2', 1.5, '#9ea7b5') +
        // fer à cheval rougi posé sur l'enclume
        P('M43 34 Q46 29 50 34', 'none', 2.6) +
        L('M43 34 Q46 29 50 34', 1.5, '#ff7a22') +
        // marteau de forgeron posé en biais près de l'enclume
        L('M48 30 L58 20', 3.2, '#3a2618') +
        L('M48 30 L58 20', 1.6, '#c88c4a') +
        P('M42 25 L49 20 L53 25 L46 30Z', '#6f7782', 2) +
        L('M44 24.5 L48.5 21.5', 1.1, '#cad2dc'),
    oilmill: () =>
        SHADOW(32, 60, 27, 3) +
        // auge circulaire en pierre taillée
        P('M5 38 L45 38 L43 56 Q25 60 7 56Z', '#bfb5a2', 2.4) +
        F('M34 39 L44 39 L42 55 L32 57Z', '#8a806e', 0.32) +
        L('M7 46 Q25 50 43 46', 1.2, '#8a806e') +
        E(25, 38, 20, 6.2, '#dcd4c4', 0, 2.2) +
        // bain d'huile dorée dans l'auge
        E(25, 38, 16.5, 4.4, '#eab832', 0, 1.5) +
        FE(20, 37.5, 5, 1.3, '#fff4b8', 0.55) +
        // poutre et axe central en bois
        R(22, 6, 6, 30, 2, '#9e6234', 2.2) +
        R(3, 14, 42, 6, 2.5, '#b67642', 2.2) +
        L('M6 17 L42 17', 1.1, '#7a4a24') +
        // meule verticale en granit
        C(25, 29, 12.5, '#92969c', 2.4) +
        C(25, 29, 9.2, '#a7abb2', 1.2) +
        L('M25 18 L25 40 M14 29 L36 29 M17.5 21.5 L32.5 36.5 M32.5 21.5 L17.5 36.5', 1, '#6f747c') +
        C(25, 29, 3.2, '#7a4a2a', 1.8) +
        // bec verseur en pierre et filet d'huile dorée
        P('M43 40 L51 42 L49 46 L42 45Z', '#b8ae9b', 1.8) +
        L('M50 44 Q52 47 51 50', 2.6, '#f4c438') +
        // cruche en terre cuite qui recueille l'huile
        P('M46 49 L56 49 Q60 54 57 59 L45 59 Q42 54 46 49Z', '#c96f3a', 2.2) +
        R(48, 46, 6, 4, 1.5, '#d8824c', 1.8) +
        L('M56 50 Q61 51 58 56', 2, '#3a2618') +
        HL(47.5, 53.5, 1.4, 2.8, 12, 0.45) +
        // tournesol d'accent au premier plan gauche
        sunHead(11, 51, 4.5),
    pottery: () =>
        SHADOW(32, 60, 27, 3) +
        // bâti bois du tour de potier et volant d'inertie
        R(13, 39, 4.5, 19, 1.5, '#8b5a2b', 2) +
        R(35, 39, 4.5, 19, 1.5, '#8b5a2b', 2) +
        R(10, 38, 32, 4.5, 1.8, '#b5743e', 2) +
        R(24, 37, 4.5, 19, 1, '#6b7078', 1.8) +
        E(26.2, 53, 13.5, 3.8, '#9e6234', 0, 2.2) +
        E(26.2, 52, 11, 2.4, '#c0844a', 0, 1) +
        // girelle métallique en rotation
        E(26.2, 37, 14.5, 3.8, '#9ea5ae', 0, 2.2) +
        E(26.2, 36.4, 11.5, 2.4, '#c4cbd4', 0, 1) +
        // amphore en argile fraîchement tournée
        P('M19 36 Q14 27 19 19 Q21.5 16 21 12 L31.4 12 Q30.9 16 33.4 19 Q38.4 27 33.4 36Z', CLAY, 2.4) +
        F('M28 14 L30.6 14 Q36 25 32 35 L27 35 Q31 26 28 14Z', '#9a4622', 0.32) +
        E(26.2, 12, 5.4, 1.8, '#df8a56', 0, 2) +
        E(26.2, 12, 3.4, 1, '#7a3518', 0, 1) +
        L('M17.5 24 Q26.2 27 34.8 24 M17.5 29 Q26.2 32 34.8 29', 1.2, '#9a4622') +
        HL(21, 23, 1.8, 5, 12, 0.45) +
        // petit bol d'eau/barbotine à gauche
        P('M4 52 L14 52 Q13 58 9 58 Q5 58 4 52Z', '#a8552e', 1.8) +
        E(9, 52, 5, 1.6, '#d9b58a', 0, 1.2) +
        // pichet émaillé fini posé à droite
        R(43, 52, 16, 6, 1.5, '#a8693a', 1.8) +
        P('M46 52 Q43 44 47 38 L55 38 Q59 44 56 52Z', '#f4efe2', 2.2) +
        F('M45.5 44 Q51 46 56.5 44 L56.2 47.5 Q51 49.5 45.8 47.5Z', '#4d82c4', 0.9) +
        E(51, 38, 4.2, 1.4, '#e5dcc8', 0, 1.6) +
        L('M56 40 Q61 42 57 48', 2, '#3a2618') +
        HL(48, 43, 1.2, 3, 8, 0.55),
    pastaworks: () =>
        SHADOW(32, 60, 28, 3) +
        // séchoir à pâtes en bois à droite avec spaghettis dorés drapés
        R(47, 13, 3.5, 36, 1, '#9e6234', 1.8) +
        R(40, 14, 18, 3.5, 1.2, '#b87c44', 1.6) +
        [43, 46, 51, 54].map(x => L(`M${x} 17.5 Q${x + 0.8} 26 ${x - 0.5} 34`, 1.9, '#f4cf62')).join('') +
        // grand plan de travail en bois fariné
        R(5, 47, 54, 11, 2.5, '#c48a4c', 2.4) +
        FE(22, 52, 13, 3.2, '#fffaf0', 0.65) +
        L('M8 54 L56 54', 1.1, '#8c5a28') +
        // pâte fraîche dorée qui entre par le haut du laminoir
        P('M12 10 L32 10 L30 22 L14 22Z', '#f6d67a', 1.8) +
        // corps chromé du laminoir à pâtes italien avec manivelle rouge
        R(8, 21, 28, 24, 3.5, '#d6dfe8', 2.4) +
        F('M28 23 L35 23 L35 43 L28 43Z', '#94a2b0', 0.4) +
        R(12, 26, 20, 9, 2, '#7d8792', 1.8) +
        L('M14 29.5 L30 29.5', 1.4, '#eef5fa') +
        HL(11, 32, 1.4, 6, 0, 0.55) +
        // manivelle latérale à poignée vernie rouge
        L('M36 28 L43 28 L43 18', 2.8, '#5a606c') +
        R(41, 12, 4, 8, 2, '#d83838', 1.6) +
        // rubans de tagliatelles dorées qui s'écoulent sur la planche farinée
        [15, 19.5, 24, 28.5].map((x, k) => L(`M${x} 35 Q${x + (k % 2 ? 2 : -1.5)} 43 ${x + (k % 2 ? -1 : 1.5)} 51`, 2.6, '#f6cd52')).join('') +
        // œuf frais et feuille de basilic sur le coin droit du plan
        E(49, 46, 4.2, 3.2, '#f4dcb8', -12, 1.6) +
        P('M52 46 Q56 41 60 44 Q57 48 52 46Z', '#58a83c', 1.3),
    dyeworks: () =>
        SHADOW(32, 60, 28, 3) +
        // portique en bois pour sécher les étoffes teintes
        R(6, 8, 4, 46, 1.2, '#7a4a2a', 2) +
        R(54, 8, 4, 46, 1.2, '#7a4a2a', 2) +
        R(4, 8, 56, 4, 1.5, '#9e6234', 2) +
        // trois lés de tissu drapés qui sèchent sur la barre
        P('M12 12 L22 12 L21 28 Q17 30 12 27Z', '#d93838', 1.8) +
        L('M15.5 13 L15 26 M18.5 13 L18 27', 1, 'rgba(58,38,24,.3)') +
        P('M27 12 L37 12 L37 29 Q32 27 27 29Z', BLUE_B, 1.8) +
        L('M30.5 13 L30.5 27 M34 13 L34 27', 1, 'rgba(58,38,24,.3)') +
        P('M42 12 L52 12 L51 27 Q47 29 42 26Z', '#f2bd38', 1.8) +
        L('M45.5 13 L45 25 M48.5 13 L48 26', 1, 'rgba(58,38,24,.28)') +
        // légères volutes de vapeur au-dessus des cuves
        L('M13 31 Q11 28 13.5 25 M32 30 Q34 27 31.5 24 M51 31 Q49 28 51.5 25', 1.3, 'rgba(255,255,255,.7)') +
        // trois cuves de chêne cerclées remplies de bains colorés
        [
            [13, '#d93838', '#f47a7a'],
            [32, BLUE_B, '#8cc4f6'],
            [51, '#f2bd38', '#ffe48a'],
        ]
            .map(
                ([x, c, hi]) =>
                    P(`M${x - 9.5} 36 L${x + 9.5} 36 L${x + 8} 58 L${x - 8} 58Z`, '#b3743e', 2.2) +
                    L(`M${x - 3} 37 L${x - 2.6} 57 M${x + 3} 37 L${x + 2.6} 57`, 1, '#7a4a24') +
                    L(`M${x - 9} 43 L${x + 9} 43 M${x - 8.4} 52 L${x + 8.4} 52`, 2.2, '#5a5f68') +
                    E(x, 36, 9.5, 3.3, '#8b5a2b', 0, 2) +
                    E(x, 36, 7.6, 2.3, c, 0, 1.2) +
                    FE(x - 2.2, 35.6, 2.5, 0.7, hi, 0.75),
            )
            .join(''),
    jewelry: () =>
        SHADOW(32, 60, 27, 3) +
        // comptoir en noyer sculpté avec tiroir à poignée dorée
        R(7, 39, 50, 19, 2.5, '#7a4a2a', 2.4) +
        R(11, 43, 42, 11, 1.8, '#945c36', 1.6) +
        C(32, 48.5, 2, GOLD, 1.4) +
        L('M7 40 L57 40', 2, '#d4a238') +
        // vitrine cintrée en verre et cadre laiton
        P('M9 39 L9 22 Q9 10 32 10 Q55 10 55 22 L55 39Z', '#dff3fc', 2.4) +
        // fond velours grenat
        P('M12 39 L12 24 Q12 14 32 14 Q52 14 52 24 L52 39Z', '#7c1e34', 1.6) +
        // coussins de velours et présentoir central
        R(24, 33, 16, 6, 2, '#a32844', 1.6) +
        R(13, 35, 10, 4, 1.5, '#a32844', 1.4) +
        R(41, 35, 10, 4, 1.5, '#a32844', 1.4) +
        // diadème / couronne royale au centre avec saphir
        P('M25 33 L26 24 L29.5 28 L32 21 L34.5 28 L38 24 L39 33Z', GOLD, 1.8) +
        P('M32 25 L34.5 28.5 L32 32 L29.5 28.5Z', '#4d92f2', 1.2) +
        // bague en or sertie d'un rubis à gauche
        C(18, 32.5, 3.2, 'none', 2) +
        L('M15 32.5 A3 3 0 1 0 21 32.5 A3 3 0 1 0 15 32.5', 1.4, GOLD) +
        P('M18 27 L20 29.5 L18 31.5 L16 29.5Z', '#e8364b', 1.1) +
        // pendentif émeraude à droite
        P('M46 27 L49 31 L46 35 L43 31Z', '#42b868', 1.4) +
        L('M42 22 Q46 29 50 22', 1.2, GOLD) +
        // reflets diagonaux sur la vitre et éclats lumineux
        F('M16 17 L22 17 L15 34 L12 34Z', '#fff', 0.35) +
        F('M25 15 L28 15 L20 35 L18 35Z', '#fff', 0.25) +
        L('M32 15 L32 19 M30 17 L34 17', 1.4, '#fff') +
        L('M45 19 L45 22 M43.5 20.5 L46.5 20.5', 1.2, '#fff') +
        // couronnement festonné pourpre et or
        P('M7 22 Q9 10 32 10 Q55 10 57 22 L54 22 Q52 13 32 13 Q12 13 10 22Z', '#9a6fd0', 2) +
        C(32, 9.5, 2.6, GOLD, 1.6),
    counter: () =>
        SHADOW(32, 60, 28, 3) +
        // façade chaleureuse du comptoir de bistrot en chêne mouluré
        R(6, 39, 52, 19, 2.5, '#9e6234', 2.4) +
        R(10, 44, 24, 10, 1.5, '#b87842', 1.5) +
        R(38, 44, 16, 10, 1.5, '#3a3d46', 1.6) +
        L('M41 47.5 L51 47.5 M41 51 L48 51', 1.2, '#f5efe2') +
        // plateau de comptoir en zinc et bois clair
        R(4, 36, 56, 4.5, 1.8, '#e8dcc6', 2) +
        // montants de soutien de l'auvent
        R(8, 20, 3.5, 16, 1, '#7a4a24', 1.6) +
        R(52.5, 20, 3.5, 16, 1, '#7a4a24', 1.6) +
        // machine à expresso en laiton et cuivre à gauche sur le comptoir
        R(13, 25, 14, 11, 2, '#d4823c', 1.8) +
        R(15, 22, 10, 3.5, 1.2, GOLD, 1.5) +
        R(16, 29, 8, 6.5, 1, '#3a2618', 1.2) +
        R(18.5, 31.5, 3.5, 3.5, 0.8, '#fffaf0', 1) +
        HL(15, 27, 1.2, 2.4, 0, 0.5) +
        // tasse de café fumante au centre et assiette de croissant à droite
        L('M34 29 Q32 25.5 34.5 23 M37.5 29 Q39 25.5 36.8 23', 1.3, '#d4dde6') +
        P('M30 30 L40 30 Q40 36 35 36 Q30 36 30 30Z', '#fffaf0', 1.6) +
        L('M40 31.5 Q43 31.5 42.5 34 Q42 35.5 39.5 35', 1.4, '#3a2618') +
        E(47.5, 35.5, 6, 1.8, '#fffaf0', 0, 1.2) +
        P('M43 34.5 Q47.5 29.5 52 34.5 Q47.5 35.5 43 34.5Z', '#e49c3a', 1.4) +
        // store rayé terre cuite et crème avec festons
        P('M4 10 L60 10 L58 20 L6 20Z', '#fff8e8', 2.2) +
        [6, 20, 34, 48].map(x => F(`M${x} 11 L${x + 7} 11 L${x + 6.5} 19.5 L${x - 0.5} 19.5Z`, '#c8453a')).join('') +
        P('M4 10 L60 10 L58 20 L6 20Z', 'none', 2.2) +
        [9.5, 18.5, 27.5, 36.5, 45.5, 54.5].map((x, k) => P(`M${x - 4.5} 20 a4.5 3 0 0 0 9 0Z`, k % 2 ? '#fff8e8' : '#c8453a', 1.5)).join(''),
    sugarmill: () =>
        SHADOW(32, 60, 28, 3) +
        // cannes à sucre vertes engagées dans le pressoir
        L('M4 12 L22 30', 5.2, '#3a2618') +
        L('M4 12 L22 30', 3, '#a8c94e') +
        L('M9 17 L11 15 M15 23 L17 21', 1.4, '#5e7e24') +
        P('M9 14 Q3 11 2 16 Q7 17 9 14Z', '#6cc04a', 1.4) +
        P('M12 16 Q16 10 21 12 Q16 16 12 16Z', '#9be06b', 1.4) +
        // bâti bois du broyeur à cylindres
        R(7, 17, 5, 41, 1.5, '#8b5a2b', 2.2) +
        R(33, 17, 5, 41, 1.5, '#8b5a2b', 2.2) +
        R(5, 16, 35, 5, 1.8, '#a8693a', 2.2) +
        // deux cylindres broyeurs en acier + engrenage latéral
        R(12, 24, 21, 8, 2.5, '#b6c0ca', 2) +
        L('M15 26.5 L30 26.5', 1.2, '#eff5fa') +
        R(12, 33, 21, 8, 2.5, '#99a4b0', 2) +
        L('M15 35.5 L30 35.5', 1.2, '#d5dee6') +
        C(38, 32, 6, '#7a828c', 2) +
        C(38, 32, 2.2, '#c9d3dc', 1.2) +
        // filet de jus de canne vers la bassine en cuivre
        L('M22 41 L22 47', 2.4, '#e6b84c') +
        P('M11 47 L34 47 L32 58 L13 58Z', '#cf7838', 2.2) +
        E(22.5, 47, 11.5, 3, '#e8a258', 0, 1.8) +
        E(22.5, 47, 9, 1.8, '#f0bf42', 0, 1) +
        L('M18 44 Q16 41 18.5 39 M27 44 Q29 41 26.5 39', 1.3, 'rgba(255,255,255,.78)') +
        // sac de sucre et pains de sucre coniques blancs à droite
        P('M41 58 Q40 45 45 40 L55 40 Q60 45 59 58Z', '#d8b784', 2.2) +
        P('M45 40 L43 35 L50 38 L57 35 L55 40Z', '#e4c99a', 1.8) +
        L('M44 41 L56 41', 2, '#9e6234') +
        // deux pains de sucre blancs posés devant
        P('M43 58 L47.5 44 Q49 42 50.5 44 L54 58Z', '#faf6ec', 2) +
        F('M49.5 44 L53.2 57 L50.5 57Z', '#dfd6c2', 0.55) +
        P('M52 58 L55 48 Q56.5 46.5 58 48 L60.5 58Z', '#fffdf8', 1.8),
});

Object.assign(machines, {
    cannery: () =>
        SHADOW(32, 60, 28, 3) +
        R(6, 26, 52, 32, 4, '#8a8f98') +
        R(4, 20, 56, 8, 3, '#5e6670') +
        R(14, 34, 36, 10, 3, '#c9d3dc', 1.6) +
        [20, 32, 44].map(x => R(x - 5, 46, 10, 10, 3, '#e8364b', 1.6)).join('') +
        R(46, 6, 8, 16, 2, '#5e6670', 1.6),
    brewery: () =>
        SHADOW(32, 60, 28, 3) +
        E(22, 40, 14, 18, '#c8693a') +
        L('M8 32 L36 32 M8 48 L36 48', 2, '#5e3a1e') +
        R(38, 26, 20, 32, 3, '#e8c38c') +
        L('M44 34 L52 34 M44 42 L52 42', 1.6, '#8b5a2b') +
        P('M18 22 Q22 12 26 22Z', '#fff', 1.4),
    chocolatier: () =>
        SHADOW(32, 60, 28, 3) +
        R(8, 30, 48, 28, 4, '#f7e3c0') +
        P('M8 30 L56 30 L52 18 L12 18Z', '#7a4a2a') +
        R(18, 38, 28, 14, 3, '#5e3a1e', 1.6) +
        L('M18 45 L46 45', 1.2, '#3a2618') +
        C(32, 12, 5, '#5e3a1e', 1.6),
    alpineDairy: () =>
        SHADOW(32, 60, 28, 3) +
        P('M6 58 L6 30 L32 12 L58 30 L58 58Z', '#c08b52') +
        P('M2 32 L32 10 L62 32', 'none', 3) +
        R(24, 38, 16, 20, 2, '#7a4a2a', 1.8) +
        E(16, 48, 6, 4, '#f2c14e', 0, 1.4) +
        E(48, 48, 6, 4, '#f2c14e', 0, 1.4) +
        R(26, 20, 12, 8, 1, '#bfe6fb', 1.4),
});

Object.assign(machines, {
    winery: () =>
        SHADOW(32, 60, 28, 3) +
        // cales en bois sous la cuve
        R(10, 53, 8, 5.5, 1.5, '#6b4020', 2) +
        R(32, 53, 8, 5.5, 1.5, '#6b4020', 2) +
        // grande cuve de fermentation en douelles de chêne
        P('M6 20 L44 20 L41 55 Q25 58 9 55Z', '#b5743e', 2.4) +
        F('M31 22 L43 22 L40 54 L30 56Z', '#7a441e', 0.3) +
        L('M14 22 L15 55 M22 22 L22 56 M30 22 L30 56 M37 22 L36 55', 1.2, '#7a4a24') +
        // deux cerclages en fer rivetés
        P('M6.8 31 Q25 34.5 43.2 31 L42.7 35 Q25 38.5 7.3 35Z', '#5a5f68', 1.6) +
        P('M8.2 44 Q25 47.5 41.8 44 L41.4 48 Q25 51.5 8.6 48Z', '#5a5f68', 1.6) +
        // rebord de la cuve et moût rubis bouillonnant
        E(25, 20, 19, 5.5, '#8b5a2b', 0, 2.2) +
        E(25, 20, 16, 4, '#7a192c', 0, 1.4) +
        FE(20, 19.2, 5, 1.2, '#c8506a', 0.65) +
        FC(29, 19, 1.4, '#e68da0', 0.75) +
        FC(33, 20.5, 1, '#e68da0', 0.7) +
        // robinet de soutirage en laiton
        R(41, 43, 5, 3, 1, GOLD, 1.4) +
        L('M44 43 L44 40 M42.5 40 L45.5 40', 1.5, '#b88420') +
        // grappe de raisin posée sur le rebord gauche
        `<g transform="translate(2 1) scale(.38)">${grapesArt()}</g>` +
        // bouteille de vin rouge et verre à pied à droite
        P('M46 58 L46 39 Q46 35 49 34 L49 27 L53 27 L53 34 Q56 35 56 39 L56 58Z', '#2d5c3a', 2) +
        R(49, 25, 4, 3, 1, '#b82a38', 1.4) +
        R(47.2, 42, 7.6, 8, 1, '#f7f0dc', 1.2) +
        L('M49 45.5 L53 45.5 M49.5 48 L52.5 48', 1, '#8c2030') +
        HL(48.2, 38, 0.9, 3, 0, 0.45) +
        // verre rempli de vin rubis devant la bouteille
        P('M52 44 L60 44 Q60 51 56 51 Q52 51 52 44Z', '#eef7fc', 1.6) +
        F('M53 47 L59 47 Q59 50.5 56 50.5 Q53 50.5 53 47Z', '#8e1b30') +
        L('M56 51 L56 58 M53 58 L59 58', 1.8, '#3a2618'),
});

Object.assign(machines, {
    perfumery: () =>
        SHADOW(32, 60, 28, 3) +
        // orgue à parfums en noyer à deux niveaux
        R(6, 36, 52, 22, 3, '#8b5a2b', 2.4) +
        R(10, 41, 44, 13, 2, '#a8693a', 1.6) +
        L('M24 41 L24 54 M40 41 L40 54', 1.4, '#6e421e') +
        FC(17, 47.5, 1.3, GOLD) +
        FC(32, 47.5, 1.3, GOLD) +
        FC(47, 47.5, 1.3, GOLD) +
        // étagère supérieure à droite pour les flacons
        R(28, 25, 29, 11, 2, '#f5e4ec', 2) +
        L('M28 25 L57 25', 2.2, '#b58ad6') +
        // petit alambic à essence en cuivre et col-de-cygne à gauche
        P('M9 36 L9 27 Q9 20 17 20 Q25 20 25 27 L25 36Z', '#d47c3c', 2.2) +
        HL(13, 28, 1.6, 4.5, 8, 0.45) +
        P('M17 20 Q17 11 23 11 Q28 11 28 19 L28 23', 'none', 3.4) +
        L('M17 20 Q17 11 23 11 Q28 11 28 19 L28 23', 1.6, '#e8a858') +
        C(17, 20, 3.2, '#e8a858', 1.8) +
        // trois flacons précieux alignés sur l'orgue
        // 1. flacon rose poudré avec poire dorée
        C(34, 30.5, 4.5, '#f29cb8', 1.8) +
        R(32.5, 23, 3, 3.5, 1, GOLD, 1.4) +
        L('M35.5 24 Q39 22 39 25', 1.2, '#3a2618') +
        C(39.5, 25.5, 2, '#e85a82', 1.2) +
        HL(32.5, 29, 1, 1.8, -20, 0.7) +
        // 2. fiole facettée de lavande au centre
        P('M41 35 L42 25 L46 25 L47 35Z', '#b88ce8', 1.8) +
        C(44, 22.5, 2, '#f7f3ea', 1.4) +
        HL(43, 29, 0.8, 2.5, 0, 0.65) +
        // 3. flacon d'élixir ambré doré à droite
        P('M50 35 Q49 27 52 26 L54 26 Q57 27 56 35Z', '#f4c24e', 1.8) +
        C(53, 23.5, 1.8, '#e8a838', 1.4) +
        HL(51.8, 30, 0.9, 2, 0, 0.7) +
        // rose fraîche et brin de lavande posés sur le coin avant gauche
        L('M8 56 Q12 52 16 55', 1.6, '#5a9438') +
        C(10, 52, 3.2, '#e85a82', 1.6) +
        FC(10, 52, 1.4, '#f8a8c0') +
        L('M55 56 L58 46', 1.4, '#5a9438') +
        FC(58, 45, 1.5, '#9b6ad6') +
        FC(57.2, 48, 1.4, '#b88ce8'),
});
