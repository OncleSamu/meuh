// Refonte de 46 sprites : les 7 gemmes/trésors, 5 minerais, 10 lingots/bois/pierres, 12 matériaux & consommables, et les 12 champignons.
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, leaf, items } from '../kit.js';

// --- Aides partagées ---
const oreRock = (veinCol, veinHi, rockC = '#84868e', rockD = '#5e6068') => () =>
    SHADOW(32, 56, 22, 3) +
    // bloc minéral anguleux facetté
    P('M10 43 L14 23 L29 14 L47 18 L55 34 L50 51 L26 54 L12 50Z', rockC, 2.2) +
    F('M29 15 L47 19 L54 34 L49 50 L27 53 L34 36 L27 25Z', rockD, 0.58) +
    L('M14 24 L27 26 L34 36 L26 53 M27 26 L46 19 M34 36 L54 34', 1.2, 'rgba(40,34,30,.4)') +
    // gros filons / cristaux métalliques incrustés
    P('M17 31 L22 25 L26 30 L21 36Z', veinCol, 1.5) +
    P('M34 24 L41 21 L44 28 L37 31Z', veinCol, 1.5) +
    P('M27 39 L35 37 L37 45 L29 47Z', veinCol, 1.5) +
    P('M43 38 L49 36 L50 43 L44 45Z', veinCol, 1.4) +
    FC(20.5, 29, 1.3, veinHi, 0.9) +
    FC(38.5, 24.5, 1.5, veinHi, 0.9) +
    FC(31.5, 40.5, 1.4, veinHi, 0.9);

const ingotBar = (x, y, col, top, shade, hi) =>
    `<g transform="translate(${x} ${y})">` +
    P('M-13 5 L-9 -5 L9 -5 L13 5Z', col, 1.9) +
    P('M-9 -5 L-6 -8 L6 -8 L9 -5Z', top, 1.6) +
    F('M2 -5 L9 -5 L12.5 4.5 L4 4.5Z', shade, 0.58) +
    L('M-7 -2 L-4 -6.5', 1.4, hi) +
    HL(-3, -2, 3.2, 1.1, -10, 0.55) +
    `</g>`;

const ingotStack = (col, top, shade, hi) => () =>
    SHADOW(32, 57, 24, 3) +
    ingotBar(20, 48, col, top, shade, hi) +
    ingotBar(44, 48, col, top, shade, hi) +
    ingotBar(32, 35, col, top, shade, hi);

const gemCut = (col, light, dark, spark = '#ffffff') => () =>
    SHADOW(32, 57, 15, 2.8) +
    // taille brillant facettée
    P('M19 15 L45 15 L55 28 L32 54 L9 28Z', col, 2.2) +
    F('M19 15 L45 15 L39 28 L25 28Z', light, 0.72) +
    F('M39 28 L55 28 L32 54Z', dark, 0.52) +
    F('M25 28 L39 28 L32 54Z', col, 0.45) +
    L('M9 28 L55 28 M19 15 L25 28 L32 54 M45 15 L39 28 L32 54', 1.4, 'rgba(255,255,255,.55)') +
    HL(25, 21, 4.2, 1.8, -14, 0.75) +
    // éclat stellaire
    P('M49 11 L50.5 15 L54.5 16.5 L50.5 18 L49 22 L47.5 18 L43.5 16.5 L47.5 15Z', spark, 0.8);

const oysterCluster = (cap, dark, gill, hi) => () =>
    SHADOW(32, 57, 21, 3) +
    // pied commun latéral crème
    P('M26 55 Q27 42 32 34 L38 34 Q37 44 38 55Z', '#f2e8d4', 1.9) +
    // éventails de chapeaux superposés aux lamelles fines
    P('M12 40 C9 30 22 25 32 32 C34 38 24 44 12 40Z', dark, 1.9) +
    L('M15 39 L29 35 M18 41 L30 37', 1, gill) +
    P('M32 38 C32 28 48 25 54 34 C54 41 42 44 32 38Z', cap, 1.9) +
    L('M35 37 L50 36 M37 40 L48 39', 1, gill) +
    P('M15 27 C14 15 34 11 45 20 C48 27 36 33 23 31 C18 30 16 29 15 27Z', cap, 2.1) +
    F('M28 15 C38 15 46 21 44 27 C38 31 28 31 21 29 C32 28 38 22 28 15Z', dark, 0.42) +
    L('M20 29 L38 25 M24 31 L41 27', 1, gill) +
    HL(25, 20, 4.5, 1.8, -18, 0.55) +
    FE(24, 20, 4, 1.6, hi, 0.4, -18);

Object.assign(items, {
    // =============== GEMMES & TRÉSORS (7) ===============
    fossil: () =>
        SHADOW(32, 57, 22, 3) +
        // matrice de roche calcaire
        P('M11 46 C8 30 17 15 33 14 C48 13 56 26 54 42 C52 53 38 56 24 55 C16 54 12 51 11 46Z', '#bfb49c', 2.1) +
        F('M38 15 C50 18 55 30 52 43 C49 52 38 55 27 54 C40 50 47 36 38 15Z', '#948870', 0.52) +
        // ammonite spiralée finement côtelée en relief
        C(32, 35, 15.5, '#e8dcc2', 2) +
        P('M32 35 C32 28 40 28 40 35 C40 43 26 45 23 36 C20 25 34 18 44 25 C50 30 50 42 40 48', 'none', 2.4) +
        L('M32 20 L33 26 M43 24 L39 29 M47 36 L41 36 M41 47 L37 42 M26 47 L28 41 M18 37 L24 36 M21 25 L26 29', 1.2, '#8c7a5c') +
        HL(26, 26, 3.8, 1.8, -28, 0.45),

    amethyst: () =>
        SHADOW(32, 57, 21, 3) +
        // gangue rocheuse sombre
        P('M12 52 L16 39 L48 39 L52 52 Q32 57 12 52Z', '#62586c', 2.1) +
        // faisceau de 5 cristaux d'améthyste facettés
        P('M15 44 L13 24 L20 17 L26 25 L25 44Z', '#8e48c8', 2) +
        P('M49 44 L51 25 L44 18 L38 26 L39 44Z', '#7c38b8', 2) +
        P('M23 45 L24 17 L32 8 L40 17 L41 45Z', '#a85ce4', 2.2) +
        F('M32 9 L40 17 L40.5 44.5 L32 44.5Z', '#6e2aa6', 0.55) +
        L('M32 9 L32 44 M24 18 L32 23 L40 18', 1.3, '#e4b8ff') +
        HL(28, 19, 1.8, 6, 6, 0.65) +
        P('M46 10 L47.2 13 L50 14 L47.2 15 L46 18 L44.8 15 L42 14 L44.8 13Z', '#fff', 0.7),

    quartz: () =>
        SHADOW(32, 57, 21, 3) +
        P('M13 52 L17 40 L47 40 L51 52 Q32 57 13 52Z', '#8e8a84', 2.1) +
        P('M15 45 L14 24 L21 16 L26 24 L25 45Z', '#e4eef6', 1.9) +
        P('M49 45 L50 26 L43 18 L38 26 L39 45Z', '#d4e4f2', 1.9) +
        P('M23 46 L24 16 L32 7 L40 16 L41 46Z', '#f6fbff', 2.1) +
        F('M32 8 L40 16 L40.5 45.5 L32 45.5Z', '#b8d0e4', 0.58) +
        L('M32 8 L32 45 M24 17 L32 22 L40 17', 1.3, '#fff') +
        HL(28, 19, 1.8, 6.5, 6, 0.85) +
        P('M17 10 L18.2 13 L21 14 L18.2 15 L17 18 L15.8 15 L13 14 L15.8 13Z', '#fff', 0.7),

    nugget: () =>
        SHADOW(32, 57, 21, 3) +
        // vraie pépite d'or brut facettée et bosselée
        P('M11 39 C9 29 17 20 27 19 C33 13 46 16 49 25 C56 29 55 41 47 47 C41 53 23 53 16 47 C12 44 11 42 11 39Z', '#f6c228', 2.2) +
        F('M36 18 C47 20 55 30 50 42 C45 50 29 52 19 48 C34 47 43 36 36 18Z', '#c88410', 0.55) +
        P('M20 28 L29 22 L37 28 L33 37 L22 36Z', '#ffe468', 1.1) +
        L('M29 22 L29 19 M37 28 L46 26 M33 37 L42 44 M22 36 L14 40', 1.3, '#b8760e') +
        HL(26, 26, 4.2, 2.2, -24, 0.72) +
        P('M49 12 L50.4 15.5 L54 17 L50.4 18.5 L49 22 L47.6 18.5 L44 17 L47.6 15.5Z', '#fff8b8', 0.8),

    ruby: gemCut('#e42848', '#ff7894', '#981028'),
    sapphire: gemCut('#2a6ce0', '#7ec2ff', '#163c8c'),
    emerald: gemCut('#28b464', '#7ef0a8', '#14703c'),

    // =============== MINERAIS & CHARBON (5) ===============
    coal: () =>
        SHADOW(32, 57, 22, 3) +
        P('M10 47 L14 31 L27 25 L38 32 L36 50 L15 51Z', '#3a3e46', 2.1) +
        P('M29 49 L33 27 L47 24 L54 38 L49 51Z', '#2d3138', 2.1) +
        P('M20 35 L25 18 L39 17 L44 31 L34 38Z', '#464b54', 2.1) +
        L('M25 19 L32 27 L43 30 M15 32 L25 36 L23 49 M34 28 L44 35 L48 50', 1.2, '#68707e') +
        HL(29, 23, 3.5, 1.5, -18, 0.35),

    ironOre: oreRock('#c87654', '#f2b898', '#7c828a', '#565c64'),
    copperOre: oreRock('#e07834', '#ffd098', '#6e847c', '#4a6058'),
    silverOre: oreRock('#dce6f0', '#ffffff', '#7e8692', '#58606c'),
    goldOre: oreRock('#f6c428', '#fff8b0', '#847e72', '#5e584e'),

    // =============== LINGOTS, PIERRE TAILLÉE & BOIS NOBLES (10) ===============
    ironIngot: ingotStack('#9aa4b2', '#cfd8e4', '#687280', '#ffffff'),
    copperIngot: ingotStack('#d8743c', '#f6a872', '#9e481c', '#ffe2c0'),
    silverIngot: ingotStack('#dce4ec', '#ffffff', '#98a6b4', '#ffffff'),
    goldIngot: ingotStack('#f6c228', '#ffe878', '#c48410', '#fffce0'),

    cutStone: () =>
        SHADOW(32, 57, 21, 3) +
        // bloc isométrique de pierre de taille chanfreinée
        P('M14 23 L32 13 L50 23 L50 45 L32 55 L14 45Z', '#c4c8ce', 2.2) +
        F('M14 23 L32 13 L50 23 L32 33Z', '#e4e8ee', 0.95) +
        F('M32 33 L50 23 L50 45 L32 55Z', '#949aa4', 0.85) +
        L('M14 23 L32 33 L50 23 M32 33 L32 55', 1.8, '#585e66') +
        FC(23, 38, 1.1, '#7c828a') +
        FC(41, 39, 1.1, '#686e76') +
        HL(31, 22, 5, 1.8, -8, 0.5),

    wood: () => {
        const log = (x, y) =>
            R(x - 16, y - 6, 32, 12, 5.5, '#9e6232', 2) +
            F(`M${x - 14} ${y} L${x + 12} ${y} L${x + 12} ${y + 5.5} L${x - 14} ${y + 5.5}Z`, '#6e401c', 0.52) +
            E(x + 12, y, 4.8, 5.8, '#e8cfa4', 0, 1.9) +
            E(x + 12, y, 2.2, 2.8, 'none', 0, 1.1) +
            L(`M${x - 11} ${y - 2} L${x + 4} ${y - 2}`, 1.1, '#c48852');
        return SHADOW(32, 57, 23, 3) + log(24, 46) + log(40, 46) + log(32, 34);
    },

    hardwood: () =>
        SHADOW(32, 57, 23, 3) +
        R(10, 22, 44, 24, 10, '#6a3c20', 2.2) +
        F('M12 34 L50 34 L50 45.5 L12 45.5Z', '#442412', 0.58) +
        L('M22 27 L46 27 M24 33 L44 33 M22 39 L45 39', 1.3, '#8e5834') +
        E(17, 34, 8, 11.8, '#dfc092', 0, 2.1) +
        E(17, 34, 4.8, 7.2, 'none', 0, 1.3) +
        E(17, 34, 2, 3, 'none', 0, 1.1) +
        HL(34, 26, 7, 1.8, 0, 0.25),

    fruitWood: () =>
        SHADOW(32, 57, 22, 3) +
        R(12, 38, 38, 12, 5.5, '#9e5436', 2) +
        E(46, 44, 4.6, 5.8, '#f0d4b0', 0, 1.8) +
        R(16, 26, 32, 12, 5.5, '#b26240', 2) +
        E(44, 32, 4.4, 5.6, '#f4dcc0', 0, 1.8) +
        // petite branche fleurie de bois fruitier posée dessus
        leaf(28, 25, 11, -145, '#54aa3c', 0.44) +
        leaf(36, 25, 11, -35, '#6ec450', 0.44) +
        C(32, 20, 4, '#ff98b6', 1.5) +
        FC(32, 20, 1.5, '#ffd844'),

    solidOak: () =>
        SHADOW(32, 57, 24, 3) +
        // grosse poutre équarrie en chêne massif veiné
        P('M10 27 L46 18 L55 24 L55 44 L19 53 L10 47Z', '#a86e34', 2.2) +
        F('M10 27 L46 18 L55 24 L19 33Z', '#c88e4e', 0.9) +
        F('M19 33 L55 24 L55 44 L19 53Z', '#845022', 0.55) +
        P('M10 27 L19 33 L19 53 L10 47Z', '#e4c694', 1.8) +
        L('M24 38 L50 31 M24 45 L50 38', 1.3, '#5e3614') +
        L('M13 36 L16 38 M13 42 L16 44', 1.1, '#a47e4c'),

    resin: () =>
        SHADOW(32, 57, 20, 3) +
        // écorce de conifère en arrière-plan
        P('M12 52 L16 26 L44 26 L48 52Z', '#784c28', 2.1) +
        L('M22 28 L20 50 M32 28 L32 50 M40 28 L42 50', 1.2, '#523218') +
        // grosses gouttes d'ambre résineux translucide
        P('M32 10 Q44 25 40 36 Q32 42 24 36 Q20 25 32 10Z', '#f4a820', 2.1) +
        F('M34 15 Q42 26 39 35 Q34 39 29 38 Q35 31 34 15Z', '#c87210', 0.52) +
        HL(28, 26, 2.2, 5.2, 16, 0.72) +
        P('M47 26 Q54 35 51 42 Q47 45 43 42 Q40 35 47 26Z', '#f6ba2e', 1.8) +
        HL(45.5, 35, 1.2, 2.6, 14, 0.65),

    birchSap: () =>
        SHADOW(32, 58, 15, 2.8) +
        P('M25 13 L39 13 L39 21 Q45 26 45 35 L45 52 Q45 56 32 56 Q19 56 19 52 L19 35 Q19 26 25 21Z', '#edf8fc', 2.1) +
        F('M36 23 Q43 27 44 36 L44 52 Q40 55 34 55 Q37 42 36 23Z', '#c2e0ee', 0.6) +
        R(24, 8, 16, 5.5, 2, '#b88248', 1.8) +
        // étiquette avec petite feuille de bouleau verte
        R(22, 33, 20, 15, 2, '#fffdf8', 1.4) +
        leaf(32, 46, 10, -90, '#62b844', 0.52) +
        HL(23.5, 35, 1.6, 8, 0, 0.7),

    // =============== MATÉRIAUX, OUTILS & CONSOMMABLES (12) ===============
    boot: () =>
        SHADOW(32, 58, 21, 3) +
        // vieille botte de pêcheur cabossée avec rustine et algue
        P('M17 13 L37 13 L37 38 L52 42 C55 44 55 53 49 54 L17 54 L15 39Z', '#7c4c28', 2.2) +
        F('M31 14 L36.5 14 L36.5 38 L51 42.5 C53.5 44.5 53.5 52 48 53 L32 53Z', '#543218', 0.5) +
        R(16, 50, 37, 4.8, 2, '#422c1a', 1.8) +
        R(15, 11, 24, 5, 2, '#965e34', 1.9) +
        // rustine cousue + algue pendante
        R(21, 26, 9, 8, 1.4, '#a87444', 1.4) +
        L('M37 22 Q46 25 44 34 Q49 32 49 38', 2, '#4c9436') +
        HL(22, 19, 1.8, 5, 0, 0.3),

    stone: () =>
        SHADOW(32, 57, 23, 3) +
        P('M30 48 L35 28 L49 26 L56 40 L51 52 L32 52Z', '#9298a0', 2) +
        P('M9 46 L14 24 L29 17 L44 25 L46 46 L35 53 L14 52Z', '#aeb4bc', 2.2) +
        F('M29 18 L43 26 L45 45 L35 52 L28 52 L33 35Z', '#7c828c', 0.55) +
        L('M15 25 L28 29 L33 36 L26 52 M28 29 L43 26', 1.2, 'rgba(58,38,24,.35)') +
        HL(23, 25, 4.5, 1.8, -22, 0.5) +
        leaf(14, 52, 9, -125, '#54aa3c', 0.28),

    plank: () =>
        SHADOW(32, 56, 23, 2.8) +
        `<g transform="translate(32 34) rotate(-18)">` +
        R(-24, -7.5, 48, 15, 2.2, '#d49a56', 2.1) +
        F('M-23 1 L23 1 L23 7 L-23 7Z', '#a87032', 0.52) +
        L('M-20 -3 L18 -3 M-16 3 L20 3', 1.2, '#8e5a24') +
        E(6, -1, 3.6, 2, '#9a622a', 0, 1.1) +
        HL(-12, -4, 6, 1.2, 0, 0.45) +
        `</g>`,

    beam: () =>
        SHADOW(32, 57, 24, 3) +
        `<g transform="translate(32 34) rotate(-18)">` +
        P('M-24 -7 L20 -7 L25 -2 L25 9 L-19 9 L-24 4Z', '#9a602e', 2.2) +
        F('M-24 -7 L20 -7 L25 -2 L-19 -2Z', '#bc7e42', 0.9) +
        F('M-19 -2 L25 -2 L25 9 L-19 9Z', '#78461e', 0.5) +
        L('M-16 3 L21 3 M-19 -2 L-19 9', 1.4, '#563014') +
        `</g>`,

    nail: () => {
        const one = (x, y, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P('M-2 -15 L2 -15 L1.5 14 L0 19 L-1.5 14Z', '#a8b4c0', 1.8) +
            F('M0 -14 L1.8 -14 L1.3 14 L0 18Z', '#727e8c', 0.65) +
            R(-6, -19, 12, 4.5, 1.5, '#cfd8e2', 1.8) +
            `</g>`;
        return SHADOW(32, 57, 19, 2.8) + one(22, 34, -22) + one(42, 34, 22) + one(32, 33, 2);
    },

    paint: () =>
        SHADOW(32, 58, 19, 3) +
        // pinceau trempé posé sur le pot
        L('M36 22 L52 8', 4.6, '#3a2618') +
        L('M36 22 L52 8', 2.6, '#c88c48') +
        // pot métallique avec anse
        P('M17 24 Q32 8 47 24', 'none', 2.2) +
        P('M16 24 L48 24 L46 53 Q32 57 18 53Z', '#cfd8e2', 2.1) +
        F('M36 25 L47 25 L45.5 52.5 Q39 55 34 55Z', '#9aa6b4', 0.55) +
        // coulure généreuse de peinture turquoise
        P('M16 24 L48 24 L47 34 Q42 38 40 31 Q35 45 31 33 Q26 39 23 30 Q19 35 16 30Z', '#3eb4e8', 1.8) +
        E(32, 24, 16, 4.2, '#62ccf6', 0, 1.8) +
        R(22, 39, 20, 10, 1.5, '#fffdf8', 1.4) +
        C(32, 44, 3, '#3eb4e8', 1.1),

    tools: () =>
        SHADOW(32, 58, 21, 3) +
        // clé plate en acier croisée avec marteau de charpentier
        `<g transform="translate(32 34) rotate(-42)">` +
        P('M-4.2 -27 L-3.2 -19.5 L3.2 -19.5 L4.2 -27 C9.2 -24.5 9.2 -16.5 3.4 -13.5 L3.4 20 C3.4 23 -3.4 23 -3.4 20 L-3.4 -13.5 C-9.2 -16.5 -9.2 -24.5 -4.2 -27Z', '#aebac8', 1.9) +
        F('M0.3 -14 L2.6 -14 L2.6 19.5 C2.6 21 0.3 21 0.3 19.5Z', '#788594', 0.55) +
        L('M-1.4 -12 L-1.4 17', 1.2, '#e6eef6') +
        `</g>` +
        `<g transform="translate(32 34) rotate(42)">` +
        R(-3.2, -16, 6.4, 40, 2.2, '#b4763c', 1.9) +
        R(-12, -23, 24, 9.5, 2.4, '#6e7884', 2) +
        F('M-11 -22 L11 -22 L11 -18 L-11 -18Z', '#b8c4d0', 0.7) +
        `</g>`,

    feed: () =>
        SHADOW(32, 58, 20, 3) +
        // sac de jute bombé lié d'une corde avec épi de blé
        P('M19 15 L25 9 L32 13 L39 9 L45 15 L41 21 L23 21Z', '#d8b478', 2) +
        P('M14 48 C13 32 18 22 23 20 L41 20 C46 22 51 32 50 48 C49 55 40 57 32 57 C24 57 15 55 14 48Z', '#e2c288', 2.1) +
        F('M37 22 C45 24 50 34 49 48 C48 54 40 56 32 56 C38 50 41 36 37 22Z', '#b89254', 0.52) +
        R(21, 18, 22, 4.2, 1.5, '#9e6832', 1.6) +
        C(32, 38, 9.5, '#fff8e4', 1.5) +
        // épi doré dans le médaillon
        L('M32 44 L32 32', 1.6, '#c88c24') +
        E(29.5, 36, 1.8, 3, '#f4c438', -25, 1) +
        E(34.5, 36, 1.8, 3, '#f4c438', 25, 1) +
        E(32, 33, 1.8, 3, '#ffd852', 0, 1),

    fertilizer: () =>
        SHADOW(32, 58, 20, 3) +
        P('M19 15 L25 9 L32 13 L39 9 L45 15 L41 21 L23 21Z', '#6e4a2c', 2) +
        P('M14 48 C13 32 18 22 23 20 L41 20 C46 22 51 32 50 48 C49 55 40 57 32 57 C24 57 15 55 14 48Z', '#7c5432', 2.1) +
        F('M37 22 C45 24 50 34 49 48 C48 54 40 56 32 56 C38 50 41 36 37 22Z', '#52341c', 0.52) +
        R(21, 18, 22, 4.2, 1.5, '#a47240', 1.6) +
        C(32, 38, 9.5, '#eaf6dc', 1.5) +
        leaf(32, 43, 8, -135, '#58b43e', 0.48) +
        leaf(32, 43, 8, -45, '#72cc54', 0.48),

    ferment: () =>
        SHADOW(32, 58, 18, 3) +
        // petites bulles de fermentation qui s'échappent
        C(27, 11, 2.4, '#fff8dc', 1.3) +
        C(34, 8, 2.8, '#fff8dc', 1.3) +
        C(40, 12, 2, '#fff8dc', 1.3) +
        // pot en grès vernissé à couvercle bois
        P('M18 22 L46 22 Q50 35 48 50 Q46 56 32 56 Q18 56 16 50 Q14 35 18 22Z', '#c4864a', 2.1) +
        F('M37 23 L45 23 Q48 36 47 50 Q45 55 34 55 Q39 42 37 23Z', '#945e2c', 0.52) +
        R(16, 17, 32, 6, 2, '#8a5428', 1.9) +
        R(20, 32, 24, 15, 2, '#eef8e2', 1.5) +
        C(32, 39.5, 4.2, '#62b844', 1.4) +
        FC(30.5, 38, 1.2, '#c8f69c'),

    yeast: () =>
        SHADOW(32, 58, 18, 3) +
        // sachet kraft artisanal scellé avec fenêtre de grains de levure
        P('M17 14 L47 14 L50 54 L14 54Z', '#f4e6c4', 2.1) +
        F('M39 15 L46.5 15 L49.5 53.5 L40 53.5Z', '#d6c298', 0.55) +
        R(16, 11, 32, 6, 1.5, '#d8b468', 1.8) +
        C(32, 36, 9.5, '#fffaf0', 1.6) +
        FC(29, 34, 2, '#e4b854') +
        FC(35, 34, 1.8, '#d4a442') +
        FC(32, 39, 2.2, '#e8c05c') +
        FC(28, 39, 1.4, '#d4a442'),

    // =============== LES 12 CHAMPIGNONS (100 %) ===============
    parisMush: () => {
        const one = (x, y, s, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            R(-4.8, -1, 9.6, 13, 3.2, '#f2eadc', 1.9) +
            E(0, -2, 11.5, 3.4, '#d8a49c', 0, 1.5) +
            P('M-13 -2 C-14 -14 14 -14 13 -2 Q0 1 -13 -2Z', '#fffdf8', 2.1) +
            F('M2 -12 C11 -11 13 -5 12 -2 Q6 0 2 -1 C6 -4 6 -9 2 -12Z', '#dcd4c4', 0.6) +
            HL(-5, -7, 3.2, 1.6, -22, 0.7) +
            `</g>`;
        return SHADOW(32, 57, 22, 3) + one(20, 44, 0.88, -10) + one(44, 45, 0.85, 10) + one(32, 41, 1.05, 0);
    },

    oysterGrey: oysterCluster('#a2aeb8', '#74808c', '#58626c', '#dce6ee'),
    oysterGold: oysterCluster('#f4c438', '#c88c14', '#9e6810', '#fff4a4'),
    oysterPink: oysterCluster('#f48ca6', '#c85878', '#983858', '#ffd4e2'),

    chanterelle: () => {
        const gir = (x, y, s, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M-4 14 Q-5 2 -13 -6 Q-6 -10 0 -7 Q6 -10 13 -6 Q5 2 4 14 Q0 16 -4 14Z', '#f4b424', 1.9) +
            F('M0 -7 Q6 -10 12 -6 Q5 2 3.5 14 L0 14.5Z', '#d48610', 0.5) +
            L('M-8 -5 Q-3 1 -2 9 M0 -5 L0 10 M8 -5 Q3 1 2 9', 1.1, '#b86c0c') +
            HL(-5, -5, 2.4, 1.1, -18, 0.55) +
            `</g>`;
        return SHADOW(32, 57, 21, 3) + gir(18, 41, 0.86, -16) + gir(46, 41, 0.86, 16) + gir(27, 43, 0.94, -6) + gir(38, 38, 1.05, 6);
    },

    trompette: () => {
        const horn = (x, y, s, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M-4.5 15 L-7 -7 Q-12 -13 -4 -14 Q0 -11 4 -14 Q12 -13 7 -7 L4.5 15 Q0 17 -4.5 15Z', '#3a3c44', 1.9) +
            E(0, -11, 7.5, 3, '#1e2026', 0, 1.4) +
            L('M-5 -6 L-3.5 13 M0 -6 L0 14 M5 -6 L3.5 13', 1, '#6c707e') +
            HL(-4, -2, 1.2, 5, 4, 0.28) +
            `</g>`;
        return SHADOW(32, 57, 19, 3) + horn(20, 41, 0.92, -12) + horn(44, 41, 0.9, 12) + horn(32, 38, 1.08, 0);
    },

    piedMouton: () => {
        const pm = (x, y, s, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            R(-4.2, -1, 8.4, 15, 3, '#f6ebd2', 1.8) +
            // petits aiguillons fins sous le chapeau
            L('M-9 0 L-9 4 M-6 1 L-6 5 M-3 1 L-3 5 M3 1 L3 5 M6 1 L6 5 M9 0 L9 4', 1.2, '#d8be88') +
            P('M-13 0 C-15 -11 -5 -13 0 -11 C5 -13 15 -11 13 0 Q0 3 -13 0Z', '#e8c488', 2) +
            F('M2 -11 C11 -11 14 -5 12 0 Q6 2 2 1Z', '#c49a5c', 0.48) +
            HL(-5, -6, 3.4, 1.5, -18, 0.55) +
            `</g>`;
        return SHADOW(32, 57, 21, 3) + pm(21, 43, 0.88, -8) + pm(42, 41, 1.04, 8);
    },

    cepe: () =>
        SHADOW(32, 57, 22, 3) +
        // gros pied ventru crème réticulé
        P('M20 53 C17 44 21 31 24 27 L40 27 C43 31 47 44 44 53 Q32 58 20 53Z', '#f4e6cc', 2.2) +
        F('M34 28 L39.5 28 C42.5 32 46 44 43 52.5 Q37 56 32 56 Q36 44 34 28Z', '#d4be98', 0.62) +
        L('M24 38 L29 42 M29 38 L24 42 M33 43 L38 47 M38 43 L33 47', 0.9, '#b89e74') +
        // mousse vert tendre sous le chapeau
        E(32, 29, 17, 4.5, '#c4cc6a', 0, 1.7) +
        // chapeau bombé brun noisette lustré
        P('M11 28 C10 11 54 11 53 28 Q32 33 11 28Z', '#8c5428', 2.2) +
        F('M35 13 C48 15 53 22 52 28 Q43 31 35 30 C41 25 41 17 35 13Z', '#5e3416', 0.52) +
        HL(23, 19, 6, 2.5, -18, 0.45),

    enoki: () => {
        const stems = [
            [17, 24],
            [22, 18],
            [27, 14],
            [32, 12],
            [37, 14],
            [42, 18],
            [47, 24],
            [25, 22],
            [39, 22],
            [32, 19],
        ];
        return (
            SHADOW(32, 57, 17, 2.8) +
            // base commune en gerbe + longues tiges nacrées
            P('M23 54 Q23 44 25 36 L39 36 Q41 44 41 54 Q32 57 23 54Z', '#f0e8d4', 1.9) +
            stems
                .map(
                    ([x, y]) =>
                        L(`M${32 + (x - 32) * 0.35} 48 Q${(32 + x) / 2} ${(48 + y) / 2} ${x} ${y}`, 3.2, '#3a2618') +
                        L(`M${32 + (x - 32) * 0.35} 48 Q${(32 + x) / 2} ${(48 + y) / 2} ${x} ${y}`, 1.7, '#fffdf6'),
                )
                .join('') +
            stems.map(([x, y]) => C(x, y, 3.2, '#fffdf6', 1.5) + FC(x - 1, y - 1, 0.9, '#fff', 0.8)).join('')
        );
    },

    morille: () =>
        SHADOW(32, 57, 16, 2.8) +
        // pied crème cannelé
        P('M25 54 Q24 44 27 38 L37 38 Q40 44 39 54 Q32 57 25 54Z', '#f2e4c8', 2) +
        L('M29 41 L28 53 M35 41 L36 53', 1, '#c8b490') +
        // chapeau conique alvéolé en nid d'abeille profond
        P('M18 39 C16 26 23 11 32 9 C41 11 48 26 46 39 Q32 43 18 39Z', '#78502e', 2.2) +
        F('M33 10 C42 13 47 26 45 38.5 Q39 41 33 41 C38 32 38 19 33 10Z', '#523218', 0.5) +
        // alvéoles creuses caractéristiques
        [
            [27, 19, 2.4],
            [35, 18, 2.3],
            [24, 27, 2.7],
            [32, 26, 2.8],
            [40, 27, 2.6],
            [26, 35, 2.6],
            [36, 35, 2.6],
        ]
            .map(([x, y, r]) => E(x, y, r, r * 1.2, '#4a2c14', 0, 1.1) + FC(x - 0.7, y - 0.8, 0.7, '#b88c5c', 0.7))
            .join(''),

    lionMane: () =>
        SHADOW(32, 57, 21, 3) +
        // splendide boule de neige cascadeuse d'aiguillons soyeux
        P('M13 42 C10 29 19 14 32 14 C45 14 54 29 51 42 C48 52 40 54 32 53 C24 54 16 52 13 42Z', '#fffdf8', 2.2) +
        F('M36 16 C47 19 53 31 50 42 C47 50 38 53 28 52 C40 49 45 36 36 16Z', '#dce2ea', 0.55) +
        // cascades d'aiguillons blancs pendants
        L(
            'M20 28 L19 42 M25 22 L24 46 M30 19 L29 48 M35 19 L35 48 M40 22 L41 46 M45 28 L46 42 M22 46 L21 52 M32 48 L32 54 M42 46 L43 52',
            1.4,
            '#b8c0ca',
        ) +
        HL(26, 22, 5, 2.2, -20, 0.75),

    reishi: () =>
        SHADOW(32, 58, 20, 3) +
        // pied laqué acajou
        P('M27 56 Q28 42 29 31 L36 31 Q37 42 38 56 Q32.5 58 27 56Z', '#6e1e26', 2) +
        // éventail laqué pourpre-vermillon bordé d'ivoire doré
        P('M10 31 C8 16 25 11 38 14 C50 16 56 26 51 35 C44 41 20 40 10 31Z', '#f6e2b4', 2.2) +
        P('M14 29 C13 18 26 14 37 16 C46 18 50 25 46 32 C40 37 22 36 14 29Z', '#9e202c', 1.6) +
        P('M20 27 C20 20 29 18 36 19 C41 20 44 25 41 29 C37 32 25 32 20 27Z', '#c8343c', 1.2) +
        HL(26, 22, 6, 2, -16, 0.55),
});
