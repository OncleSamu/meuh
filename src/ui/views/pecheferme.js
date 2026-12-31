// 1.300 : les écrans de la ferme du pêcheur, dans Ferme | Pêche : le bateau, les sorties au large et le mur des légendes
// (onglet « Bateau »), la marée et la criée (onglet « En mer », au-dessus du filet).
import { state } from '../../core/state.js';
import { fmt, qtyName, s } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { VILLAGERS } from '../../data/village.js';
import { BATEAUX, SORTIE, MERS, EQUIPAGE, CARTE, LEGENDES, LEG_INDICES, COMBAT, GESTES_MER, PIED, CRIEE } from '../../data/pecheferme.js';
import { bateauScene, plageScene, LEGENDES_ART } from '../../art/peche/pecheferme.js';
import * as G from '../../systems/index.js';
import { actions } from '../dom.js';
import { artImg, ico } from '../icons.js';
import { bar, btn, card, chip, costRow, pips, section, timer } from '../kit.js';
import { foldCard } from '../fold.js';
import { defineSheet, openSheet } from '../sheets.js';

const COIN = ico(['ui', 'coin']);
const pieces = n => ({ icon: ['ui', 'coin'], n, ok: state.money >= n });
const nom = id => ITEMS[id].name;

// ---------------- la carte de mer ----------------
const DESSIN = { b: 'pchBanc', B: 'pchBanc', r: 'pchRecif', c: 'pchCourant', e: 'pchEpave', p: 'pchPhare', o: 'pchBouteille', T: 'pchTresor', L: 'pchLegende' };
const MOT = { '.': 'mer calme', b: 'banc de poissons', B: 'banc pêché', r: 'écueil', c: 'courant', e: 'épave', p: 'phare', o: 'bouteille', T: 'trésor', L: 'légende' };
function grille(S, fige) {
    const pres = fige ? [] : G.pchVoisins(S.pos);
    return `<div class="ph-carte">${S.t
        .map((c, i) => {
            const vu = S.vu.includes(i),
                sait = !vu && S.sait.includes(i),
                ici = i === S.pos,
                n = vu ? G.pchBancsAutour(i) : 0;
            const quoi = ici ? 'votre bateau' : vu || sait ? MOT[c] : 'inconnu';
            const dedans = ici ? ico(['ui', 'pchBateau']) : (vu || sait) && DESSIN[c] ? ico(['ui', DESSIN[c]]) : '';
            return `<button class="ph-case${vu ? ' vu' : ''}${sait ? ' sait' : ''}${ici ? ' ici' : ''}${pres.includes(i) ? ' pres' : ''}" data-act="pchAller" data-i="${i}"${pres.includes(i) ? '' : ' disabled'} aria-label="Rang ${Math.floor(i / SORTIE.cols) + 1}, case ${(i % SORTIE.cols) + 1} : ${quoi}${vu ? `, ${n} banc${s(n)} autour` : ''}">${dedans}${vu && (n || !dedans) ? `<b class="${dedans ? 'coin' : ''}">${n || ''}</b>` : ''}</button>`;
        })
        .join('')}</div>`;
}
function combat() {
    const C = G.pchCombat(),
        l = LEGENDES.find(x => x.id === C.id);
    return `<div class="card center ph-combat"><div class="card-title">${l.name}, ${l.sorte}</div>
        <svg class="ph-portrait" viewBox="0 0 96 64" role="img" aria-label="${l.sorte}">${LEGENDES_ART[l.id]()}</svg>
        ${pips(C.ok, COMBAT.need)}
        <p class="ph-signe"><b>${C.cue}</b></p>
        <p class="card-sub">${C.rate ? `Il fallait ${GESTES_MER[C.rate].name.toLowerCase()}. ` : ''}${COMBAT.max - C.bad ? `Encore ${COMBAT.max - C.bad} erreur${s(COMBAT.max - C.bad)} possible${s(COMBAT.max - C.bad)}.` : 'Plus droit à l’erreur.'}</p>
        <div class="ph-gestes">${Object.entries(GESTES_MER)
            .map(([id, g]) => btn(g.name, { act: 'pchGeste', data: { id }, kind: 'blue' }))
            .join('')}</div></div>`;
}
function enMer() {
    const S = G.pch().sortie,
        M = MERS.find(m => m.id === S.mer),
        n = G.pchCale(),
        cale = G.pchBateau().cale;
    if (G.pchCombat()) return combat();
    const prises = Object.entries(S.got)
        .map(([id, q]) => `<span class="catch">${ico(['item', id])}<b>${q}</b></span>`)
        .join('');
    return `<div class="card ph-sortie"><div class="nature-head">${ico(['ui', 'pchBateau'])}<div class="card-main"><div class="card-title">${M.name}</div>
        <div class="card-sub" aria-live="polite">${S.mot}</div></div></div>
        <div class="chips-row">${chip(`${S.left} mille${s(S.left)}`, ['ui', 'pchCourant'])}${chip(`Cale ${n}/${cale}`, ['ui', 'pchBanc'])}${S.coins ? chip(fmt(S.coins), ['ui', 'coin']) : ''}</div>
        ${grille(S, S.left <= 0)}
        ${prises ? `<div class="catch-row">${prises}</div>` : ''}
        ${btn('Rentrer au port', { act: 'pchRentrer', kind: S.left <= 0 ? 'gold' : '', wide: true })}</div>`;
}
function partir() {
    if (!G.pchSortieOpen()) return '';
    const M = G.pchMer(),
        prete = G.pchSortiePrete(),
        l = G.pchLegendePrete(M.id);
    const mers = MERS.map(m => {
        const ok = G.pchMerOpen(m);
        const quoi = ok ? `${m.fish.length} poissons` : state.level < m.lvl ? `${ico(['ui', 'lock'])}Niv. ${m.lvl}` : `${ico(['ui', 'lock'])}${BATEAUX[m.bat].name}`;
        return `<button class="sea-z${M.id === m.id ? ' on' : ''}${ok ? '' : ' locked'}" data-act="pchMer" data-id="${m.id}" aria-pressed="${M.id === m.id}"${ok ? '' : ' disabled'}><b>${m.name}</b><small>${quoi}</small></button>`;
    }).join('');
    const mot = l ? `${l.name} y est : vous savez où chercher.` : G.pch().carte >= CARTE.parts ? 'Votre carte est complète : le trésor est quelque part au large.' : 'Une carte à découvrir case par case. Chaque nombre compte les bancs qui touchent la case.';
    return `${section('Partir au large')}<div class="card ph-partir"><div class="ph-mers">${mers}</div>
        <div class="catch-row">${M.fish.map(([id]) => `<span class="catch" title="${nom(id)}">${ico(['item', id])}</span>`).join('')}</div>
        <p class="card-sub">${mot}${G.pch().carte && G.pch().carte < CARTE.parts ? ` Carte au trésor : ${G.pch().carte} morceau${G.pch().carte > 1 ? 'x' : ''} sur ${CARTE.parts}.` : ''}</p>
        ${prete ? btn('Larguer les amarres', { act: 'pchPartir', kind: 'blue', wide: true, icon: ['ui', 'pchBateau'] }) : `<p class="state-line">L’équipage se repose encore ${timer(G.pch().next)}</p>`}</div>`;
}

// ---------------- le bateau et son chantier ----------------
function bateau() {
    const age = G.pch().bateau.age,
        B = G.pchBateau();
    return `<div class="ab-scene ph-scene"><svg viewBox="0 0 160 130" role="img" aria-label="${B.name}">${bateauScene(age, G.pchMareeOpen() ? G.pchMaree().h : 0.5)}</svg></div>
        <div class="card center ab-age"><b>${B.name}</b><span class="card-sub">${B.text}</span>${age ? `<div class="chips-row">${chip(`${G.pchAutonomie()} milles`, ['ui', 'pchCourant'])}${chip(`Cale de ${B.cale}`, ['ui', 'pchBanc'])}</div>` : ''}</div>`;
}
function chantier() {
    const N = G.pchBateauNext();
    if (!N) return '';
    const tot = state.level < N.lvl,
        g = G.pch().bateau.given,
        ok = G.pchBateauPret();
    const mat = Object.keys(N.need)
        .map(id => {
            const left = G.pchReste(id),
                a = state.inventory[id] || 0;
            return `<div class="need-row">${ico(['item', id])}<b>${nom(id)}</b>${bar((g[id] || 0) / N.need[id])}<small>${fmt(g[id] || 0)}/${fmt(N.need[id])}</small>${left ? btn('Donner', { act: 'pchApporter', data: { id }, size: 'sm', kind: a ? 'green' : '', disabled: !a }) : ico(['ui', 'check'])}</div>`;
        })
        .join('');
    return `${section(`Au chantier : ${N.name[0].toLowerCase() + N.name.slice(1)}`)}<div class="card ab-suite">${tot ? `<p class="state-line">Se met à l’eau au niveau ${N.lvl}. Vous pouvez déjà apporter le bois et le reste.</p>` : ''}${mat}
        <div class="card-sub">Ensuite : ${N.pas} milles par sortie, et une cale de ${N.cale} poissons.</div>
        ${btn(`Mettre à l’eau ${costRow([pieces(N.coins)])}`, { act: 'pchConstruire', kind: ok && state.money >= N.coins ? 'green' : '', wide: true, disabled: !ok })}</div>`;
}
function equipage() {
    if (!G.pchEquipageOpen()) return '';
    const E = G.pch().equipe,
        l = Object.entries(EQUIPAGE);
    const n = l.filter(([id]) => E[id]).length;
    const peut = l.some(([id, e]) => !E[id] && state.level >= e.lvl && state.money >= e.coins);
    return foldCard(
        'pchEquipage',
        ['ui', 'pchBateau'],
        'L’équipage',
        `${n} sur ${l.length}`,
        l
            .map(([id, e]) => `<div class="need-row ph-marin"><span class="br-txt"><b>${e.name}</b><small>${e.text}</small></span>${E[id] ? ico(['ui', 'check']) : state.level < e.lvl ? `<small>Niveau ${e.lvl}</small>` : btn(`${fmt(e.coins)} ${COIN}`, { act: 'pchEmbaucher', data: { id }, size: 'sm', kind: state.money >= e.coins ? 'green' : '', title: `Embaucher : ${e.name}` })}</div>`)
            .join(''),
        peut,
    );
}

// ---------------- le mur des légendes ----------------
const poids = kg => (kg >= 1000 ? `${fmt(Math.round(kg / 100) / 10)} tonne${kg >= 2000 ? 's' : ''}` : `${fmt(kg)} kg`);
const indices = l => (G.pch().leg[l.id] || {}).ind || 0;
function legendes() {
    if (!G.pchLegOpen()) return '';
    const n = G.pchVues();
    const cases = LEGENDES.map(l => {
        const f = G.pch().leg[l.id] || {},
            vu = !!f.kg,
            haut = state.level < l.lvl;
        return `<button class="pick-cell ph-leg${vu ? '' : ' ombre'}" data-act="pchFiche" data-id="${l.id}"><svg viewBox="0 0 96 64" aria-hidden="true">${LEGENDES_ART[l.id]()}</svg><b>${vu ? l.name : '???'}</b><small>${vu ? poids(f.kg) : haut ? `Niveau ${l.lvl}` : `${indices(l)}/${LEG_INDICES} indices`}</small></button>`;
    }).join('');
    return foldCard('pchLegendes', ['ui', 'pchLegende'], 'Le mur des légendes', `${n} sur ${LEGENDES.length}`, `<p class="card-sub">Les bouteilles à la mer parlent d’eux. Trois indices, et vous savez où chercher. Chaque légende au mur : vos poissons se vendent 1 % plus cher${n ? ` (+${n} %)` : ''}.</p><div class="pick-grid ph-mur">${cases}</div>`);
}
defineSheet('pchFiche', {
    title: 'Une légende',
    render(o) {
        const l = LEGENDES.find(x => x.id === o.id);
        if (!l) return '';
        const f = G.pch().leg[l.id] || {},
            mer = MERS.find(m => m.id === l.mer).name,
            n = indices(l);
        const clues = l.clues.slice(0, f.kg ? 3 : n).map(c => `<p>${c}</p>`).join('');
        const suite = f.kg
            ? l.id === 'baleine' ? 'Elle vous a salué.' : `${poids(f.kg)}, rendu à la mer après la photo.`
            : state.level < l.lvl
              ? `Il se montrera à partir du niveau ${l.lvl}.`
              : l.id === 'baleine' && !n && (G.pchVues() < LEGENDES.length - 1 || G.pch().bateau.age < BATEAUX.length - 1)
                ? 'Elle ne vient saluer que La Belle Marée, quand toutes les autres légendes sont au mur.'
                : n < LEG_INDICES
                  ? `Il manque ${LEG_INDICES - n} indice${s(LEG_INDICES - n)}. Cherchez les bouteilles.`
                  : 'Il est sur votre prochaine carte, loin du port.';
        return `<div class="card center ph-fiche${f.kg ? '' : ' ombre'}"><svg class="ph-portrait" viewBox="0 0 96 64" aria-hidden="true">${LEGENDES_ART[l.id]()}</svg><div class="card-title">${f.kg ? `${l.name}, ${l.sorte}` : '???'}</div><div class="card-sub">${mer} · ${suite}</div></div>${clues ? `${section('Ce qu’on en dit')}<div class="card ph-dits">${clues}</div>` : ''}`;
    },
});

export const bateauBlocs = () =>
    G.pch().sortie
        ? [['sortie', enMer()], ['legendes', legendes()]]
        : [
              ['bateau', bateau()],
              ['partir', partir()],
              ['chantier', chantier()],
              ['equipage', equipage()],
              ['legendes', legendes()],
          ];

// ---------------- la marée et la pêche à pied ----------------
function maree() {
    if (!G.pchMareeOpen()) return '';
    const M = G.pchMaree(),
        P = G.pchPied();
    const tete = `<div class="nature-head">${ico(['ui', 'pchMaree'])}<div class="card-main"><div class="card-title">${M.name}</div><div class="card-sub">${
        P ? `La mer remonte dans ${timer(M.until)}.` : `Marée basse dans ${timer(G.pchBasseDans())}.${M.id === 'haute' ? ` Le bateau gagne ${SORTIE.hautePas} milles d’ici là.` : ''}`
    }</div></div></div><svg class="ph-mer" viewBox="0 0 320 44" role="img" aria-label="Hauteur de la mer">${plageScene(M.h)}</svg>`;
    if (!P) return `<div class="card nature-card">${tete}<p class="card-sub">Toutes les douze heures, la mer se retire et découvre le sable. On y creuse crevettes et écrevisses.</p></div>`;
    const reste = PIED.coups - P.vu.length;
    const sable = P.sol
        .map((x, i) => {
            const id = x.replace('*', ''),
                vu = P.vu.includes(i);
            const dedans = vu ? (id ? ico(id === 'coins' ? ['ui', 'coin'] : ['item', id]) : '') : x[0] === '*' ? ico(['ui', 'pchTrou']) : '';
            return `<button class="ph-sable${vu ? ' vu' : ''}" data-act="pchCreuser" data-i="${i}"${vu || !reste ? ' disabled' : ''} aria-label="${vu ? (id === 'coins' ? 'une bourse' : id ? nom(id) : 'rien') : x[0] === '*' ? 'Des trous dans le sable' : 'Du sable'}">${dedans}</button>`;
        })
        .join('');
    return `<div class="card nature-card">${tete}<div class="ph-plage">${sable}</div><p class="card-sub center">${reste ? `Encore ${reste} coup${s(reste)} de pelle. Les petits trous trahissent ce qui vit dessous.` : 'La plage est fouillée jusqu’à la prochaine marée basse.'}</p></div>`;
}

// ---------------- la criée ----------------
const ETAT = { la: 'Il écoute', hesite: 'Il hésite', parti: 'Parti' };
function criee() {
    if (!G.pchCrieeOpen()) return '';
    const C = G.pchCriee(),
        L = C.lot,
        q = CRIEE.qty(state.level);
    if (L) {
        const plus = Math.round((L.mult - 1) * 100);
        return `${section('La vente à la criée')}<div class="card center ph-criee"><div class="card-title">${qtyName(L.q, nom(L.id)).toLowerCase()}</div>
            <div class="ph-prix">${ico(['item', L.id], 'ico big')}<b>${fmt(G.pchLotPrix())}</b>${COIN}</div><div class="card-sub">${plus >= 0 ? `${plus} % de plus` : `${-plus} % de moins`} qu’au marché</div>
            <div class="ph-acheteurs">${CRIEE.buyers.map((v, i) => `<span class="${L.qui[i]}">${ico(['villager', v], 'ico big')}<b>${VILLAGERS[v].name}</b><small>${ETAT[L.qui[i]]}</small></span>`).join('')}</div>
            <div class="ph-gestes deux">${btn('Attendre', { act: 'pchAttendre' })}${btn('Adjuger', { act: 'pchVendreLot', kind: 'gold' })}</div>
            <p class="card-sub">Le prix monte tant qu’on vous écoute. Qui hésite peut partir ; s’il ne reste personne, le lot part à bas prix.</p></div>`;
    }
    const lots = C.left > 0 ? G.pchLots().slice(0, 6) : [];
    const sub = C.left <= 0 ? 'Vos trois lots sont passés. La vente rouvre demain.' : lots.length ? `Encore ${C.left} lot${s(C.left)} aujourd’hui. Choisissez ${q} poissons à présenter.` : `Il faut ${q} poissons de la même espèce pour faire un lot.`;
    return `${section('La vente à la criée')}${card({ icon: ['ui', 'pchCriee'], title: 'Les enchères du port', sub: `${sub}${C.best ? ` Votre record : ${fmt(C.best)} pièces.` : ''}` })}${
        lots.length ? `<div class="pick-grid">${lots.map(id => `<button class="pick-cell" data-act="pchPresenter" data-id="${id}"><span class="pc-art">${artImg('item', id)}</span><b>${nom(id)}</b><small>${fmt(state.inventory[id])} en grange</small></button>`).join('')}</div>` : ''
    }`;
}
export const merBlocs = () => (G.pecheFerme() ? [['maree', maree()], ['criee', criee()]] : []);

export function setupPecheFerme() {
    actions({
        pchApporter: (el, d) => G.pchApporter(d.id, el),
        pchConstruire: el => G.pchConstruire(el),
        pchMer: (el, d) => G.pchChoisirMer(d.id),
        pchPartir: el => G.pchPartir(el),
        pchAller: (el, d) => G.pchAller(+d.i, el),
        pchRentrer: el => G.pchRentrer(el),
        pchGeste: (el, d) => G.pchGeste(d.id, el),
        pchEmbaucher: (el, d) => G.pchEmbaucher(d.id),
        pchFiche: (el, d) => openSheet('pchFiche', { id: d.id }),
        pchCreuser: (el, d) => G.pchCreuser(+d.i, el),
        pchPresenter: (el, d) => G.pchPresenter(d.id, el),
        pchAttendre: el => G.pchAttendre(el),
        pchVendreLot: el => G.pchVendreLot(el),
    });
}
