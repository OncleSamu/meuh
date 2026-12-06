// Lot 1 (48/96) : refonte des 48 premières icônes de récoltes au champ (légumes, céréales, fruits d'été, fleurs et épices).
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, items, leaf } from '../kit.js';

// Petit épi de blé incliné pour la gerbe
const sheafEar = (x, y, rot, col = '#f6c838', dark = '#d49818') =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    L('M0 8 L0 -16 M-2 -12 L-4 -20 M2 -12 L4 -20 M0 -15 L0 -23', 1.15, '#c48c1c') +
    [-3, -7, -11]
        .map(dy => E(-2.1, dy, 1.9, 3, col, -22, 1.2) + E(2.1, dy - 1, 1.9, 3, dark, 22, 1.2))
        .join('') +
    E(0, -14.5, 1.8, 2.8, col, 0, 1.2) +
    `</g>`;

// Fleur de lin bleu ciel à 5 pétales
const flaxBloom = (x, y, r = 4.6) =>
    `<g transform="translate(${x} ${y})">` +
    [0, 72, 144, 216, 288]
        .map(a => `<g transform="rotate(${a})">${E(0, -r * 0.78, r * 0.44, r * 0.74, '#6ab4f6', 0, 1.1)}</g>`)
        .join('') +
    FC(0, 0, r * 0.36, '#fae062') +
    `</g>`;

Object.assign(items, {
    // =============== CLASSIQUES DU POTAGER & CÉRÉALES (16) ===============
    wheat: () =>
        SHADOW(32, 57, 19, 3) +
        // gerbe de blé doré liée d'un ruban rouge fermier
        L('M26 53 L18 28 M29 53 L25 22 M32 53 L32 19 M35 53 L39 22 M38 53 L46 28', 2.2, '#cfa034') +
        sheafEar(18, 29, -28, '#f4c032', '#d29216') +
        sheafEar(46, 29, 28, '#f4c032', '#d29216') +
        sheafEar(25, 24, -14, '#fbd046', '#dc9e1e') +
        sheafEar(39, 24, 14, '#fbd046', '#dc9e1e') +
        sheafEar(32, 22, 0, '#ffe05c', '#e2a622') +
        // lien en ruban rouge bien serré à la taille
        R(23, 39, 18, 5.5, 2, '#d6322c', 1.7) +
        L('M26 44 L23 50 M38 44 L41 50', 2.1, '#d6322c'),

    carrot: () =>
        SHADOW(32, 57, 19, 3) +
        `<g transform="translate(32 34) rotate(-36)">` +
        // fanes plumeuses collées directement sur le collet
        L('M0 -18 L-9 -31 M0 -18 L-3 -33 M0 -18 L4 -33 M0 -18 L10 -30', 2.3, '#3c9834') +
        leaf(-4, -20, 12, -124, '#44a43a', 0.34) +
        leaf(4, -20, 12, -56, '#58ba48', 0.34) +
        leaf(0, -20, 13, -90, '#4eb042', 0.32) +
        // racine conique orange vif avec stries horizontales
        P('M-10 -15 C-11 -21 11 -21 10 -15 L2.4 22 C1.4 25.5 -1.4 25.5 -2.4 22Z', '#f6781e', 2.1) +
        F('M2 -19 C7 -19 10 -17 9.5 -14 L2.2 21.5 C1 24.5 0 24.5 -0.5 24 L2.5 -14Z', '#c84e0a', 0.48) +
        L('M-7 -9 L-1 -9 M2 -3 L7 -3 M-5 4 L0 4 M1 10 L4.5 10', 1.25, '#b6460c') +
        HL(-4.2, -7, 1.8, 7, 6, 0.58) +
        `</g>`,

    tomato: () =>
        SHADOW(32, 57, 19, 3) +
        // tomate ronde charnue et brillante
        P('M32 19 C19 18 11 26 11 38 C11 49 20 55 32 55 C44 55 53 49 53 38 C53 26 45 18 32 19Z', '#e82c24', 2.1) +
        F('M37 20 C48 23 53 34 50 44 C47 52 38 55 30 54.5 C42 51 46 36 37 20Z', '#a61414', 0.48) +
        HL(21, 31, 3.6, 5.8, -28, 0.68) +
        FC(18, 39, 1.4, '#fff', 0.55) +
        // calice étoilé vert vif collé sur le sommet
        P('M32 18 L24 14 L27 21 L18 22 L27 25 L24 30 L32 25 L40 30 L37 25 L46 22 L37 21 L40 14Z', '#48a438', 1.75) +
        L('M32 21 Q33 13 36 10', 2.2, '#3c842e'),

    corn: () =>
        SHADOW(32, 57, 20, 3) +
        `<g transform="translate(32 34) rotate(-26)">` +
        // soies dorées dépassant du sommet
        L('M-2 -21 Q-5 -26 -8 -25 M1 -21 Q4 -27 7 -25 M0 -21 L0 -28', 1.3, '#d69834') +
        // épi dodu aux rangées de grains dorés
        E(0, -4, 9.5, 18.5, '#f6cc26', 0, 2.1) +
        F('M3 -21 C9 -17 11 2 5 13 C2 15 0 15 -1 14 C5 8 7 -10 3 -21Z', '#d49a10', 0.46) +
        L('M-4.5 -16 L-4.5 10 M0 -19 L0 12 M4.5 -16 L4.5 10 M-8 -10 L8 -10 M-9 -4 L9 -4 M-9 2 L9 2 M-7 8 L7 8', 1, '#c88c12') +
        HL(-4, -9, 1.8, 6.2, -4, 0.55) +
        // feuilles de spathe entrouvertes collées autour de la base
        P('M-10 -2 Q-16 10 -12 20 Q-5 19 0 16 Q-5 8 -10 -2Z', '#429a34', 1.85) +
        P('M10 -2 Q16 10 12 20 Q5 19 0 16 Q5 8 10 -2Z', '#56b244', 1.85) +
        P('M-9 6 Q-6 21 0 23 Q6 21 9 6 Q3 14 0 15 Q-3 14 -9 6Z', '#68c452', 1.85) +
        `</g>`,

    potato: () =>
        SHADOW(32, 57, 23, 3) +
        // petite pomme de terre derrière
        E(42, 34, 12, 9.5, '#c69452', 20, 2) +
        F('M44 26 C52 28 55 37 50 42 C46 44 40 44 37 42 C45 41 49 34 44 26Z', '#946630', 0.46) +
        // grande pomme de terre dorée devant avec yeux subtils
        P('M10 42 C10 30 22 25 34 27 C46 29 52 38 49 47 C46 54 32 56 20 53 C12 51 10 47 10 42Z', '#d8a866', 2.1) +
        F('M34 28 C46 31 51 40 47 48 C43 54 31 55 21 53 C35 51 43 42 34 28Z', '#a4763c', 0.46) +
        FC(20, 38, 1.4, '#8a5e2c') +
        FC(31, 46, 1.3, '#8a5e2c') +
        FC(38, 37, 1.3, '#8a5e2c') +
        FC(24, 48, 1.1, '#8a5e2c') +
        HL(22, 34, 4.8, 2.4, -18, 0.55),

    strawberry: () =>
        SHADOW(32, 58, 17, 3) +
        // fraise cœur rubis luisante avec akènes dorés
        P('M32 20 C20 19 13 26 16 37 C19 48 27 56 32 56 C37 56 45 48 48 37 C51 26 44 19 32 20Z', '#e42636', 2.1) +
        F('M37 21 C46 23 50 32 46 42 C43 50 36 55 32 55.5 C40 50 43 36 37 21Z', '#a21222', 0.48) +
        [
            [23, 30],
            [31, 29],
            [39, 31],
            [21, 38],
            [28, 38],
            [36, 38],
            [42, 37],
            [25, 45],
            [33, 46],
            [39, 44],
            [31, 51],
        ]
            .map(([x, y]) => E(x, y, 1, 1.5, '#ffe478', 0, 0))
            .join('') +
        HL(22, 29, 2.6, 5, -18, 0.58) +
        // collerette verte étoilée collée directement sur la fraise
        P('M17 22 Q24 15 32 19 Q40 15 47 22 Q41 26 36 22 Q32 28 28 22 Q23 26 17 22Z', '#44a438', 1.85) +
        L('M32 18 Q33 12 36 10', 2.1, '#38862c'),

    pumpkin: () =>
        SHADOW(32, 57, 23, 3) +
        // vrille et pédoncule boisé courbé collé sur la courge
        L('M38 18 Q45 12 48 16 Q50 20 45 21', 1.5, '#4c9c38') +
        P('M29 21 Q29 12 35 10 L38 13 Q34 15 34 21Z', '#627c2e', 1.85) +
        // citrouille bien côtelée à 3 lobes profonds
        E(19, 39, 10.5, 15.5, '#e26a14', 0, 2) +
        E(45, 39, 10.5, 15.5, '#d45c10', 0, 2) +
        E(26, 39, 11, 16.8, '#f47e1c', 0, 2) +
        E(38, 39, 11, 16.8, '#e87016', 0, 2) +
        E(32, 39, 9.5, 17.2, '#fc8c24', 0, 2.1) +
        HL(28, 30, 2.4, 6, -8, 0.58),

    radish: () =>
        SHADOW(32, 58, 16, 2.8) +
        // bouquet de fanes vert vif collé sur le haut du radis
        leaf(27, 24, 15, -124, '#3e9834', 0.48) +
        leaf(37, 24, 15, -56, '#52b244', 0.48) +
        leaf(32, 23, 16, -90, '#48a43c', 0.46) +
        // racine ronde rouge carmin à pointe blanche croquante
        P('M32 23 C21 23 16 31 18 41 C20 48 29 51 32 57 C35 51 44 48 46 41 C48 31 43 23 32 23Z', '#e4284c', 2.1) +
        F('M21 44 C26 49 30 52 32 56.5 C34 52 38 49 43 44 Q32 47 21 44Z', '#fffdf6', 0.95) +
        F('M36 24 C45 27 48 37 43 44 C40 47 36 49 32 50 C40 45 42 33 36 24Z', '#9e1432', 0.42) +
        HL(24, 32, 2.6, 4.8, -20, 0.68),

    lettuce: () =>
        SHADOW(32, 57, 22, 3) +
        // feuilles extérieures gaufrées vert franc
        P('M12 43 C9 30 18 20 28 22 C31 15 41 16 44 23 C54 24 56 36 51 45 C47 53 38 55 32 54 C22 55 14 51 12 43Z', '#4ea63a', 2.1) +
        // couronne intermédiaire vert pomme
        P('M17 44 C15 34 22 25 32 26 C42 25 49 34 47 44 C44 51 38 54 32 53 C25 54 19 50 17 44Z', '#74c648', 1.8) +
        // cœur croquant vert tendre et nervures claires
        P('M23 44 C22 36 27 31 32 32 C37 31 42 36 41 44 C39 50 35 52 32 51 C28 52 25 49 23 44Z', '#a4e068', 1.6) +
        L('M32 52 L32 35 M32 48 L22 36 M32 48 L42 36 M25 27 Q32 31 39 27', 1.35, '#e6f6c4'),

    onion: () =>
        SHADOW(32, 58, 18, 3) +
        // fines radicelles sous le bulbe
        L('M28 54 L26 58 M32 55 L32 59 M36 54 L38 58', 1.2, '#8c683c') +
        // bulbe cuivré-doré lustré avec collet sec
        P('M32 10 L35 19 C45 24 51 33 49 43 C47 52 40 55 32 55 C24 55 17 52 15 43 C13 33 19 24 29 19Z', '#dfa046', 2.1) +
        F('M36 21 C46 26 50 36 47 46 C44 52 38 55 31 54.5 C42 50 44 35 36 21Z', '#a66820', 0.48) +
        L('M32 18 Q21 31 24 52 M32 18 Q43 31 40 52 M32 18 L32 54', 1.15, '#9e6220') +
        HL(23, 35, 2.8, 6.2, -16, 0.62),

    peas: () =>
        SHADOW(32, 57, 23, 3) +
        `<g transform="translate(32 36) rotate(-22)">` +
        // cosse arrière ouverte
        P('M-24 -2 C-15 -14 15 -14 24 -2 C18 8 -18 8 -24 -2Z', '#3b8c2e', 2) +
        // 5 petits pois ronds luisants bien alignés
        [-14, -7, 0, 7, 14]
            .map(dx => C(dx, -2.5, 4.6, '#7cd446', 1.65) + FC(dx - 1.4, -4, 1.3, '#dcffae', 0.85))
            .join('') +
        // lèvre avant de la cosse
        P('M-24 -2 C-16 8 16 8 24 -2 C16 12 -16 12 -24 -2Z', '#52b03e', 2) +
        `</g>`,

    pepper: () =>
        SHADOW(32, 57, 19, 3) +
        // pédoncule vert recourbé collé sur le poivron
        P('M30 22 Q30 12 37 11 L39 14 Q34 15 34 22Z', '#449834', 1.85) +
        // poivron rouge à 3 lobes charnus
        P('M15 26 C12 42 18 54 25 53 C28 53 30 51 32 51 C34 51 36 53 39 53 C46 54 52 42 49 26 C46 19 37 19 32 22 C27 19 18 19 15 26Z', '#e22a24', 2.1) +
        F('M38 21 C47 22 51 33 48 45 C46 52 41 54 37 52 C43 47 45 33 38 21Z', '#9e1214', 0.5) +
        L('M25 23 Q23 38 26 52 M39 23 Q41 38 38 52', 1.4, '#9a1816') +
        HL(20, 33, 2.4, 6.2, -10, 0.65) +
        HL(31, 32, 2, 5.5, 0, 0.5),

    eggplant: () =>
        SHADOW(32, 57, 18, 3) +
        `<g transform="translate(32 35) rotate(-18)">` +
        // aubergine violine luisante en goutte galbée
        P('M0 -18 C8 -18 13 -4 14 9 C15 20 8 24 0 24 C-9 24 -15 19 -13 8 C-11 -4 -7 -18 0 -18Z', '#5a2278', 2.1) +
        F('M4 -16 C11 -8 14 7 11 18 C9 23 4 24 -1 23.5 C7 18 9 3 4 -16Z', '#34104a', 0.55) +
        HL(-5.5, 2, 2.6, 8.5, 8, 0.55) +
        // calice vert découpé collé sur le sommet
        P('M-8 -13 Q0 -23 8 -13 L5 -7 L0 -12 L-5 -7Z', '#4c9c3a', 1.8) +
        L('M0 -19 Q2 -25 6 -26', 2.2, '#3c802e') +
        `</g>`,

    cabbage: () =>
        SHADOW(32, 57, 21, 3) +
        // grandes feuilles extérieures bleu-vert en coupe
        P('M12 41 C9 26 20 17 32 18 C44 17 55 26 52 41 C49 52 41 55 32 54 C23 55 15 52 12 41Z', '#58a664', 2.1) +
        // pomme ronde centrale vert pâle
        C(32, 37, 15.5, '#8ad07e', 1.95) +
        F('M37 23 C46 27 48 41 41 49 C36 52 29 53 24 51 C35 49 41 37 37 23Z', '#5ea864', 0.42) +
        // nervures et replis de feuilles
        P('M17 37 C23 28 33 26 42 32 C34 31 25 35 21 44Z', '#bce8a8', 0) +
        L('M32 52 Q26 40 22 29 M32 52 Q38 40 42 29 M20 40 Q32 34 44 40', 1.35, '#e8f8d8'),

    watermelon: () =>
        SHADOW(32, 57, 23, 3) +
        `<g transform="translate(32 36) rotate(-8)">` +
        // croûte verte rayée + liseré blanc + triangle rouge juteux
        P('M-24 -6 L24 -6 A24 24 0 0 1 -24 -6Z', '#2f8434', 2.1) +
        P('M-20.5 -6 L20.5 -6 A20.5 20.5 0 0 1 -20.5 -6Z', '#eef6df', 0) +
        P('M-18 -6 L18 -6 A18 18 0 0 1 -18 -6Z', '#f03848', 0) +
        F('M2 -6 L18 -6 A18 18 0 0 1 2 12Z', '#c41e30', 0.35) +
        // pépins noirs brillants
        [
            [-10, -1],
            [-3, 1],
            [4, -1],
            [10, -1],
            [-6, 6],
            [1, 7],
            [7, 5],
        ]
            .map(([dx, dy]) => E(dx, dy, 1.3, 2, '#2a1c18', dx * 2, 0))
            .join('') +
        HL(-9, -3.5, 4.5, 1.4, -4, 0.45) +
        `</g>`,

    beet: () =>
        SHADOW(32, 58, 17, 2.8) +
        // bouquet de grandes feuilles nervurées collées au collet
        leaf(25, 24, 15, -132, '#3c9634', 0.48) +
        leaf(39, 24, 15, -48, '#50b044', 0.48) +
        leaf(32, 22, 16, -90, '#46a43c', 0.48) +
        // racine conique blanc-crème de betterave sucrière
        P('M21 25 C22 20 42 20 43 25 C44 37 37 47 32 57 C27 47 20 37 21 25Z', '#f2ead4', 2.1) +
        F('M34 22 C40 22 43 24 42.5 28 C42 38 36 47 32 56.5 C34 45 36 33 34 22Z', '#cbbda0', 0.55) +
        L('M24 31 L30 31 M34 37 L40 37 M27 43 L32 43', 1.15, '#b6a484') +
        HL(26, 30, 1.8, 5, -6, 0.72),

    // =============== TEXTILES, FLEURS, TROPIQUES & CONDIMENTS (16) ===============
    cotton: () =>
        SHADOW(32, 57, 20, 3) +
        L('M32 46 L32 55', 2.4, '#6c4824') +
        // bractées brunes ouvertes en coupe sous la boule de coton
        P('M15 44 L22 36 L32 46 L42 36 L49 44 L42 52 L32 47 L22 52Z', '#7c522c', 1.9) +
        // quatre flocons de coton immaculés bien gonflés
        C(22, 34, 11.5, '#fffdf8', 2) +
        C(42, 34, 11.5, '#fffdf8', 2) +
        C(32, 24, 12, '#fffdf8', 2) +
        C(32, 36, 10.5, '#fffdf8', 0) +
        FE(22, 39, 6, 4, '#dce6ee', 0.55) +
        FE(42, 39, 6, 4, '#dce6ee', 0.55) +
        FE(32, 30, 6.5, 4.5, '#eef4f8', 0.5),

    lavender: () =>
        SHADOW(32, 57, 18, 2.8) +
        // bouquet de lavande provençale lié par une ficelle dorée
        L('M27 54 L17 24 M30 54 L25 18 M32 54 L32 14 M34 54 L39 18 M37 54 L47 24', 2, '#5e8864') +
        [
            [17, 24, -24],
            [47, 24, 24],
            [25, 19, -12],
            [39, 19, 12],
            [32, 16, 0],
        ]
            .map(
                ([x, y, rot]) =>
                    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
                    E(0, 0, 3.6, 9.5, '#7a4ac6', 0, 1.7) +
                    FC(-1.2, -4, 1.6, '#b488f6') +
                    FC(1.3, -1, 1.5, '#6234a8') +
                    FC(-1.1, 3, 1.5, '#9c6ee8') +
                    `</g>`,
            )
            .join('') +
        R(24, 40, 16, 5.2, 2, '#e4ba52', 1.7) +
        L('M27 45 L24 51 M37 45 L40 51', 1.8, '#d4a234'),

    pineapple: () =>
        SHADOW(32, 57, 17, 3) +
        // couronne de feuilles pointues collées sur l'ananas
        P('M32 25 Q20 14 15 16 Q22 22 28 28Z', '#3a8c32', 1.7) +
        P('M32 25 Q44 14 49 16 Q42 22 36 28Z', '#3a8c32', 1.7) +
        P('M32 25 Q24 9 23 7 Q29 14 32 24Z', '#4aa43c', 1.7) +
        P('M32 25 Q40 9 41 7 Q35 14 32 24Z', '#4aa43c', 1.7) +
        P('M32 25 Q30 10 32 6 Q34 10 32 25Z', '#62be48', 1.7) +
        // corps doré quadrillé en losanges
        E(32, 40, 13.5, 16.5, '#f2b224', 0, 2.1) +
        F('M36 24 C45 28 47 43 40 52 C36 55 30 56 26 54 C37 51 41 37 36 24Z', '#c47c10', 0.48) +
        L('M21 31 L41 49 M25 26 L44 43 M19 38 L35 54 M43 31 L23 49 M39 26 L20 43 M45 38 L29 54', 1.25, '#a86410') +
        HL(24, 34, 2.4, 5.5, -14, 0.5),

    saffron: () =>
        SHADOW(32, 57, 19, 3) +
        // tige et fines feuilles engainantes
        L('M32 45 L32 54 M32 52 Q21 44 18 34 M32 52 Q43 44 46 34', 2, '#4a983c') +
        // fleur de crocus violet royal épanouie
        P('M32 44 C19 41 12 29 18 19 C24 23 29 33 32 44Z', '#7e46c8', 1.9) +
        P('M32 44 C45 41 52 29 46 19 C40 23 35 33 32 44Z', '#7e46c8', 1.9) +
        P('M32 44 C23 36 22 22 27 14 C31 20 32 32 32 44Z', '#9a66e2', 1.9) +
        P('M32 44 C41 36 42 22 37 14 C33 20 32 32 32 44Z', '#9a66e2', 1.9) +
        P('M32 44 C28 34 28 21 32 13 C36 21 36 34 32 44Z', '#b486f4', 1.9) +
        // 3 précieux stigmates rouge safran retombants
        L('M32 34 Q24 23 21 15 M32 34 L32 11 M32 34 Q40 23 43 15', 2.4, '#e6241c') +
        FC(21, 15, 2, '#ff4c28') +
        FC(32, 11, 2.2, '#ff4c28') +
        FC(43, 15, 2, '#ff4c28'),

    sunflower: () =>
        SHADOW(32, 57, 20, 3) +
        // fleur de tournesol rayonnante à double couronne et cœur chocolat
        `<g transform="translate(32 32)">` +
        [0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240, 264, 288, 312, 336]
            .map(
                (a, k) =>
                    `<g transform="rotate(${a})">${E(0, -17.5, 4.2, 8.8, k % 2 ? '#f4a21a' : '#ffd832', 0, 1.45)}</g>`,
            )
            .join('') +
        C(0, 0, 12.2, '#5a3216', 2) +
        C(0, 0, 9.2, '#784620', 0) +
        L('M-7 -3 L7 3 M-7 3 L7 -3 M-3 -7 L3 7 M3 -7 L-3 7', 1.1, '#3e200c') +
        FC(-3.6, -3.6, 2.2, '#c88c42', 0.6) +
        `</g>`,

    garlic: () =>
        SHADOW(32, 57, 19, 3) +
        L('M28 54 L26 58 M32 55 L32 59 M36 54 L38 58', 1.2, '#9a8c7c') +
        // tête d'ail blanc nacré à gousses bien sculptées et reflets lilas
        P('M32 10 L35 20 C46 24 52 34 49 45 C46 53 39 55 32 54 C25 55 18 53 15 45 C12 34 18 24 29 20Z', '#f6f2ea', 2.1) +
        F('M36 22 C46 27 50 37 47 46 C44 52 38 54 32 53.5 C42 49 44 35 36 22Z', '#d6c8dc', 0.5) +
        L('M32 20 Q23 33 25 53 M32 20 Q41 33 39 53 M32 20 L32 53', 1.45, '#b6a8b8') +
        HL(23, 35, 2.4, 5.8, -14, 0.8),

    zucchini: () =>
        SHADOW(32, 57, 23, 3) +
        `<g transform="translate(29 34) rotate(-32)">` +
        // courgette vert sombre luisante et pédoncule boisé
        R(-23, -7.5, 44, 15, 7.5, '#2e7e34', 2.1) +
        F('M-20 1 L18 1 C20 5 16 7.5 11 7.5 L-16 7.5 C-21 7.5 -22 4 -20 1Z', '#1b5420', 0.52) +
        L('M-16 -2 L14 -2 M-12 3 L12 3', 1.15, '#52a648') +
        HL(-8, -4, 7.5, 1.8, 0, 0.45) +
        R(19, -3.5, 7, 7, 1.8, '#5a8e34', 1.7) +
        `</g>` +
        // rondelle fraîche translucide au premier plan
        C(44, 46, 9.8, '#328638', 1.9) +
        C(44, 46, 7.6, '#eef8da', 0) +
        FC(41.5, 44.5, 1, '#b8d68c') +
        FC(46.5, 44.5, 1, '#b8d68c') +
        FC(44, 48.5, 1, '#b8d68c'),

    rice: () =>
        SHADOW(32, 57, 22, 3) +
        // épi de riz doré retombant derrière le bol
        L('M42 36 Q48 22 41 12', 1.7, '#b89438') +
        [
            [45, 24, 24],
            [46, 18, 12],
            [42, 13, -18],
            [37, 13, -36],
        ]
            .map(([x, y, rot]) => E(x, y, 2, 3.6, '#f4d672', rot, 1.2))
            .join('') +
        // monticule généreux de riz blanc nacré
        P('M15 36 C16 24 24 19 32 19 C40 19 48 24 49 36Z', '#fffef8', 2) +
        L('M23 27 L25 25 M30 24 L33 24 M37 28 L40 27 M26 32 L29 31 M34 32 L36 30', 1.3, '#d6ccb4') +
        // bol artisanal en terre cuite / bois
        P('M13 35 L51 35 C49 48 41 55 32 55 C23 55 15 48 13 35Z', '#b8763e', 2.1) +
        F('M37 36 L50 36 C48 47 41 54 32 54.5 C40 50 43 43 37 36Z', '#7c4a1e', 0.45) +
        L('M15 40 L49 40', 1.4, '#e6be82'),

    soy: () =>
        SHADOW(32, 57, 23, 3) +
        // cosse entière duveteuse derrière
        `<g transform="translate(27 29) rotate(-26)">` +
        P('M-19 0 C-15 -7 -7 -8 -3 -4 C1 -8 10 -8 14 -3 C19 -2 20 5 14 7 C9 9 2 7 -2 6 C-8 9 -17 7 -19 0Z', '#5ca638', 1.95) +
        `</g>` +
        // cosse ouverte devant montrant 3 fèves de soja luisantes
        `<g transform="translate(34 42) rotate(14)">` +
        P('M-20 0 C-12 -10 12 -10 20 0 C14 9 -14 9 -20 0Z', '#4c9430', 2) +
        [-10, 0, 10]
            .map(dx => E(dx, -1, 4.8, 4, '#b8e468', 0, 1.55) + HL(dx - 1.5, -2.2, 1.4, 0.9, -15, 0.75))
            .join('') +
        P('M-20 0 C-12 7 12 7 20 0 C12 11 -12 11 -20 0Z', '#6eb844', 1.95) +
        `</g>`,

    tea: () =>
        SHADOW(32, 57, 19, 3) +
        // tige tendre + "deux feuilles et un bourgeon" de thé vert
        L('M32 54 Q31 40 32 24', 2.3, '#468c32') +
        P('M31 44 C17 42 10 31 15 21 C23 22 30 32 31 44Z', '#348c38', 2) +
        L('M30 42 L17 24', 1.2, '#7ed062') +
        P('M33 40 C47 38 54 27 49 17 C41 18 34 28 33 40Z', '#46a444', 2) +
        L('M34 38 L47 20', 1.2, '#96e472') +
        // jeune bourgeon central vert clair et goutte de rosée
        P('M32 29 C27 21 28 12 32 8 C36 12 37 21 32 29Z', '#78cc54', 1.95) +
        FC(43, 25, 2, '#d8f6ff', 0.85),

    sugarcane: () => {
        const stalk = (x, y, rot, col) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            R(-4.2, -23, 8.4, 46, 2.2, col, 1.95) +
            F('M0.8 -22 L3.8 -22 L3.8 22 L0.8 22Z', '#4c7e26', 0.45) +
            L('M-4.2 -10 L4.2 -10 M-4.2 3 L4.2 3 M-4.2 15 L4.2 15', 1.8, '#e8e4a0') +
            HL(-2, -16, 1.1, 4, 0, 0.55) +
            `</g>`;
        return (
            SHADOW(32, 57, 21, 3) +
            leaf(22, 24, 15, -145, '#46a03a', 0.3) +
            leaf(42, 24, 15, -35, '#58b648', 0.3) +
            stalk(23, 35, -10, '#7ab442') +
            stalk(41, 35, 10, '#6ca436') +
            stalk(32, 34, 0, '#92c84e') +
            R(21, 39, 22, 4.5, 1.6, '#d8b062', 1.5)
        );
    },

    blueberry: () => {
        const berry = (x, y, r) =>
            C(x, y, r, '#3c52a4', 1.95) +
            F(`M${x + 2} ${y - r + 1} C${x + r} ${y - r * 0.4} ${x + r} ${y + r * 0.7} ${x + 1} ${y + r - 0.5} C${x + r * 0.55} ${y + r * 0.4} ${x + r * 0.55} ${y - r * 0.4} ${x + 2} ${y - r + 1}Z`, '#22306e', 0.5) +
            FE(x - r * 0.28, y - r * 0.25, r * 0.36, r * 0.4, '#9ec4ff', 0.6) +
            // petite couronne étoilée au sommet
            P(`M${x - 2.2} ${y - r + 1.8} L${x} ${y - r + 3.8} L${x + 2.2} ${y - r + 1.8} L${x} ${y - r + 0.5}Z`, '#1f2854', 0.9);
        return (
            SHADOW(32, 57, 22, 3) +
            // feuilles collées directement derrière la grappe
            leaf(23, 33, 15, -138, '#3a9036', 0.5) +
            leaf(41, 33, 15, -42, '#4ea644', 0.5) +
            berry(21, 41, 9.6) +
            berry(43, 41, 9.6) +
            berry(32, 34, 10.2) +
            berry(32, 46, 9.4)
        );
    },

    hop: () => {
        const cone = (x, y, rot, s = 1) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M0 -13 C9 -10 11 4 0 15 C-11 4 -9 -10 0 -13Z', '#88c646', 1.9) +
            L('M-7 -4 Q0 1 7 -4 M-8 2 Q0 7 8 2 M-5 8 Q0 12 5 8 M0 -12 L0 14', 1.25, '#4c8024') +
            HL(-3, -6, 1.8, 3.8, -14, 0.5) +
            `</g>`;
        return (
            SHADOW(32, 57, 22, 3) +
            leaf(24, 29, 15, -140, '#3e9436', 0.52) +
            leaf(40, 29, 15, -40, '#50a844', 0.52) +
            cone(22, 40, -18, 0.95) +
            cone(42, 40, 18, 0.95) +
            cone(32, 41, 0, 1.05)
        );
    },

    cacao: () =>
        SHADOW(32, 57, 23, 3) +
        // cabosse dorée-cuivrée côtelée
        `<g transform="translate(22 36) rotate(-14)">` +
        P('M0 -18 C10 -14 12 6 0 18 C-12 6 -10 -14 0 -18Z', '#d88228', 2.05) +
        L('M0 -17 L0 17 M-5 -13 Q-8 0 -4 14 M5 -13 Q8 0 4 14', 1.25, '#8c4814') +
        HL(-4, -5, 1.8, 5, -8, 0.5) +
        `</g>` +
        // moitié ouverte révélant les fèves chocolat dans leur pulpe crème
        `<g transform="translate(43 40) rotate(16)">` +
        P('M0 -16 C9 -12 11 5 0 16 C-11 5 -9 -12 0 -16Z', '#c87020', 2) +
        P('M0 -12 C6.5 -9 7.8 4 0 12 C-7.8 4 -6.5 -9 0 -12Z', '#f6ead0', 0) +
        [
            [-2.4, -5],
            [2.4, -4],
            [-2.6, 1],
            [2.6, 2],
            [0, 6.5],
        ]
            .map(([dx, dy]) => E(dx, dy, 2.2, 3.1, '#68361c', dx * 8, 1))
            .join('') +
        `</g>`,

    genepi: () =>
        SHADOW(32, 57, 18, 2.8) +
        // bouquet alpin d'armoise argentée et boutons d'or
        L('M28 54 L20 22 M32 54 L32 16 M36 54 L44 22', 1.9, '#6e9478') +
        leaf(24, 42, 12, -142, '#86ac8e', 0.3) +
        leaf(40, 42, 12, -38, '#96bc9e', 0.3) +
        leaf(26, 33, 11, -134, '#8eb496', 0.3) +
        leaf(38, 33, 11, -46, '#9ec4a6', 0.3) +
        [
            [20, 22],
            [23, 28],
            [32, 16],
            [32, 23],
            [44, 22],
            [41, 28],
        ]
            .map(([x, y]) => C(x, y, 3.2, '#f2c834', 1.35) + FC(x - 0.8, y - 0.8, 0.9, '#fff29c'))
            .join('') +
        R(26, 44, 12, 4.2, 1.5, '#c89248', 1.5),

    flax: () =>
        SHADOW(32, 57, 18, 2.8) +
        L('M27 54 L19 25 M31 54 L29 18 M33 54 L36 20 M37 54 L45 27', 1.9, '#5e9644') +
        leaf(25, 42, 11, -145, '#5ca242', 0.25) +
        leaf(39, 42, 11, -35, '#6cb44e', 0.25) +
        // capsules dorées de graines de lin + fleurs bleu ciel
        C(44, 28, 3.4, '#cfa046', 1.4) +
        flaxBloom(19, 24, 5) +
        flaxBloom(37, 21, 5.2) +
        flaxBloom(28, 17, 5.6) +
        R(25, 43, 14, 4.4, 1.5, '#d8b468', 1.5),

    vanilla: () =>
        SHADOW(32, 57, 23, 3) +
        // deux gousses de vanille ébène luisantes croisées
        P('M12 46 Q28 33 52 20 Q54 23 50 26 Q30 38 16 51 Q11 50 12 46Z', '#3b2016', 2) +
        L('M17 45 Q31 35 49 23', 1.1, '#7a4a36') +
        P('M16 53 Q33 41 53 31 Q55 34 51 37 Q35 46 20 56 Q15 56 16 53Z', '#2d160e', 2) +
        // fleur d'orchidée vanille crème-or posée dessus
        `<g transform="translate(27 28)">` +
        [0, 72, 144, 216, 288]
            .map(a => `<g transform="rotate(${a})">${E(0, -8.5, 4.2, 8.2, '#fff8dc', 0, 1.45)}</g>`)
            .join('') +
        C(0, 0, 4.5, '#f6d658', 1.3) +
        FC(0, 0, 2, '#e29e24') +
        `</g>`,

    passionFruit: () =>
        SHADOW(32, 57, 23, 3) +
        // fruit entier violet aubergine brillant
        C(23, 37, 14.5, '#6e286c', 2.1) +
        F('M28 24 C36 28 38 42 31 50 C25 53 18 53 15 50 C25 49 32 37 28 24Z', '#441446', 0.5) +
        HL(17, 30, 3, 4.8, -22, 0.58) +
        // moitié ouverte débordant de pulpe dorée aux pépins noirs
        C(43, 42, 13, '#722c70', 2) +
        C(43, 42, 10.6, '#f6e8d4', 0) +
        C(43, 42, 8.8, '#f8b422', 0) +
        [
            [-3.5, -2.5],
            [2, -3.5],
            [4, 0.5],
            [-2, 3.2],
            [2, 4],
            [-4, 1.5],
            [0, 0],
        ]
            .map(([dx, dy]) => E(43 + dx, 42 + dy, 1.4, 2, '#2d1c16', dx * 12, 0))
            .join(''),

    // =============== TUBERCULES, AROMATIQUES & LÉGUMES FINS (16) ===============
    sweetPotato: () =>
        SHADOW(32, 57, 23, 3) +
        `<g transform="translate(29 36) rotate(-18)">` +
        P('M-22 0 C-17 -11 10 -12 22 0 C12 12 -15 12 -22 0Z', '#c45036', 2.1) +
        F('M-14 4 C-4 10 11 9 20 1 C11 12 -12 12 -20 2Z', '#882c1c', 0.48) +
        HL(-7, -5, 6, 2, -6, 0.45) +
        `</g>` +
        // rondelle fraîche orange vif au premier plan
        E(45, 45, 8.5, 10.5, '#c45036', 18, 1.95) +
        E(45, 45, 6.4, 8.4, '#ff8e28', 18, 0) +
        HL(43, 42, 1.6, 3, 18, 0.5),

    cassava: () =>
        SHADOW(32, 57, 23, 3) +
        // deux tubercules de manioc brun écorce, dont un coupé montrant la chair blanche
        `<g transform="translate(30 30) rotate(-14)">` +
        R(-20, -6.5, 40, 13, 6, '#7a4e2c', 2) +
        L('M-13 -3 L-6 -3 M2 2 L11 2 M-8 3 L-1 3', 1.1, '#4c2c16') +
        `</g>` +
        `<g transform="translate(32 45) rotate(8)">` +
        R(-20, -6.5, 36, 13, 6, '#8a5832', 2) +
        L('M-12 -2 L-4 -2 M0 3 L8 3', 1.1, '#543218') +
        // coupe fraîche blanc neige
        E(15, 0, 4.4, 6.5, '#fffdf6', 0, 1.8) +
        L('M15 -4 L15 4', 0.8, '#dcd4c0') +
        `</g>`,

    ginger: () =>
        SHADOW(32, 57, 23, 3) +
        // rhizome noueux beige doré ramifié
        P('M12 44 C10 36 16 30 23 32 C24 22 31 18 37 22 C41 25 40 31 44 30 C51 29 55 37 51 44 C47 50 38 49 34 48 C28 53 15 52 12 44Z', '#dbb46e', 2.1) +
        F('M26 42 C34 46 45 47 51 41 C49 48 40 50 34 48 C27 52 18 52 14 48 C22 48 27 45 26 42Z', '#a88240', 0.48) +
        L('M22 33 Q24 40 21 48 M33 25 Q35 33 34 43 M42 32 Q41 39 43 45', 1.2, '#9e7838') +
        // coupe fraîche jaune citron clair
        E(49, 41, 4.5, 6.2, '#fae888', 16, 1.65),

    tiare: () =>
        SHADOW(32, 57, 22, 3) +
        // deux feuilles vernissées vert émeraude directement sous la fleur
        leaf(24, 42, 19, -150, '#2e7e34', 0.5) +
        leaf(40, 42, 19, -30, '#3c9640', 0.5) +
        // grande fleur de tiaré tahitienne à 6 pétales blanc pur
        `<g transform="translate(32 33)">` +
        [0, 60, 120, 180, 240, 300]
            .map(
                a =>
                    `<g transform="rotate(${a})">${P('M0 0 C-7.5 -4.5 -7.2 -16 0 -19 C7.2 -16 7.5 -4.5 0 0Z', '#fffef8', 1.8)}</g>`,
            )
            .join('') +
        C(0, 0, 4.2, '#f6d248', 1.2) +
        `</g>`,

    greenBean: () => {
        const pod = (x, y, rot, col) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P('M-22 1 Q0 -5 22 1 Q0 7 -22 1Z', col, 1.75) +
            `</g>`;
        return (
            SHADOW(32, 57, 23, 3) +
            pod(32, 29, -20, '#3c9432') +
            pod(32, 35, -14, '#4ea83e') +
            pod(32, 41, -18, '#62bc4c') +
            pod(32, 46, -12, '#489e38') +
            // lien en raphia naturel au centre du fagot
            `<g transform="translate(32 38) rotate(-16)">` +
            R(-3.2, -11, 6.4, 22, 1.8, '#e8ce8a', 1.65) +
            `</g>`
        );
    },

    leek: () =>
        SHADOW(32, 57, 19, 3) +
        `<g transform="translate(32 35) rotate(-38)">` +
        // éventail de feuilles vert bleuté au sommet
        P('M-4 -4 L-12 -25 L-3 -22 L0 -10Z', '#3c8e42', 1.8) +
        P('M4 -4 L12 -25 L3 -22 L0 -10Z', '#3c8e42', 1.8) +
        P('M-3 -5 L-3 -27 L3 -27 L3 -5Z', '#54aa52', 1.8) +
        // fût blanc nacré dégradant vers le vert tendre
        R(-5.5, -6, 11, 28, 3.5, '#f6f8ec', 2) +
        F('M-5 -6 L5 -6 L5 3 L-5 3Z', '#9cd474', 0.65) +
        F('M1 -5 L5 -5 L5 21 L1 21Z', '#d4dec4', 0.5) +
        L('M-3 22 L-4 27 M0 22 L0 28 M3 22 L4 27', 1.15, '#c4b898') +
        `</g>`,

    basil: () =>
        SHADOW(32, 57, 20, 3) +
        L('M32 54 L32 22', 2.4, '#3e8630') +
        // feuilles bombées vernissées de basilic génois collées sur la tige
        P('M31 44 C15 44 10 31 18 25 C25 24 31 32 31 44Z', '#349238', 1.95) +
        L('M30 42 Q22 36 18 28', 1.1, '#78cf62') +
        P('M33 44 C49 44 54 31 46 25 C39 24 33 32 33 44Z', '#3e9e40', 1.95) +
        L('M34 42 Q42 36 46 28', 1.1, '#84db6c') +
        P('M31 31 C19 29 17 17 24 14 C29 14 32 22 31 31Z', '#48ac48', 1.9) +
        P('M33 31 C45 29 47 17 40 14 C35 14 32 22 33 31Z', '#52b650', 1.9) +
        P('M32 25 C26 17 28 10 32 8 C36 10 38 17 32 25Z', '#62c45c', 1.9),

    lentil: () =>
        SHADOW(32, 57, 22, 3) +
        // petit sac en toile ouvert débordant de lentilles vertes du Puy
        P('M15 33 C14 23 22 19 32 19 C42 19 50 23 49 33Z', '#5a6e44', 2) +
        [
            [22, 27],
            [28, 24],
            [35, 24],
            [42, 27],
            [25, 31],
            [32, 29],
            [39, 31],
            [31, 34],
        ]
            .map(([x, y], k) => E(x, y, 2.8, 2, k % 2 ? '#6e8450' : '#4a5c38', 0, 1))
            .join('') +
        P('M14 33 L50 33 L47 52 Q32 56 17 52Z', '#d6b482', 2.1) +
        F('M36 34 L49 34 L46.5 51.5 Q40 54 33 54Z', '#aa8452', 0.45) +
        R(13, 30, 38, 5, 2.2, '#c29a64', 1.8),

    mustard: () =>
        SHADOW(32, 57, 22, 3) +
        // rameau fleuri jaune vif sortant du bol de graines de moutarde
        L('M40 32 Q44 21 42 14', 1.9, '#4c9436') +
        C(39, 14, 2.8, '#fae034', 1.1) +
        C(45, 14, 2.8, '#fae034', 1.1) +
        C(42, 11, 2.8, '#fae034', 1.1) +
        C(42, 17, 2.8, '#fae034', 1.1) +
        FC(42, 14, 1.5, '#d49414') +
        // dôme de graines de moutarde dorées
        P('M16 36 C17 25 24 22 32 22 C40 22 47 25 48 36Z', '#e2b234', 1.95) +
        [
            [23, 30],
            [29, 27],
            [35, 28],
            [41, 31],
            [27, 33],
            [34, 33],
        ]
            .map(([x, y]) => C(x, y, 2, '#b67e1c', 0.9))
            .join('') +
        // bol en bois rustique
        P('M14 35 L50 35 C48 48 41 55 32 55 C23 55 16 48 14 35Z', '#9e6638', 2.1) +
        F('M37 36 L49 36 C47 47 40 54 32 54.5 C39 50 42 43 37 36Z', '#6e421e', 0.45),

    melon: () =>
        SHADOW(32, 57, 23, 3) +
        // melon charentais brodé à côtes vertes
        L('M24 20 Q25 14 29 13', 2.2, '#5a8e34') +
        C(25, 35, 15.5, '#d6cf90', 2.1) +
        F('M31 21 C40 25 42 40 35 48 C29 51 22 51 18 49 C29 48 36 36 31 21Z', '#a8a262', 0.42) +
        L('M25 19.5 L25 50.5 M25 19.5 Q15 35 25 50.5 M25 19.5 Q35 35 25 50.5', 1.5, '#588642') +
        HL(18, 28, 3, 4.6, -22, 0.52) +
        // tranche souriante de melon orange juteux au premier plan
        `<g transform="translate(42 45) rotate(-14)">` +
        P('M-15 -3 L15 -3 A15 15 0 0 1 -15 -3Z', '#6c9c48', 1.95) +
        P('M-12.4 -3 L12.4 -3 A12.4 12.4 0 0 1 -12.4 -3Z', '#ff8c24', 0) +
        HL(-5.5, -0.5, 3.6, 1.2, 0, 0.55) +
        `</g>`,

    asparagus: () => {
        const spear = (x, y, h, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P(`M-3.4 20 L-2.8 ${-h} Q0 ${-h - 7} 2.8 ${-h} L3.4 20Z`, '#58ac3e', 1.85) +
            F(`M-2.6 ${-h + 2} Q0 ${-h - 6} 2.6 ${-h + 2} Q0 ${-h + 5} -2.6 ${-h + 2}Z`, '#784674', 0.85) +
            L(`M-2.6 ${-h + 8} L0 ${-h + 5} L2.6 ${-h + 8} M-2.8 ${-h + 15} L0 ${-h + 12} L2.8 ${-h + 15}`, 1.1, '#367426') +
            `</g>`;
        return (
            SHADOW(32, 57, 19, 3) +
            spear(22, 34, 17, -7) +
            spear(42, 34, 17, 7) +
            spear(28, 34, 20, -2) +
            spear(36, 34, 20, 2) +
            spear(32, 34, 22, 0) +
            // lien rouge fermier autour de la botte
            R(18, 39, 28, 5, 1.8, '#d8322c', 1.7)
        );
    },

    artichoke: () =>
        SHADOW(32, 57, 18, 3) +
        // queue coupée robuste
        R(28.5, 44, 7, 11, 2, '#5a9444', 1.9) +
        // cœur d'artichaut globuleux aux bractées superposées
        P('M32 13 C45 15 51 28 47 41 C43 49 38 51 32 51 C26 51 21 49 17 41 C13 28 19 15 32 13Z', '#4c8c42', 2.1) +
        P('M17 34 Q24 23 32 33 Q40 23 47 34 Q40 46 32 43 Q24 46 17 34Z', '#64a652', 1.7) +
        P('M21 25 Q27 16 32 24 Q37 16 43 25 Q37 35 32 32 Q27 35 21 25Z', '#78bc62', 1.6) +
        // pointes violacées caractéristiques
        FC(32, 15.5, 2.2, '#78467a', 0.85) +
        FC(24, 21, 1.8, '#78467a', 0.8) +
        FC(40, 21, 1.8, '#78467a', 0.8),

    spinach: () => {
        const spLeaf = (x, y, rx, ry, rot, col) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            L(`M0 ${ry} L0 ${ry + 7}`, 2.1, '#78be52') +
            P(`M0 ${ry} C${-rx * 1.15} ${ry * 0.5} ${-rx * 1.1} ${-ry * 0.8} 0 ${-ry} C${rx * 1.1} ${-ry * 0.8} ${rx * 1.15} ${ry * 0.5} 0 ${ry}Z`, col, 1.95) +
            L(`M0 ${ry * 0.85} L0 ${-ry * 0.72} M0 ${ry * 0.2} L${-rx * 0.55} ${-ry * 0.15} M0 ${ry * 0.2} L${rx * 0.55} ${-ry * 0.15}`, 1.1, '#7ad062') +
            `</g>`;
        return (
            SHADOW(32, 57, 23, 3) +
            spLeaf(20, 38, 9.5, 13.5, -42, '#287a32') +
            spLeaf(44, 38, 9.5, 13.5, 42, '#2f8638') +
            spLeaf(28, 31, 9.8, 14, -18, '#389640') +
            spLeaf(39, 34, 9.6, 13.8, 22, '#44a64a')
        );
    },

    cucumber: () =>
        SHADOW(32, 57, 23, 3) +
        `<g transform="translate(28 34) rotate(-26)">` +
        R(-22, -7.5, 44, 15, 7.5, '#328c38', 2.1) +
        F('M-19 1.5 L19 1.5 C20 5 16 7.5 11 7.5 L-15 7.5 C-20 7.5 -21 4.5 -19 1.5Z', '#1f6024', 0.5) +
        // petits picots et reflets
        FC(-12, -3, 1.1, '#1d5422') +
        FC(-2, 2, 1.1, '#1d5422') +
        FC(9, -3, 1.1, '#1d5422') +
        FC(14, 2, 1.1, '#1d5422') +
        HL(-7, -4.2, 7.5, 1.6, 0, 0.48) +
        `</g>` +
        // deux rondelles croquantes vert pâle au premier plan
        C(39, 47, 8.8, '#328c38', 1.85) +
        C(39, 47, 6.8, '#e8f6d2', 0) +
        C(48, 44, 8.8, '#328c38', 1.85) +
        C(48, 44, 6.8, '#effae0', 0) +
        FC(46, 42.8, 0.95, '#b0d484') +
        FC(50, 42.8, 0.95, '#b0d484') +
        FC(48, 46.2, 0.95, '#b0d484'),
});
