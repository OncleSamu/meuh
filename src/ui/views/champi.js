// 1.186 : Vue de la Champignonnière (galerie souterraine dans Ferme › Nature).
import { state } from '../../core/state.js';
import { now } from '../../core/clock.js';
import { fmt, formatDuration } from '../../core/format.js';
import {
    CHAMPI_LVL,
    CHAMPI_BUILD,
    CHAMPI_UPGRADES,
    CHAMPI_SUBSTRATES,
    CHAMPI_SUB_IDS,
    CHAMPI_SPECIES,
    CHAMPI_BY_ID,
    CHAMPI_CARNET_STEPS,
} from '../../data/champi.js';
import * as G from '../../systems/index.js';
import { blocks, actions, esc } from '../dom.js';
import { ico, art, qStar } from '../icons.js';
import { btn, timer, bar, tip15, empty } from '../kit.js';
import { defineSheet, closeSheet, sheetOpts } from '../sheets.js';
import { ui } from '../app.js';

const COIN = () => ico(['ui', 'coin']);
const costOf = c =>
    G.costParts(c)
        .map(x => `<span class="${x.ok ? 'ok' : 'short'}">${ico(x.icon)}${fmt(x.n)}</span>`)
        .join('');

function subCostHtml(sub) {
    return Object.entries(sub.cost)
        .map(([k, n]) => {
            const ok = (state.inventory[k] || 0) >= n;
            return `<span class="${ok ? 'ok' : 'short'}">${ico(['item', k])}${n}</span>`;
        })
        .join('');
}

function flushPips(cur, max) {
    return `<span class="ch-pips" title="Volée ${cur} sur ${max}">${Array.from({ length: max }, (_, i) => `<i${i < cur ? ' class="on"' : ''}></i>`).join('')}</span>`;
}

function bedCard(sl, idx, lastPick, t) {
    if (!sl) {
        const canRepeat =
            lastPick &&
            G.champiSpeciesUnlocked(lastPick.sp) &&
            G.champiCanSub(lastPick.sub);
        const repSp = canRepeat ? CHAMPI_BY_ID[lastPick.sp] : null;
        return `<div class="ch-bed empty">
            <div class="ch-bed-art">${art('ui', 'spore')}</div>
            <b>Meule libre</b>
            <small>Choisissez un champignon et son substrat</small>
            <div class="ch-bed-acts">
                ${btn('Ensemencer', { act: 'open', data: { sheet: 'champiPlant', i: idx }, kind: 'gold', size: 'sm' })}
                ${canRepeat && repSp ? btn(`Relancer`, { act: 'champiQuick', data: { i: idx }, kind: 'green', size: 'sm', title: `${repSp.name} (${CHAMPI_SUBSTRATES[lastPick.sub].short})` }) : ''}
            </div>
        </div>`;
    }
    const sp = CHAMPI_BY_ID[sl.sp];
    const sub = CHAMPI_SUBSTRATES[sl.sub] || CHAMPI_SUBSTRATES.compost;
    const ready = G.champiSlotReady(sl, t);
    const fav = sp.fav === sl.sub;
    const v = sl.v ? G.variety(sl.v) : null;
    const pct = ready ? 1 : Math.max(0.04, Math.min(0.99, (t - sl.start) / Math.max(1, sl.readyAt - sl.start)));
    return `<div class="ch-bed${ready ? ' ready' : ''}" style="--sub-col:${sub.color}">
        <div class="ch-bed-top">
            <span class="ch-sub-tag">${esc(sub.short)}${fav ? ' ★' : ''}</span>
            ${flushPips(sl.flush, sl.maxFlushes)}
        </div>
        <div class="ch-bed-art${ready ? ' ripe' : ' growing'}">${art('item', sp.id)}</div>
        <b>${v ? `${ico(['ui', 'flowers'])}${esc(G.varName(v))}` : esc(sp.name)}</b>
        <small>Volée ${sl.flush}/${sl.maxFlushes}${ready ? ' · prête !' : ` · ${timer(sl.readyAt)}`}</small>
        ${ready ? '' : bar(pct)}
        <div class="ch-bed-acts">
            ${
                ready
                    ? btn('Récolter', { act: 'champiHarvest', data: { i: idx }, kind: 'green', size: 'sm' })
                    : btn('Vider', { act: 'champiClear', data: { i: idx }, kind: 'ghost', size: 'sm' })
            }
        </div>
    </div>`;
}

function galleryUpgradesHtml(c) {
    const nxt = G.champiNextSlot();
    const expandRow = nxt
        ? `<div class="tool-row">${ico(['ui', 'pickaxe'])}<span>Creuser la galerie (${c.beds.length} → ${nxt.cap} emplacements)</span>${btn(`<span class="cost">${costOf(nxt.cost)}</span>`, { act: 'champiExpand', kind: G.hasCost(nxt.cost) ? 'green' : '', size: 'sm' })}</div>`
        : `<div class="tool-row">${ico(['ui', 'check'])}<span>Galerie au maximum (${c.beds.length} emplacements)</span></div>`;

    const ups = Object.values(CHAMPI_UPGRADES)
        .map(u => {
            if (c.up[u.id]) return `<div class="tool-row done">${ico(['ui', u.icon])}<span><b>${u.name}</b> · installé</span>${ico(['ui', 'check'])}</div>`;
            if (state.level < u.lvl) return `<div class="tool-row soon">${ico(['ui', u.icon])}<span>${u.name} · niveau ${u.lvl}</span></div>`;
            return `<div class="tool-row">${ico(['ui', u.icon])}<span><b>${u.name}</b><small>${u.desc}</small></span>${btn(`<span class="cost">${costOf(u.cost)}</span>`, { act: 'champiBuyUp', data: { id: u.id }, kind: G.hasCost(u.cost) ? 'green' : '', size: 'sm' })}</div>`;
        })
        .join('');
    return `<div class="card ch-card"><div class="card-title">Aménagements de la galerie</div>${expandRow}${ups}</div>`;
}

function carnetHtml(c) {
    const got = G.champiCarnetCount();
    const tiles = CHAMPI_SPECIES.map(sp => {
        const rec = c.book[sp.id];
        const found = rec && rec.count > 0;
        const locked = !G.champiSpeciesUnlocked(sp.id);
        return `<div class="ch-book-tile${found ? ' found' : locked ? ' locked' : ''}" title="${esc(sp.desc)}">
            <span class="ch-book-art">${art('item', sp.id)}${found && rec.bestQ ? qStar(rec.bestQ) : ''}</span>
            <b>${esc(sp.name)}</b>
            <small>${found ? `${fmt(rec.count)} récolté${rec.count > 1 ? 's' : ''}` : locked ? `Niv. ${sp.lvl}` : `Favori : ${CHAMPI_SUBSTRATES[sp.fav].short}`}</small>
        </div>`;
    }).join('');
    const steps = CHAMPI_CARNET_STEPS.map((st, idx) => {
        const claimed = c.claimed.includes(idx);
        const can = !claimed && got >= st.need;
        const rew = [
            `${fmt(st.coins)}${COIN()}`,
            st.fertilizer ? `${st.fertilizer} compost` : '',
            st.hardwood ? `${st.hardwood} bois dur` : '',
            st.quartz ? `${st.quartz} quartz` : '',
            st.rubans ? `+${st.rubans} Ruban` : '',
        ]
            .filter(Boolean)
            .join(' · ');
        return `<div class="tool-row${claimed ? ' done' : can ? ' ready' : ''}">
            <span><b>${st.need}/12 · ${st.label}</b><small>${rew}</small></span>
            ${claimed ? ico(['ui', 'check']) : btn(can ? 'Récupérer' : `${got}/${st.need}`, { act: 'champiClaim', data: { idx }, kind: can ? 'gold' : '', size: 'sm', disabled: !can })}
        </div>`;
    }).join('');
    return `<div class="card ch-card">
        <div class="card-head">${ico(['ui', 'spore'], 'ico big')}<div class="card-main"><div class="card-title">Carnet du myciculteur · ${got}/12</div><div class="card-sub">Découvrez les 12 espèces de la galerie pour débloquer des récompenses et 1 Ruban.</div></div></div>
        <div class="ch-book-grid">${tiles}</div>
        <div class="ch-steps">${steps}</div>
    </div>`;
}

export function renderChampi(el) {
    if (!G.champiOpen()) {
        blocks(el, [
            [
                'lock',
                `<div class="card ch-card">${empty(`La Champignonnière s’ouvre au niveau ${CHAMPI_LVL}. Vous pourrez y cultiver 12 espèces de champignons nobles sur substrats.`)}</div>`,
            ],
        ]);
        return;
    }
    const c = G.ensureChampi();
    if (!c.built) {
        blocks(el, [
            [
                'build',
                `<div class="card ch-card ch-intro">
                    <div class="card-head">${ico(['ui', 'champi'], 'ico big')}<div class="card-main"><div class="card-title">Creuser la Champignonnière</div><div class="card-sub">Une galerie fraîche et sombre sous le coteau : 12 espèces de champignons nobles, 5 substrats de ferme et jusqu’à 5 volées par meule !</div></div></div>
                    <div class="tool-row"><span>Ouvre 4 emplacements de culture et le Carnet du myciculteur</span>${btn(`<span class="cost">${costOf(CHAMPI_BUILD)}</span>`, { act: 'champiBuild', kind: G.hasCost(CHAMPI_BUILD) ? 'green' : '', size: 'sm' })}</div>
                </div>`,
            ],
        ]);
        return;
    }
    const t = now();
    const hum = Math.round(G.champiHumidity(t));
    const ready = G.champiReadyCount(t);
    const humState = hum >= 80 ? 'Idéale (+10 % vitesse, +qualité)' : hum >= 30 ? 'Bonne' : 'Sèche (pousse ralentie !)';
    const acts = `${!c.up.mist || hum < 100 ? btn('Brumiser', { act: 'champiMist', kind: hum < 50 ? 'gold' : '', size: 'sm', icon: ['ui', 'mist'] }) : ''}${ready ? btn(`Tout récolter (${ready})`, { act: 'champiHarvestAll', kind: 'green', size: 'sm' }) : ''}`;
    const head = `<div class="card ch-card ch-head">
        <div class="card-head">${ico(['ui', 'champi'], 'ico big')}<div class="card-main"><div class="card-title">La Champignonnière</div><div class="card-sub">Humidité : <b>${hum} %</b> · ${humState}${c.up.mist ? ' · Brumisateur auto' : ''}</div></div></div>
        ${bar(hum / 100)}
        ${acts ? `<div class="ch-head-acts">${acts}</div>` : ''}
    </div>`;
    const grid = `<div class="ch-grid">${c.beds.map((sl, i) => bedCard(sl, i, c.lastPick, t)).join('')}</div>`;
    blocks(el, [
        ['head', head],
        ['grid', grid],
        ['ups', galleryUpgradesHtml(c)],
        ['book', carnetHtml(c)],
        [
            'hint',
            tip15(
                'Chaque espèce préfère un substrat particulier (★ : +1 volée bonus et meilleure qualité). Quand une meule s’épuise, elle vous rend 1 compost gratuit ! Milo aide aussi à brumiser et récolter.',
            ),
        ],
    ]);
}

// Tiroir d'ensemencement (choisir une espèce parmi 12, une souche du labo si dispo, et un substrat parmi 5)
defineSheet('champiPlant', {
    title: `${ico(['ui', 'champi'])}Ensemencer une meule`,
    open(o) {
        o.i = +o.i;
        const c = G.ensureChampi();
        const pre = ui.sel.chVar ? G.variety(ui.sel.chVar) : null;
        if (pre && CHAMPI_BY_ID[pre.base] && G.champiSpeciesUnlocked(pre.base) && G.canUseVarSeed(pre.id)) {
            o.sp = pre.base;
            o.v = pre.id;
            o.sub = CHAMPI_BY_ID[o.sp].fav;
            delete ui.sel.chVar;
        } else {
            o.sp = (c.lastPick && G.champiSpeciesUnlocked(c.lastPick.sp) && c.lastPick.sp) || CHAMPI_SPECIES[0].id;
            o.sub = (c.lastPick && c.lastPick.sub) || CHAMPI_BY_ID[o.sp].fav;
            o.v = c.lastPick && c.lastPick.v && G.canUseVarSeed(c.lastPick.v) && G.variety(c.lastPick.v)?.base === o.sp ? c.lastPick.v : null;
        }
    },
    render(o) {
        const sp = CHAMPI_BY_ID[o.sp] || CHAMPI_SPECIES[0];
        const sub = CHAMPI_SUBSTRATES[o.sub] || CHAMPI_SUBSTRATES.compost;
        const strains = G.varieties().filter(v => v.base === sp.id && G.canUseVarSeed(v.id));
        if (o.v && !strains.some(v => v.id === o.v)) o.v = null;
        const selVar = o.v ? G.variety(o.v) : null;
        const spRows = CHAMPI_SPECIES.map(s => {
            const unlocked = G.champiSpeciesUnlocked(s.id);
            return `<button class="ch-pick${o.sp === s.id ? ' on' : ''}${unlocked ? '' : ' locked'}" data-act="chPickSp" data-id="${s.id}" ${unlocked ? '' : 'disabled'}>
                <span class="ch-pick-art">${art('item', s.id)}</span>
                <b>${esc(s.name)}</b>
                <small>${unlocked ? `${fmt(s.sell)}${COIN()} · ${CHAMPI_SUBSTRATES[s.fav].short}` : `Niveau ${s.lvl}`}</small>
            </button>`;
        }).join('');
        const strainSec = strains.length
            ? `<div class="ch-sheet-sec"><b>${ico(['ui', 'flowers'])}Souche du laboratoire</b><div class="ch-sub-list">
                <button class="ch-sub-opt${!o.v ? ' on' : ''}" data-act="chPickVar" data-id="">
                    <span class="row-main"><b>Espèce sauvage</b><small>${esc(sp.name)} classique</small></span>
                </button>
                ${strains
                    .map(v => {
                        const sc = (state.genetics && state.genetics.seeds[v.id]) || 0;
                        const mult = String(Math.round(G.varietyMult(v) * 100) / 100).replace('.', ',');
                        const bonus = [
                            `prix ×${mult}`,
                            G.varGrowth(v.id) > 1.01 ? `vitesse +${Math.round((G.varGrowth(v.id) - 1) * 100)} %` : '',
                            G.varTraitOf(v.id, 'regrow') >= 1 ? '+1 volée' : '',
                            G.varThirst(v.id) < 0.99 ? 'tolère le sec' : '',
                        ]
                            .filter(Boolean)
                            .join(' · ');
                        return `<button class="ch-sub-opt${o.v === v.id ? ' on' : ''}" data-act="chPickVar" data-id="${v.id}">
                            <span class="row-main"><b>${esc(G.varName(v))}</b><small>${bonus}</small></span>
                            <span class="cost"><span class="ok">${sc > 0 ? `${sc} sp.` : `${fmt(G.seedPrice(v))}${COIN()}`}</span></span>
                        </button>`;
                    })
                    .join('')}
            </div></div>`
            : '';
        const subRows = CHAMPI_SUB_IDS.map(id => {
            const sd = CHAMPI_SUBSTRATES[id];
            const ok = G.champiCanSub(id);
            const isFav = sp.fav === id;
            return `<button class="ch-sub-opt${o.sub === id ? ' on' : ''}${isFav ? ' ch-fav' : ''}${ok ? '' : ' short'}" data-act="chPickSub" data-id="${id}">
                <span class="ch-sub-dot" style="background:${sd.color}"></span>
                <span class="row-main"><b>${sd.name}${isFav ? ' ★ Favori (+1 volée)' : ''}</b><small>${sd.desc}</small></span>
                <span class="cost">${subCostHtml(sd)}</span>
            </button>`;
        }).join('');
        const flushes = G.champiMaxFlushes(sp.id, sub.id, o.v);
        const dur = G.champiGrowMs(sp.id, sub.id, now(), o.v) / 1000;
        const unitSell = selVar ? G.varietyPrice(selVar) : sp.sell;
        const summary = `<div class="card ch-sum">
            <div class="card-head">${art('item', sp.id)}<div class="card-main"><div class="card-title">${selVar ? esc(G.varName(selVar)) : esc(sp.name)} · ${sub.short}</div>
            <div class="card-sub">${flushes} volées · ${formatDuration(dur)} par volée · ${sp.qty[0] + (sub.qtyBonus || 0)}–${sp.qty[1] + (sub.qtyBonus || 0)} pcs/volée · ${fmt(unitSell)}${COIN()} l’unité</div></div></div>
        </div>`;
        return `<div class="ch-sheet-sec"><b>1. Choisir l’espèce (12)</b><div class="ch-pick-grid">${spRows}</div></div>
            ${strainSec}
            <div class="ch-sheet-sec"><b>2. Choisir le substrat</b><div class="ch-sub-list">${subRows}</div></div>
            ${summary}`;
    },
    foot(o) {
        const ok = G.champiSpeciesUnlocked(o.sp) && G.champiCanSub(o.sub) && (!o.v || G.canUseVarSeed(o.v));
        return btn('Ensemencer la meule', { act: 'chDoPlant', kind: 'green', wide: true, size: 'lg', disabled: !ok });
    },
});

export function setupChampi() {
    actions({
        champiBuild: el => G.champiBuild(el),
        champiExpand: el => G.champiExpand(el),
        champiBuyUp: (el, d) => G.champiBuyUpgrade(d.id, el),
        champiMist: el => G.champiMist(el),
        champiHarvest: (el, d) => G.champiHarvest(+d.i, el),
        champiHarvestAll: el => G.champiHarvestAll(el),
        champiClear: (el, d) => G.champiClear(+d.i),
        champiQuick: (el, d) => {
            const c = G.ensureChampi();
            if (!c.lastPick) return;
            const v = c.lastPick.v && G.canUseVarSeed(c.lastPick.v) ? c.lastPick.v : null;
            G.champiPlant(+d.i, c.lastPick.sp, c.lastPick.sub, el, v);
        },
        champiClaim: (el, d) => G.champiClaimCarnet(+d.idx, el),
        chPickSp: (el, d) => {
            const o = sheetOpts('champiPlant');
            o.sp = d.id;
            o.v = null;
            const sp = CHAMPI_BY_ID[d.id];
            if (sp && G.champiCanSub(sp.fav)) o.sub = sp.fav;
        },
        chPickVar: (el, d) => {
            sheetOpts('champiPlant').v = d.id || null;
        },
        chPickSub: (el, d) => {
            sheetOpts('champiPlant').sub = d.id;
        },
        chDoPlant: el => {
            const o = sheetOpts('champiPlant');
            if (G.champiPlant(o.i, o.sp, o.sub, el, o.v || null)) closeSheet('champiPlant');
        },
    });
}
