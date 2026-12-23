// Lot 3 (final) : refonte des 29 dernières cultures au champ (96/96 = 100 % des cultures refondues).
import { C, E, F, FC, HL, L, P, R, leaf, mound, readyExtra, stem } from '../kit.js';

// Épi de blé ou d'orge imbriqué avec barbes souples
const cerealEar = (x, y, rot, col, dark, awnCol, awns = 12, scale = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">` +
    L(`M0 0 Q1 -12 0 -24`, 1.7, dark) +
    // barbes fines en éventail
    L(
        `M-2.2 -13 L-4.5 ${-13 - awns * 0.7} M2.2 -13 L4.5 ${-13 - awns * 0.7} ` +
            `M-1.8 -19 L-3.6 ${-19 - awns * 0.85} M1.8 -19 L3.6 ${-19 - awns * 0.85} ` +
            `M0 -23 L0 ${-23 - awns}`,
        1.05,
        awnCol,
    ) +
    // grains imbriqués en chevrons
    [-6, -10.5, -15, -19.5]
        .map(
            dy =>
                E(-2.1, dy, 2, 3.2, col, -22, 1.25) +
                E(2.1, dy - 1.4, 2, 3.2, dark, 22, 1.25),
        )
        .join('') +
    E(0, -23, 1.9, 3, col, 0, 1.25) +
    `</g>`;

// Fleur d'orchidée Phalaenopsis (pétales ronds + labelle magenta-or)
const orchidBloom = (x, y, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    E(0, -4.5, 3.6, 4.2, '#fff4f8', 0, 1.2) +
    E(-4.8, 0.4, 4.4, 3.6, '#ffe6f0', -14, 1.2) +
    E(4.8, 0.4, 4.4, 3.6, '#ffe6f0', 14, 1.2) +
    E(-2.8, 4.2, 3.1, 3.4, '#ffd4e6', 18, 1.1) +
    E(2.8, 4.2, 3.1, 3.4, '#ffd4e6', -18, 1.1) +
    // labelle contrasté magenta et cœur doré
    P('M0 -0.6 C2.6 0 3 3.4 0 5.4 C-3 3.4 -2.6 0 0 -0.6Z', '#d62872', 1.1) +
    FC(0, 0.6, 1.4, '#ffd84c') +
    `</g>`;

// Fleur de camomille (pétales blancs rayonnants + bouton d'or bombé)
const daisy = (x, y, r = 4.2) =>
    `<g transform="translate(${x} ${y})">` +
    [0, 45, 90, 135, 180, 225, 270, 315]
        .map(a => `<g transform="rotate(${a})">${E(0, -r * 0.92, r * 0.34, r * 0.68, '#fffdf6', 0, 0.95)}</g>`)
        .join('') +
    C(0, 0, r * 0.56, '#f6c224', 1.1) +
    FC(-r * 0.16, -r * 0.18, r * 0.18, '#fff098', 0.85) +
    `</g>`;

// Fleur d'hibiscus tropicale à 5 pétales froissés et colonne staminale dorée
const hibiscusFlower = (x, y, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    [0, 72, 144, 216, 288]
        .map(
            a =>
                `<g transform="rotate(${a})">` +
                P('M0 0 C-5 -3 -6.5 -10 0 -11.5 C6.5 -10 5 -3 0 0Z', '#e62e4c', 1.35) +
                F('M0 -1 C-2.6 -3.5 -3 -7.5 0 -8.5 C3 -7.5 2.6 -3.5 0 -1Z', '#ff6e84', 0.45) +
                `</g>`,
        )
        .join('') +
    FC(0, 0, 3.2, '#92142a', 0.9) +
    L('M0 0 L2.5 -6.5', 1.5, '#f6d654') +
    FC(2.8, -7, 1.6, '#ffe468') +
    FC(1.5, -5.6, 1.1, '#ffb82e') +
    `</g>`;

// Fleur de tiaré tahitienne en étoile à 6 pétales généreux blanc pur
const tiareStar = (x, y, r = 5.6, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    [0, 60, 120, 180, 240, 300]
        .map(
            a =>
                `<g transform="rotate(${a})">` +
                P(
                    `M0 0 C${-r * 0.56} ${-r * 0.32} ${-r * 0.54} ${-r * 1.1} 0 ${-r * 1.28} C${r * 0.54} ${-r * 1.1} ${r * 0.56} ${-r * 0.32} 0 0Z`,
                    '#fffef8',
                    1.15,
                ) +
                `</g>`,
        )
        .join('') +
    FC(0, 0, r * 0.36, '#f6d248') +
    `</g>`;

// Baie nordique de chicoutai (drupe ambre doré)
const cloudDrupe = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    [
        [-2.2, 0.8],
        [2.2, 0.8],
        [-2.4, -1.6],
        [2.4, -1.6],
        [0, -2.8],
        [0, 0.2],
        [0, 2.2],
    ]
        .map(([dx, dy]) => C(dx, dy, 2.1, '#f4a228', 1.15) + FC(dx - 0.6, dy - 0.6, 0.65, '#ffe896', 0.85))
        .join('') +
    `</g>`;

// Feuille palmée de chanvre (5 folioles dentelées)
const hempLeaf = (x, y, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    [
        [-62, 10],
        [-30, 14.5],
        [0, 17],
        [30, 14.5],
        [62, 10],
    ]
        .map(
            ([a, len]) =>
                `<g transform="rotate(${a})">` +
                P(`M0 0 Q-2.4 ${-len * 0.48} 0 ${-len} Q2.4 ${-len * 0.48} 0 0Z`, '#4ca43e', 1.25) +
                L(`M0 -1 L0 ${-len * 0.78}`, 0.7, '#2d6c26') +
                `</g>`,
        )
        .join('') +
    `</g>`;

Object.assign(readyExtra, {
    // 1. Blé : gerbe dorée souple de 5 épis mûrs inclinés par la brise et longues barbes
    wheat: () =>
        stem('M20 52 Q16 40 14 29 M26 52 Q24 38 22 25 M32 52 L32 21 M38 52 Q40 38 42 25 M44 52 Q48 40 50 29', '#c89e34', 2) +
        leaf(23, 47, 13, -135, '#86b446', 0.3) +
        leaf(41, 47, 13, -45, '#86b446', 0.3) +
        cerealEar(14, 34, -22, '#f6c83c', '#d89c1c', '#c89020', 8, 0.86) +
        cerealEar(50, 34, 22, '#f6c83c', '#d89c1c', '#c89020', 8, 0.86) +
        cerealEar(22, 30, -11, '#fbd44e', '#dfa422', '#c89020', 9, 0.94) +
        cerealEar(42, 30, 11, '#fbd44e', '#dfa422', '#c89020', 9, 0.94) +
        cerealEar(32, 27, 0, '#ffe062', '#e4ab26', '#c89020', 10, 1) +
        mound(),

    // 2. Maïs : grande tige robuste, larges feuilles arquées, 2 épis dorés à soies et panicule
    corn: () =>
        // panicule mâle au sommet
        L('M32 14 L32 6 M32 12 L25 8 M32 12 L39 8 M32 15 L23 13 M32 15 L41 13', 1.6, '#d8aa44') +
        // grandes feuilles rubanées retombantes
        P('M31 44 Q16 39 10 47 Q19 46 31 48Z', '#3f9232', 1.7) +
        P('M33 44 Q48 39 54 47 Q45 46 33 48Z', '#3f9232', 1.7) +
        P('M31 32 Q14 23 9 32 Q19 30 31 36Z', '#54b040', 1.7) +
        P('M33 28 Q50 19 55 28 Q45 26 33 32Z', '#54b040', 1.7) +
        // tige centrale épaisse
        P('M29.6 52 L30.2 14 L33.8 14 L34.4 52Z', '#62bc46', 1.9) +
        // épi gauche
        `<g transform="translate(24 34) rotate(-26)">` +
        E(0, 0, 4.6, 8.6, '#f6c828', 0, 1.8) +
        L('M-2 -5 L-2 5 M2 -5 L2 5 M-4 -2 L4 -2 M-4 2 L4 2', 0.9, '#c88c14') +
        P('M-5 2 Q-4 9 0 10 Q4 9 5 2 Q2 6 0 7 Q-2 6 -5 2Z', '#58b43e', 1.5) +
        L('M0 -8.5 Q-2 -12 -4 -13 M0 -8.5 Q2 -12 3 -13', 1.1, '#d89a38') +
        `</g>` +
        // épi droit
        `<g transform="translate(40 31) rotate(24)">` +
        E(0, 0, 4.4, 8.2, '#fbd43c', 0, 1.8) +
        L('M-2 -4.5 L-2 4.5 M2 -4.5 L2 4.5 M-4 -1.5 L4 -1.5 M-4 2 L4 2', 0.9, '#c88c14') +
        P('M-4.8 2 Q-3.8 8.5 0 9.5 Q3.8 8.5 4.8 2 Q2 5.5 0 6.5 Q-2 5.5 -4.8 2Z', '#58b43e', 1.5) +
        L('M0 -8 Q2 -11 4 -12', 1.1, '#d89a38') +
        `</g>` +
        mound(),

    // 3. Lavande : buisson provençal argenté et 7 épis violet-indigo en éventail
    lavender: () => {
        const spikes = [
            [15, 22, -26],
            [21, 16, -16],
            [26, 13, -7],
            [32, 11, 0],
            [38, 13, 7],
            [43, 16, 16],
            [49, 22, 26],
        ];
        return (
            spikes
                .map(
                    ([x, y, rot]) =>
                        L(`M32 50 Q${(32 + x) / 2} 36 ${x} ${y + 12}`, 1.8, '#5f8466') +
                        `<g transform="translate(${x} ${y + 6}) rotate(${rot})">` +
                        E(0, 0, 2.7, 7.6, '#7a4ac6', 0, 1.5) +
                        FC(-1.2, -3.5, 1.4, '#a87cf0') +
                        FC(1.1, -1, 1.3, '#6334aa') +
                        FC(-1, 2, 1.3, '#9a6ce4') +
                        FC(0, -6.4, 1.4, '#ba92f8') +
                        `</g>`,
                )
                .join('') +
            // touffe basale gris-sauge
            P('M22 55 C15 53 13 46 14 40 L20 44 L22 36 L27 42 L32 34 L37 42 L42 36 L44 44 L50 40 C51 46 49 53 42 55 Q32 58 22 55Z', '#789c7c', 1.8) +
            L('M24 52 L18 45 M28 52 L24 42 M32 52 L32 40 M36 52 L40 42 M40 52 L46 45', 1.4, '#507256') +
            mound()
        );
    },

    // 4. Tournesol : duo solaire radieux à double couronne de pétales et cœur chocolat texturé
    sunflower: () => {
        const head = (x, y, r, rot = 0) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]
                .map(
                    (a, k) =>
                        `<g transform="rotate(${a})">${E(0, -r * 1.1, r * 0.34, r * 0.72, k % 2 ? '#f4a61e' : '#ffd834', 0, 1.25)}</g>`,
                )
                .join('') +
            C(0, 0, r * 0.76, '#5c3416', 1.8) +
            C(0, 0, r * 0.56, '#7a4822', 0) +
            L(`M${-r * 0.42} ${-r * 0.2} L${r * 0.42} ${r * 0.2} M${-r * 0.42} ${r * 0.2} L${r * 0.42} ${-r * 0.2}`, 1, '#3e220c') +
            FC(-r * 0.22, -r * 0.22, r * 0.16, '#c68a3e', 0.7) +
            `</g>`;
        return (
            stem('M28 52 Q26 36 25 22 M38 52 Q42 40 45 29', '#4a9430', 2.8) +
            leaf(21, 41, 14, -142, '#429632', 0.45) +
            leaf(42, 43, 13, -34, '#429632', 0.45) +
            leaf(32, 36, 12, -52, '#58b440', 0.42) +
            head(45, 27, 6.2, 14) +
            head(26, 20, 8.6, -8) +
            mound()
        );
    },

    // 5. Fleur de tiaré : buisson tropical vert émeraude vernissé et 4 étoiles blanches tahitiennes
    tiare: () =>
        P('M20 55 C10 54 8 43 14 38 C13 28 22 22 32 22 C42 22 51 28 50 38 C56 43 54 54 44 55 Q32 58 20 55Z', '#2a7832', 1.9) +
        leaf(18, 41, 15, -142, '#348c3a', 0.46) +
        leaf(46, 41, 15, -38, '#348c3a', 0.46) +
        leaf(24, 31, 14, -124, '#44a448', 0.44) +
        leaf(40, 31, 14, -56, '#44a448', 0.44) +
        leaf(32, 29, 13, -90, '#4eb450', 0.42) +
        tiareStar(19, 34, 5.6, -14) +
        tiareStar(45, 34, 5.6, 18) +
        tiareStar(32, 21, 6.4, 8) +
        tiareStar(32, 40, 5.2, 28) +
        mound(),

    // 6. Sarrasin : tiges ramifiées rouge-cramoisi, feuilles en cœur et corymbes blanc-rosé
    buckwheat: () => {
        const corymb = (x, y) =>
            C(x - 3.2, y + 1, 2.3, '#fff6f8', 1.05) +
            C(x + 3.2, y + 1, 2.3, '#fff6f8', 1.05) +
            C(x, y - 2.2, 2.4, '#ffe4ec', 1.05) +
            C(x - 1.4, y + 2.4, 2, '#fffdf8', 1) +
            C(x + 1.8, y - 0.8, 1.9, '#ffd6e2', 1) +
            FC(x, y, 1.1, '#e890a4');
        return (
            stem('M24 52 Q21 36 18 22 M32 52 L32 16 M40 52 Q43 36 46 22 M26 38 Q22 30 25 23 M38 38 Q42 30 39 23', '#a83c38', 2.2) +
            leaf(21, 42, 12, -145, '#4aa240', 0.5) +
            leaf(43, 42, 12, -35, '#4aa240', 0.5) +
            leaf(28, 33, 11, -125, '#5eb84c', 0.48) +
            leaf(36, 33, 11, -55, '#5eb84c', 0.48) +
            corymb(18, 20) +
            corymb(46, 20) +
            corymb(32, 15) +
            corymb(25, 24) +
            corymb(39, 24) +
            // graines triangulaires bronze près de la base
            P('M25 47 L28 43 L30 48Z', '#7a502c', 1.1) +
            P('M35 48 L38 44 L40 48Z', '#7a502c', 1.1) +
            mound()
        );
    },

    // 7. Orge : épis blond-champagne courbés aux longues barbes soyeuses en fontaine
    barley: () =>
        stem('M19 52 Q17 39 16 28 M27 52 Q26 37 25 23 M37 52 Q38 37 39 23 M45 52 Q47 39 48 28', '#c6aa54', 2) +
        leaf(22, 48, 13, -142, '#7cb44c', 0.28) +
        leaf(42, 48, 13, -38, '#7cb44c', 0.28) +
        cerealEar(16, 35, -18, '#f4df8c', '#d4b456', '#b8983c', 14, 0.88) +
        cerealEar(48, 35, 18, '#f4df8c', '#d4b456', '#b8983c', 14, 0.88) +
        cerealEar(26, 31, -8, '#faea9e', '#dcbd60', '#b8983c', 16, 0.96) +
        cerealEar(38, 31, 8, '#faea9e', '#dcbd60', '#b8983c', 16, 0.96) +
        mound(),

    // 8. Menthe : touffe aromatique gaufrée à feuilles dentelées émeraude et pointes lilas
    mint: () => {
        const mintLeaf = (x, y, rx, ry, rot, col) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            E(0, 0, rx, ry, col, 0, 1.7) +
            L(`M0 ${ry * 0.72} L0 ${-ry * 0.72} M0 ${ry * 0.15} L${-rx * 0.55} ${-ry * 0.2} M0 ${ry * 0.15} L${rx * 0.55} ${-ry * 0.2}`, 0.9, '#246632') +
            `</g>`;
        return (
            stem('M22 50 L20 28 M32 50 L32 20 M42 50 L44 28', '#564458', 2.2) +
            mintLeaf(17, 41, 6.2, 8.2, -52, '#349246') +
            mintLeaf(47, 41, 6.2, 8.2, 52, '#349246') +
            mintLeaf(23, 33, 6, 8.2, -32, '#48ac56') +
            mintLeaf(41, 33, 6, 8.2, 32, '#48ac56') +
            mintLeaf(32, 38, 6.4, 8.4, 0, '#44a852') +
            mintLeaf(26, 25, 5.2, 7.2, -24, '#60c468') +
            mintLeaf(38, 25, 5.2, 7.2, 24, '#60c468') +
            mintLeaf(32, 21, 5.4, 7.4, 0, '#6ed074') +
            // bourgeons floraux lilas pâle
            FC(20, 21, 1.8, '#d4b2f0') +
            FC(32, 13, 2, '#d4b2f0') +
            FC(44, 21, 1.8, '#d4b2f0') +
            mound()
        );
    },

    // 9. Poivre noir : liane grimpante sur tuteur en bois et grappes pendantes multicolores
    peppercorn: () => {
        const catkin = (x, y, cols) =>
            L(`M${x} ${y - 2} L${x} ${y + 15}`, 1.3, '#487a32') +
            cols
                .map(
                    (c, k) =>
                        C(x + (k % 2 ? 2.1 : -2.1), y + k * 3.1, 2.4, c, 1.15) +
                        FC(x + (k % 2 ? 1.4 : -2.8), y + k * 3.1 - 0.7, 0.7, '#fff', 0.7),
                )
                .join('');
        return (
            // tuteur rustique en bois
            R(29.5, 10, 5, 43, 1.8, '#8a5a32', 1.8) +
            L('M31.5 13 L31.5 50', 1, '#5e3a1c') +
            // feuillage tropical en cœur vernissé
            leaf(18, 42, 15, -142, '#2a7632', 0.54) +
            leaf(46, 41, 15, -38, '#2a7632', 0.54) +
            leaf(21, 26, 14.5, -130, '#3c9440', 0.54) +
            leaf(43, 24, 14.5, -48, '#3c9440', 0.54) +
            leaf(32, 17, 13, -90, '#4ca84e', 0.52) +
            // épis pendants chargés de grains verts, rouges et noirs
            catkin(18, 29, ['#4ca646', '#d83834', '#2e2a28', '#d83834', '#2e2a28']) +
            catkin(46, 28, ['#4ca646', '#2e2a28', '#d83834', '#2e2a28', '#d83834']) +
            catkin(28, 21, ['#d83834', '#2e2a28', '#4ca646', '#2e2a28', '#2e2a28']) +
            catkin(37, 25, ['#2e2a28', '#d83834', '#2e2a28', '#4ca646', '#2e2a28']) +
            mound()
        );
    },

    // 10. Orchidée : double hampe arquée gracieuse sur coussin moussu et fleurs Phalaenopsis
    orchid: () =>
        // larges feuilles basales vernissées arquées
        P('M31 50 Q17 44 11 49 Q20 53 31 52Z', '#2f7a38', 1.7) +
        P('M33 50 Q47 44 53 49 Q44 53 33 52Z', '#2f7a38', 1.7) +
        P('M31 49 Q20 38 15 41 Q23 47 31 50Z', '#429648', 1.7) +
        P('M33 49 Q44 38 49 41 Q41 47 33 50Z', '#429648', 1.7) +
        // deux tiges gracieuses en arc
        L('M30 48 Q26 26 16 18 M34 48 Q38 24 49 16', 2.2, '#3a7c38') +
        // bourgeons roses en bout de hampe
        C(15, 18, 2.4, '#f6a8c6', 1.2) +
        C(50, 16, 2.4, '#f6a8c6', 1.2) +
        // fleurs d'orchidée épanouies
        orchidBloom(23, 24, 0.92, -16) +
        orchidBloom(42, 21, 0.95, 14) +
        orchidBloom(34, 33, 0.86, 6) +
        mound(),

    // 11. Avoine : panicules légères à épillets crème-doré suspendus en clochettes
    oat: () => {
        const bell = (x, y, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P('M0 0 C-2.4 2 -2.6 5.6 0 7.4 C2.6 5.6 2.4 2 0 0Z', '#f4dc84', 1.25) +
            L('M0 1.2 L0 6.4', 0.7, '#b8943a') +
            `</g>`;
        const panicle = (x, y, lean) =>
            L(`M${x} 52 Q${x + lean * 0.4} 34 ${x + lean} ${y}`, 1.8, '#8ea454') +
            L(
                `M${x + lean * 0.65} ${y + 12} Q${x + lean - 7} ${y + 9} ${x + lean - 8} ${y + 15} ` +
                    `M${x + lean * 0.7} ${y + 10} Q${x + lean + 7} ${y + 7} ${x + lean + 8} ${y + 13} ` +
                    `M${x + lean * 0.85} ${y + 5} Q${x + lean - 5} ${y + 3} ${x + lean - 6} ${y + 8} ` +
                    `M${x + lean * 0.88} ${y + 4} Q${x + lean + 5} ${y + 2} ${x + lean + 6} ${y + 7}`,
                1.1,
                '#b29e4c',
            ) +
            bell(x + lean - 8, y + 14, 14) +
            bell(x + lean + 8, y + 12, -14) +
            bell(x + lean - 6, y + 7, 10) +
            bell(x + lean + 6, y + 6, -10) +
            bell(x + lean, y - 1, 0);
        return (
            leaf(21, 47, 13, -138, '#7ab048', 0.28) +
            leaf(43, 47, 13, -42, '#7ab048', 0.28) +
            panicle(22, 16, -4) +
            panicle(33, 12, 1) +
            panicle(44, 17, 4) +
            mound()
        );
    },

    // 12. Chanvre : hautes tiges fibreuses, feuilles palmées à 5 folioles et sommités fleuries
    hemp: () =>
        stem('M24 52 L23 19 M32 52 L32 12 M40 52 L41 19', '#488836', 2.4) +
        hempLeaf(19, 41, 0.82, -26) +
        hempLeaf(45, 41, 0.82, 26) +
        hempLeaf(23, 30, 0.88, -14) +
        hempLeaf(41, 30, 0.88, 14) +
        hempLeaf(32, 27, 0.96, 0) +
        // sommités florales denses vert-lime
        E(23, 19, 3.2, 5.2, '#78be48', -6, 1.4) +
        E(41, 19, 3.2, 5.2, '#78be48', 6, 1.4) +
        E(32, 13, 3.8, 6.2, '#86cc54', 0, 1.5) +
        mound(),

    // 13. Aloe vera : large rosette charnue vert-bleuté dentelée et hampe florale corail
    aloe: () =>
        // hampe florale corail-orangé au centre
        L('M32 42 L32 10', 2.2, '#5a9a58') +
        E(32, 10.5, 3.2, 6, '#f06a32', 0, 1.5) +
        E(29.2, 14.5, 2, 3.6, '#f89242', -28, 1.2) +
        E(34.8, 14.5, 2, 3.6, '#f89242', 28, 1.2) +
        E(29.2, 19.2, 1.9, 3.3, '#f8a84c', -34, 1.1) +
        E(34.8, 19.2, 1.9, 3.3, '#f8a84c', 34, 1.1) +
        // 7 feuilles charnues en rosette large
        P('M28 51 Q13 48 6 40 Q18 40 30 47Z', '#2f7c54', 1.8) +
        P('M36 51 Q51 48 58 40 Q46 40 34 47Z', '#2f7c54', 1.8) +
        P('M29 51 Q14 40 8 25 Q22 31 31 46Z', '#3e9266', 1.9) +
        P('M35 51 Q50 40 56 25 Q42 31 33 46Z', '#3e9266', 1.9) +
        P('M29 51 Q19 32 18 18 Q28 28 31 46Z', '#52ae7c', 1.9) +
        P('M35 51 Q45 32 46 18 Q36 28 33 46Z', '#52ae7c', 1.9) +
        P('M28.5 51 Q29.5 32 32 22 Q34.5 32 35.5 51Z', '#6cc894', 1.9) +
        // reflets translucides et dents pâles le long des bords
        L('M31.2 44 L31.6 27 M22.5 36 L19.5 24 M41.5 36 L44.5 24 M15 36 L11 29 M49 36 L53 29', 1.1, '#aef0c4') +
        FC(12, 34, 1.1, '#e0f8e6') +
        FC(52, 34, 1.1, '#e0f8e6') +
        FC(20, 24, 1.1, '#e0f8e6') +
        FC(44, 24, 1.1, '#e0f8e6') +
        mound(),

    // 14. Hibiscus : buisson tropical à grandes fleurs carmin froissées et étamines d'or
    hibiscus: () =>
        stem('M25 51 Q21 38 19 29 M32 51 L32 20 M39 51 Q43 38 45 29', '#4a7a34', 2.4) +
        leaf(18, 43, 14, -142, '#2d7e34', 0.48) +
        leaf(46, 43, 14, -38, '#2d7e34', 0.48) +
        leaf(24, 34, 13, -125, '#3e9a44', 0.48) +
        leaf(40, 34, 13, -55, '#3e9a44', 0.48) +
        hibiscusFlower(19, 28, 0.84, -18) +
        hibiscusFlower(45, 28, 0.84, 18) +
        hibiscusFlower(32, 20, 0.96, 4) +
        mound(),

    // 15. Cumin : feuillage finement découpé et ombelles aériennes fleuries + graines bronze
    cumin: () => {
        const umbel = (x, y) =>
            L(`M${x} ${y + 6} L${x - 6} ${y} M${x} ${y + 6} L${x} ${y - 2} M${x} ${y + 6} L${x + 6} ${y}`, 1.1, '#4c8e3a') +
            C(x - 6, y, 2.2, '#fff6f0', 1) +
            C(x, y - 2, 2.4, '#ffe8ee', 1) +
            C(x + 6, y, 2.2, '#fff6f0', 1) +
            C(x - 3, y - 1, 1.8, '#fffdf6', 0.9) +
            C(x + 3, y - 1, 1.8, '#fffdf6', 0.9);
        return (
            stem('M24 51 Q20 37 18 25 M32 51 L32 18 M40 51 Q44 37 46 25', '#4c8e3a', 1.9) +
            // feuillage filiforme aérien
            L('M25 46 L14 38 M26 42 L15 33 M39 46 L50 38 M38 42 L49 33 M31 44 L22 36 M33 44 L42 36', 1.4, '#56a844') +
            umbel(18, 22) +
            umbel(32, 16) +
            umbel(46, 22) +
            // graines allongées bronze
            E(27, 48, 2.6, 1.3, '#8c6232', -18, 1) +
            E(36, 48.5, 2.6, 1.3, '#8c6232', 20, 1) +
            mound()
        );
    },

    // 16. Coriandre : touffe légère de feuilles dentelées vert vif et fines ombelles blanches
    coriander: () => {
        const frond = (x, y, col) =>
            C(x - 3.6, y + 1.2, 3.4, col, 1.4) +
            C(x + 3.6, y + 1.2, 3.4, col, 1.4) +
            C(x, y - 2.6, 3.6, col, 1.4);
        return (
            stem('M24 51 L19 25 M32 51 L32 18 M40 51 L45 25', '#4c9c3a', 1.9) +
            frond(19, 41, '#3e9638') +
            frond(45, 41, '#3e9638') +
            frond(25, 33, '#52b246') +
            frond(39, 33, '#52b246') +
            frond(32, 38, '#4aa840') +
            frond(32, 28, '#66c656') +
            // petites ombelles blanches délicates
            C(19, 22, 2.4, '#fffdf6', 1.1) +
            C(22, 20, 2, '#fffdf6', 1) +
            C(32, 15, 2.6, '#fffdf6', 1.1) +
            C(29, 17, 2, '#fffdf6', 1) +
            C(35, 17, 2, '#fffdf6', 1) +
            C(45, 22, 2.4, '#fffdf6', 1.1) +
            C(42, 20, 2, '#fffdf6', 1) +
            mound()
        );
    },

    // 17. Sésame : tige dressée, feuilles lancéolées, clochettes ivoire-rose et capsules de graines
    sesame: () =>
        stem('M26 52 Q25 36 25 22 M38 52 Q39 36 39 22 M32 52 L32 13', '#4e923c', 2.2) +
        leaf(21, 44, 13, -142, '#428e3a', 0.34) +
        leaf(43, 44, 13, -38, '#428e3a', 0.34) +
        leaf(24, 34, 12, -135, '#54a648', 0.32) +
        leaf(40, 34, 12, -45, '#54a648', 0.32) +
        // capsules dressées fendues montrant les graines claires
        R(27.5, 26, 4, 9.5, 1.8, '#88b852', 1.4) +
        R(32.5, 23, 4, 9.5, 1.8, '#96c45e', 1.4) +
        FC(29.5, 29, 0.9, '#f6e8c2') +
        FC(29.5, 32, 0.9, '#f6e8c2') +
        FC(34.5, 26, 0.9, '#f6e8c2') +
        FC(34.5, 29, 0.9, '#f6e8c2') +
        // clochettes florales blanc-rosé au sommet
        P('M21 20 Q25 14 28 20 Q25 24 21 20Z', '#ffeaf2', 1.3) +
        P('M36 20 Q39 14 43 20 Q39 24 36 20Z', '#ffeaf2', 1.3) +
        P('M29 14 Q32 8 35 14 Q32 18 29 14Z', '#fff6fa', 1.4) +
        mound(),

    // 18. Sorgho : cannes vigoureuses et lourdes panicules perlées rouge-terracotta
    sorghum: () => {
        const head = (x, y, rot, s = 1) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            E(0, 0, 6.2, 9.5, '#b64224', 0, 1.8) +
            [
                [-2.4, -5],
                [2.2, -4.5],
                [0, -7],
                [-3, -1],
                [3, -1],
                [0, -2],
                [-2.6, 3.2],
                [2.6, 3.2],
                [0, 2.2],
                [0, 6],
            ]
                .map(([dx, dy], k) => C(dx, dy, 2, k % 3 === 0 ? '#dc6a34' : '#c64c26', 0.95))
                .join('') +
            HL(-2, -4, 1.6, 2.6, -15, 0.42) +
            `</g>`;
        return (
            P('M29 44 Q15 37 10 45 Q19 45 29 47Z', '#4c9838', 1.6) +
            P('M35 44 Q49 37 54 45 Q45 45 35 47Z', '#4c9838', 1.6) +
            stem('M24 52 Q21 38 19 28 M32 52 L32 22 M40 52 Q43 38 45 28', '#689e3c', 2.5) +
            head(19, 25, -18, 0.85) +
            head(45, 25, 18, 0.85) +
            head(32, 18, 0, 1) +
            mound()
        );
    },

    // 19. Seigle : longues tiges glauques vert-bleuté et épis sveltes argent-paille arqués
    rye: () => {
        const ryeEar = (x, y, rot, s = 1) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            L('M0 0 Q3 -12 8 -23', 1.5, '#9e9266') +
            L('M4 -17 L7 -29 M6 -20 L11 -31 M2 -13 L3 -26', 0.95, '#b6aa7c') +
            [-5, -9, -13, -17, -21]
                .map((dy, k) => E(k * 1.4 - 1.4, dy, 1.7, 3, '#ded4aa', 18 + k * 4, 1.15) + E(k * 1.4 + 1.8, dy - 1, 1.6, 2.8, '#c2b482', 26 + k * 4, 1.15))
                .join('') +
            `</g>`;
        return (
            stem('M19 52 Q17 38 16 28 M27 52 Q26 36 26 24 M37 52 Q38 36 39 24 M45 52 Q47 38 48 28', '#5e9072', 1.9) +
            leaf(21, 47, 13, -140, '#6aa080', 0.26) +
            leaf(43, 47, 13, -40, '#6aa080', 0.26) +
            ryeEar(16, 32, -26, 0.88) +
            ryeEar(26, 29, -10, 0.96) +
            ryeEar(39, 29, 10, 0.96) +
            ryeEar(48, 32, 24, 0.88) +
            mound()
        );
    },

    // 20. Airelles : sous-arbrisseau nordique vernissé débordant de grappes rouge rubis
    lingonberry: () => {
        const berry = (x, y) =>
            C(x, y, 3.2, '#d82238', 1.45) +
            FC(x - 1, y - 1, 0.95, '#ff98a4', 0.8) +
            FC(x + 0.8, y + 1.8, 0.7, '#4a141c');
        return (
            P('M20 55 C9 54 7 42 13 37 C12 29 21 23 26 25 C31 19 41 21 43 27 C51 27 55 35 51 40 C56 47 52 54 44 55 Q32 58 20 55Z', '#286a34', 1.9) +
            C(21, 35, 7, '#347c3e', 1.5) +
            C(43, 35, 7, '#347c3e', 1.5) +
            C(32, 30, 8, '#3e8c48', 1.5) +
            C(27, 42, 6.5, '#32783c', 1.4) +
            C(37, 42, 6.5, '#32783c', 1.4) +
            // grappes d'airelles rouges brillantes
            berry(18, 41) +
            berry(22.5, 44.5) +
            berry(24, 34) +
            berry(29, 31) +
            berry(34.5, 33.5) +
            berry(32, 41) +
            berry(40, 36) +
            berry(45, 41) +
            berry(39, 44.5) +
            mound()
        );
    },

    // 21. Chicoutai : plante nordique à feuilles lobées plissées, fleurs blanches et baies ambre
    cloudberry: () => {
        const lobedLeaf = (x, y, s = 1, rot = 0) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M0 5 C-8 4 -10 -2 -5 -5 C-4 -10 4 -10 5 -5 C10 -2 8 4 0 5Z', '#4ca242', 1.65) +
            L('M0 4 L0 -6 M0 0 L-6 -2 M0 0 L6 -2', 0.9, '#2e6c28') +
            `</g>`;
        return (
            stem('M21 50 L19 29 M32 50 L32 21 M43 50 L45 29 M26 50 L25 38 M38 50 L39 38', '#468436', 2) +
            lobedLeaf(19, 42, 0.95, -18) +
            lobedLeaf(45, 42, 0.95, 18) +
            lobedLeaf(32, 39, 1.05, 0) +
            // deux fleurettes blanches nordiques
            tiareStar(24, 34, 3.2, 12) +
            tiareStar(40, 34, 3.2, -12) +
            // trois baies de chicoutai ambre-abricot lumineuses
            cloudDrupe(19, 27, 0.95) +
            cloudDrupe(45, 27, 0.95) +
            cloudDrupe(32, 19, 1.08) +
            mound()
        );
    },

    // 22. Thym : coussin méditerranéen aéré de rameaux boisés, feuilles sauge et fleurs mauves
    thyme: () => {
        const sprig = (x, y, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            L('M0 12 L0 -12', 1.4, '#7a583c') +
            [-7, -2, 3, 8]
                .map(
                    dy =>
                        E(-2.8, dy, 2.6, 1.5, '#68a666', -28, 0.55) +
                        E(2.8, dy, 2.6, 1.5, '#82be7e', 28, 0.55),
                )
                .join('') +
            C(0, -13, 2.5, '#e29ef0', 1) +
            FC(-1.8, -11.2, 1.5, '#f2c2fa') +
            FC(1.8, -11.2, 1.5, '#cf82e2') +
            `</g>`;
        return (
            P('M20 55 C10 53 10 43 15 40 C16 33 24 29 32 30 C40 29 48 33 49 40 C54 43 54 53 44 55 Q32 58 20 55Z', '#548c58', 1.85) +
            E(24, 41, 8, 6, '#649e66', -12, 0) +
            E(40, 41, 8, 6, '#649e66', 12, 0) +
            sprig(17, 36, -34) +
            sprig(25, 30, -14) +
            sprig(32, 28, 0) +
            sprig(39, 30, 14) +
            sprig(47, 36, 34) +
            mound()
        );
    },

    // 23. Potimarron : courges piriformes rouge-châtaigne, larges feuilles, vrilles et fleur d'or
    potimarron: () => {
        const gourd = (x, y, s = 1, rot = 0) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M0 -11 C5 -9 11 -3 11 4 C11 10 6 12 0 12 C-6 12 -11 10 -11 4 C-11 -3 -5 -9 0 -11Z', '#e45620', 1.9) +
            F('M3 -9 C9 -5 11 2 9 8 C7 11 3 12 0 11.5 C4 9 6 0 3 -9Z', '#b83810', 0.48) +
            L('M0 -10 Q-5 1 -4 11 M0 -10 Q5 1 4 11', 1.15, '#9e300e') +
            HL(-4.2, -1, 2.2, 4.2, 16, 0.48) +
            P('M-2.2 -10.5 Q0 -15 3 -14.5 Q1.5 -12.5 2 -10.5Z', '#7a9c3e', 1.4) +
            `</g>`;
        return (
            leaf(18, 36, 15, -138, '#3c8e34', 0.56) +
            leaf(46, 36, 15, -42, '#3c8e34', 0.56) +
            leaf(32, 32, 14, -90, '#4ea642', 0.54) +
            // vrilles et fleur dorée de courge
            L('M12 44 Q8 38 13 35 M52 44 Q56 38 51 35', 1.3, '#52a43c') +
            starFlowerSmall(32, 23) +
            mound() +
            gourd(23, 44, 0.88, -8) +
            gourd(40, 44, 0.96, 6)
        );
    },

    // 24. Fenouil : deux bulbes blancs-jade côtelés nichés en terre et panaches plumeux
    fennel: () => {
        const bulb = (x, y, s = 1, rot = 0) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            // feuillage plumeux aérien
            L('M-2 -9 L-9 -22 M-2 -9 L-3 -24 M2 -9 L3 -24 M2 -9 L9 -22 M-6 -16 L-12 -18 M6 -16 L12 -18 M0 -18 L-5 -21 M0 -18 L5 -21', 1.4, '#44a440') +
            L('M-4 -14 L-9 -14 M4 -14 L9 -14 M-2 -20 L-6 -24 M2 -20 L6 -24', 1.1, '#68c458') +
            // bulbe renflé nacré aux gaines superposées
            P('M-4 -10 L4 -10 C9 -4 10 5 6 10 C3 12 -3 12 -6 10 C-10 5 -9 -4 -4 -10Z', '#eef4e0', 1.9) +
            F('M1 -10 L4 -10 C8 -4 9 5 5.5 9.5 C3 11 0 11 -1 10.5 C3 7 4 -3 1 -10Z', '#b8d4a2', 0.55) +
            L('M-3.5 -8 Q-6 2 -3 10 M3.5 -8 Q6 2 3 10 M0 -9 L0 10', 1.1, '#7ea86e') +
            HL(-3.5, 0, 1.6, 3.8, 8, 0.65) +
            `</g>`;
        return mound() + bulb(23, 43, 0.88, -6) + bulb(41, 43, 0.94, 5);
    },

    // 25. Camomille : tapis de feuillage plumeux et 6 marguerites blanches à cœur bombé d'or
    chamomile: () =>
        stem('M17 50 Q16 38 15 30 M24 50 Q23 36 22 22 M32 50 L32 16 M40 50 Q41 36 42 22 M47 50 Q48 38 49 30 M32 50 Q31 40 32 33', '#4e9c3c', 1.8) +
        L('M20 46 L12 40 M23 42 L15 36 M44 46 L52 40 M41 42 L49 36 M28 45 L22 39 M36 45 L42 39', 1.4, '#5eb446') +
        daisy(15, 29, 4.4) +
        daisy(49, 29, 4.4) +
        daisy(22, 21, 4.8) +
        daisy(42, 21, 4.8) +
        daisy(32, 15, 5.4) +
        daisy(32, 32, 4.6) +
        mound(),

    // 26. Racine de lotus : bassin jade serein, grandes feuilles, fleur de lotus rosée et rhizome
    lotus: () =>
        // bassin calme bleu-jade bordé de terre
        E(32, 51, 25, 7, '#64462c', 0, 1.9) +
        E(32, 50, 22, 5.4, '#56b4c4', 0, 1.4) +
        L('M18 50 Q24 48.5 30 50 M36 51.5 Q42 50 47 51.5', 1, '#a8e6f0') +
        // grandes feuilles rondes flottantes / dressées
        stem('M20 49 L17 34 M44 49 L47 36 M32 49 L32 28', '#3c8e44', 2) +
        E(17, 34, 9.5, 5.2, '#429a48', -12, 1.8) +
        L('M17 34 L10 34 M17 34 L17 30 M17 34 L23 33', 0.9, '#286830') +
        E(47, 36, 9, 4.8, '#4ea854', 14, 1.8) +
        L('M47 36 L41 36 M47 36 L47 32 M47 36 L53 35', 0.9, '#286830') +
        // bouton rose fermé à droite
        P('M41 44 Q42 34 45 27 Q49 34 46 44Z', '#f486b0', 1.5) +
        // grande fleur de lotus sacrée multicouche
        P('M32 32 C22 30 16 23 19 16 C25 18 30 24 32 32Z', '#f27ca8', 1.6) +
        P('M32 32 C42 30 48 23 45 16 C39 18 34 24 32 32Z', '#f27ca8', 1.6) +
        P('M32 32 C24 27 22 17 26 11 C30 15 32 23 32 32Z', '#ffa8c8', 1.6) +
        P('M32 32 C40 27 42 17 38 11 C34 15 32 23 32 32Z', '#ffa8c8', 1.6) +
        P('M32 32 C28 24 28 14 32 9 C36 14 36 24 32 32Z', '#ffdce8', 1.7) +
        E(32, 26, 3.6, 2.2, '#f6c838', 0, 1.1) +
        // bout de rhizome perforé au premier plan
        E(26, 51, 5.2, 3.4, '#e8d4b4', -8, 1.5) +
        FC(24.5, 50.8, 0.8, '#8a6844') +
        FC(27, 50.4, 0.8, '#8a6844') +
        FC(26.2, 52.2, 0.8, '#8a6844'),

    // 27. Pousses de bambou : trio conique gainé d'écailles brun-olive et feuillage fin
    bambooShoot: () => {
        const shoot = (x, y, w, h, rot = 0) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P(`M${-w} 0 C${-w * 0.92} ${-h * 0.45} ${-w * 0.36} ${-h * 0.82} 0 ${-h} C${w * 0.36} ${-h * 0.82} ${w * 0.92} ${-h * 0.45} ${w} 0Z`, '#b88246', 1.9) +
            // pointe fraîche vert-lime
            F(`M${-w * 0.36} ${-h * 0.7} Q0 ${-h} ${w * 0.36} ${-h * 0.7} Q0 ${-h * 0.58} ${-w * 0.36} ${-h * 0.7}Z`, '#7ec048', 0.95) +
            // gaines superposées
            L(`M${-w * 0.82} ${-h * 0.25} Q0 ${-h * 0.42} ${w * 0.82} ${-h * 0.25} M${-w * 0.6} ${-h * 0.52} Q0 ${-h * 0.68} ${w * 0.6} ${-h * 0.52}`, 1.4, '#5a3a1c') +
            F(`M0 ${-h * 0.85} C${w * 0.4} ${-h * 0.6} ${w * 0.85} ${-h * 0.3} ${w * 0.95} 0 L0 0Z`, '#7a5226', 0.38) +
            `</g>`;
        return (
            // fines feuilles de bambou en arrière-plan
            leaf(21, 34, 15, -148, '#4ea43c', 0.24) +
            leaf(43, 34, 15, -32, '#4ea43c', 0.24) +
            leaf(27, 26, 13, -130, '#66be4c', 0.24) +
            leaf(37, 26, 13, -50, '#66be4c', 0.24) +
            shoot(20, 50, 6.2, 23, -12) +
            shoot(44, 50, 6.2, 22, 12) +
            shoot(32, 51, 8, 30, 0) +
            mound()
        );
    },

    // 28. Shiitake : rondin de chêne moussu portant 5 shiitakes châtains craquelés (donko)
    shiitake: () => {
        const cap = (x, y, rx, ry, rot = 0) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            R(-2.6, 0, 5.2, 8, 1.8, '#eee2cc', 1.6) +
            E(0, 1, rx * 0.85, ry * 0.45, '#e8d8be', 0, 1.3) +
            P(`M${-rx} 1 C${-rx} ${-ry * 1.3} ${rx} ${-ry * 1.3} ${rx} 1 Q0 ${ry * 0.35} ${-rx} 1Z`, '#7c4a26', 1.85) +
            F(`M0 ${-ry * 0.95} C${rx * 0.7} ${-ry * 0.85} ${rx} ${-ry * 0.1} ${rx * 0.95} 1 Q${rx * 0.4} ${ry * 0.2} 0 ${ry * 0.18}Z`, '#563016', 0.45) +
            // craquelure étoilée caractéristique (donko)
            L(`M${-rx * 0.3} ${-ry * 0.45} L${rx * 0.3} ${-ry * 0.2} M${-rx * 0.2} ${-ry * 0.15} L${rx * 0.22} ${-ry * 0.55}`, 1.25, '#f4e6cc') +
            `</g>`;
        return (
            // rondin de chêne couché et touches de mousse
            P('M10 47 Q32 42 54 47 L52 54 Q32 58 12 54Z', '#6a4426', 1.9) +
            E(11, 50.5, 3.2, 4, '#a67a4e', 0, 1.6) +
            E(22, 46, 5.5, 2.2, '#5aa242', -6, 1.1) +
            E(43, 46.5, 5, 2, '#5aa242', 8, 1.1) +
            cap(19, 37, 8.6, 6.2, -12) +
            cap(45, 37, 8.6, 6.2, 12) +
            cap(26, 29, 8.2, 5.8, -6) +
            cap(38, 30, 8.2, 5.8, 8) +
            cap(32, 39, 9.6, 6.8, 0) +
            mound()
        );
    },

    // 29. Pak choï : deux rosettes sculpturales à côtes blanc nacré et feuilles cuillères émeraude
    bokChoy: () => {
        const rosette = (x, y, s = 1, rot = 0) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            // feuilles externes émeraude en cuillère
            P('M-5 0 Q-14 -12 -12 -22 Q-4 -25 -1 -12Z', '#2d7e36', 1.75) +
            P('M5 0 Q14 -12 12 -22 Q4 -25 1 -12Z', '#2d7e36', 1.75) +
            P('M-3 -2 Q-8 -16 -5 -26 Q0 -28 0 -14Z', '#3f9c46', 1.75) +
            P('M3 -2 Q8 -16 5 -26 Q0 -28 0 -14Z', '#3f9c46', 1.75) +
            P('M-2 -4 Q0 -18 0 -27 Q4 -18 2 -4Z', '#54b654', 1.65) +
            // côtes charnues blanc porcelaine
            P('M-8 3 C-9 -4 -5 -12 0 -12 C5 -12 9 -4 8 3 C5 7 -5 7 -8 3Z', '#f4f8ec', 1.85) +
            F('M2 -11 C6 -9 8 -3 7.5 3 C5 6 2 6.5 0 6 C3 3 4 -4 2 -11Z', '#cfe0c4', 0.55) +
            L('M-4 4 Q-5 -4 -2 -10 M4 4 Q5 -4 2 -10 M0 5 L0 -11', 1.15, '#a2be94') +
            HL(-3, -2, 1.4, 3.6, 8, 0.72) +
            `</g>`;
        return mound() + rosette(22, 46, 0.88, -10) + rosette(41, 46, 0.94, 8);
    },
});

// Petite fleur dorée de courge pour potimarron
function starFlowerSmall(x, y) {
    return (
        `<g transform="translate(${x} ${y})">` +
        [0, 72, 144, 216, 288]
            .map(a => `<g transform="rotate(${a})">${E(0, -3.2, 1.6, 3, '#ffd230', 0, 1)}</g>`)
            .join('') +
        FC(0, 0, 1.6, '#e88818') +
        `</g>`
    );
}
