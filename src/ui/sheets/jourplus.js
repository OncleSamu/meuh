// La ferme d'un jour, depuis la 1.276 : les choix en cours de partie, l'établi, le rival, le bilan, et les aventures
// (le Tour de la vallée, sept fermes d'affilée, les rangs). La partie elle-même est dans jour.js.
import { toast, sfx } from '../../core/bus.js';
import { fmt, pct, s } from '../../core/format.js';
import { MACHINES } from '../../data/machines.js';
import { VILLAGERS } from '../../data/village.js';
import { JOUR_DURATIONS } from '../../data/jour.js';
import { JOUR_FAMS, JOUR_FEATS, JOUR_RANKS, JOUR_RUN } from '../../data/jour3.js';
import { JOUR_TOUR, JOUR_TOUR_GIFT } from '../../data/jourtour.js';
import * as G from '../../systems/index.js';
import { actions } from '../dom.js';
import { COIN, ico } from '../icons.js';
import { bar, btn, card, chip, pips, section, segmented } from '../kit.js';
import { closeSheet, defineSheet, openSheet, sheetOpts } from '../sheets.js';
import { confirmTap } from '../confirm.js';
import { save, ui } from '../app.js';
import { endlessCard } from './jourcarnet.js';

export const MEDAL = ['medalOff', 'medalB', 'medalS', 'medalG', 'medalP'];
export const MEDAL_NAMES = ['Pas de médaille', 'Médaille de bronze', 'Médaille d’argent', 'Médaille d’or', 'Médaille de platine'];
const AIMS = ['', 'le bronze', 'l’argent', 'l’or'];
const low = t => t.charAt(0).toLowerCase() + t.slice(1);
const find = (list, id) => list.find(x => x.id === id);
const R = () => G.jourPlay() && G.jourPlay().R;
// ce que jour.js prête : begin, farmCard, goalIcon, redraw, shown
let K = {};

const bubble = (who, text) => `<div class="jr-talk">${ico(['villager', who], 'ico big')}<div><b>${VILLAGERS[who].name}</b><p>${text}</p></div></div>`;
// les sommes suivent la durée de la ferme : le texte aussi
const sums = text => (R() ? text.replace(/(\d+)(?= pièces| à rembourser)/g, n => fmt(n * G.jourK(R()))) : text);
const RARITY = ['', 'courant', 'rare', 'très rare', 'légendaire'];
// un avantage, en bouton : son dessin, ce qu'il fait, sa famille et où l'on en est avec elle
function perkBtn(id, act, own = []) {
    const P = G.jourPerk(id),
        F = JOUR_FAMS[P.fam],
        n = own.filter(x => G.jourPerk(x).fam === P.fam).length;
    const all = R() && G.jourFx(R(), 'fam2') > 0 ? 2 : 3;
    const fam = n < all ? `${F.name}, ${n + 1} sur ${all}` : F.name;
    return `<button class="jr-perk r${P.rar}${P.risk ? ' risk' : ''}" data-act="${act}" data-id="${id}">${ico(P.icon, 'ico big')}<span><b>${P.name}</b><small>${P.now ? sums(P.desc) : P.desc}</small><em>${ico(F.icon)}${fam}${P.rar > 1 ? ` · ${RARITY[P.rar]}` : ''}</em></span></button>`;
}
export const perkChips = list =>
    list.length
        ? `<div class="jr-owned">${list.map(id => `<button class="jr-own" data-act="jourPerkInfo" data-id="${id}" aria-label="${G.jourPerk(id).name}">${ico(G.jourPerk(id).icon)}</button>`).join('')}</div>`
        : '';

// ---------------- ce qui se choisit ----------------
defineSheet('jourAsk', {
    cls: 'sheet-ask',
    title() {
        const a = R() && G.jourAsk(R());
        return !a ? '' : a.legend ? 'Un avantage légendaire' : a.k === 'perk' ? 'Un avantage à prendre' : a.k === 'bet' ? 'Le pari de la mi-temps' : 'Une rencontre';
    },
    render() {
        const r = R(),
            a = r && G.jourAsk(r);
        if (!a) return '';
        if (a.k === 'perk')
            return [
                ['perks', `<div class="jr-perks">${a.ids.map(id => perkBtn(id, 'jourTakePerk', r.perks)).join('')}</div>`],
                [
                    'own',
                    r.perks.length
                        ? `${section('Les vôtres')}${perkChips(r.perks)}`
                        : '<p class="card-sub center">Il vaut jusqu’à la fin de cette ferme. Trois avantages de la même famille en donnent un de plus.</p>',
                ],
            ];
        if (a.k === 'bet') return betBody(r);
        const M = G.jourMeet(a.id);
        const side = k => {
            const x = M[k],
                why = G.jourAnswerWhy(r, x),
                cost = G.jourAnswerCost(r, x);
            return `<button class="jr-answer" data-act="jourAnswer" data-k="${k}"${why ? ' aria-disabled="true"' : ''}><span><b>${x.t}</b><small>${why || sums(x.sub)}</small></span>${cost ? `<em>${fmt(cost)}${COIN()}</em>` : ''}</button>`;
        };
        return [
            ['who', bubble(M.who, sums(M.text))],
            [
                'sides',
                `<div class="jr-perks">${side('a')}${side('b')}${G.jourNoAnswer(r) ? '<button class="jr-answer" data-act="jourAnswer" data-k="no"><span><b>Une autre fois</b><small>Vous n’avez rien à lui donner</small></span></button>' : ''}</div>`,
            ],
            ['purse', `<p class="card-sub center">En caisse : ${fmt(r.money)}${COIN()}</p>`],
        ];
    },
    foot() {
        const r = R(),
            a = r && G.jourAsk(r);
        if (!a || a.k !== 'perk' || a.legend || r.flip) return '';
        return btn('En voir trois autres', { act: 'jourFlip', icon: ['ui', 'turn'], wide: true, disabled: !G.jourCanFlip(r) });
    },
    close: () => (ui.sel.jourShut = askKey()),
});
// le pari : une médaille annoncée à la mi-temps
function betBody(r) {
    const p = G.jourPlay(),
        steps = G.jourSteps(r.cfg, p.robot),
        n = G.jourScore(r);
    return [
        ['say', '<p class="card-sub center">La moitié est faite. Jusqu’où irez-vous ? Un pari tenu donne des points. Un pari perdu coûte ceux des étoiles de cette ferme.</p>'],
        [
            'bets',
            `<div class="jr-perks">${G.jourBets(r)
                .map(
                    b =>
                        `<button class="jr-perk" data-act="jourBet" data-k="${b.k}">${ico(['ui', MEDAL[b.medal]], 'ico big')}<span><b>${b.name}</b><small>${steps[b.medal - 1] != null ? `Il faut ${fmt(steps[b.medal - 1])}, vous en êtes à ${fmt(n)}` : ''}</small><em>+${b.pts} point${s(b.pts)}</em></span></button>`,
                )
                .join('')}<button class="jr-answer" data-act="jourBet" data-k="-1"><span><b>Ne pas parier</b><small>Rien à gagner, rien à perdre</small></span></button></div>`,
        ],
    ];
}
const askKey = () => {
    const a = R() && G.jourAsk(R());
    return a ? `${a.k}:${a.at}:${a.id || a.ids}` : null;
};
// le tiroir s'ouvre tout seul quand le temps attend ; refermé, il reste un bandeau
export function askNow() {
    const r = R();
    if (!r || r.done || !G.jourAsk(r) || !G.jourHeld(r) || sheetOpts('jourAsk') || ui.sel.jourShut === askKey()) return;
    openSheet('jourAsk');
}
export function askBanner(r) {
    const a = G.jourAsk(r);
    if (!a) return '';
    const M = a.k === 'meet' && G.jourMeet(a.id);
    const bet = a.k === 'bet';
    const name = M ? VILLAGERS[M.who].name : bet ? 'Le pari de la mi-temps' : a.legend ? 'Un avantage légendaire' : 'Un avantage à prendre';
    const more = r.asks.length > 1 ? `Et ${r.asks.length - 1} autre${s(r.asks.length - 1)} ensuite.` : '';
    return `<button class="jr-boost jr-asks" data-act="open" data-sheet="jourAsk">${ico(M ? ['villager', M.who] : ['ui', bet ? 'jPari' : a.legend ? 'jLegende' : 'jDon'])}<span><b>${name}</b><small>${G.jourHeld(r) ? 'Le temps attend votre réponse.' : M ? 'Voudrait vous proposer quelque chose.' : bet ? 'Annoncez votre médaille, si vous l’osez.' : 'Trois sont proposés.'} ${more}</small></span><em>${M ? 'Répondre' : 'Choisir'}</em></button>`;
}
const answered = fn => (el, d) => {
    const r = R();
    if (!r || r.done) return;
    if (!fn(r, d)) {
        const why = G.jourMsg(r);
        return why && toast(why, ['ui', 'info']);
    }
    sfx('click');
    const note = G.jourNote(r);
    if (note) toast(note, ['ui', 'info']);
    if (!G.jourAsk(r)) closeSheet('jourAsk');
    G.jourSettle();
    if (r.done) return K.finish();
    G.jourSync(true);
    G.jourWrite();
    K.redraw();
};

// ---------------- pendant la partie ----------------
// le rival : son score, et sa marque sur la jauge
export function rivalHtml(p, next) {
    const r = p.R,
        c = r.cfg;
    if (!c.rival || !c.trace) return { mark: '', line: '' };
    const his = G.jourRivalScore(r),
        mine = G.jourScore(r),
        gap = mine - his;
    if (!G.jourKnown(r)) return { mark: '', line: '' };
    const name = VILLAGERS[c.rival].name,
        temper = G.jourTemper(c);
    const word = gap > 0 ? `<em class="up">${fmt(gap)} d’avance</em>` : gap < 0 ? `<em class="down">${fmt(-gap)} de retard</em>` : '<em>À égalité</em>';
    return {
        mark: next ? `<i class="jr-mark" style="left:${Math.min(100, (100 * his) / next).toFixed(1)}%">${ico(['villager', c.rival])}</i>` : '',
        line: `<div class="jr-rival"><span>${name}${temper ? ` <small>${temper.name}</small>` : ''} : ${fmt(his)}</span>${word}</div>`,
    };
}
export const starsHtml = r =>
    (r.cfg.stars || []).length
        ? `<div class="jr-stars">${r.cfg.stars
              .map(x => {
                  const on = r.stars.includes(x.id),
                      now = G.jourStarNow(r, x);
                  return `<div class="jr-star${on ? ' on' : ''}">${ico(['ui', 'star'])}<span>${G.jourStarText(x)}</span>${!on && now != null ? `<b>${fmt(now)}/${fmt(x.n)}</b>` : ''}</div>`;
              })
              .join('')}</div>`
        : '';
// les trois défis, avant de commencer
export const starsList = c =>
    c.stars && c.stars.length
        ? `<div class="jr-goals">${c.stars.map(x => `<div>${ico(['ui', 'star'])}<span>${G.jourStarText(x)}</span></div>`).join('')}</div>`
        : '';
// ce que les pièces peuvent améliorer
export function benchHtml(r) {
    if (!r.cfg.v3) return '';
    if (!G.jourBenchOpen(r)) return '<p class="state-line">L’établi est fermé dans cette ferme.</p>';
    const rows = G.jourBenchList(r).map(b => {
        const lvl = G.jourBenchLvl(r, b.id),
            full = lvl >= b.max,
            cost = G.jourBenchPrice(r, b);
        return card({
            icon: b.icon,
            title: b.name,
            sub: `${b.desc}${b.max > 1 ? `<br>${pips(lvl, b.max)}` : ''}`,
            side: full
                ? '<span class="chip">Au mieux</span>'
                : btn(cost ? `${fmt(cost)}${COIN()}` : 'Offert', {
                      act: 'jourBench',
                      data: { id: b.id },
                      kind: cost ? 'green' : 'gold',
                      size: 'sm',
                      disabled: cost > 0 && !G.jourCanPay(r, cost),
                  }),
            cls: 'jr-row',
        });
    });
    return rows.length
        ? `${section('L’établi', r.free ? `<small>${r.free} tour${s(r.free)} offert${s(r.free)}</small>` : '<small>jusqu’à la fin de la partie</small>')}${rows.join('')}`
        : '';
}
// un raccourci près de la caisse, quand une amélioration est à portée
export function benchHint(r) {
    if (!r.cfg.v3 || !G.jourBenchOpen(r)) return '';
    const n = G.jourBenchList(r).filter(b => {
        const cost = G.jourBenchPrice(r, b);
        return G.jourBenchLvl(r, b.id) < b.max && (!cost || G.jourCanPay(r, cost));
    }).length;
    return `<button class="jr-tool${n ? '' : ' off'}" data-act="jourToBench">${ico(['ui', 'jEtabli'])}Établi${n ? ` (${n})` : ''}</button>`;
}

// ---------------- le bilan ----------------
const W = 300,
    H = 92;
function curve(p) {
    const r = p.R,
        c = r.cfg;
    if (!c.trace || G.jourGoalOf(c) === 'steady') return '';
    const mine = G.jourTrace(r, G.jourScore(r));
    const top = Math.max(1, ...mine, ...c.trace);
    const line = (list, share) =>
        list.map((n, k) => `${k ? 'L' : 'M'}${((k / 40) * W * share).toFixed(1)} ${(H - 6 - (n / top) * (H - 14)).toFixed(1)}`).join('');
    const end = Math.max(r.t, c.traceDur);
    const a = line(mine, r.t / end),
        b = line(c.trace, c.traceDur / end);
    return `<div class="card jr-curve"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="his" d="${b}"/><path class="edge" d="${a}"/><path class="mine" d="${a}"/></svg><div class="jr-legend"><span><i class="mine"></i>Vous</span><span><i class="his"></i>${VILLAGERS[c.rival].name}</span></div></div>`;
}
// ce qui a coûté le plus : deux remarques au plus, avec ce qu'on peut y faire
function lessons(p, medal) {
    const r = p.R,
        c = r.cfg,
        L = r.lost,
        out = [];
    const steps = G.jourSteps(c, p.robot),
        n = G.jourScore(r);
    if (!G.jourTimed(c) && medal < steps.length && c.goal !== 'exact') {
        const miss = Math.ceil(steps[medal] - n);
        if (miss > 0) out.push([9, ['ui', MEDAL[medal + 1]], `Il manquait ${fmt(miss)} pour ${['le bronze', 'l’argent', 'l’or', 'le platine'][medal]}.`]);
    }
    const share = k => (L.all ? L[k] / L.all : 0);
    if (medal < 4) {
        if (share('empty') > 0.15)
            out.push([share('empty') * 3, ['ui', 'jSeme'], `Vos parcelles sont restées vides ${pct(share('empty'))} du temps. Semez dès la récolte.`]);
        if (share('ripe') > 0.15) out.push([share('ripe') * 3, ['item', 'corn'], `Des récoltes mûres ont attendu ${pct(share('ripe'))} du temps.`]);
        if (share('dry') > 0.08) out.push([share('dry') * 5, ['ui', 'can'], `Des pousses ont manqué d’eau ${pct(share('dry'))} du temps.`]);
        if (L.machAll && c.need.machines.length && L.mach / L.machAll > 0.5)
            out.push([
                (L.mach / L.machAll) * 1.6,
                ['machine', c.need.machines[0]],
                `${MACHINES[c.need.machines[0]].name} : l’atelier est resté à l’arrêt ${pct(L.mach / L.machAll)} du temps.`,
            ]);
        if (!r.boosted && !r.stars.includes('pure')) out.push([0.8, ['ui', 'yield'], 'Votre coup de pouce n’a pas servi.']);
        if (!['fortune', 'exact', 'thrift', 'flock', 'zero', 'deal'].includes(c.goal) && G.jourBenchOpen(r) && r.money > 400 * G.jourK(r) && r.cnt.bench < 6)
            out.push([1.2, ['ui', 'jEtabli'], `Il restait ${fmt(r.money)} pièces en caisse : l’établi pouvait s’en servir.`]);
    }
    return out
        .sort((a, b) => b[0] - a[0])
        .slice(0, 3)
        .map(x => `<div class="jr-lesson">${ico(x[1])}<span>${x[2]}</span></div>`)
        .join('');
}
const gifts = list => (list && list.length ? `<div class="jr-list">${list.map(g => chip(`${g.name} ×${g.n}`, g.icon)).join('')}</div>` : '');
export function reportHtml(p, medal) {
    const r = p.R,
        c0 = r.cfg,
        o = p.report;
    if (!o) return [];
    const k = G.jourRank(),
        base = k.now.pts,
        part = k.next ? (k.pts - base) / (k.next.pts - base) : 1;
    const run = o.run,
        T = o.tour && find(JOUR_TOUR, o.tour.id);
    return [
        [
            'run',
            !run
                ? ''
                : `<div class="jr-gift">${ico(['ui', 'jSept'], 'ico big')}<span><b>${run.won ? 'Sept fermes d’affilée !' : run.ok ? `Ferme ${run.n} sur ${JOUR_RUN.farms} réussie` : run.over ? 'La série s’arrête ici' : 'Un cœur de moins'}</b><small>${
                      run.won
                          ? 'La série est complète.'
                          : run.ok
                            ? 'Un avantage à garder vous attend.'
                            : run.over
                              ? `${run.n} ferme${s(run.n)} d’affilée cette fois.`
                              : `Il vous en reste ${run.lives}.`
                  }</small></span></div>${gifts(run.gift)}`,
        ],
        ['tour', T ? (o.tour.done ? `${bubble(T.host, T.outro)}${gifts(o.tour.gift)}` : '') : ''],
        [
            'bet',
            o.bet
                ? `<div class="jr-gift">${ico(['ui', 'jPari'], 'ico big')}<span><b>${o.bet.ok ? 'Pari tenu' : 'Pari perdu'}</b><small>${o.bet.ok ? `${o.bet.pts} point${s(o.bet.pts)} de plus` : 'Les étoiles de cette ferme ne donnent pas de point'}</small></span></div>`
                : '',
        ],
        ['rival', c0.trace && G.jourRivalLast(r, c0.trace[40]) && G.jourKnown(r) && !G.jourTimed(c0) ? bubble(c0.rival, G.jourRivalLast(r, c0.trace[40])) : ''],
        ['stars', r.cfg.v3 ? starsHtml(r) : ''],
        ['curve', r.cfg.v3 ? curve(p) : ''],
        ['why', r.cfg.v3 ? lessons(p, medal) : ''],
        [
            'rank',
            `<div class="card jr-rank"><div class="jr-rank-top"><b>${o.rank ? `Nouveau rang : ${o.rank}` : k.now.name}</b><span>${o.pts ? `+${o.pts} point${s(o.pts)}` : medal ? 'Déjà au moins aussi bien' : 'Pas de médaille, pas de point'}</span></div>${bar(part, 'gold')}<small>${k.next ? `${fmt(k.next.pts - k.pts)} points avant ${k.next.name}` : 'Le dernier rang est à vous'}</small>${gifts(o.gift)}${o.feats
                .map(id => find(JOUR_FEATS, id))
                .map(f => `<div class="jr-lesson">${ico(f.icon)}<span><b>${f.name}</b> · ${low(f.text)}</span></div>`)
                .join('')}</div>`,
        ],
    ];
}
// les boutons du bilan quand la ferme fait partie d'une aventure
export function reportFoot(p) {
    if (p.run) return btn('Continuer la série', { act: 'jourToRun', kind: 'green', wide: true });
    const at = G.jourTourOf(p.code);
    if (!at) return '';
    const i = JOUR_TOUR.findIndex(c => c.id === at[0]);
    const on = at[1] < 5 ? G.jourTourStepOpen(i, at[1] + 1) : i + 1 < JOUR_TOUR.length && G.jourTourOpen(i + 1);
    const next = on ? (at[1] < 5 ? { id: at[0], k: at[1] + 1 } : { id: JOUR_TOUR[i + 1].id, k: 0 }) : { id: at[0], k: at[1] };
    return `<div class="row-btns jr-go">${btn('Rejouer', { act: 'jourAgain', data: { code: p.code } })}${btn(on ? 'Étape suivante' : 'Retour au Tour', { act: 'jourToStep', data: { ...next, on: on ? 1 : '' }, kind: 'green' })}</div>`;
}

// ---------------- l'onglet Aventures ----------------
const STEPS = JOUR_TOUR.length * 6;
const heartsOf = n => Array.from({ length: JOUR_RUN.lives }, (_, k) => ico(['ui', k < n ? 'heart' : 'heartOff'])).join('');
export function adventureTab() {
    const at = JOUR_TOUR[G.jourTourAt()],
        n = G.jourTourCount(),
        r = G.jourRun(),
        on = r && !['won', 'lost'].includes(r.step);
    return [
        [
            'tour',
            `<div class="card jr-adv">${ico(['ui', 'jTourVal'], 'ico big')}<div class="card-title">Le Tour de la vallée</div><div class="card-sub">Douze lieux, soixante-douze fermes choisies, de la plus simple à la plus folle. ${n ? `Vous en êtes ici : ${low(at.name)}.` : 'Mamie Odette vous attend au moulin.'}</div>${bar(n / STEPS, 'gold')}<div class="card-sub">${n} étape${s(n)} sur ${STEPS}</div>${btn(n ? 'Continuer le Tour' : 'Commencer le Tour', { act: 'open', data: { sheet: 'jourTour' }, kind: 'green', wide: true })}</div>`,
        ],
        [
            'run',
            `<div class="card jr-adv">${ico(['ui', 'jSept'], 'ico big')}<div class="card-title">Sept fermes d’affilée</div><div class="card-sub">Trois cœurs, sept fermes de plus en plus dures. Après chacune, vous gardez un avantage pour toutes les suivantes.</div>${
                on ? `<div class="jr-lives">${heartsOf(r.lives)}<b>Ferme ${r.n + 1} sur ${JOUR_RUN.farms}</b></div>${perkChips(r.perks)}` : ''
            }<div class="card-sub">Votre meilleure série : ${G.ensureJour().runBest} sur ${JOUR_RUN.farms}</div>${btn(on ? 'Continuer la série' : 'Tenter une série', { act: 'open', data: { sheet: 'jourRun' }, kind: 'green', wide: true })}</div>`,
        ],
        ['endless', endlessCard()],
    ];
}
export function rankCard() {
    const k = G.jourRank(),
        J = G.ensureJour();
    return card({
        icon: ['ui', 'ribbon'],
        title: k.now.name,
        sub: `${fmt(k.pts)} points${k.next ? `, ${k.next.name.toLowerCase()} à ${fmt(k.next.pts)}` : ''}${bar(k.next ? (k.pts - k.now.pts) / (k.next.pts - k.now.pts) : 1, 'gold')}${J.feats.length} exploit${s(J.feats.length)} sur ${JOUR_FEATS.length}`,
        side: btn('Voir', { act: 'open', data: { sheet: 'jourRank' }, size: 'sm' }),
        cls: 'jr-hist',
    });
}

// ---------------- le Tour de la vallée ----------------
const farms = {};
const farmOf = (id, k) => (farms[`${id}:${k}`] = farms[`${id}:${k}`] || G.jourTourFarm(id, k));
const durOf = cfg => find(JOUR_DURATIONS, cfg.dur).name;
defineSheet('jourTour', {
    title: 'Le Tour de la vallée',
    cls: 'sheet-jour',
    render: () => [
        ['intro', '<p class="card-sub center">Quatre médailles dans un lieu ouvrent le suivant. Les six donnent un cadeau à votre vraie ferme.</p>'],
        ...JOUR_TOUR.map((c, i) => {
            const open = G.jourTourOpen(i),
                n = G.jourTourDone(c.id);
            return [
                c.id,
                card({
                    icon: open ? c.icon : ['ui', 'lock'],
                    title: c.name,
                    sub: open
                        ? `Chez ${VILLAGERS[c.host].name}<div class="jr-row-medals">${[0, 1, 2, 3, 4, 5].map(k => ico(['ui', MEDAL[G.jourTourMedal(c.id, k)]])).join('')}</div>`
                        : `S’ouvre avec 4 médailles : ${low(JOUR_TOUR[i - 1].name)}`,
                    side: open
                        ? btn(n ? 'Voir' : 'Y aller', { act: 'open', data: { sheet: 'jourPlace', id: c.id }, kind: n === 6 ? '' : 'green', size: 'sm' })
                        : '',
                    cls: `jr-hist${open ? '' : ' jr-far'}`,
                }),
            ];
        }),
    ],
});
defineSheet('jourPlace', {
    title: o => find(JOUR_TOUR, o.id).name,
    cls: 'sheet-jour',
    render(o) {
        const c = find(JOUR_TOUR, o.id),
            i = JOUR_TOUR.indexOf(c),
            all = G.jourTourDone(c.id) === 6;
        return [
            ['host', bubble(c.host, all ? c.outro : c.intro)],
            ...c.steps.map((st, k) => {
                const open = G.jourTourStepOpen(i, k),
                    x = open && farmOf(c.id, k),
                    m = G.jourTourMedal(c.id, k);
                return [
                    `s${k}`,
                    card({
                        icon: open ? K.goalIcon(x.cfg) : ['ui', 'lock'],
                        title: open ? `${k + 1}. ${G.jourTitle(x.cfg)}` : `${k + 1}. Après la précédente`,
                        sub: open ? `${durOf(x.cfg)}${m ? `<br>${ico(['ui', MEDAL[m]])}${MEDAL_NAMES[m]}` : ''}` : '',
                        side: open
                            ? btn(m ? 'Rejouer' : 'Jouer', { act: 'open', data: { sheet: 'jourStep', id: c.id, k }, kind: m ? '' : 'green', size: 'sm' })
                            : '',
                        cls: `jr-hist${open ? '' : ' jr-far'}`,
                    }),
                ];
            }),
            ['gift', all ? '' : `<p class="card-sub center">Les six médailles donnent ${JOUR_TOUR_GIFT.rare} matériaux rares et une décoration.</p>`],
        ];
    },
});
defineSheet('jourStep', {
    title: o => `${find(JOUR_TOUR, o.id).name}, étape ${+o.k + 1}`,
    cls: 'sheet-jour',
    render(o) {
        const c = find(JOUR_TOUR, o.id);
        return [
            ['host', bubble(c.host, c.steps[+o.k][3])],
            ['farm', K.farmCard(farmOf(o.id, +o.k))],
        ];
    },
    foot: o => K.startFoot(farmOf(o.id, +o.k), { act: 'jourTourGo', data: { id: o.id, k: o.k } }),
});

// ---------------- sept fermes d'affilée ----------------
const seen = {};
const farmCode = code => (seen[code] = seen[code] || G.jourFromCode(code));
defineSheet('jourRun', {
    title: 'Sept fermes d’affilée',
    cls: 'sheet-jour',
    render() {
        const r = G.jourRun();
        if (!r || r.step === 'lost' || r.step === 'won') {
            const over =
                r &&
                (r.step === 'won'
                    ? 'Les sept y sont. Votre nom est écrit au marché, à la craie.'
                    : `Vous avez tenu ${r.n} ferme${s(r.n)}. On recommence quand vous voulez.`);
            const dur = ui.sel.jourRunDur || JOUR_RUN.dur;
            return [
                [
                    'last',
                    over
                        ? `<div class="jr-gift">${ico(['ui', 'jSept'], 'ico big')}<span><b>${r.step === 'won' ? 'Série complète' : 'Série finie'}</b><small>${over}</small></span></div>`
                        : '',
                ],
                [
                    'rules',
                    `<div class="card">${[
                        [['ui', 'jSept'], 'Sept fermes à la suite, de simple à folle. Vous choisissez entre deux chemins à chaque fois.'],
                        [['ui', 'medalB'], 'Le bronze suffit aux trois premières, puis il faut l’argent, et l’or à la dernière.'],
                        [['ui', 'jDon'], 'Après chaque ferme, un avantage reste avec vous jusqu’au bout.'],
                        [['ui', 'heart'], 'Une ferme manquée ou abandonnée coûte un cœur. Vous en avez trois.'],
                        [['ui', 'turn'], 'Une fois par série, vous pouvez demander deux autres chemins.'],
                        [['ui', 'yield'], `La première série complète de la semaine donne ${JOUR_RUN.gift} matériaux rares et une décoration.`],
                    ]
                        .map(([i, t]) => `<div class="jr-lesson">${ico(i)}<span>${t}</span></div>`)
                        .join('')}</div>`,
                ],
                [
                    'dur',
                    `${section('Des fermes de')}${segmented(
                        [
                            ['m3', '3 minutes'],
                            ['m5', '5 minutes'],
                            ['m10', '10 minutes'],
                        ],
                        dur,
                        'jourRunDur',
                    )}`,
                ],
            ];
        }
        const head = `<div class="card jr-run-head"><div class="jr-lives">${heartsOf(r.lives)}</div><div class="jr-steps">${Array.from({ length: JOUR_RUN.farms }, (_, k) => `<i class="${k < r.n ? 'on' : k === r.n ? 'now' : ''}">${k + 1}</i>`).join('')}</div>${perkChips(r.perks)}</div>`;
        if (r.step === 'perk')
            return [
                ['head', head],
                ['pick', section('Un avantage à garder')],
                [
                    'perks',
                    `<div class="jr-perks">${r.ids.map(id => perkBtn(id, 'jourKeep', r.perks)).join('')}${
                        r.lives < JOUR_RUN.lives
                            ? `<button class="jr-perk" data-act="jourKeep" data-id="heart">${ico(['ui', 'heart'], 'ico big')}<span><b>Un cœur de plus</b><small>Pas d’avantage cette fois, mais un cœur vous revient.</small></span></button>`
                            : ''
                    }</div>`,
                ],
            ];
        if (r.step === 'play')
            return [
                ['head', head],
                ['on', '<p class="state-line">Une ferme de la série est en cours.</p>'],
            ];
        const busy = G.jourBusy({ dur: r.dur });
        return [
            ['head', head],
            [
                'aim',
                `${section(`Deux chemins, il faut ${AIMS[G.jourRunAim(r)]}`)}${busy ? '<p class="state-line">Une ferme courte est déjà en cours : finissez-la ou abandonnez-la d’abord.</p>' : ''}`,
            ],
            ...r.codes.map((code, k) => [
                `f${k}`,
                `${K.farmCard(farmCode(code), true)}${btn('Prendre ce chemin', { act: 'jourRunGo', data: { k }, kind: 'green', wide: true, disabled: busy })}`,
            ]),
        ];
    },
    foot() {
        const r = G.jourRun();
        if (!r || ['lost', 'won'].includes(r.step)) return btn('Commencer la série', { act: 'jourRunNew', kind: 'green', wide: true });
        if (r.step === 'play') return btn('Reprendre la ferme', { act: 'jourRunBack', kind: 'green', wide: true });
        if (G.jourRunCanRoll())
            return `<div class="row-btns jr-go">${btn('Arrêter la série', { act: 'jourRunStop', kind: 'ghost' })}${btn('Deux autres chemins', { act: 'jourRunRoll', icon: ['ui', 'turn'] })}</div>`;
        return btn('Arrêter la série', { act: 'jourRunStop', kind: 'ghost', size: 'sm' });
    },
});

// ---------------- les rangs et les exploits ----------------
defineSheet('jourRank', {
    title: 'Rangs et exploits',
    cls: 'sheet-jour',
    render() {
        const J = G.ensureJour(),
            k = G.jourRank().k;
        const near = JOUR_RANKS.slice(Math.max(0, k - 1), k + 4);
        const left = JOUR_RANKS.length - (JOUR_RANKS.indexOf(near[near.length - 1]) + 1);
        // un exploit à la fois par sujet : le premier qui n'est pas encore atteint, ou le dernier
        const stats = [...new Set(JOUR_FEATS.map(f => f.stat))].map(st => {
            const all = JOUR_FEATS.filter(f => f.stat === st);
            return { f: all.find(f => !J.feats.includes(f.id)) || all[2], won: all.filter(f => J.feats.includes(f.id)).length, now: G.jourFeatNow(st) };
        });
        return [
            [
                'ranks',
                `${section('Votre rang')}<div class="card jr-ranks">${near
                    .map(r => {
                        const i = JOUR_RANKS.indexOf(r);
                        return `<div class="${i === k ? 'now' : i < k ? 'was' : ''}"><b>${r.name}</b><span>${fmt(r.pts)} points</span><small>${r.gift ? `${r.gift} matériaux${r.deco ? ' et une décoration' : ''}` : ''}</small></div>`;
                    })
                    .join('')}</div>${left ? `<p class="card-sub center">Encore ${left} rang${s(left)} au-dessus.</p>` : ''}`,
            ],
            [
                'how',
                '<p class="card-sub center">Une médaille vaut 1, 2, 4 ou 6 points, une étoile 1 point, un pari tenu 1, 3 ou 5. Rejouer la même ferme compte si vous faites mieux.</p>',
            ],
            [
                'feats',
                `${section('Exploits', `<small>${J.feats.length} sur ${JOUR_FEATS.length}</small>`)}${stats
                    .map(({ f, won, now }) =>
                        card({
                            icon: f.icon,
                            title: f.name,
                            sub: `${f.text}${bar(Math.min(1, now / f.n), won === 3 ? '' : 'gold')}${fmt(Math.min(now, f.n))} sur ${fmt(f.n)}`,
                            side: pips(won, 3),
                            cls: 'jr-hist',
                        }),
                    )
                    .join('')}`,
            ],
        ];
    },
});

export function setupJourPlus(kit) {
    K = kit;
    actions({
        jourTakePerk: answered((r, d) => G.jourTakePerk(r, d.id)),
        jourAnswer: answered((r, d) => G.jourAnswer(r, d.k)),
        jourFlip: () => {
            if (R()) G.jourFlip(R());
        },
        jourPerkInfo: (el, d) => {
            const P = G.jourPerk(d.id);
            toast(`${P.name}. ${P.desc}`, P.icon);
        },
        jourToBench: () => {
            ui.sel['it:jourPlay'] = 'shop';
            setTimeout(() => {
                const el = document.querySelector('.sheet-jour .jr-bench');
                if (el) el.scrollIntoView({ block: 'center' });
            }, 60);
        },
        jourTourGo: (el, d) => K.begin(farmOf(d.id, +d.k)),
        jourToStep: (el, d) => {
            K.leave('adv');
            openSheet('jourPlace', { id: d.id });
            if (d.on) openSheet('jourStep', { id: d.id, k: d.k });
        },
        jourToRun: () => {
            K.leave('adv');
            openSheet('jourRun');
        },
        jourRunDur: (el, d) => (ui.sel.jourRunDur = d.v),
        jourRunNew: () => {
            G.jourRunStart(ui.sel.jourRunDur || JOUR_RUN.dur);
            save();
        },
        jourRunGo: (el, d) => {
            const r = G.jourRun();
            if (!r || G.jourBusy({ dur: r.dur })) return;
            K.begin(farmCode(r.codes[+d.k]), () => G.jourRunPlay(+d.k));
            save();
        },
        jourRunBack: () => {
            closeSheet('jourRun');
            if (G.jourPlay('short') && G.jourPlay('short').run) K.show('short');
            else {
                // la partie s'est perdue : la série repart de deux nouveaux chemins
                G.jourRunLost();
                openSheet('jourRun');
            }
        },
        jourKeep: (el, d) => {
            if (!G.jourRunKeep(d.id)) return;
            sfx('click');
            save();
        },
        jourBet: answered((r, d) => G.jourBetTake(r, +d.k)),
        jourRunRoll: () => {
            if (G.jourRunRoll()) save();
        },
        jourRunStop: el => {
            if (!confirmTap('jourRunStop', el, 'Touchez encore pour arrêter')) return;
            G.jourRunStop();
            save();
        },
    });
}
