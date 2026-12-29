// Les reines du rucher : une abeille couronnée. Son premier trait donne la couleur de sa robe, le deuxième ce qu'elle porte,
// le troisième la pierre de sa couronne ; un trait rare lui donne une couronne haute et un halo.
// Plus les pictogrammes des seize traits, la ruchette, la cellule royale et le miel mûr.
import { ui, O, P, C, E, R, L, F, FC, FE, HL, SHADOW, svg, items } from './kit.js';
import { REINE_TRAITS } from '../data/reines.js';

const G = (t, s) => `<g transform="${t}">${s}</g>`;

// robe : clair, soutenu, ombre
const ROBE = {
    travailleuse: ['#ffd23f', '#e0a020', '#b87a12'],
    econome: ['#d9b27a', '#b98848', '#8f6430'],
    patiente: ['#f2a93b', '#d07f1c', '#a35f10'],
    gourmande: ['#f58a5c', '#d9623a', '#ad4526'],
    fidele: ['#f6a5b8', '#dd7390', '#b5526e'],
    curieuse: ['#8fd0ee', '#55a5cf', '#3b7ea6'],
    frileuse: ['#cfe6f4', '#93bcd6', '#6c97b3'],
    rustique: ['#a9b58a', '#7d8c5c', '#5d6a42'],
    sobre: ['#f0d9a8', '#d3b06a', '#a98745'],
    batisseuse: ['#f7c95a', '#cf8f2a', '#9d671a'],
    douce: ['#fbd3dc', '#eba5b6', '#c97d91'],
    feconde: ['#b9e08a', '#84ba52', '#5f9236'],
    royale: ['#c9a2e6', '#9a6bc4', '#744a9c'],
    doree: ['#ffe681', '#f2c230', '#c8921a'],
    deuxfleurs: ['#f79ac0', '#d8609a', '#a84275'],
    lignee: ['#e8707a', '#c23f4e', '#8f2a38'],
};
const GEMS = { travailleuse: '#ffb52e', econome: '#b98848', patiente: '#e8902c', gourmande: '#e8602c', fidele: '#e84a78', curieuse: '#3f9ad8', frileuse: '#9fd4f0', rustique: '#6f8f3e', sobre: '#d9b45a', batisseuse: '#d08a2a', douce: '#f79ab4', feconde: '#6cc04a', royale: '#9a5fd0', doree: '#ffe14a', deuxfleurs: '#e0509a', lignee: '#d0303f' };

const petals = (x, y, r, c, heart = '#ffd23f', n = 5) =>
    Array.from({ length: n }, (_, k) => {
        const a = (k / n) * 2 * Math.PI - Math.PI / 2;
        return C(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, c, 1.4);
    }).join('') + C(x, y, r * 0.62, heart, 1.3);
const heart = (x, y, s, c) => G(`translate(${x} ${y}) scale(${s})`, P('M0 9 C-11 1 -9 -8 -4 -8 C-1.5 -8 0 -6 0 -4 C0 -6 1.5 -8 4 -8 C9 -8 11 1 0 9Z', c, 2.2 / s) + HL(-4.4, -3.6, 1.8, 1.2, -30, 0.7));
const drop = (x, y, s, c, h) => G(`translate(${x} ${y}) scale(${s})`, P('M0 -10 C5 -3 8 1 8 5 A8 8 0 0 1 -8 5 C-8 1 -5 -3 0 -10Z', c, 2.2 / s) + FE(-3, 4, 1.8, 3, h, 0.9, 20));
const hexa = (x, y, r, f, w = 1.8) => P(`M${x} ${y - r} L${x + r * 0.87} ${y - r / 2} L${x + r * 0.87} ${y + r / 2} L${x} ${y + r} L${x - r * 0.87} ${y + r / 2} L${x - r * 0.87} ${y - r / 2}Z`, f, w);
const crown = (x, y, s, high, gem) =>
    G(
        `translate(${x} ${y}) scale(${s})`,
        P(high ? 'M-9 4 L-11 -8 L-5 -3 L0 -12 L5 -3 L11 -8 L9 4Z' : 'M-8 4 L-9 -5 L-4 -1.4 L0 -7 L4 -1.4 L9 -5 L8 4Z', '#ffd23f', 2 / s) +
            F(high ? 'M2 4 L4 -2 L5 -3 L11 -8 L9 4Z' : 'M2 4 L4 -1.4 L9 -5 L8 4Z', '#d99a1c', 0.55) +
            L('M-8 1.4 L8 1.4', 1.2, '#a8700f') +
            (high ? C(-11, -8.6, 1.5, '#fff3c0', 1.1) + C(11, -8.6, 1.5, '#fff3c0', 1.1) + C(0, -12.6, 1.7, '#fff3c0', 1.1) : '') +
            C(0, high ? -2 : -0.6, high ? 2.3 : 1.9, gem, 1.1),
    );
const bee = (x, y, s = 1, rot = 0) =>
    G(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, E(-1.6, -4.6, 3.2, 2.4, '#eef8ff', -24, 1.3) + E(2.6, -4.6, 2.8, 2.2, '#eef8ff', 20, 1.3) + E(0, 0, 5.4, 3.8, '#ffd23f', 0, 1.8) + L('M-1.8 -3 L-1.8 3 M1.2 -3.2 L1.2 3.2', 1.7) + FC(3.6, -0.7, 0.85, O));

// ---------------- les pictogrammes des traits (64 × 64) ----------------
const ART = {
    // l'abeille chargée d'un seau de miel
    travailleuse: () =>
        SHADOW(32, 57, 17, 2.6) +
        bee(31, 21, 2.5, -8) +
        L('M27 31 Q27 38 23 41 M36 31 Q37 38 41 41', 2) +
        P('M20 40 L44 40 L41 55 Q32 58 23 55Z', '#a9703a', 2.2) +
        E(32, 40, 12, 3.2, '#f5a81f', 0, 2) +
        L('M21.6 48 Q32 51 42.4 48', 1.6, '#6e4420') +
        FE(28, 39.4, 4, 1, '#ffe08a', 0.9),
    // des pots rangés sur une étagère
    econome: () =>
        SHADOW(32, 58, 24, 2.6) +
        [[14, 30], [32, 30], [50, 30]].map(([x]) => R(x - 7, 15, 14, 16, 3, '#f5a81f', 2) + R(x - 8, 11, 16, 5.4, 2, '#e9dcc0', 1.9) + FE(x - 3.4, 23, 1.3, 4, '#ffe08a', 0.9)).join('') +
        R(5, 31, 54, 5, 1.5, '#a9703a', 2.1) +
        [[23, 0], [41, 0]].map(([x]) => R(x - 7, 40, 14, 14, 3, '#e08a18', 2) + R(x - 8, 37, 16, 5, 2, '#e9dcc0', 1.9) + FE(x - 3.4, 48, 1.3, 3.4, '#ffd27a', 0.9)).join('') +
        R(5, 53, 54, 5, 1.5, '#a9703a', 2.1),
    // un sablier où coule le miel
    patiente: () =>
        SHADOW(32, 59, 17, 2.6) +
        F('M19 13 L45 13 Q45 25 34.4 32 Q45 39 45 51 L19 51 Q19 39 29.6 32 Q19 25 19 13Z', '#e6f4f8') +
        F('M22.4 21 L41.6 21 Q40 26.4 32 31.4 Q24 26.4 22.4 21Z', '#f5a81f') +
        F('M20 51 Q21 44.6 32 43 Q43 44.6 44 51Z', '#f5a81f') +
        L('M32 31 L32 43', 2.4, '#f5a81f') +
        `<path d="M19 13 L45 13 Q45 25 34.4 32 Q45 39 45 51 L19 51 Q19 39 29.6 32 Q19 25 19 13Z" fill="none" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>` +
        L('M23.4 17 L23.8 20', 2, '#fff') +
        R(14, 7.4, 36, 6.4, 2.4, '#a9703a', 2.2) +
        R(14, 50.6, 36, 6.4, 2.4, '#a9703a', 2.2) +
        L('M18 10 L34 10 M18 53.2 L34 53.2', 1.3, '#d29a5e'),
    // une tartine de miel croquée
    gourmande: () =>
        SHADOW(32, 57, 21, 2.8) +
        P('M12 24 C7 17 14 9 23 11 C29 7 38 7 42 11 C52 9 57 17 52 24 L52 49 Q52 54 47 54 L17 54 Q12 54 12 49Z', '#c98444', 2.4) +
        F('M16 24 C12.6 18.4 17.4 13.6 24 15 C29.6 11.4 37 11.4 41 15 C48 13.6 51.4 18.4 48 24 L48 47 Q48 50 45 50 L19 50 Q16 50 16 47Z', '#f7e0ae') +
        P('M19 25 C17 19 22 17.4 26 18.6 C31 15 38 16 40 19 C46 18 47 23 45 27 L45 36 C45 40 41 40 41 36.6 C41 34 37.6 34 37.6 37 L37.6 42 C37.6 46 33 46 33 42 L33 38 C33 35 29 35 29 38 C29 41.6 24.6 41.6 24.6 38 L24.6 34 C24.6 31 19 33 19 28Z', '#f5a81f', 1.8) +
        FE(27, 23, 4.4, 1.5, '#ffe08a', 0.9, -10),
    // deux cœurs liés
    fidele: () => SHADOW(32, 57, 17, 2.6) + heart(24.6, 28, 1.9, '#f79ab4') + heart(38, 36, 2.1, '#e84a68'),
    // la loupe sur une fleur
    curieuse: () =>
        SHADOW(31, 58, 18, 2.6) +
        L('M40 41 L52 54', 8.4) +
        L('M40 41 L52 54', 4.4, '#a9703a') +
        C(27, 27, 18, '#d9eef6', 2.6) +
        petals(27, 27, 6.6, '#f79ac0') +
        `<circle cx="27" cy="27" r="16.2" fill="none" stroke="#e9b83a" stroke-width="3"/>` +
        L('M15.6 22 Q17.6 16.6 22 14.8', 2.2, '#fff'),
    // l'abeille en écharpe, sous le soleil d'été
    frileuse: () =>
        C(47, 16, 8, '#ffd23f', 2) +
        L('M47 3.6 L47 5.4 M59.4 16 L57.6 16 M55.8 7.2 L54.6 8.4 M38.2 7.2 L39.4 8.4 M55.8 24.8 L54.6 23.6', 2.2, '#e9902a') +
        SHADOW(29, 57, 17, 2.6) +
        E(28, 41, 17, 14, '#ffd23f', 0, 2.4) +
        F('M36 53 Q45 48 45 41 Q45 34 39 30 Q42 44 30 55Z', '#d99a1c', 0.6) +
        L('M20 30 Q17 41 21 52.6 M35 29 Q38 41 34 53.6', 3.4) +
        P('M9.6 34 Q28 44 46.6 33 L47.6 39.6 Q28 51 9 41Z', '#d9483b', 2.1) +
        P('M37 41.6 L44 39.6 L48 53 L41 55Z', '#d9483b', 2) +
        L('M42 51.6 L42.8 54.4 M45 50.8 L45.8 53.4', 1.4) +
        L('M17 39.4 L16 44.6 M26 41.6 L26 47 M35 40.4 L36 46', 1.7, '#ffd9d0') +
        C(22, 32, 1.6, O, 0.4) + C(32, 32, 1.6, O, 0.4),
    // le sapin et le flocon
    rustique: () =>
        SHADOW(28, 58, 17, 2.6) +
        R(24, 48, 8, 9.4, 1.4, '#8a5a2e', 2.1) +
        P('M28 6 L40 22 L35 22 L45 35 L39 35 L49 49 L7 49 L17 35 L11 35 L21 22 L16 22Z', '#4f8a4a', 2.4) +
        F('M28 6 L40 22 L35 22 L45 35 L39 35 L49 49 L31 49 Q36 30 28 6Z', '#35663a', 0.6) +
        P('M28 6 L34.6 14.8 Q31 17 28 14.6 Q25 17 21.4 14.8Z', '#fff', 1.6) +
        L('M15 34 Q20 37 25 34 M11 47.6 Q19 51 27 47.4', 2.6, '#fff') +
        G('translate(50 17)', L('M0 -8 L0 8 M-7 -4 L7 4 M-7 4 L7 -4', 4.4) + L('M0 -8 L0 8 M-7 -4 L7 4 M-7 4 L7 -4', 2, '#cfeaf8')),
    // une goutte d'eau et son cactus
    sobre: () =>
        SHADOW(31, 58, 22, 2.8) +
        P('M17 57 L17 21 Q17 12 25 12 Q33 12 33 21 L33 57Z', '#7fae5a', 2.4) +
        P('M17 41 Q7 41 7 32 L7 29 Q7 25.6 10.4 25.6 Q13.6 25.6 13.6 29 L13.6 32 Q13.6 34.4 17 34.4Z', '#7fae5a', 2.2) +
        P('M33 45 Q42 45 42 37 L42 34.6 Q42 31.4 39 31.4 Q36 31.4 36 34.6 L36 37 Q36 38.8 33 38.8Z', '#7fae5a', 2.2) +
        L('M22.4 19 L22.4 53 M28 19 L28 53', 1.4, '#4f7a38') +
        petals(25, 10.6, 3, '#f79ac0') +
        P('M9 57 Q31 52 54 57 L52 60 L11 60Z', '#e8c98a', 1.9) +
        drop(50, 20, 1.15, '#5bb8ec', '#d6f1ff'),
    // la truelle et les alvéoles
    batisseuse: () =>
        SHADOW(32, 58, 21, 2.6) +
        [[18, 45], [32, 45], [46, 45], [25, 33], [39, 33]].map(([x, y], k) => hexa(x, y, 8, k % 2 ? '#f5a81f' : '#ffd873', 2) + FE(x - 2.4, y - 2.6, 2, 1.2, '#fff4c8', 0.85, -30)).join('') +
        G('translate(43 17) rotate(38)', P('M-7 -1 L7 -1 L0 14Z', '#d5dde0', 2) + F('M0 -1 L7 -1 L0 14Z', '#9aa9ae', 0.6) + L('M0 -1 L0 -6', 3.4) + R(-3, -15, 6, 10, 2.4, '#c8603a', 1.9)),
    // une plume posée sur un cœur
    douce: () =>
        SHADOW(32, 57, 17, 2.6) +
        heart(32, 34, 2.7, '#f7a9ba') +
        G('translate(36 31) rotate(38)', P('M0 21 C-9 11 -9 -8 0 -21 C9 -8 9 11 0 21Z', '#fffaf0', 2.1) + F('M0 21 C9 11 9 -8 0 -21Z', '#dfe7ea', 0.8) + L('M0 26 L0 -13 M0 -4 L-4 -8 M0 3 L-5 -1 M0 10 L-5 6 M0 -4 L4 -8 M0 3 L5 -1 M0 10 L5 6', 1.4, '#8d9a9f')),
    // le berceau d'alvéoles et trois petites couronnes
    feconde: () =>
        SHADOW(32, 57, 23, 2.6) +
        [[14, 40], [32, 40], [50, 40]].map(([x, y], k) => hexa(x, y, 11, k === 1 ? '#ffd873' : '#f8c14c', 2.2) + E(x, y + 1.4, 5, 6, '#fffaf0', 0, 1.6) + FC(x - 1.8, y, 0.9, O) + FC(x + 1.8, y, 0.9, O) + L(`M${x - 1.4} ${y + 2.6} Q${x} ${y + 3.8} ${x + 1.4} ${y + 2.6}`, 1)).join('') +
        [[14, 25], [32, 23], [50, 25]].map(([x, y]) => crown(x, y, 0.82, false, '#e84a68')).join(''),
    // le pot de gelée royale
    royale: () =>
        SHADOW(32, 58, 17, 2.8) +
        P('M16 29 L48 29 L46 53 Q45.4 57 41 57 L23 57 Q18.6 57 18 53Z', '#f8efdc', 2.4) +
        F('M36 29 L48 29 L46 53 Q45.4 57 41 57 L36 57Z', '#ddc9e8', 0.8) +
        R(13, 23.6, 38, 7, 2.6, '#9a6bc4', 2.2) +
        L('M17 26.4 L33 26.4', 1.5, '#d4b4ec') +
        drop(32, 44, 0.86, '#fff6c8', '#fff') +
        crown(32, 15, 1.12, true, '#e84a68'),
    // la goutte d'or qui brille
    doree: () =>
        SHADOW(32, 58, 15, 2.6) +
        P('M32 7 C41 20 48 28 48 38.6 A16 16 0 0 1 16 38.6 C16 28 23 20 32 7Z', '#ffd23f', 2.5) +
        F('M32 7 C41 20 48 28 48 38.6 A16 16 0 0 1 30 54.4 Q46 42 32 7Z', '#dd9a18', 0.62) +
        FE(24.6, 37, 2.8, 6, '#fffbe0', 0.95, 14) +
        [[53, 15, 1], [11, 19, 0.8], [54, 50, 0.7]].map(([x, y, s]) => G(`translate(${x} ${y}) scale(${s})`, P('M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z', '#fff3b8', 1.6))).join(''),
    // deux fleurs sur la même tige
    deuxfleurs: () =>
        SHADOW(32, 58, 15, 2.6) +
        L('M32 57 L32 44 Q31 34 21 29 M32 45 Q34 33 44 27', 5.4) +
        L('M32 57 L32 44 Q31 34 21 29 M32 45 Q34 33 44 27', 2.4, '#5fa845') +
        P('M32 53 Q23 53 20 46 Q29 44 32 53Z', '#6cc04a', 1.7) +
        petals(19.5, 23.6, 7, '#b48ae0') +
        petals(45, 20.6, 7.4, '#f7809f'),
    // l'arbre de famille
    lignee: () =>
        SHADOW(32, 58, 17, 2.6) +
        P('M27.6 57 Q30 46 27 38 L16 30 L18 27 L30 33 L30.4 20 L34 20 L34.4 33 L46 27 L48 30 L37 38 Q34 46 36.4 57Z', '#a9703a', 2.1) +
        [[14, 24, 10], [50, 24, 10], [32, 15.4, 12]].map(([x, y, r]) => C(x, y, r, '#7cc255', 2.3) + FE(x - r * 0.35, y - r * 0.45, r * 0.34, r * 0.2, '#d2f0a8', 0.9, -25)).join('') +
        heart(14, 24.6, 0.56, '#f0566e') + heart(50, 24.6, 0.56, '#f0566e') + crown(32, 17.4, 0.86, false, '#e84a68'),
};
for (const k in ART) ui['rt_' + k] = ART[k];

// ---------------- la reine ----------------
// ce qu'elle porte : le pictogramme de son deuxième trait, dans un médaillon au bout d'un ruban
const locket = trait => L('M43 47 Q48 45 50.6 47', 3.6) + L('M43 47 Q48 45 50.6 47', 1.6, '#d9483b') + C(52, 52, 9.4, '#fff3d6', 2) + `<g transform="translate(44 44) scale(.25)">${ART[trait]()}</g>`;

export function reineArtOf(tr) {
    const [a, b, c] = tr;
    const [light, mid, dark] = ROBE[a] || ROBE.travailleuse;
    const rare = tr.some(t => REINE_TRAITS[t] && REINE_TRAITS[t].r);
    const cx = 28;
    return (
        (rare ? FC(cx, 30, 27, '#fff0a8', 0.55) + FC(cx, 30, 21, '#fff7d0', 0.6) : '') +
        SHADOW(cx, 60, 15, 2.4) +
        // les ailes, derrière
        E(12, 31.6, 11, 6.2, '#e4f3fb', 28, 1.9) + E(44, 31.6, 11, 6.2, '#e4f3fb', -28, 1.9) +
        E(14.6, 40, 8, 4.6, '#d3e9f5', -10, 1.7) + E(41.4, 40, 8, 4.6, '#d3e9f5', 10, 1.7) +
        L('M6 28 Q12 31 18 34 M50 28 Q44 31 38 34', 1, '#a7c9da') +
        // l'abdomen long d'une reine
        P(`M${cx} 60 C${cx - 7} 56 ${cx - 11} 49 ${cx - 10} 41 C${cx - 9} 34 ${cx + 9} 34 ${cx + 10} 41 C${cx + 11} 49 ${cx + 7} 56 ${cx} 60Z`, light, 2.3) +
        F(`M${cx} 60 C${cx + 7} 56 ${cx + 11} 49 ${cx + 10} 41 Q${cx + 8} 36.6 ${cx + 3} 36 Q${cx + 7} 48 ${cx} 60Z`, mid, 0.8) +
        F(`M${cx - 9.6} 43.6 Q${cx} 47.6 ${cx + 9.8} 43.6 L${cx + 9.4} 47.6 Q${cx} 51.4 ${cx - 9} 47.6Z M${cx - 7.6} 51 Q${cx} 54.6 ${cx + 7.6} 51 L${cx + 5.2} 54.6 Q${cx} 57 ${cx - 5.2} 54.6Z`, O, 0.86) +
        // la collerette de fourrure
        P(`M${cx - 11} 35 Q${cx - 13} 31 ${cx - 9} 29.6 Q${cx} 25 ${cx + 9} 29.6 Q${cx + 13} 31 ${cx + 11} 35 Q${cx + 9} 38.4 ${cx + 6} 37 Q${cx + 3} 40.4 ${cx} 37.6 Q${cx - 3} 40.4 ${cx - 6} 37 Q${cx - 9} 38.4 ${cx - 11} 35Z`, '#fff6e2', 2) +
        // les antennes et la tête
        L(`M${cx - 6} 13 Q${cx - 10} 9 ${cx - 14} 10 M${cx + 6} 13 Q${cx + 10} 9 ${cx + 14} 10`, 2) + C(cx - 14.4, 10.2, 1.8, dark, 1.4) + C(cx + 14.4, 10.2, 1.8, dark, 1.4) +
        E(cx, 22.6, 12.4, 10.8, light, 0, 2.3) +
        F(`M${cx + 12} 21 A12.4 10.8 0 0 1 ${cx - 4} 33 Q${cx + 8} 31 ${cx + 12} 21Z`, mid, 0.75) +
        HL(cx - 6, 17, 3, 1.6) +
        // le visage
        E(cx - 5, 23, 2.3, 3, O, 0, 0.4) + E(cx + 5, 23, 2.3, 3, O, 0, 0.4) + FC(cx - 4.2, 21.8, 0.9, '#fff') + FC(cx + 5.8, 21.8, 0.9, '#fff') +
        L(`M${cx - 7.6} 20 L${cx - 9.2} 18.8 M${cx + 7.6} 20 L${cx + 9.2} 18.8`, 1.3) +
        FE(cx - 8.4, 26.6, 2, 1.3, '#f0607a', 0.55) + FE(cx + 8.4, 26.6, 2, 1.3, '#f0607a', 0.55) +
        L(`M${cx - 2.4} 27.6 Q${cx} 29.6 ${cx + 2.4} 27.6`, 1.5) +
        crown(cx, rare ? 12.8 : 10.4, rare ? 0.82 : 0.95, rare, GEMS[c] || '#e84a68') +
        (b ? locket(b) : '')
    );
}
export const reineSvg = id => svg(reineArtOf(id.slice(6).split('_')));

// ---------------- la ruchette, la cellule royale, la place vide ----------------
ui.ruchette = () =>
    SHADOW(32, 59, 21, 2.8) +
    R(17, 50, 5, 8, 1.4, '#7a4a24', 2) + R(42, 50, 5, 8, 1.4, '#7a4a24', 2) +
    R(13, 27, 38, 25, 3, '#8ec6df', 2.4) +
    F('M36 27 L48 27 Q51 27 51 30 L51 49 Q51 52 48 52 L36 52Z', '#5f9dbb', 0.55) +
    L('M17 32.4 L30 32.4 M17 38 L24 38', 1.4, '#c9e8f4') +
    P('M26 52 L26 47 Q26 41.6 32 41.6 Q38 41.6 38 47 L38 52Z', '#3a2214', 1.9) +
    R(22, 50.6, 20, 3.8, 1.4, '#c88c3a', 1.8) +
    P('M8 27 L13 17.4 Q14 15.6 16 15.6 L48 15.6 Q50 15.6 51 17.4 L56 27 Q56.6 29.4 54 29.4 L10 29.4 Q7.4 29.4 8 27Z', '#d9694a', 2.3) +
    L('M15 21 L36 21', 1.8, '#f2a187') +
    bee(52, 10, 0.95, -14);
ui.celluleRoyale = () =>
    R(8, 6, 48, 13, 3, '#a9703a', 2.2) + L('M12 10 L40 10', 1.5, '#d29a5e') +
    [[15, 24], [49, 24], [21, 33.6], [43, 33.6]].map(([x, y]) => hexa(x, y, 7, '#f8c14c', 2) + FE(x - 2, y - 2, 1.8, 1, '#fff4c8', 0.85, -30)).join('') +
    P('M22 18 C20 30 22 36 23.4 43 C24.6 52 28 58 32 58 C36 58 39.4 52 40.6 43 C42 36 44 30 42 18Z', '#f3d79a', 2.4) +
    F('M35 18 L42 18 C44 30 42 36 40.6 43 C39.4 52 36 58 32 58 Q38 44 35 18Z', '#cfa050', 0.6) +
    L('M24 27 Q32 31 40.6 27 M24.6 36 Q32 40 40 36 M26 45 Q32 48.4 38.4 45', 1.7, '#b0823a') +
    FE(27.6, 25, 1.6, 3.4, '#fff7dc', 0.9) + crown(32, 21, 0.8, false, '#e84a68');
// la ruche pleine laissée tranquille : le pot de miel et sa lune
ui.mielMur = () => `<g transform="translate(-3 13) scale(.8)">${items.honey()}</g>` + P('M51 4 A10 10 0 1 0 61.4 18 A9.4 9.4 0 0 1 51 4Z', '#ffe58a', 2);
// le portrait type, pour le guide et les annonces
ui.reine = () => reineArtOf(['travailleuse', 'fidele']);
