// Le rucher : toutes les ruches de la ferme et des contrées sur un écran (Ruches), la reine de chaque rucher (Reine), et les miels (Miels).
// S'ouvre depuis une ruche vide du champ, la fiche de la ruche d'élevage ou la carte du rucher d'une contrée.
import { state, lvOk } from '../../core/state.js';
import { fmt, formatDuration, s } from '../../core/format.js';
import { HONEYS } from '../../data/honey.js';
import { ITEMS } from '../../data/items.js';
import { DECOS } from '../../data/farm.js';
import { RIVALS, VILLAGERS } from '../../data/village.js';
import { ANIMALS } from '../../data/animals.js';
import { REINES, REINE_LANDS, REINE_TRAITS, VOEUX, VOEU_TIERS } from '../../data/reines.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { artImg, ico } from '../icons.js';
import { emptyGo, bar, btn, card, chip, coins, costRow, empty, line, section, timer, toggle, navRow } from '../kit.js';
import { foldCard } from '../fold.js';
import { innerTabs } from '../innertabs.js';
import { confirmTap } from '../confirm.js';
import { filterChips, filterOf, page } from '../pager.js';
import { go, ui } from '../app.js';
import { closeAll, defineSheet } from '../sheets.js';
import { renameBtn } from './rename.js';

const deNom = n => (/^[aeiouyéèêàâîôûœh]/i.test(n) ? 'd’' : 'de ') + esc(n);
const honeyIco = k => ['item', k && k !== 'all' ? 'honey_' + k : 'honey'];
const genText = q => (q.gen > 1 ? `${q.gen}e génération` : '1re génération');
const traitIcos = q => `<span class="rn-icos">${q.tr.map(t => `<span title="${REINE_TRAITS[t].name}">${artImg('ui', 'rt_' + t)}</span>`).join('')}</span>`;
const traitNames = q => q.tr.map(t => REINE_TRAITS[t].name).join(', ');
const isRare = q => q.tr.some(t => REINE_TRAITS[t].r);
const traitLines = q => `<div class="rn-traits">${q.tr.map(t => line(['ui', 'rt_' + t], `<b>${REINE_TRAITS[t].name}</b>${REINE_TRAITS[t].r ? ` ${chip('Rare', null, 'rn-rare')}` : ''}<br>${REINE_TRAITS[t].text}`)).join('')}</div>`;

const lower = t => t.replace(/^./, c => c.toLowerCase());
const LAND_KEYS = Object.keys(REINE_LANDS);

// ---------------- les portes d'entrée ----------------
const CALL = { offer: 'Une reine à choisir', heir: 'Ses filles peuvent naître', ev: 'Un imprévu vous attend' };
const queenLine = q => `${esc(q.name)} · ${q.days >= REINES.days ? 'règne accompli' : `jour ${q.days} sur ${REINES.days}`}`;
// une ligne pour la carte d'un rucher ou la fiche de la ruche d'élevage
export function reineRow(land) {
    if (!G.reinesOpen() || !G.rucherHives(land)) return '';
    const q = G.reineOf(land),
        todo = G.reineTodo(land);
    return card({
        icon: q ? G.reineArt(q) : ['ui', 'celluleRoyale'],
        title: q ? esc(q.name) : 'Pas encore de reine',
        sub: todo ? CALL[todo] : `${traitNames(q)} · jour ${q.days} sur ${REINES.days}`,
        side: btn(q ? 'Voir' : 'Choisir', { act: 'open', data: { sheet: 'rucher', land, tab: 'reine' }, kind: todo ? 'gold' : '', size: 'sm' }),
        cls: 'rn-row',
    });
}

// ---------------- l'onglet Ruches ----------------
export const ripeText = (h, land) => {
    const r = G.ripeRank(h, land),
        next = G.ripeNext(h, land);
    if (!h.full) return '';
    if (!G.ripens(land)) return 'Pleine. Avec une reine Gourmande, le miel ne mûrit pas.';
    return next ? `${r ? 'Mûri jusqu’à l’argent. L’or' : 'Pleine. L’argent'} dans ${timer(next)}` : 'Mûri jusqu’à l’or.';
};
const potsRow = pots =>
    Object.keys(pots).length
        ? `<div class="rn-pots">${Object.entries(pots)
              .map(([k, n]) => `<span title="${G.honeyName(k)}">${artImg(...honeyIco(k))}<b>${n}</b></span>`)
              .join('')}</div>`
        : '';
const resting = land => (land === 'farm' ? !!state.settings.hiveRest : !!G.apiaryOf(land).rest);
// les ruches d'élevage : une phrase
function penLine() {
    const l = G.penHiveList();
    if (!l.length) return '';
    const wax = G.penWax(),
        hungry = l.filter(a => a.adult !== false && !a.rest && !(a.food > 0) && !(a.stack > 0)).length;
    return `${l.length} ruche${s(l.length)} d’élevage${wax ? ` · ${wax} cire${s(wax)} prête${s(wax)}` : hungry ? ` · ${hungry} à nourrir` : ''}`;
}
// l'état d'un rucher en une phrase : ce qui bloque, ce qui mûrit, ou ce qui se prépare
function farmState() {
    const l = G.fieldHiveList();
    if (!l.length) return '';
    if (resting('farm')) return 'Au repos : pas de miel.';
    const full = l.filter(({ p }) => p.full),
        bare = l.filter(({ i }) => !G.honeyRate(i)).length;
    if (full.length === l.length) {
        const slow = full.map(({ p }) => p).sort((a, b) => b.full - a.full)[0];
        return ripeText(slow, 'farm') || 'Les ruches sont pleines.';
    }
    if (bare) return bare === l.length ? 'Plantez des cultures ou un parterre autour des ruches.' : `${bare} ruche${s(bare)} sans fleurs autour.`;
    return `${l.length} ruche${s(l.length)} au travail${full.length ? `, ${full.length} pleine${s(full.length)}` : ''}.`;
}
function landState(land) {
    const r = G.apiaryOf(land),
        idle = G.apiaryIdle(land),
        cap = G.apiaryCap(land);
    if (r.rest) return 'Au repos : pas de miel.';
    if (r.honey >= cap) return ripeText(r, land) || 'Les ruches sont pleines.';
    if (idle) return `${idle}.`;
    return `${G.apiaryForecast(land)}. Pleines dans ${formatDuration((cap - r.honey) / G.apiaryRate(land))}.`;
}
function rucherCard(land) {
    const farm = land === 'farm',
        q = G.reineOf(land),
        todo = G.reineTodo(land);
    const pots = G.rucherPots(land),
        n = G.potsSum(pots),
        ready = G.rucherReady(land);
    const cap = farm ? G.fieldHiveList().length * G.hiveCap() : G.apiaryCap(land);
    const text = farm ? [farmState(), penLine()].filter(Boolean).join('<br>') : landState(land);
    const queen = G.reinesOpen() ? btn({ offer: 'Choisir une reine', heir: 'Ses filles', ev: 'Un imprévu' }[todo] || 'Sa reine', { act: 'rucherReine', data: { land }, kind: todo ? 'gold' : '', size: 'sm' }) : '';
    return card({
        icon: q ? G.reineArt(q) : REINE_LANDS[land].icon,
        title: `${REINE_LANDS[land].name}${cap ? `<small class="rn-count">${fmt(n)} / ${fmt(cap)} pots</small>` : ''}`,
        sub: `${q ? `${queenLine(q)}<br>` : ''}${text}`,
        body: `${cap ? bar(n / cap, 'thin') : ''}<div class="rn-foot">${potsRow(pots)}<div class="actions wrap">${queen}${btn(`Récolter${ready ? ` (${fmt(ready)})` : ''}`, { act: 'rucherHarvest', data: { land }, kind: ready ? 'green' : '', size: 'sm', disabled: !ready })}</div></div>`,
        cls: 'rn-hive',
    });
}
// les filles offertes aux fermes voisines : une carte, avec l'heure du prochain pot
function friendsCard() {
    const l = RIVALS.map((r, k) => ({ r, k, g: G.givenTo(k) })).filter(x => x.g),
        n = G.friendPots();
    if (!l.length || !G.reinesOpen()) return '';
    const row = ({ r, k, g }) => {
        const got = G.friendPotsOf(k),
            next = G.friendNext(k);
        return `<div class="rn-friend"><i class="avatar xs">${artImg('villager', r.avatar)}</i><span><b>${esc(g.name)}</b> chez ${r.owner}<small>${got ? `${got} pot${s(got)} pour vous` : ''}${got && next ? ', ' : ''}${next ? `${got ? 'un autre' : 'Un pot'} dans ${timer(next)}` : ''}</small></span>${ico(honeyIco(g.kind))}</div>`;
    };
    return card({
        icon: ['ui', 'ruchette'],
        title: 'Chez les voisins',
        sub: 'Vos reines offertes vous envoient leur miel.',
        body: `<div class="rn-friends">${l.map(row).join('')}</div><div class="rn-foot"><div class="actions">${btn(`Récolter${n ? ` (${n})` : ''}`, { act: 'rucherHarvest', data: { land: 'voisins' }, kind: n ? 'green' : '', size: 'sm', disabled: !n })}</div></div>`,
        cls: 'rn-hive',
    });
}
// la ruche qu'on vient de toucher : ce qu'elle prépare
function hiveLine(i) {
    const p = i === undefined ? null : state.grid[i];
    if (!p || p.deco !== 'hive') return '';
    const rate = G.honeyRate(i) * G.speedMult() * G.reineSpeed('farm');
    const t = state.settings.hiveRest
        ? 'Cette ruche est au repos : pas de miel.'
        : rate
          ? `<b>La ruche touchée</b><br>${G.honeyForecast(G.hiveHoney(i, G.neighbors(i)))}. Prochain pot dans ${formatDuration((1 - ((p.honey || 0) % 1)) / rate)}.`
          : 'Cette ruche a besoin de fleurs : plantez des cultures ou un parterre autour d’elle.';
    return line(['ui', 'hive'], t);
}
// tout ce qui agrandit les ruchers, au même endroit
function growRows() {
    const rows = [];
    const H = DECOS.hive,
        B = ANIMALS.bees,
        own = state.decorInv.hive || 0,
        rich = c => state.money >= c;
    if (lvOk(H))
        rows.push(
            card({
                icon: ['ui', 'hive'],
                title: 'Ruche du champ',
                sub: own ? `${own} à poser : dans un coin de parcelle, la culture pousse toujours` : 'Du miel, et des voisines qui poussent 15 % plus vite',
                side: own ? btn('Poser', { act: 'rucherPlace', kind: 'gold', size: 'sm' }) : btn(coins(H.cost), { act: 'buy', data: { type: 'placedeco', id: 'hive', qty: 1 }, kind: 'green', size: 'sm', disabled: !rich(H.cost) }),
            }),
        );
    if (lvOk(B)) rows.push(card({ icon: ['animal', 'bees'], title: 'Ruche d’élevage', sub: 'De la cire et un peu de miel, dans vos prés', side: btn('Au magasin', { act: 'go', data: { path: 'market/shop#animals' }, size: 'sm' }) }));
    for (const land of LAND_KEYS.slice(1)) {
        const next = G.apiaryOpen(land) && G.apiaryNext(land);
        if (!next) continue;
        const n = G.apiaryHives(land);
        rows.push(
            card({
                icon: REINE_LANDS[land].icon,
                title: `${REINE_LANDS[land].name} : ${n ? `${n + 1}e` : 'première'} ruche`,
                sub: costRow(G.costParts(next)),
                side: btn('Poser', { act: 'buyHive', data: { land }, kind: G.hasCost(next) ? 'green' : '', size: 'sm', disabled: !G.hasCost(next) }),
            }),
        );
    }
    return rows;
}
function setRows(lands) {
    const out = [];
    if (G.reinesOpen())
        out.push(toggle('Laisser mûrir jusqu’à l’or', state.reines.milo, 'miloRipe', {}, `« Tout récolter »${state.team && state.team.milo && state.team.milo.lvl ? ' et Milo attendent' : ' attend'} : une ruche pleine donne des pots d’argent après 2 h, d’or après 8 h`));
    for (const land of lands) {
        if (land !== 'farm') out.push(toggle(`${REINE_LANDS[land].name} au repos`, resting(land), 'hiveRest', { land }, 'Les abeilles ne font plus de miel'));
        else {
            if (G.fieldHiveList().length) out.push(toggle('Ruches du champ au repos', resting(land), 'setting', { key: 'hiveRest' }, 'Les abeilles ne font plus de miel'));
            for (const a of G.penHiveList()) out.push(toggle(`${esc(a.name)} au repos`, a.rest, 'beeRest', { uid: a.uid }, 'Ruche d’élevage : ni cire ni miel'));
        }
    }
    return out;
}
function ruchesTab(o) {
    const lands = LAND_KEYS.filter(l => G.rucherHives(l) > 0),
        n = G.ruchersReady(),
        grow = growRows(),
        set = setRows(lands);
    const wait = lands.reduce((a, l) => a + G.rucherReady(l) - G.rucherReady(l, true), 0);
    return [
        ['hive', hiveLine(o.hive)],
        ['all', lands.length ? `<div class="rn-all">${btn(n ? `Tout récolter (${fmt(n)})` : 'Tout récolter', { act: 'rucherAll', kind: n ? 'green' : '', wide: true, icon: ['item', 'honey'], disabled: !n })}${wait ? `<p class="card-sub center">${fmt(wait)} mûrissent encore, jusqu’à l’or.</p>` : ''}</div>` : emptyGo('Posez votre première ruche au champ : les abeilles butinent ce qui pousse autour et en font du miel.', 'Voir les décorations', 'market/shop#decos')],
        ...lands.map(l => ['r-' + l, rucherCard(l)]),
        ['voisins', friendsCard()],
        ['grow', grow.length ? (lands.length ? foldCard('rucherGrow', ['ui', 'upgrade'], 'Ajouter des ruches', `${grow.length} possible${s(grow.length)}`, grow.join('')) : grow.join('')) : ''],
        ['set', set.length ? foldCard('rucherSet', ['ui', 'gear'], 'Repos et miel mûr', G.reinesOpen() && state.reines.milo ? 'mûrit jusqu’à l’or' : '', set.join('')) : ''],
    ];
}

// ---------------- l'onglet Reine ----------------
function landOf() {
    const l = G.ruchers();
    if (!l.includes(ui.sel.rucher)) ui.sel.rucher = l.find(x => G.reineTodo(x)) || l[0];
    return ui.sel.rucher;
}
function landPick(cur) {
    const l = G.ruchers();
    if (l.length < 2) return '';
    return `<div class="rn-lands">${l
        .map(x => {
            const q = G.reineOf(x);
            return `<button class="pick-cell${x === cur ? ' on' : ''}" data-act="rucherLand" data-land="${x}" aria-pressed="${x === cur}"><span class="pc-art">${artImg('ui', q ? G.reineArt(q)[1] : 'celluleRoyale')}</span><small>${REINE_LANDS[x].name.replace('Les Terres d’Asie', 'L’Asie').replace('Le Grand Nord', 'Le Nord')}</small>${G.reineTodo(x) ? '<span class="dot soft" aria-label="à faire"></span>' : ''}</button>`;
        })
        .join('')}</div>`;
}

// une reine à couronner : ses traits en entier, et le bouton
const candidate = (q, side) =>
    `<div class="card rn-cand${isRare(q) ? ' rare' : ''}"><div class="rn-cand-head"><span class="rn-cand-art">${artImg('ui', G.reineArt(q)[1])}</span><div class="card-main"><div class="card-title">${esc(q.name)}</div><div class="card-sub">${genText(q)}</div></div>${side}</div>${traitLines(q)}</div>`;
const crownBtn = (q, land) => btn('Couronner', { act: 'reineCrown', data: { land, id: q.id }, kind: 'green', size: 'sm' });

const nucsPick = land => (state.reines.nucs.length ? section('Ou une reine de vos ruchettes') + state.reines.nucs.map(q => candidate(q, crownBtn(q, land))).join('') : '');
const offerHtml = land => `<p class="card-sub center">Une seule reine par rucher. Son caractère vaudra pour toutes vos ruches ${REINE_LANDS[land].at}.</p>${(G.reineOffer(land) || []).map(q => candidate(q, crownBtn(q, land))).join('')}${nucsPick(land)}`;

const voeuIco = w => (w.kind ? honeyIco(w.kind) : { gift: ['ui', 'heart'], deliver: ['ui', 'scroll'], full: ['ui', 'hive'], silver: ['ui', 'mielMur'], gold: ['ui', 'mielMur'] }[VOEUX[w.id].ev] || ['item', 'honey']);
const voeuRow = w => {
    const done = G.voeuDone(w);
    return `<div class="rn-wish${done ? ' done' : ''}">${ico(voeuIco(w))}<div class="card-main"><b>${G.voeuText(w)}</b><small>${done ? 'Exaucé' : VOEU_TIERS[G.voeuTier(w)].name} : ${lower(G.voeuGain(w))}</small>${done ? '' : `<div class="rn-prog">${bar(w.got / w.n, 'thin')}<b>${fmt(w.got)} / ${fmt(w.n)}</b></div>`}</div>${done ? ico(['ui', 'check']) : ''}</div>`;
};
const voeuxHtml = q => (q.voeux.length ? `${section('Ses vœux')}<div class="card rn-wishes">${q.voeux.map(voeuRow).join('')}</div>` : '');

// la succession : un bouton suffit ; le père se choisit si l'on veut
function heirHtml(q, land) {
    const R = state.reines,
        b = R.birth[land];
    const free = REINES.nucs - R.nucs.length;
    if (b)
        return `<p class="card-sub center">Couronnez une fille de ${esc(q.name)}. ${free ? `Ses sœurs prendront vos ruchettes libres (${free}), et pourront régner plus tard.` : 'Vos ruchettes sont prises : ses sœurs s’envoleront.'}</p>${b.list.map(x => candidate(x, crownBtn(x, land))).join('')}${nucsPick(land)}`;
    const sel = (ui.sel.reineHeir ||= {});
    const fathers = G.reineFathers(land);
    if (!fathers.includes(sel.father)) sel.father = 'wild';
    if (!q.tr.includes(sel.keep)) sel.keep = q.tr.find(t => REINE_TRAITS[t].r) || q.tr[0];
    const cell = (id, on, pic, name, sub) => `<button class="pick-cell${on ? ' on' : ''}" data-act="reineFather" data-id="${id}" aria-pressed="${on}"><span class="pc-art">${artImg(...pic)}</span><b>${name}</b><small>${sub}</small></button>`;
    const pick = `<p class="card-sub">Chaque fille reçoit un trait de sa mère et un trait venu du père.</p><div class="pick-grid rn-fathers">${fathers
        .map(f => {
            const d = f === 'wild' ? null : G.reineOf(f);
            return d ? cell(f, sel.father === f, G.reineArt(d), REINE_LANDS[f].name, traitNames(d)) : cell(f, sel.father === f, ['item', 'sunflower'], 'La nature', 'Un trait au hasard, plus souvent rare');
        })
        .join('')}</div>`;
    return `${G.reineKeeps(q) ? `<p class="card-sub">Son vœu audacieux est exaucé. Le trait transmis à toutes ses filles :</p><div class="chips-row wrap">${q.tr.map(t => `<button class="pick-chip${sel.keep === t ? ' on' : ''}" data-act="reineKeep" data-id="${t}">${ico(['ui', 'rt_' + t])}<span>${REINE_TRAITS[t].name}</span></button>`).join('')}</div>` : ''}
        <div class="rn-gap">${btn(`Faire naître ses filles (${G.reineDaughters(q)})`, { act: 'reineBirth', data: { land }, kind: 'green', wide: true, icon: ['ui', 'celluleRoyale'] })}</div>
        ${fathers.length > 1 ? foldCard('reineDad', ['ui', 'rt_lignee'], 'Choisir le père', sel.father === 'wild' ? 'la nature' : REINE_LANDS[sel.father].name.toLowerCase(), pick) : ''}`;
}
function swapHtml(q, land) {
    const l = G.reineSwapsOf(land);
    if (G.ruchers().length < 2 || state.reines.birth[land]) return '';
    const body = q.swapped
        ? '<p class="card-sub">Elle a déjà changé de rucher pendant ce règne.</p>'
        : l.length
          ? `<p class="card-sub">Une seule fois par règne pour chaque reine. Les vœux pas encore exaucés sont tirés de nouveau.</p>${l
                .map(x =>
                    card({
                        icon: G.reineArt(G.reineOf(x)),
                        title: `${esc(G.reineOf(x).name)}, ${REINE_LANDS[x].at}`,
                        sub: traitNames(G.reineOf(x)),
                        side: btn('Échanger', { act: 'reineSwap', data: { land, b: x }, size: 'sm' }),
                    }),
                )
                .join('')}`
          : '<p class="card-sub">Aucune autre reine ne peut changer de rucher pour l’instant.</p>';
    return foldCard('reineSwap', ['ui', 'hive'], 'Changer de rucher', q.swapped ? 'déjà fait' : l.length ? 'une fois par règne' : '', body);
}


const treeRow = (q, now) => {
    const best = q.best || (q.kinds && G.bestHoney(q));
    return `<div class="rn-node${now ? ' now' : ''}"><span class="rn-node-art">${artImg('ui', G.reineArt(q)[1])}</span><div class="card-main"><div class="card-title">${esc(q.name)}</div><div class="card-sub">${now ? `Règne ${REINE_LANDS[now].at}` : `${REINE_LANDS[q.land].name}`} · ${fmt(q.n)} pot${s(q.n)}</div>${best ? `<div class="card-sub">Meilleur miel : ${HONEYS[best].name.replace(/^Miel (de la |des |du |de |d’)?/, '')}</div>` : ''}${q.wishes ? `<div class="card-sub">${q.wishes} vœu${q.wishes > 1 ? 'x' : ''} exaucé${s(q.wishes)}</div>` : ''}${q.dad && G.reineById(q.dad) ? `<div class="card-sub">Son père vient du rucher ${deNom(G.reineById(q.dad).name)}</div>` : ''}</div>${traitIcos(q)}</div>`;
};
function treeHtml(land) {
    const R = state.reines,
        chain = [];
    for (let q = G.reineOf(land); q && !chain.includes(q); q = q.mom ? G.reineById(q.mom) : null) chain.push(q);
    const old = R.tree.filter(q => q.land === land && !chain.includes(q)).reverse();
    if (chain.length < 2 && !old.length) return '';
    const l = chain.slice(1);
    const pg = page('reineTree-' + land, l, 6, { foot: true }),
        po = page('reineOld-' + land, old, 6, { foot: true });
    const n = l.length + old.length;
    return foldCard(
        'reineTree',
        ['ui', 'rt_lignee'],
        'Sa lignée',
        `${n} reine${s(n)} avant elle`,
        `${l.length ? `${pg.top}<div class="rn-tree">${pg.items.map(q => treeRow(q)).join('')}</div>${pg.more}` : ''}${old.length ? `${l.length ? section('D’autres familles') : ''}${po.top}<div class="rn-tree flat">${po.items.map(q => treeRow(q)).join('')}</div>${po.more}` : ''}`,
    );
}
function nucsHtml() {
    const R = state.reines;
    if (!R.nucs.length) return '';
    return foldCard(
        'reineNucs',
        ['ui', 'ruchette'],
        'Vos ruchettes',
        `${R.nucs.length} sur ${REINES.nucs}`,
        `<p class="card-sub">Ces reines attendent une succession, ou un rucher sans reine.${G.givenOpen() ? ' Offerte à une ferme voisine, une reine vous envoie un pot de miel toutes les 12 h.' : ''}</p>${R.nucs.map(nucCard).join('')}`,
    );
}
function nucCard(q) {
    const on = G.givenOpen() && ui.sel.reineGive === q.id;
    const farms = on
        ? `<div class="pick-grid rn-farms two">${RIVALS.map((r, k) => {
              const g = G.givenTo(k);
              return `<button class="pick-cell" data-act="reineGive" data-id="${q.id}" data-k="${k}"><span class="pc-art">${artImg('villager', r.avatar)}</span><b>${r.owner}</b><small>${g ? `remplace ${esc(g.name)}` : 'pas de reine'}</small></button>`;
          }).join('')}</div><p class="card-sub center">${isRare(q) ? 'Avec un trait rare, ses pots seront en or.' : 'Ses pots seront en argent.'} Une reine par ferme.</p>`
        : '';
    const give = G.givenOpen() ? btn(on ? 'Fermer' : 'Offrir', { act: 'reineGivePick', data: { id: q.id }, size: 'sm' }) : '';
    return card({
        icon: G.reineArt(q),
        title: esc(q.name),
        sub: traitNames(q),
        body: `<div class="rn-foot"><div class="actions wrap">${btn('Laisser partir', { act: 'reineFree', data: { id: q.id }, kind: 'ghost', size: 'sm' })}${give}</div></div>${farms ? `<div class="rn-under">${farms}</div>` : ''}`,
        cls: 'rn-hive',
    });
}
// l'imprévu du règne : deux réponses, et rien à perdre
function evHtml(land) {
    const v = G.imprevuView(land);
    if (!v) return '';
    return `<div class="card rn-ev"><div class="rn-ev-head"><span class="rn-cand-art">${artImg('ui', 'rv_' + v.id)}</span><div class="card-main"><div class="card-title">${v.title}</div><div class="card-sub">${esc(v.text)}</div></div></div>${v.does
        .map((d, k) => `<div class="rn-ev-do">${btn(d.label, { act: 'reineEv', data: { land, k }, kind: d.why ? '' : 'green', disabled: !!d.why })}<small>${esc(d.why || d.gain)}</small></div>`)
        .join('')}</div>`;
}
function reineTab() {
    if (!G.ruchers().length) return [['none', emptyGo('Une reine s’installera avec votre première ruche.', 'Voir les ruches', 'sheet:rucher')]];
    const land = landOf(),
        q = G.reineOf(land),
        out = [['lands', landPick(land)]];
    if (!q) return [...out, ['offer', offerHtml(land)]];
    if (state.reines.birth[land]) return [...out, ['heir', heirHtml(q, land)]];
    const end = q.days >= REINES.days;
    out.push([
        'reine',
        `<div class="rn-head"><span class="rn-head-art">${artImg('ui', G.reineArt(q)[1])}</span><div class="card-main"><div class="rn-name"><b>${esc(q.name)}</b>${renameBtn('reine', q.id, 'Renommer la reine')}</div><div class="card-sub">${REINE_LANDS[land].name} · ${genText(q)} · ${fmt(q.n)} pot${s(q.n)}</div>${bar(q.days / REINES.days)}<div class="card-sub">${end ? 'Son règne est accompli. Elle reste jusqu’à ce que sa fille la remplace.' : `Jour ${q.days} sur ${REINES.days} : récoltez ici une fois par jour`}</div></div></div>`,
    ]);
    out.push(['ev', evHtml(land)]);
    out.push(['heir', end ? heirHtml(q, land) : ''], ['traits', `${section('Son caractère')}${traitLines(q)}`], ['voeu', voeuxHtml(q)]);
    out.push(['nucs', nucsHtml()], ['tree', treeHtml(land)], ['swap', swapHtml(q, land)]);
    return out;
}

// ---------------- l'onglet Miels ----------------
function mielRow([k, h]) {
    const n = (state.stats.honeyKinds || {})[k],
        flower = ITEMS[h.flower],
        tree = flower.type === 'tree',
        name = G.flowerName(h.flower),
        what = tree ? esc(name) : `parcelles ${deNom(name)}`;
    const how = h.land
        ? `4 ${what} ${REINE_LANDS[h.land].at}`
        : tree
          ? `4 ${what} au verger, au printemps, avec une ruche d’élevage`
          : `4 ${what} autour d’une ruche`;
    const open = lvOk(flower) && (!h.land || G.apiaryOpen(h.land));
    return card({
        icon: ['item', 'honey_' + k],
        title: `${esc(h.name)}${n ? `<small class="rn-count">${fmt(n)} pot${s(n)}</small>` : ''}`,
        sub: `${how}<br>Vaut ${String(h.mult).replace('.', ',')} fois le miel ordinaire`,
        side: open ? btn(tree ? 'Y aller' : 'Semer', { act: 'produce', data: { id: h.flower }, size: 'sm' }) : `<span class="card-sub">${lvOk(flower) ? 'rucher fermé' : `niv. ${flower.reqLvl}`}</span>`,
        cls: `rn-miel${n ? '' : ' unseen'}`,
    });
}
// les pots des reines qui ont fini leur règne : à garder, à offrir ou à vendre
function potsHtml() {
    if (!G.reinesOpen()) return '';
    const all = G.reinePots().slice().reverse();
    if (!all.length) return '';
    const pg = page('reinePots', all, 6, { foot: true });
    return foldCard(
        'reinePots',
        ['ui', 'reinePot_' + (all[0].best || 'all')],
        'Les pots de vos reines',
        `${all.length} pot${s(all.length)}`,
        `<p class="card-sub">Chaque règne accompli laisse un pot à son nom. Gardez-le en souvenir, offrez-le ou vendez-le.</p>${pg.top}${pg.items.map(potCard).join('')}${pg.more}`,
    );
}
function potCard(p) {
    const on = ui.sel.reinePot === p.id;
    const pg = on && page('reinePotTo', G.potFriends(), 9, { foot: true });
    const who = on
        ? `<div class="rn-under"><p class="card-sub center">À qui l’offrir ? ${G.potPts(p)} points d’amitié.</p>${pg.top}<div class="pick-grid rn-farms">${pg.items
              .map(v => `<button class="pick-cell" data-act="reinePotGift" data-id="${p.id}" data-vid="${v}"><span class="pc-art">${artImg('villager', v)}</span><b>${VILLAGERS[v].name}</b><small>${G.heartsOf(v)} cœur${s(G.heartsOf(v))}</small></button>`)
              .join('')}</div>${pg.more}</div>`
        : '';
    return card({
        icon: ['ui', 'reinePot_' + (p.best || 'all')],
        title: esc(p.name),
        sub: `${p.best ? HONEYS[p.best].name : 'Miel toutes fleurs'} · ${genText(p)}${p.w ? `<br>${p.w} vœu${p.w > 1 ? 'x' : ''} exaucé${s(p.w)}` : ''}`,
        body: `<div class="rn-foot"><div class="actions wrap">${btn(on ? 'Fermer' : 'Offrir', { act: 'reinePotPick', data: { id: p.id }, size: 'sm' })}${btn(`Vendre ${coins(G.potPrice(p))}`, { act: 'reinePotSell', data: { id: p.id }, kind: 'green', size: 'sm' })}</div></div>${who}`,
        cls: 'rn-hive',
    });
}
function mielsTab() {
    const got = state.stats.honeyKinds || {},
        all = Object.entries(HONEYS),
        n = all.filter(([k]) => got[k]).length;
    const F = [
        ['all', 'Tous', all.length],
        ['todo', 'À trouver', all.length - n],
        ['got', 'Trouvés', n],
    ];
    const f = filterOf('miels', F);
    const list = all.filter(([k]) => f === 'all' || !!got[k] === (f === 'got'));
    const pg = page('miels', list, 10, { foot: true });
    return [
        ['head', `<p class="card-sub center">Une fleur donne son nom au miel dès quatre parcelles ou arbres, si elle fait la moitié de ce qui fleurit autour des ruches. ${n < all.length ? `Encore ${all.length - n} à trouver.` : 'Vous les avez tous trouvés.'}</p>${filterChips('miels', F, f)}`],
        ['pots', potsHtml()],
        ['list', `${pg.top}${pg.items.map(mielRow).join('')}${pg.more}`],
        ['use', navRow('À quoi sert le miel', 'open', { sheet: 'item', id: 'honey' }, ['item', 'honey'], '›', 'Ses recettes, son prix et votre stock')],
    ];
}

defineSheet('rucher', {
    cls: 'rucher-sheet',
    title: () => `${ico(['ui', 'hive'])}Le rucher`,
    open(o) {
        if (o.land) ui.sel.rucher = o.land;
        ui.sel['it:rucher'] = o.tab || 'ruches';
    },
    render(o) {
        if (!G.rucherOpen()) return empty(`La première ruche se pose au niveau ${DECOS.hive.reqLvl}.`);
        G.ensureReines();
        const todo = G.reinesOpen() && G.ruchers().some(l => G.reineTodo(l));
        const T = innerTabs('rucher', [
            ['ruches', 'Ruches', ['ui', 'hive']],
            ...(G.reinesOpen() ? [['reine', 'Reines', ['ui', 'reine_travailleuse'], todo ? '<span class="dot soft" aria-label="à faire"></span>' : 0]] : []),
            ['miels', 'Miels', ['item', 'honey_lavender']],
        ]);
        return [['tabs', T.html], ...(T.cur === 'miels' ? mielsTab() : T.cur === 'reine' ? reineTab() : ruchesTab(o))];
    },
});

export function setupRucher() {
    const top = el => {
        const b = el.closest('.sheet-body');
        if (b) b.scrollTop = 0;
    };
    const topIf = (el, ok) => {
        if (ok) top(el);
        return ok;
    };
    actions({
        rucherLand: (el, d) => (ui.sel.rucher = d.land),
        rucherReine: (el, d) => {
            ui.sel.rucher = d.land;
            ui.sel['it:rucher'] = 'reine';
            top(el);
        },
        rucherHarvest: (el, d) => G.harvestRuchers([d.land], el),
        rucherAll: el => G.harvestRuchers([...LAND_KEYS, 'voisins'], el, true),
        rucherPlace: () => {
            closeAll();
            go('farm/field');
            G.selectTool('deco:hive');
        },
        reineCrown: (el, d) => topIf(el, G.crownReine(d.land, d.id, el)),
        reineFather: (el, d) => ((ui.sel.reineHeir ||= {}).father = d.id),
        reineKeep: (el, d) => ((ui.sel.reineHeir ||= {}).keep = d.id),
        reineBirth: (el, d) => topIf(el, G.birthReines(d.land, ui.sel.reineHeir.father, ui.sel.reineHeir.keep, el)),
        reineFree: (el, d) => confirmTap('reineFree' + d.id, el, 'Touchez encore') && G.freeNuc(d.id),
        reineSwap: (el, d) => topIf(el, G.swapReines(d.land, d.b, el)),
        reineEv: (el, d) => G.answerImprevu(d.land, +d.k, el),
        reineGivePick: (el, d) => (ui.sel.reineGive = ui.sel.reineGive === +d.id ? null : +d.id),
        reineGive: (el, d) => {
            const old = G.givenTo(+d.k);
            return (!old || confirmTap('reineGive' + d.id + d.k, el, `Remplacer ${esc(old.name)} ?`)) && G.giveReine(d.id, +d.k, el);
        },
        reinePotPick: (el, d) => (ui.sel.reinePot = ui.sel.reinePot === +d.id ? null : +d.id),
        reinePotGift: (el, d) => G.giftPot(d.id, d.vid, el),
        reinePotSell: (el, d) => confirmTap('reinePot' + d.id, el, 'Vendre ce pot ?') && G.sellPot(d.id, el),
        miloRipe: () => G.toggleMiloRipe(),
    });
}
