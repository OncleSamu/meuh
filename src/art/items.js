// Les produits : récoltes, produits animaux, plats et objets de l’atelier.
import {
    BLUE_B, C, E, F, FC, HL, L, P, R, SHADOW, bowlB, cone, dots, fishBody, fishOf, items, plateB, sack, shirt, stem, sub, tart, wrapped, yarn,
} from './kit.js';
import {
    mushCap, wheatHead,
} from './plants.js';

Object.assign(items, {

    carp: () =>
        fishBody(
            '#d9a441',
            '#f7e2a8',
            '#b98a24',
            [
                [20, 26],
                [28, 24],
                [36, 26],
                [24, 32],
                [32, 31],
                [40, 31],
            ]
                .map(([x, y]) => `<path d="M${x - 3} ${y} Q${x} ${y - 3} ${x + 3} ${y}" fill="none" stroke="#9c6f1f" stroke-width="1.4"/>`)
                .join('') + L('M8 36 Q4 40 6 44', 1.6),
        ),

    paintedEgg: () =>
        SHADOW(32, 57, 13, 2.5) +
        P('M32 12 C44 12 50 31 49 41 C48 51 40 56 32 56 C24 56 16 51 15 41 C14 31 20 12 32 12Z', '#f6a5b5') +
        F('M15.5 34 L22 30 L28 35 L34 30 L40 35 L46 30 L48.6 33 L48.9 38 L46 35 L40 40 L34 35 L28 40 L22 35 L15.2 39Z', '#5aa9e6') +
        F('M16 45 C24 42 40 42 48 45 L47.5 48 C40 46 24 46 16.5 48Z', '#ffd23f') +
        FC(26, 23, 2.4, '#fff', 0.9) +
        FC(37, 21, 1.8, '#6cc04a') +
        FC(31, 52, 1.8, '#fff', 0.8) +
        P('M32 12 C44 12 50 31 49 41 C48 51 40 56 32 56 C24 56 16 51 15 41 C14 31 20 12 32 12Z', 'none') +
        HL(24, 24, 3, 6, 20, 0.55),

    wheat: () => {
        const stalks = [
            [18, 20],
            [25, 13],
            [32, 9],
            [39, 13],
            [46, 20],
        ];
        return (
            stalks.map(([x, y]) => stem(`M32 56 Q${(x + 32) / 2} ${(y + 56) / 2 + 4} ${x} ${y + 8}`, '#d9a441', 2)).join('') +
            stalks.map(([x, y]) => wheatHead(x, y, 4, 0.85)).join('') +
            R(24, 38, 16, 7, 2.5, '#c8453a', 2.2)
        );
    },
});

Object.assign(items, {
    // ---- nouvelles cultures

    // ---- moulin
    flour: () => sack('#ffffff', 'wheat'),
    sugar: () => sack('#ffffff', 'beet') + FC(28, 18, 1, '#c9d3dc') + FC(36, 19, 1, '#c9d3dc'),
    cornmeal: () => sack('#f7d374', 'corn'),
    starch: () => sack('#f3efe6', 'potato'),

    // ---- four
    cherryPie: () =>
        tart(
            '#b81f3a',
            [
                [22, 37, '#e8364b'],
                [32, 35, '#e8364b'],
                [42, 38, '#e8364b'],
                [28, 41, '#e8364b'],
                [38, 41, '#e8364b'],
            ],
            true,
        ),
    peachTart: () =>
        tart(
            '#f5c06a',
            [
                [20, 37, '#ffa66b'],
                [30, 35, '#ffa66b'],
                [40, 36, '#ffa66b'],
                [26, 41, '#ffa66b'],
                [36, 41, '#ffa66b'],
                [45, 39, '#ffa66b'],
            ],
            false,
        ),

    // ---- laiterie

    // ---- pressoir

    // ---- métier à tisser
    angoraYarn: () => yarn('#f6d6e8'),

    // ---- couture
    tshirt: () => shirt('#ffffff', 'short', P('M32 42 C26 36 24 32 28 30 C30 29 32 31 32 32 C32 31 34 29 36 30 C40 32 38 36 32 42Z', '#e8364b', 1.6)),

    // ---- cuisine
    fruitSalad: () =>
        SHADOW(32, 58, 22, 3) +
        P('M8 30 L56 30 Q56 56 32 57 Q8 56 8 30Z', '#dff4ff') +
        E(32, 30, 24, 6.5, '#ffe9b0') +
        dots(
            [
                [20, 29, '#e8364b'],
                [28, 27, '#f5a623'],
                [36, 29, '#ffa66b'],
                [44, 28, '#e8364b'],
                [32, 32, '#9bd35a'],
                [24, 33, '#f5a623'],
                [41, 33, '#b81f3a'],
            ],
            3,
        ) +
        HL(16, 40, 2, 6, 15, 0.6),
    peasCarrots: () =>
        bowlB('#c6f09e') +
        dots(
            [
                [18, 30, '#7fcf4c'],
                [26, 28, '#f08a24'],
                [32, 31, '#7fcf4c'],
                [40, 28, '#7fcf4c'],
                [46, 31, '#f08a24'],
                [36, 33, '#f08a24'],
                [24, 33, '#7fcf4c'],
            ],
            2.6,
        ),

    // ---- fumoir
    fishSoup: () =>
        bowlB('#e8792a') +
        dots(
            [
                [22, 29, '#f2d49b'],
                [34, 28, '#f2d49b'],
                [42, 31, '#f2d49b'],
            ],
            3,
        ) +
        L('M24 18 Q20 12 24 6 M38 18 Q34 12 38 6', 2, '#c9d3dc'),
    fishFritters: () =>
        plateB() +
        [
            [22, 40, -15],
            [36, 38, 10],
            [30, 46, 0],
            [44, 44, -10],
        ]
            .map(([x, y, r]) => E(x, y, 9, 5.5, '#e0a040', r, 2))
            .join('') +
        C(48, 34, 4, '#ffe066', 1.6),
    carpStew: () =>
        SHADOW(32, 58, 24, 3) +
        P('M8 30 L56 30 L54 52 Q52 57 46 57 L18 57 Q12 57 10 52Z', '#c8453a') +
        L('M8 30 L2 28 M56 30 L62 28', 4) +
        E(32, 30, 24, 6.5, '#8a4a2a') +
        dots(
            [
                [22, 29, '#f2d49b'],
                [34, 28, '#f7f3ea'],
                [44, 30, '#f2d49b'],
            ],
            3,
        ) +
        FC(28, 32, 1.6, '#9bd35a') +
        FC(40, 32, 1.6, '#9bd35a'),

    // ---- confiserie
    fruitCandy: () => SHADOW(32, 56, 24, 3) + wrapped(22, 44, '#e8364b', -15) + wrapped(42, 44, '#9bd35a', 15) + wrapped(32, 28, '#f2c14e', -5),

    // ---- glacier

    // ---- savonnerie
});

Object.assign(items, {
    // ---- cultures exotiques (marchand ambulant)
});

Object.assign(items, {
    // ---- plantations
    // ---- produits des nouveaux animaux
    // ---- matériaux
    // ---- scierie et forge
    brush: () =>
        SHADOW(32, 58, 16, 3) +
        `<g transform="rotate(-35 32 32)">${R(29, 26, 6, 32, 3, '#a8693a')}${R(27, 20, 10, 8, 1, '#b8c4cc')}${P('M27 20 Q26 8 32 2 Q38 8 37 20Z', '#6b3d1e')}${F('M30 8 Q32 4 34 8 L33 12 L31 12Z', '#4b5bb8', 0.9)}</g>`,
    // ---- huilerie
    roastedSeeds: () =>
        bowlB('#8b5a2b', 34) +
        dots(
            [
                [24, 32, '#5e3a1e'],
                [32, 30, '#3a2618'],
                [40, 32, '#5e3a1e'],
                [28, 35, '#7a4a2a'],
                [36, 35, '#3a2618'],
            ],
            2.2,
        ),
    // ---- poterie
    // ---- atelier de pâtes
    // ---- teinturerie
    dyedWool: () => yarn('#e2412f'),
    // ---- joaillerie
    // ---- salon de thé
    // ---- sucrerie
    cottonCandy: () =>
        SHADOW(32, 59, 10, 2.5) +
        L('M32 58 L32 34', 3, '#f7f3ea') +
        C(26, 24, 10, '#f6a5b5') +
        C(38, 22, 11, '#f6a5b5') +
        C(32, 14, 9, '#f9c3cf') +
        HL(28, 14, 3, 2, -20, 0.6),
    pralines: () =>
        plateB() +
        [
            [22, 42],
            [34, 40],
            [44, 45],
            [30, 48],
        ]
            .map(([x, y]) => C(x, y, 6, '#8b5a2b', 1.8) + FC(x - 2, y - 2, 1.5, '#e8c38c', 0.8))
            .join(''),
    // ---- cuisine
    // ---- laiterie
    // ---- boulangerie
    blueberryPie: () =>
        tart(
            '#4b5bb8',
            [
                [24, 36, BLUE_B],
                [40, 38, BLUE_B],
                [32, 41, BLUE_B],
            ],
            true,
        ),
    // ---- pressoir, glacier, savonnerie, couture
    blueberryIce: () =>
        cone([[32, 24, 12, '#8a96e0']]) +
        dots(
            [
                [28, 20, BLUE_B],
                [36, 26, BLUE_B],
            ],
            1.8,
        ),
    colorSweater: () => shirt('#e2412f', 'long', L('M17 36 L47 36 M17 44 L47 44', 2.6, '#ffd23f')),
});

Object.assign(items, {
});

Object.assign(items, {
});

Object.assign(items, {
    alpacaYarn: () => yarn('#e8c38c') + C(18, 20, 6, '#f7ecd8', 1.6),
    alpacaScarf: () =>
        SHADOW(32, 58, 22, 3) +
        P('M12 14 Q32 26 52 14 L54 24 Q32 36 10 24Z', '#4b5bb8') +
        P('M40 26 L50 56 L40 58 L32 30Z', '#4b5bb8') +
        L('M14 20 Q32 30 52 19 M38 34 L46 54', 1.4, '#f7ecd8') +
        L('M40 58 L40 62 M44 57 L45 62 M48 56 L49 61', 1.6, '#4b5bb8'),
});

Object.assign(items, {
    mackerel: () => fishOf('#3f8f9e', '#eef3f6', '#2f6f7a', L('M14 24 Q20 20 24 26 Q28 20 32 26 Q36 20 40 26', 1.6, '#1f4f5a')),
    cannedSardines: () => SHADOW(32, 56, 24, 3) + R(8, 30, 48, 22, 10, '#c9d3dc') + R(12, 26, 40, 8, 4, '#e8364b') + sub('sardine', 18, 30, 26),
    peeledTomatoes: () =>
        SHADOW(32, 58, 16, 3) +
        R(16, 18, 32, 38, 3, '#e2412f') +
        R(14, 14, 36, 6, 2, '#c9d3dc') +
        R(14, 52, 36, 6, 2, '#c9d3dc') +
        C(32, 36, 8, '#fff', 1.6) +
        sub('tomato', 25, 29, 14),
    grilledMackerel: () => plateB() + `<g transform="translate(10 14) scale(.7)">${items.mackerel()}</g>` + L('M20 40 L44 36 M20 46 L44 42', 1.6, '#3a2618'),
});

Object.assign(items, {
});

Object.assign(items, {
    mushroom: () => SHADOW(32, 58, 22, 3) + mushCap(22, 44, 1) + mushCap(40, 40, 1.2) + mushCap(32, 50, 0.7, '#e8a93a'),
    linenShirt: () => shirt('#efe6d2', 'long', L('M32 18 L32 54', 1.4, '#c9b99a') + FC(32, 26, 1.4, '#a8693a') + FC(32, 36, 1.4, '#a8693a')),
    mushroomOmelette: () => plateB() + P('M14 44 C14 30 50 30 50 44Z', '#ffd95a') + L('M14 44 L50 44', 2) + mushCap(26, 38, 0.45) + mushCap(38, 36, 0.4),
    mushroomRisotto: () => bowlB('#f3e2b0') + mushCap(24, 30, 0.4) + mushCap(38, 29, 0.45) + FC(32, 26, 1.6, '#6cc04a'),
    vanillaIce: () =>
        cone([
            [32, 24, 11, '#fff7d6'],
            [32, 12, 8, '#fbefc0'],
        ]) + L('M26 22 L28 26 M36 18 L37 22', 1.4, '#3a2618'),
    witchCandy: () =>
        SHADOW(32, 56, 24, 3) +
        P('M10 34 Q32 22 54 34 L48 54 L16 54Z', '#5e3a1e') +
        E(32, 34, 22, 6, '#3a2618') +
        [
            [22, 30, '#f5913b'],
            [32, 28, '#8e6fb5'],
            [42, 30, '#9be06b'],
        ]
            .map(([x, y, c]) => C(x, y, 4.4, c, 1.6))
            .join('') +
        L('M12 40 Q8 30 14 24', 1.8, '#8a8f98'),
    sugarEggs: () =>
        SHADOW(32, 57, 24, 3) +
        P('M12 40 Q32 30 52 40 L48 56 L16 56Z', '#e8c38c') +
        [
            [22, 36, '#f6a5b5'],
            [32, 32, '#8fd0f7'],
            [42, 36, '#9be06b'],
        ]
            .map(([x, y, c]) => E(x, y, 6, 8, c, 0, 1.6) + L(`M${x - 5} ${y} L${x + 5} ${y}`, 1.2, '#fff'))
            .join(''),
});

// ---------------- le verger (bêta 2) ----------------
Object.assign(items, {
});
