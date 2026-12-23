// 1.8 : l'avion-cargo.
import { C, E, F, HL, L, P, R, SHADOW, ui } from './kit.js';

// l'hélice d'un moteur, vue de profil
const helice = (x, y) => E(x, y - 4, 1.5, 4.4, '#f6d27a', 0, 1.3) + E(x, y + 4, 1.5, 4.4, '#f6d27a', 0, 1.3) + C(x + 0.4, y, 1.7, '#d9382e', 1.3);

// ---------------- 1.8 : l'avion-cargo ----------------
// posé sur sa piste : un gros ventre de fret, deux hélices, la bande bleue de la compagnie
ui.plane = () =>
    SHADOW(33, 57.5, 25, 2.6) +
    // l'aile du fond
    P('M29 26 L38 13.6 Q38.8 12.6 40 12.6 L43 12.6 Q44.6 12.6 44.2 14.2 L41 26Z', '#a9bccd', 2) +
    // l'empennage
    P('M6 30 L3 11.6 Q2.8 9.6 4.8 9.6 L10 9.6 Q11.6 9.6 12.6 11 L22 26Z', '#3f6fb5', 0) +
    F('M3.6 15 L15.2 15 L17.8 19 L4.2 19Z', '#f4c848') +
    P('M6 30 L3 11.6 Q2.8 9.6 4.8 9.6 L10 9.6 Q11.6 9.6 12.6 11 L22 26Z', 'none', 2.2) +
    // les roues, sous le ventre
    L('M22 47 L22 52 M50 46 L50 52', 3) +
    [18.6, 25.8, 50].map(x => C(x, 53.4, 3.7, '#3d4350', 1.8) + C(x, 53.4, 1.3, '#cfd8e2', 0)).join('') +
    // le fuselage : un gros ventre rond et le nez qui plonge
    P('M4.6 28.4 Q4.4 24.6 9 24.4 L42 23.4 Q51 23.2 55.4 28.6 Q61.6 31.4 61.6 36 Q61.4 46.8 46 47.4 L25 47.4 Q13 47 6.6 34Z', '#fbf7ee', 2.4) +
    F('M10.4 40 Q30 44 60.6 39 Q57.6 46 46 46.2 L25 46.2 Q15.6 45.8 10.4 40Z', '#ccd7e2') +
    F('M6 32 L59.6 32 Q60.6 33.8 60.4 36.2 L8.6 36.2Z', '#3f6fb5') +
    // le poste de pilotage et les hublots
    P('M46 25.8 Q51.4 25.8 54.2 29.8 L46 29.8Z', '#8fd0ef', 1.6) +
    [15, 21.4, 27.8].map(x => C(x, 28.4, 1.6, '#8fd0ef', 1.2)).join('') +
    // la porte de soute
    R(44.6, 34, 8.4, 10, 1.4, '#f4c848', 1.6) +
    L('M48.8 36.6 L48.8 41.6', 1.2, '#a87a1e') +
    // l'aile de devant, son moteur et son hélice
    P('M23.6 35 L38 35 L29.6 49.4 Q28.8 50.8 27 50.8 L18.4 50.8 Q16.2 50.8 17 48.8Z', '#b9cad9', 2.2) +
    F('M25 36.4 L29 36.4 L21.6 49.6 L18.6 49.6Z', '#fff', 0.45) +
    R(24, 39.4, 13.4, 6, 2.8, '#eef3f8', 1.7) +
    helice(38.8, 42.4) +
    HL(20, 25.9, 8, 0.7, -1, 0.9);
