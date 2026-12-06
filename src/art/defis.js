// Les grands défis (1.1) : les 12 décorations uniques et les coupes de la salle des trophées.
import { C, HL, L, P, R, SHADOW, ui } from './kit.js';

// une coupe : couleur de la médaille (vide = pas encore gagnée)
const cup = (f, d) =>
    SHADOW(32, 60, 18, 3) +
    R(20, 50, 24, 8, 2, d) +
    R(26, 42, 12, 9, 1, f) +
    P('M14 10 L50 10 Q50 36 32 40 Q14 36 14 10Z', f) +
    L('M14 14 Q4 14 6 22 Q8 30 18 28 M50 14 Q60 14 58 22 Q56 30 46 28', 3) +
    HL(22, 18, 3, 8, -10, 0.5);

Object.assign(ui, {
    cupNone: () => cup('#e8dcc2', '#cbbd9d').replace(/fill="#e8dcc2"/g, 'fill="#e8dcc2" stroke-dasharray="4 3"'),
    cupBronze: () => cup('#d08a45', '#a8693a') + C(32, 22, 6, '#e8a35f', 1.6),
    cupSilver: () => cup('#cfd6de', '#9aa3ad') + C(32, 22, 6, '#eef2f5', 1.6),
    // 1.40 : platine (une étoile pâle) et diamant (une pierre taillée)
    cupPlat: () => cup('#e6e0f5', '#b8aee0') + P('M32 15 L34 20 L39 20 L35 23 L37 28 L32 25 L27 28 L29 23 L25 20 L30 20Z', '#ffffff', 1.4),
    cupDiamond: () => cup('#bfefff', '#7fd3f5') + P('M32 14 L39 21 L32 30 L25 21Z', '#ffffff', 1.4) + L('M25 21 L39 21 M32 14 L30 21 L32 30 L34 21Z', 0.9),
    cupGold: () => cup('#f2c14e', '#d99a2b') + P('M32 15 L34 20 L39 20 L35 23 L37 28 L32 25 L27 28 L29 23 L25 20 L30 20Z', '#fff6c8', 1.4),

    // le banquet : une table dressée

    // la foire aux bestiaux : une statue de taureau sur son socle

    // le verger : une brouette de pommes
    appleCart: () =>
        SHADOW(32, 60, 26, 3) +
        L('M6 30 L14 42 M58 30 L50 42', 3, '#8b5a2b') +
        P('M12 30 L52 30 L48 46 L16 46Z', '#c08b52') +
        L('M18 34 L46 34 M20 40 L44 40', 1.4, '#8b5a2b') +
        [16, 25, 34, 43, 21, 30, 39].map((x, k) => C(x + 4, k < 4 ? 26 : 19, 5, k % 3 ? '#e2412f' : '#6cc04a', 1.6)).join('') +
        C(32, 50, 7, '#5e3a1e') +
        C(32, 50, 2.4, '#c08b52', 1.4),

    // les îles : un hamac entre deux palmiers

    // la cave : un tonneau d'honneur cerclé d'or

    // l'export : une locomotive miniature

    // le château : une tour crénelée

    // le Salon national : une médaille géante sur un chevalet
    bigMedal: () =>
        SHADOW(32, 60, 20, 3) +
        L('M20 58 L28 30 M44 58 L36 30', 3, '#8b5a2b') +
        P('M24 4 L30 22 L34 22 L40 4 L34 4 L32 12 L30 4Z', '#3f6fb5', 1.8) +
        C(32, 32, 15, '#f2c14e') +
        C(32, 32, 10, '#ffd23f', 1.6) +
        P('M32 25 L34 30 L39 30 L35 33 L37 38 L32 35 L27 38 L29 33 L25 30 L30 30Z', '#e8a93a', 1.2) +
        HL(25, 26, 3, 5, -30, 0.6),

    // la marée : un phare miniature

    // la transhumance : un chalet miniature fleuri

    // le défilé : un mannequin de couture

    // les parfums : une fontaine qui sent bon
});
