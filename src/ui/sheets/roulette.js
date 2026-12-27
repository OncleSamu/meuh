// La table de roulette du casino (1.280) : le tapis, les annonces, les habitués, et la bille qui tourne.
// Les règles sont dans systems/roulette.js, l'argent dans systems/casino.js : ici, on montre et on fait miser.
import { sfx, buzz } from '../../core/bus.js';
import { fmt, s } from '../../core/format.js';
import { ANNOUNCES, CHIPS, CROUPIER, GRADES, REGULARS, WHEEL } from '../../data/casino.js';
import { VILLAGERS } from '../../data/village.js';
import * as G from '../../systems/index.js';
import { wheelBowl, wheelLight, wheelRotor } from '../../art/casino/roue.js';
import { chipAt, regularChip } from '../../art/casino/plaques.js';
import { actions } from '../dom.js';
import { art, artImg, ico } from '../icons.js';
import { btn, lines } from '../kit.js';
import { reduceMotion } from '../fx.js';
import { refresh, ui } from '../app.js';
import { defineSheet, openSheet, topSheet } from '../sheets.js';

// ---------------- la partie en cours (rien n'est rangé avant le lancer) ----------------
const T = { phase: 'bet', bets: {}, undo: [], others: [], res: null, say: '', mood: {}, wrap: null, plan: null, t: 0, last: 0, raf: 0, angle: 0, ball: null };
const chip = () => (CHIPS.some(c => c.v === ui.sel.rlChip) ? ui.sel.rlChip : 25);
const pick = list => list[Math.floor(Math.random() * list.length)];
// à la table, la bourse se lit à la plaque près
const exact = n => (n < 1e6 ? String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f') : fmt(n));
const staked = () => G.stakeOf(T.bets);
// pendant que la bille roule, la bourse ne dit pas encore le résultat
const shown = () => (T.phase === 'spin' ? G.casino().purse - T.res.ret : G.casino().purse - staked());

function newRound() {
    T.others = G.rouletteOthers();
    T.mood = {};
    const talk = pick(T.others);
    if (talk) T.mood[talk.id] = { text: pick(REGULARS[talk.id].bet) };
}

// ======================= le tapis =======================
// 360 × 388 : les chances simples et les douzaines à gauche, douze rangées de trois numéros, le zéro en haut, les colonnes en bas
const NX = 82,
    NW = (356 - NX) / 3,
    NY = 34,
    NH = 27,
    BOT = NY + NH * 12;
const EVENS = [
    ['manque', '1 à 18'],
    ['pair', 'Pair'],
    ['rouge', ''],
    ['noir', ''],
    ['impair', 'Impair'],
    ['passe', '19 à 36'],
];
const cellXY = n => (n === 0 ? [NX + NW * 1.5, 19] : [NX + (((n - 1) % 3) + 0.5) * NW, NY + (Math.floor((n - 1) / 3) + 0.5) * NH]);
const RECT = {
    ...Object.fromEntries(EVENS.map(([k], i) => [k, [4, NY + i * 2 * NH, 38, 2 * NH]])),
    ...Object.fromEntries(['d1', 'd2', 'd3'].map((k, i) => [k, [42, NY + i * 4 * NH, NX - 42, 4 * NH]])),
    ...Object.fromEntries(['c1', 'c2', 'c3'].map((k, i) => [k, [NX + i * NW, BOT, NW, 26]])),
};
// où se pose le jeton d'une mise
function betXY(k) {
    if (RECT[k]) return [RECT[k][0] + RECT[k][2] / 2, RECT[k][1] + RECT[k][3] / 2];
    const nums = G.betNums(k);
    if (nums.includes(0) && nums.length > 1) return nums.length === 2 ? [cellXY(nums[1])[0], NY] : nums.length === 3 ? [NX + NW * (nums[1] === 1 ? 1 : 2), NY] : [NX, NY];
    if (nums.length === 3 || nums.length === 6) return [NX, nums.reduce((a, n) => a + cellXY(n)[1], 0) / nums.length];
    const p = nums.map(cellXY);
    return [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
}
// la mise visée par un point du tapis : le bord entre deux cases vise les deux, un angle en vise quatre
function betAt(x, y) {
    for (const [k, [a, b, w, h]] of Object.entries(RECT)) if (x >= a && x < a + w - (a === 42 ? 7 : 0) && y >= b && y < b + h && !(k[0] === 'c' && y < BOT + 3)) return k;
    if (x < NX - 8 || x > 358 || y < 2 || y > BOT + 3) return null;
    const EX = 17,
        EY = 7;
    const col = Math.max(0, Math.min(2, Math.floor((x - NX) / NW))),
        fx = x - NX - col * NW;
    const side = col === 0 && fx < 9; // le bord gauche des rangées : transversales et sixains
    const link = fx < EX && col > 0 ? -1 : fx > NW - EX && col < 2 ? 1 : 0; // le voisin de gauche ou de droite
    if (y < NY - EY) return '0';
    if (y < NY + EY) {
        if (side) return '0,1,2,3';
        if (link) return col + link + col === 1 ? '0,1,2' : '0,2,3';
        return `0,${col + 1}`;
    }
    const row = Math.min(11, Math.floor((y - NY) / NH)),
        fy = y - NY - row * NH;
    const up = fy < EY && row > 0 ? -1 : fy > NH - EY && row < 11 ? 1 : 0;
    const r0 = Math.min(row, row + up),
        n = row * 3 + col + 1;
    if (side) return G.numKey(up ? [1, 2, 3, 4, 5, 6].map(i => r0 * 3 + i) : [1, 2, 3].map(i => row * 3 + i));
    if (link && up) {
        const c0 = Math.min(col, col + link);
        return G.numKey([r0 * 3 + c0 + 1, r0 * 3 + c0 + 2, r0 * 3 + c0 + 4, r0 * 3 + c0 + 5]);
    }
    if (link) return G.numKey([n, n + link]);
    if (up) return G.numKey([n, n + up * 3]);
    return String(n);
}
const COL = { rouge: '#b3262f', noir: '#231d22', vert: '#2a7a45' };
const txt = (x, y, t, size, rot = 0) => `<text x="${x}" y="${y}" font-size="${size}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''} dominant-baseline="central">${t}</text>`;
const zero = `M${NX} ${NY} L${NX} 18 Q${NX} 5 ${NX + 16} 5 L340 5 Q356 5 356 18 L356 ${NY}Z`;
const FELT = `<g class="rl-lines"><path d="${zero}" fill="${COL.vert}"/>${Array.from({ length: 36 }, (_, i) => {
    const [x, y] = cellXY(i + 1);
    return `<rect x="${x - NW / 2}" y="${y - NH / 2}" width="${NW}" height="${NH}" fill="${COL[G.colorOf(i + 1)]}"/>`;
}).join('')}${Object.values(RECT)
    .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1b6a44"/>`)
    .join('')}</g><g class="rl-txt">${txt(...cellXY(0), 0, 18)}${Array.from({ length: 36 }, (_, i) => txt(...cellXY(i + 1), i + 1, 17)).join('')}${EVENS.map(([k, t]) => {
    const [x, y] = betXY(k);
    return t ? txt(x, y, t, 12.5, -90) : `<path d="M${x} ${y - 17} L${x + 11} ${y} L${x} ${y + 17} L${x - 11} ${y}Z" fill="${COL[k]}" stroke="#f3dfa8" stroke-width="1.4"/>`;
}).join('')}${['1re douzaine', '2e douzaine', '3e douzaine'].map((t, i) => txt(...betXY('d' + (i + 1)), t, 13, -90)).join('')}${['c1', 'c2', 'c3'].map(k => txt(...betXY(k), '2 pour 1', 11.5)).join('')}</g>`;

// ======================= la piste des annonces =======================
// le cylindre déplié en stade : 37 cases de même longueur le long de la ligne du milieu
const ST = { x: 180, r: 96, y0: 112, y1: 276, w: 42 };
const stadium = d => {
    const { x, r, y0, y1 } = ST,
        half = Math.PI * r,
        side = y1 - y0,
        total = 2 * half + 2 * side;
    d = ((d % total) + total) % total;
    const arc = (cy, a) => [x + r * Math.sin(a), cy - r * Math.cos(a), Math.sin(a), -Math.cos(a)];
    if (d <= half / 2) return arc(y0, d / r);
    if ((d -= half / 2) <= side) return [x + r, y0 + d, 1, 0];
    if ((d -= side) <= half) return arc(y1, Math.PI / 2 + d / r);
    if ((d -= half) <= side) return [x - r, y1 - d, -1, 0];
    return arc(y0, -Math.PI / 2 + (d - side) / r);
};
const STEP = (2 * Math.PI * ST.r + 2 * (ST.y1 - ST.y0)) / 37;
const stPt = (d, k) => {
    const [x, y, nx, ny] = stadium(d);
    return `${(x + nx * k).toFixed(1)} ${(y + ny * k).toFixed(1)}`;
};
const strip = (i, k0, k1) => {
    const q = [0, 1, 2, 3, 4].map(j => (i - 0.5 + j / 4) * STEP);
    return `M${q.map(d => stPt(d, k1)).join(' L')} L${[...q].reverse().map(d => stPt(d, k0)).join(' L')}Z`;
};
const inner = `M${Array.from({ length: 74 }, (_, i) => stPt((i * STEP) / 2, -ST.w / 2 - 2)).join(' L')}Z`;
const TRACK = `<g class="rl-lines">${WHEEL.map((n, i) => `<path d="${strip(i, -ST.w / 2, ST.w / 2)}" fill="${COL[G.colorOf(n)]}"/>`).join('')}</g><clipPath id="rlIn"><path d="${inner}"/></clipPath><g clip-path="url(#rlIn)" class="rl-lines"><rect x="60" y="0" width="240" height="166" fill="#1b6a44"/><rect x="60" y="166" width="240" height="66" fill="#23774e"/><rect x="60" y="232" width="240" height="160" fill="#1b6a44"/></g><g class="rl-txt">${WHEEL.map((n, i) => {
    const [x, y] = stadium(i * STEP);
    return txt(x.toFixed(1), y.toFixed(1), n, 16);
}).join('')}${txt(180, 104, 'Voisins', 17)}${txt(180, 124, 'du zéro', 17)}${txt(180, 199, 'Orphelins', 17)}${txt(180, 280, 'Tiers', 17)}</g>`;
function trackAt(x, y) {
    let best = -1,
        bd = 24;
    WHEEL.forEach((n, i) => {
        const [a, b] = stadium(i * STEP),
            d = Math.hypot(a - x, b - y);
        if (d < bd) [bd, best] = [d, i];
    });
    if (best >= 0) return { near: WHEEL[best] };
    if (Math.abs(x - 180) > 74 || y < 38 || y > 350) return null;
    return { ann: y < 166 ? 'voisins' : y < 232 ? 'orphelins' : 'tiers' };
}

// ======================= poser, reprendre =======================
const canBet = () => T.phase !== 'spin';
function put(add) {
    if (!canBet()) return false;
    if (T.phase === 'result') clearResult();
    const sum = G.stakeOf(add);
    if (sum > shown()) {
        T.say = shown() < CHIPS[0].v ? 'Votre bourse est vide. La caisse est dans le hall.' : 'Il vous manque des plaques pour cette mise.';
        sfx('error');
        return false;
    }
    for (const [k, v] of Object.entries(add))
        if ((T.bets[k] || 0) + v > G.betMax(k, G.tableMax())) {
            T.say = `${G.betName(k)} : ${fmt(G.betMax(k, G.tableMax()))} au plus à cette table.`;
            sfx('error');
            return false;
        }
    T.undo.push({ ...T.bets });
    for (const [k, v] of Object.entries(add)) T.bets[k] = (T.bets[k] || 0) + v;
    sfx('chip');
    buzz(8);
    return true;
}
const setBets = b => {
    T.undo.push({ ...T.bets });
    T.bets = b;
};
function clearResult() {
    T.phase = 'bet';
    T.res = null;
    T.bets = {};
    T.undo = [];
    newRound();
}
const oddsText = k => `${G.betName(k)} : paie ${G.betOdds(k)} fois la mise`;

// le doigt glisse sur le tapis : on montre les numéros visés, et on pose en levant le doigt
let aim = null;
const NS = 'http://www.w3.org/2000/svg';
function aimAt(e) {
    const el = aim.el;
    const m = el.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    if (el.dataset.v === 'piste') {
        const t = trackAt(p.x, p.y);
        if (!t) return null;
        if (t.ann) return { key: t.ann, text: `${ANNOUNCES[t.ann].name} : ${ANNOUNCES[t.ann].text}`, bets: G.announceBets(t.ann, chip()) };
        const near = G.neighborNums(t.near);
        return { key: 'n' + t.near, text: `Le ${t.near} et ses voisins : 5 plaques`, bets: Object.fromEntries(near.map(n => [String(n), chip()])) };
    }
    const k = betAt(p.x, p.y);
    return k && G.betValid(k) ? { key: k, text: oddsText(k), bets: { [k]: chip() } } : null;
}
const outline = n => {
    if (ui.sel.rlPiste) return `<path d="${strip(WHEEL.indexOf(n), -ST.w / 2, ST.w / 2)}"/>`;
    if (n === 0) return `<path d="${zero}"/>`;
    const [x, y] = cellXY(n);
    return `<rect x="${x - NW / 2}" y="${y - NH / 2}" width="${NW}" height="${NH}"/>`;
};
function showAim(hit) {
    let g = aim.el.querySelector('.rl-aim');
    if (!g) {
        g = document.createElementNS(NS, 'g');
        g.setAttribute('class', 'rl-aim');
        aim.el.insertBefore(g, aim.el.querySelector('.rl-chips'));
    }
    const nums = hit ? new Set(Object.keys(hit.bets).flatMap(G.betNums)) : [];
    g.innerHTML = [...nums].map(outline).join('') + (hit && RECT[hit.key] ? `<rect x="${RECT[hit.key][0]}" y="${RECT[hit.key][1]}" width="${RECT[hit.key][2]}" height="${RECT[hit.key][3]}"/>` : '');
    const say = document.querySelector('.rl-say');
    if (say && hit) say.textContent = hit.text;
}
function setupAim() {
    document.addEventListener('pointerdown', e => {
        const el = e.target.closest && e.target.closest('.rl-felt');
        if (!el || !canBet() || e.button) return;
        aim = { el, id: e.pointerId, hit: null };
        aim.hit = aimAt(e);
        showAim(aim.hit);
    });
    window.addEventListener('pointermove', e => {
        if (!aim || e.pointerId !== aim.id) return;
        const hit = aimAt(e);
        if ((hit && hit.key) !== (aim.hit && aim.hit.key)) {
            aim.hit = hit;
            showAim(hit);
        }
    });
    const end = ok => e => {
        if (!aim || e.pointerId !== aim.id) return;
        const { hit } = aim;
        showAim(null);
        aim = null;
        if (ok && hit && put(hit.bets)) T.say = hit.text;
        refresh();
    };
    window.addEventListener('pointerup', end(true));
    window.addEventListener('pointercancel', end(false));
}

// ======================= la roue tourne =======================
const REEL = { rate: 1 };
function place() {
    const w = T.wrap;
    if (!w) return;
    const rot = w.querySelector('.rl-rotor'),
        ball = w.querySelector('.rl-ball');
    if (!rot) return;
    rot.style.transform = `rotate(${T.angle.toFixed(2)}deg)`;
    if (T.ball) {
        const a = ((T.ball.a - 90) * Math.PI) / 180,
            R = w.querySelector('.rl-wheel').clientWidth / 400;
        ball.hidden = false;
        ball.style.transform = `translate(${(T.ball.r * R * Math.cos(a)).toFixed(2)}px, ${(T.ball.r * R * Math.sin(a)).toFixed(2)}px)`;
    } else ball.hidden = true;
}
function frame(ts) {
    const w = T.wrap;
    if (!w || !w.isConnected) return (T.raf = 0);
    T.raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0, (ts - T.last) / 1000));
    T.last = ts;
    if (T.phase === 'spin' && T.plan) {
        const p = T.plan,
            t0 = T.t;
        T.t += dt * REEL.rate;
        for (const c of p.clicks) if (t0 < c && T.t >= c) sfx(c === p.hit ? 'rlTap' : 'rlHop');
        if (t0 < p.leave * 0.9 && T.t >= p.leave * 0.9) {
            T.say = CROUPIER.stop;
            const say = w.querySelector('.rl-say');
            if (say) say.textContent = T.say;
        }
        T.angle = p.rotor(T.t);
        T.ball = { a: p.ball(T.t), r: p.radius(T.t) };
        if (T.t > p.dur + 0.9) land();
    } else if (!reduceMotion()) {
        // entre deux lancers, le plateau tourne doucement, la bille dans sa case
        const d = 11 * dt;
        T.angle += d;
        if (T.ball) T.ball.a += d;
    } else return place();
    place();
}
function startLoop(wrap) {
    T.wrap = wrap;
    if (T.raf) return;
    T.last = performance.now();
    T.raf = requestAnimationFrame(frame);
}
function launch() {
    if (!canBet()) return false;
    if (T.phase === 'result') return false;
    const res = G.rouletteSpin(T.bets, T.others);
    if (!res) {
        sfx('error');
        return false;
    }
    T.res = res;
    T.phase = 'spin';
    T.mood = {};
    T.say = CROUPIER.spin;
    T.t = 0;
    REEL.rate = 1;
    T.plan = G.planSpin(res.n, { start: T.angle % 360 });
    if (reduceMotion()) T.t = T.plan.dur;
    else sfx('rlRoll');
    startLoop(T.wrap);
    return true;
}
function land() {
    const r = T.res;
    T.phase = 'result';
    T.plan = null;
    T.say = G.callOf(r.n);
    T.mood = Object.fromEntries(r.others.map(o => [o.id, { net: o.net }]));
    const talk = r.others.find(o => o.net > 0) || pick(r.others);
    if (talk) T.mood[talk.id].text = pick(REGULARS[talk.id][talk.net > 0 ? 'win' : 'lose']);
    sfx(r.net > 0 ? (r.net >= r.stake * 8 ? 'rlBig' : 'rlWin') : 'rlLose');
    if (r.net > 0) buzz(30);
    refresh();
}

// ======================= l'écran =======================
const stage = () => `<div class="rl-bg"></div><div class="rl-wheel" data-act="rlFast">${wheelBowl()}<div class="rl-rotor">${wheelRotor()}</div>${wheelLight()}<div class="rl-ball" hidden><i></i></div></div>`;
const histHtml = () => {
    const h = G.casino().rl.hist.slice(T.phase === 'spin' ? 1 : 0, 13);
    return h.length ? `<div class="rl-hist" aria-label="Derniers numéros">${h.map((n, i) => `<b class="${G.colorOf(n)}${i ? '' : ' new'}">${n}</b>`).join('')}</div>` : '';
};
function peopleHtml() {
    return `<div class="rl-seats">${T.others
        .map(o => {
            const m = T.mood[o.id] || {};
            return `<div class="rl-seat" style="--c:${REGULARS[o.id].col}">${m.text ? `<p>${m.text}</p>` : ''}<span class="rl-face${m.net > 0 ? ' up' : ''}">${artImg('villager', o.id)}</span><small>${
                T.phase === 'result' && m.net !== undefined ? `<b class="${m.net > 0 ? 'up' : ''}">${m.net > 0 ? '+' : ''}${fmt(m.net)}</b>` : VILLAGERS[o.id].name.replace(/^(Mamie|Tonton|Chef|Monsieur|Madame|Capitaine|Frère) /, '')
            }</small></div>`;
        })
        .join('')}</div><div class="rl-host"><p class="rl-say" aria-live="polite">${T.say || CROUPIER.first}</p><span class="rl-face">${artImg('villager', 'celestine')}</span></div>`;
}
function resultHtml() {
    const r = T.res;
    if (T.phase !== 'result' || !r) return '';
    return `<div class="rl-res ${G.colorOf(r.n)}"><b class="rl-num">${r.n}</b><span>${
        r.net > 0 ? `Vous gagnez <b>${fmt(r.net)}</b> plaque${s(r.net)}` : r.net === 0 ? 'Vous retrouvez votre mise' : r.ret ? `La table vous rend <b>${fmt(r.ret)}</b> plaque${s(r.ret)} sur ${fmt(r.stake)}` : `Perdu : <b>${fmt(r.stake)}</b> plaque${s(r.stake)}`
    }${r.grade ? `<small>Votre carte passe à « ${GRADES[r.grade].name} »</small>` : ''}</span></div>`;
}
function feltHtml() {
    const piste = !!ui.sel.rlPiste,
        win = T.phase === 'result' ? T.res.n : -1;
    const at = k => (piste ? null : betXY(k));
    let chips = '';
    if (!piste) {
        const seen = {};
        for (const o of T.others)
            for (const k of Object.keys(o.bets)) {
                const [x, y] = at(k),
                    j = (seen[k] = (seen[k] || 0) + 1);
                // les jetons des habitués se rangent à côté du milieu, qui reste libre pour le joueur
                const dead = win >= 0 && !G.betReturn(k, 1, win);
                chips += `<g class="${dead ? 'dead' : ''}">${regularChip(x + (RECT[k] ? 0 : 14) + (RECT[k] && k[0] === 'c' ? 26 : 0), y + (RECT[k] && k[0] !== 'c' ? 17 : 0) - (j - 1) * 4, 7.4, o.id)}</g>`;
            }
        for (const [k, v] of Object.entries(T.bets)) {
            const [x, y] = at(k),
                back = win >= 0 ? Math.floor(G.betReturn(k, v, win)) : 0;
            const n = Math.min(3, Math.ceil(v / 100));
            let pile = '';
            for (let i = 1; i < n; i++) pile += chipAt(x, y + (n - i) * 2.4, 12, G.chipFor(v));
            chips += `<g class="mine${win >= 0 && !back ? ' dead' : ''}">${pile}${chipAt(x, y, 12, G.chipFor(v), v > 9999 ? Math.floor(v / 1000) + 'k' : v)}</g>`;
            if (back > v) chips += `<g class="pay">${chipAt(x + 17, y - 5, 12, G.chipFor(back), back > 9999 ? Math.floor(back / 1000) + 'k' : back)}</g>`;
        }
    } else if (staked())
        chips = `<g class="rl-txt sm">${txt(180, 306, `${fmt(staked())} plaques`, 12)}${txt(180, 320, 'sur le tapis', 12)}</g>`;
    const mark = win < 0 ? '' : `<g class="rl-win">${outline(win)}</g>`;
    return `<svg class="rl-felt" data-v="${piste ? 'piste' : 'tapis'}" viewBox="0 0 360 388" role="img" aria-label="Le tapis de jeu">${piste ? TRACK : FELT}${mark}<g class="rl-chips">${chips}</g></svg>`;
}
const rackHtml = () =>
    `<div class="rl-rack" role="radiogroup" aria-label="Valeur de la plaque">${CHIPS.map(
        c => `<button role="radio" aria-checked="${c.v === chip()}" class="${c.v === chip() ? 'on' : ''}" data-act="rlChip" data-v="${c.v}" aria-label="${c.v} plaques"${c.v > shown() ? ' data-short' : ''}>${art('ui', 'casChip' + c.v)}</button>`,
    ).join('')}<button class="rl-swap" data-act="rlPiste" aria-pressed="${!!ui.sel.rlPiste}">${ico(['ui', ui.sel.rlPiste ? 'scroll' : 'casRoulette'])}<span>${ui.sel.rlPiste ? 'Tapis' : 'Annonces'}</span></button></div>`;

function footHtml() {
    if (T.phase === 'spin') return `<div class="rl-btns">${btn('Accélérer', { act: 'rlFast', wide: true })}</div>`;
    if (shown() + staked() < CHIPS[0].v && T.phase === 'bet') return `<div class="rl-btns">${btn('Passer à la caisse', { act: 'casTab', data: { v: 'caisse' }, kind: 'gold', wide: true, icon: ['ui', 'casCaisse'] })}</div>`;
    const last = G.casino().rl.last,
        lastN = G.stakeOf(last);
    if (!staked() || T.phase === 'result')
        return `<div class="rl-btns">${btn('Règles', { act: 'open', data: { sheet: 'rlRules' } })}${btn(lastN ? `Rejouer (${fmt(lastN)})` : 'Rejouer', { act: 'rlAgain', kind: lastN ? 'gold' : '', cls: 'grow', disabled: !lastN || lastN > G.casino().purse })}</div>`;
    return `<div class="rl-btns">${btn('Annuler', { act: 'rlUndo', disabled: !T.undo.length })}${btn('Doubler', { act: 'rlDouble', disabled: staked() > shown() })}${btn(`Lancer (${fmt(staked())})`, { act: 'rlSpin', kind: 'green', cls: 'grow' })}</div>`;
}

defineSheet('roulette', {
    cls: 'sheet-rl',
    title: () => `${ico(['ui', 'casRoulette'])}<span class="rl-title">La roulette</span><button class="rl-purse" data-act="casTab" data-v="caisse" aria-label="Aller à la caisse">${ico(['ui', 'casPlaques'])}<b>${exact(shown())}</b></button>`,
    open() {
        if (T.phase !== 'spin') {
            Object.assign(T, { phase: 'bet', bets: {}, undo: [], res: null, say: G.casino().n ? pick(CROUPIER.open) : '' });
            if (!T.others.length) newRound();
        }
    },
    render(_, sh) {
        if (!G.rouletteOpen()) return [];
        if (!T.others.length) newRound();
        const body = sh.el.querySelector('.sheet-body');
        body.dataset.phase = T.phase;
        requestAnimationFrame(() => {
            startLoop(sh.el);
            place();
        });
        return [
            ['stage', stage(), 'rl-stage'],
            ['hist', histHtml(), 'rl-top'],
            ['people', peopleHtml(), 'rl-people'],
            ['res', resultHtml(), 'rl-resw'],
            ['table', feltHtml(), 'rl-table'],
            ['rack', rackHtml(), 'rl-rackw'],
        ];
    },
    foot: footHtml,
    close() {
        // fermée pendant le lancer : le résultat est déjà rangé, on ne le rejoue pas
        if (T.phase === 'spin') Object.assign(T, { phase: 'bet', bets: {}, undo: [], res: null, plan: null });
        T.others = [];
    },
});

defineSheet('rlRules', {
    title: () => `${ico(['ui', 'casRoulette'])}Les règles de la roulette`,
    render() {
        const m = G.tableMax();
        const odds = [
            ['Plein, un numéro', 35, m],
            ['Cheval, deux numéros', 17, m * 2],
            ['Transversale, trois numéros', 11, m * 3],
            ['Carré, quatre numéros', 8, m * 4],
            ['Sixain, six numéros', 5, m * 6],
            ['Douzaine ou colonne', 2, m * 12],
            ['Rouge, noir, pair, impair, manque, passe', 1, m * 18],
        ];
        return `${lines([
            [['ui', 'casChip25'], 'Choisissez une plaque, puis touchez le tapis. Glissez le doigt sur une ligne pour miser sur deux numéros, sur un angle pour en couvrir quatre.'],
            [['ui', 'casRoulette'], 'Le cylindre a 37 cases, de 0 à 36. C’est une roulette européenne, avec un seul zéro.'],
            [['ui', 'casPlaques'], 'Au zéro, les chances simples récupèrent la moitié de leur mise.'],
            [['ui', 'casCaisse'], 'Sur la durée, la maison garde 2,7 % des mises, et 1,35 % sur les chances simples. Aucune façon de miser n’y change rien.'],
        ])}<table class="rl-odds"><thead><tr><th>Mise</th><th>Paie</th><th>Au plus</th></tr></thead><tbody>${odds.map(([n, o, x]) => `<tr><td>${n}</td><td>${o} fois</td><td>${fmt(x)}</td></tr>`).join('')}</tbody></table>`;
    },
});

// un bouton coupé court : la fenêtre du casino s'ouvre au bon volet
export function setupRoulette() {
    setupAim();
    actions({
        rlChip: (el, d) => (ui.sel.rlChip = +d.v),
        rlPiste: () => (canBet() ? ((ui.sel.rlPiste = !ui.sel.rlPiste), true) : false),
        rlUndo: () => {
            if (!canBet() || !T.undo.length) return false;
            T.bets = T.undo.pop();
            sfx('chip');
        },
        rlDouble: () => {
            if (!canBet() || staked() > shown()) return false;
            const max = G.tableMax();
            const b = Object.fromEntries(Object.entries(T.bets).map(([k, v]) => [k, Math.min(v * 2, G.betMax(k, max))]));
            if (G.stakeOf(b) === staked()) {
                T.say = 'Vous êtes déjà au maximum de la table.';
                return false;
            }
            setBets(b);
            sfx('chips');
        },
        rlAgain: () => {
            if (!canBet()) return false;
            const last = { ...G.casino().rl.last };
            if (T.phase === 'result') clearResult();
            if (!G.rouletteCan(last)) return false;
            setBets(last);
            sfx('chips');
            T.say = 'Même mise. Lancez quand vous voulez.';
        },
        rlSpin: () => launch(),
        rlFast: () => {
            if (T.phase === 'spin') REEL.rate = 4;
        },
    });
}
export const rouletteBusy = () => T.phase === 'spin' && topSheet() && topSheet().name === 'roulette';
export const openRoulette = () => openSheet('roulette');
