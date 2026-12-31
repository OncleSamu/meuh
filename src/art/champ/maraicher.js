// La ferme du maraîcher : ses dessins de menu, l'état de la terre, et les douze légumes anciens (le dessin du légume, à leur couleur).
import { C, F, FC, FE, HL, L, O, P, R, SHADOW, items, ui } from '../kit.js';
import { MARA_ANCIENNES } from '../../data/maraicher.js';

// ======================= les légumes anciens =======================
const lire = h => {
    const x = h.length === 4 ? [1, 2, 3].map(i => h[i] + h[i]) : [h.slice(1, 3), h.slice(3, 5), h.slice(5, 7)];
    const [r, g, b] = x.map(v => parseInt(v, 16) / 255);
    const M = Math.max(r, g, b),
        m = Math.min(r, g, b),
        d = M - m,
        l = (M + m) / 2;
    const t = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [t * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
};
const ecrire = (h, s, l) => {
    const a = s * Math.min(l, 1 - l);
    return (
        '#' +
        [0, 8, 4]
            .map(n => {
                const k = (n + h / 30) % 12;
                return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
            })
            .join('')
    );
};
const VERTS = ['lettuce', 'cucumber', 'peas']; // chez eux, c'est le vert qui change
const teindre = (dessin, base, [h, s, dl]) =>
    dessin.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, hex => {
        const [t, sat, l] = lire(hex);
        if (hex.toLowerCase() === O || l < 0.12 || l > 0.97) return hex;
        const vert = t > 68 && t < 170 && sat > 0.2;
        if (vert !== VERTS.includes(base)) return hex;
        return ecrire(h, s, Math.max(0.16, Math.min(0.95, l + dl)));
    });
for (const v of MARA_ANCIENNES) ui[`mara_${v.id}`] = () => teindre(items[v.base](), v.base, v.tons);

// ======================= les dessins de menu =======================
const motte = (haut, bas) =>
    P('M8 30 Q20 24 32 26 Q46 24 56 30 L54 50 Q44 56 32 55 Q18 56 10 50Z', bas, 2.4) + P('M8 30 Q20 24 32 26 Q46 24 56 30 Q50 38 40 35 Q32 40 24 35 Q14 39 8 30Z', haut, 2.2);
const pousse = (x, y, k = 1) => L(`M${x} ${y} Q${x + 1} ${y - 7 * k} ${x} ${y - 11 * k}`, 3.4) + L(`M${x} ${y} Q${x + 1} ${y - 7 * k} ${x} ${y - 11 * k}`, 1.6, '#6cb04a') + P(`M${x} ${y - 9 * k} Q${x - 11 * k} ${y - 9 * k} ${x - 12 * k} ${y - 18 * k} Q${x - 1} ${y - 19 * k} ${x} ${y - 9 * k}Z`, '#6fbb4a', 1.9) + P(`M${x} ${y - 9 * k} Q${x + 10 * k} ${y - 10 * k} ${x + 12 * k} ${y - 20 * k} Q${x + 1} ${y - 20 * k} ${x} ${y - 9 * k}Z`, '#9be06b', 1.9);

Object.assign(ui, {
    // un portillon de bois dans un mur, sous un arceau fleuri
    maraJardin: () =>
        SHADOW(32, 58, 25, 3) +
        R(4, 32, 15, 25, 2, '#cfc3ae', 2.2) + R(45, 32, 15, 25, 2, '#cfc3ae', 2.2) +
        L('M5 40 L18 40 M5 48.6 L18 48.6 M12 33 L12 40 M9 40.6 L9 48 M14 49 L14 56 M46 40 L59 40 M46 48.6 L59 48.6 M52 33 L52 40 M55 40.6 L55 48 M50 49 L50 56', 1.3, '#8d8069') +
        L('M18.6 57 L18.6 27 Q19 9.6 32 9.6 Q45 9.6 45.4 27 L45.4 57', 6.4) + L('M18.6 57 L18.6 27 Q19 9.6 32 9.6 Q45 9.6 45.4 27 L45.4 57', 3, '#a8763e') +
        R(22.6, 35, 5, 21, 1.4, '#d9a45e', 1.8) + R(29.5, 33, 5, 23, 1.4, '#d9a45e', 1.8) + R(36.4, 35, 5, 21, 1.4, '#d9a45e', 1.8) + L('M22 41 L42 41 M22 50.6 L42 50.6', 3.6) + L('M22 41 L42 41 M22 50.6 L42 50.6', 1.4, '#8b5a2b') +
        [[19, 28, 5], [20, 18, 5.4], [27, 11, 5.4], [37, 11, 5.4], [44, 18, 5.4], [45, 28, 5]].map(([x, y, r]) => C(x, y, r, '#58a83e', 1.9)).join('') +
        [[20, 17], [27, 10], [37.4, 11.6], [44.6, 19], [18.4, 28.6], [45.4, 28]].map(([x, y], k) => FC(x, y, 2.4, k % 2 ? '#fff' : '#f58fb0') + FC(x, y, 0.9, '#f2c23a')).join(''),
    // une motte coupée, la terre noire dessus, un ver et une pousse
    maraTerre: () => SHADOW(32, 57, 24, 3) + motte('#4d3422', '#9a6a3e') + F('M12 42 Q24 46 34 43 Q46 47 54 41 L53 49.4 Q44 54.6 32 53.6 Q18 54.6 11.4 49.4Z', '#c08e58', 0.8) + FC(20, 47, 1.8, '#7a5230') + FC(43, 49, 2.1, '#7a5230') + L('M27 45 Q31 41 35 45 Q38 48.4 41 45', 4.4) + L('M27 45 Q31 41 35 45 Q38 48.4 41 45', 2.2, '#f2a0a0') + pousse(32, 29, 1.05),
    // un panier d'osier plein
    maraPanier: () =>
        SHADOW(32, 58, 22, 3) +
        L('M12 34 Q12 7 32 7 Q52 7 52 34', 6) + L('M12 34 Q12 7 32 7 Q52 7 52 34', 2.8, '#c98f4c') +
        P('M17 36 Q11 25 17 18 Q22 23 21 36Z', '#58a83e', 2) + P('M22 36 Q19 21 26 15 Q30 24 27 36Z', '#8ad65e', 2) +
        C(33, 29, 7.4, '#e2412f', 2.1) + HL(30.6, 26, 1.6, 2.6, 25) + P('M29.6 22.4 L33 24.6 L36.8 22 L35 25.6 L31 25.6Z', '#4d9a38', 1.2) +
        P('M41 37 L49.6 17.6 Q54.4 18.6 53.6 23.4 L46 38Z', '#f08a2c', 2) + L('M46.4 27 L49.4 28.4 M44.4 31.4 L47 32.6', 1.2, '#b85a14') + P('M50 18.6 Q49 11 54 9.6 Q53.6 13 57.6 13 Q56.6 18.6 53 19.8Z', '#6fbb4a', 1.7) +
        P('M9 35 L55 35 L50 55 Q32 60 14 55Z', '#d9a45e', 2.4) +
        L('M12 41.4 Q32 45 52 41.4 M13.4 48 Q32 52 50.6 48 M21 37 L23.6 56 M32 37 L32 57.4 M43 37 L40.4 56', 1.5, '#8b5a2b') +
        R(7, 32.4, 50, 5.6, 2.8, '#c08a4a', 2.2),
    // une charrette à deux roues, chargée de cagettes
    maraCharrette: () =>
        SHADOW(32, 58, 25, 3) +
        L('M46 40 L61 33', 5) + L('M46 40 L61 33', 2.4, '#a8763e') +
        FC(17, 21, 4.4, '#e2412f') + FC(24, 20, 4.4, '#e2412f') + FC(36, 20, 4.4, '#f08a2c') + FC(43, 21, 4.4, '#8ac64a') +
        R(10, 22, 19, 13, 1.6, '#d9a45e', 2) + R(30, 22, 19, 13, 1.6, '#d9a45e', 2) + L('M11 28.4 L28 28.4 M31 28.4 L48 28.4', 1.6, '#8b5a2b') +
        R(6, 34.4, 46, 8, 2, '#5f9a4a', 2.3) +
        C(24, 46, 11, '#8b5a2b', 2.3) + C(24, 46, 7.4, '#f0dfba', 1.8) + L('M24 39 L24 53 M17 46 L31 46 M19.2 41.2 L28.8 50.8 M28.8 41.2 L19.2 50.8', 1.8, '#8b5a2b') + C(24, 46, 2.4, '#a9a49a', 1.5) +
        L('M46 42 L46 56', 4.4) + L('M46 42 L46 56', 2, '#a8763e'),
    // la lune du jardinier : un croissant et une feuille
    maraLune: () => P('M39 7 Q19 11 18 32 Q19 53 40 57 Q12 62 8 34 Q9 8 39 7Z', '#ffd76a', 2.4) + F('M17 20 Q11 34 20 48 Q12 42 12 32 Q12.6 25 17 20Z', '#fff3c0', 0.8) + L('M33 47 Q40 36 50 27', 3.6) + P('M35 43 Q33 27 53 20 Q57 40 35 43Z', '#6fbb4a', 2.2) + L('M37 41 Q43 32 50 25', 1.4, '#397426'),
    // la terre fatiguée et la terre noire, dans le coin d'une parcelle
    maraFatigue: () => P('M8 40 Q20 30 32 31 Q46 30 56 40 Q50 54 32 54 Q14 54 8 40Z', '#d9b88c', 3) + L('M22 35 L26 42 L20 49 M38 33 L36 41 L43 46 L41 52 M26 42 L36 41', 2.8, '#7a5a38'),
    maraNoire: () => P('M8 46 Q18 34 32 35 Q46 34 56 46 Q50 57 32 57 Q14 57 8 46Z', '#4a3020', 3) + pousse(32, 41, 1.5),
});
// le mur du fond et la gloriette : le haut du jardin
export const MARA_SCENE = (saison, faits) => {
    const ciel = { printemps: '#bfe6f7', ete: '#a9dcf5', automne: '#f3dcb8', hiver: '#dce9f0' }[saison] || '#bfe6f7',
        herbe = saison === 'hiver' ? '#dbe8e0' : saison === 'automne' ? '#b9cc62' : '#93d36a',
        feuille = saison === 'hiver' ? ['#b9cfc4', '#e9f2ee'] : saison === 'automne' ? ['#dd8f34', '#f6c65a'] : ['#58a83e', '#8ad65e'];
    const touffe = (x, y, r) => C(x, y, r, feuille[0], 2) + FE(x - r * 0.25, y - r * 0.35, r * 0.5, r * 0.32, feuille[1], 0.9, -18);
    const pierres = Array.from({ length: 24 }, (_, k) => {
        const x = 6 + (k % 12) * 29 + (k > 11 ? 14 : 0),
            y = k > 11 ? 78 : 66;
        return `<rect x="${x}" y="${y}" width="${16 + ((k * 7) % 9)}" height="7" rx="3" fill="#b3a58c" opacity=".6"/>`;
    }).join('');
    // la gloriette se couvre de roses à mesure que les carrés sont faits
    const roses = [[150, 34], [190, 34], [160, 22], [180, 22], [170, 16], [146, 48], [194, 48], [146, 62], [194, 62], [170, 27], [155, 28]].slice(0, faits);
    return (
        `<rect width="340" height="100" fill="${ciel}"/>` +
        FE(60, 24, 22, 6, '#fff', 0.7) + FE(80, 20, 16, 6, '#fff', 0.7) + FE(270, 18, 24, 6, '#fff', 0.7) +
        F('M0 58 Q60 36 130 54 Q210 32 340 56 L340 70 L0 70Z', saison === 'hiver' ? '#c5d8d2' : '#a9cf8a') +
        touffe(24, 48, 15) + touffe(46, 53, 11) + touffe(312, 47, 16) + touffe(288, 53, 11) +
        R(-6, 60, 352, 32, 2, '#d3c7b1', 2.4) + pierres + R(-6, 55, 352, 8, 3, '#e2d8c4', 2.2) +
        (saison === 'hiver' ? F('M0 56 L340 56 L340 59 Q318 64 298 59 T250 60 T206 59 L134 59 Q112 64 90 59 T40 60 T0 59Z', '#fff') : '') +
        F('M0 90 L340 90 L340 100 L0 100Z', herbe) + L('M0 90.6 L340 90.6', 2) +
        // la gloriette
        F('M144 92 L196 92 L200 100 L140 100Z', '#ead9b4') +
        `<rect x="150" y="44" width="40" height="48" fill="${ciel}"/>` + F('M150 70 Q170 62 190 70 L190 92 L150 92Z', herbe) +
        L('M148 92 L148 42 M192 92 L192 42', 6.4) + L('M148 92 L148 42 M192 92 L192 42', 3, '#f7f0df') +
        P('M140 43 Q146 18 170 11 Q194 18 200 43 Q170 36 140 43Z', '#7fb3a6', 2.4) + L('M170 12 L170 38 M156 18 Q150 28 150 40 M184 18 Q190 28 190 40', 1.6, '#3f6f64') +
        C(170, 9, 3.2, '#f2c14e', 1.8) +
        roses.map(([x, y], k) => FC(x, y, 5.4, '#4d9a38') + C(x, y, 3.4, ['#f58fb0', '#fff', '#e8505a'][k % 3], 1.3) + FC(x, y, 1.1, '#f2c23a')).join('')
    );
};
