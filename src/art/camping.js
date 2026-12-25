// 1.101 : le camping de la vallée, dessiné : le terrain, les tentes, les cabanes de résidents, les aménagements, le feu de camp.
import { svg, P, R, L, E, C, F, FC, FE, O, ui } from './kit.js';
import { treeBase } from './plants.js';
const inner = s => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

export const TENT_COLORS = ['#e2582f', '#3f8fd0', '#e0b030', '#4aa860', '#a864c8', '#e8789a'];
export const CABIN_COLORS = ['#d9a66a', '#b9d08a', '#9ec4e0', '#e0b8a0', '#d4c28a'];

const INK = o => `rgba(58,38,24,${o})`;
const lamp = (x, y) => L(`M${x} ${y - 5} V${y - 2}`, 1.2) + `<g class="cm-win">${R(x - 2, y - 2, 4, 5, 1, '#ffe9a8', 1.2)}</g>`;
// 1.266 : une tente par type de campeur ; on reconnaît qui est là avant de toucher
// la canadienne : le pêcheur, sa canne contre la toile
const canadian = c =>
    FE(32, 57, 28, 3.4, '#000', 0.16) +
    L('M32 12 L3 57 M32 12 L61 57', 1.1, INK(0.55)) +
    P('M7 55 L32 12 L57 55Z', c, 2.4) +
    F('M32 12 L57 55 H41Z', '#000', 0.17) +
    F('M32 12 L7 55 H12 L32 19Z', '#fff', 0.24) +
    P('M24 55 L32 32 L40 55Z', '#4a2f1c', 2) +
    P('M32 32 L24 55 H19.5Z', '#fff4dc', 1.6) +
    L('M32 12 V6', 2.2) +
    P('M32 5 L41 8 L32 11Z', '#f4f1e6', 1.5) +
    lamp(32, 40);
const rod = () => L('M54 56 L60 14', 1.8) + L('M60 14 Q63 26 57 34', 0.9, INK(0.7)) + C(57, 35.5, 1.7, '#e2412f', 1);
// le dôme du randonneur, avec son sac
const dome = c =>
    FE(32, 57, 28, 3.4, '#000', 0.16) +
    P('M5 55 Q8 21 32 20 Q56 21 59 55Z', c, 2.4) +
    F('M36 20.5 Q55 24 58 54 H46 Q48 30 36 20.5Z', '#000', 0.16) +
    F('M9 48 Q13 26 28 22 Q17 32 15 50Z', '#fff', 0.26) +
    L('M32 20 Q17 32 16 55 M32 20 Q47 32 48 55', 1.4, INK(0.6)) +
    P('M23 55 Q23 35 32 33 Q41 35 41 55Z', '#4a2f1c', 2) +
    P('M23 55 Q23 38 29 34 Q29 48 27 55Z', '#fff4dc', 1.5) +
    lamp(34, 43) +
    R(46, 43, 11, 13, 3.5, '#c98a4b', 1.9) + L('M47 48 H56', 1.4) + R(48.5, 38.5, 6, 5, 2, '#e8c35a', 1.6);
// la grande tente de famille, avec son auvent et son ballon
const tunnel = c =>
    FE(32, 57, 30, 3.4, '#000', 0.16) +
    P('M22 55 V33 Q23 18 40 18 Q59 18 60 38 V55Z', c, 2.4) +
    F('M48 19 Q59 22 59.5 38 V54 H50Z', '#000', 0.16) +
    L('M36 18.5 Q32 26 32 55 M48 19 Q46 28 46 55', 1.3, INK(0.5)) +
    P('M22 33 Q23 18 40 18 Q26 18 6 30 L5 34 L22 37Z', c, 2.2) +
    F('M8 30.5 Q24 21 34 19.5 Q24 24 21 32 L8 32Z', '#fff', 0.28) +
    L('M7 34 V55', 2.2) +
    P('M22 55 V37 L31 37 V55Z', '#4a2f1c', 1.8) +
    lamp(14, 38) +
    `<g class="cm-win">${R(49, 30, 7, 8, 2, '#cfe9f5', 1.5)}</g>` +
    C(13, 52, 4.2, '#fff4dc', 1.7) + L('M9.4 50 Q13 53 16.6 50 M13 47.8 V56', 1.1, '#e2412f');
// la caravane du gourmet, sa table mise devant
const caravan = c =>
    FE(33, 57.5, 29, 3.2, '#000', 0.16) +
    P('M5 47 V30 Q6 16 20 16 H46 Q58 16 59 32 V47Z', '#fff4dc', 2.4) +
    P('M5 47 V37 H59 V47Z', c, 2) +
    F('M50 17 Q58 20 58.5 32 V46 H52Z', '#000', 0.12) +
    F('M9 28 Q10 19 20 18.5 H34 Q18 20 13 29Z', '#fff', 0.8) +
    `<g class="cm-win">${R(11, 23, 13, 10, 2.5, '#cfe9f5', 1.8)}${R(45, 23, 9, 10, 2.5, '#cfe9f5', 1.8)}</g>` +
    P('M30 50 V24 Q30 22 32 22 H38 Q40 22 40 24 V50Z', '#c98a4b', 1.9) + C(37.6, 37, 1, '#ffd84a', 0.8) +
    P('M8 24 L11 18 H25 L27 24 Q24.5 27 22 24 Q19.8 27 17.5 24 Q15 27 12.7 24 Q10.5 27 8 24Z', c, 1.5) +
    C(19, 51, 5, '#5a5148', 2.2) + C(19, 51, 1.8, '#d8d2c4', 1) + C(50, 51, 5, '#5a5148', 2.2) + C(50, 51, 1.8, '#d8d2c4', 1) +
    L('M59 46 H63', 2.4);
// le tipi de l'artiste, avec son chevalet
const tipi = c =>
    FE(30, 57, 26, 3.4, '#000', 0.16) +
    L('M24 4 L34 18 M36 4 L26 18 M30 3 V16', 1.9) +
    P('M30 11 L52 54 Q30 60 8 54Z', '#f6ead0', 2.4) +
    F('M30 12 L51 53.5 Q46 56 39 56.6Z', '#000', 0.12) +
    P('M22.8 25 L37.2 25 L40 31 L20 31Z', c, 1.5) + P('M12.6 45 L47.4 45 L50 50.5 L10 50.5Z', c, 1.5) +
    L('M14 47.8 l3 -2 l3 2 l3 -2 M38 47.8 l3 -2 l3 2 l3 -2', 1.2, '#fff4dc') +
    P('M24 57 Q25 41 30 36 Q35 41 36 57Z', '#4a2f1c', 1.9) +
    lamp(30, 47) +
    L('M50 57 L55 36 L60 57 M55 38 V56', 1.6) + R(48.5, 39, 13, 10, 1, '#fffaf0', 1.6) + F('M50 47 L54 42 L57 45 L60 43 V48 H50Z', '#6cc04a') + FC(58.6, 41.6, 1.2, '#f0a030');
// la tente cloche du couple, avec ses fanions et son bouquet
const bell = c =>
    FE(32, 57, 28, 3.4, '#000', 0.16) +
    P('M8 55 V42 L32 11 L56 42 V55Z', '#f6ead0', 2.4) +
    P('M4 43 L32 9 L60 43 Q55.4 47 50.6 43.5 Q46 47.6 41.4 43.8 Q36.6 47.8 32 44 Q27.4 47.8 22.6 43.8 Q18 47.6 13.4 43.5 Q8.6 47 4 43Z', c, 2.3) +
    F('M32 10 L59 43 Q55 46 50.6 43.5 Q47 46.4 43 44.6Z', '#000', 0.16) +
    F('M32 11 L7 42.5 Q9 44 12 43Z', '#fff', 0.26) +
    P('M26 55.5 V47 Q32 42 38 47 V55.5Z', '#4a2f1c', 1.8) +
    lamp(32, 51) +
    L('M32 9 V4', 2) + P('M32 3 q3.4 -3 4.6 0.4 q0 2.4 -4.6 4.6 q-4.6 -2.2 -4.6 -4.6 q1.2 -3.4 4.6 -0.4Z', '#f06292', 1.2) +
    P('M47 57 l1 -5 h6 l1 5Z', '#c98a4b', 1.6) + C(48.8, 50, 2.3, '#f06292', 1.2) + C(53.2, 50, 2.3, '#ffd84a', 1.2) + C(51, 47.6, 2.3, '#fff', 1.2);
const MODELS = { fisher: c => canadian(c) + rod(), hiker: dome, family: tunnel, gourmet: caravan, artist: tipi, couple: bell };
export const tent = (c = '#e2582f', profile = '') => svg((MODELS[profile] || canadian)(c));
// la cabane d'un résident : rondins, jardinière et perron
export const cabin = (c = '#d9a66a') =>
    svg(
        FE(32, 58, 27, 3.2, '#000', 0.16) +
            R(43, 8, 6.5, 14, 1, '#a9a39a', 1.9) + R(41.8, 6.5, 9, 3.4, 1, '#c9c2b6', 1.6) +
            P('M10 56 V29 L32 11 L54 29 V56Z', c, 2.4) +
            F('M44 22 L53 29.6 V55 H45Z', '#000', 0.1) +
            L('M11 35.5 H53 M11 41.5 H53 M11 47.5 H53', 1.1, INK(0.28)) +
            P('M4 32.5 L32 8.5 L60 32.5 L56.6 36.4 L32 15.6 L7.4 36.4Z', '#b8433a', 2.3) +
            F('M32 9.8 L58.4 32.4 L56.6 34.6 L32 13.4Z', '#000', 0.15) +
            C(32, 24, 3.4, '#cfe9f5', 1.6) + L('M32 20.8 V27.2 M28.8 24 H35.2', 1) +
            `<g class="cm-win">${R(14, 37, 9, 9, 1.5, '#cfe9f5', 1.8)}${R(41, 37, 9, 9, 1.5, '#cfe9f5', 1.8)}</g>` +
            L('M18.5 37.6 V45.6 M45.5 37.6 V45.6', 1) +
            R(12.6, 46.4, 11.8, 3.4, 1, '#8b5a32', 1.4) + FC(15.4, 45.8, 1.7, '#e2412f') + FC(18.6, 45.4, 1.7, '#ffd84a') + FC(21.8, 45.8, 1.7, '#f06292') +
            R(39.6, 46.4, 11.8, 3.4, 1, '#8b5a32', 1.4) + FC(42.4, 45.8, 1.7, '#f06292') + FC(45.6, 45.4, 1.7, '#ffd84a') + FC(48.8, 45.8, 1.7, '#e2412f') +
            P('M26.5 56 V41 Q32 36.6 37.5 41 V56Z', '#6b4220', 1.9) + C(35, 49, 1, '#f1d27a', 0.8) +
            R(23.5, 55, 17, 3.6, 1, '#c9bfae', 1.6),
    );
// un terrain à bâtir : quatre piquets et une cordelle
export const lot = () =>
    svg(
        `<path d="M8 40 Q32 33 56 40 L58 54 Q32 60 6 54Z" fill="#c9a86a" opacity=".7"/>` +
            L('M9 41 L55 41 M7 54 L57 54 M9 41 L7 54 M55 41 L57 54', 1.2, '#fff4dc') +
            L('M9 45 V36 M55 45 V36 M7 58 V48 M57 58 V48', 3),
    );
export const well = () =>
    svg(
        FE(32, 58, 22, 3, '#000', 0.16) +
            P('M14 56 V38 Q32 46 50 38 V56 Q32 62 14 56Z', '#a9a39a', 2.4) +
            E(32, 38, 18, 5, '#3a6f9a', 0, 2.2) +
            L('M16 36 V18 M48 36 V18', 3) +
            P('M10 20 L32 6 L54 20Z', '#b8433a', 2.4) +
            L('M32 14 V30', 1.6) + R(28, 28, 8, 7, 2, '#8b5a32', 1.8),
    );
export const toilets = () =>
    svg(
        FE(32, 58, 24, 3, '#000', 0.16) +
            R(10, 22, 44, 34, 2, '#cfe0d0', 2.4) +
            P('M7 24 L32 10 L57 24Z', '#7a8f9c', 2.4) +
            R(14, 34, 14, 22, 1.5, '#5a8fb0', 2) + R(36, 34, 14, 22, 1.5, '#d08a9a', 2) +
            C(31, 46, 1.2, '#f4f1e6') + C(33, 46, 1.2, '#f4f1e6'),
    );
export const pavilion = () =>
    svg(
        FE(32, 58, 27, 3, '#000', 0.16) +
            L('M10 56 V30 M54 56 V30 M32 56 V26', 3.4) +
            P('M3 32 L32 8 L61 32Z', '#e8c35a', 2.6) +
            P('M3 32 Q14 38 24 32 Q32 38 40 32 Q50 38 61 32 L61 33 Q50 40 40 34 Q32 40 24 34 Q14 40 3 33Z', '#e2582f', 1.6) +
            R(18, 44, 28, 6, 2, '#8b5a32', 2) + C(20, 40, 3, '#f4f1e6', 1.6) + C(44, 40, 3, '#f4f1e6', 1.6),
    );
export const swing = () =>
    svg(
        FE(32, 58, 25, 3, '#000', 0.16) +
            L('M10 58 L22 14 L42 14 L54 58', 3.6) +
            L('M22 14 H42', 4) +
            `<g class="cm-swing">` + L('M28 14 V40', 1.6) + R(24, 40, 8, 4, 1.5, '#e2582f', 1.8) + `</g>` +
            `<g class="cm-swing b">` + L('M38 14 V40', 1.6) + R(34, 40, 8, 4, 1.5, '#3f8fd0', 1.8) + `</g>`,
    );
export const shop = () =>
    svg(
        FE(32, 58, 26, 3, '#000', 0.16) +
            R(9, 26, 46, 30, 2, '#f1dcae', 2.4) +
            P('M5 28 L9 14 H55 L59 28Z', '#e2582f', 2.4) +
            R(15, 36, 20, 12, 1.5, '#cfe9f5', 2) + R(40, 34, 10, 22, 1.5, '#6b4220', 2) +
            R(19, 20, 26, 7, 2, '#fffaf0', 1.6),
    );
export const stall = pal =>
    svg(
        FE(32, 58, 26, 3, '#000', 0.16) +
            R(9, 32, 46, 24, 2, '#c98a4b', 2.4) +
            P('M4 34 L10 16 H54 L60 34Z', pal.fg, 2.4) +
            R(14, 38, 36, 6, 1.5, pal.bg, 1.8) + R(20, 47, 24, 8, 1.5, pal.bg, 1.8),
    );
export const marquee = () =>
    svg(
        FE(32, 58, 28, 3, '#000', 0.16) +
            P('M4 56 V30 L32 6 L60 30 V56Z', '#f4efe0', 2.6) +
            P('M4 30 L32 6 L18 30Z M32 6 L46 30 L60 30Z', '#e2582f', 2) +
            P('M26 56 L32 38 L38 56Z', '#3a2618', 2) +
            L('M4 32 Q18 38 32 32 Q46 38 60 32', 2, '#3a2618') +
            C(14, 34, 2.2, '#e8c35a', 1.2) + C(32, 36, 2.2, '#3f8fd0', 1.2) + C(50, 34, 2.2, '#4aa860', 1.2),
    );
// 1.266 : les trois aménagements de la 1.190, qui n'étaient pas sur le terrain
export const chalets = () =>
    svg(
        FE(32, 58, 29, 3, '#000', 0.16) +
            [[17, '#e8c35a', '#3f8fd0'], [47, '#9ec4e0', '#4aa860']]
                .map(
                    ([x, wall, top]) =>
                        P(`M${x - 11} 56 V34 L${x} 21 L${x + 11} 34 V56Z`, wall, 2.2) +
                        P(`M${x - 15} 37 L${x} 18 L${x + 15} 37 L${x + 11.6} 40 L${x} 25.4 L${x - 11.6} 40Z`, top, 2) +
                        `<g class="cm-win">${R(x - 8, 41, 6, 6.5, 1, '#cfe9f5', 1.5)}</g>` +
                        R(x + 0.5, 41, 7, 15, 1.2, '#6b4220', 1.6),
                )
                .join('') +
            L('M32 57 V13', 2.4) + P('M21 9 H40 L45 13 L40 17 H21Z', '#fff4dc', 1.8) + FC(27, 13, 1.7, '#e2582f') + FC(32, 13, 1.7, '#3f8fd0') + FC(37, 13, 1.7, '#4aa860'),
    );
export const brasero = () =>
    svg(
        FE(32, 58, 28, 3, '#000', 0.16) +
            L('M7 57 V20 M57 57 V20', 2.6) +
            P('M3 22 L9 11 H55 L61 22Z', '#4aa860', 2.2) +
            P('M3 22 H61 Q56.2 28 51.4 22 Q46.5 28 41.7 22 Q36.8 28 32 22 Q27.2 28 22.3 22 Q17.5 28 12.6 22 Q7.8 28 3 22Z', '#fff4dc', 1.7) +
            P('M8 44 H28 V57 H8Z', '#c98a4b', 2) + R(6, 41, 24, 4, 1.2, '#8b5a32', 1.8) + R(10, 34, 4.4, 7, 1, '#e8a93a', 1.4) + R(17, 33, 4, 8, 1, '#7a1f34', 1.4) + R(23.4, 35.4, 4, 5.6, 1, '#cfe9f5', 1.4) +
            `<g class="cm-flame">${P('M45 41 Q38 35 43 27 Q45 31 47 28 Q52 35 45 41Z', '#f08a2a', 1.7)}</g>` +
            P('M36.5 41 H53.5 Q52 50 45 50 Q38 50 36.5 41Z', '#6d7178', 2) + L('M40 49 L37.4 57 M50 49 L52.6 57', 2.2),
    );
export const terroirs = () =>
    svg(
        FE(32, 58, 29, 3, '#000', 0.16) +
            L('M8 57 V24 M56 57 V24', 2.8) +
            P('M3 26 L10 12 H54 L61 26Z', '#a864c8', 2.3) +
            P('M17.5 12 L14.6 26 H26.2 L27.4 12Z M36.6 12 L37.8 26 H49.4 L46.5 12Z', '#fff4dc', 1.3) +
            R(5, 41, 54, 16, 1.5, '#c98a4b', 2.2) + L('M6 49 H58', 1.2, INK(0.35)) +
            P('M9 41 L11 34 H25 L27 41Z', '#e8c98a', 1.7) + C(14, 34, 3, '#f08a2a', 1.5) + C(19.4, 33, 3, '#e8c93a', 1.5) + C(23, 35.4, 2.6, '#e2412f', 1.5) +
            R(31, 31.5, 6, 9.5, 1.4, '#e8a93a', 1.6) + R(30.6, 29.6, 6.8, 3, 1, '#fff4dc', 1.4) +
            P('M42 41 L43.6 35 H54 L56 41Z', '#8fcf68', 1.7) + C(46.4, 34.6, 2.6, '#8a4fb0', 1.4) + C(51, 34, 2.6, '#d85a8a', 1.4),
    );
export const fire = () =>
    svg(
        FE(32, 56, 22, 4, '#000', 0.18) +
            L('M14 54 L50 46 M16 46 L48 54', 6, O) + L('M14 54 L50 46 M16 46 L48 54', 3.4, '#8b5a32') +
            `<g class="cm-flame">` + P('M32 46 Q18 38 28 22 Q30 30 34 24 Q36 14 40 26 Q46 38 32 46Z', '#f08a2a', 2.2) + P('M32 45 Q25 38 31 30 Q35 36 36 31 Q40 38 32 45Z', '#ffd84a', 0) + `</g>` +
            [[10, 52, 3.6], [15, 57, 3.8], [23, 59.4, 3.6], [32, 60, 3.8], [41, 59.4, 3.6], [49, 57, 3.8], [54, 52, 3.6]].map(([x, y, r]) => C(x, y, r, '#b8b1a6', 1.7)).join('') +
            `<g class="cm-smoke"><circle cx="32" cy="16" r="4" fill="#e8e4dc"/><circle cx="35" cy="10" r="3" fill="#e8e4dc"/><circle cx="30" cy="5" r="2.4" fill="#e8e4dc"/></g>`,
    );
// le même arbre qu'au verger
export const tree = () => svg(treeBase());
export const pitchOpen = () =>
    svg(
        `<path d="M7 41 Q9 31 32 30 Q55 31 57 41 Q58 55 32 56 Q6 55 7 41Z" fill="#e2cb92" opacity=".9"/><path d="M14 42 Q32 36 50 42" fill="none" stroke="#c4a86c" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="3 5"/>` +
            L('M10 38 V29 M54 38 V29', 2.6) + L('M10 31 Q32 38 54 31', 1.3, '#fff4dc'),
    );
export const pitchLocked = () =>
    svg(
        `<path d="M9 42 Q12 33 32 32 Q52 33 55 42 Q55 54 32 55 Q9 54 9 42Z" fill="${INK(0.1)}"/>` +
            L('M14 44 l-2 -5 M14 44 l2 -5 M48 50 l-2 -5 M48 50 l2 -5 M30 40 l-1.6 -4 M30 40 l1.6 -4', 1.6, '#4f9a37'),
    );
// l'entrée du camping : deux poteaux, une planche et des fanions
export const sign = () =>
    svg(
        FE(48, 60, 42, 2.6, '#000', 0.14) +
            L('M9 60 V14 M87 60 V14', 5.4) + L('M9 59 V15 M87 59 V15', 2.6, '#8b5a32') +
            R(5, 12, 86, 24, 4, '#c98a4b', 2.4) + F('M8 15 H88 V18 H8Z', '#fff', 0.25) + L('M12 30.5 H26 M66 32 H84', 1, INK(0.25)) +
            `<text x="48" y="28.6" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="14" fill="${O}">CAMPING</text>` +
            L('M9 41 Q48 56 87 41', 1.2) +
            ['#e2582f', '#e8c35a', '#4aa860', '#3f8fd0', '#e2582f', '#e8c35a'].map((c, i) => { const x = 18 + i * 12, y = 44.4 + Math.sin(((i + 0.6) / 6.2) * Math.PI) * 3.8; return P(`M${x - 4} ${y.toFixed(1)} h8 l-4 7Z`, c, 1.1); }).join(''),
        '0 0 96 64',
    );
export const flag = () => svg(L('M18 58 V8', 3.4) + P('M18 8 L50 18 L18 30Z', '#e2582f', 2.4));

// les icônes des onglets : une tente pour le camping
ui.tent = () => inner(tent('#e2582f'));
export const SPRITES = { sign, tent, cabin, lot, well, toilets, pavilion, swing, shop, chalets, brasero, terroirs, stall, marquee, fire, tree, pitchOpen, pitchLocked, flag };

// 1.266 : le terrain. Il grandit avec le camping : une rangée de cabanes ou de tentes de plus quand il en faut une.
// Les couleurs de l'herbe et des arbres suivent la saison (classes cmg-*, dans 97-epure.css).
const bush = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${FE(0, 5, 11, 2.4, '#000', 0.14)}<path class="cmg-bush" d="M-11 4 Q-13 -4 -6 -5 Q-3 -11 3 -8 Q10 -9 10 -2 Q14 4 8 5 H-8 Q-10 5 -11 4Z" stroke="${O}" stroke-width="1.6"/>${FE(-3, -4, 3, 1.6, '#fff', 0.3, -20)}</g>`;
const fir = (x, y, k = 1) =>
    `<g transform="translate(${x} ${y}) scale(${k})">${L('M0 2 V9', 3.4)}<path class="cmg-fir" d="M0 -26 L8 -13 H4.6 L11 -3 H6.6 L13 5 H-13 L-6.6 -3 H-11 L-4.6 -13 H-8Z" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path class="cmg-snow" d="M0 -26 L5 -18 L1 -16 L-2 -18 L-5 -18Z"/></g>`;
const flowers = (x, y) => `<g class="cmg-flowers">${FC(x, y, 2, '#fff')}${FC(x, y, 0.9, '#f0b030')}${FC(x + 7, y + 4, 2, '#f48fb1')}${FC(x + 7, y + 4, 0.9, '#fff')}${FC(x - 6, y + 5, 2, '#ffd84a')}</g>`;
const tuft = (x, y) => `<path class="cmg-tuft" d="M${x} ${y} l-2.4 -5 M${x} ${y} v-6 M${x} ${y} l2.4 -5" fill="none" stroke-width="1.6" stroke-linecap="round"/>`;
// un chemin de terre : une bordure plus foncée, puis la terre
const trail = (d, w) => `<path d="${d}" fill="none" stroke="#b9995c" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/><path class="cmg-path" d="${d}" fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const sceneBg = ({ h, amen, cabins, brook, pitches, place }) => {
    const mid = 180;
    const rows = [...cabins, ...pitches];
    const first = amen + 24;
    return `<svg class="cm-bg" viewBox="0 0 360 ${h}" preserveAspectRatio="none" aria-hidden="true">
        <rect class="cmg-a" width="360" height="${h}"/>
        <path class="cmg-b" d="M0 ${amen + 6} Q90 ${amen - 20} 190 ${amen + 4} T360 ${amen - 8} V${brook} Q270 ${brook + 16} 180 ${brook} T0 ${brook + 6}Z"/>
        <path class="cmg-c" d="M0 ${place - 34} Q110 ${place - 54} 210 ${place - 36} T360 ${place - 42} V${h} H0Z"/>
        <path class="cmg-wood" d="M0 0 H360 V24 Q340 33 322 25 Q300 35 280 26 Q256 36 236 26 Q212 35 190 26 Q166 36 146 26 Q122 35 100 26 Q78 36 56 26 Q32 35 0 25Z"/>
        ${[8, 34, 61, 88, 114, 141, 167, 194, 220, 247, 273, 300, 327, 352].map((x, i) => fir(x, 24 + (i % 3) * 3, 0.86 + (i % 4) * 0.07)).join('')}
        ${trail(`M${mid} ${h + 6} Q${mid - 8} ${place + 40} ${mid} ${place} Q${mid + 9} ${(place + brook) / 2} ${mid} ${brook} Q${mid - 7} ${(brook + first) / 2} ${mid} ${first}`, 17)}
        ${trail(`M34 ${first + 3} Q110 ${first - 5} ${mid} ${first} Q260 ${first + 5} 326 ${first + 1}`, 9)}
        ${rows.map(y => trail(`M40 ${y + 25} Q110 ${y + 30} ${mid} ${y + 26} Q250 ${y + 22} 320 ${y + 25}`, 7)).join('')}
        <ellipse cx="${mid}" cy="${place + 34}" rx="92" ry="40" fill="#b9995c" opacity=".7"/><ellipse class="cmg-place" cx="${mid}" cy="${place + 33}" rx="89" ry="37"/>
        <path d="M-6 ${brook - 8} Q50 ${brook - 18} 110 ${brook - 7} T236 ${brook - 8} T366 ${brook - 12} V${brook + 8} Q310 ${brook + 14} 236 ${brook + 9} T110 ${brook + 10} T-6 ${brook + 9}Z" class="cmg-water" stroke="${INK(0.55)}" stroke-width="1.8"/>
        <path d="M18 ${brook - 4} q9 -4 18 0 M78 ${brook + 3} q8 -4 16 0 M232 ${brook - 1} q9 -4 18 0 M300 ${brook + 3} q9 -4 18 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>
        ${P(`M${mid - 15} ${brook - 13} Q${mid} ${brook - 18} ${mid + 15} ${brook - 13} V${brook + 14} Q${mid} ${brook + 9} ${mid - 15} ${brook + 14}Z`, '#c98a4b', 2)}
        ${L(`M${mid - 14} ${brook - 7} Q${mid} ${brook - 12} ${mid + 14} ${brook - 7} M${mid - 14} ${brook} Q${mid} ${brook - 5} ${mid + 14} ${brook} M${mid - 14} ${brook + 7} Q${mid} ${brook + 2} ${mid + 14} ${brook + 7}`, 1.2, INK(0.45))}
        ${L(`M${mid - 17} ${brook - 17} V${brook + 14} M${mid + 17} ${brook - 17} V${brook + 14}`, 3)}
        ${bush(14, brook - 20, 0.8)}${bush(344, brook + 22, 0.85)}${bush(12, place - 26, 0.9)}${bush(350, place - 22, 0.8)}${bush(348, first + 14, 0.7)}
        ${rows.map((y, i) => tuft(12 + i * 3, y + 8) + tuft(350 - i * 4, y - 6) + flowers(i % 2 ? 14 : 346, y + 18)).join('')}
        ${flowers(118, h - 12)}${flowers(246, h - 14)}${flowers(70, brook + 20)}${flowers(286, brook - 22)}${tuft(96, h - 20)}${tuft(270, h - 26)}${tuft(132, brook + 24)}
        ${[-1, 1].map(k => `<g transform="translate(${mid + k * 47} ${place + 38}) rotate(${k * 68})">${R(-13, -4, 26, 8, 4, '#a9713f', 1.8)}${C(k * -11, 0, 3.6, '#e8c98a', 1.4)}</g>`).join('')}
    </svg>`;
};
