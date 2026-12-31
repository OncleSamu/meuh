// 1.101 : la carte du camping de la vallée. Un vrai terrain, tout près de la ferme : les emplacements avec leurs tentes, les cabanes
// des résidents, les aménagements, le feu de camp, la Maison et la tente de la fête. On touche un campeur pour lui parler.
import { fmt, dec } from '../../core/format.js';
import { CAMPING, CAMP_UPGRADES, EVENT_BONUS, CAMP_REP, CAMPFIRE_THEMES } from '../../data/camping.js';
import { now } from '../../core/clock.js';
import { PALETTES } from '../../data/maison.js';
import { state } from '../../core/state.js';
import * as G from '../../systems/index.js';
import { blocks, actions, esc } from '../dom.js';
import { ico } from '../icons.js';
import { btn, hint, bar, timer } from '../kit.js';
import { defineView, go } from '../app.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { SPRITES, TENT_COLORS, CABIN_COLORS, sceneBg } from '../../art/camping.js';
import { campingCard, askCard, residentCard, guestCard, upsHtml, askRows, guestRows, residentRows } from './camping.js';
import '../sheets/resfiche.js';

// 1.266 : les positions sont en unités du dessin (360 de large). Le terrain ne montre que les rangées utiles :
// une rangée de cabanes par six résidents, une rangée de tentes par quatre emplacements (avec celui qu'on peut acheter).
const W = 360;
const COLS = [44, 122, 238, 316]; // les tentes, de part et d'autre du chemin
const CABX = [32, 84, 136, 224, 276, 328];
const AMEN = [
    ['water', 'well', 34],
    ['sanitary', 'toilets', 92],
    ['common', 'pavilion', 151],
    ['play', 'swing', 210],
    ['shop', 'shop', 269],
    ['terroirs', 'terroirs', 327],
];
const PROFILE_COLOR = { fisher: '#3f8fd0', hiker: '#4aa860', family: '#e2582f', gourmet: '#5fb0a8', artist: '#a864c8', couple: '#e8789a' };
export function campLayout(nCabins, nPitches) {
    const cabins = [],
        pitches = [];
    const amen = 70;
    let y = amen + 66;
    for (let k = 0; k < Math.ceil(nCabins / 6); k++, y += 62) cabins.push(y);
    const brook = y - 12;
    y = brook + 48;
    for (let k = 0; k < Math.ceil(nPitches / 4); k++, y += 72) pitches.push(y);
    const place = y - 18;
    return { amen, cabins, brook, pitches, place, h: place + 118 };
}
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

let H = 560;
function spot(x, y, w, inner, { act, data = {}, cls = '', label = '' } = {}) {
    const d = Object.entries(data).map(([k, v]) => ` data-${k}="${v}"`).join('');
    const tag = act ? 'button' : 'div';
    return `<${tag} class="cm-spot ${cls}" style="left:${((x / W) * 100).toFixed(2)}%;top:${((y / H) * 100).toFixed(2)}%;width:${((w / W) * 100).toFixed(2)}%"${act ? ` data-act="${act}"${d}` : ''}${label ? ` aria-label="${esc(label)}"` : ''}>${inner}</${tag}>`;
}
const bubble = (inner, cls = '') => `<span class="cm-bub ${cls}">${inner}</span>`;
const avatar = look => `<span class="cm-av">${ico(['villager', look], 'ico')}</span>`;

function sceneHtml() {
    const gs = G.campGuests(),
        res = G.campRes(),
        asks = G.campAsks();
    const pal = state.maison ? PALETTES[state.maison.palette] || PALETTES[0] : PALETTES[0];
    const out = [];
    const lights = [];
    const glow = (cls, x, y) => lights.push(`<span class="cm-glow ${cls}" style="left:${((x / W) * 100).toFixed(2)}%;top:${((y / H) * 100).toFixed(2)}%"></span>`);
    const lots = Math.min(12, res.length + 1);
    const nPitch = G.campPitches();
    const L = campLayout(lots, Math.min(CAMPING.maxPitches, nPitch + 1));
    H = L.h;
    // 1.202 : la nuit du camping suit l'heure de la ferme, comme le ciel et le champ (html.night, posé par scene.js)
    // les aménagements : bâtis, ou en transparence avec un « + »
    const amen = (id, sprite, x, y, w) => {
        const own = G.campUp(id);
        const till = id === 'shop' && own ? G.tillAmount() : 0;
        const cash = till > 0;
        out.push(
            spot(x, y, w, SPRITES[sprite]() + (cash ? bubble(ico(['ui', 'coin']), 'ready') : !own ? bubble('+', `plus${G.upCan(id) ? ' can' : ''}`) : ''), {
                act: cash ? 'campTill' : 'open',
                data: cash ? {} : { sheet: 'campups' },
                cls: `${own ? 'own' : 'ghost'} amen-${id}`,
                label: own ? (cash ? `Encaisser ${till} pièces` : CAMP_UPGRADES[id].name) : `Aménager : ${CAMP_UPGRADES[id].name}`,
            }),
        );
    };
    AMEN.forEach(([id, sprite, x]) => amen(id, sprite, x, L.amen, 52));
    // les cabanes des résidents, et un terrain à bâtir pour le prochain
    res.forEach((r, i) => {
        const x = CABX[i % 6],
            y = L.cabins[Math.floor(i / 6)];
        const ready = G.resCanDeliver(r) || (G.resGiftReady(r) && r.likes.some(id => G.haveQ(id, 0) >= 1));
        const bub = G.resBasketReady(r) ? bubble(ico(['ui', 'basket']), 'ready') : r.order && G.resCanDeliver(r) ? bubble(ico(['item', r.order.item]), 'ready') : ready ? bubble('♥', 'ready') : '';
        glow('win', x, y + 8);
        out.push(spot(x, y, 52, SPRITES.cabin(CABIN_COLORS[hash(r.id) % CABIN_COLORS.length]) + avatar(r.look) + bub, { act: 'campOne', data: { kind: 'res', i }, cls: 'cabin', label: r.name }));
    });
    if (res.length < 12) out.push(spot(CABX[res.length % 6], L.cabins[Math.floor(res.length / 6)] + 4, 46, SPRITES.lot(), { cls: 'static' }));
    // les emplacements et les tentes
    for (let i = 0; i < L.pitches.length * 4; i++) {
        const x = COLS[i % 4],
            y = L.pitches[Math.floor(i / 4)];
        const g = gs[i];
        if (g) {
            const next = g.wants.find(w => !w.done);
            const ready = g.wants.some((w, j) => G.canSell(g, j)) || G.canSellCraft(g);
            // 1.104.4 : un campeur qui demande à rester lève une bulle « cabane »
            const bub = g.ask ? bubble(ico(['ui', 'house']), 'ready stay') : next ? bubble(ico(['item', next.item]), ready ? 'ready' : '') : G.canSellCraft(g) ? bubble(ico(['ui', 'sparkle']), 'ready') : bubble(ico(['ui', 'check']));
            const star = g.star != null ? `<span class="cm-star">${ico(['ui', 'star'])}</span>` : g.visits > 1 ? `<span class="cm-visits">×${g.visits}</span>` : '';
            glow('win', x, y + 6);
            out.push(
                spot(x, y, 70, SPRITES.tent(PROFILE_COLOR[g.profile] || TENT_COLORS[hash(g.name) % TENT_COLORS.length], g.profile) + avatar(g.look) + bub + star, {
                    act: 'campOne',
                    data: { kind: 'guest', i, n: esc(g.name) },
                    cls: `tent${g.star != null ? ' star' : ''}`,
                    label: g.name,
                }),
            );
        } else if (i < nPitch) out.push(spot(x, y, 66, SPRITES.pitchOpen(), { cls: 'pitch static' }));
        else if (i === nPitch && G.pitchCost())
            out.push(
                // 1.104.5 : on confirme l'achat dans une petite fenêtre (avant : acheté d'un seul appui, ou rien sans le dire)
                spot(x, y, 66, SPRITES.pitchOpen() + bubble('+', 'plus'), {
                    act: 'open',
                    data: { sheet: 'campPitchBuy' },
                    cls: `pitch buy${G.canAddPitch() ? ' can' : ''}`,
                    label: `Un emplacement de plus, ${fmt(G.pitchCost())} pièces`,
                }),
            );
        else if (i < CAMPING.maxPitches) out.push(spot(x, y, 66, SPRITES.pitchLocked(), { cls: 'pitch static far' }));
    }
    // la place du camping : le feu au milieu, la guinguette, les chalets des terroirs, la Maison et la grande tente autour
    const py = L.place;
    amen('chalets', 'chalets', 44, py + 14, 58);
    amen('brasero', 'brasero', 316, py + 14, 58);
    // 1.190 : le feu de camp devient interactif pour lancer les Veillées !
    const fireHot = G.campfireReady() && CAMPFIRE_THEMES.some(t => G.campfireCan(t.id));
    out.push(
        spot(180, py + 26, 52, SPRITES.fire() + (fireHot ? bubble(ico(['ui', 'sparkle']), 'ready') : ''), {
            act: 'open',
            data: { sheet: 'campfire' },
            cls: 'fire',
            label: 'Veillée au feu de camp',
        }),
    );
    glow('fire', 180, py + 28);
    const mReady = G.maisonReady();
    out.push(
        spot(44, py + 78, 62, SPRITES.stall(pal) + (G.maisonBuilt() ? (mReady ? bubble('!', 'ready') : '') : bubble('+', 'plus')), {
            act: 'campHub',
            data: { id: 'maison' },
            cls: G.maisonBuilt() ? 'own' : 'ghost',
            label: G.maisonBuilt() ? G.brandName() : 'Fonder la Maison',
        }),
    );
    out.push(
        spot(316, py + 78, 66, SPRITES.marquee() + (G.canValleeFete() ? bubble('!', 'ready') : ''), {
            act: 'campHub',
            data: { id: 'fete' },
            cls: G.valleeDone() ? 'own' : 'ghost-soft',
            label: 'La fête de la vallée',
        }),
    );
    out.push(spot(180, py + 92, 92, SPRITES.sign(), { cls: 'static' }));
    // les voyageurs qui demandent à s'installer, au portail
    asks.forEach((a, i) =>
        out.push(
            spot([112, 248, 86][i] || 112, py + (i === 2 ? 58 : 92), 32, `<span class="cm-av big">${ico(['villager', a.look], 'ico')}</span>${bubble('?', 'ready')}`, {
                act: 'campOne',
                data: { kind: 'ask', i },
                cls: 'ask',
                label: `${a.name} voudrait s’installer`,
            }),
        ),
    );
    const ev = G.campEvent();
    const ribbon = `<button class="cm-event" data-act="open" data-sheet="campevent">${ico(['ui', 'sparkle'])}Aujourd’hui · ${ev.name}</button>`;
    // 1.104.5 : la nuit assombrit le sol et les dessins, pas les bulles ni les visages
    return `${ribbon}<div class="cm-scene" style="aspect-ratio:${W} / ${H}">${sceneBg(L)}<div class="cm-night"></div>${out.join('')}${lights.join('')}</div>`;
}

const BONUS_TXT = {
    gap: c => `arrivées +${c} %`,
    stay: c => `séjours +${c} %`,
    tip: c => `pourboires +${c} points`,
    pay: c => `prix +${c} %`,
    fish: c => `poisson +${c} %`,
    till: c => `épicerie +${c} %`,
    xp: c => `expérience +${c} %`,
    order: c => `commandes +${c} %`,
    star: c => `remarquables +${c} points`,
};
// 1.131 : la réputation du camping
export function repHtml() {
    const rep = G.campRep(),
        t = G.campRepTier(),
        nx = G.campRepNext();
    const from = CAMP_REP.tiers[t].n;
    const fx = t ? ` · pourboires +${Math.round(CAMP_REP.tip * t * 100)} %, remarquables +${Math.round(CAMP_REP.starChance * t * 100)} points` : '';
    return `<div class="od-line cm-rep">${ico(['ui', 'trophy'])}<span><b>${G.campRepName()}</b><small>${nx ? `${rep - from} / ${nx.n - from} vers « ${nx.name} »` : 'Le plus beau camping de la région'}${fx}</small>${nx ? bar((rep - from) / (nx.n - from), 'thin') : ''}</span></div>`;
}
function infoHtml() {
    const till = G.tillAmount();
    const colN = G.campCollectCount();
    const fireHot = G.campfireReady() && CAMPFIRE_THEMES.some(t => G.campfireCan(t.id));
    const fireLeft = G.campfireLeft();
    const bonus = Object.entries(BONUS_TXT)
        .map(([k, f]) => [G.resBonus(k), f])
        .filter(([v]) => v > 0)
        .map(([v, f]) => f(Math.round(v * 100)));
    const fx = bonus.length ? `<p class="card-sub">Grâce aux résidents : ${bonus.join(', ')}.</p>` : '';
    const collect =
        colN > 1
            ? btn(`Tout ramasser (${colN})`, { act: 'campCollectAll', kind: 'gold', size: 'sm', icon: ['ui', 'basket'] })
            : till > 0
              ? btn(`Encaisser ${fmt(till)}${ico(['ui', 'coin'])}`, { act: 'campTill', kind: 'gold', size: 'sm' })
              : '';
    return `<div class="card camp-card">${repHtml()}${fx}
        ${hint('Touchez une tente pour vendre au campeur ce qu’il cherche, une cabane pour son résident, ou le feu de camp pour lancer une veillée.')}
        <div class="od-foot camp-acts">${collect}
            ${btn(fireLeft ? `Veillée · ${timer(now() + fireLeft)}` : 'Veillée au feu', { act: 'open', data: { sheet: 'campfire' }, kind: fireHot ? 'green' : '', size: 'sm', icon: ['ui', 'sparkle'] })}
            ${btn('Aménagements', { act: 'open', data: { sheet: 'campups' }, size: 'sm' })}
        </div></div>`;
}
function renderCamp(el) {
    if (!G.campOpen()) return blocks(el, [['closed', `<div class="card"><p class="card-sub">Le camping de la vallée ouvre au niveau ${CAMPING.lvl}.</p></div>`]]);
    if (!G.campBuilt()) return blocks(el, [['build', campingCard()]]);
    blocks(el, [
        ['scene', sceneHtml()],
        ['info', infoHtml()],
        ['asks', askRows()],
        ['guests', guestRows()],
        ['res', residentRows()],
    ]);
}
defineView('village/camping', renderCamp);

defineSheet('campone', {
    title: o => (o.kind === 'guest' ? 'Un campeur' : o.kind === 'res' ? 'Un résident' : 'Un voyageur'),
    render(o) {
        const i = +o.i;
        if (o.kind === 'guest') {
            // 1.104.5 : par son nom, pour ne jamais montrer un autre campeur
            const k = o.n != null ? G.campGuests().findIndex(x => x.name === o.n) : i;
            return k >= 0 && G.campGuests()[k] ? guestCard(G.campGuests()[k], k) : '<p class="empty">Ce campeur est reparti.</p>';
        }
        if (o.kind === 'res') return G.campRes()[i] ? residentCard(G.campRes()[i], i) : '<p class="empty">Ce résident n’est plus là.</p>';
        return G.campAsks()[i] ? askCard(G.campAsks()[i], i) : '<p class="empty">Ce voyageur est reparti.</p>';
    },
});
// 1.190 : tiroir des Veillées au Feu de Camp
defineSheet('campfire', {
    title: 'Veillée au feu de camp',
    render() {
        const left = G.campfireLeft();
        const wood = state.inventory.wood || 0;
        const brasero = G.campUp('brasero');
        const couple = !!(state.family && state.family.kids && state.family.kids.some(k => k.spouse));
        const rows = CAMPFIRE_THEMES.map(t => {
            const offer = G.campfireOffer(t);
            const ok = G.campfireCan(t.id);
            const woodCls = wood >= t.wood ? 'ok' : 'short';
            const offerTxt = offer ? `« ${esc(offer.name)} »` : '1 boisson, plat ou douceur requis';
            return `<div class="cf-fire-row">
                <div class="od-line">${ico(t.icon, 'ico big')}<span><b>${t.name}</b><small>${t.desc}</small><small><span class="${woodCls}">${ico(['item', 'wood'])}${Math.min(wood, t.wood)}/${t.wood}</span> · <span class="${offer ? 'ok' : 'short'}">${offerTxt}</span></small></span>
                ${btn('Allumer', { act: 'campfireGo', data: { id: t.id }, kind: ok ? 'gold' : '', size: 'sm', disabled: !ok })}</div>
            </div>`;
        }).join('');
        return `<div class="card camp-card">
            <p class="card-sub">${left ? `Prochaine veillée possible dans ${timer(now() + left)}.` : 'Choisissez un thème pour rassembler campeurs et résidents autour du feu !'}</p>
            ${brasero ? '<p class="card-sub"><b>Brasero et Guinguette actif</b> : recharge 8 h et +25 % sur tous les bonus.</p>' : ''}
            ${couple ? '<p class="card-sub"><b>Visite familiale</b> : vos enfants mariés passent à la veillée (+2 réputation et +25 % d’expérience).</p>' : ''}
            ${rows}
        </div>`;
    },
});
defineSheet('campPitchBuy', {
    title: 'Un emplacement de plus',
    render() {
        const cost = G.pitchCost();
        if (!cost) return '<p class="empty">Le camping a tous ses emplacements.</p>';
        const ok = G.canAddPitch();
        return `<div class="card camp-card"><p class="card-sub">Une tente de plus, donc un campeur de plus à la fois. Le camping en a ${G.campPitches()} sur ${CAMPING.maxPitches}.</p>
            <div class="od-foot">${btn(`Acheter · ${fmt(cost)}${ico(['ui', 'coin'])}`, { act: 'campPitchOk', kind: ok ? 'green' : '', disabled: !ok })}</div>${ok ? '' : `<p class="card-sub">Il manque ${fmt(cost - state.money)} pièces.</p>`}</div>`;
    },
});
defineSheet('campevent', {
    title: 'Les soirées du camping',
    render: () => {
        const ev = G.campEvent();
        return `<div class="card camp-card"><div class="card-title">Aujourd’hui : ${ev.name}</div><p class="card-sub">${ev.txt} au camping (×${dec(EVENT_BONUS)}). Chaque jour, une nouvelle soirée :</p>${CAMP_EVENTS_LIST()}</div>`;
    },
});
const CAMP_EVENTS_LIST = () =>
    G.campEventsAll()
        .map(e => `<div class="od-line${e.id === G.campEvent().id ? ' on' : ''}">${ico(['ui', 'sparkle'])}<span><b>${e.name}</b><small>${e.txt}</small></span></div>`)
        .join('');
defineSheet('campups', {
    title: 'Aménagements du camping',
    render: () => {
        const pitch = G.pitchCost()
            ? `<div class="od-line">${ico(['ui', 'tent'], 'ico big')}<span><b>Un emplacement de plus</b><small>Une tente et un campeur de plus à la fois. Le camping en a ${G.campPitches()} sur ${CAMPING.maxPitches}.</small></span>${btn(`${fmt(G.pitchCost())}${ico(['ui', 'coin'])}`, { act: 'campPitch', kind: G.canAddPitch() ? 'green' : '', size: 'sm', disabled: !G.canAddPitch() })}</div>`
            : '';
        return `<div class="card camp-card camp-ups">${pitch}${upsHtml()}</div>`;
    },
});

export function setupCampMap() {
    actions({
        campPitchOk: () => G.addPitch() && closeSheet('campPitchBuy'),
        campOne: (el, d) => (d.kind === 'res' ? openSheet('resFiche', { i: +d.i, tab: 'friend' }) : openSheet('campone', { kind: d.kind, i: +d.i, n: d.n })),
        campHub: (el, d) => (d.id === 'maison' ? go('machines/maison') : openSheet('hub', { id: d.id })),
    });
}
