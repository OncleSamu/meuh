// Écrit les codes du Tour de la vallée (src/data/jourtourcodes.js) à partir de ses étapes (src/data/jourtour.js).
// Une étape dont le code convient encore garde le sien : la ferme ne change pas sous les joueurs. usage : node tools/dev/jour-tour.mjs
import { writeFileSync } from 'node:fs';
import * as G from '../../src/systems/index.js';
import { JOUR_TOUR } from '../../src/data/jourtour.js';
import { JOUR_TOUR_CODES } from '../../src/data/jourtourcodes.js';

const fine = (code, [goal, dur, level, , lock]) => {
    const x = code && G.jourFromCode(code);
    return (
        x &&
        x.cfg &&
        x.cfg.goal === goal &&
        x.cfg.dur === dur &&
        x.cfg.rules.length === level &&
        Object.entries(lock).every(([k, v]) => G.jourValue(x.cfg, k) === v)
    );
};
// ce qui gâcherait une étape écrite d'avance
const HARSH = ['once', 'noPerk', 'blind'];
let n = 0;
const out = JOUR_TOUR.map(c =>
    c.steps.map((s, k) => {
        const old = (JOUR_TOUR_CODES[c.id] || [])[k];
        if (fine(old, s)) return old;
        const [goal, dur, level, , lock] = s,
            rnd = G.jourRng(1276 + 97 * ++n);
        for (let t = 0; t < 60; t++) {
            const x = G.jourCompose({ goal, dur, ...lock }, level, { rnd });
            if (!x.code) throw new Error(`${c.id} ${k + 1} (${goal}) : ${x.why}`);
            const R = G.jourRobot(x.cfg).R;
            // assez de gestes pour ne pas s'ennuyer, un score qui laisse trois paliers
            if (
                x.cfg.rules.some(r => HARSH.includes(r)) ||
                x.cfg.start === 'choice' ||
                (!G.jourTimed(x.cfg) && !['doubles', 'exact'].includes(goal) && x.robot < 8)
            )
                continue;
            if (R.cnt.harv + R.cnt.pick + R.cnt.gather < 25 && !G.jourTimed(x.cfg)) continue;
            return x.code;
        }
        throw new Error(`${c.id} ${k + 1} (${goal}) : aucune ferme`);
    }),
);
writeFileSync(
    new URL('../../src/data/jourtourcodes.js', import.meta.url),
    `// Les fermes du Tour de la vallée, écrites par tools/dev/jour-tour.mjs.\nexport const JOUR_TOUR_CODES = {\n${JOUR_TOUR.map((c, i) => `    ${c.id}: [\n${out[i].map(x => `        '${x}',`).join('\n')}\n    ],`).join('\n')}\n};\n`,
);
console.log(`${out.flat().length} étapes, ${n} écrites`);
