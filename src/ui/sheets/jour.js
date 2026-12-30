// La ferme d'un jour : tirer une ferme, la jouer, lire son bilan, partager son code.
import { toast, sfx } from '../../core/bus.js';
import { fmt, formatDuration, pct, s } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { MACHINES } from '../../data/machines.js';
import { ANIMALS } from '../../data/animals.js';
import { VILLAGERS } from '../../data/village.js';
import { SEASONS } from '../../data/world.js';
import {
    JOUR,
    JOUR_BOOSTS,
    JOUR_COLORS,
    JOUR_DURATIONS,
    JOUR_EVENTS,
    JOUR_GOALS,
    JOUR_LEVELS,
    JOUR_LOTS,
    JOUR_RULES,
    JOUR_STARTS,
    JOUR_TERRAINS,
    JOUR_TIPS,
    JOUR_WEATHERS,
} from '../../data/jour.js';
import * as G from '../../systems/index.js';
import { actions, esc, QUIET } from '../dom.js';
import { ico, art, artImg, COIN } from '../icons.js';
import { bar, btn, card, chip, empty, section, segmented } from '../kit.js';
import { closeSheet, defineSheet, render as renderSheets, sheetOpts, topSheet } from '../sheets.js';
import { confirmTap } from '../confirm.js';
import { defineLive, defineLiveText, live, save, ui } from '../app.js';
import { innerTabs } from '../innertabs.js';
import {
    MEDAL,
    MEDAL_NAMES,
    adventureTab,
    askBanner,
    askNow,
    benchHint,
    benchHtml,
    perkChips,
    rankCard,
    reportFoot,
    reportHtml,
    rivalHtml,
    setupJourPlus,
    starsHtml,
    starsList,
} from './jourplus.js';
import { elanHtml, goalMore, monthCard, monthReport, nextLine, postBtn, postsCard, setupJourCarnet, wallCard } from './jourcarnet.js';
import { matchQ, page, queryOf, searchBox } from '../pager.js';
import { longPress } from '../longpress.js';

const low = t => t.charAt(0).toLowerCase() + t.slice(1);
const find = (list, id) => list.find(x => x.id === id);
const R = () => G.jourPlay() && G.jourPlay().R;
const dur = cfg => find(JOUR_DURATIONS, cfg.dur);
const goalIcon = cfg => (['most', 'race', 'wave', 'steady'].includes(cfg.goal) ? ['item', cfg.prod] : find(JOUR_GOALS, cfg.goal).icon);
const seasonOf = id => find(SEASONS, id);
// le score, en mots : « 12 », « 3 paniers », « 4 min 10 » à la course
function scoreText(cfg, n) {
    if (G.jourTimed(cfg) === 't') return formatDuration(n);
    const u = find(JOUR_GOALS, G.jourGoalOf(cfg)).unit;
    return u === '%' ? pct(n / 100) : u ? `${fmt(n)} ${u}${s(n)}` : fmt(n);
}

// ---------------- la ferme proposée ----------------
let offer = null; // { code, cfg, robot }
function roll() {
    const o = pick();
    offer = G.jourRandom(o.dur, o.level) || offer;
}
const pick = () => (ui.sel.jour = ui.sel.jour || { dur: 'm10', level: 1, code: '' });

// told : la partie est finie, l'objectif secret peut se lire
const medalLine = ({ cfg, robot }, told = false) => {
    const all = G.jourSteps(cfg, robot);
    const steps = G.jourTimed(cfg)
        ? ['Arriver au bout', ...all.slice(1).map(n => (G.jourTimed(cfg) === 't' ? `En ${formatDuration(n)}` : scoreText(cfg, Math.floor(n))))]
        : cfg.goal === 'secret' && !told
          ? JOUR.medals.map(m => `${pct(m)} du jeu`)
          : all.map(n => scoreText(cfg, n));
    if (cfg.v3 && cfg.goal === 'exact') steps.push('Avant les deux tiers du temps');
    return `<div class="jr-medals${steps.length > 3 ? ' four' : ''}">${steps.map((t, k) => `<span>${ico(['ui', MEDAL[k + 1]])}<b>${t}</b></span>`).join('')}</div>`;
};
const para = (icon, name, sub, kind = '') => `<div class="jr-para">${ico(icon)}<span><small>${kind}</small><b>${name}</b><em>${sub}</em></span></div>`;
// ce qu'il faut pour le but, quand il se cuisine
const needHtml = c => {
    const n = c.need;
    if ((!n.machines.length && c.goal !== 'rainbow') || c.goal === 'bingo') return '';
    const list = [
        ...n.crops.map(id => ['item', id, ITEMS[id].name]),
        ...n.trees.map(id => ['item', id, ITEMS[id].name]),
        ...n.beasts.map(id => ['animal', id, ANIMALS[id].name]),
        ...n.machines.map(id => ['machine', id, MACHINES[id].name]),
    ];
    return `<div class="jr-list">${list.map(([k, id, name]) => chip(name, [k, id])).join('')}</div>`;
};
// garder une ferme parmi ses préférées
const heart = o => {
    const on = G.jourIsFav(o.code);
    return `<button class="jr-heart" data-act="jourFav" data-code="${o.code}" data-title="${esc(o.title || G.jourTitle(o.cfg))}" data-dur="${o.dur || o.cfg.dur}" aria-pressed="${on}" aria-label="${on ? 'Ne plus garder cette ferme' : 'Garder cette ferme'}">${ico(['ui', on ? 'heart' : 'heartOff'])}</button>`;
};
// brief : la carte d'un chemin à choisir, sans le détail de chaque réglage
// swap : chaque élément porte un bouton pour le changer seul
function farmCard(o, brief = false, swap = false) {
    const c = o.cfg,
        T = find(JOUR_TERRAINS, c.terrain),
        S = find(JOUR_STARTS, c.start),
        W = find(JOUR_WEATHERS, c.weather),
        B = find(JOUR_BOOSTS, c.boost),
        Z = seasonOf(c.season);
    const turn = (k, name) =>
        swap ? `<button class="jr-turn" data-act="jourSwap" data-k="${k}" aria-label="Changer seulement : ${name}">${ico(['ui', 'turn'])}</button>` : '';
    const line = (k, icon, name, sub, kind) => para(icon, name, sub, kind).replace(/<\/div>$/, `${turn(k, name)}</div>`);
    const bulk = c.start === 'full' ? ` Ici : ${G.jourPlural(c.bulk)}.` : '';
    const paras = brief
        ? `<div class="jr-list">${chip(T.name, T.icon)}${chip(S.name, S.icon)}${chip(`${Z.name}, ${W.name.toLowerCase()}`, ['ui', Z.icon])}${chip(B.name, B.icon)}</div>`
        : '';
    return `<div class="card jr-farm"><div class="jr-farm-top"><span class="jr-big">${ico(goalIcon(c), 'ico big')}</span><div class="card-main"><div class="card-title">${G.jourTitle(c)}</div><div class="card-sub">${G.jourGoalText(c)}</div></div>${turn('goal', find(JOUR_GOALS, c.goal).name)}</div>
        ${needHtml(c)}${['bingo', 'menu'].includes(c.goal) ? `<div class="jr-bingo small">${c.list.map(id => `<span title="${ITEMS[id].name}">${ico(['item', id])}</span>`).join('')}</div>` : ''}
        ${medalLine(o)}
        ${brief ? paras : starsList(c)}${
            brief
                ? ''
                : `<div class="jr-paras">${line('terrain', T.icon, T.name, T.desc, 'Terrain')}${line('start', S.icon, S.name, S.desc + bulk, 'Départ')}${line(
                      'weather',
                      ['ui', Z.icon],
                      `${Z.name}, ${W.name.toLowerCase()}`,
                      W.desc,
                      'Ciel',
                  )}${line('boost', B.icon, B.name, B.desc, 'Coup de pouce')}</div>`
        }
        <div class="jr-rules">${c.rules
            .map(id => find(JOUR_RULES, id))
            .map((r, k) => line(`r${k + 1}`, r.icon, r.name, r.desc, 'Contrainte'))
            .join(
                '',
            )}${c.daily ? para(['ui', 'calendar'], 'Et une de plus chaque jour', c.daily.map((id, k) => (k ? low(find(JOUR_RULES, id).name) : find(JOUR_RULES, id).name)).join(', puis ') + '.', 'Contrainte') : ''}</div>
        ${brief ? '' : `<div class="jr-code-line"><span><b>${G.jourName(o.code)}</b><small>Code ${codeText(o.code)}</small></span>${heart(o)}</div>`}</div>`;
}
// ce que la première médaille d'une ferme du jour rapporte
const doubled = c => (G.jourFeatured(c.goal) ? ' · points doublés' : '');
const giftText = t => `${t.gift} matériaux rares${t.deco ? ' et une décoration' : ''}`;
const levelOf = cfg => JOUR_LEVELS[cfg.rules.length - 1].name;
const leftHtml = slot => `<span data-live-t="jourLeft:${slot}">${formatDuration(G.jourLeftNow(slot))}</span>`;
const BUSY = {
    short: 'Une ferme courte est déjà en cours : finissez-la ou abandonnez-la d’abord.',
    long: 'Une ferme longue est déjà en cours : finissez-la ou abandonnez-la d’abord.',
    week: 'Une grande ferme est déjà en cours : finissez-la ou abandonnez-la d’abord.',
};
const SPENT = 'Un seul essai : vous avez déjà joué cette ferme.';
const stuck = o => G.jourSpent(o) || G.jourBusy(o.cfg);
const busyLine = o => (o && stuck(o) ? `<p class="state-line">${G.jourSpent(o) ? SPENT : BUSY[G.jourSlot(o.cfg)]}</p>` : '');

// ---------------- aujourd'hui ----------------
function todayTab() {
    const plays = G.jourPlays();
    const running = slot => {
        const p = G.jourPlay(slot),
            c = p.R.cfg,
            over = !G.jourLeftNow(slot);
        return card({
            icon: goalIcon(c),
            title: G.jourTitle(c),
            sub: over ? `${dur(c).name} · finie` : c.rules.includes('blind') ? `${dur(c).name} · en cours, sans montre` : `${dur(c).name} · reste ${leftHtml(slot)}`,
            side: btn(over ? 'Voir le bilan' : 'Reprendre', { act: 'jourOpen', data: { slot }, kind: over ? 'gold' : 'green', size: 'sm' }),
            cls: 'jr-hist',
        });
    };
    const offerCard = t => {
        const x = G.jourToday(t.id),
            c = x.cfg,
            medal = G.jourDayMedal(x.day);
        return card({
            icon: goalIcon(c),
            title: G.jourTitle(c),
            sub: `${t.name} · ${dur(c).name} · ${levelOf(c).toLowerCase()}${doubled(c)}<br>${medal ? `${ico(['ui', MEDAL[medal]])}${MEDAL_NAMES[medal]}` : `${ico(['ui', 'yield'])}${giftText(t)}`}`,
            side: btn('Voir', { act: 'open', data: { sheet: 'jourFarm', kind: t.id }, size: 'sm' }),
            cls: 'jr-hist',
        });
    };
    const list = G.jourTodayList().map(t => [t.id, offerCard(t)]);
    return [
        ['on', plays.length ? `${section('En cours')}${plays.map(running).join('')}` : ''],
        [
            'day',
            `${section('Les fermes du jour')}${list
                .slice(0, 3)
                .map(x => x[1])
                .join('')}`,
        ],
        ['week', `${section('Jusqu’à dimanche')}${list
                .slice(3)
                .reverse()
                .map(x => x[1])
                .join('')}`],
        [
            'help',
            '<p class="card-sub center">Les mêmes pour tout le monde. Le cadeau et les cartes viennent avec la première médaille, les plus belles en donnent davantage. On peut recommencer autant qu’on veut.</p>',
        ],
    ];
}
defineSheet('jourFarm', {
    title: o => G.jourGift(o.kind).name,
    cls: 'sheet-jour',
    render(o) {
        const x = G.jourToday(o.kind),
            medal = G.jourDayMedal(x.day);
        const t = G.jourGift(o.kind);
        return [
            [
                'gift',
                `<div class="jr-gift">${ico(medal ? ['ui', MEDAL[medal]] : ['ui', 'yield'], 'ico big')}<span><b>${dur(x.cfg).name}, ${levelOf(x.cfg).toLowerCase()}</b><small>${medal ? `${MEDAL_NAMES[medal]} ${medal < 4 ? 'gagnée, chaque médaille au-dessus donne le reste' : 'gagnée, tout le cadeau est donné'}` : `À la première médaille : ${giftText(t)}. Plus la médaille est belle, plus il y en a.`}</small></span></div>`,
            ],
            ['farm', farmCard(x)],
        ];
    },
    foot: o => {
        const x = G.jourToday(o.kind);
        return `${busyLine(x)}<div class="row-btns jr-go">${btn('Commencer', { act: 'jourStart', data: { from: o.kind }, kind: 'green', disabled: G.jourBusy(x.cfg) })}</div>`;
    },
});
const codeText = c => `<b class="jr-code">${c}</b>`;

function drawTab() {
    const o = pick();
    if (!offer || offer.cfg.dur !== o.dur || offer.cfg.rules.length !== o.level) roll();
    const d = find(JOUR_DURATIONS, o.dur);
    return [
        [
            'dur',
            `${section('Combien de temps ?')}<div class="chips-row wrap">${[...JOUR_DURATIONS].sort((a, b) => a.sec - b.sec).map(x => `<button class="pick-chip${x.id === o.dur ? ' on' : ''}" data-act="jourDur" data-v="${x.id}">${x.name}</button>`).join('')}</div>
            <p class="card-sub jr-note">${d.speed > 1 ? `Tout y va ${d.speed} fois plus vite.` : 'Tout y va au rythme de votre ferme : quelques visites suffisent.'} ${d.pause ? 'Le temps s’arrête quand vous fermez.' : 'Le temps continue même quand vous fermez.'}</p>`,
        ],
        [
            'level',
            segmented(
                JOUR_LEVELS.map(l => [String(l.n), l.name]),
                String(o.level),
                'jourLevel',
            ),
        ],
        ['farm', offer ? farmCard(offer, false, true) : empty('Aucune ferme ne convient : essayez une autre durée.')],
        ['more', section('Autrement')],
        ['comp', compDoor()],
        [
            'code',
            card({
                icon: ['ui', 'share'],
                title: 'Le code d’un ami',
                sub: 'Seize signes, et vous jouez exactement la même ferme.',
                side: btn('Entrer', { act: 'open', data: { sheet: 'jourCodeIn' }, size: 'sm' }),
                cls: 'jr-hist',
            }),
        ],
    ];
}
// la porte du générateur : dix fermes du jour réussies l'ouvrent
function compDoor() {
    const n = G.ensureJour().gifts,
        open = G.jourCompOpen();
    return card({
        icon: ['ui', 'gear'],
        title: 'Composer ma ferme',
        sub: open
            ? 'Choisissez vous-même chaque réglage, avec les cartes que vous avez gagnées.'
            : `S’ouvre avec une médaille dans ${JOUR.comp} fermes du jour : ${n} sur ${JOUR.comp}.${bar(n / JOUR.comp, 'gold')}`,
        side: open ? btn('Composer', { act: 'open', data: { sheet: 'jourComp' }, size: 'sm' }) : '',
        cls: 'jr-hist',
    });
}
const foundFarm = () => {
    const o = pick();
    return o.found && G.jourClean(o.found.code) === G.jourClean(o.code) ? o.found : null;
};
defineSheet('jourCodeIn', {
    title: 'Le code d’un ami',
    cls: 'sheet-jour',
    render() {
        const o = pick(),
            got = foundFarm();
        return [
            [
                'code',
                `<div class="card jr-enter"><div class="card-sub">Le même code donne toujours la même ferme : même terrain, mêmes contraintes, mêmes rencontres au même moment.</div>
            <input class="text-input jr-input" data-input="jourCode" value="${esc(o.code || '')}" placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="24" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Code de la ferme">
            ${btn('Lire ce code', { act: 'jourRead', kind: 'green', wide: true })}${o.why ? `<p class="state-line">${o.why}</p>` : ''}</div>`,
            ],
            ['farm', got ? farmCard(got) : ''],
        ];
    },
    foot() {
        const got = foundFarm();
        return got ? startFoot(got, { act: 'jourStart', data: { from: 'code' } }) : '';
    },
});
function bookTab() {
    const J = G.ensureJour();
    const cards = [
        'cards',
        card({
            icon: ['ui', 'jBingo'],
            title: `Les cartes : ${G.jourCardCount()} sur ${G.JOUR_CARD_MAX}`,
            sub: 'Chaque ferme du jour où vous gagnez une médaille donne les siennes. Elles servent à composer vos fermes.',
            side: btn('Voir', { act: 'open', data: { sheet: 'jourCards' }, size: 'sm' }),
            cls: 'jr-hist',
        }),
    ];
    const favs = [
        'favs',
        G.jourFavs().length
            ? `${section('Mes fermes préférées', `<small>${G.jourFavs().length} sur ${JOUR.favs}</small>`)}${G.jourFavs()
                  .map(f =>
                      card({
                          icon: find(JOUR_GOALS, f.goal) ? find(JOUR_GOALS, f.goal).icon : ['ui', 'jour'],
                          title: G.jourName(f.code),
                          sub: `${esc(f.title)} · ${find(JOUR_DURATIONS, f.dur).name}<br>${codeText(f.code)}`,
                          side: heart(f) + btn('Jouer', { act: 'jourAgain', data: { code: f.code }, size: 'sm' }),
                          cls: 'jr-hist jr-fav',
                      }),
                  )
                  .join('')}`
            : '',
    ];
    if (!J.n)
        return [
            ['none', empty('Aucune partie finie pour l’instant. Vos médailles et vos meilleurs scores s’écriront ici.')],
            ['rank', rankCard()],
            ['month', monthCard()],
            cards,
            favs,
        ];
    return [
        [
            'medals',
            `<div class="jr-medals big four">${[4, 3, 2, 1].map(k => `<span>${ico(['ui', MEDAL[k]])}<b>${J.medals[k - 1]}</b></span>`).join('')}</div><p class="card-sub center">${J.n} partie${s(J.n)} finie${s(J.n)}${J.gifts ? `, ${J.gifts} cadeau${J.gifts > 1 ? 'x' : ''} reçu${s(J.gifts)}` : ''}</p>`,
        ],
        ['rank', rankCard()],
        ['month', monthCard()],
        ['wall', wallCard()],
        ['posts', postsCard()],
        cards,
        favs,
        [
            'list',
            `${section('Les dernières fermes')}${J.hist
                .map(h =>
                    card({
                        icon: ['ui', MEDAL[h.medal]],
                        title: esc(h.title),
                        sub: `${find(JOUR_DURATIONS, h.dur).name} · ${h.ok ? scoreText(h, h.score) : 'pas terminée'}<br>${codeText(h.code)}`,
                        side: btn('Rejouer', { act: 'jourAgain', data: { code: h.code }, size: 'sm' }),
                        cls: 'jr-hist',
                    }),
                )
                .join('')}`,
        ],
    ];
}

// ---------------- composer ma ferme ----------------
const cardOf = (kind, id) => find(G.JOUR_CARDS[kind], id);
const comp = () => (ui.sel.jourComp = ui.sel.jourComp || { level: 1, lock: { dur: 'm10' } });
let made = null, // la ferme composée : { code, cfg, robot }
    asked = null; // les choix possibles du réglage ouvert, gardés tant que rien ne change
// refait la ferme ; keep : ne changer que ce que le nouveau choix oblige à changer
function compose(keep) {
    const o = comp();
    const x = G.jourCompose(o.lock, o.level, { base: keep && made ? made.code : null });
    if (x.code) made = x;
    return x;
}
const upper = t => t.charAt(0).toUpperCase() + t.slice(1);
// ce qu'un réglage montre : son dessin, son nom, sa description
function optOf(k, id) {
    if (k === 'dur') return { icon: ['ui', 'clock'], name: find(JOUR_DURATIONS, id).name, desc: '' };
    if (k === 'prod') return { icon: ['item', id], name: ITEMS[id].name, desc: '' };
    if (k === 'season') return { icon: ['ui', seasonOf(id).icon], name: seasonOf(id).name, desc: '' };
    if (k === 'weather') return find(JOUR_WEATHERS, id);
    return cardOf(G.JOUR_FIELDS[k].card, id);
}
defineSheet('jourComp', {
    title: 'Composer ma ferme',
    cls: 'sheet-jour',
    open: () => made || compose(),
    render() {
        const o = comp();
        if (!made) return '';
        const c = made.cfg;
        const row = k => {
            const id = G.jourValue(c, k),
                x = optOf(k, id),
                on = o.lock[k] != null;
            return `<div class="jr-set${on ? ' on' : ''}"><button class="jr-set-main" data-act="open" data-sheet="jourPick" data-kind="${k}">${ico(x.icon)}<span><small>${G.JOUR_FIELDS[k].name} · ${on ? 'votre choix' : 'au hasard'}</small><b>${x.name}</b></span></button><button class="jr-lock" data-act="jourLock" data-k="${k}" aria-pressed="${on}" aria-label="${on ? 'Laisser au hasard' : 'Garder ce réglage'}">${ico(['ui', 'lock'])}</button></div>`;
        };
        return [
            [
                'level',
                segmented(
                    JOUR_LEVELS.map(l => [String(l.n), l.name]),
                    String(o.level),
                    'jourCompLevel',
                ),
            ],
            ['rows', `<div class="jr-sets">${G.jourRows(o.level, c.goal).map(row).join('')}</div>`],
            ['help', '<p class="card-sub center">Touchez un réglage pour le choisir. Le cadenas le garde quand vous relancez les autres.</p>'],
            [
                'farm',
                `<div class="card jr-farm"><div class="jr-farm-top"><span class="jr-big">${ico(goalIcon(c), 'ico big')}</span><div class="card-main"><div class="card-title">${G.jourTitle(c)}</div><div class="card-sub">${G.jourGoalText(c)}</div></div></div>${needHtml(c)}${medalLine(made)}<div class="jr-code-line"><span><b>${G.jourName(made.code)}</b><small>Code ${codeText(made.code)}</small></span>${heart(made)}</div></div>`,
            ],
        ];
    },
    foot: () =>
        `${busyLine(made)}<div class="row-btns jr-go">${btn('Relancer', { act: 'jourCompRoll', icon: ['ui', 'turn'] })}${btn('Commencer', { act: 'jourStart', data: { from: 'comp' }, kind: 'green', disabled: !made || stuck(made) })}</div>`,
});
function choices(k, ids) {
    const o = comp(),
        key = JSON.stringify([k, o, made.code]);
    if (!asked || asked.key !== key) asked = { key, why: {} };
    const todo = ids.filter(id => !(id in asked.why));
    if (todo.length) Object.assign(asked.why, G.jourChoices(k, o.lock, o.level, made.code, { ids: todo }));
    return asked.why;
}
defineSheet('jourPick', {
    title: o => G.JOUR_FIELDS[o.kind].name,
    cls: 'sheet-jour',
    render(o) {
        if (!made) return '';
        const k = o.kind,
            all = G.JOUR_FIELDS[k].list,
            now = comp().lock[k];
        const opt = (id, why) => {
            const x = optOf(k, id);
            const sub = why === 'card' ? 'Carte à gagner dans une ferme du jour.' : upper(why ? `${why}.` : x.desc);
            return `<button class="jr-opt${now === id ? ' on' : ''}" data-act="jourPickOne" data-k="${k}" data-id="${id}"${why ? ' aria-disabled="true"' : ''} data-card="${why === 'card' ? 1 : ''}">${ico(x.icon)}<span><b>${x.name}</b>${sub ? `<small>${sub}</small>` : ''}</span></button>`;
        };
        const free = `<button class="jr-opt${now == null ? ' on' : ''}" data-act="jourPickOne" data-k="${k}" data-id="">${ico(['ui', 'turn'])}<span><b>Au hasard</b><small>Change à chaque relance.</small></span></button>`;
        if (k === 'prod') {
            const q = queryOf('jrProd'),
                pg = page(
                    'jrProd',
                    all.filter(id => matchQ(q, ITEMS[id].name)),
                    12,
                    { foot: true },
                );
            const why = choices(k, pg.items);
            return [
                ['find', searchBox('jrProd', 'Chercher un produit')],
                ['list', `<div class="jr-opts">${free}${pg.top}${pg.items.map(id => opt(id, why[id])).join('')}${pg.more}</div>`],
            ];
        }
        const why = choices(k, all),
            rank = id => (why[id] === 'card' ? 2 : why[id] ? 1 : 0);
        return `<div class="jr-opts">${free}${[...all]
            .sort((a, b) => rank(a) - rank(b))
            .map(id => opt(id, why[id]))
            .join('')}</div>`;
    },
});
defineSheet('jourCards', {
    title: 'Les cartes',
    cls: 'sheet-jour',
    render() {
        const NAMES = { goal: 'Buts', terrain: 'Terrains', start: 'Départs', rule: 'Contraintes', boost: 'Coups de pouce', event: 'Événements' };
        return Object.entries(G.JOUR_CARDS).map(([k, list]) => [
            k,
            `${section(NAMES[k], `<small>${G.jourCardCount(k)} sur ${list.length}</small>`)}<div class="jr-cards">${list
                .map(x => {
                    const own = G.jourHasCard(k, x.id);
                    return `<button class="jr-card${own ? '' : ' miss'}" data-act="jourCard" data-k="${k}" data-id="${x.id}" aria-label="${x.name}${own ? '' : ', à gagner'}">${ico(x.icon)}<small>${x.name}</small></button>`;
                })
                .join('')}</div>`,
        ]);
    },
});

// ---------------- la partie ----------------
function goalHtml(r) {
    const c = r.cfg,
        L = c.list,
        made = id => r.made[id] || 0;
    if (['basket', 'two', 'chain'].includes(c.goal))
        return `<div class="jr-list">${L.map((id, k) => chip(`${made(id)}${c.goal === 'basket' ? ` <small>par ${c.qty[k]}</small>` : ''}`, ['item', id])).join('')}</div>`;
    const list = html => `<div class="jr-list">${html}</div>`;
    if (c.goal === 'relay')
        return list(L.map((id, k) => `<span class="chip${id === G.jourLeg(r) ? ' jr-now' : ' jr-off'}">${ico(['item', id])}${ITEMS[id].name}</span>`).join(''));
    if (c.goal === 'rainbow') return list(L.map((id, k) => chip(`${G.jourColor(r, k)} <small>${COLORS[k]}</small>`, ['item', id])).join(''));
    if (c.goal === 'menu')
        return `<div class="jr-bingo six">${L.map(id => `<span class="${made(id) ? 'on' : ''}" title="${ITEMS[id].name}">${ico(['item', id])}</span>`).join('')}</div>`;
    if (['wave', 'steady'].includes(c.goal)) {
        const q = G.quarter(r);
        return `<div class="jr-quarters">${r.qs.map((n, k) => `<span class="${k === q ? 'now' : k > q ? 'off' : ''}"><small>${c.goal === 'steady' && !k ? 'Pour rien' : `${k + 1}${k ? 'e' : 'er'} quart`}</small><b>${fmt(n)}</b></span>`).join('')}</div>`;
    }
    if (c.goal === 'piles')
        return list(
            Object.keys(r.stock)
                .filter(id => id !== 'fertilizer' && r.stock[id] > 0)
                .sort((a, b) => r.stock[b] - r.stock[a])
                .slice(0, 6)
                .map(id => chip(fmt(r.stock[id]), ['item', id]))
                .join(''),
        );
    if (c.goal === 'thrift') return list(chip(r.low == null ? 'Compte à partir de la mi-temps' : 'Ne descendez pas plus bas', ['ui', 'jBas']));
    if (c.goal === 'taps') return list(chip(`${r.gest} geste${s(r.gest)}`, ['ui', 'hand']));
    if (c.goal === 'frugal') return list(chip(`${r.used} graine${s(r.used)} semée${s(r.used)}`, ['ui', 'jDose']));
    if (c.goal === 'secret' && !G.jourKnown(r))
        return list(
            c.trio
                .map(g => {
                    const own = g === 'most',
                        x = find(JOUR_GOALS, g);
                    return chip(`${own ? ITEMS[c.prod].name : x.name} : ${fmt(G.jourScore(r, g))}`, own ? ['item', c.prod] : x.icon);
                })
                .join(''),
        );
    return goalMore(r);
}
const COLORS = Object.keys(JOUR_COLORS);
// les clients : ceux du but, ou ceux qui passent
function ordersHtml(r) {
    if (!r.orders.length) return '';
    const names = Object.keys(VILLAGERS),
        happy = r.cfg.goal === 'happy';
    return `<div class="jr-orders">${r.orders
        .map((o, k) => {
            const ok = G.jourCanServe(r, k);
            const price = happy ? `${G.jourMood(r, o)}${ico(['ui', 'heart'])}` : `${fmt(o.pay)}${COIN()}`;
            return `<button class="jr-order${ok ? ' ok' : ''}" data-act="jourServe" data-k="${k}"${ok ? '' : ' aria-disabled="true"'} aria-label="${ITEMS[o.id].name}, ${o.n}">${ico(['villager', names[o.who % names.length]], 'ico big')}<span>${ico(['item', o.id])}<b>${Math.min(r.stock[o.id] || 0, o.n)}/${o.n}</b></span><small>${ok ? `Servir ${happy ? price : ''}` : price}</small></button>`;
        })
        .join('')}</div>`;
}
// la grille prend la place de l'icône : ses lignes se lisent d'un coup d'œil
const bingoHtml = r =>
    `<div class="jr-bingo head">${r.cfg.list.map((id, k) => `<span class="${G.jourCell(r, k) ? 'on' : ''}" title="${ITEMS[id].name}">${ico(['item', id])}</span>`).join('')}</div>`;
function headHtml(p) {
    const r = p.R,
        c = r.cfg,
        n = G.jourScore(r);
    const known = G.jourKnown(r),
        timed = !!G.jourTimed(c),
        steps = timed ? [] : G.jourSteps(c, p.robot);
    const next = timed ? (c.goal === 'menu' ? c.list.length : c.n) : steps.find(x => x > n) || steps[steps.length - 1];
    const k = timed ? 3 : Math.min(steps.length, steps.filter(x => n >= x).length + 1);
    const his = timed ? { mark: '', line: '' } : rivalHtml(p, next);
    const text = x => (c.goal === 'exact' ? pct(x / 100) : fmt(x));
    const score = known
        ? `${text(n)}${timed || n < steps[steps.length - 1] ? ` <small>sur ${text(next)}</small>` : ''}${ico(['ui', MEDAL[k]])}`
        : '<small>Il se montre à mi-temps</small>';
    const title = c.goal === 'secret' && known ? secretTitle(c) : G.jourTitle(c);
    const last = G.jourLast(r) && !G.jourHas(r, 'blind');
    return `<div class="jr-head${last ? ' last' : ''}"><div class="jr-goal">${c.goal === 'bingo' ? bingoHtml(r) : ico(goalIcon(c), 'ico big')}<div><b>${title}</b><span class="jr-score">${score}</span></div>${G.jourHas(r, 'blind') ? `<span class="jr-time">${ico(['ui', 'jSansMontre'])}</span>` : '<span class="jr-time" data-live-t="jourLeft">' + formatDuration(G.jourLeftNow()) + '</span>'}</div>${last ? '<p class="jr-last">Dernière ligne droite : tout pousse plus vite.</p>' : ''}<div class="jr-gauge">${bar(known && next ? n / next : 0, 'gold')}${his.mark}</div>${his.line}${elanHtml(r)}${goalHtml(r)}${ordersHtml(r)}</div>`;
}
const secretTitle = c => `Le secret : ${low(G.jourTitle({ ...c, goal: G.jourGoalOf(c) }))}`;
// ce qu'une contrainte dit de plus en cours de partie
function ruleText(r, x) {
    const kinds = G.jourKinds(r);
    switch (x.id) {
        case 'hundred':
            return `${100 - r.gest} gestes`;
        case 'tenBuys':
            return `${10 - r.buys} achats`;
        case 'debt':
            return r.debt > 0 ? `Dette : ${fmt(r.debt)}` : 'Dette remboursée';
        case 'toll':
            return `À chaque quart : ${ITEMS[r.cfg.toll.id].name.toLowerCase()} ×${r.cfg.toll.n}`;
        case 'threeRec':
            return `${r.recs.length} recette${s(r.recs.length)} sur 3`;
        case 'kinds':
            return `${kinds} sorte${s(kinds)} sur 5`;
        case 'cap':
            return r.money >= 600 ? 'La caisse est pleine' : `${fmt(600 - r.money)} avant le bord`;
        case 'thirty':
            return `${Math.max(0, 30 - r.sells)} vente${s(30 - r.sells)}`;
        case 'fairDays':
            return G.jourSellWhy(r) ? 'Marché fermé' : 'Marché ouvert';
    }
    return x.name;
}
function eventText(r) {
    const e = find(JOUR_EVENTS, r.ev.id),
        n = G.jourPrize(r);
    if (r.ev.off) return 'Il a passé son chemin : votre ferme est bien gardée.';
    const count = r.ev.won ? 'La prime est gagnée.' : `${Math.min(r.ev.n || 0, n)} sur ${n}, pour ${fmt(r.cfg.treasure)} pièces.`;
    if (e.id === 'craze') return `${ITEMS[r.ev.item].name} ${e.desc}`;
    if (e.id === 'bonus') return `${ITEMS[r.ev.item].name} : ${e.desc} ${count}`;
    return e.id === 'contest' ? `${e.desc} ${count}` : e.desc;
}
const strip = (icon, name, text) => `<div class="jr-event">${ico(icon)}<span><b>${name}</b><small>${text}</small></span></div>`;
function newsHtml(r) {
    const e = r.ev.seen && find(JOUR_EVENTS, r.ev.id),
        on = G.jourEventOn(r),
        fresh = e && (on || r.t - r.ev.at < Math.max(15, r.dur / 30));
    const B = find(JOUR_BOOSTS, r.cfg.boost),
        soon = G.jourNext(r);
    return `<div class="jr-tools">${starsHtml(r)}${r.perks.length ? `<div class="jr-perkline"><small>Vos avantages</small>${perkChips(r.perks)}</div>` : ''}${
        G.jourBoostLeft(r) < 1
            ? ''
            : `<button class="jr-boost" data-act="jourBoost" aria-label="${B.name}">${ico(B.icon)}<span><b>${B.name}</b><small>${B.desc}${G.jourBoostLeft(r) > 1 ? ' Il sert deux fois.' : ''}</small></span><em>Utiliser</em></button>`
    }${fresh ? strip(e.icon, e.name, eventText(r)) : ''}${r.peek && soon ? strip(find(JOUR_EVENTS, soon.id).icon, `Bientôt : ${low(find(JOUR_EVENTS, soon.id).name)}`, G.jourHas(r, 'blind') ? 'Sans montre, impossible de dire quand.' : `Dans ${formatDuration(soon.at - r.t)}`) : ''}${r.cfg.start === 'mamie' ? strip(['villager', 'odette'], 'La lettre de Mamie', JOUR_TIPS[r.cfg.goal]) : ''}<div class="jr-chips">${r.debt > 0 && !G.jourHas(r, 'debt') ? `<button class="chip jr-rule" data-act="jourDebt">${ico(['ui', 'jDette'])}Dette : ${fmt(r.debt)}</button>` : ''}${[
        ...G.jourRules(r),
        ...r.plus,
        ...(r.cfg.daily ? [G.jourDayRule(r)] : []),
    ]
        .map(id => find(JOUR_RULES, id))
        .map(x =>
            G.jourVeiled(r) && x.id !== 'veil' && G.jourRules(r).includes(x.id)
                ? `<button class="chip jr-rule" data-act="jourVeil">${ico(['ui', 'jVoile'])}Voilée</button>`
                : `<button class="chip jr-rule${G.jourHas(r, x.id) ? '' : ' off'}" data-act="jourRule" data-id="${x.id}">${ico(x.icon)}${ruleText(r, x)}${G.jourRules(r).includes(x.id) || r.plus.includes(x.id) ? '' : ' <small>aujourd’hui</small>'}</button>`,
        )
        .join('')}</div></div>`;
}
defineLiveText('jourLeft', slot => G.jourLeftNow(slot || undefined));
defineLive('jrp', i => (R() && R().plots[i] && R().plots[i].id ? G.jourGrowPct(R(), R().plots[i]) : null));
defineLive('jrt', i => (R() && R().trees[i] ? G.jourGrowPct(R(), R().trees[i]) : null));
defineLive('jrb', i => (R() && R().beasts[i] ? G.jourBeastPct(R(), R().beasts[i]) : null));
defineLive('jrm', i => (R() && R().machs[i] ? G.jourMachPct(R(), R().machs[i]) : null));

const stage = (r, x) => (x.ready ? 2 : G.jourGrowPct(r, x) < 0.5 ? 0 : 1);
function plotHtml(r, p, i) {
    const gh = G.jourTerrain(r).gh,
        fog = (G.jourEventOn(r) || {}).id === 'fog';
    if (p.off) return `<div class="plot jr-stone" aria-hidden="true">${artImg('ui', G.jourTerrain(r).hole ? 'jEau' : 'jDalle')}</div>`;
    // un radeau que le courant emporte : on voit l'eau, et ce qu'il porte continue de pousser
    if (G.jourAdrift(r, i))
        return `<button class="plot jr-stone jr-adrift" data-act="jourTap" data-i="${i}" aria-label="Radeau écarté, il va revenir">${artImg('ui', 'jEau')}</button>`;
    const open = G.jourPlotOpen(r, i);
    const label = !open
        ? 'Parcelle fermée'
        : p.wild
          ? 'À dégager'
          : p.ready
            ? `Récolter ${ITEMS[p.id].name}`
            : p.id
              ? `${ITEMS[p.id].name}${p.wet ? '' : ', à arroser'}`
              : p.rest
                ? 'La terre se repose'
                : 'Semer';
    const cls = p.wild || !open ? 'grass' : `plowed${p.wet || G.jourMoist(r) ? ' watered' : ''}${gh ? ' gh' : ''}`;
    const inner = p.wild
        ? `<div class="jr-wild">${artImg('ui', i % 2 ? 'stump' : 'rock')}</div>`
        : p.id && fog && !p.ready
          ? `<div class="jr-wild">${artImg('ui', 'jBrume')}</div>`
          : p.id
            ? `<div class="spr-wrap">${artImg('plant', `${p.id}:${stage(r, p)}`)}</div>${p.ready ? '' : bar(0, 'pbar', `jrp:${i}`)}${!p.wet && !p.ready ? `<div class="need-water">${artImg('ui', 'drop')}</div>` : ''}${p.fert && !p.ready ? `<div class="fert-badge">${artImg('item', 'fertilizer')}</div>` : ''}`
            : p.rest
              ? `<div class="jr-wild">${artImg('ui', 'jRepos')}</div>`
              : '';
    return `<button class="plot ${cls}${p.id ? ' planted' : ''}${p.ready ? ' ready' : ''}${open ? '' : ' jr-shut'}" data-act="jourTap" data-i="${i}" aria-label="${label}">${inner}</button>`;
}
function seedBar(r) {
    const seeds = G.jourSeeds(r);
    if (!seeds.length) return '';
    // dix cases au plus : le mystère et l'engrais prennent la place de deux graines
    const near = seeds.slice(0, 9 - !!r.mystery - (r.stock.fertilizer > 0));
    if (r.sel && r.sel !== '?' && r.sel !== 'fert' && !near.some(x => x.id === r.sel)) near.splice(-1, 1, seeds.find(x => x.id === r.sel) || ITEMS[r.sel]);
    const free = r.cfg.rules.includes('noBuy');
    const cell = (id, pic, badge, name, extra = '') =>
        `<button class="seed${r.sel === id ? ' on' : ''}" data-act="jourSeed" data-id="${id}" aria-label="${name}">${pic}${badge}${extra}<small>${name}</small></button>`;
    const badge = x =>
        r.seeds[x.id] > 0
            ? `<span class="badge">${r.seeds[x.id]}</span>`
            : free
              ? '<span class="badge">0</span>'
              : `<span class="badge price">${COIN()}${G.jourSeedPrice(r, x.id)}</span>`;
    return `<div class="jr-seeds">${r.mystery ? cell('?', art('ui', 'seedPack'), `<span class="badge">${r.mystery}</span>`, 'Mystère') : ''}${r.stock.fertilizer > 0 ? cell('fert', art('item', 'fertilizer'), `<span class="badge blue">${r.stock.fertilizer}</span>`, 'Engrais') : ''}${near
        .map(x =>
            cell(
                x.id,
                art('seed', x.id),
                badge(x),
                x.name,
                G.jourInSeason(r, x.id) && !G.jourTerrain(r).gh ? `<span class="season-tag">${art('ui', seasonOf(r.cfg.season).icon)}</span>` : '',
            ),
        )
        .join(
            '',
        )}${seeds.length > near.length ? `<button class="seed jr-more" data-act="open" data-sheet="jourSeeds">${art('ui', 'plus')}<small>Autres graines</small></button>` : ''}</div>`;
}
const noAll = r => G.jourHas(r, 'noAll');
function fieldTab(r) {
    const ripe = r.plots.filter(p => p.ready).length + r.trees.filter(x => x.ready).length,
        dry = r.plots.filter(p => p.id && !p.wet && !p.ready).length,
        free = r.plots.filter((p, i) => !p.id && !p.wild && !p.rest && G.jourPlotOpen(r, i)).length;
    const cnt = n => (n ? ` (${n})` : '');
    return [
        [
            'acts',
            noAll(r)
                ? ''
                : `<div class="row-btns jr-acts">${r.plots.length ? btn('Semer' + cnt(free), { act: 'jourSowAll', size: 'sm', disabled: !free || !r.sel || r.sel === 'fert' }) + (G.jourMoist(r) ? '' : btn('Arroser' + cnt(dry), { act: 'jourWaterAll', kind: 'blue', size: 'sm', disabled: !dry })) : ''}${btn('Récolter' + cnt(ripe), { act: 'jourHarvestAll', kind: 'green', size: 'sm', disabled: !ripe })}</div>`,
        ],
        [
            'plots',
            r.plots.length
                ? `<div class="field jr-field"><div class="fence"></div><div class="plots">${r.plots.map((p, i) => plotHtml(r, p, i)).join('')}</div></div>`
                : '',
        ],
        ['next', ripe ? '' : nextLine(G.jourNextIn(r), 'jourNext', 'Prochaine récolte')],
        ['seeds', seedBar(r)],
        [
            'trees',
            r.trees.length
                ? `<div class="jr-trees">${r.trees.map((x, k) => `<button class="jr-tree${x.ready ? ' ready' : ''}" data-act="jourPick" data-k="${k}"${x.ready ? '' : ' aria-disabled="true"'} aria-label="${ITEMS[x.id].name}">${artImg('plant', `${x.id}:2`)}${x.ready ? `<span class="o-tag ready">${ico(['item', x.id])}×${G.jourTreeGives(r)}</span>` : bar(0, 'pbar', `jrt:${k}`)}</button>`).join('')}</div>`
                : '',
        ],
    ];
}
function penTab(r) {
    if (G.jourHas(r, 'noBeast')) return [['none', empty('Le pré reste vide dans cette ferme.')]];
    const ready = r.beasts.filter(b => b.ready).length,
        hungry = r.beasts.filter(b => !b.ready && !b.fed && !(b.nap > 0) && !G.jourAway(r, b)).length;
    const tile = (b, k) =>
        `<button class="jr-beast${b.ready ? ' ready' : b.fed ? '' : ' hungry'}" data-act="jourBeast" data-k="${k}"${b.fed && !b.ready ? ' aria-disabled="true"' : ''} aria-label="${ANIMALS[b.id].name}">${ico(['animal', b.id], 'ico big')}${b.gold ? `<span class="jr-crown">${ico(['ui', 'coin'])}</span>` : ''}${G.jourAway(r, b) ? '<span class="o-tag">Partie</span>' : b.nap > 0 ? '<span class="o-tag">Elle dort</span>' : b.ready ? `<span class="o-tag ready">${ico(['item', ANIMALS[b.id].prodId])}×${G.jourBeastGives(r)}</span>` : b.fed ? bar(0, 'pbar', `jrb:${k}`) : `<span class="o-tag">${ico(['item', 'feed'])}×${G.jourRation(r)}</span>`}</button>`;
    return [
        [
            'acts',
            noAll(r)
                ? ''
                : `<div class="row-btns jr-acts">${btn(`Ramasser${ready ? ` (${ready})` : ''}`, { act: 'jourGatherAll', kind: 'green', size: 'sm', icon: ['ui', 'basket'], disabled: !ready })}${btn(`Nourrir${hungry ? ` (${hungry})` : ''}`, { act: 'jourFeedAll', kind: 'gold', size: 'sm', icon: ['item', 'feed'], disabled: !hungry })}</div>`,
        ],
        ['pen', r.beasts.length ? `<div class="jr-pen">${r.beasts.map(tile).join('')}</div>` : empty('Aucune bête au pré. Le marché en vend.')],
        [
            'sub',
            `<p class="card-sub center">${r.beasts.length} bête${s(r.beasts.length)} sur ${G.jourPen(r)}. ${G.jourHas(r, 'noBuy') ? 'Les rations sont offertes.' : r.hay > 0 ? `Encore ${r.hay} ration${s(r.hay)} offerte${s(r.hay)}.` : G.jourFx(r, 'ration') > 0 ? 'Les rations sont offertes.' : `Une ration coûte ${G.jourFeedPrice(r)} pièces, payées en nourrissant.`}</p>`,
        ],
    ];
}
function shopTab(r) {
    const bench = ['bench', `<div class="jr-bench">${benchHtml(r)}</div>`];
    if (G.jourHas(r, 'noMach')) return [['none', empty('Pas de machines dans cette ferme.')], bench];
    const out = r.machs.filter(m => Object.keys(m.out).length).length,
        fill = r.machs.filter((m, k) => G.jourRefillOk(r, k)).length;
    const tile = (m, k) => {
        const got = Object.entries(m.out);
        const cur = m.q[0];
        return `<div class="mtile${m.q.length && !m.broken ? ' working' : ''}${got.length ? ' has-out' : ''}">
            <button class="mtile-main" data-act="${m.broken ? 'jourRepair' : 'open'}" data-sheet="jourMach" data-k="${k}"><span class="m-art">${artImg('machine', m.type)}</span><span class="m-name">${MACHINES[m.type].name}${m.loan ? ' <small>(prêtée)</small>' : ''}</span>
            ${m.broken ? '<div class="m-idle jr-broken">En panne : toucher pour réparer</div>' : G.jourShut(r, k) ? '<div class="m-idle">Fermée pour le moment</div>' : cur ? `<div class="m-now">${ico(['item', cur])}<span>${ITEMS[cur].name}</span></div>${bar(0, 'm-bar', `jrm:${k}`)}<div class="m-time">${m.q.length > 1 ? `+${m.q.length - 1} en file` : 'dernier lot'}</div>` : '<div class="m-idle">Libre</div>'}</button>
            ${got.length ? `<button class="m-collect" data-act="jourTake" data-k="${k}">${got.map(([id, n]) => `<span>${ico(['item', id])}×${n}</span>`).join('')}<b>Récupérer</b></button>` : ''}</div>`;
    };
    return [
        [
            'acts',
            noAll(r) || (r.machs.length < 2 && !fill)
                ? ''
                : `<div class="row-btns jr-acts">${btn(`Tout récupérer${out ? ` (${out})` : ''}`, { act: 'jourTakeAll', kind: 'gold', size: 'sm', disabled: !out })}${btn('Remplir les files', { act: 'jourRefill', kind: 'green', size: 'sm', disabled: !fill, title: 'La même recette que la dernière fois, tant qu’il y a de quoi' })}</div>`,
        ],
        ['machs', r.machs.length ? `<div class="mgrid">${r.machs.map(tile).join('')}</div>` : empty('Aucune machine pour l’instant. Le marché en vend.')],
        bench,
    ];
}
function marketTab(r) {
    const list = Object.keys(r.stock)
        .filter(id => r.stock[id] > 0)
        .sort((a, b) => G.jourSellPrice(r, b) * r.stock[b] - G.jourSellPrice(r, a) * r.stock[a]);
    const can = G.jourCanSell(r),
        noBuy = G.jourHas(r, 'noBuy');
    const row = id => {
        const n = r.stock[id],
            ten = G.jourHas(r, 'byTen'),
            lot = ten ? Math.floor(n / 10) * 10 : n,
            p = G.jourSellPrice(r, id, lot);
        return card({
            icon: ['item', id],
            title: `${ITEMS[id].name} ×${n}`,
            sub: id === 'fertilizer' ? 'Au champ, à poser sur une pousse' : `${fmt(p)}${COIN()} pièce`,
            side:
                can && ITEMS[id].sell && lot
                    ? `${n > 1 ? btn('Qté', { act: 'open', data: { sheet: 'jourSellN', id }, size: 'sm', title: 'Choisir la quantité' }) : ''}${btn(`${lot === n ? 'Tout' : `${lot} :`} ${fmt(p * lot)}${COIN()}`, { act: 'jourSell', data: { id, n: lot }, kind: 'gold', size: 'sm' })}`
                    : '',
            cls: 'jr-row',
        });
    };
    const buy = (icon, name, sub, cost, act, id) =>
        card({
            icon,
            title: name,
            sub,
            side: btn(`${fmt(cost)}${COIN()}`, { act, data: { id }, kind: 'green', size: 'sm', disabled: !G.jourCanPay(r, cost) }),
            cls: 'jr-row',
        });
    const need = r.cfg.need;
    const machs = G.jourShopMachs(r).map(m => [
        m.id,
        () => buy(['machine', m.id], m.name, need.machines.includes(m.id) ? 'Utile pour votre but' : m.desc, G.jourMachPrice(r, m.id), 'jourBuyMach', m.id),
    ]);
    const beasts = G.jourShopBeasts(r).map(a => [
        a.id,
        () =>
            buy(
                ['animal', a.id],
                a.name,
                need.beasts.includes(a.id) ? 'Utile pour votre but' : `Donne : ${ITEMS[a.prodId].name.toLowerCase()}`,
                G.jourBeastPrice(r, a.id),
                'jourBuyBeast',
                a.id,
            ),
    ]);
    const barn = page('jrBarn', list, 8, { foot: true }),
        shop = page('jrShop', [...beasts, ...machs], 8, { foot: true });
    return [
        [
            'room',
            `${section('En grange', `<small>${G.jourStock(r)} sur ${G.jourRoom(r)}</small>`)}${G.jourHas(r, 'byTen') ? '<p class="state-line">Le marché n’achète que par lots de dix.</p>' : ''}${can ? '' : `<p class="state-line">${G.jourSellWhy(r)}</p>`}`,
        ],
        [
            'extra',
            can && !G.jourHas(r, 'byTen') && r.cfg.goal !== 'exact' && G.jourSurplus(r).length > 1
                ? `<div class="row-btns jr-acts">${btn('Vendre tout le surplus', { act: 'jourSurplus', kind: 'gold', size: 'sm', title: 'Ce qui ne sert pas à votre but' })}</div>`
                : '',
        ],
        ['barn', list.length ? `${barn.top}${barn.items.map(row).join('')}${barn.more}` : empty('La grange est vide.')],
        ['buyT', noBuy ? '<p class="state-line">Rien à acheter dans cette ferme.</p>' : section('À acheter')],
        [
            'buy',
            noBuy
                ? ''
                : `${r.plots.length && !G.jourHas(r, 'noFert') ? buy(['item', 'fertilizer'], `Engrais ×${JOUR.fert.n}`, 'Une culture pousse une fois et demie plus vite', G.jourFertPrice(r), 'jourBuyFert') : ''}${shop.top}${shop.items.map(x => x[1]()).join('')}${shop.more}`,
        ],
    ];
}
// le grand choix : trois lots parmi six, avant que le temps ne parte
function chooseView(p) {
    const r = p.R,
        left = 3 - r.picks.length;
    const lot = x =>
        `<button class="jr-lot${r.picks.includes(x.id) ? ' on' : ''}" data-act="jourChoose" data-id="${x.id}" aria-pressed="${r.picks.includes(x.id)}">${ico(x.icon, 'ico big')}<b>${x.name}</b></button>`;
    return [
        ['head', headHtml(p), 'jr-sticky'],
        ['pick', section('Le grand choix', `<small>encore ${left} lot${s(left)}</small>`)],
        [
            'lots',
            `<div class="jr-lots">${r.choose.map(id => lot(find(JOUR_LOTS, id))).join('')}</div><p class="card-sub center">Le temps part dès que vous avez pris le troisième.</p>`,
        ],
        ['news', newsHtml(r)],
        ['quit', quitHtml(p)],
    ];
}
const quitHtml = p =>
    `<div class="jr-quit">${btn(p.run ? 'Abandonner, un cœur de moins' : 'Abandonner cette ferme', { act: 'jourQuit', kind: 'ghost', size: 'sm' })}</div>`;
// le coup de pouce reste à portée, même quand l'écran est long
function boostHint(r) {
    const B = find(JOUR_BOOSTS, r.cfg.boost);
    return G.jourBoostLeft(r) > 0 ? `<button class="jr-tool boost" data-act="jourBoostSee" aria-label="Coup de pouce : ${B.name}">${ico(B.icon)}</button>` : '';
}
function playView(p) {
    if (p.R.choose) return chooseView(p);
    const r = p.R,
        T = G.jourTerrain(r),
        night = G.jourNight(r);
    const ready = r.beasts.filter(b => b.ready || !b.fed).length,
        out = r.machs.filter(m => Object.keys(m.out).length || m.broken).length;
    const it = innerTabs(
        'jourPlay',
        [
            ['field', T.plots ? 'Champ' : 'Verger', T.plots ? ['item', 'wheat'] : ['item', 'apple']],
            T.pen && ['pen', 'Pré', ['animal', 'chicken'], ready ? '<span class="dot soft"></span>' : ''],
            ['shop', 'Atelier', ['machine', 'bakery'], out ? '<span class="dot soft"></span>' : ''],
            ['market', 'Marché', ['ui', 'stall']],
        ].filter(Boolean),
        'field',
    );
    const body = { field: fieldTab, pen: penTab, shop: shopTab, market: marketTab }[it.cur](r);
    return [
        ['head', headHtml(p), 'jr-sticky'],
        ['asks', askBanner(r)],
        ['tabs', it.html],
        [
            'purse',
            `<div class="jr-purse"><span class="coins">${fmt(r.money)}${COIN()}</span>${ico(night ? ['ui', 'lune'] : G.jourWeather(r).icon)}<span>${night ? 'Nuit' : G.jourWeather(r).name}</span>${ico(['ui', seasonOf(r.cfg.season).icon])}<span>${seasonOf(r.cfg.season).name}</span>${boostHint(r)}${benchHint(r)}</div>`,
        ],
        ['break', G.jourBreak(r) ? '<p class="state-line">C’est la pause : les outils sont posés un moment.</p>' : ''],
        ...body.map(([k, h]) => [`${it.cur}-${k}`, h]),
        ['news', newsHtml(r)],
        ['quit', quitHtml(p)],
    ];
}

// ---------------- le bilan ----------------
function endView(p) {
    const r = p.R,
        c = r.cfg,
        medal = G.jourMedal(r, p.robot),
        n = G.jourResult(r),
        ok = !G.jourTimed(c) || medal > 0;
    const best = Object.entries(r.made)
        .filter(x => x[1] > 0)
        .sort((a, b) => b[1] * (ITEMS[b[0]].sell || 1) - a[1] * (ITEMS[a[0]].sell || 1))
        .slice(0, 6);
    return [
        [
            'top',
            `<div class="card jr-end"><span class="jr-end-medal m${medal}">${ico(['ui', MEDAL[medal]], 'ico big')}</span><div class="card-title">${MEDAL_NAMES[medal]}</div><div class="jr-end-score">${ok ? scoreText(c, n) : `${fmt(G.jourScore(r))} sur ${fmt(c.goal === 'menu' ? c.list.length : c.n)}`}</div><div class="card-sub">${c.goal === 'secret' ? secretTitle(c) : G.jourTitle(c)} · ${dur(c).name}</div>${p.record ? '<div class="chip jr-rec">Votre meilleur score sur cette ferme</div>' : ''}</div>`,
        ],
        ...reportHtml(p, medal).filter(x => x[0] === 'run' || x[0] === 'tour'),
        [
            'gift',
            p.gift && p.gift.length
                ? `<div class="jr-gift">${ico(['ui', 'yield'], 'ico big')}<span><b>Votre cadeau</b><small>Rangé dans votre vraie ferme</small></span></div><div class="jr-list">${p.gift.map(g => chip(`${g.name} ×${g.n}`, g.icon)).join('')}</div>`
                : '',
        ],
        [
            'cards',
            p.cards && p.cards.length
                ? `${section('Cartes gagnées')}<div class="jr-list">${p.cards.map(([k, id]) => chip(cardOf(k, id).name, cardOf(k, id).icon)).join('')}</div>`
                : '',
        ],
        ['medals', medalLine({ cfg: c, robot: p.robot }, true)],
        ['month', monthReport(p.report)],
        ...reportHtml(p, medal).filter(x => x[0] !== 'run' && x[0] !== 'tour'),
        [
            'made',
            best.length
                ? `${section('Sorti de la ferme')}<div class="jr-list">${best.map(([id, k]) => chip(`${ITEMS[id].name} ×${fmt(k)}`, ['item', id])).join('')}</div>`
                : '',
        ],
        ['post', postBtn(p)],
        [
            'code',
            c.endless
                ? ''
                : `<div class="card jr-enter"><div class="card-title">Défier un ami</div><div class="card-sub">Il collera ce code et jouera exactement la même ferme.</div>${codeText(p.code)}${btn('Copier le code et le score', { act: 'jourCopy', icon: ['ui', 'share'], wide: true })}</div>`,
        ],
    ];
}

// ---------------- le tiroir ----------------
// l'action reste sous le doigt, au pied du tiroir
const at = () => (ui.sel.jourAt && ui.sel.jourAt !== 'home' && G.jourPlay(ui.sel.jourAt) ? ui.sel.jourAt : 'home');
const HOME = [
    ['today', 'Aujourd’hui', ['ui', 'calendar']],
    ['adv', 'Aventures', ['ui', 'jTourVal']],
    ['draw', 'Nouvelle', ['ui', 'jour']],
    ['book', 'Carnet', ['ui', 'medalG']],
];
// le pied d'une ferme prête à jouer
const startFoot = (o, x, left = '') =>
    `${busyLine(o)}<div class="row-btns jr-go">${left}${btn('Commencer', { ...x, kind: 'green', disabled: !o || stuck(o) })}</div>`;
function footHtml() {
    if (!G.jourOpen()) return '';
    const p = at() !== 'home' && G.jourPlay();
    if (p && !p.R.done) return '';
    if (p && p.R.cfg.endless)
        return `<div class="row-btns jr-go">${btn('Rejouer', { act: 'jourEndlessAgain' })}${btn('Une autre ferme', { act: 'jourDone', kind: 'green' })}</div>`;
    if (p)
        return (
            reportFoot(p) ||
            `<div class="row-btns jr-go">${btn('Rejouer', { act: 'jourAgain', data: { code: p.code }, disabled: p.R.cfg.rules.includes('once') })}${btn('Une autre ferme', { act: 'jourDone', kind: 'green' })}</div>`
        );
    return (ui.sel['it:jour'] || 'today') === 'draw' ? startFoot(offer, { act: 'jourStart' }, btn('Une autre', { act: 'jourRoll', icon: ['ui', 'turn'] })) : '';
}
defineSheet('jour', {
    foot: footHtml,
    title: () =>
        at() === 'home'
            ? 'La ferme d’un jour'
            : `<button class="back" data-act="jourHome" aria-label="Toutes les fermes">${ico(['ui', 'back'])}</button>La ferme d’un jour`,
    cls: 'sheet-jour',
    open() {
        G.jourSync(false);
        // une partie finie d'abord, puis la courte, puis la seule en cours
        const on = G.jourPlays(),
            slot = G.jourEnded()[0] || (on.includes('short') ? 'short' : on.length === 1 ? on[0] : 'home');
        show(slot);
        beat(true);
    },
    close() {
        beat(false);
    },
    render() {
        if (!G.jourOpen())
            return `<div class="card jr-farm"><div class="jr-farm-top"><span class="jr-big">${ico(['ui', 'jour'], 'ico big')}</span><div class="card-main"><div class="card-title">S’ouvre au niveau ${JOUR.lvl}</div><div class="card-sub">Une petite partie à part, avec un but, un temps et des règles différentes à chaque fois. Votre ferme n’y risque rien.</div></div></div></div>`;
        if (at() !== 'home') {
            const p = G.jourPlay();
            if (!p.R.done) return playView(p);
            p.seen = true;
            return endView(p);
        }
        const it = innerTabs('jour', HOME);
        return [['tabs', it.html], ...{ today: todayTab, adv: adventureTab, draw: drawTab, book: bookTab }[it.cur]().map(([k, h]) => [`${it.cur}-${k}`, h])];
    },
});
// passer d'une partie à l'autre, ou revenir à l'accueil
function show(slot) {
    ui.sel.jourAt = slot;
    if (slot !== 'home') G.jourGo(slot);
    const body = document.querySelector('.sheet-jour .sheet-body');
    if (body) body.scrollTop = 0;
}

defineSheet('jourSeeds', {
    title: 'Que semer ?',
    render() {
        const r = R();
        if (!r || r.done) return '';
        const list = G.jourSeeds(r);
        return `<div class="seed-grid">${list
            .map(
                x =>
                    `<button class="seed${r.sel === x.id ? ' on' : ''}" data-act="jourSeed" data-id="${x.id}">${art('seed', x.id)}${r.seeds[x.id] > 0 ? `<span class="badge">${r.seeds[x.id]}</span>` : r.cfg.rules.includes('noBuy') ? '<span class="badge">0</span>' : `<span class="badge price">${COIN()}${G.jourSeedPrice(r, x.id)}</span>`}${G.jourInSeason(r, x.id) ? `<span class="season-tag">${art('ui', seasonOf(r.cfg.season).icon)}</span>` : ''}<small>${x.name}</small></button>`,
            )
            .join(
                '',
            )}</div><p class="card-sub center">Un sachet contient ${JOUR.sachet} graines. Il s’achète tout seul quand vous semez${G.jourHas(r, 'tenBuys') ? ', sauf ici : touchez une graine déjà choisie pour l’acheter' : ''}.</p>`;
    },
});

defineSheet('jourMach', {
    cls: 'machine-sheet',
    title: o => (R() && R().machs[o.k] ? `${ico(['machine', R().machs[o.k].type])}${MACHINES[R().machs[o.k].type].name}` : ''),
    render(o) {
        const r = R(),
            m = r && r.machs[o.k];
        if (!m || r.done) return '';
        const goal = r.cfg.need.steps;
        const recs = G.jourRecipes(r, m.type).sort(
            (a, b) => goal.includes(b.id) - goal.includes(a.id) || G.jourCanCook(r, b.id) - G.jourCanCook(r, a.id) || a.time - b.time,
        );
        const pg = page('jrRec', recs, 12, { foot: true });
        const slots = Array.from(
            { length: G.jourSlots(r) },
            (_, k) => `<span class="jr-slot${m.q[k] ? ' on' : ''}">${m.q[k] ? ico(['item', m.q[k]]) : ''}</span>`,
        ).join('');
        const tiles = pg.items
            .map(x => {
                const ok = G.jourCanCook(r, x.id) && !G.jourCookWhy(r, o.k, x.id);
                const ings = Object.entries(G.jourIng(r, x.id))
                    .map(([k, n]) => `<span class="ing${(r.stock[k] || 0) >= n ? ' ok' : ''}">${ico(['item', k])}${Math.min(r.stock[k] || 0, n)}/${n}</span>`)
                    .join('');
                return `<button class="rtile${ok ? ' ok' : ' short'}${goal.includes(x.id) ? ' wanted' : ''}" data-act="jourCook" data-k="${o.k}" data-id="${x.id}"><span class="rt-art">${artImg('item', x.id)}${x.outQty ? `<em>×${x.outQty}</em>` : ''}</span><b>${ITEMS[x.id].name}</b><span class="ings">${ings}</span><small>${ico(['ui', 'clock'])}${formatDuration(G.jourLotTime(r, x.id, m) / G.jourSpeed(r))} · ${fmt(ITEMS[x.id].sell)}${COIN()}</small></button>`;
            })
            .join('');
        const got = Object.entries(m.out);
        return [
            ['q', `<div class="jr-slots">${slots}</div>${bar(0, 'm-bar', `jrm:${o.k}`)}`],
            [
                'out',
                got.length
                    ? btn(`Récupérer ${got.map(([id, n]) => `${ico(['item', id])}×${n}`).join(' ')}`, {
                          act: 'jourTake',
                          data: { k: o.k },
                          kind: 'gold',
                          wide: true,
                      })
                    : '',
            ],
            ['grid', recs.length ? `${pg.top}<div class="recipe-grid">${tiles}</div>${pg.more}` : empty('Rien à y faire avec ce que donne cette ferme.')],
        ];
    },
});

// ---------------- le temps ----------------
// un battement par seconde tant que l'écran est ouvert ; le reste du jeu continue de son côté
let pulse = null,
    beats = 0,
    holding = false,
    late = false;
const shown = () => !!sheetOpts('jour') && !document.hidden && at() !== 'home';
function beat(on) {
    clearInterval(pulse);
    pulse = null;
    if (!on) {
        G.jourSync(at() !== 'home');
        G.jourWrite();
        return;
    }
    pulse = setInterval(() => {
        const open = shown(),
            p = open && G.jourPlay(),
            was = p && p.R.done,
            ended = G.jourEnded().length;
        const changed = G.jourSync(open);
        const note = p && G.jourNote(p.R);
        if (note) toast(note, ['ui', 'info']);
        const said = p && G.jourSaid(p.R);
        if (said) toast(said, ['villager', p.R.cfg.rival]);
        const step = p && p.R.stageNews;
        if (step) {
            p.R.stageNews = null;
            toast(`But ${step.n} réussi : ${fmt(step.bonus)} pièces${step.back ? ` et ${step.back} secondes` : ''}.`, ['ui', 'check']);
        }
        if (p) starNews(p.R);
        if (p && p.R.done && !was) return finish();
        if (++beats % 5 === 0) G.jourWrite();
        if (!open) {
            if (!document.hidden && !holding && G.jourEnded().length !== ended) redraw();
            return;
        }
        if (!p || p.R.done) return;
        askNow();
        // un doigt posé : on ne redessine pas sous lui, l'appui serait perdu
        if (changed) holding ? (late = true) : redraw();
        live();
    }, 1000);
}
// un défi réussi se dit une fois
function starNews(r) {
    const x = !r.done && G.jourStarNews(r);
    if (x) toast(`Défi réussi : ${low(G.jourStarText(x))}`, ['ui', 'star']);
}
function finish() {
    for (let top = topSheet(); top && ['jourMach', 'jourSeeds', 'jourAsk', 'jourSellN'].includes(top.name); top = topSheet()) closeSheet(top.name);
    sfx(G.jourMedal(R(), G.jourPlay().robot) ? 'level' : 'click');
    save();
    renderSheets();
}
const redraw = () => {
    renderSheets();
    live();
};
// un geste : ce qui le bloque s'affiche en message bref
const play = fn => (el, d) => {
    const r = R();
    if (!r || r.done) return;
    G.jourSync(true);
    if (r.done) return finish();
    const ok = fn(r, d, el);
    const why = G.jourMsg(r);
    if (why) toast(why, ['ui', 'info']);
    if (ok) sfx('click');
    G.jourSettle();
    if (r.done) return finish();
    starNews(r);
    setTimeout(live, 0);
};
// go : une autre façon de commencer (la série)
const begin = (o, go) => {
    if (go) go();
    else G.jourStart(o);
    ui.sel['it:jourPlay'] = 'field';
    ui.sel.jourShut = null;
    for (const k of ['jourFarm', 'jourComp', 'jourCodeIn', 'jourStep', 'jourPlace', 'jourTour', 'jourRun', 'jourEndless', 'jourMonth', 'jourPosts', 'jourWall']) if (sheetOpts(k)) closeSheet(k);
    show(G.jourCur());
    beat(true);
    setTimeout(askNow, 0);
};
// quitter le bilan pour un onglet de l'accueil
const leave = tab => {
    G.jourQuit();
    ui.sel['it:jour'] = tab;
    show('home');
};

export function setupJour() {
    setupJourCarnet({ begin, play, scoreText });
    setupJourPlus({ finish, begin, farmCard, goalIcon, redraw, show, leave, startFoot });
    actions({
        jourDur: (el, d) => (pick().dur = d.v),
        jourLevel: (el, d) => (pick().level = +d.v),
        jourRoll: () => roll(),
        jourSwap: (el, d) => {
            const x = offer && G.jourSwap(offer, d.k);
            if (!x) return toast('Rien d’autre ne se marie avec cette ferme.', ['ui', 'info']);
            offer = x;
            sfx('click');
        },
        jourDebt: () => toast('La moitié de chaque vente rembourse la dette.', ['ui', 'jDette']),
        jourVeil: () => toast('Elle joue déjà, et se montrera à la mi-temps. À vous de deviner laquelle.', ['ui', 'jVoile']),
        jourBoostSee: () => {
            const el = document.querySelector('.sheet-jour .jr-boost[data-act="jourBoost"]');
            if (el) el.scrollIntoView({ block: 'center', behavior: document.documentElement.classList.contains('calm') ? 'auto' : 'smooth' });
        },
        jourEndlessAgain: () => {
            G.jourQuit();
            begin(G.jourEndless());
        },
        jourSurplus: play(r => G.jourSellSurplus(r)),
        jourRefill: play(r => G.jourRefillAll(r)),
        jourFav: (el, d) => {
            const on = G.jourIsFav(d.code);
            if (!G.jourFav(d.code, d.title, d.dur)) return toast(`Vous gardez déjà ${JOUR.favs} fermes : relâchez-en une dans le carnet.`, ['ui', 'info']);
            toast(on ? 'Ferme relâchée.' : 'Ferme gardée dans votre carnet.', ['ui', on ? 'heartOff' : 'heart']);
        },
        jourCard: (el, d) => {
            const x = cardOf(d.k, d.id);
            toast(`${x.name}${G.jourHasCard(d.k, d.id) ? `. ${x.desc ? upper(x.desc) : 'Carte gagnée.'}` : ' : à gagner dans une ferme du jour.'}`, x.icon);
        },
        jourCompLevel: (el, d) => {
            const o = comp(),
                was = o.level;
            o.level = +d.v;
            const x = compose();
            if (x.why) {
                o.level = was;
                toast(`Ces choix ne laissent pas la place : ${x.why}.`, ['ui', 'info']);
            } else for (const k of ['r1', 'r2', 'r3'].slice(o.level)) delete o.lock[k];
        },
        jourCompRoll: () => {
            const x = compose();
            if (x.why) toast(`Aucune ferme avec ces choix : ${x.why}.`, ['ui', 'info']);
        },
        jourLock: (el, d) => {
            const { lock } = comp(),
                { card: kind } = G.JOUR_FIELDS[d.k],
                id = G.jourValue(made.cfg, d.k);
            if (lock[d.k] != null) delete lock[d.k];
            else if (kind && !G.jourHasCard(kind, id)) return toast(`${cardOf(kind, id).name} : cette carte est encore à gagner.`, ['ui', 'info']);
            else lock[d.k] = id;
        },
        jourPickOne: (el, d) => {
            // un choix grisé se tente quand même : la recherche complète peut trouver une ferme rare
            if (d.card) return toast('Cette carte est encore à gagner, dans une ferme du jour.', ['ui', 'info']);
            const { lock } = comp(),
                was = lock[d.k];
            if (d.id) lock[d.k] = d.id;
            else delete lock[d.k];
            const x = compose(true);
            if (x.why) {
                lock[d.k] = was;
                return toast(`Impossible avec vos autres choix : ${x.why}.`, ['ui', 'info']);
            }
            closeSheet('jourPick');
        },
        jourCode: (el, d) => {
            pick().code = d.value;
            return QUIET;
        },
        jourRead: () => {
            const o = pick(),
                got = G.jourFromCode(o.code);
            o.why = got.why || '';
            o.found = got.why ? null : got;
            if (got.code) o.code = got.code;
        },
        jourStart: (el, d) => {
            const o = d.from === 'comp' ? made : d.from === 'code' ? foundFarm() : d.from ? G.jourToday(d.from) : offer;
            if (o && !stuck(o)) begin(o);
        },
        jourAgain: (el, d) => {
            const o = G.jourFromCode(d.code);
            if (o.why) return toast(o.why, ['ui', 'info']);
            if (G.jourSpent(o)) return toast(SPENT, ['ui', 'info']);
            if (G.jourBusy(o.cfg)) return toast(BUSY[G.jourSlot(o.cfg)], ['ui', 'info']);
            begin(o);
        },
        jourDone: () => {
            G.jourQuit();
            offer = null;
            show('home');
        },
        jourHome: () => {
            G.jourSync(true);
            show('home');
        },
        jourOpen: (el, d) => {
            G.jourSync(false);
            show(d.slot);
            ui.sel['it:jourPlay'] = 'field';
            ui.sel.jourShut = null;
            setTimeout(askNow, 0);
        },
        jourQuit: el => {
            if (!confirmTap('jourQuit', el, 'Touchez encore pour abandonner')) return;
            G.jourQuit();
            show('home');
        },
        jourCopy: async () => {
            const p = G.jourPlay(),
                c = p.R.cfg;
            const text = `Meuh, la ferme d’un jour : ${G.jourTitle(c)} (${dur(c).name}). Mon score : ${scoreText(c, G.jourResult(p.R))}, ${low(MEDAL_NAMES[G.jourMedal(p.R, p.robot)])}${p.R.stars.length ? ` et ${p.R.stars.length} étoile${s(p.R.stars.length)}` : ''}. Code ${p.code}`;
            try {
                await navigator.clipboard.writeText(text);
                toast('Code et score copiés.', ['ui', 'check']);
            } catch {
                toast('La copie est refusée ici : notez le code à la main.', ['ui', 'info']);
            }
        },
        jourRule: (el, d) => {
            const x = find(JOUR_RULES, d.id);
            toast(x.desc, x.icon);
        },
        jourBoost: play(r => G.jourBoost(r)),
        jourChoose: play((r, d) => G.jourChoose(r, d.id)),
        jourTap: play((r, d) => G.jourTap(r, +d.i)),
        jourPick: play((r, d) => G.jourPick(r, +d.k)),
        jourBeast: play((r, d) => G.jourBeast(r, +d.k)),
        jourSowAll: play(r => G.jourSowAll(r)),
        jourWaterAll: play(r => G.jourWaterAll(r)),
        jourHarvestAll: play(r => G.jourHarvestAll(r)),
        jourGatherAll: play(r => G.jourGatherAll(r)),
        jourFeedAll: play(r => G.jourFeedAll(r)),
        jourTake: play((r, d) => G.jourTake(r, +d.k)),
        jourTakeAll: play(r => G.jourTakeAll(r)),
        jourRepair: play((r, d) => G.jourRepair(r, +d.k)),
        jourCook: play((r, d) => G.jourCook(r, +d.k, d.id)),
        jourBench: play((r, d) => G.jourBenchBuy(r, d.id)),
        jourSell: play((r, d) => G.jourSell(r, d.id, +d.n)),
        jourServe: play((r, d) => G.jourServe(r, +d.k)),
        jourBuyMach: play((r, d) => G.jourBuyMach(r, d.id)),
        jourBuyBeast: play((r, d) => G.jourBuyBeast(r, d.id)),
        jourBuyFert: play(r => G.jourBuyFert(r)),
        jourSeed: play((r, d) => {
            const again = r.sel === d.id;
            r.sel = d.id;
            if (sheetOpts('jourSeeds')) closeSheet('jourSeeds');
            // dix achats au plus : le sachet s'achète exprès, d'un second appui
            if (again && G.jourHas(r, 'tenBuys') && ITEMS[d.id] && !(r.seeds[d.id] > 0)) return G.jourBuySeeds(r, d.id);
            return true;
        }),
    });
    // rester appuyé sur une recette remplit la file, comme dans l'atelier
    longPress(document.getElementById('sheets'), '.rtile.ok[data-act="jourCook"]', el => {
        play((r, d) => {
            let n = 0;
            while (!G.jourCookWhy(r, +d.k, d.id) && G.jourCanCook(r, d.id) && G.jourCook(r, +d.k, d.id)) n++;
            return n;
        })(el, el.dataset);
        redraw();
    });
    document.addEventListener('pointerdown', () => (holding = true), true);
    const up = () => {
        holding = false;
        if (!late) return;
        late = false;
        setTimeout(() => shown() && redraw(), 30);
    };
    document.addEventListener('pointerup', up, true);
    document.addEventListener('pointercancel', up, true);
    document.addEventListener('visibilitychange', () => {
        if (!G.jourPlays().length) return;
        G.jourSync(!document.hidden && !!sheetOpts('jour') && at() !== 'home');
        G.jourWrite();
    });
}
