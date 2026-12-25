// Jour et Nuit : on touche une case pour y mettre le soleil, encore une fois pour la lune, une troisième pour la vider.
import { s } from '../../core/format.js';
import { moonArt, nightBoardArt, nightSignsArt } from '../../art/puzzles2.js';
import * as G from '../../systems/index.js';
import { byId } from '../dom.js';
import { art } from '../icons.js';
import { thing } from './thing.js';

const reason = w =>
    w.t === 'three'
        ? `Trois ${w.v === 1 ? 'soleils' : 'lunes'} à la suite.`
        : w.t === 'many'
          ? `Trop de ${w.v === 1 ? 'soleils' : 'lunes'} ${w.row ? 'sur cette rangée' : 'dans cette colonne'}.`
          : w.same
            ? 'Le signe = veut deux cases pareilles.'
            : 'Le signe × veut deux cases différentes.';

export const nuitUi = {
    rule: ({ g }) =>
        `<p><b>${g.N / 2} soleils et ${g.N / 2} lunes sur chaque rangée et chaque colonne, jamais trois pareils à la suite.</b></p><p>Entre deux cases, = les veut pareilles et × différentes. Touchez une fois pour le soleil, deux fois pour la lune.</p>`,
    board({ p, g }) {
        const sky = c => {
            const v = G.nightAt(g, p, c);
            return v ? thing(g, c, `<i style="animation-delay:${(c % 5) * 0.09}s">${v === 1 ? art('ui', 'w_sun') : moonArt()}</i>`, 'beast pz-sky') : '';
        };
        return (
            nightBoardArt(g, c => G.nightAt(g, p, c)) +
            [...G.nightFaults(g, p).bad].map(c => thing(g, c, '', 'pz-bad')).join('') +
            g.sol.map((v, c) => sky(c)).join('') +
            nightSignsArt(g)
        );
    },
    line({ p, g }) {
        const { why } = G.nightFaults(g, p),
            n = G.nightLeft(g, p);
        return why ? { t: reason(why), bad: true } : { t: `Encore ${n} case${s(n)} à remplir.` };
    },
    blank: ({ p }) => !Object.keys(p.marks).length,
    won: ({ g }) => ({ t: 'Le ciel est complet', sub: `${g.N ** 2 / 2} soleils et ${g.N ** 2 / 2} lunes` }),
    hint(size, at) {
        const r = G.nightHint(size, at);
        if (!r) return null;
        const t = r.bad
            ? r.bad > 1
                ? `${r.bad} cases étaient fausses : elles sont vidées.`
                : 'Une case était fausse : elle est vidée.'
            : `Cette case ne pouvait être que ${r.v === 1 ? 'le soleil' : 'la lune'}.`;
        return { note: { t }, won: r.won };
    },
    down: () => null,
    move: () => null,
    up(m) {
        if (m.moved) return null;
        const { p, g } = G.puzzleGame('nuit', m.size);
        if (g.start[m.at]) return { note: { t: 'Cette case est donnée, elle ne change pas.' } };
        return { changed: true, won: G.markNight(m.size, m.at, ((p.marks[m.at] || 0) + 1) % 3, byId('penin')).won };
    },
};
