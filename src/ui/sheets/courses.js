// Le champ de courses (1.285) : le tableau des partants, le guichet, puis la course vue du bord de la piste.
// Les règles et l'argent sont dans systems/courses.js ; quand la course part, l'arrivée est déjà tirée et la bourse réglée.
import { buzz, sfx } from '../../core/bus.js';
import { CHIPS, GRADES } from '../../data/casino.js';
import { CALL, COURSES, PARIS, PRIX_NAME, RACE_NAMES, SILKS, STABLE } from '../../data/courses.js';
import * as G from '../../systems/index.js';
import { runnerArt, runnerFrames, runnerHead, trackFront, trackScene } from '../../art/casino/courses.js';
import { actions } from '../dom.js';
import { art, artImg, ico } from '../icons.js';
import { btn, lines, section } from '../kit.js';
import { reduceMotion } from '../fx.js';
import { refresh } from '../app.js';
import { defineSheet } from '../sheets.js';
import { exact, pickLine, purseHtml } from './cartes.js';

// longueur de la piste en unités du dessin (un cheval en fait une soixantaine)
const LEN = 3700;
const T = { phase: 'bet', prix: false, kind: 'gagnant', sel: [], stake: 0, res: null, plan: null, t: 0, last: 0, raf: 0, rate: 1, wrap: null, say: '', lead: -1, saidAt: 0, marks: 0, n: 0, hoof: 0 };
const race = () => (T.phase === 'bet' ? G.raceNow(T.prix) : T.res.race);
const nameOf = r => (r.prix ? PRIX_NAME : RACE_NAMES[r.name % RACE_NAMES.length]);
const horse = i => STABLE[race().run[i].id];
const ready = () => G.ticketOk(T.kind, T.sel);
const odds = n => String(n).replace('.', ',');
const purse = () => G.casino().purse;
const shown = () => (T.phase === 'run' ? purse() - T.res.ret : purse() - (T.phase === 'bet' ? T.stake : 0));
const num = i => `<b class="hp-num" style="--c:${SILKS[i][0]};--k:${SILKS[i][1]}">${i + 1}</b>`;
const place = n => (n === 1 ? '1<sup>er</sup>' : `${n}<sup>e</sup>`);

// ======================= le guichet =======================
const most = () => Math.min(purse(), ready() ? G.ticketMax(race(), T.kind, T.sel) : Infinity);
function fit() {
    T.stake = Math.max(0, Math.min(T.stake, most()));
}
function rowHtml(i) {
    const r = race(),
        x = r.run[i],
        h = STABLE[x.id],
        on = T.sel.includes(i),
        form = (G.hippo().form[x.id] || []).map(n => `<i class="${n < 3 ? 'top' : ''}">${n}</i>`).join('');
    // au couplé, le rapport dépend du premier cheval choisi
    const other = T.kind === 'couple' ? T.sel.find(j => j !== i) : -1,
        o = T.kind !== 'couple' ? odds(G.rapport(r, T.kind, [i])) : other === undefined ? '' : odds(G.rapport(r, 'couple', [other, i]));
    return `<button class="hp-row${on ? ' on' : ''}" data-act="hpPick" data-i="${i}" aria-pressed="${on}">${num(i)}<span class="hp-art">${runnerArt(x.id, i)}</span><span class="hp-who"><b>${h.name}</b><small>${h.text}</small><span class="hp-form">${form ? `Dernières places ${form}` : 'Première sortie'}</span></span><span class="hp-odds">${o ? `<b>${o}</b><small>pour 1</small>` : `<small>${on ? 'Choisi' : 'À choisir'}</small>`}</span></button>`;
}
const logHtml = () => {
    const l = G.hippo().log;
    return l.length
        ? section('Les dernières arrivées') +
              lines(l.map(x => [['ui', x.prix ? 'cupGold' : 'casCourses'], `${x.prix ? PRIX_NAME : RACE_NAMES[x.name % RACE_NAMES.length]} : ${x.top.map(id => (STABLE[id] ? STABLE[id].name : '')).join(', ')}. Gagnant à ${odds(x.odds)}.`]))
        : '';
};
const betBlocks = () => {
    const r = race();
    const tabs = G.prixOpen()
        ? `<div class="hp-tabs" role="tablist">${[
              [0, 'Les courses'],
              [1, 'Le Grand Prix'],
          ]
              .map(([v, t]) => `<button role="tab" aria-selected="${!!v === T.prix}" class="${!!v === T.prix ? 'on' : ''}" data-act="hpPrix" data-v="${v}">${t}${v && G.prixReady() ? '<i class="hp-dot"></i>' : ''}</button>`)
              .join('')}</div>`
        : '';
    if (!r) return [['tabs', tabs], ['done', `<div class="hp-done">${ico(['ui', 'cupGold'], 'ico big')}<p>Le Grand Prix du jour est couru. Le prochain part demain.</p></div>`], ['log', logHtml()]];
    return [
        ['tabs', tabs],
        ['head', `<div class="hp-head"><b>${nameOf(r)}</b><small>${r.prix ? 'Une fois par jour. Le guichet ne garde rien.' : 'Six partants, 1 600 mètres sur l’herbe'}</small></div>`],
        [
            'kinds',
            `<div class="hp-kinds" role="radiogroup" aria-label="Le pari">${Object.entries(PARIS)
                .map(([k, p]) => `<button role="radio" aria-checked="${k === T.kind}" class="${k === T.kind ? 'on' : ''}" data-act="hpKind" data-v="${k}">${p.name}</button>`)
                .join('')}</div><p class="hp-help">${PARIS[T.kind].text}.</p>`,
        ],
        ['rows', `<div class="hp-rows">${r.run.map((x, i) => rowHtml(i)).join('')}</div>`],
        ['log', logHtml()],
    ];
};

// ======================= la course =======================
const say = text => {
    T.say = text;
    T.saidAt = T.t;
    const el = T.wrap && T.wrap.querySelector('.rl-say');
    if (el) el.textContent = text;
};
const told = (line, order) => line.replace('{a}', horse(order[0]).name).replace('{b}', horse(order[1]).name);
// la photo de l'arrivée : l'instant où le premier passe le poteau
const clock = () => (T.phase === 'end' ? T.plan.first : T.t);
const boardHtml = () => {
    const mine = T.res.ticket ? T.res.ticket.sel : [];
    return `<div class="hp-board">${T.res.race.run.map((x, i) => `<div class="hp-line${mine.includes(i) ? ' me' : ''}" data-i="${i}"><em></em>${num(i)}<span class="hp-headart">${runnerHead(x.id, i)}</span><b>${STABLE[x.id].name}</b><small></small></div>`).join('')}</div>`;
};
const viewHtml = () =>
    `<div class="hp-view">${trackScene()}${T.res.race.run.map((x, i) => `<div class="hp-h" style="--i:${i}">${runnerFrames(x.id, i)}</div>`).join('')}${trackFront()}<div class="hp-flash"></div><div class="hp-prog"><i></i>${T.res.race.run.map((x, i) => `<b style="--c:${SILKS[i][0]}"></b>`).join('')}</div></div>`;
function resultHtml() {
    const r = T.res;
    const [a, b] = r.order;
    const line = !r.ticket ? `${horse(a).name} gagne` : r.net > 0 ? `Vous gagnez <b>${exact(r.net)}</b> plaques` : r.win ? 'Vous retrouvez votre mise' : `Perdu : <b>${exact(r.stake)}</b> plaques`;
    const sub = r.grade ? `Votre carte passe à « ${GRADES[r.grade].name} »` : r.ticket ? `${PARIS[r.ticket.kind].name} sur ${r.ticket.sel.map(i => horse(i).name).join(' et ')}` : `devant ${horse(b).name}`;
    return `<div class="rl-res"><span>${line}<small>${sub}</small></span></div>`;
}
const runBlocks = () => [
    ['view' + T.n, viewHtml()],
    ['host', `<div class="hp-host"><span class="rl-face">${artImg('villager', 'celestine')}</span><p class="rl-say" aria-live="polite">${T.say}</p></div>`],
    ['board' + T.n, boardHtml()],
];

// tout ce qui bouge s'écrit directement sur les éléments : rien n'est redessiné pendant la course
function measure() {
    const v = T.wrap && T.wrap.querySelector('.hp-view');
    if (!v) return null;
    if (T.dim && T.dim.v === v && T.dim.w === v.clientWidth) return T.dim;
    const u = v.clientHeight / 236;
    return (T.dim = { v, u, w: v.clientWidth, W: v.clientWidth / u, h: [...v.querySelectorAll('.hp-h')], prog: [...v.querySelectorAll('.hp-prog b')], lines: [...T.wrap.querySelectorAll('.hp-line')], l: Object.fromEntries(['far', 'turf', 'back', 'front', 'rail', 'gate', 'post'].map(k => [k, v.querySelector('.hp-' + k)])) });
}
function paint() {
    const d = measure(),
        p = T.plan;
    if (!d || !p || !d.u) return;
    const { order } = T.res,
        now = clock(),
        rank = T.phase === 'end' ? order : G.rankAt(p, order, now),
        x = order.map((_, i) => p.at(i, now) * LEN);
    // la caméra suit la tête, puis s'arrête sur le poteau
    const size = i => 62 + i * 2.6,
        lead = Math.max(...x),
        cam = Math.min(Math.max(lead - d.W * 0.7 + 60, -76), LEN - d.W * 0.62);
    const slide = (el, k, tile) => (el.style.transform = `translate3d(${(-((((cam * k) % tile) + tile) % tile) * d.u).toFixed(1)}px,0,0)`);
    slide(d.l.far, 0.3, 720);
    slide(d.l.turf, 1, 360);
    slide(d.l.back, 0.94, 360);
    slide(d.l.front, 1.1, 360);
    slide(d.l.rail, 1.1, 360);
    d.l.gate.style.transform = `translate3d(${((-6 - cam) * d.u).toFixed(1)}px,0,0)`;
    d.l.post.style.transform = `translate3d(${((LEN - 10 - cam) * d.u).toFixed(1)}px,0,0)`;
    d.h.forEach((el, i) => {
        // le nez du cheval est à sa place exacte ; chaque couloir est décalé comme la ligne d'arrivée
        const at = x[i] - size(i) - cam + (5 - i) * 2.2;
        el.style.transform = `translate3d(${(at * d.u).toFixed(1)}px,${(now > 0 ? Math.sin(now * 14 + i * 2) * 1.1 * d.u : 0).toFixed(1)}px,0)`;
        el.className = `hp-h f${now > 0 ? [0, 2, 1, 1][Math.floor(now * 9 + i * 1.7) % 4] : 1}`;
        d.prog[i].style.left = `${Math.min(100, (x[i] / LEN) * 100).toFixed(1)}%`;
    });
    d.lines.forEach((el, i) => {
        const k = rank.indexOf(i);
        el.style.transform = `translateY(${k * 100}%)`;
        const em = el.firstElementChild;
        if (em.dataset.k !== String(k)) {
            em.dataset.k = k;
            em.innerHTML = place(k + 1);
        }
        // l'écart, en longueurs de cheval
        const gap = (x[rank[0]] - x[i]) / 46;
        const txt = k === 0 || now <= 0.5 ? '' : gap < 0.12 ? 'nez à nez' : `${odds(Math.max(0.1, Math.round(gap * 10) / 10))} long.`;
        if ((T.phase === 'end' || now < p.first) && el.lastElementChild.textContent !== txt) el.lastElementChild.textContent = txt;
    });
    return rank;
}
function tell(rank) {
    const p = T.plan,
        u = T.t / p.first,
        step = (k, text) => {
            if (T.marks >= k) return false;
            T.marks = k;
            say(text);
            return true;
        };
    if (T.t >= p.first && T.marks < 5) {
        const o = T.res.order;
        sfx('hpBell');
        step(5, told(p.fin[o[1]] - p.first < 0.14 ? CALL.photo : CALL.win, o));
        return;
    }
    if (u > 0.76 && T.marks < 4) return step(4, told(CALL.last, rank));
    if (u > 0.5 && T.marks < 3) return step(3, told(CALL.turn, rank));
    if (u > 0.14 && T.marks < 2) return step(2, told(pickLine(CALL.lead), rank));
    if (T.marks >= 2 && T.marks < 5 && T.lead >= 0 && rank[0] !== T.lead && T.t - T.saidAt > 1.6) say(told(pickLine(CALL.change), rank));
    T.lead = rank[0];
}
function frame(ts) {
    if (!T.wrap || !T.wrap.isConnected || T.phase !== 'run') return (T.raf = 0);
    T.raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0, (ts - T.last) / 1000)) * T.rate;
    T.last = ts;
    const was = T.t;
    T.t += dt;
    if (was < 0 && T.t >= 0) {
        sfx('hpBell');
        say(CALL.off);
    }
    if (T.t > 0 && T.t < T.plan.end - 0.8 && (T.hoof += dt / T.rate) > 0.34) {
        T.hoof = 0;
        sfx('hpHoof');
    }
    const rank = paint();
    if (rank && T.t > 0) tell(rank);
    if (T.t > T.plan.end) finish();
}
function finish() {
    const r = T.res;
    T.phase = 'end';
    T.t = T.plan.end;
    if (T.marks < 5) {
        T.marks = 5;
        T.say = told(CALL.win, r.order);
    }
    sfx(r.net > 0 ? (r.net >= r.stake * 8 ? 'rlBig' : 'rlWin') : 'rlLose');
    if (r.net > 0) buzz(30);
    refresh();
}
function launch(ticket) {
    const res = G.runRace(T.prix, ticket);
    if (!res) {
        sfx('error');
        return false;
    }
    Object.assign(T, { res, phase: 'run', plan: G.planRace(res.race, res.order), t: -1.1, rate: 1, lead: -1, saidAt: 0, marks: 0, say: CALL.ready, dim: null, n: T.n + 1, hoof: 0 });
    if (ticket) sfx('chips');
    if (reduceMotion()) T.t = T.plan.end;
    return true;
}
function next() {
    T.phase = 'bet';
    T.sel = [];
    if (T.prix && !G.prixReady()) T.prix = false;
    fit();
}

// une fois la piste posée dans la page : chacun à sa place, puis la course avance
function settle() {
    if (T.phase === 'bet') return;
    T.dim = null;
    paint();
    if (T.phase !== 'run' || T.raf) return;
    T.last = performance.now();
    T.raf = requestAnimationFrame(frame);
}

// ======================= l'écran =======================
function footHtml() {
    if (T.phase === 'run') return `<div class="rl-btns">${btn('Accélérer', { act: 'hpFast', wide: true, disabled: T.rate > 1 })}</div>`;
    if (T.phase === 'end') return `<div class="hp-res">${resultHtml()}</div><div class="rl-btns">${btn('Course suivante', { act: 'hpNext', kind: 'green', wide: true })}</div>`;
    const r = race();
    if (!r) return `<div class="rl-btns">${btn('Voir les autres courses', { act: 'hpPrix', data: { v: 0 }, wide: true })}</div>`;
    if (purse() < CHIPS[0].v)
        return `<p class="ct-note">Votre bourse est vide.</p><div class="rl-btns">${T.prix ? '' : btn('Regarder', { act: 'hpWatch' })}${btn('Passer à la caisse', { act: 'casTab', data: { v: 'caisse' }, kind: 'gold', cls: 'grow', icon: ['ui', 'casCaisse'] })}</div>`;
    const ok = ready(),
        o = ok ? G.rapport(r, T.kind, T.sel) : 0;
    const note = !ok
        ? T.kind === 'couple'
            ? T.sel.length
                ? 'Et avec quel cheval ?'
                : 'Choisissez deux chevaux.'
            : 'Choisissez un cheval.'
        : T.stake
          ? `${exact(T.stake)} sur ${T.sel.map(i => horse(i).name).join(' et ')} : ${exact(Math.floor(T.stake * o + 1e-6))} plaques à l’arrivée.`
          : 'Posez vos plaques.';
    const left = most() - T.stake;
    return `<p class="hp-note">${note}</p><div class="rl-rack">${CHIPS.map(c => `<button role="radio" aria-checked="false" data-act="hpChip" data-v="${c.v}" aria-label="Ajouter ${c.v} plaques"${c.v > left ? ' data-short' : ''}>${art('ui', 'casChip' + c.v)}</button>`).join('')}</div><div class="rl-btns">${
        T.stake ? btn('Effacer', { act: 'hpClear' }) : T.prix ? btn('Règles', { act: 'open', data: { sheet: 'hpRules' } }) : btn('Regarder', { act: 'hpWatch' })
    }${btn(T.stake ? `Parier (${exact(T.stake)})` : 'Parier', { act: 'hpGo', kind: 'green', cls: 'grow', disabled: !ok || !T.stake })}</div>`;
}
defineSheet('courses', {
    cls: 'sheet-rl sheet-ct sheet-hp',
    keepImg: true,
    title: () => `${ico(['ui', 'casCourses'])}<span class="rl-title">Les courses</span>${purseHtml(shown())}`,
    open() {
        // une course quittée en route est déjà réglée : on montre l'arrivée
        if (T.phase === 'run') {
            T.phase = 'end';
            T.t = T.plan.end;
            T.say = told(CALL.win, T.res.order);
        } else if (T.phase === 'end') next();
        T.dim = null;
        T.raf = 0;
        fit();
    },
    render(_, sh) {
        if (!G.coursesOpen()) return [];
        if (T.phase === 'bet' && T.prix && !G.prixOpen()) T.prix = false;
        T.wrap = sh.el;
        sh.el.dataset.phase = T.phase === 'bet' ? 'bet' : 'race';
        sh.el.classList.toggle('photo', T.phase === 'end');
        if (T.phase === 'bet') return betBlocks();
        requestAnimationFrame(settle);
        return runBlocks();
    },
    foot: footHtml,
});
defineSheet('hpRules', {
    title: () => `${ico(['ui', 'casCourses'])}Les paris`,
    render: () =>
        lines([
            ...Object.values(PARIS).map(p => [['ui', 'casPlaques'], `${p.name} : ${p.text.charAt(0).toLowerCase()}${p.text.slice(1)}.`]),
            [['ui', 'casCourses'], 'Un rapport de 3,5 rend 3 plaques et demie pour une plaque misée. Plus un cheval a de chances, plus son rapport est petit.'],
            [['ui', 'casCaisse'], `Le guichet garde ${Math.round((1 - COURSES.keep) * 100)} % des mises. Au Grand Prix, il ne garde rien et accepte des mises deux fois plus hautes.`],
            [['ui', 'clock'], 'Les six partants et leurs rapports ne changent pas tant que la course n’est pas partie.'],
        ]),
});

export function setupCourses() {
    const bet = f => (el, d) => {
        if (T.phase !== 'bet') return false;
        return f(d);
    };
    actions({
        hpPrix: bet(d => {
            T.prix = d.v === '1';
            T.sel = [];
        }),
        hpKind: bet(d => {
            T.kind = d.v;
            T.sel = T.sel.slice(0, PARIS[T.kind].n);
            fit();
        }),
        hpPick: bet(d => {
            const i = +d.i,
                n = PARIS[T.kind].n;
            T.sel = T.sel.includes(i) ? T.sel.filter(x => x !== i) : [...T.sel, i].slice(-n);
            sfx('pop');
            fit();
        }),
        hpChip: bet(d => {
            const top = most();
            if (T.stake >= top || T.stake + CHIPS[0].v > top) {
                sfx('error');
                return false;
            }
            T.stake = Math.min(top, T.stake + +d.v);
            sfx('chip');
            buzz(8);
        }),
        hpClear: bet(() => {
            T.stake = 0;
            sfx('chip');
        }),
        hpGo: bet(() => ready() && T.stake > 0 && launch({ kind: T.kind, sel: [...T.sel], stake: T.stake })),
        hpWatch: bet(() => !T.prix && launch(null)),
        hpFast: () => {
            T.rate = 5;
        },
        hpNext: () => T.phase === 'end' && next(),
    });
}
