// Le tournoi de poker (1.284) : la coupe du Trèfle et le podium.
import { C, E, F, HL, L, O, P, R, SHADOW, ui } from '../kit.js';
import { clover, GOLD } from './casino.js';

const GOLD_D = '#c48a26';
const coupe =
    // les anses, puis le calice, le pied et le socle
    L('M17 14 C4 12 5 31 20 32', 6.6) +
    L('M47 14 C60 12 59 31 44 32', 6.6) +
    L('M17 14 C4 12 5 31 20 32', 2.6, GOLD) +
    L('M47 14 C60 12 59 31 44 32', 2.6, GOLD) +
    P('M27 38 L37 38 L36 46 L28 46Z', GOLD_D, 2.2) +
    P('M15 9 L49 9 C49 28 44 40 32 40 C20 40 15 28 15 9Z', GOLD, 2.5) +
    F('M42 11 L47.6 11 C47.4 27 43 37 34 38.6 C41 33 42.6 22 42 11Z', GOLD_D) +
    E(32, 9.4, 17, 3.6, '#fff0b8', 0, 2.2) +
    C(32, 24, 9.6, '#fff7e0', 1.9) +
    clover(32, 23.6, 0.74, '#3f8f4e', 1.3) +
    HL(20.4, 19, 1.7, 5.6, -6, 0.75);
Object.assign(ui, {
    casCoupe: () =>
        SHADOW(32, 60, 19, 2.8) +
        coupe +
        R(21, 45, 22, 5, 2, GOLD, 2.2) +
        P('M17 50 L47 50 L49 59.6 L15 59.6Z', '#5b2a1c', 2.4) +
        R(24, 52.4, 16, 4.4, 1.2, '#ffe39a', 1.4) +
        HL(20, 53.6, 1.2, 2.4, 0, 0.3),
});
// les trois marches ; les visages se posent par-dessus
export const podium = `<svg viewBox="0 0 300 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
${E(150, 122, 142, 8, '#1d070c', 0, 0).replace('/>', ' opacity=".4"/>')}
${P('M14 72 H104 V122 H14Z', '#c9d2d8', 2.6)}${F('M15.4 73.4 H103 V80 H15.4Z', '#eef2f4')}
${P('M196 84 H286 V122 H196Z', '#cf8a52', 2.6)}${F('M197.4 85.4 H285 V92 H197.4Z', '#eab07c')}
${P('M100 44 H200 V122 H100Z', GOLD, 2.6)}${F('M101.4 45.4 H198.6 V53 H101.4Z', '#fff0b8')}
${[[59, 107, 2], [241, 112, 3], [150, 96, 1]].map(([x, y, n]) => `<circle cx="${x}" cy="${y - 8}" r="13" fill="#fff7e0" stroke="${O}" stroke-width="2.2"/><text x="${x}" y="${y - 1.6}" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="18" fill="${O}">${n}</text>`).join('')}</svg>`;
