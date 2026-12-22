// La ferme d'un jour : tirer une ferme, la jouer, lire son bilan, partager son code.
import { toast, sfx } from '../../core/bus.js';
import { fmt, formatDuration, s } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { MACHINES } from '../../data/machines.js';
import { ANIMALS } from '../../data/animals.js';
import { VILLAGERS } from '../../data/village.js';
import { SEASONS } from '../../data/world.js';
import {
    JOUR,
    JOUR_BOOSTS,
    JOUR_DURATIONS,
    JOUR_EVENTS,
    JOUR_GOALS,
    JOUR_LEVELS,
    JOUR_RULES,
    JOUR_STARTS,
    JOUR_TERRAINS,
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
import { page } from '../pager.js';

const find = (list, id) => list.find(x => x.id === id);
const R = () => G.jourPlay() && G.jourPlay().R;
const dur = cfg => find(JOUR_DURATIONS, cfg.dur);
const MEDAL = ['medalOff', 'medalB', 'medalS', 'medalG'];
const MEDAL_NAMES = ['Pas de médaille', 'Médaille de bronze', 'Médaille d’argent', 'Médaille d’or'];
const goalIcon = cfg => (['most', 'race'].includes(cfg.goal) ? ['item', cfg.prod] : find(JOUR_GOALS, cfg.goal).icon);
const seasonOf = id => find(SEASONS, id);
// le score, en mots : « 12 », « 3 paniers », « 4 min 10 » à la course
function scoreText(cfg, n) {
    if (cfg.goal === 'race') return formatDuration(n);
    const u = find(JOUR_GOALS, cfg.goal).unit;
    return u ? `${fmt(n)} ${u}${s(n)}` : fmt(n);
}

// ---------------- la ferme proposée ----------------
let offer = null; // { code, cfg, robot }
function roll() {
    const o = pick();
    offer = G.jourRandom(o.dur, o.level) || offer;
}
const pick = () => (ui.sel.jour = ui.sel.jour || { dur: 'm10', level: 1, code: '' });

const medalLine = ({ cfg, robot }) => {
    const steps =
        cfg.goal === 'race'
            ? ['Arriver au bout', `En ${formatDuration(robot * 1.35)}`, `En ${formatDuration(robot)}`]
            : JOUR.medals.map(m => scoreText(cfg, Math.max(1, Math.ceil(robot * m))));
    return `<div class="jr-medals">${steps.map((t, k) => `<span>${ico(['ui', MEDAL[k + 1]])}<b>${t}</b></span>`).join('')}</div>`;
};
const para = (icon, name, sub, kind = '') => `<div class="jr-para">${ico(icon)}<span><small>${kind}</small><b>${name}</b><em>${sub}</em></span></div>`;
// ce qu'il faut pour le but, quand il se cuisine
const needHtml = c => {
    const n = c.need;
    if (!n.machines.length || c.goal === 'bingo') return '';
    const list = [
        ...n.crops.map(id => ['item', id, ITEMS[id].name]),
        ...n.trees.map(id => ['item', id, ITEMS[id].name]),
        ...n.beasts.map(id => ['animal', id, ANIMALS[id].name]),
        ...n.machines.map(id => ['machine', id, MACHINES[id].name]),
    ];
    return `<div class="jr-list">${list.map(([k, id, name]) => chip(name, [k, id])).join('')}</div>`;
};
function farmCard(o) {
    const c = o.cfg,
        T = find(JOUR_TERRAINS, c.terrain),
        S = find(JOUR_STARTS, c.start),
        W = find(JOUR_WEATHERS, c.weather),
        B = find(JOUR_BOOSTS, c.boost),
        Z = seasonOf(c.season);
    const bulk = c.start === 'full' ? ` Ici : ${G.jourPlural(c.bulk)}.` : '';
    return `<div class="card jr-farm"><div class="jr-farm-top"><span class="jr-big">${ico(goalIcon(c), 'ico big')}</span><div class="card-main"><div class="card-title">${G.jourTitle(c)}</div><div class="card-sub">${G.jourGoalText(c)}</div></div></div>
        ${needHtml(c)}${c.goal === 'bingo' ? `<div class="jr-bingo small">${c.list.map(id => `<span title="${ITEMS[id].name}">${ico(['item', id])}</span>`).join('')}</div>` : ''}
        ${medalLine(o)}
        <div class="jr-paras">${para(T.icon, T.name, T.desc, 'Terrain')}${para(S.icon, S.name, S.desc + bulk, 'Départ')}${para(
            ['ui', Z.icon],
            `${Z.name}, ${W.name.toLowerCase()}`,
            W.desc,
            'Ciel',
        )}${para(B.icon, B.name, B.desc, 'Coup de pouce')}</div>
        <div class="jr-rules">${c.rules
            .map(id => find(JOUR_RULES, id))
            .map(r => para(r.icon, r.name, r.desc, 'Contrainte'))
            .join('')}</div>
        <div class="card-sub jr-code-line">Code ${codeText(o.code)}</div></div>`;
}
const codeText = c => `<b class="jr-code">${c}</b>`;

function drawTab() {
    const o = pick();
    if (!offer || offer.cfg.dur !== o.dur || offer.cfg.rules.length !== o.level) roll();
    const d = find(JOUR_DURATIONS, o.dur);
    return [
        [
            'dur',
            `${section('Combien de temps ?')}<div class="chips-row wrap">${JOUR_DURATIONS.map(x => `<button class="pick-chip${x.id === o.dur ? ' on' : ''}" data-act="jourDur" data-v="${x.id}">${x.name}</button>`).join('')}</div>
            <p class="card-sub jr-note">Tout y va ${d.speed} fois plus vite. ${d.pause ? 'Le temps s’arrête quand vous fermez.' : 'Le temps continue même quand vous fermez.'}</p>`,
        ],
        [
            'level',
            segmented(
                JOUR_LEVELS.map(l => [String(l.n), l.name]),
                String(o.level),
                'jourLevel',
            ),
        ],
        ['farm', offer ? farmCard(offer) : empty('Aucune ferme ne convient : essayez une autre durée.')],
    ];
}
const foundFarm = () => {
    const o = pick();
    return o.found && G.jourClean(o.found.code) === G.jourClean(o.code) ? o.found : null;
};
function codeTab() {
    const o = pick();
    const got = foundFarm();
    return [
        [
            'code',
            `<div class="card jr-enter"><div class="card-title">Le code d’un ami</div><div class="card-sub">Le même code donne toujours la même ferme : même terrain, mêmes contraintes, même événement au même moment.</div>
            <input class="text-input jr-input" data-input="jourCode" value="${esc(o.code || '')}" placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="24" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Code de la ferme">
            ${btn('Lire ce code', { act: 'jourRead', kind: 'green', wide: true })}${o.why ? `<p class="state-line">${o.why}</p>` : ''}</div>`,
        ],
        ['farm', got ? farmCard(got) : ''],
    ];
}
function bookTab() {
    const J = G.ensureJour();
    if (!J.n) return [['none', empty('Aucune partie finie pour l’instant. Vos médailles et vos meilleurs scores s’écriront ici.')]];
    return [
        [
            'medals',
            `<div class="jr-medals big">${[3, 2, 1].map(k => `<span>${ico(['ui', MEDAL[k]])}<b>${J.medals[k - 1]}</b></span>`).join('')}</div><p class="card-sub center">${J.n} partie${s(J.n)} finie${s(J.n)}</p>`,
        ],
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

// ---------------- la partie ----------------
function goalHtml(r) {
    const c = r.cfg,
        L = c.list,
        made = id => r.made[id] || 0;
    if (['basket', 'two', 'chain'].includes(c.goal))
        return `<div class="jr-list">${L.map((id, k) => chip(`${made(id)}${c.goal === 'basket' ? ` <small>par ${c.qty[k]}</small>` : ''}`, ['item', id])).join('')}</div>`;
    if (c.goal === 'orders')
        return `<div class="jr-orders">${r.orders
            .map((o, k) => {
                const who = Object.keys(VILLAGERS)[o.who % Object.keys(VILLAGERS).length],
                    ok = G.jourCanServe(r, k);
                return `<button class="jr-order${ok ? ' ok' : ''}" data-act="jourServe" data-k="${k}"${ok ? '' : ' aria-disabled="true"'} aria-label="${ITEMS[o.id].name}, ${o.n}">${ico(['villager', who], 'ico big')}<span>${ico(['item', o.id])}<b>${Math.min(r.stock[o.id] || 0, o.n)}/${o.n}</b></span><small>${ok ? 'Servir' : `${fmt(o.pay)}${COIN()}`}</small></button>`;
            })
            .join('')}</div>`;
    return '';
}
// la grille prend la place de l'icône : ses lignes se lisent d'un coup d'œil
const bingoHtml = r =>
    `<div class="jr-bingo head">${r.cfg.list.map((id, k) => `<span class="${G.jourCell(r, k) ? 'on' : ''}" title="${ITEMS[id].name}">${ico(['item', id])}</span>`).join('')}</div>`;
function headHtml(p) {
    const r = p.R,
        c = r.cfg,
        n = G.jourScore(r);
    const steps = JOUR.medals.map(m => Math.max(1, Math.ceil(p.robot * m)));
    const race = c.goal === 'race';
    const next = race ? c.n : steps.find(x => x > n) || steps[2];
    const k = race ? 3 : Math.min(3, steps.filter(x => n >= x).length + 1);
    return `<div class="jr-head"><div class="jr-goal">${c.goal === 'bingo' ? bingoHtml(r) : ico(goalIcon(c), 'ico big')}<div><b>${G.jourTitle(c)}</b><span class="jr-score">${fmt(n)}${race || n < steps[2] ? ` <small>sur ${fmt(next)}</small>` : ''}${ico(['ui', MEDAL[k]])}</span></div><span class="jr-time" data-live-t="jourLeft">${formatDuration(G.jourLeftNow())}</span></div>${bar(next ? n / next : 0, 'gold')}${goalHtml(r)}</div>`;
}
function newsHtml(r) {
    const e = r.ev.seen && find(JOUR_EVENTS, r.ev.id),
        on = G.jourEventOn(r),
        fresh = e && (on || r.t - r.ev.at < Math.max(15, r.dur / 30));
    const B = find(JOUR_BOOSTS, r.cfg.boost);
    return `<div class="jr-tools">${
        r.boost
            ? ''
            : `<button class="jr-boost" data-act="jourBoost" aria-label="${B.name}">${ico(B.icon)}<span><b>${B.name}</b><small>${B.desc}</small></span><em>Utiliser</em></button>`
    }${fresh ? `<div class="jr-event">${ico(e.icon)}<span><b>${e.name}</b><small>${r.ev.id === 'craze' ? `${ITEMS[r.ev.item].name} ` : ''}${e.desc}</small></span></div>` : ''}<div class="jr-chips">${r.cfg.rules
        .map(id => find(JOUR_RULES, id))
        .map(
            x =>
                `<button class="chip jr-rule${G.jourHas(r, x.id) ? '' : ' off'}" data-act="jourRule" data-id="${x.id}">${ico(x.icon)}${x.id === 'hundred' ? `${100 - r.gest} gestes` : x.id === 'tenBuys' ? `${10 - r.buys} achats` : x.name}</button>`,
        )
        .join('')}</div></div>`;
}
defineLiveText('jourLeft', () => G.jourLeftNow());
defineLive('jrp', i => (R() && R().plots[i] && R().plots[i].id ? G.jourGrowPct(R(), R().plots[i]) : null));
defineLive('jrt', i => (R() && R().trees[i] ? G.jourGrowPct(R(), R().trees[i]) : null));
defineLive('jrb', i => (R() && R().beasts[i] ? G.jourBeastPct(R(), R().beasts[i]) : null));
defineLive('jrm', i => (R() && R().machs[i] ? G.jourMachPct(R(), R().machs[i]) : null));

const stage = (r, x) => (x.ready ? 2 : G.jourGrowPct(r, x) < 0.5 ? 0 : 1);
function plotHtml(r, p, i) {
    const gh = G.jourTerrain(r).gh;
    if (p.off) return `<div class="plot jr-stone" aria-hidden="true">${artImg('ui', 'jDalle')}</div>`;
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
    const cls = p.wild || !open ? 'grass' : `plowed${p.wet || gh ? ' watered' : ''}${gh ? ' gh' : ''}`;
    const inner = p.wild
        ? `<div class="jr-wild">${artImg('ui', i % 2 ? 'stump' : 'rock')}</div>`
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
    const near = seeds.slice(0, 9);
    if (r.sel && r.sel !== '?' && r.sel !== 'fert' && !near.some(x => x.id === r.sel)) near.unshift(seeds.find(x => x.id === r.sel) || ITEMS[r.sel]);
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
                : `<div class="row-btns jr-acts">${r.plots.length ? btn('Semer' + cnt(free), { act: 'jourSowAll', size: 'sm', disabled: !free || !r.sel || r.sel === 'fert' }) + (G.jourTerrain(r).gh ? '' : btn('Arroser' + cnt(dry), { act: 'jourWaterAll', kind: 'blue', size: 'sm', disabled: !dry })) : ''}${btn('Récolter' + cnt(ripe), { act: 'jourHarvestAll', kind: 'green', size: 'sm', disabled: !ripe })}</div>`,
        ],
        [
            'plots',
            r.plots.length
                ? `<div class="field jr-field"><div class="fence"></div><div class="plots">${r.plots.map((p, i) => plotHtml(r, p, i)).join('')}</div></div>`
                : '',
        ],
        ['seeds', seedBar(r)],
        [
            'trees',
            r.trees.length
                ? `<div class="jr-trees">${r.trees.map((x, k) => `<button class="jr-tree${x.ready ? ' ready' : ''}" data-act="jourPick" data-k="${k}"${x.ready ? '' : ' aria-disabled="true"'} aria-label="${ITEMS[x.id].name}">${artImg('plant', `${x.id}:2`)}${x.ready ? `<span class="o-tag ready">${ico(['item', x.id])}×${JOUR.treeYield}</span>` : bar(0, 'pbar', `jrt:${k}`)}</button>`).join('')}</div>`
                : '',
        ],
    ];
}
function penTab(r) {
    if (G.jourHas(r, 'noBeast')) return [['none', empty('Le pré reste vide dans cette ferme.')]];
    const ready = r.beasts.filter(b => b.ready).length,
        hungry = r.beasts.filter(b => !b.ready && !b.fed).length;
    const tile = (b, k) =>
        `<button class="jr-beast${b.ready ? ' ready' : b.fed ? '' : ' hungry'}" data-act="jourBeast" data-k="${k}"${b.fed && !b.ready ? ' aria-disabled="true"' : ''} aria-label="${ANIMALS[b.id].name}">${ico(['animal', b.id], 'ico big')}${b.ready ? `<span class="o-tag ready">${ico(['item', ANIMALS[b.id].prodId])}×${JOUR.yield}</span>` : b.fed ? bar(0, 'pbar', `jrb:${k}`) : `<span class="o-tag">${ico(['item', 'feed'])}×${G.jourRation(r)}</span>`}</button>`;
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
            `<p class="card-sub center">${r.beasts.length} bête${s(r.beasts.length)} sur ${G.jourPen(r)}. ${G.jourHas(r, 'noBuy') ? 'Les rations sont offertes.' : `Une ration coûte ${JOUR.feed} pièces, payées en nourrissant.`}</p>`,
        ],
    ];
}
function shopTab(r) {
    if (G.jourHas(r, 'noMach')) return [['none', empty('L’atelier est fermé dans cette ferme.')]];
    const out = r.machs.filter(m => Object.keys(m.out).length).length;
    const tile = (m, k) => {
        const got = Object.entries(m.out);
        const cur = m.q[0];
        return `<div class="mtile${m.q.length && !m.broken ? ' working' : ''}${got.length ? ' has-out' : ''}">
            <button class="mtile-main" data-act="${m.broken ? 'jourRepair' : 'open'}" data-sheet="jourMach" data-k="${k}"><span class="m-art">${artImg('machine', m.type)}</span><span class="m-name">${MACHINES[m.type].name}</span>
            ${m.broken ? '<div class="m-idle jr-broken">En panne : toucher pour réparer</div>' : cur ? `<div class="m-now">${ico(['item', cur])}<span>${ITEMS[cur].name}</span></div>${bar(0, 'm-bar', `jrm:${k}`)}<div class="m-time">${m.q.length > 1 ? `+${m.q.length - 1} en file` : 'dernier lot'}</div>` : '<div class="m-idle">Libre</div>'}</button>
            ${got.length ? `<button class="m-collect" data-act="jourTake" data-k="${k}">${got.map(([id, n]) => `<span>${ico(['item', id])}×${n}</span>`).join('')}<b>Récupérer</b></button>` : ''}</div>`;
    };
    return [
        [
            'acts',
            noAll(r) || r.machs.length < 2
                ? ''
                : `<div class="row-btns jr-acts">${btn(`Tout récupérer${out ? ` (${out})` : ''}`, { act: 'jourTakeAll', kind: 'gold', size: 'sm', disabled: !out })}</div>`,
        ],
        ['machs', r.machs.length ? `<div class="mgrid">${r.machs.map(tile).join('')}</div>` : empty('Aucune machine pour l’instant. Le marché en vend.')],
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
            p = G.jourSellPrice(r, id);
        return card({
            icon: ['item', id],
            title: `${ITEMS[id].name} ×${n}`,
            sub: id === 'fertilizer' ? 'Au champ, à poser sur une pousse' : `${fmt(p)}${COIN()} pièce`,
            side:
                can && ITEMS[id].sell
                    ? `${n > 1 ? btn('1', { act: 'jourSell', data: { id, n: 1 }, size: 'sm', title: 'En vendre un' }) : ''}${btn(`Tout ${fmt(p * n)}${COIN()}`, { act: 'jourSell', data: { id, n }, kind: 'gold', size: 'sm' })}`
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
            `${section('En grange', `<small>${G.jourStock(r)} sur ${G.jourRoom(r)}</small>`)}${G.jourHas(r, 'noSell') ? '<p class="state-line">Le marché n’achète rien dans cette ferme.</p>' : can ? '' : '<p class="state-line">Le marché est en grève pour le moment.</p>'}`,
        ],
        ['barn', list.length ? `${barn.top}${barn.items.map(row).join('')}${barn.more}` : empty('La grange est vide.')],
        ['buyT', noBuy ? '<p class="state-line">Rien à acheter dans cette ferme.</p>' : section('À acheter')],
        [
            'buy',
            noBuy
                ? ''
                : `${r.plots.length ? buy(['item', 'fertilizer'], `Engrais ×${JOUR.fert.n}`, 'Une culture pousse une fois et demie plus vite', G.jourFertPrice(r), 'jourBuyFert') : ''}${shop.top}${shop.items.map(x => x[1]()).join('')}${shop.more}`,
        ],
    ];
}
function playView(p) {
    const r = p.R,
        T = G.jourTerrain(r);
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
        ['tabs', it.html],
        [
            'purse',
            `<div class="jr-purse"><span class="coins">${fmt(r.money)}${COIN()}</span>${ico(G.jourWeather(r).icon)}<span>${G.jourWeather(r).name}</span>${ico(['ui', seasonOf(r.cfg.season).icon])}<span>${seasonOf(r.cfg.season).name}</span></div>`,
        ],
        ...body.map(([k, h]) => [`${it.cur}-${k}`, h]),
        ['news', newsHtml(r)],
        ['quit', `<div class="jr-quit">${btn('Abandonner cette ferme', { act: 'jourQuit', kind: 'ghost', size: 'sm' })}</div>`],
    ];
}

// ---------------- le bilan ----------------
function endView(p) {
    const r = p.R,
        c = r.cfg,
        medal = G.jourMedal(r, p.robot),
        n = c.goal === 'race' ? r.doneAt : G.jourScore(r),
        ok = c.goal !== 'race' || medal > 0;
    const best = Object.entries(r.made)
        .filter(x => x[1] > 0)
        .sort((a, b) => b[1] * (ITEMS[b[0]].sell || 1) - a[1] * (ITEMS[a[0]].sell || 1))
        .slice(0, 6);
    return [
        [
            'top',
            `<div class="card jr-end"><span class="jr-end-medal m${medal}">${ico(['ui', MEDAL[medal]], 'ico big')}</span><div class="card-title">${MEDAL_NAMES[medal]}</div><div class="jr-end-score">${ok ? scoreText(c, n) : `${fmt(G.jourScore(r))} sur ${fmt(c.n)}`}</div><div class="card-sub">${G.jourTitle(c)} · ${dur(c).name}</div>${p.record ? '<div class="chip jr-rec">Votre meilleur score sur cette ferme</div>' : ''}</div>`,
        ],
        ['medals', medalLine({ cfg: c, robot: p.robot })],
        [
            'made',
            best.length
                ? `${section('Sorti de la ferme')}<div class="jr-list">${best.map(([id, k]) => chip(`${ITEMS[id].name} ×${fmt(k)}`, ['item', id])).join('')}</div>`
                : '',
        ],
        [
            'code',
            `<div class="card jr-enter"><div class="card-title">Défier un ami</div><div class="card-sub">Il collera ce code et jouera exactement la même ferme.</div>${codeText(p.code)}${btn('Copier le code et le score', { act: 'jourCopy', icon: ['ui', 'share'], wide: true })}</div>`,
        ],
    ];
}

// ---------------- le tiroir ----------------
// l'action reste sous le doigt, au pied du tiroir
function footHtml() {
    const p = G.jourOpen() && G.jourPlay(),
        tab = ui.sel['it:jour'] || 'draw';
    if (!G.jourOpen() || (p && !p.R.done)) return '';
    const two = (a, b) => `<div class="row-btns jr-go">${a}${b}</div>`;
    if (p) return two(btn('Rejouer', { act: 'jourAgain', data: { code: p.code } }), btn('Une autre ferme', { act: 'jourDone', kind: 'green' }));
    if (tab === 'draw')
        return two(btn('Une autre', { act: 'jourRoll', icon: ['ui', 'turn'] }), btn('Commencer', { act: 'jourStart', kind: 'green', disabled: !offer }));
    return tab === 'code' && foundFarm() ? two('', btn('Commencer', { act: 'jourStart', data: { from: 'code' }, kind: 'green' })) : '';
}
defineSheet('jour', {
    foot: footHtml,
    title: 'La ferme d’un jour',
    cls: 'sheet-jour',
    open() {
        G.jourSync(false);
        beat(true);
    },
    close() {
        beat(false);
    },
    render() {
        if (!G.jourOpen())
            return `<div class="card jr-farm"><div class="jr-farm-top"><span class="jr-big">${ico(['ui', 'jour'], 'ico big')}</span><div class="card-main"><div class="card-title">S’ouvre au niveau ${JOUR.lvl}</div><div class="card-sub">Une petite partie à part, avec un but, un temps et des règles différentes à chaque fois. Votre ferme n’y risque rien.</div></div></div></div>`;
        const p = G.jourPlay();
        if (p) return p.R.done ? endView(p) : playView(p);
        const it = innerTabs('jour', [
            ['draw', 'Nouvelle', ['ui', 'jour']],
            ['code', 'Code', ['ui', 'share']],
            ['book', 'Carnet', ['ui', 'medalG']],
        ]);
        return [['tabs', it.html], ...{ draw: drawTab, code: codeTab, book: bookTab }[it.cur]().map(([k, h]) => [`${it.cur}-${k}`, h])];
    },
});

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
                const ok = G.jourCanCook(r, x.id) && m.q.length < G.jourSlots(r);
                const ings = Object.entries(x.ing)
                    .map(([k, n]) => `<span class="ing${(r.stock[k] || 0) >= n ? ' ok' : ''}">${ico(['item', k])}${Math.min(r.stock[k] || 0, n)}/${n}</span>`)
                    .join('');
                return `<button class="rtile${ok ? ' ok' : ' short'}${goal.includes(x.id) ? ' wanted' : ''}" data-act="jourCook" data-k="${o.k}" data-id="${x.id}"><span class="rt-art">${artImg('item', x.id)}${x.outQty ? `<em>×${x.outQty}</em>` : ''}</span><b>${ITEMS[x.id].name}</b><span class="ings">${ings}</span><small>${ico(['ui', 'clock'])}${formatDuration(G.jourLotTime(r, x.id) / G.jourSpeed(r))} · ${fmt(ITEMS[x.id].sell)}${COIN()}</small></button>`;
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
const shown = () => !!sheetOpts('jour') && !document.hidden;
function beat(on) {
    clearInterval(pulse);
    pulse = null;
    if (!on) {
        G.jourSync(true);
        G.jourWrite();
        return;
    }
    pulse = setInterval(() => {
        const p = G.jourPlay();
        if (!p || p.R.done) return;
        const changed = G.jourSync(shown());
        if (p.R.done) return finish();
        if (++beats % 5 === 0) G.jourWrite();
        if (!shown()) return;
        // un doigt posé : on ne redessine pas sous lui, l'appui serait perdu
        if (changed) holding ? (late = true) : redraw();
        live();
    }, 1000);
}
function finish() {
    const top = topSheet();
    if (top && (top.name === 'jourMach' || top.name === 'jourSeeds')) closeSheet(top.name);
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
    setTimeout(live, 0);
};
const begin = o => {
    G.jourStart(o);
    ui.sel['it:jourPlay'] = 'field';
    const body = document.querySelector('.sheet-jour .sheet-body');
    if (body) body.scrollTop = 0;
    beat(true);
};

export function setupJour() {
    actions({
        jourDur: (el, d) => (pick().dur = d.v),
        jourLevel: (el, d) => (pick().level = +d.v),
        jourRoll: () => roll(),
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
            const o = d.from === 'code' ? pick().found : offer;
            if (o) begin(o);
        },
        jourAgain: (el, d) => {
            const o = G.jourFromCode(d.code);
            if (o.why) return toast(o.why, ['ui', 'info']);
            begin(o);
        },
        jourDone: () => {
            G.jourQuit();
            offer = null;
            ui.sel['it:jour'] = 'draw';
        },
        jourQuit: el => {
            if (!confirmTap('jourQuit', el, 'Touchez encore pour abandonner')) return;
            G.jourQuit();
        },
        jourCopy: async () => {
            const p = G.jourPlay(),
                c = p.R.cfg,
                race = c.goal === 'race';
            const text = `Meuh, la ferme d’un jour : ${G.jourTitle(c)} (${dur(c).name}). Mon score : ${scoreText(c, race ? p.R.doneAt : G.jourScore(p.R))}. Code ${p.code}`;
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
        if (!G.jourPlay()) return;
        G.jourSync(!document.hidden && !!sheetOpts('jour'));
        G.jourWrite();
    });
}
