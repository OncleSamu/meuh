// L'atelier de fermes : une ferme dessinée et écrite par un joueur, essayée par le robot, puis envoyée à un ami dans un code.
// Le brouillon (draft) est ce qu'on règle à l'écran ; histCompile en fait une histoire comme celles de data/histoires.js.
import { ANIMALS } from '../data/animals.js';
import { COLS } from '../data/farm.js';
import { ITEMS } from '../data/items.js';
import { JOUR_CROPS, JOUR_RULES, JOUR_SOURCE, JOUR_WEATHERS } from '../data/jour.js';
import { VILLAGERS } from '../data/village.js';
import { state } from '../core/state.js';
import { jourReach } from './jour.js';
import { JOUR_SEASONS } from './jourgen.js';
import { ensureHist, histBegin } from './hist.js';
import { histRobot } from './histrobot.js';

// ce que l'atelier propose, et ses bornes
export const ECRIT = {
    rows: 4,
    trees: ['apple', 'cherry', 'pear', 'plum', 'walnut', 'lemon'],
    maxTrees: 4,
    beasts: ['chicken', 'duck', 'sheep', 'rabbit', 'cow', 'goat', 'goose', 'quail'],
    maxBeasts: 8,
    machs: ['mill', 'bakery', 'kitchen', 'pastry', 'press', 'loom', 'tailor', 'dairy', 'deli', 'marmite'],
    maxMachs: 4,
    money: [60, 150, 300, 600],
    secs: [120, 180, 240, 300, 420],
    coins: [200, 400, 800, 1500, 3000],
    qty: [1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 25, 30, 40, 50, 60, 80],
    rules: ['crows', 'leak', 'greedy', 'slow', 'oneLot', 'noBuy', 'noSell', 'tax', 'small', 'max3'],
    maxRules: 2,
    chapters: 3,
    asks: 3,
    text: { name: 28, pitch: 90, say: 160, good: 160, bad: 160, by: 20 },
    drafts: 6,
    friends: 12,
};
// ceux qui peuvent raconter
export const ECRIT_WHO = ['rose', 'odette', 'marcel', 'paul', 'lucie', 'gaston', 'bruno', 'ines', 'lea', 'tiago', 'gaspard', 'odile'].filter(
    id => VILLAGERS[id],
);

const chapter = (x = {}) => ({ say: '', sec: 180, ask: { wheat: 12 }, coins: 0, ...x });
export function histDraft() {
    return {
        ...{ id: '', name: '', pitch: '', who: 'rose', season: JOUR_SEASONS[0], weather: 'sun' },
        ...{ land: 'xxxxxxxxxxxx' + 'o'.repeat((ECRIT.rows - 2) * COLS), trees: [], pen: false, beasts: [], machs: [], money: 150, rules: [] },
        ...{ ch: [chapter()], good: '', bad: '' },
    };
}
export const histDraftChapter = () => chapter();

// ---------------- vérifier et nettoyer ----------------
// tout ce qui vient d'un code passe ici : seules les valeurs connues restent
const text = (s, max) =>
    typeof s === 'string'
        ? s
              // eslint-disable-next-line no-control-regex
              .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, ' ')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, max)
        : '';
const oneOf = (list, x) => (list.includes(x) ? x : list[0]);
const some = (list, l, max) => (Array.isArray(l) ? l.filter(x => list.includes(x)).slice(0, max) : []);
export function histClean(d) {
    const D = d && typeof d === 'object' ? d : {},
        T = ECRIT.text;
    const size = ECRIT.rows * COLS;
    const land = (typeof D.land === 'string' ? D.land : '').replace(/[^xo]/g, 'o').slice(0, size).padEnd(size, 'o');
    const beasts = some(ECRIT.beasts, D.beasts, ECRIT.maxBeasts);
    const ch = (Array.isArray(D.ch) ? D.ch : []).slice(0, ECRIT.chapters).map(c => {
        const C = c && typeof c === 'object' ? c : {},
            coins = ECRIT.coins.includes(C.coins) ? C.coins : 0;
        const ask = coins
            ? {}
            : Object.fromEntries(
                  Object.entries(C.ask && typeof C.ask === 'object' ? C.ask : {})
                      .filter(([id, n]) => Object.hasOwn(JOUR_SOURCE, id) && ECRIT.qty.includes(n))
                      .slice(0, ECRIT.asks),
              );
        return { say: text(C.say, T.say), sec: oneOf([180, ...ECRIT.secs], C.sec), ask, coins };
    });
    return {
        ...{ id: typeof D.id === 'string' ? D.id.slice(0, 12) : '', name: text(D.name, T.name), pitch: text(D.pitch, T.pitch), who: oneOf(ECRIT_WHO, D.who) },
        ...{
            season: oneOf(JOUR_SEASONS, D.season),
            weather: oneOf(
                JOUR_WEATHERS.map(w => w.id),
                D.weather,
            ),
            land,
        },
        ...{ trees: some(ECRIT.trees, D.trees, ECRIT.maxTrees), pen: !!D.pen || beasts.length > 0, beasts },
        ...{ machs: [...new Set(some(ECRIT.machs, D.machs, 99))].slice(0, ECRIT.maxMachs), money: oneOf([150, ...ECRIT.money], D.money) },
        ...{ rules: [...new Set(some(ECRIT.rules, D.rules, 99))].slice(0, ECRIT.maxRules), ch: ch.length ? ch : [chapter()] },
        ...{ good: text(D.good, T.good), bad: text(D.bad, T.bad) },
    };
}
// ce qui manque avant de pouvoir l'essayer, ou null
export function histMissing(d) {
    if (!d.name) return 'Il lui faut un nom.';
    if (!d.land.includes('x') && !d.trees.length && !d.beasts.length) return 'Dessinez au moins une parcelle.';
    const k = d.ch.findIndex(c => !c.coins && !Object.keys(c.ask).length);
    if (k >= 0) return `Le chapitre ${k + 1} ne demande rien.`;
    const can = new Set(histCanAsk(d));
    for (let i = 0; i < d.ch.length; i++) {
        const no = Object.keys(d.ch[i].ask).find(id => !can.has(id));
        if (no) return `Chapitre ${i + 1} : ${ITEMS[no].name.toLowerCase()}, cette ferme n’en produit pas.`;
    }
    return null;
}

// ---------------- en faire une histoire ----------------
const NTH = ['Premier chapitre', 'Deuxième chapitre', 'Troisième chapitre'];
export function histCompile(draft, by = '') {
    const d = histClean(draft),
        rows = d.land.match(new RegExp(`.{${COLS}}`, 'g'));
    while (rows.length > 1 && !rows[rows.length - 1].includes('x')) rows.pop();
    const n = d.ch.length;
    return {
        ...{ id: 'ami', name: d.name, by: text(by, ECRIT.text.by), who: d.who, rude: 0, pitch: d.pitch, season: d.season, weather: d.weather },
        land: { shape: rows.join(' '), trees: d.trees, pen: d.pen, herd: ECRIT.maxBeasts + 4 },
        ...{ money: d.money, seeds: firstSeeds(d), beasts: d.beasts, machs: d.machs, rules: d.rules },
        ch: d.ch.map((c, k) => ({
            ...{ t: n > 1 ? NTH[k] : 'Un seul chapitre', who: d.who, say: c.say || 'Voilà ce qu’il me faut.', sec: c.sec, ask: c.ask, coins: c.coins },
            ...{ win: 'Tout y est.', part: c.coins ? undefined : 'Il en manque un peu.', lose: 'Le temps est passé.' },
        })),
        ends: [
            { id: 'win', name: 'Pari tenu', ok: n, say: d.good || 'Tout a été apporté, et à l’heure.' },
            { id: 'lose', name: 'Une autre fois', say: d.bad || 'Il a manqué du temps. La ferme, elle, n’a pas bougé.' },
        ],
    };
}
// de quoi semer deux fois : ce que le premier chapitre demande au champ, sinon du blé
const cropsOf = (id, out = new Set(), depth = 0) => {
    const s = JOUR_SOURCE[id];
    if (s.kind === 'crop') out.add(id);
    if (s.kind === 'recipe' && depth < 6) for (const i of Object.keys(s.ing)) cropsOf(i, out, depth + 1);
    return out;
};
function firstSeeds(d) {
    if (!d.land.includes('x')) return {};
    const want = [...new Set(d.ch.flatMap(c => Object.keys(c.ask)).flatMap(id => [...cropsOf(id)]))].slice(0, 3);
    return Object.fromEntries((want.length ? want : ['wheat']).map(id => [id, want.length > 1 ? 6 : 12]));
}
// ce que cette ferme peut produire : le champ, ses arbres, ses bêtes, et ce que ses machines en font
export function histCanAsk(d) {
    const c = histClean(d),
        R = histBegin(histCompile({ ...c, ch: [chapter()] }), true, 1);
    const reach = jourReach(R),
        hands = new Set();
    if (c.land.includes('x')) JOUR_CROPS.forEach(x => hands.add(x.id));
    c.trees.forEach(id => hands.add(id));
    c.beasts.forEach(id => hands.add(ANIMALS[id].prodId));
    for (let k = 0; k < 6; k++)
        for (const [id, s] of Object.entries(JOUR_SOURCE))
            if (s.kind === 'recipe' && c.machs.includes(s.machine) && Object.keys(s.ing).every(i => hands.has(i))) hands.add(id);
    // ce qui se cuisine d'abord, puis le champ, les cultures de saison devant
    const time = id => (JOUR_SOURCE[id].kind === 'crop' ? JOUR_SOURCE[id].time : 0),
        rank = id => (JOUR_SOURCE[id].kind === 'recipe' ? 1 : JOUR_SOURCE[id].kind === 'crop' ? (ITEMS[id].seasons.includes(c.season) ? 2 : 3) : 0);
    return [...hands].filter(id => reach.has(id) && time(id) <= 420).sort((a, b) => rank(a) - rank(b) || ITEMS[a].sell - ITEMS[b].sell);
}

// ---------------- l'essai ----------------
// le robot la joue avant l'ami, vif puis tranquille : { ok, easy, stuck (le chapitre où il cale), used }
export function histTry(d) {
    const h = histCompile(d);
    let best = null;
    for (const [turn, easy] of [
        [20, true],
        [10, false],
        [5, false],
    ]) {
        const r = histRobot(h, { turn, seed: 11 });
        if (r.end === 'win') return { ok: true, easy, used: Math.max(...r.times.map(x => x.used)) };
        const k = r.times.findIndex(x => x.res !== 'win');
        if (!best || k > best.stuck) best = { ok: false, stuck: Math.max(0, k) };
    }
    return best;
}
// l'empreinte d'un brouillon : l'essai ne vaut que pour ce qu'il a vu
export const histPrint = d => sum(JSON.stringify(pack({ ...histClean(d), good: '', bad: '' })));

// ---------------- le code ----------------
const TAG = 'MH1';
const pack = d => [
    ...[d.name, d.pitch, d.who, d.season, d.weather, d.land.replace(/o+$/, ''), d.trees, d.pen ? 1 : 0, d.beasts, d.machs, d.money, d.rules],
    d.ch.map(c => [c.say, c.sec, c.coins || c.ask]),
    ...[d.good, d.bad],
];
const unpack = a => ({
    ...{
        name: a[0],
        pitch: a[1],
        who: a[2],
        season: a[3],
        weather: a[4],
        land: a[5],
        trees: a[6],
        pen: a[7],
        beasts: a[8],
        machs: a[9],
        money: a[10],
        rules: a[11],
    },
    ch: (Array.isArray(a[12]) ? a[12] : []).map(c =>
        Array.isArray(c) ? { say: c[0], sec: c[1], ...(typeof c[2] === 'number' ? { coins: c[2] } : { ask: c[2] }) } : null,
    ),
    ...{ good: a[13], bad: a[14] },
});
function sum(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return (h >>> 0).toString(36);
}
const b64 = s => {
    let raw = '';
    new TextEncoder().encode(s).forEach(b => (raw += String.fromCharCode(b)));
    return btoa(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64 = s => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
// by : le nom signé, celui que le joueur a choisi d'y mettre
export function histEncode(draft, by = '') {
    const body = b64(JSON.stringify([text(by, ECRIT.text.by), ...pack(histClean(draft))]));
    return `${TAG}.${body}.${sum(body)}`;
}
// un code, un lien, ou un message qui en contient un : { code, by, draft } ou null
export function histDecode(input) {
    const m = String(input || '')
        .slice(0, 20000)
        .match(/MH1\.([A-Za-z0-9_-]{20,9000})\.([a-z0-9]{1,8})/);
    if (!m || sum(m[1]) !== m[2]) return null;
    try {
        const [by, ...a] = JSON.parse(unb64(m[1]));
        const draft = histClean(unpack(a));
        return histMissing(draft) ? null : { code: m[0], by: text(by, ECRIT.text.by), draft };
    } catch {
        return null;
    }
}
const HOME = 'https://onclesamu.github.io/meuh/';
export function histLink(code) {
    const loc = globalThis.location;
    const base = loc && loc.protocol && loc.protocol.startsWith('http') ? `${loc.origin}${loc.pathname}` : HOME;
    return `${base}#ferme=${code}`;
}

// une ferme arrivée par un lien : lue une fois, puis retirée de l'adresse
export function histReadHash() {
    const loc = globalThis.location,
        m = loc && loc.hash && loc.hash.match(/#ferme=(.+)$/);
    if (!m) return '';
    try {
        globalThis.history.replaceState(null, '', loc.pathname + loc.search);
    } catch {
        // l'adresse garde le code : sans conséquence
    }
    return m[1];
}

// ---------------- les brouillons, et les fermes reçues ----------------
let serial = 0;
export function histSaveDraft(d) {
    const J = ensureHist(),
        c = { ...histClean(d), tried: d.tried || null };
    if (!c.id) c.id = `f${(J.next = (J.next || 0) + 1)}${(serial++).toString(36)}`;
    const k = J.drafts.findIndex(x => x.id === c.id);
    if (k >= 0) J.drafts[k] = c;
    else if (J.drafts.length >= ECRIT.drafts) return null;
    else J.drafts.unshift(c);
    return c;
}
export function histDropDraft(id) {
    const J = ensureHist();
    J.drafts = J.drafts.filter(x => x.id !== id);
}
export const histReady = d => !!d.tried && d.tried.ok && d.tried.print === histPrint(d);
export function histReceive(input) {
    const x = histDecode(input);
    if (!x) return null;
    const J = ensureHist(),
        had = J.friends.find(f => f.code === x.code);
    if (had) return had;
    const f = { code: x.code, name: x.draft.name, by: x.by, end: null };
    J.friends.unshift(f);
    J.friends.length = Math.min(J.friends.length, ECRIT.friends);
    return f;
}
export const histForget = code => {
    const J = ensureHist();
    J.friends = J.friends.filter(f => f.code !== code);
};
export const histMyName = () => text((state.me && state.me.farm) || '', ECRIT.text.by);
export const histRuleOf = id => JOUR_RULES.find(r => r.id === id);
