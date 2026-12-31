// Ferme | L'île : plantations tropicales (jamais à arroser) et verger des îles.
import { maFerme } from '../../core/ferme.js';
import { state } from '../../core/state.js';
import { fmt, dec } from '../../core/format.js';
import { on } from '../../core/bus.js';
import { ITEMS } from '../../data/items.js';
import { ISLAND, SCHOONER } from '../../data/island.js';
import { COVE, COVE_BEASTS } from '../../data/crique.js';
import { ANIMALS } from '../../data/animals.js';
import { PROJECTS } from '../../data/village.js';
import * as G from '../../systems/index.js';
import { cellName } from './common.js';
import { blocks, actions, anchorEl, esc } from '../dom.js';
import { page, searchBox, queryOf, matchQ, noHit } from '../pager.js';
import { genWrap } from '../genlook.js';
import { ico, art } from '../icons.js';
import { btn, lab, bar, section, tip15, timer, costRow } from '../kit.js';
import { defineLive, ui, go } from '../app.js';
import { defineSheet, closeSheet } from '../sheets.js';
import { burstAt } from '../fx.js';
import { spot } from './orchard.js';
import { penModeBar, penBodyHtml, renderPenCritters, birthRow, assocRow } from './animals.js';
import { askBuy } from '../sheets/askbuy.js';
import { apiaryHtml } from './apiary.js';
import { innerTabs } from '../innertabs.js';
import { giantRow, giantTile } from './giants.js';

defineLive('isle', k => G.islandPct(G.islandPlots()[+k] || {}));

const plotStage = p => (p.ready ? 2 : G.islandPct(p) < 0.5 ? 0 : 1);

function plotHtml(p, k, nextLocked) {
    const anc = `isle:${k}`;
    if (!p.open) {
        if (k !== nextLocked) return '';
        const cost = G.islandPlotCost();
        return `<button class="plot locked next${state.money >= cost ? ' can' : ''}" data-act="buyIslandPlot" data-anchor="${anc}" aria-label="Débloquer une parcelle : ${fmt(cost)} pièces">
            <div class="lock-ico">${art('ui', 'lock')}</div><div class="price-chip">${ico(['ui', 'coin'])}${fmt(cost)}</div></button>`;
    }
    if (p.giant) return giantTile(k, 'plot plowed watered');
    if (!p.id)
        return `<button class="plot plowed watered i-empty" data-act="open" data-sheet="plantIsland" data-k="${k}" data-anchor="${anc}" aria-label="${cellName(p)}">
            <span class="o-plus">${ico(['ui', 'plus'])}</span>${p.last ? `<small>${ITEMS[p.last].name}</small>` : ''}</button>`;
    return `<button class="plot plowed watered planted${p.ready ? ' ready' : ''}" data-act="islandPlot" data-k="${k}" data-anchor="${anc}" aria-label="${cellName(p)}">
        <div class="spr-wrap">${p.v && state.genetics && state.genetics.vars[p.v] ? genWrap(art('plant', `${p.id}:${plotStage(p)}`), state.genetics.vars[p.v].g) : art('plant', `${p.id}:${plotStage(p)}`)}</div>
        ${p.ready ? '' : bar(0, 'pbar', `isle:${k}`)}
    </button>`;
}

function closedCard() {
    const lvl = state.level < ISLAND.lvl;
    const p = PROJECTS[ISLAND.project];
    return `<div class="card island-closed">
        <div class="ic-art">${art('building', `${p.id}`)}</div>
        <div class="card-title">L’île aux Alizés</div>
        <p class="card-sub">${
            lvl
                ? `Au niveau ${ISLAND.lvl}, Tiago le passeur vous attend au port : son vieux bac mène à une île où poussent bananes, ananas et noix de coco.`
                : !G.chapterOpen(13)
                  ? `Finissez d’abord le chapitre ${G.chapterNum(G.chapterAfter(13))}${maFerme() ? '' : ' (l’abbaye)'} : Tiago vous attend sur le quai.`
                  : 'Tiago a besoin de vous pour réparer son bac. Apportez-lui planches, poutres, clous et toile dans le volet Village, carte « L’île ».'
        }</p>
        ${lvl ? '' : btn('Voir le bac', { act: 'goFerry', kind: 'gold', wide: true, icon: ['ui', 'village'] })}
    </div>`;
}

function lagoonCard() {
    const ready = G.lagoonReady();
    const until = state.island && state.island.lagoonAt;
    return `<div class="card">
        <div class="card-head">${ico(['ui', 'lagoon'], 'ico big')}<div class="card-main">
            <div class="card-title">Lagon aux perles</div>
            <div class="card-sub">${ready ? 'Marée basse : plongez ramasser des trésors tropicaux (et parfois une géode de cristal).' : `La marée remonte · prochaine plongée dans ${timer(until, 'b')}`}</div>
        </div>
        ${ready ? btn('Plonger', { act: 'harvestLagoon', kind: 'green', size: 'sm', icon: ['ui', 'lagoon'] }) : ''}</div>
    </div>`;
}

function schoonerCard() {
    const sc = G.schoonerState();
    const loaded = G.schoonerLoads();
    const val = G.schoonerValue();
    if (sc.out) {
        const back = G.schoonerBack();
        return `<div class="card">
            <div class="card-head">${ico(['ui', 'schooner'], 'ico big')}<div class="card-main">
                <div class="card-title">Goélette des îles${back ? ' · de retour !' : ' · en mer'}</div>
                <div class="card-sub">${back ? `Cargaison vendue pour ${fmt(sc.out.gold)} pièces + 1 épice rare + 1 Renom !` : `Retour dans ${timer(sc.out.back, 'b')} · gain prévu : ${fmt(sc.out.gold)} pièces`}</div>
            </div>
            ${back ? btn('Décharger', { act: 'schoonerClaim', kind: 'gold', size: 'sm', icon: ['ui', 'coin'] }) : ''}</div>
        </div>`;
    }
    const items = Object.entries(sc.load);
    const chips = items.length
        ? `<div class="chips-row" style="margin:6px 0">${items
              .map(
                  ([id, n]) =>
                      `<button class="pick-chip on" data-act="schoonerRem" data-id="${id}" title="Retirer">${ico(['item', id])}×${n} ×</button>`,
              )
              .join('')}</div>`
        : '';
    return `<div class="card">
        <div class="card-head">${ico(['ui', 'schooner'], 'ico big')}<div class="card-main">
            <div class="card-title">Goélette des îles · ${loaded} / ${SCHOONER.cap}</div>
            <div class="card-sub">Exporte vos produits tropicaux et poissons à ×${dec(SCHOONER.mult)} (au moins ${SCHOONER.minLoad} unités) · 3 h · rapporte des épices rares et du renom</div>
        </div></div>
        ${chips}
        <div class="actions wrap" style="margin-top:6px">
            ${btn('Charger', { act: 'open', data: { sheet: 'schoonerLoad' }, size: 'sm', icon: ['ui', 'plus'], disabled: loaded >= SCHOONER.cap })}
            ${btn(loaded >= SCHOONER.minLoad ? `Expédier · ${fmt(val)}${ico(['ui', 'coin'])}` : `Encore ${SCHOONER.minLoad - loaded} à charger`, { act: 'schoonerSend', kind: loaded >= SCHOONER.minLoad ? 'gold' : '', size: 'sm', icon: ['ui', 'schooner'], disabled: loaded < SCHOONER.minLoad })}
        </div>
    </div>`;
}

// ---------------- la crique aux Alizés ----------------
const COVE_LVL = ANIMALS[COVE_BEASTS[0][0]].reqLvl;
function coveHtml() {
    if (state.level < COVE_LVL && !G.coveBeasts().length)
        return `<div class="card oa-pen-closed"><span class="oa-up-art">${art('ui', 'cove')}</span><div class="card-main"><div class="card-sub">Au niveau ${COVE_LVL}, un premier flamant rose cherche une crique tranquille. Crabes de cocotier et huîtres perlières le rejoindront ensuite.</div></div></div>`;
    const big = state.island.coveBig
        ? ''
        : `<div class="line">${ico(['ui', 'cove'])}<div>Agrandir la crique : ${COVE.cap[1]} places. ${costRow(G.costParts(COVE.upCost))}</div>${btn('Agrandir', { act: 'coveUp', size: 'sm', kind: G.hasCost(COVE.upCost) ? 'green' : '', disabled: !G.hasCost(COVE.upCost) })}</div>`;
    return `<div class="card oa-pen">
        ${G.covePearls() ? `<div class="oa-flow"><span class="chip ok">${ico(['item', 'culturedPearl'])}Une huître porte chance au lagon</span></div>` : ''}
        <div class="actions wrap">${btn(lab('Nourrir', G.hungryN()), { act: 'feedAll', kind: G.hungryN() ? 'gold' : '', size: 'sm', icon: ['item', 'feed'], disabled: !G.hungryN() })}${btn(lab('Ramasser', G.productsN()), { act: 'collectAnimals', kind: G.productsN() ? 'green' : '', size: 'sm', icon: ['ui', 'basket'], disabled: !G.productsN() })}</div>
        ${birthRow(COVE.key)}${assocRow(COVE.key)}${big}
    </div>`;
}

export function renderIsland(el) {
    G.ensureIsland();
    if (!G.islandOpen()) {
        blocks(el, [['closed', closedCard()]]);
        return;
    }
    const plots = G.islandPlots(),
        slots = G.slotsOf('island');
    const ready = G.islandReady(),
        empty = plots.filter(p => p.open && !p.id && !p.giant && p.last).length,
        fruits = G.fruitsOnGround('island');
    const T = innerTabs(
        'v-isle',
        [
            ['field', 'Plantations', null, ready],
            ['grove', 'Verger', null, fruits ? 1 : 0],
            ['beasts', 'Crique', null, 0],
            ['trade', 'Au large', null, (G.lagoonReady() ? 1 : 0) + (G.schoonerBack() ? 1 : 0)],
        ],
        'field',
    );
    const on1 = T.cur === 'field',
        on2 = T.cur === 'grove',
        on3 = T.cur === 'trade',
        on4 = T.cur === 'beasts';
    blocks(el, [
        ['tabs', T.html],
        [
            'top',
            on3 || on4
                ? ''
                : `<div class="view-top"><div class="actions wrap">${btn(lab('Récolter', ready), { act: 'harvestIsland', kind: ready ? 'green' : '', size: 'sm', icon: ['ui', 'basket'], disabled: !ready })}${btn(lab('Replanter', empty), { act: 'replantIsland', size: 'sm', icon: ['ui', 'loop'], disabled: !empty })}${btn(lab('Ramasser', fruits), { act: 'pickAllTrees', data: { z: 'island' }, kind: fruits ? 'gold' : '', size: 'sm', icon: ['item', 'banana'], disabled: !fruits })}</div></div>`,
        ],
        [
            'plots',
            !on1
                ? ''
                : `<div class="field isle"><div class="plots">${plots
                .map((p, k) =>
                    plotHtml(
                        p,
                        k,
                        plots.findIndex(x => !x.open),
                    ),
                )
                .join('')}</div><div class="field-night"></div></div>`,
        ],
        ['giant', on1 ? giantRow('ile') || '' : ''],
        ['h2', on2 ? section('Le verger des îles', `<small class="o-count small">${G.treeCountText('island')}</small>`) : ''],
        [
            'orchard',
            !on2
                ? ''
                : `<div class="orchard dense island">${slots
                .map((sl, k) =>
                    spot(
                        sl,
                        k,
                        slots.findIndex(x => !x.open),
                        'island',
                    ),
                )
                .join('')}</div>`,
        ],
        ['apiary', on2 ? apiaryHtml('island') : ''],
        ['h3', on4 ? section(COVE.name, `<small class="o-count small">${G.coveBeasts().length}/${G.coveCap()}</small>`) : ''],
        ['pmode', on4 ? penModeBar(COVE.key) : ''],
        ['pasture', on4 && (state.level >= COVE_LVL || G.coveBeasts().length) ? penBodyHtml(COVE.key, 'cove') : ''],
        ['cove', on4 ? coveHtml() : ''],
        ['lagoon', on3 ? lagoonCard() : ''],
        ['schooner', on3 ? schoonerCard() : ''],
        [
            'hint',
            tip15(
                on4
                    ? 'Les bêtes de l’île ne vivent qu’à la crique. Leurs produits partent aussi avec la goélette, à ×2,3.'
                    : 'Sur l’île, tout est de saison et les pluies tropicales arrosent pour vous. Plongez au lagon à marée basse et chargez la goélette pour exporter vos produits tropicaux à ×2,3 !',
            ),
        ],
    ]);
    renderPenCritters();
}

// ---------------- charger la goélette ----------------
defineSheet('schoonerLoad', {
    title: `${ico(['ui', 'schooner'])}Charger la goélette`,
    render() {
        const room = SCHOONER.cap - G.schoonerLoads();
        if (room <= 0) return '<p class="card-sub center">La cale est pleine ! Vous pouvez expédier la goélette.</p>';
        const q = queryOf('schoonerLoad');
        const all = G.schoonerGoods();
        const goods = all.filter(id => matchQ(q, ITEMS[id].name));
        const pg = page('schoonerLoad', goods, 12, { foot: true });
        if (!all.length) return '<p class="card-sub center">Aucun produit disponible dans votre grange.</p>';
        const head = `<p class="card-sub">Place restante : <b>${room} / ${SCHOONER.cap}</b>. Les produits tropicaux et poissons de mer valent ×${dec(SCHOONER.mult)}.</p>`;
        const list = goods.length ? `${pg.top}<div class="rneeds">${pg.items
                .map(id => {
                    const have = state.inventory[id] || 0;
                    const mult = G.schoonerMult(id);
                    const unit = Math.round((ITEMS[id].sell || 0) * mult * G.priceMult());
                    const maxAdd = Math.min(room, have);
                    return `<div class="rneed"><span class="rneed-art">${art('item', id)}</span><span class="row-main"><b>${ITEMS[id].name} <small>×${fmt(have)}</small></b><small>${fmt(unit)}${ico(['ui', 'coin'])} l’unité (×${dec(mult)})</small></span><span class="cut-btns">${btn('+1', { act: 'schoonerAdd', data: { id, n: 1 }, size: 'sm' })}${maxAdd > 1 ? btn(`+${Math.min(5, maxAdd)}`, { act: 'schoonerAdd', data: { id, n: Math.min(5, maxAdd) }, kind: 'gold', size: 'sm' }) : ''}</span></div>`;
                })
                .join('')}</div>${pg.more}` : noHit('schoonerLoad');
        return [
            ['head', head],
            ['search', all.length > 12 ? searchBox('schoonerLoad', 'Chercher un produit') : ''],
            ['list', list],
        ];
    },
});

// ---------------- planter sur l'île ----------------
defineSheet('plantIsland', {
    title: 'Planter sur l’île',
    render(o) {
        const k = +o.k;
        const vars = state.genetics
            ? G.varieties().filter(v => ITEMS[v.base].island && !ITEMS[v.base].oasis && !ITEMS[v.base].nord && !ITEMS[v.base].asie && (state.genetics.seeds[v.id] || 0) > 0)
            : [];
        const varHtml = vars.length
            ? `<h3 class="section-title"><span>Mes variétés</span></h3><div class="pick-grid trees">${vars
                  .map(
                      v =>
                          `<button class="pick-cell var${ui.sel.isleVar === v.id ? ' on' : ''}" data-act="plantIslandVar" data-k="${k}" data-id="${v.id}"><span class="pc-art">${genWrap(art('plant', `${v.base}:2`), v.g)}</span><b>${esc(G.varName(v))}</b><span class="pc-cost">${state.genetics.seeds[v.id]} graines</span></button>`,
                  )
                  .join('')}</div><h3 class="section-title"><span>Cultures</span></h3>`
            : '';
        return `${varHtml}<div class="pick-grid trees">${G.islandCrops()
            .sort((a, b) => a.reqLvl - b.reqLvl)
            .map(d => {
                const open = G.islandCropOk(d),
                    stock = state.seeds[d.id] || 0;
                const t = G.islandGrowTime(d.id) / (G.islandRate(d.id) || 1);
                return `<button class="pick-cell${open ? '' : ' locked'}" data-act="plantIsland" data-k="${k}" data-id="${d.id}" ${open ? '' : 'disabled'}>
                    <span class="pc-art">${art('plant', `${d.id}:2`)}</span><b>${d.name}</b>
                    ${
                        open
                            ? `<small>${fmt(G.sellPrice(d.id))}${ico(['ui', 'coin'])} · ${t < 90 ? `${Math.round(t)} s` : `${Math.round(t / 60)} min`}</small><span class="pc-cost">${stock > 0 ? `${stock} en stock` : `${fmt(d.cost)}${ico(['ui', 'coin'])}`}</span>`
                            : `<small class="lock-txt">${ico(['ui', 'lock'])}Niveau ${d.reqLvl}</small>`
                    }
                </button>`;
            })
            .join('')}</div>`;
    },
});

export function setupIsland() {
    actions({
        buyIslandPlot: el =>
            askBuy(
                {
                    title: 'Agrandir les parcelles de l’île',
                    icon: ['item', 'pineapple'],
                    text: 'Une parcelle de plus sur l’île.',
                    cost: G.islandPlotCost(),
                    run: at => G.buyIslandPlot(at),
                },
                el,
            ),
        islandPlot: (el, d) => {
            const p = G.islandPlots()[+d.k];
            if (p && p.ready) G.harvestIsland(+d.k, el);
        },
        plantIsland: (el, d) => {
            if (G.plantIsland(+d.k, d.id, anchorEl(`isle:${d.k}`) || el)) closeSheet('plantIsland');
        },
        plantIslandVar: (el, d) => {
            if (G.plantIslandVar(+d.k, d.id, anchorEl(`isle:${d.k}`) || el)) closeSheet('plantIsland');
        },
        harvestIsland: el => G.harvestAllIsland(el),
        replantIsland: el => G.replantIsland(el),
        harvestLagoon: el => G.harvestLagoon(el),
        coveUp: el => G.upCove(el),
        schoonerAdd: (el, d) => G.schoonerAdd(d.id, +d.n || 1),
        schoonerRem: (el, d) => G.schoonerRemove(d.id),
        schoonerSend: el => G.schoonerSend(el),
        schoonerClaim: el => G.schoonerClaim(el),
        goFerry: () => {
            ui.sel.map = 'island';
            ui.sel.proj = ISLAND.project;
            go('village/village#story');
        },
    });
    on('islandFx', ({ k, delay }) => {
        const el = anchorEl(`isle:${k}`);
        if (!el) return;
        setTimeout(() => {
            const r = el.getBoundingClientRect();
            burstAt(r.left + r.width / 2, r.top + r.height / 2, 'sparkle', 5);
        }, delay || 0);
    });
}
