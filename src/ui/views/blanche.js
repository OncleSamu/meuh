// Ferme | Voyages | La carte blanche : une terre inconnue par semaine. On touche une case au bord de la carte pour y entrer.
import { fmt, pct, s } from '../../core/format.js';
import { buzz, burst, emit, sfx } from '../../core/bus.js';
import { BLANCHE, FOODS, LANDS, MEETS, WONDERS } from '../../data/blanche.js';
import { ITEMS } from '../../data/items.js';
import { landBoardArt, mapArt } from '../../art/blanche.js';
import * as G from '../../systems/index.js';
import { actions, blocks, esc } from '../dom.js';
import { art, ico } from '../icons.js';
import { btn, empty, hint } from '../kit.js';
import { foldCard } from '../fold.js';
import { filterChips, filterOf, matchQ, page, queryOf, searchBox } from '../pager.js';
import { defineSheet, closeSheet } from '../sheets.js';
import { save } from '../app.js';

const { N } = BLANCHE;
let note = null; // { t, bad, icon } : ce qui vient de se passer
const pas = n => `${n} pas`;
const cases = n => `${n} case${s(n)}`;
const nameOf = id => ITEMS[id].name;
const GIFT = { pain: '', plat: 'facile', boisson: 'voir' };

function board({ D, land }) {
    const seen = new Set(D.seen),
        edge = new Set(G.mapEdge()),
        known = c => (seen.has(c) ? 'seen' : D.peek.includes(c) ? 'peek' : edge.has(c) ? 'edge' : ''),
        spot = c => `left:${((c % N) / N) * 100}%;top:${(Math.floor(c / N) / N) * 100}%`;
    let o = landBoardArt(land, N, known, G.mapGuess());
    for (let c = 0; c < N * N; c++) {
        const k = known(c),
            it = land.obj[c],
            took = D.took.includes(c);
        if (!k) continue;
        // une case au bord de la carte cache ce qu'elle contient, sauf si on l'a vue de loin
        const pic = !it || took ? '' : k === 'edge' ? 'inconnu' : it.k === 'merveille' ? it.id : it.k;
        const cost = edge.has(c) ? G.mapCost(c) : 0,
            can = D.trip && cost && D.trip.steps >= cost;
        const inside = `${pic && c !== D.at ? `<i class="bl-pic${pic === 'inconnu' ? ' q' : ''}${it.k === 'merveille' ? ' big' : ''}">${mapArt(pic)}</i>` : ''}${
            D.trip && cost ? `<b class="${can ? '' : 'far'}">${cost}</b>` : ''
        }`;
        if (seen.has(c) || (D.trip && edge.has(c)))
            o += `<button class="bl-cell${can ? ' can' : ''}" style="${spot(c)}" data-act="mapStep" data-c="${c}" data-anchor="map:${c}" aria-label="${LANDS[land.t[c]].name}${cost ? `, ${pas(cost)}` : ''}">${inside}</button>`;
        else if (inside) o += `<span class="bl-cell" style="${spot(c)}">${inside}</span>`;
    }
    return `<div class="bl-board" style="--n:${N};--bl-ink:#3a2618;--bl-paper:#fffaf0;--bl-gold:#f2c14e"><div class="bl-in">${o}<span class="bl-me" style="${spot(D.at)}"><i>${art('villager', G.meLook())}</i></span></div></div>`;
}

function headCard({ D }) {
    const left = G.mapDaysLeft(),
        goal = D.won ? WONDERS[D.won].name : 'Merveille à trouver';
    return `<div class="card bl-head"><div class="card-main">
        <div class="card-title">${D.name ? esc(D.name) : 'Une terre inconnue'}</div>
        <div class="card-sub">${goal} · ${pct(G.mapPart())} · ${left > 1 ? `reste ${left} jours` : 'dernier jour'}</div></div>
        ${D.trip ? `<span class="bl-steps${D.trip.steps < 3 ? ' low' : ''}">${ico(['ui', 'bl_pas'])}<b>${D.trip.steps}</b></span>` : ''}</div>`;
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

function sayLine({ D, land }) {
    if (note && note.seed === undefined) note.seed = D.seed; // la remarque ne vaut que pour cette terre
    if (note && note.seed === D.seed && (D.trip || note.bad || !G.mapCanGo())) return note;
    if (D.trip) {
        if (land.obj[D.at] && land.obj[D.at].k === 'borne') return stone(D.at, land);
        const low = !G.mapEdge().some(c => G.mapCost(c) && G.mapCost(c) <= D.trip.steps);
        if (low && G.mapPart() < 1)
            return { t: D.trip.bag.length ? 'Plus assez de pas : mangez quelque chose.' : 'Plus assez de pas : il est temps de rentrer.' };
        if (D.trip.easy) return { t: `Bien nourri : encore ${cases(D.trip.easy)} à un pas.` };
        return { t: 'Touchez une case au bord de la carte. Le chiffre dit combien de pas elle demande.' };
    }
    if (G.mapCanGo())
        return {
            t: D.seen.length > 1 ? 'La carte reste comme vous l’avez laissée. On repart ?' : 'Personne n’a dessiné cette terre. Remplissez le sac et partez.',
        };
    return { t: 'Vous êtes rentré pour aujourd’hui. On repart demain.' };
}
const stone = (c, land) => ({ t: `La borne dit : la merveille est à ${cases(G.mapDist(c, land.goal))}, sans couper en diagonale.`, icon: ['ui', 'bl_borne'] });

function foodTile(id, attrs) {
    const k = G.foodKind(id);
    return `<button class="bl-food" ${attrs} aria-label="${nameOf(id)}, ${G.foodSteps(id)} pas"><span class="bl-food-art">${art('item', id)}</span><b>+${G.foodSteps(id)}</b>${GIFT[k] ? `<small>${GIFT[k]}</small>` : ''}</button>`;
}
function bagRow({ D }) {
    const list = D.trip ? D.trip.bag : D.bag,
        go = G.mapCanGo();
    if (!D.trip && !go) return '';
    const tiles = Array.from({ length: BLANCHE.bag }, (_, i) =>
        list[i]
            ? foodTile(list[i], D.trip ? `data-act="mapEat" data-i="${i}"` : `data-act="bagDrop" data-i="${i}"`)
            : D.trip
              ? '<span class="bl-food none"></span>'
              : `<button class="bl-food add" data-act="open" data-sheet="mapBag" aria-label="Ajouter une provision">${ico(['ui', 'plus'])}</button>`,
    ).join('');
    const acts = D.trip
        ? btn('Rentrer', { act: 'mapBack', size: 'sm', icon: ['ui', 'house'] })
        : `${btn('Remplir', { act: 'bagFill', kind: 'gold', size: 'sm', disabled: list.length >= BLANCHE.bag })}${btn('Partir', { act: 'mapGo', kind: 'green', size: 'sm', icon: ['ui', 'bl_pas'] })}`;
    return `<div class="card bl-bag"><div class="bl-foods">${tiles}</div><div class="bl-acts">${acts}</div></div>`;
}
function atlasCard({ D }) {
    const n = D.atlas.length;
    const body = n
        ? D.atlas
              .map(
                  a =>
                      `<div class="line">${ico(['ui', a.id ? 'bl_' + a.id : 'bl_carte'])}<div><b>${esc(a.name || 'Terre sans nom')}</b><br><small>${WONDERS[a.id].name}${a.full ? ' · carte entière' : ''}</small></div></div>`,
              )
              .join('')
        : empty('Trouvez la merveille de la semaine : vous donnerez son nom à la terre, et elle sera gardée ici.');
    return foldCard('atlas', ['ui', 'bl_carte'], 'Vos terres', n ? `${n} découverte${s(n)}` : 'Aucune pour l’instant', body);
}

export function renderBlanche(el) {
    const g = G.mapGame(),
        meet = meetCard(g),
        say = sayLine(g);
    blocks(
        el,
        [
            ['head', headCard(g)],
            ['board', board(g)],
            [
                'say',
                meet && !note
                    ? ''
                    : `<div class="pen-say bl-say${say.bad ? ' bad' : ''}" role="status">${say.icon ? ico(say.icon) : ''}<span>${say.t}</span></div>`,
            ],
            ['meet', meet],
            ['bag', bagRow(g)],
            [
                'hint',
                hint(
                    'Une expédition par jour. Revenir sur vos pas ne coûte rien, et ce qui reste dans le sac retourne à la grange. Les bornes donnent la distance de la merveille : les croix rouges montrent où elle peut être.',
                ),
            ],
            ['atlas', atlasCard(g)],
        ].map(b => [...b, 'bl-b']),
    );
}

// ---------------- le sac ----------------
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
            full = D.bag.length >= BLANCHE.bag;
        return [
            [
                'bag',
                `<div class="bl-foods">${Array.from({ length: BLANCHE.bag }, (_, i) => (D.bag[i] ? foodTile(D.bag[i], `data-act="bagDrop" data-i="${i}"`) : '<span class="bl-food none"></span>')).join('')}</div>`,
            ],
            ['kinds', `${filterChips('mapBag', opts, kind)}<p class="card-sub">${FOODS[kind].name} : ${FOODS[kind].text}.</p>`],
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
                    : empty('Aucune provision ne correspond.'),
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
                water: 'La rivière est trop profonde. Il y a un gué quelque part, ou quelqu’un avec une barque.',
                steps: `Il faut ${pas(r.need)} : mangez quelque chose ou rentrez.`,
                far: 'Avancez case par case, depuis le bord de la carte.',
            }[r.why],
            bad: true,
        };
    const o = r.obj;
    if (!o || r.again) return null;
    if (o.k === 'borne') return stone(c, land);
    if (o.k === 'coffre') return { t: `Un vieux coffre : ${fmt(r.coins)} pièces.`, icon: ['ui', 'bl_coffre'] };
    if (o.k === 'vue') return { t: `Du haut du belvédère, vous découvrez ${cases(r.saw)}.`, icon: ['ui', 'bl_vue'] };
    if (o.k === 'cueille')
        return {
            t: `Trouvé en chemin : ${r.qty} ${nameOf(o.id).toLowerCase()}${r.qty > 1 && !/s$|x$/.test(nameOf(o.id)) && !/ |bois|miel|résine|menthe|lavande|charbon/i.test(nameOf(o.id)) ? 's' : ''}.`,
            icon: ['item', o.id],
        };
    return null;
}

export function setupBlanche() {
    actions({
        mapStep: (el, d) => {
            const c = +d.c,
                { land } = G.mapGame(),
                r = G.mapStep(c, el);
            if (r.why === 'home') return void (note = null);
            note = tell(r, c, land);
            if (r.why) return void sfx('error');
            const o = !r.again && r.obj;
            sfx(o && o.k === 'coffre' ? 'coin' : o ? 'pop' : land.t[c] === 'W' || land.t[c] === 'G' || land.t[c] === 'S' ? 'splash' : 'click');
            if (o) burst(el, 'sparkle', 9);
            if (o && o.k === 'merveille') {
                buzz(40);
                emit('celebrate', {
                    icon: ['ui', 'bl_' + o.id],
                    title: WONDERS[o.id].name,
                    sub: `${WONDERS[o.id].text} Cette terre n’attend plus que son nom.`,
                    lines: [
                        [['ui', 'coin'], `${fmt(r.coins)} pièces`],
                        [['ui', 'star'], `${fmt(r.xp)} points d’expérience`],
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
            save();
        },
        mapEat: (el, d) => {
            const r = G.mapEat(+d.i);
            if (!r) return;
            note = {
                t:
                    r.k === 'plat'
                        ? `+${pas(r.steps)}, et les ${BLANCHE.easy} cases suivantes n’en demandent qu’un.`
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
        mapBack: () => {
            const r = G.mapBack();
            if (!r) return;
            note = {
                t: `De retour à la ferme${r.found ? `, avec ${r.found} découverte${s(r.found)}` : ''}.${r.left ? ` ${r.left} provision${s(r.left)} de nouveau à la grange.` : ''} On repart demain.`,
            };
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
