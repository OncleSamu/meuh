// La table de blackjack (1.281) : Célestine en face, un villageois de chaque côté, vos cartes en bas.
import { sfx, buzz } from '../../core/bus.js';
import { fmt, s } from '../../core/format.js';
import { CHIPS, GRADES } from '../../data/casino.js';
import { DEALER, PLAYERS } from '../../data/cartes.js';
import { VILLAGERS } from '../../data/village.js';
import * as G from '../../systems/index.js';
import { shoeArt } from '../../art/casino/cartes.js';
import { actions } from '../dom.js';
import { artImg, ico } from '../icons.js';
import { btn, lines } from '../kit.js';
import { ui } from '../app.js';
import { defineSheet } from '../sheets.js';
import { cardHtml, dealer, exact, pickLine, pileHtml, purseHtml, rackHtml } from './cartes.js';

const T = { bet: 0, say: '', talk: null, n: 0, hands: 0, still: new Set() };
const chip = () => (CHIPS.some(c => c.v === ui.sel.bjChip) ? ui.sel.bjChip : 25);
const round = () => G.bjState().r;
const purse = () => G.casino().purse;
const over = () => !round() || round().ph === 'end';

// ---------------- une étape de la donne ----------------
const D = dealer('blackjack', () => {
    const r = round();
    if (!r || G.bjWaiting(r)) return -1;
    const before = r.ph,
        ev = G.bjNext();
    if (ev === 'card' || ev === 'bank') sfx('card');
    if (r.ph === 'ins') T.say = DEALER.ins;
    else if (r.ph === 'end') finish(r);
    else if (r.ph === 'bank' && before !== 'bank') T.say = DEALER.bank;
    else if (G.myTurn(r)) T.say = DEALER.turn;
    if (G.bjWaiting(r)) return -1;
    return ev === 'pass' ? 60 : ev === 'bank' || r.ph === 'bank' ? 760 : before === 'deal' ? 330 : 560;
});
function finish(r) {
    const { t } = G.bjTotal(r.d),
        bj = r.d.length === 2 && t === 21;
    T.say = bj ? 'Blackjack de la banque.' : t > 21 ? `La banque saute à ${t}.` : r.d.length > 1 ? `La banque reste à ${t}.` : 'La banque n’a personne à battre.';
    const side = Math.random() < 0.5 ? 0 : 2,
        id = r.seats[side].who,
        net = G.seatBack(r, side) - G.seatStake(r, side);
    T.talk = net ? { side, text: pickLine(PLAYERS[id][net > 0 ? 'win' : 'lose']) } : null;
    const mine = r.back - r.stake;
    sfx(mine > 0 ? (mine > r.stake ? 'rlBig' : 'rlWin') : mine < 0 ? 'rlLose' : 'chips');
    if (mine > 0) buzz(30);
}

// ---------------- le tapis ----------------
const FELT = `<svg viewBox="0 0 390 600" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><defs><path id="bjA" d="M10 160 Q195 262 380 160"/><path id="bjB" d="M20 187 Q195 288 370 187"/></defs>
<g fill="none" stroke="#f3dfa8" stroke-opacity=".5"><path d="M-10 142 Q195 258 400 142 M-10 188 Q195 304 400 188" stroke-width="1.6"/><path d="M-10 136 Q195 252 400 136" stroke-width=".8"/></g>
<g fill="#f7e3ae" font-family="Nunito,system-ui,sans-serif" font-weight="900" text-anchor="middle"><text font-size="17" letter-spacing=".6"><textPath href="#bjA" startOffset="50%">Le blackjack paie 3 pour 2</textPath></text><text font-size="10.6" letter-spacing=".5" opacity=".8"><textPath href="#bjB" startOffset="50%">La banque tire à 16 et reste à 17 · L’assurance paie 2 pour 1</textPath></text></g></svg>`;
const NAME = id => VILLAGERS[id].name.replace(/^(Mamie|Tonton|Chef|Monsieur|Madame|Capitaine|Frère) /, '');
const verdict = (r, h) => {
    const t = G.bjTotal(h.c).t;
    if (t > 21) return ['Sauté', 'lose'];
    if (r.ph !== 'end') return G.isBlackjack(h) ? ['Blackjack', 'win'] : null;
    const back = G.handBack(h, r.d);
    return back > h.bet ? [G.isBlackjack(h) ? 'Blackjack' : 'Gagné', 'win'] : back === h.bet ? ['Égalité', 'even'] : ['Perdu', 'lose'];
};
const total = h => {
    const { t, soft } = G.bjTotal(h.c);
    return soft && t < 21 && !h.end ? `${t - 10} / ${t}` : t;
};
const tag = (r, h) => {
    const v = verdict(r, h);
    return `<span class="bj-tot${v ? ' ' + v[1] : ''}">${total(h)}${v ? `<small>${v[0]}</small>` : ''}</span>`;
};
// la taille des cartes et le milieu de chacune de vos mains, selon leur nombre
const SIZE = { 1: 1.22, 2: 1.05, 3: 0.86 };
const MINE = { 1: [50], 2: [27, 73], 3: [18, 50, 82] };
function tableBlocks() {
    const r = round(),
        b = G.bjState(),
        out = [
            ['felt', FELT, 'ct-felt'],
            ['shoe', shoeArt, 'ct-shoew'],
            ['host', `<span class="rl-face">${artImg('villager', 'celestine')}</span><p class="rl-say" aria-live="polite">${T.say || pickLine(DEALER.open)}</p>`, 'ct-host'],
        ];
    if (r) {
        r.d.forEach((c, k) => out.push([`d${T.n}_${k}`, cardHtml(c, `--x:calc(50cqw + (${k * 0.56} - .5) * var(--cw) - var(--md, 0px));--y:var(--yd)`)]));
        if (r.d.length) out.push(['dt', `<span class="bj-tot${r.ph === 'end' && G.bjTotal(r.d).t > 21 ? ' lose' : ''}">${G.bjTotal(r.d).t}</span>`, 'bj-dt']);
    }
    [0, 2].forEach((side, j) => {
        const id = r ? r.seats[side].who : b.seats[j],
            h = r && r.seats[side].hands[0],
            on = r && r.ph === 'turn' && r.cur[0] === side,
            talk = T.talk && T.talk.side === side ? `<p>${T.talk.text}</p>` : '';
        out.push([
            'seat' + side,
            `<div class="rl-seat${on ? ' on' : ''}" style="--c:${G.regularColor(id)}">${talk}<span class="rl-face">${artImg('villager', id)}</span><small>${NAME(id)}</small></div>${h && h.c.length ? tag(r, h) : ''}`,
            `bj-seat ${side ? 'left' : 'right'}`,
        ]);
        if (h) h.c.forEach((c, k) => out.push([`s${T.n}_${side}_${k}`, cardHtml(c, `--k:.66;--x:calc(${side ? '3cqw' : '97cqw - .66 * var(--cw) - var(--mr, 0px)'} + ${k * 0.36} * var(--cw));--y:var(--ys)`, { mini: true })]));
    });
    const hands = r ? r.seats[1].hands : [];
    if (!hands.length || !hands[0].c.length)
        out.push(['box', `<button class="bj-box" data-act="bjAdd" aria-label="Poser une plaque"${r && r.ph !== 'end' ? ' disabled' : ''}>${T.bet ? pileHtml(T.bet) : '<span>Votre mise</span>'}</button>`, 'bj-mine']);
    else {
        // une main séparée change la place et la taille des cartes : celles déjà sur le tapis ne sont pas redonnées
        if (T.hands !== hands.length) {
            T.hands = hands.length;
            T.still = new Set(hands.length > 1 ? hands.flatMap((h, i) => h.c.map((c, k) => `${i}_${k}`)) : []);
        }
        // à trois mains, la place manque : la mise s'efface dès que la main a son résultat
        hands.forEach((h, i) => {
            const x = MINE[hands.length][i],
                on = G.myTurn(r) && r.cur[1] === i,
                k0 = SIZE[hands.length];
            h.c.forEach((c, k) => out.push([`m${T.n}_${hands.length}_${i}_${k}`, cardHtml(c, `--k:${k0};--x:calc(${x}cqw + (${k * 0.36} - .5) * ${k0} * var(--cw) - var(--m${i}, 0px));--y:calc(var(--ym) - ${k * 0.05} * var(--cw))`), (on ? 'c-on' : '') + (T.still.has(`${i}_${k}`) ? ' c-still' : '')]));
            out.push([`mt${i}`, `<div style="left:${x}cqw">${tag(r, h)}${hands.length > 2 && verdict(r, h) ? '' : `<div class="bj-bet${h.dbl ? ' dbl' : ''}">${pileHtml(h.bet)}</div>`}</div>`, 'bj-mt']);
        });
    }
    if (r && r.ins) out.push(['insb', `<span class="chip">Assurance ${exact(r.ins)}</span>`, 'bj-ins']);
    if (r && r.ph === 'end') {
        const net = r.back - r.stake;
        out.push([
            'res' + T.n,
            `<div class="rl-res"><span>${net > 0 ? `Vous gagnez <b>${exact(net)}</b> plaque${s(net)}` : net === 0 ? 'Vous reprenez votre mise' : r.back ? `La banque vous rend <b>${exact(r.back)}</b> plaque${s(r.back)} sur ${exact(r.stake)}` : `Perdu : <b>${exact(r.stake)}</b> plaque${s(r.stake)}`}${r.grade ? `<small>Votre carte passe à « ${GRADES[r.grade].name} »</small>` : ''}</span></div>`,
            'ct-res',
        ]);
    }
    return out;
}

function footHtml() {
    const r = round();
    if (over()) {
        const last = Math.min(G.bjState().last, G.bjLimit());
        const row = T.bet
            ? `${btn('Annuler', { act: 'bjClear' })}${btn('Doubler', { act: 'bjTwice', disabled: T.bet * 2 > Math.min(purse(), G.bjLimit()) })}${btn(`Jouer (${exact(T.bet)})`, { act: 'bjDeal', kind: 'green', cls: 'grow' })}`
            : purse() < CHIPS[0].v
              ? btn('Passer à la caisse', { act: 'casTab', data: { v: 'caisse' }, kind: 'gold', wide: true, icon: ['ui', 'casCaisse'] })
              : `${btn('Règles', { act: 'open', data: { sheet: 'bjRules' } })}${btn(last ? `Rejouer (${exact(last)})` : 'Posez votre mise', { act: 'bjAgain', kind: last ? 'gold' : '', cls: 'grow', disabled: !last || last > purse() })}`;
        return `${rackHtml('bjChip', chip(), purse() - T.bet)}<div class="rl-btns">${row}</div>`;
    }
    if (r.ph === 'ins')
        return `<p class="ct-note">L’assurance coûte la moitié de votre mise. Elle paie si la banque a un blackjack.</p><div class="rl-btns">${btn('Sans assurance', { act: 'bjMove', data: { v: 'noins' }, cls: 'grow' })}${btn(`Assurer (${exact(Math.floor(r.seats[1].hands[0].bet / 2))})`, { act: 'bjMove', data: { v: 'ins' }, kind: 'gold', cls: 'grow', disabled: !G.canDo(r, 'ins', purse()) })}</div>`;
    if (G.myTurn(r)) {
        const can = w => !G.canDo(r, w, purse());
        return `<div class="rl-btns">${btn('Doubler', { act: 'bjMove', data: { v: 'double' }, cls: 'grow', disabled: can('double') })}${btn('Séparer', { act: 'bjMove', data: { v: 'split' }, cls: 'grow', disabled: can('split') })}</div><div class="rl-btns">${btn('Rester', { act: 'bjMove', data: { v: 'stand' }, kind: 'gold', cls: 'grow', size: 'lg' })}${btn('Carte', { act: 'bjMove', data: { v: 'hit' }, kind: 'green', cls: 'grow', size: 'lg' })}</div>`;
    }
    return `<p class="ct-note">${r.ph === 'deal' ? 'Célestine donne les cartes.' : r.ph === 'bank' ? 'La banque joue.' : r.seats[r.cur[0]].who === 'me' ? 'Vos cartes arrivent.' : `${NAME(r.seats[r.cur[0]].who)} joue.`}</p><div class="rl-btns">${btn('Accélérer', { act: 'bjFast', wide: true })}</div>`;
}

function deal(bet) {
    if (!G.bjDeal(bet)) {
        sfx('error');
        return false;
    }
    T.bet = 0;
    T.n++;
    T.hands = 0;
    T.talk = null;
    const fresh = G.bjState().fresh;
    T.say = fresh ? DEALER.shuffle : DEALER.deal;
    sfx(fresh ? 'shuffle' : 'chips');
    D.go(fresh ? 900 : 380);
    return true;
}

defineSheet('blackjack', {
    cls: 'sheet-rl sheet-ct sheet-bj',
    keepImg: true,
    title: () => `${ico(['ui', 'casBlackjack'])}<span class="rl-title">Le blackjack</span>${purseHtml(purse() - (over() ? T.bet : 0))}`,
    open() {
        T.n++;
        T.bet = 0;
        T.talk = null;
        const b = G.bjState();
        if (b.r && b.r.ph === 'end') b.r = null;
        T.say = b.r ? (b.r.ph === 'ins' ? DEALER.ins : G.myTurn(b.r) ? DEALER.turn : DEALER.deal) : b.last ? pickLine(DEALER.open) : DEALER.first;
    },
    render(_, sh) {
        if (!G.blackjackOpen()) return [];
        const r = round();
        // chaque main reste centrée : les cartes glissent vers la gauche quand il en arrive une
        const body = sh.el.querySelector('.sheet-body');
        const shift = (name, n, k) => body.style.setProperty(name, `calc(${(Math.max(0, n - 1) * k).toFixed(3)} * var(--cw))`);
        shift('--md', r ? r.d.length : 0, 0.28);
        shift('--mr', r ? r.seats[0].hands[0].c.length : 0, 0.36);
        const mine = r ? r.seats[1].hands : [];
        for (let i = 0; i < 3; i++) shift('--m' + i, mine[i] ? mine[i].c.length : 0, 0.18 * (SIZE[mine.length] || 1));
        if (r && !G.bjWaiting(r)) D.go(500);
        return tableBlocks();
    },
    foot: footHtml,
    close: () => D.stop(),
});

defineSheet('bjRules', {
    title: () => `${ico(['ui', 'casBlackjack'])}Les règles du blackjack`,
    render: () =>
        lines([
            [['ui', 'casBlackjack'], 'Approchez de 21 sans le dépasser, et faites mieux que la banque. Les figures valent 10, l’as 1 ou 11.'],
            [['ui', 'star'], 'Un as et une carte de dix d’entrée font un blackjack, payé 3 plaques pour 2.'],
            [['ui', 'casPlaques'], 'Doubler : vous ajoutez une mise égale et recevez une seule carte.'],
            [['ui', 'casCartes'], 'Séparer : deux cartes de même valeur font deux mains, avec une mise égale sur chacune. Trois mains au plus. Un as séparé ne reçoit qu’une carte.'],
            [['ui', 'casCaisse'], 'Assurance : si la banque montre un as, vous pouvez miser la moitié de votre mise. Elle paie 2 pour 1 si la banque a un blackjack.'],
            [['villager', 'celestine'], 'La banque joue en dernier. Elle tire jusqu’à 16 et reste à 17.'],
            [['ui', 'casCartes'], 'Célestine joue avec six jeux et les bat quand il en reste moins du quart.'],
        ]) + `<p class="muted">Votre carte de membre permet de miser jusqu’à ${fmt(G.bjLimit())} plaques par main.</p>`,
});

export function setupBlackjack() {
    actions({
        bjChip: (el, d) => {
            ui.sel.bjChip = +d.v;
            if (over() && round()) G.bjState().r = null;
        },
        bjAdd: () => {
            if (!over()) return false;
            G.bjState().r = null;
            const n = T.bet + chip();
            if (n > purse() || n > G.bjLimit()) {
                T.say = n > purse() ? 'Il vous manque des plaques pour cette mise.' : `${exact(G.bjLimit())} plaques au plus à cette table.`;
                sfx('error');
                return false;
            }
            T.bet = n;
            sfx('chip');
            buzz(8);
        },
        bjClear: () => {
            T.bet = 0;
            sfx('chip');
        },
        bjTwice: () => {
            if (T.bet * 2 > Math.min(purse(), G.bjLimit())) return false;
            T.bet *= 2;
            sfx('chips');
        },
        bjDeal: () => over() && T.bet > 0 && deal(T.bet),
        bjAgain: () => over() && deal(Math.min(G.bjState().last, G.bjLimit())),
        bjMove: (el, d) => {
            const r = round();
            if (!r || !G.bjPlay(d.v)) return false;
            sfx(d.v === 'hit' ? 'card' : d.v === 'stand' || d.v === 'noins' ? 'knock' : 'chips');
            if (G.myTurn(r)) T.say = DEALER.turn;
            else D.go(d.v === 'hit' || d.v === 'double' ? 620 : 350);
        },
        bjFast: () => {
            D.stop();
            D.fast = true;
            D.go(40);
        },
    });
}
