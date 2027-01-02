// La carte blanche, suite : ce qui s'affiche autour du plateau (grotte, pari, missions, feu de camp)
// et les onglets de l'atlas (la carte du monde, le carnet, la malle).
import { fmt, s } from '../../core/format.js';
import { buzz, burst, emit, sfx, toast } from '../../core/bus.js';
import { BLANCHE, EVENTS, LANDS, REGIONS, WILD, WONDERS } from '../../data/blanche.js';
import { CARTE, DOORS, FINDS, GEAR, JOURNAL, JOURNAL_END, RELICS, SKYMAP, TALE_STEPS, TOURS, WORKS, WORLD } from '../../data/carte.js';
import { HERBS } from '../../data/herbier.js';
import { ITEMS } from '../../data/items.js';
import { VILLAGERS } from '../../data/village.js';
import { mapArt, landBoardArt, sceneArt } from '../../art/blanche.js';
import { relicArt, skyArt, worldArt } from '../../art/carte.js';
import * as G from '../../systems/index.js';
import { $$, actions, esc } from '../dom.js';
import { art, ico } from '../icons.js';
import { bar, btn, chip, costRow, empty, lines, navRow, pips, section, timer } from '../kit.js';
import { foldCard } from '../fold.js';
import { page } from '../pager.js';
import { anySheet, closeSheet, defineSheet, sheetOpts } from '../sheets.js';
import { save } from '../app.js';
import { cases, goods, low, pas, ranked, say, stepped, view } from './blanche.js';

const nameOf = id => ITEMS[id].name;
const fillN = (t, n) => t.replace('{n}', n);
const cap = t => t[0].toUpperCase() + t.slice(1);
const regionName = id => REGIONS.find(r => r.id === id).name;
const weather = () => G.mapSky();

// ---------------- autour du plateau ----------------
// avant de partir : jusqu'où mène le sac, le temps, le pari, les plantes de sortie
export function dayCard({ D, land }) {
    if (D.trip || !G.mapCanGo()) return '';
    const sky = weather(),
        bet = G.mapBet(),
        rare = G.herbsOut(land.region.id).filter(id => HERBS[id].when && !G.herbKnown(id)),
        n = G.bagSteps();
    return foldCard(
        'mapDay',
        ['ui', 'bl_pas'],
        'Aujourd’hui',
        `${pas(n)}${bet ? ` · pari : ${fillN(bet.t, bet.n)}` : ''}`,
        lines([
            [
                ['ui', 'bl_pas'],
                D.bag.length
                    ? `<b>${pas(n)}</b> avec ce sac, sans rien trouver en route.`
                    : `<b>${pas(n)}</b> le ventre vide. Remplissez le sac pour aller plus loin.`,
            ],
            [['ui', G.weather().icon], `<b>${G.weather().name}.</b> ${cap(sky.text)}.`],
            ...(bet ? [[['ui', 'coin'], `<b>Le pari d’Anselme :</b> ${fillN(bet.t, bet.n)} avant de rentrer.`]] : []),
            ...(rare.length ? [[['ui', 'bl_inconnu'], 'Une plante rare est de sortie, cachée quelque part sur cette terre.']] : []),
        ]),
    );
}
export function betLine({ D }) {
    const b = D.trip && G.mapBet();
    if (!b) return '';
    const n = G.betGot();
    return `<p class="bl-bet${n >= b.n ? ' ok' : ''}">${ico(['ui', n >= b.n ? 'check' : 'coin'])}<span>Pari : ${fillN(b.t, b.n)}</span><b>${n} sur ${b.n}</b></p>`;
}
export function weekCard({ D }) {
    if (D.trip) return '';
    const l = G.mapMissions(),
        ready = l.filter(m => m.ready).length,
        done = l.filter(m => m.done).length;
    return foldCard(
        'mapWeek',
        ['ui', 'bl_carte'],
        'Les missions de la semaine',
        done === 3 ? 'terminées' : `${done} sur 3`,
        `<div class="rneeds">${l
            .map(
                m =>
                    `<div class="rneed"><span class="rneed-art">${art('villager', m.vid)}</span><span class="row-main"><b>${fillN(m.t, m.n)}</b><small>${m.done ? `${VILLAGERS[m.vid].name} vous remercie.` : `« ${m.say} »`}</small>${m.done ? '' : bar(m.got / m.n)}</span>${
                        m.done
                            ? ico(['ui', 'check'])
                            : m.ready
                              ? btn('Réclamer', { act: 'missionTake', data: { i: m.i }, kind: 'gold', size: 'sm' })
                              : `<small>${m.got} sur ${m.n}</small>`
                    }</div>`,
            )
            .join('')}</div><p class="card-sub bl-note">Chacune rapporte des pièces et de l’amitié. Les trois ensemble donnent un morceau de relique.</p>`,
        ready > 0,
    );
}
// ce qui reste à trouver, et la terre de lundi
export function leftLines() {
    const { D, land } = G.mapGame(),
        n = G.mapLeft(),
        one = { coffre: 'coffre', borne: 'borne', histoire: 'histoire', vue: 'belvédère', cueille: 'trouvaille' },
        left = Object.keys(one).filter(k => n[k]),
        hint = G.pageHint(),
        next = G.nextRegion();
    return `${section('Encore caché ici')}${left.length ? `<div class="chips-row wrap">${left.map(k => chip(`${n[k]} ${one[k]}${s(n[k])}`, ['ui', 'bl_' + k])).join('')}</div>` : '<p class="card-sub">Plus rien. Vous avez fait le tour.</p>'}
        ${lines([
            [
                ['ui', 'bl_grotte'],
                D.seen.includes(G.caveAt(land))
                    ? 'La grotte est trouvée : on peut y descendre une fois par expédition.'
                    : 'Une grotte s’ouvre quelque part, souvent dans les hauteurs.',
            ],
            ...(hint ? [[['ui', 'bl_page'], `Une page du journal d’Odile : ${hint}.`]] : []),
            ...(D.home ? [] : [[['ui', 'bl_t_' + next.id], `Lundi prochain : ${low(next.name)}.`]]),
        ])}${btn('Lire la carte', { act: 'open', data: { sheet: 'mapLegend' }, wide: true, icon: ['ui', 'info'] })}`;
}
defineSheet('mapLegend', {
    title: 'Lire la carte',
    render() {
        const { land } = G.mapGame(),
            one = k =>
                `<div class="bl-tile">${landBoardArt({ t: [k], region: land.region, start: 0, goal: 0 }, 1, () => 'seen', { season: G.season().id })}</div>`,
            row = (pic, t, sub, side = '') =>
                `<div class="rneed"><span class="rneed-art">${pic}</span><span class="row-main"><b>${t}</b><small>${sub}</small></span>${side ? `<b>${side}</b>` : ''}</div>`;
        return `${section('Les terrains, pour vous aujourd’hui')}<div class="rneeds">${Object.keys(LANDS)
            .filter(k => land.t.includes(k))
            .map(k => {
                const c = G.landCost(k);
                return row(
                    one(k),
                    G.placeName(land, k),
                    c === LANDS[k].cost || k === 'W' ? (c ? '' : 'Il faut une barque, un pont ou un bon nageur.') : `${pas(LANDS[k].cost)} d’habitude`,
                    c ? pas(c) : '',
                );
            })
            .join('')}</div>${section('Les dessins')}<div class="rneeds">${[
            ['inconnu', 'Quelque chose', 'Il faut y entrer pour savoir quoi.'],
            ['trace', 'Une odeur', 'Votre chien sent quelque chose par là.'],
            ['borne', 'Une borne', 'Elle dit à combien de cases se trouve la merveille.'],
            ['vue', 'Un belvédère', 'On y découvre tout le voisinage.'],
            ['grotte', 'La grotte', `${CARTE.rooms} salles, du butin, et des plafonds fragiles.`],
            ['page', 'Une page de journal', 'Odile est passée par ici, il y a longtemps.'],
            ['fanion', 'Un fanion', 'Touchez une case lointaine pour en planter un.'],
        ]
            .map(([k, t, sub]) => row(mapArt(k), t, sub))
            .join('')}</div>`;
    },
});
// une case lointaine : ce qu'on en voit, le chemin, un fanion
defineSheet('mapCell', {
    title(o) {
        const { D, land } = G.mapGame();
        return D.peek.includes(+o.c) ? G.placeName(land, land.t[+o.c]) : 'Une case inconnue';
    },
    render(o) {
        const c = +o.c,
            { D } = G.mapGame();
        if (!D.trip) return '';
        const R = G.mapRoute(c),
            flag = (D.flags || []).includes(c),
            full = !flag && (D.flags || []).length >= CARTE.flags;
        return `<p class="card-sub">${
            R
                ? `À ${cases(R.path.length)} d’ici, par le chemin le plus facile. Vous vous arrêterez si quelque chose se passe en route.`
                : D.peek.includes(c)
                  ? 'Vous l’avez vue de loin, mais aucun chemin connu n’y mène encore.'
                  : 'Le papier est encore blanc par ici. Il faut s’en approcher, ou la voir de loin.'
        }</p><div class="actions wrap">${btn(flag ? 'Retirer le fanion' : 'Planter un fanion', { act: 'mapFlag', data: { c }, icon: ['ui', 'bl_fanion'], disabled: full })}${
            R ? btn(`Y aller : ${pas(R.cost)}`, { act: 'mapWalk', data: { c }, kind: 'green', icon: ['ui', 'bl_pas'], disabled: R.cost > D.trip.steps }) : ''
        }</div>${full ? `<p class="card-sub">Vos ${CARTE.flags} fanions sont déjà plantés.</p>` : ''}`;
    },
});
defineSheet('mapBridge', {
    title: 'Jeter un pont',
    render: o =>
        `<div class="bl-land">${mapArt('pont')}<div><b>Quelques planches et de bonnes pierres</b><p>La case ne demandera plus qu’un pas. Il n’y a de quoi faire qu’un pont par terre : choisissez bien l’endroit.</p></div></div>${costRow(G.costOf(G.bridgeCost).slice(1))}<div class="actions">${btn('Annuler', { act: 'sheetClose' })}${btn('Construire', { act: 'mapBridge', data: { c: o.c }, kind: 'green', disabled: !G.canPay(G.bridgeCost) })}</div>`,
});

// ---------------- la grotte ----------------
export function caveCard({ D }) {
    if (!G.caveHere()) return '';
    const C = D.trip.cave,
        face = `<div class="avatar sm thing">${mapArt('grotte')}</div>`;
    if (!C)
        return `<div class="card bl-meet"><div class="speech">${face}<div class="card-main"><div class="card-title">La grotte</div><p>${CARTE.rooms} salles se suivent dans le noir. On ressort quand on veut, avec son butin, sauf si le plafond en décide autrement.</p></div></div><div class="actions">${btn(`Descendre : ${pas(CARTE.cave)}`, { act: 'caveEnter', kind: 'green', disabled: D.trip.steps < CARTE.cave })}</div></div>`;
    const loot = `${C.part ? chip('des pièces', ['ui', 'coin']) : ''}${goods(C.items)}${C.relic ? chip('un morceau de relique', ['ui', 'bl_r_' + G.mapGame().land.region.id]) : ''}`;
    return `<div class="card bl-meet bl-cave"><div class="speech">${face}<div class="card-main"><div class="card-title">Salle ${C.room} sur ${CARTE.rooms}</div><p>${C.say || 'Trois galeries s’enfoncent dans la roche.'}</p></div></div><div class="bl-opts three">${C.doors
        .map((d, i) => `<button class="btn gold bl-opt" data-act="caveDoor" data-i="${i}"><span>${DOORS[d].name}</span><small>${DOORS[d].say}</small></button>`)
        .join(
            '',
        )}</div><div class="bl-loot"><div class="chips-row wrap">${loot || '<small>Les poches vides, pour l’instant.</small>'}</div>${btn('Ressortir', { act: 'caveLeave', size: 'sm' })}</div></div>`;
}
function caveOut(r, t, el) {
    const l = `${r.coins ? chip(`+${fmt(r.coins)}`, ['ui', 'coin']) : ''}${goods(r.items)}`;
    say({ t, icon: ['ui', 'bl_grotte'], chips: l });
    if (l && el) burst(el, 'sparkle', 9);
    relicGot(r.relic);
}
function relicGot(r) {
    if (!r) return;
    const R = RELICS[r.region];
    emit('celebrate', {
        icon: ['ui', 'bl_r_' + r.region],
        title: r.whole ? R.name : 'Un morceau de relique',
        sub: r.whole ? R.text : `${R.name} : ${r.n} morceau${r.n > 1 ? 'x' : ''} sur ${CARTE.shards}. Le reste dort dans la même contrée.`,
        lines: r.whole
            ? [
                  [['ui', 'bl_r_' + r.region], 'À poser dans le champ, parmi vos décorations'],
                  [['ui', 'star'], 'Un point d’explorateur'],
              ]
            : [[['ui', 'bl_page'], 'Rangé dans le carnet de l’atlas']],
    });
}

// ---------------- le feu de camp ----------------
export const campBtn = ({ D }) =>
    D.trip.camped || D.trip.cave
        ? ''
        : `<div class="bl-acts one">${btn('Camper', { act: 'open', data: { sheet: 'mapCamp' }, size: 'sm', icon: ['ui', 'bl_feu'] })}</div>`;
defineSheet('mapCamp', {
    title: 'Le feu de camp',
    render() {
        const { D, land } = G.mapGame();
        if (!D.trip) return '';
        const ok = G.campCan(),
            foods = [...new Set(D.trip.bag)],
            comp = D.trip.comp,
            row = (icon, t, sub, b) =>
                `<div class="rneed"><span class="rneed-art">${icon}</span><span class="row-main"><b>${t}</b><small>${sub}</small></span>${b}</div>`;
        return `<div class="bl-scene">${sceneArt('feu', land.region.id, { season: G.season().id, night: true })}</div><p class="card-sub">Une fois par expédition, avec ${CARTE.camp} bois de la grange. Comment passer la soirée ?</p><div class="rneeds">${row(
            mapArt('feu'),
            'Cuisiner',
            `La provision rend ${pas(CARTE.cook)} de plus. ${foods.length ? '' : 'Votre sac est vide.'}`,
            foods.length
                ? `<span class="bl-cook">${foods.map(id => `<button class="bl-food" data-act="campDo" data-how="cuisiner" data-id="${id}"${ok ? '' : ' disabled'} aria-label="Cuisiner : ${nameOf(id)}"><span class="bl-food-art">${art('item', id)}</span><b>+${G.foodSteps(id) + CARTE.cook}</b></button>`).join('')}</span>`
                : '',
        )}${row(mapArt('vue'), 'Veiller', `On voit à ${CARTE.watch} cases à la ronde`, btn('Veiller', { act: 'campDo', data: { how: 'veiller' }, kind: 'green', size: 'sm', disabled: !ok }))}${row(
            art('villager', G.meLook()),
            'Raconter',
            `${pas(CARTE.talk)} de rendus${comp ? `, et ${esc(comp.name || low(comp.sort))} vous connaît mieux` : ''}`,
            btn('Raconter', { act: 'campDo', data: { how: 'raconter' }, kind: 'green', size: 'sm', disabled: !ok }),
        )}</div>${ok ? '' : `<p class="card-sub">Il manque du bois : ${CARTE.camp} en tout.</p>`}`;
    },
});

// ---------------- l'atlas : la carte du monde ----------------
export function worldTab() {
    const part = Object.fromEntries(REGIONS.map(r => [r.id, G.regionPart(r)])),
        here = G.mapGame().land.region.id,
        next = G.nextRegion().id,
        all = Object.values(part).reduce((a, b) => a + b, 0) / REGIONS.length;
    return `<div class="bl-world">${worldArt(part, here, next)}${REGIONS.map(r => {
        const [x, y, rx, ry] = WORLD.at[r.id];
        return `<button style="left:${((x - rx) / WORLD.w) * 100}%;top:${((y - ry) / WORLD.h) * 100}%;width:${((2 * rx) / WORLD.w) * 100}%;height:${((2 * ry + 12) / WORLD.h) * 100}%" data-act="open" data-sheet="mapRegion" data-r="${r.id}" aria-label="${r.name}, ${Math.round(part[r.id] * 100)} % connue"><span>${r.name}${part[r.id] === 1 ? ico(['ui', 'check']) : ''}</span></button>`;
    }).join('')}</div><p class="card-sub bl-note center">Le monde est connu à ${Math.floor(all * 100)} %. Touchez une contrée pour ouvrir sa double page.</p>`;
}

// ---------------- l'atlas : le carnet ----------------
export function carnetTab() {
    const M = G.more(),
        st = M.stats,
        lived = G.talesLived(),
        step = G.taleStep(),
        ready = step && lived >= step.at;
    return [
        [
            'relics',
            `${section('Les reliques', `<small>${G.relicsDone()} sur ${REGIONS.length}</small>`)}<div class="bl-relics">${REGIONS.map(r => {
                const n = G.relicParts(r.id);
                return `<button class="bl-relic${n ? '' : ' none'}" data-act="open" data-sheet="mapRelic" data-r="${r.id}" aria-label="${n ? RELICS[r.id].name : `Une relique à trouver, ${low(r.name)}`}">${relicArt(r.id, n)}${pips(n, CARTE.shards)}</button>`;
            }).join('')}</div>`,
        ],
        [
            'pages',
            `${section('Le carnet')}${navRow('Le journal d’Odile', 'open', { sheet: 'mapJournal' }, ['ui', 'bl_page'], '›', `${M.pages.length} page${s(M.pages.length)} sur ${REGIONS.length}`)}${navRow('Les histoires vécues', 'open', { sheet: 'mapTales' }, ['ui', 'bl_histoire'], ready ? '<span class="dot soft"></span>' : '›', `${lived} sur ${EVENTS.length}`)}${navRow('Les ciels du soir', 'open', { sheet: 'mapSkies' }, ['ui', 'bl_feu'], '›', `${M.sky.length} sur ${REGIONS.length}, à voir depuis un feu de camp`)}${navRow('Envoyer une carte postale', 'open', { sheet: 'mapPost' }, ['ui', 'heart'], '›', G.postCan() ? 'Une par jour, à qui vous voulez' : 'La prochaine demain')}`,
        ],
        [
            'stats',
            `${section('Vos records')}${lines([
                [['ui', 'bl_pas'], `<b>${fmt(st.trips || 0)}</b> expédition${s(st.trips || 0)}, ${fmt(st.cases || 0)} cases peintes`],
                [['ui', 'bl_carte'], `La plus belle journée : <b>${cases(st.best || 0)}</b>`],
                [['ui', 'bl_coffre'], `${fmt(st.coffre || 0)} coffre${s(st.coffre || 0)}, ${fmt(st.rooms || 0)} salle${s(st.rooms || 0)} de grotte`],
                [
                    ['ui', 'bl_feu'],
                    `${fmt(st.feux || 0)} feu${(st.feux || 0) > 1 ? 'x' : ''} de camp, ${fmt(st.herbs || 0)} plante${s(st.herbs || 0)} cueillie${s(st.herbs || 0)}`,
                ],
            ])}`,
        ],
    ];
}
defineSheet('mapRelic', {
    title: o => (G.relicParts(o.r) ? RELICS[o.r].name : 'Une relique à trouver'),
    render(o) {
        const n = G.relicParts(o.r);
        return `<div class="bl-bigrelic">${relicArt(o.r, n)}</div><p class="bl-legend center">${n === CARTE.shards ? RELICS[o.r].text : n ? `${n} morceau${n > 1 ? 'x' : ''} sur ${CARTE.shards}.` : ''} ${n < CARTE.shards ? `Cherchez dans la grotte, là où la carte dit « ${regionName(o.r)} ».` : ''}</p>`;
    },
});
defineSheet('mapJournal', {
    title: 'Le journal d’Odile',
    render(o) {
        const P = G.more().pages;
        if (!P.length) return empty('Une page est cachée dans chaque contrée. Les trois étoiles de la terre du moment disent où chercher.');
        const cur = P.includes(o.r) ? o.r : P[P.length - 1],
            i = P.indexOf(cur),
            end = P.length === REGIONS.length;
        return `<div class="bl-page">${ico(['ui', 'bl_t_' + cur], 'ico big')}<b>${regionName(cur)}</b><p>${JOURNAL[cur]}</p></div><nav class="bl-turn">${btn('‹ Avant', { act: 'open', data: { sheet: 'mapJournal', r: P[i - 1] }, size: 'sm', disabled: !i })}<small>${i + 1} sur ${P.length}</small>${btn('Après ›', { act: 'open', data: { sheet: 'mapJournal', r: P[i + 1] }, size: 'sm', disabled: i === P.length - 1 })}</nav><p class="card-sub bl-note">${
            end
                ? `${JOURNAL_END} Vous partez avec ${pas(CARTE.pages)} de plus.`
                : `Encore ${REGIONS.length - P.length} à trouver. Le journal complet donne ${pas(CARTE.pages)} de plus au départ, partout.`
        }</p>`;
    },
});
// les choix déjà faits d'abord, puis ce qui reste à tenter
const tried = (e, m) => {
    const did = e.opts.filter((o, k) => m & (1 << k)),
        n = e.opts.length - did.length;
    return `${did.map(o => o.t).join(' · ')}${n ? ` · ${n > 1 ? `${n} autres choix` : 'un autre choix'} à tenter` : ''}`;
};
defineSheet('mapTales', {
    title: 'Les histoires vécues',
    render() {
        const T = G.more().tales,
            l = EVENTS.filter(e => T[e.id]),
            step = G.taleStep(),
            pg = page('mapTales', l, 12, { foot: true });
        return `${
            step
                ? `<div class="card"><div class="card-main"><div class="card-title">${l.length} histoire${s(l.length)} sur ${EVENTS.length}</div>${bar(l.length / step.at)}<div class="card-sub">À ${step.at} histoires, une belle récompense.</div></div>${btn('Réclamer', { act: 'taleStep', kind: 'gold', size: 'sm', disabled: l.length < step.at })}</div>`
                : `<p class="card-sub">Les ${TALE_STEPS[TALE_STEPS.length - 1].at} histoires de la carte n’ont plus de secret pour vous.</p>`
        }${l.length ? '' : empty('Les histoires arrivent en chemin : entrez dans une case marquée d’un point d’interrogation.')}${pg.top}<div class="rneeds">${pg.items
            .map(
                e =>
                    `<div class="rneed"><span class="rneed-art">${art(e.icon[0], e.icon[1])}</span><span class="row-main"><b>${e.title}</b><small>${tried(e, T[e.id])}</small></span></div>`,
            )
            .join('')}</div>${pg.more}`;
    },
});
defineSheet('mapSkies', {
    title: 'Les ciels du soir',
    render() {
        const S = G.more().sky;
        return `<p class="card-sub">Chaque contrée a sa constellation. On la reconnaît au premier feu de camp.</p><div class="bl-skies">${REGIONS.map(r => `<figure>${skyArt(r.id, S.includes(r.id))}<figcaption><b>${S.includes(r.id) ? SKYMAP[r.id].name : 'Un ciel à voir'}</b><small>${r.name}</small></figcaption></figure>`).join('')}</div>`;
    },
});
defineSheet('mapPost', {
    title: 'Une carte postale',
    render() {
        const lands = G.mapLands();
        if (!lands.length) return empty('Il faut d’abord avoir découvert une terre. Personne n’envoie une carte blanche.');
        const l = lands[0],
            ok = G.postCan(),
            posts = G.more().posts,
            pg = page('mapPost', G.potFriends(), 12, { foot: true });
        return `<div class="bl-postcard"><div class="bl-frame">${view(l.id)}</div><p>Bons baisers de « ${esc(l.name || WONDERS[l.id].name)} ».</p></div><p class="card-sub">${ok ? 'Une carte par jour. Elle fait toujours plaisir.' : 'La carte du jour est partie. Le facteur repasse demain.'}</p>${pg.top}<div class="rneeds">${pg.items
            .map(
                vid =>
                    `<div class="rneed"><span class="rneed-art">${art('villager', vid)}</span><span class="row-main"><b>${VILLAGERS[vid].name}</b><small>${posts[vid] ? `${posts[vid]} carte${s(posts[vid])} sur sa cheminée` : 'N’en a jamais reçu'}</small></span>${btn('Envoyer', { act: 'postSend', data: { vid }, kind: 'green', size: 'sm', disabled: !ok })}</div>`,
            )
            .join('')}</div>${pg.more}`;
    },
});

// ---------------- l'atlas : la malle et les tournées ----------------
export function malleTab() {
    const tours = G.tourList(),
        max = G.tourMax(),
        free = G.tourFree();
    return [
        [
            'gear',
            `${section('L’équipement')}<div class="rneeds">${Object.keys(GEAR)
                .map(id => {
                    const l = G.gearLvl(id),
                        c = G.gearCost(id),
                        E = GEAR[id];
                    return `<div class="rneed"><span class="rneed-art">${art('ui', 'bl_g_' + id)}</span><span class="row-main"><b>${E.name}</b>${pips(l, 3)}<small>${l ? `${cap(E.fx[l - 1])}.` : ''}${c ? ` ${l ? 'Ensuite' : 'Au premier niveau'} : ${E.fx[l]}.` : ''}</small>${c ? costRow(G.costOf(c)) : ''}</span>${c ? btn(l ? 'Améliorer' : 'Fabriquer', { act: 'gearBuy', data: { id }, kind: 'green', size: 'sm', disabled: !G.canPay(c) }) : ico(['ui', 'check'])}</div>`;
                })
                .join('')}</div>`,
        ],
        [
            'tours',
            `${section('Les tournées', max ? `<small>${tours.length} sur ${max}</small>` : '')}${
                max
                    ? `<div class="rneeds">${tours
                          .map(
                              t =>
                                  `<div class="rneed"><span class="rneed-art">${mapArt(t.id)}</span><span class="row-main"><b>${WILD[t.id].name}</b><small>${regionName(WILD[t.id].in)}${t.back ? ' · de retour' : ''}</small></span>${t.back ? btn('Accueillir', { act: 'tourTake', data: { i: t.i }, kind: 'gold', size: 'sm' }) : timer(t.until)}</div>`,
                          )
                          .join('')}${free
                          .map(
                              id =>
                                  `<div class="rneed"><span class="rneed-art">${mapArt(id)}</span><span class="row-main"><b>${WILD[id].name}</b><small>${regionName(WILD[id].in)}</small></span>${btn('Envoyer', { act: 'open', data: { sheet: 'mapTour', id }, kind: 'green', size: 'sm', disabled: tours.length >= max })}</div>`,
                          )
                          .join(
                              '',
                          )}</div><p class="card-sub bl-note">Une bête apprivoisée retourne chez elle et rapporte ce qu’elle y trouve.${max < 3 ? ` À ${CARTE.tourMax[max]} bêtes, une tournée de plus à la fois.` : ''}</p>`
                    : empty('Apprivoisez une bête sauvage en expédition : elle pourra faire des tournées dans sa contrée.')
            }`,
        ],
    ];
}
defineSheet('mapTour', {
    title: o => WILD[o.id].name,
    render: o =>
        `<div class="bl-land">${mapArt(o.id)}<div><b>${regionName(WILD[o.id].in)}</b><p>Plus le voyage est long, plus le retour est chargé.</p></div></div><div class="rneeds">${TOURS.map(
            t =>
                `<div class="rneed"><span class="row-main"><b>${t.name}</b><small>${t.h} heures · ${t.rolls} trouvailles${t.herb ? ' et un brin d’une plante connue' : ''}</small></span>${btn('Envoyer', { act: 'tourGo', data: { id: o.id, kind: t.id }, kind: 'green', size: 'sm' })}</div>`,
        ).join('')}</div>`,
});

// ---------------- une terre de l'atlas : y retourner, l'aménager ----------------
export function pageMore(i, p) {
    const week = G.mapIsWeek(i),
        { D } = G.mapGame(),
        can = !week && !D.home && G.mapCanGo();
    return `<div class="actions wrap bl-do">${btn('Revoir le voyage', { act: 'mapReplay', data: { i }, size: 'sm' })}${btn('Renommer', { act: 'open', data: { sheet: 'mapRename', i }, size: 'sm' })}</div>${
        week
            ? ''
            : `${btn('Y retourner', { act: 'mapReturn', data: { i }, kind: 'green', wide: true, icon: ['ui', 'bl_pas'], disabled: !can })}<p class="card-sub bl-note center">${can ? 'C’est l’expédition du jour. La terre de la semaine vous attend.' : 'Une expédition par jour : revenez demain.'}</p>`
    }${section('Aménager cette terre')}<div class="rneeds">${Object.keys(WORKS)
        .map(id => {
            const has = G.workHas(p, id),
                c = G.landWorkCost(id);
            return `<div class="rneed"><span class="rneed-art">${art('ui', 'bl_w_' + id)}</span><span class="row-main"><b>${WORKS[id].name}</b><small>${cap(WORKS[id].text)}</small>${has ? '' : costRow(G.costOf(c))}</span>${has ? ico(['ui', 'check']) : btn('Construire', { act: 'workBuild', data: { i, id }, kind: 'green', size: 'sm', disabled: !G.canPay(c) })}</div>`;
        })
        .join('')}</div>`;
}
defineSheet('mapRename', {
    title: 'Renommer cette terre',
    render(o) {
        const l = G.mapLands()[+o.i];
        return `<div class="rename big"><input type="text" maxlength="${BLANCHE.nameMax}" id="map-rename" value="${esc(l.name || '')}" aria-label="Nom de la terre">${btn('Renommer', { act: 'mapRename', data: { i: o.i }, kind: 'gold' })}</div>`;
    },
});

export function pageRead(r) {
    buzz(30);
    emit('celebrate', {
        icon: ['ui', 'bl_page'],
        title: 'Une page du journal d’Odile',
        sub: JOURNAL[r.region],
        lines: r.end
            ? [[['ui', 'bl_pas'], `Le journal est complet : ${pas(CARTE.pages)} de plus au départ, partout`]]
            : [[['ui', 'bl_page'], `Page ${r.n} sur ${REGIONS.length}, rangée dans le carnet`]],
    });
}

// revoir le voyage : la carte se repeint case après case
let replay = null;
function playBack(el, i) {
    clearInterval(replay);
    const p = G.mapPage(i),
        box = $$('.bl-mini').pop();
    if (!p || !box) return;
    const step = Math.max(1, Math.ceil(p.seen.length / 32)),
        draw = n => {
            const set = new Set(p.seen.slice(0, n));
            box.innerHTML = landBoardArt(p.land, BLANCHE.N, c => (set.has(c) ? 'seen' : ''), { season: G.season().id });
        };
    if (document.documentElement.classList.contains('calm')) return draw(p.seen.length);
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    let n = 1;
    draw(n);
    replay = setInterval(() => {
        n += step;
        if (!box.isConnected) return clearInterval(replay);
        draw(n);
        if (n >= p.seen.length) clearInterval(replay);
    }, 110);
}

export function setupCarte() {
    actions({
        mapFlag: (el, d) => {
            if (!G.mapFlag(+d.c)) return void sfx('error');
            closeSheet('mapCell');
            sfx('pop');
            save();
        },
        mapWalk: (el, d) => {
            const was = G.mapRank().i;
            closeSheet('mapCell');
            const w = G.mapWalk(+d.c);
            if (w && w.r) stepped(w.r, w.c, null, was);
        },
        mapBridge: (el, d) => {
            if (!G.bridgeBuild(+d.c)) return void sfx('error');
            closeSheet('mapBridge');
            say({ t: 'Le pont tient bon. Touchez la case pour traverser.', icon: ['ui', 'bl_pont'] });
            sfx('level');
            save();
        },
        caveEnter: () => {
            const r = G.caveEnter();
            if (!r) return;
            say(null);
            sfx('pop');
            save();
        },
        caveDoor: (el, d) => {
            const was = G.mapRank().i,
                r = G.caveDoor(+d.i, el);
            if (!r) return;
            let t = FINDS[r.what];
            if (r.item) t += ` ${r.item[1]} ${nameOf(r.item[0]).toLowerCase()}.`;
            if (r.steps) t += ` ${pas(r.steps)} de rendus.`;
            if (r.what === 'eboulis') {
                buzz(60);
                caveOut(r, `${t} ${r.lost ? 'Une partie du butin reste dessous.' : 'La corde vous ramène avec tout le butin.'}`);
                sfx('error');
            } else if (r.end) {
                caveOut(r, 'La salle du fond, et son vieux coffre. Vous remontez au jour, les poches pleines.', el);
                sfx('level');
            } else {
                G.mapGame().D.trip.cave.say = t;
                sfx(r.what === 'rien' ? 'click' : 'pop');
            }
            ranked(was);
            save();
        },
        caveLeave: el => {
            const was = G.mapRank().i,
                r = G.caveLeave(el);
            if (!r) return;
            caveOut(r, 'Retour à l’air libre.', el);
            ranked(was);
            sfx('coin');
            save();
        },
        campDo: (el, d) => {
            const r = G.campDo(d.how, d.id),
                { D, land } = G.mapGame();
            if (!r) return void sfx('error');
            closeSheet('mapCamp');
            const t =
                r.how === 'cuisiner'
                    ? `${nameOf(r.id)}, réchauffé sur la braise : ${pas(r.steps)}.`
                    : r.how === 'veiller'
                      ? r.saw
                          ? `La nuit est claire. Au loin, vous devinez ${cases(r.saw)} de plus.`
                          : 'La nuit est claire, mais vous connaissez déjà tout ce qu’on voit d’ici.'
                      : `Les histoires réchauffent autant que le feu : ${pas(r.steps)} de rendus.`;
            say({ t, icon: ['ui', 'bl_feu'] });
            if (r.sky)
                emit('celebrate', {
                    icon: ['ui', 'bl_feu'],
                    scene: skyArt(r.sky),
                    title: SKYMAP[r.sky].name,
                    sub: `Le ciel du soir, ${low(land.region.name)}. Vous recopiez ses étoiles dans le carnet.`,
                    lines: [[['ui', 'bl_page'], `${G.more().sky.length} ciel${s(G.more().sky.length)} sur ${REGIONS.length}`]],
                });
            if (r.bond) toast(`${esc(D.trip.comp.name || D.trip.comp.sort)} vous connaît mieux : un pas de plus au départ.`, ['ui', 'heart']);
            sfx('feed');
            save();
        },
        missionTake: (el, d) => {
            const r = G.missionTake(+d.i, el);
            if (!r) return;
            toast(`${VILLAGERS[r.vid].name} vous remercie : ${fmt(r.coins)} pièces et un peu d’amitié.`, ['villager', r.vid]);
            if (r.nuggets) toast('Les trois missions sont faites : 3 pépites d’or.', ['item', 'nugget']);
            relicGot(r.relic);
            burst(el, 'sparkle', 9);
            sfx('coin');
            save();
        },
        taleStep: el => {
            const r = G.taleStepTake(el);
            if (!r) return;
            burst(el, 'sparkle', 12);
            sfx('level');
            save();
        },
        postSend: (el, d) => {
            if (!G.postSend(d.vid)) return void sfx('error');
            toast(`La carte est partie. ${VILLAGERS[d.vid].name} va l’accrocher quelque part.`, ['villager', d.vid]);
            burst(el, 'sparkle', 7);
            sfx('pop');
            save();
        },
        gearBuy: (el, d) => {
            const l = G.gearBuy(d.id);
            if (!l) return void sfx('error');
            toast(`${GEAR[d.id].name} : ${GEAR[d.id].fx[l - 1]}.`, ['ui', 'bl_g_' + d.id]);
            burst(el, 'sparkle', 9);
            sfx('level');
            save();
        },
        tourGo: (el, d) => {
            if (!G.tourGo(d.id, d.kind)) return void sfx('error');
            closeSheet('mapTour');
            toast(`${WILD[d.id].name} s’en va sans se retourner. Presque.`, ['ui', 'bl_' + d.id]);
            sfx('pop');
            save();
        },
        tourTake: (el, d) => {
            const r = G.tourTake(+d.i);
            if (!r) return;
            emit('celebrate', {
                icon: ['ui', 'bl_' + r.id],
                title: `${WILD[r.id].name} est de retour`,
                sub: 'De la boue jusqu’aux oreilles, et pas les mains vides.',
                lines: [
                    ...Object.entries(r.items).map(([id, q]) => [['item', id], `${q} ${nameOf(id).toLowerCase()}`]),
                    ...(r.herb ? [[['ui', 'bl_h_' + r.herb], `Un brin séché : ${HERBS[r.herb].name}`]] : []),
                ],
            });
            sfx('level');
            save();
        },
        mapStay: () => {
            G.mapStay();
            say(null);
            sfx('click');
            save();
        },
        mapReturn: (el, d) => {
            if (!G.mapReturn(+d.i)) return void sfx('error');
            while (anySheet()) closeSheet();
            say(null);
            sfx('pop');
            save();
        },
        mapReplay: (el, d) => playBack(el, +d.i),
        mapRename: (el, d) => {
            const input = document.getElementById('map-rename');
            if (!sheetOpts('mapRename') || !G.renameLand(+d.i, input ? input.value : '')) return;
            input.blur();
            closeSheet('mapRename');
            sfx('level');
            save();
        },
        workBuild: (el, d) => {
            if (!G.workBuild(+d.i, d.id)) return void sfx('error');
            burst(el, 'sparkle', 12);
            toast(`${WORKS[d.id].name} : ${WORKS[d.id].text}.`, ['ui', 'bl_w_' + d.id]);
            sfx('level');
            save();
        },
    });
}
