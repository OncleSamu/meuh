// La ferme du vigneron : la vigne sous le temps du jour, le foudre du siècle, et les icônes du millésime, des visites et de l'appellation.
import { C, F, FC, FE, HL, L, O, P, R, SHADOW, ui } from '../kit.js';
import { WINE_FAMILY_BY_ID } from '../../data/domwine.js';
import { VIGNO_COUCHES } from '../../data/vignoferme.js';
import { seasonLeafPalette, trellis, vineStock } from '../domwine.js';

// ======================= la vigne du jour =======================
const CIEL = { gel: '#cfe3f2', soleil: '#9adcf8', vent: '#c3e2ec', pluie: '#9fb4c4', doux: '#b5e6fa', brume: '#dbe3e2', grele: '#7f8ba0', orage: '#e9b98a' };
const nuage = (x, y, s, col, ombre) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 8 Q-29 7 -27 -1 Q-25 -8 -17 -6 Q-14 -17 -2 -15 Q7 -20 13 -10 Q23 -13 26 -3 Q28 7 18 8Z" fill="${col}" stroke="${O}" stroke-width="${(2 / s).toFixed(1)}" stroke-linejoin="round"/><path d="M-20 5 Q0 1 21 4 Q18 7 12 6.6 H-18Z" fill="${ombre}"/></g>`;
const astre = (x, y, r) =>
    [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 ${-r - 4} V${-r - 9}" transform="translate(${x} ${y}) rotate(${a})" stroke="#f2a52c" stroke-width="3.4" stroke-linecap="round"/>`).join('') + C(x, y, r, '#ffd84a', 2) + FC(x - r * 0.3, y - r * 0.3, r * 0.35, '#fff3b0', 0.9);
const DEVANT = {
    gel: () =>
        [[20, 70], [58, 74], [103, 71], [146, 74], [190, 70], [222, 74]].map(([x, y]) => L(`M${x - 4} ${y} H${x + 4} M${x - 2} ${y - 3.4} L${x + 2} ${y + 3.4} M${x + 2} ${y - 3.4} L${x - 2} ${y + 3.4}`, 1.5, '#fff')).join('') +
        // un brasero entre deux ceps
        F('M94 58 Q86 48 94 41 Q94 47 98 46 Q97 38 103 33 Q102 42 107 45 Q113 50 107 58Z', '#f28a2c') + F('M97 58 Q94 51 100 46 Q101 51 104 52 Q106 55 104 58Z', '#ffd84a') +
        P('M91 57 H110 L107 70 H94Z', '#8f8a86', 2) + L('M95 70 L92 77 M106 70 L109 77', 2.6) + L('M94 62 H107', 1.4, '#5e5a58'),
    soleil: () => '',
    vent: () => L('M12 20 Q40 12 62 20 Q74 25 72 15 Q69 9 63 13 M96 32 Q130 22 160 30 Q174 34 172 24 Q168 17 161 22 M28 44 Q50 38 70 43', 2.6, '#fff') + [[84, 22, 20], [186, 40, -30], [142, 14, 60], [214, 24, 15]].map(([x, y, r]) => `<path d="M-5 0 Q0 -5 5 0 Q0 4 -5 0Z" transform="translate(${x} ${y}) rotate(${r})" fill="#8bcc58" stroke="${O}" stroke-width="1.4"/>`).join(''),
    pluie: () => Array.from({ length: 24 }, (_, k) => L(`M${10 + ((k * 47) % 226)} ${26 + ((k * 19) % 40)} l-3 8`, 2, '#e4f3fb')).join('') + FE(64, 78, 17, 2.6, '#a9cfe2') + FE(176, 79, 21, 2.6, '#a9cfe2'),
    doux: () => papillon(66, 24, '#f6a6c4') + papillon(150, 18, '#ffd84a'),
    brume: () => [[60, 72, 92, 9, 0.6], [186, 66, 84, 8, 0.55], [22, 56, 66, 7, 0.45], [140, 50, 74, 7, 0.42], [226, 40, 56, 6, 0.38], [84, 36, 54, 5, 0.34]].map(([x, y, rx, ry, o]) => FE(x, y, rx, ry, '#fff', o) + FE(x + rx * 0.2, y + 0.5, rx * 0.66, ry * 0.58, '#fff', o)).join(''),
    grele: () => [[14, 40], [27, 62], [40, 31], [52, 50], [66, 73], [73, 36], [88, 58], [99, 30], [110, 47], [121, 70], [134, 34], [146, 56], [158, 41], [170, 74], [181, 32], [192, 52], [207, 38], [216, 64], [229, 45]].map(([x, y], k) => C(x, y, k % 3 ? 2.3 : 3, '#fff', 1.3)).join(''),
    orage: () => P('M196 20 L184 40 H193 L187 56 L206 34 H197 L205 20Z', '#ffe04a', 1.9),
};
const papillon = (x, y, col) => P(`M${x} ${y} Q${x - 9} ${y - 10} ${x - 9} ${y - 1} Q${x - 8} ${y + 5} ${x} ${y + 1} Q${x + 8} ${y + 5} ${x + 9} ${y - 1} Q${x + 9} ${y - 10} ${x} ${y}Z`, col, 1.5) + L(`M${x} ${y - 2} V${y + 3}`, 1.8);
// n : les jours déjà passés ; la vigne mûrit avec le millésime
export function vignoTempsScene(id, n = 0, saison = 'ete') {
    const pal = seasonLeafPalette(saison === 'hiver' ? 'ete' : saison),
        phase = ['bourgeon', 'fleur', 'vert', 'vert', 'precoce', 'maturite'][n] || 'maturite',
        cep = vineStock({ pal, grapeCol: '#7b2848', phase, harvests: 16, fine: true }),
        gris = id === 'grele' ? ['#6d7688', '#565e70'] : id === 'pluie' ? ['#c5ced8', '#a3afbd'] : ['#fff', '#dfe9ee'];
    const ciel =
        (['soleil', 'doux', 'orage', 'vent'].includes(id) ? astre(id === 'soleil' ? 206 : 26, 22, id === 'soleil' ? 13 : 9) : id === 'brume' ? FC(200, 22, 12, '#fff6cf', 0.9) : '') +
        (['pluie', 'grele'].includes(id) ? nuage(44, 15, 1, ...gris) + nuage(124, 12, 1.15, ...gris) + nuage(200, 16, 1, ...gris) : id === 'orage' ? nuage(186, 14, 1.1, '#8d7f94', '#6f6278') + nuage(136, 11, 0.8, '#a897a8', '#857486') : id === 'vent' || id === 'doux' ? nuage(204, 18, 0.7, ...gris) : '');
    const sol = id === 'gel' ? ['#e6f0f3', '#c3d6dd'] : ['#cf9058', '#a5683a'];
    return (
        `<rect width="240" height="84" fill="${CIEL[id] || CIEL.doux}"/>${F('M0 50 Q60 30 130 44 T240 38 V84 H0Z', id === 'gel' ? '#dcebee' : pal.hill)}${ciel}` +
        `<path d="M0 66 Q120 60 240 66 V84 H0Z" fill="${sol[0]}"/>${L('M0 66 Q120 60 240 66', 1.8)}<path d="M0 80 Q120 76 240 80 V84 H0Z" fill="${sol[1]}"/>` +
        trellis(6, 234, 76, 0.86, 5) +
        [36, 78, 120, 162, 204].filter(x => id !== 'gel' || x !== 120).map(x => `${FE(x, 76, 13, 2.4, '#3a2618', 0.2)}<g transform="translate(${x} 76) scale(.86)${id === 'vent' ? ' skewX(-5)' : ''}">${cep}</g>`).join('') +
        DEVANT[id]()
    );
}

// ======================= le foudre du siècle =======================
// la grande futaille vue de face ; à côté, la jauge de verre montre les couches, la plus vieille en bas
export function vignoFoudreScene(couches = []) {
    const n = VIGNO_COUCHES.length,
        plein = couches.length >= n,
        h = 8.4;
    const douelles = [-36, -24, -12, 0, 12, 24, 36].map(x => L(`M${78 + x} ${(62 - Math.sqrt(43 * 43 - x * x)).toFixed(1)} V${(62 + Math.sqrt(43 * 43 - x * x)).toFixed(1)}`, 1.3, '#8a5426')).join('');
    const jauge =
        R(164, 16, 20, 90, 7, '#eaf4f2', 2.4) +
        couches.map((c, k) => { const f = WINE_FAMILY_BY_ID[c.fam] || WINE_FAMILY_BY_ID.red; return `<rect x="166" y="${(103.4 - (k + 1) * h).toFixed(1)}" width="16" height="${h}" fill="${f.wineCol}"/><rect x="166" y="${(103.4 - (k + 1) * h).toFixed(1)}" width="16" height="1.6" fill="${f.wineHi}"/>`; }).join('') +
        Array.from({ length: n - 1 }, (_, k) => L(`M184 ${(103.4 - (k + 1) * h).toFixed(1)} h4`, 1.4)).join('') +
        FE(169.6, 60, 1.5, 36, '#fff', 0.65) +
        R(161, 11, 26, 7, 2.5, '#e0b13c', 2) + R(161, 104, 26, 7, 2.5, '#e0b13c', 2);
    return (
        // la cave : le mur de pierre, la voûte et le sol
        `<rect width="240" height="124" fill="#b9a68c"/>` +
        [[8, 14, 34], [52, 6, 28], [196, 10, 36], [2, 44, 26], [200, 42, 30], [10, 74, 30], [204, 74, 28], [120, 6, 30]].map(([x, y, w]) => R(x, y, w, 15, 4, '#c9b89e', 1.2)).join('') +
        F('M0 104 H240 V124 H0Z', '#7d6248') + L('M0 104 H240', 2) +
        F('M0 0 H240 V8 Q120 -8 0 8Z', '#8d7a62') +
        FE(78, 113, 60, 6, '#000', 0.22) +
        P('M28 112 L38 88 H118 L128 112 H112 L106 100 H50 L44 112Z', '#7a4a26', 2.4) +
        C(78, 62, 50, '#7a4a26', 2.6) + C(78, 62, 43, '#c5884a', 2) + F('M78 19 A43 43 0 0 1 78 105 Q104 62 78 19Z', '#8a5426', 0.22) +
        douelles +
        `<circle cx="78" cy="62" r="46.6" fill="none" stroke="#a9a49a" stroke-width="3.6"/>` +
        [30, 90, 150, 210, 270, 330].map(a => FC(78 + Math.cos((a * Math.PI) / 180) * 46.6, 62 + Math.sin((a * Math.PI) / 180) * 46.6, 1.5, O)).join('') +
        // la traverse, la plaque et le robinet
        R(37, 68, 82, 9, 2.5, '#a86d36', 2) +
        P('M58 34 Q78 28 98 34 V56 Q78 63 58 56Z', plein ? '#ffd84a' : '#f3dfae', 2) + grappe(78, 40, 1.05) +
        R(73, 82, 10, 7, 2, '#e0b13c', 1.8) + R(75.4, 88, 5.2, 7, 1.4, '#e0b13c', 1.6) + L('M71 83 H85', 3.4) + L('M71 83 H85', 1.4, '#ffe08a') +
        HL(52, 36, 4, 11, 38, 0.35) +
        L('M126 92 H150 Q156 92 156 98 V101 Q156 107 162 107', 5) + L('M126 92 H150 Q156 92 156 98 V101 Q156 107 162 107', 2.4, '#d29a3a') +
        jauge +
        // une bougie sur son tonnelet
        P('M206 104 Q203 96 206 88 H226 Q229 96 226 104Z', '#b3743f', 2) + L('M205 93 H227 M205 99.6 H227', 1.8, '#6d5f50') + R(213, 77, 6, 11, 1.5, '#fff3d6', 1.6) + F('M216 76 Q211.6 71 216 65 Q220.4 71 216 76Z', '#f6a52c') + FC(216, 72, 13, '#ffe27a', 0.25)
    );
}
const grappe = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${[[-5, 0], [0, 0], [5, 0], [-2.6, 4.4], [2.6, 4.4], [0, 8.8]].map(([a, b]) => C(a, b, 2.9, '#8a2c5c', 1.3) + FC(a - 0.9, b - 0.9, 0.8, '#fff', 0.75)).join('')}${P('M0 -3 Q3 -8 8 -6.6 Q7 -2 0 -3Z', '#6cb04a', 1.3)}</g>`;

// ======================= les icônes =======================
Object.assign(ui, {
    vignoSoleil: () =>
        [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M-4.4 -19 L0 -28 L4.4 -19Z" transform="translate(32 32) rotate(${a})" fill="#f6a52c" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`).join('') + C(32, 32, 15, '#ffd84a', 2.5) + FE(27, 26, 4.6, 3, '#fff6c4', 0.95, -30),
    vignoFruit: () =>
        SHADOW(32, 59, 14, 2.4) + L('M32 19 Q31 12 36 6', 3.6) +
        P('M33 17 Q36 6 48 7 L47 12 L54 14 Q51 23 40 22Z', '#6cb04a', 2.2) + L('M37 19 Q42 14 48 13', 1.2, '#3f8f2e') +
        [[20, 25], [31, 24], [42, 27], [15.6, 34.4], [26, 34], [37, 35], [21, 43.6], [32, 44.4], [27, 53.4]].map(([x, y], k) => C(x, y, 6.2, k % 2 ? '#a63a70' : '#86275a', 2) + FC(x - 2, y - 2, 1.5, '#fff', 0.75)).join(''),
    vignoFrais: () =>
        SHADOW(32, 59, 13, 2.4) + P('M32 5 Q50 28 50 40 Q50 57 32 57 Q14 57 14 40 Q14 28 32 5Z', '#7cc8ec', 2.6) + F('M34 55 Q48 53 47.6 40 Q47 32 42 23 Q44 45 34 55Z', '#3f94c4', 0.6) +
        L('M32 28 V50 M22.4 33.6 L41.6 44.4 M41.6 33.6 L22.4 44.4', 3, '#fff') + L('M28.6 29.6 L32 32.6 L35.4 29.6 M28.6 48.4 L32 45.4 L35.4 48.4', 2.2, '#fff') + HL(22, 34, 2, 5, 18, 0.6),
    // un verre de dégustation et son carnet
    vignoVerre: () =>
        SHADOW(32, 58, 23, 3) + `<g transform="rotate(9 47 43)">${R(36, 29, 21, 27, 2.5, '#fff6de', 2.2)}${L('M41 36 H52 M41 41.4 H52 M41 46.8 H48', 1.9, '#b98a4e')}</g>` +
        P('M12 7 H36 Q39 27 32 33.4 Q28.6 36.4 26.6 36.4 V51 Q35 52 35 56.4 H13 Q13 52 21.4 51 V36.4 Q19.4 36.4 16 33.4 Q9 27 12 7Z', '#e6f3f2', 2.4) +
        F('M12.4 19 Q18 16.6 24 19 Q30 21.4 35.8 18.6 Q35.8 27.4 31.2 31.8 Q28 34.8 24 34.8 Q20 34.8 16.8 31.8 Q12.2 27.4 12.4 19Z', '#8a1f3c') + L('M12.6 19 Q18 16.6 24 19 Q30 21.4 35.6 18.6', 1.5, '#c24a66') + HL(16.4, 14, 1.4, 5, 4, 0.9),
    vignoFoudre: () =>
        SHADOW(32, 59, 25, 3) + P('M8 58 L14 44 H50 L56 58 H47 L44 52 H20 L17 58Z', '#7a4a26', 2.3) + C(32, 31, 25, '#7a4a26', 2.4) + C(32, 31, 20.6, '#c5884a', 1.8) + L('M20 14.6 V47.4 M28 11 V51 M36 11 V51 M44 14.6 V47.4', 1.3, '#8a5426') +
        `<circle cx="32" cy="31" r="22.8" fill="none" stroke="#b5b0a6" stroke-width="2.2"/>` + R(13, 35, 38, 6, 1.6, '#a86d36', 1.8) + R(29, 41, 6, 8, 1.6, '#e0b13c', 1.7) + P('M21 17 Q32 13 43 17 V30 Q32 34 21 30Z', '#f3dfae', 1.8) + grappe(32, 20, 0.8),
    // le sceau de cire et son ruban
    vignoSceau: () =>
        SHADOW(32, 60, 16, 2.2) + P('M22 38 L16 59 L25 54.6 L30 61 L34 42Z', '#e0b13c', 2.2) + P('M42 38 L48 59 L39 54.6 L34 61 L30 42Z', '#f2c850', 2.2) +
        P('M32 5 Q38 3.6 41.6 8 Q48.4 8 50 14 Q55.6 18 53.4 24.6 Q56 31.4 50.4 35.4 Q48.6 42 41.8 42 Q37.6 47 32 45 Q26 47 22.2 42 Q15.4 42 13.6 35.4 Q8 31.4 10.6 24.6 Q8.4 18 14 14 Q15.6 8 22.4 8 Q26 3.6 32 5Z', '#b3283a', 2.5) +
        `<circle cx="32" cy="25" r="13.6" fill="#c93a4c" stroke="#7d1626" stroke-width="2"/>` + grappeSceau() + HL(20.6, 14.6, 2, 5, 46, 0.55),
});
const grappeSceau = () => [[26.6, 22], [32, 22], [37.4, 22], [29.3, 27], [34.7, 27], [32, 32]].map(([x, y]) => FC(x, y, 2.7, '#ffe0c8')).join('') + L('M32 18.6 Q32 15 35.6 14', 2, '#ffe0c8');
