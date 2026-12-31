// Village | Commandes : fête de saison, tableau des commandes, acheteur pressé, train, montgolfière, cargo.
import { lieuLa } from '../../core/ferme.js';
import { campingCard } from './camping.js';
import { maisonCard } from './maison.js';
import { feteCard } from './fete.js';
import { state, scaleLvl } from '../../core/state.js';
import { now } from '../../core/clock.js';
import { fmt, qtyName } from '../../core/format.js';
import { EVENTS } from '../../data/world.js';
import { VILLAGERS } from '../../data/village.js';
import * as G from '../../systems/index.js';
import { PLANT_TRAITS } from '../../data/genetics.js';
import { blocks, actions, esc } from '../dom.js';
import { ITEMS } from '../../data/items.js';
import { ORDER_STREAK } from '../../data/commerce.js';
import { ico, art, artImg, SPR, qStar } from '../icons.js';
import { btn, bar, timer, tip15, segmented } from '../kit.js';
import { defineView, ui, go } from '../app.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { itemLine, rewardHtml, orderItemIco } from './common.js';
import { confirmTap } from '../confirm.js';
import { toggleFold } from '../fold.js';
import { defiCard } from './defis.js';
import { rareCard, holidayCard, contractCard, farmSeasonCard, neighborsBody } from './village.js';
import { HOLIDAYS } from '../../data/world.js';
import { RARE_EVENTS } from '../../data/surprises.js';
import { perfumeSvg } from '../../art/perfume.js';
import { beerSvg } from '../../art/abbey.js';
import { fromageSvg } from '../../art/fromagerie.js';
import { epicerieSvg } from '../../art/epicerie.js';
import { confSvg } from '../../art/confiserie.js';
import { patisserieSvg } from '../../art/patisserie.js';
import { domWineSvg } from '../../art/domwine.js';
import { genWrap } from '../genlook.js';

// ---------------- la fête de saison ----------------
function eventCard() {
    G.clampAllQuality();
    const e = state.event;
    if (!e || e.ended) {
        const n = G.nextFete(),
            next = n.season;
        const until = Math.round((now() + n.secs * 1000) / 10000) * 10000;
        return `<div class="card event-card idle" title="${EVENTS[next.id].effect}"><div class="card-ico">${ico(G.eventIcon(next.id), 'ico')}</div><div class="card-main"><div class="card-title">${EVENTS[next.id].name}</div><div class="card-sub">Prochaine fête dans <b>${timer(until)}</b></div></div></div>`;
    }
    const ev = EVENTS[e.season];
    const allClaimed = e.goals.every(x => x.claimed);
    const endUntil = Math.round((now() + G.eventEndsIn() * 1000) / 10000) * 10000;
    return `<div class="card event-card live">
        <div class="card-head">${ico(G.eventIcon(e.season), 'ico big')}<div class="card-main"><div class="card-title">${ev.name}</div><div class="card-sub">${ev.effect}</div></div>
            <span class="timer-pill">${ico(['ui', 'clock'])}${timer(endUntil)}</span></div>
        <div class="goals">${e.goals
            .map((x, k) => {
                const done = x.prog >= x.target;
                const can = G.goalCanGive(x);
                const side = x.claimed
                    ? ico(['ui', 'check'])
                    : done
                      ? btn('Réclamer', { act: 'claimGoal', data: { k }, kind: 'gold', size: 'sm' })
                      : x.type === 'deliver' || x.type === 'gold'
                        ? btn('Apporter', { act: 'giveGoal', data: { k }, kind: can ? 'green' : '', size: 'sm', disabled: !can })
                        : '';
                return `<div class="goal-row${x.claimed ? ' claimed' : ''}">${ico(G.goalIcon(x), 'ico big')}
                <div class="card-main"><div class="goal-t">${G.goalText(x)}</div>${bar(x.prog / x.target)}<div class="card-sub">${fmt(x.prog)} / ${fmt(x.target)}</div></div>${side}</div>`;
            })
            .join('')}</div>
        ${e.rewarded ? '<div class="card-sub center">Trophée remporté, bravo !</div>' : btn('Remporter le trophée', { act: 'claimEvent', kind: allClaimed ? 'gold' : '', wide: true, icon: ['ui', 'trophy'], disabled: !allClaimed })}
    </div>`;
}

// ---------------- le tableau des commandes ----------------
function boardHtml() {
    G.ensureQuests();
    const qs = state.quests;
    const tickets = qs
        .map((q, i) => {
            if (!G.isOpen(q)) return `<div class="ticket empty">${ico(['ui', 'clock'])}${timer(q.wait)}</div>`;
            const ready = G.checkQuestReady(q);
            return `<button class="ticket${ready ? ' ready' : ''}${q.pinned ? ' pinned' : ''}${q.goldOrder ? ' gold-order' : ''}" data-act="open" data-sheet="order" data-i="${i}" data-anchor="order:${i}">${q.pinned ? `<i class="t-pin">${artImg('ui', 'pin')}</i>` : ''}${q.goldOrder ? `<i class="t-gold" title="Commande dorée">${artImg('ui', 'star')}</i>` : ''}
                <span class="t-who">${artImg('villager', q.vid)}</span>
                <span class="t-items">${q.items.map(x => `<span class="${G.itemHave(x) >= x.qty ? 'ok' : ''}">${ico(orderItemIco(x))}${x.q ? qStar(x.q) : ''}<b>${x.qty}</b></span>`).join('')}</span>
                <span class="t-rew">${fmt(q.gold)}${ico(['ui', 'coin'])}${q.mat ? ico(['item', q.mat]) : ''}</span>
            </button>`;
        })
        .join('');
    // 1.136 : tout livrer d'un coup dès que deux commandes sont prêtes
    const n = G.questsReady();
    const all = n > 1 ? btn(`Tout livrer · ${n} commandes`, { act: 'deliverAll', kind: 'green', wide: true, cls: 'deliver-all' }) : '';
    return `<div class="order-board">${tickets}</div>${all}`;
}

defineSheet('order', {
    title: o => {
        const q = state.quests[o.i];
        return G.isOpen(q) ? `${q.goldOrder ? 'Commande dorée · ' : 'Commande de '}${VILLAGERS[q.vid].name}` : 'Commande livrée';
    },
    render: o => detail(+o.i) || '<p class="empty">Cette commande n’est plus au tableau.</p>',
});

function detail(i) {
    const q = state.quests[i];
    if (!G.isOpen(q)) return null;
    const v = VILLAGERS[q.vid];
    const ok = G.checkQuestReady(q);
    return `<div class="card order-detail${q.goldOrder ? ' gold-detail' : ''}">
        <div class="card-head"><div class="avatar sm">${artImg('villager', q.vid)}</div><div class="card-main"><div class="card-title">${v.name}${q.goldOrder ? ' <span class="gold-pill">Commande dorée</span>' : ''}</div><div class="card-sub">${q.goldOrder ? 'Qualité exigée · prime +45 % pièces, +35 % d’expérience et +1 amitié' : v.role}</div></div></div>
        <div class="olines">${q.items.map(x => itemLine(x, G.itemHave(x))).join('')}</div>
        <div class="od-foot">${rewardHtml(q.gold, q.xp, q.mat ? [q.mat] : [])}</div>
        <div class="row-btns">${btn(q.pinned ? 'Détacher' : 'Épingler', { act: 'pin', data: { i }, size: 'sm', icon: ['ui', 'pin'], cls: q.pinned ? 'on' : '' })}${!ok && G.canPlanOrder('quest', i) ? btn('Planifier', { act: 'planOrder', data: { kind: 'quest', ref: i }, size: 'sm', kind: 'gold', icon: ['ui', 'loop'] }) : ''}${btn('Jeter', { act: 'trash', data: { i }, size: 'sm', icon: ['ui', 'shovel'] })}${btn('Livrer', { act: 'deliver', data: { i }, kind: ok ? 'green' : '', disabled: !ok, anchor: 'deliver' })}</div>
    </div>`;
}

function express() {
    const inc = state.incident;
    if (!inc || inc.type !== 'express') return null;
    const ok = G.hasAll(inc.items);
    return `<div class="card express-card">
        <div class="card-head">${ico(['ui', 'express'], 'ico big')}<div class="card-main"><div class="card-title">Acheteur pressé · prix triple</div><div class="card-sub">Il repart dans ${timer(inc.until, 'b')}</div></div></div>
        <div class="olines">${inc.items.map(x => itemLine(x)).join('')}</div>
        <div class="od-foot">${rewardHtml(inc.gold, inc.xp)}${btn('Livrer', { act: 'express', kind: ok ? 'green' : '', disabled: !ok })}</div>
    </div>`;
}

// ---------------- la commande du chef : un goût précis (station de recherche) ----------------
export function chefCard() {
    const c = state.genetics && state.genetics.chef;
    if (!c || !c.base || !G.plantLabOpen()) return null;
    const need = Object.entries(c.need)
        .map(([k, n]) => {
            const t = PLANT_TRAITS.find(x => x.id === k);
            return `<span class="chip">${ico(t.icon)}${t.name.toLowerCase()} ${n}</span>`;
        })
        .join('');
    const ok = G.varieties().filter(v => G.chefMatches(v));
    const ready = ok.find(v => (state.genetics.stock[v.id] || 0) >= c.qty);
    return `<div class="card express-card chef-card">
        <div class="card-head">${ico(['villager', 'gaston'], 'ico big')}<div class="card-main"><div class="card-title">Le chef cherche un goût</div>
        <div class="card-sub">${qtyName(c.qty, ITEMS[c.base].name)} d’une variété qui a au moins :</div></div><span class="timer-pill">${ico(['ui', 'clock'])}${timer(c.until)}</span></div>
        <div class="lab-ranges">${need}</div>
        <p class="card-sub">${ready ? `« ${esc(G.varName(ready))} » convient, et vous en avez assez.` : ok.length ? `« ${esc(G.varName(ok[0]))} » convient : récoltez-en ${c.qty}.` : 'Aucune de vos variétés ne convient encore : croisez au labo !'}</p>
        <div class="od-foot">${rewardHtml(c.gold, Math.floor(150 + scaleLvl() * 8))}${
            ready || (state.genetics.goal && state.genetics.goal.from === 'chef')
                ? ''
                : btn('Viser ce goût', { act: 'aimGoal', data: { from: 'chef' }, size: 'sm', icon: ['ui', 'flowers'] })
        }${btn('Livrer', { act: 'chef', data: { id: ready ? ready.id : '' }, kind: ready ? 'green' : '', disabled: !ready })}</div>
    </div>`;
}

// ---------------- le train ----------------
const WAGON_COLORS = ['#8b5a2b', '#3f8f2e', '#3f6fb5'];
function train() {
    const t = state.truck;
    if (!G.trainOpen())
        return `<div class="card locked">${ico(['ui', 'trainIcon'], 'ico big')}<div class="card-main"><div class="card-title">Train de marchandises</div><div class="card-sub">Rénovez la gare du village (volet Village) pour qu’il s’arrête à la ferme.</div></div></div>`;
    if (t.status !== 'here')
        return `<div class="card away">${ico(['ui', 'trainIcon'], 'ico big')}<div class="card-main"><div class="card-title">Train de marchandises</div><div class="card-sub">Prochain passage dans ${timer(t.arriveAt, 'b')}</div></div></div>`;
    const wagons = t.slots
        .map((sl, k) => {
            const isSpec = !!(sl.pk || sl.pf || sl.cf || sl.br || sl.ep || sl.pt || sl.dw);
            const have = sl.pk
                    ? G.pkHave(sl.pk)
                    : sl.pf
                      ? G.pfHave(sl.pf)
                      : sl.cf
                        ? G.cfHave(sl.cf)
                        : sl.br
                          ? G.brHave(sl.br)
                          : sl.ep
                            ? G.epHave(sl.ep)
                            : sl.pt
                              ? G.ptHave(sl.pt)
                              : sl.dw
                                ? G.dwHave(sl.dw)
                                : state.inventory[sl.id] || 0,
                ok = have >= sl.qty;
            // 1.104.1 : paquets ; 1.146 : parfums ; 1.183 : confiseries & brasserie ; 1.189 : épicerie ; 1.200 : pâtisserie & vins du domaine
            const goBtn = sl.pk
                ? `<button class="wagon-load go" data-act="pkGoShelf" aria-label="${esc(G.pkReqTxt(sl.pk))}">${ico(['ui', 'maison'])}<b>×${sl.qty}</b>${G.pkReqTag(sl.pk) ? `<i class="wagon-tag">${esc(G.pkReqTag(sl.pk))}</i>` : ''}</button>`
                : sl.pf
                  ? `<button class="wagon-load go" data-act="pfGoAtelier" aria-label="${esc(G.pfReqTxt(sl.pf))}">${ico(['ui', 'perfume'])}<b>×${sl.qty}</b>${G.pfReqTag(sl.pf) ? `<i class="wagon-tag">${esc(G.pfReqTag(sl.pf))}</i>` : ''}</button>`
                  : sl.cf
                    ? `<button class="wagon-load go" data-act="cfGoAtelier" aria-label="${esc(G.cfReqTxt(sl.cf))}">${ico(['ui', 'confiserie'])}<b>×${sl.qty}</b>${G.cfReqTag(sl.cf) ? `<i class="wagon-tag">${esc(G.cfReqTag(sl.cf))}</i>` : ''}</button>`
                    : sl.br
                      ? `<button class="wagon-load go" data-act="brGoAtelier" aria-label="${esc(G.brReqTxt(sl.br))}">${ico(['ui', 'beer'])}<b>×${sl.qty}</b>${G.brReqTag(sl.br) ? `<i class="wagon-tag">${esc(G.brReqTag(sl.br))}</i>` : ''}</button>`
                      : sl.ep
                        ? `<button class="wagon-load go" data-act="epGoAtelier" aria-label="${esc(G.epReqTxt(sl.ep))}">${ico(['ui', 'epicerie'])}<b>×${sl.qty}</b>${G.epReqTag(sl.ep) ? `<i class="wagon-tag">${esc(G.epReqTag(sl.ep))}</i>` : ''}</button>`
                        : sl.pt
                          ? `<button class="wagon-load go" data-act="ptGoAtelier" aria-label="${esc(G.ptReqTxt(sl.pt))}">${ico(['ui', 'patisserie'])}<b>×${sl.qty}</b>${G.ptReqTag(sl.pt) ? `<i class="wagon-tag">${esc(G.ptReqTag(sl.pt))}</i>` : ''}</button>`
                          : sl.dw
                            ? `<button class="wagon-load go" data-act="dwGoAtelier" aria-label="${esc(G.dwReqTxt(sl.dw))}">${ico(['ui', 'domWine'])}<b>×${sl.qty}</b>${G.dwReqTag(sl.dw) ? `<i class="wagon-tag">${esc(G.dwReqTag(sl.dw))}</i>` : ''}</button>`
                            : `<button class="wagon-load go" data-act="produce" data-id="${sl.id}" aria-label="Aller produire">${ico(['item', sl.id])}<b>×${sl.qty}</b></button>`;
            return `<div class="wagon${sl.loaded ? ' loaded' : ''}" data-anchor="wagon:${k}">
                ${sl.loaded ? `<div class="wagon-load"><div class="crate">${artImg('ui', 'crate')}</div></div>` : goBtn}
                <div class="wagon-spr">${artImg('wagon', WAGON_COLORS[k])}</div>
                <div class="wagon-info">${
                    sl.loaded
                        ? ico(['ui', 'check'])
                        : `<span class="slot-have${ok ? ' ok' : ''}">${have} en stock</span><span class="wagon-rew">${isSpec ? '≈ ' : ''}${fmt(sl.gold)}${ico(['ui', 'coin'])}${sl.mat ? ico(['item', sl.mat]) : ''}</span>
                    ${btn('Charger', { act: 'loadWagon', data: { k }, kind: ok ? 'green' : '', size: 'sm', disabled: !ok })}`
                }</div></div>`;
        })
        .join('');
    return `<div class="card truck-card here">
        <div class="card-head"><div class="card-main"><div class="card-title">Train de marchandises</div></div><span class="timer-pill">${ico(['ui', 'clock'])}${timer(t.expiresAt)}</span></div>
        <div class="rails"><div class="train-row">${wagons}<div class="loco">${artImg('loco', '')}</div></div></div>
        <div class="truck-reward"><span>Train complet : bonus</span>${rewardHtml(t.gold, t.xp)}${ico(['ui', 'barn'])}${G.canPlanOrder('train') ? btn('Planifier', { act: 'planOrder', data: { kind: 'train' }, size: 'sm', kind: 'gold', icon: ['ui', 'loop'] }) : ''}${btn('Faire partir', { act: 'dismissTrain', size: 'sm', kind: 'ghost' })}</div>
    </div>`;
}

// ---------------- 1.8 : l'avion-cargo ----------------
function cargoCard() {
    if (!G.cargoOpen()) return null;
    const c = state.cargo;
    if (!G.cargoHere() || !c || !c.holds.length)
        return `<div class="card away">${ico(['ui', 'plane'], 'ico big')}<div class="card-main"><div class="card-title">Avion-cargo</div><div class="card-sub">Prochain atterrissage dans ${timer(G.cargoArrive(), 'b')} · il vient toutes les 48 heures et reste 24 heures, même jeu fermé</div></div></div>`;
    const holds = c.holds
        .map((h, i) => {
            const isSpec = !!(h.pk || h.pf || h.cf || h.br || h.ep || h.pt || h.dw);
            const have = G.holdHave(h),
                left = h.qty - h.got,
                full = left <= 0;
            const head = h.pk
                ? `<button class="hold-item" data-act="pkGoShelf" aria-label="Étagère de la Maison">${ico(['ui', 'maison'], 'ico big')}</button>`
                : h.pf
                  ? `<button class="hold-item" data-act="pfGoAtelier" aria-label="Atelier du Parfumeur">${ico(['ui', 'perfume'], 'ico big')}</button>`
                  : h.cf
                    ? `<button class="hold-item" data-act="cfGoAtelier" aria-label="Atelier Confiserie">${ico(['ui', 'confiserie'], 'ico big')}</button>`
                    : h.br
                      ? `<button class="hold-item" data-act="brGoAtelier" aria-label="Brasserie d’Abbaye">${ico(['ui', 'beer'], 'ico big')}</button>`
                      : h.ep
                        ? `<button class="hold-item" data-act="epGoAtelier" aria-label="L’Épicerie fine">${ico(['ui', 'epicerie'], 'ico big')}</button>`
                        : h.pt
                          ? `<button class="hold-item" data-act="ptGoAtelier" aria-label="La Haute Pâtisserie">${ico(['ui', 'patisserie'], 'ico big')}</button>`
                          : h.dw
                            ? `<button class="hold-item" data-act="dwGoAtelier" aria-label="Le Grand Domaine">${ico(['ui', 'domWine'], 'ico big')}</button>`
                            : `<button class="hold-item" data-act="produce" data-id="${h.id}" aria-label="Aller produire">${ico(['item', h.id], 'ico big')}</button>`;
            const label = h.pk
                ? esc(G.pkReqTxt(h.pk))
                : h.pf
                  ? esc(G.pfReqTxt(h.pf))
                  : h.cf
                    ? esc(G.cfReqTxt(h.cf))
                    : h.br
                      ? esc(G.brReqTxt(h.br))
                      : h.ep
                        ? esc(G.epReqTxt(h.ep))
                        : h.pt
                          ? esc(G.ptReqTxt(h.pt))
                          : h.dw
                            ? esc(G.dwReqTxt(h.dw))
                            : ITEMS[h.id].name;
            const goAct = h.pk ? 'pkGoShelf' : h.pf ? 'pfGoAtelier' : h.cf ? 'cfGoAtelier' : h.br ? 'brGoAtelier' : h.ep ? 'epGoAtelier' : h.pt ? 'ptGoAtelier' : h.dw ? 'dwGoAtelier' : 'produce';
            const goLbl = h.br ? 'Brasser' : h.pt ? 'Dresser' : h.dw ? 'Vinifier' : isSpec ? 'Composer' : 'Produire';
            return `<div class="hold${full ? ' full' : ''}">${head}
                <div class="hold-main"><b>${label}</b>${bar(h.got / h.qty)}<small>${fmt(h.got)} / ${fmt(h.qty)}${full ? '' : ` · ${fmt(have)} en stock${have ? ` · ${isSpec ? '≈ ' : ''}${fmt(G.holdPay(h, Math.min(have, left)))}${ico(['ui', 'coin'])}` : ''}`}</small></div>
                ${full ? ico(['ui', 'check'], 'ico tick') : btn(have ? `Charger ${fmt(Math.min(have, left))}` : goLbl, { act: have ? 'loadHold' : goAct, data: have ? { i } : { id: h.id }, kind: have ? 'green' : '', size: 'sm' })}</div>`;
        })
        .join('');
    return `<div class="card cargo-card here"><div class="card-head">${ico(['ui', 'plane'], 'ico big')}<div class="card-main"><div class="card-title">Avion-cargo</div>
        <div class="card-sub">${c.done ? 'Soutes pleines : merci ! Il repartira à l’heure.' : 'D’énormes soutes : chaque unité chargée est payée tout de suite, l’avion plein donne un gros bonus.'}</div></div>
        <span class="timer-pill" title="Temps réel">${ico(['ui', 'clock'])}${timer(G.cargoLeave())}</span></div>
        <div class="holds">${holds}</div>
        ${c.done ? '' : `<div class="truck-reward"><span>Avion plein : bonus</span>${rewardHtml(G.cargoBonus(), G.cargoBonusXp())}${ico(['item', 'plank'])}${ico(['item', 'nail'])}${ico(['item', 'paint'])}${G.canPlanOrder('cargo') ? btn('Planifier', { act: 'planOrder', data: { kind: 'cargo' }, size: 'sm', kind: 'gold', icon: ['ui', 'loop'] }) : ''}</div>`}</div>`;
}

// ---------------- 1.19.2 : l'Agenda ----------------
const agendaRow = e =>
    `<div class="agenda-row${e.here ? ' here' : ''}">${ico(e.icon, 'ico big')}<div class="card-main"><b>${e.title}</b><small>${e.note}</small></div>
    <span class="timer-pill" title="Temps réel">${e.here ? 'reste ' : 'dans '}${timer(e.at)}</span></div>`;
// replié par défaut : une seule ligne fine ; un toucher déplie toute la liste (le choix est retenu sur cet appareil)
const agendaOpen = () => {
    try {
        return localStorage.getItem('meuhAgenda') === '1';
    } catch {
        return false;
    }
};
function agendaCard() {
    const list = G.agenda();
    if (list.length < 2) return null;
    const open = agendaOpen(),
        first = list[0];
    const head = `<button class="agenda-bar" data-act="agendaToggle" aria-expanded="${open}" aria-label="Agenda : ${open ? 'replier' : 'déplier'}">${ico(['ui', 'calendar'])}<b>Agenda</b>
        ${open ? '<span class="agenda-sum">Ce qui est là, ce qui arrive</span>' : `<span class="agenda-sum">${first.here ? `${first.title}, encore ` : `${first.title} dans `}${timer(first.at)}</span>`}<i class="agenda-chev${open ? ' up' : ''}" aria-hidden="true">▾</i></button>`;
    return `<div class="card agenda-card${open ? ' open' : ''}">${head}${open ? `<div class="agenda-list">${list.map(agendaRow).join('')}</div>` : ''}</div>`;
}

// ---------------- 1.19.1 : Armand, chef du Grand Hôtel ----------------
// 1.83.4 : le plat de la semaine : on le livre à Mamie, qui paie tout de suite (+50 %)
function mamieCard() {
    const d = G.mamieInfo();
    if (!d) return '';
    const days = Math.max(1, Math.ceil(G.mamieLeftMs() / 86400000)),
        have = G.mamieStock(),
        can = have,
        made = G.mamieMade();
    const mi = state.machines.findIndex(x => x.type === d.machine);
    const bonus = G.mamieNowBonus(),
        pct = Math.round((bonus - 1) * 100);
    const unit = d.beer
        ? G.beerDealPrice(d.id.slice(5), 0, bonus)
        : d.perf
          ? G.perfumeDealPrice(d.pid, 0, bonus)
          : G.sellPrice(d.id) * bonus;
    const planBtn = G.canPlanOrder('mamie') ? btn('Planifier', { act: 'planOrder', data: { kind: 'mamie' }, kind: 'gold', size: 'sm', icon: ['ui', 'loop'] }) : '';
    const act = !can
        ? `<div class="md-btns">${
              d.beer
                  ? btn('Brasser', { act: 'go', data: { path: 'machines/brew' }, size: 'sm' })
                  : d.perf
                    ? btn('Composer', { act: 'go', data: { path: 'machines/perfume' }, size: 'sm' })
                    : btn('Produire', { act: 'mamieGo', data: { id: d.id, i: mi }, size: 'sm' })
          }${planBtn}</div>`
        : `<div class="md-btns">${btn(`Donner ${fmt(Math.min(can, 1))}`, { act: 'mamieGive', data: { n: 1 }, size: 'sm' })}${can > 1 ? btn(`Donner ${fmt(can)}`, { act: 'mamieGive', data: { n: can }, kind: 'green', size: 'sm' }) : ''}${planBtn}</div>`;
    const pic = d.perf && G.perfumeOf(d.pid) ? perfumeSvg(G.perfumeOf(d.pid)) : artImg(d.icon[0], d.icon[1]);
    return `<div class="card mamie-dish">
        <span class="md-av">${artImg('villager', 'odette')}</span>
        <span class="md-art">${pic}</span>
        <span class="card-main"><span class="card-title">${esc(d.name)}</span>
        <small class="card-sub">« Apporte-moi ça cette semaine ! » · environ ${fmt(Math.round(unit))}${ico(['ui', 'coin'])} pièce (+${pct} %), payé tout de suite · encore ${days} jour${days > 1 ? 's' : ''}<br>${made ? `« Tu m’en as déjà donné <b>${fmt(made)}</b> ! »` : '« Tu ne m’en as pas encore donné… »'} · ${fmt(have)} en stock</small>${act}</span>
    </div>`;
}
const portrait = ico(['villager', 'armand'], 'ico big');
function armandArt(ref, big = true) {
    const info = G.armandInfo(ref);
    if (!info) return ico(['ui', 'star'], big ? 'ico big' : 'ico');
    if (info.kind === 'std') return ico(['item', info.id], big ? 'ico big' : 'ico');
    if (info.kind === 'var') {
        if (info.v.kind === 'honey') return ico(['item', 'honey_' + info.v.honey], big ? 'ico big' : 'ico');
        if (info.v.kind === 'race') return ico(['item', info.base], big ? 'ico big' : 'ico');
        return `<span class="arm-svg${big ? ' big' : ''}">${genWrap(art('item', info.v.g.form || info.base), info.v.g)}</span>`;
    }
    const svg =
        info.kind === 'brew'
            ? beerSvg(info.c)
            : info.kind === 'fromage'
              ? fromageSvg(info.c, 'sm')
              : info.kind === 'epicerie'
                ? epicerieSvg(info.c)
                : info.kind === 'conf'
                  ? confSvg(info.c)
                  : info.kind === 'patisserie'
                    ? patisserieSvg(info.c, 'sm')
                    : info.kind === 'domwine'
                      ? domWineSvg(info.c, 'sm')
                      : perfumeSvg(info.c);
    return `<span class="arm-svg${big ? ' big' : ''}">${svg}</span>`;
}
const armandTag = info => (info && info.kind !== 'std' ? `<span class="arm-tag arm-tag-${info.kind}">${esc(info.tag)}</span>` : '');
function armandCard() {
    if (!G.armandOpen()) return null;
    const slots = G.armandSlots(),
        here = G.armandHere();
    const fidStars = id => '★'.repeat(G.armandFid(id)) + '☆'.repeat(5 - G.armandFid(id));
    let plannableCount = 0;
    const rows = Array.from({ length: slots }, (_, i) => {
        const f = G.armandFlagship(i),
            o = G.armandOrder(i),
            fi = f ? G.armandInfo(f) : null;
        const pick = btn(f ? 'Changer' : 'Choisir', { act: 'armandPick', data: { slot: i }, size: 'sm', disabled: !G.armandCanChange(i) });
        if (!here || !o)
            return `<div class="hold">${armandArt(f)}<div class="hold-main"><b>${fi ? `${esc(fi.name)}${armandTag(fi)}` : 'Place libre'}</b>
                <small>${fi ? `fidélité ${fidStars(f)}` : 'Choisissez un produit phare'}</small></div>${pick}</div>`;
        const oi = G.armandInfo(o.id);
        // 1.66 : une commande à discuter, ou retirée pour la semaine
        if (G.armandTalking(o))
            return `<div class="hold talk">${armandArt(o.id)}<div class="hold-main"><b>${esc(oi.name)}${armandTag(oi)} · ${fmt(o.qty)}</b><small>Armand propose ${fmt(G.armandPay(o, 1))} pièces l’unité · à discuter</small></div>
                ${btn('Négocier', { act: 'open', data: { sheet: 'armandTalk', slot: i }, kind: 'gold', size: 'sm' })}</div>`;
        if (G.armandOff(o))
            return `<div class="hold off">${armandArt(o.id)}<div class="hold-main"><b>${esc(oi.name)}${armandTag(oi)}</b><small>Pas de commande cette semaine : « ${esc(o.say || '')} »</small></div></div>`;
        const have = G.armandStock(o.id),
            n = Math.min(have, o.qty - o.got);
        const canP = !o.done && G.canPlanOrder('armand', i);
        if (canP) plannableCount++;
        const goAct = oi.kind === 'std' ? 'produce' : 'armandGo';
        const goData = oi.kind === 'std' ? { id: o.id } : { path: oi.goPath };
        const iconBtn =
            oi.kind === 'std'
                ? `<button class="hold-item" data-act="produce" data-id="${o.id}" aria-label="Aller produire">${armandArt(o.id)}</button>`
                : `<button class="hold-item" data-act="armandGo" data-path="${oi.goPath}" aria-label="Aller à l’atelier">${armandArt(o.id)}</button>`;
        return `<div class="hold${o.done ? ' full' : ''}">${iconBtn}
            <div class="hold-main"><b>${esc(oi.name)}${armandTag(oi)} · ${fmt(o.qty)}</b>${bar(o.got / o.qty)}<small>${fmt(o.got)} / ${fmt(o.qty)}${o.done ? ' · terminée' : ` · ${fmt(G.armandPay(o, 1))} pièces l’unité · ${fmt(have)} en stock`} · fidélité ${fidStars(o.id)}</small></div>
            ${o.done ? ico(['ui', 'check'], 'ico tick') : `<span class="cut-btns">${canP ? btn('Planifier', { act: 'planOrder', data: { kind: 'armand', ref: i }, kind: 'gold', size: 'sm', icon: ['ui', 'loop'] }) : ''}${btn(have ? `Livrer ${fmt(n)}` : 'Produire', { act: have ? 'armandGive' : goAct, data: have ? { slot: i } : goData, kind: have ? 'green' : '', size: 'sm' })}</span>`}</div>`;
    }).join('');
    const sub = here
        ? 'Il passe en cuisine : chaque unité livrée est payée tout de suite, au prix fixé, quel que soit le marché. Produits maîtrisés, variétés génétiques et créations d’atelier.'
        : 'Dites-lui votre produit phare (produit maîtrisé, variété génétique ou création d’atelier) : il passe une fois par semaine et reste trois jours.';
    const when = here
        ? `<span class="timer-pill" title="Temps réel">${ico(['ui', 'clock'])}${timer(G.armandLeave())}</span>`
        : `<span class="timer-pill" title="Temps réel">${ico(['ui', 'clock'])}dans ${timer(G.armandArrive(), 'b')}</span>`;
    return `<div class="card armand-card${here ? ' here' : ' away'}"><div class="card-head">${portrait}<div class="card-main"><div class="card-title">Armand, chef du Grand Hôtel</div>
        <div class="card-sub">${sub}</div></div>${when}</div><div class="holds">${rows}</div>${plannableCount > 1 ? `<div class="row-btns">${btn('Tout planifier', { act: 'planOrder', data: { kind: 'armand' }, kind: 'gold', size: 'sm', icon: ['ui', 'loop'] })}</div>` : ''}</div>`;
}
// ---------------- 1.66 : la table de négociation ----------------
const MOODS = [
    [75, 'Excellente', 'mood-hi'],
    [55, 'Bonne', 'mood-ok'],
    [35, 'Mitigée', 'mood-mid'],
    [0, 'Mauvaise', 'mood-lo'],
];
const chanceWord = c => (c >= 0.7 ? 'il dira sûrement oui' : c >= 0.45 ? 'ça peut passer' : c >= 0.25 ? 'risqué' : 'très risqué');
defineSheet('armandTalk', {
    cls: 'armand-sheet',
    title: () => 'À la table d’Armand',
    open() {
        G.tip('armandTalk');
    },
    render(op) {
        const slot = +(op && op.slot) || 0;
        const o = G.armandOrder(slot);
        if (!o) return '<p class="empty">Armand est reparti.</p>';
        const info = G.armandInfo(o.id);
        const say = G.armandSay(slot);
        const talking = G.armandTalking(o);
        const mood = G.armandMood(slot);
        const [, mName, mCls] = MOODS.find(m => mood >= m[0]) || MOODS[3];
        const deal = o.counter ? { ...o, pm: o.counter.pm, qty: o.counter.qty } : o;
        const unit = G.armandPay(deal, 1),
            total = G.armandPay(deal, deal.qty);
        const base = G.armandPay({ id: o.id }, 1);
        const diff = unit > base ? ` <em class="up">+${Math.round((unit / base - 1) * 100)} %</em>` : '';
        const head = `<div class="at-head">${ico(['villager', 'armand'], 'ico huge')}<div class="at-bubble">${esc(say)}</div></div>`;
        const offer = `<div class="at-offer${o.counter ? ' counter' : ''}"><small>${talking ? (o.counter ? 'Sa contre-proposition' : 'Son offre') : G.armandDealt(o) ? 'Marché conclu' : 'Pas de commande cette semaine'}</small>
            <div class="at-line">${armandArt(o.id)}<b>${fmt(deal.qty)} × ${esc(info.kind === 'std' ? info.name.toLowerCase() : info.name)}${armandTag(info)}</b></div>
            <div class="at-price"><span>${fmt(unit)}${ico(['ui', 'coin'])} l’unité${diff}</span><b>${fmt(total)}${ico(['ui', 'coin'])}</b></div></div>`;
        if (!talking) return `${head}${offer}${btn('Retour aux commandes', { act: 'armandClose', kind: G.armandDealt(o) ? 'green' : '', wide: true })}`;
        const ask = (k, label, sub) => {
            const c = G.armandChance(slot, k);
            return `<button class="at-ask" data-act="armandAsk" data-slot="${slot}" data-a="${k}"><b>${label}</b><small>${sub}${c ? ` · ${chanceWord(c)}` : ''}</small></button>`;
        };
        const left = G.armandRoundsLeft(slot);
        return `${head}${offer}
            <div class="at-mood ${mCls}"><span>Humeur : <b>${mName}</b></span><i><u style="width:${Math.max(4, Math.min(100, mood))}%"></u></i><small>${left} demande${left > 1 ? 's' : ''} possible${left > 1 ? 's' : ''}</small></div>
            ${btn(o.counter ? 'Accepter sa proposition' : 'D’accord', { act: 'armandAsk', data: { slot, a: 'yes' }, kind: 'green', wide: true, size: 'lg' })}
            ${
                left
                    ? `<div class="at-asks">${ask('up10', 'Un peu plus cher', '+10 %')}${ask('up25', 'Bien plus cher', '+25 %')}${ask('more', 'Plus de quantité', '× 1,5')}<button class="at-ask" data-act="armandAsk" data-slot="${slot}" data-a="less"><b>Moins de quantité</b><small>× 0,5 · sans fidélité gagnée</small></button></div>`
                    : ''
            }
            ${btn('Refuser cette semaine', { act: 'armandAsk', data: { slot, a: 'no' }, kind: 'ghost', size: 'sm', wide: true })}
            <p class="hint">Son humeur dépend de sa fidélité pour ce produit et de la qualité de votre stock (il sent l’or). Chaque demande l’agace un peu : trop gourmand, il repart pour la semaine.</p>`;
    },
});

defineSheet('armandPick', {
    cls: 'armand-sheet',
    title: () => 'Produit phare d’Armand',
    render(o) {
        const slot = (o && o.slot) || 0;
        const f = G.armandFlagship(slot);
        const taken = i => [...Array(G.armandSlots()).keys()].some(k => k !== slot && G.armandFlagship(k) === i);
        const all = G.armandCandidates()
            .filter(id => !taken(id))
            .map(id => G.armandInfo(id))
            .filter(Boolean);
        const counts = {
            all: all.length,
            std: all.filter(x => x.group === 'std').length,
            gen: all.filter(x => x.group === 'gen').length,
            creation: all.filter(x => x.group === 'creation').length,
        };
        const hasExtra = counts.gen > 0 || counts.creation > 0;
        const curTab = hasExtra && ['all', 'std', 'gen', 'creation'].includes(ui.sel.armandPickTab) ? ui.sel.armandPickTab : 'all';
        const tabsHtml = hasExtra
            ? `<div class="arm-pick-tabs">${[
                  ['all', 'Tous'],
                  ['std', 'Produits'],
                  ['gen', 'Génétique'],
                  ['creation', 'Créations'],
              ]
                  .filter(([k]) => k === 'all' || counts[k] > 0)
                  .map(([k, lbl]) => `<button class="arm-pick-tab${curTab === k ? ' on' : ''}" data-act="armandPickTab" data-v="${k}">${lbl} (${counts[k]})</button>`)
                  .join('')}</div>`
            : '';
        const list = curTab === 'all' ? all : all.filter(x => x.group === curTab);
        const rows = list
            .map(
                info => `<div class="hold${info.ref === f ? ' full' : ''}">${armandArt(info.ref)}<div class="hold-main"><b>${esc(info.name)}${armandTag(info)}</b>
                <small>${fmt(G.armandQty(info.ref))} unités · ${fmt(G.armandPay({ id: info.ref }, 1))} pièces l’unité · ${fmt(G.armandStock(info.ref))} en stock · fidélité ${G.armandFid(info.ref)}/5</small></div>
                ${info.ref === f ? ico(['ui', 'check'], 'ico tick') : btn('Choisir', { act: 'armandSet', data: { id: info.ref, slot }, kind: 'green', size: 'sm' })}</div>`,
            )
            .join('');
        return `<div class="armand-pick"><p class="card-sub">Armand commande vos produits maîtrisés (au moins une étoile), vos variétés génétiques et vos créations d’atelier (brasserie, fromagerie, épicerie fine, confiserie, parfumerie).</p>${tabsHtml}
            <div class="holds">${rows || '<p class="card-sub center">Aucun produit disponible : gagnez une étoile de maîtrise ou créez une spécialité à l’atelier.</p>'}</div></div>`;
    },
});

// ---------------- 1.183 : Bateau de livraison (3 ports + chargement caisse par caisse) ----------------
function boatPortPicker() {
    const cur = G.boatPortId();
    const can = G.boatCanChangePort();
    const p = G.boatPort();
    const btns = G.BOAT_PORT_IDS.map(id => {
        const d = G.BOAT_PORTS[id];
        return `<button class="boat-port-btn${id === cur ? ' on' : ''}" data-act="setBoatPort" data-id="${id}"${can ? '' : ' disabled'}><b>${d.short}</b><small>×${d.payMult.toFixed(2).replace('.', ',')} · +${Math.round(d.bonusMult * 100)} %</small></button>`;
    }).join('');
    return `<div class="boat-ports"><div class="boat-ports-row">${btns}</div><small class="boat-port-desc">${esc(p.name)} : ${esc(p.desc)}${can ? '' : ' (verrouillé une fois le chargement commencé)'}</small></div>`;
}

function boatCard() {
    if (!G.boatOpen()) return null;
    const b = state.boat;
    const port = G.boatPort();
    if (b.status !== 'here')
        return `<div class="card cargo-card away"><div class="card-head">${ico(['ui', 'boat'], 'ico big')}<div class="card-main"><div class="card-title">Bateau de livraison</div><div class="card-sub">Le cargo revient dans ${timer(b.arriveAt, 'b')} · choisissez sa prochaine destination :</div></div></div>${boatPortPicker()}</div>`;
    const crates = (b.items || [])
        .map((cr, k) => {
            const isSpec = !!(cr.pt || cr.dw);
            const have = G.boatCrateHave(cr);
            const ok = have >= cr.qty;
            const pay = G.boatCratePay(cr);
            const head = cr.pt
                ? `<button class="hold-item" data-act="ptGoAtelier" aria-label="La Haute Pâtisserie">${ico(['ui', 'patisserie'], 'ico big')}</button>`
                : cr.dw
                  ? `<button class="hold-item" data-act="dwGoAtelier" aria-label="Le Grand Domaine">${ico(['ui', 'domWine'], 'ico big')}</button>`
                  : `<button class="hold-item" data-act="produce" data-id="${cr.id}" aria-label="Aller produire">${ico(['item', cr.id], 'ico big')}</button>`;
            const title = cr.pt ? esc(G.ptReqTxt(cr.pt)) : cr.dw ? esc(G.dwReqTxt(cr.dw)) : ITEMS[cr.id].name;
            const goAct = cr.pt ? 'ptGoAtelier' : cr.dw ? 'dwGoAtelier' : 'produce';
            const goLbl = cr.pt ? 'Dresser' : cr.dw ? 'Vinifier' : 'Produire';
            return `<div class="hold${cr.loaded ? ' full' : ''}">
                ${head}
                <div class="hold-main"><b>${title} · ×${fmt(cr.qty)}</b><small>${cr.loaded ? 'Caisse chargée' : `${fmt(have)} en stock · ${isSpec ? '≈ ' : ''}${fmt(pay)}${ico(['ui', 'coin'])}`}</small></div>
                ${cr.loaded ? ico(['ui', 'check'], 'ico tick') : btn(ok ? 'Charger' : goLbl, { act: ok ? 'loadBoatCrate' : goAct, data: ok ? { k } : { id: cr.id }, kind: ok ? 'green' : '', size: 'sm' })}
            </div>`;
        })
        .join('');
    const leftCrates = (b.items || []).filter(cr => !cr.loaded);
    const allOk = leftCrates.length > 0 && leftCrates.every(cr => G.boatCrateHave(cr) >= cr.qty);
    const loadedCount = (b.items || []).length - leftCrates.length;
    return `<div class="card cargo-card boat-card here">
        <div class="card-head">${ico(['ui', 'boat'], 'ico big')}<div class="card-main"><div class="card-title">Bateau de livraison · ${esc(port.short)}</div>
        <div class="card-sub">${loadedCount} / ${(b.items || []).length} caisses chargées · chaque caisse est payée aussitôt, le cargo plein rapporte une grosse prime.</div></div>
        <span class="timer-pill">${ico(['ui', 'clock'])}${timer(b.expiresAt)}</span></div>
        ${boatPortPicker()}
        <div class="holds">${crates}</div>
        <div class="truck-reward"><span>Cargo plein : bonus</span>${rewardHtml(G.boatBonus(), G.boatBonusXp())}${port.renom ? `<span class="renom-pill">+${port.renom} de renom</span>` : ''}<span class="reward mat">${port.mats}×${ico(['item', 'plank'])}</span>
        ${allOk && leftCrates.length > 1 ? btn('Tout charger', { act: 'sendBoat', size: 'sm', kind: 'green' }) : ''}${!allOk && G.canPlanOrder('boat') ? btn('Planifier', { act: 'planOrder', data: { kind: 'boat' }, size: 'sm', kind: 'gold', icon: ['ui', 'loop'] }) : ''}${btn('Faire partir', { act: 'dismissBoat', size: 'sm', kind: 'ghost' })}</div>
    </div>`;
}

// ---------------- 1.183 : Montgolfière (Courrier Express de Prestige) ----------------
function balloonSpecLine(x) {
    const have = G.itemHave(x);
    const ok = have >= x.qty;
    const ic = x.pf
        ? ['ui', 'perfume']
        : x.cf
          ? ['ui', 'confiserie']
          : x.br
            ? ['ui', 'beer']
            : x.ep
              ? ['ui', 'epicerie']
              : x.pt
                ? ['ui', 'patisserie']
                : x.dw
                  ? ['ui', 'domWine']
                  : ['ui', 'maison'];
    const name = x.pf
        ? G.pfReqTxt(x.pf)
        : x.cf
          ? G.cfReqTxt(x.cf)
          : x.br
            ? G.brReqTxt(x.br)
            : x.ep
              ? G.epReqTxt(x.ep)
              : x.pt
                ? G.ptReqTxt(x.pt)
                : x.dw
                  ? G.dwReqTxt(x.dw)
                  : G.pkReqTxt(x.pk);
    const where = x.pf
        ? 'Atelier du Parfumeur'
        : x.cf
          ? 'Atelier Confiserie'
          : x.br
            ? 'Brasserie d’Abbaye'
            : x.ep
              ? 'L’Épicerie fine'
              : x.pt
                ? 'La Haute Pâtisserie'
                : x.dw
                  ? 'Le Grand Domaine · Chai'
                  : 'La Maison';
    const act = x.pf
        ? 'pfGoAtelier'
        : x.cf
          ? 'cfGoAtelier'
          : x.br
            ? 'brGoAtelier'
            : x.ep
              ? 'epGoAtelier'
              : x.pt
                ? 'ptGoAtelier'
                : x.dw
                  ? 'dwGoAtelier'
                  : 'pkGoShelf';
    return `<${ok ? 'div' : 'button'} class="oline${ok ? ' ok' : ' go'}"${ok ? '' : ` data-act="${act}"`}>${ico(ic)}<span class="oline-main"><span>${esc(name)}</span><small>${where}</small></span><b>${Math.min(have, x.qty)} / ${x.qty}</b>${ok ? ico(['ui', 'check'], 'ico tick') : ico(['ui', 'arrow'], 'ico go-arrow')}</${ok ? 'div' : 'button'}>`;
}

function balloonCard() {
    if (!G.balloonOpen()) return null;
    const b = state.balloon;
    if (b.status !== 'here')
        return `<div class="card away">${ico(['ui', 'balloon'], 'ico big')}<div class="card-main"><div class="card-title">Montgolfière express</div><div class="card-sub">Elle revient dans ${timer(b.arriveAt, 'b')} · courrier léger de prestige (+2 de renom)</div></div></div>`;
    const ok = G.hasAll(b.items);
    const lines = (b.items || []).map(x => (x.pf || x.cf || x.br || x.ep || x.pk || x.pt || x.dw ? balloonSpecLine(x) : itemLine(x, G.itemHave(x)))).join('');
    return `<div class="card delivery-card balloon-card here">
        <div class="delivery-art">${SPR.balloon()}</div>
        <div class="card-main">
            <div class="card-head"><div class="card-title">Montgolfière express${b.prestige ? ' <span class="gold-pill">Prestige</span>' : ''}</div><span class="timer-pill">${ico(['ui', 'clock'])}${timer(b.expiresAt)}</span></div>
            <div class="card-sub">Petite nacelle de prestige : qualité fine et créations d’atelier, payées fort + ${b.renom || 2} de renom.</div>
            <div class="olines">${lines}</div>
            <div class="od-foot">${rewardHtml(b.gold, b.xp, b.mats)}<span class="renom-pill">+${b.renom || 2} de renom</span></div>
            <div class="row-btns">${!ok && G.canPlanOrder('balloon') ? btn('Planifier', { act: 'planOrder', data: { kind: 'balloon' }, size: 'sm', kind: 'gold', icon: ['ui', 'loop'] }) : ''}${btn('Faire partir', { act: 'dismissBalloon', size: 'sm', kind: 'ghost' })}${btn('Envoyer', { act: 'sendBalloon', kind: ok ? 'green' : '', disabled: !ok })}</div>
        </div></div>`;
}

// ---------------- 1.183 : Raccourci commandes d'ateliers spécialisés ----------------
function atelierSummary() {
    const list = [];
    if (G.brewOpen() && state.brew) {
        const ready = G.beerOrdersReady();
        const total = (state.brew.orders || []).length;
        if (total > 0 || ready > 0) list.push({ id: 'brew', name: 'Brasserie d’Abbaye', icon: ['ui', 'beer'], ready, total, path: 'machines/brew#orders' });
    }
    if (G.caveOpen() && state.cave) {
        const ready = G.caveOrdersReady();
        const total = (state.cave.orders || []).length;
        if (total > 0 || ready > 0) list.push({ id: 'cave', name: 'La Cave', icon: ['ui', 'cave'], ready, total, path: 'machines/cave#orders' });
    }
    if (G.fromageOpen() && state.fromagerie) {
        const ready = G.fromageOrdersReady();
        const total = (state.fromagerie.orders || []).length;
        if (total > 0 || ready > 0) list.push({ id: 'fromagerie', name: 'La Fromagerie d’Artisan', icon: ['ui', 'fromagerie'], ready, total, path: 'machines/fromagerie#orders' });
    }
    if (G.epicerieOpen() && state.epicerie) {
        const ready = G.epicerieOrdersReadyCount();
        const total = (state.epicerie.orders || []).length;
        if (total > 0 || ready > 0) list.push({ id: 'epicerie', name: 'L’Épicerie fine', icon: ['ui', 'epicerie'], ready, total, path: 'machines/epicerie#orders' });
    }
    if (G.confOpen() && state.confiserie) {
        const ready = G.confOrdersReady();
        const total = (state.confiserie.orders || []).length;
        if (total > 0 || ready > 0) list.push({ id: 'conf', name: 'Atelier Confiserie', icon: ['ui', 'confiserie'], ready, total, path: 'machines/confiserie#orders' });
    }
    if (G.perfumeOpen() && state.perfume) {
        const ready = G.perfumeOrdersReady();
        const total = (state.perfume.orders || []).length;
        if (total > 0 || ready > 0) list.push({ id: 'perf', name: 'Atelier du Parfumeur', icon: ['ui', 'perfume'], ready, total, path: 'machines/perfume#salon' });
    }
    if (G.patisserieOpen() && state.patisserie) {
        const ready = G.patOrdersReady();
        const total = (state.patisserie.orders || []).length;
        if (total > 0 || ready > 0) list.push({ id: 'patisserie', name: 'La Haute Pâtisserie', icon: ['ui', 'patisserie'], ready, total, path: 'machines/patisserie#orders' });
    }
    if (G.domWineOpen() && state.domWine) {
        const ready = G.domWineOrdersReady();
        const total = (state.domWine.orders || []).length;
        if (total > 0 || ready > 0) list.push({ id: 'domwine', name: 'Le Grand Domaine · Sommeliers', icon: ['ui', 'domWine'], ready, total, path: 'village/domaine#caveau' });
    }
    return list;
}
function ateliersCard() {
    const list = atelierSummary();
    if (!list.length) return null;
    const rows = list
        .map(
            a => `<div class="hold${a.ready ? ' full' : ''}">
            <span class="hold-item">${ico(a.icon, 'ico big')}</span>
            <div class="hold-main"><b>${a.name}</b><small>${a.ready ? `${a.ready} commande${a.ready > 1 ? 's' : ''} prête${a.ready > 1 ? 's' : ''} sur ${a.total}` : `${a.total} commande${a.total > 1 ? 's' : ''} en attente`}</small></div>
            ${btn(a.ready ? 'Livrer' : 'Voir', { act: 'goAtelierOrders', data: { path: a.path }, kind: a.ready ? 'green' : '', size: 'sm' })}
        </div>`,
        )
        .join('');
    return `<div class="card cargo-card"><div class="card-head">${ico(['ui', 'scroll'], 'ico big')}<div class="card-main"><div class="card-title">Commandes d’ateliers</div><div class="card-sub">Accès direct aux commandes spéciales de vos ateliers artisanaux.</div></div></div><div class="holds">${rows}</div></div>`;
}

// ---------------- 1.73 : le tableau des commandes en trois volets ----------------
// À livrer (le tableau des villageois, puis une ligne par demande), Transports, Événements.
// Chaque ligne dit en un mot où on en est ; la toucher ouvre la carte complète en fiche. Ce qui est prêt remonte.
const left = at => timer(at);
const leftSec = secs => timer(Math.round((now() + secs * 1000) / 10000) * 10000);
const ROWS = [
    // ---- à livrer ----
    {
        id: 'fete',
        grp: 'give',
        hidden: true, // 1.101 : cette carte vit dans Village › Camping ; la ligne ne sert plus que d'accès aux tiroirs
        on: () => !!feteCard(),
        icon: () => ['ui', 'heart'],
        title: () => 'La fête de la vallée',
        sub: () => (G.valleeDone() ? 'Le bilan et le générique' : G.canValleeFete() ? 'Tout est prêt : dressez la table' : 'Le dernier chapitre'),
        ready: () => G.canValleeFete(),
        html: feteCard,
    },
    {
        id: 'maison',
        grp: 'give',
        hidden: true, // 1.101 : cette carte vit dans Village › Camping ; la ligne ne sert plus que d'accès aux tiroirs
        on: () => !!maisonCard(),
        icon: () => ['ui', 'maison'],
        title: () => (G.maisonBuilt() ? G.brandName() : 'La Maison'),
        sub: () => (G.maisonBuilt() ? `Palier ${G.maisonTier() + 1}${G.maisonReady() ? ` · ${G.maisonReady()} à faire ou vendre` : ''}` : 'Votre propre marque'),
        ready: () => G.maisonReady() > 0,
        html: maisonCard,
    },
    {
        id: 'camping',
        grp: 'give',
        hidden: true, // 1.101 : cette carte vit dans Village › Camping ; la ligne ne sert plus que d'accès aux tiroirs
        on: () => !!campingCard(),
        icon: () => ['ui', 'tent'],
        title: () => 'Le camping',
        sub: () => (G.campBuilt() ? `${G.campGuests().length}/${G.campPitches()} emplacements · ${G.campRes().length} résident${G.campRes().length > 1 ? 's' : ''}${G.campReady() + G.residentReady() ? ` · ${G.campReady() + G.residentReady()} à servir` : ''}` : 'Des campeurs de passage'),
        ready: () => G.campReady() + G.residentReady() > 0,
        html: campingCard,
    },
    {
        id: 'express',
        grp: 'give',
        on: () => !!(state.incident && state.incident.type === 'express'),
        icon: () => ['ui', 'express'],
        title: () => 'Acheteur pressé',
        sub: () => `Prix triple · repart dans ${left(state.incident.until)}`,
        ready: () => G.hasAll(state.incident.items),
        html: express,
        urgent: true,
    },
    {
        id: 'ateliers',
        grp: 'give',
        on: () => atelierSummary().length > 0,
        icon: () => {
            const r = atelierSummary().find(a => a.ready);
            return r ? r.icon : ['ui', 'confiserie'];
        },
        title: () => 'Commandes d’ateliers',
        sub: () => {
            const list = atelierSummary();
            const r = list.reduce((a, x) => a + x.ready, 0);
            const names = list.filter(x => (r ? x.ready > 0 : true)).map(x => x.name.replace(/^Atelier (du |de )?|^La /i, ''));
            return r ? `${r} prête${r > 1 ? 's' : ''} · ${names.join(', ')}` : `${list.reduce((a, x) => a + x.total, 0)} en attente · ${names.join(', ')}`;
        },
        ready: () => atelierSummary().some(x => x.ready > 0),
        html: ateliersCard,
    },
    {
        id: 'chef',
        grp: 'give',
        on: () => !!chefCard(),
        icon: () => ['villager', 'gaston'],
        title: () => 'Le chef cherche un goût',
        sub: () => `${ITEMS[state.genetics.chef.base].name} · une variété précise`,
        ready: () => G.varieties().some(v => G.chefMatches(v) && (state.genetics.stock[v.id] || 0) >= state.genetics.chef.qty),
        html: chefCard,
    },
    {
        id: 'armand',
        grp: 'give',
        on: () => G.armandOpen(),
        icon: () => ['villager', 'armand'],
        title: () => 'Armand, chef du Grand Hôtel',
        sub: () => (G.armandHere() ? `En cuisine · repart dans ${left(G.armandLeave())}` : `Revient dans ${left(G.armandArrive())}`),
        ready: () =>
            G.armandHere() &&
            Array.from({ length: G.armandSlots() }, (_, i) => G.armandOrder(i)).some(
                o => o && (G.armandTalking(o) || (!o.done && !G.armandOff(o) && G.armandDealt(o) && G.armandStock(o.id) > 0)),
            ),
        html: armandCard,
    },
    {
        id: 'mamie',
        grp: 'give',
        on: () => !!G.mamieInfo(),
        icon: () => ['villager', 'odette'],
        title: () => 'Le plat de la semaine de Mamie',
        sub: () => `${G.mamieInfo().name} · encore ${Math.max(1, Math.ceil(G.mamieLeftMs() / 86400000))} j`,
        ready: () => G.mamieStock() > 0,
        html: mamieCard,
    },
    {
        id: 'neighbors',
        grp: 'give',
        on: () => state.level >= 6 && lieuLa('voisins'),
        icon: () => ['ui', 'heart'],
        title: () => 'Fermes voisines',
        sub: () =>
            G.specialReady()
                ? 'Commande spéciale prête'
                : G.neighborsReady()
                  ? `${G.neighborsReady()} voisin${G.neighborsReady() > 1 ? 's' : ''} à aider`
                  : 'Rien à livrer pour l’instant',
        ready: () => G.neighborsReady() > 0 || !!G.specialReady(),
        html: () => (G.ensureNeighbors(), `<div class="card">${neighborsBody()}</div>`),
    },
    {
        id: 'contract',
        grp: 'give',
        on: () => !!contractCard() && !state.contract.done,
        icon: () => ['ui', 'calendar'],
        title: () => 'Contrat de saison',
        sub: () => `${fmt(state.contract.given)} / ${fmt(state.contract.qty)} ${ITEMS[state.contract.item].name.toLowerCase()}`,
        ready: () => !!G.contractReady(),
        html: contractCard,
    },
    // ---- transports ----
    {
        id: 'train',
        grp: 'ship',
        on: () => G.trainOpen(),
        icon: () => ['ui', 'trainIcon'],
        title: () => 'Train de marchandises',
        sub: () =>
            state.truck.status === 'here'
                ? `${state.truck.slots.filter(s => s.loaded).length} / ${state.truck.slots.length} wagons · part dans ${left(state.truck.expiresAt)}`
                : `Revient dans ${left(state.truck.arriveAt)}`,
        ready: () => state.truck.status === 'here' && state.truck.slots.some(s => !s.loaded && G.slotHave(s)),
        here: () => state.truck.status === 'here',
        html: train,
    },
    {
        id: 'cargo',
        grp: 'ship',
        on: () => G.cargoOpen(),
        icon: () => ['ui', 'plane'],
        title: () => 'Avion-cargo',
        sub: () => {
            const c = state.cargo;
            if (!G.cargoHere() || !c || !c.holds.length) return `Atterrit dans ${left(G.cargoArrive())}`;
            const full = c.holds.filter(h => h.got >= h.qty).length;
            return c.done ? 'Soutes pleines, merci !' : `${full} / ${c.holds.length} soutes pleines · repart dans ${left(G.cargoLeave())}`;
        },
        ready: () => G.cargoHere() && !!state.cargo && !state.cargo.done && state.cargo.holds.some(h => h.got < h.qty && G.holdHave(h) >= 1),
        here: () => G.cargoHere() && !!state.cargo && !state.cargo.done,
        html: cargoCard,
    },
    {
        id: 'balloon',
        grp: 'ship',
        on: () => G.balloonOpen(),
        icon: () => ['ui', 'balloon'],
        title: () => 'Montgolfière express',
        sub: () => {
            const b = state.balloon;
            return b.status === 'here' ? `Courrier de prestige (+2 de renom) · repart dans ${left(b.expiresAt)}` : `Revient dans ${left(b.arriveAt)}`;
        },
        ready: () => state.balloon.status === 'here' && G.hasAll(state.balloon.items),
        here: () => state.balloon.status === 'here',
        html: balloonCard,
    },
    {
        id: 'boat',
        grp: 'ship',
        on: () => G.boatOpen(),
        icon: () => ['ui', 'boat'],
        title: () => `Bateau · ${G.boatPort().short}`,
        sub: () => {
            const b = state.boat;
            if (b.status !== 'here') return `Revient dans ${left(b.arriveAt)}`;
            const loaded = (b.items || []).filter(cr => cr.loaded).length;
            return `${loaded} / ${(b.items || []).length} caisses · repart dans ${left(b.expiresAt)}`;
        },
        ready: () => G.boatReady() > 0,
        here: () => state.boat.status === 'here',
        html: boatCard,
    },
    // ---- événements ----
    {
        id: 'event',
        grp: 'event',
        on: () => true,
        icon: () => G.eventIcon(G.eventActive() ? state.event.season : G.nextFete().season.id),
        title: () => EVENTS[G.eventActive() ? state.event.season : G.nextFete().season.id].name,
        sub: () => {
            if (!G.eventActive()) return `Prochaine fête dans ${leftSec(G.nextFete().secs)}`;
            const e = state.event;
            return `${e.goals.filter(x => x.prog >= x.target).length} / ${e.goals.length} objectifs · ${leftSec(G.eventEndsIn())}`;
        },
        ready: () => G.eventReady() > 0,
        here: () => G.eventActive(),
        html: eventCard,
    },
    {
        id: 'defi',
        grp: 'event',
        on: () => !!defiCard(),
        icon: () => ['ui', 'cupGold'],
        title: () => 'Grand défi',
        sub: () => {
            const d = G.curDefi();
            return !d || !G.defiOpen()
                ? 'Choisissez votre grand défi'
                : d.awarded
                  ? 'Médaille gagnée'
                  : `${G.stepsDone(d)} étape${G.stepsDone(d) > 1 ? 's' : ''} sur 4 · ${timer(d.end)}`;
        },
        ready: () => G.defiReady() > 0,
        here: () => true,
        html: defiCard,
    },
    {
        id: 'holiday',
        grp: 'event',
        on: () => !!holidayCard(),
        icon: () => HOLIDAYS[state.holiday.id].icon,
        title: () => HOLIDAYS[state.holiday.id].name,
        sub: () => (state.holiday.done ? 'Panier rempli, merci !' : 'Un panier à remplir'),
        ready: () => !!G.holidayReady(),
        here: () => !state.holiday.done,
        html: holidayCard,
    },
    {
        id: 'fseason',
        grp: 'event',
        on: () => !!farmSeasonCard(),
        icon: () => ['item', G.farmSeasonTheme().icon],
        title: () => G.farmSeasonTheme().name,
        sub: () => `${fmt(state.fseason.pts)} points · ${leftSec(G.farmSeasonEndsIn())}`,
        ready: () => G.farmSeasonClaimable() > 0,
        here: () => true,
        html: farmSeasonCard,
    },
    {
        id: 'rare',
        grp: 'event',
        on: () => !!rareCard(),
        icon: () => ['ui', RARE_EVENTS[state.rare.type].icon],
        title: () => RARE_EVENTS[state.rare.type].name,
        sub: () => `En ce moment · ${left(state.rare.until)}`,
        ready: () => false,
        here: () => true,
        html: rareCard,
    },
];
const GROUPS = [
    ['give', 'À livrer'],
    ['ship', 'Transports'],
    ['event', 'Événements'],
];
const rowsOf = grp => ROWS.filter(r => r.grp === grp && !r.hidden && r.on());
const readyOf = grp => rowsOf(grp).filter(r => r.ready()).length + (grp === 'give' ? boardReady() : 0);
const boardReady = () => (G.ensureQuests(), state.quests.filter(q => G.isOpen(q) && G.checkQuestReady(q)).length);
function rowHtml(r) {
    const ready = r.ready(),
        live = ready || (r.here ? r.here() : true);
    return `<button class="hub-row${ready ? ' ready' : ''}${live ? '' : ' away'}${r.urgent && ready ? ' urgent' : ''}" data-act="hubOpen" data-id="${r.id}">
        <span class="hub-ico">${ico(r.icon(), 'ico big')}</span><span class="hub-main"><b>${r.title()}</b><small>${r.sub()}</small></span>
        ${ready ? `<span class="hub-go">${ico(['ui', 'check'])}Prêt</span>` : '<span class="hub-chev">›</span>'}</button>`;
}
function hubList(grp) {
    // ce qui est prêt d'abord, puis ce qui est là, puis ce qui reviendra
    const list = rowsOf(grp).sort((a, b) => b.ready() - a.ready() || (b.here ? b.here() : 1) - (a.here ? a.here() : 1));
    return list.length ? `<div class="hub-list">${list.map(rowHtml).join('')}</div>` : '';
}
defineSheet('hub', {
    title: o => {
        const r = ROWS.find(x => x.id === o.id);
        return r && r.on() ? r.title() : 'Commandes';
    },
    render: o => {
        const r = ROWS.find(x => x.id === o.id);
        return (r && r.on() && r.html()) || '<p class="empty">Plus rien ici pour le moment.</p>';
    },
});
function renderOrders(el) {
    const tabs = GROUPS.map(([id, name]) => [id, name, null, readyOf(id)]);
    // un lien « village/orders#ship » (liste des choses à faire) ouvre directement le bon volet
    if (ui.sel.orders && GROUPS.some(g => g[0] === ui.sel.orders)) {
        ui.sel.ordersTab = ui.sel.orders;
        ui.sel.orders = null;
    }
    const want = ui.sel.ordersTab;
    // sans choix : le premier volet où quelque chose est prêt
    const cur = GROUPS.some(g => g[0] === want) ? want : (GROUPS.find(g => readyOf(g[0])) || GROUPS[0])[0];
    const st = G.orderStreak();
    const stProg = st % ORDER_STREAK.step;
    const streakBadge = `<span class="streak-pill" title="Bonus tous les ${ORDER_STREAK.step} livraisons du jour : +15 % pièces, 1 rare, +1 de renom">Série ${stProg}/${ORDER_STREAK.step}${st >= ORDER_STREAK.step ? ` (${st})` : ''}</span>`;
    const board = `<div class="card hub-board"><div class="hub-board-head">${ico(['ui', 'scroll'])}<b>Commandes du village</b>${streakBadge}<small>${boardReady() ? `${boardReady()} prête${boardReady() > 1 ? 's' : ''}` : 'aucune prête'}</small></div>${boardHtml()}</div>`;
    blocks(el, [
        ['agenda', agendaCard()],
        ['tabs', `<div class="hub-tabs">${segmented(tabs, cur, 'ordersTab')}</div>`],
        ['board', cur === 'give' ? board : ''],
        ['list', hubList(cur)],
        ['hint', cur === 'give' ? tip15('Touchez une ligne pour l’ouvrir ; une ligne rouge dans une commande mène à ce qui manque.') : ''],
    ]);
}
defineView('village/orders', renderOrders);

export function setupOrders() {
    actions({
        deliver: (el, d) => G.turnInQuest(+d.i, el) && closeSheet('order'),
        deliverAll: el => G.turnInAll(el),
        trash: (el, d) => confirmTap('trash' + d.i, el, 'Jeter ?') && G.trashQuest(+d.i) && closeSheet('order'),
        pin: (el, d) => G.togglePin(+d.i),
        express: el => G.deliverExpress(el),
        loadHold: (el, d) => G.loadHold(+d.i, el),
        pkGoShelf: () => {
            closeSheet('hub');
            go('machines/maison#atelier');
        },
        pfGoAtelier: () => {
            closeSheet('hub');
            go('machines/perfume');
        },
        cfGoAtelier: () => {
            closeSheet('hub');
            go('machines/confiserie');
        },
        brGoAtelier: () => {
            closeSheet('hub');
            go('machines/brew');
        },
        epGoAtelier: () => {
            closeSheet('hub');
            closeSheet('order');
            go('machines/epicerie');
        },
        ptGoAtelier: () => {
            closeSheet('hub');
            closeSheet('order');
            go('machines/patisserie');
        },
        dwGoAtelier: () => {
            closeSheet('hub');
            closeSheet('order');
            ui.sel.domTab = 'chai';
            ui.sel['it:domaine'] = 'chai';
            go('village/domaine#chai');
        },
        goAtelierOrders: (el, d) => {
            closeSheet('hub');
            go(d.path);
        },
        dismissTrain: el => confirmTap('dismissTrain', el, 'Partir ?') && G.dismissTruck(),
        dismissBalloon: el => confirmTap('dismissBalloon', el, 'Partir ?') && G.dismissBalloon(),
        dismissBoat: el => confirmTap('dismissBoat', el, 'Partir ?') && G.dismissBoat(),
        loadBoatCrate: (el, d) => G.loadBoatCrate(+d.k, el),
        setBoatPort: (el, d) => G.setBoatPort(d.id),
        foldToggle: (el, d) => toggleFold(d.id, d.ready === '1'),
        agendaToggle: () => {
            try {
                localStorage.setItem('meuhAgenda', agendaOpen() ? '0' : '1');
            } catch {
                /* tant pis : le choix n'est pas retenu */
            }
        },
        mamieGive: (el, d) => G.deliverMamie(el, +d.n || 1),
        mamieGo: (el, d) => +d.i >= 0 && openSheet('machine', { i: +d.i, focus: d.id }),
        armandGive: (el, d) => G.deliverArmand(el, +d.slot || 0),
        armandAsk: (el, d) => G.armandTalk(+d.slot || 0, d.a),
        armandClose: () => closeSheet('armandTalk'),
        armandPick: (el, d) => openSheet('armandPick', { slot: +d.slot || 0 }),
        armandPickTab: (el, d) => (ui.sel.armandPickTab = d.v),
        armandSet: (el, d) => G.setFlagship(d.id, +d.slot || 0) && closeSheet('armandPick'),
        armandGo: (el, d) => {
            closeSheet('hub');
            closeSheet('armandPick');
            closeSheet('armandTalk');
            if (d.path) go(d.path);
        },
        chef: (el, d) => G.deliverChef(d.id, el),
        loadWagon: (el, d) => G.loadSlot(+d.k, el.closest('[data-anchor]')),
        sendBalloon: el => G.sendBalloon(el),
        sendBoat: el => G.sendBoat(el),
        claimGoal: (el, d) => G.claimGoal(+d.k, el),
        giveGoal: (el, d) => G.contributeGoal(+d.k, el),
        claimEvent: el => G.claimEvent(el),
        hubOpen: (el, d) => openSheet('hub', { id: d.id }),
        ordersTab: (el, d) => (ui.sel.ordersTab = d.v),
    });
}
