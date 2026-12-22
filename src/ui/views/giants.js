// 1.237 : les Géants : la place au champ, la fiche de celui qui pousse, ceux de la grange, la page du carnet et la pesée.
import { fmt } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { COLS } from '../../data/farm.js';
import { GIANT, GIANT_CARES, GIANT_GROUPS, GIANT_PRIZES, GIANT_RANK_NAMES, GIANT_SIGNS, GIANT_SIZES, GIANT_SPECIES, GIANT_TEMPERS, giantCares, giantFeastNeed, giantGroup } from '../../data/giants.js';
import { giantFlower, giantFlowers, giantSvg } from '../../art/geants.js';
import * as G from '../../systems/index.js';
import { actions, byId, esc } from '../dom.js';
import { ico, art, COIN, qStar } from '../icons.js';
import { bar, btn, chip, empty, hint, lines, navRow, section, segmented, timer } from '../kit.js';
import { closeSheet, defineSheet, openSheet, sheetOpts } from '../sheets.js';
import { confirmTap } from '../confirm.js';
import { renameBtn } from '../sheets/rename.js';

const kg = n => `${fmt(Math.round(n))} kg`;
const metres = n => `${n.toFixed(2).replace('.', ',')} m`;
// un long ou un haut se mesure, les autres se pèsent
const size = x => (giantGroup(x.sp).length ? metres(G.giantWidth(x.sp, x.kg)) : kg(x.kg));
const pct = x => `${Math.round(x * 100)} %`;

const isFem = sp => GIANT_SPECIES[sp].name.endsWith('e');

// une liste d'espèces, rangée par groupe
const byGroup = (list, html) =>
    [...new Set(list.map(s => s.group))]
        .map(k => `<div class="gt-group">${GIANT_GROUPS[k].name}</div>${html(
                list.filter(s => s.group === k),
                k,
            )}`)
        .join('');

// ---------------- le dessin ----------------
const growArt = g => giantSvg({ sp: g.sp, w: g.w, h: g.h, age: G.artAge(g), fill: Math.round(G.giantFill(g) * 12) / 12, sign: G.giantSign(g) || '', scar: g.scar, tool: G.giantSign(g) ? '' : g.tool || '' });
// un long ou un haut, une fois coupé, se pose dans un carré
const frame = x => (giantGroup(x.sp).length ? { w: 2, h: 2, cells: x.w * x.h } : { w: x.w, h: x.h });
const cutArt = x => giantSvg({ sp: x.sp, ...frame(x), age: x.age, scar: x.scar, rank: x.rank, cut: true, eaten: x.left < x.kg ? 1 - x.left / x.kg : 0 });
const plantOf = g => (G.giantStage(g) === 'grow' ? growArt(g) : art('plant', `${g.sp}:${G.giantStage(g) === 'seed' ? 0 : 1}`) + (G.giantStage(g) === 'flowers' ? `<div class="gt-blooms">${giantFlowers(g.flowers)}</div>` : ''));

// la place du Géant recouvre ses cases, d'un seul tenant
let sig = '';
export function renderGiant() {
    const box = byId('plots');
    if (!box) return;
    let el = byId('giant-plot');
    const g = G.giantGrow();
    if (!g || G.giantZone(g) !== 'champ') {
        if (el) el.remove();
        sig = '';
        return;
    }
    if (!el) {
        el = document.createElement('div');
        el.id = 'giant-plot';
        box.appendChild(el);
        sig = '';
    }
    const stage = G.giantStage(g),
        ready = G.giantCareReady(g),
        grow = G.giantBlock(g) === null;
    const s = [stage, g.c, g.r, g.w, g.h, G.artAge(g), Math.round(G.giantFill(g) * 12), G.giantSign(g), g.scar, g.tool, ready, grow].join('|');
    if (s === sig && el.firstChild) return;
    const first = sig.split('|').slice(0, 5).join() !== s.split('|').slice(0, 5).join();
    sig = s;
    el.className = `plot plowed giant-plot${stage === 'grow' ? ' watered' : ''}${first ? ' fresh' : ''}`;
    el.dataset.i = g.r * COLS + g.c;
    el.style.cssText = `grid-column:${g.c + 1} / span ${g.w};grid-row:${g.r + 1} / span ${g.h};background-size:${100 / g.w}% ${100 / g.h}%`;
    el.innerHTML = plotInner(g);
}
// son dessin et sa pastille
function plotInner(g) {
    const stage = G.giantStage(g),
        ready = G.giantCareReady(g);
    return `<div class="${stage === 'grow' ? 'gt-art' : 'spr-wrap'}">${plantOf(g)}</div>${stage === 'flowers' || ready || G.giantBlock(g) === null ? `<div class="gt-badge">${art('ui', stage === 'flowers' ? 'flowers' : ready ? 'giant' : 'cpGood')}</div>` : ''}`;
}
// sur l'île et aux Terres d'Asie : la première case s'étire sur toute sa place, les autres s'effacent
export function giantTile(k, cls) {
    const g = G.giantGrow();
    if (!g || G.giantCells(g)[0] !== k) return '';
    return `<button class="${cls} giant-tile" data-act="open" data-sheet="giant" style="grid-column:span ${g.w};grid-row:span ${g.h}" aria-label="Le Géant">${plotInner(g)}</button>`;
}

// sous le champ : une ligne pour en commencer un, ou pour aller voir ceux de la grange
export function giantRow(zone = 'champ') {
    if (!G.giantOpen() || G.giantGrow() || !G.giantSpecies(zone).length) return null;
    return `<div class="rows">${navRow('Élever un Géant', 'open', { sheet: 'giantNew', zone, sp: '', seed: '' }, ['ui', 'giant'], '›', 'Un légume gardé des semaines, qui s’étend sur plusieurs cases')}</div>`;
}

// ---------------- choisir la graine et la case ----------------
const isOpen = p => !!(p.isUnlocked || p.open);
const shownRows = (z = 'champ') => Math.max(1, Math.ceil(G.giantZoneOf(z).plots().filter(isOpen).length / G.giantZoneOf(z).cols));
// peut-il devenir un carré de quatre cases depuis celle-ci ?
const roomFor4 = (i, z) => {
    const cols = G.giantZoneOf(z).cols,
        c = i % cols,
        r = Math.floor(i / cols);
    return [
        [c, r],
        [c - 1, r],
        [c, r - 1],
        [c - 1, r - 1],
    ].some(([x, y]) => x >= 0 && y >= 0 && x + 1 < cols && [0, 1, cols, cols + 1].every(d => G.plotFree(y * cols + x + d, z)));
};
// ou s'étendre en ligne sur quatre cases ?
const roomInLine = i => {
    const c = i % COLS,
        r = Math.floor(i / COLS);
    return [0, 1, 2, 3].some(d => (c - d >= 0 && c - d + 3 < COLS && [0, 1, 2, 3].every(k => G.plotFree(i - d + k))) || (r - d >= 0 && [0, 1, 2, 3].every(k => G.plotFree(i + (k - d) * COLS))));
};
defineSheet('giantNew', {
    title: 'Élever un Géant',
    render(o) {
        if (G.giantGrow()) return `${empty('Un Géant pousse déjà sur le champ. On n’en élève qu’un à la fois.')}${btn('Le voir', { act: 'open', data: { sheet: 'giant' }, wide: true, kind: 'green' })}`;
        const zone = o.zone || 'champ',
            { cols, plots } = G.giantZoneOf(zone);
        const list = G.giantSpecies(zone);
        o.sp = list.some(s => s.id === o.sp) ? o.sp : list[0] && list[0].id;
        if (!o.sp) return empty('Aucun légume ne peut encore devenir géant.');
        const tabs = [...new Set(list.map(s => s.group))],
            tab = GIANT_SPECIES[o.sp].group;
        const seeds = G.giantSeeds(o.sp);
        const seed = seeds.find(s => s.id === +o.seed);
        const cells = plots()
            .slice(0, shownRows(zone) * cols)
            .map((p, i) => {
                const ok = G.plotFree(i, zone),
                    wide = ok && (giantGroup(o.sp).straight ? roomInLine(i) : roomFor4(i, zone)),
                    sown = p.itemId || p.id;
                const inner = sown ? ico(['item', sown]) : p.deco ? ico(['ui', p.deco]) : '';
                return ok
                    ? `<button class="gt-cell ok${wide ? ' wide' : ''}" data-act="giantSow" data-i="${i}" aria-label="Case ${i + 1}, ${wide ? 'avec de la place autour' : 'sans place autour'}"></button>`
                    : `<span class="gt-cell${isOpen(p) ? '' : ' off'}">${inner}</span>`;
            })
            .join('');
        const free = plots().some((p, i) => G.plotFree(i, zone));
        return [
            ['pic', `<div class="gt-new">${giantSvg({ sp: o.sp, age: 2, cut: true })}<p class="card-sub">Il grossit en vrais jours, avec deux soins par jour. Pour devenir énorme, il lui faut les cases voisines : gardez-lui de la place.</p></div>`],
            [
                'sp',
                list.length > 1
                    ? `${section('Le légume')}${tabs.length > 1 ? `<div class="chips-row gt-tabs">${tabs.map(k => `<button class="pick-chip${k === tab ? ' on' : ''}" data-act="giantGroup" data-v="${k}">${GIANT_GROUPS[k].tab}</button>`).join('')}</div>` : ''}<div class="pick-grid gt-cares">${list
                          .filter(s => s.group === tab)
                          .map(s => `<button class="pick-cell${s.id === o.sp ? ' gt-on' : ''}" data-act="giantSpecies" data-v="${s.id}"><span class="pc-art">${art('item', s.id)}</span><b>${ITEMS[s.id].name}</b></button>`)
                          .join('')}</div><p class="card-sub center gt-rule">${(giantGroup(o.sp).rules || {})[zone] || giantGroup(o.sp).rule}</p>`
                    : '',
            ],
            [
                'seed',
                seeds.length
                    ? `${section('La graine')}<div class="chips-row"><button class="pick-chip${seed ? '' : ' on'}" data-act="giantSeed" data-v="">Ordinaire</button>${seeds.map(s => `<button class="pick-chip${seed === s ? ' on' : ''}" data-act="giantSeed" data-v="${s.id}">${esc(lineName(s.line))}, génération ${s.gen + 1}</button>`).join('')}</div>${seed ? `<p class="card-sub">Une de ses fleurs sera « ${GIANT_TEMPERS[seed.temper].name.toLowerCase()} »${seed.bonus ? `, et il pèsera jusqu’à ${pct(seed.bonus).replace('.', ',')} de plus` : ''}.</p>` : ''}`
                    : '',
            ],
            ['h', section('La case')],
            ['map', `<div class="gt-map"${zone === 'champ' ? '' : ` style="grid-template-columns:repeat(${cols}, minmax(0, 1fr));max-width:230px"`}>${cells}</div>`],
            ['tip', `<p class="card-sub center">${free ? 'En vert vif, les cases avec de la place pour s’étendre.' : zone === 'champ' ? 'Aucune case libre : il en faut une labourée, vide et sans décoration.' : 'Aucune case libre ici : il en faut une achetée et vide.'}</p>`],
        ];
    },
});
const lineName = id => {
    const L = G.giantBook().lines[id];
    return (L && L.name) || 'Lignée sans nom';
};

// ---------------- celui qui pousse ----------------
const AGE = { young: 'Il est en pleine croissance', prime: 'La force de l’âge', old: 'Le grand âge : il grossit peu et s’endort plus vite' };
// une petite carte du champ : sa place, et les cases qu'il prendrait
function spotMap(g, s) {
    const zone = G.giantZone(g),
        { cols, plots } = G.giantZoneOf(zone),
        rows = shownRows(zone),
        mine = new Set(G.giantCells(g)),
        next = new Set(G.giantCells(s));
    let out = '';
    for (let i = 0; i < rows * cols; i++) {
        const x = (i % cols) * 10,
            y = Math.floor(i / cols) * 10;
        out += `<rect x="${x + 1}" y="${y + 1}" width="8" height="8" rx="2" fill="${mine.has(i) ? '#f08a24' : next.has(i) ? '#6cc04a' : plots()[i] && isOpen(plots()[i]) ? '#b98d5a' : '#e3d2a8'}" stroke="#3a2618" stroke-width="${mine.has(i) || next.has(i) ? 1.2 : 0.5}"/>`;
    }
    return `<svg viewBox="0 0 ${cols * 10} ${rows * 10}">${out}</svg>`;
}
function mergeHtml(g) {
    const why = G.giantBlock(g),
        nx = G.giantNext(g);
    const say = t => `<p class="state-line">${t}</p>`;
    if (why === 'max') return say('Il a la plus grande place possible.');
    const h = section(`S’étendre sur ${nx.n} cases`);
    if (why === 'lvl') return h + say(`S’ouvre au niveau ${nx.lvl}.`);
    if (why === 'fill' && giantGroup(g.sp).hidden) return h + say('Ses feuilles doivent d’abord couvrir toute sa place.');
    if (why === 'fill') return h + say(`Il doit d’abord remplir sa place : ${pct(G.giantFill(g))} pour l’instant, il faut ${pct(GIANT.full)}.`);
    if (why === 'care') return h + say(`Il faut au moins ${pct(GIANT.bigCare)} de bons soins, vous en êtes à ${pct(G.giantCare(g))}.`);
    if (why === 'room') return h + say('Il touche ses bords. Libérez des cases voisines : elles doivent être achetées' + (G.giantZone(g) === 'champ' ? ', labourées, vides et sans décoration.' : ' et vides.'));
    return `${h}<p class="card-sub">Il touche ses bords. Choisissez de quel côté l’étendre : les cases en vert ne produiront plus rien d’autre.</p><div class="pick-grid">${G.giantSpots(g)
        .map((s, k) => `<button class="pick-cell gt-spot" data-act="giantMerge" data-k="${k}"><span class="gt-mini">${spotMap(g, s)}</span><small>${side(g, s)}</small></button>`)
        .join('')}</div>`;
}
const side = (g, s) =>
    [s.r < g.r ? 'haut' : s.r + s.h > g.r + g.h ? 'bas' : '', s.c < g.c ? 'gauche' : s.c + s.w > g.c + g.w ? 'droite' : '']
        .filter(Boolean)
        .join(' et ')
        .replace(/^./, c => c.toUpperCase());
function careHtml(g) {
    if (!G.giantCareReady(g)) return `${section('Le soigner')}<p class="state-line">Il va bien. Prochain soin dans ${timer(g.careAt + GIANT.careMs)}.</p>`;
    const S = GIANT_SIGNS[g.sign],
        known = G.giantBook().signs[g.sign];
    return `${section('Le soigner')}<p class="card-sub">${known ? `${S.see} : ${S.has.toLowerCase()}.` : 'Regardez bien son dessin, puis choisissez un geste. Un signe compris se note dans son carnet.'}</p>
        <div class="pick-grid gt-cares">${giantCares(g.sp)
            .map(k => {
                const c = GIANT_CARES[k];
                const can = G.giantCareCan(k);
                const cost = Object.entries(c.cost || {})
                    .map(([id, n]) => `<small class="${can ? 'ok' : 'short'}">${n}${ico(['item', id])}</small>`)
                    .join('');
                return `<button class="pick-cell" data-act="giantCare" data-k="${k}"${can ? '' : ' disabled'}><span class="pc-art">${art(...c.icon)}</span><b>${c.name}</b>${cost}</button>`;
            })
            .join('')}</div>`;
}
defineSheet('giant', {
    title: 'Le Géant',
    render() {
        const g = G.giantGrow();
        if (!g) return `${empty('Aucun Géant sur le champ.')}${btn('En élever un', { act: 'open', data: { sheet: 'giantNew' }, wide: true, kind: 'green' })}`;
        G.growGiant(g);
        const stage = G.giantStage(g);
        // un long se montre toujours couché : en colonne, il prendrait tout l'écran
        const lie = giantGroup(g.sp).straight ? { ...g, w: Math.max(g.w, g.h), h: 1 } : g;
        const pic = `<div class="gt-pic${lie.w > 3 ? ' wide' : ''}" style="aspect-ratio:${lie.w}/${lie.h};--gw:${lie.w}">${stage === 'grow' ? growArt(lie) : plantOf(g)}</div>`;
        if (stage === 'seed')
            return [
                ['pic', pic],
                ['say', `<p class="card-sub center">La graine lève. Ses trois fleurs s’ouvrent dans ${timer(g.sown + GIANT.flowerMs)}.</p>`],
            ];
        if (stage === 'flowers')
            return [
                ['pic', pic],
                ['say', '<p class="card-sub center">Trois fleurs, trois tempéraments. Gardez-en une : les deux autres sont coupées, et le Géant commence à grossir.</p>'],
                [
                    'fl',
                    `<div class="pick-grid gt-fl">${g.flowers
                        .map(k => {
                            const T = GIANT_TEMPERS[k];
                            return `<button class="pick-cell" data-act="giantFlower" data-k="${k}"><span class="pc-art">${giantFlower(k)}</span><b>${T.name}</b><small>${cap(T.plus)}</small><small class="gt-minus">${cap(T.minus)}</small></button>`;
                        })
                        .join('')}</div>`,
                ],
            ];
        const T = GIANT_TEMPERS[g.temper],
            asleep = G.giantAsleep(g),
            days = Math.floor(G.giantDays(g)) + 2;
        const rank = G.giantRank(g),
            dug = giantGroup(g.sp).hidden;
        return [
            ['pic', pic],
            [
                'head',
                `<div class="gt-head"><b class="gt-kg">${dug ? 'Sous terre' : size(g)}</b><span class="card-sub">Jour ${days} · ${T.name} · ${g.w * g.h} case${g.w * g.h > 1 ? 's' : ''}</span></div>
                ${dug ? '' : bar(G.giantFill(g), G.giantFill(g) >= GIANT.full ? 'full' : '')}
                <p class="card-sub center">${asleep ? 'Il dort : il attend un soin pour recommencer à grossir.' : `${AGE[G.giantAge(g)]}${G.giantAge(g) === 'prime' && giantGroup(g.sp).sign.vite !== 0 ? ' : sa peau devient fragile' : ''}.`} ${dug ? `${leafSay(G.giantFill(g))} Son poids se découvre à la coupe.` : `Sa place lui permet ${size({ sp: g.sp, kg: G.giantCap(g) })}.`}</p>
                <div class="chips-row gt-chips">${chip(`Bons soins : ${g.total ? pct(G.giantCare(g)) : 'aucun encore'}`)}${rank ? chip(`Coupé maintenant : ${GIANT_RANK_NAMES[rank]}`) : ''}${g.scar ? chip(cap(giantGroup(g.sp).scar || 'une cicatrice')) : ''}${g.gen ? chip(`${esc(lineName(g.line))}, génération ${g.gen + 1}`) : ''}</div>`,
            ],
            ['care', careHtml(g)],
            ['merge', mergeHtml(g)],
            ['cut', `${section('Le couper')}<p class="card-sub">Il entre en grange, où il ne prend qu’une place et ne s’abîme pas. Vous pourrez le peser, le cuisiner ou le vendre, et ressemer ses graines.</p>${btn(G.giantCanCut(g) ? 'Couper le Géant' : 'Trop jeune pour être coupé', { act: 'giantCut', wide: true, disabled: !G.giantCanCut(g) })}`],
        ];
    },
});
// ce que disent les feuilles d'une racine cachée
const leafSay = f => (f >= GIANT.full ? 'Ses feuilles couvrent toute sa place.' : f > 0.6 ? 'Son feuillage est dru.' : f > 0.3 ? 'Son feuillage s’épaissit.' : 'Il n’a que quelques feuilles.');
const cap = t => t[0].toUpperCase() + t.slice(1);

// ---------------- dans la grange ----------------
const giantLine = x => `${kg(x.kg)}${x.rank ? `, ${GIANT_RANK_NAMES[x.rank]}` : ''}${G.giantWhole(x) ? '' : ` · reste ${fmt(x.left)} parts`}`;
export const giantRowsOf = sp =>
    G.giantsOf(sp)
        .map(x => `<button class="card gt-row" data-act="open" data-sheet="giantCut" data-id="${x.id}"><span class="gt-thumb">${cutArt(x)}</span><span class="card-main"><span class="card-title">${esc(G.giantName(x))}</span><span class="card-sub">${giantLine(x)}</span></span><b class="go">›</b></button>`)
        .join('');
defineSheet('giantCut', {
    title: 'Un Géant de la grange',
    render(o) {
        const x = G.giantById(o.id);
        if (!x) return empty('Il n’en reste plus une part.');
        const whole = G.giantWhole(x),
            S = giantGroup(x.sp),
            L = G.giantBook().lines[x.line],
            shown = G.giantShown() === x,
            feastable = x.left >= giantFeastNeed(x.sp) && !G.giantFeastDone();
        const qty = [10, 50, x.left].filter((n, k, a) => n <= x.left && a.indexOf(n) === k);
        return [
            ['pic', `<div class="gt-pic cut" style="aspect-ratio:${frame(x).w}/${frame(x).h};--gw:${frame(x).w}">${cutArt(x)}</div>`],
            [
                'head',
                `<div class="gt-head"><b class="gt-kg">${esc(G.giantName(x))}${renameBtn('giant', x.line, 'Nommer la lignée')}</b><span class="card-sub">${x.rank ? qStar(x.rank) : ''}${kg(x.kg)} · ${metres(G.giantWidth(x.sp, x.kg))} de ${GIANT_SPECIES[x.sp].dim || S.dim || 'large'}${x.scar ? ` · ${S.scar || 'une cicatrice'}` : ''}</span></div>${o.dug ? `<p class="state-line">Sorti de terre : ${kg(x.kg)}.</p>` : ''}`,
            ],
            [
                'cook',
                `${section('En cuisine', `<small>${fmt(x.left)} part${x.left > 1 ? 's' : ''}</small>`)}<p class="card-sub">Une part remplace ${GIANT_SPECIES[x.sp].one || `${isFem(x.sp) ? 'une' : 'un'} ${ITEMS[x.sp].name.replace(/^./, c => c.toLowerCase())}`}${x.rank ? ` ${GIANT_RANK_NAMES[x.rank]}` : ''} dans toutes les recettes. Rien n’est pris sans votre accord : seules les parts taillées vont dans la grange.</p>
                <div class="row-btns">${qty.map(n => btn(n === x.left ? `Tout tailler (${fmt(n)})` : `Tailler ${n}`, { act: 'giantSlice', data: { id: x.id, n }, kind: 'green' })).join('')}</div>`,
            ],
            [
                'feast',
                `${section('La grande tablée')}<div class="card"><span class="card-art">${art('item', S.feast.icon)}</span><div class="card-main"><div class="card-title">${S.feast.name}</div><div class="card-sub">${S.feast.desc} La tablée demande ${giantFeastNeed(x.sp)} parts et fait plaisir à tous les habitants.</div></div>${btn('Servir', { act: 'giantFeast', data: { id: x.id }, kind: 'green', disabled: !feastable })}</div>${G.giantFeastDone() ? '<p class="state-line">Une tablée par semaine : la prochaine lundi.</p>' : ''}`,
            ],
            [
                'whole',
                whole
                    ? `${section('Tant qu’il est entier')}<div class="row-btns">${btn(shown ? 'Le rentrer' : 'L’exposer devant la maison', { act: 'giantShow', data: { id: x.id } })}${btn(`Vendre ${fmt(G.giantPrice(x))}${COIN()}`, { act: 'giantSell', data: { id: x.id }, kind: 'gold' })}</div><p class="card-sub">Devant la maison, il donne du charme jusqu’à la fin de la saison. La pesée se tient le week-end, dans Village › Concours.</p>`
                    : '',
            ],
            [
                'line',
                L && L.log.length > 1
                    ? `${section('Sa lignée')}${lines(L.log.map(l => [['ui', 'giant'], `<b>Génération ${l.gen + 1}</b> : ${kg(l.kg)}${l.rank ? `, ${GIANT_RANK_NAMES[l.rank]}` : ''}, ${GIANT_TEMPERS[l.temper].name.toLowerCase()}`]))}`
                    : '',
            ],
        ];
    },
});

// devant la maison
export const giantYard = () => {
    const x = G.giantShown();
    return x ? `<span class="yard-giant" title="${esc(G.giantName(x))}, ${kg(x.kg)}">${cutArt(x)}</span>` : '';
};

// ---------------- la page des Géants, dans le carnet du potager ----------------
export function giantsTab() {
    const B = G.giantBook(),
        g = G.giantGrow(),
        barn = G.giantBarn();
    if (!G.giantOpen()) return empty(`Les Géants s’ouvrent au niveau ${GIANT.lvl}.`);
    const species = byGroup(
        G.giantSpecies(),
        (l, k) =>
            `<div class="pick-grid gt-book">${l
                .map(s => {
                    const b = B.best[s.id];
                    return `<div class="pick-cell${b ? '' : ' gt-todo'}"><span class="gt-thumb">${giantSvg({ sp: s.id, cut: true, age: 2, rank: b ? b.rank : 0 })}</span><b>${ITEMS[s.id].name}</b><small>${b ? `${b.rank ? qStar(b.rank) : ''}${size({ sp: s.id, kg: b.kg })}` : 'À élever'}</small></div>`;
                })
                .join('')}</div><p class="card-sub center gt-rule">Record visé : ${size({ sp: l[0].id, kg: GIANT_GROUPS[k].goal })}.</p>`,
    );
    const known = Object.entries(GIANT_SIGNS).filter(([k]) => B.signs[k]),
        left = Object.keys(GIANT_SIGNS).length - known.length;
    const seeds = B.seeds
        .map(s => `<div class="line"><span class="gt-seed">${giantFlower(s.temper)}</span><div><b>${esc(lineName(s.line))}</b>, génération ${s.gen + 1} · ${GIANT_TEMPERS[s.temper].name.toLowerCase()}${s.bonus ? ` · poids +${String(s.bonus * 100).replace('.', ',')} %` : ''}</div></div>`)
        .join('');
    return `${g ? btn('Voir celui qui pousse', { act: 'open', data: { sheet: 'giant' }, kind: 'green', wide: true }) : btn('Élever un Géant', { act: 'open', data: { sheet: 'giantNew' }, kind: 'green', wide: true })}
        ${section('Records')}${species}
        ${barn.length ? section('Dans la grange') + [...new Set(barn.map(x => x.sp))].map(giantRowsOf).join('') : ''}
        ${section('Les signes compris', `<small>${known.length}/${Object.keys(GIANT_SIGNS).length}</small>`)}
        ${known.length ? `<div class="lines">${known.map(([, S]) => `<div class="line">${ico(GIANT_CARES[S.good].icon)}<div><b>${S.see}</b> : ${S.has.toLowerCase()}. ${GIANT_CARES[S.good].name}.</div></div>`).join('')}</div>` : ''}
        ${left ? `<p class="card-sub center">Encore ${left} à comprendre : un signe se note quand vous trouvez le bon geste.</p>` : ''}
        ${seeds ? `${section('Graines de lignée')}<div class="lines">${seeds}</div>` : ''}
        ${hint(`Un Géant s’étend sur 4 cases au niveau ${GIANT_SIZES[1].lvl}, 6 au niveau ${GIANT_SIZES[2].lvl}, 9 au niveau ${GIANT_SIZES[3].lvl} et 12 au niveau ${GIANT_SIZES[4].lvl}.`)}`;
}

// ---------------- la pesée du dimanche ----------------
export function giantFairCard() {
    if (!G.giantOpen()) return '';
    const res = G.giantFairResult(),
        open = G.giantFairOpen(),
        whole = G.giantBarn().filter(G.giantWhole);
    const sub = res
        ? `${GIANT_PRIZES[res.prize].name} : ${res.place === 1 ? 'premier prix' : `${res.place}e sur 5`} cette semaine.`
        : open
          ? whole.length
              ? 'Présentez un Géant entier face aux quatre fermes voisines. Il rentre ensuite à la grange.'
              : 'Il faut un Géant entier dans la grange pour s’inscrire.'
          : 'Le week-end, les fermes voisines comparent leurs Géants. Un Géant doit être coupé et entier pour être pesé.';
    return `<div class="card gt-fair">${ico(['ui', 'balance'], 'ico big')}<div class="card-main"><div class="card-title">La pesée du dimanche</div><div class="card-sub">${sub}</div></div>${res ? btn('Revoir', { act: 'open', data: { sheet: 'giantFair' } }) : open && whole.length ? btn('S’inscrire', { act: 'open', data: { sheet: 'giantFair' }, kind: 'green' }) : ''}</div>`;
}
const noteText = (x, prize) => (prize === 'lourd' ? kg(x.kg) : prize === 'grand' ? metres(G.giantWidth(x.sp, x.kg)) : `${Math.round(G.giantNote(x, 'beau'))} points`);
defineSheet('giantFair', {
    title: 'La pesée du dimanche',
    render(o) {
        const res = G.giantFairResult();
        if (res) {
            // chaque voisin dévoile son légume, puis vient le vôtre
            const order = [...res.list].sort((a, b) => b.note - a.note || (a.me ? -1 : 1));
            const rows = res.list
                .map(
                    (e, k) =>
                        `<li class="${e.me ? 'me' : ''}" style="--k:${k}"><span class="gt-thumb">${giantSvg({ sp: e.x.sp, age: 2, cut: true, rank: e.x.rank, scar: e.x.scar })}</span><span>${esc(e.name)}</span><em>${noteText(e.x, res.prize)}</em><b>${order.indexOf(e) + 1}</b></li>`,
                )
                .join('');
            return [
                ['weigh', `<div class="gt-scale${o.fresh ? ' gt-swing' : ''}">${art('ui', 'balance')}</div>`],
                ['h', `<p class="card-sub center">${GIANT_PRIZES[res.prize].name}${res.prize === 'beau' ? '' : ', comparé au record visé de chaque légume'}</p>`],
                ['rank', `<ol class="gt-ranking${o.fresh ? ' gt-show' : ''}">${rows}</ol>`],
                ['pay', `<p class="state-line${o.fresh ? ' gt-late' : ''}">${res.place === 1 ? 'Premier prix' : `Vous êtes ${res.place}e`} : ${fmt(res.coins)}${COIN()}${res.place === 1 ? ` et un ruban ${ico(['ui', 'ribbon'])}` : ''}</p>`],
            ];
        }
        const whole = G.giantBarn().filter(G.giantWhole);
        if (!G.giantFairOpen() || !whole.length) return empty(whole.length ? 'La pesée se tient le week-end.' : 'Il faut un Géant entier dans la grange.');
        const x = whole.find(y => y.id === +o.id) || whole[0];
        o.id = x.id;
        o.prize = GIANT_PRIZES[o.prize] ? o.prize : 'lourd';
        return [
            ['who', `${section('Votre Géant')}<div class="pick-grid">${whole.map(y => `<button class="pick-cell${y === x ? ' gt-on' : ''}" data-act="giantFairPick" data-id="${y.id}"><span class="pc-art">${cutArt(y)}</span><b>${esc(G.giantName(y))}</b><small>${kg(y.kg)}</small></button>`).join('')}</div>`],
            ['prize', `${section('Le prix')}${segmented(Object.entries(GIANT_PRIZES).map(([k, p]) => [k, p.name.replace('Le ', '').replace(/^./, c => c.toUpperCase()), null]), o.prize, 'giantFairPrize')}<p class="card-sub center">${noteText(x, o.prize)}. Une inscription par week-end, à un seul prix.</p>`],
            ['go', btn('Présenter ce Géant', { act: 'giantFairGo', wide: true, kind: 'green' })],
        ];
    },
});

export function setupGiants() {
    actions({
        giantGroup: (el, d) => {
            const s = G.giantSpecies(sheetOpts('giantNew').zone || 'champ').find(x => x.group === d.v);
            if (s) Object.assign(sheetOpts('giantNew'), { sp: s.id, seed: '' });
        },
        giantSpecies: (el, d) => Object.assign(sheetOpts('giantNew'), { sp: d.v, seed: '' }),
        giantSeed: (el, d) => (sheetOpts('giantNew').seed = d.v),
        giantSow: (el, d) => {
            const o = sheetOpts('giantNew');
            if (G.sowGiant(o.sp, +d.i, o.seed || null, el)) closeSheet('giantNew');
        },
        giantFlower: (el, d) => G.pickGiantFlower(d.k, el),
        giantCare: (el, d) => G.careGiant(d.k, el),
        giantMerge: (el, d) => G.mergeGiant(d.k, el),
        giantCut: el => {
            if (!confirmTap('giantCut', el, 'Touchez encore pour couper')) return;
            const x = G.cutGiant(el);
            if (!x) return;
            closeSheet('giant');
            openSheet('giantCut', { id: x.id, dug: giantGroup(x.sp).hidden });
        },
        giantSlice: (el, d) => G.sliceGiant(d.id, d.n, el),
        giantFeast: (el, d) => G.feastGiant(d.id, el),
        giantShow: (el, d) => G.showGiant(d.id),
        giantSell: (el, d) => {
            if (confirmTap('giantSell' + d.id, el, 'Touchez encore pour vendre') && G.sellGiant(d.id, el)) closeSheet('giantCut');
        },
        giantFairPick: (el, d) => (sheetOpts('giantFair').id = +d.id),
        giantFairPrize: (el, d) => (sheetOpts('giantFair').prize = d.v),
        giantFairGo: el => {
            const o = sheetOpts('giantFair');
            if (G.enterGiantFair(o.id, o.prize, el)) o.fresh = true;
        },
    });
}
