// 1.98 : la fabrique d'habitants. Un visage se décrit par une chaîne de chiffres (base 36, rétrocompatible base 12) collée derrière « h » :
// l'identifiant EST le dessin, donc rien à enregistrer et un nouvel habitant est un simple tirage.
// Traits (dans l'ordre) : peau, coiffure, couleur de cheveux, barbe, nez, yeux, couleur des yeux, lunettes, chapeau, chemise, col, détail.
// 1.253 : trois traits de plus (sourcils, bouche, couleur du chapeau), écrits à la suite seulement quand on les choisit.
// Un ancien identifiant de 12 chiffres garde donc son sens : ces trois-là valent 0.
import { C, E, F, FC, FE, HL, L, O, P, R } from './kit.js';

export const TRAITS = [
    'skin',
    'hair',
    'hairColor',
    'beard',
    'nose',
    'eyes',
    'eyeColor',
    'glasses',
    'hat',
    'shirt',
    'collar',
    'extra',
    'brows',
    'mouth',
    'hatColor',
];
const BASE_TRAITS = 12; // la longueur d'origine d'un identifiant
export const TRAIT_COUNT = {
    skin: 10,
    hair: 23,
    hairColor: 16,
    beard: 11,
    nose: 7,
    eyes: 10,
    eyeColor: 10,
    glasses: 8,
    hat: 20,
    shirt: 16,
    collar: 15,
    extra: 13,
    brows: 6,
    mouth: 8,
    hatColor: 17,
};
// ce que tirent les graines : figé, sinon les visages déjà croisés (clients, campeurs, cartes) changeraient de tête
const DRAW_COUNT = { ...TRAIT_COUNT, hair: 20, hat: 18, collar: 12 };
export const TRAIT_NAMES = {
    skin: 'Teint',
    hair: 'Coiffure',
    hairColor: 'Cheveux',
    beard: 'Barbe',
    nose: 'Nez',
    eyes: 'Regard',
    eyeColor: 'Yeux',
    glasses: 'Lunettes',
    hat: 'Chapeau',
    shirt: 'Vêtement',
    collar: 'Tenue',
    extra: 'Détail',
    brows: 'Sourcils',
    mouth: 'Bouche',
    hatColor: 'Couleur du chapeau',
};
export const TRAIT_LABELS = {
    hair: [
        'Ras',
        'Court',
        'Mi-long',
        'Chignon',
        'Bouclé',
        'Queue de cheval',
        'Tresses',
        'Mèche de côté',
        'Carré droit',
        'Long ondulé',
        'Double chignons',
        'Houppe rétro',
        'Ébouriffé',
        'Afro',
        'Long à frange',
        'Raie au milieu',
        'Couronne tressée',
        'Crête souple',
        'Tresse d’épaule',
        'Couronne dégarnie',
        'Couettes',
        'Locks',
        'Dégradé',
    ],
    beard: [
        'Aucune',
        'Trois jours',
        'Courte',
        'Grande barbe',
        'Moustache',
        'Bouc',
        'Moustache guidon',
        'Favoris',
        'Collier de marin',
        'Barbe tressée',
        'Mousquetaire',
    ],
    nose: ['Petit', 'Rond', 'Long', 'Crochu', 'Bouton', 'Trompette', 'Large'],
    eyes: ['Brillant', 'Grands yeux', 'Souriant', 'En amande', 'Clin d’œil', 'Cils longs', 'Rêveur', 'Étoilé', 'Malicieux', 'Surpris'],
    glasses: ['Aucune', 'Rondes', 'Carrées', 'Soleil', 'Demi-lunes', 'Monocle', 'Œil de chat', 'Aviateur'],
    hat: [
        'Aucun',
        'Casquette',
        'Chapeau de paille',
        'Béret',
        'Bonnet',
        'Toque',
        'Cowboy',
        'Couronne de fleurs',
        'Bob',
        'Capeline',
        'Gavroche',
        'Bandana',
        'Chapka',
        'Apiculteur',
        'Couronne dorée',
        'Canotier',
        'Chapeau pointu',
        'Serre-tête fleuri',
        'Fichu',
        'Voile',
    ],
    collar: [
        'Simple',
        'Col en V',
        'Salopette',
        'Foulard',
        'Tablier de ferme',
        'Écharpe d’hiver',
        'Gilet boutonné',
        'Marinière',
        'Nœud papillon',
        'Col roulé',
        'Veste de chef',
        'Collier de perles',
        'Chemise à carreaux',
        'Bretelles',
        'Ciré à capuche',
    ],
    extra: [
        'Aucun',
        'Taches de rousseur',
        'Puces dorées',
        'Gros sourcils',
        'Petit nœud',
        'Brin de paille',
        'Grain de beauté',
        'Pansement',
        'Fleur à l’oreille',
        'Créoles dorées',
        'Joues rosées',
        'Barrette étoile',
        'Médaillon cœur',
    ],
    brows: ['Doux', 'Épais', 'Relevés', 'Décidés', 'Fournis', 'Inquiets'],
    mouth: ['Sourire', 'Petit sourire', 'Grand rire', 'En coin', 'Rouge à lèvres', 'Langue tirée', 'Sérieux', 'Sifflote'],
};
export const SKINS = ['#fbdcc0', '#f6cfa6', '#e8b88a', '#c98f62', '#a06a45', '#6e4730', '#ffe8d6', '#efc194', '#b47c52', '#523222'];
export const HAIRS = [
    '#2b2220',
    '#4a2f1e',
    '#6b3d1e',
    '#8a4b24',
    '#c4521f',
    '#e3c06a',
    '#f2dc9c',
    '#b9b9c2',
    '#ececf2',
    '#942e24',
    '#7a767a',
    '#d9874c',
    '#9a7bc4',
    '#2d4d7c',
    '#df7ea6',
    '#4d8c6a',
];
export const EYES = ['#3b2a20', '#7a4a22', '#4f8a4f', '#4a78b8', '#8a98a8', '#c88420', '#2e9e9b', '#7c52a8', '#247a4b', '#6faee0'];
export const SHIRTS = [
    '#e2412f',
    '#2f6fb0',
    '#6cc04a',
    '#e8b83a',
    '#b58ad6',
    '#f08ac0',
    '#5aa9a0',
    '#8a5a2a',
    '#f1ece0',
    '#5c5c6e',
    '#8a2434',
    '#2e6b46',
    '#e87a2a',
    '#233b63',
    '#f06a5b',
    '#d4be96',
];

const hex = (c, k) => {
    const n = parseInt(c.slice(1), 16);
    const f = v => Math.max(0, Math.min(255, Math.round(v * k)));
    return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('')}`;
};

// Base 36 : 0-9, a-b restent identiques à l'ancienne base 12 (100 % rétrocompatible avec les anciennes sauvegardes)
export const isHabitant = id => typeof id === 'string' && /^h[0-9a-z]{12}([0-9a-z]{3})?$/.test(id);
export const lookOf = id => Object.fromEntries(TRAITS.map((t, i) => [t, parseInt(id[i + 1] || '0', 36) % TRAIT_COUNT[t]]));
export const idOf = look => {
    const s = TRAITS.map(t => ((((look[t] || 0) % TRAIT_COUNT[t]) + TRAIT_COUNT[t]) % TRAIT_COUNT[t]).toString(36)).join('');
    return 'h' + (/^0+$/.test(s.slice(BASE_TRAITS)) ? s.slice(0, BASE_TRAITS) : s);
};

// un tirage : un nombre entre 0 et 1 à chaque appel (le même pour la même graine)
export function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => {
        s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0;
        s = Math.imul(s ^ (s >>> 13), 3266489909) >>> 0;
        return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
    };
}
// chapeaux courants pour les tirages aléatoires (couronne et chapeau pointu restent rares)
const COMMON_HATS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 17];
const FEMALE_HAIRS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 15, 16, 18];
const MALE_HAIRS = [0, 1, 1, 4, 7, 11, 12, 13, 15, 17, 19];
// 1.151 : tenues de saison pour les campeurs (optionnel, sans effet si o.season est absent)
const SEASON_STYLE = {
    printemps: {
        hatRate: 0.48,
        hatsF: [7, 7, 17, 2, 3, 8],
        hatsM: [2, 3, 8, 15, 1],
        collars: [0, 1, 2, 3, 4],
        shirts: [2, 3, 4, 5, 6, 8, 14, 15],
        extras: [8, 8, 5, 1, 11],
        extraRate: 0.42,
    },
    ete: {
        hatRate: 0.64,
        hatsF: [2, 2, 9, 9, 15, 8, 11],
        hatsM: [2, 2, 8, 15, 1, 11, 6],
        glasses: [3, 3, 7],
        glassesRate: 0.42,
        collars: [0, 7, 7, 3, 1],
        shirts: [0, 1, 2, 3, 6, 8, 12, 14],
        extras: [5, 5, 1, 8, 9],
        extraRate: 0.35,
    },
    automne: {
        hatRate: 0.52,
        hatsF: [3, 3, 10, 4, 6],
        hatsM: [3, 10, 10, 4, 6],
        collars: [6, 6, 2, 9, 4, 1],
        shirts: [7, 10, 11, 12, 13, 15, 3],
        extras: [1, 3, 5, 6],
        extraRate: 0.25,
    },
    hiver: {
        hatRate: 0.74,
        hatsF: [12, 12, 4, 4, 3, 10],
        hatsM: [12, 12, 4, 4, 10, 3],
        collars: [5, 5, 5, 9, 9, 6],
        shirts: [10, 11, 13, 9, 8, 1, 7],
        extras: [10, 10, 3, 2],
        extraRate: 0.44,
    },
};

// âge : 0 jeune, 1 adulte, 2 âgé (pilote la barbe, les cheveux gris et la coiffure quand on ne choisit pas)
export function randomLook(seed, o = {}) {
    const r = rng(seed);
    const pick = t => Math.floor(r() * DRAW_COUNT[t]);
    const from = arr => arr[Math.floor(r() * arr.length)];
    const look = Object.fromEntries(TRAITS.slice(0, BASE_TRAITS).map(t => [t, pick(t)]));
    // teintes naturelles privilégiées (10 % de chance d'une couleur fantaisie)
    if (r() < 0.9) look.hairColor = Math.floor(r() * 12);
    // la plupart des gens n'ont ni chapeau, ni lunettes, ni détail : on les rend plus rares
    if (r() < 0.55) look.hat = 0;
    else if (r() < 0.92) look.hat = from(COMMON_HATS);
    if (r() < 0.65) look.glasses = 0;
    if (r() < 0.45) look.extra = 0;
    if (r() < 0.45) look.beard = 0;
    if (o.female) {
        look.beard = 0;
        look.hair = from(FEMALE_HAIRS);
    }
    if (o.male) look.hair = from(MALE_HAIRS);
    if (o.old) look.hairColor = r() < 0.75 ? from([7, 8, 10]) : look.hairColor;
    const st = o.season && SEASON_STYLE[o.season];
    if (st) {
        const hats = o.male ? st.hatsM : o.female ? st.hatsF : [...st.hatsF, ...st.hatsM];
        look.hat = r() < st.hatRate ? from(hats) : 0;
        if (st.glasses && r() < st.glassesRate) look.glasses = from(st.glasses);
        if (r() < 0.72) look.collar = from(st.collars);
        if (r() < 0.7) look.shirt = from(st.shirts);
        if (st.extras && r() < st.extraRate) look.extra = from(st.extras);
    }
    // 1.253 : dans l'éditeur, le tirage va aussi chercher les traits ajoutés depuis
    if (o.wide) {
        if (r() < 0.22) look.hair = from(o.female ? [20, 21] : o.male ? [21, 22] : [20, 21, 22]);
        if (r() < 0.25) look.collar = from([12, 13, 14]);
        if (r() < 0.6) look.brows = from([1, 2, 4]);
        if (r() < 0.65) look.mouth = from(o.female ? [1, 2, 3, 4, 7] : [1, 2, 3, 6, 7]);
        if (look.hat && r() < 0.5) look.hatColor = 1 + Math.floor(r() * SHIRTS.length);
    }
    Object.assign(look, o.fix || {});
    return look;
}
export const randomId = (seed, o) => idOf(randomLook(seed, o));

// ---- les outils du visage ----
const lum = c => {
    const n = parseInt(c.slice(1), 16);
    return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
};
// la mèche se lit en plus foncé sur des cheveux clairs, en plus clair sur des cheveux noirs
const strand = c => (lum(c) < 62 ? hex(c, 1.75) : hex(c, 0.72));
// l'ombre d'une peau tire vers le rouge, jamais vers le gris
const warm = (c, k) => {
    const n = parseInt(c.slice(1), 16);
    const f = (v, m) => Math.max(0, Math.min(255, Math.round(v * m)));
    return `#${[f((n >> 16) & 255, 1 - k * 0.5), f((n >> 8) & 255, 1 - k), f(n & 255, 1 - k * 1.15)].map(v => v.toString(16).padStart(2, '0')).join('')}`;
};
// une forme bouclée : des ronds dont on ne garde que le contour commun
const cloud = (pts, c, w = 2.2) => pts.map(([x, y, r]) => C(x, y, r, c, w)).join('') + pts.map(([x, y, r]) => FC(x, y, r - w * 0.42, c)).join('');
const flower = (x, y, r, c, heart = '#ffd23f') =>
    cloud(
        [0, 72, 144, 216, 288].map(a => [+(x + Math.sin((a * Math.PI) / 180) * r).toFixed(1), +(y - Math.cos((a * Math.PI) / 180) * r).toFixed(1), r * 0.78]),
        c,
        1.2,
    ) + FC(x, y, r * 0.62, heart);
const bowTie = (x, y, c, k = 1) =>
    `<g transform="translate(${x} ${y}) scale(${k})">${P('M0 0 C-3 -4.4 -7.4 -4.6 -7 -.4 C-7.4 3.8 -3 4 0 0Z M0 0 C3 -4.4 7.4 -4.6 7 -.4 C7.4 3.8 3 4 0 0Z', c, 1.7)}${C(0, 0, 1.9, hex(c, 0.82), 1.5)}</g>`;
// une natte : des mailles qui se chevauchent, un élastique et une petite mèche
const plait = (x, y, n, c, dx = 0, tie = '#e2412f') => {
    let s = '';
    for (let i = n - 1; i >= 0; i--) s += E(+(x + dx * i).toFixed(1), y + i * 4.6, 4.3 - i * 0.18, 3.3, c, i % 2 ? 24 : -24, 1.8);
    const ex = +(x + dx * n).toFixed(1),
        ey = y + n * 4.6;
    return (
        P(`M${ex - 2.2} ${ey} L${ex + 2.2} ${ey} L${ex + 3} ${ey + 5} Q${ex} ${ey + 3.6} ${ex - 3} ${ey + 5}Z`, c, 1.7) +
        s +
        R(ex - 2.9, ey - 2, 5.8, 2.9, 1.3, tie, 1.4)
    );
};

// ---- les cheveux ----
// Trois couches : derrière la tête, sur les épaules (par-dessus le vêtement), devant le visage.
// Sous un chapeau (hatted), le volume du dessus rentre dedans et ce qui dépasse descend sur les côtés.
const CURL_RING = [
    [17, 20, 5.6],
    [22, 14, 6],
    [28.5, 11, 6.2],
    [35.5, 11, 6.2],
    [42, 14, 6],
    [47, 20, 5.6],
    [49, 27, 5.2],
    [15, 27, 5.2],
    [16.5, 34, 4.4],
    [47.5, 34, 4.4],
];
const AFRO_RING = [
    [32, 24, 18],
    [13.6, 27, 6.4],
    [14.8, 19, 6.6],
    [20, 12.8, 6.6],
    [27.6, 9.4, 6.8],
    [36, 9.4, 6.8],
    [43.8, 12.8, 6.6],
    [49.2, 19, 6.6],
    [50.4, 27, 6.4],
    [15.4, 34, 5.6],
    [48.6, 34, 5.6],
];
const CURL_SIDES = [
    [15.5, 26, 5],
    [48.5, 26, 5],
    [14.6, 33, 5],
    [49.4, 33, 5],
    [17, 39, 4],
    [47, 39, 4],
];
const hairBack = (h, c, hatted) => {
    const d = strand(c);
    const bun = (x, y, r) =>
        C(x, y, r, c, 2.2) +
        L(`M${x - r * 0.5} ${y - r * 0.35} Q${x} ${y + r * 0.35} ${x + r * 0.6} ${y - r * 0.2}`, 1.1, d) +
        HL(x - r * 0.35, y - r * 0.5, r * 0.36, r * 0.17, -20, 0.35);
    switch (h) {
        case 2: // mi-long
            return P('M15.6 28 C10.6 10.5 53.4 10.5 48.4 28 C49 34 51.6 40 51 47 Q41 53 32 48 Q23 53 13 47 C12.4 40 15 34 15.6 28Z', c, 2.2);
        case 3: // chignon
            return hatted ? bun(32, 45, 7) : bun(32, 9, 6.4);
        case 4: // bouclé
            return cloud(hatted ? CURL_SIDES : CURL_RING, c);
        case 5: // queue de cheval
            return hatted
                ? P('M44 26 C53 26 56 36 53.6 44 C52.6 48 50 50.6 47.6 51 C49 45 47 38 42 34Z', c, 2.2) + L('M48.6 31 Q52.4 38 50.6 45', 1.1, d)
                : P('M42 15 C50 5.4 59.6 13 58.4 26 C57.8 34 54 40 49.6 42.6 C51.4 35 51 27 43 21.6Z', c, 2.2) +
                      L('M48 15 Q55.4 19 53.6 32 M46.6 18.6 Q51.4 22 51.2 30', 1.1, d);
        case 8: // carré droit
            return P('M15 27 C10.6 10 53.4 10 49 27 L51 43.4 Q41.5 47.4 32 45 Q22.5 47.4 13 43.4Z', c, 2.2);
        case 9: // long ondulé
            return P('M15.6 28 C10.6 10.5 53.4 10.5 48.4 28 L49 46 L15 46Z', c, 2.2);
        case 10: // double chignons
            return hatted ? bun(14, 38, 5.6) + bun(50, 38, 5.6) : bun(17.6, 12.6, 6.4) + bun(46.4, 12.6, 6.4);
        case 13: // afro
            return cloud(hatted ? [...CURL_SIDES, [12.6, 29.6, 5], [51.4, 29.6, 5]] : AFRO_RING, c);
        case 14: // frange et cheveux longs
            return P('M15.6 28 C10.6 10.5 53.4 10.5 48.4 28 L51.4 50 L12.6 50Z', c, 2.2);
        case 15: // raie au milieu
            return P('M15.4 28 C10.6 10.5 53.4 10.5 48.6 28 C50 33 50 37 48.4 41.6 L15.6 41.6 C14 37 14 33 15.4 28Z', c, 2.2);
        case 18: // tresse d'épaule
            return P('M15.6 28 C10.6 10.5 53.4 10.5 48.4 28 C50 33 50 36 48.6 40 L17 38Z', c, 2.2);
        case 20: // couettes
            return [-1, 1]
                .map(s => {
                    const x = v => +(32 + s * v).toFixed(1);
                    return (
                        P(
                            `M${x(13)} 22 C${x(23)} 15 ${x(27)} 26 ${x(23.6)} 38 C${x(23)} 41 ${x(21.4)} 43 ${x(19.6)} 44 C${x(19)} 38 ${x(17)} 33 ${x(13)} 29Z`,
                            c,
                            2.2,
                        ) + L(`M${x(17.6)} 23.6 Q${x(22.4)} 28 ${x(20.8)} 37`, 1.1, d)
                    );
                })
                .join('');
        default:
            return '';
    }
};
const hairMid = (h, c) => {
    const d = strand(c);
    const both = f => f(-1) + f(1);
    const X = s => v => +(32 + s * v).toFixed(1);
    switch (h) {
        case 6: // tresses
            return plait(16.4, 37, 4, c, -0.25) + plait(47.6, 37, 4, c, 0.25);
        case 9: // long ondulé, sur les épaules
            return both(s => {
                const x = X(s);
                return (
                    P(
                        `M${x(16)} 25 C${x(21.4)} 33 ${x(17.4)} 40 ${x(21)} 46.6 C${x(23.8)} 52 ${x(21.6)} 58.4 ${x(16.4)} 60 C${x(12)} 60.4 ${x(9)} 57 ${x(9.4)} 52.6 C${x(9.8)} 47 ${x(12.6)} 44 ${x(11)} 37Z`,
                        c,
                        2.1,
                    ) + L(`M${x(15.4)} 36 C${x(14)} 42 ${x(18.4)} 47 ${x(16.6)} 54 M${x(12.8)} 49 Q${x(11.8)} 52 ${x(13)} 55`, 1.1, d)
                );
            });
        case 14: // longs et lisses, sur les épaules
            return both(s => {
                const x = X(s);
                return (
                    P(
                        `M${x(16)} 27 C${x(17.6)} 38 ${x(18.6)} 48 ${x(19.4)} 59.6 Q${x(14.6)} 61.6 ${x(10.4)} 59 C${x(11)} 50 ${x(12)} 44 ${x(11)} 36Z`,
                        c,
                        2.1,
                    ) + L(`M${x(14.6)} 38 L${x(15.6)} 56`, 1.1, d)
                );
            });
        case 18: // tresse d'épaule
            return plait(46.4, 37.5, 4, c, -1.1, '#e8b83a');
        case 21: // locks
            return both(s => {
                const x = X(s);
                return (
                    [`M${x(14)} 21 Q${x(20.4)} 28 ${x(17.4)} 49`, `M${x(13.4)} 24 Q${x(15.4)} 32 ${x(12.6)} 46`].map(p => L(p, 5.8) + L(p, 2.9, c)).join('') +
                    L(`M${x(18.6)} 37 l1.4 .6 M${x(18.2)} 42 l1.4 .6 M${x(14.6)} 38 l1.4 .6`, 0.9, d)
                );
            });
        default:
            return '';
    }
};
const SWEEP = 'M16.4 32 C11.5 9 52.5 9 47.6 32 C46.6 26.6 43.6 23 38 21.4 C32 25 21.4 22.6 16.4 32Z';
const PARTED = 'M16.4 32 C11.5 9 52.5 9 47.6 32 C46.4 26.4 40 24.6 32 17.6 C24 24.6 17.6 26.4 16.4 32Z';
const hairFront = (h, c, hatted) => {
    const d = strand(c);
    const shine = HL(26, 17, 4.4, 1.2, -16, 0.4);
    const sweep = P(SWEEP, c, 2.2) + L('M20.8 23 Q23 18.6 27.6 16.6 M28 22 Q30.4 18.6 35.4 16.6 M43.8 23.4 Q43 20 40 18', 1.1, d) + shine;
    const parted = P(PARTED, c, 2.2) + L('M20.6 25 Q23 19.4 28.4 16.8 M43.4 25 Q41 19.4 35.6 16.8', 1.1, d) + shine;
    const court =
        P('M17 29.6 C13 9.8 51 9.8 47 29.6 C46 25.4 44.6 23.4 42.6 22.4 Q32 18.8 21.4 22.4 C19.4 23.4 18 25.4 17 29.6Z', c, 2.2) +
        L('M24.6 20.4 Q25.6 18 28.6 16.6 M32.6 19.4 Q33.4 17.8 36 16.8 M41 20.6 Q41.2 19.2 40 18', 1.1, d) +
        shine;
    const shade = (o = 0.42) =>
        F('M18.6 30.6 C15.8 11 48.2 11 45.4 30.6 L43 29.6 C43.4 25.6 42.8 22.8 40.8 21.6 Q32 19 23.2 21.6 C21.2 22.8 20.6 25.6 21 29.6Z', c, o);
    const curly =
        F('M17 28 C15 11 49 11 47 28 L45.6 23.4 L18.4 23.4Z', c) +
        F('M17.4 27.4 Q17.8 23.4 21 22.8 Q23 19.8 26.6 21 Q29 18.6 32 20.2 Q35 18.6 37.4 21 Q41 19.8 43 22.8 Q46.2 23.4 46.6 27.4 L46 17 L18 17Z', c) +
        (hatted ? '' : F('M20 20 L20 15.6 Q32 11.6 44 15.6 L44 20Z', c)) +
        L('M17.4 27.4 Q17.8 23.4 21 22.8 Q23 19.8 26.6 21 Q29 18.6 32 20.2 Q35 18.6 37.4 21 Q41 19.8 43 22.8 Q46.2 23.4 46.6 27.4', 2);
    switch (h) {
        case 0: // ras
            return shade(0.32) + HL(27, 19.4, 4.2, 1.4, -18, 0.4);
        case 1:
            return court;
        case 2:
        case 9:
            return sweep;
        case 3: // tiré vers le chignon
        case 5: // tiré vers la queue de cheval
        case 20: {
            const base = P('M16.6 31 C12 9.4 52 9.4 47.4 31 C46 25.4 41.6 21.6 32 21 C22.4 21.6 18 25.4 16.6 31Z', c, 2.2);
            const pull =
                h === 20
                    ? L('M32 16.6 L32 20 M20.4 25 Q21.6 20 26 17.2 M43.6 25 Q42.4 20 38 17.2', 1.1, d)
                    : h === 5
                      ? L('M20.6 24.6 Q26 17.6 40.4 17.6 M27.6 20.6 Q33 18.6 41.4 19', 1.1, d)
                      : L('M20.6 24.6 Q22.6 19 28.6 16.8 M29 20.6 Q30 18.6 31.4 17 M43.4 24.6 Q41.4 19 35.4 16.8', 1.1, d);
            const ties =
                h === 20
                    ? R(14.6, 21.6, 4.6, 7.4, 2, '#5aa9e6', 1.6) + R(44.8, 21.6, 4.6, 7.4, 2, '#5aa9e6', 1.6)
                    : h === 5 && !hatted
                      ? E(45.4, 16.6, 2.6, 4.2, '#e2412f', -38, 1.6)
                      : '';
            return base + pull + shine + ties;
        }
        case 4: {
            const curls = L('M22 17.6 Q24.4 14.8 26.4 17.4 M30 14.6 Q32.4 12 34.4 14.6 M38 17.4 Q40.4 14.8 42.4 17.6 M29 9 Q31 7.6 32.6 9.2', 1.1, d);
            return curly + (hatted ? '' : curls + HL(24, 11.6, 3, 1, -30, 0.35));
        }
        case 13:
            return (
                curly +
                (hatted
                    ? ''
                    : L(
                          'M18 16.6 Q20.4 14 22.4 16.4 M27 12 Q29.4 9.4 31.4 11.8 M37 13.6 Q39.4 11 41.4 13.4 M44.4 18 Q46.6 15.6 48.6 18 M14 24 Q16 21.6 18 24',
                          1.1,
                          d,
                      ) + HL(24, 10, 3.6, 1.2, -28, 0.3))
            );
        case 6:
        case 10:
            return parted;
        case 7: // mèche de côté
            return (
                P('M16.6 31.4 C11.6 7.6 53.4 7.2 47.8 30.6 C47 26.4 45 23.6 42.4 21.4 C38.4 24.4 27 25.4 20.4 22.4 C18.6 25.6 17.4 28 16.6 31.4Z', c, 2.2) +
                L('M42 21 C40 15.6 34 13 28 13.8 M38.4 22.6 C35 18.6 29 17.4 23 18.6 M31.6 23.4 C28.4 21.6 25 21 21.8 21.4', 1.1, d) +
                HL(28, 15.6, 4.4, 1.1, -10, 0.4)
            );
        case 8: // carré droit : frange et côtés devant les oreilles
            return (
                [-1, 1]
                    .map(s =>
                        P(
                            `M${32 + s * 13.6} 23 C${32 + s * 17.6} 30 ${32 + s * 17.4} 38 ${32 + s * 18.4} 44 Q${32 + s * 15.4} 46 ${32 + s * 11.6} 44.4 C${32 + s * 13.2} 38 ${32 + s * 12.6} 31 ${32 + s * 11.4} 24Z`,
                            c,
                            2.1,
                        ),
                    )
                    .join('') +
                P('M16.4 27 C12.4 9.6 51.6 9.6 47.6 27 Q46.6 25.6 45.4 24.4 Q32 27.4 18.6 24.4 Q17.4 25.6 16.4 27Z', c, 2.2) +
                L('M25 18 Q23.6 20.6 23.6 23.6 M32 17.4 L32 24.2 M39 18 Q40.4 20.6 40.4 23.6', 1.1, d) +
                shine
            );
        case 11: // houppe rétro
            return hatted
                ? court
                : P(
                      'M17.4 29.4 C14.4 21 14.4 9.6 27 7 C40 3.6 50.6 9 48.4 19 C48 23 47.2 26 46.6 29.4 C45.6 25.4 44.4 23 42 21.6 C35 23 28 22.6 22 21.6 C19.6 23 18.4 25.4 17.4 29.4Z',
                      c,
                      2.2,
                  ) +
                      L('M21 18.8 C24 11 34 8.6 44.6 12.4 M25.6 20.6 C29 14.6 38 12.8 46 16.6', 1.2, d) +
                      HL(27, 10.6, 5, 1.4, -16, 0.45);
        case 12: // ébouriffé
            return hatted
                ? court
                : P(
                      'M17 29.6 L12.8 25 L16.8 22.6 L13.4 17 L19.6 16.4 L19.6 9.8 L26.2 12.6 L30.8 6.4 L34.8 11.4 L41.8 7.8 L42.6 13.8 L49.6 13.8 L47.6 19.6 L52 23.4 L47.4 25.4 L47 29.6 C46 26 44.8 24.2 43 23 L39.4 26 L36.8 22 L32.2 26 L28.8 22 L24.2 25.4 L21.6 22.8 C19 24.2 17.9 26.5 17 29.6Z',
                      c,
                      2.2,
                  ) +
                      L('M24 19 L23 14.6 M32 17.6 L32.4 12.4 M40 19 L42 14.8', 1.2, d) +
                      HL(26.6, 16.4, 3.2, 1.1, -25, 0.38);
        case 14: // frange droite
            return (
                P('M16.4 29 C12.4 9.6 51.6 9.6 47.6 29 L45.8 24.4 Q32 27 18.2 24.4Z', c, 2.2) +
                L('M25 18 Q23.6 20.6 23.6 23.6 M32 17.4 L32 24.2 M39 18 Q40.4 20.6 40.4 23.6', 1.1, d) +
                shine
            );
        case 15: // raie au milieu : deux rideaux
            return (
                P('M16 35 C11.4 8.6 52.6 8.6 48 35 C44.4 33 42 26.4 32 16.8 C22 26.4 19.6 33 16 35Z', c, 2.2) +
                L('M19.4 28.4 Q21.4 21 28.4 17 M44.6 28.4 Q42.6 21 35.6 17', 1.1, d) +
                shine
            );
        case 16: {
            // couronne tressée
            const n = 9;
            const arc = Array.from({ length: n }, (_, i) => {
                const a = (-168 + (156 / (n - 1)) * i) * (Math.PI / 180);
                return E(
                    +(32 + Math.cos(a) * 14.6).toFixed(1),
                    +(29.6 + Math.sin(a) * 13.6).toFixed(1),
                    3.7,
                    2.9,
                    c,
                    Math.round((a * 180) / Math.PI + 90 + (i % 2 ? 26 : -26)),
                    1.7,
                );
            }).join('');
            return parted + (hatted ? '' : arc);
        }
        case 17: // crête souple
            return (
                shade(0.55) +
                (hatted
                    ? ''
                    : P(
                          'M24 23.4 C19.4 17 18.8 10 24.4 7.2 Q27.4 8.8 28.4 5.4 Q31.4 7.8 33.4 4.6 Q35.4 7.8 39.4 6.6 C44.4 9.4 44 17 40 23.4 Q36.8 20.6 34.6 23.6 Q32 20.4 29.4 23.6 Q27.2 20.6 24.4 23.4Z',
                          c,
                          2.2,
                      ) +
                      L('M28.4 19 Q26.8 13 29 8.6 M33 19 Q32.4 13 34 8 M37 19 Q38.6 14 38 10', 1.1, d) +
                      HL(26.8, 11, 1.2, 3.4, 10, 0.32))
            );
        case 18:
            return sweep;
        case 19: // couronne dégarnie
            return (
                [-1, 1]
                    .map(
                        s =>
                            P(
                                `M${32 + s * 15.4} 32 C${32 + s * 18.4} 25 ${32 + s * 15} 20.4 ${32 + s * 11.4} 21.4 Q${32 + s * 12.6} 25.4 ${32 + s * 12.4} 30Z`,
                                c,
                                1.9,
                            ) + L(`M${32 + s * 14.6} 28.6 Q${32 + s * 15.4} 25.6 ${32 + s * 13.4} 23.8`, 1, d),
                    )
                    .join('') + HL(28, 19.4, 5, 1.7, -14, 0.5)
            );
        case 21: // locks
            return (
                P('M16.4 31 C12 9.4 52 9.4 47.6 31 C46.6 27 44.8 24 41.6 22 Q32 19 22.4 22 C19.2 24 17.4 27 16.4 31Z', c, 2.2) +
                L('M32 16.6 L32 19.4 M28 17 Q26 18.6 25.6 20.4 M36 17 Q38 18.6 38.4 20.4 M23 19 Q20.6 21.4 19.8 24.6 M41 19 Q43.4 21.4 44.2 24.6', 1.2, d) +
                shine
            );
        case 22: // dégradé
            return (
                shade(0.6) +
                (hatted
                    ? ''
                    : P(
                          'M18.8 21.6 C17.4 17 18.8 12.6 21.4 11 Q32 7.6 42.6 11 C45.2 12.6 46.6 17 45.2 21.6 Q43.4 20.6 42 22.4 Q32 19.6 22 22.4 Q20.6 20.6 18.8 21.6Z',
                          c,
                          2.2,
                      ) +
                      L('M24.6 12.6 l1.6 1.4 M30 11.4 l1.6 1.4 M35.6 12 l1.6 1.4 M27 16.4 l1.6 1.4 M33 15.4 l1.6 1.4 M38.6 16.4 l1.6 1.4', 1.1, d) +
                      HL(26, 11, 4, 1, -8, 0.35))
            );
        default:
            return '';
    }
};

// ---- la barbe ----
const FULL_BEARD = [2, 3, 9];
const STACHE = [4, 6, 10];
const beardArt = (b, hair, curly) => {
    const c = hex(hair, 0.88),
        d = strand(c);
    const combs = L('M23 41 Q23.4 44 25 46 M32 43.6 L32 47.4 M41 41 Q40.6 44 39 46', 1.1, d);
    switch (b) {
        case 1: // barbe de trois jours
            return F(
                'M18.4 32 C19 42.4 25.4 43.8 32 43.8 C38.6 43.8 45 42.4 45.6 32 C43.4 36 40.6 36.6 37 35.4 Q32 34.6 27 35.4 C23.4 36.6 20.6 36 18.4 32Z',
                c,
                0.34,
            );
        case 2: // courte
            return P('M18 31 C17.8 44.6 24.5 48.6 32 48.6 C39.5 48.6 46.2 44.6 46 31 C43 37.8 38.4 38.6 32 36.6 C25.6 38.6 21 37.8 18 31Z', c, 2.1) + combs;
        case 3: // grande barbe
            // sous des boucles, elle part plus bas et s'affine : les joues restent visibles entre les deux masses
            if (curly)
                return (
                    P('M20 35.6 C18.8 47 24.4 60 32 60 C39.6 60 45.2 47 44 35.6 C41.6 39.4 37.6 39.4 32 37 C26.4 39.4 22.4 39.4 20 35.6Z', c, 2.1) +
                    L('M24 43.4 Q24.4 49.6 27.4 54.4 M40 43.4 Q39.6 49.6 36.6 54.4 M29.4 46 Q29.6 51.6 31.2 56 M34.8 46 Q34.6 51.6 33.4 54', 1.1, d)
                );
            return (
                P('M17.4 30 C15 46 21.6 59.6 32 59.6 C42.4 59.6 49 46 46.6 30 C43.6 37.8 38.6 38.8 32 36.6 C25.4 38.8 20.4 37.8 17.4 30Z', c, 2.1) +
                L('M21.6 42 Q22 49 26 54 M42.4 42 Q42 49 38 54 M28.6 46 Q29 51.6 31 56 M35.4 46 Q35 51.6 33.6 54', 1.1, d)
            );
        case 4: // moustache
            return (
                P('M22.5 37.4 C26 33.2 30.5 34.2 32 36.6 C33.5 34.2 38 33.2 41.5 37.4 C38 40.4 34.5 38.4 32 38.4 C29.5 38.4 26 40.4 22.5 37.4Z', c, 1.7) +
                L('M26.4 37 L29.6 36.6 M37.6 37 L34.4 36.6', 0.9, d)
            );
        case 5: // bouc
            return (
                P('M26.6 41.4 Q32 43.4 37.4 41.4 C38.4 47 35.4 51.4 32 51.4 C28.6 51.4 25.6 47 26.6 41.4Z', c, 1.9) +
                L('M30.4 45 L30.8 48.4 M33.6 45 L33.2 48.4', 1, d)
            );
        case 6: // moustache guidon
            return P(
                'M32 36.4 C29 34.4 26 36 24 37.4 C21.6 38.8 19.6 37.6 20.4 34.6 C17.6 37.4 19.4 41.4 23.6 40.6 C27 40 29.6 38.8 32 38.6 C34.4 38.8 37 40 40.4 40.6 C44.6 41.4 46.4 37.4 43.6 34.6 C44.4 37.6 42.4 38.8 40 37.4 C38 36 35 34.4 32 36.4Z',
                c,
                1.5,
            );
        case 7: // favoris
            return [-1, 1]
                .map(
                    s =>
                        P(
                            `M${32 + s * 14.6} 24 C${32 + s * 15.6} 32 ${32 + s * 14} 39 ${32 + s * 8.6} 41.6 C${32 + s * 8} 38 ${32 + s * 10.4} 34 ${32 + s * 11.6} 30 L${32 + s * 12} 24Z`,
                            c,
                            1.8,
                        ) + L(`M${32 + s * 13.4} 29 Q${32 + s * 13} 34 ${32 + s * 10.8} 37.6`, 1, d),
                )
                .join('');
        case 8: // collier de marin
            return (
                P('M17.6 28 C16 44.6 24.4 51.4 32 51.4 C39.6 51.4 48 44.6 46.4 28 C45.4 37 40.6 42.8 32 42.8 C23.4 42.8 18.6 37 17.6 28Z', c, 2.1) +
                L('M21.4 41 Q22.6 44 24.8 45.8 M32 45.6 L32 48.6 M42.6 41 Q41.4 44 39.2 45.8', 1.1, d)
            );
        case 9: // barbe tressée
            return (
                plait(32, 49.6, 2, c, 0, '#f5d36b') +
                P('M18 31 C17.8 45.6 24.5 50 32 50 C39.5 50 46.2 45.6 46 31 C43 37.8 38.4 38.6 32 36.6 C25.6 38.6 21 37.8 18 31Z', c, 2.1) +
                combs
            );
        case 10: // mousquetaire
            return (
                P(
                    'M23 36.4 C24.6 37.4 26 34.8 28.4 34.6 Q31 34.4 32 36.4 Q33 34.4 35.6 34.6 C38 34.8 39.4 37.4 41 36.4 C40.4 39.6 36.4 39.6 32 37.9 C27.6 39.6 23.6 39.6 23 36.4Z',
                    c,
                    1.5,
                ) + P('M29 42.6 Q32 43.8 35 42.6 L32 51Z', c, 1.7)
            );
        default:
            return '';
    }
};

// ---- le visage ----
const noseArt = (n, skin) => {
    const line = warm(skin, lum(skin) < 100 ? 0.48 : 0.4),
        fill = lum(skin) < 100 ? hex(skin, 1.14) : warm(skin, 0.08);
    const ball = (x, y, rx, ry) =>
        `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${line}" stroke-width="1.2"/>` +
        FE(x - rx * 0.35, y - ry * 0.4, rx * 0.3, ry * 0.26, '#fff', 0.45);
    return [
        () => L('M32 31 Q33.6 33.4 31.6 34', 1.3, line), // petit
        () => ball(32, 33, 2.6, 2.2), // rond
        () => L('M32.4 27.4 Q34.6 32.6 34.2 34 Q33 35.4 30.8 34.6', 1.4, line), // long
        () => L('M31.8 27.8 Q35.8 30 34.8 33.4 Q33.8 35.2 31 34.2', 1.4, line), // crochu
        () => FE(32, 33.2, 1.9, 1.3, line, 0.8) + FC(31.4, 32.8, 0.45, '#fff', 0.5), // bouton
        () => L('M31.6 29.4 Q31.6 32 34.4 31.8 Q34.6 34.4 31 34', 1.4, line), // trompette
        () => ball(32, 33.2, 3.6, 1.9) + FC(30.5, 33.9, 0.5, line) + FC(33.5, 33.9, 0.5, line), // large
    ][n]();
};
const eyesArt = (shape, iris) => {
    const w = '#fff';
    const dark = iris === EYES[0];
    const both = f => f(27) + f(37);
    // l'œil du jeu : une pupille d'encre, l'iris qui l'éclaire par le bas et deux reflets
    const bright = (x, rx = 2.1, ry = 2.6) =>
        E(x, 30, rx, ry, O, 0, 0) +
        (dark ? '' : FE(x, 30.9, rx * 0.72, ry * 0.58, iris)) +
        (dark ? '' : FC(x, 30.3, 0.8, O)) +
        FC(x + 0.8, 29, 0.85, w) +
        FC(x - 0.7, 31.1, 0.42, w, 0.75);
    const round = (x, r) => C(x, 30, r, w, 1.2) + FC(x, 30.3, r * 0.68, dark ? '#6b4228' : iris) + FC(x, 30.3, r * 0.38, O) + FC(x + 0.7, 29.3, r * 0.24, w);
    const lidded = (x, ry) => E(x, 30.2, 2.7, ry, w, 0, 1) + FC(x, 30.4, 1.45, dark ? '#6b4228' : iris) + FC(x, 30.4, 0.75, O) + FC(x + 0.5, 29.8, 0.4, w);
    switch (shape) {
        case 1: // grands yeux ronds
            return both(x => round(x, 3));
        case 2: // yeux fermés, souriants
            return both(x => L(`M${x - 2.6} 30.8 Q${x} 27.4 ${x + 2.6} 30.8`, 1.8));
        case 3: // en amande
            return both(x => {
                const s = x < 32 ? -1 : 1;
                return (
                    P(`M${x - s * 2.9} 30.8 Q${x - s * 0.4} 27.2 ${x + s * 3.2} 29.4 Q${x + s * 0.8} 32.8 ${x - s * 2.9} 30.8Z`, w, 1.1) +
                    FC(x, 30.1, 1.45, dark ? '#6b4228' : iris) +
                    FC(x, 30.1, 0.75, O) +
                    FC(x + 0.5, 29.5, 0.4, w)
                );
            });
        case 4: // clin d'œil
            return bright(27) + L('M34.4 30.6 Q37 27.8 39.6 30.6', 1.8);
        case 5: // cils longs
            return both(x => {
                const s = x < 32 ? -1 : 1;
                return (
                    bright(x) +
                    L(`M${x - s * 1.8} 27.8 Q${x + s * 0.6} 26.6 ${x + s * 2.2} 28.4 L${x + s * 3.8} 27.4 M${x + s * 1.5} 27.4 L${x + s * 2.7} 25.9`, 1.2)
                );
            });
        case 6: // rêveur
            return both(x => lidded(x, 1.9) + L(`M${x - 3} 28.8 Q${x} 27.9 ${x + 3} 28.8`, 1.7));
        case 7: // étoilé
            return both(
                x =>
                    E(x, 30, 2.7, 2.9, dark ? O : hex(iris, 0.7), 0, 1.1) +
                    F(`M${x} 27.7 L${x + 0.6} 29.4 L${x + 2.2} 30 L${x + 0.6} 30.6 L${x} 32.3 L${x - 0.6} 30.6 L${x - 2.2} 30 L${x - 0.6} 29.4Z`, w),
            );
        case 8: // malicieux
            return both(x => {
                const s = x < 32 ? -1 : 1;
                return bright(x, 2.1, 2.2) + L(`M${x - s * 2.6} 28.9 L${x + s * 2.7} 27.5`, 1.5);
            });
        case 9: // surpris
            return both(x => C(x, 30, 3.1, w, 1.2) + FC(x, 30, 1.5, dark ? O : iris) + FC(x, 30, 0.8, O) + FC(x + 0.5, 29.4, 0.45, w));
        default:
            return both(x => bright(x));
    }
};
const browsArt = (b, hair, skin) => {
    let c = hex(hair, 0.68);
    if (Math.abs(lum(c) - lum(skin)) < 34) c = hex(skin, lum(skin) < 70 ? 0.42 : 0.55);
    return [
        () => L('M24.2 25.8 Q27 24.4 29.6 25.8 M34.4 25.8 Q37 24.4 39.8 25.8', 1.3, c), // doux
        () => L('M23.6 25.6 Q26.8 23.8 29.6 25.4 M34.4 25.4 Q37.2 23.8 40.4 25.6', 2.2, c), // épais
        () => L('M24 25 Q26.8 22.4 29.6 24.6 M34.4 24.6 Q37.2 22.4 40 25', 1.4, c), // relevés
        () => L('M23.8 24.2 L29.4 26 M40.2 24.2 L34.6 26', 1.7, c), // décidés
        () =>
            P(
                'M23 26.4 L23.6 24.2 L25.4 24.4 L26.2 23.2 L27.6 24.2 L29.4 23.8 L29.8 26 Q26.6 24.9 23 26.4Z M41 26.4 L40.4 24.2 L38.6 24.4 L37.8 23.2 L36.4 24.2 L34.6 23.8 L34.2 26 Q37.4 24.9 41 26.4Z',
                c,
                0.5,
            ), // broussailleux
        () => L('M24 26 L29.4 24.6 M40 26 L34.6 24.6', 1.4, c), // inquiets
    ][b]();
};
// y : la bouche descend un peu sous une moustache ; on : elle se pose sur une barbe pleine
const mouthArt = (m, y, on) => {
    const lip = '#b84c3c',
        line = on ? '#fff3e0' : '#8a3d2e';
    const s = [
        () =>
            on
                ? P('M27.8 36 Q32 41.8 36.2 36 Q32 37.2 27.8 36Z', '#fff8ec', 1.3)
                : P('M28 36.2 Q32 41 36 36.2 Q32 37.5 28 36.2Z', lip, 1.5) + FE(32, 38.4, 1.8, 0.7, '#f29288', 0.75), // sourire
        () => L('M28.6 37 Q32 39.8 35.4 37', 1.5, line), // petit sourire
        () =>
            P('M26.6 35.8 Q32 45 37.4 35.8 Q32 37 26.6 35.8Z', '#8e2f28', 1.5) +
            F('M27.9 36.5 Q32 37.6 36.1 36.5 Q35.7 37.6 35.1 38.3 Q32 39 28.9 38.3 Q28.3 37.6 27.9 36.5Z', '#fff') +
            FE(32, 40.2, 1.9, 0.8, '#f29288', 0.9), // grand rire
        () => L('M28.8 38 Q33 39.4 36 36', 1.5, line), // en coin
        () =>
            P('M28 37.4 Q30 35.6 32 36.7 Q34 35.6 36 37.4 Q32 41 28 37.4Z', '#d8323c', 1.1) +
            L('M28.8 37.4 Q32 38.4 35.2 37.4', 0.9, '#7c1a22') +
            FE(31, 39, 1, 0.4, '#fff', 0.5), // rouge à lèvres
        () => P('M31.2 37.6 L35.4 37.2 Q36 42 33.4 41.8 Q31 41.6 31.2 37.6Z', '#f07f86', 1.2) + L('M28 36.8 Q32 39 36 36.6', 1.5, on ? '#fff3e0' : O), // langue tirée
        () => L('M29 38 L35 38', 1.5, line), // sérieux
        () => E(32, 38.2, 1.7, 2, '#8e2f28', 0, 1.3), // sifflote
    ][m]();
    return y ? `<g transform="translate(0 ${y})">${s}</g>` : s;
};
const glassesArt = g => {
    const glass = 'rgba(255,255,255,.24)';
    const arms = c => L('M22.4 29.4 L18.6 28.8 M41.6 29.4 L45.4 28.8', 1.5, c);
    switch (g) {
        case 1: // rondes
            return arms() + C(27, 30, 4.4, glass, 1.7) + C(37, 30, 4.4, glass, 1.7) + L('M31.4 30 L32.6 30', 1.7);
        case 2: // rectangulaires
            return arms() + R(22, 26.8, 9.2, 6.8, 1.8, glass, 1.8) + R(32.8, 26.8, 9.2, 6.8, 1.8, glass, 1.8) + L('M31.2 29.4 L32.8 29.4', 1.7);
        case 3: // soleil
            return (
                arms() +
                P('M21.6 27 L31.2 27 Q31.6 34.4 26.6 34.4 Q21.8 34.4 21.6 27Z M32.8 27 L42.4 27 Q42.2 34.4 37.4 34.4 Q32.4 34.4 32.8 27Z', '#262124', 1.7) +
                L('M31 27.8 L33 27.8', 1.8) +
                L('M23.8 28.8 L25.8 31.8 M35 28.8 L37 31.8', 1.3, 'rgba(255,255,255,.55)')
            );
        case 4: // demi-lunes
            return (
                arms() +
                P('M22.4 30.6 L31.2 30.6 C31.2 35.4 22.4 35.4 22.4 30.6Z M32.8 30.6 L41.6 30.6 C41.6 35.4 32.8 35.4 32.8 30.6Z', glass, 1.6) +
                L('M31.2 31 L32.8 31', 1.5)
            );
        case 5: // monocle doré
            return (
                C(37, 30, 4.7, glass, 3) +
                `<circle cx="37" cy="30" r="4.7" fill="none" stroke="#e8b83a" stroke-width="1.3"/>` +
                L('M41.4 32 Q44.6 38 41.8 46', 1.9) +
                L('M41.4 32 Q44.6 38 41.8 46', 0.9, '#e8b83a')
            );
        case 6: // œil de chat
            return (
                P(
                    'M20.6 25.6 Q26 26.8 31 28.2 Q31 34.2 26.4 34 Q21.8 33.6 20.6 25.6Z M43.4 25.6 Q38 26.8 33 28.2 Q33 34.2 37.6 34 Q42.2 33.6 43.4 25.6Z',
                    'rgba(255,214,226,.34)',
                    1.8,
                ) +
                L('M31 29 L33 29', 1.6) +
                FC(21.8, 26.8, 0.6, '#ffd23f') +
                FC(42.2, 26.8, 0.6, '#ffd23f')
            );
        case 7: // aviateur
            return (
                arms('#b98420') +
                P(
                    'M21.8 27.2 L31 27.2 Q31.4 34 26.8 34.6 Q22 34.2 21.8 27.2Z M33 27.2 L42.2 27.2 Q42 34.2 37.2 34.6 Q32.6 34 33 27.2Z',
                    'rgba(70,120,140,.55)',
                    1.6,
                ) +
                L('M30.6 27 L33.4 27 M31 29.2 L33 29.2', 1.3, '#d9a432') +
                L('M24 28.8 L25.6 31.4 M35.2 28.8 L36.8 31.4', 1.1, 'rgba(255,255,255,.6)')
            );
        default:
            return '';
    }
};

// ---- le chapeau ----
// Ceux-ci se posent sur la coiffure ; les autres la couvrent. Le fichu et le voile cachent tous les cheveux.
const OPEN_HATS = [0, 7, 14, 17];
const FULL_HATS = [18, 19];
export const hatHides = look => !OPEN_HATS.includes(look.hat);
const hatArt = (h, tint) => {
    const col = base => tint || base;
    const strawOf = (c, brim, crown, band) => {
        const m = col(c);
        return brim(m) + crown(m) + band;
    };
    switch (h) {
        case 1: {
            // casquette
            const m = col('#2f6fb0');
            return (
                P('M17 23 C16 7.4 48 7.4 47 23Z', m, 2.2) +
                L('M32 11.4 L32 20 M23.4 20.6 Q23.6 14 28.4 11.8 M40.6 20.6 Q40.4 14 35.6 11.8', 1, hex(m, 0.74)) +
                C(32, 11, 1.5, hex(m, 0.8), 1.3) +
                P('M15.4 22.4 Q32 15.6 48.6 22.4 Q50.6 26.8 45.6 25.8 Q32 21.2 18.4 25.8 Q13.4 26.8 15.4 22.4Z', hex(m, 0.78), 2) +
                HL(25, 13.8, 3.4, 1.2, -28, 0.42)
            );
        }
        case 2: // chapeau de paille
            return strawOf(
                '#f2d16b',
                m => E(32, 20, 23, 4.7, m, 0, 2.2) + L('M13 20.6 Q15 22.6 21 23.2 M51 20.6 Q49 22.6 43 23.2', 1, hex(m, 0.78)),
                m =>
                    P('M20.6 20 Q21 5.8 32 5.8 Q43 5.8 43.4 20 Q32 22.2 20.6 20Z', m, 2.2) +
                    L('M25 13 Q26 9.6 29.4 8.4 M30.4 13.4 Q31.4 10.6 34.4 9.4 M36.4 13.4 Q37.4 11.4 39 11', 1, hex(m, 0.78)),
                L('M21.2 16.6 Q32 19 42.8 16.6', 4.8) + L('M21.2 16.6 Q32 19 42.8 16.6', 2.6, '#d8392b') + HL(27, 10, 3, 1, -25, 0.4),
            );
        case 3: {
            // béret
            const m = col('#c0392b');
            return (
                L('M34.4 7 L36 3.4', 2.6) +
                P('M16.6 21.6 C8.6 19.6 11 9 26 7 C42 4.8 55.4 10 53 17.6 C51.4 22.6 41 21.4 32 21 C26 20.8 20.6 22 16.6 21.6Z', m, 2.2) +
                L('M17.4 21.4 Q31 17.4 46.4 21', 1.1, hex(m, 0.66)) +
                F('M50.4 13 C53 19.6 44 20.4 36 19.8 C45 19.4 49.4 17.6 50.4 13Z', 'rgba(0,0,0,.16)') +
                HL(24, 11.6, 5, 1.4, -16, 0.38)
            );
        }
        case 4: {
            // bonnet
            const m = col('#5aa9a0');
            return (
                C(32, 5.2, 3.8, '#f6efe0', 1.8) +
                P('M18 19 Q18.4 7.4 32 7.4 Q45.6 7.4 46 19Z', m, 2.2) +
                L('M25 16 Q25.4 11.4 28.6 9.6 M32 15.6 L32 9.6 M39 16 Q38.6 11.4 35.4 9.6', 1, hex(m, 0.76)) +
                R(16.2, 16.6, 31.6, 7, 3.4, hex(m, 0.8), 2) +
                L(
                    'M21 18.4 L21 21.8 M25.4 18.4 L25.4 21.8 M29.8 18.4 L29.8 21.8 M34.2 18.4 L34.2 21.8 M38.6 18.4 L38.6 21.8 M43 18.4 L43 21.8',
                    1.1,
                    hex(m, 0.6),
                ) +
                HL(24.6, 11.8, 3, 1.1, -30, 0.35)
            );
        }
        case 5: {
            // toque
            const m = col('#fffdf8'),
                d = hex(m, 0.86);
            return (
                P('M19.4 17 C11.6 15 12.6 5 20.6 6 C22.6 1.4 31 1 33 5 C37 1 45.6 2.6 44.4 8.4 C51.6 8.4 51.6 16 44.6 17Z', m, 2.2) +
                L('M25.4 8 Q26.4 11.6 26 15 M38.6 8 Q37.4 11.6 37.8 15 M32 8.6 L32 14.6', 1.1, d) +
                R(18.8, 15.4, 26.4, 7.4, 2.2, m, 2.2) +
                L('M23.6 17.4 L23.6 21 M29.2 17.4 L29.2 21 M34.8 17.4 L34.8 21 M40.4 17.4 L40.4 21', 1, d)
            );
        }
        case 6: {
            // cowboy
            const m = col('#b56e38'),
                d = hex(m, 0.8);
            return (
                P('M5.6 14.4 Q8.6 21.6 20 22.8 Q32 24.8 44 22.8 Q55.4 21.6 58.4 14.4 Q53.6 17.8 45.4 17.6 L18.6 17.6 Q10.4 17.8 5.6 14.4Z', d, 2.1) +
                P('M19.4 20 C18.4 7 24.6 3.4 32 8 C39.4 3.4 45.6 7 44.6 20 Q32 22.4 19.4 20Z', m, 2.2) +
                L('M32 8 Q31.2 11 32 13.4 M24.6 9 Q24 11.6 24.8 13.8', 1.1, hex(m, 0.66)) +
                L('M20 17.4 Q32 19.8 44 17.4', 3.6, hex(m, 0.42)) +
                FC(32, 18.6, 1.3, '#ffd23f') +
                HL(26, 8.4, 2.4, 1, -28, 0.35)
            );
        }
        case 7: {
            // couronne de fleurs
            const m = col('#f08ac0');
            const leaves = [
                [20.4, 19.4, -58],
                [27, 14.6, -26],
                [37, 14.6, 26],
                [43.6, 19.4, 58],
            ]
                .map(([x, y, a]) => E(x, y, 3.6, 1.7, '#5aa83c', a, 1.2))
                .join('');
            return (
                L('M17.4 23.6 C21 11.4 43 11.4 46.6 23.6', 3.6) +
                L('M17.4 23.6 C21 11.4 43 11.4 46.6 23.6', 1.8, '#4f9e3a') +
                leaves +
                flower(17.6, 22.6, 2.1, '#fff8ee') +
                flower(46.4, 22.6, 2.1, '#fff8ee') +
                flower(23.4, 16.6, 2.5, m) +
                flower(40.6, 16.6, 2.5, m) +
                flower(32, 13.8, 2.9, tint ? hex(m, 0.82) : '#e2412f')
            );
        }
        case 8: {
            // bob
            const m = col('#92b56c'),
                d = hex(m, 0.82);
            return (
                P('M19.4 15.6 L44.6 15.6 Q48.4 18.4 51.4 23.4 Q32 28 12.6 23.4 Q15.6 18.4 19.4 15.6Z', d, 2.1) +
                L('M16.6 21.6 Q32 25 47.4 21.6', 1, hex(m, 0.6)) +
                P('M19 16.6 Q19.6 7.6 24 6.8 Q32 5.4 40 6.8 Q44.4 7.6 45 16.6 Q32 19.4 19 16.6Z', m, 2.2) +
                L('M20 14 Q32 16.6 44 14', 1, hex(m, 0.62)) +
                HL(26, 9.6, 3.4, 1.1, -14, 0.38)
            );
        }
        case 9: {
            // capeline
            const m = col('#f6e0ac');
            return (
                E(32, 19.6, 28.4, 5.9, m, 0, 2.2) +
                F('M5 21 Q14 25.6 32 25.4 Q50 25.6 59 21 Q50 23 32 22.8 Q14 23 5 21Z', 'rgba(120,70,20,.18)') +
                P('M19.6 19.4 Q19.8 7 32 7 Q44.2 7 44.4 19.4 Q32 21.8 19.6 19.4Z', m, 2.2) +
                L('M20.4 16.4 Q32 18.8 43.6 16.4', 4.6) +
                L('M20.4 16.4 Q32 18.8 43.6 16.4', 2.5, tint ? '#fff3dc' : '#df7ea6') +
                bowTie(43, 16.6, tint ? '#fff3dc' : '#df7ea6', 0.72) +
                HL(27, 11, 3.4, 1.1, -22, 0.5)
            );
        }
        case 10: {
            // gavroche
            const m = col('#8a5a36'),
                d = hex(m, 0.68);
            return (
                P('M15.6 21 C8.6 9.6 24 5.4 32 6 C40 5.4 55.4 9.6 48.4 21 Q32 24 15.6 21Z', m, 2.2) +
                L('M32 7.6 L32 19 M27.6 8.6 Q21.4 12.4 21.4 19.4 M36.4 8.6 Q42.6 12.4 42.6 19.4', 1, d) +
                C(32, 7, 1.8, d, 1.3) +
                P('M18.6 20.2 Q32 16.8 45.4 20.2 Q47.6 25 42 24.4 Q32 21.4 22 24.4 Q16.4 25 18.6 20.2Z', d, 2) +
                HL(24.4, 10.6, 3.4, 1.1, -24, 0.32)
            );
        }
        case 11: {
            // bandana
            const m = col('#d63b30'),
                d = hex(m, 0.78);
            return (
                P('M46 20.4 Q52 15.6 56.4 17.4 Q54.4 20.6 50.6 22 Q54 25.4 53.4 29.4 Q48.6 28 45.4 23Z', d, 1.8) +
                P('M16.6 24.6 C12.6 9 51.4 9 47.4 24.6 Q32 17.8 16.6 24.6Z', m, 2.2) +
                [
                    [21.6, 19, 1.1],
                    [27, 15.6, 1.2],
                    [33.6, 17.2, 1.1],
                    [38.6, 14.6, 1.1],
                    [42.4, 19, 1.1],
                ]
                    .map(p => FC(...p, '#fff', 0.9))
                    .join('') +
                HL(25, 13.8, 3, 0.9, -22, 0.35)
            );
        }
        case 12: {
            // chapka du Grand Nord
            const m = col('#6b4228'),
                fur = '#efe4d0';
            return (
                [-1, 1]
                    .map(
                        s =>
                            P(
                                `M${32 + s * 14} 19 C${32 + s * 20} 21 ${32 + s * 20.4} 33 ${32 + s * 17.6} 40.4 Q${32 + s * 13.6} 41.4 ${32 + s * 12.4} 36.6 C${32 + s * 14} 31 ${32 + s * 14} 26 ${32 + s * 12} 22Z`,
                                m,
                                2,
                            ) + L(`M${32 + s * 15.8} 25 Q${32 + s * 16.8} 31 ${32 + s * 15.4} 37`, 2.2, fur),
                    )
                    .join('') +
                P('M18 18 Q17.4 5.4 32 5.4 Q46.6 5.4 46 18Z', m, 2.2) +
                cloud(
                    [
                        [17.6, 19.6, 3.6],
                        [22.4, 18.6, 3.7],
                        [27.2, 18, 3.8],
                        [32, 17.8, 3.8],
                        [36.8, 18, 3.8],
                        [41.6, 18.6, 3.7],
                        [46.4, 19.6, 3.6],
                    ],
                    fur,
                    1.9,
                ) +
                HL(26, 9.6, 3.4, 1.2, -22, 0.3)
            );
        }
        case 13: {
            // apiculteur
            const m = col('#f6ecd4');
            return (
                // le tulle tombe du bord en deux pans et se referme au col : le visage reste dégagé
                [-1, 1]
                    .map(s => {
                        const x = d => +(32 + s * d).toFixed(1);
                        return (
                            P(`M${x(20.6)} 21 C${x(21.8)} 32 ${x(21)} 41 ${x(18.4)} 48.6 Q${x(9)} 53 ${x(0)} 52.6 L${x(0)} 46.6 Q${x(9)} 46.4 ${x(12.6)} 40 Q${x(16)} 32 ${x(14.2)} 21Z`, 'rgba(255,252,240,.62)', 0) +
                            L(`M${x(17.4)} 23 Q${x(19)} 36 ${x(14.6)} 48.6 M${x(14.6)} 28 L${x(21)} 29.6 M${x(14.8)} 33.6 L${x(21)} 35.4 M${x(13.4)} 38.8 L${x(20.2)} 41.4 M${x(10.4)} 43.6 L${x(18.8)} 47 M${x(8.8)} 46 L${x(10.4)} 51.2 M${x(3)} 46.8 L${x(3.6)} 52.4`, 0.8, 'rgba(58,38,24,.5)')
                        );
                    })
                    .join('') +
                L('M11.4 21 C10.2 32 11 41 13.6 48.6 Q23 53 32 52.6 Q41 53 50.4 48.6 C53 41 53.8 32 52.6 21', 1.8) +
                E(32, 20, 24, 4.7, m, 0, 2.2) +
                P('M20.6 20 Q21 6.6 32 6.6 Q43 6.6 43.4 20 Q32 22.2 20.6 20Z', m, 2.2) +
                L('M21 17 Q32 19.4 43 17', 2.2, tint ? hex(m, 0.66) : '#e8b83a') +
                HL(27, 10.6, 3, 1.1, -25, 0.6)
            );
        }
        case 14: {
            // couronne dorée
            const m = col('#ffd23f');
            return (
                P('M18.6 20.6 L16.6 8.8 L24.4 13.4 L32 5.4 L39.6 13.4 L47.4 8.8 L45.4 20.6 Q32 24 18.6 20.6Z', m, 2.2) +
                F('M18.6 17.4 Q32 20.8 45.4 17.4 L45 20.2 Q32 23.4 19 20.2Z', hex(m, 0.8)) +
                C(16.6, 8.6, 1.7, m, 1.3) +
                C(47.4, 8.6, 1.7, m, 1.3) +
                C(32, 5, 1.8, m, 1.3) +
                C(32, 17.4, 2.1, '#e2412f', 1.2) +
                C(24.4, 16.8, 1.5, '#2f6fb0', 1.1) +
                C(39.6, 16.8, 1.5, '#2f6fb0', 1.1) +
                HL(22.4, 14, 1.2, 1.9, -20, 0.6)
            );
        }
        case 15: {
            // canotier
            const m = col('#f5e2a4');
            return (
                E(32, 19.8, 23, 4.2, m, 0, 2.2) +
                P('M20.6 19.4 L20.6 9.4 Q32 6.6 43.4 9.4 L43.4 19.4 Q32 21.8 20.6 19.4Z', m, 2.2) +
                E(32, 9.2, 11.4, 1.9, hex(m, 1.06), 0, 1.5) +
                L('M21 16.4 Q32 18.8 43 16.4', 5) +
                L('M21 16.4 Q32 18.8 43 16.4', 3, '#233b63') +
                L('M12.6 20.4 Q17 22.6 22.6 23', 1, hex(m, 0.76))
            );
        }
        case 16: {
            // chapeau pointu
            const m = col('#6e4a96'),
                d = hex(m, 0.8);
            return (
                E(32, 20, 24, 4.7, d, 0, 2.2) +
                P('M20 19.6 C25 14.6 27 8 38.4 2.4 Q43.4 3.4 41.6 6 Q38.4 5.8 37.8 8.6 C40.6 12.4 42 16 44 19.6 Q32 22 20 19.6Z', m, 2.2) +
                L('M21.6 17.6 Q32 20 42.6 17.4', 3.6, hex(m, 0.45)) +
                R(29.6, 16.6, 5, 4.4, 1, '#ffd23f', 1.4) +
                L('M33 12.8 Q35 12.4 36.6 13', 1, hex(m, 0.6)) +
                HL(30, 12.4, 1.2, 3, 32, 0.32)
            );
        }
        case 17: {
            // serre-tête fleuri
            const m = col('#e2412f');
            return (
                L('M16.8 25 C18.6 11 45.4 11 47.2 25', 4.6) +
                L('M16.8 25 C18.6 11 45.4 11 47.2 25', 2.5, m) +
                E(36.6, 17.4, 3, 1.6, '#5aa83c', 24, 1.2) +
                E(46.2, 23.6, 3, 1.6, '#5aa83c', 66, 1.2) +
                flower(42.6, 18.6, 3.3, '#fff8ee')
            );
        }
        case 18: {
            // fichu noué sous le menton
            const m = col('#d8433a');
            return (
                `<path d="M14.8 30 C9.8 6.4 54.2 6.4 49.2 30 C48.8 37.6 45 43.4 38 47.4 Q32 49.4 26 47.4 C19 43.4 15.2 37.6 14.8 30Z M32 19.6 C24 19.6 19.4 23.4 19.4 29.6 C19.4 37.6 25.4 43.8 32 43.8 C38.6 43.8 44.6 37.6 44.6 29.6 C44.6 23.4 40 19.6 32 19.6Z" fill="${m}" fill-rule="evenodd" stroke="${O}" stroke-width="2.1" stroke-linejoin="round"/>` +
                [
                    [19, 20, 1.2],
                    [24.4, 15.4, 1.3],
                    [31, 13.6, 1.3],
                    [38, 14.8, 1.3],
                    [44, 19, 1.2],
                    [17.2, 27.4, 1.1],
                    [46.8, 27, 1.1],
                    [18.8, 35, 1],
                    [45.4, 34.6, 1],
                ]
                    .map(p => FC(...p, '#fff', 0.92))
                    .join('') +
                P('M32 47 Q25 47.4 22.4 53.4 Q28 54.6 32 48.6 Q36 54.6 41.6 53.4 Q39 47.4 32 47Z', hex(m, 0.88), 1.8) +
                E(32, 47.4, 2.8, 2.3, hex(m, 0.8), 0, 1.6)
            );
        }
        case 19: {
            // voile
            const m = col('#5b8fc0'),
                d = hex(m, 0.78);
            return (
                `<path d="M14.6 30 C9.6 6.4 54.4 6.4 49.4 30 C49.6 38 53 43.4 53.4 50 C47 57 38 60 32 60 C26 60 17 57 10.6 50 C11 43.4 14.4 38 14.6 30Z M32 19.4 C24 19.4 19.6 23.6 19.6 30 C19.6 37.8 25.4 43.4 32 43.4 C38.6 43.4 44.4 37.8 44.4 30 C44.4 23.6 40 19.4 32 19.4Z" fill="${m}" fill-rule="evenodd" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
                L('M17.6 38 Q23 46.4 34 47 Q43 47 48.4 42 M15 45.6 Q24 53.6 36 53.4 M21.6 17 Q26 13.6 32 13.4', 1.2, d) +
                HL(24, 14.6, 4, 1.2, -28, 0.4)
            );
        }
        default:
            return '';
    }
};

// ---- le vêtement ----
const COAT = [10]; // la veste couvre tout : la couleur choisie passe au foulard
const shirtArt = (shirt, collar, skin) => {
    const own = SHIRTS[shirt];
    const s = COAT.includes(collar) ? '#fffdf8' : own;
    const light = lum(s) > 175;
    const d = hex(s, light ? 0.84 : 0.74),
        trim = light ? hex(s, 0.72) : '#fff6e4';
    const base =
        P('M7 66 C7 51 18 45 32 45 C46 45 57 51 57 66Z', s, 2.4) +
        F('M9 63 C11 54 17 50 23 48 C17 53 14 58 13 66 L8 66Z', 'rgba(0,0,0,.11)') +
        F('M42 48 C48 51 53 56 55 66 L51 66 C50 58 46 53 42 48Z', 'rgba(0,0,0,.12)') +
        HL(21, 51.5, 4.4, 1.6, -28, 0.35);
    const neck = R(28, 38, 8, 9, 3, skin, 2) + F('M28.8 41 L35.2 41 L35.2 44 Q32 46 28.8 44Z', warm(skin, 0.27), 0.92);
    const bib = (c, body) => P('M20.6 46.4 L25.6 45.4 L26.6 52.6 L37.4 52.6 L38.4 45.4 L43.4 46.4 L45.6 66 L18.4 66Z', c, 2) + body;
    const points = c => P('M25 45 L32 50.6 L39 45 L43 48.4 L36.6 54.4 L32 50.6 L27.4 54.4 L21 48.4Z', c, 1.8);
    const over = [
        () => L('M25.4 46.6 Q32 53 38.6 46.6', 1.5, d), // simple
        () =>
            P('M23 46 L32 58 L41 46Z', trim === '#fff6e4' ? '#fff6e4' : '#fffdf8', 1.7) +
            P('M23 45.4 L20.6 49.4 L32 60.6 L43.4 49.4 L41 45.4 L32 56.4Z', d, 1.7), // col en V
        () =>
            bib(
                '#4d7fbd',
                R(27.6, 56, 8.8, 6.6, 1.5, '#3b689f', 1.4) +
                    L('M29 58.4 L35 58.4', 0.9, '#f2c848') +
                    FC(23.8, 52.4, 1.5, '#f2c848') +
                    FC(40.2, 52.4, 1.5, '#f2c848'),
            ), // salopette
        () =>
            P('M21.4 46.4 Q32 54 42.6 46.4 L42 51 Q38 56 32 60.4 Q26 56 22 51Z', own === '#e8b83a' ? '#d8392b' : '#f0b92e', 1.9) +
            [
                [26.6, 51.4],
                [32, 53.6],
                [37.4, 51.4],
                [32, 57],
            ]
                .map(([x, y]) => FC(x, y, 0.9, '#fff', 0.9))
                .join(''), // foulard
        () => bib('#fbf3e2', R(27, 57, 10, 6, 1.5, '#efe0c4', 1.4) + L('M20.8 63 L21.6 55 M43.2 63 L42.4 55', 1, '#ddc9a4')), // tablier de ferme
        () => '', // écharpe : après le cou
        () =>
            P('M25 45 L32 52 L39 45', '#fffdf8', 1.6) +
            P('M12.6 66 C13 55 17 48.6 25 45.4 L31.4 58 L31.4 66Z', '#704a2b', 1.9) +
            P('M51.4 66 C51 55 47 48.6 39 45.4 L32.6 58 L32.6 66Z', '#7c5432', 1.9) +
            FC(35, 60, 1.2, '#f5d36b') +
            FC(35, 64, 1.2, '#f5d36b'), // gilet boutonné
        () => {
            const c = lum(own) < 95 ? '#f7f3ea' : '#233b63';
            return L('M17.6 52 Q32 55 46.4 52 M12.8 57.4 Q32 61 51.2 57.4 M10.4 63 Q32 66.6 53.6 63', 2.1, c) + L('M25.4 46.6 Q32 52 38.6 46.6', 1.5, c); // marinière
        },
        () => points(light ? '#fffdf8' : '#fff6e4') + bowTie(32, 51.4, own === '#e2412f' ? '#233b63' : '#d8392b', 0.95), // nœud papillon
        () => '', // col roulé : après le cou
        () =>
            L('M36.6 52 L37.4 66', 1.3, '#d4cdc2') +
            [
                [28, 56],
                [28, 62],
                [34, 56],
                [34, 62],
            ]
                .map(([x, y]) => FC(x, y, 1.3, O))
                .join('') +
            P('M22 46.4 Q32 53.6 42 46.4 L40 51.4 Q32 56 24 51.4Z', own, 1.8) +
            E(32, 52.6, 2.4, 1.9, hex(own, 0.82), 0, 1.4), // veste de chef
        () =>
            [22.6, 25.8, 29.6, 34.4, 38.2, 41.4]
                .map((x, i) => C(x, +(47.6 + Math.sin(((i + 0.5) / 6) * Math.PI) * 5.4).toFixed(1), 2.1, '#fff8ee', 1.3))
                .join(''), // collier de perles
        () =>
            L('M16 50.6 Q32 54 48 50.6 M10.6 58.6 Q32 62.4 53.4 58.6', 2.6, d) +
            L('M20 48 L18.6 66 M44 48 L45.4 66 M27 52 L26.4 66 M37 52 L37.6 66', 2.2, d) +
            points(hex(s, 0.92)) +
            L('M32 52 L32 66', 1.2, hex(s, 0.6)) +
            FC(32, 57, 1.1, '#fff6e4') +
            FC(32, 62.4, 1.1, '#fff6e4'), // chemise à carreaux
        () =>
            points(hex(s, light ? 0.95 : 1.12)) +
            L('M22.6 48.6 L21.4 66 M41.4 48.6 L42.6 66', 4.8) +
            L('M22.6 48.6 L21.4 66 M41.4 48.6 L42.6 66', 2.7, own === '#e2412f' ? '#233b63' : '#b5352a') +
            FC(32, 56, 1.1, O) +
            FC(32, 61.6, 1.1, O), // bretelles
        () =>
            P('M17 50.6 C17 43.4 24 41 32 41 C40 41 47 43.4 47 50.6 Q40 55 32 55 Q24 55 17 50.6Z', d, 2) +
            L('M32 55 L32 66', 1.5, hex(s, 0.6)) +
            L('M28.6 59 L35.4 59 M28.6 64 L35.4 64', 2.8) +
            L('M28.6 59 L35.4 59 M28.6 64 L35.4 64', 1.3, '#f5e2a4'), // ciré à capuche
    ][collar]();
    const after =
        collar === 5
            ? P('M36 50 L44.4 49.4 L46.4 63 L38.4 64Z', '#c0392b', 1.9) +
              L('M37.8 56 L45 55.2 M38.4 60 L45.6 59.2', 1.6, '#f5d36b') +
              P('M19.6 45.6 Q19 42.6 22 42.4 Q32 47.6 42 42.4 Q45 42.6 44.4 45.6 L43.6 50 Q32 56 20.4 50Z', '#c0392b', 2) +
              L('M24.6 45 L24.4 51 M30 46.8 L30 52.8 M36 46.4 L36.4 52.4', 1.6, '#f5d36b')
            : collar === 9
              ? P('M24.8 42.6 Q32 46.4 39.2 42.6 L40.6 48.6 Q32 53.4 23.4 48.6Z', hex(s, light ? 0.93 : 0.86), 1.9) +
                L('M28 45.6 L27.6 49 M32 46.2 L32 49.8 M36 45.6 L36.4 49', 1, d)
              : '';
    return base + over + neck + after;
};

// ---- le petit détail ----
// under : sur la peau ou le vêtement ; sinon par-dessus les cheveux
const SKIN_EXTRAS = [1, 6, 7, 10];
const extraArt = (x, o) => {
    const { hatted, skin } = o;
    switch (x) {
        case 1: // taches de rousseur
            return [
                [23.4, 33.2],
                [25.4, 34.8],
                [22.2, 35],
                [40.6, 33.2],
                [38.6, 34.8],
                [41.8, 35],
            ]
                .map(([a, b]) => FC(a, b, 0.75, lum(skin) < 110 ? hex(skin, 0.6) : '#c46a3a'))
                .join('');
        case 2: // puces dorées
            return C(17.6, 35.2, 1.7, '#f5d36b', 1.1) + C(46.4, 35.2, 1.7, '#f5d36b', 1.1);
        case 4: // petit nœud
            return hatted ? bowTie(47.6, 36.4, '#e2412f', 0.78) : bowTie(41.6, 14.6, '#e2412f', 0.92);
        case 5: // brin de paille
            return L('M34.6 38 L46 42.4', 2.6) + L('M34.6 38 L46 42.4', 1.3, '#f0c64a') + E(47.6, 43, 2.8, 1.5, '#f5d36b', 22, 1.2);
        case 6: // grain de beauté
            return FC(37.8, 35.8, 0.95, lum(skin) < 100 ? hex(skin, 0.45) : '#4a2f1e');
        case 7: // pansement sur la joue
            return `<g transform="rotate(-18 40 34.6)">${R(36.6, 33, 7, 3.4, 1.5, '#f7dcb8', 1.2)}${FC(39.2, 34.7, 0.5, '#c98f62')}${FC(41, 34.7, 0.5, '#c98f62')}</g>`;
        case 8: // fleur à l'oreille
            return E(47.6, hatted ? 34 : 27, 3.6, 1.9, '#5aa83c', 60, 1.3) + flower(47, hatted ? 30.4 : 23, 3.1, '#f08ac0');
        case 9: // créoles dorées
            return [17.2, 46.8]
                .map(a => C(a, 37.4, 2.7, 'none', 2.8) + `<circle cx="${a}" cy="37.4" r="2.7" fill="none" stroke="#f5c542" stroke-width="1.3"/>`)
                .join('');
        case 10: // joues rosées
            return FE(23.2, 34.6, 3.6, 2.4, '#ee5b6e', 0.5) + FE(40.8, 34.6, 3.6, 2.4, '#ee5b6e', 0.5);
        case 11: {
            // barrette étoile
            const [a, b] = hatted ? [46.4, 28.6] : [41.6, 19.4];
            return P(
                `M${a} ${b - 4.2} L${a + 1.3} ${b - 1.5} L${a + 4.2} ${b - 1.1} L${a + 2.1} ${b + 1} L${a + 2.6} ${b + 3.9} L${a} ${b + 2.5} L${a - 2.6} ${b + 3.9} L${a - 2.1} ${b + 1} L${a - 4.2} ${b - 1.1} L${a - 1.3} ${b - 1.5}Z`,
                '#ffd23f',
                1.4,
            );
        }
        case 12: // médaillon cœur
            return (
                L('M25.4 46.4 Q32 55 38.6 46.4', 2.2) +
                L('M25.4 46.4 Q32 55 38.6 46.4', 1, '#f5c542') +
                P('M32 57.6 C27.6 54.4 28.4 50.6 32 52.4 C35.6 50.6 36.4 54.4 32 57.6Z', '#e2412f', 1.4)
            );
        default:
            return '';
    }
};

export function habitantArt(id) {
    const k = lookOf(id);
    const skin = SKINS[k.skin],
        hair = HAIRS[k.hairColor],
        dark = lum(skin) < 100;
    const hatted = hatHides(k),
        covered = FULL_HATS.includes(k.hat);
    const full = FULL_BEARD.includes(k.beard);
    // sans sourcils choisis, ceux du regard : froncés pour le malicieux, levés pour le surpris, épais pour le détail « Gros sourcils »
    const brows = k.brows || (k.extra === 3 ? 1 : k.eyes === 8 ? 3 : k.eyes === 9 ? 2 : 0);
    const blush = dark ? '#d2604e' : '#f28c84';
    const extra = extraArt(k.extra, { hatted, skin });
    const onSkin = SKIN_EXTRAS.includes(k.extra);
    return (
        (covered ? '' : hairBack(k.hair, hair, hatted)) +
        shirtArt(k.shirt, k.collar, skin) +
        (k.extra === 12 ? extra : '') +
        (covered ? '' : hairMid(k.hair, hair)) +
        E(18, 31, 2.9, 3.9, skin, 0, 2) +
        E(46, 31, 2.9, 3.9, skin, 0, 2) +
        L('M17.6 29.6 Q16.6 31 17.8 32.6 M46.4 29.6 Q47.4 31 46.2 32.6', 1.1, warm(skin, 0.32)) +
        C(32, 30, 14, skin, 2.4) +
        F('M40 38 Q45 33 45.6 27 Q47 36 39 42 Q36 43.5 32.5 43.8 Q37 42 40 38Z', warm(skin, 0.18), 0.72) +
        FE(23.2, 34.4, 3, 1.9, blush, dark ? 0.34 : 0.5) +
        FE(40.8, 34.4, 3, 1.9, blush, dark ? 0.34 : 0.5) +
        HL(26, 22, 4, 1.5, -20, dark ? 0.2 : 0.35) +
        (onSkin ? extra : '') +
        browsArt(brows, hair, skin) +
        eyesArt(k.eyes, EYES[k.eyeColor]) +
        (full
            ? beardArt(k.beard, hair, [4, 13].includes(k.hair) && !hatted && !covered) + mouthArt(k.mouth, 2.2, true)
            : mouthArt(k.mouth, STACHE.includes(k.beard) ? 2.4 : 0, false) + beardArt(k.beard, hair)) +
        noseArt(k.nose, skin) +
        (covered ? '' : hairFront(k.hair, hair, hatted)) +
        glassesArt(k.glasses) +
        hatArt(k.hat, k.hatColor ? SHIRTS[k.hatColor - 1] : '') +
        (onSkin || k.extra === 12 ? '' : extra)
    );
}
