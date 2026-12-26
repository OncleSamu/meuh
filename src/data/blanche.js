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
    stalk: 2, // les pas pour s'approcher d'une bête sauvage les mains vides
    dig: 2, // les pas d'un coup de pelle
    pay: { coffre: 0.6, merveille: 4, tresor: 2.5, carte: 3, bete: 1.5 }, // en part d'une commande du tableau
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
    {
        id: 'charbonnier',
        in: 'val',
        icon: ['villager', 'b1'],
        who: 58,
        title: 'La meule du charbonnier',
        text: 'Une butte de terre fume doucement entre les arbres. « Trois jours que je la veille. Vous me relayez une heure ? »',
        opts: [
            { t: 'Veiller une heure', pas: 2, out: [{ item: 'coal', qty: 8, t: 'Il dort comme une souche. Au réveil, il vous remplit un sac de charbon.' }] },
            { t: 'Demander son chemin', out: [{ see: 2, t: '« Par là, ça grimpe. Par ici, c’est plat. Et là-bas, je n’y vais plus. »' }] },
        ],
    },
    {
        id: 'balancoire',
        in: 'val',
        icon: ['item', 'hempRope'],
        title: 'Une balançoire au bout du bois',
        text: 'Deux cordes, une planche, et la plus haute branche du val. Qui l’a accrochée là ?',
        opts: [
            { t: 'Se balancer très haut', out: [{ see: 3, t: 'Tout en haut, on voit par-dessus les arbres. On redescend à regret.' }] },
            { t: 'Refaire les nœuds', pas: 1, out: [{ steps: 4, t: 'La voilà bonne pour dix ans. Vous repartez en sifflant.' }] },
        ],
    },
    {
        id: 'feu',
        in: 'lande',
        icon: ['ui', 'lantern'],
        title: 'Les lumières de la lande',
        text: 'Trois petites flammes bleues dansent au-dessus de l’herbe. Elles s’arrêtent quand vous vous arrêtez.',
        opts: [
            {
                t: 'Les suivre',
                out: [
                    { chest: 1, see: 2, t: 'Elles tournent autour d’un point de votre carte, puis s’éteignent. Vous notez l’endroit.' },
                    { steps: -2, t: 'Elles vous mènent droit dans la vase. On vous avait prévenu, pourtant.' },
                ],
            },
            { t: 'Rester sur le chemin', out: [{ easy: 3, t: 'Le chemin est sec et bien tracé. La sagesse a du bon.' }] },
        ],
    },
    {
        id: 'tourbe',
        in: 'lande',
        icon: ['item', 'fossil'],
        title: 'Un tronc sorti de la tourbe',
        text: 'Le marais l’a gardé des milliers d’années. Quelque chose est pris dans les racines.',
        opts: [
            { t: 'Dégager les racines', pas: 2, out: [{ item: 'fossil', qty: 3, t: 'Trois fossiles, intacts, noirs comme la nuit.' }] },
            { t: 'S’asseoir dessus', out: [{ steps: 3, t: 'Le meilleur banc de toute la lande.' }] },
        ],
    },
    {
        id: 'avalanche',
        in: 'cimes',
        icon: ['ui', 'w_cloud'],
        title: 'La corniche craque',
        text: 'Un grondement, là-haut. La neige retient son souffle, et vous aussi.',
        opts: [
            {
                t: 'Passer en courant',
                out: [
                    { steps: 4, t: 'Vous débouchez de l’autre côté, porté par la frousse.' },
                    { steps: -2, coins: 0.8, t: 'La neige vous couche dans un trou. Au fond, la bourse d’un autre pressé.' },
                ],
            },
            { t: 'Passer par la crête', pas: 1, out: [{ see: 3, t: 'De la crête, le pays entier tient dans la main.' }] },
        ],
    },
    {
        id: 'refuge',
        in: 'cimes',
        icon: ['ui', 'house'],
        title: 'Le refuge du col',
        text: 'La cheminée fume. « Entrez, entrez ! Qui apporte à manger choisit la meilleure place. »',
        opts: [
            { t: 'Partager un plat', need: 'plat', out: [{ steps: 10, easy: 4, t: 'On chante, on mange, on dort près du feu. Demain sera facile.' }] },
            { t: 'Juste se réchauffer', out: [{ steps: 3, t: 'Cinq minutes, les mains sur le poêle, et ça repart.' }] },
        ],
    },
    {
        id: 'bouteille',
        in: 'cote',
        icon: ['item', 'juice'],
        title: 'Une bouteille à la mer',
        text: 'Elle roule au bord de l’eau. Dedans, un papier plié en huit.',
        opts: [
            {
                t: 'Lire le message',
                out: [
                    { chest: 2, t: '« Si tu lis ceci, je n’ai pas pu revenir les chercher. » Et deux croix sur un croquis.' },
                    { coins: 0.8, t: '« Bon pour une tournée. » La pièce d’or scotchée au papier dit que c’est vrai.' },
                ],
            },
            { t: 'La renvoyer au large', out: [{ easy: 5, t: 'Vous y glissez un mot à votre tour. Étrange, comme on se sent léger.' }] },
        ],
    },
    {
        id: 'maree',
        in: 'cote',
        icon: ['item', 'sardine'],
        title: 'La marée descend',
        text: 'La mer recule d’un coup. Des flaques partout, et dans chacune, quelque chose remue.',
        opts: [
            { t: 'Ramasser tout ce qu’on peut', pas: 1, out: [{ item: 'sardine', qty: 14, t: 'Les poches pleines et les bottes trempées.' }] },
            { t: 'Couper par le sable nu', out: [{ easy: 6, t: 'Le sable dur porte comme une route. Il faut juste ne pas traîner.' }] },
        ],
    },
    {
        id: 'peinture',
        in: 'ocre',
        icon: ['ui', 'bl_vue'],
        title: 'Des mains sur la roche',
        text: 'Des dizaines de mains rouges, peintes il y a très longtemps. Au milieu, un dessin qui ressemble à votre carte.',
        opts: [
            { t: 'Recopier le dessin', pas: 1, out: [{ see: 4, t: 'La rivière n’a pas bougé. Les collines non plus. Merci, vieux collègue.' }] },
            { t: 'Ajouter votre main', out: [{ steps: 4, t: 'Elle est à la bonne taille. Vous restez un moment à les regarder.' }] },
        ],
    },
    {
        id: 'caravane',
        in: 'ocre',
        icon: ['animal', 'dromedary'],
        title: 'Un dromadaire sans maître',
        text: 'Il mâche, l’air de rien, un coffret attaché sur le dos.',
        opts: [
            {
                t: 'Lui offrir une provision',
                need: 'any',
                out: [{ item: 'saffron', qty: 3, coins: 0.6, t: 'Il s’agenouille. Dans le coffret, du safran et quelques pièces.' }],
            },
            {
                t: 'Tirer sur la corde',
                out: [
                    { steps: -1, t: 'Il crache. Avec une précision remarquable.' },
                    { steps: 5, t: 'Contre toute attente, il vous laisse monter un bout de chemin.' },
                ],
            },
        ],
    },
    {
        id: 'sorciere',
        in: 'brumes',
        icon: ['villager', 'b1'],
        who: 93,
        title: 'La cueilleuse de brume',
        text: 'Elle remplit des bocaux de brouillard, très sérieusement. « Il m’en faut encore un. Vous tenez le couvercle ? »',
        opts: [
            { t: 'Tenir le couvercle', pas: 1, out: [{ see: 4, t: 'Un tour de vis, et la brume se lève sur tout le voisinage.' }] },
            {
                t: 'Lui offrir à boire',
                need: 'boisson',
                out: [{ item: 'truffle', qty: 3, t: '« Ah, enfin quelqu’un de bien élevé. » Trois truffes, dans un bocal.' }],
            },
        ],
    },
    {
        id: 'ronde',
        in: 'brumes',
        icon: ['ui', 'bl_champignon'],
        title: 'Un rond de champignons',
        text: 'Un cercle parfait. L’herbe, au milieu, est toute piétinée.',
        opts: [
            {
                t: 'Entrer dans le rond',
                out: [
                    { steps: 7, t: 'Une musique, un rire, et vous voilà plus loin, sans avoir marché.' },
                    { easy: 6, t: 'Rien ? Si. Vos bottes ne touchent plus tout à fait le sol.' },
                ],
            },
            { t: 'Cueillir le bord', out: [{ item: 'chanterelle', qty: 6, t: 'Six girolles. Vous refermez le cercle avec des cailloux, par politesse.' }] },
        ],
    },
    {
        id: 'gnous',
        in: 'savane',
        icon: ['animal', 'buffalo'],
        title: 'Le grand troupeau',
        text: 'La terre tremble avant qu’on les voie. Ils sont mille, peut-être plus, et ils vont dans votre sens.',
        opts: [
            {
                t: 'Courir avec eux',
                out: [
                    { steps: 7, t: 'Porté par le bruit et la poussière, vous ne sentez plus vos jambes.' },
                    { steps: -2, t: 'Ils vont beaucoup trop vite. Il vous reste la poussière.' },
                ],
            },
            { t: 'Monter sur un rocher', pas: 1, out: [{ see: 4, t: 'Le troupeau passe des deux côtés. D’en haut, vous dessinez tout ce que vous voyez.' }] },
        ],
    },
    {
        id: 'termites',
        in: 'savane',
        icon: ['ui', 'bl_rocher'],
        title: 'La ville des termites',
        text: 'Des tours de terre plus hautes que vous. À l’oreille, ça travaille.',
        opts: [
            {
                t: 'Laisser une provision au pied',
                need: 'any',
                out: [{ chest: 1, coins: 0.8, t: 'Une heure plus tard, plus une miette. À la place, des pièces bien alignées et une flèche dans le sable.' }],
            },
            { t: 'Suivre une colonne', pas: 1, out: [{ item: 'sorghum', qty: 5, t: 'Elle mène à une réserve de sorgho. Vous n’en prenez qu’un peu.' }] },
        ],
    },
    {
        id: 'lianes',
        in: 'jungle',
        icon: ['item', 'hempRope'],
        title: 'La liane qui dépasse',
        text: 'Elle pend juste à votre hauteur, au-dessus d’un trou dont on ne voit pas le fond.',
        opts: [
            {
                t: 'S’élancer',
                out: [
                    { easy: 6, t: 'D’arbre en arbre ! Vous retombez sur vos pieds, très content de vous.' },
                    { steps: -2, item: 'banana', qty: 8, t: 'Mauvaise liane, bonne chute : vous atterrissez dans un régime de bananes.' },
                ],
            },
            { t: 'Contourner le trou', pas: 1, out: [{ see: 2, t: 'Le bord du trou fait un très beau point de vue.' }] },
        ],
    },
    {
        id: 'perroquet',
        in: 'jungle',
        icon: ['ui', 'bl_toucan'],
        title: 'L’oiseau qui répète',
        text: '« À gauche après le gros arbre ! À gauche après le gros arbre ! » Il a dû l’entendre de quelqu’un.',
        opts: [
            { t: 'L’écouter', out: [{ chest: 1, t: 'À gauche après le gros arbre. C’était vrai.' }] },
            {
                t: 'Lui apprendre votre nom',
                need: 'pain',
                out: [{ steps: 6, coins: 0.5, t: 'Toute la forêt le répète. On vous ouvre le passage, et quelqu’un a laissé des pièces.' }],
            },
        ],
    },
    {
        id: 'peche',
        in: 'banquise',
        icon: ['item', 'salmon'],
        title: 'Un trou dans la glace',
        text: 'Une canne plantée là, un tabouret, et personne. Le fil bouge.',
        opts: [
            {
                t: 'Tirer sur le fil',
                pas: 1,
                out: [{ item: 'salmon', qty: 6, t: 'Un, deux… six saumons. Le pêcheur avait laissé un mot : « Servez-vous, je suis complet. »' }],
            },
            {
                t: 'Laisser à manger sur le tabouret',
                need: 'any',
                out: [{ see: 4, t: 'Quand vous vous retournez, il est assis là. Il vous montre du doigt tout ce qu’il connaît.' }],
            },
        ],
    },
    {
        id: 'aurore',
        in: 'banquise',
        icon: ['ui', 'wishStar'],
        title: 'Des rideaux dans le ciel',
        text: 'Vert, puis rose, puis vert. On entendrait presque un bruit d’étoffe.',
        opts: [
            { t: 'S’allonger et regarder', out: [{ steps: 5, t: 'Vous ne savez pas combien de temps. Mais vous êtes reposé.' }] },
            { t: 'Marcher dessous', out: [{ easy: 5, t: 'La glace brille comme en plein jour. Impossible de se tromper de chemin.' }] },
        ],
    },
    {
        id: 'forgeron',
        in: 'volcan',
        icon: ['villager', 'b1'],
        who: 64,
        title: 'Celle qui bat le fer',
        text: 'Elle a posé son enclume au bord du cratère. « Le feu est gratuit, ici. Le repas, par contre… »',
        opts: [
            {
                t: 'Lui offrir un plat',
                need: 'plat',
                out: [{ item: 'ruby', qty: 2, steps: 3, t: 'Elle ferre vos bottes en trois coups, et glisse deux rubis dans votre poche.' }],
            },
            { t: 'Tenir le soufflet', pas: 2, out: [{ coins: 1, t: 'Bras en compote, sourcils roussis, mais bien payé.' }] },
        ],
    },
    {
        id: 'cendre',
        in: 'volcan',
        icon: ['ui', 'w_cloud'],
        title: 'La pluie de cendre',
        text: 'Elle tombe sans bruit, tiède et grise. Vos traces s’effacent derrière vous.',
        opts: [
            {
                t: 'Continuer tout droit',
                out: [
                    { item: 'coal', qty: 14, t: 'Vous butez sur une veine de charbon. Au sens propre.' },
                    { steps: -1, see: 2, t: 'Tout droit n’existait pas. Mais le détour vous apprend le coin.' },
                ],
            },
            {
                t: 'S’abriter sous une dalle',
                pas: 1,
                out: [{ item: 'ruby', qty: 1, coins: 0.4, t: 'Quelqu’un s’est abrité là avant vous, et il est reparti trop vite.' }],
            },
        ],
    },
    {
        id: 'mineurs',
        in: 'cristal',
        icon: ['ui', 'mineDeep'],
        title: 'Trois coups dans la roche',
        text: 'Toc, toc, toc. Vous répondez. Un silence, puis : toc, toc, toc, toc.',
        opts: [
            { t: 'Creuser vers le bruit', pas: 2, out: [{ item: 'emerald', qty: 2, t: 'Personne. Mais deux émeraudes, posées sur une pierre bien plate.' }] },
            { t: 'Frapper cinq coups', out: [{ chest: 1, see: 2, t: 'Un pan de mur glisse. On vous a laissé regarder, pas entrer.' }] },
        ],
    },
    {
        id: 'chauvesouris',
        in: 'cristal',
        icon: ['ui', 'lantern'],
        title: 'Votre lampe s’éteint',
        text: 'Le noir complet. Puis, un par un, des points bleus s’allument au plafond.',
        opts: [
            { t: 'Suivre les points bleus', out: [{ easy: 5, t: 'Des vers luisants. Ils vous font une rue, avec ses lampadaires.' }] },
            { t: 'Attendre sans bouger', out: [{ see: 3, t: 'Les yeux s’habituent. Il n’a jamais fait noir, ici : il fallait du temps.' }] },
        ],
    },
    {
        id: 'facteur',
        in: 'ciel',
        icon: ['animal', 'pigeon'],
        title: 'Le bureau de poste des nuages',
        text: 'Des centaines de pigeons, des casiers, et une seule règle au mur : « On ne lit pas les lettres des autres. »',
        opts: [
            { t: 'Trier le courrier', pas: 2, out: [{ coins: 1.1, t: 'Vous finissez au crépuscule. On vous paie en pièces et en roucoulements.' }] },
            { t: 'Envoyer une provision', need: 'any', out: [{ chest: 2, t: 'La réponse arrive avant que le pigeon soit parti : deux croix sur un plan.' }] },
        ],
    },
    {
        id: 'saut',
        in: 'ciel',
        icon: ['item', 'feather'],
        title: 'Le bord de l’île',
        text: 'Dessous, rien. En face, une autre île, pas si loin. Le vent souffle dans le bon sens.',
        opts: [
            {
                t: 'Sauter',
                out: [
                    { steps: 6, t: 'Vous planez. Vraiment. Personne ne vous croira.' },
                    { item: 'feather', qty: 9, t: 'Vous rebondissez sur un oiseau énorme. Il est vexé, vous avez des plumes.' },
                ],
            },
            { t: 'Lancer un caillou d’abord', out: [{ see: 3, t: 'Il monte. Vous notez de quel côté va le vent, et tout s’éclaire.' }] },
        ],
    },
];

// Les bêtes sauvages, une par contrée : elles changent d'endroit à chaque expédition, on les suit à leurs traces
export const WILD = {
    cerf: {
        in: 'val',
        name: 'Le cerf blanc',
        likes: 'pain',
        text: 'Il ne se montre qu’à ceux qui savent marcher sans bruit.',
        met: 'Il mange dans votre main, puis pose son front contre le vôtre.',
    },
    lievre: {
        in: 'lande',
        name: 'Le lièvre d’argent',
        likes: 'boisson',
        text: 'On dit qu’il n’a jamais perdu une course.',
        met: 'Il boit, s’assoit, et vous laisse gagner. Une seule fois.',
    },
    marmotte: {
        in: 'cimes',
        name: 'La marmotte doyenne',
        likes: 'pain',
        text: 'Elle dort huit mois par an, et se plaint les quatre autres.',
        met: 'Elle emporte tout dans son terrier, revient, et s’endort sur vos genoux.',
    },
    tortue: {
        in: 'cote',
        name: 'La tortue centenaire',
        likes: 'plat',
        text: 'Elle a connu le phare quand il était neuf.',
        met: 'Elle prend son temps, finit tout, et vous suit. Lentement.',
    },
    lezard: {
        in: 'ocre',
        name: 'Le lézard soleil',
        likes: 'boisson',
        text: 'Là où il dort, la pierre reste chaude toute la nuit.',
        met: 'Il boit trois gouttes et grimpe sur votre épaule. Il est brûlant.',
    },
    chouette: {
        in: 'brumes',
        name: 'La chouette lune',
        likes: 'plat',
        text: 'La brume s’écarte quand elle passe.',
        met: 'Elle penche la tête d’un côté, de l’autre, et vous offre une plume.',
    },
    lion: {
        in: 'savane',
        name: 'Le lion timide',
        likes: 'plat',
        text: 'Il rugit très fort, mais seulement quand il est sûr d’être seul.',
        met: 'Il mange sans vous quitter des yeux, puis se cache derrière vous.',
    },
    toucan: {
        in: 'jungle',
        name: 'Le toucan roi',
        likes: 'pain',
        text: 'Son bec est plus grand que son royaume, qui tient sur une branche.',
        met: 'Il goûte, réfléchit, et vous nomme cuisinier de la cour.',
    },
    manchot: {
        in: 'banquise',
        name: 'Le manchot en écharpe',
        likes: 'boisson',
        text: 'Personne ne lui a jamais demandé qui l’avait tricotée.',
        met: 'Il boit à petites gorgées et vous prête l’écharpe. Cinq minutes.',
    },
    phenix: {
        in: 'volcan',
        name: 'Le petit phénix',
        likes: 'plat',
        text: 'Il vient de renaître. Il a très faim et ne sait pas encore voler.',
        met: 'Il avale tout, éternue une flamme, et se pose sur votre chapeau.',
    },
    taupe: {
        in: 'cristal',
        name: 'La taupe étoilée',
        likes: 'pain',
        text: 'Elle ne voit rien, mais elle connaît chaque pierre par son nom.',
        met: 'Elle vous présente ses préférées. Il y en a pour la soirée.',
    },
    nuage: {
        in: 'ciel',
        name: 'Le mouton-nuage',
        likes: 'boisson',
        text: 'Quand il est contrarié, il pleut un peu.',
        met: 'Il boit, gonfle, flotte, et vous suit au bout d’un fil.',
    },
};

// Les rangs d'explorateur : un point par étoile et par bête apprivoisée ; chaque avantage s'ajoute aux précédents
export const RANKS = [
    { at: 0, name: 'Promeneur' },
    { at: 3, name: 'Randonneur', gift: 'Un pas de plus au départ', steps: 1 },
    { at: 7, name: 'Pisteur', gift: 'Une place de plus dans le sac', bag: 1 },
    { at: 12, name: 'Aventurier', gift: 'Deux pas de plus au départ', steps: 2 },
    { at: 20, name: 'Cartographe', gift: 'Une boisson fait voir une case plus loin', see: 1 },
    { at: 32, name: 'Légende des chemins', gift: 'La barque de Maëlle vous attend sur chaque terre', boat: 1 },
    { at: 50, name: 'Passeur de mondes', gift: 'Deux autres pas au départ', steps: 2 },
    { at: 75, name: 'Mémoire du monde', gift: 'Une autre place dans le sac', bag: 1 },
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
    baobab: { name: 'Le baobab aux cent portes', text: 'Chaque porte a son verrou. Une seule est ouverte.', bless: 'beasts', pct: 2 },
    rocher: { name: 'Le rocher du lion', text: 'Au coucher du soleil, on jurerait qu’il bâille.', bless: 'sell', pct: 1 },
    temple: { name: 'Le temple avalé', text: 'La forêt l’a mangé, sauf les marches.', bless: 'xp', pct: 1 },
    fleur: { name: 'La fleur géante', text: 'Elle s’ouvre une fois par siècle. C’était ce matin.', bless: 'crop', pct: 2 },
    palais: { name: 'Le palais de glace', text: 'Il fond chaque été, et quelqu’un le rebâtit.', bless: 'speed', pct: 1 },
    mammouth: { name: 'Le mammouth endormi', text: 'Pris dans la glace, une fleur encore dans la bouche.', bless: 'nature', pct: 3 },
    forge: { name: 'La forge du volcan', text: 'L’enclume est encore chaude. Personne à la ronde.', bless: 'mineDrop', pct: 4 },
    oeuf: { name: 'L’œuf de pierre', text: 'Posez l’oreille dessus : ça ronfle.', bless: 'beasts', pct: 2 },
    coeur: { name: 'Le cœur de cristal', text: 'Il s’allume et s’éteint, lentement, comme une respiration.', bless: 'mineDrop', pct: 4 },
    horloge: { name: 'L’horloge d’en bas', text: 'Elle donne l’heure exacte, mais de quel pays ?', bless: 'speed', pct: 1 },
    ile: { name: 'L’île à l’envers', text: 'Les arbres poussent vers le bas, et la cascade monte.', bless: 'nature', pct: 3 },
    ballon: { name: 'Le ballon oublié', text: 'Il attend quelqu’un, bien attaché, depuis très longtemps.', bless: 'crop', pct: 2 },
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
        rule: { id: 'genereuse', name: 'Terre généreuse', text: 'ce qu’on y cueille compte double' },
        more: 'F',
        names: ['Le val des Fougères', 'Le bois Dormant', 'La combe verte'],
        daily: { hardwood: 2, hazelnut: 4 },
        say: {},
    },
    {
        id: 'lande',
        name: 'La lande',
        wonders: ['pierres', 'epave'],
        rule: { id: 'planches', name: 'Les chemins de planches', text: 'les marais n’y demandent que deux pas' },
        more: 'S',
        names: ['La lande aux Courlis', 'Les bruyères du Bout', 'Le pays mauve'],
        daily: { honey: 2, blueberry: 4 },
        say: {},
    },
    {
        id: 'cimes',
        name: 'Les cimes',
        wonders: ['cascade', 'source'],
        rule: { id: 'airvif', name: 'L’air vif', text: 'deux pas de plus au départ' },
        more: 'M',
        names: ['Les cimes blanches', 'Le col du Matin', 'La vallée haute'],
        daily: { quartz: 1, silverOre: 3 },
        say: { P: 'L’alpage' },
    },
    {
        id: 'cote',
        name: 'La côte',
        wonders: ['phare', 'baleine'],
        rule: { id: 'maree', name: 'La marée basse', text: 'l’eau s’y passe à pied, en trois pas' },
        more: 'P',
        names: ['La côte des Goémons', 'Les sables blonds', 'L’anse du Phare'],
        daily: { coconut: 3, sardine: 5 },
        say: { P: 'La plage', S: 'La lagune', H: 'La dune', F: 'La palmeraie' },
    },
    {
        id: 'ocre',
        name: 'Les terres rouges',
        wonders: ['arche', 'visage'],
        rule: { id: 'soif', name: 'La grande soif', text: 'une boisson y rend trois pas de plus' },
        more: 'H',
        names: ['Les terres rouges', 'Le canyon du Lézard', 'Le pays d’Ocre'],
        daily: { copperOre: 5, saffron: 1 },
        say: { P: 'La plaine rouge', F: 'Les cactus', S: 'Les fondrières', H: 'La butte', M: 'La mesa' },
    },
    {
        id: 'brumes',
        name: 'Les brumes',
        wonders: ['champignon', 'lanternes'],
        rule: { id: 'veillees', name: 'Les veillées', text: 'chaque histoire y rend deux pas' },
        more: 'F',
        names: ['Le bois des Brumes', 'La forêt rousse', 'Le pays d’Octobre'],
        daily: { chanterelle: 3, chestnut: 4 },
        say: { P: 'La clairière', S: 'L’étang' },
    },
    {
        id: 'savane',
        name: 'La savane',
        wonders: ['baobab', 'rocher'],
        rule: { id: 'horizon', name: 'L’horizon dégagé', text: 'chaque pas révèle ce que cachent les cases voisines' },
        more: 'P',
        names: ['La savane aux Lions', 'Les herbes d’or', 'Le pays du Baobab'],
        daily: { sorghum: 2, peanut: 4 },
        say: { P: 'Les hautes herbes', F: 'Les acacias', S: 'Le point d’eau', H: 'La butte', M: 'Les rochers' },
        forage: {
            P: ['sorghum', 'peanut', 'honey'],
            F: ['cashew', 'resin', 'hardwood'],
            H: ['stone', 'sorghum', 'goldOre'],
            S: ['peanut', 'mint'],
            M: ['copperOre', 'goldOre', 'stone'],
        },
        deep: 'La rivière est profonde, et les crocodiles attendent. Cherchez le gué, ou quelqu’un avec une barque.',
    },
    {
        id: 'jungle',
        name: 'La jungle',
        wonders: ['temple', 'fleur'],
        rule: { id: 'lianes', name: 'Les lianes', text: 'de forêt en forêt, un seul pas' },
        more: 'F',
        names: ['La jungle des Toucans', 'Le grand vert', 'La forêt sans ciel'],
        daily: { cacao: 3, banana: 2 },
        say: { P: 'La clairière', F: 'La forêt dense', S: 'La mare aux lotus', M: 'Le piton' },
        forage: {
            P: ['banana', 'ginger', 'vanilla'],
            F: ['cacao', 'mango', 'resin'],
            H: ['papaya', 'cinnamon', 'stone'],
            S: ['lotus', 'mint', 'rice'],
            M: ['emerald', 'stone', 'ironOre'],
        },
        deep: 'Le courant est trop fort. Il y a un gué quelque part, ou quelqu’un avec une barque.',
    },
    {
        id: 'banquise',
        name: 'La banquise',
        wonders: ['palais', 'mammouth'],
        rule: { id: 'glisse', name: 'La glisse', text: 'sur la glace, on file tout droit : la case suivante est offerte' },
        more: 'P',
        names: ['La banquise bleue', 'Le bout du Nord', 'Les glaces dormantes'],
        daily: { salmon: 3, silverOre: 3 },
        say: { P: 'La glace', F: 'Les sapins givrés', H: 'La congère', S: 'La crevasse', M: 'L’iceberg', W: 'L’eau glacée', G: 'Les plaques' },
        forage: {
            P: ['salmon', 'cloudberry', 'silverOre'],
            F: ['wood', 'resin', 'cloudberry'],
            H: ['silverOre', 'stone', 'quartz'],
            S: ['salmon', 'blueberry'],
            M: ['quartz', 'sapphire', 'silverOre'],
        },
        deep: 'L’eau est bien trop froide. Cherchez les plaques qui flottent, ou quelqu’un avec une barque.',
    },
    {
        id: 'volcan',
        name: 'Les terres de feu',
        wonders: ['forge', 'oeuf'],
        rule: { id: 'geyser', name: 'Les geysers', text: 'un geyser vous pousse : il rend cinq pas' },
        more: 'M',
        names: ['Les terres de feu', 'La montagne qui gronde', 'Le pays de Cendre'],
        daily: { coal: 10, ruby: 1 },
        say: { P: 'La cendre', F: 'Le bois brûlé', H: 'La coulée froide', S: 'Le geyser', M: 'Le volcan', W: 'L’eau bouillante' },
        forage: {
            P: ['coal', 'stone', 'goldOre'],
            F: ['coal', 'wood', 'resin'],
            H: ['ironOre', 'coal', 'copperOre'],
            S: ['quartz', 'goldOre'],
            M: ['ruby', 'goldOre', 'ironOre'],
        },
        deep: 'L’eau bout à gros bouillons. Il y a un gué quelque part, ou quelqu’un avec une barque.',
    },
    {
        id: 'cristal',
        name: 'Le monde d’en bas',
        wonders: ['coeur', 'horloge'],
        rule: { id: 'lueur', name: 'La lueur', text: 'un cristal éclaire tout, à deux cases à la ronde' },
        more: 'M',
        names: ['Le monde d’en bas', 'Les salles bleues', 'La nuit de cristal'],
        daily: { amethyst: 1, quartz: 3 },
        say: { P: 'La galerie', F: 'Les champignons bleus', H: 'L’éboulis', S: 'Le lac qui luit', M: 'Les cristaux', W: 'La rivière noire' },
        forage: {
            P: ['stone', 'coal', 'quartz'],
            F: ['chanterelle', 'truffle', 'resin'],
            H: ['ironOre', 'silverOre', 'coal'],
            S: ['quartz', 'mint'],
            M: ['amethyst', 'emerald', 'quartz'],
        },
        deep: 'On n’en voit pas le fond. Il y a un gué quelque part, ou quelqu’un avec une barque.',
    },
    {
        id: 'ciel',
        name: 'Les îles du ciel',
        wonders: ['ile', 'ballon'],
        rule: { id: 'legerete', name: 'La légèreté', text: 'aucune case n’y demande plus de deux pas' },
        more: 'H',
        names: ['Les îles du ciel', 'Le pays d’au-dessus', 'Les prés suspendus'],
        daily: { feather: 8, cotton: 6 },
        say: {
            P: 'Le pré suspendu',
            F: 'Les arbres roses',
            H: 'La colline de nuages',
            S: 'Le nuage de pluie',
            M: 'La flèche',
            W: 'Le vide',
            G: 'Le pont de nuages',
        },
        forage: {
            P: ['cotton', 'feather', 'lavender'],
            F: ['apple', 'feather', 'honey'],
            H: ['cotton', 'feather', 'quartz'],
            S: ['mint', 'cotton'],
            M: ['sapphire', 'quartz', 'feather'],
        },
        deep: 'Sous vos bottes, rien du tout. Cherchez le pont de nuages, ou quelqu’un avec une barque.',
    },
];
// une contrée différente chaque semaine ; en douze semaines, on croisait les douze premières merveilles
export const ORDER = [0, 3, 5, 1, 4, 2, 3, 0, 4, 5, 2, 1];
// depuis la semaine NEW_WEEK (1.271), les douze contrées tournent sur vingt-quatre semaines.
// Ne pas changer l'ordre d'une semaine déjà jouée : l'atlas redessine chaque terre à partir de son numéro.
export const NEW_WEEK = 2973; // le lundi 28 décembre 2026
export const ORDER12 = [8, 6, 3, 10, 7, 1, 11, 4, 9, 0, 5, 2, 6, 11, 0, 8, 3, 9, 5, 7, 1, 10, 2, 4];

export const FORAGE = {
    P: ['honey', 'lavender', 'strawberry', 'sunflower'],
    F: ['wood', 'hazelnut', 'chestnut', 'resin'],
    H: ['stone', 'coal', 'quartz', 'thyme'],
    S: ['resin', 'blueberry', 'mint'],
    M: ['quartz', 'amethyst', 'ironOre'],
};
