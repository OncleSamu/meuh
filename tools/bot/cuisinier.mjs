// Ce que le robot de jeu (tools/bot.mjs) fait en plus dans la ferme du cuisinier : l'ardoise, le restaurant, le banquet.
// Il note, par dizaine de niveaux, ce que chaque chose rapporte à côté du reste de la ferme.
import { state } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { TABLEES } from '../../src/data/cuisiferme.js';

const T = {}; // par dizaine de niveaux
const tranche = () => (T[Math.min(100, Math.floor(state.level / 10) * 10)] ||= { jours: new Set(), ardoise: 0, resto: 0, marche: 0, banquet: 0, tout: 0, clients: 0, rates: 0, cartes: 0, etoiles: 0, xp: 0 });
const tablees = [];
let earned = 0,
    lundi = 0,
    premier = 0;

export function besoins(add) {
    if (G.cuRestoOpen() && state.cuisi) {
        // de quoi regarnir chaque plat de la carte, et deux assiettes de chaque pour la prochaine
        for (const p of state.cuisi.resto.plats) add(p.id, G.cuPortionsMax());
    }
    const B = G.cuBanquetOpen() && G.cuTablee();
    if (B && state.level >= B.lvl) for (const id in B.need) add(id, G.cuReste(id));
}
export function joue(tag, t, now) {
    if (t % 60) return;
    if (!premier) premier = now;
    const K = tranche(),
        jour = Math.floor((now - premier) / 86400000);
    K.jours.add(jour);
    K.tout += state.stats.earned - earned;
    const gagne = (cle, f) => {
        const a = state.stats.earned;
        tag(cle, f);
        K[cle] += state.stats.earned - a;
    };
    if (G.cuArdoiseAttend()) {
        const l = G.cuEnGrange(),
            e = G.cuEnvie(),
            bon = x => G.cuGouts(x).includes(e);
        const id = l.find(x => bon(x) && G.cuNouveau(x)) || l.find(bon) || l[0];
        if (G.sellableQty(id) >= G.cuAssiettes() || now % 86400000 > 18 * 3600000) gagne('ardoise', () => G.cuEcrire(id));
    }
    while (G.cuCahierPret()) gagne('ardoise', () => G.cuCahierPrendre());
    if (G.cuRestoOpen()) {
        if (!G.cuCarteFixe()) {
            G.cuMeilleureCarte();
            if (G.cuCartePleine() && G.cuOuvrir()) {
                K.cartes++;
                K.etoiles += G.cuEtoiles().filter(x => x.ok).length;
                lundi = jour;
            }
        }
        const r = state.cuisi.resto;
        G.cuGarnirTout();
        if (G.cuCaisse()) {
            K.clients += r.clients;
            K.rates += r.rates;
            gagne('resto', () => G.cuEncaisser());
        }
        for (const k of ['commis', 'salle', 'saucier', 'patissier', 'second']) if (state.money > 3 * G.cuPostePrix(k)) G.cuEmbaucher(k);
        if (state.money > 9e5) G.cuTerrasse();
        if (G.cuMaisonOpen() && !r.maison && G.cuPourMaison().length) G.cuPourMaison().some(id => G.cuMaison(id));
    }
    const B = G.cuBanquetOpen() && G.cuTablee();
    if (B) {
        for (const id in B.need) if (state.level >= B.lvl && state.inventory[id] > 0 && G.cuReste(id)) G.cuDonner(id);
        if (G.cuTableePrete()) {
            gagne('banquet', () => G.cuDresser());
            tablees.push(`${B.lvl} au niveau ${state.level}, jour ${jour + 1}`);
        }
    }
    earned = state.stats.earned;
}
export function bilan() {
    console.log('cuisinier, par jour de jeu :');
    const n = x => String(Math.round(x)).padStart(8);
    console.log('  niveau   jours    tout  ardoise    resto  banquet  clients repartis étoiles');
    for (const [l, k] of Object.entries(T)) {
        const j = k.jours.size;
        console.log(`  ${l.padStart(5)} ${n(j)}${n(k.tout / j)} ${n(k.ardoise / j)} ${n(k.resto / j)} ${n(k.banquet / j)} ${n(k.clients / j)} ${n(k.rates / j)} ${k.cartes ? (k.etoiles / k.cartes).toFixed(1).padStart(7) : ''}`);
    }
    if (!state.cuisi) return;
    const c = state.cuisi;
    console.log('  tablées :', tablees.join(' ; ') || 'aucune', '· éloges', Math.floor(c.eloges), '/', (G.cuTablee() || TABLEES[5]).eloges, '· cahier', G.cuPages());
    if (G.cuTablee()) console.log('  la tablée attend :', JSON.stringify(Object.fromEntries(Object.keys(G.cuTablee().need).map(id => [id, G.cuReste(id)]))));
    console.log('  notes du critique :', c.resto.articles.map(a => a.note).join(', '), '· habitués :', JSON.stringify(Object.fromEntries(Object.entries(c.resto.hab).map(([k, v]) => [k, v.n]))), '· dernière carte au jour', lundi + 1);
}
