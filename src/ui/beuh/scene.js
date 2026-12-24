// Le décor de la cave : briques, tuyaux et tonneaux derrière les cartes.
import { P, L, R } from '../../art/kit.js';

const g = (t, s) => `<g transform="${t}">${s}</g>`;
const barrel = x =>
    g(
        `translate(${x} 0)`,
        P('M4 6 Q-4 50 4 98 L50 98 Q58 50 50 6Z', '#9a6236', 3) +
            L('M1 28 L53 28 M1 76 L53 76', 6) +
            L('M1 28 L53 28 M1 76 L53 76', 2.5, '#b9c2cf') +
            L('M18 8 L18 96 M36 8 L36 96', 1.6),
    );
const brick = [
    [1, 1],
    [29, 1],
    [-13, 19],
    [15, 19],
    [43, 19],
]
    .map(([x, y]) => `<rect x="${x}" y="${y}" width="26" height="16" rx="2"/>`)
    .join('');

export const beuhScene = () =>
    `<svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice"><defs>
        <pattern id="bh-br" width="56" height="36" patternUnits="userSpaceOnUse"><rect width="56" height="36" fill="#463a60"/><g fill="#5a4a78">${brick}</g></pattern>
        <radialGradient id="bh-gl" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#d9a8ff" stop-opacity=".7"/><stop offset="1" stop-color="#d9a8ff" stop-opacity="0"/></radialGradient></defs>
        <rect width="390" height="844" fill="url(#bh-br)"/><rect width="390" height="620" fill="url(#bh-gl)"/>
        ${L('M-5 40 L395 40', 13) + L('M-5 40 L395 40', 8, '#8a93a6') + L('M330 40 L330 640', 13) + L('M330 40 L330 640', 8, '#8a93a6') + R(319, 200, 22, 12, 3, '#c9b23a') + R(319, 470, 22, 12, 3, '#c9b23a')}
        <rect y="690" width="390" height="160" fill="#3b3150"/>${L('M-5 690 L395 690', 3.5)}
        ${g('translate(20 592)', barrel(0) + barrel(58))}
        ${g('translate(160 640)', R(0, 0, 74, 52, 3, '#b9874f', 3) + L('M0 17 L74 17 M0 35 L74 35 M12 0 L12 52 M62 0 L62 52', 2) + R(20, -38, 56, 38, 3, '#a8743f', 3) + L('M20 -19 L76 -19', 2))}</svg>`;
