// Les longs : courgette, concombre, poireau et aubergine. Couchés sur la terre, ils s'allongent en ligne et peuvent se courber.
// Tout se dessine à l'horizontale, la tête à droite ; en colonne, le dessin est tourné et la tête se retrouve en haut.
import { C, E, F, FE, G, GL, L, P } from './kit.js';
import { RANK_SKIN, flower, glitter, mix, n1, parasol, slug, smooth, straw, vine, vineLeaf } from './geants-kit.js';
import { bigLeaf } from './geants-choux.js';

// half : la demi-épaisseur le long du légume, de la queue (0) à la tête (1) ; fat : longueur sur demi-épaisseur au moins
export const LONGS = {
    zucchini: {
        half: t => Math.pow(Math.min(1, t / 0.1), 0.5) * (1 - 0.26 * t) * Math.pow(Math.min(1, (1 - t) / 0.03), 0.4),
        fat: 5,
        leaves: 'vigne',
        skin: [
            ['#a8d468', '#74a844', '#d8f0a0'],
            ['#4a9c3c', '#24702c', '#8ccc64'],
            ['#3a8638', '#195626', '#76b45a'],
        ],
        flesh: ['#f4fbd4', '#cfe6a0'],
    },
    cucumber: {
        half: t => Math.pow(Math.min(1, t / 0.12), 0.5) * (1 - 0.08 * t) * Math.pow(Math.min(1, (1 - t) / 0.09), 0.5),
        fat: 5.4,
        leaves: 'vigne',
        skin: [
            ['#9ad070', '#64a04c', '#cdeaa0'],
            ['#3f9440', '#1f682c', '#7cc062'],
            ['#7aa03a', '#4a7426', '#c8cc62'],
        ],
        bumps: 1,
        flesh: ['#f0fad4', '#bfe09a'],
    },
    leek: {
        half: t => (t < 0.08 ? 0.72 + 3.5 * t : 1 - 0.12 * Math.min(1, (t - 0.08) / 0.4)),
        fat: 6.4,
        leaves: 'lames',
        skin: [
            ['#fbfdee', '#dbe8c0', '#8cc864'],
            ['#fbfaee', '#d8e0c0', '#4a9c48'],
            ['#f8f2dc', '#cfd0a6', '#357e4c'],
        ],
        flesh: ['#fffef4', '#cfe2a4'],
    },
    eggplant: {
        half: t => Math.pow(Math.min(1, t / 0.2), 0.52) * (1 - 0.46 * Math.pow(t, 1.5)),
        fat: 4.2,
        leaves: 'larges',
        skin: [
            ['#b48ad0', '#8656a8', '#d8b8ea'],
            ['#6a3494', '#401a64', '#a878cc'],
            ['#4e2478', '#2a0f48', '#8c5cb4'],
        ],
        calyx: ['#8ccc64', '#4a9c3c', '#4e8a3a'],
        flesh: ['#fbf6dc', '#dccfa0'],
    },
};

/** Un légume long ; cells : le nombre de cases qu'il a tenues, pour garder son allongement une fois coupé. */
export function longArt({ sp, w = 1, h = 1, cells = 0, fill = 1, age = 1, sign = '', scar = false, tool = '', rank = 0, cut = false, eaten = 0 }) {
    const S = LONGS[sp],
        tall = !cut && h > w,
        n = cut ? cells || 1 : Math.max(w, h);
    const W = cut ? Math.hypot(w, h) * 64 * 0.81 : n * 64,
        H = cut ? h * 64 : 64;
    const k = 0.5 + 0.5 * fill;
    const leek = S.leaves === 'lames';
    const [s0, s1, s2] = S.skin[age];
    const dull = c => (sign === 'soleil' ? mix(c, '#cdb48c', 0.42) : c);
    const [hi, lo] = (RANK_SKIN[rank] || [s0, s1]).map(dull);
    const mark = rank ? mix(hi, '#ffffff', 0.5) : dull(s2),
        line = mix(lo, '#3a2618', 0.4);
    const tint = c => (rank ? mix(c, RANK_SKIN[rank][1], 0.75) : sign === 'faim' ? mix(c, '#efd048', 0.75) : sign === 'soif' ? mix(c, '#8d8f4a', 0.55) : dull(c));
    const opt = { dry: sign === 'soleil' ? 1 : 0, holes: sign === 'limaces' ? 1 : 0, droop: sign === 'soif' ? 1 : 0, ruffle: 0.05 };

    // la place : le légume en long, sa demi-épaisseur, sa courbure
    const len = (W - (cut ? 6 : 12)) * (cut ? 1 : k),
        body = len * (leek ? 0.62 : 0.94),
        th = cut ? Math.min((body / S.fat) * [1, 1, 0.9, 0.84, 0.76, 0.7, 0.64][n], 34 * Math.min(w, h)) : Math.min((body / S.fat) * (n === 1 ? 1.35 : 1), 21 * (0.62 + 0.38 * fill)),
        x0 = (W - len) / 2 + (leek ? 5 : 0),
        cy = cut ? 0 : 37,
        bend = (sign === 'courbe' ? 1 : scar ? 0.62 : 0) * Math.min(cut ? body * 0.13 : 15, body * 0.16);
    const spread = i => (i * 0.618 + 0.13) % 1; // des points semés sans alignement
    const mid = t => cy + bend * (4 * (t - 0.5) * (t - 0.5) - 0.4);
    const from = eaten > 0 ? 0.08 + eaten * 0.62 : 0;
    const N = 16;
    const edge = (s, a = from, b = 1) =>
        Array.from({ length: N + 1 }, (_, i) => {
            // les bouts sont plus serrés, pour rester bien ronds
            const u = 0.5 - 0.5 * Math.cos((Math.PI * i) / N),
                t = a + (b - a) * u;
            return [x0 + body * t, mid(t) + th * s * S.half(t)];
        });
    const open = q => `M${n1(q[0][0])} ${n1(q[0][1])} ${smooth(q)}`;
    const band = (s1, s2, a, b) => {
        const q = edge(s2, a, b).reverse();
        return `${open(edge(s1, a, b))} L${n1(q[0][0])} ${n1(q[0][1])} ${smooth(q)}Z`;
    };
    const at = t => [x0 + body * t, mid(t)];

    // le légume
    const skin = band(-1, 1);
    let art = '';
    const [hx, hy] = at(1);
    if (leek) {
        // un éventail de longues feuilles, puis le fût blanc
        const col = tint(s2),
            blades = [-30, 30, -17, 17, 0];
        const lb = len - body;
        blades.forEach((r, i) => {
            const l = lb * (i === 4 ? 1.05 : i > 1 ? 1.02 : 0.94) * (opt.droop ? 0.86 : 1),
                b = th * 0.5,
                a = (opt.droop ? r * 1.4 : r) * Math.min(1, cut ? 1 : (th * 1.9) / lb + 0.1);
            const c = i % 2 ? col : mix(col, '#1f4a30', 0.18);
            art += `<g transform="translate(${n1(hx - th * 0.7)} ${n1(hy)}) rotate(${n1(a)})">` + P(`M0 ${n1(-b)} C${n1(l * 0.4)} ${n1(-b * 1.5)} ${n1(l * 0.8)} ${n1(-b)} ${n1(l + th * 0.6)} ${n1(b * 0.2)} C${n1(l * 0.8)} ${n1(b * 1.2)} ${n1(l * 0.4)} ${n1(b * 1.5)} 0 ${n1(b)}Z`, c, 2) + (opt.dry ? F(`M${n1(l * 0.76)} ${n1(-b * 0.92)} L${n1(l + th * 0.5)} ${n1(b * 0.2)} L${n1(l * 0.76)} ${n1(b * 1.05)}Z`, '#b98d5a', 1) : '') + L(`M${n1(l * 0.1)} 0 L${n1(l * 0.86)} ${n1(b * 0.1)}`, 1.4, mix(c, '#f4fbdc', 0.5)) + (opt.holes ? C(n1(l * 0.45), n1(b * 0.3), n1(1.4 + th * 0.06), '#5b3719', 1) + C(n1(l * 0.68), n1(-b * 0.3), n1(1.2 + th * 0.05), '#5b3719', 1) : '') + `</g>`;
        });
        if (!from) art += L([-0.6, -0.2, 0.2, 0.6].map((s, i) => `M${n1(x0 + 1)} ${n1(mid(0) + th * s * 0.7)} q${n1(-3 - th * 0.1)} ${n1(s * 4)} ${n1(-5 - th * 0.24)} ${n1((i % 2 ? 3 : -2) + s * th * 0.4)}`).join(' '), 1.8, '#b89a68');
        art += P(skin, hi, 0) + [0.5, 0.6, 0.7, 0.8, 0.9].map((t, i) => F(band(-1, 1, Math.max(from, t), 1), mix(hi, tint(s2), 0.16 * (i + 1)), 1)).join('');
        art += L([-0.55, -0.1, 0.4].map(s => open(edge(s, Math.max(from, 0.06), 1))).join(' '), 1.3, mix(lo, tint(s2), 0.35));
    } else {
        // la queue du légume
        const g = rank ? mix(lo, '#5a7a3a', 0.4) : dull(['#a4d070', '#7fa446', '#8c9650'][age]);
        const e = th * (S.calyx ? 0.24 : 0.4);
        art += P(`M${n1(hx - th * 0.3)} ${n1(hy - e)} L${n1(hx + th * 0.6 + 3)} ${n1(hy - e * 1.05)} Q${n1(hx + th * 0.8 + 3)} ${n1(hy)} ${n1(hx + th * 0.6 + 3)} ${n1(hy + e * 1.05)} L${n1(hx - th * 0.3)} ${n1(hy + e)}Z`, g, 2);
        art += P(skin, hi, 0);
        if (sp === 'zucchini') {
            [-0.62, -0.2, 0.24, 0.66].forEach((s, i) => (art += F(band(s - 0.07, s + 0.07, Math.max(from, 0.04 + (i % 2) * 0.03), 0.97), mark, 0.6)));
            const dots = [];
            for (let i = 0; i < 6 + n * 4; i++) {
                const t = from + (1 - from) * (0.06 + 0.88 * spread(i));
                const [x] = at(t);
                dots.push(`M${n1(x)} ${n1(mid(t) + th * S.half(t) * [-0.42, 0.02, 0.46][i % 3])} l1.6 0`);
            }
            art += L(dots.join(' '), 1.6, mix(hi, '#fbffe0', 0.6));
        }
        if (S.bumps) {
            art += L([-0.5, 0, 0.5].map(s => open(edge(s, Math.max(from, 0.05), 0.95))).join(' '), 1.2, mix(hi, mark, 0.55));
            const m = 7 + n * 5;
            for (let i = 0; i < m; i++) {
                const t = from + (1 - from) * (0.08 + 0.84 * spread(i)),
                    s = [-0.68, 0.22, -0.24, 0.66][i % 4];
                art += FE(n1(x0 + body * t), n1(mid(t) + th * S.half(t) * s), n1(1.2 + th * 0.05), n1(1 + th * 0.04), i % 3 ? line : mark, 0.85);
            }
        }
        if (S.calyx) {
            // la collerette de l'aubergine
            const c = rank ? mix(lo, '#5a7a3a', 0.35) : tint(S.calyx[age]),
                a = 1 - Math.min(0.24, (th * 1.5) / body);
            const [cx1] = at(a),
                r = th * S.half(1);
            const q = (dx, s) => `${n1(cx1 + (hx - cx1) * dx)} ${n1(mid(a) + (hy - mid(a)) * dx + r * s)}`;
            art += '%SHADE%';
            art += P(`M${q(1.12, -0.7)} Q${q(0.7, -1.35)} ${q(0.1, -1.24)} L${q(0.42, -0.72)} L${q(-0.32, -0.42)} L${q(0.36, 0)} L${q(-0.3, 0.46)} L${q(0.42, 0.74)} L${q(0.1, 1.24)} Q${q(0.7, 1.35)} ${q(1.12, 0.7)}Z`, c, 2);
        }
    }
    const shade = F(band(0.42, 1), '#3a2618', 0.16) + F(band(0.76, 1), '#3a2618', 0.14) + (sign === 'soleil' ? '' : F(band(-0.72, -0.44, Math.max(from + 0.04, 0.14), leek ? 0.5 : 0.62), '#ffffff', leek ? 0.75 : 0.42));
    art = art.includes('%SHADE%') ? art.replace('%SHADE%', shade) : art + shade;
    // le contour passe sous la collerette et la queue : on le redessine ouvert à droite
    const rim = edge(1).reverse();
    art += L(`${open(edge(-1))}`, 2.1) + L(open(rim), 2.1);
    if (from) {
        const [x, y] = at(from),
            r = th * S.half(from);
        art += E(n1(x), n1(y), n1(r * 0.5), n1(r), S.flesh[0], 0, 2.1);
        art += leek
            ? [0.7, 0.38].map(t => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(r * 0.5 * t)}" ry="${n1(r * t)}" fill="none" stroke="${S.flesh[1]}" stroke-width="2"/>`).join('')
            : FE(n1(x), n1(y), n1(r * 0.32), n1(r * 0.68), S.flesh[1], 0.7) + [-0.42, 0, 0.42].map(s => FE(n1(x + (s ? 0.06 : -0.1) * r), n1(y + r * s), n1(r * 0.07 + 0.5), n1(r * 0.1 + 0.6), '#fffdf0', 1)).join('');
    }

    if (cut) {
        const a = -34;
        const shine = rank ? glitter(rank, x => W / 2 + len * 0.42 * x, 0, th * 2.4, th * 1.3) : '';
        const spin = `translate(${n1(w * 32)} ${n1(h * 32)}) rotate(${a}) translate(${n1(-W / 2)} 0)`;
        return FE(n1(w * 32), n1(H - 6 - 2 * h), n1(w * 25), n1(2.5 + h), '#000', 0.22) + `<g transform="${spin}">${art}${shine}</g>`;
    }

    // la plante : des feuilles le long du légume, derrière et aux deux bouts
    const leaf = (x, y, r, z, i) => {
        const c = tint(i % 2 ? GL : G);
        if (S.leaves === 'larges') return bigLeaf(x, y, 25 * z, 10.5 * z, r, tint(i % 2 ? '#5cae48' : '#3f8c3a'), opt);
        return vineLeaf(x, y, 1.02 * z, r, opt.dry ? mix(c, '#b98d5a', 0.6) : c, opt);
    };
    let back = '',
        front = '';
    if (!leek) {
        const m = n * 2 + 1;
        back += vine(`M${n1(hx + 3)} ${n1(hy)} Q${n1(W - 3)} ${n1(cy - 12)} ${n1(W * 0.9)} ${n1(cy - th - 4)} T${n1(W * 0.5)} ${n1(cy - th - 1)} T${n1(x0 + 6)} ${n1(cy - th * 0.7)}`);
        for (let i = 0; i < m; i++) {
            const t = m === 1 ? 0.5 : i / (m - 1),
                x = x0 + 4 + (len - 8) * t;
            back += leaf(x, mid(t) - th * 0.62, (opt.droop ? 1.7 : 1) * (-26 + ((i * 37) % 52)), (0.8 + 0.14 * (i % 2)) * (0.72 + 0.28 * fill), i);
        }
        if (age < 2) for (let i = 0; i < n; i++) back += S.leaves === 'larges' ? bloom(x0 + len * ((i + 0.72) / n), mid(0.5) - th - 9) : flower(x0 + len * ((i + 0.72) / n), mid(0.5) - th - 9, 0.5);
        front += leaf(x0 + 3, cy + th * 0.9 + 6, -42, 0.62, 0) + leaf(Math.min(W - 8, hx + 5), cy + th * 0.9 + 6, 40, 0.62, 1);
        if (sign === 'tiges') for (let i = 0; i < n * 2; i++) front += leaf(x0 + len * ((i + 0.5) / (n * 2)), cy + th * (i % 2 ? 0.9 : 0.35), -34 + ((i * 53) % 70), 0.78, i);
    } else if (sign === 'tiges') for (let i = 0; i < n * 2; i++) front += `<g transform="translate(${n1(x0 + len * (0.3 + (0.6 * i) / (n * 2)))} ${n1(cy + th * 0.7)}) rotate(${-50 + ((i * 41) % 60)})">` + P(`M0 -4 Q14 -7 30 1 Q14 7 0 4Z`, tint(i % 2 ? s2 : mix(s2, '#1f4a30', 0.2)), 1.9) + `</g>`;
    if (sign === 'humide') {
        const dots = Array.from({ length: n + 1 }, (_, i) => FE(n1(x0 + (len * (i + 0.3)) / (n + 0.6)), 60, 9, 2.4, '#bfe6ff', 0.8)).join('');
        front += F(band(0.35, 1), '#4a2a1a', 0.5) + dots;
    }
    const under = tool === 'paille' ? straw(W / 2 - 5, cy + th * 0.6 + 4, len * 0.98) + straw(W / 2, cy + th * 0.6 + 9, len * 0.86) : '';
    // le sillon de terre, craquelé quand il a soif
    const bed = FE(n1(W / 2), n1(cy + th * 0.72 + 3), n1(len * 0.52 + 4), n1(6 + th * 0.2), '#3a2212', 0.45) + (sign === 'soif' ? L(Array.from({ length: n * 2 }, (_, i) => `M${n1(8 + (i * (W - 24)) / (n * 2 - 1 || 1))} 58 l5 -3 l4 4 l6 -3`).join(' '), 1.6, '#4a2c14') : '');
    const plant = back + bed + under + art + front;
    // les limaces et l'ombrelle restent droites, même en colonne
    const put = (x, y) => (tall ? [y, n * 64 - x] : [x, y]);
    let up = '';
    if (sign === 'limaces') for (let i = 0; i < Math.min(3, n + 1); i++) up += slug(...put(x0 + len * [0.24, 0.62, 0.86][i], cy + th * [0.9, -0.5, 0.8][i]));
    if (tool === 'ombrelle') {
        const [x, y] = put(W * 0.6, tall ? cy : cy - th - 14);
        up = parasol(x, tall ? y - 24 : y, 0.6 + Math.min(3, n) * 0.14);
    }
    const drawn = tall ? `<g transform="translate(0 ${n1(n * 64)}) rotate(-90)">${plant}</g>` : plant;
    return tool === 'ombrelle' ? up + drawn : drawn + up;
}
const bloom = (x, y) =>
    `<g transform="translate(${n1(x)} ${n1(y)})">` + [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a})">${P('M0 0 C-4 -3 -4 -7 0 -8 C4 -7 4 -3 0 0Z', '#c9a0ea', 1.4)}</g>`).join('') + C(0, 0, 2.2, '#ffd23f', 1.2) + `</g>`;
