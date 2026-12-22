// Les Géants à feuilles : chou, chou-fleur, brocoli et salade. Mêmes cases, mêmes signes que les ronds, mais tout se lit sur les feuilles.
import { C, F, FC, FE, L, P } from './kit.js';
import { RANK_SKIN, glitter, mix, n1, parasol, slug, smooth, straw } from './geants-kit.js';

// par âge : le cœur (clair, foncé) et les feuilles (clair, foncé)
export const LEAFY = {
    cabbage: {
        tall: 0.86,
        wide: 1.36,
        skin: [
            ['#c4e88e', '#93c462', '#8fd070', '#62aa50'],
            ['#a9dd92', '#6fb673', '#6cb878', '#469057'],
            ['#b4dcae', '#6fae8a', '#5ba583', '#377660'],
        ],
        flesh: ['#f4fadc', '#cfe6a2'],
    },
    cauliflower: {
        tall: 0.92,
        wide: 1.3,
        skin: [
            ['#fbffe6', '#dbe6b4', '#8fd070', '#62aa50'],
            ['#fffdf4', '#ece2c4', '#58b048', '#37842f'],
            ['#fff6dc', '#e6d2a0', '#4b9a48', '#2d6c32'],
        ],
        flesh: ['#fffef6', '#dcd9ac'],
    },
    broccoli: {
        tall: 1.02,
        wide: 1.12,
        skin: [
            ['#8ed063', '#5ea844', '#8fd070', '#62aa50'],
            ['#52b050', '#2a7a34', '#6cb878', '#469057'],
            ['#3f9c52', '#1d6236', '#5ba583', '#377660'],
        ],
        flesh: ['#d8efae', '#8cc464'],
    },
    lettuce: {
        tall: 0.82,
        wide: 1.4,
        skin: [
            ['#d2f390', '#a4e068', '#9ade5c', '#6cc044'],
            ['#bdec78', '#82d050', '#62b83e', '#3f9632'],
            ['#cdec84', '#8fd058', '#55a83a', '#2f7d30'],
        ],
        flesh: ['#f6fcd6', '#c8e894'],
    },
};

// Une grande feuille gaufrée, qui part de son pied en (0, 0) et monte de l
export const bigLeaf = (x, y, l, b, rot, col, { ruffle = 0.06, holes = 0, dry = 0, rib = 1, veins = '' } = {}) => {
    const n = l > 60 ? 9 : 7;
    const shape = k => {
        const half = t => b * k * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.86)), 0.42);
        const left = Array.from({ length: n }, (_, i) => {
            const t = 0.05 + (0.92 * (i + 0.4)) / n;
            return [-half(t) * (1 + (i % 2 ? ruffle : -ruffle)), -l * (t * k + (1 - k) * 0.4)];
        });
        const pts = [[-b * 0.12, 0], ...left, [0, -l * (k + (1 - k) * 0.4)], ...left.map(([u, v]) => [-u, v]).reverse(), [b * 0.12, 0]];
        return `M${n1(pts[0][0])} ${n1(pts[0][1])} ${smooth(pts)}Z`;
    };
    const vein = veins || mix(col, '#f4fbdc', 0.62);
    const side = [0.28, 0.46, 0.64].map(
        t =>
            `M0 ${n1(-l * (t - 0.08))} Q${n1(-b * 0.3)} ${n1(-l * (t + 0.02))} ${n1(-b * 0.62)} ${n1(-l * (t + 0.12))} M0 ${n1(-l * (t - 0.08))} Q${n1(b * 0.3)} ${n1(-l * (t + 0.02))} ${n1(b * 0.62)} ${n1(-l * (t + 0.12))}`,
    );
    return (
        `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)})">` +
        P(shape(1), dry ? '#b98d5a' : col, 2) +
        (dry ? F(shape(0.84), col, 1) : F(shape(0.8), mix(col, '#ffffff', 0.22), 0.4)) +
        (rib ? L(side.join(' '), 1.1, vein) + L(`M0 ${n1(-l * 0.04)} L0 ${n1(-l * 0.86)}`, 1.4 + l * 0.018, vein) : '') +
        (holes
            ? [
                  [-0.42, 0.62, 1],
                  [0.36, 0.76, 0.8],
                  [0.46, 0.45, 0.9],
              ]
                  .map(([u, v, r]) => C(n1(b * u), n1(-l * v), n1((1.6 + l * 0.022) * r), '#5b3719', 1.1))
                  .join('')
            : '') +
        `</g>`
    );
};

// une couronne de salade, au bord frisé, avec ses nervures qui partent du pied
const frill = (x, y, a, b, col, n, turn) => {
    const at = (t, k) => [x + a * k * Math.sin(t) * (1 - 0.1 * Math.max(0, -Math.cos(t))), y - b - b * k * Math.cos(t)];
    const pts = Array.from({ length: n * 2 + 1 }, (_, i) => {
        const t = ((i + turn) / (n * 2)) * Math.PI * 2;
        return at(t, Math.cos(t) < -0.8 ? 0.98 : i % 2 ? 1.05 + ((i * 7) % 3) * 0.02 : 0.93);
    });
    const ribs = [-0.95, -0.5, 0, 0.5, 0.95].map(t => {
        const [u, v] = at(t, 0.8);
        return `M${n1(x + a * t * 0.16)} ${n1(y - b * 0.25)} Q${n1(x + a * t * 0.3)} ${n1(y - b * 0.9)} ${n1(u)} ${n1(v)}`;
    });
    return P(`M${n1(pts[0][0])} ${n1(pts[0][1])} ${smooth(pts)}Z`, col, 2) + L(ribs.join(' '), 1.2 + a * 0.012, mix(col, '#f4fbdc', 0.6));
};

// un bouquet serré de fleurettes, de l'arrière vers l'avant
function curd(x, y, a, b, hi, lo) {
    const big = a > 46;
    const rings = big
        ? [
              [0.8, 13, 0.25],
              [0.5, 8, 0.27],
              [0.2, 3, 0.29],
          ]
        : [
              [0.7, 8, 0.36],
              [0.28, 3, 0.4],
          ];
    let out = FE(n1(x), n1(y), n1(a * 0.86), n1(b * 0.86), '#3a2618', 1);
    rings.forEach(([d, n, r], k) => {
        const list = Array.from({ length: n }, (_, i) => {
            const t = (i / n) * Math.PI * 2 + k * 0.5;
            return [Math.sin(t) * d, -Math.cos(t) * d, r * (1 + ((i * 5 + k) % 3) * 0.06 - 0.06)];
        }).sort((p, q) => p[1] - q[1]);
        for (const [u, v, q] of list) {
            const tone = Math.min(1, Math.max(0, 0.34 + u * 0.42 + v * 0.42 - k * 0.12));
            const px = x + a * u,
                py = y + b * v,
                pr = a * q;
            out += C(n1(px), n1(py), n1(pr), mix(hi, lo, tone), 1.8);
            out += FC(n1(px - pr * 0.3), n1(py - pr * 0.36), n1(pr * 0.26), mix(hi, '#ffffff', 0.55), 0.75);
            if (big)
                out += L(`M${n1(px + pr * 0.1)} ${n1(py + pr * 0.45)} q${n1(pr * 0.3)} 0 ${n1(pr * 0.42)} ${n1(-pr * 0.35)}`, 1.1, mix(lo, '#3a2618', 0.25));
        }
    });
    return out;
}

// l'intérieur, une fois entamé : des feuilles serrées, ou une tige qui se ramifie
function openedCut(x, y, a, b, flesh, tree) {
    const q = (u, v) => `${n1(x + a * u)} ${n1(y + b * v)}`;
    const skin = `M${q(0, -1)} C${q(0.7, -1)} ${q(1, -0.5)} ${q(1, 0.1)} C${q(1, 0.7)} ${q(0.6, 1)} ${q(0, 1)} C${q(-0.6, 1)} ${q(-1, 0.7)} ${q(-1, 0.1)} C${q(-1, -0.5)} ${q(-0.7, -1)} ${q(0, -1)}Z`;
    const marks = tree
        ? `M${q(0, 0.95)} L${q(0, -0.6)} M${q(0, 0.5)} L${q(-0.6, -0.1)} M${q(0, 0.5)} L${q(0.6, -0.1)} M${q(0, 0.1)} L${q(-0.42, -0.55)} M${q(0, 0.1)} L${q(0.42, -0.55)}`
        : [0.72, 0.46, 0.2]
              .map(
                  k =>
                      `M${q(-k, 0.5)} C${q(-k * 1.1, -k)} ${q(-k * 0.4, -k * 1.15)} ${q(0, -k * 1.05)} C${q(k * 0.4, -k * 1.15)} ${q(k * 1.1, -k)} ${q(k, 0.5)}`,
              )
              .join(' ') + ` M${q(0, 0.95)} L${q(0, 0.1)}`;
    return P(skin, flesh[0], 2) + L(marks, tree ? 2.6 : 1.9, flesh[1]);
}

export function leafyArt({ sp, w = 1, h = 1, fill = 1, age = 1, sign = '', tool = '', rank = 0, cut = false, eaten = 0 }) {
    const W = w * 64,
        H = h * 64,
        S = LEAFY[sp],
        big = Math.min(w, h),
        base = H - 7;
    const k = 0.5 + 0.5 * fill;
    let rw = (W / 2 - 3) * k,
        rh = (H / 2 - 1) * k;
    rh = Math.min(rh, rw * S.tall);
    rw = Math.min(rw, rh * S.wide);
    const cx = W / 2,
        cy = base - rh,
        top = cy - rh;
    const dull = c => (sign === 'soleil' ? mix(c, '#cdb48c', 0.42) : c);
    const [s0, s1, l0, l1] = S.skin[age];
    const [hi, lo] = (RANK_SKIN[rank] || [s0, s1]).map(dull);
    const tint = c =>
        rank ? mix(c, RANK_SKIN[rank][1], 0.78) : sign === 'faim' ? mix(c, '#efd048', 0.72) : sign === 'soif' ? mix(c, '#8d8f4a', 0.55) : dull(c);
    const leafHi = tint(l0),
        leafLo = tint(l1);
    const lettuce = sp === 'lettuce',
        tree = sp === 'broccoli';
    const opt = { holes: sign === 'limaces' ? 1 : 0, dry: sign === 'soleil' ? 1 : 0, ruffle: 0.05 };
    // assoiffée, une feuille retombe sur le côté et raccourcit
    const limp = sign === 'soif';
    const leaf = (rot, size, fat, col, o = {}) => {
        const r = limp ? Math.sign(rot) * Math.min(100, Math.abs(rot) * 1.18 + 16) : rot;
        const a = (Math.min(90, Math.abs(r)) * Math.PI) / 180;
        const l = (size * (limp ? (rot ? 0.9 : 0.72) : 1)) / Math.hypot(Math.sin(a) / rw, Math.cos(a) / (2 * rh));
        return bigLeaf(cx + rw * 0.1 * Math.sin((r * Math.PI) / 180), base - 1 - l * fat * 0.62 * Math.pow(Math.sin(a), 3), l, l * fat, r, col, {
            ...opt,
            ...o,
        });
    };
    const fan = (rots, size, fat, a, b, o) => rots.map((r, i) => leaf(r, size, fat, i % 2 ? a : b, o)).join('');

    let body = '',
        front = '';
    // le cœur : sa place, pour l'ouvrir une fois entamé
    const hx = cx;
    let hy = cy,
        ha = rw * 0.66,
        hb = rh * 0.7;
    if (lettuce) {
        body += fan([0, -26, 26, -52, 52, -80, 80], 1, 0.4, leafHi, leafLo);
        body += frill(cx, base - 1, rw * 0.84, rh * 0.8, mix(leafLo, lo, 0.6), 17, 0.2);
        body += frill(cx + rw * 0.03, base - 1, rw * 0.64, rh * 0.63, mix(lo, hi, 0.5), 14, 0.9);
        body += frill(cx - rw * 0.02, base - 1, rw * 0.44, rh * 0.45, mix(hi, '#ffffff', 0.12), 11, 0.5);
        body += frill(cx + rw * 0.03, base - 1, rw * 0.23, rh * 0.26, mix(hi, '#ffffff', 0.45), 8, 0);
        hy = base - rh * 0.66;
        ha = rw * 0.5;
        hb = rh * 0.6;
    } else if (tree) {
        const tr = rw * 0.3,
            ty = base - rh * 0.95,
            stem = rank ? mix(lo, '#ffffff', 0.25) : dull(age ? '#8cc464' : '#a8d880'),
            dark = rank ? lo : dull('#5c9a42');
        body += fan(cut ? [-70, 70] : [-84, 84, -60, 60], cut ? 0.66 : 0.94, 0.27, leafHi, leafLo);
        body += P(
            `M${n1(cx - tr)} ${n1(ty)} L${n1(cx + tr)} ${n1(ty)} Q${n1(cx + tr * 0.8)} ${n1(base - rh * 0.3)} ${n1(cx + tr * 0.96)} ${n1(base - 2)} Q${n1(cx)} ${n1(base + 3)} ${n1(cx - tr * 0.96)} ${n1(base - 2)} Q${n1(cx - tr * 0.8)} ${n1(base - rh * 0.3)} ${n1(cx - tr)} ${n1(ty)}Z`,
            stem,
            2.1,
        );
        body += F(
            `M${n1(cx + tr * 0.2)} ${n1(ty)} L${n1(cx + tr * 0.9)} ${n1(ty)} Q${n1(cx + tr * 0.7)} ${n1(base - rh * 0.3)} ${n1(cx + tr * 0.88)} ${n1(base - 3)} L${n1(cx + tr * 0.25)} ${n1(base)}Z`,
            dark,
            0.5,
        );
        hy = top + rh * 0.66;
        ha = rw * 0.94;
        hb = rh * 0.68;
        body += curd(hx, hy, ha, hb, hi, lo);
    } else if (sp === 'cauliflower') {
        body += fan([0, -24, 24, -48, 48, -74, 74], 1, 0.28, leafHi, leafLo);
        hy = base - rh * 1.02;
        ha = rw * 0.7;
        hb = rh * 0.72;
        body += curd(hx, hy, ha, hb, hi, lo);
        front += fan([-80, 80, -52, 52], 0.84, 0.3, leafHi, leafLo) + fan([-24, 24], 0.42, 0.42, leafHi, leafLo);
    } else {
        body += fan([0, -26, 26, -52, 52, -78, 78], 1, 0.4, leafHi, leafLo);
        hy = base - rh * 0.86;
        ha = rw * 0.68;
        hb = rh * 0.76;
        const q = (u, v) => `${n1(hx + ha * u)} ${n1(hy + hb * v)}`;
        const pale = mix(hi, '#fbffe8', 0.65);
        body += P(
            `M${q(0, -1)} C${q(0.6, -1)} ${q(1, -0.55)} ${q(1, 0)} C${q(1, 0.6)} ${q(0.6, 1)} ${q(0, 1)} C${q(-0.6, 1)} ${q(-1, 0.6)} ${q(-1, 0)} C${q(-1, -0.55)} ${q(-0.6, -1)} ${q(0, -1)}Z`,
            mix(hi, lo, 0.35),
            2.1,
        );
        body += P(
            `M${q(0.1, -0.99)} C${q(0.72, -0.95)} ${q(1, -0.45)} ${q(1, 0.05)} C${q(1, 0.62)} ${q(0.6, 0.99)} ${q(0, 1)} C${q(0.42, 0.5)} ${q(0.5, -0.5)} ${q(0.1, -0.99)}Z`,
            lo,
            1.8,
        );
        body += L(
            `M${q(0.3, 0.86)} Q${q(0.72, 0.2)} ${q(0.6, -0.62)} M${q(0.55, 0.4)} Q${q(0.78, 0.2)} ${q(0.92, 0.12)} M${q(0.64, 0)} Q${q(0.8, -0.2)} ${q(0.9, -0.24)}`,
            1.5,
            mix(lo, '#fbffe8', 0.5),
        );
        body += P(
            `M${q(-0.08, 1)} C${q(-0.66, 0.97)} ${q(-1, 0.55)} ${q(-1, 0)} C${q(-1, -0.5)} ${q(-0.68, -0.92)} ${q(-0.2, -0.98)} C${q(0.4, -0.66)} ${q(0.5, 0.42)} ${q(-0.08, 1)}Z`,
            hi,
            1.8,
        );
        body += L(`M${q(-0.12, 0.9)} Q${q(-0.02, 0)} ${q(-0.3, -0.8)}`, 2 + rw * 0.02, pale);
        body += L(
            `M${q(-0.08, 0.5)} Q${q(-0.4, 0.3)} ${q(-0.78, 0.36)} M${q(-0.07, 0.12)} Q${q(-0.4, -0.1)} ${q(-0.82, -0.08)} M${q(-0.12, -0.24)} Q${q(-0.4, -0.46)} ${q(-0.68, -0.44)} M${q(-0.07, 0.3)} Q${q(0.1, 0.12)} ${q(0.24, 0.1)} M${q(-0.1, -0.1)} Q${q(0.06, -0.32)} ${q(0.14, -0.34)}`,
            1.5,
            pale,
        );
        body += FE(n1(hx - ha * 0.62), n1(hy - hb * 0.38), n1(1.6 + ha * 0.05), n1(hb * 0.18), '#fff', 0.55, 28);
        front += fan([-78, 78], 0.92, 0.36, leafHi, leafLo) + fan([-44, 44], 0.52, 0.42, leafHi, leafLo);
    }

    if (eaten > 0)
        front += openedCut(hx + ha * 0.12, hy + hb * 0.06, ha * (0.34 + eaten * 0.5), hb * (0.56 + eaten * 0.34), S.flesh, !lettuce && sp !== 'cabbage');
    if (sign === 'humide') {
        front += FE(n1(cx), n1(base - rh * 0.12), n1(rw * 0.86), n1(rh * 0.24), '#4a2a1a', 0.55);
        front += [-0.7, 0.1, 0.72].map(x => FE(n1(cx + rw * x), n1(base + 2), n1(6 + big * 3), 2.4, '#bfe6ff', 0.75)).join('');
    }
    if (sign === 'tiges')
        // trop de feuilles : elles repoussent jusque sur le cœur
        front += [
            [-0.62, 0.1, -38],
            [0.6, 0.05, 34],
            [-0.12, -0.2, -14],
            [0.3, 0.42, 22],
            [-0.36, 0.62, -26],
        ]
            .map(([x, y, a], i) => bigLeaf(cx + rw * x, cy + rh * y, rh * 0.74, rh * 0.27, a, i % 2 ? leafHi : leafLo, opt))
            .join('');
    if (sign === 'limaces') front += slug(cx - rw * 0.3, base - 1) + (big > 1 ? slug(cx + rw * 0.36, hy - hb * 0.1) : '');
    if (limp) front += L(`M${n1(W * 0.08)} ${n1(base + 2)} l6 -3 l5 4 l7 -3 M${n1(W * 0.8)} ${n1(base + 3)} l6 -4 l5 3`, 1.6, '#4a2c14');
    if (tool === 'paille') front = straw(cx - 5, base + 1, rw * 1.9) + straw(cx - 2, base - 4, rw * 1.55) + front;
    const over = tool === 'ombrelle' ? parasol(cx + rw * 0.34, top - 6, 0.6 + big * 0.36) : '';
    const shine = rank ? glitter(rank, x => cx + rw * x, cy, rw, rh) : '';
    return FE(n1(cx), n1(base), n1(rw * 1.02), n1(4 + big * 1.6), '#000', 0.24) + over + body + front + shine;
}
