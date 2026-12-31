// 1.298 : les écrans de la ferme de l'arboriculteur, dans Ferme | Verger : le vieil arbre, la cidrerie, les plants à livrer,
// et la forme d'un arbre dans sa fiche.
import { state } from '../../core/state.js';
import { fmt, s } from '../../core/format.js';
import { now } from '../../core/clock.js';
import { ITEMS } from '../../data/items.js';
import { VILLAGERS } from '../../data/village.js';
import { GRAFTS } from '../../data/orchard.js';
import { FORMES, FORME_RESIN, GESTES, AGES, CIDRE, CIDRE_FRUITS, FERMENTS, CUVEES, ENVIES, GARDE, PLANTS } from '../../data/arboferme.js';
import { bouteilleSvg, vieilArbreScene } from '../../art/verger/arboferme.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { art, artImg, ico } from '../icons.js';
import { bar, btn, card, costRow, empty, nextAsk, pips, section, segmented, timer } from '../kit.js';
import { foldCard } from '../fold.js';
import { defineLive } from '../app.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';

const BATIR = { hardwood: CIDRE.pressoir.hardwood, ironIngot: CIDRE.pressoir.ironIngot };
const COIN = ico(['ui', 'coin']);
const etoiles = n => `<span class="stars" aria-label="${n} étoile${s(n)}">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">${ico(['ui', 'star'])}</i>`).join('')}</span>`;
const qui = v => (VILLAGERS[v] ? VILLAGERS[v].name : '');
const pieces = n => ({ icon: ['ui', 'coin'], n, ok: state.money >= n });
const choses = need => Object.entries(need).map(([id, n]) => ({ icon: ['item', id], n, ok: (state.inventory[id] || 0) >= n }));

// ---------------- la forme, dans la fiche d'un arbre ----------------
export function formeCard(t, k, z) {
    if (z !== 'farm' || !G.formeCan(t)) return '';
    const F = G.formeOf(t);
    return `<div class="card ab-forme"><div class="card-title">Sa forme</div>
        <div class="card-sub">${F ? `${F.name}. ${F.text}` : 'Une seule forme par arbre. La première est offerte.'}</div>
        <div class="pick-grid ab-formes">${Object.entries(FORMES)
            .map(
                ([id, f]) => `<button class="pick-cell${t.fo === id ? ' on' : ''}" data-act="arboForme" data-k="${k}" data-id="${id}" aria-pressed="${t.fo === id}">
                <span class="pc-art">${art('plant', `${t.id}@${id}:2`)}</span><b>${f.name}</b><small>${f.text}</small>${t.fo && t.fo !== id ? costRow(choses({ resin: FORME_RESIN })) : ''}</button>`,
            )
            .join('')}</div></div>`;
}

// ---------------- le vieil arbre ----------------
function soinHtml() {
    const a = G.arbo().arbre,
        N = G.arbreNext();
    if (!N) {
        const j = G.arbreCadeauJours();
        return card({
            icon: ['item', 'graftGold'],
            title: 'Son cadeau de la semaine',
            sub: j ? `Un greffon rare, dans ${j} jour${s(j)}.` : 'Un greffon rare vous attend à son pied.',
            side: btn('Prendre', { act: 'arboCadeau', kind: j ? '' : 'gold', size: 'sm', disabled: !!j }),
        });
    }
    if (a.pts >= N.soins) return `<div class="card"><div class="card-main"><div class="card-title">Il est en pleine santé</div><div class="card-sub">Tous ses soins sont faits pour cet âge.</div></div></div>`;
    const fait = G.arbreSoigne();
    return `<div class="card ab-soin"><div class="card-title">Le soin du jour</div>
        <div class="card-sub">${fait ? 'Il a eu son soin. Revenez demain.' : `${G.arbreMal()[1]} Que lui faut-il ?`}</div>
        ${
            fait
                ? ''
                : `<div class="ab-gestes">${Object.entries(GESTES)
                      .map(([id, g]) => btn(`${g.name}${g.cost ? ` ${costRow(choses(g.cost))}` : ''}`, { act: 'arboSoin', data: { id }, size: 'sm', icon: g.icon }))
                      .join('')}</div>`
        }</div>`;
}
export function arbreHtml() {
    const age = G.arbreAge(),
        A = AGES[age],
        N = G.arbreNext(),
        a = G.arbo().arbre;
    const scene = `<div class="ab-scene"><svg viewBox="0 0 160 130" role="img" aria-label="${A.name}">${vieilArbreScene(age, G.season().id)}</svg></div>
        <div class="card center ab-age"><b>${A.name}</b><span class="card-sub">${A.text}</span>${A.rate ? `<span class="chip">${ico(['item', 'apple'])}Tous vos arbres vont ${A.rate} % plus vite</span>` : ''}</div>`;
    let suite = '';
    if (N) {
        const tot = state.level < N.lvl;
        const cadeaux = Object.keys(N.need)
            .map(id => {
                const g = a.given[id] || 0,
                    left = G.arbreReste(id);
                return `<div class="need-row">${ico(['item', id])}<b>${ITEMS[id].name}</b>${bar(g / N.need[id])}<small>${fmt(g)}/${fmt(N.need[id])}</small>${
                    left ? btn('Donner', { act: 'arboDon', data: { id }, size: 'sm', kind: (state.inventory[id] || 0) ? 'green' : '', disabled: tot || !(state.inventory[id] || 0) }) : ico(['ui', 'check'])
                }</div>`;
            })
            .join('');
        suite = `${section(`Son prochain âge : ${N.name.toLowerCase()}`)}
            <div class="card ab-suite">${tot ? `<p class="state-line">S’ouvre au niveau ${N.lvl}. Ses soins comptent déjà.</p>` : ''}
            <div class="need-row">${ico(['ui', 'heart'])}<b>Soins</b>${bar(a.pts / N.soins)}<small>${Math.min(a.pts, N.soins)}/${N.soins}</small></div>${cadeaux}
            <div class="card-sub">Ensuite, tous vos arbres iront ${N.rate} % plus vite.</div>
            ${btn(`Le faire grandir ${costRow([pieces(N.coins)])}`, { act: 'arboGrandir', kind: G.arbrePret() ? 'green' : '', wide: true, disabled: !G.arbrePret() })}</div>`;
    }
    const passes = AGES.slice(0, age).map(x => `<div class="need-row"><b>${x.name}</b><small>${x.text}</small></div>`);
    return `${scene}${soinHtml()}${suite}${passes.length ? foldCard('arbreAges', ['ui', 'orchardBook'], 'Ses âges', `${age + 1} sur ${AGES.length}`, passes.join('')) : ''}`;
}

// ---------------- la cidrerie ----------------
defineLive('tonneau', i => {
    const b = G.arbo().cidre.barrels[+i];
    return b ? Math.min(1, 1 - (b.end - now()) / 1000 / FERMENTS[b.ferm].time) : 0;
});
function tonneaux() {
    const C = G.arbo().cidre,
        p = G.tonneauPrix();
    return `<div class="ab-tonneaux${C.barrels.length > 2 ? ' quatre' : ''}">${C.barrels
        .map((b, i) => {
            const ok = G.tonneauPret(b);
            return `<div class="card ab-tonneau${ok ? ' on' : ''}">${ico(['ui', 'cidreTonneau'], 'ico big')}${
                !b
                    ? '<small>Vide</small>'
                    : ok
                      ? btn('Récupérer', { act: 'cidreTirer', data: { i }, kind: 'green', size: 'sm' })
                      : `${bar(0, '', `tonneau:${i}`)}<small>${FERMENTS[b.ferm].name} · ${timer(b.end)}</small>`
            }</div>`;
        })
        .join('')}${p ? `<div class="card ab-tonneau">${ico(['ui', 'cidreTonneau'], 'ico big pale')}${btn(`${fmt(p)} ${COIN}`, { act: 'cidreTonneau', size: 'sm', kind: state.money >= p ? 'green' : '', disabled: state.money < p, title: 'Un tonneau de plus' })}</div>` : ''}</div>`;
}
const MOTS = [['Sucré', 0], ['Vif', 1], ['Du corps', 2]];
function pressoir() {
    const C = G.arbo().cidre,
        g = G.gouter(C.draft, C.ferm),
        F = FERMENTS[C.ferm],
        pb = G.cidreBloque(),
        plein = C.draft.every(Boolean);
    const caisses = C.draft
        .map(
            (id, i) =>
                `<button class="pick-cell ab-caisse" data-act="cidreCaisse" data-i="${i}"><span class="pc-art">${id ? artImg('item', id) : ico(['ui', 'plus'])}</span><small>${id ? `${ITEMS[id].name} ×${CIDRE.crate}` : 'Une caisse'}</small></button>`,
        )
        .join('');
    const gout = g
        ? `<div class="ab-gout">${MOTS.map(([n, k]) => `<span>${n}</span><div class="ab-jauge"><i style="width:${Math.min(100, g.taste[k] * 20)}%"></i><u style="left:${F.aim[k] * 20}%"></u></div>`).join('')}</div>
            <p class="card-sub center">${g.mot}${plein ? '' : ' pour l’instant'}. Le trait marque l’équilibre d’un ${F.name.toLowerCase()}.</p>
            ${plein && g.known ? `<p class="center ab-connue">${C.found[g.known.id] ? g.known.name : 'Cet assemblage vous dit quelque chose…'}</p>` : ''}`
        : '<p class="card-sub center">Quatre caisses de dix fruits, dont deux au moins de pommes, de poires ou de coings.</p>';
    return `${section('Au pressoir')}<div class="card ab-pressoir"><div class="ab-caisses">${caisses}</div>
        ${segmented(Object.entries(FERMENTS).map(([id, x]) => [id, x.name]), C.ferm, 'cidreFerment')}
        <p class="card-sub center">${F.text}</p>${gout}
        <button class="ab-beaux" data-act="cidreBeaux" aria-pressed="${!!C.best}">${ico(['ui', C.best ? 'check' : 'star'])}${C.best ? 'Les plus beaux fruits partent d’abord' : 'Prendre les plus beaux fruits : meilleur cidre'}</button>
        ${pb && plein ? `<p class="state-line">${pb}</p>` : ''}
        ${btn(`Presser · ${G.cidreBottles()} bouteilles`, { act: 'cidrePresser', kind: pb ? '' : 'green', wide: true, disabled: !!pb, icon: ['ui', 'cidrePressoir'] })}
        ${plein ? `<div class="center ab-vider">${btn('Vider', { act: 'cidreVider', kind: 'ghost', size: 'sm' })}</div>` : ''}</div>
        ${
            G.pressoirOpen()
                ? card({
                      icon: ['ui', 'cidrePressoir'],
                      title: 'Le grand pressoir',
                      sub: `${CIDRE.bigBottles} bouteilles par pressée au lieu de ${CIDRE.bottles}, avec les mêmes fruits.`,
                      body: btn(`Construire ${costRow([pieces(CIDRE.pressoir.coins), ...choses(BATIR)])}`, { act: 'cidreGrand', kind: 'green', wide: true, disabled: state.money < CIDRE.pressoir.coins || choses(BATIR).some(x => !x.ok) }),
                  })
                : ''
        }`;
}
const flacon = c => `<span class="ab-flacon">${bouteilleSvg(G.cidreCouleur(c.crates))}</span>`;
function clients() {
    if (!G.cidreClientsOpen()) return '';
    const l = G.ensureClients(),
        C = G.arbo().cidre;
    return `${section('Ils voudraient')}<div class="card ab-clients">${l
        .map((o, i) => {
            const b = G.pourClient(o),
                e = ENVIES.find(x => x.id === o.envie);
            return `<div class="cut-row">${ico(['villager', o.who], 'ico big')}<span class="br-txt"><b>${qui(o.who)} · ${o.n} bouteilles</b><small>${e.text[0].toUpperCase() + e.text.slice(1)}</small></span><span class="ab-actes">${btn(b ? `${fmt(G.clientPaie(o, b[1]))} ${COIN}` : 'Livrer', { act: 'cidreLivre', data: { i }, kind: b ? 'green' : '', size: 'sm', disabled: !b, title: 'Livrer' })}${btn('Passer', { act: 'cidrePasse', data: { i }, kind: 'ghost', size: 'sm' })}</span></div>`;
        })
        .join('')}${l.length < 3 ? nextAsk(C.next, 'Prochaine demande') : ''}</div>`;
}
function cave() {
    const st = G.cidreStock();
    const C = G.arbo().cidre;
    const garde = G.gardeOpen()
        ? foldCard(
              'cidreGarde',
              ['ui', 'cidreTonneau'],
              'Le cellier',
              C.garde.length ? `${C.garde.length} sur ${GARDE.lots}` : 'vide',
              `<p class="card-sub">Un doux gagne 20 % en 2 jours, un demi-sec 40 % en 4 jours, un brut 60 % en 6 jours. Ensuite, il ne bouge plus.</p>${C.garde
                  .map((l, i) => `<div class="cut-row">${flacon(l)}<span class="br-txt"><b>${esc(G.cidreNom(l))}</b><small>${l.n} bouteille${s(l.n)} · +${Math.round(G.gardePlus(l) * 100)} %${G.gardeMure(l) ? ', à point' : ''}</small></span>${btn(`${fmt(G.gardePrix(l))} ${COIN}`, { act: 'gardeVendre', data: { i }, kind: G.gardeMure(l) ? 'gold' : '', size: 'sm', title: 'Vendre' })}</div>`)
                  .join('')}`,
              G.gardesMures() > 0,
          )
        : '';
    return `${section('Vos bouteilles')}${
        st.length
            ? st
                  .map(([k, x]) =>
                      `<div class="card ab-cidre">${flacon(x)}<div class="card-main"><div class="card-title">${esc(G.cidreNom(x))}</div>${etoiles(G.cidreStars(x.score))}<div class="card-sub">${fmt(x.n)} bouteille${s(x.n)} · ${fmt(G.cidrePrix(x))} ${COIN} pièce</div></div><div class="ab-actes">${btn(`Vendre (${Math.min(6, x.n)})`, { act: 'cidreVendre', data: { key: k, n: 6 }, kind: 'gold', size: 'sm' })}${G.gardeOpen() ? btn('Garder', { act: 'cidreGarder', data: { key: k }, size: 'sm' }) : ''}</div></div>`,
                  )
                  .join('') + (st.some(([, x]) => G.cidrePrix(x) < x.value * 0.9) ? '<p class="card-sub center">Le prix baisse quand on vend beaucoup du même cidre, puis il remonte.</p>' : '')
            : empty('Aucune bouteille. Remplissez les quatre caisses du pressoir.')
    }${garde}`;
}
function coupe() {
    if (!G.coupeOpen()) return '';
    const c = G.arbo().cidre.coupe,
        fait = G.coupeFaite(),
        m = G.arbo().cidre.medals;
    const body = fait
        ? `<div class="basket-board"><div class="you"><b>Vous</b><span>${c.note} · ${c.rang}${c.rang === 1 ? 'er' : 'e'}</span></div>${[...c.rivaux]
              .sort((a, b) => b.note - a.note)
              .map(r => `<div><b>${r.name}</b><span>${r.note}</span></div>`)
              .join('')}</div><p class="card-sub center">${esc(c.nom)}${c.coins ? ` : ${fmt(c.coins)} pièces${c.graft ? ` et un ${c.graft}` : ''}` : ''}. Prochaine coupe à la saison suivante.</p>`
        : `<p class="card-sub">Une bouteille par saison, face à quatre fermes voisines. L’équilibre et la beauté des fruits font la note.</p>${btn('Choisir une bouteille', { act: 'open', data: { sheet: 'coupeCidre' }, kind: G.coupePrete() ? 'green' : '', wide: true, disabled: !G.coupePrete() })}`;
    return foldCard('coupeCidre', ['ui', 'trophy'], 'La coupe des cidres', fait ? `${c.rang}${c.rang === 1 ? 'er' : 'e'} cette saison` : m[0] ? `${m[0]} victoire${s(m[0])}` : 'Cette saison', body, G.coupePrete());
}
function carnet() {
    const C = G.arbo().cidre,
        n = G.cuveesTrouvees(),
        T = G.cuveePalier();
    const body = `${
        T
            ? `<div class="cp-tier"><span>Prochaine récompense à <b>${T.n}</b> cuvées : ${fmt(T.coins)}${COIN} · 1${ico(['item', GRAFTS[T.graft].item])}</span>${btn('Réclamer', { act: 'cidreCarnet', kind: 'gold', size: 'sm', disabled: !G.cuveePrete() })}</div>`
            : '<div class="cp-tier"><span>Toutes les cuvées sont trouvées. Bravo !</span></div>'
    }${CUVEES.map(c => {
        const ok = C.found[c.id],
            lvl = G.cuveeLvl(c);
        return `<div class="cut-row">${ok ? flacon({ crates: Object.entries(c.mix).flatMap(([id, k]) => Array(k).fill(id)) }) : ico(['ui', lvl > state.level ? 'lock' : 'cidreBouteille'], 'ico pale')}<span class="br-txt"><b>${ok || lvl <= state.level ? c.name : `Niveau ${lvl}`}</b><small>${
            ok ? `${Object.entries(c.mix).map(([id, k]) => `${k} ${ico(['item', id])}`).join(' ')} · ${FERMENTS[c.ferm].name.toLowerCase()}` : lvl <= state.level ? c.hint : 'Un de ses fruits ne pousse pas encore.'
        }</small></span></div>`;
    }).join('')}`;
    return foldCard('cidreCarnet', ['ui', 'orchardBook'], 'Le carnet des cuvées', `${n} sur ${CUVEES.length}`, body, G.cuveePrete());
}
export const cidreBlocs = () => [
    ['tonneaux', tonneaux()],
    ['pressoir', pressoir()],
    ['clients', clients()],
    ['bouteilles', cave()],
    ['coupe', coupe()],
    ['cuvees', carnet()],
];

defineSheet('cidreFruit', {
    title: 'Une caisse de fruits',
    render(o) {
        const cur = G.arbo().cidre.draft[+o.i];
        const l = G.cidreFruits();
        const cell = id => {
            const f = CIDRE_FRUITS[id],
                n = state.inventory[id] || 0;
            return `<button class="pick-cell${cur === id ? ' on' : ''}${n < CIDRE.crate ? ' short' : ''}" data-act="cidreMet" data-i="${o.i}" data-id="${id}"><span class="pc-art">${artImg('item', id)}</span><b>${ITEMS[id].name}</b><small>${fmt(n)} en grange</small><span class="ab-mini">${[f.s, f.v, f.c].map((x, k) => `<span>${MOTS[k][0]}</span>${pips(x, 5)}`).join('')}</span></button>`;
        };
        return `${section('Les fruits à cidre', '<small>deux caisses au moins</small>')}<div class="pick-grid ab-fruits">${l.filter(id => CIDRE_FRUITS[id].base).map(cell).join('')}</div>
            ${section('Pour le goût')}<div class="pick-grid ab-fruits">${l.filter(id => !CIDRE_FRUITS[id].base).map(cell).join('')}</div>`;
    },
});
defineSheet('coupeCidre', {
    title: 'La coupe des cidres',
    render() {
        const l = G.cidreStock();
        if (G.coupeFaite() || !l.length) return empty('Rien à présenter pour le moment.');
        return `<p class="card-sub center">Choisissez la bouteille à présenter. Le jury la garde.</p>${[...l]
            .sort((a, b) => b[1].score - a[1].score)
            .map(([k, x]) => `<div class="card ab-cidre">${flacon(x)}<div class="card-main"><div class="card-title">${esc(G.cidreNom(x))}</div>${etoiles(G.cidreStars(x.score))}</div>${btn('Présenter', { act: 'coupePresenter', data: { key: k }, kind: 'green', size: 'sm' })}</div>`)
            .join('')}`;
    },
});

// ---------------- les plants à livrer, sous le verger ----------------
export function plantsCard() {
    if (!G.plantsOpen()) return '';
    const l = G.ensurePlants(),
        P = G.arbo().plants,
        pret = G.plantsPrets();
    const body = `<p class="card-sub">On vient chercher chez vous de jeunes arbres. Une bouture simple, prise sur un arbre abattu après 50 fruits. Tous les ${PLANTS.graftEvery} plants, Odile vous donne un greffon rare (${P.done} livré${s(P.done)}).</p>${l
        .map((o, i) => {
            const ok = G.pourPlant(o) >= 0;
            return `<div class="cut-row">${ico(['item', o.id], 'ico big')}<span class="br-txt"><b>${ITEMS[o.id].seedName}</b><small>Pour ${qui(o.who)} · bouture de ${o.mat} fruits ou plus</small></span>${btn('Passer', { act: 'plantPasse', data: { i }, kind: 'ghost', size: 'sm' })}${btn(`${fmt(o.pay)} ${COIN}`, { act: 'plantLivre', data: { i }, kind: ok ? 'green' : '', size: 'sm', disabled: !ok, title: 'Livrer' })}</div>`;
        })
        .join('')}${l.length < PLANTS.max ? nextAsk(P.next, 'Prochaine demande') : ''}`;
    return foldCard('plantsLivrer', ['item', 'cutting'], 'Les plants à livrer', pret ? `${pret} à livrer` : `${l.length} demande${s(l.length)}`, body, pret > 0);
}

export function setupArboFerme() {
    actions({
        arboForme: (el, d) => G.donnerForme(+d.k, d.id, el),
        arboSoin: (el, d) => G.soignerArbre(d.id, el),
        arboDon: (el, d) => G.donnerArbre(d.id, el),
        arboGrandir: el => G.grandirArbre(el),
        arboCadeau: el => G.prendreCadeau(el),
        cidreCaisse: (el, d) => openSheet('cidreFruit', { i: +d.i }),
        cidreMet: (el, d) => G.choisirCaisse(+d.i, d.id) && closeSheet('cidreFruit'),
        cidreVider: () => G.arbo().cidre.draft.forEach((x, i) => G.choisirCaisse(i, null)),
        cidreFerment: (el, d) => G.choisirFerment(d.v),
        cidreBeaux: () => G.basculerBeaux(),
        cidrePresser: el => G.presser(el),
        cidreTirer: (el, d) => G.tirer(+d.i, el),
        cidreTonneau: () => G.acheterTonneau(),
        cidreGrand: el => G.acheterPressoir(el),
        cidreVendre: (el, d) => G.vendreCidre(d.key, +d.n, el),
        cidreGarder: (el, d) => G.garder(d.key, el),
        gardeVendre: (el, d) => G.vendreGarde(+d.i, el),
        cidreLivre: (el, d) => G.servirClient(+d.i, el),
        cidrePasse: (el, d) => G.passerClient(+d.i),
        cidreCarnet: el => G.claimCuvees(el),
        coupePresenter: (el, d) => G.concourir(d.key, el) && closeSheet('coupeCidre'),
        plantLivre: (el, d) => G.livrerPlant(+d.i, el),
        plantPasse: (el, d) => G.passerPlant(+d.i),
    });
}
