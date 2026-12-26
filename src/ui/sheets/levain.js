// Le levain (1.272) : son bocal, le repas du jour, ce qu'il apporte aux pains et les morceaux donnés aux voisins.
// La fiche s'ouvre depuis le four à pain, ou depuis l'Atelier quand il a faim.
import { state, lvOk } from '../../core/state.js';
import { fmt, s } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { MACHINES, RECIPES } from '../../data/machines.js';
import { RIVALS, VILLAGERS } from '../../data/village.js';
import { LEVAIN, LEVAIN_BREADS, LEVAIN_EXTRAS, LEVAIN_FLOURS, LEVAIN_KINDS, LEVAIN_TIERS } from '../../data/levain.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { art, artImg, ico } from '../icons.js';
import { bar, btn, card, empty, section } from '../kit.js';
import { foldCard } from '../fold.js';
import { ui } from '../app.js';
import { defineSheet } from '../sheets.js';
import { renameBtn } from './rename.js';

const TASTES = [
    ['doux', 'Doux'],
    ['corse', 'Corsé'],
    ['parfume', 'Parfumé'],
];
const tierName = () => LEVAIN_TIERS[G.levainTier()].name;
const kindName = k => LEVAIN_KINDS[k].name;

const stateText = () =>
    G.levainAsleep()
        ? `Il dort. ${G.levainWakeNeed() - G.levain().wake > 1 ? `Deux repas, un par jour, le réveilleront.` : 'Encore un repas, et il se réveille.'}`
        : !G.levainFed()
          ? 'Il a faim.'
          : G.levainFit()
            ? 'Il déborde de santé. Prochain repas demain.'
            : 'Il bulle doucement. Prochain repas demain.';

// ---------------- les deux portes d'entrée ----------------
// une carte dans la fiche du four à pain
export function levainRow() {
    if (!G.levainOpen()) return '';
    if (!G.levain())
        return card({
            icon: ['ui', 'lv_leve_doux_0'],
            title: 'Le levain',
            sub: 'Un bocal à nourrir chaque jour : il donne son goût à vos pains',
            side: btn('Commencer', { act: 'open', data: { sheet: 'levain' }, kind: 'green', size: 'sm' }),
        });
    return card({
        icon: G.levainArt(),
        title: esc(G.levainName()),
        sub: G.levainAsleep() ? 'Il dort : vos pains attendent son réveil' : `${tierName()}, ${kindName(G.levainKind()).toLowerCase()} · pains +${G.levainPct()} %`,
        side: btn(G.levainFed() ? 'Voir' : 'Nourrir', { act: 'open', data: { sheet: 'levain' }, kind: G.levainFed() ? '' : 'gold', size: 'sm' }),
    });
}
// une ligne dans l'Atelier, seulement quand il attend son repas
export const levainCall = () =>
    G.levainHungry()
        ? `<div class="card lv-call">${ico(G.levainArt(), 'ico big')}<div class="card-main"><div class="card-title">${esc(G.levainName())} ${G.levainAsleep() ? 'dort' : 'a faim'}</div></div>${btn('Nourrir', { act: 'open', data: { sheet: 'levain' }, kind: 'gold', size: 'sm' })}</div>`
        : '';

// ---------------- le repas ----------------
// une farine se montre dès qu'on sait la moudre ; une douceur dès que son niveau est ouvert
const flours = () => Object.keys(LEVAIN_FLOURS).filter(id => state.inventory[id] > 0 || G.recipeUnlocked(id));
const extras = () => Object.keys(LEVAIN_EXTRAS).filter(id => state.inventory[id] > 0 || lvOk(ITEMS[id]));
function picked() {
    const last = (G.levain() && G.levain().meal) || [];
    const sel = (ui.sel.levain ||= {});
    const F = flours();
    if (!F.includes(sel.f)) sel.f = F.includes(last[0]) ? last[0] : F.find(id => state.inventory[id] >= LEVAIN.flour) || F[0] || 'flour';
    if (sel.x && !extras().includes(sel.x)) sel.x = null;
    return sel;
}
const tasteOf = t => {
    const top = Math.max(...Object.values(t));
    return TASTES.filter(([k]) => t[k] === top)
        .map(([, n]) => n.toLowerCase())
        .join(', ');
};
const food = (id, on, need, act, t) =>
    `<button class="pick-cell lv-food${on ? ' on' : ''}${(state.inventory[id] || 0) >= need ? '' : ' short'}" data-act="${act}" data-id="${id}" aria-pressed="${on}"><span class="pc-art">${artImg('item', id)}</span><b>${ITEMS[id].name}</b><small>${tasteOf(t)}</small><small>${fmt(state.inventory[id] || 0)} en stock</small></button>`;

function mealHtml() {
    const fed = G.levainFed();
    if (fed) return '';
    const p = picked();
    const X = extras();
    return `${section(G.levain() ? 'Son repas du jour' : 'Son premier repas')}
        <div class="pick-grid lv-foods">${flours()
            .map(id => food(id, p.f === id, LEVAIN.flour, 'levainFlour', LEVAIN_FLOURS[id]))
            .join('')}</div>
        ${X.length ? `<p class="card-sub lv-extra">Une douceur, si vous voulez :</p><div class="pick-grid lv-foods">${X.map(id => food(id, p.x === id, 1, 'levainExtra', LEVAIN_EXTRAS[id])).join('')}</div>` : ''}`;
}
// au pied du tiroir : ce que ce repas va donner, et le bouton, visibles sans défiler
function mealFoot() {
    if (!G.levainOpen() || G.levainFed()) return '';
    const p = picked();
    const ok = G.levainCan(p.f, p.x);
    const now = G.levain() ? G.levainKind() : null,
        next = G.levainKindAfter(p.f, p.x);
    const miss = !((state.inventory[p.f] || 0) >= LEVAIN.flour) ? p.f : p.x;
    const say = !ok
        ? `Pas assez de ${ITEMS[miss].name.toLowerCase()}.${miss === p.f && RECIPES[miss] ? ` Elle se moud au ${MACHINES[RECIPES[miss].machine].name.toLowerCase()}.` : ''}`
        : now && next === now
          ? `Avec ce repas, il reste ${kindName(next).toLowerCase()}.`
          : `Avec ce repas, il ${now ? 'devient' : 'sera'} ${kindName(next).toLowerCase()}.`;
    return `<p class="card-sub center lv-say">${say}</p>
        ${btn(`${G.levain() ? 'Nourrir' : 'Commencer le levain'} <span class="cost">${ico(['item', p.f])}${LEVAIN.flour}${p.x ? ` ${ico(['item', p.x])}1` : ''}</span>`, { act: 'levainFeed', kind: G.levain() ? 'gold' : 'green', wide: true, disabled: !ok })}`;
}

// ---------------- ce qu'il apporte ----------------
function giftHtml() {
    const k = G.levainKind(),
        K = LEVAIN_KINDS[k],
        n = G.levain().n,
        t = G.levainTier(),
        next = LEVAIN_TIERS[t + 1],
        sh = G.levainShares(),
        T = LEVAIN_TIERS[t];
    const fans = K.fans.filter(G.villagerHere);
    const tastes = `<div class="lv-tastes">${TASTES.map(([id, name]) => `<span>${name}</span>${bar(sh[id], 'lv-t-' + id)}`).join('')}</div>`;
    return `<div class="card lv-kind"><div class="card-main"><div class="card-title">${K.name}</div><div class="card-sub">${K.text}</div>${tastes}</div></div>
        <div class="card lv-kind"><div class="card-main"><div class="card-title">${G.levainAsleep() ? 'Ses effets attendent son réveil' : `Vos pains se vendent ${G.levainPct()} % plus cher`}</div>
            ${
                fans.length
                    ? `<div class="card-sub">Ils aiment ce goût : +${T.pts} d’amitié pour un pain livré ou offert</div><div class="lv-fans">${fans.map(v => `<span title="${VILLAGERS[v].name}">${artImg('villager', v)}</span>`).join('')}</div>`
                    : k === 'equilibre'
                      ? `<div class="card-sub">Son équilibre compte pour ${LEVAIN.balanced} %. Aucun habitant ne le préfère.</div>`
                      : ''
            }
            <div class="card-sub">${next ? `Encore ${next.at - n} repas avant « ${next.name} » : +${next.pct + (k === 'equilibre' ? LEVAIN.balanced : 0)} %` : `${fmt(n)} repas : il a tout son âge`}</div>${next ? bar((n - T.at) / (next.at - T.at)) : ''}</div></div>`;
}

function shareHtml() {
    const given = RIVALS.filter((r, k) => G.levainGivenTo(k)).length;
    const open = G.levainShareOpen();
    const T = LEVAIN_TIERS[LEVAIN.shareTier];
    const body = `<p class="card-sub">${
        open ? 'Un morceau par jour, un seul par ferme. Si le vôtre s’endort, ils vous en rendent : un repas suffit alors à le réveiller.' : `Quand il sera « ${T.name} » (${T.at} repas), vous pourrez en donner un morceau à chaque ferme voisine.`
    }</p>${
        open
            ? RIVALS.map((r, k) =>
                  card({
                      icon: ['villager', r.avatar],
                      title: r.owner,
                      sub: G.levainGivenTo(k) ? 'En garde un morceau' : r.name,
                      side: G.levainGivenTo(k) ? ico(['ui', 'check']) : btn('Offrir', { act: 'levainShare', data: { k }, size: 'sm', disabled: !G.levainShareReady() }),
                  }),
              ).join('')
            : ''
    }`;
    return foldCard('levainShare', ['ui', 'heart'], 'Un morceau pour les voisins', open ? `${given} sur ${RIVALS.length}` : `à ${T.at} repas`, body);
}
function breadsHtml() {
    const list = LEVAIN_BREADS.filter(id => G.recipeUnlocked(id));
    return foldCard(
        'levainBreads',
        ['item', 'bread'],
        'Ses pains',
        `${list.length} recette${s(list.length)}`,
        `<div class="item-uses">${list.map(id => `<button class="item-use" data-act="itemGo" data-id="${id}">${art('item', id)}<small>${ITEMS[id].name}</small></button>`).join('')}</div>${
            list.length < LEVAIN_BREADS.length ? `<p class="card-sub">Encore ${LEVAIN_BREADS.length - list.length} à apprendre.</p>` : ''
        }`,
    );
}

defineSheet('levain', {
    cls: 'levain-sheet',
    foot: mealFoot,
    title: () => `${ico(G.levain() ? G.levainArt() : ['ui', 'lv_leve_doux_0'])}${esc(G.levainName())}${G.levain() ? renameBtn('levain', 0, 'Lui donner un nom') : ''}`,
    render() {
        if (!G.levainOpen()) return empty(state.level < LEVAIN.lvl ? `S’ouvre au niveau ${LEVAIN.lvl}.` : 'Il vit à côté du four à pain : achetez-en un au magasin.');
        const L = G.levain();
        const id = L ? G.levainArt()[1] : 'lv_faim_doux_0';
        return [
            ['pic', `<div class="lv-pic ${L ? G.levainMood() : 'faim'}">${art('ui', id)}</div>`],
            [
                'say',
                L
                    ? `<p class="center lv-state"><b>${tierName()} · ${fmt(L.n)} repas</b><span class="card-sub">${stateText()}</span></p>`
                    : '<p class="card-sub center">De la farine, un peu d’eau, et il se met à vivre. Un repas par jour suffit. Ce que vous lui donnez décide de son goût, et donc de celui de vos pains.</p>',
            ],
            ['meal', mealHtml()],
            ['gift', L ? `${section('Ce qu’il apporte')}${giftHtml()}` : ''],
            ['share', L ? shareHtml() : ''],
            ['breads', L ? breadsHtml() : ''],
        ];
    },
});

export function setupLevain() {
    actions({
        levainFlour: (el, d) => (picked().f = d.id),
        levainExtra: (el, d) => {
            const p = picked();
            p.x = p.x === d.id ? null : d.id;
            return true;
        },
        levainFeed: el => {
            const p = picked();
            return G.feedLevain(p.f, p.x, el);
        },
        levainShare: (el, d) => G.shareLevain(+d.k, el),
    });
}
