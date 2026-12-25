// 1.100 (étape 1) : la carte du camping de la vallée.
import { fmt } from '../../core/format.js';
import { state } from '../../core/state.js';
import { CAMPING, CAMP_UPGRADES, STARS, CRAFT_SOUVENIRS } from '../../data/camping.js';
import { KID_WED } from '../../data/family.js';
import { QUALITY } from '../../data/farm.js';
import { jobUnit } from '../../data/campers.js';
import { ITEMS } from '../../data/items.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { ico, art } from '../icons.js';
import { btn, hint, timer } from '../kit.js';
import { closeSheet } from '../sheets.js';
import { foldCard } from '../fold.js';
import { SPRITES } from '../../art/camping.js';

const hasSingleAdultKid = () => G.familyOpen() && G.kids().some(k => G.isAdultKid(k) && !k.spouse);
const matchableRes = r => hasSingleAdultKid() && G.resHearts(r) >= KID_WED.hearts;

// 1.102 : ce que le métier d'un résident apporte au camping, et son panier
export function jobHtml(r, i, vf) {
    const fx = G.jobFx(r);
    if (!fx) return '';
    const h = G.resHearts(r);
    const txt = h ? fx.txt(jobUnit(fx) * h) : `${fx.txt(jobUnit(fx))} par cœur, dès le premier cœur`;
    let basket = '';
    if (fx.basket && h) {
        const ready = G.resBasketReady(r);
        basket = btn(ready ? 'Ramasser' : timer(G.resBasketAt(r)), { act: 'campBasket', data: { i }, kind: ready ? 'green' : '', size: 'sm', disabled: !ready });
    }
    const icon = ico(['ui', fx.basket ? 'basket' : 'star']);
    return vf ? `<div class="vf-line">${icon}<div><b>Son métier au camping</b><small>${txt}.</small></div>${basket}</div>` : `<div class="od-line">${icon}<span><b>Son métier au camping</b><small>${txt}.</small></span>${basket}</div>`;
}
const hearts = n => `<span class="fid">${[1, 2, 3, 4, 5].map(i => `<i class="${n >= i ? 'on' : ''}">♥</i>`).join('')}</span>`;
export function askCard(a, i) {
    const ok = G.resCanAccept();
    return `<div class="card camp-card"><div class="card-head">${ico(['villager', a.look], 'ico big')}<div class="card-main"><div class="card-title">${a.name} ${a.from}</div><div class="card-sub">${a.job.charAt(0).toUpperCase() + a.job.slice(1)} · ${a.tent ? 'a campé chez vous, a adoré, et voudrait revenir s’installer dans une cabane' : 'voudrait s’installer dans une cabane'}</div></div></div>
        <div class="od-foot">${btn(`Accueillir · ${fmt(G.resCabinCost())}${ico(['ui', 'coin'])}`, { act: 'campAccept', data: { i }, kind: ok ? 'green' : '', size: 'sm', disabled: !ok })}${btn('Pas cette fois', { act: 'campDecline', data: { i }, size: 'sm' })}</div></div>`;
}
export function residentCard(r, i) {
    const h = G.resHearts(r);
    const o = r.order;
    const order = o
        ? `<div class="od-line">${ico(['item', o.item])}<span><b>${o.n} × ${ITEMS[o.item].name}</b><small>${fmt(G.resOrderValue(r))} pièces</small></span>${btn('Livrer', { act: 'campDeliver', data: { i }, kind: G.resCanDeliver(r) ? 'green' : '', size: 'sm', disabled: !G.resCanDeliver(r) })}</div>`
        : '<p class="card-sub">Sa prochaine commande arrive bientôt.</p>';
    const gifts = r.likes
        .concat(r.seen ? [r.loved] : [])
        .filter((id, k, a) => a.indexOf(id) === k)
        .map(id => btn(`${ico(['item', id])}${id === r.loved ? ' ♥' : ''}`, { act: 'campGift', data: { i, id }, kind: G.resCanGift(r, id) ? 'green' : '', size: 'sm', disabled: !G.resCanGift(r, id) }))
        .join('');
    const story = r.stories.length ? `<p class="camp-story">${r.stories[r.stories.length - 1]}</p>` : '';
    const sure = G.resConfirming(r);
    const matchTag = matchableRes(r) ? ' <span class="chip ok">Cœur libre</span>' : '';
    return `<div class="card camp-card"><div class="card-head">${ico(['villager', r.look], 'ico big')}<div class="card-main"><div class="card-title">${r.name} ${r.from}${matchTag}</div><div class="card-sub">${r.job.charAt(0).toUpperCase() + r.job.slice(1)} ${hearts(h)}</div></div></div>
        ${jobHtml(r, i)}${order}<div class="od-line"><span><b>Un petit cadeau</b><small>${G.resGiftReady(r) ? 'Ce qu’il aime : un cadeau toutes les 6 h' : 'Revenez plus tard'}${r.seen ? '' : ' · son préféré se révèle à 3 cœurs'}</small></span></div><div class="od-foot">${gifts}</div>
        ${story}<div class="od-foot">${btn(sure ? 'Sûr ? Appuyez encore' : 'Faire partir', { act: 'campLeave', data: { i }, size: 'sm' })}</div></div>`;
}
const COIN = () => ico(['ui', 'coin']);
const costHtml = c =>
    Object.entries(c)
        .map(([k, n]) => (k === 'coins' ? `${fmt(n)}${COIN()}` : `${ico(['item', k])}${n}`))
        .join(' ');
// 1.103 : chaque campeur achète un paquet de la Maison par séjour
function pkLine(g, gi) {
    if (!G.maisonBuilt() || G.maisonTier() < 1) return '';
    if (g.pk) return `<div class="od-line">${ico(['ui', 'maison'])}<span><b>Un paquet de ${esc(G.brandName())}</b><small>Acheté ✓</small></span></div>`;
    const n = state.maison.stock.filter(c => G.canSellToGuest(c, g)).length;
    return `<div class="od-line">${ico(['ui', 'maison'])}<span><b>Un paquet de ${esc(G.brandName())}</b><small>${n ? `${n} paquet${n > 1 ? 's' : ''} lui convien${n > 1 ? 'nent' : 't'}` : g.star != null ? 'Il en veut un d’argent au moins' : 'Aucun paquet sur l’étagère'}</small></span>${btn('Proposer', { act: 'open', data: { sheet: 'pkGuest', g: gi, n: esc(g.name) }, kind: n ? 'green' : '', size: 'sm', disabled: !n })}</div>`;
}
// 1.190 : Souvenir artisanal (envie bonus reliée aux 4 ateliers de Créations)
function craftLine(g, gi) {
    if (!g.craft || !CRAFT_SOUVENIRS[g.craft]) return '';
    const def = CRAFT_SOUVENIRS[g.craft];
    if (g.craftDone) return `<div class="od-line">${ico(def.icon)}<span><b>Souvenir : ${esc(g.craftDone)}</b><small>Offert ✓ · +2 réputation</small></span></div>`;
    const best = G.bestCraftFor(g.craft);
    const price = best ? G.craftPrice(g.craft, g) : 0;
    const evTag = G.eventBoostsCraft(g.craft) ? ' · soirée +30 %' : '';
    return `<div class="od-line">${ico(def.icon)}<span><b>Souvenir : ${def.name}</b><small>${best ? `« ${esc(best.name)} » · ${fmt(price)} pièces · +2 réputation${evTag}` : 'Optionnel · aucune création de cet atelier en stock'}</small></span>${btn('Vendre', { act: 'campSellCraft', data: { g: gi, n: esc(g.name) }, kind: best ? 'gold' : '', size: 'sm', disabled: !best })}</div>`;
}
// 1.104.5 : retrouver le campeur par son nom (si quelqu'un part entre-temps, sa place dans la liste change)
export const guestAt = d => {
    const k = G.campGuests().findIndex(x => x.name === d.n);
    return d.n == null ? +d.g : k;
};
// 1.104.4 : un campeur ravi demande à rester, depuis sa tente
function stayHtml(g, gi) {
    if (!g.ask) return '';
    const ok = G.resCanAccept();
    return `<div class="camp-stay"><b>« J’adore votre camping… je pourrais rester ? »</b><small>${g.name} voudrait ranger sa tente et s’installer pour de bon dans une cabane, comme ${esc(g.ask.job)}. Son métier aidera le camping.</small>
        <div class="od-foot">${btn(`Accueillir · ${fmt(G.resCabinCost())}${ico(['ui', 'coin'])}`, { act: 'campStay', data: { g: gi, n: esc(g.name) }, kind: ok ? 'green' : '', size: 'sm', disabled: !ok })}${btn('Pas cette fois', { act: 'campNoStay', data: { g: gi, n: esc(g.name) }, size: 'sm' })}</div></div>`;
}
export function guestCard(g, gi) {
    const sellable = G.guestSellableCount(g);
    const wants = g.wants
        .map((w, i) => {
            const n = G.wantN(w),
                sold = w.sold || 0,
                k = G.sellNow(g, i);
            const have = state.inventory[w.item] || 0;
            const sub = w.done
                ? `Vendu ✓ · ${fmt(G.priceOf(w.item, g) * n)} pièces`
                : `${fmt(G.priceOf(w.item, g))} pièces l’unité${sold ? ` · ${sold}/${n} vendus` : ''}${G.eventBoosts(w.item) ? ' · ' + G.campEvent().name.toLowerCase() : ''}${k ? '' : ` · ${have ? 'pas assez beau' : 'pas en stock'}`}`;
            return `<div class="od-line">${ico(['item', w.item])}<span><b>${n > 1 ? `${n} × ` : ''}${ITEMS[w.item].name}${w.q ? ` <em class="q-tag q${w.q}">${QUALITY[w.q].name} ou mieux</em>` : ''}</b><small>${sub}</small></span>${w.done ? '' : btn(k ? `Vendre ×${k}` : 'Vendre', { act: 'campSell', data: { g: gi, n: esc(g.name), i }, kind: k ? 'green' : '', size: 'sm', disabled: !k })}</div>`;
        })
        .join('');
    const sellAllBtn = sellable >= 2 ? `<div class="od-foot">${btn(`Tout vendre (${sellable})`, { act: 'campSellAll', data: { g: gi, n: esc(g.name) }, kind: 'gold', size: 'sm', icon: ['ui', 'coin'] })}</div>` : '';
    return `<div class="card camp-card"><div class="card-head">${ico(['villager', g.look], 'ico big')}<div class="card-main"><div class="card-title">${g.star != null ? ico(['ui', 'star']) : ''}${g.name} ${g.from}</div><div class="card-sub">${G.guestTitle(g)} · repart dans ${timer(g.leave)}</div></div></div>${stayHtml(g, gi)}${g.say ? `<p class="camp-say">« ${g.say} »</p>` : ''}${sellAllBtn}${wants}${craftLine(g, gi)}${pkLine(g, gi)}${g.star != null ? hint(`Campeur remarquable : produits d’argent au moins, payés ×${STARS.pay}, et un gros pourboire s’il repart ravi.`) : g.visits > 1 ? hint('Un habitué : son pourboire grandit à chaque séjour.') : ''}</div>`;
}
const UP_ART = { water: 'well', sanitary: 'toilets', common: 'pavilion', play: 'swing', shop: 'shop', chalets: 'chalets', brasero: 'brasero', terroirs: 'terroirs' };
export function upsHtml() {
    const left = Object.entries(CAMP_UPGRADES).filter(([id]) => !G.campUp(id));
    const done = Object.keys(CAMP_UPGRADES).length - left.length;
    const ups = left
        .map(([id, u]) => `<div class="od-line"><i class="ico big">${SPRITES[UP_ART[id]]()}</i><span><b>${u.name}</b><small>${u.desc}</small></span>${btn(costHtml(u.cost), { act: 'campUp', data: { id }, kind: G.upCan(id) ? 'green' : '', size: 'sm', disabled: !G.upCan(id) })}</div>`)
        .join('');
    return ups ? `${ups}${done ? `<p class="card-sub">Déjà installés : ${done} sur ${done + left.length}.</p>` : ''}` : '<p class="card-sub">Tous les aménagements sont faits : le camping est complet.</p>';
}
// 1.131 : un résident en une ligne ; sa fiche s'ouvre d'un appui
function resLine(r, i) {
    const ready = G.resCanDeliver(r);
    const sub = [r.job, ready ? 'commande prête' : '', G.resGiftReady(r) ? 'cadeau possible' : '', matchableRes(r) ? 'cœur libre' : ''].filter(Boolean).join(' · ');
    return `<div class="vl-row" data-act="campOne" data-kind="res" data-i="${i}" role="button" tabindex="0"><div class="avatar xs">${art('villager', r.look)}</div><div class="vl-main"><b>${esc(r.name)}</b><span class="vl-sub"><small class="vl-job">${esc(sub)}</small></span></div>${ready ? `<span class="vl-flag">${ico(['item', r.order.item])}</span>` : ''}<span class="vl-go">›</span></div>`;
}
// 1.266 : un campeur en une ligne : ce qu'il cherche, ce qu'on a déjà, et la vente d'un appui. Le reste est dans sa fiche.
function guestLine(g, gi) {
    const n = G.guestSellableCount(g);
    const wants = g.wants
        .map((w, i) => {
            const st = w.done ? 'done' : G.canSell(g, i) ? 'ok' : 'short';
            return `<span class="cg-want ${st}" title="${esc(ITEMS[w.item].name)}">${ico(['item', w.item])}${w.done ? ico(['ui', 'check'], 'ico cg-ok') : `<b>${G.wantN(w) - (w.sold || 0)}</b>`}</span>`;
        })
        .join('');
    const tag = g.ask ? '<em class="cg-tag">voudrait rester</em>' : g.star != null ? '<em class="cg-tag">remarquable</em>' : '';
    return `<div class="vl-row cg-row${g.star != null ? ' star' : ''}" data-act="campOne" data-kind="guest" data-i="${gi}" data-n="${esc(g.name)}" role="button" tabindex="0"><div class="avatar xs">${art('villager', g.look)}</div><div class="vl-main"><b>${esc(g.name)}${tag}</b><small class="vl-job">${esc(G.guestTitle(g))} · ${timer(g.leave)}</small><span class="cg-wants">${wants}</span></div>${n ? btn(`Vendre (${n})`, { act: 'campSellAll', data: { g: gi, n: esc(g.name) }, kind: 'gold', size: 'sm' }) : '<span class="vl-go">›</span>'}</div>`;
}
const askLine = (a, i) =>
    `<div class="vl-row" data-act="campOne" data-kind="ask" data-i="${i}" role="button" tabindex="0"><div class="avatar xs">${art('villager', a.look)}</div><div class="vl-main"><b>${esc(a.name)} ${esc(a.from)}</b><small class="vl-job">${esc(a.job)}</small></div><span class="vl-go">›</span></div>`;
const listCard = (title, extra, rows) => `<div class="card camp-card cg-card"><div class="cg-head"><b>${title}</b><small>${extra}</small></div><div class="vl-list">${rows}</div></div>`;
export const askRows = () => (G.campAsks().length ? listCard('Au portail', 'ils voudraient une cabane', G.campAsks().map(askLine).join('')) : '');
export function guestRows() {
    const gs = G.campGuests();
    return listCard('Campeurs', `${gs.length} sur ${G.campPitches()} emplacements`, gs.map(guestLine).join('') || '<p class="card-sub">Un campeur arrive bientôt.</p>');
}
export function residentRows() {
    const res = G.campRes();
    if (!res.length) return '';
    const n = res.filter(r => G.resCanDeliver(r)).length;
    return foldCard('campRes', ['ui', 'house'], 'Résidents', `${n ? `${n} commande${n > 1 ? 's' : ''} prête${n > 1 ? 's' : ''} · ` : ''}${res.length}/12`, `<div class="vl-list">${res.map(resLine).join('')}</div>`);
}
export function campingCard() {
    if (!G.campOpen()) return null;
    if (!G.campBuilt()) {
        const ok = G.canBuildCamp();
        return `<div class="card camp-card"><div class="card-head">${ico(['ui', 'tent'], 'ico big')}<div class="card-main"><div class="card-title">Le camping de la vallée</div><div class="card-sub">${CAMPING.pitches} emplacements et un feu de camp : des campeurs de passage viennent planter leur tente et acheter vos produits.</div></div></div>
            <div class="od-foot">${btn(`Aménager · ${costHtml(CAMPING.cost)}`, { act: 'buildCamp', kind: ok ? 'green' : '', size: 'sm', disabled: !ok })}</div></div>`;
    }
    return `<div class="camps">${askRows()}${guestRows()}${residentRows()}</div>`;
}
export function setupCamping() {
    actions({
        buildCamp: el => G.buildCamp(el),
        campPitch: () => G.addPitch(),
        campUp: (_, d) => G.buyUp(d.id),
        campTill: el => G.collectTill(el),
        campCollectAll: el => G.collectAllCamp(el),
        campSell: (el, d) => guestAt(d) >= 0 && G.sellTo(guestAt(d), +d.i, el),
        campSellAll: (el, d) => guestAt(d) >= 0 && G.sellAllTo(guestAt(d), el),
        campSellCraft: (el, d) => guestAt(d) >= 0 && G.sellCraftTo(guestAt(d), el),
        campfireGo: (el, d) => G.runCampfire(d.id, el),
        campAccept: (el, d) => G.resAccept(+d.i, el),
        campStay: (el, d) => guestAt(d) >= 0 && G.resAcceptGuest(guestAt(d), el) && closeSheet('campone'),
        campNoStay: (_, d) => guestAt(d) >= 0 && G.resDeclineGuest(guestAt(d)),
        campDecline: (_, d) => G.resDecline(+d.i),
        campDeliver: (el, d) => G.resDeliver(+d.i, el),
        campGift: (el, d) => G.resGift(+d.i, d.id, el),
        campLeave: (_, d) => G.resLeave(+d.i),
        campBasket: (el, d) => G.resBasket(+d.i, el),
    });
}
