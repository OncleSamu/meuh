import { catalog, dishes } from './catalog.js';
import { createService, tick, startDish, addIngredient, plate, serve, discard, cancelJob, stars } from './engine.js';
import { kitchenScene, kitchenCss } from './scene.js';
import { ITEMS } from '../data/items.js';
import { recipeUnlocked } from '../systems/workshop.js';
import { defineView, currentPath, refresh } from '../ui/app.js';
import { actions, patch, esc, byId } from '../ui/dom.js';
import { ico } from '../ui/icons.js';
import { view } from '../core/view.js';
import { on, sfx } from '../core/bus.js';

const categories = ['Entrées', 'Plats', 'Desserts', 'Boissons'];
const modes = { calm: 'Détente', normal: 'Classique', rush: 'Coup de feu' };
const key = 'meuhRestaurantLab';
let selectedObject = null, focus = null, message = '', drag = null;
let menu = [], service = null, category = 'Plats', page = 0, query = '', difficulty = 'normal', length = 12, paused = false, best = 0;
const button = (act, label, data = '', disabled = false, cls = '') => '<button class="btn rest-btn ' + cls + '" data-act="rest' + act + '" ' + data + (disabled ? ' disabled' : '') + '>' + label + '</button>';
const attr = (key, value) => 'data-' + key + '="' + esc(value) + '"';
const icon = id => ico(['item', id]);
const name = id => esc(ITEMS[id].name);
const available = () => menu.filter(id => dishes[id] && recipeUnlocked(id));
function persist() {
    try { localStorage.setItem(key, JSON.stringify({ menu, difficulty, length, best })); } catch { /* stockage indisponible */ }
}
function restore() {
    try {
        const x = JSON.parse(localStorage.getItem(key) || '{}');
        menu = Array.isArray(x.menu) ? [...new Set(x.menu.filter(id => Object.hasOwn(dishes, id)))].slice(0, 6) : [];
        difficulty = Object.hasOwn(modes, x.difficulty) ? x.difficulty : 'normal';
        length = [6, 12, 20].includes(x.length) ? x.length : 12;
        best = Number.isFinite(x.best) ? Math.max(0, x.best) : 0;
    } catch { /* carte invalide */ }
}
const filtered = () => catalog.filter(d => (query ? d.name.toLocaleLowerCase('fr').includes(query.toLocaleLowerCase('fr')) : d.category === category) && recipeUnlocked(d.id)).sort((a,b) => a.name.localeCompare(b.name, 'fr'));
function render(el) {
    const s = service;
    if (!s) {
        const list = filtered(), selected = available();
        page = Math.min(page, Math.max(0, Math.ceil(list.length / 16) - 1));
        patch(el, '<div class="rest-wrap"><header class="rest-head">' + ico(['machine','kitchen']) + '<div><h2>La Table des Terroirs</h2><small>Restaurant expérimental · Entraînement gratuit</small></div></header><section class="rest-card"><h3>Ma carte (' + selected.length + '/6)</h3><div class="rest-grid">' +
            (selected.map(id => button('Toggle', icon(id) + name(id) + '<small>Retirer</small>', attr('id', id))).join('') || '<p>Choisissez au moins une recette.</p>') + '</div><h3>Choisir le service</h3><div class="rest-options">' +
            Object.entries(modes).map(([id, label]) => button('Mode', label, attr('mode', id), false, id === difficulty ? 'rest-selected' : '')).join('') + '</div><div class="rest-options">' +
            [6,12,20].map(n => button('Length', n + ' clients', attr('length', n), false, n === length ? 'rest-selected' : '')).join('') + '</div>' +
            button('Start', 'Ouvrir le service', '', !selected.length, 'rest-primary') + '<small>Record : ' + best + ' points · Aucun stock réel consommé.</small></section><section class="rest-card"><h3>Les recettes</h3><div class="rest-options">' +
            categories.map(c => button('Category', esc(c), attr('category', c), false, c === category && !query ? 'rest-selected' : '')).join('') + '</div><div class="rest-search"><input id="rest-search" aria-label="Rechercher une recette" placeholder="Nom du plat…" value="' + esc(query) + '"><button class="btn" data-act="restSearch">Chercher</button></div><small>' + list.length + ' recettes disponibles</small><div class="rest-grid">' +
            list.slice(page * 16, page * 16 + 16).map(d => button('Toggle', icon(d.id) + esc(d.name) + '<small>' + esc(d.station) + ' · ' + (selected.includes(d.id) ? 'Retirer' : 'Ajouter') + '</small>', attr('id', d.id), selected.length >= 6 && !selected.includes(d.id), selected.includes(d.id) ? 'rest-selected' : '')).join('') +
            '</div><div class="rest-options">' + button('Prev', 'Précédent', '', page === 0) + '<span>Page ' + (page + 1) + '</span>' + button('Next', 'Suivant', '', (page + 1) * 16 >= list.length) + '</div></section></div>');
        return;
    }
    if (s.done) {
        best = Math.max(best, s.score); persist();
        patch(el, '<div class="rest-wrap"><section class="rest-card rest-result"><h2>Service terminé</h2><div class="rest-stars">' + [1,2,3].map(n => '<span class="' + (n <= stars(s) ? 'rest-earned' : '') + '">' + ico(['ui','star']) + '</span>').join('') + '</div><h2>' + s.score + ' points</h2><p>Servis : ' + s.served + '/' + s.length + ' · Partis : ' + s.missed + '</p><p>Brûlés : ' + s.burned + ' · Jetés : ' + s.discarded + '</p><p>Meilleur combo : ' + s.bestCombo + ' · Record : ' + best + '</p>' + button('Start', 'Rejouer', '', false, 'rest-primary') + button('Exit', 'Retour à la carte') + '</section></div>');
        return;
    }
    patch(el, '<div class="rest-wrap rest-playing"><header class="rest-head"><div><h2>' + (paused ? 'Service en pause' : 'Service en cours') + '</h2><small>' + s.served + '/' + s.length + ' servis · ' + s.score + ' pts · Combo ×' + s.combo + '</small></div>' + button('Pause', paused ? 'Reprendre' : 'Pause') + '</header>' +
        (paused ? '<section class="rest-card"><p>Le temps est arrêté.</p>' + button('Exit', 'Abandonner le service') + '</section>' : kitchenScene(s, selectedObject, focus, message) + '<small>Glissez les objets ou touchez une source puis sa destination. Partis : ' + s.missed + ' · Brûlés : ' + s.burned + '</small>') + '</div>');
}
function resetScene() {
    selectedObject = null;
    focus = null;
    message = '';
}
function objectFrom(el) {
    const d = el.dataset;
    return { kind: d.rk, id: d.id, station: d.station, slot: +d.slot, index: +d.index, client: +d.client };
}
function interact(source, dest) {
    const s = service;
    if (!s || paused || s.done || !dest) return;
    const job = s.jobs.find(j => j.station === dest.station && j.slot === dest.slot);
    let ok = false;
    message = '';
    if (source?.kind === 'recipe' && dest.kind === 'slot') {
        const dish = dishes[source.id];
        if (dish?.station === dest.station && !job) {
            ok = startDish(s, source.id, dest.slot);
            if (ok) focus = { station: dest.station, slot: dest.slot };
        }
        if (!ok) message = 'Choisissez un équipement libre et adapté.';
    } else if (source?.kind === 'ingredient' && dest.kind === 'slot') {
        ok = addIngredient(s, dest.station, source.id, dest.slot);
        if (ok) focus = { station: dest.station, slot: dest.slot };
        else message = 'Cet ingrédient ne convient pas à cette préparation.';
    } else if (source?.kind === 'plate' && dest.kind === 'client') {
        const c = s.clients.find(x => x.id === dest.client);
        ok = !!c && s.plates[source.index] === c.dish && serve(s, dest.client);
        if (!ok) message = 'Ce n’est pas le plat commandé.';
    } else if (source?.kind === 'slot' && dest.kind === 'plate') {
        ok = plate(s, source.station, source.slot);
        if (!ok) message = 'Attendez la fin de cuisson ou libérez une assiette.';
    } else if (dest.kind === 'trash') {
        if (source?.kind === 'plate') ok = discard(s, source.index);
        if (source?.kind === 'slot') ok = cancelJob(s, source.station, source.slot);
    } else if (dest.kind === 'recipe' || dest.kind === 'ingredient' || (dest.kind === 'plate' && s.plates[dest.index])) {
        selectedObject = dest;
        if (dest.kind === 'ingredient' && focus) {
            ok = addIngredient(s, focus.station, dest.id, focus.slot);
            if (ok) selectedObject = null;
        }
        render(byId('view-restaurant'));
        if (ok) sfx('click');
        return;
    } else if (dest.kind === 'slot') {
        if (job) {
            focus = { station: dest.station, slot: dest.slot };
            if (job.ready !== null && s.time >= job.ready) ok = plate(s, dest.station, dest.slot);
            if (!ok) selectedObject = dest;
            else selectedObject = null;
        } else {
            const candidates = s.menu.filter(d => d.station === dest.station);
            if (candidates.length === 1) {
                ok = startDish(s, candidates[0].id, dest.slot);
                if (ok) focus = { station: dest.station, slot: dest.slot };
            } else message = 'Choisissez d’abord le plat à préparer.';
        }
        if (ok) sfx('click');
        render(byId('view-restaurant'));
        return;
    } else if (dest.kind === 'client') {
        ok = serve(s, dest.client);
        if (!ok) message = 'Préparez son plat avant de le servir.';
    }
    selectedObject = null;
    if (ok) sfx('click');
    render(byId('view-restaurant'));
}
function bindScene() {
    document.addEventListener('pointerdown', e => {
        const el = e.target.closest('[data-rk]');
        if (!el || e.button !== 0 || !service || paused || drag) return;
        drag = { source: objectFrom(el), x: e.clientX, y: e.clientY, id: e.pointerId, html: el.querySelector('.ico')?.outerHTML || '', ghost: null };
        e.preventDefault();
    });
    document.addEventListener('pointermove', e => {
        if (!drag || drag.id !== e.pointerId) return;
        if (!drag.ghost && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8) {
            drag.ghost = document.createElement('div');
            drag.ghost.className = 'rk-drag';
            drag.ghost.innerHTML = drag.html;
            document.body.appendChild(drag.ghost);
        }
        if (drag.ghost) {
            drag.ghost.style.left = e.clientX + 'px';
            drag.ghost.style.top = e.clientY + 'px';
        }
    });
    document.addEventListener('pointerup', e => {
        if (!drag || drag.id !== e.pointerId) return;
        const d = drag;
        drag = null;
        d.ghost?.remove();
        const el = document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-rk]');
        if (!el) return;
        if (d.ghost) interact(d.source, objectFrom(el));
        else interact(selectedObject, objectFrom(el));
    });
    document.addEventListener('pointercancel', () => { drag?.ghost?.remove(); drag = null; });
    document.addEventListener('click', e => {
        const el = e.target.closest('[data-rk]');
        if (el && e.detail === 0) interact(selectedObject, objectFrom(el));
    });

}
export function setupRestaurant() {
    restore();
    bindScene();
    defineView('restaurant', render);
    const play = fn => {
        if (!service || paused) return;
        if (fn()) sfx('click');
    };
    actions({
        restCategory: (_, d) => { if (categories.includes(d.category)) category = d.category; query = ''; page = 0; },
        restSearch: () => { query = (byId('rest-search')?.value || '').trim().slice(0,80); page = 0; document.activeElement?.blur(); },
        restPrev: () => { page = Math.max(0, page - 1); },
        restNext: () => { page++; },
        restToggle: (_, d) => {
            if (menu.includes(d.id)) menu = menu.filter(id => id !== d.id);
            else if (menu.length < 6 && Object.hasOwn(dishes,d.id) && recipeUnlocked(d.id)) menu.push(d.id);
            persist();
        },
        restMode: (_, d) => { if (Object.hasOwn(modes,d.mode)) difficulty = d.mode; persist(); },
        restLength: (_, d) => { if ([6,12,20].includes(+d.length)) length = +d.length; persist(); },
        restStart: () => { const selected = available().map(id => dishes[id]); if (selected.length) { service = createService(selected,length,difficulty); tick(service); paused = false; resetScene(); } },
        restCook: (_, d) => play(() => startDish(service,d.id)),
        restIngredient: (_, d) => play(() => addIngredient(service,d.station,d.id,+d.slot)),
        restPlate: (_, d) => play(() => plate(service,d.station,+d.slot)),
        restServe: (_, d) => play(() => serve(service,+d.client)),
        restDiscard: (_, d) => play(() => discard(service,+d.index)),
        restCancel: (_, d) => play(() => cancelJob(service,d.station,+d.slot)),
        restPause: () => { paused = !paused; },
        restExit: () => { service = null; paused = false; resetScene(); },
    });
    on('reset', () => { service = null; menu = []; page = 0; best = 0; persist(); });
    const style = document.createElement('style');
    style.textContent = `.rest-wrap{padding:10px;display:grid;gap:10px}.rest-wrap h2,.rest-wrap h3,.rest-wrap p{margin:0}.rest-head{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px;border-radius:12px;background:var(--wood);color:#fff4dc}.rest-head>.ico{width:52px;height:52px}.rest-card{border:1px solid currentColor;border-radius:13px;padding:10px;display:grid;gap:8px}.rest-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.rest-options{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.rest-btn{white-space:normal;min-width:0;min-height:44px;display:flex;flex-direction:column;align-items:center;justify-content:center;flex:1;gap:2px;font-size:.78rem;padding:5px}.rest-btn small{font-size:.68rem}.rest-selected,.rest-primary{background:#eac66b!important;color:#392a18!important}.rest-station{border:1px solid currentColor;border-radius:10px;padding:7px;display:grid;gap:6px}.rest-station-title{display:flex;justify-content:space-between}.rest-slot{border:1px dashed currentColor;border-radius:8px;padding:5px;display:grid;gap:5px;align-content:start}.rest-slot .rest-btn{font-size:.7rem}.rest-wrap .ico{width:30px;height:30px;vertical-align:middle}.rest-clients{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.rest-client{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;border:1px solid currentColor;border-radius:9px;padding:4px;font-size:.74rem}.rest-client>.ico:first-child{width:38px;height:38px}.rest-meter{width:100%;height:8px;background:#7d746b55;border-radius:8px;overflow:hidden}.rest-meter i{display:block;height:100%;background:#79a35c}.rest-meter.rest-danger i{background:#d97b48}.rest-search{display:flex;gap:6px}.rest-search input{min-width:0;flex:1;padding:8px;border-radius:8px;color:inherit;background:transparent;border:1px solid currentColor}.rest-result{text-align:center}.rest-stars{display:flex;justify-content:center;gap:8px}.rest-stars span{opacity:.25}.rest-stars .rest-earned{opacity:1}.rest-stars .ico{width:48px;height:48px}#tabs .tab-name{font-size:.62rem;letter-spacing:0}`;
    style.textContent += kitchenCss;
    document.head.appendChild(style);
    document.addEventListener('keydown', e => { if (e.target.id === 'rest-search' && e.key === 'Enter') { e.preventDefault(); query = e.target.value.trim().slice(0,80); page = 0; e.target.blur(); refresh(); } });
    setInterval(() => {
        if (!service || service.done || paused || document.hidden || view.modal || currentPath() !== 'restaurant') return;
        tick(service);
        if (!drag) render(byId('view-restaurant'));
    }, 1000);
}
