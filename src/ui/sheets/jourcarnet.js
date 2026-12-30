// La ferme d'un jour, depuis la 1.294 : vendre par quantités, l'élan, la saison du mois, la ferme sans fin, le mur des
// trophées et les cartes postales. La partie elle-même est dans jour.js.
import { toast, sfx } from '../../core/bus.js';
import { fmt, formatDuration, s } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { SEASONS } from '../../data/world.js';
import { JOUR_DURATIONS, JOUR_GOALS, JOUR_TERRAINS, JOUR_WEATHERS } from '../../data/jour.js';
import { ENDLESS, MONTH_STEPS, POSTS } from '../../data/jour4.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { COIN, ico } from '../icons.js';
import { bar, btn, card, chip, empty, section } from '../kit.js';
import { closeSheet, defineSheet, sheetOpts } from '../sheets.js';
import { confirmTap } from '../confirm.js';
import { defineLiveText, save } from '../app.js';
import { MEDAL, MEDAL_NAMES } from './jourplus.js';

const find = (list, id) => list.find(x => x.id === id);
const R = () => G.jourPlay() && G.jourPlay().R;
let K = {}; // ce que jour.js prête : begin, play, scoreText

// ---------------- pendant la partie ----------------
// l'élan : une jauge qui se remplit en récoltant ; pleine, une heure dorée commence
export function elanHtml(r) {
    if (!G.jourElanOn(r)) return '';
    if (G.jourHour(r))
        return `<div class="jr-elan on">${ico(['ui', 'jHeureOr'])}<b>Heure dorée</b><span>Tout compte double, encore <i data-live-t="jourHour">${formatDuration(r.hourEnd - r.t)}</i></span></div>`;
    return `<button class="jr-elan" data-act="jourElan" aria-label="Élan : ${Math.floor(r.elan)} sur 100">${ico(['ui', 'jElan'])}<small>Élan</small>${bar(r.elan / 100, 'gold')}</button>`;
}
defineLiveText('jourHour', () => (R() ? Math.max(0, R().hourEnd - R().t) : 0));
defineLiveText('jourNext', () => (R() && G.jourNextIn(R())) || 0);
defineLiveText('jourPenNext', () => (R() && G.jourPenIn(R())) || 0);
export const nextLine = (n, live, text) => (n ? `<p class="card-sub center">${text} dans <span data-live-t="${live}">${formatDuration(n)}</span></p>` : '');

// le but du moment, avec ce qu'il reste à faire
export function stageHtml(r) {
    const x = G.jourStage(r),
        n = G.jourStageNow(r),
        skip = G.jourSkipLeft(r);
    return `<div class="jr-stage">${ico(G.jourStageIcon(x))}<div><b>${G.jourStageText(x, G.jourCounted)}</b>${bar(n / x.n, 'gold')}</div><span>${fmt(n)}/${fmt(x.n)}</span>${skip > 0 ? `<button class="jr-skip" data-act="jourSkip" aria-label="Passer ce but, encore ${skip} fois">Passer</button>` : ''}</div>`;
}
// les buts de la 1.294 disent où ils en sont
export function goalMore(r) {
    const list = html => (html ? `<div class="jr-list">${html}</div>` : '');
    switch (r.cfg.goal) {
        case 'stages':
            return stageHtml(r);
        case 'sweeps': {
            const n = r.plots.filter(p => p.ready).length;
            return list(chip(`${n} mûre${s(n)} <small>sur 8</small>`, ['ui', 'jFaux'], n >= 8 ? 'jr-now' : ''));
        }
        case 'five':
            return list(
                Object.entries(r.bests)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5)
                    .map(([id, n]) => chip(fmt(n), ['item', id]))
                    .join(''),
            );
        case 'trades':
            return list(
                [
                    [r.cnt.harv, 'récoltes', 'jMoisson'],
                    [r.cnt.gather, 'au pré', 'trough'],
                    [r.cnt.lots, 'lots', 'jFourneaux'],
                ]
                    .map(([n, t, icon]) => chip(`${fmt(n)} <small>${t}</small>`, ['ui', icon], n === G.jourScore(r) ? 'jr-now' : ''))
                    .join(''),
            );
        case 'raise':
            return list(chip(`Prochaine vente : ${fmt(G.jourRaiseMin(r))}${COIN()} au moins`, ['ui', 'jSurenchere']));
        case 'bells': {
            const n = [...r.plots, ...r.trees].filter(x => x.ready).length,
                next = G.jourBellIn(r);
            return list(
                `${chip(`${n} mûre${s(n)}`, ['item', 'wheat'])}${next == null ? chip('La cloche a fini de sonner', ['ui', 'jCloche']) : `<span class="chip">${ico(['ui', 'jCloche'])}<span>Elle sonne dans <i data-live-t="jourBell">${formatDuration(next)}</i></span></span>`}`,
            );
        }
        case 'feast':
            return list(
                Object.keys(r.made)
                    .filter(id => r.made[id] > 0 && G.jourIsDish(id))
                    .slice(-8)
                    .map(id => `<span title="${ITEMS[id].name}">${ico(['item', id])}</span>`)
                    .join(''),
            );
    }
    return '';
}
defineLiveText('jourBell', () => (R() && G.jourBellIn(R())) || 0);

// vendre : la quantité se choisit, et chaque bouton dit ce qu'il rapporte
defineSheet('jourSellN', {
    title: o => `Vendre : ${ITEMS[o.id].name.toLowerCase()}`,
    cls: 'sheet-ask',
    render(o) {
        const r = R(),
            n = r && r.stock[o.id];
        if (!n || r.done) return '';
        const why = G.jourSellWhy(r);
        const c = r.cfg,
            miss = c.goal === 'exact' ? c.n - r.money : c.goal === 'raise' ? G.jourRaiseMin(r) : 0;
        const cash = k => Math.floor(G.jourSellPrice(r, o.id, k) * k);
        const sizes = G.jourHas(r, 'byTen')
            ? [10, 50, 100, Math.floor(n / 10) * 10].filter(k => k && k <= n)
            : [1, 2, 5, 10, 20, 50, Math.ceil(n / 2), n].filter(k => k <= n);
        const list = [...new Set(sizes)].sort((a, b) => a - b);
        const word = k => (k === n ? `Tout, ${fmt(k)}` : k === Math.ceil(n / 2) && k > 2 ? `La moitié, ${fmt(k)}` : fmt(k));
        return [
            [
                'top',
                `<p class="card-sub center">${fmt(n)} en grange. ${c.goal === 'exact' ? (miss > 0 ? `Il manque ${fmt(miss)} pièces pour tomber juste.` : 'La caisse dépasse déjà la somme.') : c.goal === 'raise' ? `Une vente compte à partir de ${fmt(miss)} pièces.` : 'Le prix baisse un peu quand un produit revient trop souvent.'}</p>`,
            ],
            ['why', why ? `<p class="state-line">${why}</p>` : ''],
            [
                'sizes',
                `<div class="jr-sizes">${list
                    .map(k => {
                        const good = (c.goal === 'raise' && cash(k) >= miss) || (c.goal === 'exact' && cash(k) === miss);
                        return `<button class="jr-size${good ? ' good' : ''}" data-act="jourSellK" data-id="${o.id}" data-n="${k}"${why ? ' aria-disabled="true"' : ''}><b>${word(k)}</b><span>${fmt(cash(k))}${COIN()}</span></button>`;
                    })
                    .join('')}</div>`,
            ],
        ];
    },
});

// ---------------- la saison du mois ----------------
const giftWord = x => `${x.gift} matériaux${x.deco ? ' et une décoration' : ''}`;
export function monthCard() {
    const M = G.jourMonth(),
        prev = M.step ? MONTH_STEPS[M.step - 1].pts : 0;
    return card({
        icon: ['ui', 'jSaison'],
        title: M.name,
        sub: `${M.goals.map(id => find(JOUR_GOALS, id).name).join(', ')} : double points.${bar(M.next ? (M.pts - prev) / (M.next.pts - prev) : 1, 'gold')}${M.next ? `Palier ${M.step + 1} à ${M.next.pts} points, vous en avez ${M.pts}` : 'Les dix paliers sont à vous'}`,
        side: btn('Voir', { act: 'open', data: { sheet: 'jourMonth' }, size: 'sm' }),
        cls: 'jr-hist',
    });
}
defineSheet('jourMonth', {
    title: () => G.jourMonth().name,
    cls: 'sheet-jour',
    render() {
        const M = G.jourMonth();
        return [
            [
                'how',
                `<p class="card-sub center">Chaque point gagné dans une ferme compte aussi pour le mois. ${M.days ? `Encore ${M.days} jour${s(M.days)}.` : 'Dernier jour.'}</p>`,
            ],
            ['goals', `${section('Ces buts comptent double')}<div class="jr-list">${M.goals.map(id => chip(find(JOUR_GOALS, id).name, find(JOUR_GOALS, id).icon)).join('')}</div>`],
            [
                'steps',
                `${section('Les paliers', `<small>${M.pts} point${s(M.pts)}</small>`)}<div class="card jr-ranks">${MONTH_STEPS.map((x, k) => `<div class="${k === M.step ? 'now' : k < M.step ? 'was' : ''}"><b>Palier ${k + 1}</b><span>${x.pts} points</span><small>${giftWord(x)}</small></div>`).join('')}</div>`,
            ],
        ];
    },
});

// ---------------- la ferme sans fin ----------------
export function endlessCard() {
    const best = G.jourEndlessBest();
    return `<div class="card jr-adv">${ico(['ui', 'jSansFin'], 'ico big')}<div class="card-title">La ferme sans fin</div><div class="card-sub">Trois minutes au départ. Chaque petit but réussi en rend quelques secondes, et le suivant est plus grand.</div>${best ? `<div class="card-sub">Votre record : ${best} buts</div>` : ''}${btn('Voir', { act: 'open', data: { sheet: 'jourEndless' }, kind: 'green', wide: true })}</div>`;
}
defineSheet('jourEndless', {
    title: 'La ferme sans fin',
    cls: 'sheet-jour',
    render: () => [
        [
            'rules',
            `<div class="card">${[
                [['ui', 'jEtapes'], 'Un petit but à la fois : récolter, cuisiner, vendre, remplir la grange. Un but qui ne convient pas se passe.'],
                [['ui', 'clock'], 'Chaque but réussi rend du temps, de moins en moins.'],
                [['ui', 'jDon'], 'Tous les cinq buts, un avantage à prendre.'],
                [['ui', 'yield'], `La première médaille de la semaine donne ${ENDLESS.gift} matériaux rares.`],
            ]
                .map(([i, t]) => `<div class="jr-lesson">${ico(i)}<span>${t}</span></div>`)
                .join('')}</div>`,
        ],
        [
            'steps',
            `${section('Les médailles', G.jourEndlessBest() ? `<small>record : ${G.jourEndlessBest()} buts</small>` : '')}<div class="jr-medals four">${ENDLESS.steps.map((n, k) => `<span>${ico(['ui', MEDAL[k + 1]])}<b>${n} buts</b></span>`).join('')}</div>`,
        ],
        ['busy', G.jourBusy({ dur: ENDLESS.dur }) ? '<p class="state-line">Une ferme courte est déjà en cours : finissez-la ou abandonnez-la d’abord.</p>' : ''],
    ],
    foot: () => btn('Commencer', { act: 'jourEndlessGo', kind: 'green', wide: true, disabled: G.jourBusy({ dur: ENDLESS.dur }) }),
});

// ---------------- le mur des trophées ----------------
export const wallCard = () =>
    card({
        icon: ['ui', 'jMur'],
        title: `Le mur des trophées : ${G.jourWall().filter(g => g.medal).length} sur ${JOUR_GOALS.length}`,
        sub: `Votre plus belle médaille dans chaque but. En or ou mieux : ${G.jourWallGold()}.`,
        side: btn('Voir', { act: 'open', data: { sheet: 'jourWall' }, size: 'sm' }),
        cls: 'jr-hist',
    });
defineSheet('jourWall', {
    title: 'Le mur des trophées',
    cls: 'sheet-jour',
    render: () => {
        const W = G.jourWall();
        return [
            [
                'sum',
                `<div class="jr-medals big four">${[4, 3, 2, 1].map(k => `<span>${ico(['ui', MEDAL[k]])}<b>${W.filter(g => g.medal === k).length}</b></span>`).join('')}</div>`,
            ],
            [
                'wall',
                `<div class="jr-wall">${W.map(g => `<button class="jr-trophy m${g.medal}" data-act="jourTrophy" data-id="${g.id}" aria-label="${g.name} : ${MEDAL_NAMES[g.medal]}">${ico(g.icon)}<span>${ico(['ui', MEDAL[g.medal]])}</span><small>${g.name}</small></button>`).join('')}</div>`,
            ],
        ];
    },
});

// ---------------- les cartes postales ----------------
export const postsCard = () =>
    card({
        icon: ['ui', 'jPoste'],
        title: `Les cartes postales : ${G.jourPosts().length} sur ${POSTS}`,
        sub: G.jourPosts().length ? 'Les fermes dont vous avez gardé le souvenir.' : 'À la fin d’une ferme, gardez-en une carte.',
        side: G.jourPosts().length ? btn('Voir', { act: 'open', data: { sheet: 'jourPosts' }, size: 'sm' }) : '',
        cls: 'jr-hist',
    });
const goalPic = x => (['most', 'race', 'wave', 'steady'].includes(x.goal) && x.prod ? ['item', x.prod] : find(JOUR_GOALS, x.goal).icon);
const day = at => new Date(at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
export function postHtml(x) {
    const T = find(JOUR_TERRAINS, x.terrain),
        W = find(JOUR_WEATHERS, x.weather),
        Z = find(SEASONS, x.season);
    return `<div class="jr-post ${x.season}"><div class="jr-post-pic">${ico(T.icon, 'ico big')}<span class="sky">${ico(W.icon)}</span><span class="goal">${ico(goalPic(x))}</span><span class="medal">${ico(['ui', MEDAL[x.medal]])}</span></div><div class="jr-post-back"><b>${esc(x.title)}</b><small>${T.name}, ${Z.name.toLowerCase()}</small><small>${K.scoreText(x, x.score)} · ${find(JOUR_DURATIONS, x.dur).name} · ${day(x.at)}</small></div></div>`;
}
defineSheet('jourPosts', {
    title: 'Les cartes postales',
    cls: 'sheet-jour',
    render: () => {
        const list = G.jourPosts();
        if (!list.length) return empty('Aucune carte pour l’instant.');
        return list.map(x => [
            x.code,
            `${postHtml(x)}<div class="row-btns jr-post-acts">${btn('Retirer', { act: 'jourPostDrop', data: { code: x.code }, kind: 'ghost', size: 'sm' })}${btn('Rejouer', { act: 'jourAgain', data: { code: x.code }, size: 'sm' })}</div>`,
        ]);
    },
});
// au bilan : garder un souvenir de la ferme
export const postBtn = p =>
    p.R.cfg.endless || !G.jourMedal(p.R, p.robot)
        ? ''
        : btn(G.jourHasPost(p.code) ? 'Carte postale gardée' : 'Garder une carte postale', {
              act: 'jourPostKeep',
              icon: ['ui', 'jPoste'],
              wide: true,
              disabled: G.jourHasPost(p.code),
          });
// ce que la ferme apporte à la saison du mois
export const monthReport = o =>
    o && o.month
        ? `<div class="jr-gift">${ico(['ui', 'jSaison'], 'ico big')}<span><b>${o.month.name} : +${o.month.pts} point${s(o.month.pts)}</b><small>${o.month.step ? `Palier ${o.month.step} atteint` : o.month.twice ? 'Ce but compte double ce mois-ci' : 'La saison du mois avance'}</small></span></div>${o.month.gift.length ? `<div class="jr-list">${o.month.gift.map(g => chip(`${g.name} ×${g.n}`, g.icon)).join('')}</div>` : ''}`
        : '';

export function setupJourCarnet(kit) {
    K = kit;
    actions({
        jourElan: () => toast('Chaque récolte, ramassage ou lot récupéré donne de l’élan. À fond, une heure dorée commence et tout compte double.', ['ui', 'jElan']),
        jourSkip: K.play(r => G.jourStageSkip(r)),
        jourSellK: (el, d) => {
            K.play(r => G.jourSell(r, d.id, +d.n))(el, d);
            const r = R();
            if (sheetOpts('jourSellN') && (!r || r.done || !(r.stock[d.id] > 0))) closeSheet('jourSellN');
        },
        jourTrophy: (el, d) => {
            const g = G.jourWall().find(x => x.id === d.id);
            toast(`${g.name}. ${g.medal ? MEDAL_NAMES[g.medal] : 'Pas encore de médaille'}.`, g.icon);
        },
        jourEndlessGo: () => {
            if (G.jourBusy({ dur: ENDLESS.dur })) return;
            K.begin(G.jourEndless());
        },
        jourPostKeep: () => {
            const p = G.jourPlay();
            if (!p || !p.R.done) return;
            if (!G.jourPostKeep(p, G.jourMedal(p.R, p.robot))) return toast(`L’album est plein : retirez une des ${POSTS} cartes dans le carnet.`, ['ui', 'info']);
            sfx('click');
            save();
            toast('Carte rangée dans votre carnet.', ['ui', 'jPoste']);
        },
        jourPostDrop: (el, d) => {
            if (!confirmTap(`jourPost${d.code}`, el, 'Touchez encore pour retirer')) return;
            G.jourPostDrop(d.code);
            save();
        },
    });
}
