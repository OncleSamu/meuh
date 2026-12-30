// 1.155 : Feuille MeuhCG — Boosters, Duels (Villageois / Camping / Famille), Classeur et Deck.
// Respecte strictement la règle des 0 émoji de Meuh : toutes les icônes sont en SVG kit.js.
import * as G from '../../systems/index.js';
import {
    TCG_CARD_BACKS,
    TCG_CARD_BY_ID,
    TCG_CARDS,
    TCG_DAILY,
    TCG_DECK_BUDGET,
    TCG_DUOS,
    TCG_FAMILIES,
    TCG_LEAGUES,
    TCG_MILESTONES,
    TCG_PACK_IDS,
    TCG_QUEST,
    TCG_RARITIES,
    TCG_RARITY_ORDER,
    TCG_SERIES,
    TCG_SET_IDS,
    TCG_STATS,
    TCG_VARIANT_ORDER,
    TCG_VARIANTS,
} from '../../data/tcg.js';
import { TCG_CLASH_DECK_SIZE, TCG_MASTERY_TIERS, TCG_MONTHS, tcgCardClashStats, tcgSeriesChaseCards, tcgTemper } from '../../data/tcg-clash.js';
import { arenaHall } from '../../art/tcg-arene.js';
import { tcgCardBackdrop } from '../../art/tcg-bg.js';
import { TCG_POUCH, tcgBackArt, tcgGem, tcgPouchScene, tcgPouchSvg } from '../../art/tcg-pack.js';
import { toast } from '../../core/bus.js';
import { actions, esc, QUIET } from '../dom.js';
import { refresh, ui } from '../app.js';
import { art, artImg, ico } from '../icons.js';
import { genWrap } from '../genlook.js';
import { innerTabs } from '../innertabs.js';
import { segmented } from '../kit.js';
import { defineSheet, render as renderSheets } from '../sheets.js';
import { foldCard } from '../fold.js';
import { reduceMotion } from '../fx.js';
import { page, searchBox } from '../pager.js';
import { confirmTap } from '../confirm.js';
import { renameBtn } from './rename.js';
import { clashHandCard, renderArenaView } from './tcg-clash.js';
import { arenaEnter, arenaPlaying, arenaReveal, arenaSkip, arenaStop, renderClashArena, setupArenaDrag } from './tcg-arene.js';

let binderSeries = 'all';
let binderFam = 'all';
let binderCost = 0;
let binderQuery = '';
let binderMissing = false;
let binderSpecial = false;
let binderPanel = false; // les filtres de famille et de coût, dépliés
let deckFam = 'all';
let deckCostFilter = 0; // 0 = tous, -1 = <= reste, 1..6 = coût exact
let deckMode = 'clash'; // 'clash' (8 cartes) | 'classic' (5 cartes)
let deckEnergy = 0; // 0 = toutes, 1..4
let duelCat = 'village';
let duelMode = 'clash'; // 'clash' | 'arena' | 'classic'
let clashSelHand = null;
let clashInfo = null; // ce qu'on relit sur le plateau : { l, side, i } ou { l }
let zoomCardId = null;
let zoomTab = 'duel'; // 'duel' | 'edit'

const norm = s =>
    String(s || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

const pair = v => [
    [v, 1],
    [v, 1],
];

const ti = (ref, cls = 'tcg-ico') => ico(ref, `ico ${cls}`);
const ICO_TOK = () => ti(['ui', 'tcgToken']);
const ICO_DUST = () => ti(['ui', 'tcgDust']);
const ICO_PACK = () => ti(['ui', 'tcgPack']);
const ICO_DUEL = () => ti(['ui', 'tcgDuel']);

function cardSpriteHtml(c) {
    if (!c.look) return artImg(c.spr[0], c.spr[1]);
    const raw = art(c.spr[0], c.spr[1]);
    const g = {
        t: {},
        form: c.spr[0] === 'item' ? c.spr[1] : undefined,
        l: {
            size: pair(c.look.size ?? 1),
            color: pair(c.look.color ?? 0),
            pattern: pair(c.look.pattern ?? 0),
            finish: pair(c.look.finish ?? 0),
            morph: pair(c.look.morph ?? 0),
        },
        halo: !!c.look.halo,
    };
    return genWrap(raw, g, 'tcg-gen');
}

/** La pochette d'une série : le papier, son décor, la vedette et ses deux compagnons. */
function pouchHtml(sid, opts = {}) {
    const s = TCG_SERIES[sid] || TCG_SERIES.vallee;
    const side = opts.mini ? [] : (TCG_POUCH[sid] || TCG_POUCH.vallee).side;
    return `<span class="tcg-pouch${opts.mini ? ' mini' : ''}">${tcgPouchSvg(s, opts)}
        <span class="tcg-pouch-scene">${tcgPouchScene(sid)}</span>
        ${side.map((x, i) => `<span class="tcg-pouch-side s${i}">${artImg(x[0], x[1])}</span>`).join('')}
        <span class="tcg-pouch-hero">${artImg(s.icon[0], s.icon[1])}</span>
    </span>`;
}

function renderCardHtml(c, opts = {}) {
    const r = TCG_RARITIES[c.rarity];
    const fam = TCG_FAMILIES[c.family];
    const T = G.ensureTcg();
    const qty = T.cards[c.id] || 0;
    const inDeck = T.deck.includes(c.id);
    const isFav = T.fav === c.id;
    const variant = opts.variant || (opts.ignoreSkin ? 'std' : G.tcgCardSkin(c.id));
    const vInfo = TCG_VARIANTS[variant] || TCG_VARIANTS.std;
    const mastery = G.tcgCardMastery(c.id);
    const isFullArt = variant === 'fullart' || (variant === 'std' && (c.rarity === 'L' || c.rarity === 'S'));
    const isBreak = isFullArt || c.rarity === 'F' || variant === 'gold' || mastery.level >= 2;
    const act = opts.act || 'tcgZoom';
    const extraData = opts.data || `data-id="${c.id}"`;
    const hiStat = opts.hiStat ?? -1;
    const previewVal = opts.previewVal;
    const previewTags = opts.previewTags || [];
    const cls = [
        'tcg-card',
        `rar-${c.rarity}`,
        `var-${variant}`,
        isFullArt ? 'is-fullart' : '',
        isBreak ? 'is-break' : '',
        mastery.level > 0 ? `mast-${mastery.level}` : '',
        opts.big ? 'big' : '',
        opts.small ? 'small' : '',
        opts.isNew ? 'is-new' : '',
        opts.armed ? 'armed' : '',
        opts.overBudget ? 'over-budget' : '',
        inDeck && !opts.noDeckBadge ? 'in-deck' : '',
        opts.cls || '',
    ]
        .filter(Boolean)
        .join(' ');
    const statsHtml = TCG_STATS.map((s, i) => {
        const val = hiStat === i && previewVal != null ? previewVal : c.stats[i];
        return `<span class="tcg-st st-${i}${hiStat === i ? ' hi' : ''}" title="${s.name}">${ti(s.icon, 'tcg-ico xs')}<b>${val}</b></span>`;
    }).join('');
    const sparks =
        c.rarity === 'S' && variant !== 'gold' && variant !== 'sketch'
            ? '<span class="tcg-sparks"><i style="--x:12%;--y:16%;--d:0s"></i><i style="--x:86%;--y:14%;--d:.4s"></i><i style="--x:14%;--y:74%;--d:.8s"></i><i style="--x:88%;--y:68%;--d:1.2s"></i><i style="--x:50%;--y:8%;--d:.6s"></i><i style="--x:76%;--y:42%;--d:1.5s"></i></span>'
            : c.rarity === 'L' || variant === 'gold' || mastery.level >= 4
              ? '<span class="tcg-sparks gold"><i style="--x:14%;--y:18%;--d:0s"></i><i style="--x:85%;--y:20%;--d:.5s"></i><i style="--x:20%;--y:72%;--d:1s"></i><i style="--x:82%;--y:70%;--d:1.4s"></i></span>'
              : '';
    const num = String(c.num).padStart(3, '0');
    // l'étiquette de l'édition est déjà sur l'image : le ruban dit seulement que c'est une première
    const ribbon = opts.isNew || (opts.isNewVar && variant !== 'std') ? 'Nouveau' : '';
    return `<button type="button" class="${cls}" data-act="${act}" ${extraData} style="--rc:${r.col};--rbg:${r.bg};--fc:${fam.col};--fbg1:${fam.bg1};--fbg2:${fam.bg2}">
        ${isFullArt ? `<span class="tc2-fullart-bg">${tcgCardBackdrop(c, true)}</span>` : ''}
        <span class="tcg-holo"></span>
        <span class="tcg-glare"></span>
        ${sparks}
        <span class="tcg-top">
            <span class="tcg-top-l">
                <i class="tcg-fam" title="${fam.name} · ${fam.power}">${ti(fam.icon, 'tcg-ico xs')}${opts.big ? fam.name : ''}</i>
            </span>
            <span class="tcg-top-r">
                <i class="tcg-cost" title="Coût de deck : ${r.cost} étoile${r.cost > 1 ? 's' : ''}">${r.cost}${ti(['ui', 'star'], 'tcg-ico xs')}</i>
                <i class="tcg-rar" title="${r.name}">${tcgGem(c.rarity)}${opts.big ? r.name : ''}</i>
            </span>
        </span>
        <span class="tcg-art">
            ${isFullArt ? '' : `<span class="tcg-art-bg">${tcgCardBackdrop(c)}</span><span class="tcg-art-foil"></span>`}
            <span class="tcg-art-spr">${cardSpriteHtml(c)}</span>
            ${vInfo.short ? `<i class="tcg-var-pill v-${variant}" title="Édition ${vInfo.name}">${opts.big ? vInfo.name : vInfo.short}</i>` : ''}
            ${mastery.level > 0 && !opts.small ? `<i class="tc2-mast-pip" title="Maîtrise ${mastery.level}">M${mastery.level}</i>` : ''}
        </span>
        <span class="tcg-foot-glass">
            <span class="tcg-name">${esc(c.name).replace('Bioluminescent', 'Biolumi&shy;nescent')}</span>
            <span class="tcg-stats">${statsHtml}</span>
            ${previewTags.length ? `<span class="tcg-hand-tags">${previewTags.slice(0, 3).map(t => `<i>${esc(t)}</i>`).join('')}</span>` : ''}
            ${opts.showPower ? `<span class="tcg-pow-mini">${esc(fam.power)}</span>` : ''}
            ${opts.big ? `<span class="tcg-flavor">${esc(c.flavor)}</span><span class="tcg-meta">#${num}/${TCG_CARDS.length} · ${esc(TCG_SERIES[c.series].short)}</span>` : ''}
        </span>
        ${ribbon ? `<span class="tcg-new${opts.isNew ? '' : ' is-var'}">${esc(ribbon)}</span>` : ''}
        ${!opts.hideQty && qty > 1 ? `<span class="tcg-qty">×${qty}</span>` : ''}
        ${!opts.noDeckBadge && (inDeck || isFav) ? `<span class="tcg-pin">${isFav ? ti(['ui', 'star'], 'tcg-ico xs') : ti(['ui', 'tcgDuel'], 'tcg-ico xs')}</span>` : ''}
    </button>`;
}

// Les trois decks de Clash, à choisir avant une partie ou à composer dans Mon deck
function renderClashDeckTabs(T) {
    const now = G.tcgClashDeck();
    return `<div class="tcg-deck-tabs" role="tablist" aria-label="Decks de Clash">${[0, 1, 2]
        .map(i => {
            const on = i === T.clashIdx;
            const n = (on ? now : T.clashDecks[i]).length;
            return `<button type="button" class="tcg-deck-tab${on ? ' on' : ''}" role="tab" aria-selected="${on}" data-act="tcgSelectClashDeck" data-i="${i}"><b>${esc(G.tcgClashDeckName(i))}</b><small>${n ? `${n}/${TCG_CLASH_DECK_SIZE} cartes` : 'Vide'}</small></button>`;
        })
        .join('')}</div>`;
}

function renderDeckTabs(T) {
    const decks = T.decks || [[], [], []];
    return `<div class="tcg-deck-tabs" role="tablist" aria-label="Emplacements de decks">${[0, 1, 2]
        .map(i => {
            const d = i === T.deckIdx ? T.deck : decks[i] || [];
            const c = G.tcgDeckCost(d);
            const active = i === T.deckIdx;
            return `<button type="button" class="tcg-deck-tab${active ? ' on' : ''}" data-act="tcgSelectDeck" data-i="${i}">
                <b>Deck ${i + 1}</b>
                <small>${d.length}/5 · ${c}${ti(['ui', 'star'], 'tcg-ico xs')}</small>
            </button>`;
        })
        .join('')}</div>`;
}

// ---------------- ONGLET 1 : BOOSTERS ----------------
function renderPackOpening(T) {
    const p = T.lastPack;
    const s = TCG_SERIES[p.seriesId] || TCG_SERIES.vallee;
    const backId = G.tcgCardBack();
    if (!p.torn) {
        return `<div class="tcg-stage${p.godPack ? ' is-god' : ''}">
            <div class="tcg-stage-title">${esc(s.name)}</div>
            <button type="button" class="tcg-foil-pack${p.godPack ? ' god-hint' : ''}" data-act="tcgTear" aria-label="Déchirer la pochette ${esc(s.short)}">
                ${pouchHtml(p.seriesId)}
                <span class="tcg-tear-strip" aria-hidden="true"><i class="tcg-tear-prog"></i><em class="tcg-tear-knob"></em></span>
            </button>
            <div class="tcg-pack-cta">Glissez ou touchez pour déchirer</div>
            <div class="tcg-stage-actions">
                <button type="button" class="btn sm" data-act="tcgRevealAll">Tout révéler d’un coup</button>
            </div>
        </div>`;
    }
    const allOpen = p.revealed.every(Boolean);
    const nextIdx = p.revealed.findIndex(x => !x);
    let lastRevIdx = -1;
    for (let i = p.revealed.length - 1; i >= 0; i--) {
        if (p.revealed[i]) {
            lastRevIdx = i;
            break;
        }
    }

    const canAgain = G.tcgCanOpenPack(p.seriesId);
    const againLabel =
        s.allSeries && T.freeGoldPacks > 0
            ? `${ICO_PACK()} Ouvrir Doré gratuit (${T.freeGoldPacks})`
            : !s.allSeries && T.freePacks > 0
              ? `${ICO_PACK()} Ouvrir un autre (${T.freePacks} gratuit${T.freePacks > 1 ? 's' : ''})`
              : `Ouvrir un autre · ${s.cost} ${ICO_TOK()}`;

    // Mode Pile 1-par-1 : la dernière carte a aussi son moment, le récapitulatif ne vient qu’à l’appui suivant
    if (!allOpen || !p.recap) {
        const nextEntry = allOpen ? null : p.cards[nextIdx];
        const nextCard = nextEntry && TCG_CARD_BY_ID[nextEntry.id];
        const nextRar = nextCard ? nextCard.rarity : 'C';
        const nextVar = (nextEntry && nextEntry.variant) || 'std';
        const nextAct = allOpen ? 'tcgRecap' : 'tcgReveal';
        const dotsHtml = p.cards
            .map((e, i) => {
                const c = TCG_CARD_BY_ID[e.id];
                const rev = p.revealed[i];
                return `<span class="tc2-sdot${rev ? ` rev rar-${c.rarity}` : i === nextIdx ? ' cur' : ''}"></span>`;
            })
            .join('');

        let centerHtml = '';
        let hitBanner = '';
        if (lastRevIdx >= 0) {
            const curEntry = p.cards[lastRevIdx];
            const curCard = TCG_CARD_BY_ID[curEntry.id];
            const curVar = curEntry.variant || 'std';
            const isBigHit = curCard.rarity === 'S' || curCard.rarity === 'L' || curVar === 'gold' || curVar === 'fullart';
            const isMidHit = curCard.rarity === 'F' || curCard.rarity === 'R' || curVar !== 'std';
            if (curCard.rarity === 'S') {
                hitBanner = `<div class="tc2-hit-banner hit-S">${ti(['ui', 'sparkle'])} <b>Carte secrète !</b></div>`;
            } else if (curCard.rarity === 'L') {
                hitBanner = `<div class="tc2-hit-banner hit-L">${ti(['ui', 'star'])} <b>Légendaire !</b></div>`;
            } else if (curVar === 'gold' || curVar === 'fullart') {
                hitBanner = `<div class="tc2-hit-banner hit-F">${ti(['ui', 'sparkle'])} <b>Édition ${esc(TCG_VARIANTS[curVar].name)}</b></div>`;
            }
            const popCls = isBigHit ? 'pop-flip pop-secret tc2-hit-shake' : isMidHit ? 'pop-flip pop-legend' : 'pop-flip';
            centerHtml = `<div class="tc2-stack-focus">
                ${hitBanner}
                <div class="tc2-stack-card-wrap">
                    ${renderCardHtml(curCard, { big: true, variant: curVar, isNew: curEntry.isNew, isNewVar: curEntry.isNewVar, hideQty: true, noDeckBadge: true, act: nextAct, data: `data-i="${nextIdx}"`, cls: popCls })}
                </div>
                <button type="button" class="tc2-next-edge edge-${nextRar}${nextVar !== 'std' ? ` evar-${nextVar}` : ''}" data-act="${nextAct}" data-i="${nextIdx}">
                    <span class="tc2-edge-bar"></span>
                    <span><b>${allOpen ? 'Voir vos 5 cartes' : `Carte suivante (${nextIdx + 1}/5)`}</b><small>${allOpen ? 'C’était la dernière du booster' : nextRar === 'S' ? 'Elle brille de toutes les couleurs…' : nextRar === 'L' ? 'Un reflet doré sur la tranche' : nextRar === 'F' ? 'Une tranche qui brille' : nextRar === 'R' ? 'Un reflet bleu' : 'Touchez pour tirer la carte suivante'}</small></span>
                </button>
            </div>`;
        } else {
            centerHtml = `<div class="tc2-stack-focus">
                <div class="tcg-unpack">
                    <button type="button" class="tcg-back tc2-big-back back-${backId} glow-${nextRar}${nextVar !== 'std' ? ` var-glow-${nextVar}` : ''}" data-act="tcgReveal" data-i="${nextIdx}" aria-label="Retourner la carte ${nextIdx + 1}">
                        ${tcgBackArt(backId)}<span class="tcg-back-shine"></span>
                        ${nextVar !== 'std' ? `<span class="tcg-back-tag">${esc(TCG_VARIANTS[nextVar].name)}</span>` : ''}
                    </button>
                    <span class="tcg-unpack-front" aria-hidden="true">${pouchHtml(p.seriesId, { open: true })}</span>
                </div>
                <div class="tcg-pack-cta">Touchez la carte pour la retourner</div>
            </div>`;
        }

        return `<div class="tcg-stage tc2-stack-stage${p.godPack ? ' is-god' : ''}">
            ${p.godPack ? `<div class="tcg-god-banner">${ti(['ui', 'sparkle'])} <b>Booster royal !</b> <span>5 cartes Holo, Légendaires ou Secrètes</span></div>` : ''}
            <div class="tc2-stack-dots">${dotsHtml}</div>
            ${centerHtml}
            <div class="tcg-stage-actions"${allOpen ? ' style="visibility:hidden"' : ''}>
                <button type="button" class="btn gold sm" data-act="tcgRevealAll">${ti(['ui', 'sparkle'])} Tout révéler</button>
            </div>
        </div>`;
    }

    const cardsHtml = p.cards
        .map(entry => {
            const c = TCG_CARD_BY_ID[entry.id];
            const v = entry.variant || 'std';
            const bigCls =
                p.godPack || c.rarity === 'S'
                    ? 'pop-flip pop-secret'
                    : c.rarity === 'L' || v === 'gold'
                      ? 'pop-flip pop-legend'
                      : 'pop-flip';
            return renderCardHtml(c, { variant: v, isNew: entry.isNew, isNewVar: entry.isNewVar, small: true, hideQty: true, noDeckBadge: true, cls: bigCls });
        })
        .join('');

    const news = p.cards.filter(e => e.isNew).length;
    return `<div class="tcg-stage${p.godPack ? ' is-god' : ''}">
        ${p.godPack ? `<div class="tcg-god-banner">${ti(['ui', 'sparkle'])} <b>Booster royal !</b> <span>5 cartes Holo, Légendaires ou Secrètes</span></div>` : ''}
        <div class="tcg-stage-title">Vos 5 cartes${news ? ` · ${news} nouvelle${news > 1 ? 's' : ''}` : ''}</div>
        <div class="tcg-reveal-grid">${cardsHtml}</div>
        <div class="tcg-stage-actions">
            ${canAgain ? `<button type="button" class="btn green sm" data-act="tcgOpenPack" data-s="${p.seriesId}">${againLabel}</button>` : ''}
            <button type="button" class="btn sm" data-act="tcgClosePack">Retour aux boosters</button>
        </div>
    </div>`;
}

function renderWonderStage(T) {
    const wp = T.wonderPick;
    const backId = G.tcgCardBack();
    const picked = wp.pickedIdx != null;
    const slotsHtml = wp.order
        .map((origIdx, slotIdx) => {
            const raw = wp.cards[origIdx];
            const c = TCG_CARD_BY_ID[raw.id];
            if (!picked) {
                return `<button type="button" class="tcg-back back-${backId} tcg-wonder-shuffle" style="--si:${slotIdx}" data-act="tcgWonderPick" data-i="${slotIdx}" aria-label="Piocher la carte ${slotIdx + 1}">
                    ${tcgBackArt(backId)}<span class="tcg-back-shine"></span>
                </button>`;
            }
            const isWin = slotIdx === wp.pickedIdx;
            const e = isWin ? wp.pickedEntry : null;
            return renderCardHtml(c, {
                variant: raw.variant || 'std',
                ignoreSkin: !isWin,
                small: true,
                isNew: !!(e && e.isNew),
                isNewVar: !!(e && e.isNewVar),
                hideQty: true,
                noDeckBadge: true,
                act: 'tcgNoop',
                cls: isWin ? 'pop-flip pop-legend tcg-wonder-win' : 'tcg-wonder-miss',
            });
        })
        .join('');
    return `<div class="tcg-stage tcg-wonder-stage">
        <div class="tcg-wonder-host">
            <span class="tcg-opp-av">${art('villager', wp.hostArt)}</span>
            <div><b>Booster de ${esc(wp.hostName)}</b><small>${picked ? 'La carte dorée rejoint votre classeur. Voici les quatre autres.' : 'Les 5 cartes sont mélangées, face cachée. Choisissez-en une.'}</small></div>
        </div>
        <div class="tcg-reveal-grid">${slotsHtml}</div>
        ${picked ? `<div class="tcg-stage-actions"><button type="button" class="btn green sm" data-act="tcgWonderClose">Retour aux boosters</button></div>` : ''}
    </div>`;
}

function renderWonderSection() {
    const tables = G.tcgWonderTables();
    const freeLeft = G.tcgWonderFreeReady();
    const rows = tables
        .map(tb => {
            const minis = tb.cards
                .map(x => {
                    const c = TCG_CARD_BY_ID[x.id];
                    return `<span class="tcg-wmini r-${c.rarity}${x.isNew ? ' is-new' : ''}" title="${esc(c.name)} (${TCG_RARITIES[c.rarity].name})">
                        <span class="tcg-wmini-art">${artImg(c.spr[0], c.spr[1])}</span>
                        <b class="tcg-wmini-r">${TCG_RARITIES[c.rarity].short}</b>
                        ${x.isNew ? '<i class="tcg-wmini-new">Neuf</i>' : ''}
                    </span>`;
                })
                .join('');
            const btnHtml = tb.done
                ? `<span class="tcg-done-tag">${ti(['ui', 'check'], 'tcg-ico xs')} Piochée</span>`
                : `<button type="button" class="btn sm ${tb.free ? 'green' : tb.canPick ? 'gold' : ''}" data-act="tcgWonderStart" data-i="${tb.idx}" ${tb.canPick ? '' : 'disabled'}>${tb.free ? 'Gratuit !' : `${tb.cost} ${ICO_TOK()}`}</button>`;
            return `<div class="tcg-wonder-row${tb.done ? ' done' : ''}">
                <div class="tcg-wonder-head">
                    <span class="tcg-wonder-av">${art('villager', tb.hostArt)}</span>
                    <div class="tcg-wonder-meta"><b>Booster de ${esc(tb.hostName)}</b><small>${tb.newCount ? `${tb.newCount} carte${tb.newCount > 1 ? 's' : ''} manquante${tb.newCount > 1 ? 's' : ''}` : 'Toutes déjà au classeur'}</small></div>
                    ${btnHtml}
                </div>
                <div class="tcg-wonder-cards">${minis}</div>
            </div>`;
        })
        .join('');
    return foldCard(
        'tcgWonder',
        ['ui', 'sparkle'],
        'Pioche Miracle',
        freeLeft ? '1 gratuite' : 'De nouvelles tables demain',
        `<p class="tcg-wonder-hint">${freeLeft ? 'Une pioche gratuite par jour : une carte au hasard parmi 5.' : 'De nouvelles tables chaque jour.'}</p><div class="tcg-wonder-list">${rows}</div>`,
    );
}

function renderBoostersTab(T) {
    if (T.lastPack) return renderPackOpening(T);
    if (T.wonderPick) return renderWonderStage(T);

    const packsHtml = TCG_PACK_IDS.map(sid => {
        const s = TCG_SERIES[sid];
        const can = G.tcgCanOpenPack(sid);
        const freeGold = !!s.allSeries && (T.freeGoldPacks || 0) > 0;
        const free = !s.allSeries && T.freePacks > 0;
        const prog = s.allSeries ? { have: G.tcgOwnedCount(), total: TCG_CARDS.length } : G.tcgSeriesProgress(sid);
        const pct = Math.round((prog.have / prog.total) * 100);
        const btnLabel = freeGold
            ? 'Ouvrir'
            : free
              ? 'Ouvrir'
              : `${s.cost} ${ICO_TOK()}`;
        const chases = tcgSeriesChaseCards(sid)
            .map(ch => {
                const owned = (T.cards[ch.id] || 0) > 0;
                const rc = TCG_RARITIES[ch.rarity];
                return `<span class="tc2-chase-chip rar-${ch.rarity}${owned ? ' got' : ''}" style="--rc:${rc.col}" title="${esc(ch.name)} (${rc.name})${owned ? ' · Possédée' : ' · À chasser !'}">
                    <span class="tc2-chase-spr">${artImg(ch.spr[0], ch.spr[1])}</span>
                    <b>${rc.short}</b>
                </span>`;
            })
            .join('');
        return `<div class="tcg-pack-card flat" title="${esc(s.desc)}" style="--pc1:${s.col};--pc2:${s.col2}">
            <div class="tcg-pack-mini">${pouchHtml(sid, { mini: true })}</div>
            <div class="tcg-pack-info">
                <div class="tcg-pack-name">${esc(s.name)}</div>
                <div class="tcg-prog-row"><div class="tcg-prog"><i style="width:${pct}%"></i></div><span>${prog.have}/${prog.total}</span></div>
                <div class="tc2-chase-row">${chases}</div>
            </div>
            <button type="button" class="btn sm ${free || freeGold ? 'green' : can ? 'gold' : ''}" data-act="tcgOpenPack" data-s="${sid}" ${can ? '' : 'disabled'} title="${free || freeGold ? 'Ouvrir un booster gratuit' : 'Acheter et ouvrir un booster'}">
                ${btnLabel}
            </button>
        </div>`;
    }).join('');

    const unlockedBacks = new Set(G.tcgUnlockedBacks());
    const activeBack = G.tcgCardBack();
    // les dos de la Ligue : ceux déjà gagnés, et celui du mois
    const month = G.tcgMonthRule();
    const leagueBacks = TCG_MONTHS.filter(m => unlockedBacks.has(m.back) || m === month).map(m => ({ id: m.back, name: m.backName, league: true, desc: 'À gagner en atteignant la Ligue Or pendant son mois.' }));
    const backsHtml = [...TCG_CARD_BACKS, ...leagueBacks].map(b => {
        const ok = unlockedBacks.has(b.id);
        const on = activeBack === b.id;
        return `<button type="button" class="tcg-back-chip${on ? ' on' : ''}${ok ? '' : ' locked'}" data-act="tcgSetBack" data-b="${b.id}" ${ok ? '' : 'disabled'} title="${esc(b.desc)}">
            <span class="tcg-back-swatch">${tcgBackArt(b.id, true)}</span>
            <span><b>${esc(b.name)}</b><small>${on ? 'Actif' : ok ? 'Choisir' : b.league ? 'Ligue Or ce mois-ci' : b.needCups ? `${b.needCards} c. / ${b.needCups} coupes` : `${b.needCards} cartes`}</small></span>
        </button>`;
    }).join('');

    const n = G.tcgOwnedCount();
    const milesHtml = TCG_MILESTONES.map(m => {
        const done = !!T.milestones[m.id];
        const ready = !done && n >= m.need;
        return `<div class="tcg-mile${done ? ' done' : ready ? ' ready' : ''}">
            <div><b>${esc(m.name)}</b><small>${m.need} cartes · +${m.tokens} ${ICO_TOK()} et +${m.packs} ${ICO_PACK()}</small></div>
            ${done ? `<span class="tcg-done-tag">${ti(['ui', 'check'], 'tcg-ico xs')} Réclamé</span>` : ready ? `<button type="button" class="btn green sm" data-act="tcgClaimMile" data-id="${m.id}">Réclamer</button>` : `<span class="tcg-muted">${n}/${m.need}</span>`}
        </div>`;
    }).join('');

    const pityLeft = Math.max(1, 10 - (T.pity || 0));
    return `
        <div class="tcg-pity">5 cartes par booster, dont une Rare ou mieux. Légendaire ou Secrète d’ici <b>${pityLeft}</b> booster${pityLeft > 1 ? 's' : ''}.</div>
        ${n ? renderWonderSection() : ''}
        <div class="tcg-pack-list">${packsHtml}</div>
        ${
            n
                ? foldCard('tcgMiles', ['ui', 'trophy'], 'Paliers de collection', `${n} carte${n > 1 ? 's' : ''}`, `<div class="tcg-miles">${milesHtml}</div>`, TCG_MILESTONES.some(m => !T.milestones[m.id] && n >= m.need)) +
                  foldCard('tcgBacks', ['ui', 'sparkle'], 'Dos de cartes', `${unlockedBacks.size} sur ${TCG_CARD_BACKS.length + TCG_MONTHS.length}`, `<div class="tcg-backs-bar">${backsHtml}</div>`)
                : ''
        }
    `;
}

// ---------------- ONGLET 2 : DUELS 3.0 ----------------
// Une carte de la main au Classique : son score de la manche en grand, ses trois critères et ses bonus.
function duelHandCard(D, cid, i, active) {
    const c = TCG_CARD_BY_ID[cid];
    const pv = G.tcgCardPreview(D, cid);
    const stats = TCG_STATS.map((s, k) => `<i class="${k === active.id ? 'on' : ''}">${ti(s.icon, 'tcg-ico xs')}${c.stats[k]}</i>`).join('');
    return `<button type="button" class="tc2-hcard duel" data-act="tcgPlayCard" data-i="${i}" style="--rc:${TCG_RARITIES[c.rarity].col}">
        <span class="tc2-hcard-top">${ti(TCG_FAMILIES[c.family].icon, 'tcg-ico xs')}<i class="tc2-pwr">${ti(active.icon, 'tcg-ico xs')}${pv.total}</i></span>
        <span class="tc2-hcard-art"><span class="tc2-bcard-bg">${tcgCardBackdrop(c)}</span>${artImg(c.spr[0], c.spr[1])}</span>
        <span class="tc2-hcard-name">${esc(c.name)}</span>
        <span class="tc2-hcard-stats">${stats}</span>
        <span class="tc2-hcard-tags">${pv.tags.map(esc).join(' · ')}</span>
    </button>`;
}

// La manche d'avant, sur deux lignes : elle garde sa place dès la première manche
function lastRoundHtml(D, active, inverted) {
    const L = D.last;
    if (!L) return `<div class="tcg-last"><b>Première manche</b><small>Touchez une carte : la plus ${inverted ? 'faible' : 'forte'} en ${active.name} gagne.</small></div>`;
    const txt = L.outcome === 'win' ? 'gagnée' : L.outcome === 'lose' ? 'perdue' : 'à égalité';
    return `<div class="tcg-last ${L.outcome}"><b>Manche ${L.round} ${txt}${L.pts === 2 ? ' (×2)' : ''}</b><small>${esc(TCG_CARD_BY_ID[L.pId].name)} <b>${L.pVal}</b> contre ${esc(TCG_CARD_BY_ID[L.oId].name)} <b>${L.oVal}</b></small></div>`;
}

function renderDuelArena(T) {
    const D = T.duel;
    const activeStat = !D.done ? TCG_STATS[D.rounds[D.round]] : null;
    const terrFam = TCG_FAMILIES[D.terrain] || TCG_FAMILIES.village;
    const weather = G.tcgWeatherOf(D.weatherId);
    const isDoubleNow = !D.done && D.round === D.doubleRound;
    const isInvertNow = !D.done && !!(weather && weather.invert && D.round === weather.round);
    const isWeatherNow = !D.done && !!(weather && weather.round === D.round);

    // Frise tactique des 5 manches (avec manche ×2 et manche météo)
    const timelineHtml = D.rounds
        .map((stIdx, i) => {
            const st = TCG_STATS[stIdx];
            const res = (D.history || [])[i];
            const cur = !D.done && i === D.round;
            const dbl = i === D.doubleRound;
            const wHere = weather && weather.round === i;
            return `<span class="tcg-tl-step${cur ? ' cur' : ''}${res ? ' ' + res : ''}${dbl ? ' dbl' : ''}${wHere ? (weather.invert ? ' inv' : ' wth') : ''}" title="Manche ${i + 1} : ${st.name}${dbl ? ' (Manche double : 2 points !)' : ''}${wHere ? ` · ${weather.name}` : ''}">
                <small>${i + 1}</small>${ti(st.icon, 'tcg-ico xs')}${dbl ? '<em class="tcg-tl-x2">×2</em>' : wHere ? `<em class="tcg-tl-w">${weather.invert ? 'MIN' : '+2'}</em>` : ''}
            </span>`;
        })
        .join('');

    const tourneyBanner = D.tourney
        ? `<div class="tcg-tourney-banner">${ti(['ui', 'trophy'], 'tcg-ico xs')} <b>Tournoi de la Vallée · Match ${(D.tourney.stage || 0) + 1}/3</b> · ${esc(D.tourney.ruleName)}</div>`
        : '';

    let clashHtml = '';
    if (D.done && D.last) {
        const pC = TCG_CARD_BY_ID[D.last.pId];
        const oC = TCG_CARD_BY_ID[D.last.oId];
        const txt = D.last.outcome === 'win' ? 'Manche gagnée !' : D.last.outcome === 'lose' ? 'Manche perdue…' : 'Égalité !';
        const pTags = (D.last.pTags || []).map(x => `<i>${esc(x)}</i>`).join('');
        const oTags = (D.last.oTags || []).map(x => `<i>${esc(x)}</i>`).join('');
        const notesHtml = (D.last.notes || []).length
            ? `<div class="tcg-clash-notes">${D.last.notes.map(n => `<span>${ti(['ui', 'sparkle'], 'tcg-ico xs')} ${esc(n)}</span>`).join('')}</div>`
            : '';
        clashHtml = `<div class="tcg-clash ${D.last.outcome}">
            <div class="tcg-clash-head">Manche ${D.last.round}${D.last.pts === 2 ? ' <span class="tcg-dbl-mini">×2</span>' : ''}${D.last.inverted ? ' <span class="tcg-inv-mini">INVERSÉE</span>' : ''} · ${ti(D.last.stat.icon, 'tcg-ico xs')} ${D.last.stat.name} · <b>${txt}</b></div>
            <div class="tcg-clash-cards">
                <div class="tcg-clash-side">
                    <small>Vous · <b>${D.last.pVal}</b></small>
                    ${renderCardHtml(pC, { hiStat: D.last.stat.id, previewVal: D.last.pVal, small: true, hideQty: true, noDeckBadge: true, act: 'tcgNoop' })}
                    ${pTags ? `<div class="tcg-tags">${pTags}</div>` : ''}
                </div>
                <div class="tcg-vs">VS</div>
                <div class="tcg-clash-side">
                    <small>${esc(D.oppName)} · <b>${D.last.oVal}</b></small>
                    ${renderCardHtml(oC, { hiStat: D.last.stat.id, previewVal: D.last.oVal, small: true, variant: D.oppDiff >= 4 ? 'gold' : 'std', ignoreSkin: true, hideQty: true, noDeckBadge: true, act: 'tcgNoop' })}
                    ${oTags ? `<div class="tcg-tags">${oTags}</div>` : ''}
                </div>
            </div>
            ${notesHtml}
        </div>`;
    }

    if (D.done) {
        const title = D.tourneyChamp
            ? `${ti(['ui', 'trophy'])} Champion du Tournoi de la Vallée !`
            : D.result === 'win'
              ? `${ti(['ui', 'trophy'])} Victoire !`
              : D.result === 'draw'
                ? `${ICO_DUEL()} Match nul !`
                : `${ICO_DUEL()} Défaite…`;
        const react = D.result === 'win' ? D.winQuote : D.loseQuote;
        let rewLine = `Récompense : <b>+${D.gainTokens} ${ICO_TOK()} jetons MeuhCG</b>`;
        if (D.tourneyChamp) {
            rewLine = `Récompense finale : <b>+120 ${ICO_TOK()} jetons et +1 ${ICO_PACK()} Booster Doré gratuit !</b> (+1 Coupe de la Vallée)`;
        } else if (D.tourneyNext != null) {
            rewLine = `Qualifié pour le match <b>${D.tourneyNext + 1}/3</b> ! <b>+${D.gainTokens} ${ICO_TOK()} jetons</b>`;
        } else if (D.tourneyOut) {
            rewLine = `Éliminé du tournoi (+${D.gainTokens} ${ICO_TOK()}). Vous pouvez retenter votre chance immédiatement !`;
        } else {
            if (D.training) rewLine += ' <span class="tcg-train-note">(entraînement · déjà battu aujourd’hui)</span>';
            if (D.firstWinPack) rewLine += ` et <b>+1 ${ICO_PACK()} Booster gratuit (1re victoire !)</b>`;
        }
        if (D.leagueGain > 0) {
            rewLine += ` · <span class="tcg-lg-gain">+${D.leagueGain} pts Ligue${D.leagueUp ? ` · Promotion : ${esc(D.leagueUp)} !` : ''}</span>`;
        }
        const actionsHtml = D.tourneyChamp
            ? `<button type="button" class="btn gold sm" data-act="tcgEndDuel">${ti(['ui', 'trophy'])} Retour aux duels</button>`
            : D.tourneyNext != null
              ? `<button type="button" class="btn green sm" data-act="tcgStartTourney">${ICO_DUEL()} Match suivant (${D.tourneyNext + 1}/3)</button><button type="button" class="btn sm" data-act="tcgEndDuel">Pause</button>`
              : D.tourneyOut
                ? `<button type="button" class="btn green sm" data-act="tcgStartTourney">${ti(['ui', 'loop'])} Retenter le tournoi</button><button type="button" class="btn sm" data-act="tcgEndDuel">Retour</button>`
                : `<button type="button" class="btn green sm" data-act="tcgStartDuel" data-id="${esc(D.oppId)}">${ti(['ui', 'loop'])} Revanche</button><button type="button" class="btn sm" data-act="tcgEndDuel">Autres adversaires</button>`;

        return `<div class="tcg-arena">
        <div class="ar-hall">${arenaHall()}</div>
            ${tourneyBanner}
            <div class="tcg-opp-bar">
                <span class="tcg-opp-av">${art('villager', D.oppArt)}</span>
                <div class="tcg-opp-meta"><b>${esc(D.oppName)}</b><small>${esc(D.oppRole)}</small><p class="tcg-bubble">${esc(react)}</p></div>
                <div class="tcg-score"><b>${D.pScore}</b><span>-</span><b>${D.oScore}</b></div>
            </div>
            <div class="tcg-timeline">${timelineHtml}</div>
            ${clashHtml}
            <div class="tcg-result ${D.result}">
                <h3>${title}</h3>
                <p>${rewLine}</p>
                <div class="tcg-stage-actions">${actionsHtml}</div>
            </div>
        </div>`;
    }

    const activeBuffs = [];
    if (D.pNextBonus > 0) activeBuffs.push(`Récolte +${D.pNextBonus}`);
    if (D.pEntraide > 0) activeBuffs.push(`Entraide +1 (${D.pEntraide} carte${D.pEntraide > 1 ? 's' : ''})`);
    if (D.boostArmed) activeBuffs.push('Coup de Maître +3 armé');
    if (D.saveurBoost > 0 && activeStat.id === 1) activeBuffs.push(`Grand Banquet +${D.saveurBoost} Saveur`);

    const activeDuos = (D.pDuos || []).map(id => TCG_DUOS.find(x => x.id === id)).filter(Boolean);

    const handHtml = D.pHand.map((cid, i) => duelHandCard(D, cid, i, activeStat)).join('');

    const synLabel = D.pSyn.length
        ? ` · Synergies (+${D.synBonus || 2}) : ${D.pSyn.map(f => `${ti(TCG_FAMILIES[f].icon, 'tcg-ico xs')} ${TCG_FAMILIES[f].name}`).join(', ')}`
        : '';
    const duoLabel = activeDuos.length
        ? ` · Duos : ${activeDuos.map(d => `${esc(d.name)} (+${d.bonus})`).join(', ')}`
        : '';

    return `<div class="tcg-arena">
        <div class="ar-hall">${arenaHall()}</div>
        ${tourneyBanner}
        <div class="tcg-opp-bar">
            <span class="tcg-opp-av">${art('villager', D.oppArt)}</span>
            <div class="tcg-opp-meta"><b>${esc(D.oppName)}</b> <span class="tcg-diff d${D.oppDiff}">${esc(D.oppDiffLabel)}</span><p class="tcg-bubble">${esc(D.liveQuote || D.quote)}</p></div>
            <div class="tcg-score"><b>${D.pScore}</b><span>-</span><b>${D.oScore}</b></div>
        </div>
        <div class="tcg-terrain-bar">
            <span>Terrain : <b>${esc(D.terrainName || 'Vallée')}</b> · <span class="tcg-terr-bonus">${ti(terrFam.icon, 'tcg-ico xs')} +1 ${terrFam.name}</span></span>
            ${D.oHasBoost ? `<span class="tcg-boss-tag${D.oUsedBoost ? ' used' : ''}">${ti(['ui', 'bolt'], 'tcg-ico xs')} ${D.oUsedBoost ? 'Boss +2 utilisé' : 'Boss +2 prêt'}</span>` : ''}
        </div>
        <div class="tcg-weather-bar${isWeatherNow ? ' active' : ''}${weather.invert ? ' storm' : ''}">
            <span class="tcg-w-name">${ti(weather.icon, 'tcg-ico xs')} <b>${esc(weather.name)}</b></span>
            <small>${esc(weather.desc)}</small>
        </div>
        <div class="tcg-timeline">${timelineHtml}</div>
        <div class="tcg-round-pill${isDoubleNow ? ' dbl' : ''}${isInvertNow ? ' inv' : ''}">Manche <b>${D.round + 1}/5</b> · Critère actif : <b>${ti(activeStat.icon, 'tcg-ico xs')} ${activeStat.name}</b>${isDoubleNow ? ' <span class="tcg-dbl-tag">MANCHE ×2 · 2 PTS</span>' : ''}${isInvertNow ? ' <span class="tcg-inv-tag">ORAGE · LA PLUS PETITE GAGNE</span>' : ''}</div>
        <div class="tcg-tactics">
            <button type="button" class="btn sm${D.usedReroll ? '' : ' blue'}" data-act="tcgReroll" ${D.usedReroll ? 'disabled' : ''}>${ti(['ui', 'loop'])} Changer critère ${D.usedReroll ? '(utilisé)' : '(1×)'}</button>
            <button type="button" class="btn sm${D.boostArmed ? ' gold' : D.usedBoost ? '' : ' green'}" data-act="tcgBoost" ${D.usedBoost ? 'disabled' : ''}>${ti(['ui', 'bolt'])} ${D.boostArmed ? 'Coup de Maître +3 armé !' : D.usedBoost ? 'Coup de Maître (utilisé)' : 'Coup de Maître +3 (1×)'}</button>
        </div>
        ${activeBuffs.length ? `<div class="tcg-buffs">${activeBuffs.map(b => `<span>${ti(['ui', 'sparkle'], 'tcg-ico xs')} ${esc(b)}</span>`).join('')}</div>` : ''}
        ${lastRoundHtml(D, activeStat, isInvertNow)}
        <div class="tc2-hand duel">${handHtml}</div>
        <div class="tcg-duel-foot">${synLabel || duoLabel ? `<div class="tcg-hand-label">${(synLabel + duoLabel).replace(/^ · /, '')}</div>` : ''}<button type="button" class="btn sm" data-act="tcgQuitDuel">Abandonner</button></div>
    </div>`;
}

function renderLeagueCard() {
    const lg = G.tcgLeagueInfo();
    const T = G.ensureTcg();
    const month = G.tcgMonthRule();
    const left = G.tcgMonthLeft();
    const backWon = T.leagueBacks.includes(month.back);
    const last = T.leagueLast && TCG_LEAGUES.find(l => l.id === T.leagueLast.rank);
    const monthHtml = `<div class="tcg-league-month">
        <span class="tcg-back-swatch">${tcgBackArt(month.back, true)}</span>
        <span><b>${esc(month.name)}</b><small>Règle du mois. ${esc(month.desc)}</small><small>${backWon ? `Dos « ${esc(month.backName)} » gagné.` : `En Ligue Or : ce dos de carte.`}${last ? ` Dernier mois : ${esc(last.name)}${T.leagueLast.given ? ', récompenses reçues' : ''}.` : ''}</small></span>
    </div>`;
    const claimHtml = lg.claimable.length
        ? `<div class="tcg-league-claims">${lg.claimable
              .map(l => {
                  const rew = [];
                  if (l.tokens) rew.push(`+${l.tokens} ${ICO_TOK()}`);
                  if (l.packs) rew.push(`+${l.packs} ${ICO_PACK()}`);
                  if (l.goldPacks) rew.push(`+${l.goldPacks} ${ICO_PACK()} doré`);
                  return `<div class="tcg-league-claim">${ti(l.icon)}<span><b>${esc(l.name)}</b><small>${rew.join(' · ')}</small></span><button type="button" class="btn gold sm" data-act="tcgClaimLeague" data-id="${l.id}">Réclamer</button></div>`;
              })
              .join('')}</div>`
        : '';
    return `<div class="tcg-league-card" style="--lc1:${lg.rank.col};--lc2:${lg.rank.col2}">
        <div class="tcg-league-top">
            <span class="tcg-league-emblem">${art(lg.rank.icon[0], lg.rank.icon[1])}</span>
            <div class="tcg-league-meta">
                <b>${esc(lg.rank.name)}</b>
                <small>${lg.next ? `${lg.pts} / ${lg.next.need} pts vers ${esc(lg.next.name)}` : `${lg.pts} pts · Dernier rang atteint`} · encore ${left} jour${left > 1 ? 's' : ''}</small>
                <div class="tcg-prog"><i style="width:${lg.pct}%"></i></div>
            </div>
        </div>
        ${monthHtml}${claimHtml}
    </div>`;
}

// Avant la première partie finie, l'onglet Duels ne montre que le Clash et trois adversaires faciles.
const isNewcomer = T => !(T.wins || T.losses || T.cups || (T.arena && T.arena.phase));

function renderDuelsTab(T) {
    if (T.clash) return renderClashArena(T, clashSelHand, clashInfo);
    if (T.duel) return renderDuelArena(T);

    const newcomer = isNewcomer(T);
    if (newcomer) {
        duelMode = 'clash';
        duelCat = 'village';
    }
    const arenaFree = G.tcgArenaFreeReady();
    const arenaActive = !!(T.arena && T.arena.phase);
    const modeTabs = `<div class="tc2-mode-tabs" role="tablist" aria-label="Modes de jeu MeuhCG">
        <button type="button" class="tc2-mtab${duelMode === 'clash' ? ' on' : ''}" data-act="tcgDuelMode" data-m="clash">
            ${ti(['ui', 'tcgSnap'])}<span><b>Clash</b><small>3 terrains</small></span>
        </button>
        <button type="button" class="tc2-mtab${duelMode === 'arena' ? ' on' : ''}" data-act="tcgDuelMode" data-m="arena">
            ${ti(['ui', 'tcgArena'])}<span><b>Arène</b><small>${arenaActive ? 'En cours' : arenaFree ? 'Gratuit !' : '5 victoires'}</small></span>
        </button>
        <button type="button" class="tc2-mtab${duelMode === 'classic' ? ' on' : ''}" data-act="tcgDuelMode" data-m="classic">
            ${ICO_DUEL()}<span><b>Classique</b><small>5 manches</small></span>
        </button>
    </div>`;

    if (duelMode === 'arena') {
        return `${modeTabs}${renderLeagueCard()}${renderArenaView()}`;
    }

    const all = G.tcgOpponents();
    const byCat = {
        village: all.filter(o => o.cat === 'village'),
        camping: all.filter(o => o.cat === 'camping'),
        family: all.filter(o => o.cat === 'family'),
    };
    const list = byCat[duelCat] || byCat.village;
    const deckCost = G.tcgDeckCost(T.deck);
    const overBudget = deckCost > TCG_DECK_BUDGET;
    const ownedOk = G.tcgOwnedCount() >= 5;
    const deckOk = duelMode === 'clash' ? ownedOk : !overBudget && (T.deck.length >= 5 || ownedOk);
    const syn = [...G.tcgDeckSynergies(T.deck)];
    const duos = G.tcgDeckDuos(T.deck);
    const quest = G.tcgDailyQuestProgress();
    const questHtml = `<div class="tcg-quest-card${quest.ready ? ' ready' : quest.claimed ? ' done' : ''}">
        <div class="tcg-quest-info">
            <b>${ti(['ui', 'sparkle'], 'tcg-ico xs')} Défi du jour : ${quest.need} adversaires différents</b>
            <small>${Math.min(quest.have, quest.need)} sur ${quest.need} battus · +${TCG_QUEST.tokens} ${ICO_TOK()} et +${TCG_QUEST.packs} ${ICO_PACK()}</small>
        </div>
        ${quest.claimed ? `<span class="tcg-done-tag">${ti(['ui', 'check'], 'tcg-ico xs')} Reçu</span>` : quest.ready ? '<button type="button" class="btn gold sm" data-act="tcgClaimDailyQuest">Réclamer</button>' : ''}
    </div>`;

    const catPills = [
        ['village', ['ui', 'village'], `Villageois (${byCat.village.length})`],
        ['camping', ['ui', 'tcgTent'], `Camping (${byCat.camping.length})`],
        ['family', ['ui', 'heart'], `Famille (${byCat.family.length})`],
    ]
        .map(([k, ic, lbl]) => `<button type="button" class="tcg-pill${duelCat === k ? ' on' : ''}" data-act="tcgDuelCat" data-c="${k}">${ti(ic, 'tcg-ico xs')} ${lbl}</button>`)
        .join('');

    const isClash = duelMode === 'clash';
    // ceux qui rapportent encore aujourd'hui d'abord
    const pg = page(`tcgOpp-${duelCat}`, newcomer ? list.filter(o => o.diff === 1).slice(0, 3) : [...list].sort((a, b) => G.tcgDailyBeaten(a.id) - G.tcgDailyBeaten(b.id)), 12, { foot: true });
    const oppHtml = list.length
        ? pg.top + pg.items
              .map(o => {
                  const beaten = T.beaten[o.id] || 0;
                  const beatenToday = G.tcgDailyBeaten(o.id);
                  const tf = TCG_FAMILIES[o.terrain] || TCG_FAMILIES.village;
                  const rewHtml = beatenToday
                      ? `<span class="tcg-train-tag">${ti(['ui', 'check'], 'tcg-ico xs')} Battu aujourd’hui · +${isClash ? 10 : 5} ${ICO_TOK()}</span>`
                      : `+${o.reward} ${ICO_TOK()}${beaten ? ` · ${ti(['ui', 'check'], 'tcg-ico xs')} Vaincu ×${beaten}` : ` · +1 ${ICO_PACK()} 1re victoire`}`;
                  return `<div class="tcg-opp-card${beatenToday ? ' beaten-today' : ''}">
                      <span class="tcg-opp-av">${art('villager', o.art)}</span>
                      <div class="tcg-opp-info">
                          <div class="tcg-opp-top"><b>${esc(o.name)}</b><span class="tcg-diff d${o.diff}">${esc(o.diffLabel)}</span>${!isClash && o.diff >= 3 ? `<span class="tcg-boss-mini" title="Coup spécial +2 en duel">${ti(['ui', 'bolt'], 'tcg-ico xs')}+2</span>` : ''}</div>
                          <small>${esc(o.role)}${isClash ? ` · ${tcgTemper(o.id).hint}` : ` · ${ti(tf.icon, 'tcg-ico xs')} +1 ${tf.name}`}</small>
                          <div class="tcg-opp-rew">${rewHtml}</div>
                      </div>
                      <button type="button" class="btn ${beatenToday ? '' : 'green'} sm" data-act="${isClash ? 'tcgStartClash' : 'tcgStartDuel'}" data-id="${esc(o.id)}" ${deckOk ? '' : 'disabled'}>${beatenToday ? 'Rejouer' : 'Défier'}</button>
                  </div>`;
              })
              .join('') + pg.more
        : `<div class="tcg-empty">
              <b>Personne encore dans votre famille !</b>
              <p>Dès que vous vous mariez ou que vous avez des enfants à la ferme, votre conjoint et chacun de vos enfants apparaîtront ici avec leur vrai portrait pour faire des duels de MeuhCG !</p>
          </div>`;

    if (isClash) {
        const deckN = G.tcgClashDeck().length;
        const rules = `<div class="tcg-rules-body">
            <div class="tcg-pow-row">Quatre tours, avec 2, 3, 4 puis 5 énergies. Tenez deux terrains sur trois à la fin.</div>
            <div class="tcg-pow-row"><b>MEUH !</b> double la mise, jusqu’à ×4 si l’adversaire double aussi : la victoire rapporte plus, la défaite coûte des jetons.</div>
            <div class="tcg-pow-row"><b>Se coucher</b> arrête la partie et limite la perte. Un adversaire peut aussi se coucher quand vous doublez, ou doubler au bluff : son caractère est écrit sous son nom.</div>
            <div class="tcg-pow-row">Une victoire fait aussi monter la Maîtrise des cartes jouées.</div>
        </div>`;
        const rulesCard = foldCard('tcgClashRules', ['ui', 'tcgSnap'], 'Règles du Clash', '3 terrains, 4 tours', rules, newcomer);
        const deckStrip = `${newcomer ? '' : renderClashDeckTabs(T)}<div class="tcg-deck-strip"><div><b>${newcomer ? 'Votre deck' : esc(G.tcgClashDeckName(T.clashIdx))} : ${deckN}/${TCG_CLASH_DECK_SIZE} cartes</b>${deckN < TCG_CLASH_DECK_SIZE && newcomer ? '<small>Les places libres sont complétées avec vos meilleures cartes.</small>' : ''}</div><button type="button" class="btn sm" data-act="tcgOpenClashDeck">Changer</button></div>`;
        if (!ownedOk) return `<div class="tcg-pity">${ICO_PACK()} Ouvrez un booster gratuit dans l’onglet <b>Boosters</b> pour obtenir vos 5 premières cartes.</div>${newcomer ? '' : rulesCard}`;
        if (newcomer) {
            return `
            ${rulesCard}
            ${deckStrip}
            <h4 class="tcg-h4">Votre première partie</h4>
            <div class="tcg-opp-list">${oppHtml}</div>
            <p class="tcg-pity">Après cette partie : l’Arène, le mode Classique et tous les autres adversaires.</p>
        `;
        }
        return `
            ${modeTabs}
            ${renderLeagueCard()}
            ${questHtml}
            ${deckStrip}
            <div class="tcg-pills">${catPills}</div>
            <div class="tcg-opp-list">${oppHtml}</div>
            ${rulesCard}
        `;
    }

    // Mode Classique (5 manches + Tournoi de la Vallée)
    const tourney = G.tcgTourneyStatus();
    const tBudget = tourney.rule.budget;
    const tOverBudget = deckCost > tBudget;
    const tDeckOk = !tOverBudget && (T.deck.length >= 5 || ownedOk);
    const stageNames = ['Match 1', 'Demi-finale', 'Finale'];
    const bracketHtml = tourney.opps
        .map((o, idx) => {
            const done = tourney.wonToday || idx < tourney.stage;
            const cur = !tourney.wonToday && idx === tourney.stage;
            return `<div class="tcg-bracket-step${done ? ' done' : cur ? ' cur' : ''}">
                <span class="tcg-br-av">${art('villager', o.art)}</span>
                <small>${stageNames[idx]}</small>
                <b>${esc(o.name)}</b>
            </div>`;
        })
        .join('');

    const powersGuide = Object.values(TCG_FAMILIES)
        .map(f => `<div class="tcg-pow-row">${ti(f.icon, 'tcg-ico xs')} <b>${f.name} (${f.power})</b> : ${esc(f.powerDesc)}</div>`)
        .join('');

    return `
        ${modeTabs}
        ${renderLeagueCard()}
        <div class="tcg-tourney-card${tourney.wonToday ? ' won' : ''}">
            <div class="tcg-tourney-head">
                <div>
                    <b>${ti(['ui', 'trophy'], 'tcg-ico xs')} Tournoi de la Vallée · ${esc(tourney.rule.name)}</b>
                    <small>${esc(tourney.rule.desc)}</small>
                </div>
                <span class="tcg-cups-pill" title="Coupes du Tournoi de la Vallée">${ti(['ui', 'trophy'], 'tcg-ico xs')} ${tourney.cups} coupe${tourney.cups > 1 ? 's' : ''}</span>
            </div>
            <div class="tcg-bracket">${bracketHtml}</div>
            <div class="tcg-tourney-foot">
                <small>3 victoires d’affilée : <b>+120 ${ICO_TOK()} et +1 ${ICO_PACK()} Booster Doré</b></small>
                <div class="tcg-tourney-btns">
                    ${!tourney.wonToday && tOverBudget ? `<button type="button" class="btn sm" data-act="tcgAutoDeck12">${ti(['ui', 'bolt'], 'tcg-ico xs')} Auto ${tBudget}★</button>` : ''}
                    ${tourney.wonToday ? `<span class="tcg-done-tag">${ti(['ui', 'check'], 'tcg-ico xs')} Remporté !</span>` : `<button type="button" class="btn gold sm" data-act="tcgStartTourney" ${tDeckOk ? '' : 'disabled'}>${ICO_DUEL()} Match ${tourney.stage + 1}/3</button>`}
                </div>
            </div>
        </div>
        ${questHtml}
        ${renderDeckTabs(T)}
        <div class="tcg-deck-strip${overBudget ? ' over' : ''}">
            <div>
                <b>Deck ${(T.deckIdx || 0) + 1} : ${T.deck.length}/5 · ${deckCost}/${TCG_DECK_BUDGET} ${ti(['ui', 'star'], 'tcg-ico xs')}</b>
                ${overBudget ? `<small>Budget dépassé (max ${TCG_DECK_BUDGET} étoiles) : touchez Auto ou ajustez votre deck.</small>` : syn.length || duos.length ? `<small>${syn.length ? `Synergies (+2) : ${syn.map(f => `${ti(TCG_FAMILIES[f].icon, 'tcg-ico xs')} ${TCG_FAMILIES[f].name}`).join(' · ')}` : ''}${syn.length && duos.length ? ' · ' : ''}${duos.length ? `Duos : ${duos.map(d => `${esc(d.name)} (+${d.bonus})`).join(', ')}` : ''}</small>` : '<small>2 cartes de la même famille donnent +2 · certaines paires activent un Duo secret !</small>'}
            </div>
            ${overBudget ? `<button type="button" class="btn green sm" data-act="tcgAutoDeck">${ti(['ui', 'bolt'])} Auto</button>` : `<span class="tcg-muted">${ti(['ui', 'trophy'], 'tcg-ico xs')} ${T.wins || 0} V · ${T.losses || 0} D</span>`}
        </div>
        ${!overBudget && !deckOk ? `<div class="tcg-pity">${ICO_PACK()} Ouvrez au moins 1 booster gratuit dans l’onglet <b>Boosters</b> pour obtenir vos 5 premières cartes !</div>` : ''}
        <div class="tcg-pills">${catPills}</div>
        <div class="tcg-opp-list">${oppHtml}</div>
        <details class="tcg-rules"><summary>Pouvoirs des 6 familles et règles de combat</summary><div class="tcg-rules-body">${powersGuide}<div class="tcg-pow-row">${ti(['ui', 'sparkle'], 'tcg-ico xs')} <b>Manche Double (×2)</b> : une manche parmi M2–M4 vaut 2 points !</div><div class="tcg-pow-row">${ti(['ui', 'heart'], 'tcg-ico xs')} <b>Duos secrets</b> : associez deux cartes emblématiques dans votre deck pour +1 ou +2 bonus.</div><button type="button" class="btn sm" data-act="open" data-sheet="guide" data-page="meuhcg">${ti(['ui', 'info'], 'tcg-ico xs')} Lire la notice complète du MeuhCG</button></div></details>
    `;
}

// ---------------- ONGLET 3 : CLASSEUR, TROC & FORGE ----------------
function binderCards(T) {
    const q = norm(binderQuery).trim();
    return TCG_CARDS.filter(
        c =>
            (binderSeries === 'all' || c.series === binderSeries) &&
            (binderFam === 'all' || c.family === binderFam) &&
            (!binderCost || G.tcgCardCost(c.id) === binderCost) &&
            (!binderMissing || !(T.cards[c.id] > 0)) &&
            (!binderSpecial || G.tcgHasSpecialVariant(c.id)) &&
            (!q || norm(c.name).includes(q) || norm(TCG_FAMILIES[c.family].name).includes(q)),
    );
}

const SILHOUETTE = c => `<span class="tcg-slot-spr">${artImg(c.spr[0], c.spr[1])}</span>`;

/** Une carte dans sa pochette : l'image en grand, le nom et la gemme. Le reste se lit en la touchant. */
function albumCard(T, c, { variant, act = 'tcgZoom', data = '', cls = '' } = {}) {
    const r = TCG_RARITIES[c.rarity];
    const fam = TCG_FAMILIES[c.family];
    const v = variant || G.tcgCardSkin(c.id);
    const full = v === 'fullart' || (v === 'std' && (c.rarity === 'L' || c.rarity === 'S'));
    const qty = T.cards[c.id] || 0;
    return `<button type="button" class="tcg-card album rar-${c.rarity} var-${v}${full ? ' is-fullart' : ''}${cls}" data-act="${act}" data-id="${c.id}" ${data} aria-label="${esc(c.name)}, ${r.name}" style="--rc:${r.col};--rbg:${r.bg};--fc:${fam.col};--fbg1:${fam.bg1};--fbg2:${fam.bg2}">
        ${full ? `<span class="tc2-fullart-bg">${tcgCardBackdrop(c, true)}</span>` : ''}
        <span class="tcg-holo"></span>
        <span class="tcg-art">${full ? '' : `<span class="tcg-art-bg">${tcgCardBackdrop(c)}</span><span class="tcg-art-foil"></span>`}<span class="tcg-art-spr">${cardSpriteHtml(c)}</span></span>
        <span class="tcg-name">${esc(c.name)}</span>
        <i class="tcg-rar">${tcgGem(c.rarity)}</i>
        ${variant ? '' : `${T.fav === c.id ? `<i class="tcg-pin">${ti(['ui', 'star'], 'tcg-ico xs')}</i>` : ''}${qty > 1 ? `<span class="tcg-qty">×${qty}</span>` : ''}`}
    </button>`;
}

/** Une carte qui manque : sa place l'attend, avec son numéro et son ombre. */
function albumSlot(T, c) {
    const r = TCG_RARITIES[c.rarity];
    return `<button type="button" class="tcg-slot" data-act="tcgZoom" data-id="${c.id}" aria-label="${esc(c.name)}, ${r.name}, à trouver">
        <span class="tcg-slot-num">${c.num}</span><i class="tcg-rar">${tcgGem(c.rarity)}</i>
        ${SILHOUETTE(c)}
        <span class="tcg-name">${esc(c.name)}</span>
        ${T.dust >= r.craft ? `<i class="tcg-slot-dust" title="Assez de poussière pour la forger">${ICO_DUST()}</i>` : ''}
    </button>`;
}

const binderPicked = () => binderFam !== 'all' || binderCost > 0;
const binderFiltered = () => binderPicked() || binderMissing || binderSpecial || !!norm(binderQuery).trim();
// une page tient dans l'écran : neuf pochettes au téléphone, douze sur grand écran (même seuil que 95-tcg5-classeur.css)
const binderStep = () => ((globalThis.innerWidth || 390) >= 600 ? 12 : 9);

function binderEmpty() {
    const [title, text] = norm(binderQuery).trim()
        ? ['Aucune carte trouvée', binderSeries === 'all' ? 'Essayez un autre mot ou retirez les filtres.' : 'Elle est peut-être dans un autre album.']
        : binderSpecial
          ? ['Aucune édition spéciale ici', 'Ouvrez des boosters, ou touchez une carte pour forger une autre édition.']
          : binderMissing
            ? ['Il ne manque rien ici', 'Vous avez toutes les cartes de cet album.']
            : ['Aucune carte dans ce filtre', 'Changez de famille ou de coût.'];
    return `<div class="tcg-leaf-empty"><b>${title}</b><p>${text}</p>${
        binderSeries !== 'all' && !binderMissing ? '<button type="button" class="btn sm" data-act="tcgFilterS" data-s="all">Chercher dans toutes les séries</button>' : ''
    }</div>`;
}

/** L'album ouvert : son titre, une page de pochettes, et de quoi tourner la page. */
function renderBinderList(T) {
    const s = TCG_SERIES[binderSeries === 'all' ? 'gold' : binderSeries];
    const prog = binderSeries === 'all' ? { have: G.tcgOwnedCount(), total: TCG_CARDS.length } : G.tcgSeriesProgress(binderSeries);
    const list = binderCards(T);
    const step = binderStep();
    const pg = page('tcgBinder', list, step, { foot: true });
    const left = prog.total - prog.have;
    const deco = binderSeries === 'all' ? null : G.tcgSeriesDeco(binderSeries);
    const pockets = pg.items.map(c => `<div class="tcg-pocket">${T.cards[c.id] > 0 ? albumCard(T, c) : albumSlot(T, c)}</div>`).join('') + '<div class="tcg-pocket"></div>'.repeat(Math.max(0, step - pg.items.length));

    // au bout d'un album, la page suivante est la première du suivant
    const at = TCG_SET_IDS.indexOf(binderSeries);
    const turn = dir => {
        const to = pg.cur + dir;
        const label = dir < 0 ? 'Page précédente' : 'Page suivante';
        const sign = dir < 0 ? '‹' : '›';
        if (to >= 0 && to < pg.pages) return `<button type="button" class="tcg-turn" data-act="tcgPage" data-p="${to}" data-dir="${dir}" aria-label="${label}">${sign}</button>`;
        const next = at >= 0 && !binderFiltered() ? TCG_SET_IDS[at + dir] : null;
        if (next) return `<button type="button" class="tcg-turn" data-act="tcgPage" data-s="${next}" data-dir="${dir}" aria-label="Album ${esc(TCG_SERIES[next].short)}">${sign}</button>`;
        return `<button type="button" class="tcg-turn" disabled aria-label="${label}">${sign}</button>`;
    };
    return `<div class="tcg-album" style="--c1:${s.col};--c2:${s.col2}">
        <div class="tcg-album-head">
            <div class="tcg-album-id"><b>${binderSeries === 'all' ? 'Toutes les séries' : esc(s.short)}</b><small>${left ? `Encore ${left} à trouver` : 'Album complet'}</small></div>
            <div class="tcg-album-prog"><span>${prog.have}/${prog.total}</span><div class="tcg-prog"><i style="width:${Math.round((prog.have / prog.total) * 100)}%"></i></div></div>
            ${deco ? `<button type="button" class="tcg-album-gift${left ? '' : ' got'}" data-act="tcgGift" aria-label="Souvenir de l’album : ${esc(deco.name)}">${ico(['ui', deco.id])}${left ? '' : ti(['ui', 'check'], 'tcg-ico xs')}</button>` : ''}
        </div>
        <div class="tcg-leaf"><span class="tcg-rings" aria-hidden="true"><i></i><i></i><i></i></span>${list.length ? `<div class="tcg-pockets">${pockets}</div>` : binderEmpty()}</div>
        <div class="tcg-album-foot">${turn(-1)}<span>${binderFiltered() ? `${list.length} carte${list.length > 1 ? 's' : ''} · ` : ''}Page ${pg.cur + 1} sur ${pg.pages}</span>${turn(1)}</div>
    </div>`;
}

/** Les albums sur leur étagère : toucher un dos ouvre l'album. */
function renderShelf(T) {
    const cover = id => {
        const all = id === 'all';
        const s = TCG_SERIES[all ? 'gold' : id];
        const p = all ? { have: G.tcgOwnedCount(), total: TCG_CARDS.length } : G.tcgSeriesProgress(id);
        const on = binderSeries === id;
        const done = p.have >= p.total;
        const fav = all && T.cards[T.fav] > 0 && TCG_CARD_BY_ID[T.fav];
        return `<button type="button" class="tcg-tome${on ? ' on' : ''}${done ? ' done' : ''}" data-act="tcgFilterS" data-s="${id}" aria-pressed="${on}"${on ? ' data-center' : ''} aria-label="${all ? 'Toutes les séries' : esc(s.name)}, ${p.have} cartes sur ${p.total}" style="--c1:${s.col};--c2:${s.col2}">
            <span class="tcg-tome-cover"><span class="tcg-tome-pic">${fav ? tcgCardBackdrop(fav) : tcgPouchScene(id === 'all' ? 'gold' : id)}</span><span class="tcg-tome-hero">${fav ? cardSpriteHtml(fav) : artImg(s.icon[0], s.icon[1])}</span>${done ? `<i class="tcg-tome-done">${ti(['ui', 'check'], 'tcg-ico xs')}</i>` : ''}<span class="tcg-prog"><i style="width:${Math.round((p.have / p.total) * 100)}%"></i></span></span>
            <span class="tcg-tome-name">${all ? 'Toutes' : esc(s.short)}</span>
        </button>`;
    };
    return `<div class="tcg-shelf">${['all', ...TCG_SET_IDS].map(cover).join('')}</div>`;
}

function renderBinderTab(T) {
    const dupes = G.tcgDupeSummary();
    const specCount = G.tcgSpecialVariantCount();
    const trades = G.tcgDailyTrades();
    const tradesReady = trades.filter(t => t.canAccept).length;

    const tradesHtml = trades
        .map(o => {
            const c = TCG_CARD_BY_ID[o.offerCardId];
            if (!c) return '';
            const r = TCG_RARITIES[o.giveRarity];
            const vInfo = TCG_VARIANTS[o.offerVariant || 'std'] || TCG_VARIANTS.std;
            const giveCard = o.giveId ? TCG_CARD_BY_ID[o.giveId] : null;
            const owned = (T.cards[c.id] || 0) > 0;
            return `<div class="tcg-trade-row${o.done ? ' done' : o.canAccept ? ' ready' : ''}">
                <span class="tcg-trade-av">${art('villager', o.villagerArt)}</span>
                <div class="tcg-trade-info">
                    <div class="tcg-trade-top"><b>${esc(o.villagerName)}</b> propose <span class="tcg-trade-card">${esc(c.name)}</span>${vInfo.short ? ` <i class="tcg-var-pill v-${o.offerVariant}">${esc(vInfo.short)}</i>` : ''}${!owned && !o.done ? ' <span class="tcg-trade-new">Nouveau</span>' : ''}</div>
                    <small>${o.done ? 'Échange effectué aujourd’hui.' : giveCard ? `Contre 1 doublon ${esc(r.name)} (${esc(giveCard.name)})` : `Demande 1 doublon ${esc(r.name)} (aucun en réserve)`}</small>
                </div>
                ${o.done ? `<span class="tcg-done-tag">${ti(['ui', 'check'], 'tcg-ico xs')} Fait</span>` : `<button type="button" class="btn sm ${o.canAccept ? 'green' : ''}" data-act="tcgAcceptTrade" data-i="${o.idx}" ${o.canAccept ? '' : 'disabled'}>Échanger</button>`}
            </div>`;
        })
        .join('');

    const famPills = [
        `<button type="button" class="tcg-pill sm${binderFam === 'all' ? ' on' : ''}" data-act="tcgFilterFam" data-f="all">Toutes familles</button>`,
        ...Object.entries(TCG_FAMILIES).map(
            ([k, f]) =>
                `<button type="button" class="tcg-pill sm${binderFam === k ? ' on' : ''}" data-act="tcgFilterFam" data-f="${k}">${ti(f.icon, 'tcg-ico xs')} ${f.name}</button>`,
        ),
    ].join('');
    const costPills = [0, 1, 2, 3, 4, 5, 6]
        .map(
            cost =>
                `<button type="button" class="tcg-pill sm${binderCost === cost ? ' on' : ''}" data-act="tcgFilterCost" data-c="${cost}">${cost === 0 ? 'Tous coûts' : `${cost}${ti(['ui', 'star'], 'tcg-ico xs')}`}</button>`,
        )
        .join('');

    // les comptes suivent la série choisie
    const inSerie = TCG_CARDS.filter(c => binderSeries === 'all' || c.series === binderSeries);
    const missN = inSerie.filter(c => !(T.cards[c.id] > 0)).length;
    const specN = inSerie.filter(c => G.tcgHasSpecialVariant(c.id)).length;
    return `
        ${renderShelf(T)}
        <div class="list-bar tcg-find">${searchBox('tcg', 'Chercher…', { input: 'tcgSearch', value: binderQuery })}
            <button type="button" class="tcg-pill${binderMissing ? ' on' : ''}" data-act="tcgToggleMiss" aria-pressed="${binderMissing}">Manquantes <small>${missN}</small></button>
            <button type="button" class="tcg-pill${binderPanel || binderPicked() || binderSpecial ? ' on' : ''}" data-act="tcgPanel" aria-expanded="${binderPanel}">Filtres</button>
        </div>
        ${
            binderPanel
                ? `<div class="tcg-find-more"><div class="tcg-subpills"><button type="button" class="tcg-pill sm${binderSpecial ? ' on' : ''}" data-act="tcgToggleSpec" aria-pressed="${binderSpecial}">${ti(['ui', 'sparkle'], 'tcg-ico xs')} Éditions spéciales <small>${specN}</small></button></div><div class="tcg-subpills">${famPills}</div><div class="tcg-subpills">${costPills}</div></div>`
                : ''
        }
        <div id="tcg-binder-list">${renderBinderList(T)}</div>
        <div class="tcg-forge-bar" id="tcg-dupes">
            <div><b>${ICO_DUST()} Poussière dorée : ${T.dust}</b><small>${dupes.count ? `${dupes.count} doublon${dupes.count > 1 ? 's' : ''} à recycler (+${dupes.dust} ${ICO_DUST()})` : 'Aucun doublon à recycler'} · ${specCount} édition${specCount > 1 ? 's' : ''} spéciale${specCount > 1 ? 's' : ''}</small></div>
            <button type="button" class="btn sm ${dupes.count ? 'gold' : ''}" data-act="tcgRecycle" ${dupes.count ? '' : 'disabled'}>${ti(['ui', 'loop'])} Recycler</button>
        </div>
        ${foldCard('tcgTrades', ['ui', 'loop'], 'Troc du jour', tradesReady ? `${tradesReady} possible${tradesReady > 1 ? 's' : ''}` : 'Rien à échanger', `<div class="tcg-trades">${tradesHtml}</div>`)}
    `;
}

// ---------------- ONGLET 4 : MON DECK (Clash : 8 cartes ; Classique : 3 emplacements de 5) ----------------
function renderDeckModes() {
    const tab = (m, icon, name, sub) => `<button type="button" class="tc2-mtab${deckMode === m ? ' on' : ''}" data-act="tcgDeckMode" data-m="${m}">${ti(icon)}<span><b>${name}</b><small>${sub}</small></span></button>`;
    return `<div class="tc2-mode-tabs two" role="tablist" aria-label="Deck à composer">${tab('clash', ['ui', 'tcgSnap'], 'Clash', `${TCG_CLASH_DECK_SIZE} cartes`)}${tab('classic', ['ui', 'tcgDuel'], 'Classique', '5 cartes')}</div>`;
}

function deckFamPillsHtml() {
    return [
        `<button type="button" class="tcg-pill sm${deckFam === 'all' ? ' on' : ''}" data-act="tcgDeckFam" data-f="all">Toutes</button>`,
        ...Object.entries(TCG_FAMILIES).map(([k, f]) => `<button type="button" class="tcg-pill sm${deckFam === k ? ' on' : ''}" data-act="tcgDeckFam" data-f="${k}">${ti(f.icon, 'tcg-ico xs')} ${f.name}</button>`),
    ].join('');
}

function renderClashDeckTab(T) {
    const allOwned = TCG_CARDS.filter(c => (T.cards[c.id] || 0) > 0);
    if (allOwned.length < 5) return `${renderDeckModes()}<div class="tcg-empty"><b>Pas encore assez de cartes</b><p>Ouvrez vos boosters gratuits dans l’onglet Boosters.</p></div>`;
    const deck = G.tcgClashDeck();
    const st = c => tcgCardClashStats(c);
    const free = TCG_CLASH_DECK_SIZE - deck.length;
    const card = c => clashHandCard(c, { act: 'tcgToggleClash', data: `data-id="${c.id}"` });
    const slots = Array.from({ length: TCG_CLASH_DECK_SIZE }, (_, i) => (deck[i] ? card(TCG_CARD_BY_ID[deck[i]]) : '<div class="tcg-slot-empty">Place libre</div>')).join('');
    const energy = deck.length ? (deck.reduce((s, id) => s + st(TCG_CARD_BY_ID[id]).energy, 0) / deck.length).toFixed(1).replace('.', ',') : '0';
    const pool = allOwned
        .filter(c => !deck.includes(c.id) && (deckFam === 'all' || c.family === deckFam) && (!deckEnergy || st(c).energy === deckEnergy))
        .sort((a, b) => st(b).power - st(a).power || st(a).energy - st(b).energy);
    const pg = page('tcgDeck8', pool, 32, { foot: true });
    const shown = pg.items;
    const energyPills = [0, 1, 2, 3, 4].map(e => `<button type="button" class="tcg-pill sm${deckEnergy === e ? ' on' : ''}" data-act="tcgDeckEnergy" data-e="${e}">${e ? `${e} ${ti(['ui', 'bolt'], 'tcg-ico xs')}` : 'Toute énergie'}</button>`).join('');
    return `
        ${renderDeckModes()}
        ${renderClashDeckTabs(T)}
        <div class="tcg-forge-bar">
            <div>
                <b class="tcg-deck-name">${esc(G.tcgClashDeckName(T.clashIdx))} ${renameBtn('clashdeck', T.clashIdx, 'Renommer le deck')}</b>
                <small>${deck.length}/${TCG_CLASH_DECK_SIZE} cartes · énergie moyenne ${energy}</small>
                <small>${free ? `${free} place${free > 1 ? 's' : ''} libre${free > 1 ? 's' : ''}, complétée${free > 1 ? 's' : ''} avec vos meilleures cartes.` : 'Gardez quelques cartes à 1 énergie pour le premier tour.'}</small>
            </div>
            <button type="button" class="btn green sm" data-act="tcgAutoClash">${ti(['ui', 'bolt'])} Auto</button>
        </div>
        <div class="tc2-deck8">${slots}</div>
        <h4 class="tcg-h4">Vos autres cartes (touchez pour ajouter)</h4>
        <div class="tcg-subpills">${deckFamPillsHtml()}</div>
        <div class="tcg-subpills">${energyPills}</div>
        ${pg.top}${shown.length ? `<div class="tc2-deck8">${shown.map(card).join('')}</div>` : '<div class="tcg-empty"><b>Aucune carte dans ce filtre</b><p>Changez de famille ou d’énergie pour voir vos autres cartes.</p></div>'}
        ${pg.more}
    `;
}

function renderDeckTab(T) {
    if (deckMode === 'clash') return renderClashDeckTab(T);
    const syn = [...G.tcgDeckSynergies(T.deck)];
    const duos = G.tcgDeckDuos(T.deck);
    const deckCost = G.tcgDeckCost(T.deck);
    const remBudget = Math.max(0, TCG_DECK_BUDGET - deckCost);
    const overBudget = deckCost > TCG_DECK_BUDGET;
    const budgetPct = Math.min(100, Math.round((deckCost / TCG_DECK_BUDGET) * 100));
    const slotsHtml = Array.from({ length: 5 }, (_, i) => {
        const cid = T.deck[i];
        if (!cid || !TCG_CARD_BY_ID[cid]) return '<div class="tcg-slot-empty">Place libre</div>';
        return renderCardHtml(TCG_CARD_BY_ID[cid], { act: 'tcgToggleDeck', data: `data-id="${cid}"`, small: true, hideQty: true, noDeckBadge: true });
    }).join('');

    const allOwned = TCG_CARDS.filter(c => (T.cards[c.id] || 0) > 0);
    const owned = allOwned
        .filter(c => {
            if (T.deck.includes(c.id)) return false;
            if (deckFam !== 'all' && c.family !== deckFam) return false;
            const cost = G.tcgCardCost(c.id);
            if (deckCostFilter === -1) return cost <= remBudget;
            if (deckCostFilter > 0 && cost !== deckCostFilter) return false;
            return true;
        })
        .sort((a, b) => {
            const sa = a.stats[0] + a.stats[1] + a.stats[2];
            const sb = b.stats[0] + b.stats[1] + b.stats[2];
            return sb - sa || TCG_RARITY_ORDER.indexOf(b.rarity) - TCG_RARITY_ORDER.indexOf(a.rarity);
        });
    const pg = page('tcgDeck5', owned, 24, { foot: true });
    const shownOwned = pg.items;

    const poolHtml = shownOwned.length
        ? shownOwned
              .map(c => {
                  const cantFit = T.deck.length < 5 && deckCost + G.tcgCardCost(c.id) > TCG_DECK_BUDGET;
                  return renderCardHtml(c, { act: 'tcgToggleDeck', data: `data-id="${c.id}"`, overBudget: cantFit });
              })
              .join('')
        : `<div class="tcg-empty"><b>${allOwned.length ? 'Aucune carte dans ce filtre' : 'Aucune carte pour le moment'}</b><p>${allOwned.length ? 'Changez de famille ou de coût pour voir vos autres cartes.' : 'Ouvrez vos boosters gratuits dans l’onglet Boosters !'}</p></div>`;

    const deckCostPills = [
        `<button type="button" class="tcg-pill sm${deckCostFilter === 0 ? ' on' : ''}" data-act="tcgDeckCost" data-c="0">Tous</button>`,
        `<button type="button" class="tcg-pill sm${deckCostFilter === -1 ? ' on' : ''}" data-act="tcgDeckCost" data-c="-1">Dans le budget</button>`,
        ...[1, 2, 3, 4, 5, 6].map(
            cost =>
                `<button type="button" class="tcg-pill sm${deckCostFilter === cost ? ' on' : ''}" data-act="tcgDeckCost" data-c="${cost}">${cost}${ti(['ui', 'star'], 'tcg-ico xs')}</button>`,
        ),
    ].join('');

    const subText = overBudget
        ? `Retirez une carte coûteuse ou touchez Auto pour rester sous ${TCG_DECK_BUDGET} étoiles.`
        : syn.length || duos.length
          ? `${syn.length ? `Synergies (+2) : ${syn.map(f => `${ti(TCG_FAMILIES[f].icon, 'tcg-ico xs')} ${TCG_FAMILIES[f].name}`).join(' · ')}` : ''}${syn.length && duos.length ? ' · ' : ''}${duos.length ? `Duos : ${duos.map(d => `${esc(d.name)} (+${d.bonus})`).join(', ')}` : ''}`
          : 'Plus une carte est rare, plus elle coûte d’étoiles.';

    return `
        ${renderDeckModes()}
        ${renderDeckTabs(T)}
        <div class="tcg-forge-bar${overBudget ? ' over' : ''}">
            <div class="tcg-budget-info">
                <b>${ICO_DUEL()} Deck ${(T.deckIdx || 0) + 1} (${T.deck.length}/5) · Budget : ${deckCost}/${TCG_DECK_BUDGET} ${ti(['ui', 'star'], 'tcg-ico xs')}</b>
                <div class="tcg-budget-bar${overBudget ? ' over' : ''}"><i style="width:${budgetPct}%"></i></div>
                <small>${subText}</small>
            </div>
            <button type="button" class="btn green sm" data-act="tcgAutoDeck" ${allOwned.length ? '' : 'disabled'}>${ti(['ui', 'bolt'])} Auto</button>
        </div>
        <div class="tcg-deck-slots">${slotsHtml}</div>
        <h4 class="tcg-h4">Vos autres cartes (touchez pour ajouter)</h4>
        <div class="tcg-subpills">${deckFamPillsHtml()}</div>
        <div class="tcg-subpills">${deckCostPills}</div>
        ${pg.top}<div class="tcg-grid">${poolHtml}</div>${pg.more}
    `;
}

// ---------------- LA CARTE EN GRAND ----------------
// 1.261 : la carte ne montre que son image et ses trois critères ; dessous, un seul panneau à la fois.
function zoomDuelHtml(T, c) {
    const st = tcgCardClashStats(c);
    const fam = TCG_FAMILIES[c.family];
    const m = G.tcgCardMastery(c.id);
    const inClash = G.tcgClashDeck().includes(c.id);
    const inDeck = T.deck.includes(c.id);
    const row = (head, name, desc, act, on) => `<div class="tcg-zrow">
        <div class="tcg-zrow-txt"><div class="tcg-zrow-top">${head}<b>${esc(name)}</b></div><p>${esc(desc)}</p></div>
        <button type="button" class="btn sm ${on ? '' : 'green'}" data-act="${act}" data-id="${c.id}">${on ? 'Retirer' : 'Ajouter'}</button>
    </div>`;
    return `<h5>Clash</h5>
        ${row(`<i class="tc2-energy" title="Énergie">${st.energy}</i><i class="tc2-pwr" title="Puissance">${st.power + (m.level >= 4 ? 1 : 0)}</i>`, st.ability.name, st.ability.desc, 'tcgToggleClash', inClash)}
        <h5>Classique</h5>
        ${row(`<i class="tcg-zcost" title="Coût dans le deck">${G.tcgCardCost(c.id)}${ti(['ui', 'star'], 'tcg-ico xs')}</i>`, fam.power, fam.powerDesc, 'tcgToggleDeck', inDeck)}
        <div class="tcg-zmast"><b>Maîtrise ${m.level}/${TCG_MASTERY_TIERS.length}</b><div class="tcg-prog"><i style="width:${m.pct}%"></i></div><small>${m.next ? `${m.wins}/${m.next.need} victoires en Clash` : 'Au maximum'}</small></div>`;
}

function zoomEditHtml(T, c) {
    const cur = G.tcgCardSkin(c.id);
    const has = new Set(G.tcgCardVariants(c.id));
    return `<div class="tcg-zedits">${TCG_VARIANT_ORDER.filter(v => !(v === 'fullart' && (c.rarity === 'L' || c.rarity === 'S')))
        .map(v => {
            const info = TCG_VARIANTS[v];
            const own = has.has(v);
            const act = own ? 'tcgSetSkin' : 'tcgCraftVar';
            return `<div class="tcg-zedit${cur === v ? ' on' : ''}${own ? '' : ' locked'}">
                ${albumCard(T, c, { variant: v, act, data: `data-v="${v}" title="${esc(info.desc)}"${own || T.dust >= info.craft ? '' : ' disabled'}` })}
                <b>${esc(info.name)}</b><small>${cur === v ? 'Affichée' : own ? 'Choisir' : `${info.craft} ${ICO_DUST()}`}</small>
            </div>`;
        })
        .join('')}</div>
        <p class="tcg-zhint">Vous avez ${T.dust} ${ICO_DUST()}. Touchez une édition pour l’afficher ou la forger. Elle change l’image, jamais la force.</p>`;
}

// une carte qui manque : où la trouver, et la forge
function zoomMissingHtml(T, c) {
    const s = TCG_SERIES[c.series];
    const r = TCG_RARITIES[c.rarity];
    const ok = T.dust >= r.craft;
    return `<div class="tcg-zrow">
            <div class="tcg-zfind">${pouchHtml(c.series, { mini: true })}</div>
            <div class="tcg-zrow-txt"><b>Dans un booster</b><p>${esc(s.name)}, ou le Booster Doré.</p></div>
            <button type="button" class="btn sm" data-act="tcgGoPacks">Y aller</button>
        </div>
        <div class="tcg-zrow">
            <div class="tcg-zfind">${ico(['ui', 'tcgDust'])}</div>
            <div class="tcg-zrow-txt"><b>À la forge</b><p>${ok ? `Vous avez ${T.dust} de poussière dorée.` : `Il manque ${r.craft - T.dust} de poussière dorée. Les doublons recyclés en donnent.`}</p></div>
            <button type="button" class="btn sm${ok ? ' green' : ''}" data-act="tcgCraft" data-id="${c.id}" ${ok ? '' : 'disabled'}>Forger · ${r.craft} ${ICO_DUST()}</button>
        </div>`;
}

const bigMissing = c => {
    const r = TCG_RARITIES[c.rarity];
    const fam = TCG_FAMILIES[c.family];
    return `<div class="tcg-card big locked rar-${c.rarity}">
        <span class="tcg-top"><i class="tcg-fam">${ti(fam.icon, 'tcg-ico xs')}${fam.name}</i><i class="tcg-rar">${tcgGem(c.rarity)}${r.name}</i></span>
        <span class="tcg-art">${SILHOUETTE(c)}</span>
        <span class="tcg-foot-glass"><span class="tcg-name">${esc(c.name)}</span><span class="tcg-flavor">Cette carte manque à votre classeur.</span><span class="tcg-meta">#${String(c.num).padStart(3, '0')}/${TCG_CARDS.length} · ${esc(TCG_SERIES[c.series].short)}</span></span>
    </div>`;
};

// on feuillette la liste d'où l'on vient : les cartes du booster, l'album avec ses manquantes, ou les cartes qu'on a
const zoomList = T =>
    T.lastPack ? [...new Set(T.lastPack.cards.map(e => e.id))] : ui.sel['it:tcg'] === 'binder' ? binderCards(T).map(c => c.id) : TCG_CARDS.filter(c => T.cards[c.id] > 0).map(c => c.id);

function renderZoomOverlay(T) {
    const c = zoomCardId && TCG_CARD_BY_ID[zoomCardId];
    if (!c) return '';
    const own = T.cards[c.id] > 0;
    const isFav = T.fav === c.id;
    const s = TCG_SERIES[c.series];
    const tabs = segmented(
        [
            ['duel', 'En duel', ['ui', 'tcgDuel']],
            ['edit', `Éditions ${G.tcgCardVariants(c.id).length}/${TCG_VARIANT_ORDER.length - (c.rarity === 'L' || c.rarity === 'S' ? 1 : 0)}`, ['ui', 'sparkle']],
        ],
        zoomTab,
        'tcgZoomTab',
    );
    const list = zoomList(T);
    const at = list.indexOf(c.id);
    const near = (to, cls, label) =>
        at >= 0 && list[to] ? `<button type="button" class="tcg-zbtn nav ${cls}" data-act="tcgZoomTo" data-id="${list[to]}" data-dir="${to - at}" aria-label="${label}">${cls === 'prev' ? '‹' : '›'}</button>` : '';
    return `<div class="tcg-zoom-back rar-${c.rarity}${own ? '' : ' missing'}" data-act="tcgCloseZoom" style="--c1:${s.col};--c2:${s.col2}">
        <div class="tcg-zoom-box" data-act="tcgNoop">
            <div class="tcg-zoom-bar">
                ${own ? `<button type="button" class="tcg-zbtn fav${isFav ? ' on' : ''}" data-act="tcgSetFav" data-id="${c.id}" aria-pressed="${isFav}" aria-label="Carte favorite" title="Carte favorite">${ti(['ui', 'star'])}</button>` : '<span class="tcg-zbtn-gap"></span>'}
                ${at >= 0 && list.length > 1 ? `<span class="tcg-zoom-at">${at + 1} sur ${list.length}</span>` : ''}
                <button type="button" class="tcg-zbtn close" data-act="tcgCloseZoom" aria-label="Fermer">${ti(['ui', 'cross'])}</button>
            </div>
            <div class="tcg-zoom-stage">
                <span class="tcg-zoom-rays" aria-hidden="true"></span>
                ${near(at - 1, 'prev', 'Carte précédente')}${near(at + 1, 'next', 'Carte suivante')}
                <div class="tcg-tilt-wrap">${own ? renderCardHtml(c, { big: true, noDeckBadge: true, act: 'tcgNoop' }) : bigMissing(c)}</div>
            </div>
            <div class="tcg-zoom-panel">${own ? `${tabs}<div class="tcg-zoom-body">${zoomTab === 'edit' ? zoomEditHtml(T, c) : zoomDuelHtml(T, c)}</div>` : `<div class="tcg-zoom-body">${zoomMissingHtml(T, c)}</div>`}</div>
        </div>
    </div>`;
}

// ---------------- DÉFINITION DU TIROIR ----------------
defineSheet('tcg', {
    title: 'MeuhCG · Cartes et duels',
    cls: 'sheet-tcg',
    static: true,
    open() {
        G.ensureTcg();
        G.tcgCheckSeriesRewards();
        zoomCardId = null;
        clashIdle();
        firstPage();
        binderQuery = '';
        binderFam = 'all';
        binderCost = 0;
        binderPanel = false;
        deckFam = 'all';
        deckCostFilter = 0;
        deckEnergy = 0;
    },
    close: () => arenaStop(),
    render() {
        const T = G.ensureTcg();
        // pendant une partie, rien que la partie
        if (T.clash || T.duel) {
            ui.sel['it:tcg'] = 'duels';
            return `<div class="tcg-view tcg-playing">${renderDuelsTab(T)}</div>`;
        }
        // un booster ou une pioche en cours : les cartes seules, sans les onglets
        if (T.lastPack || T.wonderPick) {
            ui.sel['it:tcg'] = 'boosters';
            return `<div class="tcg-view tcg-opening">${renderBoostersTab(T)}</div>${renderZoomOverlay(T)}`;
        }
        const daily = G.tcgDailyReady();
        const dupesN = G.tcgDupeSummary().count;
        const lg = G.tcgLeagueInfo();
        const boostBadge =
            (daily ? 1 : 0) +
            (G.tcgWonderFreeReady() ? 1 : 0) +
            (T.freePacks || 0) +
            (T.freeGoldPacks || 0) +
            G.tcgClaimableMilestones().length;
        const duelsBadge =
            (T.duel || T.clash ? 1 : 0) +
            (!isNewcomer(T) && G.tcgArenaFreeReady() ? 1 : 0) +
            (G.tcgDailyQuestProgress().ready ? 1 : 0) +
            lg.claimable.length;
        const deckBadge = G.tcgDeckCost(T.deck) > TCG_DECK_BUDGET ? 1 : 0;
        const it = innerTabs(
            'tcg',
            [
                ['boosters', 'Boosters', ['ui', 'tcgPack'], boostBadge],
                ['duels', 'Duels', ['ui', 'tcgDuel'], duelsBadge],
                ['binder', 'Classeur', ['ui', 'book'], dupesN ? 1 : 0],
                ['deck', 'Mon deck', ['ui', 'meuhcg'], deckBadge],
            ],
            'boosters',
        );
        const cur = it.cur;
        const body =
            cur === 'duels'
                ? renderDuelsTab(T)
                : cur === 'binder'
                  ? renderBinderTab(T)
                  : cur === 'deck'
                    ? renderDeckTab(T)
                    : renderBoostersTab(T);

        // chaque onglet ne montre que ce qui lui sert : une seule ligne, et le contenu commence plus haut
        const tokens = `<span class="tcg-chip" title="Jetons">${ICO_TOK()} <b>${T.tokens}</b></span>`;
        const owned = `<span class="tcg-chip" title="Cartes trouvées">${ti(['ui', 'book'])} <b>${G.tcgOwnedCount()}/${TCG_CARDS.length}</b></span>`;
        const hud =
            cur === 'boosters'
                ? `${tokens}<span class="tcg-chip" title="Boosters gratuits">${ICO_PACK()} <b>${T.freePacks}</b></span>${T.freeGoldPacks > 0 ? `<span class="tcg-chip tcg-gold-chip" title="Boosters dorés gratuits">${ICO_PACK()} <b>${T.freeGoldPacks}<span class="tcg-word"> doré${T.freeGoldPacks > 1 ? 's' : ''}</span></b></span>` : ''}`
                : cur === 'duels'
                  ? tokens
                  : cur === 'binder'
                    ? `<span class="tcg-chip" title="Poussière dorée">${ICO_DUST()} <b>${T.dust}</b></span>${dupesN ? `<button type="button" class="tcg-chip tcg-fav" data-act="tcgSeeDupes">${ti(['ui', 'loop'], 'tcg-ico xs')} <span>${dupesN} doublon${dupesN > 1 ? 's' : ''}</span></button>` : ''}`
                    : owned;
        return `
            <div class="tcg-hud">
                ${hud}
                <button type="button" class="tcg-chip tcg-help" data-act="open" data-sheet="guide" data-page="meuhcg" title="Comment jouer au MeuhCG">${ti(['ui', 'info'], 'tcg-ico xs')} Guide</button>
            </div>
            ${daily && cur === 'boosters' ? `<button type="button" class="tcg-daily" data-act="tcgClaimDaily"><span>${ti(['ui', 'sparkle'])} <b>Boosters du jour</b></span><span class="tcg-daily-rew">+${TCG_DAILY.packs} ${ICO_PACK()} +${TCG_DAILY.tokens} ${ICO_TOK()}</span></button>` : ''}
            ${it.html}
            <div class="tcg-view">${body}</div>
            ${renderZoomOverlay(T)}
        `;
    },
});

const clashIdle = () => {
    clashSelHand = null;
    clashInfo = null;
};
// une partie qui commence ou finit se lit depuis le haut
const toTop = () =>
    requestAnimationFrame(() => {
        const box = document.querySelector('.tcg-view')?.closest('.sheet-body');
        if (box) box.scrollTop = 0;
    });

// la page tournée, ou la carte suivante, arrive du côté où l'on va
const slide = (sel, dir) =>
    setTimeout(() => {
        const el = document.querySelector(sel);
        if (el && el.animate && !reduceMotion())
            el.animate([{ transform: `translateX(${dir * 28}px)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 190, easing: 'ease-out' });
    }, 0);

// une autre recherche ou un autre filtre : on repart de la première page
const firstPage = () => ['tcgBinder', 'tcgDeck5', 'tcgDeck8'].forEach(k => ui.sel.pg && delete ui.sel.pg[k]);

export function setupTcg() {
    setupArenaDrag();
    actions({
        tcgNoop: () => {},
        tcgClaimDaily: () => G.tcgClaimDaily(),
        tcgClaimDailyQuest: () => G.tcgClaimDailyQuest(),
        tcgOpenPack: (el, d) => G.tcgOpenPack(d.s),
        tcgTear: () => G.tcgTearPack(),
        tcgReveal: (el, d) => G.tcgRevealCard(+d.i),
        tcgRevealAll: () => G.tcgRevealAll(),
        tcgRecap: () => G.tcgShowRecap(),
        tcgClosePack: () => G.tcgClosePack(),
        tcgWonderStart: (el, d) => G.tcgWonderStart(+d.i),
        tcgWonderPick: (el, d) => G.tcgWonderPick(+d.i),
        tcgWonderClose: () => G.tcgWonderClose(),
        tcgClaimLeague: (el, d) => G.tcgClaimLeague(d.id),
        tcgSetBack: (el, d) => G.tcgSetCardBack(d.b),
        tcgRecycle: () => G.tcgRecycleDupes(),
        tcgCraft: (el, d) => G.tcgCraftCard(d.id),
        tcgAcceptTrade: (el, d) => G.tcgAcceptTrade(+d.i),
        tcgClaimMile: (el, d) => G.tcgClaimMilestone(d.id),
        tcgSelectDeck: (el, d) => G.tcgSelectDeck(+d.i),
        tcgToggleDeck: (el, d) => G.tcgToggleDeck(d.id),
        tcgToggleClash: (el, d) => G.tcgToggleClashDeck(d.id),
        tcgAutoClash: () => G.tcgAutoClashDeck(),
        tcgSelectClashDeck: (el, d) => G.tcgSelectClashDeck(+d.i),
        tcgOpenClashDeck: () => {
            deckMode = 'clash';
            ui.sel['it:tcg'] = 'deck';
        },
        tcgDeckMode: (el, d) => {
            deckMode = d.m;
        },
        tcgDeckEnergy: (el, d) => {
            firstPage();
            deckEnergy = +d.e || 0;
        },
        tcgAutoDeck: () => G.tcgAutoDeck(),
        tcgAutoDeck12: () => G.tcgAutoDeck(G.tcgTourneyStatus().rule.budget),
        tcgSetFav: (el, d) => G.tcgSetFav(d.id),
        tcgSetSkin: (el, d) => G.tcgSetCardSkin(d.id, d.v),
        tcgCraftVar: (el, d) => G.tcgCraftVariant(d.id, d.v),
        tcgSearch: (el, d) => {
            firstPage();
            binderQuery = d.value || '';
            const box = document.getElementById('tcg-binder-list');
            if (box) box.innerHTML = renderBinderList(G.ensureTcg());
            return QUIET;
        },
        tcgFilterS: (el, d) => {
            firstPage();
            binderSeries = d.s || 'all';
        },
        tcgFilterFam: (el, d) => {
            firstPage();
            binderFam = d.f || 'all';
        },
        tcgFilterCost: (el, d) => {
            firstPage();
            binderCost = +d.c || 0;
        },
        tcgPage: (el, d) => {
            if (d.s) {
                binderSeries = d.s;
                firstPage();
                // en reculant, on arrive à la dernière page de l'album d'avant
                if (+d.dir < 0) (ui.sel.pg = ui.sel.pg || {}).tcgBinder = 999;
            } else (ui.sel.pg = ui.sel.pg || {}).tcgBinder = +d.p;
            slide('.tcg-pockets', +d.dir);
        },
        tcgGift: () => {
            const d = G.tcgSeriesDeco(binderSeries);
            const p = G.tcgSeriesProgress(binderSeries);
            if (d) toast(p.have < p.total ? `Album complet, il offre un souvenir pour la ferme : ${d.name}` : `Souvenir reçu pour cet album : ${d.name}`, ['ui', d.id]);
            return QUIET;
        },
        tcgPanel: () => {
            binderPanel = !binderPanel;
        },
        tcgSeeDupes: () => {
            const box = document.getElementById('tcg-dupes');
            if (box) box.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
            return QUIET;
        },
        tcgGoPacks: () => {
            zoomCardId = null;
            ui.sel['it:tcg'] = 'boosters';
            toTop();
        },
        tcgToggleMiss: () => {
            firstPage();
            binderMissing = !binderMissing;
            if (binderMissing) binderSpecial = false;
        },
        tcgToggleSpec: () => {
            firstPage();
            binderSpecial = !binderSpecial;
            if (binderSpecial) binderMissing = false;
        },
        tcgDeckFam: (el, d) => {
            firstPage();
            deckFam = d.f || 'all';
        },
        tcgDeckCost: (el, d) => {
            firstPage();
            deckCostFilter = +d.c || 0;
        },
        tcgDuelCat: (el, d) => (duelCat = d.c || 'village'),
        tcgDuelMode: (el, d) => {
            duelMode = d.m || 'clash';
            clashIdle();
        },
        tcgStartDuel: (el, d) => {
            G.tcgStartDuel(d.id);
            toTop();
        },
        tcgStartTourney: () => {
            G.tcgStartTourneyMatch();
            toTop();
        },
        tcgReroll: () => G.tcgDuelReroll(),
        tcgBoost: () => G.tcgDuelBoost(),
        tcgPlayCard: (el, d) => G.tcgPlayDuelCard(+d.i),
        tcgEndDuel: () => {
            G.tcgEndDuel();
            toTop();
        },
        tcgQuitDuel: el => {
            if (!confirmTap('tcgQuitDuel', el, 'Touchez encore pour abandonner')) return QUIET;
            G.tcgEndDuel();
            toTop();
        },
        // 1.193 : Clash 3-Terrains & Arène Draft
        tcgStartClash: (el, d) => {
            clashIdle();
            if (G.tcgStartClash(d.id)) arenaEnter();
            toTop();
        },
        tcgClashSelect: (el, d) => {
            const idx = +d.i;
            clashInfo = null;
            clashSelHand = clashSelHand === idx ? null : idx;
        },
        tcgClashInfo: (el, d) => {
            const next = { l: +d.l, side: d.side || '', i: +d.i || 0 };
            const same = clashInfo && clashInfo.l === next.l && clashInfo.side === next.side && clashInfo.i === next.i;
            clashIdle();
            if (!same) clashInfo = next;
        },
        tcgClashDrop: (el, d) => {
            if (clashSelHand == null) return;
            if (G.tcgClashStage(clashSelHand, +d.l)) clashIdle();
        },
        // la carte glissée jusqu'au terrain
        tcgClashPut: (el, d) => {
            clashIdle();
            G.tcgClashStage(d.i, d.l);
        },
        tcgClashUnstage: (el, d) => {
            clashIdle();
            G.tcgClashUnstage(+d.i);
        },
        tcgClashClear: () => {
            clashIdle();
            G.tcgClashClearStaged();
        },
        tcgClashSnap: () => G.tcgClashSnap(),
        tcgClashRetreat: el => {
            if (!confirmTap('tcgClashRetreat', el, 'Confirmer')) return QUIET;
            clashIdle();
            G.tcgClashRetreat();
        },
        tcgClashEndTurn: () => {
            const C = G.ensureTcg().clash;
            clashIdle();
            // pendant les révélations, le même bouton (et tout l'écran) les passe
            if (arenaPlaying()) return arenaSkip(C);
            if (G.tcgClashEndTurn({ hold: true })) arenaReveal(C, renderSheets);
        },
        tcgEndClash: () => {
            clashIdle();
            G.tcgEndClash();
            toTop();
        },
        tcgArenaStart: () => {
            duelMode = 'arena';
            G.tcgArenaStart();
        },
        tcgArenaPick: (el, d) => G.tcgArenaPick(+d.i),
        tcgArenaNext: () => {
            clashIdle();
            if (G.tcgArenaNextMatch()) arenaEnter();
            toTop();
        },
        tcgArenaClaim: () => G.tcgArenaClaim(),
        // s'arrêter avant la fin met un terme au parcours : on le confirme
        tcgArenaStop: el => {
            if (!confirmTap('tcgArenaStop', el, 'Finir le parcours ?')) return QUIET;
            G.tcgArenaClaim();
        },
        tcgZoom: (el, d) => {
            zoomCardId = d.id || null;
            zoomTab = 'duel';
        },
        tcgZoomTo: (el, d) => {
            zoomCardId = d.id;
            slide('.tcg-tilt-wrap', +d.dir);
        },
        tcgZoomTab: (el, d) => (zoomTab = d.v),
        tcgCloseZoom: () => (zoomCardId = null),
    });

    // 1.177 : Déchirure tactile au glissé du doigt sur le sachet booster (le clic simple reste actif)
    let tearState = null;
    document.addEventListener('pointerdown', e => {
        const pack = e.target.closest && e.target.closest('.tcg-foil-pack');
        if (!pack) return;
        const r = pack.getBoundingClientRect();
        tearState = { pack, startX: e.clientX, width: Math.max(80, r.width), done: false };
    });

    const applyTilt = (card, clientX, clientY) => {
        const r = card.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
        const py = Math.max(0, Math.min(1, (clientY - r.top) / r.height));
        const ang = Math.round(105 + (px - 0.5) * 110 + (py - 0.5) * 50);
        card.style.setProperty('--rx', `${((0.5 - py) * 24).toFixed(1)}deg`);
        card.style.setProperty('--ry', `${((px - 0.5) * 26).toFixed(1)}deg`);
        card.style.setProperty('--mx', `${(px * 100).toFixed(0)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(0)}%`);
        card.style.setProperty('--ang', `${ang}deg`);
        card.classList.add('tilting');
    };

    let activeTiltCard = null;
    document.addEventListener('pointerdown', e => {
        const card = e.target.closest && e.target.closest('.tcg-tilt-wrap .tcg-card.big');
        if (!card) return;
        activeTiltCard = card;
        applyTilt(card, e.clientX, e.clientY);
    });

    // Effet 3D holographique interactif (souris + tactile) & glissé déchirure booster
    document.addEventListener('pointermove', e => {
        if (tearState && !tearState.done) {
            const dx = Math.abs(e.clientX - tearState.startX);
            const pct = Math.min(1, dx / (tearState.width * 0.42));
            tearState.pack.style.setProperty('--tear', `${Math.round(pct * 100)}%`);
            if (pct >= 1) {
                tearState.done = true;
                tearState.pack.classList.add('tearing');
                if (G.tcgTearPack()) refresh();
            }
            return;
        }
        const card = activeTiltCard || (e.target.closest && e.target.closest('.tcg-tilt-wrap .tcg-card.big'));
        if (!card) return;
        applyTilt(card, e.clientX, e.clientY);
    });

    // 1.289 : au doigt, un glissement de côté tourne la page de l'album ou passe à la carte voisine
    let swipe = null;
    document.addEventListener('pointerdown', e => {
        const zone = e.pointerType !== 'mouse' && e.isPrimary && e.target.closest && e.target.closest('.tcg-album, .tcg-zoom-stage');
        swipe = zone ? { zone, x: e.clientX, y: e.clientY, at: e.timeStamp } : null;
    });
    document.addEventListener('pointercancel', () => (swipe = null));
    document.addEventListener('pointerup', e => {
        const sw = swipe;
        swipe = null;
        if (!sw) return;
        const dx = e.clientX - sw.x;
        if (Math.abs(dx) < 48 || Math.abs(dx) < 2 * Math.abs(e.clientY - sw.y) || e.timeStamp - sw.at > 600) return;
        const btns = sw.zone.querySelectorAll('[data-dir]:not([disabled])');
        const go = [...btns].find(b => Math.sign(+b.dataset.dir) === (dx < 0 ? 1 : -1));
        if (go) go.click();
    });

    const endInteractions = () => {
        if (tearState) {
            if (!tearState.done) tearState.pack.style.setProperty('--tear', '0%');
            tearState = null;
        }
        if (activeTiltCard) {
            activeTiltCard.style.setProperty('--rx', '0deg');
            activeTiltCard.style.setProperty('--ry', '0deg');
            activeTiltCard.classList.remove('tilting');
            activeTiltCard = null;
        }
    };
    document.addEventListener('pointerup', endInteractions);
    document.addEventListener('pointercancel', endInteractions);
    document.addEventListener(
        'pointerleave',
        e => {
            const card = e.target.closest && e.target.closest('.tcg-tilt-wrap .tcg-card.big');
            if (!card) return;
            card.style.setProperty('--rx', '0deg');
            card.style.setProperty('--ry', '0deg');
            card.classList.remove('tilting');
        },
        true,
    );
}
