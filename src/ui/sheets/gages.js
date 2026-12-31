// Les gages (1.283) : choisir un plat pour la table de poker ou pour Célestine, choisir la vache qui se porte garante.
import { sfx, toast } from '../../core/bus.js';
import { fmt } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { POKER_TABLES } from '../../data/cartes.js';
import { PLATE, PLEDGE_SAY } from '../../data/gages.js';
import * as G from '../../systems/index.js';
import { vacheGala } from '../../art/casino/gages.js';
import { actions, esc } from '../dom.js';
import { art, ico } from '../icons.js';
import { btn, card, empty, lines, timer } from '../kit.js';
import { listBar, matchQ, page, queryOf, noHit } from '../pager.js';
import { animalKey } from '../genlook.js';
import { closeSheet, defineSheet, sheetOpts } from '../sheets.js';
import { bodyOf } from '../views/animals.js';

const pl = n => `<span class="coins">${fmt(n)}${ico(['ui', 'casPlaques'])}</span>`;
const cowArt = a => `<span class="gage-cow">${bodyOf(a)}</span>`;

// ---------------- la vache en gage ----------------
export const galaScene = () => {
    const a = G.pawned();
    return a ? vacheGala(art('animal', animalKey(a.type, a.g)), 206, 128, 84) : '';
};
// la bourse est vide au retour dans le hall : elle entre en scène
export function settleGage() {
    const a = G.pledgeSettle();
    if (!a) return;
    toast(`${a.name} passe la nuit au casino`, ['ui', 'casGage']);
    sfx('cow');
}
export function gageBlock() {
    const away = G.pawned(),
        g = G.pledge(),
        n = G.pledgeLoan(),
        c = G.casino();
    if (away)
        return `<div class="card gage-card">${ico(['ui', 'casGage'], 'ico big')}<div class="card-main"><div class="card-title">${esc(away.name)} est au casino</div><p class="card-sub">« ${PLEDGE_SAY.here[c.n % PLEDGE_SAY.here.length]} » Elle rentre dans ${timer(away.pawn)}, ou dès que vous apportez un plat.</p></div>${btn('Apporter un plat', { act: 'open', data: { sheet: 'plats', back: 1 }, kind: 'green', size: 'sm' })}</div>`;
    if (g) {
        const a = G.pledgeCowOf();
        return `<div class="card gage-card">${ico(['ui', 'casGage'], 'ico big')}<div class="card-main"><div class="card-title">${a ? esc(a.name) : 'Votre vache'} se porte garante</div><p class="card-sub">${fmt(g.n)} plaques à rendre avant minuit. Si vous les perdez, elle passe la nuit au casino, puis rentre seule.</p></div>${btn(`Rendre ${pl(g.n)}`, { act: 'gagePay', kind: 'gold', size: 'sm', disabled: c.purse < g.n })}</div>`;
    }
    return card({
        icon: ['ui', 'casGage'],
        title: `Une avance de ${fmt(n)} plaques`,
        sub: G.pledgeReady()
            ? 'Une vache se porte garante. Si vous perdez tout, elle passe la nuit au casino, en nœud papillon, puis elle rentre.'
            : c.gaged
              ? 'Une seule avance par jour. Célestine rouvre son carnet à minuit.'
              : `Célestine la propose quand votre bourse passe sous ${fmt(n)} plaques.`,
        side: G.pledgeReady() ? btn('Choisir', { act: 'open', data: { sheet: 'vaches' }, kind: 'green', size: 'sm' }) : '',
    });
}

defineSheet('vaches', {
    title: () => `${ico(['ui', 'casGage'])}Qui se porte garante ?`,
    render() {
        const list = G.pledgeList(),
            p = page('gageVaches', list, 12, { foot: true });
        if (!list.length) return empty('Aucune vache ne peut venir : il faut une adulte en bonne santé, présente à la ferme. Les bêtes primées, de race ou d’exception restent chez elles.');
        return [
            ['say', lines([[['villager', 'celestine'], `« ${PLEDGE_SAY.keep} »`]])],
            ['list', p.top + p.items.map(a => `<div class="card">${cowArt(a)}<div class="card-main"><div class="card-title">${esc(a.name)}</div><p class="card-sub">${a.produced ? `${fmt(a.produced)} lait${a.produced > 1 ? 's' : ''} donné${a.produced > 1 ? 's' : ''}` : 'Arrivée depuis peu'}</p></div>${btn('Choisir', { act: 'gageCow', data: { uid: a.uid }, kind: 'green', size: 'sm' })}</div>`).join('')],
            ['more', p.more],
        ];
    },
});

// ---------------- le choix d'un plat ----------------
// o.t : pour s'asseoir à cette table ; o.back : pour faire rentrer la vache ; sinon, pour la table où l'on joue
defineSheet('plats', {
    title: o => `${ico(['ui', 'casPlat'])}${o.back ? 'Un plat pour Célestine' : 'Miser un plat'}`,
    render(o) {
        const k = G.pokerState(),
            t = POKER_TABLES[o.t !== undefined ? +o.t : k ? k.t : 0],
            all = G.plateList(t.cave);
        if (o.back) all.sort((a, b) => a.v / a.n - b.v / b.n);
        if (!all.length) return empty('Votre grange n’a pas de plat libre. Ceux que vous avez verrouillés ou promis à une commande restent chez vous.');
        const q = queryOf('plats'),
            list = all.filter(p => matchQ(q, ITEMS[p.id].name)),
            p = page('plats', list, 12, { foot: true });
        return [
            [
                'top',
                `<p class="card-sub">${o.back ? 'Une portion suffit, et votre vache rentre tout de suite.' : `Célestine garnit le plateau et vous donne ses plaques. Vous pourrez le reprendre au même prix, sauf si vous perdez tout. Encore ${G.platesLeft()} sur ${PLATE.perDay} aujourd’hui.`}</p>`,
            ],
            ['bar', all.length > 12 ? listBar('plats', { search: 'Chercher un plat' }) : ''],
            [
                'list',
                p.top +
                    (p.items
                        .map(x => {
                            const ok = o.back || o.t === undefined || G.pokerSitWith(+o.t, x.v).ok;
                            return card({
                                icon: ['item', x.id],
                                title: `${ITEMS[x.id].name}${o.back || x.n < 2 ? '' : ` ×${x.n}`}`,
                                sub: o.back ? `${fmt(G.plateSpare(x.id))} à la grange` : ok ? `Estimé ${fmt(x.v)} plaque${x.v > 1 ? 's' : ''}` : `Estimé ${fmt(x.v)} plaques, trop peu pour cette table`,
                                side: btn(o.back ? 'Apporter' : 'Poser', { act: 'platPick', data: { id: x.id }, kind: 'green', size: 'sm', disabled: !ok }),
                            });
                        })
                        .join('') || noHit('plats', 'Aucun plat à poser.')),
            ],
            ['more', p.more],
        ];
    },
});

export function setupGages() {
    actions({
        gagePay: () => G.pledgePay(),
        gageCow: (el, d) => {
            if (!G.pledgeCow(d.uid)) return false;
            closeSheet('vaches');
        },
        platPick: (el, d) => {
            const o = sheetOpts('plats') || {},
                k = G.pokerState(),
                t = o.t !== undefined ? +o.t : k ? k.t : 0;
            const plate = G.plateFor(d.id, POKER_TABLES[t].cave);
            if (!(o.back ? G.pawnBack(d.id) : o.t !== undefined ? G.pokerSit(t, Math.random, plate) : G.pokerPlate(plate))) return false;
            closeSheet('plats');
        },
    });
}
