// Les Sentiers : on tire un chemin du doigt, de la bête à sa mangeoire ou l'inverse ; le toucher le raccourcit.
import { s } from '../../core/format.js';
import { TRAIL_BEASTS } from '../../data/puzzles.js';
import { trailBoardArt, troughArt } from '../../art/sentiers.js';
import * as G from '../../systems/index.js';
import { byId } from '../dom.js';
import { art } from '../icons.js';
import { thing } from './thing.js';

const nameOf = k => TRAIL_BEASTS[k].name,
    of = k => `de ${nameOf(k)}`.replace('de le ', 'du '),
    cap = t => t[0].toUpperCase() + t.slice(1);
const reason = r =>
    ({
        cross: 'Un autre sentier passe déjà par là.',
        beast: `${cap(nameOf(r.who || 'cow'))} est sur le passage.`,
        trough: `C’est la mangeoire ${of(r.who || 'cow')}.`,
    })[r.why];
const fixed = k => ({ t: `Le sentier ${of(k)} est en place.` });

export const sentiersUi = {
    rule: () =>
        '<p><b>Reliez chaque bête à la mangeoire de sa couleur, sans croiser les sentiers.</b></p><p>Glissez le doigt de l’une à l’autre. Touchez une bête pour effacer son sentier.</p>',
    board({ p, g }) {
        const list = g.beasts.map((k, i) => ({ cells: p.paths[i], color: TRAIL_BEASTS[k].color, ends: G.trailEnds(g, i), fixed: p.fix[i] }));
        return (
            trailBoardArt(g, list) +
            g.beasts
                .map((k, i) => {
                    const [beast, trough] = G.trailEnds(g, i);
                    return (
                        thing(g, beast, `<i style="animation-delay:${i * 0.09}s">${art('animal', k)}</i>`, 'pz-trail beast') +
                        thing(g, trough, `<i>${troughArt(TRAIL_BEASTS[k].food, TRAIL_BEASTS[k].color)}</i>`, 'pz-trail')
                    );
                })
                .join('')
        );
    },
    line({ p, g }) {
        const n = g.sol.filter((_, i) => G.trailDone(g, p, i)).length;
        return { t: `${n} bête${s(n)} sur ${g.sol.length} à ${n > 1 ? 'leur' : 'sa'} mangeoire` };
    },
    blank: ({ p }) => !Object.values(p.paths).some(l => l.length > 1),
    won: ({ g }) => ({ t: 'Tout le monde mange', sub: `${g.sol.length} bêtes à leur mangeoire` }),
    hint(size, at) {
        const r = G.trailHint(size, at);
        return r && { note: { t: `Le sentier ${of(r.beast)} est tracé, il ne bouge plus.` }, won: r.won };
    },
    down(m) {
        const r = G.trailTake(m.size, m.at),
            { g } = G.puzzleGame('sentiers', m.size);
        if (r.fixed) return { note: fixed(g.beasts[r.i]), paint: true };
        m.hold = r.i;
        return r.i === undefined ? null : { changed: r.changed, paint: true };
    },
    move(m) {
        if (m.hold === undefined) return null;
        const r = G.trailTo(m.size, m.hold, m.at, byId('penin'));
        return { note: reason(r) ? { t: reason(r), bad: true } : null, changed: true, won: r.won, paint: true };
    },
    up(m) {
        if (m.hold !== undefined) G.trailDrop(m.size, m.hold);
        return null;
    },
};
