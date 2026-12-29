// Le robot des fermes à histoire : il sert à régler les chapitres, et à vérifier qu'une ferme écrite par un joueur se finit.
import { jourReach, jourStep } from './jour.js';
import { robotTurn } from './jourgen.js';
import { histBegin, histCanGive, histChapter, histChoices, histChoose, histDebt, histEstate, histGive, histGo, histPay, histScene, histSell } from './hist.js';

// pick(options, R) : le choix qu'il fait ; turn : un tour de ses gestes toutes les n secondes
export function histRobot(h, { turn = 8, pick = l => l[0], seed = 7, sell = true } = {}) {
    const R = histBegin(h, true, seed),
        times = [];
    R.wide = 2;
    R.robot = true;
    R.turn = turn;
    let reach = null;
    for (let guard = 0; !R.done && guard < 60000; guard++) {
        const s = histScene(R);
        if (s) {
            if (s.k === 'end') {
                const H = R.hist;
                times.push({ n: H.n, t: histChapter(R).t, res: s.res, used: (R.t - H.from) / (H.due - H.from), sec: H.due - H.from, took: s.took });
            }
            const opts = histChoices(R).filter(o => !o.cost || o.cost <= R.money);
            if (opts.length) histChoose(R, pick(opts, R).id);
            else histGo(R);
            reach = null;
            continue;
        }
        if (R.t % turn === 0) {
            reach = reach || [...jourReach(R)];
            robotTurn(R, reach);
            if (!histScene(R) && histCanGive(R)) histGive(R);
            if (!histScene(R) && histDebt(R)) payDay(R, sell);
        }
        if (!histScene(R)) jourStep(R, 1);
    }
    return { R, times, end: R.hist.end, ok: R.hist.ok };
}
// il garde de quoi semer, paie quand le compte y est, et vend le moins utile quand l'heure approche
function payDay(R, sell) {
    const debt = histDebt(R),
        late = R.hist.due - R.t < 25;
    if (R.money >= debt + (late ? 0 : 40)) return histPay(R);
    if (!late || !sell) return false;
    for (let k = 0; k < 12 && R.money < debt; k++) {
        const x =
            histEstate(R)
                .filter(e => !e.key.startsWith('own'))
                .sort((a, b) => a.price - b.price)
                .find(e => e.price >= debt - R.money) || histEstate(R).sort((a, b) => b.price - a.price)[0];
        if (!x || !histSell(R, x.key)) break;
    }
    return R.money >= debt && histPay(R);
}
