// Les Ruches : on touche une case pour l'écarter, encore une fois pour y poser une ruche ; glisser écarte les cases traversées.
import { s } from '../../core/format.js';
import { crossArt, hiveBoardArt } from '../../art/puzzles.js';
import * as G from '../../systems/index.js';
import { byId } from '../dom.js';
import { art } from '../icons.js';
import { thing } from './thing.js';

const CLASH = {
    touch: 'Deux ruches se touchent.',
    row: 'Deux ruches sur la même rangée.',
    col: 'Deux ruches dans la même colonne.',
    zone: 'Deux ruches dans la même parcelle.',
};

export const ruchesUi = {
    rule: () =>
        '<p><b>Une ruche par rangée, par colonne et par parcelle de fleurs.</b> Deux ruches ne se touchent jamais, même en diagonale.</p><p>Touchez une fois pour écarter une case, deux fois pour poser une ruche.</p>',
    board({ p, g }) {
        const mark = c =>
            p.marks[c] === 2 ? thing(g, c, `<i style="animation-delay:${(c % 5) * 0.09}s">${art('ui', 'hive')}</i>`, 'beast pz-hive') : thing(g, c, crossArt());
        return hiveBoardArt(g) + [...G.hiveFaults(g, p).bad].map(c => thing(g, c, '', 'pz-bad')).join('') + Object.keys(p.marks).map(mark).join('');
    },
    line({ p, g }) {
        const { why } = G.hiveFaults(g, p),
            n = G.hivesOf(p).length;
        return why ? { t: CLASH[why], bad: true } : { t: `${n} ruche${s(n)} sur ${g.N}` };
    },
    blank: ({ p }) => !Object.keys(p.marks).length,
    won: ({ g }) => ({ t: 'Les abeilles sont installées', sub: `${g.N} ruches posées` }),
    hint(size, at) {
        const r = G.hiveHint(size, at);
        if (!r) return null;
        const t = r.bad
            ? r.bad > 1
                ? `${r.bad} marques étaient fausses : elles sont retirées.`
                : 'Une marque était fausse : elle est retirée.'
            : 'Cette ruche n’avait pas d’autre place.';
        return { note: { t }, won: r.won };
    },
    down: () => null,
    move(m) {
        const { p } = G.puzzleGame('ruches', m.size);
        for (const c of m.moved ? [m.at] : [m.from, m.at]) if (!p.marks[c]) G.markHive(m.size, c, 1);
        return { changed: true, paint: true };
    },
    up(m) {
        if (m.moved) return null;
        const { p } = G.puzzleGame('ruches', m.size);
        return { changed: true, won: G.markHive(m.size, m.at, ((p.marks[m.at] || 0) + 1) % 3, byId('penin')).won };
    },
};
