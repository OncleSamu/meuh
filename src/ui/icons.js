// Icônes : [sorte, id] → dessin. Sortes : item, seed, animal, machine, villager, ui ; q = étoile de qualité.
import { sprite, SPR } from '../art/index.js';
import { QUALITY } from '../data/farm.js';

const cache = new Map();
// un dessin manquant ne doit jamais casser l'écran
function safeSprite(kind, id) {
    try {
        return sprite(kind, id);
    } catch (e) {
        console.warn('dessin introuvable', kind, id);
        return '';
    }
}
export function art(kind, id) {
    const key = kind + ':' + id;
    let s = cache.get(key);
    if (s === undefined) {
        if (kind === 'building') {
            const [bid, st] = String(id).split(':');
            s = SPR.building(bid, st !== undefined ? +st : 2);
        } else if (kind === 'house') {
            const [l, roof] = String(id).split(':');
            s = SPR.farmhouse(+l, roof || undefined);
        } else if (kind === 'plant') {
            const [pid, st] = String(id).split(':');
            s = SPR.plant(pid, +st);
        } else if (kind === 'wagon') {
            s = SPR.wagon(id || undefined);
        } else if (kind === 'loco') {
            s = SPR.loco();
        } else if (kind === 'balloon') {
            const [a, b] = String(id || '').split('|');
            s = SPR.balloon(a || undefined, b || undefined);
        } else if (kind === 'truck') {
            s = SPR.truck();
        } else {
            s = safeSprite(kind, id);
        }
        cache.set(key, s);
    }
    return s;
}

// 1.160 : chaque icône en <img> mise en cache (1 seul nœud DOM au lieu de ~60 balises SVG, texture partagée par le navigateur)
// 1.201 : une adresse d'image n'est plus jamais révoquée. Les titres fixes des tiroirs et les blocs déjà affichés la gardent :
// passé 600 icônes vues, ils montraient une image cassée (« Demande d'achat », grange de fin de partie…).
const IMG_CACHE_MAX = 4000;
const imgCache = new Map();
const imgUrls = new Map();
// 1.232 : le navigateur oublie une image dès qu'elle quitte l'écran, puis la relit : à chaque changement d'écran,
// les icônes disparaissaient un instant. Les dernières images vues restent chargées et s'affichent tout de suite.
// 240 couvrent plusieurs écrans pour une cinquantaine de Mo au plus (0,2 Mo l'image).
const KEPT_MAX = 240;
const kept = new Map();
function keepLoaded(key) {
    const url = imgUrls.get(key);
    if (!url || typeof Image === 'undefined') return;
    let img = kept.get(key);
    if (img) kept.delete(key);
    else {
        img = new Image();
        img.src = url;
        if (kept.size >= KEPT_MAX) kept.delete(kept.keys().next().value);
    }
    kept.set(key, img);
}
const canBlobUrl = () =>
    typeof Blob !== 'undefined' &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function' &&
    typeof location !== 'undefined' &&
    location.protocol !== 'file:';

export function artImg(kind, id) {
    const key = kind + ':' + id;
    let s = imgCache.get(key);
    if (s !== undefined) {
        // LRU : rafraîchit la position dans la Map
        imgCache.delete(key);
        imgCache.set(key, s);
        keepLoaded(key);
        return s;
    }
    const svg = art(kind, id);
    if (!svg) {
        s = '';
    } else if (canBlobUrl()) {
        // la même adresse si l'icône a déjà été dessinée puis oubliée par le cache
        const url = imgUrls.get(key) || URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        imgUrls.set(key, url);
        keepLoaded(key);
        s = `<img class="spr" src="${url}" alt="" draggable="false">`;
    } else {
        s = `<img class="spr" src="data:image/svg+xml,${encodeURIComponent(svg)}" alt="" draggable="false">`;
    }
    if (imgCache.size >= IMG_CACHE_MAX) {
        imgCache.delete(imgCache.keys().next().value);
    }
    imgCache.set(key, s);
    return s;
}

const STAR = 'M10 1l2.6 5.6 6.1.7-4.5 4.2 1.2 6L10 14.5 4.6 17.5l1.2-6L1.3 7.3l6.1-.7z';
const GEM = 'M5.5 2.5h9l4 5.5L10 18.5 1.5 8z';
// l'étoile du rang ; le diamant est une pierre taillée
export const qStar = (q, cls = 'qstar') =>
    q
        ? `<svg class="${cls}" viewBox="0 0 20 20"><path d="${q === 4 ? GEM : STAR}" fill="${QUALITY[q].color}" stroke="#3a2618" stroke-width="1.6" stroke-linejoin="round"/>${q === 4 ? '<path d="M1.5 8h17M7.5 2.5L10 8l2.5-5.5M6 8l4 10.5L14 8" fill="none" stroke="#3a2618" stroke-width="1" stroke-linejoin="round" opacity=".55"/>' : q === 3 ? '<path d="M10 5.5l1.1 2.4 2.6.3-1.9 1.8.5 2.6L10 11.3 7.7 12.6l.5-2.6-1.9-1.8 2.6-.3z" fill="#fff" opacity=".6"/>' : ''}</svg>`
        : '';

// l'icône en ligne, à la taille du texte
export function ico(spec, cls = 'ico') {
    if (!spec) return '';
    const [kind, id] = spec;
    if (kind === 'q' || kind === 'star') return id ? `<i class="${cls}">${qStar(id, 'spr')}</i>` : '';
    if (kind === 'coin') return `<i class="${cls}">${artImg('ui', 'coin')}</i>`;
    return `<i class="${cls}">${artImg(kind, id)}</i>`;
}
export const COIN = () => ico(['ui', 'coin']);
export { SPR };

// textes et icônes mélangés (annonces des règles du jeu)
export const parts = list =>
    (list || [])
        .map(p => (Array.isArray(p) ? ico(p) : p === '' || p == null ? '' : `<span>${String(p).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`))
        .join('');
