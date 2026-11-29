// Ferme | Pêche (1.10 + 1.187) : 6 coins de pêche, appâts & amorces, canne et mini-jeu,
// nasses, Vivier d'élevage, défis de Marcel, concours du week-end, carnet complet (canne + mer)
// et pêche en mer à 3 profondeurs avec équipements.
import { state } from '../../core/state.js';
import { fmt } from '../../core/format.js';
import { toast } from '../../core/bus.js';
import { FISH } from '../../data/meta.js';
import { ITEMS } from '../../data/items.js';
import { SPOTS, SPOT_IDS, BAITS, WORMS, FLY_CRAFT, TRAPS, SIZES, SALMON_RUN, POND_UNLOCKS } from '../../data/fishing.js';
import { BAIT_CRAFTS, VIVIER, SEA_ZONES, SEA_ZONE_IDS, SEA_UPS, SEA_FISH_IDS } from '../../data/ajouts/peche-moderne.js';
import * as G from '../../systems/index.js';
import { byId, blocks, actions, run, $ } from '../dom.js';
import { ico, art } from '../icons.js';
import { btn, timer, coins, tip15, section } from '../kit.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { foldWrap } from '../fold.js';
import { defineView, currentPath, viewEl, go } from '../app.js';

const MEDAL = { small: 'medalB', nice: 'medalS', trophy: 'medalG' };
const fname = id => (FISH[id] && FISH[id].name) || (ITEMS[id] && ITEMS[id].name) || id;
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const costChips = cost =>
    Object.entries(cost || {})
        .map(([k, n]) => (k === 'coins' ? `${fmt(n)}${ico(['ui', 'coin'])}` : `${n}${ico(['item', k])}`))
        .join(' ');
const canPay = cost =>
    !cost ||
    (state.money >= (cost.coins || 0) && Object.entries(cost).every(([k, n]) => k === 'coins' || (state.inventory[k] || 0) >= n));

// ---------------- en haut : boîte à vers, mouches, amorces, canne & bouton Carnet ----------------
function topRow() {
    const p = state.pond;
    const lc = G.logCounts();
    const worm = `<span class="mat big">${ico(['ui', 'worm'])}${p.worms}${p.worms < WORMS.max ? `<small>+1 dans ${timer(G.nextWorm())}</small>` : ''}</span>`;
    const fly = G.baitOpen('fly') ? `<span class="mat big">${ico(['ui', 'fly'])}${p.flies}</span>` : '';
    const nb = G.baitOpen('nordBait') ? `<span class="mat big">${ico(['ui', 'nordBait'])}${p.nordBait || 0}</span>` : '';
    const ab = G.baitOpen('asiaBait') ? `<span class="mat big">${ico(['ui', 'asiaBait'])}${p.asiaBait || 0}</span>` : '';
    const logBtn = btn(`Carnet ${lc.got}/${lc.total}`, { act: 'open', data: { sheet: 'fishLog' }, size: 'sm', kind: 'gold', icon: ['ui', 'book'] });
    return `<div class="view-top pond-top"><div class="mats">${worm}${fly}${nb}${ab}<span class="mat big">${ico(['ui', 'rod'])}${G.rodNow().name.replace('Canne ', '')}</span></div>${logBtn}</div>`;
}

// ---------------- les grands moments : remontée des saumons, résultat du concours ----------------
function runBanner() {
    const r = G.runState();
    if (!r) return '';
    const g = G.runReward();
    return `<div class="card pond-banner run">${ico(['item', 'salmon'], 'ico big')}<div class="card-main">
        <div class="card-title">La remontée des saumons !</div>
        <div class="card-sub">Jusqu’au jour ${SALMON_RUN.to} de l’automne, les saumons passent devant le ponton. Une mouche au bout de la ligne, et ils mordent souvent.</div>
        <div class="card-sub"><b>Défi de la remontée :</b> un saumon de plus de ${SALMON_RUN.minKg} kg · ${coins(g.coins)} ${r.claimed ? '· Réussi !' : ''}</div></div>
        ${r.done && !r.claimed ? btn('Récupérer', { act: 'pondRun', kind: 'gold', size: 'sm' }) : btn('Y aller', { act: 'pondGo', data: { id: 'salmon' }, kind: 'blue', size: 'sm', disabled: r.claimed })}</div>`;
}

function contestResult() {
    const c = state.pond.lastContest;
    if (!c || c.seen) return '';
    const me = { name: 'Votre ferme', owner: 'vous', w: c.best, me: true };
    const list = [...c.rivals, me].sort((a, b) => b.w - a.w);
    const pz = G.contestPrize(c.rank);
    return `<div class="card pond-banner contest">${ico(['ui', c.rank === 1 ? 'medalG' : c.rank === 2 ? 'medalS' : c.rank === 3 ? 'medalB' : 'trophy'], 'ico big')}<div class="card-main">
        <div class="card-title">Concours de pêche : ${c.rank === 1 ? 'vous gagnez !' : `vous êtes ${c.rank}e`}</div>
        <div class="card-sub">${cap(G.heaviest(c.id))} du week-end.</div>
        <ol class="podium-list">${list.map((x, k) => `<li class="${x.me ? 'me' : ''}"><i>${k + 1}.</i><span>${x.name}</span><b>${G.kgText(x.w)}</b></li>`).join('')}</ol>
        <div class="card-sub">${pz.coins ? coins(pz.coins) : ''}${pz.rubans ? ` · ${pz.rubans} ruban${pz.rubans > 1 ? 's' : ''}` : ''} · ${fmt(pz.xp)}${ico(['ui', 'xp'])}</div></div>
        ${btn('Récupérer', { act: 'pondContest', kind: 'gold', size: 'sm' })}</div>`;
}

// ---------------- les coins de pêche (6 coins : 3 × 2) ----------------
const shortLock = id => {
    const lk = G.spotLock(id);
    if (lk.startsWith('Niveau')) return lk;
    if (id === 'lagoon') return 'Chantier du bac';
    if (id === 'fjord') return 'Grand Nord';
    if (id === 'bambooRiver') return 'Terres d’Asie';
    return 'Chantier du ponton';
};
function spotsRow() {
    const p = state.pond;
    return `<div class="spot-row">${SPOT_IDS.map(id => {
        const open = G.spotOpen(id);
        return `<button class="spot${p.spot === id ? ' on' : ''}${open ? '' : ' locked'}" data-act="pondSpot" data-id="${id}">
            <span class="spot-art">${art('ui', SPOTS[id].icon)}</span><b>${SPOTS[id].name}</b>${open ? '' : `<small>${ico(['ui', 'lock'])}${shortLock(id)}</small>`}</button>`;
    }).join('')}</div>`;
}

// ---------------- les appâts & amorces ----------------
function baitRow() {
    const p = state.pond;
    const chips = Object.keys(BAITS)
        .filter(G.baitOpen)
        .map(id => {
            const n = G.baitCount(id);
            return `<button class="bait${p.bait === id ? ' on' : ''}${n ? '' : ' empty'}" data-act="pondBait" data-id="${id}" title="${BAITS[id].hint}">${ico(BAITS[id].icon)}<span>${BAITS[id].name.replace(' (une ablette)', '')}</span><b>${fmt(n)}</b></button>`;
        })
        .join('');
    const craftFly = G.baitOpen('fly')
        ? `<button class="bait craft" data-act="pondFlies" title="Une plume et une pelote de laine donnent ${FLY_CRAFT.out} mouches">${ico(['ui', 'fly'])}<span>+${FLY_CRAFT.out} mouches</span><small>${ico(['item', 'feather'])}${ico(['item', 'wool'])}</small></button>`
        : '';
    const craftNord = G.baitOpen('nordBait')
        ? `<button class="bait craft" data-act="pondCraftBait" data-id="nordBait" title="${BAIT_CRAFTS.nordBait.desc}">${ico(['ui', 'nordBait'])}<span>+${BAIT_CRAFTS.nordBait.out} boréales</span><small>${ico(['item', 'rye'])}${ico(['item', 'lingonberry'])}</small></button>`
        : '';
    const craftAsia = G.baitOpen('asiaBait')
        ? `<button class="bait craft" data-act="pondCraftBait" data-id="asiaBait" title="${BAIT_CRAFTS.asiaBait.desc}">${ico(['ui', 'asiaBait'])}<span>+${BAIT_CRAFTS.asiaBait.out} lotus</span><small>${ico(['item', 'rice'])}${ico(['item', 'lotus'])}</small></button>`
        : '';
    return `<div class="bait-row"><button class="bait${p.bait ? '' : ' on'}" data-act="pondBait" data-id="">${ico(['ui', 'rod'])}<span>Sans appât</span></button>${chips}${craftFly}${craftNord}${craftAsia}</div>`;
}

// 1.43 : pendant le combat, les tirages, la ligne et le record de l'espèce
function fightBar(f) {
    if (!FISH[f.id]) return '';
    const need = f.need || 1,
        got = f.got || 0,
        best = FISH[f.id].junk ? 0 : G.bestOf(f.id);
    const pulls = need > 1 ? `<span class="pulls">${Array.from({ length: need }, (_, k) => `<i class="${k < got ? 'on' : ''}"></i>`).join('')}</span>` : '';
    const line = need > 1 ? `<span class="line-t${f.miss ? ' tight' : ''}">${f.miss ? 'Ligne tendue !' : 'Ligne solide'}</span>` : '';
    return `<div class="fight-bar">${pulls}${line}${best ? `<small>Record : ${G.kgText(best)}</small>` : ''}</div>`;
}

// ---------------- la canne : ce qui mord ici, le mini-jeu ----------------
// 1.137 : pendant l'attente, le bouton dit d'attendre (ferrer trop tôt fait tout rater)
const PHASE_BTN = { idle: 'Lancer la ligne', wait: 'Attendez le « ! »…', bite: 'Ferrer !', reel: 'Ferrer !' };
function rodCard() {
    const p = state.pond,
        f = G.fishing,
        ph = G.fishPhase();
    const table = G.catchTable();
    const quick = p.spot === 'bank' && p.bait === 'worm' && G.baitCount('worm') > 0;
    const last = f.last && ph === 'idle' ? f.last : null;
    const msg = {
        idle: last
            ? `Dernière prise : ${fname(last.id)}${FISH[last.id].junk ? '' : ` de ${G.kgText(last.w)}`}${last.size ? ` · ${SIZES.find(s => s.id === last.size).name}` : ''}${last.perfect ? ' · Parfait !' : ''}${last.record ? ' · Nouveau record !' : ''}`
            : p.bait && G.baitCount(p.bait) && !table.some(r => r.boosted)
              ? `${BAITS[p.bait].name.replace(' (une ablette)', '')} : aucun poisson d’ici n’y mord en ce moment. Essayez un autre coin ou un autre appât.`
              : quick
                ? 'Pêche rapide : avec un ver sur la berge, les petits poissons sortent d’un seul geste.'
                : 'Lancez, attendez que le bouchon plonge, puis ferrez.',
        wait: 'Patience… Ferrez quand le bouchon plonge et que « ! » apparaît.',
        bite: 'Ça mord !',
        reel: FISH[f.id] ? fightText(FISH[f.id].fight) : '',
    }[ph];
    const zone = ph === 'reel' ? `left:${(G.zoneCenter() - f.width / 2) * 100}%;width:${f.width * 100}%` : '';
    return `<div class="card nature-card pond-card">
        <div class="nature-head">${ico(['ui', 'rod'])}<div class="card-main"><div class="card-title">${SPOTS[p.spot].name}</div><div class="card-sub pond-msg">${msg}</div></div>${ph === 'idle' ? btn('?', { act: 'open', data: { sheet: 'guide', page: 'pond' }, size: 'sm', kind: 'ghost', title: 'Comment on pêche ?' }) : ''}</div>
        <div class="catch-row">${table.map(r => `<span class="catch${r.boosted ? ' boost' : ''}" title="${fname(r.id)}">${ico(['item', r.id])}<b>${r.pct}%</b></span>`).join('') || '<span class="card-sub">Rien ne mord ici en ce moment.</span>'}</div>
        <div class="pond spot-${p.spot}" id="pond" data-phase="${ph}" data-anchor="pond"><div class="ripple r1"></div><div class="ripple r2"></div><div class="lily l1"></div><div class="lily l2"></div><div class="bobber"><span class="excl">!</span></div></div>
        ${ph === 'reel' ? fightBar(f) : ''}
        <div class="reel"${ph === 'reel' ? '' : ' hidden'}><div class="reel-zone" id="reel-zone" style="${zone}"></div><div class="reel-cursor" id="reel-cursor"></div></div>
        ${btn(PHASE_BTN[ph], { act: 'fish', kind: ph === 'idle' ? 'blue' : ph === 'wait' ? '' : 'gold', wide: true, size: 'lg', cls: `fish-btn${ph === 'wait' ? ' waiting' : ''}` })}
    </div>`;
}
const fightText = f =>
    ({
        calm: 'Arrêtez le curseur dans la zone verte ! Au cœur de la zone, c’est une prise parfaite.',
        zigzag: 'Il fait des allers-retours ! Arrêtez le curseur dans la zone verte.',
        pull: 'Il tire fort et emmène la zone avec lui ! Visez bien.',
        dart: 'Il donne des coups brusques ! Guettez le bon moment.',
    })[f] || '';

// ---------------- Marcel ----------------
function marcelCard() {
    if (!G.marcelOpen()) return '';
    const m = G.ensureMarcel();
    const r = G.marcelReward();
    const goId = m.kind === 'perfect' ? null : m.id;
    return `<div class="card marcel-card"><div class="avatar sm">${art('villager', 'marcel')}</div><div class="card-main">
        <div class="card-title">Le défi de Marcel</div>
        <div class="card-sub">« ${G.marcelText(m)}. »</div>
        <div class="card-sub">${m.claimed ? 'Réussi ! Un nouveau défi demain.' : `${m.got}/${m.need} · ${coins(r.coins)} · ${fmt(r.xp)}${ico(['ui', 'xp'])}${m.flies ? ` · ${ico(['ui', 'fly'])} mouches` : ''}`}</div></div>
        ${m.done && !m.claimed ? btn('Récupérer', { act: 'pondMarcel', kind: 'gold', size: 'sm' }) : goId && !m.claimed ? btn('Y aller', { act: 'pondGo', data: { id: goId }, kind: 'blue', size: 'sm' }) : ''}</div>`;
}

// ---------------- le concours du week-end ----------------
function contestCard() {
    if (!G.fishContestOpen()) return '';
    const c = state.pond.contest;
    if (!c) {
        const next = G.contestFish(G.fishWeek());
        return `<div class="card contest-card">${ico(['ui', 'trophy'], 'ico big')}<div class="card-main"><div class="card-title">Concours de pêche</div>
            <div class="card-sub">Chaque samedi et dimanche, contre les fermes voisines. Ce week-end : ${G.heaviest(next)}.</div></div></div>`;
    }
    const me = { name: 'Votre ferme', w: c.best, me: true };
    const list = [...G.rivalsOf(c), me].sort((a, b) => b.w - a.w);
    return `<div class="card contest-card on">${ico(['item', c.id], 'ico big')}<div class="card-main">
        <div class="card-title">Concours : ${G.heaviest(c.id)}</div>
        <div class="card-sub">Fin du concours dans ${timer(G.weekendEnd())}. Votre meilleure prise compte.</div>
        <ol class="podium-list">${list.map((x, k) => `<li class="${x.me ? 'me' : ''}"><i>${k + 1}.</i><span>${x.name}</span><b>${x.w ? G.kgText(x.w) : '—'}</b></li>`).join('')}</ol></div>
        ${btn('Y aller', { act: 'pondGo', data: { id: c.id }, kind: 'blue', size: 'sm' })}</div>`;
}

// ---------------- les nasses (timer corrigé avec netFast) ----------------
function trapsCard() {
    if (state.level < TRAPS.lvl) return '';
    const p = state.pond,
        max = G.trapMax(),
        c = TRAPS.cost,
        dur = G.trapDuration();
    const rows = p.traps
        .map((t, i) => {
            if (G.trapReady(t))
                return `<div class="trap ready">${ico(['ui', 'trap'])}<span>${SPOTS[t.spot].name}${t.bait ? ` · ${BAITS[t.bait].name.toLowerCase()}` : ''} : pleine !</span>${btn('Relever', { act: 'pondHaul', data: { i }, kind: 'gold', size: 'sm' })}</div>`;
            if (t.start)
                return `<div class="trap">${ico(['ui', 'trap'])}<span>${SPOTS[t.spot].name}${t.bait ? ` · ${BAITS[t.bait].name.toLowerCase()}` : ''} · encore ${timer(t.start + dur)}</span>${btn('Retirer', { act: 'pondPullTrap', data: { i }, size: 'sm', title: 'Retire la nasse pour la poser ailleurs (la prise en cours est perdue, l’appât revient)' })}</div>`;
            return `<div class="trap idle">${ico(['ui', 'trap'])}<span>Nasse vide</span>${btn(`Poser à ${SPOTS[p.spot].name.replace(/^L[ae] |^Les /, m => m.toLowerCase())}${p.bait && G.baitCount(p.bait) && p.bait !== 'fly' ? ' + ' + BAITS[p.bait].name.toLowerCase().replace(' (une ablette)', '') : ''}`, { act: 'pondSetTrap', data: { i }, kind: 'blue', size: 'sm' })}</div>`;
        })
        .join('');
    const ok = state.money >= c.coins && (state.inventory.wood || 0) >= c.wood && (state.inventory.nail || 0) >= c.nail;
    const buy =
        p.traps.length < max
            ? `<div class="trap buy">${ico(['ui', 'trap'])}<span>Une nasse de plus (${p.traps.length}/${max})</span>${btn(`${fmt(c.coins)}${ico(['ui', 'coin'])} ${c.wood}${ico(['item', 'wood'])} ${c.nail}${ico(['item', 'nail'])}`, { act: 'pondBuyTrap', kind: ok ? 'green' : '', size: 'sm' })}</div>`
            : '';
    const ready = G.trapsReady();
    return `<div class="card traps-card"><div class="nature-head">${ico(['ui', 'trap'])}<div class="card-main"><div class="card-title">Les nasses</div>
        <div class="card-sub">2 à 4 poissons par relevée (même jeu fermé), au coin et à l’appât choisis.</div></div>
        ${ready > 1 ? btn('Tout relever', { act: 'pondHaulAll', kind: 'gold', size: 'sm' }) : ''}</div>
        ${rows}${buy}</div>`;
}

// ---------------- 1.187 : Le Vivier d'élevage ----------------
function vivierCard() {
    if (!G.vivierOpen()) return '';
    const v = state.pond.vivier;
    const cycle = G.vivierCycleMs();
    const ready = G.vivierReadyCount();
    const slotsHtml = v.slots
        .map((s, i) => {
            if (!s || !s.id)
                return `<div class="viv-slot empty">${ico(['ui', 'vivier'])}<div class="viv-main"><b>Bassin ${i + 1} · vide</b><small>Place un poisson de la grange pour l’élever.</small></div>${btn('Choisir', { act: 'vivierOpenPick', data: { i }, kind: 'blue', size: 'sm' })}</div>`;
            const isReady = G.vivierReady(s);
            return `<div class="viv-slot${isReady ? ' ready' : ''}">${ico(['item', s.id])}<div class="viv-main"><b>${fname(s.id)}</b><small>${isReady ? 'Prêt à récolter !' : `Prochaine récolte dans ${timer(s.start + cycle)}`}</small></div><div class="viv-acts">${isReady ? btn('Récolter', { act: 'vivierHarvest', data: { i }, kind: 'gold', size: 'sm' }) : ''}${btn('Vider', { act: 'vivierRemove', data: { i }, size: 'sm', kind: 'ghost' })}</div></div>`;
        })
        .join('');
    const nextCost = v.slots.length < VIVIER.maxSlots ? VIVIER.slotCosts[v.slots.length] : null;
    const buySlotRow = nextCost
        ? `<div class="trap buy">${ico(['ui', 'vivier'])}<span>Ouvrir le bassin ${v.slots.length + 1}/${VIVIER.maxSlots}</span>${btn(costChips(nextCost), { act: 'vivierBuySlot', kind: canPay(nextCost) ? 'green' : '', size: 'sm' })}</div>`
        : '';
    const A = VIVIER.aerator;
    const aeratorRow = v.aerator
        ? `<div class="trap">${ico(['ui', 'vivier'])}<span><b>${A.name}</b> · actif (-25 % temps, +1 poisson)</span></div>`
        : `<div class="trap buy">${ico(['ui', 'vivier'])}<span><b>${A.name}</b>${state.level < A.lvl ? ` (niv. ${A.lvl})` : ''} · ${A.desc}</span>${btn(costChips(A.cost), { act: 'vivierBuyAerator', kind: state.level >= A.lvl && canPay(A.cost) ? 'green' : '', size: 'sm', disabled: state.level < A.lvl })}</div>`;
    return `<div class="card vivier-card"><div class="nature-head">${ico(['ui', 'vivier'])}<div class="card-main"><div class="card-title">Le Vivier d’élevage</div>
        <div class="card-sub">Dépose un poisson attrapé à la canne : il se multiplie toutes les ${v.aerator ? '3 h' : '4 h'} (même jeu fermé), avec chance de caviar sur l’esturgeon.</div></div>
        ${ready > 1 ? btn('Tout récolter', { act: 'vivierHarvestAll', kind: 'gold', size: 'sm' }) : ''}</div>
        <div class="viv-list">${slotsHtml}</div>${buySlotRow}${aeratorRow}</div>`;
}

defineSheet('vivierPick', {
    title: 'Mettre un poisson au vivier',
    render(o) {
        const slot = +o.i;
        const list = Object.keys(FISH)
            .filter(id => G.vivierSpeciesOk(id) && (state.inventory[id] || 0) >= 1)
            .sort((a, b) => (FISH[b].sell || 0) - (FISH[a].sell || 0));
        if (!list.length)
            return '<p class="empty">Aucun poisson disponible en grange. Pêche d’abord un poisson à la canne (ou garde-en un avant de vendre) pour lancer un bassin !</p>';
        return `<p class="card-sub center">Choisis 1 poisson à installer dans le bassin ${slot + 1}. Les espèces rares (esturgeon, langouste, crabe royal, fugu, poisson doré) sont particulièrement rentables.</p>
            <div class="pick-grid trees">${list
                .map(
                    id =>
                        `<button class="pick-cell" data-act="vivierStock" data-i="${slot}" data-id="${id}"><span class="pc-art">${art('item', id)}</span><b>${fname(id)}</b><small>${fmt(FISH[id].sell)}${ico(['ui', 'coin'])}${id === 'sturgeon' ? ' · caviar' : ''}</small><span class="pc-cost">${fmt(state.inventory[id])} en grange</span></button>`,
                )
                .join('')}</div>`;
    },
});

// ---------------- le carnet de pêche (canne + mer) ----------------
function logCard() {
    const rodIds = Object.keys(FISH).filter(id => !FISH[id].junk);
    const rodGot = rodIds.filter(id => G.caught(id) > 0).length;
    const seaGot = SEA_FISH_IDS.filter(id => G.caught(id) > 0).length;
    const totalGot = rodGot + seaGot;
    const totalAll = rodIds.length + SEA_FISH_IDS.length;
    const rodTiles = rodIds
        .map(id => {
            const n = G.caught(id),
                best = G.bestOf(id);
            if (!n)
                return `<button class="log-tile unknown" data-act="pondGo" data-id="${id}"><span class="log-art">${ico(['item', id])}</span><b>???</b><small>${FISH[id].hint}</small></button>`;
            const size = best ? G.sizeOf(id, best) : null;
            return `<button class="log-tile" data-act="pondGo" data-id="${id}"><span class="log-art">${ico(['item', id])}${size ? `<i class="medal">${ico(['ui', MEDAL[size.id]])}</i>` : ''}</span>
                <b>${fname(id)}</b><small>×${fmt(n)}${best ? ` · ${G.kgText(best)}` : ''}</small><small>${FISH[id].hint}</small></button>`;
        })
        .join('');
    const seaTiles = SEA_FISH_IDS.map(id => {
        const n = G.caught(id);
        const hintSea = id === 'monkfish' ? 'Large & Abysses' : id === 'swordfish' ? 'Abysses (niv. 70)' : 'Filet en mer';
        if (!n) return `<div class="log-tile unknown"><span class="log-art">${ico(['item', id])}</span><b>???</b><small>${hintSea}</small></div>`;
        return `<div class="log-tile"><span class="log-art">${ico(['item', id])}</span><b>${fname(id)}</b><small>×${fmt(n)}</small><small>${hintSea}</small></div>`;
    }).join('');
    const tr = (state.pond && state.pond.treasures) || 0;
    return `<div class="card log-card"><div class="nature-head">${ico(['ui', 'book'])}<div class="card-main"><div class="card-title">${totalGot}/${totalAll} espèces</div>
        <div class="card-sub">Record de poids, médailles de taille et récompenses à la 10e et à la 50e prise (+1 ruban).${tr ? ` · ${tr} coffre${tr > 1 ? 's' : ''} englouti${tr > 1 ? 's' : ''}` : ''}</div></div></div>
        ${section('À la canne', `<small>${rodGot}/${rodIds.length}</small>`)}
        <div class="log-grid">${rodTiles}</div>
        ${section('En mer (filet)', `<small>${seaGot}/${SEA_FISH_IDS.length}</small>`)}
        <div class="log-grid">${seaTiles}</div></div>`;
}

defineSheet('fishLog', { title: 'Le carnet de pêche', render: () => logCard() });

// ---------------- le matériel ----------------
function gearCard() {
    const r = G.rodNext();
    const soon = POND_UNLOCKS.filter(([l]) => l > state.level).slice(0, 3);
    const rodRow = r
        ? `<div class="tool-row">${ico(['ui', 'rod'])}<span>${r.name} : zone de ferrage plus large, poissons plus lourds${state.level < r.lvl ? ` (niveau ${r.lvl})` : ''}</span>
            ${btn(costChips(r.cost), { act: 'pondRod', kind: state.level >= r.lvl && canPay(r.cost) ? 'green' : '', size: 'sm', disabled: state.level < r.lvl })}</div>`
        : `<div class="tool-row">${ico(['ui', 'rod'])}<span>${G.rodNow().name} : la meilleure canne du pays</span></div>`;
    return `<div class="card gear-card">${rodRow}${soon.map(([l, t]) => `<div class="tool-row soon">${ico(['ui', 'lock'])}<span>Niveau ${l} : ${t}</span></div>`).join('')}</div>`;
}

// ---------------- 1.187 : Pêche en mer modernisée (3 profondeurs + 2 équipements) ----------------
function netCard() {
    if (!G.netOpen()) return '';
    const n = G.ensureNet();
    const zId = G.netZone();
    const Z = SEA_ZONES[zId] || SEA_ZONES.coast;
    const mins = Math.round(G.netDuration(zId) / 60000);
    const zoneBtns = SEA_ZONE_IDS.map(id => {
        const d = SEA_ZONES[id];
        const open = G.netZoneOpen(id);
        const on = zId === id;
        const m = Math.round(G.netDuration(id) / 60000);
        return `<button class="sea-z${on ? ' on' : ''}${open ? '' : ' locked'}" data-act="setNetZone" data-z="${id}" ${!open || n.until ? 'disabled' : ''}><b>${d.name}</b><small>${open ? `${m} min` : `${ico(['ui', 'lock'])}Niv. ${d.lvl}`}</small></button>`;
    }).join('');
    const loot = Z.table.map(([id]) => `<span class="catch" title="${fname(id)}">${ico(['item', id])}</span>`).join('');
    const ups = SEA_UPS.map(u => {
        const done = G.hasNetUp(u.id);
        if (done) return `<div class="trap">${ico(['ui', 'net'])}<span><b>${u.name}</b> · installé</span></div>`;
        const open = state.level >= u.lvl;
        return `<div class="trap buy">${ico(['ui', 'net'])}<span><b>${u.name}</b>${open ? '' : ` (niv. ${u.lvl})`} · ${u.desc}</span>${btn(costChips(u.cost), { act: 'buyNetUp', data: { id: u.id }, kind: open && canPay(u.cost) ? 'green' : '', size: 'sm', disabled: !open })}</div>`;
    }).join('');
    return `<div class="card nature-card net-card">
        <div class="nature-head">${ico(['ui', 'net'])}<div class="card-main"><div class="card-title">Pêche en mer · ${Z.name}</div>
        <div class="card-sub">${!n.until ? `${Z.desc} (${mins} min)` : G.netReady() ? 'Le filet est plein, relevez-le !' : `Le filet est en mer (${Z.name.toLowerCase()}) : encore ${timer(n.until)}.`}</div></div></div>
        <div class="sea-zones">${zoneBtns}</div>
        <div class="catch-row">${loot}</div>
        <div class="sea${n.until ? ' out' : ''}">${art('ui', 'net')}</div>
        ${!n.until ? btn(`Poser le filet (${mins} min)`, { act: 'castNet', kind: 'blue', wide: true }) : btn('Relever le filet', { act: 'haulNet', kind: G.netReady() ? 'gold' : '', wide: true, disabled: !G.netReady() })}
        <div class="sea-ups">${ups}</div>
    </div>`;
}

// 1.38 : les cartes de l'étang se replient ; elles se déplient quand il y a quelque chose à faire
function foldMarcel() {
    if (!G.marcelOpen()) return null;
    const m = G.ensureMarcel();
    return foldWrap(
        'marcel',
        ['villager', 'marcel'],
        'Le défi de Marcel',
        m.claimed ? 'Réussi, à demain' : `${m.got} / ${m.need}`,
        marcelCard(),
        m.done && !m.claimed,
    );
}
function foldTraps() {
    if (state.level < TRAPS.lvl) return null;
    const ready = G.trapsReady(),
        idle = state.pond.traps.filter(t => !t.start).length;
    const sum = ready ? `${ready} pleine${ready > 1 ? 's' : ''} !` : idle ? `${idle} à poser` : `${state.pond.traps.length} en place`;
    return foldWrap('traps', ['ui', 'trap'], 'Les nasses', sum, trapsCard(), ready > 0 || idle > 0);
}
function foldVivier() {
    if (!G.vivierOpen()) return null;
    const v = state.pond.vivier;
    const ready = G.vivierReadyCount();
    const busy = v.slots.filter(s => s && s.id).length;
    const sum = ready ? `${ready} prêt${ready > 1 ? 's' : ''} !` : busy ? `${busy}/${v.slots.length} actif${busy > 1 ? 's' : ''}` : `${v.slots.length} bassin${v.slots.length > 1 ? 's' : ''} vide${v.slots.length > 1 ? 's' : ''}`;
    return foldWrap('vivier', ['ui', 'vivier'], 'Le Vivier', sum, vivierCard(), ready > 0);
}
function foldContest() {
    const html = contestCard();
    if (!html) return null;
    const c = state.pond.contest;
    const rk = c && c.best ? G.contestRank(c) : 0;
    return foldWrap('fishContest', ['ui', 'trophy'], 'Concours de pêche', rk ? `Vous : ${rk}${rk === 1 ? 'er' : 'e'}` : 'Pas encore de prise', html);
}
function foldNet() {
    const html = netCard();
    if (!html) return null;
    const n = G.ensureNet();
    const zName = (SEA_ZONES[G.netZone()] || SEA_ZONES.coast).name;
    return foldWrap(
        'net',
        ['ui', 'net'],
        'Pêche en mer',
        !n.until ? `${zName} · filet à poser` : G.netReady() ? 'Filet plein !' : `${zName} · en mer`,
        html,
        !n.until || G.netReady(),
    );
}

function renderPond(el) {
    G.ensurePond();
    blocks(el, [
        ['top', topRow()],
        ['run', runBanner()],
        ['result', contestResult()],
        ['spots', spotsRow()],
        ['bait', baitRow()],
        ['rod', rodCard()],
        ['marcel', foldMarcel()],
        ['vivier', foldVivier()],
        ['traps', foldTraps()],
        ['contest', foldContest()],
        ['gear', foldWrap('gear', ['ui', 'rod'], 'Le matériel', G.rodNow().name, gearCard())],
        ['net', foldNet()],
        ['hint', tip15('L’étang : la canne pour les gros poissons et les records, le vivier pour multiplier tes espèces rares, les nasses et la mer pour le quotidien.')],
    ]);
    if (G.fishing.phase !== 'idle') fishLoop();
}
defineView('farm/pond', renderPond);

// le curseur, la zone verte et la touche du poisson, à chaque image
let looping = false;
function fishLoop() {
    if (looping) return;
    looping = true;
    let last = '';
    const step = () => {
        if (currentPath() !== 'farm/pond') {
            looping = false;
            return;
        }
        const ph = G.fishPhase();
        const sig = `${ph}:${G.fishing.got || 0}:${G.fishing.miss || 0}`;
        if (sig !== last) {
            last = sig;
            renderPond(viewEl('farm/pond'));
        }
        if (ph === 'reel') {
            const c = byId('reel-cursor');
            if (c) c.style.left = G.reelPos() * 100 + '%';
            const z = byId('reel-zone');
            if (z && G.fishing.fight === 'pull') z.style.left = (G.zoneCenter() - G.fishing.width / 2) * 100 + '%';
        }
        if (ph === 'idle') {
            looping = false;
            renderPond(viewEl('farm/pond'));
            return;
        }
        requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

// aller pêcher un poisson : le bon coin et le bon appât en main
export function goFish(id) {
    G.ensurePond();
    const f = FISH[id];
    if (!f) return go('farm/pond');
    const b = G.bestFor(id);
    if (b.spot) state.pond.spot = b.spot;
    if (b.bait) state.pond.bait = b.bait;
    go('farm/pond');
    const where = b.spot ? SPOTS[b.spot].name.toLowerCase() : null;
    if (f.spots && !b.spot) return toast(`${f.name} : ${f.hint.toLowerCase()}. ${G.spotLock(f.spots[0])}`, ['item', id]);
    toast(
        `${f.name} : ${f.hint.toLowerCase()}${where ? ` · ${where}` : ''}${b.bait ? `, avec ${BAITS[b.bait].name.toLowerCase().replace(' (une ablette)', ' (ablette)')}` : ''}`,
        ['item', id],
    );
}

export function setupPond() {
    actions({
        fish: () => {
            G.fishAction($('#pond'));
            fishLoop();
        },
        pondSpot: (el, d) => G.setSpot(d.id),
        pondBait: (el, d) => G.setBait(d.id || null),
        pondFlies: el => G.craftFlies(el),
        pondCraftBait: (el, d) => G.craftBait(d.id, el),
        pondGo: (el, d) => {
            closeSheet();
            goFish(d.id);
        },
        pondMarcel: el => G.claimMarcel(el),
        pondRun: el => G.claimRun(el),
        pondContest: el => G.claimContest(el),
        pondBuyTrap: el => G.buyTrap(el),
        pondSetTrap: (el, d) => G.setTrap(+d.i, state.pond.spot, state.pond.bait === 'fly' ? null : state.pond.bait, el),
        pondHaul: (el, d) => G.haulTrap(+d.i, el),
        pondPullTrap: (el, d) => G.pullTrap(+d.i, el),
        pondHaulAll: el => G.haulAllTraps(el),
        pondRod: el => G.buyRod(el),
        // Vivier
        vivierOpenPick: (el, d) => openSheet('vivierPick', { i: +d.i }),
        vivierStock: (el, d) => {
            if (G.vivierStock(+d.i, d.id, el)) closeSheet('vivierPick');
        },
        vivierRemove: (el, d) => G.vivierRemove(+d.i, el),
        vivierHarvest: (el, d) => G.vivierHarvest(+d.i, el),
        vivierHarvestAll: el => G.vivierHarvestAll(el),
        vivierBuySlot: el => G.vivierBuySlot(el),
        vivierBuyAerator: el => G.vivierBuyAerator(el),
        // Mer
        setNetZone: (el, d) => G.setNetZone(d.z),
        buyNetUp: (el, d) => G.buyNetUp(d.id, el),
        castNet: el => G.castNet(el),
        haulNet: el => G.haulNet(el),
    });
    // toucher l'étang pendant la pêche, c'est ferrer
    const down = e => {
        if (e.target.closest('#pond') && G.fishing.phase !== 'idle') {
            e.preventDefault();
            run('fish', null);
        }
    };
    byId('view-farm').addEventListener('pointerdown', down);
    byId('view-aside').addEventListener('pointerdown', down);
}
