// Atelier | Labo : croiser des plantes, élever des animaux, suivre ses variétés, fixer et nommer ses créations, le concours du potager.
// Lisible avant tout : des icônes et des jauges, jamais de tableau de génétique.
import { lieuLa, maFerme } from '../../core/ferme.js';
import { state } from '../../core/state.js';
import { now } from '../../core/clock.js';
import { fmt } from '../../core/format.js';
import { on, toast } from '../../core/bus.js';
import { ITEMS } from '../../data/items.js';
import { ANIMALS } from '../../data/animals.js';
import { PLANT_TRAITS, ANIMAL_TRAITS, FLAVORS, ANIMAL_BASE, extraBase, GENETICS as GX } from '../../data/genetics.js';
import { SEEDCAT } from '../../data/brewfest.js';
import { PROJECTS } from '../../data/village.js';
import * as G from '../../systems/index.js';
import { blocks, actions, esc, QUIET } from '../dom.js';
import { ico, art } from '../icons.js';
import { emptyGo, btn, hint, timer, section, bar, empty } from '../kit.js';
import { defineView, ui, go } from '../app.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { confirmTap } from '../confirm.js';
import { genWrap, looksText, animalArt, lineageHtml, varRankChips, nodeTraits, lineNodeAt, packArt } from '../genlook.js';
import { renameBtn } from '../sheets/rename.js';
import { NOTE_COL } from '../../data/abbey.js';
import { chefCard } from './orders.js';
import { page, filterOf, filterChips, filterSelect, searchBox, queryOf, matchQ, noHit } from '../pager.js';
import { innerTabs } from '../innertabs.js';

const pct = x => `${Math.round(x * 100)} %`;

// ---------------- petits morceaux ----------------
// le dessin d'une variété : le produit de son espèce de forme, avec son apparence
export const varArt = v => genWrap(art('item', v.g.form), v.g);
export const varPlantArt = (v, stage = 2) => genWrap(G.varKind(v.g.form) === 'champi' ? art('item', v.g.form) : art('plant', `${v.g.form}:${stage}`), v.g);
const parentArt = p => {
    const v = G.variety(p);
    return v ? varArt(v) : art('item', p);
};

// une jauge de caractère : 5 points, ceux gagnés sur l'espèce en couleur ; les versions cachées en « ? »
function traitRow(t, g, base, analyzed, explain) {
    const p = g.t[t.id];
    if (!p) return '';
    const v = G.express(p);
    // les caractères discrets n'apparaissent que s'ils sont présents (ou cachés, une fois analysés)
    if (t.extra && !v && !(analyzed && (p[0][0] || p[1][0]))) return '';
    const pips = Array.from({ length: 5 }, (_, k) => `<i class="${k < v ? (k >= base ? 'on up' : 'on') : ''}"></i>`).join('');
    const hid = analyzed ? `<small class="tr-al">${p[0][0]}${p[0][1] ? '' : 'r'} · ${p[1][0]}${p[1][1] ? '' : 'r'}</small>` : '<small class="tr-al">?</small>';
    return `<div class="tr${explain ? ' tr-explain' : ''}" title="${t.name}${t.hint ? ' : ' + t.hint : ''}">${ico(t.icon)}<span class="tr-name">${t.name}</span><span class="tr-pips">${pips}</span>${explain && !analyzed ? '' : hid}${explain && t.hint ? `<small class="tr-hint">${t.hint}</small>` : ''}</div>`;
}
export function plantTraits(g, analyzed, keys) {
    const base = FLAVORS[g.form] || [0, 0, 0, 0, 0];
    const list = PLANT_TRAITS.filter(t => !keys || keys.includes(t.id));
    return `<div class="traits">${list.map(t => traitRow(t, g, t.flavor ? base[G.FLAVOR_IDS.indexOf(t.id)] : t.extra ? extraBase(t.id, g.form) : 2, analyzed)).join('')}</div>`;
}
// explain (1.45.1) : chaque gène avec ce qu'il fait, sans les allèles cachés (la fiche de la bête avant le labo)
export function animalTraits(a, explain = false) {
    const base = ANIMAL_BASE[a.type] || [];
    return `<div class="traits">${ANIMAL_TRAITS.map((t, j) => traitRow(t, a.g, t.extra ? extraBase(t.id, a.type) : base[j] || 2, a.analyzed, explain)).join('')}</div>`;
}
// 1.7 : les cinq saveurs en petites barres, lisibles d'un coup d'œil
export function flavorMini(g) {
    return `<span class="fl-mini">${G.FLAVOR_IDS.map((k, j) => {
        const v = G.traitOf(g, k);
        return `<i title="${PLANT_TRAITS[j].name} ${v}"><b style="height:${v * 20}%;background:${NOTE_COL[j]}"></b></i>`;
    }).join('')}</span>`;
}
const goalPct = g => (G.goalOf() ? `<span class="chip ${G.goalScore(g) >= 1 ? 'ok' : 'now'}">but ${pct(G.goalScore(g))}</span>` : '');
const chance = (label, x, cls = '') => (x > 0.004 ? `<span class="chip ${cls}">${label} ${pct(x)}</span>` : '');

// ---------------- la station fermée ----------------
function closedCard() {
    const lvl = state.level < GX.lvl;
    return `<div class="card island-closed lab-closed">
        <div class="ic-art">${art('building', 'lab')}</div>
        <div class="card-title">La station de recherche</div>
        <p class="card-sub">${
            lvl
                ? `Au niveau ${GX.lvl}, la docteure Agathe et Victor le vétérinaire rouvrent la vieille station : croisez plantes et animaux, et créez vos propres variétés et races.`
                : !G.chapterOpen(15)
                  ? `Finissez d’abord le chapitre ${G.chapterNum(G.chapterAfter(15))}${maFerme() ? '' : ' (l’île)'} : la station est au bout du chemin des vergers.`
                  : 'Aidez Agathe et Victor à rénover la station (volet Village, carte « La station ») : la serre de pollinisation ouvre les croisements de plantes, l’étable de sélection l’élevage.'
        }</p>
        ${lvl ? '' : btn('Voir la station', { act: 'goStation', kind: 'gold', wide: true, icon: ['ui', 'village'] })}
    </div>`;
}

// ---------------- croiser des plantes ----------------
function parentSlot(slot, p, kind) {
    const name = p ? (kind === 'plant' ? G.parentName(p) : esc((G.animalByUid(p) || {}).name || '?')) : 'Choisir';
    const a = p ? (kind === 'plant' ? parentArt(p) : animalArtOf(G.animalByUid(p))) : `<span class="o-plus">${ico(['ui', 'plus'])}</span>`;
    return `<button class="lab-parent${p ? '' : ' empty'}" data-act="pickParent" data-kind="${kind}" data-slot="${slot}"><span class="lp-art">${a}</span><b>${name}</b></button>`;
}
const animalArtOf = a => (a ? animalArt(a.type, a.g) : '');

function crossCard() {
    if (!G.plantLabOpen()) return lockedCard('pollination', ['item', 'strawberry'], 'Croiser des plantes');
    const list = state.genetics.crosses;
    const running = list
        .map(
            c => `<div class="lab-run"><span class="lab-pair small">${parentSlotStatic(c.a)}<span class="lab-x">×</span>${parentSlotStatic(c.b)}</span>
            ${now() >= c.until ? btn('Découvrir la portée', { act: 'finishCross', kind: 'gold', size: 'sm', icon: ['ui', 'basket'] }) : `<span class="lab-wait">${ico(['ui', 'clock'])}${timer(c.until)}</span>`}</div>`,
        )
        .join('');
    const slots = G.crossSlots();
    const head = `<div class="card-head">${ico(['ui', 'flowers'], 'ico big')}<div class="card-main"><div class="card-title">Croiser des plantes</div>
        <div class="card-sub">Deux espèces, ou deux variétés : chaque croisement donne une portée de ${G.litterSize()} jeunes plants, et vous gardez le meilleur.${slots > 1 ? ` ${slots} pollinisations à la fois.` : ''}</div></div></div>`;
    if (!G.crossFree()) return `<div class="card lab-card">${head}${running}</div>`;
    const sel = (ui.sel.cross = ui.sel.cross || {});
    const ready = sel.a && sel.b && G.parentGenome(sel.a) && G.parentGenome(sel.b);
    // 1.264 : le but du croisement, gardé d'une fois sur l'autre, et le partenaire qui va avec
    const aim = plantAim();
    const one = !sel.a !== !sel.b && G.parentGenome(sel.a || sel.b);
    let preview = '';
    if (ready) {
        const P = G.crossPreview(G.parentGenome(sel.a), G.parentGenome(sel.b), 'plant', 200, aim);
        const forms = Object.keys(P.forms);
        preview = `<div class="lab-odds">${aim && aim !== 'robe' ? chance(`${G.plantAimName(aim)} en progrès`, P.aimed, 'ok') : ''}${aim === 'robe' ? chance('Couleur ou motif', P.robe, 'ok') : ''}${chance(sel.a === sel.b ? 'Différent du parent' : 'Nouvel hybride', P.hybrid, 'ok')}${chance('Meilleur goût', P.better, 'now')}${chance('Retour vers un parent', P.back)}${chance('Mutation', P.mutation, 'stock')}${chance('Gènes tous stables', P.stable)}${chance('Graines stériles', P.sterile, 'bad')}</div>
            ${forms.length > 1 ? `<p class="card-sub">Forme : ${forms.map(f => `${ITEMS[f].name.toLowerCase()} ${pct(P.forms[f])}`).join(' ou ')}</p>` : ''}
            <div class="lab-ranges">${PLANT_TRAITS.filter(t => t.flavor)
                .map(t => {
                    const [lo, hi] = P.range[t.id];
                    return hi > 0 ? `<span class="chip">${ico(t.icon)}${lo === hi ? lo : `${lo} à ${hi}`}</span>` : '';
                })
                .join('')}</div>`;
    }
    return `<div class="card lab-card">${head}${running}
        <div class="lab-pair">${parentSlot('a', sel.a, 'plant')}<span class="lab-x">×</span>${parentSlot('b', sel.b, 'plant')}</div>
        ${one && aim ? btn('Meilleur partenaire', { act: 'bestPlant', kind: 'gold', size: 'sm', wide: true, icon: ['ui', 'heart'] }) : ''}
        ${aimRow(aim)}${preview}
        ${
            // 1.75.2 : on dit d'avance pourquoi le croisement est impossible
            G.openVarieties().length >= GX.maxVarieties
                ? `<p class="state-line">Déjà ${GX.maxVarieties} variétés en cours : fixez-en ou jetez-en (onglet Variétés) avant d’en créer d’autres.</p>`
                : btn(`Polliniser · ${fmt(G.crossCost())}${ico(['ui', 'coin'])}`, {
                      act: 'startCross',
                      kind: ready ? 'green' : '',
                      wide: true,
                      disabled: !ready,
                  })
        }</div>`;
}

// ---------------- 1.264 : viser un caractère au jardin ----------------
const plantAim = () => (G.plantAims().includes(state.genetics.paim) ? state.genetics.paim : null);
const aimIcon = k => (k === 'robe' ? ['ui', 'flowers'] : PLANT_TRAITS.find(t => t.id === k).icon);
const aimHint = k =>
    k === 'robe' ? 'une apparence nouvelle, plus souvent' : PLANT_TRAITS.find(t => t.id === k).hint || 'de meilleurs plats, et une meilleure revente';
const aimRow = aim =>
    `<button class="row lab-aim" data-act="open" data-sheet="aimPick">${ico(aim ? aimIcon(aim) : ['ui', 'search'])}<span class="row-main"><span>${aim ? `But : ${G.plantAimName(aim).toLowerCase()}` : 'Viser un caractère'}</span><small>${aim ? aimHint(aim) : 'Il passe plus souvent aux jeunes plants, et gagne parfois un point'}</small></span><b>›</b></button>`;
defineSheet('aimPick', {
    title: 'Viser un caractère',
    render() {
        const cur = plantAim();
        const row = k =>
            `<button class="row${cur === k ? ' on' : ''}" data-act="plantAim" data-k="${k}">${ico(aimIcon(k))}<span class="row-main"><span>${G.plantAimName(k)}</span><small>${aimHint(k)}</small></span>${cur === k ? '<b>✓</b>' : ''}</button>`;
        const of = f => PLANT_TRAITS.filter(f).map(t => row(t.id));
        return `${cur ? btn('Ne rien viser', { act: 'plantAim', data: { k: '' }, wide: true }) : ''}
            ${section('Culture')}<div class="list">${of(t => !t.flavor).join('')}</div>
            ${section('Goût')}<div class="list">${of(t => t.flavor).join('')}</div>
            ${section('Apparence')}<div class="list">${row('robe')}</div>`;
    },
});
// les progrès d'un petit ou d'un jeune plant sur ses deux parents : l'icône et la nouvelle valeur
const gainChips = (g, ups, traits, max = 3) =>
    ups
        .slice(0, max)
        .map(k => traits.find(t => t.id === k))
        .map(t => `<span class="chip ok" title="${t.name}">${ico(t.icon)}${G.traitOf(g, t.id)} ↑</span>`)
        .join('');

// ---------------- 1.7 : la portée ----------------
function littersHtml() {
    const L = state.genetics.litters;
    if (!L.length) return '';
    return L.map(l => {
        // le but du chef ou du concours passe devant, sauf si le croisement visait autre chose
        const byGoal = G.goalOf() && (!l.aim || l.aim in G.goalOf().need);
        const note = g => (byGoal ? G.goalScore(g) : G.aimScore(g, l.aim));
        const best = byGoal || l.aim ? Math.max(...l.kids.map(k => note(k.g))) : -1;
        const cells = l.kids
            .map((k, j) => {
                const top = best > 0 && note(k.g) === best;
                // le caractère visé d'abord, puis les autres progrès
                const ups = G.gainsOver(k.g, l.top, G.PLANT_IDS).sort((x, y) => (y === l.aim) - (x === l.aim));
                return `<div class="seedling${top ? ' top' : ''}${k.mut ? ' mut' : ''}"><span class="v-art">${genWrap(art('item', k.g.form), k.g)}</span>
                    <b>${ITEMS[k.g.form].name}</b>${flavorMini(k.g)}
                    <small>${pct(G.stability(k.g))} stable${k.mut ? ' · mutation' : ''}</small>${ups.length ? `<span class="lab-ups">${gainChips(k.g, ups, PLANT_TRAITS)}</span>` : ''}${byGoal ? goalPct(k.g) : ''}${top ? `<span class="chip ok">${byGoal ? 'le plus proche' : 'le meilleur'}</span>` : ''}
                    ${btn('Garder', { act: 'keepSeedling', data: { l: l.id, k: j }, kind: top ? 'green' : '', size: 'sm' })}</div>`;
            })
            .join('');
        return `<div class="card lab-card litter"><div class="card-head">${ico(['ui', 'flowers'], 'ico big')}<div class="card-main"><div class="card-title">La portée : ${esc(l.auto)}</div>
            <div class="card-sub">${G.parentName(l.a)} × ${G.parentName(l.b)} · génération ${l.gen}${l.aim ? ` · but : ${G.plantAimName(l.aim).toLowerCase()}` : ''}. Gardez-en un, les autres vont au compost.</div></div></div>
            <div class="seedlings">${cells}</div>
            <div class="row-btns">${btn('Tout composter', { act: 'dropLitter', data: { l: l.id }, kind: 'ghost', size: 'sm' })}</div></div>`;
    }).join('');
}

// ---------------- 1.7 : viser un goût ----------------
function goalCard() {
    if (!G.plantLabOpen()) return '';
    const goal = G.goalOf();
    const crit = G.salonCrit();
    const salonOk = G.potagerOpen() && crit && crit.kind === 'plant' && G.FLAVOR_IDS.includes(crit.trait);
    const chef = state.genetics.chef && state.genetics.chef.base;
    if (!goal) {
        if (!chef && !salonOk) return '';
        return `<div class="card lab-card goal-card"><div class="card-head">${ico(['ui', 'search'], 'ico big')}<div class="card-main"><div class="card-title">Un projet de sélection</div>
            <div class="card-sub">Choisissez un but : le labo propose les bons parents et montre les jeunes plants qui s’en approchent.</div></div></div>
            <div class="row-btns wrap">${chef ? btn('Viser la commande du chef', { act: 'aimGoal', data: { from: 'chef' }, kind: 'gold', size: 'sm' }) : ''}${salonOk ? btn(`Viser le concours du potager : ${crit.name.toLowerCase()}`, { act: 'aimGoal', data: { from: 'salon' }, kind: 'gold', size: 'sm' }) : ''}</div></div>`;
    }
    const need = Object.entries(goal.need)
        .map(([k, n]) => {
            const t = PLANT_TRAITS.find(x => x.id === k);
            return `<span class="chip">${ico(t.icon)}${t.name.toLowerCase()} ${n}</span>`;
        })
        .join('');
    const plan = G.goalPlan();
    let todo = '';
    if (plan && plan.done) {
        const v = G.variety(plan.done);
        todo = `<p class="card-sub">« ${esc(G.varName(v))} » atteint le but ! ${goal.from === 'chef' ? 'Semez-la et récoltez-en assez pour le chef.' : 'Inscrivez-la au concours du potager.'}</p>
            <div class="row-btns">${btn('Voir la variété', { act: 'open', data: { sheet: 'variety', id: v.id }, kind: 'green', size: 'sm' })}${goal.from === 'salon' ? btn('Inscrire', { act: 'enterSalon', data: { id: v.id }, kind: 'gold', size: 'sm' }) : ''}</div>`;
    } else if (plan) {
        const t = plan.trait && PLANT_TRAITS.find(x => x.id === plan.trait);
        const why = plan.self
            ? 'Toutes les bonnes versions des gènes sont là : recroisez-la avec elle-même pour les rassembler.'
            : `Il manque du goût « ${t.name.toLowerCase()} » : croisez avec ${ITEMS[plan.b].name.toLowerCase()}, qui en a beaucoup.`;
        const busy = state.genetics.crosses.some(c => (c.a === plan.a && c.b === plan.b) || (c.a === plan.b && c.b === plan.a));
        todo = `<p class="card-sub">${why}</p><div class="lab-pair small">${parentSlotStatic(plan.a)}<span class="lab-x">×</span>${parentSlotStatic(plan.b)}</div>
            ${busy ? `<p class="card-sub center">${ico(['ui', 'clock'])} Ce croisement pousse déjà : attendez sa portée.</p>` : btn(G.crossFree() ? `Lancer ce croisement · ${fmt(G.crossCost())}${ico(['ui', 'coin'])}` : 'Les pollinisations sont occupées', { act: 'planCross', kind: 'green', wide: true, disabled: !G.crossFree() })}`;
    }
    return `<div class="card lab-card goal-card on"><div class="card-head">${ico(['ui', 'search'], 'ico big')}<div class="card-main"><div class="card-title">${goal.from === 'chef' ? 'Pour le chef' : 'Pour le concours du potager'}${goal.base ? ` : ${ITEMS[goal.base].name.toLowerCase()}` : ''}</div>
        <div class="lab-ranges">${need}</div></div>${btn('', { act: 'aimGoal', data: { from: '' }, icon: ['ui', 'cross'], kind: 'ghost', size: 'sm', title: 'Abandonner ce but' })}</div>${todo}</div>`;
}

const parentSlotStatic = p => `<span class="lab-parent"><span class="lp-art">${parentArt(p)}</span><b>${G.parentName(p)}</b></span>`;

function lockedCard(pid, icon, title) {
    return `<div class="card lab-card locked"><div class="card-head">${ico(icon, 'ico big')}<div class="card-main"><div class="card-title">${title}</div>
        <div class="card-sub">S’ouvre avec le chantier « ${PROJECTS[pid].name} » (carte « La station »).</div></div></div></div>`;
}

// ---------------- élever ----------------
function breedCard() {
    if (!G.breedOpen()) return lockedCard('breeding', ['animal', 'cow'], 'Élever des animaux');
    const running = state.genetics.breeds
        .map(b => {
            const A = G.animalByUid(b.a),
                B = G.animalByUid(b.b);
            return `<div class="lab-run">${ico(['animal', b.type], 'ico big')}<span class="card-sub">${esc(A ? A.name : '?')} et ${esc(B ? B.name : '?')}</span>
                <span class="lab-wait">${ico(['ui', 'clock'])}${timer(b.until)}${G.herdFull() ? ' · il faut une place au pré !' : ''}</span></div>`;
        })
        .join('');
    const pens = G.breedSlots();
    const head = `<div class="card-head">${ico(['animal', 'cow'], 'ico big')}<div class="card-main"><div class="card-title">Élever des animaux</div>
        <div class="card-sub">Deux adultes de la même espèce : le petit tient de l’un et de l’autre (parfois des jumeaux), et naît dans un pré qui a de la place.${pens > 1 ? ` ${pens} enclos.` : ''}</div></div></div>`;
    if (!G.breedFree()) return `<div class="card lab-card">${head}${running}</div>`;
    const sel = (ui.sel.breed = ui.sel.breed || {});
    const A = G.animalByUid(sel.a),
        B = G.animalByUid(sel.b);
    const ready = G.breedable(A, B) && !G.breeding(sel.a) && !G.breeding(sel.b);
    const type = (A || B || {}).type;
    // 1.230 : le but de la naissance, gardé d'une fois sur l'autre
    const aims = type ? G.breedAims(type) : [];
    const aim = aims.includes(state.genetics.aim) ? state.genetics.aim : null;
    const aimHtml = type
        ? `<div class="set-sub">Viser un caractère</div><div class="chips-row wrap">${[null, ...aims]
              .map(k => {
                  const t = ANIMAL_TRAITS.find(x => x.id === k);
                  return `<button class="pick-chip${aim === k ? ' on' : ''}" data-act="breedAim" data-k="${k || ''}">${k ? ico(t ? t.icon : ['animal', type]) : ''}${k ? G.aimName(k) : 'Aucun'}</button>`;
              })
              .join('')}</div>`
        : '';
    let preview = '';
    if (ready) {
        const P = G.crossPreview(A.g, B.g, 'animal', 200, aim);
        preview = `<div class="lab-odds">${aim && aim !== 'robe' ? chance(`${G.aimName(aim)} en progrès`, P.aimed, 'ok') : ''}${chance('Mieux que les parents', P.better, 'now')}${chance('Robe originale', P.robe, 'stock')}${chance('Gènes tous stables', P.stable)}</div>
            <div class="lab-ranges">${ANIMAL_TRAITS.filter(t => !t.extra)
                .map(t => {
                    const [lo, hi] = P.range[t.id];
                    return `<span class="chip" title="${t.name}">${ico(t.icon)}${lo === hi ? lo : `${lo} à ${hi}`}</span>`;
                })
                .join('')}</div>`;
    }
    const one = !!A !== !!B;
    const mate = one && G.bestMate((A || B).uid, aim);
    return `<div class="card lab-card">${head}${running}
        <div class="lab-pair">${parentSlot('a', sel.a, 'animal')}<span class="lab-x">×</span>${parentSlot('b', sel.b, 'animal')}</div>
        ${one ? (mate ? btn('Meilleur partenaire', { act: 'bestMate', kind: 'gold', size: 'sm', wide: true, icon: ['ui', 'heart'] }) : `<p class="state-line">Aucun autre adulte disponible pour cette espèce.</p>`) : ''}
        ${aimHtml}${preview}
        ${
            type && G.herdFull(type)
                ? '<p class="state-line">Plus de place pour le petit : agrandissez l’enclos, ajoutez un pré ou vendez une bête.</p>'
                : btn(`Faire naître · ${fmt(G.breedCost())}${ico(['ui', 'coin'])}`, {
                      act: 'startBreed',
                      kind: ready ? 'green' : '',
                      wide: true,
                      disabled: !ready,
                  })
        }</div>`;
}
// 1.264 : les dernières naissances, et ce que chaque petit a gagné sur ses parents
function bornCard() {
    const list = G.lastBorn();
    if (!list.length) return '';
    return `${section('Dernières naissances')}<div class="list">${list
        .map(
            ({ a, up }) =>
                `<button class="row" data-act="open" data-sheet="animal" data-i="${state.animals.indexOf(a)}"><span class="ico">${animalArt(a.type, a.g, '', G.isAdult(a) ? undefined : 0)}</span><span class="row-main"><span>${esc(a.name)}</span><small>${ANIMALS[a.type].name} · gén. ${a.gen}${up.length ? '' : ' · rien de plus que ses parents'}</small></span>${gainChips(a.g, up, ANIMAL_TRAITS)}</button>`,
        )
        .join('')}</div>`;
}
// 1.230 : les bêtes dont tous les gènes sont stables, prêtes à devenir une race
function raceReadyCard() {
    const list = G.raceReady();
    if (!list.length) return '';
    const pg = page('raceReady', list, 6, { foot: true });
    return `${section('Prêtes à fixer', `<small>${list.length}</small>`)}${pg.top}<div class="list">${pg.items
        .map(
            a =>
                `<button class="row" data-act="open" data-sheet="animal" data-i="${state.animals.indexOf(a)}"><span class="ico">${animalArtOf(a)}</span><span class="row-main"><span>${esc(a.name)}</span><small>${ANIMALS[a.type].name} · gén. ${a.gen}${G.animalGain(a) ? ` · +${G.animalGain(a)} en gènes` : ''}</small></span></button>`,
        )
        .join('')}</div>${pg.more}`;
}

// ---------------- 1.64 : trier une longue liste de créations par espèce ----------------
// les puces : toutes, les fixées (s'il y en a et pas toutes), puis une par espèce (les plus nombreuses d'abord)
function byBase(key, all, baseOf = v => v.base, nameOf = b => ITEMS[b].name) {
    const counts = {};
    all.forEach(v => (counts[baseOf(v)] = (counts[baseOf(v)] || 0) + 1));
    const fixed = all.filter(v => v.fixed).length;
    const opts = [
        ['all', 'Toutes', all.length],
        ...(fixed && fixed < all.length ? [['fixed', 'Fixées', fixed]] : []),
        ...Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .map(([b, n]) => [b, nameOf(b), n]),
    ];
    if (opts.length <= 2 && all.length <= 12) return { f: 'all', list: all, chips: '' };
    const cur = ui.sel.filt && ui.sel.filt[key];
    const f = cur && opts.some(o => o[0] === cur) ? cur : 'all';
    const list = f === 'all' ? all : f === 'fixed' ? all.filter(v => v.fixed) : all.filter(v => baseOf(v) === f);
    // 1.64.3 : au-delà de quelques espèces, une liste déroulante plutôt que des lignes de puces
    return { f, list, chips: opts.length <= 5 ? filterChips(key, opts, f) : filterSelect(key, opts, f, 'Espèce') };
}

// ---------------- mes variétés ----------------
function varTile(v) {
    const seeds = state.genetics.seeds[v.id] || 0,
        stock = state.genetics.stock[v.id] || 0;
    const pref = G.preferOf(v.base) === v.id;
    return `<button class="v-tile${v.fixed ? ' fixed' : ''}${G.canFix(v) ? ' can-fix' : ''}" data-act="open" data-sheet="variety" data-id="${v.id}">
        <span class="v-art">${varArt(v)}</span><b>${pref ? ico(['ui', 'star']) : ''}${esc(G.varName(v))}</b>${flavorMini(v.g)}
        <small>${v.fixed ? `${ico(['ui', 'trophy'])}Fixée` : `Gén. ${v.gen} · ${pct(G.stability(v.g))} stable`}</small>${goalPct(v.g)}
        <span class="v-counts">${seeds ? `<span>${ico(['ui', 'packet'])}${seeds}</span>` : ''}${stock ? `<span>${ico(['item', v.base])}${stock}</span>` : ''}</span></button>`;
}
function varietiesBlock() {
    const goal = G.goalOf();
    const all = G.varieties().sort((a, b) => (goal ? G.goalScore(b.g) - G.goalScore(a.g) : 0) || b.fixed - a.fixed || b.born - a.born);
    if (!all.length) return G.plantLabOpen() ? empty('Aucune variété pour le moment : faites votre premier croisement !') : '';
    // 1.64 : par espèce, et par paquets de 12
    const { f, list } = byBase('labVars', all);
    const q = queryOf('labVars');
    const found = list.filter(v => matchQ(q, G.varName(v), ITEMS[v.base].name));
    const pg = page('labVars:' + f, found, 20);
    return `${found.length ? '' : noHit('labVars', 'Aucune variété de cette espèce.')}${pg.top}<div class="v-grid">${pg.items.map(varTile).join('')}</div>${pg.more}`;
}
// la recherche et le tri par espèce, dans leur propre bloc (ils gardent le clavier et la liste déroulante pendant qu'on s'en sert)
function varToolsBlock() {
    const all = G.varieties();
    if (!all.length) return '';
    const { chips } = byBase('labVars', all);
    return (all.length > 20 ? searchBox('labVars', 'Chercher une variété') : '') + chips;
}

// ---------------- 1.45.2 : le concours du potager (l'ancien Salon, pour les variétés) ----------------
function salonCard() {
    if (!G.potagerOpen()) return '';
    const s = state.genetics.salon;
    const crit = G.salonCrit();
    if (!s || !crit) return '';
    const rows = [...s.rivals, ...(s.entry ? [{ name: `${s.entry.name} (vous)`, score: s.entry.score, you: true }] : [])]
        .sort((a, b) => b.score - a.score)
        .map((r, k) => `<li class="${r.you ? 'me' : ''}"><b>${k + 1}</b><span>${esc(r.name)}</span><em>${String(r.score).replace('.', ',')}</em></li>`)
        .join('');
    return `<div class="card salon-card"><div class="card-head">${ico(crit.icon, 'ico big')}<div class="card-main"><div class="card-title">Le concours du potager</div>
        <div class="card-sub">${crit.name} · se termine dans ${timer(s.end)}</div></div></div>
        <ol class="ranking">${rows}</ol>
        <p class="card-sub">Présentez votre meilleure variété. Premier prix : ${GX.salonRuban} ruban (${GX.salonFirstRuban} la première fois pour ce critère) et des pièces.</p>
        ${btn(s.entry ? 'Changer de variété' : 'Inscrire une variété', { act: 'open', data: { sheet: 'salonPick' }, kind: s.entry ? '' : 'gold', wide: true })}</div>`;
}

// 1.120 : le catalogue de semences
function catHtml() {
    if (!G.catOpen()) return '';
    G.catTick();
    const ids = G.catIds();
    const orders = G.catOrders();
    const seeds = id => state.genetics.seeds[id] || 0;
    const listed = ids
        .map(id => {
            const v = G.variety(id);
            return `<div class="cut-row"><span class="cat-line"><span class="ico">${packArt(v)}</span><span><b>${esc(G.varName(v))}</b> <small>${seeds(id)} graine${seeds(id) > 1 ? 's' : ''} · réputation ×${String(Math.round(G.meritMult(v) * 100) / 100).replace('.', ',')}</small></span></span>${btn('Retirer', { act: 'catToggle', data: { id }, size: 'sm', kind: 'ghost' })}</div>`;
        })
        .join('');
    const ord = orders
        .map(o => {
            const v = G.variety(o.vid);
            const ok = seeds(o.vid) >= o.n;
            return `<div class="cut-row"><span class="cat-line"><span class="ico">${packArt(v)}</span><span><b>${esc(o.who)}</b> <small>${o.n} graines de ${esc(G.varName(v))} · ${fmt(G.catPay(v, o.n))}${ico(['ui', 'coin'])}</small></span></span>${btn(ok ? 'Livrer' : `${seeds(o.vid)}/${o.n}`, { act: 'catDeliver', data: { id: o.id }, kind: ok ? 'green' : '', size: 'sm' })}</div>`;
        })
        .join('');
    return `<div class="card cat-card"><div class="card-head">${ico(['ui', 'packet'], 'ico big')}<div class="card-main"><div class="card-title">Mon catalogue de semences</div>
        <div class="card-sub">${ids.length}/${SEEDCAT.slots} variétés · une commande des voisins toutes les deux heures, même absent (trois en attente au plus)</div></div></div>
        ${listed || '<p class="card-sub">Inscrivez vos variétés fixées : les voisins commanderont leurs graines.</p>'}
        ${btn(ids.length ? 'Changer les variétés' : 'Choisir des variétés', { act: 'open', data: { sheet: 'catPick' }, kind: ids.length ? '' : 'gold', wide: true })}</div>
        ${ord ? section('Commandes de graines') + `<div class="card">${ord}</div>` : ids.length ? '<p class="empty">Pas encore de commande : elles arrivent toutes les deux heures.</p>' : ''}
        ${hint('Le prix d’une commande monte avec la réputation de la variété : chaque caractère au-dessus de l’espèce (saveurs, pousse, soif, froid, rendement) l’augmente. Les graines viennent des récoltes de la variété, ou du rachat dans « Mes créations ».')}`;
}
defineSheet('catPick', {
    title: 'Mon catalogue',
    render() {
        const list = G.catChoices().sort((a, b) => G.varMerit(b) - G.varMerit(a));
        if (!list.length) return empty('Fixez d’abord une variété au laboratoire.');
        return `<p class="card-sub center">${G.catIds().length}/${SEEDCAT.slots} variétés. Les plus réputées sont en haut.</p><div class="list">${list
            .map(v => {
                const on = G.inCat(v.id);
                return `<button class="row${on ? ' on' : ''}" data-act="catToggle" data-id="${v.id}"><span class="ico">${packArt(v)}</span><span class="row-main"><span>${esc(G.varName(v))}</span><small>réputation ×${String(Math.round(G.meritMult(v) * 100) / 100).replace('.', ',')} · ${state.genetics.seeds[v.id] || 0} graines</small></span><b>${on ? '✓' : '+'}</b></button>`;
            })
            .join('')}</div>`;
    },
});

function renderLab(el) {
    G.ensureGenetics();
    if (!G.geneticsOpen()) {
        blocks(el, [['closed', closedCard()]]);
        return;
    }
    const junk = G.plantLabOpen() ? G.junkVarieties().length : 0;
    // 1.73 : des onglets : croiser (et les portées), élever (1.230), mes variétés, le concours
    const litters = littersHtml();
    const plantes = lieuLa('labo'),
        betes = lieuLa('selection');
    const T = innerTabs(
        'lab',
        [
            ...(plantes ? [['cross', 'Croiser', null, litters ? 1 : 0]] : []),
            ...(betes ? [['breed', 'Élever', null, 0]] : []),
            ...(plantes
                ? [
                      ['vars', 'Variétés', null, 0],
                      ['salon', 'Concours', null, 0],
                  ]
                : []),
            ...(plantes && G.catOpen() ? [['cat', 'Catalogue', null, G.catReady()]] : []),
        ],
        plantes ? 'cross' : 'breed',
    );
    const t = T.cur;
    blocks(el, [
        ['tabs', T.html],
        ['litters', t === 'cross' ? litters : ''],
        ['goal', t === 'cross' ? goalCard() : ''],
        ['chef', t === 'cross' ? chefCard() : ''],
        ['cross', t === 'cross' ? crossCard() : ''],
        ['breed', t === 'breed' ? breedCard() : ''],
        ['born', t === 'breed' ? bornCard() : ''],
        ['raceReady', t === 'breed' ? raceReadyCard() : ''],
        [
            'races',
            t === 'breed' && Object.keys(state.genetics.races).length
                ? section(`Mes races`, btn('Mes créations', { act: 'races', size: 'sm', icon: ['ui', 'trophy'] }))
                : '',
        ],
        [
            'breedHint',
            t === 'breed' && G.breedOpen()
                ? hint(
                      'Le caractère visé passe plus souvent aux petits, et gagne parfois un point. Pour fixer une race : au moins trois générations, et des gènes tous identiques par paires. Croisez entre eux les petits d’une même famille pour y arriver.',
                  )
                : '',
        ],
        [
            'h1',
            t === 'vars'
                ? section(
                      'Mes variétés',
                      (junk ? btn(`Composter ${junk} sans intérêt`, { act: 'compostJunk', size: 'sm', kind: 'ghost' }) : '') +
                          (G.fixedVarieties().length || Object.keys(state.genetics.races).length
                              ? btn('Mes créations', { act: 'open', data: { sheet: 'creations' }, size: 'sm', icon: ['ui', 'trophy'] })
                              : ''),
                  )
                : '',
        ],
        ['varSearch', t === 'vars' ? varToolsBlock() : ''],
        ['vars', t === 'vars' ? varietiesBlock() : ''],
        ['cat', t === 'cat' ? catHtml() : ''],
        ['salon', t === 'salon' ? salonCard() || emptyGo('Le concours du potager s’ouvre avec vos premières variétés.', 'Croiser des plantes', 'machines/lab#cross') : ''],
        [
            'hint',
            t === 'vars'
                ? hint(
                      'Une variété se sème comme son espèce (graines dans la barre du champ, ou plantations de l’île), ou à sa place si vous la semez par défaut. Elle garde son goût dans les plats et dans les bières. Pour la fixer : recroisez-la avec elle-même jusqu’à ce que tous ses gènes soient identiques par paires, puis nommez-la au laboratoire.',
                  )
                : '',
        ],
    ]);
}
defineView('machines/lab', renderLab);

// ---------------- choisir un parent ----------------
defineSheet('parentPick', {
    title: o => (o.kind === 'animal' ? 'Choisir un adulte' : 'Choisir une plante'),
    render(o) {
        if (o.kind === 'animal') {
            const other = G.animalByUid((ui.sel.breed || {})[o.slot === 'a' ? 'b' : 'a']);
            const all = state.animals.filter(a => G.isAdult(a) && !a.sick && !G.breeding(a.uid) && (!other || (a.type === other.type && a !== other)));
            if (!all.length) return empty('Aucun adulte disponible.');
            // 1.230 : une recherche, un tri par espèce et des pages, comme pour les plantes
            const { f, list, chips } = other
                ? { f: other.type, list: all, chips: '' }
                : byBase(
                      'ppA',
                      all,
                      a => a.type,
                      t => ANIMALS[t].name,
                  );
            const q = queryOf('ppA');
            const found = list
                .filter(a => matchQ(q, a.name, ANIMALS[a.type].name))
                .sort((a, b) => ANIMALS[a.type].name.localeCompare(ANIMALS[b.type].name, 'fr') || G.animalGain(b) - G.animalGain(a));
            const pg = page('ppA:' + f, found, 15, { foot: true });
            return [
                ['tools', (all.length > 12 ? searchBox('ppA', 'Chercher une bête ou une espèce') : '') + chips],
                [
                    'beasts',
                    found.length
                        ? `${pg.top}<div class="pick-grid animals">${pg.items
                              .map(
                                  a =>
                                      `<button class="pick-cell" data-act="setParent" data-kind="animal" data-slot="${o.slot}" data-id="${a.uid}"><span class="pc-art">${animalArtOf(a)}</span><b>${esc(a.name)}</b><small>${ANIMALS[a.type].name}${a.gen ? ` · gén. ${a.gen}` : ''}${G.animalGain(a) ? ` · +${G.animalGain(a)}` : ''}</small></button>`,
                              )
                              .join('')}</div>${pg.more}`
                        : noHit('ppA', 'Aucune bête de cette espèce.'),
                ],
            ];
        }
        const list = G.plantParents();
        const vars = list.filter(p => G.variety(p)),
            wild = list.filter(p => !G.variety(p));
        const cell = p => {
            const v = G.variety(p);
            const g = G.parentGenome(p);
            const fl = G.FLAVOR_IDS.map((k, j) => [k, G.traitOf(g, k), j])
                .filter(x => x[1] >= 3)
                .map(x => `${ico(PLANT_TRAITS[x[2]].icon)}${x[1]}`)
                .join(' ');
            return `<button class="pick-cell" data-act="setParent" data-kind="plant" data-slot="${o.slot}" data-id="${p}"><span class="pc-art">${parentArt(p)}</span><b>${v ? esc(G.varName(v)) : ITEMS[p].name}</b><small>${fl || '—'}</small></button>`;
        };
        // 1.64.3 : recherche + tri par espèce + 1.186 : filtre par famille (Champs / Verger / Champis)
        const q = queryOf('pp');
        const kindOf = p => {
            const v = G.variety(p);
            return G.varKind(v ? v.base : p);
        };
        const nCrop = list.filter(p => kindOf(p) === 'crop').length;
        const nTree = list.filter(p => kindOf(p) === 'tree').length;
        const nChampi = list.filter(p => kindOf(p) === 'champi').length;
        const kindOpts = [
            ['all', 'Toutes', list.length],
            ['crop', 'Champs', nCrop],
            ['tree', 'Verger', nTree],
            ['champi', 'Champis', nChampi],
        ];
        const kindF = filterOf('ppKind', kindOpts);
        const kindChips = nTree || nChampi ? filterChips('ppKind', kindOpts, kindF) : '';
        const matchKind = baseId => kindF === 'all' || G.varKind(baseId) === kindF;
        const vObjs = vars.map(p => G.variety(p)).filter(v => matchKind(v.base));
        const { f, list: vList, chips } = byBase('pp', vObjs);
        const vf = vList.filter(v => matchQ(q, G.varName(v), ITEMS[v.base].name));
        const wf = wild.filter(p => matchKind(p) && matchQ(q, ITEMS[p].name) && (f === 'all' || f === 'fixed' || p === f));
        const vpg = page('pp:v:' + kindF + ':' + f, vf, 18),
            wpg = page('pp:w:' + kindF + ':' + f, wf, 18);
        return [
            ['tools', (list.length > 24 ? searchBox('pp', 'Chercher une plante, un arbre ou un champignon') : '') + kindChips + chips],
            [
                'vars',
                vf.length
                    ? `${section('Mes variétés', `<small>${vf.length}</small>`)}${vpg.top}<div class="pick-grid">${vpg.items.map(v => cell(v.id)).join('')}</div>${vpg.more}`
                    : '',
            ],
            [
                'wild',
                wf.length
                    ? `${section('Espèces', `<small>${wf.length}</small>`)}${wpg.top}<div class="pick-grid">${wpg.items.map(cell).join('')}</div>${wpg.more}`
                    : vf.length
                      ? ''
                      : noHit('pp', 'Rien dans ce filtre.'),
            ],
        ];
    },
});

// ---------------- la fiche d'une variété ----------------
// ce que ses gènes de culture lui apportent au champ (1.7)
function fieldGenes(v) {
    const t = k => G.traitOf(v.g, k) - 2;
    const out = [];
    if (t('speed') > 0) out.push(`pousse ${Math.round(t('speed') * GX.geneSpeed * 100)} % plus vite`);
    if (t('drought') > 0) out.push(`s’arrose seule ${Math.round(t('drought') * GX.geneDrought * 100)} % du temps`);
    if (t('hardy') > 0) out.push(`+${Math.round(t('hardy') * GX.geneHardy * 100)} % hors saison`);
    if (t('yield') > 0) out.push(`+${Math.round(t('yield') * GX.geneYield * 100)} % de récolte`);
    return out;
}
defineSheet('variety', {
    title: o => {
        const v = G.variety(o.id);
        return v ? esc(G.varName(v)) : '';
    },
    render(o) {
        const v = G.variety(o.id);
        if (!v) return empty('Cette variété n’existe plus.');
        const seeds = state.genetics.seeds[v.id] || 0,
            stock = state.genetics.stock[v.id] || 0;
        const stab = G.stability(v.g);
        const vk = G.varKind(v.base);
        const dBase = ITEMS[v.base];
        const island = dBase.island;
        const where =
            vk === 'champi'
                ? ' (à la champignonnière)'
                : vk === 'tree'
                  ? dBase.asie
                      ? ' (verger des Terres d’Asie)'
                      : dBase.nord
                        ? ' (verger du Grand Nord)'
                        : dBase.oasis
                          ? ' (verger de l’oasis)'
                          : island
                            ? ' (verger de l’île)'
                            : ' (au verger)'
                  : dBase.asie
                    ? ' (aux Terres d’Asie)'
                    : dBase.nord
                      ? ' (au Grand Nord)'
                      : dBase.oasis
                        ? ' (à l’oasis)'
                        : island
                          ? ' (sur l’île)'
                          : '';
        const unit = vk === 'champi' ? 'spore' : 'graine';
        const lines = [
            `${ico(['item', v.base])}Pousse comme : <b>${dBase.name.toLowerCase()}</b>${where}`,
            `${ico(['ui', 'star'])}Apparence : ${looksText(v.g)}${v.mut ? ' · mutation' : ''}`,
            `${ico(['ui', 'packet'])}${seeds} ${unit}${seeds > 1 ? 's' : ''} · ${ico(['item', v.base])}${stock} en stock · se vend ×${String(Math.round(G.varietyMult(v) * 100) / 100).replace('.', ',')}${varRankChips(v.id)}`,
            ...(G.preferOf(v.base) === v.id
                ? [
                      `${ico(['ui', 'star'])}Utilisée par défaut à la place de l’espèce${v.fixed && G.seedbankOpen() ? ` (${unit}s rachetées toutes seules)` : ''}`,
                  ]
                : []),
            ...(fieldGenes(v).length
                ? [`${ico(['ui', 'basket'])}${vk === 'champi' ? 'En galerie' : vk === 'tree' ? 'Au verger' : 'Au champ'} : ${fieldGenes(v).join(', ')}`]
                : []),
            ...(G.goalOf() ? [`${ico(['ui', 'search'])}But : ${pct(G.goalScore(v.g))}`] : []),
        ];
        const sowLabel = vk === 'champi' ? 'Ensemencer en galerie' : vk === 'tree' ? 'Planter au verger' : 'Semer';
        const actionsHtml = [
            seeds || (vk !== 'crop' && v.fixed && G.seedbankOpen())
                ? btn(sowLabel, { act: 'sowVariety', data: { id: v.id }, kind: 'green', icon: ['ui', 'packet'] })
                : '',
            !v.fixed && G.crossFree()
                ? btn(plantAim() ? `Recroiser · ${G.plantAimName(plantAim()).toLowerCase()}` : 'Recroiser avec elle-même', {
                      act: 'selfCross',
                      data: { id: v.id },
                      icon: ['ui', 'loop'],
                  })
                : '',
            (!dBase.island || vk === 'tree' || vk === 'champi') && (seeds || (v.fixed && G.seedbankOpen()))
                ? btn(G.preferOf(v.base) === v.id ? 'Ne plus utiliser par défaut' : `Par défaut pour ${dBase.name.toLowerCase()}`, {
                      act: 'preferVar',
                      data: { id: v.id },
                      icon: ['ui', 'star'],
                  })
                : '',
            G.plantLabOpen() ? btn('Croiser avec…', { act: 'crossWith', data: { id: v.id }, icon: ['ui', 'flowers'] }) : '',
            G.labOpen() && !v.analyzed
                ? btn(`Analyser · ${fmt(G.analyzeCost())}${ico(['ui', 'coin'])}`, { act: 'analyze', data: { id: v.id }, icon: ['ui', 'search'] })
                : '',
            stock ? btn(`Vendre ${stock} · ${fmt(G.varietyValue(v))}${ico(['ui', 'coin'])}`, { act: 'sellVariety', data: { id: v.id }, kind: 'gold' }) : '',
            v.fixed && G.seedbankOpen()
                ? btn(`5 ${unit}s · ${fmt(G.seedPrice(v) * 5)}${ico(['ui', 'coin'])}`, { act: 'buyVarSeeds', data: { id: v.id }, kind: 'green' })
                : '',
        ].join('');
        const fix = v.fixed
            ? `<p class="card-sub center">${ico(['ui', 'trophy'])} Variété fixée : elle fait partie de vos créations.</p>`
            : `<div class="fix-box"><div class="fix-head"><span>Stabilité</span>${bar(stab, 'fix-bar')}<b>${pct(stab)}</b></div>
                <p class="card-sub">${
                    G.canFix(v)
                        ? 'Tous ses gènes sont identiques par paires : vous pouvez la fixer et lui donner un nom.'
                        : !G.labOpen()
                          ? 'Pour fixer une variété, il faut le laboratoire de la station.'
                          : v.gen < GX.fixGen
                            ? `Génération ${v.gen} : il en faut au moins ${GX.fixGen}. Recroisez-la avec elle-même.`
                            : 'Encore des gènes mélangés : recroisez-la avec elle-même et gardez les meilleures.'
                }</p>
                ${G.canFix(v) ? `<div class="rename"><input type="text" maxlength="22" id="fix-name" placeholder="Son nom" value="${esc(G.varName(v))}">${btn('Fixer', { act: 'fixVariety', data: { id: v.id }, kind: 'gold', size: 'sm' })}</div>` : ''}</div>`;
        return `<div class="variety-card">
            <div class="tree-art var-art">${varPlantArt(v)}</div>
            <div class="animal-kind">${v.fixed ? 'Création' : `Hybride · génération ${v.gen}`}${renameBtn('variety', v.id, 'Renommer la variété')}</div>
            <div class="lines">${lines.map(l => `<div class="line"><div>${l}</div></div>`).join('')}</div>
            ${plantTraits(v.g, v.analyzed)}
            ${v.lin ? `<div class="set-sub">Sa lignée</div>${lineageHtml({ lin: v.lin, me: G.lineSnap(v) })}` : ''}
            ${v.analyzed ? '' : `<p class="card-sub center">« ? » : la version cachée de chaque gène${G.labOpen() ? ', révélée par une analyse' : ''}.</p>`}
            ${fix}
            <div class="row-btns wrap">${actionsHtml}</div>
            ${v.fixed ? `<div class="row-btns">${btn('Supprimer cette création', { act: 'deleteVariety', data: { id: v.id }, kind: 'red', size: 'sm' })}</div>` : `<div class="row-btns">${btn('Jeter cette variété', { act: 'discardVariety', data: { id: v.id }, kind: 'red', size: 'sm' })}</div>`}
        </div>`;
    },
});

// ---------------- mes créations ----------------
defineSheet('creations', {
    title: 'Mes créations',
    render() {
        const allVars = G.fixedVarieties(),
            allRaces = Object.values(state.genetics.races);
        if (!allVars.length && !allRaces.length)
            return emptyGo('Fixez une variété ou une race au laboratoire : elle viendra ici, avec le nom que vous lui donnez.', 'Aller au labo', 'machines/lab');
        // 1.64 : des cartes courtes (le détail des goûts est dans la fiche), par espèce et par paquets
        const kOpts = [
            ['v', 'Variétés', allVars.length],
            ['r', 'Races', allRaces.length],
        ];
        const kind = allVars.length && allRaces.length ? filterOf('creaKind', kOpts) : allVars.length ? 'v' : 'r';
        const kindChips = allVars.length && allRaces.length ? filterChips('creaKind', kOpts, kind) : '';
        const vb = kind === 'v' ? byBase('creaVars', allVars) : null;
        const rb =
            kind === 'r'
                ? byBase(
                      'creaRaces',
                      allRaces,
                      r => r.type,
                      t => ANIMALS[t].name,
                  )
                : null;
        const q = queryOf('crea');
        const vl = vb ? vb.list.filter(v => matchQ(q, v.name, ITEMS[v.base].name)) : [];
        const rl = rb ? rb.list.filter(r => matchQ(q, r.name, ANIMALS[r.type].name)) : [];
        const vpg = vb ? page('creaVars:' + vb.f, vl, 15) : { items: [], more: '' };
        const rpg = rb ? page('creaRaces:' + rb.f, rl, 15) : { items: [], more: '' };
        const vars = vpg.items,
            races = rpg.items;
        const vHtml = vars
            .map(
                v => `<div class="card crea-card"><span class="crea-art">${varArt(v)}</span><div class="card-main"><div class="card-title">${esc(v.name)}${renameBtn('variety', v.id, 'Renommer la variété')}</div>
                <div class="card-sub">${ITEMS[v.base].name} · ${looksText(v.g)}</div>${flavorMini(v.g)}</div>
                <div class="card-side col">${G.seedbankOpen() ? btn(`5 graines · ${fmt(G.seedPrice(v) * 5)}${ico(['ui', 'coin'])}`, { act: 'buyVarSeeds', data: { id: v.id }, size: 'sm', kind: 'green' }) : ''}${btn('Fiche', { act: 'open', data: { sheet: 'variety', id: v.id }, size: 'sm' })}</div></div>`,
            )
            .join('');
        const rHtml = races
            .map(
                r => `<div class="card crea-card"><span class="crea-art">${animalArt(r.type, r.g)}</span><div class="card-main"><div class="card-title">${esc(r.name)}${renameBtn('race', r.id, 'Renommer la race')}</div>
                <div class="card-sub">${ANIMALS[r.type].name} · ${looksText(r.g)} · +${G.animalGain({ type: r.type, g: r.g })} en gènes</div></div>
                <div class="card-side col">${G.seedbankOpen() ? btn(`Un petit · ${fmt(G.racePrice(r))}${ico(['ui', 'coin'])}`, { act: 'buyRaceBaby', data: { id: r.id }, size: 'sm', kind: 'green' }) : ''}${btn('Supprimer', { act: 'deleteRace', data: { id: r.id }, size: 'sm', kind: 'red' })}</div></div>`,
            )
            .join('');
        const many = allVars.length + allRaces.length > 15;
        return [
            ['kind', kindChips],
            ['search', (many ? searchBox('crea', 'Chercher une création') : '') + (vb ? vb.chips : rb ? rb.chips : '')],
            [
                'list',
                `${q && !vl.length && !rl.length ? noHit('crea') : ''}${vb ? section('Variétés', `<small>${allVars.length}</small>`) + vpg.top + `<div class="list">${vHtml}</div>${vpg.more}` : ''}${rb ? section('Races', `<small>${allRaces.length}</small>`) + rpg.top + `<div class="list">${rHtml}</div>${rpg.more}` : ''}
            ${G.seedbankOpen() ? '' : hint('Avec le conservatoire des semences (carte « La station »), vous pourrez racheter graines et petits de vos créations.')}`,
            ],
        ];
    },
});

// ---------------- inscrire au Salon ----------------
defineSheet('salonPick', {
    title: 'Inscrire au concours du potager',
    render() {
        const crit = G.salonCrit();
        const list = G.salonCandidates().sort((a, b) => b.score - a.score);
        if (!crit) return '';
        return `<p class="card-sub center">${crit.name} : la note de chaque création pour ce critère.</p>${
            list.length
                ? `<div class="list">${list
                      .slice(0, 30)
                      .map(
                          c =>
                              `<button class="row" data-act="enterSalon" data-id="${c.id}"><span class="row-main"><span>${esc(c.name)}</span></span><b>${String(c.score).replace('.', ',')}</b></button>`,
                      )
                      .join('')}</div>`
                : empty(crit.kind === 'plant' ? 'Aucune variété à présenter : croisez des plantes au labo.' : 'Aucun animal à présenter pour ce critère.')
        }`;
    },
});

// 1.119 : la fiche d'un ancêtre de la lignée, avec ses caractères et ceux de ses parents
defineSheet('lnNode', {
    title: () => esc((ui.sel.lnNode || {}).n || 'Ancêtre'),
    render() {
        const x = ui.sel.lnNode;
        if (!x) return '';
        const pic = x.t ? animalArt(x.t, x.g) : x.g ? genWrap(art('item', x.b), x.g) : art('item', x.b);
        const kind = x.t ? (ANIMALS[x.t] ? ANIMALS[x.t].name : '') : ITEMS[x.b] ? ITEMS[x.b].name : '';
        const gen = x.gen ? `génération ${x.gen}` : x.t === 'horse' ? 'd’origine' : 'sauvage';
        const tr = nodeTraits(x);
        const par = (x.lin || [])
            .filter(Boolean)
            .map(nodeTraits)
            .filter(l => l.length);
        const pv = (l, id) => {
            const o = l.find(q => q.t.id === id);
            return o ? o.v : 0;
        };
        const rows = tr
            .map(({ t, v }) => {
                const pips = Array.from({ length: 5 }, (_, k) => `<i class="${k < v ? 'on' : ''}"></i>`).join('');
                const from = par.map(l => pv(l, t.id));
                const up = from.length === 2 && v > Math.max(...from);
                return `<div class="tr">${ico(t.icon)}<span class="tr-name">${t.name}${up ? ' <b class="ln-up">↑</b>' : ''}</span><span class="tr-pips">${pips}</span>${from.length ? `<small class="tr-al">${from.join(' · ')}</small>` : ''}</div>`;
            })
            .join('');
        return `<div class="ln-sheet center"><span class="ln-art big">${pic}</span><p class="card-sub">${esc(kind)} · ${gen}</p></div>
            ${tr.length ? `<div class="traits">${rows}</div>${par.length ? '<p class="card-sub center">À droite, ce que valaient ses deux parents ; ↑ : mieux que l’un et l’autre.</p>' : ''}` : '<p class="card-sub center">Ses caractères n’ont pas été notés : cet ancêtre est né avant la version 1.119. Ceux des prochains croisements le seront.</p>'}`;
    },
});

export function setupLab() {
    actions({
        catToggle: (el, d) => G.toggleCat(d.id),
        catDeliver: (el, d) => G.deliverCat(d.id, el),
        lnNode: (el, d) => {
            const x = lineNodeAt(+d.i);
            if (!x) return;
            ui.sel.lnNode = x;
            openSheet('lnNode');
        },
        goStation: () => {
            ui.sel.map = 'station';
            ui.sel.proj = 'pollination';
            go('village/village#story');
        },
        pickParent: (el, d) => openSheet('parentPick', { kind: d.kind, slot: d.slot }),
        setParent: (el, d) => {
            const sel = d.kind === 'animal' ? (ui.sel.breed = ui.sel.breed || {}) : (ui.sel.cross = ui.sel.cross || {});
            sel[d.slot] = d.id;
            closeSheet('parentPick');
        },
        startCross: el => {
            const s = ui.sel.cross || {};
            if (G.startCross(s.a, s.b, el, plantAim())) ui.sel.cross = {};
        },
        plantAim: (el, d) => {
            state.genetics.paim = d.k || null;
            closeSheet('aimPick');
        },
        bestPlant: () => {
            const s = ui.sel.cross || {};
            const slot = s.a ? 'b' : 'a';
            const m = G.bestPlantMate(s.a || s.b, plantAim());
            if (m) s[slot] = m;
        },
        finishCross: el => G.finishCross(el),
        keepSeedling: (el, d) => {
            const v = G.keepSeedling(d.l, +d.k, el);
            if (v) openSheet('variety', { id: v.id });
        },
        dropLitter: (el, d) => {
            if (!confirmTap('drop' + d.l, el, 'Touchez encore pour tout composter')) return QUIET;
            G.dropLitter(d.l);
        },
        aimGoal: (el, d) => {
            G.setGoal(d.from || null);
            if (d.from) go('machines/lab');
        },
        planCross: el => {
            const p = G.goalPlan();
            if (p && p.a && G.startCross(p.a, p.b, el, p.aim)) ui.sel.cross = {};
        },
        compostJunk: el => {
            if (!confirmTap('compostJunk', el, 'Touchez encore pour composter')) return QUIET;
            G.compostJunk();
        },
        preferVar: (el, d) => G.setPrefer(d.id),
        startBreed: el => {
            const s = ui.sel.breed || {};
            if (G.startBreed(s.a, s.b, el, state.genetics.aim)) ui.sel.breed = {};
        },
        breedAim: (el, d) => (state.genetics.aim = d.k || null),
        bestMate: () => {
            const s = ui.sel.breed || {};
            const slot = G.animalByUid(s.a) ? 'b' : 'a';
            const m = G.bestMate(slot === 'b' ? s.a : s.b, state.genetics.aim);
            if (m) s[slot] = m.uid;
        },
        races: () => {
            (ui.sel.filt = ui.sel.filt || {}).creaKind = 'r';
            openSheet('creations');
        },
        selfCross: (el, d) => {
            if (G.startCross(d.id, d.id, el, plantAim())) {
                closeSheet('variety');
                go('machines/lab');
            }
        },
        crossWith: (el, d) => {
            ui.sel.cross = { a: d.id };
            closeSheet('variety');
            go('machines/lab');
        },
        analyze: (el, d) => G.analyze(d.id, el),
        sellVariety: (el, d) => G.sellVariety(d.id, state.genetics.stock[d.id] || 0, el),
        buyVarSeeds: (el, d) => G.buyVarietySeeds(d.id, 5, el),
        buyRaceBaby: (el, d) => G.buyRaceBaby(d.id, el),
        fixVariety: (el, d) => {
            const input = document.getElementById('fix-name');
            G.fixVariety(d.id, input ? input.value : '', el);
        },
        discardVariety: (el, d) => {
            if (!confirmTap('discard' + d.id, el, 'Touchez encore pour la jeter')) return QUIET;
            if (G.discardVariety(d.id)) closeSheet('variety');
        },
        deleteVariety: (el, d) => {
            if (!confirmTap('delVar' + d.id, el, 'Touchez encore pour supprimer')) return QUIET;
            if (G.deleteVariety(d.id)) closeSheet('variety');
        },
        deleteRace: (el, d) => {
            if (!confirmTap('delRace' + d.id, el, 'Touchez encore pour supprimer')) return QUIET;
            G.deleteRace(d.id);
        },
        sowVariety: (el, d) => {
            const v = G.variety(d.id);
            if (!v) return;
            const vk = G.varKind(v.base);
            state.genetics.tool = v.id;
            closeSheet('variety');
            if (vk === 'champi') {
                ui.sel.chVar = v.id;
                go('farm/nature#champi');
            } else if (vk === 'tree') {
                const z = G.treeZone(ITEMS[v.base]);
                if (z === 'asieV') go('farm/island#asie-grove');
                else if (z === 'nordV') go('farm/island#nord-grove');
                else if (z === 'oasisV') go('farm/island#oasis-grove');
                else if (z === 'island') go('farm/island#isle-grove');
                else go('farm/orchard');
            } else if (ITEMS[v.base].asie) {
                ui.sel.asVar = v.id;
                go('farm/island#asie-field');
            } else if (ITEMS[v.base].nord) {
                ui.sel.nrVar = v.id;
                go('farm/island#nord-field');
            } else if (ITEMS[v.base].oasis) {
                ui.sel.oaVar = v.id;
                go('farm/island#oasis-field');
            } else if (ITEMS[v.base].island) {
                ui.sel.isleVar = v.id;
                go('farm/island#isle-field');
            } else {
                G.selectTool('var');
                go('farm/field');
            }
        },
        enterSalon: (el, d) => {
            if (G.enterSalon(d.id)) closeSheet('salonPick');
        },
    });
    on('salonResult', ({ rank, coins, rub }) => {
        const txt = rank === 1 ? 'Premier prix au concours du potager !' : `${rank}e place au concours du potager`;
        toast(`${txt} ${fmt(coins)} pièces${rub ? ` et ${rub} ruban${rub > 1 ? 's' : ''}` : ''}`, ['ui', 'trophy']);
    });
}
