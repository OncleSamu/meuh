// 1.288 : l'arène des Clashs MeuhCG. La grange, ses gradins et sa piste, les terrains, et la cloche de la mise.
// Même trait et mêmes petites pièces que les décors de cartes : un terrain se lit comme un lieu de la vallée.
import { K, at, bush, c, cloud, f, flower, ground, l, lantern, p, rays, sky, stars, tuft } from './tcg-bg-kit.js';
import { tcgScene } from './tcg-bg.js';

const flame = (x, y, s) => at(x, y, s, p('M0 0C-11 0 -12 -11 -6 -17C-6 -12 -2 -12 -3 -18C-3 -25 3 -29 4 -33C10 -26 13 -18 10 -10C9 -3 6 0 0 0Z', '#f08a35', 1.4) + f('M1 -2C-5 -2 -6 -8 -2 -12C0 -9 2 -11 3 -16C7 -11 7 -3 1 -2Z', '#ffd95c'));
const stall = (x, y, s, a) => at(x, y, s, p('M-15 0V-24H-12V0ZM12 0V-24H15V0Z', '#a5744a', 1.4) + p('M-17 -8H17V0H-17Z', '#cb9156', 1.4) + p('M-19 -22L-15 -34H15L19 -22Q16 -17 12.700 -22Q9.500 -17 6.300 -22Q3 -17 0 -22Q-3 -17 -6.300 -22Q-9.500 -17 -12.700 -22Q-16 -17 -19 -22Z', '#fff3da', 1.4) + f('M-15 -34H-9L-11.600 -21.500Q-15.600 -18 -18.300 -22ZM-3 -34H3V-21Q0 -18.500 -3 -21ZM9 -34H15L18.300 -22Q15.600 -18 11.600 -21.500Z', a));
const flags = (y, sag = 12) => l(`M-4 ${y}Q30 ${y + sag} 60 ${y + 4}T124 ${y}`, K, 1.4) + [[10, 5, '#d2604b'], [30, 8, '#f0b13c'], [50, 6, '#5b9fc0'], [72, 4, '#6cb04a'], [92, 2, '#d2604b'], [110, 1, '#f0b13c']].map(([x, d, col]) => p(`M${x - 5} ${y + d}h10l-5 9Z`, col, 1.2)).join('');

// les terrains qui n'ont pas de famille : chacun son lieu
const PLACES = {
    la_forge:
        sky('#6b4a45') + f('M-4 -60H124V6H-4Z', '#573a38') + l('M-4 -12H50M70 -12H124M20 -30V-12M96 -30V-12M8 -12V6M110 -12V6', '#7d5a52') +
        p('M26 62V24Q28 4 60 2Q92 4 94 24V62Z', '#9b8a8a') + l('M40 8L45 18M60 2V14M80 8L75 18M28 30H38M82 30H92M26 46H38M82 46H94', '#6f5f62', 1.6) +
        p('M40 62V34Q42 18 60 18Q78 18 80 34V62Z', '#3a2422') + f('M44 62V44Q60 30 76 44V62Z', '#a4412a') + flame(50, 62, 0.85) + flame(70, 62, 0.85) + flame(60, 62, 1.2) +
        p('M-6 60H126V160H-6Z', '#7d5a45') + p('M-6 60H126V66H-6Z', '#9b7355') +
        at(16, 74, 1.05, p('M-5 0L-3 -8H5L7 0Z', '#6d7688', 1.4) + p('M-13 -16H14Q12 -8 4 -8H-3Q-10 -9 -13 -16Z', '#93a0b5', 1.4)) + at(104, 72, 1, `<g transform="rotate(28)">${p('M-2 0V-22H2V0Z', '#c98d54', 1.3)}${p('M-9 -30H9V-20H-9Z', '#93a0b5', 1.4)}</g>`) + stars([[30, 34, 3], [92, 12, 3], [52, -4, 2.5], [72, -8, 3]], '#ffc65c'),

    orage_inverse:
        sky('#57508f') + f('M-4 -60H124V-14Q90 -2 60 -14T-4 -12Z', '#474077') +
        p('M4 22C-8 22 -8 4 6 5C8 -10 30 -12 34 0C42 -10 58 -4 56 6C68 4 70 22 58 22Z', '#8983b8') + p('M56 16C46 16 46 0 58 1C62 -12 82 -12 86 0C96 -8 110 0 107 9C118 10 116 24 106 23Z', '#a39dcb') +
        p('M66 20L48 44H60L52 66L78 36H65L74 20Z', '#ffd95c') +
        ground('62Q30 52 62 60T126 56', '#6f8f72') + ground('74Q60 66 126 74', '#567a62') + l('M12 30l-4 10M26 32l-4 10M92 32l-4 10M108 30l-4 10M18 46l-3 8M100 46l-3 8', '#c5c9ee', 1.8) + tuft(24, 80, '#8fb08a') + tuft(98, 78, '#8fb08a'),

    grand_banquet:
        sky('#f6d9a0') + f('M-4 -60H124V-6H-4Z', '#e9be7a') + flags(0) + lantern(24, 26, '#ffd769') + lantern(96, 26, '#ffd769') +
        p('M-6 52H126V160H-6Z', '#c94b46') + p('M-6 52H126Q124 62 116 60Q108 66 100 60Q92 66 84 60Q76 66 68 60Q60 66 52 60Q44 66 36 60Q28 66 20 60Q12 66 4 60Q-4 64 -6 52Z', '#fff7e6') +
        at(60, 53, 1, p('M-24 0Q-22 6 0 6Q22 6 24 0Z', '#dfe5ea', 1.4) + p('M-17 0C-20 -18 -6 -22 4 -20C18 -20 20 -8 16 0Z', '#c9793a') + p('M15 -6L24 -13q5 -1 4 3q3 2 -1 4l-10 6Z', '#f4e3c2', 1.3) + l('M-9 -13Q-3 -17 4 -15', '#e8a567', 2)) +
        at(20, 54, 1, p('M-8 0V-13Q-8 -16 0 -16Q8 -16 8 -13V0Z', '#f2c14e', 1.4) + p('M-9 -15Q-10 -21 0 -21Q10 -21 9 -15Q0 -11 -9 -15Z', '#fff7e6', 1.3)) +
        at(101, 54, 1, p('M-9 0Q-13 -9 0 -10Q13 -9 9 0Z', '#dba468', 1.4) + l('M-4 -7L-2 -3M1 -8L3 -4', '#a56f3f', 1.4)),

    cave_secrete:
        sky('#4b4263') + f('M8 160V20Q60 -34 112 20V160Z', '#655a80') + p('M-6 -60H126V-6L112 14L104 -8L88 6L76 -12L58 2L44 -12L30 8L16 -10L6 12L-6 -4Z', '#3b3350') +
        `<circle cx="60" cy="40" r="32" fill="#8be0c0" opacity=".22"/><circle cx="60" cy="40" r="22" fill="#8be0c0" opacity=".25"/>` +
        ground('62Q60 54 126 62', '#7d7096') +
        at(60, 62, 1, p('M-16 0L-18 -14L-11 -22L-4 -13L-3 0Z', '#57b894') + p('M4 0L5 -13L12 -20L19 -11L17 0Z', '#57b894') + p('M-9 0L-10 -26L0 -40L10 -26L9 0Z', '#7fdcb8') + f('M-8 -1L-9 -25L0 -37V-1Z', '#b4f2da', 0.8)) +
        at(14, 70, 1, p('M-6 0L-7 -10L-1 -16L4 -8L4 0Z', '#a994d8')) + at(106, 70, 1, p('M-5 0L-5 -9L1 -15L7 -8L6 0Z', '#a994d8')) + stars([[34, 22, 3], [88, 26, 3.500], [74, 10, 2.500]], '#d6fff0'),

    le_marche:
        sky('#cdeaf3') + cloud(58, 0) + f('M-4 40L14 26L30 38L50 22L70 38L92 24L124 42V70H-4Z', '#b9d4c2') + flags(-8) +
        ground('60Q60 55 126 60', '#ead09c') + stall(24, 62, 1.15, '#d2604b') + stall(96, 62, 1.15, '#5b9fc0') + stall(60, 58, 0.95, '#6cb04a') +
        c(14, 51, 3, '#e2574c', 1.2) + c(21, 51, 3, '#e2574c', 1.2) + c(28, 51, 3, '#f3a93c', 1.2) + c(88, 51, 3, '#f2c14e', 1.2) + c(95, 51, 3, '#f2c14e', 1.2) + c(102, 51, 3, '#9ccb5a', 1.2) + l('M20 76h12M52 72h14M88 78h12', '#c9a86d', 2),

    terre_fertile:
        sky('#d9f0df') + rays(14, '#f6fbd8', 0.7, 60, 60) + ground('48Q60 38 126 48', '#a9d77d') + bush(8, 50, 0.8, '#78b957') + bush(112, 50, 0.8, '#78b957') +
        ground('62Q60 50 126 62', '#8a5a3a') + l('M4 74Q60 62 116 74M-2 88Q60 76 122 88', '#6b4229', 2.4) +
        p('M59 60Q56 40 60 22L64 22Q61 42 64 60Z', '#5a9e41') + p('M60 38Q36 40 30 20Q54 16 61 34Z', '#7fcb58') + p('M62 32Q88 32 94 10Q68 8 61 27Z', '#8fd65f') + l('M38 25Q50 28 58 35M86 15Q74 18 64 29', '#4f8b46', 1.5) +
        [[22, 70], [98, 70]].map(([x, y]) => p(`M${x} ${y}q-9 -1 -8 -10q8 0 8 9q0 -10 8 -10q1 9 -8 11Z`, '#6db24b', 1.3)).join(''),

    moule_dor:
        sky('#8a5a22') + rays(16, '#c98d2c', 0.85, 60, 40) + `<circle cx="60" cy="40" r="34" fill="#ffd95c" opacity=".35"/>` +
        ground('62Q60 56 126 62', '#5d3a1c') + p('M20 74L30 60H90L100 74Z', '#7a4a2a') +
        at(60, 62, 1, p('M-27 0L-20 -10H20L27 0Z', '#e0a42c') + p('M-20 -10L-24 -34H24L20 -10Z', '#ffd23f') + p('M-26 -40H26V-33H-26Z', '#f2b632') + l('M-13 -32L-11 -12M0 -32V-12M13 -32L11 -12', '#c98d2c', 2) + f('M-20 -31H-16L-14 -14H-17Z', '#fff3b8')) +
        stars([[24, 18, 5], [96, 20, 5], [16, 48, 3], [104, 46, 3.500]], '#fff6c8'),

    grange_hantee:
        sky('#8e8aa8') + f('M-4 -60H124V-20H-4Z', '#77728f') + c(96, -6, 11, '#f4ecc8', 1.4) +
        ground('54Q60 46 126 54', '#69758a') +
        p('M34 58V22L42 4H78L86 22V58Z', '#7a4a4a') + p('M28 24L40 0H80L92 24L87 26L76 7H44L33 26Z', '#4e3340') + p('M50 58V36H70V58Z', '#3a2630') + l('M50 36L70 58M70 36L50 58', '#9b6a5f', 1.6) + p('M54 12H66V22H54Z', '#ffd769', 1.4) + l('M60 12V22M54 17H66', K, 1.2) +
        l('M12 58V24M12 38L2 28M12 32L22 20M12 46L20 40', '#4a3a48', 2.6) +
        `<g opacity=".82">${f('M-6 56Q14 46 34 54T74 52T126 54V68Q96 76 66 68T-6 70Z', '#dfe0ee')}</g><g opacity=".6">${f('M-6 40Q12 34 28 40T58 40Q40 48 18 46T-6 46ZM72 38Q90 32 126 38V44Q96 48 72 38Z', '#e8e8f4')}</g>` + ground('72Q60 66 126 72', '#566277') + tuft(26, 84, '#8ea0a8') + tuft(92, 86, '#8ea0a8'),

    le_verrou:
        sky('#b9c3cf') + l('M-4 -36H124M-4 -12H124M-4 12H124M-4 36H124M24 -36V-12M74 -36V-12M4 -12V12M100 -12V12M20 12V36', '#94a1b0') +
        p('M24 66V18Q26 -10 60 -12Q94 -10 96 18V66Z', '#7f8c9d') + p('M31 66V20Q33 -3 60 -5Q87 -3 89 20V66Z', '#a5744a') + l('M45 0V66M60 -5V66M75 0V66', '#7a4a2a', 1.8) + p('M31 10H89V17H31ZM31 50H89V57H31Z', '#5b6675', 1.5) +
        p('M50 28V22Q50 12 60 12Q70 12 70 22V28H65V22Q65 17 60 17Q55 17 55 22V28Z', '#c5ced8', 1.5) + p('M44 27H76V50Q60 56 44 50Z', '#f2c14e') + c(60, 36, 3.500, K, 0) + f('M58.500 37H61.500L63 45H57Z', K) + ground('66Q60 62 126 66', '#8d939c'),

    foire_vallee:
        sky('#f8c9cf') + rays(12, '#fbe0dc', 0.8, 60, 56) + flags(-14, 8) +
        p('M22 62V34H98V62Z', '#fff3da') + f('M22 34H34V62H22ZM46 34H58V62H46ZM70 34H82V62H70Z', '#d2604b') + l('M22 62V34H98V62', K) + p('M14 36Q42 26 60 -2Q78 26 106 36Q98 42 90.700 36Q83 42 75.300 36Q68 42 60 36Q52 42 44.700 36Q37 42 29.300 36Q22 42 14 36Z', '#d2604b') + f('M60 -1Q53 22 44.700 36Q52 42 60 36ZM60 -1Q78 24 90.700 36Q83 41 75.300 36Q70 20 60 -1Z', '#fff3da') + l('M14 36Q42 26 60 -2Q78 26 106 36', K) + p('M50 62V48Q60 38 70 48V62Z', '#6b3a3a') + l('M60 -2V-14', K) + p('M60 -14L74 -10L60 -6Z', '#f0b13c', 1.3) +
        ground('62Q60 57 126 62', '#b7d98a') + stars([[14, 16, 5], [106, 12, 5], [98, 24, 3]], '#fff6c8') + flower(20, 76, '#fff') + flower(100, 78, '#ffd95c') + flower(76, 72, '#fff'),
};
const FAM_PLACE = { champ_dore: 'potager', pre_royal: 'elevage', table_fete: 'terroir', port_iles: 'ile', atelier_maitre: 'atelier', place_bourg: 'village' };
const box = inner => `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;

// Un terrain pas encore ouvert : la toile de la grange, tirée
const CURTAIN = box(
    sky('#7d2f3f') +
        [-6, 18, 42, 66, 90, 114].map(x => f(`M${x} -10H${x + 12}Q${x + 9} 50 ${x + 13} 100H${x - 1}Q${x + 3} 50 ${x} -10Z`, '#93394b')).join('') +
        [12, 36, 60, 84, 108].map(x => l(`M${x} -10Q${x - 3} 50 ${x + 1} 100`, '#5e2130', 1.6)).join('') +
        p('M-6 -10H126V10Q114 20 102 10Q90 20 78 10Q66 20 54 10Q42 20 30 10Q18 20 6 10Q0 16 -6 12Z', '#b0485a') + l('M-6 14Q0 20 6 14Q18 24 30 14Q42 24 54 14Q66 24 78 14Q90 24 102 14Q114 24 126 14', '#f2c14e', 2),
);

export const arenaPlace = id => (PLACES[id] ? box(PLACES[id]) : tcgScene(FAM_PLACE[id] || 'potager'));
export const arenaCurtain = () => CURTAIN;

// La cloche : c'est elle qu'on fait sonner pour doubler la mise
export const arenaBell = () =>
    `<svg viewBox="0 0 64 64" aria-hidden="true">${p('M22 14Q22 5 32 5Q42 5 42 14L37.500 15Q37.500 9.500 32 9.500Q26.500 9.500 26.500 15Z', '#a5673a', 2.2)}${c(32, 54, 5, '#a5673a', 2.2)}${p('M19 14H45Q48 14 49 18L56 46Q57 52 50 52H14Q7 52 8 46L15 18Q16 14 19 14Z', '#f2c14e', 2.6)}${f('M44 15Q47 15 48 18.500L55 46Q55.600 50.600 50 50.700H41Q48 34 41 15Z', '#c9952a')}${f('M20 18Q22 17 23.500 18L18.500 42Q14 43 13.500 41Z', '#fff3b8', 0.9)}${l('M10.500 45H53.500', '#a8741a', 2)}</svg>`;

// La salle : charpente, lampions, gradins pleins de monde, et la piste de sable au milieu
const PEOPLE = ['#8f5f45', '#7a4f3c', '#9c6d4c', '#875a48'];
const crowd = (y, r, off, n) =>
    Array.from({ length: n }, (_, i) => {
        const x = off + i * ((400 - off * 2) / (n - 1));
        const dy = ((i * 7) % 5) - 2;
        const col = PEOPLE[(i * 3) % 4];
        return `<circle cx="${x}" cy="${y + dy}" r="${r}" fill="${col}"/><path d="M${x - r * 1.7} ${y + dy + r * 3}Q${x - r * 1.6} ${y + dy + r} ${x} ${y + dy + r}T${x + r * 1.7} ${y + dy + r * 3}Z" fill="${col}"/>${i % 4 === 1 ? `<path d="M${x - r * 1.6} ${y + dy - r * 0.4}H${x + r * 1.6}L${x + r * 0.8} ${y + dy - r * 0.7}Q${x} ${y + dy - r * 2} ${x - r * 0.8} ${y + dy - r * 0.7}Z" fill="#c99a5b"/>` : ''}`;
    }).join('');
const lamp = (x, y) => `<circle cx="${x}" cy="${y}" r="34" fill="#ffcf70" opacity=".13"/><circle cx="${x}" cy="${y}" r="18" fill="#ffcf70" opacity=".2"/><path d="M${x} -10V${y - 9}" stroke="#2a1810" stroke-width="2"/><path d="M${x - 6} ${y - 8}H${x + 6}Q${x + 11} ${y} ${x + 6} ${y + 9}H${x - 6}Q${x - 11} ${y} ${x - 6} ${y - 8}Z" fill="#ffd769" stroke="#2a1810" stroke-width="2"/>`;
const HALL =
    `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMin slice" aria-hidden="true">` +
    `<rect width="400" height="800" fill="#54331f"/>` +
    [0, 50, 100, 150, 200, 250, 300, 350].map((x, i) => `<rect x="${x}" width="49" height="260" fill="${i % 2 ? '#5c3924' : '#563521'}"/>`).join('') +
    `<path d="M-10 0L200 -70L410 0V16L200 -50L-10 16Z" fill="#2a1810"/><path d="M0 62H400V72H0Z" fill="#2f1c12"/><path d="M52 0H64V200H52ZM336 0H348V200H336Z" fill="#2f1c12"/><path d="M64 66L104 0H92L64 46ZM336 66L296 0H308L336 46Z" fill="#2f1c12"/>` +
    crowd(98, 9, 6, 15) + `<rect y="121" width="400" height="13" fill="#57351f"/>` + crowd(140, 10.500, 14, 13) + `<rect y="166" width="400" height="15" fill="#643d24"/><path d="M0 181H400V196H0Z" fill="#472a19"/>` +
    `<path d="M0 196H400V800H0Z" fill="#7a5131"/><ellipse cx="200" cy="452" rx="262" ry="276" fill="#5a3820"/><ellipse cx="200" cy="452" rx="252" ry="266" fill="#c1905a"/><ellipse cx="200" cy="452" rx="236" ry="250" fill="#cfa069"/><ellipse cx="200" cy="452" rx="150" ry="164" fill="#dab07a" opacity=".7"/>` +
    [[60, 330, 10], [120, 610, -14], [300, 300, 18], [330, 560, 4], [210, 660, 20], [180, 270, -8], [40, 500, 14], [262, 470, -20]].map(([x, y, r]) => `<path d="M${x} ${y}l14 ${r / 3}M${x + 5} ${y + 6}l12 ${-r / 3}" stroke="#a87a45" stroke-width="2" stroke-linecap="round"/>`).join('') +
    lamp(36, 48) + lamp(200, 40) + lamp(364, 48) +
    `</svg>`;
export const arenaHall = () => HALL;
