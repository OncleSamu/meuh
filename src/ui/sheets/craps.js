// La table de craps (1.286) : le tapis, les mises et les deux dés. Les règles sont dans systems/des.js, l'argent dans systems/tabledes.js.
import { buzz, sfx } from '../../core/bus.js';
import { CHIPS, GRADES } from '../../data/casino.js';
import { CRAPS, ODDS_TIMES, STICK } from '../../data/des.js';
import * as G from '../../systems/index.js';
import { cubeHtml } from '../../art/casino/des.js';
import { chipAt } from '../../art/casino/plaques.js';
import { actions } from '../dom.js';
import { artImg, ico } from '../icons.js';
import { btn, lines } from '../kit.js';
import { reduceMotion } from '../fx.js';
import { refresh, ui } from '../app.js';
import { defineSheet } from '../sheets.js';
import { exact, pickLine, purseHtml, rackHtml } from './cartes.js';

const T = { phase: 'bet', res: null, before: null, say: '', n: 0, timer: 0, spin: [0, 0, 0, 0] };
const chip = () => (CHIPS.some(c => c.v === ui.sel.cpChip) ? ui.sel.cpChip : 25);
const rolling = () => T.phase === 'roll';
// pendant que les dés roulent, le tapis et la bourse disent encore l'avant
const bets = () => (rolling() ? T.before.bets : G.crapsTable().bets);
const point = () => (rolling() ? T.before.point : G.crapsTable().point);
const purse = () => G.casino().purse - (rolling() ? T.res.back : 0);
const pay = ([a, b]) => (b === 1 ? `${a} pour 1` : `${a} pour ${b}`);

function zone(k, inner, cls = '') {
    const v = bets()[k] || 0,
        r = !rolling() && T.res && T.res.out.filter(x => x.k === k),
        won = r && r.length ? r.reduce((a, x) => a + x.ret - x.stake, 0) : 0,
        off = CRAPS[k].off && !point();
    return `<button class="crp-z ${cls}${off && v ? ' off' : ''}${won > 0 ? ' won' : ''}" data-act="cpBet" data-v="${k}" aria-label="${CRAPS[k].name}${v ? `, ${v} plaques posées` : ''}">${inner}${v ? `<span class="crp-chip"><svg viewBox="0 0 30 30" aria-hidden="true">${chipAt(15, 14, 12, G.chipFor(v))}</svg><em>${exact(v)}</em></span>` : ''}${won > 0 ? `<span class="crp-win">+${exact(won)}</span>` : ''}</button>`;
}
const double = n => `<span class="crp-dd">${`<i>${'<b></b>'.repeat(n)}</i>`.repeat(2)}</span>`;
function boardHtml() {
    const p = point();
    return `<div class="crp-board">
        <div class="crp-row six">${[4, 5, 6, 8, 9, 10].map(n => zone('n' + n, `${p === n ? '<u>Point</u>' : ''}<b>${n}</b><small>${pay(CRAPS['n' + n].pay)}</small>`, p === n ? 'pt' : '')).join('')}</div>
        <div class="crp-row four">${['d4', 'd6', 'd8', 'd10'].map((k, i) => zone(k, `${double(i + 2)}<small>${pay(CRAPS[k].pay)}</small>`)).join('')}</div>
        <div class="crp-row three">${['sept', 'craps', 'onze'].map(k => zone(k, `<b>${CRAPS[k].name}</b><small>${pay(CRAPS[k].pay)}</small>`, 'red')).join('')}</div>
        ${zone('champ', '<b>Champ</b><small>2 double · 3 · 4 · 9 · 10 · 11 · 12 triple</small>', 'wide gold')}
        ${zone('contre', '<b>Contre</b><small>Le 12 rend la mise</small>', 'wide')}
        <div class="crp-line">${zone('passe', '<b>Passe</b>', 'pass')}${zone('cotes', `<b>Cotes</b><small>${p ? 'Au vrai prix' : 'Après le point'}</small>`, 'behind')}</div>
    </div>`;
}
const diceHtml = () => {
    const d = G.crapsTable().dice;
    return `<div class="crp-dice${T.n ? ' go' : ''}">${d.map((v, i) => `<div class="de de${i}" style="--sx:${T.spin[i * 2]}deg;--sy:${T.spin[i * 2 + 1]}deg">${cubeHtml(v, 'rouge')}</div>`).join('')}</div>`;
};
function blocksOf() {
    const t = G.crapsTable(),
        h = t.hist.slice(rolling() ? 1 : 0, rolling() ? 9 : 8);
    return [
        ['tray', '<div class="crp-tray"></div>'],
        ['hist', h.length ? `<div class="crp-hist" aria-label="Derniers lancers">${h.map((n, i) => `<b class="${n === 7 ? 'sept' : ''}${i ? '' : ' new'}">${n}</b>`).join('')}</div>` : ''],
        ['dice' + T.n, diceHtml()],
        ['host', `<div class="crp-host"><span class="rl-face">${artImg('villager', 'celestine')}</span><p class="rl-say" aria-live="polite">${T.say}</p></div>`],
        ['board', boardHtml()],
    ];
}
function reveal() {
    T.timer = 0;
    if (!rolling()) return;
    const r = T.res,
        put = s => s.replace('{n}', r.n).replace('{p}', r.point);
    T.phase = 'bet';
    const line = r.was ? (r.n === 7 ? STICK.out : r.over ? STICK.made : STICK.again) : r.n === 7 ? STICK.seven : r.n === 11 ? STICK.onze : r.over ? STICK.craps : STICK.point;
    T.say = put(line);
    if (r.grade) T.say += ` Votre carte passe à « ${GRADES[r.grade].name} ».`;
    if (r.out.length) sfx(r.net > 0 ? (r.net >= 500 && r.net >= (T.before.sum || 1) * 3 ? 'rlBig' : 'rlWin') : r.net < 0 ? 'rlLose' : 'chip');
    else sfx('knock');
    if (r.net > 0) buzz(30);
    refresh();
}
function roll() {
    if (rolling()) return false;
    const t = G.crapsTable(),
        before = { bets: { ...t.bets }, point: t.point, sum: G.crapsStaked() },
        res = G.crapsThrow();
    if (!res) {
        T.say = 'Posez au moins une mise qui joue sur ce lancer.';
        sfx('error');
        return;
    }
    const turns = () => (Math.random() < 0.5 ? -1 : 1) * (540 + Math.floor(Math.random() * 3) * 180);
    Object.assign(T, { res, before, phase: 'roll', say: STICK.roll, n: T.n + 1, spin: [turns(), turns(), turns(), turns()] });
    sfx('dice');
    clearTimeout(T.timer);
    T.timer = setTimeout(reveal, reduceMotion() ? 120 : 1250);
}
function footHtml() {
    if (rolling()) return '<p class="ct-note">Les dés roulent.</p>';
    const t = G.crapsTable(),
        some = G.crapsFreeBets().length,
        again = G.crapsAgainCost();
    const left = some
        ? btn('Reprendre', { act: 'cpTake' })
        : !t.point && again && !G.crapsStaked()
          ? btn(`Remettre (${exact(again)})`, { act: 'cpAgain', disabled: again > purse() })
          : btn('Règles', { act: 'open', data: { sheet: 'cpRules' } });
    if (!G.crapsStaked() && purse() < CHIPS[0].v) return `<p class="ct-note">Votre bourse est vide.</p><div class="rl-btns">${btn('Passer à la caisse', { act: 'casTab', data: { v: 'caisse' }, kind: 'gold', wide: true, icon: ['ui', 'casCaisse'] })}</div>`;
    return `${rackHtml('cpChip', chip(), purse())}<div class="rl-btns">${left}${btn('Lancer les dés', { act: 'cpRoll', kind: 'green', cls: 'grow', disabled: !G.crapsReady() })}</div>`;
}
defineSheet('craps', {
    cls: 'sheet-rl sheet-ct sheet-cp',
    keepImg: true,
    title: () => `${ico(['ui', 'casCraps'])}<span class="rl-title">Le craps</span>${purseHtml(purse())}`,
    open() {
        clearTimeout(T.timer);
        const t = G.crapsTable();
        Object.assign(T, { phase: 'bet', res: null, n: 0, say: t.point ? STICK.point.replace('{n}', t.point) : t.hist.length ? pickLine(STICK.open) : STICK.first });
    },
    render: () => (G.desOpen() ? blocksOf() : []),
    foot: footHtml,
    close: () => clearTimeout(T.timer),
});
defineSheet('cpRules', {
    title: () => `${ico(['ui', 'casCraps'])}Les règles du craps`,
    render: () =>
        lines([
            [['ui', 'casCraps'], 'Posez une mise sur la passe et lancez. Un 7 ou un 11 gagne tout de suite. Un 2, un 3 ou un 12 perd.'],
            [['ui', 'star'], 'Tout autre total devient le point. Relancez : s’il revient avant le 7, la passe gagne une fois la mise. Si le 7 sort d’abord, elle est perdue.'],
            [['ui', 'casPlaques'], `Cotes : une fois le point posé, ajoutez jusqu’à ${ODDS_TIMES} fois votre passe. Elles paient 2 pour 1 sur le 4 et le 10, 3 pour 2 sur le 5 et le 9, 6 pour 5 sur le 6 et le 8. La maison n’y gagne rien.`],
            [['ui', 'casPlaques'], 'Contre : la mise inverse. Elle gagne quand la passe perd, sauf sur le 12 du premier lancer, qui rend la mise.'],
            [['ui', 'casCraps'], 'Les nombres du haut paient chaque fois qu’ils sortent avant le 7. Ils dorment au premier lancer. Misez par 5, ou par 6 sur le 6 et le 8 : les gains sont arrondis à la plaque du dessous.'],
            [['ui', 'casCraps'], 'Les doubles gagnent si le total sort en deux dés pareils, avant le 7 et avant le même total autrement.'],
            [['ui', 'clock'], 'Champ, 7, craps et 11 ne jouent que sur le prochain lancer.'],
            [['villager', 'celestine'], 'La passe, le contre et les cotes sont les mises les plus douces. Le 7 est la plus chère de la table.'],
        ]),
});
export function setupCraps() {
    actions({
        cpChip: (el, d) => {
            ui.sel.cpChip = +d.v;
        },
        cpBet: (el, d) => {
            if (rolling()) return false;
            const no = G.crapsNo(d.v, chip());
            T.res = null;
            if (no) {
                T.say = no;
                sfx('error');
                return;
            }
            G.crapsBet(d.v, chip());
            const z = CRAPS[d.v];
            T.say = z.text ? `${z.name}. ${z.text}` : z.off ? `${z.name} paie ${pay(z.pay)}, s’il sort avant le 7.` : `${z.name} paie ${pay(z.pay)}.`;
            sfx('chip');
            buzz(8);
        },
        cpTake: () => {
            if (rolling() || !G.crapsTake()) return false;
            T.res = null;
            sfx('chips');
        },
        cpAgain: () => {
            if (rolling() || !G.crapsAgain()) return false;
            T.res = null;
            sfx('chips');
        },
        cpRoll: () => roll(),
    });
}
