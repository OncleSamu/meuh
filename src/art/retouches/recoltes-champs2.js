// Lot 2 final (48 icônes) : refonte des 48 dernières icônes de récoltes au champ (94/96 refondues, blé et houblon conservés d'origine).
import { C, E, F, FC, HL, L, P, R, SHADOW, items, leaf } from '../kit.js';

// Baie composée en drupes (framboise, mûre, chicoutai)
const drupeBerry = (x, y, col, hi, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    [
        [-4.2, -3.5],
        [4.2, -3.5],
        [0, -5.2],
        [-4.8, 1],
        [4.8, 1],
        [0, -0.4],
        [-3.2, 5.2],
        [3.2, 5.2],
        [0, 6.8],
    ]
        .map(([dx, dy]) => C(dx, dy, 3.2, col, 1.3) + FC(dx - 0.9, dy - 0.9, 0.9, hi, 0.78))
        .join('') +
    `</g>`;

// Épi de céréale élancé pour gerbe (orge, seigle)
const grainEar = (x, y, rot, col, dark, awnCol, awns = 12) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    L(`M0 10 L0 -15 M-2 -11 L-4 ${-11 - awns} M2 -11 L4 ${-11 - awns} M0 -15 L0 ${-15 - awns}`, 1.1, awnCol) +
    [-2, -6.5, -11]
        .map(dy => E(-2, dy, 1.85, 3, col, -20, 1.15) + E(2, dy - 1.2, 1.85, 3, dark, 20, 1.15))
        .join('') +
    E(0, -14.5, 1.8, 2.8, col, 0, 1.15) +
    `</g>`;

// Fleur de camomille (pétales blancs + cœur d'or bombé)
const chamoDaisy = (x, y, r = 5.4) =>
    `<g transform="translate(${x} ${y})">` +
    [0, 45, 90, 135, 180, 225, 270, 315]
        .map(a => `<g transform="rotate(${a})">${E(0, -r * 0.94, r * 0.36, r * 0.7, '#fffdf6', 0, 1.05)}</g>`)
        .join('') +
    C(0, 0, r * 0.56, '#f6c224', 1.25) +
    FC(-r * 0.16, -r * 0.18, r * 0.2, '#fff09c', 0.85) +
    `</g>`;

Object.assign(items, {
    // =============== POTAGER FIN, BAIES & CÉRÉALES (16) ===============
    rhubarb: () =>
        SHADOW(32, 57, 21, 3) +
        // feuilles vertes pliées collées au sommet des tiges
        P('M16 20 Q23 11 32 16 Q41 11 48 20 Q42 29 32 25 Q22 29 16 20Z', '#429a3a', 1.9) +
        // 3 tiges de rhubarbe rouge carmin dégradant vers le vert tendre
        `<g transform="translate(23 37) rotate(-8)">` +
        R(-3.6, -16, 7.2, 34, 2.2, '#d8364a', 1.85) +
        F('M-3.2 8 L3.2 8 L3.2 17 L-3.2 17Z', '#88c454', 0.8) +
        HL(-1.2, -6, 1, 8, 0, 0.5) +
        `</g>` +
        `<g transform="translate(41 37) rotate(8)">` +
        R(-3.6, -16, 7.2, 34, 2.2, '#c82c42', 1.85) +
        F('M-3.2 8 L3.2 8 L3.2 17 L-3.2 17Z', '#7cb84c', 0.8) +
        `</g>` +
        `<g transform="translate(32 37)">` +
        R(-3.8, -17, 7.6, 36, 2.2, '#e64256', 1.9) +
        F('M-3.4 9 L3.4 9 L3.4 18 L-3.4 18Z', '#92ce5c', 0.8) +
        HL(-1.2, -5, 1.1, 8.5, 0, 0.52) +
        `</g>` +
        R(19, 39, 26, 4.8, 1.6, '#e2c482', 1.55),

    raspberry: () =>
        SHADOW(32, 57, 22, 3) +
        // feuilles collées directement derrière les framboises
        leaf(25, 37, 16, -138, '#3e9638', 0.54) +
        leaf(39, 37, 16, -42, '#52ac46', 0.54) +
        drupeBerry(21, 41, '#e22652', '#ff9ab4', 1.1, -16) +
        drupeBerry(43, 41, '#d41e48', '#ff9ab4', 1.1, 16) +
        drupeBerry(32, 44, '#ec325e', '#ffacc2', 1.16, 0),

    buckwheat: () =>
        SHADOW(32, 57, 22, 3) +
        // tige cramoisie à fleurs blanches-rosées sortant du tas de graines
        L('M38 38 Q42 25 40 16 M40 28 L47 21', 2, '#a83c38') +
        C(37, 16, 2.8, '#fff6f8', 1.1) +
        C(43, 16, 2.8, '#ffe6ee', 1.1) +
        C(40, 13, 2.8, '#fffdf8', 1.1) +
        C(47, 20, 2.5, '#ffe6ee', 1.05) +
        // tas de graines triangulaires de sarrasin bronze
        P('M12 52 C14 38 23 32 32 32 C41 32 50 38 52 52Z', '#7a5230', 2) +
        [
            [21, 46],
            [29, 41],
            [37, 42],
            [44, 46],
            [26, 49],
            [35, 49],
        ]
            .map(([x, y]) => P(`M${x - 3.5} ${y + 2} L${x} ${y - 3.5} L${x + 3.5} ${y + 2}Z`, '#9c6c42', 1.1))
            .join(''),

    espelette: () => {
        const chili = (x, y, rot, col) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            L('M0 -11 L0 -15', 2, '#468c32') +
            P('M-4.6 -10 C-7 1 -4 11 2 16 C6 10 8 -1 4.6 -10 Q0 -12.5 -4.6 -10Z', col, 1.9) +
            F('M1 -10 C5.5 -6 7 4 2.5 14 C1 15 0 15 -0.5 14 C3.5 7 4 -3 1 -10Z', '#961218', 0.45) +
            HL(-2, -3, 1.4, 5.2, 8, 0.58) +
            `</g>`;
        return (
            SHADOW(32, 58, 21, 3) +
            // corde basque reliant les trois piments d'Espelette
            L('M24 22 Q32 10 40 22 M32 14 L32 23', 2, '#d6b478') +
            chili(20, 38, 22, '#df2224') +
            chili(44, 38, -22, '#d21c1e') +
            chili(32, 41, 0, '#ef322c')
        );
    },

    barley: () =>
        SHADOW(32, 57, 19, 3) +
        L('M27 53 L19 28 M30 53 L26 22 M32 53 L32 19 M34 53 L38 22 M37 53 L45 28', 2.1, '#c4a64c') +
        grainEar(19, 30, -24, '#f2dc84', '#d0ae4c', '#b49438', 12) +
        grainEar(45, 30, 24, '#f2dc84', '#d0ae4c', '#b49438', 12) +
        grainEar(26, 25, -11, '#fae898', '#dab856', '#b49438', 14) +
        grainEar(38, 25, 11, '#fae898', '#dab856', '#b49438', 14) +
        grainEar(32, 23, 0, '#fff2ac', '#e2c260', '#b49438', 15) +
        R(23, 39, 18, 5, 1.8, '#c89248', 1.65),

    mint: () => {
        const mLeaf = (x, y, rx, ry, rot, col) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            E(0, 0, rx, ry, col, 0, 1.85) +
            L(`M0 ${ry * 0.78} L0 ${-ry * 0.72} M0 ${ry * 0.2} L${-rx * 0.56} ${-ry * 0.16} M0 ${ry * 0.2} L${rx * 0.56} ${-ry * 0.16}`, 1.05, '#246c36') +
            `</g>`;
        return (
            SHADOW(32, 57, 20, 3) +
            L('M32 54 L32 20', 2.4, '#4e4254') +
            mLeaf(20, 41, 7.6, 10.2, -48, '#329648') +
            mLeaf(44, 41, 7.6, 10.2, 48, '#3aa050') +
            mLeaf(23, 29, 7.2, 9.8, -32, '#4cb65e') +
            mLeaf(41, 29, 7.2, 9.8, 32, '#56c066') +
            mLeaf(32, 21, 7, 9.5, 0, '#6ad276')
        );
    },

    peppercorn: () =>
        SHADOW(32, 57, 21, 3) +
        // rameau de poivrier et grappes pendantes multicolores + grains au sol
        L('M15 20 Q32 16 49 20 M24 19 L24 38 M32 18 L32 42 M40 19 L40 38', 1.8, '#4c8434') +
        leaf(21, 20, 13, -148, '#2c7a34', 0.48) +
        leaf(43, 20, 13, -32, '#3c9442', 0.48) +
        [
            [22, 26, '#4ca646'],
            [26, 31, '#d83834'],
            [23, 36, '#2d2826'],
            [30, 25, '#d83834'],
            [34, 30, '#2d2826'],
            [30, 35, '#2d2826'],
            [34, 40, '#4ca646'],
            [38, 26, '#2d2826'],
            [42, 31, '#d83834'],
            [39, 36, '#2d2826'],
        ]
            .map(([x, y, c]) => C(x, y, 3, c, 1.3) + FC(x - 0.9, y - 0.9, 0.8, '#fff', 0.65))
            .join('') +
        // grains de poivre noir brillants tombés au pied
        [
            [22, 51],
            [29, 52],
            [36, 51],
            [43, 52],
            [32, 48],
        ]
            .map(([x, y]) => C(x, y, 2.7, '#2d2826', 1.2) + FC(x - 0.8, y - 0.8, 0.75, '#aaa'))
            .join(''),

    orchid: () => {
        const bloom = (x, y, s, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            E(0, -6.2, 5, 5.8, '#fff4f8', 0, 1.45) +
            E(-6.6, 0.6, 6.2, 5, '#ffe4ef', -14, 1.45) +
            E(6.6, 0.6, 6.2, 5, '#ffe4ef', 14, 1.45) +
            E(-3.8, 5.8, 4.2, 4.8, '#ffd2e4', 18, 1.35) +
            E(3.8, 5.8, 4.2, 4.8, '#ffd2e4', -18, 1.35) +
            P('M0 -1 C3.8 0 4.2 4.8 0 7.4 C-4.2 4.8 -3.8 0 0 -1Z', '#d62872', 1.35) +
            FC(0, 0.8, 2, '#ffd84c') +
            `</g>`;
        return (
            SHADOW(32, 57, 21, 3) +
            // feuilles vernissées directement sous la hampe
            leaf(25, 48, 16, -150, '#2e7e38', 0.44) +
            leaf(39, 48, 16, -30, '#3e9644', 0.44) +
            L('M32 50 Q28 34 22 22 M32 50 Q38 34 45 20', 2.2, '#3a8438') +
            C(46, 19, 3.2, '#f6a8c6', 1.3) +
            bloom(23, 24, 0.92, -14) +
            bloom(38, 33, 0.96, 12)
        );
    },

    turnip: () =>
        SHADOW(32, 58, 17, 2.8) +
        // fanes vertes collées directement sur le collet violet
        leaf(26, 23, 14, -132, '#3e9634', 0.46) +
        leaf(38, 23, 14, -48, '#52b044', 0.46) +
        leaf(32, 21, 15, -90, '#46a43c', 0.46) +
        // racine globuleuse bicolore (épaule violette, bas blanc-ivoire)
        P('M32 22 C20 22 15 30 17 40 C19 48 28 51 32 57 C36 51 45 48 47 40 C49 30 44 22 32 22Z', '#f6f2e8', 2.1) +
        F('M17 34 C16 26 22 22 32 22 C42 22 48 26 47 34 Q32 39 17 34Z', '#943c9c', 0.95) +
        F('M36 23 C45 26 48 36 44 45 C40 49 36 51 32 52 C40 46 42 33 36 23Z', '#74287c', 0.35) +
        HL(24, 30, 2.8, 4.4, -22, 0.6),

    favaBean: () =>
        SHADOW(32, 57, 23, 3) +
        `<g transform="translate(32 37) rotate(-18)">` +
        // grosse cosse bombée ouverte montrant 4 larges fèves vert jade
        P('M-24 -2 C-16 -15 16 -15 24 -2 C18 9 -18 9 -24 -2Z', '#428e34', 2) +
        [-13, -4.4, 4.4, 13]
            .map(dx => E(dx, -2.5, 4.8, 5.8, '#a4d862', -10, 1.6) + HL(dx - 1.5, -4.5, 1.3, 2, -10, 0.72))
            .join('') +
        P('M-24 -2 C-15 8 15 8 24 -2 C16 13 -16 13 -24 -2Z', '#5cb446', 2) +
        `</g>`,

    parsnip: () => {
        const root = (x, y, rot, s = 1) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            leaf(-3, -18, 12, -124, '#449e38', 0.36) +
            leaf(3, -18, 12, -56, '#56b446', 0.36) +
            P('M-9 -14 C-10 -20 10 -20 9 -14 L2.2 21 C1.2 24 -1.2 24 -2.2 21Z', '#f4ebd0', 2) +
            F('M1.5 -18 C6.5 -18 9 -16 8.5 -13 L2 20.5 C1 23 0 23 -0.5 22.5 L2 -13Z', '#d0c098', 0.5) +
            L('M-6 -8 L0 -8 M1 -1 L6 -1 M-4 6 L1 6', 1.1, '#bda87c') +
            HL(-3.8, -6, 1.6, 6.2, 6, 0.65) +
            `</g>`;
        return SHADOW(32, 57, 21, 3) + root(23, 36, -20, 0.92) + root(40, 37, 16, 0.98);
    },

    shallot: () => {
        const one = (x, y, rot, s = 1) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            L('M-2 15 L-3 19 M0 16 L0 20 M2 15 L3 19', 1.1, '#8c6444') +
            P('M0 -21 L2.6 -11 C10 -6 12 4 9 12 C6 17 -6 17 -9 12 C-12 4 -10 -6 -2.6 -11Z', '#c8724c', 2) +
            F('M2 -10 C9 -5 11 4 8.5 12 C6 16 2 17 -1 16.5 C6 12 7 0 2 -10Z', '#8e4028', 0.5) +
            L('M0 -11 Q-6 2 -3 15 M0 -11 Q6 2 3 15', 1.1, '#8a4228') +
            HL(-4, 1, 1.8, 5, -14, 0.55) +
            `</g>`;
        return SHADOW(32, 57, 21, 3) + one(23, 37, -14, 0.96) + one(40, 38, 12, 1.02);
    },

    broccoli: () =>
        SHADOW(32, 57, 19, 3) +
        // pied épais vert tendre bien ancré dans le bouquet
        P('M25 36 L39 36 L37 54 Q32 56 27 54Z', '#78ba52', 2.05) +
        F('M33 36 L38.5 36 L36.8 53.5 Q34 55 32 55Z', '#549238', 0.45) +
        // couronne généreuse de fleurettes vert émeraude profond
        C(19, 31, 10, '#2a7a34', 1.95) +
        C(45, 31, 10, '#2a7a34', 1.95) +
        C(26, 22, 10.5, '#348c3c', 1.95) +
        C(38, 22, 10.5, '#348c3c', 1.95) +
        C(32, 28, 11.5, '#42a046', 1.95) +
        C(32, 19, 9.5, '#4eae4e', 1.85) +
        FC(26, 20, 2.2, '#7ed66c', 0.7) +
        FC(36, 19, 2, '#7ed66c', 0.7) +
        FC(20, 29, 2, '#7ed66c', 0.65) +
        FC(33, 27, 2.2, '#7ed66c', 0.65),

    cauliflower: () =>
        SHADOW(32, 57, 22, 3) +
        // couronne de feuilles vertes enveloppant la base du chou-fleur
        P('M11 42 C10 29 20 26 32 28 C44 26 54 29 53 42 C50 53 41 56 32 54 C23 56 14 53 11 42Z', '#4aa23e', 2.05) +
        // fleurettes blanc-ivoire bombées et moelleuses
        C(21, 35, 9.2, '#f6f0de', 1.85) +
        C(43, 35, 9.2, '#f6f0de', 1.85) +
        C(26, 25, 9.6, '#fffdf4', 1.85) +
        C(38, 25, 9.6, '#fffdf4', 1.85) +
        C(32, 33, 10.5, '#fffdf6', 1.85) +
        C(32, 22, 9, '#fffef8', 1.8) +
        L('M15 44 Q24 49 32 45 Q40 49 49 44', 1.7, '#347a2c'),

    oat: () => {
        const bell = (x, y, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P('M0 0 C-2.6 2 -2.8 6 0 8 C2.8 6 2.6 2 0 0Z', '#f4dc84', 1.3) +
            L('M0 1.4 L0 6.8', 0.75, '#b8943a') +
            `</g>`;
        return (
            SHADOW(32, 57, 19, 3) +
            L('M28 54 L21 18 M32 54 L32 13 M36 54 L43 18', 2, '#92a652') +
            L('M23 28 Q16 25 14 31 M25 22 Q18 19 17 24 M32 23 Q25 20 24 26 M32 23 Q39 20 40 26 M41 28 Q48 25 50 31 M39 22 Q46 19 47 24', 1.2, '#b69c48') +
            bell(14, 30, 14) +
            bell(17, 23, 10) +
            bell(21, 17, 6) +
            bell(24, 25, 10) +
            bell(40, 25, -10) +
            bell(32, 12, 0) +
            bell(43, 17, -6) +
            bell(47, 23, -10) +
            bell(50, 30, -14) +
            R(25, 41, 14, 4.6, 1.5, '#c89a4e', 1.55)
        );
    },

    hemp: () =>
        SHADOW(32, 57, 21, 3) +
        L('M32 42 L32 55', 2.4, '#3a8430') +
        // feuille palmée emblématique à 5 folioles dentelées
        `<g transform="translate(32 43)">` +
        [
            [-68, 20, '#3a8c34'],
            [-34, 29, '#48a23e'],
            [0, 34, '#56b648'],
            [34, 29, '#48a23e'],
            [68, 20, '#3a8c34'],
        ]
            .map(
                ([a, len, col]) =>
                    `<g transform="rotate(${a})">` +
                    P(`M0 0 Q-4.6 ${-len * 0.48} 0 ${-len} Q4.6 ${-len * 0.48} 0 0Z`, col, 1.8) +
                    L(`M0 -2 L0 ${-len * 0.78}`, 1, '#92e272') +
                    `</g>`,
            )
            .join('') +
        `</g>`,

    // =============== BAIES, COURGES & ÉPICES DU MONDE (16) ===============
    chicory: () =>
        SHADOW(32, 57, 22, 3) +
        // rosette dentelée vert vif + petite fleur bleu chicorée
        P('M32 50 C16 49 10 38 14 29 L20 32 L18 22 L27 28 L32 16 L37 28 L46 22 L44 32 L50 29 C54 38 48 49 32 50Z', '#4ca63c', 2) +
        P('M32 50 C21 48 18 39 22 31 L27 34 L32 24 L37 34 L42 31 C46 39 43 48 32 50Z', '#78cc50', 1.6) +
        L('M32 50 L32 28 M32 48 L21 35 M32 48 L43 35', 1.4, '#e6f6c8') +
        `<g transform="translate(45 21)">` +
        [0, 60, 120, 180, 240, 300]
            .map(a => `<g transform="rotate(${a})">${E(0, -4.6, 2, 4.2, '#62b2f8', 0, 1)}</g>`)
            .join('') +
        FC(0, 0, 2, '#eef8ff') +
        `</g>`,

    chickpea: () =>
        SHADOW(32, 57, 22, 3) +
        // pyramide chaleureuse de pois chiches dorés à petit bec
        [
            [18, 47],
            [27, 48],
            [37, 48],
            [46, 47],
            [22, 39],
            [32, 40],
            [42, 39],
            [27, 31],
            [37, 31],
            [32, 23],
        ]
            .map(
                ([x, y], k) =>
                    C(x, y, 6.2, k % 2 ? '#e8c474' : '#f2d488', 1.75) +
                    P(`M${x + 3} ${y - 4} Q${x + 7} ${y - 3} ${x + 5.5} ${y + 1}`, 'none', 1.1) +
                    HL(x - 2, y - 2, 1.8, 2.2, -20, 0.6),
            )
            .join(''),

    butternut: () =>
        SHADOW(32, 57, 22, 3) +
        // courge butternut beige velouté + rondelle orange lumineuse
        P('M24 14 Q25 9 28 9 L29 14Z', '#7a6838', 1.7) +
        P('M25 14 C32 14 34 22 34 30 C39 36 40 50 28 53 C25 54 22 54 19 53 C10 50 11 36 16 30 C16 22 18 14 25 14Z', '#e4b878', 2.1) +
        F('M28 15 C33 19 34 28 36 35 C39 44 35 52 26 53.5 C33 49 33 34 28 15Z', '#bc8a4c', 0.45) +
        HL(19, 36, 2.4, 5.8, 10, 0.58) +
        // rondelle fraîche orange éclatant
        C(44, 44, 11.2, '#e2b270', 2) +
        C(44, 44, 9.2, '#ff8e24', 0) +
        C(44, 44, 4.4, '#ffd478', 0) +
        FC(42.5, 43, 1.1, '#fff6dc') +
        FC(45.5, 44.5, 1.1, '#fff6dc') +
        FC(44, 46, 1.1, '#fff6dc'),

    blackberry: () =>
        SHADOW(32, 57, 22, 3) +
        leaf(25, 38, 16, -138, '#348836', 0.54) +
        leaf(39, 38, 16, -42, '#48a044', 0.54) +
        drupeBerry(22, 42, '#2c1c3e', '#9e82d8', 1.12, -14) +
        drupeBerry(41, 42, '#36224a', '#b096ea', 1.18, 14),

    blackcurrant: () =>
        SHADOW(32, 57, 20, 3) +
        // feuilles de cassis collées directement sur le haut de la grappe
        leaf(27, 30, 15, -142, '#388e36', 0.54) +
        leaf(37, 30, 15, -38, '#4ca444', 0.54) +
        L('M32 25 L32 49 M32 29 L22 34 M32 29 L42 34 M32 36 L24 42 M32 36 L40 42', 1.7, '#4c8434') +
        [
            [22, 34],
            [32, 31],
            [42, 34],
            [24, 42],
            [32, 40],
            [40, 42],
            [28, 49],
            [36, 49],
            [32, 52],
        ]
            .map(([x, y]) => C(x, y, 4.8, '#261838', 1.55) + FC(x - 1.5, y - 1.5, 1.3, '#a48ae0', 0.78))
            .join(''),

    endive: () => {
        const chicon = (x, y, rot, s = 1) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M0 -21 C9 -12 11 8 6 19 C3 21 -3 21 -6 19 C-11 8 -9 -12 0 -21Z', '#faf6e2', 2) +
            F('M0 -20.5 C6 -14 8 -6 7 -1 Q0 3 -7 -1 C-8 -6 -6 -14 0 -20.5Z', '#f0dc58', 0.88) +
            L('M0 -18 L0 18 M-5 -6 Q-6 7 -3 18 M5 -6 Q6 7 3 18', 1.15, '#c6be88') +
            HL(-3.2, 3, 1.5, 5.5, -6, 0.7) +
            `</g>`;
        return SHADOW(32, 57, 20, 3) + chicon(24, 36, -16, 0.92) + chicon(39, 36, 14, 0.98);
    },

    taro: () =>
        SHADOW(32, 57, 23, 3) +
        // tubercule de taro brun annelé + coupe blanc-lilas caractéristique
        E(23, 38, 13.5, 16, '#7a5436', -14, 2.1) +
        L('M12 31 Q23 35 34 29 M11 39 Q23 43 35 37 M14 47 Q23 50 32 45', 1.35, '#4e321e') +
        `<g transform="translate(44 43) rotate(14)">` +
        E(0, 0, 11, 13, '#7a5436', 0, 2) +
        E(0, 0, 8.8, 10.6, '#f2e8f6', 0, 0) +
        [
            [-3, -4],
            [2, -3],
            [-4, 1],
            [1, 0],
            [4, 2],
            [-2, 5],
            [2, 6],
        ]
            .map(([dx, dy]) => FC(dx, dy, 1, '#9866b4', 0.75))
            .join('') +
        `</g>`,

    turmeric: () =>
        SHADOW(32, 57, 23, 3) +
        // rhizomes de curcuma ocre doré + coupe safran vif
        `<g transform="translate(27 33) rotate(-22)">` +
        R(-18, -6.5, 36, 13, 6.2, '#d88c24', 2) +
        L('M-9 -6 L-9 6 M0 -6 L0 6 M9 -6 L9 6', 1.15, '#a25e12') +
        `</g>` +
        `<g transform="translate(33 44) rotate(10)">` +
        R(-18, -6.5, 32, 13, 6.2, '#e49828', 2) +
        L('M-8 -6 L-8 6 M2 -6 L2 6', 1.15, '#a86414') +
        E(13, 0, 4.6, 6.4, '#ff7414', 0, 1.7) +
        FC(13, 0, 2.2, '#ffb632') +
        `</g>`,

    peanut: () => {
        const pod = (x, y, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P('M-16 0 C-16 -8 -7 -9 -2 -4 C3 -9 16 -8 16 0 C16 8 3 9 -2 4 C-7 9 -16 8 -16 0Z', '#dfc084', 1.95) +
            L('M-11 -4 L-6 4 M-3 -2 L2 3 M6 -4 L11 4 M-12 2 L-6 -4 M5 4 L11 -3', 1, '#b48e50') +
            `</g>`;
        return (
            SHADOW(32, 57, 23, 3) +
            pod(27, 32, -24) +
            pod(35, 45, 16) +
            // deux cacahuètes décortiquées rosées au premier plan
            E(48, 36, 5.2, 3.8, '#c67242', -20, 1.6) +
            E(49, 43, 5.2, 3.8, '#d48250', 22, 1.6)
        );
    },

    redBean: () => {
        const bean = (x, y, rot, col = '#a42228') =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P('M-7 0 C-7 -5 7 -5 7 0 C7 5 2 5 0 2.8 C-2 5 -7 5 -7 0Z', col, 1.6) +
            HL(-2.2, -1.6, 2.4, 0.9, -10, 0.55) +
            `</g>`;
        return (
            SHADOW(32, 57, 23, 3) +
            // cosse rouge-pourpre ouverte derrière
            `<g transform="translate(29 29) rotate(-20)">` +
            P('M-20 0 C-12 -10 12 -10 20 0 C12 10 -12 10 -20 0Z', '#8a3438', 1.95) +
            `</g>` +
            bean(20, 42, -18, '#9e1c24') +
            bean(32, 39, 12, '#b8262e') +
            bean(44, 42, 24, '#8e1820') +
            bean(27, 49, 8, '#b0242c') +
            bean(39, 49, -14, '#9a1c24')
        );
    },

    islandChili: () => {
        const one = (x, y, rot, col, dark) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            L('M0 -12 L0 -16', 2, '#468c32') +
            P('M-4 -11 C-6.5 1 -3.5 12 2.5 17 C6 11 7.5 -1 4 -11 Q0 -13 -4 -11Z', col, 1.85) +
            F('M1 -11 C5 -7 6.5 4 2.5 15 C1 16 0 16 -0.5 15 C3.5 7 3.5 -3 1 -11Z', dark, 0.45) +
            HL(-1.6, -3, 1.2, 5.2, 8, 0.6) +
            `</g>`;
        return (
            SHADOW(32, 58, 21, 3) +
            one(21, 37, 26, '#f6d224', '#c89a0c') +
            one(43, 37, -26, '#e62624', '#9e1214') +
            one(32, 39, 0, '#f8781c', '#c2460a')
        );
    },

    aloe: () =>
        SHADOW(32, 57, 23, 3) +
        // feuilles charnues vert-bleuté + coupe montrant le gel translucide
        P('M12 46 Q20 26 24 14 Q30 28 28 48Z', '#3c8e64', 1.95) +
        P('M28 48 Q38 28 52 18 Q48 36 36 50Z', '#52ae7c', 1.95) +
        L('M22 24 L19 23 M20 33 L16 32 M44 26 L48 25 M41 35 L45 35', 1.5, '#d8f4e2') +
        // tronçon tranché révélant le gel cristallin au premier plan
        `<g transform="translate(34 45) rotate(-14)">` +
        R(-14, -6, 28, 12, 5, '#46a070', 1.95) +
        E(12, 0, 4.6, 6, '#c6f4dc', 0, 1.7) +
        E(12, 0, 2.8, 3.8, '#ebfff4', 0, 0) +
        `</g>`,

    hibiscus: () =>
        SHADOW(32, 57, 22, 3) +
        // deux feuilles vert émeraude collées directement derrière la fleur
        leaf(22, 42, 18, -148, '#2c7e34', 0.48) +
        leaf(42, 42, 18, -32, '#3c9640', 0.48) +
        // grande fleur d'hibiscus carmin froissée à colonne d'or
        `<g transform="translate(32 33)">` +
        [0, 72, 144, 216, 288]
            .map(
                a =>
                    `<g transform="rotate(${a})">` +
                    P('M0 0 C-8.5 -5 -11 -16.5 0 -19 C11 -16.5 8.5 -5 0 0Z', '#e62e4c', 1.75) +
                    F('M0 -2 C-4 -6 -4.5 -12.5 0 -14 C4.5 -12.5 4 -6 0 -2Z', '#ff7088', 0.45) +
                    `</g>`,
            )
            .join('') +
        FC(0, 0, 5, '#8e1428', 0.92) +
        L('M0 0 L4.5 -11', 2.2, '#f6d654') +
        FC(5, -12, 2.4, '#ffe468') +
        FC(2.8, -9.5, 1.6, '#ffb82e') +
        `</g>`,

    patchouli: () =>
        SHADOW(32, 57, 22, 3) +
        L('M32 54 L32 26', 2.3, '#5c3c52') +
        // feuilles gaufrées vert sauge bordées de pourpre aromatique
        P('M31 46 C14 45 10 31 18 24 C25 23 31 33 31 46Z', '#4c8e4a', 1.95) +
        L('M30 43 L18 27', 1.15, '#9ed088') +
        P('M33 46 C50 45 54 31 46 24 C39 23 33 33 33 46Z', '#5aa054', 1.95) +
        L('M34 43 L46 27', 1.15, '#ace094') +
        P('M32 38 C20 34 19 17 32 11 C45 17 44 34 32 38Z', '#66ae5e', 2) +
        L('M32 36 L32 14 M32 28 L25 22 M32 28 L39 22', 1.15, '#b8e8a2') +
        FC(32, 12.5, 1.6, '#944a88', 0.85),

    cumin: () =>
        SHADOW(32, 57, 22, 3) +
        // ombelle légère sortant d'un tas de graines de cumin bronze
        L('M42 40 Q45 26 42 16 M42 22 L35 17 M42 22 L49 17', 1.6, '#4e923c') +
        C(35, 17, 2.4, '#fff6f0', 1) +
        C(42, 15, 2.6, '#ffe8ee', 1) +
        C(49, 17, 2.4, '#fff6f0', 1) +
        P('M12 52 C14 39 23 33 32 33 C41 33 50 39 52 52Z', '#9e723a', 2) +
        [
            [20, 46, -24],
            [28, 41, 16],
            [36, 42, -14],
            [44, 46, 22],
            [26, 49, 10],
            [35, 49, -12],
        ]
            .map(([x, y, rot]) => E(x, y, 3.4, 1.6, '#c29250', rot, 1))
            .join(''),

    coriander: () => {
        const frond = (x, y, col) =>
            C(x - 4.8, y + 1.5, 4.4, col, 1.55) +
            C(x + 4.8, y + 1.5, 4.4, col, 1.55) +
            C(x, y - 3.4, 4.8, col, 1.55);
        return (
            SHADOW(32, 57, 20, 3) +
            L('M32 54 L22 30 M32 54 L42 30 M32 54 L32 22', 2.2, '#4ea23c') +
            frond(21, 30, '#3e9838') +
            frond(43, 30, '#4ca642') +
            frond(32, 22, '#62c052') +
            R(26, 44, 12, 4.4, 1.5, '#e2c27a', 1.55)
        );
    },

    // =============== SPÉCIALITÉS NORDIQUES, COURGES & ASIE (16) ===============
    sesame: () =>
        SHADOW(32, 57, 23, 3) +
        // capsule fendue de sésame + tas de graines ivoire nacrées
        `<g transform="translate(42 26) rotate(28)">` +
        R(-4.6, -11, 9.2, 22, 3.8, '#88b852', 1.85) +
        L('M0 -9 L0 9', 1.1, '#587c32') +
        FC(-1.8, -4, 1.2, '#fff6d8') +
        FC(1.8, 0, 1.2, '#fff6d8') +
        FC(-1.8, 4, 1.2, '#fff6d8') +
        `</g>` +
        P('M12 52 C14 39 22 34 31 34 C40 34 48 39 50 52Z', '#f4e6c2', 2) +
        [
            [20, 46, -20],
            [28, 41, 15],
            [36, 43, -15],
            [43, 47, 20],
            [26, 49, 8],
            [34, 49, -8],
        ]
            .map(([x, y, rot]) => E(x, y, 2.8, 1.5, '#fffaf0', rot, 0.95))
            .join(''),

    sorghum: () =>
        SHADOW(32, 57, 20, 3) +
        L('M32 54 L32 22', 2.8, '#6c9c3c') +
        leaf(27, 45, 14, -142, '#4a9838', 0.36) +
        leaf(37, 45, 14, -38, '#5cac46', 0.36) +
        // lourde panicule perlée rouge-terracotta
        E(32, 26, 10.5, 15.5, '#b64024', 0, 2) +
        [
            [27, 17],
            [36, 17],
            [32, 14],
            [25, 24],
            [32, 22],
            [39, 24],
            [26, 32],
            [33, 30],
            [38, 32],
            [32, 37],
        ]
            .map(([x, y], k) => C(x, y, 3.4, k % 3 === 0 ? '#dc6c34' : '#c64c26', 1.2))
            .join(''),

    rye: () =>
        SHADOW(32, 57, 19, 3) +
        L('M27 54 L19 27 M30 54 L26 21 M34 54 L38 21 M37 54 L45 27', 2, '#5c9072') +
        grainEar(19, 29, -24, '#ded4aa', '#b8aa7a', '#9c9066', 11) +
        grainEar(45, 29, 24, '#ded4aa', '#b8aa7a', '#9c9066', 11) +
        grainEar(26, 24, -10, '#e8e0bc', '#c4b686', '#9c9066', 13) +
        grainEar(38, 24, 10, '#e8e0bc', '#c4b686', '#9c9066', 13) +
        R(24, 41, 16, 4.6, 1.6, '#b89454', 1.55),

    lingonberry: () =>
        SHADOW(32, 57, 22, 3) +
        leaf(25, 38, 16, -138, '#2a7234', 0.52) +
        leaf(39, 38, 16, -42, '#3c8c42', 0.52) +
        [
            [21, 41],
            [32, 36],
            [43, 41],
            [26, 48],
            [38, 48],
            [32, 45],
        ]
            .map(
                ([x, y]) =>
                    C(x, y, 6, '#dc2236', 1.75) +
                    FC(x - 1.8, y - 1.8, 1.6, '#ffa2ae', 0.8) +
                    FC(x + 1, y + 3.2, 1.1, '#4a141c'),
            )
            .join(''),

    cloudberry: () =>
        SHADOW(32, 57, 22, 3) +
        leaf(25, 38, 17, -138, '#449e3c', 0.56) +
        leaf(39, 38, 17, -42, '#56b24a', 0.56) +
        drupeBerry(22, 42, '#f4a024', '#ffe896', 1.1, -14) +
        drupeBerry(41, 42, '#f8b230', '#fff0a8', 1.16, 14),

    thyme: () => {
        const sprig = (x, y, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            L('M0 17 L0 -16', 1.6, '#7a583c') +
            [-10, -4, 2, 8]
                .map(dy => E(-3.4, dy, 3.1, 1.8, '#66a464', -28, 0.7) + E(3.4, dy, 3.1, 1.8, '#80bc7c', 28, 0.7))
                .join('') +
            C(0, -17, 2.8, '#e29ef0', 1.1) +
            FC(-1.8, -15, 1.6, '#f2c2fa') +
            FC(1.8, -15, 1.6, '#cf82e2') +
            `</g>`;
        return (
            SHADOW(32, 57, 19, 3) +
            sprig(24, 34, -22) +
            sprig(40, 34, 22) +
            sprig(32, 32, 0) +
            R(25, 43, 14, 4.4, 1.5, '#d8b468', 1.55)
        );
    },

    potimarron: () =>
        SHADOW(32, 57, 21, 3) +
        // courge piriforme rouge-châtaigne emblématique avec pédoncule vert-crème
        P('M29 19 Q31 11 36 12 Q34 16 35 19Z', '#7a9e3e', 1.75) +
        P('M32 18 C40 21 51 31 51 42 C51 52 42 55 32 55 C22 55 13 52 13 42 C13 31 24 21 32 18Z', '#e45620', 2.1) +
        F('M37 21 C47 26 51 37 48 47 C45 53 38 55 31 54.5 C41 50 43 35 37 21Z', '#b4340e', 0.48) +
        L('M32 19 Q23 36 25 54 M32 19 Q41 36 39 54', 1.35, '#9c2c0c') +
        HL(24, 34, 3, 6.2, 18, 0.55),

    fennel: () =>
        SHADOW(32, 57, 19, 3) +
        // panache plumeux vert émeraude jaillissant directement du bulbe
        L('M29 24 L17 10 M30 24 L25 7 M34 24 L39 7 M35 24 L47 10 M22 16 L14 15 M42 16 L50 15 M27 14 L21 10 M37 14 L43 10', 1.8, '#44a440') +
        L('M24 19 L17 20 M40 19 L47 20', 1.4, '#66c258') +
        // bulbe côtelé blanc-porcelaine et vert tendre
        P('M24 22 L40 22 C49 30 50 44 43 52 C38 55 26 55 21 52 C14 44 15 30 24 22Z', '#eff6e2', 2.1) +
        F('M34 22 L40 22 C48 30 49 44 42.5 51.5 C38 54 33 54 30 53.5 C37 48 39 33 34 22Z', '#b8d4a0', 0.52) +
        L('M25 24 Q20 39 25 53 M39 24 Q44 39 39 53 M32 23 L32 54', 1.35, '#7ea86e') +
        HL(24, 37, 2.2, 5.5, 8, 0.68),

    topinambour: () =>
        SHADOW(32, 57, 23, 3) +
        // tubercules noueux beiges-rosés + rondelle fraîche crème
        P('M12 42 C10 33 18 26 27 29 C32 23 41 25 44 33 C47 41 40 50 31 50 C22 53 13 49 12 42Z', '#d4ae8c', 2.05) +
        F('M31 27 C40 28 45 36 42 44 C39 49 33 50 28 49 C36 46 39 37 31 27Z', '#a47a5e', 0.48) +
        L('M21 31 Q24 39 20 48 M33 30 Q35 38 32 47', 1.2, '#966e54') +
        E(45, 46, 8.8, 7.6, '#c89e7c', 16, 1.9) +
        E(45, 46, 6.8, 5.8, '#f8f0dc', 16, 0),

    chamomile: () =>
        SHADOW(32, 57, 20, 3) +
        L('M32 54 L20 29 M32 54 L44 29 M32 54 L32 20', 2, '#4ea03c') +
        leaf(24, 44, 12, -142, '#4ea63e', 0.34) +
        leaf(40, 44, 12, -38, '#5eb84a', 0.34) +
        chamoDaisy(20, 28, 6.2) +
        chamoDaisy(44, 28, 6.2) +
        chamoDaisy(32, 19, 7) +
        R(27, 46, 10, 4, 1.5, '#e2c27a', 1.5),

    wasabi: () =>
        SHADOW(32, 57, 22, 3) +
        // feuilles fraîches collées au sommet du rhizome de wasabi
        `<g transform="translate(32 34) rotate(-28)">` +
        leaf(-4, -18, 12, -125, '#3c9438', 0.44) +
        leaf(4, -18, 12, -55, '#52ae46', 0.44) +
        // rhizome écailleux vert jade
        P('M-8 -16 C-9 -20 9 -20 8 -16 L6 19 C5 23 -5 23 -6 19Z', '#72b846', 2.05) +
        F('M1 -18 L7.5 -16 L5.5 19 C4 22 1 22 0 22Z', '#4c8e2c', 0.45) +
        L('M-7 -10 Q0 -7 7 -10 M-7 -3 Q0 0 7 -3 M-6 4 Q0 7 6 4 M-5 11 Q0 14 5 11', 1.35, '#3b7222') +
        `</g>` +
        // petite noisette de wasabi fraîchement râpé devant
        P('M38 52 C38 44 43 40 47 40 C51 40 55 44 55 52Z', '#9ee05c', 1.75) +
        FC(45, 45, 1.3, '#d4ff9c'),

    lemongrass: () => {
        const stalk = (x, y, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P('M-4 17 C-5 6 -3 -12 -3 -21 L3 -21 C3 -12 5 6 4 17 Q0 20 -4 17Z', '#e8ecd0', 1.9) +
            F('M-3 -21 L3 -21 L3 -2 L-3 -2Z', '#74c24c', 0.9) +
            L('M-4 8 Q0 10 4 8 M-4 13 Q0 15 4 13', 1, '#98b472') +
            `</g>`;
        return (
            SHADOW(32, 57, 20, 3) +
            stalk(23, 35, -12) +
            stalk(41, 35, 12) +
            stalk(32, 34, 0) +
            R(21, 38, 22, 4.6, 1.6, '#d8b468', 1.6)
        );
    },

    lotus: () =>
        SHADOW(32, 57, 23, 3) +
        // rhizome entier beige-crème derrière
        `<g transform="translate(24 33) rotate(-26)">` +
        E(0, 0, 16, 10, '#dec49c', 0, 2) +
        L('M-4 -9 Q-2 0 -4 9', 1.2, '#a88a62') +
        `</g>` +
        // rondelle emblématique perforée en rosace au premier plan
        C(40, 42, 13.5, '#f0dfc0', 2.05) +
        C(40, 42, 2.2, '#785a3c', 1) +
        [0, 51, 102, 154, 205, 257, 308]
            .map(a => {
                const rad = (a * Math.PI) / 180;
                return E(+(40 + Math.cos(rad) * 7.2).toFixed(1), +(42 + Math.sin(rad) * 7.2).toFixed(1), 2.1, 1.6, '#785a3c', a, 1);
            })
            .join(''),

    bambooShoot: () => {
        const shoot = (x, y, w, h, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P(`M${-w} 0 C${-w * 0.9} ${-h * 0.45} ${-w * 0.36} ${-h * 0.82} 0 ${-h} C${w * 0.36} ${-h * 0.82} ${w * 0.9} ${-h * 0.45} ${w} 0Z`, '#b88246', 2) +
            F(`M${-w * 0.36} ${-h * 0.7} Q0 ${-h} ${w * 0.36} ${-h * 0.7} Q0 ${-h * 0.58} ${-w * 0.36} ${-h * 0.7}Z`, '#7ec048', 0.95) +
            L(`M${-w * 0.82} ${-h * 0.25} Q0 ${-h * 0.42} ${w * 0.82} ${-h * 0.25} M${-w * 0.6} ${-h * 0.52} Q0 ${-h * 0.68} ${w * 0.6} ${-h * 0.52}`, 1.5, '#5a3a1c') +
            F(`M0 ${-h * 0.85} C${w * 0.4} ${-h * 0.6} ${w * 0.85} ${-h * 0.3} ${w * 0.95} 0 L0 0Z`, '#7a5226', 0.38) +
            `</g>`;
        return SHADOW(32, 57, 22, 3) + shoot(23, 52, 9.5, 31, -14) + shoot(41, 52, 10.5, 36, 10);
    },

    shiitake: () => {
        const one = (x, y, rx, ry, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            R(-3.6, 0, 7.2, 12, 2.2, '#efe4ce', 1.8) +
            E(0, 1, rx * 0.86, ry * 0.45, '#e8d8be', 0, 1.4) +
            P(`M${-rx} 1 C${-rx} ${-ry * 1.3} ${rx} ${-ry * 1.3} ${rx} 1 Q0 ${ry * 0.35} ${-rx} 1Z`, '#7c4a26', 2) +
            F(`M0 ${-ry * 0.95} C${rx * 0.7} ${-ry * 0.85} ${rx} ${-ry * 0.1} ${rx * 0.95} 1 Q${rx * 0.4} ${ry * 0.2} 0 ${ry * 0.18}Z`, '#563016', 0.45) +
            L(`M${-rx * 0.32} ${-ry * 0.45} L${rx * 0.32} ${-ry * 0.18} M${-rx * 0.2} ${-ry * 0.15} L${rx * 0.24} ${-ry * 0.56}`, 1.4, '#f4e6cc') +
            `</g>`;
        return SHADOW(32, 57, 22, 3) + one(21, 39, 11.5, 8.2, -12) + one(43, 39, 11.5, 8.2, 12) + one(32, 31, 13, 9.2, 0);
    },

    bokChoy: () =>
        SHADOW(32, 57, 19, 3) +
        // feuilles cuillères vert émeraude vernissées
        P('M24 38 Q10 22 14 11 Q24 9 30 26Z', '#2d7e36', 1.95) +
        P('M40 38 Q54 22 50 11 Q40 9 34 26Z', '#2d7e36', 1.95) +
        P('M27 36 Q20 17 24 8 Q32 7 32 24Z', '#409e46', 1.95) +
        P('M37 36 Q44 17 40 8 Q32 7 32 24Z', '#409e46', 1.95) +
        P('M29 34 Q32 16 32 7 Q36 16 35 34Z', '#54b654', 1.85) +
        // côtes charnues blanc porcelaine
        P('M20 49 C18 39 24 27 32 27 C40 27 46 39 44 49 C40 55 24 55 20 49Z', '#f4f8ec', 2.05) +
        F('M35 28 C41 31 45 40 43.5 49 C40 53 35 54 32 53.5 C37 49 38 38 35 28Z', '#cfe0c4', 0.55) +
        L('M26 51 Q25 39 29 29 M38 51 Q39 39 35 29 M32 52 L32 28', 1.35, '#a2be94') +
        HL(27, 41, 2, 5.2, 8, 0.72),
});
