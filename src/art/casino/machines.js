// Les machines à sous du Trèfle d'or (1.282) : les symboles, les bandes des rouleaux, les frontons, les meubles et les deux bâtiments.
import { SLOTS } from '../../data/galerie.js';
import { BLD, C, E, F, FC, FE, HL, KINDS, L, O, P, R, SHADOW, items, ui } from '../kit.js';
import { scaffold, grey, greyD } from '../buildings.js';
import { clover, CREAM, GOLD, WINE } from './casino.js';

const GOLD_D = '#a97722',
    GOLD_L = '#fff0b8',
    RED = '#c8303a',
    RED_D = '#8e1c24';
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const text = (x, y, s, t, c, extra = '') => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="900" fill="${c}"${extra}>${t}</text>`;

// ======================= les symboles =======================
// Les fruits et les légumes sont ceux de la ferme. Sur un rouleau, rien n'est posé par terre : on retire l'ombre au sol.
const bare = id => () => items[id]().replace(/<ellipse[^>]*fill="#000" opacity="0?\.1\d*"[^>]*\/>/g, '');
const SEPT = 'M13 9 H51 V18.6 Q38.4 33 36 55 H21.6 Q24 35 36.4 22.4 H22.6 V27.4 H13Z';
export const symbols = {
    cerise: bare('cherry'),
    prune: bare('plum'),
    cloche: bare('goldenBell'),
    fer: () =>
        L('M18 52 C5 26 14 9 32 9 C50 9 59 26 46 52', 15.4) +
        L('M18 52 C5 26 14 9 32 9 C50 9 59 26 46 52', 10.6, '#7d95a8') +
        L('M15.4 44 C7.4 25 16 12 32 11.6', 2.6, '#c4d5e0') +
        [[13.4, 40], [12, 28], [18.6, 16.4], [32, 11], [45.4, 16.4], [52, 28], [50.6, 40]].map(([x, y]) => FC(x, y + 0.6, 1.8, O)).join(''),
    barre: () => R(3.5, 19, 57, 27, 6, '#2b2430', 2.6) + `<rect x="7" y="22.4" width="50" height="20.2" rx="3.6" fill="none" stroke="${GOLD}" stroke-width="1.8"/>` + text(32, 38.4, 16.6, 'MEUH', '#ffd95e', ' textLength="41" lengthAdjust="spacingAndGlyphs"') + HL(17, 23, 9, 1.2, 0, 0.4),
    sept: () => P(SEPT, RED, 5.6) + P(SEPT, GOLD, 3) + `<path d="${SEPT}" fill="${RED}" transform="translate(32 32) scale(.86) translate(-32 -32)"/>` + L('M17.4 14.4 H45', 2, '#ff9a8a') + F('M38.6 27 Q34 37 32.6 51 L27.8 51 Q30 36 38.6 27Z', RED_D, 0.45),
    trefle: () =>
        L('M32 35 Q34 48 41 56', 8.4) +
        L('M32 35 Q34 48 41 56', 3.8, GOLD_D) +
        [[32, 17], [17.6, 35.4], [46.4, 35.4]].map(([x, y]) => C(x, y, 12.4, GOLD, 2.6)).join('') +
        FC(32, 30, 9, GOLD) +
        [[28, 12], [13.4, 31], [42.4, 31]].map(([x, y]) => HL(x, y, 4.4, 2.4, -34, 0.75)).join('') +
        L('M32 28 L32 20 M30 31 L22 34.6 M34 31 L42 34.6', 1.8, GOLD_D),
    ble: bare('wheat'),
    carotte: bare('carrot'),
    tomate: bare('tomato'),
    mais: bare('corn'),
    raisin: bare('grape'),
    potiron: bare('pumpkin'),
    miel: bare('honey'),
    tracteur: () =>
        P('M8 40 L8 29 Q8 26 11 26 L30 26 L30 42 L8 42Z', '#d8402f', 2.4) +
        HL(16, 29.4, 6, 1.4, 0, 0.5) +
        L('M12 33 H22 M12 37 H22', 1.8, RED_D) +
        L('M14 26 L14 15', 5) +
        L('M14 25 L14 16', 1.8, '#8a8f98') +
        P('M29 42 L30.4 11 L51 11 L54 42Z', '#d8402f', 2.4) +
        P('M33 27 L34 15 L47.6 15 L49.4 27Z', '#cfeaf4', 1.8) +
        P('M27.6 11.6 Q27.6 7.6 31.6 7.6 L51 7.6 Q54.6 7.6 54.6 11.6Z', GOLD, 2.2) +
        C(45, 44, 14.4, '#3a333b', 2.6) +
        C(45, 44, 7.4, GOLD, 2) +
        FC(45, 44, 2, O) +
        rep(8, i => `<path d="M43.4 30.6 L46.6 30.6 L46.6 33.6 L43.4 33.6Z" fill="#6a606c" transform="rotate(${i * 45} 45 44)"/>`) +
        C(14.6, 49, 9, '#3a333b', 2.4) +
        C(14.6, 49, 4, GOLD, 1.7) +
        FC(7.6, 33, 1.8, '#fff6c8'),
    // le joker : une vache de face, sa cloche et son ruban
    vache: () =>
        FC(32, 27, 26, '#ffe07a', 0.55) +
        P('M17 14 Q9 11 11.6 3 Q15.6 8.6 23 9.6Z', '#fff3d6', 2) +
        P('M47 14 Q55 11 52.4 3 Q48.4 8.6 41 9.6Z', '#fff3d6', 2) +
        E(11, 21, 7.4, 4.2, '#2f2a35', 22, 2.2) +
        E(53, 21, 7.4, 4.2, '#fffdf6', -22, 2.2) +
        P('M17.6 20 C17.6 6.6 46.4 6.6 46.4 20 L44 38 Q32 46 20 38Z', '#fffdf6', 2.5) +
        F('M18.8 20 C18.8 11 27 9.4 30 9.6 Q31 20 24.6 26 Q20 26 19.4 25Z', '#2f2a35') +
        E(32, 35.6, 13, 8.4, '#f7b3b0', 0, 2.3) +
        FC(27.4, 35, 1.8, O) +
        FC(36.6, 35, 1.8, O) +
        L('M28.4 39.6 Q32 42 35.6 39.6', 1.8) +
        FE(25.6, 21.4, 2.5, 3.4, '#fffdf6') +
        FC(26, 22, 1.8, O) +
        FC(39, 21.6, 2.4, O) +
        FC(39.8, 20.6, 0.8, '#fff') +
        P('M3.4 45.6 Q32 40.6 60.6 45.6 L57 51.4 L60.6 58 Q32 53 3.4 58 L7 51.4Z', RED, 2.3) +
        text(32, 54.6, 11, 'JOKER', '#fff3d6', ' textLength="36" lengthAdjust="spacingAndGlyphs"'),
    soleil: () =>
        rep(12, i => `<path d="M28.4 13 L32 2.4 L35.6 13Z" fill="${i % 2 ? '#ff9f2e' : '#ffd23f'}" stroke="${O}" stroke-width="1.9" stroke-linejoin="round" transform="rotate(${i * 30} 32 32)"/>`) +
        C(32, 32, 18.4, '#ffd23f', 2.5) +
        HL(25, 22.4, 5.4, 2.6, -34, 0.7) +
        FC(22.6, 37, 3.4, '#ff9a5a', 0.75) +
        FC(41.4, 37, 3.4, '#ff9a5a', 0.75) +
        L('M23 30.6 Q25.6 27.4 28.2 30.6 M35.8 30.6 Q38.4 27.4 41 30.6', 2.2) +
        P('M25 36.6 Q32 45.6 39 36.6 Q32 39 25 36.6Z', '#b3293a', 1.9),
};
export const SYMBOL_NAMES = { cerise: 'Cerise', prune: 'Prune', cloche: 'Cloche', fer: 'Fer à cheval', barre: 'Barre', sept: 'Sept', trefle: 'Trèfle d’or', ble: 'Blé', carotte: 'Carotte', tomate: 'Tomate', mais: 'Maïs', raisin: 'Raisin', potiron: 'Potiron', miel: 'Miel', tracteur: 'Tracteur', vache: 'La vache joker', soleil: 'Le soleil' };
export const symbolSvg = id => `<svg class="sl-sym" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${symbols[id]()}</svg>`;

// La bande d'un rouleau en une seule image : ses symboles, puis les premiers répétés pour boucler sans couture.
// flou : la même bande, filée vers le bas, montrée quand le rouleau va vite.
const CELL = 72;
const strips = new Map();
export function reelImage(slot, i, flou = false) {
    const key = `${slot}${i}${flou}`;
    if (!strips.has(key)) {
        const m = SLOTS[slot],
            s = m.strips[i],
            n = s.length + m.rows;
        const defs = [...new Set(s)].map(id => `<g id="${id}">${symbols[id]()}</g>`).join('');
        const cells = rep(n, k => `<use href="#${s[k % s.length]}" transform="translate(6 ${k * CELL + 6}) scale(.9375)"/>`);
        const lines = flou ? '' : rep(n, k => `<path d="M4 ${k * CELL} H68" stroke="#c9ad7c" stroke-width="1" opacity=".55"/>`);
        const body = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 ${n * CELL}" width="144" height="${n * CELL * 2}" preserveAspectRatio="none"><defs>${defs}${flou ? '<filter id="f" x="0" width="1" y="-.01" height="1.02"><feGaussianBlur stdDeviation="0.4 9"/></filter>' : ''}</defs>${lines}<g${flou ? ' filter="url(#f)"' : ''}>${cells}</g></svg>`;
        strips.set(key, `data:image/svg+xml,${encodeURIComponent(body)}`);
    }
    return strips.get(key);
}

// ======================= les frontons =======================
// 360 × 104 : le haut de la machine, son nom et ses ampoules. Les ampoules clignotent en CSS (.sl-bulb).
const bulbs = pts => pts.map(([x, y], i) => `<g class="sl-bulb b${i % 3}"><circle cx="${x}" cy="${y}" r="6.6" fill="#ffe9a0" opacity=".35"/><circle cx="${x}" cy="${y}" r="3.6" fill="#fff6cf" stroke="${O}" stroke-width="1.3"/></g>`).join('');
const arcPts = (n, x0, x1, y0, top) => Array.from({ length: n }, (_, i) => [+(x0 + ((x1 - x0) * i) / (n - 1)).toFixed(1), +(y0 - Math.sin((Math.PI * i) / (n - 1)) * (y0 - top)).toFixed(1)]);
const TOP = {
    // fonte rouge, cerises et volutes dorées
    cerises: () =>
        `<defs><linearGradient id="slA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8404a"/><stop offset="1" stop-color="#96202c"/></linearGradient><path id="slAt" d="M62 90 Q180 44 298 90"/></defs>` +
        P('M14 104 L14 74 Q18 58 44 58 Q62 58 74 44 Q112 6 180 6 Q248 6 286 44 Q298 58 316 58 Q342 58 346 74 L346 104Z', 'url(#slA)', 3) +
        `<path d="M24 104 L24 77 Q28 67 46 67 Q67 67 80 51 Q115 16 180 16 Q245 16 280 51 Q293 67 314 67 Q332 67 336 77 L336 104" fill="none" stroke="${GOLD}" stroke-width="3"/>` +
        `<text font-size="25" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="900" fill="${GOLD_L}" stroke="${O}" stroke-width="5" paint-order="stroke" stroke-linejoin="round"><textPath href="#slAt" startOffset="50%">Les Trois Cerises</textPath></text>` +
        [28, 292].map(x => `<g transform="translate(${x} 66) scale(.62)">${symbols.cerise()}</g>`).join('') +
        `<text x="180" y="96" font-size="11" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="800" fill="#ffd9c4" letter-spacing="2">DEPUIS 1899</text>` +
        bulbs([...arcPts(13, 66, 294, 62, 11)]),
    // le verre peint : un champ, un soleil qui se lève, la vache
    recolte: () =>
        `<defs><linearGradient id="slB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf6a"/><stop offset="1" stop-color="#ffeebc"/></linearGradient><clipPath id="slBc"><path d="M22 104 V44 Q22 18 50 18 H310 Q338 18 338 44 V104Z"/></clipPath></defs>` +
        P('M10 104 V42 Q10 6 48 6 H312 Q350 6 350 42 V104Z', '#2f7d4a', 3) +
        `<g clip-path="url(#slBc)"><rect x="20" y="16" width="320" height="90" fill="url(#slB)"/>${rep(11, i => `<path d="M180 92 L172 -40 L188 -40Z" fill="#fff6d0" opacity=".65" transform="rotate(${-75 + i * 15} 180 92)"/>`)}<path d="M20 78 Q90 58 180 74 T340 70 V106 H20Z" fill="#8cc152"/><path d="M20 92 Q110 74 200 90 T340 86 V106 H20Z" fill="#e2b040"/>${rep(22, i => `<path d="M${26 + i * 14.6} 106 V${94 - (i % 3) * 2}" stroke="#b98524" stroke-width="2.6"/>`)}</g><path d="M22 104 V44 Q22 18 50 18 H310 Q338 18 338 44 V104" fill="none" stroke="${O}" stroke-width="2.4"/>` +
        `<g transform="translate(28 42) scale(.92)">${symbols.tracteur()}</g><g transform="translate(272 40) scale(.94)">${symbols.vache()}</g>` +
        `<text font-size="27" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="900" fill="#c8303a" stroke="#fffaf0" stroke-width="6" paint-order="stroke" stroke-linejoin="round"><tspan x="180" y="50">La Grande</tspan><tspan x="180" y="78">Récolte</tspan></text>` +
        bulbs(Array.from({ length: 15 }, (_, i) => [40 + i * 20, 12])),
    // laque verte, or, et le grand trèfle qui porte le jackpot
    trefle: () =>
        `<defs><linearGradient id="slC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c6a4c"/><stop offset="1" stop-color="#123c2a"/></linearGradient></defs>` +
        P('M12 104 V52 Q12 40 26 40 H112 Q126 6 180 6 Q234 6 248 40 H334 Q348 40 348 52 V104Z', 'url(#slC)', 3) +
        `<path d="M21 104 V56 Q21 48 30 48 H117 Q133 15 180 15 Q227 15 243 48 H330 Q339 48 339 56 V104" fill="none" stroke="${GOLD}" stroke-width="2.6"/>` +
        clover(180, 34, 1.75, GOLD, 1.3) +
        text(70, 76, 19, 'Le Grand', GOLD_L) +
        text(290, 76, 19, 'Trèfle', GOLD_L) +
        rep(5, i => FC(46 + i * 12, 88, 1.8, GOLD) + FC(266 + i * 12, 88, 1.8, GOLD)) +
        bulbs([...Array.from({ length: 5 }, (_, i) => [34 + i * 18, 44]), ...arcPts(7, 126, 234, 32, 9), ...Array.from({ length: 5 }, (_, i) => [254 + i * 18, 44])]),
};
export const slotTop = id => `<svg class="sl-top" viewBox="0 0 360 104" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${TOP[id]()}</svg>`;
// le levier : le socle, la tige et la boule. La tige bascule en CSS.
export const leverArt = () =>
    `<svg class="sl-lever-a" viewBox="0 0 48 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${R(2, 118, 24, 48, 7, '#8a8f98', 2.6)}${R(6, 123, 16, 38, 4, '#c4cad2', 1.4)}<g class="sl-arm">${L('M20 142 L30 142 Q35 142 35 136 L35 34', 11)}${L('M20 142 L30 142 Q35 142 35 136 L35 34', 6, '#c4cad2')}${L('M33.4 130 L33.4 38', 1.6, '#fff')}${C(35, 22, 12, RED, 2.8)}${HL(31, 17, 4, 2.6, -30, 0.7)}</g>${C(16, 142, 8, GOLD, 2.2)}${C(16, 142, 2.6, GOLD_D, 1.2)}</svg>`;

// ======================= les petites machines : la galerie, le hall, les pictogrammes =======================
const LOOK = {
    cerises: { body: '#b32c38', dark: '#7e1a26', syms: ['cerise', 'sept', 'cerise'], top: 'cerise' },
    recolte: { body: '#2f7d4a', dark: '#1c5633', syms: ['ble', 'vache', 'carotte'], top: 'soleil' },
    trefle: { body: '#245a48', dark: '#123428', syms: ['trefle', 'trefle', 'trefle'], top: 'trefle' },
};
// une machine entière dans 64 × 96
const cabinet = id => {
    const { body, dark, syms, top } = LOOK[id];
    return (
        (id === 'recolte' ? '' : L('M54 58 H59 V34', 4.6) + L('M54 58 H59 V34', 1.8, '#c4cad2') + C(59, 30, 4, RED, 1.8)) +
        P('M7 92 V20 Q7 4 31 4 Q55 4 55 20 V92Z', body, 2.3) +
        P('M12 26 V19 Q12 9 31 9 Q50 9 50 19 V26Z', id === 'recolte' ? '#ffdf8e' : dark, 1.6) +
        `<g transform="translate(21.6 7.6) scale(.29)">${symbols[top]()}</g>` +
        [15.4, 46.6].map(x => FC(x, 21, 1.6, '#fff2b0')).join('') +
        R(10, 30, 42, 20, 2.4, GOLD, 1.8) +
        syms.map((s, i) => R(12.4 + i * 12.8, 32.4, 11.6, 15.2, 1.2, '#fffaf0', 1.1) + `<g transform="translate(${13 + i * 12.8} ${34.8}) scale(.163)">${symbols[s]()}</g>`).join('') +
        P('M7 58 L55 58 L58 66 L4 66Z', dark, 1.9) +
        [16, 26].map((x, i) => E(x, 61.8, 3.4, 1.7, i ? GOLD : '#fff3d6', 0, 1.1)).join('') +
        E(43, 61.8, 5, 2, '#57b05c', 0, 1.2) +
        R(13, 71, 36, 15, 2, dark, 1.6) +
        P('M17 86 Q31 92 45 86 L45 82 L17 82Z', '#c4cad2', 1.5) +
        E(27, 82, 4, 1.8, '#c8453a', 0, 1) +
        E(35, 82.4, 4, 1.8, GOLD, 0, 1) +
        HL(13, 17, 1.6, 6, 12, 0.35)
    );
};
export const cabinetSvg = id => `<svg class="sl-cab" viewBox="0 0 64 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${FE(31, 92, 27, 3, '#000', 0.2)}${cabinet(id)}</svg>`;
// le fond du hall, derrière la troisième porte (82 × 112, posé en 258, 58)
export const hallMachines = () =>
    `<rect x="258" y="58" width="84" height="112" fill="#3c2a5a"/><path d="M258 58 H342 V96 Q300 112 258 96Z" fill="#54407c"/>${rep(6, i => FC(264 + i * 14, 74 + (i % 2) * 5, 1.9, '#ffe9a0'))}<path d="M258 146 H342 V170 H258Z" fill="#5b2a1c"/><ellipse cx="299" cy="163" rx="40" ry="5" fill="#1c0f1e" opacity=".5"/>${['cerises', 'trefle', 'recolte'].map((id, i) => `<g transform="translate(${261 + i * 25.4} ${i === 1 ? 90 : 97}) scale(${i === 1 ? 0.8 : 0.72})">${cabinet(id)}</g>`).join('')}`;
Object.assign(ui, {
    casGalerie: () => SHADOW(32, 60, 26, 2.8) + `<g transform="translate(-1 15) scale(.48)">${cabinet('cerises')}</g><g transform="translate(35 15) scale(.48)">${cabinet('recolte')}</g><g transform="translate(13 2) scale(.61)">${cabinet('trefle')}</g>`,
    // les deux lots de la galerie
    casTirelire: () =>
        SHADOW(32, 59, 23, 3) +
        [18, 42].map(x => R(x, 48, 7, 10, 2, '#e08a94', 2)).join('') +
        L('M53 36 Q60 34 57 29 Q54 27 54 31', 2.6) +
        E(32, 36, 23, 16.6, '#f4a6ae', 0, 2.4) +
        F('M12 42 Q31 58 53 41 Q46 53 32 53 Q18 53 12 42Z', '#d97e8a', 0.6) +
        P('M14 25 L13 13 L24 20Z', '#f4a6ae', 2.1) +
        E(11.6, 38, 5.4, 6, '#fbc8cc', 0, 2.1) +
        FC(10, 37, 1.2, O) +
        FC(13.4, 38.6, 1.2, O) +
        FC(19.6, 30.4, 2, O) +
        R(27, 17.4, 14, 4, 1.8, '#5a2430', 1.6) +
        C(34, 9, 7, GOLD, 2) +
        clover(34, 8.6, 0.5, '#4f9a44', 2) +
        HL(24, 26, 5, 2, -20, 0.55),
    casBandit: () => SHADOW(31, 60, 21, 2.8) + `<g transform="translate(9 1.4) scale(.64)">${cabinet('cerises')}</g>`,
});

// ======================= les deux chantiers =======================
BLD.casinoGalerie = { kind: 'cas_galerie' };
KINDS.cas_galerie = s => {
    const ruin = s === 0,
        w = ruin ? grey : CREAM,
        d = ruin ? greyD : '#dcc596',
        red = ruin ? greyD : '#b8433e',
        r = ruin ? greyD : '#5d4a86',
        gl = ruin ? '#6e675c' : '#ffe9a0';
    let o = SHADOW(50, 87, 45, 4) + R(9, 44, 82, 42, 1.5, w, 2);
    // une galerie marchande : la verrière en berceau et trois arcades
    o += P('M10 44 Q12 18 50 16 Q88 18 90 44Z', ruin ? '#8e938c' : '#a9d6e6', 2) + L('M50 16 V44 M30 19.6 L27 44 M70 19.6 L73 44 M14 34 Q50 26 86 34', 1.4, ruin ? greyD : '#5d7f94') + (ruin ? P('M34 25 L43 23 L42 33 L35 34Z M62 26 L70 28 L68 37 L62 36Z', '#4c4a46', 1) : HL(23, 28, 2.6, 7, 34, 0.55));
    o += R(6, 42, 88, 5, 1.4, d, 1.6);
    [[15, 0], [40, 1], [65, 0]].forEach(([x, mid]) => {
        const dd = `M${x} 86 V66 A10 10 0 0 1 ${x + 20} 66 V86Z`;
        o += P(dd, mid ? red : ruin ? greyD : '#3c2a5a', 1.8);
        if (mid) o += L('M50 57 V86', 1.3) + (ruin ? L('M42 64 L58 84 M58 64 L42 84', 2.4, '#a89a84') : R(43, 65, 5, 9, 0.8, gl, 1) + R(52, 65, 5, 9, 0.8, gl, 1) + FC(48.4, 78, 0.9, GOLD) + FC(51.6, 78, 0.9, GOLD));
        else if (!ruin) o += `<g transform="translate(${x + 2.6} 61.6) scale(.245)">${cabinet(x < 30 ? 'cerises' : 'recolte')}</g>`;
        else o += L(`M${x + 3} 74 L${x + 17} 66 M${x + 3} 82 L${x + 17} 74`, 1.8, '#a89a84');
    });
    // l'enseigne : trois sept
    o += R(31, 46.6, 38, 9, 2, ruin ? greyD : r, 1.7);
    if (!ruin) o += rep(3, i => `<g transform="translate(${36.4 + i * 9.6} 47) scale(.13)">${symbols.sept()}</g>`) + rep(9, i => FC(12 + i * 9.5, 44.4, 1.1, '#fff2b0'));
    else o += L('M14 50 L19 58 L16 64 M84 50 L80 56', 1.3, '#7a7062') + E(14, 86, 6, 3, '#8da06c', 0, 1.2) + E(86, 86, 6, 3, '#8da06c', 0, 1.2);
    if (s === 1) o += scaffold(12, 32, 88);
    return o;
};
BLD.casinoTourelle = { kind: 'cas_tourelle' };
KINDS.cas_tourelle = s => {
    const ruin = s === 0,
        w = ruin ? grey : CREAM,
        d = ruin ? greyD : '#dcc596',
        green = ruin ? greyD : '#2f7d4a',
        gl = ruin ? '#6e675c' : '#ffe9a0';
    let o = SHADOW(50, 87, 30, 4);
    // une tour ronde, son horloge remplacée par le compteur du jackpot, et le grand trèfle doré au sommet
    o += P('M28 86 V42 H72 V86 Q50 91 28 86Z', w, 2) + P('M24 42 Q50 50 76 42 L76 37.4 Q50 45 24 37.4Z', d, 1.7);
    o += P('M25 39 Q34 30 41 15 H59 Q66 30 75 39 Q50 47 25 39Z', green, 2) + (ruin ? '' : L('M44 16 Q40 32 34 41 M56 16 Q60 32 66 41', 1, 'rgba(20,50,30,.45)')) + R(39, 12.6, 22, 4, 1.2, d, 1.5);
    o += ruin ? L('M50 12 V6', 1.6) : L('M50 13 V9', 1.8) + clover(50, 4, 0.72, GOLD, 1.8);
    o += R(33, 49, 34, 11.4, 2, ruin ? greyD : '#1f1a24', 1.8);
    if (!ruin) o += rep(5, i => R(35.2 + i * 6.1, 51, 5, 7.4, 0.8, '#fffaf0', 0.8) + text(37.7 + i * 6.1, 57, 6, '27182'[i], RED)) + rep(6, i => FC(33 + i * 6.8, 46.8 + Math.sin((i / 5) * Math.PI) * 1.6, 1.1, '#fff2b0'));
    o += P('M42 88 V72 A8 8 0 0 1 58 72 V88Z', ruin ? greyD : WINE, 1.8) + L('M50 64.6 V88', 1.2);
    for (const x of [30.6, 61.4]) o += P(`M${x} 80 V71 A4 4 0 0 1 ${x + 8} 71 V80Z`, gl, 1.4);
    if (ruin) o += L('M43 70 L57 84 M57 70 L43 84', 2.2, '#a89a84') + L('M34 62 L38 68 M64 44 L60 50', 1.3, '#7a7062') + E(29, 87, 6, 3, '#8da06c', 0, 1.2);
    else o += FC(48.4, 79, 0.9, GOLD) + FC(51.6, 79, 0.9, GOLD) + [24, 76].map(x => R(x - 4, 80, 8, 7, 1.2, '#3f7a5a', 1.4) + C(x, 75, 5.4, '#5aa548', 1.5)).join('');
    if (s === 1) o += scaffold(26, 30, 74);
    return o;
};
export const SLOT_LOOK = LOOK;
