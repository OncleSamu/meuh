// L'atelier de fermes : dessiner une ferme à histoire, l'écrire, l'essayer, l'envoyer à un ami ; et jouer celles qu'on a reçues.
import { toast } from '../../core/bus.js';
import { fmt, formatDuration } from '../../core/format.js';
import { ANIMALS } from '../../data/animals.js';
import { ITEMS } from '../../data/items.js';
import { JOUR_WEATHERS } from '../../data/jour.js';
import { MACHINES } from '../../data/machines.js';
import { VILLAGERS } from '../../data/village.js';
import { SEASONS } from '../../data/world.js';
import * as G from '../../systems/index.js';
import { save, ui } from '../app.js';
import { confirmTap } from '../confirm.js';
import { QUIET, actions, esc } from '../dom.js';
import { COIN, artImg, ico } from '../icons.js';
import { innerTabs } from '../innertabs.js';
import { btn, card, empty, section, segmented } from '../kit.js';
import { matchQ, page, queryOf, searchBox } from '../pager.js';
import { closeSheet, defineSheet, openSheet, sheetOpts } from '../sheets.js';
import { goFoot, mayStart, openFriend, showPlay, taleHtml, tally } from './hist.js';

const E = G.ECRIT;
const D = () => ui.sel.hiDraft;
// chaque réglage se garde aussitôt ; le brouillon à l'écran garde les espaces en cours de frappe
function keep() {
    const c = G.histSaveDraft(D());
    if (!c) return toast(`Vous gardez déjà ${E.drafts} fermes : effacez-en une d’abord.`, ['ui', 'info']);
    D().id = c.id;
    save();
}
const set = (k, v) => {
    D()[k] = v;
    ui.sel.hiWhy = '';
    keep();
};
const friendDraft = code => G.histDecode(code);
export const friendTale = code => {
    const x = friendDraft(code);
    return x && G.histCompile(x.draft, x.by);
};

// ---------------- l'onglet Atelier ----------------
export function atelierTab() {
    const J = G.ensureHist();
    const mine = J.drafts.map(d =>
        card({
            icon: ['ui', 'histAtelier'],
            title: esc(d.name) || 'Ferme sans nom',
            sub: G.histMissing(d) ? 'Un brouillon à finir' : `${d.ch.length} chapitre${d.ch.length > 1 ? 's' : ''} · prête à jouer`,
            side: btn('Ouvrir', { act: 'hiEdit', data: { id: d.id }, size: 'sm' }),
            cls: 'jr-hist',
        }),
    );
    const theirs = J.friends.map(f =>
        card({
            icon: ['ui', f.end === 'win' ? 'check' : 'share'],
            title: esc(f.name),
            sub: `${f.by ? `Signée ${esc(f.by)}` : 'Sans signature'}${f.end ? ` · ${f.end === 'win' ? 'pari tenu' : 'à retenter'}` : ''}`,
            side: btn('Voir', { act: 'open', data: { sheet: 'histFriend', code: f.code }, size: 'sm' }),
            cls: 'jr-hist',
        }),
    );
    return [
        ['intro', '<p class="card-sub hi-intro">Dessinez une ferme, écrivez ce qu’on y demande, puis envoyez-la : votre ami jouera exactement la vôtre.</p>'],
        ['mine', `${section('Mes fermes', `<small>${mine.length} sur ${E.drafts}</small>`)}${mine.join('') || empty('Aucune ferme pour l’instant.')}`],
        ['new', btn('Dessiner une ferme', { act: 'hiNew', kind: 'green', wide: true, icon: ['ui', 'plus'], disabled: J.drafts.length >= E.drafts })],
        [
            'code',
            `${section('Reçues d’un ami')}${card({ icon: ['ui', 'share'], title: 'Le code d’un ami', sub: 'Collez son code, son lien, ou tout son message.', side: btn('Entrer', { act: 'open', data: { sheet: 'histCode' }, size: 'sm' }), cls: 'jr-hist' })}${theirs.join('')}`,
        ],
    ];
}
defineSheet('histCode', {
    title: 'Le code d’un ami',
    cls: 'sheet-jour',
    render: () => [
        [
            'in',
            `<div class="card jr-enter"><div class="card-sub">Le code commence par « MH1 ». Un lien ou un message entier marche aussi.</div><textarea class="hi-text" data-input="hiCode" rows="4" placeholder="MH1.…" autocomplete="off" spellcheck="false" aria-label="Code de la ferme">${esc(ui.sel.hiCode || '')}</textarea>${ui.sel.hiCodeWhy ? `<p class="state-line">${ui.sel.hiCodeWhy}</p>` : ''}</div>`,
        ],
    ],
    foot: () => btn('Lire ce code', { act: 'hiRead', kind: 'green', wide: true }),
});
defineSheet('histFriend', {
    title: o => esc((friendTale(o.code) || { name: '' }).name),
    cls: 'sheet-jour',
    render(o) {
        const h = friendTale(o.code);
        if (!h) return '';
        const has = [
            ...h.beasts.map(id => ['animal', id, ANIMALS[id].name]),
            ...h.machs.map(id => ['machine', id, MACHINES[id].name]),
            ...h.land.trees.map(id => ['item', id, ITEMS[id].name]),
        ];
        const rules = h.rules.map(G.histRuleOf);
        return [
            ...taleHtml(h, false),
            ['by', h.by ? `<p class="card-sub center">Signée ${esc(h.by)}</p>` : ''],
            ['has', has.length ? `${section('Sur place')}<div class="jr-list">${tally(has.map(([k, id, name]) => ({ name, icon: [k, id] })))}</div>` : ''],
            [
                'rules',
                rules.length
                    ? `${section('Contraintes')}${rules.map(r => `<div class="jr-para">${ico(r.icon)}<span><b>${r.name}</b><em>${r.desc}</em></span></div>`).join('')}`
                    : '',
            ],
        ];
    },
    foot: o => goFoot('hiPlayFriend', { code: o.code }, btn('Effacer', { act: 'hiForget', data: { code: o.code } })),
});

// ---------------- dessiner et écrire ----------------
const field = (k, label, max, hint, rows = 0) =>
    `<label class="hi-field"><span>${label}</span>${
        rows
            ? `<textarea class="hi-text" data-input="hiWrite" data-k="${k}" rows="${rows}" maxlength="${max}" placeholder="${hint}">${esc(D()[k])}</textarea>`
            : `<input class="hi-text" type="text" data-input="hiWrite" data-k="${k}" maxlength="${max}" autocomplete="off" placeholder="${hint}" value="${esc(D()[k])}">`
    }</label>`;
// une rangée de choix à dessin : un seul (radio) ou plusieurs (n : combien, max)
const picks = (k, list, on, cls = '') =>
    `<div class="hi-picks ${cls}">${list
        .map(([id, icon, name]) => {
            const n = on(id);
            return `<button class="hi-pick${n ? ' on' : ''}" data-act="hiPick" data-k="${k}" data-id="${id}" aria-pressed="${!!n}" aria-label="${name}">${icon ? ico(icon, 'ico big') : ''}<small>${name}</small>${n > 1 ? `<span class="badge">${n}</span>` : ''}</button>`;
        })
        .join('')}</div>`;
const one = k => id => +(D()[k] === id);
const many = k => id => D()[k].filter(x => x === id).length;
const count = (k, max) => `<small>${D()[k].length} sur ${max}</small>`;

function landPart() {
    const d = D();
    const cells = [...d.land]
        .map(
            (x, i) =>
                `<button class="plot ${x === 'x' ? 'plowed' : 'jr-stone'}" data-act="hiCell" data-i="${i}" aria-label="${x === 'x' ? 'Parcelle : retirer' : 'Pierre : cultiver'}" aria-pressed="${x === 'x'}">${x === 'x' ? '' : artImg('ui', 'jDalle')}</button>`,
        )
        .join('');
    const n = [...d.land].filter(x => x === 'x').length;
    return [
        [
            'field',
            `${section('Le champ', `<small>${n} parcelle${n > 1 ? 's' : ''}</small>`)}<p class="card-sub hi-intro">Touchez une case : terre à cultiver, ou pierre.</p><div class="field jr-field"><div class="fence"></div><div class="plots">${cells}</div></div>`,
        ],
        [
            'trees',
            `${section('Les arbres', count('trees', E.maxTrees))}${picks(
                'trees',
                E.trees.map(id => [id, ['item', id], ITEMS[id].name]),
                many('trees'),
            )}`,
        ],
        [
            'beasts',
            `${section('Les bêtes', count('beasts', E.maxBeasts))}${picks(
                'beasts',
                E.beasts.map(id => [id, ['animal', id], ANIMALS[id].name]),
                many('beasts'),
            )}`,
        ],
        [
            'machs',
            `${section('Les machines', count('machs', E.maxMachs))}${picks(
                'machs',
                E.machs.map(id => [id, ['machine', id], MACHINES[id].name]),
                many('machs'),
            )}`,
        ],
        ['help', '<p class="card-sub center">Un appui de plus ajoute un arbre ou une bête, puis repart de zéro.</p>'],
    ];
}
function ideaPart() {
    const d = D();
    return [
        ['name', field('name', 'Son nom', E.text.name, 'Le verger de l’autre rive')],
        ['pitch', field('pitch', 'En une phrase', E.text.pitch, 'Ce qui s’y passe, et pourquoi ça presse', 2)],
        [
            'who',
            `${section('Qui raconte ?')}${picks(
                'who',
                G.ECRIT_WHO.map(id => [id, ['villager', id], VILLAGERS[id].name.replace(/^(Mamie|Père|Maître|Monsieur|Madame|Tante|Oncle|Docteur|Chef) /, '')]),
                one('who'),
            )}`,
        ],
        [
            'season',
            `${section('La saison')}${segmented(
                SEASONS.map(x => [x.id, x.name, ['ui', x.icon]]),
                d.season,
                'hiSeason',
            )}`,
        ],
        [
            'weather',
            `${section('Le ciel')}${picks(
                'weather',
                JOUR_WEATHERS.map(w => [w.id, w.icon, w.name]),
                one('weather'),
            )}`,
        ],
        [
            'money',
            `${section('En caisse au départ')}<div class="chips-row wrap">${E.money.map(n => `<button class="pick-chip${d.money === n ? ' on' : ''}" data-act="hiMoney" data-n="${n}">${n}${COIN()}</button>`).join('')}</div>`,
        ],
        [
            'rules',
            `${section('Contraintes', count('rules', E.maxRules))}<div class="jr-opts">${E.rules
                .map(G.histRuleOf)
                .map(
                    r =>
                        `<button class="jr-opt${d.rules.includes(r.id) ? ' on' : ''}" data-act="hiPick" data-k="rules" data-id="${r.id}" aria-pressed="${d.rules.includes(r.id)}">${ico(r.icon)}<span><b>${r.name}</b><small>${r.desc}</small></span></button>`,
                )
                .join('')}</div>`,
        ],
    ];
}
const chip2 = (k, act, list, now, label) =>
    `<div class="chips-row wrap">${list.map(n => `<button class="pick-chip${n === now ? ' on' : ''}" data-act="${act}" data-c="${k}" data-n="${n}">${label(n)}</button>`).join('')}</div>`;
function chapterCard(c, k) {
    const asks = Object.entries(c.ask);
    const row = ([id, n]) =>
        `<div class="hi-qty">${ico(['item', id])}<span>${ITEMS[id].name}</span><button class="icon-btn" data-act="hiQty" data-c="${k}" data-id="${id}" data-n="-1" aria-label="Moins">${ico(['ui', 'minus'])}</button><b>${n}</b><button class="icon-btn" data-act="hiQty" data-c="${k}" data-id="${id}" data-n="1" aria-label="Plus">${ico(['ui', 'plus'])}</button></div>`;
    return `<div class="card hi-chap"><div class="hi-chap-head"><b>Chapitre ${k + 1}</b>${D().ch.length > 1 ? btn('Retirer', { act: 'hiChapDrop', data: { c: k }, kind: 'ghost', size: 'sm' }) : ''}</div>
        <textarea class="hi-text" data-input="hiSay" data-c="${k}" rows="2" maxlength="${E.text.say}" placeholder="Ce qu’on vous dit au début du chapitre" aria-label="Le texte du chapitre ${k + 1}">${esc(c.say)}</textarea>
        ${segmented(
            [
                ['give', 'Apporter'],
                ['pay', 'Payer'],
            ],
            c.coins ? 'pay' : 'give',
            `hiKind${k}`,
        )}
        ${c.coins ? chip2(k, 'hiCoins', E.coins, c.coins, n => `${fmt(n)}${COIN()}`) : `${asks.map(row).join('')}${asks.length < E.asks ? btn('Ajouter un produit', { act: 'open', data: { sheet: 'histPick', c: k }, size: 'sm', icon: ['ui', 'plus'], wide: true }) : ''}`}
        <small class="hi-label">En combien de temps ?</small>${chip2(k, 'hiSec', E.secs, c.sec, n => formatDuration(n))}</div>`;
}
const talePart = () => [
    ...D().ch.map((c, k) => [`c${k}`, chapterCard(c, k)]),
    ['more', D().ch.length < E.chapters ? btn('Ajouter un chapitre', { act: 'hiChapAdd', icon: ['ui', 'plus'], wide: true }) : ''],
    [
        'ends',
        `${section('Les deux fins')}${field('good', 'Si tout a été apporté', E.text.good, 'La belle fin', 2)}${field('bad', 'S’il en manque', E.text.bad, 'L’autre fin', 2)}`,
    ],
];
const PARTS = [
    ['idea', 'L’idée', ['ui', 'histLivre']],
    ['land', 'Le terrain', ['ui', 'jParcelles']],
    ['tale', 'Les chapitres', ['ui', 'scroll']],
];
defineSheet('histWrite', {
    title: 'L’atelier',
    cls: 'sheet-jour',
    render() {
        if (!D()) return '';
        const it = innerTabs('histWrite', PARTS);
        return [
            ['tabs', it.html],
            ...{ idea: ideaPart, land: landPart, tale: talePart }[it.cur]().map(([k, h]) => [`${it.cur}-${k}`, h]),
            ['drop', `<div class="jr-quit">${btn('Effacer cette ferme', { act: 'hiDrop', kind: 'ghost', size: 'sm' })}</div>`],
        ];
    },
    foot: () =>
        D()
            ? `${ui.sel.hiWhy ? `<p class="state-line">${ui.sel.hiWhy}</p>` : ''}<div class="row-btns jr-go">${btn('Y jouer', { act: 'hiPlay' })}${btn('L’envoyer', { act: 'hiSend', kind: 'green', icon: ['ui', 'share'] })}</div>`
            : '',
});
defineSheet('histPick', {
    title: 'Que faut-il apporter ?',
    cls: 'sheet-jour',
    render(o) {
        const c = D().ch[+o.c],
            q = queryOf('hiItem');
        const list = G.histCanAsk(D()).filter(id => !c.ask[id] && matchQ(q, ITEMS[id].name));
        const pg = page('hiItem', list, 24, { foot: true });
        return [
            ['find', searchBox('hiItem', 'Chercher un produit')],
            [
                'list',
                list.length
                    ? `${pg.top}<div class="jr-cards">${pg.items.map(id => `<button class="jr-card" data-act="hiAsk" data-c="${o.c}" data-id="${id}">${ico(['item', id])}<small>${ITEMS[id].name}</small></button>`).join('')}</div>${pg.more}`
                    : empty('Cette ferme ne produit rien de ce nom.'),
            ],
            [
                'help',
                '<p class="card-sub center">Seulement ce que cette ferme peut produire. Ajoutez une bête ou une machine au terrain pour en voir plus.</p>',
            ],
        ];
    },
});
defineSheet('histSend', {
    title: 'Envoyer votre ferme',
    cls: 'sheet-jour',
    render(o) {
        const d = G.ensureHist().drafts.find(x => x.id === o.id);
        if (!d) return '';
        const by = ui.sel.hiSign === false ? '' : G.histMyName();
        return [
            [
                'ok',
                `<div class="jr-gift">${ico(['ui', 'check'], 'ico big')}<span><b>Elle se finit</b><small>${d.tried && d.tried.easy ? 'On l’a essayée pour vous, et il restait du temps.' : 'On l’a essayée pour vous, mais il faut aller vite.'}</small></span></div>`,
            ],
            ['name', section(esc(d.name))],
            [
                'sign',
                `<button class="row toggle" data-act="hiSign" role="switch" aria-checked="${!!by}"><span class="row-main"><span>Signer la ferme</span><small>${G.histMyName() ? `Votre ami lira « ${esc(G.histMyName())} »` : 'Votre ferme n’a pas encore de nom'}</small></span><span class="switch${by ? ' on' : ''}"><i></i></span></button>`,
            ],
            [
                'code',
                `<div class="card jr-enter"><div class="card-sub">Tout tient dans ce lien : le terrain, les chapitres et vos textes. Rien n’est gardé ailleurs.</div><textarea class="hi-text hi-code" readonly rows="4" aria-label="Le code de la ferme">${G.histEncode(d, by)}</textarea></div>`,
            ],
        ];
    },
    foot: o =>
        `<div class="row-btns jr-go">${btn('Copier le code', { act: 'hiCopy', data: { id: o.id, k: 'code' } })}${btn(navigator.share ? 'Partager le lien' : 'Copier le lien', { act: 'hiShare', data: { id: o.id }, kind: 'green', icon: ['ui', 'share'] })}</div>`,
});

// ---------------- les gestes ----------------
const LIMITS = { trees: E.maxTrees, beasts: E.maxBeasts, machs: E.maxMachs, rules: E.maxRules };
function pick(k, id) {
    const d = D();
    if (!(k in LIMITS)) return set(k, id);
    const n = d[k].filter(x => x === id).length,
        repeat = k === 'trees' || k === 'beasts';
    // une bête ou un arbre s'ajoutent un par un ; au dernier, on repart de zéro
    if (n && (!repeat || d[k].length >= LIMITS[k]))
        return set(
            k,
            d[k].filter(x => x !== id),
        );
    if (d[k].length >= LIMITS[k]) return toast(k === 'rules' ? 'Deux contraintes au plus.' : `${LIMITS[k]} au plus : retirez-en d’abord.`, ['ui', 'info']);
    set(k, [...d[k], id]);
}
const check = () => {
    keep();
    const d = G.histClean(D());
    ui.sel.hiWhy = G.histMissing(d) || '';
    return ui.sel.hiWhy ? null : d;
};
const linkOf = id => {
    const d = G.ensureHist().drafts.find(x => x.id === id);
    return d && G.histEncode(d, ui.sel.hiSign === false ? '' : G.histMyName());
};
async function copy(text, done) {
    try {
        await navigator.clipboard.writeText(text);
        toast(done, ['ui', 'check']);
    } catch {
        toast('La copie est refusée ici : sélectionnez le code à la main.', ['ui', 'info']);
    }
}
const edit = d => {
    ui.sel.hiDraft = structuredClone(d);
    ui.sel.hiWhy = '';
    ui.sel['it:histWrite'] = 'idea';
    openSheet('histWrite');
};
export function setupHistEcrit() {
    actions({
        hiNew: () => edit(G.histDraft()),
        hiEdit: (el, d) => {
            const x = G.ensureHist().drafts.find(f => f.id === d.id);
            if (x) edit(x);
        },
        hiWrite: (el, d) => {
            set(d.k, d.value);
            return QUIET;
        },
        hiSay: (el, d) => {
            D().ch[+d.c].say = d.value;
            keep();
            return QUIET;
        },
        hiCell: (el, d) => {
            const l = [...D().land];
            l[+d.i] = l[+d.i] === 'x' ? 'o' : 'x';
            set('land', l.join(''));
        },
        hiPick: (el, d) => pick(d.k, d.id),
        hiSeason: (el, d) => set('season', d.v),
        hiMoney: (el, d) => set('money', +d.n),
        ...Object.fromEntries(
            [0, 1, 2].map(k => [
                `hiKind${k}`,
                (el, d) => {
                    const c = D().ch[k];
                    c.coins = d.v === 'pay' ? c.coins || E.coins[1] : 0;
                    set('ch', D().ch);
                },
            ]),
        ),
        hiCoins: (el, d) => {
            D().ch[+d.c].coins = +d.n;
            set('ch', D().ch);
        },
        hiSec: (el, d) => {
            D().ch[+d.c].sec = +d.n;
            set('ch', D().ch);
        },
        hiQty: (el, d) => {
            const { ask } = D().ch[+d.c],
                k = E.qty.indexOf(ask[d.id]) + +d.n;
            // sous un, le produit s'en va
            if (k < 0) delete ask[d.id];
            else ask[d.id] = E.qty[Math.min(k, E.qty.length - 1)];
            set('ch', D().ch);
        },
        hiAsk: (el, d) => {
            D().ch[+d.c].ask[d.id] = 4;
            set('ch', D().ch);
            closeSheet('histPick');
        },
        hiChapAdd: () => set('ch', [...D().ch, G.histDraftChapter()]),
        hiChapDrop: (el, d) => {
            if (confirmTap('hiChap' + d.c, el, 'Retirer ?'))
                set(
                    'ch',
                    D().ch.filter((c, k) => k !== +d.c),
                );
        },
        hiDrop: el => {
            if (!confirmTap('hiDrop', el, 'Touchez encore pour effacer')) return;
            G.histDropDraft(D().id);
            closeSheet('histWrite');
            save();
        },
        hiPlay: el => {
            const d = check();
            if (!d || !mayStart(el)) return;
            G.histStart(G.histCompile(d, G.histMyName()), G.histEncode(d));
            showPlay();
        },
        hiSend: () => {
            const d = check();
            if (!d) return;
            const t = G.histTry(d);
            if (!t.ok) {
                ui.sel.hiWhy = `Le chapitre ${t.stuck + 1} ne se finit pas à temps : demandez moins, ou donnez plus de minutes.`;
                return;
            }
            D().tried = { ...t, print: G.histPrint(d) };
            keep();
            openSheet('histSend', { id: D().id });
        },
        hiSign: () => {
            ui.sel.hiSign = ui.sel.hiSign === false;
        },
        hiCopy: (el, d) => copy(linkOf(d.id), 'Code copié : collez-le dans un message.'),
        hiShare: async (el, d) => {
            const url = G.histLink(linkOf(d.id));
            if (navigator.share)
                try {
                    return await navigator.share({ title: 'Une ferme à jouer dans Meuh', text: 'J’ai dessiné une ferme pour toi :', url });
                } catch (err) {
                    if (err && err.name === 'AbortError') return;
                }
            copy(url, 'Lien copié : collez-le dans un message.');
        },
        hiCode: (el, d) => {
            ui.sel.hiCode = d.value;
            return QUIET;
        },
        hiRead: () => {
            const f = G.histDecode(ui.sel.hiCode);
            ui.sel.hiCodeWhy = f ? '' : 'Ce code est incomplet ou abîmé : demandez à votre ami de le recopier.';
            if (!f) return;
            closeSheet('histCode');
            openFriend(ui.sel.hiCode);
            ui.sel.hiCode = '';
        },
        hiPlayFriend: (el, d) => {
            const h = friendTale(d.code);
            if (!h || !mayStart(el)) return;
            G.histStart(h, d.code);
            showPlay();
        },
        hiForget: (el, d) => {
            if (!confirmTap('hiForget', el, 'Effacer ?')) return;
            G.histForget(d.code);
            closeSheet('histFriend');
            if (!sheetOpts('hist')) openSheet('hist');
            save();
        },
    });
}
