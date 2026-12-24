// La Tournée : on mène le camion au doigt, d'un seul trait ; revenir en arrière efface la route.
import { s } from '../../core/format.js';
import { tourBoardArt } from '../../art/puzzles.js';
import * as G from '../../systems/index.js';
import { byId } from '../dom.js';
import { art } from '../icons.js';
import { thing } from './thing.js';

const reason = r =>
    ({
        hedge: 'Une haie barre le passage.',
        seen: 'Le camion est déjà passé par là.',
        order: `D’abord la maison ${r.want}.`,
        end: 'Le camion est arrivé : reculez pour prendre un autre chemin.',
    })[r.why];
// le camion regarde vers la droite, sauf si son dernier pas de côté allait à gauche
function goesLeft(path) {
    for (let i = path.length - 1; i > 0; i--) if (Math.abs(path[i] - path[i - 1]) === 1) return path[i] < path[i - 1];
    return false;
}
const drive = m => {
    const r = G.tourTo(m.size, m.at, byId('penin'));
    return { note: r.why ? { t: reason(r), bad: true } : null, changed: true, won: r.won, paint: true };
};

export const tourneeUi = {
    rule: () =>
        '<p><b>Le camion passe par toutes les cases du champ, d’un seul trait.</b> Il s’arrête aux maisons dans l’ordre et ne traverse pas les haies.</p><p>Partez de la maison 1 et glissez le doigt. Revenez en arrière pour effacer.</p>',
    board({ p, g }) {
        const house = (c, i) => thing(g, c, `<i>${art('ui', 'house')}</i><b>${i + 1}</b>`, `pz-house${p.path.includes(c) ? ' home' : ''}`);
        return (
            tourBoardArt(g, p.path) +
            g.stops.map(house).join('') +
            thing(g, p.path[p.path.length - 1], `<i${goesLeft(p.path) ? ' class="flip"' : ''}>${art('truck', '')}</i>`, 'pz-truck')
        );
    },
    line({ p, g }) {
        const n = g.N ** 2 - p.path.length;
        return {
            t:
                p.path[p.path.length - 1] === g.stops[g.stops.length - 1]
                    ? `Arrivée trop tôt : il reste ${n} case${s(n)}.`
                    : `Encore ${n} case${s(n)} à parcourir.`,
        };
    },
    blank: ({ p }) => p.path.length < 2,
    won: ({ g }) => ({ t: 'La tournée est finie', sub: `${g.stops.length} maisons servies` }),
    hint(size, at) {
        const r = G.tourHint(size, at);
        return r && { note: { t: r.bad ? 'Le camion s’était trompé de chemin : il recule.' : 'Le camion avance de quelques cases.' }, won: r.won };
    },
    down: m => (G.tourBack(m.size, m.at) ? { changed: true, paint: true } : drive(m)),
    move: drive,
    up: () => null,
};
