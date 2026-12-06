// Les plantes au champ refaites (1.2.8) : bananier, papayer, gingembre, patate douce, soja, génépi, ananas.
import { E, F, FC, FE, G, GD, GL, L, P, SHADOW, leaf, mound, youngExtra, readyExtra } from './kit.js';
import { setPalm } from './plants.js';
import { palmTree } from './island.js';

const oldPalm = palmTree;
const OLDL = '#b9b34a',
    OLDD = '#a8a23a';

// une grande feuille de bananier : large pagaie ombrée avec sa nervure et deux déchirures
const paddle = (x, y, len, ang, c, wid = 0.34) =>
    `<g transform="translate(${x} ${y}) rotate(${ang})">` +
    P(
        `M0 0 C${len * 0.2} ${-len * wid} ${len * 0.85} ${-len * wid} ${len} ${-len * 0.02} C${len * 0.85} ${len * wid * 0.9} ${len * 0.2} ${len * wid * 0.9} 0 0Z`,
        c,
        1.9,
    ) +
    F(`M${len * 0.08} 0 C${len * 0.25} ${len * wid * 0.72} ${len * 0.8} ${len * wid * 0.72} ${len * 0.96} 0Z`, 'rgba(28,62,20,.26)') +
    L(`M${len * 0.05} 0 L${len * 0.95} 0`, 1.3, GD) +
    L(
        `M${len * 0.45} ${-len * wid * 0.85} L${len * 0.5} ${-len * 0.06} M${len * 0.7} ${len * wid * 0.75} L${len * 0.66} ${len * 0.05}`,
        1.1,
        'rgba(58,38,24,.55)',
    ) +
    `</g>`;

function banana(stage) {
    const old = stage === 3;
    const c1 = old ? OLDL : '#7ed24c',
        c2 = old ? OLDD : '#4fa438';
    let o = SHADOW(32, 58, 17, 3);
    // le faux tronc gainé à base évasée et ombrage latéral
    o +=
        P('M24 58 Q26 52 27 42 Q27.5 32 29 25 L35 25 Q36.5 32 37 42 Q38 52 40 58 Q35 56.5 32 57.5 Q29 56.5 24 58Z', old ? '#b8b068' : '#a4c056', 2) +
        F('M33 26 L35 26 Q36.5 38 38.8 57 L34.5 56.8Z', old ? '#8e8644' : '#7a9836', 0.65) +
        L('M29 51 Q30.5 40 30 27 M34 53 Q34 41 33 27', 1.1, 'rgba(58,38,24,.38)');
    o +=
        paddle(32, 27, 27, -162, c2) +
        paddle(32, 26, 27, -18, c2) +
        paddle(31, 25, 25, -124, c1) +
        paddle(33, 25, 25, -56, c1) +
        paddle(32, 25, 22, -90, c1, 0.28);
    if (stage >= 2) {
        // le régime généreux pend avec la fleur pourpre au bout
        o += L('M35.5 28 Q44 31 44 40 L44 49', 2.2, '#6b7a3a');
        const hands = old ? [35] : [32, 37, 42];
        hands.forEach((y, k) => {
            for (const dx of [-5.5, 0, 5.5])
                o += P(`M${44 + dx * 0.55} ${y} q${dx} 4.2 ${dx * 0.35 - 2} 8.4 q-2.2 -4.2 ${-dx * 0.35 + 1} -8.4Z`, old ? '#e2c84a' : k === 0 ? '#f4e04c' : '#ffd844', 1.4);
        });
        o += E(44, old ? 46 : 52.5, 3.2, 4.6, '#8f366e', 0, 1.6) + FE(43, old ? 45 : 51.5, 1, 2, '#fff', 0.45);
    }
    return o;
}

// une feuille de papayer : long pétiole et feuille découpée en mains
const papLeaf = (x, y, len, ang, c) =>
    `<g transform="translate(${x} ${y}) rotate(${ang})">` +
    L(`M0 0 L${len * 0.5} 0`, 1.7, '#7e9642') +
    leaf(len * 0.48, 0, len * 0.44, -44, c, 0.38) +
    leaf(len * 0.48, 0, len * 0.44, 44, c, 0.38) +
    leaf(len * 0.48, 0, len * 0.54, 0, c, 0.4) +
    `</g>`;

function papaya(stage) {
    const old = stage === 3;
    const c1 = old ? OLDL : '#64b844',
        c2 = old ? OLDD : '#40882e';
    let o = SHADOW(32, 58, 14, 3);
    o +=
        P('M26 58 Q28.5 53 29 44 L29.5 22 L34.5 22 L35 44 Q35.5 53 38 58 Q34.5 56.5 32 57.5 Q29.5 56.5 26 58Z', '#aba27c', 2) +
        F('M32.5 23 L34.5 23 L35 45 Q35.5 53 37.2 57.2 L33.5 56.8Z', '#7c7352', 0.65) +
        L('M29.4 50 L34.6 50 M29.4 43 L34.6 43 M29.6 36 L34.4 36 M29.8 29 L34.2 29', 1.1, '#6e6546') +
        FC(31, 47, 0.85, '#6e6546') +
        FC(33, 40, 0.85, '#6e6546');
    o += [-172, -142, -110, -76, -44, -12].map((a, k) => papLeaf(32, 22, k % 2 ? 23 : 26, a, k % 2 ? c1 : c2)).join('');
    if (stage >= 2) {
        const fr = old
            ? [
                  [28, 28],
                  [36, 29],
              ]
            : [
                  [26.5, 27],
                  [37.5, 27],
                  [32, 29.5],
                  [27, 34.5],
                  [37, 34.5],
              ];
        o += fr
            .map(([x, y], k) => E(x, y, 3.8, 5.6, k % 2 ? '#98c448' : old ? '#d9a23a' : '#f4a234', 0, 1.7) + FE(x - 1.1, y - 2, 0.9, 1.8, '#fff', 0.5))
            .join('');
    }
    return o;
}

setPalm((id, stage) => (id === 'banana' ? banana(stage) : id === 'papaya' ? papaya(stage) : oldPalm(id, stage)));

// ---------- les cultures ----------
// une tige de gingembre : roseau avec des feuilles fines de chaque côté
const gingerStem = (x, h, lean, c) => {
    let o = L(`M${x} 56 Q${x + lean / 2} ${56 - h / 2} ${x + lean} ${56 - h}`, 1.8, '#5f8a3e');
    for (let k = 0; k < 4; k++) {
        const t = 0.3 + k * 0.2,
            px = x + lean * t,
            py = 56 - h * t;
        o += leaf(px, py, 11, k % 2 ? -25 + lean : -155 + lean, c, 0.2);
    }
    return o;
};

// une feuille de patate douce : en cœur, sur une tige qui court au sol
const heart = (x, y, s, rot, c) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    P('M0 6 C-8 0 -8 -7 -3 -7 C-1 -7 0 -5 0 -4 C0 -5 1 -7 3 -7 C8 -7 8 0 0 6Z', c, 2 / s) +
    L('M0 5 L0 -3', 1 / s, GD) +
    '</g>';

// une feuille de soja en trois folioles
const trefoil = (x, y, ang, c) => leaf(x, y, 9, ang - 35, c, 0.42) + leaf(x, y, 10, ang, c, 0.42) + leaf(x, y, 9, ang + 35, c, 0.42);
// une gousse de soja qui pend : trois grains bombés, duvet clair

// le génépi : touffe argentée et petites fleurs jaunes en pompons
const SILVER = '#a9b8a8',
    SILVER2 = '#c7d2c4';
const featherLeaf = (x, y, len, ang, c) =>
    `<g transform="translate(${x} ${y}) rotate(${ang})">` +
    L(`M0 0 L${len} 0`, 1.6, c) +
    [0.3, 0.55, 0.8].map(t => L(`M${len * t} 0 L${len * t + 3} -3 M${len * t} 0 L${len * t + 3} 3`, 1.4, c)).join('') +
    '</g>';
const rosette = c => [-170, -140, -110, -70, -40, -10].map((a, k) => featherLeaf(32, 55, 11 + (k % 2) * 3, a, k % 2 ? c : SILVER)).join('');

// l'ananas : rosette de feuilles longues et dentées, bleu-vert
const spike = (x, y, len, ang, c) =>
    `<g transform="translate(${x} ${y}) rotate(${ang})">` +
    P(`M0 -2 Q${len * 0.6} -2.4 ${len} 0 Q${len * 0.6} 2.4 0 2Z`, c, 1.8) +
    L(`M${len * 0.3} -2.1 l2 -1.5 M${len * 0.55} -1.9 l2 -1.4`, 1, 'rgba(58,38,24,.6)') +
    '</g>';
const PINE = '#5f9e6a',
    PINE2 = '#7fb87a';

Object.assign(youngExtra, {
    ginger: () => mound() + gingerStem(28, 22, -3, G) + gingerStem(36, 18, 4, GL),
    sweetPotato: () =>
        mound() +
        L('M32 56 Q24 54 18 56 M32 56 Q40 53 46 55', 1.6, '#5f8a3e') +
        heart(32, 47, 1, 0, G) +
        heart(22, 50, 0.85, -30, GL) +
        heart(42, 50, 0.85, 30, G),
    soy: () => mound() + L('M32 56 L32 42', 1.8, '#5f8a3e') + trefoil(32, 44, -90, G) + trefoil(32, 50, -150, GL) + trefoil(32, 50, -30, G),
    genepi: () => mound() + rosette(SILVER2),
    pineapple: () =>
        mound() +
        [-165, -140, -115, -65, -40, -15].map((a, k) => spike(32, 54, 15 + (k % 3) * 3, a, k % 2 ? PINE : PINE2)).join('') +
        spike(32, 54, 14, -90, PINE),
});

Object.assign(readyExtra, {
});
