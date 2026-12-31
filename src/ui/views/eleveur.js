// Les écrans de la ferme de l'éleveur, dans Animaux | Prés : le chien de berger et son troupeau du jour, le livre des lignées,
// le caractère du pré et sa meneuse, les bêtes demandées, et ce que tout cela ajoute à la fiche d'une bête.
import { state } from '../../core/state.js';
import { fmt, s } from '../../core/format.js';
import { ANIMALS } from '../../data/animals.js';
import { COMICE_CAT } from '../../data/elevage.js';
import { ANIMAL_TRAITS, LOOKS } from '../../data/genetics.js';
import { VILLAGERS } from '../../data/village.js';
import { ELV_RANGS, ELV_GRILLE, ELV_SECOND, ELV_CARACTERES, ELV_CA_IDS, ELV_MENEUSE, ELV_DEMANDES, ELV_ENVIES, ELV_ETAPES, ELV_LIVRE } from '../../data/eleveur.js';
import { elvCadre, elvPre, elvScene } from '../../art/eleveur.js';
import * as G from '../../systems/index.js';
import { actions, byId, esc, QUIET } from '../dom.js';
import { art, artImg, ico } from '../icons.js';
import { bar, btn, card, chip, costRow, empty, hearts, nextAsk, section } from '../kit.js';
import { foldCard } from '../fold.js';
import { page } from '../pager.js';
import { refresh, save } from '../app.js';
import { defineSheet, openSheet, closeSheet, sheetOpts, topSheet } from '../sheets.js';
import { animalKey, genHasLook, genWrap } from '../genlook.js';
import { reduceMotion } from '../fx.js';
import { renameBtn } from '../sheets/rename.js';

const COIN = ico(['ui', 'coin']);
const { w: W, h: H } = ELV_GRILLE;
const pieces = n => costRow([{ icon: ['ui', 'coin'], n, ok: state.money >= n }]);
const bas = t => t[0].toLowerCase() + t.slice(1);
const etoiles = n => `<span class="elv-stars" aria-label="${n} étoile${s(n)}">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">${ico(['ui', 'star'])}</i>`).join('')}</span>`;
const portrait = a => (genHasLook(a.g) ? genWrap(art('animal', animalKey(a.type, a.g)), a.g) : artImg('animal', animalKey(a.type, a.g)));
const vues = type => (COMICE_CAT[type] || ANIMALS[type].name).toLowerCase().replace(/^les /, '');
const gene = id => ANIMAL_TRAITS.find(t => t.id === id);
const need = (icon, name, n, of) => `<div class="need-row">${ico(icon)}<b>${name}</b><small>${fmt(n)}/${fmt(of)}</small>${n >= of ? ico(['ui', 'check']) : bar(n / of)}</div>`;

// ======================= le chien =======================
function chienCarte() {
    if (!state.dog.owned)
        return card({
            icon: ['ui', 'dog'],
            title: 'Il vous faut un chien',
            sub: 'Un chien de ferme vous attend au magasin. Ensuite, vous le dresserez ici, un troupeau par jour.',
            side: btn('Y aller', { act: 'go', data: { path: 'market/shop#decos' }, kind: 'gold', size: 'sm' }),
        });
    const rang = G.elvRang(),
        A = ELV_RANGS[rang],
        N = G.elvRangNext(),
        c = G.elvEtat().chien,
        j = G.elvJeu(),
        reste = G.elvJourReste();
    const scene = `<div class="elv-scene"><svg viewBox="0 0 160 110" role="img" aria-label="${A.name}">${elvScene(rang, !!G.elvSecond(), G.season().id)}</svg></div>
        <div class="card center elv-rang"><b>${esc(state.dog.name)}, ${bas(A.name)}</b><span class="card-sub">${A.text}</span>${A.rate ? chip(`Toutes vos bêtes vont ${A.rate} % plus vite`, ['animal', 'cow']) : ''}</div>`;
    const jour = `<div class="card"><div class="card-head">${ico(['animal', (j || { type: 'sheep' }).type], 'ico big')}<div class="card-main"><div class="card-title">Le troupeau du jour</div><div class="card-sub">${
        reste
            ? `${esc(G.elvAuTravail())} doit rentrer ${G.elvJeu().g.betes.length > 1 ? `${G.elvJeu().g.betes.length} bêtes` : 'une bête'} au parc.${reste > 1 ? ` Encore ${reste} troupeaux.` : ''}`
            : `Tout le monde est rentré. Revenez demain.${j && j.coeur ? ` ${esc(j.coeur)} a gagné un cœur.` : ''}`
    }</div></div>${reste ? '' : etoiles(j ? j.etoiles : 0)}</div>${reste ? btn(G.elvJeu().pas ? 'Reprendre' : 'Rentrer le troupeau', { act: 'elvOuvre', data: { quoi: 'jour' }, kind: 'green', wide: true }) : ''}</div>`;
    const tot = N && state.level < N.lvl;
    const suite = N
        ? `<div class="card elv-suite"><div class="card-title">Son prochain rang : ${bas(N.name)}</div>${tot ? `<p class="state-line">S’ouvre au niveau ${N.lvl}. Ses étoiles comptent déjà.</p>` : ''}
            ${need(['ui', 'star'], 'Étoiles', Math.min(c.pts, N.stars), N.stars)}<div class="card-sub">Ensuite, toutes vos bêtes iront ${N.rate} % plus vite.</div>
            ${btn('Passer au rang suivant', { act: 'elvRang', kind: G.elvRangPret() ? 'gold' : '', wide: true, disabled: !G.elvRangPret() })}</div>`
        : '';
    return scene + jour + suite;
}
function secondCarte() {
    const x = G.elvSecond();
    if (x) return `<div class="card"><div class="card-head">${ico(['ui', 'elvChien2'], 'ico big')}<div class="card-main"><div class="card-title">${esc(x.name)} ${renameBtn('elvchien', 0, 'Renommer le chien')}</div><div class="card-sub">Le second chien : un deuxième troupeau à rentrer chaque jour.</div></div></div></div>`;
    if (!G.elvSecondOpen()) return '';
    return card({
        icon: ['ui', 'elvChien2'],
        title: 'Un second chien',
        sub: 'Il vient de la ferme d’en haut, et il apprend vite. Avec lui, deux troupeaux à rentrer par jour.',
        side: btn(`${fmt(ELV_SECOND.coins)} ${COIN}`, { act: 'elvAdopter', size: 'sm', kind: state.money >= ELV_SECOND.coins ? 'green' : '', disabled: state.money < ELV_SECOND.coins, title: 'Adopter' }),
    });
}
function concoursCarte() {
    if (!G.elvConcoursOpen()) return '';
    const E = G.elvEtat(),
        c = E.concours,
        m = E.medailles || [0, 0, 0];
    const med = m.some(Boolean) ? `<p class="elv-med">Vos médailles : ${['medalG', 'medalS', 'medalB'].map((id, i) => (m[i] ? `${ico(['ui', id])}${m[i]}` : '')).join(' ')}</p>` : '';
    const body = G.elvConcoursFait()
        ? `<p class="card-sub">${c.rang === 1 ? 'Premier prix' : `${c.rang}e place`} cette saison, avec ${c.gestes} pas pour ${c.court} au plus court.${c.coins ? ` ${fmt(c.coins)} pièces et ${c.cocardes} cocardes.` : ''} Le prochain concours a lieu à la saison suivante.</p>
            ${[...c.rivaux.map(r => [r.name, r.note]), [state.dog.name, c.note, true]].sort((a, b) => b[1] - a[1]).map(([n, x, moi], i) => `<div class="need-row${moi ? ' elv-moi' : ''}"><small>${i + 1}</small><b>${esc(n)}</b>${bar(x / 100)}<small>${x}/100</small></div>`).join('')}`
        : `<p class="card-sub">Une fois par saison, un pré difficile. Chaque pas compte, même celui qu’on reprend.</p>${btn(E.essai && E.essai.gestes && G.elvJeu('concours').gestes ? 'Reprendre' : 'Se présenter', { act: 'elvOuvre', data: { quoi: 'concours' }, kind: 'green', wide: true })}`;
    return foldCard('elvConcours', ['ui', 'trophy'], 'Le concours des chiens de berger', G.elvConcoursFait() ? 'Passé' : 'Ouvert', body + med, G.elvConcoursPret());
}
export const elvChienBlocs = () => [
    ['chien', chienCarte()],
    ['concours', concoursCarte()],
    ['second', secondCarte()],
];

// ---------------- le tiroir de la grille ----------------
let file = []; // les positions à montrer l'une après l'autre
let horloge = 0;
function pose(p, sec) {
    const b = byId('elv-board');
    if (!b || !p) return;
    b.classList.toggle('sec', !!sec);
    [p.dog, ...p.betes].forEach((c, i) => {
        const el = b.querySelector(`[data-p="${i}"]`);
        if (!el) return;
        const x = c % W,
            y = Math.floor(c / W),
            x0 = el.dataset.x === undefined ? x : +el.dataset.x;
        if (x !== x0) el.classList.toggle('flip', i ? x > x0 : x > x0);
        el.dataset.x = x;
        el.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
        el.style.zIndex = y + 1;
    });
}
function defile() {
    clearTimeout(horloge);
    if (!file.length) return;
    pose(file.shift(), reduceMotion());
    if (file.length) horloge = setTimeout(defile, reduceMotion() ? 0 : 170);
}
function aJour() {
    const o = topSheet() && topSheet().name === 'elvJeu' ? sheetOpts('elvJeu') : null,
        j = o && G.elvJeu(o.quoi),
        b = byId('elv-board');
    if (!j || !b || file.length) return;
    const neuf = !b.dataset.pret;
    b.dataset.pret = 1;
    pose(G.elvPosition(j), neuf || reduceMotion());
}
// le chien va vers la case touchée, si elle est sur sa ligne ou sa colonne
function vers(quoi, to, at) {
    const j = G.elvJeu(quoi);
    if (!j || j.fini) return false;
    const p = G.elvPosition(j);
    const dx = (to % W) - (p.dog % W),
        dy = Math.floor(to / W) - Math.floor(p.dog / W);
    if ((dx && dy) || (!dx && !dy)) return false;
    return marche(quoi, dx > 0 ? 'd' : dx < 0 ? 'g' : dy > 0 ? 'b' : 'h', Math.abs(dx + dy), at);
}
function marche(quoi, dir, n, at) {
    const j = G.elvJeu(quoi);
    let fait = 0;
    while (fait < n && G.elvPas(quoi, dir, at)) {
        fait++;
        file.push(G.elvPosition(j));
    }
    if (fait) defile();
    return !!fait;
}
defineSheet('elvJeu', {
    title: o => (o.quoi === 'concours' ? 'Le concours des chiens de berger' : 'Rentrer le troupeau'),
    cls: 'elv-jeu',
    open() {
        file = [];
    },
    render(o) {
        // la grille finie reste à l'écran, même si un second troupeau attend
        const j = o.fini || G.elvJeu(o.quoi);
        if (!j) return empty('Tous les troupeaux sont rentrés. Revenez demain.');
        if (j.fini) o.fini = j;
        const n = G.elvGestes(j),
            [a, b] = G.elvLimites(j.g.court);
        requestAnimationFrame(aJour);
        const board = `<div class="elv-board" id="elv-board" data-cle="${o.quoi === 'concours' ? 'concours' : j.cle}" style="aspect-ratio:${W}/${H}"><svg viewBox="0 0 ${W * 20} ${H * 20}" aria-hidden="true">${elvPre(j.g, W, H)}</svg>
            <span class="elv-pion elv-dog" data-p="0">${artImg('ui', G.elvSecond() && o.quoi === 'jour' && (j.cle || '').endsWith(':1') ? 'elvChien2' : 'dog')}</span>${j.g.betes.map((_, i) => `<span class="elv-pion" data-p="${i + 1}">${artImg('animal', j.type)}</span>`).join('')}
            <div class="elv-cases" style="grid-template-columns:repeat(${W},1fr)">${Array.from({ length: W * H }, (_, i) => `<button data-act="elvVers" data-c="${i}" aria-label="Rangée ${Math.floor(i / W) + 1}, case ${(i % W) + 1}"></button>`).join('')}</div></div>`;
        const c = G.elvEtat().concours;
        const fin =
            o.quoi === 'concours'
                ? () => `<div class="card center elv-fin"><b>${c.rang === 1 ? 'Premier prix !' : `${c.rang}e place`}</b><span class="card-sub">${n} pas, pour ${j.g.court} au plus court : ${c.note}/100.${c.coins ? ` Vous gagnez ${fmt(c.coins)} pièces et ${c.cocardes} cocardes.` : ' Les trois premiers sont récompensés.'}</span>${btn('Fermer', { act: 'sheetClose', wide: true })}</div>`
                : () => `<div class="card center elv-fin">${etoiles(j.etoiles)}<b>Tout le monde est rentré !</b><span class="card-sub">${n} pas, pour ${j.g.court} au plus court.${j.coeur ? ` ${esc(j.coeur)} a gagné un cœur.` : ''}</span>${G.elvJourReste() ? btn('Le troupeau suivant', { act: 'elvSuivant', kind: 'green', wide: true }) : btn('Fermer', { act: 'sheetClose', wide: true })}</div>`;
        return [
            ['regle', j.fini ? '' : `<p class="card-sub center">Touchez une case sur la ligne du chien. Les bêtes à côté de lui s’écartent d’un pas. Menez-les toutes sur la paille.</p>`],
            ['board', board],
            [
                'pied',
                j.fini
                    ? fin()
                    : `<div class="elv-compte"><b>${n} pas</b><span class="card-sub">${o.quoi === 'concours' ? `${j.g.court} au plus court` : `${etoiles(3)} jusqu’à ${a} pas, ${etoiles(2)} jusqu’à ${b}`}</span></div><div class="row-btns">${btn('Tout reprendre', { act: 'elvRecommence', disabled: !j.pas })}${btn('Un pas en arrière', { act: 'elvRetour', disabled: !j.pas })}</div>`,
            ],
        ];
    },
});

// ======================= le caractère =======================
// le pré regardé : son caractère, et sa meneuse
export function elvCaRow(k) {
    if (!G.elvCaOpen() || !G.inPasture(k).some(G.elvACaractere)) return '';
    const h = G.elvHumeur(k);
    return `<button class="row birth-row elv-ca" data-act="open" data-sheet="elvMeneuse" data-k="${k}"><span class="row-main"><span>${ico(h ? ELV_CARACTERES[h.ca].icon : ['ui', 'elvCloche'])}${h ? ELV_CARACTERES[h.ca].herd : 'Troupeau sans meneuse'}</span><small>${
        h ? `Mené par ${esc(h.m.name)} : ${ELV_CARACTERES[h.ca].fx(h.pct)}` : 'Donnez-lui une meneuse : elle donne son caractère à tout le pré'
    }</small></span><span class="row-side">›</span></button>`;
}
const tete = (a, side, extra = '') => `<div class="cut-row elv-tete"><span class="elv-art">${portrait(a)}</span><span class="br-txt"><b>${esc(a.name)}</b><small>${extra}</small></span>${side}</div>`;
defineSheet('elvMeneuse', {
    title: 'La meneuse du troupeau',
    render(o) {
        const k = +o.k,
            h = G.elvHumeur(k),
            l = G.inPasture(k).filter(a => G.isAdult(a) && G.elvACaractere(a)),
            n = Object.fromEntries(ELV_CA_IDS.map(ca => [ca, l.filter(a => G.elvCaDe(a) === ca).length]));
        const tri = [...l].sort((a, b) => (h && h.m === b) - (h && h.m === a) || G.elvPeutMener(b) - G.elvPeutMener(a) || n[G.elvCaDe(b)] - n[G.elvCaDe(a)] || (b.love || 0) - (a.love || 0));
        const p = page(`elvMeneuse${k}`, tri, 12, { foot: true });
        return `<p class="card-sub">Tout le pré prend le caractère de sa meneuse. Plus il compte de bêtes du même caractère, plus l’effet est fort. Il lui faut ${ELV_MENEUSE} cœurs.</p>
            ${section('Les caractères, au plus fort')}
            <div class="elv-cas">${ELV_CA_IDS.map(ca => `<div class="need-row">${ico(ELV_CARACTERES[ca].icon)}<b>${ELV_CARACTERES[ca].name}</b><small>${ELV_CARACTERES[ca].fx(Math.round(ELV_CARACTERES[ca].max * 100))}</small><span class="elv-n">${n[ca]}</span></div>`).join('')}</div>
            ${section('Les bêtes du pré', `<small>${l.length} adulte${s(l.length)}</small>`)}${
                l.length
                    ? p.items
                          .map(a =>
                              tete(
                                  a,
                                  h && h.m === a ? `<span class="chip ok">${ico(['ui', 'elvCloche'])}Meneuse</span>` : btn('Nommer', { act: 'elvNommer', data: { id: a.uid }, size: 'sm', kind: G.elvPeutMener(a) ? 'green' : '', disabled: !G.elvPeutMener(a) }),
                                  `${ico(ELV_CARACTERES[G.elvCaDe(a)].icon)}${ELV_CARACTERES[G.elvCaDe(a)].name} · ${hearts(a.love || 0)}`,
                              ),
                          )
                          .join('') + p.more
                    : empty('Aucune bête adulte dans ce pré.')
            }`;
    },
});
// dans la fiche d'une bête : son caractère, et sa place au livre
export function elvFiche(a) {
    if (!G.elvACaractere(a)) return '';
    const ca = G.elvCaDe(a),
        C = ELV_CARACTERES[ca],
        k = a.p || 0,
        mene = G.elvMeneuse(k) === a,
        R = G.elvRace(),
        note = G.elvDeRace(a) ? G.elvNote(a) : null;
    const lg = note
        ? `<div class="cut-row">${ico(['ui', 'elvLivre'])}<span class="br-txt"><b>Race « ${esc(R.name)} », génération ${a.lg}</b><small>Notée ${note.score}/100 : ${noteDetail(note)}</small></span></div>`
        : '';
    return `<div class="gene-box elv-fiche"><div class="cut-row">${ico(C.icon)}<span class="br-txt"><b>Caractère : ${C.name.toLowerCase()}</b><small>${mene ? 'Elle mène le troupeau de son pré.' : a.love >= ELV_MENEUSE ? 'Si elle mène le troupeau, tout le pré lui ressemble.' : `Avec ${ELV_MENEUSE} cœurs, elle pourra mener le troupeau.`}</small></span>${
        mene || !G.elvPeutMener(a) ? '' : btn('Nommer meneuse', { act: 'elvNommer', data: { id: a.uid }, size: 'sm', icon: ['ui', 'elvCloche'] })
    }</div>${lg}</div>`;
}

// ======================= les bêtes demandées =======================
export function elvDemandesCard() {
    if (!G.elvDemOpen()) return '';
    const l = G.elvDemandes(),
        pret = G.elvDemPretes(),
        D = G.elvEtat().dem;
    const body = `<p class="card-sub">Au village, on cherche une bête pour son caractère. Vous choisissez laquelle confier${D.done ? ` (${D.done} confiée${s(D.done)} jusqu’ici)` : ''}.</p>${l
        .map((o, i) => {
            const ok = G.elvPourDemande(o).length;
            return `<div class="cut-row">${ico(['animal', o.type], 'ico big')}<span class="br-txt"><b>${ANIMALS[o.type].name} · ${ELV_CARACTERES[o.ca].name.toLowerCase()}</b><small>${VILLAGERS[o.who] ? `${VILLAGERS[o.who].name}. ` : ''}${ELV_ENVIES[o.ca]}</small></span>${btn('Passer', { act: 'elvPasser', data: { i }, kind: 'ghost', size: 'sm' })}${btn(`${fmt(o.pay)} ${COIN}`, { act: 'open', data: { sheet: 'elvConfier', i }, kind: ok ? 'green' : '', size: 'sm', disabled: !ok, title: 'Choisir une bête' })}</div>`;
        })
        .join('')}${l.length < ELV_DEMANDES.max ? nextAsk(D.next, 'Prochaine demande') : ''}`;
    return foldCard('elvDemandes', ['ui', 'heart'], 'Les bêtes demandées', pret ? `${pret} à confier` : `${l.length} demande${s(l.length)}`, body, pret > 0);
}
defineSheet('elvConfier', {
    title: 'Quelle bête confier ?',
    render(o) {
        const x = G.elvDemandes()[+o.i],
            l = x ? G.elvPourDemande(x) : [];
        if (!l.length) return empty('Aucune bête ne convient pour le moment.');
        const p = page('elvConfier', l, 12, { foot: true });
        return `<p class="card-sub">Elle quitte la ferme pour de bon. Les meneuses et les bêtes du livre ne sont pas proposées.</p>${p.items.map(a => tete(a, btn('Confier', { act: 'elvConfier', data: { i: o.i, id: a.uid }, kind: 'green', size: 'sm' }), hearts(a.love || 0))).join('')}${p.more}`;
    },
});

// ======================= le livre des lignées =======================
const noteDetail = n => `gènes ${n.parts.genes}, gène visé ${n.parts.vise}, robe ${n.parts.robe}, cœurs ${n.parts.hearts}`;
const robeNom = i => (i ? `Robe ${G.robeName('c', i)}` : 'Robe naturelle');
function vide() {
    const ok = G.elvEspeces().length;
    return `<div class="elv-cadre"><svg viewBox="0 0 160 136" aria-hidden="true">${elvCadre(0, G.season().id)}</svg><span class="elv-nom">À écrire</span></div>
        <div class="card center"><div class="card-title">Fonder votre race</div><p class="card-sub">Choisissez une espèce et deux bêtes. Leurs petits entrent au livre, génération après génération, jusqu’au grand Salon, au niveau 100.</p>${
            ok ? btn('Ouvrir le livre', { act: 'open', data: { sheet: 'elvFonder' }, kind: 'green', wide: true }) : '<p class="state-line">Il vous faut deux bêtes adultes de la même espèce.</p>'
        }</div>`;
}
function lignee() {
    const R = G.elvRace();
    if (!R) return vide();
    const A = ELV_ETAPES[R.etape],
        N = G.elvEtapeNext(),
        l = G.elvTroupeau(),
        belle = [...l].sort((a, b) => G.elvNote(b).score - G.elvNote(a).score)[0],
        jeunes = state.animals.filter(a => G.elvDeRace(a) && !G.isAdult(a)).length;
    const cadre = `<div class="elv-cadre"><svg viewBox="0 0 160 136" role="img" aria-label="${A.name}">${elvCadre(R.etape, G.season().id)}</svg><span class="elv-bete">${belle ? portrait(belle) : artImg('animal', R.type)}</span><span class="elv-nom">${esc(R.name)}</span></div>
        <div class="card center elv-rang"><b>${A.name} ${renameBtn('elvrace', 0, 'Renommer la race')}</b><span class="card-sub">${A.text}</span>${A.rate ? chip(`Les bêtes de la race vont ${A.rate} % plus vite`, ['animal', R.type]) : ''}</div>`;
    const ecrire = G.elvAEcrire();
    const pages = ecrire.length
        ? `<div class="card"><div class="card-head">${ico(['ui', 'elvLivre'], 'ico big')}<div class="card-main"><div class="card-title">${ecrire.length > 1 ? 'Des pages à écrire' : 'Une page à écrire'}</div><div class="card-sub">Choisissez la bête qui restera au livre pour sa génération.</div></div></div><div class="chips-row">${ecrire.map(g => btn(`Génération ${g} · ${fmt(ELV_LIVRE.page(g))} ${COIN}`, { act: 'open', data: { sheet: 'elvEcrire', gen: g }, kind: 'gold', size: 'sm' })).join('')}</div></div>`
        : '';
    let suite;
    if (N) {
        const tot = state.level < N.lvl,
            ic = { gen: ['ui', 'elvLivre'], tetes: ['animal', R.type], robe: ['ui', 'cpCarnet'], notes: ['ui', 'star'], prime: ['ui', 'medalG'] };
        suite = `<div class="card elv-suite"><div class="card-title">Prochaine étape : ${bas(N.name)}</div>${tot ? `<p class="state-line">S’ouvre au niveau ${N.lvl}. Vous pouvez déjà préparer la suite.</p>` : ''}${G.elvConditions().map(c => need(ic[c.id], c.text, c.n, c.of)).join('')}
            <div class="card-sub">Ensuite, les bêtes de la race iront ${N.rate} % plus vite.</div>${btn(`${N.lvl === 100 ? 'La présenter au grand Salon' : 'Franchir l’étape'} ${pieces(N.coins)}`, { act: 'elvFranchir', kind: G.elvEtapePrete() ? 'green' : '', wide: true, disabled: !G.elvEtapePrete() })}</div>`;
    } else {
        const j = G.elvCadeauJours();
        suite = card({
            icon: ['ui', 'ribbon'],
            title: 'L’hommage du grand Salon',
            sub: `${ELV_LIVRE.cadeauCocardes} cocardes et un élixir de lignée chaque semaine${j ? `, dans ${j} jour${s(j)}` : ''}.`,
            side: btn('Prendre', { act: 'elvCadeau', kind: j ? '' : 'gold', size: 'sm', disabled: !!j }),
        });
    }
    const robes = G.elvRobes();
    const std = `<div class="card"><div class="card-title">Le standard</div><div class="card-sub">Gène visé : ${gene(R.vise).name.toLowerCase()}. ${R.robe === null ? (G.elvRobeOpen() ? 'Choisissez la robe de la race, parmi celles de vos bêtes.' : `La robe se choisit au niveau ${ELV_ETAPES.find(e => e.robe).lvl}.`) : `${robeNom(R.robe)}.`}</div>${
        G.elvRobeOpen() && N && robes.length ? `<div class="chips-row">${robes.map(i => `<button class="pick-chip${R.robe === i ? ' on' : ''}" data-act="elvRobe" data-r="${i}" aria-pressed="${R.robe === i}"><span>${LOOKS.color[i]}</span></button>`).join('')}</div>` : ''
    }</div>`;
    const tri = [...l].sort((a, b) => b.lg - a.lg || G.elvNote(b).score - G.elvNote(a).score),
        p = page('elvTroupeau', tri, 12, { foot: true });
    const betes = `${section('Les bêtes de la race', `<small>${l.length} adulte${s(l.length)}${jeunes ? `, ${jeunes} petit${s(jeunes)}` : ''}</small>`)}<div class="card">${
        l.length ? p.items.map(a => tete(a, `<span class="elv-note">${G.elvNote(a).score}<small>/100</small></span>${btn('Voir', { act: 'elvVoir', data: { id: a.uid }, size: 'sm' })}`, `Génération ${a.lg}`)).join('') + p.more : '<p class="card-sub">Plus aucune bête de la race à la ferme. Faites-en entrer deux pour la relancer.</p>'
    }<p class="card-sub elv-note-bas">Un petit entre au livre quand ses deux parents y sont. Sa génération : la moyenne de ses parents, plus une. Mettez les plus avancées ensemble, dans un pré à part, et allumez les naissances.</p>${G.elvFondables(R.type).length ? btn('Faire entrer une bête', { act: 'open', data: { sheet: 'elvEntrer' }, size: 'sm' }) : ''}</div>`;
    const livre = R.pages.length
        ? foldCard('elvPages', ['ui', 'elvLivre'], 'Les pages du livre', `${R.pages.length} page${s(R.pages.length)}`, `<div class="elv-pages">${R.pages.map(x => `<div class="elv-page"><span class="elv-art">${portrait({ type: R.type, g: x.g })}</span><b>${esc(x.name)}</b><small>Génération ${x.gen}</small><small>${x.note}/100</small></div>`).join('')}</div>`)
        : '';
    return cadre + pages + suite + std + betes + livre;
}
export const elvLigneeBlocs = () => [['lignee', lignee()]];

defineSheet('elvFonder', {
    title: 'Fonder votre race',
    open(o) {
        o.uids = [];
        o.vise = 'rich';
    },
    render(o) {
        const types = G.elvEspeces();
        if (G.elvRace() || !types.length) return empty('Il vous faut deux bêtes adultes de la même espèce.');
        if (!types.includes(o.type)) o.type = types[0];
        const l = G.elvFondables(o.type),
            p = page('elvFonder', l, 12, { foot: true }),
            vises = ANIMAL_TRAITS.filter(t => G.CORE_ANIMAL.includes(t.id));
        return [
            ['espece', `${section('L’espèce')}<div class="chips-row hb-types">${types.map(t => `<button class="pick-chip${t === o.type ? ' on' : ''}" data-act="elvEspece" data-t="${t}" aria-pressed="${t === o.type}">${ico(['animal', t])}<span>${ANIMALS[t].name}</span></button>`).join('')}</div>`],
            ['vise', `${section('Le gène visé')}<div class="chips-row hb-types">${vises.map(t => `<button class="pick-chip${t.id === o.vise ? ' on' : ''}" data-act="elvVise" data-t="${t.id}" aria-pressed="${t.id === o.vise}">${ico(t.icon)}<span>${t.name}</span></button>`).join('')}</div><p class="card-sub">${gene(o.vise).hint.replace(/^./, c => c.toUpperCase())}. Le jury y regardera de près.</p>`],
            ['betes', `${section('Les deux fondatrices', `<small>${o.uids.length}/2</small>`)}${p.items.map(a => tete(a, btn(o.uids.includes(a.uid) ? 'Choisie' : 'Choisir', { act: 'elvChoix', data: { id: a.uid }, size: 'sm', kind: o.uids.includes(a.uid) ? 'gold' : '' }), `${G.animalGain(a) ? `Gènes +${G.animalGain(a)}` : 'Gènes moyens'} · ${hearts(a.love || 0)}`)).join('')}${p.more}`],
            ['nom', `${section('Son nom')}<div class="rename"><input type="text" maxlength="22" id="elv-nom" placeholder="Nom de la race" aria-label="Nom de la race"></div>`],
            ['ok', `<p class="card-sub">L’espèce et le gène visé ne changent plus ensuite. Le nom, si.</p>${btn('Fonder la race', { act: 'elvFonder', kind: o.uids.length === 2 ? 'green' : '', wide: true, disabled: o.uids.length !== 2 })}`],
        ];
    },
});
const choix = (l, act, verbe, sous) => l.map(a => tete(a, btn(verbe, { act, data: { id: a.uid }, kind: 'green', size: 'sm' }), sous(a))).join('');
defineSheet('elvEcrire', {
    title: o => `La page de la génération ${o.gen}`,
    render(o) {
        const l = G.elvAEcrire().includes(+o.gen) ? G.elvCandidates(+o.gen) : [];
        if (!l.length) return empty('Cette page est écrite.');
        const p = page('elvEcrire', l, 12, { foot: true });
        return `<p class="card-sub">Son portrait et sa note restent au livre, même si elle quitte la ferme.</p>${choix(p.items, 'elvEcrire', 'Écrire', a => `${G.elvNote(a).score}/100`)}${p.more}`;
    },
});
defineSheet('elvEntrer', {
    title: 'Faire entrer une bête',
    render() {
        const R = G.elvRace(),
            l = R ? G.elvFondables(R.type) : [];
        if (!l.length) return empty(`Aucune autre bête adulte parmi vos ${vues(R ? R.type : 'cow')}.`);
        const p = page('elvEntrer', l, 12, { foot: true });
        return `<p class="card-sub">Elle entre à la première génération. Utile pour relancer la race ou lui apporter de bons gènes.</p>${choix(p.items, 'elvEntrer', 'Faire entrer', a => `${G.animalGain(a) ? `Gènes +${G.animalGain(a)}` : 'Gènes moyens'} · ${hearts(a.love || 0)}`)}${p.more}`;
    },
});

const TOUCHES = { ArrowUp: 'h', ArrowDown: 'b', ArrowLeft: 'g', ArrowRight: 'd' };
export function setupEleveur() {
    const quoi = () => (sheetOpts('elvJeu') || { quoi: 'jour' }).quoi;
    actions({
        elvOuvre: (el, d) => openSheet('elvJeu', { quoi: d.quoi }),
        elvVers: (el, d) => (vers(quoi(), +d.c, el) ? undefined : QUIET),
        elvRetour: () => {
            file = [];
            G.elvRetour(quoi());
        },
        elvRecommence: () => {
            file = [];
            G.elvRecommencer(quoi());
        },
        elvSuivant: () => {
            closeSheet('elvJeu');
            openSheet('elvJeu', { quoi: 'jour' });
        },
        elvRang: el => G.elvMonter(el),
        elvAdopter: el => G.elvAdopter(el),
        elvNommer: (el, d) => G.elvNommer(d.id, el),
        elvPasser: (el, d) => G.elvPasser(+d.i),
        elvConfier: (el, d) => G.elvConfier(+d.i, d.id, el) && closeSheet('elvConfier'),
        elvEspece: (el, d) => Object.assign(sheetOpts('elvFonder'), { type: d.t, uids: [] }),
        elvVise: (el, d) => (sheetOpts('elvFonder').vise = d.t),
        elvChoix: (el, d) => {
            const o = sheetOpts('elvFonder');
            o.uids = o.uids.includes(d.id) ? o.uids.filter(x => x !== d.id) : [...o.uids, d.id].slice(-2);
        },
        elvFonder: el => {
            const o = sheetOpts('elvFonder'),
                i = byId('elv-nom');
            if (G.elvFonder({ ...o, name: i ? i.value : '' }, el)) closeSheet('elvFonder');
        },
        elvEntrer: (el, d) => G.elvEntrer(d.id, el) && closeSheet('elvEntrer'),
        elvEcrire: (el, d) => G.elvEcrire(d.id, el) && closeSheet('elvEcrire'),
        elvRobe: (el, d) => G.elvChoisirRobe(+d.r),
        elvFranchir: el => G.elvFranchir(el),
        elvCadeau: el => G.elvPrendreCadeau(el),
        elvVoir: (el, d) => {
            const i = state.animals.findIndex(a => a.uid === d.id);
            if (i >= 0) openSheet('animal', { i });
        },
    });
    // au clavier : les flèches
    document.addEventListener('keydown', e => {
        const t = topSheet();
        if (!t || t.name !== 'elvJeu' || !TOUCHES[e.key]) return;
        e.preventDefault();
        const b = byId('elv-board');
        if (!b || !marche(quoi(), TOUCHES[e.key], 1, b)) return;
        save();
        refresh();
    });
}
