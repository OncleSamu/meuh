// Outils de dessin partagés : formes de base, contours, reflets, ombres, et les registres de dessins.

export const items = {},
    animals = {},
    people = {},
    machines = {},
    ui = {},
    youngExtra = {},
    readyExtra = {},
    BLD = {},
    KINDS = {};

export const O = '#3a2618';

export const G = '#6cc04a';

export const GD = '#3f8f2e';

export const GL = '#9be06b';

export const st = (w = 2.5) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

export const P = (d, f, w) => `<path d="${d}" fill="${f}" ${st(w)}/>`;

export const C = (x, y, r, f, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${st(w)}/>`;

export const E = (x, y, rx, ry, f, rot = 0, w) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${st(w)}${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;

export const R = (x, y, w, h, r, f, sw) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${st(sw)}/>`;

export const L = (d, w = 2.5, c = O) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const F = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;

export const FC = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;

export const FE = (x, y, rx, ry, f, o = 1, rot = 0) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${o}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;

export const HL = (x, y, rx, ry, rot = -25, o = 0.55) => FE(x, y, rx, ry, '#fff', o, rot);

export const SHADOW = (x, y, rx, ry) => FE(x, y, rx, ry, '#000', 0.18);

export const svg = (inner, vb = '0 0 64 64', cls = '') =>
    `<svg class="spr ${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

export const stem = (d, c = G, w = 3) => L(d, w + 3) + L(d, w, c);

export const leaf = (x, y, len, ang, f = G, wr = 0.38) =>
    `<g transform="translate(${x} ${y}) rotate(${ang})"><path d="M0 0 C${len * 0.3} ${-len * wr} ${len * 0.75} ${-len * wr * 0.85} ${len} 0 C${len * 0.75} ${len * wr * 0.85} ${len * 0.3} ${len * wr} 0 0Z" fill="${f}" ${st(2.2)}/>` +
    `<path d="M${len * 0.18} 0 L${len * 0.72} 0" stroke="${GD}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".55"/></g>`;

export const mound = () =>
    FE(32, 58.6, 18, 2.6, '#000', 0.16) +
    P('M13 57 Q32 48.5 51 57 Q32 61.5 13 57Z', '#6a4222', 2.1) +
    F('M17 55.8 Q32 50.2 47 55.8 Q32 53.6 17 55.8Z', '#8a5a32', 0.65) +
    FC(24, 56.2, 1.1, '#472a14', 0.65) +
    FC(39, 56.6, 1.2, '#472a14', 0.65) +
    FC(31, 57.6, 0.9, '#9e6c40', 0.6);

export const fishBody = (body, belly, fin, extra = '') =>
    SHADOW(32, 56, 22, 2.5) +
    // nageoire caudale fourchue avec rayons
    P('M47 32 L61 19 Q58 32 61 45 L47 35Z', fin, 2.1) +
    L('M50 32 L58 24 M50 32 L58 32 M50 33 L58 40', 1, 'rgba(58,38,24,.35)') +
    // nageoire dorsale arquée et ventrale
    P('M23 19 Q31 9 43 18 L39 22 L25 22Z', fin, 2) +
    L('M28 17 L30 13 M34 17 L35 12 M39 18 L40 14', 0.9, 'rgba(58,38,24,.32)') +
    P('M27 45 Q32 52 39 46Z', fin, 1.8) +
    // corps fuselé à ventre lumineux et reflets d'écailles
    P('M6 32 C10 17.5 30 14 47 22 C52.5 26 52.5 38 47 42 C30 50 10 46.5 6 32Z', body, 2.2) +
    F('M10 36 C20 44 37 44 47 39.5 C40 46 22 48 12 40Z', belly, 0.92) +
    extra +
    // fines écailles nacrées + nageoire pectorale
    L('M28 28 Q30 30 28 32 M34 27 Q36 29 34 31 M34 33 Q36 35 34 37 M40 30 Q42 32 40 34', 1, 'rgba(255,255,255,.34)') +
    P('M23 36 Q29 34 32 40 Q27 43 23 38Z', fin, 1.5) +
    P('M6 32 C10 17.5 30 14 47 22 C52.5 26 52.5 38 47 42 C30 50 10 46.5 6 32Z', 'none', 2.2) +
    // œil vif à double reflet + ouïe fine + bouche
    C(16, 28, 3.2, '#fff', 1.4) +
    FC(16.5, 28, 1.8, O) +
    FC(15.6, 27.1, 0.75, '#fff') +
    FC(17.3, 29, 0.4, '#fff', 0.75) +
    L('M7.5 34.5 Q11 36 13.5 34', 1.6) +
    L('M23.5 22.5 Q21 32 23.5 41.5', 1.6, 'rgba(58,38,24,.48)') +
    HL(30, 23, 7.5, 2, -8, 0.44);

export const cloud = (f, dy = 0) =>
    P(
        `M16 ${46 + dy} C7 ${46 + dy} 6 ${35 + dy} 13 ${32 + dy} C12 ${23 + dy} 23 ${19 + dy} 29 ${25 + dy} C32 ${15 + dy} 48 ${16 + dy} 49 ${27 + dy} C57 ${27 + dy} 59 ${39 + dy} 52 ${43 + dy} C52 ${46 + dy} 49 ${46 + dy} 47 ${46 + dy}Z`,
        f,
    );

export const medal = (c, hl, off) =>
    P('M20 6 L28 6 L36 26 L28 26Z', off ? '#cfc6b6' : '#c8453a', 2) +
    P('M44 6 L36 6 L28 26 L36 26Z', off ? '#e0d8ca' : '#5aa9e6', 2) +
    C(32, 40, 16, c) +
    C(32, 40, 10.5, hl, 2) +
    (off ? '' : F('M32 33 L34 38 L39 38 L35 41 L37 46 L32 43 L27 46 L29 41 L25 38 L30 38Z', c));

export const sub = (id, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s / 64})">${items[id]()}</g>`;

export const badge = id =>
    C(51, 51, 10.6, '#fffdf6', 1.9) +
    `<circle cx="51" cy="51" r="8.6" fill="none" stroke="#d8c29e" stroke-width="0.9"/>` +
    sub(id, 42, 42, 18);

// une vraie étiquette de papier collée sur le verre, avec son dessin
export const etiquette = (id, x, y, w, h, s = Math.min(w, h) - 2) =>
    R(x, y, w, h, 2.6, '#fffaf0', 1.7) +
    `<rect x="${x + 1.7}" y="${y + 1.7}" width="${w - 3.4}" height="${h - 3.4}" rx="1.5" fill="none" stroke="#dcc190" stroke-width="0.9"/>` +
    sub(id, x + (w - s) / 2, y + (h - s) / 2, s);

export const plateB = () =>
    SHADOW(32, 56, 26, 3) +
    E(32, 46, 27, 11, '#fffdf8', 0, 2.1) +
    F('M10 49 C17 55 47 55 54 49 C47 57 17 57 10 49Z', '#c8d2dc', 0.55) +
    E(32, 45, 19.5, 7.2, '#eef3f6', 0, 1.4) +
    L('M15 41 Q32 37 49 41', 1.2, '#ffffff');

export const bowlB = (soup, top = 30) =>
    SHADOW(32, 58, 22, 3) +
    P(`M8 ${top} L56 ${top} Q56 56 32 57 Q8 56 8 ${top}Z`, '#f6f0e4', 2.1) +
    F(`M38 ${top + 1} L55 ${top + 1} Q54 54 32 56.5 Q42 51 38 ${top + 1}Z`, '#cbbda2', 0.5) +
    E(32, top, 24, 6.5, '#fffdf8', 0, 2) +
    E(32, top, 21.2, 5.2, soup, 0, 1.4) +
    HL(23, top - 1, 5.5, 1.4, -4, 0.38) +
    L(`M13 ${top + 12} Q32 ${top + 18} 51 ${top + 12}`, 1.6, '#c2ae8c');

export const board = () =>
    SHADOW(32, 57, 27, 3) +
    R(5, 42, 54, 13, 5, '#966232', 2.1) +
    R(5, 39.5, 54, 12.5, 5, '#c68e50', 2.1) +
    L('M12 43.5 L44 43.5 M16 48 L46 48', 1.1, '#a46e38') +
    HL(20, 41.8, 9, 1.1, 0, 0.35) +
    C(52, 45.8, 2.3, '#744820', 1.4);

export const dots = (list, r = 2.4) => list.map(([x, y, c]) => C(x, y, r, c, 1.4)).join('');

export const sack = (powder, b) =>
    SHADOW(32, 58, 19, 3) +
    P('M16 57 Q10 41 18 26 L22 19 L42 19 L46 26 Q54 41 48 57 Q32 60 16 57Z', '#e4cca0', 2.1) +
    F('M36 20 L42 20 L46 27 Q53 41 47.5 56.5 Q41 58.5 34 58.5 Q42 46 36 20Z', '#b8945e', 0.48) +
    L('M19 30 Q32 34 45 30 M18 52 Q32 55 46 52', 1.2, '#b6925c') +
    E(32, 19, 11, 4.4, powder, 0, 1.7) +
    P('M22 20 L17 10 L27 15Z', '#ebd6ae', 1.9) +
    P('M42 20 L47 10 L37 15Z', '#d8bc8c', 1.9) +
    L('M20 23 Q32 27.5 44 23', 2.6, '#9c5e2e') +
    L('M21 22.5 Q32 26.5 43 22.5', 1, '#d89a5c') +
    C(32, 43, 10.6, '#fffdf6', 1.9) +
    `<circle cx="32" cy="43" r="8.6" fill="none" stroke="#d8c29e" stroke-width="0.9"/>` +
    sub(b, 23, 34, 18);

export const tart = (fill, fruit, lattice) =>
    SHADOW(32, 55, 25, 3) +
    P('M6 38 L58 38 L53 50 Q52 53 48 53 L16 53 Q12 53 11 50Z', '#ce8232', 2.1) +
    F('M38 38 L57 38 L52.5 50 Q51 52.5 47 52.5 L34 52.5Z', '#9e5c1c', 0.42) +
    L('M15 41 L17 51 M23 41 L24 51 M32 41 L32 51 M41 41 L40 51 M49 41 L47 51', 1.15, '#9e5c1c') +
    E(32, 38, 26, 9, '#ebb04e', 0, 2) +
    E(32, 38, 21, 6.5, fill, 0, 1.7) +
    HL(23, 36.5, 5.5, 1.4, -6, 0.35) +
    (lattice ? L('M16 36 L30 43 M25 33 L44 42 M36 33 L50 39 M48 35 L34 43 M38 33 L20 42', 2.1, '#f4c670') : '') +
    dots(fruit, 2.6);

export const bottle = (liquid, b, glass = '#e6f6ff', cap = '#c8453a') =>
    SHADOW(32, 59, 15, 2.6) +
    P('M26 8 L38 8 L38 18 Q47 23 47 33 L47 54 Q47 58 43 58 L21 58 Q17 58 17 54 L17 33 Q17 23 26 18Z', glass, 2.1) +
    F('M18.6 33 L45.4 33 L45.4 54 Q45.4 56.5 43 56.5 L21 56.5 Q18.6 56.5 18.6 54Z', liquid) +
    E(32, 33, 13.4, 2.8, liquid, 0, 0) +
    HL(26, 32.5, 5, 1.1, 0, 0.4) +
    F('M38 18 Q46.5 23 46.5 33 L46.5 54 Q46.5 57 42.5 57 L35 57 Q41 51 41 33 Q41 24 36 18Z', 'rgba(40,56,78,.18)') +
    F('M21 25 L24.2 23 L24.2 52 L21 52Z', '#fff', 0.58) +
    P('M26 8 L38 8 L38 18 Q47 23 47 33 L47 54 Q47 58 43 58 L21 58 Q17 58 17 54 L17 33 Q17 23 26 18Z', 'none', 2.1) +
    R(24, 3, 16, 7.2, 2.6, cap, 2) +
    HL(28.5, 5.2, 3.6, 1, 0, 0.45) +
    (b ? etiquette(b, 20.6, 35.4, 22.8, 18.4, 17.4) : '');

export const jar = (fill, lid, b) =>
    SHADOW(32, 58, 16, 3) +
    R(16, 20, 32, 37, 9, fill, 2.1) +
    F('M37 21 L41 21 Q47 21 47 29 L47 48 Q47 56 39 56 L35 56 Q41 50 41 36 Q41 25 37 21Z', 'rgba(40,26,16,.2)') +
    F('M20 26 L23.5 26 L23.5 51 L20 51Z', '#fff', 0.42) +
    R(16, 20, 32, 37, 9, 'none', 2.1) +
    R(14, 12.5, 36, 9.2, 3.2, lid, 2) +
    L('M18 17 L46 17', 1.1, 'rgba(255,255,255,.45)') +
    HL(23, 15, 6, 1.1, 0, 0.42) +
    (b ? etiquette(b, 20, 29, 24, 21, 19) : '');

export const bolt = (c, stripe) =>
    SHADOW(32, 56, 26, 3) +
    R(8, 26, 46, 24, 4, c, 2.1) +
    F('M8 40 L54 40 L54 46 Q54 50 50 50 L12 50 Q8 50 8 46Z', 'rgba(40,26,16,.18)') +
    L('M14 32 L48 32 M14 44 L48 44', 1.6, stripe) +
    HL(25, 29, 10, 1.4, 0, 0.35) +
    E(54, 38, 6, 12, c, 0, 2) +
    E(54, 38, 2.4, 5, '#e2be86', 0, 1.6) +
    P('M8 30 L2 50 L18 50 L14 46Z', c, 2);

export const yarn = c =>
    SHADOW(32, 56, 18, 3) +
    C(30, 36, 18, c, 2.1) +
    F('M36 20 C46 25 48 42 40 50 C34 54 25 54 21 51 C33 50 42 38 36 20Z', 'rgba(40,26,16,.2)') +
    L('M14 30 Q28 22 44 26 M13 40 Q30 28 47 34 M16 47 Q32 34 47 42 M22 52 Q34 42 44 48', 1.8, 'rgba(58,38,24,.35)') +
    HL(23, 27, 5, 2.8, -30, 0.55) +
    L('M44 47 Q52 54 58 49', 2.4, c);

export const shirt = (c, sleeves, deco = '') =>
    SHADOW(32, 59, 22, 3) +
    P(
        sleeves === 'long'
            ? 'M14 18 L24 12 Q32 18 40 12 L50 18 L60 40 L52 43 L48 32 L48 56 L16 56 L16 32 L12 43 L4 40Z'
            : 'M14 16 L24 11 Q32 17 40 11 L50 16 L58 28 L49 33 L47 27 L47 56 L17 56 L17 27 L15 33 L6 28Z',
        c,
        2.1,
    ) +
    F('M39 14 L48 20 L47 55 L39 55Z', 'rgba(40,26,16,.14)') +
    L('M24 11 Q32 21 40 11', 2.1) +
    L('M18 52 L46 52', 1.1, 'rgba(58,38,24,.28)') +
    deco;

export const cone = scoops =>
    SHADOW(32, 59, 10, 2.5) +
    P('M20 30 L44 30 L33 59 Q32 61 31 59Z', '#e4a44c', 2.1) +
    F('M34 30 L43.5 30 L33 59 L31.5 59Z', '#b87226', 0.42) +
    L('M23 34 L38 52 M29 31 L41 43 M41 34 L26 52 M35 31 L23 43', 1.3, '#9e5e1e') +
    R(18.5, 28, 27, 4.5, 2, '#f0b65e', 1.7) +
    scoops
        .map(
            ([x, y, r, c]) =>
                C(x, y, r, c, 2.1) +
                F(`M${x + r * 0.25} ${y - r * 0.85} C${x + r} ${y - r * 0.4} ${x + r} ${y + r * 0.7} ${x + r * 0.1} ${y + r * 0.92} C${x + r * 0.55} ${y + r * 0.4} ${x + r * 0.55} ${y - r * 0.4} ${x + r * 0.25} ${y - r * 0.85}Z`, 'rgba(40,26,16,.16)') +
                HL(x - r * 0.34, y - r * 0.34, r * 0.26, r * 0.16, -30, 0.65),
        )
        .join('');

export const cup = (c, b) =>
    SHADOW(32, 58, 16, 3) +
    C(32, 26, 13.5, c, 2.1) +
    F('M36 14 C45 17 46 29 40 34 C35 37 29 37 26 35 C35 34 41 25 36 14Z', 'rgba(40,26,16,.16)') +
    HL(27, 20.5, 3.8, 2.2, -28, 0.65) +
    P('M14 32 L50 32 L44 56 L20 56Z', '#fbf7ee', 2.1) +
    F('M38 32.5 L49.5 32.5 L43.5 55.5 L34 55.5Z', '#d6cbb6', 0.45) +
    L('M17 40 L47 40', 2.2, '#e2412f') +
    L('M18 44 L46 44', 1.1, '#f0a69c') +
    (b ? sub(b, 24, 38.4, 16.6) : '');

export const wrapped = (x, y, c, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    P('M-15 -6 L-7 -2 L-7 2 L-15 6Z', c, 1.8) +
    P('M15 -6 L7 -2 L7 2 L15 6Z', c, 1.8) +
    E(0, 0, 8.2, 6.2, c, 0, 2) +
    F('M1 -5 C6 -4 8 2 4 5.5 C2 6.2 -1 6.2 -2 5.8 C3 4 4 -1 1 -5Z', 'rgba(40,26,16,.2)') +
    FE(-2.6, -2.2, 2.6, 1.3, '#fff', 0.68, -14) +
    `</g>`;

export const soap = (c, b) =>
    SHADOW(32, 56, 22, 3) +
    R(10, 30, 44, 22, 8, c, 2.1) +
    F('M12 43 L52 43 L52 46 Q52 51.5 46 51.5 L18 51.5 Q12 51.5 12 46Z', 'rgba(40,26,16,.18)') +
    `<rect x="14" y="33" width="36" height="14" rx="5" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.1"/>` +
    HL(22, 35, 6.5, 1.4, 0, 0.5) +
    C(46, 22, 5, '#e8f8ff', 1.5) +
    FC(44.2, 20.4, 1.3, '#fff', 0.9) +
    C(52, 14, 3, '#e8f8ff', 1.3) +
    C(39, 16, 2.5, '#e8f8ff', 1.2) +
    sub(b, 23, 31, 18);

export const lavSprig = (x, y, h, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    L(`M0 0 L0 ${-h}`, 2.4, GD) +
    [0.35, 0.5, 0.65, 0.8, 0.95].map(k => E(0, -h * k, 2.6, 3.4, '#9a6fd0', 0, 1.4)).join('') +
    `</g>`;

export const fishShape = (x, y, body, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M14 0 L24 -8 L22 0 L24 8Z', body, 2) +
    P('M-20 0 C-14 -10 6 -10 14 0 C6 10 -14 10 -20 0Z', body, 2.2) +
    FC(-12, -2, 1.8, O) +
    L('M-4 -6 Q-6 0 -4 6', 1.3, 'rgba(58,38,24,.4)') +
    `</g>`;

export const bug = (x, y, s, c = '#4a4a4a') =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    L('M-6 -2 L-10 -6 M-6 2 L-11 3 M-4 5 L-7 9 M6 -2 L10 -6 M6 2 L11 3 M4 5 L7 9', 1.6) +
    E(0, 1, 7, 6, c, 0, 2) +
    C(0, -6, 3.6, '#222', 1.8) +
    FC(-1.2, -6.8, 0.9, '#fff') +
    FC(1.4, -6.8, 0.9, '#fff') +
    HL(-2.5, -0.5, 1.5, 2.4, 20, 0.5) +
    `</g>`;

export const SUN = '#ffd23f';

export const BLUE_B = '#4b5bb8';

export const GRAPE = '#7b3f9e';

export const OLIVE = '#6f7d2e';

export const CLAY = '#c8693a';

export const GOLD = '#f2c14e';

export const teacup = (liquid, extra = '') =>
    SHADOW(32, 57, 21, 3) +
    E(32, 52, 22, 5.2, '#f4ede0', 0, 2) +
    E(32, 51, 15, 3, '#e2d8c4', 0, 0) +
    P('M49 34 Q58 34 56 42 Q54 47 46 45', 'none', 2.6) +
    P('M14 30 L50 30 Q48 50 32 50 Q16 50 14 30Z', '#fffdf8', 2.1) +
    F('M37 31 L49 31 Q47 48 32 49.5 Q40 45 37 31Z', '#d6dde4', 0.45) +
    E(32, 30, 18, 4.6, '#fffdf8', 0, 1.9) +
    E(32, 30, 15.6, 3.6, liquid, 0, 1.2) +
    HL(25, 29.2, 4.2, 0.9, -4, 0.45) +
    L('M26 22 Q23 17 26 12 M34 22 Q31 17 34 12', 1.7, '#c2ccd6') +
    L('M19 40 Q32 44 45 40', 1.3, '#d4b468') +
    extra;

export const glassCup = (liquid, extra = '') =>
    SHADOW(32, 59, 14, 2.6) +
    L('M40 14 L48 2', 3, '#e2412f') +
    L('M42 11 L46 5', 1.4, '#fff') +
    P('M18 14 L46 14 L42 58 L22 58Z', '#e4f5ff', 2.1) +
    F('M20 25 L44 25 L41 56 L23 56Z', liquid, 0.95) +
    E(32, 25, 12, 2.4, liquid, 0, 0) +
    F('M36 25 L44 25 L41 56 L34 56Z', 'rgba(40,26,16,.16)') +
    R(24, 28, 7, 7, 1.5, '#ffffff', 1.3) +
    R(33, 34, 7, 7, 1.5, '#ffffff', 1.3) +
    F('M21 17 L24 17 L26 53 L23 53Z', '#fff', 0.48) +
    P('M18 14 L46 14 L42 58 L22 58Z', 'none', 2.1) +
    extra;

export const dish = (fill, extra = '') =>
    SHADOW(32, 57, 26, 3) +
    R(4, 38, 56, 7, 3.2, '#d8ceb8', 1.8) +
    R(6, 34, 52, 20, 6, '#f4eee0', 2.1) +
    F('M38 35 L57 35 L57 49 Q57 53.5 52 53.5 L34 53.5Z', '#cec2aa', 0.45) +
    R(10, 32, 44, 15.5, 4.2, fill, 1.9) +
    HL(22, 35.5, 7, 1.3, 0, 0.32) +
    extra;

export const pot = (c, extra = '') =>
    SHADOW(32, 59, 16, 3) +
    P('M16 30 L48 30 L44 58 L20 58Z', c, 2.1) +
    F('M36 31 L47.5 31 L43.5 57.5 L34 57.5Z', 'rgba(40,26,16,.2)') +
    R(13, 25.5, 38, 7.5, 2.4, c, 2.1) +
    HL(22, 28, 6.5, 1.1, 0, 0.38) +
    L('M18 39 L46 39', 1.3, 'rgba(0,0,0,.2)') +
    extra;

export const vaseShape = (c, extra = '') =>
    SHADOW(32, 59, 14, 3) +
    P('M24 8 L40 8 L38 16 Q52 26 48 44 Q46 56 32 58 Q18 56 16 44 Q12 26 26 16Z', c, 2.1) +
    F('M35 16 Q49 26 46 44 Q44 55 32 57.5 Q40 49 35 16Z', 'rgba(40,26,16,.2)') +
    R(22, 5, 20, 5.2, 2.2, c, 2) +
    extra +
    HL(23, 30, 2.2, 8.5, 10, 0.48);

export const lockShape = () =>
    L('M20 6 Q32 22 44 6', 1.6, '#c9a14e') +
    P('M32 58 C10 44 12 26 22 24 C28 23 31 27 32 30 C33 27 36 23 42 24 C52 26 54 44 32 58Z', GOLD) +
    C(32, 40, 5, '#e8364b', 1.6) +
    HL(22, 32, 2, 5, 20, 0.5);

export const dyePot = (c, b) =>
    SHADOW(32, 58, 16, 3) +
    P('M14 26 L50 26 L46 56 Q32 60 18 56Z', '#8a929c', 2.1) +
    F('M36 27 L49 27 L45.5 55.5 Q39 58 34 58Z', '#5e6670', 0.45) +
    E(32, 26, 18, 5, c, 0, 2) +
    P('M20 27 Q24 37 28 28 Q31 41 36 28 Q40 35 44 27', c, 1.6) +
    HL(24, 25, 4.5, 1.1, 0, 0.4) +
    (b ? etiquette(b, 21.5, 40, 21, 14.6, 14) : '');

export const candleShape = (c, extra = '') =>
    SHADOW(32, 59, 14, 3) +
    FC(32, 12, 9, '#ffdf88', 0.25) +
    R(20, 26, 24, 32, 3.2, c, 2.1) +
    F('M36 27 L43.5 27 L43.5 57.5 L36 57.5Z', 'rgba(40,26,16,.18)') +
    P('M21 27 Q24 37 27 29 Q30 34 33 27', '#fff8e4', 1.2) +
    E(32, 26, 12, 3.2, '#fff8e0', 0, 1.6) +
    L('M32 24 L32 16', 2) +
    E(32, 12, 3.6, 6.2, '#ffb347', 0, 1.5) +
    FE(32, 13, 1.6, 3.2, '#fffce0', 0.95) +
    extra;

export const sushiPiece = (x, y) =>
    R(x - 7, y - 4, 14, 10, 4, '#ffffff', 2) + R(x - 8, y - 8, 16, 6, 3, '#f2936f', 1.8) + R(x - 2, y - 8, 4, 14, 1, '#2f4a2a', 1.2);

export const goldCowArt = () =>
    animals
        .cow()
        .replace(/#ffffff/g, '#f2c14e')
        .replace(/#3a2a26/g, '#c9952a')
        .replace(/#f4a9a0/g, '#ffe48a')
        .replace(/#e3dcd2|#d9cfc2/g, '#d9a63c')
        .replace(/#e58d86/g, '#ffe48a');

export const RAINBOW = ['#e8364b', '#f5a623', '#ffd23f', '#6cc04a', '#4fb3f6', '#9a6fd0'];

export const fishOf = (body, belly, fin, extra = '') => fishBody(body, belly, fin, extra);

export const wineBottle = (liquid, label, cap, glass = '#2f5e3a') =>
    SHADOW(32, 60, 13, 2.5) +
    P('M27 4 L37 4 L37 20 Q44 24 44 32 L44 56 Q44 60 40 60 L24 60 Q20 60 20 56 L20 32 Q20 24 27 20Z', glass, 2.1) +
    F('M21.5 34 L42.5 34 L42.5 56 Q42.5 58.5 40 58.5 L24 58.5 Q21.5 58.5 21.5 56Z', liquid, 0.58) +
    F('M36 21 Q43.5 25 43.5 32 L43.5 56 Q43.5 59 39.5 59 L35 59Z', 'rgba(18,22,20,.26)') +
    R(22, 35.5, 20, 15, 2.2, label, 1.65) +
    L('M25.5 40.5 L38.5 40.5', 1.4, '#c49234') +
    L('M27 45 L37 45', 1.1, 'rgba(58,38,24,.55)') +
    F('M23 24 L25.5 22 L25.5 54 L23 54Z', '#fff', 0.42) +
    R(26, 2, 12, 12, 2, cap, 1.9);

export const champBottle = (label, foil = '#f2c14e') =>
    SHADOW(32, 60, 14, 2.5) +
    P('M28 8 L36 8 L36 20 Q46 26 46 36 L46 56 Q46 60 42 60 L22 60 Q18 60 18 56 L18 36 Q18 26 28 20Z', '#284a2c', 2.1) +
    F('M37 22 Q45.5 28 45.5 36 L45.5 56 Q45.5 59 41.5 59 L36 59Z', 'rgba(12,24,14,.3)') +
    P('M27 2 L37 2 L37 22 Q34 24 32 24 Q30 24 27 22Z', foil, 1.9) +
    L('M28 12 L36 12 M28 17 L36 17', 1.2, '#a87e22') +
    R(21, 37.5, 22, 13.5, 2.2, label, 1.65) +
    C(32, 44.2, 3.8, foil, 1.2) +
    F('M21 30 L24 27 L24 54 L21 54Z', '#fff', 0.36) +
    FC(45, 7, 1.8, '#fff6c8', 0.92) +
    FC(49, 12, 1.3, '#fff6c8', 0.85);

export const grapesArt = () =>
    L('M32 8 L32 16', 2.4, '#7a4a2a') +
    leaf(33, 12, 12, -20, G, 0.5) +
    [
        [24, 22],
        [32, 22],
        [40, 22],
        [28, 30],
        [36, 30],
        [44, 30],
        [24, 38],
        [32, 38],
        [40, 38],
        [28, 46],
        [36, 46],
        [32, 54],
    ]
        .map(([x, y]) => C(x, y, 5, '#7a3f8f', 1.6) + FC(x - 1.6, y - 1.6, 1.3, '#fff', 0.5))
        .join('');

export const perfume = (liquid, cap, b) =>
    SHADOW(32, 59, 15, 2.6) +
    R(16, 26, 32, 32, 9, '#f2faff', 2.1) +
    F('M18.5 37 L45.5 37 L45.5 50 Q45.5 55.5 40 55.5 L24 55.5 Q18.5 55.5 18.5 50Z', liquid, 0.85) +
    E(32, 37, 13.5, 2.2, liquid, 0, 0) +
    F('M38 27 L41 27 Q47 27 47 34 L47 50 Q47 56.5 40 56.5 L36 56.5Z', 'rgba(40,56,78,.15)') +
    F('M20 30 L23.4 29 L23.4 52 L20 52Z', '#fff', 0.65) +
    R(16, 26, 32, 32, 9, 'none', 2.1) +
    R(27, 18, 10, 9, 2, '#e6d8b4', 1.8) +
    C(32, 12, 7.2, cap, 2) +
    HL(29.2, 9.8, 2.2, 1.5, -28, 0.68) +
    (b ? etiquette(b, 21, 34.6, 22, 18, 17) : '');
