// 1.298 : la ferme de l'arboriculteur. Les trois formes d'un arbre conduit, le vieil arbre à ses dix âges, la cidrerie.
import { C, E, F, FC, FE, HL, L, O, P, R, SHADOW, svg, ui } from '../kit.js';
import { tree } from '../plants.js';
import { fruitOf, leavesOf } from './greffes.js';

const limb = (d, w = 4) => L(d, w + 2.6) + L(d, w, '#8b5a2b');
// un feuillage d'un seul tenant : les ronds se touchent, le contour fait le tour de l'ensemble
const touffe = (ronds, [light, mid, dark], trait = 2.2) =>
    ronds.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + trait / 2}" fill="${O}"/>`).join('') +
    ronds.map(([x, y, r]) => FC(x, y, r - trait / 2, dark)).join('') +
    ronds.map(([x, y, r]) => FC(x - r * 0.08, y - r * 0.14, r * 0.86 - trait / 2, mid)).join('') +
    ronds.map(([x, y, r]) => FE(x - r * 0.25, y - r * 0.45, r * 0.42, r * 0.24, light, 0.8, -18)).join('');

// ======================= les formes =======================
const FORMES = {
    // une coupe : quatre charpentières, le cœur ouvert
    gobelet: (lv, fr) =>
        SHADOW(32, 58, 16, 3) +
        limb('M32 57 L32 46', 6.4) +
        limb('M32 48 Q20 46 13 29') +
        limb('M32 48 Q44 46 51 29') +
        limb('M32 47 Q27 38 25 24', 3) +
        limb('M32 47 Q37 38 39 24', 3) +
        touffe([[24, 15, 6.5], [40, 15, 6.5]], lv, 2) +
        touffe([[11, 32, 7], [9, 22, 6.5], [16, 24, 7]], lv, 2) +
        touffe([[53, 32, 7], [55, 22, 6.5], [48, 24, 7]], lv, 2) +
        fr([[11, 31], [53, 31], [24, 16], [40, 16], [15, 22], [49, 22]]),
    // à plat contre ses fils, trois étages de bras
    palmette: (lv, fr) =>
        SHADOW(32, 58, 25, 2.6) +
        [18, 31, 44].map(y => L(`M6 ${y} L58 ${y}`, 1.1, '#8f8a80')).join('') +
        R(3.6, 9, 4.4, 49, 1.4, '#a8763e', 1.9) +
        R(56, 9, 4.4, 49, 1.4, '#a8763e', 1.9) +
        limb('M32 57 L32 14', 4.2) +
        [18, 31, 44].map(y => limb(`M32 ${y + 5} Q29 ${y} 13 ${y}`, 2.4) + limb(`M32 ${y + 5} Q35 ${y} 51 ${y}`, 2.4)).join('') +
        [16, 29, 42].map(y => touffe([[14, y, 4.6], [21, y - 1, 4.8], [43, y - 1, 4.8], [50, y, 4.6]], lv, 1.8)).join('') +
        touffe([[28.6, 11, 4.6], [35.4, 11, 4.6], [32, 7.4, 4.6]], lv, 1.8) +
        fr([[17, 21], [47, 21], [17, 34], [47, 34], [17, 47], [47, 47]]),
    // haut et large, le tronc nu
    pleinvent: (lv, fr) =>
        SHADOW(32, 58, 17, 3) +
        P('M27 58 Q29.4 50 29.2 30 L34.8 30 Q34.6 50 37 58 Q32 56.4 27 58Z', '#8b5a2b', 2.2) +
        F('M33 31 L34 31 Q34 50 35.6 56.6 L33.4 56.4Z', '#633c1b', 0.6) +
        limb('M32 40 Q26 36 22 30', 2.4) +
        limb('M32 38 Q39 35 42 29', 2.4) +
        touffe([[13, 23, 8.4], [51, 23, 8.4], [22, 28, 8], [42, 28, 8], [20, 13, 9], [44, 13, 9], [32, 9.6, 8], [32, 21, 11]], lv, 2.2) +
        fr([[14, 25], [50, 25], [24, 16], [41, 15], [32, 27], [32, 9]]),
};
// key : « apple+pear+quince- », comme l'arbre greffé ; un tiret : la branche n'a pas encore pris
export function formeTree(key, stage, forme) {
    const [id, ...br] = key.split('+');
    if (stage < 2 || stage > 3 || !FORMES[forme]) return tree(id, stage);
    const ids = [id, ...br.filter(b => !b.endsWith('-'))];
    const old = stage === 3;
    return FORMES[forme](leavesOf(id, old), spots => spots.slice(0, old ? 3 : 6).map(([x, y], k) => fruitOf(ids[k % ids.length])(x, y)).join(''));
}

// ======================= le vieil arbre =======================
const TONS = {
    printemps: ['#a6e07c', '#6fbb4a', '#478a30'],
    ete: ['#8ad65e', '#58a83e', '#397426'],
    automne: ['#f6c65a', '#dd8f34', '#a95f22'],
    hiver: ['#ffffff', '#b9cfc4', '#7f9f92'],
};
// chaque âge : demi-largeur et hauteur du tronc, les boules du feuillage
const PORT = [
    null,
    { w: 2, h: 26, b: [[74, 74, 7], [87, 70, 7], [80, 62, 8]] },
    { w: 3, h: 40, b: [[70, 62, 10], [90, 62, 10], [80, 50, 12]] },
    { w: 5, h: 44, b: [[64, 60, 13], [96, 60, 13], [80, 62, 13], [72, 45, 13], [90, 45, 13]] },
    { w: 7, h: 48, b: [[56, 60, 15], [104, 60, 15], [80, 62, 15], [66, 43, 15], [94, 43, 15], [80, 34, 14]] },
    { w: 9, h: 50, b: [[49, 60, 16], [111, 60, 16], [68, 64, 14], [92, 64, 14], [58, 42, 17], [102, 42, 17], [80, 31, 17], [80, 50, 16]] },
    { w: 11, h: 51, b: [[43, 60, 17], [117, 60, 17], [64, 64, 14], [96, 64, 14], [52, 40, 18], [108, 40, 18], [70, 27, 17], [92, 27, 17], [80, 48, 18]] },
    { w: 13, h: 52, b: [[38, 60, 17], [122, 60, 17], [60, 64, 15], [100, 64, 15], [46, 39, 19], [114, 39, 19], [66, 25, 18], [95, 25, 18], [80, 47, 20]] },
    { w: 16, h: 53, b: [[33, 60, 18], [127, 60, 18], [57, 65, 15], [103, 65, 15], [40, 38, 20], [120, 38, 20], [61, 24, 19], [99, 24, 19], [80, 20, 16], [80, 46, 22], [80, 62, 15]] },
    { w: 20, h: 54, b: [[28, 60, 19], [132, 60, 19], [54, 66, 15], [106, 66, 15], [35, 37, 21], [125, 37, 21], [56, 23, 20], [104, 23, 20], [80, 18, 18], [80, 45, 24], [80, 62, 17], [66, 48, 16], [94, 48, 16]] },
];
const POMMES = [[60, 62], [100, 60], [80, 58], [70, 42], [93, 44], [50, 48], [112, 48], [80, 28], [40, 62], [121, 62], [60, 26], [103, 28]];
const pomme = (x, y, col = '#e2412f', r = 3.4) => C(x, y, r, col, 1.5) + FC(x - r * 0.35, y - r * 0.4, r * 0.28, '#fff', 0.7);
const fleur = (x, y, r = 2.4) => [0, 72, 144, 216, 288].map(a => FC(x + Math.cos((a * Math.PI) / 180) * r, y + Math.sin((a * Math.PI) / 180) * r, r * 0.72, k5(a))).join('') + FC(x, y, r * 0.5, '#f2c23a');
const k5 = a => (a % 144 ? '#fff' : '#ffd9e6');
const lampion = (x, y, col) => L(`M${x} ${y - 9} L${x} ${y - 4}`, 1.1) + E(x, y, 3.8, 4.6, col, 0, 1.5) + FE(x - 1, y - 1, 1.2, 2, '#fff6c8', 0.8) + L(`M${x - 2.4} ${y - 4.4} L${x + 2.4} ${y - 4.4} M${x - 2.4} ${y + 4.4} L${x + 2.4} ${y + 4.4}`, 1.3);
const nid = (x, y) => P(`M${x - 6} ${y} Q${x} ${y + 7} ${x + 6} ${y}Z`, '#b98a4e', 1.6) + L(`M${x - 4} ${y + 2} L${x + 3} ${y + 3}`, 0.9, '#7a5528');
const oiseau = (x, y, col) => P(`M${x - 5} ${y} Q${x - 4} ${y - 5} ${x + 1} ${y - 4.4} Q${x + 3} ${y - 7.6} ${x + 5.6} ${y - 5} L${x + 8} ${y - 4} L${x + 5.4} ${y - 3} Q${x + 4} ${y + 2} ${x - 1} ${y + 1.6} L${x - 8} ${y + 2.4}Z`, col, 1.5) + FC(x + 3.8, y - 4.8, 0.7, O);
const banc = () => R(118, 94, 30, 4, 1.4, '#b07842', 1.7) + R(118, 86, 30, 3.6, 1.4, '#c08a50', 1.7) + L('M122 98 L122 106 M144 98 L144 106 M122 89 L122 94 M144 89 L144 94', 2.4);

// seul : sans la colline, pour l'icône
export function vieilArbreScene(age, saison = 'ete', seul = false) {
    const lv = TONS[saison] || TONS.ete,
        froid = saison === 'hiver',
        sol = froid ? '#dbe8e0' : saison === 'automne' ? '#b9cc62' : '#93d36a';
    const colline = seul ? '' : F('M0 130 L0 104 Q80 84 160 104 L160 130Z', sol) + L('M0 104 Q80 84 160 104', 2.2) + L('M20 114 l2 -5 l2 5 M132 118 l2 -5 l2 5 M52 121 l2 -4 l2 4', 1.4, froid ? '#a9c4b6' : '#6fae48');
    if (!age) {
        // la souche : du bois gris, des anneaux, un bourgeon
        return (
            colline +
            SHADOW(80, 104, 30, 4) +
            P('M54 105 Q60 98 60 84 Q80 78 100 84 Q100 98 107 105 Q96 102 90 106 Q80 101 70 106 Q63 102 54 105Z', '#9a7a56', 2.4) +
            F('M92 85 L99 85 Q99 98 104 103 Q96 101 91 104Z', '#5e452b', 0.35) +
            E(80, 84, 20, 6.4, '#d9b98a', 0, 2.2) +
            [13, 8, 3.4].map(r => `<ellipse cx="80" cy="84" rx="${r}" ry="${r * 0.32}" fill="none" stroke="#a8844f" stroke-width="1.2"/>`).join('') +
            L('M66 92 Q67 98 65 102 M76 94 Q77 99 75 103 M87 92 Q87 97 89 101', 1.4, '#5e452b') +
            L('M96 84 Q98 74 97 66', 3.6) + L('M96 84 Q98 74 97 66', 1.8, '#6cb04a') +
            P('M97 68 Q86 66 84 58 Q94 57 97 68Z', lv[1], 1.7) +
            P('M97 66 Q99 55 108 54 Q109 64 97 66Z', lv[0], 1.7)
        );
    }
    const { w, h, b } = PORT[age],
        haut = 104 - h,
        ec = age > 6 ? '#7d5a3a' : '#8b5a2b';
    const tronc =
        SHADOW(80, 105, w * 2.2 + 8, 4) +
        P(
            `M${80 - w * 1.9 - 3} 106 Q${80 - w} 100 ${80 - w} ${104 - h * 0.45} L${80 - w * 0.8} ${haut} L${80 + w * 0.8} ${haut} L${80 + w} ${104 - h * 0.45} Q${80 + w} 100 ${80 + w * 1.9 + 3} 106 Q${80 + w * 0.9} 103 ${80 + w * 0.4} 107 Q80 103 ${80 - w * 0.5} 107 Q${80 - w} 103 ${80 - w * 1.9 - 3} 106Z`,
            ec,
            2.4,
        ) +
        F(`M${80 + w * 0.35} ${haut} L${80 + w * 0.7} ${haut} L${80 + w * 0.9} ${104 - h * 0.45} Q${80 + w * 0.9} 99 ${80 + w * 1.5} 104 L${80 + w * 0.45} 104Z`, '#4a2f18', 0.4) +
        (age > 3 ? L(`M${80 - w * 0.45} 100 Q${80 - w * 0.2} 90 ${80 - w * 0.5} 80 M${80 + w * 0.1} 101 Q${80 + w * 0.3} 94 ${80} 86`, 1.4, '#4a2f18') : '') +
        (age > 7 ? E(80 - w * 0.1, 88, 4.4, 6, '#3a2618', 0, 1.6) + L(`M${80 - w * 0.7} 96 Q${80 - w * 0.6} 90 ${80 - w * 0.8} 84`, 1.4, '#4a2f18') : '');
    const tuteur = age === 2 ? R(88, 52, 3.4, 54, 1.2, '#c99a5a', 1.6) + L('M81 78 L90 76', 2.4, '#e8d2a0') : '';
    const n = [0, 0, 0, 5, 6, 8, 9, 10, 11, 12][age];
    const dans = POMMES.filter(([x, y]) => b.some(([a, c, r]) => (a - x) ** 2 + (c - y) ** 2 < (r - 4) ** 2)).slice(0, n);
    const deco =
        age < 3 || froid ? '' : saison === 'printemps' ? dans.map(([x, y], k) => fleur(x, y) + fleur(x + (k % 2 ? 8 : -8), y + 6, 1.9)).join('') : dans.map(([x, y], k) => pomme(x, y, age === 9 && k % 3 === 0 ? '#ffd23f' : '#e2412f', age > 6 ? 4 : 3.4)).join('');
    const neige = froid ? b.map(([x, y, r]) => FE(x - 1, y - r * 0.66, r * 0.62, r * 0.24, '#fff', 0.95, -6)).join('') : '';
    return (
        colline +
        tronc +
        (age > 2 ? limb(`M80 ${haut + 14} Q${80 - w * 2.4} ${haut + 8} ${80 - w * 3} ${haut - 4}`, w * 0.6) + limb(`M80 ${haut + 14} Q${80 + w * 2.4} ${haut + 8} ${80 + w * 3} ${haut - 4}`, w * 0.6) : '') +
        tuteur +
        touffe(b, lv, 2.6) +
        neige +
        deco +
        (age >= 5 ? banc() : '') +
        (age >= 6 ? nid(58, 52) + oiseau(58, 51, '#5a9ad8') + oiseau(136, 85, '#e8823a') : '') +
        (age >= 7 ? lampion(28, 86, '#f2a03a') + lampion(47, 90, '#e8505a') + lampion(112, 88, '#f2c23a') : '') +
        (age >= 9 ? [[20, 22], [142, 20], [80, 6], [12, 74], [150, 70]].map(([x, y]) => F(`M${x} ${y - 5} L${x + 1.4} ${y - 1.4} L${x + 5} ${y} L${x + 1.4} ${y + 1.4} L${x} ${y + 5} L${x - 1.4} ${y + 1.4} L${x - 5} ${y} L${x - 1.4} ${y - 1.4}Z`, '#f2b61e')).join('') : '')
    );
}

// ======================= la cidrerie =======================
// une bouteille à bouchon ficelé, à la couleur du cidre
export const bouteille = col =>
    SHADOW(32, 59, 12, 2.4) +
    P('M27 19 L27 25 Q19 30 19 40 L19 54 Q19 58 23 58 L41 58 Q45 58 45 54 L45 40 Q45 30 37 25 L37 19Z', '#cfe2c0', 2.4) +
    F('M21.8 34.6 Q26 32 32 33.4 Q38 34.8 42.2 32.8 Q43.4 36 43.4 40 L43.4 54 Q43.4 56.6 41 56.6 L23 56.6 Q20.6 56.6 20.6 54 L20.6 40 Q20.6 37 21.8 34.6Z', col) +
    [[27, 41], [38, 42], [33, 38]].map(([x, y]) => FC(x, y, 1.1, '#fff', 0.7)).join('') +
    R(24, 45.4, 16, 8.6, 1.6, '#fff6de', 1.6) +
    C(32, 49.7, 2.4, '#e2412f', 1.2) +
    R(25.6, 15.4, 12.8, 4.8, 1.8, '#f2c14e', 1.8) +
    P('M27 15.4 Q26.4 7.4 32 7 Q37.6 7.4 37 15.4Z', '#d9a86a', 2) +
    L('M27 11.6 L37 13.8 M37 11.6 L27 13.8', 1.2, '#7a5a2c') +
    HL(23.4, 36, 1.6, 5, 14, 0.75);
export const bouteilleSvg = col => svg(bouteille(col));

Object.assign(ui, {
    vieilArbre: () => `<g transform="translate(-15.2 -3.4) scale(.59)">${vieilArbreScene(4, 'ete', true)}</g>`,
    cidreBouteille: () => bouteille('#eab53e'),
    cidreTonneau: () =>
        SHADOW(32, 57, 22, 3) +
        L('M14 54 L22 46 M50 54 L42 46', 4.6) + L('M14 54 L22 46 M50 54 L42 46', 2.2, '#a8763e') +
        P('M14 16 Q32 11 50 16 Q56 31 50 47 Q32 52 14 47 Q8 31 14 16Z', '#c08447', 2.4) +
        F('M42 14.6 L49 16.4 Q54.6 31 49 46.4 L42 48.4 Q46.6 31 42 14.6Z', '#7a4a22', 0.35) +
        L('M23 14 Q19.6 31 23 49 M32 13.4 L32 50 M41 14 Q44.4 31 41 49', 1.3, '#7a4a22') +
        L('M11.6 23 Q32 18.6 52.4 23 M11.6 40 Q32 44.6 52.4 40', 4.4) + L('M11.6 23 Q32 18.6 52.4 23 M11.6 40 Q32 44.6 52.4 40', 2, '#a9a49a') +
        C(32, 31.4, 5.6, '#fff1d2', 1.8) + C(32, 32, 2.8, '#e2412f', 1.2) + L('M32 29.4 L33 27.4', 1.3) +
        HL(17.6, 28, 1.6, 6, 6, 0.5),
    cidrePressoir: () =>
        SHADOW(32, 58, 24, 3) +
        R(8, 50, 48, 7, 2, '#a8763e', 2.2) +
        R(11, 9, 5, 42, 1.6, '#8b5a2b', 2) + R(48, 9, 5, 42, 1.6, '#8b5a2b', 2) + R(8, 6, 48, 6, 2, '#b07842', 2.2) +
        R(29.6, 4, 4.8, 22, 1.4, '#a9a49a', 1.8) + L('M30 14 L34 16 M30 18 L34 20', 1.1) + L('M18 9 L46 3', 4.4) + L('M18 9 L46 3', 2, '#c9c4ba') +
        FC(23, 27, 3.4, '#e2412f') + FC(41, 27, 3.4, '#e2412f') + FC(28, 26, 3.2, '#8ac64a') + FC(36, 26, 3.4, '#e2412f') +
        R(19, 23, 26, 4.4, 1.4, '#b07842', 2) +
        R(19, 29, 26, 19, 1.6, '#d9a45e', 2.2) + L('M25.4 30 L25.4 47 M32 30 L32 47 M38.6 30 L38.6 47', 1.6, '#8b5a2b') + L('M19 34 L45 34 M19 43 L45 43', 2, '#8a857b') +
        F('M44 49 Q51 49 51 54 L48 54 Q48 51 44 51Z', '#eab53e'),
});
