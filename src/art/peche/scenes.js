// 1.208 : un paysage par coin de pêche (360 × 170). Le bouchon tombe au milieu : cette zone reste libre.
import { C, E, F, FC, FE, L, P, R, svg } from '../kit.js';

const W = 360;
const lines = (list, c = '#fff', o = 0.5) =>
    `<g opacity="${o}">${list.map(([x, y, w]) => L(`M${x} ${y} Q${x + w / 4} ${y - 3} ${x + w / 2} ${y} Q${x + (w * 3) / 4} ${y + 3} ${x + w} ${y}`, 2, c)).join('')}</g>`;
const sky = (top, low) => `<rect width="${W}" height="80" fill="${low}"/><rect width="${W}" height="34" fill="${top}"/>`;
const sea = (y, far, near, deep) =>
    `<rect y="${y}" width="${W}" height="${170 - y}" fill="${far}"/>` +
    F(`M0 ${y + 26} Q90 ${y + 18} 180 ${y + 26} T360 ${y + 26} V170 H0Z`, near) +
    F(`M0 ${y + 64} Q90 ${y + 54} 180 ${y + 64} T360 ${y + 64} V170 H0Z`, deep);
const cloud = (x, y, k = 1) =>
    `<g transform="translate(${x} ${y}) scale(${k})">${F('M0 12 Q0 4 9 4 Q13 -5 23 0 Q33 -3 35 5 Q44 5 44 12Z', '#fff', 0.9)}</g>`;
const tree = (x, y, k, f, d) =>
    `<g transform="translate(${x} ${y}) scale(${k})">${R(-3, -10, 6, 14, 1, '#8b5a2b', 2)}${P('M-17 -10 Q-24 -24 -11 -29 Q-7 -42 4 -37 Q17 -37 16 -25 Q24 -15 14 -9 Q0 -4 -17 -10Z', f, 2.2)}${F('M-13 -13 Q0 -7 13 -12 Q18 -15 17 -20 Q8 -12 -15 -17Z', d)}</g>`;
const lily = (x, y, k = 1, flower = '') =>
    `<g transform="translate(${x} ${y}) scale(${k})">${P('M0 0 L16 -5 Q19 4 6 8 Q-10 11 -17 4 Q-22 -5 -7 -8 Q6 -10 12 -8Z', '#6cc04a', 2.2)}${flower ? P('M-9 -4 Q-13 -13 -5 -12 Q-2 -20 3 -12 Q11 -13 7 -4 Q-1 1 -9 -4Z', flower, 1.8) + FC(-1, -6, 2.2, '#f7d774') : ''}</g>`;
const tuft = (x, y, k = 1, c = '#4fa33a') =>
    `<g transform="translate(${x} ${y}) scale(${k})">${P('M-12 0 Q-13 -12 -17 -17 Q-7 -14 -5 -6 Q-4 -19 1 -25 Q5 -14 4 -6 Q8 -14 16 -16 Q12 -9 12 0Z', c, 2)}</g>`;
const cattail = (x, y, h, lean) =>
    L(`M${x} ${y} Q${x} ${y - h / 2} ${x + lean} ${y - h}`, 5) +
    L(`M${x} ${y} Q${x} ${y - h / 2} ${x + lean} ${y - h}`, 2.4, '#5fae3f') +
    R(x + lean - 4, y - h - 4, 8, 22, 4, '#9a6232', 2);
const blade = (x, y, h, lean, c = '#4fa33a') => P(`M${x - 5} ${y} Q${x - 4} ${y - h * 0.6} ${x + lean} ${y - h} Q${x + 5} ${y - h * 0.5} ${x + 5} ${y}Z`, c, 2);
const stone = (x, y, rx, ry, f = '#cdd3d6') => E(x, y, rx, ry, f, 0, 2.2) + FE(x - rx * 0.25, y - ry * 0.35, rx * 0.45, ry * 0.25, '#fff', 0.55);

const SCENES = {
    // la berge : eau claire, galets au fond, prairie en face
    bank: () =>
        sky('#bfe6fb', '#dcf3fd') +
        cloud(236, 10) +
        cloud(70, 18, 0.7) +
        P('M-4 52 Q60 26 130 44 Q220 22 364 46 V70 H-4Z', '#a9dc85', 2.2) +
        tree(52, 52, 0.95, '#6cc04a', '#4fa33a') +
        tree(312, 50, 1.1, '#7fcb58', '#5bb03f') +
        sea(60, '#8fd6f7', '#6cc3f0', '#53b1e6') +
        P('M-4 54 Q90 48 180 56 Q270 62 364 54 V62 Q270 70 180 64 Q90 57 -4 63Z', '#8fd16a', 2.2) +
        lines([[60, 84, 30], [250, 92, 34], [92, 116, 26]]) +
        FE(126, 138, 13, 5, '#3f97cc', 0.5) +
        FE(158, 148, 9, 4, '#3f97cc', 0.5) +
        FE(236, 142, 12, 5, '#3f97cc', 0.5) +
        P('M-4 134 Q40 126 84 146 Q120 160 180 158 Q250 156 290 142 Q330 128 364 134 V174 H-4Z', '#8fd16a', 2.4) +
        stone(92, 152, 13, 7) +
        stone(114, 158, 8, 5, '#e3e7e8') +
        stone(272, 153, 14, 8, '#dfe4e6') +
        stone(252, 160, 8, 5) +
        tuft(30, 146, 1) +
        tuft(330, 144, 1.1) +
        FC(56, 152, 3.4, '#fff') +
        FC(56, 152, 1.4, '#f2c14e') +
        FC(306, 154, 3.4, '#fff') +
        FC(306, 154, 1.4, '#f2c14e'),
    // les roseaux : eau calme, quenouilles et nénuphars
    reeds: () =>
        sky('#cfe9d9', '#e6f4e2') +
        P('M-4 50 Q70 34 150 46 Q240 32 364 44 V70 H-4Z', '#93c987', 2.2) +
        sea(58, '#9fd9c0', '#7cc7aa', '#62b294') +
        P('M-4 50 Q100 46 190 53 Q280 58 364 50 V60 Q270 66 180 61 Q90 56 -4 61Z', '#7dbb63', 2.2) +
        lines([[120, 82, 30], [214, 98, 28], [128, 128, 24]]) +
        lily(108, 104, 0.8) +
        lily(252, 122, 1, '#fff') +
        lily(224, 146, 0.8) +
        lily(120, 148, 1, '#f8b8cc') +
        blade(18, 172, 118, -8) +
        cattail(34, 172, 128, 4) +
        blade(50, 172, 92, 12, '#6cc04a') +
        cattail(66, 172, 98, 8) +
        blade(82, 172, 58, 12) +
        blade(340, 172, 122, 6) +
        cattail(324, 172, 118, -4) +
        blade(308, 172, 84, -10, '#6cc04a') +
        cattail(292, 172, 84, -6) +
        blade(278, 172, 52, -10),
    // le ponton : l'eau profonde, des planches sur pilotis et une barque
    pier: () =>
        sky('#b5dcf6', '#d6ecfa') +
        cloud(150, 12, 0.9) +
        P('M-4 46 Q50 22 110 42 Q180 24 250 42 Q310 28 364 42 V66 H-4Z', '#83bf86', 2.2) +
        sea(56, '#6fb3e2', '#4b97d0', '#387fb9') +
        lines([[36, 82, 34], [196, 78, 30], [60, 146, 34], [148, 128, 24]]) +
        P('M46 96 Q84 104 124 96 Q120 116 104 118 L66 118 Q50 116 46 96Z', '#c4573f', 2.4) +
        F('M50 101 Q84 108 120 101 L118 106 Q84 113 52 106Z', '#fff', 0.8) +
        FE(85, 121, 34, 4, '#275f90', 0.4) +
        R(236, 88, 9, 56, 2, '#8b5a2b', 2.2) +
        R(300, 100, 10, 72, 2, '#8b5a2b', 2.2) +
        P('M222 88 L364 76 V128 L262 128Z', '#cf9a5f', 2.4) +
        P('M262 128 L364 128 V138 L262 138 L222 97 V88Z', '#9a6232', 2.4) +
        L('M250 86 L294 128 M282 83 L328 128 M316 80 L360 124', 2, '#9a6232') +
        R(334, 40, 8, 56, 2, '#8b5a2b', 2.2) +
        L('M338 44 Q322 40 320 50', 2.4) +
        R(313, 50, 14, 18, 4, '#ffe08a', 2.2),
    // le lagon : sable, palmier, corail sous l'eau turquoise
    lagoon: () =>
        sky('#aee6fa', '#d8f5fb') +
        cloud(48, 14, 0.9) +
        `<rect y="52" width="360" height="14" fill="#2fa9c4"/>` +
        sea(62, '#5fd3d8', '#86e4dd', '#a5eee2') +
        P('M96 54 L128 54 L122 62 L102 62Z', '#c4573f', 2) +
        P('M112 50 L112 22 Q128 36 128 50Z', '#fff', 2) +
        lines([[40, 84, 30], [196, 82, 26], [116, 126, 26]]) +
        `<g opacity=".6">${L('M70 140 V122 M70 132 L60 122 M70 130 L80 120', 5, '#f08a7a')}${L('M206 150 V136 M206 144 L198 136 M206 143 L214 135', 4, '#f2a65a')}</g>` +
        P('M364 66 Q318 68 292 88 Q262 112 270 140 Q276 164 300 174 H364Z', '#f6e3ae', 2.4) +
        L('M286 100 Q274 118 279 140', 2.5, '#fff') +
        L('M330 112 Q318 74 300 42', 13) +
        L('M330 112 Q318 74 300 42', 8, '#b07a45') +
        P('M300 42 Q276 24 254 44 Q280 40 300 46Z', '#5bb03f', 2.2) +
        P('M300 42 Q284 12 262 16 Q286 26 298 44Z', '#6cc04a', 2.2) +
        P('M300 42 Q306 10 332 8 Q314 24 304 44Z', '#5bb03f', 2.2) +
        P('M300 42 Q328 22 350 42 Q322 38 302 47Z', '#6cc04a', 2.2) +
        C(296, 48, 4.5, '#8b5a2b', 2) +
        C(305, 49, 4.5, '#8b5a2b', 2) +
        P('M312 146 Q304 130 318 130 Q324 118 330 130 Q344 130 336 146 Q324 154 312 146Z', '#f4a08e', 2.2),
    // le fjord : falaises enneigées et plaques de glace
    fjord: () =>
        sky('#b9d8ee', '#dcecf6') +
        P('M96 66 L150 18 L176 42 L204 14 L268 66Z', '#a9c3d8', 2.2) +
        P('M150 18 L134 33 L146 36 L154 31 L164 36Z M204 14 L190 27 L202 32 L210 27 L222 30Z', '#fff', 1.8) +
        sea(62, '#7fb4d6', '#5f9bc6', '#4985b4') +
        P('M-4 -4 H60 L88 30 L104 66 L70 78 L-4 84Z', '#6f8ba3', 2.4) +
        P('M-4 -4 H60 L78 18 L62 30 L46 22 L30 40 L14 30 L-4 44Z', '#fff', 2.2) +
        P('M364 -4 H306 L276 26 L256 66 L296 78 L364 84Z', '#6f8ba3', 2.4) +
        P('M364 -4 H306 L286 16 L304 28 L320 20 L336 38 L350 28 L364 40Z', '#fff', 2.2) +
        L('M40 48 L52 74 M20 54 L24 76 M318 46 L306 72 M342 52 L340 76', 2, '#526d85') +
        lines([[128, 84, 30], [212, 96, 28], [130, 130, 24]]) +
        P('M30 112 L62 104 L98 110 L106 120 L66 128 L36 124Z', '#f4fafd', 2.2) +
        F('M36 124 L66 128 L106 120 L106 125 L66 134 L36 129Z', '#b4d8ec') +
        P('M250 134 L286 122 L330 128 L342 142 L296 154 L260 148Z', '#f4fafd', 2.2) +
        F('M260 148 L296 154 L342 142 L342 148 L296 160 L260 154Z', '#b4d8ec') +
        P('M92 150 L112 145 L128 151 L114 158 L96 157Z', '#f4fafd', 2),
    // la rivière de bambou : cannes, pont laqué et lotus
    bambooRiver: () => {
        const cane = (x, w, c) =>
            R(x, -6, w, 184, 3, c, 2.2) +
            [22, 58, 94, 130].map(y => L(`M${x} ${y + (x % 9)} H${x + w}`, 2)).join('') +
            FE(x + w * 0.32, 80, 1.6, 74, '#fff', 0.3);
        const spray = (x, y, s) =>
            `<g transform="translate(${x} ${y}) scale(${s} 1)">${P('M0 0 Q14 -13 32 -6 Q16 3 0 0Z', '#6cc04a', 2)}${P('M0 0 Q18 0 28 14 Q10 13 0 0Z', '#4fa33a', 2)}</g>`;
        return (
            sky('#cfeade', '#e4f4ea') +
            P('M-4 54 Q50 24 110 42 Q170 18 230 40 Q300 22 364 48 V70 H-4Z', '#a5d3b0', 2.2) +
            sea(62, '#86d2be', '#62bda5', '#4ca88f') +
            P('M92 72 Q180 14 268 72 L252 72 Q180 34 108 72Z', '#c4473a', 2.4) +
            L('M122 48 V34 M151 37 V23 M180 33 V19 M209 37 V23 M238 48 V34', 6) +
            L('M122 48 V34 M151 37 V23 M180 33 V19 M209 37 V23 M238 48 V34', 2.4, '#e2604f') +
            L('M112 42 Q180 2 248 42', 7) +
            L('M112 42 Q180 2 248 42', 3, '#e2604f') +
            lines([[116, 88, 32], [214, 90, 28], [122, 124, 28], [206, 140, 26]]) +
            stone(268, 142, 24, 12, '#a9b5b3') +
            stone(240, 154, 14, 8, '#c3ccca') +
            lily(108, 146, 1.1, '#f59ab8') +
            cane(10, 15, '#5bb03f') +
            cane(38, 13, '#7fcb58') +
            cane(64, 10, '#5bb03f') +
            cane(338, 14, '#5bb03f') +
            cane(312, 11, '#7fcb58') +
            spray(74, 66, 1) +
            spray(50, 112, 1.1) +
            spray(312, 58, -1) +
            spray(338, 104, -1.1)
        );
    },
};

export const pondScene = id =>
    svg((SCENES[id] || SCENES.bank)(), '0 0 360 170', 'pond-scene').replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
