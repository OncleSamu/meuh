// Le cheval redessiné : robes, marques, trois âges, gènes de crins et de toison, et l'équipement posé dessus.
// Les robes et leur nom restent dans haras/robes.js ; ici, on ne reçoit que leurs couleurs { K corps, M crins, G jambes }.
import { C, E, F, FC, FE, HL, L, P, SHADOW } from '../kit.js';
import { M, N, cheek, eyes, hoof, lg, mane, tail } from './outils.js';

const WHITE = '#fffdf6';
// une couleur éclaircie (t > 0) ou foncée (t < 0)
const tone = (hex, t) =>
    '#' +
    [1, 3, 5]
        .map(i => {
            const v = parseInt(hex.slice(i, i + 2), 16);
            return Math.round(t > 0 ? v + (255 - v) * t : v * (1 + t))
                .toString(16)
                .padStart(2, '0');
        })
        .join('');
const light = hex => [1, 3, 5].reduce((s, i) => s + parseInt(hex.slice(i, i + 2), 16), 0) / 765;
const strand = c => (light(c) > 0.55 ? tone(c, -0.22) : tone(c, 0.3));
const specks = pts => pts.map(([x, y]) => FE(x, y, 1.3, 0.9, WHITE, 0.85, -20)).join('');
const HOOF = '#3f3029';

// le bas de la jambe : la couleur de la robe, puis la balzane blanche
const shin = (x, top, bot, w, c) => F(`M${x - w} ${top + 1.4} Q${x} ${top - 1.4} ${x + w} ${top + 1.4} L${x + w * 0.86} ${bot} L${x - w * 0.86} ${bot}Z`, c);
const leg4 = (o, xs, top, bot, w, r, marks, far) => {
    const K = far ? tone(r.K, -0.18) : r.K;
    const G = far ? tone(r.G, -0.14) : r.G;
    return xs
        .map(x => {
            const k = w * 0.33;
            return (
                shin(x, bot - 12, bot - 2, k, G) +
                (marks.includes('balzanes') ? shin(x, bot - 8.4, bot - 2, k, WHITE) : '') +
                // les fanons d'une toison longue
                (o.coat === 1
                    ? P(
                          `M${x - w * 0.34} ${bot - 8} Q${x - w * 0.72} ${bot - 4} ${x - w * 0.62} ${bot - 0.6} L${x - w * 0.24} ${bot - 2} L${x} ${bot} L${x + w * 0.24} ${bot - 2} L${x + w * 0.62} ${bot - 0.6} Q${x + w * 0.72} ${bot - 4} ${x + w * 0.34} ${bot - 8}Z`,
                          marks.includes('balzanes') ? WHITE : tone(K, 0.12),
                          1.8,
                      )
                    : '') +
                hoof(x, bot + 1, w * 0.84, HOOF)
            );
        })
        .join('');
};
const curl = ([x, y, r], c) => L(`M${x + r} ${y} a${r} ${r} 0 1 0 ${-r * 1.2} ${r * 0.95} a${r * 0.6} ${r * 0.6} 0 1 0 ${-r * 0.2} ${-r * 1.1}`, 1.5, c);
const ear = (x, y, a, s, K) =>
    `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${P('M-3.2 2 C-4.6 -3 -2.4 -8 0.4 -10 C3.6 -7 4.6 -2 3.2 2Z', K, 2.1 / s)}${F('M-1.2 0.4 C-2 -2.6 -0.8 -5.6 0.5 -7 C2 -5 2.2 -2 1.4 0.4Z', '#eda9a0', 0.9)}</g>`;

// le corps et l'encolure (d : le contour), avec les marques découpées dans la forme
const BODY =
    'M11 45 C10 36 17 32.6 25 33.8 C33 35 38 33 41.6 27 C44 22 46 18 49 14 L64 20 C61.6 28 60.6 34 59 40 C57 49 51 53.6 43 54.4 C34 56.6 25 56 19 54.4 C13 53 11.4 50 11 45Z';
const bodyMarks = (r, marks) =>
    (r.dapple
        ? [
              [19, 41],
              [27, 39],
              [35, 42],
              [24, 48],
              [32, 50],
              [43, 40],
              [41, 49],
              [50, 44],
              [50, 33],
          ]
              .map(([x, y]) => FE(x, y, 2.9, 2, '#ffffff', 0.5))
              .join('')
        : '') +
    (r.roan
        ? specks([
              [16, 42],
              [21, 38],
              [28, 41],
              [22, 47],
              [34, 38],
              [30, 49],
              [38, 45],
              [43, 38],
              [46, 47],
              [52, 41],
              [48, 31],
              [53, 27],
              [17, 50],
              [38, 52],
          ])
        : '') +
    (marks.includes('pie')
        ? F('M15.4 35.6 C22 32.6 30 35 31 41 C31 47 25 46 22 50 C19 54.6 13.6 51 12.4 46 C11.8 41.6 12.6 37.4 15.4 35.6Z', WHITE) +
          F('M38 41 C43 36 49 40 50 46 C49.6 52 44 53.6 38.6 53.4 C35 52 35 45 38 41Z', WHITE) +
          F('M44.6 25 C49 22 55 24 58.6 28 C58 33 56 36 52 35.6 C47 35 43 30 44.6 25Z', WHITE)
        : '') +
    (marks.includes('appaloosa')
        ? F('M14 36.4 C20 33 29 34.6 32.4 38 C34 45 29 51.6 22 52.6 C15 53 12 48 12.2 43 C12.4 40 12.6 37.6 14 36.4Z', WHITE) +
          [
              [17, 40.4],
              [23, 38],
              [28.4, 41],
              [21, 45],
              [16, 47.4],
              [26.4, 47],
              [21.6, 50],
              [35, 45],
          ]
              .map(([x, y]) => FE(x, y, 1.7, 1.4, '#3a2618'))
              .join('')
        : '') +
    (r.dorsal || marks.includes('raie') ? L('M13.6 37.6 Q19 34.8 26 35.6 Q34 36.8 40 33', 2.8, r.dorsal ? r.M : '#4a2c18') : '');

// la tête de trois quarts : (x, y) le haut du chanfrein, s l'échelle ; b : 1 pour une tête de poulain
const head = (o, r, marks, b) => {
    const muz = light(r.K) > 0.72 ? '#e6b9a6' : light(r.K) < 0.26 ? tone(r.K, 0.24) : tone(r.K, -0.3);
    const nose = light(muz) < 0.4 ? '#1f1512' : '#5a372c';
    const shape = b
        ? 'M36 29 C36 19 41 15 49.5 15 C58 15 63 19 63 29 C63 36.6 60 40 59 44 C57.6 48.6 54 50 49.5 50 C45 50 41.4 48.6 40 44 C39 40 36 36.6 36 29Z'
        : 'M48.6 21 C48.6 13.6 52.4 11 58 11 C63.6 11 67.4 13.6 67.4 21 C67.4 27 66.4 31 65.8 36 C65 43.4 62.6 46.4 58 46.4 C53.4 46.4 51 43.4 50.2 36 C49.6 31 48.6 27 48.6 21Z';
    const x = b ? 49.5 : 58;
    return (
        P(shape, r.K, 2.4) +
        (r.roan
            ? specks(
                  b
                      ? [
                            [40, 35],
                            [58, 36],
                            [54, 21],
                        ]
                      : [
                            [52, 31],
                            [64, 32],
                            [62, 16],
                        ],
              )
            : '') +
        // le museau, puis les marques de tête par-dessus
        N(b ? E(x, 43, 8.4, 6, muz, 0, 2) : E(x, 40.2, 7.4, 5.4, muz, 0, 2)) +
        (marks.includes('belleface')
            ? b
                ? F(
                      'M46 17.4 Q49.5 15.8 53 17.4 C54 24 52.6 29 53.4 35 C56 38 56 42.6 53.6 45 Q49.5 47 45.4 45 C43 42.6 43 38 45.6 35 C46.4 29 45 24 46 17.4Z',
                      WHITE,
                  )
                : F(
                      'M54.6 13.4 Q58 11.8 61.4 13.4 C62.4 20 61.2 26 61.8 32.4 C64 35 64 39.6 62 42 Q58 44 54 42 C52 39.6 52 35 54.2 32.4 C54.8 26 53.6 20 54.6 13.4Z',
                      WHITE,
                  )
            : '') +
        (marks.includes('liste')
            ? b
                ? F('M48 19 Q49.5 17.4 51 19 L51.4 36 Q49.5 38.4 47.6 36Z', WHITE)
                : F('M56.4 15 Q58 13.4 59.6 15 L60 33.6 Q58 36 56 33.6Z', WHITE)
            : '') +
        (marks.includes('etoile')
            ? b
                ? F('M49.5 24 L51.6 27.6 L49.5 32.4 L47.4 27.6Z', WHITE) + FE(49.5, 28, 2.5, 2.3, WHITE)
                : F('M58 20.6 L60 24 L58 28.6 L56 24Z', WHITE) + FE(58, 24.2, 2.4, 2.2, WHITE)
            : '') +
        N(
            b
                ? FE(46.4, 41.8, 1.3, 1.8, nose, 1, 16) + FE(52.6, 41.8, 1.3, 1.8, nose, 1, -16) + L('M46.6 45.6 Q49.5 47.6 52.4 45.6', 1.4)
                : FE(55, 39, 1.3, 1.8, nose, 1, 16) + FE(61, 39, 1.3, 1.8, nose, 1, -16) + L('M55.2 42.6 Q58 44.4 60.8 42.6', 1.4),
        ) +
        (light(r.K) < 0.3
            ? N(b ? FE(42.6, 31, 4, 4.5, '#ffffff') + FE(56.4, 31, 4, 4.5, '#ffffff') : FE(53, 24.6, 3.2, 3.6, '#ffffff') + FE(63, 24.6, 3.2, 3.6, '#ffffff'))
            : '') +
        eyes(
            o,
            b
                ? [
                      [42.8, 31.2],
                      [56.2, 31.2],
                  ]
                : [
                      [53, 24.8],
                      [63, 24.8],
                  ],
            b ? 3.1 : 2.4,
        ) +
        (b ? cheek(40.2, 37.4, 2.2) + cheek(58.8, 37.4, 2.2) : cheek(51.8, 31, 1.7) + cheek(64.2, 31, 1.7))
    );
};

// l'équipement : ce qui se pose sur le dos (avant la tête) et ce qui se pose sur la tête ou les pieds
const seat = (c, d) => P('M23 34.6 Q22.4 30 27 31.4 Q32 34 37 32 Q41.4 29.4 42.4 34.2 Q33 38.4 23 34.6Z', c, 2.2) + HL(28, 33, 3.2, 1, -6, 0.5) + (d || '');
const stirrup = L('M34 38 L34 50', 1.8) + E(34, 52.4, 3, 2.2, '#c9ced6', 0, 1.7);
const padOf = (c, trim) => P('M20 34.6 Q32 37 43.6 34 L43 47.6 Q32 51.6 21 48.6Z', c, 2.2) + (trim ? L('M21.4 45 Q32 47.6 42.6 44', 2, trim) : '');
export const GEAR = {
    padDress: padOf('#f6ecd2', '#c8453a'),
    saddleDress: P('M28.6 36 Q34 38 39.4 35.6 L39 45.4 Q34 47 29 45.6Z', '#7a3e1a', 2) + seat('#5a2c12'),
    padJump: padOf('#3f6fb5', '#fff'),
    saddleJump: P('M29.4 36 Q35 38 41 35.4 L42.6 43.6 Q36 46.4 30.4 44.6Z', '#c0793c', 2) + E(40.4, 39.8, 1.6, 3, '#a8693a', -14, 1.3) + seat('#a8693a'),
    padRace:
        padOf('#ffffff') + `<text x="32" y="47" font-size="11" font-weight="900" text-anchor="middle" fill="#c8453a" font-family="Nunito,sans-serif">7</text>`,
    saddleRace: P('M26 31.4 Q32 27.6 39 31 L38 35.6 Q32 38.6 27 36Z', '#3a2618', 2.2) + HL(30, 32, 3.4, 1.3, -8, 0.5),
    stirrup,
    blanket:
        P('M12.4 40 C12.6 35 18 32.4 25 33.4 C33 34.6 38.6 33.6 42.6 29.6 C47 36 48.6 46 47 55.6 Q30 60.6 13.4 56 C12 51 11.8 45 12.4 40Z', '#4f7aa8', 2.4) +
        L('M12.6 43.6 Q30 48.6 47.4 42.6 M12.8 51 Q30 56 47.8 50', 2, '#f6ecd2') +
        L('M25 34.4 L25 57.6 M37 34.6 L37 57.4', 1.2, 'rgba(255,255,255,.3)') +
        HL(21, 38, 5, 1.7, -8, 0.4),
    bridle:
        L('M49.8 21 L51.6 34 M66.2 21 L64.4 34', 4) +
        L('M49.8 21 L51.6 34 M66.2 21 L64.4 34', 1.9, '#a83a28') +
        L('M51.4 34 Q58 36.8 64.6 34', 4.2) +
        L('M51.4 34 Q58 36.8 64.6 34', 2.1, '#a83a28') +
        L('M51 38.6 Q43 43 37 38', 1.9, '#a83a28') +
        C(51.4, 34.6, 1.7, '#ffd23f', 1.2) +
        C(64.6, 34.6, 1.7, '#ffd23f', 1.2),
};
const FEET = [
    [27.6, 72.6],
    [50, 72.6],
    [18.6, 73.6],
    [42.6, 73.6],
];
// les fers : gris (1) ou d'argent (2)
const shoesOf = k =>
    FEET.map(
        ([x, y]) =>
            L(`M${x - 3} ${y - 0.4} Q${x} ${y + 1.4} ${x + 3} ${y - 0.4}`, 3.6) +
            L(`M${x - 3} ${y - 0.4} Q${x} ${y + 1.4} ${x + 3} ${y - 0.4}`, 1.8, k === 2 ? '#f4f6fb' : '#aab1bb'),
    ).join('') +
    (k === 2
        ? FEET.slice(2)
              .map(([x, y]) => FC(x + 2.2, y - 0.8, 0.9, '#fff'))
              .join('')
        : '');
GEAR.shoes = shoesOf(1);
const WORN = ['bridle', 'shoes'];

// le cheval adulte ; gear : la liste des pièces d'équipement
export const horseOf = (r0, marks = [], o = {}, gear = []) => {
    const r = marks.includes('lave') ? { ...r0, M: '#f0d9a0' } : r0;
    const d = strand(r.M);
    return (
        SHADOW(36, 73, 26, 3.4) +
        M([lg(27.6, 48, 70, 7), lg(50, 46, 70, 6.6)], tone(r.K, -0.18), 2.1) +
        leg4(o, [27.6, 50], 48, 70, 7, r, marks, true) +
        tail(
            o,
            14,
            39,
            r.M,
            d,
            P('M15.4 37 C8.8 36 6 43 7 51 C7.4 57 6.2 60 7.8 64 C11.6 62.4 13.4 57 13 52.6 C13 48 15.2 45 17.2 42Z', r.M, 2.2) +
                L('M11 42 Q9 47 10 54', 1.3, d),
            o.tail === 1 ? 1.2 : 1.04,
        ) +
        M([BODY, lg(18.6, 46, 71, 10, -1), lg(42.6, 48, 71, 8.4)], r.K) +
        F('M16.6 53 Q30 57.4 48 51.6 Q42 55 34 55.2 Q24 55.6 16.6 53Z', tone(r.K, -0.25), 0.55) +
        bodyMarks(r, marks) +
        leg4(o, [18.6, 42.6], 48, 71, 8.2, r, marks) +
        (o.coat === 2
            ? [
                  [18, 41, 3],
                  [27, 40.6, 3.2],
                  [35.6, 43, 3.2],
                  [23, 48.6, 3],
                  [32, 50, 3],
                  [45, 41, 3.2],
                  [42.6, 49, 2.8],
              ]
                  .map(a => curl(a, strand(r.K)))
                  .join('')
            : '') +
        HL(21, 37.4, 5.4, 1.7, -8, 0.4) +
        gear
            .filter(k => !WORN.includes(k))
            .map(k => GEAR[k])
            .join('') +
        // les crins : au naturel, en collerette, ou longs et ondulés
        (o.mane === 2
            ? P('M51 8.6 C42 8 38 14 40 19 C34 22 35 28 38 31 C33 35 35 42 40 45 C45 45 48.6 41 48 36 C52 32 52 26 51 21Z', r.M, 2.2) +
              L('M46 13 Q41.6 17 44.6 21.6 Q39 26 42.6 31 Q38.6 36 41 40.6', 1.4, d)
            : P('M51.4 8.8 C43.4 9.6 38.6 17 38 26 C37.6 31 38.6 34.6 40.6 36.6 C44.6 34.6 48.6 31 50.4 24Z', r.M, 2.2) +
              L('M46.6 14.6 Q42 20 41.6 28 M48.4 20 Q46 25 43.6 29.6', 1.4, d)) +
        (o.mane === 1 ? mane(o, 52, 43, r.M, d) : '') +
        ear(52, 12.6, -14, 0.9, r.K) +
        ear(64, 12.6, 14, 0.9, r.K) +
        head(o, r, marks) +
        // le toupet
        P('M52.6 12.6 C52.6 7.6 56 5.6 59 6.4 C62.4 7.4 63.6 10.4 62.6 14 C61.6 16.6 60 17.4 58.4 20.4 C57 17.6 53.4 16.4 52.6 12.6Z', r.M, 2) +
        L('M57.4 9.4 Q56.6 12.6 58 15.4', 1.2, d) +
        gear
            .filter(k => WORN.includes(k))
            .map(k => (k === 'bridle' ? N(GEAR[k]) : GEAR[k]))
            .join('') +
        (o.shoes ? shoesOf(o.shoes) : '')
    );
};

// le poulain (0) : grande tête, longues jambes, crins en brosse ; le jeune (1) : un cheval plus petit
export const foalOf = (r0, stage, marks = [], o = {}) => {
    if (stage === 1) return `<g transform="translate(5.4 10.4) scale(.86)">${horseOf(r0, marks, o)}</g>`;
    const r = marks.includes('lave') ? { ...r0, M: '#f0d9a0' } : r0;
    const d = strand(r.M);
    return (
        SHADOW(36, 73, 19, 3) +
        M([lg(29.6, 54, 70, 5.8), lg(46.4, 54, 70, 5.6)], tone(r.K, -0.18), 2.1) +
        leg4(o, [29.6, 46.4], 54, 70, 6.2, r, marks, true) +
        tail(
            o,
            19,
            49,
            r.M,
            d,
            P('M20 47 C13.6 46 11.4 51 12.4 57 C13 60 12.6 62 14 63.6 C18 62.6 19.4 59 19.6 55.6 L22 51Z', r.M, 2) + L('M16.6 51 Q15 55 16 59', 1.2, d),
            0.72,
        ) +
        M(
            [
                'M17 53 C16 46 21 43 28 44 L38 43 L41 36 L54 42 C54 50 52 56 46 59 C41 61.4 37 61 33 61 C24 61.6 18 60 17 53Z',
                lg(23, 54, 71, 7.8, -1),
                lg(40, 55, 71, 6.8),
            ],
            r.K,
        ) +
        `<g transform="translate(8.4 20.6) scale(.74)">${bodyMarks(
            r,
            marks.filter(m => m !== 'raie'),
        )}</g>` +
        (r.dorsal || marks.includes('raie') ? L('M19.4 47 Q25 45 33 45.6', 2.4, r.dorsal ? r.M : '#4a2c18') : '') +
        leg4(o, [23, 40], 54, 71, 6.8, r, marks) +
        (o.coat === 2
            ? [
                  [24, 51, 2.8],
                  [32, 50, 2.8],
                  [29, 57, 2.6],
                  [39, 56, 2.6],
              ]
                  .map(a => curl(a, strand(r.K)))
                  .join('')
            : '') +
        HL(26, 47, 4, 1.4, -4, 0.4) +
        (o.mane === 2
            ? P('M44 11.6 C35 11 31 17 33 22 C28 26 29 32 32 35 C29 39 31 45 35.6 47 C40 46 42 41 41 37 L42 22Z', r.M, 2.1) +
              L('M38.6 16.6 Q35 21 37.4 25.6 Q33 30 36 35 Q33.6 39 35 42.6', 1.3, d)
            : P('M44 12 C36 12 31.4 18 31 27 C31 31 32 34 33.6 36 L42 26Z', r.M, 2.1) + L('M38.4 17 Q34.6 21.6 34.4 28', 1.3, d)) +
        (o.mane === 1 ? mane(o, 47, 50, r.M, d, 0.8) : '') +
        ear(41, 17.6, -18, 1.06, r.K) +
        ear(58, 17.6, 18, 1.06, r.K) +
        head(o, r, marks, 1) +
        P('M43.6 17 C42.6 11 46 7.6 50 8 C54.4 8.6 56 12.6 54.6 17 C53.6 20.4 51 21 49.6 23.6 C47.6 21 44.4 20.4 43.6 17Z', r.M, 2) +
        L('M49 11.4 Q48 15 49.4 18.6', 1.2, d)
    );
};

// ---------------- le cheval en mouvement, pour les mini-jeux du haras ----------------
// jambes d'une pose : [arrière loin, arrière près, avant loin, avant près], chacune hanche, genou, sabot
const pair = p => [`M${p[0]} ${p[1] - 3} L${p[2]} ${p[3]}`, `M${p[2]} ${p[3]} L${p[4]} ${p[5]}`];
const UP = 7.6,
    DOWN = 4.6;
const legInk = p => L(pair(p)[0], UP + 4.4) + L(pair(p)[1], DOWN + 4.4);
const legFill = (p, K, G, sock) => {
    const [a, b] = pair(p);
    const at = t => [p[2] + (p[4] - p[2]) * t, p[3] + (p[5] - p[3]) * t].map(v => v.toFixed(1)).join(' ');
    const turn = (Math.atan2(p[4] - p[2], p[5] - p[3]) * -180) / Math.PI;
    return (
        L(a, UP, K) +
        L(b, DOWN, K) +
        L(`M${at(0.4)} L${at(0.96)}`, DOWN, G) +
        (sock ? L(`M${at(0.62)} L${at(0.96)}`, DOWN, WHITE) : '') +
        `<g transform="translate(${p[4]} ${p[5]}) rotate(${turn.toFixed(0)})">${P('M-2.7 -1.8 L2.7 -1.8 L3.8 2.2 L-3.8 2.2Z', HOOF, 1.8)}</g>`
    );
};
const RUN =
    'M12 42 C11 34 17 30.4 25 31.4 C33 32.4 40 31.4 45.4 26 C50 21 52.6 15.6 56 11 L69 21 C66.6 29 64.4 35 61 41.4 C58 49.4 51 53 43 53.4 C34 55 25 54.6 19 53 C13.6 51.4 12 47 12 42Z';
const poll = (s, t = 'translate(61.4 9.4) rotate(-24) scale(.8) translate(-58 -12)') => `<g transform="${t}">${s}</g>`;
// legs : la pose ; fast : crins au vent ; pack : ce qui se pose sur le dos ; rider : le cavalier, dessiné par-dessus
export const rideOf = (
    legs,
    { K, M: hair, G, marks = [], genes: o = {}, dapple, roan, dorsal },
    { fast = 0, pack = '', rider = '', rein = '#a83a28' } = {},
) => {
    const r = { K, M: hair, G, dapple, roan, dorsal };
    const d = strand(r.M);
    const farK = tone(K, -0.18),
        farG = tone(G, -0.14),
        sock = marks.includes('balzanes');
    const far = [legs[1], legs[3]],
        near = [legs[0], legs[2]];
    return (
        SHADOW(36, 75, 26, 3) +
        far.map(p => legInk(p) + legFill(p, farK, farG, sock)).join('') +
        tail(
            o,
            14,
            36,
            r.M,
            d,
            fast
                ? P('M16 33 C9 29 4 32 1.6 38 C4.6 38 5 40 2.6 45 C7 45.6 10 44.6 12 42.6 L16.6 40Z', r.M, 2.2) + L('M12 35.6 Q7 36 5.4 40', 1.3, d)
                : P('M15.4 34 C8.6 33 5.6 40 6.4 48 C6.8 54 5.6 57 7 61 C11 59.6 13 54 12.6 49.6 C12.6 45 15 42 17 39Z', r.M, 2.2) +
                      L('M10.6 39 Q8.6 44 9.6 51', 1.3, d),
            1,
        ) +
        near.map(legInk).join('') +
        P(RUN, K, 4.6) +
        F(RUN, K) +
        near.map(p => legFill(p, K, G, sock)).join('') +
        F('M17.6 51 Q31 55.4 49 49.6 Q43 53 35 53.4 Q25 53.8 17.6 51Z', tone(K, -0.25), 0.5) +
        `<g transform="translate(1 -2.4)">${bodyMarks(r, marks)}</g>` +
        HL(22, 35, 5.4, 1.7, -4, 0.4) +
        pack +
        // les crins, couchés par la vitesse
        (o.mane === 2
            ? P('M58 8.6 C49 7 45 10.6 45.6 14 C39.6 15 40 20 42.6 22.6 C37.6 25 39.6 31 44.6 34 C50 33 53 29 53 25 L59 17Z', r.M, 2.2) +
              L('M53 12 Q48 14 50 18 Q44.6 21 47.6 25 Q44.6 28 46.6 31', 1.4, d)
            : P('M58 8.4 C50 7 44.6 11.4 42.6 17 C41 21.6 40.6 26 42.4 29.6 C47.6 28.6 52 25.6 54 21Z', r.M, 2.2) + L('M52.6 12.4 Q47.4 16 46 23', 1.4, d)) +
        (o.mane === 1 ? mane(o, 57, 37, r.M, d, 0.86) : '') +
        poll(
            ear(52, 12.6, -14, 0.9, K) +
                ear(64, 12.6, 14, 0.9, K) +
                head({}, r, marks) +
                P('M52.6 12.6 C52.6 7.6 56 5.6 59 6.4 C62.4 7.4 63.6 10.4 62.6 14 C61.6 16.6 60 17.4 58.4 20.4 C57 17.6 53.4 16.4 52.6 12.6Z', r.M, 2) +
                [4, 2].map((w, i) => L('M50.4 30 L51.4 34 M65.8 30 L64.6 34 M51.4 34 Q58 36.8 64.6 34', w, i ? rein : undefined)).join('') +
                C(51.4, 34.6, 1.7, '#ffd23f', 1.2) +
                C(64.6, 34.6, 1.7, '#ffd23f', 1.2),
        ) +
        L('M64.6 28.6 Q57 32 50.6 25.6', 1.8, rein) +
        rider
    );
};
