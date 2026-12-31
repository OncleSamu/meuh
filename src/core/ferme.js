// La ferme choisie au début de la partie, en lecture seule. Ce fichier n'importe que l'état et les données : tous les systèmes peuvent le lire.
import { state } from './state.js';
import { FERMES, SOCLE, JEUX, HORS, CHEMINS, PHRASES, PAGES, MENTIONS } from '../data/fermes.js';

export { HORS };
export const maFerme = () => (state.ferme && FERMES[state.ferme]) || null; // vide : la ferme entière
const OUVERTS = Object.fromEntries(Object.values(FERMES).map(f => [f.id, new Set([...SOCLE, ...JEUX, ...f.lieux])]));
// ce lieu (nom de data/lieux.js) existe-t-il dans la partie ?
export const lieuLa = id => !maFerme() || (Array.isArray(id) ? id : [id]).some(x => OUVERTS[state.ferme].has(x)); // une liste : l'un d'eux suffit
export const ouvreA = (id, sinon) => (maFerme() && maFerme().ouvre[id]) || sinon;
// un atelier de création ouvert plus tôt que d'habitude vend d'abord moins cher ; le prix rejoint celui du jeu avec les niveaux
export const AVANCES = {}; // lieu : [niveau dans cette ferme, niveau d'habitude], posé par systems/ferme.js
export function jeune(lieu) {
    const a = maFerme() && AVANCES[lieu];
    if (!a || a[0] >= a[1]) return 1;
    const min = Math.max(0.3, (a[0] + 5) / (a[1] + 5));
    return Math.min(1, Math.max(min, min + ((1 - min) * (state.level - a[0])) / (a[1] - a[0])));
}
export const estHors = lvl => lvl >= HORS;
// ce chemin de go() mène-t-il quelque part dans cette partie ?
export function cheminLa(path) {
    if (!maFerme() || !path) return true;
    const c = CHEMINS.find(([re]) => re.test(path));
    return !c || lieuLa(c[1]);
}
// une ligne de la fiche des niveaux parle-t-elle d'un lieu de cette partie ?
export const ligneLa = u => !maFerme() || (cheminLa(u.go) && PHRASES.every(([re, lieu]) => lieuLa(lieu) || !re.test(u.name)));
const phraseLa = t => MENTIONS.every(([re, lieu]) => lieuLa(lieu) || !re.test(t));
// les pages du Guide pour cette partie : sans les lieux absents, avec la page de la ferme en tête
export function guideDe(pages) {
    const F = maFerme();
    if (!F) return pages;
    const sec = x => {
        const b = x.b && x.b.filter(phraseLa),
            tiles = x.tiles && x.tiles.filter(k => phraseLa(`${k.title} ${k.sub || ''}`));
        if (!phraseLa(x.h) || (x.t && !phraseLa(x.t)) || (x.b && !b.length && !tiles && !x.steps)) return null;
        return { ...x, ...(b ? { b } : {}), ...(tiles ? { tiles } : {}) };
    };
    return [
        F.guide,
        ...pages
            .filter(g => !PAGES[g.id] || lieuLa(PAGES[g.id]))
            .map(g => ({
                ...g,
                lvl: F.niveauxGuide[g.id] || g.lvl,
                facts: (g.facts || []).filter(f => phraseLa(`${f.v} ${f.l}`)),
                secs: g.secs.map(sec).filter(Boolean),
                tips: (g.tips || []).filter(phraseLa),
            }))
            .filter(g => g.secs.length),
    ];
}
