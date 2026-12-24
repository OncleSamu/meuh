// 1.255 : une étape avec le chien de berger, sans interface : le terrain, les bêtes qui s'écartent du chien, le temps.
// ui/bergergame.js la dessine ; les tests et le réglage la jouent avec un berger automatique (bergerBot).
import { BERGER, FIELD, TEMPERS, LIEUX, DOGRUN, FOX, WIND, TRACTOR } from '../data/berger.js';

const { w: W, h: H, fence: FY, margin: MG } = FIELD;
const EDGE = 52; // près des bords, les bêtes reviennent vers le milieu
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// un tirage qui se rejoue à l'identique : la carte montrée avant de choisir est celle qu'on joue
export function bergerRand(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// ---------------- le terrain ----------------
// rects : murs et rivière (water) ; circs : meules et arbres ; foods : ce qui se mange ; gates : les barrières de l'enclos
export function bergerMap(id, seed, { finds = 2 } = {}) {
    const R = bergerRand(seed);
    const rr = (a, b) => a + R() * (b - a);
    const m = { id, seed, rects: [], circs: [], foods: [], finds: [], gates: [], way: [] };
    const gate = (x, w) => m.gates.push({ x: Math.round(x), w });
    // une bande qui barre le terrain, avec un seul passage
    const band = (y0, y1, x, w, extra = {}) => {
        m.rects.push({ x0: -20, x1: x - w / 2, y0, y1, ...extra }, { x0: x + w / 2, x1: W + 20, y0, y1, ...extra });
        m.way.push({ x, y: (y0 + y1) / 2, y0, y1, w });
    };
    const far = (x, y, d) => [...m.circs, ...m.foods].every(o => Math.hypot(o.x - x, o.y - y) > d + o.r);
    const scatter = (n, kind, r, y0, y1, d = 42) => {
        for (let k = 0, left = n; k < 200 && left; k++) {
            const x = rr(44, W - 44),
                y = rr(y0, y1);
            if (!far(x, y, d + r)) continue;
            m.circs.push({ x, y, r, kind });
            left--;
        }
    };
    if (id === 'pre') {
        gate(rr(110, 250), 100);
        scatter(3, 'meule', 21, 170, 330);
    } else if (id === 'murets') {
        const side = R() < 0.5;
        gate(side ? rr(80, 130) : rr(230, 280), 92);
        band(196, 214, side ? rr(250, 290) : rr(70, 110), 88, { kind: 'muret' });
        band(318, 336, side ? rr(70, 110) : rr(250, 290), 88, { kind: 'muret' });
    } else if (id === 'gue') {
        gate(rr(90, 270), 96);
        band(222, 288, rr(90, 270), 92, { water: true });
        scatter(2, 'arbre', 13, 330, 370);
    } else if (id === 'pont') {
        gate(rr(90, 270), 74);
        band(208, 286, rr(80, 280), 46, { water: true });
        m.bridge = true;
    } else if (id === 'potager') {
        gate(rr(110, 250), 92);
        for (const [x, y] of [
            [84, 172],
            [272, 196],
            [118, 290],
            [262, 318],
        ])
            m.foods.push({ x: x + rr(-14, 14), y: y + rr(-10, 10), r: 26, left: 6 });
    } else if (id === 'tracteur') {
        gate(rr(90, 270), 92);
        m.road = { y0: 214, y1: 274 };
        scatter(2, 'meule', 20, 330, 360);
        scatter(1, 'arbre', 13, 140, 180);
    } else if (id === 'vent') {
        gate(rr(110, 250), 92);
        scatter(4, 'arbre', 13, 150, 350, 50);
        m.wind = R() < 0.5 ? 1 : -1;
    } else if (id === 'tri') {
        gate(92, 74);
        gate(268, 74);
        scatter(2, 'meule', 20, 200, 330, 60);
    } else if (id === 'nuit') {
        gate(rr(80, 280), 78);
        scatter(5, 'arbre', 13, 150, 350, 44);
    } else if (id === 'renard') {
        gate(rr(90, 270), 74);
        scatter(4, 'arbre', 13, 150, 350, 48);
    } else if (id === 'neige') {
        gate(rr(90, 270), 78);
        scatter(4, 'sapin', 14, 150, 340, 50);
    }
    // les trouvailles, à ramasser avec le chien : jamais dans l'eau ni dans un mur
    for (let k = 0; k < 300 && m.finds.length < finds; k++) {
        const x = rr(30, W - 30),
            y = rr(120, 440);
        if (!far(x, y, 24) || m.rects.some(r => x > r.x0 - 20 && x < r.x1 + 20 && y > r.y0 - 22 && y < r.y1 + 22)) continue;
        if (m.finds.some(f => Math.hypot(f.x - x, f.y - y) < 80)) continue;
        m.finds.push({ x, y, coins: m.finds.length % 2 === 0, got: false });
    }
    return m;
}

// ---------------- le départ ----------------
// herd : [{ uid, type, temper, docile, social }] ; tal : les leçons du chien ; calm : 0 à 100
export function newBergerStage(map, herd, { tal = {}, calm = 100, secs = 0, rand = Math.random } = {}) {
    const L = LIEUX[map.id];
    const n = herd.length;
    // au parc de tri, la barrière de gauche prend un caractère, celle de droite tous les autres
    const kinds = [...new Set(herd.map(a => a.type))];
    const left = map.id === 'tri' ? kinds[Math.floor(map.seed % kinds.length)] : null;
    const limit = L.secs + secs + Math.max(0, n - 5) * BERGER.extra;
    return {
        id: map.id,
        map,
        rand,
        t: 0,
        left: limit,
        limit,
        calm,
        tal,
        speed: DOGRUN.speed * (1 + 0.09 * (tal.foulee || 0)),
        barkR: DOGRUN.barkR * (1 + 0.16 * (tal.voix || 0)),
        barkCd: DOGRUN.barkCd * (1 - 0.12 * (tal.voix || 0)),
        panicR: DOGRUN.panic * (1 - 0.2 * (tal.doigte || 0)),
        dog: { x: W / 2, y: H - 34, vx: 0, vy: 0, tx: null, ty: null, face: 1, lie: true, wet: false, hop: 0 },
        bark: 0, // le temps avant de pouvoir aboyer
        beasts: herd.map((a, i) => {
            const T = TEMPERS[a.temper];
            return {
                ...a,
                T,
                r: T.size || 13,
                x: W / 2 + (i - (n - 1) / 2) * Math.min(38, 250 / n) + (rand() - 0.5) * 8,
                y: H - 134 + (i % 2) * 42,
                vx: 0,
                vy: 0,
                face: 1,
                alert: 0,
                panic: 0,
                pa: 0,
                bolt: 0,
                bx: 0,
                by: 0,
                eat: null,
                ph: rand() * 6.28,
                wt: rand() * 2,
                wx: 0,
                wy: 0,
                in: false,
                gate: map.id === 'tri' ? (a.type === left ? 0 : 1) : 0,
            };
        }),
        sortType: left,
        fox: map.id === 'renard' ? { on: false, t: FOX.first, x: 0, y: 0, run: 0, chased: 0 } : null,
        tractor: map.id === 'tracteur' ? { t: 2.6, x: -999, dir: 1, on: false } : null,
        wind: map.wind ? { t: 2, blow: 0, dir: map.wind } : null,
        ev: [], // ce qui vient de se passer : [nom, bête ou objet]
        done: false,
        out: 0,
    };
}

export const bergerIn = s => s.beasts.filter(b => b.in).length;

// ---------------- une petite fraction de seconde ----------------
const pushRect = (o, r, R) => {
    const nx = clamp(o.x, r.x0, r.x1),
        ny = clamp(o.y, r.y0, r.y1);
    const dx = o.x - nx,
        dy = o.y - ny;
    const d = Math.hypot(dx, dy);
    if (d >= R) return false;
    if (d > 0.01) {
        o.x = nx + (dx / d) * R;
        o.y = ny + (dy / d) * R;
        const vn = (o.vx * dx + o.vy * dy) / d;
        if (vn < 0) {
            o.vx -= (vn * dx) / d;
            o.vy -= (vn * dy) / d;
        }
    } else {
        // tout au fond : on ressort par le bord le plus proche
        const outs = [
            [o.x - r.x0, () => (o.x = r.x0 - R)],
            [r.x1 - o.x, () => (o.x = r.x1 + R)],
            [o.y - r.y0, () => (o.y = r.y0 - R)],
            [r.y1 - o.y, () => (o.y = r.y1 + R)],
        ].sort((a, b) => a[0] - b[0]);
        outs[0][1]();
    }
    return true;
};
const pushCirc = (o, c, R) => {
    const dx = o.x - c.x,
        dy = o.y - c.y,
        d = Math.hypot(dx, dy) || 0.01,
        m = R + c.r;
    if (d >= m) return;
    o.x = c.x + (dx / d) * m;
    o.y = c.y + (dy / d) * m;
    // on glisse le long de l'obstacle au lieu de s'y cogner
    const vn = (o.vx * dx + o.vy * dy) / d;
    if (vn < 0) {
        o.vx -= (vn * dx) / d;
        o.vy -= (vn * dy) / d;
    }
};
const inWater = (s, o) => s.map.rects.some(r => r.water && o.x > r.x0 && o.x < r.x1 && o.y > r.y0 && o.y < r.y1);

export function bergerPoint(s, x, y) {
    s.dog.tx = x == null ? null : clamp(x, 8, W - 8);
    s.dog.ty = y == null ? null : clamp(y, FY + 16, H - 10);
}

export function bergerBark(s) {
    if (s.done || s.bark > 0) return false;
    s.bark = s.barkCd;
    const { x, y } = s.dog;
    for (const b of s.beasts) {
        if (b.in) continue;
        const d = Math.hypot(b.x - x, b.y - y);
        if (d > s.barkR) continue;
        b.bx = (b.x - x) / (d || 1);
        b.by = (b.y - y) / (d || 1);
        b.bolt = 0.75;
        b.alert = 1;
        b.eat = null;
        // aboyer sous le nez d'une bête l'affole
        if (d < 34 && !b.T.brave) scare(s, b, 3);
    }
    if (s.fox && s.fox.on && Math.hypot(s.fox.x - x, s.fox.y - y) < s.barkR * 1.2) chaseFox(s);
    s.ev.push(['bark']);
    return true;
}
function scare(s, b, cost) {
    if (b.panic > 0) return;
    b.panic = 0.8;
    b.pa = Math.atan2(b.y - s.dog.y, b.x - s.dog.x) + (s.rand() - 0.5) * 2;
    s.calm = Math.max(0, s.calm - cost * (1.25 - 0.1 * (b.docile || 2)));
    s.ev.push(['panic', b]);
}
function chaseFox(s) {
    const f = s.fox;
    if (f.run > 0) return;
    f.run = 1.6;
    f.chased++;
    s.ev.push(['foxRun', f]);
}

export function stepBerger(s, dt) {
    if (s.done) return;
    s.t += dt;
    s.left -= dt;
    s.bark = Math.max(0, s.bark - dt);
    const snow = s.id === 'neige';
    const grip = snow ? 1.1 : 7;
    const { dog, map } = s;

    // le chien court vers le doigt, saute les murets, nage ; sans doigt, il se couche
    let gx = 0,
        gy = 0;
    if (dog.tx != null) {
        const dx = dog.tx - dog.x,
            dy = dog.ty - dog.y,
            d = Math.hypot(dx, dy);
        const v = s.speed * (dog.wet ? 0.6 : 1) * Math.min(1, d / 26);
        if (d > 1) [gx, gy] = [(dx / d) * v, (dy / d) * v];
        if (Math.abs(dx) > 5) dog.face = dx > 0 ? 1 : -1;
    }
    const dg = Math.min(1, dt * (snow ? 2.6 : 14));
    dog.vx += (gx - dog.vx) * dg;
    dog.vy += (gy - dog.vy) * dg;
    dog.x = clamp(dog.x + dog.vx * dt, 8, W - 8);
    dog.y = clamp(dog.y + dog.vy * dt, FY + 16, H - 8);
    dog.lie = dog.tx == null;
    dog.wet = inWater(s, dog);
    dog.hop = map.rects.some(r => !r.water && dog.x > r.x0 && dog.x < r.x1 && dog.y > r.y0 - 12 && dog.y < r.y1 + 10) ? 1 : 0;
    for (const c of map.circs) pushCirc(dog, c, 9);
    const dogV = Math.hypot(dog.vx, dog.vy);
    for (const f of map.finds)
        if (!f.got && Math.hypot(f.x - dog.x, f.y - dog.y) < 24) {
            f.got = true;
            s.ev.push(['find', f]);
        }

    // le vent, le tracteur, le renard
    let wx = 0;
    if (s.wind) {
        const w = s.wind;
        w.t -= dt;
        if (w.t <= 0 && w.blow <= 0) {
            w.blow = WIND.blow;
            s.ev.push(['wind', w]);
        }
        if (w.blow > 0) {
            w.blow -= dt;
            wx = w.dir * WIND.push;
            if (w.blow <= 0) {
                w.t = WIND.every;
                w.dir = s.rand() < 0.65 ? w.dir : -w.dir;
            }
        }
    }
    if (s.tractor) {
        const k = s.tractor;
        if (!k.on) {
            const before = k.t;
            k.t -= dt;
            if (before > TRACTOR.warn && k.t <= TRACTOR.warn) s.ev.push(['horn', k]);
            if (k.t <= 0) {
                k.on = true;
                k.x = k.dir > 0 ? -50 : W + 50;
            }
        } else {
            k.x += k.dir * TRACTOR.speed * dt;
            if (k.x < -60 || k.x > W + 60) {
                k.on = false;
                k.dir = -k.dir;
                k.t = TRACTOR.every;
            }
        }
    }
    const loose = s.beasts.filter(b => !b.in);
    if (s.fox) stepFox(s, loose, dt);

    // l'inquiétude du troupeau : moins il est calme, plus il voit le chien de loin
    const nerves = 1 + (1 - s.calm / 100) * 0.35;
    for (const b of s.beasts) {
        if (b.in) {
            stepPenned(s, b, dt);
            continue;
        }
        const T = b.T;
        const dx = b.x - dog.x,
            dy = b.y - dog.y,
            d = Math.hypot(dx, dy) || 0.01;
        const R = T.r * nerves * (dog.lie ? DOGRUN.lie : 1) * (b.eat ? 0.62 : 1);
        let tx = 0,
            ty = 0;
        b.panic = Math.max(0, b.panic - dt);
        b.bolt = Math.max(0, b.bolt - dt);
        if (b.panic > 0) {
            tx = Math.cos(b.pa) * T.v * 1.55;
            ty = Math.sin(b.pa) * T.v * 1.55;
            b.alert = 1;
        } else if (b.bolt > 0) {
            tx = b.bx * T.v * 1.3;
            ty = b.by * T.v * 1.3;
        } else if (d < R) {
            const f = 1 - d / R;
            const v = T.v * (0.45 + 0.75 * Math.min(1, f * 1.6));
            tx = (dx / d) * v;
            ty = (dy / d) * v;
            b.alert = 1;
            b.eat = null;
            if (d < s.panicR && dogV > 70 && !T.brave) scare(s, b, 4);
        } else b.alert = Math.max(0, b.alert - dt * 1.1);

        if (b.alert > 0 && b.panic <= 0) {
            // les autres : on se serre, et on suit le mouvement
            let cx = 0,
                cy = 0,
                n = 0;
            for (const o of loose)
                if (o !== b && Math.hypot(o.x - b.x, o.y - b.y) < 120) {
                    cx += o.x;
                    cy += o.y;
                    n++;
                }
            if (n) {
                cx = cx / n - b.x;
                cy = cy / n - b.y;
                const cd = Math.hypot(cx, cy);
                const k = T.coh * (1 + ((b.social || 2) - 2) * 0.12) * T.v * 0.42 * b.alert;
                if (cd > 26) {
                    tx += (cx / cd) * k;
                    ty += (cy / cd) * k;
                }
            }
            // l'enclos ouvert l'attire quand elle est devant
            const g = map.gates[b.gate];
            const gd = Math.hypot(g.x - b.x, FY - b.y);
            if (gd < 78 && b.y > FY && (tx || ty)) {
                tx += ((g.x - b.x) / gd) * T.v * 0.55;
                ty += ((FY - 20 - b.y) / gd) * T.v * 0.55;
            }
            if (T.zig && b.bolt <= 0) {
                const a = Math.sin(s.t * 5.2 + b.ph) * T.zig;
                [tx, ty] = [tx * Math.cos(a) - ty * Math.sin(a), tx * Math.sin(a) + ty * Math.cos(a)];
            }
        } else if (b.panic <= 0) {
            // tranquille : elle broute, ou va voir ce qui se mange
            b.wt -= dt;
            if (b.wt <= 0) {
                b.wt = 1.6 + s.rand() * 2.4;
                const go = s.rand() < 0.55;
                const a = s.rand() * 6.28;
                b.wx = go ? Math.cos(a) * 13 : 0;
                b.wy = go ? Math.sin(a) * 9 : 0;
            }
            tx = b.wx;
            ty = b.wy;
        }
        // les salades : un détour pour tous, un arrêt pour les gourmands
        if (map.foods.length && b.panic <= 0 && b.bolt <= 0 && d >= R) {
            let best = null,
                bd = T.greedy ? 95 : 48;
            for (const f of map.foods) {
                const fd = Math.hypot(f.x - b.x, f.y - b.y);
                if (f.left > 0 && fd < bd) [best, bd] = [f, fd];
            }
            if (best) {
                if (bd > 12) {
                    tx = ((best.x - b.x) / bd) * 34;
                    ty = ((best.y - b.y) / bd) * 34;
                } else {
                    tx = ty = 0;
                    if (!b.eat) s.ev.push(['munch', b]);
                    b.eat = best;
                    best.left -= dt * 0.5;
                    if (best.left <= 0) b.eat = null;
                }
            }
        }
        // les bords : elle ne s'y colle pas, il reste toujours la place de passer derrière elle
        if (b.alert > 0) {
            const e = T.v * 0.8;
            tx += e * clamp((EDGE - b.x) / 26, 0, 1) - e * clamp((b.x - (W - EDGE)) / 26, 0, 1);
            ty -= e * clamp((b.y - (H - EDGE - 8)) / 26, 0, 1);
        }
        // coincée devant le chien, elle finit par lui filer sous le nez
        const slow = d < R && Math.hypot(b.vx, b.vy) < 16 && b.bolt <= 0;
        b.stuck = slow ? (b.stuck || 0) + dt : 0;
        if (b.stuck > 1) {
            const a = Math.atan2(H * 0.45 - b.y, W / 2 - b.x) + (s.rand() - 0.5);
            b.stuck = 0;
            b.bolt = 0.7;
            b.bx = Math.cos(a);
            b.by = Math.sin(a);
        }
        tx += wx;
        if (s.tractor && s.tractor.on) {
            const k = s.tractor,
                ky = (map.road.y0 + map.road.y1) / 2;
            if (Math.abs(b.x - k.x) < TRACTOR.near + 14 && Math.abs(b.y - ky) < 48) {
                ty = (b.y < ky ? -1 : 1) * T.v * 1.6;
                tx = k.dir * T.v * 0.4;
                if (!b.honk && !T.brave) {
                    b.honk = true;
                    s.calm = Math.max(0, s.calm - 2.5);
                    s.ev.push(['panic', b]);
                }
            } else b.honk = false;
        }
        const wet = T.swim && inWater(s, b);
        if (wet) {
            tx *= 0.8;
            ty *= 0.8;
        }
        b.wet = wet;
        const k = Math.min(1, dt * grip);
        b.vx += (tx - b.vx) * k;
        b.vy += (ty - b.vy) * k;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (Math.abs(b.vx) > 9) b.face = b.vx > 0 ? 1 : -1;
    }
    // on ne se marche pas dessus
    for (let i = 0; i < loose.length; i++)
        for (let j = i + 1; j < loose.length; j++) {
            const a = loose[i],
                b = loose[j];
            const dx = b.x - a.x,
                dy = b.y - a.y,
                d = Math.hypot(dx, dy) || 0.01,
                m = a.r + b.r + 1;
            if (d < m) {
                const p = ((m - d) / 2) * 0.6;
                a.x -= (dx / d) * p;
                a.y -= (dy / d) * p;
                b.x += (dx / d) * p;
                b.y += (dy / d) * p;
            }
        }
    for (const b of loose) {
        for (const c of map.circs) pushCirc(b, c, b.r * 0.8);
        for (const r of map.rects) if (!(r.water && b.T.swim)) pushRect(b, r, r.water ? 5 : b.r * 0.8);
        b.x = clamp(b.x, MG, W - MG);
        b.y = Math.min(b.y, H - MG);
        // la clôture du haut, et ses barrières
        if (b.y < FY + b.r) {
            const g = map.gates.findIndex(q => Math.abs(b.x - q.x) < q.w / 2 - 3);
            if (g < 0) {
                b.y = FY + b.r;
                b.vy = Math.max(0, b.vy);
            } else if (map.id === 'tri' && g !== b.gate) {
                // mauvaise barrière : on la repousse
                b.y = FY + b.r;
                b.bolt = 0.45;
                b.bx = g ? -0.5 : 0.5;
                b.by = 0.8;
                s.ev.push(['wrong', b]);
            } else if (b.y < FY - 4) {
                b.in = true;
                b.wt = 0;
                b.px = clamp(b.x + (s.rand() - 0.5) * 90, 24, W - 24);
                b.py = 24 + s.rand() * 26;
                s.ev.push(['in', b]);
            }
        }
    }
    s.calm = Math.min(100, s.calm + dt * (dog.lie ? 2.4 : 0.5));
    if (loose.every(b => b.in) || s.left <= 0) {
        s.left = Math.max(0, s.left);
        s.done = true;
    }
}

// dans l'enclos : elle gagne sa place et n'en sort plus
function stepPenned(s, b, dt) {
    const dx = b.px - b.x,
        dy = b.py - b.y,
        d = Math.hypot(dx, dy);
    const v = d > 3 ? 42 : 0;
    b.vx = d ? (dx / d) * v : 0;
    b.vy = d ? (dy / d) * v : 0;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (Math.abs(b.vx) > 9) b.face = b.vx > 0 ? 1 : -1;
}

function stepFox(s, loose, dt) {
    const f = s.fox,
        dog = s.dog;
    if (!f.on) {
        f.t -= dt;
        if (f.t <= 0 && loose.length) {
            f.on = true;
            f.run = 0;
            // il sort du côté le plus loin du chien
            f.x = dog.x > W / 2 ? 6 : W - 6;
            f.y = 150 + s.rand() * 200;
            f.side = f.x < W / 2 ? -1 : 1;
            s.ev.push(['fox', f]);
        }
        return;
    }
    if (f.run > 0) {
        f.run -= dt;
        f.x += f.side * 190 * dt;
        f.face = f.side;
        if (f.run <= 0 || f.x < -30 || f.x > W + 30) {
            f.on = false;
            f.run = 0;
            f.t = FOX.back;
        }
        return;
    }
    if (Math.hypot(f.x - dog.x, f.y - dog.y) < FOX.fear * (dog.lie ? 0.7 : 1)) return chaseFox(s);
    // la bête la plus isolée
    let best = null,
        far = -1;
    for (const b of loose) {
        const near = loose.reduce((m, o) => (o === b ? m : Math.min(m, Math.hypot(o.x - b.x, o.y - b.y))), 200);
        if (near > far) [best, far] = [b, near];
    }
    if (!best) return;
    const dx = best.x - f.x,
        dy = best.y - f.y,
        d = Math.hypot(dx, dy) || 1;
    f.x += (dx / d) * FOX.speed * dt;
    f.y += (dy / d) * FOX.speed * dt;
    f.face = dx > 0 ? 1 : -1;
    if (d < 26) {
        best.panic = 1.5;
        best.pa = Math.PI / 2 + (s.rand() - 0.5) * 1.4;
        s.calm = Math.max(0, s.calm - 9);
        s.ev.push(['foxHit', best]);
        chaseFox(s);
    }
}

// ---------------- la note d'une étape ----------------
export function bergerNote(s) {
    const n = bergerIn(s),
        all = s.beasts.length;
    const share = n / all;
    const time = Math.min(1, s.left / s.limit / 0.4);
    const score = share * (0.7 + 0.15 * (s.calm / 100) + 0.15 * time);
    // trois étoiles : tout le monde est là, dans le calme ou dans les temps
    const stars = share === 1 && score >= 0.88 ? 3 : score >= 0.62 ? 2 : n ? 1 : 0;
    return { n, all, score, stars, calm: Math.round(s.calm), left: s.left };
}

// ---------------- un berger automatique, pour les tests et le réglage ----------------
// skill de 0 à 1 : la vitesse de réaction et la précision
export function bergerBot(s, skill = 0.7) {
    const loose = s.beasts.filter(b => !b.in);
    if (!loose.length) return bergerPoint(s, null, null);
    s.botT = (s.botT || 0) - 1 / 30;
    if (s.botT > 0) return;
    s.botT = 0.1 + (1 - skill) * 0.35;
    const fox = s.fox && s.fox.on && s.fox.run <= 0 && Math.hypot(s.fox.x - s.dog.x, s.fox.y - s.dog.y) < 220;
    if (fox && skill > 0.4) return bergerPoint(s, s.fox.x, s.fox.y);
    // le prochain passage à franchir, vu d'une bête
    const target = b => {
        const w = s.map.way.filter(p => b.y > p.y0 - 8 && !(b.T.swim && s.map.rects.some(r => r.water))).sort((a, c) => c.y - a.y)[0];
        if (!w) return { x: s.map.gates[b.gate].x, y: FY - 30 };
        return Math.abs(b.x - w.x) > w.w * 0.3 && b.y > w.y1 + 4 ? { x: w.x, y: w.y1 + 14 } : { x: w.x, y: w.y0 - 40 };
    };
    // la plus en retard d'abord, sans changer d'avis sans arrêt
    const cost = b => b.y + Math.abs(b.x - target(b).x) * 0.4;
    let b = loose.find(o => o.uid === s.botB);
    const worst = loose.slice().sort((p, q) => cost(q) - cost(p))[0];
    if (!b || cost(worst) > cost(b) + 45) b = worst;
    s.botB = b.uid;
    const g = target(b);
    const dx = b.x - g.x,
        dy = b.y - g.y,
        d = Math.hypot(dx, dy) || 1;
    const back = b.T.r * (b.T.brave ? 0.45 : 0.55);
    let px = b.x + (dx / d) * back,
        py = b.y + (dy / d) * back;
    // passer derrière elle en faisant le tour, au lieu de la traverser
    const cur = Math.atan2(s.dog.y - b.y, s.dog.x - b.x);
    const turn = Math.atan2(Math.sin(Math.atan2(dy, dx) - cur), Math.cos(Math.atan2(dy, dx) - cur));
    if (Math.abs(turn) > 0.55) {
        const wide = b.T.r * 1.12;
        const at = sg => {
            const a = cur + sg * Math.min(0.9, Math.abs(turn));
            return [b.x + Math.cos(a) * wide, b.y + Math.sin(a) * wide];
        };
        [px, py] = at(Math.sign(turn));
        if (px < 4 || px > W - 4 || py > H - 4) {
            px = clamp(px, 8, W - 8);
            py = clamp(py, 90, H - 10);
        }
    }
    const wob = (1 - skill) * 45;
    bergerPoint(s, px + (s.rand() - 0.5) * wob, py + (s.rand() - 0.5) * wob);
    if (b.eat && s.bark <= 0 && Math.hypot(b.x - s.dog.x, b.y - s.dog.y) < s.barkR * 0.8 && s.dog.y > b.y) bergerBark(s);
}
