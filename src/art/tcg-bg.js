// 1.221 : Décors des cartes MeuhCG, dessinés à l'encre et aux aplats comme le reste du jeu.
// Un seul dessin par décor : la fenêtre d'une carte en montre le milieu (120×90), une pleine image tout le haut et tout le bas.

const K = '#5b3d28';
const p = (d, fill, w = 1.6) => `<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const l = (d, c = K, w = 1.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const f = (d, fill, o = 1) => `<path d="${d}" fill="${fill}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const c = (x, y, r, fill, w = 1.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${w ? ` stroke="${K}" stroke-width="${w}"` : ''}/>`;
const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
const sky = fill => `<rect x="-4" y="-60" width="128" height="220" fill="${fill}"/>`;
const ground = (d, fill) => p(`M-6 ${d} L126 160 L-6 160Z`, fill);

const sun = (x, y) => c(x, y, 9, '#ffd95c') + l(`M${x - 14} ${y}h-3M${x + 14} ${y}h3M${x} ${y - 14}v-3M${x} ${y + 14}v3M${x - 10} ${y - 10}l-2 -2M${x + 10} ${y - 10}l2 -2M${x - 10} ${y + 10}l-2 2M${x + 10} ${y + 10}l2 2`, '#eeb63a', 2);
const cloud = (x, y, s = 1) => at(x, y, s, p('M-13 5C-19 5 -19 -3 -12 -3C-11 -10 -1 -11 1 -5C6 -9 13 -5 11 0C17 0 17 5 12 5Z', '#fffdf6', 1.4));
const bush = (x, y, s, fill) => at(x, y, s, p('M-14 8C-20 2 -14 -6 -8 -4C-6 -12 6 -12 8 -4C15 -6 19 2 14 8Z', fill));
const tree = (x, y, s, leaf, fruit) =>
    at(x, y, s, p('M-3 0L-2 -14H2L3 0Z', '#a56f3f') + p('M-13 -14C-19 -20 -14 -29 -8 -28C-6 -36 6 -36 8 -28C15 -29 19 -20 13 -14C8 -10 -8 -10 -13 -14Z', leaf) + (fruit ? c(-7, -20, 2.4, fruit, 1) + c(5, -25, 2.4, fruit, 1) + c(7, -17, 2.4, fruit, 1) : ''));
const fir = (x, y, s, leaf, snow) =>
    at(x, y, s, p('M-2 0V-6H2V0Z', '#8a5a35') + p('M-12 -5L-5 -15H-9L-3 -24H-6L0 -34L6 -24H3L9 -15H5L12 -5Z', leaf) + (snow ? f('M-5 -25L0 -33L5 -25Q2 -27 0 -24Q-2 -27 -5 -25ZM-8 -15.6L-3 -23Q0 -20 3 -23L8 -15.6Q3 -18 0 -15Q-3 -18 -8 -15.6Z', '#fff') : ''));
const palm = (x, y, s, flip = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">${p('M-3 0Q-1 -16 4 -27L8 -26Q3 -14 4 0Z', '#c48a4c')}${p('M6 -27Q-4 -37 -14 -26Q-5 -29 4 -25Q-6 -24 -8 -14Q0 -22 7 -24Q13 -21 16 -12Q18 -22 9 -26Q18 -29 24 -22Q20 -36 6 -27Z', '#5fb25a')}</g>`;
const house = (x, y, s, wall, roof) =>
    at(x, y, s, p('M-13 0V-16H13V0Z', wall) + p('M-17 -15L0 -30L17 -15Z', roof) + p('M-4 0V-10H4V0Z', '#a4683a') + p('M-10.5 -12H-6V-7H-10.500ZM6 -12H10.500V-7H6Z', '#ffe9a3', 1.2));
const lantern = (x, y, fill) => l(`M${x} ${y - 6}v2`) + p(`M${x - 4} ${y - 4}h8q3 5 0 10h-8q-3 -5 0 -10Z`, fill, 1.4);
const star = (x, y, r, fill = '#fff2b8') => f(`M${x} ${y - r}Q${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y}Q${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r}Q${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y}Q${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r}Z`, fill);
const tuft = (x, y, col) => l(`M${x - 3} ${y - 4}L${x} ${y}L${x} ${y - 6}M${x} ${y}L${x + 3} ${y - 4}`, col, 1.5);
const flower = (x, y, col) => c(x, y, 2.3, col, 1) + c(x, y, 0.8, '#ffe28a', 0);

const SCENES = {
    potager:
        sky('#c5e9f3') + sun(101, 20) + cloud(22, 20) + cloud(66, -14, 1.2) +
        ground('50Q30 38 62 47T126 42', '#a9d77d') + bush(13, 47, 0.8, '#78b957') + bush(108, 43, 0.8, '#78b957') +
        ground('60Q58 50 126 60', '#b9824f') +
        l('M8 62L-10 90M34 58L18 100M60 56V110M86 58L102 100M112 62L130 90', '#8e5d35', 2.4) +
        [[8, 72], [22, 68], [98, 68], [112, 72], [14, 88], [106, 88]].map(([x, y]) => p(`M${x} ${y}q-7 -1 -6 -7q6 0 6 7q0 -8 6 -8q1 7 -6 8Z`, '#6db24b', 1.3)).join(''),

    verger:
        sky('#d3edf0') + cloud(28, 14) + cloud(92, 6, 0.8) + cloud(50, -22, 1.2) +
        ground('46Q40 36 126 46', '#b5dc86') + tree(36, 48, 0.55, '#8cc566') + tree(86, 47, 0.55, '#8cc566') +
        ground('58Q60 50 126 58', '#8fcb63') + tree(12, 66, 1.05, '#74b850', '#e2574c') + tree(108, 66, 1.05, '#74b850', '#f3a93c') +
        tuft(34, 76, '#5d9a3e') + tuft(88, 80, '#5d9a3e') + flower(24, 86, '#fff') + flower(98, 90, '#fff') + flower(60, 98, '#f7b7c8'),

    elevage:
        sky('#cbe8f2') + cloud(60, 14) + cloud(100, -10, 1.2) + cloud(18, -20) +
        ground('48Q40 38 126 46', '#b9de8a') +
        at(16, 52, 1, p('M-15 0V-17L-9 -27H9L15 -17V0Z', '#cf5a45') + p('M-18 -16L-10 -29H10L18 -16L14 -15L8 -25H-8L-14 -15Z', '#8a4632') + p('M-6 0V-12H6V0Z', '#fff3da') + l('M-6 0L6 -12M6 0L-6 -12', '#cf5a45', 1.4)) +
        bush(104, 45, 0.9, '#7fbf5c') +
        ground('60Q60 53 126 60', '#94cd66') +
        p('M82 52h4v17h-4ZM102 52h4v17h-4Z', '#c98d54') + p('M76 55H126V59H76ZM76 62H126V66H76Z', '#dba468') +
        tuft(14, 78, '#5d9a3e') + tuft(100, 82, '#5d9a3e') + flower(28, 74, '#fff') + flower(22, 92, '#ffd95c') + flower(90, 94, '#fff'),

    terroir:
        sky('#f7dfae') + f('M-4 -60H124V-30H-4Z', '#edc98a') +
        l('M-4 -8H124M20 -60V-8M100 -60V-8', '#e0b878', 1.6) +
        p('M42 -2H78V38H42Z', '#c5e9f3') + p('M38 38H82V42H38Z', '#c98d54') + l('M60 -2V38M42 18H78') + p('M40 -4Q48 14 40 24V-4ZM80 -4Q72 14 80 24V-4Z', '#e0705c') +
        p('M-4 28H32V32H-4ZM88 28H124V32H88Z', '#c98d54') +
        p('M5 28V17H15V28Z', '#e9a33a', 1.4) + p('M4 17V13H16V17Z', '#fff3da', 1.4) + p('M20 28V19H29V28Z', '#c4506a', 1.4) + p('M19 19V15H30V19Z', '#fff3da', 1.4) +
        p('M94 28Q90 18 98 16V11H102V16Q110 18 106 28Z', '#8fae62', 1.4) + p('M111 28Q109 20 116 20Q123 20 121 28Z', '#dba468', 1.4) +
        p('M-6 60H126V160H-6Z', '#c98d54') + p('M-6 60H126V67H-6Z', '#e0ab6d') + l('M-6 88H126M-6 114H126M30 67V88M84 88V114', '#a56f3f', 1.6),

    ile:
        sky('#bfe9ee') + sun(24, 14) + cloud(92, 10) + cloud(46, -20, 1.2) +
        p('M-6 42H126V160H-6Z', '#63c4cd') + p('M76 42Q88 28 104 34Q112 34 118 42Z', '#8cc97a') +
        l('M8 48h10M34 46h8M92 49h12', '#d9f5f3', 2) +
        ground('64Q30 52 66 58T126 56', '#f5dda0') + palm(12, 66, 1.25) + palm(112, 62, 1.15, -1) +
        p('M22 80l2 -5l2 5l5 0l-4 3l2 5l-5 -3l-5 3l2 -5l-4 -3Z', '#ef8d6b', 1.2) + c(94, 78, 1.3, '#dab56b', 0) + c(40, 94, 1.3, '#dab56b', 0) + c(74, 100, 1.3, '#dab56b', 0),

    nord:
        sky('#c9dff0') + f('M-4 -36Q30 -52 60 -34T124 -40V-22Q92 -16 60 -20T-4 -20Z', '#a9e3cf', 0.8) +
        p('M-10 54L18 16L34 36L46 22L66 54Z', '#a9bfd6') + f('M9 28L18 16L28 28Q22 25 18 30Q14 25 9 28ZM40 29L46 22L52 31Q48 28 45 32Z', '#fff') +
        p('M60 54L90 12L126 54Z', '#b9cce0') + f('M81 24L90 12L100 24Q95 22 91 28Q86 22 81 24Z', '#fff') +
        ground('52Q50 44 126 52', '#eaf3fa') + fir(13, 64, 1.05, '#5c9a7f', true) + fir(108, 63, 1.15, '#5c9a7f', true) + fir(30, 57, 0.6, '#79b096', true) +
        ground('66Q60 58 126 66', '#fbfdff') + [[24, 4], [52, 8], [74, -4], [104, 0], [36, -16], [92, 38], [46, 40]].map(([x, y]) => c(x, y, 1.5, '#fff', 0)).join('') + l('M20 80q8 -4 16 0M82 88q8 -4 16 0', '#c4d6e6'),

    oasis:
        sky('#fbe3b4') + sun(96, 14) + cloud(28, 4, 0.9) +
        p('M-10 50L14 26L38 50Z', '#e6b878') + l('M14 26L20 50', '#c99656', 1.4) +
        ground('50Q34 36 70 48T126 42', '#f2cb87') + ground('60Q50 50 126 60', '#e9b86c') +
        p('M70 66Q86 58 118 62Q128 68 112 73Q82 76 70 66Z', '#6cc5cf') + l('M84 67h10M100 69h8', '#dcf5f3', 1.6) +
        palm(106, 63, 1.2, -1) + at(12, 68, 1, p('M-4 0V-20Q0 -25 4 -20V0Z', '#79b45c') + p('M-4 -8H-10V-16Q-7 -18 -6 -16V-12H-4ZM4 -5H10V-13Q7 -15 6 -13V-9H4Z', '#79b45c')) +
        l('M20 86q10 -4 20 0M66 94q12 -4 24 0', '#cf9d55'),

    etang:
        sky('#c8e8ee') + cloud(26, 6) + cloud(94, -8, 1.1) +
        ground('32Q40 24 126 32', '#a9d58a') + fir(12, 34, 0.6, '#6fae74') + fir(28, 32, 0.5, '#7dba7f') + fir(98, 33, 0.65, '#6fae74') + fir(112, 34, 0.5, '#7dba7f') +
        p('M-6 38H126V160H-6Z', '#66b7d6') + f('M-6 60Q60 52 126 60V160H-6Z', '#4a9cc2') +
        l('M34 46h12M76 44h10M22 78q5 -4 10 0t10 0M80 82q5 -4 10 0t10 0', '#d2eef6', 2) +
        at(14, 62, 1, l('M-6 6Q-7 -10 -3 -20M0 6V-22M6 6Q8 -8 5 -16', '#4f8b46', 2.2) + p('M-2 -14h4v-9h-4Z', '#9a6237', 1.3)) +
        p('M96 62q8 -5 18 0q-4 6 -10 5q-7 0 -8 -5Z', '#7fc36a', 1.4) + p('M103 58q3 -5 5 0q-2 3 -5 0Z', '#f5a9bd', 1.2) + c(98, 92, 2.5, '#d2eef6', 0) + c(104, 85, 1.6, '#d2eef6', 0) + c(20, 96, 2, '#d2eef6', 0),

    foret:
        sky('#dcecc0') + f('M-4 -60H124V-20Q104 -8 84 -20T44 -20T-4 -18Z', '#8fbf72') +
        fir(38, 52, 0.95, '#a6cf8c') + fir(62, 50, 0.85, '#b3d79a') + fir(84, 52, 0.95, '#a6cf8c') +
        ground('54Q60 46 126 54', '#9cca73') +
        p('M-6 66V-60H12Q8 0 16 66Z', '#a5744a') + p('M126 66V-60H108Q112 0 104 66Z', '#a5744a') + l('M3 -20V8M7 22V48M117 -10V18M113 30V50', '#855735', 1.5) +
        ground('66Q60 58 126 66', '#82b85c') +
        at(24, 73, 1, p('M-2 0V-6H2V0Z', '#fff3da', 1.3) + p('M-7 -5Q-6 -13 0 -13Q6 -13 7 -5Z', '#d9593f', 1.3) + c(-2, -8, 1, '#fff', 0) + c(3, -9, 1, '#fff', 0)) +
        l('M92 74q0 -10 7 -11M94 73q3 -7 9 -5', '#5b913f', 2) + tuft(36, 88, '#5b913f') + tuft(82, 92, '#5b913f'),

    atelier:
        sky('#dcc6a4') + l('M-4 -34H124M-4 -10H124M-4 14H124M30 -34V-10M90 -34V-10M58 -10V14', '#c2a67d') +
        p('M4 6H34V34H4Z', '#fff0c4') + l('M19 6V34M4 20H34') +
        p('M82 6H118V10H82Z', '#a56f3f') + p('M87 10h3v12h-3ZM84 22h9v5h-9Z', '#b9c1c9', 1.3) + p('M99 10h3v9q4 3 2 8h-7q-2 -5 2 -8Z', '#d28a4a', 1.3) + p('M110 10h3l1 15h-5Z', '#b9c1c9', 1.3) +
        p('M-6 58H126V160H-6Z', '#a9713f') + p('M-6 58H126V65H-6Z', '#cb9156') +
        at(14, 58, 1, p('M-8 0V-9H8V0Z', '#7f93ad', 1.4) + p('M-10 -9H12L8 -14H-10Z', '#9db0c8', 1.4)) +
        at(106, 58, 1, c(0, -8, 7, '#e0b04a') + c(0, -8, 2.4, '#dcc6a4', 1.4) + l('M0 -17v3M0 -2v3M-9 -8h3M6 -8h3', K, 2.4)) +
        l('M-6 86H126M-6 112H126M44 65V86M80 86V112', '#855735'),

    village:
        sky('#fbe0c6') + cloud(60, 4) + cloud(20, -22, 1.1) + sun(98, -20) +
        ground('46Q60 38 126 46', '#b7d98a') +
        house(12, 58, 1.05, '#fff0d2', '#d2604b') + house(108, 58, 1.05, '#f6e0bb', '#6f9fc0') + house(38, 50, 0.6, '#f8e6c8', '#c98a4e') + house(84, 50, 0.6, '#fff0d2', '#7bb07a') +
        l('M-4 8Q30 22 60 12T124 8', K, 1.4) + p('M10 12l4 7l4 -5ZM32 16l3 7l4 -6ZM76 12l5 6l3 -7ZM98 12l5 6l3 -7Z', '#f0b13c', 1.2) + p('M54 13l4 7l4 -7Z', '#d2604b', 1.2) +
        ground('58Q60 54 126 58', '#e9cf9d') + l('M14 70h12M40 78h12M74 72h12M94 82h12M22 92h12M66 96h12', '#c9a86d', 2),

    asie:
        sky('#f9dcd3') + c(94, 14, 12, '#ef8068') + l('M6 6h20M14 12h20', '#fff', 2.4) +
        p('M28 52L58 14L90 52Z', '#a9b7cf') + f('M49 25L58 14L67 25Q62 23 58 28Q54 23 49 25Z', '#fff') +
        ground('50Q60 42 126 50', '#b8d08c') +
        at(16, 60, 1, p('M-9 0V-24H-5V0ZM5 0V-24H9V0Z', '#d2523f') + p('M-12 -18H12V-14.500H-12Z', '#d2523f') + p('M-17 -28Q0 -23 17 -28L15 -22Q0 -19 -15 -22Z', '#b23c30')) +
        p('M102 62V-60H107V62ZM114 62V-60H119V62Z', '#8fc06a') + l('M102 -30h5M102 0h5M102 28h5M114 -44h5M114 -14h5M114 14h5M114 42h5', '#5c8f42', 2) + p('M107 26q10 -8 14 -2q-6 6 -14 2ZM102 8q-12 -6 -15 1q8 5 15 -1Z', '#78b255', 1.3) +
        ground('62Q60 55 126 62', '#9cc275') +
        [[34, 20], [44, 40], [72, 36], [26, 82], [84, 80], [62, 94], [48, 0], [70, -16]].map(([x, y]) => f(`M${x} ${y}q3 -4 6 0q-3 4 -6 0Z`, '#f59bb0')).join(''),

    mine:
        sky('#8d7c8f') + f('M10 160V20Q60 -24 110 20V160Z', '#6d5f74') + f('M26 160V34Q60 2 94 34V160Z', '#54495e') +
        p('M-6 160V-60H10V160ZM126 160V-60H110V160Z', '#a5744a') + p('M-6 -4H126V8H-6Z', '#c08b57') + l('M4 -40V-12M4 18V52M116 -40V-12M116 18V52', '#855735', 1.5) +
        lantern(24, 20, '#ffd769') +
        p('M-6 62Q60 54 126 62V160H-6Z', '#9b8093') +
        at(22, 66, 1, p('M-8 0L-10 -12L-6 -18L-1 -11L-1 0Z', '#b79be8') + p('M-1 0L1 -15L6 -20L10 -13L8 0Z', '#cdb8f3')) + at(100, 66, 1, p('M-7 0L-8 -10L-3 -16L1 -9L1 0Z', '#7fd0d8') + p('M1 0L3 -8L7 -11L10 -6L8 0Z', '#a7e3e6')) +
        c(38, 82, 3.5, '#b59aab', 1.4) + c(86, 86, 4, '#b59aab', 1.4) + c(60, 98, 3, '#b59aab', 1.4),

    legendes:
        sky('#6b5aa6') + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M60 46L46 -120H74Z" fill="#8271bd" transform="rotate(${a} 60 46)"/>`).join('') +
        c(60, 46, 34, '#a493d8', 0) + c(60, 46, 26, '#c9bcec', 0) +
        [[14, 18, 6], [105, 16, 5], [24, 44, 3], [98, 42, 4], [36, 6, 3], [84, 0, 4], [18, -22, 5], [102, -28, 6], [58, -34, 4]].map(a => star(...a)).join('') +
        p('M-8 66C-12 56 0 52 6 57C12 48 26 52 26 60C34 58 36 66 30 69H-8ZM128 66C132 56 120 52 114 57C108 48 94 52 94 60C86 58 84 66 90 69H128Z', '#f3edff') +
        p('M-6 72Q14 62 34 70T74 70T126 70V160H-6Z', '#e2d8f8') + f('M-6 92Q20 82 44 90T90 90T126 90V160H-6Z', '#cbbdec'),
};

const NORD = ['cloudberry', 'ptarmigan', 'yak', 'reindeer', 'muskox', 'tuomas'];
const DESERT = ['date', 'dromedary', 'zebu', 'idris', 'yasmine'];
const LAND = ['chanterelle', 'wood', 'stone', 'coal', 'birchSap', 'quartz', 'amethyst', 'fossil'];
const CRIQUE = ['flamingo', 'coconutCrab', 'pearlOyster'];

/** Le décor d'une carte : sa série d'abord quand elle a un lieu à elle, sa famille sinon. */
export function tcgSceneOf(card) {
    if (!card) return 'potager';
    const [kind, raw] = card.spr;
    const id = String(raw).split('~')[0];
    if (card.rarity === 'S' || card.series === 'legendes') return 'legendes';
    if (card.series === 'asie') return 'asie';
    if (card.series === 'profondeurs') return 'mine';
    if (card.series === 'clairiere') {
        if (CRIQUE.includes(id)) return 'ile';
        if (id === 'msMeteorite') return 'potager';
        if (card.family === 'potager' && card.rarity !== 'L') return 'foret';
    }
    if (kind === 'villager' && card.series !== 'horizons') return 'village';
    if (card.series === 'nature') return LAND.includes(id) || kind !== 'item' ? 'foret' : 'etang';
    if (card.series === 'horizons' || card.family === 'horizons') return NORD.includes(id) ? 'nord' : DESERT.includes(id) ? 'oasis' : 'ile';
    if ((card.series === 'verger' && card.family === 'potager') || id === 'apple') return 'verger';
    return SCENES[card.family] ? card.family : 'potager';
}

export function tcgScene(id, fullArt = false) {
    return `<svg viewBox="${fullArt ? '0 -24 120 180' : '0 0 120 90'}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SCENES[id] || SCENES.potager}</svg>`;
}

export function tcgCardBackdrop(card, fullArt = false) {
    return tcgScene(tcgSceneOf(card), fullArt);
}
