// La table de poker (1.281) : quatre villageois, un tapis ovale, et une partie de Texas Hold'em sans limite.
import { sfx, buzz } from '../../core/bus.js';
import { s } from '../../core/format.js';
import { GRADES } from '../../data/casino.js';
import { PLAYERS, POKER_TABLES } from '../../data/cartes.js';
import { TOURNOI } from '../../data/tournoi.js';
import { PLATE } from '../../data/gages.js';
import { ITEMS } from '../../data/items.js';
import { VILLAGERS } from '../../data/village.js';
import * as G from '../../systems/index.js';
import { buttonChip } from '../../art/casino/cartes.js';
import { assiette } from '../../art/casino/gages.js';
import { actions } from '../dom.js';
import { artImg, ico } from '../icons.js';
import { btn, card, lines, section } from '../kit.js';
import { defineSheet } from '../sheets.js';
import { cardHtml, dealer, exact, pickLine, pileHtml, purseHtml } from './cartes.js';

const T = { n: 0, to: 0, talk: null, say: '' };
// la table à l'écran : celle du cercle, ou celle du tournoi (1.284). Même tapis, mêmes gestes ; seule la partie change.
const CASH = { k: () => G.pokerState(), next: () => G.pokerNext(), me: (w, to) => G.pokerMe(w, to), unit: 'plaque' };
const TOUR = { k: () => G.trnTable(), next: () => G.trnNext(), me: (w, to) => G.trnMe(w, to), unit: 'jeton', tour: true };
let S = CASH;
const hand = () => (S.k() ? S.k().h : null);
// la place d'un joueur autour du tapis : au tournoi, des places se vident
const spot = (h, i) => h.p[i].place ?? i;
const NAME = id => VILLAGERS[id].name.replace(/^(Mamie|Tonton|Chef|Monsieur|Madame|Capitaine|Frère) /, '');
const myTurn = h => h && h.ph === 'act' && h.cur === 0;
const BEATS = ['', 'Le flop', 'Le turn', 'La rivière'];

// ---------------- une étape de la partie ----------------
const step = src => () => {
    S = src;
    const h = hand();
    if (!h || h.ph === 'end' || myTurn(h)) return -1;
    const who = h.ph === 'act' ? h.cur : -1,
        ev = S.next();
    T.talk = null;
    if (who > 0) {
        const id = h.p[who].id,
            kind = ev === 'raise' ? 'raise' : ev === 'fold' ? 'fold' : ev === 'call' ? 'call' : '';
        if (kind && Math.random() < (kind === 'raise' ? 0.55 : 0.22)) T.talk = { i: spot(h, who), text: pickLine(PLAYERS[id][kind]) };
        sfx(ev === 'fold' ? 'card' : ev === 'check' ? 'knock' : ev === 'raise' ? 'chips' : 'chip');
    } else if (ev === 'card') sfx('card');
    if (h.ph === 'end') finish(h);
    if (h.ph === 'end') return -1;
    if (myTurn(h)) {
        T.to = 0;
        buzz(10);
        return -1;
    }
    return h.ph === 'street' ? 850 : who < 0 ? 900 : 620 + Math.random() * 500;
};
const dealers = { cash: dealer('poker', step(CASH)), tour: dealer('tournoi', step(TOUR)) };
const D = () => (S.tour ? dealers.tour : dealers.cash);
function finish(h) {
    const net = h.p[0].won - h.p[0].put,
        champ = h.p.findIndex(x => x.champ);
    if (champ > 0) T.talk = { i: spot(h, champ), text: pickLine(PLAYERS[h.p[champ].id].win) };
    else {
        const lost = h.p.findIndex((x, i) => i && !x.fold && x.put > h.bb * 6);
        T.talk = lost > 0 ? { i: spot(h, lost), text: pickLine(PLAYERS[h.p[lost].id].lose) } : null;
    }
    if (h.p[0].champ && net > 0) {
        sfx(net >= h.bb * 25 ? 'rlBig' : 'rlWin');
        buzz(30);
    } else sfx(h.p[0].fold ? 'chips' : 'rlLose');
}

// ---------------- la salle ----------------
const FELT = `<svg viewBox="0 0 390 600" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="pkF" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#2d9166"/><stop offset="1" stop-color="#155a3b"/></radialGradient><linearGradient id="pkR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a4603a"/><stop offset="1" stop-color="#5a2a16"/></linearGradient></defs>
<path d="M195 40 C330 40 372 120 372 262 C372 420 322 500 195 500 C68 500 18 420 18 262 C18 120 60 40 195 40Z" fill="#1d070c" opacity=".45" transform="translate(0 9)"/>
<path d="M195 40 C330 40 372 120 372 262 C372 420 322 500 195 500 C68 500 18 420 18 262 C18 120 60 40 195 40Z" fill="url(#pkR)" stroke="#2a1210" stroke-width="3"/>
<path d="M195 58 C314 58 353 132 353 262 C353 406 308 482 195 482 C82 482 37 406 37 262 C37 132 76 58 195 58Z" fill="url(#pkF)" stroke="#2a1210" stroke-width="2.6"/>
<path d="M195 74 C302 74 337 142 337 262 C337 392 297 466 195 466 C93 466 53 392 53 262 C53 142 88 74 195 74Z" fill="none" stroke="#f3dfa8" stroke-opacity=".45" stroke-width="1.5"/></svg>`;
// les places : vous en bas, puis dans le sens des aiguilles d'une montre
const SEAT = [
    [50, 80],
    [14, 57],
    [21, 17.5],
    [79, 17.5],
    [86, 57],
];
const BET = [
    [50, 64.5],
    [32, 58],
    [38, 24],
    [62, 24],
    [68, 58],
];
const BTN = [
    [29, 70],
    [27, 49],
    [36, 16],
    [64, 16],
    [73, 49],
];
// les plats posés, au bord du tapis (1.283)
const PLAT = [
    [86, 90],
    [8, 45],
    [44, 17],
    [57, 17],
    [92, 45],
];
const platHtml = (p, i) => `<div class="pk-plat" style="${at(PLAT[i])}">${assiette}${artImg('item', p.id)}${p.n > 1 ? `<b>×${p.n}</b>` : ''}</div>`;
const at = ([x, y]) => `left:${x}cqw;top:${y}cqh`;

// à l'abattage : les cinq cartes du gagnant s'éclairent, les autres s'éteignent
const lit = (five, c) => (five ? (five.has(c) ? 'c-best' : 'c-dim') : '');
function tableBlocks() {
    const k = S.k(),
        h = k.h,
        out = [['felt', FELT, 'pk-felt']];
    const end = h && h.ph === 'end',
        five = end && h.show ? new Set(h.p.filter(x => x.champ).flatMap(x => G.bestFive([...x.c, ...h.board]))) : null;
    k.seats.forEach((seat, j) => {
        const i = seat.place || j + 1,
            x = h && h.p.find(y => y.id === seat.id),
            here = x || null,
            on = h && h.ph === 'act' && h.p[h.cur] === x;
        const talk = T.talk && T.talk.i === i ? `<p>${T.talk.text}</p>` : '';
        // les cartes montrées des places du bas prennent la place de l'étiquette
        const under = end && h.show && here && !here.fold && (i === 1 || i === 4);
        const what = S.tour && end && here && !here.stack ? 'Éliminé' : under ? '' : end && here && here.champ ? `+${exact(here.won)}` : here && here.say ? here.say : k.news === seat.id ? 'Reprend une cave' : (S.tour ? k.come.includes(seat.id) : k.come === seat.id) ? 'S’assied' : '';
        out.push([
            'seat' + i,
            `<div class="rl-seat pk-seat${on ? ' on' : ''}${here && here.fold ? ' out' : ''}${end && here && here.champ ? ' champ' : ''} p${i}" style="--c:${G.regularColor(seat.id)};${at(SEAT[i])}">${talk}<span class="rl-face">${artImg('villager', seat.id)}</span><small>${NAME(seat.id)}</small><b class="pk-stack">${exact(here ? here.stack : seat.stack)}</b>${what ? `<em>${what}</em>` : ''}</div>`,
        ]);
        if (seat.plat) out.push(['plat' + i, platHtml(seat.plat, i)]);
        if (here && !here.fold)
            here.c.forEach((c, n) => {
                const show = end && h.show;
                out.push([`c${T.n}_${i}_${n}${show ? 'f' : ''}`, cardHtml(show ? c : -1, `--k:${show ? 0.74 : 0.5};--x:calc(${SEAT[i][0]}cqw + ${(show ? (i === 1 ? [-0.7, -0.14] : i === 4 ? [-0.6, -0.04] : [-0.78, 0.04]) : i < 3 ? [0.24, 0.42] : [-0.92, -0.74])[n]} * var(--cw));--y:calc(${SEAT[i][1]}cqh ${!show ? '- .78 * var(--cw)' : i === 1 || i === 4 ? '+ 66px' : '- 1.32 * var(--cw)'});--r:${(show ? [-4, 5] : [-9, 7])[n]}deg;--d:${show ? 0 : (((i - k.btn - 1 + 5) % 5) + n * 5) * 60}ms`, { mini: show, flip: show }), lit(five, c)]);
            });
    });
    if (h) {
        h.p.forEach((x, i) => {
            if (x.bet) out.push([`bet${i}`, `<div class="pk-bet" style="${at(BET[spot(h, i)])}">${pileHtml(x.bet)}</div>`]);
        });
        out.push(['btn', `<div class="pk-btn" style="${at(BTN[k.btn])}">${buttonChip}</div>`]);
        h.board.forEach((c, n) => out.push([`b${T.n}_${n}`, cardHtml(c, `--k:.82;--x:calc(50cqw + ${((n - 2.5) * 0.86 + 0.02).toFixed(2)} * var(--cw));--y:36cqh;--d:${n < 3 ? n * 110 : 0}ms`, { flip: true }), lit(five, c)]));
        const pot = G.potOf(h) - h.p.reduce((a, x) => a + x.bet, 0);
        if (pot && !end) out.push(['pot', `<div class="pk-pot">${pileHtml(pot)}</div>`]);
        const me = h.p[0];
        me.c.forEach((c, n) => out.push([`m${T.n}_${n}`, cardHtml(c, `--k:1.24;--x:calc(50cqw + ${n ? 0.02 : -1.26} * var(--cw));--y:calc(98cqh - 1.98 * var(--cw));--r:${n ? 4 : -4}deg;--d:${(((0 - k.btn - 1 + 5) % 5) + n * 5) * 60}ms`), me.fold ? 'c-dim' : lit(five, c)]));
        const name = me.fold ? 'Vous êtes couché' : h.board.length ? G.pokerName(G.pokerScore([...me.c, ...h.board])) : me.c[0] % 13 === me.c[1] % 13 ? G.pokerName(16 ** 5 + ((me.c[0] % 13) + 1) * 16 ** 4) : '';
        if (name) out.push(['name', `<span class="${myTurn(h) ? 'on' : ''}">${me.fold ? 'Main rendue' : name}</span>`, 'pk-name']);
    }
    if (k.plat) out.push(['plat0', platHtml(k.plat, 0)]);
    out.push(['mine', `<small>Votre tapis</small><b>${exact(h ? h.p[0].stack : k.me)}</b>${h && h.p[0].say && !end ? `<em>${h.p[0].say}</em>` : ''}`, 'pk-me']);
    if (end) out.push(['res' + T.n, resultHtml(h), 'ct-res']);
    return out;
}
function resultHtml(h) {
    const me = h.p[0],
        champs = h.p.filter(x => x.champ),
        top = champs[0],
        name = h.show && top ? G.pokerName(top.score) : 'Tout le monde s’est couché';
    const net = me.won - me.put;
    const line = me.champ
        ? champs.length > 1
            ? `Pot partagé : vous reprenez <b>${exact(me.won)}</b> ${S.unit}s`
            : `Vous gagnez <b>${exact(net)}</b> ${S.unit}${s(net)}`
        : champs.length > 1
          ? `Pot partagé entre ${champs.map(x => NAME(x.id)).join(' et ')}`
          : `${NAME(top.id)} remporte <b>${exact(top.won)}</b> ${S.unit}s`;
    const w = S.k().went,
        d = w && `${ITEMS[w.id].name}${w.n > 1 ? ` ×${w.n}` : ''}`,
        plat = w ? (w.to === 'me' ? `Le plat de ${NAME(w.from)} est à vous : ${d}` : w.from === 'me' ? `${NAME(w.to)} repart avec votre plat : ${d}` : `${NAME(w.to)} gagne le plat de ${NAME(w.from)}`) : '';
    return `<div class="rl-res"><span>${line}<small>${h.grade ? `Votre carte passe à « ${GRADES[h.grade].name} »` : name}</small>${plat ? `<small class="pk-went">${ico(['item', w.id])}${plat}</small>` : ''}</span></div>`;
}

// ---------------- choisir une table ----------------
const tourCard = () => {
    const t = G.trn(),
        k = t.cur;
    return card({
        icon: ['ui', 'casCoupe'],
        title: 'Le tournoi de la semaine',
        sub: k ? (k.done ? 'Vos résultats vous attendent' : `Votre place est gardée, ${G.trnAlive()} joueurs en lice`) : G.trnReady() ? `${Math.min(TOURNOI.rivals, G.trnRivals().length) + 1} joueurs, une coupe. L’inscription est offerte.` : 'Terminé. Le prochain commence lundi.',
        side: btn(k ? 'Reprendre' : G.trnReady() ? 'Participer' : 'Voir', { act: 'open', data: { sheet: 'tournoi' }, kind: k || G.trnReady() ? 'gold' : '', size: 'sm' }),
    });
};
const lobby = () => [
    ['tour', tourCard()],
    ['intro', '<p class="ct-lead">Texas Hold’em sans limite, à cinq. Vos plaques posées sur la table restent à vous : vous les reprenez en partant.</p>'],
    [
        'tables',
        POKER_TABLES.map(t => {
            const ok = G.pokerTableOpen(t.id);
            return card({
                icon: ['ui', 'casPoker'],
                title: t.name,
                sub: ok ? `Blindes ${t.sb} et ${t.bb}, cave de ${exact(t.cave)} plaques` : `Avec la carte « ${GRADES[t.grade].name} »`,
                side: !ok
                    ? ''
                    : G.casino().purse >= t.cave || !G.platesLeft()
                      ? btn('S’asseoir', { act: 'pkSit', data: { t: t.id }, kind: 'green', size: 'sm', disabled: G.casino().purse < t.cave })
                      : btn('Miser un plat', { act: 'open', data: { sheet: 'plats', t: t.id }, kind: 'green', size: 'sm' }),
                locked: !ok,
            });
        }).join(''),
    ],
    [
        'who',
        section('Autour de la table') +
            lines(
                Object.keys(PLAYERS)
                    .filter(G.villagerHere)
                    .map(id => [['villager', id], PLAYERS[id].style]),
            ),
    ],
];

// ---------------- les boutons ----------------
const clampTo = (h, l, v) => Math.max(l.min, Math.min(l.max, Math.round(v / h.sb) * h.sb));
function footHtml() {
    const k = G.pokerState();
    if (!k) return `<div class="rl-btns">${btn('Les règles', { act: 'open', data: { sheet: 'pkRules' }, cls: 'grow' })}${btn('La caisse', { act: 'casTab', data: { v: 'caisse' }, cls: 'grow', icon: ['ui', 'casCaisse'] })}</div>`;
    const h = k.h;
    if (!h || h.ph === 'end') {
        const add = G.pokerRefill(),
            t = G.pokerTable();
        const plat = k.plat ? btn('Reprendre', { act: 'pkPlatBack', icon: ['ui', 'casPlat'], title: 'Reprendre votre plat', cls: 'grow', disabled: !G.pokerPlateCan() }) : btn('Un plat', { act: 'open', data: { sheet: 'plats' }, icon: ['ui', 'casPlat'], title: 'Poser un plat', cls: 'grow', disabled: !G.platesLeft() });
        return `<div class="rl-btns pk-acts">${btn('Les mains', { act: 'open', data: { sheet: 'pkRules' } })}${plat}${btn(add ? `Compléter (${exact(add)})` : 'Cave pleine', { act: 'pkAdd', cls: 'grow', disabled: !add })}</div><div class="rl-btns">${btn('Quitter la table', { act: 'pkLeave' })}${btn(k.me < t.bb ? 'Tapis trop court' : h ? 'Main suivante' : 'Donner les cartes', { act: 'pkNew', kind: 'green', cls: 'grow', disabled: !G.pokerCanDeal() })}</div>`;
    }
    return actFoot(h);
}
// parler, suivre, relancer : le même pied aux deux tables
function actFoot(h) {
    if (!myTurn(h)) {
        const text = h.ph === 'street' ? BEATS[h.st] || 'Les cartes sont données' : `${h.cur ? NAME(h.p[h.cur].id) : 'Vous'} réfléchit`;
        return `<p class="ct-note">${h.p[0].fold ? 'La main se termine sans vous.' : h.p[0].allin ? 'Vous êtes à tapis.' : text}</p><div class="rl-btns">${btn('Accélérer', { act: 'pkFast', wide: true })}</div>`;
    }
    const l = G.pokerLegal(h, 0),
        pot = G.potOf(h),
        me = h.p[0];
    if (l.raise && !T.to) T.to = clampTo(h, l, h.bet ? h.bet * 2.5 : Math.max(h.bb, pot * 0.5));
    const to = Math.max(l.min, Math.min(l.max, T.to)),
        sizes = [
            ['Mini', l.min],
            ['Demi-pot', clampTo(h, l, h.bet + (pot + l.call) / 2)],
            ['Pot', clampTo(h, l, h.bet + pot + l.call)],
            ['Tapis', l.max],
        ];
    const row = l.raise
        ? `<div class="pk-size"><button data-act="pkTo" data-v="${clampTo(h, l, to - h.bb)}" aria-label="Moins">−</button>${sizes.map(([t, v]) => `<button data-act="pkTo" data-v="${v}" class="${v === to ? 'on' : ''}">${t}</button>`).join('')}<button data-act="pkTo" data-v="${clampTo(h, l, to + h.bb)}" aria-label="Plus">+</button></div>`
        : '<p class="ct-note">Vous pouvez suivre ou vous coucher.</p>';
    return `${row}<div class="rl-btns pk-acts">${btn('Se coucher', { act: 'pkAct', data: { v: 'fold' } })}${btn(l.check ? 'Parole' : l.call === me.stack ? `Tapis (${exact(l.call)})` : `Suivre (${exact(l.call)})`, { act: 'pkAct', data: { v: l.check ? 'check' : 'call' }, kind: 'gold', cls: 'grow' })}${l.raise ? btn(to === l.max ? `Tapis (${exact(to)})` : `${h.bet ? 'Relancer à' : 'Miser'} ${exact(to)}`, { act: 'pkAct', data: { v: 'raise', to }, kind: 'green', cls: 'grow' }) : ''}</div>`;
}

defineSheet('poker', {
    cls: 'sheet-rl sheet-ct sheet-pk',
    keepImg: true,
    title: () => `${ico(['ui', 'casPoker'])}<span class="rl-title">${G.pokerState() ? G.pokerTable().name : 'Le poker'}</span>${purseHtml(G.casino().purse)}`,
    open() {
        T.n++;
        T.to = 0;
        T.talk = null;
    },
    render(_, sh) {
        S = CASH;
        if (!G.pokerOpen()) return [];
        const h = hand();
        sh.el.querySelector('.sheet-body').classList.toggle('lobby', !G.pokerState());
        if (!G.pokerState()) return lobby();
        if (h && h.ph !== 'end' && !myTurn(h)) D().go(700);
        return tableBlocks();
    },
    foot: footHtml,
    close: () => dealers.cash.stop(),
});
// ce que la fenêtre du tournoi (tournoi.js) emprunte à la table
export const tourView = {
    open() {
        T.n++;
        T.to = 0;
        T.talk = null;
    },
    blocks() {
        S = TOUR;
        const h = hand();
        if (h && h.ph !== 'end' && !myTurn(h)) D().go(700);
        return tableBlocks();
    },
    foot: () => actFoot(hand()),
    deal() {
        S = TOUR;
        this.open();
        sfx('shuffle');
        D().stop();
        D().go(1100);
    },
    stop: () => dealers.tour.stop(),
};

// les dix mains, de la plus forte à la plus faible, avec un exemple
const C = (r, k) => k * 13 + r - 2;
const HANDS = [
    ['Quinte flush royale', [C(14, 0), C(13, 0), C(12, 0), C(11, 0), C(10, 0)]],
    ['Quinte flush', [C(9, 1), C(8, 1), C(7, 1), C(6, 1), C(5, 1)]],
    ['Carré', [C(12, 0), C(12, 1), C(12, 2), C(12, 3), C(5, 0)]],
    ['Full', [C(13, 0), C(13, 1), C(13, 3), C(8, 2), C(8, 0)]],
    ['Couleur', [C(14, 2), C(11, 2), C(9, 2), C(6, 2), C(3, 2)]],
    ['Suite', [C(10, 3), C(9, 1), C(8, 0), C(7, 2), C(6, 3)]],
    ['Brelan', [C(7, 0), C(7, 1), C(7, 3), C(13, 2), C(4, 0)]],
    ['Deux paires', [C(11, 0), C(11, 2), C(5, 3), C(5, 1), C(14, 0)]],
    ['Paire', [C(10, 1), C(10, 0), C(14, 3), C(8, 2), C(3, 0)]],
    ['Carte haute', [C(14, 1), C(12, 0), C(9, 3), C(6, 2), C(2, 0)]],
];
defineSheet('pkRules', {
    title: () => `${ico(['ui', 'casPoker'])}Le poker, main par main`,
    render: () =>
        `${section('De la plus forte à la plus faible')}<div class="pk-hands">${HANDS.map(([n, cs]) => `<div><b>${n}</b><span>${cs.map(c => cardHtml(c, '', { mini: true })).join('')}</span></div>`).join('')}</div>${section('Une main')}${lines([
            [['ui', 'casPoker'], 'Chacun reçoit deux cartes. Cinq autres arrivent au milieu, trois au flop, une au turn, une à la rivière. La meilleure main de cinq cartes l’emporte.'],
            [['ui', 'casPlaques'], 'Les deux joueurs après le bouton posent les blindes. À votre tour : parole, suivre, relancer ou vous coucher.'],
            [['ui', 'star'], 'Si tout le monde se couche, le dernier en lice prend le pot sans montrer ses cartes.'],
            [['ui', 'casCaisse'], 'La maison garde 5 % des pots qui voient le flop, trois grosses blindes au plus.'],
            [['ui', 'casPlat'], `À court de plaques, posez un plat : Célestine l’estime et vous donne ses plaques. Vous le reprenez au même prix. Tapis vide, il part avec le gagnant. ${PLATE.perDay} plats par jour.`],
            [['ui', 'casPlat'], 'Les villageois posent aussi les leurs. Prenez-leur un gros pot, et leur plat rejoint votre grange.'],
            [['villager', 'celestine'], 'Les villageois ne voient jamais vos cartes. Ils jouent avec les leurs, le tapis et vos mises.'],
        ])}`,
});

export function setupPoker() {
    actions({
        pkSit: (el, d) => {
            if (!G.pokerSit(+d.t)) return false;
            T.n++;
        },
        pkAdd: () => G.pokerAdd(),
        pkPlatBack: () => G.pokerPlateBack(),
        pkNew: () => {
            if (!G.pokerNew()) return false;
            T.n++;
            T.to = 0;
            T.talk = null;
            sfx('shuffle');
            D().stop();
            D().go(1100);
        },
        pkLeave: () => {
            D().stop();
            G.pokerLeave();
        },
        pkTo: (el, d) => {
            T.to = +d.v;
            sfx('chip');
        },
        pkAct: (el, d) => {
            const h = hand();
            if (!myTurn(h) || !S.me(d.v, +d.to || 0)) return false;
            T.talk = null;
            T.to = 0;
            sfx(d.v === 'fold' ? 'card' : d.v === 'check' ? 'knock' : d.v === 'raise' ? 'chips' : 'chip');
            D().go(650);
        },
        pkFast: () => {
            D().stop();
            D().fast = true;
            D().go(40);
        },
    });
}
