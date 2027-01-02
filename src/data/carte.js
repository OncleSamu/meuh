// La carte blanche, suite (1.311) : la grotte et ses reliques, la malle, les travaux, les tournées, le feu de camp,
// les missions, le journal d'Odile, le pari, le temps qu'il fait, et la carte du monde.

export const CARTE = {
    cave: 2, // les pas pour entrer dans la grotte
    rooms: 5, // les salles d'une grotte
    lost: 0.5, // ce qu'un éboulis garde du butin
    shards: 3, // les morceaux d'une relique
    camp: 4, // le bois d'un feu de camp
    watch: 3, // veiller : la portée du regard
    cook: 4, // cuisiner : les pas en plus
    talk: 3, // raconter : les pas rendus
    bridge: { wood: 12, stone: 6 }, // un pont
    flags: 5, // fanions par terre
    bags: 3, // sacs gardés en mémoire
    pages: 2, // les pas au départ une fois le journal complet
    bet: 0.8, // le pari gagné, en part d'une commande
    post: 3, // l'amitié d'une carte postale
    tourMax: [1, 5, 10], // tant de bêtes apprivoisées pour une, deux, trois tournées à la fois
};

// ---------------- la grotte ----------------
// chaque galerie annonce ce qu'elle cache le plus souvent : [issue, chances]
export const DOORS = {
    lueur: { name: 'Une lueur', say: 'des pierres, le plus souvent', odds: { gemmes: 85, eboulis: 15 } },
    goutte: { name: 'Un bruit d’eau', say: 'de quoi souffler', odds: { source: 90, eboulis: 10 } },
    vent: { name: 'Un courant d’air', say: 'quelqu’un est passé là', odds: { bourse: 78, eboulis: 22 } },
    noir: { name: 'Le noir complet', say: 'tout, ou rien', odds: { relique: 48, bourse: 20, eboulis: 32 } },
    gravure: { name: 'Une marque au mur', say: 'une relique, peut-être', odds: { relique: 62, rien: 20, eboulis: 18 } },
};
export const FINDS = {
    gemmes: 'Les murs scintillent : vous remplissez une poche.',
    source: 'Une source claire. Vous buvez, et vos jambes vous remercient.',
    bourse: 'Une bourse oubliée, sous la poussière.',
    relique: 'Dans une niche, un morceau de quelque chose de très ancien.',
    rien: 'Une salle vide, et un joli écho.',
    eboulis: 'Le plafond gronde ! Vous sortez en courant.',
};

// ---------------- les reliques : une par contrée, en trois morceaux ----------------
export const RELICS = {
    val: { name: 'La clé du moulin', text: 'Longue comme la main. Elle ouvrait une porte que personne n’a retrouvée.' },
    lande: { name: 'La flûte de sureau', text: 'Une seule note est juste. C’est celle du vent.' },
    cimes: { name: 'La cloche du refuge', text: 'On la sonnait par temps de neige, pour ceux qui cherchaient la porte.' },
    cote: { name: 'La boussole du naufragé', text: 'Elle n’indique pas le nord. Elle indique la maison.' },
    ocre: { name: 'Le masque rouge', text: 'Il sourit d’un côté et boude de l’autre.' },
    brumes: { name: 'La lanterne sans flamme', text: 'Elle éclaire quand même, mais seulement dans le brouillard.' },
    savane: { name: 'Le tambour du troupeau', text: 'Un coup pour partir, deux pour boire.' },
    jungle: { name: 'La statuette au grand bec', text: 'Le toucan roi jure que ce n’est pas lui.' },
    banquise: { name: 'Les lunettes de neige', text: 'Deux fentes dans un bout de bois, contre la lumière.' },
    volcan: { name: 'Le marteau de la forge', text: 'Le manche est tiède. Il l’a toujours été.' },
    cristal: { name: 'Le sablier d’en bas', text: 'Le sable y monte.' },
    ciel: { name: 'La girouette des nuages', text: 'Elle tourne avant le vent, jamais après.' },
};

// ---------------- la malle de l'explorateur ----------------
// un niveau après l'autre ; pay : en parts d'une commande du tableau ; mat : les matériaux de chaque niveau
export const GEAR = {
    bottes: {
        name: 'Les bottes ferrées',
        fx: ['un pas de plus au départ', 'deux pas de plus au départ', 'trois pas de plus au départ'],
        mat: [
            { cloth: 4, hempRope: 4 },
            { cloth: 10, ironIngot: 12 },
            { cloth: 20, silverIngot: 10 },
        ],
    },
    vue: {
        name: 'La longue-vue',
        fx: ['un belvédère montre une case plus loin', 'deux cases plus loin', 'deux cases plus loin, et on voit les abords dès le départ'],
        mat: [
            { copperIngot: 6, quartz: 2 },
            { copperIngot: 15, quartz: 6 },
            { silverIngot: 12, sapphire: 4 },
        ],
    },
    corde: {
        name: 'La corde à nœuds',
        fx: ['un éboulis ne prend plus qu’un tiers du butin', 'plus qu’un cinquième', 'plus rien du tout'],
        mat: [{ hempRope: 6 }, { hempRope: 15, ironIngot: 8 }, { hempRope: 30, silverIngot: 8 }],
    },
    gourde: {
        name: 'La gourde',
        fx: ['une boisson rend un pas de plus', 'deux pas de plus', 'trois pas de plus'],
        mat: [
            { wool: 8, copperIngot: 4 },
            { wool: 20, copperIngot: 12 },
            { wool: 40, goldIngot: 4 },
        ],
    },
    pelle: {
        name: 'La bonne pelle',
        fx: ['creuser ne demande qu’un pas', 'creuser ne coûte rien', 'et le trésor vaut moitié plus'],
        mat: [
            { hardwood: 15, ironIngot: 5 },
            { hardwood: 30, ironIngot: 15 },
            { solidOak: 8, goldIngot: 5 },
        ],
    },
    boite: {
        name: 'La boîte à herboriser',
        fx: ['une plante cueillie ne prend pas de place', 'deux plantes', 'aucune plante ne prend de place'],
        mat: [
            { hardwood: 12, cloth: 3 },
            { hardwood: 25, linen: 8 },
            { solidOak: 8, linen: 18 },
        ],
    },
};
export const GEAR_PAY = [5, 14, 35];

// ---------------- les travaux sur les terres de l'atlas ----------------
export const WORKS = {
    sentier: { name: 'Le sentier balisé', text: 'cette terre envoie deux fois plus dans le panier', pay: 4, mat: { stone: 60, wood: 60 } },
    refuge: { name: 'Le refuge', text: 'quatre pas de plus quand vous y retournez', pay: 6, mat: { hardwood: 30, stone: 80 }, steps: 4 },
    jardin: { name: 'Le jardin sauvage', text: 'un brin de ses plantes connues dans chaque panier', pay: 5, mat: { wood: 40, hardwood: 15 } },
};

// ---------------- les tournées des bêtes apprivoisées ----------------
export const TOURS = [
    { id: 'court', h: 4, name: 'Un petit tour', rolls: 3 },
    { id: 'jour', h: 8, name: 'Une journée', rolls: 5 },
    { id: 'loin', h: 20, name: 'Un grand voyage', rolls: 9, herb: 1 },
];

// ---------------- la complicité avec la bête qui accompagne ----------------
export const BONDS = [
    { at: 3, name: 'Compagnon de route' },
    { at: 8, name: 'Vieux complices' },
    { at: 16, name: 'Inséparables' },
]; // un pas de plus au départ à chaque étape

// ---------------- le temps qu'il fait, au moment de partir ----------------
export const SKIES = {
    sun: { text: 'ce qu’on ramasse en chemin est plus gros d’une poignée', fx: { more: 1 } },
    cloudy: { text: 'une belle lumière : on voit les abords au départ', fx: { look: 2 } },
    cloud: { text: 'il fait bon marcher : un pas de plus au départ', fx: { steps: 1 } },
    rain: { text: 'on mange à l’abri : la première provision rend deux pas de plus', fx: { first: 2 } },
    storm: { text: 'chaque histoire rend un pas', fx: { tale: 1 } },
    snow: { text: 'les empreintes se voient de loin : la bête sauvage s’approche plus facilement', fx: { tame: 1 } },
    heat: { text: 'une boisson rend deux pas de plus', fx: { drink: 2 } },
    rainbow: { text: 'les coffres valent moitié plus', fx: { coins: 0.5 } },
};

// ---------------- le pari d'Anselme, un par jour ----------------
// n : le but ; key : ce qu'on compte pendant l'expédition
export const BETS = [
    { id: 'bois', key: 'F', n: 4, t: 'traverser {n} forêts' },
    { id: 'haut', key: 'H', n: 3, t: 'grimper {n} hauteurs' },
    { id: 'loin', key: 'cases', n: 14, t: 'peindre {n} cases' },
    { id: 'herbes', key: 'herbs', n: 2, t: 'rapporter {n} plantes' },
    { id: 'contes', key: 'tales', n: 2, t: 'vivre {n} histoires' },
    { id: 'coffre', key: 'coffre', n: 1, t: 'ouvrir un coffre' },
    { id: 'salle', key: 'rooms', n: 3, t: 'traverser {n} salles d’une grotte' },
    { id: 'sobre', key: 'kept', n: 2, t: 'rentrer avec {n} provisions dans le sac' },
];

// ---------------- les missions de la semaine ----------------
export const MISSIONS = [
    { id: 'cases', key: 'cases', n: 30, t: 'Peindre {n} cases', say: 'Je fais un atlas pour l’école. Il me manque des pages.' },
    { id: 'coffres', key: 'coffre', n: 2, t: 'Ouvrir {n} vieux coffres', say: 'On dit que mon grand-père en a laissé partout.' },
    { id: 'contes', key: 'tales', n: 4, t: 'Vivre {n} histoires en chemin', say: 'Racontez-moi tout au retour. Tout !' },
    { id: 'herbes', key: 'herbs', n: 5, t: 'Cueillir {n} plantes', say: 'Pour mes tisanes du soir, rien ne vaut les plantes sauvages.' },
    { id: 'bornes', key: 'borne', n: 2, t: 'Trouver {n} bornes', say: 'Je veux savoir qui les a taillées.' },
    { id: 'bete', key: 'bete', n: 1, t: 'Apprivoiser la bête sauvage', say: 'Dites-lui bonjour de ma part.' },
    { id: 'salles', key: 'rooms', n: 6, t: 'Traverser {n} salles de grotte', say: 'Moi, le noir, non merci. Mais je suis curieux.' },
    { id: 'feux', key: 'feux', n: 2, t: 'Allumer {n} feux de camp', say: 'Une nuit dehors, c’est toute mon enfance.' },
    { id: 'forets', key: 'F', n: 7, t: 'Traverser {n} forêts', say: 'Comptez les beaux arbres, pour moi.' },
    { id: 'hauteurs', key: 'H', n: 6, t: 'Grimper {n} hauteurs', say: 'De là-haut, on doit voir le village.' },
    { id: 'cueille', key: 'cueille', n: 3, t: 'Ramasser {n} trouvailles en chemin', say: 'Ce qui pousse tout seul a meilleur goût.' },
    { id: 'pont', key: 'tours', n: 2, t: 'Envoyer {n} bêtes en tournée', say: 'J’ai vu passer votre ami ! Il en reviendra d’autres ?' },
];
export const MISSION_PAY = 1.4;

// ---------------- les histoires vécues : des paliers ----------------
export const TALE_STEPS = [
    { at: 10, pay: 2 },
    { at: 20, pay: 4 },
    { at: 38, pay: 10 },
];

// ---------------- le ciel de chaque contrée, vu depuis le feu de camp ----------------
// pts : les étoiles sur une vue de 100 × 60 ; on les relie dans l'ordre (null : on lève le crayon)
export const SKYMAP = {
    val: {
        name: 'La Charrue',
        pts: [
            [10, 40],
            [26, 34],
            [40, 36],
            [54, 28],
            [76, 26],
            [80, 44],
            [58, 46],
            [54, 28],
        ],
    },
    lande: {
        name: 'Le Lièvre',
        pts: [
            [22, 12],
            [34, 26],
            [28, 10],
            [34, 26],
            [46, 32],
            [66, 30],
            [78, 44],
            [60, 46],
            [44, 46],
            [46, 32],
        ],
    },
    cimes: {
        name: 'La Grande Marche',
        pts: [
            [8, 50],
            [24, 50],
            [24, 38],
            [42, 38],
            [42, 26],
            [60, 26],
            [60, 14],
            [80, 14],
        ],
    },
    cote: { name: 'L’Ancre', pts: [[50, 8], [50, 48], [32, 42], [24, 30], null, [50, 48], [68, 42], [76, 30], null, [38, 18], [62, 18]] },
    ocre: { name: 'La Théière', pts: [[30, 24], [58, 24], [64, 46], [26, 46], [30, 24], null, [58, 30], [76, 18], null, [30, 30], [16, 34], [26, 42]] },
    brumes: { name: 'La Lanterne', pts: [[50, 6], [38, 18], [62, 18], [50, 6], null, [38, 18], [34, 42], [66, 42], [62, 18]] },
    savane: {
        name: 'Le Lion couché',
        pts: [[20, 22], [32, 14], [42, 24], [32, 32], [20, 22], null, [42, 24], [70, 30], [84, 46], [60, 46], [32, 44], [32, 32]],
    },
    jungle: {
        name: 'Le Serpent',
        pts: [
            [12, 20],
            [24, 34],
            [38, 22],
            [52, 36],
            [66, 24],
            [80, 38],
            [90, 30],
        ],
    },
    banquise: {
        name: 'La Petite Ourse blanche',
        pts: [
            [14, 16],
            [28, 20],
            [42, 26],
            [56, 28],
            [60, 44],
            [78, 42],
            [76, 26],
            [56, 28],
        ],
    },
    volcan: {
        name: 'Le Soufflet',
        pts: [
            [12, 30],
            [30, 30],
            [46, 14],
            [78, 20],
            [78, 42],
            [46, 48],
            [30, 30],
        ],
    },
    cristal: {
        name: 'Les Lampes du plafond',
        pts: [
            [16, 12],
            [30, 28],
            [46, 14],
            [58, 34],
            [72, 16],
            [86, 30],
        ],
    },
    ciel: { name: 'Le Cerf-volant', pts: [[62, 8], [78, 22], [60, 36], [48, 20], [62, 8], null, [60, 36], [46, 44], [34, 40], [20, 50]] },
};

// ---------------- le journal d'Odile ----------------
// la première à avoir fait le tour ; une page cachée par contrée, à lire dans l'ordre où l'on voyage
export const JOURNAL = {
    val: 'Partie ce matin avec une vache, deux fromages et aucune carte. La vache s’appelle Mirabelle. Elle choisit les chemins, je porte les fromages.',
    lande: 'Mirabelle refuse d’avancer dans la tourbe. J’ai posé des planches. Si quelqu’un les trouve un jour : de rien.',
    cimes: 'On respire mieux, ici, et on parle moins. J’ai crié mon nom du haut du col. La vallée me l’a rendu, un peu abîmé.',
    cote: 'Première fois que Mirabelle voit la mer. Elle a goûté, puis elle m’a regardée comme si c’était ma faute.',
    ocre: 'Trois jours sans ombre. J’ai posé ma main sur la roche, à côté de celles des autres. Elle n’était pas plus grande.',
    brumes: 'Perdue. Pour de bon, cette fois. Quelqu’un a allumé des lanternes devant nous, une par une. Je n’ai jamais su qui remercier.',
    savane: 'Un lion nous suit depuis mardi. Il se cache derrière un arbre beaucoup trop petit. Mirabelle fait semblant de ne rien voir.',
    jungle: 'Ici tout pousse sur autre chose. J’ai dormi une nuit contre un arbre. Au matin, une liane me tenait la cheville, sans serrer.',
    banquise: 'Un manchot n’avait pas d’écharpe. Maintenant, il en a une. La mienne était trop longue, de toute façon.',
    volcan: 'La montagne gronde, et Mirabelle lui répond. J’ai cuit mon dernier œuf sur une pierre. C’était le meilleur.',
    cristal: 'Sous la terre, j’ai compté les jours avec des cailloux. J’en ai perdu le compte, et j’ai très bien dormi.',
    ciel: 'On ne va pas plus haut. J’ai sorti la carte pour la finir, et j’ai laissé un coin blanc. Il faut toujours en laisser un pour le suivant.',
};
export const JOURNAL_END = 'Le coin blanc d’Odile est en bas à droite, grand comme un pouce. Vous y écrivez votre nom, juste à côté du sien.';

// ---------------- la carte du monde : où se trouve chaque contrée ----------------
// x, y : son milieu ; r : sa taille ; lab : où écrire son nom
export const WORLD = {
    w: 360,
    h: 400,
    farm: [178, 206],
    at: {
        banquise: [176, 42, 64, 29],
        cimes: [214, 116, 53, 33],
        lande: [112, 124, 51, 34],
        val: [112, 204, 45, 34],
        brumes: [245, 190, 45, 33],
        ocre: [256, 264, 50, 33],
        savane: [172, 284, 46, 33],
        jungle: [116, 340, 55, 32],
        cote: [66, 272, 42, 34],
        volcan: [295, 330, 42, 30],
        cristal: [216, 362, 42, 24],
        ciel: [300, 84, 42, 28],
    },
};
