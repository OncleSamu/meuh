// 1.50 : les trois machines de l'oasis (four en terre, tajine, confiserie orientale) et leurs trente-huit produits.
import { C, E, F, FC, FE, G, GD, HL, L, P, R, SHADOW, items, machines, bottle, sub } from '../kit.js';
import { plate, bowl, jar, oil, steamF, woodBoard } from '../items2.js';

const CLAY = '#c8743a',
    CLAYD = '#9a5228',
    CLAYL = '#e0975a';
const SEMO = '#f0d48a';
const dots = (list, r = 1.4, c = '#fff8e0') => list.map(([x, y]) => FC(x, y, r, c)).join('');
const seeds = (x, y, n = 6, c = '#f6e8c4') =>
    Array.from({ length: n }, (_, k) => FE(x + ((k * 7) % 13) - 6, y + ((k * 5) % 9) - 4, 1.1, 0.6, c, 1, k * 30)).join('');
const leafy = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` + P('M0 0 Q-5 -3 -4 -8 Q0 -6 0 0Z', G, 1) + P('M0 0 Q5 -3 4 -8 Q0 -6 0 0Z', GD, 1) + `</g>`;

// ---------------- les ustensiles ----------------
// le plat en terre et son couvercle conique
const tajinePot = (lid = CLAY, food = '') =>
    SHADOW(32, 58, 26, 3) +
    E(32, 48, 28, 9, CLAYD, 0, 2.4) +
    E(32, 46, 24, 6, CLAY, 0, 1.6) +
    food +
    P('M12 46 Q20 40 26 22 Q28 12 32 10 Q36 12 38 22 Q44 40 52 46Z', lid, 2.4) +
    L('M16 42 Q32 38 48 42', 1.2, 'rgba(255,255,255,.4)') +
    L('M21 34 Q32 31 43 34', 1.2, 'rgba(58,38,24,.3)') +
    C(32, 9, 3.4, lid, 1.8) +
    HL(24, 32, 2, 6, 20, 0.45);
// le plat ouvert (sans couvercle), avec ce qu'il y a dedans
const openTajine = food =>
    SHADOW(32, 58, 26, 3) + E(32, 46, 28, 10, CLAYD, 0, 2.4) + E(32, 44, 24, 7, CLAY, 0, 1.6) + food + P('M50 40 Q60 30 54 22 Q50 26 48 34Z', CLAYL, 1.6);
// une galette ronde
const flat = (c, extra = '') => SHADOW(32, 56, 26, 3) + E(32, 44, 27, 11, c, 0, 2.4) + E(32, 42, 22, 8, 'rgba(255,255,255,.18)', 0, 0) + extra;
// un plateau en cuivre
const tray = extra => SHADOW(32, 58, 28, 3) + E(32, 48, 29, 10, '#c8862a', 0, 2.4) + E(32, 47, 24, 7, '#e8b04a', 0, 1.4) + extra;
// une petite étiquette à épice
const pot = (fill, lid, ing) => jar(fill, lid, sub(ing, 22, 33, 20));
// un tapis plié

// ---------------- les produits ----------------
const D = {
    // dans les machines existantes
    rasElHanout: () =>
        pot('#c8742a', '#7a3a1e', 'cumin') +
        dots(
            [
                [26, 28],
                [36, 26],
                [30, 24],
                [40, 30],
            ],
            1.2,
            '#e8a03a',
        ),
    harissa: () => pot('#c8261e', '#3a2618', 'pepper'),
    preservedLemon: () => jar('#f0dc6a', '#c8945e', sub('lemon', 22, 33, 20)) + FC(24, 50, 3, '#f6e88a') + FC(38, 46, 3, '#f6e88a'),
    datePaste: () => pot('#7a3a1e', '#c8945e', 'date'),
    jujubeSyrup: () => bottle('#a83a22', 'jujube'),
    bitterMarmalade: () => pot('#e2681a', '#fffaf0', 'bitterOrange'),
    sesameOil: () => oil('#d8a848', 'sesame'),
    tahini: () => pot('#c8a46a', '#7a5a3a', 'sesame'),
    orangeBlossomWater: () =>
        SHADOW(32, 60, 14, 2.6) +
        P('M27 6 L37 6 L37 16 Q48 22 48 36 Q48 58 32 58 Q16 58 16 36 Q16 22 27 16Z', '#eef8ff', 2.2) +
        F('M17.6 36 Q17.6 56.4 32 56.4 Q46.4 56.4 46.4 36Z', '#f6f2e0', 0.95) +
        R(25, 2, 14, 6, 2.4, '#c8945e', 1.8) +
        sub('bitterOrange', 22, 30, 20) +
        F('M20 28 L23 26 L23 48 L20 48Z', '#fff', 0.5),
    camelCheese: () =>
        woodBoard() +
        P('M12 42 Q12 30 32 30 Q52 30 52 42 Q52 48 32 48 Q12 48 12 42Z', '#fbf3dc', 2.2) +
        E(32, 32, 19, 4, '#fffaf0', 0, 1.2) +
        dots(
            [
                [22, 40],
                [36, 42],
                [44, 38],
            ],
            1.3,
            '#e8d6aa',
        ) +
        leafy(46, 30, 0.9),
    smen: () =>
        SHADOW(32, 59, 18, 3) +
        P('M18 26 Q12 40 18 54 Q32 60 46 54 Q52 40 46 26Z', CLAY, 2.4) +
        E(32, 26, 15, 5, CLAYD, 0, 2) +
        E(32, 26, 12, 3.4, '#f2d060', 0, 1.2) +
        L('M16 40 Q32 44 48 40', 1.4, CLAYL) +
        HL(22, 38, 2, 6, 10, 0.4),
    lben: () =>
        SHADOW(32, 59, 13, 2.5) +
        P('M20 14 L44 14 L41 56 Q41 58 39 58 L25 58 Q23 58 23 56Z', '#eef8ff', 2.2) +
        F('M20.8 22 L43.2 22 L40.6 56 L23.4 56Z', '#fbf8f0', 0.95) +
        E(32, 22, 11.2, 2.4, '#ffffff', 0, 1) +
        F('M23 18 L26 18 L27 52 L25 52Z', '#fff', 0.6) +
        sub('camelMilk', 42, 40, 18),
    caravanBlanket: () =>
        SHADOW(32, 58, 26, 3) +
        R(8, 24, 48, 30, 4, '#c8945e', 2.4) +
        L('M8 30 L56 30 M8 36 L56 36 M8 42 L56 42 M8 48 L56 48', 2.4, '#8a5a2e') +
        L('M8 33 L56 33 M8 45 L56 45', 1.4, '#e8c060') +
        P('M44 24 Q58 26 56 40 Q50 32 44 30Z', '#b07a46', 2),

    // le four en terre
    kesra: () =>
        flat(
            '#e8c078',
            dots(
                [
                    [20, 42],
                    [30, 38],
                    [40, 44],
                    [26, 48],
                    [44, 40],
                ],
                1.3,
                '#c8904a',
            ) + L('M12 44 Q32 52 52 44', 1, 'rgba(58,38,24,.25)'),
        ),
    cuminBread: () => flat('#d9a458', seeds(26, 40, 8, '#8a5a2e') + seeds(40, 44, 6, '#8a5a2e') + L('M18 40 L46 40 M20 46 L44 46', 1.2, 'rgba(58,38,24,.3)')),
    sesameBread: () =>
        SHADOW(32, 56, 24, 3) +
        P('M8 44 Q8 26 32 24 Q56 26 56 44 Q56 52 32 52 Q8 52 8 44Z', '#d9a458', 2.4) +
        seeds(24, 34, 10) +
        seeds(40, 36, 10) +
        seeds(32, 42, 6),
    dateBread: () =>
        SHADOW(32, 56, 24, 3) +
        P('M10 46 Q10 30 32 28 Q54 30 54 46 Q54 52 32 52 Q10 52 10 46Z', '#c8904a', 2.4) +
        [
            [22, 38],
            [32, 36],
            [42, 39],
            [27, 45],
            [38, 45],
        ]
            .map(([x, y]) => E(x, y, 2.4, 1.6, '#6e2e10', 0, 0.9))
            .join(''),
    batbout: () =>
        SHADOW(32, 56, 26, 3) +
        E(22, 44, 14, 8, '#f0d090', 0, 2.2) +
        E(42, 40, 14, 8, '#e8c078', 0, 2.2) +
        P('M36 40 Q42 34 50 40', 'none', 1.4) +
        F('M34 40 Q42 44 52 40 Q42 38 34 40Z', '#5fa040', 0.9) +
        FC(44, 38, 1.6, '#e2412f'),

    // le tajine
    vegTajine: () =>
        openTajine(
            P('M18 44 L28 36 L30 46Z', '#f08a2a', 1.2) +
                P('M34 36 L44 38 L40 46Z', '#7ab04a', 1.2) +
                C(26, 42, 3, '#f0d060', 1) +
                C(38, 44, 3, '#e2412f', 1) +
                leafy(32, 38, 0.8),
        ),
    keftas: () =>
        plate(48) +
        [0, 1].map(k => L(`M10 ${42 - k * 8} L54 ${38 - k * 8}`, 1.6, '#8b5a2b')).join('') +
        [16, 26, 36, 46].map((x, k) => C(x, 41 - k + 0, 4.4, '#8a4a2a', 1.4) + C(x + 2, 33 - k, 4.4, '#9a5a3a', 1.4)).join('') +
        leafy(48, 46, 0.8),
    dateTajine: () =>
        openTajine(
            P('M16 44 Q22 36 32 38 Q40 36 46 44 Q32 50 16 44Z', '#8a4a2a', 1.4) +
                [
                    [22, 40],
                    [36, 40],
                    [30, 44],
                ]
                    .map(([x, y]) => E(x, y, 3, 2, '#6e2e10', 0, 1))
                    .join('') +
                dots(
                    [
                        [26, 38],
                        [40, 42],
                    ],
                    1.4,
                    '#f6e8c4',
                ),
        ),
    camelCouscous: () =>
        bowl(SEMO, 32, '#c8945e') +
        dots(
            [
                [22, 32],
                [30, 30],
                [40, 33],
            ],
            1,
            '#e0b860',
        ) +
        E(32, 31, 8, 2.4, '#fffaf0', 0, 1) +
        sub('date', 36, 18, 18),

    // la confiserie orientale
    halva: () =>
        woodBoard() +
        P('M12 44 L20 26 L52 26 L52 44Z', '#d8b878', 2.2) +
        P('M12 44 L20 26 L20 44Z', '#c8a060', 1.4) +
        L('M26 30 L46 30 M26 36 L48 36 M24 41 L50 41', 1, 'rgba(58,38,24,.25)') +
        dots(
            [
                [30, 33],
                [42, 38],
            ],
            1.4,
            '#7cc04a',
        ),
    makrout: () =>
        tray(
            [
                [20, 42],
                [32, 40],
                [44, 42],
                [26, 48],
                [38, 48],
            ]
                .map(
                    ([x, y]) =>
                        P(`M${x - 6} ${y} L${x} ${y - 4} L${x + 6} ${y} L${x} ${y + 4}Z`, '#c8862a', 1.4) + L(`M${x - 3} ${y} L${x + 3} ${y}`, 1.4, '#6e2e10'),
                )
                .join(''),
        ),
    chebakia: () =>
        tray(
            [
                [22, 44],
                [36, 42],
                [30, 50],
                [44, 48],
            ]
                .map(
                    ([x, y]) =>
                        [0, 72, 144, 216, 288]
                            .map(a => `<g transform="translate(${x} ${y}) rotate(${a})">${E(0, -3.4, 2.4, 3.4, '#a8541e', 0, 1)}</g>`)
                            .join('') + FC(x, y, 1.6, '#e8b04a'),
                )
                .join('') + seeds(32, 44, 10),
        ),
    stuffedDates: () =>
        plate(48) +
        [
            [20, 44, -20],
            [32, 40, 0],
            [44, 44, 20],
        ]
            .map(
                ([x, y, r]) =>
                    `<g transform="translate(${x} ${y}) rotate(${r})">${E(0, 0, 9, 5, '#7a3a1e', 0, 1.6)}${E(0, -1, 6, 2.4, '#f6e6c0', 0, 1)}${FE(-4, 2, 2, 1, '#fff', 0.4)}</g>`,
            )
            .join(''),
    honeyJujubes: () => jar('#e8a03a', '#a83a22', sub('jujube', 22, 31, 20)),
};
Object.assign(items, D);

// ---------------- les trois machines ----------------
Object.assign(machines, {
    // le four en terre : un dôme d'argile sur socle de grès, bouche flambante et pelle à galette
    earthOven: () =>
        SHADOW(32, 60, 28, 3) +
        // volute de fumée claire
        L('M30 6 Q27 3 31 1 M34 6 Q37 3 33.5 0.8', 1.6, 'rgba(255,255,255,.82)') +
        // socle de pierres de grès du désert
        R(5, 48, 54, 10, 2.5, '#b88652', 2.4) +
        L('M5 53 L59 53 M18 48 L18 53 M38 48 L38 53 M28 53 L28 58 M48 53 L48 58', 1.2, '#7d522a') +
        // petite cheminée d'argile coiffant le dôme
        P('M27 14 L28 6 L36 6 L37 14Z', CLAYD, 2) +
        E(32, 6, 4.4, 1.4, '#6e3418', 0, 1.5) +
        // dôme d'adobe modelé à la main avec modelé d'ombre
        P('M8 49 Q8 14 32 12 Q56 14 56 49Z', CLAY, 2.5) +
        F('M39 15 Q54 20 55 48 L43 48 Q47 28 39 15Z', CLAYD, 0.38) +
        L('M14 27 Q32 22 50 27 M11 36 Q32 31 53 36', 1.3, CLAYL) +
        HL(18, 22, 3.2, 6.5, 22, 0.32) +
        // arche de briques autour de la bouche du four
        P('M19 49 L19 37 Q19 27 32 27 Q45 27 45 37 L45 49Z', '#a45428', 2) +
        P('M22 49 L22 39 Q22 31 32 31 Q42 31 42 39 L42 49Z', '#3a2214', 2) +
        // braises et flammes vives dans le foyer
        F('M24 49 Q27 40 31 43 Q33 36 37 43 Q40 45 39 49Z', '#f58c22') +
        F('M27 49 Q30 43 32 45 Q34 42 36 49Z', '#ffe062') +
        // bûches empilées sur le côté gauche du socle
        C(11, 46, 2.4, '#8b5a2b', 1.4) +
        C(15, 46, 2.4, '#a8693a', 1.4) +
        C(13, 42.5, 2.2, '#9a6234', 1.4) +
        // pelle de boulanger en bois et galette dorée au sésame
        L('M42 53 L60 56', 3.4, '#3a2618') +
        L('M42 53 L60 56', 1.8, '#c89252') +
        E(36, 51.5, 10.5, 4.4, '#b87c3e', 6, 2) +
        E(35.5, 50.2, 8.2, 3.4, '#f0be64', 6, 1.6) +
        FC(32, 49.5, 1.1, '#b86824', 0.7) +
        FC(37, 50.8, 1.2, '#b86824', 0.7) +
        FC(39, 49.2, 0.9, '#b86824', 0.65),
    // le tajine : un grand plat sur son brasero de terre
    tajine: () =>
        SHADOW(32, 61, 26, 3) +
        P('M16 46 L48 46 L44 60 L20 60Z', '#8a5a2e', 2.2) +
        E(32, 46, 16, 4, '#3a2618', 0, 1.8) +
        FC(26, 46, 2, '#ffa630') +
        FC(36, 46, 2, '#e8501e') +
        `<g transform="translate(4 -10) scale(.88)">${tajinePot('#c8501e')}</g>` +
        steamF.replace(/M24 12/, 'M24 8'),
    // la confiserie orientale : échoppe à arche outrepassée, zelliges bleus, lanterne de laiton et présentoir de loukoums et baklavas
    orientalSweets: () =>
        SHADOW(32, 60, 28, 3) +
        // façade en stuc sable chaud avec couronnement crénelé
        R(6, 16, 52, 42, 3, '#f3dfa8', 2.4) +
        // auvent grenat bordé de pompons dorés
        P('M4 17 L60 17 L55 8 L9 8Z', '#b82c2c', 2.2) +
        L('M7 13 L57 13', 1.2, '#e8b642') +
        [10, 17, 24, 32, 40, 47, 54].map(x => FC(x, 18.5, 1.5, '#f4c842')).join('') +
        // encadrement de zelliges bleu cobalt et arche outrepassée
        P('M12 58 L12 33 Q12 20 32 20 Q52 20 52 33 L52 58Z', '#284a8e', 2.2) +
        [16, 24, 32, 40, 48].map(x => FC(x, 23.5, 1.1, '#6eb8e8')).join('') +
        P('M16 58 L16 35 Q16 25 32 25 Q48 25 48 35 L48 58Z', '#fdf4dc', 1.8) +
        // petite lanterne suspendue en laiton au sommet de l'arche
        L('M32 25 L32 28', 1.4, '#c88c28') +
        P('M29.5 31 L32 28 L34.5 31 L32 34.5Z', '#ffd24a', 1.4) +
        // présentoir en laiton martelé à deux plateaux
        L('M32 37 L32 55', 2, '#c88c28') +
        P('M26 57 L38 57 L35 54 L29 54Z', '#c88c28', 1.4) +
        E(32, 51, 13, 3.2, '#dfa038', 0, 1.8) +
        E(32, 42, 9.5, 2.5, '#dfa038', 0, 1.6) +
        // baklavas dorés losangés et cornes de gazelle sur le grand plateau
        P('M22 50 L25 46 L28 50Z', '#e8a83a', 1.2) +
        P('M29 50 L32 45.5 L35 50Z', '#f2be4a', 1.2) +
        P('M36 50 L39 46 L42 50Z', '#e8a83a', 1.2) +
        FC(32, 47.5, 1, '#5ca83a') +
        // loukoums rose et pistache poudrés sur le plateau supérieur
        R(26, 38, 4.5, 4, 1, '#f07898', 1.2) +
        R(31.5, 37.5, 4.5, 4, 1, '#84c652', 1.2) +
        FC(28, 39.5, 0.7, '#fff') +
        FC(33.5, 39, 0.7, '#fff') +
        // comptoir bas en cèdre sculpté devant l'arche
        R(8, 53, 48, 5.5, 1.5, '#9e6234', 2) +
        L('M12 55.8 L52 55.8', 1, '#d9a441'),
});

export const OASIS_DISHES = Object.keys(D);
export { tajinePot };
