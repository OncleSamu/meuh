// 1.218 : les ingrédients d'une confiserie se voient dans la matière, en morceaux : éclats de noix, zestes, baies, feuilles, grains, dés de fruit.
import { tone } from './garnir.js';

const INK = '#3a2618';
const SETS = {
    noix: 'almond hazelnut walnut pistachio chestnut cashew peanut cembro ginkgo argan praline coconut nutmeg chickpea soy',
    feve: 'cacao coffee greenCoffee carob darkChoc tamarind date redBean favaBean',
    zeste: 'orange lemon lime mandarin grapefruit bitterOrange citron yuzu kumquat cinnamon ginger banana espelette islandChili pepper carrot',
    feuille: 'mint basil tea lavender tiare genepi hibiscus orchid waterLily chamomile patchouli thyme lemongrass spruce coriander hemp sunflower flax spinach lettuce cabbage fennel',
    grain: 'vanilla sesame cumin peppercorn saffron cardamom turmeric mustard espelettePowder brownSugar wheat barley oat rye rice buckwheat sorghum lentil corn cotton sugarcane champagne rum cider orangeBlossomWater juniper',
    baie: 'strawberry raspberry cherry blueberry blackberry blackcurrant mulberry lingonberry cloudberry seaBuckthorn rowan crabapple birdCherry elderberry aronia pomegranate grape olive jujube',
};
const FAMILY = {};
for (const [f, l] of Object.entries(SETS)) for (const id of l.split(' ')) FAMILY[id] = f;

// la teinte du morceau quand celle du fruit entier tromperait (chair, zeste confit, noix décortiquée)
const TINT = {
    almond: '#e6bd80', hazelnut: '#d69a55', walnut: '#dcab62', pistachio: '#a4cf5c', chestnut: '#c07a3c', coconut: '#fff8ea', nutmeg: '#a8703c',
    orange: '#ff9a2a', lime: '#9ddb48', yuzu: '#f7cf3a', bitterOrange: '#f0801e', cinnamon: '#b8703a', ginger: '#f2d58a', banana: '#ffe07a',
    coffee: '#7a4a28', cacao: '#8a4e2c', strawberry: '#e02440', blackberry: '#6a4aa8', blackcurrant: '#5a3a92', grape: '#9a6ad0', aronia: '#5c4a8c',
    elderberry: '#6a4a94', birdCherry: '#a8385e', juniper: '#5a78b8', peppercorn: '#5a463c', kiwi: '#8cc84a', fig: '#c2506e', plum: '#9a5cc0', mulberry: '#f6eed2',
    pear: '#dfe28a', apple: '#f6dc8c', nashi: '#f0d890', guava: '#ff9a98', melon: '#ffa650', watermelon: '#f8586c', avocado: '#b4d468', pricklyPear: '#f0567e',
    tiare: '#fffaf0', orchid: '#f2a4d4', tea: '#6fae4c', lavender: '#a07ae0', spruce: '#5aa05c', beet: '#c03a68', potato: '#f0d68c', champagne: '#f8dc7a', rum: '#f0c070',
};
export const teinte = id => TINT[id] || tone(id);

const DRAW = {
    noix: c =>
        `<path d="M-5 1 Q-4.4 -3.6 .4 -3.9 Q5 -3.6 5.4 -.2 L2.4 3.2 L-1 2.4 L-3 3.6Z" fill="${c}" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>` +
        `<path d="M-3 -.8 Q-1 -2.7 1.6 -2.5" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".6"/>`,
    feve: c =>
        `<ellipse rx="4.6" ry="3" fill="${c}" stroke="${INK}" stroke-width="1.15"/><path d="M-3.4 .4 Q-1 -1.3 .4 .1 Q1.8 1.3 3.6 -.3" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>` +
        '<path d="M-2.4 -1.5 L.2 -2" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".5"/>',
    zeste: c =>
        `<path d="M-5.4 1.6 Q-.6 -4.6 5.4 -.8 L4.6 2 Q-.2 -1.2 -3.6 3.6Z" fill="${c}" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>` +
        '<path d="M-3.4 .9 Q0 -2.4 3.6 -.7" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".55"/>',
    feuille: c =>
        `<path d="M-5 .6 Q-1.6 -4.2 5.2 -.6 Q.6 4.2 -5 .6Z" fill="${c}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M-3 .4 L3 -.3" stroke="${INK}" stroke-width=".8" stroke-linecap="round" opacity=".45"/>`,
    grain: c =>
        [[-3.6, -1.4, 20], [0.4, 1.6, -30], [3.6, -1.6, 60], [-1, -4, -10], [2.2, 4.4, 15]]
            .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="1.7" ry="1.15" transform="rotate(${r} ${x} ${y})" fill="${c}" stroke="${INK}" stroke-width=".75"/>`)
            .join(''),
    baie: c =>
        `<path d="M-4 -.6 Q-3.8 -4 -.2 -3.7 Q4 -4 4.1 -.2 Q4 3.8 .2 3.7 Q-3.9 3.6 -4 -.6Z" fill="${c}" stroke="${INK}" stroke-width="1.15"/>` +
        `<path d="M-1.8 1.4 Q0 2.6 2 1" fill="none" stroke="${INK}" stroke-width=".8" stroke-linecap="round" opacity=".4"/><ellipse cx="-1.4" cy="-1.7" rx="1.3" ry=".8" transform="rotate(-25 -1.4 -1.7)" fill="#fff" opacity=".65"/>`,
    de: c =>
        `<path d="M-4 -1.6 L.6 -3.8 L4.4 -1.4 L3.8 2.4 L-.8 3.8 L-4 1.6Z" fill="${c}" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>` +
        '<path d="M-3 -1.4 L.6 -3 L3.4 -1.3 L-.4 0Z" fill="#fff" opacity=".4"/>',
};

export const morceau = (id, x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${DRAW[FAMILY[id] || 'de'](teinte(id))}</g>`;
// des morceaux semés à des places données ; les ingrédients se relaient
export const semer = (ids, spots) => spots.map(([x, y, s, r], k) => morceau(ids[k % ids.length], x, y, s, r)).join('');
