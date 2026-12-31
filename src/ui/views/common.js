// Morceaux partagés par plusieurs vues : lignes de commande, récompenses, commande épinglée.
import { fmt } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import * as G from '../../systems/index.js';
import { ico, art, qStar } from '../icons.js';
import { esc } from '../dom.js';

export const orderItemIco = x => (x.pt ? ['ui', 'patisserie'] : x.dw ? ['ui', 'domWine'] : ['item', x.id]);

// une ligne « produit demandé » : touchez-la pour aller le produire
export function itemLine(x, have = G.itemHave(x)) {
    const ok = have >= x.qty;
    if (x.pt || x.dw) {
        const ic = x.pt ? ['ui', 'patisserie'] : ['ui', 'domWine'];
        const name = x.pt ? G.ptReqTxt(x.pt) : G.dwReqTxt(x.dw);
        const where = x.pt ? 'La Haute Pâtisserie' : 'Le Grand Domaine · Chai';
        const act = x.pt ? 'ptGoAtelier' : 'dwGoAtelier';
        return `<${ok ? 'div' : 'button'} class="oline${ok ? ' ok' : ' go'}"${ok ? '' : ` data-act="${act}"`}>${ico(ic)}<span class="oline-main"><span>${esc(name)}</span>${ok ? '' : `<small>${where}</small>`}</span><b>${Math.min(have, x.qty)} / ${x.qty}</b>${ok ? ico(['ui', 'check'], 'ico tick') : ico(['ui', 'arrow'], 'ico go-arrow')}</${ok ? 'div' : 'button'}>`;
    }
    const cooking = ok ? 0 : G.inProduction(x.id);
    const hint = ok ? '' : `<small>${G.sourceOf(x.id)}${cooking ? ` · ${cooking} en préparation` : ''}</small>`;
    return `<${ok ? 'div' : 'button'} class="oline${ok ? ' ok' : ' go'}"${ok ? '' : ` data-act="produce" data-id="${x.id}"`}>${ico(['item', x.id])}<span class="oline-main"><span>${ITEMS[x.id].name}${x.q ? ` ${qStar(x.q)}` : ''}</span>${x.q ? `<small>${x.q === 2 ? 'or ou mieux' : 'argent ou mieux'}</small>` : ''}${hint}</span><b>${Math.min(have, x.qty)} / ${x.qty}</b>${ok ? ico(['ui', 'check'], 'ico tick') : ico(['ui', 'arrow'], 'ico go-arrow')}</${ok ? 'div' : 'button'}>`;
}

export const rewardHtml = (gold, xp, mats) =>
    `<span class="rewards"><span class="reward">${fmt(gold)}${ico(['ui', 'coin'])}</span>${xp ? `<span class="reward">${fmt(xp)}${ico(['ui', 'xp'])}</span>` : ''}${(mats || []).map(m => `<span class="reward mat">${ico(['item', m])}</span>`).join('')}</span>`;

// la commande épinglée reste visible en haut des vues
export function pinBar() {
    const q = G.pinnedOrder();
    if (!q) return '';
    const ready = G.checkQuestReady(q);
    return `<button class="pin-bar${ready ? ' ready' : ''}" data-act="go" data-path="village/orders">${ico(['ui', 'pin'], 'ico pin')}<span class="pin-who">${art('villager', q.vid)}</span>${q.items
        .map(x => {
            const have = G.itemHave(x);
            return `<span class="${have >= x.qty ? 'ok' : ''}">${ico(orderItemIco(x))}${x.q ? qStar(x.q) : ''}${Math.min(have, x.qty)}/${x.qty}</span>`;
        })
        .join('')}<b>${ready ? 'Prête !' : `${fmt(q.gold)}${ico(['ui', 'coin'])}`}</b></button>`;
}

// 1.295 : le nom d'une case de terre pour les lecteurs d'écran (une case vide n'avait qu'un « + »)
export function cellName(p, t) {
    if (t) return ITEMS[t.id] ? `Arbre : ${ITEMS[t.id].name}` : 'Arbre';
    if (p && p.id) return `${ITEMS[p.id].name}${p.ready ? ', à récolter' : ', en train de pousser'}`;
    return 'Case libre : planter';
}

// 1.202 : les places libres d'un atelier de création tiennent sur une ligne (« 5 cuves libres »), pour laisser la place aux réglages
export const freeSlots = (icon, n, one, many) =>
    n ? `<div class="brew-vat empty free-line">${ico(icon)}<span>${n > 1 ? `${n} ${many}` : one}</span></div>` : '';
