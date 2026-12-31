// Le pâturage : production, bébés, câlins et mangeoires.
import { blessing } from './bienfaits.js';
import { state, scaleLvl } from '../core/state.js';
import { now } from '../core/clock.js';
import { viewShown } from '../core/view.js';
import { emit, toast, sfx, buzz, burst, float, fly, squish } from '../core/bus.js';
import { ANIMALS, GROW, NAMES, MAX_STACK, MAX_FOOD, EXTRA_DROP } from '../data/animals.js';
import { ITEMS } from '../data/items.js';
import { BALANCE } from '../data/progress.js';
import { rank, speedMult, rollYield, addXp, earn } from './player.js';
import { starAnimalMult } from './surprises.js';
import { alpineMult, themeAnimalMult, isAway } from './port.js';
import { masterySpeed, addMastery } from './mastery.js';
import { tip } from './tips.js';
import { collect } from './book.js';
import { EXTRAS_181 } from '../data/ajouts/seconds.js';
// 1.81 : les seconds produits nouveaux (Mamie en parle au premier)
const NEW_EXTRAS = new Set(Object.values(EXTRAS_181));
import { barnBlocked, rollRare } from './barn.js';
import { fmt } from '../core/format.js';
import {
    harvestVariety,
    raceProd,
    wildAnimal,
    animalSpeedGene,
    animalYieldGene,
    animalQuality,
    animalSaves,
    animalCurious,
    animalDocile,
    animalSocial,
} from './genetics.js';
import { addQuality, ascend } from './farm.js';
import { wishAnimals } from './night.js';
import { troughBonus } from './buildings.js';
import { assocMult } from './herdbook.js';
import { oasisBeastMult } from './oasis.js';
import { nordBeastMult, nordBeastMultOffline } from './nord.js';
import { asieBeastMult } from './asie.js';
import { kidFx } from './family.js';
import { pastureHoney, takePots } from './honey.js';
import { reineSpeed } from './reinefx.js';
import { comiceAnimalMult, comiceQualityBoost, withComiceCache } from './comice.js';
import { showHorseAnimalMult, showHorseQualityBoost } from './showfx.js';
import { scentMult, ambOn } from './lantern.js';
import { elvMult, elvPlus, elvQualite, elvSobre } from './eleveur.js';

export const maxFood = () => MAX_FOOD + rank('trough') * 2 + troughBonus();
export const isAdult = a => a.adult !== false;
export const animalMult = a =>
    (1 + rank('fed') * 0.08) *
    (1 + ((a && a.love) || 0) * 0.04 + (a ? animalDocile(a) + animalSocial(a) : 0)) *
    starAnimalMult(a) *
    alpineMult(a) *
    themeAnimalMult() *
    (a ? animalSpeedGene(a) : 1) *
    assocMult(a) *
    oasisBeastMult(a) *
    nordBeastMult(a) *
    asieBeastMult(a) *
    kidFx('animals') * // 1.124 : un enfant de la famille aide aux bêtes
    scentMult('boreal') * // 1.236 : la bougie de la lanterne
    elvMult(a) * // la ferme de l'éleveur : le chien, le caractère du troupeau, la race
    comiceAnimalMult(a) * // 1.179 : bête primée, aura de championne, Palmarès et Foin d'or
    showHorseAnimalMult(a); // 1.180 : cheval titré et Palmarès hippique
export const animalTime = a => ANIMALS[a.type].time / (speedMult() * (1 + blessing('beasts')) * animalMult(a) * masterySpeed(ANIMALS[a.type].prodId));
export const growLeft = a => Math.max(0, (GROW[a.type] - (a.age || 0)) / (rank('nursery') ? 2 : 1) / speedMult());
export const growPct = a => Math.min(1, (a.age || 0) / GROW[a.type]);
export const prodPct = a => Math.min(1, (a.prodProgress || 0) / animalTime(a));
// une bête qui travaille : adulte, en forme, nourrie et pas encore pleine
// 1.89 : des abeilles à qui l'on a dit de ne pas faire de miel
export const isResting = a => a.type === 'bees' && !!a.rest;
export const isBusy = a => isAdult(a) && !a.sick && !isAway(a) && !isResting(a) && a.food > 0 && a.stack < MAX_STACK;
export function toggleBeeRest(uid) {
    const a = state.animals.find(x => x.uid === uid);
    if (!a || a.type !== 'bees') return false;
    a.rest = !a.rest;
    return true;
}
export const animalCount = type => state.animals.filter(a => a.type === type).length;

export function pickName(type) {
    const used = new Set(state.animals.map(a => a.name));
    const free = NAMES[type].filter(n => !used.has(n));
    const list = free.length ? free : NAMES[type];
    return list[Math.floor(Math.random() * list.length)];
}

export function newAnimal(type) {
    const G = state.genetics;
    return {
        type,
        food: 0,
        prodProgress: 0,
        stack: 0,
        adult: false,
        age: 0,
        name: pickName(type),
        love: 0,
        petDay: 0,
        produced: 0,
        uid: 'a' + (G ? G.next++ : Date.now()),
        g: wildAnimal(type, true),
        gen: 0,
    };
}

export function ensureAnimalData() {
    state.animals.forEach(a => {
        if (a.adult === undefined) a.adult = true;
        if (!a.name) a.name = pickName(a.type);
        a.love = a.love || 0;
        a.produced = a.produced || 0;
    });
}

// Mangeoire automatique : un animal affamé se sert dans le stock de nourriture
export function autoFeed(a) {
    if (!state.upgrades.feeder || a.food > 0 || state.inventory.feed <= 0) return;
    const n = Math.min(maxFood(), state.inventory.feed);
    a.food += n;
    state.inventory.feed -= n;
}

export function collectAnimal(a) {
    if (a.stack <= 0 || barnBlocked()) return 0;
    const d = ANIMALS[a.type];
    let qty = a.stack * rollYield('animal');
    if (Math.random() < animalYieldGene(a)) qty++;
    qty += elvPlus(a);
    // vœu d'étoile filante : le double pendant 10 minutes
    if (wishAnimals()) qty *= 2;
    state.inventory[d.prodId] += qty;
    // 1.82 : la page Élevage du livre
    collect('a_' + d.prodId);
    // de bons gènes (+ bête primée, Palmarès Comice & cheval titré) donnent des produits de qualité
    const q = elvQualite(a, showHorseQualityBoost(a, comiceQualityBoost(a, ascend(d.prodId, animalQuality(a)))));
    if (q) addQuality(d.prodId, q, qty);
    // 1.63 : le lait d'une race fixée garde sa race (pour les fromages de race)
    if (a.race && state.genetics && state.genetics.races[a.race]) harvestVariety(raceProd(a.race, d.prodId), qty, q);
    a.produced = (a.produced || 0) + qty;
    state.stats.collected += qty;
    addMastery(d.prodId, qty);
    // une bête qui a fait la transhumance donne aussi du lait d'alpage
    if (a.alpine && (a.type === 'cow' || a.type === 'goat' || a.type === 'buffalo')) state.inventory.alpineMilk += Math.ceil(qty / 2);
    // la ruche d'élevage donne aussi un peu de miel
    if (a.type === 'bees') {
        // 1.67 : les ruches du pré butinent tout le champ : la fleur qui domine donne son nom au miel
        const n = Math.floor(Math.ceil(qty / 2) * reineSpeed('farm') + Math.random()),
            [k1 = 'all', k2] = pastureHoney().kinds;
        takePots('farm', k2 && n > 1 ? { [k1]: Math.ceil(n / 2), [k2]: Math.floor(n / 2) } : { [k1]: n });
    }
    // 1.3.2 : de temps en temps, un produit pour le saloir.
    // 1.81 : plus souvent (ration d'engraissement, « Bon éleveur ») et de la même qualité que le produit ramassé
    let extra = 0;
    if (d.extra) {
        const ch = EXTRA_DROP.chance + EXTRA_DROP.gene * animalYieldGene(a) + (meatRationOn(a) ? EXTRA_DROP.ration : 0) + EXTRA_DROP.skill * rank('meaty');
        for (let k = 0; k < a.stack; k++) if (Math.random() < ch) extra++;
        if (extra) {
            state.inventory[d.extra] = (state.inventory[d.extra] || 0) + extra;
            if (NEW_EXTRAS.has(d.extra)) tip('secondProducts');
            if (d.extra !== 'fertilizer') collect('a_' + d.extra);
            // le compost (cheval, ânesse) n'a ni qualité ni maîtrise
            if (d.extra !== 'fertilizer') {
                if (q) addQuality(d.extra, q, extra);
                addMastery(d.extra, extra);
            }
        }
    }
    // 1.22 : une bête curieuse trouve parfois un petit trésor
    if (animalCurious(a)) rollRare(1);
    const xp = d.xp * a.stack;
    a.stack = 0;
    return { qty, xp, extra, extraId: d.extra };
}

// 1.81 : la ration d'engraissement, à la main (outil du bas) : 2 h de viande bien plus fréquente
export const meatRationOn = a => !!a && (a.ration || 0) > Date.now();
export const meatRationLeftMs = a => Math.max(0, (a && a.ration ? a.ration : 0) - Date.now());
export function giveMeatRation(a, at) {
    const d = ANIMALS[a.type];
    if (!d.extra) {
        toast(`${d.name} : pas de viande ni de second produit à espérer`, ['item', 'ration']);
        sfx('error');
        return false;
    }
    if ((state.inventory.ration || 0) <= 0) {
        toast('Plus de ration : le moulin en fait avec du maïs et une betterave, le magasin en vend', ['item', 'ration']);
        sfx('error');
        return false;
    }
    state.inventory.ration--;
    a.ration = Math.max(Date.now(), a.ration || 0) + EXTRA_DROP.rationHours * 3600000;
    sfx('feed');
    burst(at, 'crumbs', 9, 10);
    buzz(8);
    float(at, ['+2 h', ['item', 'ration']], '', -30);
    return true;
}

// Un appui sur une bête : ramasser sa production, sinon la nourrir (un repas).
// Avec l'outil nourriture en main, on nourrit toujours. La fiche s'ouvre par un appui long (interface).
export function tapAnimal(i, at) {
    const a = state.animals[i],
        d = ANIMALS[a.type];
    if (state.selectedTool === 'ration') {
        if (giveMeatRation(a, at)) squish(at);
        return true;
    }
    if (a.stack > 0 && state.selectedTool !== 'feed') {
        if (barnBlocked()) return;
        const r = collectAnimal(a);
        rollRare(BALANCE.rareDrop, at);
        sfx('harvest');
        sfx(a.type);
        buzz(12);
        burst(at, 'sparkle', 7, -20);
        float(at, [`+${r.qty}`, ['item', d.prodId], ...(r.extra ? [` +${r.extra}`, ['item', r.extraId]] : [])], '', -36);
        fly(at, d.prodId, r.qty);
        addXp(r.xp, at);
    } else {
        if (a.food >= maxFood()) {
            float(at, ['Repu !'], '', -30);
            sfx(a.type);
            return;
        }
        if (state.inventory.feed <= 0) {
            toast('Plus de nourriture : achetez-en au magasin ou au moulin', ['item', 'feed']);
            sfx('error');
            return;
        }
        state.inventory.feed--;
        a.food++;
        sfx('feed');
        burst(at, 'crumbs', 7, 10);
        buzz(6);
        float(at, ['+1', ['item', 'feed']], '', -30);
    }
    squish(at);
    return true;
}

// ce que « Nourrir » et « Ramasser » ont à faire : les mangeoires qui ont de la place, les produits au sol
export const hungryN = () => state.animals.filter(a => a.food < maxFood()).length;
export const productsN = () => state.animals.reduce((a, x) => a + x.stack, 0);
export function feedAll(at) {
    if (!state.animals.length) {
        toast('Aucun animal pour le moment');
        return 0;
    }
    let used = 0,
        progress = true;
    while (progress && state.inventory.feed > 0) {
        progress = false;
        for (const a of state.animals) {
            if (state.inventory.feed <= 0) break;
            if (a.food < maxFood()) {
                a.food++;
                state.inventory.feed--;
                used++;
                progress = true;
            }
        }
    }
    if (used) {
        sfx('feed');
        buzz(10);
        emit('animalsFx', 'crumbs');
        toast(`${used} repas distribué${used > 1 ? 's' : ''}`, ['item', 'feed']);
    } else {
        toast(state.inventory.feed <= 0 ? 'Plus de nourriture : achetez-en au magasin' : 'Toutes les mangeoires sont pleines', ['item', 'feed']);
        squish(at);
    }
    return used;
}

export function collectAll(at) {
    const totals = {};
    let xp = 0;
    state.animals.forEach((a, k) => {
        const r = collectAnimal(a);
        if (r) {
            rollRare(BALANCE.rareDrop, at);
            const id = ANIMALS[a.type].prodId;
            totals[id] = (totals[id] || 0) + r.qty;
            if (r.extra) totals[r.extraId] = (totals[r.extraId] || 0) + r.extra;
            xp += r.xp;
            emit('animalFx', { i: k, item: id });
        }
    });
    const keys = Object.keys(totals);
    if (keys.length) {
        sfx('harvest');
        buzz(15);
        float(
            at,
            keys.flatMap(k => [`+${totals[k]}`, ['item', k]]),
            '',
            -20,
        );
        addXp(xp, at);
    } else {
        toast('Rien à ramasser');
        squish(at);
    }
    return keys.length;
}

export function petAnimal(i, at) {
    const a = state.animals[i];
    if (!a || a.petDay === state.day || a.love >= 5) return false;
    a.petDay = state.day;
    a.love = Math.min(5, a.love + (ambOn('sieste') ? 2 : 1)); // 1.236 : Sieste au pré
    state.stats.pets++;
    sfx(a.type);
    sfx('pop');
    buzz(15);
    emit('hearts', { at, n: 4 });
    addXp(5 + scaleLvl() * 2, at);
    return true;
}

export function feedOne(i, at) {
    const a = state.animals[i];
    if (!a) return false;
    if (a.food >= maxFood()) {
        toast('Sa mangeoire est déjà pleine', ['item', 'feed']);
        sfx('click');
        return false;
    }
    if (state.inventory.feed <= 0) {
        toast('Plus de nourriture : achetez-en au magasin ou au moulin', ['item', 'feed']);
        sfx('error');
        return false;
    }
    state.inventory.feed--;
    a.food++;
    sfx('feed');
    buzz(6);
    burst(at, 'crumbs', 7, 20);
    return true;
}

export function renameAnimal(i, name) {
    const a = state.animals[i],
        n = (name || '').trim().slice(0, 16);
    if (!a || !n) return false;
    a.name = n;
    return true;
}

// les petits grandissent
export function growTick(dt, quiet) {
    const mult = (rank('nursery') ? 2 : 1) * speedMult();
    let grew = false;
    state.animals.forEach(a => {
        if (isAdult(a)) return;
        a.age = (a.age || 0) + dt * mult;
        if (a.age >= GROW[a.type]) {
            a.adult = true;
            grew = true;
            if (!quiet) {
                const f = a.type === 'chicken' || a.type === 'cow' ? 'e' : '';
                toast(`${a.name} est devenu${f} grand${f} : place à la production !`, ['animal', a.type]);
                sfx(a.type);
            }
        }
    });
    return grew;
}

// une seconde au pâturage
export function animalsTick() {
    let changed = false;
    withComiceCache(() => {
        state.animals.forEach(anim => {
            autoFeed(anim);
            if (!isAdult(anim) || anim.sick || isAway(anim) || isResting(anim) || anim.food <= 0 || anim.stack >= MAX_STACK) return;
            const req = animalTime(anim);
            if (!Number.isFinite(req)) return;
            anim.prodProgress++;
            if (anim.prodProgress < req) return;
            anim.prodProgress = 0;
            anim.stack++;
            if (!animalSaves(anim) && !elvSobre(anim)) anim.food--;
            changed = true;
            if (viewShown('animals')) sfx('pop');
        });
    });
    if (growTick(1)) changed = true;
    return changed;
}

// pendant l'absence : renvoie le nombre de produits prêts et de bêtes affamées
export function animalsOffline(elapsed) {
    let products = 0,
        hungry = 0;
    withComiceCache(() => {
        state.animals.forEach(anim => {
            // jeu fermé : la nuit de gel compte pour sa part de la journée, quelle que soit l'heure du retour
            const cur = nordBeastMult(anim);
            const timeReq = animalTime(anim) * (cur ? cur / nordBeastMultOffline(anim) : 1);
            if (!Number.isFinite(timeReq)) return;
            let t = elapsed;
            autoFeed(anim);
            while (isAdult(anim) && !anim.sick && !isAway(anim) && !isResting(anim) && anim.food > 0 && anim.stack < MAX_STACK) {
                const need = Math.max(1, timeReq - anim.prodProgress);
                if (t >= need) {
                    t -= need;
                    anim.prodProgress = 0;
                    anim.stack++;
                    if (!animalSaves(anim) && !elvSobre(anim)) anim.food--;
                    products++;
                    autoFeed(anim);
                } else {
                    anim.prodProgress += t;
                    break;
                }
            }
            if (isAdult(anim) && !isResting(anim) && anim.food === 0 && anim.stack < MAX_STACK) hungry++;
        });
    });
    return { products, hungry };
}

// texte du nombre produit depuis l'arrivée de la bête
export function producedText(a) {
    const p = ITEMS[ANIMALS[a.type].prodId];
    const many = a.produced > 1;
    return `${fmt(a.produced)} ${p.name.toLowerCase()}${many && !p.name.endsWith('s') && p.id !== 'milk' && p.id !== 'wool' ? 's' : ''} produit${many ? 's' : ''} depuis son arrivée`;
}

// ---------------- 1.8.2 : vendre une bête ----------------
// la moitié de son prix d'achat ; plus pour une bête d'exception ou de race, moins pour un bébé
export function animalSalePrice(a) {
    if (!a) return 0;
    let p = ANIMALS[a.type].cost * 0.5;
    if (a.star) p *= 1.5;
    if (a.race) p *= 1.3;
    if (!isAdult(a)) p *= 0.6;
    return Math.max(5, Math.round(p / 5) * 5);
}
// pas pendant la transhumance, ni quand elle fait un petit à l'étable de sélection, ni en concours/rando/retraite
const horseRec = a => (a && a.type === 'horse' && state.haras && state.haras.h && state.haras.h[a.uid]) || null;
export const animalSellBlock = a => {
    if (!a) return 'introuvable';
    if (a.pawn) return 'Elle passe la journée au casino';
    if (isAway(a)) return 'Elle est en transhumance';
    if (state.casino && state.casino.gage && state.casino.gage.uid === a.uid) return 'Elle est en gage au casino';
    if (a.trip) return 'Il est parti en caravane';
    if (state.genetics && state.genetics.breeds && state.genetics.breeds.some(b => b.a === a.uid || b.b === a.uid))
        return 'Elle fait un petit à l’étable de sélection';
    const hr = horseRec(a);
    if (hr) {
        if (hr.rando && hr.rando.until > now()) return 'Ce cheval est en randonnée';
        if (hr.retired) return 'Ce cheval est à la retraite au haras';
    }
    const sh = state.show;
    if (sh && ((sh.entries || []).some(e => e.uid === a.uid) || (sh.gp && sh.gp.uid === a.uid))) return 'Ce cheval est inscrit à un concours';
    return '';
};
export function sellAnimal(i, at) {
    const a = state.animals[i];
    const why = animalSellBlock(a);
    if (why) {
        toast(why, ['ui', 'flowers']);
        sfx('error');
        return false;
    }
    // 1.149 : rendre l'équipement éventuel du cheval avant la vente
    const hr = horseRec(a);
    if (hr && hr.eq) {
        for (const item of Object.values(hr.eq)) {
            if (item) state.inventory[item] = (state.inventory[item] || 0) + 1;
        }
        hr.eq = {};
    }
    // ce qu'elle a produit part d'abord à la grange
    if (a.stack > 0) collectAnimal(a);
    const price = animalSalePrice(a);
    state.animals.splice(i, 1);
    earn(price, at);
    state.stats.animalsSold = (state.stats.animalsSold || 0) + 1;
    sfx('coin');
    buzz(12);
    toast(
        `${a.name} est vendu${a.type === 'cow' || a.type === 'goat' || a.type === 'chicken' || a.type === 'ewe' || a.type === 'guinea' || a.type === 'ostrich' || a.type === 'mohairGoat' ? 'e' : ''} : ${fmt(price)} pièces`,
        ['animal', a.type],
    );
    return price;
}
