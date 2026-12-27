// Les machines à sous du casino (1.282) : les rouleaux qui tournent, le levier, les lignes gagnantes, les tours gratuits.
// Le tirage et l'argent sont dans systems/rouleaux.js et systems/galerie.js : quand les rouleaux partent, tout est déjà rangé.
import { sfx, buzz } from '../../core/bus.js';
import { fmt, s } from '../../core/format.js';
import { NEIGHBORS, SLOTS } from '../../data/galerie.js';
import { GRADES } from '../../data/casino.js';
import * as G from '../../systems/index.js';
import { leverArt, reelImage, slotTop, symbolSvg, SYMBOL_NAMES, cabinetSvg } from '../../art/casino/machines.js';
import { chipAt } from '../../art/casino/plaques.js';
import { actions } from '../dom.js';
import { artImg, ico } from '../icons.js';
import { btn, lines, section } from '../kit.js';
import { confetti, reduceMotion } from '../fx.js';
import { markDirty, refresh } from '../app.js';
import { defineSheet, sheetOpts, topSheet } from '../sheets.js';
import { exact, pickLine, purseHtml } from './cartes.js';

const T = { id: '', phase: 'idle', res: null, legs: null, stops: 0, t: 0, last: 0, raf: 0, el: null, tally: 0, cyc: 0, cycT: 0, wait: 0, who: 'paul', say: '', pull: false, tick: 0 };
const cur = () => SLOTS[T.id];
const st = () => G.reelState(T.id);
const lever = m => m.id !== 'recolte';
const free = () => (T.phase === 'spin' ? T.res.wasFree : !!st().free);
// la bourse ne dit pas le résultat avant les rouleaux
const purse = () => G.casino().purse - (T.res && T.phase !== 'idle' ? T.res.pay - T.tally : 0);

// ======================= les rouleaux =======================
// Un rouleau est une bande qui descend. p : la rangée de la bande posée en haut de la fenêtre.
const SPEED = 27;
const mod = (n, k) => ((n % k) + k) % k;
const OVER = 0.26; // il dépasse un peu, puis revient sur son cran
const leg = (n, p0, target, t0, dur, start) => {
    const near = mod(p0 - target, n),
        turns = Math.max(0, Math.round((SPEED * dur - near) / n)),
        dist = near + turns * n < 2.5 ? near + n : near + turns * n;
    return { p0, target, t0, dur, dist: dist + OVER, start };
};
function posOf(l, t) {
    const x = t - l.t0;
    if (x <= 0) return l.p0;
    const a = l.start ? 0.13 : 0;
    // le ressort : la bande remonte d'un rien avant de partir
    if (x < a) return l.p0 + 0.2 * Math.sin((Math.PI * x) / a);
    if (x < l.dur) {
        const u = (x - a) / (l.dur - a),
            e = l.start ? 0.12 : 0;
        return l.p0 - l.dist * (u < e ? (u * u) / (2 * e) : u - e / 2) / (1 - e / 2);
    }
    const k = x - l.dur;
    return l.p0 - l.dist + OVER * (1 - Math.exp(-13 * k) * Math.cos(26 * k));
}
const stopped = (l, t) => t >= l.t0 + l.dur;
// Quand un gros lot reste possible, les derniers rouleaux se font attendre.
function tension(m, res) {
    const wait = m.strips.map(() => false),
        col = i => res.win[i];
    if (m.scatter) {
        let suns = 0;
        m.strips.forEach((_, i) => {
            if (suns >= 2) wait[i] = true;
            suns += col(i).filter(x => x === m.scatter).length;
        });
    } else wait[2] = m.lines.some(l => ['sept', 'trefle', 'barre'].includes(col(0)[l[0]]) && col(0)[l[0]] === col(1)[l[1]]);
    return wait;
}
function launch() {
    if (T.phase === 'spin') return false;
    const res = G.reelSpin(T.id);
    if (!res) {
        sfx('error');
        T.say = 'Il vous manque des plaques pour cette mise.';
        return false;
    }
    const m = cur(),
        wait = tension(m, res),
        calm = reduceMotion();
    let at = calm ? 0.12 : 0.95;
    T.res = res;
    T.phase = 'spin';
    T.tally = 0;
    T.cyc = -1;
    T.t = 0;
    T.wait = 0;
    T.say = '';
    T.done = 0;
    T.legs = m.strips.map((b, i) => {
        if (i) at += calm ? 0.1 : (m.strips.length > 3 ? 0.27 : 0.38) + (wait[i] ? 1.15 : 0);
        return { ...leg(b.length, res.from[i], res.stops[i], 0, at, true), slow: wait[i] };
    });
    sfx('slPull');
    buzz(10);
    // si on lisait la vitre du bas, on remonte voir les rouleaux
    if (T.el) T.el.querySelector('.sheet-body').scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    startLoop();
    return true;
}
// toucher les rouleaux pendant qu'ils tournent les arrête l'un après l'autre
function slam() {
    if (T.phase !== 'spin') return;
    let k = 0;
    T.legs = T.legs.map((l, i) => {
        if (stopped(l, T.t) || (!l.start && l.fast)) return l;
        const p = posOf(l, T.t);
        return { ...leg(cur().strips[i].length, p, T.res.stops[i], T.t, 0.14 + 0.09 * k++, false), fast: true };
    });
}
function place() {
    const box = T.el && T.el.querySelector('.sl-reels');
    if (!box) return;
    const m = cur(),
        h = box.clientHeight / m.rows;
    if (!h) return;
    box.querySelectorAll('.sl-reel').forEach((r, i) => {
        const l = T.phase === 'spin' && T.legs[i],
            p = l ? posOf(l, T.t) : st().stops[i],
            n = m.strips[i].length;
        r.firstElementChild.style.transform = `translate3d(0, ${(-mod(p, n) * h).toFixed(2)}px, 0)`;
        r.classList.toggle('fast', !!l && T.t > l.t0 + (l.start ? 0.26 : 0) && !stopped(l, T.t + 0.05));
        r.classList.toggle('hot', !!l && !!l.slow && i > 0 && !stopped(l, T.t) && T.legs.slice(0, i).every(x => stopped(x, T.t)));
    });
}
function frame(ts) {
    if (!T.el || !T.el.isConnected) return (T.raf = 0);
    T.raf = requestAnimationFrame(frame);
    const dt = Math.min(0.08, Math.max(0, (ts - T.last) / 1000));
    T.last = ts;
    if (T.phase === 'spin') {
        T.t += dt;
        const n = T.legs.filter(l => stopped(l, T.t)).length;
        if (n > T.done) {
            sfx('slStop');
            const hot = T.legs[n] && T.legs[n].slow;
            if (hot && !T.legs[n].fast) sfx('slHot');
            T.done = n;
        } else if (T.done < T.legs.length && T.t - T.tick > 0.085) {
            T.tick = T.t;
            sfx('slTick');
        }
        if (T.t < T.tick) T.tick = 0;
        place();
        if (T.done === T.legs.length && T.t > Math.max(...T.legs.map(l => l.t0 + l.dur)) + 0.2) land();
        return;
    }
    if (T.phase === 'show') {
        const r = T.res;
        if (T.tally < r.pay) {
            // le compteur grimpe, plus vite quand la somme est grosse
            const step = Math.max(1, Math.ceil((r.pay * dt) / (r.pay > r.stake * 15 ? 2.2 : 0.7)));
            T.tally = Math.min(r.pay, T.tally + step);
            if (ts - T.tick * 1000 > 70 || T.tick < 1e3) {
                T.tick = ts / 1000;
                sfx('slCoin');
            }
            showNumbers();
            if (T.tally >= r.pay) refresh();
        }
        if (r.hits.length > 1 && ts > T.cycT) {
            T.cycT = ts + 1300;
            T.cyc = T.cyc + 1 >= r.hits.length ? 0 : T.cyc + 1;
            refresh();
        }
        // les tours gratuits s'enchaînent seuls
        if (st().free && T.tally >= r.pay && ts > T.wait && !document.hidden && topSheet() && topSheet().name === 'bandit') {
            if (launch()) refresh();
        }
    } else T.raf = (cancelAnimationFrame(T.raf), 0);
}
function startLoop() {
    if (T.raf || !T.el) return;
    T.last = performance.now();
    T.raf = requestAnimationFrame(frame);
}
function showNumbers() {
    const g = T.el.querySelector('.sl-gain b'),
        p = T.el.querySelector('.rl-purse b');
    if (g) g.textContent = exact(T.tally);
    if (p) p.textContent = exact(purse());
}
function land() {
    const r = T.res,
        big = r.jackpot || r.pay >= Math.max(1, r.stake || r.coin * cur().lines.length) * 15;
    T.phase = 'show';
    T.big = big;
    T.cyc = r.hits.length > 1 ? -1 : 0;
    T.cycT = performance.now() + 1100;
    T.tick = 0;
    T.wait = performance.now() + (r.free ? 2600 : r.pay ? 1300 : 500);
    const N = NEIGHBORS[T.who];
    T.say = r.jackpot ? 'Le jackpot ! Le jackpot est tombé !' : r.free ? pickLine(N.free) : big ? pickLine(N.big) : r.done ? `${r.done.n} tours gratuits : ${exact(r.done.won)} plaque${s(r.done.won)} !` : r.pay > (r.stake || r.pay) ? pickLine(N.win) : !r.pay && !r.wasFree && Math.random() < 0.3 ? pickLine(N.lose) : '';
    T.hello = pickLine(N.open);
    if (r.grade) T.say = `Votre carte passe à « ${GRADES[r.grade].name} » !`;
    sfx(r.jackpot ? 'slJack' : r.free ? 'slFree' : big ? 'rlBig' : r.pay ? 'slWin' : 'slNone');
    if (r.pay) buzz(big ? 60 : 20);
    if (r.jackpot) confetti();
    if (reduceMotion()) T.tally = r.pay;
    markDirty();
    refresh();
}

// ======================= l'écran =======================
const reelsHtml = m =>
    `<div class="sl-reels" data-act="slStop">${m.strips
        .map((b, i) => `<div class="sl-reel"><div class="sl-band" style="--n:${b.length + m.rows}"><img src="${reelImage(m.id, i)}" alt=""><img class="flou" src="${reelImage(m.id, i, true)}" alt=""></div></div>`)
        .join('')}<div class="sl-glass"></div></div>`;
const HUES = ['#ffd95e', '#ff7a6a', '#7fd0ff', '#8fe08a', '#ffa64d', '#e29bff'];
function linesHtml(m) {
    if (T.phase !== 'show' || !T.res.hits.length) return '';
    const r = T.res,
        n = m.strips.length,
        shown = T.cyc < 0 ? r.hits : [r.hits[T.cyc]],
        cells = new Set();
    let draw = '';
    for (const h of shown) {
        if (h.line < 0) {
            r.win.forEach((c, i) => c.forEach((x, k) => x === m.scatter && cells.add(`${i},${k}`)));
            continue;
        }
        const l = m.lines[h.line],
            pts = l.map((row, i) => `${i * 100 + 50},${row * 100 + 50}`).join(' ');
        l.forEach((row, i) => (i < h.n || (m.pays && h.n >= i + 1)) && cells.add(`${i},${row}`));
        draw += `<polyline points="${pts}" fill="none" stroke="#2a1210" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${pts}" fill="none" stroke="${HUES[h.line % 6]}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`;
    }
    const wins = [...cells].map(k => {
        const [i, row] = k.split(',').map(Number);
        return `<i style="left:${(i * 100) / n}%;top:${(row * 100) / m.rows}%;width:${100 / n}%;height:${100 / m.rows}%">${symbolSvg(r.win[i][row])}</i>`;
    });
    return `<div class="sl-veil"></div><svg class="sl-lines" viewBox="0 0 ${n * 100} ${m.rows * 100}" preserveAspectRatio="none" aria-hidden="true">${draw}</svg>${wins.join('')}`;
}
const linePlace = m => (m.lines.length > 1 && m.id === 'trefle' ? '' : m.lines.length === 1 ? '<span class="sl-pay1"></span>' : '');
function bannerHtml(m) {
    const r = T.res;
    if (T.phase !== 'show' || !r) return '';
    if (r.jackpot) return `<div class="sl-banner jack"><small>Jackpot</small><b>${exact(r.hits.find(h => h.jackpot).pay)}</b><small>plaques pour vous</small></div>${rain(26)}`;
    if (r.free) return `<div class="sl-banner sun"><span>${symbolSvg('soleil')}</span><b>${r.free} tours gratuits</b><small>Leurs gains sont doublés</small></div>`;
    if (r.done) return `<div class="sl-banner sun"><small>Fin des tours gratuits</small><b>${exact(r.done.won)} plaque${s(r.done.won)}</b></div>`;
    if (T.big) return `<div class="sl-banner"><small>${m.id === 'recolte' ? 'Belle récolte !' : 'Joli coup !'}</small><b>${exact(r.pay)} plaques</b></div>${rain(16)}`;
    return '';
}
// la pluie de plaques des gros gains
const rain = n =>
    reduceMotion()
        ? ''
        : `<div class="sl-rain">${Array.from({ length: n }, (_, i) => `<svg viewBox="0 0 32 32" style="left:${(i * 37 + 7) % 94}%;--d:${(i * 131) % 1100}ms;--s:${900 + ((i * 73) % 500)}ms">${chipAt(16, 16, 13, G.chipFor([5, 25, 100, 500, 1000][i % 5]))}</svg>`).join('')}</div>`;
const metersHtml = m => {
    const f = st().free,
        inFree = T.phase === 'spin' ? T.res.wasFree : !!f;
    return `<div class="sl-meter"><small>${m.lines.length > 1 ? `Mise, ${m.lines.length} lignes` : 'Mise'}</small><b>${inFree ? 'Offert' : exact(G.reelStake(m.id))}</b></div><div class="sl-meter sl-gain${T.phase === 'show' && T.res.pay ? ' on' : ''}"><small>Gain</small><b>${T.phase === 'show' ? exact(T.tally) : 0}</b></div>${
        inFree ? `<div class="sl-meter sun"><small>Tours gratuits</small><b>${T.phase === 'spin' ? T.res.left - T.res.free : f ? f.left : 0}</b></div>` : `<div class="sl-meter"><small>Plus beau gain</small><b>${exact(T.phase === 'spin' ? Math.min(st().best, T.best) : st().best)}</b></div>`
    }`;
};
const jackHtml = () => {
    const n = String(T.phase !== 'idle' && T.res && T.res.jackpot && T.phase === 'spin' ? T.res.pot : G.jackpotNow()).padStart(6, '0');
    return `<span role="img" aria-label="Jackpot : ${+n} plaques">${[...n].map((d, i) => `<i class="${i < 6 - String(+n).length ? 'off' : ''}">${d}</i>`).join('')}</span>`;
};
const payRow = (m, [pat, mul]) => `<div class="${mul === 'jackpot' ? 'jack' : ''}"><span>${pat.map(x => (x === '*' ? '<em></em>' : symbolSvg(x))).join('')}</span><b>${mul === 'jackpot' ? 'Jackpot' : exact(mul * st().coin)}</b></div>`;
// la vitre du bas : ce que paient les combinaisons, à la mise du moment
const bellyHtml = m =>
    m.pays
        ? `<div class="sl-pays">${m.pays.map(p => payRow(m, p)).join('')}</div>`
        : `<div class="sl-pays five">${Object.entries(m.table)
              .map(([id, v]) => `<div><span>${symbolSvg(id)}</span><b>${v.map((x, i) => `<small>${i + 3}</small>${exact(x * st().coin)}`).reverse().join('<br>')}</b></div>`)
              .join('')}<div class="sun"><span>${symbolSvg('soleil')}</span><b><small>3</small>10 tours<br>gratuits</b></div></div>`;
const neighborHtml = () => `<span class="rl-face" style="--c:${G.regularColor(T.who)}">${artImg('villager', T.who)}</span><p class="rl-say" aria-live="polite">${T.say || T.hello}</p>`;

function footHtml() {
    const m = cur();
    if (!m || !G.reelOpen(T.id)) return '';
    if (T.phase === 'spin') return `<div class="rl-btns">${btn('Arrêter', { act: 'slStop', wide: true })}</div>`;
    if (st().free) return `<div class="rl-btns">${btn(`Tour gratuit (${st().free.left})`, { act: 'slSpin', kind: 'gold', wide: true })}</div>`;
    const list = G.coinsAllowed(T.id),
        i = list.indexOf(st().coin),
        stake = G.reelStake(T.id),
        low = G.casino().purse < G.stakeAt(m, m.coins[0]);
    if (low) return `<div class="rl-btns">${btn('Règles', { act: 'open', data: { sheet: 'slRules', m: T.id } })}${btn('Passer à la caisse', { act: 'casTab', data: { v: 'caisse' }, kind: 'gold', cls: 'grow', icon: ['ui', 'casCaisse'] })}</div>`;
    const bet =
        m.coins.length > 1
            ? `<div class="sl-bet"><button data-act="slCoin" data-v="-1" aria-label="Miser moins"${i <= 0 ? ' disabled' : ''}>−</button><span><small>Mise</small><b>${exact(stake)}</b></span><button data-act="slCoin" data-v="1" aria-label="Miser plus"${i < 0 || i >= list.length - 1 ? ' disabled' : ''}>+</button></div>`
            : btn('Règles', { act: 'open', data: { sheet: 'slRules', m: T.id } });
    return `<div class="rl-btns">${bet}${btn(`Lancer (${exact(stake)})`, { act: 'slSpin', kind: 'green', cls: 'grow', disabled: !G.reelCan(T.id) })}</div>`;
}

function sit(id) {
    const list = Object.keys(NEIGHBORS).filter(x => G.villagerHere(x));
    Object.assign(T, { id, phase: 'idle', res: null, big: false, tally: 0, best: G.reelState(id).best, who: pickLine(list.length ? list : ['paul']), say: '' });
    T.hello = st().free ? 'Vos tours gratuits vous attendent.' : st().n ? pickLine(NEIGHBORS[T.who].open) : id === 'cerises' ? 'Tirez le levier, et regardez la ligne du milieu.' : pickLine(NEIGHBORS[T.who].open);
}
defineSheet('bandit', {
    cls: 'sheet-rl sheet-ct sheet-sl',
    keepImg: true,
    title: o => `<span class="rl-title">${SLOTS[o.m] ? SLOTS[o.m].name : ''}</span>${T.id ? `<button class="icon-btn sl-help" data-act="open" data-sheet="slRules" data-m="${T.id}" aria-label="Les règles">?</button>${purseHtml(purse())}` : ''}`,
    open: o => SLOTS[o.m] && G.reelOpen(o.m) && sit(o.m),
    render(o, sh) {
        if (!SLOTS[o.m] || !G.reelOpen(o.m)) return [];
        if (T.id !== o.m) sit(o.m);
        const m = cur(),
            body = sh.el.querySelector('.sheet-body');
        T.el = sh.el;
        body.dataset.m = m.id;
        body.dataset.phase = T.phase;
        body.classList.toggle('gold', free());
        requestAnimationFrame(() => {
            place();
            if (T.phase !== 'idle') startLoop();
        });
        return [
            ['top' + m.id, slotTop(m.id) + (m.jackpot ? `<div class="sl-jack">${jackHtml()}</div>` : ''), 'sl-topw'],
            ['reels' + m.id, `<div class="sl-frame" style="--cols:${m.strips.length};--rows:${m.rows}">${reelsHtml(m)}${linePlace(m)}</div>`, 'sl-mid' + (lever(m) ? ' has-lever' : '')],
            lever(m) ? ['lever', `<button class="sl-lever" data-act="slLever" aria-label="Tirer le levier">${leverArt()}</button>`, 'sl-leverw'] : ['lever', ''],
            ['hits', `<div class="sl-hits" style="--cols:${m.strips.length};--rows:${m.rows}">${linesHtml(m)}</div>`, 'sl-hitsw' + (lever(m) ? ' has-lever' : '')],
            ['meters', metersHtml(m), 'sl-meters'],
            ['who', neighborHtml(), 'sl-who'],
            ['belly', bellyHtml(m), 'sl-belly'],
            ['banner', bannerHtml(m), 'sl-bannerw'],
        ];
    },
    foot: footHtml,
    close() {
        // fermée pendant que les rouleaux tournent : le résultat est déjà rangé, on ne le rejoue pas
        cancelAnimationFrame(T.raf);
        Object.assign(T, { raf: 0, el: null, phase: 'idle', res: null });
    },
});

// ======================= le choix de la machine =======================
defineSheet('galerie', {
    title: () => `${ico(['ui', 'casGalerie'])}Les machines à sous`,
    render: () => [
        [
            'list',
            `<div class="sl-choice">${Object.values(SLOTS)
                .map(m => {
                    const open = G.reelOpen(m.id),
                        x = open && G.reelState(m.id),
                        go = open ? btn(x.free ? 'Reprendre' : 'Jouer', { act: 'open', data: { sheet: 'bandit', m: m.id }, kind: 'green' }) : G.projectOpen(m.project) ? btn('Y aller', { act: 'casProject', data: { p: m.project } }) : '';
                    return `<div class="card${open ? '' : ' locked'}"><div class="sl-choice-art">${cabinetSvg(m.id)}</div><div class="card-main"><div class="card-title">${m.name}</div><p class="card-sub">${m.sub}</p>${
                        m.jackpot && open ? `<div class="sl-jack">${jackHtml()}</div>` : `<p class="card-sub">${open ? (x.free ? `${x.free.left} tours gratuits vous attendent` : `De ${G.stakeAt(m, m.coins[0])} à ${fmt(G.stakeAt(m, G.coinsAllowed(m.id).slice(-1)[0]))} plaques le tour`) : 'Encore sous son drap'}</p>`
                    }${go}</div></div>`;
                })
                .join('')}</div>`,
        ],
        [
            'note',
            lines([
                [['ui', 'casPlaques'], 'Chaque tour est tiré au hasard, sans tenir compte des tours d’avant. Aucune machine n’est « chaude ».'],
                [['ui', 'casino'], 'Quatre tours payés comptent pour une partie sur votre carte de membre.'],
            ]),
        ],
    ],
});

defineSheet('slRules', {
    title: o => `${ico(['ui', 'casGalerie'])}${SLOTS[o.m] ? SLOTS[o.m].name : 'Les règles'}`,
    render(o) {
        const m = SLOTS[o.m];
        if (!m) return '';
        const rate = String(Math.round(G.reelReturn(m, m.jackpot ? G.jackpotNow() : 0).total * 1000) / 10).replace('.', ','),
            map = l => `<svg viewBox="0 0 ${m.strips.length * 10} 30" aria-hidden="true">${m.strips.map((_, i) => [0, 1, 2].map(r => `<rect x="${i * 10 + 1}" y="${r * 10 + 1}" width="8" height="8" rx="2"${l[i] === r ? ' class="on"' : ''}/>`).join('')).join('')}</svg>`;
        const how =
            m.id === 'cerises'
                ? [[['ui', 'casBandit'], 'Tirez le levier ou touchez « Lancer ». Seule la ligne du milieu compte.'], [['ui', 'casPlaques'], 'Une cerise paie dès le premier rouleau, en partant de la gauche.']]
                : m.id === 'recolte'
                  ? [
                        [['ui', 'casPlaques'], 'Vingt lignes sont toujours jouées. Il faut trois symboles pareils ou plus, à partir du rouleau de gauche.'],
                        [['animal', 'cow'], 'La vache joker remplace tous les symboles, sauf le soleil.'],
                        [['ui', 'w_sun'], `Trois soleils, où qu’ils tombent, donnent ${m.free} tours gratuits à gains doublés. Trois nouveaux soleils en rajoutent ${m.free}.`],
                    ]
                  : [
                        [['ui', 'casGalerie'], 'Cinq lignes, vingt-cinq plaques chacune : les trois rangées et les deux diagonales.'],
                        [['ui', 'casPlaques'], 'Trois trèfles d’or alignés donnent le jackpot. Il prend 2 % de chaque mise, et il monte aussi quand les villageois jouent.'],
                    ];
        return [
            ['how', lines([...how, [['ui', 'casCaisse'], `Sur la durée, cette machine rend ${rate} % des mises${m.jackpot ? ' avec le jackpot du moment' : ''}. Le reste est pour la maison.`]])],
            [
                'pays',
                m.pays
                    ? `${section('Pour une plaque misée')}<div class="sl-table">${m.pays.map(([p, x]) => `<div><span>${p.map(q => (q === '*' ? '<em></em>' : symbolSvg(q))).join('')}</span><b>${x === 'jackpot' ? 'Jackpot' : fmt(x)}</b></div>`).join('')}</div>`
                    : `${section('Pour une plaque par ligne')}<table class="rl-odds sl-odds"><thead><tr><th></th><th>3</th><th>4</th><th>5</th></tr></thead><tbody>${Object.entries(m.table).map(([id, v]) => `<tr><td>${symbolSvg(id)}${SYMBOL_NAMES[id]}</td>${v.map(x => `<td>${fmt(x)}</td>`).join('')}</tr>`).join('')}<tr><td>${symbolSvg('soleil')}Soleil, fois la mise entière</td>${[3, 4, 5].map(k => `<td>${m.scatters[k]}</td>`).join('')}</tr></tbody></table>`,
            ],
            m.lines.length > 1 ? ['lines', `${section('Les lignes')}<div class="sl-maps">${m.lines.map((l, i) => `<div>${map(l)}<small>${i + 1}</small></div>`).join('')}</div>`] : ['lines', ''],
        ];
    },
});

// ======================= le levier =======================
let drag = null;
const arm = k => {
    const a = T.el && T.el.querySelector('.sl-arm');
    if (a) a.style.transform = k === null ? '' : `scaleY(${k})`;
};
function setupLever() {
    document.addEventListener('pointerdown', e => {
        const el = e.target.closest && e.target.closest('.sl-lever');
        if (!el || T.phase === 'spin' || e.button) return;
        drag = { id: e.pointerId, y: e.clientY, h: el.clientHeight, k: 0 };
        el.classList.add('held');
    });
    window.addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.id) return;
        drag.k = Math.max(0, Math.min(1, (e.clientY - drag.y) / (drag.h * 0.6)));
        arm(1 - drag.k * 1.35);
    });
    const end = ok => e => {
        if (!drag || e.pointerId !== drag.id) return;
        const { k } = drag;
        drag = null;
        const el = T.el && T.el.querySelector('.sl-lever');
        if (el) el.classList.remove('held');
        arm(null);
        // un vrai geste vers le bas lance ; un simple toucher passe par le clic
        if (ok && k > 0.45) {
            T.pull = true;
            setTimeout(() => (T.pull = false), 60);
            if (launch()) refresh();
        }
    };
    window.addEventListener('pointerup', end(true));
    window.addEventListener('pointercancel', end(false));
}
export function setupGalerie() {
    setupLever();
    actions({
        slSpin: () => launch(),
        slLever: el => {
            if (T.pull || T.phase === 'spin') return false;
            const a = el.querySelector('.sl-arm');
            if (a && a.animate && !reduceMotion()) a.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(-.3)', offset: 0.45 }, { transform: 'scaleY(1)' }], { duration: 520, easing: 'ease-in-out' });
            return launch();
        },
        slStop: () => {
            if (T.phase !== 'spin') return false;
            slam();
        },
        slCoin: (el, d) => {
            const list = G.coinsAllowed(T.id),
                v = list[list.indexOf(st().coin) + +d.v] || list[0];
            if (T.phase === 'spin' || !G.setCoin(T.id, v)) return false;
            if (T.phase === 'show') Object.assign(T, { phase: 'idle', res: null });
            sfx('chip');
        },
    });
}
export const banditOpen = () => !!sheetOpts('bandit');
