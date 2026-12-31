// Le livre de la ferme : collection (et ses quarts), maîtrise, exploits, légende et album photo.
import { lieuLa } from '../../core/ferme.js';
import { state } from '../../core/state.js';
import { fmt, qtyName } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { SEASONS, EVENTS } from '../../data/world.js';
import { MEDALS, MAX_LEVEL, BOOK_QUARTERS, MASTERY_NAMES, MASTERY_EXTRA_NAMES as EXTRA_NAMES } from '../../data/progress.js';
import { ACHIEVEMENTS, LEGEND_RUBANS } from '../../data/meta.js';
import { DEFI, DEFIS } from '../../data/defis.js';
import { FARM_SEASONS } from '../../data/port.js';
import { VILLAGERS } from '../../data/village.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { ico, art, qStar, SPR } from '../icons.js';
import { emptyGo, btn, bar, segmented, empty, hint } from '../kit.js';
import { defineSheet, sheetOpts } from '../sheets.js';
import { page as pager, searchBox, queryOf, matchQ, filterOf, filterChips, noHit } from '../pager.js';
import { PACK } from '../../data/paquets.js';
import { QUALITY } from '../../data/farm.js';
import { pkHtml } from '../paquets.js';
import { perfumeSvg } from '../../art/perfume.js';
import { confSvg } from '../../art/confiserie.js';
import { renameBtn } from './rename.js';
import { confirmTap } from '../confirm.js';

const COIN = () => ico(['ui', 'coin']);
const medals = n => `<span class="medals">${MEDALS.map((m, k) => `<i class="ico">${art('ui', k < n ? m : 'medalOff')}</i>`).join('')}</span>`;

// ---------------- collection ----------------
function quarters() {
    const p = G.bookProgress(),
        got = state.bookQuarters || [];
    const ratio = p.total ? p.found / p.total : 0;
    return `<div class="card book-quarters"><div class="bq-head"><b>Tout le livre : ${p.found} / ${p.total}</b><span>${Math.floor(ratio * 100)} %</span></div>${bar(ratio)}
        <div class="tiers-row">${BOOK_QUARTERS.map((q, k) =>
            got[k]
                ? `<span class="stier done">${ico(['ui', 'check'])}</span>`
                : p.total > 0 && ratio >= q
                  ? btn(`${q * 100} %`, { act: 'quarter', data: { k }, kind: 'gold', size: 'sm' })
                  : `<span class="stier">${q * 100} %</span>`,
        ).join('')}</div>
        <div class="card-sub">À chaque quart : des pièces et des matériaux rares. Livre complet : le Livre d’or et 1 ruban.</div></div>`;
}

const pct = q => `${Math.round(q * 100)} %`;
const dots = e => {
    if (!((e.kind === 'item' || (e.kind === 'fish' && e.fish)) && e.id)) return '';
    const q = state.qmade[e.id] || { s: 0, g: 0 };
    return `<span class="bk-dots"><i class="b"></i><i class="${q.s ? 's' : ''}"></i><i class="${q.g ? 'g' : ''}"></i>${q.p || q.d ? `<i class="${q.p ? 'p' : ''}"></i><i class="${q.d ? 'd' : ''}"></i>` : ''}</span>`;
};
const starsOf = n => (n ? `<span class="bk-star">${'★'.repeat(n)}${'☆'.repeat(Math.max(0, 3 - n))}</span>` : '');

// l'étagère : une carte par page, avec ses quatre paliers
function shelf() {
    const cards = G.bookPages().map(p => {
        const list = p.entries();
        const n = G.pageCount(p);
        const tot = p.abs ? p.abs[3] : list.length;
        const got = [0, 1, 2].map(k => (state.bookTiers[p.id] || [])[k]);
        got[3] = state.pagesDone[p.id];
        let rdy = 0;
        const pips = [0, 1, 2, 3]
            .map(k => {
                const goal = p.abs ? p.abs[k] : k < 3 ? Math.max(1, Math.ceil(tot * BOOK_QUARTERS[k])) : tot;
                const isReady = tot > 0 && n >= goal && !got[k];
                if (isReady) rdy++;
                return `<span class="${got[k] ? 'on' : isReady ? 'rdy' : ''}">${got[k] ? '✓' : p.abs ? goal : pct(BOOK_QUARTERS[k]).replace(' %', '')}</span>`;
            })
            .join('');
        return `<button class="bk-pg" data-act="bookPage" data-p="${p.id}">${rdy ? `<span class="bk-new">${rdy}</span>` : ''}<div class="top">${ico(p.icon, 'ico big')}<div><b>${p.name}</b><small>${fmt(n)} / ${fmt(tot)}</small></div></div>${bar(Math.min(1, tot ? n / tot : 0))}<div class="bk-pips">${pips}</div></button>`;
    }).join('');
    return `<div class="bk-shelf">${cards}</div><p class="card-sub center">Touchez une page pour l’ouvrir. Chaque page a quatre paliers : le dernier donne 1 ruban.</p>`;
}

function pageView(page) {
    const list = page.entries();
    const n = G.pageCount(page);
    const tot = page.abs ? page.abs[3] : list.length;
    const ladder = [0, 1, 2, 3]
        .map(k => {
            const r = k < 3 ? G.pageTierReward(k) : null;
            const got = k < 3 ? (state.bookTiers[page.id] || [])[k] : state.pagesDone[page.id];
            const goal = page.abs ? page.abs[k] : k < 3 ? Math.max(1, Math.ceil(tot * BOOK_QUARTERS[k])) : tot;
            const ready = tot > 0 && n >= goal && !got;
            const lab = page.abs ? `${goal} ${goal > 1 ? page.unit.replace(/(?= |$)/g, 's') : page.unit}` : pct(BOOK_QUARTERS[k]);
            const rew = k < 3 ? `${fmt(r.coins)}${r.item ? ` + ${qtyName(r.item[1], ITEMS[r.item[0]].name)}` : ''}` : `${fmt(G.pageReward())} + 1 ruban`;
            const action = ready
                ? btn('Réclamer', { act: k < 3 ? 'bookTier' : 'claimPage', data: k < 3 ? { p: page.id, k } : { p: page.id }, kind: 'gold', size: 'sm' })
                : '';
            return `<div class="${got ? 'on' : ready ? 'rdy' : ''}"><b>${got ? '✓ ' : ''}${lab}</b><em>${rew}</em>${action}</div>`;
        })
        .join('');
    const head = `<div class="bk-head"><h3>${page.name} <small>${fmt(n)} / ${fmt(tot)}</small></h3>${bar(Math.min(1, tot ? n / tot : 0))}<div class="bk-ladder">${ladder}</div></div>`;
    const empty =
        page.dyn && !list.length
            ? `<p class="card-sub center">${page.id === 'varieties' ? 'Croisez des plantes au labo : chaque variété créée a sa fiche ici.' : page.id === 'beers' ? 'Brassez une bière à la brasserie : elle aura sa fiche ici.' : page.id === 'perfumes' ? 'Composez un parfum à l’Atelier du Parfumeur : il aura sa fiche ici.' : page.id === 'confiseries' ? 'Façonnez une confiserie à l’Atelier Confiserie : il aura sa fiche ici.' : 'Fixez une race à la station : elle aura sa fiche ici.'}</p>`
            : '';
    // les entrées encore inconnues : les 9 premières seulement, le reste est compté
    let shownUnknown = 0,
        hidden = 0;
    // 1.64 : une page qui se remplit (260 bières…) : les trouvées par paquets de 24, puis les inconnues
    const q = queryOf('book:' + page.id);
    const found = list.filter(e => G.isFound(e) && matchQ(q, e.name)),
        pg = pager('book:' + page.id + ':p', found, 24);
    // les inconnues seulement sur la dernière page, et pas pendant une recherche
    const last = pg.cur === pg.pages - 1;
    const shown = [...pg.items, ...(q || !last ? [] : list.filter(e => !G.isFound(e)))];
    const grid = shown
        .map(e => {
            const f = G.isFound(e),
                c = state.collection[e.key];
            if (!f && ++shownUnknown > 9) {
                hidden++;
                return '';
            }
            if (!f) return `<div class="entry unknown"><span class="entry-ico">${art(e.icon[0], e.icon[1])}</span><b>???</b><small>${e.hint}</small></div>`;
            const sub = e.fish
                ? `Record : ${(Math.round(((c && c.best) || 0) * 100) / 100).toString().replace('.', ',')} kg`
                : e.kind === 'beer' || e.kind === 'perfume' || e.kind === 'confiserie'
                  ? ''
                  : e.kind === 'variety'
                    ? e.star
                        ? 'Fixée'
                        : 'Pas fixée'
                    : e.kind === 'item' && e.id && G.masteryCount(e.id)
                      ? `×${fmt(G.masteryCount(e.id))}`
                      : c
                        ? `×${fmt(c.n)}`
                        : '';
            const pf = e.kind === 'perfume' ? G.perfumeOf(e.id) : null;
            const cf = e.kind === 'confiserie' ? G.confOf(e.id) : null;
            const bs =
                e.kind === 'beer' && state.brew && state.brew.beers[e.id]
                    ? state.brew.beers[e.id].stars
                    : pf
                      ? pf.stars
                      : cf
                        ? cf.stars
                        : 0;
            const pic = pf ? perfumeSvg(pf) : cf ? confSvg(cf) : art(e.icon[0], e.icon[1]);
            return `<button class="entry" data-act="open" data-sheet="bookEntry" data-key="${e.key}"><span class="entry-ico">${pic}${f && e.star && e.kind !== 'variety' ? qStar(2, 'entry-star') : ''}</span><b>${esc(e.name)}</b>${starsOf(bs)}<small>${sub}</small>${dots(e)}</button>`;
        })
        .join('');
    return `<button class="bk-back" data-act="bookBack">‹ Toutes les pages</button>${head}${empty}${q && !found.length ? noHit('book:' + page.id) : ''}${pg.top}<div class="book-grid">${grid}</div>${pg.more}${hidden ? `<p class="card-sub center">… et ${hidden} autre${hidden > 1 ? 's' : ''} à découvrir.</p>` : ''}`;
}

function collection(o) {
    if (o.page === 'paquets') return [['pk', paquetsPage()]];
    const page = G.bookPages().find(p => p.id === o.page);
    const nFound = page ? page.entries().filter(e => G.isFound(e)).length : 0;
    return page
        ? [
              ['ps', nFound > 24 ? searchBox('book:' + page.id, 'Chercher dans la page') : ''],
              ['p', pageView(page)],
          ]
        : [
              ['q', quarters()],
              ['shelf', shelf()],
              ['pkt', paquetsTile()],
          ];
}

// la fiche d'une entrée
defineSheet('bookEntry', {
    static: true,
    title: o => {
        const i = G.entryInfo(o.key);
        return i ? esc(i.e.name) : 'Fiche';
    },
    render(o) {
        const i = G.entryInfo(o.key);
        if (!i) return empty('Cette page n’existe plus.');
        const e = i.e;
        const cnt = i.counters
            ? `<div class="bk-cnt">${i.counters.map((c, k) => `<div class="${['', 's', 'g', 'p', 'd'][k] || ''}"><b>${fmt(c[1])}</b><small>${c[0].toUpperCase()}</small></div>`).join('')}</div>`
            : '';
        const withMast = i.found && e.id && ITEMS[e.id] && ITEMS[e.id].sell && (e.kind === 'item' || (e.kind === 'fish' && e.fish));
        const lines = i.lines
            .filter(l => !(withMast && l[0] === 'Maîtrise'))
            .map(([l, v]) => `<div class="bk-line"><span>${l}</span><span>${esc(String(v))}</span></div>`)
            .join('');
        const mamie = i.anecdote
            ? `<div class="bk-odette">${art('villager', 'odette')}<p>${i.locked ? esc(i.anecdote) : `« ${esc(i.anecdote)} »`}<br><small>Page de Mamie Odette</small></p></div>`
            : '';
        const pf = e.kind === 'perfume' ? G.perfumeOf(e.id) : null;
        const cf = e.kind === 'confiserie' ? G.confOf(e.id) : null;
        const pic = pf ? perfumeSvg(pf) : cf ? confSvg(cf) : art(e.icon[0], e.icon[1]);
        return `<div class="bk-fiche">${pic}<h3>${esc(e.name)}</h3>${starsOf(i.stars)}${i.found ? '' : `<p class="card-sub">${e.hint}</p>`}${cnt}${withMast ? masteryBlock(e.id) : ''}${lines}${mamie}</div>`;
    },
});

// ---------------- maîtrise (1.86 : dans la fiche de chaque produit) ----------------
function masteryBlock(id) {
    const sv = G.masteryStars(id),
        n = G.masteryCount(id),
        t = G.nextTier(id),
        x = G.nextExtra(id);
    const next =
        sv >= 3
            ? x
                ? `${bar(n / x)}<div class="card-sub">${fmt(n)} / ${fmt(x)} pour le rang ${EXTRA_NAMES[G.masteryExtra(id)]}${G.masteryExtra(id) ? ` · rang ${EXTRA_NAMES[G.masteryExtra(id) - 1]} atteint` : ''}</div>`
                : `<div class="card-sub">Rang diamant atteint · ${fmt(n)} produits</div>`
            : `${bar(n / t)}<div class="card-sub">${fmt(n)} / ${fmt(t)} pour l’étoile ${MASTERY_NAMES[sv]}</div>`;
    return `<div class="bk-mast"><div class="pname"><span>Maîtrise ${medals(sv)}</span>${btn('?', { act: 'open', data: { sheet: 'guide', page: 'mastery' }, size: 'sm', kind: 'ghost', title: 'Comment marche la maîtrise ?' })}</div>${next}</div>`;
}

// ---------------- exploits : trophées et succès ----------------
function exploits() {
    const shelf = `<div class="trophy-shelf">${SEASONS.map(sv => {
        const n = state.trophies[sv.id] || 0;
        return `<div class="trophy-slot${n ? '' : ' empty'}"><span class="t-ico">${art('ui', 'trophy')}<span class="t-season">${art('ui', sv.icon)}</span></span><small>${EVENTS[sv.id].name}</small><b>${n ? '×' + n : 'À gagner'}</b></div>`;
    }).join('')}</div>`;
    // 1.71 : les succès : à réclamer d'abord, par filtre et par pages
    // 1.295 : les plus avancés d'abord
    const near = a => G.achValue(a) / a.tiers[Math.min(G.achClaimed(a), 2)];
    const can0 = ACHIEVEMENTS.filter(G.achClaimable),
        todo = ACHIEVEMENTS.filter(a => G.achClaimed(a) < 3 && !G.achClaimable(a)).sort((a, b) => near(b) - near(a)),
        full = ACHIEVEMENTS.filter(a => G.achClaimed(a) >= 3);
    const opts = [
        ['todo', 'En cours', can0.length + todo.length],
        ['done', 'Terminés', full.length],
    ];
    const f = filterOf('achs', opts);
    const pg = pager('achs:' + f, f === 'done' ? full : [...can0, ...todo], 8, { foot: true });
    const achs = pg.items
        .map(a => {
            const done = G.achClaimed(a),
                val = G.achValue(a);
            const max = done >= 3,
                target = a.tiers[Math.min(done, 2)];
            const can = G.achClaimable(a);
            const r = G.achReward(Math.min(done, 2));
            return `<div class="card ach${can ? ' can' : ''}">${ico(a.icon, 'ico big')}
            <div class="card-main"><div class="card-title">${a.name}${medals(done)}</div>
            <div class="card-sub">${max ? 'Tous les paliers sont atteints.' : G.achDesc(a, target)}</div>
            ${max ? '' : `<div class="ach-bar">${bar(val / target)}<small>${fmt(Math.min(val, target))} / ${fmt(target)}</small></div>`}</div>
            ${max ? '' : `<div class="card-side col"><span class="reward">${fmt(r.coins)}${COIN()}</span>${r.ruban ? `<span class="reward">+${r.ruban}${ico(['ui', 'ribbon'])}</span>` : ''}${can ? btn('Réclamer', { act: 'claimAch', data: { id: a.id }, kind: 'gold', size: 'sm' }) : ''}</div>`}</div>`;
        })
        .join('');
    // 1.74.7 : les succès d'abord, l'étagère des trophées de saison en bas
    return [
        ['achs', `${full.length ? filterChips('achs', opts, f) : ''}${pg.top}<div class="list">${achs || empty('Rien ici pour le moment.')}</div>${pg.more}`],
        ['shelf', `<div class="set-title">Trophées des fêtes</div>${shelf}`],
    ];
}

// ---------------- légende ----------------
function legend() {
    const done = state.legend,
        goals = G.legendGoals();
    const r = state.renown || 0;
    return `<div class="card legend-card${done ? ' done' : ''}"><div class="legend-art">${art('ui', 'goldCow')}</div>
        <div class="card-title center">${done ? 'Votre ferme est légendaire' : 'Devenir une Ferme légendaire'}</div>
        <p class="card-sub center">${done ? 'Le canton entier connaît votre nom. La vache dorée veille sur vos champs.' : `Le grand but de Meuh. Réussissez ces ${goals.length} exploits pour recevoir la vache dorée, ${LEGEND_RUBANS} rubans et le titre pour toujours. ${goals.filter(g => g.ok).length} / ${goals.length} réussis.`}</p>
        <div class="lgoals">${goals.map(g => `<div class="lgoal${g.ok ? ' ok' : ''}">${ico(['ui', g.ok ? 'check' : 'medalOff'])}<span>${g.name}</span><small>${g.v}</small></div>`).join('')}</div>
        ${done ? '' : btn('Devenir légendaire', { act: 'claimLegend', kind: G.legendReady() ? 'gold' : '', wide: true, disabled: !G.legendReady() })}
        <p class="card-sub center">Renommée : ${r} étoile${r > 1 ? 's' : ''}${state.level >= MAX_LEVEL ? '' : ` · au niveau ${MAX_LEVEL}, l’expérience se transforme en étoiles de renommée`}.${lieuLa('concours') ? ` Ligue actuelle : ${G.leagueName(G.leagueOf()).toLowerCase()}.` : ''}</p></div>`;
}

// ---------------- album ----------------
export const photoArt = ph =>
    ph.kind === 'building'
        ? SPR.building(ph.id, 2)
        : ph.kind === 'house'
          ? SPR.farmhouse(+ph.id)
          : ph.kind === 'item'
            ? SPR.item(ph.id)
            : ph.kind === 'villager'
              ? SPR.villager(ph.id)
              : SPR.ui(ph.id);

function album() {
    const list = state.album || [];
    const card = btn('Une carte postale de la ferme', { act: 'open', data: { sheet: 'postcard' }, kind: 'gold', wide: true, icon: ['ui', 'camera'] });
    if (!list.length) return card + '<p class="empty">Les grands moments de votre ferme (chantiers, niveaux, concours…) apparaîtront ici en photo.</p>';
    return `${card}<p class="card-sub center">${list.length} souvenir${list.length > 1 ? 's' : ''}. Touchez une photo pour la regarder ou la partager.</p>
        <div class="album">${list
            .map(
                (ph, k) =>
                    `<button class="polaroid" data-act="open" data-sheet="photo" data-k="${k}" style="--r:${((k * 37) % 7) - 3}deg"><span class="ph-art" style="background:${G.PHOTO_BG[ph.season] || '#fff'}">${photoArt(ph)}</span><b>${esc(ph.title)}</b><small>Jour ${ph.day}</small></button>`,
            )
            .join('')}</div>`;
}

// ---------------- grands défis (1.93) : une feuille par défi joué, avec ses résultats ----------------
const CUPS = ['cupNone', 'cupBronze', 'cupSilver', 'cupGold', 'cupPlat', 'cupDiamond'];
const dayText = at => new Date(at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
const runText = h => {
    const days = Math.max(1, Math.ceil((h.at - h.start) / 86400000));
    const res = h.medal ? `${DEFI.medals[h.medal - 1].name}` : `Sans médaille (${h.steps} étape${h.steps > 1 ? 's' : ''} sur 4)`;
    return `<li class="run${h.medal ? ' won' : ''}">${ico(['ui', CUPS[h.medal || 0]])}<span><b>${res}</b> · ${days} jour${days > 1 ? 's' : ''}</span><small>${dayText(h.at)}</small></li>`;
};
// 1.95 : les trophées des saisons de la ferme (une ligne par saison finie, datée)
const FS_BY_ID = Object.fromEntries(FARM_SEASONS.map(s => [s.id, s]));
const ORD = ['', '1re', '2e', '3e', '4e', '5e'];
function seasonTrophies() {
    const log = G.farmSeasonLog();
    if (!log.length) return '';
    const rows = log
        .slice()
        .reverse()
        .map(r => {
            const th = FS_BY_ID[r.id];
            if (!th) return '';
            const cup = r.rank ? ['cupNone', 'cupGold', 'cupSilver', 'cupBronze'][r.rank <= 3 ? r.rank : 0] : r.tiers >= 5 ? th.deco : 'cupNone';
            return `<li class="run${r.rank === 1 || r.tiers >= 5 ? ' won' : ''}">${ico(['ui', cup])}<span><b>${th.name}</b> · ${r.tiers} palier${r.tiers > 1 ? 's' : ''} sur 5 · ${fmt(r.pts)} points${r.rank ? ` · ${ORD[r.rank]} sur 5` : ''}${r.record ? ' · record' : ''}</span><small>${dayText(r.at)}</small></li>`;
        })
        .join('');
    const pod = G.lastPodium();
    const podium = pod
        ? `<div class="card-sub"><b>Dernier podium</b> (${FS_BY_ID[pod.rec.id] ? FS_BY_ID[pod.rec.id].name.toLowerCase() : ''})</div><ul class="runs">${pod.rows.map((x, k) => `<li class="run${x.me ? ' won' : ''}"><b>${k + 1}.</b><span>${x.me ? '<b>Votre ferme</b>' : `${x.name}`}</span><small>${fmt(x.pts)}</small></li>`).join('')}</ul>`
        : '';
    return `<div class="card defi-sheet" style="margin-bottom:10px"><div class="card-main"><div class="card-title">Saisons de la ferme</div><div class="card-sub">${log.length} saison${log.length > 1 ? 's' : ''} terminée${log.length > 1 ? 's' : ''}</div>${podium}<ul class="runs">${rows}</ul></div></div>`;
}
// 1.96 : « Votre année à la ferme » : les douze dernières saisons d'un coup d'œil
function yearCard() {
    const y = G.yearReview();
    if (!y) return '';
    return `<div class="card book-quarters" style="margin-bottom:10px"><div class="bq-head"><b>Votre année à la ferme</b><span>${y.seasons} saison${y.seasons > 1 ? 's' : ''}</span></div>
        <div class="card-sub">${y.tiers} palier${y.tiers > 1 ? 's' : ''} de saison · podiums : ${y.podium[0]} en or, ${y.podium[1]} en argent, ${y.podium[2]} en bronze${y.topTheme ? ` · thème phare : ${y.topTheme.name.toLowerCase().replace('la saison ', '')}` : ''}</div>
        <div class="card-sub">${y.runs} grand${y.runs > 1 ? 's' : ''} défi${y.runs > 1 ? 's' : ''} joué${y.runs > 1 ? 's' : ''}, ${y.medals} médaille${y.medals > 1 ? 's' : ''} dont ${y.golds} en or ou mieux · ${y.minis} défi${y.minis > 1 ? 's' : ''} éclair</div></div>`;
}
function defisPage() {
    const T = (state.defis && state.defis.trophies) || {};
    const cur = G.curDefi();
    if (!G.defiOpen())
        return `<p class="empty">Les grands défis commencent au niveau ${DEFI.lvl}. Chaque défi joué ouvrira ici sa feuille, avec ses résultats.</p>`;
    const H = (state.defis && state.defis.history) || [];
    const count = m => H.filter(h => h.medal === m).length;
    const top = `<div class="card book-quarters"><div class="bq-head"><b>${Object.values(T).filter(t => t.n).length} défi${Object.values(T).filter(t => t.n).length > 1 ? 's' : ''} joué${Object.values(T).filter(t => t.n).length > 1 ? 's' : ''} sur ${Object.keys(DEFIS).length}</b><span>${H.length} partie${H.length > 1 ? 's' : ''}</span></div>
        <div class="card-sub">${DEFI.medals.map((m, k) => `${m.name} ${count(k + 1)}`).join(' · ')}${count(0) ? ` · sans médaille ${count(0)}` : ''}</div></div>`;
    let hidden = 0;
    const sheets = Object.entries(DEFIS)
        .map(([id, def]) => {
            const t = T[id];
            const runs = G.defiHistory(id);
            if (!t && !runs.length)
                return hidden++, ''; // 1.295 : les défis jamais joués se comptent, au lieu de remplir la page
            const best = (t && t.best) || Math.max(0, ...runs.map(r => r.medal));
            const before = Math.max(0, ((t && t.n) || 0) - runs.filter(r => r.medal).length);
            const mine = cur && cur.id === id;
            const shown = runs.slice(-5).reverse();
            return `<div class="card ach defi-sheet${mine ? ' can' : ''}">${ico(['ui', CUPS[best]], 'ico big')}<div class="card-main"><div class="card-title">${def.name}${mine ? ' · en cours' : ''}</div>
                <div class="card-sub">${VILLAGERS[def.who].name} · ${(t && t.n) || runs.length} partie${((t && t.n) || runs.length) > 1 ? 's' : ''}${best ? ` · meilleure : ${DEFI.medals[best - 1].name.toLowerCase()}` : ''}${t && t.gold > 1 ? ` · ${t.gold} fois en or ou mieux` : ''}</div>
                ${shown.length ? `<ul class="runs">${shown.map(runText).join('')}</ul>` : ''}
                ${runs.length > 5 ? `<div class="card-sub">+ ${runs.length - 5} partie${runs.length - 5 > 1 ? 's' : ''} plus ancienne${runs.length - 5 > 1 ? 's' : ''}</div>` : ''}
                ${before > 0 && !runs.length ? `<div class="card-sub">Parties jouées avant le journal : ${before}</div>` : ''}</div></div>`;
        })
        .join('');
    return `${top}${yearCard()}${seasonTrophies()}<div class="list">${sheets}</div>${hidden ? `<p class="card-sub center">${hidden > 1 ? `${hidden} défis restent à jouer : leur feuille s’ouvrira` : 'Un défi reste à jouer : sa feuille s’ouvrira'} à la première partie.</p>` : ''}`;
}

// 1.101 : la page des paquets de la Maison : toutes les recettes de paquets que l'on a composées, nommées par le joueur
function paquetsTile() {
    if (!G.maisonBuilt()) return '';
    const n = G.recipes().length;
    return `<button class="card ach pk-tile" data-act="bookPage" data-p="paquets">${ico(['ui', 'maison'], 'ico big')}<div class="card-main"><div class="card-title">Mes paquets</div><div class="card-sub">${n ? `${n} recette${n > 1 ? 's' : ''} de paquets, avec leur nom` : 'Les paquets que vous composez à la Maison'}</div></div><span class="hub-chev">›</span></button>`;
}
function paquetsPage() {
    const back = `<button class="bk-back" data-act="bookBack">‹ Toutes les pages</button>`;
    const list = G.recipes().slice().reverse();
    if (!list.length) return back + emptyGo('Aucun paquet pour l’instant : chaque paquet composé s’inscrit ici avec son nom.', 'Composer un paquet', 'machines/maison');
    const rows = list
        .map(r => {
            const ok = G.canRemake(r);
            return `<div class="card pk-book">${pkHtml(r)}<div class="card-main"><div class="card-title">${esc(r.name)} ${renameBtn('recette', r.id, 'Nommer le paquet')}</div>
                <div class="card-sub">${PACK[r.pack] ? PACK[r.pack].name : ''} · ${QUALITY[r.q].name}</div>
                <div class="card-sub">${r.items.map(i => `${ico(['item', i])} ${ITEMS[i].name}`).join(' · ')}</div>
                <div class="card-sub">${r.made} fabriqué${r.made > 1 ? 's' : ''} · ${r.sold} vendu${r.sold > 1 ? 's' : ''} · <span class="nw">vaut ${fmt(G.coffretValue(r.items, r.q, r.pack))} ${COIN()}</span></div>
                <div class="od-foot">${btn('Refaire', { act: 'pkRemake', data: { id: r.id }, kind: ok ? 'green' : '', size: 'sm', disabled: !ok })}${btn('Oublier', { act: 'pkDrop', data: { id: r.id }, size: 'sm' })}</div></div></div>`;
        })
        .join('');
    return `${back}${hint('Chaque paquet que vous composez garde sa recette : le nom que vous lui avez donné, sa boîte, son contenu. « Refaire » le relance à l’atelier de la Maison.')}<div class="list">${rows}</div>`;
}

const SECTIONS = [
    ['collection', 'Collection', ['ui', 'book']],
    ['exploits', 'Exploits', ['ui', 'trophy']],
    ['legend', 'Légende', ['ui', 'goldCow']],
    ['defis', 'Défis', ['ui', 'cupGold']],
    ['album', 'Album', ['ui', 'camera']],
];
const badge = id =>
    id === 'collection' ? G.bookClaimable() + G.quartersClaimable() : id === 'exploits' ? G.claimableCount() : id === 'legend' ? (G.legendReady() ? 1 : 0) : 0;

defineSheet('book', {
    cls: 'book-sheet',
    static: true,
    title: () => (G.farmName() === G.DEFAULT_FARM ? 'Livre de la ferme' : `Le livre · ${esc(G.farmName())}`),
    open(o) {
        G.syncBook();
        G.tip('bookHerd');
        if (!o.sec) o.sec = G.claimableCount() ? 'exploits' : G.legendReady() ? 'legend' : 'collection';
    },
    render(o) {
        const seg = segmented(
            SECTIONS.filter(([id]) => id !== 'defis' || lieuLa('defi')).map(([id, name, icon]) => [id, name, icon, badge(id)]),
            o.sec,
            'bookSec',
        );
        const body =
            o.sec === 'collection'
                ? collection(o)
                : o.sec === 'exploits'
                  ? exploits()
                  : o.sec === 'legend'
                    ? [['l', legend()]]
                    : o.sec === 'defis'
                      ? [['d', defisPage()]]
                      : [['a', album()]];
        return [['seg', `<div class="book-seg">${seg}</div>`], ...body.map(([k, h]) => [o.sec + k, h])];
    },
});

export function setupBook() {
    const o = () => sheetOpts('book');
    actions({
        bookSec: (el, d) => {
            o().sec = d.v;
            if (d.v === 'legend') G.tip('legend177');
        },
        bookPage: (el, d) => (o().page = d.p),
        bookBack: () => (o().page = null),
        bookTier: (el, d) => G.claimPageTier(d.p, +d.k, el),
        claimPage: (el, d) => G.claimPage(d.p, el),
        quarter: (el, d) => G.claimQuarter(+d.k, el),
        claimAch: (el, d) => G.claimAchievement(d.id, el),
        claimLegend: el => G.claimLegend(el),
        pkDrop: (el, d) => confirmTap('pkdrop' + d.id, el, 'Oublier ?') && G.dropRecipe(+d.id),
    });
}
