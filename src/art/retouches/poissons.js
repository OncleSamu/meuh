// Refonte de 22 poissons et fruits de mer emblématiques aux silhouettes anatomiques fidèles.
import { C, E, F, FC, FE, HL, L, O, P, SHADOW, items } from '../kit.js';

const eye = (x, y, r = 2.8) =>
    C(x, y, r, '#fff', 1.3) +
    FC(x + r * 0.16, y, r * 0.56, O) +
    FC(x - r * 0.25, y - r * 0.28, r * 0.26, '#fff') +
    FC(x + r * 0.3, y + r * 0.28, r * 0.14, '#fff', 0.75);

Object.assign(items, {
    // 1. Brochet : long prédateur fuselé vert mousse à bec de canard et taches dorées
    pike: () =>
        SHADOW(32, 54, 24, 2.5) +
        P('M49 32 L61 22 Q58 32 61 42 L49 34Z', '#7c9a42', 2) +
        P('M38 24 Q43 17 48 24Z', '#88a64a', 1.8) +
        P('M38 40 Q43 46 47 40Z', '#88a64a', 1.7) +
        P('M4 33 C9 25 22 23 36 24 C45 25 50 28 52 32 C50 37 44 40 34 40 C20 40 9 39 4 33Z', '#5a8438', 2.1) +
        F('M8 35 C18 40 36 40 48 36 C42 40 20 41 8 35Z', '#dce6b4', 0.9) +
        // marbrures vert-or typiques du brochet
        FE(24, 29, 2.6, 1.3, '#d4e288', 0.78, -10) +
        FE(31, 31, 2.8, 1.3, '#d4e288', 0.78, 8) +
        FE(38, 29, 2.4, 1.2, '#d4e288', 0.75, -8) +
        FE(44, 32, 2.2, 1.1, '#d4e288', 0.72, 10) +
        P('M21 37 Q26 35 28 41 Q23 43 21 38Z', '#88a64a', 1.4) +
        L('M5 34.5 Q11 36 16 34.5', 1.5) +
        L('M19 26 Q17 32 19 38', 1.5, 'rgba(58,38,24,.5)') +
        eye(13.5, 29.5, 2.6) +
        HL(28, 26, 8, 1.5, -4, 0.35),

    // 2. Anguille : corps serpentin lisse à nageoire dorsale continue et ventre argenté
    eel: () =>
        SHADOW(32, 54, 23, 2.5) +
        // nageoire dorsale-caudale continue
        P('M17 26 C24 19 34 22 40 28 C46 34 54 31 59 24 C59 35 50 42 41 37 C34 32 26 31 18 35Z', '#626c52', 1.6) +
        // corps sinueux en S brillant
        L('M8 31 C15 24 26 25 34 33 C42 41 51 39 58 29', 11.5, '#3a2618') +
        L('M8 31 C15 24 26 25 34 33 C42 41 51 39 58 29', 7.8, '#4e583e') +
        L('M9 33 C16 28 26 29 34 35.5 C42 41.5 50 40 56 32', 2.4, '#c4ccb0') +
        L('M11 29 C17 24 26 25 33 31', 1.4, '#889474') +
        eye(10.5, 29.5, 2.2) +
        L('M5.5 32.5 Q8 34 10 32.5', 1.3),

    // 3. Silure : large tête aplatie, 4 longs barbillons souples et peau ardoise marbrée
    catfish: () =>
        SHADOW(32, 55, 23, 2.5) +
        // longue nageoire anale et caudale arrondie
        P('M46 31 Q57 22 60 32 Q57 42 46 35Z', '#4c525e', 2) +
        P('M25 41 Q38 49 51 37 L48 34 L25 39Z', '#565c6a', 1.7) +
        P('M23 22 Q27 16 32 22Z', '#4c525e', 1.7) +
        // corps massif effilé vers la queue
        P('M6 31 C8 20 22 19 36 24 C45 27 51 29 53 32 C51 36 44 39 34 42 C20 44 8 41 6 31Z', '#5e6472', 2.1) +
        F('M9 35 C18 42 34 42 46 37 C38 43 18 44 9 35Z', '#bfc4ce', 0.9) +
        FE(28, 28, 4.5, 2, '#444854', 0.45, -8) +
        FE(37, 30, 4, 1.8, '#444854', 0.45, 6) +
        P('M21 36 Q27 34 29 41 Q23 42 21 38Z', '#4c525e', 1.5) +
        // longs barbillons caractéristiques du silure
        L('M8 33 Q2 38 3 47 M10 35 Q7 43 10 49 M9 30 Q3 26 2 21 M11 34 Q5 36 4 41', 1.7, '#3a2618') +
        eye(14.5, 28.5, 2.6) +
        HL(26, 24, 7, 1.8, -8, 0.35),

    // 4. Poisson doré : voilier élégant aux nageoires flottantes translucides et écailles d'or
    goldfish: () =>
        SHADOW(32, 56, 21, 2.5) +
        // queue voile double très gracieuse
        P('M43 32 C51 16 62 17 59 29 C56 32 54 33 58 36 C62 46 50 50 43 35Z', '#ffbe48', 1.9) +
        L('M46 31 L56 23 M47 33 L56 32 M46 35 L55 43', 1, '#d87616') +
        // haute nageoire dorsale en voile
        P('M21 21 C26 9 40 9 43 22 L38 24 L23 23Z', '#ffb838', 1.9) +
        P('M25 43 Q30 53 38 45Z', '#ffbe48', 1.7) +
        // corps rond doré lumineux
        P('M7 33 C11 19 29 17 44 25 C49 28 49 38 44 41 C29 49 11 46 7 33Z', '#ff9a1e', 2.1) +
        F('M10 36 C20 45 34 45 43 40 C36 47 18 47 10 36Z', '#ffe484', 0.92) +
        L('M25 29 Q27 31 25 33 M31 28 Q33 30 31 32 M31 34 Q33 36 31 38 M37 31 Q39 33 37 35', 1.1, '#ffe484') +
        P('M22 37 Q28 36 30 43 Q24 44 22 39Z', '#ffbe48', 1.5) +
        eye(15.5, 29.5, 3) +
        L('M8 35 Q11 37 13.5 35', 1.5) +
        HL(27, 24, 6.5, 2, -12, 0.5),

    // 5. Saumon : silhouette hydrodynamique bleu-argent, flanc rosé et mouchetures dorsales
    salmon: () =>
        SHADOW(32, 55, 23, 2.5) +
        P('M48 32 L61 20 Q57 32 61 44 L48 35Z', '#788ea2', 2) +
        P('M25 21 Q32 13 39 21Z', '#788ea2', 1.8) +
        P('M41 23 Q44 20 46 24Z', '#788ea2', 1.3) +
        P('M29 42 Q34 49 39 42Z', '#94a6b8', 1.6) +
        P('M5 33 C10 21 28 18 46 24 C51 27 51 37 46 40 C28 46 10 44 5 33Z', '#7c9eb8', 2.1) +
        F('M9 35 C19 42 36 42 46 38 C39 44 19 45 9 35Z', '#eef4f8', 0.92) +
        // bande latérale rosée de remontée
        F('M16 32 Q31 29 45 32 Q31 37 16 34Z', '#f29898', 0.62) +
        FC(26, 25, 1, '#3a4a5a') +
        FC(32, 24, 1, '#3a4a5a') +
        FC(38, 26, 1, '#3a4a5a') +
        FC(43, 28, 0.9, '#3a4a5a') +
        P('M22 36 Q28 35 30 41 Q24 42 22 38Z', '#94a6b8', 1.4) +
        L('M6 34.5 Q10 36 13.5 34', 1.5) +
        L('M21 24 Q19 32 21 40', 1.5, 'rgba(58,38,24,.45)') +
        eye(14, 29.5, 2.7) +
        HL(29, 23.5, 7.5, 1.7, -8, 0.45),

    // 6. Truite arc-en-ciel : flanc nacré rose-iridescent et points noirs fins sur le dos
    trout: () =>
        SHADOW(32, 55, 22, 2.5) +
        P('M48 32 L60 21 Q57 32 60 43 L48 35Z', '#889ca6', 2) +
        P('M26 21 Q32 13 39 21Z', '#889ca6', 1.8) +
        P('M42 24 Q45 21 47 25Z', '#889ca6', 1.3) +
        P('M29 42 Q34 48 39 42Z', '#a4b4bc', 1.6) +
        P('M6 32 C10 20 29 17 46 23 C51 27 51 37 46 41 C29 47 10 44 6 32Z', '#7ea0a8', 2.1) +
        F('M10 36 C20 43 36 43 46 39 C39 45 20 46 10 36Z', '#eef4f2', 0.92) +
        F('M15 32 Q31 28 46 32 Q31 36 15 34Z', '#f48fa2', 0.72) +
        [
            [24, 25],
            [29, 23],
            [35, 24],
            [40, 26],
            [32, 28],
            [44, 29],
            [53, 27],
            [54, 34],
        ]
            .map(([x, y]) => FC(x, y, 1, '#323c44'))
            .join('') +
        P('M22 36 Q28 35 30 41 Q24 42 22 38Z', '#a4b4bc', 1.4) +
        L('M7.5 34.5 Q11 36 14 34', 1.5) +
        L('M22 24 Q20 32 22 40', 1.5, 'rgba(58,38,24,.45)') +
        eye(15, 29, 2.7) +
        HL(29, 23, 7, 1.7, -8, 0.45),

    // 7. Perche : double dorsale épineuse, rayures zébrées et nageoires rouge-orangé vives
    perch: () =>
        SHADOW(32, 55, 22, 2.5) +
        P('M47 32 L60 20 Q57 32 60 44 L47 35Z', '#e85a24', 2) +
        // première dorsale épineuse caractéristique
        P('M21 22 L24 12 L28 19 L31 12 L35 19 L38 14 L42 22Z', '#88a848', 1.8) +
        P('M27 43 Q32 51 39 44Z', '#e85a24', 1.7) +
        P('M6 32 C10 19 29 16 46 23 C51 27 51 37 46 41 C29 48 10 45 6 32Z', '#8ab848', 2.1) +
        F('M10 36 C20 44 36 44 46 40 C39 46 20 47 10 36Z', '#f4ebb2', 0.92) +
        // 5 rayures verticales vert sombre de la perche
        L('M24 22 L22 39 M29 20 L27 40 M34 20 L33 40 M39 21 L38 39 M44 24 L43 37', 2.6, '#38581e') +
        P('M22 36 Q28 35 31 42 Q24 44 22 39Z', '#f07428', 1.5) +
        L('M7.5 34.5 Q11 36 14 34', 1.5) +
        L('M21 23 Q19 32 21 41', 1.5, 'rgba(58,38,24,.45)') +
        eye(15, 29, 2.8) +
        HL(30, 23, 7, 1.8, -8, 0.38),

    // 8. Carpe koï : somptueuse koï Kohaku blanc nacré, plaques vermillon et noir de jais, nageoires rubans
    koi: () =>
        SHADOW(32, 56, 22, 2.5) +
        P('M46 32 C53 17 62 19 59 31 C56 33 56 34 59 36 C62 46 53 48 46 35Z', '#fff6ec', 1.9) +
        L('M49 32 L57 25 M49 33 L57 40', 1, '#e87848') +
        P('M23 20 Q32 10 42 20Z', '#fff6ec', 1.8) +
        P('M26 43 Q32 52 39 44Z', '#f26a3a', 1.6) +
        P('M6 33 C10 19 29 16 46 23 C51 27 51 38 46 42 C29 49 10 46 6 33Z', '#fffbf4', 2.1) +
        // taches Kohaku rouge vermillon + accents encre
        F('M14 25 C19 21 27 21 28 28 C25 32 17 31 14 25Z', '#e83e26', 0.95) +
        F('M31 23 C38 22 44 27 42 35 C37 38 30 33 31 23Z', '#e83e26', 0.95) +
        FE(26, 36, 3.6, 2.2, '#282632', 0.88, -14) +
        FE(42, 34, 2.6, 1.8, '#282632', 0.88, 12) +
        P('M22 37 Q29 36 31 44 Q24 45 22 39Z', '#fff6ec', 1.5) +
        // petits barbillons
        L('M9 36 Q6 40 7 44 M11 37 Q10 41 12 44', 1.4, '#e85a3a') +
        eye(15.5, 29.5, 2.8) +
        HL(29, 23, 7, 1.8, -8, 0.5),

    // 9. Esturgeon : poisson cuirassé préhistorique au museau pointu, plaques osseuses et queue asymétrique
    sturgeon: () =>
        SHADOW(32, 54, 24, 2.5) +
        // queue hétérocerque (lobe supérieur long comme un requin)
        P('M46 31 L61 16 L54 32 L58 41 L46 35Z', '#627484', 2) +
        P('M38 25 Q43 19 47 26Z', '#6e8090', 1.7) +
        P('M4 33 L15 26 C26 23 39 24 49 29 L49 36 C38 40 22 40 12 37 Z', '#708494', 2.1) +
        F('M10 35 C20 39 36 39 48 35 C38 40 18 40 10 35Z', '#dce4ea', 0.92) +
        // rangée de scutelles osseuses en losanges
        [20, 26, 32, 38, 44]
            .map(x => P(`M${x - 2.2} 31 L${x} 28.8 L${x + 2.2} 31 L${x} 33.2Z`, '#c4d2dc', 1.1))
            .join('') +
        // barbillons sous le rostre
        L('M10 36 L9 41 M13 37 L13 42', 1.3, '#4a5a68') +
        P('M20 37 Q26 36 28 42 Q22 43 20 39Z', '#627484', 1.4) +
        eye(15.5, 30.5, 2.3) +
        HL(28, 26.5, 8, 1.4, -4, 0.35),

    // 10. Poulpe : manteau bombé rubis-violet tacheté, grands yeux expressifs et tentacules à ventouses
    octopus: () =>
        SHADOW(32, 57, 22, 3) +
        // 6 tentacules souples qui s'enroulent
        L('M22 36 Q10 42 12 52 Q15 56 20 52 M42 36 Q54 42 52 52 Q49 56 44 52', 6.4, '#3a2618') +
        L('M22 36 Q10 42 12 52 Q15 56 20 52 M42 36 Q54 42 52 52 Q49 56 44 52', 3.8, '#a84e94') +
        L('M26 38 Q19 48 23 55 M38 38 Q45 48 41 55 M31 39 Q29 49 32 56 M34 39 Q36 49 34 55', 6, '#3a2618') +
        L('M26 38 Q19 48 23 55 M38 38 Q45 48 41 55 M31 39 Q29 49 32 56 M34 39 Q36 49 34 55', 3.4, '#c060aa') +
        // petites ventouses pâles
        [
            [13, 49],
            [16, 53],
            [51, 49],
            [48, 53],
            [22, 51],
            [42, 51],
            [32, 52],
        ]
            .map(([x, y]) => FC(x, y, 1.3, '#f6c8e8', 0.9))
            .join('') +
        // manteau globuleux ombré
        P('M17 31 C15 16 23 9 32 9 C41 9 49 16 47 31 C45 39 39 42 32 41 C25 42 19 39 17 31Z', '#b856a2', 2.2) +
        F('M37 12 C45 16 48 26 45 34 C41 40 33 41 26 39 C36 37 42 28 37 12Z', '#7e3072', 0.5) +
        FE(24, 18, 3.2, 2.2, '#dd88ca', 0.75, -20) +
        FC(38, 20, 2, '#dd88ca', 0.55) +
        HL(25, 16, 4, 2, -25, 0.45) +
        eye(26, 32, 3.5) +
        eye(38, 32, 3.5),

    // 11. Homard : carapace segmentée rouge-corail profond, longues antennes et puissantes pinces
    lobster: () =>
        SHADOW(32, 57, 17, 3) +
        // longues antennes courbes
        L('M28 19 Q18 9 11 7 M36 19 Q46 9 53 7', 1.5, '#a8221c') +
        // pattes marcheuses
        L('M24 31 L14 35 M24 37 L15 42 M25 43 L17 48 M40 31 L50 35 M40 37 L49 42 M39 43 L47 48', 2.2, '#b82820') +
        // bras et grosses pinces asymétriques
        L('M25 25 Q16 22 15 16 M39 25 Q48 22 49 16', 3.6, '#3a2618') +
        L('M25 25 Q16 22 15 16 M39 25 Q48 22 49 16', 2, '#d83226') +
        P('M15 19 C9 15 9 8 15 7 C17 10 16 12 19 10 C22 12 20 18 15 19Z', '#dc3428', 1.9) +
        P('M49 19 C55 15 55 8 49 7 C47 10 48 12 45 10 C42 12 44 18 49 19Z', '#dc3428', 1.9) +
        // éventail de queue
        P('M26 51 L21 57 Q32 59 43 57 L38 51Z', '#c4281e', 1.8) +
        // céphalothorax et abdomen segmenté
        P('M25 26 C25 18 39 18 39 26 L38 51 Q32 54 26 51Z', '#dc3428', 2.1) +
        F('M33 21 C38 22 39 30 37.5 50 L32.5 52 Q34 36 33 21Z', '#9e1c16', 0.5) +
        L('M26 35 Q32 37 38 35 M26.5 41 Q32 43 37.5 41 M27 47 Q32 49 37 47', 1.4, '#8e1812') +
        HL(29.5, 27, 2.2, 4.5, -6, 0.4) +
        FC(29, 20.5, 1.4, O) +
        FC(35, 20.5, 1.4, O),

    // 12. Crevettes : duo de crevettes roses courbes translucides à longues antennes
    shrimp: () => {
        const sh = (x, y, rot, s = 1) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            L('M-8 -6 Q-1 -14 9 -12 M-7 -4 Q0 -10 7 -9', 1.2, '#d86848') +
            P('M-10 -3 C-10 -10 2 -10 7.5 -2.5 C12 4 10 12 2.5 13 C-1 13 -2.5 10.5 0.5 8.5 C4.5 7.5 5.5 2 2 -1.5 C-1.5 -4.5 -6.5 -1.5 -10 -3Z', '#f48664', 1.8) +
            F('M2.5 -6.5 C8 -2 9 7.5 3.5 11.5 C7.5 7.5 7.5 0 2.5 -6.5Z', '#d4583a', 0.5) +
            L('M-2 -5.5 L0 -1 M2.5 -3.5 L4.5 1.8 M4.5 2.8 L8.5 4.8 M2 8.5 L5.5 11.5', 1, '#fff0e6') +
            P('M-0.5 10.5 L-7 13.5 L-5.2 7.8Z', '#e46244', 1.4) +
            FC(-7.8, -4.8, 1.2, O) +
            HL(1, -5.8, 2.2, 0.9, -18, 0.55) +
            `</g>`;
        return SHADOW(32, 56, 21, 2.8) + sh(21, 38, -22, 0.92) + sh(45, 34, 10, 0.88);
    },

    // 13. Calmar : manteau rosé nacré fuselé, ailettes en losange, grands yeux ambre et tentacules
    squid: () =>
        SHADOW(32, 57, 15, 2.8) +
        // tentacules souples qui flottent vers le bas
        L('M26 39 Q21 48 23 56 M30 40 Q28 49 29 57 M34 40 Q36 49 35 57 M38 39 Q43 48 41 56 M24 38 Q16 44 18 52 M40 38 Q48 44 46 52', 3.4, '#3a2618') +
        L('M26 39 Q21 48 23 56 M30 40 Q28 49 29 57 M34 40 Q36 49 35 57 M38 39 Q43 48 41 56 M24 38 Q16 44 18 52 M40 38 Q48 44 46 52', 1.8, '#f0a6b4') +
        // ailettes en losange au sommet
        P('M32 6 L45 19 L32 24 L19 19Z', '#e2889c', 2) +
        // manteau fuselé nacré
        P('M23 36 C21 24 25 11 32 7 C39 11 43 24 41 36 C37 40 27 40 23 36Z', '#f7dce2', 2.1) +
        F('M33 9 C39 14 42 25 40 35 C37 38 33 39 30 38 C35 33 36 20 33 9Z', '#e49eb0', 0.55) +
        FC(29, 18, 1.2, '#d87890', 0.65) +
        FC(35, 25, 1.3, '#d87890', 0.65) +
        HL(27, 21, 1.8, 5.5, 8, 0.55) +
        eye(27.5, 36.5, 2.6) +
        eye(36.5, 36.5, 2.6),

    // 14. Raie : silhouette losangée planante mouchetée de beige-brun avec longue queue fouet
    skate: () =>
        SHADOW(32, 56, 20, 2.8) +
        L('M32 45 Q34 52 32 59', 3.6, '#3a2618') +
        L('M32 45 Q34 52 32 59', 1.8, '#8a7254') +
        P('M32 9 C40 16 53 23 58 29 C52 36 40 43 32 47 C24 43 12 36 6 29 C11 23 24 16 32 9Z', '#9e8462', 2.1) +
        F('M32 11 C40 18 51 24 56 29 C50 35 40 41 32 45 C36 34 36 22 32 11Z', '#7a6244', 0.45) +
        // taches ocellées caractéristiques sur les ailes
        [
            [20, 29, 2.2],
            [44, 29, 2.2],
            [25, 34, 1.6],
            [39, 34, 1.6],
            [28, 23, 1.4],
            [36, 23, 1.4],
            [32, 31, 1.6],
        ]
            .map(([x, y, r]) => FC(x, y, r, '#5a442c', 0.72) + FC(x - 0.5, y - 0.5, r * 0.4, '#d8c49e', 0.7))
            .join('') +
        L('M32 14 L32 43', 1.2, '#6b5438') +
        eye(28.5, 20.5, 2.1) +
        eye(35.5, 20.5, 2.1) +
        HL(23, 24, 4.5, 1.8, -32, 0.35),

    // 15. Thon rouge : torpille puissante bleu métallique, queue en croissant et pinnules dorées
    tuna: () =>
        SHADOW(32, 55, 23, 2.5) +
        // queue en croissant très puissante
        P('M49 32 L61 17 Q55 32 61 47 L49 34Z', '#264478', 2) +
        P('M26 20 Q32 11 39 20Z', '#264478', 1.9) +
        P('M30 42 Q35 50 40 42Z', '#e4b838', 1.7) +
        // pinnules dorsales et anales dorées typiques du thon
        FC(42, 21, 1.4, '#f4c838') +
        FC(46, 23, 1.3, '#f4c838') +
        FC(43, 41, 1.3, '#f4c838') +
        FC(47, 39, 1.2, '#f4c838') +
        // corps hydrodynamique bleu nuit à ventre argenté et bande or
        P('M5 32 C10 18 29 15 47 24 C52 27 52 37 47 40 C29 48 10 45 5 32Z', '#264a86', 2.1) +
        F('M9 35 C20 44 37 44 47 39 C40 46 20 47 9 35Z', '#dce6f0', 0.94) +
        L('M15 31 Q31 28 48 32', 2.4, '#f4c838') +
        P('M21 35 Q29 34 32 40 Q25 42 21 37Z', '#345e9e', 1.5) +
        L('M6.5 34.5 Q10 36 13.5 34', 1.5) +
        L('M21 23 Q19 32 21 40', 1.5, 'rgba(255,255,255,.45)') +
        eye(14, 29, 2.7) +
        HL(29, 22, 8, 1.8, -8, 0.42),

    // 16. Espadon : rostre effilé, haute dorsale en faux bleu cobalt et queue en croissant
    swordfish: () =>
        SHADOW(32, 55, 24, 2.5) +
        P('M49 33 L61 20 Q56 33 61 46 L49 35Z', '#285a98', 1.9) +
        // haute dorsale en faux iconique
        P('M26 26 Q30 10 42 12 Q35 19 37 27Z', '#285a98', 1.9) +
        P('M34 39 Q38 46 42 39Z', '#5a8ec4', 1.5) +
        // long rostre pointu + corps élancé bleu-argent
        P('M2 31 L20 27 C31 24 43 26 51 32 C43 38 30 40 19 36 L2 31Z', '#3876b8', 2) +
        F('M16 34 C26 39 40 39 49 34 C41 39 25 40 16 34Z', '#e4eef6', 0.94) +
        L('M3 31 L18 30.5', 1.1, '#a8cef0') +
        P('M25 36 Q31 35 33 41 Q27 42 25 38Z', '#285a98', 1.4) +
        eye(21.5, 30.5, 2.3) +
        HL(33, 28, 7, 1.4, -4, 0.42),

    // 17. Lotte de mer (baudroie) : large gueule dentue, lanterne bioluminescente dorée et peau marbrée
    monkfish: () =>
        SHADOW(32, 55, 22, 2.8) +
        P('M45 34 L58 25 Q55 34 58 43 L45 36Z', '#5a4434', 1.9) +
        // tige et lanterne lumineuse dorée
        L('M18 24 Q14 11 23 11', 2, '#4a3628') +
        FC(24, 11.5, 5.2, '#ffe052', 0.35) +
        C(24, 11.5, 3, '#fff078', 1.4) +
        // large corps brun-olive marbré
        P('M8 36 C8 22 24 19 37 25 C45 28 50 32 50 35 C47 41 38 45 25 46 C14 46 8 42 8 36Z', '#6e5642', 2.1) +
        F('M11 39 C19 45 35 45 45 39 C37 45 18 46 11 39Z', '#b89e82', 0.85) +
        FE(27, 29, 3.6, 2.2, '#4c3828', 0.55, -10) +
        FE(36, 32, 3.2, 2, '#4c3828', 0.55, 10) +
        P('M24 39 Q31 37 33 44 Q26 46 24 41Z', '#5a4434', 1.5) +
        // bouche large avec petites dents pointues
        L('M9 38 Q16 42 22 39', 1.8) +
        P('M12 39.5 L13.5 36.5 L15 40 M17 40 L18.5 37 L20 39.5', '#fffaf0', 1) +
        eye(18, 30, 2.8),

    // 18. Mahi-mahi : front bombé vertical, crête dorsale turquoise-or et flanc lumineux
    mahi: () =>
        SHADOW(32, 55, 23, 2.5) +
        P('M49 33 L61 20 Q56 33 61 46 L49 35Z', '#f4c828', 2) +
        // crête dorsale sur toute la longueur
        P('M14 21 C24 13 40 15 49 26 L46 29 L16 25Z', '#1ca898', 1.9) +
        // silhouette à front haut typique du mahi-mahi
        P('M8 31 C8 20 14 17 24 19 C36 21 47 25 51 33 C46 40 35 44 21 44 C12 43 8 38 8 31Z', '#28b488', 2.1) +
        F('M10 34 C19 43 36 43 48 36 C41 44 20 45 10 34Z', '#f4dc44', 0.94) +
        FC(24, 29, 1.2, '#1e88b8') +
        FC(31, 31, 1.3, '#1e88b8') +
        FC(38, 30, 1.2, '#1e88b8') +
        FC(27, 36, 1.1, '#1e88b8') +
        P('M21 36 Q28 34 31 41 Q24 43 21 38Z', '#f4c828', 1.5) +
        eye(15.5, 28, 2.8) +
        L('M9 35 Q12 37 15 35', 1.5) +
        HL(26, 23.5, 7, 1.8, -6, 0.42),

    // 19. Flétan : poisson plat losangé moucheté avec les deux yeux sur la face supérieure
    halibut: () =>
        SHADOW(32, 55, 22, 2.5) +
        P('M49 32 L60 22 Q57 32 60 42 L49 34Z', '#7a684c', 1.9) +
        // nageoire périphérique ondulée tout autour
        P('M18 19 C31 11 45 17 50 28 L47 36 C42 47 28 51 17 44Z', '#9a8664', 1.7) +
        P('M7 32 C12 19 29 16 46 24 C51 27 51 37 46 40 C29 48 12 45 7 32Z', '#867252', 2.1) +
        F('M12 37 C22 44 36 44 45 39 C38 45 20 46 12 37Z', '#b8a482', 0.72) +
        [
            [24, 27],
            [32, 24],
            [39, 29],
            [28, 36],
            [36, 37],
            [43, 33],
        ]
            .map(([x, y]) => FC(x, y, 1.5, '#54442c', 0.78))
            .join('') +
        eye(15, 27, 2.3) +
        eye(17.5, 33, 2.3) +
        HL(29, 24, 6.5, 1.7, -8, 0.32),

    // 20. Fugu impérial : adorable poisson-globe gonflé crème et bleu-nuit à petits piquants
    fugu: () =>
        SHADOW(32, 56, 18, 2.8) +
        P('M47 32 L59 23 Q56 32 59 41 L47 35Z', '#e8c474', 1.8) +
        // petits piquants radiaux tout autour
        [-150, -120, -90, -60, -30, 30, 60, 90, 120, 150]
            .map(a => {
                const rad = (a * Math.PI) / 180;
                return L(`M${(31 + Math.cos(rad) * 15).toFixed(1)} ${(33 + Math.sin(rad) * 14).toFixed(1)} L${(31 + Math.cos(rad) * 19.5).toFixed(1)} ${(33 + Math.sin(rad) * 18.5).toFixed(1)}`, 1.7, '#3a2618');
            })
            .join('') +
        // corps tout rond gonflé
        E(31, 33, 16.5, 15.5, '#f6eed8', 0, 2.1) +
        F('M15 31 C17 17 45 17 47 31 Q31 35 15 31Z', '#4c6684', 0.94) +
        E(31, 33, 16.5, 15.5, 'none', 0, 2.1) +
        FC(26, 23, 1.6, '#2a3c54', 0.7) +
        FC(35, 22, 1.8, '#2a3c54', 0.7) +
        FC(41, 26, 1.5, '#2a3c54', 0.7) +
        P('M32 35 Q39 33 41 39 Q35 41 32 37Z', '#e8c474', 1.4) +
        eye(21, 31, 3.2) +
        C(15.5, 35.5, 1.6, '#e28878', 1.2) +
        HL(28, 22, 5.5, 1.8, -14, 0.4),

    // 21. Crabe royal : carapace bombée cramoisie, fortes pinces dentées et pattes articulées
    kingCrab: () =>
        SHADOW(32, 56, 22, 3) +
        // 6 longues pattes articulées
        L('M20 35 L9 31 L6 39 M21 40 L9 41 L8 49 M23 44 L14 50 L15 56 M44 35 L55 31 L58 39 M43 40 L55 41 L56 49 M41 44 L50 50 L49 56', 3.4, '#3a2618') +
        L('M20 35 L9 31 L6 39 M21 40 L9 41 L8 49 M23 44 L14 50 L15 56 M44 35 L55 31 L58 39 M43 40 L55 41 L56 49 M41 44 L50 50 L49 56', 1.8, '#dc4228') +
        // bras et pinces puissantes
        P('M21 29 C13 24 12 15 19 14 C21 17 20 19 23 17 C26 20 25 27 21 29Z', '#e44c2e', 1.9) +
        P('M43 29 C51 24 52 15 45 14 C43 17 44 19 41 17 C38 20 39 27 43 29Z', '#e44c2e', 1.9) +
        // carapace bombée texturée
        P('M17 37 C16 25 24 21 32 22 C40 21 48 25 47 37 C46 46 39 48 32 48 C25 48 18 46 17 37Z', '#d83824', 2.1) +
        F('M20 40 C26 47 38 47 45 40 C47 34 45 27 41 25 C42 34 37 42 20 40Z', '#9e1c14', 0.45) +
        FC(26, 33, 1.8, '#f6a862', 0.75) +
        FC(38, 33, 1.8, '#f6a862', 0.75) +
        FC(32, 38, 2, '#f6a862', 0.75) +
        HL(27, 28, 4.2, 1.8, -18, 0.45) +
        eye(27, 24.5, 2.3) +
        eye(37, 24.5, 2.3),

    // 22. Écrevisse : carapace rouge vif segmentée, pinces fines et longues antennes
    crayfish: () =>
        SHADOW(32, 57, 16, 2.8) +
        L('M29 19 Q20 10 12 8 M35 19 Q44 10 52 8', 1.4, '#a62618') +
        L('M25 32 L16 36 M25 38 L17 43 M26 44 L19 49 M39 32 L48 36 M39 38 L47 43 M38 44 L45 49', 2, '#c83424') +
        P('M17 21 C11 16 12 9 17 9 C19 12 18 14 21 12 C23 15 21 20 17 21Z', '#e4422c', 1.8) +
        P('M47 21 C53 16 52 9 47 9 C45 12 46 14 43 12 C41 15 43 20 47 21Z', '#e4422c', 1.8) +
        L('M26 26 L19 20 M38 26 L45 20', 2.4, '#c83424') +
        P('M27 51 L22 57 Q32 59 42 57 L37 51Z', '#c42e20', 1.7) +
        P('M26 26 C26 19 38 19 38 26 L37 51 Q32 54 27 51Z', '#e4422c', 2) +
        L('M27 35 Q32 37 37 35 M27 41 Q32 43 37 41 M27.5 47 Q32 49 36.5 47', 1.3, '#981e14') +
        HL(30, 27, 1.8, 4, -6, 0.42) +
        FC(29.5, 21, 1.3, O) +
        FC(34.5, 21, 1.3, O),
});
