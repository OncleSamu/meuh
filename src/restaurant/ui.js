import { catalog, dishes } from './catalog.js';
import { createService, tick, startDish, addIngredient, plate, serve } from './engine.js';
import { ITEMS } from '../data/items.js';
import { recipeUnlocked } from '../systems/workshop.js';
import { defineView, currentPath } from '../ui/app.js';
import { actions, patch, esc, byId } from '../ui/dom.js';
import { ico } from '../ui/icons.js';
import { view } from '../core/view.js';
import { on } from '../core/bus.js';

let menu = [], service = null, category = 'Plats', page = 0;
const button = (act, label, data = '', disabled = false) => '<button class="btn sm" data-act="rest' + act + '" ' + data + (disabled ? ' disabled' : '') + '>' + label + '</button>';
const attr = (key, value) => 'data-' + key + '="' + esc(value) + '"';
const icon = id => ico(['item', id]);
const name = id => esc(ITEMS[id].name);
function render(el) {
    const s = service;
    if (!s) {
        const list = catalog.filter(d => d.category === category && recipeUnlocked(d.id));
        const selected = menu.filter(id => dishes[id] && recipeUnlocked(id));
        patch(el, '<div class="rest-wrap"><h2>Restaurant · Ma carte</h2><p>Entraînement : aucun ingrédient réel consommé, aucun gain de pièces.</p><div class="rest-grid">' +
            ['Entrées', 'Plats', 'Desserts', 'Boissons'].map(c => button('Category', esc(c), attr('category', c), c === category)).join('') + '</div><h3>Carte (' + selected.length + '/6)</h3><div class="rest-grid">' +
            selected.map(id => button('Toggle', icon(id) + name(id) + ' — Retirer', attr('id', id))).join('') + '</div>' +
            button('Start', 'Ouvrir le service', '', !selected.length) + '<h3>Recettes disponibles</h3><div class="rest-grid">' +
            list.slice(page * 20, page * 20 + 20).map(d => button('Toggle', icon(d.id) + esc(d.name) + (selected.includes(d.id) ? ' — Retirer' : ' — Ajouter'), attr('id', d.id), selected.length >= 6 && !selected.includes(d.id))).join('') +
            '</div><div class="rest-grid">' + button('Prev', 'Précédent', '', page === 0) + button('Next', 'Suivant', '', (page + 1) * 20 >= list.length) + '</div></div>');
        return;
    }
    if (s.done) {
        patch(el, '<div class="rest-wrap"><h2>Service terminé</h2><p>Servis : ' + s.served + '/' + s.length + ' · Partis : ' + s.missed + ' · Brûlés : ' + s.burned + '</p>' + button('Exit', 'Retour à la carte') + '</div>');
        return;
    }
    const stations = [...new Set(s.menu.map(d => d.station))];
    patch(el, '<div class="rest-wrap"><h2>Service en cours</h2><p>Servis : ' + s.served + '/' + s.length + ' · Partis : ' + s.missed + ' · Brûlés : ' + s.burned + '</p><h3>Clients</h3><div class="rest-grid">' +
        s.clients.map(c => button('Serve', icon(c.dish) + name(c.dish) + ' · ' + (c.until - s.time) + ' s', attr('client', c.id), !s.plates.includes(c.dish))).join('') +
        '</div><h3>Postes de cuisine</h3><div class="rest-grid">' + stations.map(st => {
            const j = s.jobs.find(x => x.station === st);
            if (!j) return '<div class="rest-station"><b>' + esc(st) + '</b>' + s.menu.filter(d => d.station === st).map(d => button('Cook', icon(d.id) + esc(d.name), attr('id', d.id))).join('') + '</div>';
            const data = attr('station', st);
            return '<div class="rest-station"><b>' + esc(st) + ' · ' + name(j.dish) + '</b>' + (j.ready === null ? Object.entries(j.need).filter(([, n]) => n > 0).map(([id, n]) => button('Ingredient', icon(id) + name(id) + ' ×' + n, data + ' ' + attr('id', id))).join('') : s.time < j.ready ? '<p>Cuisson : ' + (j.ready - s.time) + ' s</p>' : button('Plate', 'Dresser · ' + (j.burn - s.time) + ' s avant de brûler', data, s.plates.length >= 3)) + '</div>';
        }).join('') + '</div><h3>Assiettes (' + s.plates.length + '/3)</h3><div class="rest-grid">' + s.plates.map(id => '<span>' + icon(id) + name(id) + '</span>').join('') + '</div>' + button('Exit', 'Quitter le service') + '</div>');
}
export function setupRestaurant() {
    defineView('restaurant', render);
    actions({
        restCategory: (_, d) => { category = d.category; page = 0; },
        restPrev: () => { page = Math.max(0, page - 1); },
        restNext: () => { page++; },
        restToggle: (_, d) => {
            if (menu.includes(d.id)) menu = menu.filter(id => id !== d.id);
            else if (menu.length < 6 && dishes[d.id] && recipeUnlocked(d.id)) menu.push(d.id);
        },
        restStart: () => {
            const selected = menu.filter(id => dishes[id] && recipeUnlocked(id)).map(id => dishes[id]);
            if (selected.length) service = createService(selected);
        },
        restCook: (_, d) => service && startDish(service, d.id),
        restIngredient: (_, d) => service && addIngredient(service, d.station, d.id),
        restPlate: (_, d) => service && plate(service, d.station),
        restServe: (_, d) => service && serve(service, +d.client),
        restExit: () => { service = null; },
    });
    on('reset', () => { service = null; menu = []; page = 0; });
    const style = document.createElement('style');
    style.textContent = '.rest-wrap{padding:12px;display:grid;gap:10px}.rest-wrap h2,.rest-wrap h3,.rest-wrap p{margin:0}.rest-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.rest-grid .btn{white-space:normal;min-width:0;min-height:44px}.rest-station{border:1px solid currentColor;border-radius:12px;padding:8px;display:grid;gap:6px}.rest-wrap .ico{width:32px;height:32px;vertical-align:middle}#tabs .tab-name{font-size:.62rem;letter-spacing:0}';
    document.head.appendChild(style);
    setInterval(() => {
        if (!service || service.done || document.hidden || view.modal || currentPath() !== 'restaurant') return;
        tick(service);
        render(byId('view-restaurant'));
    }, 1000);
}
