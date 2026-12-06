// 1.53 : la cuisine du Grand Nord : les trois machines (poêle-four, chaudron de la taïga, sucrerie de baies) et leurs produits.
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, items, machines, sack, bottle, sub } from '../kit.js';
import { plate, bowl, jar, oil, steamF, woodBoard, wheel, scoop } from '../items2.js';

const RYE = '#6b4a2e',
    RYED = '#4a3020',
    CRUST = '#c88a4a',
    CRUSTD = '#9a6428',
    CREAM = '#fbf3dc',
    SNOW = '#f2f7fb';
const dots = (list, r = 1.4, c = '#fff8e0') => list.map(([x, y]) => FC(x, y, r, c)).join('');
const berries = (list, r, c, d) => list.map(([x, y]) => C(x, y, r, c, 1.2) + FC(x - r * 0.3, y - r * 0.3, r * 0.25, '#fff', 0.6)).join('') + (d || '');
const pot = (fill, lid, ing) => jar(fill, lid, sub(ing, 22, 33, 20));
// un pain rond, vu de dessus et un peu de côté
const round = (c, d, extra = '') =>
    SHADOW(32, 56, 26, 3) + E(32, 46, 27, 10, d, 0, 2.4) + E(32, 42, 27, 11, c, 0, 2.4) + E(32, 40, 21, 7, 'rgba(255,255,255,.14)', 0, 0) + extra;
// un pain long
const loaf = (c, d, extra = '') =>
    SHADOW(32, 57, 27, 3) +
    P('M6 44 Q6 28 32 27 Q58 28 58 44 Q58 53 32 54 Q6 53 6 44Z', c) +
    F('M8 46 Q32 54 56 46 Q54 52 32 53 Q10 52 8 46Z', d, 0.55) +
    extra +
    HL(18, 34, 6, 2.2, -10, 0.4);
const slash = (n = 3) =>
    Array.from({ length: n }, (_, k) => L(`M${18 + k * 11} 33 Q${22 + k * 11} 38 ${19 + k * 11} 44`, 1.8, 'rgba(255,255,255,.55)')).join('');
const seedsOn = (list, c = '#f6e8c4') => list.map(([x, y], k) => FE(x, y, 1.5, 0.8, c, 1, k * 40)).join('');
// un bol de soupe fumant
const soup = (fill, extra = '') => bowl(fill) + extra + steamF;

const D = {
    // dans les machines existantes
    ryeFlour: () => sack('#a89478', 'rye'),
    seaBuckthornOil: () => oil('#f0902a', 'seaBuckthorn'),
    reindeerCheese: () => wheel({ rind: '#efe3c4', rindD: '#cdb98c', side: '#e0d0a4', paste: '#fbf3dc', pasteD: '#e8d9aa' }),
    grilledCheese: () =>
        SHADOW(32, 56, 26, 3) +
        R(8, 34, 48, 20, 6, '#f3e4b8', 2.4) +
        R(8, 30, 48, 14, 6, '#fbf0cc', 2.4) +
        L('M16 32 L22 42 M26 32 L32 42 M36 32 L42 42 M46 32 L50 40', 2, '#a8662a') +
        berries(
            [
                [24, 24],
                [34, 22],
                [44, 25],
            ],
            4,
            '#f0a02a',
        ),
    reindeerKefir: () => bottle('#fffdf4', 'reindeerMilk', '#eef8ff', '#8a7a68'),
    cloudberryLiqueur: () => bottle('#e8902a', 'cloudberry', '#eef8ff', '#a83a22'),
    rowanSpirit: () => bottle('#f0efe8', 'rowan', '#eef8ff', '#d8501e'),
    qiviutScarf: () =>
        SHADOW(32, 58, 26, 3) +
        R(6, 24, 52, 24, 6, '#9a8068', 2.4) +
        [14, 26, 38, 50].map(x => L(`M${x} 26 L${x} 46`, 3, '#e6d8bf')).join('') +
        L('M8 30 Q32 34 56 30', 1.2, 'rgba(255,255,255,.35)') +
        [10, 18, 26, 34, 42, 50].map(x => L(`M${x} 48 L${x} 56`, 1.8, '#9a8068')).join(''),
    qiviutHat: () =>
        SHADOW(32, 58, 22, 3) +
        P('M12 46 Q10 20 32 20 Q54 20 52 46Z', '#9a8068', 2.4) +
        R(10, 40, 44, 14, 6, '#e6d8bf', 2.2) +
        L('M12 45 L52 45 M12 50 L52 50', 1, '#9a8068') +
        C(32, 17, 6, '#e6d8bf', 1.8) +
        HL(24, 30, 2, 7, 20, 0.35),
    qiviutBlanket: () =>
        SHADOW(32, 58, 28, 3) +
        R(6, 22, 52, 32, 4, '#7a6450', 2.4) +
        R(10, 26, 44, 24, 2, '#a8927a', 1.4) +
        P('M32 28 L44 38 L32 48 L20 38Z', '#e6d8bf', 1.4) +
        P('M32 33 L38 38 L32 43 L26 38Z', '#7a6450', 1) +
        [14, 50].map(x => P(`M${x} 32 L${x + 3} 38 L${x} 44 L${x - 3} 38Z`, '#e6d8bf', 1)).join(''),
    antlerCarving: () =>
        woodBoard() + `<g transform="translate(8 -6) scale(.8)">${items.antler()}</g>` + L('M22 40 Q28 36 34 40 M26 44 Q32 40 38 44', 1, '#7a5a30'),
    antlerKnife: () =>
        SHADOW(32, 58, 26, 3) +
        P('M30 36 L58 26 L56 36 L30 42Z', '#d6dce2', 2.2) +
        L('M32 38 L54 31', 1, '#fff') +
        P('M6 38 Q8 32 14 32 L32 36 L32 44 L14 46 Q8 46 6 38Z', '#dcc9a0', 2.4) +
        L('M12 38 L28 40', 1.2, '#b89c6c') +
        L('M8 42 Q4 48 8 52', 2.6, '#dcc9a0'),
    antlerPendant: () =>
        SHADOW(32, 58, 22, 3) +
        L('M14 8 Q14 32 32 38 Q50 32 50 8', 2, '#8a5a30') +
        C(32, 42, 11, '#dcc9a0', 2.4) +
        C(32, 42, 7, '#efe1bd', 1.2) +
        L('M28 40 Q32 36 36 40 M28 45 Q32 41 36 45', 1.2, '#a8884a') +
        HL(27, 36, 3, 1.4, -30, 0.6),
    spruceSyrup: () => bottle('#c0a844', 'spruce', '#eef8ff', '#2f6a4a'),
    gravlax: () =>
        woodBoard() +
        [0, 1, 2]
            .map(
                k =>
                    P(`M${6 + k * 19} 44 Q${14 + k * 19} 24 ${22 + k * 19} 44 Q${14 + k * 19} 51 ${6 + k * 19} 44Z`, '#f08a5a', 2) +
                    L(`M${10 + k * 19} 41 Q${14 + k * 19} 33 ${19 + k * 19} 41`, 1.2, '#fbd0b0'),
            )
            .join('') +
        [
            [14, 28, -20],
            [33, 26, 10],
            [52, 28, 25],
        ]
            .map(
                ([x, y, r]) =>
                    `<g transform="rotate(${r} ${x} ${y})">${L(`M${x} ${y} L${x} ${y - 7} M${x - 3} ${y - 4} L${x} ${y - 7} L${x + 3} ${y - 4}`, 1.4, '#2f6a4a')}</g>`,
            )
            .join(''),
    cloudberryIce: () =>
        SHADOW(32, 60, 14, 2.6) +
        P('M22 34 L42 34 L32 58Z', '#d9913d', 2.2) +
        L('M25 38 L36 40 M28 46 L38 46', 1, '#a8662a') +
        scoop(32, 26, 11, '#f0b030') +
        scoop(32, 17, 8, '#fbe6a0') +
        dots(
            [
                [28, 24],
                [37, 28],
                [31, 14],
            ],
            1.3,
            '#c8602a',
        ),
    ptarmiganPasta: () =>
        plate() +
        [24, 34, 44].map(x => E(x, 42, 6, 3.4, '#f0dc9a', 0, 1.8) + L(`M${x - 4} 42 Q${x} 39 ${x + 4} 42`, 1, '#c8a050')).join('') +
        FE(32, 36, 3.4, 4.4, '#e6d6a8', 1, 0) +
        dots(
            [
                [31, 35],
                [34, 37],
            ],
            0.9,
            '#8a5a30',
        ),
    // le poêle-four
    ryeBread: () => loaf(RYE, RYED, slash()),
    karelianPie: () =>
        SHADOW(32, 56, 26, 3) +
        E(32, 44, 27, 12, CRUST, 0, 2.4) +
        E(32, 42, 18, 7, '#f6ecc8', 0, 1.8) +
        dots(
            [
                [26, 41],
                [32, 39],
                [38, 42],
                [30, 44],
                [35, 44],
            ],
            1.2,
            '#e8d6a8',
        ) +
        E(32, 42, 24, 9, 'none', 0, 0) +
        L('M8 42 Q10 38 12 42 M14 38 Q16 34 18 38 M46 38 Q48 34 50 38 M52 42 Q54 38 56 42', 1.4, CRUSTD) +
        P('M26 40 L38 40 L36 44 L28 44Z', '#f8e060', 0),
    pulla: () =>
        loaf('#d8963c', CRUSTD) +
        L('M14 38 Q22 30 30 38 Q38 46 46 38 M16 44 Q24 36 32 44 Q40 52 48 44', 3.2, '#e8b25a') +
        dots(
            [
                [16, 36],
                [26, 34],
                [38, 38],
                [46, 40],
                [22, 44],
                [34, 46],
            ],
            1.3,
            '#fffaf0',
        ),
    seedRye: () =>
        loaf(RYE, RYED) +
        seedsOn(
            [
                [16, 36],
                [24, 32],
                [32, 36],
                [40, 32],
                [48, 38],
                [20, 44],
                [30, 42],
                [40, 44],
            ],
            '#f0d44a',
        ) +
        seedsOn(
            [
                [26, 38],
                [36, 40],
                [44, 36],
            ],
            '#fffaf0',
        ),
    nordicFlat: () =>
        round(
            '#c8a46a',
            CRUSTD,
            dots(
                [
                    [20, 40],
                    [28, 36],
                    [36, 40],
                    [44, 36],
                    [32, 44],
                    [24, 46],
                    [42, 46],
                ],
                1.3,
                '#7a5428',
            ),
        ),
    lingonPastry: () =>
        SHADOW(32, 56, 26, 3) +
        R(8, 30, 48, 24, 6, '#e0a860', 2.4) +
        R(14, 34, 36, 16, 4, CREAM, 1.6) +
        berries(
            [
                [20, 41],
                [27, 38],
                [34, 42],
                [41, 38],
                [45, 44],
                [24, 46],
                [37, 47],
            ],
            3,
            '#c0243a',
        ),
    cloudberryTart: () =>
        SHADOW(32, 56, 26, 3) +
        P('M6 38 L58 38 L53 51 Q52 54 48 54 L16 54 Q12 54 11 51Z', '#d9913d', 2.2) +
        E(32, 38, 26, 9, '#e7a948', 0, 2.2) +
        E(32, 38, 21, 6.5, '#f0b030', 0, 1.6) +
        berries(
            [
                [22, 38],
                [30, 36],
                [38, 38],
                [44, 37],
                [27, 41],
                [35, 41],
            ],
            3.2,
            '#f0a02a',
        ),
    eggPie: () =>
        round(
            '#d8a050',
            CRUSTD,
            E(32, 40, 15, 5, '#f4e8c0', 0, 1.6) +
                dots(
                    [
                        [26, 39],
                        [33, 38],
                        [39, 40],
                        [30, 42],
                    ],
                    1.2,
                    '#8a5a30',
                ) +
                L('M10 42 L14 44 M50 42 L54 44', 1.4, CRUSTD),
        ),
    ryeCookies: () =>
        SHADOW(32, 58, 26, 3) +
        [
            [20, 42],
            [42, 42],
            [31, 32],
        ]
            .map(
                ([x, y]) =>
                    C(x, y, 11, '#a8743a', 2.2) +
                    dots(
                        [
                            [x - 4, y - 2],
                            [x + 3, y - 4],
                            [x + 2, y + 4],
                            [x - 3, y + 4],
                        ],
                        1.1,
                        '#f0d44a',
                    ) +
                    HL(x - 3, y - 5, 3, 1.4, -20, 0.4),
            )
            .join(''),
    // le chaudron de la taïga
    salmonSoup: () =>
        soup(
            '#f0a05a',
            P('M24 28 L32 26 L38 30 L30 33Z', '#f08a5a', 1.4) +
                dots(
                    [
                        [40, 30],
                        [20, 31],
                    ],
                    1.5,
                    '#fffaf0',
                ) +
                L('M34 32 L38 28', 1, '#2f6a4a'),
        ),
    mushroomSoup: () =>
        soup(
            '#d8c09a',
            E(26, 30, 5, 2.6, '#a8743a', 0, 1.4) +
                E(38, 29, 4.6, 2.4, '#b88a52', 0, 1.4) +
                dots(
                    [
                        [32, 31],
                        [44, 31],
                    ],
                    1.2,
                    '#7a8a3a',
                ),
        ),
    ryePorridge: () =>
        bowl('#e8d6b0') +
        steamF +
        berries(
            [
                [26, 29],
                [33, 27],
                [40, 30],
            ],
            3,
            '#c0243a',
        ),
    lingonSoup: () =>
        soup(
            '#c0243a',
            L('M20 29 Q32 33 44 29', 1.4, '#f4a0a8') +
                dots(
                    [
                        [27, 28],
                        [38, 30],
                    ],
                    1.4,
                    '#fffaf0',
                ),
        ),
    lingonStew: () =>
        soup('#8a3a2a', E(25, 29, 4, 2.6, '#6a3a22', 0, 1.4) + E(36, 28, 4.4, 2.6, '#6a3a22', 0, 1.4)) +
        berries(
            [
                [30, 31],
                [42, 30],
                [22, 31],
            ],
            2.4,
            '#c0243a',
        ),
    nordicOmelette: () =>
        plate() +
        P('M12 42 Q14 30 32 30 Q50 30 52 42 Q32 50 12 42Z', '#f4d86a', 2.2) +
        L('M16 40 Q32 34 48 40', 1.2, '#e8b83a') +
        dots(
            [
                [24, 38],
                [34, 36],
                [42, 40],
            ],
            1.6,
            '#8a6a3a',
        ) +
        L('M30 34 L32 31 M36 35 L39 33', 1.4, '#2f6a4a'),
    kalakukko: () =>
        SHADOW(32, 56, 27, 3) +
        E(32, 46, 27, 10, RYED, 0, 2.4) +
        E(32, 42, 27, 11, '#8a6238', 0, 2.4) +
        L('M10 42 Q14 37 18 42 M16 36 Q20 31 24 36 M40 36 Q44 31 48 36 M46 42 Q50 37 54 42', 1.6, RYED) +
        E(32, 41, 15, 6, '#a8793e', 0, 1.6) +
        P('M40 40 Q50 32 59 36 Q56 40 54 41 Q60 44 56 47 Q50 44 44 44Z', '#9fb0bc', 2) +
        L('M46 39 L52 37 M47 42 L53 41', 1, '#fff') +
        FC(41, 41, 1.2, '#2a2622'),
    butterPotatoes: () =>
        bowl('#e8d6a0') +
        [
            [22, 29, 5],
            [32, 27, 5.6],
            [42, 29, 5],
        ]
            .map(([x, y, r]) => E(x, y, r, r * 0.7, '#e8c878', 0, 1.6))
            .join('') +
        R(28, 24, 9, 6, 2, '#fbe46a', 1.4) +
        L('M20 30 L22 33 M44 30 L46 33', 1, '#2f6a4a'),
    // la sucrerie de baies
    cloudberryJam: () => pot('#f0902a', '#fffaf0', 'cloudberry'),
    lingonJelly: () => pot('#b8203a', '#fffaf0', 'lingonberry'),
    buckthornLozenges: () =>
        SHADOW(32, 58, 22, 3) +
        R(12, 28, 40, 26, 5, '#e8d6a8', 2.4) +
        R(10, 22, 44, 9, 3, '#f0902a', 2) +
        [
            [20, 42],
            [30, 38],
            [40, 42],
            [26, 48],
            [36, 48],
            [45, 36],
        ]
            .map(([x, y]) => E(x, y, 4, 3, '#f0902a', 0, 1.3))
            .join(''),
    rowanJelly: () => pot('#d8501e', '#fffaf0', 'rowan'),
    cloudberryCream: () =>
        jar('#fbf0cc', '#f0a02a', sub('cloudberry', 22, 33, 20)) +
        berries(
            [
                [26, 14],
                [33, 12],
                [40, 14],
            ],
            3,
            '#f0a02a',
        ),
    berryPaste: () =>
        SHADOW(32, 58, 26, 3) +
        [
            [10, 38, '#a8203a'],
            [30, 38, '#c0402a'],
            [20, 26, '#c0243a'],
            [40, 26, '#a8203a'],
        ]
            .map(([x, y, c]) => R(x, y, 20, 16, 3, c, 1.8) + R(x + 2, y + 2, 7, 3, 1.5, 'rgba(255,255,255,.35)', 0))
            .join('') +
        dots(
            [
                [22, 48],
                [42, 48],
            ],
            1.2,
            '#fffaf0',
        ),
    spruceCandy: () =>
        SHADOW(32, 58, 22, 3) +
        [
            [20, 44],
            [34, 36],
            [44, 46],
            [26, 28],
        ]
            .map(
                ([x, y], k) =>
                    `<g transform="rotate(${k * 30} ${x} ${y})">${P(`M${x - 8} ${y} L${x - 13} ${y - 4} L${x - 13} ${y + 4}Z M${x + 8} ${y} L${x + 13} ${y - 4} L${x + 13} ${y + 4}Z`, '#2f6a4a', 1.4)}${E(x, y, 8, 5.6, '#7cc04a', 0, 1.8)}${L(`M${x - 4} ${y - 2} L${x + 3} ${y + 2}`, 1, '#e8f6c8')}</g>`,
            )
            .join(''),
    buckthornHoney: () =>
        jar('#f0a02a', '#c8862a', sub('seaBuckthorn', 22, 33, 20)) +
        dots(
            [
                [25, 48],
                [38, 50],
            ],
            1.6,
            '#fbd070',
        ),
};
Object.assign(items, D);

// ---------------- les trois machines ----------------
Object.assign(machines, {
    // le poêle-four nordique (kakelugn) : carreaux de faïence bleus, porte de laiton flambante et bûches de bouleau
    tiledStove: () =>
        SHADOW(32, 60, 26, 3) +
        // fumée douce du conduit
        L('M32 5 Q29 2.5 32.5 0.5', 1.6, 'rgba(255,255,255,.82)') +
        // tuyau de fonte supérieur
        R(27, 4, 10, 7, 1.8, '#4a4e58', 2) +
        // corniche moulurée en faïence blanche et bleue
        R(13, 10, 38, 5, 2, '#e4eef6', 2.2) +
        L('M15 12.5 L49 12.5', 1.5, '#5b8ec4') +
        // corps de faïence blanche à carreaux vernissés
        R(15, 15, 34, 34, 2, SNOW, 2.4) +
        F('M42 16 L48 16 L48 48 L42 48Z', '#b8cde0', 0.45) +
        [23, 31, 39].map(y => L(`M16 ${y} L48 ${y}`, 1, '#9ab8d6')).join('') +
        [24, 32, 40].map(x => L(`M${x} 16 L${x} 48`, 1, '#9ab8d6')).join('') +
        // petits motifs floraux bleu de Delft sur les carreaux supérieurs
        [
            [20, 19],
            [28, 19],
            [36, 19],
            [44, 19],
            [20, 27],
            [44, 27],
        ]
            .map(([x, y]) => FC(x, y, 1.3, '#4c7fb8') + FC(x - 1.5, y, 0.65, '#7aaad8') + FC(x + 1.5, y, 0.65, '#7aaad8'))
            .join('') +
        // double porte cintrée de fonte et laiton entrouverte sur les flammes
        P('M22 44 L22 32 Q22 25 32 25 Q42 25 42 32 L42 44Z', '#3a3d46', 2.2) +
        P('M24.5 43 L24.5 33 Q24.5 28 32 28 Q39.5 28 39.5 33 L39.5 43Z', '#2b1a10', 1.4) +
        F('M26 43 Q28 35 31 38 Q33 32 36 38 Q38 40 37.5 43Z', '#f59822') +
        F('M29 43 Q31 38 32.5 40 Q34 37 35 43Z', '#ffe262') +
        // barreaux et poignées de laiton
        L('M32 27 L32 43', 1.4, '#d9a43c') +
        FC(29.5, 36, 1.1, '#e8be54') +
        FC(34.5, 36, 1.1, '#e8be54') +
        // socle inférieur et niche garnie de bûches de bouleau
        R(12, 47, 40, 11, 2.2, '#e4eef6', 2.4) +
        L('M13 50 L51 50', 1.4, '#5b8ec4') +
        P('M20 58 L20 54 Q20 50.5 32 50.5 Q44 50.5 44 54 L44 58Z', '#3a2618', 1.8) +
        C(25, 55.5, 2.4, '#d9aa6e', 1.3) +
        C(30, 55.5, 2.4, '#e6be86', 1.3) +
        C(35, 55.5, 2.4, '#d9aa6e', 1.3) +
        C(39.5, 55.5, 2.2, '#e6be86', 1.3) +
        C(27.5, 52.5, 2.1, '#ebe6dc', 1.2) +
        C(32.5, 52.5, 2.1, '#ebe6dc', 1.2) +
        C(37, 52.5, 2, '#d9aa6e', 1.2) +
        HL(18.5, 22, 1.4, 5, 0, 0.55),
    // le chaudron de la taïga : trépied de bouleau, marmite de fonte suspendue et feu de camp cerclé de pierres
    taigaPot: () =>
        SHADOW(32, 61, 27, 3) +
        // troisième perche arrière du trépied
        L('M32 8 L45 52', 3.4, '#3a2618') +
        L('M32 8 L45 52', 1.7, '#b58d5e') +
        // deux perches avant en bouleau croisées et ligaturées au sommet
        L('M32 7 L8 58 M32 7 L56 58', 4.6, '#3a2618') +
        L('M32 7 L8 58 M32 7 L56 58', 2.4, '#d9c6a4') +
        L('M22 28 L25 27 M17 39 L20 38 M42 29 L45 30 M47 41 L50 42', 1.3, '#5a3c24') +
        // ligature en cuir et chaîne de fer
        R(28.5, 6.5, 7, 3.5, 1.2, '#7a4a24', 1.5) +
        L('M32 10 L32 23', 2.2, '#3a3d46') +
        C(32, 14, 1.5, 'none', 1.4) +
        C(32, 18.5, 1.5, 'none', 1.4) +
        // fumée / vapeur appétissante
        L('M25 21 Q23 16 26 12 M39 20 Q41 15 38 11', 1.5, 'rgba(255,255,255,.78)') +
        // louche en bois qui dépasse du ragoût
        L('M36 26 L46 16', 3, '#3a2618') +
        L('M36 26 L46 16', 1.5, '#c88c4a') +
        // chaudron ventru en fonte noire
        P('M17 26 L47 26 Q49 46 32 47 Q15 46 17 26Z', '#3b3e46', 2.4) +
        L('M17 31 Q32 34.5 47 31', 1.2, '#626874') +
        HL(22, 36, 2, 5.2, 12, 0.32) +
        // anses latérales et rebord
        L('M16 29 Q12.5 31 16 34 M48 29 Q51.5 31 48 34', 2, '#3a2618') +
        E(32, 26, 15.5, 4.2, '#545864', 0, 2) +
        // ragoût fumant doré-ambré garni d'herbes
        E(32, 26, 12.8, 2.8, '#c96b28', 0, 1.2) +
        FC(26, 25.8, 1.5, '#e8a23a') +
        FC(32, 26.5, 1.4, '#5ea23a') +
        FC(37, 25.5, 1.5, '#f0be58') +
        // feu de camp vif et bûches croisées dessous
        L('M18 56 L46 53 M20 53 L44 57', 4.4, '#3a2618') +
        L('M18 56 L46 53 M20 53 L44 57', 2.4, '#8b5a2b') +
        F('M21 55 C20 48 25 46 28 42 C30 46 33 43 35 41 C38 45 43 49 41 55Z', '#f2781e') +
        F('M26 55 C25 50 29 48 31.5 45 C34 48 37 51 36 55Z', '#ffe062') +
        // couronne de galets de rivière autour du feu
        [
            [17, 57, 4, 2.6, '#8a8f98'],
            [24, 58.5, 4.2, 2.5, '#9ea3ac'],
            [32, 59, 4.4, 2.5, '#7c818a'],
            [40, 58.5, 4.2, 2.5, '#9ea3ac'],
            [47, 57, 4, 2.6, '#8a8f98'],
        ]
            .map(([x, y, rx, ry, c]) => E(x, y, rx, ry, c, 0, 1.8))
            .join(''),
    // la sucrerie de baies : une grande bassine de cuivre pleine de baies, une louche
    berryKettle: () =>
        SHADOW(32, 61, 26, 3) +
        P('M8 30 Q8 58 32 58 Q56 58 56 30Z', '#c8762a', 2.4) +
        E(32, 30, 24, 6, '#e8a04a', 0, 2.2) +
        E(32, 30, 20, 4, '#8a1a2a', 0, 1.2) +
        berries(
            [
                [22, 29],
                [30, 27],
                [38, 29],
                [28, 32],
                [42, 31],
            ],
            3,
            '#c0243a',
        ) +
        berries([[34, 30]], 2.6, '#f0a02a') +
        L('M12 40 Q32 48 52 40', 1.2, 'rgba(255,255,255,.3)') +
        L('M44 26 L58 10', 2.4, '#8a5a30') +
        E(60, 8, 5, 3.4, '#c8762a', 20, 1.8) +
        HL(16, 40, 2, 8, 15, 0.4) +
        steamF,
});

export const NORD_DISHES = Object.keys(D);
