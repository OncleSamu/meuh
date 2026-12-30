// 1.288 : l'arène du Clash. La partie prend tout l'écran : les trois terrains au milieu de la piste, la main en éventail,
// la cloche pour doubler la mise. À la fin du tour, les cartes se retournent une à une et les scores suivent.
import * as G from '../../systems/index.js';
import { sfx } from '../../core/bus.js';
import { TCG_CARD_BY_ID, TCG_FAMILIES, TCG_RARITIES } from '../../data/tcg.js';
import { TCG_CLASH_MAX_SLOTS, TCG_LOCATION_BY_ID, TCG_MONTHS, tcgCardClashStats } from '../../data/tcg-clash.js';
import { arenaBell, arenaCurtain, arenaHall, arenaPlace } from '../../art/tcg-arene.js';
import { tcgCardBackdrop } from '../../art/tcg-bg.js';
import { $, $$, byId, esc, run } from '../dom.js';
import { confetti, reduceMotion } from '../fx.js';
import { art, artImg, ico } from '../icons.js';

const ti = (ref, cls = 'tcg-ico') => ico(ref, `ico ${cls}`);
const ICO_TOK = () => ti(['ui', 'tcgToken']);
const sign = n => (n < 0 ? `−${-n}` : `+${n}`);
const energyOf = id => tcgCardClashStats(TCG_CARD_BY_ID[id]).energy;

// ---------------- LES RÉVÉLATIONS ----------------
const STEP_MS = 560; // une carte qui se retourne
const POWER_MS = 420; // de plus quand son pouvoir joue
let play = null; // { k, timer, redraw } : la carte en train de se retourner
let entered = { turn: 0, at: 0 }; // l'annonce du tour, juste après
const showing = C => (play && C.show ? C.show.steps[play.k] : null);

export const arenaPlaying = () => !!play;
export function arenaEnter(turn = 1) {
    entered = { turn, at: Date.now() };
}
export function arenaStop() {
    if (!play) return;
    clearTimeout(play.timer);
    play = null;
    G.tcgClashCue();
}
function finish(C) {
    const { redraw } = play;
    arenaStop();
    if (!C.done) arenaEnter(C.turn);
    else if (C.result === 'win') confetti();
    redraw();
}
export function arenaSkip(C) {
    if (play) finish(C);
}
export function arenaReveal(C, redraw) {
    arenaStopQuiet();
    if (reduceMotion() || !C.show || C.show.steps.length < 2) {
        G.tcgClashCue();
        if (!C.done) arenaEnter(C.turn);
        return;
    }
    play = { k: 0, redraw, timer: 0 };
    const next = () => {
        if (!play) return;
        if (play.k >= C.show.steps.length - 1) return finish(C);
        play.k++;
        sfx('tcgFlip');
        redraw();
        play.timer = setTimeout(next, STEP_MS + (C.show.steps[play.k].fx.length ? POWER_MS : 0));
    };
    play.timer = setTimeout(next, 420);
}
const arenaStopQuiet = () => {
    if (play) clearTimeout(play.timer);
    play = null;
};

// le dernier tour joué par les deux camps
const lastPlayed = C => (C.done && C.result !== 'retreat' ? C.turn : C.turn - 1);

// ---------------- LES CARTES ----------------
const face = c => `<span class="ar-pic">${tcgCardBackdrop(c)}<span class="ar-spr">${artImg(c.spr[0], c.spr[1])}</span></span>`;

// Une carte posée : on la touche pour relire son pouvoir
function boardCard(x, li, side, i, C, info) {
    const c = TCG_CARD_BY_ID[x.id];
    if (!c) return '';
    const step = showing(C);
    const seen = step ? step.pw[side][li][i] : G.tcgClashCardPower(x, li, side, C);
    const turned = step && step.side === side && step.l === li && x.id === step.turned && !x.tok;
    const cls = `${turned ? ' flip' : ''}${!step && x.playedTurn === lastPlayed(C) ? ' fresh' : ''}${info && info.side === side && info.l === li && info.i === i ? ' on' : ''}`;
    return `<button type="button" class="ar-bcard${cls}" style="--rc:${TCG_RARITIES[c.rarity].col}" data-act="tcgClashInfo" data-side="${side}" data-l="${li}" data-i="${i}" aria-label="${esc(c.name)}, ${seen} de puissance">${face(c)}<b class="ar-pw${seen > x.base ? ' up' : seen < x.base ? ' dn' : ''}">${seen}</b></button>`;
}

// Pendant les révélations, le terrain montre ses cartes de l'instant, et de dos celles qui ne sont pas encore retournées
function laneCards(C, li, side, info) {
    const step = showing(C);
    const now = C.locs[li][side === 'p' ? 'pCards' : 'oCards'];
    if (!step) return now.map((x, i) => boardCard(x, li, side, i, C, info));
    const at = step.at[side][li];
    const backs = Math.max(0, now.length - at.length);
    return [...at.map((x, i) => boardCard(x, li, side, i, C, info)), ...Array.from({ length: backs }, () => `<span class="ar-bcard back">${ti(['ui', 'meuhcg'])}</span>`)];
}

function stagedCard(st) {
    const c = TCG_CARD_BY_ID[st.cardId];
    if (!c) return '';
    return `<button type="button" class="ar-bcard staged" data-act="tcgClashUnstage" data-i="${st.idx}" style="--rc:${TCG_RARITIES[c.rarity].col}" aria-label="Reprendre ${esc(c.name)}">${face(c)}<b class="ar-pw">${tcgCardClashStats(c).power}</b></button>`;
}

function handCard(cid, idx, n, C, sel) {
    const c = TCG_CARD_BY_ID[cid];
    if (!c) return '';
    const st = tcgCardClashStats(c);
    const power = st.power + (G.tcgCardMastery(c.id).level >= 4 ? 1 : 0);
    const off = idx - (n - 1) / 2;
    return `<button type="button" class="ar-card${sel === idx ? ' sel' : ''}${st.energy > C.energyLeft ? ' dim' : ''}" data-act="tcgClashSelect" data-i="${idx}" title="${esc(st.ability.desc)}" style="--rc:${TCG_RARITIES[c.rarity].col};--fc:${TCG_FAMILIES[c.family].col};--ac:${st.ability.col};--r:${(off * (n > 4 ? 2.6 : 2.2)).toFixed(1)}deg;--y:${(off * off * (n > 4 ? 0.7 : 1.8)).toFixed(1)}px">
        ${face(c)}<i class="ar-cost">${st.energy}</i><i class="ar-pw">${power}</i>
        <b class="ar-name">${esc(c.name)}</b><span class="ar-ab">${esc(st.ability.short)}</span>
    </button>`;
}

// ---------------- LES MOTS ----------------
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
    if (info && info.side === 'opp') return `<b>${esc(C.oppName)}</b> · ${esc(C.liveQuote)}`;
    if (info && info.side) {
        const x = C.locs[info.l]?.[info.side === 'p' ? 'pCards' : 'oCards'][info.i];
        const c = x && TCG_CARD_BY_ID[x.id];
        if (c) return `<b>${esc(c.name)}</b> (${G.tcgClashCardPower(x, info.l, info.side, C)}, ${x.base} au départ) · ${x.tok ? 'Posée par une autre carte, sans pouvoir.' : esc(tcgCardClashStats(c).ability.desc)}`;
    } else if (info) {
        const loc = C.locs[info.l];
        const def = TCG_LOCATION_BY_ID[loc.id];
        return loc.revealed && def ? `<b>${esc(def.name)}</b> · ${G.tcgClashLocRule(loc) ? esc(def.desc) : 'Le Capybara Nénuphar a endormi sa règle.'}` : `<b>Terrain ${info.l + 1}</b> · Sa règle se découvre au tour ${info.l + 1}. Vous pouvez déjà y poser des cartes.`;
    }
    const month = TCG_MONTHS[C.month];
    return turnRecap(C) || `Touchez une carte puis un terrain, ou glissez-la dessus. Il faut tenir deux terrains sur trois à la fin.${month ? ` <b>Règle du mois.</b> ${esc(month.desc)}` : ''}`;
}

// ---------------- L'ÉCRAN ----------------
function lane(C, li, ctx) {
    const { info, selId, canDrop, step } = ctx;
    const loc = C.locs[li];
    const def = TCG_LOCATION_BY_ID[loc.id];
    // pendant les révélations, le terrain qui s'ouvre au tour suivant reste caché
    const rev = !!loc.revealed && !!def && !(step && li + 1 > C.show.turn);
    const asleep = rev && !step && !G.tcgClashLocRule(loc);
    const locked = rev && !asleep && def.kind === 'lockLast' && C.turn >= C.maxTurns && !C.done && !step;
    const seen = ctx.seen;
    const win = seen.winners[li];
    const staged = C.staged.map((s, idx) => ({ ...s, idx })).filter(s => s.locIdx === li);
    const count = loc.pCards.length + staged.length;
    const free = !C.done && !step && !locked && count < TCG_CLASH_MAX_SLOTS;
    const droppable = canDrop && free;
    const next = droppable ? G.tcgClashPreview(C, { cardId: selId, locIdx: li }).pTotals[li] : null;
    const name = rev ? def.name : `Terrain ${li + 1}`;
    const cards = [...laneCards(C, li, 'p', info), ...staged.map(stagedCard)];
    const slots = list => Array.from({ length: TCG_CLASH_MAX_SLOTS }, (_, i) => list[i] || '<span class="ar-slot"></span>').join('');
    const opening = rev && entered.turn === li + 1 && li > 0 && Date.now() - entered.at < 900;
    return `<div class="ar-lane${win === 'p' ? ' lead-p' : win === 'o' ? ' lead-o' : ''}${droppable ? ' droppable' : ''}${locked ? ' locked' : ''}" data-lane="${li}"${free ? ' data-free="1"' : ''} style="--lc:${rev ? def.col : '#7d2f3f'}">
        <div class="ar-side opp">${slots(laneCards(C, li, 'o', info))}</div>
        <button type="button" class="ar-loc${info && !info.side && info.l === li ? ' on' : ''}${opening ? ' opening' : ''}" data-act="tcgClashInfo" data-l="${li}">
            <span class="ar-place">${rev ? arenaPlace(def.id) : arenaCurtain()}${rev && def.fam ? artImg(def.icon[0], def.icon[1]) : ''}</span>
            <span class="ar-plate"><b>${esc(name)}</b><small>${rev ? (locked ? 'Fermé' : asleep ? 'Endormi' : esc(def.short)) : `S’ouvre au tour ${li + 1}`}</small></span>
        </button>
        <span class="ar-score opp${win === 'o' ? ' win' : ''}">${seen.oTotals[li]}</span>
        <span class="ar-score plr${win === 'p' ? ' win' : ''}${staged.length || next != null ? ' plan' : ''}">${next != null ? `${seen.pTotals[li]} › ${next}` : seen.pTotals[li]}</span>
        <div class="ar-side plr">${slots(cards)}</div>
        ${step && step.l === li && step.fx.length ? `<span class="ar-pop ${step.side}">${step.fx.map(esc).join('<br>')}</span>` : ''}
        ${droppable ? `<button type="button" class="ar-drop" data-act="tcgClashDrop" data-l="${li}" aria-label="Poser sur ${esc(name)}"></button>` : ''}
    </div>`;
}

function resultPanel(C, info) {
    const board = G.tcgClashEvalBoard(C);
    const title = C.folded ? `${esc(C.oppName)} se couche` : C.result === 'win' ? `Victoire${C.stake > 2 ? ` ×${C.stake / 2}` : ''} !` : C.result === 'retreat' ? 'Vous vous couchez' : C.result === 'draw' ? 'Égalité' : 'Défaite';
    const chips = [
        C.gainTokens ? `<span class="${C.gainTokens < 0 ? 'neg' : ''}">${sign(C.gainTokens)} ${ICO_TOK()}</span>` : '',
        C.leagueGain > 0 ? `<span>+${C.leagueGain} pts Ligue${C.leagueUp ? ` · ${esc(C.leagueUp)}` : ''}</span>` : '',
        C.firstWinPack ? `<span>+1 ${ti(['ui', 'tcgPack'])} 1re victoire</span>` : '',
        ...(C.masteryUps || []).map(m => `<span>${ti(['ui', 'star'])} Maîtrise ${m.level} : ${esc(m.name)}</span>`),
    ].join('');
    const line = info
        ? infoLine(C, null, info)
        : C.result === 'retreat'
          ? C.gainTokens < 0
              ? 'La mise était doublée : une part est perdue.'
              : 'Partie arrêtée, sans rien perdre.'
          : C.folded
            ? 'Victoire ! Votre mise doublée a fait peur : elle revient à son niveau d’avant.'
            : `Terrains : <b>${board.pWins}</b> à <b>${board.oWins}</b> · Puissance totale : <b>${board.pSum}</b> contre <b>${board.oSum}</b>`;
    const btns = C.arena
        ? `<button type="button" class="btn gold" data-act="tcgEndClash">Retour à l’Arène</button>`
        : `<button type="button" class="btn" data-act="tcgEndClash">Autres adversaires</button><button type="button" class="btn green" data-act="tcgStartClash" data-id="${esc(C.oppId)}">Revanche</button>`;
    return `<div class="ar-end ${C.result}"><h3>${title}</h3><p>${line}</p>${chips ? `<div class="ar-gains">${chips}</div>` : ''}<div class="ar-end-btns">${btns}</div></div>`;
}

// une animation reprend où elle en était si l'écran est redessiné pendant qu'elle joue
const since = at => `style="animation-delay:-${Math.min(9999, Date.now() - at)}ms"`;

export function renderClashArena(T, handSel, info) {
    const C = T.clash;
    if (!C) return '';
    const step = showing(C);
    const over = C.done && !step;
    const S = G.tcgClashStakes(step ? { ...C, stake: C.show.stake } : C); // l'adversaire ne double qu'après les révélations
    const mult = (step ? C.show.stake : C.stake) / 2;
    const turn = step ? C.show.turn : C.turn;
    const selId = !C.done && !step && handSel != null ? C.pHand[handSel] : null;
    const selCard = selId ? TCG_CARD_BY_ID[selId] : null;
    // avec les cartes posées ce tour, le plateau montre déjà le résultat prévu
    const seen = step || (C.staged.length ? G.tcgClashPreview(C) : G.tcgClashEvalBoard(C));
    const ctx = { info: step ? null : info, selId, canDrop: !!selCard && energyOf(selId) <= C.energyLeft, step, seen };
    const lanes = C.locs.map((_, li) => lane(C, li, ctx)).join('');

    let bottom;
    if (over) bottom = resultPanel(C, info);
    else {
        // la carte piochée pour le tour suivant n'arrive qu'après les révélations
        const hand = step && C.show.drew ? C.pHand.slice(0, -C.show.drew) : C.pHand;
        const n = hand.length;
        const pips = Array.from({ length: C.energyMax }, (_, i) => `<i class="${!step && i < C.energyLeft ? 'on' : ''}"></i>`).join('');
        bottom = `<p class="ar-info" aria-live="polite"><span>${step ? 'Les cartes se retournent. Touchez l’écran pour passer.' : infoLine(C, selCard, info)}</span></p>
        <div class="ar-hand${n > 4 ? ' many' : ''}${n > 5 ? ' full' : ''}" style="--n:${Math.max(4, n)}">${n ? hand.map((id, i) => handCard(id, i, n, C, step ? null : handSel)).join('') : '<p class="ar-empty">Plus de carte en main.</p>'}</div>
        <div class="ar-bar">
            <button type="button" class="btn sm" data-act="tcgClashRetreat"><span>Se coucher${S.fold < 0 && !step ? `<small>${sign(S.fold)} jetons</small>` : ''}</span></button>
            <span class="ar-energy" aria-label="Énergie : ${C.energyLeft} sur ${C.energyMax}"><b>${step ? 0 : C.energyLeft}</b><span class="ar-pips">${pips}</span></span>
            <button type="button" class="btn sm ar-undo" data-act="tcgClashClear" aria-label="Reprendre les cartes posées" title="Reprendre les cartes posées"${C.staged.length ? '' : ' disabled'}>${ti(['ui', 'loop'])}</button>
            <button type="button" class="btn green ar-go" data-act="tcgClashEndTurn"><span>${step ? 'Passer' : C.turn >= C.maxTurns ? 'Finir la partie' : 'Finir le tour'}</span></button>
        </div>`;
    }

    const newLoc = C.locs[turn - 1];
    const newDef = newLoc && newLoc.revealed && TCG_LOCATION_BY_ID[newLoc.id];
    const announce = !C.done && !step && Date.now() - entered.at < 1500;
    const bubble = !step && !C.done && Date.now() - entered.at < 5200;
    return `<div class="ar${over ? ' over' : ''}">
        <div class="ar-hall">${arenaHall()}</div>
        <div class="ar-top">
            <button type="button" class="ar-opp" data-act="tcgClashInfo" data-side="opp" data-l="0" aria-label="Relire ce que dit ${esc(C.oppName)}">
                <span class="tcg-opp-av">${art('villager', C.oppArt)}</span>
                <span class="ar-who"><b>${esc(C.oppName)}</b><small>${C.arena ? 'Parcours d’Arène' : `Tour ${turn}/${C.maxTurns}`}</small></span>
            </button>
            <button type="button" class="ar-bell${mult > 1 ? ' hot' : ''}" data-act="tcgClashSnap" ${C.pSnapped || C.done ? 'disabled' : ''} aria-label="Doubler la mise, actuellement ×${mult}">
                ${arenaBell()}<b>×${mult}</b><small>${over ? 'Mise' : C.pSnapped ? 'Doublée' : 'MEUH !'}</small>
            </button>
            ${over ? '' : `<p class="ar-stakes"><span>Victoire <b>+${S.win}</b></span><span>Défaite <b class="${S.lose < 0 ? 'neg' : ''}">${S.lose ? sign(S.lose) : '0'}</b></span></p>`}
        </div>
        ${bubble ? `<p class="ar-bubble" ${since(entered.at)}>${esc(C.liveQuote)}</p>` : ''}
        <div class="ar-board">${lanes}</div>
        <div class="ar-bottom">${bottom}</div>
        ${announce ? `<div class="ar-banner" ${since(entered.at)}><b>${turn >= C.maxTurns ? 'Dernier tour' : `Tour ${turn}`}</b>${newDef ? `<small>${esc(newDef.name)} : ${esc(newDef.short)}</small>` : ''}</div>` : ''}
        ${step ? '<button type="button" class="ar-skip" data-act="tcgClashEndTurn" aria-label="Passer les révélations"></button>' : ''}
    </div>`;
}

// ---------------- GLISSER UNE CARTE SUR UN TERRAIN ----------------
// L'écran n'est redessiné qu'au lâcher : sur téléphone, le doigt perdrait la carte si elle était remplacée en route.
export function setupArenaDrag() {
    let d = null;
    let swallow = 0;
    const laneAt = (x, y) => {
        const el = document.elementFromPoint(x, y);
        const l = el && el.closest('.ar-lane');
        return l && l.classList.contains('droppable') ? l : null;
    };
    const stop = () => {
        if (!d) return;
        if (d.ghost) {
            d.ghost.remove();
            d.el.classList.remove('held');
            $$('.ar-lane.drag').forEach(l => l.classList.remove('drag', 'droppable', 'over'));
        }
        d = null;
    };
    const lift = () => {
        const box = d.el.getBoundingClientRect();
        d.w = d.el.offsetWidth;
        d.h = d.el.offsetHeight;
        d.ghost = d.el.cloneNode(true);
        d.ghost.removeAttribute('data-act');
        d.ghost.classList.remove('sel');
        d.ghost.classList.add('ghost');
        d.ghost.style.width = `${d.w}px`;
        d.ghost.style.height = `${d.h}px`;
        d.dy = Math.min(d.h * 0.75, Math.max(d.h * 0.4, d.y - box.top));
        byId('fx').appendChild(d.ghost);
        d.el.classList.add('held');
        if (!d.el.classList.contains('dim')) $$('.ar-lane[data-free]').forEach(l => l.classList.add('drag', 'droppable'));
        $$('.ar-lane.droppable:not(.drag)').forEach(l => l.classList.add('drag'));
    };
    document.addEventListener('pointerdown', e => {
        stop();
        const el = e.target.closest?.('.ar-card[data-i]');
        if (!el || (e.pointerType === 'mouse' && e.button !== 0) || $('.ar-skip')) return;
        d = { el, id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    document.addEventListener('pointermove', e => {
        if (!d || e.pointerId !== d.id) return;
        if (!d.ghost) {
            if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10) return;
            lift();
        }
        d.ghost.style.transform = `translate(${e.clientX - d.w / 2}px, ${e.clientY - d.dy}px) scale(1.06)`;
        const over = laneAt(e.clientX, e.clientY);
        if (over !== d.over) {
            if (d.over) d.over.classList.remove('over');
            if (over) over.classList.add('over');
            d.over = over;
        }
    });
    document.addEventListener('pointerup', e => {
        if (!d || e.pointerId !== d.id) return;
        const { ghost, el, over } = d;
        const i = +el.dataset.i;
        stop();
        if (!ghost) return;
        swallow = Date.now() + 80;
        if (over) run('tcgClashPut', el, { i, l: +over.dataset.lane });
    });
    document.addEventListener('pointercancel', stop);
    // le « clic » qui suit un glissé ne doit pas choisir la carte
    document.addEventListener(
        'click',
        e => {
            if (swallow > Date.now()) {
                e.stopPropagation();
                e.preventDefault();
            }
            swallow = 0;
        },
        true,
    );
}
