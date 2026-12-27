// Le hall du Trèfle d'or (1.280) : les salles, la caisse et la vitrine des lots.
import { state } from '../../core/state.js';
import { fmt } from '../../core/format.js';
import { CASINO, GRADES, LOTS, PLAQUE } from '../../data/casino.js';
import { DECOS } from '../../data/farm.js';
import { SALON } from '../../data/cartes.js';
import { GALERIE } from '../../data/galerie.js';
import { COURSES } from '../../data/courses.js';
import { CHAPTERS, PROJECTS } from '../../data/village.js';
import * as G from '../../systems/index.js';
import { casinoHallScene } from '../../art/casino/casino.js';
import { hallMachines } from '../../art/casino/machines.js';
import { gageBlock, galaScene, settleGage } from './gages.js';
import { actions, QUIET } from '../dom.js';
import { art, artImg, ico } from '../icons.js';
import { bar, btn, card, coins, empty, lines, section } from '../kit.js';
import { innerTabs } from '../innertabs.js';
import { confirmTap } from '../confirm.js';
import { go, ui } from '../app.js';
import { closeAll, closeSheet, defineSheet, openSheet, sheetOpts } from '../sheets.js';

const plaques = n => `<span class="coins">${fmt(n)}${ico(['ui', 'casPlaques'])}</span>`;
const greeting = () => {
    const c = G.casino();
    if (!G.rouletteOpen()) return 'Le hall est à nous. Encore un effort, et la rotonde rouvre avec sa roulette.';
    if (!c.n) return 'Vous voilà enfin ! Passez à la caisse, puis rejoignez-moi à la rotonde.';
    if (G.casinoGiftReady()) return `Bonsoir ! Vos ${GRADES[G.casinoGrade()].gift} plaques du jour vous attendent.`;
    return ['Bonsoir ! La roulette vous attend.', 'Votre place est toujours libre.', 'Marcel a encore demandé le 17.'][c.n % 3];
};
// une salle, ou le chantier qui l'ouvre
const room = (open, icon, title, sub, sheet, project, ch = SALON.ch) =>
    open
        ? card({ icon: ['ui', icon], title, sub, side: btn('Jouer', { act: 'open', data: { sheet }, kind: 'green', size: 'sm' }) })
        : card({
              icon: ['ui', icon],
              title,
              sub: G.chapterOpen(ch) ? `Après le chantier « ${PROJECTS[project].name} »` : `Au niveau ${CHAPTERS[ch - 1].lvl}, après ${{ [SALON.ch]: 'la rotonde', [GALERIE.ch]: 'le salon des cartes', [COURSES.ch]: 'la galerie des machines' }[ch]}`,
              side: G.projectOpen(project) ? btn('Y aller', { act: 'casProject', data: { p: project }, size: 'sm' }) : '',
              locked: !G.projectOpen(project),
          });
const blackjackText = () => (G.bjBusy() ? 'Votre main vous attend' : 'Six jeux, et Célestine à la banque');
const pokerText = () => (G.pokerState() ? `Votre place est gardée, avec ${fmt(G.pokerPlaying() ? G.pokerState().h.p[0].stack : G.pokerState().me)} plaques` : G.trnReady() ? 'Le tournoi de la semaine est ouvert' : 'Texas Hold’em, avec quatre villageois');
const machinesText = () => (G.reelOpen('trefle') ? `Jackpot : ${fmt(G.jackpotNow())} plaques` : 'Un levier, des fruits, et des tours gratuits');
const yamsText = () => (G.yamsGame() ? 'Votre grille vous attend' : 'Treize cases, trois joueurs, un pot');
const coursesText = () => (G.prixReady() ? 'Le Grand Prix du jour attend le départ' : 'Six partants, un guichet et une cloche');
function hallTab() {
    const open = G.rouletteOpen(),
        c = G.casino(),
        g = GRADES[G.casinoGrade()],
        next = G.casinoNext();
    return [
        [
            'scene',
            `<div class="cas-hall">${casinoHallScene({ roulette: open, cartes: G.blackjackOpen(), machines: G.galerieOpen() ? hallMachines() : '', gala: galaScene() })}<button class="cas-door mid" data-act="${open ? 'casRoulette' : 'casProject'}" aria-label="La rotonde"><span>La rotonde</span></button>${G.blackjackOpen() ? '<button class="cas-door left open" data-act="open" data-sheet="blackjack" aria-label="Les cartes"><span>Les cartes</span></button>' : '<span class="cas-door left"><span>Les cartes</span></span>'}${G.galerieOpen() ? '<button class="cas-door right open" data-act="open" data-sheet="galerie" aria-label="Les machines"><span>Les machines</span></button>' : '<span class="cas-door right"><span>Les machines</span></span>'}</div>`,
        ],
        [
            'host',
            `<div class="card cas-host"><div class="avatar">${artImg('villager', 'celestine')}</div><div class="card-main"><div class="card-title">Célestine</div><p class="card-sub">« ${greeting()} »</p></div>${G.casinoGiftReady() ? btn('Réclamer', { act: 'casGift', kind: 'gold', size: 'sm' }) : ''}</div>`,
        ],
        ['gala', G.pawned() ? gageBlock() : ''],
        [
            'rooms',
            card({
                icon: ['ui', 'casRoulette'],
                title: 'La roulette',
                sub: open ? 'Un cylindre européen, trois habitués et un seul zéro' : `Après le chantier « ${PROJECTS[CASINO.room].name} »`,
                side: open ? btn('Jouer', { act: 'casRoulette', kind: 'green', size: 'sm' }) : btn('Y aller', { act: 'casProject', size: 'sm' }),
            }) +
                room(G.blackjackOpen(), 'casBlackjack', 'Le blackjack', blackjackText(), 'blackjack', SALON.blackjack) +
                room(G.pokerOpen(), 'casPoker', 'Le poker', pokerText(), 'poker', SALON.poker) +
                room(G.desOpen(), 'casCraps', 'Le craps', G.crapsTable().point ? `Le point est ${G.crapsTable().point}, les dés vous attendent` : 'Deux dés, et toute la table qui retient son souffle', 'craps', SALON.poker) +
                room(G.desOpen(), 'casYams', 'Le yams', yamsText(), 'yams', SALON.poker) +
                room(G.galerieOpen(), 'casGalerie', 'Les machines à sous', machinesText(), 'galerie', GALERIE.room, GALERIE.ch) +
                room(G.coursesOpen(), 'casCourses', 'Les courses', coursesText(), 'courses', COURSES.room, COURSES.ch),
        ],
        [
            'member',
            `<div class="cas-card g${G.casinoGrade()}"><div class="cas-card-top"><b>Le Trèfle d’or</b><small>Carte de membre</small></div><div class="cas-card-name">${g.name}</div>${
                next ? `${bar((c.n - g.n) / (next.n - g.n), 'thin')}<small>Encore ${fmt(next.n - c.n)} partie${next.n - c.n > 1 ? 's' : ''} avant « ${next.name} » : ${next.gift} plaques offertes par jour, ${fmt(next.max)} au plus sur un numéro</small>` : '<small>La plus belle carte de la maison</small>'
            }</div>`,
        ],
        c.n
            ? [
                  'stats',
                  lines([
                      [['ui', 'casRoulette'], `${fmt(c.n)} partie${c.n > 1 ? 's' : ''} jouée${c.n > 1 ? 's' : ''}`],
                      [['ui', 'star'], c.best > 0 ? `Plus beau gain : ${fmt(c.best)} plaques` : 'Votre premier gain se fait attendre'],
                      [['ui', 'casPlaques'], `${fmt(c.staked)} plaques misées, ${fmt(c.won)} rendues par la table`],
                  ]),
              ]
            : ['stats', ''],
    ];
}

// combien de plaques d'un coup : des parts rondes de ce qui reste permis
const steps = max => [...new Set([100, 500, 1000, 5000].filter(n => n < max).slice(-2).concat(max))].filter(n => n > 0);
function cashTab() {
    const c = G.casino(),
        buy = G.plaqueBuyMax(),
        sell = G.plaqueSellMax(),
        held = c.gage ? c.gage.n : 0,
        leftB = G.plaqueBuyLimit() - c.bought,
        leftS = G.plaqueSellLimit() - c.sold;
    return [
        ['purse', `<div class="card cas-purse">${ico(['ui', 'casPlaques'], 'ico big')}<div class="card-main"><div class="card-title">${fmt(c.purse)} plaque${c.purse > 1 ? 's' : ''}</div><p class="card-sub">Une plaque vaut ${PLAQUE} pièces, à l’achat comme à la revente.</p></div></div>`],
        [
            'buy',
            `${section('Acheter des plaques')}<div class="card cas-desk"><p class="card-sub">${leftB > 0 ? `Encore ${fmt(leftB)} plaques aujourd’hui, sur ${fmt(G.plaqueBuyLimit())}.` : 'Vous avez atteint la limite du jour. La caisse rouvre à minuit.'}</p>${
                buy ? `<div class="cas-steps">${steps(buy).map(n => btn(`<b>${fmt(n)} plaques</b>${coins(n * PLAQUE)}`, { act: 'casBuy', data: { n }, kind: 'green' })).join('')}</div>` : leftB > 0 ? '<p class="card-sub">Il vous manque des pièces.</p>' : ''
            }</div>`,
        ],
        [
            'sell',
            `${section('Rendre des plaques')}<div class="card cas-desk"><p class="card-sub">${leftS > 0 ? `La caisse en reprend encore ${fmt(leftS)} aujourd’hui, sur ${fmt(G.plaqueSellLimit())}.` : 'La caisse a repris son compte du jour. Vos plaques restent dans votre bourse.'}</p>${
                sell ? `<div class="cas-steps">${steps(sell).map(n => btn(`<b>${fmt(n)} plaques</b>${coins(n * PLAQUE)}`, { act: 'casSell', data: { n }, kind: 'gold' })).join('')}</div>` : leftS > 0 ? `<p class="card-sub">${held && c.purse ? 'L’avance de votre vache se joue, elle ne se revend pas.' : 'Votre bourse est vide.'}</p>` : ''
            }</div>`,
        ],
        ['gage', `${section('Mettre une vache en gage')}${gageBlock()}`],
        [
            'note',
            lines([
                [['ui', 'clock'], 'Les limites repartent chaque vrai jour, à minuit. Elles grandissent avec votre niveau.'],
                [['ui', 'casCaisse'], 'Au casino, on perd plus souvent qu’on ne gagne : jouez les pièces dont la ferme n’a pas besoin.'],
            ]),
        ],
    ];
}

function lotsTab() {
    const c = G.casino();
    return [
        ['top', `<p class="cas-lots-top"><span>Des décorations pour le champ, qu’on ne trouve qu’ici. La carte de membre ouvre les plus belles.</span>${plaques(c.purse)}</p>`],
        [
            'lots',
            `<div class="cas-lots">${LOTS.map(l => {
                const d = DECOS[l.id],
                    has = c.lots[l.id],
                    ok = G.casinoLotOpen(l);
                return `<div class="cas-lot${has ? ' has' : ''}${ok ? '' : ' locked'}"><div class="cas-lot-art">${art('ui', l.id)}</div><b>${d.name}</b><small>+${d.charm} de charme</small>${
                    has ? `<span class="chip">${ico(['ui', 'check'])}Gagné</span>` : !ok ? `<span class="chip">${GRADES[l.grade].name}</span>` : btn(plaques(l.cost), { act: 'casLot', data: { id: l.id }, kind: 'green', size: 'sm', disabled: G.purseFree() < l.cost })
                }</div>`;
            }).join('')}</div>`,
        ],
    ];
}

defineSheet('casino', {
    cls: 'sheet-casino',
    title: () => `${ico(['ui', 'casino'])}Le Trèfle d’or`,
    render() {
        if (!G.casinoOpen()) return empty(state.level < CASINO.lvl ? `Le casino s’ouvre au niveau ${CASINO.lvl}, avec son chapitre.` : `Après le chantier « ${PROJECTS[CASINO.hall].name} », au Village.`);
        settleGage();
        const { cur, html } = innerTabs('casino', [
            ['hall', 'Le hall', ['ui', 'casino'], G.casinoGiftReady() ? 1 : 0],
            ['caisse', 'La caisse', ['ui', 'casCaisse']],
            ['lots', 'Les lots', ['ui', 'casVache']],
        ]);
        return [['tabs', html], ...(cur === 'caisse' ? cashTab() : cur === 'lots' ? lotsTab() : hallTab())];
    },
});

export function setupCasino() {
    actions({
        casRoulette: () => G.rouletteOpen() && openSheet('roulette'),
        casProject: (el, d) => {
            closeAll();
            ui.sel.map = 'casino';
            ui.sel.proj = d.p || CASINO.room;
            go('village/village#story');
        },
        casTab: (el, d) => {
            ui.sel['it:casino'] = d.v;
            ['roulette', 'blackjack', 'poker', 'bandit', 'galerie', 'plats', 'vaches', 'tournoi', 'courses', 'craps', 'yams'].filter(sheetOpts).forEach(closeSheet);
            openSheet('casino');
        },
        casGift: el => G.casinoGift(el),
        casBuy: (el, d) => G.buyPlaques(+d.n, el),
        casSell: (el, d) => G.sellPlaques(+d.n, el),
        casLot: (el, d) => (confirmTap('lot:' + d.id, el, 'Échanger ?') ? G.takeCasinoLot(d.id, el) : QUIET),
    });
}
