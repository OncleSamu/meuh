// Beuh : les écrans de la cave, du labo, du quartier, des affaires et de l'équipe.
import { state } from '../../core/state.js';
import { fmt, formatDuration, pct } from '../../core/format.js';
import * as B from '../../systems/beuh.js';
import { BEUH, STRAINS, EFFECTS, INGREDIENTS, CLIENTS, FACADES, WASH_CUT, UPS, CREW, beuhSafe } from '../../data/beuh.js';
import { esc } from '../dom.js';
import { ico, artImg } from '../icons.js';
import { btn, card, chip, bar, section, empty } from '../kit.js';

const b = () => state.beuh;
const CASH = ['ui', 'bhCash'],
    SAFE = ['ui', 'bhCoffre'];
// une durée qui descend toute seule, sans redessiner l'écran
const left = (kind, id, s) => `<span class="timer" data-live-t="bh:${kind}:${id}">${formatDuration(Math.max(0, s))}</span>`;
const jauge = (kind, id, p, cls = '') =>
    `<div class="bar ${cls}" data-live="bh:${kind}:${id}"><i style="transform:scaleX(${Math.max(0, Math.min(1, p)).toFixed(3)})"></i></div>`;
const face = look => `<div class="bh-face">${artImg('villager', look)}</div>`;
const pochons = n => `${n} pochon${n > 1 ? 's' : ''}`;
const fxChips = fx => `<div class="metas">${fx.map(f => chip(EFFECTS[f].name, ['ui', 'sparkle'])).join('')}</div>`;

// ---------------- communs ----------------
export function raidBar() {
    if (!(b().raid > 0)) return '';
    return `<div class="card bh-raid"><div class="card-ico">${ico(['ui', 'bhGyro'])}</div><div class="card-main"><div class="card-title">Descente dans ${left('raid', 0, b().raid)}</div><div class="card-sub">Vendez, coupez, ou payez le brigadier.</div></div><div class="card-side">${btn(fmt(B.bribeCost()), { act: 'bhBribe', icon: CASH, size: 'sm', kind: 'gold', disabled: b().cash < B.bribeCost(), title: 'Payer le brigadier' })}</div></div>`;
}
function goalLine() {
    const g = B.beuhGoal();
    return g ? `<button class="goal-line" data-act="bhGo" data-path="${g.go}">${ico(['ui', 'bhTel'])}<span>${g.text}</span><b>›</b></button>` : '';
}
function upCard(id) {
    const u = UPS[id],
        n = B.upLvl(id),
        c = B.upCost(id);
    return card({
        icon: u.icon,
        title: `${u.name}${n ? ` <small>niveau ${n}</small>` : ''}`,
        sub: `${n ? u.text(n) : u.zero}${c ? `<br><b>Ensuite : ${u.text(n + 1).toLowerCase()}</b>` : ''}`,
        side: c
            ? btn(fmt(c), {
                  act: 'bhUp',
                  data: { id },
                  icon: CASH,
                  size: 'sm',
                  kind: b().cash >= c ? 'green' : '',
                  disabled: b().cash < c,
                  title: `Améliorer : ${u.name}`,
              })
            : chip('Au maximum', null, 'green'),
    });
}

// ---------------- la cave ----------------
function pot(p, i) {
    if (!p)
        return `<button class="plot bh-pot vide" data-act="bhPot" data-i="${i}" data-anchor="bh:${i}" aria-label="Pot vide"><span class="bh-plus">+</span></button>`;
    const ripe = B.potReady(p),
        dry = B.potThirsty(p),
        st = p.p < 0.34 ? 'V0' : p.p < 0.7 ? 'V1' : STRAINS[p.id].plant + '2';
    return `<button class="plot bh-pot${ripe ? ' mur' : ''}${dry ? ' soif' : ''}" data-act="bhPot" data-i="${i}" data-anchor="bh:${i}" aria-label="${STRAINS[p.id].name}${ripe ? ', prête' : dry ? ', à arroser' : ''}"><span class="p">${artImg('ui', 'bhPlant' + st)}</span>${ripe ? '<span class="lab">Prêt</span>' : jauge('pot', i, p.p, dry ? 'red' : '')}${dry ? `<i class="bh-soif">${artImg('ui', 'drop')}</i>` : ''}</button>`;
}
const viewPlants = () => {
    const S = b(),
        ripe = B.beuhReady(),
        dry = B.beuhThirsty(),
        s = STRAINS[S.strain];
    const pots = S.pots.map(pot);
    if (S.pots.length < BEUH.maxPots) {
        const c = B.potCost();
        pots.push(
            `<button class="plot locked next" data-act="bhBuyPot" aria-label="Ajouter un pot, ${c}"><span class="bh-plus">+</span><span class="price-chip">${ico(CASH)}${fmt(c)}</span></button>`,
        );
    }
    return [
        [
            'top',
            `<div class="view-top"><button class="pill clock${S.heat >= 70 ? ' bh-hot' : ''}" data-act="bhGo" data-path="affaires/pression" aria-label="Pression">${ico(['ui', 'bhGyro'])}<b>${Math.floor(S.heat)} %</b></button><div class="actions">${btn('Arroser', { act: 'bhWaterAll', kind: 'blue', size: 'sm', icon: ['ui', 'can'], disabled: !dry })}${btn(`Couper${ripe ? ` (${ripe})` : ''}`, { act: 'bhCutAll', kind: 'green', size: 'sm', icon: ['ui', 'secateur'], disabled: !ripe })}</div></div>`,
        ],
        ['goal', goalLine()],
        [
            'field',
            `<div class="field bh-cave"><div class="bh-lamps">${[0, 1, 2].map(() => `<span>${artImg('ui', 'bhLampe')}</span>`).join('')}</div><div class="plots bh-pots">${pots.join('')}</div></div>`,
        ],
        [
            'seedline',
            `<p class="state-line">${ico(s.icon)} ${s.name} : ${formatDuration(s.grow / (1 + B.upLvl('lampes') * 0.15))}, ${s.yield[0]} à ${s.yield[1]} pochons à ${s.price}</p>`,
        ],
        ['lampes', upCard('lampes')],
        ['aeration', upCard('aeration')],
    ];
};
export function strainBar() {
    const S = b(),
        free = S.pots.filter(p => !p).length;
    return `<div class="tools bh-tools">${Object.values(STRAINS)
        .map(s => {
            const ok = S.rep >= s.rep;
            return `<button class="tool${S.strain === s.id ? ' on' : ''}${ok ? '' : ' locked'}" data-act="bhStrain" data-id="${s.id}" aria-label="${s.name}">${artImg('ui', ok ? 'bhPlant' + s.plant + '2' : 'lock')}<span class="badge price">${ok ? `${ico(CASH)}${B.seedCost(s.id)}` : `rép. ${s.rep}`}</span></button>`;
        })
        .join('')}${btn(free ? `Tout planter (${free})` : 'Tout est planté', { act: 'bhPlantAll', kind: 'green', disabled: !free })}</div>`;
}
const viewSechoir = () => {
    const S = b(),
        n = B.drySlots(),
        fresh = Object.keys(S.fresh),
        done = B.dryDone();
    const slots = Array.from({ length: n }, (_, i) => {
        const d = S.drying[i];
        if (!d) return `<div class="bh-slotrow vide">Place libre</div>`;
        return `<div class="card">${`<div class="card-ico">${ico(STRAINS[d.id].icon)}</div>`}<div class="card-main"><div class="card-title">${STRAINS[d.id].name} <small>×${d.n}</small></div>${d.left > 0 ? `${jauge('dry', i, 1 - d.left / BEUH.dryTime)}<div class="card-sub">${left('dry', i, d.left)}</div>` : '<div class="card-sub">Sèche, bonne à vendre</div>'}</div></div>`;
    });
    return [
        [
            'top',
            `<div class="view-top end"><div class="actions">${btn('Tout étendre', { act: 'bhDryAll', size: 'sm', kind: 'green', disabled: !fresh.length || S.drying.length >= n })}${btn(`Récupérer${done ? ` (${done})` : ''}`, { act: 'bhDryGet', size: 'sm', kind: 'gold', disabled: !done })}</div></div>`,
        ],
        [
            'fresh',
            card({
                title: 'Récolte fraîche',
                sub: fresh.length ? '' : 'Rien à sécher. Coupez des plants mûrs.',
                body: fresh.length
                    ? `<div class="metas">${fresh.map(id => chip(`${STRAINS[id].name} ×${S.fresh[id]}`, STRAINS[id].icon)).join('')}</div><div class="card-sub">Un lot : ${BEUH.dryMax} au plus.</div>`
                    : '',
            }),
        ],
        ['slots', `<div class="list">${slots.join('')}</div>`],
        ['up', upCard('claies')],
    ];
};
const viewPlanque = () => {
    const S = b(),
        keys = Object.keys(S.stock).sort((x, y) => B.product(y).price - B.product(x).price),
        used = B.beuhUsed(),
        cap = B.beuhCapNow();
    return [
        ['head', card({ icon: ['ui', 'bhPorte'], title: `${used} / ${cap} pochons`, body: bar(used / cap, used >= cap ? 'red' : '') })],
        [
            'list',
            keys.length
                ? `<div class="list">${keys
                      .map(k => {
                          const p = B.product(k);
                          return card({
                              icon: p.icon,
                              title: `${esc(p.name)} <small>×${S.stock[k]}</small>`,
                              sub: p.fx.map(f => EFFECTS[f].name).join(' · '),
                              side: `<b>${fmt(p.price)}</b>${ico(CASH)}`,
                          });
                      })
                      .join('')}</div>`
                : empty('Rien en réserve. Ce qui sort du séchoir et du labo arrive ici.'),
        ],
        ['u1', upCard('planque')],
        ['u2', upCard('cachette')],
        ['u3', upCard('coffre')],
    ];
};

// ---------------- le labo ----------------
const viewMix = () => {
    const S = b(),
        d = S.draft,
        known = B.knownMix(d.base, d.ings),
        n = B.mixBatch(),
        cost = B.mixUnit(d.ings) * n;
    const slots = Array.from({ length: BEUH.mixMax }, (_, i) =>
        d.ings[i]
            ? `<button class="bh-slot" data-act="bhDrop" data-i="${i}" aria-label="Retirer ${INGREDIENTS[d.ings[i]].name}">${artImg('item', d.ings[i])}</button>`
            : '<span class="bh-slot vide">+</span>',
    ).join('');
    let res;
    if (!d.ings.length) res = '<p class="card-sub">Choisissez un, deux ou trois ingrédients. Leur ordre compte.</p>';
    else if (known)
        res = `<div class="bh-res"><div class="bh-slot or">${artImg(...STRAINS[d.base].icon)}</div><div><div class="card-title">${esc(known.name)}</div>${fxChips(known.fx)}</div></div><p class="card-sub"><b>${fmt(B.mixValue(d.base, known.fx))}</b> le pochon, au lieu de ${STRAINS[d.base].price}</p>`;
    else
        res =
            '<div class="bh-res"><div class="bh-slot or">?</div><div><div class="card-title">Mélange inconnu</div><div class="card-sub">Il faut l’essayer pour savoir.</div></div></div>';
    const x = S.mixing;
    const run = x
        ? x.left > 0
            ? `<div class="card-sub">${esc(B.product(x.id).name)} ×${x.n} : ${left('mix', 0, x.left)}</div>${jauge('mix', 0, 1 - x.left / BEUH.mixTime)}`
            : btn(`Récupérer ${pochons(x.n)}`, { act: 'bhMixGet', kind: 'gold', wide: true })
        : btn(n ? `Mélanger ×${n}${cost ? ` · ${fmt(cost)}` : ''}` : `Il manque de la ${STRAINS[d.base].name.toLowerCase()} séchée`, {
              act: 'bhMix',
              kind: 'green',
              wide: true,
              icon: n ? ['ui', 'bhMelange'] : null,
              disabled: !d.ings.length || !n || S.cash < cost,
          });
    return [
        ['goal', goalLine()],
        [
            'draft',
            `<div class="card bh-draft"><div class="card-title">Nouveau mélange</div><div class="bh-bases">${Object.values(STRAINS)
                .filter(s => S.rep >= s.rep)
                .map(
                    s =>
                        `<button class="pick-chip${d.base === s.id ? ' on' : ''}" data-act="bhBase" data-id="${s.id}">${ico(s.icon)}${s.name} ×${B.beuhStock(s.id)}</button>`,
                )
                .join('')}</div><div class="bh-recipe"><div class="bh-slot">${artImg(...STRAINS[d.base].icon)}</div><b>+</b>${slots}</div>${res}${run}</div>`,
        ],
        [
            'ings',
            `<div class="card bh-draft"><div class="card-title">Ingrédients <small>par pochon</small></div><div class="bh-ings">${Object.values(INGREDIENTS)
                .map(i => {
                    const ok = S.rep >= i.rep,
                        on = d.ings.includes(i.id);
                    return `<button class="bh-ing${on ? ' on' : ''}" data-act="bhAdd" data-id="${i.id}"${ok && !on && d.ings.length < BEUH.mixMax ? '' : ' disabled'}>${ico(ok ? ['item', i.id] : ['ui', 'lock'])}<b>${ok ? i.name : `rép. ${i.rep}`}</b>${ok ? `<small>${i.cost}${ico(CASH)}</small>` : ''}</button>`;
                })
                .join('')}</div></div>`,
        ],
        ['up', upCard('melangeur')],
    ];
};
const viewCarnet = () => {
    const S = b(),
        found = new Set(S.mixes.filter(m => m.made || (S.mixing && S.mixing.id === m.id)).flatMap(m => m.fx));
    return [
        [
            'fx',
            card({
                title: `Effets <small>${found.size} / ${Object.keys(EFFECTS).length} trouvés</small>`,
                body: found.size ? fxChips([...found]) : '<div class="card-sub">Chaque mélange en révèle.</div>',
            }),
        ],
        [
            'list',
            S.mixes.length
                ? `<div class="list">${S.mixes
                      .map(
                          m =>
                              `<div class="card"><div class="card-ico">${ico(STRAINS[m.base].icon)}</div><div class="card-main"><input class="bh-name" data-input="bhName" data-id="${m.id}" value="${esc(m.name)}" maxlength="24" aria-label="Nom du mélange"><div class="bh-mini">${ico(STRAINS[m.base].icon)}${m.ings.map(i => ico(['item', i])).join('')}<span>${fmt(B.mixValue(m.base, m.fx))}</span>${ico(CASH)}</div><div class="card-sub">${m.fx.map(f => EFFECTS[f].name).join(' · ')}</div></div><div class="card-side">${btn('Refaire', { act: 'bhRedo', data: { id: m.id }, size: 'sm', kind: 'green' })}</div></div>`,
                      )
                      .join('')}</div>`
                : empty('Aucun mélange pour l’instant. Inventez le premier au labo.'),
        ],
    ];
};

// ---------------- le quartier ----------------
const say = o => {
    const c = B.beuhClientOf(o.c),
        p = B.product(o.key);
    const x = p.mix ? `pochon${o.n > 1 ? 's' : ''} de ${esc(p.name)}` : p.name.toLowerCase() + (o.n > 1 ? 's' : '');
    return c.say[o.say % c.say.length].replace('{n}', o.n).replace('{x}', x).replace('{p}', fmt(o.base));
};
function offerCard(o, open) {
    const c = B.beuhClientOf(o.c),
        p = B.product(o.key),
        have = B.beuhStock(o.key),
        ok = have >= o.n;
    const nego =
        open && !o.done
            ? `<div class="bh-nego"><div class="card-sub">Vous demandez <b>${fmt(o.ask)}</b>${o.ask > o.base ? ` · dit oui à <b>${pct(B.offerChance(o))}</b>` : ''}</div>${bar(B.offerChance(o))}<div class="row-btns">${btn('−', { act: 'bhAsk', data: { id: o.id, d: -1 }, size: 'sm', disabled: o.ask <= o.base, title: 'Baisser' })}${btn('+', { act: 'bhAsk', data: { id: o.id, d: 1 }, size: 'sm', disabled: o.ask >= o.base * 2, title: 'Monter' })}${btn('Proposer', { act: 'bhPropose', data: { id: o.id }, size: 'sm', kind: 'gold', disabled: o.ask <= o.base })}</div></div>`
            : '';
    return `<div class="card">${face(c.look)}<div class="card-main"><div class="card-title">${c.name} <small>${c.kind}</small></div><p class="bh-say">« ${say(o)} »</p><div class="metas">${chip(`${esc(p.name)} ${have}/${o.n}`, p.icon, ok ? 'green' : '')}<span class="chip">${left('offer', o.id, o.left)}</span></div>${nego}<div class="row-btns">${btn('Écarter', { act: 'bhNo', data: { id: o.id }, size: 'sm', kind: 'ghost' })}${open || o.done ? '' : btn('Négocier', { act: 'bhNego', data: { id: o.id }, size: 'sm' })}${btn(`Livrer · ${fmt(B.offerPrice(o))}`, { act: 'bhGive', data: { id: o.id }, size: 'sm', kind: 'green', disabled: !ok, icon: CASH })}</div></div></div>`;
}
const patrolLine = () =>
    b().patrol > 0
        ? `<p class="state-line bh-pat">${ico(['ui', 'bhGyro'])} Patrouille à la Gare encore ${left('patrol', 0, b().patrol)} : une livraison se remarque trois fois plus.</p>`
        : '';
const viewClients = sel => {
    const S = b();
    return [
        ['pat', patrolLine()],
        ['goal', goalLine()],
        [
            'list',
            S.offers.length
                ? `<div class="list">${S.offers.map(o => offerCard(o, sel.nego === o.id)).join('')}</div>`
                : empty('Le téléphone est calme. Un client appelle bientôt.'),
        ],
        [
            'fid',
            `${section('Vos clients')}<div class="card"><div class="bh-fid">${CLIENTS.map(c => {
                const ok = S.rep >= c.rep,
                    f = S.fid[c.id] || 0;
                return `<div class="${ok ? '' : 'off'}">${ok ? face(c.look) : `<div class="bh-face">${artImg('ui', 'lock')}</div>`}<b>${ok ? c.name : `rép. ${c.rep}`}</b>${ok ? bar(f / 100) + `<small>${f >= 30 ? EFFECTS[c.love].name : 'Goût à trouver'}</small>` : ''}</div>`;
            }).join('')}</div></div>`,
        ],
    ];
};
const viewCarte = () => {
    const S = b();
    return [
        ['pat', patrolLine()],
        [
            'gare',
            `<div class="card bh-draft"><div class="card-head"><div class="bh-bld">${artImg('building', 'station')}</div><div class="card-main"><div class="card-title">La Gare</div><div class="card-sub">${S.ctrl >= 100 ? 'Le quartier est à vous.' : `À vous à <b>${Math.floor(S.ctrl)} %</b>. Chaque livraison compte.`}</div>${bar(S.ctrl / 100)}</div></div><div class="metas">${chip(`${B.beuhClients().length} clients`, ['ui', 'bhTel'])}${chip(`${pochons(S.stats.sold)} vendu${S.stats.sold > 1 ? 's' : ''}`, ['ui', 'bhVerte'])}</div></div>`,
        ],
        ['port', card({ icon: ['ui', 'lock'], title: 'Le Port', sub: 'S’ouvrira dans une prochaine version.', locked: true })],
    ];
};

// ---------------- les affaires ----------------
function facadeCard(f) {
    const S = b(),
        x = S.facades[f.id];
    if (!x) {
        if (S.rep < f.rep)
            return card({ icon: f.icon, title: f.name, sub: `S’ouvre à la réputation ${f.rep}`, locked: true, side: ico(['ui', 'lock'], 'ico big') });
        const c = f.clean || f.cost,
            has = f.clean ? S.clean : S.cash;
        return card({
            icon: f.icon,
            title: f.name,
            sub: `${f.sub}. Blanchit ${fmt(f.rate)} par minute.`,
            side: btn(fmt(c), {
                act: 'bhFacade',
                data: { id: f.id },
                icon: f.clean ? SAFE : CASH,
                size: 'sm',
                kind: has >= c ? 'green' : '',
                disabled: has < c,
                title: `Acheter ${f.name}`,
            }),
        });
    }
    const out = Math.floor(x.out),
        room = B.facadeRoom(f.id);
    return `<div class="card"><div class="card-ico">${ico(f.icon)}</div><div class="card-main"><div class="card-title">${f.name}</div><div class="card-sub">${x.in > 0 ? `${fmt(x.in)} à blanchir · ${left('wash', f.id, (x.in / f.rate) * 60)}` : `À l’arrêt · ${fmt(f.rate)} par minute`}</div>${jauge('wash', f.id, x.in / f.cap)}<div class="row-btns">${btn(`Déposer${Math.min(room, S.cash) >= 1 ? ` ${fmt(Math.min(room, S.cash))}` : ''}`, { act: 'bhDeposit', data: { id: f.id }, size: 'sm', kind: 'green', icon: CASH, disabled: Math.min(room, S.cash) < 1 })}${btn(`Encaisser ${fmt(out)}`, { act: 'bhCollect', data: { id: f.id }, size: 'sm', kind: 'gold', icon: SAFE, disabled: out < 1 })}</div></div></div>`;
}
const viewFacades = () => {
    const S = b();
    return [
        ['goal', goalLine()],
        [
            'money',
            `<div class="card bh-draft"><div class="bh-money"><div>${ico(CASH, 'ico big')}<span><small>Liquide</small><b>${fmt(S.cash)}</b></span></div><i>›</i><div>${ico(SAFE, 'ico big')}<span><small>Argent propre</small><b>${fmt(S.clean)}</b></span></div></div><p class="card-sub">Une façade garde ${pct(WASH_CUT)}. L’argent propre paie les locaux et l’équipe.</p></div>`,
        ],
        ['list', `<div class="list">${Object.values(FACADES).map(facadeCard).join('')}</div>`],
    ];
};
const viewPression = () => {
    const S = b(),
        r = B.raidPlan(),
        n = Object.values(r.take).reduce((a, x) => a + x, 0),
        loss = [
            n ? pochons(n) : '',
            r.pots ? `${r.pots} plant${r.pots > 1 ? 's' : ''} mûr${r.pots > 1 ? 's' : ''}` : '',
            r.cash ? `${fmt(r.cash)} en liquide` : '',
        ].filter(Boolean);
    const word =
        S.heat < 25 ? 'personne ne vous regarde' : S.heat < 55 ? 'on vous a remarqué' : S.heat < 80 ? 'on parle de vous au poste' : 'la descente est proche';
    const c = B.bribeCost();
    return [
        [
            'head',
            `<div class="card bh-draft"><div class="card-head"><div class="card-ico">${ico(['ui', 'bhGyro'])}</div><div class="card-main"><div class="card-title">${Math.floor(S.heat)} % <small>${word}</small></div>${bar(S.heat / 100, 'red')}</div></div>${B.heatRates()
                .map(
                    ([t, x]) =>
                        `<div class="bh-rate"><span>${t}</span><b class="${x > 0 ? 'up' : ''}">${x > 0 ? '+' : '−'}${Math.abs(x).toFixed(1).replace('.', ',')} par minute</b></div>`,
                )
                .join('')}<div class="bh-rate"><span>Chaque livraison</span><b class="up">selon la quantité${S.patrol > 0 ? ', ×3' : ''}</b></div></div>`,
        ],
        ['pat', patrolLine()],
        [
            'bribe',
            card({
                icon: ['villager', 'h2h2637110b04'],
                title: 'Le brigadier Roussel',
                sub: S.bribeIn > 0 && !S.raid ? `Reparle dans ${left('bribe', 0, S.bribeIn)}` : `Oublie votre adresse : −${BEUH.briber.gain} % de pression`,
                side: btn(fmt(c), {
                    act: 'bhBribe',
                    icon: CASH,
                    size: 'sm',
                    kind: 'gold',
                    disabled: S.heat < 1 || S.cash < c || (S.bribeIn > 0 && !S.raid),
                    title: 'Payer le brigadier',
                }),
            }),
        ],
        [
            'loss',
            card({
                icon: ['ui', 'bhPorte'],
                title: 'En cas de descente',
                sub: loss.length ? `Vous perdriez ${loss.join(', ')}.` : 'Tout ce que vous avez est bien caché.',
                body: `<div class="card-sub">Les pots, le matériel, les recettes et l’argent propre ne risquent rien. ${fmt(beuhSafe(B.upLvl('coffre')))} en liquide tiennent dans le coffre.</div>`,
            }),
        ],
        ['go', btn('Agrandir les cachettes', { act: 'bhGo', data: { path: 'cave/planque' }, wide: true })],
    ];
};

// ---------------- l'équipe ----------------
const viewEquipe = () => {
    const S = b();
    const row = c => {
        const w = c.wage ? `${c.wage} en liquide par minute` : 'se paie sur ses ventes';
        const base = { icon: ['villager', c.look], title: `${c.name} <small>${c.job.toLowerCase()}</small>` };
        if (!B.crewHired(c.id)) {
            if (S.rep < c.rep) return card({ ...base, icon: ['ui', 'lock'], sub: `${c.text}. S’ouvre à la réputation ${c.rep}.`, locked: true });
            return card({
                ...base,
                sub: `${c.text}. ${c.wage ? w : ''}`,
                side: btn(fmt(c.clean), {
                    act: 'bhHire',
                    data: { id: c.id },
                    icon: SAFE,
                    size: 'sm',
                    kind: S.clean >= c.clean ? 'green' : '',
                    disabled: S.clean < c.clean,
                    title: `Embaucher ${c.name}`,
                }),
            });
        }
        const on = B.crewOn(c.id);
        const extra =
            c.id === 'titi'
                ? `<div class="card-sub">Garde ${pct(B.dealerCut())} · vous a rapporté <b>${fmt(S.dealer.got)}</b></div><div class="bh-bases">${
                      Object.keys(S.stock).length
                          ? Object.keys(S.stock)
                                .map(
                                    k =>
                                        `<button class="pick-chip${S.dealer.key === k ? ' on' : ''}" data-act="bhDealer" data-id="${k}">${ico(B.product(k).icon)}${esc(B.product(k).name)} ×${S.stock[k]}</button>`,
                                )
                                .join('')
                          : '<span class="card-sub">Rien à lui confier pour l’instant.</span>'
                  }</div>`
                : '';
        return card({
            ...base,
            sub: `${c.text}. ${c.wage ? w : ''}`,
            body: extra,
            side: btn(on ? 'Pause' : 'Au travail', { act: 'bhCrew', data: { id: c.id }, size: 'sm', kind: on ? '' : 'green' }),
        });
    };
    return [
        ['goal', goalLine()],
        ['list', `<div class="list">${Object.values(CREW).map(row).join('')}</div>`],
        ['money', `<p class="state-line">${ico(SAFE)} On embauche avec de l’argent propre : ${fmt(S.clean)} en caisse.</p>`],
    ];
};

export const VIEWS = {
    'cave/plants': viewPlants,
    'cave/sechoir': viewSechoir,
    'cave/planque': viewPlanque,
    'equipe/equipe': viewEquipe,
    'labo/mix': viewMix,
    'labo/carnet': viewCarnet,
    'quartier/clients': viewClients,
    'quartier/carte': viewCarte,
    'affaires/facades': viewFacades,
    'affaires/pression': viewPression,
};

// ce qui bouge chaque seconde : durées et jauges
export function liveLeft(kind, id) {
    const S = b();
    if (!S) return null;
    if (kind === 'raid') return S.raid;
    if (kind === 'patrol') return S.patrol;
    if (kind === 'bribe') return S.bribeIn;
    if (kind === 'mix') return S.mixing ? S.mixing.left : 0;
    if (kind === 'dry') return S.drying[id] ? S.drying[id].left : 0;
    if (kind === 'offer') return (B.offerOf(id) || { left: 0 }).left;
    if (kind === 'wash') return S.facades[id] ? (S.facades[id].in / FACADES[id].rate) * 60 : 0;
    return null;
}
export function liveBar(kind, id) {
    const S = b();
    if (!S) return 0;
    if (kind === 'pot') return S.pots[id] ? S.pots[id].p : 0;
    if (kind === 'dry') return S.drying[id] ? 1 - Math.max(0, S.drying[id].left) / BEUH.dryTime : 0;
    if (kind === 'mix') return S.mixing ? 1 - Math.max(0, S.mixing.left) / BEUH.mixTime : 0;
    if (kind === 'wash') return S.facades[id] ? S.facades[id].in / FACADES[id].cap : 0;
    return 0;
}
