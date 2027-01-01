// Atelier | Comptoir (1.17 · Salon 2.0 en 1.191) : le salon, le Percolateur auto + Recettes au doigt, et le bâtiment.
import { state } from '../../core/state.js';
import { now } from '../../core/clock.js';
import { fmt, formatDuration } from '../../core/format.js';
import { HERBIER, HERBS } from '../../data/herbier.js';
import { ITEMS } from '../../data/items.js';
import { MACHINES, RECIPES } from '../../data/machines.js';
import { toast } from '../../core/bus.js';
import { VILLAGERS } from '../../data/village.js';
import { AUTO_BREW, DECORS, DECOR_COST, DECOR_PATIENCE, DECOR_FX, SALON, FAVORITE, CARTE, SALON_DAILY_TIERS, FAV_MILESTONES, CLIENT_LINES } from '../../data/counter.js';
import { salonScene, SALON_SPOTS } from '../../art/village/salon.js';
import { sprite } from '../../art/index.js';
import { setView } from '../../core/view.js';
import { longPress } from '../longpress.js';
import { epicerieSvg } from '../../art/epicerie.js';
import { patisserieSvg } from '../../art/patisserie.js';
import * as G from '../../systems/index.js';
import { blocks, actions, esc, byId } from '../dom.js';
import { ico, art, qStar } from '../icons.js';
import { QUALITY } from '../../data/farm.js';
import { emptyGo, btn, bar, hint, segmented, section, hearts, costRow, timer } from '../kit.js';
import { defineView, defineLive, refresh, ui } from '../app.js';
import { openBrew } from '../brew.js';
import { openSheet, closeSheet, defineSheet } from '../sheets.js';
import { page, searchBox, queryOf, matchQ, noHit } from '../pager.js';
import { foldCard, foldWrap } from '../fold.js';
import { tableHtml, setupTableActions } from './table.js';

const tab = () => {
    if (ui.sel.counter === 'table') {
        ui.sel.counterTab = 'table';
        ui.sel.counter = '';
    }
    // depuis l'atlas de la carte blanche : droit aux tisanes de voyage
    if (ui.sel.counter === 'voyage') {
        ui.sel.counterTab = 'atelier';
        ui.sel.counterKind = 'voyage';
        ui.sel.counter = '';
    }
    return ui.sel.counterTab || 'salon';
};
const COIN = () => ico(['ui', 'coin']);

defineLive('seat', i => {
    const s = G.counterSeats()[i];
    return s ? Math.max(0, s.left / G.patienceMax()) : 0;
});
defineLive('abrew', () => G.autoBrewPct());

function closedCard() {
    const lock = state.level < MACHINES.counter.reqLvl;
    return `<div class="card island-closed">
        <div class="ic-art">${art('machine', 'counter')}</div>
        <div class="card-title">Le Comptoir</div>
        <p class="card-sub">${
            lock
                ? `Au niveau ${MACHINES.counter.reqLvl}, le comptoir s’ouvre au marché : thés et cafés préparés en file ou à la main, pour vos commandes, le train et les clients du village.`
                : 'Achetez le comptoir au marché : préparez thés et cafés au percolateur ou au doigt, et accueillez vos clients au salon.'
        }</p>
        ${lock ? '' : btn('Aller au marché', { act: 'go', data: { path: 'market/shop' }, kind: 'gold', wide: true, icon: ['ui', 'coin'] })}
    </div>`;
}

// 1.63.2 : le meilleur rang en stock (0 normal à 4 diamant) : c'est celui qui part d'abord chez un client
const stockQ = id => {
    const q = state.quality[id] || {};
    return q.d > 0 ? 4 : q.p > 0 ? 3 : q.g > 0 ? 2 : q.s > 0 ? 1 : 0;
};

// ---------------- le salon ----------------
// 1.208 : chaque façon de servir porte son prix
const serveLbl = (label, price) => `<span class="cs-lbl">${label}<b>${fmt(price)}${COIN()}</b></span>`;
const CATEGORY = { tea: 'un thé', coffee: 'un café', other: 'une tisane ou un lait' };
// la phrase du client : toujours la même tant qu'il est assis
function clientLine(s, fav) {
    const kind = s.left / G.patienceMax() < 0.25 ? 'late' : fav ? 'fav' : s.treat ? 'treat' : 'plain';
    const list = CLIENT_LINES[kind];
    const seed = [...(s.vid + s.drink)].reduce((a, c) => a + c.charCodeAt(0), 0);
    return list[seed % list.length];
}
function seatCard(s, i) {
    const v = VILLAGERS[s.drink && s.vid];
    const have = G.counterDrinkHave(s.drink);
    const cook = G.canCook(s.drink);
    const rest = G.counterCooldown();
    const eta = have ? null : G.autoBrewEta(s.drink);
    const full = G.ensureCounter().queue.length >= G.autoBrewSlots();
    const fav = G.counterFavorite(s.vid) === s.drink;
    const thBoost = G.themeBoostsDrink(s.drink);
    const treatHave = G.seatTreatHave(s);
    const sq = have ? stockQ(s.drink) : 0;
    const priceStock = G.counterQuote(s, { tier: sq, hand: false, withTreat: false });
    const priceFormula = treatHave ? G.counterQuote(s, { tier: sq, hand: false, withTreat: true }) : 0;
    const priceHand = G.counterQuote(s, { tier: 2, hand: true, withTreat: !!treatHave });
    const treatRow = s.treat
        ? `<div class="cs-treat">${s.treat === 'confiserie' ? ico(['ui', 'confiserie']) : ico(['item', s.treat])}<span><b>Pause gourmande</b> : ${
              s.treat === 'confiserie' ? 'une boîte de Confiserie' : ITEMS[s.treat].name
          } ${treatHave ? `<em class="ok">en stock</em>` : '<em>si vous en avez</em>'}</span></div>`
        : '';
    // sans stock : la boisson s'infuse d'ici, et le bouton montre l'attente
    const brewBtn = have
        ? ''
        : eta !== null
          ? btn(`<span class="cs-lbl">En infusion<b>${timer(now() + eta * 1000)}</b></span>`, { act: 'autoBrew', data: { id: s.drink }, size: 'sm', disabled: true })
          : cook
            ? btn(`<span class="cs-lbl">Infuser<b>${full ? 'file pleine' : formatDuration(G.autoBrewTime(s.drink))}</b></span>`, { act: 'autoBrew', data: { id: s.drink }, kind: 'green', size: 'sm', disabled: full })
            : '';
    return `<div class="cseat${s.treat ? ' gourmand' : ''}">
        <div class="avatar sm">${art('villager', s.vid)}</div>
        <div class="card-main">
            <div class="cs-name"><b>${v.name}</b>${hearts(G.heartsOf(s.vid))}</div>
            <div class="cs-say">« ${clientLine(s, fav)} »</div>
            <div class="cs-order">${ico(['item', s.drink])}<span>${ITEMS[s.drink].name}</span>${have ? `<small>×${have}${sq ? ` ${qStar(sq)}` : ''}</small>` : ''}</div>
            ${fav || thBoost || G.counterSpice() ? `<div class="cs-tags">${fav ? `<span class="chip">${ico(['ui', 'heart'])}Sa préférée</span>` : ''}${thBoost ? '<span class="chip ok">Thème du jour</span>' : ''}${G.counterSpice() ? '<span class="chip">Assaisonné</span>' : ''}</div>` : ''}
            ${treatRow}
            ${bar(0, 'thin cs-pat', `seat:${i}`)}
            <div class="cs-acts">
                ${have && treatHave ? btn(serveLbl('Formule', priceFormula), { act: 'seatTreat', data: { i }, kind: 'gold', size: 'sm' }) : ''}
                ${have ? btn(serveLbl('Du stock', priceStock), { act: 'seatStock', data: { i }, kind: treatHave ? '' : 'green', size: 'sm' }) : ''}
                ${brewBtn}
                ${cook ? btn(rest ? `<span class="cs-lbl">À la main<b>${timer(now() + rest)}</b></span>` : serveLbl('À la main', priceHand), { act: 'seatBrew', data: { id: s.drink, vid: s.vid }, kind: have ? '' : 'gold', size: 'sm', disabled: !!rest }) : ''}
                ${btn('', { act: 'seatAway', data: { i }, size: 'sm', icon: ['ui', 'cross'], kind: 'ghost', title: 'Renvoyer' })}
            </div>
            ${have || cook || eta !== null ? '' : `<button class="cs-miss" data-act="needs" data-id="${s.drink}"><span><b>Manque :</b> ${G.missingFor(s.drink).join(', ')}</span><em>Voir ›</em></button>`}
        </div></div>`;
}
// 1.265 : la salle, avec les clients assis ; on en touche un pour voir sa commande
const portrait = vid => sprite('villager', vid).replace(/^<svg[^>]*>|<\/svg>$/g, '');
function pickedSeat(seats) {
    if (!seats.length) return -1;
    const k = seats.findIndex(s => s.vid === ui.sel.salonSeat);
    if (k >= 0) return k;
    // le suivant : d'abord un client qu'on peut servir tout de suite
    const n = Math.max(0, seats.findIndex(s => G.counterDrinkHave(s.drink) > 0));
    ui.sel.salonSeat = seats[n].vid;
    return n;
}
function roomHtml(seats, picked) {
    const C = G.ensureCounter();
    const guests = [];
    seats.forEach(s => (guests[s.pos] = portrait(s.vid)));
    const hits = seats
        .map((s, i) => {
            const [cx, y] = SALON_SPOTS[s.pos] || SALON_SPOTS[0];
            const ready = G.counterDrinkHave(s.drink) > 0;
            const brewing = !ready && G.autoBrewEta(s.drink) !== null;
            return `<button class="sal-hit${i === picked ? ' on' : ''}" data-act="salonSeat" data-i="${i}" data-v="${s.vid}" aria-pressed="${i === picked}" aria-label="${VILLAGERS[s.vid].name} : ${ITEMS[s.drink].name}" style="left:${((cx - 17) / 3.2).toFixed(2)}%;top:${((y - 70) / 1.8).toFixed(2)}%"><span class="sal-bub${ready ? ' ready' : brewing ? ' brew' : ''}">${ico(['item', s.drink])}${ready ? `<em>${ico(['ui', 'check'])}</em>` : brewing ? `<em>${ico(['ui', 'clock'])}</em>` : ''}</span>${bar(0, 'thin sal-pat', `seat:${i}`)}</button>`;
        })
        .join('');
    return `<div class="salon-art sal-room">${salonScene(C.lvl, C.decor, { seats: G.salonDef().seats, guests })}${hits}</div>`;
}
// 1.118 : la carte du salon · 1.191 : 4 à 6 boissons + bouton Infuser la carte
const fansOf = id => Object.keys(FAVORITE).filter(v => FAVORITE[v] === id && (G.ensureCounter().favs || {})[v]);
function carteHtml() {
    const carte = G.counterCarte();
    const maxC = G.carteMax();
    const cells = carte
        .map(id => {
            const fans = fansOf(id);
            return `<button class="carte-item" data-act="carteToggle" data-id="${id}" aria-label="Retirer ${ITEMS[id].name} de la carte">${ico(['item', id], 'ico big')}<b>${ITEMS[id].name}</b><small>×${state.inventory[id] || 0}${fans.length ? ` · ${ico(['ui', 'heart'])} ${fans.length}` : ''}</small></button>`;
        })
        .join('');
    const canInfuseCarte = carte.length > 0 && G.ensureCounter().queue.length < G.autoBrewSlots() && carte.some(id => G.canCook(id));
    return `<div class="card carte-card"><div class="cut-row"><div><div class="card-title">La carte du salon · ${carte.length}/${maxC}</div><div class="card-sub">${
        carte.length ? `Les clients y commandent surtout, et la paient ${Math.round(CARTE.pay * 100)} % plus cher.` : `Choisissez jusqu’à ${maxC} boissons : les clients les commanderont surtout, et les habitués viendront pour leur préférée.`
    }</div></div><div class="actions">${canInfuseCarte ? btn('Infuser la carte', { act: 'autoBrewCarte', kind: 'green', size: 'sm', icon: ['ui', 'loop'] }) : ''}${btn(carte.length ? 'Changer' : 'Composer', { act: 'open', data: { sheet: 'carte' }, size: 'sm' })}</div></div>${carte.length ? `<div class="carte-items">${cells}</div>` : ''}</div>`;
}
// 1.189 : assaisonnement du comptoir avec une création d'Épicerie fine (5 services parfumés)
function spiceHtml() {
    if (!G.epicerieOpen() && !G.counterSpice()) return '';
    const sp = G.counterSpice();
    const ep = sp ? G.epicerieOf(sp.eid) : null;
    const pct = sp ? Math.round(G.counterSpiceBonus(sp) * 100) : 0;
    const hasStock = G.myEpiceries().some(c => G.epicerieStock(c.id) > 0);
    return `<div class="card carte-card"><div class="cut-row"><div class="card-head" style="margin:0">${
        ep ? `<span class="pc-art" style="width:40px;height:40px">${epicerieSvg(ep, 'sm')}</span>` : ico(['ui', 'epicerie'], 'ico big')
    }<div class="card-main"><div class="card-title">${
        sp ? `Assaisonnement : ${esc(sp.name)}` : 'Assaisonnement d’Épicerie fine'
    }</div><div class="card-sub">${
        sp
            ? `${sp.left} service${sp.left > 1 ? 's' : ''} restant${sp.left > 1 ? 's' : ''} · +${pct} % de paiement et +2 d’amitié par client`
            : 'Posez un pot d’Épicerie fine sur le comptoir : 5 services parfumés (+25 % à +40 % de paiement et +2 d’amitié).'
    }</div></div></div>${btn(sp ? 'Changer' : 'Poser un pot', { act: 'open', data: { sheet: 'counterSpice' }, size: 'sm', kind: sp ? '' : 'gold', disabled: !hasStock })}</div></div>`;
}
defineSheet('counterSpice', {
    title: 'Assaisonner le comptoir',
    render() {
        const list = G.myEpiceries()
            .filter(c => G.epicerieStock(c.id) > 0)
            .sort((a, b) => (b.stars || 1) - (a.stars || 1) || (b.cuvee ? 1 : 0) - (a.cuvee ? 1 : 0) || (b.value || 0) - (a.value || 0));
        if (!list.length)
            return emptyGo('Aucun pot d’Épicerie fine en stock.', 'Composer un bocal', 'machines/epicerie#make');
        return `${hint('Consomme 1 unité de votre stock pour parfumer les 5 prochains clients servis au salon (+25 % à +40 % paiement et +2 amitié).')}<div class="pick-grid">${list
            .map(c => {
                const pct = Math.round((0.2 + 0.05 * (c.stars || 1) + (c.cuvee ? 0.05 : 0)) * 100);
                return `<button class="pick-cell" data-act="setCounterSpice" data-id="${c.id}"><span class="pc-art">${epicerieSvg(c, 'sm')}</span><b>${esc(c.name)}</b><small>×${G.epicerieStock(c.id)} · +${pct} %${c.cuvee ? ' · Cuvée' : ''}</small></button>`;
            })
            .join('')}</div>`;
    },
});
defineSheet('carte', {
    title: 'La carte du salon',
    render() {
        const carte = G.counterCarte();
        const maxC = G.carteMax();
        const all = G.counterRecipes()
            .filter(r => G.recipeUnlocked(r.id))
            .map(r => r.id)
            .sort((a, b) => carte.includes(b) - carte.includes(a) || fansOf(b).length - fansOf(a).length || (state.inventory[b] || 0) - (state.inventory[a] || 0) || ITEMS[a].name.localeCompare(ITEMS[b].name, 'fr'));
        const pg = page('carte', all, 15, { foot: true });
        return `${hint(`Touchez une boisson pour l’ajouter à la carte ou l’en retirer (${maxC} au plus). Un ${ico(['ui', 'heart'])} : la boisson préférée d’un habitué que vous connaissez.`)}${pg.top}<div class="pick-grid">${pg.items
            .map(id => {
                const on = carte.includes(id),
                    fans = fansOf(id);
                return `<button class="pick-cell${on ? ' on' : ''}" data-act="carteToggle" data-id="${id}"${!on && carte.length >= maxC ? ' disabled' : ''}>${ico(['item', id], 'ico big')}<b>${ITEMS[id].name}</b><small>×${state.inventory[id] || 0}${fans.length ? ` · ♥ ${fans.map(v => VILLAGERS[v].name).join(', ')}` : ''}</small></button>`;
            })
            .join('')}</div>${pg.more}`;
    },
});
// 1.191 : bandeau Service du jour (3 paliers quotidiens)
function dailyTiersHtml() {
    const pts = G.salonServicePts();
    const maxPts = SALON_DAILY_TIERS[SALON_DAILY_TIERS.length - 1].pts;
    const tiers = SALON_DAILY_TIERS.map((t, idx) => {
        const claimed = G.salonDailyClaimed(idx);
        const ready = G.salonDailyClaimable(idx);
        const coins = Math.round(t.coins * G.salonStandingMult());
        const rew = `${fmt(coins)}${COIN()}${t.gift ? ' + 2 aromates' : ''}${t.renom ? ` + ${t.renom} de renom` : ''}`;
        return `<div class="sl-tier${claimed ? ' done' : ready ? ' ready' : ''}"><div><b>${t.pts} points · ${t.name}</b><small>${rew}</small></div>${
            claimed
                ? '<span class="chip ok">Reçu</span>'
                : btn(ready ? 'Réclamer' : `${pts}/${t.pts}`, { act: 'claimSalonDaily', data: { idx }, kind: ready ? 'gold' : '', size: 'sm', disabled: !ready })
        }</div>`;
    }).join('');
    return `<div class="sl-daily"><div class="sl-daily-head"><b>${pts} / ${maxPts} points</b><small>1 point par client, 2 avec une Pause gourmande</small></div>${bar(Math.min(1, pts / maxPts), 'thin good')}<small class="sl-tips">Pourboires du jour : ${G.ensureCounter().tips} / ${G.salonTipMax()}</small><div class="sl-tiers">${tiers}</div></div>`;
}
function patVitrineHtml() {
    if (!G.patisserieOpen()) return '';
    const shown = G.salonPatShowcase().filter(Boolean);
    const pct = Math.round((G.salonPatBonus() - 1) * 100);
    const thumbs = shown.length
        ? `<div class="pat-show-grid" style="margin-top:6px">${shown.map(c => `<div class="pat-show-slot on">${patisserieSvg(c, 'sm')}<b>${esc(c.name)}</b></div>`).join('')}</div>`
        : '';
    return `<div class="card carte-card"><div class="cut-row"><div class="card-head" style="margin:0">${ico(['ui', 'patisserie'], 'ico big')}<div class="card-main"><div class="card-title">Vitrine Haute Pâtisserie${pct ? ` <span class="chip ok">+${pct} %</span>` : ''}</div><div class="card-sub">${shown.length ? `${shown.length}/3 créations exposées · chaque Pause gourmande paie mieux du Salon` : 'Exposez jusqu’à 3 gâteaux depuis Atelier › Créations › Pâtisserie pour doper les Pauses gourmandes.'}</div></div></div>${btn('Gérer', { act: 'go', data: { path: 'machines/patisserie#vitrine' }, size: 'sm', kind: shown.length ? '' : 'gold' })}</div>${thumbs}</div>`;
}
function salonBlocks() {
    const C = G.ensureCounter(),
        th = G.salonTheme(),
        seats = G.counterSeats(),
        picked = pickedSeat(seats),
        servable = G.counterServableCount(),
        toBrew = G.counterToInfuse().length,
        outN = G.autoBrewOutCount(),
        left = G.dailyLeft();
    const quick = [
        servable > 1 ? btn(`Tout servir (${servable})`, { act: 'serveAll', kind: 'gold', size: 'sm', icon: ['ui', 'coin'] }) : '',
        toBrew > 1 ? btn(`Tout infuser (${toBrew})`, { act: 'infuseWanted', kind: 'green', size: 'sm', icon: ['ui', 'loop'] }) : '',
        outN > 0 && !(servable > 1 && toBrew > 1) ? btn(`Récupérer (${outN})`, { act: 'autoBrewCollect', kind: 'green', size: 'sm', icon: ['ui', 'basket'] }) : '',
    ].join('');
    const nobody =
        left > 0
            ? 'La salle est vide. Un client arrive bientôt.'
            : 'Le salon a fait le plein pour aujourd’hui. Les clients reviennent demain.';
    const max = SALON_DAILY_TIERS[SALON_DAILY_TIERS.length - 1].pts;
    return [
        ['room', roomHtml(seats, picked)],
        [
            'day',
            `<div class="card sal-day"><div class="card-main"><div class="sal-day-row">${ico(['ui', 'sparkle'])}<div><b>${th.name}</b><small>${th.txt}</small></div><span class="chip">${C.served} / ${G.salonDailyMax()} clients</span></div>${quick ? `<div class="actions sl-quick">${quick}</div>` : ''}</div></div>`,
        ],
        ['seat', picked >= 0 ? seatCard(seats[picked], picked) : `<div class="cseat empty"><span>${nobody}</span></div>`],
        ['daily', foldCard('slDaily', ['ui', 'trophy'], 'Service du jour', `${G.salonServicePts()} / ${max} points`, dailyTiersHtml(), G.salonDailyClaimableCount() > 0)],
        ['carte', foldWrap('slCarte', ['item', 'coffee'], 'La carte du salon', `${G.counterCarte().length} / ${G.carteMax()} boissons`, carteHtml())],
        ['spice', foldWrap('slSpice', ['ui', 'epicerie'], 'Assaisonnement', G.counterSpice() ? `${G.counterSpice().left} service${G.counterSpice().left > 1 ? 's' : ''}` : 'Aucun pot posé', spiceHtml())],
        ['vitrine', foldWrap('slVitrine', ['ui', 'patisserie'], 'Vitrine de pâtisserie', `${G.salonPatShowcase().filter(Boolean).length} / 3 gâteaux`, patVitrineHtml())],
        ['hint', hint('Touchez un client pour voir sa commande. Une boisson préparée à la main se paie ×1,75, avec un pourboire doublé.')],
    ];
}

// ---------------- l'atelier (Percolateur auto + Recettes au doigt) ----------------
function percolatorCard() {
    const C = G.ensureCounter();
    const slots = G.autoBrewSlots();
    const ready = Object.entries(C.out).filter(([, n]) => n > 0);
    const outN = G.autoBrewOutCount();
    const cells = Array.from({ length: slots }, (_, k) => {
        const job = C.queue[k];
        if (!job) return '<span class="mslot empty"></span>';
        if (k === 0) return `<span class="mslot now">${art('item', job.id)}${bar(G.autoBrewPct(), 'slot-bar', 'abrew')}</span>`;
        return `<button class="mslot can-cancel" data-act="autoBrewCancel" data-k="${k}" aria-label="Annuler">${art('item', job.id)}<b>×</b></button>`;
    }).join('');
    const status = C.queue.length
        ? `${ITEMS[C.queue[0].id].name} · encore ${timer(now() + G.autoBrewLeft() * 1000)}${C.queue.length > 1 ? ` · +${C.queue.length - 1} en file` : ''}`
        : 'File libre : appuyez sur « Infuser » sur n’importe quelle boisson pour remplir votre stock sans mini-jeu.';
    return `<div class="card sl-perc"><div class="card-main">
        <div class="card-title">${ico(['machine', 'counter'])}Percolateur automatique · ${C.queue.length}/${slots}</div>
        <div class="mslots">${cells}</div>
        <div class="card-sub">${status}</div>
        ${outN > 0 ? `<div class="actions">${btn(`Récupérer ${ready.map(([id, n]) => `${ico(['item', id])}×${n}`).join(' ')}`, { act: 'autoBrewCollect', kind: 'gold', size: 'sm', icon: ['ui', 'basket'] })}</div>` : ''}
    </div></div>`;
}
// 1.308 : les tisanes de voyage, pour les expéditions de la carte blanche ; elles ne se vendent pas et aucun client n'en demande
function voyageRows() {
    const H = G.herbier(),
        honey = state.inventory.honey || 0;
    // celles qu'on peut préparer d'abord
    const pg = page('voyage', G.teaList().sort((a, b) => G.teaCan(b) - G.teaCan(a) || (H.dry[b] || 0) - (H.dry[a] || 0)), 12, { foot: true });
    return `${pg.top}<div class="drows">${pg.items
        .map(id => {
            const h = HERBS[id],
                ok = G.teaCan(id),
                dry = H.dry[id] || 0,
                n = G.teaCount(id);
            return `<div class="srow drow trip${ok ? ' ok' : ' short'}">
                <span class="srow-art">${art('ui', 'bl_th_' + id)}${n ? `<em>×${n}</em>` : ''}</span>
                <div class="srow-main"><div class="sl-dhead"><b>${h.tea}</b></div>
                    <small><span class="${dry ? 'in' : 'miss'}">${ico(['ui', 'bl_h_' + id])}${Math.min(dry, 1)}/1</span><span class="${honey >= HERBIER.honey ? 'in' : 'miss'}">${ico(['item', 'honey'])}${Math.min(Math.floor(honey), HERBIER.honey)}/${HERBIER.honey}</span></small>
                    <small>${h.text[0].toUpperCase()}${h.text.slice(1)}${dry ? ` · ${dry} brin${dry > 1 ? 's' : ''}` : ''}</small></div>
                <div class="srow-btns">
                    ${btn('Infuser', { act: 'teaMake', data: { id }, kind: 'green', size: 'sm', disabled: !ok })}
                    ${btn('À la main', { act: 'teaHand', data: { id }, size: 'sm', disabled: !ok })}
                </div>
            </div>`;
        })
        .join('')}</div>${pg.more}`;
}
// 1.76 : des lignes compactes par pages de 15, un filtre « Prêtes » ouvert d'abord, les boissons attendues en tête
function atelierBlocks() {
    const all = G.counterRecipes();
    const ready = r => G.recipeUnlocked(r.id) && G.canCook(r.id);
    const waiting = {};
    G.counterSeats().forEach(s => (waiting[s.drink] = waiting[s.drink] || s.vid));
    const filters = [
        ['ready', 'Prêtes', all.filter(ready).length],
        ['all', 'Toutes', all.length],
        ['tea', 'Thés', all.filter(r => G.drinkCategory(r.id) === 'tea').length],
        ['coffee', 'Cafés', all.filter(r => G.drinkCategory(r.id) === 'coffee').length],
        ['other', 'Tisanes, laits', all.filter(r => G.drinkCategory(r.id) === 'other').length],
        ['voyage', 'Voyage', G.teaList().length],
    ];
    let kind = ui.sel.counterKind || (filters[0][2] ? 'ready' : 'all');
    if ((kind === 'ready' && !filters[0][2]) || (kind === 'voyage' && !G.teaList().length)) kind = 'all';
    const trip = kind === 'voyage';
    const q = queryOf('counterR');
    const qFull = G.ensureCounter().queue.length >= G.autoBrewSlots();
    const list = all
        .filter(r => (kind === 'all' ? true : kind === 'ready' ? ready(r) : G.drinkCategory(r.id) === kind))
        .filter(r => matchQ(q, ITEMS[r.id].name, ...Object.keys(r.ing).map(k => (ITEMS[k] ? ITEMS[k].name : k))))
        .sort((a, b) => !!waiting[b.id] - !!waiting[a.id] || (G.themeBoostsDrink(b.id) ? 1 : 0) - (G.themeBoostsDrink(a.id) ? 1 : 0) || G.recipeUnlocked(b.id) - G.recipeUnlocked(a.id) || ready(b) - ready(a) || a.lvl - b.lvl);
    const pg = page('counterR:' + kind, list, 12, { foot: true });
    const rows = pg.items
        .map(r => {
            const open = G.recipeUnlocked(r.id),
                ok = open && G.canCook(r.id),
                n = state.inventory[r.id] || 0,
                who = waiting[r.id],
                thBoost = G.themeBoostsDrink(r.id);
            if (!open)
                return `<div class="srow drow locked"><span class="srow-art">${art('item', r.id)}</span><div class="srow-main"><b>${ITEMS[r.id].name}</b><small>${ico(['ui', 'lock'])}${G.recipeLockText(r)}</small></div></div>`;
            const ings = Object.entries(r.ing)
                .map(
                    ([k, m]) =>
                        `<span class="${state.inventory[k] >= m ? 'in' : 'miss'}">${ico(['item', k])}${Math.min(state.inventory[k] || 0, m)}/${m}</span>`,
                )
                .join('');
            const pv = ok && state.genetics && state.genetics.bestFirst ? G.previewBatch(r.id) : null;
            const sq = n ? stockQ(r.id) : 0;
            return `<div class="srow drow${ok ? ' ok' : ' short'}${who ? ' wanted' : ''}">
                <span class="srow-art">${art('item', r.id)}${n ? `<em>×${n}</em>` : ''}</span>
                <div class="srow-main"><div class="sl-dhead"><b>${ITEMS[r.id].name}</b>${thBoost ? '<span class="chip ok">Thème</span>' : ''}</div>${who ? `<span class="want">${ico(['villager', who])}${VILLAGERS[who].name.split(' ').pop()} l’attend</span>` : ''}
                    <small>${ings}</small>
                    <small>${fmt(ITEMS[r.id].sell)}${COIN()} · ${formatDuration(G.autoBrewTime(r.id))}${pv && pv.q ? ` · au moins ${qStar(pv.q)}` : ''}${sq ? ` · stock ${QUALITY[sq].name}` : ''}</small></div>
                <div class="srow-btns">
                    ${ok ? btn('Infuser', { act: 'autoBrew', data: { id: r.id }, kind: 'green', size: 'sm', disabled: qFull }) : ''}
                    ${btn(ok ? 'À la main' : 'Il manque', who && ok ? { act: 'seatBrew', data: { id: r.id, vid: who }, kind: 'gold', size: 'sm' } : { act: 'brewStock', data: { id: r.id }, kind: '', size: 'sm' })}
                </div>
            </div>`;
        })
        .join('');
    return [
        ['perc', percolatorCard()],
        [
            'filters',
            `<div class="chips-row wrap">${filters
                .filter(f => f[2] || f[0] === kind)
                .map(([k, t, c]) => `<button class="pick-chip${kind === k ? ' on' : ''}" data-act="counterKind" data-f="${k}">${t}<small>${c}</small></button>`)
                .join('')}</div>`,
        ],
        ['search', all.length > 20 && !trip ? searchBox('counterR', 'Boisson ou ingrédient') : ''],
        ['list', trip ? voyageRows() : `${pg.top}<div class="drows">${rows || noHit('counterR', 'Aucune boisson ici.')}</div>${pg.more}`],
        [
            'hint',
            hint(
                trip
                    ? 'Une tisane se choisit avant de partir en expédition, et dure tout le voyage. Parfaite à la main, elle remplit deux tasses.'
                    : '« Infuser » prépare automatiquement en file (sans mini-jeu). « À la main » lance le mini-jeu : une belle qualité, et ×1,75 au salon. Restez appuyé sur « Infuser » pour remplir la file.',
            ),
        ],
    ];
}

// ---------------- le bâtiment ----------------
// 1.76 : le salon dessiné · 1.191 : effets actifs des décors & paliers réclamables du Carnet des préférées
const DECOR_ICON = { plant: 'decoPlant', lamp: 'decoLamp', rug: 'decoRug', garland: 'decoGarland', sign: 'decoSign' };
function batHtml() {
    const C = G.ensureCounter(),
        n = G.salonNext();
    const up = n
        ? `<div class="salon-up">${costRow(G.costParts(n.cost))}${btn(`Agrandir : ${n.seats} places`, { act: 'upSalon', kind: 'green', size: 'sm', disabled: !G.salonCanUp() })}</div>`
        : '';
    const lvLine = (k, tag) =>
        `<div class="hlvl${k <= C.lvl ? ' on' : ''}"><b>${k + 1}</b><span>${tag}${SALON[k].seats} places · ${AUTO_BREW_SLOTS(k)} infuseurs${k >= 2 ? ' · carte à 6' : ''}</span>${k <= C.lvl ? ico(['ui', 'check']) : ''}</div>`;
    const levels = lvLine(C.lvl, '') + (n ? lvLine(C.lvl + 1, 'Ensuite : ') : '');
    const decors = Object.entries(DECORS)
        .map(([k, name]) => {
            const own = !!C.decor[k];
            return `<div class="deco-card${own ? ' own' : ''}"><span class="dc-art">${art('ui', DECOR_ICON[k])}</span><b>${name}</b><small>${DECOR_FX[k] ? DECOR_FX[k].label : ''}</small>${
                own
                    ? `<span class="chip ok">${ico(['ui', 'check'])}posé</span>`
                    : btn(`${fmt(DECOR_COST[k])}${COIN()}`, {
                          act: 'buyDecor',
                          data: { id: k },
                          kind: state.money >= DECOR_COST[k] ? 'gold' : '',
                          size: 'sm',
                          disabled: state.money < DECOR_COST[k],
                      })
            }</div>`;
        })
        .join('');
    const favs = C.favs || {};
    const fav = Object.keys(FAVORITE)
        .filter(v => VILLAGERS[v])
        .map(
            v =>
                `<div class="fav-cell"><span class="fav${favs[v] ? ' on' : ''}"><i>${art('villager', v)}</i>${favs[v] ? `<em>${art('item', FAVORITE[v])}</em>` : '<em class="q">?</em>'}</span><b>${VILLAGERS[v].name.split(' ').pop()}</b><small>${favs[v] ? ITEMS[FAVORITE[v]].name : CATEGORY[G.drinkCategory(FAVORITE[v])]}</small></div>`,
        )
        .join('');
    const nf = G.favDiscoveredCount();
    // les paliers à réclamer et le prochain ; les autres sont comptés
    const open = FAV_MILESTONES.filter(m => !G.favMilestoneClaimed(m.n));
    const shown = open.filter((m, k) => k === 0 || G.favMilestoneClaimable(m.n) || G.favMilestoneClaimable(open[k - 1].n));
    const later = open.length - shown.length;
    const milestones = shown.map(m => {
        const ready = G.favMilestoneClaimable(m.n);
        const rew = `${fmt(m.coins)}${COIN()} · +${m.renom} de renom${m.ruban ? ' · +1 Ruban de Prestige' : ''}`;
        return `<div class="fm-ms${ready ? ' ready' : ''}"><div><b>${m.n} préférées · ${m.name}</b><small>${rew}</small></div>${
            btn(ready ? 'Réclamer' : `${nf}/${m.n}`, { act: 'claimFavMs', data: { n: m.n }, kind: ready ? 'gold' : '', size: 'sm', disabled: !ready })
        }</div>`;
    }).join('');
    return `<div class="salon-art">${salonScene(C.lvl, C.decor, { seats: G.salonDef().seats })}</div>
        <div class="card salon-lv"><div class="card-title">Salon niveau ${C.lvl + 1} · standing ×${G.salonStandingMult().toFixed(2).replace('.', ',')}</div>
        <div class="hlevels">${levels}</div>${up}</div>
        ${section('Décors et ambiance', `<small>${G.decorCount()} / ${Object.keys(DECORS).length}</small>`)}
        <div class="card-sub sal-note">Chacun rend aussi les clients ${Math.round(DECOR_PATIENCE * 100)} % plus patients.</div>
        <div class="deco-grid">${decors}</div>
        ${section('Le carnet du salon')}
        <div class="card salon-book"><div class="tiles">${[
            [fmt(C.total || 0), 'clients servis'],
            [fmt(C.bestStreak || 0), 'meilleure série parfaite'],
            [fmt(state.stats.perfectDrinks || 0), 'boissons parfaites'],
        ]
            .map(([v, l]) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`)
            .join('')}</div>
        <div class="card-sub">Boissons préférées découvertes : ${nf} / ${Object.keys(FAVORITE).length}. ${open.length ? 'Servez à chacun sa préférée pour atteindre le palier suivant.' : 'Tous les paliers sont réclamés.'}</div>
        ${milestones ? `<div class="fm-ms-list">${milestones}</div>` : ''}${later ? `<div class="card-sub">Encore ${later} palier${later > 1 ? 's' : ''} ensuite.</div>` : ''}</div>
        ${foldCard('slFavs', ['ui', 'heart'], 'Les goûts de chacun', `${nf} / ${Object.keys(FAVORITE).length} découverts`, `<div class="fav-grid">${fav}</div>`)}`;
}
const AUTO_BREW_SLOTS = k => AUTO_BREW.baseSlots + k;

function renderCounter(el) {
    if (!G.counterOwned()) return blocks(el, [['closed', closedCard()]]);
    const t = tab();
    setView({ salon: t === 'salon' });
    const salonDot = G.counterSeats().length + G.salonDailyClaimableCount();
    const tableDot = G.tableWaiting();
    const recDot = G.autoBrewOutCount();
    const batDot = G.favMilestoneClaimableCount();
    blocks(el, [
        [
            'seg',
            segmented(
                [
                    ['salon', 'Salon', ['ui', 'heart'], salonDot],
                    ['table', 'Table', ['ui', 'tableHotes'], tableDot],
                    ['atelier', 'Recettes', ['machine', 'counter'], recDot],
                    ['bat', 'Bâtiment', ['ui', 'gear'], batDot],
                ],
                t,
                'counterTab',
            ),
        ],
        ...(t === 'atelier' ? atelierBlocks() : t === 'salon' ? salonBlocks() : [['body', t === 'table' ? tableHtml() : batHtml()]]),
    ]);
}
defineView('machines/counter', renderCounter);

export function setupCounter() {
    setupTableActions();
    // 1.265 : rester appuyé sur « Infuser » remplit la file de cette boisson
    longPress(byId('view-machines') || document.body, '[data-act="autoBrew"]:not([disabled])', el => {
        if (G.autoBrewFill(el.dataset.id, el)) refresh();
    });
    actions({
        counterTab: (el, d) => {
            ui.sel.counterTab = d.v;
            if (d.v === 'bat') G.tip('salonBook');
        },
        counterKind: (el, d) => (ui.sel.counterKind = d.f),
        brewStock: (el, d) => {
            if (!G.recipeUnlocked(d.id)) return toast(G.recipeLockText(RECIPES[d.id]), ['ui', 'lock']);
            if (!G.canCook(d.id)) return openSheet('needs', { id: d.id });
            openBrew(d.id, null);
        },
        teaMake: (el, d) => {
            if (G.teaMake(d.id)) toast(`${HERBS[d.id].tea} : une tasse de prête`, ['ui', 'bl_th_' + d.id]);
        },
        teaHand: (el, d) => {
            const h = HERBS[d.id];
            if (!G.teaCan(d.id)) return;
            openBrew(d.id, null, {
                name: h.tea,
                icon: ['ui', 'bl_th_' + d.id],
                st: h.st,
                says: n => (n === 3 ? 'De quoi remplir deux tasses.' : 'Une tasse. Parfaite, elle en remplit deux.'),
                done: n => G.teaMake(d.id, n),
            });
        },
        autoBrew: (el, d) => G.autoBrewQueue(d.id, el),
        autoBrewCancel: (el, d) => G.autoBrewCancel(+d.k),
        autoBrewCollect: el => G.autoBrewCollect(el),
        autoBrewCarte: el => G.autoBrewCarte(el),
        seatBrew: (el, d) => (G.canCook(d.id) ? openBrew(d.id, d.vid) : openSheet('needs', { id: d.id })),
        seatStock: (el, d) => G.counterServe(+d.i, el, false),
        seatTreat: (el, d) => G.counterServe(+d.i, el, true),
        salonSeat: (el, d) => (ui.sel.salonSeat = d.v),
        infuseWanted: el => G.counterInfuseWanted(el),
        serveAll: el => G.counterServeAll(el),
        seatAway: (el, d) => G.counterSendAway(+d.i),
        claimSalonDaily: (el, d) => G.claimSalonDaily(+d.idx, el),
        claimFavMs: (el, d) => G.claimFavMilestone(+d.n, el),
        upSalon: () => G.upgradeSalon(),
        buyDecor: (el, d) => G.buyDecor(d.id),
        carteToggle: (el, d) => G.toggleCarte(d.id),
        setCounterSpice: (el, d) => G.setCounterSpice(d.id) && closeSheet('counterSpice'),
    });
}
