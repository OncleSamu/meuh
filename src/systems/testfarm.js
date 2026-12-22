// 1.200 : Générateur de ferme de test niveau 100 (déclenché uniquement via le raccourci ultra-secret).
// Pure vis-à-vis de l'état courant : construit la ferme dans un état temporaire puis renvoie le JSON prêt pour replaceSave().
import { state, newState, setState, createEmptyPlot } from '../core/state.js';
import { now } from '../core/clock.js';
import { ITEMS } from '../data/items.js';
import { GRID } from '../data/farm.js';
import { randomId } from '../art/habitants.js';
import { PROJECTS } from '../data/village.js';
import { MACHINES } from '../data/machines.js';
import { DOMAINE, WORKS } from '../data/domaine.js';
import { VINE_TERROIRS } from '../data/domwine.js';
import { newMachine } from './workshop.js';
import { ensureOrchard } from './orchard.js';
import { ensurePastures } from './pastures.js';
import { ensureIsland } from './island.js';
import { ensureOasis } from './oasis.js';
import { ensureNord } from './nord.js';
import { ensureAsie } from './asie.js';
import { ensureCave } from './cave.js';
import { ensureCounter } from './counter.js';
import { ensureTable } from './table.js';
import { ensureGenetics, wildPlant } from './genetics.js';
import { ensureFromagerie } from './fromagerie.js';
import {
    ensureDomWine,
    setDomWineDraft,
    startDomWineVat,
    collectDomWineVat,
    addToOenotheque,
} from './domwine.js';
import {
    ensurePatisserie,
    loadPatClassic,
    startPatSlot,
    collectPatSlot,
    setSalonPatSlot,
    saveCurrentPatRecipe,
    setPatDraft,
} from './patisserie.js';

export function buildTestFarm100() {
    const prev = state;
    const keepSettings = prev && prev.settings ? JSON.parse(JSON.stringify(prev.settings)) : {};
    const T = now();

    const s = newState();
    s.settings = { ...s.settings, ...keepSettings };
    s.level = 100;
    s.xp = 0;
    s.money = 50_000_000;
    s.day = 90;
    s.year = 12;
    s.lastSeen = T;
    s.lastSave = T;
    s.stats.earnedRun = 80_000_000;
    s.stats.earned = 250_000_000;
    s.prestige = { rubans: 50 };
    s.renown = 120;
    s.tutorial = { step: 0, done: true };
    s.me = { ...((prev && prev.me) || {}), look: (prev && prev.me && prev.me.look) || randomId(7), farm: 'Domaine Niveau 100' };
    s.barn = { ...(s.barn || {}), lvl: 150 }; // assez de place pour les 30 exemplaires de chaque produit
    s.tips = {
        ...(s.tips || {}),
        house: true,
        field: true,
        animals: true,
        machines: true,
        market: true,
        barn: true,
        cave: true,
        domaine: true,
        theme: true,
    };

    // Tout le champ débloqué
    s.grid = Array.from({ length: GRID.maxPlots }, (_, i) => ({ ...createEmptyPlot(i), isUnlocked: true }));

    // Tous les chantiers du village & contrées terminés
    for (const id of Object.keys(PROJECTS)) s.projects[id] = { done: true };

    // Toutes les dépendances et grands travaux du Domaine montés
    for (const id of Object.keys(DOMAINE)) s.domaine[id] = 4;
    for (const id of Object.keys(WORKS)) s.works[id] = 3;

    // Toutes les machines d'atelier disponibles
    s.machines = Object.keys(MACHINES).map(id => newMachine(id));

    // Inventaire généreux de tous les objets du jeu (×30 chacun, ×80 pour les bases culinaires)
    for (const id of Object.keys(ITEMS)) s.inventory[id] = 30;
    for (const id of ['egg', 'cream', 'butter', 'sugar', 'grape', 'milk', 'wheat', 'flour', 'almond', 'vanilla', 'strawberry', 'raspberry', 'darkChoc']) {
        if (ITEMS[id]) s.inventory[id] = 80;
    }

    try {
        setState(s);
        ensureOrchard();
        ensurePastures();
        ensureIsland();
        ensureOasis();
        ensureNord();
        ensureAsie();
        ensureCave();
        ensureCounter();
        ensureTable();
        ensureFromagerie();

        // 2 cépages génétiques du Labo prêts pour le Chai (schéma complet de variété fixée)
        ensureGenetics();
        const makeGrapeVar = (id, name, gen, boosts) => {
            const g = wildPlant('grape');
            for (const [k, val] of Object.entries(boosts)) {
                if (g.t[k]) {
                    g.t[k] = [
                        [val, 1],
                        [val, 1],
                    ];
                }
            }
            return {
                id,
                kind: 'plant',
                base: 'grape',
                auto: name,
                name,
                g,
                gen,
                fixed: true,
                analyzed: true,
                mut: false,
                born: T - 3600 * 1000,
            };
        };
        state.genetics.vars.gv1 = makeGrapeVar('gv1', 'Pinot d’Or', 3, { sweet: 5, yield: 4 });
        state.genetics.vars.gv2 = makeGrapeVar('gv2', 'Muscat Royal', 4, { sweet: 4, sour: 3, hardy: 4 });
        state.genetics.seeds.gv1 = 15;
        state.genetics.seeds.gv2 = 15;
        state.genetics.stock.gv1 = 25;
        state.genetics.stock.gv2 = 25;

        // ---------------- Grand Domaine Viticole ----------------
        const D = ensureDomWine();
        for (const tr of VINE_TERROIRS) {
            D.grapes[tr.id] = 40;
            D.lots[tr.id] = { precoce: 10, tardive: 12 };
            const growMs = tr.growSec * 1000;
            let plantedAt = T - Math.round(growMs * 0.45);
            let harvests = 10;
            if (tr.id === 'calcaire') {
                plantedAt = T - Math.round(growMs * 1.55); // Vendanges tardives prêtes
                harvests = 32; // Vignes centenaires
            } else if (tr.id === 'argile') {
                plantedAt = T - Math.round(growMs * 1.05); // Maturité optimale prête
                harvests = 16; // Vieilles vignes
            } else if (tr.id === 'galets') {
                plantedAt = T - Math.round(growMs * 0.72); // Vendange précoce prête
                harvests = 10;
            }
            D.plots[tr.id] = { unlocked: true, plantedAt, harvests };
        }

        // 3 Grands Crus découverts + stock + Œnothèque + 2 cuves actives (1 prête, 1 à Soutirer)
        setDomWineDraft({
            family: 'white',
            blend: [{ src: 't:calcaire', pct: 100 }],
            harvest: 'maturite',
            touch: null,
            method: 'direct',
            vessel: 'inox',
            toast: 'light',
            bottle: 'bourguignonne',
            glass: 'emeraude',
            seal: 'cireOr',
            labelShape: 'ecusson',
            paper: 'creme',
            crest: 'grappe',
            yearFmt: 'cal',
            customYear: '',
            name: 'Clos Calcaire',
        });
        startDomWineVat(0);
        if (D.vats[0]) {
            D.vats[0].endAt = T - 1000;
            collectDomWineVat(0);
        }

        setDomWineDraft({
            family: 'rose',
            blend: [{ src: 't:argile', pct: 100 }],
            harvest: 'precoce',
            touch: null,
            method: 'direct',
            vessel: 'inox',
            toast: 'light',
            bottle: 'alsace',
            glass: 'clair',
            seal: 'capsule',
            labelShape: 'classique',
            paper: 'creme',
            crest: 'soleil',
            yearFmt: 'an',
            customYear: '',
            name: 'Rosé d’Été',
        });
        startDomWineVat(0);
        if (D.vats[0]) {
            D.vats[0].endAt = T - 1000;
            collectDomWineVat(0);
        }

        setDomWineDraft({
            family: 'red',
            blend: [
                { src: 't:volcan', pct: 65 },
                { src: 't:galets', pct: 35 },
            ],
            harvest: 'tardive',
            touch: 'cherry',
            method: 'maceration',
            vessel: 'foudre',
            toast: 'strong',
            bottle: 'magnum',
            glass: 'noir',
            seal: 'cireRouge',
            labelShape: 'arche',
            paper: 'velours',
            crest: 'couronne',
            yearFmt: 'roman',
            customYear: '',
            name: 'Magnum du Volcan',
        });
        startDomWineVat(0);
        if (D.vats[0]) {
            D.vats[0].cared = true;
            D.vats[0].q = 3;
            D.vats[0].endAt = T - 1000;
            collectDomWineVat(0);
        }

        const wineIds = Object.keys(D.creations);
        if (wineIds[0]) addToOenotheque(wineIds[0]);

        setDomWineDraft({
            family: 'champagne',
            blend: [
                { src: 't:calcaire', pct: 70 },
                { src: 't:altitude', pct: 30 },
            ],
            harvest: 'precoce',
            touch: 'yuzu',
            method: 'lattes',
            vessel: 'acacia',
            toast: 'light',
            bottle: 'champenoise',
            glass: 'emeraude',
            seal: 'muselet',
            labelShape: 'ecusson',
            paper: 'dore',
            crest: 'etoile',
            yearFmt: 'an',
            customYear: '',
            name: 'Bulles d’Altitude',
        });
        startDomWineVat(0);
        if (D.vats[0]) D.vats[0].endAt = T - 1000;
        startDomWineVat(1);

        D.orders = [
            {
                id: 'dwo_t1',
                vid: 'octave',
                qty: 2,
                reqs: [{ kind: 'family', val: 'white', text: 'Blanc sec' }],
                expiresAt: T + 3600 * 1000 * 6,
            },
            {
                id: 'dwo_t2',
                vid: 'margaux',
                qty: 1,
                reqs: [
                    { kind: 'family', val: 'red', text: 'Rouge de garde' },
                    { kind: 'bottle', val: 'magnum', text: 'Format Magnum' },
                ],
                expiresAt: T + 3600 * 1000 * 6,
            },
        ];

        // ---------------- La Haute Pâtisserie ----------------
        const P = ensurePatisserie();
        for (const clId of ['fraisier', 'tarteCitron', 'pieceMariage']) {
            loadPatClassic(clId);
            startPatSlot(0);
            if (P.slots[0]) {
                P.slots[0].cared = true;
                P.slots[0].q = 3;
                P.slots[0].endAt = T - 1000;
                collectPatSlot(0);
            }
        }
        const patIds = Object.keys(P.creations);
        if (patIds[0]) setSalonPatSlot(0, patIds[0]);
        if (patIds[2]) setSalonPatSlot(1, patIds[2]);

        loadPatClassic('foretNoire');
        saveCurrentPatRecipe();
        loadPatClassic('framboisier');
        saveCurrentPatRecipe();

        startPatSlot(0);
        if (P.slots[0]) P.slots[0].endAt = T - 1000;
        loadPatClassic('opera');
        startPatSlot(1);

        setPatDraft({
            shape: 'entremet',
            base: 'pistachio',
            cream: 'vanilla',
            inserts: ['strawberry', 'passionFruit'],
            glazeStyle: 'miroir',
            glazeCol: 'rubis',
            decors: ['macarons', 'feuilleOr'],
            stand: 'dore',
            name: '',
        });

        P.orders = [
            {
                id: 'pto_t1',
                vid: 'odette',
                ceremony: 'mariage',
                title: 'Mariage au village',
                mult: 2.1,
                renom: 2,
                qty: 1,
                reqs: [
                    { kind: 'shape', val: 'pieceMontee', text: 'Pièce montée' },
                    { kind: 'insert', val: 'strawberry', text: 'Insert Fraise' },
                ],
                expiresAt: T + 3600 * 1000 * 6,
            },
            {
                id: 'pto_t2',
                vid: 'clara',
                ceremony: 'anniv',
                title: 'Gâteau d’anniversaire',
                mult: 1.85,
                renom: 1,
                qty: 2,
                reqs: [
                    { kind: 'shape', val: 'tarte', text: 'Tarte' },
                    { kind: 'glazeStyle', val: 'meringue', text: 'Meringué' },
                ],
                expiresAt: T + 3600 * 1000 * 6,
            },
        ];

        state.lastSeen = T;
        state.lastSave = T;
        return JSON.stringify(state);
    } finally {
        setState(prev);
    }
}
