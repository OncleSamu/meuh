// 1.113 : la page d'accueil. On compose son personnage (les mêmes traits que les habitants de la vallée) et on nomme sa ferme.
// 1.151 : atelier visuel (pastilles de couleur directes, galerie cliquable et partage par code h…).
// 1.253 : le portrait et le nom restent en haut, « Enregistrer » en bas, cinq onglets, et des vignettes cadrées sur ce qu'on choisit.
import { state } from '../../core/state.js';
import * as G from '../../systems/index.js';
import {
    EYES,
    HAIRS,
    SHIRTS,
    SKINS,
    TRAIT_COUNT,
    TRAIT_LABELS,
    TRAIT_NAMES,
    habitantArt,
    hatHides,
    idOf,
    isHabitant,
    lookOf,
    randomId,
} from '../../art/habitants.js';
import { actions, esc } from '../dom.js';
import { ui } from '../app.js';
import { ico } from '../icons.js';
import { foldCard } from '../fold.js';
import { btn, segmented } from '../kit.js';
import { defineSheet, closeSheet, openSheet, sheetOpts } from '../sheets.js';
import { openFriend } from './hist.js';
import { toast } from '../../core/bus.js';
import { METIERS, METIER_IDS } from '../../data/metiers.js';

// les onglets, et les traits que chacun range (un seul à la fois sous les yeux)
const TABS = [
    ['face', 'Visage', ['skin', 'eyes', 'brows', 'nose', 'mouth']],
    ['hair', 'Cheveux', ['hair', 'beard']],
    ['hat', 'Chapeau', ['hat']],
    ['collar', 'Tenue', ['collar']],
    ['more', 'Détails', ['glasses', 'extra']],
];
// la couleur qui va avec un choix : [trait, nom, teintes]
const COLORS = {
    skin: ['skin', 'Teint', SKINS],
    hair: ['hairColor', 'Couleur des cheveux', HAIRS],
    beard: ['hairColor', 'Couleur de la barbe', HAIRS],
    eyes: ['eyeColor', 'Couleur des yeux', EYES],
    collar: ['shirt', 'Couleur du vêtement', SHIRTS],
};
// le cadrage des vignettes : un nez ne se choisit pas sur un portrait entier
const CROP = {
    eyes: '17 15 30 30',
    brows: '17 13 30 30',
    nose: '17 18 30 30',
    mouth: '17 20 30 30',
    beard: '10 16 44 44',
    glasses: '15 15 34 34',
    collar: '7 21 50 43',
    extra: '10 6 44 52',
};
const PAST_MAX = 30;

const draft = () => {
    if (!ui.sel.me) {
        ui.sel.me = {
            look: G.meLook(),
            farm: G.farmName() === G.DEFAULT_FARM ? '' : G.farmName(),
            tab: 'hair',
            sub: {},
            past: [],
        };
    }
    return ui.sel.me;
};
// un champ où l'on écrit garde sa zone telle quelle : on le quitte avant de redessiner le portrait à côté
const leaveField = () => {
    const a = document.activeElement;
    if (a && /^me-/.test(a.id)) a.blur();
};
// sans précision, une femme ou un homme : les coiffures, les barbes et les chapeaux restent assortis
export const randomFace = who =>
    randomId(Math.floor(Math.random() * 1e9), {
        wide: true,
        [who === 'female' || who === 'male' ? who : Math.random() < 0.5 ? 'female' : 'male']: true,
        old: who === 'old',
    });
const setLook = id => {
    const me = draft();
    if (id === me.look) return;
    me.past = [...me.past, me.look].slice(-PAST_MAX);
    me.look = id;
};
const faceSvg = (id, box = '0 0 64 64') => `<svg viewBox="${box}" aria-hidden="true">${habitantArt(id)}</svg>`;

const swatch = (t, idx, col, cur, label) =>
    `<button type="button" class="me-swatch${cur === idx ? ' on' : ''}" data-act="meSet" data-t="${t}" data-v="${idx}" style="background:${col}" aria-label="${label}" aria-pressed="${cur === idx}"></button>`;
// les teints vont du plus clair au plus foncé, quel que soit leur numéro
const SKIN_ORDER = [6, 0, 1, 7, 2, 3, 8, 4, 5, 9];
const palette = (t, name, colors, cur) =>
    `<div class="me-pal"><b>${name}</b><div class="me-swatches${colors.length % 8 ? ' n5' : ''}">${(t === 'skin' ? SKIN_ORDER : colors.map((_, k) => k)).map((k, n) => swatch(t, k, colors[k], cur, `${name} ${n + 1}`)).join('')}</div></div>`;
// le chapeau garde sa couleur d'origine tant qu'on n'en choisit pas une
const hatPalette = cur =>
    `<div class="me-pal"><b>Couleur du chapeau</b><div class="me-swatches"><button type="button" class="pick-chip me-own${cur ? '' : ' on'}" data-act="meSet" data-t="hatColor" data-v="0" aria-pressed="${!cur}">D’origine</button>${SHIRTS.map((col, k) => swatch('hatColor', k + 1, col, cur, `Couleur du chapeau ${k + 1}`)).join('')}</div></div>`;

// la vignette montre le trait sans ce qui le cacherait
function preview(look, t, v) {
    const p = { ...look, [t]: v };
    if (['hair', 'beard', 'eyes', 'brows', 'nose', 'mouth', 'glasses'].includes(t)) p.hat = 0;
    if (t === 'eyes' || t === 'brows') p.glasses = 0;
    if (t === 'brows') p.hair = 1;
    return faceSvg(idOf(p), CROP[t]);
}
const tiles = (look, t) =>
    `<div class="me-grid">${TRAIT_LABELS[t]
        .map((name, v) => {
            const on = look[t] === v;
            return `<button type="button" class="me-tile${on ? ' on' : ''}" data-act="meSet" data-t="${t}" data-v="${v}" aria-pressed="${on}"><span class="me-thumb">${preview(look, t, v)}</span><small>${esc(name)}</small></button>`;
        })
        .join('')}</div>`;

function panelHtml(d) {
    const look = lookOf(d.look);
    const [id, , traits] = TABS.find(t => t[0] === d.tab) || TABS[0];
    const t = traits.includes(d.sub[id]) ? d.sub[id] : traits[0];
    const subs =
        traits.length > 1
            ? `<div class="me-subs">${traits.map(x => `<button type="button" class="pick-chip${x === t ? ' on' : ''}" data-act="meSub" data-t="${x}" aria-pressed="${x === t}">${x === 'eyes' ? 'Yeux' : TRAIT_NAMES[x]}</button>`).join('')}</div>`
            : '';
    const col = COLORS[t];
    const colors = t === 'hat' ? (look.hat ? hatPalette(look.hatColor) : '') : col ? palette(col[0], col[1], col[2], look[col[0]]) : '';
    const hidden = t === 'hair' && hatHides(look) ? '<p class="state-line">Votre chapeau cache une partie de la coiffure.</p>' : '';
    return `<div class="me-panel">${subs}${colors}${hidden}${TRAIT_LABELS[t] ? tiles(look, t) : ''}</div>`;
}

const RANDOM = [
    ['Femme', 'female'],
    ['Homme', 'male'],
    ['Âgé', 'old'],
];
const stageHtml = d => `<div class="me-stage">
        <div class="me-face">${faceSvg(d.look)}</div>
        <div class="me-side">
            <label class="me-name"><span>Le nom de votre ferme</span><input type="text" id="me-farm" data-input="meFarm" maxlength="${G.FARM_NAME_MAX}" placeholder="${esc(G.DEFAULT_FARM)}" value="${esc(d.farm)}" autocomplete="off"></label>
            <div class="me-rand">${btn('Au hasard', { act: 'meRandom', size: 'sm' })}${btn('Revenir', { act: 'meBack', size: 'sm', disabled: !d.past.length })}</div>
            <div class="me-rand">${RANDOM.map(([name, o]) => btn(name, { act: 'meRandom', data: { o }, size: 'sm' })).join('')}</div>
        </div>
    </div>
    ${segmented(
        TABS.map(t => [t[0], t[1]]),
        d.tab,
        'meTab',
    )}`;

const metierHtml = d =>
    `<div class="me-metier"><span class="me-label">La spécialité de votre ferme</span><p class="card-sub">Elle fait mieux payer ses produits, rang après rang. Tout le reste du jeu reste ouvert ; le premier changement est gratuit.</p><div class="me-metiers">${METIER_IDS.map(id => `<button class="me-metier-tile${d.metier === id ? ' on' : ''}" data-act="meMetier" data-id="${id}">${ico(METIERS[id].icon, 'ico big')}<b>${METIERS[id].name}</b></button>`).join('')}</div><p class="card-sub me-metier-desc">${d.metier ? METIERS[d.metier].desc : 'Touchez un métier pour le choisir. Vous pourrez aussi le choisir plus tard, depuis le menu.'}</p></div>`;

const codeHtml = d =>
    `<div class="me-code-row"><input type="text" id="me-code" data-input="meCode" value="${esc(d.look)}" maxlength="16" spellcheck="false" autocomplete="off" placeholder="h…" aria-label="Code portrait">${btn('Copier', { act: 'meCopy', size: 'sm' })}</div><p class="card-sub">Ce code contient tout votre portrait. Collez celui d’un ami ou du Codex pour prendre son visage.</p>`;

defineSheet('identity', {
    cls: 'identity-sheet',
    title: o => (o && o.first ? 'Bienvenue à la ferme' : 'Votre carte de visite'),
    open() {
        ui.sel.me = null;
    },
    render(o) {
        const first = !!(o && o.first);
        const d = draft();
        return [
            ['head', first ? '<p class="card-sub center">Tout se change plus tard, dans le menu.</p>' : ''],
            ['stage', stageHtml(d), 'me-top'],
            ['traits', panelHtml(d)],
            // 1.137 : à la toute première ouverture, pas de métier à choisir (on ne sait pas encore ce qu'est la ferme) : il se propose au niveau 3, dans le menu
            ['metier', G.metierId() || (first && state.level < 3) ? '' : metierHtml(d)],
            ['code', first ? '' : foldCard('meCode', ['ui', 'book'], 'Code portrait', 'Copier ou coller', codeHtml(d))],
        ];
    },
    foot: o => btn(o && o.first ? 'C’est parti !' : 'Enregistrer', { act: 'meSave', kind: 'green', wide: true }),
});

export function setupIdentity() {
    actions({
        meTab: (el, d) => {
            leaveField();
            draft().tab = d.v;
        },
        meSub: (el, d) => {
            leaveField();
            const me = draft();
            me.sub = { ...me.sub, [me.tab]: d.t };
        },
        meSet: (el, d) => {
            leaveField();
            if (!(d.t in TRAIT_COUNT)) return;
            setLook(idOf({ ...lookOf(draft().look), [d.t]: +d.v }));
        },
        meRandom: (el, d) => {
            leaveField();
            setLook(randomFace(d.o));
        },
        meBack: () => {
            leaveField();
            const me = draft();
            if (me.past.length) me.look = me.past.pop();
        },
        meFarm: (el, d) => {
            draft().farm = d.value;
        },
        meCode: (el, d) => {
            const val = String(d.value || '')
                .trim()
                .toLowerCase();
            // on relit le code : un numéro trop grand revient dans la liste au lieu d'être gardé tel quel
            if (isHabitant(val)) setLook(idOf(lookOf(val)));
        },
        meCopy: () => {
            const code = draft().look;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard
                    .writeText(code)
                    .then(() => toast(`Code ${code} copié !`, ['villager', code]))
                    .catch(() => toast(`Code : ${code}`, ['villager', code]));
            } else {
                const inp = document.getElementById('me-code');
                if (inp) {
                    inp.select();
                    try {
                        document.execCommand('copy');
                    } catch {
                        /* silencieux */
                    }
                }
                toast(`Code ${code} copié !`, ['villager', code]);
            }
        },
        meSave: () => {
            const me = draft(),
                first = !!(sheetOpts('identity') || {}).first;
            if (!G.setIdentity(me.look, me.farm)) return;
            if (me.metier && !G.metierId()) G.chooseMetier(me.metier);
            ui.sel.me = null;
            closeSheet('identity');
            // 1.290 : une ferme neuve, ou une ferme à histoire ; une ferme reçue par un lien passe devant
            const friend = ui.sel.friendFarm;
            ui.sel.friendFarm = null;
            if (first && !(friend && openFriend(friend))) openSheet('histFirst');
            toast(first ? `Bienvenue à ${G.farmName()} !` : 'Carte de visite enregistrée', ['villager', state.me.look]);
        },
    });
}
