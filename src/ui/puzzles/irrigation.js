// L'Irrigation : on touche un tuyau pour le tourner d'un quart, jusqu'à ce que l'eau du puits arrive à chaque légume.
import { s } from '../../core/format.js';
import { pipeArt, soilArt } from '../../art/puzzles2.js';
import * as G from '../../systems/index.js';
import { byId } from '../dom.js';
import { art } from '../icons.js';
import { thing } from './thing.js';

let turned = -1; // la case qui vient de tourner, pour la voir pivoter

export const irrigationUi = {
    rule: () =>
        '<p><b>Amenez l’eau du puits à tous les légumes.</b> Elle doit passer par tous les tuyaux, sans en laisser un seul à sec.</p><p>Touchez un tuyau pour le tourner.</p>',
    board({ p, g }) {
        const wet = G.pipeWet(g, p.pipes),
            now = turned;
        turned = -1;
        const pipe = (m, c) => thing(g, c, `<i class="${c === now ? 'turn' : ''}">${pipeArt(m, wet.has(c), p.fix[c])}</i>`, 'pz-pipe');
        const veg = c => thing(g, c, `<i style="animation-delay:${(c % 5) * 0.09}s">${art('item', g.vegs[c])}</i>`, `pz-veg${wet.has(+c) ? ' beast' : ' dry'}`);
        return (
            soilArt(g, wet) + p.pipes.map(pipe).join('') + thing(g, g.well, `<i>${art('ui', 'well')}</i>`, 'pz-well') + Object.keys(g.vegs).map(veg).join('')
        );
    },
    line({ p, g }) {
        const wet = G.pipeWet(g, p.pipes),
            all = Object.keys(g.vegs),
            n = all.filter(c => !wet.has(+c)).length,
            dry = g.N ** 2 - wet.size;
        return {
            t: n
                ? `${all.length - n} légume${s(all.length - n)} sur ${all.length} arrosé${s(all.length - n)}`
                : `Encore ${dry} tuyau${dry > 1 ? 'x' : ''} à sec.`,
        };
    },
    blank: ({ p, g }) => p.pipes.every((m, c) => m === g.start[c]),
    won: ({ g }) => ({ t: 'Le potager est arrosé', sub: `${Object.keys(g.vegs).length} légumes servis` }),
    hint(size, at) {
        const r = G.pipeHint(size, at);
        if (!r) return null;
        turned = r.cell;
        return { note: { t: 'Ce tuyau est en place, il ne bouge plus.' }, won: r.won };
    },
    down: () => null,
    move: () => null,
    up(m) {
        if (m.moved) return null;
        const r = G.turnPipe(m.size, m.at, byId('penin'));
        if (r.fixed) return { note: { t: 'Ce tuyau est déjà en place.' } };
        turned = m.at;
        return { changed: true, won: r.won };
    },
};
