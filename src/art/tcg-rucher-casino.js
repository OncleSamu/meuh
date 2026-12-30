// 1.293 : Les dessins propres aux séries 12 et 13 de MeuhCG : les six Secrètes, et les objets du casino qui n'existaient qu'à leur table.
import { STABLE } from '../data/courses.js';
import { C, E, F, FC, HL, L, P, R, SHADOW, ui } from './kit.js';
import { symbols } from './casino/machines.js';
import { horsePose } from './haras/minijeux.js';
import { ROBES } from './haras/robes.js';
import { reineArtOf } from './reines.js';

const OR = '#f2c14e';
const OR_F = '#d9931e';
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const flip = s => g('translate(64 0) scale(-1 1)', s);
/** Un dessin repeint couleur par couleur ; « none » efface l'aplat. */
const dye = (s, map) => s.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, h => map[h.toLowerCase()] || h);
const spark = (x, y, r, f = '#fff', o = 1) =>
    F(`M${x} ${y - r}Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y}Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r}Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y}Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z`, f, o);
const sparks = (list, f) => list.map(([x, y, r]) => spark(x, y, r, f)).join('');
const glow = (x, y, r, f, o = 0.3) => FC(x, y, r, f, o) + FC(x, y, r * 0.68, f, o);
const crown = (x, y, s, gem = '#e84a7a') =>
    g(`translate(${x} ${y}) scale(${s})`, P('M-11 6L-13 -6L-6 -1L0 -10L6 -1L13 -6L11 6Z', OR, 2 / s) + F('M4 5L5.500 -0.500L12 -4L10.400 5Z', OR_F, 0.6) + C(-13, -7, 2, '#fff3d6', 1.3) + C(0, -11, 2.3, '#fff3d6', 1.3) + C(13, -7, 2, '#fff3d6', 1.3) + C(0, 1.500, 2, gem, 1.2));
const bee = (x, y, s = 1, r = 0) =>
    g(`translate(${x} ${y}) rotate(${r}) scale(${s})`, E(-1.6, -4.6, 3.2, 2.4, '#eef8ff', -24, 1.3) + E(2.6, -4.6, 2.8, 2.2, '#eef8ff', 20, 1.3) + E(0, 0, 5.4, 3.8, '#ffd23f', 0, 1.8) + L('M-1.8 -3L-1.8 3M1.200 -3.200L1.200 3.200', 1.7) + FC(3.6, -0.7, 0.85, '#3a2618'));
const HEART = 'M0 9C-11 1 -9 -8 -4 -8C-1.500 -8 0 -6 0 -4C0 -6 1.500 -8 4 -8C9 -8 11 1 0 9Z';

// ---- Les objets du casino : les symboles des machines, les plus beaux partants ----
for (const [id, sym] of Object.entries({ casCerises: 'cerise', casCloche: 'cloche', casFer: 'fer', casBarre: 'barre', casSept: 'sept', casTrefle: 'trefle', casSoleil: 'soleil', casJoker: 'vache' })) ui[id] = symbols[sym];
const runner = (id, num, silk, ink, pose) => g('scale(.8) translate(1 0)', horsePose(pose, { ...ROBES[STABLE[id].robe], rider: silk, num, cloth: silk, ink }));
Object.assign(ui, {
    casBiscotte: () => runner('biscotte', 1, '#d0382f', '#fff', 'galB'),
    casTonnerre: () => runner('tonnerre', 3, '#f2c437', '#3a2618', 'galA'),
});

Object.assign(ui, {
    // ---- Reines & Ruchers ----
    // la reine aux ailes de vitrail
    tcg_r33: () => {
        const wing =
            // l'aile haute, en quatre carreaux, puis l'aile basse
            P('M28 32L24 13Q19 6 12 5L16 20Z', '#ffd45a', 1.7) + P('M28 32L16 20L12 5Q5 4 2 9L8 20Z', '#f2705c', 1.7) + P('M28 32L16 20L8 20L2 9Q-0.500 18 4 26L14 28Z', '#e0609c', 1.7) + P('M28 32L14 28L4 26Q8 35 18 37Z', '#9a6bd0', 1.7) +
            P('M27 37L12 38Q5 41 5 46L15 45Z', '#5fb8e0', 1.7) + P('M27 37L15 45L5 46Q6 53 12 55L18 48Z', '#4fb88a', 1.7) + P('M27 37L18 48L12 55Q20 57 24 49Z', '#a9d65c', 1.7) +
            F('M22 14Q18 8 14 7L16 15ZM5 11Q8 8 11 8L13 16L9 17Z', '#fff', 0.45) + F('M9 41Q13 39 18 39.500L14 42.500L7 44Z', '#fff', 0.45);
        const queen = reineArtOf(['doree'])
            .replace(/<ellipse[^>]*fill="#(e4f3fb|d3e9f5)"[^>]*\/>/g, '')
            .replace(/<path[^>]*stroke="#a7c9da"[^>]*\/>/g, '')
            .replace(/<circle[^>]*fill="#(fff0a8|fff7d0)"[^>]*\/>/g, '');
        return glow(32, 30, 31, '#fff0a8', 0.24) + wing + flip(wing) + g('translate(5.900 3.400) scale(.93)', queen) + sparks([[4, 57, 3], [60, 58, 3.4], [32, 3, 2.6]], '#fff8d8');
    },
    // la Grande Ourse, sept étoiles dans la fourrure et la lune dans le pot
    tcg_r34: () => {
        const plough = [[14.500, 17], [20, 11], [26.500, 9.800], [32.500, 12.500], [34.500, 18.500], [44.500, 18.200], [45.500, 11]];
        return (
            glow(32, 32, 31, '#8fa8ff', 0.22) +
            g('translate(1.900 3.800) scale(.94)', dye(ui.rv_ours(), { '#9a6236': '#34407f', '#b0733f': '#44549c', '#6f4322': '#1f2858', '#7d4d28': '#28326a', '#e3b07c': '#8e9fe4', '#f0cd9c': '#c3cdf6', '#f5a81f': '#fff0a8', '#e8483c': '#e9b83a', '#000': 'none' })) +
            glow(32, 53, 9, '#fffbe6', 0.3) + FC(29.500, 52, 1.5, '#e9c860', 0.8) + FC(34.500, 55, 1.9, '#e9c860', 0.8) + FC(35, 50.500, 0.9, '#e9c860', 0.8) +
            L(`M${plough.map(p => p.join(' ')).join('L')}`, 0.9, 'rgba(255,246,200,.75)') +
            plough.map(([x, y], i) => spark(x, y, i === 3 ? 3 : 3.8, '#fff6c8') + FC(x, y, 0.9, '#fff')).join('') +
            [[16, 47], [21, 43], [47, 44], [50, 50], [14, 54]].map(([x, y]) => FC(x, y, 0.8, '#dfe6ff')).join('') + sparks([[5, 24, 2.6], [59, 34, 3]], '#fff6c8')
        );
    },
    // un château bâti en rayons
    tcg_r35: () => {
        const hexa = (x, y, r, f, w = 1.4) => P(`M${x} ${y - r}L${x + r * 0.87} ${y - r / 2}V${y + r / 2}L${x} ${y + r}L${x - r * 0.87} ${y + r / 2}V${y - r / 2}Z`, f, w);
        const tower =
            P('M6 58V32H21V58Z', '#f0b03a', 2.2) + F('M15 32H21V58H15Z', '#c97d1a', 0.5) + hexa(13.500, 42, 3.8, '#8a4a14') + hexa(13.500, 42, 2, '#ffe28a', 0.6) +
            P('M3.500 33Q4 20 13.500 13Q23 20 23.500 33Q13.500 36.500 3.500 33Z', '#ffd45a', 2.2) + F('M13.500 13Q23 20 23.500 33L17 34.500Q19 23 13.500 13Z', OR_F, 0.55) + L('M5 27Q13.500 30 22 27M7.600 20.500Q13.500 22.800 19.400 20.500', 1.4, '#a8640f') + HL(9, 23, 1.4, 3, 26, 0.6);
        return (
            SHADOW(32, 59, 29, 3) + tower + flip(tower) +
            P('M17 58V34H47V58Z', '#ffc64a', 2.4) + F('M38 34H47V58H38Z', '#d08a1e', 0.5) +
            P('M13.500 35Q14 16 32 8Q50 16 50.500 35Q32 41 13.500 35Z', '#ffe07a', 2.4) + F('M32 8Q50 16 50.500 35L41 37.500Q44 20 32 8Z', '#e39d24', 0.55) + L('M15.500 28Q32 33.500 48.500 28M19.500 20Q32 24.500 44.500 20', 1.8, '#b8720f') +
            P('M14 35Q32 41 50 35V38Q50 43 47 43Q44.500 43 44.500 39.500Q44 38.500 42.500 39V46Q42.500 49 40 49Q37.500 49 37.500 46V41Q32 42 26 41V43.500Q26 46.500 23.500 46.500Q21 46.500 21 43.500V40Q19.500 39.500 19.500 41Q19 44 16.700 44Q14 44 14 40Z', '#f08c1e', 1.7) + L('M17 37.500Q24 40 31 40', 1.2, '#ffd68a') +
            P('M26 58V52Q26 45.500 32 45.500Q38 45.500 38 52V58Z', '#7a3f12', 2) + F('M28.500 58V52.500Q28.500 48.500 32 48.500Q35.500 48.500 35.500 52.500V58Z', '#ffe28a') +
            hexa(32, 27, 4.4, '#8a4a14') + hexa(32, 27, 2.6, '#ffe28a', 0.6) + HL(22, 23, 1.9, 4.4, 30, 0.65) + crown(32, 7, 0.62) +
            bee(8, 9, 0.85, -12) + bee(55, 6, 0.75, 14) + sparks([[59, 22, 2.6], [47, 3, 2]], '#fff8d8')
        );
    },

    // ---- La Nuit du Casino ----
    // la dame de cœur a des cornes
    tcg_k33: () => {
        const corner = P('M9 8.500H11.500Q15.500 9 15.500 12.500Q15.500 16 11.500 16.500H9Z', 'none', 3.2).replace('#3a2618', '#c8303a') + g('translate(12 22) scale(.36)', `<path d="${HEART}" fill="#c8303a"/>`);
        const ruff = Array.from({ length: 9 }, (_, i) => {
            const a = (Math.PI * (i + 0.5)) / 9;
            return E(32 - Math.cos(a) * 15, 45 + Math.sin(a) * 5.4, 3, 4.8, '#fffdf6', Math.round(90 - (a * 180) / Math.PI) * -0.6, 1.5);
        }).join('');
        const cow = dye(ui.casGage(), { '#000': 'none' });
        return (
            SHADOW(32, 61.500, 23, 2) +
            g('rotate(-5 32 32)', R(5.500, 3.500, 53, 57, 5, '#fff8e6', 2.4) + R(18.500, 7.500, 36.500, 49, 3, '#f6c4c8', 1.4) + F('M18.500 40L36 7.500H46L18.500 56ZM30 56.500L55 12V30L40 56.500Z', '#fbe0e0', 0.9) + corner) +
            P('M12 60Q13 47 24 45H40Q51 47 52 60Q32 64.500 12 60Z', '#c8303a', 2.3) + F('M41 46Q51 48 52 60Q46 62 40 62Q45 54 41 46Z', '#7d1824', 0.6) + L('M22 49L27 62M42 49L37 62', 1.8, OR) + ruff +
            // le nœud papillon laisse la place à la collerette
            g('translate(5.800 11.500) scale(.82)', cow.replace(/<g transform="translate\(32 52\)[\s\S]*?<\/g>/, '').replace(/^<ellipse[^>]*>/, '')) +
            crown(32, 14.500, 0.92, '#c8303a') + g('translate(32 57) scale(.6)', P(HEART, '#ff5f78', 2.6) + HL(-4.4, -3.6, 1.8, 1.2, -30, 0.8)) + sparks([[56, 8, 3.4], [7, 44, 2.6]], '#fff')
        );
    },
    // un cheval de nuit qui file sur la piste
    tcg_k34: () => {
        const night = dye(horsePose('galA', { K: '#35302f', M: '#1a1616', G: '#1a1616', num: 12, cloth: '#f2c14e', ink: '#28326a' }), { '#35302f': '#3f4c9e', '#1a1616': '#f0c24e', '#2b2727': '#323d86', '#282423': '#2f3a80', '#161313': '#c9962c', '#5f5c5c': '#8492dc', '#656261': '#8e9ce2' });
        return (
            glow(34, 32, 30, '#a9b8ff', 0.2) +
            L('M1 27Q9 23 17 26M0 36Q8 33 14 36M3 46Q10 43 16 46', 2.2, '#fff0a8') + g('translate(1.500 3) scale(.8)', night) +
            [[40.500, 26, 1.8], [13.500, 33, 1.7], [39.500, 36, 1.5], [44.500, 31.500, 1.2]].map(([x, y, r]) => spark(x, y, r * 1.7, '#fff6c8')).join('') +
            sparks([[6, 17, 3.4], [22, 9, 2.8], [10, 55, 2.4], [58, 46, 2.8]], '#fff2b8')
        );
    },
    // quatre feuilles taillées dans la pierre, serties d'or
    tcg_k35: () => {
        const leafG = (r, a, b, c) =>
            g(
                `translate(32 28) rotate(${r}) translate(0 -13.600)`,
                P('M0 13C-13 5 -14.500 -3 -10.500 -9C-7.500 -13 -2 -12 0 -7.500C2 -12 7.500 -13 10.500 -9C14.500 -3 13 5 0 13Z', OR, 2.2) +
                    P('M0 9.500C-10 3 -11.500 -3 -8.500 -7C-6 -10 -2 -8.500 0 -4C2 -8.500 6 -10 8.500 -7C11.500 -3 10 3 0 9.500Z', a, 1.2) +
                    F('M0 9.500L0 -4C2 -8.500 6 -10 8.500 -7C11.500 -3 10 3 0 9.500Z', b, 0.85) + F('M-8.500 -7Q-5 -9 -2.500 -7L-4.500 -2L-9.600 -2Q-10 -5 -8.500 -7Z', c, 0.95) + F('M4.500 -2L8.500 -7Q10.500 -4.500 9.800 -1.500Z', c, 0.5) + L('M-9.600 -2H-4.500L0 9.500L4.500 -2H9.600M-4.500 -2L-2.500 -7.500M4.500 -2L2.500 -7.500M-4.500 -2L0 -4L4.500 -2', 0.8, '#0f5a3c'),
            );
        return (
            glow(32, 28, 31, '#8df5b4', 0.24) + SHADOW(35, 60.500, 12, 2) +
            L('M32 30Q33 46 42 57', 6.2) + L('M32 30Q33 46 42 57', 3.4, OR) + L('M33 38Q34.500 47 41 55', 1, '#fff3c4') +
            leafG(-45, '#35b878', '#1c8a58', '#a8f5c8') + leafG(45, '#35b878', '#1c8a58', '#a8f5c8') + leafG(135, '#2ba86a', '#157a4a', '#8deab4') + leafG(225, '#2ba86a', '#157a4a', '#8deab4') +
            C(32, 28, 4.4, OR, 2) + FC(32, 28, 2.4, '#fff3c4') + sparks([[12, 9, 4.4], [54, 14, 3.4], [50, 44, 3], [8, 50, 3]], '#fff')
        );
    },
});
