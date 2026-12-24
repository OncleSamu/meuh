// 1.255 : une sortie du troupeau, en plein écran. Le doigt mène le chien, les bêtes s'écartent de lui ; entre deux étapes, on choisit sa route.
// Les règles sont dans systems/bergersim.js (la course) et systems/berger.js (la sortie, la paie).
import * as G from '../systems/index.js';
import { state } from '../core/state.js';
import { fmt } from '../core/format.js';
import { BELLS, BERGER, FIELD, LIEUX, LESSONS, DOG_RANKS } from '../data/berger.js';
import { ITEMS } from '../data/items.js';
import { dogPose, foxArt, propArt, wallArt, fieldArt, garland, PROPS } from '../art/berger.js';
import { sfx, buzz } from '../core/bus.js';
import { bodyOf } from './views/animals.js';
import { art, ico } from './icons.js';
import { bar, pips } from './kit.js';
import { refresh } from './app.js';
import { reduceMotion } from './fx.js';
import { confirmTap } from './confirm.js';
import { esc } from './dom.js';

const s = n => (n > 1 ? 's' : '');
// la taille de chaque bête sur le terrain, en points
const SIZE = { cow: 56, buffalo: 58, yak: 58, horse: 60, ostrich: 58, donkey: 54, alpaca: 54, rabbit: 38, chicken: 38, quail: 32, pigeon: 32, duck: 40, goose: 44, pheasant: 40, guinea: 40, turkey: 46 };
const sizeOf = type => SIZE[type] || 48;

let live = 0; // la sortie en cours : une ancienne boucle s'arrête d'elle-même
const star = on => `<span class="brg-star${on ? ' on' : ''}">${ico(['ui', 'star'])}</span>`;
const stars = n => `<div class="brg-stars" role="img" aria-label="${n} étoile${s(n)} sur 3">${[1, 2, 3].map(i => star(i <= n)).join('')}</div>`;
const season = () => G.season().id;

export function openBergerGame(uids) {
    const run = G.newBergerRun(uids);
    if (!run) return;
    const me = ++live;
    document.querySelector('.hg-over')?.remove();
    const o = document.createElement('div');
    o.className = 'hg-over brg-over';
    o.innerHTML = `<div class="hg-game brg-game"><div class="hg-top"><h2 id="brgtitle"></h2><button class="btn sm" id="brgquit">Quitter</button></div><div id="brgmain"></div></div>`;
    document.body.appendChild(o);
    const c = {
        run,
        me,
        o,
        main: o.querySelector('#brgmain'),
        title: t => (o.querySelector('#brgtitle').textContent = t),
        close: () => {
            live++;
            o.remove();
            refresh();
        },
        alive: () => me === live && o.isConnected,
    };
    const quit = o.querySelector('#brgquit');
    quit.onclick = () => (run.done || confirmTap('bergerquit', quit, 'Abandonner ?')) && c.close();
    if (run.paths.length === 1) play(c, 0);
    else pathScreen(c, null);
}

// ---------------- la halte : ce qui vient de se passer, puis la route ----------------
function pathScreen(c, note) {
    const { run } = c;
    c.title(`Étape ${run.step + 1} sur ${BERGER.stages}`);
    const n = run.herd.length;
    const recap = note
        ? `<div class="card brg-recap">${stars(note.stars)}<b>${note.n === note.all ? 'Tout le monde est passé' : `${note.n} sur ${note.all} ${note.n > 1 ? 'sont passées' : 'est passée'}`}</b>
            ${note.lost.length ? `<p class="card-sub">${note.lost.map(esc).join(', ')} ${note.lost.length > 1 ? 'rentrent' : 'rentre'} à la ferme par le raccourci.</p>` : ''}
            ${run.finds.length ? `<p class="card-sub">${esc(state.dog.name)} a ramassé ${run.finds.length} trouvaille${s(run.finds.length)} depuis le départ.</p>` : ''}</div>`
        : '';
    const calm = Math.round(run.calm);
    const rest = note
        ? `<div class="card brg-rest"><div class="card-main"><div class="card-title">Calme du troupeau : ${calm} %</div>${bar(run.calm / 100, run.calm < 45 ? 'brg-low' : '')}
            <div class="card-sub">${run.rested ? `Tout le monde a soufflé. La prochaine étape aura ${BERGER.rest.secs} secondes de moins.` : calm >= 90 ? 'Elles sont sereines, inutile de s’arrêter.' : 'Des bêtes inquiètes voient le chien de plus loin et s’affolent plus vite.'}</div></div>
            ${run.rested || calm >= 90 ? '' : `<button class="btn sm" id="brgrest"><span>Souffler (−${BERGER.rest.secs} s)</span></button>`}</div>`
        : '';
    c.main.innerHTML = `<div class="brg-screen">${recap}${rest}
        <h3 class="section-title"><span>${note ? 'Par où continuer ?' : 'Par où partir ?'}</span><small>${n} bête${s(n)}</small></h3>
        <div class="brg-paths">${run.paths
            .map((p, k) => {
                const L = LIEUX[p.id];
                return `<button class="card brg-path" data-k="${k}"><span class="brg-map">${fieldArt(G.bergerRunMap(run, k), season())}${propsHtml(G.bergerRunMap(run, k))}</span><b>${L.name}</b><span class="brg-hard">Difficulté ${pips(L.hard, 3)}</span><small>${L.desc}</small></button>`;
            })
            .join('')}</div></div>`;
    c.main.querySelectorAll('.brg-map').forEach(m => (m.style.fontSize = `${m.clientWidth / FIELD.w}px`));
    c.main.querySelectorAll('.brg-path').forEach(
        b =>
            (b.onclick = () => {
                sfx('click');
                play(c, +b.dataset.k);
            }),
    );
    const r = c.main.querySelector('#brgrest');
    if (r)
        r.onclick = () => {
            if (G.bergerRest(run)) sfx('feed');
            pathScreen(c, note);
        };
}

// le décor posé sur le sol, chacun à sa profondeur
const prop = (id, x, y, scale = 1, cls = '') => {
    const [w, h] = PROPS[id];
    return `<div class="brg-prop ${cls}" style="left:${x}em;top:${y}em;width:${w * scale}em;height:${h * scale}em;margin:${-h * scale}em 0 0 ${(-w * scale) / 2}em;z-index:${Math.round(y)}">${propArt(id)}</div>`;
};
function propsHtml(map) {
    let h = '';
    for (const q of map.circs) h += q.kind === 'meule' ? prop('meule', q.x, q.y + q.r + 2, 0.92) : prop(q.kind, q.x, q.y + q.r - 2, 1.05);
    for (const f of map.foods) h += prop('salades', f.x, f.y + 28, 1, 'flat');
    for (const r of map.rects) {
        if (r.water) continue;
        const x0 = Math.max(-6, r.x0),
            w = Math.min(366, r.x1) - x0;
        h += `<div class="brg-prop" style="left:${x0}em;top:${r.y0 - 9}em;width:${w}em;height:32em;z-index:${Math.round(r.y1)}">${wallArt(Math.round(w))}</div>`;
    }
    return h;
}

// ---------------- une étape ----------------
const HINTS = [
    'Posez le doigt dans l’herbe : le chien y court.',
    'Les bêtes s’écartent de lui. Passez derrière elles pour les pousser vers l’enclos, en haut.',
    'Levez le doigt : il se couche et tout le monde se calme.',
];
const SAY = { fox: 'Un renard !', wind: 'Une rafale !', horn: 'Le tracteur !' };

function play(c, k) {
    const { run } = c;
    const g = G.startBergerStage(run, k);
    const L = LIEUX[g.id];
    const map = g.map;
    const calm = reduceMotion();
    const learning = !G.bergerData().n && run.step === 0;
    c.title(L.name);
    const total = g.beasts.length;
    c.main.innerHTML = `<div class="brg-hud"><span class="brg-count">${ico(['ui', 'barn'])}<b id="brgin">0</b>/${total}</span>
            <span class="brg-gauge" title="Le temps">${ico(['ui', 'clock'])}<span class="bar"><i id="brgtime"></i></span></span>
            <span class="brg-gauge" title="Le calme">${ico(['ui', 'heart'])}<span class="bar calmbar"><i id="brgcalm"></i></span></span></div>
        <div class="hg-stage brg-stage${g.id === 'nuit' ? ' dark' : ''}${g.id === 'neige' ? ' snow' : ''}" id="brgstage">
            ${fieldArt(map, season())}${propsHtml(map)}
            ${
                g.sortType
                    ? `<span class="brg-sign" style="left:${map.gates[0].x}em">${ico(['animal', g.sortType])}</span><span class="brg-sign" style="left:${map.gates[1].x}em">${[...new Set(g.beasts.filter(b => b.gate).map(b => b.type))].map(t => ico(['animal', t])).join('')}</span>`
                    : ''
            }
            ${map.finds.map((f, i) => `<div class="brg-find" id="brgf${i}" style="left:${f.x}em;top:${f.y}em;z-index:${Math.round(f.y)}">${propArt('baluchon')}</div>`).join('')}
            ${g.beasts.map((b, i) => `<div class="brg-e${i % 2 ? '' : ' up'}" id="brgb${i}" style="--s:${sizeOf(b.type)}em"><div class="brg-in">${bodyOf(state.animals.find(a => a.uid === b.uid) || { type: b.type })}</div><i class="brg-bang">!</i><b class="brg-name">${esc(b.name)}</b></div>`).join('')}
            ${g.fox ? `<div class="brg-e" id="brgfox" style="--s:46em" hidden><div class="brg-in">${foxArt()}</div></div>` : ''}
            ${g.tractor ? `<div class="brg-e" id="brgtrac" style="--s:92em" hidden><div class="brg-in">${propArt('tracteur')}</div></div><span class="brg-warn" id="brgwarn" hidden>!</span>` : ''}
            <div class="brg-e brg-dog" id="brgdog" style="--s:50em"><i class="brg-ring" id="brgring"></i><div class="brg-in" id="brgdogin">${dogPose('lie')}</div></div>
            ${g.wind ? '<div class="brg-wind" id="brgwind"><i></i><i></i><i></i><i></i><i></i></div>' : ''}
            ${g.id === 'nuit' ? `<div class="brg-veil" id="brgveil"></div>${g.beasts.map((_, i) => `<i class="brg-bell" id="brgbell${i}"></i>`).join('')}` : ''}
            <div class="brg-say" id="brgsay"></div>
            <div class="brg-start" id="brgstart"><p>${learning ? HINTS[0] : L.desc}</p><small>${learning ? '' : 'Posez le doigt pour commencer'}</small></div>
        </div>
        <div class="brg-foot"><p id="brghint">${learning ? 'Le temps ne court pas encore.' : 'Doigt levé, le chien se couche et le calme revient.'}</p><button class="btn gold" id="brgbark"><span>Aboyer</span></button></div>`;
    const $ = id => c.o.querySelector('#' + id);
    const stage = $('brgstage');
    let px = 1;
    const fit = () => {
        px = stage.clientWidth / FIELD.w;
        stage.style.fontSize = `${px}px`;
    };
    fit();
    const ac = new AbortController();
    const opt = { signal: ac.signal };
    window.addEventListener('resize', fit, opt);

    // le doigt : un seul mène le chien, l'autre main peut aboyer
    let finger = null,
        started = false,
        moved = 0;
    const aim = e => {
        const r = stage.getBoundingClientRect();
        G.bergerPoint(g, (e.clientX - r.left) / px - 2, (e.clientY - r.top) / px - 2);
    };
    stage.addEventListener(
        'pointerdown',
        e => {
            e.preventDefault();
            if (finger !== null) return;
            finger = e.pointerId;
            try {
                stage.setPointerCapture(finger);
            } catch {
                /* le doigt est déjà reparti */
            }
            if (!started) {
                started = true;
                $('brgstart').remove();
                stage.classList.add('on');
                if (learning) $('brghint').textContent = HINTS[1];
            }
            aim(e);
        },
        opt,
    );
    stage.addEventListener('pointermove', e => e.pointerId === finger && aim(e), opt);
    const up = e => {
        if (e.pointerId !== finger) return;
        finger = null;
        G.bergerPoint(g, null, null);
    };
    stage.addEventListener('pointerup', up, opt);
    stage.addEventListener('pointercancel', up, opt);
    stage.addEventListener('contextmenu', e => e.preventDefault(), opt);
    const barkBtn = $('brgbark');
    const bark = () => started && G.bergerBark(g);
    barkBtn.addEventListener(
        'pointerdown',
        e => {
            e.preventDefault();
            bark();
        },
        opt,
    );
    window.addEventListener('keydown', e => e.code === 'Space' && !e.repeat && (e.preventDefault(), bark()), opt);

    const els = g.beasts.map((_, i) => $('brgb' + i));
    const ins = els.map(el => el.firstElementChild);
    const bells = g.beasts.map((_, i) => $('brgbell' + i));
    const dogEl = $('brgdog'),
        dogIn = $('brgdogin');
    const poses = Object.fromEntries(['stand', 'run1', 'run2', 'lie', 'bark', 'swim'].map(p => [p, dogPose(p)]));
    let pose = 'lie',
        barkT = 0,
        stepT = 0,
        sayT = 0,
        endT = 0,
        last = performance.now(),
        inN = 0,
        chimeT = 0;
    const say = (t, secs = 1.1) => {
        const el = $('brgsay');
        el.textContent = t;
        el.classList.add('show');
        sayT = secs;
    };
    const put = (el, x, y, z = y) => {
        el.style.transform = `translate3d(${(x * px).toFixed(1)}px,${(y * px).toFixed(1)}px,0)`;
        const q = Math.round(z);
        if (el._z !== q) el.style.zIndex = el._z = q;
    };
    const pop = (x, y, html) => {
        const el = document.createElement('div');
        el.className = 'brg-pop';
        el.innerHTML = html;
        el.style.left = `${x}em`;
        el.style.top = `${y - 26}em`;
        stage.appendChild(el);
        setTimeout(() => el.remove(), 900);
    };
    const onEvent = ([name, b]) => {
        if (name === 'bark') {
            sfx('bark');
            buzz(14);
            barkT = 0.35;
            const ring = $('brgring');
            ring.style.setProperty('--r', `${g.barkR * 2}em`);
            ring.classList.remove('go');
            void ring.offsetWidth;
            ring.classList.add('go');
        } else if (name === 'in') {
            inN++;
            $('brgin').textContent = inN;
            sfx(b.type);
            sfx('pop');
            pop(b.x, b.y + 8, ico(['ui', 'heart']));
        } else if (name === 'panic') {
            sfx(b.type);
        } else if (name === 'munch') {
            sfx('feed');
        } else if (name === 'find') {
            $('brgf' + map.finds.indexOf(b)).remove();
            sfx('harvest');
            buzz(8);
            pop(b.x, b.y, ico(['ui', b.coins ? 'coin' : 'basket']));
        } else if (name === 'foxHit') say('Il l’a fait détaler !');
        else if (name === 'foxRun') sfx('pop');
        else if (name === 'wrong') {
            if (sayT <= 0) say('Pas cette barrière');
        }
        if (SAY[name]) {
            say(SAY[name]);
            sfx(name === 'horn' ? 'horn' : name === 'fox' ? 'error' : 'splash');
        }
    };

    const draw = dt => {
        const d = g.dog;
        stepT += dt * (Math.hypot(d.vx, d.vy) / 26);
        barkT = Math.max(0, barkT - dt);
        const fast = Math.hypot(d.vx, d.vy) > 22;
        const want = d.wet ? 'swim' : barkT > 0 && !fast ? 'bark' : fast ? (Math.floor(stepT) % 2 && !calm ? 'run2' : 'run1') : d.lie ? 'lie' : barkT > 0 ? 'bark' : 'stand';
        if (want !== pose) dogIn.innerHTML = poses[(pose = want)];
        put(dogEl, d.x, d.y + 12 - (d.hop ? 14 : 0), d.y + 12 + (d.hop ? 40 : 0));
        dogIn.style.transform = `scaleX(${d.face})`;
        g.beasts.forEach((b, i) => {
            const el = els[i];
            put(el, b.x, b.y + 12);
            ins[i].style.transform = `scaleX(${b.face})`;
            const go = Math.hypot(b.vx, b.vy);
            el.classList.toggle('go', go > 20 && !calm);
            el.classList.toggle('fast', go > 90);
            el.classList.toggle('panic', b.panic > 0);
            el.classList.toggle('wet', !!b.wet);
            el.classList.toggle('eat', !!b.eat);
        });
        $('brgtime').style.width = `${(g.left / g.limit) * 100}%`;
        $('brgtime').parentElement.classList.toggle('brg-low', g.left < 12);
        $('brgcalm').style.width = `${g.calm}%`;
        barkBtn.disabled = g.bark > 0;
        if (g.fox) {
            const f = $('brgfox');
            f.hidden = !g.fox.on;
            if (g.fox.on) {
                put(f, g.fox.x, g.fox.y + 12);
                f.firstElementChild.style.transform = `scaleX(${g.fox.face || 1})`;
                f.classList.toggle('go', !calm);
            }
        }
        if (g.tractor) {
            const t = $('brgtrac'),
                k2 = g.tractor,
                w = $('brgwarn');
            t.hidden = !k2.on;
            if (k2.on) {
                put(t, k2.x, map.road.y1 - 4);
                t.firstElementChild.style.transform = `scaleX(${k2.dir})`;
            }
            w.hidden = k2.on || k2.t > 1.3;
            w.style.left = k2.dir > 0 ? '20em' : '340em';
            w.style.top = `${(map.road.y0 + map.road.y1) / 2}em`;
        }
        if (g.wind) {
            const w = $('brgwind');
            w.classList.toggle('on', g.wind.blow > 0);
            w.classList.toggle('back', g.wind.dir < 0);
        }
        if (g.id === 'nuit') {
            $('brgveil').style.transform = `translate3d(${(d.x - 540) * px}px,${(d.y - 780) * px}px,0)`;
            chimeT -= dt;
            if (chimeT <= 0) {
                chimeT = 1.7;
                let any = false;
                g.beasts.forEach((b, i) => {
                    if (b.in || Math.hypot(b.x - d.x, b.y - d.y) < 78) return;
                    any = true;
                    bells[i].style.left = `${b.x}em`;
                    bells[i].style.top = `${b.y}em`;
                    bells[i].classList.remove('go');
                    void bells[i].offsetWidth;
                    bells[i].classList.add('go');
                });
                if (any && started) sfx('cowbell');
            }
        }
    };
    const loop = now => {
        if (!c.alive()) return ac.abort();
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (started && !g.done) {
            // deux petits pas plutôt qu'un grand quand l'appareil peine
            const n = dt > 0.026 ? 2 : 1;
            for (let i = 0; i < n; i++) G.stepBerger(g, dt / n);
            for (const e of g.ev.splice(0)) onEvent(e);
            if (learning && finger !== null) {
                moved += dt;
                if (moved > 7 && moved - dt <= 7) $('brghint').textContent = HINTS[2];
            }
        }
        draw(dt);
        if (sayT > 0) {
            sayT -= dt;
            if (sayT <= 0) $('brgsay').classList.remove('show');
        }
        if (g.done) {
            if (!endT) {
                say(G.bergerIn(g) === total ? 'Tout le monde est là !' : G.bergerIn(g) ? 'Il faut avancer !' : 'Elles sont toutes reparties', 3);
                sfx(G.bergerIn(g) === total ? 'level' : 'pop');
            }
            endT += dt;
            if (endT > 1.3) {
                ac.abort();
                const note = G.endBergerStage(run);
                if (!run.over) return pathScreen(c, note);
                const r = G.finishBerger(run, null);
                return r.home ? parade(c, r) : results(c, r);
            }
        }
        requestAnimationFrame(loop);
    };
    draw(0);
    requestAnimationFrame(loop);
}

// ---------------- le retour au village : les bêtes fleuries défilent ----------------
function parade(c, r) {
    c.title('Le retour au village');
    const list = c.run.herd;
    const crowd = ['odette', 'lucie', 'gaston', 'rose', 'paul', 'marcel'];
    c.main.innerHTML = `<div class="hg-stage brg-stage brg-parade wait" id="brgstage">
        <div class="brg-sky"></div><div class="brg-flags">${Array.from({ length: 13 }, (_, i) => `<i style="--c:${['#e8364b', '#ffd23f', '#3f6fb5', '#6cc04a'][i % 4]}"></i>`).join('')}</div>
        <div class="brg-crowd far">${crowd.slice(0, 3).map((v, i) => `<span style="--d:${i * 0.13}s">${art('villager', v)}</span>`).join('')}</div>
        <div class="brg-street"></div>
        <div class="brg-line" style="--n:${list.length + 1}"><span class="brg-walker dog" style="--s:62em">${dogPose('stand')}${garland()}</span>${list
            .map((h, i) => `<span class="brg-walker" style="--s:${sizeOf(h.type) * 1.35}em;--d:${(i % 3) * 0.12}s">${bodyOf(state.animals.find(a => a.uid === h.uid) || { type: h.type })}${garland()}</span>`)
            .join('')}</div>
        <div class="brg-crowd near">${crowd.slice(3).map((v, i) => `<span style="--d:${i * 0.17}s">${art('villager', v)}</span>`).join('')}</div>
        <div class="brg-petals">${Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 61) % 100}%;--d:${(i % 8) * 0.3}s;--c:${['#f59ab1', '#fff', '#ffd23f'][i % 3]}"></i>`).join('')}</div>
        <div class="brg-say show">Les revoilà !</div></div>
        <div class="brg-foot"><p>Le village sort les fleurs pour ${list.length} bête${s(list.length)}.</p><button class="btn gold" id="brgskip"><span>Continuer</span></button></div>`;
    const stage = c.o.querySelector('#brgstage');
    stage.style.fontSize = `${stage.clientWidth / FIELD.w}px`;
    // les animations partent une fois la taille du terrain connue
    void stage.offsetWidth;
    stage.classList.remove('wait');
    sfx('level');
    const bellsT = setInterval(() => (c.alive() ? sfx('cowbell') : clearInterval(bellsT)), 900);
    let gone = false;
    const next = () => {
        if (gone) return;
        gone = true;
        clearInterval(bellsT);
        if (c.alive()) results(c, r);
    };
    c.o.querySelector('#brgskip').onclick = next;
    setTimeout(next, 7500);
}

// ---------------- le bilan ----------------
function results(c, r) {
    c.title('La sortie est finie');
    const { run } = c;
    const chips = [`<span class="chip">${ico(['ui', 'coin'])}+${fmt(r.coins + r.found)}</span>`, `<span class="chip">${ico(['ui', 'xp'])}+${fmt(r.xp)}</span>`, ...Object.entries(r.got).map(([id, n]) => `<span class="chip">${ico(['item', id])}${ITEMS[id].name} ×${n}</span>`)];
    const rank = G.bergerRank(),
        next = G.bergerNext(),
        base = DOG_RANKS[rank - 1],
        xp = G.bergerData().xp;
    const dog = esc(state.dog.name);
    c.main.innerHTML = `<div class="brg-screen">
        <div class="card brg-recap"><b class="brg-big">${r.home === run.started ? 'Toute la troupe est rentrée' : r.home ? `${r.home} bête${s(r.home)} sur ${run.started} jusqu’au bout` : 'Elles sont rentrées sans vous'}</b>
            <div class="brg-steps">${run.notes.map(n => `<span><small>${LIEUX[n.id].name}</small>${stars(n.stars)}</span>`).join('')}</div>
            <p><b>${fmt(r.pts)} points</b>${r.rec ? ' · votre record !' : G.bergerData().best > r.pts ? ` · record : ${fmt(G.bergerData().best)}` : ''}</p>
            <div class="chips-row brg-gain">${chips.join('')}</div>
            ${r.full ? '' : '<p class="card-sub">Les trois sorties bien payées du jour sont faites : celle-ci rapporte moins.</p>'}</div>
        ${r.home ? `<div class="card"><div class="card-ico">${ico(['ui', 'flowers'], 'ico')}</div><div class="card-main"><div class="card-title">Une bonne promenade</div><div class="card-sub">${run.herd.map(h => esc(h.name)).join(', ')} : +10 % de production pendant 4 heures.</div>${BELLS.map(k => {
            const who = r.bells.filter(b => b.bell.id === k.id).map(b => esc(b.name));
            return who.length ? `<div class="card-sub brg-bellrow">${ico(['ui', k.id])}<span>${who.length > 1 && who.length === run.herd.length ? 'Toutes reçoivent' : `${who.join(', ')} ${who.length > 1 ? 'reçoivent' : 'reçoit'}`} ${who.length > 1 ? 'leur' : 'sa'} ${k.name}</span></div>` : '';
        }).join('')}</div></div>` : ''}
        <div class="card"><div class="card-art brg-dogpic">${dogPose('stand')}</div><div class="card-main"><div class="card-title">${dog}, rang ${rank}</div>${bar(next ? (xp - base) / (next - base) : 1)}<div class="card-sub">${r.rankUp ? 'Un rang de plus : une leçon vous attend.' : next ? `Encore ${next - xp} point${s(next - xp)} avant le prochain rang (+${r.dogXp} aujourd’hui).` : 'Il sait tout du métier.'}</div></div></div>
        ${
            G.lessonPoints() > 0
                ? `<h3 class="section-title"><span>Une leçon pour ${dog}</span></h3><div class="brg-lessons">${Object.entries(LESSONS)
                      .filter(([id]) => G.lessonLvl(id) < 3)
                      .map(([id, L]) => `<button class="card" data-l="${id}"><span class="card-main"><span class="card-title">${L.name}</span><span class="card-sub">${L.desc}</span></span>${pips(G.lessonLvl(id), 3)}</button>`)
                      .join('')}</div>`
                : ''
        }
        <div class="row-btns brg-end"><button class="btn" id="brgagain"><span>Repartir</span></button><button class="btn green" id="brgend"><span>Rentrer à la ferme</span></button></div></div>`;
    c.o.querySelector('#brgquit').hidden = true;
    c.main.querySelectorAll('[data-l]').forEach(
        b =>
            (b.onclick = () => {
                if (G.learnLesson(b.dataset.l)) sfx('level');
                results(c, { ...r, rankUp: 0 });
            }),
    );
    c.o.querySelector('#brgend').onclick = c.close;
    c.o.querySelector('#brgagain').onclick = () => {
        c.close();
        openBergerGame(G.bergerPick());
    };
    sfx(r.stars >= 6 ? 'golden' : 'coin');
}
