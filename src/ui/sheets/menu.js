// Le menu (en haut à droite), les niveaux, l'almanach et la grange.
import { state, lvOk } from '../../core/state.js';
import { fmt, formatDuration, nb } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { RECIPES } from '../../data/machines.js';
import { DAYS_PER_SEASON, WEATHER } from '../../data/world.js';
import { lieuLa } from '../../core/ferme.js';
import { RARE } from '../../data/commerce.js';
import { MAX_LEVEL } from '../../data/progress.js';
import { NAT_LOG_IDS } from '../../data/nature.js';
import { PUZZLES } from '../../data/puzzles.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { genWrap, looksText } from '../genlook.js';
import { flavorMini } from '../views/lab.js';
import { varRankChips } from '../genlook.js';
import { ico, art, qStar } from '../icons.js';
import { emptyGo, btn, navRow, lines, line, bar, dot } from '../kit.js';
import { go, ui } from '../app.js';
import { queryOf, matchQ, listBar, sortOf, page, noHit } from '../pager.js';
import { toast } from '../../core/bus.js';
import { defineSheet, openSheet, closeSheet, closeAll, sheetOpts } from '../sheets.js';
import { produce } from '../navigate.js';
import { vaultCard } from './vault.js';
import { lv80 } from '../../data/lv80.js';
import { lv100 } from '../../data/lv100.js';
import { METIERS } from '../../data/metiers.js';
import { freshLieux } from '../views/tout.js';

const COIN = () => ico(['ui', 'coin']);

// ---------------- les carnets ----------------
const natReady = () => G.natLogOpen() && NAT_LOG_IDS.some(id => G.natLogCan(id));
// 1.46.1 : le carnet de l'élevage rejoint les autres carnets
const BOOK_ROBES = () => G.BOOK_TYPES.reduce((n, t) => n + G.robeCount(t), 0);
const BOOK_PAIRS = () => Object.keys((state.herdbook && state.herdbook.pairs) || {}).length;
// 1.63.1 : le premier carnet s'ouvre au niveau 8 (l'élevage) : avant, pas de ligne vide dans le menu
const carnetsOpen = () => G.pondOpen() || G.natLogOpen() || G.compOpen() || G.logOpen() || G.robebookOpen();
const carnetsReady = () => (G.logReady() ? 1 : 0) + (G.tierReady() ? 1 : 0) + (natReady() ? 1 : 0);
defineSheet('carnets', {
    title: 'Carnets',
    render() {
        const row = (t, sheet, icon, sub, n) => navRow(t, 'open', { sheet }, icon, n ? dot(n) : '›', sub);
        if (!carnetsOpen())
            return state.ferme ? '<p class="empty">Les carnets s’ouvrent au fil du jeu.</p>' : '<p class="empty">Les carnets s’ouvrent au fil du jeu : l’élevage au niveau 8, la pêche et le potager au niveau 9, le verger, la forêt et la mine au niveau 20.</p>';
        return `<div class="menu-grid">
            ${G.pondOpen() ? row('Carnet de pêche', 'fishLog', ['ui', 'book'], 'Records de poids et médailles de taille') : ''}
            ${G.natLogOpen() ? row('Carnet du bûcheron et du mineur', 'natLog', ['item', 'ruby'], 'Paliers de bois, pierres et minerais', natReady() ? 1 : 0) : ''}
            ${G.compOpen() ? row('Carnet du potager', 'companions', ['ui', 'flowers'], G.seenCount() ? nb(G.seenCount(), 'association découverte', 'associations découvertes') : 'Aucune association découverte', G.tierReady() ? 1 : 0) : ''}
            ${G.logOpen() ? row('Carnet du verger', 'orchardLog', ['ui', 'orchardBook'], 'Une page par espèce, des médailles de fruits', G.logReady() ? 1 : 0) : ''}
            ${G.robebookOpen() ? row('Carnet de l’élevage', 'herdbook', ['ui', 'cpCarnet'], [
                BOOK_ROBES() ? nb(BOOK_ROBES(), 'robe trouvée', 'robes trouvées') : 'Aucune robe trouvée',
                G.assocOpen() && BOOK_PAIRS() ? nb(BOOK_PAIRS(), 'association au pré', 'associations au pré') : '',
            ]
                .filter(Boolean)
                .join(' · ')) : ''}
        </div>`;
    },
});

// ---------------- 1.149 → 1.185 : Journal du matin (4 catégories repliables) ----------------
const TODO_CATS = [
    ['urgent', 'Urgences', ['ui', 'clock'], true],
    ['farm', 'Récoltes et Contrées', ['item', 'wheat'], true],
    ['craft', 'Ateliers et Commandes', ['machine', 'bakery'], true],
    ['daily', 'Quotidien et Loisirs', ['ui', 'star'], false],
];
defineSheet('todo', {
    title: `${ico(['ui', 'scroll'])}Journal du matin`,
    render() {
        if (!ui.todo.length) return emptyGo('Tout est calme à la ferme. Un lieu où vous n’êtes pas encore allé ?', 'Tout Meuh', 'sheet:tout');
        const n = G.rondeTodo();
        const ronde = n
            ? `<div class="card rd-card"><div class="card-head">${ico(['ui', 'dog'], 'ico big')}<div class="card-main"><div class="card-title">La ronde de la ferme</div><div class="card-sub">${n} arrêt${n > 1 ? 's' : ''} où ramasser, d’un seul geste</div></div>${btn('Voir', { act: 'open', data: { sheet: 'ronde' }, kind: 'green', size: 'sm' })}</div></div>`
            : '';
        return ronde + TODO_CATS.map(([id, label, icon, open]) => {
            const items = ui.todo.filter(t => (t.cat || (t.urgent ? 'urgent' : 'daily')) === id);
            if (!items.length) return '';
            const isOpen = open || items.some(t => t.urgent) || ui.todo.length <= 8;
            return `<details class="todo-sec todo-sec-${id}"${isOpen ? ' open' : ''}><summary class="todo-sec-h">${ico(icon)}<span>${label}</span><b>${items.length}</b></summary><div class="menu-grid">${items
                .map(t => navRow(t.text, 'todoGo', { path: t.go }, t.icon || ['ui', 'scroll'], t.urgent ? '<span class="dot">!</span>' : '›'))
                .join('')}</div></details>`;
        }).join('');
    },
});

// ---------------- le menu ----------------
defineSheet('menu', {
    title: 'Menu',
    hub: true,
    render() {
        const pts = G.skillPoints(),
            book = G.bookAllClaimable() + G.quartersClaimable();
        // 1.73 : une grille de tuiles en trois groupes, qui tient sur un écran
        const tile = (name, sheet, icon, n = 0, sub = '') =>
            `<button class="menu-tile${n ? ' hot' : ''}" data-act="open" data-sheet="${sheet}" aria-label="${name}">${ico(icon, 'ico big')}<b>${name}</b>${sub ? `<small>${sub}</small>` : ''}${n ? dot(n) : ''}</button>`;
        const jourSub = G.jourSub();
        const group = (title, tiles) => {
            const t = tiles.filter(Boolean);
            return t.length ? `<h4 class="mgroup">${title}</h4><div class="menu-tiles">${t.join('')}</div>` : '';
        };
        const potsN = G.rucherOpen() ? Math.floor(G.ruchersReady()) : 0;
        const todoN = ui.todo.length;
        const todoUrg = ui.todo.some(t => t.urgent);
        const todoCard = todoN
            ? `<button class="me-card todo-card" data-act="open" data-sheet="todo" aria-label="À faire"><span class="avatar">${ico(ui.todo[0].icon || ['ui', 'scroll'], 'ico big')}</span><span class="card-main"><b>À faire · ${todoN} tâche${todoN > 1 ? 's' : ''}</b><small>${esc(ui.todo[0].text)}${todoN > 1 ? ` et ${todoN - 1} autre${todoN > 2 ? 's' : ''}` : ''}</small></span>${todoUrg ? '<span class="dot">!</span>' : dot(todoN)}</button>`
            : '';
        const puzzles = Object.keys(PUZZLES).reduce((n, k) => n + (G.puzzleOpen(k) ? G.puzzleTodo(k) : 0), 0);
        const card = `<button class="me-card" data-act="open" data-sheet="identity" aria-label="Votre carte de visite"><span class="avatar">${art('villager', G.meLook())}</span><span class="card-main"><b>${esc(G.farmName())}</b><small>Niveau ${state.level} · toucher pour changer de tête ou de nom</small></span></button><button class="me-card metier-card" data-act="metierOpen" aria-label="Le métier de la ferme"><span class="avatar">${ico(G.metierId() ? METIERS[G.metierId()].icon : ['ui', 'star'], 'ico big')}</span><span class="card-main"><b>${G.metierId() ? G.metierTitle() : 'Choisir un métier'}</b><small>${G.metierId() ? (G.metierCanRank() ? 'Un rang à passer !' : state.ferme ? 'Leçons, bonus et rangs' : 'Leçons, bonus, changer de métier') : 'La spécialité de votre ferme'}</small></span>${(!G.metierId() && state.level >= 3) || G.metierCanRank() ? '<span class="dot">!</span>' : ''}</button>${todoCard}`;
        const news = freshLieux();
        const toutCard = `<button class="me-card tout-card" data-act="open" data-sheet="tout" aria-label="Tout Meuh"><span class="avatar">${ico(['ui', 'village'], 'ico big')}</span><span class="card-main"><b>Tout Meuh</b><small>Tous les lieux du jeu${news ? `, dont ${news} à découvrir` : ', ouverts ou à venir'}</small></span></button>`;
        return (
            card +
            toutCard +
            group('Ma ferme', [
                tile('Progrès', 'progress', ['ui', 'skillbook'], pts, pts ? `${pts} point${pts > 1 ? 's' : ''}` : 'Compétences'),
                tile('Niveaux', 'levels', ['ui', 'star'], 0, `Niveau ${state.level}`),
                tile('Mes bonus', 'bonus', ['ui', 'upgrade']),
                tile('Statistiques', 'stats', ['ui', 'chart']),
                tile('La maison', 'house', ['ui', 'house'], G.houseCanUp() ? 1 : 0, G.houseCanUp() ? 'À agrandir' : 'Style, équipe'),
                G.rucherOpen() && lieuLa('rucher') ? tile('Le rucher', 'rucher', ['ui', 'hive'], 0, potsN ? `${potsN} pot${potsN > 1 ? 's' : ''} de miel` : 'Ruches et reines') : '',
            ]) +
            group('Collections', [
                tile('MeuhCG', 'tcg', ['ui', 'meuhcg'], G.tcgBadge(), G.tcgSub()),
                tile(
                    'Ferme d’un jour',
                    'jour',
                    ['ui', 'jour'],
                    G.jourEnded().length,
                    jourSub.text || `<span data-live-t="jourLeft:${jourSub.slot}">${formatDuration(G.jourLeftNow(jourSub.slot))}</span>`,
                ),
                G.puzzleOpen('enclos')
                    ? tile(
                          'Casse-tête',
                          'puzzles',
                          PUZZLES.enclos.icon,
                          0,
                          puzzles ? `${puzzles} grille${puzzles > 1 ? 's' : ''} du jour` : 'Fini pour aujourd’hui',
                      )
                    : '',
                lieuLa('musee') && tile('Musée', 'museum', ['ui', 'museum'], G.museumBadge(), G.museumOpen() ? G.museumSub() : 'Niveau 8'),
                G.casinoOpen() ? tile('Le casino', 'casino', ['ui', 'casino'], 0, 'Le Trèfle d’or') : '',
                tile('Livre de la ferme', 'book', ['ui', 'book'], book),
                carnetsOpen() ? tile('Carnets', 'carnets', ['ui', 'cpCarnet'], carnetsReady()) : '',
                G.defiOpen() ? tile('La Coupe', 'cup', ['ui', 'cupRank' + G.cupRank()], 0, G.cupRankName()) : '',
                (lieuLa('ecuries') && state.level >= lv100(lv80(58))) || G.caveLegends().length ? tile('Trophées', 'trophies', ['ui', 'cupGold']) : '',
                state.genetics && G.geneticsOpen() ? tile('Mes créations', 'creations', ['ui', 'flowers']) : '',
            ]) +
            group('Aide et réglages', [
                `<button class="menu-tile" data-act="openSearch" aria-label="Chercher">${ico(['ui', 'search'], 'ico big')}<b>Chercher</b><small>Produit, atelier…</small></button>`,
                tile('Guide', 'guide', ['ui', 'info']),
                tile('Almanach', 'almanac', ['ui', G.season().icon], 0, G.season().name),
                tile('Réglages', 'settings', ['ui', 'gear']),
            ])
        );
    },
});

// ---------------- les niveaux ----------------
// 1.267 : « Grande étape : la famille (faire la cour…), Village › Famille » devient « La famille » : les quatre étapes tiennent à l'écran
function shortStep(name) {
    const t = name
        .replace(/^(Grande étape|Atelier)\s*:\s*/i, '')
        .split(/\s\(|,\s|\s:\s|\.\s/)[0]
        .trim();
    return t[0].toUpperCase() + t.slice(1);
}
// les prochaines grandes étapes (chapitres, contrées, ateliers ou nouveautés majeures) après le niveau actuel
function nextMilestones(limit = 4) {
    const out = [];
    for (let l = state.level + 1; l <= MAX_LEVEL && out.length < limit; l++) {
        const list = G.unlocksAt(l);
        const pick = list.find(u => u.big) || list.find(u => u.icon && u.icon[0] === 'machine');
        if (pick) out.push({ l, name: shortStep(pick.name), icon: pick.icon });
    }
    return out;
}

// 1.267 : le cadeau de passage du niveau, sur une ligne
function giftLine(l) {
    const list = G.levelGift(l);
    return list.length ? line(...G.giftLine(l, list)) : '';
}

defineSheet('levels', {
    title: 'Les niveaux',
    cls: 'lv-sheet', // hauteur fixe : passer d'un niveau à l'autre ne fait pas sauter la fenêtre
    open(o) {
        o.l = Math.min(MAX_LEVEL, state.level + 1);
    },
    render(o) {
        const L = o.l;
        const status =
            L < state.level
                ? 'Déjà débloqué'
                : L === state.level
                  ? 'Votre niveau actuel'
                  : `Encore ${fmt(G.xpToLevel(L))} d’expérience${L === state.level + 1 ? '' : ` · ${L - state.level} niveaux`}`;
        const strip = Array.from({ length: MAX_LEVEL }, (_, k) => k + 1)
            .map(
                l =>
                    `<button class="lv-chip${l < state.level ? ' done' : l === state.level ? ' now' : ''}${l === L ? ' on" data-center="1' : ''}" data-act="lvPick" data-l="${l}">${l}</button>`,
            )
            .join('');
        const miles = nextMilestones();
        const nextBar = miles.length
            ? `<div class="lv-next"><span class="lv-next-lbl">Prochaines étapes</span><div class="lv-miles">${miles
                  .map(
                      m =>
                          `<button class="lv-mile${m.l === L ? ' on' : ''}" data-act="lvPick" data-l="${m.l}">${ico(m.icon)}<span><b>Niv. ${m.l}</b>${m.name}</span></button>`,
                  )
                  .join('')}</div></div>`
            : '';
        return [
            [
                'nav',
                `<div class="lv-nav">${btn('', { act: 'lvStep', data: { d: -1 }, icon: ['ui', 'back'], disabled: L <= 1, title: 'Niveau précédent' })}<div class="lv-head"><b>Niveau ${L}</b><small>${status}</small></div>${btn('', { act: 'lvStep', data: { d: 1 }, icon: ['ui', 'next'], disabled: L >= MAX_LEVEL, title: 'Niveau suivant' })}</div>`,
            ],
            ['strip', `<div class="lv-strip">${strip}</div>`],
            ['miles', nextBar],
            // 1.214 : les objectifs du niveau en cours, à portée de main
            [
                'goals',
                (L === state.level || L === state.level + 1) && G.levelGoals().length
                    ? `<div class="lines"><button class="line lv-go" data-act="lvGo" data-to="sheet:goals">${ico(['ui', 'star'])}<div>${L === state.level ? 'Objectifs du niveau' : `Pour y arriver, les objectifs du niveau ${state.level}`} : ${G.levelGoals().filter(G.goalDone).length} sur ${G.levelGoals().length} ${G.starGoalsReady() ? '(récompense prête)' : 'faits'}</div><b class="lv-arrow">›</b></button></div>`
                    : '',
            ],
            [
                'list',
                `<div class="lines${L <= state.level ? ' got' : ''}">${giftLine(L)}${G.unlocksAt(L)
                    // 1.42 : chaque ligne mène là où ça se passe
                    .map(u =>
                        u.go
                            ? `<button class="line lv-go${u.big ? ' big' : ''}" data-act="lvGo" data-to="${u.go}">${ico(u.icon)}<div>${u.name}</div><b class="lv-arrow">›</b></button>`
                            : line(u.icon, u.name, u.big ? 'big' : ''),
                    )
                    .join('')}</div>`,
            ],
        ];
    },
});

// ---------------- l'almanach ----------------
defineSheet('almanac', {
    title: 'Almanach',
    render() {
        const sv = G.season(),
            w = G.weather(),
            nw = WEATHER[state.nextWeather] || WEATHER.sun;
        const tomorrow = G.seasonOfDay(state.day + 1);
        const crops = G.seasonCrops(sv.id);
        return `<div class="alm-season">${ico(['ui', sv.icon], 'ico huge')}<div><div class="card-title">${sv.name}</div><div class="card-sub">Jour ${G.dayInSeason()} sur ${DAYS_PER_SEASON} · jour ${state.day} de la ferme</div></div></div>
            ${lines([
                [['ui', w.icon], `<b>Aujourd’hui : ${w.name}</b><div class="card-sub">${w.desc}</div>`],
                [
                    ['ui', nw.icon],
                    `<b>Demain : ${nw.name}</b>${tomorrow.id !== sv.id ? ` · début du ${tomorrow.name.toLowerCase()}` : ''}<div class="card-sub">${nw.desc}</div>`,
                ],
            ])}
            <h3 class="section-title"><span>De saison (pousse 30 % plus vite)</span></h3>
            <div class="alm-crops">${crops.map(c => `<div class="alm-crop${!lvOk(c) ? ' locked' : ''}">${art('item', c.id)}<span>${c.name}</span></div>`).join('') || '<span class="card-sub">Aucune culture</span>'}</div>
            ${navRow('Comment passe le temps ?', 'open', { sheet: 'guide', page: 'time' }, ['ui', 'clock'], '›', 'Heure de la ferme, minuteurs en temps réel, ferme qui continue : voir le Guide du fermier')}
            <p class="card-sub foot-note">${sv.id === 'hiver' ? 'En hiver, les cultures hors saison poussent presque deux fois moins vite et les arbres dorment à moitié.' : sv.id === 'automne' ? 'En automne, les arbres fruitiers produisent 20 % plus vite.' : 'Profitez-en pour planter ce qui est de saison.'}</p>`;
    },
});

// ---------------- la grange ----------------
const BARN_FAMS = [
    ['all', 'Tout', () => true],
    ['crop', 'Récoltes', (t, it) => t === 'crop' || t === 'tree' || !!(it && it.champi)],
    ['product', 'Bêtes', (t, it) => t === 'product' && !(it && (it.champi || it.sea))],
    ['artisan', 'Atelier', t => t === 'artisan'],
    ['fish', 'Pêche', (t, it) => t === 'fish' || !!(it && it.sea)],
    ['other', 'Le reste', (t, it) => !['crop', 'tree', 'product', 'artisan', 'fish'].includes(t) && !(it && (it.champi || it.sea))],
];
const BARN_SORTS = [
    ['def', 'Rangement habituel'],
    ['qty', 'Quantité'],
    ['value', 'Valeur du stock'],
    ['name', 'Nom (A à Z)'],
];
// 1.232 : le prix d'un produit se calcule une fois par tri, pas à chaque comparaison
const barnCmp = sort => {
    const values = new Map();
    const value = k => {
        if (!values.has(k)) values.set(k, G.unitPrice(k, 0) * state.inventory[k]);
        return values.get(k);
    };
    return (a, b) =>
        sort === 'qty' ? state.inventory[b] - state.inventory[a] : sort === 'name' ? ITEMS[a].name.localeCompare(ITEMS[b].name, 'fr') : value(b) - value(a);
};
defineSheet('barn', {
    title: `${ico(['ui', 'barn'])}Grange`,
    render(o) {
        const used = G.barnUsed(),
            cap = G.barnCap(),
            l = state.barn.lvl;
        const cost = G.barnUpCost(l);
        // 1.132 : une recherche par nom quand la grange est bien remplie
        const all = G.barnGoods();
        const q = queryOf('barn');
        // 1.136 : les mêmes familles et les mêmes tris qu'à la vente
        const fams = BARN_FAMS.map(([id, label, ok]) => [id, label, all.filter(k => ok(ITEMS[k].type, ITEMS[k])).length]).filter(x => x[2] > 0);
        const cur = fams.some(x => x[0] === ui.sel.barnF) ? ui.sel.barnF : 'all';
        const famOk = BARN_FAMS.find(x => x[0] === cur)[2];
        const sort = sortOf('barn', BARN_SORTS);
        const goods = all.filter(id => famOk(ITEMS[id].type, ITEMS[id]) && matchQ(q, ITEMS[id].name));
        if (sort !== 'def') goods.sort(barnCmp(sort));
        // 1.137 : par pages de 60, pour que la grange reste vive avec des centaines de produits
        const pg = page('barn:' + cur, goods, 60);
        const sel = o.sel && state.inventory[o.sel] ? o.sel : null;
        let item = '';
        if (sel) {
            const it = ITEMS[sel],
                keep = G.reservedQty(sel),
                surplus = G.isLocked(sel) ? 0 : G.sellableQty(sel);
            const r = surplus ? G.sellBatch(sel, surplus, false) : { gain: 0 };
            const qq = G.qual(sel);
            const tiers = [
                [4, 'd', 'diamant'],
                [3, 'p', 'platine'],
                [2, 'g', 'or'],
                [1, 's', 'argent'],
            ];
            const nq = Math.min(state.inventory[sel], G.qCount(qq)),
                nplain = state.inventory[sel] - nq;
            const qrow = nq
                ? `<div class="barn-q"><span class="qchip big">&nbsp;×${nplain} ${nplain > 1 ? 'normaux' : 'normal'}</span>${tiers.map(([r, f, n]) => (qq[f] ? `<span class="qchip big">${qStar(r)}${qq[f]} ${n}</span>` : '')).join('')}</div>`
                : '';
            // 1.47 : les variétés du labo dans ce stock (elles partent en dernier)
            const vars = state.genetics ? G.varieties().filter(v => v.base === sel && (state.genetics.stock[v.id] || 0) > 0) : [];
            // 1.63 : les produits des races fixées (le lait d'une race…)
            const races = state.genetics ? Object.values(state.genetics.rv || {}).filter(v => v.base === sel && (state.genetics.stock[v.id] || 0) > 0) : [];
            const rrow = races
                .map(
                    v =>
                        `<div class="row barn-var"><span class="offer-art">${art('item', v.kind === 'honey' ? 'honey_' + v.honey : sel)}</span><span class="row-main"><span>${esc(G.varName(v))} ×${state.genetics.stock[v.id]}</span><small>${v.kind === 'honey' ? 'miel de fleur' : 'race fixée'} · vaut ×${String(Math.round(G.vdefMult(v) * 100) / 100).replace('.', ',')}</small>${varRankChips(v.id)}</span>${btn(`Vendre ${fmt(G.varietyValue(v))}${COIN()}`, { act: 'sellVariety', data: { id: v.id }, kind: 'gold', size: 'sm' })}</div>`,
                )
                .join('');
            const vrow =
                vars.length || races.length
                    ? `<div class="barn-vars"><div class="set-sub">${vars.length ? (races.length ? 'Dont vos variétés et vos races' : 'Dont vos variétés') : races.every(v => v.kind === 'honey') ? 'Dont vos miels de fleurs' : 'Dont vos races'}</div>${rrow}${vars
                          .map(
                              v =>
                                  `<button class="row barn-var" data-act="open" data-sheet="variety" data-id="${v.id}"><span class="offer-art">${genWrap(art('item', sel), v.g)}</span><span class="row-main"><span>${esc(G.varName(v))} ×${state.genetics.stock[v.id]}</span><small>${[looksText(v.g).replace(/^Normale(, )?/, ''), v.fixed ? 'variété fixée' : `génération ${v.gen || 1}`].filter(Boolean).join(' · ')}</small>${varRankChips(v.id)}</span>${flavorMini(v.g)}</button>`,
                          )
                          .join('')}</div>`
                    : '';
            item = `<div class="card barn-item"><div class="card-head">${ico(['item', sel], 'ico big')}<div class="card-main"><div class="card-title">${it.name} ×${state.inventory[sel]}</div>
                <div class="card-sub">${keep ? `${keep} gardé${keep > 1 ? 's' : ''} pour les commandes · ` : ''}${G.isLocked(sel) ? 'verrouillé : jamais vendu' : `surplus : ${surplus}`}</div></div></div>
                ${qrow}${vrow}<div class="row-btns">${btn(G.isLocked(sel) ? 'Déverrouiller' : 'Verrouiller', { act: 'lock', data: { id: sel }, size: 'sm', icon: ['ui', 'lock'] })}
                ${surplus && !G.challengeOn('noMarket') ? btn(`Grossiste +${fmt(r.gain)}${COIN()}`, { act: 'barnSell', data: { id: sel }, kind: 'gold', size: 'sm' }) : ''}
                ${surplus && it.sell ? btn('À l’étal', { act: 'barnStall', data: { id: sel }, kind: 'green', size: 'sm' }) : ''}
                ${G.vaultOpen() ? btn('Au coffre', { act: 'vaultAdd', data: { id: sel }, size: 'sm', icon: ['ui', 'vault'] }) : ''}
                ${btn('Fiche', { act: 'open', data: { sheet: 'item', id: sel }, size: 'sm', kind: 'gold' })}
                ${btn('Produire', { act: 'produce', data: { id: sel }, size: 'sm' })}
                ${G.plannable(sel) && Object.keys(RECIPES[sel].ing).some(k => RECIPES[k]) ? btn('En faire…', { act: 'open', data: { sheet: 'plan', id: sel }, size: 'sm', icon: ['ui', 'loop'] }) : ''}</div></div>`;
        }
        const can = G.canUpgradeBarn();
        return [
            ['meter', `<div class="barn-meter">${bar(used / cap, used >= cap ? 'red' : '')}<b>${used} / ${cap}</b></div>`],
            ['search', all.length > 12 ? listBar('barn', { search: 'Chercher un produit', sorts: BARN_SORTS }) : ''],
            [
                'fams',
                all.length > 12
                    ? `<div class="chips-row sell-fams">${fams.map(([id, label, n]) => `<button class="pick-chip${id === cur ? ' on' : ''}" data-act="barnF" data-f="${id}">${label} · ${n}</button>`).join('')}</div>`
                    : '',
            ],
            [
                'goods',
                `${pg.top}<div class="barn-goods">${
                    goods.length
                        ? pg.items
                              .map(
                                  id =>
                                      `<button class="bgood${sel === id ? ' sel' : ''}" data-act="barnSel" data-id="${id}" title="${ITEMS[id].name}">${ico(['item', id])}<b>${state.inventory[id]}</b>${G.isLocked(id) ? `<i class="lk">${art('ui', 'lock')}</i>` : ''}</button>`,
                              )
                              .join('')
                        : q
                          ? noHit('barn')
                          : all.length
                            ? '<p class="empty">Rien dans cette famille.</p>'
                            : emptyGo('La grange est vide.', 'Aller au champ', 'farm/field')
                }</div>`,
            ],
            [
                'item',
                item ||
                    (goods.length
                        ? '<p class="card-sub center">Touchez un produit pour le vendre, le mettre à l’étal, le verrouiller ou aller en produire.</p>'
                        : ''),
            ],
            ['vault', vaultCard()],
            [
                'up',
                `<div class="card barn-up"><div class="card-title">Agrandir la grange · niveau ${l + 2}</div>
                <div class="card-sub">+${G.barnCapAt(l + 1) - G.barnCapAt(l)} places. Les planches, clous et pots de peinture se trouvent en récoltant, en ramassant, à l’atelier, dans les livraisons et chez le marchand ambulant.</div>
                <div class="rare-row">${RARE.map(id => `<div class="rare-chip${state.inventory[id] >= cost[id] ? ' ok' : ''}">${ico(['item', id])}<b>${state.inventory[id]}</b><small>/ ${cost[id]}</small><span>${ITEMS[id].name}</span></div>`).join('')}</div>
                <div class="card-sub">Autres matériaux : ${ico(['item', 'wood'])} ${state.inventory.wood} bois, ${ico(['item', 'stone'])} ${state.inventory.stone} pierre</div>
                ${btn(`Agrandir · ${fmt(cost.coins)}${COIN()}`, { act: 'upgradeBarn', kind: can ? 'gold' : '', wide: true, disabled: !can })}</div>`,
            ],
            ['hint', '<p class="hint">Les graines, la nourriture, le compost et les matériaux ne prennent pas de place.</p>'],
        ];
    },
    foot: () => btn('Aller au marché', { act: 'barnMarket', wide: true, icon: ['ui', 'crate'] }),
});

// la liste d'un nouveau niveau repart du haut
const lvTop = () => {
    const el = document.querySelector('.lv-sheet [data-key="list"]');
    if (el) el.scrollTop = 0;
};

export function setupMenu() {
    actions({
        openSearch: () => openSheet('guide', { focusSearch: true }),
        todoGo: (el, d) => {
            closeAll();
            if (d.path && d.path.startsWith('sheet:')) return openSheet(d.path.slice(6));
            go(d.path);
        },
        lvGo: (el, d) => {
            const to = d.to;
            closeAll();
            if (to.startsWith('produce:')) return produce(to.slice(8));
            go(to);
        },
        lvStep: (el, d) => {
            const o = sheetOpts('levels');
            o.l = Math.max(1, Math.min(MAX_LEVEL, o.l + +d.d));
            lvTop();
        },
        lvPick: (el, d) => {
            sheetOpts('levels').l = +d.l;
            lvTop();
        },
        barnF: (el, d) => (ui.sel.barnF = d.f),
        barnSel: (el, d) => {
            const o = sheetOpts('barn');
            o.sel = o.sel === d.id ? null : d.id;
        },
        lock: (el, d) => G.toggleLock(d.id),
        barnSell: (el, d) => G.sellFromBarn(d.id, el),
        barnStall: (el, d) => {
            G.ensureStall();
            const k = G.stallFree();
            if (k < 0) return toast('L’étal est plein : encaissez ou attendez une vente', ['ui', 'stall']);
            closeSheet('barn');
            go('market/sell');
            openSheet('stall', { k, id: d.id });
        },
        upgradeBarn: el => G.upgradeBarn(el),
        barnMarket: () => {
            closeSheet('barn');
            go('market/sell');
        },
    });
}
