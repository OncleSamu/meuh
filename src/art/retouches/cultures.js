// Refonte des 32 cultures au champ les plus simples ou anciennes (potager, grimpantes, aromatiques, tropiques).
import { C, E, F, FC, FE, HL, L, P, R, leaf, mound, readyExtra, stem } from '../kit.js';

// --- Petites aides botaniques partagées ---
const blossom = (x, y, petal = '#fffaf0', core = '#f4c430', r = 2.1) =>
    C(x - r * 0.9, y, r, petal, 1.1) +
    C(x + r * 0.9, y, r, petal, 1.1) +
    C(x, y - r * 0.9, r, petal, 1.1) +
    C(x, y + r * 0.9, r, petal, 1.1) +
    FC(x, y, r * 0.65, core);

const melonStripe = (x, y, rx, ry) =>
    E(x, y, rx, ry, '#3c9430', 0, 2) +
    F(`M${x - rx * 0.65} ${y + ry * 0.25} Q${x} ${y + ry * 0.95} ${x + rx * 0.72} ${y + ry * 0.2} Q${x + rx * 0.85} ${y + ry * 0.75} ${x} ${y + ry * 0.98} Q${x - rx * 0.75} ${y + ry * 0.78} ${x - rx * 0.65} ${y + ry * 0.25}Z`, '#235e1c', 0.45) +
    [-0.55, -0.18, 0.18, 0.55]
        .map(k => L(`M${x + k * rx} ${y - ry * 0.92} Q${x + k * rx * 1.24} ${y} ${x + k * rx} ${y + ry * 0.92}`, 2, '#1f5a1a'))
        .join('') +
    E(x, y, rx, ry, 'none', 0, 2) +
    HL(x - rx * 0.42, y - ry * 0.4, rx * 0.26, ry * 0.18, -18, 0.42);

const squashLeaf = (x, y, s = 1, rot = 0, c = '#4da03a') =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M0 6 C-11 4 -12 -6 -5 -9 C-3 -14 3 -14 5 -9 C12 -6 11 4 0 6Z', c, 1.8) +
    L('M0 5 L0 -8 M0 -1 L-5 -5 M0 -1 L5 -5', 1.1, '#2c6822') +
    `</g>`;

const peaPod = (x, y, rot, s = 1, c = '#6ec642') =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M-2 -9 Q-5.5 0 -1.5 9 Q2.5 11 4 6 Q5.5 -2 2 -9 Q0 -11 -2 -9Z', c, 1.7) +
    FC(0, -4.5, 1.6, '#b8ec8a', 0.9) +
    FC(0.6, 0.5, 1.7, '#b8ec8a', 0.9) +
    FC(0.2, 5.2, 1.5, '#b8ec8a', 0.9) +
    `</g>`;

const soyPod = (x, y, rot, s = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M-2 -7.5 C-5 -4 -4.5 -1 -3 1 C-4.5 3 -4 6.5 -0.5 8 C3 7.5 4.2 4 3 1 C4.2 -1.5 4 -5 1 -7.5Z', '#78be44', 1.6) +
    FC(0, -3.6, 1.6, '#b2e478', 0.85) +
    FC(0.2, 2.8, 1.7, '#b2e478', 0.85) +
    `</g>`;

const hopCone = (x, y, rot = 0, s = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M0 -7 C4.5 -5 5.5 1 0 7.5 C-5.5 1 -4.5 -5 0 -7Z', '#a4d454', 1.6) +
    L('M-3.5 -2 Q0 0.5 3.5 -2 M-3.8 1.5 Q0 4 3.8 1.5 M-2.2 4.5 Q0 6 2.2 4.5', 1, '#5d8a24') +
    HL(-1.4, -2.5, 1.1, 2.2, 10, 0.45) +
    `</g>`;

const crocus = (x, y, rot = 0, s = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M0 10 Q-1 5 0 0', 'none', 1.8) +
    L('M0 10 L0 1', 2, '#629e40') +
    P('M0 2 C-8 -1 -10 -10 -4 -12 C-1 -8 -1 -3 0 2Z', '#9a68d8', 1.6) +
    P('M0 2 C8 -1 10 -10 4 -12 C1 -8 1 -3 0 2Z', '#9a68d8', 1.6) +
    P('M0 2 C-4 -4 -4 -12 0 -14 C4 -12 4 -4 0 2Z', '#b88cf0', 1.6) +
    // trois stigmates rouge-orangé de safran qui retombent
    L('M0 -2 Q-4 -9 -6 -12 M0 -2 Q0 -10 0 -14 M0 -2 Q4 -9 6 -12', 1.3, '#e83820') +
    `</g>`;

const cacaoPod = (x, y, rot, col, hi) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    P('M0 -7.5 C5 -6.5 6.5 1 0 8.5 C-6.5 1 -5 -6.5 0 -7.5Z', col, 1.7) +
    L('M0 -6.5 L0 7.5 M-2.6 -5 Q-3.8 1 -1.8 6.5 M2.6 -5 Q3.8 1 1.8 6.5', 0.9, 'rgba(58,38,24,.45)') +
    HL(-1.8, -2, 1, 2.8, 12, 0.45) +
    FC(-1.5, -2.5, 0.9, hi, 0.5) +
    `</g>`;

const radishBulb = (x, y, r, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    C(0, 0, r, '#e23650', 1.9) +
    F(`M${-r * 0.72} ${r * 0.35} Q0 ${r * 1.12} ${r * 0.72} ${r * 0.35} Q0 ${r * 0.65} ${-r * 0.72} ${r * 0.35}Z`, '#fff6f2', 0.95) +
    HL(-r * 0.34, -r * 0.34, r * 0.28, r * 0.18, -25, 0.55) +
    `</g>`;

const onionBulb = (x, y, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M0 -11 C9 -7 12 4 0 11 C-12 4 -9 -7 0 -11Z', '#e4a846', 2) +
    F('M2 -9 C9 -5 10 4 0 10 C4 4 5 -4 2 -9Z', '#c27c24', 0.52) +
    L('M0 -9 L0 9.5 M-4.5 -5.5 Q-6.5 1.5 -3.5 8 M4.5 -5.5 Q6.5 1.5 3.5 8', 1.1, '#a6681c') +
    HL(-3.6, -2.5, 1.8, 3.6, 16, 0.5) +
    `</g>`;

const turnipBulb = (x, y, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    C(0, 0, 8.2, '#f7f1e6', 2) +
    F('M-7.8 -1.5 C-6 -8 6 -8 7.8 -1.5 Q0 2 -7.8 -1.5Z', '#b85ca8', 0.92) +
    F('M2.5 -6 C7 -3 7.5 4 0 7.8 C3.5 4 4.5 -1 2.5 -6Z', '#d6c6b2', 0.45) +
    HL(-3, -3.5, 2, 1.2, -25, 0.55) +
    `</g>`;

const butternutSquash = (x, y, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M-4 -11 C-4.5 -4 -9 1 -8.5 7 C-8 12 -4 13.5 0 13.5 C4 13.5 8 12 8.5 7 C9 1 4.5 -4 4 -11 Q0 -13 -4 -11Z', '#f2b86e', 1.9) +
    F('M2 -10 C3 -3 7 2 7 7 C6.8 11 3.5 12.8 0 12.8 C3.5 10.5 4.2 4 2 -10Z', '#d48d3a', 0.55) +
    L('M0 -11 L0 -15', 2.2, '#6b7e34') +
    HL(-3, 4, 1.8, 4.2, -10, 0.48) +
    `</g>`;

const peanutPod = (x, y, rot = 0, s = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M-8 0 C-8 -4.5 -3.5 -5 -1 -3 C1 -5 8 -4.5 8 0 C8 4.5 1 5 -1 3 C-3.5 5 -8 4.5 -8 0Z', '#dfb476', 1.7) +
    L('M-5 -2.5 L-5 2.5 M-1 -2.2 L-1 2.2 M3.5 -2.5 L3.5 2.5 M-6.5 0 L6.5 0', 0.8, '#9e6f38') +
    HL(-4.2, -1.6, 1.8, 0.9, -10, 0.45) +
    `</g>`;

const carrotRoot = (x, y, rot = 0, s = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M-6.5 -10 Q0 -14 6.5 -10 Q4.5 2 0.8 12 Q0 14 -0.8 12 Q-4.5 2 -6.5 -10Z', '#f28222', 1.9) +
    F('M1.5 -11 Q5.5 -10 5.5 -9 Q3.5 2 0.5 11.5 Q2 1 1.5 -11Z', '#cc5e10', 0.55) +
    L('M-3.8 -5 L0 -5 M1 -1 L3.6 -1 M-2.5 3.5 L0.5 3.5', 1.2, '#9e440c') +
    HL(-2.6, -5, 1.3, 3.6, 12, 0.48) +
    `</g>`;

const endiveChicon = (x, y, rot = 0, s = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M0 -13 C5.5 -6 7 4 4.5 11 Q0 13 -4.5 11 C-7 4 -5.5 -6 0 -13Z', '#f7f0d6', 1.8) +
    F('M0 -12.5 C3.2 -7 4 -1 2.5 3 Q0 0 -2.5 3 C-4 -1 -3.2 -7 0 -12.5Z', '#dce674', 0.85) +
    L('M0 -10 L0 10 M-3 -2 Q-4 4 -2.2 10 M3 -2 Q4 4 2.2 10', 0.9, '#c8ba88') +
    `</g>`;

Object.assign(readyExtra, {
    // 1. Carottes : trio de carottes orangées sortant d'une butte avec fanes plumeuses
    carrot: () =>
        leaf(20, 35, 16, -132, '#489832', 0.24) +
        leaf(20, 35, 17, -96, '#64bc42', 0.22) +
        leaf(44, 36, 16, -84, '#64bc42', 0.22) +
        leaf(44, 36, 16, -48, '#489832', 0.24) +
        leaf(32, 30, 19, -118, '#4fa236', 0.24) +
        leaf(32, 30, 21, -90, '#78cc50', 0.22) +
        leaf(32, 30, 19, -62, '#4fa236', 0.24) +
        carrotRoot(21, 46, -16, 0.88) +
        carrotRoot(43, 47, 16, 0.86) +
        carrotRoot(32, 43, 0, 1.05) +
        mound(),

    // 2. Radis : trio de radis rouges à bout blanc sous une rosette bien fournie
    radish: () =>
        leaf(20, 44, 15, -142, '#489832', 0.36) +
        leaf(44, 44, 15, -38, '#489832', 0.36) +
        leaf(32, 40, 18, -120, '#5eb43c', 0.34) +
        leaf(32, 40, 19, -90, '#7ed254', 0.32) +
        leaf(32, 40, 18, -60, '#5eb43c', 0.34) +
        radishBulb(20, 48, 6.8, -14) +
        radishBulb(44, 48, 6.6, 14) +
        radishBulb(32, 46, 8, 0) +
        mound(),

    // 3. Salade laitue : belle rosette frisée multi-étages au cœur tendre doré
    lettuce: () =>
        mound() +
        // feuilles externes largement festonnées
        P(
            'M9 47 C7 41 11 35 16 35 C15 29 21 25 27 28 C30 23 36 23 38 28 C44 25 50 29 49 35 C54 35 58 41 55 47 C52 53 42 54 32 52 C22 54 12 53 9 47Z',
            '#4ba036',
            2,
        ) +
        F('M12 47 C20 53 44 53 52 47 C54 43 51 39 47 39 C46 46 39 49 32 48 C24 49 17 46 12 47Z', '#2f7222', 0.45) +
        // couronne intermédiaire ondulée vert frais
        P(
            'M15 46 C13 40 17 35 22 36 C23 30 29 28 32 32 C35 28 41 30 42 36 C47 35 51 40 49 46 C45 50 38 50 32 48 C26 50 19 50 15 46Z',
            '#7ed452',
            1.8,
        ) +
        // cœur croquant beurre-citron
        P('M23 44 C21 39 25 34 29 36 C31 33 34 33 36 36 C40 34 43 39 41 44 C38 47 26 47 23 44Z', '#cff28e', 1.6) +
        L('M32 50 L32 39 M26 47 Q24 42 20 40 M38 47 Q40 42 44 40', 1.1, '#428a2c') +
        HL(28, 39, 3.2, 1.6, -15, 0.55),

    // 4. Oignons : 3 bulbes cuivrés avec longues tiges tubulaires vertes
    onion: () =>
        leaf(21, 44, 24, -108, '#4c9c38', 0.11) +
        leaf(32, 40, 29, -92, '#62b646', 0.11) +
        leaf(32, 40, 27, -76, '#84d060', 0.11) +
        leaf(43, 44, 23, -72, '#4c9c38', 0.11) +
        onionBulb(20, 48, 0.78, -12) +
        onionBulb(44, 49, 0.74, 14) +
        onionBulb(32, 45, 0.96, 0) +
        mound(),

    // 5. Chou : grosse pomme bleu-vert nichée dans ses larges feuilles externes nervurées
    cabbage: () =>
        mound() +
        // grandes feuilles externes épanouies
        P('M9 48 C6 36 14 28 23 32 L26 52 Q16 54 9 48Z', '#5a9e74', 2) +
        P('M55 48 C58 36 50 28 41 32 L38 52 Q48 54 55 48Z', '#5a9e74', 2) +
        P('M18 33 C20 22 44 22 46 33 L42 48 L22 48Z', '#78ba90', 2) +
        // pomme ronde centrale tendre
        C(32, 42, 12.2, '#b4e0bc', 2.1) +
        F('M22 45 C26 52 38 52 42 45 C44 40 42 34 38 32 C40 39 36 45 22 45Z', '#76b488', 0.55) +
        L('M32 53 L32 34 M32 45 Q25 41 22 36 M32 45 Q39 41 42 36', 1.3, '#5c9470') +
        HL(27, 36, 3.8, 2, -22, 0.55),

    // 6. Pastèque : grosse pastèque rayée + petite pastèque sur tiges vrillées et fleur jaune
    watermelon: () =>
        mound() +
        L('M6 54 Q18 42 32 48 Q46 54 58 44', 2.4, '#367828') +
        L('M12 42 Q8 38 12 35 Q15 37 13 40 M52 40 Q56 36 52 33', 1.2, '#4a9836') +
        squashLeaf(14, 46, 0.85, -35, '#4c9e38') +
        squashLeaf(50, 44, 0.85, 35, '#5cb244') +
        squashLeaf(32, 34, 0.9, 0, '#449232') +
        melonStripe(46, 48, 8.5, 6.2) +
        melonStripe(28, 46, 15.5, 11) +
        blossom(16, 36, '#ffd844', '#e08618', 1.8),

    // 7. Betterave sucrière : deux gros bulbes crème à collet rose-vert et grandes feuilles nervurées
    beet: () =>
        leaf(24, 42, 22, -138, '#3f8c30', 0.36) +
        leaf(24, 42, 23, -102, '#5cb440', 0.34) +
        leaf(40, 42, 23, -78, '#5cb440', 0.34) +
        leaf(40, 42, 22, -42, '#3f8c30', 0.36) +
        leaf(32, 38, 22, -90, '#78cc54', 0.34) +
        L('M24 44 L18 32 M32 42 L32 26 M40 44 L46 32', 1.5, '#c85a68') +
        // deux grosses betteraves ivoire
        E(41, 48, 8, 6.8, '#ece0cc', 10, 2) +
        E(25, 47, 9.5, 7.6, '#f6ecdc', -8, 2) +
        F('M17 48 Q25 54 33 48 Q26 51 17 48Z', '#d4c2a6', 0.65) +
        HL(21, 44, 2.6, 1.4, -20, 0.6) +
        mound(),

    // 8. Ail : deux têtes d'ail blanches lobées avec longues feuilles rubanées bleu-vert
    garlic: () =>
        leaf(24, 44, 26, -112, '#6ea25a', 0.12) +
        leaf(28, 42, 28, -96, '#8cc072', 0.12) +
        leaf(36, 42, 28, -84, '#8cc072', 0.12) +
        leaf(40, 44, 26, -68, '#6ea25a', 0.12) +
        P('M39 36 Q41 42 46 44 Q51 48 48 54 Q43 57 38 56 Q33 54 34 47 Q37 42 39 36Z', '#efe8dc', 1.9) +
        L('M39 39 Q38 48 39 55 M43 43 Q45 49 43 55', 1, '#c4b49a') +
        P('M25 32 Q28 39 34 42 Q40 47 36 55 Q30 58 24 57 Q17 55 15 48 Q16 42 21 39 Q23 36 25 32Z', '#fbf6ee', 2) +
        L('M25 36 Q22 46 25 56 M20 42 Q18 49 21 55 M30 42 Q33 49 30 55', 1.1, '#c8b89c') +
        HL(21, 44, 2, 3.6, 14, 0.65) +
        mound(),

    // 9. Courgette : plant étalé à grandes feuilles, deux courgettes courbes nervurées et fleurs d'or
    zucchini: () =>
        mound() +
        squashLeaf(16, 44, 1.05, -40, '#3e8e2e') +
        squashLeaf(48, 44, 1.05, 40, '#3e8e2e') +
        squashLeaf(32, 36, 1.1, 0, '#56ac3e') +
        // courgette gauche courbe
        `<g transform="translate(23 48) rotate(-22)">` +
        P('M-13 -4 Q0 -7 13 -3 Q15 2 12 5 Q0 7 -13 4 Q-16 0 -13 -4Z', '#2f7a28', 1.9) +
        L('M-10 -1 Q0 -3 10 -1 M-9 2.5 Q0 4 9 2', 1.1, '#78c456') +
        R(11, -2.5, 4.5, 5, 1.5, '#789e44', 1.4) +
        HL(-4, -2.5, 4.5, 1, -4, 0.4) +
        `</g>` +
        // courgette droite
        `<g transform="translate(42 50) rotate(20)">` +
        P('M-12 -3.5 Q0 -6 12 -3 Q14 2 11 4.5 Q0 6.5 -12 3.5 Q-14 0 -12 -3.5Z', '#3c8e30', 1.9) +
        L('M-9 -1 Q0 -2.5 9 -1 M-8 2 Q0 3.5 8 1.8', 1, '#8ad464') +
        R(-14.5, -2.2, 4, 4.4, 1.4, '#789e44', 1.4) +
        HL(2, -2, 4, 0.9, 4, 0.4) +
        `</g>` +
        blossom(24, 30, '#ffd438', '#e08018', 2.2) +
        blossom(42, 32, '#ffd438', '#e08018', 1.9),

    // 10. Citrouille : belle citrouille côtelée + mini citrouille sur vrilles et grandes feuilles
    pumpkin: () =>
        mound() +
        L('M8 55 Q18 46 32 50 Q46 54 57 47', 2.2, '#3d7e2a') +
        squashLeaf(14, 46, 0.95, -35, '#4a9836') +
        squashLeaf(50, 44, 0.9, 35, '#58aa40') +
        // petite citrouille secondaire à droite
        E(48, 49, 7.5, 6, '#e8781e', 0, 1.8) +
        L('M48 43 L48 55', 1.2, '#9e440c') +
        L('M48 43 Q49 39 51 38', 1.8, '#6a822a') +
        // grande citrouille principale
        P('M29 31 C41 27 51 34 50 45 C49 55 39 58 29 56 C19 58 9 55 8 45 C7 34 17 27 29 31Z', '#f08620', 2.1) +
        F('M36 30 C45 31 50 38 49 45 C48 53 40 56 32 55 C39 50 41 38 36 30Z', '#cc5c10', 0.48) +
        L('M29 31 Q26 43 29 56 M20 31 Q13 43 18 56 M38 31 Q45 43 40 56', 1.7, '#7c340a') +
        HL(17, 40, 2.8, 6.2, 12, 0.45) +
        P('M26 31 L27 22 L33 21 L32 31Z', '#6e842c', 1.8) +
        L('M33 23 Q40 18 43 22', 1.8, '#4a882c'),

    // 11. Safran : touffe d'herbes fines et trois crocus violets à stigmates rouge vif
    saffron: () =>
        mound() +
        [-126, -110, -96, -84, -70, -54]
            .map((a, k) => leaf(32 + (k - 2.5) * 3, 55, 22 + (k % 2) * 5, a, k % 2 ? '#4c9638' : '#64b448', 0.08))
            .join('') +
        crocus(20, 39, -14, 0.92) +
        crocus(44, 39, 14, 0.92) +
        crocus(32, 33, 0, 1.05),

    // 12. Ananas : rosette de feuilles-épées arquées autour d'un ananas doré quadrillé
    pineapple: () =>
        mound() +
        [-168, -146, -124, -56, -34, -12]
            .map((a, k) => leaf(32, 54, 24 + (k % 2) * 4, a, k % 2 ? '#3e8438' : '#56a046', 0.15))
            .join('') +
        // couronne d'ananas en haut
        [-130, -110, -90, -70, -50].map((a, k) => leaf(32, 26, 13 + (k === 2 ? 4 : 0), a, k % 2 ? '#4ca43e' : '#6ec24e', 0.22)).join('') +
        // corps de l'ananas doré à écailles losangées
        E(32, 41, 11.5, 14, '#eba028', 0, 2.1) +
        F('M35 28 A11.5 14 0 0 1 33 54 Q39 43 35 28Z', '#c47214', 0.5) +
        L('M23 36 L39 48 M25 31 L42 43 M22 43 L35 53 M41 36 L25 48 M39 31 L22 43 M42 43 L29 53', 1.1, '#9e5410') +
        HL(26.5, 35, 2.4, 4.8, 12, 0.45) +
        leaf(24, 55, 16, -152, '#62b24c', 0.16) +
        leaf(40, 55, 16, -28, '#62b24c', 0.16),

    // 13. Soja : buisson de soja à feuilles trifoliées et gousses d'edamame charnues
    soy: () =>
        mound() +
        stem('M32 56 L32 22 M32 45 L18 32 M32 42 L46 30', '#4f8c30', 2.2) +
        leaf(18, 32, 12, -150, '#4a9836', 0.48) +
        leaf(18, 32, 11, -100, '#66b848', 0.48) +
        leaf(46, 30, 12, -30, '#4a9836', 0.48) +
        leaf(46, 30, 11, -80, '#66b848', 0.48) +
        leaf(32, 22, 12, -120, '#58aa3e', 0.48) +
        leaf(32, 22, 12, -60, '#78c854', 0.48) +
        soyPod(21, 44, -22, 0.95) +
        soyPod(43, 43, 24, 0.95) +
        soyPod(28, 33, -12, 0.95) +
        soyPod(38, 35, 16, 0.95) +
        soyPod(32, 47, 4, 0.92),

    // 14. Thé : buisson de théier taillé en terrasse, feuillage sombre vernissé et jeunes pousses vert tendre
    tea: () =>
        mound() +
        // base ligneuse + masse feuillue dense en coussin
        R(29, 46, 6, 10, 1.5, '#6b4728', 1.8) +
        P('M10 47 C7 35 15 24 26 24 C29 19 36 19 39 24 C49 24 57 35 54 47 C50 53 41 53 32 51 C23 53 14 53 10 47Z', '#2f7e3e', 2.1) +
        F('M12 46 C20 52 44 52 52 46 C54 39 50 31 45 28 C46 38 40 44 32 44 C23 44 16 43 12 46Z', '#1e582a', 0.58) +
        FE(24, 31, 8.5, 4.8, '#449e4c', 0.65, -12) +
        FE(40, 32, 7.5, 4.2, '#449e4c', 0.55, 12) +
        // jeunes bourgeons / pousses vert chartreuse au sommet (récolte du thé)
        leaf(20, 29, 10, -125, '#8ce05a', 0.42) +
        leaf(32, 24, 11, -90, '#9ee868', 0.42) +
        leaf(44, 29, 10, -55, '#8ce05a', 0.42) +
        leaf(27, 36, 9, -110, '#7cd250', 0.4) +
        leaf(38, 36, 9, -70, '#7cd250', 0.4) +
        blossom(47, 41, '#fffaf0', '#f4c848', 1.6),

    // 15. Myrtilles : arbrisseau de sous-bois ramifié couvert de grappes bleu-indigo pruinées
    blueberry: () => {
        const bb = (x, y, r = 3) => C(x, y, r, '#364ca0', 1.5) + FC(x - r * 0.32, y - r * 0.32, r * 0.4, '#8aa8f0', 0.8);
        return (
            mound() +
            L('M32 56 L32 38 M32 48 L20 34 M32 46 L44 34', 2.4, '#6b4728') +
            P('M12 45 C8 34 15 23 26 24 C29 17 37 17 40 24 C50 23 56 34 52 45 C48 51 40 51 32 49 C24 51 16 51 12 45Z', '#3c8634', 2.1) +
            F('M14 45 C22 50 42 50 50 45 C52 38 48 31 44 28 C44 37 39 43 32 43 C24 43 18 42 14 45Z', '#265c22', 0.52) +
            FE(24, 29, 7.5, 4.5, '#5ca848', 0.65, -14) +
            // grappes généreuses de myrtilles pruinées
            bb(20, 38) +
            bb(25, 41, 2.8) +
            bb(23, 35, 2.6) +
            bb(33, 27, 3.1) +
            bb(37, 30, 2.7) +
            bb(44, 37) +
            bb(40, 41, 2.8) +
            bb(31, 43, 3) +
            bb(36, 45, 2.6)
        );
    },

    // 16. Houblon : deux mâts de bois enlacés de lianes feuillues et cônes vert tendre
    hop: () =>
        mound() +
        // deux perches de houblonnière et traverse
        R(19, 10, 4, 47, 1.2, '#8a5c32', 1.8) +
        R(41, 10, 4, 47, 1.2, '#8a5c32', 1.8) +
        L('M17 14 L47 14', 2.2, '#754b26') +
        // lianes qui s'enroulent
        L('M21 55 Q13 44 23 34 Q31 24 19 15 M43 55 Q51 44 41 34 Q33 24 45 15', 2.4, '#448c2e') +
        squashLeaf(16, 39, 0.72, -30, '#4ca038') +
        squashLeaf(48, 39, 0.72, 30, '#4ca038') +
        squashLeaf(28, 26, 0.7, -15, '#5eb444') +
        squashLeaf(36, 26, 0.7, 15, '#5eb444') +
        squashLeaf(22, 16, 0.68, -25, '#4ca038') +
        squashLeaf(42, 16, 0.68, 25, '#4ca038') +
        hopCone(16, 28, -12, 0.95) +
        hopCone(26, 39, 10, 0.95) +
        hopCone(48, 28, 12, 0.95) +
        hopCone(38, 40, -10, 0.95) +
        hopCone(32, 19, 0, 0.92),

    // 17. Cacao : cacaoyer trapu à grandes feuilles tropicales et cabosses côtelées sur le tronc
    cacao: () =>
        mound() +
        // tronc ligneux robuste et branches hautes
        P('M27 56 Q29 44 29.5 28 L34.5 28 Q35 44 37 56Z', '#784c28', 2) +
        F('M32.5 29 L34.5 29 L36.5 55.5 L33.5 55.5Z', '#523218', 0.65) +
        // couronne de grandes feuilles tropicales
        leaf(32, 28, 22, -155, '#32782a', 0.36) +
        leaf(32, 28, 22, -25, '#32782a', 0.36) +
        leaf(32, 25, 20, -120, '#4ca23c', 0.36) +
        leaf(32, 25, 20, -60, '#4ca23c', 0.36) +
        leaf(32, 24, 18, -90, '#68be4e', 0.36) +
        // cabosses colorées poussant directement sur le tronc (cauliflorie !)
        cacaoPod(24, 37, 22, '#e89624', '#ffd870') +
        cacaoPod(40, 39, -20, '#c8422c', '#ff9880') +
        cacaoPod(26, 48, 16, '#d45a28', '#ffb078') +
        cacaoPod(38, 49, -16, '#eab22c', '#fff098'),

    // 18. Génépi : coussin alpin argenté aux petites têtes florales dorées
    genepi: () => {
        const head = (x, y, s = 1) =>
            C(x, y, 2.6 * s, '#f2c836', 1.2) + FC(x - 0.8 * s, y - 0.8 * s, 0.9 * s, '#fff29c', 0.85);
        return (
            mound() +
            // coussin argenté-sauge
            P('M14 53 C12 42 20 35 32 37 C44 35 52 42 50 53 C43 56 21 56 14 53Z', '#88a88e', 1.9) +
            F('M17 52 C25 56 39 56 47 52 C49 47 46 42 41 41 C41 47 36 50 32 50 C25 50 20 49 17 52Z', '#5e7e66', 0.52) +
            [-148, -124, -104, -76, -56, -32]
                .map((a, k) => leaf(32 + (k - 2.5) * 4, 50, 14 + (k % 2) * 3, a, k % 2 ? '#a8c6aa' : '#8cb094', 0.22))
                .join('') +
            // tiges alpines dressées portant les capitules dorés
            L('M22 44 Q18 32 19 23 M28 42 Q26 28 27 18 M36 42 Q38 28 37 19 M42 44 Q46 32 45 24 M32 40 L32 15', 1.6, '#769a7c') +
            head(19, 22, 0.95) +
            head(27, 17, 1) +
            head(32, 14, 1.1) +
            head(37, 18, 1) +
            head(45, 23, 0.95) +
            head(23, 29, 0.8) +
            head(41, 29, 0.8)
        );
    },

    // 19. Vanille : liane d'orchidée grimpant sur tuteur, fleur crème et gousses noires pendantes
    vanilla: () =>
        mound() +
        // tuteur en bois
        R(29, 12, 6, 45, 1.5, '#8a5c32', 1.9) +
        L('M33.5 14 L33.5 55', 1.3, '#5e3b1c') +
        // liane charnue qui s'enroule autour du tuteur
        L('M29 55 Q20 46 35 38 Q44 30 27 22 Q22 16 34 12', 2.6, '#4c9c3a') +
        leaf(26, 46, 13, -155, '#469634', 0.36) +
        leaf(37, 39, 13, -25, '#5cb244', 0.36) +
        leaf(26, 28, 13, -150, '#5cb244', 0.36) +
        leaf(37, 20, 12, -30, '#469634', 0.36) +
        // grappes de longues gousses brunes pendantes
        L('M25 32 Q19 40 20 49 M27 33 Q23 41 24 50 M38 26 Q44 34 43 44 M40 27 Q47 35 46 43', 2.8, '#3a2214') +
        L('M25 32 Q19 40 20 49 M38 26 Q44 34 43 44', 1.1, '#7a4a2a') +
        // fleur d'orchidée vanille jaune crème au sommet
        blossom(32, 16, '#fff4b8', '#f0a828', 2.8) +
        E(32, 18.5, 2.2, 2.8, '#f6d468', 0, 1.1),

    // 20. Fruit de la passion : treille en bois garnie de lianes, passiflore et 4 fruits pourpres
    passionFruit: () => {
        const pf = (x, y) => C(x, y, 5.2, '#6a2858', 1.8) + F(`M${x + 1} ${y - 4.2} A5.2 5.2 0 0 1 ${x - 1} ${y + 4.8} Q${x + 3.5} ${y + 1.5} ${x + 1} ${y - 4.2}Z`, '#421438', 0.55) + HL(x - 2, y - 2, 1.6, 1, -25, 0.55);
        return (
            mound() +
            // treille en bois
            R(14, 15, 4, 42, 1.2, '#8a5c32', 1.8) +
            R(46, 15, 4, 42, 1.2, '#8a5c32', 1.8) +
            R(11, 14, 42, 3.8, 1.3, '#a06c3c', 1.8) +
            L('M16 32 L48 32', 1.6, '#754b26') +
            // masse de lianes vert brillant
            P('M12 29 C10 17 20 12 32 14 C44 12 54 17 52 29 C50 37 41 37 32 35 C23 37 14 37 12 29Z', '#429638', 2) +
            F('M14 29 C22 35 42 35 50 29 C50 23 47 19 42 18 C43 25 38 29 32 29 C24 29 18 28 14 29Z', '#2a6824', 0.5) +
            leaf(18, 42, 11, -130, '#4ca23e', 0.42) +
            leaf(46, 42, 11, -50, '#4ca23e', 0.42) +
            // passiflore exotique blanche et violette
            blossom(32, 20, '#fffaf4', '#8e44b8', 2.4) +
            FC(32, 20, 1.1, '#f4c838') +
            // 4 fruits de la passion brillants
            pf(20, 32) +
            pf(44, 32) +
            pf(27, 41) +
            pf(38, 41)
        );
    },

    // 21. Haricots verts : tipi de rames en bois couvert de feuilles, fleurs blanches et gousses fines
    greenBean: () => {
        const gb = (x, y, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            L('M0 -7 Q2 0 -1 7.5', 4.4, '#3a2618') +
            L('M0 -7 Q2 0 -1 7.5', 2.6, '#62b83e') +
            L('M-0.4 -5 Q1 0 -0.8 5', 0.9, '#9ce46e') +
            `</g>`;
        return (
            mound() +
            // tipi de 3 rames en bois croisées au sommet
            L('M15 56 L32 10 M49 56 L32 10 M32 56 L32 10', 3.4, '#6e4624') +
            L('M15 56 L32 10 M49 56 L32 10 M32 56 L32 10', 1.6, '#a47040') +
            // feuillage grimpant généreux
            squashLeaf(23, 43, 0.78, -30, '#469834') +
            squashLeaf(41, 43, 0.78, 30, '#469834') +
            squashLeaf(25, 29, 0.72, -25, '#5cb242') +
            squashLeaf(39, 29, 0.72, 25, '#5cb242') +
            squashLeaf(32, 19, 0.68, 0, '#6ec450') +
            // gousses de haricots verts suspendues
            gb(19, 37, 14) +
            gb(25, 45, -8) +
            gb(39, 45, 10) +
            gb(45, 37, -14) +
            gb(32, 34, 4) +
            blossom(28, 22, '#fffaf0', '#f4c848', 1.6) +
            blossom(38, 26, '#fffaf0', '#f4c848', 1.5)
        );
    },

    // 22. Melon : deux melons charentais côtelés dorés sur tiges rampantes, feuilles et fleur
    melon: () => {
        const charentais = (x, y, r) =>
            C(x, y, r, '#dfb65c', 2) +
            F(`M${x + r * 0.25} ${y - r * 0.85} A${r} ${r} 0 0 1 ${x - r * 0.15} ${y + r * 0.92} Q${x + r * 0.55} ${y + r * 0.3} ${x + r * 0.25} ${y - r * 0.85}Z`, '#b88a34', 0.48) +
            L(
                `M${x} ${y - r} L${x} ${y + r} M${x - r * 0.45} ${y - r * 0.88} Q${x - r * 0.7} ${y} ${x - r * 0.45} ${y + r * 0.88} M${x + r * 0.45} ${y - r * 0.88} Q${x + r * 0.7} ${y} ${x + r * 0.45} ${y + r * 0.88}`,
                1.2,
                '#5f8a48',
            ) +
            HL(x - r * 0.34, y - r * 0.34, r * 0.24, r * 0.16, -22, 0.5);
        return (
            mound() +
            L('M8 54 Q20 42 32 48 Q45 54 56 44', 2.2, '#448a32') +
            squashLeaf(14, 45, 0.9, -35, '#4da03a') +
            squashLeaf(50, 44, 0.88, 35, '#5cb244') +
            squashLeaf(32, 34, 0.88, 0, '#449232') +
            charentais(44, 48, 8) +
            charentais(26, 46, 11.2) +
            L('M26 35 Q27 30 30 29', 1.8, '#588632') +
            blossom(46, 36, '#ffd844', '#e08618', 1.9)
        );
    },

    // 23. Épinards : belle rosette de larges feuilles vert émeraude gaufrées et lustrées
    spinach: () => {
        const spLeaf = (x, y, s, rot, c) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M0 8 C-11 4 -12 -10 -4 -17 C-1 -20 1 -20 4 -17 C12 -10 11 4 0 8Z', c, 1.9) +
            L('M0 7 L0 -14 M0 -2 L-5 -7 M0 -2 L5 -7 M0 -8 L-4 -12 M0 -8 L4 -12', 1.1, '#82cc66') +
            HL(-3.5, -9, 1.8, 3.8, 12, 0.28) +
            `</g>`;
        return (
            mound() +
            spLeaf(18, 49, 0.82, -55, '#2f7c34') +
            spLeaf(46, 49, 0.82, 55, '#2f7c34') +
            spLeaf(23, 46, 0.9, -28, '#3c943e') +
            spLeaf(41, 46, 0.9, 28, '#3c943e') +
            spLeaf(32, 44, 0.96, 0, '#4cae48')
        );
    },

    // 24. Concombre : treille de concombre aux fruits vert profond bosselés et fleurs jaunes
    cucumber: () => {
        const cuc = (x, y, rot, s = 1) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            R(-4.2, -11, 8.4, 22, 4.2, '#348630', 1.8) +
            F('M0.5 -10 A4.2 4.2 0 0 1 4.2 -6 L4.2 7 A4.2 4.2 0 0 1 0.5 10.5Z', '#225e20', 0.48) +
            FC(-1.8, -5, 0.7, '#78c65c') +
            FC(1.5, -1, 0.7, '#78c65c') +
            FC(-1.5, 4, 0.7, '#78c65c') +
            HL(-1.6, -4.5, 1.1, 4.2, 0, 0.35) +
            `</g>`;
        return (
            mound() +
            R(17, 13, 3.8, 44, 1.2, '#8a5c32', 1.8) +
            R(43, 13, 3.8, 44, 1.2, '#8a5c32', 1.8) +
            L('M17 18 L47 18 M17 34 L47 34', 1.6, '#754b26') +
            squashLeaf(20, 24, 0.82, -25, '#489836') +
            squashLeaf(44, 24, 0.82, 25, '#489836') +
            squashLeaf(32, 19, 0.88, 0, '#5eb244') +
            squashLeaf(26, 42, 0.76, -20, '#489836') +
            squashLeaf(38, 42, 0.76, 20, '#489836') +
            cuc(20, 39, -8, 0.86) +
            cuc(44, 39, 8, 0.86) +
            cuc(32, 34, 0, 0.92) +
            blossom(25, 16, '#ffd844', '#e08618', 1.7) +
            blossom(40, 29, '#ffd844', '#e08618', 1.6)
        );
    },

    // 25. Rhubarbe : tiges rubis-carmin en éventail couronnées de grandes feuilles ondulées vert profond
    rhubarb: () =>
        mound() +
        // 5 côtes rouge rubis bien dressées
        L('M32 55 Q21 42 15 27 M32 55 Q26 40 24 23 M32 55 L32 21 M32 55 Q38 40 40 23 M32 55 Q43 42 49 27', 5.4, '#3a2618') +
        L('M32 55 Q21 42 15 27 M32 55 Q26 40 24 23 M32 55 L32 21 M32 55 Q38 40 40 23 M32 55 Q43 42 49 27', 3.2, '#d43a52') +
        L('M31 52 Q26 40 24 25 M32 52 L32 23 M33 52 Q38 40 40 25', 1.1, '#f48a98') +
        // trois grandes feuilles de rhubarbe ondulées vert profond
        squashLeaf(16, 26, 1.05, -28, '#388632') +
        squashLeaf(48, 26, 1.05, 28, '#388632') +
        squashLeaf(32, 20, 1.2, 0, '#4ca23e'),

    // 26. Navets : duo de navets blancs à épaule violette sous un beau bouquet de fanes
    turnip: () =>
        leaf(24, 42, 18, -135, '#469632', 0.36) +
        leaf(24, 42, 19, -98, '#62b642', 0.34) +
        leaf(40, 43, 18, -82, '#62b642', 0.34) +
        leaf(40, 43, 18, -45, '#469632', 0.36) +
        leaf(32, 38, 19, -90, '#7ed056', 0.34) +
        turnipBulb(41, 49, 0.82, 12) +
        turnipBulb(25, 46, 1.04, -8) +
        mound(),

    // 27. Panais : deux beaux panais ivoire pointant hors de terre sous des fanes dentelées
    parsnip: () => {
        const root = (x, y, rot, s) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M-6.8 -9 Q0 -13 6.8 -9 Q4.6 2 0.8 11 Q0 13 -0.8 11 Q-4.6 2 -6.8 -9Z', '#f4ead2', 1.9) +
            F('M1.5 -10 Q5.8 -9 5.8 -8 Q3.5 2 0.5 10.5 Q2 1 1.5 -10Z', '#d6c6a4', 0.55) +
            L('M-3.5 -4 L0 -4 M1 0 L3.5 0', 1.1, '#b8a47c') +
            HL(-2.6, -4.5, 1.3, 3.4, 12, 0.6) +
            `</g>`;
        return (
            leaf(24, 38, 18, -134, '#449232', 0.28) +
            leaf(24, 38, 19, -98, '#5eb240', 0.26) +
            leaf(40, 39, 18, -82, '#5eb240', 0.26) +
            leaf(40, 39, 18, -46, '#449232', 0.28) +
            leaf(32, 34, 20, -90, '#78c852', 0.26) +
            root(41, 48, 14, 0.84) +
            root(25, 45, -10, 1.04) +
            mound()
        );
    },

    // 28. Butternut : deux courges butternut abricot posées sur tiges rampantes et larges feuilles
    butternut: () =>
        mound() +
        L('M8 55 Q20 45 32 50 Q46 55 56 46', 2.2, '#448a32') +
        squashLeaf(15, 45, 0.92, -35, '#489834') +
        squashLeaf(49, 44, 0.9, 35, '#5cb044') +
        squashLeaf(32, 36, 0.86, 0, '#489834') +
        butternutSquash(42, 46, 0.82, 24) +
        butternutSquash(25, 44, 0.98, -18) +
        blossom(46, 35, '#ffd844', '#e08618', 1.8),

    // 29. Taro : grandes feuilles tropicales en oreilles d'éléphant et tubercules bruns annelés au pied
    taro: () => {
        const ear = (x, y, s, rot, c) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M0 12 C-12 6 -14 -8 -7 -13 C-3 -15 0 -10 0 -7 C0 -10 3 -15 7 -13 C14 -8 12 6 0 12Z', c, 1.9) +
            L('M0 10 L0 -6 M0 3 L-6 -4 M0 3 L6 -4 M0 -2 L-5 -9 M0 -2 L5 -9', 1.2, '#86cc74') +
            `</g>`;
        return (
            L('M28 52 Q21 38 18 28 M36 52 Q43 38 46 28 M32 52 L32 22', 3, '#4c8e3c') +
            ear(18, 26, 0.86, -24, '#36843c') +
            ear(46, 26, 0.86, 24, '#36843c') +
            ear(32, 21, 1.02, 0, '#4ca24c') +
            // tubercules de taro bruns annelés au pied
            E(24, 50, 6.8, 5.2, '#8e6248', -12, 1.8) +
            L('M19 49 Q24 51 29 48 M20 52 Q24 53.5 28 51', 0.9, '#5e3c28') +
            E(39, 50, 7.6, 5.8, '#9e7054', 10, 1.8) +
            L('M33 49 Q39 51 45 48 M34 52 Q39 54 44 51', 0.9, '#5e3c28') +
            mound()
        );
    },

    // 30. Endive : trio serré de chicons crème aux pointes jaune tendre dans la terre sombre
    endive: () =>
        endiveChicon(20, 44, -18, 0.9) +
        endiveChicon(44, 44, 18, 0.9) +
        endiveChicon(32, 40, 0, 1.12) +
        mound(),

    // 31. Arachide : buisson feuillu fleuri d'or avec gousses de cacahuètes visibles dans la butte
    peanut: () =>
        mound() +
        stem('M32 54 L32 28 M32 45 L19 35 M32 44 L45 34', '#4e9432', 2) +
        leaf(19, 35, 12, -155, '#469634', 0.45) +
        leaf(19, 35, 11, -105, '#62b644', 0.45) +
        leaf(45, 34, 12, -25, '#469634', 0.45) +
        leaf(45, 34, 11, -75, '#62b644', 0.45) +
        leaf(32, 28, 12, -125, '#58aa3e', 0.45) +
        leaf(32, 28, 12, -55, '#78c854', 0.45) +
        blossom(23, 28, '#ffd438', '#e08018', 1.7) +
        blossom(42, 27, '#ffd438', '#e08018', 1.6) +
        // trois gousses d'arachides au pied dans la terre sablonneuse
        peanutPod(21, 51, -16, 0.95) +
        peanutPod(43, 51, 18, 0.92) +
        peanutPod(32, 53, 4, 1),

    // 32. Petits pois : treillis de bois léger garni de lianes, fleurs blanches et 5 cosses charnues
    peas: () =>
        mound() +
        R(22, 12, 3.6, 45, 1.1, '#8a5c32', 1.7) +
        R(39, 12, 3.6, 45, 1.1, '#8a5c32', 1.7) +
        L('M21 18 L43 18 M21 34 L43 34', 1.5, '#754b26') +
        L('M24 54 Q17 42 26 32 Q35 22 24 14 M41 54 Q47 42 38 32 Q30 22 41 14', 2.2, '#4ea238') +
        leaf(20, 41, 11, -155, '#5cb442', 0.46) +
        leaf(44, 41, 11, -25, '#5cb442', 0.46) +
        leaf(24, 24, 11, -145, '#74cc54', 0.46) +
        leaf(40, 24, 11, -35, '#74cc54', 0.46) +
        peaPod(18, 33, -18, 0.92) +
        peaPod(46, 33, 18, 0.92) +
        peaPod(28, 43, -8, 0.94) +
        peaPod(37, 43, 10, 0.92) +
        peaPod(32, 26, 4, 0.9) +
        blossom(27, 15, '#fffaf0', '#f4c848', 1.8) +
        blossom(38, 17, '#fffaf0', '#f4c848', 1.6),
});
