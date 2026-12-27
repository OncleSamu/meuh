// Les cartes du salon (1.281) : 52 faces et un dos. Les figures sont des gens de la vallée, en habit de cour, tête-bêche.
import { C, FC, L, O, P, people, ui } from '../kit.js';
import { RANK_LABEL } from '../../data/cartes.js';

const RED = '#c02a30',
    INK = '#2c262c',
    GOLD = '#f0c455',
    WINE = '#8e2438',
    IVORY = '#fffdf6';
export const suitColor = s => (s === 1 || s === 2 ? RED : INK);
// les enseignes, dessinées autour de 0,0 dans un carré de 20
const SHAPE = {
    0: 'M0 -10 C3 -5.5 9.4 -1.6 9.4 3.2 C9.4 8.4 3.4 9.2 1.3 5.2 C1.5 7.8 2.4 9.4 4 10.2 L-4 10.2 C-2.4 9.4 -1.5 7.8 -1.3 5.2 C-3.4 9.2 -9.4 8.4 -9.4 3.2 C-9.4 -1.6 -3 -5.5 0 -10Z',
    1: 'M0 10 C-3.4 5.4 -9.8 1.4 -9.8 -4 C-9.8 -10.2 -2.2 -10.8 0 -5.2 C2.2 -10.8 9.8 -10.2 9.8 -4 C9.8 1.4 3.4 5.4 0 10Z',
    2: 'M0 -10.6 Q3.4 -4.4 7.8 0 Q3.4 4.4 0 10.6 Q-3.4 4.4 -7.8 0 Q-3.4 -4.4 0 -10.6Z',
    3: 'M1.2 4.4 C1.5 7.6 2.4 9.4 4 10.2 L-4 10.2 C-2.4 9.4 -1.5 7.6 -1.2 4.4 A4.7 4.7 0 1 1 -3.6 -3.2 A4.7 4.7 0 1 1 3.6 -3.2 A4.7 4.7 0 1 1 1.2 4.4Z',
};
export const pip = (s, x, y, k, turn = false, fill = suitColor(s)) => `<path d="${SHAPE[s]}" fill="${fill}" transform="translate(${x} ${y}) scale(${turn ? -k : k})"/>`;

// la place des enseignes, comme sur un vrai jeu ; en dessous du milieu, elles sont retournées
const X = [20, 30, 40];
const col = (x, ys) => ys.map(y => [x, y]);
const PIPS = {
    2: col(1, [16, 68]),
    3: col(1, [16, 42, 68]),
    4: [...col(0, [16, 68]), ...col(2, [16, 68])],
    5: [...col(0, [16, 68]), ...col(2, [16, 68]), [1, 42]],
    6: [...col(0, [16, 42, 68]), ...col(2, [16, 42, 68])],
    7: [...col(0, [16, 42, 68]), ...col(2, [16, 42, 68]), [1, 29]],
    8: [...col(0, [16, 42, 68]), ...col(2, [16, 42, 68]), [1, 29], [1, 55]],
    9: [...col(0, [16, 33.3, 50.7, 68]), ...col(2, [16, 33.3, 50.7, 68]), [1, 42]],
    10: [...col(0, [16, 33.3, 50.7, 68]), ...col(2, [16, 33.3, 50.7, 68]), [1, 24.6], [1, 59.4]],
};
// valet, dame, roi de chaque couleur
export const COURT = [
    ['jules', 'margaux', 'anselme'],
    ['victor', 'odette', 'gaston'],
    ['kenji', 'rose', 'octave'],
    ['paul', 'celestine', 'hugues'],
];
const crown = r =>
    r === 11
        ? P('M17 13 L15 -4 L23.6 3.4 L32 -8 L40.4 3.4 L49 -4 L47 13 Q32 8 17 13Z', GOLD, 2.4) + FC(32, 3.6, 2.1, RED) + FC(23, 6.4, 1.4, '#fff3c4') + FC(41, 6.4, 1.4, '#fff3c4') + C(15, -5, 2, '#fff3c4', 1.4) + C(32, -9, 2.2, '#fff3c4', 1.4) + C(49, -5, 2, '#fff3c4', 1.4)
        : r === 10
          ? P('M20.5 10 L19.6 1.6 L26 5.4 L32 -3 L38 5.4 L44.4 1.6 L43.5 10 Q32 5.6 20.5 10Z', GOLD, 2.2) + FC(32, 3.2, 1.6, RED) + C(32, -4, 1.6, '#fff3c4', 1.2)
          : P('M15 13.4 Q14 2.4 32 1.4 Q50 2.4 49 13.4 Q32 7.4 15 13.4Z', WINE, 2.3) + L('M17 11 Q32 5.4 47 11', 2, GOLD) + `<path d="M43 6 Q47 -12 57 -9 Q56 1 45.4 8Z" fill="#fff6e0" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` + L('M45 6 Q49 -3 55 -7', 1, '#d8c69a');
// le grand col brodé des figures, à la couleur de l'enseigne
const collar = s => P('M12 50 L32 61 L52 50 L55 56 L32 69 L9 56Z', suitColor(s) === RED ? RED : '#34506e', 2) + L('M12.6 52.8 L32 63.6 L51.4 52.8', 1.5, GOLD);
const half = (s, r) => `<g transform="translate(13.2 13.4) scale(.525)">${people[COURT[s][r - 9]]()}${collar(s)}${crown(r)}</g>`;
const court = (s, r) =>
    `<clipPath id="ct"><path d="M13 7.5 H47 V42 H13Z"/></clipPath><rect x="13" y="7.5" width="34" height="69" rx="2.5" fill="${s % 3 ? '#fdeedb' : '#e9eef2'}"/><g clip-path="url(#ct)">${half(s, r)}</g><g transform="rotate(180 30 42)"><g clip-path="url(#ct)">${half(s, r)}</g></g><path d="M13 42 H47" stroke="${GOLD}" stroke-width="1.6"/><rect x="13" y="7.5" width="34" height="69" rx="2.5" fill="none" stroke="${suitColor(s)}" stroke-width="1"/>${pip(s, r === 11 ? 16.9 : 18.2, r === 11 ? 15.4 : 14, r === 11 ? 0.33 : 0.38)}${pip(s, r === 11 ? 43.1 : 41.8, r === 11 ? 68.6 : 70, r === 11 ? 0.33 : 0.38, true)}`;
const corner = (s, r) => `<text x="${r === 8 ? 8 : 7.4}" y="13.4" font-size="${r === 8 ? 10.5 : 12.5}"${r === 8 ? ' textLength="10.4" lengthAdjust="spacingAndGlyphs"' : ''} text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="900" fill="${suitColor(s)}">${RANK_LABEL[r]}</text>${pip(s, 7.2, 20, 0.4)}`;
const paper = (fill = IVORY) => `<rect x="1" y="1" width="58" height="82" rx="6" fill="${fill}" stroke="${O}" stroke-width="1.8"/>`;
const wrap = inner => `<svg class="pcard" viewBox="0 0 60 84" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

const faces = new Map();
export function cardFace(c) {
    if (!faces.has(c)) {
        const s = Math.floor(c / 13),
            r = c % 13;
        const mid =
            r === 12
                ? (s === 0 ? `<circle cx="30" cy="42" r="19" fill="none" stroke="${GOLD}" stroke-width="1.4"/><circle cx="30" cy="42" r="21.4" fill="none" stroke="${GOLD}" stroke-width=".7"/>` : '') + pip(s, 30, 42, s === 0 ? 1.35 : 1.25)
                : r > 8
                  ? court(s, r)
                  : PIPS[r + 2].map(([x, y]) => pip(s, X[x], y, 0.56, y > 42)).join('');
        faces.set(c, wrap(`${paper()}${mid}${corner(s, r)}<g transform="rotate(180 30 42)">${corner(s, r)}</g>`));
    }
    return faces.get(c);
}
// la petite face, pour les mains lues de loin : un grand rang et une grande enseigne
const minis = new Map();
export function cardMini(c) {
    if (!minis.has(c)) {
        const s = Math.floor(c / 13),
            r = c % 13;
        minis.set(
            c,
            wrap(`${paper()}<text x="${r === 8 ? 25 : 21}" y="33" font-size="${r === 8 ? 31 : 36}"${r === 8 ? ' textLength="34" lengthAdjust="spacingAndGlyphs"' : ''} text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="900" fill="${suitColor(s)}">${RANK_LABEL[r]}</text>${pip(s, 35, 58, 1.7)}`),
        );
    }
    return minis.get(c);
}
const lattice = Array.from({ length: 5 }, (_, j) => Array.from({ length: 3 + (j % 2) }, (_, i) => pip(3, (j % 2 ? 9 : 16) + i * 14, 14 + j * 14, 0.3, false, '#d9a441')).join('')).join('');
export const CARD_BACK = wrap(
    `${paper()}<rect x="5" y="5" width="50" height="74" rx="3.5" fill="${WINE}"/><rect x="7" y="7" width="46" height="70" rx="2.5" fill="none" stroke="${GOLD}" stroke-width="1.2"/><g opacity=".5">${lattice}</g><circle cx="30" cy="42" r="12.5" fill="${WINE}" stroke="${GOLD}" stroke-width="1.6"/>${pip(3, 30, 41.6, 0.82, false, GOLD)}`,
);

// ======================= les objets de la table =======================
// le sabot : la réserve de cartes de la croupière
export const shoeArt = `<svg class="ct-shoe" viewBox="0 0 74 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="38" cy="51" rx="34" ry="4.4" fill="#0c2a18" opacity=".4"/>${P('M22 6 L66 10 Q71 11 71 16 L71 44 Q71 49 66 49 L16 49 L6 40Z', '#5a2a16', 2.4)}${P('M22 6 L66 10 Q70 11 70.6 15 L29 12Z', '#8b4a26', 1.8)}${P('M22 6 L29 12 L16 49 L6 40Z', '#f7ead0', 2)}${L('M20.4 10 L8.6 40.6 M23.4 11.4 L11 43 M26.4 12.4 L13.6 45.6', 1, '#c9b48a')}<g transform="translate(48 30) scale(.8)">${pip(3, 0, 0, 0.9, false, GOLD)}</g>${L('M34 45 L66 45', 1.6, GOLD)}</svg>`;
export const buttonChip = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="12" cy="13" r="10" fill="#0c2a18" opacity=".4"/><circle cx="12" cy="12" r="10" fill="#fffaf0" stroke="${O}" stroke-width="1.8"/><circle cx="12" cy="12" r="7.4" fill="none" stroke="${GOLD}" stroke-width="1.2"/><text x="12" y="16.2" font-size="12" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="900" fill="${O}">D</text></svg>`;

// les deux tables dans le hall
Object.assign(ui, {
    casBlackjack: () =>
        `<ellipse cx="32" cy="59" rx="22" ry="3" fill="rgba(58,38,24,.22)"/><g transform="translate(9 13) rotate(-13 20 28) scale(.6)">${cardFace(12).replace(/<\/?svg[^>]*>/g, '')}</g><g transform="translate(25 8) rotate(11 20 28) scale(.6)">${paper()}<text x="30" y="40" font-size="30" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="900" fill="${RED}">21</text>${pip(1, 30, 60, 1.1)}</g>`,
    casPoker: () => `<ellipse cx="32" cy="59" rx="24" ry="3" fill="rgba(58,38,24,.22)"/>${[0, 1, 2, 3].map(i => `<g transform="translate(17 17) rotate(${-33 + i * 22} 15 42) scale(.5)">${paper()}${pip([0, 1, 3, 2][i], 30, 34, 1.7)}</g>`).join('')}${C(32, 53, 7, WINE, 2)}${pip(3, 32, 53, 0.42, false, GOLD)}`,
});
