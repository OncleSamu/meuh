// 1.234 : les plaques de caractère des machines, en laiton et en émail (vive, économe, soignée).
import { E, F, FC, HL, L, P, SHADOW, ui } from './kit.js';

const GOLD = '#e0a52e',
    GOLD_D = '#a86f14';
const screw = (x, y) => FC(x, y, 2.1, '#7a5212') + FC(x - 0.4, y - 0.4, 1.2, '#ffe9a6');
// une forme pleine, son ombre, puis son contour par-dessus
const shaded = (d, col, shadeD, shade, w, o = 0.45) => P(d, col, 0) + F(shadeD, shade, o) + P(d, 'none', w);
const round = (r, col, shade, w) =>
    E(32, 32, r, r, col, 0, 0) +
    F(`M${32 + r * 0.42} ${32 - r * 0.907} A${r} ${r} 0 0 1 ${32 - r * 0.66} ${32 + r * 0.751} C${32 + r * 0.2} ${32 + r * 0.82} ${32 + r * 0.95} ${32 + r * 0.1} ${32 + r * 0.42} ${32 - r * 0.907}Z`, shade, 0.45) +
    E(32, 32, r, r, 'none', 0, w);
// la rosace : dix festons réguliers
const scallop = (n, r, bump) => {
    const pt = a => `${(32 + r * Math.sin(a)).toFixed(1)} ${(32 - r * Math.cos(a)).toFixed(1)}`;
    let d = `M${pt(0)}`;
    for (let k = 1; k <= n; k++) d += ` A${bump} ${bump} 0 0 1 ${pt((k * 2 * Math.PI) / n)}`;
    return `${d}Z`;
};
const ROSACE = scallop(10, 23.5, 7.6);

Object.assign(ui, {
    // vive : un écusson rouge et son éclair
    plVive: () =>
        SHADOW(32, 60, 16, 2.4) +
        shaded('M32 4 L55 11 C56 32 50 48 32 59 C14 48 8 32 9 11Z', GOLD, 'M32 4 L55 11 C56 32 50 48 32 59Z', GOLD_D, 2.4) +
        shaded('M32 11 L48.5 16 C49 32 44 43.5 32 51.5 C20 43.5 15 32 15.5 16Z', '#d9402f', 'M32 11 L48.5 16 C49 32 44 43.5 32 51.5Z', '#8e2118', 1.6, 0.4) +
        P('M36 14.5 L22 32 L30 32 L27.5 45.5 L42 27 L33.6 27Z', '#ffd93d', 2) +
        F('M35 17 L24 31 L27 31 L34 20.500Z', '#fff4b0', 0.85) +
        HL(20, 12.3, 3.6, 1.2, -16, 0.6) +
        screw(12.8, 14) +
        screw(51.2, 14),
    // économe : une plaque ronde et verte, un sac de grain bien fermé
    plEconome: () =>
        SHADOW(32, 60, 17, 2.4) +
        round(26, GOLD, GOLD_D, 2.4) +
        round(19.6, '#4d9d3a', '#24601c', 1.6) +
        shaded(
            'M27 24 C17.5 30 17 45 23.5 46.5 L40.5 46.5 C47 45 46.5 30 37 24Z',
            '#f0d9a4',
            'M37 24 C46.5 30 47 45 40.5 46.5 L34 46.5 C40 41 40 30 34.5 24Z',
            '#b98d4c',
            2,
            0.55,
        ) +
        P('M26.5 24 L24 16.5 L29 18.5 L32 15.5 L35 18.5 L40 16.5 L37.5 24Z', '#f0d9a4', 1.8) +
        L('M26 24.2 L38 24.2', 3, '#a5482c') +
        L('M32 43 L32 31.5 M32 34.5 L28.5 31.5 M32 34.5 L35.5 31.5 M32 39 L28.5 36 M32 39 L35.5 36', 2, '#a8761c') +
        HL(17, 16, 4.4, 1.7, -45, 0.6) +
        screw(9.4, 32) +
        screw(54.6, 32),
    // soignée : une rosace bleue et son étoile de qualité
    plSoignee: () =>
        SHADOW(32, 61, 17, 2.2) +
        shaded(ROSACE, GOLD, 'M44 9 C57 24 54 46 22 54 C40 58 54 50 56 34 C57 22 52 13 44 9Z', GOLD_D, 2.4, 0.4) +
        round(18.8, '#3f7fd0', '#1d4688', 1.6) +
        P('M32 17 L36.2 26.2 L46.2 27.3 L38.8 34.1 L40.9 44 L32 39 L23.1 44 L25.2 34.1 L17.8 27.3 L27.8 26.2Z', '#fff3c0', 2) +
        F('M32 17 L36.2 26.2 L46.2 27.3 L38.8 34.1 L40.9 44 L32 39Z', '#f0b93a', 0.75) +
        HL(12.6, 18.4, 3.4, 1.3, -56, 0.6) +
        screw(9.6, 32) +
        screw(54.4, 32),
});
