// Les projets de la vallée : la carte en haut des tableaux, et le tiroir où l'on suit le projet et son décor.
import { state } from '../../core/state.js';
import { ALL_LIEUX } from '../../data/lieux.js';
import { PROJETS, PROJET_SPOTS } from '../../data/projets.js';
import { BLESS } from '../../data/blanche.js';
import { VILLAGERS, PROJECTS } from '../../data/village.js';
import { MAP_BG } from '../../art/maps.js';
import * as G from '../../systems/index.js';
import { actions, QUIET } from '../dom.js';
import { ico, artImg } from '../icons.js';
import { bar, btn, chip, dot, section } from '../kit.js';
import { ui } from '../app.js';
import { defineSheet } from '../sheets.js';

const lieu = id => ALL_LIEUX.find(l => l.id === id);
const s_ = n => (n > 1 ? 's' : '');
const face = vid => `<div class="avatar sm">${artImg('villager', vid)}</div>`;
const gift = p => `${BLESS[p.bless].name} : +${p.pct} %`;

// ce qu'un lieu a encore à donner, en deux mots, sur sa tuile
export const stepLine = s => {
    const c = G.projetCur().c;
    return c.need[s.lieu] > 1 ? `${s.thing} · ${G.stepGot(s, c)} / ${c.need[s.lieu]}` : s.thing;
};

// ---------------- le décor : ce qui est posé, et l'ombre de ce qui manque ----------------
function scene(p, has, full) {
    const objs = p.steps
        .map((s, k) => {
            if (full && !has(s)) return '';
            const [x, y] = PROJET_SPOTS[k];
            return `<div class="vsc-obj${has(s) ? ' on' : ''}" style="left:${x}%;top:${y}%">${ico(s.icon)}</div>`;
        })
        .join('');
    return `<div class="vmap vsc">${MAP_BG[p.map]}${full ? '<div class="bunting"></div>' : ''}<div class="vsc-obj vsc-main${full ? ' on' : ''}">${ico(['ui', p.center])}</div>${objs}</div>`;
}

// ---------------- la carte en haut d'un tableau ----------------
export function valleeCard(tab) {
    if (!G.projetsOn()) return '';
    const p = G.projetCur();
    if (!p) {
        const n = G.projetsIdeas().length;
        if (!n) return '';
        return `<button class="card vallee-card" data-act="open" data-sheet="vallee">${face(G.projetsIdeas()[0].vid)}<div class="card-main"><div class="card-title">Projets de la vallée</div><div class="card-sub">${n > 1 ? `${n} villageois ont une idée. Laquelle choisir ?` : `${VILLAGERS[G.projetsIdeas()[0].vid].name} a une idée.`}</div></div>${dot(1)}</button>`;
    }
    const pts = G.projetN(p),
        ready = G.projetReady();
    const here = p.steps.filter(s => lieu(s.lieu).tab === tab && G.stepAt(s.lieu)).length;
    const sub = ready ? 'Tout est prêt : vous pouvez inaugurer !' : here ? `${here} étape${s_(here)} à faire dans cet onglet` : 'La suite se passe dans un autre onglet';
    return `<button class="card vallee-card${ready ? ' ready' : ''}" data-act="open" data-sheet="vallee">${face(p.vid)}<div class="card-main"><div class="card-title">${p.name}</div>${bar(pts / 8, 'gold')}<div class="card-sub">${sub}</div></div><b class="vallee-pts">${pts} / 8</b></button>`;
}

// ---------------- le tiroir ----------------
function stepRow(s, c) {
    const l = lieu(s.lieu),
        done = G.stepDone(s, c),
        got = G.stepGot(s, c),
        need = c.need[s.lieu];
    const two = c.dbl[s.lieu] && !done ? chip('Délaissé : paie double') : '';
    return `<div class="card vstep${done ? ' done' : ''}"><div class="card-ico">${ico(done ? s.icon : l.icon)}</div><div class="card-main"><div class="card-title">${done ? s.thing : G.stepActText(s, c)}</div><div class="card-sub">${s.why}${s.when && !done ? ` À faire ${s.when}.` : ''}</div>${!done && got ? bar(got / need) : ''}${two}</div><div class="card-side">${
        done ? ico(['ui', 'check']) : btn('Y aller', { act: s.go ? 'go' : 'lieu', data: s.go ? { path: s.go } : { id: s.lieu }, kind: 'green', size: 'sm' })
    }${!done && need > 1 ? `<small>${got} / ${need}</small>` : ''}</div></div>`;
}
const lockOf = s => {
    const l = lieu(s.lieu);
    return state.level < l.lvl ? `${l.name} (niveau ${l.lvl})` : `${l.name} (après « ${PROJECTS[l.need].name} »)`;
};
function current(p) {
    const c = p.c,
        pts = G.projetN(p),
        ready = G.projetReady();
    const open = p.steps.filter(s => G.stepOpen(s) || G.stepDone(s, c)),
        todo = G.stepsLeft(p),
        done = open.filter(s => G.stepDone(s, c)),
        later = p.steps.filter(s => !open.includes(s));
    const left = 8 - pts;
    return [
        ['scene', scene(p, s => G.stepDone(s, c), false)],
        ['who', `<div class="proj">${face(p.vid)}<div class="card-main"><div class="card-title">${p.name}</div><div class="card-sub">« ${p.idea} »</div></div></div>`],
        [
            'pts',
            `<div class="lieu-count"><b>${ready ? 'Prêt à inaugurer' : `Encore ${left} étape${s_(left)}`}</b><span>${pts} / 8</span></div>${bar(pts / 8, 'gold')}<p class="vallee-say">${
                ready ? 'Il ne manque plus rien.' : 'Les huit étapes sont nécessaires, dans l’ordre que vous voulez. Un lieu délaissé depuis une semaine paie double.'
            }</p>${ready ? btn('Inaugurer', { act: 'valOpen', kind: 'gold', size: 'lg', wide: true }) : ''}`,
        ],
        ['todo', todo.length ? section('À faire') + todo.map(s => stepRow(s, c)).join('') : ''],
        ['done', done.length ? section('Déjà posé') + done.map(s => stepRow(s, c)).join('') : ''],
        ['pause', ready ? '' : btn('Mettre de côté', { act: 'valPause', wide: true }) + '<p class="vallee-say">Rien n’est perdu : vous le reprendrez là où il en est.</p>'],
        ['later', later.length ? `<p class="empty">Plus tard : ${later.map(lockOf).join(', ')}.</p>` : ''],
    ];
}
function ideaCard(p) {
    const n = G.projetTimes(p.id),
        steps = p.steps.filter(G.stepOpen),
        fresh = G.freshCount(p),
        old = G.aside(p.id);
    return `<div class="card videa">${face(p.vid)}<div class="card-main"><div class="card-title">${p.name}</div><div class="card-sub">« ${p.idea} »</div><div class="videa-row">${steps.map(s => ico(lieu(s.lieu).icon)).join('')}</div><div class="card-sub">${gift(p)}, pour de bon.${fresh ? ` ${fresh === steps.length ? 'Que des lieux délaissés.' : `${fresh} lieu${fresh > 1 ? 'x' : ''} délaissé${s_(fresh)} sur ${steps.length}.`}` : ''}${n ? ` Déjà fait ${n} fois.` : ''}</div>${btn(old ? `Reprendre · ${G.projetN({ ...p, c: old })} / 8` : 'Commencer', { act: 'valStart', data: { id: p.id }, kind: 'green' })}</div></div>`;
}
defineSheet('vallee', {
    title: 'Projets de la vallée',
    render() {
        const p = G.projetCur(),
            V = G.ensureProjets();
        const seen = ui.sel.valScene && V.fini[ui.sel.valScene] && PROJETS[ui.sel.valScene];
        const fini = Object.keys(V.fini).filter(id => PROJETS[id]);
        const ideas = G.projetsIdeas();
        const next = Object.values(PROJETS)
            .filter(x => !G.projetOpen(x))
            .sort((a, b) => a.lvl - b.lvl)[0];
        const miss = next && next.steps.filter(x => !G.stepOpen(x));
        const album = fini.length
            ? section(`Déjà ouverts · ${fini.length} sur ${Object.keys(PROJETS).length}`) +
              `<div class="chips-row">${fini.map(id => `<button class="pick-chip${seen && seen.id === id ? ' on' : ''}" data-act="valScene" data-id="${id}">${PROJETS[id].name}</button>`).join('')}</div>` +
              (seen
                  ? `${scene(seen, () => true, true)}<div class="proj done">${face(seen.vid)}<div class="card-main"><div class="card-title">${seen.name}</div><div class="card-sub">« ${seen.after} » ${BLESS[seen.bless].name} : +${seen.pct * V.fini[seen.id]} %.</div></div></div>`
                  : '')
            : '';
        if (p) return [...current(p), ['album', album]];
        return [
            ['album', ui.sel.valJust ? album : ''],
            [
                'intro',
                ideas.length || next
                    ? '<p class="vallee-say">Un projet à la fois. Chacun vous emmène dans huit lieux de la ferme, et reste ouvert dans la vallée.</p>'
                    : '<p class="empty">Tous les projets sont ouverts. La vallée vous doit beaucoup.</p>',
            ],
            ['ideas', ideas.map(ideaCard).join('')],
            ['next', next ? `<p class="empty">Prochaine idée : « ${next.name} ». Il vous manque ${miss.map(lockOf).join(', ')}.</p>` : ''],
            ['album2', ui.sel.valJust ? '' : album],
        ];
    },
});

export function setupVallee() {
    actions({
        valStart: (el, d) => {
            if (G.startProjet(d.id)) ui.sel.valScene = ui.sel.valJust = null;
        },
        valPause: () => G.pauseProjet(),
        valOpen: el => {
            const p = G.projetCur();
            if (!G.openProjet(el)) return QUIET;
            // juste après l'inauguration, le décor fini passe en premier
            ui.sel.valScene = p.id;
            ui.sel.valJust = true;
        },
        valScene: (el, d) => (ui.sel.valScene = ui.sel.valScene === d.id ? null : d.id),
    });
}
