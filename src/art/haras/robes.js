// Les robes, les marques et les trois âges du cheval (1.24.2), et les icônes de l'élevage.
import { C, HL, L, P, R, SHADOW, svg, ui } from '../kit.js';
import { foalOf, horseOf } from '../animaux/cheval.js';
import { bete } from '../animaux/outils.js';
const MN = '#3a2618';
// les robes : corps, crins, jambes
export const ROBES = {
    bai: { name: 'Bai', K: '#a8693a', M: '#3a2618', G: '#4a2c18' },
    baibrun: { name: 'Bai brun', K: '#6b3a1e', M: '#2a1a10', G: '#2a1a10' },
    alezan: { name: 'Alezan', K: '#bf6228', M: '#8e3f1c', G: '#a24e1e' },
    noir: { name: 'Noir', K: '#35302f', M: '#1a1616', G: '#1a1616' },
    gris: { name: 'Gris', K: '#c9ced6', M: '#9aa3ad', G: '#aab1bb', dapple: true },
    palomino: { name: 'Palomino', K: '#e3b75e', M: '#f6ecd2', G: '#d9a94a' },
    isabelle: { name: 'Isabelle', K: '#d9a15a', M: '#3a2618', G: '#3a2618' },
    creme: { name: 'Crème', K: '#f1e3c2', M: '#fff7e0', G: '#e8d6aa' },
    rouan: { name: 'Rouan', K: '#8f5a45', M: '#3a2618', G: '#4a2c18', roan: true },
    aubere: { name: 'Aubère', K: '#b8683f', M: '#8e3f1c', G: '#a24e1e', roan: true },
    louvet: { name: 'Louvet', K: '#cfaa70', M: '#3a2618', G: '#3a2618', dorsal: true },
};
// une robe et ses marques, sur le cheval adulte
export const horseR = (r, marks = []) => horseOf(r, marks);
// ---------- icônes (64 × 64) ----------
const ic = inner => svg(inner, '0 0 64 64');
export const IC = {
    saillie: () =>
        SHADOW(32, 58, 20, 2.5) +
        P('M32 54 C10 38 8 18 20 12 C26 9 31 13 32 18 C33 13 38 9 44 12 C56 18 54 38 32 54Z', '#f59ab1', 2.6) +
        L('M24 24 Q32 34 40 24', 2.4, '#fff') +
        HL(22, 20, 5, 3, -30, 0.55),
    retraite: () =>
        SHADOW(32, 58, 22, 2.5) +
        P('M8 38 Q8 24 32 24 Q56 24 56 38 L56 46 L8 46Z', '#6cc04a', 2.6) +
        L('M14 38 Q32 32 50 38', 2, '#fff') +
        [
            [16, 30],
            [26, 26],
            [38, 26],
            [48, 30],
        ]
            .map(([x, y], i) => C(x, y, 3.2, ['#e8364b', '#ffd23f', '#fff', '#f59ab1'][i], 1.6))
            .join('') +
        R(18, 46, 28, 10, 3, '#a8693a', 2.4) +
        L('M24 51 L40 51', 2, '#ffd23f'),
    arbre: () =>
        SHADOW(32, 60, 20, 2.5) +
        L('M32 56 L32 30 M32 40 L16 24 M32 40 L48 24 M16 24 L10 12 M16 24 L22 12 M48 24 L42 12 M48 24 L54 12', 3.6, '#7a4a2a') +
        [
            [10, 10],
            [22, 10],
            [42, 10],
            [54, 10],
            [32, 26],
        ]
            .map(([x, y], i) => C(x, y, 5.6, i === 4 ? '#ffd23f' : '#6cc04a', 2))
            .join(''),
    ecusson: () =>
        SHADOW(32, 60, 20, 2.5) +
        P('M32 4 L56 12 L56 34 Q56 52 32 60 Q8 52 8 34 L8 12Z', '#3f6fb5', 2.8) +
        P('M32 10 L50 16 L50 34 Q50 47 32 54 Q14 47 14 34 L14 16Z', '#fff7e0', 2) +
        P('M32 16 L35 24 L43 24 L37 29 L39 37 L32 32 L25 37 L27 29 L21 24 L29 24Z', '#ffd23f', 1.8),
    couronne: () =>
        SHADOW(32, 58, 22, 2.5) +
        C(32, 34, 18, 'none', 6).replace(`stroke="${MN}"`, 'stroke="#3f8f2e"') +
        C(32, 34, 18, 'none', 2) +
        [
            [14, 34, '#e8364b'],
            [22, 18, '#ffd23f'],
            [42, 18, '#fff'],
            [50, 34, '#f59ab1'],
            [32, 52, '#c07ae0'],
        ]
            .map(([x, y, c]) => C(x, y, 4.4, c, 1.8))
            .join(''),
    cadre: () => SHADOW(32, 60, 22, 2.5) + R(8, 8, 48, 46, 4, '#a8693a', 2.8) + R(14, 14, 36, 34, 2, '#bfe6f5', 2) + R(24, 54, 16, 6, 2, '#ffd23f', 1.8),
    poulain: () => SHADOW(32, 58, 18, 2.5) + `<g transform="scale(0.8) translate(6 6)">${foalOf(ROBES.alezan, 0)}</g>`,
};
export const icSvg = k => ic(IC[k]());

// ---------- branchement dans le jeu ----------
// la clé « bai.etoile+balzanes.1 » (robe, marques, âge : 0 poulain, 1 jeune, rien ou 2 adulte) arrive dans o.robe, o.marks, o.stage
// le cheval du pré, et le cheval de sport avec sa tenue (les écuries) : le même dessin, avec les mêmes gènes
const PIECES = {
    horse: [],
    horseS: [],
    horseSdress: ['padDress', 'saddleDress', 'stirrup', 'bridle'],
    horseSjump: ['padJump', 'saddleJump', 'stirrup', 'bridle'],
    horseSrace: ['padRace', 'saddleRace', 'bridle'],
    horseScover: ['blanket'],
    horseSshoes: ['shoes'],
};
for (const [id, pieces] of Object.entries(PIECES)) {
    const draw = o => {
        // sans robe connue (icônes, catalogue) : un bai à liste blanche
        const r = ROBES[o.robe] || ROBES.bai;
        const marks = o.robe ? o.marks || [] : ['liste'];
        if (o.baby || o.stage === 0 || o.stage === 1) return foalOf(r, o.stage || 0, marks, o);
        return horseOf(r, marks, o, pieces);
    };
    bete(id, [draw, draw]);
}
Object.assign(ui, {
    hSaillie: IC.saillie,
    hRetraite: IC.retraite,
    hArbre: IC.arbre,
    hEcusson: IC.ecusson,
    hCouronne: IC.couronne,
    hCadre: IC.cadre,
    hPoulain: IC.poulain,
});
