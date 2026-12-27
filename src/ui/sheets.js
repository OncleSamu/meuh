// Les fenêtres du bas (« tiroirs ») : une pile, un seul dessin, fermeture par la croix, le fond,
// Échap, un glissement vers le bas ou le bouton retour du téléphone.
import { setView } from '../core/view.js';
import { emit } from '../core/bus.js';
import { byId, patch, blocks } from './dom.js';
import { ico } from './icons.js';

const SHEETS = {};
const stack = []; // [{ name, opts, el }]
export const defineSheet = (name, def) => (SHEETS[name] = def);
export const topSheet = () => stack[stack.length - 1] || null;
export const anySheet = () => stack.length > 0;

export function openSheet(name, opts = {}) {
    const def = SHEETS[name];
    if (!def) return console.warn('tiroir inconnu', name);
    // déjà ouvert : on le remonte avec ses nouvelles options
    const old = stack.findIndex(s => s.name === name);
    if (old >= 0) {
        const [s] = stack.splice(old, 1);
        s.opts = opts;
        stack.push(s);
        byId('sheets').appendChild(s.el);
        render();
        return;
    }
    // le menu est un carrefour : la fenêtre choisie le remplace au lieu de s'empiler dessus
    const top = topSheet();
    let replace = false;
    if (top && SHEETS[top.name].hub) {
        stack.pop();
        if (top.off) top.off();
        top.el.remove();
        replace = true;
    }
    const el = document.createElement('div');
    el.className = `sheet-wrap ${def.cls || ''}`;
    el.innerHTML = `<div class="sheet-back" data-act="sheetClose"></div>
        <div class="sheet" role="dialog" aria-modal="true">
            <div class="sheet-grip"><i></i></div>
            <div class="sheet-head"><div class="sheet-title"></div><button class="icon-btn close" data-act="sheetClose" aria-label="Fermer">${ico(['ui', 'cross'])}</button></div>
            <div class="sheet-body"></div>
            <div class="sheet-foot"></div>
        </div>`;
    byId('sheets').appendChild(el);
    el._t = performance.now();
    const off = grip(el);
    stack.push({ name, opts, el, off });
    if (def.open) def.open(opts);
    syncHistory();
    if (replace) el.classList.add('in', 'swap');
    render();
    if (!replace) slideIn(el);
    emit('sfx', 'click');
}

// 1.233 : le tiroir monte une fois prêt. Il partait avant que ses dessins soient chargés et avant d'avoir été affiché
// une première fois sous l'écran : sur téléphone, il pouvait apparaître, disparaître, puis monter.
const READY_MAX = 150;
function slideIn(el) {
    const waiting = [...el.querySelectorAll('img')].filter(i => !i.complete).map(i => i.decode().catch(() => {}));
    const go = () =>
        requestAnimationFrame(() =>
            requestAnimationFrame(() => {
                if (!el.classList.contains('out')) el.classList.add('in');
            }),
        );
    if (!waiting.length) return go();
    Promise.race([Promise.all(waiting), new Promise(r => setTimeout(r, READY_MAX))]).then(go);
}

function dismissSheetEntry(s) {
    const def = SHEETS[s.name];
    if (def && def.close) def.close(s.opts);
    if (s.off) s.off();
    s.el.classList.remove('in');
    s.el.classList.add('out');
    setTimeout(() => s.el.remove(), 260);
    syncFlags();
    emit('sheetClosed', s.name);
}

export function closeSheet(name) {
    const k = name ? stack.findIndex(s => s.name === name) : stack.length - 1;
    if (k < 0) return;
    const [s] = stack.splice(k, 1);
    dismissSheetEntry(s);
    if (stack.length) render();
    syncHistory();
}

// ---------------- le bouton retour du téléphone ----------------
// Une page d'historique par tiroir ouvert. history.go() répond plus tard : on compte nos pages au lieu de lire history.state,
// et on attend sa réponse avant tout autre mouvement (1.219 : « Y aller » pouvait reculer une fois de trop et quitter le jeu).
let depth = 0, // nos pages en place
    moving = false;
function syncHistory() {
    if (moving) return;
    while (depth < stack.length) history.pushState({ sheet: ++depth }, '');
    if (depth > stack.length) {
        moving = true;
        history.go(stack.length - depth);
    }
}

export const closeAll = () => {
    while (stack.length) closeSheet();
};

function syncFlags() {
    setView({ modal: stack.length > 0 });
    document.body.classList.toggle('has-sheet', stack.length > 0);
    stack.forEach((s, k) => s.el.classList.toggle('under', k < stack.length - 1));
}

// 1.160 : ne redessine que le tiroir visible du dessus (et ignore les tiroirs statiques lors du tick d'arrière-plan)
export function render(opts) {
    syncFlags();
    const s = topSheet();
    if (!s) return;
    const def = SHEETS[s.name];
    if (opts && opts.fromTick && def.static) return;
    patch(s.el.querySelector('.sheet-title'), typeof def.title === 'function' ? def.title(s.opts) : def.title || '');
    const body = s.el.querySelector('.sheet-body');
    const content = def.render(s.opts, s);
    if (Array.isArray(content)) blocks(body, content, def.keepImg);
    else patch(body, content, def.keepImg);
    centerMarked(body);
    patch(s.el.querySelector('.sheet-foot'), def.foot ? def.foot(s.opts) : '', def.keepImg);
    s.el.querySelector('.sheet-foot').hidden = !def.foot;
}

// un élément marqué data-center est ramené au milieu de sa bande défilante (une fois par dessin)
function centerMarked(root) {
    root.querySelectorAll('[data-center]:not([data-centered])').forEach(c => {
        c.dataset.centered = '1';
        const p = c.parentElement;
        p.scrollLeft = c.offsetLeft - p.offsetLeft - (p.clientWidth - c.offsetWidth) / 2;
    });
}

export const sheetOpts = name => {
    const s = stack.find(x => x.name === name);
    return s ? s.opts : null;
};

// glisser la poignée vers le bas pour fermer
function grip(wrap) {
    const sheet = wrap.querySelector('.sheet'),
        handle = wrap.querySelector('.sheet-grip'),
        head = wrap.querySelector('.sheet-head');
    let y0 = null,
        dy = 0;
    const down = e => {
        y0 = e.clientY;
        dy = 0;
        sheet.style.transition = 'none';
    };
    const move = e => {
        if (y0 === null) return;
        dy = Math.max(0, e.clientY - y0);
        sheet.style.transform = `translateY(${dy}px)`;
    };
    const up = () => {
        if (y0 === null) return;
        y0 = null;
        sheet.style.transition = '';
        sheet.style.transform = '';
        if (dy > 90) closeSheet(stack.find(s => s.el === wrap)?.name);
    };
    [handle, head].forEach(h => h.addEventListener('pointerdown', down));
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
    };
}

export function setupSheets() {
    // le bouton retour du téléphone ferme le tiroir du dessus
    // après un rechargement, la page en cours redevient la base
    if (history.state && history.state.sheet) history.replaceState(null, '');
    window.addEventListener('popstate', e => {
        depth = (e.state && e.state.sheet) || 0;
        if (moving) {
            moving = false;
            return syncHistory();
        }
        while (stack.length > depth) dismissSheetEntry(stack.pop());
        if (stack.length) render();
        syncHistory();
    });
}
