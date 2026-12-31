// Les écrans de la ferme de l'artisan, dans Atelier | Production : l'établi, la grande horloge et la boutique.
import { state } from '../../core/state.js';
import { fmt, s } from '../../core/format.js';
import { now } from '../../core/clock.js';
import { ITEMS } from '../../data/items.js';
import { VILLAGERS } from '../../data/village.js';
import {
    AF, AF_MAINS, AF_RANGS, AF_REPARE, AF_FORMES, AF_MATIERES, AF_FINITIONS, AF_SOINS, AF_ETABLI, AF_ACCORDS, AF_ELEVE, AF_HORLOGE,
} from '../../data/artisanferme.js'; // prettier-ignore
import { auventSvg, horlogeScene, pieceSvg } from '../../art/artisanferme.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { ico } from '../icons.js';
import { bar, btn, card, costRow, empty, emptyGo, nextAsk, section, segmented, tabDot, timer } from '../kit.js';
import { foldCard } from '../fold.js';
import { page } from '../pager.js';
import { innerTabs } from '../innertabs.js';
import { emblemIco } from '../emblem.js';
import { defineLive } from '../app.js';
import { defineSheet, closeSheet } from '../sheets.js';

const COIN = ico(['ui', 'coin']);
const etoiles = n =>
    `<span class="stars af-stars" aria-label="${n} étoile${s(n)}">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">${ico(['ui', 'star'])}</i>`).join('')}</span>`;
const pieces = n => ({ icon: ['ui', 'coin'], n, ok: state.money >= n });
const choses = need => Object.entries(need).map(([id, n]) => ({ icon: ['item', id], n, ok: (state.inventory[id] || 0) >= n }));
const vue = p => pieceSvg(p.f, p.m, p.x);
const vignette = p => `<span class="af-vig">${vue(p)}</span>`;
const maj = t => t[0].toUpperCase() + t.slice(1);
const rangTxt = n => `${n}${n === 1 ? 'er' : 'e'}`;

// les onglets de Production, dans cette ferme seulement
export function afOnglets() {
    if (!G.afRepareOuverte()) return null;
    const p = G.afPret();
    return innerTabs(
        'workshop',
        [
            ['machines', 'Machines'],
            ['etabli', 'L’établi', null, tabDot(G.afRepareAttend(), p.etabli)],
            ...(G.afHorlogeOuverte() ? [['horloge', 'L’horloge', null, p.horloge]] : []),
            ...(G.afBoutiqueOuverte() ? [['boutique', 'Boutique', null, p.boutique]] : []),
        ],
        'machines',
    );
}
export const afBlocs = cur => (cur === 'etabli' ? etabliBlocs() : cur === 'horloge' ? horlogeBlocs() : boutiqueBlocs());

// ---------------- l'établi ----------------
function reparer() {
    const n = G.afEtat().rep.n;
    if (G.afRepareFaite())
        return card({
            icon: ['ui', 'check'],
            title: 'La réparation du jour est faite',
            sub: `De nouveaux objets demain. ${n} réparé${s(n)}${n % AF_REPARE.merci ? `, une pierre offerte dans ${AF_REPARE.merci - (n % AF_REPARE.merci)}` : ''}.`,
        });
    return `<div class="card"><div class="card-title">À réparer aujourd’hui</div><div class="card-sub">Un seul par jour, au choix. Réparer vous apprend le métier.</div>${G.afCasses()
        .map(c => {
            const M = AF_MAINS[c.main],
                cout = choses(M.cost),
                ok = cout.every(x => x.ok);
            return `<div class="cut-row af-ligne af-casse">${ico(['villager', c.who], 'ico big')}<span class="br-txt"><b>${c.name}</b><small>${c.text}</small><small class="af-main">${ico(M.icon)}${M.name} +${AF_REPARE.pts}</small></span>${btn(`Réparer ${costRow(cout)}`, { act: 'afReparer', data: { id: c.id }, kind: ok ? 'green' : '', size: 'sm' })}</div>`;
        })
        .join('')}</div>`;
}
defineLive('afBanc', i => {
    const b = G.afEtat().bancs[+i];
    return b ? Math.min(1, 1 - (b.end - now()) / 1000 / AF_SOINS[b.s].time) : 0;
});
function bancs() {
    const A = G.afEtat(),
        p = G.afBancPrix();
    return `<div class="af-bancs">${A.bancs
        .map((b, i) => {
            if (!b) return `<div class="card af-banc">${ico(['ui', 'afEtabli'], 'ico big')}<small>Libre</small></div>`;
            const ok = G.afBancPret(b),
                q = G.afPiece(b.key);
            return `<div class="card af-banc${ok ? ' on' : ''}">${vignette(q)}${ok ? btn('Récupérer', { act: 'afRecuperer', data: { i }, kind: 'green', size: 'sm' }) : `${bar(0, '', `afBanc:${i}`)}<small>${timer(b.end)}</small>`}</div>`;
        })
        .join(
            '',
        )}${p ? `<div class="card af-banc">${ico(['ui', 'afEtabli'], 'ico big af-pale')}${btn(`${fmt(p)} ${COIN}`, { act: 'afBanc', size: 'sm', kind: state.money >= p ? 'green' : '', disabled: state.money < p, title: 'Un établi de plus' })}</div>` : ''}</div>`;
}
function clients() {
    const l = G.afClients(),
        C = G.afEtat().cl;
    return `${section('Ils voudraient')}<div class="card">${l
        .map((o, i) => {
            const x = G.afPourClient(o),
                juste = x && x.n === 3;
            return `<div class="cut-row af-ligne af-client">${ico(['villager', o.who], 'ico big')}<span class="br-txt"><b>${VILLAGERS[o.who].name}</b><small>${G.afDemande(o)}</small>${x ? `<small class="af-propose">${vignette(x.p)}${juste ? 'Exactement ce qu’il faut' : 'Presque : un détail ne va pas'}</small>` : ''}</span><span class="af-actes">${btn(x ? `${fmt(G.afClientPaie(x))} ${COIN}` : 'Livrer', { act: 'afServir', data: { i }, kind: juste ? 'green' : '', size: 'sm', disabled: !x, title: 'Livrer' })}${btn('Passer', { act: 'afPasser', data: { i }, kind: 'ghost', size: 'sm' })}</span></div>`;
        })
        .join('')}${l.length < 3 ? nextAsk(C.next, 'Prochaine demande') : ''}</div>`;
}
const choix = (part, id, on, lvl, haut, nom, bas = '') =>
    `<button class="pick-cell${on ? ' on' : ''}${lvl > state.level ? ' locked' : ''}" data-act="afChoisir" data-part="${part}" data-id="${id}" aria-pressed="${on}"${lvl > state.level ? ' disabled' : ''}><span class="pc-art">${lvl > state.level ? ico(['ui', 'lock']) : haut}</span><b>${nom}</b>${lvl > state.level ? `<small>niv. ${lvl}</small>` : bas}</button>`;
function composer() {
    const D = G.afEtat().draft,
        k = AF_FORMES[D.f].main,
        ouvertes = Object.keys(AF_MAINS).filter(G.afMainOuverte),
        pb = G.afBloque(),
        n = G.afEtoiles(k, D.s),
        besoin = G.afBesoin(D),
        p = { ...D, stars: n };
    return `${section('Sur mesure')}<div class="card af-composer">
        ${
            ouvertes.length > 1
                ? segmented(
                      ouvertes.map(id => [id, AF_MAINS[id].name.replace(/^L[ea’] ?/, '').replace(/^./, c => c.toUpperCase()), null]),
                      k,
                      'afMain',
                  )
                : ''
        }
        <div class="af-apercu"><span class="af-grand">${vue(D)}</span><span class="af-dit"><b>${G.afNom(D)}</b>${etoiles(n)}<small>Vaut ${fmt(G.afValeur(p))} ${COIN}${G.afPieces() > 1 ? ', deux pièces à la fois' : ''}</small><small>${AF_RANGS[G.afRang(k)].name}, ${AF_MAINS[k].name.toLowerCase()}</small></span></div>
        <div class="af-etape">La forme</div><div class="pick-grid af-trois">${G.afFormes(k)
            .map(f => choix('f', f, D.f === f, 1, pieceSvg(f, D.m), AF_FORMES[f].name))
            .join('')}</div>
        <div class="af-etape">La matière</div><div class="pick-grid af-choix">${G.afMatieres(k)
            .map(m =>
                choix('m', m, D.m === m, AF_MATIERES[m].lvl, pieceSvg(D.f, m), AF_MATIERES[m].name, `<small>${costRow(choses(AF_MATIERES[m].need))}</small>`),
            )
            .join('')}</div>
        <div class="af-etape">La finition</div><div class="pick-grid af-choix">${G.afFinitions(k)
            .map(x =>
                choix(
                    'x',
                    x,
                    D.x === x,
                    AF_FINITIONS[x].lvl,
                    pieceSvg(D.f, D.m, x),
                    AF_FINITIONS[x].name,
                    `<small>${costRow(choses(AF_FINITIONS[x].need)) || ''}</small>`,
                ),
            )
            .join('')}</div>
        <div class="af-etape">Le temps</div>${segmented(
            Object.entries(AF_SOINS).map(([id, x]) => [id, x.name]),
            D.s,
            'afSoin',
        )}
        <p class="card-sub center">${AF_SOINS[D.s].text}</p>
        ${pb ? `<p class="state-line">${pb}</p>` : ''}
        ${btn(`Fabriquer ${costRow(choses(besoin))}`, { act: 'afFabriquer', kind: pb ? '' : 'green', wide: true, disabled: !!pb })}</div>`;
}
function etagere() {
    const l = G.afStock();
    if (!l.length) return `${section('Vos pièces')}${empty('L’étagère est vide. Choisissez une forme, une matière et une finition.')}`;
    const P = page('afStock', l, 12, { foot: true });
    return `${section('Vos pièces')}<div class="card">${P.items
        .map(
            p =>
                `<div class="cut-row af-ligne">${vignette(p)}<span class="br-txt"><b>${G.afNom(p)}${p.n > 1 ? ` ×${p.n}` : ''}</b>${etoiles(p.stars)}</span>${btn(`${fmt(G.afValeur(p))} ${COIN}`, { act: 'afVendre', data: { key: p.key }, kind: 'gold', size: 'sm', title: 'Vendre une pièce' })}</div>`,
        )
        .join('')}</div>${P.more}`;
}
function eleve() {
    if (!G.afEleveOuvert()) return '';
    const E = G.afEtat().eleve,
        pret = G.afElevePret();
    const corps = E.job
        ? `<div class="cut-row af-ligne">${vignette(G.afPiece(E.job.key))}<span class="br-txt"><b>${G.afNom(G.afPiece(E.job.key))} ×${AF_ELEVE.lot}</b><small>${pret ? 'C’est prêt.' : `Prêt dans ${timer(E.job.end)}`}</small></span>${pret ? btn('Récupérer', { act: 'afEleveRendre', kind: 'green', size: 'sm' }) : ''}</div>`
        : `<p class="card-sub">Confiez-lui un modèle que vous avez déjà fait ${AF_ELEVE.connu} fois. Elle en fait ${AF_ELEVE.lot} en seize heures.</p>${btn('Choisir un modèle', { act: 'open', data: { sheet: 'afEleve' }, kind: G.afEleveModeles().length ? 'green' : '', wide: true, disabled: !G.afEleveModeles().length })}`;
    return foldCard(
        'afEleve',
        ['villager', AF_ELEVE.who],
        'Lucie apprend',
        pret ? 'C’est prêt' : E.job ? 'Au travail' : 'Elle attend un modèle',
        `${corps}<p class="card-sub">${E.lots >= AF_ELEVE.appris ? 'Elle travaille aussi bien que vous.' : `Une étoile de moins que vous, jusqu’à son ${AF_ELEVE.appris}e lot (${E.lots} fait${s(E.lots)}).`}</p>`,
        pret,
    );
}
function savoirs() {
    const l = Object.keys(AF_MAINS);
    return foldCard(
        'afMains',
        ['ui', 'star'],
        'Vos savoir-faire',
        l
            .filter(k => G.afMainPts(k))
            .map(k => `${maj(AF_MAINS[k].name.replace(/^L[ea’] ?/, ''))} ${G.afRang(k)}`)
            .slice(0, 3)
            .join(', ') || 'À commencer',
        `<p class="card-sub">Une réparation compte ${AF_REPARE.pts}, une pièce finie 1, une commande parfaite 1 de plus. À chaque rang, vos pièces gagnent en beauté.</p>${l
            .map(k => {
                const r = G.afRang(k),
                    N = AF_RANGS[r + 1],
                    p = G.afMainPts(k);
                return `<div class="need-row af-ligne af-savoir">${ico(AF_MAINS[k].icon)}<b>${AF_MAINS[k].name}</b><span class="af-prog">${bar(N ? (p - AF_RANGS[r].pts) / (N.pts - AF_RANGS[r].pts) : 1, 'gold')}</span><small>${AF_RANGS[r].name}${N ? ` · ${p}/${N.pts}` : ''}</small></div>`;
            })
            .join('')}`,
    );
}
function grandAtelier() {
    if (!G.afAtelierOuvert()) return '';
    const { coins, ...need } = AF_ETABLI.atelier,
        cout = [pieces(coins), ...choses(need)];
    return card({
        icon: ['ui', 'afEtabli'],
        title: 'Le grand atelier',
        sub: 'Deux pièces à la fois, pour les mêmes matériaux.',
        body: btn(`Construire ${costRow(cout)}`, { act: 'afAtelier', kind: 'green', wide: true, disabled: cout.some(x => !x.ok) }),
    });
}
function etabliBlocs() {
    const fait = G.afRepareFaite();
    if (!G.afEtabliOuvert())
        return [
            ['reparer', reparer()],
            ['savoirs', savoirs()],
            [
                'bientot',
                card({
                    icon: ['ui', 'lock'],
                    title: 'Le sur mesure',
                    sub: `S’ouvre au niveau ${AF.etabli} : une forme, une matière, une finition, et des clients.`,
                }),
            ],
        ];
    return [
        ...(fait ? [] : [['reparer', reparer()]]),
        ['bancs', bancs()],
        ['clients', clients()],
        ['composer', composer()],
        ['atelier', grandAtelier()],
        ['etagere', etagere()],
        ['eleve', eleve()],
        ['savoirs', savoirs()],
        ...(fait ? [['reparer', reparer()]] : []),
    ];
}
defineSheet('afEleve', {
    title: 'Quel modèle pour Lucie ?',
    render() {
        const l = G.afEleveModeles();
        if (G.afEtat().eleve.job || !l.length) return empty('Rien à lui confier pour le moment.');
        const P = page('afEleve', l, 12, { foot: true });
        return `${P.items
            .map(k => {
                const p = G.afPiece(`${k}.${G.afEleveEtoiles(k.split('.')[0])}`),
                    cout = choses(G.afEleveBesoin(k));
                return `<div class="cut-row af-ligne">${vignette(p)}<span class="br-txt"><b>${G.afNom(p)}</b>${etoiles(p.stars)}<small>${costRow(cout)}</small></span>${btn('Confier', { act: 'afEleveConfier', data: { k }, kind: 'green', size: 'sm', disabled: cout.some(x => !x.ok) })}</div>`;
            })
            .join('')}${P.more}`;
    },
});

// ---------------- la boutique ----------------
function vitrine() {
    const V = G.afPassants(),
        n = G.afPlaces(),
        marque = G.maisonBuilt(),
        env = AF_MAINS[G.afEnvie()],
        A = V.accord && AF_ACCORDS[V.accord];
    const cases = Array.from({ length: n }, (_, i) =>
        V.list[i]
            ? `<button class="af-case" data-act="afReprendre" data-i="${i}" title="Reprendre" aria-label="Reprendre : ${G.afNom(G.afPiece(V.list[i]))}">${vue(G.afPiece(V.list[i]))}<small>${fmt(G.afPrixVitrine(V.list[i]))}${COIN}</small></button>`
            : `<button class="af-case vide" data-act="open" data-sheet="afVitrine" title="Exposer une pièce" aria-label="Exposer une pièce">${ico(['ui', 'plus'])}</button>`,
    ).join('');
    // l'étagère va toujours jusqu'au bout de la vitrine
    const colonnes = n > 4 ? 3 : 2;
    const fond = '<span class="af-case fond"></span>'.repeat((colonnes - (n % colonnes)) % colonnes);
    return `<div class="af-boutique"><div class="af-enseigne">${marque ? emblemIco(state.maison.emblem) : ico(['ui', 'afVitrine'])}<b>${marque ? esc(state.maison.name) : 'La boutique'}</b></div><div class="af-auvent">${auventSvg()}</div><div class="af-vitre n${n}">${cases}${fond}</div></div>
        <div class="card af-caisse"><div class="card-main"><div class="card-title">${V.caisse ? `${fmt(V.caisse)} ${COIN} dans la caisse` : 'La caisse est vide'}</div><div class="card-sub">${
            V.list.length
                ? `Prochain passant dans ${timer(V.next)}. Touchez une pièce pour la reprendre.`
                : 'Exposez une pièce : un passant achète toutes les deux heures.'
        }</div></div>${btn('Encaisser', { act: 'afEncaisser', kind: V.caisse ? 'gold' : '', size: 'sm', disabled: !V.caisse })}</div>
        <div class="card"><div class="need-row af-ligne">${ico(env.icon)}<b>Cette semaine, on cherche ${env.name.replace(/^L/, 'l')}</b><small>+20 %</small></div>${Object.entries(
            AF_ACCORDS,
        )
            .map(
                ([id, a]) =>
                    `<div class="need-row af-ligne af-accord${V.accord === id ? ' on' : ''}">${ico(['ui', V.accord === id ? 'check' : 'star'])}<span class="br-txt"><b>${a.name}</b><small>${maj(a.text)}</small></span><small>+${Math.round(a.plus * 100)} %</small></div>`,
            )
            .join(
                '',
            )}<p class="card-sub">${A ? 'L’accord tient jusqu’à la dernière pièce vendue.' : 'Un accord demande trois pièces en vitrine au moins.'}${marque ? '' : ` La Maison (niveau 45) y ajoute une place et votre enseigne.`}</p></div>`;
}
function ensemble() {
    if (!G.afEnsembleOuvert()) return '';
    const o = G.afEnsemble();
    if (!o) return `${section('L’ensemble')}<div class="card">${nextAsk(G.afEtat().ens.next, 'Prochaine demande')}</div>`;
    const l = G.afEnsemblePieces(o),
        ok = l.every(Boolean),
        formes = G.afFormes(o.k);
    const quoi = o.par === 'm' ? `${AF_MATIERES[o.v].nom}, quelle que soit la finition` : `${AF_FINITIONS[o.v].nom}, quelle que soit la matière`;
    return `${section('L’ensemble')}<div class="card"><div class="card-title">${o.qui}, ${o.but}</div><div class="card-sub">Trois pièces ${quoi}. Deux étoiles au moins.</div><div class="af-trio">${formes
        .map(
            (f, i) =>
                `<span class="${l[i] ? 'ok' : ''}">${l[i] ? vue(l[i]) : pieceSvg(f, o.par === 'm' ? o.v : G.afMatieres(o.k)[0], o.par === 'x' ? o.v : 'simple')}<small>${l[i] ? ico(['ui', 'check']) : ''}${AF_FORMES[f].name}</small></span>`,
        )
        .join(
            '',
        )}</div><div class="af-rangee">${btn('Passer', { act: 'afEnsPasser', kind: 'ghost', size: 'sm' })}${btn(ok ? `Livrer ${fmt(G.afEnsemblePaie(l))} ${COIN}` : 'Livrer', { act: 'afEnsLivrer', kind: ok ? 'green' : '', disabled: !ok })}</div></div>`;
}
function salon() {
    if (!G.afSalonOuvert()) return '';
    const S = G.afEtat().salon,
        fait = G.afSalonFait(),
        r = S.r,
        l = fait ? r.keys.map(G.afPiece) : G.afSalonStand();
    const stand = l.length ? `<div class="af-trio">${l.map(p => `<span class="ok">${vue(p)}${etoiles(p.stars)}</span>`).join('')}</div>` : '';
    const body = fait
        ? `${stand}<div class="basket-board"><div class="you"><b>Vous</b><span>${r.note} · ${rangTxt(r.rang)}</span></div>${[...r.rivaux]
              .sort((a, b) => b.note - a.note)
              .map(x => `<div><b>${x.name}</b><span>${x.note}</span></div>`)
              .join(
                  '',
              )}</div><p class="card-sub center">${r.coins ? `Vous gagnez ${fmt(r.coins)} pièces${r.gem ? ` et une pierre (${r.gem})` : ''}. ` : ''}Prochain Salon à la saison suivante.</p>`
        : `<p class="card-sub">Un stand de trois pièces, qu’on vous rend. Le jury aime les étoiles, puis la variété des savoir-faire et des finitions.</p>${stand}${btn(l.length === 3 ? `Présenter ce stand · ${G.afSalonNote(l)} sur 100` : 'Il faut trois pièces sur l’étagère', { act: 'afSalon', kind: G.afSalonPret() ? 'green' : '', wide: true, disabled: !G.afSalonPret() })}`;
    return foldCard(
        'afSalon',
        ['ui', 'trophy'],
        'Le Salon des métiers d’art',
        fait ? `${rangTxt(r.rang)} cette saison` : S.medals[0] ? `${S.medals[0]} victoire${s(S.medals[0])}` : 'Cette saison',
        body,
        G.afSalonPret(),
    );
}
const boutiqueBlocs = () => [
    ['vitrine', vitrine()],
    ['ensemble', ensemble()],
    ['salon', salon()],
    ['etagere', etagere()],
];
defineSheet('afVitrine', {
    title: 'Exposer une pièce',
    render() {
        const l = G.afStock();
        if (!l.length) return emptyGo('Aucune pièce sur l’étagère.', 'Aller à l’établi', 'machines/workshop#etabli');
        const V = G.afPassants();
        const P = page('afExpose', l, 12, { foot: true });
        return `<p class="card-sub center">${V.list.length} sur ${G.afPlaces()} en vitrine</p>${P.items
            .map(
                p =>
                    `<div class="cut-row af-ligne">${vignette(p)}<span class="br-txt"><b>${G.afNom(p)}${p.n > 1 ? ` ×${p.n}` : ''}</b>${etoiles(p.stars)}</span>${btn('Exposer', { act: 'afExposer', data: { key: p.key }, kind: 'green', size: 'sm' })}</div>`,
            )
            .join('')}${P.more}`;
    },
});

// ---------------- la grande horloge ----------------
function horlogeBlocs() {
    const age = G.afHorlogeAge(),
        A = AF_HORLOGE[age],
        N = G.afHorlogeSuite(),
        H = G.afEtat().hor;
    const scene = `<div class="af-scene"><svg viewBox="0 -8 160 196" role="img" aria-label="${A.name}">${horlogeScene(age, G.season().id)}</svg></div>
        <div class="card center af-age"><b>${A.name}</b><span class="card-sub">${A.text}</span>${A.rate ? `<span class="chip">${ico(['machine', 'mill'])}Toutes vos machines vont ${A.rate} % plus vite</span>` : ''}</div>`;
    let suite;
    if (!N) {
        const j = G.afCadeauJours();
        suite = card({
            icon: ['item', 'ruby'],
            title: 'Le présent du village',
            sub: j ? `Trois pierres, dans ${j} jour${s(j)}.` : 'Trois pierres vous attendent au pied de l’horloge.',
            side: btn('Prendre', { act: 'afCadeau', kind: j ? '' : 'gold', size: 'sm', disabled: !!j }),
        });
    } else {
        const tot = state.level < N.lvl;
        const lignes = Object.keys(N.need).map(id => {
            const g = H.given[id] || 0,
                left = G.afHorlogeReste(id),
                a = state.inventory[id] || 0;
            return `<div class="need-row af-ligne">${ico(['item', id])}<b>${ITEMS[id].name}</b>${bar(g / N.need[id])}<small>${fmt(g)}/${fmt(N.need[id])}</small>${left ? btn('Donner', { act: 'afDon', data: { id }, size: 'sm', kind: a ? 'green' : '', disabled: tot || !a }) : ico(['ui', 'check'])}</div>`;
        });
        for (const k of Object.keys(N.pieces)) {
            const mis = H.pieces[k] && G.afPiece(H.pieces[k]),
                peut = !tot && G.afHorlogePieces(k).length;
            lignes.push(
                `<div class="need-row af-ligne af-need">${mis ? vignette(mis) : ico(AF_MAINS[k].icon)}<span class="br-txt"><b>${mis ? G.afNom(mis) : `Une pièce : ${AF_MAINS[k].name.toLowerCase()}`}</b>${mis ? '' : etoiles(N.pieces[k])}</span>${mis ? ico(['ui', 'check']) : btn('Choisir', { act: 'open', data: { sheet: 'afPoser', k }, size: 'sm', kind: peut ? 'green' : '', disabled: !peut })}</div>`,
            );
        }
        if (N.senteur) {
            const peut = !tot && G.afParfums().length;
            lignes.push(
                `<div class="need-row af-ligne af-need">${ico(['ui', 'senteurs'])}<span class="br-txt"><b>${H.senteur ? esc(H.senteur) : 'Un de vos parfums'}</b>${H.senteur ? '' : '<small>Créé aux Senteurs (Atelier, Créations)</small>'}</span>${H.senteur ? ico(['ui', 'check']) : btn('Choisir', { act: 'open', data: { sheet: 'afPoser', k: 'senteur' }, size: 'sm', kind: peut ? 'green' : '', disabled: !peut })}</div>`,
            );
        }
        const pret = G.afHorlogePrete();
        suite = `${section(`La suite : ${N.name.toLowerCase()}`)}<div class="card af-suite">${tot ? `<p class="state-line">S’ouvre au niveau ${N.lvl}.</p>` : ''}${lignes.join('')}
            <div class="card-sub">Ensuite, toutes vos machines iront ${N.rate} % plus vite.</div>${btn(`Bâtir ${costRow([pieces(N.coins)])}`, { act: 'afBatir', kind: pret ? 'green' : '', wide: true, disabled: !pret })}</div>`;
    }
    const faites = AF_HORLOGE.slice(1, age + 1).map(x => `<div class="need-row af-ligne"><b>${x.name}</b><small>${x.text}</small></div>`);
    return [
        ['scene', scene],
        ['suite', suite],
        ['faites', faites.length ? foldCard('afEtapes', ['ui', 'afHorloge'], 'Ses étapes', `${age} sur ${AF_HORLOGE.length - 1}`, faites.join('')) : ''],
    ];
}
defineSheet('afPoser', {
    title: 'Pour la grande horloge',
    render(o) {
        const N = G.afHorlogeSuite();
        if (!N) return empty('L’horloge est finie.');
        if (o.k === 'senteur') {
            const l = G.afParfums();
            return l.length
                ? l
                      .map(
                          p =>
                              `<div class="cut-row af-ligne">${ico(['ui', 'senteurs'], 'ico big')}<span class="br-txt"><b>${esc(p.name)}</b></span>${btn('Choisir', { act: 'afParfumer', data: { id: p.id }, kind: 'green', size: 'sm' })}</div>`,
                      )
                      .join('')
                : empty('Aucun de vos parfums en stock.');
        }
        const l = N.pieces[o.k] ? G.afHorlogePieces(o.k) : [];
        if (!l.length) return empty('Aucune pièce ne convient pour le moment.');
        const P = page('afPoser', l, 12, { foot: true });
        return `<p class="card-sub center">Elle restera dans l’horloge pour toujours.</p>${P.items
            .map(
                p =>
                    `<div class="cut-row af-ligne">${vignette(p)}<span class="br-txt"><b>${G.afNom(p)}</b>${etoiles(p.stars)}</span>${btn('Choisir', { act: 'afPoser', data: { key: p.key }, kind: 'green', size: 'sm' })}</div>`,
            )
            .join('')}${P.more}`;
    },
});

export function setupArtisanFerme() {
    actions({
        afReparer: (el, d) => G.afReparer(d.id, el),
        afMain: (el, d) => G.afChoisir('main', d.v),
        afChoisir: (el, d) => G.afChoisir(d.part, d.id),
        afSoin: (el, d) => G.afChoisir('s', d.v),
        afFabriquer: el => G.afFabriquer(el),
        afRecuperer: (el, d) => G.afRecuperer(+d.i, el),
        afBanc: () => G.afAcheterBanc(),
        afAtelier: () => G.afAcheterAtelier(),
        afServir: (el, d) => G.afServir(+d.i, el),
        afPasser: (el, d) => G.afPasser(+d.i),
        afVendre: (el, d) => G.afVendre(d.key, el),
        afEleveConfier: (el, d) => G.afEleveConfier(d.k, el) && closeSheet('afEleve'),
        afEleveRendre: el => G.afEleveRendre(el),
        afExposer: (el, d) => G.afExposer(d.key, el) && G.afPassants().list.length >= G.afPlaces() && closeSheet('afVitrine'),
        afReprendre: (el, d) => G.afReprendre(+d.i),
        afEncaisser: el => G.afEncaisser(el),
        afEnsLivrer: el => G.afEnsembleLivrer(el),
        afEnsPasser: () => G.afEnsemblePasser(),
        afSalon: el => G.afSalonPresenter(el),
        afDon: (el, d) => G.afHorlogeDonner(d.id, el),
        afPoser: (el, d) => G.afHorlogePoser(d.key, el) && closeSheet('afPoser'),
        afParfumer: (el, d) => G.afHorlogeParfumer(d.id, el) && closeSheet('afPoser'),
        afBatir: el => G.afHorlogeBatir(el),
        afCadeau: el => G.afCadeau(el),
    });
}
