// Les écrans de la ferme du vigneron : le millésime dans le Vignoble, et le volet Renommée (visites, foudre du siècle, classement, appellation).
import { state } from '../../core/state.js';
import { fmt, s } from '../../core/format.js';
import { VILLAGERS } from '../../data/village.js';
import { VINE_TERROIRS, VINE_TERROIR_BY_ID, WINE_FAMILIES, WINE_FAMILY_BY_ID, WINE_VESSELS, WINE_VESSEL_BY_ID, HARVEST_STAGES, HARVEST_STAGE_BY_ID } from '../../data/domwine.js';
import { VIGNO, VIGNO_JOURS, VIGNO_TRAITS, VIGNO_VISITES, VIGNO_ENVIES, VIGNO_LIVRE_PAY, VIGNO_COUCHE, VIGNO_COUCHES, VIGNO_COUCHE_VAL, VIGNO_FIN_VAL, VIGNO_SIECLE, VIGNO_MAISONS, VIGNO_PRIX, VIGNO_DEFI, VIGNO_AOC } from '../../data/vignoferme.js';
import { vignoFoudreScene, vignoTempsScene } from '../../art/verger/vignoferme.js';
import { domWineSvg } from '../../art/domwine.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { ico } from '../icons.js';
import { bar, btn, card, costRow, empty, emptyGo, nextAsk, section } from '../kit.js';
import { foldCard } from '../fold.js';
import { innerTabs } from '../innertabs.js';
import { ui } from '../app.js';
import { renameBtn } from '../sheets/rename.js';
import { defineSheet, closeSheet, sheetOpts } from '../sheets.js';

const COIN = ico(['ui', 'coin']);
const pour = x => `${String(Math.round(x * 1000) / 10).replace('.', ',')}\u00a0%`;
const saison = () => (G.season && G.season().id) || 'ete';
const puce = f => `<span><i class="fm-dot" style="background:${WINE_FAMILY_BY_ID[f].wineCol}"></i>${esc(WINE_FAMILY_BY_ID[f].short)}</span>`;
const trait = t => ico(VIGNO_TRAITS[t].icon);
const fiole = c => `<span class="vg-fiole">${domWineSvg(c, 'sm')}</span>`;
const jours = n => `${n} jour${s(n)}`;

// ---------------- le millésime, dans le Vignoble ----------------
const marques = l => `<div class="vg-marques" aria-label="${l.length} jour${s(l.length)} sur ${VIGNO_JOURS}">${Array.from({ length: VIGNO_JOURS }, (_, k) => `<span class="${l[k] ? 'on' : ''}">${l[k] ? trait(l[k]) : k + 1}</span>`).join('')}</div>`;
export function vignoMilCard() {
    const V = G.vigno(),
        T = G.vignoTemps(),
        m = G.vignoMil(),
        plein = G.vignoPlein(),
        p = plein && G.vignoProfil(V.jours);
    const scene = `<div class="vg-scene"><svg viewBox="0 0 240 84" role="img" aria-label="${T.name}">${vignoTempsScene(T.id, V.jours.length, saison())}</svg></div>`;
    const gestes = plein
        ? `<p class="card-sub">Cinq jours ont fait un <b>${p.name.toLowerCase()}</b>. Une fois baptisé, il remplace celui du chai.</p><div class="dw-wx-fav">${p.fav.map(puce).join('')}<b>+${pour(p.mult - 1)}</b></div>
            ${btn('Baptiser le millésime', { act: 'vignoBaptiser', kind: 'gold', wide: true })}`
        : G.vignoFait()
          ? `<p class="card-sub">Le geste du jour est fait. Demain : ${G.vignoDemain().name.toLowerCase()}.</p>`
          : `<p class="card-sub">${T.text}</p><div class="vg-gestes">${T.gestes
                .map((g, i) => btn(`${g.name}${g.cost ? ` ${costRow(Object.entries(g.cost).map(([id, n]) => ({ icon: ['item', id], n, ok: (state.inventory[id] || 0) >= n })))}` : ''}`, { act: 'vignoGeste', data: { i }, icon: VIGNO_TRAITS[g.trait].icon, title: `${g.name} : ${VIGNO_TRAITS[g.trait].name.toLowerCase()}` }))
                .join('')}</div><p class="card-sub vg-demain">Demain : ${G.vignoDemain().name.toLowerCase()}. Un jour sans geste ne compte pas.</p>`;
    const chai = m
        ? `<div class="vg-chai"><span>Au chai : <b>${m.name}</b> (n° ${m.n})</span><div class="dw-wx-fav">${m.force < 3 ? '<span>Toutes les robes</span>' : m.fav.map(puce).join('')}<b>+${pour(m.mult - 1)}</b></div></div>`
        : '<div class="vg-chai"><span>Vos vins porteront votre premier millésime dès son baptême.</span></div>';
    const legende = `<p class="card-sub">Trois jours du même côté donnent un caractère au millésime, quatre le renforcent, cinq en font un Grand millésime. Deux au plus : un millésime d’équilibre, bon pour toutes les robes.</p>
        ${Object.entries(VIGNO_TRAITS).map(([t, x]) => `<div class="cut-row">${ico(x.icon, 'ico big')}<span class="br-txt"><b>${x.name}</b><small>${x.fams.map(f => WINE_FAMILY_BY_ID[f].name).join(', ')}</small></span></div>`).join('')}`;
    const passes = [...V.mils].reverse().slice(0, 12).map(x => `<div class="vg-passe"><b>N° ${x.n}</b><span>${G.vignoProfil(x.j).name}</span><i>${x.j.map(trait).join('')}</i></div>`);
    return `<div class="card vg-mil">${scene}<div class="vg-tete"><b>${plein ? 'Le millésime est prêt' : T.name}</b>${marques(V.jours)}</div>${gestes}${chai}</div>
        ${foldCard('vignoMils', ['ui', 'orchardBook'], 'Le carnet des millésimes', V.num ? `${V.num} baptisé${s(V.num)} · ${Object.keys(V.genres).length} sortes sur 10` : 'Comment il se fait', `${legende}${passes.length ? `${section(V.mils.length > 12 ? 'Les douze derniers' : 'Déjà baptisés')}${passes.join('')}` : ''}`)}`;
}

// ---------------- les visites de cave ----------------
const envieTxt = id => VIGNO_ENVIES.find(e => e.id === id).text;
function visites() {
    const S = G.vigno().vis,
        l = G.vignoGroupes(),
        T = G.vignoPalier(),
        assez = G.vignoEnReserve().length;
    const groupes = l
        .map(v =>
            card({
                icon: ['villager', v.who],
                title: `${esc(VILLAGERS[v.who].name)} et ses amis`,
                sub: `Leur envie : ${envieTxt(v.envie)}.`,
                body: `<div class="vg-pied">${btn('Passer', { act: 'vignoPasser', data: { id: v.id }, kind: 'ghost', size: 'sm' })}${btn('Choisir 3 bouteilles', { act: 'open', data: { sheet: 'vignoVisite', id: v.id }, kind: assez >= 3 ? 'green' : '', disabled: assez < 3 })}</div>`,
            }),
        )
        .join('');
    const reste = G.vignoGrandeReste();
    const grande = G.vignoGrandeOpen()
        ? card({
              icon: ['ui', 'vignoVerre'],
              title: 'La grande dégustation',
              sub: reste ? `La prochaine dans ${jours(reste)}.` : `Une fois par semaine, cinq verres. L’envie : ${envieTxt(G.vignoGrandeEnvie())}.`,
              body: reste ? '' : btn('Choisir 5 bouteilles', { act: 'open', data: { sheet: 'vignoVisite', id: 'grande' }, kind: assez >= 5 ? 'green' : '', disabled: assez < 5, wide: true }),
          })
        : '';
    const livre = `<div class="card"><div class="card-title">Le livre d’or</div><div class="card-sub">${fmt(S.livre)} cœur${s(S.livre)}${S.tiers ? ` · visites payées ${pour(S.tiers * VIGNO_LIVRE_PAY)} de plus` : ''}</div>
        ${T ? `${bar(S.livre / T.n, 'gold')}<div class="cp-tier"><span>À <b>${T.n}</b> cœurs : ${fmt(T.coins)}${COIN}${T.rubans ? ` · ${T.rubans}${ico(['ui', 'ribbon'])}` : ''} et 5\u00a0% de plus par visite</span>${btn('Réclamer', { act: 'vignoLivre', kind: 'gold', size: 'sm', disabled: !G.vignoLivrePret() })}</div>` : '<div class="card-sub">Toutes les pages sont remplies.</div>'}</div>`;
    return `${assez < 3 ? emptyGo('Une visite demande trois cuvées différentes au caveau.', 'Aller au chai', 'village/domaine#chai') : ''}${groupes}${l.length < VIGNO_VISITES.max ? nextAsk(S.next, 'Prochaine visite') : ''}${grande}${livre}`;
}
defineSheet('vignoVisite', {
    title: o => (o.id === 'grande' ? 'La grande dégustation' : 'La visite de cave'),
    render(o) {
        const envie = G.vignoEnvieDe(o.id),
            n = G.vignoVisiteN(o.id);
        if (!envie) return empty('Ces visiteurs sont repartis.');
        const l = (o.l || []).filter(c => G.domWineStock(c) > 0),
            r = l.length === n ? G.vignoDeguster(o.id, l) : null;
        const verres = Array.from({ length: n }, (_, k) => {
            const c = G.domWineOf(l[k]);
            return c ? `<button class="vg-verre on" data-act="vignoOte" data-id="${c.id}" aria-label="Retirer ${esc(c.name)}">${fiole(c)}<small>Puissance ${G.vignoPuissance(c)}</small></button>` : `<span class="vg-verre">${ico(['ui', 'vignoVerre'], 'ico pale')}<small>${k + 1}${k ? 'e' : 'er'} verre</small></span>`;
        }).join('');
        const ligne = (ok, t) => `<div class="vg-ligne${ok ? ' ok' : ''}">${ico(['ui', ok ? 'check' : 'heart'])}<span>${t}</span></div>`;
        const avis = r
            ? `<div class="vg-avis">${ligne(r.ordre === n - 1, `Du plus léger au plus puissant : ${r.ordre} sur ${n - 1}`)}${ligne(r.voeu, `Leur envie : ${r.voeu ? 'comblée, 2 cœurs' : 'pas cette fois'}`)}${ligne(r.varie, `${n > 3 ? 'Trois' : 'Deux'} robes au moins`)}</div>`
            : `<p class="card-sub center">Servez du plus léger au plus puissant, avec ${n > 3 ? 'trois' : 'deux'} robes au moins. Le corps et le bois donnent de la puissance, la fraîcheur en retire.</p>`;
        const dispo = G.vignoEnReserve().filter(c => !l.includes(c.id)).sort((a, b) => G.vignoPuissance(a) - G.vignoPuissance(b) || a.name.localeCompare(b.name, 'fr'));
        return `<p class="center"><b>Leur envie :</b> ${envieTxt(envie)}.</p><div class="vg-verres n${n}">${verres}</div>${avis}
            ${btn(r ? `Servir · ${r.coeurs} sur ${r.max} ${ico(['ui', 'heart'])} · ${fmt(r.paie)} ${COIN}` : `Servir (${l.length} sur ${n})`, { act: 'vignoServir', kind: r ? 'green' : '', disabled: !r, wide: true })}
            ${section('Votre caveau')}${dispo
                .map(c => `<button class="vg-choix" data-act="vignoMet" data-id="${c.id}"${l.length >= n ? ' disabled' : ''}>${fiole(c)}<span class="br-txt"><b>${esc(c.name)}</b><small>${WINE_FAMILY_BY_ID[c.family].short}${terroir(c)}${c.mil ? ` · n° ${c.mil.n}` : ''}${c.classic ? ' · Grand Cru' : ''}</small><span class="vg-axes">${[['Corps', 'body'], ['Bois', 'oak'], ['Fruit', 'fruit'], ['Frais', 'fresh']].map(([t, k]) => `<span>${t} <b>${c.axes[k]}</b></span>`).join('')}</span></span><small class="vg-qte">Puissance <b>${G.vignoPuissance(c)}</b><br>×${G.domWineStock(c.id)}</small></button>`)
                .join('')}`;
    },
});
const terroir = c => {
    const b = [...(c.blend || [])].sort((x, y) => y.pct - x.pct)[0],
        t = b && VINE_TERROIR_BY_ID[b.src.slice(2)];
    return t ? ` · ${t.short}` : '';
};

// ---------------- le foudre du siècle ----------------
function foudre() {
    const F = G.vigno().foudre,
        N = G.vignoCouche(),
        n = F.l.length;
    const scene = `<div class="vg-scene haut"><svg viewBox="0 0 240 124" role="img" aria-label="Le foudre du siècle, ${n} couche${s(n)}">${vignoFoudreScene(F.l)}</svg></div>`;
    let suite;
    if (!N) {
        const j = G.vignoSiecleReste();
        suite = card({ icon: ['ui', 'vignoFoudre'], title: 'La Cuvée du siècle', sub: j ? `Le foudre se repose encore ${jours(j)}.` : `${VIGNO_SIECLE.n} magnums à tirer cette semaine : à vendre, à servir ou à exposer.`, side: btn('Tirer', { act: 'vignoTirer', kind: j ? '' : 'gold', disabled: !!j }) });
    } else {
        const tot = state.level < N.lvl,
            l = G.vignoEnReserve().filter(c => !c.siecle && c.mil),
            bons = l.filter(c => !G.vignoRefus(c)),
            autres = l.filter(c => G.vignoRefus(c)).sort((a, b) => b.mil.n - a.mil.n || G.domWineStock(b.id) - G.domWineStock(a.id)).slice(0, 4);
        const haut = F.l.at(-1);
        suite = `<div class="card"><div class="card-title">${n ? `Couche ${n + 1} sur ${VIGNO_COUCHES.length}` : 'La première couche'}</div>
            <div class="card-sub">${VIGNO_COUCHE} bouteilles d’une même cuvée${N.stars > 1 ? `, ${N.stars} étoiles` : ''}${N.force ? ', d’un Grand millésime' : ''}${haut ? `, plus récente que le millésime n° ${haut.n}` : ', d’un millésime que vous avez baptisé'}.</div>
            ${costRow([{ icon: ['ui', 'coin'], n: N.coins, ok: state.money >= N.coins }])}
            ${tot ? `<p class="state-line">S’ouvre au niveau ${N.lvl}.</p>` : bons.length ? '' : '<p class="state-line">Aucune cuvée ne convient encore.</p>'}
            ${bons.map(c => `<div class="cut-row">${fiole(c)}<span class="br-txt"><b>${esc(c.name)}</b><small>${c.mil.name}, n° ${c.mil.n} · ×${G.domWineStock(c.id)}</small></span>${btn('Verser', { act: 'vignoVerser', data: { id: c.id }, kind: 'green', size: 'sm', disabled: tot || state.money < N.coins })}</div>`).join('')}
            ${autres.map(c => `<div class="cut-row vg-non">${fiole(c)}<span class="br-txt"><b>${esc(c.name)}</b><small>${G.vignoRefus(c)}</small></span></div>`).join('')}</div>`;
    }
    const couches = [...F.l].reverse().map((c, k) => `<div class="vg-passe"><b>${n - k}</b><span><i class="fm-dot" style="background:${WINE_FAMILY_BY_ID[c.fam].wineCol}"></i>${esc(c.name)}</span><small>${c.mil}</small></div>`);
    return `<div class="card">${scene}<p class="card-sub center">${n ? `Vos vins valent ${pour(G.vignoFoudreVal())} de plus grâce à lui.` : `Une futaille à remplir en dix couches, du niveau ${VIGNO.foudre} au niveau 100.`}${N ? ` Chaque couche ajoute ${pour(VIGNO_COUCHE_VAL)}, et le foudre plein en donne ${pour(VIGNO_FIN_VAL)}.` : ''}</p></div>${suite}${n ? foldCard('vignoCouches', ['ui', 'orchardBook'], 'Ses couches', `${n} sur ${VIGNO_COUCHES.length}`, couches.join('')) : ''}`;
}

// ---------------- le classement ----------------
function classement() {
    const R = G.vigno().rang,
        M = G.vignoRival(),
        fait = G.vignoRangFait(),
        l = G.vignoCandidats().map(c => ({ c, ...G.vignoNote(c) })).sort((a, b) => b.note - a.note),
        prem = R.place === 1;
    const lignes = VIGNO_MAISONS.map((m, k) => ({ ...m, k }))
        .reverse()
        .map(m => ({ name: m.name, fam: m.fam, note: m.note }));
    lignes.splice(R.place - 1, 0, { moi: true });
    const h = R.hist;
    const quand = prem ? 'Le prochain prétendant viendra la semaine prochaine.' : 'Le jury revient demain.';
    return `<div class="card"><div class="card-title">${prem ? `${esc(M.name)} veut votre place` : `${R.place - 1}${R.place === 2 ? 're' : 'e'} place : ${esc(M.name)}`}</div>
        <div class="card-sub">Il vous faut une bouteille de la robe « ${WINE_FAMILY_BY_ID[M.fam].short} » notée <b>${M.note}</b> ou plus. Le jury garde la bouteille. À gagner : ${fmt(prem ? VIGNO_DEFI.coins : VIGNO_PRIX(R.place - 1))} ${COIN}</div>
        ${h ? `<p class="card-sub">Dernier passage : ${esc(h.nom)}, ${h.note} contre ${h.sa}. ${h.gagne ? 'Gagné.' : `${esc(h.rival)} a gardé sa place.`}</p>` : ''}
        ${fait ? `<p class="state-line">${quand}</p>` : ''}
        ${
            l.length
                ? l.slice(0, 5).map(({ c, note, l: d }) => `<div class="cut-row">${fiole(c)}<span class="br-txt"><b>${esc(c.name)}</b><small>${d.filter(x => x[1]).map(([t, x]) => `${t} ${x}`).join(' · ')}</small></span><span class="vg-note${note >= M.note ? ' ok' : ''}">${note}</span>${btn('Présenter', { act: 'vignoConcourir', data: { id: c.id }, kind: note >= M.note && !fait ? 'green' : '', size: 'sm', disabled: fait })}</div>`).join('') + (l.length > 5 ? `<p class="card-sub center">Vos cinq mieux notés sur ${l.length}.</p>` : '')
                : emptyGo(`Aucune bouteille de la robe « ${WINE_FAMILY_BY_ID[M.fam].short} » au caveau.`, 'Aller au chai', 'village/domaine#chai')
        }</div>
        ${section('Le classement')}<div class="card basket-board">${lignes.map((m, k) => (m.moi ? `<div class="you"><b>${k + 1}. Votre vignoble</b><span></span></div>` : `<div><b>${k + 1}. ${esc(m.name)}</b><span>${WINE_FAMILY_BY_ID[m.fam].short} · ${m.note}</span></div>`)).join('')}</div>`;
}

// ---------------- l'appellation ----------------
const REGLES = [
    ['family', 'La robe', WINE_FAMILIES, WINE_FAMILY_BY_ID],
    ['terroir', 'Le terroir', VINE_TERROIRS, VINE_TERROIR_BY_ID],
    ['vessel', 'Le fût', WINE_VESSELS, WINE_VESSEL_BY_ID],
    ['harvest', 'La vendange', HARVEST_STAGES, HARVEST_STAGE_BY_ID],
];
function appellation() {
    const A = G.vigno().aoc,
        reste = G.vignoAocReste(),
        r = (ui.sel.vignoAoc ||= { ...A.r }),
        n = Object.values(r).filter(Boolean).length,
        pareil = REGLES.every(([k]) => (r[k] || '') === (A.r[k] || '')),
        actif = G.vignoAocRegles();
    const suivent = G.vignoEnReserve().filter(G.vignoSuit).length;
    return `${card({
        icon: ['ui', 'vignoSceau'],
        title: `${esc(G.vignoAocNom())} ${renameBtn('vignoaoc', 'a', 'Nommer l’appellation')}`,
        sub: actif.length ? `${actif.map(([k, v]) => esc(REGLES.find(x => x[0] === k)[3][v].short)).join(', ')} : les vins qui suivent la règle valent ${pour(VIGNO_AOC.bonus[actif.length])} de plus. ${suivent} cuvée${s(suivent)} au caveau.` : 'Écrivez la règle de vos vins. Plus elle est stricte, plus ils valent cher.',
    })}
        <div class="card">${REGLES.map(
            ([k, t, l]) => `<div class="fm-sec"><div class="fm-sec-h"><b>${t}</b></div><div class="fm-chips"><button class="fm-chip${r[k] ? '' : ' on'}" data-act="vignoRegle" data-k="${k}" data-v=""><span>Libre</span></button>${l
                .filter(x => (k === 'terroir' ? G.ensureDomWine().plots[x.id].unlocked : k !== 'vessel' || G.domWineVesselUnlocked(x.id)))
                .map(x => `<button class="fm-chip${r[k] === x.id ? ' on' : ''}" data-act="vignoRegle" data-k="${k}" data-v="${x.id}"><span>${esc(x.short)}</span></button>`)
                .join('')}</div></div>`,
        ).join('')}
        <p class="card-sub center">${n ? `${n} règle${s(n)} : +${pour(VIGNO_AOC.bonus[n])} sur les vins mis en cuve ensuite.` : 'Choisissez au moins une règle.'}</p>
        ${reste ? `<p class="state-line">La règle peut changer dans ${jours(reste)}.</p>` : ''}
        ${btn('Déposer la règle', { act: 'vignoDeposer', kind: !reste && n && !pareil ? 'green' : '', disabled: !!reste || !n || pareil, wide: true })}</div>`;
}

// ---------------- le volet ----------------
export function vignoCrusHtml() {
    const point = x => (x ? 1 : 0);
    const T = innerTabs(
        'vignoCrus',
        [
            ['visites', 'Visites', null, G.vignoVisitesPretes() + point(G.vignoGrandePrete()) + point(G.vignoLivrePret())],
            ...(G.vignoFoudreOpen() ? [['foudre', 'Foudre', null, point(G.vignoCouchePrete()) + point(G.vignoSieclePret())]] : []),
            ...(G.vignoRangOpen() ? [['rang', 'Classement', null, point(G.vignoRangPret())]] : []),
            ...(G.vignoAocOpen() ? [['aoc', 'Appellation', null, 0]] : []),
        ],
        'visites',
    );
    const body = { visites, foudre, rang: classement, aoc: appellation }[T.cur]();
    const suite = [[VIGNO.foudre, 'le foudre du siècle'], [VIGNO.rang, 'le classement des grands crus'], [VIGNO.aoc, 'votre appellation']].find(([l]) => state.level < l);
    return `<div class="vg-crus">${G.vignoFoudreOpen() ? T.html : ''}${body}${suite ? `<div class="card"><p class="card-sub center">Au niveau ${suite[0]} : ${suite[1]}.</p></div>` : ''}</div>`;
}
export const vignoMilTxt = c => (c.mil ? `${esc(c.mil.name)} n° ${c.mil.n}` : '');

export function setupVignoFerme() {
    const verres = () => sheetOpts('vignoVisite');
    actions({
        vignoGeste: (el, d) => G.vignoGeste(+d.i, el),
        vignoBaptiser: el => G.vignoBaptiser(el),
        vignoPasser: (el, d) => G.vignoPasser(d.id),
        vignoLivre: el => G.vignoLivre(el),
        vignoMet: (el, d) => {
            const o = verres();
            o.l = [...(o.l || []), d.id];
        },
        vignoOte: (el, d) => {
            const o = verres();
            o.l = (o.l || []).filter(x => x !== d.id);
        },
        vignoServir: el => {
            const o = verres();
            if (G.vignoServir(o.id, o.l || [], el)) closeSheet('vignoVisite');
        },
        vignoVerser: (el, d) => G.vignoVerser(d.id, el),
        vignoTirer: el => G.vignoTirer(el),
        vignoConcourir: (el, d) => G.vignoConcourir(d.id, el),
        vignoRegle: (el, d) => (ui.sel.vignoAoc = { ...ui.sel.vignoAoc, [d.k]: d.v }),
        vignoDeposer: el => G.vignoAocDeposer(ui.sel.vignoAoc || {}, el) && (ui.sel.vignoAoc = null),
    });
}
