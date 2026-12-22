// Les fruités : tomate, poivron, fraise et piment d'Espelette. Un seul fruit énorme au pied de sa plante, que les oiseaux viennent goûter.
import { E, F, FC, FE, L, P, ui } from './kit.js';
import { RANK_SKIN, flower, glitter, mix, n1, parasol, slug, smooth, straw } from './geants-kit.js';
import { bigLeaf } from './geants-choux.js';

// half : la demi-largeur du haut (0) au bas (1) ; bend : le milieu, s'il se courbe ; rw, rh : la taille dans sa place
export const FRUITS = {
    tomato: {
        half: t => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 0.94) / 1.06, 2.5)), 0.5),
        rw: 0.41,
        rh: 0.335,
        ribs: [-0.66, -0.2, 0.34, 0.76],
        leaf: { fat: 0.3, ruffle: 0.24, col: ['#5fae48', '#3a8636'] },
        skin: [
            ['#cfdf78', '#93b848'],
            ['#f4442e', '#bc1f22'],
            ['#dc2c22', '#8e1220'],
        ],
        flesh: ['#ff8a68', '#f8c06a'],
        bloom: '#ffd84a',
    },
    pepper: {
        lobes: true,
        rw: 0.35,
        rh: 0.37,
        leaf: { fat: 0.27, ruffle: 0.03, col: ['#5cb44a', '#38893a'] },
        skin: [
            ['#9ed45c', '#62a23c'],
            ['#f0392c', '#b0181e'],
            ['#cf2222', '#820f1c'],
        ],
        flesh: ['#ffb09a', '#fff2c8'],
        bloom: '#fffdf4',
    },
    strawberry: {
        half: t => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.62))), 0.62),
        rw: 0.36,
        rh: 0.37,
        leaf: { three: true, fat: 0.36, ruffle: 0.12, col: ['#5cb84a', '#368c38'] },
        skin: [
            ['#f4efc0', '#cfd488'],
            ['#f83a4e', '#c0162e'],
            ['#e01e3a', '#920c26'],
        ],
        seeds: ['#a8b858', '#ffe27a', '#ffd45c'],
        flesh: ['#ffb4b0', '#fff0ea'],
        bloom: '#fffdf4',
    },
    espelette: {
        half: t => 0.46 * Math.pow(Math.min(1, t / 0.1), 0.5) * Math.pow(Math.max(0, 1 - Math.pow(t, 2.1)), 0.8),
        bend: t => 0.62 * t * t - 0.2,
        rw: 0.37,
        rh: 0.39,
        leaf: { fat: 0.25, ruffle: 0.03, col: ['#58ac48', '#368638'] },
        skin: [
            ['#a4d060', '#689e40'],
            ['#ea2c34', '#a4121f'],
            ['#b81a28', '#6e0a1a'],
        ],
        flesh: ['#ffb09a', '#fff2c8'],
        bloom: '#fffdf4',
    },
};

const at = (x, y, rot, art, s = 1) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)})${s === 1 ? '' : ` scale(${n1(s * 100) / 100})`}">${art}</g>`;
const TS = [0, 0.03, 0.09, 0.18, 0.3, 0.42, 0.54, 0.66, 0.77, 0.87, 0.94, 0.98, 1];

// la collerette verte et la queue, posées sur le haut du fruit
function calyx(sp, rw, rh, x, y, [hi, lo], limp) {
    const k = Math.min(rw, rh);
    let out = '';
    if (sp === 'pepper' || sp === 'espelette') {
        const b = sp === 'pepper' ? k * 0.4 : k * 0.34;
        out += P(`M${n1(x - b * 0.3)} ${n1(y + b * 0.1)} C${n1(x - b * 0.26)} ${n1(y - b * 0.6)} ${n1(x)} ${n1(y - b * 0.9)} ${n1(x + b * 0.62)} ${n1(y - b * 1.24)} L${n1(x + b * 0.9)} ${n1(y - b * 0.8)} C${n1(x + b * 0.44)} ${n1(y - b * 0.6)} ${n1(x + b * 0.34)} ${n1(y - b * 0.4)} ${n1(x + b * 0.34)} ${n1(y + b * 0.1)}Z`, lo, 2);
        out += P(`M${n1(x - b * 1.2)} ${n1(y + b * 0.42)} Q${n1(x - b * 0.9)} ${n1(y - b * 0.3)} ${n1(x)} ${n1(y - b * 0.32)} Q${n1(x + b * 0.9)} ${n1(y - b * 0.3)} ${n1(x + b * 1.2)} ${n1(y + b * 0.42)} Q${n1(x + b * 0.8)} ${n1(y + b * 0.2)} ${n1(x + b * 0.56)} ${n1(y + b * 0.62)} Q${n1(x + b * 0.26)} ${n1(y + b * 0.26)} ${n1(x)} ${n1(y + b * 0.66)} Q${n1(x - b * 0.26)} ${n1(y + b * 0.26)} ${n1(x - b * 0.56)} ${n1(y + b * 0.62)} Q${n1(x - b * 0.8)} ${n1(y + b * 0.2)} ${n1(x - b * 1.2)} ${n1(y + b * 0.42)}Z`, hi, 2);
        return out;
    }
    const list = sp === 'tomato' ? [-100, 100, -64, 64, -28, 30, 0] : [-96, 96, -62, 62, -30, 32, 0];
    const l = sp === 'tomato' ? k * 0.68 : k * 0.62,
        b = sp === 'tomato' ? 0.13 : 0.24;
    out += L(`M${n1(x)} ${n1(y)} Q${n1(x + k * 0.02)} ${n1(y - k * 0.3)} ${n1(x + k * 0.2)} ${n1(y - k * 0.46)}`, 3.4 + k * 0.1 + 3) + L(`M${n1(x)} ${n1(y)} Q${n1(x + k * 0.02)} ${n1(y - k * 0.3)} ${n1(x + k * 0.2)} ${n1(y - k * 0.46)}`, 2.6 + k * 0.1, lo);
    // vues d'en haut : les pointes s'écrasent vers l'avant
    for (const [i, a] of list.entries()) {
        const q = (a * Math.PI) / 180,
            ll = l * (0.62 + 0.5 * Math.abs(Math.sin(q)));
        out += at(x, y, 180 - a * (limp ? 0.72 : 1), P(`M${n1(-ll * b * 0.7)} 0 C${n1(-ll * b * 1.5)} ${n1(-ll * 0.4)} ${n1(-ll * b * 0.6)} ${n1(-ll * 0.8)} 0 ${n1(-ll)} C${n1(ll * b * 0.6)} ${n1(-ll * 0.8)} ${n1(ll * b * 1.5)} ${n1(-ll * 0.4)} ${n1(ll * b * 0.7)} 0Z`, i % 2 ? hi : mix(hi, lo, 0.55), 1.9));
    }
    return out + E(n1(x), n1(y - k * 0.01), n1(k * 0.13), n1(k * 0.08), hi, 0, 1.7);
}

/** Le fruit seul, centré en 0,0 : rw et rh sont sa demi-largeur et sa demi-hauteur. */
function fruit(sp, rw, rh, [hi, lo], { seeds, flesh, green, limp = false, dull = false, eaten = 0, scar = false }) {
    const S = FRUITS[sp];
    const big = Math.min(rw, rh);
    const y = t => rh * (2 * t - 1);
    const mid = t => rw * (S.bend ? S.bend(t) : 0);
    let out = '';
    const shine = (x, v, a, b, rot = 0) => (dull ? '' : FE(n1(x), n1(v), n1(a), n1(b), '#fff', 0.5, rot));
    if (S.lobes) {
        // trois lobes ventrus : les deux du fond, puis celui de devant
        const lobe = (cx, w, h, c, sh) => {
            const d = `M${n1(cx - w * 0.6)} ${n1(-rh * 0.92)} C${n1(cx - w * 1.16)} ${n1(-rh * 0.86)} ${n1(cx - w * 1.06)} ${n1(-rh * 0.3)} ${n1(cx - w * 0.94)} ${n1(h * 0.3)} C${n1(cx - w * 0.9)} ${n1(h * 0.86)} ${n1(cx - w * 0.5)} ${n1(h)} ${n1(cx)} ${n1(h)} C${n1(cx + w * 0.5)} ${n1(h)} ${n1(cx + w * 0.9)} ${n1(h * 0.86)} ${n1(cx + w * 0.94)} ${n1(h * 0.3)} C${n1(cx + w * 1.06)} ${n1(-rh * 0.3)} ${n1(cx + w * 1.16)} ${n1(-rh * 0.86)} ${n1(cx + w * 0.6)} ${n1(-rh * 0.92)} Q${n1(cx)} ${n1(-rh * 0.72)} ${n1(cx - w * 0.6)} ${n1(-rh * 0.92)}Z`;
            return P(d, c, 2.2) + F(`M${n1(cx + w * 0.5)} ${n1(-rh * 0.8)} C${n1(cx + w * 0.72)} ${n1(-rh * 0.2)} ${n1(cx + w * 0.66)} ${n1(h * 0.5)} ${n1(cx + w * 0.3)} ${n1(h * 0.92)} C${n1(cx + w * 0.74)} ${n1(h * 0.84)} ${n1(cx + w * 0.86)} ${n1(h * 0.6)} ${n1(cx + w * 0.9)} ${n1(h * 0.28)} C${n1(cx + w * 1)} ${n1(-rh * 0.3)} ${n1(cx + w * 1.04)} ${n1(-rh * 0.7)} ${n1(cx + w * 0.5)} ${n1(-rh * 0.8)}Z`, lo, sh);
        };
        out += lobe(-rw * 0.54, rw * 0.46, rh * 0.9, mix(hi, lo, 0.12), 0.4) + lobe(rw * 0.54, rw * 0.46, rh * 0.9, mix(hi, lo, 0.42), 0.7) + lobe(0, rw * 0.47, rh, hi, 0.45);
        out += shine(-rw * 0.74, -rh * 0.22, rw * 0.08, rh * 0.3, 4) + shine(-rw * 0.22, -rh * 0.3, rw * 0.075, rh * 0.24, 3);
    } else {
        const end = S.bend ? 1 - eaten * 0.55 : 1;
        const ts = TS.map(t => t * end);
        const side = s => ts.map(t => [mid(t) + rw * S.half(t) * s, y(t)]);
        const [l, r] = [side(-1), side(1).reverse()];
        const shape = `M${n1(l[0][0])} ${n1(l[0][1])} ${smooth(l)} L${n1(r[0][0])} ${n1(r[0][1])} ${smooth(r)}Z`;
        const band = (a, b) => {
            const p = side(a),
                q = side(b).reverse();
            return `M${n1(p[0][0])} ${n1(p[0][1])} ${smooth(p)} L${n1(q[0][0])} ${n1(q[0][1])} ${smooth(q)}Z`;
        };
        out += P(shape, hi, 0) + F(band(0.34, 1), lo, 0.42) + F(band(0.7, 1), lo, 0.6) + F(band(-1, -0.86), lo, 0.35);
        for (const s of S.ribs || []) {
            // des plis au sommet, qui s'effacent vers le bas
            const q = side(s).slice(1, Math.abs(s) > 0.5 ? 7 : 5);
            out += L(`M${n1(q[0][0])} ${n1(q[0][1])} ${smooth(q)}`, 1.3 + big * 0.022, mix(lo, '#3a2618', 0.12));
        }
        if (sp === 'strawberry') {
            // les graines suivent l'arrondi, plus serrées sur les bords
            const rows = big > 34 ? 7 : big > 16 ? 5 : 4;
            for (let i = 0; i < rows; i++) {
                const t = 0.24 + (0.66 * i) / (rows - 1),
                    n = Math.max(1, Math.round((rows - 1) * S.half(t)));
                for (let k = 0; k < n; k++) {
                    const a = n === 1 ? 0 : ((k + (i % 2 ? 0.5 : 0.18)) / n) * 2 - 1;
                    const x = rw * S.half(t) * Math.sin(a * 1.35) * 0.93,
                        q = 0.7 + big * 0.042;
                    out += FE(n1(x), n1(y(t) + q * 0.4), n1(q * 1.25 * Math.cos(a)), n1(q * 1.75), mix(lo, '#3a2618', 0.2), 0.75) + FE(n1(x), n1(y(t)), n1(q * 0.8 * Math.cos(a)), n1(q * 1.3), seeds, 1);
                }
            }
        }
        out += P(shape, 'none', 2.2);
        if (S.bend && eaten > 0) out += E(n1(mid(end)), n1(y(end)), n1(rw * S.half(end)), n1(rw * S.half(end) * 0.42), flesh[0], 0, 2) + FE(n1(mid(end)), n1(y(end)), n1(rw * S.half(end) * 0.5), n1(rw * S.half(end) * 0.2), flesh[1], 1);
        const sx = t => mid(t) - rw * S.half(t) * 0.6;
        out += S.bend ? (dull ? '' : L(`M${n1(sx(0.16))} ${n1(y(0.16))} Q${n1(sx(0.3))} ${n1(y(0.3))} ${n1(sx(0.44))} ${n1(y(0.44))}`, 1.4 + big * 0.07, 'rgba(255,255,255,.55)')) : shine(-rw * 0.58, sp === 'strawberry' ? -rh * 0.34 : -rh * 0.3, rw * 0.1, rh * 0.22, 24) + shine(-rw * 0.7, sp === 'strawberry' ? 0 : rh * 0.1, rw * 0.05, rh * 0.06, 14);
    }
    if (scar) {
        // les coups de bec
        const x = mid(0.42) + rw * (S.bend ? 0.02 : 0.34),
            q = big * (S.bend ? 0.13 : 0.18);
        out += P(`M${n1(x - q)} ${n1(-rh * 0.2)} L${n1(x)} ${n1(-rh * 0.2 - q * 0.9)} L${n1(x + q * 1.1)} ${n1(-rh * 0.2)} L${n1(x)} ${n1(-rh * 0.2 + q * 1.1)}Z`, flesh[0], 1.7) + P(`M${n1(x - q * 1.5)} ${n1(rh * 0.08)} L${n1(x - q * 0.7)} ${n1(rh * 0.08 - q * 0.7)} L${n1(x + q * 0.1)} ${n1(rh * 0.08)} L${n1(x - q * 0.7)} ${n1(rh * 0.08 + q * 0.8)}Z`, flesh[0], 1.5);
    }
    if (eaten > 0 && !S.bend) {
        // une part ôtée laisse voir la chair
        const a = rw * (0.36 + eaten * 0.34),
            b = rh * (0.36 + eaten * 0.32),
            x = rw * 0.14,
            v = rh * 0.12;
        out += E(n1(x), n1(v), n1(a), n1(b), flesh[0], 0, 2.1);
        if (sp === 'strawberry') out += FE(n1(x), n1(v), n1(a * 0.46), n1(b * 0.6), flesh[1], 1) + L([-60, -20, 20, 60, 120, 180, 240].map(d => `M${n1(x + a * 0.52 * Math.sin((d * Math.PI) / 180))} ${n1(v - b * 0.64 * Math.cos((d * Math.PI) / 180))} L${n1(x + a * 0.8 * Math.sin((d * Math.PI) / 180))} ${n1(v - b * 0.84 * Math.cos((d * Math.PI) / 180))}`).join(' '), 1.3, flesh[1]);
        else
            for (const d of [0, 120, 240]) {
                const q = (d * Math.PI) / 180,
                    cx = x + a * 0.5 * Math.sin(q),
                    cy = v - b * 0.5 * Math.cos(q);
                out += E(n1(cx), n1(cy), n1(a * 0.3), n1(b * 0.28), sp === 'tomato' ? '#e0452e' : mix(lo, '#3a2618', 0.25), d, 1.4) + [-0.12, 0.1].map((e, i) => FE(n1(cx + a * e), n1(cy + b * (i ? 0.08 : -0.06)), n1(a * 0.055 + 0.5), n1(b * 0.075 + 0.5), flesh[1], 1)).join('');
            }
    }
    return out + calyx(sp, rw, rh, mid(0.02), -rh * (sp === 'tomato' ? 0.86 : sp === 'strawberry' ? 0.9 : 0.9), green, limp);
}

/** Un fruité ; mêmes réglages que les autres Géants, et l'épouvantail en plus parmi les outils. */
export function fruitArt({ sp, w = 1, h = 1, fill = 1, age = 1, sign = '', scar = false, tool = '', rank = 0, cut = false, eaten = 0 }) {
    const W = w * 64,
        H = h * 64,
        S = FRUITS[sp],
        big = Math.min(w, h),
        base = H - 7,
        cx = W / 2;
    const dull = c => (sign === 'soleil' ? mix(c, '#cdb48c', 0.42) : c);
    const skin = (rank ? RANK_SKIN[rank] : S.skin[age]).map(dull);
    const tint = c => (rank ? mix(c, RANK_SKIN[rank][1], 0.75) : sign === 'faim' ? mix(c, '#efd048', 0.75) : sign === 'soif' ? mix(c, '#8d8f4a', 0.55) : dull(age ? c : mix(c, '#c0e47c', 0.35)));
    const [leafHi, leafLo] = S.leaf.col.map(tint);
    const look = { seeds: rank ? mix(RANK_SKIN[rank][1], '#3a2618', 0.25) : (S.seeds || [])[age], flesh: S.flesh, green: [leafHi, leafLo], limp: sign === 'soif', dull: sign === 'soleil', eaten, scar };

    if (cut) {
        const u = Math.min(W, H);
        const lying = sp === 'espelette';
        const rh = u * (lying ? 0.4 : S.rh * 1.02),
            rw = u * (lying ? 0.36 : S.rw * 1.02);
        const art = lying ? at(cx + u * (0.02 - eaten * 0.1), base - u * (0.27 - eaten * 0.2), 58, fruit(sp, rw, rh, skin, look)) : at(cx, base - rh + 1, 0, fruit(sp, rw, rh, skin, look));
        return FE(n1(cx), n1(base), n1(u * (sp === 'strawberry' ? 0.24 : 0.36)), n1(3 + big), '#000', 0.22) + art + (rank ? glitter(rank, x => cx + u * 0.38 * x, base - u * 0.36, u * 0.4, u * 0.36) : '');
    }

    const k = 0.46 + 0.54 * fill,
        u = Math.min(W, H);
    const rw = u * S.rw * k,
        rh = u * S.rh * k,
        gy = base - 2 - big,
        fy = gy - rh * (sp === 'strawberry' ? 0.9 : 0.96),
        top = fy - rh;
    const limp = sign === 'soif',
        opt = { dry: sign === 'soleil' ? 1 : 0, holes: sign === 'limaces' ? 1 : 0, ruffle: S.leaf.ruffle };
    const leaf = (x, y, l, a, i) => {
        const c = i % 2 ? leafHi : leafLo;
        if (!S.leaf.three) return bigLeaf(x, y, l, l * S.leaf.fat, a, c, opt);
        // le fraisier a trois folioles par feuille
        const q = l * 0.6;
        return at(x, y, a, L(`M0 0 L0 ${n1(-l * 0.42)}`, 4.4) + L(`M0 0 L0 ${n1(-l * 0.42)}`, 2, leafHi) + bigLeaf(0, -l * 0.36, q * 0.86, q * S.leaf.fat, -58, c, { ...opt, holes: 0 }) + bigLeaf(0, -l * 0.36, q * 0.86, q * S.leaf.fat, 58, c, { ...opt, holes: 0 }) + bigLeaf(0, -l * 0.38, q, q * S.leaf.fat, 0, mix(c, '#ffffff', 0.08), opt));
    };
    // le feuillage s'ouvre derrière le fruit
    const fan = sign === 'tiges' ? [-98, 98, -72, 72, -48, 48, -24, 24, 2] : [-84, 84, -54, 54, -24, 26];
    const ll = Math.min(rh * 1.7, u * 0.6),
        room = Math.min(W / 2 - 5, u * 0.46);
    const plant = fan
        .map((a, i) => {
            const r = limp ? a * 1.12 + Math.sign(a) * 8 : a,
                q = (Math.abs(r) * Math.PI) / 180;
            const l = Math.min(ll * (limp ? 0.84 : 1), room / Math.max(0.3, Math.sin(q)), (gy - 1) / Math.max(0.3, Math.cos(q)));
            return leaf(cx + a * rw * 0.003, fy + rh * 0.42, l, r, i);
        })
        .join('');
    const blooms = age < 2 && !limp ? [-1, 1].map(s => at(cx + s * rw * 0.96, top + rh * 0.36, 0, S.bloom === '#ffd84a' ? flower(0, 0, 0.34 + big * 0.16) : [0, 72, 144, 216, 288].map(a => at(0, 0, a, P('M0 0 C-5 -3 -5 -9 0 -11 C5 -9 5 -3 0 0Z', S.bloom, 2.2), 0.34 + big * 0.16)).join('') + FC(0, 0, n1(1 + big * 0.5), '#ffc93a'))).join('') : '';

    const wet = sign === 'humide',
        soil = wet ? '#4a2a18' : limp || sign === 'soleil' ? '#9a6a40' : '#6e4326',
        mw = Math.min(u * 0.44, rw * 1.16 + 3),
        mh = 5 + big * 2.4;
    const mound = P(`M${n1(cx - mw)} ${n1(base + 2)} Q${n1(cx - mw * 0.6)} ${n1(base - mh)} ${n1(cx)} ${n1(base - mh)} T${n1(cx + mw)} ${n1(base + 2)} Q${n1(cx)} ${n1(base + 5)} ${n1(cx - mw)} ${n1(base + 2)}Z`, soil, 2.1) + [-0.62, -0.16, 0.34, 0.66].map((x, i) => FE(n1(cx + mw * x), n1(base - mh * (0.1 + (i % 2) * 0.12)), n1(1.6 + big), n1(1 + big * 0.3), mix(soil, '#d8a870', 0.4), 0.8)).join('');
    const body = at(cx, fy, 0, fruit(sp, rw, rh, skin, look));
    let front = '';
    if (sign === 'tiges') front += leaf(cx - rw * 0.7, gy + 1, rh * 0.9, -34, 1) + leaf(cx + rw * 0.74, gy + 1, rh * 0.84, 30, 0);
    if (wet) front += [-0.9, 0.1, 0.92].map(x => FE(n1(cx + rw * x), n1(base + 2), n1(5 + big * 3), 2.4, '#bfe6ff', 0.8)).join('');
    if (sign === 'limaces') front += slug(cx - rw * 0.9, base) + (big > 1 ? slug(cx + rw * 0.3, fy + rh * 0.3) : '');
    if (tool === 'paille') front += straw(cx - 5, base + 1, rw * 2);
    // l'oiseau du jeu, perché sur le fruit
    const q = 0.32 + big * 0.24;
    if (sign === 'oiseaux') front += at(cx + rw * 0.36 - 32 * q, top + rh * 0.2 - 55 * q, 0, ui.crow(), q);
    // l'épouvantail du jeu, planté devant, dans le coin
    const s = 0.26 + big * 0.24;
    if (tool === 'epouvantail') front += at(cx + u * 0.3 - 32 * s, base + 2 - 58 * s, 0, ui.scarecrow(), s);
    const back = tool === 'ombrelle' ? parasol(cx + rw * 0.5, Math.max(10, top - rh * 0.2), 0.6 + big * 0.36) : '';
    return FE(n1(cx), n1(base + 1), n1(Math.min(W * 0.47, rw * 1.3)), n1(4 + big * 1.6), '#000', 0.24) + back + plant + blooms + mound + body + front;
}
