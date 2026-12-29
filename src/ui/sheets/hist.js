// Les fermes à histoire : la liste, le détail d'une histoire, la partie (jouée avec les écrans de la ferme d'un jour), ses scènes et sa fin.
import { sfx, toast } from '../../core/bus.js';
import { fmt, formatDuration, pct, s } from '../../core/format.js';
import { state } from '../../core/state.js';
import { ITEMS } from '../../data/items.js';
import { ENVERS } from '../../data/envers.js';
import { HISTOIRES, HIST_GIFT, HIST_RUDE } from '../../data/histoires.js';
import { DECOS } from '../../data/farm.js';
import { VILLAGERS } from '../../data/village.js';
import { SEASONS } from '../../data/world.js';
import * as G from '../../systems/index.js';
import { save, ui } from '../app.js';
import { confirmTap } from '../confirm.js';
import { actions, esc } from '../dom.js';
import { COIN, artImg, ico } from '../icons.js';
import { innerTabs } from '../innertabs.js';
import { bar, btn, card, chip, empty, pips, section } from '../kit.js';
import { closeAll, closeSheet, defineSheet, openSheet, sheetOpts } from '../sheets.js';
import { beat, histParts, play, playView } from './jour.js';
import { atelierTab, setupHistEcrit } from './histecrit.js';

const R = () => G.histPlay() && G.histPlay().R;
const seasonOf = id => SEASONS.find(x => x.id === id);
export const cover = (id, cls = '') => `<span class="hi-cover ${cls}">${artImg('cover', id)}</span>`;
// quelqu'un parle ; as : une personne qui n'est pas de la vallée
export const talk = (who, text, as) =>
    `<div class="jr-talk">${ico(['villager', as ? as[1] : who], 'ico big')}<div><b>${as ? as[0] : VILLAGERS[who].name}</b><p>${esc(text)}</p></div></div>`;
// quatre moutons font une seule étiquette
export const tally = list => {
    const by = new Map();
    for (const x of list) by.set(x.name, { ...x, n: ((by.get(x.name) || {}).n || 0) + 1 });
    return [...by.values()].map(x => chip(`${x.name}${x.n > 1 ? ` ×${x.n}` : ''}`, x.icon)).join('');
};
const minutes = h => Math.max(1, Math.round(h.ch.filter(c => !c.not).reduce((a, c) => a + c.sec, 0) / 60));
const chapters = h => h.ch.filter(c => !c.not).length;

// ---------------- la liste ----------------
const tile = h => {
    const n = G.histSeen(h.id).length;
    return `<button class="hi-tile" data-act="open" data-sheet="histTale" data-id="${h.id}">${cover(h.id)}<b>${h.name}</b><small>${n ? `${n} fin${s(n)} sur ${h.ends.length}` : HIST_RUDE[h.rude]}</small>${n ? pips(n, h.ends.length) : ''}</button>`;
};
export function runningCard() {
    const p = G.histPlay();
    if (!p) return '';
    const h = G.histOf(p.R),
        [k, n] = G.histStepOf(p.R);
    return `${section('En cours')}${card({
        icon: h.estate ? ['ui', 'histEnvers'] : ['ui', 'histLivre'],
        title: esc(h.name),
        sub: p.R.done ? 'Finie : la fin vous attend' : `Chapitre ${k} sur ${n}`,
        side: btn(p.R.done ? 'Lire la fin' : 'Reprendre', { act: 'histOpen', kind: p.R.done ? 'gold' : 'green', size: 'sm' }),
        cls: 'jr-hist',
    })}`;
}
const total = list => `<small>${G.histCount(list)} fin${s(G.histCount(list))} sur ${G.histMax(list)}</small>`;
const talesTab = () => [
    ['intro', '<p class="card-sub hi-intro">Une petite ferme à part, des chapitres, des choix et plusieurs fins. Votre ferme n’y risque rien.</p>'],
    ['title', section('Les histoires', total(HISTOIRES))],
    ['grid', `<div class="hi-grid">${HISTOIRES.map(tile).join('')}</div>`],
];
const enversTab = () => [
    ['intro', '<p class="card-sub hi-intro">Ici, on commence avec un grand domaine et une grosse dette. À vous de choisir quoi vendre, et quoi garder.</p>'],
    ['title', section('Les domaines endettés', total(ENVERS))],
    ['grid', `<div class="hi-grid">${ENVERS.map(tile).join('')}</div>`],
];
const TABS = [
    ['tales', 'Histoires', ['ui', 'histLivre']],
    ['envers', 'À l’envers', ['ui', 'histEnvers']],
    ['atelier', 'Atelier', ['ui', 'histAtelier']],
];
defineSheet('hist', {
    title: 'Fermes à histoire',
    cls: 'sheet-jour',
    render() {
        const it = innerTabs('hist', TABS);
        return [
            ['tabs', it.html],
            ['on', runningCard()],
            ...{ tales: talesTab, envers: enversTab, atelier: atelierTab }[it.cur]().map(([k, h]) => [`${it.cur}-${k}`, h]),
        ];
    },
});

// ---------------- une histoire, avant de commencer ----------------
export function taleHtml(h, own = true) {
    const Z = seasonOf(h.season),
        seen = own ? G.histSeen(h.id) : [];
    return [
        ['cover', cover(own ? h.id : 'ami', 'big')],
        ['who', talk(h.who, h.pitch || 'On m’a dit que vous sauriez vous en occuper.')],
        [
            'chips',
            `<div class="jr-list">${h.rude ? chip(HIST_RUDE[h.rude], ['ui', 'star']) : ''}${chip(`${chapters(h)} chapitre${s(chapters(h))}, ${minutes(h)} min au plus`, ['ui', 'clock'])}${chip(Z.name, ['ui', Z.icon])}</div>`,
        ],
        [
            'ends',
            own
                ? `${section('Les fins', `<small>${seen.length} sur ${h.ends.length}</small>`)}<div class="hi-ends">${h.ends
                      .map(e =>
                          seen.includes(e.id) ? `<div class="hi-end">${ico(['ui', 'check'])}<span><b>${e.name}</b><small>${e.say}</small></span></div>` : '',
                      )
                      .join(
                          '',
                      )}${seen.length < h.ends.length ? `<div class="hi-end miss">${ico(['ui', 'lock'])}<span><b>Encore ${h.ends.length - seen.length} à découvrir</b><small>Elles dépendent de vos choix, et de ce que vous apportez.</small></span></div>` : ''}</div>`
                : '',
        ],
        [
            'gift',
            own
                ? `<div class="jr-gift">${ico(['ui', h.deco], 'ico big')}<span><b>${DECOS[h.deco].name}</b><small>${seen.length ? `Déjà dans votre ferme. Chaque nouvelle fin donne ${HIST_GIFT.again} matériaux rares.` : 'Le souvenir de la première fin, à poser dans votre ferme.'}</small></span></div>`
                : '',
        ],
    ];
}
// le pied : une seule ferme à histoire à la fois, la remplacer se confirme
export const goFoot = (act, data = {}, left = '') =>
    `${G.histBusy() ? `<p class="state-line">« ${esc(G.histOf(R()).name)} » est en cours : elle sera perdue.</p>` : ''}<div class="row-btns jr-go">${left}${btn(G.histBusy() ? 'Commencer celle-ci' : 'Commencer', { act, data, kind: 'green' })}</div>`;
export const mayStart = el => !G.histBusy() || confirmTap('histStart', el, 'Touchez encore pour remplacer');
defineSheet('histTale', {
    title: o => (G.histTale(o.id) ? G.histTale(o.id).name : ''),
    cls: 'sheet-jour',
    render: o => (G.histTale(o.id) ? taleHtml(G.histTale(o.id)) : ''),
    foot: o => goFoot('histBegin', { id: o.id }),
});

// ---------------- la partie ----------------
const lackLine = r => {
    const H = r.hist;
    return Object.keys(H.ask)
        .map(id => {
            const got = H.got[id] || 0,
                have = Math.min(r.stock[id] || 0, H.ask[id] - got),
                full = got >= H.ask[id];
            return `<span class="chip hi-ask${full ? ' ok' : ''}" title="${ITEMS[id].name}">${ico(['item', id])}<b>${full ? ITEMS[id].name : `${got + have}/${H.ask[id]}`}</b>${full ? '' : `<small>${ITEMS[id].name}</small>`}</span>`;
        })
        .join('');
};
histParts.head = p => {
    const r = p.R,
        H = r.hist,
        c = G.histChapter(r),
        [k, n] = G.histStepOf(r);
    const debt = G.histDebt(r);
    const act = H.coins
        ? `<span class="hi-pay">${btn('Vendre…', { act: 'open', data: { sheet: 'histEstate' }, size: 'sm' })}` +
          btn(`Payer ${fmt(Math.min(debt, Math.floor(r.money)))}${COIN()}`, { act: 'histPay', kind: 'gold', size: 'sm', disabled: r.money < 1 }) +
          '</span>'
        : btn('Apporter', { act: 'histGive', kind: 'green', size: 'sm', disabled: !G.histCanGive(r) });
    const need = H.coins
        ? `<span class="hi-debt"><small>Reste à payer</small><b>${fmt(debt)}${COIN()}</b></span>`
        : `<div class="jr-list">${lackLine(r)}</div>`;
    return `<div class="jr-head"><div class="jr-goal"><button class="hi-who" data-act="histSay" aria-label="Relire ce qu’on vous demande">${ico(['villager', c.as ? c.as[1] : c.who], 'ico big')}</button><div><b>${esc(c.t)}</b><span class="hi-step">Chapitre ${k} sur ${n}</span></div><span class="jr-time" data-live-t="jourLeft">${formatDuration(G.jourLeftNow())}</span></div><div class="jr-gauge">${bar(G.histShare(r), 'gold')}</div><div class="hi-need">${need}${act}</div></div>`;
};
histParts.quit = () => `<div class="jr-quit">${btn('Abandonner cette histoire', { act: 'histQuit', kind: 'ghost', size: 'sm' })}</div>`;
// ce qui peut se vendre, et ce qu'il en reste
defineSheet('histEstate', {
    title: 'Le domaine à vendre',
    cls: 'sheet-jour',
    render() {
        const r = R();
        if (!r || r.done || !G.histOf(r).estate) return '';
        const kept = G.histKept(r);
        return [
            [
                'kept',
                `<p class="card-sub hi-intro">Une échéance manquée, et l’huissier prend le plus cher à moitié prix. Mieux vaut choisir vous-même.</p>${section('Encore à vous', `<small>${pct(kept)} de sa valeur</small>`)}${bar(kept, 'green')}`,
            ],
            [
                'list',
                `<div class="hi-estate">${G.histEstate(r)
                    .map(x =>
                        card({
                            icon: x.icon,
                            title: `${x.name}${x.n > 1 ? ` ×${x.n}` : ''}`,
                            sub: x.note,
                            side: btn(`${fmt(x.price)}${COIN()}`, { act: 'histSell', data: { k: x.key }, kind: 'gold', size: 'sm', title: 'Vendre' }),
                            cls: 'jr-row',
                        }),
                    )
                    .join('')}</div>${G.histEstate(r).length ? '' : empty('Il ne reste rien à vendre : votre dernière rangée est à vous.')}`,
            ],
        ];
    },
    foot() {
        const r = R();
        return r && !r.done ? `<p class="card-sub center">En caisse : ${fmt(r.money)}${COIN()} · reste à payer : ${fmt(G.histDebt(r))}${COIN()}</p>` : '';
    },
});
histParts.scene = r => {
    sfx(r.hist.scene.res === 'win' ? 'level' : 'click');
    ui.sel['it:jourPlay'] = 'field';
    top();
    save();
};
const top = () => {
    const body = document.querySelector('.sheet-hist .sheet-body');
    if (body) body.scrollTop = 0;
};

// ---------------- les scènes : un chapitre s'ouvre, ou vient de finir ----------------
const RES = { win: ['check', 'Tout y est'], part: ['clock', 'À moitié'], lose: ['clock', 'Trop tard'] };
const askList = r => {
    const H = r.hist;
    return `<div class="hi-order">${Object.entries(H.ask)
        .map(([id, n]) => `<span>${ico(['item', id], 'ico big')}<b>×${n}</b><small>${ITEMS[id].name}</small></span>`)
        .join(
            '',
        )}${H.coins ? `<span>${ico(['ui', 'coin'], 'ico big')}<b>${fmt(H.coins)}</b><small>Pièces à payer</small></span>` : ''}<span>${ico(['ui', 'clock'], 'ico big')}<b>${formatDuration(H.due - H.from)}</b><small>Le temps part après</small></span></div>`;
};
function sceneView(p) {
    const r = p.R,
        h = G.histOf(r),
        c = G.histChapter(r),
        sc = G.histScene(r),
        [k, n] = G.histStepOf(r);
    if (sc.k === 'open')
        return [
            ['cover', k === 1 ? cover(r.hist.tale ? 'ami' : h.id, 'big') : ''],
            ['said', sc.say ? `<p class="hi-said">${esc(sc.say)}</p>` : ''],
            ['title', section(esc(c.t), `<small>chapitre ${k} sur ${n}</small>`)],
            ['who', talk(c.who, c.say, c.as)],
            ['ask', askList(r)],
        ];
    const opts = G.histChoices(r);
    const took = sc.took && sc.took.length ? `<div class="hi-took"><b>La saisie emporte :</b><div class="jr-list">${tally(sc.took)}</div></div>` : '';
    return [
        [
            'res',
            `<div class="hi-res ${sc.res}">${ico(['ui', RES[sc.res][0]], 'ico big')}<span><b>${r.hist.coins && sc.res === 'win' ? 'L’échéance est payée' : RES[sc.res][1]}</b><small>${esc(c.t)}</small></span>${sc.gain ? `<em>+${fmt(sc.gain)}${COIN()}</em>` : ''}</div>`,
        ],
        ['say', `<p class="hi-said">${esc(c[sc.res] || c.lose)}</p>${took}`],
        [
            'choice',
            opts.length
                ? `<p class="hi-q">${esc(c.then.q)}</p><div class="jr-perks">${opts
                      .map(o => {
                          const poor = o.cost > r.money;
                          return `<button class="jr-answer" data-act="histChoose" data-id="${o.id}"${poor ? ' aria-disabled="true"' : ''}><span><b>${esc(o.t)}</b><small>${poor ? `Il vous manque ${fmt(o.cost - Math.floor(r.money))} pièces` : esc(o.sub)}</small></span>${o.cost ? `<em>${fmt(o.cost)}${COIN()}</em>` : ''}</button>`;
                      })
                      .join('')}</div><p class="card-sub center">En caisse : ${fmt(r.money)}${COIN()}</p>`
                : '',
        ],
    ];
}

// ---------------- la fin ----------------
function endView(p) {
    const r = p.R,
        H = r.hist,
        h = G.histOf(r),
        e = h.ends.find(x => x.id === H.end),
        seen = G.histSeen(h.id);
    return [
        ['cover', cover(H.tale ? 'ami' : h.id, 'big')],
        ['said', H.said ? `<p class="hi-said">${esc(H.said)}</p>` : ''],
        [
            'end',
            `<div class="card hi-final"><small>${esc(h.name)}</small><div class="card-title">${esc(e.name)}</div><p>${esc(e.say)}</p>${p.fresh && !p.first ? '<div class="chip jr-rec">Une nouvelle fin</div>' : ''}</div>`,
        ],
        [
            'gift',
            p.gift && p.gift.length
                ? `<div class="jr-gift">${ico(p.first ? ['ui', h.deco] : ['ui', 'yield'], 'ico big')}<span><b>${p.first ? 'Votre souvenir' : 'Votre cadeau'}</b><small>Rangé dans votre vraie ferme</small></span></div><div class="jr-list">${p.gift.map(g => chip(`${g.name} ×${g.n}`, g.icon)).join('')}</div>`
                : '',
        ],
        [
            'log',
            `${section('Vos chapitres')}<div class="hi-log">${H.log.map(l => `<span class="${l.res}">${ico(['ui', l.res === 'win' ? 'check' : 'clock'])}${esc(h.ch[l.n].t)}<small>${RES[l.res][1].toLowerCase()}</small></span>`).join('')}${h.estate ? `<span class="win">${ico(['ui', 'histEnvers'])}Le domaine<small>${pct(G.histKept(r))} gardé</small></span>` : ''}</div>`,
        ],
        [
            'seen',
            H.tale
                ? ''
                : `<p class="card-sub center">${seen.length < h.ends.length ? `${seen.length} fin${s(seen.length)} sur ${h.ends.length} : d’autres choix mènent ailleurs.` : 'Vous connaissez toutes ses fins.'}</p>`,
        ],
    ];
}
const newcomer = () => state.level < 2 && !!state.tutorial && !state.tutorial.done;
defineSheet('histPlay', {
    title: () => (R() ? esc(G.histOf(R()).name) : 'Fermes à histoire'),
    cls: 'sheet-jour sheet-hist',
    open() {
        G.jourGo('hist');
        G.jourSync(false);
        beat(true);
    },
    close() {
        beat(false);
        G.jourGo('short');
    },
    render() {
        const p = G.histPlay();
        if (!p) return '';
        if (p.R.done) return endView(p);
        return G.histScene(p.R) ? sceneView(p) : playView(p);
    },
    foot() {
        const p = G.histPlay();
        if (!p) return '';
        if (p.R.done)
            return `<div class="row-btns jr-go">${btn('Rejouer', { act: 'histAgain' })}${newcomer() ? btn('Aller à ma ferme', { act: 'histFarm', kind: 'green' }) : btn('Les histoires', { act: 'histDone', kind: 'green' })}</div>`;
        const sc = G.histScene(p.R);
        if (!sc || G.histChoices(p.R).length) return '';
        return btn(sc.k === 'open' ? 'C’est parti' : 'Continuer', { act: 'histGo', kind: 'green', wide: true });
    },
});
// ouvre la partie par-dessus la liste
export function showPlay() {
    for (const k of ['histTale', 'histFriend', 'histWrite', 'histSend', 'histFirst']) if (sheetOpts(k)) closeSheet(k);
    if (sheetOpts('histPlay')) closeSheet('histPlay');
    ui.sel['it:jourPlay'] = 'field';
    openSheet('histPlay');
    save();
}

// ---------------- au tout début du jeu ----------------
const START = [
    ['neuve', 'Une ferme neuve', 'Un champ, vos premières graines, et Mamie Odette pour vous montrer.', 'histFarm'],
    ['orage', 'Une histoire', 'Dix fermes déjà commencées, avec des choix et plusieurs fins.', 'histTab', 'tales'],
    ['tilleuls', 'La ferme à l’envers', 'Un grand domaine, une grosse dette, et tout à décider.', 'histTab', 'envers'],
    ['ami', 'La ferme d’un ami', 'Il vous a envoyé un code ou un lien.', 'histTab', 'atelier'],
];
defineSheet('histFirst', {
    title: 'Par où commencer ?',
    cls: 'sheet-jour',
    render: () => [
        [
            'list',
            `<div class="hi-start">${START.map(([id, name, sub, act, v]) => `<button data-act="${act}" data-v="${v || ''}">${cover(id)}<span><b>${name}</b><small>${sub}</small></span></button>`).join('')}</div>`,
        ],
        [
            'note',
            '<p class="card-sub center">Votre ferme neuve vous attend dans tous les cas. Une histoire finie lui laisse un souvenir et de quoi démarrer.</p>',
        ],
    ],
});

export function setupHist() {
    setupHistEcrit();
    const go = fn => () => {
        const p = G.histPlay();
        if (!p || !G.histScene(p.R)) return;
        fn(p.R);
        G.jourSettle();
        top();
        save();
        if (p.R.done) sfx('level');
    };
    actions({
        histOpen: () => showPlay(),
        histBegin: (el, d) => {
            const h = G.histTale(d.id);
            if (!h || !mayStart(el)) return;
            G.histStart(h);
            showPlay();
        },
        histGo: go(r => G.histGo(r)),
        histChoose: (el, d) =>
            go(r => {
                if (G.histChoose(r, d.id)) return sfx('click');
                const why = G.jourMsg(r);
                if (why) toast(why, ['ui', 'info']);
            })(),
        histGive: play(r => G.histGive(r)),
        histPay: play(r => G.histPay(r)),
        histSell: (el, d) => {
            // un bien de famille ne se rachète pas
            if (d.k.startsWith('own:') && !confirmTap('histSell' + d.k, el, 'Vendre ?')) return;
            play((r, x) => G.histSell(r, x.k))(el, d);
        },
        histSay: () => {
            const c = G.histChapter(R());
            toast(esc(c.say), ['villager', c.as ? c.as[1] : c.who]);
        },
        histQuit: el => {
            if (!confirmTap('histQuit', el, 'Touchez encore pour abandonner')) return;
            closeSheet('histPlay');
            G.jourQuit('hist');
            if (!sheetOpts('hist')) openSheet('hist');
        },
        histAgain: () => {
            const p = G.histPlay();
            G.histStart(G.histOf(p.R), p.code || null);
            showPlay();
        },
        histDone: () => {
            closeSheet('histPlay');
            G.jourQuit('hist');
            if (!sheetOpts('hist')) openSheet('hist');
        },
        histFarm: () => {
            const p = G.histPlay();
            if (p && p.R.done) G.jourQuit('hist');
            closeAll();
        },
        histTab: (el, d) => {
            ui.sel['it:hist'] = d.v;
            closeSheet('histFirst');
            openSheet('hist');
        },
    });
}
// une ferme reçue par un lien
export function openFriend(input) {
    const f = G.histReceive(input);
    if (!f) return toast('Ce lien de ferme est abîmé : demandez-en un autre.', ['ui', 'info']);
    save();
    openSheet('histFriend', { code: f.code });
    return true;
}
