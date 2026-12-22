// 1.235 : les branches greffées : le bloc de la fiche d'un arbre, le choix d'une bouture et la page « Greffes » du carnet.
import { state } from '../../core/state.js';
import { fmt } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { GRAFTS, MATURE } from '../../data/orchard.js';
import { BRANCH, BLENDS, BLEND_FX, LINK_KEYS, NEIGH } from '../../data/branches.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { filterChips, filterOf, page } from '../pager.js';
import { ico, art } from '../icons.js';
import { btn } from '../kit.js';

const name = id => ITEMS[id].name.toLowerCase();

// ---- dans la fiche d'un arbre ----
export function branchCard(t, k, z) {
    const st = G.treeStage(t);
    if (!G.branchOpen() || st === 'dead' || st === 'young') return '';
    const br = t.br || [],
        bl = G.treeBlend(t);
    if (!br.length && !G.branchCan(t))
        return `<div class="card br-card"><div class="card-title">Les branches</div><div class="card-sub">À ${MATURE.at} fruits donnés, cet arbre pourra porter deux autres fruits (${G.matOf(t)} / ${MATURE.at}).</div></div>`;
    const rows = br
        .map(b => {
            const ok = G.branchTaken(b);
            return `<div class="cut-row">${ico(['item', b.id])}<span class="br-txt"><b>${ITEMS[b.id].name}</b><small>${ok ? `${b.f || 0} fruit${b.f > 1 ? 's' : ''} donné${b.f > 1 ? 's' : ''}` : `Prend dans ${BRANCH.takes - b.n} fruit${BRANCH.takes - b.n > 1 ? 's' : ''}`}</small></span>${btn('Retirer', { act: 'removeBranch', data: { k, z, id: b.id }, kind: 'ghost', size: 'sm' })}</div>`;
        })
        .join('');
    const fx = bl && BLEND_FX[bl.fx];
    return `<div class="card br-card"><div class="card-title">Les branches${bl ? ` · ${esc(bl.name)}` : ''}</div>
        ${fx ? `<div class="card-sub br-fx">${ico(['ui', fx.icon])}Mélange : ${fx.text}</div>` : br.length ? '' : '<div class="card-sub">Cet arbre est mûr : il peut porter deux autres fruits, voisins du sien.</div>'}
        ${rows}
        ${G.branchFree(t) && G.branchCan(t) ? btn('Greffer une branche', { act: 'open', data: { sheet: 'branch', k, z }, kind: br.length ? '' : 'green', size: 'sm', wide: true, icon: ['item', 'cutting'] }) : ''}</div>`;
}

const KNOWN = { ok: 'Voisin connu', no: 'Ne prend pas', '': 'À essayer' };
defineSheet('branch', {
    title: 'Greffer une branche',
    render(o) {
        const k = +o.k,
            z = o.z || 'farm',
            t = (G.slotsOf(z)[k] || {}).tree;
        if (!t || !G.branchCan(t) || !G.branchFree(t)) return '<p class="empty">Cet arbre ne peut pas porter d’autre branche.</p>';
        const l = G.branchChoices(t),
            have = state.inventory.resin || 0;
        const head = `<p class="card-sub center">Une branche prend si son fruit est voisin de celui de l’arbre (${name(t.id)}). Sinon, la bouture revient.</p>
            <div class="center br-cost"><span class="cost"><span class="${have >= BRANCH.resin ? 'ok' : 'short'}">${ico(['item', 'resin'])}${BRANCH.resin}</span></span><small>résines par greffe, vous en avez ${fmt(have)}</small></div>`;
        if (!l.length) return `${head}<p class="empty">Aucune bouture d’un autre fruit. Un arbre abattu après ${MATURE.cutMin} fruits en laisse une.</p>`;
        return `${head}<div class="pick-grid trees">${l
            .map(
                c => `<button class="pick-cell${c.known === 'no' ? ' short' : ''}" data-act="graftBranch" data-k="${k}" data-z="${z}" data-id="${c.id}"${c.known === 'no' ? ' disabled' : ''}>
                <span class="pc-art">${art('item', c.id)}</span><b>${ITEMS[c.id].name}</b>
                <small>${KNOWN[c.known]}</small><small>${c.n} bouture${c.n > 1 ? 's' : ''}${c.special ? ' (greffon ou variété)' : ''}</small></button>`,
            )
            .join('')}</div>`;
    },
});

// ---- la page « Greffes » du carnet ----
function tierRow() {
    const t = G.blendTier();
    if (!t) return '<div class="cp-tier"><span>Tous les mélanges sont trouvés : bravo !</span></div>';
    const gift = `${fmt(t.coins)}${ico(['ui', 'coin'])}${t.fert ? ` · ${t.fert}${ico(['item', 'fertilizer'])}` : ''}${t.graft ? ` · 1${ico(['item', GRAFTS[t.graft].item])}` : ''}${t.ruban ? ` · ${t.ruban}${ico(['ui', 'ribbon'])}` : ''}`;
    return `<div class="cp-tier"><span>Prochaine récompense à <b>${t.n}</b> mélanges : ${gift}</span>${btn('Réclamer', { act: 'claimBlends', kind: 'gold', size: 'sm', disabled: !G.blendTierReady() })}</div>`;
}
function blendCell(b, g) {
    const tree = art('plant', `${[b.trunk, ...b.br].join('+')}:2`),
        fx = BLEND_FX[b.fx];
    if (g.blends[b.id])
        return `<div class="log-page br-cell"><i class="br-tree">${tree}</i><b>${esc(b.name)}</b><small class="br-pics">${[b.trunk, ...b.br].map(id => ico(['item', id])).join('')}</small><small class="br-fx">${ico(['ui', fx.icon])}${fx.text}</small></div>`;
    const lvl = G.blendLvl(b);
    return `<div class="log-page br-cell unseen"><i class="br-tree">${tree}</i><small>${g.hints[b.id] ? `« ${esc(b.hint)} »` : lvl > state.level ? `Niv. ${lvl}` : 'À trouver'}</small></div>`;
}
function linkRows(g) {
    const ids = Object.keys(NEIGH)
        .map(id => ({
            id,
            ok: NEIGH[id].filter(b => G.pairKnown(id, b) === 'ok'),
            no: Object.keys(g.tries)
                .map(x => x.split('-'))
                .filter(x => x.includes(id))
                .map(x => (x[0] === id ? x[1] : x[0])),
        }))
        .filter(x => x.ok.length || x.no.length)
        .sort((a, b) => ITEMS[a.id].reqLvl - ITEMS[b.id].reqLvl);
    if (!ids.length) return '<p class="empty">Aucun voisin trouvé. Greffez une première branche sur un arbre mûr.</p>';
    const pg = page('greffes:voisins', ids, 12, { foot: true });
    return `${pg.top}<div class="cp-list">${pg.items
        .map(({ id, ok, no }) => {
            const left = NEIGH[id].length - ok.length;
            return `<div class="cp-row"><span class="cp-pics">${ico(['item', id])}</span><div class="cp-txt"><b>${ITEMS[id].name}</b>${ok.length ? `<span class="cp-pics">${ok.map(b => ico(['item', b])).join('')}</span>` : ''}<small>${left ? `Encore ${left} voisin${left > 1 ? 's' : ''} à trouver` : 'Tous ses voisins sont trouvés'}${no.length ? `. Ne prend pas : ${no.map(name).join(', ')}` : ''}</small></div></div>`;
        })
        .join('')}</div>${pg.more}`;
}
export function graftTab() {
    const g = G.ensureGrafts();
    const opts = [
        ['blends', 'Mélanges', BLENDS.length],
        ['links', 'Voisins', LINK_KEYS.length],
    ];
    const f = filterOf('greffes', opts);
    const body =
        f === 'links'
            ? linkRows(g)
            : `<div class="log-grid br-grid">${[...BLENDS]
                  .sort((a, b) => !!g.blends[b.id] - !!g.blends[a.id] || !!g.hints[b.id] - !!g.hints[a.id] || G.blendLvl(a) - G.blendLvl(b))
                  .map(b => blendCell(b, g))
                  .join('')}</div>`;
    return `<p class="card-sub center br-intro">Un arbre mûr porte jusqu’à deux branches de fruits voisins. Certains trios sont des mélanges : le tronc compte autant que les branches.<br>Trouvés : ${G.blendCount()} mélange${G.blendCount() > 1 ? 's' : ''} sur ${BLENDS.length}, ${G.linkCount()} voisinage${G.linkCount() > 1 ? 's' : ''} sur ${LINK_KEYS.length}.</p>${tierRow()}${filterChips('greffes', opts, f)}${body}`;
}

export function setupBranches() {
    actions({
        graftBranch: (el, d) => {
            if (G.graftBranch(+d.k, d.id, el, d.z || 'farm')) {
                closeSheet('branch');
                openSheet('tree', { k: +d.k, z: d.z || 'farm' });
            }
        },
        removeBranch: (el, d) => G.removeBranch(+d.k, d.id, el, d.z || 'farm'),
        claimBlends: el => G.claimBlends(el),
    });
}
