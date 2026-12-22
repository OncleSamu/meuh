// 1.235 : l'arbre greffé. Le tronc garde son dessin ; chaque branche sort du tronc, liée au raphia, avec le feuillage
// et les fruits de son espèce. Une branche qui n'a pas encore pris n'est qu'un rameau de quelques feuilles.
import { C, E, F, FC, FE, L, P, leaf } from '../kit.js';
import { PALETTES, TREE_FAMILY, deadTree, fruitOf as baseFruit, grapeBunch, oldTreeBase, olive, tree, treeArt, treeBase } from '../plants.js';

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
// les fruits qui n'existaient que dans le dessin de leur arbre
const FRUITS = {
    grape: (x, y) => grapeBunch(x, y, 0.4),
    olive: (x, y) => olive(x - 2, y, -12) + olive(x + 3, y + 1.5, 14, '#3a2f3a'),
    banana: (x, y) =>
        [-3.4, 0, 3.4].map(d => P(`M${x + d * 0.3} ${y - 5} Q${x + d * 1.7 + 2.6} ${y} ${x + d * 1.2} ${y + 5.4} Q${x + d * 1.2 - 3.6} ${y + 1} ${x + d * 0.3 - 1.4} ${y - 4.6}Z`, '#ffd844', 1.4)).join('') +
        FC(x, y - 5, 1.5, '#6b7a3a'),
    papaya: (x, y) =>
        P(`M${x} ${y - 5.4} C${x + 3.4} ${y - 4.6} ${x + 4.8} ${y - 0.4} ${x + 4} ${y + 3} C${x + 2.6} ${y + 6.4} ${x - 2.6} ${y + 6.4} ${x - 4} ${y + 3} C${x - 4.8} ${y - 0.4} ${x - 3.4} ${y - 4.6} ${x} ${y - 5.4}Z`, '#f59a35', 1.7) +
        FE(x - 1.2, y - 1.6, 1.5, 2.4, '#d6e05a', 0.75) +
        FC(x - 1.6, y + 1.8, 0.8, '#fff', 0.55),
    coconut: (x, y) => C(x, y, 5, '#8a5a34', 1.8) + FC(x - 1.6, y - 0.6, 0.9, '#3a2618') + FC(x + 1.4, y - 0.8, 0.9, '#3a2618') + FC(x, y + 1.6, 0.9, '#3a2618') + FC(x - 2, y - 2.8, 1, '#d6a878', 0.8),
    date: (x, y) =>
        L(`M${x} ${y - 6} L${x} ${y}`, 1.3, '#a06a2a') +
        [[-3, -1.6], [3, -1.6], [0, 1], [-2.6, 4], [2.6, 4]].map(([a, b]) => E(x + a, y + b, 2, 2.9, '#b8642a', 0, 1.2) + FC(x + a - 0.6, y + b - 1, 0.6, '#f4c08a')).join(''),
};
for (const id of ['banana', 'papaya', 'coconut', 'date']) LEAVES[id] = ['#72cf60', '#44a644', '#28722c'];
const fruitOf = id => FRUITS[id] || baseFruit(id);
const OLD = ['#d6d468', '#b4b84a', '#868c2e'];
const leavesOf = (id, old) => {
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
