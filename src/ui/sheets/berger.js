// 1.255 : le tiroir des sorties du troupeau : composer sa troupe, instruire le chien, relire les lieux déjà passés.
import { state } from '../../core/state.js';
import { fmt } from '../../core/format.js';
import { BELLS, BERGER, DOG_RANKS, LESSONS, LESSON_MAX, LIEUX, TEMPERS, TEMPER_OF } from '../../data/berger.js';
import { ANIMALS } from '../../data/animals.js';
import * as G from '../../systems/index.js';
import { sfx } from '../../core/bus.js';
import { dogPose, fieldArt } from '../../art/berger.js';
import { actions, esc } from '../dom.js';
import { ico } from '../icons.js';
import { bar, btn, empty, pips, section, segmented } from '../kit.js';
import { listBar, matchQ, page, queryOf } from '../pager.js';
import { closeSheet, defineSheet, render, sheetOpts } from '../sheets.js';
import { ui } from '../app.js';
import { bodyOf } from '../views/animals.js';
import { openBergerGame } from '../bergergame.js';

const s = n => (n > 1 ? 's' : '');
const dog = () => esc(state.dog.name);

// la ligne des Prés : ce qu'on peut faire, ou ce qui manque
export function bergerRow() {
    if (!G.bergerOpen()) return null;
    const left = G.bergerLeft();
    const sub = !state.dog.owned
        ? 'Il faut un chien de ferme : il vous attend au marché'
        : G.bergerHerd().length < BERGER.min
          ? `Il faut ${BERGER.min} bêtes adultes et en forme`
          : !G.bergerData().n
            ? 'Menez vos bêtes au doigt, jusqu’au village'
            : left
              ? `${left} sortie${s(left)} bien payée${s(left)} aujourd’hui`
              : 'Encore une promenade, pour le plaisir';
    return `<button class="card brg-row" data-act="${state.dog.owned ? 'open' : 'go'}" ${state.dog.owned ? 'data-sheet="berger"' : 'data-path="market/shop#decos"'}><span class="card-art brg-rowart">${dogPose('run1')}</span><span class="card-main"><span class="card-title">Sortir le troupeau${state.dog.owned ? ` avec ${dog()}` : ''}</span><span class="card-sub">${sub}</span></span><b class="go">›</b></button>`;
}

const picked = () => {
    const can = new Set(G.bergerHerd().map(a => a.uid));
    ui.sel.berger = (ui.sel.berger || G.bergerPick()).filter(u => can.has(u)).slice(0, G.bergerMax());
    return ui.sel.berger;
};

function goTab() {
    const herd = G.bergerHerd();
    if (herd.length < BERGER.min) return [['no', empty(`Il faut au moins ${BERGER.min} bêtes adultes, en forme et au pré. Les poules, les canards et les moutons sortent aussi volontiers que les vaches.`)]];
    const pick = picked(),
        max = G.bergerMax();
    const team = pick.map(u => herd.find(a => a.uid === u));
    const seen = [...new Set(team.map(a => TEMPER_OF[a.type]))];
    const order = Object.keys(TEMPERS);
    const list = herd.slice().sort((a, b) => order.indexOf(TEMPER_OF[a.type]) - order.indexOf(TEMPER_OF[b.type]) || (a.type < b.type ? -1 : a.type > b.type ? 1 : 0));
    const cell = a =>
        `<button class="pick-cell brg-cell${pick.includes(a.uid) ? ' on' : ''}" data-act="bergerPick" data-u="${a.uid}" aria-pressed="${pick.includes(a.uid)}"><span class="pc-art">${bodyOf(a)}</span><b>${G.bellOf(a) ? ico(['ui', G.bellOf(a).id]) : ''}${esc(a.name)}</b><small>${G.temperOf(a).name}</small></button>`;
    const q = herd.length > 12 ? queryOf('berger') : '';
    const shown = page('berger', q ? list.filter(a => matchQ(q, a.name, ANIMALS[a.type].name, G.temperOf(a).name)) : list, 15, { foot: true });
    const left = G.bergerLeft();
    return [
        [
            'team',
            `<div class="brg-team"><div class="brg-slots" style="--n:${max}">${Array.from({ length: max }, (_, i) =>
                team[i] ? `<button class="brg-slot" data-act="bergerPick" data-u="${team[i].uid}" aria-label="Laisser ${esc(team[i].name)} au pré">${bodyOf(team[i])}</button>` : '<span class="brg-slot none"></span>',
            ).join('')}</div>
            <p class="card-sub center">${team.length ? `<b>${team.length} bête${s(team.length)}, valeur ${G.bergerWorth(team)}</b>${seen.length > 1 ? ` · troupeau mêlé, +${(seen.length - 1) * 10} %` : ''}` : 'Touchez les bêtes à emmener.'}</p>
            ${btn(team.length < BERGER.min ? `Encore ${BERGER.min - team.length} bête${s(BERGER.min - team.length)}` : 'Partir', { act: 'bergerGo', kind: 'green', wide: true, disabled: team.length < BERGER.min })}
            <p class="card-sub center">${left ? `${left} sortie${s(left)} bien payée${s(left)} aujourd’hui` : 'Les trois sorties bien payées sont faites. Les suivantes rapportent un cinquième.'}</p></div>`,
        ],
        ['temp', seen.length ? `<div class="brg-tempers">${seen.map(t => `<div><b>${TEMPERS[t].name}</b> <span>${TEMPERS[t].hint}</span></div>`).join('')}</div>` : ''],
        ['h', section('Le troupeau', `<small>${herd.length}</small>`)],
        ...(herd.length > 12 ? [['search', listBar('berger', { search: 'Nom, espèce, caractère' })]] : []),
        ['list', shown.items.length ? `${shown.top}<div class="pick-grid brg-grid">${shown.items.map(cell).join('')}</div>${shown.more}` : empty('Aucune bête ne correspond.')],
    ];
}

function dogTab() {
    const rank = G.bergerRank(),
        next = G.bergerNext(),
        base = DOG_RANKS[rank - 1],
        xp = G.bergerData().xp,
        pts = G.lessonPoints();
    const more = BERGER.more.find(r => r > rank);
    return [
        [
            'dog',
            `<div class="card brg-dogcard"><span class="card-art brg-dogpic">${dogPose('stand')}</span><span class="card-main"><span class="card-title">${dog()}</span><span class="card-sub">${G.bergerTitle()} · rang ${rank} sur ${DOG_RANKS.length}</span>${bar(next ? (xp - base) / (next - base) : 1)}<span class="card-sub">${next ? `Encore ${next - xp} point${s(next - xp)} avant le prochain rang` : 'Il sait tout du métier'}</span></span></div>`,
        ],
        ['l', section('Ses leçons', pts ? `<small>${pts} à donner</small>` : '')],
        [
            'less',
            Object.entries(LESSONS)
                .map(([id, L]) => {
                    const n = G.lessonLvl(id);
                    return `<div class="card brg-lesson"><div class="card-main"><div class="card-title">${L.name}${pips(n, LESSON_MAX)}</div><div class="card-sub">${L.desc}</div></div><div class="card-side">${n >= LESSON_MAX ? '<small>Appris</small>' : btn('Apprendre', { act: 'bergerLearn', data: { id }, size: 'sm', kind: pts ? 'gold' : '', disabled: !pts })}</div></div>`;
                })
                .join(''),
        ],
        ['say', `<p class="card-sub center">Chaque étoile et chaque bête ramenée lui apprennent le métier.${more ? ` Au rang ${more}, il mènera une bête de plus.` : ''}</p>`],
    ];
}

function bookTab() {
    const D = G.bergerData();
    const done = Object.keys(LIEUX).filter(k => D.lieux[k] !== undefined).length,
        n = Object.keys(LIEUX).length;
    return [
        [
            'sum',
            `<div class="lines"><div class="line">${ico(['ui', 'berger'])}<div>${D.n ? `${fmt(D.n)} sortie${s(D.n)}, record : <b>${fmt(D.best)} points</b>` : 'Aucune sortie pour l’instant'}</div></div>
            <div class="line">${ico(['ui', 'bellgold'])}<div>Une bête reçoit sa cloche de fer à la première sortie, de cuivre à la ${BELLS[1].n}e, d’or à la ${BELLS[2].n}e</div></div></div>`,
        ],
        ['h', section('Les lieux', `<small>${done < n ? `encore ${n - done} à découvrir` : 'tous découverts'}</small>`)],
        [
            'list',
            `<div class="brg-lieux">${Object.entries(LIEUX)
                .filter(([k]) => D.lieux[k] !== undefined)
                .map(
                    ([k, L]) =>
                        `<div class="card brg-lieu"><span class="brg-map sm">${fieldArt(G.bergerMap(k, 7), G.season().id)}</span><span class="card-main"><span class="card-title">${L.name}</span><span class="card-sub">Difficulté ${L.hard} sur 3</span></span><span class="brg-stars sm">${[1, 2, 3].map(i => `<span class="brg-star${i <= D.lieux[k] ? ' on' : ''}">${ico(['ui', 'star'])}</span>`).join('')}</span></div>`,
                )
                .join('')}</div>`,
        ],
    ];
}

defineSheet('berger', {
    title: 'Sortir le troupeau',
    render(o) {
        if (!G.bergerOpen() || !state.dog.owned) return empty('Il vous faut d’abord un chien de ferme : il s’adopte au marché, avec les décorations.');
        const tab = o.tab || 'go';
        const pts = G.lessonPoints();
        const body = tab === 'dog' ? dogTab() : tab === 'book' ? bookTab() : goTab();
        return [
            [
                'tabs',
                segmented(
                    [
                        ['go', 'Le départ'],
                        ['dog', dog(), null, pts ? '<span class="dot soft"></span>' : 0],
                        ['book', 'Le carnet'],
                    ],
                    tab,
                    'bergerTab',
                ),
            ],
            ...body,
        ];
    },
});

export function setupBerger() {
    actions({
        bergerTab: (el, d) => {
            sheetOpts('berger').tab = d.v;
            render();
        },
        bergerPick: (el, d) => {
            const p = picked();
            const i = p.indexOf(d.u);
            if (i >= 0) p.splice(i, 1);
            else if (p.length < G.bergerMax()) p.push(d.u);
            else {
                // plus de place : la nouvelle prend celle de la première choisie
                p.shift();
                p.push(d.u);
            }
            sfx('click');
            render();
        },
        bergerLearn: (el, d) => {
            if (G.learnLesson(d.id)) sfx('level');
            render();
        },
        bergerGo: () => {
            const p = [...picked()];
            closeSheet('berger');
            openBergerGame(p);
        },
    });
}
