// Les cultures compagnes (1.25) : la carte sous le champ (conseil de Mamie, associations du moment) et le carnet du potager.
import { state } from '../../core/state.js';
import { fmt } from '../../core/format.js';
import { ASSOCS, COMP_LVL, FX_TEXT, isBad } from '../../data/companions.js';
import * as G from '../../systems/index.js';
import { ITEMS } from '../../data/items.js';
import { actions, esc } from '../dom.js';
import { ico, art } from '../icons.js';
import { btn, navRow, segmented } from '../kit.js';
import { plantRobesTab } from '../sheets/herdbook.js';
import { defineSheet } from '../sheets.js';
import { page, filterOf, filterChips } from '../pager.js';
import { giantsTab } from './giants.js';

const FX_ICON = { p: 'cpPousse', q: 'cpQualite', r: 'cpRecolte', n: 'cpNuisibles', t: 'cpTrio', mp: 'cpMalus', mq: 'cpMalus', mn: 'cpMalus' };
// les dessins d'une association : une culture (ou la première d'une famille) de chaque côté
const side = l => (l === '*' ? `<i class="cp-any">+</i>` : ico(['item', l[0]]));
const pics = a => side(a.a) + side(a.b) + (a.c ? side(a.c) : '');

export function compCard() {
    if (!G.compOpen()) return null;
    const d = G.mamieDefi();
    const a = d && ASSOCS.find(x => x.id === d.id);
    const mamie = a
        ? `<div class="cp-mamie"><span class="cp-av">${art('villager', 'odette')}</span><div class="card-main"><div class="card-title">Le conseil de Mamie</div>
            <div class="card-sub">« Essaie donc l’association “${esc(a.name.toLowerCase())}” : tu verras la différence ! »</div>
            <div class="cp-prog"><span class="cp-pics">${pics(a)}</span><i><u style="width:${Math.round((d.got / d.need) * 100)}%"></u></i><b>${d.got}/${d.need}</b></div>
            <small>Récoltez ${d.need} parcelles qui profitent de cette association.</small></div>
            ${d.claimed ? `<span class="chip">${ico(['ui', 'check'])}Fait</span>` : btn('Récompense', { act: 'claimMamie', kind: 'green', size: 'sm', disabled: !d.done })}</div>`
        : '';
    return mamie ? `<div class="card cp-card">${mamie}</div>` : null;
}

defineSheet('companions', {
    title: 'Le carnet du potager',
    // 1.47 : deux onglets, comme le carnet de l'élevage : les associations et les variétés du labo
    render(o) {
        // 1.67 : un troisième onglet, les miels de fleurs récoltés
        const honey = G.honeyLog().length > 0;
        const many = honey || G.giantOpen();
        const list = [
            ['assoc', many ? 'Voisines' : 'Associations', many ? null : ['ui', 'cpCarnet']],
            ...(G.plantLabOpen() ? [['vars', 'Variétés', many ? null : ['ui', 'flowers']]] : []),
            ...(honey ? [['honey', 'Miels', null]] : []),
            ...(G.giantOpen() ? [['giants', 'Géants', null]] : []),
        ];
        const cur = list.some(t => t[0] === o.tab) ? o.tab : 'assoc';
        const tabs = list.length > 1 ? segmented(list, cur, 'pbTab') : '';
        if (cur === 'vars') return tabs + plantRobesTab('crop', o);
        if (cur === 'giants') return tabs + giantsTab();
        if (cur === 'honey') return tabs + honeyTab();
        return tabs + assocTab();
    },
});
const LAND_DE = { island: 'de l’île', oasis: 'de l’oasis', nord: 'du Grand Nord', asie: 'des Terres d’Asie' };
function honeyTab() {
    const got = state.stats.honeyKinds || {};
    const rows = Object.entries(G.HONEYS)
        .map(([k, h]) =>
            got[k]
                ? `<div class="cp-row"><span class="cp-pics">${art('item', 'honey_' + k)}</span><div class="cp-txt"><b>${esc(h.name)} · ${fmt(got[k])} pots</b><small>${esc(h.mamie || '')}</small></div></div>`
                : `<div class="cp-row unseen"><span class="cp-pics">?</span><div class="cp-txt"><b>Miel à découvrir</b><small>${h.land ? `Au rucher ${LAND_DE[h.land]}, avec assez de ${esc(G.flowerName(h.flower))} en fleur` : ITEMS[h.flower].type === 'tree' ? `Des ${esc(G.flowerName(h.flower))} au verger : ils fleurissent au printemps` : `Entourez une ruche de ${esc(G.flowerName(h.flower))} en fleur`}</small></div></div>`,
        )
        .join('');
    return `<p class="card-sub center">Quand une fleur fait au moins la moitié de ce qui fleurit autour des ruches (et quatre parcelles), le miel prend son nom. Touchez une ruche pour savoir ce qu’elle prépare.</p>${navRow('Le rucher', 'open', { sheet: 'rucher' }, ['ui', 'hive'])}<div class="cp-list">${rows}</div>`;
}
function assocTab() {
    {
        const c = G.ensureComp();
        const t = G.compNextTier();
        const head = `<p class="card-sub center">Des cultures voisines (gauche, droite, dessus, dessous) s’aident ou se gênent. Une association se découvre en récoltant une parcelle qui en profite… ou qui en souffre.</p>
            <div class="cp-tier">${t ? `<span>Prochaine récompense à <b>${t.n}</b> associations : ${fmt(t.coins)}${ico(['ui', 'coin'])}${t.fert ? ` · ${t.fert}${ico(['item', 'fertilizer'])}` : ''}${t.seeds ? ` · ${t.seeds}${ico(['seed', 'saffron'])}` : ''}${t.ruban ? ` · ${t.ruban}${ico(['ui', 'ribbon'])}` : ''}</span>${btn('Réclamer', { act: 'claimComp', kind: 'gold', size: 'sm', disabled: !G.tierReady() })}` : `<span>Carnet complet : bravo !</span>`}</div>`;
        // 1.64 : 49 associations : par filtre (bonus, gênes, à découvrir) et par paquets
        const good = ASSOCS.filter(a => c.seen[a.id] && !isBad(a)),
            bad = ASSOCS.filter(a => c.seen[a.id] && isBad(a)),
            todo = ASSOCS.filter(a => !c.seen[a.id]);
        const opts = [
            ['good', 'Elles s’aident', good.length],
            ['bad', 'Elles se gênent', bad.length],
            ['todo', 'À découvrir', todo.length],
        ];
        const f = filterOf('assoc', opts);
        const known = f === 'good' ? good : f === 'bad' ? bad : [];
        const pg = page('assoc:' + f, known, 15);
        const rows = pg.items
            .map(
                a =>
                    `<div class="cp-row${isBad(a) ? ' bad' : ''}"><span class="cp-pics">${pics(a)}</span><div class="cp-txt"><b>${esc(a.name)}</b><small>${FX_TEXT[a.fx]}${a.to === 'b' ? ' (pour la voisine)' : ''} · ${esc(a.why)}</small></div><i class="cp-fx">${art('ui', FX_ICON[a.fx])}</i></div>`,
            )
            .join('');
        // 1.207 : celles qui restent à trouver se comptent, au lieu d'une page de lignes « ? »
        const free = todo.filter(a => state.level >= G.assocLvl(a)).length;
        const later = todo.filter(a => state.level < G.assocLvl(a)).map(a => G.assocLvl(a));
        const hidden = !todo.length
            ? '<p class="empty">Toutes les associations sont trouvées.</p>'
            : `<div class="cp-list">${free ? `<div class="cp-row unseen"><span class="cp-pics">?</span><div class="cp-txt"><b>${free} possible${free > 1 ? 's' : ''} dès maintenant</b><small>Plantez côte à côte des cultures différentes, puis récoltez.</small></div></div>` : ''}${later.length ? `<div class="cp-row unseen"><span class="cp-pics">${ico(['ui', 'lock'])}</span><div class="cp-txt"><b>${later.length} plus tard</b><small>La prochaine au niveau ${Math.min(...later)}.</small></div></div>` : ''}</div>`;
        return (
            head +
            filterChips('assoc', opts, f) +
            (f === 'todo' ? hidden : `${pg.top}<div class="cp-list">${rows}</div>${pg.more}`) +
            `<p class="card-sub center">Légumineuses : petits pois, haricots, lentilles, soja. Céréales : blé, maïs, orge, riz, sarrasin. Alliacées : ail, oignon, poireau. Ouvert dès le niveau ${COMP_LVL}, dans le champ et dans la serre ; les bonus d’une parcelle sont plafonnés.</p>`
        );
    }
}

export function setupCompanions() {
    actions({
        claimComp: () => G.claimTier(),
        claimMamie: el => G.claimMamie(el),
    });
}
