// 1.235 : l'arbre greffé. Le tronc garde son dessin ; chaque branche sort du tronc, liée au raphia, avec le feuillage
// et les fruits de son espèce. Une branche qui n'a pas encore pris n'est qu'un rameau de quelques feuilles.
import { C, E, F, FC, FE, L, P, leaf } from '../kit.js';
import { PALETTES, TREE_FAMILY, deadTree, fruitExtra, fruitOf as baseFruit, grapeBunch, oldTreeBase, tree, treeArt, treeBase } from '../plants.js';

// le feuillage des arbres dessinés à part : [clair, moyen, sombre]
const LEAVES = {
    grape: ['#82cc58', '#58a83e', '#397426'],
    olive: ['#abc896', '#7ea268', '#567646'],
    kiwi: ['#86cf5c', '#58a83e', '#3a7826'],
    dragonfruit: ['#7ad05c', '#4fa642', '#327828'],
    pricklyPear: ['#7ac46c', '#4f9a4a', '#2f6e34'],
    ume: ['#f8c2d6', '#e894b2', '#be6284'],
    ginkgo: ['#f8de6c', '#e6bf36', '#b88e18'],
    cembro: ['#7fb89a', '#2c6654', '#1b4638'],
    spruce: ['#6fae84', '#2f6e4a', '#1b4a30'],
    juniper: ['#7cb8ba', '#4a8b90', '#2c6068'],
    seaBuckthorn: ['#b6cca0', '#86a878', '#5c7c54'],
    rowan: ['#8cc864', '#5a9a42', '#3a6e2c'],
};
// un petit fruit lisse, au trait fin : corps, ombre en bas à droite, reflet en haut à gauche
const small = (x, y, rx, ry, col, light, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">` + E(0, 0, rx, ry, col, 0, 1.2) + FE(rx * 0.3, ry * 0.35, rx * 0.5, ry * 0.45, '#3a2618', 0.14) + FE(-rx * 0.35, -ry * 0.4, rx * 0.28, ry * 0.26, light, 0.95) + `</g>`;
const tail = (x, y, h = 3) => L(`M${x} ${y} Q${x + 0.3} ${y - h * 0.6} ${x + 1} ${y - h}`, 1.2, '#6b4a24');
const berries = (x, y, col, light) => [[-3, 0], [0, -0.8], [3, 0], [-1.6, 2.4], [1.6, 2.4]].map(([a, b]) => small(x + a, y + b, 1.6, 1.6, col, light)).join('');
// une gousse pendue, avec ses graines en relief
const pod = (x, y, col, light) =>
    P(`M${x - 1.4} ${y - 5.2} C${x + 3.4} ${y - 5} ${x + 4.8} ${y + 1.2} ${x + 1.8} ${y + 5.2} C${x + 0.6} ${y + 6.6} ${x - 1.6} ${y + 5.6} ${x - 1} ${y + 4} C${x + 0.4} ${y + 1} ${x} ${y - 1.6} ${x - 2.4} ${y - 3.4} C${x - 3} ${y - 4.4} ${x - 2.2} ${y - 5.2} ${x - 1.4} ${y - 5.2}Z`, col, 1.2) +
    L(`M${x + 0.8} ${y - 3} Q${x + 2.6} ${y - 0.2} ${x + 1} ${y + 3.2}`, 1, light);
const sprig = (x, y, a = -28) => `<g transform="translate(${x} ${y}) rotate(${a})">` + P('M0 0.2 Q2 -2.4 5 -0.4 Q2.6 1.9 0 0.2Z', '#74c24a', 0.9) + `</g>`;
// les fruits propres aux branches : dessinés ailleurs dans leur arbre, ou trop épais une fois serrés sur une branche
const FRUITS = {
    grape: (x, y) => grapeBunch(x, y, 0.4),
    olive: (x, y) => small(x - 2, y - 0.6, 2.3, 3.4, '#8a9a3c', '#c8d478', -10) + small(x + 2.4, y + 1, 2.3, 3.4, '#4a3a4e', '#8a7690', 12),
    banana: (x, y) =>
        [-3.4, 0, 3.4].map(d => P(`M${x + d * 0.3} ${y - 5} Q${x + d * 1.7 + 2.6} ${y} ${x + d * 1.2} ${y + 5.4} Q${x + d * 1.2 - 3.6} ${y + 1} ${x + d * 0.3 - 1.4} ${y - 4.6}Z`, '#ffd844', 1.4)).join('') +
        FC(x, y - 5, 1.5, '#6b7a3a'),
    papaya: (x, y) =>
        P(`M${x} ${y - 5.4} C${x + 3.4} ${y - 4.6} ${x + 4.8} ${y - 0.4} ${x + 4} ${y + 3} C${x + 2.6} ${y + 6.4} ${x - 2.6} ${y + 6.4} ${x - 4} ${y + 3} C${x - 4.8} ${y - 0.4} ${x - 3.4} ${y - 4.6} ${x} ${y - 5.4}Z`, '#f59a35', 1.7) +
        FE(x - 1.2, y - 1.6, 1.5, 2.4, '#d6e05a', 0.75) +
        FC(x - 1.6, y + 1.8, 0.8, '#fff', 0.55),
    coconut: (x, y) =>
        C(x, y, 4.5, '#8f6038', 1.3) +
        L(`M${x - 3} ${y + 1.4} Q${x - 0.6} ${y + 3.6} ${x + 2.4} ${y + 2.4} M${x + 1} ${y - 3} Q${x + 3} ${y - 2} ${x + 3} ${y}`, 0.8, '#6b4424') +
        FC(x - 1.3, y - 0.5, 0.65, '#3a2618') + FC(x + 0.9, y - 0.8, 0.65, '#3a2618') + FC(x, y + 1, 0.65, '#3a2618') +
        FE(x - 2, y - 2.4, 1.2, 0.7, '#d6a878', 0.9, -30),
    // le cédrat : gros, bosselé, un téton au bout et sa feuille
    citron: (x, y) =>
        P(`M${x - 0.6} ${y - 4.8} C${x + 2.6} ${y - 5.2} ${x + 4.8} ${y - 2.6} ${x + 4.3} ${y + 0.6} C${x + 4} ${y + 2.8} ${x + 2.4} ${y + 4} ${x + 1.2} ${y + 4.6} L${x + 0.2} ${y + 6} L${x - 0.9} ${y + 4.7} C${x - 3} ${y + 4.2} ${x - 4.6} ${y + 2.4} ${x - 4.5} ${y - 0.4} C${x - 4.5} ${y - 2.8} ${x - 3} ${y - 4.6} ${x - 0.6} ${y - 4.8}Z`, '#f4d23c', 1.2) +
        F(`M${x + 2.6} ${y - 3.6} C${x + 4.4} ${y - 1.4} ${x + 4.2} ${y + 2.6} ${x + 0.4} ${y + 4.6} C${x + 2.6} ${y + 1.6} ${x + 3} ${y - 1} ${x + 2.6} ${y - 3.6}Z`, '#d9a324', 0.7) +
        FE(x - 2.2, y - 1.8, 0.9, 1.7, '#fff6bf', 0.95, 22) +
        L(`M${x - 0.2} ${y - 2.2} l.5 .5 M${x - 1.4} ${y + 1.6} l.5 .4 M${x + 1.1} ${y + 0.4} l.5 .5 M${x - 0.1} ${y + 2.8} l.4 .3`, 0.8, '#c8921e') +
        sprig(x - 0.4, y - 4.6),
    crabapple: (x, y) => [[-2.5, 0.4, -10], [2.5, 1.4, 10]].map(([a, b, r]) => tail(x + a, y + b - 2, 3) + small(x + a, y + b, 2.7, 2.7, '#dd3a2e', '#ffb09a', r) + FE(x + a + 0.7, y + b + 1, 0.9, 0.6, '#f4b23a', 0.9)).join(''),
    mirabelle: (x, y) => [[-2.4, 0.2], [2.5, 1.4]].map(([a, b]) => tail(x + a, y + b - 2.2, 2.6) + small(x + a, y + b, 2.6, 2.9, '#f2bf3a', '#fff0b0') + FC(x + a + 0.7, y + b + 0.9, 0.6, '#e0703a', 0.7)).join(''),
    mulberry: (x, y) => tail(x, y - 3.8, 2.4) + E(x, y, 3.3, 4.2, '#d9b79a', 0, 1.6) + [[0, -2.6], [-1.6, -1.4], [1.6, -1.4], [-1.7, 0.8], [0, -0.2], [1.7, 0.8], [-0.9, 2.6], [0.9, 2.6]].map(([a, b]) => C(x + a, y + b, 1.5, '#f6e2cf', 0.5) + FC(x + a - 0.4, y + b - 0.4, 0.5, '#fff')).join(''),
    argan: (x, y) => small(x, y, 3.2, 4, '#cfc04a', '#f4eca0', 8) + L(`M${x - 0.4} ${y + 3.9} l.2 .8`, 1, '#6b4a24') + sprig(x, y - 3.8),
    kiwi: (x, y) => small(x, y, 3.6, 4.6, '#a07a48', '#dcc08e', 12) + L(`M${x - 1} ${y + 1} l.4 1 M${x + 1} ${y - 1} l.4 1 M${x + 0.6} ${y + 2} l.3 .8 M${x - 2.2} ${y + 0.4} l.3 .8`, 0.7, '#74542c') + FC(x - 0.6, y + 4.4, 0.7, '#4a3218'),
    kaki: (x, y) =>
        E(x, y + 0.4, 4.4, 4, '#f0801f', 0, 1.2) +
        FE(x + 1.4, y + 1.8, 2.2, 1.6, '#c9540f', 0.45) +
        FE(x - 2.2, y, 0.9, 1.3, '#ffd6a0', 0.9, 20) +
        P(`M${x} ${y - 4.6} L${x + 1.5} ${y - 3.4} L${x + 3.2} ${y - 3.2} L${x + 1.4} ${y - 1.9} L${x} ${y - 0.9} L${x - 1.4} ${y - 1.9} L${x - 3.2} ${y - 3.2} L${x - 1.5} ${y - 3.4}Z`, '#77a63a', 0.9),
    nutmeg: (x, y) => tail(x, y - 3.8, 2.4) + small(x, y, 3.6, 4, '#efc766', '#fff0b8') + P(`M${x - 0.6} ${y - 2.4} Q${x + 2.4} ${y} ${x + 0.6} ${y + 3.2} Q${x - 1.4} ${y + 0.6} ${x - 0.6} ${y - 2.4}Z`, '#c8402c', 0.8),
    almond: (x, y) => small(x, y, 2.9, 4.2, '#a9c878', '#e2f0bc', 14) + L(`M${x + 1.3} ${y - 3} Q${x + 0.4} ${y + 0.6} ${x - 0.2} ${y + 3.4}`, 0.9, '#6f8f46') + sprig(x + 0.8, y - 3.8, -40),
    longan: (x, y) => tail(x - 2, y - 2, 3.4) + tail(x + 2, y - 1, 3.4) + small(x - 2.1, y, 2.2, 2.2, '#cf9f62', '#f4d9ac') + small(x + 2.2, y + 1, 2.2, 2.2, '#c08c50', '#f0d09c'),
    juniper: (x, y) => [[-2, -0.6], [2.2, 0], [0, 2.8]].map(([a, b]) => small(x + a, y + b, 1.9, 1.9, '#4a5f9a', '#b8c6ec')).join(''),
    elderberry: (x, y) => L(`M${x} ${y - 5} L${x} ${y - 1} M${x} ${y - 4} L${x - 3} ${y - 0.6} M${x} ${y - 4} L${x + 3} ${y - 0.6}`, 1, '#a8446a') + berries(x, y, '#4b2c5e', '#a884c4'),
    aronia: (x, y) => L(`M${x} ${y - 5} L${x} ${y - 1} M${x} ${y - 4} L${x - 3} ${y - 0.6} M${x} ${y - 4} L${x + 3} ${y - 0.6}`, 1, '#5c7a34') + berries(x, y, '#2e3566', '#8c98d0'),
    hazelnut: (x, y) => [[-2.6, -0.2], [2.7, 1.2]].map(([a, b]) => `<g transform="translate(${x + a} ${y + b}) scale(1.24)">` + small(0, 0.6, 2.2, 2.4, '#c98546', '#f6cf9c') + P('M-2.5 0 Q-2.4 -2.8 0 -2.9 Q2.4 -2.8 2.5 0 L1.2 -0.7 L0 0.2 L-1.2 -0.7Z', '#a5c766', 0.8) + '</g>').join(''),
    carob: (x, y) => pod(x, y, '#7a4427', '#b87a4a'),
    tamarind: (x, y) => pod(x, y, '#ad7a4c', '#e2b888'),
    date: (x, y) =>
        L(`M${x} ${y - 6} L${x} ${y}`, 1.3, '#a06a2a') +
        [[-3, -1.6], [3, -1.6], [0, 1], [-2.6, 4], [2.6, 4]].map(([a, b]) => E(x + a, y + b, 2, 2.9, '#b8642a', 0, 1.2) + FC(x + a - 0.6, y + b - 1, 0.6, '#f4c08a')).join(''),
};
for (const id of ['banana', 'papaya', 'coconut', 'date']) LEAVES[id] = ['#72cf60', '#44a644', '#28722c'];
// 1.236.1 : ces arbres portent les mêmes fruits, greffés ou non
['citron', 'crabapple', 'mirabelle', 'mulberry', 'argan', 'kaki', 'nutmeg', 'almond', 'elderberry', 'aronia', 'hazelnut', 'carob', 'tamarind'].forEach(
    id => (fruitExtra[id] = FRUITS[id]),
);
export const fruitOf = id => FRUITS[id] || baseFruit(id);
const OLD = ['#d6d468', '#b4b84a', '#868c2e'];
export const leavesOf = (id, old) => {
    if (old) return OLD;
    if (LEAVES[id]) return LEAVES[id];
    const p = PALETTES[TREE_FAMILY[id]] || PALETTES.orchard;
    return [p.light, p.mid, p.dark];
};
// la ligature de raphia, en travers de la branche
const raffia = (x, y, rot) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    P('M-2 -2.8 L2 -2.8 L2 2.8 L-2 2.8Z', '#f0dba0', 1.2) +
    L('M0 -2.4 L0 2.4', 0.9, '#b08a3e') +
    `</g>`;
const limb = d => L(d, 5.4) + L(d, 2.8, '#8b5a2b');
// une branche prise, dessinée à gauche (la droite en est le miroir, fruits compris)
const bough = (id, old) => {
    const [light, mid, dark] = leavesOf(id, old),
        f = fruitOf(id);
    const puff = 'M3.5 39 C0.5 32 4 24.5 10.5 25 C13.5 19.5 21.5 21 22.5 26.5 C28 28.5 28 37 23 39.5 C20 45 11.5 45.5 9.5 42.5 C6.5 43.5 4 42 3.5 39Z';
    return (
        limb('M30.5 52 Q22 50 17 40') +
        P(puff, mid, 0) +
        F('M4.5 40 C10 43 20 41 22 35 C23.5 31.5 23 28.5 22.5 26.5 C28 28.5 28 37 23 39.5 C20 45 11.5 45.5 9.5 42.5 C6.5 43.5 5 42.5 4.5 40Z', dark, 0.55) +
        FE(11, 28.5, 5, 3, light, 0.7, -16) +
        P(puff, 'none', 2.1) +
        f(10, 33) +
        f(20, 32) +
        (old ? '' : f(14.5, 40)) +
        raffia(24.4, 49.2, 32)
    );
};
// une branche qui n'a pas encore pris : le rameau, sa ligature, trois feuilles
const twig = id => {
    const [light, mid] = leavesOf(id);
    return limb('M30.5 52 Q22 50 15 42') + leaf(15, 43, 10, -170, mid, 0.5) + leaf(15, 42, 11, -112, light, 0.5) + leaf(18, 45, 8, 110, mid, 0.5) + raffia(24.2, 49.4, 32);
};
const mirror = s => `<g transform="translate(64 0) scale(-1 1)">${s}</g>`;

// key : « apple+pear+quince- » (un tiret : la branche n'a pas encore pris)
export function graftedTree(key, stage) {
    const [id, ...br] = key.split('+');
    if (stage === 4) return deadTree();
    const old = stage === 3;
    const f = fruitOf(id);
    // les arbres au dessin commun : les fruits du tronc se rangent au milieu, entre les branches
    const own = treeArt[id] || ['banana', 'coconut', 'papaya'].includes(id);
    const trunk = own ? tree(id, stage) : (old ? oldTreeBase(id) : treeBase(id)) + f(24, 14) + f(39, 13) + f(32, 23) + (old ? '' : f(32, 35) + f(47, 21) + f(17, 20));
    const draw = b => (b.endsWith('-') ? twig(b.slice(0, -1)) : bough(b, old));
    return trunk + (br[0] ? draw(br[0]) : '') + (br[1] ? mirror(draw(br[1])) : '');
}
