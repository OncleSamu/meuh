// Codes de sauvegarde (export, import) et copies de secours.
import { state, BACKUP_KEY, SAVE_KEY, getStore, serializeState } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt } from '../core/format.js';

const MAX_SAVE_BYTES = 5 * 1024 * 1024;
const BACKUP_AT_KEY = BACKUP_KEY + '_at';

const b64url = bytes => {
    let str = '';
    bytes.forEach(b => (str += String.fromCharCode(b)));
    return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64url = str => {
    const raw = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(raw, c => c.charCodeAt(0));
};

// le code d'une ferme : « MEUH1. » + JSON compressé (ou « MEUH0. » sans compression)
export async function packSave(json) {
    const bytes = new TextEncoder().encode(json);
    if (typeof CompressionStream !== 'undefined') {
        const out = await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer();
        return 'MEUH1.' + b64url(new Uint8Array(out));
    }
    return 'MEUH0.' + b64url(bytes);
}

export async function unpackSave(code) {
    code = String(code || '').trim();
    if (code.startsWith('{')) {
        if (code.length > MAX_SAVE_BYTES) throw new Error('taille');
        return code;
    }
    const m = code.match(/^MEUH([01])\.([A-Za-z0-9_-]+)$/);
    if (!m) throw new Error('format');
    const bytes = unb64url(m[2]);
    if (m[1] === '0') {
        if (bytes.byteLength > MAX_SAVE_BYTES) throw new Error('taille');
        return new TextDecoder().decode(bytes);
    }
    if (typeof DecompressionStream === 'undefined') throw new Error('compression');
    const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
    const chunks = [];
    let total = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > MAX_SAVE_BYTES) {
            reader.cancel().catch(() => {});
            throw new Error('taille');
        }
        chunks.push(value);
    }
    const out = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
        out.set(c, offset);
        offset += c.byteLength;
    }
    return new TextDecoder().decode(out);
}

// une sauvegarde lisible ? renvoie l'objet, ou lève une erreur
export async function readCode(text) {
    const json = await unpackSave(text);
    const sv = JSON.parse(json);
    if (!sv || typeof sv !== 'object' || Array.isArray(sv) || !Array.isArray(sv.grid) || !Number.isFinite(sv.money)) throw new Error('contenu');
    return { json, save: sv };
}

// 1.307 : une partie des versions 1.296 à 1.306, dans une ferme de métier ou une ferme d'essai de l'atelier secret
export const fermeRetiree = sv => !!(sv && (sv.ferme || sv.essai));

export function saveSummary(sv) {
    const lvl = Number.isFinite(Number(sv.level)) ? Math.max(1, Math.floor(Number(sv.level))) : 1;
    const money = Number.isFinite(Number(sv.money)) ? Number(sv.money) : 0;
    const rubans = sv.prestige && Number.isFinite(Number(sv.prestige.rubans)) ? Math.max(0, Math.floor(Number(sv.prestige.rubans))) : 0;
    const animals = Array.isArray(sv.animals) ? sv.animals.length : 0,
        machines = Array.isArray(sv.machines) ? sv.machines.length : 0;
    return `Niveau ${lvl} · ${fmt(money)} pièces · ${animals} ${animals > 1 ? 'animaux' : 'animal'} · ${machines} machine${machines > 1 ? 's' : ''}${rubans ? ` · ${rubans} ruban${rubans > 1 ? 's' : ''}` : ''}`;
}

// ---------------- copies de secours ----------------
// Les 3 dernières copies de la ferme : une toutes les 10 minutes de jeu, et avant chaque
// geste risqué (importer, recommencer, restaurer).
const BACKUP_MAX = 3,
    BACKUP_EVERY = 10 * 60 * 1000;
let lastBackupAt = 0,
    lastBackupStore = null;

export function readBackups() {
    try {
        const v = JSON.parse(getStore().getItem(BACKUP_KEY) || '[]');
        return Array.isArray(v) ? v : v && v.data ? [v] : [];
    } catch {
        return [];
    }
}

export function pushBackup(force, preSerialized) {
    const store = getStore();
    if (!store) return;
    if (store !== lastBackupStore) {
        lastBackupStore = store;
        try {
            lastBackupAt = Number(store.getItem(BACKUP_AT_KEY)) || 0;
        } catch {
            lastBackupAt = 0;
        }
    }
    const t = now();
    if (!force && lastBackupAt && t - lastBackupAt < BACKUP_EVERY) return;
    const list = readBackups();
    const prevAt = list.length ? list[0].at : 0;
    if (!force && prevAt && t - prevAt < BACKUP_EVERY) {
        lastBackupAt = prevAt;
        try {
            store.setItem(BACKUP_AT_KEY, String(prevAt));
        } catch {
            // stockage indisponible
        }
        return;
    }
    lastBackupAt = t;
    list.unshift({ at: t, data: typeof preSerialized === 'string' ? preSerialized : serializeState(state) });
    try {
        store.setItem(BACKUP_KEY, JSON.stringify(list.slice(0, BACKUP_MAX)));
        store.setItem(BACKUP_AT_KEY, String(t));
    } catch {
        // stockage indisponible
    }
}

// remplace la sauvegarde (la ferme actuelle part d'abord en secours) ; il faut ensuite recharger
export function replaceSave(json) {
    pushBackup(true);
    try {
        getStore().setItem(SAVE_KEY, json);
        return true;
    } catch {
        return false;
    }
}

export function eraseSave() {
    pushBackup(true);
    try {
        getStore().removeItem(SAVE_KEY);
    } catch {
        // stockage indisponible
    }
}

export const backupAgo = at => {
    const m = Math.round((now() - at) / 60000);
    return m < 1 ? 'à l’instant' : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`;
};
