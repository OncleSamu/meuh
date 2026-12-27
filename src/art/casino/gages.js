// Les gages du casino (1.283) : la vache de gala, le plat sous cloche et l'assiette de la table de poker.
import { C, E, FC, FE, HL, L, O, P, R, SHADOW, ui } from '../kit.js';
import { GOLD } from './casino.js';

// un nœud papillon, centré sur (0, 0)
const noeud = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    P('M-1.6 -1.6 C-6 -7 -11.6 -7.4 -12 -4.6 L-12 4.6 C-11.6 7.4 -6 7 -1.6 1.6Z', '#c8303a', 2 / s) +
    P('M1.6 -1.6 C6 -7 11.6 -7.4 12 -4.6 L12 4.6 C11.6 7.4 6 7 1.6 1.6Z', '#c8303a', 2 / s) +
    L('M-4.4 -1.4 L-8.4 -2.6 M-4.4 1.4 L-8.4 2.8 M4.4 -1.4 L8.4 -2.6 M4.4 1.4 L8.4 2.8', 1.2 / s, '#7d1824') +
    R(-2.8, -3.2, 5.6, 6.4, 2, GOLD, 1.8 / s) +
    '</g>';

// la vache du joueur, avec sa robe à elle, en tenue de soirée dans le hall
export const vacheGala = (spr, x, y, size) =>
    `<g class="cas-gala"><svg x="${x}" y="${y}" style="width:${size}px;height:${size}px" width="${size}" height="${size}" viewBox="0 0 80 80">${spr.replace(/^<svg[^>]*>|<\/svg>$/g, '')}${noeud(56.6, 52.6, 0.92)}</svg></g>`;

// l'assiette posée au bord du tapis
export const assiette = `<svg viewBox="0 0 48 30" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="24" cy="20" rx="22" ry="8.6" fill="#0c2a18" opacity=".4"/>${E(24, 16, 21.6, 9.4, '#fffaf0', 0, 2)}<ellipse cx="24" cy="15.4" rx="14.6" ry="5.4" fill="none" stroke="#d9b45a" stroke-width="1.5"/></svg>`;

Object.assign(ui, {
    casGage: () =>
        SHADOW(32, 60, 20, 2.8) +
        P('M15.6 14 Q8 11 10.4 3.6 Q14.4 8.8 21.6 9.8Z', '#fff3d6', 2) +
        P('M48.4 14 Q56 11 53.6 3.6 Q49.6 8.8 42.4 9.8Z', '#fff3d6', 2) +
        E(10.6, 21, 7.4, 4.2, '#3a2a26', 22, 2.2) +
        E(53.4, 21, 7.4, 4.2, '#fffdf6', -22, 2.2) +
        P('M17 20 C17 6 47 6 47 20 L44.6 37 Q32 46 19.4 37Z', '#fffdf6', 2.5) +
        P('M18.4 20 C18.4 11 26.6 9 30 9.2 Q31 20 24.4 26 Q20 26 18.8 25Z', '#3a2a26', 0) +
        E(32, 35, 13.4, 8.6, '#f4a9a0', 0, 2.3) +
        FE(27.2, 34, 1.7, 2.1, '#9c4f4c') +
        FE(36.8, 34, 1.7, 2.1, '#9c4f4c') +
        L('M28 39 Q32 41.6 36 39', 1.8) +
        FE(25.4, 21.4, 2.8, 3.6, '#fffdf6') +
        FC(25.8, 22, 1.9, O) +
        FC(39, 21.8, 2.4, O) +
        FC(26.4, 21, 0.7, '#fff') +
        FC(39.8, 20.8, 0.8, '#fff') +
        HL(41, 13, 3.4, 1.2, 24, 0.6) +
        noeud(32, 52, 1.28),
    casPlat: () =>
        SHADOW(32, 57, 25, 3) +
        E(32, 50, 26, 6.4, '#fffaf0', 0, 2.4) +
        L('M13 50.4 Q32 56.6 51 50.4', 1.5, '#d9b45a') +
        P('M12 47 C12 26 20 17 32 17 C44 17 52 26 52 47 Q32 52.6 12 47Z', '#cfd6dc', 2.5) +
        P('M41 21.4 C48 27 50.4 36 50.4 47.4 Q45 49 39.4 49.4 C42.6 40 43.6 30 41 21.4Z', '#a3afb9', 0) +
        L('M12.6 43 Q32 48.4 51.4 43', 1.6, '#8996a1') +
        HL(22, 29, 3, 8, 24, 0.75) +
        C(32, 13, 4.4, GOLD, 2.3) +
        HL(30.6, 11.6, 1.4, 0.9, -30, 0.8),
});
