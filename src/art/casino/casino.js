// Le casino du Trèfle d'or (1.280) : Célestine, les trois chantiers, la carte, le hall, les pictogrammes et les lots.
import { BLD, C, E, F, FC, FE, HL, KINDS, L, O, P, R, SHADOW, people, ui } from '../kit.js';
import { scaffold, grey, greyD } from '../buildings.js';
import { bust, face } from '../people.js';
import { MAP_BG, bosquet } from '../maps.js';
import { pip } from './cartes.js';

const CREAM = '#f6e6c2',
    CREAM_D = '#dcc596',
    WINE = '#8e2438',
    WINE_D = '#651527',
    GOLD = '#f0c455',
    GOLD_D = '#b8832a',
    ROOF = '#4d6f7e';
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
// le trèfle à trois feuilles de l'enseigne
export const clover = (x, y, s, c = '#4fa35c', w = 1.4) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${L('M0 2 Q1 7 4 10', 2.2 / 1, O)}${C(0, -4.4, 4.6, c, w)}${C(-4.8, 2, 4.6, c, w)}${C(4.8, 2, 4.6, c, w)}${FC(0, 0, 3, c)}${FC(-1.4, -6, 1.2, '#fff', 0.55)}</g>`;

// ======================= Célestine =======================
// la croupière : gilet lie-de-vin, plastron blanc, nœud papillon, cheveux d'argent ondulés à la mode d'autrefois, barrette au trèfle
people.celestine = () =>
    P('M13.5 34 C9.5 14 21 8.4 32 8.8 C43 8.4 54.5 14 50.5 34 C51 40 48 43.6 45 43 L19 43 C16 43.6 13 40 13.5 34Z', '#cfc9d6', 2.2) +
    bust(
        '#fffaf0',
        P('M8 66 C8 53 16 47.4 23 46 L32 62 L41 46 C48 47.4 56 53 56 66Z', WINE, 2.2) +
            P('M23 46 L32 62 L27 65 L18.6 49Z', WINE_D, 1.4) +
            P('M41 46 L32 62 L37 65 L45.4 49Z', WINE_D, 1.4) +
            P('M31.6 48.8 L25.4 45.6 L25.4 52.2Z', O, 1.2) +
            P('M32.4 48.8 L38.6 45.6 L38.6 52.2Z', O, 1.2) +
            C(32, 48.9, 1.7, O, 0.8) +
            FC(32, 56, 1, GOLD_D) +
            L('M13.6 58 L19 57', 1.6, GOLD),
    ) +
    face() +
    // la raie sur le côté et les crans
    P('M16.4 31 C13.6 13 25 10.6 33.4 11.4 C43 10.6 50.6 15 47.6 31 C46.6 26 44.8 22.6 41 20 C35 24.6 23.6 22 16.4 31Z', '#e4dfe9', 2.2) +
    L('M19 25.4 Q23 18.6 30.6 17.8 M21.6 17.6 Q26.8 13.6 33 14.2 M44.6 24 Q43.4 18.8 38.4 16', 1.2, '#a9a2b4') +
    HL(26, 14.8, 4, 1.1, -14, 0.65) +
    clover(45, 17.6, 0.5, GOLD, 2.2) +
    // boucles d'oreilles et rouge à lèvres
    C(18, 37, 1.7, GOLD, 1) +
    C(46, 37, 1.7, GOLD, 1) +
    P('M28 36.4 Q30.4 35.4 32 36.6 Q33.6 35.4 36 36.4 Q32 41.4 28 36.4Z', '#b3293a', 1.2) +
    L('M23.6 27.4 L22.2 26 M40.4 27.4 L41.8 26', 1.1);

// ======================= les chantiers =======================
const arch = (x, y, w, h, c, o = 1.4) => P(`M${x} ${y} L${x} ${y - h + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y - h + w / 2} L${x + w} ${y}Z`, c, o);
const dome = (x, y, w, h, c, hl = true) => P(`M${x - w / 2} ${y} C${x - w / 2} ${y - h * 0.9} ${x - w * 0.14} ${y - h * 0.86} ${x} ${y - h} C${x + w * 0.14} ${y - h * 0.86} ${x + w / 2} ${y - h * 0.9} ${x + w / 2} ${y}Z`, c, 1.8) + (hl ? L(`M${x - w * 0.22} ${y - 1} Q${x - w * 0.24} ${y - h * 0.62} ${x - 1} ${y - h + 2} M${x + w * 0.22} ${y - 1} Q${x + w * 0.24} ${y - h * 0.62} ${x + 1} ${y - h + 2}`, 1, 'rgba(58,38,24,.4)') + HL(x - w * 0.3, y - h * 0.42, w * 0.06, h * 0.2, 12, 0.5) : '');
const pal = s => {
    const ruin = s === 0;
    return { ruin, w: ruin ? grey : CREAM, d: ruin ? greyD : CREAM_D, r: ruin ? greyD : ROOF, v: ruin ? greyD : WINE, g: ruin ? greyD : GOLD, gl: ruin ? '#6e675c' : '#ffe9a0' };
};

BLD.casinoFacade = { kind: 'cas_facade' };
KINDS.cas_facade = s => {
    const { ruin, w, d, r, v, g, gl } = pal(s);
    let o = SHADOW(50, 87, 47, 4) + R(6, 50, 88, 36, 1.5, w, 2) + R(5, 47, 90, 5, 1.4, d, 1.6);
    // les deux pavillons d'angle et leurs coupoles
    for (const x of [16, 84]) o += R(x - 10, 40, 20, 46, 1.2, w, 2) + R(x - 11.4, 37, 22.8, 4.6, 1.2, d, 1.6) + dome(x, 37, 20, 17, r, !ruin) + (ruin ? '' : L(`M${x} 20 L${x} 14`, 1.4) + C(x, 13, 1.8, g, 1)) + arch(x - 4.4, 62, 8.8, 14, gl, 1.4) + L(`M${x} 49 L${x} 62`, 1.1) + arch(x - 4.4, 84, 8.8, 15, gl, 1.4) + L(`M${x} 70 L${x} 84`, 1.1);
    // le corps central et le grand fronton
    o += R(31, 34, 38, 52, 1.2, w, 2) + P('M28 35 Q50 12 72 35Z', w, 2) + L('M33 33.4 Q50 17 67 33.4', 1.2, d) + R(28, 33, 44, 4.4, 1.2, d, 1.6);
    o += ruin ? C(50, 27.4, 4.6, greyD, 1.4) : C(50, 27, 6, '#fff7e0', 1.6) + clover(50, 26.8, 0.5, '#3f9450', 1.8);
    o += rep(3, i => arch(35.4 + i * 10.6, 54, 8, 13.4, gl, 1.3) + L(`M${39.4 + i * 10.6} 41 L${39.4 + i * 10.6} 54`, 1));
    // la marquise de verre et de fer, les portes, le tapis
    o += R(38, 66, 24, 20, 1, v, 1.6) + L('M50 66 L50 86', 1.4) + (ruin ? L('M40 70 L60 80 M60 70 L40 80', 2.4, '#a89a84') : FC(47.6, 77, 1.1, g) + FC(52.4, 77, 1.1, g) + R(40.4, 69, 7, 6, 1, gl, 0.9) + R(52.6, 69, 7, 6, 1, gl, 0.9));
    o += P('M32 66 Q50 55 68 66 L66 69 Q50 60 34 69Z', ruin ? greyD : '#a9d6d2', 1.6) + (ruin ? '' : L('M39 63 L40.4 66 M50 60.4 L50 63.4 M61 63 L59.6 66', 1.1) + rep(5, i => FC(35.6 + i * 7.2, 68 - Math.sin((i / 4) * Math.PI) * 4, 1.1, '#fff2b0')));
    if (!ruin) o += P('M42 86 L58 86 L62 91 L38 91Z', '#b32c42', 1.5) + L('M44 86.6 L41 90.6 M56 86.6 L59 90.6', 1, GOLD);
    if (ruin) o += L('M12 58 L17 66 L14 72 M64 42 L68 50 M27 76 L30 84', 1.3, '#7a7062') + E(24, 86, 6, 3, '#8da06c', 0, 1.2) + E(76, 86, 7, 3, '#8da06c', 0, 1.2);
    if (s === 1) o += scaffold(10, 34, 90);
    return o;
};

BLD.casinoHall = { kind: 'cas_hall' };
KINDS.cas_hall = s => {
    const { ruin, w, d, r, v, g, gl } = pal(s);
    let o = SHADOW(50, 87, 40, 3.8) + R(16, 44, 68, 42, 1.4, w, 2);
    // le toit à la Mansart et son horloge
    o += P('M12 45 L20 27 Q50 23 80 27 L88 45Z', r, 2) + (ruin ? '' : L('M30 26 L26 44 M42 24.8 L40 44 M58 24.8 L60 44 M70 26 L74 44', 1, 'rgba(58,38,24,.35)')) + R(11, 43, 78, 4.4, 1.3, d, 1.6);
    o += P('M40 43 L40 28 Q50 16 60 28 L60 43Z', w, 1.8) + C(50, 32, 6.4, '#fffaf0', 1.7) + L('M50 32 L50 28 M50 32 L53 33.6', 1.4) + (ruin ? '' : C(50, 17.6, 1.9, g, 1));
    // la verrière du hall
    o += rep(2, i => arch(21 + i * 44, 72, 14, 21, gl, 1.6) + L(`M${28 + i * 44} 51.4 L${28 + i * 44} 72 M${21 + i * 44} 62 L${35 + i * 44} 62`, 1.1) + R(19.6 + i * 44, 72, 16.8, 3, 1, d, 1.2));
    o += arch(40, 86, 20, 32, v, 1.8) + arch(43, 86, 14, 26, gl, 1.4) + L('M50 61 L50 86 M43 72 L57 72', 1.2);
    if (!ruin) {
        // le lustre se voit par la porte ; deux orangers en caisse
        o += L('M50 60.6 L50 64', 1) + P('M45.6 64 L54.4 64 L52 68 L48 68Z', GOLD, 1) + FC(46, 63.4, 1, '#fff') + FC(50, 63, 1, '#fff') + FC(54, 63.4, 1, '#fff');
        for (const x of [13, 87]) o += R(x - 5, 77, 10, 9, 1.2, '#3f7a5a', 1.5) + C(x, 70, 7, '#5aa548', 1.6) + FC(x - 2.4, 69, 1.4, '#f28a2e') + FC(x + 2.6, 71.6, 1.4, '#f28a2e') + FC(x + 0.6, 66, 1.3, '#f28a2e');
    } else o += L('M42 64 L58 84 M58 64 L42 84', 2.6, '#a89a84') + L('M24 48 L28 52 M70 80 L76 84', 1.3, '#7a7062');
    if (s === 1) o += scaffold(18, 38, 82);
    return o;
};

BLD.casinoRoulette = { kind: 'cas_rotonde' };
KINDS.cas_rotonde = s => {
    const { ruin, w, d, v, g, gl } = pal(s);
    let o = SHADOW(50, 87, 40, 4);
    // la grande coupole de verre
    o += P('M17 47 C17 15 40 11 50 10 C60 11 83 15 83 47Z', ruin ? '#8e938c' : '#8fcdd0', 2) + L('M50 10 L50 47 M50 10 Q30 18 30 47 M50 10 Q70 18 70 47 M20 33 Q50 40 80 33 M29 20 Q50 25 71 20', 1.5, ruin ? greyD : GOLD_D) + (ruin ? P('M34 24 L42 22 L40 31 L35 32Z M60 34 L68 32 L67 41 L60 42Z', '#4c4a46', 1) : HL(29, 29, 3, 8, 22, 0.55)) + (ruin ? '' : L('M50 10 L50 5', 1.5) + clover(50, 3.4, 0.42, GOLD, 2));
    // le tambour à colonnes
    o += P('M13 47 Q50 55 87 47 L87 82 Q50 91 13 82Z', w, 2) + P('M11 44 Q50 52 89 44 L89 49 Q50 57 11 49Z', d, 1.7);
    [
        [18, 8, 78],
        [30, 9, 80.6],
        [61, 9, 80.6],
        [74, 8, 78],
    ].forEach(([x, wd, y]) => (o += arch(x, y, wd, 21, gl, 1.4) + L(`M${x + wd / 2} ${y - 20} L${x + wd / 2} ${y}`, 1)));
    for (const [x, y] of [[15, 49.4], [28, 51.6], [41.6, 53], [58.4, 53], [72, 51.6], [84.6, 49.4]]) o += R(x - 1.7, y, 3.4, 33.4, 1, ruin ? grey : '#fffaf0', 1.2);
    o += arch(44, 86.4, 12, 25, v, 1.6) + L('M50 62 L50 86', 1.2);
    if (!ruin) {
        o += FC(48.4, 75, 0.9, g) + FC(51.6, 75, 0.9, g);
        // l'enseigne : une petite roulette
        o += C(50, 56.4, 7, '#7a3a1c', 1.6) + rep(12, i => `<path d="M50 56.4 L${(50 + 5.6 * Math.cos((i * Math.PI) / 6)).toFixed(2)} ${(56.4 + 5.6 * Math.sin((i * Math.PI) / 6)).toFixed(2)} A5.6 5.6 0 0 1 ${(50 + 5.6 * Math.cos(((i + 1) * Math.PI) / 6)).toFixed(2)} ${(56.4 + 5.6 * Math.sin(((i + 1) * Math.PI) / 6)).toFixed(2)}Z" fill="${i === 0 ? '#2f8a4c' : i % 2 ? '#c02a30' : '#2c262c'}"/>`) + C(50, 56.4, 2.2, GOLD, 1);
    } else o += L('M45 66 L55 82 M55 66 L45 82', 2.2, '#a89a84') + E(20, 85, 6, 2.6, '#8da06c', 0, 1.2);
    if (s === 1) o += scaffold(16, 32, 84);
    return o;
};

// 1.281 : le salon des cartes, un pavillon de brique dont chaque fenêtre porte une enseigne
const vitrail = (x, y, w, h, s, ruin) => arch(x, y, w, h, ruin ? '#6e675c' : s % 3 ? '#ffd9c4' : '#d5e6ea', 1.5) + (ruin ? L(`M${x + w / 2} ${y - h + 1} L${x + w / 2} ${y}`, 1) : pip(s, x + w / 2, y - h * 0.46, w * 0.036));
BLD.casinoSalon = { kind: 'cas_salon' };
KINDS.cas_salon = s => {
    const { ruin, w, d, r, v, g, gl } = pal(s),
        brick = ruin ? grey : '#c4694a';
    let o = SHADOW(50, 87, 43, 4) + R(12, 46, 76, 40, 1.4, brick, 2);
    if (!ruin) o += L('M14 58 H86 M14 70 H86 M14 80 H86', 0.9, 'rgba(90,36,20,.35)');
    // les chaînes d'angle et le toit en pavillon
    o += [12, 82].map(x => rep(4, i => R(x - (i % 2 ? 0 : 1), 48 + i * 9.6, i % 2 ? 6 : 8, 7.6, 0.8, w, 1.1))).join('');
    o += P('M8 47 Q18 40 22 25 L78 25 Q82 40 92 47Z', r, 2) + (ruin ? '' : L('M34 26 Q32 38 26 45 M50 26 L50 45 M66 26 Q68 38 74 45', 1, 'rgba(58,38,24,.35)')) + R(20, 21.4, 60, 4.6, 1.2, d, 1.6) + R(8, 45, 84, 4.4, 1.3, d, 1.6);
    if (!ruin) o += rep(5, i => L(`M${26 + i * 12} 21 L${26 + i * 12} 17`, 1.2, GOLD_D) + FC(26 + i * 12, 16, 1.3, GOLD));
    // la lucarne à l'as
    o += P('M40 45 L40 31 Q50 20 60 31 L60 45Z', w, 1.8) + (ruin ? R(45, 32, 10, 11, 1, greyD, 1.2) : R(44.4, 28.6, 11.2, 14.6, 1.6, '#fffdf6', 1.5) + pip(0, 50, 36, 0.5));
    o += vitrail(20, 74, 11, 20, 1, ruin) + vitrail(33, 74, 8, 18, 3, ruin) + vitrail(59, 74, 8, 18, 0, ruin) + vitrail(69, 74, 11, 20, 2, ruin);
    o += R(19, 74, 23, 3, 1, d, 1.2) + R(58, 74, 23, 3, 1, d, 1.2);
    o += arch(43, 86, 14, 27, v, 1.8) + L('M50 60 L50 86', 1.2);
    if (!ruin) o += R(45, 66, 4, 7, 0.8, gl, 0.9) + R(51, 66, 4, 7, 0.8, gl, 0.9) + FC(48.4, 77, 0.9, g) + FC(51.6, 77, 0.9, g) + P('M41 86 L59 86 L61 89.6 L39 89.6Z', w, 1.4);
    else o += L('M43 64 L57 84 M57 64 L43 84', 2.4, '#a89a84') + L('M16 52 L21 60 L18 66 M78 50 L74 56', 1.3, '#7a7062') + E(16, 86, 6, 3, '#8da06c', 0, 1.2) + E(83, 86, 6, 3, '#8da06c', 0, 1.2);
    if (s === 1) o += scaffold(14, 32, 86);
    return o;
};
// le cercle : une petite maison de bois sombre, sa lanterne et sa porte verte, où l'on joue au poker
BLD.casinoCercle = { kind: 'cas_cercle' };
KINDS.cas_cercle = s => {
    const { ruin, w, d, g, gl } = pal(s),
        wood = ruin ? grey : '#7a4a2c',
        green = ruin ? greyD : '#2f7d4a',
        r = ruin ? greyD : '#4a3a4c';
    let o = SHADOW(50, 87, 41, 4) + R(15, 48, 70, 38, 1.4, wood, 2);
    if (!ruin) o += L('M24 50 V85 M33 50 V85 M67 50 V85 M76 50 V85', 1, 'rgba(40,18,8,.4)');
    o += R(70, 20, 9, 18, 1, ruin ? greyD : '#a8553c', 1.7) + R(68.4, 17.6, 12.2, 4, 1, d, 1.5);
    o += P('M9 50 L30 24 L70 24 L91 50Z', r, 2) + (ruin ? L('M34 30 L44 44 M60 28 L66 40', 1.2, '#7a7062') : L('M22 41 H78 M27.4 34 H72.6', 1, 'rgba(255,255,255,.2)')) + R(8, 47.4, 84, 4.6, 1.4, d, 1.6);
    // le pignon et ses quatre enseignes
    o += P('M33 50 L50 27 L67 50Z', w, 1.9) + (ruin ? C(50, 41, 4, greyD, 1.3) : C(50, 41.4, 6.2, '#fffdf6', 1.5) + pip(1, 50, 41.6, 0.42));
    for (const x of [20, 67]) o += R(x, 58, 13, 15, 1.2, gl, 1.6) + L(`M${x + 6.5} 58 V73 M${x} 65.5 H${x + 13}`, 1.1) + R(x - 1.4, 73, 15.8, 3, 1, d, 1.2) + (ruin ? '' : R(x, 76, 13, 4, 1, '#5b371f', 1.2) + rep(3, i => FC(x + 2.6 + i * 4, 75.6, 1.7, i % 2 ? '#fff3a3' : '#d8455c')));
    o += R(41, 57, 18, 29, 1.4, green, 1.9);
    if (!ruin) {
        o += R(43.6, 60, 5.4, 10, 0.8, '#3f9a5c', 1) + R(51, 60, 5.4, 10, 0.8, '#3f9a5c', 1) + R(43.6, 73, 5.4, 10, 0.8, '#3f9a5c', 1) + R(51, 73, 5.4, 10, 0.8, '#3f9a5c', 1) + FC(57, 72, 1.1, g);
        o += L('M37 60 L37 55 L39.6 55 M63 60 L63 55 L60.4 55', 1.3) + FC(37, 62, 4.4, '#fff2b0', 0.4) + FC(63, 62, 4.4, '#fff2b0', 0.4) + R(35, 59.4, 4, 5.4, 1, '#ffe08a', 1.2) + R(61, 59.4, 4, 5.4, 1, '#ffe08a', 1.2);
    } else o += L('M42 62 L58 82 M58 62 L42 82', 2.4, '#a89a84') + E(18, 86, 6, 3, '#8da06c', 0, 1.2) + L('M22 80 L27 84', 1.3, '#7a7062');
    if (s === 1) o += scaffold(16, 32, 84);
    return o;
};

// ======================= la carte : l'allée des tilleuls, le parterre, le bassin =======================
MAP_BG.casino = `<svg class="vmap-bg" viewBox="0 0 160 160" preserveAspectRatio="none" aria-hidden="true">
    <rect width="160" height="160" fill="#cfeaf8"/>
    <path d="M0 26 Q34 12 74 22 Q118 32 160 14 L160 46 L0 46Z" fill="#a9cf8a"/>
    <path d="M0 36 Q50 26 100 34 Q136 40 160 30 L160 160 L0 160Z" fill="#a4d870"/>
    <path d="M0 88 Q50 80 100 90 Q136 96 160 86 L160 160 L0 160Z" fill="#94cf63"/>
    <path d="M64 124 Q70 98 72 74 L70 44 L90 44 L88 74 Q90 98 96 124Z" fill="#f0dcae"/>
    <path d="M80 122 L80 50" stroke="#fff3d0" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round" opacity=".8" fill="none"/>
    <path d="M74 48 Q50 48 30 41 M86 48 Q110 48 130 41" stroke="#f0dcae" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M72 80 Q46 80 30 84 M88 80 Q114 80 130 84" stroke="#f0dcae" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M76 120 Q54 126 34 123 M84 120 Q106 126 128 123" stroke="#f0dcae" stroke-width="6.4" fill="none" stroke-linecap="round"/>
    <path d="M60 143 a20 14 0 0 1 20 -14 a20 14 0 0 1 0 28 a20 14 0 0 1 -20 -14Z" fill="none" stroke="#fff" stroke-width="9.6"/><path d="M60 143 a20 14 0 0 1 20 -14 a20 14 0 0 1 0 28 a20 14 0 0 1 -20 -14Z" fill="#a9dc7e" stroke="#dcb77a" stroke-width="7.4"/><path d="M80 125.4 V132.6" stroke="#c8303a" stroke-width="1.2" stroke-dasharray="1.4 1.4"/><g fill="#5aa548"><circle cx="74" cy="143" r="2.6"/><circle cx="86" cy="145" r="2.2"/></g>
    <ellipse cx="80" cy="86" rx="15" ry="6.4" fill="#e8dcc0"/><ellipse cx="80" cy="85.4" rx="12" ry="4.6" fill="#7ab8e8"/><ellipse cx="78" cy="84.6" rx="7" ry="2" fill="#a8d6f4"/><path d="M80 85 Q77 77 74 81 M80 85 Q83 77 86 81 M80 85 L80 76" stroke="#e4f5fd" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <g fill="#4f9a3c"><ellipse cx="58" cy="106" rx="8" ry="3.4"/><ellipse cx="102" cy="106" rx="8" ry="3.4"/></g>
    <g fill="#e8364b">${[53, 58, 63, 97, 102, 107].map((x, i) => `<circle cx="${x}" cy="${i % 3 === 1 ? 107.2 : 105.6}" r="1.3"/>`).join('')}</g>
    <g fill="#fff3a3">${[55.6, 60.6, 99.6, 104.6].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 105 : 107.2}" r="1"/>`).join('')}</g>${[
        [8, 54, 1],
        [152, 56, 1],
        [6, 92, 1],
        [155, 96, 1],
        [5, 124, 0.9],
        [156, 125, 0.9],
        [4, 154, 0.9],
        [157, 155, 0.9],
    ]
        .map(([x, y, s]) => bosquet(x, y, s))
        .join('')}
</svg>`;

// ======================= pictogrammes et lots =======================
const lampe = (x, y, r = 5) => FC(x, y, r + 3, '#fff2b0', 0.4) + C(x, y, r, '#fffbe6', 1.7) + HL(x - r * 0.35, y - r * 0.4, r * 0.3, r * 0.2, -30, 0.9);
const petiteRoue = (x, y, r) =>
    C(x, y, r, '#7a3a1c', 2) +
    rep(16, i => {
        const a = (i * Math.PI) / 8,
            b = ((i + 1) * Math.PI) / 8,
            q = r * 0.82;
        return `<path d="M${x} ${y} L${(x + q * Math.cos(a)).toFixed(2)} ${(y + q * Math.sin(a)).toFixed(2)} A${q} ${q} 0 0 1 ${(x + q * Math.cos(b)).toFixed(2)} ${(y + q * Math.sin(b)).toFixed(2)}Z" fill="${i === 12 ? '#2f8a4c' : i % 2 ? '#c02a30' : '#2c262c'}" stroke="#e9bd55" stroke-width=".7"/>`;
    }) +
    C(x, y, r * 0.5, '#a3562a', 1.4) +
    L(`M${x - r * 0.36} ${y} L${x + r * 0.36} ${y} M${x} ${y - r * 0.36} L${x} ${y + r * 0.36}`, 2.6, '#f0c455') +
    C(x, y, r * 0.17, '#f0c455', 1.2);
Object.assign(ui, {
    casino: () => {
        const g = KINDS.cas_facade(2);
        return `<g transform="translate(-1.5 .5) scale(.67)">${g}</g>`;
    },
    casRoulette: () => SHADOW(32, 59, 24, 3) + petiteRoue(32, 32, 27) + C(47, 17, 3.4, '#fffdf6', 1.4) + HL(20, 16, 6, 2.4, -40, 0.4),
    casCartes: () =>
        SHADOW(32, 58, 22, 3) +
        `<g transform="rotate(-14 26 34)">${R(12, 12, 28, 40, 4, '#fffdf6', 2.2)}${clover(26, 31, 1.35, '#2c262c', 1)}${L('M17 18 L21 18', 2.4)}</g><g transform="rotate(12 40 36)">${R(27, 14, 28, 40, 4, '#fffdf6', 2.2)}${P('M41 44 C30 36 31 26 36.4 26 C39 26 40.4 28 41 30 C41.6 28 43 26 45.6 26 C51 26 52 36 41 44Z', '#c02a30', 1.6)}${L('M32 20 L36 20', 2.4, '#c02a30')}</g>`,
    casMachine: () =>
        SHADOW(31, 59, 22, 3) +
        L('M50 34 L56 34 L56 20', 3) +
        C(56, 17, 4, '#c8453a', 1.8) +
        P('M12 57 L12 20 Q12 6 31 6 Q50 6 50 20 L50 57Z', WINE, 2.2) +
        P('M17 19 Q18 11 31 11 Q44 11 45 19Z', GOLD, 1.6) +
        R(15, 23, 32, 17, 2.4, '#fffaf0', 2) +
        L('M25.6 23 L25.6 40 M36.4 23 L36.4 40', 1.6) +
        rep(3, i => FC(20.4 + i * 10.7, 32, 3.4, '#c02a30') + L(`M${20.4 + i * 10.7} 29 Q${21.4 + i * 10.7} 26 ${23 + i * 10.7} 26`, 1.3, '#3f8f2e')) +
        R(17, 45, 28, 7, 2, GOLD, 1.7) +
        HL(18, 15, 3, 1.2, -30, 0.4),
    // les lots de la vitrine
    casCordon: () =>
        SHADOW(32, 58, 27, 3) +
        P('M18 58 L46 58 L50 62 L14 62Z', '#b32c42', 1.6) +
        L('M14 24 Q32 46 50 24', 6.4) +
        L('M14 24 Q32 46 50 24', 3.8, '#c02a40') +
        [13, 51].map(x => E(x, 56, 8, 3, GOLD_D, 0, 1.8) + R(x - 2, 20, 4, 35, 1.6, GOLD, 1.8) + C(x, 17, 4.6, GOLD, 1.8) + HL(x - 1.6, 15.6, 1.4, 1, -30, 0.8)).join(''),
    casGlobes: () =>
        SHADOW(32, 59, 14, 3) +
        P('M23 59 L26 53 L38 53 L41 59Z', '#3f6a58', 1.9) +
        R(29.6, 22, 4.8, 32, 1.6, '#4c7d68', 1.9) +
        L('M32 27 Q17 29 17 21 M32 27 Q47 29 47 21', 4.6) +
        L('M32 27 Q17 29 17 21 M32 27 Q47 29 47 21', 2, '#e9bd55') +
        lampe(17, 16.4) +
        lampe(47, 16.4) +
        lampe(32, 11.4, 6) +
        C(32, 41, 3, GOLD, 1.3),
    casEnseigne: () =>
        SHADOW(32, 59, 20, 3) +
        R(20, 40, 4, 18, 1, '#6e4522', 1.8) +
        R(40, 40, 4, 18, 1, '#6e4522', 1.8) +
        C(32, 25, 21, WINE, 2.3) +
        `<circle cx="32" cy="25" r="17.6" fill="none" stroke="${GOLD}" stroke-width="1.4"/>` +
        rep(12, i => C(32 + 19.4 * Math.cos((i * Math.PI) / 6), 25 + 19.4 * Math.sin((i * Math.PI) / 6), 1.5, i % 2 ? '#fff6c8' : '#ffd95e', 0.8)) +
        clover(32, 25, 1.3, GOLD, 1.5),
    casVache: () =>
        SHADOW(32, 60, 20, 2.6) +
        R(13, 48, 38, 11, 2, '#efe6d4', 2) +
        R(10, 45, 44, 5, 1.6, '#dcccae', 1.8) +
        // Dame Chance : une vache dorée, les yeux fermés, un trèfle à la bouche
        P('M19 45 C17 34 21 28 32 28 C43 28 47 34 45 45Z', GOLD, 2.1) +
        E(16.4, 18.6, 6, 3.2, GOLD, 24, 1.8) +
        E(47.6, 18.6, 6, 3.2, GOLD, -24, 1.8) +
        P('M22 11 Q17.6 8 19.6 3.4 Q22.4 7.4 27 8.8Z', '#fff3c4', 1.6) +
        P('M42 11 Q46.4 8 44.4 3.4 Q41.6 7.4 37 8.8Z', '#fff3c4', 1.6) +
        P('M21 17 C21 9 43 9 43 17 L41.4 29 Q32 35 22.6 29Z', GOLD, 2.1) +
        E(32, 28, 10.6, 6.6, '#ffe39a', 0, 1.8) +
        FC(28.4, 27, 1.2, GOLD_D) +
        FC(35.6, 27, 1.2, GOLD_D) +
        L('M24.6 19.4 Q26.8 21.4 29 19.4 M35 19.4 Q37.2 21.4 39.4 19.4', 1.7) +
        L('M36 31 L43 35', 1.4, '#3f8f2e') +
        clover(45.6, 34.4, 0.46, '#4fa35c', 2) +
        HL(27, 13.4, 3.6, 1.3, -14, 0.7) +
        C(32, 53.6, 2.4, GOLD, 1.1),
    // 1.281 : deux lots du salon des cartes
    casBuis: () =>
        SHADOW(32, 59, 17, 3) +
        P('M21 46 L43 46 L40.6 59 L23.4 59Z', '#f2ead6', 2) +
        L('M22 50 L42 50', 1.6, WINE) +
        R(29.8, 36, 4.4, 11, 1, '#7a4f2c', 1.7) +
        P('M32 41 C24 32 9 27 9 15.6 C9 4 25 1.6 32 12 C39 1.6 55 4 55 15.6 C55 27 40 32 32 41Z', '#5aa548', 2.2) +
        F('M32 41 C40 32 55 27 55 15.6 C55 12 53.6 9.4 51.4 7.6 C52 20 42 28 28 36.4Z', '#3f8f2e', 0.55) +
        rep(9, i => FC([16, 22, 28, 20, 36, 42, 47, 32, 38][i], [14, 9.6, 17, 22, 13, 9, 17, 27, 23][i], 1.7, i % 2 ? '#7cc05e' : '#e8455c')) +
        HL(17, 10.6, 3.6, 1.6, -34, 0.5),
    casAs: () =>
        SHADOW(32, 60, 24, 2.8) +
        R(9, 51, 46, 8.6, 2, '#efe6d4', 2) +
        R(6.6, 48, 50.8, 4.6, 1.6, GOLD, 1.8) +
        rep(4, i => `<g transform="rotate(${-27 + i * 18} 32 62)">${R(22, 9, 20, 31, 3, '#fffdf6', 2)}${pip([0, 1, 3, 2][i], i < 2 ? 27.6 : 32, 18 + (i === 3 ? 0 : 0), 0.46)}</g>`) +
        C(32, 55.4, 2, WINE, 1),
    casRoue: () =>
        SHADOW(32, 60, 22, 2.6) +
        P('M20 59 L29 38 L35 38 L44 59 L38 59 L32 46 L26 59Z', '#8e5a2e', 2) +
        R(16, 56, 32, 4.4, 1.6, GOLD, 1.7) +
        petiteRoue(32, 25, 22) +
        P('M28.6 1.4 L35.4 1.4 L32 8Z', '#fff3c4', 1.6) +
        HL(22, 12, 5, 2, -40, 0.4),
});

// ======================= le hall =======================
const lustre = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="22" r="42" fill="#fff0b0" opacity=".2"/><circle cx="0" cy="22" r="26" fill="#fff0b0" opacity=".25"/>${L('M0 -40 L0 0', 2, GOLD_D)}${L('M0 4 Q-30 10 -30 24 M0 4 Q30 10 30 24 M0 6 Q-15 14 -15 28 M0 6 Q15 14 15 28', 3.6)}${L('M0 4 Q-30 10 -30 24 M0 4 Q30 10 30 24 M0 6 Q-15 14 -15 28 M0 6 Q15 14 15 28', 1.6, GOLD)}${C(0, 4, 5, GOLD, 1.6)}${P('M-5 30 Q0 46 5 30Z', '#e6f6fb', 1.3)}${[
        [-30, 22],
        [30, 22],
        [-15, 26],
        [15, 26],
        [0, 28],
    ]
        .map(([a, b]) => R(a - 2, b - 5, 4, 6, 0.8, '#fffaf0', 1) + P(`M${a} ${b - 14} Q${a + 3} ${b - 8} ${a} ${b - 5} Q${a - 3} ${b - 8} ${a} ${b - 14}Z`, '#ffd23f', 0.9) + L(`M${a} ${b + 3} L${a} ${b + 8}`, 1.4, '#cfeaf4'))
        .join('')}</g>`;
const rideau = (x, y, w, h) =>
    P(`M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h}Z`, WINE, 1.8) +
    rep(6, i => F(`M${x + (i * w) / 6 + 2} ${y} L${x + (i * w) / 6 + w / 12 + 1} ${y} L${x + (i * w) / 6 + w / 12} ${y + h} L${x + (i * w) / 6 + 1} ${y + h}Z`, '#5b1224', 0.55)) +
    P(`M${x} ${y} L${x + w} ${y} L${x + w} ${y + 7} ${rep(5, i => `Q${x + w - (i + 0.5) * (w / 5)} ${y + 17} ${x + w - (i + 1) * (w / 5)} ${y + 7} `)}Z`, '#a63048', 1.4) +
    L(`M${x + 2} ${y + h - 5} L${x + w - 2} ${y + h - 5}`, 1.6, GOLD);
const porte = (x, w, h, y, inner) => {
    const r = w / 2,
        d = `M${x} ${y} L${x} ${y - h + r} A${r} ${r} 0 0 1 ${x + w} ${y - h + r} L${x + w} ${y}Z`,
        id = 'cp' + x;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#3b1a1c"/><g clip-path="url(#${id})">${inner}</g><path d="${d}" fill="none" stroke="${O}" stroke-width="7.4"/><path d="${d}" fill="none" stroke="${GOLD}" stroke-width="4"/>${C(x + r, y - h - 1, 5, GOLD, 1.6)}${clover(x + r, y - h - 1.4, 0.4, '#3f9450', 1.6)}`;
};
const colonne = (x, y0, y1) => R(x - 6, y0, 12, y1 - y0, 1.5, '#fff6e0', 2) + L(`M${x - 2} ${y0 + 6} L${x - 2} ${y1 - 6} M${x + 2.6} ${y0 + 6} L${x + 2.6} ${y1 - 6}`, 1, '#d6bf92') + R(x - 9, y0 - 5, 18, 7, 2, GOLD, 1.8) + R(x - 9, y1 - 4, 18, 7, 2, GOLD, 1.8);
const palmier = (x, y) => P(`M${x - 8} ${y - 12} L${x + 8} ${y - 12} L${x + 6} ${y} L${x - 6} ${y}Z`, '#b0693c', 1.8) + [-70, -42, -14, 14, 42, 70].map(a => `<path d="M0 0 Q5 -16 0 -30 Q-6 -16 0 0Z" fill="${a % 28 ? '#4f9a44' : '#66b453'}" stroke="${O}" stroke-width="1.4" transform="translate(${x} ${y - 12}) rotate(${a})"/>`).join('');
// 360 × 214 : le fond du hall ; ouvert : les salles rénovées (machines : leur dessin, qui vient de machines.js)
export const casinoHallScene = ({ roulette = false, cartes = false, machines = '', gala = '' } = {}) =>
    `<svg class="cas-hall-bg" viewBox="0 0 360 214" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="360" height="214" fill="#7d2136"/>
    <g fill="#8e2c42">${rep(9, i => rep(5, j => `<path d="M${i * 44 + (j % 2) * 22} ${j * 30 + 8} q7 8 0 16 q-7 -8 0 -16Z"/>`))}</g>
    <rect y="0" width="360" height="13" fill="${CREAM}"/><path d="M0 13 H360" stroke="${O}" stroke-width="2"/><g fill="${GOLD}">${rep(24, i => `<circle cx="${i * 15 + 8}" cy="6.6" r="2.2"/>`)}</g>
    <rect y="146" width="360" height="22" fill="#5b2a1c"/><path d="M0 146 H360 M0 168 H360" stroke="${O}" stroke-width="2"/><g fill="none" stroke="#a3633a" stroke-width="1.6">${rep(9, i => `<rect x="${i * 42 + 4}" y="150" width="34" height="14" rx="1.5"/>`)}</g>
    <path d="M0 168 H360 V214 H0Z" fill="#efe0bd"/><g fill="#3d2a2e" opacity=".82">${rep(3, j => {
        const y0 = 168 + [0, 12, 27][j],
            y1 = 168 + [12, 27, 46][j],
            k0 = 1 + (y0 - 168) / 60,
            k1 = 1 + (y1 - 168) / 60;
        return rep(16, i => {
            if ((i + j) % 2) return '';
            const q = (n, k) => (180 + (n - 8) * 30 * k).toFixed(1);
            return `<path d="M${q(i, k0)} ${y0} L${q(i + 1, k0)} ${y0} L${q(i + 1, k1)} ${y1} L${q(i, k1)} ${y1}Z"/>`;
        });
    })}</g>
    <path d="M146 168 L214 168 L236 214 L124 214Z" fill="#b32c42" stroke="${O}" stroke-width="2"/><path d="M151 168 L133 214 M209 168 L227 214" stroke="${GOLD}" stroke-width="2.4"/>
    ${porte(
        22,
        78,
        104,
        166,
        cartes
            ? `<rect x="20" y="58" width="84" height="112" fill="#24543c"/><path d="M20 118 H104 V170 H20Z" fill="#5b2a1c"/>${rep(3, i => R(26 + i * 25, 82, 19, 25, 1.5, '#f6e6c2', 1.6) + pip([0, 1, 3][i], 35.5 + i * 25, 94.5, 0.62))}
               <ellipse cx="61" cy="156" rx="38" ry="9" fill="#2a120c" opacity=".5"/><path d="M26 140 Q61 162 96 140 L93 150 Q61 171 29 150Z" fill="#6e3318" stroke="${O}" stroke-width="1.8"/><ellipse cx="61" cy="139" rx="36" ry="12.5" fill="#2f8a50" stroke="${O}" stroke-width="2"/>${[[40, 136, -14], [50, 141, 4], [70, 135, 12]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(1 .62)">${R(-5, -7, 10, 14, 1.4, '#fffdf6', 1.4)}</g>`).join('')}${C(81, 139, 3.2, '#c8453a', 1.2)}${C(81, 136.6, 3.2, '#c8453a', 1.2)}`
            : rideau(20, 58, 82, 112),
    )}
    ${porte(260, 78, 104, 166, machines || rideau(258, 58, 82, 112))}
    ${porte(
        131,
        98,
        130,
        166,
        roulette
            ? `<rect x="131" y="30" width="98" height="140" fill="#f3c98a"/><rect x="131" y="30" width="98" height="60" fill="#ffe3ab"/><path d="M131 92 H229 V170 H131Z" fill="#7d3a2a"/>${rep(3, i => arch(138 + i * 29, 90, 24, 36, '#5a7fa8', 1.6) + L(`M${150 + i * 29} 55 L${150 + i * 29} 90`, 1.2))}
               <ellipse cx="180" cy="150" rx="46" ry="12" fill="#3a1a14" opacity=".45"/><path d="M138 134 Q180 156 222 134 L218 146 Q180 166 142 146Z" fill="#6e3318" stroke="${O}" stroke-width="2"/><ellipse cx="180" cy="133" rx="43" ry="15" fill="#2f7d4a" stroke="${O}" stroke-width="2"/><g transform="translate(180 128) scale(1 .42)">${petiteRoue(0, 0, 26)}</g>`
            : rideau(129, 32, 102, 138),
    )}
    ${colonne(114, 26, 166)}${colonne(246, 26, 166)}
    ${palmier(10, 178)}${palmier(350, 178)}
    ${lustre(180, 12, 0.8)}${lustre(61, 8, 0.52)}${lustre(299, 8, 0.52)}${gala}
    </svg>`;
export { CREAM, GOLD, WINE, FE };
