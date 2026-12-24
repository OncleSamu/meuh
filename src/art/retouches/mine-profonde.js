// 1.254 : la mine en profondeur. Chaque strate a sa roche (carrière grise, galeries brunes, cavernes bleues, obsidienne),
// et le minerai se voit en gros morceaux : on reconnaît le fer, le cuivre, l'argent et l'or sans toucher la case.
import { F, HL, L, P, SHADOW, items, ui } from '../kit.js';

// c : la roche, dark : son ombre, light : sa lumière, line : ses arêtes ; geode : cavité, cristal, cristal clair, reflet
const HOST = {
    quarry: { c: '#a7adb4', dark: '#737a84', light: '#d3d8dd', line: '#6d747d', geode: ['#4c4a46', '#cfc7b2', '#f1ead8', '#fffdf4'] },
    gallery: { c: '#a87f5e', dark: '#70503a', light: '#d6b08c', line: '#6b4a34', geode: ['#4a2470', '#a45ce0', '#c99af6', '#f0dcff'] },
    crystal: { c: '#7390b4', dark: '#46608a', light: '#b0cbe6', line: '#3f5880', geode: ['#173c56', '#3fb6dc', '#8fe6f8', '#eafcff'] },
    abyss: { c: '#5d4a72', dark: '#35274a', light: '#9a83b4', line: '#2b1f3e', geode: ['#3a1012', '#e8582c', '#ffab48', '#fff0a8'] },
};
export const MINE_HOSTS = Object.keys(HOST);

const ROCK = 'M7 47 L10 30 L21 17 L38 14 L52 24 L57 44 L49 55 L17 56Z';
const body = h =>
    SHADOW(32, 58, 25, 3) +
    P(ROCK, h.c, 2.4) +
    F('M38 15 L51 24.6 L55.8 43.8 L48.4 53.8 L35 54.6 L45 40Z', h.dark, 0.6) +
    F('M11 30.4 L21.6 18.2 L37.4 15.4 L33 23 L19 27.6Z', h.light, 0.75);

// ce qui distingue la roche nue de chaque strate
const MARKS = {
    quarry: h => L('M11 31 L19 27.6 L33 23 L38 15 M33 23 L45 40 L55 43 M45 40 L36 54 M19 27.6 L23 42 L17 54', 1.5, h.line),
    // des lits de terre et de roche
    gallery: h =>
        L('M10.4 33 Q22 27 33 31 T54 32 M9 41 Q22 36 34 40.4 T56 41 M12 49 Q24 45 35 49 T52 50', 1.7, h.line) + L('M14 37 Q20 34.6 26 35.4 M36 45 Q42 46.6 47 45.4', 1.3, h.light),
    // de grandes facettes de glace
    crystal: h =>
        F('M19 27.6 L33 23 L27.6 40Z', '#cfe6f8', 0.85) +
        F('M27.6 40 L33 23 L45 40Z', h.light, 0.4) +
        F('M19 27.6 L27.6 40 L21 54 L17.4 54.6 L10 45Z', h.dark, 0.3) +
        L('M11 31 L19 27.6 L33 23 L38 15 M19 27.6 L27.6 40 L45 40 L33 23 M27.6 40 L21 54 M45 40 L55 43', 1.4, h.line),
    // l'obsidienne : des éclats lisses, et la braise au fond d'une fente
    abyss: h =>
        F('M19 28 L32 23.4 L27 41Z', h.light, 0.55) +
        F('M27 41 L32 23.4 L45 40Z', '#241833', 0.45) +
        L('M11 31 L19 28 L32 23.4 L38 15 M19 28 L27 41 L45 40 L32 23.4 M45 40 L55 43', 1.4, h.line) +
        L('M14 47 L21 44 L26 49 L34 46 L41 50', 3.6, '#2b1f3e') +
        L('M14 47 L21 44 L26 49 L34 46 L41 50', 1.8, '#ff8a3c'),
};
const rockArt = id => body(HOST[id]) + MARKS[id](HOST[id]);

// ---- les minerais : trois gros morceaux et deux éclats ----
const LUMPS = [
    ['M14 38 L17 29.6 L25 27.6 L29.6 34 L26.4 42 L18 43.4Z', 'M17 29.6 L25 27.6 L23 34 L14.6 37.6Z', 'M29.4 34 L26.4 42 L18 43.4 L23 38.6Z'],
    ['M31 27 L34.6 19 L43 20 L46.4 27.4 L41 33.4 L34 32.6Z', 'M34.6 19 L43 20 L39.6 26 L31.4 26.8Z', 'M46.2 27.4 L41 33.4 L34 32.6 L40 29.4Z'],
    ['M32 46 L35.6 38.4 L44.4 38 L49 44.6 L44.6 51.6 L36 51.4Z', 'M35.6 38.4 L44.4 38 L41 44 L32.4 45.6Z', 'M48.8 44.6 L44.6 51.6 L36 51.4 L42 47.6Z'],
];
const ORES = {
    coal: ['#33353e', '#6d7280', '#1b1c23'],
    iron: ['#c8602e', '#f0a074', '#84381a'],
    copper: ['#35a98c', '#8fe6cc', '#1c6c5a'],
    silver: ['#dfe8f2', '#ffffff', '#93a3b8'],
    gold: ['#f6c22c', '#fff2a0', '#bd7f12'],
};
const oreArt = (ore, id) => {
    const [c, hi, lo] = ORES[ore];
    return (
        body(HOST[id]) +
        LUMPS.map(([d, a, b]) => P(d, c, 1.9) + F(a, hi, 0.8) + F(b, lo, 0.65)).join('') +
        P('M21 48.4 L24.6 46.4 L27 49.6 L23.4 52Z', c, 1.4) +
        (ore === 'gold' || ore === 'silver' ? P('M51 9 L52.3 12.7 L56 14 L52.3 15.3 L51 19 L49.7 15.3 L46 14 L49.7 12.7Z', '#fffbe0', 1.3) : '')
    );
};

// ---- la veine : une bande qui traverse la roche, pierres et métal mêlés ----
const veinArt = id =>
    body(HOST[id]) +
    P('M9 40 L20 31 L29 34 L38 23 L52.6 25.4 L54.6 33 L42 34 L33 44.6 L22 42 L11 50Z', '#f6c22c', 2) +
    F('M10.4 40.6 L20.4 32.6 L29.4 35.4 L38.6 24.6 L51.4 26.6 L40 28.6 L31 39 L21 36.6Z', '#fff2a0', 0.8) +
    P('M17.6 38 L21.4 32 L25.6 37.6 L21.8 44Z', '#e8405c', 1.5) +
    P('M29.6 38.4 L33.6 31 L38 37 L33.8 44.6Z', '#4a8cf0', 1.5) +
    P('M41.6 29 L45.4 22.4 L49.6 28.4 L45.8 35Z', '#38c070', 1.5) +
    F('M21.4 33.8 L23.2 37 L20 37.6Z M33.6 33 L35.4 36.6 L31.8 37.4Z M45.4 24.4 L47.2 27.8 L43.6 28.4Z', '#fff', 0.75) +
    P('M14 9 L15.4 13 L19.4 14.4 L15.4 15.8 L14 19.8 L12.6 15.8 L8.6 14.4 L12.6 13Z', '#fffbe0', 1.4);

// ---- le rocher ouvert sur sa géode : la même que celle qu'on ramasse à cet étage ----
const geodeRock = id => {
    const [hole, c, hi, spark] = HOST[id].geode;
    return (
        body(HOST[id]) +
        P('M13 37 L19 25.4 L33 21.6 L46 28.4 L49 41 L38.6 51 L21.6 50Z', id === 'abyss' ? '#8a7a96' : '#efe8f2', 1.9) +
        P('M17 37 L22 28.2 L33 25.4 L43 30.6 L45.4 40.4 L37 47.4 L23.4 46.6Z', hole, 1.5) +
        P('M21.6 46 L20 37 L24.2 31 L28.2 37 L27.6 46.4Z', c, 1.4) +
        P('M27.4 47 L27 33.6 L32 26.6 L37 33.6 L36.6 47Z', hi, 1.5) +
        P('M36 47 L36.6 37.6 L40.6 33 L44 38.4 L43 42.4Z', c, 1.4) +
        F('M29 44.6 L28.8 34.4 L31.6 30 L31.6 44.6Z', spark, 0.85) +
        P('M50 8 L51.4 12 L55.4 13.4 L51.4 14.8 L50 18.8 L48.6 14.8 L44.6 13.4 L48.6 12Z', spark, 1.4)
    );
};

// à chaque strate, seulement les minerais qu'on y trouve (src/data/mine.js)
const FOUND = { quarry: ['coal'], gallery: ['coal', 'iron', 'copper'], crystal: ['iron', 'silver', 'gold'], abyss: ['silver', 'gold'] };
const cap = s => s[0].toUpperCase() + s.slice(1);
for (const id of MINE_HOSTS) {
    ui[`mineRock${cap(id)}`] = () => rockArt(id) + HL(20, 24, 4, 1.4, -34, 0.4);
    ui[`mineVein${cap(id)}`] = () => veinArt(id);
    ui[`mineGeode${cap(id)}`] = () => geodeRock(id);
    for (const ore of FOUND[id]) ui[`mineOre${cap(ore)}${cap(id)}`] = () => oreArt(ore, id);
}
// la carrière à ciel ouvert montre les mêmes minerais, dans sa pierre grise
for (const ore of Object.keys(ORES)) items[`rock${cap(ore)}`] = () => oreArt(ore, 'quarry');
items.rockVein = () => veinArt('quarry');
