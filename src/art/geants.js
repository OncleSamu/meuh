// Les Géants : un légume qui grandit sur plusieurs cases du champ.
// Une case mesure 64 : le dessin d'un Géant de 3 cases sur 2 tient donc dans un cadre de 192 sur 128.
// Le contour garde l'épaisseur des autres cultures, quelle que soit la taille.
import { C, E, F, FC, FE, G, GD, GL, HL, L, P, svg } from './kit.js';

const n1 = x => Math.round(x * 10) / 10;
const mix = (a, b, t) =>
    '#' +
    [1, 3, 5]
        .map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t))
        .map(v => v.toString(16).padStart(2, '0'))
        .join('');

// les âges : jeune (encore verte et jaune), gros, géant (orange profond, un peu affaissé)
const SKIN = {
    pumpkin: [
        { hi: '#f7d568', lo: '#dfae34', line: '#a8791c', stem: '#7fae3c' },
        { hi: '#fb962f', lo: '#dd6a14', line: '#a8470c', stem: '#7f9433' },
        { hi: '#f98420', lo: '#c9530c', line: '#8f390a', stem: '#8a7a3a' },
    ],
    potimarron: [
        { hi: '#f6b04a', lo: '#d98a2a', line: '#a8651c', stem: '#8fb84a' },
        { hi: '#ee5f26', lo: '#c23c10', line: '#94290a', stem: '#8fa046' },
        { hi: '#dd4418', lo: '#a32a0a', line: '#741c06', stem: '#9a8c4a' },
    ],
    melon: [
        { hi: '#b9d67c', lo: '#86ab4e', line: '#5a8a3c', mark: '#6c9c48', stem: '#7fae3c' },
        { hi: '#dfd89c', lo: '#b3ac68', line: '#8d8648', mark: '#588642', stem: '#6f9a3a' },
        { hi: '#e8cf86', lo: '#bd9c50', line: '#94763a', mark: '#6b8240', stem: '#8a8a40' },
    ],
    watermelon: [
        { hi: '#b4dc7a', lo: '#8dbb56', line: '#5f9440', mark: '#66a548', stem: '#7fae3c' },
        { hi: '#7cc25a', lo: '#559c40', line: '#1f5c28', mark: '#2a7434', stem: '#6f9a3a' },
        { hi: '#62ac4c', lo: '#3f8238', line: '#123f1c', mark: '#1b5629', stem: '#8a8a40' },
    ],
    butternut: [
        { hi: '#dfe2a0', lo: '#b4bc6c', line: '#8a9a48', stem: '#7fae3c' },
        { hi: '#eec68a', lo: '#c8965a', line: '#a2703a', stem: '#8a7c40' },
        { hi: '#e6b06a', lo: '#b67a3c', line: '#875424', stem: '#7a6838' },
    ],
};
// la silhouette de chacun : hauteur sur largeur au plus, largeur sur hauteur au plus, ouverture (écorce, chair, cœur, graines)
const BUILD = {
    pumpkin: { tall: 0.86, wide: 1.42, flesh: ['#ffd98a', '#ef9a34', '#c96f1c', '#fff3cf'] },
    potimarron: { tall: 1.04, wide: 1.06, flesh: ['#ffd98a', '#f6a63c', '#d47a1e', '#fff3cf'] },
    melon: { tall: 0.94, wide: 1.16, flesh: ['#cfe08a', '#ff9a3c', '#e8741c', '#fff0c0'] },
    watermelon: { tall: 0.8, wide: 1.5, flesh: ['#eef6df', '#f03848', '#d62a3c', '#2a1c18'] },
    butternut: { tall: 1.5, wide: 0.72, flesh: ['#ffd98a', '#ff9a34', '#dc7418', '#fff3cf'] },
};

// Le contour d'un légume lisse : ses demi-largeurs de haut en bas, de -1 à 1
const arc = f =>
    Array.from({ length: 13 }, (_, k) => {
        const a = (k * Math.PI) / 12,
            y = -Math.cos(a);
        return [Math.sin(a) * f(y), y];
    });
const OUTLINE = {
    potimarron: arc(y => (y < 0.25 ? 1 - 0.44 * Math.pow((0.25 - y) / 1.25, 1.15) : 1 + 0.05 * (y - 0.25))),
    melon: arc(() => 1),
    watermelon: arc(y => 1 + 0.06 * y * y),
    butternut: [
        [0, -1],
        [0.3, -0.97],
        [0.49, -0.83],
        [0.56, -0.58],
        [0.55, -0.28],
        [0.67, -0.03],
        [0.9, 0.22],
        [1, 0.48],
        [0.93, 0.75],
        [0.66, 0.94],
        [0.34, 1],
        [0, 1],
    ],
};
const halfAt = (o, y) => {
    const k = Math.max(
        1,
        o.findIndex(p => p[1] >= y),
    );
    const [a, b] = [o[k - 1], o[k]];
    return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1] || 1);
};
// une courbe souple qui passe par tous les points
const smooth = pts =>
    pts
        .slice(1)
        .map((p, i) => {
            const a = pts[i - 1] || pts[i],
                b = pts[i],
                d = pts[i + 2] || p;
            return `C${n1(b[0] + (p[0] - a[0]) / 6)} ${n1(b[1] + (p[1] - a[1]) / 6)} ${n1(p[0] - (d[0] - b[0]) / 6)} ${n1(p[1] - (d[1] - b[1]) / 6)} ${n1(p[0])} ${n1(p[1])}`;
        })
        .join(' ');

// Une côte : arrondie en haut, plus ventrue en bas
const lobe = (x, y, rx, ry, sag, col) => {
    const t = y - ry,
        b = y + ry,
        m = y + ry * sag;
    return P(
        `M${n1(x)} ${n1(t)} C${n1(x + rx * 0.72)} ${n1(t)} ${n1(x + rx)} ${n1(m - ry * 0.62)} ${n1(x + rx)} ${n1(m)} C${n1(x + rx)} ${n1(b - ry * 0.14)} ${n1(x + rx * 0.62)} ${n1(b)} ${n1(x)} ${n1(b)} C${n1(x - rx * 0.62)} ${n1(b)} ${n1(x - rx)} ${n1(b - ry * 0.14)} ${n1(x - rx)} ${n1(m)} C${n1(x - rx)} ${n1(m - ry * 0.62)} ${n1(x - rx * 0.72)} ${n1(t)} ${n1(x)} ${n1(t)}Z`,
        col,
        2.1,
    );
};

// Une feuille de courge : cinq lobes et ses nervures
const vineLeaf = (x, y, s, rot, col, { droop = 0, holes = 0 } = {}) =>
    `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot}) scale(${n1(s * 10) / 10} ${n1(s * (1 - droop * 0.42) * 10) / 10})">` +
    P('M0 0 C-5 1 -10 -2 -9 -7 C-13 -9 -12 -15 -7 -15 C-7 -20 -2 -22 0 -19 C2 -22 7 -20 7 -15 C12 -15 13 -9 9 -7 C10 -2 5 1 0 0Z', col, 2 / Math.max(1, s)) +
    L('M0 -1 L0 -15 M0 -5 L-6 -9 M0 -5 L6 -9 M0 -9 L-4 -14 M0 -9 L4 -14', 1.1 / Math.max(1, s), mix(col, '#1f4a18', 0.42)) +
    (holes ? C(-5, -11, 1.8, '#5b3719', 0.9) + C(4.6, -6.5, 1.5, '#5b3719', 0.9) + C(3, -15.5, 1.3, '#5b3719', 0.8) : '') +
    `</g>`;

const vine = d => L(d, 5.4) + L(d, 2.7, G);
const tendril = (x, y, s = 1) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s} ${Math.abs(s)})">` + L('M0 0 Q7 -9 12 -4 Q15 1 10 3 Q6 3 8 -1', 1.7, GD) + `</g>`;
const flower = (x, y, s) =>
    `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">` +
    [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a})">${P('M0 0 C-5 -3 -5 -9 0 -12 C5 -9 5 -3 0 0Z', '#ffc93a', 1.5)}</g>`).join('') +
    FC(0, 0, 2.8, '#f08a1c') +
    `</g>`;
const slug = (x, y) =>
    `<g transform="translate(${n1(x)} ${n1(y)})">` +
    P('M-10 3 Q-8 -3 -1 -3 Q3 -8 8 -6 Q11 -3 8 2 Q7 4 3 4 L-9 4Z', '#c08a5c', 1.7) +
    L('M6 -6 L5 -11 M9 -5 L11 -10', 1.4) +
    FE(-2, -0.4, 3.4, 1.4, '#fff', 0.35) +
    `</g>`;
const straw = (cx, y, w) =>
    Array.from({ length: Math.round(w / 7) }, (_, k) => {
        const x = cx - w / 2 + k * 7;
        const d = `M${n1(x)} ${n1(y + (k % 3) * 2)} L${n1(x + 13)} ${n1(y - 3 + ((k * 5) % 7))}`;
        return L(d, 4.4) + L(d, 2.2, k % 2 ? '#f2d27a' : '#e2b850');
    }).join('');
const parasol = (x, y, s) =>
    `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">` +
    L('M0 0 L0 58', 4.6 / s + 2) +
    L('M0 0 L0 58', 2.4 / s + 1, '#c99a5a') +
    P('M-42 6 C-36 -20 -16 -30 0 -30 C16 -30 36 -20 42 6 Q31 0 21 6 Q10 0 0 6 Q-10 0 -21 6 Q-31 0 -42 6Z', '#f6ecd2', 2.1 / s) +
    F('M0 -30 C16 -30 36 -20 42 6 Q31 0 21 6 C20 -10 12 -24 0 -30Z', '#d8c395', 0.6) +
    L('M0 -30 C-13 -22 -20 -8 -21 6 M0 -30 C13 -22 20 -8 21 6', 1.4 / s) +
    `</g>`;

// l'éclat du rang, une fois coupé
const RANK = [null, '#ffffff', '#fff3b0', '#f2fffb', '#e6fbff'];
const star = (x, y, r, col) =>
    P(`M${n1(x)} ${n1(y - r)} L${n1(x + r * 0.26)} ${n1(y - r * 0.26)} L${n1(x + r)} ${n1(y)} L${n1(x + r * 0.26)} ${n1(y + r * 0.26)} L${n1(x)} ${n1(y + r)} L${n1(x - r * 0.26)} ${n1(y + r * 0.26)} L${n1(x - r)} ${n1(y)} L${n1(x - r * 0.26)} ${n1(y - r * 0.26)}Z`, col, 1.5);

/**
 * Un légume lisse, sans côtes séparées : le contour, l'ombre, puis ce qui fait reconnaître chacun.
 * Une bande suit un méridien : s vaut -1 au bord gauche, 0 au milieu et 1 au bord droit.
 */
function smoothBody(sp, { cx, cy, rw, rh, sag, hi, lo, line, mark, age }) {
    const pts = OUTLINE[sp].map(([x, y]) => [x, y + sag * 0.16 * (1 - y * y)]);
    const side = (s, from = -1, to = 1, jag = 0) =>
        pts.filter(p => p[1] >= from && p[1] <= to).map(([x, y], i) => [cx + rw * Math.max(-1, Math.min(1, s + (x > 0.3 ? (i % 2 ? jag : -jag) : 0))) * x, cy + rh * y]);
    const open = q => `M${n1(q[0][0])} ${n1(q[0][1])} ${smooth(q)}`;
    const band = (a, b, o = {}) => {
        const q = side(b, o.from, o.to, o.jag).reverse();
        return `${open(side(a, o.from, o.to, o.jag))} L${n1(q[0][0])} ${n1(q[0][1])} ${smooth(q)}Z`;
    };
    const skin = band(-1, 1);
    let b = P(skin, hi, 0);
    if (sp === 'watermelon') {
        // de larges rayures sombres aux bords irréguliers
        [-0.86, -0.46, 0, 0.46, 0.86].forEach((s, i) => (b += F(band(s - 0.1 + (i % 2) * 0.02, s + 0.1, { jag: 0.05 }), mark, 1)));
        b += L([-0.66, -0.23, 0.23, 0.66].map((s, i) => open(side(s, -0.8, 0.8, i % 2 ? 0.02 : -0.02))).join(' '), 1.1, mix(hi, mark, 0.5));
    }
    if (sp === 'melon') {
        // les tranches se lisent déjà sur la peau, et la broderie vient avec l'âge
        [-0.8, -0.4, 0, 0.4, 0.8].forEach(s => (b += F(band(s - 0.045, s + 0.045), mark, 0.85)));
        if (age) {
            const net = [];
            for (let i = 0; i < 26; i++) {
                const y = -0.78 + 1.56 * (((i * 11) % 26) / 25),
                    s = [-0.6, -0.2, 0.2, 0.6][i % 4] + (((i * 7) % 5) - 2) * 0.03;
                const x = cx + rw * s * halfAt(pts, y),
                    q = 1.6 + rw * 0.032;
                net.push(`M${n1(x - q)} ${n1(cy + rh * y)} q${n1(q)} ${n1(i % 2 ? -q : q)} ${n1(q * 2)} 0`);
            }
            b += L(net.join(' '), 1.2, mix(hi, '#fffbe8', 0.6));
        }
    }
    if (sp === 'potimarron') b += L([-0.72, -0.27, 0.27, 0.72].map(s => open(side(s))).join(' '), 1.7, line);
    if (sp === 'butternut') {
        b += L([-0.55, -0.12, 0.32].map(s => open(side(s, -0.4, 0.9))).join(' '), 1.2, mix(hi, line, 0.42));
        if (!age) b += F(band(-0.7, -0.45, { from: -0.98, to: 0 }), '#7ea346', 0.5) + F(band(0.05, 0.3, { from: -0.98, to: 0.2 }), '#7ea346', 0.5);
    }
    b += F(band(0.5, 1), mix(lo, '#3a2618', 0.12), 0.42) + F(band(0.8, 1), mix(lo, '#3a2618', 0.25), 0.3);
    return { art: b + P(skin, 'none', 2.1), band, pts };
}

/**
 * Un légume géant ; sp : pumpkin, potimarron, melon, watermelon ou butternut.
 * w, h : cases en largeur et en hauteur ; fill : 0 à 1, ce qu'elle occupe de sa place ; age : 0, 1 ou 2
 * sign : soif, faim, soleil, vite, humide, limaces, tiges ; scar : cicatrice ; tool : paille, ombrelle
 * rank : 1 à 4 ; cut : coupée, sans feuilles ni terre ; eaten : 0 à 1, la part déjà cuisinée
 */
export function giantArt({ sp = 'pumpkin', w = 1, h = 1, fill = 1, age = 1, sign = '', scar = false, tool = '', rank = 0, cut = false, eaten = 0 } = {}) {
    const W = w * 64,
        H = h * 64,
        S = SKIN[sp][age],
        B = BUILD[sp],
        big = Math.min(w, h);
    const base = H - 7;
    // la place prise : la largeur d'abord, sans jamais devenir une tour ni une galette
    const k = 0.5 + 0.5 * fill;
    let rw = (W / 2 - 3) * k,
        rh = (H / 2 - 1) * k;
    rh = Math.min(rh, rw * (sp === 'pumpkin' && h > w ? 1.12 : B.tall));
    rw = Math.min(rw, rh * B.wide);
    const cx = W / 2,
        cy = base - rh,
        top = cy - rh;
    // un point de la peau : x suit la largeur du légume à cette hauteur
    const at = (x, y) => cx + rw * x * (OUTLINE[sp] ? Math.min(1, halfAt(OUTLINE[sp], y) / Math.sqrt(1 - y * y)) : 1);
    const leafCol = sign === 'faim' ? '#dcc24a' : sign === 'soif' ? '#7f9a4c' : G,
        leafCol2 = sign === 'faim' ? '#e9d676' : sign === 'soif' ? '#9db066' : GL;
    const opt = { droop: sign === 'soif' ? 1 : 0, holes: sign === 'limaces' ? 1 : 0 };
    const turn = a => (sign === 'soif' ? a * 1.55 : a);
    const ls = [0, 0.62, 1.06, 1.36][Math.min(3, big)];
    let back = '',
        front = '';

    if (!cut) {
        // les tiges courent sur la terre laissée libre, puis passent derrière le légume
        const free = top + rh * 0.3;
        back += vine(`M${n1(cx)} ${n1(top + 6)} C${n1(cx - rw * 0.5)} ${n1(top - 4)} ${n1(W * 0.16)} ${n1(free * 0.9)} ${n1(W * 0.09)} ${n1(H * 0.62)}`);
        back += vine(`M${n1(cx)} ${n1(top + 6)} C${n1(cx + rw * 0.5)} ${n1(top - 4)} ${n1(W * 0.84)} ${n1(free * 0.9)} ${n1(W * 0.91)} ${n1(H * 0.62)}`);
        const nl = 2 + w + (sign === 'tiges' ? 3 : 0);
        for (let i = 0; i < nl; i++) {
            const t = nl === 1 ? 0.5 : i / (nl - 1);
            const a = -48 + 96 * t;
            back += vineLeaf(cx + (rw - 7 * ls) * (t * 2 - 1), top + rh * (0.13 + 0.42 * Math.pow(Math.abs(t * 2 - 1), 2)), ls, turn(a), i % 2 ? leafCol2 : leafCol, opt);
        }
        // au-dessus d'un Géant en hauteur, la plante occupe la place restante
        if (top > 40) {
            let lianes = '',
                feuilles = '';
            for (let c = 0; c <= w; c++) {
                const x = W * ((c + 0.5) / (w + 1)),
                    b = c % 2 ? 9 : -9;
                lianes += vine(`M${n1(cx + (x - cx) * 0.35)} ${n1(top + 8)} C${n1(x - b)} ${n1(top * 0.8)} ${n1(x + b * 2)} ${n1(top * 0.5)} ${n1(x)} ${n1(top * 0.2 + 12)}`);
                for (let q = 0; q < 1 + Math.floor(top / 44); q++) {
                    const y = top * 0.2 + 16 + q * 34 + (c % 2) * 9;
                    if (y < top + 6) feuilles = vineLeaf(x + (q % 2 ? -b : b) * 0.8, y, ls * 0.95, turn((q % 2 ? -b : b) * 3), (c + q) % 2 ? leafCol : leafCol2, opt) + feuilles;
                }
            }
            back = lianes + feuilles + back;
        }
        back += tendril(W * 0.88, H * 0.36, big > 1 ? 1.2 : 0.8);
        if (age === 0) back += flower(W * 0.17, top + rh * 0.34, 0.55 + big * 0.16);
    }

    // les côtes, de l'extérieur vers le milieu
    const m = 2 + (rw > 55 ? 1 : 0) + (rw > 105 ? 1 : 0);
    const sag = age === 2 ? 0.3 : age === 1 ? 0.16 : 0.06;
    // un Géant de rang porte sa couleur sur toute sa peau
    const [hi, lo] = [null, ['#f4f7f9', '#aab7c3'], ['#ffe066', '#e0a010'], ['#e2f4ee', '#86b8b0'], ['#c4f4ff', '#4db4e4']][rank] || [S.hi, S.lo];
    const dull = c => (sign === 'soleil' ? mix(c, '#cdb48c', 0.42) : c);
    const line = rank ? mix(lo, '#3a2618', 0.45) : dull(S.line);
    let body = '';
    const flat = OUTLINE[sp] && smoothBody(sp, { cx, cy, rw, rh, sag, hi: dull(hi), lo: dull(lo), line, mark: rank ? mix(lo, '#3a2618', 0.22) : dull(S.mark || S.line), age });
    if (flat) body = flat.art;
    for (let i = flat ? -1 : m; i >= 0; i--) {
        const t = i / m;
        const r = rw * (0.3 - 0.02 * m + 0.1 * t);
        const off = (rw - r) * Math.sin((t * Math.PI) / 2);
        const ry = rh * (1 - 0.13 * t * t);
        const y = base - ry - (i ? rh * 0.035 * t : 0);
        const col = s => dull(mix(hi, lo, Math.min(1, Math.max(0, 0.36 + s * t * 0.34 + 0.24 * t))));
        if (!i) body += lobe(cx, y, r, ry, sag, dull(hi));
        else body += lobe(cx - off, y, r, ry, sag, col(-1)) + lobe(cx + off, y, r, ry, sag, col(1));
    }
    // la peau : reflets, petites lignes, grain
    if (sign !== 'soleil') {
        body += `<g transform="translate(${n1(at(flat ? -0.42 : -0.13, -0.36))} ${n1(cy - rh * 0.36)})">${FE(0, 0, n1(2 + rw * 0.028), n1(rh * 0.27), '#fff', 0.55, 7)}</g>`;
        if (!flat) body += FE(n1(cx - rw * 0.52), n1(cy - rh * 0.3), n1(1.6 + rw * 0.026), n1(rh * 0.2), '#fff', 0.38, 14);
    }
    if (!flat && (big > 1 || age === 2)) {
        const seg = [];
        for (let i = 0; i < 4 + big * 3; i++) {
            const a = i * 2.4,
                x = cx + rw * 0.78 * Math.sin(a) * (0.35 + 0.65 * ((i * 7) % 10) * 0.1),
                y = cy + rh * (0.05 + 0.62 * (((i * 13) % 10) / 10));
            seg.push(`M${n1(x)} ${n1(y)} q${i % 2 ? 1.6 : -1.6} 4 0 ${4 + (i % 3) * 2}`);
        }
        body += L(seg.join(' '), 1.3, line);
    }
    // le creux du haut
    body += FE(n1(cx), n1(top + rh * 0.07 + 1), n1(rw * (sp === 'pumpkin' ? 0.24 : 0.15)), n1(rh * 0.07 + 1), line, sp === 'pumpkin' ? 0.6 : 0.45);

    if (sign === 'soleil') {
        // peau mate et croûtes sèches sur les épaules
        const crust = (x, y, a, b) =>
            P(`M${n1(x - a)} ${n1(y)} l${n1(a * 0.4)} ${n1(-b * 0.7)} l${n1(a * 0.45)} ${n1(b * 0.2)} l${n1(a * 0.5)} ${n1(-b * 0.4)} l${n1(a * 0.6)} ${n1(b * 0.8)} l${n1(-a * 0.4)} ${n1(b * 0.7)} l${n1(-a * 0.5)} ${n1(-b * 0.2)} l${n1(-a * 0.5)} ${n1(b * 0.35)}Z`, '#b98d5a', 1.5) +
            L(`M${n1(x - a * 0.4)} ${n1(y)} l${n1(a * 0.5)} ${n1(b * 0.1)} l${n1(a * 0.3)} ${n1(-b * 0.3)}`, 1.1, '#7d5530');
        body += crust(at(-0.55, -0.45), cy - rh * 0.45, rw * 0.15, rh * 0.13) + crust(at(0.5, -0.5), cy - rh * 0.5, rw * 0.17, rh * 0.14) + crust(cx - rw * 0.02, cy - rh * 0.12, rw * 0.13, rh * 0.11);
    }
    if (sign === 'humide') {
        body += F(
            `M${n1(cx - rw * 0.86)} ${n1(base - rh * 0.3)} Q${n1(cx - rw * 0.4)} ${n1(base - rh * 0.5)} ${n1(cx)} ${n1(base - rh * 0.34)} T${n1(cx + rw * 0.86)} ${n1(base - rh * 0.3)} Q${n1(cx + rw * 0.8)} ${n1(base - 2)} ${n1(cx + rw * 0.4)} ${n1(base - 1)} L${n1(cx - rw * 0.4)} ${n1(base - 1)} Q${n1(cx - rw * 0.8)} ${n1(base - 2)} ${n1(cx - rw * 0.86)} ${n1(base - rh * 0.3)}Z`,
            '#4a2a1a',
            0.55,
        );
        front += [-0.7, 0.1, 0.72].map(x => FE(n1(cx + rw * x), n1(base + 2), n1(6 + big * 3), 2.4, '#bfe6ff', 0.75)).join('');
    }
    if (sign === 'vite') {
        const z = (x, y, s) => `M${n1(x)} ${n1(y)} l${n1(3 * s)} ${n1(5 * s)} l${n1(-4 * s)} ${n1(5 * s)} l${n1(4 * s)} ${n1(6 * s)} l${n1(-2 * s)} ${n1(5 * s)}`;
        const s = 0.55 + big * 0.35;
        body += L([z(at(-0.5, -0.25), cy - rh * 0.25, s), z(cx + rw * 0.06, cy - rh * 0.1, s * 1.15), z(at(0.56, -0.3), cy - rh * 0.3, s)].join(' '), 2, '#fff0c8');
        body += L([z(at(-0.5, -0.25) + 1.4, cy - rh * 0.25, s), z(cx + rw * 0.06 + 1.4, cy - rh * 0.1, s * 1.15), z(at(0.56, -0.3) + 1.4, cy - rh * 0.3, s)].join(' '), 1.1, '#7a3208');
    }
    if (scar) {
        const x = at(0.3, -0.28),
            y = cy - rh * 0.28,
            l = rh * 0.72,
            g = 2 + rw * 0.035;
        body += P(`M${n1(x)} ${n1(y)} Q${n1(x + g * 1.6)} ${n1(y + l * 0.3)} ${n1(x + g * 0.8)} ${n1(y + l * 0.55)} T${n1(x + g * 0.4)} ${n1(y + l)} Q${n1(x - g * 1.5)} ${n1(y + l * 0.72)} ${n1(x - g * 0.6)} ${n1(y + l * 0.46)} T${n1(x)} ${n1(y)}Z`, '#d9b98a', 1.8);
        body += L([0.25, 0.45, 0.65, 0.82].map(t => `M${n1(x - g * 1.5)} ${n1(y + l * t)} l${n1(g * 3.4)} ${n1(-g * 0.5)}`).join(' '), 1.5, '#8a5a30');
    }
    // les parts déjà prises : une large tranche ouverte, avec la chair et les graines
    if (eaten > 0) {
        // l'ouverture suit la forme du légume et s'élargit à chaque plat
        const [rind, flesh, heart, pip] = B.flesh;
        const x = cx + rw * 0.12;
        let a = rw * (0.2 + eaten * 0.5);
        if (flat) {
            const l = 0.12 - 0.2 - eaten * 0.42,
                r = 0.12 + 0.2 + eaten * 0.42,
                z = { from: -0.93, to: 0.96 };
            body += P(flat.band(l, r, z), rind, 2.1) + F(flat.band(l + 0.06, r - 0.06, { from: -0.88, to: 0.9 }), flesh, 1) + F(flat.band(l * 0.4 + 0.06, r * 0.55 + 0.02, { from: sp === 'butternut' ? 0 : -0.55, to: 0.72 }), heart, 1);
            a *= 0.8;
        } else body += lobe(x, base - rh * 0.92, a, rh * 0.86, sag, rind) + lobe(x, base - rh * 0.9, a * 0.8, rh * 0.72, sag, flesh) + lobe(x, base - rh * 0.86, a * 0.52, rh * 0.5, sag, heart);
        const mid = sp === 'butternut' ? cy + rh * 0.42 : cy + rh * 0.1;
        const grains = sp === 'watermelon' ? 7 + big * 2 : 5 + big;
        for (let i = 0; i < grains; i++)
            body +=
                sp === 'watermelon'
                    ? FE(n1(x + a * 0.62 * Math.sin(i * 2.4)), n1(cy + rh * (-0.5 + (1.15 * i) / grains)), n1(1.3 + rw * 0.012), n1(2 + rw * 0.018), pip, 1, (i % 3) * 14 - 14)
                    : E(n1(x + a * 0.34 * Math.sin(i * 2.1)), n1(mid + rh * (sp === 'butternut' ? 0.2 : 0.3) * Math.cos(i * 1.7)), 2.6, 3.8, pip, (i * 47) % 180, 1.2);
    }

    // le pédoncule, cannelé, un peu tordu
    const p = (0.55 + rw * 0.017) * (sp === 'melon' || sp === 'watermelon' ? 0.72 : 1);
    const stemArt =
        `<g transform="translate(${n1(cx)} ${n1(top + rh * 0.08 + 2)}) scale(${n1(p * 10) / 10})">` +
        P('M-8 2 Q-5 -3 -5 -9 Q-5 -17 3 -20 L9 -16 Q3 -13 4 -7 Q5 -2 9 2 Q4 0 1 3 Q-3 0 -8 2Z', S.stem, 2.1 / p) +
        L('M-1 0 Q-2 -10 4 -17', 1.3 / p, mix(S.stem, '#2c2a10', 0.45)) +
        `</g>`;

    if (!cut) {
        // deux feuilles passent devant, au pied
        front += vineLeaf(cx - rw * 0.86, base + 4, ls * 0.8, turn(-24), leafCol, opt) + vineLeaf(cx + rw * 0.86, base + 4, ls * 0.8, turn(24), leafCol2, opt);
        if (sign === 'tiges') {
            const v = (a, b, c, d) => vine(`M${n1(cx + rw * a)} ${n1(cy + rh * b)} C${n1(cx + rw * (a + c) * 0.5)} ${n1(cy + rh * (b - 0.75))} ${n1(cx + rw * (a + c) * 0.5)} ${n1(cy + rh * (d + 0.6))} ${n1(cx + rw * c)} ${n1(cy + rh * d)}`);
            front += v(-0.98, 0.5, 0.3, -0.62) + v(0.98, 0.42, -0.42, -0.5) + v(-0.7, 0.86, 0.92, 0.1);
            [[-0.55, 0.2, -30], [0.5, 0.05, 24], [0.1, 0.5, 8], [-0.25, -0.28, -12], [0.78, 0.55, 40]].forEach(([x, y, a], i) => (front += vineLeaf(at(x, y), cy + rh * y, ls * 0.75, a, i % 2 ? leafCol : leafCol2, opt)));
        }
        if (sign === 'limaces') front += slug(cx - rw * 0.2, base - 1) + (big > 1 ? slug(at(0.45, -0.2), cy - rh * 0.2) : '');
        if (sign === 'soif')
            [[-0.66, -0.36, 152], [0.02, -0.5, 184], [0.68, -0.32, 208]].forEach(([x, y, a], i) => (front += vineLeaf(at(x, y - 0.2), cy + rh * (y - 0.28), ls * 1.05, a, i % 2 ? leafCol2 : leafCol, { droop: -0.5 })));
        if (sign === 'soif') front += L(`M${n1(W * 0.08)} ${n1(base + 2)} l6 -3 l5 4 l7 -3 M${n1(W * 0.8)} ${n1(base + 3)} l6 -4 l5 3`, 1.6, '#4a2c14');
    }
    const under = tool === 'paille' ? straw(cx - 5, base + 1, rw * 1.9) + straw(cx - 2, base - 4, rw * 1.55) : '';
    const over = tool === 'ombrelle' ? parasol(cx + rw * 0.34, top - 6, 0.6 + big * 0.36) : '';
    let shine = '';
    if (rank) {
        const col = RANK[rank];
        const s = 5 + rw * 0.07;
        [
            [-0.72, -0.72, 1],
            [0.8, -0.5, 0.8],
            [0.62, 0.36, 0.62],
            [-0.5, 0.42, 0.62],
        ]
            .slice(0, rank)
            .forEach(([x, y, q]) => (shine += star(at(x, y), cy + rh * y, s * q, col)));
    }
    front = under + front;
    return back + FE(n1(cx), n1(base), n1(rw * 1.02), n1(4 + big * 1.6), '#000', 0.24) + over + body + stemArt + front + shine;
}

export const giantSvg = o => {
    const { w = 1, h = 1 } = o;
    return svg(giantArt(o), `0 0 ${w * 64} ${h * 64}`, 'giant');
};

// ---------------- les icônes : gestes, page des Géants, pesée ----------------
export const giantIcons = {
    giant: () =>
        `<g transform="translate(5 9) scale(.84)">${giantArt({ cut: true, age: 2 })}</g>` + P('M22 19 L20 6 L27 12 L32 3 L37 12 L44 6 L42 19Z', '#ffd23f', 2) + FC(32, 13.5, 1.8, '#e8364b'),
    ombrelle: () =>
        L('M32 14 L32 52 Q32 58 38 57', 5.4) +
        L('M32 14 L32 52 Q32 58 38 57', 2.6, '#c99a5a') +
        P('M6 34 C8 16 20 8 32 8 C44 8 56 16 58 34 Q51 28 45 34 Q38 28 32 34 Q26 28 19 34 Q13 28 6 34Z', '#f6ecd2', 2.2) +
        F('M32 8 C44 8 56 16 58 34 Q51 28 45 34 C44 22 40 13 32 8Z', '#d8c395', 0.6) +
        L('M32 8 C24 14 20 24 19 34 M32 8 C40 14 44 24 45 34', 1.5) +
        HL(17, 21, 2, 5, 32, 0.7),
    paille: () =>
        FE(32, 55, 24, 3.4, '#000', 0.18) +
        P('M8 50 C7 36 18 24 32 24 C46 24 57 36 56 50 Q44 56 32 55 Q20 56 8 50Z', '#e8bf55', 2.2) +
        F('M36 25 C48 28 56 38 55 50 Q48 54 40 54 C48 44 45 32 36 25Z', '#c08f2e', 0.5) +
        L('M14 44 L25 33 M20 50 L36 36 M31 51 L46 38 M26 30 L42 46 M16 38 L28 48 M43 50 L52 42', 1.5, '#9a6c1c') +
        L('M12 48 L4 52 M52 48 L60 51 M26 25 L21 17 M36 25 L42 17 M31 24 L32 15', 4) +
        L('M12 48 L4 52 M52 48 L60 51 M26 25 L21 17 M36 25 L42 17 M31 24 L32 15', 1.9, '#f2d27a'),
    limace: () =>
        FE(32, 52, 24, 3.2, '#000', 0.18) +
        L('M46 27 L43 14 M52 28 L55 15', 4) +
        L('M46 27 L43 14 M52 28 L55 15', 1.8, '#d9a878') +
        C(43, 13, 2.6, '#3a2618', 1) +
        C(55, 14, 2.6, '#3a2618', 1) +
        P('M5 50 Q11 40 24 38 Q34 37 38 30 Q42 23 50 25 Q59 28 57 38 Q55 49 44 51 Q24 54 5 50Z', '#c08a5c', 2.2) +
        P('M17 41 Q22 31 32 33 Q40 36 37 43 Q28 47 17 41Z', '#a26f45', 1.7) +
        HL(24, 37, 4.6, 1.6, -12, 0.45) +
        L('M50 40 Q53 40 54 37', 1.6),
    secateur: () =>
        L('M26 31 Q12 40 10 56', 8) +
        L('M26 31 Q12 40 10 56', 4.4, '#d8432f') +
        L('M36 33 Q34 46 26 57', 8) +
        L('M36 33 Q34 46 26 57', 4.4, '#d8432f') +
        P('M27 33 L50 7 Q59 13 53 24 Q46 33 36 36Z', '#dfe7ec', 2.2) +
        P('M36 34 Q26 32 26 22 Q27 11 37 7 Q34 18 40 26Z', '#b4c1ca', 2.2) +
        C(33, 31, 3.6, '#f2c14e', 1.8) +
        HL(49, 16, 1.6, 5, 38, 0.8),
    lune: () => P('M40 8 C22 10 13 25 17 40 C21 54 38 61 52 51 C36 51 27 36 31 23 C33 16 36 12 40 8Z', '#ffe9a0', 2.2) + F('M17 40 C21 54 38 61 52 51 C38 54 25 48 17 40Z', '#e0b440', 0.55) + star(48, 20, 7, '#fffbe8') + star(54, 35, 4, '#fffbe8'),
    couronne: () =>
        P('M10 48 L6 18 L20 30 L32 10 L44 30 L58 18 L54 48Z', '#ffd23f', 2.3) +
        F('M34 13 L44 30 L58 18 L54 48 L38 48Z', '#e0a010', 0.45) +
        P('M10 48 L54 48 L53 56 L11 56Z', '#f2b01e', 2.2) +
        C(32, 38, 4, '#e8364b', 1.7) +
        C(19, 40, 2.6, '#4fb3f6', 1.5) +
        C(45, 40, 2.6, '#4fb3f6', 1.5) +
        HL(17, 34, 1.8, 5, -14, 0.6),
    balance: () =>
        FE(32, 58, 22, 3, '#000', 0.18) +
        P('M8 22 Q32 30 56 22 Q52 34 32 34 Q12 34 8 22Z', '#cfd8de', 2.2) +
        P('M27 33 L37 33 L38 40 L26 40Z', '#9fadb6', 2) +
        P('M15 57 Q14 39 32 39 Q50 39 49 57Z', '#d8432f', 2.2) +
        C(32, 50, 7.4, '#fffbe8', 2) +
        L('M32 50 L36 45.5', 2) +
        `<g transform="translate(18 0) scale(.44)">${giantArt({ cut: true, age: 2 })}</g>` +
        HL(20, 47, 1.6, 4, 24, 0.5),
};

// les trois fleurs du deuxième jour : la couleur annonce le tempérament
const PETALS = { gourmand: '#ffb12e', dur: '#f6dc6a', sobre: '#fff0a8', calme: '#ffd98f', capricieux: '#ff9a4a' };
const bloom = (x, y, s, k) =>
    `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">` +
    vineLeaf(-13, 15, 0.9, -40, G) +
    vineLeaf(13, 15, 0.9, 40, GL) +
    [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a})">${P('M0 0 C-9 -5 -9 -17 0 -23 C9 -17 9 -5 0 0Z', PETALS[k] || '#ffc93a', 2 / s)}${L('M0 -4 L0 -15', 1 / s, '#c9781a')}</g>`).join('') +
    C(0, 0, 5, '#e87a1c', 1.8 / s) +
    `</g>`;
export const giantFlower = k => svg(bloom(32, 30, 1.05, k), '0 0 64 64', 'giant');
export const giantFlowers = list => svg(list.map((k, i) => bloom([15, 49, 32][i], [30, 27, 45][i], 0.52, k)).join(''), '0 0 64 64', 'giant');
