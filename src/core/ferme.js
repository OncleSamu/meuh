// La ferme choisie au début de la partie, en lecture seule. Ce fichier n'importe que l'état et les données : tous les systèmes peuvent le lire.
import { state } from './state.js';
import { FERMES, SOCLE, JEUX, HORS, CHEMINS, PHRASES, PAGES, MENTIONS } from '../data/fermes.js';

export { HORS };
export const maFerme = () => (state.ferme && FERMES[state.ferme]) || null; // vide : la ferme entière
const OUVERTS = Object.fromEntries(Object.values(FERMES).map(f => [f.id, new Set([...SOCLE, ...JEUX, ...f.lieux])]));
// ce lieu (nom de data/lieux.js) existe-t-il dans la partie ?
export const lieuLa = id => !maFerme() || OUVERTS[state.ferme].has(id);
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
