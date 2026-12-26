// La carte blanche : une terre inconnue par semaine, explorée case par case avec ce qu'on a cuisiné et une bête de la ferme.
import { ISLAND } from './island.js';

export const BLANCHE = {
    lvl: ISLAND.lvl, // avec le volet Voyages
    N: 9, // cases par côté
    walk: 7, // les pas du départ, sans rien manger
    away: 21, // la merveille est au moins à tant de pas
    bag: 4, // places dans le sac
    easy: 5, // cases faciles après un plat
    see: 2, // portée du regard après une boisson
    far: 3, // portée depuis un belvédère
    dig: 2, // les pas d'un coup de pelle
    pay: { coffre: 0.6, merveille: 4, tresor: 2.5, carte: 3 }, // en part d'une commande du tableau
    xp: 0.16,
    nameMax: 24,
    basketDays: 3, // le panier des terres se remplit pendant trois jours au plus
    blessMax: 3, // une merveille retrouvée renforce son bienfait, trois fois au plus
};

// cost : les pas qu'il faut pour entrer dans une case
export const LANDS = {
    P: { name: 'La prairie', cost: 1 },
    F: { name: 'La forêt', cost: 2 },
    H: { name: 'La colline', cost: 2 },
    S: { name: 'Le marais', cost: 3 },
    M: { name: 'La montagne', cost: 3 },
    G: { name: 'Le gué', cost: 2 },
    W: { name: 'La rivière', cost: 1 }, // seulement avec la barque ou un bon nageur
};

// Ce que chaque sorte de provision fait en chemin
export const FOODS = {
    pain: {
        name: 'Pains et douceurs',
        one: 'un pain ou une douceur',
        steps: 7,
        text: 'pour marcher longtemps',
        by: ['bakery', 'pastry', 'islandBakery', 'earthOven', 'tiledStove', 'crepery', 'pizzeria', 'wagashi', 'orientalSweets', 'confectionery'],
    },
    plat: {
        name: 'Plats',
        one: 'un plat',
        steps: 3,
        text: 'les 5 cases suivantes ne demandent qu’un pas',
        by: ['kitchen', 'marmite', 'stove', 'tajine', 'taigaPot', 'wok', 'pastaworks', 'steamer', 'fishmonger', 'smokehouse', 'deli'],
    },
    boisson: {
        name: 'Boissons',
        one: 'une boisson',
        steps: 2,
        text: 'le temps de la boire, on voit à deux cases à la ronde',
        by: ['press', 'juiceBar', 'counter'],
    },
};
// une recette plus avancée tient mieux au corps : un pas de plus à partir de ces niveaux
export const FOOD_TIERS = [30, 65];

// La bête qui vous accompagne : à chaque espèce son talent
export const TALENTS = {
    flair: { name: 'Flair', text: 'sent ce qui se cache à deux cases', by: ['dog'] },
    guet: {
        name: 'Éclaireur',
        text: 'survole les alentours, deux fois par expédition',
        by: ['pigeon', 'chicken', 'quail', 'guinea', 'turkey', 'peacock', 'pheasant', 'ptarmigan', 'silkie'],
        uses: 2,
    },
    grimpe: { name: 'Pied sûr', text: 'collines et montagnes à un pas', by: ['goat', 'mohairGoat', 'sheep', 'ewe', 'barbarySheep', 'yak', 'alpaca'] },
    nage: { name: 'Nageur', text: 'passe la rivière en deux pas, et les marais en un', by: ['duck', 'goose', 'capybara', 'buffalo', 'flamingo'] },
    galop: { name: 'Galop', text: 'cinq pas de plus au départ', by: ['horse', 'ostrich', 'reindeer'], steps: 5 },
    bat: { name: 'Porteur', text: 'deux provisions de plus dans le sac', by: ['donkey', 'cow', 'dromedary', 'zebu', 'muskox'], bag: 2 },
    truffe: { name: 'Fouineur', text: 'ramasse deux fois plus, et creuse sans effort', by: ['pig'] },
    bois: { name: 'Sous-bois', text: 'forêts à un pas', by: ['rabbit', 'sika'] },
};

// Ceux qu'on croise toujours : ce qu'ils aimeraient, ce qu'ils offrent
export const MEETS = {
    berger: {
        name: 'Anselme, le berger',
        wants: 'plat',
        ask: 'Trois jours que je mange du pain sec. Si vous avez un plat dans votre sac, je vous dis où dorment les vieux coffres.',
        thanks: 'Que c’est bon ! Les coffres, je vous les marque sur la carte.',
    },
    passeuse: {
        name: 'Maëlle, la passeuse',
        wants: 'pain',
        ask: 'Ma barque pour un pain ou une douceur ? Vous pourrez passer la rivière où vous voulez.',
        thanks: 'Marché conclu, la barque est à vous. Une case de rivière ne vous demandera qu’un pas.',
    },
};

// Les petites histoires du chemin. need : une provision à donner ; pas : ce que le choix coûte.
// out : ce qui arrive ; s'il y en a plusieurs, le sort (toujours le même sur une terre donnée) choisit.
// steps, coins (en part de commande), item, qty, see, easy, food (une provision de plus), chest (un coffre montré), t : ce qu'on raconte
export const EVENTS = [
    {
        id: 'pont',
        icon: ['item', 'hempRope'],
        title: 'Le pont de corde',
        text: 'Un vieux pont se balance au-dessus du ravin. De l’autre côté, quelque chose brille.',
        opts: [
            {
                t: 'Traverser',
                out: [
                    { coins: 0.7, t: 'Le pont tient bon. Au bout, une bourse oubliée.' },
                    { steps: -3, t: 'Une planche cède. Plus de peur que de mal, mais il faut remonter.' },
                    { item: 'sapphire', qty: 2, t: 'Deux saphirs, coincés dans la roche.' },
                ],
            },
            { t: 'Faire le tour', pas: 2, out: [{ coins: 0.5, t: 'Le détour en valait la peine : une bourse oubliée.' }] },
        ],
    },
    {
        id: 'renard',
        icon: ['ui', 'bl_renard'],
        title: 'Un renard sur le chemin',
        text: 'Il vous regarde, assis, la tête penchée. Son museau pointe vers votre sac.',
        opts: [
            { t: 'Partager', need: 'any', out: [{ see: 3, t: 'Il mange, puis trotte devant vous. À le suivre, vous découvrez tout le voisinage.' }] },
            {
                t: 'Le suivre sans bruit',
                out: [
                    { item: 'chanterelle', qty: 5, t: 'Il vous mène droit à un coin à girolles.' },
                    { steps: -2, t: 'Il vous fait tourner en rond, puis disparaît. Il a l’air content de lui.' },
                ],
            },
        ],
    },
    {
        id: 'cabane',
        icon: ['ui', 'house'],
        title: 'Une cabane vide',
        text: 'La porte n’est pas fermée. Sur la table, un mot : « Servez-vous, et laissez quelque chose. »',
        opts: [
            { t: 'Laisser une provision', need: 'any', out: [{ steps: 9, easy: 3, t: 'Vous dormez une heure dans un vrai lit. On repart comme neuf.' }] },
            { t: 'Se servir seulement', out: [{ food: 1, t: 'Vous emportez de quoi manger. Il faudra revenir remplir le garde-manger.' }] },
        ],
    },
    {
        id: 'peintre',
        icon: ['villager', 'b1'],
        who: 41,
        title: 'La peintre perdue',
        text: '« J’ai suivi la lumière, et voilà. Vous n’auriez pas une boisson ? J’ai peint les environs, vous pourriez garder la toile. »',
        opts: [
            { t: 'Lui offrir à boire', need: 'boisson', out: [{ see: 4, t: 'Sur sa toile, tout y est : les bois, les bosses, la rivière.' }] },
            { t: 'Lui montrer le chemin', pas: 1, out: [{ coins: 0.4, t: 'Elle vous glisse quelques pièces et promet de peindre votre ferme.' }] },
        ],
    },
    {
        id: 'ruche',
        icon: ['ui', 'hive'],
        title: 'Un essaim dans un tronc',
        text: 'Le miel coule le long de l’écorce. Les abeilles, elles, ne dorment pas.',
        opts: [
            {
                t: 'Tendre la main',
                out: [
                    { item: 'honey', qty: 6, t: 'Six pots, et pas une piqûre.' },
                    { item: 'honey', qty: 2, steps: -2, t: 'Deux pots, trois piqûres, et une belle course.' },
                ],
            },
            { t: 'Attendre le soir', pas: 2, out: [{ item: 'honey', qty: 6, t: 'Au frais, elles se calment. Six pots de miel.' }] },
        ],
    },
    {
        id: 'puits',
        icon: ['ui', 'well'],
        title: 'Un puits sans village',
        text: 'Pas une maison autour. Au fond, une lueur.',
        opts: [
            {
                t: 'Jeter une pièce',
                out: [
                    { steps: 5, t: 'L’eau remonte toute seule, fraîche comme en montagne.' },
                    { easy: 6, t: 'Rien ne se passe. Mais vos jambes sont légères, tout à coup.' },
                ],
            },
            {
                t: 'Descendre voir',
                pas: 2,
                out: [
                    { item: 'nugget', qty: 2, t: 'La lueur, c’était de l’or. Deux pépites.' },
                    { item: 'fossil', qty: 2, t: 'La lueur, c’était le ciel. Mais il y a deux fossiles dans la paroi.' },
                ],
            },
        ],
    },
    {
        id: 'marchand',
        icon: ['ui', 'stall'],
        who: 12,
        title: 'Le marchand égaré',
        text: '« Enfin quelqu’un ! Je n’ai plus que ma dernière caisse. Contre un repas, elle est à vous. »',
        opts: [
            { t: 'Échanger', need: 'plat', out: [{ coins: 1.2, t: 'Dans la caisse, de quoi faire sourire Armand lui-même.' }] },
            { t: 'Lui prêter votre carte', out: [{ chest: 1, t: 'En la recopiant, il y ajoute un coffre qu’il n’a jamais pu ouvrir.' }] },
        ],
    },
    {
        id: 'brouillard',
        icon: ['ui', 'w_cloud'],
        title: 'Le brouillard tombe',
        text: 'On n’y voit plus à trois pas. Quelque part, une cloche tinte.',
        opts: [
            {
                t: 'Suivre la cloche',
                out: [
                    { see: 3, t: 'Une brebis, sur un rocher bien dégagé. D’ici, on voit loin.' },
                    { coins: 0.5, t: 'C’est la cloche d’une chapelle. Le tronc déborde, et le mot dit : « Pour le voyageur ».' },
                ],
            },
            { t: 'Attendre qu’il passe', pas: 1, out: [{ easy: 4, t: 'Une sieste contre un arbre, et le soleil revient.' }] },
        ],
    },
    {
        id: 'statue',
        icon: ['ui', 'bl_borne'],
        title: 'La pierre au bol vide',
        text: 'Une pierre taillée tend un bol creux, usé par des centaines de mains.',
        opts: [
            { t: 'Y poser une provision', need: 'any', out: [{ coins: 1, t: 'La pierre pivote. Derrière, le trésor de tous ceux qui n’ont pas osé.' }] },
            { t: 'S’incliner et passer', out: [{ steps: 2, t: 'Vous repartez d’un bon pas, sans trop savoir pourquoi.' }] },
        ],
    },
    {
        id: 'enfants',
        icon: ['villager', 'c1'],
        who: 77,
        title: 'La bande du ruisseau',
        text: 'Quatre enfants gardent un barrage de branches. « Le péage, c’est un gâteau. Ou une course ! »',
        opts: [
            { t: 'Payer le gâteau', need: 'pain', out: [{ see: 3, chest: 1, t: 'Ils connaissent chaque recoin, et vous montrent même leur cachette.' }] },
            {
                t: 'Faire la course',
                pas: 1,
                out: [
                    { steps: 5, t: 'Gagné ! Ils vous portent en triomphe jusqu’au bout du champ.' },
                    { steps: -1, t: 'Perdu, de loin. Ils ont de sacrées jambes.' },
                ],
            },
        ],
    },
    {
        id: 'grotte',
        icon: ['ui', 'mineDeep'],
        title: 'La bouche de la grotte',
        text: 'Un souffle froid sort de la roche, avec une odeur de pierre mouillée.',
        opts: [
            {
                t: 'Entrer',
                pas: 1,
                out: [
                    { item: 'amethyst', qty: 3, t: 'Les murs scintillent. Trois améthystes se détachent sans effort.' },
                    { item: 'goldOre', qty: 4, t: 'Une veine d’or affleure : de quoi remplir une poche.' },
                    { t: 'Des chauves-souris, beaucoup de chauves-souris, et rien d’autre.' },
                ],
            },
            { t: 'Écouter l’écho', out: [{ see: 2, t: 'L’écho revient de partout. Vous devinez la forme du pays.' }] },
        ],
    },
    {
        id: 'verger',
        icon: ['item', 'apple'],
        title: 'Un verger oublié',
        text: 'Les branches ploient. Personne n’a cueilli ici depuis longtemps.',
        opts: [
            { t: 'Remplir le sac', out: [{ item: 'apple', qty: 12, t: 'Douze belles pommes pour la grange.' }] },
            { t: 'Manger sur place', out: [{ steps: 4, t: 'Rien ne vaut une pomme cueillie et croquée. On repart.' }] },
        ],
    },
    {
        id: 'orage',
        icon: ['ui', 'w_storm'],
        title: 'L’orage approche',
        text: 'Le ciel noircit d’un coup. Il y a un gros chêne à gauche, une faille dans la roche à droite.',
        opts: [
            { t: 'Courir vers la faille', pas: 1, out: [{ item: 'quartz', qty: 3, t: 'À l’abri. Et la paroi est pleine de quartz.' }] },
            {
                t: 'Continuer sous la pluie',
                out: [
                    { easy: 5, t: 'Trempé, mais les chemins se dessinent sous l’eau. Vous avancez bien.' },
                    { steps: -2, t: 'La boue colle aux bottes.' },
                ],
            },
        ],
    },
    {
        id: 'harde',
        icon: ['animal', 'sika'],
        title: 'La harde au point d’eau',
        text: 'Une vingtaine de cerfs boivent en silence. L’un d’eux lève la tête.',
        opts: [
            { t: 'Rester immobile', pas: 1, out: [{ steps: 5, easy: 3, t: 'Ils passent à un mètre de vous. Ce soir, vous ne sentirez pas la fatigue.' }] },
            { t: 'Suivre leur sente', out: [{ see: 3, t: 'Les cerfs connaissent les bons chemins. Vous les notez.' }] },
        ],
    },
];

// Les merveilles : bless, ce que chacune apporte à toute la ferme, pour toujours (par niveau)
export const WONDERS = {
    chene: { name: 'Le chêne creux', text: 'Si large qu’une vache y dormirait.', bless: 'nature', pct: 3 },
    moulin: { name: 'Le moulin oublié', text: 'Ses ailes tournent encore quand le vent se lève.', bless: 'speed', pct: 1 },
    pierres: { name: 'Les pierres levées', text: 'Personne ne sait qui les a dressées là.', bless: 'xp', pct: 1 },
    epave: { name: 'Le bateau échoué', text: 'Et la mer est à des lieues d’ici.', bless: 'sell', pct: 1 },
    cascade: { name: 'La grande cascade', text: 'On l’entend bien avant de la voir.', bless: 'crop', pct: 2 },
    source: { name: 'La source chaude', text: 'L’eau fume, même en plein hiver.', bless: 'beasts', pct: 2 },
    phare: { name: 'Le phare endormi', text: 'Sa lampe s’allume encore, une nuit sur deux.', bless: 'sell', pct: 1 },
    baleine: { name: 'La baleine de sable', text: 'Ses côtes font une allée où l’on marche debout.', bless: 'mineDrop', pct: 4 },
    arche: { name: 'La porte du vent', text: 'Le vent y chante, toujours la même note.', bless: 'speed', pct: 1 },
    visage: { name: 'Le géant endormi', text: 'Un oiseau a fait son nid dans son oreille.', bless: 'xp', pct: 1 },
    champignon: { name: 'Le grand champignon', text: 'Il pleut dessous, et dehors il fait sec.', bless: 'crop', pct: 2 },
    lanternes: { name: 'L’arbre aux lanternes', text: 'Quelqu’un les allume chaque soir. On n’a jamais vu qui.', bless: 'beasts', pct: 2 },
};
export const BLESS = {
    nature: { name: 'Forêt, mine et pêche', icon: ['item', 'wood'] },
    speed: { name: 'Vitesse de toute la ferme', icon: ['ui', 'clock'] },
    xp: { name: 'Expérience gagnée', icon: ['ui', 'star'] },
    sell: { name: 'Prix de vente', icon: ['ui', 'coin'] },
    crop: { name: 'Pousse des cultures', icon: ['item', 'wheat'] },
    beasts: { name: 'Production des bêtes', icon: ['animal', 'cow'] },
    mineDrop: { name: 'Gemmes et géodes', icon: ['item', 'amethyst'] },
};

// Les contrées : leurs merveilles, le terrain qu'on y croise le plus, ce que leur sentier rapporte chaque jour, des idées de noms
export const REGIONS = [
    {
        id: 'val',
        name: 'Le val',
        wonders: ['chene', 'moulin'],
        more: 'F',
        names: ['Le val des Fougères', 'Le bois Dormant', 'La combe verte'],
        daily: { hardwood: 2, hazelnut: 4 },
        say: {},
    },
    {
        id: 'lande',
        name: 'La lande',
        wonders: ['pierres', 'epave'],
        more: 'S',
        names: ['La lande aux Courlis', 'Les bruyères du Bout', 'Le pays mauve'],
        daily: { honey: 2, blueberry: 4 },
        say: {},
    },
    {
        id: 'cimes',
        name: 'Les cimes',
        wonders: ['cascade', 'source'],
        more: 'M',
        names: ['Les cimes blanches', 'Le col du Matin', 'La vallée haute'],
        daily: { quartz: 1, silverOre: 3 },
        say: { P: 'L’alpage' },
    },
    {
        id: 'cote',
        name: 'La côte',
        wonders: ['phare', 'baleine'],
        more: 'P',
        names: ['La côte des Goémons', 'Les sables blonds', 'L’anse du Phare'],
        daily: { coconut: 3, sardine: 5 },
        say: { P: 'La plage', S: 'La lagune', H: 'La dune', F: 'La palmeraie' },
    },
    {
        id: 'ocre',
        name: 'Les terres rouges',
        wonders: ['arche', 'visage'],
        more: 'H',
        names: ['Les terres rouges', 'Le canyon du Lézard', 'Le pays d’Ocre'],
        daily: { copperOre: 5, saffron: 1 },
        say: { P: 'La plaine rouge', F: 'Les cactus', S: 'Les fondrières', H: 'La butte', M: 'La mesa' },
    },
    {
        id: 'brumes',
        name: 'Les brumes',
        wonders: ['champignon', 'lanternes'],
        more: 'F',
        names: ['Le bois des Brumes', 'La forêt rousse', 'Le pays d’Octobre'],
        daily: { chanterelle: 3, chestnut: 4 },
        say: { P: 'La clairière', S: 'L’étang' },
    },
];
// une contrée différente chaque semaine ; en douze semaines, on a croisé les douze merveilles
export const ORDER = [0, 3, 5, 1, 4, 2, 3, 0, 4, 5, 2, 1];

export const FORAGE = {
    P: ['honey', 'lavender', 'strawberry', 'sunflower'],
    F: ['wood', 'hazelnut', 'chestnut', 'resin'],
    H: ['stone', 'coal', 'quartz', 'thyme'],
    S: ['resin', 'blueberry', 'mint'],
    M: ['quartz', 'amethyst', 'ironOre'],
};
