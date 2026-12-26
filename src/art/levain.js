// Le levain (1.272) : un bocal vivant. Quatre humeurs, quatre caractères (la couleur de la pâte), cinq âges (la parure du bocal).
import { ui, O, P, R, L, F, FC, FE, HL, SHADOW } from './kit.js';

// pâte, ombre, dessus éclairé
const DOUGH = {
    doux: ['#f8e9c6', '#e0c48c', '#fff7e2'],
    corse: ['#c79d6e', '#96693c', '#dfbd92'],
    parfume: ['#f7cd82', '#d99a44', '#ffe6b0'],
    equilibre: ['#ecd2a0', '#c9a062', '#fae9c6'],
};
// jusqu'où monte la pâte dans le bocal
const LEVEL = { dort: 45, faim: 38, leve: 25, deborde: 18 };
// le bocal : col, épaules, ventre
const JAR = 'M20 17 L20 20.5 Q12.5 23 12.5 30 L12.5 50 Q12.5 56.5 19 56.5 L45 56.5 Q51.5 56.5 51.5 50 L51.5 30 Q51.5 23 44 20.5 L44 17Z';

// la largeur intérieure à une hauteur donnée
const half = y => (y >= 30 ? 18 : y >= 21 ? 18 - (30 - y) * 0.62 : 11);

function dough(mood, kind) {
    const [body, shade, top] = DOUGH[kind];
    const y = LEVEL[mood],
        w = half(y),
        l = 32 - w,
        r = 32 + w;
    const side = y < 30 ? `Q13.7 26 13.7 31` : '';
    const sideR = y < 30 ? `Q50.3 26 ${r} ${y}` : `L${r} ${y}`;
    let s = F(`M${l} ${y} ${side} L13.7 50 Q13.7 55.3 19 55.3 L45 55.3 Q50.3 55.3 50.3 50 L50.3 ${Math.max(y, 31)} ${sideR}Z`, body);
    s += F(`M50.3 ${Math.max(y, 31)} L50.3 50 Q50.3 55.3 45 55.3 L19 55.3 Q15.5 55.3 14.4 52.6 Q34 55 41 49 Q45.5 44 45 ${Math.max(y, 31)}Z`, shade, 0.7);
    if (mood === 'deborde') {
        // la pâte passe le col, se bombe et coule d'un côté
        s += F('M21 24 L21 14 L43 14 L43 24Z', body);
    } else if (mood === 'dort') {
        // l'eau grise remonte quand il dort
        s += F(`M${l} ${y - 4} L${r} ${y - 4} L${r} ${y} L${l} ${y}Z`, '#a39a86', 0.85) + L(`M${l + 1} ${y - 4} L${r - 1} ${y - 4}`, 1.3, '#c9c2b0');
    } else s += FE(32, y, w - 0.4, mood === 'leve' ? 3 : 2, top) + L(`M${l + 0.6} ${y} Q32 ${y + (mood === 'leve' ? 5 : 3.4)} ${r - 0.6} ${y}`, 1.1, shade);
    // ce qu'il a mangé se voit dans la pâte
    const dots = [[19, 50], [27, 47.5], [36, 51], [44, 48], [23, 43.5], [40, 43]].filter(([, dy]) => dy > y + 3);
    if (kind === 'corse') s += dots.map(([x, dy], i) => FE(x, dy, 1.5, 0.9, '#6e4522', 0.85, i * 40)).join('');
    if (kind === 'parfume') s += dots.map(([x, dy], i) => FC(x, dy, 1.4, i % 2 ? '#d9534f' : '#e8902c', 0.9)).join('');
    return s;
}

// les bulles : grosses et nombreuses quand il est en forme. La classe les fait monter sur la fiche.
const BUBBLES = {
    dort: [[24, 50, 1.1]],
    faim: [[21, 46, 1.6], [33, 50, 1.4], [43, 45, 1.8]],
    leve: [[20, 46, 2.3], [28, 39, 2.9], [38, 47, 2.6], [44, 37, 2.2], [34, 32, 2], [21, 33, 1.7]],
    deborde: [[20, 47, 2.7], [29, 41, 3.2], [40, 48, 3], [44, 37, 2.6], [35, 32, 2.6], [21, 34, 2.3], [28, 26, 1.9]],
};
const bubbles = (mood, kind) =>
    BUBBLES[mood].map(([x, y, r], i) => `<g class="lv-bub b${i % 4}"><circle cx="${x}" cy="${y}" r="${r}" fill="${DOUGH[kind][2]}" stroke="${DOUGH[kind][1]}" stroke-width="1"/>${r > 2 ? FC(x - r * 0.3, y - r * 0.35, r * 0.28, '#fff', 0.9) : ''}</g>`).join('');

const ear = (x, y, a) =>
    `<g transform="translate(${x} ${y}) rotate(${a})">${L('M0 0 L0 -17', 2.6)}${L('M0 0 L0 -17', 1.2, '#d9a733')}${[-6, -9.5, -13]
        .map(k => `<path d="M0 ${k} q-4.4 -.6 -4 -4.6 q3.6 .6 4 4.6Z M0 ${k} q4.4 -.6 4 -4.6 q-3.6 .6 -4 4.6Z" fill="#f2c64b" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>`)
        .join('')}<path d="M0 -15.5 q-2.6 -2.6 0 -6 q2.6 3.4 0 6Z" fill="#f2c64b" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/></g>`;

// la parure : elle s'ajoute avec l'âge
function finery(tier) {
    let s = '';
    if (tier === 0) s += L('M12.6 38 Q32 42 51.4 38', 3.4) + L('M12.6 38 Q32 42 51.4 38', 1.7, '#d9483b');
    if (tier >= 1)
        s +=
            P('M23 37 L41 37 L41 49 L23 49Z', tier >= 4 ? '#fff3cf' : '#e6c48f', 1.7) +
            // un petit épi dessiné à la plume
            L('M27 47 L37 39', 1.4, '#8a5a2b') +
            [[29.4, 45], [32, 43], [34.6, 41]].map(([x, y]) => FE(x - 1.2, y - 1.6, 2.1, 1.1, '#8a5a2b', 1, -75) + FE(x + 1.6, y + 1, 2.1, 1.1, '#8a5a2b', 1, -5)).join('');
    return s;
}
const neckTie = tier =>
    tier < 2
        ? ''
        : // un ruban à carreaux noué au col
          P('M18.4 19 Q32 23 45.6 19 L46.2 23.2 Q32 27.4 17.8 23.2Z', tier >= 3 ? '#4f8fc4' : '#d9483b', 1.7) +
          L('M23 20.6 L22.4 25 M28 21.5 L27.8 26 M36 21.5 L36.2 26 M41 20.6 L41.6 25', 1.2, 'rgba(255,255,255,.75)') +
          P('M46 21 L53 17.5 L53.5 22 L47.5 23Z', tier >= 3 ? '#4f8fc4' : '#d9483b', 1.5) +
          P('M46.5 22.5 L52.5 26 L50 29 L46 24.6Z', tier >= 3 ? '#3b76a8' : '#b8382d', 1.5);

export function levainPot(mood, kind = 'doux', tier = 0) {
    const [body, shade, top] = DOUGH[kind];
    const pore = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${top}" stroke="${shade}" stroke-width="1"/>`;
    let s = SHADOW(32, 58.5, 23, 3);
    if (tier >= 4) s += ear(11, 54, -20) + ear(53, 54, 20);
    if (tier >= 3) s += P('M9 55 L55 55 L53 60.5 L11 60.5Z', '#a8703a', 1.9) + L('M14 57.6 L40 57.6', 1.2, '#cf9a5e');
    s += F(JAR, '#dff0f2', 0.95) + dough(mood, kind) + bubbles(mood, kind) + `<path d="${JAR}" fill="none" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += L('M16.8 32 L16.8 47', 2.4, 'rgba(255,255,255,.75)') + L('M16.8 50.5 L16.8 51', 2.4, 'rgba(255,255,255,.75)');
    s += finery(tier);
    // le bord du verre
    const rim = R(18, 13.6, 28, 4.6, 2.2, tier >= 4 ? '#f2c64b' : tier >= 3 ? '#d08a4e' : '#eef8f9', 1.9);
    if (mood === 'deborde')
        s +=
            rim +
            neckTie(tier) +
            `<g class="lv-dome">${P('M17 16.5 C14.5 6.5 24 4 32 4 C40.5 4 49 6.5 47.4 15.5 C47.4 19 48.8 23 47 26.4 C45.4 29 42.6 27.6 42.8 24.4 C43 21.6 42 19 39 18.8 C33 18.6 30 19.4 27 19 C25.4 18.8 25.6 22.6 23.4 22.6 C20.6 22.6 21.6 18.4 17 16.5Z', body, 2)}${F('M45.8 11 C47.4 16 47.6 21 46.4 24.6 C45.2 27 43.6 26 43.8 23.6 C44 20 42.4 17.4 38.6 17.2 C43.4 16 45.4 14 45.8 11Z', shade, 0.75)}${HL(25, 9, 5, 2.1, -20, 0.75)}${pore(36, 9.4, 2)}${pore(29.4, 14, 1.4)}${pore(41, 13.4, 1.5)}${pore(22, 13.4, 1.1)}</g>`;
    else if (mood === 'dort')
        // un torchon posé dessus
        s +=
            neckTie(tier) +
            P('M15.5 21.5 Q17 9.5 32 9.5 Q47 9.5 48.5 21.5 L44 19.6 L40 22.6 L35.6 20 L31 23 L26.4 20 L21.6 22.6Z', '#fbf3df', 2) +
            L('M20.5 13.8 Q32 17.5 43.5 13.8', 1.5, '#d9483b') +
            L('M18 17.4 Q32 21 46 17.4', 1.5, '#d9483b') +
            `<g class="lv-zz">${L('M50 5.5 L55.5 5.5 L50 11.5 L55.5 11.5', 2.1, '#5b6f8f')}${L('M57.5 1.5 L61 1.5 L57.5 5.4 L61 5.4', 1.7, '#5b6f8f')}</g>`;
    else s += rim + L('M21.5 15.4 L30 15.4', 1.3, '#fff') + neckTie(tier);
    return s;
}

export const LEVAIN_MOODS = ['dort', 'faim', 'leve', 'deborde'];
for (const m of LEVAIN_MOODS) for (const k of Object.keys(DOUGH)) for (let t = 0; t < 5; t++) ui[`lv_${m}_${k}_${t}`] = () => levainPot(m, k, t);
