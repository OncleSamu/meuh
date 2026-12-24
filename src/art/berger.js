// 1.255 : les dessins des sorties du troupeau : le chien en mouvement, le renard, le décor des étapes, les cloches.
// Le chien reprend trait pour trait les couleurs de celui du champ (retouches/icones-ui.js) ; il regarde à droite, comme les bêtes.
import { C, E, F, FC, FE, HL, L, O, P, R, SHADOW, svg, ui } from './kit.js';

const COAT = '#c88442',
    LEG = '#b06e32',
    EAR = '#8a5022',
    HEAD = '#d69450',
    MUZ = '#f6e4cc',
    BELLY = '#f2dcc0';

// une patte : un trait épais, puis sa couleur
const paw = (d, c = LEG) => L(d, 7.4) + L(d, 4, c);
const tail = d => L(d, 6.8) + L(d, 3.2, COAT);
// la tête, posée en x y ; mood : calme, course, aboie, dort
const head = (x, y, mood = 'calme', rot = 0) => {
    const back = mood === 'course';
    return `<g transform="translate(${x} ${y}) rotate(${rot})">${
        // l'oreille du fond
        E(5, back ? -7 : 1, 3.8, 7.4, EAR, back ? 62 : -14, 2) +
        C(0, 0, 9.6, HEAD, 2.3) +
        HL(-2.4, -4.6, 3, 1.6) +
        // le museau
        (mood === 'aboie'
            ? P('M4 1 Q12 -3 15 0 Q16 3 11 4 L15 8 Q10 12 4 8Z', MUZ, 2) + F('M8 4.4 L13.4 7.4 Q10 9.6 7 7Z', '#d8586a')
            : E(7.4, 3.4, 6, 4, MUZ, 0, 2) + (mood === 'course' ? P('M6 6.4 Q9 6.8 11 6 Q11.4 11.4 8.4 11.6 Q5.8 11.4 6 6.4Z', '#f08a94', 1.5) : '')) +
        FE(mood === 'aboie' ? 14 : 12.6, mood === 'aboie' ? -0.6 : 1.4, 2.5, 1.9, O) +
        (mood === 'dort' ? L('M0.6 -1.4 Q2.6 0.6 4.8 -1.2', 1.8) : FC(3, -2.2, 1.8, O) + FC(3.6, -2.9, 0.6, '#fff')) +
        // l'oreille de devant
        (back ? E(-8, -4, 8, 3.9, EAR, 14, 2.1) : E(-7, 3, 4.2, 8, EAR, 12, 2.1))
    }</g>`;
};
const collar = (x, y, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${R(-6, -2.2, 12, 4.6, 1.6, '#dc3434', 1.7) + C(2.6, 4, 2.5, '#f6c838', 1.3)}</g>`;
const body = (rot = 0, y = 38, rx = 15) => `<g transform="rotate(${rot} 30 ${y})">${E(30, y, rx, 9.4, COAT, 0, 2.3) + FE(31, y + 4.4, rx * 0.62, 3.8, BELLY, 0.9) + HL(25, y - 4.6, 5.4, 1.8, -8, 0.4)}</g>`;

const DOG = {
    // debout
    stand: () => SHADOW(30, 57, 19, 2.8) + tail('M17 36 Q9 31 9 23') + paw('M20 44 L20 54') + paw('M39 44 L39 54') + body() + paw('M25 45 L25 55', COAT) + paw('M43 43 L43 55', COAT) + collar(42, 31, 30) + head(45, 22),
    // la course, allongée puis ramassée
    run1: () => SHADOW(31, 58, 22, 2.4) + tail('M17 34 Q9 32 4 27') + paw('M19 40 L9 49') + paw('M42 41 L55 48') + body(-3, 36, 16) + paw('M22 42 L13 52', COAT) + paw('M41 42 L51 52', COAT) + collar(44, 30, 38) + head(49, 23, 'course', 4),
    run2: () => SHADOW(31, 58, 17, 2.8) + tail('M17 34 Q10 28 6 30') + paw('M21 42 L30 51') + paw('M40 42 L31 52') + body(4, 36, 14.4) + paw('M24 43 L34 53', COAT) + paw('M42 42 L36 54', COAT) + collar(43, 31, 34) + head(47, 24, 'course', 8),
    // couché, l'œil sur le troupeau
    lie: () => SHADOW(32, 57, 23, 2.8) + tail('M14 51 Q6 51 5 45') + E(27, 48, 17, 7.8, COAT, 0, 2.3) + FE(28, 52, 11, 3, BELLY, 0.9) + HL(22, 43.6, 6, 1.8, -8, 0.4) + E(16, 51, 7, 5.4, COAT, 0, 2.1) + paw('M38 53 L52 53.6', COAT) + collar(41, 44, 36) + head(45, 37),
    bark: () => SHADOW(30, 57, 19, 2.8) + tail('M17 36 Q12 27 16 20') + paw('M20 44 L17 54') + paw('M39 44 L42 54') + body(-6) + paw('M25 45 L23 55', COAT) + paw('M43 42 L47 54', COAT) + collar(42, 29, 20) + head(45, 20, 'aboie', -12),
    // dans l'eau, seule la tête dépasse
    swim: () => FE(33, 47, 21, 6, '#fff', 0.55) + E(28, 44, 13, 5.6, COAT, 0, 2.2) + collar(41, 41, 24) + head(45, 33, 'calme', -8) + F('M10 45 Q20 41 32 46 Q44 50 58 45 L58 54 Q34 60 10 54Z', '#6cc3ea') + L('M12 46 Q22 42 32 46.6 Q44 50.6 56 46', 1.8, '#e6f7ff'),
};
export const dogPose = id => svg(DOG[id](), '0 0 64 64', 'brg-dogart');

// le renard : bas sur pattes, la queue plus grosse que lui
export const foxArt = () =>
    svg(
        SHADOW(31, 57, 23, 2.6) +
            P('M20 40 C12 28 1 30 2 40 C3 49 13 50 21 46Z', '#e0752c', 2.3) +
            P('M7.6 31.6 C3 33 1.4 37 2.6 42 C5 40.4 9 38 9.6 34Z', '#fff4dd', 1.6) +
            L('M22 46 L19 54', 6.6) +
            L('M22 46 L19 54', 3, '#5e3a1c') +
            L('M38 46 L42 54', 6.6) +
            L('M38 46 L42 54', 3, '#5e3a1c') +
            E(30, 41, 14, 7.6, '#ee8a3c', -4, 2.3) +
            L('M26 46 L27 55', 6.6) +
            L('M26 46 L27 55', 3, '#5e3a1c') +
            L('M41 45 L47 53', 6.6) +
            L('M41 45 L47 53', 3, '#5e3a1c') +
            HL(26, 37, 5, 1.6, -10, 0.45) +
            P('M39 23 L41 12 L48 20Z', '#5e3a1c', 2) +
            P('M35 27 C36 19 46 17 51 23 L62 31.6 Q56 37 48 37 C40 37 35 34 35 27Z', '#ee8a3c', 2.3) +
            P('M35.6 23 L34 10 L43.4 18.4Z', '#ee8a3c', 2.1) +
            F('M37 20 L36 14 L40.6 18.4Z', '#5e3a1c') +
            F('M45 35.4 C47 31 53 29.6 59.6 31.8 Q55 36 48.6 36Z', '#fff4dd') +
            FC(61, 31.4, 2, O) +
            L('M46 26.4 L50 28', 2.4),
        '0 0 64 64',
        'brg-foxart',
    );

// ---------------- le décor, dans son propre cadre : [largeur, hauteur, dessin], posé par son pied ----------------
const straw = '#e8bf5a';
export const PROPS = {
    meule: [
        64,
        56,
        () =>
            SHADOW(32, 49, 27, 4) +
            P('M8 28 C8 14 20 7 34 7 C50 7 58 17 58 29 C58 42 49 49 34 49 C18 49 8 42 8 28Z', straw, 2.5) +
            C(27, 29, 17, '#f4d688', 2.2) +
            L('M27 18 C36 18 38 27 34 33 C30 39 20 37 19 30 C18.4 24 25 22 28 26 C30 29 27 32 25 30.6', 1.8, '#b98a2e') +
            L('M46 14 L52 20 M48 25 L56 27 M48 37 L55 35 M42 45 L47 42', 1.7, '#b98a2e') +
            HL(20, 17, 6, 2, -32, 0.5),
    ],
    arbre: [
        64,
        76,
        () =>
            SHADOW(32, 70, 17, 3.6) +
            P('M27 50 L26 68 Q32 71 38 68 L37 50Z', '#8b5a2b', 2.4) +
            P('M32 6 C42 4 50 11 50 19 C58 22 60 34 53 40 C51 50 40 54 32 51 C23 54 12 50 11 40 C4 34 6 22 14 19 C14 11 22 4 32 6Z', '#5fae46', 2.6) +
            F('M12 38 C17 45 28 46 34 42 C42 46 50 42 54 35 C54 46 44 52 32 50 C22 53 13 48 12 38Z', '#3f8f2e', 0.75) +
            L('M22 22 Q26 18 31 21 M37 30 Q42 26 46 30 M18 34 Q22 31 26 34', 2, '#3f8f2e') +
            HL(24, 13, 7, 3, -24, 0.45),
    ],
    sapin: [
        64,
        76,
        () =>
            SHADOW(32, 70, 17, 3.6) +
            R(28, 58, 8, 11, 2, '#8b5a2b', 2.2) +
            P('M32 26 L54 60 Q32 66 10 60Z', '#3f7f52', 2.5) +
            P('M32 14 L49 43 Q32 48 15 43Z', '#4a9160', 2.5) +
            P('M32 4 L44 27 Q32 31 20 27Z', '#55a36d', 2.5) +
            P('M32 4 L39.6 18.6 Q35 17 32 20 Q28 17 24.4 18.6Z', '#fff', 1.8) +
            P('M20.6 34 L16 42.4 Q20 45 23 42 Q26 38 20.6 34Z', '#fff', 1.6) +
            P('M45 48 L52 59.6 Q46 62 42.6 58 Q41 52 45 48Z', '#fff', 1.6),
    ],
    salades: [
        72,
        62,
        () =>
            SHADOW(36, 56, 32, 4) +
            E(36, 38, 32, 19, '#8a5a32', 0, 2.5) +
            F('M8 36 Q36 28 64 36 Q36 33 8 36Z M7 44 Q36 37 65 44 Q36 41 7 44Z', '#6a4222', 0.8) +
            [
                [20, 26],
                [38, 23],
                [54, 28],
                [14, 40],
                [32, 39],
                [51, 42],
            ]
                .map(
                    ([x, y], i) =>
                        `<g class="brg-sal s${i}">${
                            P(`M${x} ${y + 8} C${x - 11} ${y + 9} ${x - 11} ${y - 2} ${x - 5} ${y - 4} C${x - 4} ${y - 10} ${x + 4} ${y - 10} ${x + 5} ${y - 4} C${x + 11} ${y - 2} ${x + 11} ${y + 9} ${x} ${y + 8}Z`, '#8fd05a', 2.1) +
                            L(`M${x} ${y + 5} L${x} ${y - 3} M${x - 5} ${y + 3} Q${x - 3} ${y + 4} ${x} ${y + 5} Q${x + 3} ${y + 4} ${x + 5} ${y + 3}`, 1.4, '#4f9a34')
                        }</g>`,
                )
                .join(''),
    ],
    tracteur: [
        96,
        72,
        () =>
            SHADOW(48, 65, 42, 4) +
            // cabine
            P('M20 34 L23 10 L49 10 L53 34Z', '#bfe6f5', 2.5) +
            R(18, 6, 36, 6, 2.6, '#c8453a', 2.3) +
            HL(30, 20, 3, 8, 12, 0.6) +
            // le fermier
            C(37, 25, 5.4, '#f3c79c', 1.9) +
            P('M29.6 22 Q37 14 44.4 22Z', straw, 1.9) +
            // capot
            P('M46 32 L84 34 Q88 35 88 40 L88 52 L16 52 L16 34 L46 32Z', '#d9503f', 2.5) +
            F('M18 45 L86 45 L86 50.6 L18 50.6Z', '#a83427', 0.7) +
            L('M66 38 L66 46 M72 38 L72 46 M78 38 L78 46', 2, '#7f261c') +
            HL(58, 37, 7, 1.6, 2, 0.5) +
            C(87, 40, 3, '#ffe062', 1.7) +
            L('M70 33 L70 17', 5.4) +
            L('M70 33 L70 17', 2.4, '#8a96a0') +
            // roues
            C(28, 49, 17, '#4a3a30', 2.5) +
            C(28, 49, 8.4, '#f4c848', 2.1) +
            C(28, 49, 2.6, '#a8793a', 1.5) +
            C(76, 55, 10.6, '#4a3a30', 2.4) +
            C(76, 55, 4.8, '#f4c848', 1.9),
    ],
    baluchon: [
        48,
        48,
        () =>
            // une trouvaille nouée dans un mouchoir
            SHADOW(24, 42, 14, 2.6) +
            P('M24 18 C38 18 42 29 38 37 C35 42 13 42 10 37 C6 29 10 18 24 18Z', '#e2574c', 2.4) +
            [
                [17, 27],
                [28, 25],
                [33, 33],
                [22, 35],
                [13, 34],
            ]
                .map(([x, y]) => FC(x, y, 1.9, '#fff4dd'))
                .join('') +
            P('M24 19 C17 17 11 11 14 8 C18 6 23 11 24 16 C25 11 30 6 34 8 C37 11 31 17 24 19Z', '#c8453a', 2.2) +
            HL(16, 24, 3.6, 1.7, -30, 0.5),
    ],
};
export const propArt = id => svg(PROPS[id][2](), `0 0 ${PROPS[id][0]} ${PROPS[id][1]}`, 'brg-propart');

// un muret de pierres sèches, long de w points
export const wallArt = w => {
    let o = FE(w / 2, 27, w / 2, 3, '#000', 0.16) + R(1.4, 5, w - 2.8, 21, 4, '#b9b0a2', 2.4);
    let x = 5,
        k = 0;
    const tones = ['#cfc7ba', '#a89f92', '#c4bbad', '#d8d1c5'];
    for (let row = 0; row < 2; row++) {
        x = row ? -4 : 4;
        while (x < w - 5) {
            const l = 12 + ((k * 7) % 9);
            const a = Math.max(3.4, x),
                b = Math.min(w - 3.4, x + l);
            if (b - a > 4) o += `<rect x="${a}" y="${7 + row * 9}" width="${b - a - 1.6}" height="7.6" rx="2.6" fill="${tones[k % 4]}" stroke="#7d7467" stroke-width="1.1"/>`;
            x += l;
            k++;
        }
    }
    // la mousse sur les pierres du dessus
    for (let q = 14; q < w - 10; q += 46) o += F(`M${q} 5.6 Q${q + 6} 2.6 ${q + 13} 5.6 Q${q + 9} 9.4 ${q + 5} 8 Q${q + 2} 9 ${q} 5.6Z`, '#7fb552');
    return svg(o, `0 0 ${w} 32`, 'brg-propart');
};

// ---------------- le sol d'une étape ----------------
const WATER = '#6cc3ea',
    BANK = '#c9a56a';
const wavy = (x0, x1, y, a, n, back) => {
    const st = (x1 - x0) / n;
    let d = '';
    for (let i = 0; i < n; i++) {
        const xa = back ? x1 - i * st : x0 + i * st,
            s = back ? -1 : 1;
        d += ` Q${(xa + (s * st) / 2).toFixed(1)} ${(y + (i % 2 ? -a : a)).toFixed(1)} ${(xa + s * st).toFixed(1)} ${y}`;
    }
    return d;
};
// les couleurs de l'herbe suivent la saison de la ferme
export const GROUND = {
    printemps: ['#8ccf62', '#6cb845', '#a6de7c'],
    ete: ['#97cf5a', '#77b63e', '#b2dd76'],
    automne: ['#b5c964', '#98aa45', '#cbdc80'],
    hiver: ['#cfe2d0', '#a9c4ae', '#e4f0e4'],
    neige: ['#eaf3f8', '#c3d8e4', '#ffffff'],
};
const FENCE_WOOD = '#d9ab6b';
const fenceRun = (x0, x1, y) => {
    if (x1 - x0 < 6) return '';
    let o = L(`M${x0} ${y - 13} H${x1} M${x0} ${y - 5} H${x1}`, 6.4) + L(`M${x0} ${y - 13} H${x1} M${x0} ${y - 5} H${x1}`, 3, FENCE_WOOD);
    const n = Math.max(1, Math.round((x1 - x0) / 27));
    for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n;
        o += P(`M${x - 3.4} ${y + 2} V${y - 18} L${x} ${y - 22} L${x + 3.4} ${y - 18} V${y + 2}Z`, '#f0cb92', 1.9);
    }
    return o;
};
export function fieldArt(map, season = 'printemps') {
    const [g, dark, light] = GROUND[map.id === 'neige' ? 'neige' : season] || GROUND.printemps;
    const FY = 74;
    // un semis régulier de brins d'herbe et de fleurs, le même à chaque fois pour une carte donnée
    let h = map.seed % 9973;
    const rnd = () => (h = (h * 7919 + 1013) % 9973) / 9973;
    let o = `<rect width="360" height="560" fill="${g}"/>`;
    for (let i = 0; i < 9; i++) o += FE(rnd() * 360, 90 + rnd() * 460, 34 + rnd() * 40, 10 + rnd() * 12, light, 0.4);
    for (let i = 0; i < 46; i++) {
        const x = 8 + rnd() * 344,
            y = 92 + rnd() * 460;
        o += i % 5 === 0 && map.id !== 'neige' ? FC(x, y, 2.5, ['#fff', '#ffd9e6', '#fff2b0'][i % 3]) + FC(x, y, 1, '#f4b92e') : L(`M${x.toFixed(1)} ${y.toFixed(1)} l1.6 -6 l1.6 6 l1.8 -4.4`, 1.7, dark);
    }
    // l'enclos d'arrivée
    o += `<rect width="360" height="${FY - 4}" fill="${light}" opacity=".85"/>`;
    for (let i = 0; i < 9; i++) o += L(`M${(14 + i * 41).toFixed(1)} ${(20 + (i % 3) * 15).toFixed(1)} l1.6 -6 l1.6 6`, 1.7, dark);
    // le sentier, d'une barrière à l'autre
    const pts = [[180, 540], ...[...map.way].sort((a, b) => b.y - a.y).map(w => [w.x, w.y]), ...(map.gates.length === 1 ? [[map.gates[0].x, 60]] : [])];
    if (map.gates.length === 1) {
        let d = `M${pts[0]}`;
        for (let i = 1; i < pts.length; i++) {
            const [ax, ay] = pts[i - 1],
                [bx, by] = pts[i];
            d += ` C${ax} ${(ay + by) / 2} ${bx} ${(ay + by) / 2} ${bx} ${by}`;
        }
        o += `<path d="${d}" fill="none" stroke="${map.id === 'neige' ? '#d3e2ea' : '#e3cb93'}" stroke-width="30" stroke-linecap="round" opacity=".55"/>`;
    }
    if (map.road) {
        const { y0, y1 } = map.road;
        o += `<rect x="-4" y="${y0}" width="368" height="${y1 - y0}" fill="#d9b57a"/>` + L(`M-4 ${y0} H364 M-4 ${y1} H364`, 2.4, '#a37c43');
        for (let i = 0; i < 10; i++) o += L(`M${i * 38 - 6} ${y0 + 17} h20 M${i * 38 + 8} ${y1 - 14} h20`, 4.6, '#b98f55');
    }
    // la rivière : l'eau partout, puis le passage par-dessus
    const wet = map.rects.filter(r => r.water);
    if (wet.length) {
        const { y0, y1 } = wet[0],
            w = map.way[0];
        const shape = (a, b) => `M-10 ${a}${wavy(-10, 370, a, 5, 8)} L370 ${b}${wavy(-10, 370, b, 5, 8, true)}Z`;
        o += P(shape(y0 - 6, y1 + 6), BANK, 2.4) + P(shape(y0, y1), WATER, 2);
        for (let i = 0; i < 12; i++) o += L(`M${(rnd() * 340).toFixed(1)} ${(y0 + 10 + rnd() * (y1 - y0 - 20)).toFixed(1)} q7 -4 14 0 q7 4 14 0`, 2, '#d8f1fb');
        const xa = w.x - w.w / 2,
            xb = w.x + w.w / 2;
        if (map.bridge) {
            o += FE(w.x, (y0 + y1) / 2 + 6, w.w / 2 + 8, (y1 - y0) / 2 + 6, '#000', 0.16) + R(xa - 3, y0 - 14, w.w + 6, y1 - y0 + 28, 3, '#c08a4c', 2.5);
            for (let y = y0 - 5; y < y1 + 10; y += 11) o += L(`M${xa - 2} ${y} H${xb + 2}`, 1.7, '#7a4f26');
            for (const x of [xa - 4, xb + 4])
                o += L(`M${x} ${y0 - 16} V${y1 + 14}`, 7.4) + L(`M${x} ${y0 - 16} V${y1 + 14}`, 3.8, '#f0cb92') + C(x, y0 - 16, 4.4, '#d9ab6b', 2) + C(x, y1 + 14, 4.4, '#d9ab6b', 2);
        } else {
            o += `<rect x="${xa}" y="${y0 - 3}" width="${w.w}" height="${y1 - y0 + 6}" rx="16" fill="#a5dcf2"/>`;
            for (let r = 0; r < 4; r++)
                for (let c = 0; c < 3; c++) {
                    const x = xa + ((c + 0.5) * w.w) / 3 + (r % 2 ? 6 : -6),
                        y = y0 + ((r + 0.5) * (y1 - y0)) / 4;
                    o += E(x, y, 13, 7.4, ['#cfc7ba', '#bdb4a6', '#d8d1c5'][(r + c) % 3], 0, 1.9) + HL(x - 3, y - 2.6, 4.4, 1.5, -8, 0.55);
                }
        }
    }
    // la clôture et ses barrières ouvertes
    let x = 0;
    for (const q of map.gates) {
        o += fenceRun(x, q.x - q.w / 2, FY);
        x = q.x + q.w / 2;
    }
    o += fenceRun(x, 360, FY);
    for (const q of map.gates)
        for (const s of [-1, 1]) {
            const px = q.x + (s * q.w) / 2;
            o += P(`M${px} ${FY - 16} L${px + s * 13} ${FY - 42} V${FY - 26} L${px} ${FY}Z`, '#f7dcae', 2.1) + L(`M${px} ${FY - 9} L${px + s * 13} ${FY - 34}`, 1.8, '#a8743a');
            o += R(px - 4.4, FY - 28, 8.8, 32, 2.6, '#a8693a', 2.3) + C(px, FY - 30, 4.6, '#e2574c', 2);
        }
    if (map.id === 'tri') o += L(`M180 4 V${FY - 4}`, 7) + L(`M180 4 V${FY - 4}`, 3.4, FENCE_WOOD);
    return svg(o, '0 0 360 560', 'brg-ground');
}

// ---------------- les cloches, la guirlande de fleurs, l'icône ----------------
const bell = (c, d, l) =>
    R(20, 6, 24, 9, 3.4, '#a8693a', 2.4) +
    F('M23 8.4 H41 V10 H23Z', '#c98d55') +
    P('M22 16 H42 C46 26 48 36 52 47 Q32 53 12 47 C16 36 18 26 22 16Z', c, 2.6) +
    F('M38 17 H42 C46 26 48 36 51 46.4 Q45 49 38 49.6 C42 38 41 26 38 17Z', d, 0.7) +
    L('M16.6 38 Q32 43 47.4 38', 2, d) +
    C(32, 53, 5, d, 2.3) +
    FE(24.6, 27, 2.4, 8, l, 0.7, 14);
Object.assign(ui, {
    belliron: () => bell('#a9b3bd', '#7a8792', '#fff'),
    bellcopper: () => bell('#e09a5c', '#b5682f', '#ffe9d2'),
    bellgold: () => bell('#f6c838', '#cf9420', '#fffbe0'),
    // l'icône des sorties : le chien et la houlette
    berger: () => L('M53 58 V20 Q53 9 45 9 Q38 9 38 16', 6.6) + L('M53 58 V20 Q53 9 45 9 Q38 9 38 16', 3, '#c98d55') + `<g transform="translate(-4 5) scale(.96)">${DOG.stand()}</g>`,
});
// une couronne de fleurs, posée au cou des bêtes au retour
export const garland = () =>
    svg(
        L('M4 8 Q20 24 36 8', 3.4, '#3f8f2e') +
            [
                [5, 9, '#f59ab1'],
                [12, 14.6, '#fff'],
                [20, 16.6, '#ffd23f'],
                [28, 14.6, '#fff'],
                [35, 9, '#f59ab1'],
            ]
                .map(([x, y, c]) => C(x, y, 4, c, 1.4) + FC(x, y, 1.4, c === '#ffd23f' ? '#e2574c' : '#f4b92e'))
                .join(''),
        '0 0 40 24',
        'brg-garland',
    );
