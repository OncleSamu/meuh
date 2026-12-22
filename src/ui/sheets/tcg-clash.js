// 1.193 : Interface MeuhCG 2.0 — Clash 3-Terrains (Snap ×2, Retraite, Combos Balatro) & Arène Draft.
// 0 émoji Unicode : uniquement des icônes SVG du kit et décors illustrés tcg-bg.js.
import * as G from '../../systems/index.js';
import { TCG_CARD_BY_ID, TCG_FAMILIES, TCG_RARITIES } from '../../data/tcg.js';
import {
    TCG_ARENA_REWARDS,
    TCG_CLASH_DECK_SIZE,
    TCG_CLASH_MAX_SLOTS,
    TCG_LOCATION_BY_ID,
    tcgCardClashStats,
} from '../../data/tcg-clash.js';
import { tcgCardBackdrop } from '../../art/tcg-bg.js';
import { esc } from '../dom.js';
import { art, artImg, ico } from '../icons.js';

const ti = (ref, cls = 'tcg-ico') => ico(ref, `ico ${cls}`);
const ICO_TOK = () => ti(['ui', 'tcgToken']);
const ICO_DUST = () => ti(['ui', 'tcgDust']);
const ICO_PACK = () => ti(['ui', 'tcgPack']);
const ICO_SNAP = () => ti(['ui', 'tcgSnap']);
const ICO_ARENA = () => ti(['ui', 'tcgArena']);

function renderMiniBoardCard(cardObj, locIdx, side, C) {
    const c = TCG_CARD_BY_ID[cardObj.id];
    if (!c) return '';
    const r = TCG_RARITIES[c.rarity];
    const pwr = G.tcgClashCardPower(cardObj, locIdx, side, C);
    const base = cardObj.base;
    const deltaCls = pwr > base ? ' up' : pwr < base ? ' dn' : '';
    return `<div class="tc2-bcard rar-${c.rarity}" style="--rc:${r.col}" title="${esc(c.name)} (${pwr} puissance)">
        <span class="tc2-bcard-bg">${tcgCardBackdrop(c)}</span>
        <span class="tc2-bcard-art">${artImg(c.spr[0], c.spr[1])}</span>
        <span class="tc2-bcard-pwr${deltaCls}">${pwr}</span>
    </div>`;
}

function renderStagedCard(st, stagedIdx) {
    const c = TCG_CARD_BY_ID[st.cardId];
    if (!c) return '';
    const r = TCG_RARITIES[c.rarity];
    const cs = tcgCardClashStats(c);
    return `<button type="button" class="tc2-bcard staged rar-${c.rarity}" style="--rc:${r.col}" data-act="tcgClashUnstage" data-i="${stagedIdx}" title="Retirer ${esc(c.name)}">
        <span class="tc2-bcard-bg">${tcgCardBackdrop(c)}</span>
        <span class="tc2-bcard-art">${artImg(c.spr[0], c.spr[1])}</span>
        <span class="tc2-bcard-pwr">${cs.power}</span>
        <span class="tc2-bcard-rm">×</span>
    </button>`;
}

// La carte telle qu'on la tient en main : énergie, puissance, dessin, nom et pouvoir. Aussi dans « Mon Deck ».
export function clashHandCard(c, { act, data, cls = '' }) {
    const st = tcgCardClashStats(c);
    const power = st.power + (G.tcgCardMastery(c.id).level >= 4 ? 1 : 0);
    return `<button type="button" class="tc2-hcard rar-${c.rarity}${cls}" data-act="${act}" ${data} style="--rc:${TCG_RARITIES[c.rarity].col};--fc:${TCG_FAMILIES[c.family].col}" title="${esc(st.ability.desc)}">
        <span class="tc2-hcard-top"><i class="tc2-energy">${st.energy}</i><i class="tc2-pwr">${power}</i></span>
        <span class="tc2-hcard-art"><span class="tc2-bcard-bg">${tcgCardBackdrop(c)}</span>${artImg(c.spr[0], c.spr[1])}</span>
        <span class="tc2-hcard-name">${esc(c.name)}</span>
        <span class="tc2-hcard-ab" style="--ac:${st.ability.col}">${esc(st.ability.short)}</span>
    </button>`;
}

export function renderClashArena(T, selectedHandIdx) {
    const C = T.clash;
    if (!C) return '';
    const board = G.tcgClashEvalBoard(C);
    const S = G.tcgClashStakes(C);
    const sign = n => (n < 0 ? `−${-n}` : `+${n}`);
    const selCardId = selectedHandIdx != null && C.pHand[selectedHandIdx] ? C.pHand[selectedHandIdx] : null;
    const selCard = selCardId ? TCG_CARD_BY_ID[selCardId] : null;
    const selStats = selCard ? tcgCardClashStats(selCard) : null;
    const canDropSelected = !C.done && selStats && selStats.energy <= C.energyLeft;

    // Barre des 3 terrains côte à côte
    const locsHtml = C.locs
        .map((loc, li) => {
            const def = TCG_LOCATION_BY_ID[loc.id];
            const rev = !!loc.revealed;
            const locked = rev && def && def.kind === 'lockLast' && C.turn >= C.maxTurns;
            const win = board.winners[li];
            const stagedHere = C.staged
                .map((s, idx) => ({ ...s, stagedIdx: idx }))
                .filter(s => s.locIdx === li);
            const full = loc.pCards.length + stagedHere.length >= TCG_CLASH_MAX_SLOTS;
            const droppable = canDropSelected && !locked && !full;

            const oCardsHtml = loc.oCards.map(x => renderMiniBoardCard(x, li, 'o', C)).join('');
            const pCardsHtml =
                loc.pCards.map(x => renderMiniBoardCard(x, li, 'p', C)).join('') +
                stagedHere.map(x => renderStagedCard(x, x.stagedIdx)).join('');

            return `<div class="tc2-loc${win === 'p' ? ' lead-p' : win === 'o' ? ' lead-o' : ''}${droppable ? ' droppable' : ''}${locked ? ' locked' : ''}" style="--loc-col:${rev && def ? def.col : '#5b5368'}">
                <div class="tc2-loc-side opp">
                    <div class="tc2-loc-cards">${oCardsHtml || '<span class="tc2-slot-dot"></span>'}</div>
                    <span class="tc2-loc-score${win === 'o' ? ' win' : ''}">${board.oTotals[li]}</span>
                </div>
                <div class="tc2-loc-mid" title="${rev && def ? esc(def.desc) : `Terrain révélé au Tour ${li + 1}`}">
                    ${
                        rev && def
                            ? `<span class="tc2-loc-ico">${ti(def.icon, 'tcg-ico xs')}</span>
                               <b class="tc2-loc-name">${esc(def.name)}</b>
                               <small class="tc2-loc-rule">${locked ? 'FERMÉ' : esc(def.short)}</small>`
                            : `<span class="tc2-loc-ico">${ti(['ui', 'sparkle'], 'tcg-ico xs')}</span>
                               <b class="tc2-loc-name">Terrain ${li + 1}</b>
                               <small class="tc2-loc-rule">Tour ${li + 1}</small>`
                    }
                </div>
                <div class="tc2-loc-side plr">
                    <span class="tc2-loc-score${win === 'p' ? ' win' : ''}">${board.pTotals[li]}</span>
                    <div class="tc2-loc-cards">${pCardsHtml || '<span class="tc2-slot-dot"></span>'}</div>
                </div>
                ${droppable ? `<button type="button" class="tc2-drop-btn" data-act="tcgClashDrop" data-l="${li}">Poser ici</button>` : ''}
            </div>`;
        })
        .join('');

    // Ruban Balatro des combos du dernier tour
    const logHtml =
        C.lastLog && C.lastLog.length
            ? `<div class="tc2-juice-bar${C.comboCount >= 2 ? ' hot' : ''}">
                ${C.comboCount >= 2 ? `<span class="tc2-combo-tag">${ti(['ui', 'sparkle'], 'tcg-ico xs')} Enchaînement ×${C.comboCount}</span>` : ''}
                ${C.lastLog
                    .map(
                        e =>
                            `<span class="tc2-juice-chip ${e.who} k-${e.kind}"><b>${esc(e.label)}</b> <em>${esc(e.delta)}</em></span>`,
                    )
                    .join('')}
            </div>`
            : '';

    // Écran de fin de Clash
    let bottomHtml = '';
    if (C.done) {
        const title =
            C.result === 'win'
                ? `${ti(['ui', 'trophy'])} Victoire${C.stake > 2 ? ` ×${C.stake / 2}` : ''} !`
                : C.result === 'retreat'
                  ? `${ICO_SNAP()} Vous vous couchez`
                  : C.result === 'draw'
                    ? `${ti(['ui', 'tcgDuel'])} Égalité parfaite !`
                    : `${ti(['ui', 'tcgDuel'])} Défaite…`;
        const summary =
            C.result === 'retreat'
                ? C.gainTokens < 0 ? `La mise était doublée : <b>${sign(C.gainTokens)} ${ICO_TOK()}</b>.` : 'Partie arrêtée, sans rien perdre.'
                : `Terrains remportés : <b>${board.pWins}</b> à <b>${board.oWins}</b> (puissance totale ${board.pSum} contre ${board.oSum})${C.gainTokens ? ` · <b>${sign(C.gainTokens)} ${ICO_TOK()}</b>` : ''}${C.leagueGain > 0 ? ` · <span class="tcg-lg-gain">+${C.leagueGain} pts Ligue${C.leagueUp ? ` (${esc(C.leagueUp)} !)` : ''}</span>` : ''}${C.firstWinPack ? ` · <b>+1 ${ICO_PACK()} 1re victoire !</b>` : ''}`;
        const masteryHtml =
            C.masteryUps && C.masteryUps.length
                ? `<div class="tc2-mastery-ups">${C.masteryUps.map(m => `<span>${ti(['ui', 'star'], 'tcg-ico xs')} Maîtrise Niv.${m.level} : <b>${esc(m.name)}</b> !</span>`).join('')}</div>`
                : '';
        const btns = C.arena
            ? `<button type="button" class="btn gold sm" data-act="tcgEndClash">${ICO_ARENA()} Retour à l’Arène</button>`
            : `<button type="button" class="btn green sm" data-act="tcgStartClash" data-id="${esc(C.oppId)}">${ti(['ui', 'loop'])} Revanche Clash</button>
               <button type="button" class="btn sm" data-act="tcgEndClash">Autres adversaires</button>`;
        bottomHtml = `<div class="tcg-result ${C.result === 'retreat' ? 'draw' : C.result}">
            <h3>${title}</h3>
            <p>${summary}</p>
            ${masteryHtml}
            <div class="tcg-stage-actions">${btns}</div>
        </div>`;
    } else {
        const handHtml = C.pHand.length
            ? C.pHand
                  .map((cid, idx) => {
                      const c = TCG_CARD_BY_ID[cid];
                      if (!c) return '';
                      const cls = `${selectedHandIdx === idx ? ' sel' : ''}${tcgCardClashStats(c).energy > C.energyLeft ? ' dim' : ''}`;
                      return clashHandCard(c, { act: 'tcgClashSelect', data: `data-i="${idx}"`, cls });
                  })
                  .join('')
            : '<div class="tc2-hand-empty">Plus de carte en main : terminez le tour.</div>';

        const selHint = selCard
            ? `<div class="tc2-sel-hint">
                  <b>${esc(selCard.name)}</b> (${selStats.energy} Énergie · ${selStats.power} Puissance) · <span>${esc(selStats.ability.desc)}</span>
                  ${canDropSelected ? '<em>Touchez un terrain vert pour poser.</em>' : '<em class="warn">Énergie insuffisante ce tour.</em>'}
               </div>`
            : `<div class="tc2-sel-hint muted">Touchez une carte de votre main puis choisissez un terrain (${C.staged.length} posée${C.staged.length > 1 ? 's' : ''} ce tour).</div>`;

        bottomHtml = `
            ${selHint}
            <div class="tc2-bottom">
            <div class="tc2-hand">${handHtml}</div>
            <div class="tc2-turn-bar">
                ${C.staged.length ? `<button type="button" class="btn sm" data-act="tcgClashClear">Annuler (${C.staged.length})</button>` : ''}
                <button type="button" class="btn gold sm tc2-end-btn" data-act="tcgClashEndTurn">${ti(['ui', 'bolt'])} ${C.turn >= C.maxTurns ? 'Finir la partie' : `Fin du tour ${C.turn}/${C.maxTurns}`}</button>
            </div>
            </div>
        `;
    }

    return `<div class="tc2-clash${C.stake >= 4 ? ' snapped' : ''}">
        <div class="tc2-topbar">
            <span class="tc2-turn-pill">Tour <b>${C.turn}/${C.maxTurns}</b></span>
            <span class="tc2-energy-pill">${ti(['ui', 'bolt'], 'tcg-ico xs')} Énergie <b>${C.energyLeft}/${C.energyMax}</b></span>
            <span class="tc2-stake-pill${C.stake >= 4 ? ' hot' : ''}">${ICO_SNAP()} Mise <b>×${C.stake / 2}</b></span>
        </div>
        <div class="tcg-opp-bar tc2-opp-bar">
            <span class="tcg-opp-av">${art('villager', C.oppArt)}</span>
            <div class="tcg-opp-meta">
                <b>${esc(C.oppName)}${C.arena ? ' · Arène' : ''}</b>
                <small>${esc(C.oppRole)} · Terrains ${board.pWins}–${board.oWins}</small>
                <p class="tcg-bubble">${esc(C.liveQuote)}</p>
            </div>
        </div>
        ${
            !C.done
                ? `<div class="tc2-poker-bar">
                    <button type="button" class="tc2-snap-btn${C.pSnapped ? ' done' : ''}" data-act="tcgClashSnap" ${C.pSnapped ? 'disabled' : ''}>
                        ${ICO_SNAP()} ${C.pSnapped ? 'Mise doublée' : 'MEUH ! Doubler'}
                    </button>
                    <button type="button" class="tc2-retreat-btn" data-act="tcgClashRetreat">Se coucher${S.fold < 0 ? ` (${sign(S.fold)})` : ''}</button>
                  </div>
                  <p class="tc2-stakes">Victoire <b>+${S.win}</b> · Défaite <b class="${S.lose < 0 ? 'neg' : ''}">${S.lose ? sign(S.lose) : '0'}</b> ${ICO_TOK()}</p>`
                : ''
        }
        ${logHtml}
        <div class="tc2-board">${locsHtml}</div>
        ${bottomHtml}
    </div>`;
}

// ==================== VUE ARÈNE DRAFT ====================
export function renderArenaView() {
    const A = G.tcgArenaStatus();

    if (!A.active) {
        const ladderHtml = TCG_ARENA_REWARDS.map(
            r => `<div class="tc2-ladder-step${r.wins === 5 ? ' top' : ''}">
                <b>${r.wins} V</b>
                <small>${r.tokens} ${ICO_TOK()}${r.goldPacks ? ' + Doré' : r.packs ? ' + Pack' : ''}</small>
            </div>`,
        ).join('');
        return `<div class="tc2-arena-hero">
            <div class="tc2-arena-head">
                <span class="tc2-arena-emblem">${ICO_ARENA()}</span>
                <div>
                    <h3>Arène</h3>
                    <p>Choisissez <b>8 cartes</b> parmi celles qu’on vous propose, puis visez <b>5 victoires</b> en Clash avant 2 défaites.</p>
                </div>
            </div>
            <div class="tc2-ladder">${ladderHtml}</div>
            <div class="tc2-arena-cta">
                <button type="button" class="btn ${A.freeReady ? 'green' : A.canStart ? 'gold' : ''} sm" data-act="tcgArenaStart" ${A.canStart ? '' : 'disabled'}>
                    ${ICO_ARENA()} ${A.freeReady ? 'Entrer · gratuit aujourd’hui' : `Entrer · ${A.cost} ${ICO_TOK()}`}
                </button>
                <small>Une entrée offerte chaque jour. Votre collection ne compte pas.</small>
            </div>
        </div>`;
    }

    if (A.phase === 'draft') {
        const pickNum = A.pickNum + 1;
        const pct = Math.round((A.pickNum / TCG_CLASH_DECK_SIZE) * 100);
        const tierHint =
            pickNum === 8
                ? 'Légendaire ou Secrète'
                : pickNum >= 6
                  ? 'Holo ou Légendaire'
                  : pickNum >= 4
                    ? 'Rare ou Holo'
                    : 'Premières cartes';
        const choicesHtml = A.choices
            .map((cid, idx) => {
                const c = TCG_CARD_BY_ID[cid];
                if (!c) return '';
                const r = TCG_RARITIES[c.rarity];
                const fam = TCG_FAMILIES[c.family];
                const st = tcgCardClashStats(c);
                const isBreak = c.rarity === 'F' || c.rarity === 'L' || c.rarity === 'S';
                return `<button type="button" class="tc2-dcard rar-${c.rarity}${isBreak ? ' is-break' : ''}" data-act="tcgArenaPick" data-i="${idx}" style="--rc:${r.col};--rbg:${r.bg};--fc:${fam.col}">
                    <span class="tc2-dcard-top">
                        <i class="tc2-energy">${st.energy}</i>
                        <i class="tcg-rar">${r.short}</i>
                        <i class="tc2-pwr">${st.power}</i>
                    </span>
                    <span class="tc2-dcard-art">
                        <span class="tc2-bcard-bg">${tcgCardBackdrop(c)}</span>
                        <span class="tc2-dcard-spr">${artImg(c.spr[0], c.spr[1])}</span>
                    </span>
                    <b class="tc2-dcard-name">${esc(c.name)}</b>
                    <span class="tc2-dcard-ab" style="--ac:${st.ability.col}"><b>${esc(st.ability.name)}</b> : ${esc(st.ability.short)}</span>
                    <span class="tc2-dcard-pick">Choisir</span>
                </button>`;
            })
            .join('');

        const pickedHtml = A.deck
            .map(cid => {
                const c = TCG_CARD_BY_ID[cid];
                if (!c) return '';
                const st = tcgCardClashStats(c);
                return `<span class="tc2-dpick-chip rar-${c.rarity}" style="--rc:${TCG_RARITIES[c.rarity].col}"><i>${st.energy}</i> ${esc(c.name)}</span>`;
            })
            .join('');

        return `<div class="tc2-arena-draft">
            <div class="tc2-draft-head">
                <b>${ICO_ARENA()} Arène · Choix ${pickNum}/${TCG_CLASH_DECK_SIZE}</b>
                <span class="tc2-draft-tier">${esc(tierHint)}</span>
            </div>
            <div class="tcg-prog"><i style="width:${pct}%"></i></div>
            <div class="tc2-draft-grid">${choicesHtml}</div>
            ${A.deck.length ? `<div class="tc2-draft-picked"><small>Deck en cours (${A.deck.length}/${TCG_CLASH_DECK_SIZE}) :</small><div>${pickedHtml}</div></div>` : ''}
        </div>`;
    }

    // Phase play ou done
    const winStars = Array.from({ length: A.maxWins }, (_, i) =>
        `<span class="tc2-ast${i < A.wins ? ' on' : ''}">${ti(['ui', 'star'], 'tcg-ico xs')}</span>`,
    ).join('');
    const livesHtml = Array.from({ length: A.maxLosses }, (_, i) => {
        const alive = i < A.maxLosses - A.losses;
        return `<span class="tc2-life${alive ? ' on' : ' off'}">${ti(['ui', 'heart'], 'tcg-ico xs')}</span>`;
    }).join('');
    const curRew = A.reward;
    const nextOpp = A.opps[Math.min(A.opps.length - 1, A.wins)] || null;
    const deckMini = A.deck
        .map(cid => {
            const c = TCG_CARD_BY_ID[cid];
            if (!c) return '';
            const st = tcgCardClashStats(c);
            return `<span class="tc2-dpick-chip rar-${c.rarity}" style="--rc:${TCG_RARITIES[c.rarity].col}"><i>${st.energy}</i> ${esc(c.name)} <b>${st.power}</b></span>`;
        })
        .join('');

    return `<div class="tc2-arena-run${A.phase === 'done' ? ' done' : ''}">
        <div class="tc2-run-head">
            <div>
                <b>${ICO_ARENA()} Parcours d’Arène en cours</b>
                <small>${A.phase === 'done' ? (A.wins >= A.maxWins ? 'Champion de l’Arène !' : 'Parcours terminé : ouvrez votre coffre') : `Match ${A.wins + 1}/${A.maxWins}`}</small>
            </div>
            <div class="tc2-run-track">
                <div class="tc2-run-stars" title="${A.wins}/${A.maxWins} victoires">${winStars}</div>
                <div class="tc2-run-lives" title="${A.maxLosses - A.losses}/${A.maxLosses} vies">${livesHtml}</div>
            </div>
        </div>
        <div class="tc2-chest-card">
            <div>
                <b>${esc(curRew.title)} (${A.wins} victoire${A.wins > 1 ? 's' : ''})</b>
                <small>+${curRew.tokens} ${ICO_TOK()} · +${curRew.dust} ${ICO_DUST()}${curRew.packs ? ` · +${curRew.packs} ${ICO_PACK()}` : ''}${curRew.goldPacks ? ` · +${curRew.goldPacks} Booster Doré` : ''}${curRew.leaguePts ? ` · +${curRew.leaguePts} pts Ligue` : ''}</small>
            </div>
            ${
                A.phase === 'done'
                    ? `<button type="button" class="btn gold sm" data-act="tcgArenaClaim">${ti(['ui', 'trophy'])} Ouvrir le coffre</button>`
                    : A.wins + A.losses > 0
                      ? `<button type="button" class="btn sm" data-act="tcgArenaClaim">Encaisser</button>`
                      : ''
            }
        </div>
        ${
            A.phase === 'play' && nextOpp
                ? `<div class="tc2-next-match">
                    <span class="tcg-opp-av">${art('villager', nextOpp.art)}</span>
                    <div class="tcg-opp-info">
                        <b>Prochain duel : ${esc(nextOpp.name)}</b>
                        <small>${esc(nextOpp.role)} · ${esc(nextOpp.diffLabel)}</small>
                    </div>
                    <button type="button" class="btn green sm" data-act="tcgArenaNext">${ti(['ui', 'tcgDuel'])} Combattre</button>
                  </div>`
                : ''
        }
        <details class="tc2-arena-deck-box">
            <summary>Voir mon deck (${A.deck.length} cartes)</summary>
            <div class="tc2-draft-picked"><div>${deckMini}</div></div>
        </details>
    </div>`;
}
