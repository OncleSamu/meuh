// 1.266 : la maison de la famille, vue en coupe. Huit pièces, qui se meublent à chaque niveau.
// Cadre de 360 × 270. Le décor (jardin) et la maison sont séparés : la nuit, le jardin s'assombrit et la maison reste allumée.
import { C, E, F, FC, FE, L, O, P, R } from './kit.js';

const INK = o => `rgba(58,38,24,${o})`;
export const HOUSE_W = 360,
    HOUSE_H = 270;
// x, y, largeur, hauteur de chaque pièce (le bas de la pièce est son plancher)
export const ROOMS = {
    playroom: { x: 68, y: 46, w: 86, h: 50 },
    study: { x: 154, y: 46, w: 86, h: 50 },
    bedroom: { x: 44, y: 100, w: 72, h: 66 },
    nursery: { x: 116, y: 100, w: 70, h: 66 },
    kidsroom: { x: 186, y: 100, w: 78, h: 66 },
    kitchen: { x: 44, y: 170, w: 96, h: 70 },
    salon: { x: 140, y: 170, w: 124, h: 70 },
    veranda: { x: 264, y: 178, w: 68, h: 62 },
};
const WALL = { playroom: '#fbe3a8', study: '#cfe0d0', bedroom: '#f6cfd2', nursery: '#d3e8f3', kidsroom: '#dcd3ee', kitchen: '#f7dfb8', salon: '#d9e6c4', veranda: '#d8f0ee' };

// ---------------- les meubles : (0,0) est le coin haut gauche de la pièce, w × h sa taille ----------------
const frame = (x, y, w, h, c) => R(x, y, w, h, 1, '#fffaf0', 1.4) + F(`M${x + 1.6} ${y + h - 1.6} l${w * 0.3} ${-h * 0.45} l${w * 0.22} ${h * 0.2} l${w * 0.2} ${-h * 0.25} l${w * 0.12} ${h * 0.5}Z`, c);
const windowPane = (x, y, w = 15, h = 17, curtain = '#fffaf0') =>
    R(x, y, w, h, 1.5, '#a9d8f0', 1.7) + L(`M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}`, 1.1, '#fffaf0') + P(`M${x - 2} ${y - 1} h${w * 0.42} q-1 ${h * 0.5} -${w * 0.36} ${h * 0.8}Z`, curtain, 1.2) + P(`M${x + w + 2} ${y - 1} h${-w * 0.42} q1 ${h * 0.5} ${w * 0.36} ${h * 0.8}Z`, curtain, 1.2);
const plant = (x, y, k = 1) =>
    `<g transform="translate(${x} ${y}) scale(${k})">${P('M0 -6 Q-9 -10 -8 -17 Q-2 -14 0 -7 Q-1 -17 3 -21 Q7 -14 1 -6 Q7 -13 10 -11 Q9 -6 0 -5Z', '#6cc04a', 1.4)}${P('M-5 -6 H5 L4 0 H-4Z', '#c9693a', 1.5)}</g>`;
const rug = (x, y, w, c) => E(x, y, w / 2, 3, c, 0, 1.3);
const lampHang = (x, len, c = '#e8c35a') => L(`M${x} 0 V${len}`, 1.2) + P(`M${x - 6} ${len + 6} Q${x} ${len - 4} ${x + 6} ${len + 6}Z`, c, 1.4) + FC(x, len + 7, 1.8, '#fff3b0');
const shelf = (x, y, w, h, rows = 3) => {
    let s = R(x, y, w, h, 1, '#a9713f', 1.7);
    const cols = ['#e2582f', '#3f8fd0', '#4aa860', '#e8c35a', '#a864c8'];
    for (let r = 0; r < rows; r++) {
        const yy = y + 2 + (r * (h - 2)) / rows,
            hh = (h - 2) / rows - 2.4;
        s += F(`M${x + 1.6} ${yy} h${w - 3.2} v${hh} h${-(w - 3.2)}Z`, '#5d3a1e', 0.75);
        for (let k = 0; k < Math.floor((w - 4) / 3); k++) if ((k + r) % 5 !== 3) s += F(`M${x + 2.4 + k * 3} ${yy + 1.4} h2.2 v${hh - 1.4} h-2.2Z`, cols[(k + r * 2) % 5]);
    }
    return s;
};

const FURN = {
    bedroom: (l, w, h) =>
        windowPane(9, 12, 14, 16, '#f29bb0') +
        frame(33, 11, 15, 11, '#6cc04a') +
        P(`M26 ${h - 14} V${h - 31} Q28 ${h - 35} 32 ${h - 34} H32 V${h - 14}Z`, '#8b5a32', 1.8) +
        R(28, h - 15, 38, 9, 2, '#fffaf0', 1.7) +
        P(`M38 ${h - 21} Q52 ${h - 24} 66 ${h - 20} V${h - 7} H38Z`, '#e2586a', 1.8) +
        L(`M44 ${h - 21} V${h - 8} M52 ${h - 22} V${h - 8} M60 ${h - 21} V${h - 8}`, 1, 'rgba(255,255,255,.55)') +
        R(30, h - 23, 10, 7, 3, '#fffaf0', 1.5) +
        L(`M30 ${h - 6} V${h - 1} M64 ${h - 6} V${h - 1}`, 2.4) +
        R(9, h - 14, 12, 13, 1, '#a9713f', 1.7) + L(`M10 ${h - 8} H20`, 1) + P(`M11 ${h - 20} h8 l-1.6 -7 h-4.8Z`, '#ffe9a8', 1.4) + L(`M15 ${h - 20} V${h - 14}`, 1.4),
    salon: (l, w, h) =>
        windowPane(12, 13, 20, 20, '#e8a93a') +
        // la cheminée
        R(90, h - 40, 26, 40, 1, '#b9a894', 1.9) + L(`M91 ${h - 32} H115 M97 ${h - 40} V${h - 32} M108 ${h - 40} V${h - 32}`, 0.9, INK(0.4)) + R(86, h - 43, 34, 5, 1, '#8b5a32', 1.7) +
        P(`M96 ${h - 1} V${h - 18} Q103 ${h - 26} 110 ${h - 18} V${h - 1}Z`, '#3a2618', 1.5) + `<g class="cm-flame">${P(`M103 ${h - 3} Q97 ${h - 8} 101 ${h - 15} Q103 ${h - 12} 105 ${h - 14} Q109 ${h - 8} 103 ${h - 3}Z`, '#f08a2a', 1.2)}</g>` +
        // le canapé
        P(`M8 ${h - 6} V${h - 19} Q8 ${h - 24} 13 ${h - 24} H45 Q50 ${h - 24} 50 ${h - 19} V${h - 6}Z`, '#3f9a90', 1.9) + R(5, h - 17, 8, 13, 3, '#4db3a8', 1.7) + R(45, h - 17, 8, 13, 3, '#4db3a8', 1.7) + L(`M29 ${h - 23} V${h - 7} M13 ${h - 11} H45`, 1.1, INK(0.45)) +
        (l > 1 ? frame(42, 12, 20, 14, '#5b9bd5') + rug(62, h - 1.5, 44, '#e2582f') + R(97, h - 51, 5, 8, 1, '#5b9bd5', 1.3) + C(110, h - 47, 3.6, '#fffaf0', 1.4) + L(`M110 ${h - 49} V${h - 47} H112`, 0.9) : '') +
        (l > 2 ? shelf(66, h - 38, 18, 38, 4) + lampHang(62, 6) + R(16, h - 20, 8, 7, 2, '#ffd84a', 1.3) + R(34, h - 20, 8, 7, 2, '#f29bb0', 1.3) : ''),
    nursery: (l, w, h) =>
        windowPane(8, 12, 14, 16, '#9ec4e0') +
        L(`M44 0 V9 M32 11 H56 M34 11 V17 M44 9 V19 M54 11 V16`, 1.1) + C(34, 19, 2.6, '#ffd84a', 1.2) + P('M41.5 21 q2.5 -4 5 0 q-2.5 4 -5 0Z', '#f29bb0', 1.2) + C(54, 18, 2.6, '#9be06b', 1.2) +
        P(`M27 ${h - 20} Q29 ${h - 6} 36 ${h - 6} H55 Q62 ${h - 6} 63 ${h - 27} Q56 ${h - 31} 53 ${h - 20}Z`, '#fffaf0', 1.9) + L(`M34 ${h - 19} V${h - 7} M41 ${h - 19} V${h - 7} M48 ${h - 19} V${h - 7}`, 1.1, INK(0.4)) +
        P(`M27 ${h - 20} H53 Q50 ${h - 26} 41 ${h - 25} Q30 ${h - 26} 27 ${h - 20}Z`, '#8fd0ee', 1.5) + L(`M27 ${h - 4} Q45 ${h + 2} 63 ${h - 4}`, 2.4) +
        C(13, h - 6, 5, '#c98a4b', 1.6) + C(13, h - 13.6, 3.8, '#c98a4b', 1.5) + C(10, h - 17, 1.6, '#c98a4b', 1.2) + C(16, h - 17, 1.6, '#c98a4b', 1.2),
    kidsroom: (l, w, h) =>
        windowPane(9, 12, 14, 16, '#b9a2dc') +
        L(`M34 ${h - 1} V${h - 46} M72 ${h - 1} V${h - 46}`, 3.2) +
        R(33, h - 16, 40, 7, 1.5, '#fffaf0', 1.6) + P(`M43 ${h - 19} H73 V${h - 9} H43Z`, '#3f8fd0', 1.6) + R(35, h - 21, 8, 6, 2.4, '#fffaf0', 1.3) +
        R(33, h - 38, 40, 7, 1.5, '#fffaf0', 1.6) + P(`M43 ${h - 41} H73 V${h - 31} H43Z`, '#4aa860', 1.6) + R(35, h - 43, 8, 6, 2.4, '#fffaf0', 1.3) +
        (l > 1 ? R(7, h - 11, 20, 7, 1.5, '#fffaf0', 1.5) + P(`M13 ${h - 14} H27 V${h - 4} H13Z`, '#f0953a', 1.5) + L(`M8 ${h - 4} V${h - 1} M26 ${h - 4} V${h - 1}`, 2) + P('M27 8 l1.4 3 l3.2 .3 l-2.4 2.2 l.7 3.2 l-2.9 -1.7 l-2.9 1.7 l.7 -3.2 l-2.4 -2.2 l3.2 -.3Z', '#ffd84a', 1.1) : plant(18, h - 1, 0.8)),
    playroom: (l, w, h) =>
        P(`M8 ${h - 1} V${h - 13} H26 V${h - 1}Z`, '#e2582f', 1.7) + FC(12, h - 15, 3, '#3f8fd0') + C(12, h - 15, 3, '#3f8fd0', 1.2) + C(19, h - 15.4, 3.4, '#ffd84a', 1.2) + L(`M9 ${h - 8} H25`, 1, '#fff4dc') +
        R(34, h - 9, 9, 8, 1, '#4aa860', 1.5) + R(43, h - 9, 9, 8, 1, '#ffd84a', 1.5) + R(38.5, h - 17, 9, 8, 1, '#3f8fd0', 1.5) +
        windowPane(36, 7, 15, 13, '#f29bb0') +
        (l > 1 ? L(`M60 ${h - 2} Q69 ${h - 6} 80 ${h - 2}`, 2) + P(`M62 ${h - 7} L64 ${h - 15} H73 L76 ${h - 20} L80 ${h - 17} L77 ${h - 13} L76 ${h - 5} H73 V${h - 9} H67 V${h - 5} H63Z`, '#c98a4b', 1.6) : '') +
        (l > 2 ? P(`M54 ${h - 1} L60 ${h - 24} L67 ${h - 1}Z`, '#fff4dc', 1.5) + F(`M57.4 ${h - 14} L58.8 ${h - 19} H61.6 L63 ${h - 14}Z M55 ${h - 5} L56 ${h - 9} H64.6 L65.8 ${h - 5}Z`, '#e2582f') + L('M22 13 L28 9 M22 13 l3 1 M28 9 l0 3', 1) + P('M17 9 l5 -4 l3 6 l-6 4Z', '#a864c8', 1.2) : ''),
    study: (l, w, h) =>
        windowPane(30, 7, 15, 13, '#8fcf68') +
        R(26, h - 19, 34, 4, 1, '#a9713f', 1.7) + L(`M29 ${h - 15} V${h - 1} M57 ${h - 15} V${h - 1}`, 2.4) + R(44, h - 15, 12, 8, 1, '#8b5a32', 1.4) +
        L(`M52 ${h - 19} V${h - 25} L46 ${h - 30}`, 1.5) + P(`M42 ${h - 28} L46 ${h - 33} L50 ${h - 29}Z`, '#e2582f', 1.3) + R(31, h - 22, 9, 3, 0.6, '#3f8fd0', 1.2) + R(32, h - 25, 8, 3, 0.6, '#ffd84a', 1.2) +
        L(`M20 ${h - 1} V${h - 10} H12 V${h - 1} M12 ${h - 10} V${h - 21}`, 2.2) +
        (l > 1 ? shelf(64, h - 29, 14, 28, 3) : '') +
        (l > 2 ? C(20, 16, 6, '#8fd0ee', 1.4) + F('M16 15 q3 -4 5 -1 q-1 4 -4 4Z', '#6cc04a') + L('M13 23 H27', 1.4) + rug(36, h - 1, 30, '#7a5fb0') : ''),
    kitchen: (l, w, h) =>
        R(6, h - 28, 24, 27, 1.5, '#6d7178', 1.8) + R(10, h - 18, 16, 12, 1, '#3a2618', 1.3) + F(`M12 ${h - 8} q2 -6 4 -3 q2 -5 4 -1 q2 -2 4 4Z`, '#f08a2a') + L(`M9 ${h - 23} H27`, 1.1, '#fff4dc') + P(`M11 ${h - 28} V${h - 35} H24 V${h - 28}Z`, '#c9563a', 1.5) + L(`M9 ${h - 34} H26`, 1.4) + P(`M8 0 H28 L25 10 H11Z`, '#c9bfae', 1.5) +
        windowPane(41, 12, 16, 17, '#e2582f') +
        R(66, 12, 24, 13, 1, '#a9713f', 1.6) + L('M78 12 V25 M75 19 V20 M81 19 V20', 1.1) +
        R(42, h - 18, 48, 4, 1, '#c98a4b', 1.8) + L(`M47 ${h - 14} V${h - 1} M85 ${h - 14} V${h - 1}`, 2.6) +
        C(56, h - 21, 4, '#e2412f', 1.3) + P(`M62 ${h - 18} q0 -6 8 -6 q8 0 8 6Z`, '#e8c98a', 1.4) +
        (l > 1 ? L(`M66 32 H90`, 1.4) + [69, 76, 83, 88].map((x, i) => P(`M${x - 2.4} 33 h4.8 v${5 + (i % 2) * 2} h-4.8Z`, ['#d08a4a', '#c9bfae', '#d08a4a', '#c9bfae'][i], 1.1)).join('') + R(81, h - 25, 5, 7, 1, '#4aa860', 1.2) : ''),
    veranda: (l, w, h) =>
        plant(13, h - 1, 1.05) + P(`M26 ${h - 1} V${h - 9} H46 V${h - 1}Z`, '#a9713f', 1.6) + [29, 36, 43].map((x, i) => L(`M${x} ${h - 9} V${h - 16}`, 1.6, '#4f9a37') + C(x, h - 17, 3, ['#f06292', '#ffd84a', '#fffaf0'][i], 1.2)).join('') +
        (l > 1 ? plant(57, h - 1, 1.35) + L(`M20 14 V22`, 1) + P('M14 22 H26 L24 28 H16Z', '#c9693a', 1.3) + C(16, 21, 2.6, '#6cc04a', 1.1) + C(24, 21, 2.6, '#6cc04a', 1.1) + C(20, 19.6, 3, '#f29bb0', 1.1) : ''),
};

// une pièce à construire : les murs nus, une échelle et deux planches
const bare = (w, h) =>
    F(`M0 0 H${w} V${h} H0Z`, '#cdbb9c') +
    L([...Array(Math.floor(h / 12))].map((_, k) => `M2 ${12 * (k + 1) - 4} H${w - 2}`).join(' '), 0.9, INK(0.16)) +
    L(`M${w - 22} ${h - 1} L${w - 17} ${h - 32} M${w - 13} ${h - 1} L${w - 9} ${h - 32} M${w - 20.6} ${h - 10} h9 M${w - 19.4} ${h - 18} h9 M${w - 18.2} ${h - 26} h9`, 1.7, '#8b5a32') +
    R(8, h - 5, 26, 4, 0.8, '#c98a4b', 1.3) + R(11, h - 9, 24, 4, 0.8, '#d9a66a', 1.3);

const room = (id, lvl) => {
    const { x, y, w, h } = ROOMS[id];
    const body = lvl
        ? F(`M0 0 H${w} V${h} H0Z`, WALL[id]) + F(`M0 0 H${w} V4 H0Z`, O, 0.1) + F(`M0 ${h - 4} H${w} V${h} H0Z`, '#c08a52') + (FURN[id] ? FURN[id](lvl, w, h) : '')
        : bare(w, h);
    return `<g transform="translate(${x} ${y})">${body}</g>`;
};

// le jardin, derrière la maison (les couleurs suivent la saison : classes cmg-*)
export const gardenBg = () =>
    `<svg class="cm-bg" viewBox="0 0 ${HOUSE_W} ${HOUSE_H}" aria-hidden="true">
        <rect class="fh-sky" width="360" height="270"/>
        <path d="M40 40 q4 -12 16 -8 q8 -10 18 0 q12 0 10 10 H38 Q34 44 40 40Z" fill="#fff" opacity=".85" transform="translate(-34 -8) scale(.8)"/>
        <path d="M40 40 q4 -12 16 -8 q8 -10 18 0 q12 0 10 10 H38 Q34 44 40 40Z" fill="#fff" opacity=".85" transform="translate(262 4) scale(.85)"/>
        <path class="cmg-wood" d="M0 196 Q40 168 96 186 T220 180 T360 176 V270 H0Z"/>
        <path class="cmg-a" d="M0 222 Q90 208 180 218 T360 212 V270 H0Z"/>
        <path d="M0 262 Q180 250 360 262 V270 H0Z" class="cmg-c"/>
        ${L('M18 236 V192', 5.4)}${L('M18 236 V192', 2.8, '#8b5a32')}
        <path class="cmg-bush" d="M2 186 Q-6 170 6 162 Q10 146 24 152 Q38 154 36 168 Q44 182 30 190 Q14 198 2 186Z" stroke="${O}" stroke-width="2"/>
        ${FE(12, 164, 5, 2.6, '#fff', 0.3, -25)}
        ${L('M0 246 H40 M330 246 H360', 2, '#fff4dc')}${[4, 14, 24, 34, 338, 348, 358].map(x => R(x - 2.6, 236, 5.2, 18, 1.4, '#fff4dc', 1.4)).join('')}
    </svg>`;

// la maison : levels = { bedroom: 1, … }
export const houseSvg = levels =>
    `<svg class="cm-bg fh-house" viewBox="0 0 ${HOUSE_W} ${HOUSE_H}" aria-hidden="true">
        ${FE(186, 250, 156, 7, '#000', 0.16)}
        <path d="M192 268 Q196 254 200 246 H222 Q228 256 234 268Z" fill="#e2cb92" stroke="#b9995c" stroke-width="1.6"/>
        ${R(214, 8, 17, 34, 1.5, '#b9a894', 2)}${R(211, 5, 23, 7, 1.5, '#c9bfae', 1.8)}
        ${P('M40 240 V98 L66 44 L154 20 L242 44 L268 98 V240Z', '#fff4dc', 2.6)}
        ${Object.keys(ROOMS).filter(id => id !== 'veranda').map(id => room(id, levels[id] || 0)).join('')}
        ${F('M69 46 L44 97 H69Z', levels.playroom ? WALL.playroom : '#cdbb9c')}${F('M239 46 L264 97 H239Z', levels.study ? WALL.study : '#cdbb9c')}${F('M46 92 H69 V96 H44Z', levels.playroom ? '#c08a52' : '#cdbb9c')}${F('M239 92 H262 L264 96 H239Z', levels.study ? '#c08a52' : '#cdbb9c')}
        ${F('M68 46 L154 23 L240 46Z', '#e8d3a6')}
        ${L('M154 46 V97 M116 100 V166 M186 100 V166 M140 170 V240', 3)}
        ${R(38, 95.5, 232, 5, 1.5, '#a9713f', 1.9)}${R(38, 165.5, 232, 5, 1.5, '#a9713f', 1.9)}
        ${L('M44 98 V240 M264 98 V240', 4)}
        ${P('M26 100 L56 38 L154 10 L252 38 L282 100 L270 102 L244 47 L154 22 L64 47 L38 102Z', '#c0563b', 2.5)}
        ${F('M154 12 L250 39 L279 99 L271 100 L245 45 L154 20Z', '#000', 0.14)}
        ${L('M52 49 L62 53 M45 63 L56 67 M38 78 L49 82 M256 49 L246 53 M263 63 L252 67 M270 78 L259 82 M92 29 L95 37 M122 20 L124 29 M186 20 L184 29 M216 29 L213 37', 1.2, INK(0.4))}
        ${levels.veranda ? P('M264 178 H336 V240 H264Z', '#e9f7f5', 2.2) + room('veranda', levels.veranda) + L('M287 179 V239 M310 179 V239 M265 200 H335', 1.3, 'rgba(255,255,255,.9)') + P('M262 180 L268 166 H328 L340 180Z', '#a9dcd6', 2.2) + L('M286 167 L285 179 M307 167 L311 179', 1.2, '#fffaf0') + L('M334 180 V240', 2.6) : `<path d="M266 178 H332 V240" fill="none" stroke="${INK(0.55)}" stroke-width="2" stroke-dasharray="5 5"/>`}
        ${R(36, 239, 234, 7, 1.5, '#b9a894', 2)}${levels.veranda ? R(262, 239, 78, 7, 1.5, '#b9a894', 2) : ''}
    </svg>`;
