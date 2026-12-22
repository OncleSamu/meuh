// Les pictogrammes de la ferme d'un jour : sa tuile, ses buts et ses contraintes.
import { ui, animals, C, E, F, FE, HL, L, O, P, R, SHADOW } from './kit.js';

// une barre rouge en travers : ce qui est interdit
export const no = inner => `<g transform="translate(5 5) scale(.84)">${inner}</g>` + L('M12 52 L52 12', 8.5) + L('M12 52 L52 12', 4.5, '#e2574c');
export const put = (inner, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;
// les chiffres, tracés au trait
const DIGIT = {
    0: 'M5 1 Q10 1 10 8 Q10 15 5 15 Q0 15 0 8 Q0 1 5 1Z',
    1: 'M1 4 L6 1 V15',
    2: 'M1 4 Q2 1 5.5 1 Q10 1 9.5 5 Q9 8 1 15 H10',
    3: 'M1 3 Q9 -1 9 5 Q9 8 4 8 Q10 8 10 11.5 Q9 17 0 13.5',
    5: 'M9 1 H2 L1 7 Q10 5 10 10.5 Q9 16 0 14',
};
export const digits = (text, x, y, k = 1, c = '#fff8e6') =>
    [...text].map((d, i) => `<g transform="translate(${x + i * 13.5 * k} ${y}) scale(${k})">${L(DIGIT[d], 7.5) + L(DIGIT[d], 3.6, c)}</g>`).join('');
export const badge = (text, c = '#c8453a') => {
    const w = 13 + text.length * 9.4;
    return R(61 - w, 38, w, 22, 9, c, 2.5) + digits(text, 61 - w + 7.5, 43.6, 0.68);
};
// une parcelle labourée vue de face, avec sa pousse ou non
export const soil = (x, y, s, f = '#9a6638') =>
    R(x, y, s, s, 4, f, 2.2) + L(`M${x + 4} ${y + s * 0.36} H${x + s - 4} M${x + 4} ${y + s * 0.68} H${x + s - 4}`, 1.6, '#6b4322');
export const sprig = (x, y, c = '#6cc04a') =>
    L(`M${x} ${y} V${y - 8}`, 4.4) + L(`M${x} ${y} V${y - 8}`, 2, '#3f8f2e') + E(x - 4, y - 9, 4.6, 2.9, c, 28, 1.8) + E(x + 4, y - 10, 4.6, 2.9, c, -28, 1.8);
export const coin = (x, y, r) => C(x, y, r, '#f2c14e', 2.4) + C(x, y, r * 0.62, '#ffd977', 1.4) + HL(x - r * 0.35, y - r * 0.4, r * 0.28, r * 0.16);
export const gear = (x, y, r) => {
    const teeth = [0, 45, 90, 135, 180, 225, 270, 315]
        .map(a => `<g transform="translate(${x} ${y}) rotate(${a})">${R(-r * 0.2, -r * 1.28, r * 0.4, r * 0.5, 2, '#a9b3bd', 2.2)}</g>`)
        .join('');
    return teeth + C(x, y, r, '#c3ccd4', 2.4) + C(x, y, r * 0.38, '#6d7780', 2.2) + HL(x - r * 0.45, y - r * 0.5, r * 0.24, r * 0.14);
};
export const cart = () =>
    SHADOW(33, 54, 20, 3.5) +
    L('M7 14 H14 L20 40 H48', 6.5) +
    L('M7 14 H14 L20 40 H48', 3, '#8a96a0') +
    P('M15.5 19 H54 L49 36 H19.5Z', '#e8b04a', 2.5) +
    L('M27 20 L29 35 M37 20 V35 M46 20 L43.5 35', 1.6, '#a8693a') +
    C(24, 48, 4.6, '#5a6570', 2.4) +
    C(44, 48, 4.6, '#5a6570', 2.4);
export const sandglass = (top, low) =>
    SHADOW(32, 58, 17, 3) +
    P('M18 11 H46 Q46 25 35.5 32 Q46 39 46 53 H18 Q18 39 28.5 32 Q18 25 18 11Z', '#e9f6fb', 2.5) +
    (top ? F(`M21 ${31 - top} H43 Q41 ${32 - top * 0.3} 32 31.5 Q23 ${32 - top * 0.3} 21 ${31 - top}Z`, '#f2c14e') : '') +
    (low ? F(`M20 51 Q21 ${51 - low} 32 ${50 - low} Q43 ${51 - low} 44 51Z`, '#f2c14e') : '') +
    L('M32 31 V45', 1.6, '#e0a62e') +
    R(14, 6, 36, 7, 3, '#a8693a', 2.5) +
    R(14, 51, 36, 7, 3, '#a8693a', 2.5) +
    L('M24 18 Q24 24 28 28', 2, '#fff');

Object.assign(ui, {
    // la tuile : une pousse dans un sablier, le soleil derrière
    jour: () =>
        C(46, 17, 9, '#ffd23f', 2.4) +
        L('M46 3.5 V5 M59 17 H60.5 M55.6 7.4 L56.8 6.2 M55.6 26.6 L56.8 27.8', 3.2) +
        put(
            SHADOW(32, 60, 19, 3) +
                P('M17 11 H47 Q47 25 36 32 Q47 39 47 54 H17 Q17 39 28 32 Q17 25 17 11Z', '#dff2fa', 2.8) +
                F('M22 21 H42 Q40 27 32 31 Q24 27 22 21Z', '#f2c14e') +
                L('M32 30 V36', 1.8, '#e0a62e') +
                F('M19 53 Q20 46 32 45 Q44 46 45 53Z', '#9a6638') +
                sprig(32, 47) +
                R(12, 5, 40, 8, 3.5, '#a8693a', 2.8) +
                R(12, 52, 40, 8, 3.5, '#a8693a', 2.8) +
                L('M22 17 Q22 23 26 27', 2.2, '#fff'),
            -4,
            0,
            1,
        ),
    jChrono: () =>
        SHADOW(32, 58, 17, 3) +
        R(27, 5, 10, 8, 3, '#c8453a', 2.4) +
        L('M48 15 L52 11', 6.5) +
        L('M48 15 L52 11', 3, '#a9b3bd') +
        C(32, 34, 22, '#f2c14e', 2.6) +
        C(32, 34, 16.5, '#fff8e6', 2) +
        P('M32 34 V17.5 A16.5 16.5 0 0 1 48.5 34Z', '#ff9d8c', 1.4) +
        L('M32 34 V22 M32 34 L41 34', 3) +
        C(32, 34, 2.4, O, 0) +
        HL(22, 24, 4, 2),
    // blé, farine, pain
    jChaine: () =>
        L('M19 25 L26 32 M39 32 L45 40', 7) +
        L('M19 25 L26 32 M39 32 L45 40', 3.2, '#a9b3bd') +
        C(15, 18, 11, '#fff3cf', 2.4) +
        L('M15 26 V12', 1.8, '#a8793a') +
        [10.5, 15, 19.5].map(y => E(12, y, 3.2, 1.9, '#f2c14e', 35, 1.3) + E(18, y, 3.2, 1.9, '#f2c14e', -35, 1.3)).join('') +
        C(32, 32, 11, '#ffe6bd', 2.4) +
        P('M27 38 Q24.5 30 29 27.5 H35 Q39.5 30 37 38Z', '#fffaf0', 1.7) +
        L('M28.8 28 H35.2', 2.6, '#c8453a') +
        C(48, 47, 12, '#fff3cf', 2.4) +
        P('M39.5 49 Q39.5 41.5 48 41.5 Q56.5 41.5 56.5 49 Q56.5 52 53 52 H43 Q39.5 52 39.5 49Z', '#dd9a4a', 1.9) +
        L('M44 44.5 L46 48 M49 43.8 L51 47.6', 1.7, '#8a5426'),
    jBingo: () =>
        SHADOW(32, 59, 21, 3) +
        R(8, 7, 48, 48, 7, '#fff8e6', 2.6) +
        L('M24 9 V53 M40 9 V53 M10 23 H54 M10 39 H54', 2, '#c9a878') +
        C(16, 15, 5, '#e2574c', 1.9) +
        C(32, 31, 5, '#e2574c', 1.9) +
        C(48, 47, 5, '#e2574c', 1.9) +
        C(48, 15, 4.4, '#6cc04a', 1.9) +
        C(16, 47, 4.4, '#f2c14e', 1.9),
    jDamier: () =>
        [0, 1, 2]
            .flatMap(r =>
                [0, 1, 2].map(c =>
                    (c + r) % 2
                        ? R(8 + c * 16.3, 8 + r * 16.3, 15, 15, 4, '#b9bcb8', 2.1) + HL(12.5 + c * 16.3, 12.5 + r * 16.3, 2.6, 1.4)
                        : soil(8 + c * 16.3, 8 + r * 16.3, 15),
                ),
            )
            .join('') +
        sprig(15.5, 17.5) +
        sprig(31.8, 33.8) +
        sprig(48.2, 50),
    // une case du damier : quatre pierres et un peu de mousse
    jDalle: () => {
        const st = (d, f) => P(d, f, 2.2);
        return (
            R(-2, -2, 68, 68, 0, '#7c8079', 0) +
            st('M4 6 Q17 2 31 5 Q34 17 31 29 Q17 33 4 29 Q1 17 4 6Z', '#c3c6c0') +
            st('M37 5 Q50 2 60 6 Q63 14 60 23 Q48 27 37 23 Q34 13 37 5Z', '#b3b7b1') +
            st('M4 36 Q15 32 27 36 Q30 48 27 59 Q15 62 4 59 Q1 47 4 36Z', '#b3b7b1') +
            st('M34 31 Q47 28 60 31 Q63 45 60 59 Q47 62 34 59 Q31 45 34 31Z', '#c9ccc6') +
            F('M31 12 Q33 17 31 29 Q17 33 5 29 Q22 28 26 24 Q30 20 31 12Z', '#8f948d', 0.55) +
            F('M60 38 Q62 45 60 59 Q47 62 35 59 Q50 57 55 53 Q59 48 60 38Z', '#8f948d', 0.55) +
            HL(12, 11, 5, 2.2) +
            HL(43, 37, 5.5, 2.4) +
            HL(44, 9.5, 4, 1.7) +
            HL(11, 41, 3.6, 1.7) +
            L('M46 45 L51 49 L49 54 M14 48 L19 51', 1.5, '#8a8f88') +
            E(33, 29, 5, 3.4, '#8ccf62', -20, 1.7) +
            E(29, 33, 4, 2.8, '#6cc04a', 25, 1.7)
        );
    },
    // une bourse retournée, deux mites pour toute richesse
    jSansSou: () =>
        SHADOW(31, 57, 19, 3.2) +
        P('M20 21 Q8 34 11 48 Q14 56 31 56 Q48 56 51 48 Q54 34 42 21Z', '#b9834a', 2.6) +
        F('M36 24 Q47 34 45.5 48 Q44 53 37 54.5 Q45 40 36 24Z', '#8f5f30', 0.5) +
        P('M19 11 Q24 15 27 10 Q31 15 35 10 Q38 15 43 11 L41 22 H21Z', '#c9955a', 2.4) +
        L('M20 21.5 H42', 5) +
        L('M20 21.5 H42', 2.2, '#e2574c') +
        P('M23 35 L32 33.5 L39 36 L38.5 45 L30 46.5 L23.5 44Z', '#d8a565', 1.8) +
        L('M25 37.5 L27 38 M35 36.5 L36.8 38 M25.5 42.5 L27.4 42 M35.5 43 L37 41.6', 1.8) +
        E(52, 12, 4.8, 3, '#efe3c8', 30, 1.7) +
        E(58, 13, 4, 2.6, '#efe3c8', -40, 1.7) +
        L('M54.5 10 V16', 2),
    jVoisines: () =>
        soil(5, 21, 25) +
        soil(34, 21, 25) +
        put(sprig(0, 0), 17.5, 38, 1.5) +
        put(sprig(0, 0), 46.5, 38, 1.5) +
        L('M22 53 L42 13', 8) +
        L('M22 53 L42 13', 4.2, '#e2574c'),
    // la terre dort
    jRepos: () =>
        SHADOW(27, 60, 21, 3) +
        soil(7, 20, 39) +
        L('M14 24.5 Q26 20.5 40 24.5 M14 38 Q26 34 40 38 M14 51 Q26 47 40 51', 2, '#c08c55') +
        L('M34 20 H46 L34 33 H46', 8) +
        L('M34 20 H46 L34 33 H46', 4, '#fff8e6') +
        L('M50 5 H59 L50 15 H59', 6.8) +
        L('M50 5 H59 L50 15 H59', 3, '#fff8e6'),
    // six parcelles
    jPotager: () =>
        [0, 1].flatMap(r => [0, 1, 2].map(c => soil(5 + c * 18.3, 17 + r * 18.3, 17))).join('') + sprig(13.5, 28) + sprig(50, 28) + sprig(31.8, 46.5),
    // quatre de plus
    jParcelles: () =>
        [0, 1].flatMap(r => [0, 1].map(c => soil(7 + c * 21.4, 15 + r * 21.4, 20))).join('') +
        C(48, 17, 11.5, '#6cc04a', 2.5) +
        L('M48 11 V23 M42 17 H54', 6.4) +
        L('M48 11 V23 M42 17 H54', 3, '#fff8e6'),
    // tout pousse déjà
    jSeme: () =>
        SHADOW(32, 60, 23, 3) +
        soil(9, 15, 46) +
        [
            [21, 32],
            [43, 32],
            [21, 53],
            [43, 53],
        ]
            .map(([x, y]) => put(sprig(0, 0), x, y, 1.45))
            .join(''),
    jTour: () =>
        [0, 1, 2]
            .flatMap(r => [0, 1, 2].map(c => (c === 1 && r === 1 ? R(24.3, 24.3, 15, 15, 4, '#97d66b', 2.1) : soil(8 + c * 16.3, 8 + r * 16.3, 15))))
            .join('') +
        L('M28 28 L36 36 M36 28 L28 36', 5) +
        L('M28 28 L36 36 M36 28 L28 36', 2.2, '#fff8e6'),
    jPerce: () =>
        put(ui.can(), 2, -5, 0.94) +
        C(28, 34, 4, '#3a2618', 0) +
        P('M28 43 Q23.5 49 25 52 Q28 55.5 31 52 Q32.5 49 28 43Z', '#5aa9e6', 2) +
        P('M39 49 Q35.6 54 37 56.6 Q39 59 41 56.6 Q42.4 54 39 49Z', '#5aa9e6', 1.8) +
        P('M17 50 Q14 54.4 15 56.8 Q17 59 19 56.8 Q20 54.4 17 50Z', '#5aa9e6', 1.8),
    jSansBete: () => no(animals.chicken()),
    jCinqBetes: () => put(animals.chicken(), -3, -4, 0.9) + badge('5', '#3f8f2e'),
    jSansMachine: () => no(gear(32, 33, 19)),
    jUnLot: () => gear(26, 27, 16) + badge('1', '#3f8f2e'),
    // un escargot porte l'engrenage
    jLente: () =>
        SHADOW(32, 55, 23, 3.2) +
        P('M6 53 Q16 45 38 46 Q46 46 47 34 Q47 27 53 27 Q60 28 58 38 Q56 53 45 54 Q22 56 6 53Z', '#e9c79a', 2.5) +
        L('M52 28 L49 18 M56 28 L58.5 18.5', 2.6) +
        C(49, 17, 2.4, '#fff8e6', 1.8) +
        C(58.5, 17.5, 2.4, '#fff8e6', 1.8) +
        gear(26, 32, 14.5) +
        L('M52.5 40 Q54 41.5 55.6 39.8', 1.8),
    jSansAchat: () => no(cart()),
    jSansVente: () => no(coin(32, 32, 23)),
    jDixAchats: () => put(cart(), -1, -3, 0.9) + badge('10', '#3f8f2e'),
    // le marché garde un quart de la pièce
    jTaxe: () =>
        SHADOW(30, 57, 18, 3) +
        C(29, 34, 21, '#f2c14e', 2.6) +
        C(29, 34, 14, '#ffd977', 1.7) +
        F('M29 34 V10 H56 V34Z', '#fff8e6') +
        L('M29 13 V34 H50', 2.6) +
        P('M36 27 V7 A20 20 0 0 1 56 27Z', '#ff9d8c', 2.5) +
        HL(18, 26, 4, 2.2),
    jPetite: () => put(ui.barn(), 0, -4, 0.9) + badge('30'),
    jCent: () => put(ui.hand(), -2, -6, 0.86) + badge('100'),
    jSansTout: () => no(put(ui.basket(), 0, 0, 1)),
    jMoitie: () => sandglass(9, 9) + FE(32, 32, 0, 0, '#fff'),
});
