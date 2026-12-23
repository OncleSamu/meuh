// 1.250 : les dessins que leur cadre coupait (épis, anses, toits, palmes) sont ramenés dedans.
// Chaque ligne : décalage x, décalage y, échelle.
import { items, machines, ui } from '../kit.js';

const dans = ([x, y, k], inner) => `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;
const ramener = (reg, cadres) => {
    for (const [id, c] of Object.entries(cadres)) {
        const fn = reg[id];
        reg[id] = () => dans(c, fn());
    }
};

ramener(items, {
    barley: [3.2, 8, 0.9],
    rye: [2.2, 5, 0.93],
    squidSalad: [5.2, 0.2, 0.99],
    islandCoffee: [1.6, 4.2, 0.95],
    treeBirch: [1, 2.2, 0.97],
    genepiLiqueur: [0, 1.8, 1],
});
ramener(ui, {
    oaOmbre: [1, 5.8, 0.96],
    charcoalKiln: [1.2, 3.8, 0.96],
    champagneRack: [0, -1.8, 1],
    oaEnclos: [-2, 0.7, 0.98],
    hGalop: [2.5, 0, 1],
    jSansBete: [-0.8, -3.8, 1],
    jUneEspece: [1.2, 3.3, 0.92],
    jDort: [1.9, -0.9, 0.93],
    jUneBete: [0.4, -2.2, 0.98],
});
ramener(machines, {
    tajine: [2.4, 6.6, 0.92],
    kitchen: [1.3, 3.9, 0.96],
    berryKettle: [-2.5, 0, 1],
    pizzeria: [0.6, 2.8, 0.98],
});

// les plantes, par espèce et par stade ; les palmiers gardent la même taille jeunes et mûrs
const PLANTES = {
    'wheat:2': [2.3, 6.8, 0.92],
    'barley:2': [2.3, 7, 0.92],
    'rye:2': [-3.2, 4, 0.97],
    'sugarcane:2': [0.4, 3, 0.98],
    'artichoke:2': [3, 5.6, 0.9],
    'cauliflower:2': [3, 5.6, 0.9],
    'coconut:1': [1.4, 6.5, 0.95],
    'coconut:2': [1.4, 6.5, 0.95],
    'papaya:1': [0.6, 5, 0.97],
    'papaya:2': [0.6, 5, 0.97],
};
export const cadrePlante = (id, stage, inner) => (PLANTES[`${id}:${stage}`] ? dans(PLANTES[`${id}:${stage}`], inner) : inner);
