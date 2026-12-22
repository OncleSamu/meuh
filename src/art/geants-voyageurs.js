// Les voyageurs : ananas, patate douce, manioc, taro et gingembre sur l'île ; lotus, bambou et shiitake dans les rizières.
// Chacun garde l'allure de sa plante ; coupé, on garde ce qui se mange.
import { C, E, F, FC, FE, L, P } from './kit.js';
import { RANK_SKIN, glitter, mix, n1, parasol, slug, smooth, straw } from './geants-kit.js';
import { bigLeaf } from './geants-choux.js';

const at = (x, y, rot, art, s = 1) =>
    `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)})${s === 1 ? '' : ` scale(${n1(s * 100) / 100})`}">${art}</g>`;
const rad = a => (a * Math.PI) / 180;
const TS = [0, 0.03, 0.09, 0.18, 0.3, 0.42, 0.54, 0.66, 0.77, 0.87, 0.94, 0.98, 1];
const line = q => `M${n1(q[0][0])} ${n1(q[0][1])} ${smooth(q)}`;
const closed = (p, q) => `${line(p)} L${n1(q[0][0])} ${n1(q[0][1])} ${smooth(q)}Z`;

// un corps lisse, du haut (t = 0) au bas (t = 1), ombré à droite ; end : ce qu'il en reste
function body(rw, rh, half, [hi, lo], { bend = () => 0, end = 1, detail = () => '', flesh } = {}) {
    const y = t => rh * (2 * t - 1),
        ts = TS.map(t => t * end);
    const pt = (t, s) => [rw * (bend(t) + half(t) * s), y(t)];
    const side = s => ts.map(t => pt(t, s));
    const band = (a, b) => closed(side(a), side(b).reverse());
    const shape = band(-1, 1);
    const cut =
        end < 1
            ? E(n1(pt(end, 0)[0]), n1(y(end)), n1(rw * half(end)), n1(rw * half(end) * 0.36), flesh[0], 0, 2) +
              FE(n1(pt(end, 0)[0]), n1(y(end)), n1(rw * half(end) * 0.6), n1(rw * half(end) * 0.2), flesh[1], 1)
            : '';
    return P(shape, hi, 0) + F(band(0.34, 1), lo, 0.4) + F(band(0.7, 1), lo, 0.55) + detail({ pt, side, y, end }) + P(shape, 'none', 2.2) + cut;
}
// ce qu'on voit d'une part ôtée
const bite = (x, y, a, b, flesh, inside = '') =>
    E(n1(x), n1(y), n1(a), n1(b), flesh[0], 0, 2.1) + FE(n1(x), n1(y), n1(a * 0.72), n1(b * 0.72), flesh[1], 1) + inside;
// une longue lame qui s'arque vers l'extérieur
const blade = (x, y, l, b, rot, col, sag = 0.3) => {
    const s = Math.sign(rot) || 1,
        tx = Math.sin(rad(rot)) * l,
        ty = -Math.cos(rad(rot)) * l + Math.abs(Math.sin(rad(rot))) * l * sag,
        mx = tx * 0.42,
        my = ty * 0.5 - l * 0.2 * Math.abs(Math.sin(rad(rot)));
    return (
        P(
            `M${n1(x - b)} ${n1(y)} Q${n1(x + mx - b * s)} ${n1(y + my - b)} ${n1(x + tx)} ${n1(y + ty)} Q${n1(x + mx + b * 0.8 * s)} ${n1(y + my + b * 1.5)} ${n1(x + b)} ${n1(y)}Z`,
            col,
            1.9,
        ) + L(`M${n1(x)} ${n1(y - b * 0.4)} Q${n1(x + mx)} ${n1(y + my + b * 0.2)} ${n1(x + tx * 0.84)} ${n1(y + ty * 0.86)}`, 1.1, mix(col, '#f4fbdc', 0.5))
    );
};
const petal = (l, b, col, rot) =>
    at(
        0,
        0,
        rot,
        P(
            `M0 0 C${n1(-b * 1.3)} ${n1(-l * 0.4)} ${n1(-b * 0.9)} ${n1(-l * 0.82)} 0 ${n1(-l)} C${n1(b * 0.9)} ${n1(-l * 0.82)} ${n1(b * 1.3)} ${n1(-l * 0.4)} 0 0Z`,
            col,
            1.9,
        ) + L(`M0 ${n1(-l * 0.3)} L0 ${n1(-l * 0.74)}`, 1.1, mix(col, '#ffffff', 0.5)),
    );

// ---------------- ce qui se mange, centré en 0,0 ----------------
const EDIBLE = {
    pineapple(rw, rh, skin, { eaten, flesh, green }) {
        const half = t => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 2.6)), 0.5) * (0.94 + 0.08 * t);
        const [hi, lo] = green;
        let out = '';
        // la couronne
        for (const [i, a] of [-52, 52, -34, 34, -17, 18, 0].entries())
            out += blade(a * rw * 0.004, -rh * 0.88, rh * (0.78 + 0.05 * i), rw * 0.15, a, i % 2 ? hi : lo, 0.22);
        out += body(rw, rh, half, skin, {
            detail: ({ side }) => {
                // les écailles : deux séries de courbes qui se croisent
                const big = rw > 26,
                    n = big ? 7 : 5,
                    col = mix(skin[1], '#3a2618', 0.3);
                const diag = [];
                for (let i = -n; i <= n; i++)
                    for (const d of [-1, 1]) {
                        const q = [];
                        for (let k = 0; k <= 14; k++) {
                            const t = 0.03 + (0.94 * k) / 14,
                                u = i / (n * 0.62) + d * (t - 0.5) * 1.5;
                            if (Math.abs(u) < 1) q.push([rw * half(t) * Math.sin(u * 1.5), rh * (2 * t - 1)]);
                        }
                        if (q.length > 2) diag.push(line(q));
                    }
                let eyes = '';
                if (big)
                    for (let r = 0; r < 6; r++)
                        for (let k = -2; k <= 2; k++) {
                            const t = 0.17 + r * 0.135,
                                u = (k + (r % 2 ? 0.5 : 0)) * 0.42;
                            if (Math.abs(u) < 0.9)
                                eyes += FE(
                                    n1(rw * half(t) * Math.sin(u * 1.5)),
                                    n1(rh * (2 * t - 1)),
                                    n1(rw * 0.035),
                                    n1(rw * 0.05),
                                    mix(skin[1], '#3a2618', 0.45),
                                    0.8,
                                );
                        }
                return L(diag.join(' '), 1.1 + rw * 0.016, col) + eyes + L(line(side(-0.72).slice(3, 7)), 1.6 + rw * 0.06, 'rgba(255,255,255,.42)');
            },
        });
        if (eaten)
            out += bite(
                rw * 0.08,
                rh * 0.12,
                rw * (0.36 + eaten * 0.34),
                rh * (0.34 + eaten * 0.34),
                flesh,
                L(
                    [0, 60, 120, 180, 240, 300]
                        .map(
                            a =>
                                `M${n1(rw * 0.08 + Math.sin(rad(a)) * rw * 0.16)} ${n1(rh * 0.12 - Math.cos(rad(a)) * rh * 0.15)} L${n1(rw * 0.08 + Math.sin(rad(a)) * rw * 0.34)} ${n1(rh * 0.12 - Math.cos(rad(a)) * rh * 0.32)}`,
                        )
                        .join(' '),
                    1.2,
                    flesh[0],
                ) + FE(n1(rw * 0.08), n1(rh * 0.12), n1(rw * 0.13), n1(rh * 0.12), '#fff6c8', 1),
            );
        return out;
    },
    sweetPotato: (rw, rh, skin, { eaten, flesh }) =>
        body(rw, rh, t => 0.98 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.84))), 0.72), skin, {
            end: 1 - eaten * 0.55,
            flesh,
            bend: t => 0.22 * Math.sin(Math.PI * t) - 0.1,
            detail: ({ pt, end }) =>
                L(
                    [
                        [0.2, -0.5, 0.1],
                        [0.36, 0.1, 0.62],
                        [0.55, -0.62, -0.08],
                        [0.72, 0, 0.5],
                    ]
                        .filter(([t]) => t < end - 0.06)
                        .map(([t, a, b]) => {
                            const p = pt(t, a),
                                q = pt(t + 0.01, b);
                            return `M${n1(p[0])} ${n1(p[1])} Q${n1((p[0] + q[0]) / 2)} ${n1(p[1] + rw * 0.12)} ${n1(q[0])} ${n1(q[1])}`;
                        })
                        .join(' '),
                    1.3 + rw * 0.02,
                    mix(skin[1], '#3a2618', 0.25),
                ) + L(line([0.2, 0.28, 0.38].map(t => pt(t, -0.62))), 1.6 + rw * 0.08, 'rgba(255,255,255,.42)'),
        }),
    cassava: (rw, rh, skin, { eaten, flesh }) =>
        body(rw, rh, t => Math.pow(Math.min(1, t / 0.05), 0.5) * (1 - 0.28 * t) * Math.pow(Math.max(0, 1 - Math.pow(t, 9)), 0.6), skin, {
            end: 1 - eaten * 0.55,
            flesh,
            bend: t => 0.3 * Math.sin(Math.PI * t) - 0.12,
            detail: ({ pt, end }) => {
                // l'écorce : des anneaux et des fentes
                const ring = [0.1, 0.24, 0.4, 0.55, 0.7, 0.84]
                    .filter(t => t < end - 0.05)
                    .map((t, i) => {
                        const p = pt(t, i % 2 ? -0.98 : -0.3),
                            q = pt(t, i % 2 ? 0.35 : 0.98);
                        return `M${n1(p[0])} ${n1(p[1])} Q${n1((p[0] + q[0]) / 2)} ${n1(p[1] + rw * 0.3)} ${n1(q[0])} ${n1(q[1])}`;
                    });
                const crack = [
                    [0.16, -0.4],
                    [0.32, 0.3],
                    [0.48, -0.5],
                    [0.62, 0.1],
                ]
                    .filter(([t]) => t < end - 0.12)
                    .map(([t, s]) => `${line([pt(t, s), pt(t + 0.05, s + 0.08), pt(t + 0.09, s)])}`);
                return L(ring.join(' '), 1.3 + rw * 0.03, mix(skin[1], '#3a2618', 0.4)) + L(crack.join(' '), 1.2 + rw * 0.03, mix(skin[0], '#ffffff', 0.32));
            },
        }),
    taro(rw, rh, skin, { eaten, flesh }) {
        const half = t => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1.06) / 1.06, 2.2)), 0.5);
        let out = body(rw, rh, half, skin, {
            detail: ({ pt }) => {
                const rings = [0.16, 0.29, 0.43, 0.57, 0.71, 0.84].map(t => {
                    const p = pt(t, -1),
                        q = pt(t, 1);
                    return `M${n1(p[0])} ${n1(p[1])} Q0 ${n1(p[1] + rh * 0.24)} ${n1(q[0])} ${n1(q[1])}`;
                });
                const hair = Array.from({ length: 14 }, (_, i) => {
                    const p = pt(0.24 + ((i * 0.618) % 1) * 0.6, ((i * 0.37) % 1) * 1.7 - 0.85);
                    return `M${n1(p[0])} ${n1(p[1])} l${n1(rw * 0.04)} ${n1(rh * 0.09)}`;
                });
                return L(rings.join(' '), 1.5 + rw * 0.025, mix(skin[1], '#3a2618', 0.42)) + L(hair.join(' '), 1.1 + rw * 0.012, mix(skin[0], '#ffffff', 0.28));
            },
        });
        if (eaten)
            out += bite(
                rw * 0.08,
                rh * 0.08,
                rw * (0.4 + eaten * 0.36),
                rh * (0.4 + eaten * 0.36),
                flesh,
                Array.from({ length: 12 }, (_, i) =>
                    FC(
                        n1(rw * 0.08 + Math.sin(i * 2.4) * rw * 0.13 * Math.sqrt(i)),
                        n1(rh * 0.08 - Math.cos(i * 2.4) * rh * 0.13 * Math.sqrt(i)),
                        n1(0.8 + rw * 0.025),
                        '#a878c4',
                    ),
                ).join(''),
            );
        return out + FE(n1(-rw * 0.5), n1(-rh * 0.42), n1(rw * 0.09), n1(rh * 0.18), '#fff', 0.35, 30);
    },
    ginger(rw, rh, skin, { eaten, flesh }) {
        // des bosses soudées : on trace tous les contours, puis tous les remplissages
        const all = [
            [-0.62, 0.3, 0.36, 0.5, -24],
            [0.06, 0.34, 0.5, 0.52, 0],
            [-0.24, -0.3, 0.27, 0.62, -10],
            [0.34, -0.36, 0.25, 0.56, 16],
            [0.7, 0.24, 0.32, 0.42, 38],
            [-0.8, -0.16, 0.2, 0.38, -34],
        ].slice(0, eaten ? 4 : 6);
        const el = (o, sw) =>
            all
                .map(
                    ([x, y, a, b, r]) =>
                        `<ellipse cx="0" cy="0" rx="${n1(a * rw + sw)}" ry="${n1(b * rh + sw)}" transform="translate(${n1(x * rw)} ${n1(y * rh)}) rotate(${r})" fill="${o}"/>`,
                )
                .join('');
        const shade = all
            .map(([x, y, a, b, r]) => FE(n1((x + a * 0.34) * rw), n1((y + b * 0.22) * rh), n1(a * rw * 0.56), n1(b * rh * 0.66), skin[1], 0.4, r))
            .join('');
        const ring = all
            .map(([x, y, a, b, r]) =>
                at(
                    x * rw,
                    y * rh,
                    r,
                    L(
                        [-0.46, 0.06]
                            .map(t => `M${n1(-a * rw * 0.78)} ${n1(b * rh * t)} Q0 ${n1(b * rh * (t + 0.24))} ${n1(a * rw * 0.78)} ${n1(b * rh * t)}`)
                            .join(' '),
                        1.2 + rw * 0.014,
                        mix(skin[1], '#3a2618', 0.22),
                    ),
                ),
            )
            .join('');
        const knob = all
            .slice(2, 4)
            .map(([x, y, a, b, r]) => at(x * rw, y * rh, r, FE(0, n1(-b * rh * 0.72), n1(a * rw * 0.5), n1(b * rh * 0.16), mix(skin[0], '#e8788a', 0.5), 0.9)))
            .join('');
        return (
            el('#3a2618', 1.1) +
            el(skin[0], -1.1) +
            shade +
            ring +
            knob +
            (eaten
                ? E(n1(rw * 0.5), n1(rh * 0.36), n1(rw * 0.22), n1(rh * 0.42), flesh[0], 12, 2.1) +
                  FE(n1(rw * 0.5), n1(rh * 0.36), n1(rw * 0.13), n1(rh * 0.27), flesh[1], 1, 12)
                : '') +
            FE(n1(-rw * 0.3), n1(-rh * 0.44), n1(rw * 0.05), n1(rh * 0.15), '#fff', 0.5, -8)
        );
    },
    lotus(rw, rh, skin, { eaten, flesh }) {
        // trois tronçons, et la tranche trouée au bout
        const seg = (x, a, b, c) =>
            P(
                `M${n1(x - a * 0.8)} ${n1(-b * 0.5)} C${n1(x - a * 0.5)} ${n1(-b * 1.1)} ${n1(x + a * 0.5)} ${n1(-b * 1.1)} ${n1(x + a * 0.8)} ${n1(-b * 0.5)} Q${n1(x + a * 1.02)} 0 ${n1(x + a * 0.8)} ${n1(b * 0.5)} C${n1(x + a * 0.5)} ${n1(b * 1.1)} ${n1(x - a * 0.5)} ${n1(b * 1.1)} ${n1(x - a * 0.8)} ${n1(b * 0.5)} Q${n1(x - a * 1.02)} 0 ${n1(x - a * 0.8)} ${n1(-b * 0.5)}Z`,
                c,
                2.2,
            ) +
            F(
                `M${n1(x - a * 0.8)} ${n1(b * 0.36)} Q${n1(x)} ${n1(b * 0.72)} ${n1(x + a * 0.8)} ${n1(b * 0.36)} L${n1(x + a * 0.76)} ${n1(b * 0.5)} C${n1(x + a * 0.5)} ${n1(b * 1.02)} ${n1(x - a * 0.5)} ${n1(b * 1.02)} ${n1(x - a * 0.76)} ${n1(b * 0.5)}Z`,
                skin[1],
                0.6,
            ) +
            FE(n1(x - a * 0.2), n1(-b * 0.5), n1(a * 0.34), n1(b * 0.12), '#fff', 0.5);
        const n = eaten > 0.75 ? 1 : eaten ? 2 : 3;
        const parts = [
            [-0.66, 0.36, 0.62],
            [-0.06, 0.4, 0.78],
            [0.52, 0.36, 0.9],
        ].slice(0, n);
        let out =
            parts.map(([x, a, b]) => seg(x * rw, a * rw, b * rh, skin[0])).join('') +
            parts
                .slice(1)
                .map(([x, a, b]) =>
                    L(
                        `M${n1((x - a * 0.88) * rw)} ${n1(-b * rh * 0.5)} Q${n1((x - a * 0.72) * rw)} 0 ${n1((x - a * 0.88) * rw)} ${n1(b * rh * 0.5)}`,
                        1.5 + rw * 0.02,
                        mix(skin[1], '#3a2618', 0.45),
                    ),
                )
                .join('');
        const [x, a, b] = parts[n - 1],
            fx = (x + a * 0.76) * rw,
            fa = rh * b * 0.56,
            fb = rh * b * 0.8;
        out +=
            E(n1(fx), 0, n1(fa), n1(fb), flesh[1], 0, 2.1) +
            FC(n1(fx), 0, n1(fa * 0.16), '#8a6448') +
            [0, 51, 103, 154, 206, 257, 309]
                .map(d => FE(n1(fx + Math.sin(rad(d)) * fa * 0.58), n1(-Math.cos(rad(d)) * fb * 0.58), n1(fa * 0.15), n1(fb * 0.17), '#8a6448', 1, d))
                .join('');
        return out;
    },
    bambooShoot(rw, rh, skin, { eaten, flesh, green }) {
        const half = t => (0.1 + 0.9 * Math.pow(t, 0.72)) * (t > 0.94 ? 1 - (t - 0.94) * 1.6 : 1);
        const from = eaten * 0.5,
            y = t => rh * (2 * t - 1),
            X = (t, s) => rw * half(t) * s;
        const down = (a, s) => [a, a + (1 - a) * 0.25, a + (1 - a) * 0.5, a + (1 - a) * 0.75, 0.96, 1].map(t => [X(t, s), y(t)]);
        let out = P(closed([[X(from, -1), y(from)], ...down(from, -1)], [...down(from, 1).reverse(), [X(from, 1), y(from)]]), eaten ? skin[0] : green[0], 2.2);
        // les gaines se recouvrent, de la pointe vers le pied
        [0.12, 0.33, 0.55, 0.76].forEach((t, i) => {
            if (t < from + 0.04) return;
            const s = i % 2 ? 1 : -1,
                e = Math.min(1, t + 0.17);
            const c = mix(skin[0], skin[1], i % 2 ? 0.42 : 0.04);
            const [l, r] = [down(e, -1), down(e, 1).reverse()];
            const tip = [X(t, s * 0.3), y(t) - rh * 0.05];
            const last = r[r.length - 1];
            out += P(
                `${line(l)} L${n1(r[0][0])} ${n1(r[0][1])} ${smooth(r)} Q${n1((last[0] + tip[0]) / 2)} ${n1(last[1] - rh * 0.02)} ${n1(tip[0])} ${n1(tip[1])} Q${n1((l[0][0] + tip[0]) / 2)} ${n1(l[0][1] - rh * 0.02)} ${n1(l[0][0])} ${n1(l[0][1])}Z`,
                c,
                2,
            );
            out += P(
                `M${n1(tip[0] - rw * 0.05)} ${n1(tip[1] + rh * 0.03)} Q${n1(tip[0] + s * rw * 0.02)} ${n1(tip[1] - rh * 0.05)} ${n1(tip[0] + s * rw * 0.12)} ${n1(tip[1] - rh * 0.13)} Q${n1(tip[0] + s * rw * 0.1)} ${n1(tip[1])} ${n1(tip[0] + rw * 0.06)} ${n1(tip[1] + rh * 0.04)}Z`,
                green[1],
                1.6,
            );
            out += L(
                [-0.6, -0.2, 0.2, 0.6]
                    .map(u => `M${n1(X(e, u) * 0.94)} ${n1(y(e) + rh * 0.05)} L${n1(X(Math.min(1, e + 0.09), u))} ${n1(y(Math.min(1, e + 0.09)))}`)
                    .join(' '),
                1.1 + rw * 0.012,
                mix(skin[1], '#3a2618', 0.28),
            );
        });
        const shade = [0.3, 0.5, 0.7, 0.9, 1].filter(t => t > from);
        out += F(
            closed(
                shade.map(t => [X(t, 0.52), y(t)]),
                shade.map(t => [X(t, 0.97), y(t)]).reverse(),
            ),
            skin[1],
            0.4,
        );
        if (eaten)
            out +=
                E(0, n1(y(from)), n1(X(from, 1)), n1(X(from, 1) * 0.36), flesh[0], 0, 2.1) +
                E(0, n1(y(from)), n1(X(from, 1) * 0.62), n1(X(from, 1) * 0.21), flesh[1], 0, 1.3);
        return out;
    },
    shiitake(rw, rh, skin, { eaten, flesh }) {
        const sw = rw * 0.3;
        let out =
            P(
                `M${n1(-sw)} ${n1(-rh * 0.05)} C${n1(-sw * 0.8)} ${n1(rh * 0.4)} ${n1(-sw * 1.1)} ${n1(rh * 0.8)} ${n1(-sw * 1.05)} ${n1(rh * 0.94)} Q0 ${n1(rh * 1.08)} ${n1(sw * 1.05)} ${n1(rh * 0.94)} C${n1(sw * 1.1)} ${n1(rh * 0.8)} ${n1(sw * 0.8)} ${n1(rh * 0.4)} ${n1(sw)} ${n1(-rh * 0.05)}Z`,
                '#f6ead0',
                2.2,
            ) +
            F(
                `M${n1(sw * 0.3)} 0 C${n1(sw * 0.3)} ${n1(rh * 0.4)} ${n1(sw * 0.5)} ${n1(rh * 0.8)} ${n1(sw * 0.3)} ${n1(rh)} Q${n1(sw * 0.8)} ${n1(rh)} ${n1(sw)} ${n1(rh * 0.92)} C${n1(sw)} ${n1(rh * 0.7)} ${n1(sw * 0.8)} ${n1(rh * 0.4)} ${n1(sw * 0.94)} 0Z`,
                '#cbb48c',
                0.6,
            );
        // les lames, puis le chapeau
        out +=
            E(0, n1(rh * 0.06), n1(rw * 0.9), n1(rh * 0.24), '#f2e2c0', 0, 2) +
            L(
                [-0.76, -0.52, -0.28, 0, 0.28, 0.52, 0.76]
                    .map(s => `M${n1(rw * s * 0.4)} ${n1(rh * 0.1)} L${n1(rw * s * 0.94)} ${n1(rh * (0.27 - Math.abs(s) * 0.12))}`)
                    .join(' '),
                1.2,
                '#c4a878',
            );
        const cap = `M${n1(-rw)} ${n1(rh * 0.06)} C${n1(-rw * 1.06)} ${n1(-rh * 0.5)} ${n1(-rw * 0.56)} ${n1(-rh)} 0 ${n1(-rh)} C${n1(rw * 0.56)} ${n1(-rh)} ${n1(rw * 1.06)} ${n1(-rh * 0.5)} ${n1(rw)} ${n1(rh * 0.06)} C${n1(rw * 0.86)} ${n1(rh * 0.2)} ${n1(rw * 0.5)} ${n1(rh * 0.07)} 0 ${n1(rh * 0.07)} C${n1(-rw * 0.5)} ${n1(rh * 0.07)} ${n1(-rw * 0.86)} ${n1(rh * 0.2)} ${n1(-rw)} ${n1(rh * 0.06)}Z`;
        out +=
            P(cap, skin[0], 2.2) +
            F(
                `M${n1(rw * 0.3)} ${n1(-rh * 0.94)} C${n1(rw * 0.76)} ${n1(-rh * 0.6)} ${n1(rw * 0.74)} ${n1(-rh * 0.1)} ${n1(rw * 0.5)} ${n1(rh * 0.08)} Q${n1(rw * 0.9)} ${n1(rh * 0.16)} ${n1(rw * 0.98)} ${n1(rh * 0.04)} C${n1(rw * 1.02)} ${n1(-rh * 0.44)} ${n1(rw * 0.66)} ${n1(-rh * 0.9)} ${n1(rw * 0.3)} ${n1(-rh * 0.94)}Z`,
                skin[1],
                0.6,
            );
        // les craquelures claires, en étoile
        const crack = (x, y, s, r) =>
            at(
                x,
                y,
                r,
                P(
                    `M0 ${n1(-s)} L${n1(s * 0.24)} ${n1(-s * 0.2)} L${n1(s * 1.1)} ${n1(s * 0.06)} L${n1(s * 0.24)} ${n1(s * 0.26)} L${n1(s * 0.06)} ${n1(s * 0.9)} L${n1(-s * 0.26)} ${n1(s * 0.22)} L${n1(-s * 1.06)} ${n1(-s * 0.06)} L${n1(-s * 0.24)} ${n1(-s * 0.24)}Z`,
                    '#f4e6c8',
                    0,
                ),
            );
        out +=
            crack(-rw * 0.06, -rh * 0.56, rw * 0.23, 8) +
            crack(-rw * 0.56, -rh * 0.26, rw * 0.17, -24) +
            crack(rw * 0.5, -rh * 0.32, rw * 0.18, 26) +
            crack(-rw * 0.08, -rh * 0.12, rw * 0.15, 40);
        out += FE(n1(-rw * 0.46), n1(-rh * 0.64), n1(rw * 0.15), n1(rh * 0.07), '#fff', 0.38, -34);
        if (eaten)
            out +=
                P(
                    `M${n1(rw * 0.1)} ${n1(-rh * 0.99)} C${n1(rw * 0.6)} ${n1(-rh)} ${n1(rw * 1.06)} ${n1(-rh * 0.5)} ${n1(rw)} ${n1(rh * 0.06)} Q${n1(rw * 0.7)} ${n1(rh * 0.18)} ${n1(rw * 0.24)} ${n1(rh * 0.08)} Q${n1(rw * 0.34)} ${n1(-rh * 0.5)} ${n1(rw * 0.1)} ${n1(-rh * 0.99)}Z`,
                    flesh[0],
                    2.1,
                ) +
                F(
                    `M${n1(rw * 0.3)} ${n1(-rh * 0.8)} C${n1(rw * 0.64)} ${n1(-rh * 0.76)} ${n1(rw * 0.88)} ${n1(-rh * 0.4)} ${n1(rw * 0.86)} ${n1(-rh * 0.04)} Q${n1(rw * 0.6)} ${n1(rh * 0.04)} ${n1(rw * 0.38)} ${n1(-rh * 0.02)} Q${n1(rw * 0.46)} ${n1(-rh * 0.4)} ${n1(rw * 0.3)} ${n1(-rh * 0.8)}Z`,
                    flesh[1],
                    1,
                );
        return out;
    },
};

// rw, rh : la taille dans sa place ; sink : ce qui reste sous terre ; rot : couché ; cut : la taille et l'angle une fois coupé
export const TRAVELS = {
    pineapple: {
        rw: 0.235,
        rh: 0.29,
        sink: 0.04,
        rot: 0,
        cut: [0.27, 0.32, 0],
        leaf: ['#5cae5a', '#338244'],
        skin: [
            ['#b4cc5c', '#7c9c3c'],
            ['#ffc83a', '#e08a18'],
            ['#f8a828', '#bc6410'],
        ],
        flesh: ['#ffe27a', '#fff0a8'],
    },
    sweetPotato: {
        rw: 0.2,
        rh: 0.42,
        sink: 0.2,
        rot: 84,
        cut: [0.23, 0.45, 66],
        leaf: ['#5cb44a', '#38883a'],
        skin: [
            ['#e8a48c', '#c0705c'],
            ['#d8603e', '#a03a26'],
            ['#c04a34', '#7e2620'],
        ],
        flesh: ['#ffb04a', '#ff8c28'],
    },
    cassava: {
        rw: 0.13,
        rh: 0.42,
        sink: 0.25,
        rot: 80,
        cut: [0.15, 0.46, 58],
        leaf: ['#56aa48', '#327c38'],
        skin: [
            ['#b48a5c', '#8a6038'],
            ['#b07a4c', '#7a4c2a'],
            ['#945c36', '#5c361c'],
        ],
        flesh: ['#f4c8c0', '#fffdf4'],
    },
    taro: {
        rw: 0.27,
        rh: 0.25,
        sink: 0.16,
        rot: 0,
        cut: [0.36, 0.35, 0],
        leaf: ['#52b050', '#2c7e3e'],
        skin: [
            ['#b89070', '#8a6448'],
            ['#8a5e42', '#5c3a26'],
            ['#724a34', '#46291a'],
        ],
        flesh: ['#e8d8f0', '#faf4fc'],
    },
    ginger: {
        rw: 0.38,
        rh: 0.2,
        sink: 0.16,
        rot: 0,
        cut: [0.42, 0.32, 0],
        leaf: ['#5cb04a', '#36843a'],
        skin: [
            ['#f0dca0', '#ccb06c'],
            ['#e4bc70', '#b88a40'],
            ['#d2a054', '#96682a'],
        ],
        flesh: ['#ffe88a', '#fff4bc'],
    },
    lotus: {
        rw: 0.38,
        rh: 0.12,
        sink: 0.34,
        rot: 0,
        cut: [0.4, 0.21, -8],
        leaf: ['#5ab46a', '#33844e'],
        skin: [
            ['#f6ecd4', '#d8c8a4'],
            ['#ecd8b4', '#c4a67a'],
            ['#dcc094', '#a88456'],
        ],
        flesh: ['#fff8e6', '#fdf2da'],
        bloom: ['#ffb4d0', '#f078a8'],
    },
    bambooShoot: {
        rw: 0.25,
        rh: 0.42,
        sink: 0.05,
        rot: 0,
        cut: [0.27, 0.43, 0],
        leaf: ['#8ccc54', '#54983a'],
        skin: [
            ['#d8b880', '#a88450'],
            ['#b4804a', '#7e5028'],
            ['#9a6434', '#603818'],
        ],
        flesh: ['#f4ecc0', '#fffbe6'],
    },
    shiitake: {
        rw: 0.36,
        rh: 0.3,
        sink: 0.12,
        rot: 0,
        cut: [0.42, 0.4, 0],
        leaf: ['#74b45a', '#4a8840'],
        skin: [
            ['#c89a6c', '#987048'],
            ['#8c5632', '#5a321a'],
            ['#6e3e24', '#402010'],
        ],
        flesh: ['#f0deb8', '#fffaea'],
    },
};

/** Un voyageur ; mêmes réglages que les autres Géants. */
export function travelArt({ sp, w = 1, h = 1, fill = 1, age = 1, sign = '', tool = '', rank = 0, cut = false, eaten = 0 }) {
    const W = w * 64,
        H = h * 64,
        S = TRAVELS[sp],
        big = Math.min(w, h),
        u = Math.min(W, H),
        base = H - 7,
        cx = W / 2;
    const dull = c => (sign === 'soleil' ? mix(c, '#cdb48c', 0.42) : c);
    const skin = (rank ? RANK_SKIN[rank] : S.skin[age]).map(dull);
    const tint = c =>
        rank
            ? mix(c, RANK_SKIN[rank][1], 0.75)
            : sign === 'faim'
              ? mix(c, '#efd048', 0.75)
              : sign === 'soif'
                ? mix(c, '#8d8f4a', 0.55)
                : dull(age ? c : mix(c, '#c0e47c', 0.35));
    const [hi, lo] = S.leaf.map(tint);
    const look = { eaten, flesh: S.flesh, green: [hi, lo] };

    if (cut) {
        const [a, b, rot] = S.cut,
            rw = u * a,
            rh = u * b,
            q = rad(rot);
        // la demi-hauteur une fois tourné, pour poser l'aliment sur son ombre
        const tall = Math.abs(Math.cos(q)) * rh * (rot > 40 ? 1.02 : 1) + Math.abs(Math.sin(q)) * rw * (rot > 40 ? 0.5 : 0.12);
        const drop = rot > 40 ? rh * eaten * 0.55 * 2 * Math.cos(q) : 0;
        return (
            FE(n1(cx), n1(base), n1(u * 0.36), n1(3 + big), '#000', 0.22) +
            at(cx - (rot > 40 ? u * eaten * 0.16 : 0), base - tall + 1 + drop, rot, EDIBLE[sp](rw, rh, skin, look)) +
            (rank ? glitter(rank, x => cx + u * 0.38 * x, base - u * 0.36, u * 0.4, u * 0.36) : '')
        );
    }

    const k = 0.46 + 0.54 * fill,
        limp = sign === 'soif',
        many = sign === 'tiges',
        opt = { dry: sign === 'soleil' ? 1 : 0, holes: sign === 'limaces' ? 1 : 0, ruffle: 0.03 };
    const rw = u * S.rw * k,
        rh = u * S.rh * k,
        gy = base - 2 - big,
        ht = (gy - 3) * k * Math.min(1, u / H + 0.2),
        room = Math.min(W / 2 - 4, u * 0.46) * (0.5 + 0.5 * k);
    const flat = S.rot ? rw : rh,
        fy = gy - flat * (1 - S.sink);
    const col = i => (i % 2 ? hi : lo);
    // une feuille tenue par sa tige, qui part du pied
    const held = (a, l, size, fat, i, x0 = 0) => {
        const r = limp ? a * 1.25 + Math.sign(a || 1) * 10 : a,
            s = Math.sin(rad(r)),
            q = Math.min(l, Math.max(size * 0.3, (room - size * 0.62) / 0.8) / Math.max(0.25, Math.abs(s))),
            x = cx + x0 + s * q * 0.8,
            y = gy - Math.cos(rad(r)) * q * 0.62;
        return (
            L(`M${n1(cx + x0)} ${n1(gy)} Q${n1(cx + x0 + s * q * 0.16)} ${n1(y + q * 0.1)} ${n1(x)} ${n1(y)}`, 4.6 + big) +
            L(`M${n1(cx + x0)} ${n1(gy)} Q${n1(cx + x0 + s * q * 0.16)} ${n1(y + q * 0.1)} ${n1(x)} ${n1(y)}`, 2 + big, mix(hi, '#d8f0a0', 0.25)) +
            bigLeaf(x, y, size, size * fat, limp ? Math.sign(a || 1) * Math.min(102, Math.abs(a) * 1.1 + 40) : a * 0.7, col(i), opt)
        );
    };
    const holes = (x, y, r) => (opt.holes ? C(n1(x), n1(y), n1(r), '#5b3719', 1) : '');
    let back = '',
        ivy = '',
        soil = sign === 'humide' ? '#4a2a18' : limp || sign === 'soleil' ? '#9a6a40' : '#6e4326',
        front = '';
    if (sp === 'pineapple') {
        const list = [-70, 70, -50, 50, -30, 30, ...(many ? [-82, 82, -60, 60, -40, 40, -18, 18] : [])];
        back = list
            .map((a, i) => {
                const l = Math.min(ht * 0.78, room / Math.max(0.3, Math.sin(rad(Math.abs(a)))));
                return (
                    blade(cx + a * rw * 0.004, gy, l, rw * 0.27, a, col(i), limp ? 0.62 : 0.3) +
                    holes(cx + Math.sin(rad(a)) * l * 0.5, gy - Math.cos(rad(a)) * l * 0.62 - l * 0.12, 1.2 + big * 0.7)
                );
            })
            .join('');
    } else if (sp === 'sweetPotato') {
        const list = [-76, 76, -50, 50, -26, 26, 0, ...(many ? [-88, 88, -38, 38, -12, 12] : [])];
        back = list.map((a, i) => held(a, ht * (0.72 + 0.12 * (i % 3)), ht * 0.36, 0.42, i)).join('');
    } else if (sp === 'cassava') {
        // une tige ligneuse et des feuilles en main ouverte
        const top = gy - ht * 0.6;
        const trunk =
            L(`M${n1(cx)} ${n1(gy)} L${n1(cx)} ${n1(top)}`, 6 + big * 2) +
            L(`M${n1(cx)} ${n1(gy)} L${n1(cx)} ${n1(top)}`, 3 + big * 2, '#a8784a') +
            L([0.2, 0.42, 0.64, 0.82].map(t => `M${n1(cx - 1.4 - big)} ${n1(gy - ht * 0.6 * t)} l${n1(2.8 + big * 2)} -1.5`).join(' '), 1.3, '#6e4a28');
        const hand = (x, y, l, rot, i) =>
            at(
                x,
                y,
                rot,
                [-96, 96, -62, 62, -30, 30, 0]
                    .map((a, j) =>
                        bigLeaf(0, 0, l * (1 - Math.abs(a) * 0.003), l * 0.15, limp ? a * 0.6 : a, (i + j) % 2 ? hi : lo, {
                            ...opt,
                            rib: 0,
                            holes: j > 3 ? opt.holes : 0,
                        }),
                    )
                    .join(''),
            );
        const list = [
            [-66, 0.62],
            [66, 0.62],
            [-32, 0.8],
            [32, 0.8],
            [0, 0.86],
            ...(many
                ? [
                      [-84, 0.4],
                      [84, 0.4],
                      [-14, 0.6],
                      [16, 0.52],
                  ]
                : []),
        ];
        back =
            trunk +
            list
                .map(([a, q], i) => {
                    const x = cx + Math.sin(rad(a)) * room * 0.5,
                        y = top - Math.cos(rad(a)) * ht * 0.16 * q + ht * 0.03;
                    return (
                        L(`M${n1(cx)} ${n1(top + 2)} L${n1(x)} ${n1(y)}`, 4.4) +
                        L(`M${n1(cx)} ${n1(top + 2)} L${n1(x)} ${n1(y)}`, 2, '#d0604c') +
                        hand(x, y, ht * 0.33, limp ? a + Math.sign(a || 1) * 90 : a * 0.9, i)
                    );
                })
                .join('');
    } else if (sp === 'taro') {
        const list = [-52, 52, -26, 26, 0, ...(many ? [-70, 70, -38, 40, 12] : [])];
        back = list.map((a, i) => held(a, ht * (0.8 + 0.1 * (i > 1) + 0.1 * (i === 4)), ht * 0.44, 0.46, i)).join('');
    } else if (sp === 'ginger') {
        const cane = (a, l, i) => {
            const r = limp ? a * 1.7 : a;
            return at(
                cx + a * room * 0.012,
                gy,
                r,
                L(`M0 0 L0 ${n1(-l)}`, 5 + big) +
                    L(`M0 0 L0 ${n1(-l)}`, 2.4 + big, col(i + 1)) +
                    [0.34, 0.48, 0.62, 0.76, 0.9]
                        .map((t, j) =>
                            bigLeaf(0, -l * t, l * 0.32, l * 0.055, (j % 2 ? 1 : -1) * (limp ? 122 : 62 - j * 5), col(i + j), { ...opt, rib: 0, holes: 0 }),
                        )
                        .join('') +
                    bigLeaf(0, -l * 0.95, l * 0.24, l * 0.05, 4, col(i), { ...opt, rib: 0, holes: 0 }) +
                    holes(-l * 0.14, -l * 0.6, 1.1 + big * 0.5) +
                    holes(l * 0.14, -l * 0.78, 1.1 + big * 0.5),
            );
        };
        back = [
            [-18, 0.76],
            [18, 0.78],
            [-4, 0.9],
            ...(many
                ? [
                      [-27, 0.62],
                      [27, 0.62],
                      [14, 0.86],
                  ]
                : []),
        ]
            .map(([a, l], i) => cane(a, ht * l, i))
            .join('');
        // la fleur rouge du gingembre
        const f = ht * 0.13,
            fx = cx + room * 0.2,
            fyy = gy - ht * 0.62;
        back +=
            L(`M${n1(cx + room * 0.12)} ${n1(gy)} L${n1(fx)} ${n1(fyy)}`, 4.6 + big * 0.6) +
            L(`M${n1(cx + room * 0.12)} ${n1(gy)} L${n1(fx)} ${n1(fyy)}`, 2.2 + big * 0.6, hi) +
            (age && !limp
                ? at(fx, fyy, 0, [-40, 40, -20, 20, 0].map((a, i) => petal(f * (1.2 + i * 0.12), f * 0.32, dull(i % 2 ? '#e8465a' : '#f4707c'), a)).join(''))
                : '');
    } else if (sp === 'lotus') {
        soil = '#6e4326';
        const pad = (a, l, r, i) => {
            const q = limp ? a * 1.2 : a,
                x = cx + Math.sin(rad(q)) * Math.min(l, (room - r * 0.8) / Math.max(0.25, Math.abs(Math.sin(rad(q))))),
                y = gy - Math.cos(rad(q)) * l * (limp ? 0.6 : 1);
            return (
                L(`M${n1(cx + a * 0.1)} ${n1(gy)} Q${n1(cx + (x - cx) * 0.3)} ${n1(y + l * 0.2)} ${n1(x)} ${n1(y)}`, 4.6 + big * 0.6) +
                L(`M${n1(cx + a * 0.1)} ${n1(gy)} Q${n1(cx + (x - cx) * 0.3)} ${n1(y + l * 0.2)} ${n1(x)} ${n1(y)}`, 2.2 + big * 0.6, hi) +
                at(
                    x,
                    y,
                    limp ? Math.sign(a) * 42 : a * 0.18,
                    E(0, 0, n1(r), n1(r * 0.44), opt.dry ? '#b98d5a' : col(i), 0, 2) +
                        (opt.dry ? FE(0, 0, n1(r * 0.76), n1(r * 0.32), col(i), 1) : '') +
                        L(
                            [-70, -35, 0, 35, 70, 140, 220].map(d => `M0 0 L${n1(Math.sin(rad(d)) * r * 0.78)} ${n1(-Math.cos(rad(d)) * r * 0.34)}`).join(' '),
                            1.1 + big * 0.2,
                            mix(col(i), '#f4fbdc', 0.5),
                        ) +
                        holes(-r * 0.4, r * 0.1, 1.2 + big * 0.5) +
                        holes(r * 0.36, -r * 0.14, 1 + big * 0.5),
                )
            );
        };
        back = [
            [-62, 0.6, 0.27],
            [60, 0.66, 0.27],
            [-34, 0.5, 0.22],
            [36, 0.4, 0.22],
            ...(many
                ? [
                      [-76, 0.42, 0.24],
                      [76, 0.44, 0.24],
                      [-16, 0.32, 0.24],
                      [18, 0.36, 0.22],
                  ]
                : []),
        ]
            .map(([a, l, r], i) => pad(a, ht * l, ht * r, i))
            .join('');
        // la grande fleur rose
        const f = ht * (age ? 0.42 : 0.3),
            top = gy - ht * 0.56;
        const [b1, b2] = S.bloom.map(dull);
        const open = age === 0 ? [-16, 16, 0] : limp ? [-104, 104, -78, 78, -40, 40, 0] : [-82, 82, -60, 60, -38, 38, -18, 18, 0];
        back +=
            L(`M${n1(cx)} ${n1(gy)} L${n1(cx)} ${n1(top)}`, 5.4 + big) +
            L(`M${n1(cx)} ${n1(gy)} L${n1(cx)} ${n1(top)}`, 2.8 + big, hi) +
            at(
                cx,
                top,
                0,
                open.map((a, i) => petal(f * (1 - Math.abs(a) * 0.0024), f * 0.2, i % 2 ? b1 : mix(b1, b2, 0.55), a)).join('') +
                    (age ? E(0, n1(-f * 0.12), n1(f * 0.17), n1(f * 0.11), '#ffd23f', 0, 1.7) : ''),
            );
    } else if (sp === 'bambooShoot') {
        const cane = (x, l, lean, i) =>
            at(
                cx + x,
                gy,
                lean,
                L(`M0 0 L0 ${n1(-l)}`, 6 + big) +
                    L(`M0 0 L0 ${n1(-l)}`, 3.2 + big, col(i + 1)) +
                    L([0.25, 0.5, 0.75].map(t => `M${n1(-2 - big * 0.5)} ${n1(-l * t)} L${n1(2 + big * 0.5)} ${n1(-l * t)}`).join(' '), 1.7) +
                    [0.4, 0.55, 0.7, 0.85, 1]
                        .map((t, j) =>
                            bigLeaf(0, -l * t, l * 0.27, l * 0.06, (j % 2 ? 1 : -1) * (limp ? 130 : 58) + (j === 4 ? 40 : 0), col(i + j), {
                                ...opt,
                                rib: 0,
                                holes: 0,
                            }),
                        )
                        .join('') +
                    holes(-l * 0.13, -l * 0.62, 1.1 + big * 0.5) +
                    holes(l * 0.12, -l * 0.8, 1.1 + big * 0.5),
            );
        back =
            cane(-room * 0.6, ht * 0.76, -4, 0) +
            cane(room * 0.62, ht * 0.84, 4, 1) +
            (many
                ? cane(-room * 0.3, ht * 0.86, -7, 1) +
                  cane(room * 0.3, ht * 0.84, 6, 0) +
                  cane(-room * 0.72, ht * 0.5, -5, 0) +
                  cane(room * 0.76, ht * 0.5, 5, 1)
                : '');
    } else {
        // une bûche moussue, du lierre et deux petits frères
        const lw = room * 0.98,
            lh = ht * 0.13 + 2,
            y = gy - lh * 0.4;
        ivy = [-1, 1]
            .map(s =>
                [-14, 22, 58, ...(many ? [-32, 4, 40, 74] : [])]
                    .map((a, i) =>
                        bigLeaf(
                            cx + s * lw * 0.7,
                            y + lh * 0.5,
                            ht * (0.5 - Math.max(0, a) * 0.003),
                            ht * 0.15,
                            s * (limp ? Math.min(92, a + 58) : a),
                            col(i + (s > 0)),
                            opt,
                        ),
                    )
                    .join(''),
            )
            .join('');
        back =
            P(
                `M${n1(cx - lw)} ${n1(y - lh)} L${n1(cx + lw * 0.92)} ${n1(y - lh)} Q${n1(cx + lw * 1.04)} ${n1(y)} ${n1(cx + lw * 0.92)} ${n1(y + lh)} L${n1(cx - lw)} ${n1(y + lh)}Z`,
                limp || opt.dry ? '#a07a50' : '#7e5430',
                2.2,
            ) +
            L(
                [-0.6, -0.1, 0.4].map((x, i) => `M${n1(cx + lw * x)} ${n1(y + lh * (0.2 + (i % 2) * 0.3))} l${n1(lw * 0.3)} 0`).join(' '),
                1.4 + big * 0.3,
                '#573820',
            ) +
            E(n1(cx - lw), n1(y), n1(lh * 0.5), n1(lh), '#e0b880', 0, 2) +
            E(n1(cx - lw), n1(y), n1(lh * 0.24), n1(lh * 0.52), '#c89a60', 0, 1.1);
        for (const [x, s] of [
            [-0.6, 0.32],
            [0.62, 0.28],
        ])
            front += at(cx + lw * x, y - lh * 0.8 - rh * s * 0.7, x * 8, EDIBLE.shiitake(rw * s, rh * s * 0.9, skin, { ...look, eaten: 0 }));
        if (many) front += [-1, 1].map(s => bigLeaf(cx + s * rw * 0.5, gy, ht * 0.26, ht * 0.09, s * 30, col(s > 0 ? 1 : 0), opt)).join('');
    }

    // le lotus vit dans l'eau, les autres sur leur butte ; ce qui pousse sous terre s'y enfonce
    const mw = Math.min(u * 0.46, Math.max(room * 0.8, (S.rot ? rh : rw) * 1.12)),
        mh = 5 + big * 2.4 + (S.sink > 0.15 && sp !== 'lotus' ? flat * 0.66 : 0);
    const mound =
        P(
            `M${n1(cx - mw)} ${n1(base + 2)} Q${n1(cx - mw * 0.6)} ${n1(base - mh)} ${n1(cx)} ${n1(base - mh)} T${n1(cx + mw)} ${n1(base + 2)} Q${n1(cx)} ${n1(base + 5)} ${n1(cx - mw)} ${n1(base + 2)}Z`,
            soil,
            2.1,
        ) +
        [-0.62, -0.16, 0.34, 0.66]
            .map((x, i) => FE(n1(cx + mw * x), n1(base - mh * (0.1 + (i % 2) * 0.2)), n1(1.6 + big), n1(1 + big * 0.3), mix(soil, '#d8a870', 0.4), 0.8))
            .join('');
    const main = at(cx, sp === 'shiitake' ? gy - rh * 0.94 : fy, S.rot, EDIBLE[sp](rw, rh, skin, look));
    let art;
    if (sp === 'lotus') {
        const py = base - 1 - big,
            ph = 5 + big * 4.4;
        const pool =
            E(n1(cx), n1(py - ph * 0.2), n1(room * 1.02), n1(ph), limp || opt.dry ? '#9a6a40' : '#5a3a20', 0, 2.1) +
            FE(n1(cx), n1(py - ph * 0.2), n1(room * (limp ? 0.7 : 0.92)), n1(ph * (limp ? 0.5 : 0.78)), '#5cb8d8', 1) +
            L(
                `M${n1(cx - room * 0.6)} ${n1(py - ph * 0.34)} q${n1(room * 0.12)} -2 ${n1(room * 0.24)} 0 M${n1(cx + room * 0.34)} ${n1(py)} q${n1(room * 0.12)} -2 ${n1(room * 0.24)} 0`,
                1.5,
                '#d4f2fc',
            );
        art = pool + back + at(cx, py - ph * 0.1, -4, EDIBLE.lotus(rw * 0.86, rh * 0.86, skin, look));
    } else if (sp === 'shiitake') art = ivy + back + main + front;
    else art = S.sink > 0.15 ? back + front + main + mound : back + mound + main + front;

    let over = '';
    if (sign === 'humide') over += [-0.9, 0.1, 0.92].map(x => FE(n1(cx + room * 0.8 * x), n1(base + 2), n1(5 + big * 3), 2.4, '#bfe6ff', 0.8)).join('');
    if (sign === 'limaces') over += slug(cx - room * 0.7, base) + (big > 1 ? slug(cx + rw * 0.3, fy - flat * 0.2) : '');
    if (tool === 'paille') over += straw(cx - 5, base + 1, room * 1.7);
    const shade = tool === 'ombrelle' ? parasol(cx + room * 0.4, Math.max(u * 0.3, gy - ht * 0.94), 0.6 + big * 0.36) : '';
    return FE(n1(cx), n1(base + 1), n1(Math.min(W * 0.47, room)), n1(4 + big * 1.6), '#000', 0.24) + shade + art + over;
}
