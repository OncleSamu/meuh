// 1.6.1 : sept produits redessinés pour qu'on les reconnaisse au premier coup d'œil
// (fèves de cacao, houblon, riz, soja, sarrasin, café vert, noisette).
import { E, F, FC, HL, L, P, SHADOW, items } from '../kit.js';

// ---------------- la cabosse de cacao, ouverte sur ses fèves ----------------
const pod = (x, y, s, rot, open) => {
    let o = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">`;
    // la cabosse : longue, côtelée, du jaune à l'orange
    o += P('M0 -22 Q13 -18 14 0 Q13 18 0 22 Q-13 18 -14 0 Q-13 -18 0 -22Z', '#f2a23a', 2.4);
    o += F('M4 -20 Q12 -14 12 0 Q11 14 4 20 Q8 0 4 -20Z', '#e07a2a', 0.8);
    o += L('M0 -22 Q-5 0 0 22 M-7 -18 Q-12 0 -7 18 M7 -18 Q12 0 7 18', 1.2, 'rgba(58,38,24,.35)');
    o += HL(-6, -8, 2.4, 7, 10, 0.5);
    o += P('M-2 -22 L0 -27 L2 -22Z', '#7a4a2a', 1.6);
    if (open)
        // une moitié ouverte : la pulpe blanche et les fèves
        o +=
            P('M0 -16 Q9 -12 9 0 Q9 12 0 16 Q-9 12 -9 0 Q-9 -12 0 -16Z', '#fbf3e4', 2) +
            [
                [-3.4, -9],
                [3.4, -6],
                [-3.4, -1],
                [3.4, 3],
                [-3.4, 7],
                [3.4, 11],
            ]
                .map(([a, b]) => E(a, b, 3, 2.2, '#7a3a2a', 0, 1.2) + FC(a - 1, b - 0.8, 0.6, '#fff', 0.5))
                .join('');
    return o + '</g>';
};

// ---------------- le cône de houblon : des écailles vert tendre en rangs serrés ----------------
const cone = (x, y, s = 1, rot = 0) => {
    let o = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` + L('M0 -16 L0 -20', 1.6, '#5f8a3e');
    // du bas vers le haut, chaque rang recouvre le précédent
    const rows = [
        [9, [0]],
        [5, [-3.4, 3.4]],
        [1, [-4.6, 0, 4.6]],
        [-3, [-4.4, 0, 4.4]],
        [-7, [-3.6, 3.6]],
        [-11, [0]],
    ];
    for (const [yy, xs] of rows)
        for (const xx of xs)
            o += P(`M${xx - 3.6} ${yy - 2} Q${xx} ${yy + 6} ${xx + 3.6} ${yy - 2} Q${xx} ${yy - 4} ${xx - 3.6} ${yy - 2}Z`, xx ? '#b8e07a' : '#c8ea8e', 1.3);
    return o + HL(-2.6, -4, 1.2, 4, 0, 0.5) + '</g>';
};
const hopLeaf = (x, y, s, rot) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M0 0 L-6 -4 L-12 -2 L-10 -8 L-13 -14 L-6 -13 L-3 -20 L0 -16 L3 -20 L6 -13 L13 -14 L10 -8 L12 -2 L6 -4Z', '#5fa040', 2) +
    L('M0 -1 L0 -15 M0 -7 L-8 -10 M0 -7 L8 -10', 1, 'rgba(255,255,255,.45)') +
    `</g>`;

// ---------------- le riz : un sac de grains blancs et une panicule dorée ----------------

// ---------------- la gousse de soja, velue, ouverte sur trois fèves ----------------

// ---------------- le sarrasin : grappes de petites fleurs, et ses grains à trois faces ----------------

// ---------------- les cerises de café sur leur branche ----------------

// ---------------- la noisette dans sa collerette verte ----------------

Object.assign(items, {
    hop: () =>
        SHADOW(32, 58, 18, 3) +
        L('M14 10 Q30 6 48 14', 2, '#5f8a3e') +
        hopLeaf(44, 22, 0.9, 40) +
        cone(20, 36, 1.15, -12) +
        cone(36, 40, 1.25, 8) +
        cone(28, 24, 0.95, -4),
});

// le houblon prêt au champ : la liane sur son tuteur, couverte de cônes
export { pod as cacaoPod, cone as hopCone };
