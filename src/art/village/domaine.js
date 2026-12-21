// 1.200 : le Grand Domaine et ses dépendances.
// 1.205 : bâtiments redessinés. Douze branches (terrain à bâtir, chantier, puis deux tailles, avec un détail de plus à chaque palier)
// et dix dépendances (trois niveaux). Aucun identifiant SVG : le même domaine donne toujours le même dessin.
// Arbres style Verger & Forêt Meuh (contours francs #3a2618, houppiers pommelés à reflets HL, pins étagés, bouleaux),
// prairies vallonnées, chemins sablés bordés, placettes pavées et fontaine centrale façon Village.
import { C, E, F, FC, FE, HL, L, O, P, R, SHADOW } from '../kit.js';

const WOOD = '#b57a45',
    WOODD = '#8b5a2b',
    HAY = '#f2c14e',
    CREAM = '#f7e3c0',
    STONE = '#c9bfae',
    STONED = '#9a8f7e',
    RED = '#c8453a',
    BLUE = '#3f6fb5',
    GREEN = '#5ea43b',
    BURGUNDY = '#7a1f34';
const INK = o => `rgba(58,38,24,${o})`;

// 1.205 : les fenêtres et les lanternes d'un bâtiment, relevées pendant qu'on le dessine : la nuit, le plan les rallume par-dessus le voile
let lights = null;
const lit = svg => {
    if (lights) lights.push(svg);
    return '';
};
const withLights = draw => {
    lights = [];
    const svg = draw();
    const glow = lights.join('');
    lights = null;
    return { svg, glow };
};

// un mur : l'ombre du toit en haut, le côté droit plus sombre, un pied de pierre
const wall = (x, y, w, h, c, foot = true) =>
    R(x, y, w, h, 1.5, c, 2.2) +
    F(`M${x + w * 0.8} ${y + 1} H${x + w - 1} V${y + h - 1} H${x + w * 0.8}Z`, O, 0.09) +
    F(`M${x + 1} ${y + 1} H${x + w - 1} V${y + 5} H${x + 1}Z`, O, 0.16) +
    (foot
        ? R(x, y + h - 6, w, 6, 1, STONE, 1.4) +
          L([...Array(Math.max(1, Math.floor(w / 9) - 1))].map((_, k) => `M${x + 9 * (k + 1)} ${y + h - 5} v4`).join(' '), 0.9, INK(0.4))
        : '') +
    R(x, y, w, h, 1.5, 'none', 2.2);
// un toit à deux pans, avec ses rangs de tuiles
const roof = (x0, x1, top, eave, c, over = 4) => {
    const mid = (x0 + x1) / 2,
        half = (x1 - x0) / 2 + over,
        h = eave - top,
        n = Math.max(2, Math.round(h / 5.5));
    let rows = '',
        ticks = '';
    for (let k = 1; k < n; k++) {
        const y = top + (h * k) / n,
            hw = (half * k) / n - 1.5;
        rows += `M${(mid - hw).toFixed(1)} ${y.toFixed(1)} H${(mid + hw).toFixed(1)} `;
        for (let x = mid - Math.floor(hw / 7) * 7 + (k % 2 ? 3.5 : 0); x < mid + hw - 1; x += 7) ticks += `M${x.toFixed(1)} ${y.toFixed(1)} v${(h / n).toFixed(1)} `;
    }
    return (
        P(`M${mid - half} ${eave} L${mid} ${top} L${mid + half} ${eave}Z`, c, 2.2) +
        F(`M${mid} ${top + 1.5} L${mid + half - 3} ${eave - 1} H${mid + half * 0.25}Z`, O, 0.14) +
        L(rows, 1, INK(0.34)) +
        L(ticks, 0.8, INK(0.24)) +
        HL(mid - half * 0.36, top + h * 0.52, half * 0.2, 1.9, (-Math.atan2(h, half) * 180) / Math.PI, 0.5) +
        L(`M${mid - half} ${eave} L${mid} ${top} L${mid + half} ${eave}Z`, 2.2)
    );
};
const pane = (x, y, w, h, r, f = '#ffd97a') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" opacity=".92"/>`;
const win = (x, y, s = 7) =>
    R(x, y, s, s, 1.2, '#cfeaf7', 1.6) +
    F(`M${x + 1} ${y + 1} L${x + s - 1} ${y + 1} L${x + 1} ${y + s - 1}Z`, '#ffffff', 0.5) +
    L(`M${x + s / 2} ${y} V${y + s} M${x} ${y + s / 2} H${x + s}`, 1.1) +
    R(x - 1.2, y + s, s + 2.4, 1.9, 0.6, '#fff6e2', 1.1) +
    lit(pane(x + 0.8, y + 0.8, s - 1.6, s - 1.6, 0.8) + L(`M${x + s / 2} ${y} V${y + s} M${x} ${y + s / 2} H${x + s}`, 1.1));
const shutters = (x, y, s, c) => R(x - 3.6, y - 0.4, 3.2, s + 0.8, 0.6, c, 1.2) + R(x + s + 0.4, y - 0.4, 3.2, s + 0.8, 0.6, c, 1.2);
const bay = (x, y, w, h, f = '#d4eefc') => R(x, y, w, h, 1.6, f, 1.8) + F(`M${x + 1.2} ${y + 1.2} h${w * 0.42} L${x + 1.2} ${y + h - 2}Z`, '#fff', 0.5) + lit(pane(x + 1, y + 1, w - 2, h - 2, 1));
const door = (x, y, w, h, c = WOODD) =>
    R(x, y, w, h, 1.6, c, 1.9) +
    L(`M${x + w / 2} ${y + 1.5} V${y + h - 1}`, 0.9, INK(0.38)) +
    F(`M${x + 1.4} ${y + 1.4} h${w - 2.8} v2.4 h-${w - 2.8}Z`, O, 0.2) +
    C(x + w - 3, y + h / 2, 1, '#f2c14e', 0.9);
const arch = (x, y, w, h, c = WOODD) =>
    P(`M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h}Z`, c, 2) +
    L(`M${x + w / 2} ${y + 1} V${y + h}`, 1, INK(0.45)) +
    C(x + w / 2 - 2.6, y + h * 0.62, 0.9, '#f2c14e', 0.8) +
    C(x + w / 2 + 2.6, y + h * 0.62, 0.9, '#f2c14e', 0.8);
const planks = (x0, y0, x1, y1) =>
    [...Array(Math.max(0, Math.floor((x1 - x0) / 6) - 1))].map((_, k) => L(`M${x0 + 6 * (k + 1)} ${y0 + 2} V${y1 - 1}`, 0.85, INK(0.42))).join('');
const chimney = (x, y, h, c = STONE) => R(x, y, 7, h, 1, c, 1.9) + L(`M${x + 1} ${y + 7} h5 M${x + 1} ${y + 12} h5`, 0.8, INK(0.4)) + R(x - 1.4, y - 2, 9.8, 3.4, 0.8, STONED, 1.6);
const bale = (x, y) => R(x, y, 11, 8, 2, HAY, 1.6) + L(`M${x + 3} ${y} v8 M${x + 8} ${y} v8`, 0.95);
const crate = (x, y, s = 9) => R(x, y, s, s, 1.3, '#c99a5b', 1.6) + L(`M${x} ${y} L${x + s} ${y + s} M${x + s} ${y} L${x} ${y + s}`, 0.95, INK(0.58));
const barrel = (x, y) =>
    P(`M${x + 1.5} ${y} H${x + 8.5} Q${x + 11} ${y + 6} ${x + 8.5} ${y + 12} H${x + 1.5} Q${x - 1} ${y + 6} ${x + 1.5} ${y}Z`, '#a8693a', 1.7) +
    L(`M${x + 0.6} ${y + 3.6} h8.8 M${x + 0.6} ${y + 8.4} h8.8`, 1.2, '#4a5568') +
    HL(x + 3.2, y + 6, 0.9, 2.6, 0, 0.35);
const flag = (x, y, c) => L(`M${x} ${y} V${y - 14}`, 1.9) + P(`M${x} ${y - 14} l10 3 l-10 4Z`, c, 1.5);
const smoke = (x, y) => FC(x, y, 3, '#fff', 0.82) + FC(x + 3, y - 5, 3.6, '#fff', 0.72) + FC(x + 7, y - 11, 4.2, '#fff', 0.56);
const lantern = (x, y) =>
    L(`M${x} ${y} V${y - 17}`, 2) +
    R(x - 2.6, y - 23, 5.2, 6.4, 1, '#ffe9a8', 1.5) +
    P(`M${x - 3.6} ${y - 23} L${x} ${y - 26.4} L${x + 3.6} ${y - 23}Z`, '#4a5568', 1.3) +
    lit(`<circle cx="${x}" cy="${y - 20}" r="8" fill="#ffd97a" opacity=".32"/>` + pane(x - 2, y - 22.4, 4, 5.2, 0.8, '#fff0b0'));
const tub = (x, y, c) => C(x - 2.6, y - 7.4, 2.9, '#5bae3f', 1.4) + C(x + 2.6, y - 7.4, 2.9, '#5bae3f', 1.4) + C(x, y - 9.6, 3.2, '#7bc957', 1.4) + FC(x - 2, y - 8, 1.2, c) + FC(x + 2.4, y - 8.6, 1.2, c) + FC(x + 0.2, y - 11, 1.2, c) + R(x - 4, y - 5.4, 8, 5.4, 1, '#c8693a', 1.5);
const cap = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + C(-4, -4, 3.6, '#fff', 1.5) + C(4, -4, 3.6, '#fff', 1.5) + C(0, -6, 4.2, '#fff', 1.5) + R(-5, -3, 10, 6, 1, '#fff', 1.5) + F('M-4 -4 H4 V-1 H-4Z', '#fff') + `</g>`;
const wheelArt = (x, y, r, w = 2.2) => C(x, y, r, '#c99a5b', w) + C(x, y, r * 0.68, '#f1dfb8', 1.1) + L(`M${x} ${y - r * 0.8} V${y + r * 0.8} M${x - r * 0.8} ${y} H${x + r * 0.8} M${x - r * 0.55} ${y - r * 0.55} L${x + r * 0.55} ${y + r * 0.55} M${x + r * 0.55} ${y - r * 0.55} L${x - r * 0.55} ${y + r * 0.55}`, 1.3, WOODD) + C(x, y, r * 0.22, '#f2c14e', 1.1);
const dial = (x, y, r) => C(x, y, r, '#fff7e0', 2) + L(`M${x} ${y - r + 2} v1.4 M${x} ${y + r - 2} v-1.4 M${x - r + 2} ${y} h1.4 M${x + r - 2} ${y} h-1.4`, 1) + L(`M${x} ${y} V${y - r * 0.58} M${x} ${y} l${r * 0.42} ${r * 0.28}`, 1.5) + lit(FC(x, y, r - 1, '#ffd97a', 0.85) + L(`M${x} ${y} V${y - r * 0.58} M${x} ${y} l${r * 0.42} ${r * 0.28}`, 1.5));
const awning = (x, y, w, c, n = 5) => {
    const k = w / n;
    return (
        [...Array(n)].map((_, i) => P(`M${(x + 2 + (i * (w - 4)) / n).toFixed(1)} ${y} L${(x + 2 + ((i + 1) * (w - 4)) / n).toFixed(1)} ${y} L${(x + (i + 1) * k).toFixed(1)} ${y + 7} a${(k / 2).toFixed(2)} 2.6 0 0 1 -${k.toFixed(1)} 0Z`, i % 2 ? '#fff' : c, 1.1)).join('') + L(`M${x + 2} ${y} H${x + w - 2}`, 1.9)
    );
};
const grapeBunch = (x, y, col = '#7b2d8e') =>
    FC(x - 1.5, y, 1.9, col) +
    FC(x + 1.5, y, 1.9, col) +
    FC(x, y + 2.2, 1.9, col) +
    FC(x, y + 4.2, 1.6, col) +
    FC(x - 1.2, y - 0.5, 0.65, '#fff', 0.45);
const leafBlob = (x, y, r, k = 0) => C(x, y, r, k % 2 ? '#6cc04a' : '#4f9e3a', 1.7) + HL(x - r * 0.3, y - r * 0.4, r * 0.34, r * 0.18, -20, 0.45);
const STAR = (x, y, r) =>
    P([...Array(10)].map((_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? r * 0.46 : r; return `${k ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join(' ') + 'Z', '#ffd23f', 1.2);

export const DOM_ART = {
    // ---------- Grange agrandie : hangar à foin, puis grande grange et son silo ----------
    barn: [
        () =>
            SHADOW(50, 87, 40, 3.4) +
            R(20, 50, 60, 36, 1.5, '#8a5f38', 2.1) +
            F('M21 51 H79 V60 H21Z', O, 0.24) +
            bale(29, 77) +
            bale(41, 77) +
            bale(35, 69) +
            bale(60, 77) +
            bale(60, 69) +
            [18, 47, 76].map(x => R(x, 50, 6, 36, 0.6, WOOD, 1.7)).join('') +
            L('M24 60 L32 52 M47 60 L39 52 M53 60 L61 52 M76 60 L68 52', 2.2) +
            roof(20, 80, 26, 52, '#b06a3c', 6),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            R(76, 24, 18, 62, 3, '#d3d8dc', 2.2) +
            F('M88 26 H93 V85 H88Z', O, 0.13) +
            P('M74 26 Q85 6 96 26Z', '#8f98a2', 2.2) +
            HL(81, 20, 3, 1.4, -35, 0.55) +
            L('M76 38 H94 M76 52 H94 M76 66 H94', 1.2, INK(0.5)) +
            wall(12, 46, 60, 40, RED) +
            planks(12, 50, 72, 79) +
            P('M6 48 L18 32 L42 18 L66 32 L78 48 L70 48 L62 36 L42 25 L22 36 L14 48Z', '#7a3b2a', 2.2) +
            P('M14 48 L22 36 L42 25 L62 36 L70 48Z', '#d9584a', 1.6) +
            HL(26, 30, 7, 1.8, -30, 0.45) +
            R(36, 34, 12, 11, 1.2, '#4a2b1a', 1.8) +
            bale(36.5, 38) +
            L('M42 26 V33', 1.8) +
            R(27, 58, 30, 28, 1.2, '#f7ecd8', 2.1) +
            L('M42 58 V86', 1.6) +
            L('M28.5 60 L40.5 84 M40.5 60 L28.5 84 M43.5 60 L55.5 84 M55.5 60 L43.5 84', 1.9, RED) +
            R(27, 58, 30, 28, 1.2, 'none', 2.1) +
            bale(10, 78) +
            lit(pane(37, 35, 10, 4, 0.8)),
    ],
    // ---------- Coteaux et treilles : pergola, puis maison vigneronne ----------
    treilles: [
        () =>
            SHADOW(50, 87, 40, 3.2) +
            R(16, 79, 68, 7, 1.5, STONE, 1.9) +
            L('M28 80 V85 M45 80 V85 M60 80 V85 M74 80 V85', 1, INK(0.4)) +
            [20, 50, 80].map(x => R(x - 2.5, 46, 5, 33, 1, WOOD, 1.8)).join('') +
            R(12, 44, 76, 4.6, 1.2, WOODD, 1.8) +
            [20, 31, 42, 53, 64, 75].map((x, k) => leafBlob(x + 2, 42 - (k % 2) * 3, 6.4, k)).join('') +
            [28, 39, 60, 71].map((x, k) => grapeBunch(x, 51 + (k % 2) * 2, k % 2 ? '#d9b44a' : '#7b2d8e')).join('') +
            R(33, 68, 20, 3, 0.8, '#e2be82', 1.5) +
            L('M36 71 V79 M50 71 V79', 1.8) +
            R(41, 61, 4, 7, 1, '#2f6b3f', 1.2) +
            barrel(62, 67),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            wall(12, 46, 52, 40, '#f4e3c3') +
            roof(12, 64, 20, 48, BURGUNDY) +
            C(38, 38, 5.4, '#fff7e0', 1.7) +
            grapeBunch(38, 36.4) +
            shutters(17, 56, 7, BURGUNDY) +
            win(17, 56, 7) +
            shutters(52, 56, 7, BURGUNDY) +
            win(52, 56, 7) +
            arch(28, 60, 20, 26, '#6b3a1f') +
            R(66, 54, 28, 4, 1, WOOD, 1.7) +
            R(70, 58, 4, 28, 1, WOODD, 1.7) +
            R(87, 58, 4, 28, 1, WOODD, 1.7) +
            [69, 77, 85, 92].map((x, k) => leafBlob(x, 52 - (k % 2) * 2, 5.4, k)).join('') +
            grapeBunch(78, 60) +
            grapeBunch(84, 60, '#e0b949') +
            barrel(75.5, 74) +
            barrel(8, 74),
    ],
    // ---------- Galerie des artisans : boutique, puis halle vitrée ----------
    galerie: [
        () =>
            SHADOW(50, 87, 38, 3.2) +
            wall(20, 50, 60, 36, '#fbeed6') +
            roof(20, 80, 26, 51, '#8a4a9e') +
            bay(25, 62, 15, 15) +
            R(30, 70, 5, 6, 1.6, '#4f9ec4', 1.2) +
            FC(32.5, 67.6, 2, '#e8364b') +
            bay(60, 62, 15, 15) +
            R(63, 71, 9, 5, 1, '#e85d75', 1.2) +
            F('M63.6 71 h7.8 v1.8 h-7.8Z', '#fff') +
            door(44, 63, 12, 23, '#6b3e1f') +
            awning(21, 54, 58, '#f2c14e', 7),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            wall(10, 46, 80, 40, '#fbf0dc') +
            P('M6 47 L14 32 H86 L94 47Z', '#6b4590', 2.2) +
            L('M11 42 H89 M13 37 H87', 1, INK(0.34)) +
            P('M30 34 Q30 12 50 12 Q70 12 70 34Z', '#c9ebfb', 2.2) +
            F('M34 32 Q34 17 47 15 Q40 22 40 32Z', '#fff', 0.55) +
            L('M50 12 V34 M40 14.6 V34 M60 14.6 V34 M31 25 H69', 1.3, '#5b3c78') +
            lit(`<path d="M31.5 33 Q32 13.5 50 13.5 Q68 13.5 68.5 33Z" fill="#ffd97a" opacity=".75"/>` + L('M50 12 V34 M40 14.6 V34 M60 14.6 V34 M31 25 H69', 1.3)) +
            L('M50 12 V7', 1.8) +
            C(50, 6, 2, '#f2c14e', 1.2) +
            bay(15, 56, 21, 20) +
            R(20, 69, 11, 6, 1, '#e85d75', 1.2) +
            R(22.5, 65, 6, 4, 0.8, '#fff', 1.1) +
            FC(25.5, 63.4, 1.5, '#e8364b') +
            bay(64, 56, 21, 20) +
            R(68, 65, 4.6, 10, 1, '#7a1f34', 1.2) +
            R(69.2, 61.4, 2.2, 4, 0.5, '#f2c14e', 0.9) +
            P('M76 75 q-2 -7 2 -9 h2 q4 2 2 9Z', '#4f9ec4', 1.2) +
            arch(41, 58, 18, 28, '#6b3e1f') +
            C(50, 50, 4, '#ffd23f', 1.6),
    ],
    // ---------- Piste du cargo : hangar et manche à air, puis aérodrome ----------
    cargo: [
        () =>
            SHADOW(50, 87, 44, 3.4) +
            P('M4 87 L12 79 H88 L96 87Z', '#a9a294', 1.7) +
            L('M18 83 h9 M36 83 h9 M54 83 h9 M72 83 h9', 1.7, '#fff') +
            P('M36 79 V56 Q61 30 86 56 V79Z', '#cfd6dc', 2.2) +
            P('M32 57 Q61 26 90 57 L86 57 Q61 34 36 57Z', '#8f98a2', 2) +
            R(45, 58, 32, 21, 1, '#5a6a7a', 1.8) +
            L('M53 59 V78 M61 59 V78 M69 59 V78', 1, INK(0.5)) +
            C(61, 48, 4, '#f2c14e', 1.5) +
            L('M18 79 V44', 2.2) +
            P('M18 44 L34 47.5 V52 L18 55Z', '#ff7a3c', 1.6) +
            F('M23.4 45.8 L27.6 46.8 V52.6 L23.4 53.6Z', '#fff'),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            P('M0 87 L8 78 H92 L100 87Z', '#a9a294', 1.7) +
            L('M10 83 h9 M28 83 h9 M46 83 h9 M64 83 h9 M82 83 h8', 1.7, '#fff') +
            P('M4 78 V58 Q26 34 48 58 V78Z', '#d3d8dc', 2.2) +
            P('M0 59 Q26 28 52 59 L48 59 Q26 38 4 59Z', BLUE, 2) +
            R(11, 60, 30, 18, 1, '#5a6a7a', 1.8) +
            L('M18 61 V77 M26 61 V77 M34 61 V77', 1, INK(0.5)) +
            wall(76, 38, 13, 40, '#efe9dc', false) +
            L('M76 48 H89 M76 58 H89 M76 68 H89', 1, INK(0.3)) +
            P('M69 24 H96 L92 39 H73Z', '#9ad0ee', 2) +
            lit('<path d="M70.5 25 H94.5 L91 38 H74Z" fill="#ffd97a" opacity=".85"/>' + L('M78 24 V39 M87 24 V39', 1.1)) +
            L('M78 24 V39 M87 24 V39', 1.1) +
            P('M67 25 Q82.5 10 98 25Z', RED, 2) +
            L('M82.5 17 V8', 1.8) +
            C(82.5, 7, 1.8, '#f2c14e', 1.1) +
            // l'avion-cargo, prêt à partir
            P('M42 72 Q40 65 48 65 L70 66 L75 58 L79 58 L77 71 Q75 75 68 75 H48 Q43 75 42 72Z', '#fff', 1.9) +
            P('M55 70 L69 81 H61 L48 71Z', RED, 1.5) +
            F('M44 72.6 H76 Q74 74.4 68 74.4 H48 Q45 74.4 44 72.6Z', RED, 0.85) +
            FC(48, 68.4, 1.4, '#4b8ec2') +
            FC(53, 68.4, 1.2, '#4b8ec2') +
            FC(58, 68.4, 1.2, '#4b8ec2') +
            L('M41 67 V74', 1.6),
    ],
    // ---------- Aide au champ : remise à outils, puis maison de Théo ----------
    field: [
        () =>
            SHADOW(50, 87, 38, 3.2) +
            wall(26, 54, 46, 32, '#b98049', false) +
            planks(26, 58, 72, 85) +
            roof(26, 72, 34, 55, '#5a8c3c') +
            door(35, 64, 14, 22, '#7a4c26') +
            win(56, 62, 9) +
            L('M80 86 L74 60', 2.2) +
            P('M70 60 L78 58 L77 53 L69 55Z', '#9aa3ad', 1.4) +
            L('M85 86 V60 M81.6 60 H88.4 M81.6 60 V55 M85 60 V55 M88.4 60 V55', 1.8) +
            P('M6 74 H22 L19 82 H9Z', '#c8453a', 1.6) +
            L('M22 75 L28 72', 1.9) +
            C(12, 84.4, 2.8, '#6b6f78', 1.4),
        () =>
            SHADOW(50, 87, 44, 3.5) +
            chimney(58, 22, 22) +
            smoke(61, 16) +
            wall(20, 48, 54, 38, '#f1d9a6') +
            roof(20, 74, 24, 49, '#4f8f4e') +
            C(47, 40, 4.6, '#cfeaf7', 1.6) +
            L('M47 36 v8 M43 40 h8', 1) +
            shutters(26, 58, 9, '#4f8f4e') +
            win(26, 58, 9) +
            shutters(59, 58, 9, '#4f8f4e') +
            win(59, 58, 9) +
            door(41, 62, 13, 24, '#a8693a') +
            // l'épouvantail et le carré de légumes
            L('M87 86 V60 M79 66 H95', 2) +
            P('M82 64 H92 L93 76 H81Z', '#c8693a', 1.5) +
            C(87, 58, 4, '#f7dfa6', 1.5) +
            P('M80 56 H94 L90 53.6 L89 49 H85 L84 53.6Z', '#e8c24a', 1.5) +
            leafBlob(8, 80, 4.6, 1) +
            leafBlob(15, 82, 4.2, 0) +
            FC(8, 82, 1.7, '#e8364b') +
            FC(15.6, 83.4, 1.6, '#ff9a3c'),
    ],
    // ---------- Cuisines et ateliers : cuisine d'été, puis grandes cuisines ----------
    kitchen: [
        () =>
            SHADOW(50, 87, 38, 3.2) +
            chimney(60, 26, 24) +
            smoke(63, 20) +
            wall(24, 54, 46, 32, CREAM) +
            roof(24, 70, 34, 55, '#c8693a') +
            door(30, 64, 12, 22, WOODD) +
            win(50, 62, 11) +
            // le four à pain dehors
            P('M70 86 V76 Q70 66 81 66 Q92 66 92 76 V86Z', '#c98a5e', 2) +
            P('M76 84 V79 Q76 74 81 74 Q86 74 86 79 V84Z', '#4a2b1a', 1.5) +
            F('M77.6 84 Q78 78 81 76 Q84 79 84.4 84Z', '#ff9a3c') +
            lit(F('M77.6 84 Q78 78 81 76 Q84 79 84.4 84Z', '#ffb84a')),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            chimney(20, 14, 26) +
            chimney(73, 14, 26) +
            smoke(76, 8) +
            wall(12, 42, 76, 44, CREAM) +
            roof(12, 88, 18, 43, RED) +
            cap(50, 36, 0.95) +
            [18, 34, 58, 74].map(x => win(x, 49, 8)).join('') +
            arch(39, 62, 22, 24, '#6b3e1f') +
            F('M41 86 V74 A9 9 0 0 1 59 74 V86Z', '#ffcf6b', 0.9) +
            P('M44 86 V79 H56 V86Z', '#4a5568', 1.4) +
            F('M46.6 79 Q46 74 50 71 Q54 74 53.4 79Z', '#ff7a3c') +
            // les cuivres pendus et les marmites
            L('M17 65 H33 M67 65 H83', 1.6) +
            C(21, 69.6, 3, '#d98a4a', 1.3) +
            C(29, 69.6, 3, '#d98a4a', 1.3) +
            C(71, 69.6, 3, '#d98a4a', 1.3) +
            C(79, 69.6, 3, '#d98a4a', 1.3) +
            P('M5 77 H17 V84 Q17 86.6 14 86.6 H8 Q5 86.6 5 84Z', '#b87333', 1.6) +
            L('M4 77 H18', 2),
    ],
    // ---------- 1.205 Tableau d'intendance : un panneau couvert, puis le bureau de l'intendant ----------
    plan: [
        () =>
            SHADOW(50, 87, 34, 3.2) +
            R(23, 42, 5, 44, 1, WOODD, 1.8) +
            R(72, 42, 5, 44, 1, WOODD, 1.8) +
            R(25, 46, 50, 30, 1.6, WOOD, 2.1) +
            R(29, 50, 42, 22, 1, '#e9cd9a', 1.3) +
            R(32, 53, 12, 15, 0.6, '#fff', 1.2) +
            L('M34 57 h8 M34 60 h8 M34 63 h5', 1, INK(0.55)) +
            R(47, 52, 10, 9, 0.6, '#cfeaf7', 1.2) +
            R(59, 55, 9, 13, 0.6, '#ffe39d', 1.2) +
            L('M61 59 h5 M61 62 h5', 1, INK(0.55)) +
            L('M49 65 l2.4 2.4 l4.4 -5', 1.8, '#4e9a34') +
            FC(38, 52.6, 1.3, RED) +
            FC(52, 52, 1.3, RED) +
            FC(63.4, 55, 1.3, RED) +
            roof(24, 76, 27, 44, '#b06a3c', 6),
        () =>
            SHADOW(50, 87, 44, 3.5) +
            wall(16, 46, 50, 40, '#f3e2bd') +
            roof(16, 66, 21, 47, BLUE) +
            dial(41, 38, 5.6) +
            shutters(22, 56, 8, BLUE) +
            win(22, 56, 8) +
            shutters(51, 56, 8, BLUE) +
            win(51, 56, 8) +
            door(35, 61, 12, 25, '#7a4c26') +
            R(71, 52, 3.4, 34, 0.8, WOODD, 1.5) +
            R(91, 52, 3.4, 34, 0.8, WOODD, 1.5) +
            R(70, 54, 25, 20, 1.2, '#e9cd9a', 1.8) +
            R(73, 57, 8, 11, 0.5, '#fff', 1.1) +
            L('M74.6 60 h4.8 M74.6 63 h4.8', 0.9, INK(0.55)) +
            R(84, 57, 8, 6, 0.5, '#ffe39d', 1.1) +
            L('M84.6 68 l2 2 l4 -4.4', 1.6, '#4e9a34') +
            P('M67 54 L82.6 46 L98 54Z', BLUE, 1.7),
    ],
    // ---------- Commerce : étal couvert, puis halle du marché ----------
    trade: [
        () =>
            SHADOW(50, 87, 36, 3.2) +
            L('M24 84 V42 M76 84 V42', 3) +
            F('M26 48 H74 V66 H26Z', O, 0.16) +
            R(20, 66, 60, 20, 1.6, WOOD, 2.1) +
            planks(20, 68, 80, 85) +
            [
                [24, '#e8364b'],
                [38, '#ffd23f'],
                [52, '#7bbf4a'],
                [66, '#ff9a3c'],
            ]
                .map(([x, c]) => C(x + 3, 63.6, 2.7, c, 1.2) + C(x + 8, 63.6, 2.7, c, 1.2) + C(x + 5.5, 60.4, 2.7, c, 1.2) + R(x - 0.6, 65, 12, 5.4, 0.8, '#c99a5b', 1.4))
                .join('') +
            P('M22 32 H78 L85 45 H15Z', '#fff', 2.1) +
            [0, 2, 4, 6].map(k => P(`M${22 + k * 8} 32 h8 L${15 + (k + 1) * 10} 45 h-10Z`, RED, 1)).join('') +
            P('M15 45 h10 a5 4 0 0 1 -10 0 M35 45 h10 a5 4 0 0 1 -10 0 M55 45 h10 a5 4 0 0 1 -10 0 M75 45 h10 a5 4 0 0 1 -10 0', RED, 1.3) +
            P('M25 45 h10 a5 4 0 0 1 -10 0 M45 45 h10 a5 4 0 0 1 -10 0 M65 45 h10 a5 4 0 0 1 -10 0', '#fff', 1.3) +
            L('M22 32 H78', 2.2) +
            L('M50 52 V48', 1.4) +
            R(45, 51, 10, 6.4, 1, '#fff6e2', 1.3) +
            C(50, 54.2, 1.6, '#f2c14e', 0.9),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            wall(12, 46, 76, 40, '#ecca9b') +
            R(38, 16, 24, 14, 1, '#f7ecd8', 1.9) +
            dial(50, 23.4, 5) +
            roof(38, 62, 5, 17, BLUE, 4) +
            P('M6 48 L18 28 H82 L94 48Z', BLUE, 2.2) +
            F('M66 29 H81 L92 47 H70Z', O, 0.13) +
            L('M9.6 42 H90.4 M13.2 36 H86.8', 1, INK(0.34)) +
            HL(26, 33, 6, 1.7, -8, 0.5) +
            [18, 41, 64].map(x => P(`M${x} 80 V63 A9 9 0 0 1 ${x + 18} 63 V80Z`, '#6b4426', 1.9) + lit(`<path d="M${x + 1} 80 V63 A8 8 0 0 1 ${x + 17} 63 V80Z" fill="#ffcf6b" opacity=".6"/>`)).join('') +
            [
                [18, '#e8364b', '#ff9a3c'],
                [41, '#7bbf4a', '#ffd23f'],
                [64, '#7b2d8e', '#e8364b'],
            ]
                .map(([x, c, d]) => C(x + 5, 74, 2.5, c, 1.1) + C(x + 9, 73.4, 2.5, d, 1.1) + C(x + 13, 74, 2.5, c, 1.1) + R(x + 1, 75.4, 16, 10.6, 1, '#c99a5b', 1.6))
                .join('') +
            [16, 39, 62].map((x, k) => awning(x, 54, 22, k === 1 ? '#5ea43b' : RED, 5)).join(''),
    ],
    // ---------- Annexes des métiers : appentis, puis ailes des métiers ----------
    annex: [
        () =>
            SHADOW(50, 87, 40, 3.2) +
            P('M28 86 V56 L74 44 V86Z', '#d8b27a', 2.1) +
            planks(28, 58, 74, 85) +
            P('M22 58 L78 40 V47 L22 65Z', '#8b6a4a', 2.1) +
            L('M32 55 V62 M42 52 V59 M52 48.6 V55.6 M62 45.4 V52.4', 0.9, INK(0.4)) +
            door(34, 66, 12, 20, '#7a4c26') +
            win(56, 60, 10) +
            barrel(13, 74) +
            barrel(22, 74) +
            barrel(17.5, 62.6) +
            crate(77, 77) +
            // la nasse posée contre le mur
            P('M58 86 Q56 76 64 76 Q72 76 70 86Z', '#e2be82', 1.5) +
            L('M61 77.6 V86 M64 76.4 V86 M67 77.6 V86 M58 81 H70', 0.9, WOODD),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            wall(8, 52, 84, 34, '#e9d5a9') +
            roof(8, 36, 34, 53, '#9a6b3d', 3) +
            roof(64, 92, 34, 53, '#4b7fa8', 3) +
            roof(34, 66, 25, 53, '#c8693a', 3) +
            [
                [22, 48],
                [50, 45],
                [78, 48],
            ]
                .map(([x, y]) => C(x, y, 4.8, '#fff7e0', 1.5))
                .join('') +
            // les enseignes : chope, tasse, poisson
            R(20, 45.8, 3.4, 4.4, 0.6, '#f2b233', 1) +
            L('M23.6 47 h1.4 v2 h-1.4', 0.9) +
            P('M47.6 43.6 h4.4 v2 a2.2 2.2 0 0 1 -4.4 0Z', '#c8453a', 1) +
            P('M75 48 Q77.6 45.6 80 48 L81.6 46.8 V49.2 L80 48 Q77.6 50.4 75 48Z', '#4b8ec2', 0.9) +
            door(15, 62, 14, 24, '#a8693a') +
            arch(41, 60, 18, 26, '#7a4c26') +
            door(71, 62, 14, 24, '#3f6fb5') +
            win(32, 63, 6) +
            win(62, 63, 6) +
            barrel(1, 74) +
            crate(90, 77),
    ],
    // ---------- Suite d'Armand : le pavillon du chef, puis son petit hôtel ----------
    armand: [
        () =>
            SHADOW(50, 87, 36, 3.2) +
            L('M22 85 V48 M78 85 V48', 2.8) +
            P('M16 50 L26 30 Q50 18 74 30 L84 50Z', '#fff', 2.2) +
            P('M26 30 L16 50 H30 L36 25.4Z M46 23.4 L43 50 H57 L54 23.4Z M64 25.4 L70 50 H84 L74 30Z', '#4a6fa8', 1.2) +
            P('M16 50 a7 4 0 0 0 14 0 a6.6 4 0 0 0 13 0 a7 4 0 0 0 14 0 a6.6 4 0 0 0 13 0 a7 4 0 0 0 14 0Z', '#fff', 1.6) +
            L('M50 22 V12', 1.8) +
            P('M50 12 l9 2.8 l-9 3.4Z', RED, 1.4) +
            R(28, 68, 44, 18, 1.6, '#f7f3ea', 1.9) +
            P('M28 68 H72 V73 l-5.5 3 l-5.5 -3 l-5.5 3 l-5.5 -3 l-5.5 3 l-5.5 -3 l-5.5 3 l-5.5 -3Z', RED, 1.4) +
            P('M42 66 Q42 58 50 58 Q58 58 58 66Z', '#d9dee4', 1.6) +
            C(50, 57, 1.5, '#d9dee4', 1.2) +
            L('M39 67 H61', 2) +
            HL(46.5, 61.5, 1.7, 1, -35, 0.8) +
            cap(33, 64, 0.62),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            chimney(24, 14, 24) +
            smoke(27, 8) +
            wall(12, 40, 76, 46, '#faf5ea') +
            P('M7 42 L18 22 H82 L93 42Z', '#38568c', 2.2) +
            F('M67 23 H81 L91 41 H71Z', O, 0.14) +
            L('M10.4 36 H89.6 M14 29.6 H86', 1, INK(0.36)) +
            [32, 68].map(x => P(`M${x - 6} 38 V30 L${x} 25 L${x + 6} 30 V38Z`, '#faf5ea', 1.6) + win(x - 2.8, 30.4, 5.4)).join('') +
            P('M42 24 Q50 12 58 24Z', '#f2c14e', 1.7) +
            [18, 31, 61, 74].map(x => shutters(x, 48, 7, '#4a6fa8') + win(x, 48, 7)).join('') +
            [18, 74].map(x => win(x, 65, 8)).join('') +
            arch(41, 62, 18, 24, '#7a2f2a') +
            awning(36, 55, 28, RED, 6) +
            R(43, 46, 14, 6.6, 1, '#f2c14e', 1.4) +
            cap(50, 51.6, 0.42) +
            tub(34, 86, '#e8364b') +
            tub(66, 86, '#e8364b'),
    ],
    // ---------- Réception : kiosque d'accueil, puis maison d'accueil ----------
    guests: [
        () =>
            SHADOW(50, 87, 36, 3.2) +
            wall(34, 54, 40, 32, '#f7e3c0') +
            roof(34, 74, 32, 55, '#c8453a') +
            C(54, 47, 3.8, '#f2c14e', 1.5) +
            door(48, 65, 12, 21, '#7a4c26') +
            win(37.6, 62, 7) +
            win(63.4, 62, 7) +
            L('M17 86 V52', 2.6) +
            P('M10 54 H26 L30 57.6 L26 61 H10Z', '#fff6e2', 1.7) +
            P('M24 64 H12 L8 67.4 L12 71 H24Z', '#ffe39d', 1.7) +
            L('M13 57.6 h9 M13.6 67.4 h7', 1.1, INK(0.6)) +
            // les bagages d'un visiteur
            R(78, 76, 12, 10, 1.6, '#a8693a', 1.6) +
            L('M81.6 76 v-2.4 h4.8 V76 M78 80.6 h12', 1.4),
        () =>
            SHADOW(50, 87, 46, 3.6) +
            wall(14, 46, 72, 40, '#f1d9a6') +
            roof(14, 86, 20, 47, GREEN) +
            dial(50, 37, 5.4) +
            [19, 71].map(x => shutters(x, 56, 9, '#c8693a') + win(x, 56, 9)).join('') +
            arch(40, 60, 20, 26, '#7a4c26') +
            P('M34 62 Q50 50 66 62 L63 65 Q50 55 37 65Z', '#c8693a', 1.7) +
            L('M17 51 q8 5 16 0 q8 5 16 0 q8 5 16 0 q8 5 17 0', 1.1) +
            [21, 29, 37, 45, 53, 61, 69, 78].map((x, k) => FC(x, 52.6, 1.5, ['#e8364b', '#ffd23f', '#4b8ec2'][k % 3])).join('') +
            lit([21, 29, 37, 45, 53, 61, 69, 78].map(x => FC(x, 52.6, 1.7, '#ffe9a8')).join('')) +
            R(4, 77, 15, 3.4, 1, WOOD, 1.5) +
            R(4, 71, 15, 3, 1, WOOD, 1.4) +
            L('M6.4 74 v12 M16.6 74 v12', 1.6) +
            R(81, 77, 15, 3.4, 1, WOOD, 1.5) +
            R(81, 71, 15, 3, 1, WOOD, 1.4) +
            L('M83.4 74 v12 M93.6 74 v12', 1.6),
    ],
    // ---------- Quai agrandi : ponton, puis grand quai et sa grue ----------
    quay: [
        () =>
            [18, 37, 56, 75].map(x => R(x, 64, 5, 20, 1, WOODD, 1.6)).join('') +
            R(10, 57, 78, 8, 1.4, WOOD, 2) +
            planks(10, 56, 88, 65) +
            crate(18, 47, 10) +
            crate(29, 47, 10) +
            crate(23.4, 37, 10) +
            barrel(70, 45) +
            P('M42 72 H72 L67 82 H47Z', '#c8453a', 1.9) +
            L('M44 75 H70', 1.2, '#fff') +
            L('M57 72 V58', 1.4) +
            L('M4 80 q6 -3 12 0 M78 83 q6 -3 12 0', 1.4, '#d4f0ff'),
        () =>
            R(0, 56, 60, 18, 1.4, STONE, 2.2) +
            L('M0 65 H60 M12 57 V65 M28 57 V65 M44 57 V65 M20 65 V73 M36 65 V73 M52 65 V73', 1, INK(0.36)) +
            R(0, 53, 62, 5, 1, '#dfd6c5', 1.7) +
            R(34, 14, 7, 39, 1, '#e5ac2c', 1.9) +
            L('M35 22 l5 6 l-5 6 l5 6 l-5 6', 1.1, INK(0.6)) +
            P('M30 14 L74 20 V24 L30 20Z', '#e5ac2c', 1.8) +
            R(26, 13, 9, 8, 1, '#7a8a96', 1.6) +
            L('M70 23 V36', 1.4) +
            crate(65, 36, 10) +
            crate(3, 43, 10) +
            crate(14, 43, 10) +
            crate(8.6, 33, 10) +
            barrel(48, 41) +
            P('M56 70 H100 L94 84 H63Z', '#fff', 2) +
            F('M61 79 H96 L94 83 H63.4Z', RED) +
            R(78, 58, 15, 12, 1.4, '#f7f3ea', 1.8) +
            R(76.4, 55.6, 18.2, 3.4, 1, '#38568c', 1.5) +
            win(82, 61, 5) +
            crate(64, 61.4, 8.6) +
            L('M22 82 q6 -3 12 0 M42 86 q6 -3 12 0', 1.4, '#d4f0ff'),
    ],
};

// ---------- le terrain à bâtir : chaque bâtiment a déjà son objet sur la parcelle ----------
const EMBLEM = {
    barn: () => bale(38, 68) + bale(50, 68) + bale(44, 60),
    treilles: () => [36, 50, 64].map((x, k) => L(`M${x} 78 V54`, 2) + leafBlob(x - 3, 66 - k, 3, 1) + leafBlob(x + 3, 60, 2.8, 0)).join('') + L('M34 58 H66', 1.2),
    galerie: () => R(43, 66, 14, 11, 1, '#efe6d2', 1.7) + P('M46 66 Q42 56 47.6 52 V49 H52.4 V52 Q58 56 54 66Z', '#4f9ec4', 1.7) + L('M45 58 q5 3 10 0', 1.3, '#fff'),
    cargo: () => L('M42 78 V50', 2.2) + P('M42 50 L58 53.5 V58 L42 61Z', '#ff7a3c', 1.6) + F('M47.4 51.8 L51.6 52.8 V58.6 L47.4 59.6Z', '#fff'),
    field: () => P('M38 64 H58 L54 74 H42Z', '#c8453a', 1.8) + L('M58 65 L67 61', 2.2) + C(46, 76, 3.4, '#6b6f78', 1.6) + leafBlob(45, 61, 4, 1) + leafBlob(52, 61, 4, 0),
    kitchen: () => P('M38 62 H62 V72 Q62 77 57 77 H43 Q38 77 38 72Z', '#b87333', 1.9) + L('M36 62 H64', 2.4) + R(47, 56.6, 6, 3, 1, '#d98a4a', 1.4) + HL(43, 68, 1.4, 3.6, 0, 0.4),
    plan: () => R(37, 54, 26, 18, 1.2, '#e9cd9a', 1.9) + R(40, 57, 8, 11, 0.5, '#fff', 1.1) + L('M51.6 62 l3 3 l5.4 -6.4', 1.9, '#4e9a34') + L('M42 72 V79 M58 72 V79', 2.2),
    trade: () => [0, 1, 2].map(k => C(43 + k * 7, 62, 3.4, ['#e8364b', '#ffd23f', '#ff9a3c'][k], 1.4)).join('') + R(36, 64, 28, 12, 1.2, '#c99a5b', 1.8) + L('M36 70 H64', 1.1, INK(0.5)),
    annex: () => barrel(38, 65) + barrel(51, 65),
    armand: () => cap(50, 71, 1.7),
    guests: () => L('M50 79 V50', 2.6) + P('M42 51 H59 L63 54.8 L59 58.4 H42Z', '#fff6e2', 1.7) + P('M58 61 H44 L40 64.6 L44 68 H58Z', '#ffe39d', 1.7),
};
// quatre piquets, une corde, un tas de planches, l'objet du futur bâtiment
const plot = emblem =>
    SHADOW(50, 80, 38, 4.6) +
    E(50, 75, 36, 10.5, '#cfa56b', 0, 1.9) +
    FE(48, 74, 28, 6.6, '#e0bd86', 0.9) +
    [22, 78].map(x => R(x - 1.6, 58, 3.2, 11, 0.8, '#e2be82', 1.4)).join('') +
    L('M22 61 Q50 65 78 61', 1.2, '#fff6e2') +
    emblem +
    [15, 85].map(x => R(x - 1.8, 66, 3.6, 14, 0.8, '#e2be82', 1.5)).join('') +
    R(20, 79, 17, 3.2, 0.8, '#e2be82', 1.3) +
    R(22, 76, 17, 3.2, 0.8, '#d2ab6c', 1.3);
// l'échafaudage posé devant le bâtiment au premier palier
const scaffold = () =>
    [9, 91].map(x => R(x - 1.3, 34, 2.6, 52, 0.6, '#e2be82', 1.2)).join('') +
    [40, 60].map(y => R(5, y, 90, 3.4, 0.8, '#f0d29c', 1.4) + L(`M24 ${y + 0.6} v2.2 M40 ${y + 0.6} v2.2 M62 ${y + 0.6} v2.2 M78 ${y + 0.6} v2.2`, 0.8, INK(0.4))).join('') +
    L('M72 86 L78 41 M79 86 L85 41 M73 78 h7 M74 71 h7 M75 64 h7 M76.4 55 h7 M77.4 48 h7', 1.5, WOODD) +
    P('M17 40 l1 -7 h7 l1 7Z', '#6fa8d8', 1.4) +
    L('M18.6 33.4 q3 -4.4 5.8 0', 1.1);
const pilings = () =>
    [16, 34, 52, 70].map((x, k) => R(x, 56 + (k % 2) * 3, 5.4, 26 - (k % 2) * 3, 1, WOODD, 1.7) + E(x + 2.7, 56 + (k % 2) * 3, 2.7, 1.3, '#e2be82', 0, 1.2)).join('') +
    L('M18 62 L72 66', 1.3, '#fff6e2') +
    L('M8 84 q6 -3 12 0 M42 85 q6 -3 12 0 M74 82 q6 -3 12 0', 1.4, '#d4f0ff');

// l'étape à dessiner : 0 à bâtir ou en chantier, 1 modeste (palier 2), 2 grande (palier 5)
export const domStage = lvl => (lvl >= 5 ? 2 : lvl >= 2 ? 1 : 0);
const TOPS = { barn: [42, 18], treilles: [38, 20], galerie: [50, 5], cargo: [26, 43], field: [47, 24], kitchen: [50, 18], plan: [41, 21], trade: [50, 5], annex: [50, 25], armand: [50, 17], guests: [50, 20], quay: [37, 13] };
const banner = b => {
    const [x, y] = TOPS[b] || [50, 20];
    return L(`M${x} ${y} v-17`, 1.9) + P(`M${x} ${y - 17} l15 4.6 l-15 5.8Z`, '#f2c14e', 1.5) + STAR(x + 5, y - 12.2, 2.7);
};
// un détail de plus à chaque palier, pour voir le domaine grandir
const extras = (b, lvl) => {
    const front = b === 'quay' ? 54 : 88;
    const two = lvl >= 5;
    const lamp = b === 'quay' ? (two ? 57 : 84) : two ? 97 : 90,
        pot = b === 'quay' ? (two ? 28 : 60) : two ? 32 : 24;
    const n = two ? lvl - 5 : lvl - 2;
    return (n >= 1 ? tub(pot, front, '#ffd23f') : '') + (n >= 2 ? lantern(lamp, front) : '') + (lvl >= 8 ? banner(b) : '');
};
// l'intendance n'a que quatre paliers : elle grandit deux fois plus vite
const drawLvl = (b, lvl) => (b === 'plan' ? [0, 2, 3, 5, 8][Math.min(lvl, 4)] : lvl);
export const domPiece = (b, lvl0) => {
    const lvl = drawLvl(b, lvl0);
    if (!lvl) return b === 'quay' ? pilings() : plot((EMBLEM[b] || EMBLEM.barn)());
    if (lvl === 1) return b === 'quay' ? pilings() + R(8, 54, 44, 6, 1.2, WOOD, 1.8) + planks(8, 53, 52, 60) + crate(14, 44, 9) + L('M52 57 H74', 1.6) : DOM_ART[b][0]() + scaffold();
    return DOM_ART[b][domStage(lvl) - 1]() + extras(b, lvl);
};

// ---------- Arbres style Verger & Forêt Meuh (contours francs #3a2618, houppiers pommelés, reflets HL) ----------
const meuhOak = (x, y, s = 1, fruitCol = '') =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    SHADOW(0, 2, 13, 3.6) +
    L('M0 2 L0 -12', 7.4) +
    L('M0 2 L0 -12', 4.2, '#8b5a2b') +
    L('M0 -7 L-6 -13 M0 -8 L6 -14', 4.2) +
    L('M0 -7 L-6 -13 M0 -8 L6 -14', 2, '#a8693a') +
    C(-8, -17, 7.6, '#489636', 2) +
    C(8, -17, 7.6, '#489636', 2) +
    C(0, -24, 9.6, '#5cb243', 2.1) +
    C(-4.5, -15.5, 6.8, '#6cc04a', 1.9) +
    C(5, -15, 6.4, '#6cc04a', 1.9) +
    HL(-4, -27, 3.6, 1.5, -22, 0.58) +
    (fruitCol
        ? C(-6, -15, 2.1, fruitCol, 1.1) + C(4.5, -18, 2.1, fruitCol, 1.1) + C(0, -12.5, 2.1, fruitCol, 1.1)
        : '') +
    `</g>`;

const meuhPine = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    SHADOW(0, 2, 10.5, 3) +
    L('M0 2 L0 -9', 6.2) +
    L('M0 2 L0 -9', 3.4, '#7c4d26') +
    P('M0 -33 L11 -18 L6 -18 L13 -7 L-13 -7 L-6 -18 L-11 -18Z', '#2f7d4a', 2.1) +
    F('M0 -30 L7 -18 L3 -18 L9 -8 L0 -8Z', '#469e60', 0.82) +
    HL(-3.5, -22, 2.4, 1.2, -30, 0.38) +
    `</g>`;

const meuhBirch = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    SHADOW(0, 2, 11, 3) +
    L('M0 2 L0.6 -16', 6.4) +
    L('M0 2 L0.6 -16', 3.8, '#f4f1e8') +
    L('M-1.4 -4 H1.2 M-0.8 -9 H1.8 M-1.2 -13 H1', 1.3, O) +
    C(-5.5, -19, 6.6, '#8fd053', 1.9) +
    C(6, -18, 6.4, '#8fd053', 1.9) +
    C(0.5, -25, 8.2, '#aadf65', 2) +
    HL(-2.5, -27.5, 3, 1.3, -20, 0.55) +
    `</g>`;

const meuhBush = (x, y, s = 1, flower = '#ffd23f') =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    SHADOW(0, 1.8, 9.5, 2.5) +
    C(-4.5, -2.5, 4.6, '#4f9e3a', 1.8) +
    C(4.5, -2.2, 4.3, '#58ab40', 1.8) +
    C(0, -4.4, 5.2, '#6cc04a', 1.9) +
    C(-3.4, -2.6, 1.5, flower, 0.9) +
    C(2.8, -3.6, 1.4, '#fff7e0', 0.9) +
    C(4.2, -1.2, 1.4, flower, 0.9) +
    `</g>`;

const fountain = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    SHADOW(0, 6, 17, 4.5) +
    E(0, 3, 15, 6.5, '#c9bfae', 0, 2) +
    E(0, 1.8, 12.2, 4.8, '#6cc0ec', 0, 1.4) +
    L('M-6 2 Q-2 0 3 2', 1.1, '#d8f3ff') +
    R(-2.6, -7, 5.2, 9, 1.5, '#dfd6c5', 1.8) +
    E(0, -7, 6.5, 2.6, '#ece3d2', 0, 1.7) +
    P('M0 -13 Q-5 -9 -4.5 -6 M0 -13 Q5 -9 4.5 -6', 'none', 1.3) +
    FC(0, -13.5, 1.6, '#d8f3ff', 0.95) +
    `</g>`;

const placette = (cx, cy, rx, ry) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#d8c9ab" stroke="#b9a581" stroke-width="1.2"/>` +
    `<ellipse cx="${cx}" cy="${cy}" rx="${(rx * 0.86).toFixed(1)}" ry="${(ry * 0.84).toFixed(1)}" fill="#efe4cc"/>`;

// le fond déborde du cadre : un oriflamme ou une lanterne ne sont jamais coupés
const thumbBg = (water = false) =>
    `<rect x="-6" y="-14" width="112" height="106" fill="#a9dcf7"/>` +
    F('M-6 28 Q24 22 50 28 T106 26 V66 H-6Z', '#d3eefb') +
    `<circle cx="92" cy="2" r="7" fill="#ffe68c" opacity="0.85"/>` +
    (water
        ? F('M-6 58 Q36 52 72 56 T106 54 V92 H-6Z', '#d9c698') + F('M-6 62 H106 V92 H-6Z', '#57a9e0')
        : F('M-6 63 Q30 55 62 60 T106 58 V92 H-6Z', '#b4df7d') + F('M-6 71 Q50 64 106 71 V92 H-6Z', '#8ccb5b') + placette(50, 84, 42, 6));
const thumb = (water, piece) => `<svg class="dom-thumb" viewBox="-5 -13 110 104" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${thumbBg(water)}${piece}</svg>`;

// la vignette d'une branche (fiche et liste du domaine)
export const domThumb = (b, lvl) => thumb(b === 'quay', domPiece(b, lvl));

// ---------- 1.107 et 1.200 : les dépendances du domaine (dix édifices à trois niveaux) ----------
export const WORK_ART = {
    // une longue maison à tonnelle, des tables dehors
    table: l =>
        SHADOW(50, 87, 46, 3.4) +
        chimney(46, 22, 18) +
        smoke(49, 16) +
        wall(10, 48, 50, 38, CREAM) +
        roof(10, 60, 25, 49, '#b5533c') +
        (l >= 3 ? C(35, 40, 5, '#fff7e0', 1.5) + STAR(35, 40, 3.4) : C(35, 41, 3.6, '#cfeaf7', 1.5)) +
        shutters(16, 58, 8, '#4f8f4e') +
        win(16, 58, 8) +
        shutters(46, 58, 8, '#4f8f4e') +
        win(46, 58, 8) +
        door(29, 62, 12, 24, '#7a4c26') +
        L('M66 86 V56 M94 86 V56', 2.4) +
        R(62, 53, 36, 3.6, 1, WOOD, 1.6) +
        (l >= 2 ? [66, 74, 82, 90, 96].map((x, k) => leafBlob(x, 52 - (k % 2) * 2, 4.6, k)).join('') + grapeBunch(72, 58) + grapeBunch(88, 58) : '') +
        P('M68 71 H92 V75 l-4 2.4 l-4 -2.4 l-4 2.4 l-4 -2.4 l-4 2.4 l-4 -2.4Z', l >= 2 ? '#fff' : '#f0d29c', 1.5) +
        L('M72 77 V86 M88 77 V86', 1.9) +
        R(76, 66.4, 3, 4.6, 0.6, '#7a1f34', 1) +
        C(84, 69, 1.8, '#ffd23f', 1) +
        (l >= 3 ? lantern(63, 87) + tub(6, 87, '#e8364b') : ''),
    // une tour ronde de pierre, toit pointu, des pigeons
    pigeon: l => {
        const u = (l - 1) * 6,
            bird = (x, y, c) => E(x, y, 4.4, 2.9, c, -12, 1.3) + C(x + 3.8, y - 3, 2, c, 1.2) + P(`M${x + 5.6} ${y - 3} l2.4 0.6 l-2.2 1Z`, '#f2a03c', 0.7) + P(`M${x - 4} ${y} l-4 -1 l1 3Z`, c, 1);
        return (
            SHADOW(50, 87, 28, 3.2) +
            wall(33, 42 - u, 34, 44 + u, '#d5cbb9') +
            L(`M38 ${54 - u} h7 M54 ${50 - u} h7 M36 66 h6 M59 63 h6 M57 74 h7`, 1.3, INK(0.3)) +
            [40, 52].map(x => P(`M${x} ${62 - u} V${57 - u} a4 4 0 0 1 8 0 V${62 - u}Z`, '#4a3524', 1.5) + R(x - 1, 62 - u, 10, 2, 0.5, WOOD, 1.1)).join('') +
            arch(43, 68, 14, 18, '#7a4c26') +
            P(`M26 ${44 - u} L50 ${16 - u} L74 ${44 - u}Z`, '#7a5a8c', 2.2) +
            F(`M50 ${18 - u} L71 ${43 - u} H56Z`, O, 0.15) +
            L(`M33 ${37 - u} H67 M39 ${30 - u} H61`, 1, INK(0.36)) +
            HL(40, 32 - u, 5, 1.7, -50, 0.5) +
            C(50, 14 - u, 2.2, '#f2c14e', 1.3) +
            bird(80, 79, '#f4f4f4') +
            (l >= 2 ? bird(18, 80, '#c3cad3') + bird(27, 40 - u + 6, '#f4f4f4') : '') +
            (l >= 3 ? bird(72, 36 - u + 8, '#c3cad3') + tub(30, 88, '#f6a5b5') + tub(70, 88, '#f6a5b5') : '')
        );
    },
    // une tour carrée avec un cadran, deux ailes ensuite
    clock: l => {
        const u = (l - 1) * 5,
            wing = x => wall(x, 62, 18, 24, '#e9cf9c') + roof(x, x + 18, 50, 63, BLUE, 3) + win(x + 5, 67, 8);
        return (
            SHADOW(50, 87, l >= 3 ? 40 : 30, 3.2) +
            (l >= 2 ? wing(17) : '') +
            (l >= 3 ? wing(65) : '') +
            wall(35, 32 - u, 30, 54 + u, '#f1d9a6') +
            R(33, 57 - u, 34, 3.4, 0.8, '#fff6e2', 1.5) +
            roof(35, 65, 10 - u, 33 - u, BLUE) +
            dial(50, 45 - u, 9.4) +
            (l >= 2 ? win(46, 63 - u * 0.4, 8) : '') +
            door(43.5, 70, 13, 16, '#7a4c26') +
            (l >= 3 ? L('M50 0 V-1', 1.6) + STAR(50, 3, 4) : C(50, 9 - u, 2, '#f2c14e', 1.2))
        );
    },
    // une belle bâtisse à colonnes, des livres plein les fenêtres
    library: l =>
        SHADOW(50, 87, 46, 3.4) +
        wall(14, 46, 72, 38, '#e9dcc0', false) +
        [21, 65].map(x => bay(x, 55, 14, 20) + L(`M${x} 62 h14 M${x} 68.6 h14`, 1.3)).join('') +
        [
            [22.4, '#c8453a'],
            [25.4, '#3f6fb5'],
            [28.4, '#5ea43b'],
            [31.4, '#f2c14e'],
            [66.4, '#5ea43b'],
            [69.4, '#f2c14e'],
            [72.4, '#c8453a'],
            [75.4, '#3f6fb5'],
        ]
            .map(([x, c], k) => R(x, 57.6 + (k % 2), 2.2, 4.2 - (k % 2), 0.2, c, 0.6) + (l >= 2 ? R(x, 64 + ((k + 1) % 2), 2.2, 4.2 - ((k + 1) % 2), 0.2, c, 0.6) + R(x, 70.6 + (k % 2), 2.2, 4.2 - (k % 2), 0.2, c, 0.6) : ''))
            .join('') +
        arch(42, 56, 16, 28, '#5a3a22') +
        [15.5, 37, 58.4, 80].map(x => R(x - 1.4, 47, 7.4, 3, 0.6, '#fff', 1.3) + R(x, 50, 4.6, 30, 0.8, '#fffaf0', 1.6) + R(x - 1.4, 79.4, 7.4, 3.4, 0.6, '#fff', 1.3)).join('') +
        R(8, 82.6, 84, 4, 0.8, STONE, 1.6) +
        roof(12, 88, 22, 46, '#8a6b4a') +
        // le livre ouvert du fronton
        P('M50 36 Q45 33 40.4 35 V43 Q45 41 50 44 Q55 41 59.6 43 V35 Q55 33 50 36Z', '#fff', 1.6) +
        L('M50 36 V44', 1.2) +
        (l >= 2 ? lantern(6, 87) + lantern(94, 87) : '') +
        (l >= 3 ? STAR(50, 27.6, 3.6) + flag(12, 46, RED) + flag(88, 46, RED) : ''),
    // la remise ouverte, des roues contre le mur
    wheel: l =>
        SHADOW(50, 87, 46, 3.4) +
        wall(14, 48, 62, 38, WOOD, false) +
        planks(14, 52, 76, 85) +
        roof(14, 76, 24, 49, '#6f4a2a') +
        R(24, 58, 42, 28, 1.2, '#4a2f1c', 2) +
        // la charrette dans la remise
        P('M28 66 H60 L58 74 H30Z', '#c8693a', 1.7) +
        L('M36 66.6 V73.4 M44 66.6 V73.4 M52 66.6 V73.4', 1, INK(0.5)) +
        L('M60 70 L65 68', 1.8) +
        wheelArt(44, 77.6, 8) +
        lit(pane(25, 59, 40, 5, 0.6, '#ffcf6b')) +
        wheelArt(86, 77, 9.4) +
        (l >= 2 ? wheelArt(7, 79, 7.4) + R(35, 50, 20, 6, 1, '#fff6e2', 1.4) + wheelArt(45, 53, 2.6, 1) : '') +
        (l >= 3 ? STAR(45, 38, 5) + lantern(77, 87) + flag(14, 48, RED) : ''),
    // la maison de la poste, sa boîte aux lettres, une diligence plus tard
    post: l =>
        SHADOW(50, 87, 46, 3.4) +
        wall(24, 46, 48, 40, '#f7ecd8') +
        roof(24, 72, 22, 47, '#c8453a') +
        // l'enveloppe du fronton
        R(41.6, 33, 13, 8.6, 1, '#fff', 1.5) +
        L('M42.4 34 L48.1 38.6 L53.8 34', 1.3) +
        R(31, 50, 34, 6.4, 1.2, '#f2c14e', 1.5) +
        L('M36 53.2 h9 M48 53.2 h12', 1.5, INK(0.65)) +
        win(29, 61, 8) +
        win(59, 61, 8) +
        door(42, 61, 12, 25, '#3f6fb5') +
        L('M83 86 V72', 2.4) +
        P('M76.4 73 V66 Q76.4 62 80.4 62 H88 V73Z', '#f2c14e', 1.7) +
        L('M80 67 h5', 1.3) +
        P('M88 63 h4 v3 h-4Z', RED, 1.1) +
        (l >= 2 ? P('M0 64 H19 V77 H3 Q0 77 0 73Z', '#3f6fb5', 1.8) + win(4, 66.4, 5) + win(11.6, 66.4, 5) + wheelArt(5, 81, 4.8, 1.5) + wheelArt(15.6, 80.4, 5.4, 1.5) : '') +
        (l >= 3 ? STAR(48, 27.8, 3.2) + flag(72, 47, '#f2c14e') + tub(94, 88, '#ffd23f') : ''),
    // la tonnellerie : l'atelier du bois et les barriques cerclées
    tonnellerie: l =>
        SHADOW(50, 87, 46, 3.4) +
        chimney(58, 22, 20) +
        (l >= 2 ? smoke(61, 16) : '') +
        wall(14, 46, 56, 40, '#d8b282') +
        roof(14, 70, 22, 47, '#8b4528') +
        C(42, 38, 5.4, '#a8693a', 1.8) +
        C(42, 38, 3.4, '#e2be82', 1.1) +
        R(34, 60, 22, 26, 1.2, '#4a2f1c', 1.9) +
        // le feu qui cintre les douelles
        F('M40 85 Q39 77 45 72 Q51 77 50 85Z', '#ff9a3c') +
        F('M42.6 85 Q42.6 80 45 77.6 Q47.6 80 47.4 85Z', '#ffe39d') +
        lit(F('M40 85 Q39 77 45 72 Q51 77 50 85Z', '#ffb84a') + F('M42.6 85 Q42.6 80 45 77.6 Q47.6 80 47.4 85Z', '#ffe39d')) +
        win(20, 58, 9) +
        L('M61 85 L65 60 M64 85 L68 60', 2.6, '#e2be82') +
        E(83, 74, 11, 12.4, '#a8693a', 0, 2.1) +
        E(83, 74, 7.6, 8.8, '#d9a66c', 0, 1.3) +
        L('M79 67 V81 M83 65.4 V82.6 M87 67 V81', 0.9, INK(0.42)) +
        C(83, 78, 1.2, O, 0.6) +
        (l >= 2 ? barrel(0, 74.6) + barrel(9.6, 74.6) + barrel(4.8, 63) : '') +
        (l >= 3 ? barrel(78, 50) + flag(14, 47, '#a81e2c') + STAR(42, 28.6, 3) : ''),
    // l'œnothèque : pierre dorée, vitrines de bouteilles, tonneau de dégustation
    oenotheque: l => {
        const shelf = x => bay(x, 56, 17, 20, '#f6e4b8') + L(`M${x} 66 h17`, 1.3) + [2.4, 6.2, 10, 13.2].map((d, k) => R(x + d, 60, 2, 5.4, 0.5, ['#2f6b3f', '#7a1f34', '#c9a23c', '#2f6b3f'][k], 0.7) + (l >= 2 ? R(x + d, 70, 2, 5.4, 0.5, ['#7a1f34', '#2f6b3f', '#7a1f34', '#c9a23c'][k], 0.7) : '')).join('');
        return (
            SHADOW(50, 87, 46, 3.4) +
            wall(13, 46, 74, 40, '#f5e6c8') +
            P('M7 48 L18 27 H82 L93 48Z', '#7a2340', 2.2) +
            F('M67 28 H81 L91 47 H71Z', O, 0.15) +
            L('M10.4 41.6 H89.6 M14 34.6 H86', 1, INK(0.36)) +
            roof(37, 63, 14, 47, '#7a2340', 3) +
            C(50, 38, 5.6, '#fff7e0', 1.6) +
            grapeBunch(50, 36) +
            shelf(18) +
            shelf(65) +
            arch(41, 57, 18, 29, '#4f1226') +
            (l >= 2 ? barrel(1, 74) + R(3.4, 67.6, 2.4, 6.4, 0.6, '#2f6b3f', 1) + P('M7.4 69 h3 v1.4 a1.5 1.5 0 0 1 -3 0Z', '#c8455c', 0.8) + L('M8.9 72 V74', 0.9) : '') +
            (l >= 3 ? STAR(50, 25, 4) + flag(18, 28, '#f2c14e') + flag(80, 28, '#f2c14e') + tub(94, 88, '#ffd23f') : '')
        );
    },
    // l'orangerie : grande verrière cintrée, agrumes en caisse
    orangerie: l => {
        const orange = (x, y, r) => C(x, y, r, '#58ab40', 1.6) + HL(x - r * 0.3, y - r * 0.4, r * 0.3, r * 0.17, -20, 0.5) + FC(x - r * 0.4, y + r * 0.2, 1.6, '#ff9a2e') + FC(x + r * 0.4, y - r * 0.1, 1.6, '#ff9a2e') + FC(x + r * 0.05, y + r * 0.6, 1.5, '#ff9a2e');
        const boxed = x => L(`M${x} 78 V72`, 2.2) + orange(x, 68, 6) + R(x - 5, 77.4, 10, 9, 1, '#fff6e2', 1.6) + L(`M${x - 5} 82 h10`, 0.9, INK(0.4));
        return (
            SHADOW(50, 87, 46, 3.4) +
            P('M12 78 V48 Q50 8 88 48 V78Z', '#c9ebfb', 2.2) +
            L('M28 78 V70 M72 78 V70', 2) +
            orange(28, 64, 8) +
            orange(72, 64, 8) +
            F('M18 76 V50 Q30 36 42 31 Q26 46 25 76Z', '#fff', 0.5) +
            L('M12 52 H88 M28 36 V78 M72 36 V78 M42 29.6 V78 M58 29.6 V78', 1.4, '#3d6a57') +
            L('M12 78 V48 Q50 8 88 48 V78', 2.2) +
            lit('<path d="M13.5 77 V49 Q50 10.5 86.5 49 V77Z" fill="#ffd97a" opacity=".5"/>') +
            R(9, 77, 82, 9, 1.2, '#efe3cb', 2) +
            L('M22 78 V85 M34 78 V85 M66 78 V85 M78 78 V85', 0.9, INK(0.36)) +
            arch(42, 56, 16, 30, '#4c7e68') +
            R(42.4, 25, 15.2, 5, 1, '#3d6a57', 1.6) +
            (l >= 2 ? boxed(6) + boxed(94) : '') +
            (l >= 3 ? L('M50 25 V19', 1.6) + STAR(50, 15.6, 5) + lantern(36, 88) + lantern(64, 88) : C(50, 23, 2.2, '#f2c14e', 1.3))
        );
    },
    // le pavillon des gourmets : kiosque à dôme de cuivre, comptoir garni
    kiosque: l =>
        SHADOW(50, 87, 44, 3.4) +
        F('M24 48 H76 V76 H24Z', '#fff6e2', 0.55) +
        [20, 80].map(x => R(x - 2.2, 46, 4.4, 30, 0.8, '#fffaf0', 1.7)).join('') +
        R(29, 62, 42, 14, 1.4, WOOD, 1.9) +
        R(26.6, 59.4, 46.8, 4, 1, '#f0d29c', 1.6) +
        // pièce montée, cloche et flacon sur le comptoir
        R(32, 53.6, 11, 5.6, 1, '#f6a5b5', 1.3) +
        R(34, 49.6, 7, 4, 0.8, '#fff', 1.2) +
        FC(37.5, 48, 1.7, '#e8364b') +
        P('M46.6 59 Q46.6 52.6 52 52.6 Q57.4 52.6 57.4 59Z', '#d9dee4', 1.4) +
        C(52, 51.8, 1.1, '#d9dee4', 1) +
        R(62, 51.6, 4, 7.6, 0.8, BURGUNDY, 1.2) +
        R(63, 48.4, 2, 3.4, 0.4, '#f2c14e', 0.8) +
        [38, 62].map(x => R(x - 1.6, 63.4, 3.2, 12.6, 0.4, '#8b5a2b', 1)).join('') +
        R(14, 76, 72, 5, 1, '#efe3cb', 1.8) +
        R(9, 81, 82, 5.4, 1, STONE, 1.8) +
        P('M10 48 Q18 22 50 18 Q82 22 90 48Z', '#3f9c84', 2.2) +
        P('M26 48 Q30 24 50 18 Q40 28 40 48Z M60 48 Q60 28 50 18 Q70 24 74 48Z', '#7cc9b2', 1.3) +
        F('M74 48 Q70 24 54 19 Q82 23 88 47Z', O, 0.13) +
        L('M10 48 q5 5 10 0 q5 5 10 0 q5 5 10 0 q5 5 10 0 q5 5 10 0 q5 5 10 0 q5 5 10 0 q5 5 10 0', 1.7) +
        L('M50 18 V12', 1.8) +
        C(50, 11, 2.4, '#f2c14e', 1.3) +
        (l >= 2 ? [25, 35, 45, 55, 65, 75].map((x, k) => P(`M${x - 2.6} 51.4 h5.2 l-2.6 4.6Z`, ['#e8364b', '#ffd23f', '#4b8ec2'][k % 3], 0.9)).join('') + tub(14, 87.6, '#e8364b') + tub(86, 87.6, '#e8364b') : '') +
        (l >= 3 ? STAR(50, 34, 5.4) + lantern(4, 88) + lantern(96, 88) : ''),
};
const WORK_EMBLEM = {
    table: () => R(38, 63, 24, 3.4, 0.8, '#fff', 1.6) + L('M42 66.4 V78 M58 66.4 V78', 2) + R(47, 56, 3.2, 7, 0.6, '#7a1f34', 1.2) + C(55, 61, 1.9, '#ffd23f', 1.1),
    pigeon: () => R(40, 58, 20, 14, 1, WOOD, 1.7) + P('M37 59 L50 50 L63 59Z', '#7a5a8c', 1.8) + C(46, 65, 2.6, '#4a3524', 1.2) + C(54, 65, 2.6, '#4a3524', 1.2) + L('M50 72 V79', 2.4),
    clock: () => dial(50, 65, 10),
    library: () => R(38, 71, 22, 5, 0.8, '#c8453a', 1.5) + R(41, 66, 20, 5, 0.8, '#3f6fb5', 1.5) + R(39, 61, 19, 5, 0.8, '#5ea43b', 1.5) + L('M42 73.5 h3 M45 68.5 h3 M43 63.5 h3', 1.2, '#fff6e2'),
    wheel: () => wheelArt(50, 66, 10.5),
    post: () => L('M50 79 V64', 2.6) + P('M41 65 V56 Q41 51.6 45.4 51.6 H60 V65Z', '#f2c14e', 1.8) + L('M46 58 h8', 1.5) + P('M60 53 h5 v3.6 h-5Z', RED, 1.2),
    tonnellerie: () => barrel(38, 65) + [53, 56.4, 59.8, 63.2].map((x, k) => L(`M${x} 77 L${x + 2} ${60 + k}`, 2.8, '#e2be82')).join(''),
    oenotheque: () => R(38, 66, 24, 11, 1, '#c99a5b', 1.8) + [41, 46.6, 52.2, 57.6].map((x, k) => R(x, 56, 3, 10, 0.8, k % 2 ? '#7a1f34' : '#2f6b3f', 1.2)).join(''),
    orangerie: () => L('M50 70 V64', 2.4) + C(50, 58, 7.6, '#58ab40', 1.8) + FC(47, 60, 1.9, '#ff9a2e') + FC(53, 57, 1.9, '#ff9a2e') + FC(50.6, 62.6, 1.8, '#ff9a2e') + R(44, 69, 12, 9, 1, '#fff6e2', 1.7),
    kiosque: () => R(39, 68, 22, 7, 1, '#f6a5b5', 1.6) + R(43, 61.6, 14, 6.4, 1, '#fff', 1.5) + FC(50, 59.4, 2.2, '#e8364b') + L('M36 76 H64', 2),
};
export const workPiece = (w, lvl) => (lvl && WORK_ART[w] ? WORK_ART[w](Math.min(lvl, 3)) : plot((WORK_EMBLEM[w] || WORK_EMBLEM.table)()));
export const workThumb = (w, lvl) => thumb(false, workPiece(w, lvl));

// ---------- Les deux plans : douze emplacements sur trois allées, un nom lisible sous chaque bâtiment ----------
const COLS = [46, 136, 226, 316],
    ROWS = [84, 186, 288],
    SCALE = 0.8;
const DOM_PLAN = [
    ['barn', 'Grange'],
    ['treilles', 'Treilles'],
    ['galerie', 'Galerie'],
    ['cargo', 'Piste'],
    ['field', 'Aide au champ'],
    ['kitchen', 'Cuisines'],
    ['plan', 'Intendance'],
    ['trade', 'Commerce'],
    ['annex', 'Annexes'],
    ['armand', 'Armand'],
    ['guests', 'Réception'],
    ['quay', 'Quai'],
];
const WORK_PLAN = [
    ['pigeon', 'Pigeonnier'],
    ['clock', 'Horloge'],
    ['library', 'Bibliothèque'],
    ['tonnellerie', 'Tonnellerie'],
    ['orangerie', 'Orangerie'],
    ['table', 'Table d’hôtes'],
    ['', ''],
    ['oenotheque', 'Œnothèque'],
    ['wheel', 'Charron'],
    ['post', 'Relais'],
    ['kiosque', 'Pavillon'],
    ['', ''],
];
const nameTag = (x0, y, name, on, ready) => {
    const w = name.length * 6.1 + 14,
        x = Math.min(Math.max(x0, w / 2 + 3), 357 - w / 2);
    return (
        `<rect x="${(x - w / 2).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="16" rx="8" fill="${on ? '#ffd76a' : '#fff6e2'}" stroke="${O}" stroke-width="1.8"/>` +
        `<text x="${x}" y="${y + 11.8}" font-size="11" font-weight="800" text-anchor="middle" fill="${O}" font-family="Nunito,sans-serif">${name}</text>` +
        (ready ? C(x + w / 2 - 2, y + 1.5, 4, '#f2b01e', 1.5) : '')
    );
};
const ALLEYS = 'M14 80 Q181 72 346 80 M14 182 Q181 174 346 182 M14 284 Q181 276 346 284 M181 76 V316';
function planSvg(slots, piece, { cls, label, ground, extra, sel, ready }) {
    const cells = slots.map(([id, name], k) => ({ id, name, x: COLS[k % 4], y: ROWS[Math.floor(k / 4)] })).filter(c => c.id);
    const at = c => `translate(${(c.x - 50 * SCALE).toFixed(1)} ${(c.y - 86 * SCALE).toFixed(1)}) scale(${SCALE})`;
    let houses = '',
        glows = '',
        tags = '';
    for (const c of cells) {
        const { svg, glow } = withLights(() => piece(c.id));
        const hit = `data-act="domFocusBldg" data-id="${c.id}"`;
        houses += `<g class="dom-bldg-hit" ${hit} transform="${at(c)}">${svg}</g>`;
        if (glow) glows += `<g transform="${at(c)}">${glow}</g>`;
        tags += `<g class="dom-bldg-hit" ${hit}>${nameTag(c.x, c.y + 3, c.name, sel === c.id, ready && ready.includes(c.id))}</g>`;
    }
    return (
        `<svg class="dom-scene${cls}" viewBox="0 0 360 316" role="img" aria-label="${label}">` +
        `<rect width="360" height="316" fill="#93d162"/>` +
        F('M0 0 H360 V34 Q270 22 180 31 Q90 40 0 24Z', '#84c454') +
        F('M0 118 Q110 104 220 114 T360 108 V170 Q250 150 150 166 T0 160Z', '#a5dc76', 0.6) +
        F('M0 224 Q110 208 220 218 T360 212 V316 H0Z', '#86c656', 0.7) +
        `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${ALLEYS}" stroke="#cfa974" stroke-width="15"/><path d="${ALLEYS}" stroke="#f5dfb0" stroke-width="11"/></g>` +
        ground +
        extra +
        houses +
        `<rect class="dom-night" width="360" height="316" fill="#181a46" pointer-events="none"/>` +
        `<g class="dom-glow" pointer-events="none">${glows}</g>` +
        tags +
        `</svg>`
    );
}
const paved = slots =>
    slots
        .map(([id], k) => (id && id !== 'quay' ? placette(COLS[k % 4], ROWS[Math.floor(k / 4)] - 2, 36, 6.4) : ''))
        .join('');

export function domaineScene(levels, { plan = 0, sel = '', ready = null } = {}) {
    const lv = b => (b === 'plan' ? plan : (levels && levels[b]) || 0);
    return planSvg(DOM_PLAN, b => domPiece(b, lv(b)), {
        cls: '',
        label: 'Vue du domaine',
        sel,
        ready,
        ground:
            // la rivière, sous le quai
            F('M262 316 Q262 262 300 246 Q330 236 360 238 V316Z', '#d9c698') +
            F('M269 316 Q270 268 304 253 Q332 244 360 246 V316Z', '#68beec') +
            F('M278 316 Q282 276 310 263 Q334 254 360 256 V316Z', '#489ad6') +
            paved(DOM_PLAN),
        extra: meuhPine(91, 66, 0.62) + meuhOak(271, 66, 0.6, '#e8364b') + meuhBirch(91, 168, 0.62) + meuhOak(271, 168, 0.6) + meuhOak(91, 270, 0.6, '#ffd23f') + meuhBush(203, 120, 0.8, '#f26a7e') + meuhBush(159, 222, 0.8, '#ffd23f'),
    });
}
export function worksScene(levels, { sel = '', ready = null } = {}) {
    return planSvg(WORK_PLAN, w => workPiece(w, (levels && levels[w]) || 0), {
        cls: ' works-scene',
        label: 'Les dépendances du domaine',
        sel,
        ready,
        ground: paved(WORK_PLAN) + placette(226, 184, 32, 12) + E(316, 278, 38, 16, '#68beec', 0, 2) + FE(312, 275, 26, 9, '#9ad8f5', 0.7),
        extra:
            meuhPine(91, 66, 0.62) +
            meuhOak(271, 66, 0.6) +
            meuhBirch(91, 168, 0.62) +
            meuhOak(181, 168, 0.56, '#ff9a2e') +
            fountain(226, 178, 1.35) +
            meuhBush(271, 176, 0.8, '#f26a7e') +
            meuhOak(91, 270, 0.6, '#e8364b') +
            meuhBirch(300, 258, 0.7) +
            meuhPine(340, 262, 0.8) +
            E(304, 280, 4.4, 2, '#5bae3f', -10, 1.2) +
            E(328, 284, 4, 1.8, '#5bae3f', 12, 1.2) +
            FC(305, 279, 1.3, '#f6a5b5'),
    });
}
