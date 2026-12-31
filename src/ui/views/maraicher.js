// Les écrans de la ferme du maraîcher : trois lignes sous le champ, et leurs tiroirs : le jardin conservatoire
// (avec les graines anciennes et les visites), la rotation et les paniers de saison.
import { state } from '../../core/state.js';
import { fmt, s } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { VILLAGERS } from '../../data/village.js';
import { SEASONS } from '../../data/world.js';
import { MARA, MARA_ABONNES, MARA_ANCIENNES, MARA_CARRES, MARA_FIN, MARA_GROUPES, MARA_PANIER, MARA_SUITE, MARA_TERRES, MARA_VISITE, maraGroupe } from '../../data/maraicher.js';
import { MARA_SCENE } from '../../art/champ/maraicher.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { artImg, ico } from '../icons.js';
import { bar, btn, card, chip, costRow, empty, hearts, navRow, section, segmented, timer, toggle } from '../kit.js';
import { foldCard } from '../fold.js';
import { defineSheet, openSheet, closeSheet, sheetOpts } from '../sheets.js';

const COIN = ico(['ui', 'coin']);
const qui = v => (VILLAGERS[v] ? VILLAGERS[v].name : '');
const nom = id => ITEMS[id].name;
const inv = id => state.inventory[id] || 0;
const pieces = n => ({ icon: ['ui', 'coin'], n, ok: state.money >= n });
const choses = need => Object.entries(need).map(([id, n]) => ({ icon: ['item', id], n, ok: inv(id) >= n }));
const maj = t => t[0].toUpperCase() + t.slice(1);
const point = '<span class="dot soft" aria-label="à faire"></span>';

// ---------------- sous le champ ----------------
export function maraRows() {
    if (!G.maraJardinOpen()) return null;
    const J = G.maraAInaugurer().length || G.maraCadeau() || G.maraVisiteLa();
    const c = G.maraDefaut();
    const l = [
        navRow(
            'Le jardin conservatoire',
            'open',
            { sheet: 'maraJardin' },
            ['ui', 'maraJardin'],
            J ? '<span class="dot">!</span>' : G.maraAPlanter() ? point : '›',
            G.maraFini() ? 'Toutes vos cultures y ont leur place' : G.maraCarreOuvert(c) && !G.maraCarreFait(c) ? `${c.name} : ${G.maraCarreN(c)} sur ${G.maraCarreTot(c)}` : `${G.maraPlantees()} plantes en place`,
        ),
    ];
    if (G.maraTerreOpen()) {
        const [a, b, , d, e] = G.maraTerresCompte();
        l.push(
            navRow('La rotation', 'open', { sheet: 'maraTerre' }, ['ui', 'maraTerre'], '›', `${d + e} parcelle${s(d + e)} riche${s(d + e)}${a + b ? `, ${a + b} fatiguée${s(a + b)}` : ''}${G.maraPlanOpen() && G.mara().plan.on ? ' · le plan tourne' : ''}`),
        );
    }
    if (G.maraPanierOpen()) {
        const P = G.maraEnsurePanier();
        l.push(navRow('Les paniers de saison', 'open', { sheet: 'maraPaniers' }, ['ui', 'maraPanier'], G.maraPartir() ? point : '›', G.maraPartir() ? `${P.abos.length} abonnés attendent leur panier` : `Prochaine tournée dans ${timer(P.next)}`));
    }
    return `<div class="rows">${l.join('')}</div>`;
}
// la couleur de la terre sous la culture ; un petit dessin aux deux bouts seulement
export function maraTerreHtml(i) {
    if (!G.maraTerreOpen() || i >= 1000) return '';
    const te = G.maraTerre(i);
    return te === 2 ? '' : `<div class="mr-terre te${te}">${te < 2 || te > 3 ? `<i>${artImg('ui', te < 2 ? 'maraFatigue' : 'maraNoire')}</i>` : ''}</div>`;
}

// ---------------- le jardin ----------------
const plante = id => (id ? artImg('plant', `${id}:2`) : '');
function carreHtml(c, cur) {
    const fait = G.maraCarreFait(c),
        ouvert = G.maraCarreOuvert(c);
    if (!ouvert) return `<button class="mr-carre friche" data-act="maraCarre" data-id="${c.id}" aria-pressed="${cur.id === c.id}">${ico(['ui', 'lock'])}<small>niv. ${c.lvl}</small></button>`;
    const l = c.varietes ? Array.from({ length: c.varietes }, (_, k) => (G.mara().jardin.vars[k] || {}).base) : c.ids.map(id => (G.maraLa(id) ? id : null));
    return `<button class="mr-carre${fait ? ' fait' : ''}${cur.id === c.id ? ' on' : ''}" data-act="maraCarre" data-id="${c.id}" aria-label="${c.name}" aria-pressed="${cur.id === c.id}">${l.map(id => `<span class="mr-plant${id ? '' : ' vide'}">${plante(id)}</span>`).join('')}</button>`;
}
function jourHtml() {
    const L = G.maraLune(),
        n = G.maraReste();
    return `<div class="card mr-jour">${ico(['ui', 'maraLune'], 'ico big')}<div class="card-main"><div class="card-title">${maj(L.name)}</div><div class="card-sub">${
        n ? (G.mara().jardin.lune && G.mara().jardin.n === 1 ? 'Votre plante était celle du jour : il reste du temps pour une autre.' : 'Une plante à mettre au jardin aujourd’hui. Si c’est son jour, vous pourrez en ajouter une.') : 'Le jardin a eu sa plante du jour. Revenez demain.'
    }</div><div class="card-sub">Au champ, ces récoltes sont plus belles aujourd’hui.</div></div></div>`;
}
function detailHtml(c) {
    if (!G.maraCarreOuvert(c)) return `<div class="card"><div class="card-title">${c.name}</div><p class="state-line">S’ouvre au niveau ${c.lvl}.</p></div>`;
    const fait = G.maraCarreFait(c),
        reste = G.maraReste(),
        lune = G.maraLune().groupes;
    const tete = `<div class="card-title">${c.name}</div><div class="card-sub">${c.text}</div>`;
    if (fait) return `<div class="card">${tete}<div class="mr-chips">${chip(`Tout le champ pousse ${G.maraGain(c)} % plus vite`, ['ui', 'check'])}</div></div>`;
    let cases;
    if (c.varietes) {
        const l = G.maraVarietes().sort((a, b) => G.maraVarStock(b.id) - G.maraVarStock(a.id));
        const la = G.mara().jardin.vars.map(v => `<div class="pick-cell on"><span class="pc-art">${artImg('item', v.base)}</span><b>${esc(v.name)}</b><small>en place</small></div>`);
        cases = G.maraCarrePlein(c)
            ? la.join('')
            : la.join('') +
              l
                  .slice(0, 12)
                  .map(v => `<button class="pick-cell${G.maraVarStock(v.id) < c.qty ? ' short' : ''}" data-act="maraPlanterVar" data-id="${v.id}"${reste ? '' : ' disabled'}><span class="pc-art">${artImg('item', v.base)}</span><b>${esc(G.varName(v))}</b><small>${fmt(G.maraVarStock(v.id))} / ${c.qty}</small></button>`)
                  .join('');
        cases = `<p class="card-sub">Cinq variétés à vous, de cinq plantes différentes${l.length > 12 ? '. Les douze plus abondantes sont ici' : ''}.</p>${cases ? `<div class="pick-grid">${cases}</div>` : '<p class="empty">Aucune variété pour l’instant. Le labo vous aide à en créer.</p>'}`;
    } else
        cases = `<div class="pick-grid">${c.ids
            .map(id =>
                G.maraLa(id)
                    ? `<div class="pick-cell on"><span class="pc-art">${artImg('item', id)}</span><b>${nom(id)}</b><small>en place</small></div>`
                    : `<button class="pick-cell${inv(id) < c.qty ? ' short' : ''}" data-act="maraPlanter" data-id="${id}"${reste ? '' : ' disabled'}>${lune.includes(maraGroupe(id)) ? `<i class="mr-lune">${ico(['ui', 'maraLune'])}</i>` : ''}<span class="pc-art">${artImg('item', id)}</span><b>${nom(id)}</b><small>${fmt(inv(id))} / ${c.qty}</small></button>`,
            )
            .join('')}</div>`;
    const plein = G.maraCarrePlein(c);
    return `<div class="card mr-detail">${tete}${cases}<div class="card-sub mr-gain">Une fois inauguré, tout le champ poussera ${G.maraGain(c)} % plus vite.</div>${plein ? btn(`Inaugurer ${costRow([pieces(c.coins)])}`, { act: 'maraInaugurer', data: { id: c.id }, kind: 'green', wide: true, disabled: state.money < c.coins }) : ''}</div>`;
}
function jardinTab(o) {
    const attend = G.maraAInaugurer()[0],
        c = o.carre ? G.maraCarre(o.carre) : attend || G.maraDefaut();
    // les carrés ouverts, et le prochain seulement
    const vus = MARA_CARRES.filter((x, k) => G.maraCarreOuvert(x) || k === 0 || G.maraCarreOuvert(MARA_CARRES[k - 1]));
    const scene = `<div class="mr-jardin ${G.season().id}"><svg viewBox="0 0 340 100" aria-hidden="true">${MARA_SCENE(G.season().id, G.maraFaits())}</svg><div class="mr-carres">${vus.map(x => carreHtml(x, c)).join('')}</div></div>`;
    const j = G.maraCadeauJours();
    const cadeau = G.maraFini()
        ? card({
              icon: ['ui', 'maraPanier'],
              title: 'La cueillette de la semaine',
              sub: j ? `Dans ${j} jour${s(j)}.` : `${MARA_FIN.qty} légumes de qualité diamant et ${MARA_FIN.saffron} bulbes de safran.`,
              side: btn('Prendre', { act: 'maraCadeau', kind: j ? '' : 'gold', size: 'sm', disabled: !!j }),
          })
        : jourHtml();
    return `${scene}<p class="card-sub center">${G.maraPlantees()} plantes sur ${G.maraTotal()}${G.maraRate() ? ` · tout le champ pousse ${G.maraRate()} % plus vite` : ''}</p>${cadeau}${detailHtml(c)}`;
}
function grainesTab() {
    const T = G.maraPalier();
    return `<p class="card-sub center">Elles sortent d’une terre riche ou noire, au champ : la bonne plante, après la bonne famille, à la bonne saison. Il faut parfois s’y reprendre.</p>
        <div class="cp-tier">${T ? `<span>Prochaine récompense à <b>${T.n}</b> graines : ${fmt(T.coins)}${COIN} · ${T.saffron}${ico(['seed', 'saffron'])}</span>${btn('Réclamer', { act: 'maraReclamer', kind: 'gold', size: 'sm', disabled: !G.maraPalierPret() })}` : '<span>Les douze sont retrouvées. Bravo !</span>'}</div>
        <div class="card">${MARA_ANCIENNES.map(v => {
            const la = G.maraTrouvee(v.id);
            return `<div class="cut-row mr-row">${la ? ico(['ui', `mara_${v.id}`], 'ico big') : ico(['ui', 'seedPack'], 'ico big pale')}<span class="mr-txt"><b>${v.name}</b><small>${la ? `${nom(v.base)}, après ${MARA_GROUPES[v.apres].des}, ${saisonDe(v.saison)}. Elle plaît dans les paniers.` : v.hint}</small></span></div>`;
        }).join('')}</div>`;
}
const saisonDe = id => (id === 'printemps' ? 'au printemps' : `en ${SEASONS.find(x => x.id === id).name.toLowerCase()}`);
function visitesTab() {
    const V = G.maraVisite();
    if (G.maraPlantees() < MARA_VISITE.plantes) return empty(`Les visites commencent quand le jardin a ${MARA_VISITE.plantes} plantes. Il en a ${G.maraPlantees()}.`);
    if (!G.maraVisiteLa() || !V.q) {
        const f = V.fin;
        return `${f ? card({ icon: ['villager', f.qui], title: `${f.bon} bonne${s(f.bon)} réponse${s(f.bon)} sur ${MARA_VISITE.questions}`, sub: f.bon === MARA_VISITE.questions ? `${qui(f.qui)} racontera la visite à tout le village.` : `${qui(f.qui)} a passé un bon moment.` }) : ''}<p class="card-sub center">Prochaine visite dans ${timer(V.next)}</p>`;
    }
    const gain = MARA_VISITE.coins(state.level, G.maraPlantees());
    return `<div class="card mr-visite"><div class="card-head">${ico(['villager', V.qui], 'ico big')}<div class="card-main"><div class="card-title">${qui(V.qui)} fait le tour du jardin</div><div class="card-sub">Question ${V.i + 1} sur ${MARA_VISITE.questions} · ${fmt(gain)} ${COIN} par bonne réponse</div></div></div>
        <p class="mr-question">« ${V.q.t} »</p>
        <div class="pick-grid mr-choix">${V.q.choix
            .map(id => `<button class="pick-cell${V.rep ? (id === V.q.bonne ? ' on' : id === V.rep ? ' mr-non' : '') : ''}" data-act="maraRepondre" data-id="${id}"${V.rep ? ' disabled' : ''}><span class="pc-art">${artImg('item', id)}</span><b>${nom(id)}</b></button>`)
            .join('')}</div>
        ${V.rep ? `<p class="state-line">${V.rep === V.q.bonne ? 'C’est bien celle-là.' : `C’était : ${nom(V.q.bonne).toLowerCase()}.`}</p>${btn(V.i + 1 < MARA_VISITE.questions ? 'Continuer la visite' : 'Finir la visite', { act: 'maraSuiteVisite', kind: 'green', wide: true })}` : ''}</div>`;
}
defineSheet('maraJardin', {
    title: 'Le jardin conservatoire',
    render(o) {
        if (!G.maraJardinOpen()) return empty(`S’ouvre au niveau ${MARA.jardin}, dans la ferme du maraîcher.`);
        const l = [
            ['jardin', 'Jardin', null, G.maraAInaugurer().length],
            ...(G.maraGrainesOpen() ? [['graines', 'Graines', null, G.maraPalierPret() ? 1 : 0]] : []),
            ...(G.maraVisiteOpen() ? [['visites', 'Visites', null, G.maraVisiteLa() ? 1 : 0]] : []),
        ];
        const cur = l.some(x => x[0] === o.tab) ? o.tab : 'jardin';
        return `${l.length > 1 ? segmented(l, cur, 'maraTab') : ''}${cur === 'graines' ? grainesTab() : cur === 'visites' ? visitesTab() : jardinTab(o)}`;
    },
});

// ---------------- la rotation ----------------
function planHtml() {
    if (!G.maraPlanOpen()) return `<p class="state-line">Au niveau ${MARA.plan}, un plan de rotation fera tourner vos cultures tout seul.</p>`;
    const P = G.mara().plan;
    return `${section('Le plan de rotation')}<div class="card"><p class="card-sub">Une culture par famille. Une parcelle qui porte l’une d’elles passe toute seule à la suivante, à chaque récolte.</p>
        <div class="mr-plan">${MARA_SUITE.map((g, k) => `<button class="pick-cell" data-act="maraPlanCase" data-k="${k}"><span class="pc-art">${P.ids[k] ? artImg('item', P.ids[k]) : ico(['ui', 'plus'])}</span><small>${P.ids[k] ? nom(P.ids[k]) : MARA_GROUPES[g].name}</small></button>`).join('')}</div>
        ${G.maraPlanPlein() ? toggle('Suivre le plan', P.on, 'maraPlanOn', {}, P.on ? 'Semez l’une des quatre pour lancer une parcelle' : 'Chaque parcelle replante la même culture') : '<p class="state-line">Remplissez les quatre cases.</p>'}</div>`;
}
defineSheet('maraTerre', {
    title: 'La rotation',
    render() {
        if (!G.maraTerreOpen()) return empty(`S’ouvre au niveau ${MARA.terre}, dans la ferme du maraîcher.`);
        const n = G.maraTerresCompte();
        const ouv = state.grid.map((p, i) => [p, i]).filter(([p]) => p.isUnlocked);
        const suite = MARA_SUITE.map(g => `<span>${ico(['item', MARA_GROUPES[g].icon])}<small>${MARA_GROUPES[g].name}</small></span>`).join('<b>›</b>');
        const carte = `<div class="mr-carte">${ouv.map(([p, i]) => `<span style="background:${MARA_TERRES[G.maraTerre(i)].col}" title="${MARA_TERRES[G.maraTerre(i)].name}">${p.fa ? ico(['item', MARA_GROUPES[p.fa].icon]) : ''}</span>`).join('')}</div>`;
        return `<div class="card"><div class="mr-suite">${suite}<b>›</b></div>
            <p class="card-sub">La même famille deux fois de suite fatigue la terre. Une autre famille l’enrichit. Dans cet ordre, elle finit par devenir noire.</p></div>
            ${planHtml()}
            ${section('Vos parcelles')}<div class="card">${carte}<p class="card-sub center">Le dessin : la dernière famille récoltée.</p>
            ${MARA_TERRES.map((t, te) => `<div class="mr-leg"><i style="background:${t.col}"></i><b>${t.name}</b><small>${t.text}</small><span>${n[te]}</span></div>`).reverse().join('')}</div>
            <p class="card-sub center">Un peu de compost remonte aussi la terre d’un cran, jusqu’à la terre riche.</p>
            ${foldCard('maraFamilles', ['ui', 'cpCarnet'], 'Les familles', `${Object.keys(MARA_GROUPES).length} familles`, Object.values(MARA_GROUPES).map(g => `<div class="mr-fam"><b>${g.name}</b><small>${g.text}</small><div>${g.ids.filter(id => state.level >= ITEMS[id].reqLvl).map(id => ico(['item', id])).join('')}</div></div>`).join(''))}`;
    },
});
defineSheet('maraPlanCulture', {
    title: o => MARA_GROUPES[MARA_SUITE[+o.k]].name,
    render(o) {
        const cur = G.mara().plan.ids[+o.k],
            l = G.maraCultures().filter(id => maraGroupe(id) === MARA_SUITE[+o.k]);
        if (!l.length) return empty('Aucune culture de cette famille pour l’instant.');
        return `<div class="pick-grid">${l.map(id => `<button class="pick-cell${cur === id ? ' on' : ''}" data-act="maraPlanMet" data-k="${o.k}" data-id="${id}"><span class="pc-art">${artImg('item', id)}</span><b>${nom(id)}</b><small>${fmt(inv(id))} en grange</small></button>`).join('')}</div>`;
    },
});

// ---------------- les paniers ----------------
const NOTES = [['familles', 'Varié'], ['saison', 'De saison'], ['nouveau', 'Nouveau'], ['beaute', 'Beaux légumes']];
const humeur = n => (n >= 0.8 ? 'ravi' : n >= 0.6 ? 'content' : 'déçu');
function composer() {
    const P = G.maraEnsurePanier(),
        n = G.maraParCase(),
        N = G.maraNotes(),
        pb = G.maraPanierBloque(),
        plein = P.cases.every(Boolean);
    const cases = P.cases
        .map((id, k) => `<button class="pick-cell${id && inv(id) < n ? ' short' : ''}" data-act="maraCase" data-k="${k}"><span class="pc-art">${id ? artImg('item', id) : ico(['ui', 'plus'])}</span><small>${id ? nom(id) : 'Un légume'}</small></button>`)
        .join('');
    const total = plein ? P.abos.reduce((a, x) => a + G.maraPaie(x), 0) : 0;
    return `${section('Le panier', G.maraPartir() ? '' : `<small>tournée dans ${timer(P.next)}</small>`)}<div class="card">
        <div class="mr-panier${P.cases.length > 5 ? ' six' : ''}">${cases}</div>
        <p class="card-sub center">${n} légumes par case : ${MARA_PANIER.part} pour chacun de vos ${P.abos.length} abonnés.</p>
        ${N ? `<div class="mr-notes">${NOTES.map(([k, t]) => `<span>${t}</span>${bar(N[k])}`).join('')}</div>` : '<p class="card-sub center">Quatre familles au moins, des légumes de saison, et pas les mêmes que la dernière fois.</p>'}
        ${pb && plein ? `<p class="state-line">${pb}</p>` : ''}
        ${btn(total ? `Livrer · ${fmt(total)} ${COIN}` : 'Livrer', { act: 'maraLivrer', kind: pb ? '' : 'green', wide: true, disabled: !!pb })}
        ${P.cases.some(Boolean) ? `<div class="center mr-vider">${btn('Vider', { act: 'maraVider', kind: 'ghost', size: 'sm' })}</div>` : ''}</div>`;
}
function abonnes() {
    const P = G.mara().panier,
        plein = P.cases.every(Boolean);
    return `${section('Vos abonnés', `<small>${P.abos.length} sur ${G.maraPlaces()}</small>`)}<div class="card">${P.abos
        .map(a => {
            const [, aime, boude] = MARA_ABONNES.find(x => x[0] === a.v),
                mot = P.mot && P.mot.v === a.v ? P.mot : null;
            return `<div class="cut-row mr-row">${ico(['villager', a.v], 'ico big')}<span class="mr-txt"><b>${qui(a.v)}</b><small>Attend ${MARA_GROUPES[aime].des}, laisse ${MARA_GROUPES[boude].des}</small>${mot ? `<small class="mr-mot">« ${nom(mot.id)}, si vous en avez ? »</small>` : ''}</span><span class="mr-joie">${hearts(a.joie)}${plein ? `<small>${maj(`sera ${humeur(G.maraAvis(a))}`)}</small>` : ''}</span></div>`;
        })
        .join('')}<p class="card-sub center">Un abonné sans cœur qui est encore déçu s’en va. Une belle tournée en amène un nouveau.</p></div>`;
}
function bilan() {
    const B = G.mara().panier.bilan;
    if (!B) return '';
    const n = B.avis.filter(x => x.note >= 0.8).length;
    const suite = [B.venu ? `${qui(B.venu)} s’abonne.` : '', B.partis.length ? `${B.partis.map(qui).join(', ')} ne prend plus de panier.` : ''].filter(Boolean).join(' ');
    return foldCard('maraBilan', ['ui', 'maraPanier'], 'La dernière tournée', `${n} ravi${s(n)} sur ${B.avis.length}`, `<p class="card-sub">${fmt(B.total)} pièces pour ${B.avis.length} paniers. ${suite}</p>${B.avis.map(x => `<div class="need-row"><b>${qui(x.v)}</b>${bar(x.note)}<small>${humeur(x.note)}</small></div>`).join('')}`);
}
const achat = (k, icon, title, sub) => {
    if (!G.maraAchatOpen(k)) return '';
    const { coins, ...need } = MARA_PANIER[k],
        l = [pieces(coins), ...choses(need)];
    return card({ icon, title, sub, body: btn(`Construire ${costRow(l)}`, { act: 'maraAcheter', data: { id: k }, kind: 'green', wide: true, disabled: l.some(x => !x.ok) }) });
};
defineSheet('maraPaniers', {
    title: 'Les paniers de saison',
    render() {
        if (!G.maraPanierOpen()) return empty(`S’ouvre au niveau ${MARA.paniers}, dans la ferme du maraîcher.`);
        return `${composer()}${abonnes()}${bilan()}${achat('grand', ['ui', 'maraPanier'], 'Le grand panier', 'Une sixième case : chaque panier se paie plus cher.')}${achat('char', ['ui', 'maraCharrette'], 'La charrette', `Jusqu’à ${MARA_PANIER.charrette} abonnés au lieu de ${MARA_PANIER.max}.`)}`;
    },
});
defineSheet('maraLegume', {
    title: 'Un légume pour le panier',
    render(o) {
        const P = G.mara().panier,
            n = G.maraParCase(),
            sid = G.season().id;
        const l = G.maraCultures().filter(id => G.maraPanierable(id) && (!P.cases.includes(id) || P.cases[+o.k] === id));
        const bon = id => !ITEMS[id].seasons || !ITEMS[id].seasons.length || ITEMS[id].seasons.includes(sid);
        const cell = id =>
            `<button class="pick-cell${P.cases[+o.k] === id ? ' on' : ''}${inv(id) < n ? ' short' : ''}" data-act="maraMet" data-k="${o.k}" data-id="${id}"><span class="pc-art">${artImg('item', id)}</span><b>${nom(id)}</b><small>${fmt(inv(id))} / ${n}</small><small>${[bon(id) ? 'de saison' : '', P.avant.includes(id) ? 'déjà livré' : ''].filter(Boolean).join(', ')}</small></button>`;
        const parFamille = Object.entries(MARA_GROUPES).map(([g, x]) => [x.name, l.filter(id => maraGroupe(id) === g && inv(id) >= n)]);
        const manque = l.filter(id => inv(id) < n);
        const la = parFamille.filter(([, ids]) => ids.length).map(([t, ids]) => `${section(t)}<div class="pick-grid">${ids.sort((a, b) => bon(b) - bon(a)).map(cell).join('')}</div>`).join('');
        return `${la || empty(`Aucune culture n’est en quantité suffisante : il en faut ${n}.`)}${manque.length ? foldCard('maraManque', ['ui', 'basket'], 'Pas assez en grange', `${manque.length} culture${s(manque.length)}`, `<div class="pick-grid">${manque.map(cell).join('')}</div>`) : ''}`;
    },
});

export function setupMaraicher() {
    actions({
        maraTab: (el, d) => (sheetOpts('maraJardin').tab = d.v),
        maraCarre: (el, d) => (sheetOpts('maraJardin').carre = d.id),
        maraPlanter: (el, d) => G.maraPlanter(d.id, el),
        maraPlanterVar: (el, d) => G.maraPlanterVar(d.id, el),
        maraInaugurer: (el, d) => G.maraInaugurer(d.id, el),
        maraCadeau: el => G.maraPrendreCadeau(el),
        maraReclamer: el => G.maraReclamer(el),
        maraRepondre: (el, d) => G.maraRepondre(d.id, el),
        maraSuiteVisite: el => G.maraSuiteVisite(el),
        maraPlanCase: (el, d) => openSheet('maraPlanCulture', { k: d.k }),
        maraPlanMet: (el, d) => G.maraPlanChoix(+d.k, d.id) && closeSheet('maraPlanCulture'),
        maraPlanOn: () => G.maraPlanBascule(),
        maraCase: (el, d) => openSheet('maraLegume', { k: d.k }),
        maraMet: (el, d) => G.maraMettre(+d.k, d.id) && closeSheet('maraLegume'),
        maraVider: () => G.maraVider(),
        maraLivrer: el => G.maraLivrer(el),
        maraAcheter: (el, d) => G.maraAcheter(d.id, el),
    });
}
