// 1.206 : ce que les ateliers de Créations et le Chai partagent.
// Le studio en étapes (la création reste sous les yeux pendant qu'on la compose) et les rangées du carnet.
import { ui } from './app.js';
import { actions, esc } from './dom.js';
import { foldOpen } from './fold.js';
import { btn } from './kit.js';

// une partie d'étape : un titre, le choix fait, les boutons
export const sec = (title, sub, body) => `<div class="fm-sec"><div class="fm-sec-h"><b>${title}</b><small>${sub || ''}</small></div>${body}</div>`;
export const chips = body => `<div class="fm-chips">${body}</div>`;

// steps : [[id, nom, () => html]] ; l'étape choisie est retenue dans ui.sel['st:' + key]
export function studioSteps(key, steps) {
    const at = Math.max(
        0,
        steps.findIndex(s => s[0] === ui.sel['st:' + key]),
    );
    const next = steps[at + 1];
    const bar = steps
        .map(
            ([id, name], k) =>
                `<button class="dw-stp${k === at ? ' on' : ''}" role="tab" aria-selected="${k === at}" data-act="studioStep" data-k="${key}" data-v="${id}"><i>${k + 1}</i><span>${name}</span></button>`,
        )
        .join('');
    return `<div class="dw-steps n${steps.length}" role="tablist">${bar}</div>
        <div class="dw-panel">${steps[at][2]()}</div>
        ${next ? `<div class="dw-next">${btn(`Suite : ${next[1].toLowerCase()}`, { act: 'studioStep', data: { k: key, v: next[0] }, size: 'sm' })}</div>` : ''}`;
}

// 1.218 : le haut d'un studio : le nom et « Meilleur accord », puis la création avec ses étoiles et ses détails
export const row = (label, body, hint = '') => `<div class="bc-row"><span class="bc-label">${label}</span>${body}${hint ? `<small class="pf-hint">${hint}</small>` : ''}</div>`;
export const studioTop = (kicker, name, best) => `<div class="fm-stage-top">
            <div><div class="fm-stage-kicker">${kicker}</div><div class="fm-stage-name">${esc(name)}</div></div>
            ${btn('Meilleur accord', { ...best, kind: 'gold', size: 'sm', icon: ['ui', 'sparkle'] })}
        </div>`;
export const studioHero = ({ art, classic, meta, reasons = [] }) => `<div class="fm-pedestal side pf-stage${classic ? ' classic' : ''}">
            <div class="fm-pedestal-art">${art}</div>
            <div class="fm-pedestal-meta">${meta}</div>
            ${reasons.length ? `<div class="fm-reasons dw-badges">${reasons.map(r => `<small>${r}</small>`).join('')}</div>` : ''}
        </div>`;
export const studioCost = cost => (cost ? `<div class="fm-cost-bar"><span class="fm-cost-lbl">Il faut :</span><div class="cost">${cost}</div></div>` : '');
export const NO_BEST = 'Aucune de vos recettes n’est faisable avec ce stock. Composez-en une nouvelle : elle sera proposée ici.';

// un classique du carnet : le dessin, la recette et le bouton qui la prépare ; son histoire se lit une fois découvert
export const classicRow = ({ art, name, rec, desc, found, action }) =>
    `<div class="cl-row${found ? ' found' : ''}">
        <span class="cl-art">${art}</span>
        <div class="cl-txt"><b>${esc(name)}</b><small class="fm-cl-rec">${esc(rec)}</small>${found ? `<small>${esc(desc)}</small>` : ''}</div>
        ${action}
    </div>`;

// les paliers : ceux qui restent d'abord, les acquis tiennent sur une ligne
export function tierRows(tiers) {
    const done = tiers.filter(t => t.done).length;
    const rows = tiers
        .filter(t => !t.done)
        .slice(0, 2)
        .map(
            t => `<div class="fm-tier${t.can ? ' can' : ''}">
                <div class="fm-tier-main"><b>${esc(t.name)}</b><small class="tier-rew">${t.reward}</small></div>
                ${t.can ? t.action : `<span class="chip">${t.have}/${t.need}</span>`}
            </div>`,
        )
        .join('');
    return `<div class="fm-tiers">${rows}</div>${done ? `<div class="card-sub">Paliers acquis : ${done} sur ${tiers.length}</div>` : ''}`;
}

// une liste d'ingrédients travaillés, repliée sur une ligne
export function orgFold(id, title, done, total, body) {
    const open = foldOpen(id);
    return `<div class="org-fold${open ? ' open' : ''}">
        <button class="org-fold-h" data-act="foldToggle" data-id="${id}" aria-expanded="${open}"><b>${title}</b><span class="chip${done >= total ? ' ok' : ''}">${done}/${total}</span><i class="agenda-chev${open ? ' up' : ''}" aria-hidden="true">▾</i></button>
        ${open ? body : ''}
    </div>`;
}

export function setupStudio() {
    actions({
        studioStep: (el, d) => {
            ui.sel['st:' + d.k] = d.v;
        },
    });
}
