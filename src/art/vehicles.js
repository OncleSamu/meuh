// Le train, la montgolfière, le camion de ferme et la charrette.
import { C, E, F, FC, HL, L, O, P, R, SHADOW } from './kit.js';

export const truck = () =>
    SHADOW(60, 61, 55, 3) +
    // sacs de grain et caisse de récolte dépassant du plateau arrière
    E(20, 17, 10, 6.5, '#e2c48a', -6, 2) +
    E(34, 18, 9, 6, '#d6b274', 5, 2) +
    R(43, 12, 19, 10, 2, '#d49a52', 1.8) +
    L('M43 17 L62 17', 1.1, '#946228') +
    FC(48, 12, 2.2, '#e2412f') +
    FC(53, 11.5, 2.2, '#6cc04a') +
    FC(58, 12, 2.2, '#f4c038') +
    // ridelles en chêne du plateau arrière avec ferrures d'angle
    R(4, 20, 64, 27, 2.5, '#c48a4c', 2.4) +
    F('M5 39 L67 39 L67 46 L5 46Z', '#8c5624', 0.35) +
    L('M5 28.5 L67 28.5 M5 37 L67 37', 1.8, '#8b5a2b') +
    L('M20 21 L20 46 M36 21 L36 46 M52 21 L52 46', 1.6, '#8b5a2b') +
    R(4, 20, 4.5, 27, 1, '#5a606c', 1.4) +
    R(63.5, 20, 4.5, 27, 1, '#5a606c', 1.4) +
    // châssis acier et pare-chocs chromé
    R(6, 44, 109, 6, 2.5, '#5e646e', 2) +
    // cabine rétro rouge cerise à capot arrondi et casquette de pare-brise
    P('M68 47 L68 18 Q68 13 74 13 L92 13 Q98 13 102 22 L108 31 Q115 33 115 40 L115 47Z', '#d9382e', 2.4) +
    F('M69 38 L114 38 L114 46 L69 46Z', '#9e221a', 0.35) +
    // casquette de toit et rétroviseur
    L('M94 14 L101 16', 2.4, '#3a2618') +
    // vitre lumineuse de cabine avec montant et reflets
    P('M74 18 L90 18 Q95 18 97 23 L101 31 L74 31Z', '#c9ecfd', 2.2) +
    F('M77 19.5 L82 19.5 L78.5 30 L75.5 30Z', '#fff', 0.72) +
    F('M84.5 19.5 L87 19.5 L83.5 30 L81.8 30Z', '#fff', 0.42) +
    // grille de calandre chromée, phare rond doré et poignée de portière
    R(109, 34, 6, 10, 1.5, '#d6dfe8', 1.6) +
    L('M110 37 L114 37 M110 40.5 L114 40.5', 1.1, '#5a606c') +
    C(112, 37, 3, '#ffe062', 1.8) +
    FC(111.3, 36.2, 0.9, '#fff', 0.85) +
    R(78, 35, 7, 2.6, 1.2, '#e2e8ee', 1.3) +
    L('M69 33 L104 33', 1.4, '#f4c848') +
    // garde-boue cintrés et trois grandes roues à jantes chromées
    [22, 50, 94]
        .map(
            x =>
                P(`M${x - 11} 49 Q${x} 38 ${x + 11} 49`, 'none', 2.6) +
                C(x, 52, 9.2, '#343840', 2.2) +
                C(x, 52, 5, '#cfd8e2', 1.8) +
                C(x, 52, 2.2, '#8a94a0', 1.2),
        )
        .join('') +
    // petite volute de fumée derrière l'échappement
    FC(2, 48, 2.4, '#e6edf2', 0.7);

export function loco() {
    return (
        SHADOW(32, 60, 30, 3) +
        // volutes blanches de vapeur sortant de la cheminée
        FC(12, 6, 3.6, '#fff', 0.88) +
        FC(18, 4.5, 4.2, '#fff', 0.82) +
        FC(24, 3.5, 3, '#eef4f8', 0.72) +
        // chasse-pierres avant en fer forgé
        P('M0 53 L9 44 L9 53Z', '#434852', 2) +
        L('M3 52 L8 47 M6 52 L9 49', 1.2, '#8a929e') +
        // cheminée évasée noire et dôme de vapeur en laiton
        P('M9 26 L11 11 L17 11 L19 26Z', '#3a3e48', 2.2) +
        P('M7 10 L21 10 L19 14 L9 14Z', '#4d525e', 2) +
        P('M24 26 Q24 19 29 19 Q34 19 34 26Z', '#e8b63a', 2) +
        HL(27.5, 22, 1.4, 2, -10, 0.55) +
        // chaudière cylindrique rouge cerise cerclée de laiton
        R(5, 26, 33, 23, 4, '#d43a2e', 2.4) +
        F('M6 41 L37 41 L37 48 L6 48Z', '#8e2018', 0.35) +
        L('M15 26.5 L15 48.5 M26 26.5 L26 48.5', 2.2, '#f0c248') +
        HL(21, 31, 8, 1.8, 0, 0.35) +
        // fanal avant en laiton lumineux
        R(2, 34, 5, 8, 2, '#434852', 1.8) +
        E(2.8, 38, 2.2, 3.2, '#ffe062', 0, 1.2) +
        // cabine bleu marine à toit galbé et fenêtre cintrée cerclée de laiton
        R(36, 12, 23, 37, 2.5, '#335c9c', 2.4) +
        P('M32 12 Q47.5 6 63 12 L60 15 L35 15Z', '#3a3e48', 2.2) +
        P('M41 30 L41 21 Q47.5 16 54 21 L54 30Z', '#c9ecfd', 2) +
        F('M43 21 L47 21 L44 29 L42 29Z', '#fff', 0.65) +
        L('M37 33 L58 33', 1.6, '#f0c248') +
        // tablier noir et trois roues motrices rouges liées par une bielle d'acier
        R(4, 46, 56, 5, 1.8, '#3a3e48', 2) +
        [14, 30, 48]
            .map(
                (x, i) =>
                    C(x, 52, i === 2 ? 7.6 : 6.6, '#3a3e48', 2.2) +
                    C(x, 52, i === 2 ? 4.6 : 3.8, '#c83a2e', 1.5) +
                    C(x, 52, 1.8, '#e8eef4', 1.1),
            )
            .join('') +
        L('M14 52 L48 52', 3.4, O) +
        L('M14 52 L48 52', 1.8, '#d4dde6')
    );
}

export const wagon = (c = '#8b5a2b') =>
    SHADOW(32, 60, 29, 3) +
    // caisse de wagon en planches colorées avec renforts d'acier et ombre basse
    R(5, 22, 54, 25, 2.5, c, 2.4) +
    F('M6 39 L58 39 L58 46 L6 46Z', 'rgba(0,0,0,.22)') +
    L('M6 30 L58 30 M6 38 L58 38', 1.5, 'rgba(0,0,0,.28)') +
    L('M18 23 L18 46 M32 23 L32 46 M46 23 L46 46', 1.5, 'rgba(0,0,0,.24)') +
    // barres d'angle en fer et rebord supérieur
    R(4, 20, 56, 3.8, 1.2, '#5a606c', 1.6) +
    R(5, 23, 3.5, 24, 0.8, '#4a505c', 1.2) +
    R(55.5, 23, 3.5, 24, 0.8, '#4a505c', 1.2) +
    // châssis noir avec tampons d'attelage aux deux extrémités
    R(2, 46, 60, 5, 1.8, '#3a3e48', 2) +
    R(0, 46.5, 3, 4, 1, '#5a606c', 1.4) +
    R(61, 46.5, 3, 4, 1, '#5a606c', 1.4) +
    // deux roues ferroviaires à rayons
    [16, 48]
        .map(
            x =>
                C(x, 53, 6.4, '#3a3e48', 2) +
                C(x, 53, 3.4, '#b8c4cc', 1.4) +
                FC(x, 53, 1.3, '#4a505c'),
        )
        .join('');

export function balloonArt(a, b) {
    return (
        P('M32 4 C10 4 4 22 8 34 C12 44 22 50 26 56 L38 56 C42 50 52 44 56 34 C60 22 54 4 32 4Z', a, 2.4) +
        P('M32 4 C24 4 20 22 22 34 C24 44 28 50 29 56 L35 56 C36 50 40 44 42 34 C44 22 40 4 32 4Z', b, 2) +
        HL(16, 18, 4, 8, 20, 0.45) +
        L('M26 56 L27 66 M38 56 L37 66', 1.6) +
        R(24, 64, 16, 12, 2, '#c08b52', 2) +
        L('M24 68 L40 68', 1.4, '#7a4a2a')
    );
}

export function cart() {
    return (
        SHADOW(32, 60, 29, 3) +
        // bâche de roulotte bombée pourpre et or à arceaux
        P('M6 42 L6 25 Q6 9 32 9 Q58 9 58 25 L58 42Z', '#8e5ec4', 2.4) +
        F('M15 41 Q15 16 24 11 L28 11 Q23 18 23 41Z', '#f4c848', 0.92) +
        F('M36 41 Q37 16 40 11 L44 11 Q49 18 47 41Z', '#f4c848', 0.92) +
        P('M6 42 L6 25 Q6 9 32 9 Q58 9 58 25 L58 42Z', 'none', 2.4) +
        // liseré festonné doré en bas de la toile
        L('M6 39 L58 39', 2, '#f4c848') +
        // petite lanterne suspendue à l'avant droit
        L('M58 28 L61 28 L61 32', 1.4, '#3a2618') +
        C(61, 34, 2.2, '#ffe062', 1.4) +
        // caisse en bois de la charrette et brancards avant
        R(4, 39, 56, 11, 2, '#b4743c', 2.2) +
        L('M6 44.5 L58 44.5 M18 39.5 L18 49.5 M32 39.5 L32 49.5 M46 39.5 L46 49.5', 1.2, '#7a4820') +
        L('M59 45 L64 43', 3, '#7a4a24') +
        // grandes roues en bois cerclées de fer à rayons
        [18, 46]
            .map(
                x =>
                    C(x, 52, 8.2, '#8b5a2b', 2.2) +
                    C(x, 52, 5.2, '#f5efe4', 1.4) +
                    L(`M${x - 5} 52 L${x + 5} 52 M${x} 47 L${x} 57 M${x - 3.6} 48.4 L${x + 3.6} 55.6 M${x - 3.6} 55.6 L${x + 3.6} 48.4`, 1.2, '#6b401e') +
                    C(x, 52, 1.8, '#e8b63a', 1.1),
            )
            .join('')
    );
}
