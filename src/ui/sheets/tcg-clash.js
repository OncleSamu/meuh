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

// Une carte posée : on la touche pour relire son pouvoir. « fresh » : arrivée au dernier tour.
function boardCard(cardObj, locIdx, side, i, C, info) {
    const c = TCG_CARD_BY_ID[cardObj.id];
    if (!c) return '';
    const pwr = G.tcgClashCardPower(cardObj, locIdx, side, C);
    const deltaCls = pwr > cardObj.base ? ' up' : pwr < cardObj.base ? ' dn' : '';
    const fresh = cardObj.playedTurn === lastPlayed(C) ? ` fresh${justResolved(C) ? ' pop' : ''}` : '';
    const on = info && info.side === side && info.l === locIdx && info.i === i ? ' on' : '';
    return `<button type="button" class="tc2-bcard${fresh}${on}" style="--rc:${TCG_RARITIES[c.rarity].col}" data-act="tcgClashInfo" data-side="${side}" data-l="${locIdx}" data-i="${i}" aria-label="${esc(c.name)}, ${pwr} de puissance">
        <span class="tc2-bcard-bg">${tcgCardBackdrop(c)}</span>
        <span class="tc2-bcard-art">${artImg(c.spr[0], c.spr[1])}</span>
        <span class="tc2-bcard-pwr${deltaCls}">${pwr}</span>
    </button>`;
}

// le dernier tour joué par les deux camps
const lastPlayed = C => (C.done && C.result !== 'retreat' ? C.turn : C.turn - 1);

// les cartes n'arrivent en rebondissant qu'à la fin du tour, pas à chaque toucher
let resolved = { key: '', at: 0 };
function justResolved(C) {
    const key = `${C.oppId}|${C.turn}|${!!C.done}`;
    if (resolved.key !== key) resolved = { key, at: Date.now() };
    return Date.now() - resolved.at < 400;
}

function renderStagedCard(st, stagedIdx) {
    const c = TCG_CARD_BY_ID[st.cardId];
    if (!c) return '';
    return `<button type="button" class="tc2-bcard staged" data-act="tcgClashUnstage" data-i="${stagedIdx}" aria-label="Reprendre ${esc(c.name)}">
        <span class="tc2-bcard-bg">${tcgCardBackdrop(c)}</span>
        <span class="tc2-bcard-art">${artImg(c.spr[0], c.spr[1])}</span>
        <span class="tc2-bcard-pwr">${tcgCardClashStats(c).power}</span>
        <span class="tc2-bcard-rm">×</span>
    </button>`;
}

// Ce qui s'est passé au dernier tour : les cartes adverses, puis les pouvoirs de chaque camp
function turnRecap(C) {
    const t = lastPlayed(C);
    if (t < 1) return '';
    const put = C.locs.flatMap(l => l.oCards.filter(x => x.playedTurn === t).map(x => esc(TCG_CARD_BY_ID[x.id]?.name || '')));
    const powers = who =>
        (C.lastLog || [])
            .filter(e => e.who === who)
            .map(e => `${esc(e.label)} ${esc(e.delta.replace(' ×1', ''))}`)
            .join(', ');
    const mine = powers('p');
    const theirs = powers('o');
    return `<b>${esc(C.oppName)}</b> ${put.length ? `a posé ${put.join(', ')}` : 'n’a rien posé'}${theirs ? ` (${theirs})` : ''}.${mine ? ` <b>Vous</b> : ${mine}.` : ''}`;
}

// La ligne d'aide, toujours à la même place : la carte tenue, ce qu'on vient de toucher, ou le dernier tour
function infoLine(C, sel, info) {
    if (sel) {
        const st = tcgCardClashStats(sel);
        const ok = st.energy <= C.energyLeft;
        return `<b>${esc(sel.name)}</b> · ${esc(st.ability.desc)} <em class="${ok ? '' : 'warn'}">${ok ? 'Touchez un terrain.' : `Il manque ${st.energy - C.energyLeft} énergie.`}</em>`;
    }
    if (info && info.side) {
        const x = C.locs[info.l]?.[info.side === 'p' ? 'pCards' : 'oCards'][info.i];
        const c = x && TCG_CARD_BY_ID[x.id];
        if (c) return `<b>${esc(c.name)}</b> (${G.tcgClashCardPower(x, info.l, info.side, C)}, ${tcgCardClashStats(c).power} au départ) · ${esc(tcgCardClashStats(c).ability.desc)}`;
    } else if (info) {
        const loc = C.locs[info.l];
        const def = TCG_LOCATION_BY_ID[loc.id];
        return loc.revealed && def ? `<b>${esc(def.name)}</b> · ${esc(def.desc)}` : `<b>Terrain ${info.l + 1}</b> · Sa règle se découvre au tour ${info.l + 1}. Vous pouvez déjà y poser des cartes.`;
    }
    return turnRecap(C) || 'Touchez une carte de votre main, puis un terrain. Il faut tenir deux terrains sur trois à la fin.';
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

export function renderClashArena(T, selectedHandIdx, info) {
    const C = T.clash;
    if (!C) return '';
    const board = G.tcgClashEvalBoard(C);
    const S = G.tcgClashStakes(C);
    const sign = n => (n < 0 ? `−${-n}` : `+${n}`);
    const selId = !C.done && selectedHandIdx != null ? C.pHand[selectedHandIdx] : null;
    const selCard = selId ? TCG_CARD_BY_ID[selId] : null;
    const canDrop = !!selCard && tcgCardClashStats(selCard).energy <= C.energyLeft;
    // avec les cartes posées ce tour, le plateau montre déjà le résultat prévu
    const seen = C.staged.length ? G.tcgClashPreview(C) : board;

    const locsHtml = C.locs
        .map((loc, li) => {
            const def = TCG_LOCATION_BY_ID[loc.id];
            const rev = !!loc.revealed;
            const locked = rev && def && def.kind === 'lockLast' && C.turn >= C.maxTurns;
            const win = seen.winners[li];
            const staged = C.staged.map((s, idx) => ({ ...s, idx })).filter(s => s.locIdx === li);
            const count = loc.pCards.length + staged.length;
            const droppable = canDrop && !locked && count < TCG_CLASH_MAX_SLOTS;
            const next = droppable ? G.tcgClashPreview(C, { cardId: selId, locIdx: li }).pTotals[li] : null;
            return `<div class="tc2-loc${win === 'p' ? ' lead-p' : win === 'o' ? ' lead-o' : ''}${droppable ? ' droppable' : ''}${locked && !C.done ? ' locked' : ''}" style="--loc-col:${rev && def ? def.col : '#5b5368'}">
                <div class="tc2-loc-cards opp">${loc.oCards.map((x, i) => boardCard(x, li, 'o', i, C, info)).join('')}</div>
                <span class="tc2-loc-score opp${win === 'o' ? ' win' : ''}">${seen.oTotals[li]}</span>
                <button type="button" class="tc2-loc-mid${info && !info.side && info.l === li ? ' on' : ''}" data-act="tcgClashInfo" data-l="${li}">
                    <b>${rev && def ? esc(def.name) : `Terrain ${li + 1}`}</b>
                    <small>${rev && def ? (locked && !C.done ? 'Fermé' : esc(def.short)) : `Au tour ${li + 1}`}</small>
                </button>
                <span class="tc2-loc-score plr${win === 'p' ? ' win' : ''}${staged.length || next != null ? ' plan' : ''}">${next != null ? `${seen.pTotals[li]} › ${next}` : seen.pTotals[li]}</span>
                <div class="tc2-loc-cards plr">${loc.pCards.map((x, i) => boardCard(x, li, 'p', i, C, info)).join('')}${staged.map(x => renderStagedCard(x, x.idx)).join('')}${droppable ? '<span class="tc2-slot">Poser</span>' : ''}</div>
                ${droppable ? `<button type="button" class="tc2-drop" data-act="tcgClashDrop" data-l="${li}" aria-label="Poser sur ${rev && def ? esc(def.name) : `le terrain ${li + 1}`}"></button>` : ''}
            </div>`;
        })
        .join('');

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
            : `<button type="button" class="btn green sm" data-act="tcgStartClash" data-id="${esc(C.oppId)}">${ti(['ui', 'loop'])} Revanche</button>
               <button type="button" class="btn sm" data-act="tcgEndClash">Autres adversaires</button>`;
        const recap = info ? infoLine(C, null, info) : C.result === 'retreat' ? '' : turnRecap(C);
        bottomHtml = `${recap ? `<p class="tc2-info">${recap}</p>` : ''}<div class="tcg-result ${C.result === 'retreat' ? 'draw' : C.result}">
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
            : '<div class="tc2-hand-empty">Plus de carte en main : finissez le tour.</div>';
        const pips = Array.from({ length: C.energyMax }, (_, i) => `<i class="${i < C.energyLeft ? 'on' : ''}"></i>`).join('');

        bottomHtml = `<div class="tc2-bottom">
            <p class="tc2-info" aria-live="polite">${infoLine(C, selCard, info)}</p>
            <div class="tc2-hand${C.pHand.length > 5 ? ' many' : ''}" style="--n:${Math.max(4, C.pHand.length)}">${handHtml}</div>
            <div class="tc2-turn-bar">
                <span class="tc2-energy-box"><small>Énergie <b>${C.energyLeft}/${C.energyMax}</b></small><span class="tc2-pips">${pips}</span></span>
                <button type="button" class="btn sm" data-act="tcgClashClear" ${C.staged.length ? '' : 'disabled'}>Annuler</button>
                <button type="button" class="btn green sm tc2-end-btn" data-act="tcgClashEndTurn">${C.turn >= C.maxTurns ? 'Finir la partie' : 'Finir le tour'}</button>
            </div>
        </div>`;
    }

    return `<div class="tc2-clash">
        <div class="tcg-opp-bar tc2-opp-bar">
            <span class="tcg-opp-av">${art('villager', C.oppArt)}</span>
            <div class="tcg-opp-meta">
                <b>${esc(C.oppName)}${C.arena ? ' · Arène' : ''}</b>
                <p class="tcg-bubble">${esc(C.liveQuote)}</p>
            </div>
            <div class="tc2-turn"><small>Tour</small><b>${C.turn}/${C.maxTurns}</b></div>
        </div>
        ${
            !C.done
                ? `<div class="tc2-stake-bar${C.stake >= 4 ? ' hot' : ''}">
                    <p class="tc2-stakes"><b>Mise ×${C.stake / 2}</b><span>Victoire <b class="pos">+${S.win}</b></span><span>Défaite <b class="${S.lose < 0 ? 'neg' : ''}">${S.lose ? sign(S.lose) : '0'}</b> ${ICO_TOK()}</span></p>
                    <button type="button" class="btn sm" data-act="tcgClashRetreat">Se coucher${S.fold < 0 ? ` (${sign(S.fold)})` : ''}</button>
                    <button type="button" class="btn gold sm" data-act="tcgClashSnap" ${C.pSnapped ? 'disabled' : ''}>${C.pSnapped ? 'Doublée' : 'MEUH ! ×2'}</button>
                  </div>`
                : ''
        }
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
                      ? `<button type="button" class="btn sm" data-act="tcgArenaStop">Arrêter là</button>`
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
