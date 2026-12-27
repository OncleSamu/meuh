// Le yams (1.286) : trois joueurs, treize cases, un pot. Les règles sont dans systems/des.js, la partie dans systems/tabledes.js.
import { sfx } from '../../core/bus.js';
import { fmt } from '../../core/format.js';
import { GRADES } from '../../data/casino.js';
import { YAMS, YAMS_BONUS, YAMS_RULES, YAMS_TABLES, YAMSMEN } from '../../data/des.js';
import { VILLAGERS } from '../../data/village.js';
import * as G from '../../systems/index.js';
import { cubeHtml, dieFace } from '../../art/casino/des.js';
import { actions, QUIET } from '../dom.js';
import { artImg, ico } from '../icons.js';
import { btn, card, lines, section } from '../kit.js';
import { confirmTap } from '../confirm.js';
import { defineSheet } from '../sheets.js';
import { dealer, exact, pickLine, purseHtml } from './cartes.js';

const NAME = id => (id === 'me' ? 'Vous' : VILLAGERS[id].name.replace(/^(Mamie|Tonton|Chef|Monsieur|Madame|Capitaine|Frère) /, ''));
const face = id => artImg('villager', id === 'me' ? G.meLook() : id);
const T = { n: 0, fresh: [], spin: [], see: 0, talk: null };
const BOXES = Object.keys(YAMS),
    HIGH = BOXES.slice(0, 6),
    LOW = BOXES.slice(6);

// le lancer : seuls les dés qui roulent sont animés
function rolled(keep) {
    T.n++;
    T.fresh = keep.map(k => !k);
    T.spin = keep.map(() => [540 + Math.floor(Math.random() * 3) * 180, (Math.random() < 0.5 ? -1 : 1) * 720]);
    sfx('dice');
}
const D = dealer('yams', () => {
    const g = G.yamsGame();
    if (!g || g.done || g.turn === 0) return -1;
    const i = g.turn,
        keep = [...g.keep],
        what = G.yamsStep();
    if (what === 'roll') {
        T.talk = null;
        rolled(keep);
        return 1150;
    }
    if (what === 'keep') {
        T.fresh = [];
        sfx('card');
        return 650;
    }
    sfx('knock');
    const { pts, box } = g.last,
        man = YAMSMEN[g.pl[i].id];
    T.talk = pts >= YAMS[box].par + 6 ? { i, text: pickLine(man.good) } : pts === 0 ? { i, text: pickLine(man.bad) } : null;
    if (g.done) {
        ending();
        return -1;
    }
    return g.turn === 0 ? -1 : 900;
});
function ending() {
    const r = G.yamsGame().done;
    sfx(r.net > 0 ? 'rlBig' : 'rlLose');
}

// ======================= choisir une table =======================
const lobby = () => {
    const y = G.yamsTable();
    return [
        ['intro', `<p class="ct-lead">Cinq dés, treize cases et deux villageois. Chacun pose la même mise, et la plus belle grille emporte le pot.</p>`],
        [
            'tables',
            YAMS_TABLES.map(t => {
                const ok = G.yamsTableOpen(t.id);
                return card({
                    icon: ['ui', 'casYams'],
                    title: t.name,
                    sub: ok ? `Mise de ${exact(t.stake)}, pot de ${exact(G.yamsPot(t.stake))} plaques` : `Avec la carte « ${GRADES[t.grade].name} »`,
                    side: ok ? btn('S’asseoir', { act: 'ymSit', data: { t: t.id }, kind: 'green', size: 'sm', disabled: G.casino().purse < t.stake }) : '',
                    locked: !ok,
                });
            }).join(''),
        ],
        y.n ? ['stats', lines([[['ui', 'casYams'], `${fmt(y.n)} partie${y.n > 1 ? 's' : ''}, ${fmt(y.wins)} gagnée${y.wins > 1 ? 's' : ''}`], [['ui', 'star'], `Votre meilleure grille : ${y.best} points`]])] : ['stats', ''],
        ['who', section('Autour de la table') + lines(Object.keys(YAMSMEN).filter(G.villagerHere).map(id => [['villager', id], YAMSMEN[id].style]))],
    ];
};

// ======================= la partie =======================
const seatsHtml = g =>
    `<div class="ym-seats">${g.pl
        .map((p, i) => {
            const on = !g.done && g.turn === i,
                best = g.done && g.done.first.includes(i);
            return `<button class="ym-seat${on ? ' on' : ''}${T.see === i ? ' see' : ''}${best ? ' best' : ''}" data-act="ymSee" data-i="${i}" aria-label="Voir la grille de ${NAME(p.id)}"><span class="rl-face"${i ? ` style="--c:${G.regularColor(p.id)}"` : ''}>${face(p.id)}</span><span><small>${NAME(p.id)}</small><b>${G.yamsTotal(p.card)}</b></span></button>`;
        })
        .join('')}</div>`;
const trayHtml = g => {
    const mine = G.yamsMine() && g.left < YAMS_RULES.rolls,
        idle = g.left === YAMS_RULES.rolls;
    return `<div class="ym-tray${idle ? ' idle' : ''}">${g.dice
        .map((v, i) => `<button class="de ${T.fresh[i] && !idle ? 'go' : ''}${g.keep[i] && !idle ? ' keep' : ''}" style="--i:${i};--sx:${(T.spin[i] || [0])[0]}deg;--sy:${(T.spin[i] || [0, 0])[1]}deg" data-act="ymHold" data-i="${i}" aria-pressed="${g.keep[i]}" aria-label="Dé ${v}${g.keep[i] ? ', gardé' : ''}"${mine && g.left ? '' : ' disabled'}>${cubeHtml(v, 'ivoire')}</button>`)
        .join('')}</div>`;
};
function sayText(g) {
    if (g.done) {
        const r = g.done;
        return r.net > 0 ? `Vous gagnez ${exact(r.net)} plaques${r.first.length > 1 ? ', le pot est partagé' : ''} !` : `${NAME(g.pl[r.first[0]].id)} emporte le pot avec ${r.tot[r.first[0]]} points.`;
    }
    if (T.talk) return `${NAME(g.pl[T.talk.i].id)} : « ${T.talk.text} »`;
    if (g.turn) return g.left === YAMS_RULES.rolls && g.last && g.last.i ? `${NAME(g.pl[g.last.i].id)} marque ${g.last.pts} : ${YAMS[g.last.box].name}.` : `${NAME(g.pl[g.turn].id)} lance les dés.`;
    if (g.left === YAMS_RULES.rolls) return g.last && g.last.i ? `${NAME(g.pl[g.last.i].id)} marque ${g.last.pts} : ${YAMS[g.last.box].name}. À vous !` : 'À vous de lancer.';
    return g.left ? 'Touchez les dés à garder, ou choisissez une case.' : 'Choisissez une case.';
}
function cell(g, box) {
    const p = g.pl[T.see],
        z = YAMS[box],
        v = p.card[box],
        can = T.see === 0 && G.yamsMine() && g.left < YAMS_RULES.rolls && v === undefined,
        pts = can ? G.yamsScore(box, g.dice) : 0,
        last = g.last && g.last.i === T.see && g.last.box === box;
    const name = z.face ? `<i class="ym-d">${dieFace(z.face)}</i>${z.name}` : z.name;
    return `<button class="ym-cell${v !== undefined ? ' done' : ''}${can ? ' can' : ''}${can && pts ? ' pts' : ''}${last ? ' last' : ''}" data-act="ymWrite" data-v="${box}"${can ? '' : ' disabled'}><span>${name}</span><b>${v !== undefined ? v : can ? pts : ''}</b></button>`;
}
function gridHtml(g) {
    const c = g.pl[T.see].card,
        high = G.yamsHigh(c),
        got = G.yamsBonus(c);
    return `<div class="ym-grid"><div>${HIGH.map(b => cell(g, b)).join('')}<div class="ym-cell bonus${got ? ' done' : ''}"><span>Bonus<small>${Math.min(high, YAMS_BONUS.from)} sur ${YAMS_BONUS.from}</small></span><b>${got || ''}</b></div></div><div>${LOW.map(b => cell(g, b)).join('')}</div></div>`;
}
const table = g => [
    ['seats', seatsHtml(g)],
    ['tray' + T.n, trayHtml(g)],
    ['say', `<p class="ym-say" aria-live="polite">${sayText(g)}</p>`],
    ['grid', gridHtml(g)],
];
function footHtml() {
    const g = G.yamsGame();
    if (!g) return `<div class="rl-btns">${btn('Les règles', { act: 'open', data: { sheet: 'ymRules' }, cls: 'grow' })}${btn('La caisse', { act: 'casTab', data: { v: 'caisse' }, cls: 'grow', icon: ['ui', 'casCaisse'] })}</div>`;
    if (g.done) return `<p class="ct-note">${g.done.tot[0]} points${g.done.rec ? ', votre meilleure grille' : ''}${g.done.grade ? `. Votre carte passe à « ${GRADES[g.done.grade].name} »` : ''}.</p><div class="rl-btns">${btn('Quitter', { act: 'ymLeave' })}${btn(`Rejouer (${exact(g.stake)})`, { act: 'ymAgain', kind: 'green', cls: 'grow', disabled: G.casino().purse < g.stake })}</div>`;
    if (g.turn) return `<div class="rl-btns">${btn('Accélérer', { act: 'ymFast', wide: true })}</div>`;
    const all = g.keep.every(Boolean);
    return `<div class="rl-btns">${btn('Quitter', { act: 'ymLeave' })}${btn(g.left === YAMS_RULES.rolls ? 'Lancer les dés' : g.left ? `Relancer (encore ${g.left})` : 'Plus de lancer', { act: 'ymRoll', kind: g.left ? 'green' : '', cls: 'grow', disabled: !g.left || all })}</div>`;
}
defineSheet('yams', {
    cls: 'sheet-rl sheet-ct sheet-ym',
    keepImg: true,
    title: () => `${ico(['ui', 'casYams'])}<span class="rl-title">Le yams</span>${purseHtml(G.casino().purse)}`,
    open() {
        Object.assign(T, { n: T.n + 1, fresh: [], spin: [], see: 0, talk: null });
    },
    render(_, sh) {
        if (!G.desOpen()) return [];
        const g = G.yamsGame();
        sh.el.dataset.phase = g ? 'play' : 'lobby';
        if (g && !g.done && g.turn) D.go(700);
        return g ? table(g) : lobby();
    },
    foot: footHtml,
    close: () => D.stop(),
});
defineSheet('ymRules', {
    title: () => `${ico(['ui', 'casYams'])}Les règles du yams`,
    render: () =>
        lines([
            [['ui', 'casYams'], 'À chaque tour, trois lancers au plus. Gardez les dés qui vous plaisent et relancez les autres.'],
            [['ui', 'casYams'], 'Puis choisissez une case libre. Elle ne sert qu’une fois, et un zéro compte aussi.'],
            [['ui', 'star'], `Les six cases du haut additionnent les dés du chiffre. À ${YAMS_BONUS.from} points en haut, un bonus de ${YAMS_BONUS.pts}.`],
            ...LOW.map(k => [['ui', 'casYams'], `${YAMS[k].name} : ${YAMS[k].text.charAt(0).toLowerCase()}${YAMS[k].text.slice(1)}${YAMS[k].fix ? `, ${YAMS[k].fix} points` : ''}.`]),
            [['ui', 'casPlaques'], `Le meilleur total emporte le pot, partagé en cas d’égalité. La maison en garde ${YAMS_RULES.rake * 100} %.`],
            [['ui', 'clock'], 'Une partie fermée reprend au même lancer. Une partie abandonnée laisse la mise sur la table.'],
        ]),
});
export function setupYams() {
    const sit = i => {
        if (!G.yamsStart(i)) {
            sfx('error');
            return false;
        }
        Object.assign(T, { n: T.n + 1, fresh: [], see: 0, talk: null });
        sfx('chips');
        return true;
    };
    actions({
        ymSit: (el, d) => sit(+d.t),
        ymRoll: () => {
            const g = G.yamsGame(),
                keep = g && [...g.keep];
            if (!G.yamsThrow()) return false;
            T.talk = null;
            T.see = 0;
            rolled(keep);
        },
        ymHold: (el, d) => {
            if (!G.yamsHold(+d.i)) return false;
            T.fresh = [];
            sfx('pop');
        },
        ymWrite: (el, d) => {
            if (T.see || !G.yamsWrite(d.v)) return false;
            T.talk = null;
            T.fresh = [];
            sfx('chip');
            if (G.yamsGame().done) ending();
        },
        ymSee: (el, d) => {
            T.see = +d.i;
        },
        ymFast: () => {
            D.stop();
            D.fast = true;
            D.go(40);
        },
        ymLeave: el => {
            const g = G.yamsGame();
            if (!g) return false;
            if (!g.done && !confirmTap('ymLeave', el, 'Perdre la mise ?')) return QUIET;
            D.stop();
            G.yamsLeave();
        },
        ymAgain: () => {
            const g = G.yamsGame();
            if (!g || !g.done) return false;
            const t = g.t;
            G.yamsLeave();
            return sit(t);
        },
    });
}
