// Village | Village : événement rare, carte et chantiers, fête du calendrier, contrat, saison de la ferme,
// voisins, marchand ambulant, concours de la semaine et villageois.
import { state } from '../../core/state.js';
import { fmt, qtyName, formatDuration } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { ANIMALS } from '../../data/animals.js';
import { MACHINES, RECIPES } from '../../data/machines.js';
import { DECOS } from '../../data/farm.js';
import { VILLAGERS, PROJECTS, CHAPTERS, CHAPTER_ORDER, RIVALS, NEIGHBOR_LVL } from '../../data/village.js';
import { HOLIDAYS, GAME_MIN_PER_SEC } from '../../data/world.js';
import { RARE_EVENTS } from '../../data/surprises.js';
import { CONTEST_LVL, CONTRACT_LVL, NMARKET } from '../../data/commerce.js';
import { foldCard } from '../fold.js';
import { now } from '../../core/clock.js';
import { FARM_SEASON_TIERS } from '../../data/port.js';
import { DEFIS } from '../../data/defis.js';
import { STORY_MAPS } from '../../data/meta.js';
import { MAP_BG } from '../../art/maps.js';
import * as G from '../../systems/index.js';
import { blocks, actions } from '../dom.js';
import { ico, artImg } from '../icons.js';
import { btn, bar, timer, hearts, card, tabDot } from '../kit.js';
import { defineView, go, ui } from '../app.js';
import { itemLine, rewardHtml } from './common.js';
import { giantFairCard } from './giants.js';
import { askBuy } from '../sheets/askbuy.js';
import { defineSheet, closeSheet } from '../sheets.js';
import { DOMAINE, DOMAINE_IDS, DOMAINE_LVL, PLAN_UPGRADE, WORKS, WORK_IDS, WORKS_LVL } from '../../data/domaine.js';
import { VINE_TERROIR_BY_ID } from '../../data/domwine.js';
import { costRow, segmented, hint } from '../kit.js';
import { domaineScene, domThumb, worksScene, workThumb } from '../../art/village/domaine.js';
import { vignoCrusHtml } from './vignoferme.js';
import { domWineVignobleHtml, domWineChaiHtml, domWineCaveauHtml } from './domwine.js';
import { villagersCard } from './villagers.js';
import { innerTabs } from '../innertabs.js';
import { lieuLa, maFerme } from '../../core/ferme.js';

const COIN = () => ico(['ui', 'coin']);
const head = (icon, title, sub, side = '') =>
    `<div class="card-head">${ico(icon, 'ico big')}<div class="card-main"><div class="card-title">${title}</div>${sub ? `<div class="card-sub">${sub}</div>` : ''}</div>${side}</div>`;
const pill = (icon, html) => `<span class="timer-pill">${ico(icon)}${html}</span>`;
// une ligne à remplir : produit, avancée, bouton
const needLine = (item, got, n, side) =>
    `<div class="pline${got >= n ? ' ok' : ''}"><button class="pgo" data-act="produce" data-id="${item}" aria-label="Produire">${ico(['item', item])}</button>
    <div class="card-main"><div class="pname">${ITEMS[item].name} <small>${Math.min(got, n)} / ${n}</small></div>${bar(got / n)}</div>${side}</div>`;

// ---------------- événement rare ----------------
export function rareCard() {
    const r = state.rare;
    if (!r || !r.type || !G.rareActive(r.type)) return null;
    const E = RARE_EVENTS[r.type];
    let body = '';
    if (r.type === 'fair')
        body = `<div class="offers">${r.offers
            .map(
                (
                    o,
                    k,
                ) => `<div class="offer${o.sold ? ' sold' : ''}"><span class="offer-art star-animal">${artImg('animal', o.id)}</span><b>${ANIMALS[o.id].name} d’exception</b>
                ${o.sold ? '<small>Vendu</small>' : btn(`${fmt(o.price)}${COIN()}`, { act: 'starAnimal', data: { k }, kind: state.money >= o.price ? 'green' : '', size: 'sm', disabled: state.money < o.price })}</div>`,
            )
            .join('')}</div>`;
    if (r.type === 'critic') {
        const have = state.inventory[r.dish] || 0;
        body = `<div class="pline">${ico(['item', r.dish], 'ico big')}<div class="card-main"><div class="card-title">${ITEMS[r.dish].name}</div>
            <div class="card-sub">${have ? `En stock : ${have}` : `Produit à l’atelier · ${MACHINES[RECIPES[r.dish].machine].name}`} · ${G.masteryStars(r.dish) ? `maîtrise ${'★'.repeat(G.masteryStars(r.dish))}` : 'pas encore maîtrisé'}</div></div>
            ${r.served ? '<span class="card-sub">Servi</span>' : have ? btn('Servir', { act: 'serveCritic', kind: 'gold', size: 'sm' }) : btn('Produire', { act: 'produce', data: { id: r.dish }, size: 'sm' })}</div>`;
    }
    return `<div class="card rare-card">${head(['ui', E.icon], E.name, E.text, pill(['ui', 'clock'], timer(r.until)))}${body}</div>`;
}

// ---------------- la carte et les chantiers ----------------
function storyCard() {
    const c = G.currentChapter();
    const maps = G.openMaps();
    let m = ui.sel.map;
    if (!m) m = c && c.map && maps.some(x => x.id === c.map) ? c.map : 'village';
    if (!maps.some(x => x.id === m)) m = 'village';
    ui.sel.map = m;
    // l'île a son propre fil d'histoire
    const cc = G.currentChapter(m);
    const M = STORY_MAPS.find(x => x.id === m);
    const projs = Object.values(PROJECTS).filter(p => G.mapOf(p) === m && CHAPTER_ORDER.includes(p.ch));
    let sel = ui.sel.proj;
    if (!PROJECTS[sel] || G.mapOf(PROJECTS[sel]) !== m) {
        const open = projs.find(p => G.projectOpen(p.id) && G.projectComplete(p.id)) || projs.find(p => G.projectOpen(p.id));
        sel = open ? open.id : projs[0].id;
    }
    ui.sel.proj = sel;
    const party = G.projectDone(M.party);
    const switcher =
        maps.length > 1
            ? `<div class="chips-row maps">${maps
                  .map(
                      x =>
                          `<button class="pick-chip${m === x.id ? ' on' : ''}" data-act="map" data-m="${x.id}">${x.name}${m !== x.id && G.mapReady(x.id) ? '<span class="dot">!</span>' : ''}</button>`,
                  )
                  .join('')}</div>`
            : '';
    const blds = projs
        .map(p => {
            const st = G.projectStage(p.id),
                open = G.chapterOpen(p.ch);
            const ready = G.projectOpen(p.id) && G.projectComplete(p.id);
            const edge = p.x < 18 ? ' edge-l' : p.x > 82 ? ' edge-r' : '';
            return `<button class="vbld s${st}${edge}${open ? '' : ' locked'}${sel === p.id ? ' sel' : ''}${ready ? ' ready' : ''}" style="left:${p.x}%;top:${p.y}%" data-act="proj" data-p="${p.id}" aria-label="${p.name}">
                ${artImg('building', `${p.id}:${st}`)}<span class="vlabel">${p.name}</span>${ready ? '<span class="dot">!</span>' : ''}</button>`;
        })
        .join('');
    const top = cc
        ? `<div class="card-title">Chapitre ${G.chapterNum(cc.n)} · ${cc.name}</div><div class="card-sub">${G.chapterOpen(cc.n) ? `${cc.intro} (${G.chapterProjects(cc.n).filter(p => G.projectDone(p.id)).length} / ${G.chapterProjects(cc.n).length})` : `Ce chapitre s’ouvre au niveau ${cc.lvl}${G.chapterAfter(cc.n) ? `, après le chapitre ${G.chapterNum(G.chapterAfter(cc.n))}` : ''}.`}</div>${m === 'casino' && G.casinoOpen() ? `<div class="actions">${btn('Entrer au casino', { act: 'open', data: { sheet: 'casino' }, kind: 'green', size: 'sm', icon: ['ui', 'casino'] })}</div>` : ''}`
        : m === 'abbey'
          ? '<div class="card-title">L’abbaye brasse de nouveau !</div><div class="card-sub">Malterie, salle de brassage, cuves, cellier, étiqueterie et fête de la bière : Frère Hugues et Agnès lèvent leur chope à votre santé.</div>'
          : m === 'island'
            ? '<div class="card-title">L’île est en fête !</div><div class="card-sub">Bac, paillote, four, brûlerie, rhumerie et carnaval : Tiago et Maëva vous remercient.</div>'
            : m === 'casino'
              ? '<div class="card-title">Le Trèfle d’or a rallumé ses lustres !</div><div class="card-sub">La roulette, les cartes, les machines et les chevaux sont de retour : Célestine vous garde une place partout.</div><div class="actions">' + btn('Entrer au casino', { act: 'open', data: { sheet: 'casino' }, kind: 'green', size: 'sm', icon: ['ui', 'casino'] }) + '</div>'
            : m === 'asie'
              ? '<div class="card-title">Les Terres d’Asie illuminent la vallée !</div><div class="card-sub">Vanne, roue à eau, verger, pavillon de bambou, jonque de la soie et fête des lanternes : Mei et Kenji vous remercient, et l’eau chante sur chaque terrasse.</div>'
              : m === 'nord'
                ? '<div class="card-title">Le Grand Nord est au chaud !</div><div class="card-sub">Poêle, réserve de bois, serre, étable, relais des traîneaux et marché de glace : Tuomas et Ingrid vous remercient, et la fumée monte de chaque cheminée.</div>'
              : m === 'oasis'
                ? '<div class="card-title">Le souk de l’oasis est ouvert !</div><div class="card-sub">Puits, chadouf, palmeraie, enclos, caravansérail et étals : Idris et Yasmine vous remercient, et la caravane repart au souk.</div>'
                : m === 'station'
                  ? '<div class="card-title">La station est au complet !</div><div class="card-sub">Serre, étable, laboratoire, conservatoire, ruche et salle du Salon : Agathe et Victor vous remercient.</div>'
                  : `<div class="card-title">Toute la vallée est rénovée !</div><div class="card-sub">${maFerme() ? 'Tous les chantiers sont finis' : 'Village, hameau, port, alpage et domaine'} : merci, citoyen d’honneur. Tout le canton vous adore.</div>`;
    return `<div class="card story-card"><div class="chapter-head">${top}</div>${switcher}
        <div class="vmap ${M.id}${party ? ' party' : ''}">${MAP_BG[M.id]}${party ? '<div class="bunting"></div>' : ''}${blds}</div>${projectDetail(sel)}</div>`;
}

function projectDetail(pid) {
    const p = PROJECTS[pid],
        v = VILLAGERS[p.vid];
    const who = `<div class="avatar sm">${artImg('villager', p.vid)}</div>`;
    if (!G.chapterOpen(p.ch))
        return `<div class="proj">${who}<div class="card-main"><div class="card-title">${p.name}</div><div class="card-sub">Chapitre ${G.chapterNum(p.ch)} : s’ouvre au niveau ${CHAPTERS[p.ch - 1].lvl}${G.chapterAfter(p.ch) ? ', après le chapitre ' + G.chapterNum(G.chapterAfter(p.ch)) : ''}.</div></div></div>`;
    if (G.projectDone(pid))
        return `<div class="proj done">${who}<div class="card-main"><div class="card-title">${p.name} ${ico(['ui', 'check'])}</div><div class="card-sub">« ${p.after} »</div></div></div>`;
    const lines = Object.entries(p.need)
        .map(([item, n]) => {
            const g = G.givenOf(pid, item),
                have = state.inventory[item],
                left = n - g;
            return needLine(
                item,
                g,
                n,
                left
                    ? btn(have ? `+${Math.min(have, left)}` : '0 en stock', {
                          act: 'giveProject',
                          data: { p: pid, item },
                          kind: have ? 'green' : '',
                          size: 'sm',
                          disabled: !have,
                      })
                    : ico(['ui', 'check']),
            );
        })
        .join('');
    return `<div class="proj open"><div class="card-head">${who}<div class="card-main"><div class="card-title">${p.name}</div><div class="card-sub">${v.name} : « ${p.before} »</div></div></div>
        <div class="plines">${lines}</div><div class="card-sub reward-line">${ico(['ui', 'star'])} ${p.reward}</div>
        ${
            G.projectComplete(pid)
                ? btn('Rénover !', { act: 'finishProject', data: { p: pid }, kind: 'gold', wide: true, size: 'lg', icon: ['ui', 'village'] })
                : G.canPlanOrder('project', pid)
                  ? `<div class="row-btns">${btn('Tout apporter', { act: 'giveAllProject', data: { p: pid }, size: 'sm' })}${btn('Planifier', { act: 'planOrder', data: { kind: 'project', ref: pid }, kind: 'gold', size: 'sm', icon: ['ui', 'loop'] })}</div>`
                  : btn('Tout apporter', { act: 'giveAllProject', data: { p: pid }, wide: true })
        }</div>`;
}

// ---------------- fête du calendrier ----------------
export function holidayCard() {
    const id = G.holidayNow();
    if (!id || !state.holiday || state.holiday.id !== id) return null;
    const h = HOLIDAYS[id],
        sv = state.holiday,
        r = RECIPES[h.recipe];
    return `<div class="card holiday-card ${id}">${head(h.icon, h.name, sv.done ? `Panier rempli, merci ! ${DECOS[h.deco].name} est dans vos décorations.` : h.text)}
        ${
            sv.done
                ? ''
                : `<div class="needs">${Object.keys(h.goal)
                      .map(
                          k =>
                              `<span class="need${G.holidayLeft(k) <= 0 ? ' ok' : ''}"><button class="pgo" data-act="produce" data-id="${k}" aria-label="Produire">${ico(['item', k])}</button>${Math.max(0, h.goal[k] - G.holidayLeft(k))}/${h.goal[k]}</span>`,
                      )
                      .join('')}${btn('Apporter', { act: 'giveHoliday', kind: G.holidayReady() ? 'gold' : '', size: 'sm', disabled: !G.holidayReady() })}</div>
            <div class="card-sub">${ico(['item', h.recipe])} Recette du moment : ${ITEMS[h.recipe].name.toLowerCase()} (${MACHINES[r.machine].name.toLowerCase()}). Récompense : ${DECOS[h.deco].name.toLowerCase()}, ${fmt(G.holidayReward())} pièces et 2 de chaque matériau rare.</div>`
        }</div>`;
}

// ---------------- contrat de saison ----------------
export function contractCard() {
    G.ensureContract();
    const c = state.contract;
    if (state.level < CONTRACT_LVL || !c) return null;
    const it = ITEMS[c.item],
        have = state.inventory[c.item] || 0;
    return `<div class="card contract-card">${head(['ui', 'calendar'], 'Contrat de saison', c.done ? 'Contrat rempli. Un nouveau client viendra bientôt.' : `Un grossiste veut ${qtyName(c.qty, it.name)} avant la fin du délai.`, pill(['ui', 'clock'], `≈ ${formatDuration((G.contractDaysLeft(c) * 1440) / GAME_MIN_PER_SEC)}`))}
        ${
            c.done
                ? ''
                : needLine(
                      c.item,
                      c.given,
                      c.qty,
                      btn(have ? `+${Math.min(have, c.qty - c.given)}` : '0 en stock', {
                          act: 'giveContract',
                          kind: have ? 'green' : '',
                          size: 'sm',
                          disabled: !have,
                      }),
                  ) +
                  `<div class="card-sub reward-line">${ico(['ui', 'star'])} ${fmt(c.coins)} pièces, ${fmt(c.xp)} d’expérience, et 2 de chaque matériau rare</div>` +
                  (G.canPlanOrder('contract')
                      ? `<div class="row-btns">${btn('Planifier', { act: 'planOrder', data: { kind: 'contract' }, kind: 'gold', size: 'sm', icon: ['ui', 'loop'] })}</div>`
                      : '')
        }</div>`;
}

// ---------------- saison de la ferme ----------------
// 1.95 : les grands défis du thème (proposés en priorité, double points pour la Coupe)
const seasonDefiLine = () => {
    const names = G.farmSeasonDefis()
        .filter(id => DEFIS[id])
        .map(id => DEFIS[id].name);
    const rec = G.seasonRecords()[G.farmSeasonTheme().id];
    const line = rec ? `<div class="card-sub center">Votre record sur ce thème : ${fmt(rec)} points.</div>` : '';
    return (
        line +
        (G.defiOpen() && names.length
            ? `<div class="card-sub center">Grands défis de la saison : ${names.join(', ')}. Double points pour la Coupe de la vallée.</div>`
            : '')
    );
};
export function farmSeasonCard() {
    if (!G.farmSeasonOpen()) return null;
    G.ensureFarmSeason();
    const sv = state.fseason,
        th = G.farmSeasonTheme(),
        top = FARM_SEASON_TIERS.at(-1);
    return `<div class="card fseason-card">${head(['item', th.icon], th.name, `Chaque produit du thème rapporte des points (3 pour un produit d’atelier). Au dernier palier : ${DECOS[th.deco].name.toLowerCase()} et 1 ruban.`, pill(['ui', 'clock'], formatDuration(G.farmSeasonEndsIn())))}
        <div class="season-items">${th.items
            .slice(0, 14)
            .map(id => ico(['item', id]))
            .join('')}</div>${bar(sv.pts / top)}
        <div class="tiers-row">${FARM_SEASON_TIERS.map((t, k) =>
            sv.got[k]
                ? `<span class="stier done">${ico(['ui', 'check'])}</span>`
                : sv.pts >= t
                  ? btn(k === 4 ? ico(['ui', th.deco]) : `${fmt(G.seasonTierReward(k).coins)}${COIN()}`, {
                        act: 'seasonTier',
                        data: { k },
                        kind: 'gold',
                        size: 'sm',
                    })
                  : `<span class="stier">${fmt(t)}</span>`,
        ).join('')}</div><div class="card-sub center">${fmt(sv.pts)} points</div>${seasonDefiLine()}</div>`;
}

// ---------------- voisins ----------------
// 1.27 : la commande spéciale de la semaine (un plat jamais livré aux voisins)
function specialBlock() {
    const sp = G.nmarketOpen() ? G.specialOf() : null;
    if (!sp) return '';
    const r = RIVALS[sp.k];
    const head = `<div class="nb-head"><div class="avatar sm">${artImg('villager', r.avatar)}</div><div class="card-main"><div class="card-title">Commande spéciale <small>· ${r.owner}</small></div><div class="card-sub">${sp.done ? 'Livrée cette semaine, la prochaine arrive lundi' : G.dishServed(sp.items[0].id) ? 'Le plat le moins livré à vos voisins' : 'Un plat que vous n’avez jamais livré aux voisins'}</div></div></div>`;
    if (sp.done) return `<div class="neighbor nb-special done">${head}</div>`;
    const ok = G.reqReady(sp);
    return `<div class="neighbor nb-special">${head}
        <div class="olines">${sp.items.map(x => itemLine(x, G.haveQ(x.id, x.q || 0))).join('')}</div>
        <div class="nb-foot"><div class="card-sub">${rewardHtml(sp.coins, G.neighborXp(sp), sp.mats)} <span class="reward">+${sp.pts}${ico(['ui', 'heart'])}</span><br>jusqu’à lundi · ${timer(sp.until)}</div><span class="cut-btns">${!ok && G.canPlanOrder('special') ? btn('Planifier', { act: 'planOrder', data: { kind: 'special' }, kind: 'gold', size: 'sm', icon: ['ui', 'loop'] }) : ''}${btn('Livrer', { act: 'helpSpecial', kind: ok ? 'gold' : '', size: 'sm', disabled: !ok })}</span></div></div>`;
}

export function neighborsCard() {
    if (state.level < NEIGHBOR_LVL)
        return card({
            icon: ['villager', RIVALS[0].avatar],
            title: 'Fermes voisines',
            sub: `Vos voisins viendront vous demander de l’aide à partir du niveau ${NEIGHBOR_LVL}.`,
            locked: true,
        });
    G.ensureNeighbors();
    const ready = G.neighborsReady(),
        special = G.specialReady();
    const sum = special ? 'commande spéciale prête' : ready ? `${ready} voisin${ready > 1 ? 's' : ''} à aider` : 'rien à livrer';
    return foldCard('neighbors', ['ui', 'heart'], 'Fermes voisines', sum, neighborsBody(), ready > 0 || special);
}

export function neighborsBody() {
    return `<div class="neighbors-card">
        ${specialBlock()}
        <p class="card-sub">Vos rivaux du concours sont aussi vos voisins. Aidez-les : ils paient bien, et leur amitié rapporte des cadeaux.</p>
        ${RIVALS.map((r, k) => {
            const n = state.neighbors[k],
                q = n.req;
            const ok = G.reqReady(q);
            // en-tête (portrait, nom, cœurs), puis la demande sur toute la largeur, puis la récompense et le bouton
            return `<div class="neighbor"><div class="nb-head"><div class="avatar sm">${artImg('villager', r.avatar)}</div>
                <div class="card-main"><div class="card-title">${r.owner} <small>· ${r.name}</small></div><div class="card-sub">${NMARKET.specs[k]}</div>${hearts(n.hearts)}</div></div>
                ${
                    q
                        ? `<div class="olines">${q.items.map(x => itemLine(x, G.haveQ(x.id, x.q || 0))).join('')}</div><div class="nb-foot"><div class="card-sub">${rewardHtml(q.coins, G.neighborXp(q), q.mats)}<br>repart dans ${timer(q.until)}</div><span class="cut-btns">${!ok && G.canPlanOrder('neighbor', k) ? btn('Planifier', { act: 'planOrder', data: { kind: 'neighbor', ref: k }, kind: 'gold', size: 'sm', icon: ['ui', 'loop'] }) : ''}${btn('Aider', { act: 'helpNeighbor', data: { k }, kind: ok ? 'green' : '', size: 'sm', disabled: !ok })}</span></div>`
                        : `<div class="card-sub">Pas de demande pour l’instant · revient dans ${timer(Math.max(n.next, now()))}</div>`
                }</div>`;
        }).join('')}</div>`;
}

// ---------------- marchand ambulant ----------------
export function merchantCard() {
    if (!G.merchantOpen()) return null;
    const m = state.merchant;
    if (m.status !== 'here')
        return card({
            icon: ['ui', 'merchant'],
            title: 'Marchand ambulant',
            sub: `Zéphyr repasse dans ${timer(m.arriveAt, 'b')}. Il vend des matériaux rares, des graines exotiques et des décorations uniques.`,
            cls: 'away',
        });
    return `<div class="card merchant-card">
        <div class="card-head"><div class="avatar sm">${artImg('villager', 'merchant')}</div><div class="card-main"><div class="card-title">Zéphyr, marchand ambulant</div><div class="card-sub">Repart dans ${timer(m.expiresAt, 'b')} · ${m.stock.filter(o => !o.sold).length} offre${m.stock.filter(o => !o.sold).length > 1 ? 's' : ''}</div></div></div>
        <div class="offers strip">${m.stock
            .map((o, k) => [o, k])
            .sort((a, b) => !!a[0].sold - !!b[0].sold)
            .map(
                ([o, k]) =>
                    `<div class="offer${o.sold ? ' sold' : ''}" title="${G.offerName(o)}"><span class="offer-art">${artImg(...G.offerIcon(o))}</span><b>${o.qty > 1 ? o.qty + ' × ' : ''}${G.offerName(o)}</b>${o.sold ? '<small>Vendu</small>' : btn(`${fmt(o.price)}${COIN()}`, { act: 'buyMerchant', data: { k }, kind: state.money >= o.price ? 'green' : '', size: 'sm', disabled: state.money < o.price })}</div>`,
            )
            .join('')}</div></div>`;
}

// ---------------- concours de la semaine ----------------
// 1.39 : l'écart avec la ferme juste devant (ou juste derrière), et ce que les rivales viennent de faire
function raceLine(list) {
    const k = list.findIndex(x => x.me),
        me = list[k].score;
    if (k > 0) {
        const r = list[k - 1];
        return `<p class="race-line">${ico(['ui', 'podium'])}<span>À <b>${fmt(r.score - me + 1)}</b> points de ${r.owner} (${r.name})</span></p>`;
    }
    const r = list[1];
    if (r && me - r.score < 1) return `<p class="race-line">${ico(['ui', 'podium'])}<span>À égalité avec ${r.owner} : livrez, récoltez, vendez pour prendre la tête.</span></p>`;
    return r ? `<p class="race-line lead">${ico(['ui', 'cupGold'])}<span>Vous menez de <b>${fmt(me - r.score)}</b> points devant ${r.owner}</span></p>` : '';
}
function feedHtml(c) {
    const f = (c.feed || []).slice(-3).reverse();
    if (!f.length) return '';
    return `<ul class="race-feed">${f.map(e => `<li><small>il y a ${formatDuration(Math.max(60, Math.round((now() - e.t) / 60000) * 60))}</small>${G.rivalEventText(e)}</li>`).join('')}</ul>`;
}
function contestCard() {
    if (!G.contestOpen())
        return card({
            icon: ['ui', 'podium'],
            title: 'Concours de la semaine',
            sub: `Les fermes de la région s’affrontent chaque semaine, à partir du niveau ${CONTEST_LVL}.`,
            locked: true,
        });
    G.contestTick();
    const c = state.contest;
    const list = G.contestRanking();
    const me = G.myContestScore();
    const tiers = G.contestTiers(c),
        top = tiers[2],
        r = G.tierReward(c);
    const left = G.contestEndsIn(),
        days = Math.floor(left / 86400),
        hours = Math.floor((left % 86400) / 3600);
    const lg = c.league || 0;
    return `<div class="card contest-card">${head(
        ['ui', 'podium'],
        'Concours de la semaine',
        `<span class="league l${lg}">Ligue ${G.leagueName(lg).toLowerCase()}</span>`,
        pill(['ui', 'calendar'], days ? `${days} j ${hours} h` : `${hours} h`),
    )}
        <p class="card-sub">Tout ce que vous faites rapporte des points. Le premier gagne un ruban${G.canPromote() ? ` et monte en ligue ${G.leagueName(G.leagueOf() + 1).toLowerCase()}` : ''}.${lg > 0 ? ' Le dernier redescend d’une ligue.' : ''}</p>
        <div class="tiers">${bar(me.total / top)}
            ${tiers
                .map((t, k) => {
                    const ok = me.total >= t;
                    return `<div class="tier" style="left:${(t / top) * 100}%">${
                        c.tiers[k]
                            ? ico(['ui', 'check'])
                            : ok
                              ? btn(k < 2 ? `${fmt(r.coins * (k + 1))}${COIN()}` : `${ico(['ui', 'chest'])}coffre`, {
                                    act: 'contestTier',
                                    data: { k },
                                    kind: 'gold',
                                    size: 'sm',
                                })
                              : `<span>${fmt(t)}</span>`
                    }</div>`;
                })
                .join('')}</div>
        <ol class="ranking">${list.map((x, k) => `<li class="${x.me ? 'me' : ''}"><b class="rk r${k + 1}">${k + 1}</b><span class="avatar xs">${artImg('villager', x.me ? G.meLook() : x.avatar)}</span><span class="rk-main"><strong>${x.name}</strong>${x.owner ? `<small>${x.owner}</small>` : ''}${x.score > 0 ? `<i style="width:${Math.max(2, Math.round((x.score / list[0].score) * 100))}%"></i>` : ''}</span><em>${fmt(x.score)}</em></li>`).join('')}</ol>
        ${raceLine(list)}${feedHtml(c)}
        <div class="score-parts">${me.parts.map(([n, v]) => `<span>${n} <b>${fmt(v)}</b></span>`).join('')}</div></div>`;
}

// ---------------- les villageois : 1.70, src/ui/views/villagers.js ----------------

// ---------------- 1.20 & 1.200 : Le Grand Domaine (Améliorations, Dépendances & Domaine Viticole) ----------------
function domaineCard() {
    if (!G.domaineOpen())
        return `<div class="card locked">${ico(['ui', 'lock'], 'ico big')}<div class="card-main"><div class="card-title">Le Grand Domaine</div><div class="card-sub">Au niveau ${DOMAINE_LVL}, faites grandir votre domaine : intendance, grange, cuisines, vignoble et grands crus (niv. 25).</div></div></div>`;
    const ready = G.domReady() + (G.domWineOpen() ? G.domWineBadge() : 0);
    const ip = G.planUpLvl() ? ` · intendance ${G.planUpLvl()} / ${G.planUpMax()}` : '';
    const vinTxt = G.domWineOpen() ? ` · ${G.domWineBookCount()}/18 Grands Crus` : '';
    return `<div class="card domaine-card"><div class="dom-banner">${domaineScene(state.domaine, { plan: G.planUpLvl() })}</div>${head(['ui', 'house'], 'Le Grand Domaine', `${G.domTotal()} / ${DOMAINE_IDS.length * G.domMax()} paliers${ip}${G.worksOpen() ? ` · ${G.worksTotal()} / ${WORK_IDS.length * G.workMax()} dépendances` : ''}${vinTxt}`, ready ? `<span class="dot">${ready}</span>` : '')}
        <div class="od-foot">${G.domWineOpen() ? btn('Vignoble et Chai', { act: 'domaineWine', icon: ['ui', 'domWine'], kind: G.domWineBadge() ? 'gold' : '', size: 'sm' }) : ''}${btn('Ouvrir le domaine', { act: 'domaine', kind: G.domReady() ? 'green' : '', size: 'sm' })}</div></div>`;
}
const stepName = (b, k) => DOMAINE[b].steps[k][0];
// 1.107.3 : ce qui manque pour construire, écrit en rouge sous le prix
const missing = cost => {
    const l = G.costParts(cost)
        .filter(c => !c.ok)
        .map(c => (c.name === 'Pièces' ? `${fmt(c.n - state.money)} pièces` : qtyName(c.n - (state.inventory[c.icon[1]] || 0), c.name)));
    return l.length ? `<small class="dom-miss">Il manque ${l.join(', ')}</small>` : '';
};
// ce que la branche donne en tout, au palier atteint
const domTotalText = b =>
    ({
        barn: () => `+${fmt(G.domStepSum('barn'))} places dans la grange`,
        kitchen: () => `+${G.domStepSum('kitchen')} place${G.domStepSum('kitchen') > 1 ? 's' : ''} dans la file de chaque machine`,
        field: () => `Théo soigne ${G.domStepSum('field')} parcelles de plus`,
        trade: () =>
            `+${G.domStepSum('trade', 'orders')} commande${G.domStepSum('trade', 'orders') > 1 ? 's' : ''} et +${G.domStepSum('trade', 'stall')} place${G.domStepSum('trade', 'stall') > 1 ? 's' : ''} à l’étal`,
        annex: () =>
            [
                ['vat', 'cuve'],
                ['seat', 'siège'],
                ['shelf', 'place de cave'],
                ['trap', 'nasse'],
                ['breed', 'place de sélection'],
            ]
                .map(([k, n]) => [G.domStepSum('annex', k), n])
                .filter(([v]) => v)
                .map(([v, n]) => `+${v} ${v > 1 ? n.replace(/^\S+/, '$&s') : n}`)
                .join(', '),
        armand: () =>
            `${G.armandSlots()} produit${G.armandSlots() > 1 ? 's' : ''} phare${G.armandSlots() > 1 ? 's' : ''}${G.domStepSum('armand', 'keep') ? ', commande conservée' : ''}${G.domStepSum('armand', 'pay') ? `, +${Math.round(G.domStepSum('armand', 'pay') * 100)} % de paiement` : ''}`,
        cargo: () =>
            `+${G.domStepSum('cargo', 'hold')} soute${G.domStepSum('cargo', 'hold') > 1 ? 's' : ''}${G.domStepSum('cargo', 'bonus') ? `, +${Math.round(G.domStepSum('cargo', 'bonus') * 100)} % de bonus` : ''}`,
        quay: () =>
            `+${G.domStepSum('quay', 'line')} ligne${G.domStepSum('quay', 'line') > 1 ? 's' : ''}${G.domStepSum('quay', 'fast') ? `, retour ${Math.round(G.domStepSum('quay', 'fast') * 100)} % plus rapide` : ''}`,
        guests: () => `Les visiteurs restent ${Math.round(G.domStepSum('guests') * 100)} % plus longtemps`,
        treilles: () =>
            `Vignes ${Math.round(G.domStepSum('treilles', 'speed') * 100)} % plus rapides${G.domStepSum('treilles', 'yield') ? ` et +${G.domStepSum('treilles', 'yield')} raisin${G.domStepSum('treilles', 'yield') > 1 ? 's' : ''} par vendange` : ''}`,
        galerie: () =>
            `+${Math.round(G.domStepSum('galerie', 'val') * 100)} % valeur créations et crus${G.domStepSum('galerie', 'patSlot') ? `, +${G.domStepSum('galerie', 'patSlot')} vitrine pâtissière` : ''}${G.domStepSum('galerie', 'chaiVat') ? `, +${G.domStepSum('galerie', 'chaiVat')} cuve au chai` : ''}`,
    })[b]();
const domStepsBar = (l, max) =>
    `<div class="dom-steps" role="progressbar" aria-valuenow="${l}" aria-valuemin="0" aria-valuemax="${max}">${Array.from({ length: max }, (_, k) => `<i class="${k < l ? 'on' : ''}"></i>`).join('')}</div>`;

// la fiche du bâtiment choisi sur le plan ou dans la liste
function domCardHtml({ thumb, title, desc, l, max, unit, activeText, nextTitle, nextCost, canBuy, act, data }) {
    const maxed = l >= max;
    const cls = `card branch-card dom-card${maxed ? ' is-max' : ''}`;
    const pill = maxed
        ? `<span class="dom-lvl-pill max">Complet · ${l}/${max}</span>`
        : `<span class="dom-lvl-pill">${unit} ${l}/${max}</span>`;
    return `<div class="${cls}" id="dom-focus">
        <div class="dom-card-head">
            <div class="dom-thumb-wrap">${thumb}</div>
            <div class="dom-card-body">
                <div class="dom-card-top">
                    <div class="dom-card-name">${title}</div>
                    ${pill}
                </div>
                <div class="dom-card-desc">${desc}</div>
                ${domStepsBar(l, max)}
            </div>
        </div>
        ${activeText ? `<div class="dom-active-band"><span class="dom-active-tag">Actif</span><span class="dom-active-txt">${activeText}</span></div>` : ''}
        ${
            nextCost
                ? `<div class="dom-next-row"><div class="dom-next-info"><div class="dom-next-lbl">${nextTitle}</div>${costRow(G.costParts(nextCost))}${missing(nextCost)}</div>${btn('Construire', { act, data, kind: canBuy ? 'green' : '', disabled: !canBuy })}</div>`
                : ''
        }
    </div>`;
}

// 1.205 : une ligne par bâtiment, le reste est dans la fiche
function domRowHtml(id, { thumb, title, l, max, unit, activeText, nextStep, nextCost, canBuy, act, data }, sel) {
    const sub = (l ? `<b>${unit} ${l}/${max}</b> · ${activeText}` : `<b>À bâtir</b> · ${nextStep}`).replace(/ %/g, '\u00a0%');
    const side = !nextCost
        ? '<span class="chip ok">Complet</span>'
        : canBuy
          ? btn('Construire', { act, data, kind: 'green', size: 'sm' })
          : `<span class="dom-row-cost">${COIN()}${fmt(nextCost.coins)}</span>`;
    return `<div class="dw-row dom-row${sel ? ' sel' : ''}">
        <button class="dw-row-main" data-act="domFocusBldg" data-id="${id}" aria-label="Ouvrir la fiche : ${title}">
            <span class="dom-row-art">${thumb}</span>
            <span class="dw-row-txt"><b>${title}</b><small>${sub}</small></span>
        </button>${side}
    </div>`;
}

function branchInfo(b) {
    const D = DOMAINE[b],
        l = G.domLvl(b),
        max = G.domMax();
    const next = l < max ? G.domCost(b) : null;
    return {
        thumb: domThumb(b, l),
        title: D.name,
        desc: D.desc,
        l,
        max,
        unit: 'Palier',
        activeText: l ? domTotalText(b) : '',
        nextStep: next ? stepName(b, l) : '',
        nextTitle: next ? `Palier ${l + 1} · ${stepName(b, l)}` : '',
        nextCost: next,
        canBuy: !!next && G.domCan(b),
        act: 'buyDomaine',
        data: { b },
    };
}
// 1.107 & 1.200 : les dépendances du domaine
function workInfo(w) {
    const W = WORKS[w],
        l = G.workLvl(w),
        max = G.workMax();
    const next = l < max ? G.workCost(w) : null;
    return {
        thumb: workThumb(w, l),
        title: W.name,
        desc: W.desc,
        l,
        max,
        unit: 'Niv.',
        activeText: l ? W.steps[l - 1] : '',
        nextStep: next ? W.steps[l] : '',
        nextTitle: next ? `Niveau ${l + 1} · ${W.steps[l]}` : '',
        nextCost: next,
        canBuy: !!next && G.gworkCan(w),
        act: 'buyWork',
        data: { w },
    };
}
function planUpInfo() {
    const l = G.planUpLvl(),
        max = G.planUpMax();
    const next = l < max ? G.planUpCost() : null;
    return {
        thumb: domThumb('plan', l),
        title: PLAN_UPGRADE.name,
        desc: PLAN_UPGRADE.desc,
        l,
        max,
        unit: 'Palier',
        activeText: l ? `Jusqu’à ${G.planCap()} plats ou bières par plan` : '',
        nextStep: next ? PLAN_UPGRADE.steps[l] : '',
        nextTitle: next ? `Palier ${l + 1} · ${PLAN_UPGRADE.steps[l]}` : '',
        nextCost: next,
        canBuy: !!next && G.planUpCan(),
        act: 'buyPlanUp',
    };
}

function domTributeCardHtml() {
    if (!G.domTributeOpen || !G.domTributeOpen()) return '';
    const ready = G.domTributeReady();
    const pv = G.domTributePreview();
    const matName = ITEMS[pv.matId] ? ITEMS[pv.matId].name.toLowerCase() : pv.matId;
    const tr = pv.grapeTerroir ? VINE_TERROIR_BY_ID[pv.grapeTerroir] : null;
    const grapePart = tr ? ` · +${pv.grapeQty} ${tr.grapeName.toLowerCase()}` : '';
    return `<div class="card dom-tribute-card${ready ? ' ready' : ''}">
        <div class="card-head">
            <div class="card-main">
                <div class="card-title">Rente du jour</div>
                <div class="card-sub"><b>+${fmt(pv.coins)}</b>${COIN()} · <b>+${pv.matCount}</b> ${matName}${grapePart}</div>
            </div>
            <div class="card-side">${
                ready
                    ? btn('Encaisser', { act: 'claimDomTribute', kind: 'gold', size: 'sm' })
                    : '<span class="chip ok">Reçue</span>'
            }</div>
        </div>
    </div>`;
}

function renderDomaineHtml() {
    const wineOpen = G.domWineOpen();
    let tab = ui.sel.domTab || (wineOpen ? 'vignoble' : 'dom');
    if (tab === 'works') {
        tab = 'dom';
        ui.sel.domSub = 'works';
    }
    if (tab === 'crus' && !G.vignoVisitesOpen()) tab = 'vignoble';
    if (!['vignoble', 'chai', 'caveau', 'crus', 'dom'].includes(tab)) tab = wineOpen ? 'vignoble' : 'dom';
    if (tab === 'dom' && !lieuLa('domaine')) tab = 'vignoble';
    if (!wineOpen && tab !== 'dom') tab = 'dom';

    const nb = DOMAINE_IDS.filter(G.domCan).length + (G.planUpCan() ? 1 : 0);
    const nw = G.worksOpen() ? WORK_IDS.filter(G.gworkCan).length : 0;
    const trib = G.domTributeReady && G.domTributeReady() ? 1 : 0;
    const D = wineOpen ? G.ensureDomWine() : null;
    const readyVines = D ? Object.keys(D.plots).filter(id => G.vinePlotStage(id) === 'maturite' || G.vinePlotStage(id) === 'tardive').length : 0;
    const readyVats = D ? G.domWineReadyCount() + G.domWineCareCount() : 0;
    const readyCaveau = D ? G.domWineOrdersReady() + (G.domWineBookClaimable() ? 1 : 0) : 0;

    const tabs = [
        ['vignoble', 'Vignoble', null, G.vignoMilOpen() ? tabDot(G.vignoAttend(), readyVines + G.vignoPret().vigne) : readyVines, !wineOpen],
        ['chai', 'Chai', null, readyVats, !wineOpen],
        ['caveau', 'Caveau', null, readyCaveau, !wineOpen],
        ...(G.vignoVisitesOpen() ? [['crus', 'Renommée', null, G.vignoPret().crus]] : []),
        ['dom', 'Bâtiments', null, nb + nw + trib],
    ].filter(x => x[0] !== 'dom' || lieuLa('domaine'));
    const spent = G.domSpent();
    let body;
    if (tab === 'vignoble') {
        body = domWineVignobleHtml();
    } else if (tab === 'chai') {
        body = domWineChaiHtml();
    } else if (tab === 'caveau') {
        body = domWineCaveauHtml();
    } else if (tab === 'crus') {
        body = vignoCrusHtml();
    } else {
        const sub = ui.sel.domSub === 'works' && G.worksOpen() ? 'works' : 'dom';
        const isWorks = sub === 'works';
        const subBar = `<div class="inner-tabs dom-inner">${segmented(
            [
                ['dom', 'Améliorations', null, nb],
                ['works', G.worksOpen() ? 'Dépendances' : `Dépendances · niv. ${WORKS_LVL}`, null, nw, !G.worksOpen()],
            ],
            sub,
            'domSub',
        )}</div>`;
        let inner;
        if (isWorks && !G.worksOpen()) inner = `<p class="empty">Les dépendances s’ouvrent au niveau ${WORKS_LVL}.</p>`;
        else {
            const infos = isWorks ? WORK_IDS.map(w => [w, workInfo(w)]) : [['plan', planUpInfo()], ...DOMAINE_IDS.map(b => [b, branchInfo(b)])];
            const ready = infos.filter(([, x]) => x.canBuy).map(([id]) => id);
            // la fiche ouverte : le bâtiment touché, sinon le premier qu'on peut construire
            const sel = infos.some(([id]) => id === ui.sel.domFocus) ? ui.sel.domFocus : ready[0] || infos[0][0];
            const curProg = isWorks ? G.worksTotal() : G.domTotal() + G.planUpLvl();
            const maxProg = isWorks ? WORK_IDS.length * G.workMax() : DOMAINE_IDS.length * G.domMax() + G.planUpMax();
            const scene = isWorks ? worksScene(state.works, { sel, ready }) : domaineScene(state.domaine, { plan: G.planUpLvl(), sel, ready });
            const summary = `<div class="dom-summary">
            <div class="dom-summary-main">
                <div class="dom-summary-row">
                    <span class="dom-summary-title">${isWorks ? 'Dépendances bâties' : 'Avancement du domaine'}</span>
                    <span class="dom-summary-val">${curProg} / ${maxProg}${curProg >= maxProg ? ' · Complet' : ''}</span>
                </div>
                <div class="dom-summary-track"><i style="width:${Math.round((curProg / maxProg) * 100)}%"></i></div>
            </div>
            ${spent ? `<div class="dom-spent-pill" title="Pièces investies dans le domaine">${COIN()}<span>${fmt(spent)}</span></div>` : ''}
        </div>`;
            inner = `<div class="dom-scene-frame">${scene}</div>
            ${domCardHtml(infos.find(([id]) => id === sel)[1])}
            ${domTributeCardHtml()}${summary}
            <div class="card dw-rows dom-rows">${infos.map(([id, x]) => domRowHtml(id, x, id === sel)).join('')}</div>
            ${hint('Touchez un bâtiment sur le plan ou dans la liste pour ouvrir sa fiche. Un point doré : vous avez de quoi le construire.')}`;
        }
        body = `${subBar}${inner}`;
    }
    return `<div class="dom-view-wrap">${segmented(tabs, tab, 'domTab')}${body}</div>`;
}

function renderDomaineView(el) {
    if (ui.sel.domaine) {
        if (['vignoble', 'chai', 'caveau', 'crus', 'dom', 'works'].includes(ui.sel.domaine)) {
            ui.sel.domTab = ui.sel.domaine;
        }
        ui.sel.domaine = null;
    }
    blocks(el, [['domaineMain', renderDomaineHtml()]]);
}
defineView('village/domaine', renderDomaineView);

defineSheet('domaine', {
    cls: 'domaine-sheet',
    title: () => 'Le Grand Domaine',
    render: renderDomaineHtml,
});

function renderVillage(el) {
    // 1.73 : trois onglets : l'histoire et les chantiers, les villageois, le concours
    const ids = G.presentVillagers();
    const gift = ids.filter(id => !G.giftedToday(id) && G.giftable(id).length).length + (G.storiesReady ? G.storiesReady() : 0);
    if (['story', 'people', 'contest'].includes(ui.sel.village)) {
        ui.sel['it:village'] = ui.sel.village;
        ui.sel.village = null;
    }
    const T = innerTabs(
        'village',
        [
            ['story', 'Histoire', null, 0],
            ['people', 'Villageois', null, gift],
            ['contest', 'Concours', null, 0],
        ].filter(x => x[0] !== 'contest' || lieuLa('concours')),
        'story',
    );
    const t = T.cur;
    blocks(el, [
        ['tabs', T.html],
        // 1.9 : tout ce qu'on livre est dans Commandes, le marchand au Marché ; ici, le village et ses habitants
        ['story', t === 'story' ? storyCard() : ''],
        ['domaine', t === 'story' && lieuLa('domaine') ? domaineCard() : ''],
        ['contest', t === 'contest' ? contestCard() : ''],
        ['giantfair', t === 'contest' ? giantFairCard() : ''],
        ['villagers', t === 'people' ? villagersCard(true) : ''],
    ]);
}
defineView('village/village', renderVillage);

export function setupVillage() {
    actions({
        domaine: () => {
            closeSheet('domaine');
            ui.sel.domTab = 'dom';
            go('village/domaine#dom');
        },
        domaineWine: () => {
            closeSheet('domaine');
            ui.sel.domTab = 'vignoble';
            go('village/domaine#vignoble');
        },
        claimDomTribute: el => G.claimDomTribute(el),
        domFocusBldg: (el, d) => {
            if (!d.id) return;
            ui.sel.domFocus = d.id;
            // depuis la bannière de l'Histoire : on ouvre le domaine sur ce bâtiment
            if (el.closest('.dom-banner')) {
                ui.sel.domTab = 'dom';
                ui.sel.domSub = 'dom';
                go('village/domaine#dom');
                return;
            }
            setTimeout(() => {
                document.getElementById('dom-focus')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 30);
        },
        domTab: (el, d) => {
            if (d.v !== 'dom' && !G.domWineOpen()) return;
            ui.sel.domTab = d.v;
        },
        domSub: (el, d) => {
            if (d.v === 'works' && !G.worksOpen()) return;
            ui.sel.domSub = d.v;
        },
        buyWork: (el, d) => {
            const w = d.w,
                n = G.workLvl(w) + 1;
            ui.sel.domFocus = w;
            askBuy(
                {
                    title: WORKS[w].name,
                    icon: ['ui', 'house'],
                    text: `Niveau ${n} : ${WORKS[w].steps[n - 1].toLowerCase()}.`,
                    cost: G.workCost(w).coins,
                    mats: Object.fromEntries(Object.entries(G.workCost(w)).filter(([k]) => k !== 'coins')),
                    run: at => G.buyWork(w, at),
                },
                el,
            );
        },
        buyPlanUp: el => {
            const n = G.planUpLvl() + 1;
            const c = G.planUpCost();
            if (!c) return;
            ui.sel.domFocus = 'plan';
            askBuy(
                {
                    title: PLAN_UPGRADE.name,
                    icon: PLAN_UPGRADE.icon,
                    text: `Palier ${n} : ${PLAN_UPGRADE.steps[n - 1].toLowerCase()}.`,
                    cost: c.coins,
                    mats: Object.fromEntries(Object.entries(c).filter(([k]) => k !== 'coins')),
                    run: at => G.buyPlanUp(at),
                },
                el,
            );
        },
        buyDomaine: (el, d) => {
            const b = d.b,
                n = G.domLvl(b) + 1;
            ui.sel.domFocus = b;
            askBuy(
                {
                    title: DOMAINE[b].name,
                    icon: DOMAINE[b].icon,
                    text: `Palier ${n} : ${stepName(b, n - 1).toLowerCase()}.`,
                    cost: G.domCost(b).coins,
                    mats: Object.fromEntries(Object.entries(G.domCost(b)).filter(([k]) => k !== 'coins')),
                    run: at => G.buyDomaine(b, at),
                },
                el,
            );
        },
        map: (el, d) => {
            ui.sel.map = d.m;
            ui.sel.proj = null;
        },
        proj: (el, d) => (ui.sel.proj = d.p),
        giveProject: (el, d) => G.giveToProject(d.p, d.item, el),
        giveAllProject: (el, d) => G.giveAllToProject(d.p, el),
        finishProject: (el, d) => G.finishProject(d.p, el),
        starAnimal: (el, d) => G.buyStarAnimal(+d.k, el),
        serveCritic: el => G.serveCritic(el),
        giveHoliday: el => G.giveHoliday(el),
        giveContract: el => G.giveContract(el),
        seasonTier: (el, d) => G.claimSeasonTier(+d.k, el),
        helpNeighbor: (el, d) => G.helpNeighbor(+d.k, el),
        helpSpecial: el => G.helpSpecial(el),
        buyMerchant: (el, d) => G.buyMerchant(+d.k, el),
        contestTier: (el, d) => G.claimContestTier(+d.k, el),
        giveStory: (el, d) => G.giveStory(d.v, el),
        toggleGift: (el, d) => (ui.sel.gift = ui.sel.gift === d.v ? null : d.v),
        gift: (el, d) => {
            if (G.giveGift(d.v, d.id, el)) ui.sel.gift = null;
        },
    });
}
