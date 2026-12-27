// Le champ de courses (1.285) : les partants, la piste, la tribune et les écuries.
// Les chevaux et les jockeys sont ceux du haras (haras/minijeux.js), avec la casaque et le dossard de la course.
import { SILKS, STABLE } from '../../data/courses.js';
import { BLD, C, E, F, FC, KINDS, L, O, P, R, SHADOW, svg, ui } from '../kit.js';
import { scaffold, grey, greyD } from '../buildings.js';
import { horsePose } from '../haras/minijeux.js';
import { ROBES } from '../haras/robes.js';
import { clover, CREAM, GOLD, WINE } from './casino.js';

const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const TURF = '#7cc05a',
    ROOF = '#4d6f7e';

// ---------------- les partants ----------------
// i : la place dans la course, qui donne la casaque et le dossard
const look = (id, i) => ({ ...ROBES[STABLE[id].robe], rider: SILKS[i][0], num: i + 1, cloth: SILKS[i][0], ink: SILKS[i][1] });
const FRAMES = ['galA', 'galB', 'galC'];
export const runnerFrames = (id, i) => FRAMES.map(p => svg(horsePose(p, look(id, i)), '-2 0 80 80')).join('');
export const runnerArt = (id, i) => svg(horsePose('stand', look(id, i)), '-2 0 80 80');
// la tête seule, pour le tableau de marche
export const runnerHead = (id, i) => svg(horsePose('galB', look(id, i)), '28 -2 52 40');

// ---------------- la piste, en unités de 360 de large ----------------
// chaque couche est une bande qui se répète tous les 360 et qui glisse à sa vitesse
const layer = (cls, y, h, inner, tile = 360) =>
    `<div class="hp-layer ${cls}" style="--y:${y};--h:${h}"><svg viewBox="0 0 1440 ${h}" aria-hidden="true"><defs><pattern id="${cls}P" width="${tile}" height="${h}" patternUnits="userSpaceOnUse">${inner}</pattern></defs><rect width="1440" height="${h}" fill="url(#${cls}P)"/></svg></div>`;
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${L('M0 0 V-16', 4, '#7a4a2a')}${C(0, -26, 13, '#5fa84a', 2)}${FC(-4, -30, 5, '#86c96a', 0.8)}</g>`;
const crowd = (x, y, n, gap, off = 0) => rep(n, i => FC(x + i * gap, y - ((i * 7) % 3), 2.7, ['#e8364b', '#ffd23f', '#fff', '#3f6fb5', '#f59ab1', '#6cc04a'][(i * 5 + off) % 6]) + FC(x + i * gap, y - 4.4 - ((i * 7) % 3), 2, ['#f2c9a0', '#c98d5e', '#8a5a3a'][(i + off) % 3]));
const flag = (x, y, c) => L(`M${x} ${y} V${y - 18}`, 2) + P(`M${x} ${y - 18} L${x + 12} ${y - 14.6} L${x} ${y - 11}Z`, c, 1.4);
const hills =
    F('M0 62 Q40 40 90 54 Q150 30 210 52 Q280 34 360 62 V96 H0Z', '#a9cf8a') +
    F('M0 74 Q60 60 130 72 Q220 58 300 72 Q340 66 360 74 V96 H0Z', '#8bc56b');
const far =
    hills +
    `<g transform="translate(360 0)">${hills}${[30, 76, 118, 236, 282, 336].map((x, i) => tree(x, 86 + (i % 2) * 2, 0.72 + (i % 3) * 0.12)).join('')}${R(158, 56, 40, 30, 1, CREAM, 2)}${P('M152 57 L178 38 L204 57Z', ROOF, 2)}${R(172, 68, 12, 18, 1, WINE, 1.6)}</g>` +
    tree(22, 86, 0.9) +
    tree(48, 88, 0.7) +
    tree(330, 87, 0.9) +
    tree(304, 88, 0.66) +
    // la tribune
    R(92, 40, 176, 46, 2, CREAM, 2) +
    rep(3, i => F(`M96 ${54 + i * 11} H264 V${60 + i * 11} H96Z`, '#c9a878') + crowd(102, 53 + i * 11, 17, 9.8, i * 2)) +
    P('M82 42 L98 20 H262 L278 42Z', WINE, 2.2) +
    rep(8, i => F(`M${100 + i * 21} 21.4 h10 l${(i - 3.5) * 1.4} 19 h-13Z`, '#a63048', 0.8)) +
    [96, 180, 264].map(x => R(x - 2, 42, 4, 44, 1, '#fff6e0', 1.4)).join('') +
    flag(100, 20, GOLD) +
    flag(180, 20, '#3f9a55') +
    flag(260, 20, GOLD) +
    R(164, 24, 32, 13, 2, '#fff6e0', 1.6) +
    clover(180, 31, 0.56, '#3f9450', 1.6);
const rail = h => rep(6, i => L(`M${30 + i * 60} ${h - 2} V5`, 5.6) + L(`M${30 + i * 60} ${h - 2} V5`, 2.8, '#fff')) + `<path d="M0 5 H360" stroke="${O}" stroke-width="7"/><path d="M0 5 H360" stroke="#fff" stroke-width="4"/>`;
const turf = `<rect width="360" height="132" fill="${TURF}"/>` + rep(3, i => F(`M${i * 120 + 26} 0 H${i * 120 + 86} L${i * 120 + 60} 132 H${i * 120}Z`, '#8fd06a')) + rep(14, i => L(`M${(i * 83) % 356} ${12 + ((i * 37) % 112)} l2.4 -4 M${((i * 83) % 356) + 4} ${12 + ((i * 37) % 112)} l1 -4`, 1.4, '#5aa045'));
const front = rep(5, i => `<ellipse cx="${36 + i * 72}" cy="17" rx="35" ry="9" fill="#4f9a44"/><circle cx="${20 + i * 72}" cy="12" r="2.4" fill="#e8364b"/><circle cx="${38 + i * 72}" cy="10" r="2.4" fill="#ffd23f"/><circle cx="${54 + i * 72}" cy="13" r="2.4" fill="#fff"/>`);
// le poteau d'arrivée et les stalles de départ, posés sur la piste
const POST = `<svg viewBox="0 0 40 170" aria-hidden="true"><path d="M20 42 L4 168" stroke="#fff" stroke-width="4"/><path d="M20 42 L4 168" stroke="#c8303a" stroke-width="4" stroke-dasharray="8 8"/>${L('M20 44 V8', 6)}${L('M20 44 V8', 3, '#fff')}${C(20, 12, 10, '#c8303a', 2.2)}${C(20, 12, 5, '#fff', 0)}</svg>`;
const GATE = `<svg viewBox="0 0 70 170" aria-hidden="true">${rep(7, i => {
    const y = 40 + i * 17.4,
        x = 40 - i * 4.4;
    return L(`M${x - 26} ${y} H${x + 14} M${x - 26} ${y} V${y - 26} H${x + 14} V${y}`, 5, O) + L(`M${x - 26} ${y} H${x + 14} M${x - 26} ${y} V${y - 26} H${x + 14} V${y}`, 2.4, '#3f9a55');
})}</svg>`;
export const trackScene = () =>
    `<div class="hp-sky"><svg viewBox="0 0 360 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="360" height="96" fill="#a9ddf5"/><g fill="#fff"><ellipse cx="60" cy="20" rx="26" ry="7"/><ellipse cx="74" cy="15" rx="14" ry="7"/><ellipse cx="292" cy="26" rx="24" ry="6"/><ellipse cx="280" cy="21" rx="12" ry="6"/></g></svg></div>` +
    layer('hp-far', 0, 96, far, 720) +
    layer('hp-turf', 94, 132, turf) +
    layer('hp-back', 84, 24, rail(24)) +
    `<div class="hp-mark hp-gate">${GATE}</div><div class="hp-mark hp-post">${POST}</div>`;
export const trackFront = () => layer('hp-front', 214, 26, front) + layer('hp-rail', 204, 30, rail(30));

// ---------------- les deux chantiers ----------------
const pal = s => {
    const ruin = s === 0;
    return { ruin, w: ruin ? grey : CREAM, d: ruin ? greyD : '#dcc596', r: ruin ? greyD : ROOF, v: ruin ? greyD : WINE, g: ruin ? greyD : GOLD };
};
BLD.casinoTribune = { kind: 'cas_tribune' };
KINDS.cas_tribune = s => {
    const { ruin, w, d, v } = pal(s);
    let o = SHADOW(50, 87, 46, 4) + R(8, 38, 84, 48, 1.4, w, 2);
    // les gradins et leur public
    for (let i = 0; i < 4; i++) {
        const y = 48 + i * 7.6;
        o += R(11, y, 78, 7.6, 0.6, ruin ? greyD : i % 2 ? '#c9a878' : '#d9bb8a', 1.1);
        if (!ruin) o += `<g transform="translate(0 ${y}) scale(.72)">${crowd(20 + (i % 2) * 4, 3, 12, 8.6, i * 2)}</g>`;
    }
    o += R(8, 77.6, 84, 8.6, 1, d, 1.6) + (ruin ? '' : rep(9, i => FC(14 + i * 9, 82, 1.7, i % 2 ? '#e8455c' : '#ffd23f') + FC(18 + i * 9, 82.4, 1.4, '#4f9a44')));
    // l'escalier du milieu et les colonnes de fonte
    o += R(44.6, 48, 10.8, 38, 0.8, w, 1.5) + L('M45 54 H55 M45 60 H55 M45 66 H55 M45 72 H55 M45 78 H55', 1);
    for (const x of [12, 34, 66, 88]) o += R(x - 1.5, 36, 3, 42, 0.8, ruin ? greyD : '#fffaf0', 1.3);
    // l'auvent rayé
    o += P('M3 38 L13 19 H87 L97 38Z', v, 2);
    if (!ruin) o += rep(5, i => F(`M${17.4 + i * 14.4} 20 h7 l${(i - 1.75) * 1.5} 17 h-9Z`, '#c24a60', 0.85));
    else o += P('M26 24 L36 22 L34 32 L28 33Z M62 25 L74 27 L70 34Z', '#4b4640', 1.2);
    o += P(`M3 38 H97 ${rep(9, i => `Q${91.8 - i * 10.44} 44.6 ${86.6 - i * 10.44} 38 `)}Z`, ruin ? greyD : '#f6e6c2', 1.4);
    // le fronton au trèfle et les drapeaux
    o += P('M38 20 Q50 5 62 20Z', w, 1.8) + (ruin ? '' : clover(50, 14.6, 0.5, '#3f9450', 1.8) + [15, 85].map(x => L(`M${x} 20 V8`, 1.5) + P(`M${x} 8 L${x + 9} 10.8 L${x} 13.6Z`, GOLD, 1.2)).join(''));
    if (ruin) o += L('M20 52 L28 60 M72 66 L80 74', 1.4, '#7a7062') + E(16, 87, 7, 3, '#8da06c', 0, 1.2) + E(84, 87, 7, 3, '#8da06c', 0, 1.2);
    if (s === 1) o += scaffold(12, 32, 88);
    return o;
};
BLD.casinoEcuries = { kind: 'cas_ecuries' };
KINDS.cas_ecuries = s => {
    const { ruin, w, d, r, g } = pal(s),
        wood = ruin ? grey : '#b5653c',
        green = ruin ? greyD : '#2f7d4a';
    let o = SHADOW(50, 87, 44, 4) + R(10, 50, 80, 36, 1.4, wood, 2);
    if (!ruin) o += L('M12 62 H88 M12 74 H88', 0.9, 'rgba(70,28,12,.35)');
    o += P('M5 51 L16 32 H84 L95 51Z', r, 2) + (ruin ? P('M24 38 L34 36 L32 45Z M64 40 L74 38 L72 47Z', '#4b4640', 1.2) : L('M12 41 H88 M22 33 L18 50 M78 33 L82 50', 1, 'rgba(58,38,24,.35)'));
    // le clocheton et sa girouette
    o += R(42, 20, 16, 14, 1, w, 1.7) + P('M38 21 L50 9 L62 21Z', r, 1.8) + (ruin ? '' : C(50, 27, 3.8, '#fffaf0', 1.3) + L('M50 27 V24.6 M50 27 L51.8 28', 1) + L('M50 9 V3', 1.4) + P('M45 4.6 L50 2.4 L56 4.4 L52 5.8Z', g, 1));
    o += R(4, 48.6, 92, 4.4, 1.3, d, 1.6);
    // trois box, et les têtes qui dépassent
    [14, 40, 66].forEach((x, i) => {
        o += R(x, 57, 20, 28, 1.2, ruin ? '#5c554c' : '#3a2418', 1.7);
        if (!ruin) {
            const id = `eq${i}`;
            o += `<clipPath id="${id}"><rect x="${x - 3}" y="54" width="27" height="18.6"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${x - 21} 57) scale(.56)">${horsePose('stand', ROBES[['alezan', 'gris', 'palomino'][i]])}</g></g>`;
        }
        o += R(x, 72, 20, 13.4, 1, green, 1.7) + L(`M${x + 1.6} 84 L${x + 18.4} 73.4 M${x + 1.6} 73.4 L${x + 18.4} 84`, 1.3, ruin ? '#7a7062' : '#fff6e0');
    });
    if (!ruin) o += [37, 63].map(x => C(x, 66, 2.6, GOLD, 1.1) + FC(x, 66, 1.1, WINE)).join('') + P('M88 87 L88 80 L97 80 L97 87Z', '#e8c050', 1.4) + L('M88 83.4 H97', 1, '#a8792a');
    else o += L('M18 60 L30 70 M70 60 L82 72', 2, '#a89a84') + E(13, 87, 6, 3, '#8da06c', 0, 1.2) + E(86, 87, 6, 3, '#8da06c', 0, 1.2);
    if (s === 1) o += scaffold(14, 34, 86);
    return o;
};

Object.assign(ui, {
    casCourses: () => `<g transform="translate(1.4 2.6) scale(.79)">${horsePose('galA', { ...ROBES.alezan, rider: SILKS[0][0], num: 1, cloth: '#fff' })}</g>`,
});
