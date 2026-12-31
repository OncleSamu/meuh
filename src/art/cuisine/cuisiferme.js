// La ferme du cuisinier : l'ardoise, la table dehors puis le restaurant et sa terrasse, le banquet de la vallée, et leurs icônes.
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, ui } from '../kit.js';

const at = (s, x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const BOIS = '#b9774a',
    BOIS_C = '#d99a68',
    BOIS_F = '#8a5434',
    NAPPE = '#fffaf0',
    ROUGE = '#dc4a3a';
const TONS = {
    printemps: { sol: '#93d36a', trait: '#6fae48', f: ['#a6e07c', '#6fbb4a', '#478a30'] },
    ete: { sol: '#8fd065', trait: '#6fae48', f: ['#8ad65e', '#58a83e', '#397426'] },
    automne: { sol: '#b9cc62', trait: '#93a044', f: ['#f6c65a', '#dd8f34', '#a95f22'] },
    hiver: { sol: '#e4eee8', trait: '#a9c4b6', f: ['#ffffff', '#b9cfc4', '#7f9f92'] },
};
const ton = s => TONS[s] || TONS.ete;

// ---------------- l'ardoise sur son chevalet ; plat : un dessin 64 × 64 posé dessus ----------------
const ardoise = plat =>
    SHADOW(32, 59, 20, 3) +
    L('M18 44 L13 58 M46 44 L51 58', 5) + L('M18 44 L13 58 M46 44 L51 58', 2.4, BOIS_C) +
    R(11, 6, 42, 42, 3.4, BOIS_C, 2.4) +
    F('M12.6 44 L51.4 44 L51.4 45.6 Q51.4 46.6 50 46.6 L14 46.6 Q12.6 46.6 12.6 45.6Z', BOIS_F, 0.55) +
    R(15.4, 10.4, 33.2, 33, 1.8, '#3f4f4a', 1.7) +
    F('M17 12 L31 12 L19 30 L17 30Z', '#fff', 0.09) +
    (plat ? at(plat, 18.6, 12.6, 0.42) + L('M20 40 L44 40', 1.5, '#f4f1e6') : L('M21 18 Q24 16 27 18 T34 18 M21 25 L42 25 M21 31 L38 31 M21 37 L40 37', 1.8, '#f4f1e6')) +
    R(38, 46.4, 7, 2.8, 1.2, '#fff', 1.2);

// ---------------- le mobilier ----------------
const assiette = (x, y, col) => E(x, y, 4.6, 1.7, '#fff', 0, 1.1) + (col ? E(x, y - 0.9, 2.5, 1.2, col, 0, 0.9) : '');
const lampion = (x, y, col) => L(`M${x} ${y - 6} L${x} ${y - 3}`, 0.9) + E(x, y, 2.9, 3.5, col, 0, 1.2) + FE(x - 0.7, y - 0.7, 0.9, 1.5, '#fff6c8', 0.85);
const arbre = (x, y, k, [l, m, d]) =>
    at(
        P('M-3 0 Q-1.6 -10 -2 -22 L2 -22 Q1.6 -10 3 0Z', '#8b5a2b', 1.8) +
            [[-9, -26, 9], [9, -26, 9], [0, -35, 11]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r + 1}" fill="#3a2618"/>`).join('') +
            [[-9, -26, 9], [9, -26, 9], [0, -35, 11]].map(([a, b, r]) => FC(a, b, r - 1, d) + FC(a - 0.8, b - 1.4, r * 0.8, m) + FE(a - r * 0.25, b - r * 0.45, r * 0.4, r * 0.22, l, 0.8, -18)).join(''),
        x,
        y,
        k,
    );
const ciel = nuit => (nuit ? `<rect width="160" height="104" fill="#33406e"/>` + F('M0 60 Q30 42 66 56 Q104 38 160 54 L160 100 L0 100Z', '#283358') + [[14, 12], [36, 22], [70, 8], [118, 15], [146, 26], [96, 25]].map(([x, y]) => FC(x, y, 0.9, '#fff3c0')).join('') : `<rect width="160" height="104" fill="#c5e7f7"/>` + F('M0 46 Q80 34 160 46 L160 104 L0 104Z', '#dff0e2'));
const sol = (T, y = 74) => F(`M0 104 L0 ${y} Q80 ${y - 6} 160 ${y} L160 104Z`, T.sol) + L(`M0 ${y} Q80 ${y - 6} 160 ${y}`, 1.8);

// une petite table ronde, sa nappe et deux tabourets
const tablette = (x, y, col = ROUGE) =>
    SHADOW(x, y + 13, 15, 2.2) +
    R(x - 16, y + 5, 6, 8, 1.4, BOIS, 1.4) + R(x + 10, y + 5, 6, 8, 1.4, BOIS, 1.4) +
    L(`M${x} ${y + 4} L${x} ${y + 12}`, 3.4) +
    P(`M${x - 10} ${y} L${x + 10} ${y} L${x + 8.4} ${y + 6} Q${x + 4} ${y + 4.4} ${x} ${y + 6} Q${x - 4} ${y + 4.4} ${x - 8.4} ${y + 6}Z`, col, 1.5) +
    E(x, y, 10.4, 2.8, NAPPE, 0, 1.5) +
    assiette(x - 3.4, y - 0.3, '#e8a23c') +
    C(x + 4.6, y - 1.6, 1.5, '#f2c14e', 1);

// ---------------- la maison du restaurant ----------------
const maison = nuit => {
    const vitre = nuit ? '#ffd978' : '#bfe4f2';
    const fen = x => R(x, 48, 16, 15, 1.6, vitre, 1.8) + L(`M${x + 8} 48 L${x + 8} 63 M${x} 55 L${x + 16} 55`, 1.2) + R(x - 1.6, 62.4, 19.2, 3.6, 1.2, BOIS, 1.4) + [3, 8, 13].map((k, i) => FC(x + k, 61.6, 1.8, ['#e8505a', '#f2c23a', '#e8505a'][i])).join('');
    return (
        SHADOW(80, 80, 48, 3) +
        R(38, 36, 84, 43, 2, '#fbeccb', 2.2) +
        F('M110 38 L120.6 38 L120.6 77.8 L110 77.8Z', '#c79a5e', 0.3) +
        F('M39.4 71 L120.6 71 L120.6 77.8 L39.4 77.8Z', '#b7a58c') + L('M39 71 L121 71 M52 71 L52 78 M66 71 L66 78 M96 71 L96 78 M110 71 L110 78', 1.1, '#8a7a64') +
        // le toit, la cheminée et sa fumée
        R(102, 12, 9, 16, 1.4, '#c96b4a', 1.8) + R(100.6, 10, 11.8, 3.6, 1.2, '#a9543a', 1.6) +
        FE(108, 5.4, 4, 2.4, '#fff', 0.75) + FE(114, 1.6, 5, 2.6, '#fff', 0.55) +
        P('M31 38 L45 16 L115 16 L129 38Z', '#d9674a', 2.3) +
        F('M108 17.4 L114.2 17.4 L126.4 36.6 L117 36.6Z', '#8e3626', 0.4) +
        L('M40 31 Q44 34 48 31 T56 31 T64 31 T72 31 T80 31 T88 31 T96 31 T104 31 T112 31 T120 31 M46 24 Q50 27 54 24 T62 24 T70 24 T78 24 T86 24 T94 24 T102 24 T110 24', 1.1, '#9e4430') +
        FE(56, 20, 7, 1.4, '#fff', 0.35) +
        // la porte
        P('M71 78 L71 54 Q80 46.6 89 54 L89 78Z', '#5f9a52', 2) + R(75, 55, 10, 9, 1.4, vitre, 1.4) + C(85.6, 69, 1.2, '#f2c14e', 0.9) +
        fen(47) + fen(97) +
        // le store rayé
        [0, 1, 2, 3, 4, 5, 6].map(i => P(`M${43 + i * 10.6} 41 L${53.6 + i * 10.6} 41 L${54.4 + i * 10.6} 47 Q${48.8 + i * 10.6} 51 ${43 + i * 10.6} 47Z`, i % 2 ? NAPPE : ROUGE, 1.4)).join('') +
        // l'enseigne : une cloche
        R(66, 25.4, 28, 13, 2.6, BOIS_C, 1.8) + P('M73 35 Q73 28.4 80 28.4 Q87 28.4 87 35Z', '#f3c654', 1.4) + L('M71.4 35.4 L88.6 35.4', 1.8) + FC(80, 27.6, 1.2, '#3a2618')
    );
};

// étape 0 : une table dehors ; 1 : le restaurant ; 2 : avec sa terrasse. plat : le plat du jour ; clients : des portraits
export function cuisineScene(etape, { saison = 'ete', plat = '', nuit = false, clients = [] } = {}) {
    const T = ton(saison);
    const froid = saison === 'hiver';
    const tete = (i, x, y) => (clients[i] ? at(clients[i], x, y, 0.3) : '');
    if (!etape)
        return (
            ciel(nuit) + sol(T, 72) + arbre(26, 82, 1.35, T.f) + arbre(143, 78, 0.85, T.f) +
            SHADOW(82, 90, 32, 3) +
            tete(0, 60, 54) + tete(1, 88, 54) +
            L('M58 76 L55 90 M108 76 L111 90', 4.4) + L('M58 76 L55 90 M108 76 L111 90', 2, BOIS) +
            P('M50 71 L116 71 L112 82 Q104 79 96 82 Q88 79 80 82 Q72 79 64 82 Q58 79 54 82Z', NAPPE, 1.8) +
            [58, 72, 86, 100].map(x => F(`M${x - 2.4} 72 L${x + 2.4} 72 L${x + 2} 79.6 L${x - 2} 79.6Z`, ROUGE, 0.75)).join('') +
            P('M50 71 Q83 66 116 71 Q83 76 50 71Z', '#fffdf7', 1.8) +
            assiette(66, 70.6, '#e8a23c') + assiette(98, 70.6, '#7bb84a') +
            P('M76 70 L78 62 L88 62 L90 70 Q83 72.6 76 70Z', '#9aa6b0', 1.6) + L('M75 63.6 L91 63.6', 2) + C(83, 60.8, 1.4, '#3a2618', 0.8) + L('M80 57 Q78 54 80 51 M86 57 Q84 54 86 51', 1.4, '#fff') +
            at(ardoise(plat), 119, 56, 0.62)
        );
    return (
        ciel(nuit) + arbre(13, 80, 0.95, T.f) + arbre(149, 79, 0.95, T.f) + sol(T, 76) + maison(nuit) +
        (froid ? F('M33 36.6 L45 17.2 L115 17.2 L127 36.6 Q118 31 108 34 Q96 27 84 32 Q70 26 58 33 Q46 30 33 36.6Z', '#fff', 0.95) : '') +
        (etape > 1
            ? L('M6 46 Q24 56 40 46 M120 46 Q136 56 154 46', 1.2) + R(4, 44, 3.4, 40, 1.2, BOIS, 1.4) + R(152.6, 44, 3.4, 40, 1.2, BOIS, 1.4) +
              [[14, 54, '#f2a03a'], [23, 56, '#e8505a'], [32, 54, '#f2c23a'], [128, 54, '#f2c23a'], [137, 56, '#e8505a'], [146, 54, '#f2a03a']].map(l => lampion(...l)).join('') +
              tete(2, 8, 63) + tete(3, 128, 63) + tablette(20, 82) + tablette(139, 82, '#5a9ad8')
            : '') +
        tete(0, 41, 68) + tete(1, 100, 68) +
        tablette(52, 87) + (etape > 1 ? tablette(110, 87, '#f2b33a') : tablette(110, 87)) +
        at(ardoise(plat), 69, 70, 0.4)
    );
}

// ======================= le banquet =======================
// n tablées servies sur six ; tetes : jusqu'à dix portraits, deux par tablée
const PLATS_TABLE = [
    x => E(x, 86, 6.4, 2.6, '#d9a35a', 0, 1.4) + L(`M${x - 3} 85 L${x - 1.6} 87 M${x} 84.6 L${x + 1.4} 86.8`, 1, '#8a5a2b'), // un pain
    x => E(x, 87.4, 7, 2, '#fff', 0, 1.2) + E(x, 86, 5, 2, '#f2c86a', 0, 1.2) + FC(x - 1.6, 85.6, 0.8, '#d2452f') + FC(x + 1.8, 86, 0.8, '#d2452f'), // une pizza
    x => P(`M${x - 6} 83 L${x + 6} 83 L${x + 5} 89 L${x - 5} 89Z`, '#c96b4a', 1.4) + E(x, 83, 6, 1.7, '#e8b46a', 0, 1.2), // un cassoulet
    x => E(x, 88, 6, 1.8, '#fff', 0, 1.2) + P(`M${x - 4.4} 87.4 L${x - 3.4} 82.6 Q${x} 80.6 ${x + 3.4} 82.6 L${x + 4.4} 87.4Z`, '#f6d27a', 1.3) + FC(x, 81.6, 1.2, '#a8552a'), // un flan
    x => P(`M${x - 6} 88.6 L${x + 6} 88.6 L${x + 5} 86.4 L${x - 5} 86.4Z`, '#4f8fb8', 1.2) + P(`M${x - 4.8} 86.4 Q${x - 3} 79.4 ${x} 78 Q${x + 3} 79.4 ${x + 4.8} 86.4Z`, '#5a9fca', 1.3) + FC(x, 77.4, 1.1, '#3a2618'), // un tajine
];
export function banquetScene(n, { tetes = [], saison = 'ete' } = {}) {
    const T = ton(saison),
        fin = n >= TABLEES_N;
    const X = [16, 48, 80, 112, 144]; // le milieu de chaque morceau de table
    const maisonnette = (x, y, w, h, mur, toit) => R(x, y, w, h, 1.4, mur, 1.8) + P(`M${x - 4} ${y + 1} L${x + w / 2} ${y - 12} L${x + w + 4} ${y + 1}Z`, toit, 1.8) + R(x + w / 2 - 3.6, y + h - 12, 7.2, 12, 1.2, '#7a4a24', 1.4) + (n ? R(x + 3, y + 5, 5, 5, 0.8, '#ffd978', 1.2) + R(x + w - 8, y + 5, 5, 5, 0.8, '#ffd978', 1.2) : R(x + 3, y + 5, 5, 5, 0.8, '#7f86a8', 1.2) + R(x + w - 8, y + 5, 5, 5, 0.8, '#7f86a8', 1.2));
    const cols = ['#f2a03a', '#e8505a', '#f2c23a', '#5a9ad8', '#f59ab1'];
    // les lumières s'allument tablée après tablée
    const guirlande = X.map((x, i) => (i < n ? [-10, 0, 10].map((d, k) => lampion(x + d, 35 + (k === 1 ? 3 : 1.6), cols[(i + k) % 5])).join('') : '')).join('');
    const table = X.map((x, i) =>
        i < n
            ? // servie : nappe, plat, assiettes, convives derrière
              (tetes[i * 2] ? at(tetes[i * 2], x - 16.5, 60.6, 0.34) : '') + (tetes[i * 2 + 1] ? at(tetes[i * 2 + 1], x - 4, 60.6, 0.34) : '')
            : '',
    ).join('');
    const dessus = X.map((x, i) =>
        i < n
            ? P(`M${x - 16} 82 L${x + 16} 82 L${x + 16} 98 Q${x + 10} 101 ${x + 5.4} 98 Q${x} 101 ${x - 5.4} 98 Q${x - 10} 101 ${x - 16} 98Z`, NAPPE, 1.6) + F(`M${x - 15} 92 L${x + 15} 92 L${x + 15} 95 L${x - 15} 95Z`, cols[i], 0.85) + F(`M${x - 15.2} 83 L${x + 15.2} 83 L${x + 15.2} 91 L${x - 15.2} 91Z`, '#fffdf7') + PLATS_TABLE[i](x) + assiette(x - 11, 88) + assiette(x + 11, 88)
            : // en attente : des planches sur des tréteaux
              L(`M${x - 10} 88 L${x - 13} 104 M${x - 10} 88 L${x - 7} 104 M${x + 10} 88 L${x + 7} 104 M${x + 10} 88 L${x + 13} 104`, 2.6, BOIS_F) + R(x - 16, 83, 32, 5.6, 1, BOIS_C, 1.6) + L(`M${x - 11} 85.8 L${x + 9} 85.8`, 1, BOIS),
    ).join('');
    return (
        `<rect width="160" height="120" fill="#36426f"/>` + F('M0 56 Q28 38 62 52 Q100 34 134 48 Q150 42 160 46 L160 80 L0 80Z', '#283358') + F('M0 66 Q40 52 80 62 Q122 52 160 62 L160 80 L0 80Z', '#3d5a52') +
        [[10, 9], [30, 18], [58, 7], [92, 15], [148, 20], [74, 22]].map(([x, y]) => FC(x, y, 0.9, '#fff3c0')).join('') + C(128, 14, 6.4, '#fff1b8', 1.6) + FC(130.6, 12.6, 1.4, '#e8d38a', 0.8) +
        (fin ? [[36, 16, '#ffd23f'], [68, 11, '#f59ab1'], [104, 17, '#9be06b']].map(([x, y, c]) => [0, 45, 90, 135, 180, 225, 270, 315].map(a => L(`M${(x + Math.cos((a * Math.PI) / 180) * 3).toFixed(1)} ${(y + Math.sin((a * Math.PI) / 180) * 3).toFixed(1)} L${(x + Math.cos((a * Math.PI) / 180) * 8).toFixed(1)} ${(y + Math.sin((a * Math.PI) / 180) * 8).toFixed(1)}`, 1.5, c)).join('')).join('') : '') +
        maisonnette(8, 50, 26, 22, '#f2dcb4', '#c9604a') + maisonnette(124, 50, 27, 22, '#e8d0b0', '#8f6aa8') + arbre(47, 73, 0.8, T.f) + arbre(112, 73, 0.8, T.f) +
        // la fontaine
        SHADOW(80, 72, 15, 2) + P('M67 64 L93 64 L90 72 L70 72Z', '#b9c2ca', 1.7) + E(80, 64, 13, 3, '#8fd0ea', 0, 1.6) + R(78, 53, 4, 10, 1.2, '#b9c2ca', 1.4) + L('M80 53 Q75 50 73.6 60 M80 53 Q85 50 86.4 60', 1.5, '#d8f1fb') +
        F('M0 120 L0 74 Q80 68 160 74 L160 120Z', '#7fa05a') + F('M0 120 L0 98 Q80 92 160 98 L160 120Z', '#5f8646', 0.55) + L('M0 74 Q80 68 160 74', 1.8) +
        L('M-2 31 Q16 38 32 32 Q48 38 64 32 Q80 38 96 32 Q112 38 128 32 Q144 38 162 31', 1.2) + guirlande + SHADOW(80, 104, 76, 3) + table + dessus +
        (fin ? // votre place, au bout : la toque et la pièce montée
              at(ui.toque(), 69, 96, 0.36) + [[14, 111], [40, 114], [122, 113], [146, 110]].map(([x, y], i) => FC(x, y, 1.4, cols[i]) + FC(x + 6, y + 2, 1.1, cols[(i + 2) % 5])).join('') : '')
    );
}
const TABLEES_N = 6;

// ======================= les icônes =======================
Object.assign(ui, {
    cuArdoise: () => ardoise(''),
    cuCarte: () =>
        SHADOW(32, 58, 19, 3) + P('M12 10 L31 14 L31 57 L12 52Z', '#c8453a', 2.3) + P('M52 10 L33 14 L33 57 L52 52Z', '#dc5a48', 2.3) + P('M16 15 L29.4 18 L29.4 51.4 L16 48Z', NAPPE, 1.3) + P('M48 15 L34.6 18 L34.6 51.4 L48 48Z', NAPPE, 1.3) +
        L('M19 23 L26.6 24.6 M19 30 L26.6 31.6 M19 37 L26.6 38.6 M37.4 24.6 L45 23 M37.4 31.6 L45 30 M37.4 38.6 L45 37', 1.7, '#a08a6a') + C(32, 9.6, 3, '#f2c14e', 1.7),
    cuResto: () => `<g transform="translate(-22.4 5) scale(.68)">${maison(false)}</g>`,
    // un rond de serviette en bois, et la serviette dedans
    cuRond: () =>
        SHADOW(32, 57, 22, 3) + P('M8 24 Q18 22 27 30 L27 42 Q18 50 8 48 Q13 36 8 24Z', NAPPE, 2.2) + P('M56 24 Q46 22 37 30 L37 42 Q46 50 56 48 Q51 36 56 24Z', NAPPE, 2.2) + L('M14 29 Q20 31 25 34 M14 43 Q20 41 25 39 M50 29 Q44 31 39 34 M50 43 Q44 41 39 39', 1.3, '#cdbf9f') +
        R(24, 23, 16, 27, 5, '#d99a4e', 2.3) + F('M35 24.4 L36.6 24.4 Q38.6 24.6 38.6 28 L38.6 45 Q38.6 48.6 36.6 48.6 L34 48.6 Q36 37 35 24.4Z', '#7a4a22', 0.4) + P('M32 41.4 Q26.6 37.6 27.4 34.4 Q29.4 31.8 32 34.6 Q34.6 31.8 36.6 34.4 Q37.4 37.6 32 41.4Z', ROUGE, 1.4) + HL(28, 28, 1.4, 3.4, 8, 0.55),
    // le carnet du critique et sa plume
    cuCritique: () =>
        SHADOW(32, 58, 19, 3) + R(12, 10, 32, 46, 3, '#5b4a6e', 2.3) + R(16, 13, 26, 40, 1.8, NAPPE, 1.5) + L('M10 18 L15 18 M10 26 L15 26 M10 34 L15 34 M10 42 L15 42 M10 50 L15 50', 2.2) + L('M20 21 L36 21 M20 28 L37 28 M20 35 L32 35', 1.7, '#a08a6a') +
        P('M58 8 Q42 14 37 34 L34.6 46 L41 37 Q56 30 58 8Z', '#8fc4e8', 2) + L('M55 13 Q45 24 35 45', 1.4) + L('M45 21 L50 23 M42 28 L47 29', 1.1, '#4f86b0'),
    cuCahier: () =>
        SHADOW(32, 58, 18, 3) + P('M14 12 Q14 8 18 8 L50 8 L50 56 L18 56 Q14 56 14 52Z', '#7a9a54', 2.3) + F('M15.4 13 Q15.4 9.4 18.4 9.4 L21 9.4 L21 54.6 L18.4 54.6 Q15.4 54.6 15.4 51.4Z', '#47632c', 0.6) + R(25, 14, 20, 13, 1.8, NAPPE, 1.6) + L('M28.4 18.6 L41.6 18.6 M28.4 22.4 L38 22.4', 1.4, '#a08a6a') +
        P('M27.6 44 Q27.6 36 35 36 Q42.4 36 42.4 44Z', '#f3c654', 1.7) + L('M25.6 44.6 L44.4 44.6', 2.2) + FC(35, 34.6, 1.5, '#3a2618'),
    cuCasserole: () => SHADOW(32, 56, 22, 3) + L('M46 33 L61 28', 6.6) + L('M46 33 L60 28.4', 3, '#5a4a42') + P('M8 28 L46 28 L44 48 Q43.6 53 38 53 L16 53 Q10.4 53 10 48Z', '#d98a4e', 2.3) + F('M37 29.4 L44.4 29.4 L42.6 47 Q42.4 51.6 38 51.6 L32 51.6 Q38 46 37 29.4Z', '#8a4a22', 0.4) + E(27, 28, 19, 5, '#f0c9a0', 0, 2.2) + E(27, 28.6, 15, 3, '#d9503a', 0, 1.2) + HL(15, 38, 1.8, 5, 6, 0.5) + L('M20 20 Q17 16 20 12 M30 20 Q27 15 30 10', 2.2, '#c9b8a0'),
    cuPlateau: () => SHADOW(32, 57, 23, 3) + E(32, 46, 27, 7, '#a9b4bd', 0, 2.3) + E(32, 44.4, 23, 4.8, '#dde5ea', 0, 1.3) + P('M15 43 Q15 22 32 22 Q49 22 49 43 Q32 47 15 43Z', '#f3c654', 2.3) + F('M42 26 Q47.6 32 47.6 42 Q43 43.6 38 44 Q44 36 42 26Z', '#a8741e', 0.4) + C(32, 18.6, 3.2, '#ffd966', 2) + HL(22, 31, 2.2, 6, 24, 0.7),
    cuLouche: () => SHADOW(28, 57, 17, 3) + L('M34 40 L49 9', 7) + L('M34 40 L49 9', 3.2, '#c3ccd3') + L('M49 9 Q56 6 55 14', 5) + L('M49 9 Q55.4 6.6 55 13.4', 1.8, '#c3ccd3') + P('M8 37 L42 37 Q42 54 25 54 Q8 54 8 37Z', '#a9b4bd', 2.3) + E(25, 37, 17, 4.6, '#c8452f', 0, 2.1) + FE(20, 36, 5, 1.2, '#fff', 0.5) + HL(14, 45, 1.8, 4, -24, 0.6),
    cuRouleau: () => `<g transform="rotate(-32 32 34)">` + SHADOW(32, 46, 24, 2.4) + R(3, 30.4, 12, 7.2, 3.6, ROUGE, 2.1) + R(49, 30.4, 12, 7.2, 3.6, ROUGE, 2.1) + R(12, 24.6, 40, 18.8, 5, '#e2b172', 2.4) + F('M14 37 L50 37 L50 39 Q50 42 47 42 L17 42 Q14 42 14 39Z', '#8a5a2b', 0.35) + L('M20 31 L31 31 M36 33 L45 33', 1.3, '#b98546') + HL(24, 28, 8, 1.3, 0, 0.6) + '</g>',
    cuBanquet: () =>
        SHADOW(32, 58, 26, 3) + L('M4 9 Q18 17 32 11 Q46 17 60 9', 1.8) + at(lampion(0, 0, '#f2a03a'), 15, 20, 1.5) + at(lampion(0, 0, ROUGE), 32, 18.4, 1.5) + at(lampion(0, 0, '#5a9ad8'), 49, 20, 1.5) + L('M13 48 L13 57 M51 48 L51 57', 4, BOIS_F) + P('M4 38 L60 38 L58 51 Q50 47.6 44 51 Q38 47.6 32 51 Q26 47.6 20 51 Q14 47.6 6 51Z', NAPPE, 2.2) + P('M4 38 Q32 33 60 38 Q32 43 4 38Z', '#fffdf7', 2) + E(17, 36.6, 6.6, 3, '#d9a35a', 0, 1.7) + P('M25 37 Q25 28 32 28 Q39 28 39 37Z', '#f3c654', 1.8) + FC(32, 26.8, 1.5, '#3a2618') + E(47, 37, 6, 2.2, '#fff', 0, 1.5) + E(47, 35.8, 4, 2, ROUGE, 0, 1.4),
});
