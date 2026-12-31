// 1.123 : l'onglet Village › Famille : faire la cour, la noce, le conjoint et le foyer.
import { state } from '../../core/state.js';
import { fmt, qtyName } from '../../core/format.js';
import { VILLAGERS } from '../../data/village.js';
import { ITEMS } from '../../data/items.js';
import { LOVES } from '../../data/friends.js';
import { FAMILY, DATES, FOYER, KIDS, TASKS, KID_WED, KID_METIER, MEAL, FEAST, FAMILY_MILESTONES } from '../../data/family.js';
import { METIERS } from '../../data/metiers.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { renameBtn } from '../sheets/rename.js';
import * as G from '../../systems/index.js';
import { actions, blocks, esc } from '../dom.js';
import { ico, art } from '../icons.js';
import { gardenBg, houseSvg, ROOMS, HOUSE_W, HOUSE_H } from '../../art/foyer.js';
import { btn, bar, timer, hearts, costRow, section, hint, empty, dot } from '../kit.js';
import { foldCard } from '../fold.js';
import { innerTabs } from '../innertabs.js';
import { defineView, ui } from '../app.js';

const COIN = () => ico(['ui', 'coin']);
const roses = n =>
    `<span class="fm-roses">${Array.from({ length: FAMILY.roses }, (_, k) => `<i class="ico${k < n ? '' : ' off'}">${art('ui', 'fmRose')}</i>`).join('')}</span>`;
const portrait = (vid, cls = '') => `<span class="avatar ${cls}">${art('villager', vid)}</span>`;
const need = obj =>
    Object.entries(obj)
        .map(([id, n]) => `<span class="${(state.inventory[id] || 0) >= n ? 'ok' : 'short'}">${ico(['item', id])}${n}</span>`)
        .join('');

// ---------------- 1.266 : la maison en coupe ----------------
// chaque pièce s'ouvre d'un appui ; chacun est là où on l'attend : le bébé dans sa chambre, l'enfant à la salle de jeux…
const pos = (x, y, w, h) => `left:${((x / HOUSE_W) * 100).toFixed(2)}%;top:${((y / HOUSE_H) * 100).toFixed(2)}%;width:${((w / HOUSE_W) * 100).toFixed(2)}%${h ? `;height:${((h / HOUSE_H) * 100).toFixed(2)}%` : ''}`;
const firstRoom = ids => ids.find(id => G.roomLvl(id) > 0);
function houseScene() {
    const F = G.ensureFamily();
    const levels = Object.fromEntries(FOYER.map(r => [r.id, G.roomLvl(r.id)]));
    const rooms = FOYER.map(r => {
        const b = ROOMS[r.id];
        const l = levels[r.id];
        const can = G.roomCan(r.id);
        const mark = !l ? `<span class="cm-bub plus${can ? ' can' : ''}">+</span>` : G.roomNext(r.id) && can ? '<span class="fh-up" aria-hidden="true"></span>' : '';
        return `<button class="fh-room" style="${pos(b.x, b.y, b.w, b.h)}" data-act="open" data-sheet="famRoom" data-id="${r.id}" aria-label="${r.name}${l ? '' : ', à construire'}">${mark}</button>`;
    }).join('');
    // qui est où
    const seats = {};
    const put = (where, html) => (seats[where] = seats[where] || []).push(html);
    const who = (pic, name, bub, act, data = '') => `data-act="${act}"${data} aria-label="${esc(name)}"><span class="cm-av">${art('villager', pic)}</span>${bub}`;
    const home = firstRoom(['salon', 'kitchen', 'bedroom']) || 'garden';
    put(home, who(G.meLook(), 'Vous', '', 'open', ' data-sheet="famTree"'));
    if (F.spouse) {
        const b = G.basketLeft() === 0 ? ico(['ui', 'basket']) : G.wordLeft() === 0 && G.affection() < FAMILY.aff.max - 10 ? ico(['ui', 'heart']) : '';
        put(home, who(G.artId(F.spouse), G.vName(F.spouse), b ? `<span class="cm-bub ready">${b}</span>` : '', b && G.basketLeft() === 0 ? 'fmBasket' : b ? 'fmWord' : 'open', b ? '' : ' data-sheet="famTree"'));
    }
    for (const k of F.kids) {
        const st = G.stageOf(k);
        const where = [firstRoom(['nursery']), firstRoom(['playroom', 'kidsroom']), firstRoom(['study', 'kidsroom'])][st] || 'garden';
        const n = G.kidReady(k);
        put(where, who(kidPic(k), k.name, n ? `<span class="cm-bub ready">${G.bdayToday(k) ? ico(['ui', 'cake']) : G.askOf(k) ? '?' : G.findReady(k) ? ico(['ui', 'basket']) : ico(['ui', 'heart'])}</span>` : '', 'fmKidGo', ` data-id="${k.id}"`));
    }
    const people = Object.entries(seats)
        .map(([where, list]) => {
            const b = where === 'garden' ? { x: 270, y: 200, w: 84, h: 62 } : ROOMS[where];
            const S = 28;
            // dans le salon, on se tient devant le canapé ; ailleurs, au milieu de la pièce
            const mid = where === 'salon' ? b.x + 60 : b.x + b.w / 2;
            return list.map((h, i) => `<button class="fh-who" style="${pos(mid + (i - (list.length - 1) / 2) * (S + 3) - S / 2, b.y + b.h - S + 1, S)}" ${h}</button>`).join('');
        })
        .join('');
    const bed = F.baby ? `<span class="fh-note" style="${pos(ROOMS.nursery.x, ROOMS.nursery.y + 4, ROOMS.nursery.w)}">${timer(Date.now() + G.babyLeft())}</span>` : '';
    return `<div class="cm-scene fh-scene">${gardenBg()}<div class="cm-night"></div>${houseSvg(levels)}${rooms}${people}${bed}</div>`;
}
defineSheet('famRoom', {
    title: o => (FOYER.find(r => r.id === o.id) || {}).name || 'Une pièce',
    render(o) {
        const r = FOYER.find(x => x.id === o.id);
        return r ? roomCard(r) : '';
    },
});

// ---------------- le cœur ----------------
function suitorGrid() {
    const F = G.ensureFamily();
    const list = G.suitors()
        .map(vid => ({ vid, h: G.heartsOf(vid), r: G.rosesOf(vid) }))
        .filter(x => x.vid !== F.court)
        .sort((a, b) => b.r - a.r || b.h - a.h);
    // 1.266 : d'abord ceux qu'on peut courtiser ; les autres se déplient, avec ce qu'il leur manque
    const grid = l => `<div class="fm-grid">${l
        .map(({ vid, h, r }) => {
            const ok = G.canCourt(vid);
            const on = F.court === vid;
            return `<button class="fm-suitor${on ? ' on' : ''}${ok ? '' : ' locked'}" data-act="fmCourt" data-id="${vid}" ${ok ? '' : 'disabled'}>${portrait(vid)}<b>${esc(VILLAGERS[vid].name)}</b>${r ? roses(r) : hearts(Math.min(5, h))}<small>${on ? 'Votre cœur' : ok ? 'Faire la cour' : `${FAMILY.hearts} cœurs d’amitié`}</small></button>`;
        })
        .join('')}</div>`;
    const near = list.filter(x => G.canCourt(x.vid));
    const far = list.filter(x => !G.canCourt(x.vid));
    return `${near.length ? grid(near) : ''}${far.length ? foldCard('famFar', ['ui', 'heartOff'], 'À mieux connaître', `${far.length} villageois`, `<p class="card-sub">Il faut ${FAMILY.hearts} cœurs d’amitié : un cadeau par jour, dans Village, Villageois.</p>${grid(far)}`) : ''}`;
}
function courtCard() {
    const F = G.ensureFamily();
    const vid = F.court;
    const r = G.rosesOf(vid);
    const pts = G.lovePts(vid);
    const into = r >= FAMILY.roses ? 1 : (pts % FAMILY.rosePts) / FAMILY.rosePts;
    const wait = G.dateWaitLeft();
    const dates = DATES.map(d => {
        const lock = r < d.roses;
        const can = !lock && G.dateCan(d);
        const nd = !lock && G.dateNeed(d);
        const req = lock
            ? `${d.roses} roses`
            : [d.coins ? `<span class="${state.money >= G.dateCoins(d) ? 'ok' : 'short'}">${fmt(G.dateCoins(d))}${COIN()}</span>` : '', nd ? need(nd) : d.likes ? '<span class="short">3 produits qu’il ou elle aime</span>' : d.love ? `<span class="short">${ico(['item', LOVES[vid]])}1</span>` : '']
                  .filter(Boolean)
                  .join(' ') || 'gratuit';
        return `<button class="fm-date${can && !wait ? '' : ' off'}" data-act="fmDate" data-id="${d.id}" ${can && !wait ? '' : 'disabled'}>${ico(d.icon, 'ico big')}<span class="fm-date-main"><b>${d.name}</b><small>${d.text.replace('il ou elle', G.ilElle(vid))}</small><span class="cost">${req}</span></span><em>+${d.pts}</em></button>`;
    }).join('');
    const ringHave = state.inventory[FAMILY.ring] || 0;
    const propose =
        r >= FAMILY.roses
            ? `<div class="fm-propose">${ico(['ui', 'fmRing'], 'ico big')}<div><b>Demander ${esc(VILLAGERS[vid].name)} en mariage</b><small>Il faut une ${ITEMS[FAMILY.ring].name.toLowerCase()} (bijouterie) : vous en avez ${ringHave}.</small></div>${btn('Demander', { act: 'fmPropose', kind: 'gold', size: 'sm', disabled: !G.canPropose() })}</div>`
            : '';
    return `<div class="card fm-court"><div class="fm-head">${portrait(vid, 'big')}<div><div class="card-title">${esc(VILLAGERS[vid].name)}</div><div class="card-sub">${esc(VILLAGERS[vid].role)}</div>${roses(r)}${r < FAMILY.roses ? bar(into) : ''}</div></div>
        ${propose}
        ${section('Un rendez-vous', wait ? `<small class="fm-wait">prochain dans ${timer(Date.now() + wait)}</small>` : '')}
        <div class="fm-dates">${dates}</div>
        <p class="card-sub">Un cadeau qu’${G.ilElle(vid)} adore ou aime, offert au village, compte aussi (+${FAMILY.gift.love} ou +${FAMILY.gift.like}).</p>
        ${btn('Changer de prétendant', { act: 'fmStop', size: 'sm', kind: 'ghost' })}</div>`;
}
function engagedCard() {
    const F = G.ensureFamily();
    const vid = F.court;
    const bed = G.roomLvl('bedroom') > 0;
    const cost = G.weddingCost();
    return `<div class="card fm-court"><div class="fm-head">${portrait(vid, 'big')}<div><div class="card-title">Fiancés : vous et ${esc(VILLAGERS[vid].name)}</div><div class="card-sub">Tout le village attend la noce.</div></div></div>
        ${section('Préparer la noce')}
        <div class="fm-check ${bed ? 'ok' : 'short'}">${ico(['ui', 'fmBed'])}<span>La chambre des époux ${bed ? 'est prête' : 'est à construire (onglet Pièces)'}</span></div>
        <div class="fm-check">${ico(['ui', 'cake'])}<span>Le banquet et la décoration</span>${costRow(G.costParts(cost))}</div>
        ${btn('Célébrer la noce', { act: 'fmWed', kind: 'gold', wide: true, disabled: !G.canWed(), icon: ['ui', 'fmRing'] })}</div>`;
}
function spouseCard() {
    const vid = G.spouseOf();
    const F = G.ensureFamily();
    const a = G.affection();
    const days = Math.max(0, state.day - (F.wedDay || state.day));
    const wl = G.wordLeft(),
        bl = G.basketLeft(),
        careN = G.careAllFamilyCount(),
        fLeft = G.familyFeastLeft(),
        mClaim = G.milestoneClaimableCount();
    const feastBanner = fLeft
        ? `<div class="fm-feast-on">${ico(['machine', 'kitchen'])}<span><b>Élan familial actif</b> · +${Math.round((G.familyFeastMult() - 1) * 100)} % vitesse sur toute la ferme · encore ${timer(Date.now() + fLeft)}</span></div>`
        : '';
    return `<div class="card fm-court fm-spouse"><div class="fm-head">${portrait(G.artId(vid), 'big')}<div><div class="card-title">${esc(G.vName(vid))}</div><div class="card-sub">Votre ${G.isShe(vid) ? 'épouse' : 'époux'} · ${days ? `mariés depuis ${days} jour${days > 1 ? 's' : ''}` : 'jeunes mariés'}</div>
        <div class="fm-aff">${ico(['ui', a >= FAMILY.aff.keep ? 'heart' : 'heartOff'])}${bar(a / 100, a >= FAMILY.aff.keep ? 'good' : 'bad')}<small>${a} %</small></div></div></div>
        ${feastBanner}
        ${careN > 1 ? btn(`Tout choyer (${careN})`, { act: 'fmCareAll', kind: 'gold', wide: true, size: 'sm', icon: ['ui', 'heart'] }) : ''}
        <div class="fm-acts two">
            ${btn(wl ? `Mot doux · ${timer(Date.now() + wl)}` : 'Un mot doux', { act: 'fmWord', kind: wl ? '' : 'green', size: 'sm', disabled: !!wl, icon: ['ui', 'heart'] })}
            ${btn(bl ? `Panier · ${timer(Date.now() + bl)}` : 'Son panier', { act: 'fmBasket', kind: bl ? '' : 'gold', size: 'sm', disabled: !!bl, icon: ['ui', 'basket'] })}
        </div>
        ${
            typeof vid === 'string'
                ? `<p class="card-sub"><b>Son talent</b> : ${G.talentText(vid)}${G.spouseHappy() ? ' (un cran de plus, grâce à la tendresse)' : ''}.</p>`
                : '<p class="card-sub">Venu du camping, il ou elle n’a pas de talent d’ami, mais ses paniers sont plus garnis (+30 %).</p>'.replace('il ou elle', G.ilElle(vid))
        }
        ${mealCard()}
        <div class="fm-acts two">
            ${btn(mClaim ? `Album (${mClaim})` : 'Album', { act: 'open', data: { sheet: 'famAlbum' }, kind: mClaim ? 'gold' : '', size: 'sm', icon: ['ui', 'book'] })}
            ${btn('L’arbre', { act: 'open', data: { sheet: 'famTree' }, size: 'sm', icon: ['ui', 'fmHome'] })}
        </div>
        ${hint(`La tendresse baisse un peu chaque jour. Au-dessus de ${FAMILY.aff.keep} %, le talent de votre ${G.isShe(vid) ? 'épouse' : 'époux'} monte d’un cran et ses paniers sont pleins. Un mot doux toutes les quatre heures suffit.`)}</div>
        ${outingsCard()}`;
}
// 1.127 : le repas de famille · 1.190 : Repas de fête avec La grande cuisine
function mealCard() {
    const guests = G.mealGuests();
    const left = G.mealLeft();
    const plan = G.mealPlan();
    const kLvl = G.roomLvl('kitchen');
    const pick = kLvl ? G.feastCreationPick() : null;
    const fDef = kLvl ? FEAST[kLvl] || FEAST[1] : null;
    const faces = guests
        .slice(0, 12)
        .map(p => `<span class="avatar sm" title="${esc(p.name)}">${art('villager', p.kid ? kidPic(p.kid) : p.look)}</span>`)
        .join('');
    const dishes = plan
        ? need(plan)
        : `<span class="short">${G.mealNeed()} plats cuisinés (soupe, omelette, quiche, gratin, pizza, pot-au-feu…)</span>`;
    return `${section('Le repas de famille', left ? `<small class="fm-wait">prochain dans ${timer(Date.now() + left)}</small>` : '')}
        <div class="fm-meal"><div class="fm-faces">${faces}${guests.length > 12 ? `<small>+${guests.length - 12}</small>` : ''}</div>
        <small>${guests.length} à table, un plat pour deux : ${dishes}</small>
        <small>Tendresse +${MEAL.aff}, bonheur des enfants +${MEAL.joy}, ${fmt(G.mealXp(guests.length, G.mealVaried(plan)))} d’expérience${G.mealVaried(plan) ? ' (menu varié : +50 %)' : ' (+50 % si tous les plats sont différents)'}</small>
        ${kLvl ? `<small class="fm-feast-hint">${pick ? `Grande cuisine : ajoutez « ${esc(pick.name)} » pour +${Math.round(fDef.speed * 100)} % vitesse (${Math.round(fDef.dur / 3600000)} h).` : 'Grande cuisine : gardez 1 création (Brasserie, Épicerie ou Confiserie) en stock pour le Repas de fête.'}</small>` : ''}
        <div class="fm-acts">${btn('Passer à table', { act: 'fmMeal', kind: 'gold', size: 'sm', disabled: !G.mealCan(), icon: ['ui', 'cake'] })}${kLvl ? btn(`Repas de fête (+${Math.round(fDef.speed * 100)} %)`, { act: 'fmMealFeast', kind: G.mealFeastCan() ? 'green' : '', size: 'sm', disabled: !G.mealFeastCan(), icon: ['ui', 'sparkle'] }) : ''}</div></div>`;
}
// 1.190 : les sorties en famille
function outingsCard() {
    const left = G.outingLeft();
    const list = G.outingsOpen();
    return foldCard(
        'famOut',
        ['ui', 'heart'],
        'Sortie en famille',
        left ? `prochaine dans ${timer(Date.now() + left)}` : `${list.length} idée${list.length > 1 ? 's' : ''}`,
        `<div class="fm-outings">${list
            .map(
                o =>
                    `<button class="fm-outing${G.outingCan(o.id) ? '' : ' off'}" data-act="fmOuting" data-id="${o.id}" ${G.outingCan(o.id) ? '' : 'disabled'}>${ico(o.icon, 'ico')}<span><b>${o.name}</b><small>${o.desc}</small></span><em>+${o.aff} ♥</em></button>`,
            )
            .join('')}</div>`,
    );
}
function heartTab() {
    const F = G.ensureFamily();
    if (F.spouse) return `${houseScene()}${spouseCard()}`;
    if (F.engaged) return engagedCard();
    return `${F.court ? courtCard() : `<div class="card fm-intro">${ico(['ui', 'fmHome'], 'ico big')}<div><div class="card-title">Fonder une famille</div><div class="card-sub">Choisissez à qui faire la cour parmi les villageois. Il faut ${FAMILY.hearts} cœurs d’amitié : les cadeaux du village les font monter.</div></div></div>`}
        ${section(F.court ? 'Les autres villageois' : 'À qui faire la cour ?')}${suitorGrid()}${(F.elders || []).length ? btn('L’arbre de la famille', { act: 'open', data: { sheet: 'famTree' }, wide: true, icon: ['ui', 'fmHome'] }) : ''}`;
}

// ---------------- le foyer ----------------
// 1.266 : une pièce, ce qu'elle donne et ce que donnera la suite (dans son tiroir)
function roomCard(r) {
    const l = G.roomLvl(r.id);
    const nx = G.roomNext(r.id);
    return `<div class="card fm-room"><div class="card-head">${ico(r.icon, 'ico big')}<div class="card-main"><div class="card-title">${l ? `Niveau ${l} sur ${r.lv.length}` : 'À construire'}</div><div class="card-sub">${r.desc}</div></div></div>
        <div class="fm-steps">${r.lv.map((v, i) => `<div class="${i < l ? 'on' : i === l ? 'next' : ''}"><i>${i < l ? ico(['ui', 'check']) : i + 1}</i><span>${v.fx}</span></div>`).join('')}</div>
        ${nx ? `<div class="fm-next">${costRow(G.costParts(nx.cost))}${btn(l ? 'Agrandir' : 'Construire', { act: 'fmRoom', data: { id: r.id }, kind: 'green', size: 'sm', disabled: !G.roomCan(r.id) })}</div>` : '<p class="card-sub">Cette pièce est terminée.</p>'}</div>`;
}
// les pièces, une ligne chacune : ce qu'on peut faire d'abord, ce qui est terminé à la fin
function foyerTab() {
    const rank = r => (!G.roomNext(r.id) ? 2 : G.roomCan(r.id) ? 0 : 1);
    const rows = FOYER.slice()
        .sort((a, b) => rank(a) - rank(b))
        .map(r => {
            const l = G.roomLvl(r.id);
            const nx = G.roomNext(r.id);
            const pips = r.lv.length > 1 ? `<span class="fm-pips">${r.lv.map((_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span>` : '';
            return `<div class="vl-row fm-rrow" data-act="open" data-sheet="famRoom" data-id="${r.id}" role="button" tabindex="0">${ico(r.icon, 'ico big')}<div class="vl-main"><b>${r.name}</b><small class="vl-job">${pips}${nx ? `${l ? 'Ensuite' : 'Effet'} : ${nx.fx}` : r.lv[l - 1].fx}</small>${nx ? costRow(G.costParts(nx.cost)) : ''}</div>${
                nx ? btn(l ? 'Agrandir' : 'Construire', { act: 'fmRoom', data: { id: r.id }, kind: G.roomCan(r.id) ? 'green' : '', size: 'sm', disabled: !G.roomCan(r.id) }) : ico(['ui', 'check'])
            }</div>`;
        })
        .join('');
    const F = G.ensureFamily();
    return `${F.spouse ? '' : houseScene()}<div class="card"><div class="vl-list fm-rooms">${rows}</div></div>
    ${hint('Le foyer s’agrandit pièce par pièce. Chaque pièce a son effet, et quelques-unes sont nécessaires : la chambre des époux avant la noce.')}
    <p class="card-sub center fair-foot">Déjà investi dans le foyer : ${fmt(G.foyerSpent())}${COIN()}</p>`;
}

// ---------------- 1.124 : les enfants ----------------
export const kidPic = k => {
    const st = G.stageOf(k);
    return st === 0 ? `${k.girl ? 'B' : 'b'}:${k.look}` : st === 1 ? `c:${k.look}` : k.look;
};
const hoursText = h => (h >= 48 ? `${Math.round(h / 24)} jours` : h >= 1 ? `${Math.round(h)} h` : 'bientôt');
function kidCard(k) {
    const st = G.stageOf(k);
    const joy = G.kidJoy(k);
    const cares = G.caresOf(k)
        .map(c => {
            const left = G.careLeft(k, c);
            const nd = G.careNeed(c);
            const req = c.coins ? `${fmt(G.pocketCoins(c))}${COIN()}` : nd ? need(nd) : c.snack ? '<span class="short">un goûter</span>' : '';
            return `<button class="fm-care${G.careCan(k, c) ? '' : ' off'}" data-act="fmCare" data-id="${k.id}" data-c="${c.id}" ${G.careCan(k, c) ? '' : 'disabled'}>${ico(c.icon)}<span><b>${c.name}</b><small>${left ? timer(Date.now() + left) : req || '+' + KIDS.joy.care + ' de bonheur'}</small></span></button>`;
        })
        .join('');
    const find =
        st === 1
            ? `<div class="fm-find">${ico(['ui', 'basket'])}<span>${G.findReady(k) ? `${esc(k.name)} a ramassé des choses pour vous` : `${esc(k.name)} ramasse de petites choses… ${timer(Date.now() + G.findLeft(k))}`}</span>${G.findReady(k) ? btn('Voir', { act: 'fmFind', data: { id: k.id }, kind: 'gold', size: 'sm' }) : ''}</div>`
            : '';
    const t = TASKS.find(x => x.id === k.task);
    const tasks =
        st >= 2
            ? pickLine(k, 'task', 'Son coup de main', t, t ? `${t.text[0].toUpperCase()}${t.text.slice(1)} : +${String(Math.round(G.kidHelp(k) * 1000) / 10).replace('.', ',')} %` : `Choisissez où ${k.girl ? 'elle' : 'il'} donne un coup de main`)
            : '';
    const adult = st >= KIDS.ages.length ? adultHtml(k) : '';
    const life = kidLife(k);
    const grow = st < KIDS.ages.length ? `<div class="fm-grow"><small>${KIDS.ageNames[st + 1]} dans ${hoursText(G.kidGrowLeft(k))}</small>${bar(G.stageInto(k))}</div>` : '';
    return `<div class="card fm-kid"><div class="fm-head">${portrait(kidPic(k), 'big')}<div><div class="card-title">${esc(k.name)} ${renameBtn('kid', k.id, 'Renommer')}</div><div class="card-sub">${G.stageName(k)} · ${k.girl ? 'votre fille' : 'votre fils'}</div>
        <div class="fm-aff">${ico(['ui', joy >= KIDS.joy.keep ? 'heart' : 'heartOff'])}${bar(joy / 100, joy >= KIDS.joy.keep ? 'good' : 'bad')}<small>${joy} %</small></div>${grow}</div></div>
        ${life}<div class="fm-cares">${cares}</div>${find}${tasks}${adult}</div>`;
}
// 1.266 : ce que l'enfant fait, en une ligne ; la liste des choix s'ouvre dans un tiroir
function pickLine(k, what, title, cur, text) {
    return `<div class="fm-choice${cur ? '' : ' todo'}">${ico(cur ? cur.icon : ['ui', 'gear'])}<span><small>${title}</small>${cur ? `<b>${cur.name}</b>` : ''}<small>${text}</small></span>${btn(cur ? 'Changer' : 'Choisir', { act: 'fmPickOpen', data: { id: k.id, what }, kind: cur ? '' : 'green', size: 'sm' })}</div>`;
}
defineSheet('famPick', {
    title: o => {
        const k = G.kids().find(x => x.id === o.id);
        return `${o.what === 'task' ? 'Le coup de main' : 'Le métier'} ${k ? `de ${esc(k.name)}` : ''}`;
    },
    render(o) {
        const k = G.kids().find(x => x.id === o.id);
        if (!k) return '';
        const job = o.what !== 'task';
        const list = job ? Object.entries(METIERS).map(([id, m]) => ({ id, name: m.name, icon: m.icon, text: `ses produits se vendent ${Math.round(KID_METIER.price * 100)} % plus cher` })) : TASKS;
        const cur = job ? k.metier : k.task;
        return `<div class="vl-list">${list
            .map(
                x =>
                    `<button class="vl-row fm-opt${cur === x.id ? ' on' : ''}" data-act="${job ? 'fmMetier' : 'fmTask'}" data-id="${k.id}" ${job ? `data-m="${x.id}"` : `data-t="${x.id}"`}>${ico(x.icon, 'ico big')}<span class="vl-main"><b>${x.name}</b><small class="vl-job">${x.text[0].toUpperCase()}${x.text.slice(1)}</small></span>${cur === x.id ? ico(['ui', 'check']) : ''}</button>`,
            )
            .join('')}</div>`;
    },
});
// 1.127 : l'anniversaire et le cadeau préféré
function kidLife(k) {
    const fav = G.favOf(k);
    const have = state.inventory[fav] || 0;
    const gl = G.giftLeft(k);
    let bd = '';
    if (G.bdayToday(k)) {
        const cake = G.cakeOf();
        bd = `<div class="fm-bday">${ico(['ui', 'cake'], 'ico big')}<div><b>C’est l’anniversaire de ${esc(k.name)} !</b><small>${
            cake ? `Un ${ITEMS[cake].name.toLowerCase()}${have ? ` et son cadeau préféré (${ITEMS[fav].name.toLowerCase()})` : ''}.` : 'Il faut un gâteau (éponge, fraises, chocolat, noix…).'
        } Encore ${timer(Date.now() + G.bdayLeft(k))}</small></div>${btn('Fêter', { act: 'fmBday', data: { id: k.id }, kind: 'gold', size: 'sm', disabled: !G.bdayCan(k) })}</div>`;
    }
    const next = !G.isAdultKid(k) && !G.bdayToday(k) ? ` · anniversaire dans ${hoursText(G.bdayNext(k) / 3600000)}` : '';
    const gift = `<div class="fm-gift">${ico(['item', fav])}<span><small>Son cadeau préféré${next}</small><b>${esc(ITEMS[fav].name)}</b> <span class="${have ? 'ok' : 'short'}">(${have})</span></span>${btn(
        gl ? timer(Date.now() + gl) : 'Offrir',
        { act: 'fmGift', data: { id: k.id }, kind: gl ? '' : 'green', size: 'sm', disabled: !G.giftCan(k) },
    )}</div>`;
    return bd + askHtml(k) + gift;
}
// 1.128 : la petite demande
function askHtml(k) {
    const a = G.askOf(k);
    if (!a) return '';
    const have = state.inventory[a.item] || 0;
    return `<div class="fm-ask">${ico(['item', a.item], 'ico big')}<div><b>« Je peux avoir ${esc(qtyName(a.n, ITEMS[a.item].name))} ? »</b><small>C’est pour ${esc(a.why)}. Vous en avez ${have}. En retour : ${fmt(G.askCoins(a))}${COIN()} · encore ${timer(Date.now() + G.askLeft(k))}</small></div>
        <span class="fm-ask-btns">${btn('Donner', { act: 'fmAsk', data: { id: k.id }, kind: 'green', size: 'sm', disabled: !G.askCan(k) })}${btn('Non', { act: 'fmAskNo', data: { id: k.id }, kind: 'ghost', size: 'sm' })}</span></div>`;
}
// 1.125 : l'enfant adulte : son métier, son mariage, ses enfants
function adultHtml(k) {
    const M = METIERS[k.metier];
    const met = pickLine(k, 'metier', 'Son métier', M, M ? `Ses produits se vendent ${Math.round(KID_METIER.price * 100)} % plus cher` : 'Ses produits se vendront un peu plus cher');
    if (k.spouse) {
        const gk = (k.gk || [])
            .map(g =>
                G.gkBdayToday(g)
                    ? `<button class="fm-gk bday" data-act="fmGkBday" data-k="${k.id}" data-g="${g.id}" ${G.cakeOf() ? '' : 'disabled'}>${portrait(gkPic(g), 'sm')}<small>${esc(g.name)}</small><small class="gk-b">${ico(['ui', 'cake'])}Fêter</small></button>`
                    : `<span class="fm-gk">${portrait(gkPic(g), 'sm')}<small>${esc(g.name)}</small></span>`,
            )
            .join('');
        return `${met}${section('Au village')}<div class="fm-couple">${portrait(k.spouse.look, 'sm')}<span>Marié${k.girl ? 'e' : ''} à <b>${esc(k.spouse.name)}</b>, dans leur maison au village.</span></div>
            ${gk ? `<div class="fm-gks">${gk}</div>` : '<p class="card-sub">Un petit-enfant devrait bientôt arriver.</p>'}`;
    }
    const matches = G.kidMatches();
    const cost = G.kidWedCost();
    const list = matches.length
        ? `<div class="fm-matches">${matches
              .map(r => `<button class="fm-suitor" data-act="fmKidWed" data-id="${k.id}" data-r="${r.id}" ${G.kidCanWed(k, r.id) ? '' : 'disabled'}>${portrait(r.look)}<b>${esc(r.name)}</b><small>${esc(r.job || '')}</small></button>`)
              .join('')}</div><div class="fm-check">${ico(['ui', 'fmHome'])}<span>La noce et une maison au village</span>${costRow(G.costParts(cost))}</div>`
        : `<p class="card-sub">Les résidents du camping avec qui vous avez ${KID_WED.hearts} cœurs d’amitié pourront ${k.girl ? 'la' : 'le'} rencontrer.</p>`;
    return `${met}${section('Son cœur')}${list}`;
}
export const gkPic = g => {
    const st = G.gkStage(g);
    return st === 0 ? `${g.girl ? 'B' : 'b'}:${g.look}` : st === 1 ? `c:${g.look}` : g.look;
};

// ---------------- 1.125 : l'arbre ----------------
const node = (pic, name, sub, cls = '') => `<div class="ft-node ${cls}">${portrait(pic, 'sm')}<b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
defineSheet('famTree', {
    title: 'L’arbre de la famille',
    render() {
        const F = G.ensureFamily();
        const me = node(G.meLook(), 'Vous', G.farmName());
        const sp = F.spouse ? node(G.artId(F.spouse), G.vName(F.spouse), F.wedDay ? `marié${G.isShe(F.spouse) ? 'e' : ''} le jour ${F.wedDay}` : '') : '';
        // 1.126 : les anciens, de la plus vieille génération à la vôtre, et vos frères et sœurs
        const love = `<i class="ft-love">${ico(['ui', 'heart'])}</i>`;
        const old = (F.elders || [])
            .map(e => `<div class="ft-couple ft-elder">${node(e.look, `Génération ${e.gen}`, 'à la retraite')}${e.spouse ? `${love}${node(G.artId(e.spouse), G.vName(e.spouse), '')}` : ''}</div>`)
            .join('<div class="ft-down"></div>');
        const kin = (F.kin || []).length
            ? `<div class="ft-row ft-kin">${F.kin.map(k => `<div class="ft-couple">${node(k.look, k.name, k.metier ? METIERS[k.metier].name : 'au village')}${k.spouse ? `${love}${node(k.spouse.look, k.spouse.name, '')}` : ''}</div>`).join('')}</div><p class="card-sub center">Vos frères et sœurs, au village</p>`
            : '';
        const kidsCols = F.kids
            .map(
                k => `<div class="ft-col"><div class="ft-couple">${node(kidPic(k), k.name, G.stageName(k))}${k.spouse ? `${love}${node(k.spouse.look, k.spouse.name, 'du camping')}` : ''}</div>
                ${(k.gk || []).length ? `<div class="ft-row ft-gen2">${k.gk.map(g => node(gkPic(g), g.name, KIDS.ageNames[G.gkStage(g)])).join('')}</div>` : ''}</div>`,
            )
            .join('');
        return `<div class="ft">${old}${old ? '<div class="ft-down"></div>' : ''}${kin}<div class="ft-couple ft-root">${me}${sp ? `${love}${sp}` : ''}</div>
            ${F.kids.length ? `<div class="ft-row ft-kids">${kidsCols}</div>` : '<p class="empty">Les enfants viendront ici.</p>'}</div>`;
    },
});
// 1.190 : l'Album de famille (jalons récompensés + souvenirs chronologiques)
defineSheet('famAlbum', {
    title: 'L’album de famille',
    render() {
        const ms = FAMILY_MILESTONES.map(m => {
            const done = G.milestoneDone(m.id);
            const claimed = G.milestoneClaimed(m.id);
            const rew = `${fmt(m.coins)}${COIN()}${m.renom ? ` · +${m.renom} de renom` : ''}`;
            return `<div class="fm-ms${claimed ? ' done' : done ? ' ready' : ''}"><div><b>${m.name}</b><small>${m.desc} · ${rew}</small></div>${
                claimed
                    ? '<span class="chip ok">Reçu</span>'
                    : btn(done ? 'Réclamer' : 'En cours', { act: 'fmMilestone', data: { id: m.id }, kind: done ? 'gold' : '', size: 'sm', disabled: !done })
            }</div>`;
        }).join('');
        const mems = G.familyAlbum();
        const list = mems.length
            ? mems
                  .map(
                      e =>
                          `<div class="fm-mem">${ico(e.icon || ['ui', 'heart'])}<div><b>${esc(e.title)}</b>${e.sub ? `<small>${esc(e.sub)}</small>` : ''}</div><small class="fm-day">Jour ${e.day || 1}</small></div>`,
                  )
                  .join('')
            : '<p class="empty">Vos souvenirs de famille s’inscriront ici au fil des jours.</p>';
        return `${section('Jalons du foyer')}<div class="fm-ms-list">${ms}</div>${section('Souvenirs')}<div class="fm-mem-list">${list}</div>`;
    },
});
// 1.126 : la transmission
function legacyCard() {
    const F = G.ensureFamily();
    if (!F.kids.length || !F.kids.some(k => G.isAdultKid(k))) return '';
    const left = G.legacyLeft();
    const heirs = G.heirs();
    const conf = ui.sel.fmLegate;
    return foldCard(
        'fmLegacy',
        ['ui', 'fmHome'],
        'La transmission',
        `Génération ${G.generation()}`,
        `<div class="card-sub">Léguez la ferme à un enfant adulte qui a choisi son métier : vous devenez lui ou elle. Rien ne repart de zéro : la ferme, les pièces d’or et le niveau restent. Vous et votre conjoint prenez votre retraite au village, et les anciens donnent +${Math.round(G.LEGACY.xp * 100)} % d’expérience aux commandes, à chaque génération.</div>
        ${left ? `<p class="card-sub center">Possible dans ${timer(Date.now() + left)}</p>` : heirs.length ? `<div class="fm-matches">${heirs.map(k => `<button class="fm-suitor${conf === k.id ? ' on' : ''}" data-act="fmLegate" data-id="${k.id}">${portrait(k.look)}<b>${esc(k.name)}</b><small>${conf === k.id ? 'Touchez encore pour confirmer' : METIERS[k.metier].name}</small></button>`).join('')}</div>` : '<p class="card-sub center">Un enfant adulte doit d’abord choisir son métier.</p>'}`,
    );
}
// 1.207 : un enfant à la fois ; les portraits du haut passent de l'un à l'autre, avec une pastille quand l'un attend quelque chose
const kidCur = list => list.find(k => k.id === ui.sel.fmKid) || list.find(k => G.kidReady(k)) || list[0];
function kidPick(list) {
    if (list.length < 2) return '';
    const cur = kidCur(list);
    return `<div class="fm-picks n${list.length}" role="tablist">${list
        .map(
            k =>
                `<button class="fm-pick${k === cur ? ' on' : ''}" role="tab" aria-selected="${k === cur}" data-act="fmPick" data-id="${k.id}">${portrait(kidPic(k), 'sm')}<span><b>${esc(k.name)}</b><small>${G.stageName(k)}</small></span>${dot(G.kidReady(k))}</button>`,
        )
        .join('')}</div>`;
}
function kidsTab() {
    const F = G.ensureFamily();
    if (!F.spouse) return empty('Les enfants viendront après la noce.');
    const max = G.kidsMax();
    const left = G.babyLeft();
    const careN = G.careAllFamilyCount();
    const careBar = careN ? `<div class="fm-acts">${btn(`Tout choyer (${careN})`, { act: 'fmCareAll', kind: 'gold', wide: true, size: 'sm', icon: ['ui', 'heart'] })}</div>` : '';
    const head = F.baby
        ? `<div class="card fm-intro">${ico(['ui', 'fmCradle'], 'ico big')}<div><div class="card-title">Un heureux événement</div><div class="card-sub">Le bébé arrive dans ${timer(Date.now() + left)}.</div></div></div>`
        : F.kids.length < KIDS.max
          ? `<div class="card fm-intro">${ico(['ui', 'fmCradle'], 'ico big')}<div><div class="card-title">Agrandir la famille</div><div class="card-sub">${
                F.kids.length >= max
                    ? `Il faut ${F.kids.length ? 'agrandir la chambre des enfants' : 'la chambre de bébé'} (onglet Pièces).`
                    : G.spouseHappy()
                      ? `${F.kids.length}/${KIDS.max} enfants. Le bébé arrive six heures après.`
                      : `${G.vName(F.spouse)} doit se sentir aimé${G.eFem(F.spouse)} (tendresse au-dessus de ${FAMILY.aff.keep} %).`
            }</div></div>${btn('Un bébé', { act: 'fmExpect', kind: 'gold', size: 'sm', disabled: !G.canExpect() })}</div>`
          : '';
    return `${careBar}${head}${kidPick(F.kids)}${F.kids.length ? kidCard(kidCur(F.kids)) : ''}${legacyCard()}
        ${F.kids.length ? hint(`Le bonheur baisse chaque jour : au-dessous de ${KIDS.joy.keep} %, un enfant grandit deux fois moins vite et aide moitié moins. Chaque soin donne du bonheur et fait grandir un peu.`) : ''}`;
}

function renderFamily(el) {
    if (!G.familyOpen()) return blocks(el, [['lock', empty(`La famille s’ouvre au niveau ${FAMILY.lvl}.`)]]);
    const T = innerTabs(
        'fam',
        [
            ['heart', G.spouseOf() ? 'Mon foyer' : 'Cœur', null, G.familyReady()],
            ...(G.spouseOf() ? [['kids', 'Enfants', null, G.kids().reduce((a, k) => a + G.kidReady(k), 0) + (G.canExpect() ? 1 : 0)]] : []),
            ['foyer', 'Pièces', null, FOYER.some(r => G.roomCan(r.id)) && !G.roomLvl('bedroom') ? 1 : 0],
        ],
        'heart',
    );
    const t = T.cur;
    blocks(el, [
        ['tabs', T.html],
        ['heart', t === 'heart' ? heartTab() : ''],
        ['kids', t === 'kids' ? kidsTab() : ''],
        ['foyer', t === 'foyer' ? foyerTab() : ''],
    ]);
}
defineView('village/family', renderFamily);

export function setupFamily() {
    actions({
        fmCourt: (el, d) => G.court(d.id),
        fmStop: () => G.stopCourt(),
        fmDate: (el, d) => G.goDate(d.id, el),
        fmPropose: el => G.propose(el),
        fmWed: el => G.marry(el),
        fmWord: el => G.sweetWord(el),
        fmBasket: el => G.takeBasket(el),
        fmCareAll: el => G.careAllFamily(el),
        fmRoom: (el, d) => G.buildRoom(d.id, el),
        fmExpect: () => G.expect(),
        fmCare: (el, d) => G.careKid(d.id, d.c, el),
        fmPick: (el, d) => (ui.sel.fmKid = d.id),
        fmFind: (el, d) => G.kidFind(d.id, el),
        fmTask: (el, d) => (G.setTask(d.id, d.t), closeSheet('famPick')),
        fmPickOpen: (el, d) => openSheet('famPick', { id: d.id, what: d.what }),
        fmKidGo: (el, d) => {
            ui.sel.fmKid = d.id;
            ui.sel['it:fam'] = 'kids';
        },
        fmGift: (el, d) => G.giveKidGift(d.id, el),
        fmAsk: (el, d) => G.answerAsk(d.id, el),
        fmAskNo: (el, d) => G.refuseAsk(d.id),
        fmGkBday: (el, d) => G.gkCelebrate(d.k, d.g, el),
        fmBday: (el, d) => G.celebrate(d.id, el),
        fmMeal: el => G.familyMeal(el, false),
        fmMealFeast: el => G.familyMeal(el, true),
        fmOuting: (el, d) => G.goOuting(d.id, el),
        fmMilestone: (el, d) => G.claimMilestone(d.id, el),
        fmMetier: (el, d) => (G.setKidMetier(d.id, d.m), closeSheet('famPick')),
        fmKidWed: (el, d) => G.kidWed(d.id, +d.r, el),
        fmLegate: (el, d) => {
            if (ui.sel.fmLegate !== d.id) return void (ui.sel.fmLegate = d.id);
            ui.sel.fmLegate = null;
            return G.legate(d.id, el);
        },
    });
}
export const familyDot = () => (G.familyOpen() ? G.familyReady() : 0);
