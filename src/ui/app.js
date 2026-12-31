// La coque de l'application : en-tête, onglets, volets, barre d'outils, rafraîchissement et sauvegarde.
import { frenchSpaces } from './typo.js';
import { state, writeSave, getStore, getLastSavedJson, BACKUP_KEY } from '../core/state.js';
import { now } from '../core/clock.js';
import { view, setView } from '../core/view.js';
import { fmt, fmtK, formatDuration } from '../core/format.js';
import { on, emit } from '../core/bus.js';
import { ANIMALS } from '../data/animals.js';
import { MACHINES } from '../data/machines.js';
import { NATURE } from '../data/nature.js';
import { ORCHARD } from '../data/farm.js';
import { ISLAND } from '../data/island.js';
import { GENETICS } from '../data/genetics.js';
import { ABBEY } from '../data/abbey.js';
import { PAT_LVL } from '../data/patisserie.js';
import { EPICERIE_LVL } from '../data/epicerie.js';
import { CONF_LVL } from '../data/confiserie.js';
import { PERFUME_LVL } from '../data/perfume.js';
import { PRESTIGE_BOX_LVL } from '../data/maison.js';
import { FROMAGE_LVL } from '../data/fromagerie.js';
import { CAVE_LVL } from '../data/cave.js';
import { HARAS_LVL } from '../data/haras.js';
import { CAMPING } from '../data/camping.js';
import { COMICE, FAIR } from '../data/elevage.js';
import { NMARKET } from '../data/commerce.js';
import { DOMAINE_LVL } from '../data/domaine.js';
import { MAX_LEVEL } from '../data/progress.js';
import { DOMWINE_LVL } from '../data/domwine.js';
import { cheminLa, estHors, lieuLa, maFerme } from '../core/ferme.js';
import * as G from '../systems/index.js';
import { $$, byId, patch, setupActions, afterAction, actions, QUIET } from './dom.js';
import { ico, parts } from './icons.js';
import { segmented, dot, tabDot } from './kit.js';
import { render as renderSheets, openSheet, anySheet, closeSheet, topSheet } from './sheets.js';
import { momentShown, closeMoment, dismissMoment } from './moments.js';
import { syncMoney } from './fx.js';
import { FAMILY } from '../data/family.js';
import { todoList, todoCounts } from './todo.js';

// ---------------- l'état de l'interface (jamais sauvegardé, sauf l'onglet) ----------------
export const ui = {
    tab: 'farm',
    sub: { farm: 'field', animals: 'pasture', machines: 'workshop', village: 'orders', market: 'shop' },
    sel: {}, // sélections des vues : commande choisie, chantier, carte…
    todo: [],
    counts: {},
};

export const TABS = [
    {
        id: 'farm',
        name: 'Ferme',
        icon: ['item', 'wheat'],
        subs: [
            ['field', 'Champ', ['ui', 'basket']],
            ['orchard', 'Verger', ['item', 'apple'], () => (state.orchard && state.orchard.slots.some(x => x.open) ? 1 : ORCHARD.lvl)],
            ['nature', 'Nature', ['item', 'wood'], () => NATURE.forest.lvl],
            ['pond', 'Pêche', ['ui', 'rod'], () => NATURE.pond.lvl],
            ['island', 'Voyages', ['ui', 'oaVoyages'], () => ISLAND.lvl],
        ],
    },
    {
        id: 'animals',
        name: 'Animaux',
        icon: ['animal', 'chicken'],
        lock: () => ANIMALS.chicken.reqLvl,
        subs: [
            ['pasture', 'Prés', ['animal', 'cow']],
            ['comice', 'Comice', ['ui', 'ribbon'], () => COMICE.lvl],
            ['haras', 'Haras', ['ui', 'hEcuries'], () => HARAS_LVL],
        ],
    },
    {
        id: 'machines',
        name: 'Atelier',
        icon: ['machine', 'bakery'],
        // 1.59.2 : l'atelier s'ouvre avec la première machine (le four à pain, au niveau 2), pas avec le moulin
        lock: () => Math.min(...Object.values(MACHINES).map(m => m.reqLvl || 1)),
        subs: [
            ['workshop', 'Production', ['machine', 'mill']],
            ['counter', 'Comptoir', ['machine', 'counter'], () => G.cuVolet()], // la ferme du cuisinier l'ouvre dès l'ardoise
            ['cave', 'Cave', ['ui', 'cave'], () => CAVE_LVL],
            ['creations', 'Créations', ['ui', 'sparkle'], () => Math.min(ABBEY.lvl, FROMAGE_LVL, PAT_LVL, EPICERIE_LVL, CONF_LVL, PERFUME_LVL)], // 1.267 : la Fromagerie d'Artisan passe avant la brasserie
            ['lab', 'Labo', ['ui', 'flowers'], () => GENETICS.lvl],
            ['maison', 'Maison', ['ui', 'maison'], () => PRESTIGE_BOX_LVL],
        ],
    },
    {
        id: 'village',
        name: 'Village',
        icon: ['villager', 'gaston'],
        subs: [
            ['orders', 'Commandes', ['ui', 'scroll']],
            ['village', 'Village', ['ui', 'village']],
            ['domaine', 'Domaine', ['ui', 'domWine'], () => Math.min(DOMAINE_LVL, DOMWINE_LVL)],
            // 1.103 : le camping, ce sont des gens (campeurs, résidents, la fête) : il rejoint le Village
            ['camping', 'Camping', ['ui', 'tent'], () => CAMPING.lvl],
            // 1.123 : la famille
            ['family', 'Famille', ['ui', 'fmHome'], () => FAMILY.lvl],
        ],
    },
    {
        id: 'market',
        name: 'Marché',
        icon: ['ui', 'stall'],
        subs: [
            ['shop', 'Magasin', ['ui', 'shop']],
            ['sell', 'Vendre', ['ui', 'coin']],
            ['place', 'Place', ['ui', 'nmEtal'], () => (G.merchantOpen() ? 1 : NMARKET.lvl)],
            ['fair', 'Foire', ['ui', 'hEcusson'], () => FAIR.lvl],
        ],
    },
];
const tabDef = id => TABS.find(t => t.id === id);
export const tabLockLvl = id => (tabDef(id).lock ? tabDef(id).lock() : 1);
export const tabLocked = id => state.level < tabLockLvl(id);
const subLockLvl = (tab, sub) => {
    const s = (tabDef(tab).subs || []).find(x => x[0] === sub);
    return s && s[3] ? s[3]() : 1;
};
// les volets de cette partie : une ferme de métier n'a pas ceux des lieux absents
const subName = s => (s[0] === 'domaine' && maFerme() && !lieuLa('domaine') ? 'Vignoble' : s[1]);
const subsOf = id => (tabDef(id).subs || []).filter(s => !estHors(subLockLvl(id, s[0]))).map(s => (subName(s) === s[1] ? s : [s[0], subName(s), ...s.slice(2)]));
export const subLocked = (tab, sub) => state.level < subLockLvl(tab, sub);
export const currentPath = () => (tabDef(ui.tab).subs ? `${ui.tab}/${ui.sub[ui.tab]}` : ui.tab);

// « Tout Meuh » (views/tout.js) s'y branche : l'écran affiché compte comme une visite
let seeLieu = () => {};
export const plugTout = see => (seeLieu = see);

// ---------------- les vues ----------------
const VIEWS = {};
export const defineView = (path, fn) => (VIEWS[path] = fn);

const wideFarmSub = () => {
    const subs = subsOf('farm').filter(([id]) => id !== 'field');
    const open = subs.find(([id]) => !subLocked('farm', id));
    return open ? open[0] : null;
};

// ---------------- navigation ----------------
const SEEN_AT = {}; // chemin : où l'on était dans la page, et quand
const BACK_MS = 120000;

// go('village/orders'), go('market'), go('sheet:book')
export function go(path, opts = {}) {
    if (!path || !cheminLa(path)) return; // un lieu absent de cette ferme
    // 1.259 : les casse-tête partagent un tiroir
    const pz = path.match(/^sheet:(enclos|ruches|tournee|nuit|irrigation|sentiers)$/);
    if (pz) {
        ui.sel.puzzleKind = pz[1];
        path = 'sheet:puzzles';
    }
    if (path.startsWith('sheet:')) {
        openSheet(path.slice(6), opts);
        return;
    }
    // 1.44.2 : concours et élevage sont dans le volet Haras
    if (path === 'animals/show' || path === 'animals/stud') path = 'animals/haras#' + path.split('/')[1];
    // 1.103 : le camping est passé de la Ferme au Village
    if (path === 'farm/camping') path = 'village/camping';
    // 1.185 : Place du marché et Foire aux bestiaux ont leurs propres volets
    if (path === 'market/shop#neighbors') path = 'market/place';
    if (path === 'market/sell#beasts') path = 'market/fair';
    // 1.189 / 1.195 / 1.200 : Brasserie, Fromagerie, Épicerie, Confiserie, Parfums et Haute Pâtisserie réunis dans Atelier › Créations
    const creaM = path.match(/^machines\/(brew|fromagerie|epicerie|confiserie|perfume|patisserie)(?:#(.+))?$/);
    if (creaM) {
        const [, which, inner] = creaM;
        ui.sel.creations = which;
        if (inner) {
            ui.sel[which] = inner;
            ui.sel['it:' + which] = inner;
        }
        path = 'machines/creations';
    }
    // « market/shop#neighbors » ou « machines/cave#sales » : ouvre le volet sur un rayon ou onglet interne
    if (path === 'machines/workshop') ui.sel['it:workshop'] = 'machines'; // un lien vers les machines ne tombe pas sur l'établi de l'artisan
    const [path0, hash] = path.split('#');
    const [tab, sub0] = path0.split('/');
    // 1.209 : « farm/island#nord-trade » : la contrée, puis son onglet
    const land = sub0 === 'island' && hash && hash.match(/^(isle|oasis|nord|asie)-(\w+)$/);
    if (land) {
        ui.sel.island = land[1];
        ui.sel['it:v-' + land[1]] = land[2];
    } else if (hash && sub0) {
        ui.sel[sub0] = hash;
        ui.sel['it:' + sub0] = hash;
    }
    let sub = sub0;
    // 1.161 : écran large (PC) : le champ est déjà épinglé à gauche, l'onglet Terres ouvre toujours Nature/Verger/Pêche/Voyages à droite
    if (view.wide && tab === 'farm' && (!sub || sub === 'field')) {
        const cur = ui.sub.farm;
        sub = cur && cur !== 'field' && !subLocked('farm', cur) ? cur : wideFarmSub();
        if (!sub) {
            emit('toast', { text: `Terres (Nature et Verger) : s’ouvre au niveau ${NATURE.forest.lvl}. Votre champ est déjà à gauche !`, icon: ['ui', 'lock'] });
            emit('sfx', 'error');
            return;
        }
    }
    if (tabLocked(tab)) {
        emit('toast', { text: `${tabDef(tab).name} : s’ouvre au niveau ${tabLockLvl(tab)}`, icon: ['ui', 'lock'] });
        emit('sfx', 'error');
        return;
    }
    if (sub && subLocked(tab, sub)) {
        const s = subsOf(tab).find(x => x[0] === sub);
        if (!s) return;
        emit('toast', { text: `${s[1]} : s’ouvre au niveau ${subLockLvl(tab, sub)}`, icon: ['ui', 'lock'] });
        emit('sfx', 'error');
        return;
    }
    const changed = ui.tab !== tab || (sub && ui.sub[tab] !== sub);
    // 1.295 : toucher l'onglet déjà ouvert remonte en haut de l'écran ; revenir sur un écran quitté depuis peu le rend où il était
    const from = currentPath(),
        fromEl = viewEl(from);
    if (changed && fromEl) SEEN_AT[from] = { y: fromEl.scrollTop, at: Date.now() };
    if (!changed && !hash) {
        const v = viewEl(from);
        if (v && v.scrollTop > 0) v.scrollTo({ top: 0, behavior: state.settings.calm ? 'auto' : 'smooth' });
    }
    // écran large : le champ reste à gauche, on n'y « va » pas
    if (view.wide && tab === 'farm' && (sub || ui.sub.farm) === 'field') {
        byId('view-farm').scrollTop = 0;
        return;
    }
    // 1.75 : un court glissement entre les volets (vers la gauche ou la droite selon leur ordre), un fondu entre les onglets
    const subs = subsOf(tab);
    const idx = s => subs.findIndex(x => x[0] === s);
    const dir = ui.tab !== tab ? 'f' : idx(sub || ui.sub[tab]) > idx(ui.sub[tab]) ? 'r' : 'l';
    ui.tab = tab;
    if (sub) ui.sub[tab] = sub;
    state.settings.lastView = currentPath();
    if (changed) {
        emit('sfx', 'click');
        const v = viewEl(currentPath());
        if (v) v.scrollTop = 0;
    }
    refresh();
    const back = changed && !hash && SEEN_AT[currentPath()];
    if (back && back.y > 0 && Date.now() - back.at < BACK_MS) {
        const v = viewEl(currentPath());
        if (v) v.scrollTop = back.y;
    }
    if (changed && !state.settings.calm) {
        const el = viewEl(currentPath());
        if (el) {
            clearTimeout(el._enterT);
            el.classList.remove('enter-f', 'enter-r', 'enter-l');
            void el.offsetWidth;
            el.classList.add('enter-' + dir);
            el._enterT = setTimeout(() => el.classList.remove('enter-' + dir), 260);
        }
    }
}

// ---------------- en-tête ----------------
function renderHud() {
    const req = G.xpNeed();
    const p = Math.min(1, state.xp / req);
    // 1.73 : au niveau maximum, la barre dit la renommée en mots (la jauge montre l'avancée vers l'étoile suivante)
    // 1.79 : la réserve pleine se voit (objectifs du niveau à faire)
    const full = G.xpReserveFull();
    const xpText =
        state.level >= MAX_LEVEL
            ? `<span class="rw-long">Renommée</span><span class="rw-short">${ico(['ui', 'star'])}</span> ${state.renown || 0}`
            : full
              ? 'Réserve pleine'
              : `${fmtK(state.xp)} / ${fmtK(req)}`;
    const used = G.barnUsed(),
        cap = G.barnCap();
    const menuN = ui.counts.menu || 0;
    patch(
        byId('hud'),
        `<button class="lvl${state.legend ? ' legend' : ''}" data-act="open" data-sheet="levels" aria-label="Niveau ${state.level}${state.level >= MAX_LEVEL ? `, renommée ${state.renown || 0}, ${Math.floor(p * 100)} % vers l’étoile suivante` : ''}, voir les niveaux" title="${state.level >= MAX_LEVEL ? `Renommée : ${state.renown || 0} étoile${state.renown > 1 ? 's' : ''}, ${Math.floor(p * 100)} % vers la suivante` : ''}">
            <span class="lvl-star">${ico(['ui', 'star'])}<b${state.level > 99 ? ' class="two three"' : state.level > 9 ? ' class="two"' : ''}>${state.level}</b></span>
            <span class="xp-bar${state.level >= MAX_LEVEL ? ' renown' : ''}${full ? ' full' : ''}"><i style="width:${(p * 100).toFixed(1)}%"></i><small>${xpText}</small></span>
        </button>
        <span class="pill coins" id="coin-pill">${ico(['ui', 'coin'])}<b id="ui-money"></b></span>
        <button class="pill barn${used >= cap ? ' full' : used >= cap * 0.85 ? ' near' : ''}" id="barn-pill" data-act="open" data-sheet="barn" aria-label="Grange">${ico(['ui', 'barn'])}<b>${used >= 1e4 || cap >= 1e4 ? `${fmt(used)}/${fmt(cap)}` : `${used}/${cap}`}</b></button>
        <button class="icon-btn menu-btn" data-act="open" data-sheet="menu" aria-label="Menu">${ico(['ui', 'menu'])}${dot(menuN)}</button>`,
    );
    syncMoney();
    if (used >= cap * 0.8) G.tip('barn');
}

function renderTabs() {
    patch(
        byId('tabs'),
        TABS.map(t => {
            const wideFarm = view.wide && t.id === 'farm';
            const locked = wideFarm ? !wideFarmSub() : tabLocked(t.id);
            const label = wideFarm ? 'Terres' : t.name;
            const icon = wideFarm ? ['item', 'wood'] : t.icon;
            const n = ui.counts[t.id] || 0;
            return `<button class="tab${ui.tab === t.id ? ' on' : ''}${locked ? ' locked' : ''}" data-act="go" data-path="${t.id}" data-tab="${t.id}" aria-label="${label}">
                <span class="tab-ico">${ico(locked ? ['ui', 'lock'] : icon)}</span><span class="tab-name">${label}</span>${locked ? '' : tabDot(n, ui.counts['!' + t.id] || 0)}</button>`;
        }).join(''),
    );
}

// 1.44 : la page du Guide du fermier de chaque écran (le bouton « ? » au bout des onglets)
const HELP = {
    'farm/field': 'field',
    'farm/orchard': 'orchard',
    'farm/nature': 'forest',
    'farm/pond': 'pond',
    'farm/island': 'island',
    'village/camping': 'camping',
    'village/family': 'family',
    'animals/pasture': 'animals',
    'animals/haras': 'haras',
    'animals/comice': 'elevage',
    'machines/workshop': 'workshop',
    'machines/counter': 'counter',
    'machines/cave': 'cave',
    'machines/perfume': 'perfume',
    'machines/confiserie': 'confiserie',
    'machines/epicerie': 'epicerie',
    'machines/fromagerie': 'fromagerie',
    'machines/patisserie': 'patisserie',
    'machines/brew': 'brewery',
    'machines/lab': 'labplants',
    'machines/maison': 'maison',
    'village/orders': 'orders',
    'village/village': 'village',
    'village/domaine': 'domaine',
    'market/shop': 'market',
    'market/sell': 'market',
    'market/place': 'market',
    'market/fair': 'elevage',
};

let centered = '';
function renderSubnav() {
    const t = tabDef(ui.tab);
    const el = byId('subnav');
    if (!t.subs) {
        el.hidden = true;
        return;
    }
    el.hidden = false;
    const subs = view.wide && t.id === 'farm' ? subsOf(t.id).filter(([id]) => id !== 'field') : subsOf(t.id);
    const help =
        currentPath() === 'farm/island' && ui.sel.island === 'blanche'
            ? 'blanche'
            : currentPath() === 'farm/island' && ui.sel.island === 'oasis'
              ? 'oasis'
              : currentPath() === 'farm/island' && ui.sel.island === 'nord'
                ? 'nord'
                : currentPath() === 'farm/island' && ui.sel.island === 'asie'
                  ? 'asie'
                  : currentPath() === 'farm/nature' && ui.sel.natTab === 'deep'
                    ? 'museum'
                    : currentPath() === 'farm/nature' && ui.sel.natTab === 'champi'
                      ? 'champi'
                      : currentPath() === 'machines/creations'
                        ? HELP['machines/' + (ui.sel.creations || 'brew')]
                        : HELP[currentPath()];
    const prevSeg = el.querySelector('.strip > .seg');
    const prevScroll = prevSeg ? prevSeg.scrollLeft : null;
    // 1.73 : chaque volet garde son nom ; s'ils ne tiennent pas, la bande défile et le volet ouvert se centre
    const subChanged = patch(
        el,
        `<div class="subnav-row${subs.length > 2 ? ' strip' : ''}${subs.length >= 4 ? ' stack' : ''}">` +
            segmented(
                subs.map(([id, label, icon]) => {
                    const locked = subLocked(t.id, id);
                    return [
                        id,
                        locked ? `${label} <small>niv. ${subLockLvl(t.id, id)}</small>` : label,
                        locked ? ['ui', 'lock'] : icon,
                        locked ? 0 : tabDot(ui.counts[`${t.id}/${id}`] || 0, ui.counts[`!${t.id}/${id}`] || 0),
                        locked,
                    ];
                }),
                ui.sub[t.id],
                'sub',
            ) +
            (help
                ? `<button class="sub-help" data-act="open" data-sheet="guide" data-page="${help}" title="Aide de cet écran" aria-label="Aide de cet écran">?</button>`
                : '') +
            '</div>',
    );
    // 1.74.4 : on ne recentre que quand le volet change, pas à chaque rafraîchissement (on peut faire défiler la bande)
    const key = `${t.id}/${ui.sub[t.id]}`;
    if (!subChanged && centered === key) return;
    const seg = el.querySelector('.strip > .seg');
    const on = el.querySelector('.strip .seg > button.on');
    if (on && centered !== key) {
        centered = key;
        const seg0 = on.parentElement;
        const r = on.getBoundingClientRect(),
            r0 = seg0.getBoundingClientRect();
        seg0.scrollLeft = Math.max(0, seg0.scrollLeft + r.left - r0.left - (r0.width - r.width) / 2);
    } else if (seg && prevScroll !== null) {
        seg.scrollLeft = prevScroll;
    }
    // un fondu sur le bord où d'autres volets attendent
    if (seg) {
        const edges = () => {
            seg.classList.toggle('more-r', seg.scrollLeft + seg.clientWidth < seg.scrollWidth - 4);
            seg.classList.toggle('more-l', seg.scrollLeft > 4);
        };
        edges();
        if (!seg.dataset.edges) {
            seg.dataset.edges = '1';
            seg.addEventListener('scroll', edges, { passive: true });
        }
    }
}

// grand écran : la nature s'affiche à droite, le champ restant à gauche
const asideShown = () => view.wide && ui.tab === 'farm' && ui.sub.farm !== 'field';
export const viewEl = path => (view.wide && path.startsWith('farm/') && path !== 'farm/field' ? byId('view-aside') : byId('view-' + path.split('/')[0]));

// ---------------- rafraîchissement ----------------
let toolbarRender = () => {};
export const setToolbar = fn => (toolbarRender = fn);
let started = false;

export function refresh(fromTick = false) {
    if (!started) return;
    G.seeStep(currentPath(), ui.sel, (topSheet() || {}).name); // 1.267 : « Découvrir… », un objectif de niveau
    // Quand un tiroir modal couvre l'écran, les ticks de fond n'ont pas besoin de recalculer la vue dessous
    if (fromTick && anySheet()) {
        renderSheets({ fromTick: true });
        live();
        return;
    }
    ui.todo = todoList();
    ui.counts = todoCounts(ui.todo);
    setView({ tab: ui.tab, sub: ui.sub[ui.tab] || '' });
    renderHud();
    renderTabs();
    renderSubnav();
    const path = currentPath();
    seeLieu(path);
    const aside = asideShown();
    $$('.view').forEach(v => {
        const on = v.dataset.tab === 'aside' ? aside : (v.dataset.tab === ui.tab && !aside) || (view.wide && v.dataset.tab === 'farm');
        v.classList.toggle('on', on);
        // 1.175 : libère le DOM des onglets inactifs pour garder le navigateur fluide sur mobile
        if (!on && v.firstChild) {
            v.innerHTML = '';
            v._html = '';
        }
    });
    if (VIEWS[path]) VIEWS[path](viewEl(path));
    // grand écran : le champ toujours à gauche
    if (view.wide && (ui.tab !== 'farm' || aside)) VIEWS['farm/field'](byId('view-farm'));
    toolbarRender();
    renderSheets({ fromTick });
    live();
}

// ---------------- ce qui bouge chaque seconde sans tout redessiner ----------------
const LIVE = {};
const LIVE_TXT = {};
export const defineLive = (kind, fn) => (LIVE[kind] = fn);
export const defineLiveText = (kind, fn) => (LIVE_TXT[kind] = fn);

export function live() {
    const t = now();
    let expired = false;
    const roots = anySheet() ? document.querySelectorAll('#sheets > .sheet-wrap:not(.under):not(.out)') : document.querySelectorAll('.view.on');
    for (const root of roots) {
        root.querySelectorAll('[data-until]').forEach(el => {
            const left = (+el.dataset.until - t) / 1000;
            if (left > 0) el._wasPos = true;
            else if (el._wasPos) {
                el._wasPos = false;
                expired = true;
            }
            // déjà mis en forme (espaces insécables) : la typographie n'a pas à le réécrire chaque seconde
            const txt = frenchSpaces(formatDuration(Math.max(0, left)));
            if (el.textContent !== txt) el.textContent = txt;
        });
        root.querySelectorAll('[data-live-t]').forEach(el => {
            const [kind, ...args] = el.dataset.liveT.split(':');
            const fn = LIVE_TXT[kind];
            if (!fn) return;
            const left = fn(...args);
            if (left === undefined || left === null) return;
            const txt = frenchSpaces(formatDuration(Math.max(0, left)));
            if (el.textContent !== txt) el.textContent = txt;
        });
        root.querySelectorAll('[data-live]').forEach(el => {
            const [kind, ...args] = el.dataset.live.split(':');
            const fn = LIVE[kind];
            if (!fn) return;
            const p = fn(...args);
            const i = el.firstElementChild;
            if (i && p !== undefined && p !== null) i.style.transform = `scaleX(${Math.max(0, Math.min(1, p)).toFixed(3)})`;
        });
    }
    const clk = byId('farm-clock-txt');
    if (clk) {
        const h = Math.floor(state.gameTimeMinutes / 60);
        const m = Math.floor(state.gameTimeMinutes % 60);
        const txt = `${String(h).padStart(2, '0')}:${String(m - (m % 10)).padStart(2, '0')}`;
        if (clk.textContent !== txt) clk.textContent = txt;
    }
    return expired;
}

// ---------------- sauvegarde ----------------
let saveTimer = null;
let noSave = false;
let dirty = false;
let userDirty = false;
export const markDirty = () => (dirty = true);
export const stopSaving = () => (noSave = true);
export function save(userMod = true) {
    dirty = true;
    if (userMod) userDirty = true;
    if (noSave || saveTimer) return;
    saveTimer = setTimeout(saveNow, 400);
}
export function saveIfDirty() {
    if (dirty) saveNow();
}
export function saveNow() {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (noSave) return;
    const hadUserMod = userDirty;
    dirty = false;
    userDirty = false;
    // 1.44 : plus de place sur l'appareil ? on libère les copies de secours et on réessaie, puis on prévient (une fois)
    if (!writeSave() && getStore()) {
        try {
            getStore().removeItem(BACKUP_KEY);
        } catch {
            // rien à libérer
        }
        if (!writeSave() && !saveWarned) {
            saveWarned = true;
            toast({ text: 'Plus de place sur l’appareil : la ferme ne se sauvegarde plus. Exportez-la depuis les Réglages.', icon: ['ui', 'download'] });
        }
        return;
    }
    saveWarned = false;
    G.pushBackup(false, getLastSavedJson());
    if (hadUserMod) G.cloudMarkLocalMod();
}
let saveWarned = false;

// ---------------- messages ----------------
function toast({ text, icon }) {
    if (!started) return;
    const box = byId('toasts');
    const same = [...box.children].find(t => t.dataset.msg === text);
    if (same) same.remove();
    while (box.children.length >= 2) box.firstChild.remove();
    const t = document.createElement('div');
    t.className = 'toast';
    t.dataset.msg = text;
    t.innerHTML = (icon ? ico(icon) : '') + '<span></span>';
    t.querySelector('span').textContent = text;
    t.addEventListener('pointerdown', () => t.remove());
    box.appendChild(t);
    // 1.201 : un message long reste affiché assez longtemps pour être lu
    setTimeout(() => t.remove(), 2600 + Math.max(0, text.length - 50) * 40);
}

// ---------------- annuler une vente ----------------
let undoTimer = null;
function showUndo(sale) {
    const el = byId('undo');
    el.innerHTML = `<span>${parts([`Vendu ${sale.n} produit${sale.n > 1 ? 's' : ''} pour ${sale.gain.toLocaleString('fr-FR')}`, ['ui', 'coin']])}</span><button class="btn gold sm" data-act="undoSale">Annuler</button><i class="undo-time"></i>`;
    el.hidden = false;
    el.classList.remove('run');
    void el.offsetWidth;
    el.classList.add('run');
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => (el.hidden = true), 5000);
}
const hideUndo = () => (byId('undo').hidden = true);

// ---------------- grand écran ----------------
const WIDE = '(min-width: 1100px)';
function applyWide() {
    const wide = matchMedia(WIDE).matches;
    if (wide === view.wide) return;
    setView({ wide });
    document.body.classList.toggle('wide', wide);
    if (wide && ui.tab === 'farm' && ui.sub.farm === 'field') ui.tab = 'village';
    refresh();
}

// ---------------- clavier (ordinateur) ----------------
// 1 à 5 : onglets ; A arroser, R récolter ou ramasser, N nourrir, V tout vendre ; Échap ferme.
function handleKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
    if (e.key === 'Escape') {
        if (momentShown()) dismissMoment();
        else if (anySheet()) closeSheet();
        return;
    }
    if (momentShown() || anySheet()) return;
    if (/^[1-5]$/.test(e.key)) return go(TABS[+e.key - 1].id);
    // 1.295 : les fenêtres qu'on ouvre le plus, d'une touche
    const sheet = { m: 'menu', g: 'barn', j: 'todo', t: 'tout', f: G.rondeOpen() ? 'ronde' : null }[e.key.toLowerCase()];
    if (sheet) return openSheet(sheet);
    if (e.key === '/') {
        e.preventDefault();
        return openSheet('guide', { focusSearch: true });
    }
    if (e.key === '?') {
        const help = document.querySelector('#subnav .sub-help');
        if (help) help.click();
        return;
    }
    const k = e.key.toLowerCase(),
        p = currentPath();
    const press = act => {
        const b = document.querySelector(`#view-${ui.tab} [data-act="${act}"]`);
        if (b) b.click();
    };
    if (p === 'farm/field' && k === 'a') press('waterAll');
    else if (p === 'farm/field' && k === 'r') press('harvestAll');
    else if (p === 'animals/pasture' && k === 'n') press('feedAll');
    else if (p === 'animals/pasture' && k === 'r') press('collectAnimals');
    else if (p === 'machines/workshop' && k === 'r') press('collectMachines');
    else if (p === 'market/sell' && k === 'v') press('sellAll');
}

// l'élément d'un onglet (pour les objets qui s'y envolent)
export const tabEl = id => document.querySelector(`#tabs [data-tab="${id}"]`) || byId('tabs');

export function setupApp() {
    setupActions();
    const NAV_ACTS = new Set(['go', 'sub', 'open', 'sheetClose', 'momentOk']);
    // après chaque geste : on redessine et on sauvegarde
    afterAction(name => {
        refresh();
        save(!NAV_ACTS.has(name));
    });
    actions({
        go: (el, d) => {
            if (d.disc) G.seeDiscover(d.disc); // 1.263 : l'activité proposée par la ligne de but est vue
            go(d.path, { ...d }); // une copie : le dataset du bouton transforme tout en texte
            save(false);
            return QUIET;
        },
        sub: (el, d) => {
            go(`${ui.tab}/${d.v}`);
            save(false);
            return QUIET;
        },
        // 1.73 : les astuces grises se ferment d'un « Compris »
        hintHide: (el, d) => {
            state.settings.hints = state.settings.hints || {};
            state.settings.hints[d.h] = 1;
        },
        hintsReset: () => {
            state.settings.hints = {};
        },
        open: (el, d) => {
            openSheet(d.sheet, { ...d });
            return QUIET;
        },
        // sur téléphone, le « clic » qui suit le geste d'ouverture tombe sur le fond de la fenêtre qui vient de s'ouvrir : on l'ignore
        sheetClose: el => {
            const w = el && el.closest && el.closest('.sheet-wrap');
            if (el && el.classList && el.classList.contains('sheet-back') && w && performance.now() - (w._t || 0) < 450) return QUIET;
            closeSheet();
            return QUIET;
        },
        momentOk: () => closeMoment(),
        undoSale: () => {
            G.undoSale();
            hideUndo();
        },
    });
    on('toast', toast);
    on('sale', showUndo);
    on('tool', () => toolbarRender());
    on('sheetClosed', () => {
        if (!anySheet()) refresh();
    });
    on('reset', () => {
        ui.sel = {};
        go('farm/field');
    });
    document.addEventListener('keydown', handleKey);
    document.addEventListener('visibilitychange', () => {
        setView({ hidden: document.hidden });
    });
    matchMedia(WIDE).addEventListener('change', applyWide);
    setView({ wide: matchMedia(WIDE).matches });
    document.body.classList.toggle('wide', view.wide);
    // l'onglet de la dernière fois
    const last = state.settings.lastView;
    if (last && state.tutorial.done) {
        const [tab, sub0] = String(last).split('/');
        let sub = sub0;
        if (tab === 'machines' && ['brew', 'fromagerie', 'epicerie', 'confiserie', 'perfume', 'patisserie'].includes(sub)) {
            ui.sel.creations = sub;
            sub = 'creations';
        }
        if (tabDef(tab) && !tabLocked(tab)) {
            ui.tab = tab;
            if (sub && (tabDef(tab).subs || []).some(s => s[0] === sub) && !subLocked(tab, sub)) ui.sub[tab] = sub;
        }
    }
    // grand écran : le champ est déjà à gauche, la colonne de droite montre le village
    if (view.wide && ui.tab === 'farm' && ui.sub.farm === 'field') ui.tab = 'village';
    started = true;
}
