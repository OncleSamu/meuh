// 1.171 : Les bêtes des Terres d'Asie (cerf sika, ver à soie, poule soie) et leurs 6 produits.
// Animaux : cadre 80 × 80, ombre vers y = 72, tournés vers la droite.
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, animals, items } from '../kit.js';
import { eye } from '../animals.js';
import { milkB } from '../items2.js';

const O = '#3a2618';

// ======================= 1. Cerf sika =======================
// Pelage fauve-châtain tacheté de blanc, croupe claire, bois délicats (variants horns 0..3)
const SK = '#c88244',
    SKD = '#945826',
    SKL = '#f7eedc';
animals.sika = (o = {}) => {
    const h = o.horns || 0;
    const beam = (d, w = 2.6) => L(d, w + 1.5, O) + L(d, w, '#e6d6b4');
    const antlers =
        h === 1
            ? FC(60, 14, 1.5, '#cbb896') + FC(65, 13, 1.5, '#cbb896')
            : h === 3
              ? beam('M60 15 Q50 10 53 3 Q56 0 60 3') + beam('M64 13 Q74 8 71 2 Q68 -1 64 2')
              : beam(`M60 15 Q${h === 2 ? '51 8 52 1' : '54 10 55 4'}`) +
                beam(`M64 13 Q${h === 2 ? '73 7 72 1' : '70 9 69 3'}`) +
                beam(h === 2 ? 'M54 7 Q49 5 48 2 M70 6 Q75 4 76 1 M53 4 Q56 3 57 1' : 'M55 8 Q52 6 51 4 M69 7 Q72 5 73 3', 1.8);
    return (
        SHADOW(38, 74, 24, 3) +
        // pattes fines et élancées avec jarrets arrière marqués et sabots sombres
        L('M24 46 Q20 57 22 70 M50 48 L49 70', 5.2, O) +
        L('M24 46 Q20 57 22 70 M50 48 L49 70', 2.4, SKD) +
        L('M30 48 Q28 58 29 70 M56 47 Q58 58 56 70', 5.4, O) +
        L('M30 48 Q28 58 29 70 M56 47 Q58 58 56 70', 2.6, SK) +
        L('M20 71 L24.5 71 M27 71 L31.5 71 M47 71 L51.5 71 M54 71 L58.5 71', 3.2, '#2d1c12') +
        // croupe blanche et petite queue duveteuse
        P('M14 36 Q8 36 9 43 Q14 44 17 39Z', SKL, 1.8) +
        // corps gracieux de cerf avec dos galbé et poitrail fier
        P('M15 39 C15 31 24 30 34 31 C44 32 52 30 57 36 C60 42 57 49 48 51 C38 52 29 48 21 50 C16 50 15 45 15 39Z', SK, 2.4) +
        // miroir fessier et ventre crème
        F('M16 40 Q21 36 22 45 Q18 47 16 44Z', SKL, 0.9) +
        F('M22 46 Q34 51 48 49 Q54 47 56 43 Q46 47 34 46 Q26 46 22 46Z', SKL, 0.88) +
        // robe estivale mouchetée de faon
        [
            [24, 36],
            [30, 35],
            [36, 37],
            [42, 35],
            [27, 41],
            [34, 42],
            [40, 41],
            [46, 39],
        ]
            .map(([x, y]) => FE(x, y, 2, 1.4, SKL, 0.92, -10))
            .join('') +
        HL(32, 33.5, 6, 1.6, -5, 0.35) +
        // cou élancé et gorge blanche
        P('M47 34 Q52 23 58 15 L66 19 Q63 31 59 42 Q53 45 48 39Z', SK, 2.4) +
        F('M56 35 Q61 28 63 22 Q64 31 59 40Z', SKL, 0.85) +
        antlers +
        // grandes oreilles mobiles bordées de crème
        P('M55 15 Q52 7 59 8 Q62 11 61 16Z', SK, 1.8) +
        FE(57.2, 11.4, 1.4, 2.4, SKL, 0.9, -25) +
        // tête douce de biche/cerf sika, museau fin et truffe sombre
        P('M59 15 Q60 10 66 11 Q73 13 77 18 Q79 22 75 24 Q70 25 65 22 Q59 20 59 15Z', SK, 2.2) +
        FE(71, 21.6, 3.6, 2, SKL, 0.85) +
        FE(75.5, 20.5, 2.4, 2, '#3a2618', 0.95) +
        FC(76.2, 19.8, 0.6, '#fff', 0.6) +
        eye(65.2, 15.6) +
        FE(66.5, 19.2, 2.2, 1.2, '#f09282', 0.4) +
        HL(65, 12.6, 2.4, 0.8, -12, 0.45)
    );
};

// ======================= 2. Ver à soie (Bombyx sur feuille de mûrier + cocon) =======================
animals.silkworm = () =>
    SHADOW(40, 72, 27, 3.6) +
    // grande feuille de mûrier dentelée et légèrement grignotée
    P('M8 60 Q10 44 26 42 Q34 40 38 45 Q43 40 54 43 Q68 46 70 57 Q64 70 40 70 Q16 70 8 60Z', '#58a846', 2.4) +
    F('M14 58 Q38 68 65 58 Q56 68 38 68 Q20 68 14 58Z', '#3b7c2e', 0.42) +
    L('M12 59 Q38 54 66 56 M26 56 L22 46 M40 55 L38 45 M52 55 L56 46 M34 56 L30 66 M48 56 L52 65', 1.3, '#38762c') +
    // cocon de soie doré-nacré posé derrière avec fils soyeux
    E(22, 49, 10.5, 7, '#fff6dc', -16, 2) +
    L('M15 48 Q22 44 29 47 M16 51 Q22 48 28 51 M17 54 Q23 52 27 54', 1, '#dfc896') +
    HL(19, 45.5, 3, 1.3, -20, 0.7) +
    // corps souple du ver à soie blanc nacré en léger arc
    P('M27 56 Q27 46 37 45 Q48 44 57 40 Q66 37 68 46 Q68 55 58 56 Q44 59 31 59 Q27 59 27 56Z', '#fffdf4', 2.4) +
    // plis doux entre les segments et ombre ventrale
    L('M36 46 Q35 53 37 58 M44 45 Q43 52 45 57 M52 43 Q51 50 53 56 M59 41 Q58 48 60 54', 1.4, '#dfd4ba') +
    F('M31 55 Q46 58 62 52 Q54 57 40 58 Q33 58 31 55Z', '#e4d8be', 0.6) +
    // petites pattes dodues qui agrippent la feuille
    [33, 40, 47, 54].map(x => C(x, 59.5, 2, '#ecdca8', 1.3)).join('') +
    // petite corne caudale douce à l'arrière
    P('M28 51 Q23 45 26 44 Q29 47 30 51Z', '#f0cf8c', 1.4) +
    // visage adorable avec œil brillant, joue rosée et sourire
    eye(64.5, 45) +
    FE(63.2, 49, 2.2, 1.2, '#f69eb0', 0.7) +
    L('M64 49.6 Q66 51.4 67.8 49.4', 1.3, O) +
    HL(45, 47, 5.5, 1.5, -10, 0.6);

// ======================= 3. Poule soie (petit nuage duveteux à huppe pompon et oreillons turquoise) =======================
animals.silkie = (o = {}) => {
    const crest = o.plume || 0;
    const puff = (pts, r, w = 2.2) =>
        pts.map(([x, y, rr]) => C(x, y, rr || r, '#fffdf7', w)).join('') +
        pts.map(([x, y, rr]) => FC(x, y, (rr || r) - 0.8, '#fffdf7')).join('');
    return (
        SHADOW(40, 73, 22, 3.2) +
        // pattes bleu-ardoise emplumées (culottes de plumes blanches)
        L('M34 58 L34 70 M46 58 L46 70', 3, '#4a5568') +
        L('M29.5 70.5 L38 70.5 M42 70.5 L50.5 70.5', 2.4, '#4a5568') +
        C(34, 61, 4.5, '#f5f0e4', 1.6) +
        C(46, 61, 4.5, '#f5f0e4', 1.6) +
        // silhouette nuageuse ultra-duveteuse sans coutures internes
        puff(
            [
                [19, 43, 8],
                [24, 36, 7.5],
                [26, 51, 9.5],
                [37, 51, 12.5],
                [48, 49, 10.5],
                [34, 40, 10],
                [46, 40, 9.5],
                [54, 34, 9],
            ],
            9,
        ) +
        // léger modelé crème sous le ventre et aile soyeuse
        F('M23 54 Q37 62 52 54 Q44 59 32 59 Q25 58 23 54Z', '#e4dcc8', 0.65) +
        P('M28 45 Q37 41 46 48 Q40 56 28 53Z', '#f4efe2', 1.8) +
        L('M32 48 Q37 50 42 48', 1.2, '#d8ceb8') +
        // crête mûre sombre discrète + grosse huppe pompon sur le front
        C(60, 29, 2.8, '#58344c', 1.4) +
        puff(
            [
                [51, 24, crest ? 7.6 : 6.4],
                [56.5, 22, crest ? 7.2 : 6],
                [61, 25, crest ? 6 : 5],
            ],
            6,
            2,
        ) +
        // petit bec gris-bleu, oreillon bleu turquoise typique et œil vif
        P('M63 34 L71 36 L63 39Z', '#5a687c', 1.8) +
        E(59.5, 37.8, 3, 2.2, '#4ab6d8', 0, 1.2) +
        eye(59.5, 33) +
        HL(36, 37, 5, 1.8, -10, 0.7)
    );
};

// ======================= 6 produits d'élevage des Terres d'Asie =======================
items.sikaMilk = () => milkB('#c48046', '#f6efe0', 'sika', '#fffdf6', 'jug');
items.velvetAntler = () =>
    SHADOW(32, 58, 22, 3) +
    P('M12 50 Q24 44 30 28 Q34 16 44 12 Q48 12 46 18 Q38 24 36 32 Q44 26 52 24 Q56 26 52 32 Q40 38 32 46 Q22 54 14 54Z', '#b88258', 2.2) +
    F('M16 50 Q26 42 32 28 Q36 18 44 15 Q38 26 34 36 Q24 48 16 50Z', '#d6a47a', 0.7) +
    HL(36, 22, 3, 1.4, -40, 0.5);

items.silkThread = () =>
    SHADOW(32, 58, 18, 3) +
    R(16, 12, 32, 6, 3, '#a87442', 1.8) +
    R(16, 46, 32, 6, 3, '#a87442', 1.8) +
    R(20, 18, 24, 28, 4, '#fff8e8', 2) +
    L('M20 24 L44 24 M20 30 L44 30 M20 36 L44 36 M20 42 L44 42', 1.2, '#e2d2b0') +
    L('M44 38 Q54 40 52 50 Q50 56 42 54', 1.8, '#f4e8cc') +
    HL(25, 32, 2.2, 10, 0, 0.65);

items.goldenSilk = () =>
    SHADOW(32, 58, 18, 3) +
    R(16, 12, 32, 6, 3, '#8a5228', 1.8) +
    R(16, 46, 32, 6, 3, '#8a5228', 1.8) +
    R(20, 18, 24, 28, 4, '#f4c644', 2) +
    L('M20 24 L44 24 M20 30 L44 30 M20 36 L44 36 M20 42 L44 42', 1.2, '#c89218') +
    L('M44 38 Q54 40 52 50 Q50 56 42 54', 2, '#f4c644') +
    HL(25, 32, 2.4, 10, 0, 0.75) +
    FC(48, 20, 2, '#fff5a0', 0.9);

items.silkieEgg = () =>
    SHADOW(32, 58, 18, 3) +
    P('M20 42 Q20 20 32 16 Q44 20 44 42 Q44 54 32 54 Q20 54 20 42Z', '#f7ece0', 2.2) +
    FE(37, 42, 5, 9, '#e8d4c0', 0.55, 8) +
    HL(26, 30, 3, 6, -15, 0.65);

items.silkieFeather = () =>
    SHADOW(32, 58, 20, 3) +
    P('M14 52 Q18 26 48 12 Q52 28 38 42 Q26 52 14 52Z', '#fffdf6', 2) +
    P('M20 46 Q24 30 44 18 Q44 30 34 38 Q26 44 20 46Z', '#f2ece0', 0.9) +
    L('M12 54 Q28 36 48 14', 1.6, '#c8beb0') +
    L('M24 40 L20 34 M32 32 L28 24 M40 24 L37 18', 1, '#d8d0c4');
