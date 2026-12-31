// Robot de l'éleveur : joue, jour après jour, ce que cette ferme est seule à avoir, et mesure le rythme.
// Le niveau suit une courbe donnée (niveau 100 en « jours » jours réels) : le reste de la partie est l'affaire de tools/bot.mjs.
// usage : node tools/metiers/eleveur.mjs [jours=90] [graine=1] [pre|etable] [espèce=cow] [visites par jour=3]
import { setClock } from '../../src/core/clock.js';
import { state, setState, newState, setStore } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { ANIMALS } from '../../src/data/animals.js';

const [jours, graine, mode, espece, visites] = [+(process.argv[2] || 90), +(process.argv[3] || 1), process.argv[4] || 'etable', process.argv[5] || 'cow', +(process.argv[6] || 3)];
let a = graine;
Math.random = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
let now = Date.UTC(2026, 3, 1, 8);
setClock(() => now);
setStore(null);
setState(newState());
G.poserFerme();
G.loadGame();
G.choisirFerme('eleveur');
setView({ tab: 'none', started: true, hidden: false });
state.dog.owned = true;
state.money = 1e8; // l'argent est compté à part

// la courbe : le niveau 34 au dixième du chemin (mesuré avec tools/bot.mjs), puis une montée régulière
const niveau = j => Math.min(100, Math.floor(j < jours * 0.1 ? 1 + 33 * (j / (jours * 0.1)) ** 0.7 : 34 + (66 * (j - jours * 0.1)) / (jours * 0.9)));
const bilan = { troupeaux: 0, demandes: 0, demArgent: 0, demAchat: 0, prixPages: 0, frais: 0, concours: 0, naissances: 0 };
const journal = [];
const dit = t => journal.push(`j${String(jour).padStart(3)} niv. ${String(state.level).padStart(3)} · ${t}`);
let jour = 0;
const vu = { jour: -1 };
const solution = g => {
    const passe = new Set();
    let bord = [{ p: { dog: g.dog, betes: g.betes }, t: '' }];
    while (bord.length) {
        const n = [];
        for (const { p, t } of bord)
            for (const d of G.CONDUITE_DIRS) {
                const q = G.conduitePas(g, p, d),
                    k = q && [q.dog, ...[...q.betes].sort((x, y) => x - y)].join();
                if (!q || passe.has(k)) continue;
                passe.add(k);
                if (G.conduiteFinie(g, q)) return t + d;
                n.push({ p: q, t: t + d });
            }
        bord = n;
    }
    return '';
};
const achete = type => {
    const x = { ...G.newAnimal(type), adult: true, age: 1e6, p: 0 };
    state.animals.push(x);
    return x;
};
// sans les cœurs : un petit n'est pas moins bon parce qu'il vient de naître
const rang = x => (x.lg || 0) * 2 + G.elvNote(x).score - G.elvNote(x).parts.hearts;

function visite() {
    // le chien, sans se tromper deux jours sur trois
    while (G.elvJourReste() > 0) {
        const j = G.elvJeu();
        if (Math.random() < 0.33) for (const d of 'hhbbggddhb') if (!j.fini) G.elvPas('jour', d);
        if (!j.fini) G.elvRecommencer('jour');
        for (const d of solution(j.g)) G.elvPas('jour', d);
        bilan.troupeaux++;
    }
    if (G.elvMonter()) dit(`le chien passe au rang ${G.elvRang() + 1}`);
    if (G.elvAdopter()) dit('le second chien');
    if (G.elvConcoursPret()) {
        for (const d of solution(G.elvJeu('concours').g)) G.elvPas('concours', d);
        bilan.concours++;
    }
    // les demandes : une bête de la ferme, sinon on en achète jusqu'à trouver
    if (G.elvDemOpen())
        for (let i = G.elvDemandes().length - 1; i >= 0; i--) {
            const o = G.elvDemandes()[i];
            for (let n = 0; n < 3 && !G.elvPourDemande(o).length; n++) {
                achete(o.type);
                bilan.demAchat += ANIMALS[o.type].cost;
            }
            const x = G.elvPourDemande(o)[0];
            if (x && G.elvConfier(i, x.uid)) (bilan.demandes++, (bilan.demArgent += o.pay));
            else G.elvPasser(i);
        }
    for (let i = state.animals.length - 1; i >= 0; i--) if (!state.animals[i].lg && state.animals[i].type !== espece) state.animals.splice(i, 1);
    // le livre
    if (!G.elvLivreOpen()) return;
    if (!G.elvRace()) {
        const l = [achete(espece), achete(espece), achete(espece), achete(espece)].sort((x, y) => G.animalGain(y) - G.animalGain(x));
        G.elvFonder({ type: espece, name: 'Essai', vise: 'rich', uids: [l[0].uid, l[1].uid] });
        state.animals = state.animals.filter(x => x.lg);
        dit('la race est fondée');
    }
    const R = G.elvRace(),
        l = G.elvTroupeau().sort((x, y) => rang(y) - rang(x));
    // douze bêtes au plus : les moins avancées partent
    if (l.length > 12) {
        const garde = new Set(l.slice(0, 12).map(x => x.uid));
        state.animals = state.animals.filter(x => garde.has(x.uid) || !G.isAdult(x));
    }
    state.animals.forEach(x => (x.love = Math.min(5, (x.love || 0) + 0.34 * (3 / visites))));
    state.animals.forEach(x => (x.love = x.love > 4.9 ? 5 : x.love));
    if (G.elvRobeOpen() && G.elvRobes().length) {
        const n = {};
        l.slice(0, 6).forEach(x => (n[G.looksOf(x.g).color] = (n[G.looksOf(x.g).color] || 0) + 1));
        G.elvChoisirRobe(+Object.entries(n).sort((x, y) => y[1] - x[1])[0][0]);
    }
    if (jour % 10 === 0 && vu.jour !== jour) (vu.jour = jour), dit(`notes ${l.slice(0, 6).map(x => G.elvNote(x).score).join(' ')} · gènes ${l.slice(0, 6).map(x => G.animalGain(x)).join(' ')} · générations ${l.slice(0, 6).map(x => x.lg).join(' ')}`);
    for (const g of G.elvAEcrire()) {
        const m = state.money;
        G.elvEcrire(G.elvCandidates(g)[0].uid);
        bilan.prixPages += state.money - m;
        if (g % 2 === 0 || g === 1) dit(`page de la génération ${g}, notée ${R.pages.find(p => p.gen === g).note}`);
    }
    if (state.level >= 60 && l[0]) l[0].prize = 1; // un éleveur au Comice depuis longtemps
    while (G.elvEtapePrete()) {
        bilan.frais += G.elvEtapeNext().coins;
        G.elvFranchir();
        dit(`étape : ${R.etape} (${G.elvEtapeNext() ? '' : 'race reconnue '}notes ${l.slice(0, 5).map(x => G.elvNote(x).score).join(' ')})`);
    }
    if (mode === 'pre') {
        if (!G.birthsOn(0)) G.toggleBirths(0);
    } else {
        state.projects.breeding = { given: {}, done: true };
        for (let k = 0; k + 1 < l.length && G.breedFree(); k += 2) if (!G.breeding(l[k].uid) && !G.breeding(l[k + 1].uid)) G.startBreed(l[k].uid, l[k + 1].uid, null, G.animalTrait(l[k], 'rich') >= G.animalBase(l[k], 'rich') + 3 ? G.CORE_ANIMAL[Math.floor(Math.random() * G.CORE_ANIMAL.length)] : 'rich');
    }
}
for (let h = 0; h < jours * 24; h++) {
    jour = Math.floor(h / 24);
    now += 3600000;
    state.day += 13; // une heure de jeu : treize jours, soit une saison
    state.level = Math.max(state.level, niveau(h / 24));
    const n0 = state.animals.length;
    G.birthsTick();
    if (state.genetics) G.breedTick();
    state.animals.forEach(x => (x.adult = true)); // aucune bête ne met plus d'une heure à grandir
    bilan.naissances += state.animals.length - n0;
    if ([0, 5, 11, 14, 17].slice(0, visites).includes(h % 24)) visite();
}
console.log(`éleveur, ${mode}, ${espece}, graine ${graine}, niveau 100 en ${jours} jours, ${visites} visites par jour`);
journal.forEach(x => console.log('  ' + x));
console.log(' ', JSON.stringify({ ...bilan, reconnue: G.elvReconnue(), conditions: G.elvEtapeNext() && G.elvConditions().map(c => `${c.id} ${c.n}/${c.of}`) }));
