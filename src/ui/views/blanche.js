// Ferme | Voyages | La carte blanche : une terre inconnue par semaine. On touche une case au bord de la carte pour y entrer.
import { fmt, pct, s } from '../../core/format.js';
import { buzz, burst, emit, sfx, toast } from '../../core/bus.js';
import { BLANCHE, BLESS, FOODS, MEETS, RANKS, REGIONS, TALENTS, WILD, WONDERS } from '../../data/blanche.js';
import { BONDS, CARTE } from '../../data/carte.js';
import { HERBIER, HERBS, herbsIn } from '../../data/herbier.js';
import { ITEMS } from '../../data/items.js';
import { state } from '../../core/state.js';
import { landBoardArt, mapArt, sceneArt } from '../../art/blanche.js';
import { randomId } from '../../art/habitants.js';
import * as G from '../../systems/index.js';
import { QUIET, actions, blocks, esc } from '../dom.js';
import { art, ico } from '../icons.js';
import { bar, btn, chip, empty, hint, navRow, pips, section } from '../kit.js';
import { foldCard } from '../fold.js';
import { animalArt } from '../genlook.js';
import { filterChips, filterOf, matchQ, page, queryOf, searchBox, noHit } from '../pager.js';
import { anySheet, defineSheet, closeSheet, openSheet, topSheet } from '../sheets.js';
import { go, save } from '../app.js';
import { confirmTap } from '../confirm.js';
import { innerTabs } from '../innertabs.js';
import { betLine, campBtn, carnetTab, caveCard, dayCard, leftLines, malleTab, pageRead, pageMore, setupCarte, weekCard, worldTab } from './carte.js';

const { N } = BLANCHE;
export const say = n => (note = n);
export const bagNote = () => note;
let note = null; // { t, bad, icon } : ce qui vient de se passer
export const pas = n => `${n} pas`;
export const cases = n => `${n} case${s(n)}`;
const nameOf = id => ITEMS[id].name;
const GIFT = { pain: '', plat: 'facile', boisson: 'voir' };

// la bête : son portrait à elle, robe et tout
export function beast(c) {
    if (!c) return '';
    if (c.type === 'dog') return art('ui', 'dog');
    const a = state.animals.find(b => b.uid === c.id);
    return a ? animalArt(a.type, a.g) : art('animal', c.type);
}
const nameComp = c => esc(c.name || c.sort);
const place = (land, c) => G.placeName(land, land.t[c]);

const BIRDS =
    '<svg viewBox="0 0 60 30"><path d="M4 12 q5 -7 9 0 q4 -7 9 0 M26 22 q4 -6 8 0 q4 -6 8 0 M40 8 q4 -6 8 0 q4 -6 8 0" fill="none" stroke="#3a2618" stroke-width="2.4" stroke-linecap="round"/></svg>';
const FLIES = [
    [18, 24],
    [66, 16],
    [44, 52],
    [80, 62],
    [26, 78],
]
    .map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:-${i * 0.7}s"></i>`)
    .join('');
function board({ D, land }) {
    const seen = new Set(D.seen),
        edge = new Set(G.mapEdge()),
        known = c => (seen.has(c) ? 'seen' : D.peek.includes(c) ? 'peek' : edge.has(c) ? 'edge' : ''),
        spot = c => `left:${((c % N) / N) * 100}%;top:${(Math.floor(c / N) / N) * 100}%`,
        here = spot(D.at),
        wild = G.mapWild(),
        wet = D.seen[D.seen.length - 1];
    let o = landBoardArt(land, N, known, { guess: G.mapGuess(), road: D.road, season: G.season().id, bridge: D.bridge });
    // le dernier lavis sèche : la case neuve sort du papier
    o += `<i class="bl-wet" style="${spot(wet)}"></i>`;
    o += `<span class="bl-pal" style="${here}">${D.trip && D.trip.comp ? `<i>${beast(D.trip.comp)}</i>` : ''}</span><span class="bl-me" style="${here}"><i>${art('villager', G.meLook())}</i></span>`;
    // la bête sauvage ne se montre que de tout près
    if (wild && wild.dist < 2) o += `<span class="bl-cell bl-wild" style="${spot(wild.at)}"><i class="bl-pic">${mapArt(wild.id)}</i></span>`;
    for (let c = 0; c < N * N; c++) {
        const k = known(c),
            herb = D.trip && G.mapHerb(c),
            it = G.mapObj(c) || (herb ? { k: 'herbe', id: herb } : null),
            nose = D.nose.includes(c) && it;
        const flag = (D.flags || []).includes(c) ? `<i class="bl-pic q">${mapArt('fanion')}</i>` : '',
            far = D.trip && k !== 'seen' && k !== 'edge';
        if (!k && !nose && !far) continue;
        // une case au bord de la carte cache ce qu'elle contient, sauf si on l'a vue de loin
        const pic = D.holes.includes(c)
            ? 'trou'
            : !it
              ? ''
              : !k
                ? nose
                    ? 'trace'
                    : ''
                : k === 'edge' && nose
                  ? 'trace'
                  : k === 'edge'
                    ? 'inconnu'
                    : it.k === 'merveille'
                      ? it.id
                      : it.k === 'herbe'
                        ? 'h_' + it.id
                        : it.k;
        const cost = edge.has(c) ? G.mapCost(c) : 0,
            can = D.trip && cost && D.trip.steps >= cost;
        const inside = `${flag}${!flag && pic && c !== D.at ? `<i class="bl-pic${pic === 'inconnu' || pic === 'trace' || pic === 'trou' ? ' q' : ''}${it && it.k === 'merveille' && k !== 'edge' ? ' big' : ''}">${herb && pic === 'h_' + herb ? art('ui', 'bl_' + pic) : mapArt(pic)}</i>` : ''}${
            D.trip && cost ? `<b class="${can ? '' : 'far'}">${cost}</b>` : ''
        }`;
        if (seen.has(c) || (D.trip && edge.has(c)))
            o += `<button class="bl-cell${can ? ' can' : ''}" style="${spot(c)}" data-act="mapStep" data-c="${c}" data-anchor="map:${c}" aria-label="${place(land, c)}${cost ? `, ${pas(cost)}` : ''}">${inside}</button>`;
        else if (far)
            o += `<button class="bl-cell" style="${spot(c)}" data-act="open" data-sheet="mapCell" data-c="${c}" aria-label="${k ? place(land, c) : 'Une case inconnue'}">${inside}</button>`;
        else if (inside) o += `<span class="bl-cell" style="${spot(c)}">${inside}</span>`;
    }
    return `<div class="bl-board" style="--n:${N};--bl-ink:#3a2618;--bl-paper:#fffaf0;--bl-gold:#f2c14e"><div class="bl-in">${o}</div><i class="bl-cloud"></i><i class="bl-cloud two"></i><i class="bl-birds">${BIRDS}</i><i class="bl-night">${FLIES}</i></div>`;
}

export const stars = n =>
    `<span class="bl-stars" aria-label="${n} étoile${s(n)} sur 3">${[0, 1, 2].map(i => ico(['ui', 'star'], `ico${i < n ? '' : ' off'}`)).join('')}</span>`;
function headCard({ D, land }) {
    const left = G.mapDaysLeft();
    return `<div class="card bl-head"><div class="card-main">
        <div class="card-title">${D.name ? esc(D.name) : 'Une terre inconnue'}</div>
        <div class="card-sub">${D.trip || D.home ? '' : `${land.region.name} · `}${pct(G.mapPart())} · ${D.home ? 'de l’atlas' : left > 1 ? `reste ${left} jours` : 'dernier jour'}</div></div>
        ${
            D.trip
                ? `<span class="bl-steps${D.trip.steps < 3 ? ' low' : ''}">${ico(['ui', 'bl_pas'])}<b>${D.trip.steps}</b></span>${btn('Rentrer', { act: 'mapBack', size: 'sm', icon: ['ui', 'house'] })}`
                : `${D.home ? btn('Annuler', { act: 'mapStay', size: 'sm' }) : ''}<button class="bl-goals" data-act="open" data-sheet="mapGoals" aria-label="Les trois étoiles de cette terre">${stars(G.mapStars())}</button>`
        }</div>`;
}

// la personne de la case, tant qu'elle attend quelque chose
function meetCard({ D, land }) {
    const o = land.obj[D.at],
        M = o && MEETS[o.k];
    if (D.won && !D.name)
        return `<div class="card">${ico(['ui', 'bl_' + D.won], 'ico big')}<div class="card-main"><div class="card-title">Une terre sans nom</div><div class="card-sub">Vous en revenez le premier : à vous de la nommer.</div></div>${btn('Nommer', { act: 'open', data: { sheet: 'mapName' }, kind: 'gold', size: 'sm' })}</div>`;
    if (!M || D.gave.includes(o.k)) return '';
    const bag = D.trip ? D.trip.bag : [],
        list = [...new Set(bag.filter(id => G.foodKind(id) === M.wants))];
    return `<div class="card bl-meet"><div class="speech"><div class="avatar sm">${mapArt(o.k)}</div><div class="card-main"><div class="card-title">${M.name}</div><p>« ${M.ask} »</p></div></div>${
        list.length
            ? `<div class="actions wrap">${list.map(id => btn(`Donner : ${nameOf(id)}`, { act: 'mapGive', data: { i: bag.indexOf(id) }, kind: 'green', size: 'sm', icon: ['item', id] })).join('')}</div>`
            : `<p class="card-sub">Il vous faut ${FOODS[M.wants].one} dans le sac. ${o.k === 'berger' ? 'Il' : 'Elle'} sera encore là demain.</p>`
    }</div>`;
}

// une petite histoire, et ses choix
const COND = { any: 'une provision', plat: FOODS.plat.one, pain: FOODS.pain.one, boisson: FOODS.boisson.one };
function taleCard({ D }) {
    const e = G.mapTale();
    if (!e) return '';
    const face = e.who ? art('villager', randomId(e.who, e.who === 41 ? { female: 1 } : {})) : art(e.icon[0], e.icon[1]);
    const opts = e.opts
        .map((o, k) => {
            const ok = D.trip && (!o.need || G.taleFood(o.need).length) && (!o.pas || D.trip.steps >= o.pas),
                sub = o.need ? COND[o.need] : o.pas ? pas(o.pas) : '';
            return `<button class="btn ${ok ? 'gold' : ''} bl-opt" data-act="mapChoose" data-k="${k}"${ok ? '' : ' disabled'}><span>${o.t}</span>${sub ? `<small>${sub}</small>` : ''}</button>`;
        })
        .join('');
    return `<div class="card bl-meet"><div class="speech"><div class="avatar sm${e.who ? '' : ' thing'}">${face}</div><div class="card-main"><div class="card-title">${e.title}</div><p>${e.text}</p></div></div><div class="bl-opts">${opts}</div>${D.trip ? '' : '<p class="card-sub">Repartez en expédition pour choisir.</p>'}</div>`;
}
// une plante de la contrée, tant qu'on ne l'a pas cueillie
function herbCard({ D }) {
    const id = D.trip && G.mapHerb(D.at);
    if (!id) return '';
    const H = HERBS[id],
        room = G.bagRoom() > 0;
    return `<div class="card bl-riddle">${ico(['ui', 'bl_h_' + id], 'ico big')}<div class="card-main"><div class="card-title">${H.name}</div><p>${
        room
            ? G.herbKnown(id)
                ? `Pour la tisane : ${H.text}.`
                : 'Elle manque à votre herbier.'
            : 'Le sac est plein : mangez quelque chose pour lui faire une place.'
    }</p></div>${btn('Cueillir', { act: 'mapPick', kind: 'green', size: 'sm', disabled: !room })}</div>`;
}
// la bête sauvage, quand on est sur sa case
function wildCard({ D }) {
    const w = G.mapWild();
    if (!w || w.dist) return '';
    const W = WILD[w.id],
        ok = G.taleFood(W.likes).length > 0,
        walk = D.trip.steps >= BLANCHE.stalk;
    return `<div class="card bl-meet"><div class="speech"><div class="avatar sm thing">${mapArt(w.id)}</div><div class="card-main"><div class="card-title">${W.name}</div><p>${W.text}</p></div></div><div class="bl-opts"><button class="btn ${ok ? 'gold' : ''} bl-opt" data-act="mapTame" data-food="1"${ok ? '' : ' disabled'}><span>Lui tendre à manger</span><small>${FOODS[W.likes].one}, et c’est gagné</small></button><button class="btn ${walk ? 'gold' : ''} bl-opt" data-act="mapTame"${walk ? '' : ' disabled'}><span>S’approcher sans bruit</span><small>${pas(BLANCHE.stalk)}, ${D.trip.tea && HERBS[D.trip.tea].fx.tame ? 'et c’est gagné' : 'une chance sur deux'}</small></button></div></div>`;
}
function riddleCard({ D, land }) {
    if (!G.hasRiddle()) return '';
    const dug = D.holes.includes(D.at) || land.t[D.at] === 'W';
    return `<div class="card bl-riddle">${ico(['ui', 'bl_parchemin'], 'ico big')}<div class="card-main"><div class="card-title">Le parchemin</div><p>« Creusez ${land.riddle.join(', ')}. »</p></div>${
        D.trip ? btn('Creuser', { act: 'mapDig', kind: 'gold', size: 'sm', icon: ['ui', 'bl_pelle'], disabled: dug }) : ''
    }</div>`;
}

function sayLine({ D, land }) {
    if (note && note.seed === undefined) note.seed = D.seed; // la remarque ne vaut que pour cette terre
    if (note && note.seed === D.seed && (D.trip || note.bad || !G.mapCanGo())) return note;
    if (D.trip) {
        if (land.obj[D.at] && land.obj[D.at].k === 'borne') return stone(D.at, land);
        const low = !G.mapEdge().some(c => G.mapCost(c) && G.mapCost(c) <= D.trip.steps);
        if (low && G.mapPart() < 1)
            return { t: D.trip.bag.length ? 'Plus assez de pas : mangez quelque chose.' : 'Plus assez de pas : il est temps de rentrer.' };
        const w = G.mapWild();
        if (w && w.dist === 1) return { t: 'Quelque chose vous observe, tout près. Avancez doucement.', icon: ['ui', 'bl_trace'] };
        if (w && w.dist > 1 && w.dist < 4) return { t: `Des empreintes fraîches ! Elles vont vers ${w.way}.`, icon: ['ui', 'bl_trace'] };
        if (D.trip.easy) return { t: `Bien nourri : encore ${cases(D.trip.easy)} à un pas.` };
        return { t: 'Touchez une case au bord de la carte : le chiffre dit combien de pas elle demande.' };
    }
    if (G.mapCanGo())
        return {
            t: D.road.length ? 'La carte reste comme vous l’avez laissée. On repart ?' : `${land.region.rule.name} : ${land.region.rule.text}.`,
            icon: D.road.length ? null : ['ui', 'bl_t_' + land.region.id],
        };
    return { t: 'Vous êtes rentré pour aujourd’hui. On repart demain.' };
}
const stone = (c, land) => ({ t: `La borne dit : la merveille est à ${cases(G.mapDist(c, land.goal))}, sans couper en diagonale.`, icon: ['ui', 'bl_borne'] });

function foodTile(id, attrs) {
    const k = G.foodKind(id);
    return `<button class="bl-food" ${attrs} aria-label="${nameOf(id)}, ${G.foodSteps(id)} pas"><span class="bl-food-art">${art('item', id)}</span><b>+${G.foodSteps(id)}</b>${GIFT[k] ? `<small>${GIFT[k]}</small>` : ''}</button>`;
}
function compTile({ D }) {
    const c = G.mapComp();
    if (!c) return '';
    const T = TALENTS[c.talent];
    if (!D.trip)
        return `<button class="bl-food pal" data-act="open" data-sheet="mapComp" aria-label="${esc(c.name)} vous accompagne">${beast(c)}<small>${T.name}</small></button>`;
    return D.trip.uses
        ? `<button class="bl-food pal can" data-act="mapScout" aria-label="Envoyer ${esc(c.name)} en éclaireur">${beast(c)}<b>×${D.trip.uses}</b><small>${T.name}</small></button>`
        : `<span class="bl-food pal">${beast(c)}<small>${T.name}</small></span>`;
}
// la tisane de voyage : sa place est à côté de la bête, pas dans le sac
function teaTile({ D }) {
    const t = G.mapTea();
    if (D.trip) return t ? `<span class="bl-food pal" title="${HERBS[t].tea} : ${HERBS[t].text}">${art('ui', 'bl_th_' + t)}<small>Tisane</small></span>` : '';
    if (!G.teaList().length) return '';
    return `<button class="bl-food ${t ? 'pal' : 'add'} tea" data-act="open" data-sheet="mapTea" aria-label="${t ? HERBS[t].tea : 'Choisir une tisane de voyage'}">${t ? art('ui', 'bl_th_' + t) : ico(['ui', 'plus'])}<small>Tisane</small></button>`;
}
function bagRow(g) {
    const { D } = g,
        list = D.trip ? D.trip.bag : D.bag,
        go = G.mapCanGo(),
        herbs = (D.trip && D.trip.herbs) || [],
        size = G.bagSize() - (D.trip ? G.herbRoom() : 0);
    if (!D.trip && !go) return '';
    const tiles = Array.from({ length: Math.max(size, list.length) }, (_, i) =>
        list[i]
            ? foodTile(list[i], D.trip ? `data-act="mapEat" data-i="${i}"` : `data-act="bagDrop" data-i="${i}"`)
            : D.trip
              ? '<span class="bl-food none"></span>'
              : `<button class="bl-food add" data-act="open" data-sheet="mapBag" aria-label="Ajouter une provision">${ico(['ui', 'plus'])}</button>`,
    )
        .concat(herbs.map(id => `<span class="bl-food herb" title="${HERBS[id].name}">${art('ui', 'bl_h_' + id)}</span>`))
        .join('');
    const acts = D.trip
        ? campBtn(g)
        : `<div class="bl-acts">${btn('Remplir', { act: 'bagFill', kind: 'gold', size: 'sm', disabled: list.length >= size })}${btn('Partir', { act: 'mapGo', kind: 'green', size: 'sm', icon: ['ui', 'bl_pas'] })}</div>`;
    return `<div class="card bl-bag"><div class="bl-foods">${compTile(g)}${teaTile(g)}${tiles}</div>${acts}</div>`;
}
export const goods = items =>
    Object.entries(items)
        .map(([id, q]) => chip(`+${fmt(q)}`, ['item', id]))
        .join('');
function landsCard() {
    const l = G.mapLands(),
        b = G.mapBasket(),
        n = G.herbPressCount();
    const back = G.tourHome().length;
    return `<div class="card bl-lands${b.days ? ' ready' : ''}">${ico(['ui', 'bl_carte'], 'ico big')}<div class="card-main"><div class="card-title">Vos terres · ${G.mapRank().now.name}</div><div class="card-sub">${
        l.length
            ? `${l.length} découverte${s(l.length)}${back ? ` · ${back} bête${s(back)} de retour` : ''}${b.days ? ' · le panier vous attend' : ' · le panier revient demain'}${n ? ` · ${n} plante${s(n)} sous presse` : ''}`
            : n
              ? `${n} plante${s(n)} sous presse`
              : 'Chaque merveille trouvée aide toute la ferme, pour de bon.'
    }</div></div>${b.days ? btn('Ramasser', { act: 'mapBasket', kind: 'gold', size: 'sm' }) : ''}${btn('L’atlas', { act: 'open', data: { sheet: 'mapAtlas' }, size: 'sm' })}</div>`;
}

// le plateau est redessiné à chaque pas : ce qui bouge repart d'où il en était
let last = null; // { seed, at, n } : où l'on était, et combien de cases étaient peintes
function moves(el, { D }) {
    const was = last;
    last = { seed: D.seed, at: D.at, n: D.seen.length };
    if (document.documentElement.classList.contains('calm') || !el.animate) return;
    const box = el.querySelector('.bl-in');
    if (!box || box._ran) return;
    box._ran = true;
    el.querySelectorAll('.bl-cloud').forEach(
        c => c.getAnimations && c.getAnimations().forEach(a => (a.currentTime = performance.now() + (c.classList.contains('two') ? 24000 : 0))),
    );
    if (!was || was.seed !== D.seed) return;
    if (was.at !== D.at) {
        const from = `translate(${((was.at % N) - (D.at % N)) * 100}%, ${(Math.floor(was.at / N) - Math.floor(D.at / N)) * 100}%)`;
        [
            ['.bl-me', 0],
            ['.bl-pal', 90],
        ].forEach(([q, delay]) =>
            box.querySelector(q).animate([{ transform: from }, { transform: 'none' }], { duration: 260, delay, fill: 'backwards', easing: 'ease-in-out' }),
        );
    }
    if (was.n < D.seen.length)
        box.querySelector('.bl-wet').animate(
            [
                { opacity: 1, transform: 'scale(1.12)' },
                { opacity: 0, transform: 'none' },
            ],
            { duration: 750, easing: 'ease-out' },
        );
}

export function renderBlanche(el) {
    const g = G.mapGame(),
        meet = wildCard(g) || herbCard(g) || caveCard(g) || taleCard(g) || meetCard(g),
        line = sayLine(g);
    blocks(
        el,
        [
            ['head', headCard(g)],
            ['board', board(g)],
            [
                'say',
                meet && !note
                    ? ''
                    : `<div class="pen-say bl-say${line.bad ? ' bad' : ''}" role="status">${line.icon ? ico(line.icon) : ''}<span>${line.t}${line.chips ? `<span class="bl-chips">${line.chips}</span>` : ''}</span>${line.btn || ''}</div>`,
            ],
            ['meet', meet],
            ['bag', bagRow(g)],
            ['bet', betLine(g)],
            ['riddle', riddleCard(g)],
            ['day', dayCard(g)],
            ['week', weekCard(g)],
            ['lands', g.D.trip ? '' : landsCard()],
            [
                'hint',
                hint(
                    'Une expédition par jour. Revenir sur vos pas ne coûte rien, et ce qui reste dans le sac retourne à la grange. Les bornes donnent la distance de la merveille : les croix rouges montrent où elle peut être.',
                ),
            ],
        ].map(b => [...b, 'bl-b']),
    );
    moves(el, g);
}

// ---------------- les étoiles, l'atlas, la bête ----------------
defineSheet('mapGoals', {
    title: 'Les trois étoiles',
    render() {
        const { D, land } = G.mapGame();
        const row = (ok, icon, t, sub) =>
            `<div class="line${ok ? '' : ' bl-todo'}">${ico(icon)}<div><b>${t}</b><br><small>${sub}</small></div>${ico(['ui', 'star'], `ico${ok ? '' : ' off'}`)}</div>`;
        return `<div class="bl-land">${mapArt('t_' + land.region.id)}<div><b>${land.region.name}</b><p>${land.region.rule.name} : ${land.region.rule.text}.</p></div></div><div class="lines bl-goal-list">${row(D.won, ['ui', D.won ? 'bl_' + D.won : 'bl_inconnu'], D.won ? WONDERS[D.won].name : 'La merveille', D.won ? WONDERS[D.won].text : 'Suivez les bornes. Elle aidera toute la ferme.')}${row(D.treasure, ['ui', 'bl_tresor'], 'Le trésor', 'Trouvez le parchemin, déchiffrez-le, creusez au bon endroit.')}${row(D.full, ['ui', 'bl_carte'], 'La carte entière', 'Peignez toutes les cases, sauf la rivière.')}</div>
            <p class="card-sub bl-note">${D.deco ? 'La merveille est dans vos décorations, prête à poser dans le champ.' : 'Avec les trois étoiles, la merveille devient une décoration à poser dans le champ.'}</p>${leftLines()}`;
    },
});
export const low = t => t[0].toLowerCase() + t.slice(1);
export const mini = (land, seen, road) => {
    const set = new Set(seen);
    return `<div class="bl-mini">${landBoardArt(land, N, c => (set.has(c) ? 'seen' : ''), { road, season: G.season().id })}</div>`;
};
// une page de l'atlas : le paysage, et la carte comme on l'a laissée
defineSheet('mapPage', {
    title: o => esc((G.mapPage(+o.i) || {}).name || 'Terre sans nom'),
    render(o) {
        const p = G.mapPage(+o.i);
        if (!p) return '';
        const W = WONDERS[p.id];
        return `<div class="bl-scene">${view(p.id, G.isNight())}</div><p class="bl-legend"><b>${W.name}.</b> ${W.text}${p.with && p.with.name ? ` Vous y étiez avec ${esc(p.with.name)}.` : ''}</p>${stars(p.stars)}${mini(p.land, p.seen)}${pageMore(+o.i, p)}`;
    },
});
// le carnet de route : ce que la journée a donné
defineSheet('mapTrip', {
    title: 'Le carnet de route',
    render(o) {
        const l = G.mapGame().D.log;
        if (!l || l.to === undefined || !l.view) return '';
        const V = l.view,
            land = G.makeLand(V.seed, V.k);
        const n = l.to - l.from,
            say = [];
        say.push(n ? `${cases(n)} de plus sur la carte.` : 'Pas une case de plus, mais de bonnes jambes.');
        if (l.tales.length) say.push(`En chemin : ${l.tales.map(low).join(', ')}.`);
        if (l.friend) say.push(`${WILD[l.friend].name} est maintenant votre ami${/^La /.test(WILD[l.friend].name) ? 'e' : ''}.`);
        if (o.closer) say.push(`${esc(o.closer)} a adoré la journée.`);
        if (l.herbs) say.push(`${l.herbs} plante${s(l.herbs)} glissée${s(l.herbs)} sous la presse de l’atlas.`);
        if (o.bond) say.push(`Vous vous connaissez par cœur, maintenant : un pas de plus au départ avec ${esc(o.closer || 'votre bête')}.`);
        if (o.bet) say.push(`Anselme ${o.won ? 'perd son pari, et paie de bon cœur' : 'gagne son pari. On remet ça demain'}.`);
        if (+o.left) say.push(`${o.left} provision${s(+o.left)} de retour à la grange.`);
        const got = `${l.coins ? chip(`+${fmt(l.coins)}`, ['ui', 'coin']) : ''}${l.xp ? chip(`+${fmt(l.xp)}`, ['ui', 'star']) : ''}${goods(l.items)}`,
            next = V.back
                ? 'La terre est rangée dans l’atlas, comme vous l’avez laissée.'
                : !V.won
                  ? 'Demain, on cherche la merveille.'
                  : V.riddle
                    ? 'Demain, on relit le parchemin.'
                    : V.full
                      ? 'Cette terre n’a plus de secret pour vous.'
                      : 'Demain, on finit la carte.';
        return `${mini(land, V.seen, V.road)}<div class="bl-notes">${say.map(t => `<p>${t}</p>`).join('')}</div>${got ? `<div class="chips-row wrap">${got}</div>` : ''}<p class="card-sub">${next}</p>${btn('Refermer', { act: 'tripDone', kind: 'gold', wide: true })}`;
    },
});
// ---------------- l'herbier ----------------
const nth = n => (n === 1 ? '1er' : `${n}e`);
const pressDays = ([a, b]) => (a === b ? `le ${nth(a)} jour` : b === a + 1 ? `le ${nth(a)} ou le ${nth(b)} jour` : `du ${nth(a)} au ${nth(b)} jour`);
// sous presse : on sort chaque plante quand on veut ; une fois connue, son bon moment est écrit
function pressHtml() {
    const l = G.herbPressed();
    if (!l.length) return empty('Plus rien sous presse. Les plantes cueillies en expédition viennent sécher ici.');
    return `${section('Sous presse', `<small>${G.herbPressCount()}</small>`)}<div class="rneeds">${l
        .map(p => {
            const H = HERBS[p.id];
            return `<div class="rneed"><span class="rneed-art">${art('ui', 'bl_h_' + p.id)}</span><span class="row-main"><b>${H.name}${p.n > 1 ? ` ×${p.n}` : ''}</b><small>${
                p.since ? `Depuis ${p.since} jour${s(p.since)}` : 'Posée aujourd’hui'
            } · ${G.herbKnown(p.id) ? `à sortir ${pressDays(H.days)}` : H.press}</small></span>${btn('Sortir', { act: 'herbOut', data: { i: p.i }, kind: 'green', size: 'sm', disabled: !p.since })}</div>`;
        })
        .join('')}</div>`;
}
defineSheet('mapPress', { title: 'La presse', render: pressHtml });
defineSheet('mapTea', {
    title: 'La tisane de voyage',
    render() {
        const cur = G.mapTea(),
            list = G.teaList(),
            have = list.filter(G.teaCount),
            pg = page('mapTea', have, 12, { foot: true });
        return `<p class="card-sub">Une seule par expédition, bue au départ. Elle ne prend pas de place dans le sac.</p>${pg.top}<div class="rneeds">${pg.items
            .map(
                id =>
                    `<div class="rneed"><span class="rneed-art">${art('ui', 'bl_th_' + id)}</span><span class="row-main"><b>${HERBS[id].tea} ×${G.teaCount(id)}</b><small>${HERBS[id].text[0].toUpperCase()}${HERBS[id].text.slice(1)}</small></span>${
                        cur === id
                            ? btn('Retirer', { act: 'mapTea', data: { id: '' }, kind: 'ghost', size: 'sm' })
                            : btn('Choisir', { act: 'mapTea', data: { id }, kind: 'green', size: 'sm' })
                    }</div>`,
            )
            .join(
                '',
            )}</div>${pg.more}${have.length ? '' : empty('Aucune tasse prête. Il faut un brin de plante séchée et du miel.')}${btn('Aller au comptoir', { act: 'mapBrew', kind: have.length ? '' : 'gold', wide: true, icon: ['machine', 'counter'] })}`;
    },
});
export const view = (w, night) => sceneArt(w, G.regionOf(w).id, { season: G.season().id, night });
defineSheet('mapAtlas', {
    title: 'Votre atlas',
    render() {
        const lands = G.mapLands(),
            b = G.mapBasket(),
            rank = G.mapRank(),
            friends = G.mapGame().D.friends,
            sum = {};
        for (const w in WONDERS) if (G.wonderLvl(w)) sum[WONDERS[w].bless] = G.wonderBonus(WONDERS[w].bless);
        const found = new Set(lands.map(l => l.id));
        const cards = Object.keys(WONDERS)
            .filter(w => found.has(w))
            .map(w => {
                const l = lands.filter(x => x.id === w),
                    W = WONDERS[w];
                return `<button class="bl-post" data-act="open" data-sheet="mapPage" data-i="${lands.indexOf(l[0])}"><div class="bl-frame">${view(w)}</div><b>${esc(l[0].name || W.name)}</b><small>${BLESS[W.bless].name} +${W.pct * G.wonderLvl(w)} %</small>${stars(Math.max(...l.map(x => x.stars)))}</button>`;
            });
        const lairs = REGIONS.map(r => {
            const n = r.wonders.filter(w => found.has(w)).length,
                id = G.wildOf(r);
            const herbs = herbsIn(r.id),
                got = herbs.filter(G.herbKnown).length;
            return `<button class="bl-post bl-region${n || friends[id] || got ? '' : ' none'}" data-act="open" data-sheet="mapRegion" data-r="${r.id}"><div class="bl-beast">${mapArt('t_' + r.id)}</div><b>${r.name}</b><small>${n} merveille${s(n)} sur 2</small><small class="bl-herbs">${herbs.map(h => ico(['ui', 'bl_h_' + h], `ico${G.herbKnown(h) ? '' : ' off'}`)).join('')}</small><span class="bl-pal2${friends[id] ? '' : ' shade'}" title="${friends[id] ? WILD[id].name : 'Une bête à apprivoiser'}">${mapArt(id)}</span></button>`;
        });
        const T = innerTabs('atlas', [
            ['monde', 'Monde', ['ui', 'bl_carte']],
            ['terres', 'Contrées', ['ui', 'bl_vue']],
            ['carnet', 'Carnet', ['ui', 'bl_page']],
            ['malle', 'Malle', ['ui', 'bl_g_malle'], G.tourHome().length],
        ]);
        const pressed = G.herbPressCount(),
            ripe = G.herbReady();
        const all = [
            [
                'basket',
                lands.length
                    ? `<div class="card bl-basket">${ico(['ui', 'bl_cueille'], 'ico big')}<div class="card-main"><div class="card-title">${b.days ? `Le panier de ${b.days > 1 ? b.days + ' jours' : 'la journée'}` : 'Chaque jour, vos terres envoient'}</div><div class="chips-row wrap">${goods(b.items)}</div></div>${b.days ? btn('Ramasser', { act: 'mapBasket', kind: 'gold', size: 'sm' }) : ''}</div>`
                    : '<p class="card-sub">Chaque merveille trouvée donne un bienfait à toute la ferme, et sa terre envoie un petit panier tous les jours.</p>',
            ],
            [
                'press',
                pressed
                    ? navRow(
                          `${pressed} plante${s(pressed)} sous presse`,
                          'open',
                          { sheet: 'mapPress' },
                          ['ui', 'bl_h_' + G.herbPressed()[0].id],
                          '›',
                          ripe ? `${ripe} à sortir aujourd’hui` : '',
                      )
                    : '',
            ],
            [
                'rank',
                `<div class="card bl-rank"><div class="card-main"><div class="card-title">${rank.now.name}</div>${
                    rank.next
                        ? `${bar((rank.n - rank.now.at) / (rank.next.at - rank.now.at))}<div class="card-sub">Encore ${rank.next.at - rank.n} point${s(rank.next.at - rank.n)} pour devenir ${rank.next.name} : ${low(rank.next.gift)}.</div>`
                        : '<div class="card-sub">Aucun chemin ne vous résiste.</div>'
                }<div class="card-sub">Une étoile, une bête apprivoisée ou une relique entière vaut un point.</div></div></div>${
                    rank.i
                        ? `<div class="chips-row wrap">${RANKS.slice(1, rank.i + 1)
                              .map(x => chip(x.gift, ['ui', 'check']))
                              .join('')}</div>`
                        : ''
                }`,
            ],
            [
                'sum',
                Object.keys(sum).length
                    ? `${section('Leurs bienfaits')}<div class="chips-row wrap">${Object.entries(sum)
                          .map(([k, v]) => chip(`${BLESS[k].name} +${Math.round(v * 100)} %`, BLESS[k].icon))
                          .join('')}</div>`
                    : '',
            ],
            [
                'cards',
                cards.length
                    ? `${section(`${found.size} merveille${s(found.size)} sur ${Object.keys(WONDERS).length}`)}<div class="bl-posts">${cards.join('')}</div>`
                    : '',
            ],
            [
                'wild',
                `${section(`${REGIONS.length} contrées, ${Object.keys(friends).length} bête${s(Object.keys(friends).length)} apprivoisée${s(Object.keys(friends).length)} sur ${Object.keys(WILD).length}`)}<div class="bl-herd">${lairs.join('')}</div>`,
            ],
        ];
        const keep = { monde: ['basket', 'press', 'rank'], terres: ['cards', 'wild', 'sum'] }[T.cur] || [],
            parts = all.filter(b => keep.includes(b[0]));
        if (T.cur === 'monde') parts.splice(1, 0, ['world', worldTab()]);
        if (T.cur === 'carnet') parts.push(...carnetTab());
        if (T.cur === 'malle') parts.push(...malleTab());
        return [['tabs', T.html], ...parts];
    },
});
// ---------------- la double page d'une contrée ----------------
// en haut le voyage (le paysage, la bête, les merveilles), en bas l'herbier ; on tourne les pages d'une contrée à l'autre
let leaf = ''; // la plante dont on lit la fiche
const turnTo = (r, d) => REGIONS[(REGIONS.findIndex(x => x.id === r) + d + REGIONS.length) % REGIONS.length];
const photo = (r, w, lands) => {
    const l = lands.filter(x => x.id === w),
        W = WONDERS[w];
    if (!l.length) return `<div class="bl-shot none"><div class="bl-frame"></div><b>Une merveille à trouver</b></div>`;
    return `<button class="bl-shot" data-act="open" data-sheet="mapPage" data-i="${lands.indexOf(l[0])}"><div class="bl-frame">${view(w)}</div><b>${esc(l[0].name || W.name)}</b><small>${BLESS[W.bless].name} +${W.pct * G.wonderLvl(w)} %</small>${stars(Math.max(...l.map(x => x.stars)))}</button>`;
};
const tally = (name, n, of) => `<div class="bl-tally"><b>${name}</b><span>${n} sur ${of}</span></div>`;
defineSheet('mapRegion', {
    cls: 'bl-double',
    title: o => REGIONS.find(r => r.id === o.r).name,
    render(o) {
        const r = REGIONS.find(x => x.id === o.r),
            { D, land } = G.mapGame(),
            lands = G.mapLands(),
            found = r.wonders.filter(w => lands.some(l => l.id === w)).length,
            id = G.wildOf(r),
            friend = D.friends[id],
            ids = herbsIn(r.id),
            known = ids.filter(G.herbKnown),
            H = G.herbier(),
            blank = !found && !friend && !known.length,
            sel = ids.includes(leaf) ? leaf : known[0] || ids[0],
            got = G.herbKnown(sel),
            h = HERBS[sel];
        return [
            [
                'trip',
                `<div class="bl-pano${friend ? '' : ' shade'}${blank ? ' blank' : ''}">${sceneArt(id, r.id, { season: G.season().id, night: G.isNight() }).replace('xMidYMid', 'xMidYMin')}${
                    land.region.id === r.id ? '<span class="bl-here">Vous y êtes cette semaine</span>' : ''
                }</div><p class="bl-legend"><b>${friend ? WILD[id].name : 'Une bête à apprivoiser'}.</b> ${WILD[id].text}</p>${tally('Merveilles', found, r.wonders.length)}<div class="bl-shots">${r.wonders.map(w => photo(r, w, lands)).join('')}</div>`,
                'bl-sheet one',
            ],
            [
                'herbs',
                `${tally('Herbier', known.length, ids.length)}<div class="bl-trio">${ids
                    .map(
                        x =>
                            `<button class="bl-leaf${G.herbKnown(x) ? (G.herbKnown(x) < 2 ? ' old' : '') : ' none'}${x === sel ? ' on' : ''}" data-act="mapLeaf" data-id="${x}" aria-pressed="${x === sel}" aria-label="${G.herbKnown(x) ? HERBS[x].name : 'Une plante à trouver'}"><span class="bl-leaf-art">${art('ui', 'bl_h_' + x)}</span></button>`,
                    )
                    .join('')}</div><div class="bl-note"><div><b>${got ? h.name : 'Une plante à trouver'}</b><p>${got ? h.note : h.clue}</p>${
                    got
                        ? `<small>En tisane : ${h.text}. ${H.dry[sel] || 0} brin${s(H.dry[sel] || 0)}, ${G.teaCount(sel)} tasse${s(G.teaCount(sel))}.</small>`
                        : ''
                }</div></div><div class="bl-gain">${ico(['ui', 'bl_pas'])}<span>${
                    G.herbPageFull(r.id)
                        ? `Herbier complet : ${pas(HERBIER.page)} de plus au départ.`
                        : `Les trois plantes donnent ${pas(HERBIER.page)} de plus au départ.`
                }</span>${known.length ? btn('Tisane', { act: 'mapBrew', kind: 'gold', size: 'sm', icon: ['machine', 'counter'] }) : ''}</div>`,
                'bl-sheet two',
            ],
        ];
    },
    foot(o) {
        const a = turnTo(o.r, -1),
            b = turnTo(o.r, 1);
        return `<nav class="bl-turn"><button class="btn sm" data-act="mapTurn" data-d="-1" aria-label="Page précédente : ${a.name}"><span>‹ ${a.name}</span></button><small>${REGIONS.findIndex(r => r.id === o.r) + 1} sur ${REGIONS.length}</small><button class="btn sm" data-act="mapTurn" data-d="1" aria-label="Page suivante : ${b.name}"><span>${b.name} ›</span></button></nav>`;
    },
});
function turnPage(d) {
    const s0 = topSheet();
    if (!s0 || s0.name !== 'mapRegion') return;
    leaf = '';
    openSheet('mapRegion', { r: turnTo(s0.opts.r, d).id });
    sfx('click');
    const body = s0.el.querySelector('.sheet-body');
    body.scrollTop = 0;
    if (document.documentElement.classList.contains('calm') || !body.animate) return;
    // la page arrive du côté où l'on tourne
    body.querySelectorAll('.bl-sheet').forEach(p => {
        p.style.transformOrigin = d > 0 ? '0 50%' : '100% 50%';
        p.animate(
            [
                { transform: `perspective(900px) rotateY(${d > 0 ? 70 : -70}deg)`, opacity: 0.2 },
                { transform: 'none', opacity: 1 },
            ],
            { duration: 300, easing: 'cubic-bezier(.2,.7,.3,1)' },
        );
    });
}
// glisser le doigt de côté tourne la page
function swipePages() {
    let from = null;
    document.addEventListener('pointerdown', e => {
        from = e.target.closest && e.target.closest('.bl-sheet') ? [e.clientX, e.clientY] : null;
    });
    document.addEventListener('pointercancel', () => (from = null));
    document.addEventListener('pointerup', e => {
        if (!from) return;
        const dx = e.clientX - from[0],
            dy = e.clientY - from[1];
        from = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) turnPage(dx < 0 ? 1 : -1);
    });
}
const bondText = a => {
    const l = G.bondLvl(a),
        next = BONDS[l],
        left = next ? next.at - G.bondOf(a) : 0;
    return `${l ? `${BONDS[l - 1].name}, +${l} pas` : 'Complicité'}${next ? ` · encore ${left} sortie${s(left)}` : ''}`;
};
defineSheet('mapComp', {
    title: 'Qui vous accompagne ?',
    render() {
        const cur = G.mapComp(),
            list = G.mapComps();
        if (!list.length) return empty('Il faut un chien ou une bête adulte pour vous accompagner.');
        return `<p class="card-sub">Chacune a son talent. Une journée dehors ensemble, et elle vous aime un peu plus.</p><div class="rneeds">${list
            .map(
                a =>
                    `<div class="rneed"><span class="rneed-art">${beast(a)}</span><span class="row-main"><b>${esc(a.name || a.sort)}</b><small>${TALENTS[a.talent].name} : ${TALENTS[a.talent].text}</small><small class="bl-bond">${pips(G.bondLvl(a), BONDS.length)}<span>${bondText(a)}</span></small></span>${cur && cur.id === a.id ? `<span class="chip">${ico(['ui', 'check'])}Choisie</span>` : btn('Choisir', { act: 'mapComp', data: { id: a.id }, kind: 'green', size: 'sm' })}</div>`,
            )
            .join('')}</div>`;
    },
});

// ---------------- le sac ----------------
const savedBags = () => {
    const saved = G.more().bags,
        { D } = G.mapGame();
    const row = i => {
        const l = saved[i];
        return `<div class="rneed"><span class="row-main"><b>Sac ${i + 1}</b><span class="bl-saved">${l ? l.map(id => ico(['item', id])).join('') : '<small>Vide</small>'}</span></span>${btn('Garder', { act: 'bagKeep', data: { i }, size: 'sm', disabled: !D.bag.length })}${l ? btn('Prendre', { act: 'bagLoad', data: { i }, kind: 'green', size: 'sm' }) : ''}</div>`;
    };
    return foldCard(
        'mapBags',
        ['ui', 'bl_cueille'],
        'Vos sacs préparés',
        `${saved.filter(Boolean).length} sur ${CARTE.bags}`,
        `<div class="rneeds">${[0, 1, 2].map(row).join('')}</div>`,
    );
};
defineSheet('mapBag', {
    title: 'Remplir le sac',
    render() {
        const { D } = G.mapGame(),
            all = G.mapFoods(),
            q = queryOf('mapBag');
        const opts = Object.entries(FOODS).map(([k, f]) => [k, f.name, all.filter(id => G.foodKind(id) === k).length]);
        if (!all.length) return empty('Rien à emporter dans la grange. Le four, la cuisine ou le pressoir y remédieront.');
        const kind = filterOf('mapBag', opts),
            list = all.filter(id => G.foodKind(id) === kind && matchQ(q, nameOf(id))),
            pg = page('mapBag', list, 12, { foot: true }),
            full = D.bag.length >= G.bagSize();
        return [
            [
                'bag',
                `<div class="bl-foods">${Array.from({ length: G.bagSize() }, (_, i) => (D.bag[i] ? foodTile(D.bag[i], `data-act="bagDrop" data-i="${i}"`) : '<span class="bl-food none"></span>')).join('')}</div>`,
            ],
            ['kinds', `${filterChips('mapBag', opts, kind)}<p class="card-sub">${FOODS[kind].name} : ${FOODS[kind].text}.</p>`],
            ['saved', savedBags()],
            ['search', all.length > 12 ? searchBox('mapBag', 'Chercher une provision') : ''],
            [
                'list',
                list.length
                    ? `${pg.top}<div class="rneeds">${pg.items
                          .map(
                              id =>
                                  `<div class="rneed"><span class="rneed-art">${art('item', id)}</span><span class="row-main"><b>${nameOf(id)}</b><small>+${pas(G.foodSteps(id))} · ${fmt(Math.max(0, G.bagLeft(id)))} dans la grange</small></span>${btn('Emporter', { act: 'bagAdd', data: { id }, kind: 'green', size: 'sm', disabled: full || G.bagLeft(id) < 1 })}</div>`,
                          )
                          .join('')}</div>${pg.more}`
                    : noHit('mapBag', 'Aucune provision de cette sorte.'),
            ],
            ['ok', btn('C’est prêt', { act: 'bagDone', kind: 'gold', wide: true })],
        ];
    },
});
defineSheet('mapName', {
    title: 'Nommer cette terre',
    render() {
        const { D, land } = G.mapGame();
        return `<p class="card-sub">Vous êtes le premier à en revenir : c’est à vous de la nommer. ${BLANCHE.nameMax} lettres au plus.</p>
            <div class="rename big"><input type="text" maxlength="${BLANCHE.nameMax}" id="map-name" value="${esc(D.name)}" placeholder="${esc(land.region.names[0])}" aria-label="Nom de la terre">${btn('Nommer', { act: 'mapName', kind: 'gold' })}</div>
            <div class="chips-row wrap bl-names">${land.region.names.map(n => `<button class="pick-chip" data-act="mapName" data-n="${esc(n)}">${n}</button>`).join('')}</div>`;
    },
});

// ce qu'on dit d'un pas
function tell(r, c, land) {
    if (r.why)
        return {
            t: {
                water: land.region.deep || 'La rivière est trop profonde. Il y a un gué quelque part, ou quelqu’un avec une barque. Un bon nageur passerait.',
                steps: `Il faut ${pas(r.need)} : mangez quelque chose ou rentrez.`,
                cave: 'Ressortez d’abord de la grotte.',
                far: 'Avancez case par case, depuis le bord de la carte.',
            }[r.why],
            bad: true,
            btn: r.why === 'water' && G.bridgeCan(c) ? btn('Un pont', { act: 'open', data: { sheet: 'mapBridge', c }, kind: 'gold', size: 'sm' }) : '',
        };
    const o = r.obj;
    if (r.rest && !o) return { t: `Vous n’en pouviez plus, et voilà que ça repart : ${pas(r.rest)} de rendus.`, icon: ['ui', 'bl_th_' + G.mapTea()] };
    if (r.boost && !o) return { t: `Le geyser vous soulève : ${r.boost} pas de rendus.`, icon: ['ui', 'bl_pas'] };
    if (r.lit && !o) return { t: `Le cristal s’allume : ${cases(r.lit)} de plus sur la carte.`, icon: ['ui', 'bl_t_cristal'] };
    if (r.slid && !o) return { t: 'Et hop, une glissade : une case offerte.', icon: ['ui', 'bl_t_banquise'] };
    if (!o || r.again) return null;
    if (o.k === 'borne') return stone(c, land);
    if (o.k === 'coffre') return { t: `Un vieux coffre : ${fmt(r.coins)} pièces.`, icon: ['ui', 'bl_coffre'] };
    if (o.k === 'vue') return { t: `Du haut du belvédère, vous découvrez ${cases(r.saw)}.`, icon: ['ui', 'bl_vue'] };
    if (o.k === 'parchemin') return { t: 'Un vieux parchemin, glissé sous une pierre. Il parle d’un trésor.', icon: ['ui', 'bl_parchemin'] };
    if (o.k === 'cueille')
        return {
            t: `Trouvé en chemin : ${r.qty} ${nameOf(o.id).toLowerCase()}${r.qty > 1 && !/s$|x$/.test(nameOf(o.id)) && !/ |bois|miel|résine|menthe|lavande|charbon/i.test(nameOf(o.id)) ? 's' : ''}.`,
            icon: ['item', o.id],
        };
    return null;
}

// la troisième étoile : la merveille à poser chez soi
export function crowned(id) {
    if (!id) return;
    emit('celebrate', {
        icon: ['ui', id],
        title: 'Trois étoiles',
        sub: 'La merveille, le trésor et la carte entière : vous connaissez cette terre par cœur.',
        lines: [[['ui', id], `${WONDERS[id.slice(3)].name}, en décoration à poser dans le champ`]],
    });
}
// un rang de plus
export function ranked(was) {
    const { i, now } = G.mapRank();
    if (i > was)
        emit('celebrate', {
            icon: ['ui', 'bl_pas'],
            title: now.name,
            sub: 'Vos semelles s’usent, votre nom voyage.',
            lines: [[['ui', 'check'], `${now.gift}, pour de bon`]],
        });
}
function tamed(food, el) {
    const { land } = G.mapGame(),
        was = G.mapRank().i,
        r = G.mapTame(food, el);
    if (!r) return;
    const W = WILD[r.id];
    if (r.why) note = { t: `Il faut ${pas(r.need)} : mangez quelque chose.`, bad: true };
    else if (r.fled) note = { t: 'Une brindille craque, et plus personne. Ses traces reprendront demain, ailleurs.', icon: ['ui', 'bl_trace'] };
    else {
        note = { t: W.met, icon: ['ui', 'bl_' + r.id] };
        buzz(40);
        emit('celebrate', {
            icon: ['ui', 'bl_' + r.id],
            scene: `${sceneArt(r.id, land.region.id, { season: G.season().id, night: G.isNight() })}<i class="bl-snap">${art('villager', G.meLook())}</i>`,
            title: W.name,
            sub: W.met,
            lines: [
                ...(r.first ? [[['ui', 'bl_' + r.id], 'Sa statue rejoint vos décorations, à poser dans le champ']] : []),
                [['ui', 'coin'], `${fmt(r.coins)} pièces et ${fmt(r.xp)} points d’expérience`],
            ],
        });
        ranked(was);
    }
    sfx(r.why || r.fled ? 'error' : 'level');
    save();
}
// ce qu'a donné un choix
function told(r, el) {
    if (!r || r.why) return void sfx('error');
    const g = r.gain,
        l = [];
    if (g.steps) l.push(chip(`${g.steps > 0 ? '+' : ''}${pas(g.steps)}`, ['ui', 'bl_pas']));
    if (g.easy) l.push(chip(`${cases(g.easy)} à un pas`, ['ui', 'bl_pas']));
    if (g.see) l.push(chip(`${cases(g.see)} de plus`, ['ui', 'bl_vue']));
    if (g.coins) l.push(chip(`+${fmt(g.coins)}`, ['ui', 'coin']));
    if (g.chest) l.push(chip('un coffre montré', ['ui', 'bl_coffre']));
    if (g.item) l.push(chip(`+${g.item[1]}`, ['item', g.item[0]]));
    if (g.food) l.push(chip('+1', ['item', g.food]));
    note = { t: r.t, chips: l.join('') };
    if (el) burst(el, 'sparkle', 7);
    sfx(g.steps < 0 ? 'click' : g.coins ? 'coin' : 'pop');
    save();
}
defineSheet('mapGift', {
    title: 'Que donner ?',
    render(o) {
        const e = G.mapTale(),
            w = o.wild && G.mapWild(),
            need = w ? WILD[w.id].likes : e && e.opts[o.k] && e.opts[o.k].need;
        if (!need) return '';
        return `<div class="rneeds">${G.taleFood(need)
            .map(
                id =>
                    `<div class="rneed"><span class="rneed-art">${art('item', id)}</span><span class="row-main"><b>${nameOf(id)}</b><small>+${pas(G.foodSteps(id))} si vous la gardez</small></span>${btn('Donner', { act: 'mapGift', data: w ? { id, wild: 1 } : { id, k: o.k }, kind: 'green', size: 'sm' })}</div>`,
            )
            .join('')}</div>`;
    },
});

// ce qui suit un pas, qu'on l'ait fait soi-même ou au bout d'une marche
export function stepped(r, c, el, was) {
    const { land } = G.mapGame();
    if (r.why === 'home') return void (note = null);
    note = tell(r, c, land);
    if (r.why) return void sfx('error');
    const o = !r.again && r.obj;
    sfx(o && o.k === 'coffre' ? 'coin' : o ? 'pop' : land.t[c] === 'W' || land.t[c] === 'G' || land.t[c] === 'S' ? 'splash' : 'click');
    if (o) burst(el, 'sparkle', 9);
    if (o && o.k === 'merveille') {
        const W = WONDERS[o.id],
            comp = G.mapGame().D.trip.comp;
        buzz(40);
        emit('celebrate', {
            icon: ['ui', 'bl_' + o.id],
            scene: `${view(o.id, G.isNight())}<i class="bl-snap">${art('villager', G.meLook())}</i>${comp ? `<i class="bl-snap pal">${beast(comp)}</i>` : ''}`,
            title: W.name,
            sub: `${W.text} Cette terre n’attend plus que son nom.`,
            lines: [
                [BLESS[W.bless].icon, `<b>${BLESS[W.bless].name} : +${W.pct * G.wonderLvl(o.id)} %</b>, pour de bon`],
                [
                    ['ui', 'bl_cueille'],
                    `Un panier tous les jours : ${Object.keys(land.region.daily)
                        .map(id => nameOf(id).toLowerCase())
                        .join(' et ')}`,
                ],
                [['ui', 'coin'], `${fmt(r.coins)} pièces et ${fmt(r.xp)} points d’expérience`],
            ],
        });
    }
    if (r.full)
        emit('celebrate', {
            icon: ['ui', 'bl_carte'],
            title: 'La carte est entière',
            sub: 'Il ne reste plus un coin de papier blanc.',
            lines: [
                [['ui', 'coin'], `${fmt(r.full.coins)} pièces`],
                [['ui', 'star'], `${fmt(r.full.xp)} points d’expérience`],
            ],
        });
    if (r.page) pageRead(r.page);
    crowned(r.deco);
    ranked(was);
    save();
}
export function setupBlanche() {
    swipePages();
    setupCarte();
    actions({
        mapTurn: (el, d) => turnPage(+d.d),
        mapLeaf: (el, d) => {
            leaf = d.id;
            sfx('click');
        },
        mapStep: (el, d) => {
            const was = G.mapRank().i;
            stepped(G.mapStep(+d.c, el), +d.c, el, was);
        },
        tripDone: () => closeSheet('mapTrip'),
        // les tiroirs de l'atlas se ferment, et le comptoir s'ouvre sur les tisanes de voyage
        mapBrew: () => {
            while (anySheet()) closeSheet();
            go('machines/counter#voyage');
        },
        mapPick: el => {
            const id = G.mapPick();
            if (!id) return void sfx('error');
            note = { t: `${HERBS[id].name}, à l’abri dans votre sac. Elle ira sous presse au retour.`, icon: ['ui', 'bl_h_' + id] };
            burst(el, 'sparkle', 7);
            sfx('pop');
            save();
        },
        mapTea: (el, d) => {
            G.pickTea(d.id);
            closeSheet('mapTea');
            sfx('pop');
            save();
        },
        herbOut: (el, d) => {
            const r = G.herbOut(+d.i);
            if (!r) return;
            const H = HERBS[r.id],
                how = { early: 'Trop tôt : elle a bruni.', late: 'Trop tard : elle s’effrite un peu.', nice: 'Juste à point, avec toutes ses couleurs.' }[
                    r.how
                ],
                brins = r.dry ? `${r.dry} brin${s(r.dry)} pour vos tisanes` : '';
            if (r.first)
                emit('celebrate', {
                    icon: ['ui', 'bl_h_' + r.id],
                    title: H.name,
                    sub: `${how} ${H.note}`,
                    lines: [
                        [['ui', 'bl_carte'], `Collée dans l’herbier, page ${low(REGIONS.find(x => x.id === H.in).name)}`],
                        [['ui', 'bl_th_' + r.id], `En tisane : ${H.text}`],
                        ...(brins ? [[['ui', 'bl_h_' + r.id], brins]] : []),
                        ...(r.full ? [[['ui', 'bl_pas'], `La page est complète : ${pas(HERBIER.page)} de plus au départ sur cette terre`]] : []),
                    ],
                });
            else toast(`${how}${r.page ? ' Elle remplace l’ancienne sur sa page.' : ''}${brins ? ` ${brins}.` : ''}`, ['ui', 'bl_h_' + r.id]);
            sfx(r.how === 'nice' ? 'level' : 'pop');
            save();
        },
        mapTame: (el, d) => {
            const w = G.mapWild(),
                food = d.food ? G.taleFood(WILD[w.id].likes) : null;
            if (food && food.length > 1) return void openSheet('mapGift', { wild: 1 });
            tamed(food && food[0], el);
        },
        mapScout: el => {
            const c = G.mapComp(),
                r = G.mapScout();
            if (!r) return;
            note = {
                t: r.saw ? `${nameComp(c)} fait un grand tour et revient : ${cases(r.saw)} de plus sur la carte.` : `${nameComp(c)} n’a rien vu de neuf d’ici.`,
                icon: ['ui', 'bl_vue'],
            };
            burst(el, 'sparkle', 6);
            sfx('pop');
            save();
        },
        mapComp: (el, d) => {
            G.pickComp(d.id);
            closeSheet('mapComp');
            sfx('pop');
            save();
        },
        mapChoose: (el, d) => {
            const o = G.mapTale().opts[+d.k],
                food = o.need && G.taleFood(o.need),
                r = food && food.length > 1 ? null : G.mapChoose(+d.k, food && food[0], el);
            if (food && food.length > 1) return void openSheet('mapGift', { k: +d.k });
            told(r, el);
        },
        mapGift: (el, d) => {
            closeSheet('mapGift');
            if (d.wild) return tamed(d.id);
            told(G.mapChoose(+d.k, d.id));
        },
        mapDig: el => {
            const was = G.mapRank().i,
                r = G.mapDig(el);
            if (!r) return;
            if (r.why) note = { t: `Il faut ${pas(r.need)} pour creuser : mangez quelque chose.`, bad: true };
            else if (r.no) note = { t: 'De la terre, des cailloux, et rien d’autre. Relisez le parchemin.', icon: ['ui', 'bl_trou'] };
            else {
                note = { t: 'Le parchemin disait vrai.', icon: ['ui', 'bl_tresor'] };
                buzz(40);
                emit('celebrate', {
                    icon: ['ui', 'bl_tresor'],
                    title: 'Le trésor !',
                    sub: 'La pelle a tapé sur du bois. Il était là, exactement où le parchemin le disait.',
                    lines: [
                        [['ui', 'coin'], `${fmt(r.coins)} pièces`],
                        [['item', 'nugget'], '3 pépites d’or'],
                        [['ui', 'star'], `${fmt(r.xp)} points d’expérience`],
                    ],
                });
                crowned(r.deco);
                ranked(was);
            }
            sfx(r.why ? 'error' : r.no ? 'pop' : 'coin');
            save();
        },
        mapBasket: el => {
            const got = G.mapBasketTake();
            if (!got) return;
            note = {
                t: 'Le panier de vos terres est à la grange.',
                icon: ['ui', 'bl_cueille'],
                chips:
                    goods(got.items) +
                    Object.entries(got.herbs)
                        .map(([id, q]) => chip(`+${q}`, ['ui', 'bl_h_' + id]))
                        .join(''),
            };
            burst(el, 'sparkle', 9);
            sfx('pop');
            save();
        },
        mapEat: (el, d) => {
            const r = G.mapEat(+d.i);
            if (!r) return;
            note = {
                t:
                    r.k === 'plat'
                        ? `+${pas(r.steps)}, et les ${r.easy} cases suivantes n’en demandent qu’un.`
                        : r.k === 'boisson'
                          ? `+${pas(r.steps)}. ${r.saw ? `Le temps de boire, vous repérez ${cases(r.saw)} autour de vous.` : 'Rien de neuf à voir d’ici.'}`
                          : `+${pas(r.steps)}. De quoi aller plus loin.`,
                icon: ['item', r.id],
            };
            sfx('feed');
            save();
        },
        mapGive: (el, d) => {
            const r = G.mapGive(+d.i);
            if (!r) return;
            note = { t: `« ${MEETS[r.who].thanks} »`, icon: ['ui', r.who === 'passeuse' ? 'bl_barque' : 'bl_coffre'] };
            sfx('level');
            save();
        },
        mapGo: () => {
            if (!G.mapGo()) return;
            note = null;
            sfx('pop');
            save();
        },
        mapBack: el => {
            const { D } = G.mapGame(),
                left = D.trip && G.mapEdge().some(c => G.mapCost(c) && G.mapCost(c) <= D.trip.steps);
            if (left && !confirmTap('mapBack', el, `Encore ${pas(D.trip.steps)} !`)) return QUIET;
            const r = G.mapBack();
            if (!r) return;
            note = null;
            openSheet('mapTrip', {
                left: r.left,
                closer: r.closer ? r.comp.name || r.comp.sort : '',
                bond: r.bond || '',
                bet: r.bet ? 1 : '',
                won: r.bet && r.bet.won ? 1 : '',
            });
            sfx('click');
            save();
        },
        bagAdd: (el, d) => {
            if (G.bagAdd(d.id)) sfx('pop');
            save();
        },
        bagDrop: (el, d) => {
            G.bagDrop(+d.i);
            save();
        },
        bagFill: () => {
            G.bagFill();
            note = G.mapGame().D.bag.length ? null : { t: 'Rien à emporter : passez par le four, la cuisine ou le pressoir.', bad: true };
            save();
        },
        bagKeep: (el, d) => {
            if (!G.bagKeep(+d.i)) return;
            sfx('pop');
            save();
        },
        bagLoad: (el, d) => {
            const miss = G.bagLoad(+d.i);
            if (miss > 0) toast(`Il manque ${miss} provision${s(miss)} dans la grange.`, ['ui', 'bl_cueille']);
            sfx('pop');
            save();
        },
        bagDone: () => closeSheet('mapBag'),
        mapName: (el, d) => {
            const input = document.getElementById('map-name');
            if (!G.nameLand(d.n || (input && input.value) || '')) return;
            if (input) input.blur();
            note = { t: `« ${esc(G.mapGame().D.name)} » est maintenant sur la carte.` };
            closeSheet('mapName');
            sfx('level');
            save();
        },
    });
}
