// 1.221 : Décors des cartes MeuhCG, dessinés à l'encre et aux aplats comme le reste du jeu.
// Un seul dessin par décor : la fenêtre d'une carte en montre le milieu (120×90), une pleine image tout le haut et tout le bas.

import { K, p, l, f, c, at, sky, ground, sun, cloud, bush, tree, fir, palm, house, lantern, star, tuft, flower } from './tcg-bg-kit.js';
import { SECRET_SCENES } from './tcg-secrets-bg.js';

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

    rucher:
        sky('#c9e9f1') + sun(20, 14) + cloud(60, -8, 1.1) + cloud(100, 14, 0.8) + cloud(18, -34) +
        ground('46Q34 34 70 46T126 40', '#b3da86') + tree(104, 47, 0.62, '#8cc566', '#f7b7c8') + tree(12, 48, 0.5, '#8cc566', '#f7b7c8') + ground('56Q60 47 126 56', '#9ed172') +
        l('M-4 58Q30 50 62 54T124 54M-4 63Q30 55 62 59T124 59', '#9a7fd0', 3) + l('M-4 58Q30 50 62 54T124 54M-4 63Q30 55 62 59T124 59', '#c4b0ee', 1.2) +
        ground('66Q60 60 126 66', '#86c25c') +
        [[14, 74, 1], [106, 74, 1]].map(([x, y, s]) => at(x, y, s, p('M-15 0V-4H15V0ZM-11 0H-8V6H-11ZM8 0H11V6H8Z', '#c98d54', 1.4) + p('M-11 -4Q-12 -22 0 -25Q12 -22 11 -4Z', '#f3c350') + l('M-11.300 -10H11.300M-9.600 -16H9.600M-6 -21H6', '#b9822a', 1.4) + p('M-3 -4V-8Q0 -11 3 -8V-4Z', '#6e4420', 1.2))).join('') +
        [[36, 24], [84, 30], [30, 44], [92, 6]].map(([x, y]) => at(x, y, 0.7, p('M-2 -3Q-6 -9 -1 -8Q2 -7 1 -3Z', '#fff', 1.4) + p('M-5 0Q-4 -4 1 -4Q6 -3 5 0Q4 4 -1 4Q-5 4 -5 0Z', '#ffd23f', 1.6) + l('M-1 -3.500V3.500M2 -3.500V3.500', K, 1.4))).join('') +
        [[34, 82, '#fff'], [84, 84, '#f7b7c8'], [16, 92, '#f7b7c8'], [104, 94, '#fff'], [60, 98, '#c4b0ee'], [40, 112, '#f7b7c8'], [82, 116, '#fff']].map(a => flower(...a)).join('') + tuft(26, 88, '#5b9a3c') + tuft(94, 90, '#5b9a3c'),

    casino:
        sky('#7d2536') + [4, 24, 44, 64, 84, 104].map(x => f(`M${x} -60h10v124h-10Z`, '#8d2f41')).join('') + p('M-6 -44H126V-37H-6Z', '#e0ae4a') +
        p('M-6 -62H22Q26 -20 6 14Q0 24 -6 26ZM126 -62H98Q94 -20 114 14Q120 24 126 26Z', '#b93a4c') + l('M8 -60Q12 -20 -4 14M112 -60Q108 -20 124 14', '#8a2436', 1.6) + p('M-6 10L10 7L8 13L-6 17ZM126 10L110 7L112 13L126 17Z', '#e0ae4a', 1.4) +
        f('M60 -14A46 46 0 1 0 60.100 -14Z', '#ffd98a', 0.16) +
        l('M60 -62V-34M42 -20Q60 -40 78 -20', '#e0ae4a', 2.6) + [[42, -16], [60, -22], [78, -16]].map(([x, y]) => c(x, y, 5, '#fff3c0', 1.4)).join('') +
        [[24, 24], [96, 24]].map(([x, y]) => p(`M${x - 5} ${y}L${x - 3} ${y - 9}H${x + 3}L${x + 5} ${y}Z`, '#fff0b8', 1.4) + l(`M${x} ${y}v7`, '#e0ae4a', 2.6)).join('') +
        p('M-6 46H126V62H-6Z', '#5d1b2a') + l('M-6 46H126', '#e0ae4a', 2) +
        p('M-10 70Q60 50 130 70V160H-10Z', '#a4683a') + p('M-10 77Q60 57 130 77V160H-10Z', '#2f8a56') + l('M-6 86Q60 66 126 86', '#79c492', 1.6) +
        [[16, 84, '#d0382f'], [100, 82, '#3f6fb5'], [30, 100, '#2f2a35'], [92, 104, '#d99a26'], [58, 120, '#d0382f']].map(([x, y, q]) => at(x, y, 1, p('M-8 0V3.500Q0 9 8 3.500V0Z', q, 1.4) + p('M-8 0Q0 -5.500 8 0Q0 5.500 -8 0Z', q, 1.4) + p('M-4 0Q0 -2.500 4 0Q0 2.500 -4 0Z', '#fff3da', 1))).join(''),

    courses:
        sky('#fbdcae') + sun(98, 8) + cloud(30, 4) + cloud(64, -26, 1.2) +
        p('M-6 40V12L8 6H40L46 14V40Z', '#fff0d2') + p('M-6 10L10 0H44L50 14H-6Z', '#4d6f7e') + l('M-6 22H46M-6 31H46', '#c98d54', 1.8) + [[2, 19], [12, 19], [22, 19], [33, 19], [7, 28], [18, 28], [29, 28], [39, 28]].map(([x, y], i) => c(x, y, 2.4, ['#d2604b', '#6f9fc0', '#f0b13c', '#8a57b8'][i % 4], 1)).join('') + l('M44 0V-14', K, 1.8) + p('M44 -14L56 -10L44 -6Z', '#d0382f', 1.3) +
        bush(62, 38, 0.8, '#7fbf5c') + bush(84, 37, 0.9, '#74b850') + bush(108, 38, 0.85, '#7fbf5c') +
        ground('44Q60 40 126 44', '#9ccf6c') + l('M-6 50H126', K, 4.4) + l('M-6 50H126', '#fffdf6', 2) + l('M6 50V58M30 50V58M54 50V58M78 50V58M102 50V58', K, 2) +
        ground('58Q60 54 126 58', '#d9ae72') + l('M8 68h14M40 74h12M80 70h16M20 84h12M90 88h14', '#b98a50', 2) + ground('94Q60 88 126 94', '#8cc75c') + tuft(20, 106, '#5b9a3c') + tuft(96, 110, '#5b9a3c') + tuft(56, 118, '#5b9a3c'),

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
const RUCHERS = { apiaryIsland: 'ile', apiaryOasis: 'oasis', apiaryNord: 'nord', apiaryAsie: 'asie', rv_ecole: 'village' };
const HIPPODROME = ['casFer', 'casBiscotte', 'casTonnerre'];
const CRIQUE = ['flamingo', 'coconutCrab', 'pearlOyster'];

/** Le décor d'une carte : sa série d'abord quand elle a un lieu à elle, sa famille sinon. */
export function tcgSceneOf(card) {
    if (!card) return 'potager';
    const [kind, raw] = card.spr;
    const id = String(raw).split('~')[0];
    if (card.rarity === 'S' || card.series === 'legendes') return 'legendes';
    if (card.series === 'asie') return 'asie';
    if (card.series === 'profondeurs') return 'mine';
    if (card.series === 'ruchers') return RUCHERS[id] || 'rucher';
    if (card.series === 'casino') return HIPPODROME.includes(id) ? 'courses' : 'casino';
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

const svgScene = (inner, fullArt) => `<svg viewBox="${fullArt ? '0 -24 120 180' : '0 0 120 90'}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;

export function tcgScene(id, fullArt = false) {
    return svgScene(SCENES[id] || SCENES.potager, fullArt);
}

export function tcgCardBackdrop(card, fullArt = false) {
    // 1.261 : une Secrète a sa scène à elle
    if (card && SECRET_SCENES[card.id]) return svgScene(SECRET_SCENES[card.id], fullArt);
    return tcgScene(tcgSceneOf(card), fullArt);
}
