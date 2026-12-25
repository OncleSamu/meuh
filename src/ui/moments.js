// Les grands moments : niveau gagné, amitié, rénovation, trophée, concours, cadeau du jour, retour d'absence,
// et les bulles d'aide de Mamie Odette. Une seule carte à la fois, dans l'ordre d'arrivée.
import { state } from '../core/state.js';
import { fmt, formatDuration } from '../core/format.js';
import { on, emit, toast } from '../core/bus.js';
import { PROJECTS, VILLAGERS, STORIES } from '../data/village.js';
import { DAILY_REWARDS } from '../data/world.js';
import { STUD } from '../data/haras.js';
import { TIPS } from '../data/texts.js';
import * as G from '../systems/index.js';
import { byId, patch } from './dom.js';
import { ico, art } from './icons.js';
import { lines, hearts, btn } from './kit.js';
import { confetti } from './fx.js';
import { anySheet } from './sheets.js';
import { animalArt } from './genlook.js';
import { esc } from './dom.js';

const queue = [];
let current = null;
let refresh = () => {};

const burst = (icon, num = '') =>
    `<div class="burst"><div class="rays"></div><div class="burst-art">${art(icon[0], icon[1])}</div>${num !== '' ? `<b class="burst-num">${num}</b>` : ''}</div>`;

const BUILD = {
    level: ({ l, gift }) => {
        // 1.263 : les trois plus utiles seulement ; la liste entière est dans Menu, Niveaux
        const un = G.topUnlocks(l),
            more = G.unlocksAt(l).length - un.length;
        const rest = more > 0 ? `<p class="sub">Et ${more} autre${more > 1 ? 's' : ''} à découvrir dans Menu, Niveaux.</p>` : '';
        return {
            html: `${burst(['ui', 'star'], l)}<h2>Niveau ${l} !</h2><p>${un.length ? 'Nouveautés débloquées :' : 'Votre ferme grandit. Continuez comme ça !'}</p>${lines(un.map(u => [u.icon, u.name]))}${rest}${gift.length ? `<p>${l % 10 ? 'Votre cadeau :' : 'Le cadeau des dix niveaux :'}</p>${lines(gift.map(x => [x.icon, x.name]))}` : ''}`,
            ok: 'Continuer',
            party: true,
        };
    },
    celebrate: c => ({
        html: `${burst(c.icon, c.num ?? '')}<h2>${c.title}</h2>${c.sub ? `<p>${c.sub}</p>` : ''}${lines(c.lines || [])}`,
        ok: 'Continuer',
        party: true,
    }),
    // 1.44 : un message important sans fête (sauvegarde restaurée…)
    notice: c => ({
        html: `<div class="burst"><div class="burst-art">${art(c.icon[0], c.icon[1])}</div></div><h2>${c.title}</h2>${(c.text || []).map(t => `<p>${t}</p>`).join('')}`,
        ok: 'Compris',
    }),
    friend: ({ vid, h, r }) => {
        const v = VILLAGERS[vid];
        return {
            html: `<div class="moment-avatar">${art('villager', vid)}</div><h2>${h === 5 ? `${v.name} vous adore !` : `${v.name} vous apprécie`}</h2><div class="hearts-big">${hearts(h)}</div>${lines(G.rewardLines(r))}`,
            ok: 'Merci !',
            party: true,
        };
    },
    story: ({ pid, next, xp, bonus }) => {
        const p = PROJECTS[pid];
        const extra = [];
        if (xp) extra.push([['ui', 'star'], `+${fmt(xp)} d’expérience`]);
        if (bonus) extra.push([['ui', 'coin'], `Chapitre terminé : +${fmt(bonus.coins)} pièces${bonus.ruban ? ' et 1 ruban' : ''}`]);
        return {
            html: `<div class="moment-building">${art('building', pid)}</div><h2>${p.name} : rénovation terminée !</h2>
                <div class="speech"><div class="avatar sm">${art('villager', p.vid)}</div><p>« ${p.after} »</p></div>
                ${lines([[['ui', 'star'], p.reward], ...extra])}${next ? `<p class="sub">${next}</p>` : ''}`,
            ok: 'Continuer',
            party: true,
        };
    },
    storyEnd: ({ vid, coins }) => {
        const S = STORIES[vid];
        return {
            html: `<div class="moment-avatar">${art('villager', vid)}</div><h2>${S.title}</h2><div class="hearts-big">${hearts(5)}</div>
                ${lines([
                    [['villager', vid], `« ${S.end} »`],
                    [['ui', 'coin'], `${fmt(coins)} pièces`],
                    [['ui', 'ribbon'], '1 ruban de concours'],
                    // 1.70 : son talent double
                    ...(G.TALENTS[vid] ? [[['ui', 'star'], `Talent doublé : ${G.talentText(vid).toLowerCase()}`]] : []),
                ])}`,
            ok: 'Merci !',
            party: true,
        };
    },
    duoEnd: ({ d, coins }) => {
        const S = G.DUO_STORIES[d.join('-')];
        return {
            html: `<div class="moment-avatar duo">${art('villager', d[0])}${art('villager', d[1])}</div><h2>${S.title}</h2>
                ${lines([
                    [['villager', d[0]], `« ${S.end} »`],
                    [['ui', 'coin'], `${fmt(coins)} pièces`],
                    [['ui', 'ribbon'], '2 rubans de concours'],
                ])}`,
            ok: 'Merci !',
            party: true,
        };
    },
    contest: r => ({
        html: `${burst(['ui', r.rank === 1 ? 'trophy' : 'podium'])}<h2>${r.rank === 1 ? 'Vous gagnez le concours !' : `Concours : ${r.rank}e place`}</h2>
            <p>Votre ferme a obtenu ${fmt(r.score)} points cette semaine.</p>
            ${lines([[['ui', 'coin'], `${fmt(r.coins)} pièces`], ...(r.rub ? [[['ui', 'ribbon'], '1 ruban de concours']] : []), ...(r.move ? [[['ui', 'podium'], r.move]] : [])])}`,
        ok: 'Continuer',
        party: true,
    }),
    tip: id => {
        const t = TIPS[id];
        return {
            html: `<div class="tip-head"><div class="avatar">${art('villager', 'odette')}</div><div class="tip-icon">${art(t.icon[0], t.icon[1])}</div></div><h2>${t.title}</h2><p>${t.text}</p>`,
            ok: 'Compris !',
            cls: 'tip',
        };
    },
    offline: r => ({
        html: `<div class="moment-avatar">${art('ui', 'house')}</div><h2>Bon retour !</h2><p>Vous êtes parti ${formatDuration(r.elapsed)} (en vrai). La ferme a continué sans vous :</p>${lines((r.lines || []).map(([ic, txt]) => [ic, esc(txt)]))}`,
        ok: 'Au travail !',
    }),
    // 1.24.3 : la fiche de naissance d'un poulain du haras
    foal: ({ uid }) => {
        const a = G.horseByUid(uid);
        if (!a) return { html: '<h2>Un poulain est né !</h2>', ok: 'Continuer' };
        const r = G.rec(a);
        const par = [G.horseByUid(a.sire), G.horseByUid(a.dam)];
        const snap = a.lin || [];
        const parent = (p, k) => {
            const x = p || snap[k];
            if (!x) return '';
            return `<div class="fb-par"><span>${p ? animalArt('horse', p.g) : animalArt('horse', x.g)}</span><small>${esc(p ? p.name : x.n)}${p && G.isChampion(p) ? ` ${ico(['ui', 'hCouronne'])}` : ''}</small></div>`;
        };
        const heir = r.heir && r.heir.length ? [[['ui', 'hSaillie'], `Talent de ${r.heir.map(esc).join(' et ')} : +${STUD.foalPts} points dans sa spécialité`]] : [];
        const chain = a.pc ? [[['ui', 'hCouronne'], `Lignée de ${a.pc} champion${a.pc > 1 ? 's' : ''} Élite`]] : [];
        return {
            html: `<div class="fb-card"><div class="fb-head">${ico(['ui', 'hEcusson'])}<small>${esc(G.studName())}</small></div>
                <div class="fb-art">${animalArt('horse', a.g, '', 0)}</div>
                <h2>Un poulain est né !</h2>
                <p class="fb-coat">${esc(G.coatText(a.g))}</p>
                <div class="fb-pars">${parent(par[0], 0)}<b>+</b>${parent(par[1], 1)}</div>
                ${lines([...heir, ...chain])}
                <label class="fb-name"><small>Son nom</small><input type="text" id="foal-name" maxlength="22" value="${esc(a.name)}" aria-label="Nom du poulain"></label></div>`,
            ok: 'Bienvenue !',
            act: 'foalOk',
            data: { uid },
            party: true,
        };
    },
    daily: d => {
        const grid = DAILY_REWARDS.map((r, k) => {
            const day = k + 1,
                cls = day < d.streak ? 'done' : day === d.streak ? 'today' : '';
            const x = G.dailyExtra(r, day - d.streak);
            return `<div class="day ${cls}"><small>Jour ${day}</small><i class="day-gift">${art(...(day < d.streak ? ['ui', 'check'] : x.icon))}</i><b>${fmt(G.dailyCoins(r))}${ico(['ui', 'coin'])}</b><b>×${x.n}</b></div>`;
        }).join('');
        const x = G.dailyExtra(DAILY_REWARDS[d.streak - 1]);
        return {
            html: `${burst(['ui', 'yield'])}<h2>Cadeau du jour</h2><p>Aujourd’hui : ${fmt(G.dailyCoins(DAILY_REWARDS[d.streak - 1]))} pièces et ${x.name.toLowerCase().replace('meuhcg', 'MeuhCG')}${x.n > 1 ? ` ×${x.n}` : ''}. ${d.streak > 1 ? `${d.streak} jours de suite !` : 'Une autre surprise vous attend demain.'}</p><div class="daily">${grid}</div>`,
            ok: 'Récupérer',
            act: 'claimDaily',
        };
    },
};

const TIP_GAP = 45000;
let lastClosed = 0,
    tipTimer = null;
export function pushMoment(type, data, first) {
    if (first) queue.unshift({ type, data });
    else queue.push({ type, data });
    pump();
}

// la carte suivante : les bulles d'aide attendent qu'aucun tiroir ne soit ouvert
export function pump() {
    if (current || !queue.length) return;
    // le cadeau du jour attend la fin du tutoriel : Mamie parle d'abord
    let k = queue.findIndex(m => m.type !== 'tip' && (m.type !== 'daily' || state.tutorial.done));
    if (k < 0) {
        if (anySheet() || !state.tutorial.done) return;
        // 1.137 : une astuce n'arrive jamais dans la foulée d'une autre fenêtre : elle attend un peu
        const wait = TIP_GAP - (Date.now() - lastClosed);
        if (wait > 0) {
            clearTimeout(tipTimer);
            tipTimer = setTimeout(pump, wait + 50);
            return;
        }
        k = 0;
    }
    const [m] = queue.splice(k, 1);
    show(m);
}

function show(m) {
    current = m;
    const b = BUILD[m.type](m.data);
    const el = byId('moment');
    el.className = `moment ${b.cls || ''}`;
    patch(
        el,
        `<div class="moment-back"></div><div class="moment-card">${b.html}${btn(b.ok, { act: b.act || 'momentOk', data: b.data, kind: 'gold', wide: true, size: 'lg', anchor: 'moment:ok' })}</div>`,
    );
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('in'));
    emit('sfx', m.type === 'tip' ? 'pop' : 'level');
    if (b.party) {
        emit('buzz', 40);
        confetti();
    }
}

export function closeMoment() {
    const el = byId('moment');
    el.classList.remove('in');
    el.hidden = true;
    el._html = '';
    current = null;
    lastClosed = Date.now();
    refresh();
    setTimeout(pump, 250);
}

export function dismissMoment() {
    if (!current) return;
    if (current.type === 'daily' || current.type === 'foal') {
        const b = byId('moment').querySelector('.moment-card [data-act]');
        if (b) return b.click();
    }
    closeMoment();
}

export const momentShown = () => !!current;

export function setupMoments(onClose) {
    refresh = onClose;
    on('levelUp', l => pushMoment('level', l));
    on('celebrate', c => pushMoment('celebrate', c));
    // 1.137 : le premier cœur d'un villageois est un simple message (six fenêtres identiques dans les dix premières minutes, c'était trop)
    // 1.263 : du deuxième au quatrième aussi ; seul le cinquième, meilleurs amis, garde sa fenêtre
    on('friend', f => {
        if (f.h >= 5) return pushMoment('friend', f);
        toast(`${VILLAGERS[f.vid].name} vous apprécie (${f.h} cœur${f.h > 1 ? 's' : ''}) : ${G.rewardLines(f.r).map(l => l[1]).join(', ')}`, ['villager', f.vid]);
        emit('sfx', 'level');
    });
    on('story', s => pushMoment('story', s));
    on('storyEnd', s => pushMoment('storyEnd', s));
    on('duoEnd', s => pushMoment('duoEnd', s));
    on('contestResult', r => pushMoment('contest', r));
    on('tip', id => pushMoment('tip', id));
    on('foal', f => pushMoment('foal', f));
    on('sheetClosed', () => setTimeout(pump, 300));
}
