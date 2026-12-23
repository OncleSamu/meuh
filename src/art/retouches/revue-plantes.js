// 1.252 : deuxième revue, les jeunes pousses qui n'étaient que des traits : elles ont maintenant leurs feuilles et leur contour.
import { C, F, L, P, leaf, mound, youngExtra } from '../kit.js';

const G = '#6cc04a',
    GD = '#4a9a3a',
    GL = '#9be06b';
const at = (x, y, s, rot, inner) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;
// une tige avec son contour, comme sur les plantes mûres
const tige = (d, c = GD, w = 2.6) => L(d, w + 3) + L(d, w, c);
// un long brin plié
const brin = (x, h, bend, c, w = 3.4) =>
    P(
        `M${32 - w / 2} 56 Q${32 + (x - 32) * 0.35 - w / 2} ${56 - h * 0.6} ${x} ${56 - h} Q${x + bend} ${56 - h * 0.98} ${x + bend} ${60 - h} Q${32 + (x - 32) * 0.6 + w} ${56 - h * 0.45} ${32 + w / 2} 56Z`,
        c,
        1.8,
    );

Object.assign(youngExtra, {
    flax: () =>
        [
            [23, 29, -9],
            [41, 29, 9],
            [32, 22, 0],
        ]
            .map(
                ([x, y, r]) =>
                    tige(`M32 56 Q${(32 + x) / 2} 44 ${x} ${y}`, '#6fae4e', 1.8) +
                    [0, 7, 14, 21]
                        .map((d, k) =>
                            leaf(x + (32 - x) * (d / 30), y + 2 + d, 8.4, (k % 2 ? -28 : -152) + r, k % 2 ? GL : G, 0.24).replace(
                                'stroke-width="2.2"',
                                'stroke-width="1.6"',
                            ),
                        )
                        .join('') +
                    leaf(x, y + 2, 9, -90 + r, GL, 0.28).replace('stroke-width="2.2"', 'stroke-width="1.6"'),
            )
            .join('') + mound(),
    cumin: () => {
        const plume = (x, y, rot, s, c) => {
            const d = 'M0 0 L0 -26 M0 -7 L-7 -14 M0 -7 L7 -14 M0 -14 L-6 -21 M0 -14 L6 -21 M0 -20 L-3.6 -26 M0 -20 L3.6 -26';
            return at(x, y, s, rot, L(d, 4.6) + L(d, 1.9, c));
        };
        return plume(30, 56, -36, 0.95, GD) + plume(34, 56, 36, 0.95, GD) + plume(32, 56, 0, 1.2, G) + mound();
    },
    lemongrass: () =>
        brin(13, 26, -5, GD) +
        brin(51, 26, 5, GD) +
        brin(22, 36, -4, G) +
        brin(43, 35, 4, G) +
        brin(33, 41, 3, GL) +
        L('M31 52 Q29 40 25 28 M33 52 Q36 40 40 28', 1.2, '#3f8f2e') +
        mound(),
    genepi: () =>
        [-68, 68, -34, 34, 0]
            .map((r, k) => {
                const c = ['#8fae9c', '#8fae9c', '#a9c4b2', '#a9c4b2', '#c4dac8'][k];
                return at(
                    32,
                    55,
                    k === 4 ? 1.1 : 0.98,
                    r,
                    P('M0 2 Q-3 -6 -8 -9 Q-9 -14 -5 -14 Q-6 -20 -2 -20 Q0 -25 2 -20 Q6 -20 5 -14 Q9 -14 8 -9 Q3 -6 0 2Z', c, 1.7) +
                        L('M0 0 L0 -15 M0 -7 L-4 -11 M0 -7 L4 -11', 1.1, '#5f8472'),
                );
            })
            .join('') + mound(),
    // le houblon grimpe déjà à son tuteur
    hop: () =>
        L('M38 57 L38 12', 5) +
        L('M38 57 L38 12', 2.2, '#c08b52') +
        tige('M32 56 Q26 48 36 43 Q44 38 38 33 Q31 28 39 22', G, 2) +
        leaf(29, 48, 14, -165, GD, 0.55) +
        leaf(42, 38, 13, -18, G, 0.55) +
        leaf(33, 29, 12, -160, GL, 0.55) +
        leaf(39, 22, 10, -62, GL, 0.5) +
        mound(),
    passionFruit: () =>
        L('M27 57 L27 10', 5) +
        L('M27 57 L27 10', 2.2, '#c08b52') +
        tige('M33 56 Q38 48 28 43 Q20 37 28 31 Q36 26 28 18', GD, 2) +
        leaf(35, 48, 15, -14, GD, 0.5) +
        leaf(23, 37, 14, -168, G, 0.5) +
        leaf(32, 26, 14, -22, GL, 0.5) +
        L('M28 18 Q34 12 38 16 Q38 20 35 18.6', 1.6, GD) +
        mound(),
    vanilla: () =>
        L('M36 57 L36 12', 5.6) +
        L('M36 57 L36 12', 2.6, '#a9794a') +
        tige('M31 56 Q28 48 36 42 Q43 36 36 30 Q30 25 35 18', '#7fae4a', 2.4) +
        leaf(31, 47, 15, -165, '#5a9e3e', 0.36) +
        leaf(41, 38, 15, -14, '#7cc04a', 0.36) +
        leaf(33, 28, 14, -160, '#7cc04a', 0.36) +
        leaf(35, 19, 12, -48, GL, 0.36) +
        mound(),
    taro: () => {
        const feuille = (x, y, s, rot, c) =>
            at(
                x,
                y,
                s,
                rot,
                P('M0 10 Q-3 5 -8 7 C-15 2 -10 -11 0 -15 C10 -11 15 2 8 7 Q3 5 0 10Z', c, 2 / s) + L('M0 5 L0 -10 M0 2 L-6 -3 M0 2 L6 -3', 1.2, '#2a6a34'),
            );
        return (
            tige('M32 56 Q29 46 20 38 M32 56 Q36 46 45 40 M32 56 L32 30', '#8fc46a', 2.2) +
            feuille(18, 33, 0.8, -28, '#3f9a4a') +
            feuille(47, 35, 0.8, 28, '#3f9a4a') +
            feuille(32, 24, 1, 0, '#5ab45c') +
            mound()
        );
    },
    potimarron: () =>
        tige('M32 56 Q26 46 18 41 M32 56 Q38 46 46 41 M32 56 L32 38', GD, 2.2) +
        leaf(24, 46, 18, -160, GD, 0.62) +
        leaf(40, 46, 18, -20, G, 0.62) +
        L('M44 50 Q52 52 53 46 Q51 43 49.6 46', 1.6, GD) +
        [0, 72, 144, 216, 288].map(a => at(32, 31, 1, a, P('M0 0 Q-5 -5 0 -11 Q5 -5 0 0Z', '#ffd23f', 1.6))).join('') +
        C(32, 31, 2.6, '#f09a1e', 1.3) +
        mound(),
    rhubarb: () =>
        [
            [-32, 0.85, '#4f9a3c'],
            [32, 0.85, '#4f9a3c'],
            [0, 1.05, '#6cb84c'],
        ]
            .map(([r, s, c]) =>
                at(
                    32,
                    56,
                    s,
                    r,
                    P('M-2.6 0 L-2 -20 L2 -20 L2.6 0Z', '#d8344e', 1.8) +
                        F('M0.6 -1 L0.6 -19 L1.4 -19 L1.8 -1Z', '#8c1a34', 0.7) +
                        P('M0 -15 Q-5 -13 -8 -17 Q-13 -20 -10 -26 Q-11 -33 -4 -34 Q0 -39 4 -34 Q11 -33 10 -26 Q13 -20 8 -17 Q5 -13 0 -15Z', c, 1.9) +
                        L('M0 -16 L0 -31 M0 -20 L-6 -25 M0 -20 L6 -25', 1.3, '#f0a0ac'),
                ),
            )
            .join('') + mound(),
    fennel: () => {
        const d = 'M32 44 L32 14 M32 34 L22 22 M32 34 L42 22 M27 28 L18 27 M37 28 L46 27 M32 24 L26 14 M32 24 L38 14';
        return (
            L(d, 4.8) +
            L(d, 2, '#5cb84a') +
            P('M28 38 L36 38 C42 43 42 51 38 56 L26 56 C22 51 22 43 28 38Z', '#eef4e0', 2) +
            F('M34 38.6 L36 38.6 C41 43.6 41 51 37 55 L33 55 Q38 47 34 38.6Z', '#b8d4a2', 0.7) +
            L('M30 40 Q27 47 29.6 54 M33 40 L33.6 53', 1.2, '#7ea86e') +
            mound()
        );
    },
    thyme: () => {
        const rameau = (rot, s) =>
            at(
                32,
                56,
                s,
                rot,
                L('M0 0 L0 -30', 3.8) +
                    L('M0 0 L0 -30', 1.4, '#a8794c') +
                    [-7, -14, -21]
                        .map(
                            (y, k) =>
                                leaf(0, y, 8.4, -155, k % 2 ? '#82be7e' : '#5f9e62', 0.4).replace('stroke-width="2.2"', 'stroke-width="1.6"') +
                                leaf(0, y, 8.4, -25, k % 2 ? '#5f9e62' : '#82be7e', 0.4).replace('stroke-width="2.2"', 'stroke-width="1.6"'),
                        )
                        .join('') +
                    leaf(0, -27, 8, -90, '#a4d69e', 0.42).replace('stroke-width="2.2"', 'stroke-width="1.6"'),
            );
        return rameau(-36, 0.86) + rameau(36, 0.86) + rameau(0, 1.04) + mound();
    },
    aloe: () =>
        [
            [-70, 18, '#4f9e74'],
            [70, 18, '#4f9e74'],
            [-38, 24, '#5fb586'],
            [38, 24, '#5fb586'],
            [0, 29, '#7cca9c'],
        ]
            .map(([r, h, c]) =>
                at(
                    32,
                    56,
                    1,
                    r,
                    P(`M-4.4 0 Q-6 ${-h * 0.5} 0 ${-h} Q6 ${-h * 0.5} 4.4 0Z`, c, 2) +
                        L(`M-1.6 ${-h * 0.3} L-0.6 ${-h * 0.62} M2 ${-h * 0.25} L1.4 ${-h * 0.5}`, 1.3, '#dff5e4'),
                ),
            )
            .join('') + mound(),
});
