// Le tournoi de poker de la semaine (1.284) : l'inscription, la table et le podium.
import { fmt } from '../../core/format.js';
import { sfx } from '../../core/bus.js';
import { TOURNOI, TOURNOI_SAY } from '../../data/tournoi.js';
import { VILLAGERS } from '../../data/village.js';
import * as G from '../../systems/index.js';
import { podium } from '../../art/casino/tournoi.js';
import { actions } from '../dom.js';
import { art, artImg, ico } from '../icons.js';
import { btn, lines, section, timer } from '../kit.js';
import { now } from '../../core/clock.js';
import { closeSheet, defineSheet } from '../sheets.js';
import { exact } from './cartes.js';
import { tourView } from './poker.js';

const NAME = id => (id === 'me' ? 'Vous' : VILLAGERS[id].name.replace(/^(Mamie|Tonton|Chef|Monsieur|Madame|Capitaine|Frère) /, ''));
const rank = n => (n === 1 ? '1<sup>er</sup>' : `${n}<sup>e</sup>`);
const face = id => (id === 'me' ? artImg('villager', G.meLook()) : artImg('villager', id));
const pl = n => `<span class="coins">${fmt(n)}${ico(['ui', 'casPlaques'])}</span>`;
const nextIn = () => timer(now() + G.weekEndsIn() * 1000);

// ---------------- l'inscription ----------------
const lobby = () => {
    const t = G.trn(),
        ready = G.trnReady();
    return [
        [
            'cup',
            `<div class="tn-cup"><span class="tn-cup-art">${art('ui', TOURNOI.cup)}</span><div><b>${t.wins ? `La coupe est à vous${t.wins > 1 ? `, gravée ${t.wins} fois` : ''}` : 'La coupe du Trèfle'}</b><p>${ready ? `« ${TOURNOI_SAY.open} »` : 'Prochain tournoi dans ' + nextIn()}</p></div></div>`,
        ],
        ['prizes', `<div class="tn-prizes">${TOURNOI.prizes.map((n, i) => `<div><small>${rank(i + 1)}</small>${pl(n)}</div>`).join('')}</div>`],
        [
            'who',
            `${section('Autour des tables')}<div class="tn-faces">${['me', ...G.trnRivals()].map(id => `<span><i class="rl-face"${id === 'me' ? '' : ` style="--c:${G.regularColor(id)}"`}>${face(id)}</i><small>${NAME(id)}</small></span>`).join('')}</div>`,
        ],
        [
            'rules',
            section('Le déroulement') +
                lines([
                    [['ui', 'casPoker'], `Chacun reçoit ${fmt(TOURNOI.stack)} jetons. Ils ne valent rien hors du tournoi, et votre bourse ne risque rien.`],
                    [['ui', 'clock'], `Les blindes montent toutes les ${TOURNOI.every} mains. Un joueur sans jeton sort.`],
                    [['ui', 'casCartes'], G.trnRivals().length > 4 ? 'Deux tables au départ. À cinq joueurs, tout le monde passe à la table finale.' : 'Tout le monde joue à la même table, jusqu’au dernier.'],
                    [['ui', 'casCoupe'], 'La première victoire donne la coupe, à poser au champ. Les suivantes s’y gravent.'],
                ]),
        ],
        t.log.length
            ? ['log', section('Vos derniers tournois') + lines(t.log.map(x => [x.place === 1 ? ['ui', TOURNOI.cup] : ['villager', x.first], x.place === 1 ? 'Vous gagnez la coupe' : `Vous finissez ${rank(x.place)}. ${NAME(x.first)} gagne la coupe.`]))]
            : ['log', ''],
    ];
};
// ---------------- la table ----------------
const infoHtml = k => {
    const [sb, bb] = k.h && k.h.ph !== 'end' ? [k.h.sb, k.h.bb] : G.trnBlinds(),
        rise = k.n ? G.trnRise() : TOURNOI.every;
    return `<b>${G.trnAlive()} joueurs</b><span>Blindes ${exact(sb)} et ${exact(bb)}</span><small>${rise ? `Hausse dans ${rise} main${rise > 1 ? 's' : ''}` : 'Hausse ensuite'}</small>`;
};
const table = k => [...tourView.blocks(), ['info', infoHtml(k), 'tn-info'], ['final', k.justFinal && k.h && k.h.ph !== 'end' && !k.h.board.length ? '<span>Table finale</span>' : '', 'tn-final']];

// ---------------- le podium ----------------
const result = k => {
    const { place, prize, cup, top } = k.done,
        wins = G.trn().wins;
    const say = place === 1 ? TOURNOI_SAY.won[Math.min(2, wins - 1)] : prize ? TOURNOI_SAY.paid : TOURNOI_SAY.out;
    return [
        [
            'podium',
            `<div class="tn-podium"><div>${podium}${top.map((id, i) => `<div class="tn-step s${i + 1}">${i ? '' : `<span class="tn-step-cup">${art('ui', TOURNOI.cup)}</span>`}<i class="rl-face"${id === 'me' ? '' : ` style="--c:${G.regularColor(id)}"`}>${face(id)}</i><small>${NAME(id)}</small></div>`).join('')}</div></div>`,
        ],
        ['line', `<p class="tn-place">${place === 1 ? 'Vous gagnez le tournoi' : `Vous finissez ${rank(place)} sur ${k.total}`}</p>${prize ? `<p class="tn-prize">${pl(prize)}</p>` : ''}`],
        ['say', lines([[['villager', 'celestine'], `« ${say} »`], ...(cup ? [[['ui', TOURNOI.cup], 'La coupe du Trèfle vous attend dans vos décorations, à poser au champ.']] : []), [['ui', 'clock'], `Prochain tournoi dans ${nextIn()}`]])],
    ];
};
// la dernière main reste à l'écran jusqu'à ce qu'on la quitte
const showResult = k => k.done && k.seen;

defineSheet('tournoi', {
    cls: 'sheet-rl sheet-ct sheet-pk sheet-tn',
    keepImg: true,
    title: () => `${ico(['ui', TOURNOI.cup])}<span class="rl-title">Le tournoi</span>`,
    open: () => tourView.open(),
    render(_, sh) {
        if (!G.pokerOpen()) return [];
        const k = G.trnTable();
        sh.el.querySelector('.sheet-body').classList.toggle('lobby', !k || !!showResult(k));
        return !k ? lobby() : showResult(k) ? result(k) : table(k);
    },
    foot() {
        const k = G.trnTable(),
            rules = btn('Les mains', { act: 'open', data: { sheet: 'pkRules' } });
        if (!k) return `<div class="rl-btns">${rules}${btn(G.trnReady() ? 'S’inscrire' : 'Terminé cette semaine', { act: 'tnStart', kind: 'green', cls: 'grow', disabled: !G.trnReady() })}</div>`;
        if (showResult(k)) return `<div class="rl-btns">${btn('Quitter la salle', { act: 'tnClose', kind: 'gold', wide: true })}</div>`;
        if (k.done) return `<div class="rl-btns">${btn('Voir le podium', { act: 'tnSeen', kind: 'gold', wide: true })}</div>`;
        if (!k.h || k.h.ph === 'end') return `<div class="rl-btns">${rules}${btn(k.h ? 'Main suivante' : 'Donner les cartes', { act: 'tnNew', kind: 'green', cls: 'grow' })}</div>`;
        return tourView.foot();
    },
    close: () => tourView.stop(),
});

export function setupTournoi() {
    actions({
        tnStart: () => G.trnStart(),
        tnNew: () => {
            if (!G.trnNew()) return false;
            tourView.deal();
        },
        tnSeen: () => {
            const k = G.trnTable();
            k.seen = true;
            sfx(k.done.place === 1 ? 'slJack' : k.done.prize ? 'rlBig' : 'chips');
        },
        tnClose: () => {
            G.trnClose();
            closeSheet('tournoi');
        },
    });
}
