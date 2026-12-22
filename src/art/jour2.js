// Les pictogrammes de la ferme d'un jour, suite (1.247) : les autres buts, départs, contraintes, coups de pouce et événements.
import { ui, items, animals, C, E, F, HL, L, O, P, R, SHADOW } from './kit.js';
import { badge, coin, digits, gear, no, put, soil, sprig } from './jour.js';

const plus = (x, y, r = 11.5, c = '#6cc04a') =>
    C(x, y, r, c, 2.5) +
    L(`M${x} ${y - r / 2} V${y + r / 2} M${x - r / 2} ${y} H${x + r / 2}`, 6.4) +
    L(`M${x} ${y - r / 2} V${y + r / 2} M${x - r / 2} ${y} H${x + r / 2}`, 3, '#fff8e6');
const minus = (x, y, r = 11.5) => C(x, y, r, '#e2574c', 2.5) + L(`M${x - r / 2} ${y} H${x + r / 2}`, 6.4) + L(`M${x - r / 2} ${y} H${x + r / 2}`, 3, '#fff8e6');
const zed = (x, y, k = 1) => put(L('M0 0 H11 L0 12 H11', 7.4) + L('M0 0 H11 L0 12 H11', 3.4, '#fff8e6'), x, y, k);
const arrow = (d, head, c = '#5aa9e6') => L(d, 8) + L(head, 8) + L(d, 3.8, c) + L(head, 3.8, c);
const dial = (x, y, r, slice = '') =>
    C(x, y, r, '#fff8e6', 2.5) + slice + L(`M${x} ${y} V${y - r * 0.65} M${x} ${y} H${x + r * 0.5}`, 2.6) + C(x, y, 1.8, O, 0);
const paper = (inner, c = '#fff8e6') => SHADOW(32, 59, 18, 3) + P('M14 7 H43 L51 15 V57 H14Z', c, 2.6) + P('M43 7 V15 H51Z', '#e9d9b4', 2) + inner;
// une graine à deux teintes
const seed = (x, y, k) =>
    put(
        P('M0 -13 Q11 -3 9 6 Q6 13 0 13 Q-6 13 -9 6 Q-11 -3 0 -13Z', '#d99a4a', 2.5 / k) +
            F('M1 -10 Q9 -2 7.6 6 Q5 11 0.5 11 Q6 1 1 -10Z', '#a8693a', 0.6) +
            HL(-3.4, -1, 2, 4, 20),
        x,
        y,
        k,
    );
const egg = (x, y, k, c = '#fff8e6') => put(P('M0 -14 Q10 -7 10 4 Q9 13 0 13 Q-9 13 -10 4 Q-10 -7 0 -14Z', c, 2.4 / k) + HL(-4, -3, 2.4, 3.8, 20), x, y, k);
const crate = (y = 26) =>
    SHADOW(32, 58, 22, 3) +
    R(9, y, 46, 31, 3, '#c98a4b', 2.6) +
    L(`M10 ${y + 10.5} H54 M10 ${y + 21} H54`, 2, '#8a5426') +
    R(12, y - 1, 6, 33, 2, '#a8693a', 2) +
    R(46, y - 1, 6, 33, 2, '#a8693a', 2);
const doc = (x, y) => L(`M20 ${y} H${x}`, 2.4, '#b59a72');

Object.assign(ui, {
    // ---- les buts ----
    // une pièce au milieu de la cible
    jJuste: () => SHADOW(32, 59, 18, 3) + C(32, 32, 25, '#e2574c', 2.6) + C(32, 32, 18.5, '#fff8e6', 1.8) + coin(32, 32, 12) + HL(18, 18, 4.5, 2.4),
    // une caisse vide et propre
    jZero: () =>
        SHADOW(32, 58, 22, 3) +
        P('M8 27 L17 17 H47 L56 27Z', '#8a5426', 2.5) +
        F('M14 26 L20 20 H44 L50 26Z', '#5e3a1c') +
        R(8, 27, 48, 30, 3, '#c98a4b', 2.6) +
        L('M9 37 H55 M9 47 H55', 2, '#8a5426') +
        L('M45 6 V14 M41 10 H49', 5.6) +
        L('M45 6 V14 M41 10 H49', 2.4, '#ffd23f') +
        L('M20 8 V12 M18 10 H22', 4.4) +
        L('M20 8 V12 M18 10 H22', 1.9, '#ffd23f'),
    // un panier passe de main en main
    jRelais: () =>
        put(ui.basket(), 13, 22, 0.6) +
        arrow('M10 26 Q14 9 33 9 Q46 9 51 18', 'M42.5 18.5 L52 19.5 L54.5 10.5') +
        C(10, 32, 4.4, '#ff9d8c', 2.2) +
        C(55, 32, 4.4, '#6cc04a', 2.2),
    // chaque pile vaut deux fois la précédente
    jDouble: () => {
        const pile = (x, n) => Array.from({ length: n }, (_, k) => E(x, 52 - k * 5.6, 8.4, 4.3, k === n - 1 ? '#ffd977' : '#f2c14e', 0, 2.1)).join('');
        return SHADOW(32, 58, 25, 3) + pile(12, 1) + pile(31, 3) + pile(51, 7) + HL(48, 17.4, 2.8, 1.2, 0);
    },
    // trois légumes prêts sur leur planche de terre
    jMurs: () =>
        SHADOW(32, 60, 25, 3) +
        R(5, 42, 54, 15, 5, '#9a6638', 2.5) +
        L('M11 50 H53', 1.8, '#6b4322') +
        put(items.carrot(), 0, 15, 0.45) +
        put(items.tomato(), 18, 17, 0.45) +
        put(items.corn(), 36, 13, 0.46) +
        put(ui.sparkle ? ui.sparkle() : '', 37, 0, 0.36),
    // une rangée sans trou, d'un trait
    jSuite: () =>
        [0, 1, 2].map(k => soil(5 + k * 18.3, 37, 17) + sprig(13.5 + k * 18.3, 48, k === 2 ? '#8ccf62' : '#6cc04a')).join('') +
        arrow('M9 20 H50', 'M43 12.5 L51.5 20 L43 27.5', '#ffd23f'),
    // une cuillère de graines, pas une de plus
    jDose: () =>
        SHADOW(28, 57, 19, 3) +
        L('M36 34 L56 10', 9) +
        L('M36 34 L56 10', 4.6, '#c98a4b') +
        E(25, 42, 18, 12.5, '#a8693a', -14, 2.6) +
        E(24.5, 40, 14, 8.5, '#6b4322', -14, 1.6) +
        put(seed(0, 0, 0.42), 19, 38, 1) +
        put(seed(0, 0, 0.42), 27, 35, 1) +
        put(seed(0, 0, 0.42), 26, 43, 1),
    // une enveloppe fermée, on ne sait pas encore
    jSecret: () =>
        SHADOW(32, 57, 23, 3) +
        R(6, 14, 52, 40, 5, '#fff3cf', 2.6) +
        L('M8 50 L25 34 M56 50 L39 34', 2, '#d8bf8c') +
        P('M7 17 Q32 47 57 17 Q55 14 52 14 H12 Q9 14 7 17Z', '#ffe6bd', 2.5) +
        C(32, 32, 11, '#c8453a', 2.4) +
        L('M28.4 29 Q29 25.4 32.4 25.6 Q36 26 35.6 29.2 Q35 31.4 32.2 32.6 V34.4 M32.2 38 V38.2', 2.9, '#fff8e6') +
        HL(25, 25.6, 2.4, 1.4),

    // ---- les départs ----
    jGraine: () => SHADOW(32, 57, 18, 3.4) + seed(32, 33, 1.7) + L('M8 20 L13 23 M56 20 L51 23 M32 3 V7', 2.6, '#d9a441'),
    jMalle: () =>
        SHADOW(32, 58, 23, 3) +
        L('M24 17 V10 Q24 7 27 7 H37 Q40 7 40 10 V17', 6.4) +
        L('M24 17 V10 Q24 7 27 7 H37 Q40 7 40 10 V17', 2.8, '#8a5426') +
        R(7, 16, 50, 40, 6, '#b9834a', 2.6) +
        R(14, 16, 6.5, 40, 0, '#8a5426', 2) +
        R(43.5, 16, 6.5, 40, 0, '#8a5426', 2) +
        C(32, 30, 8, '#5aa9e6', 2) +
        F('M27 27 Q31 24 32.6 27.6 Q31 31 28 31 Q26 29.6 27 27Z M33 32 Q37 30 38 33 Q35 37 33 35Z', '#8ccf62') +
        P('M24 44 L36 41 L38 49 L26 52Z', '#ffe08a', 1.8) +
        HL(10.6, 21, 1.4, 3.4, 0),
    // un vieil engrenage, une toile d'araignée
    jVieille: () => {
        const t = [0, 45, 90, 135, 180, 225, 270, 315]
            .map(a => `<g transform="translate(29 34) rotate(${a})">${R(-4, -25, 8, 10, 2, '#a5744a', 2.2)}</g>`)
            .join('');
        return (
            SHADOW(29, 60, 19, 2.6) +
            t +
            C(29, 34, 19, '#b98556', 2.6) +
            F('M29 16 Q46 20 46.4 36 Q44 50 31 51.6 Q42 38 29 16Z', '#8a5426', 0.45) +
            C(29, 34, 7, '#5e3a1c', 2.3) +
            L('M17 25 L21 29 L18 32 M38 45 L41 42', 1.9, '#5e3a1c') +
            L('M61 4 L38 20 M61 4 L45 30 M61 4 L58 32 M50 11 Q50 16 54 18 Q57 18 59.4 17 M44 16 Q45 23 51 24 Q56 25 58.6 23.6', 1.5, '#cfc6b4')
        );
    },
    // la machine repart chez le voisin
    jPret: () => gear(24, 26, 15) + arrow('M52 28 Q56 52 32 53 H20', 'M27 45.5 L18.5 53 L27 60', '#6cc04a'),
    jTrousse: () =>
        SHADOW(32, 58, 23, 3) +
        L('M23 21 Q23 8 32 8 Q41 8 41 21', 6.6) +
        L('M23 21 Q23 8 32 8 Q41 8 41 21', 3, '#8a5426') +
        P('M9 23 Q32 17 55 23 L57 51 Q57 56 52 56 H12 Q7 56 7 51Z', '#e58aa6', 2.6) +
        P('M9 23 Q32 17 55 23 L55.6 33 Q32 42 8.4 33Z', '#f4adc2', 2.3) +
        C(32, 42, 9, '#fff8e6', 2.1) +
        P('M27 45 Q26 36 37 37 Q37.6 46 27 45Z', '#6cc04a', 1.8) +
        L('M28 44.4 L34 39.6', 1.4, '#3f8f2e') +
        HL(15, 26, 3.4, 1.6),
    // trois lots, à prendre ou à laisser
    jChoix: () => {
        const card = (x, a, c, inner) => `<g transform="translate(${x} 34) rotate(${a})">${R(-11, -20, 22, 36, 4, c, 2.4) + inner}</g>`;
        return (
            SHADOW(32, 58, 23, 3) +
            card(16, -14, '#bfe3f7', E(0, -3, 5, 6, '#5aa9e6', 0, 1.8)) +
            card(48, 14, '#ffd2c4', E(0, -3, 5, 5, '#e2574c', 0, 1.8)) +
            card(32, 0, '#fff8e6', `<g transform="translate(0 -3)">${C(0, 0, 6.4, '#f2c14e', 2) + C(0, 0, 3.4, '#ffd977', 1.2)}</g>`) +
            C(43, 50, 8.4, '#6cc04a', 2.4) +
            L('M39 50 L42 53 L47 47', 2.8, '#fff8e6')
        );
    },

    // ---- le champ ----
    jTrois: () => put([0, 1, 2].map(k => soil(5 + k * 18.3, 18, 17) + sprig(13.5 + k * 18.3, 29)).join(''), 0, -4, 1) + badge('3', '#3f8f2e'),
    // partout la même plante
    jUneCulture: () =>
        [0, 1].flatMap(r => [0, 1].map(c => soil(8 + c * 24.6, 8 + r * 24.6, 23) + put(items.carrot(), 10 + c * 24.6, 9 + r * 24.6, 0.3))).join(''),
    jRangee: () =>
        [0, 1, 2]
            .map(r => R(7, 7 + r * 17.5, 50, 15.5, 4, r === 1 ? '#9a6638' : '#c9ab86', 2.3) + (r === 1 ? '' : L(`M12 ${14.7 + r * 17.5} H52`, 1.6, '#a98a64')))
            .join('') + [15, 26.4, 37.8, 49].map(x => sprig(x, 36.6)).join(''),
    // la terre tourne : une autre plante à chaque fois
    jSol: () =>
        soil(18, 18, 28) +
        put(sprig(0, 0), 32, 32, 1.3) +
        arrow('M9 33 Q7 14 24 10', 'M17.6 5.6 L25.5 9.6 L21 17.4', '#5aa9e6') +
        arrow('M55 31 Q57 50 40 54', 'M46.4 58.4 L38.5 54.4 L43 46.6', '#5aa9e6'),
    jSansEngrais: () => no(items.fertilizer()),
    // ---- le pré ----
    jUneEspece: () => put(animals.chicken(), -3, 6, 0.56) + put(animals.chicken(), 28, 6, 0.56) + put(animals.chicken(), 13, 22, 0.58),
    jDort: () => put(animals.sheep(), -1, 12, 0.76) + zed(38, 7, 0.9) + zed(53, 4, 0.5),
    jMinute: () => SHADOW(24, 57, 15, 3) + egg(24, 36, 1.45) + dial(47, 19, 13, P('M47 19 V6 A13 13 0 0 1 60 19Z', '#ff9d8c', 1.4)),
    // ---- l'atelier ----
    jUneMachine: () => put(ui.gear ? gear(26, 27, 16) : '', 0, 0, 1) + R(2, 47, 34, 9, 3, '#a8693a', 2.3) + badge('1', '#c8453a'),
    jTourne: () =>
        gear(20, 22, 11.5) +
        `<g opacity=".45">${gear(44, 42, 11.5)}</g>` +
        arrow('M40 12 Q54 12 54 25', 'M47.6 19.6 L54 27 L60.4 19.6', '#ffd23f') +
        arrow('M24 53 Q10 53 10 41', 'M3.8 46.4 L10 39 L16.4 46.4', '#ffd23f'),
    jRepete: () => no(put(items.bread(), 0, 0, 0.62) + put(items.bread(), 24, 22, 0.62)),
    jTroisRec: () => put(paper(doc(44, 24) + doc(44, 32) + doc(36, 40)), -4, -3, 0.92) + badge('3'),
    jUse: () =>
        gear(31, 32, 19) +
        L('M42 15 L35 26 L42 31 L34 47', 5) +
        L('M42 15 L35 26 L42 31 L34 47', 2, '#fff8e6') +
        P('M53 44 L60 47 L56 53Z', '#a9b3bd', 2) +
        P('M50 56 L54 60 L48 61Z', '#a9b3bd', 1.8),
    jDoubleIng: () => put(items.wheat(), -4, -2, 0.76) + put(items.wheat(), 18, 10, 0.76) + badge('2', '#3f8f2e'),
    // une file, plusieurs machines
    jFile: () =>
        gear(15, 17, 8.4) +
        gear(47, 17, 8.4) +
        L('M15 30 Q15 40 31 40 Q47 40 47 30', 6) +
        L('M15 30 Q15 40 31 40 Q47 40 47 30', 2.6, '#ffd23f') +
        [0, 1, 2].map(k => R(6 + k * 18, 44, 15.4, 14, 4, k ? '#fff8e6' : '#bfe89f', 2.2)).join(''),
    // ---- l'argent ----
    jDette: () => paper(doc(44, 20) + doc(38, 27) + coin(26, 43, 9)) + minus(49, 47, 10.5),
    jDetteOff: () =>
        paper(doc(44, 20) + doc(38, 27) + coin(26, 43, 9)) +
        C(49, 47, 10.5, '#6cc04a', 2.5) +
        L('M44 47 L48 51 L54.6 43', 6) +
        L('M44 47 L48 51 L54.6 43', 2.9, '#fff8e6'),
    jParDix: () =>
        put(
            crate(24) + [16, 27, 38, 48].map(x => C(x, 20, 7, '#e2574c', 2.2) + HL(x - 2.4, 17.4, 2, 1.2)).join('') + R(9, 24, 46, 8, 2, '#c98a4b', 2.4),
            -2,
            -5,
            0.92,
        ) + badge('10', '#3f8f2e'),
    jYoyo: () =>
        coin(32, 33, 12.5) + arrow('M10 50 V16', 'M3.6 22.6 L10 14 L16.4 22.6', '#6cc04a') + arrow('M54 14 V48', 'M47.6 41.4 L54 50 L60.4 41.4', '#e2574c'),
    jDemi: () =>
        SHADOW(30, 57, 19, 3) +
        P('M8 30 L30 8 H52 Q56 8 56 12 V34 L34 56 Q31 58 28 55 L9 36 Q6 33 8 30Z', '#f2c14e', 2.6) +
        C(47, 17, 3.6, '#fff8e6', 2.2) +
        L('M22 42 L40 24', 2.8) +
        put(digits('1', 0, 0, 1), 20, 21, 0.72) +
        put(digits('2', 0, 0, 1), 34, 35, 0.72),
    // ---- la grange ----
    jAbime: () =>
        SHADOW(32, 58, 17, 3) +
        P('M32 20 Q42 12 50 20 Q58 31 50 45 Q43 57 34 54 Q32 53 30 54 Q20 57 14 45 Q6 31 14 20 Q22 12 32 20Z', '#a8733f', 2.6) +
        F('M44 17 Q56 27 48 44 Q42 54 34 52 Q48 42 44 17Z', '#7a4d26', 0.5) +
        L('M32 20 Q31 12 35 7', 3.2) +
        E(23, 32, 5.4, 4.4, '#6b7f3a', 0, 1.7) +
        E(37, 42, 4, 3.2, '#6b7f3a', 0, 1.6) +
        L('M48 10 Q51 6 48 3 M55 14 Q59 11 57 7', 2.2, '#8f9a55') +
        HL(18, 24, 3, 1.8),
    jCinqSortes: () => put(ui.shelf(), -3, -4, 0.94) + badge('5'),
    jVide: () => put(ui.barn(), -3, 6, 0.8) + arrow('M36 40 Q42 14 56 12', 'M48 5 L57.4 11.4 L51 20.4', '#e2574c'),
    jLoyer: () => put(ui.barn(), 0, -4, 0.88) + coin(48, 47, 12.5),
    // ---- le rythme ----
    jQuart: () =>
        SHADOW(32, 59, 18, 3) +
        C(32, 32, 24, '#f2c14e', 2.6) +
        C(32, 32, 18.4, '#fff8e6', 2) +
        P('M32 32 H13.6 A18.4 18.4 0 0 1 32 13.6Z', '#8ccf62', 1.6) +
        L('M32 14 V18 M50 32 H46 M32 50 V46', 2.2, '#b59a72') +
        C(32, 32, 2.6, O, 0) +
        HL(17, 16, 4, 2),
    jPause: () =>
        SHADOW(32, 59, 18, 3) +
        C(32, 32, 24, '#5aa9e6', 2.6) +
        R(21, 20, 8, 24, 3, '#fff8e6', 2.3) +
        R(35, 20, 8, 24, 3, '#fff8e6', 2.3) +
        HL(18, 17, 4.6, 2.4),
    jAttend: () => put(ui.hand(), -6, 6, 0.86) + dial(47, 18, 13),
    // un ticket, composté une fois
    jUnEssai: () =>
        SHADOW(32, 52, 24, 3) +
        `<g transform="rotate(-9 32 32)">${P('M5 17 H59 V26 Q53 27 53 32 Q53 37 59 38 V47 H5 V38 Q11 37 11 32 Q11 27 5 26Z', '#ffd977', 2.6) + L('M42 19 V45', 2, '#c9953a') + L('M27 24 L23 26.6 M27 24 V40', 7.4) + L('M27 24 L23 26.6 M27 24 V40', 3.4, '#fff8e6') + L('M47 28 V36', 2.2, '#c9953a')}</g>`,

    // ---- les coups de pouce ----
    jOr: () =>
        put(items.wheat(), 2, 2, 0.94) +
        L('M10 10 V18 M6 14 H14 M54 8 V14 M51 11 H57 M55 44 V50 M52 47 H58', 4.8) +
        L('M10 10 V18 M6 14 H14 M54 8 V14 M51 11 H57 M55 44 V50 M52 47 H58', 2.1, '#ffd23f'),
    jUneBete: () => put(animals.sheep(), -2, 7, 0.8) + plus(50, 15, 10.5),
    // une botte de foin qui brille
    jFoinOr: () =>
        SHADOW(32, 57, 24, 3) +
        P('M8 26 Q8 21 13 21 H51 Q56 21 56 26 V50 Q56 55 51 55 H13 Q8 55 8 50Z', '#f2c14e', 2.6) +
        L('M13 28 L20 26 M30 27 L38 25 M45 29 L52 27 M12 40 L19 43 M28 38 L37 41 M44 45 L51 42 M26 49 L34 50 M14 50 L19 49', 2, '#c9953a') +
        R(18, 20, 5.4, 36, 1, '#e2574c', 2) +
        R(41, 20, 5.4, 36, 1, '#e2574c', 2) +
        L('M32 5 V13 M28 9 H36 M48 8 V13 M45.5 10.5 H50.5', 5) +
        L('M32 5 V13 M28 9 H36 M48 8 V13 M45.5 10.5 H50.5', 2.2, '#ffd23f'),
    jSecond: () => gear(25, 36, 16.5) + plus(47, 17),
    jMoinsUn: () => put(items.wheat(), -3, 3, 0.86) + minus(47, 17),
    // le réveil saute
    jBond: () =>
        SHADOW(33, 60, 12, 2.4) +
        L('M12 52 Q8 56 4 55 M16 58 Q13 62 8 62', 2.6, '#b59a72') +
        C(35, 29, 19, '#6cc04a', 2.6) +
        dial(35, 29, 13.6) +
        L('M24 45 L19 52 M46 45 L52 50', 6.2) +
        L('M24 45 L19 52 M46 45 L52 50', 2.8, '#3f8f2e') +
        E(21, 11.4, 6, 4.4, '#8ccf62', -38, 2.2) +
        E(49, 11.4, 6, 4.4, '#8ccf62', 38, 2.2),

    // ---- les événements ----
    jVent: () => {
        const d =
            'M6 24 H36 Q46 24 46 16 Q46 9 39 9 Q33 9 33 14 M6 34 H50 Q59 34 59 42 Q59 50 51 50 Q45 50 45 45 M6 44 H28 Q36 44 36 51 Q36 57 30 57 Q25 57 25 53';
        return L(d, 7) + L(d, 3.4, '#cfeaf7') + put(P('M0 0 Q9 -9 17 -2 Q9 6 0 0Z', '#6cc04a', 2.2), 46, 25, 0.8);
    },
    // un nuage posé sur le champ
    jBrume: () =>
        P('M14 32 Q5 32 5 24 Q5 17 13 16 Q16 6 27 7 Q37 8 39 15 Q46 11 52 16 Q59 18 58 25 Q57 32 49 32Z', '#e4ecf0', 2.6) +
        HL(22, 15, 5, 2.6) +
        L('M8 41 H43 M51 41 H57 M13 50 H20 M28 50 H56 M9 59 H38', 6.6) +
        L('M8 41 H43 M51 41 H57 M13 50 H20 M28 50 H56 M9 59 H38', 3, '#c4d3db'),
    jRenard: () =>
        SHADOW(32, 59, 17, 3) +
        P('M9 6 L25 17 H39 L55 6 Q59 24 53 36 Q46 45 32 58 Q18 45 11 36 Q5 24 9 6Z', '#ee8a3c', 2.6) +
        P('M12.6 12.4 L22 19 L14.4 26Z', '#5e3a1c', 1.6) +
        P('M51.4 12.4 L42 19 L49.6 26Z', '#5e3a1c', 1.6) +
        P('M11 36 Q20 32 27 38 L32 45 L37 38 Q44 32 53 36 Q46 45 32 58 Q18 45 11 36Z', '#fff8e6', 2) +
        E(23, 30, 2.7, 3.4, O, 0, 0) +
        E(41, 30, 2.7, 3.4, O, 0, 0) +
        C(22.2, 28.8, 1, '#fff', 0) +
        C(40.2, 28.8, 1, '#fff', 0) +
        E(32, 53.6, 4.4, 3.3, O, 0, 0) +
        HL(20, 22, 3.4, 1.7, 20),
    jSansEau: () =>
        no(
            R(26, 6, 12, 5, 2.4, '#e2574c', 2.3) +
                R(30, 10, 4, 9, 0, '#8a96a0', 2) +
                P('M8 20 H42 Q54 20 54 34 V38 H43 V35 Q43 32 39 32 H8Z', '#a9b3bd', 2.6) +
                R(4, 16, 7, 20, 2, '#8a96a0', 2.3) +
                HL(20, 24, 6, 1.6, 0) +
                P('M48.6 43 Q42.4 51 44 55 Q46 59 48.6 59 Q51.4 59 53.4 55 Q54.8 51 48.6 43Z', '#5aa9e6', 2.1),
        ),
    jMachOr: () => {
        const t = [0, 45, 90, 135, 180, 225, 270, 315]
            .map(a => `<g transform="translate(31 34) rotate(${a})">${R(-4.2, -26, 8.4, 11, 2, '#e0a62e', 2.3)}</g>`)
            .join('');
        return (
            t +
            C(31, 34, 20, '#f2c14e', 2.6) +
            C(31, 34, 13, '#ffd977', 1.6) +
            C(31, 34, 6.4, '#a8793a', 2.3) +
            HL(21, 23, 4.6, 2.5) +
            L('M55 5 V13 M51 9 H59 M58 50 V56 M55 53 H61', 5) +
            L('M55 5 V13 M51 9 H59 M58 50 V56 M55 53 H61', 2.2, '#ffd23f')
        );
    },
});
