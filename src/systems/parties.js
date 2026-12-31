// Mes fermes : la partie ouverte reste sous SAVE_KEY, comme toujours. Les autres attendent chacune sous leur propre clé,
// avec leurs copies de secours et leur code de synchro. Rien ne s'efface avant que la copie mise de côté ait été relue.
import { state, SAVE_KEY, BACKUP_KEY, getStore, writeSave } from '../core/state.js';
import { now } from '../core/clock.js';
import { FERMES } from '../data/fermes.js';
import { DEFAULT_FARM } from './identity.js';
import { saveSummary } from './savecodes.js';
import { CLOUD_STORE_KEY, cloudStatus, cloudStop } from './cloud.js';

const PRE = 'meuhFerme_';
const LISTE = 'meuhFermes';
export const FERMES_MAX = 3; // la ferme ouverte comprise
const SUIT = [SAVE_KEY, BACKUP_KEY, BACKUP_KEY + '_at', CLOUD_STORE_KEY]; // ce qui part et revient avec une ferme

export const nomFerme = sv => `${(sv.me && sv.me.farm) || DEFAULT_FARM}${sv.ferme && FERMES[sv.ferme] ? ` · ${METIER_NOM(sv.ferme)}` : ''}`;
const METIER_NOM = id => FERMES[id].name.replace(/^La ferme (du |de l’)/, '');

const ids = () => {
    try {
        const v = JSON.parse(getStore().getItem(LISTE) || '[]');
        return Array.isArray(v) ? v : [];
    } catch {
        return [];
    }
};
const lire = id => {
    try {
        const v = JSON.parse(getStore().getItem(PRE + id));
        return v && typeof v[SAVE_KEY] === 'string' ? v : null;
    } catch {
        return null;
    }
};
// les fermes mises de côté, la dernière jouée d'abord : [{ id, at, name, sum }]
export const autresFermes = () =>
    ids()
        .map(id => {
            const v = lire(id);
            if (!v) return null;
            try {
                const sv = JSON.parse(v[SAVE_KEY]);
                return { id, at: v.at, name: nomFerme(sv), sum: saveSummary(sv) };
            } catch {
                return null;
            }
        })
        .filter(Boolean)
        .sort((a, b) => b.at - a.at);
export const peutOuvrirFerme = () => autresFermes().length + 1 < FERMES_MAX;

// Met la ferme ouverte de côté et ouvre celle-ci (sans id : une ferme toute neuve). Il faut ensuite recharger.
// Renvoie '' si c'est fait, sinon la raison ; dans ce cas, rien n'a bougé.
export function changerFerme(id = null) {
    const s = getStore();
    if (!s) return 'Cet appareil ne garde pas les sauvegardes';
    if (!id && !peutOuvrirFerme()) return `Vous avez déjà ${FERMES_MAX} fermes`;
    if (cloudStatus().busy) return 'La synchro est en cours, réessayez dans un instant';
    const cible = id ? lire(id) : {};
    if (!cible) return 'Cette ferme est illisible';
    if (!writeSave()) return 'Il n’y a plus assez de place sur cet appareil';
    const avant = Object.fromEntries(SUIT.map(k => [k, s.getItem(k)]));
    const liste = ids();
    let n = now();
    while (liste.includes(String(n))) n++;
    const moi = String(n),
        colis = JSON.stringify({ at: now(), ...avant });
    const poser = src => SUIT.forEach(k => (src[k] == null ? s.removeItem(k) : s.setItem(k, src[k])));
    try {
        s.setItem(PRE + moi, colis);
        if (s.getItem(PRE + moi) !== colis) throw new Error('relecture');
        s.setItem(LISTE, JSON.stringify([...liste, moi]));
        poser(cible);
    } catch {
        // plus de place : on remet tout comme avant
        s.removeItem(PRE + moi);
        s.setItem(LISTE, JSON.stringify(liste));
        poser(avant);
        return 'Il n’y a plus assez de place sur cet appareil';
    }
    if (id) {
        s.setItem(LISTE, JSON.stringify([...liste.filter(x => x !== id), moi]));
        s.removeItem(PRE + id);
    }
    cloudStop(); // la ferme encore en mémoire ne doit pas partir sous le code de l'autre
    return '';
}

// Ouvre une ferme d'essai (fermemax.js). La vôtre est mise de côté comme dans changerFerme ; d'un essai à l'autre, on remplace l'essai.
// Il faut ensuite recharger. Renvoie '' si c'est fait, sinon la raison.
export function essayerFerme(json) {
    const s = getStore();
    if (!json) return 'Cette ferme est illisible';
    if (!s || !state.essai) {
        const err = changerFerme();
        if (err) return err;
    }
    try {
        s.setItem(SAVE_KEY, json);
    } catch {
        return 'Il n’y a plus assez de place sur cet appareil';
    }
    s.removeItem(BACKUP_KEY);
    s.removeItem(BACKUP_KEY + '_at');
    return '';
}

export function effacerFerme(id) {
    const s = getStore();
    if (!s || !ids().includes(id)) return false;
    s.setItem(LISTE, JSON.stringify(ids().filter(x => x !== id)));
    s.removeItem(PRE + id);
    return true;
}
export const maFermeNom = () => nomFerme(state);
