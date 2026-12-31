// 1.307 : une seule ferme. De la 1.296 à la 1.306, on pouvait ouvrir une ferme de métier ou d'essai, et la ferme d'origine
// attendait sous sa propre clé. Au lancement, on la rouvre. La partie qu'elle remplace est mise de côté à son tour.
// Une fois la ferme d'origine chargée, les parties des fermes de métier et d'essai s'effacent (effacerRetirees).
import { SAVE_KEY, BACKUP_KEY, getStore } from '../core/state.js';
import { now } from '../core/clock.js';
import { CLOUD_STORE_KEY } from './cloud.js';
import { fermeRetiree } from './savecodes.js';

const PRE = 'meuhFerme_';
const LISTE = 'meuhFermes';
const FAIT = 'meuhUneFerme'; // le premier passage est fait : une ferme entière ouverte ne sera plus jamais remplacée
const SUIT = [SAVE_KEY, BACKUP_KEY, BACKUP_KEY + '_at', CLOUD_STORE_KEY]; // ce qui part et revient avec une ferme

const lireJson = raw => {
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
};
const joue = sv => Number(sv && sv.stats && sv.stats.playSec) || 0;
const lisible = sv => !!(sv && Array.isArray(sv.grid) && Number.isFinite(sv.money));

// les fermes entières mises de côté, la plus jouée d'abord (une ferme à peine ouverte, restée au niveau 1, ne compte pas)
function entieres(s, liste) {
    return liste
        .map(id => {
            const colis = lireJson(s.getItem(PRE + id));
            return { id, colis, sv: colis && lireJson(colis[SAVE_KEY]) };
        })
        .filter(f => lisible(f.sv) && !fermeRetiree(f.sv) && f.sv.level > 1)
        .sort((a, b) => joue(b.sv) - joue(a.sv));
}

// À appeler avant de lire la sauvegarde. Renvoie 'rouverte', 'entiere' (la ferme de métier devient une ferme entière),
// 'place' (l'appareil est plein : rien n'a bougé, on réessaiera au prochain lancement) ou ''.
export function uneSeuleFerme() {
    const s = getStore();
    if (!s) return '';
    try {
        const brut = s.getItem(SAVE_KEY),
            sv = lireJson(brut),
            ids = lireJson(s.getItem(LISTE)),
            liste = Array.isArray(ids) ? ids : [];
        const retiree = fermeRetiree(sv);
        if (!retiree && (!liste.length || s.getItem(FAIT))) return '';
        const f = entieres(s, liste)[0];
        if (f && (retiree || !sv || joue(f.sv) > joue(sv))) {
            if (!rouvrir(s, liste, f, brut)) return 'place';
            s.setItem(FAIT, '1');
            return 'rouverte';
        }
        if (retiree) {
            s.setItem(SAVE_KEY, JSON.stringify({ ...sv, ferme: null, essai: undefined, exMetier: true }));
        }
        if (liste.length) s.setItem(FAIT, '1');
        return retiree ? 'entiere' : '';
    } catch {
        return 'place';
    }
}

// À appeler quand la sauvegarde s'est bien chargée. N'efface que les fermes de métier et d'essai mises de côté, et seulement si la
// ferme ouverte est une vraie ferme entière : ni une ferme de métier convertie, ni une partie à peine commencée. Renvoie leur nombre.
export function effacerRetirees() {
    const s = getStore();
    if (!s) return 0;
    try {
        const sv = lireJson(s.getItem(SAVE_KEY)),
            liste = lireJson(s.getItem(LISTE));
        if (!Array.isArray(liste) || !lisible(sv) || fermeRetiree(sv) || sv.exMetier || !(sv.level > 1)) return 0;
        const partent = liste.filter(id => {
            const p = lireJson((lireJson(s.getItem(PRE + id)) || {})[SAVE_KEY]);
            return lisible(p) && fermeRetiree(p);
        });
        if (!partent.length) return 0;
        partent.forEach(id => s.removeItem(PRE + id));
        s.setItem(LISTE, JSON.stringify(liste.filter(id => !partent.includes(id))));
        return partent.length;
    } catch {
        return 0;
    }
}

function rouvrir(s, liste, f, brut) {
    const avant = Object.fromEntries(SUIT.map(k => [k, s.getItem(k)]));
    const poser = src => SUIT.forEach(k => (src[k] == null ? s.removeItem(k) : s.setItem(k, src[k])));
    let n = now();
    while (liste.includes(String(n))) n++;
    const moi = String(n);
    const garder = colis => {
        try {
            s.setItem(PRE + moi, colis);
            return s.getItem(PRE + moi) === colis;
        } catch {
            return false;
        }
    };
    try {
        // la partie ouverte part de côté : avec ses copies de secours, ou sans elles si la place manque
        if (brut) {
            if (!garder(JSON.stringify({ at: now(), ...avant })) && !garder(JSON.stringify({ at: now(), [SAVE_KEY]: brut, [CLOUD_STORE_KEY]: avant[CLOUD_STORE_KEY] })))
                throw new Error('place');
            s.setItem(LISTE, JSON.stringify([...liste, moi]));
        }
        poser(f.colis);
        if (s.getItem(SAVE_KEY) !== f.colis[SAVE_KEY]) throw new Error('relecture');
    } catch {
        s.removeItem(PRE + moi);
        s.setItem(LISTE, JSON.stringify(liste));
        poser(avant);
        return false;
    }
    // son paquet reste, allégé de ses copies de secours : un onglet resté ouvert sur l'ancienne version pourrait encore écrire par-dessus
    s.setItem(PRE + f.id, JSON.stringify({ at: f.colis.at, [SAVE_KEY]: f.colis[SAVE_KEY], [CLOUD_STORE_KEY]: f.colis[CLOUD_STORE_KEY] }));
    return true;
}
