// La ferme d'un jour, depuis la 1.276 : les avantages, l'établi, les rencontres, les défis, les rangs et les exploits.
// Les règles sont dans systems/jourfx.js (ce que valent les effets) et systems/jourplus.js (ce qui se choisit).
// need : ce que la ferme doit avoir pour qu'on le propose (voir jourSuits) ; fx : des effets qui durent, qui s'ajoutent entre eux ;
// now : ce qui arrive tout de suite

import { BENCH4, FAMS4, LEGENDS, MEETS4, PERKS4, STARS4 } from './jour4.js';

// ---------------- les familles ----------------
// trois avantages de la même famille donnent en plus celui de la famille
export const JOUR_FAMS = {
    main: {
        name: 'Main verte',
        icon: ['ui', 'jMoisson'],
        fx: { crop: 0.15, tree: 0.15, more: 0.15 },
        desc: 'Champ et verger : 15 % plus vite, 15 % de récolte en plus.',
    },
    feu: { name: 'Fourneaux', icon: ['ui', 'jFourneaux'], fx: { mach: 0.2, bake: 0.2 }, desc: 'Atelier : 20 % plus vite, un lot sur cinq en double.' },
    laine: { name: 'Bergerie', icon: ['ui', 'trough'], fx: { beast: 0.2, moreBeast: 0.3 }, desc: 'Pré : 20 % plus vite, 30 % de produits en plus.' },
    sou: { name: 'Négoce', icon: ['ui', 'stall'], fx: { sell: 0.15, off: 0.15 }, desc: 'Tout se vend 15 % plus cher et s’achète 15 % moins cher.' },
    temps: { name: 'Horlogerie', icon: ['ui', 'clock'], fx: { crop: 0.1, tree: 0.1, beast: 0.1, mach: 0.1 }, desc: 'Tout va 10 % plus vite.' },
    ...FAMS4,
};

// ---------------- les avantages ----------------
// rar : 1 courant, 2 rare, 3 très rare ; risk : un marché, avec son revers ; keep : se garde d'une ferme à l'autre
const perk = (fam, rar, id, name, icon, desc, x) => ({ id, name, icon, desc, fam, rar, ...x, keep: !x.now && !x.risk });
export const JOUR_PERKS = [
    // la main verte
    perk('main', 1, 'humus', 'Bonne terre', ['ui', 'soilWet'], 'Les cultures poussent 20 % plus vite.', { need: 'field', fx: { crop: 0.2 } }),
    perk('main', 1, 'gerbe', 'Grosses gerbes', ['item', 'wheat'], 'Une récolte sur deux donne un produit de plus.', { need: 'field', fx: { more: 0.25 } }),
    perk('main', 2, 'rosee', 'Goutte à goutte', ['ui', 'drop'], 'Plus rien n’est à arroser.', { need: 'water', fx: { water: 1 } }),
    perk('main', 1, 'semis', 'Plants repiqués', ['ui', 'nursery'], 'Ce que vous semez a déjà fait un cinquième du chemin.', {
        need: 'field',
        fx: { dew: 0.2 },
    }),
    perk('main', 1, 'glane', 'Glanage', ['ui', 'jGraine'], 'Une récolte sur deux rend sa graine.', { need: 'field', fx: { back: 0.5 } }),
    perk('main', 3, 'compost', 'Compost maison', ['item', 'fertilizer'], 'Tout ce que vous semez reçoit de l’engrais.', { need: 'fert', fx: { fert: 1 } }),
    perk('main', 2, 'quatre', 'Quatre parcelles', ['ui', 'jParcelles'], 'Quatre parcelles de plus, prêtes à semer.', {
        need: 'field',
        now: { boost: 'plots' },
    }),
    perk('main', 1, 'epi', 'L’épi d’or', ['ui', 'jOr'], 'Chaque parcelle récoltée rapporte 5 pièces.', { need: 'field', fx: { tip: 5 } }),
    perk('main', 1, 'sachets', 'Sachets bien remplis', ['ui', 'cpGraines'], 'Un sachet contient quatre graines de plus.', { need: 'seeds', fx: { sachet: 4 } }),
    perk('main', 2, 'geste', 'Le grand geste', ['ui', 'hand'], '« Récolter » sur huit parcelles ou plus donne 30 % de plus.', {
        need: 'sweep',
        fx: { sweep: 0.3 },
    }),
    perk('main', 1, 'arbres', 'Arbres choyés', ['ui', 'pruners'], 'Les arbres donnent 25 % plus vite.', { need: 'tree', fx: { tree: 0.25 } }),
    perk('main', 1, 'cueille', 'Paniers débordants', ['ui', 'basket'], 'Chaque arbre cueilli donne un fruit de plus.', {
        need: 'tree',
        fx: { moreTree: 0.34 },
    }),
    perk('main', 1, 'poignee', 'Une poignée de chaque', ['ui', 'seedPack'], 'Un sachet de cinq cultures différentes.', {
        need: 'field',
        now: { boost: 'packs' },
    }),
    perk('main', 2, 'mur', 'Tout mûr', ['item', 'corn'], 'Tout ce qui pousse est mûr tout de suite.', { need: 'grow', now: { boost: 'ripe' } }),
    perk('main', 1, 'cloche', 'Sous cloche', ['ui', 'greenhouse'], 'Les cultures hors saison poussent comme les autres.', {
        need: 'season',
        fx: { offseason: 1 },
    }),
    perk('main', 2, 'brille', 'Le coup d’œil', ['ui', 'sparkle'], 'Vos récoltes brillent deux fois plus souvent.', { need: 'shine', fx: { luck: 1 } }),
    // les fourneaux
    perk('feu', 1, 'huile', 'Engrenages huilés', ['ui', 'gear'], 'Les machines vont 25 % plus vite.', { need: 'mach', fx: { mach: 0.25 } }),
    perk('feu', 1, 'fournee', 'Grande fournée', ['ui', 'yield'], 'Un lot sur quatre sort en double.', { need: 'mach', fx: { bake: 0.25 } }),
    perk('feu', 1, 'file', 'La file s’allonge', ['ui', 'jFile'], 'Trois lots de plus en file sur chaque machine.', { need: 'queue', fx: { slots: 3 } }),
    perk('feu', 2, 'jumelle', 'Un second poste', ['ui', 'jSecond'], 'Votre première machine en reçoit une jumelle.', { need: 'post', now: { boost: 'post' } }),
    perk('feu', 1, 'louche', 'La louche d’or', ['ui', 'toque'], 'Chaque lot récupéré rapporte 15 pièces.', { need: 'mach', fx: { tipCook: 15 } }),
    perk('feu', 1, 'econome', 'Main économe', ['ui', 'jMoinsUn'], 'Un ingrédient sur cinq revient en grange.', { need: 'mach', fx: { spare: 0.2 } }),
    perk('feu', 1, 'braise', 'Un bon coup de feu', ['ui', 'bolt'], 'Tous les lots en file sont terminés.', { need: 'mach', now: { boost: 'lot' } }),
    perk('feu', 2, 'chef', 'La carte du chef', ['ui', 'critic'], 'Ce qui sort d’une machine se vend 40 % plus cher.', {
        need: 'sellCook',
        fx: { sellCook: 0.4 },
    }),
    perk('feu', 2, 'apprenti', 'L’apprenti', ['villager', 'jules'], 'Jules range les lots finis en grange à votre place.', { need: 'mach', fx: { auto: 1 } }),
    perk('feu', 1, 'moins', 'La recette allégée', ['ui', 'jMoinsUn'], 'Un ingrédient de moins par lot pendant un quart de la partie.', {
        need: 'mach',
        now: { boost: 'less' },
    }),
    // la bergerie
    perk('laine', 1, 'foin', 'Le foin offert', ['item', 'feed'], 'Les rations ne coûtent plus rien.', { need: 'ration', fx: { ration: 1 } }),
    perk('laine', 1, 'trot', 'Bon pied, bon œil', ['animal', 'goat'], 'Les bêtes donnent 25 % plus vite.', { need: 'beast', fx: { beast: 0.25 } }),
    perk('laine', 1, 'seau', 'Le grand seau', ['ui', 'yield'], 'Chaque ramassage donne un produit de plus.', { need: 'beast', fx: { moreBeast: 0.5 } }),
    perk('laine', 1, 'petit', 'Une bouche de plus', ['ui', 'jUneBete'], 'Une bête adulte rejoint le pré.', { need: 'room', now: { boost: 'beast' } }),
    perk('laine', 1, 'clochette', 'La clochette d’or', ['ui', 'cowbell'], 'Chaque ramassage rapporte 10 pièces.', { need: 'beast', fx: { hen: 10 } }),
    perk('laine', 2, 'berger', 'Le berger', ['villager', 'lea'], 'Léa nourrit les bêtes à votre place.', { need: 'beast', fx: { herd: 1 } }),
    perk('laine', 1, 'tonte', 'La belle toison', ['item', 'wool'], 'Ce que donnent les bêtes se vend 40 % plus cher.', {
        need: 'sellBeast',
        fx: { sellBeast: 0.4 },
    }),
    perk('laine', 2, 'foinOr', 'Du foin d’or', ['ui', 'jFoinOr'], 'Les huit prochains ramassages comptent double.', { need: 'beast', now: { boost: 'hay' } }),
    // le négoce
    perk('sou', 1, 'etal', 'Bel étal', ['ui', 'stall'], 'Tout se vend 15 % plus cher.', { need: 'sell', fx: { sell: 0.15 } }),
    perk('sou', 2, 'gros', 'Vente en gros', ['ui', 'truckIcon'], 'Un tas de vingt ou plus se vend 40 % plus cher.', { need: 'bulk', fx: { bulk: 0.4 } }),
    perk('sou', 1, 'remise', 'Le bon client', ['ui', 'price'], 'Tout s’achète 25 % moins cher.', { need: 'buy', fx: { off: 0.25 } }),
    perk('sou', 1, 'tirelire', 'La tirelire', ['ui', 'vault'], 'La caisse grossit de 3 %, vingt fois dans la partie.', {
        need: 'money',
        fx: { interest: 0.03 },
    }),
    perk('sou', 1, 'bourse', 'La bourse retrouvée', ['ui', 'coin'], '180 pièces arrivent tout de suite en caisse.', { need: 'money', now: { coins: 180 } }),
    perk('sou', 2, 'enseigne', 'L’enseigne peinte', ['ui', 'copperBell'], 'Des clients passent, et ils paient une fois et demie le prix.', {
        need: 'clients',
        fx: { clients: 1 },
    }),
    perk('sou', 1, 'pourboire', 'Les pourboires', ['ui', 'heart'], 'Les clients paient 40 % de plus.', { need: 'orders', fx: { pay: 0.4 } }),
    perk('sou', 1, 'double', 'La vente du jour', ['ui', 'gavel'], 'La prochaine vente rapporte le double.', { need: 'sell', now: { boost: 'sale' } }),
    perk('sou', 1, 'rabais', 'L’ami menuisier', ['item', 'tools'], 'L’établi coûte 35 % moins cher.', { need: 'bench', fx: { benchOff: 0.35 } }),
    perk('sou', 2, 'atelier', 'Deux tours d’établi', ['ui', 'jEtabli'], 'Vos deux prochaines améliorations sont offertes.', {
        need: 'bench',
        now: { bench: 2 },
    }),
    perk('sou', 1, 'place', 'La grange agrandie', ['ui', 'granary'], 'La grange gagne la moitié de sa place.', { need: 'barn', fx: { room: 0.5 } }),
    // l'horlogerie
    perk('temps', 2, 'sablier', 'Un peu plus de temps', ['ui', 'jour'], 'La partie dure un dixième de plus.', { need: 'time', now: { boost: 'time' } }),
    perk('temps', 1, 'finale', 'Le dernier souffle', ['ui', 'jQuart'], 'Dans le dernier quart, tout va 40 % plus vite.', { fx: { rush: 0.4 } }),
    perk('temps', 2, 'theo', 'Un commis pour un quart', ['villager', 'yann'], 'Yann récolte et arrose pendant un quart de la partie.', {
        need: 'clerk',
        now: { boost: 'clerk' },
    }),
    perk('temps', 1, 'soleil', 'Un grand soleil', ['ui', 'w_sun'], 'Tout pousse deux fois plus vite pendant un sixième de la partie.', {
        need: 'grow',
        now: { boost: 'sun' },
    }),
    perk('temps', 2, 'bond', 'Un bond en avant', ['ui', 'jBond'], 'La ferme avance d’un douzième de la partie, sans que le temps passe.', {
        now: { boost: 'leap' },
    }),
    perk('temps', 2, 'deux', 'Deux récoltes pour une', ['ui', 'yield'], 'Les douze prochaines récoltes comptent double.', {
        need: 'grow',
        now: { boost: 'double' },
    }),
    perk('temps', 3, 'encore', 'Le coup de pouce revient', ['ui', 'loop'], 'Vous pourrez vous en servir une fois de plus.', {
        need: 'again',
        now: { again: 1 },
    }),
    perk('temps', 1, 'rythme', 'Le bon rythme', ['ui', 'speed'], 'Le champ, le pré et l’atelier vont 10 % plus vite.', {
        fx: { crop: 0.1, tree: 0.1, beast: 0.1, mach: 0.1 },
    }),
    perk('temps', 1, 'repit', 'Un répit', ['ui', 'lock'], 'La première contrainte s’efface pendant un quart de la partie.', {
        need: 'lift',
        now: { boost: 'lift' },
    }),
    // les marchés : un avantage fort, et son revers
    perk('main', 2, 'forcer', 'Forcer la terre', ['ui', 'jLasse'], 'Les cultures poussent 50 % plus vite, mais tout se vend 30 % moins cher.', {
        risk: 1,
        need: 'field',
        fx: { crop: 0.5, sell: -0.3 },
    }),
    perk('sou', 2, 'emprunt', 'L’emprunt', ['ui', 'jDette'], 'Une grosse somme tout de suite, et un quart de plus à rembourser sur vos ventes.', {
        risk: 1,
        need: 'loan',
        now: { coins: 400, debt: 500 },
    }),
    perk('temps', 2, 'sprint', 'Tout donner', ['ui', 'jCourte'], 'Tout va 35 % plus vite, mais la partie dure un dixième de moins.', {
        risk: 1,
        need: 'time',
        fx: { crop: 0.35, tree: 0.35, beast: 0.35, mach: 0.35 },
        now: { dur: -0.1 },
    }),
    perk('feu', 2, 'surchauffe', 'La surchauffe', ['ui', 'jUse'], 'Les machines vont deux fois plus vite, mais une panne arrive tout de suite.', {
        risk: 1,
        need: 'mach',
        fx: { mach: 0.9 },
        now: { broken: 1 },
    }),
    perk('laine', 2, 'gourmandes', 'Les gourmandes', ['ui', 'jCaprice'], 'Les ramassages donnent le double, mais les rations aussi coûtent le double.', {
        risk: 1,
        need: 'ration',
        fx: { moreBeast: 1, rations: 1 },
    }),
    perk('main', 3, 'voeu', 'Repartir de rien', ['ui', 'jSansSou'], 'La caisse se vide, et le champ pousse 60 % plus vite jusqu’à la fin.', {
        risk: 1,
        need: 'vow',
        fx: { crop: 0.6, tree: 0.6 },
        now: { broke: 1 },
    }),
    // 1.294
    ...PERKS4,
    ...LEGENDS,
];

// ---------------- l'établi ----------------
// ce que les pièces achètent en cours de partie : max paliers, chacun une fois et demie plus cher que le précédent
export const JOUR_BENCH = [
    {
        id: 'soil',
        name: 'Terre enrichie',
        icon: ['ui', 'soilWet'],
        cost: 70,
        max: 5,
        need: 'field',
        fx: { crop: 0.12 },
        desc: 'Les cultures poussent 12 % plus vite.',
    },
    {
        id: 'plot',
        name: 'Une parcelle de plus',
        icon: ['ui', 'jParcelles'],
        cost: 55,
        max: 6,
        need: 'field',
        now: { plots: 1 },
        desc: 'Prête à semer tout de suite.',
    },
    {
        id: 'sickle',
        name: 'Faucille affûtée',
        icon: ['item', 'wheat'],
        cost: 110,
        max: 5,
        need: 'field',
        fx: { more: 0.15 },
        desc: 'Le champ donne 15 % de plus.',
    },
    { id: 'drip', name: 'Tuyau percé de trous', icon: ['ui', 'drop'], cost: 160, max: 1, need: 'water', fx: { water: 1 }, desc: 'Plus rien n’est à arroser.' },
    {
        id: 'ladder',
        name: 'Échelle de verger',
        icon: ['ui', 'ladder'],
        cost: 90,
        max: 5,
        need: 'tree',
        fx: { tree: 0.12, moreTree: 0.12 },
        desc: 'Les arbres donnent 12 % plus vite, et 12 % de plus.',
    },
    {
        id: 'oil',
        name: 'Machines huilées',
        icon: ['ui', 'gear'],
        cost: 90,
        max: 5,
        need: 'mach',
        fx: { mach: 0.15 },
        desc: 'Les machines vont 15 % plus vite.',
    },
    {
        id: 'tray',
        name: 'Plaques plus larges',
        icon: ['ui', 'shelf'],
        cost: 140,
        max: 4,
        need: 'mach',
        fx: { bake: 0.15 },
        desc: 'L’atelier donne 15 % de plus.',
    },
    { id: 'queue', name: 'File plus longue', icon: ['ui', 'jFile'], cost: 60, max: 3, need: 'queue', fx: { slots: 2 }, desc: 'Deux lots de plus en file.' },
    {
        id: 'post',
        name: 'Second poste',
        icon: ['ui', 'jSecond'],
        cost: 260,
        max: 1,
        need: 'post',
        now: { boost: 'post' },
        desc: 'Une jumelle pour votre première machine.',
    },
    {
        id: 'trough',
        name: 'Auge garnie',
        icon: ['ui', 'trough'],
        cost: 80,
        max: 5,
        need: 'beast',
        fx: { beast: 0.15 },
        desc: 'Les bêtes donnent 15 % plus vite.',
    },
    {
        id: 'pail',
        name: 'Seaux plus grands',
        icon: ['ui', 'jUneBete'],
        cost: 130,
        max: 4,
        need: 'beast',
        fx: { moreBeast: 0.2 },
        desc: 'Le pré donne 20 % de plus.',
    },
    { id: 'sign', name: 'Étal repeint', icon: ['ui', 'stall'], cost: 120, max: 4, need: 'sell', fx: { sell: 0.12 }, desc: 'Tout se vend 12 % plus cher.' },
    {
        id: 'loft',
        name: 'Grenier',
        icon: ['ui', 'granary'],
        cost: 50,
        max: 4,
        need: 'barn',
        fx: { room: 0.35 },
        desc: 'Un tiers de place en plus dans la grange.',
    },
    {
        id: 'hand',
        name: 'Un commis à demeure',
        icon: ['villager', 'yann'],
        cost: 420,
        max: 1,
        need: 'clerk',
        now: { clerk: 1 },
        desc: 'Yann récolte et arrose jusqu’à la fin.',
    },
    // 1.294
    ...BENCH4,
];

// ---------------- les rencontres ----------------
// quelqu'un passe et propose deux choses. a et b : t le bouton, sub ce qu'on y gagne, cost des pièces, give un tas à donner,
// et ce qui arrive : coins, fx, tmp (la part de la partie, l'effet), stock, boost, bench, perk, dur, odds (une chance sur deux)
const meet = (id, who, need, text, a, b) => ({ id, who, need, text, a, b });
const NO = (t = 'Non merci', sub = 'Rien ne change') => ({ t, sub });
export const JOUR_MEETS = [
    meet(
        'seeds',
        'gaspard',
        'field',
        'J’ai trop de semences cette année. Tu m’en débarrasses ?',
        { t: 'Prendre le sac', sub: 'Douze graines de votre ferme', stock: ['seeds', 12] },
        { t: 'L’aider à les vendre', sub: 'Il vous donne 60 pièces', coins: 60 },
    ),
    meet(
        'scare',
        'marcel',
        'field',
        'Les corbeaux tournent. Je te monte un épouvantail, ou tu tentes ta chance ?',
        { t: 'Monter l’épouvantail', sub: 'Le champ donne 15 % de plus', cost: 60, fx: { more: 0.15 } },
        {
            t: 'Tenter sa chance',
            sub: 'Une fois sur deux, deux parcelles perdues',
            odds: [
                { coins: 40, say: 'Pas un corbeau. Marcel vous doit 40 pièces.' },
                { lose: 2, say: 'Les corbeaux ont pris deux parcelles.' },
            ],
        },
    ),
    meet(
        'well',
        'odile',
        'water',
        'Le puits est plein. On ouvre la vanne maintenant, ou on garde l’eau pour vendre ?',
        { t: 'Ouvrir la vanne', sub: 'Tout reste arrosé pendant un quart', boost: 'water' },
        { t: 'Vendre l’eau', sub: '80 pièces', coins: 80 },
    ),
    meet(
        'bees',
        'hugues',
        'field',
        'Mes abeilles cherchent des fleurs. Elles peuvent passer chez toi ?',
        { t: 'Les accueillir', sub: 'Le champ pousse 50 % plus vite pendant un sixième', tmp: [1 / 6, { crop: 0.5 }] },
        { t: 'Demander du miel', sub: 'Il paie 70 pièces pour la gêne', coins: 70 },
    ),
    meet(
        'taste',
        'gaston',
        'goal',
        'Je goûterais bien ta production. Deux, trois, pas plus.',
        { t: 'Lui offrir', sub: 'Il prend un tiers de votre plus gros tas, et tout se vend 20 % plus cher', give: 1 / 3, fx: { sell: 0.2 } },
        { t: 'Le faire payer', sub: '60 pièces', coins: 60 },
    ),
    meet(
        'cart',
        'paul',
        'sell',
        'Mon camion repart vide. Je prends ton plus gros tas une fois et demie son prix.',
        { t: 'Charger le camion', sub: 'Vend votre plus gros tas, à une fois et demie', truck: 1.5 },
        NO('Garder le tas'),
    ),
    meet(
        'coin',
        'tiago',
        'coins',
        'Pile ou face ? Tu mises 80, tu peux repartir avec 200.',
        {
            t: 'Jouer',
            sub: 'Une chance sur deux',
            cost: 80,
            odds: [{ coins: 200, say: 'Pile. Vous gagnez 200 pièces.' }, { say: 'Face. Tiago garde la mise.' }],
        },
        NO('Garder ses pièces'),
    ),
    meet(
        'oldman',
        'anselme',
        '',
        'Un vieil outil contre un coup de main. Ou une histoire, c’est gratuit.',
        { t: 'L’outil', sub: 'Un tour d’établi offert', bench: 1 },
        { t: 'L’histoire', sub: 'Un avantage à choisir, mais la partie perd un vingtième', perk: 1, dur: -0.05 },
    ),
    meet(
        'smith',
        'bruno',
        'mach',
        'Ta machine grince. Je la démonte et je la remonte, ou je la laisse ?',
        { t: 'La remonter', sub: 'L’atelier va 25 % plus vite', cost: 90, fx: { mach: 0.25 } },
        { t: 'Juste l’huiler', sub: 'Un sixième de la partie, 40 % plus vite', tmp: [1 / 6, { mach: 0.4 }] },
    ),
    meet(
        'apron',
        'gaston',
        'mach',
        'Une grosse tablée ce soir. Tu peux pousser les fours ?',
        { t: 'Pousser les fours', sub: 'Un lot sur deux en double, pendant un sixième', tmp: [1 / 6, { bake: 0.5 }] },
        { t: 'Finir ce qui est en route', sub: 'Tous les lots en file sont terminés', boost: 'lot' },
    ),
    meet(
        'lamb',
        'lea',
        'room',
        'J’ai une bête de trop. Elle mange, mais elle donne.',
        { t: 'L’adopter', sub: 'Une bête adulte de plus', boost: 'beast' },
        { t: 'Lui trouver une famille', sub: '90 pièces', coins: 90 },
    ),
    meet(
        'salt',
        'yann',
        'beast',
        'Une pierre de sel pour ton pré ? Elles adorent.',
        { t: 'Poser la pierre', sub: 'Les bêtes donnent 25 % plus vite', cost: 70, fx: { beast: 0.25 } },
        { t: 'Un seau d’avance', sub: 'Les huit prochains ramassages doublent', boost: 'hay' },
    ),
    meet(
        'school',
        'lucie',
        '',
        'La classe voudrait visiter. Ça fait du bruit, mais les parents achètent.',
        { t: 'Les recevoir', sub: 'Tout se vend 60 % plus cher, pendant un sixième', tmp: [1 / 6, { sell: 0.6 }] },
        { t: 'Les faire travailler', sub: 'Yann et la classe récoltent pendant un quart', boost: 'clerk' },
    ),
    meet(
        'photo',
        'ines',
        '',
        'Une photo pour le journal ? Il faut poser un moment.',
        { t: 'Poser', sub: '150 pièces, mais la partie perd un vingtième', coins: 150, dur: -0.05 },
        NO('Pas le temps'),
    ),
    meet(
        'storm',
        'morgane',
        'grow',
        'Gros grain à l’ouest. Tu rentres tout, ou tu laisses pousser ?',
        { t: 'Tout rentrer', sub: 'Ce qui pousse est mûr tout de suite', cost: 60, boost: 'ripe' },
        { t: 'Laisser pousser', sub: 'La pluie arrose pendant un quart', boost: 'water' },
    ),
    meet(
        'barter',
        'idris',
        'goal',
        'Je troque : la moitié de ton plus gros tas contre ce que tu cherches.',
        { t: 'Troquer', sub: 'La moitié du plus gros tas contre autant de graines', give: 0.5, stock: ['seeds', 18] },
        { t: 'Vendre plutôt', sub: 'Il l’achète au double', truckHalf: 2 },
    ),
    meet(
        'fert',
        'agathe',
        'fert',
        'J’ai du fumier bien mûr. Ça sent, mais ça marche.',
        { t: 'Prendre les sacs', sub: 'Dix engrais', boost: 'fert' },
        { t: 'L’étendre pour vous', sub: 'Tout ce que vous semez en reçoit, contre 140 pièces', cost: 140, fx: { fert: 1 } },
    ),
    meet(
        'fence',
        'duval',
        'field',
        'Cette bande de terre, là, au bord. Je te la laisse.',
        { t: 'L’acheter', sub: 'Quatre parcelles de plus', cost: 90, boost: 'plots' },
        { t: 'La louer', sub: 'Une parcelle de plus, sans rien payer', plots: 1 },
    ),
    meet(
        'bank',
        'octave',
        'sell',
        'Un petit prêt ? Tu rembourses sur tes ventes, sans te presser.',
        { t: 'Emprunter', sub: '250 pièces, 320 à rembourser', coins: 250, debt: 320 },
        NO('Rester sans dette'),
    ),
    meet(
        'song',
        'margaux',
        '',
        'Je te chante quelque chose pendant que tu travailles ?',
        { t: 'Écouter', sub: 'Tout va 15 % plus vite', cost: 80, fx: { crop: 0.15, tree: 0.15, beast: 0.15, mach: 0.15 } },
        { t: 'Chanter avec elle', sub: 'Tout va deux fois plus vite, pendant un douzième', tmp: [1 / 12, { crop: 1, tree: 1, beast: 1, mach: 1 }] },
    ),
    meet(
        'list',
        'rose',
        'sell',
        'Mes voisines veulent toutes la même chose que toi. Je leur dis de passer ?',
        { t: 'Qu’elles viennent', sub: 'Des clients passent jusqu’à la fin', fx: { clients: 1 } },
        { t: 'Une seule commande', sub: 'Un client qui paie triple', boost: 'client' },
    ),
    meet(
        'clock',
        'victor',
        'time',
        'Je peux retarder l’horloge du clocher. Ça ne se verra pas.',
        { t: 'La retarder', sub: 'La partie dure un dixième de plus', cost: 110, boost: 'time' },
        { t: 'La laisser', sub: 'Il vous donne 50 pièces pour votre silence', coins: 50 },
    ),
    meet(
        'nurse',
        'agnes',
        'field',
        'Des plants déjà grands, ou des graines ? Je n’ai la place que pour un des deux.',
        { t: 'Les plants', sub: 'Ce que vous semez a un cinquième d’avance', fx: { dew: 0.2 } },
        { t: 'Les graines', sub: 'Un sachet de cinq cultures', boost: 'packs' },
    ),
    meet(
        'tree',
        'duval',
        'tree',
        'Je taille tes arbres maintenant, ou je repasse ?',
        { t: 'Tailler', sub: 'Les arbres donnent 25 % plus vite', cost: 70, fx: { tree: 0.25 } },
        { t: 'Secouer les branches', sub: 'Tous les fruits sont mûrs', boost: 'ripe' },
    ),
    meet(
        'game',
        'jules',
        '',
        'On fait la course jusqu’à la mare ? Si je perds, je t’aide.',
        {
            t: 'Courir',
            sub: 'Une fois sur deux, Jules aide pendant un quart',
            odds: [{ boost: 'clerk', say: 'Vous arrivez premier : Jules prend un panier.' }, { say: 'Jules arrive premier, et il en rit encore.' }],
        },
        { t: 'Le laisser gagner', sub: '30 pièces, trouvées près de la mare', coins: 30 },
    ),
    meet(
        'crate',
        'yasmine',
        '',
        'Une caisse fermée. Je ne sais pas ce qu’il y a dedans. 50 pièces.',
        {
            t: 'L’acheter',
            sub: 'Une surprise, bonne ou moins bonne',
            cost: 50,
            odds: [
                { bench: 2, say: 'Des outils : deux tours d’établi offerts.' },
                { stock: ['mess', 10], say: 'Dix produits en vrac.' },
            ],
        },
        NO('La laisser fermée'),
    ),
    meet(
        'swap',
        'mei',
        'again',
        'Tu tiens à ton coup de pouce ? Je te l’échange contre un avantage au choix.',
        { t: 'Échanger', sub: 'Le coup de pouce contre un avantage', swapBoost: 1, perk: 1 },
        NO('Le garder'),
    ),
    meet(
        'snow',
        'tuomas',
        'grow',
        'J’ai des lanternes pour chauffer les pousses. Elles brûlent une heure.',
        { t: 'Les allumer', sub: 'Tout pousse deux fois plus vite, pendant un sixième', cost: 90, boost: 'sun' },
        { t: 'Les vendre pour lui', sub: '70 pièces', coins: 70 },
    ),
    meet(
        'inspector',
        'octave',
        'money',
        'Contrôle de la caisse. Un dixième, ou un petit service ?',
        { t: 'Payer le dixième', sub: 'La caisse perd 10 %', tax: 0.1 },
        { t: 'Rendre service', sub: 'La partie perd un vingtième', dur: -0.05 },
    ),
    meet(
        'recipe',
        'odette',
        'mach',
        'Je te confie mon tour de main, mais tu ne le dis à personne.',
        { t: 'Le tour de main', sub: 'Un ingrédient sur cinq revient en grange', fx: { spare: 0.2 } },
        { t: 'Le carnet entier', sub: 'Un avantage à choisir', cost: 120, perk: 1 },
    ),
    meet(
        'fair',
        'maeva',
        'sell',
        'La foire ferme. Il me reste un emplacement, si tu fais vite.',
        { t: 'Prendre l’emplacement', sub: 'La prochaine vente rapporte le double', boost: 'sale' },
        { t: 'Partager l’emplacement', sub: 'Tout se vend 12 % plus cher, jusqu’à la fin', fx: { sell: 0.12 } },
    ),
    meet(
        'nap',
        'marcel',
        '',
        'Tu as l’air fatigué. Une sieste, et ça repart.',
        {
            t: 'Faire la sieste',
            sub: 'La partie perd un vingtième, puis tout va 12 % plus vite',
            dur: -0.05,
            fx: { crop: 0.12, tree: 0.12, beast: 0.12, mach: 0.12 },
        },
        { t: 'Boire un café', sub: 'Tout va 40 % plus vite, pendant un douzième', tmp: [1 / 12, { crop: 0.4, tree: 0.4, beast: 0.4, mach: 0.4 }] },
    ),
    meet(
        'mole',
        'gaspard',
        'field',
        'Une taupe se promène chez toi. Je la déplace ?',
        { t: 'La déplacer', sub: 'Elle laisse un trésor : 90 pièces', cost: 30, coins: 90 },
        {
            t: 'La laisser creuser',
            sub: 'Une fois sur deux, une parcelle de plus',
            odds: [
                { plots: 1, say: 'La taupe a retourné une parcelle neuve.' },
                { lose: 1, say: 'La taupe a mangé une pousse.' },
            ],
        },
    ),
    meet(
        'letter',
        'ingrid',
        '',
        'Une lettre pour toi, sans timbre. Il y a 40 pièces à payer.',
        {
            t: 'Payer le port',
            sub: 'Une fois sur deux, un avantage à choisir',
            cost: 40,
            odds: [
                { perk: 1, say: 'La lettre vaut un avantage.' },
                { coins: 60, say: 'La lettre contenait 60 pièces.' },
            ],
        },
        NO('La refuser'),
    ),
    meet(
        'milk',
        'lucie',
        'beast',
        'L’école manque de goûters. Tu nous donnes ce qui traîne ?',
        { t: 'Donner', sub: 'Un tiers du plus gros tas, et le pré donne 30 % de plus', give: 1 / 3, fx: { moreBeast: 0.3 } },
        { t: 'Vendre au prix', sub: '50 pièces', coins: 50 },
    ),
    meet(
        'boots',
        'kenji',
        '',
        'Je cherche du travail pour la journée. Payé d’avance.',
        { t: 'L’embaucher', sub: 'Il récolte et arrose jusqu’à la fin', cost: 180, clerk: 1 },
        NO('Pas cette fois'),
    ),
    // 1.294
    ...MEETS4,
];

// ---------------- les défis ----------------
// trois par ferme, à côté du but : une étoile chacun. n vient de ce que le robot a fait
export const JOUR_STARS = [
    { id: 'harv', icon: ['ui', 'jMoisson'], text: n => `Récolter ${n} fois au champ` },
    { id: 'pick', icon: ['ui', 'basket'], text: n => `Cueillir ${n} arbres` },
    { id: 'gather', icon: ['ui', 'trough'], text: n => `Ramasser ${n} fois au pré` },
    { id: 'lots', icon: ['ui', 'jFourneaux'], text: n => `Sortir ${n} lots de l’atelier` },
    { id: 'kinds', icon: ['ui', 'crate'], text: n => `Sortir ${n} produits différents` },
    { id: 'sold', icon: ['ui', 'stall'], text: n => `Gagner ${n} pièces au marché` },
    { id: 'rich', icon: ['ui', 'coin'], text: n => `Avoir ${n} pièces en caisse` },
    { id: 'bench', icon: ['ui', 'jEtabli'], text: n => `Acheter ${n} améliorations à l’établi` },
    { id: 'big', icon: ['ui', 'yield'], text: n => `Récolter ${n} parcelles d’un seul geste` },
    { id: 'early', icon: ['ui', 'jMoitie'], text: () => 'Avoir le bronze avant la mi-temps' },
    { id: 'lead', icon: ['ui', 'speed'], text: () => 'Dépasser votre rival avant la mi-temps' },
    { id: 'fam', icon: ['ui', 'jDon'], text: () => 'Réunir trois avantages de la même famille' },
    { id: 'pure', icon: ['ui', 'yield'], text: () => 'Finir sans le coup de pouce', end: true },
    { id: 'tidy', icon: ['ui', 'jZero'], text: () => 'Finir avec moins de dix produits en grange', end: true },
    // 1.294
    ...STARS4,
];

// ---------------- les rangs ----------------
// pts : les points des médailles et des étoiles ; gift : des matériaux rares ; deco : une décoration
export const JOUR_RANKS = [
    [0, 'Curieux'],
    [5, 'Journalier'],
    [15, 'Glaneur'],
    [30, 'Semeur'],
    [50, 'Bouvier'],
    [75, 'Faucheur'],
    [105, 'Vigneron'],
    [140, 'Métayer'],
    [180, 'Régisseur'],
    [230, 'Fermier'],
    [290, 'Maître fermier'],
    [360, 'Compagnon'],
    [450, 'Intendant'],
    [560, 'Doyen'],
    [700, 'Maître des saisons'],
    [880, 'Grand régisseur'],
    [1100, 'Gardien de la vallée'],
    [1400, 'Maître du sablier'],
    [1800, 'Mémoire du village'],
    [2400, 'Légende d’un jour'],
    // 1.294
    [3200, 'Ami des quatre vents'],
    [4200, 'Gardien des cloches'],
    [5500, 'Maître des sept chemins'],
    [7200, 'Âme de la vallée'],
    [10000, 'Celui qui fait lever le jour'],
].map(([pts, name], k) => ({ pts, name, gift: k ? 3 + Math.floor(k / 2) : 0, deco: k > 0 && k % 4 === 0 }));

// ---------------- les exploits ----------------
// un compteur du carnet, et trois paliers ; chaque palier donne ses points
const feat = (id, icon, names, steps, text) => steps.map((n, k) => ({ id: `${id}${k + 1}`, stat: id, icon, name: names[k], n, text: text(n), pts: 2 + 2 * k }));
// à l'unité, la phrase s'accorde
const many = (t, single) => n => (n === 1 && single) || t.replace('#', String(n).replace(/(?=(\d{3})+$)(?<=\d)/g, ' '));
export const JOUR_FEATS = [
    ...feat('n', ['ui', 'jour'], ['Première gerbe', 'L’habitude', 'Jour après jour'], [5, 30, 150], many('Finir # fermes')),
    ...feat('gold', ['ui', 'medalG'], ['L’or au fond du seau', 'Mains d’or', 'La mine d’or'], [3, 20, 80], many('Gagner # médailles d’or ou mieux')),
    ...feat(
        'plat',
        ['ui', 'medalP'],
        ['Au-delà de l’or', 'Le reflet', 'Rien au-dessus'],
        [1, 10, 40],
        many('Gagner # médailles de platine', 'Gagner une médaille de platine'),
    ),
    ...feat('stars', ['ui', 'star'], ['Trois petites étoiles', 'La Grande Ourse', 'La Voie lactée'], [10, 60, 250], many('Gagner # étoiles')),
    ...feat('harv', ['ui', 'jMoisson'], ['La faux légère', 'Le dos solide', 'La plaine entière'], [300, 3000, 20000], many('Récolter # parcelles')),
    ...feat('gather', ['ui', 'trough'], ['Le premier seau', 'Ami des bêtes', 'La grande transhumance'], [60, 600, 4000], many('Ramasser # fois au pré')),
    ...feat('lots', ['ui', 'jFourneaux'], ['Le feu prend', 'La fournée', 'Le four ne s’éteint plus'], [100, 1000, 6000], many('Sortir # lots de l’atelier')),
    ...feat(
        'coins',
        ['ui', 'coin'],
        ['La petite monnaie', 'La caisse pleine', 'Le trésor du jour'],
        [10000, 150000, 2000000],
        many('Gagner # pièces au marché'),
    ),
    ...feat('perks', ['ui', 'jDon'], ['Un don', 'Doué', 'Comblé'], [15, 120, 600], many('Prendre # avantages')),
    ...feat(
        'fams',
        ['ui', 'loop'],
        ['La paire et demie', 'L’esprit de famille', 'La grande famille'],
        [1, 12, 60],
        many('Réunir # fois une famille d’avantages'),
    ),
    ...feat('meets', ['villager', 'odette'], ['Bonjour', 'Bon voisin', 'Tout le village'], [15, 120, 600], many('Répondre à # rencontres')),
    ...feat('bench', ['ui', 'jEtabli'], ['Le premier clou', 'L’artisan', 'Le maître d’œuvre'], [20, 200, 1000], many('Acheter # améliorations à l’établi')),
    ...feat('goals', ['ui', 'jBingo'], ['Touche-à-tout', 'Presque tout', 'Tout savoir faire'], [8, 20, 32], many('Gagner une médaille dans # buts différents')),
    ...feat('tour', ['ui', 'jTourVal'], ['En chemin', 'À mi-parcours', 'Le tour est fait'], [6, 30, 60], many('Réussir # étapes du Tour de la vallée')),
    ...feat('run', ['ui', 'jSept'], ['Trois d’affilée', 'Cinq d’affilée', 'Sept d’affilée'], [3, 5, 7], many('Enchaîner # fermes d’affilée')),
    ...feat('runs', ['ui', 'jSept'], ['Une série', 'Cinq séries', 'Vingt séries'], [1, 5, 20], many('Finir # séries de sept fermes', 'Finir une série de sept fermes')),
    // 1.294
    ...feat('hours', ['ui', 'jHeureOr'], ['Le premier or', 'Les belles soirées', 'Le soleil ne se couche plus'], [5, 60, 400], many('Vivre # heures dorées')),
    ...feat(
        'legends',
        ['ui', 'jLegende'],
        ['Il était une fois', 'Le conteur', 'Le livre entier'],
        [1, 15, 60],
        many('Prendre # avantages légendaires', 'Prendre un avantage légendaire'),
    ),
    ...feat('steps', ['ui', 'jEtapes'], ['De fil en aiguille', 'Sans reprendre son souffle', 'La longue marche'], [20, 200, 1200], many('Réussir # petits buts')),
    ...feat('bets', ['ui', 'jPari'], ['Chiche', 'Main sûre', 'Jamais pris en défaut'], [2, 20, 80], many('Tenir # paris de la mi-temps')),
    ...feat('endless', ['ui', 'jSansFin'], ['Encore un', 'Encore dix', 'Encore, toujours'], [8, 18, 30], many('Réussir # buts d’affilée dans la ferme sans fin')),
    ...feat('wall', ['ui', 'jMur'], ['Une belle étagère', 'Un mur bien rempli', 'Plus un clou de libre'], [5, 18, 40], many('Gagner l’or dans # buts différents')),
    ...feat('champs', ['ui', 'jChampion'], ['Un bon week-end', 'Le prétendant', 'Le champion'], [1, 6, 25], many('Battre # champions du week-end', 'Battre un champion du week-end')),
    ...feat('months', ['ui', 'jSaison'], ['Un mois plein', 'Une saison pleine', 'Une année pleine'], [1, 3, 12], many('Finir # saisons du mois', 'Finir une saison du mois')),
];

// ---------------- les rivaux ----------------
// il joue la même ferme que vous : son score est celui de l'or
export const JOUR_RIVALS = [
    'gaspard',
    'odile',
    'jules',
    'ines',
    'yann',
    'bruno',
    'lea',
    'margaux',
    'tiago',
    'victor',
    'agnes',
    'idris',
    'yasmine',
    'tuomas',
    'ingrid',
    'kenji',
];

// ---------------- sept fermes d'affilée ----------------
export const JOUR_RUN = {
    farms: 7,
    lives: 3,
    dur: 'm5',
    levels: [1, 1, 2, 2, 2, 3, 3],
    aims: [1, 1, 1, 2, 2, 2, 3], // la médaille qu'il faut
    gift: 10, // la première série finie de la semaine, plus une décoration
};
