// Les casse-tête du jour, réunis dans un seul tiroir : le cadre commun (choix du jeu, tailles, règle, grille, indices, récompense).
// Chaque jeu décrit sa règle, son dessin et ses gestes dans src/ui/puzzles.
import { fmt, s } from '../../core/format.js';
import { sfx, buzz } from '../../core/bus.js';
import { PUZZLES, PUZZLE_SIZES } from '../../data/puzzles.js';
import * as G from '../../systems/index.js';
import { actions, byId } from '../dom.js';
import { COIN, ico } from '../icons.js';
import { btn, segmented } from '../kit.js';
import { defineSheet, render as renderSheets, topSheet } from '../sheets.js';
import { save, ui } from '../app.js';
import { enclosUi } from '../puzzles/enclos.js';
import { ruchesUi } from '../puzzles/ruches.js';
import { tourneeUi } from '../puzzles/tournee.js';
import { nuitUi } from '../puzzles/nuit.js';
import { irrigationUi } from '../puzzles/irrigation.js';
import { sentiersUi } from '../puzzles/sentiers.js';

const GAMES = { enclos: enclosUi, ruches: ruchesUi, tournee: tourneeUi, nuit: nuitUi, irrigation: irrigationUi, sentiers: sentiersUi };
let note = null, // { t, bad } : la dernière remarque
    press = null; // le doigt posé sur la grille

// le jeu à l'écran : le dernier choisi, sinon le premier qui a encore une grille du jour
function kindOf() {
    const open = Object.keys(PUZZLES).filter(G.puzzleOpen);
    if (!open.includes(ui.sel.puzzleKind)) ui.sel.puzzleKind = open.find(k => G.puzzleTodo(k)) || open[0] || 'enclos';
    return ui.sel.puzzleKind;
}
const kindNow = () => (topSheet() && topSheet().name === 'puzzles' ? kindOf() : null);
const sizes = () => (ui.sel.puzzle = ui.sel.puzzle || {});
const sizeOf = kind => (sizes()[kind] = sizes()[kind] || Object.keys(PUZZLE_SIZES).find(k => !G.puzzleDone(kind, k)) || 'petite');
const gain = ({ coins, xp }) => `<span class="pen-gain">${fmt(coins)} ${COIN()}</span><span class="pen-gain">${fmt(xp)} ${ico(['ui', 'star'])}</span>`;
const lineOf = (kind, size) => note || GAMES[kind].line(G.puzzleGame(kind, size), size);

defineSheet('puzzles', {
    title: 'Casse-tête',
    open() {
        note = null;
        press = null;
    },
    render() {
        const kind = kindOf(),
            game = GAMES[kind],
            size = sizeOf(kind),
            x = G.puzzleGame(kind, size),
            { p, g } = x,
            line = lineOf(kind, size),
            streak = G.puzzleStreak(kind);
        const foot = () => {
            if (p.won) {
                const w = game.won(x);
                return `<div class="card pen-win"><b>${w.t}</b><p>${w.sub}, ${p.hints ? `avec ${p.hints} indice${s(p.hints)}` : 'sans aucun indice'}.</p>${p.got ? `<p>${gain(p.got)}</p>` : ''}${streak > 1 ? `<p>${streak} jours de suite</p>` : ''}${btn('Une autre grille', { act: 'pzNext', kind: 'green', wide: true })}</div>`;
            }
            return `<div class="pen-say${line.bad ? ' bad' : ''}" id="pzsay" role="status">${line.t}</div><div class="pen-two">${btn('Tout effacer', { act: 'pzClear', disabled: game.blank(x) })}${btn('Un indice', { act: 'pzHint', kind: 'gold' })}</div><p class="card-sub center">${p.k ? 'Grille en plus, pour le plaisir.' : `Grille du jour : ${gain(G.puzzlePay(kind, size))}, un quart de moins par indice`}</p>`;
        };
        const open = Object.keys(PUZZLES).filter(G.puzzleOpen);
        return [
            [
                'game',
                open.length > 1
                    ? `<div class="pz-games">${segmented(
                          open.map(k => [k, PUZZLES[k].tab, G.puzzleTodo(k) ? PUZZLES[k].icon : ['ui', 'check']]),
                          kind,
                          'pzGame',
                      )}</div>`
                    : '',
            ],
            [
                'size',
                `<div class="inner-tabs">${segmented(
                    Object.entries(PUZZLE_SIZES).map(([id, d]) => [id, d.name, G.puzzleDone(kind, id) ? ['ui', 'check'] : null]),
                    size,
                    'pzSize',
                )}</div>`,
            ],
            ['rule', `<div class="card pen-rule">${game.rule(x)}</div>`],
            ['board', `<div class="pen-board pz-${kind}${p.won ? ' won' : ''}" style="--n:${g.N}"><div class="pen-in" id="penin">${game.board(x)}</div></div>`],
            ['foot', foot()],
        ];
    },
});

// ---------------- le doigt ----------------
function cellAt(e, N) {
    const b = byId('penin').getBoundingClientRect(),
        k = v => Math.max(0, Math.min(N - 1, Math.floor(v * N)));
    return k((e.clientY - b.top) / b.height) * N + k((e.clientX - b.left) / b.width);
}
// pendant le geste, seuls le dessin et la remarque changent : le cadre reste sous le doigt
function paint(kind, size) {
    const box = byId('penin'),
        say = byId('pzsay');
    if (box) box.innerHTML = GAMES[kind].board(G.puzzleGame(kind, size));
    if (!say) return;
    const line = lineOf(kind, size);
    say.textContent = line.t;
    say.classList.toggle('bad', !!line.bad);
}
// ce que rend un geste : { note } une remarque, { changed } la grille a bougé, { won } elle est finie, { paint } à redessiner
function take(r) {
    if (!r) return;
    if ('note' in r) note = r.note;
    if (r.changed) press.changed = true;
    if (r.won) press.won = true;
    if (r.paint) paint(press.kind, press.size);
}
function finish(changed, won) {
    if (won) {
        sfx('level');
        buzz(30);
    } else if (changed) sfx('click');
    if (changed || won) save();
    // le dessin fait pendant le geste n'est pas connu de patch() : on lui demande de reprendre la grille
    const board = byId('penin') && byId('penin').closest('[data-key]');
    if (board) board._html = null;
    renderSheets();
}

export function setupPuzzles() {
    const now = () => {
        const kind = kindNow();
        return kind && { kind, size: sizeOf(kind) };
    };
    actions({
        pzGame: (el, d) => {
            ui.sel.puzzleKind = d.v;
            note = null;
        },
        pzSize: (el, d) => {
            const n = now();
            if (!n) return;
            sizes()[n.kind] = d.v;
            note = null;
        },
        pzClear: () => {
            const n = now();
            if (!n) return;
            G.clearPuzzle(n.kind, n.size);
            note = null;
            save();
        },
        pzHint: el => {
            const n = now(),
                r = n && GAMES[n.kind].hint(n.size, el);
            if (!r) return;
            note = r.note;
            finish(true, r.won);
        },
        pzNext: () => {
            const n = now();
            if (!n) return;
            G.nextPuzzle(n.kind, n.size);
            note = null;
            save();
        },
    });
    document.addEventListener('pointerdown', e => {
        const n = now();
        if (press || !n || !e.isPrimary || !e.target.closest || !e.target.closest('.pen-board')) return;
        const { p, g } = G.puzzleGame(n.kind, n.size);
        if (p.won) return;
        const c = cellAt(e, g.N);
        press = { ...n, from: c, at: c, moved: false, changed: false, won: false };
        note = null;
        take(GAMES[n.kind].down(press));
    });
    document.addEventListener('pointermove', e => {
        if (!press || !e.isPrimary || press.won || kindNow() !== press.kind || !byId('penin')) return;
        const c = cellAt(e, G.puzzleGame(press.kind, press.size).g.N);
        if (c === press.at) return;
        const last = press.at;
        press.at = c;
        take(GAMES[press.kind].move(press, last));
        press.moved = true;
    });
    const end = (e, ok) => {
        if (!press || !e.isPrimary) return;
        if (ok && !press.won && kindNow() === press.kind && byId('penin')) take(GAMES[press.kind].up(press));
        const { changed, won } = press;
        press = null;
        finish(changed, won);
    };
    document.addEventListener('pointerup', e => end(e, true));
    document.addEventListener('pointercancel', e => end(e, false));
}
