// La ferme du cuisinier, dans Atelier | Comptoir › Restaurant : l'ardoise du jour, la carte de la semaine, la cuisine,
// les habitués, le critique et la brigade. Le banquet de la vallée a son tiroir.
import { state } from '../../core/state.js';
import { emit } from '../../core/bus.js';
import { fmt, formatDuration, s } from '../../core/format.js';
import { now } from '../../core/clock.js';
import { ITEMS } from '../../data/items.js';
import { MACHINES, RECIPES } from '../../data/machines.js';
import { VILLAGERS } from '../../data/village.js';
import { BANQUET, BRIGADE, CAHIER, CRITIQUE, CUISI, ENVIES_CUISINE, HABITUE, HABITUES, RESTO, SERVICES, TABLEES } from '../../data/cuisiferme.js';
import { sprite } from '../../art/index.js';
import { banquetScene, cuisineScene } from '../../art/cuisine/cuisiferme.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { artImg, ico } from '../icons.js';
import { bar, btn, card, costRow, empty, emptyGo, section, timer } from '../kit.js';
import { foldCard } from '../fold.js';
import { listBar, matchQ, noHit, page, queryOf } from '../pager.js';
import { closeSheet, defineSheet } from '../sheets.js';

const COIN = () => ico(['ui', 'coin']);
const inv = id => state.inventory[id] || 0;
const dessin = (kind, id) => sprite(kind, id).replace(/^<svg[^>]*>|<\/svg>$/g, '');
const etoiles = n => `<span class="stars" aria-label="${n} étoile${s(n)} sur 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}">${ico(['ui', 'star'])}</i>`).join('')}</span>`;
const pct = x => `${Math.round(x * 100)} %`;
const nuit = () => state.gameTimeMinutes >= 1200 || state.gameTimeMinutes < 360;

// ---------------- la scène ----------------
function sceneHtml() {
    const A = G.cuisi().ardoise,
        r = G.cuisi().resto,
        ouvert = G.cuRestoOpen() && r.open,
        plat = G.cuArdoiseFaite() && A.id ? dessin('item', A.id) : '';
    // à table : d'abord les habitués les plus fidèles
    const qui = [...HABITUES].sort((a, b) => G.cuVisites(b.id) - G.cuVisites(a.id)).map(h => h.id);
    const n = !G.cuRestoOpen() ? (G.cuArdoiseFaite() ? 2 : 0) : ouvert && G.cuPortions() ? (r.terrasse ? 4 : 2) : 0;
    return `<div class="cu-scene"><svg viewBox="0 0 160 104" role="img" aria-label="${G.cuRestoOpen() ? 'Votre restaurant' : 'Votre table, dehors'}">${cuisineScene(!G.cuRestoOpen() ? 0 : r.terrasse ? 2 : 1, { saison: G.season().id, nuit: nuit(), plat, clients: qui.slice(0, n).map(v => dessin('villager', v)) })}</svg></div>`;
}

// ---------------- l'ardoise ----------------
function ardoiseHtml() {
    const A = G.cuisi().ardoise;
    if (G.cuArdoiseFaite())
        return card({
            icon: ['item', A.id],
            title: `À l’ardoise : ${ITEMS[A.id].name}`,
            sub: `${A.n} assiette${s(A.n)} servie${s(A.n)}${A.regal ? ', et c’était l’envie du jour' : ''}. Revenez demain pour un autre plat.`,
        });
    const la = G.cuEnGrange().length;
    return `<div class="card cu-jour"><div class="card-title">Le plat du jour</div>
        <p class="card-sub">${ENVIES_CUISINE[G.cuEnvie()].jour}</p>
        ${la ? btn('Choisir le plat du jour', { act: 'open', data: { sheet: 'cuArdoise' }, kind: 'green', wide: true, icon: ['ui', 'cuArdoise'] }) : emptyGo('Aucun plat en grange pour l’instant.', 'Cuisiner', 'machines/workshop')}</div>`;
}
function cahierHtml() {
    const n = G.cuPages(),
        T = G.cuCahierPalier(),
        l = Object.keys(G.cuisi().ardoise.pages);
    const body = `<p class="card-sub">Chaque plat que vous servez, à l’ardoise ou au restaurant, entre au cahier.</p>${
        T
            ? `<div class="need-row"><b>${T.n} plats</b>${bar(n / T.n)}<small>${n}/${T.n}</small>${btn('Réclamer', { act: 'cuCahier', kind: 'gold', size: 'sm', disabled: !G.cuCahierPret() })}</div><p class="card-sub">${fmt(T.coins)} ${COIN()} et vos plats payés ${pct(T.pay)} de plus, à l’ardoise et au restaurant.</p>`
            : `<p class="card-sub">Le cahier est rempli : vos plats se paient ${pct(CAHIER[CAHIER.length - 1].pay)} de plus.</p>`
    }${l.length ? `<div class="cu-pages">${l.slice(-24).map(id => `<span title="${ITEMS[id].name}">${ico(['item', id])}</span>`).join('')}</div>${l.length > 24 ? `<p class="card-sub center">Et ${l.length - 24} de plus.</p>` : ''}` : ''}`;
    return foldCard('cuCahier', ['ui', 'cuCahier'], 'Le cahier des plats', `${n} plat${s(n)}`, body, G.cuCahierPret());
}

// ---------------- la carte de la semaine ----------------
const etoilesHtml = l => `<div class="cu-etoiles">${l.map(x => `<div class="${x.ok ? 'ok' : ''}">${ico(['ui', x.ok ? 'check' : 'star'])}<span>${x.text}</span></div>`).join('')}</div>`;
// les habitués dont on connaît déjà le goût, et que cette carte fait venir
function attendus(ids) {
    const l = G.cuHabituesOpen() ? G.cuAttires([...ids, G.cuisi().resto.maison]).filter(h => G.cuVisites(h.id)) : [];
    return l.length ? `<div class="cu-viendront"><small>Ils viendront</small>${l.map(h => `<span title="${VILLAGERS[h.id].name}">${ico(['villager', h.id])}</span>`).join('')}</div>` : '';
}
function composer() {
    const r = G.cuisi().resto,
        places = G.cuPlaces(),
        l = G.cuEtoiles(),
        plein = G.cuCartePleine();
    const lignes = places
        .map((p, i) => {
            const id = r.draft[i];
            return `<button class="cu-ligne" data-act="open" data-sheet="cuPlat" data-i="${i}">${id ? ico(['item', id], 'ico big') : ico(['ui', 'plus'], 'ico big')}<span class="br-txt"><small>${SERVICES[p]}</small><b>${id ? ITEMS[id].name : 'Choisir un plat'}</b></span>${id ? `<small>×${fmt(inv(id))}</small>` : ''}</button>`;
        })
        .join('');
    return `${section('La carte de la semaine')}<div class="card cu-carte"><div class="cut-row"><p class="card-sub">${places.length} plats pour toute la semaine. Elle ne change plus avant lundi.</p>${btn('Proposer', { act: 'cuAuto', kind: 'gold', size: 'sm' })}</div>
        <div class="cu-lignes">${lignes}</div>
        ${r.draft.some(Boolean) ? etoilesHtml(l.filter(x => x.id !== 'beaute')) + attendus(r.draft) : ''}
        ${btn('Ouvrir avec cette carte', { act: 'cuOuvrir', kind: plein ? 'green' : '', wide: true, disabled: !plein, icon: ['ui', 'cuCarte'] })}${r.open ? `<div class="center">${btn('Garder la carte actuelle', { act: 'cuAnnuler', kind: 'ghost', size: 'sm' })}</div>` : ''}</div>`;
}
function cuisine() {
    const r = G.cuisi().resto,
        l = G.cuEtoiles(),
        n = l.filter(x => x.ok).length,
        max = G.cuPortionsMax(),
        reste = G.cuAGarnir(),
        vide = !G.cuPortions();
    const plats = r.plats
        .map(p => {
            const m = G.cuPeutGarnir(p);
            return `<div class="cut-row cu-plat">${ico(['item', p.id], 'ico big')}<span class="br-txt"><b>${p.slot === 'maison' ? esc(G.cuNomMaison()) : ITEMS[p.id].name}</b><small>${p.slot === 'maison' ? 'Plat de la maison · ' : ''}${p.n ? `${p.n}/${max} portions · ${fmt(G.cuPrixPlat(p))} ${COIN()} pièce` : 'Plus une portion'}</small>${bar(p.n / max, 'thin')}</span>${btn(m ? `+${m}` : 'Garnir', { act: 'cuGarnir', data: { id: p.id }, size: 'sm', kind: m ? 'green' : '', disabled: !m, title: `Garnir ${ITEMS[p.id].name}` })}</div>`;
        })
        .join('');
    return `<div class="card cu-caisse"><div class="cut-row"><span class="br-txt"><b>${fmt(r.caisse)} ${COIN()} en caisse</b><small>${r.clients} client${s(r.clients)} servi${s(r.clients)}${r.rates ? ` · ${fmt(r.rates)} reparti${s(r.rates)} sans manger` : ''}</small></span>${btn('Encaisser', { act: 'cuEncaisser', kind: 'gold', disabled: !r.caisse })}</div>
        ${vide ? '<p class="state-line">La cuisine est vide. Garnissez vos plats pour rouvrir.</p>' : `<p class="card-sub">Un client toutes les ${formatDuration(Math.round(G.cuRythme()))}. De quoi servir pendant ${formatDuration(G.cuTient())}.</p>`}</div>
        ${section('La carte de la semaine', etoiles(n))}
        <div class="card cu-cuisine">${plats}${reste > 1 ? btn(`Tout garnir (${reste})`, { act: 'cuGarnirTout', kind: 'green', wide: true }) : ''}
        <p class="card-sub center">Changement de carte dans ${timer(G.cuFinSemaine())}.</p></div>
        ${foldCard('cuEtoiles', ['ui', 'star'], 'Les étoiles de la carte', `${n} sur 5`, `<p class="card-sub">Chaque étoile fait payer vos plats 10 % de plus et vaut plus d’éloges.</p>${etoilesHtml(l)}`)}`;
}
function carteHtml() {
    const r = G.cuisi().resto;
    if (!G.cuRestoOpen()) return '';
    if (!r.open || r.draft.some(Boolean)) return composer();
    const lundi = G.cuCartePerime()
        ? `<div class="card"><div class="card-title">Une nouvelle semaine</div><p class="card-sub">Vos clients connaissent cette carte par cœur. Elle continue, mais sans l’étoile des nouveautés.</p>${btn('Changer la carte', { act: 'cuAuto', kind: 'gold', wide: true, icon: ['ui', 'cuCarte'] })}</div>`
        : '';
    return lundi + cuisine();
}

// ---------------- les habitués, le critique, la maison, la brigade ----------------
function habitues() {
    if (!G.cuHabituesOpen()) return '';
    const ronds = HABITUES.filter(h => G.cuVisites(h.id) >= HABITUE.rond).length;
    const body = `<p class="card-sub">Chacun a son goût. Mettez-le à la carte, et il viendra une fois par jour au plus. À ${HABITUE.rond} repas, il a son rond de serviette ; à ${HABITUE.table}, une table à son nom. Chaque fois, tous vos plats se paient 1 % de plus.</p>${HABITUES.map(h => {
        const n = G.cuVisites(h.id),
            but = n < HABITUE.rond ? HABITUE.rond : HABITUE.table;
        return `<div class="cut-row">${ico(['villager', h.id], 'ico big')}<span class="br-txt"><b>${VILLAGERS[h.id].name}</b><small>${n ? `Aime ${ENVIES_CUISINE[h.gout].mot}` : `« ${h.indice} »`}</small>${n >= HABITUE.table ? '' : bar(n / but, 'thin')}</span>${n >= HABITUE.rond ? ico(['ui', 'cuRond'], 'ico big') : ''}<small class="cu-n">${n >= HABITUE.table ? 'Sa table' : `${n}/${but}`}</small></div>`;
    }).join('')}`;
    return foldCard('cuHabitues', ['ui', 'cuRond'], 'Les habitués', `${ronds} rond${s(ronds)} de serviette`, body);
}
const REPROCHES = {
    stock: 'Dommage que la moitié de la carte manquait en cuisine.',
    ateliers: 'Mais tout sort un peu du même four.',
    saison: 'Mais où sont passés les légumes de saison ?',
    jardin: 'Mais rien pour qui laisse la viande de côté.',
    neufs: 'Mais je connaissais déjà cette carte.',
    beaute: 'Les assiettes, elles, pourraient être plus belles.',
};
const avis = a =>
    a.ferme
        ? 'J’ai trouvé la cuisine vide. J’ai mangé une pomme sur le banc d’en face. Je repasserai.'
        : `${ITEMS[a.plat].name} : ${a.note >= 18 ? 'j’en ai parlé tout le long du retour.' : a.note >= 14 ? 'j’ai fini l’assiette, puis le pain.' : a.note >= 10 ? 'c’était bon, sans plus.' : 'je m’attendais à mieux.'} ${a.reproche ? REPROCHES[a.reproche] : 'Je n’ai rien trouvé à redire, et j’ai cherché.'}`;
function critique() {
    if (!G.cuCritiqueOpen()) return '';
    const r = G.cuisi().resto,
        neuf = G.cuArticleNeuf(),
        a = r.articles[0];
    return card({
        icon: ['ui', 'cuCritique'],
        title: neuf ? 'Le critique est passé' : 'Le critique',
        sub: neuf ? 'Son article vient de paraître.' : a ? `Dernier article : ${a.ferme ? 'cuisine vide' : `${a.note}/20`}. Meilleure note : ${r.record || 0}/20.` : 'Il passe sans prévenir, une fois par semaine environ. Gardez la cuisine garnie.',
        side: a ? btn('Lire', { act: 'open', data: { sheet: 'cuArticles' }, kind: neuf ? 'gold' : '', size: 'sm' }) : '',
    });
}
function maison() {
    if (!G.cuMaisonOpen() || !G.cuisi().resto.open) return '';
    const id = G.cuisi().resto.maison;
    return card({
        icon: id ? ['item', id] : ['ui', 'cuCarte'],
        title: id ? esc(G.cuNomMaison()) : 'Le plat de la maison',
        sub: id ? 'Le plat de la maison. Il reste à la carte toute l’année.' : `Un plat servi ${RESTO.maison.served} fois peut rester à la carte toute l’année, payé ${pct(RESTO.maison.pay)} de plus.`,
        side: `<span class="cu-actes">${btn(id ? 'Changer' : 'Choisir', { act: 'open', data: { sheet: 'cuMaison' }, size: 'sm', kind: id || !G.cuPourMaison().length ? '' : 'green', disabled: !G.cuPourMaison().length })}${id ? btn('Nommer', { act: 'open', data: { sheet: 'rename', kind: 'cuMaison', id: 0 }, size: 'sm', kind: 'ghost' }) : ''}</span>`,
    });
}
function brigade() {
    if (!G.cuBrigadeOpen()) return '';
    const tot = Object.keys(BRIGADE).reduce((a, k) => a + G.cuPoste(k), 0),
        max = Object.values(BRIGADE).reduce((a, b) => a + b.prix.length, 0);
    const body = Object.entries(BRIGADE)
        .map(([k, b]) => {
            const n = G.cuPoste(k),
                p = G.cuPostePrix(k);
            return `<div class="cut-row">${ico(b.icon, 'ico big')}<span class="br-txt"><b>${b.name}${n ? ` · ${n}/${b.prix.length}` : ''}</b><small>${b.text[0].toUpperCase() + b.text.slice(1)}${b.prix.length > 1 ? ', à chaque échelon' : ''}.</small></span>${p ? btn(`${fmt(p)} ${COIN()}`, { act: 'cuEmbaucher', data: { id: k }, size: 'sm', kind: state.money >= p ? 'green' : '', disabled: state.money < p, title: n ? 'Faire monter d’un échelon' : 'Embaucher' }) : ico(['ui', 'check'])}</div>`;
        })
        .join('');
    return foldCard('cuBrigade', ['ui', 'toque'], 'La brigade', `${tot} sur ${max}`, body);
}
function terrasse() {
    if (!G.cuTerrasseOpen()) return '';
    const { coins, ...need } = RESTO.prixTerrasse;
    return card({
        icon: ['ui', 'cuResto'],
        title: 'La terrasse',
        sub: 'Un plat et un dessert de plus à la carte, et un quart d’attente en moins entre deux clients.',
        body: btn(`Construire ${costRow([{ icon: ['ui', 'coin'], n: coins, ok: state.money >= coins }, ...Object.entries(need).map(([id, n]) => ({ icon: ['item', id], n, ok: inv(id) >= n }))])}`, { act: 'cuTerrasse', kind: 'green', wide: true, disabled: !G.cuTerrassePeut() }),
    });
}
function banquetCard() {
    if (!G.cuBanquetOpen())
        return G.cuEloges()
            ? card({ icon: ['ui', 'cuBanquet'], title: `${fmt(G.cuEloges())} éloge${s(G.cuEloges())} reçu${s(G.cuEloges())}`, sub: `Le village parle de votre cuisine. Vos éloges compteront pour le banquet de la vallée, au niveau ${CUISI.banquet}.` })
            : '';
    const n = G.cuisi().banquet.n,
        p = G.cuTableePrete() || G.cuPanierPret();
    return card({
        icon: ['ui', 'cuBanquet'],
        title: 'Le banquet de la vallée',
        sub: n >= TABLEES.length ? 'Toute la vallée s’en souvient.' : `${n} tablée${s(n)} sur ${TABLEES.length} · ${fmt(G.cuEloges())} éloges reçus`,
        side: btn('Voir', { act: 'open', data: { sheet: 'cuBanquet' }, kind: p ? 'gold' : '', size: 'sm' }),
    });
}

export const restoBlocks = () => [
    ['cuScene', sceneHtml()],
    ['cuArdoise', ardoiseHtml()],
    ['cuCarte', carteHtml()],
    ['cuCritique', critique()],
    ['cuBanquet', banquetCard()],
    ['cuTerrasse', terrasse()],
    ['cuMaison', maison()],
    ['cuHabitues', habitues()],
    ['cuBrigade', brigade()],
    ['cuCahier', cahierHtml()],
];

// ---------------- les tiroirs ----------------
// une liste de plats : la recherche au-delà de douze, quinze vignettes par page
const chercher = (key, n) => (n > 12 ? listBar(key, { search: 'Chercher un plat' }) : '');
function vignettes(key, l, cell) {
    const q = queryOf(key),
        pg = page(key, l.filter(id => matchQ(q, ITEMS[id].name)), 15, { foot: true });
    return pg.items.length ? `${pg.top}<div class="pick-grid">${pg.items.map(cell).join('')}</div>${pg.more}` : noHit(key);
}
const cellule = (id, act, data, petit, cls = '') => `<button class="pick-cell${cls}" data-act="${act}" ${data} data-id="${id}"><span class="pc-art">${artImg('item', id)}</span><b>${ITEMS[id].name}</b><small>${petit}</small></button>`;
defineSheet('cuArdoise', {
    title: 'Le plat du jour',
    render() {
        if (G.cuArdoiseFaite()) return empty('Le plat du jour est déjà servi. Revenez demain.');
        const envie = G.cuEnvie();
        const tous = G.cuEnGrange().sort((a, b) => G.cuGouts(b).includes(envie) - G.cuGouts(a).includes(envie) || G.cuNouveau(b) - G.cuNouveau(a));
        return [
            ['envie', `<p class="card-sub">${ENVIES_CUISINE[envie].jour} Les plats qui conviennent sont en tête.</p>`],
            ['search', chercher('cuArdoise', tous.length)],
            [
                'cells',
                vignettes('cuArdoise', tous, id => {
                    const e = G.cuArdoiseEssai(id);
                    return cellule(id, 'cuEcrire', '', `${e.n} assiette${s(e.n)} · ${e.eloges} éloge${s(e.eloges)}${G.cuNouveau(id) ? ' · nouveau' : ''}`, e.regal ? ' on' : '');
                }),
            ],
        ];
    },
});
defineSheet('cuPlat', {
    title: o => SERVICES[G.cuPlaces()[+o.i]] || 'Un plat',
    render(o) {
        const place = G.cuPlaces()[+o.i],
            cur = G.cuisi().resto.draft[+o.i],
            avant = G.cuisi().resto.avant;
        const tous = G.cuPourPlace(place).sort((a, b) => (inv(b) > 0) - (inv(a) > 0));
        return [
            ['cur', cur ? btn(`Retirer : ${ITEMS[cur].name}`, { act: 'cuMet', data: { i: o.i, id: '' }, kind: 'ghost', size: 'sm', wide: true }) : ''],
            ['search', chercher('cuPlat' + place, tous.length)],
            ['cells', tous.length ? vignettes('cuPlat' + place, tous, id => cellule(id, 'cuMet', `data-i="${o.i}"`, `${fmt(inv(id))} en grange · ${MACHINES[RECIPES[id].machine].name}${avant.includes(id) ? ' · déjà vu' : ''}`)) : empty('Aucun plat de ce genre pour l’instant.')],
        ];
    },
});
defineSheet('cuMaison', {
    title: 'Le plat de la maison',
    render() {
        const l = G.cuPourMaison(),
            r = G.cuisi().resto;
        return [
            ['txt', `<p class="card-sub">Un plat servi ${RESTO.maison.served} fois au restaurant peut devenir celui de la maison. Il ne doit pas être sur la carte de la semaine.</p>`],
            ['search', chercher('cuMaison', l.length)],
            ['cells', l.length ? vignettes('cuMaison', l, id => cellule(id, 'cuMaison', '', `servi ${fmt(r.servis[id])} fois`, r.maison === id ? ' on' : '')) : empty('Aucun plat n’a encore été servi assez souvent.')],
        ];
    },
});
defineSheet('cuArticles', {
    title: 'Ce qu’en dit le critique',
    open: () => G.cuLire(),
    render() {
        const l = G.cuisi().resto.articles;
        if (!l.length) return empty('Il n’est pas encore venu.');
        return l
            .map(
                a => `<div class="card cu-article${a.note >= CRITIQUE.cadre ? ' cadre' : ''}"><div class="cu-note"><b>${a.ferme ? '–' : a.note}</b><small>${a.ferme ? 'sans note' : 'sur 20'}</small></div><div class="card-main"><p>« ${avis(a)} »</p><small>${a.ferme ? 'Il repassera dans deux jours.' : `${fmt(a.coins)} ${COIN()} en caisse · ${a.eloges} éloge${s(a.eloges)}`} · il y a ${ilya(a.t)}</small></div></div>`,
            )
            .join('');
    },
});
const ilya = t => {
    const j = Math.floor((now() - t) / 86400000);
    return j ? `${j} jour${s(j)}` : 'moins d’un jour';
};
defineSheet('cuBanquet', {
    title: 'Le banquet de la vallée',
    render() {
        if (!G.cuBanquetOpen()) return empty(`S’ouvre au niveau ${CUISI.banquet}.`);
        const B = G.cuisi().banquet,
            T = G.cuTablee();
        const tetes = TABLEES.flatMap(t => t.qui).map(v => dessin('villager', v));
        const scene = `<div class="cu-scene"><svg viewBox="0 0 160 120" role="img" aria-label="La place, ${B.n} tablées servies sur ${TABLEES.length}">${banquetScene(B.n, { tetes, saison: G.season().id })}</svg></div>`;
        let suite;
        if (T) {
            const tot = state.level < T.lvl;
            const lignes = Object.keys(T.need)
                .map(id => {
                    const g = B.given[id] || 0,
                        left = G.cuReste(id);
                    return `<div class="need-row">${ico(['item', id])}<b>${ITEMS[id].name}</b>${bar(g / T.need[id])}<small>${fmt(g)}/${fmt(T.need[id])}</small>${left ? btn('Donner', { act: 'cuDonner', data: { id }, size: 'sm', kind: inv(id) && !tot ? 'green' : '', disabled: tot || !inv(id) }) : ico(['ui', 'check'])}</div>`;
                })
                .join('');
            suite = `<div class="card cu-tablee"><div class="card-title">${T.name}</div><p class="card-sub">${T.text}</p>${tot ? `<p class="state-line">S’ouvre au niveau ${T.lvl}. Vos éloges comptent déjà.</p>` : ''}
                <div class="need-row">${ico(['ui', 'heart'])}<b>Éloges reçus</b>${bar(G.cuEloges() / T.eloges)}<small>${fmt(Math.min(G.cuEloges(), T.eloges))}/${fmt(T.eloges)}</small></div>${lignes}
                <p class="card-sub">En remerciement : ${fmt(T.coins)} ${COIN()}, et vos plats payés 3 % de plus au restaurant.</p>
                ${btn('Servir la tablée', { act: 'cuDresser', kind: G.cuTableePrete() ? 'green' : '', wide: true, disabled: !G.cuTableePrete(), icon: ['ui', 'cuBanquet'] })}</div>
                <p class="card-sub center">Les éloges viennent de l’ardoise, du restaurant, des habitués et du critique. Ils ne se dépensent pas.</p>`;
        } else {
            const j = G.cuPanierJours();
            suite = `<div class="card"><p class="card-sub">Toute la vallée a mangé à la même table. On vous en parle encore.</p></div>${card({ icon: ['ui', 'cuBanquet'], title: 'Le panier des invités', sub: j ? `${fmt(state.level * BANQUET.coins)} pièces, dans ${j} jour${s(j)}.` : `${fmt(state.level * BANQUET.coins)} pièces vous attendent.`, side: btn('Prendre', { act: 'cuPanier', kind: j ? '' : 'gold', size: 'sm', disabled: !!j }) })}`;
        }
        const faites = TABLEES.slice(0, B.n);
        return `${scene}${suite}${faites.length ? foldCard('cuTablees', ['ui', 'check'], 'Les tablées servies', `${B.n} sur ${TABLEES.length}`, faites.map(t => `<div class="need-row"><b>${t.name}</b><small>${t.text}</small></div>`).join('')) : ''}`;
    },
});

export function setupCuisiFerme() {
    actions({
        cuEcrire: (el, d) => G.cuEcrire(d.id, el) && closeSheet('cuArdoise'),
        cuCahier: el => G.cuCahierPrendre(el),
        cuMet: (el, d) => G.cuChoisir(+d.i, d.id || null) && closeSheet('cuPlat'),
        cuAuto: () => G.cuMeilleureCarte(),
        cuAnnuler: () => G.cuAnnuler(),
        cuOuvrir: el => G.cuOuvrir(el),
        cuGarnir: (el, d) => G.cuGarnir(d.id, el),
        cuGarnirTout: () => G.cuGarnirTout() && emit('sfx', 'pop'),
        cuEncaisser: el => G.cuEncaisser(el),
        cuMaison: (el, d) => G.cuMaison(d.id, el) && closeSheet('cuMaison'),
        cuTerrasse: el => G.cuTerrasse(el),
        cuEmbaucher: (el, d) => G.cuEmbaucher(d.id, el),
        cuDonner: (el, d) => G.cuDonner(d.id, el),
        cuPanier: el => G.cuPanier(el),
        cuDresser: el => {
            if (G.cuDresser(el) !== 'fin') return;
            emit('celebrate', {
                scene: `<svg viewBox="0 0 160 120">${banquetScene(TABLEES.length, { tetes: TABLEES.flatMap(t => t.qui).map(v => dessin('villager', v)), saison: G.season().id })}</svg>`,
                title: 'Le grand banquet',
                sub: 'On a mangé, on a chanté, et quelqu’un a dormi dans la brouette. Chaque semaine, vos invités vous laisseront un panier.',
            });
        },
    });
}
