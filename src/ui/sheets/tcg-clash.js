// 1.193 : la carte de Clash et le parcours d'Arène. La partie elle-même est dans tcg-arene.js.
// 0 émoji Unicode : uniquement des icônes SVG du kit et décors illustrés tcg-bg.js.
import * as G from '../../systems/index.js';
import { TCG_CARD_BY_ID, TCG_FAMILIES, TCG_RARITIES } from '../../data/tcg.js';
import {
    TCG_ARENA_REWARDS,
    TCG_CLASH_DECK_SIZE,
    tcgCardClashStats,
} from '../../data/tcg-clash.js';
import { tcgCardBackdrop } from '../../art/tcg-bg.js';
import { esc } from '../dom.js';
import { art, artImg, ico } from '../icons.js';

const ti = (ref, cls = 'tcg-ico') => ico(ref, `ico ${cls}`);
const ICO_TOK = () => ti(['ui', 'tcgToken']);
const ICO_DUST = () => ti(['ui', 'tcgDust']);
const ICO_PACK = () => ti(['ui', 'tcgPack']);
const ICO_ARENA = () => ti(['ui', 'tcgArena']);

// La carte telle qu'on la tient en main : énergie, puissance, dessin, nom et pouvoir. Dans « Mon deck » et le duel classique.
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

// ==================== VUE ARÈNE DRAFT ====================
export function renderArenaView() {
    const A = G.tcgArenaStatus();

    if (!A.active) {
        const ladderHtml = TCG_ARENA_REWARDS.map(
            r => `<div class="tc2-ladder-step${r.wins === 5 ? ' top' : ''}">
                <b>${r.wins} V</b>
                <small>${r.tokens} ${ICO_TOK()}${r.goldPacks ? ' + doré' : r.packs ? ' + booster' : ''}</small>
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
