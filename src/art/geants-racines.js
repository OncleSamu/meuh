// Les racines géantes : sur le champ, on ne voit que le feuillage et une épaule qui sort de terre ; la racine entière se découvre à la coupe.
import { C, E, F, FE, L, P } from './kit.js';
import { RANK_SKIN, glitter, halfAt, meridians, mix, n1, parasol, slug, smooth, straw } from './geants-kit.js';
import { bigLeaf } from './geants-choux.js';

const LONG = [
    [0, -1],
    [0.55, -0.98],
    [0.9, -0.88],
    [1, -0.68],
    [0.88, -0.2],
    [0.68, 0.25],
    [0.44, 0.66],
    [0.2, 0.92],
    [0, 1],
];
// out : le contour ; tall : hauteur sur largeur ; up : ce qui sort de terre ; tops : le feuillage ; skin par âge (clair, foncé)
export const ROOTS = {
    turnip: {
        out: [
            [0, -1],
            [0.45, -0.97],
            [0.86, -0.7],
            [1, -0.3],
            [0.92, 0.08],
            [0.62, 0.42],
            [0.28, 0.66],
            [0.09, 0.85],
            [0, 1],
        ],
        tall: 1.12,
        up: -0.12,
        tops: 'large',
        leaf: ['#66bf4c', '#3e9634'],
        skin: [
            ['#f6f6e0', '#d6dcb8'],
            ['#f8f4ea', '#d8cdd8'],
            ['#f6ecd8', '#d2bfae'],
        ],
        collar: ['#c79ad0', '#943c9c', '#7c2c86'],
        flesh: ['#fffdf4', '#e4dcc8'],
    },
    beet: {
        out: [
            [0, -1],
            [0.5, -0.97],
            [0.9, -0.8],
            [1, -0.52],
            [0.87, -0.06],
            [0.6, 0.35],
            [0.32, 0.7],
            [0.1, 0.93],
            [0, 1],
        ],
        tall: 1.35,
        up: -0.45,
        tops: 'large',
        veins: '#e58a8a',
        leaf: ['#5cb446', '#368a30'],
        skin: [
            ['#f8f6e2', '#dcd8b4'],
            ['#f2ead4', '#cbbda0'],
            ['#e8dabc', '#b8a27c'],
        ],
        ridges: 1,
        flesh: ['#fffdf4', '#ddd0b0'],
    },
    radish: {
        out: [
            [0, -1],
            [0.5, -0.95],
            [0.9, -0.66],
            [1, -0.2],
            [0.9, 0.22],
            [0.6, 0.5],
            [0.24, 0.68],
            [0.07, 0.84],
            [0, 1],
        ],
        tall: 1.16,
        up: -0.05,
        tops: 'large',
        leaf: ['#74c648', '#48a43c'],
        skin: [
            ['#f490a0', '#d45c74'],
            ['#ec3352', '#b0183a'],
            ['#d8203f', '#8e102c'],
        ],
        tip: '#fff6f0',
        flesh: ['#fffdf6', '#f4c8cc'],
    },
    carrot: {
        out: LONG,
        tall: 1.95,
        up: -0.66,
        tops: 'plume',
        leaf: ['#5cba48', '#3c9834'],
        skin: [
            ['#f8c25c', '#dc9a34'],
            ['#fb8a2c', '#d2590c'],
            ['#f07014', '#b4460a'],
        ],
        ridges: 1,
        flesh: ['#ffc070', '#f08a24'],
    },
    parsnip: {
        out: LONG,
        tall: 2.1,
        up: -0.66,
        tops: 'penne',
        leaf: ['#66bf50', '#419636'],
        skin: [
            ['#f8f6dc', '#dcd8ac'],
            ['#f6edd2', '#cfbf96'],
            ['#ecdcb4', '#b89c68'],
        ],
        ridges: 1,
        flesh: ['#fffdf0', '#e2d4a4'],
    },
    potato: {
        out: [
            [0, -1],
            [0.42, -0.96],
            [0.8, -0.72],
            [0.98, -0.3],
            [1, 0.12],
            [0.9, 0.54],
            [0.62, 0.88],
            [0.28, 1],
            [0, 1],
        ],
        tall: 0.74,
        tops: 'buisson',
        petals: '#f4ecfa',
        leaf: ['#58ae48', '#378436'],
        skin: [
            ['#ecd69a', '#ccae6a'],
            ['#dcae6e', '#a97a3e'],
            ['#cc9a58', '#8c602e'],
        ],
        eyes: 1,
        flesh: ['#fff3c4', '#ecd48a'],
    },
    onion: {
        out: [
            [0, -1],
            [0.11, -0.99],
            [0.17, -0.8],
            [0.44, -0.58],
            [0.86, -0.24],
            [1, 0.16],
            [0.9, 0.56],
            [0.6, 0.86],
            [0.25, 0.98],
            [0, 1],
        ],
        tall: 1.12,
        up: 0.2,
        tops: 'tubes',
        leaf: ['#66b850', '#3f8c3c'],
        skin: [
            ['#f6f0c4', '#d4cc8c'],
            ['#eab258', '#b87828'],
            ['#d99640', '#955c1c'],
        ],
        rings: 1,
        flesh: ['#fffef4', '#e2dcb0'],
    },
    topinambour: {
        out: [
            [0, -1],
            [0.3, -0.98],
            [0.54, -0.8],
            [0.58, -0.56],
            [0.74, -0.36],
            [0.92, -0.08],
            [0.9, 0.16],
            [1, 0.42],
            [0.88, 0.76],
            [0.5, 0.98],
            [0, 1],
        ],
        tall: 1.2,
        tops: 'soleils',
        leaf: ['#5eb84a', '#3a8c36'],
        skin: [
            ['#f0dcc4', '#d0b294'],
            ['#dab494', '#a67c60'],
            ['#cc9e7c', '#87583e'],
        ],
        knobs: 1,
        flesh: ['#fffbee', '#e8d8b8'],
    },
};

const at = (x, y, rot, art) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)})">${art}</g>`;
const closed = pts => `M${n1(pts[0][0])} ${n1(pts[0][1])} ${smooth(pts)}Z`;

// une plume de carotte : un contour très découpé
const plume = (l, b, col, dry) => {
    const n = l > 60 ? 15 : 11;
    const left = Array.from({ length: n }, (_, i) => {
        const t = 0.2 + (0.76 * i) / (n - 1);
        return [-b * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.7) * (i % 2 ? 1.12 : 0.55) - 1, -l * (t + (i % 2 ? 0.05 : 0))];
    });
    const pts = [[-1.6, 0], ...left, [0, -l], ...left.map(([u, v]) => [-u, v]).reverse(), [1.6, 0]];
    const ribs = left
        .filter((_, i) => i % 2)
        .map(([u, v]) => `M0 ${n1(v + l * 0.09)} L${n1(u * 0.62)} ${n1(v + l * 0.015)} M0 ${n1(v + l * 0.09)} L${n1(-u * 0.62)} ${n1(v + l * 0.015)}`);
    return P(closed(pts), dry ? mix(col, '#b98d5a', 0.6) : col, 1.9) + L(`M0 0 L0 ${n1(-l * 0.9)} ${ribs.join(' ')}`, 1.2, mix(col, '#f4fbdc', 0.5));
};
// une feuille en paires de folioles rondes
const penne = (l, b, col, { dry = 0, holes = 0 } = {}) => {
    const n = l > 60 ? 4 : 3;
    const one = (x, y, r, a, c) =>
        at(
            x,
            y,
            a,
            P(
                `M0 0 C${n1(-r * 0.75)} ${n1(-r * 0.3)} ${n1(-r * 0.66)} ${n1(-r * 1.4)} 0 ${n1(-r * 1.8)} C${n1(r * 0.66)} ${n1(-r * 1.4)} ${n1(r * 0.75)} ${n1(-r * 0.3)} 0 0Z`,
                dry ? '#b98d5a' : c,
                1.8,
            ) +
                (dry
                    ? F(
                          `M0 ${n1(-r * 0.2)} C${n1(-r * 0.5)} ${n1(-r * 0.4)} ${n1(-r * 0.45)} ${n1(-r * 1.25)} 0 ${n1(-r * 1.5)} C${n1(r * 0.45)} ${n1(-r * 1.25)} ${n1(r * 0.5)} ${n1(-r * 0.4)} 0 ${n1(-r * 0.2)}Z`,
                          c,
                          1,
                      )
                    : '') +
                L(`M0 0 L0 ${n1(-r * 1.3)}`, 1.1, mix(c, '#f4fbdc', 0.5)) +
                (holes ? C(n1(-r * 0.24), n1(-r * 0.8), n1(1.2 + r * 0.09), '#5b3719', 0.9) : ''),
        );
    let out = L(`M0 0 L0 ${n1(-l * 0.7)}`, 4.4) + L(`M0 0 L0 ${n1(-l * 0.7)}`, 2, col);
    for (let i = 0; i < n; i++) {
        const y = -l * (0.24 + (0.46 * i) / (n - 1)),
            r = b * (0.72 - i * 0.05);
        out += one(0, y, r, -66 + i * 7, col) + one(0, y, r, 66 - i * 7, mix(col, '#1f5a24', 0.14));
    }
    return out + one(0, -l * 0.66, b * 0.78, 0, mix(col, '#ffffff', 0.1));
};
// une feuille creuse d'oignon
const tube = (l, b, col, dry) =>
    P(
        `M${n1(-b)} 0 C${n1(-b * 1.3)} ${n1(-l * 0.4)} ${n1(-b * 0.7)} ${n1(-l * 0.8)} ${n1(b * 0.5)} ${n1(-l)} C${n1(b * 1.1)} ${n1(-l * 0.75)} ${n1(b * 1.3)} ${n1(-l * 0.4)} ${n1(b)} 0Z`,
        col,
        2,
    ) +
    (dry
        ? F(
              `M${n1(-b * 0.5)} ${n1(-l * 0.72)} Q${n1(-b * 0.1)} ${n1(-l * 0.9)} ${n1(b * 0.5)} ${n1(-l * 0.98)} Q${n1(b * 0.95)} ${n1(-l * 0.84)} ${n1(b * 1)} ${n1(-l * 0.72)}Z`,
              '#b98d5a',
              1,
          )
        : '') +
    L(
        `M${n1(-b * 0.35)} ${n1(-l * 0.06)} C${n1(-b * 0.6)} ${n1(-l * 0.4)} ${n1(-b * 0.2)} ${n1(-l * 0.65)} ${n1(b * 0.3)} ${n1(-l * 0.82)}`,
        1.4,
        mix(col, '#f4fbdc', 0.5),
    );
const blossom = (x, y, r, col, eye, n = 5) =>
    `<g transform="translate(${n1(x)} ${n1(y)})">` +
    Array.from(
        { length: n },
        (_, i) =>
            `<g transform="rotate(${n1((360 / n) * i)})">${P(`M0 0 C${n1(-r * 0.42)} ${n1(-r * 0.3)} ${n1(-r * 0.36)} ${n1(-r * 0.86)} 0 ${n1(-r)} C${n1(r * 0.36)} ${n1(-r * 0.86)} ${n1(r * 0.42)} ${n1(-r * 0.3)} 0 0Z`, col, 1.5)}</g>`,
    ).join('') +
    C(0, 0, n1(r * 0.32), eye, 1.4) +
    `</g>`;

// la racine elle-même, entière ou seulement son épaule
function rootBody(R, { cx, cy, rw, rh, hi, lo, age, rank, to = 1 }) {
    const { side, open, band } = meridians(R.out, cx, cy, rw, rh);
    const whole = to >= 1;
    const skin = band(-1, 1, { to });
    const line = mix(lo, '#3a2618', 0.35);
    let b = '';
    if (whole && R.knobs)
        b += [
            [-0.86, -0.06, 0.3, 0.2],
            [0.78, -0.42, 0.34, 0.2],
            [-0.92, 0.66, 0.26, 0.22],
        ]
            .map(([x, y, p, q], i) => E(n1(cx + rw * x), n1(cy + rh * y), n1(rw * p), n1(rh * q), mix(hi, lo, i ? 0.55 : 0.2), 0, 2.1))
            .join('');
    if (whole && R.rings)
        b += L(
            [-0.3, -0.12, 0.08, 0.28]
                .map((x, i) => `M${n1(cx + rw * x)} ${n1(cy + rh * 0.95)} q${i % 2 ? 2 : -2} ${n1(3 + rh * 0.04)} ${n1(x * rw * 0.3)} ${n1(5 + rh * 0.08)}`)
                .join(' '),
            1.6,
            '#8c683c',
        );
    b += P(skin, hi, 0);
    if (R.collar) {
        const c = rank ? mix(lo, '#3a2618', 0.12) : R.collar[age];
        const edge = Math.min(to, -0.18);
        b += F(band(-1, 1, { to: edge }), c, 1);
        if (whole) {
            const y = cy + rh * -0.3,
                a = rw * halfAt(R.out, -0.3);
            b += F(
                `M${n1(cx - a)} ${n1(y - 1)} Q${n1(cx - a * 0.5)} ${n1(y + rh * 0.2)} ${n1(cx)} ${n1(y + rh * 0.1)} T${n1(cx + a * 0.99)} ${n1(y - 1)}Z`,
                c,
                1,
            );
        }
    }
    if (whole && R.tip) b += F(band(-1, 1, { from: 0.46 }), rank ? mix(hi, '#ffffff', 0.5) : R.tip, 1);
    if (whole && R.ridges) {
        const m = [];
        for (let i = 0; i < 11; i++) {
            const y = -0.74 + i * 0.145,
                a = rw * halfAt(R.out, y),
                left = i % 2 ? -0.94 : 0.94,
                len = 0.42 + ((i * 7) % 4) * 0.1;
            m.push(
                `M${n1(cx + a * left)} ${n1(cy + rh * y)} q${n1(-Math.sign(left) * a * len * 0.5)} ${n1(1.5 + rh * 0.02)} ${n1(-Math.sign(left) * a * len)} 0`,
            );
        }
        b += L(m.join(' '), 1.5, line);
    }
    if (whole && R.eyes)
        // des yeux : un creux et son ombre, tournés chacun dans son sens
        b += [
            [-0.2, -0.6, 20],
            [0.34, -0.5, -24],
            [0.1, -0.06, 12],
            [-0.66, 0.16, 70],
            [-0.3, 0.5, -14],
            [0.42, 0.42, 34],
            [0.78, -0.02, 80],
        ]
            .map(([x, y, a], i) => FE(n1(cx + rw * x), n1(cy + rh * y), n1((1.7 + rw * 0.045) * (i % 2 ? 0.75 : 1)), n1(0.9 + rw * 0.018), line, 0.75, a))
            .join('');
    if (whole && R.knobs) {
        // des anneaux fins à chaque nœud, et trois bourgeons
        b += L(
            [-0.58, -0.1, 0.36, 0.72]
                .map(y => {
                    const a = rw * halfAt(R.out, y);
                    return `M${n1(cx - a * 0.92)} ${n1(cy + rh * y)} Q${n1(cx)} ${n1(cy + rh * (y + 0.14))} ${n1(cx + a * 0.92)} ${n1(cy + rh * y)}`;
                })
                .join(' '),
            1.4,
            mix(hi, line, 0.6),
        );
        b += [
            [-0.18, -0.3],
            [0.34, 0.1],
            [-0.4, 0.42],
        ]
            .map(([x, y]) => FE(n1(cx + rw * x), n1(cy + rh * y), n1(1.8 + rw * 0.06), n1(1.2 + rh * 0.03), mix(line, '#c8607a', 0.35), 0.75, x * 60))
            .join('');
    }
    if (R.rings) b += L([-0.66, -0.26, 0.2, 0.62].map(s => open(side(s, -0.8, Math.min(to, 0.98)))).join(' '), 1.5, line);
    b += F(band(0.5, 1, { to }), '#3a2618', 0.14) + F(band(0.8, 1, { to }), '#3a2618', 0.12);
    if (whole) b += FE(n1(cx - rw * 0.5), n1(cy - rh * (R.rings ? -0.02 : 0.42)), n1(1.6 + rw * 0.06), n1(rh * 0.13), '#fff', 0.6, 14);
    else b += FE(n1(cx - rw * 0.46), n1(cy + rh * (R.rings ? -0.12 : -0.72)), n1(1.4 + rw * 0.05), n1(1.6 + rh * 0.05), '#fff', 0.55, 20);
    return { art: b + P(skin, 'none', 2.1) };
}

/** Une racine géante ; mêmes réglages que les autres Géants. */
export function rootArt({ sp, w = 1, h = 1, fill = 1, age = 1, sign = '', tool = '', rank = 0, cut = false, eaten = 0 }) {
    const W = w * 64,
        H = h * 64,
        R = ROOTS[sp],
        big = Math.min(w, h),
        base = H - 7,
        cx = W / 2;
    const k = 0.5 + 0.5 * fill;
    const dull = c => (sign === 'soleil' ? mix(c, '#cdb48c', 0.42) : c);
    const [hi, lo] = (RANK_SKIN[rank] || R.skin[age]).map(dull);
    const tint = c =>
        rank
            ? mix(c, RANK_SKIN[rank][1], 0.7)
            : sign === 'faim'
              ? mix(c, '#efd048', 0.75)
              : sign === 'soif'
                ? mix(c, '#8d8f4a', 0.55)
                : dull(age === 2 ? mix(c, '#2c6a3c', 0.2) : age ? c : mix(c, '#b8e070', 0.35));
    const leafHi = tint(R.leaf[0]),
        leafLo = tint(R.leaf[1]);
    const limp = sign === 'soif',
        opt = { dry: sign === 'soleil' ? 1 : 0, holes: sign === 'limaces' ? 1 : 0, ruffle: 0.05, veins: R.veins || '' };

    // le feuillage part de (x, y), tient dans une largeur a et une hauteur l
    const one = (x, y, r, l, i, kind = R.tops) => {
        const col = i % 2 ? leafHi : leafLo;
        const rot = limp ? Math.sign(r) * Math.min(104, Math.abs(r) * 1.25 + 14) : r;
        const s = l * (limp ? (r ? 0.84 : 0.66) : 1);
        if (kind === 'large') return bigLeaf(x, y, s, s * 0.25, rot, col, opt);
        const bites = opt.holes ? [0.42, 0.66].map((t, j) => C(n1((j ? -1 : 1) * s * 0.02), n1(-s * t), n1(1.1 + s * 0.02), '#5b3719', 1)).join('') : '';
        if (kind === 'plume') return at(x, y, rot, plume(s, s * 0.2, col, opt.dry) + bites);
        if (kind === 'tubes') return at(x, y, rot, tube(s, 2.2 + s * 0.055, col, opt.dry) + bites);
        return at(x, y, rot, penne(s, s * (kind === 'buisson' ? 0.24 : 0.18), col, opt));
    };
    const reach = (r, a, l) => 1 / Math.hypot(Math.sin((r * Math.PI) / 180) / a, Math.cos((r * Math.PI) / 180) / l);
    const tuft = (x, y, a, l, rots) => rots.map((r, i) => one(x + a * 0.07 * Math.sign(r), y, r, reach(r, a, l), i)).join('');

    if (cut) {
        // entière : la racine posée, un court bouquet de feuilles au collet
        const tops = R.eyes || R.knobs ? 0 : 0.24;
        let rh = (base - 1) * (0.5 - tops / 2) * k,
            rw = rh / R.tall;
        const wide = (W / 2 - 3) * k * (R.knobs ? 0.8 : 1);
        if (rw > wide) {
            rw = wide;
            rh = rw * R.tall;
        }
        const cy = base - rh,
            top = cy - rh;
        const { art } = rootBody(R, { cx, cy, rw, rh, hi, lo, age, rank });
        let body = tops ? tuft(cx, top + rh * 0.07, Math.max(rw * 0.95, rh * 0.5), rh * 0.62, R.tops === 'tubes' ? [-22, 20, 0] : [0, -34, 34, -66, 66]) : '';
        body += art;
        if (eaten > 0) {
            // une fenêtre ronde dans la chair, qui s'élargit à chaque plat
            const y = R.rings ? 0.2 : R.eyes || R.knobs ? 0.06 : -0.22,
                a = rw * halfAt(R.out, y) * (0.3 + eaten * 0.46),
                q = rh * (0.36 + eaten * 0.2),
                x = cx + rw * 0.1;
            body += E(n1(x), n1(cy + rh * y), n1(a), n1(q), R.flesh[0], 0, 2.1);
            body += [0.66, 0.32]
                .map(
                    t =>
                        `<ellipse cx="${n1(x)}" cy="${n1(cy + rh * y)}" rx="${n1(a * t)}" ry="${n1(q * t)}" fill="none" stroke="${R.flesh[1]}" stroke-width="2.2"/>`,
                )
                .join('');
        }
        const shine = rank ? glitter(rank, (x, y) => cx + rw * x * Math.min(1, halfAt(R.out, y) + 0.15), cy, rw, rh) : '';
        return FE(n1(cx), n1(base), n1(Math.max(rw * 0.9, 12)), n1(3 + big * 1.4), '#000', 0.24) + body + shine;
    }

    // sur le champ : la butte se soulève à mesure que la racine grossit
    const rw = (W / 2 - 3) * k,
        mh = (5 + H * 0.085) * (0.55 + 0.45 * fill),
        gy = base - mh,
        lh = Math.min((gy - 2) * (0.42 + 0.58 * fill), rw * 2.1);
    const sw = Math.min(rw * 0.42, H * 0.2) * (R.rings ? 1.15 : 1),
        sh = sw * R.tall;
    let body = '',
        front = '';
    const shoulder = R.up !== undefined;
    const cy = shoulder ? gy + 3 - sh * R.up : 0;
    const from = shoulder ? cy - sh * 0.93 : gy + 3;
    const n = big > 1 ? 1 : 0;
    const rots = {
        large: n ? [0, -20, 20, -44, 44, -72, 72] : [0, -34, 34, -68, 68],
        plume: n ? [0, -18, 18, -40, 40, -64, 64] : [0, -30, 30, -60, 60],
        penne: n ? [0, -28, 28, -58, 58] : [0, -46, 46],
        tubes: [-52, 48, -30, 27, -11, 9],
        buisson: n ? [0, -26, 26, -52, 52, -80, 80] : [0, -44, 44, -78, 78],
    }[R.tops];
    if (R.tops === 'soleils') {
        // de hautes tiges, des feuilles rudes et des fleurs jaunes
        const stems = n || w > 1 ? [-0.62, 0.6, 0] : [-0.42, 0.44, 0];
        stems.forEach((s, i) => {
            const l = lh * (i === 2 ? 0.86 : 0.7),
                droop = limp ? 0.3 : 0,
                x1 = cx + rw * s,
                y1 = gy - l * (1 - droop);
            const d = `M${n1(cx + rw * s * 0.45)} ${n1(gy + 3)} Q${n1(cx + rw * s * 0.6)} ${n1(gy - l * 0.6)} ${n1(x1)} ${n1(y1)}`;
            body += L(d, 5.6 + big * 0.6) + L(d, 2.8 + big * 0.5, leafHi);
            [0.3, 0.56].forEach((t, j) => {
                const px = cx + rw * s * (0.45 + 0.42 * t),
                    py = gy - l * (1 - droop) * t;
                body +=
                    bigLeaf(px, py, lh * 0.3, lh * 0.1, limp ? -128 : -62, j ? leafHi : leafLo, opt) +
                    bigLeaf(px, py, lh * 0.3, lh * 0.1, limp ? 128 : 62, j ? leafLo : leafHi, opt);
            });
            if (age) body += blossom(x1, y1, 4.5 + lh * 0.12, sign === 'soleil' ? '#e0b860' : '#ffd23f', '#a8641c', 9);
            else body += bigLeaf(x1, y1 + 2, lh * 0.2, lh * 0.08, 0, leafHi, opt);
        });
    } else {
        body += tuft(cx, from, rw, lh - (gy - from), rots);
        if (R.petals && age && !limp)
            [
                [-0.34, 0.76],
                [0.3, 0.84],
                [0.02, 0.58],
            ]
                .slice(0, n ? 3 : 2)
                .forEach(([x, y]) => (body += blossom(cx + rw * x, gy - lh * y, 3 + big * 1.7, dull(R.petals), '#ffc83a')));
    }
    if (sign === 'tiges')
        // un feuillage emmêlé, qui retombe devant
        front += [-34, 28, -58, 54, 6]
            .map((r, i) =>
                one(
                    cx + rw * [0.5, -0.5, 0.2, -0.16, 0.05][i],
                    gy - lh * [0.04, 0.02, 0.16, 0.2, 0.02][i],
                    r,
                    lh * 0.62,
                    i,
                    R.tops === 'soleils' ? 'large' : R.tops,
                ),
            )
            .join('');
    if (shoulder) body += rootBody(R, { cx, cy, rw: sw, rh: sh, hi, lo, age, rank: 0, to: Math.min(0.9, R.up + 0.3) }).art;
    // la butte de terre, fendillée quand la racine pousse dessous
    const wet = sign === 'humide',
        soil = wet ? '#4a2a18' : sign === 'soif' || sign === 'soleil' ? '#9a6a40' : '#6e4326';
    const mw = rw * 0.86;
    let mound = P(
        `M${n1(cx - mw)} ${n1(base + 2)} C${n1(cx - mw * 0.86)} ${n1(gy + mh * 0.3)} ${n1(cx - mw * 0.5)} ${n1(gy + 1)} ${n1(cx)} ${n1(gy + 1)} C${n1(cx + mw * 0.5)} ${n1(gy + 1)} ${n1(cx + mw * 0.86)} ${n1(gy + mh * 0.3)} ${n1(cx + mw)} ${n1(base + 2)} Q${n1(cx)} ${n1(base + 6)} ${n1(cx - mw)} ${n1(base + 2)}Z`,
        soil,
        2.1,
    );
    mound += [-0.62, -0.28, 0.12, 0.5, 0.7]
        .map((x, i) => FE(n1(cx + mw * x), n1(base - mh * (0.2 + ((i * 3) % 4) * 0.1)), n1(2 + big), n1(1.1 + big * 0.4), mix(soil, '#d8a870', 0.4), 0.8))
        .join('');
    if (fill > 0.55)
        mound += L(
            `M${n1(cx - mw * 0.36)} ${n1(gy + mh * 0.25)} l${n1(-3 - big)} ${n1(mh * 0.24)} l${n1(3 + big)} ${n1(mh * 0.2)} M${n1(cx + mw * 0.34)} ${n1(gy + mh * 0.25)} l${n1(3 + big)} ${n1(mh * 0.22)} l${n1(-2 - big)} ${n1(mh * 0.24)}`,
            1.6,
            '#3a2212',
        );
    body += mound;
    if (wet) front += [-0.7, 0.1, 0.72].map(x => FE(n1(cx + rw * x), n1(base + 2), n1(6 + big * 3), 2.4, '#bfe6ff', 0.8)).join('');
    if (sign === 'limaces') front += slug(cx - rw * 0.46, base - 1) + (big > 1 ? slug(cx + rw * 0.4, gy + mh * 0.3) : '');
    if (tool === 'paille') front = straw(cx - 5, base + 1, rw * 1.8) + straw(cx - 2, base - 4, rw * 1.4) + front;
    const over = tool === 'ombrelle' ? parasol(cx + rw * 0.34, gy - lh * 0.95, 0.6 + big * 0.36) : '';
    return FE(n1(cx), n1(base + 1), n1(rw), n1(4 + big * 1.6), '#000', 0.24) + over + body + front;
}
