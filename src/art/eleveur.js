// La ferme de l'éleveur : le chien de berger à chacun de ses rangs, le second chien, la grille du troupeau,
// les cinq caractères, la cloche de la meneuse, et le livre des lignées avec le cadre de la race.
import { C, E, F, FC, FE, HL, L, O, P, R, SHADOW, ui } from './kit.js';

const etoile = (x, y, r, f = '#ffd23f', w = 1.4) =>
    P(`M${Array.from({ length: 10 }, (_, k) => { const a = (k * Math.PI) / 5 - Math.PI / 2, q = k % 2 ? r * 0.45 : r; return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join(' L')}Z`, f, w); // prettier-ignore
const touffe = (x, y, c = '#5ea63c') => L(`M${x - 3} ${y} l-1.6 -4 M${x} ${y} l0 -5.4 M${x + 3} ${y} l1.6 -4`, 1.5, c);

// ======================= le second chien : noir et blanc, l'oreille cassée =======================
ui.elvChien2 = () =>
    SHADOW(32, 57, 20, 2.8) +
    L('M47 40 Q57 40 57 30', 5.4) + L('M47 40 Q57 40 57 30', 3.2, '#4a4350') + L('M57 32.4 L57 29.6', 3.2, '#fff8ea') +
    R(21, 42, 5, 13, 2, '#fff8ea', 1.9) +
    R(39, 42, 5, 13, 2, '#4a4350', 1.9) + F('M40 49.6 L43 49.6 L43 53 Q43 54 42 54 L41 54 Q40 54 40 53Z', '#fff8ea') +
    E(34, 40, 14, 9.5, '#4a4350', 0, 2.1) +
    F('M21.4 40 Q23 33.4 29.4 32 Q31.4 40 27.4 48 Q22 46 21.4 40Z', '#fff8ea') +
    R(19, 31, 13, 4.2, 1.5, '#3f7fc4', 1.6) + C(23, 36.5, 2.4, '#f6c838', 1.2) +
    // une oreille droite, une oreille cassée
    P('M13.6 21 L11.4 9.6 Q17.6 10.6 20.4 16.6Z', '#4a4350', 1.9) +
    P('M23.6 16.4 Q27 9.6 32.4 11 Q35.4 14.6 34.6 20 Q31 17.6 28.8 21.4Z', '#4a4350', 1.9) +
    C(21.5, 24, 9.5, '#4a4350', 2.1) +
    F('M20.6 15.6 Q22.6 15.4 23.6 16 Q23.4 21.6 26 25.6 Q26.8 31 21.6 32.4 Q14.8 32 14 27.4 Q19.4 24 20.6 15.6Z', '#fff8ea') +
    C(17, 23, 1.7, '#fff', 0) + C(26, 23, 1.9, '#fff', 0) + FC(17.2, 23, 1.5, O) + FC(25.8, 23, 1.5, O) + FC(16.8, 22.4, 0.5, '#fff') + FC(25.4, 22.4, 0.5, '#fff') +
    E(18.8, 27, 2.4, 1.7, O, 0, 0) + L('M18.8 28.6 Q18.8 30.4 21 30.2', 1.2);

// ======================= les caractères et la cloche =======================
Object.assign(ui, {
    caVive: () => SHADOW(32, 58, 13, 2.4) + P('M37 5 L14 35 L28 36 L22 57 L49 25 L34 24Z', '#ffd23f', 2.5) + F('M37 5 L41 5 L36 24 L34 24Z M28 36 L31 36 L26 52 L22 57Z', '#d99a1c', 0.55) + F('M33 13 L20 31.4 L23 31.6 L34.6 14Z', '#fff', 0.6),
    caCalme: () =>
        SHADOW(32, 58, 15, 2.4) +
        L('M32 57 Q30 46 32 34', 4.6) + L('M32 57 Q30 46 32 34', 2.2, '#58a83e') +
        P('M31 50 Q20 51 17 42 Q28 40 31 50Z', '#7cc957', 2) +
        [0, 45, 90, 135, 180, 225, 270, 315].map(a => E(32 + Math.cos((a * Math.PI) / 180) * 11.4, 22 + Math.sin((a * Math.PI) / 180) * 11.4, 7.4, 4.8, '#fff', a, 1.9)).join('') +
        C(32, 22, 7.2, '#ffd23f', 2) + L('M28.4 21.4 Q29.8 23 31 21.4 M33.4 21.4 Q34.8 23 36 21.4', 1.4) + L('M30.4 25 Q32.2 26.4 34 25', 1.3) + HL(29.6, 18.4, 2, 1.2),
    caGenereuse: () =>
        SHADOW(32, 58, 18, 2.8) +
        L('M14 24 Q32 -6 50 24', 4.8) + L('M14 24 Q32 -6 50 24', 2.2, '#b9b4aa') +
        P('M12 24 L52 24 L47 55 Q46 57.4 43 57.4 L21 57.4 Q18 57.4 17 55Z', '#c9d3dc', 2.4) +
        F('M42 26 L50 26 L45.6 55 L39 55.6Z', '#6f7f8e', 0.4) + L('M15 36 L49 36', 1.8, '#8a98a6') +
        P('M12 24 Q11 16 20 18 Q24 11 32 16 Q41 11 45 18 Q54 17 52 25 Q49 28 47 25.4 L46 32 Q43.6 36 41.6 32 L41 26 L22 26 Q21 30 18.6 29 Q15 29 12 24Z', '#fffdf4', 2.2) + HL(22, 21, 3.4, 1.8) + HL(22, 45, 2, 6, 6),
    caSobre: () =>
        SHADOW(32, 57, 16, 2.4) +
        P('M12 50 Q32 42 52 50 Q50 58 32 58 Q14 58 12 50Z', '#a5713f', 2.3) +
        P('M31 50 Q18 42 14 24 Q28 28 32 48Z', '#6cc04a', 2.1) + P('M33 50 Q46 42 50 24 Q36 28 32 48Z', '#58a83e', 2.1) + P('M32 50 Q23 30 32 8 Q41 30 32 50Z', '#8ad65e', 2.3) + L('M32 46 L32 20', 1.4, '#3f8f2e') + HL(29.4, 22, 1.4, 5, 10),
    caTendre: () =>
        SHADOW(32, 58, 14, 2.4) + P('M32 56 Q7 38 9 21 Q11 9 22 9 Q29 9 32 17 Q35 9 42 9 Q53 9 55 21 Q57 38 32 56Z', '#f0708c', 2.5) + F('M44 10.6 Q54 12 53.4 23 Q53 38 32 54 Q48 36 47 22 Q46.6 14 44 10.6Z', '#b83a58', 0.45) + HL(19, 18, 4.4, 2.8) +
        C(24.6, 28, 1.9, O, 0) + C(39.4, 28, 1.9, O, 0) + L('M28 33 Q32 37 36 33', 2) + FC(20.6, 32.6, 2.6, '#ffb3c2') + FC(43.4, 32.6, 2.6, '#ffb3c2'),
    elvCloche: () =>
        SHADOW(32, 59, 15, 2.4) +
        P('M8 8 Q32 20 56 8 L56 17 Q32 29 8 17Z', '#c8453a', 2.3) + F('M10 14.6 Q32 26 54 14.6 L54 16 Q32 27.4 10 16Z', '#7a1f1a', 0.45) + [16, 48].map(x => C(x, 15.6, 1.6, '#f6c838', 1)).join('') +
        R(27, 18, 10, 8, 3, '#d99a1c', 2) +
        C(32, 53.6, 4.4, '#8a5a1c', 2) +
        P('M20 28 Q32 21.4 44 28 Q45 42 50 49 Q32 55.6 14 49 Q19 42 20 28Z', '#f2c14e', 2.5) + F('M39 26 L44 28 Q45 42 50 49 L42 51 Q40.6 38 39 26Z', '#b07a1c', 0.5) + L('M17.6 44 Q32 49 46.4 44', 1.8, '#b07a1c') + HL(24.6, 34, 1.8, 6, 8, 0.75),
    elvLivre: () =>
        SHADOW(32, 58, 19, 2.8) +
        P('M12 12 Q12 7 17 7 L50 7 L50 57 L17 57 Q12 57 12 52Z', '#8a4a2a', 2.4) + F('M17 50.6 L48.6 50.6 L48.6 55.4 L17 55.4 Q13.6 53 17 50.6Z', '#fff6de') + L('M17 50 L49 50', 1.8) + F('M13.6 12 Q13.6 8.6 17 8.6 L18.6 8.6 L18.6 49 Q15 49 13.6 51Z', '#4f2410', 0.45) +
        R(23, 13, 21, 29, 2.4, '#f2dcae', 1.8) +
        // une tête de vache, simple
        P('M27.4 22.4 Q24.8 20 25.4 17.6 Q29 18 29.6 21Z M39.6 22.4 Q42.2 20 41.6 17.6 Q38 18 37.4 21Z', '#fff', 1.3) + E(33.5, 26, 6, 7, '#fffaf0', 0, 1.6) + F('M35 19.4 Q39.4 21 38.8 27 Q35.6 26.6 35 19.4Z', O, 0.85) + E(33.5, 30.4, 4.6, 3.2, '#f4b0a8', 0, 1.3) + FC(32, 30.4, 0.7, O) + FC(35, 30.4, 0.7, O) + FC(31, 25, 1, O) + FC(36, 25, 1, '#fff') +
        L('M27 38 L40 38', 1.6, '#a8763e') + P('M43 7 L48 7 L48 20 L45.5 17 L43 20Z', '#d9433a', 1.5) + HL(21, 14, 1, 3, 0, 0.4),
});

// ======================= la scène du chien =======================
const CIEL = { printemps: ['#c6e8f6', '#93d36a', '#6fae48'], ete: ['#bfe4f7', '#8fcf62', '#6fae48'], automne: ['#f3dcb8', '#c0b25c', '#94883c'], hiver: ['#dce8f0', '#e6efee', '#b3c7c4'] };
const mouton = (x, y, s = 1, tourne = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s * tourne} ${s})">${FE(0, 11, 11, 2.2, '#000', 0.16)}${L('M-5 5 L-5 11 M4 5 L4 11', 2.6)}${[[-6, 0, 5], [0, -3.4, 5.6], [6, 0, 5], [0, 3, 6]].map(([a, b, r]) => C(a, b, r, '#fffaf0', 1.7)).join('')}${[[-6, 0, 4.2], [0, -3.4, 4.8], [6, 0, 4.2], [0, 2.8, 5.4]].map(([a, b, r]) => FC(a, b, r, '#fffaf0')).join('')}${E(-10.4, -1.4, 3.6, 4.4, '#5a4636', 10, 1.5)}${FC(-11.6, -2.4, 0.8, '#fff')}</g>`;
const barriere = (x, y, w) => { let t = L(`M${x} ${y - 8} L${x + w} ${y - 8} M${x} ${y - 3} L${x + w} ${y - 3}`, 3.8) + L(`M${x} ${y - 8} L${x + w} ${y - 8} M${x} ${y - 3} L${x + w} ${y - 3}`, 1.8, '#c99a5a'); for (let k = 0; k <= w; k += 11) t += R(x + k - 1.8, y - 13, 3.6, 14, 1, '#b07842', 1.5); return t; }; // prettier-ignore
// sur grand écran, le pré et le mur continuent de chaque côté du dessin
export function elvScene(rang, second, saison = 'ete') {
    const [, pre, brin] = CIEL[saison] || CIEL.ete,
        froid = saison === 'hiver';
    const PLACES = [[36, 62, 0.72, 1], [120, 60, 0.7, -1], [18, 76, 0.86, 1], [142, 74, 0.86, -1], [52, 58, 0.6, -1], [104, 56, 0.58, 1], [135, 57, 0.6, 1]];
    const petit = rang === 0;
    const sc = petit ? 0.86 : 1.06 + rang * 0.02,
        cx = second ? 60 : 80,
        hx = second ? 24 : cx + 34, // la houlette
        x = cx - 30 * sc,
        y = 105 - 57 * sc;
    const pose = d => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(2)})">${d}</g>`;
    const habits =
        (rang >= 2 ? P('M16.6 31 Q25 35.4 33.4 31 L33 35 Q29 38 25.4 45 Q20.6 39 17 35Z', rang >= 5 ? '#3f6fb4' : '#dc3434', 1.7) + [[22, 35.4], [27.6, 36], [25, 40]].map(([a, b]) => FC(a, b, 0.95, '#fff')).join('') : '') +
        (rang >= 4 ? L('M30 38 L33 43 L36 38', 2.2, '#3f6fb4') + C(33, 45.4, 3.6, '#f6c838', 1.4) + etoile(33, 45.4, 2, '#fff6c8', 0.7) : '') +
        (rang >= 6 ? [-1, 1].map(k => [0, 1, 2, 3].map(j => E(21.5 + k * (4 + j * 2.5), 13.6 - (3 - j) * 0.4 + j * j * 0.5, 2.7, 1.5, '#e8b92e', k * (24 + j * 16), 1)).join('')).join('') + C(21.5, 13, 1.8, '#e2412f', 1) : '');
    const sifflet = rang === 1 ? C(23, 37.6, 0, '#000', 0) + L('M23 36 L25 41', 1.2) + R(22.4, 40.4, 8, 4, 1.8, '#d9dfe4', 1.4) + FC(25.6, 42.4, 0.9, O) : '';
    return (
        FC(134, 18, 9, '#fff3b0', froid ? 0.5 : 0.95) + FE(38, 18, 15, 4.4, '#fff', 0.85) + FE(48, 14.6, 9, 4, '#fff', 0.85) +
        F('M-200 60 Q-120 40 0 62 Q34 38 78 54 Q116 36 160 54 Q270 40 360 60 L360 110 L-200 110Z', pre, 0.62) + L('M-200 60 Q-120 40 0 62 Q34 38 78 54 Q116 36 160 54 Q270 40 360 60', 1.6, brin) +
        F('M-200 110 L-200 84 Q-100 84 0 74 Q80 60 160 74 Q260 84 360 84 L360 110Z', pre) + L('M-200 84 Q-100 84 0 74 Q80 60 160 74 Q260 84 360 84', 2) +
        barriere(4, 66, 33) + barriere(123, 66, 33) +
        PLACES.slice(0, 1 + rang).map(p => mouton(...p)).join('') +
        [[12, 100], [48, 104], [118, 103], [150, 96], [98, 82]].map(([a, b]) => touffe(a, b, brin)).join('') +
        // la houlette du berger, plantée à côté
        (rang >= 3 ? L(`M${hx} 104 L${hx} 58 Q${hx} 49 ${hx + 7} 49 Q${hx + 13} 50 ${hx + 11} 57`, 5) + L(`M${hx} 104 L${hx} 58 Q${hx} 49 ${hx + 7} 49 Q${hx + 13} 50 ${hx + 11} 57`, 2.6, '#b07842') : '') +
        (second ? `<g transform="translate(78 47.7) scale(1)">${ui.elvChien2()}</g>` : '') +
        pose(ui.dog() + habits + sifflet) +
        (rang >= 5 ? etoile(16, 22, 4.6) + etoile(cx + 2, 24, 5.4) : '') + (rang >= 6 ? etoile(106, 14, 5) : '')
    );
}

// ======================= la grille du troupeau : le pré, les rochers, le parc =======================
const roc = (x, y, k) => FE(x + 10, y + 17, 8, 2, '#000', 0.18) + (k % 2 ? P(`M${x + 2.6} ${y + 16.6} L${x + 4} ${y + 8} L${x + 9} ${y + 3.6} L${x + 15} ${y + 6} L${x + 17.6} ${y + 16.6}Z`, '#a9a49a', 1.3) : P(`M${x + 2.4} ${y + 16.6} L${x + 3} ${y + 10} L${x + 7.4} ${y + 5.4} L${x + 13} ${y + 5} L${x + 17.4} ${y + 10.6} L${x + 17.6} ${y + 16.6}Z`, '#b5b0a4', 1.3)) + F(`M${x + 12} ${y + 6.4} L${x + 16.6} ${y + 11} L${x + 16.8} ${y + 16} L${x + 12.6} ${y + 16}Z`, '#5e5a54', 0.35) + FE(x + 7.6, y + 8.6, 2.4, 1.2, '#fff', 0.6, -28) + touffe(x + 3.6, y + 18, '#4f9434'); // prettier-ignore
export function elvPre(g, w, h) {
    let t = '';
    for (let i = 0; i < w * h; i++) t += `<rect x="${(i % w) * 20}" y="${Math.floor(i / w) * 20}" width="20" height="20" fill="${((i % w) + Math.floor(i / w)) % 2 ? '#8fcf62' : '#9bd86e'}"/>`;
    for (let i = 3; i < w * h; i += 4) if (!g.rocs.includes(i) && !g.parc.includes(i)) t += L(`M${(i % w) * 20 + 5} ${Math.floor(i / w) * 20 + 16} l-1 -2.6 M${(i % w) * 20 + 7} ${Math.floor(i / w) * 20 + 16} l0.6 -3`, 0.9, '#6fae48');
    const px = (Math.min(...g.parc) % w) * 20,
        py = Math.floor(Math.min(...g.parc) / w) * 20;
    // le parc : de la paille, et des poteaux aux coins ; il est ouvert de tous les côtés
    t += `<rect x="${px + 1}" y="${py + 1}" width="38" height="38" rx="4" fill="#f0d488" stroke="#a8763e" stroke-width="1.6" stroke-dasharray="4 3"/>` + [[8, 10], [27, 8], [18, 24], [9, 32], [30, 30]].map(([a, b]) => L(`M${px + a - 3} ${py + b} l6 -1.6 M${px + a - 1} ${py + b + 2} l5 1`, 0.9, '#c79a3c')).join('');
    for (const [a, b] of [[1.5, 1.5], [38.5, 1.5], [1.5, 38.5], [38.5, 38.5]]) t += R(px + a - 1.9, py + b - 4.4, 3.8, 7, 1, '#b07842', 1.1);
    return t + g.rocs.map((i, k) => roc((i % w) * 20, Math.floor(i / w) * 20, k)).join('');
}

// ======================= le cadre de la race, plus beau à chaque étape =======================
// la fenêtre (36, 22, 88 × 82) reste libre : la bête s'y pose par-dessus, avec la robe de ses gènes
const BOIS = [['#b98a54', '#8a6236'], ['#a8763e', '#75491f'], ['#8b5a2b', '#5c3a1b'], ['#7a3f24', '#4f2410'], ['#cfd6dc', '#8895a1'], ['#f0c040', '#b07a1c'], ['#ffd23f', '#c48a14']];
export function elvCadre(etape, saison = 'ete') {
    const [c, d] = BOIS[etape],
        [ciel, pre, brin] = CIEL[saison] || CIEL.ete;
    const mur = `<rect x="-300" width="760" height="136" fill="#f0dcb4"/>` + Array.from({ length: 38 }, (_, k) => `<rect x="${(k - 15) * 20}" y="0" width="10" height="136" fill="#e9cf9e"/>`).join('');
    const coin = (x, y) => (etape < 2 ? C(x, y, 1.8, '#5c4a38', 1) : etape < 4 ? P(`M${x - 5} ${y} L${x} ${y - 5} L${x + 5} ${y} L${x} ${y + 5}Z`, '#f2c14e', 1.4) : C(x, y, 5.4, d, 1.7) + C(x, y, 2.6, '#fff6c8', 1));
    // une branche de laurier de chaque côté
    const branche = L('M23 122 Q7 92 13 48', 1.8, '#9a7418') + [[20, 114, 1], [15.4, 103, -1], [13.6, 92, 1], [11.4, 81, -1], [12.4, 70, 1], [11.6, 59, -1]].map(([x, y, k], n) => E(x + k * 4.2, y - 4, 5.6, 2.7, n % 2 ? '#e8b92e' : '#f6d45a', k > 0 ? -52 : 232, 1.4)).join('') + E(13.4, 44, 5.4, 2.7, '#f6d45a', -84, 1.4);
    const feuilles = branche + `<g transform="translate(160 0) scale(-1 1)">${branche}</g>`; // prettier-ignore
    return (
        mur +
        (etape >= 6 ? feuilles : '') +
        L('M80 3 L52 14 M80 3 L108 14', 1.8, '#7a5a34') + C(80, 4, 2.4, '#8895a1', 1.3) +
        R(26, 12, 108, 102, etape < 2 ? 2 : 6, c, 2.6) + F('M126 14 L132 14 L132 112 L28 112 L28 106 L126 106Z', d, 0.55) +
        (etape >= 3 ? `<rect x="30.4" y="16.4" width="99.2" height="93.2" rx="4" fill="none" stroke="${etape >= 4 ? '#fff8dc' : '#f2c14e'}" stroke-width="1.6"/>` : '') +
        R(35, 21, 90, 84, 2, ciel, 2.2) + F('M36.2 104 L36.2 80 Q80 68 123.8 80 L123.8 104Z', pre) + L('M36 80 Q80 68 124 80', 1.6, brin) + touffe(46, 98, brin) + touffe(114, 96, brin) +
        [[30.6, 16.6], [129.4, 16.6], [30.6, 109.4], [129.4, 109.4]].map(([x, y]) => coin(x, y)).join('') +
        // la plaque où se lit le nom (écrit par-dessus)
        R(38, 108, 84, 17, 4, etape < 4 ? '#e8cf96' : '#fff1c2', 2.2) +
        (etape >= 1 ? C(42.6, 116.5, 1.2, '#7a5a34', 0.8) + C(117.4, 116.5, 1.2, '#7a5a34', 0.8) : '') +
        (etape === 5 ? P('M121 92 L117 110 L124 105 L128 111 L132 105 L138 109 L134 92Z', '#a82a24', 1.6) + C(127.6, 91, 8, '#d9433a', 1.9) + C(127.6, 91, 4.6, '#e8635a', 1.2) : '') +
        (etape >= 6 ? P('M66 20 L62 4 L71 10 L80 0.6 L89 10 L98 4 L94 20Z', '#ffd23f', 2.2) + [[71, 15], [80, 14], [89, 15]].map(([x, y], k) => C(x, y, 1.9, k === 1 ? '#e2412f' : '#4b8fd8', 1)).join('') + etoile(13, 24, 6) + etoile(147, 24, 6) : '')
    );
}
