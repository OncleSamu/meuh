// Beuh : la porte d'entrée, l'en-tête, les onglets et les gestes. La ferme garde sa coque ; on la remplace tant qu'on est en bas.
import { state } from '../../core/state.js';
import { view } from '../../core/view.js';
import { on, emit, toast } from '../../core/bus.js';
import { fmt, fmtK } from '../../core/format.js';
import * as B from '../../systems/beuh.js';
import { BEUH, STRAINS } from '../../data/beuh.js';
import { byId, $$, patch, blocks, actions, QUIET } from '../dom.js';
import { ico } from '../icons.js';
import { btn, segmented, tabDot, lines } from '../kit.js';
import { setWorld, refresh, defineLive, defineLiveText, save } from '../app.js';
import { defineSheet, openSheet, closeSheet, closeAll } from '../sheets.js';
import { pushMoment, pump } from '../moments.js';
import { updateScene } from '../scene.js';
import { beuhScene } from './scene.js';
import { VIEWS, raidBar, strainBar, liveLeft, liveBar } from './views.js';

const TABS = [
    [
        'cave',
        'Cave',
        ['ui', 'bhPlantV2'],
        [
            ['plants', 'Plants', ['ui', 'bhPlantV1']],
            ['sechoir', 'Séchoir', ['ui', 'bhVerte']],
            ['caisses', 'Caisses', ['ui', 'bhCaisse']],
            ['planque', 'Planque', ['ui', 'bhPorte']],
        ],
    ],
    ['equipe', 'Équipe', ['villager', 'h8j3444760c84'], [['equipe', 'Équipe', null]]],
    [
        'labo',
        'Labo',
        ['ui', 'bhMelange'],
        [
            ['mix', 'Mélanges', ['ui', 'bhMelange']],
            ['carnet', 'Carnet', ['ui', 'book']],
        ],
    ],
    [
        'quartier',
        'Quartier',
        ['ui', 'bhTel'],
        [
            ['clients', 'Clients', ['ui', 'bhTel']],
            ['carte', 'Carte', ['ui', 'village']],
        ],
    ],
    [
        'affaires',
        'Affaires',
        ['ui', 'bhCash'],
        [
            ['facades', 'Façades', ['ui', 'shop']],
            ['pression', 'Pression', ['ui', 'bhGyro']],
        ],
    ],
];
const nav = { tab: 'cave', sub: { cave: 'plants', equipe: 'equipe', labo: 'mix', quartier: 'clients', affaires: 'facades' }, nego: 0 };
const path = () => `${nav.tab}/${nav.sub[nav.tab]}`;

function go(p) {
    const [tab, sub] = p.split('/');
    const was = path();
    nav.tab = tab;
    if (sub) nav.sub[tab] = sub;
    if (path() !== was) {
        emit('sfx', 'click');
        byId('view-beuh').scrollTop = 0;
    }
}

// ---------------- la coque ----------------
function render() {
    const S = state.beuh,
        T = B.beuhTodo(),
        hot = S.raid > 0 || S.heat >= 80;
    const cap = B.beuhCapNow(),
        used = B.beuhUsed();
    const p = Math.min(1, S.xp / B.beuhXpNeed());
    patch(
        byId('hud'),
        `<button class="lvl" data-act="open" data-sheet="bhRep" aria-label="Réputation ${S.rep}"><span class="lvl-star">${ico(['ui', 'star'])}<b${S.rep > 9 ? ' class="two"' : ''}>${S.rep}</b></span><span class="xp-bar"><i style="width:${(p * 100).toFixed(1)}%"></i><small>${B.beuhMaxed() ? 'Au sommet' : `${fmtK(S.xp)} / ${fmtK(B.beuhXpNeed())}`}</small></span></button>
        <button class="pill coins" data-act="bhGo" data-path="affaires/facades" aria-label="Liquide">${ico(['ui', 'bhCash'])}<b>${fmt(S.cash)}</b></button>
        <button class="pill barn${used >= cap ? ' full' : used >= cap * 0.85 ? ' near' : ''}" data-act="bhGo" data-path="cave/planque" aria-label="Planque">${ico(['ui', 'bhPorte'])}<b>${used}/${cap}</b></button>
        <button class="icon-btn menu-btn" data-act="open" data-sheet="bhMenu" aria-label="Menu">${ico(['ui', 'menu'])}</button>`,
    );
    const count = {
        cave: [T.plants + T.sechoir + T.caisses],
        labo: [T.labo],
        quartier: [0, T.clients],
        affaires: [T.affaires, hot ? 1 : 0],
        equipe: [T.equipe],
    };
    patch(
        byId('tabs'),
        TABS.map(
            ([id, name, icon]) =>
                `<button class="tab${nav.tab === id ? ' on' : ''}" data-act="bhGo" data-path="${id}" data-tab="${id}" aria-label="${name}"><span class="tab-ico">${ico(icon)}</span><span class="tab-name">${name}</span>${tabDot(...count[id])}</button>`,
        ).join(''),
    );
    // les caisses n'existent pas avant la première drogue qui n'est pas de l'herbe
    const subs = TABS.find(t => t[0] === nav.tab)[3].filter(([id]) => id !== 'caisses' || B.cratesOpen());
    const sdot = {
        plants: tabDot(T.plants),
        sechoir: tabDot(T.sechoir),
        caisses: tabDot(T.caisses),
        mix: tabDot(T.labo),
        clients: tabDot(0, T.clients),
        facades: tabDot(T.affaires),
        pression: tabDot(0, hot ? 1 : 0),
    };
    const sn = byId('subnav');
    sn.hidden = false;
    patch(
        sn,
        `<div class="subnav-row stack">${segmented(
            subs.map(([id, n, i]) => [id, n, i, sdot[id] || 0]),
            nav.sub[nav.tab],
            'bhSub',
        )}<button class="sub-help" data-act="open" data-sheet="bhGuide" aria-label="Aide">?</button></div>`,
    );
    $$('.view').forEach(v => {
        const mine = v.id === 'view-beuh';
        v.classList.toggle('on', mine);
        if (!mine && v.firstChild) {
            v.innerHTML = '';
            v._html = '';
        }
    });
    blocks(byId('view-beuh'), [['raid', raidBar()], ...VIEWS[path()](nav)]);
    const tb = byId('toolbar'),
        show = path() === 'cave/plants';
    tb.hidden = !show;
    document.body.classList.toggle('with-toolbar', show);
    if (show) patch(tb, strainBar());
}

const WORLD = { id: 'beuh', render, leave };

function enter() {
    closeAll();
    B.beuhTick(false);
    setWorld(WORLD);
    let s = byId('beuh-scene');
    if (!s) {
        s = document.createElement('div');
        s.id = 'beuh-scene';
        s.innerHTML = beuhScene();
        byId('scene').appendChild(s);
    }
    updateScene();
    passage();
    refresh();
}
function leave() {
    if (!view.world) return;
    closeAll();
    B.beuhTick(true);
    setWorld(null);
    updateScene();
    passage();
    setTimeout(pump, 400);
}
// un fondu, le temps de descendre l'échelle
function passage() {
    const app = byId('app');
    app.classList.remove('bh-pass');
    if (state.settings.calm) return;
    void app.offsetWidth;
    app.classList.add('bh-pass');
    setTimeout(() => app.classList.remove('bh-pass'), 520);
}
// la première fois, on demande l'âge ; ensuite on descend tout droit
export function openBeuh() {
    if (!B.beuhFound()) return;
    if (state.beuh.adult) enter();
    else openSheet('bhAge');
}

// chaque seconde, où que l'on soit
export function beuhWorldTick() {
    return B.beuhTick(view.world === 'beuh' && !document.hidden);
}

// ---------------- les tiroirs ----------------
defineSheet('bhAge', {
    title: 'Sous l’auberge',
    static: true,
    render: () =>
        `<div class="bh-age"><div class="bh-big">${ico(['ui', 'bhTrappe'], 'ico')}</div><p>En bas, on joue à <b>Beuh</b> : une cave, des plants et des clients peu recommandables. C’est une farce, avec de vraies drogues dedans, réservée aux adultes.</p><p class="card-sub">Votre ferme continue sans vous. Son argent et son stock ne descendent pas à la cave.</p></div>`,
    foot: () =>
        `<div class="row-btns">${btn('Refermer la trappe', { act: 'sheetClose' })}${btn('J’ai 18 ans, je descends', { act: 'bhAdult', kind: 'green' })}</div>`,
});
defineSheet('bhMenu', {
    title: 'Beuh',
    hub: true,
    render: () => {
        const tile = (name, sheet, icon, sub = '') =>
            `<button class="menu-tile" data-act="open" data-sheet="${sheet}" aria-label="${name}">${ico(icon, 'ico big')}<b>${name}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
        return `<div class="menu-tiles">${tile('Réputation', 'bhRep', ['ui', 'star'], `Niveau ${state.beuh.rep}`)}${tile('Chiffres', 'bhStats', ['ui', 'chart'])}${tile('Mode d’emploi', 'bhGuide', ['ui', 'info'])}${tile('Réglages', 'settings', ['ui', 'gear'], 'Communs avec Meuh')}</div>${btn('Remonter à l’auberge', { act: 'beuhUp', kind: 'gold', wide: true, icon: ['building', 'inn'] })}`;
    },
});
defineSheet('bhRep', {
    title: 'Réputation',
    render: () => {
        const S = state.beuh;
        return `<p class="card-sub">${B.beuhMaxed() ? 'Vous êtes au sommet.' : `Encore ${fmt(B.beuhXpNeed() - S.xp)} pour la réputation ${S.rep + 1}. Livrer, trier et inventer des mélanges fait parler de vous.`}</p><div class="list">${Array.from(
            { length: BEUH.maxRep },
            (_, i) => {
                const r = i + 1,
                    u = B.beuhUnlocks(r);
                return `<div class="card${r > S.rep ? ' bh-later' : ''}"><div class="bh-num">${r}</div><div class="card-main">${lines(u.length ? u.map(x => [x.icon, x.name]) : [[['ui', 'star'], 'Plus d’appels et de plus grosses demandes']])}</div>${r <= S.rep ? ico(['ui', 'check']) : ''}</div>`;
            },
        ).join('')}</div>`;
    },
});
defineSheet('bhStats', {
    title: 'Chiffres',
    render: () => {
        const s = state.beuh.stats;
        return lines([
            [['ui', 'bhPlantV2'], `${fmt(s.cut)} plants coupés`],
            [['ui', 'bhCaisse'], `${fmt(s.crates)} caisses commandées`],
            [['ui', 'bhVerte'], `${fmt(s.sold)} pochons vendus`],
            [['ui', 'bhCash'], `${fmt(s.earned)} gagnés en liquide`],
            [['ui', 'star'], `${fmt(s.best)} pour la plus belle livraison`],
            [['ui', 'bhTel'], `${fmt(s.nego)} négociations gagnées`],
            [['ui', 'bhMelange'], `${state.beuh.mixes.length} mélanges inventés`],
            [['ui', 'bhCoffre'], `${fmt(s.washed)} passés par vos façades`],
            [['ui', 'bhGyro'], `${fmt(s.raids)} descentes, ${fmt(s.seized)} pochons saisis`],
        ]);
    },
});
defineSheet('bhGuide', {
    title: 'Mode d’emploi',
    static: true,
    render: () =>
        lines([
            [
                ['ui', 'bhPlantV2'],
                '<b>Cave.</b> Touchez un pot vide pour planter, un plant pour l’arroser, un plant mûr pour le couper. Un plant qui a soif pousse beaucoup moins vite.',
            ],
            [['ui', 'bhVerte'], '<b>Séchoir.</b> Une récolte se vend une fois sèche. Elle rejoint alors la planque.'],
            [
                ['ui', 'bhCaisse'],
                '<b>Caisses.</b> À partir de la réputation 8, le reste arrive par caisses. Une table les trie, puis vous rangez. Plus une drogue est dure, plus elle rapporte et plus elle se remarque.',
            ],
            [
                ['ui', 'bhMelange'],
                '<b>Labo.</b> Un produit et jusqu’à trois ingrédients. Un ingrédient ajoute son effet et peut changer ceux d’avant : le même trio dans un autre ordre donne autre chose.',
            ],
            [
                ['ui', 'bhTel'],
                '<b>Clients.</b> Livrez au prix proposé, ou négociez. Après deux refus, le client raccroche. Chacun a un effet préféré, qui se découvre avec le temps.',
            ],
            [
                ['ui', 'bhGyro'],
                '<b>Pression.</b> Elle monte avec les plants mûrs, les livraisons et le liquide qui dépasse du coffre. À 100 %, vous avez 45 secondes avant la descente. Pendant une patrouille, mieux vaut attendre.',
            ],
            [
                ['building', 'lighthouse'],
                '<b>Quartiers.</b> Tenez toute la Gare pour ouvrir le Port. La Sardine y casse les prix de temps en temps : livrez quand même, ou elle reprend du terrain.',
            ],
            [['ui', 'bhCoffre'], '<b>Façades.</b> Déposez du liquide, reprenez de l’argent propre. Il paie l’équipe et les plus beaux locaux.'],
            [
                ['building', 'inn'],
                '<b>Quand vous remontez.</b> La cave pousse et les façades tournent, mais personne n’appelle et la police ne vient pas. L’équipe n’est pas payée pendant ce temps.',
            ],
        ]),
});

export function setupBeuh() {
    defineLiveText('bh', liveLeft);
    defineLive('bh', liveBar);
    on('beuhRaid', ({ lines: l }) =>
        pushMoment('notice', {
            icon: ['ui', 'bhGyro'],
            title: 'Descente !',
            text: l.length ? [`Bilan : ${l.map(x => x[1]).join(', ')}.`, 'Le reste était bien caché.'] : ['Ils ont retourné la cave et n’ont rien trouvé.'],
        }),
    );
    const act = fn => (el, d) => void fn(el, d);
    actions({
        beuhDown: () => {
            openBeuh();
            return QUIET;
        },
        bhAdult: () => {
            B.beuhAccept();
            closeSheet('bhAge');
            enter();
            save();
            return QUIET;
        },
        beuhUp: () => leave(),
        bhGo: (el, d) => {
            go(d.path);
        },
        bhSub: (el, d) => go(`${nav.tab}/${d.v}`),
        bhStrain: (el, d) => {
            const s = STRAINS[d.id];
            if (state.beuh.rep < s.rep) {
                emit('sfx', 'error');
                return toast(`${s.name} : s’ouvre à la réputation ${s.rep}`, ['ui', 'lock']);
            }
            B.beuhPickStrain(d.id);
            emit('sfx', 'click');
        },
        bhPot: (el, d) => {
            const p = state.beuh.pots[d.i];
            if (!p) B.beuhPlant(+d.i, el);
            else if (B.potReady(p)) B.beuhCut(+d.i, el);
            else B.beuhWater(+d.i, el);
        },
        bhPlantAll: act(el => B.beuhPlantAll(el)),
        bhWaterAll: act(() => B.beuhWaterAll()),
        bhCutAll: act(() => B.beuhCutAll()),
        bhBuyPot: act(el => B.beuhBuyPot(el)),
        bhUp: act((el, d) => B.beuhUpgrade(d.id, el)),
        bhDryAll: act(() => B.beuhDryAll()),
        bhDryGet: act(el => B.beuhCollectDry(el)),
        bhCrate: act((el, d) => B.crateOrder(d.id, el)),
        bhCrateGet: act(el => B.crateCollect(el)),
        bhBase: act((el, d) => B.draftBase(d.id)),
        bhAdd: act((el, d) => B.draftAdd(d.id)),
        bhDrop: act((el, d) => B.draftDrop(+d.i)),
        bhMix: act(el => B.beuhMix(state.beuh.draft.base, state.beuh.draft.ings, el)),
        bhMixGet: act(el => B.beuhCollectMix(el)),
        bhRedo: (el, d) => {
            const m = state.beuh.mixes.find(x => x.id === d.id);
            state.beuh.draft = { base: m.base, ings: [...m.ings] };
            go('labo/mix');
        },
        bhName: (el, d) => {
            B.beuhRenameMix(d.id, d.value);
            save();
            return QUIET;
        },
        bhNego: (el, d) => {
            nav.nego = +d.id;
            B.offerAsk(d.id, 3);
        },
        bhAsk: act((el, d) => B.offerAsk(d.id, +d.d)),
        bhPropose: act((el, d) => B.offerPropose(d.id, el)),
        bhGive: act((el, d) => B.offerDeliver(d.id, el)),
        bhDump: act((el, d) => B.beuhDump(d.id, el)),
        bhNo: act((el, d) => B.offerDrop(d.id)),
        bhFacade: act((el, d) => B.facadeBuy(d.id, el)),
        bhDeposit: act((el, d) => B.facadeDeposit(d.id, el)),
        bhCollect: act((el, d) => B.facadeCollect(d.id, el)),
        bhCashOut: act(el => B.cashOut(el)),
        bhBribe: act(el => B.beuhBribe(el)),
        bhHire: act((el, d) => B.crewHire(d.id, el)),
        bhCrew: act((el, d) => B.crewToggle(d.id)),
        bhDealer: act((el, d) => B.dealerPick(d.id)),
    });
}
