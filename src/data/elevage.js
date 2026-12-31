import { lv80 } from './lv80.js';
import { lv100 } from './lv100.js';
// L'Élevage (1.45) : la foire aux bestiaux, les bêtes des voisins, la réputation de l'élevage (le Comice : comice.js).

export const FAIR = {
    lvl: 12,
    slots: [
        [12, 3],
        [30, 4],
        [lv100(lv80(45)), 5],
    ], // [niveau, acheteurs à la fois]
    every: 3 * 3600 * 1000, // un nouvel acheteur toutes les 3 heures
    stay: 24 * 3600 * 1000, // chacun reste un jour
    base: 0.8, // × le prix d'achat de l'espèce, par bête
    perReq: 1.4, // × par exigence de gène ou d'apparence
    race: 2, // × pour une race fixée
    prize: 2, // × pour une bête primée au Comice
    xp: 20, // expérience par bête vendue (+ le niveau)
};

// les acheteurs de passage (les villageois et les fermes voisines achètent aussi)
export const PASSERS = [
    { id: 'jura', name: 'Un fromager du Jura', icon: ['item', 'cheese'], types: ['cow', 'goat', 'ewe', 'buffalo', 'yak'], likes: ['rich', 'aroma'] },
    {
        id: 'filature',
        name: 'Une filature des Vosges',
        icon: ['item', 'wool'],
        types: ['sheep', 'alpaca', 'mohairGoat', 'rabbit', 'yak'],
        likes: ['soft', 'yield'],
    },
    { id: 'parc', name: 'Un parc animalier', icon: ['animal', 'peacock'], types: null, likes: [], looks: true },
    {
        id: 'auberge',
        name: 'Une auberge du canton',
        icon: ['item', 'egg'],
        types: ['chicken', 'duck', 'quail', 'goose', 'turkey', 'pigeon', 'guinea', 'pheasant'],
        likes: ['yield', 'speed'],
    },
    { id: 'ecole', name: 'Une ferme pédagogique', icon: ['ui', 'heart'], types: null, likes: ['appetite', 'robust'], gentle: true },
    // 1.49 : les acheteurs de l'oasis
    { id: 'idris', name: 'Idris, pour ses caravanes', icon: ['villager', 'idris'], types: ['dromedary', 'zebu'], likes: ['robust', 'appetite'] },
    // 1.217 : l'acheteuse de l'île
    {
        id: 'maeva',
        name: 'Maëva, pour la crique de l’île',
        icon: ['villager', 'maeva'],
        types: ['flamingo', 'coconutCrab', 'pearlOyster'],
        likes: ['yield', 'soft'],
    },
    {
        id: 'tapis',
        name: 'Une coopérative de tapis',
        icon: ['item', 'barbaryWool'],
        types: ['barbarySheep', 'sheep', 'dromedary', 'alpaca'],
        likes: ['soft', 'yield'],
    },
    // 1.52 : les acheteurs du Grand Nord
    {
        id: 'tuomas',
        name: 'Tuomas, éleveur de rennes',
        icon: ['villager', 'tuomas'],
        types: ['reindeer', 'muskox', 'ptarmigan'],
        likes: ['robust', 'appetite'],
    },
    { id: 'qiviut', name: 'Une coopérative de laine du Nord', icon: ['item', 'qiviut'], types: ['muskox', 'sheep', 'alpaca', 'yak'], likes: ['soft', 'yield'] },
    // 1.171 : les acheteurs des Terres d'Asie
    {
        id: 'kenji',
        name: 'Kenji, maître des terrasses',
        icon: ['villager', 'kenji'],
        types: ['sika', 'silkworm', 'silkie'],
        likes: ['soft', 'yield'],
    },
    { id: 'soierie', name: 'Une maison de soierie d’Orient', icon: ['item', 'silkThread'], types: ['silkworm', 'silkie', 'peacock'], likes: ['soft', 'fert'] },
];

// la réputation de l'élevage : cinq paliers, +5 % aux prix de la foire par palier
export const REPUTATION = [
    { pts: 0, name: 'Élevage local' },
    { pts: 15, name: 'Réputé dans le canton' },
    { pts: 50, name: 'Connu dans la région' },
    { pts: 120, name: 'Élevage national' },
    { pts: 250, name: 'Élevage de renom' },
];
export const REP_BONUS = 0.05;

// les bêtes de choix des voisins : une par ferme et par jour
export const NBEASTS = {
    price: 2.2, // × le prix de l'espèce, +0,6 par point de gène au-dessus de la moyenne
    perPoint: 0.6,
    // 1.46 : une bête sur deux environ porte une robe visible (les couleurs et motifs les plus courants), un peu plus chère
    lookChance: 0.45,
    lookMult: 1.4,
    colors: [1, 2, 4, 5, 6, 7],
    patterns: [1, 2, 3, 4],
};

// ---------------- le Comice agricole (remplace le Salon de l'agriculture) ----------------
export const COMICE = {
    lvl: 22,
    week: 7 * 24 * 3600 * 1000, // une édition par semaine (du lundi au dimanche)
    cats: 3, // catégories d'animaux (+1 avec le grand hall, l'ancien chantier du Salon)
    // la note sur 100
    w: { genes: 50, beauty: 20, hearts: 15, show: 15 },
    genesFull: 8, // points de gènes au-dessus de la moyenne pour la note pleine
    beautyFull: 4,
    // les fermes voisines : une note qui grandit avec le niveau, selon le style de chacune
    rivalBase: 22,
    rivalPerLvl: 0.9,
    rivalSpread: 8,
    prizes: [0, 12000, 6000, 3000], // pièces par place (× échelle niveau, × 2 avec le grand hall)
    cocardes: [0, 8, 4, 2], // 1.179 : cocardes gagnées au Grand Comice de la semaine
    rep: [0, 6, 3, 1],
    brushTime: 10, // secondes de présentation
    paradeMax: 10, // 1.179 : bonus max de la Parade du Jury (2e mini-jeu)
    jury: 1.5, // ce que le jury regarde surtout compte une fois et demie (1.45.2)
};

// 1.179 : Pouvoirs permanents d'une bête Primée au Comice (a.prize > 0)
export const COMICE_PRIZE_FX = {
    speed: 0.25, // +25 % vitesse de production pour la bête primée
    qualChance: 0.18, // +18 % chance d'élever la qualité de ses produits d'un cran (jusqu'à Diamant)
    auraPer: 0.1, // +10 % vitesse aux autres bêtes du même pré par bête primée
    auraMax: 0.3, // plafond d'aura de pré (+30 %)
    birthRare: 0.25, // +25 % chance de finition/robe rare sur ses petits (+1 trait garanti)
};

// 1.179 : Concours cantonal express (3 épreuves par jour, jugement immédiat)
export const COMICE_EXPRESS = {
    perDay: 3,
    prizes: [0, 5000, 2800, 1400], // × échelle niveau (× 1,5 avec le grand hall)
    cocardes: [0, 3, 2, 1],
    rep: [0, 2, 1, 0],
    xp: [0, 120, 70, 40],
    prizeMinScore: 75, // 1re place avec ≥ 75/100 décerne aussi la plaque « Primée » !
    themes: [
        { id: 'genes', name: 'Lignée d’élite', desc: 'Le jury scrute la génétique et la vigueur.' },
        { id: 'beauty', name: 'Concours d’élégance', desc: 'Robe, motifs, finition et silhouette priment.' },
        { id: 'hearts', name: 'Prix de complicité', desc: 'Les bêtes choyées et proches de l’éleveur brillent.' },
        { id: 'show', name: 'Grand prix d’allure', desc: 'La présentation et la Parade devant le jury décident.' },
    ],
};

// 1.179 : Préparation tactique pour viser le critère préféré du jury (+6 pts avant ×1,5 du jury)
export const COMICE_PREPS = {
    groom: { id: 'groom', name: 'Toilettage de gala', stat: 'beauty', bonus: 6, cost: 600, desc: '+6 Beauté (amplifié si le jury aime la beauté)' },
    ration: { id: 'ration', name: 'Ration championne', stat: 'genes', bonus: 6, cost: 600, desc: '+6 Gènes et vigueur (amplifié si le jury aime les gènes)' },
    bond: { id: 'bond', name: 'Séance complicité', stat: 'hearts', bonus: 6, cost: 600, desc: '+6 Affection (amplifié si le jury aime l’affection)' },
};
export const COMICE_PREP_IDS = Object.keys(COMICE_PREPS);

// 1.179 : Paliers permanents du Palmarès (conservés au Prestige)
export const COMICE_PALM_TIERS = [
    { need: 3, name: 'Élevage remarqué', speed: 0.05, qual: 0, rare: 0, coins: 15000, rubans: 0, desc: '+5 % vitesse de tous les animaux' },
    { need: 6, name: 'Fierté du canton', speed: 0.05, qual: 0.08, rare: 0, coins: 40000, rubans: 0, desc: '+5 % vitesse · +8 % qualité des produits animaux' },
    { need: 10, name: 'Élevage d’élite', speed: 0, qual: 0, rare: 0.1, coins: 90000, rubans: 1, desc: '+10 % robes rares aux naissances · +1 ruban' },
    { need: 15, name: 'Maître sélectionneur', speed: 0.1, qual: 0.1, rare: 0, coins: 180000, rubans: 1, desc: '+10 % vitesse · +10 % qualité animale · +1 ruban' },
    { need: 20, name: 'Légende du Comice', speed: 0.1, qual: 0, rare: 0.15, coins: 350000, rubans: 2, desc: '+10 % vitesse · +15 % robes rares · +2 rubans' },
];

// 1.179 : Boutique des Cocardes du Comice
export const COMICE_SHOP = [
    {
        id: 'goldHay',
        name: 'Foin d’or (4 h)',
        cost: 4,
        icon: ['item', 'feed'],
        desc: '+35 % de vitesse de production sur tous vos prés pendant 4 h (cumulable).',
    },
    {
        id: 'treat',
        name: 'Friandise royale',
        cost: 3,
        icon: ['ui', 'heart'],
        needBeast: true,
        desc: 'Ajoute instantanément +1 cœur d’affection à la bête de votre choix (5 au plus).',
    },
    {
        id: 'elixir',
        name: 'Élixir de lignée',
        cost: 6,
        icon: ['ui', 'sparkle'],
        desc: 'Prochaine naissance au pré : aucune régression, +1 trait garanti et robe/finition rare assurée.',
    },
    {
        id: 'booster',
        name: 'Booster MeuhCG',
        cost: 5,
        icon: ['ui', 'star'],
        desc: 'Reçoit un booster MeuhCG gratuit (ou un coffret de matériaux rares avant le niv. 12).',
    },
    {
        id: 'champ',
        name: 'Bête de lignée championne',
        cost: 12,
        icon: ['ui', 'ribbon'],
        desc: 'Accueille une bête adulte d’élite (+4 points de gènes, robe et finition rares) dans un pré libre.',
    },
];
// les noms des catégories
export const COMICE_CAT = {
    chicken: 'Les poules',
    duck: 'Les canards',
    sheep: 'Les moutons',
    rabbit: 'Les lapins',
    cow: 'Les vaches',
    goat: 'Les chèvres',
    pig: 'Les cochons',
    goose: 'Les oies',
    peacock: 'Les paons',
    alpaca: 'Les alpagas',
    buffalo: 'Les bufflonnes',
    donkey: 'Les ânes',
    turkey: 'Les dindes',
    ewe: 'Les brebis laitières',
    quail: 'Les cailles',
    pigeon: 'Les pigeons',
    guinea: 'Les pintades',
    mohairGoat: 'Les chèvres angoras',
    pheasant: 'Les faisans',
    ostrich: 'Les autruches',
    yak: 'Les yacks',
    dromedary: 'Les dromadaires',
    zebu: 'Les zébus',
    barbarySheep: 'Les moutons barbarins',
    reindeer: 'Les rennes',
    muskox: 'Les bœufs musqués',
    ptarmigan: 'Les lagopèdes',
    capybara: 'Les capybaras',
    sika: 'Les cerfs sika',
    silkworm: 'Les vers à soie',
    silkie: 'Les poules soie',
    flamingo: 'Les flamants roses',
    coconutCrab: 'Les crabes de cocotier',
    pearlOyster: 'Les huîtres perlières',
};

// ---------------- 1.46 : le carnet des robes ----------------
// pour chaque espèce, les 11 couleurs et les 8 motifs ; les finitions et l'auréole sont les raretés (toutes espèces)
export const ROBEBOOK = {
    lvl: 8,
    coin: 0.25, // pièces par robe trouvée : × le prix de l'espèce
    xp: 40,
    rubans: 1, // une espèce complète
    plantCoin: 300, // 1.47 : pièces par couleur ou motif de variété (+20 par niveau)
};

// ---------------- 1.46 : les associations au pré ----------------
// deux espèces dans un même pré : la bête « on » produit plus vite (f > 0) ou plus lentement (f < 0)
export let ASSOC_LVL = 10;
export const setASSOC_LVL = v => (ASSOC_LVL = v); // la ferme de métier (systems/ferme.js)
export const PAIRS = [
    {
        id: 'hensCows',
        a: 'chicken',
        b: 'cow',
        on: 'chicken',
        f: 0.1,
        name: 'Les poules suivent les vaches',
        why: 'elles grattent derrière elles et mangent les mouches : les poules pondent plus vite',
        mamie: 'Nos poules passaient la journée derrière Violette, la vache. Papi disait qu’elles lui servaient de femmes de ménage. Violette, elle, faisait semblant de ne pas les voir.',
    },
    {
        id: 'goatsCows',
        a: 'goat',
        b: 'cow',
        on: 'cow',
        f: 0.08,
        name: 'Les chèvres débroussaillent',
        why: 'elles mangent les ronces que les vaches laissent : de la belle herbe pour les vaches',
        mamie: 'Une chèvre dans un pré, c’est un jardinier qui ne demande pas de salaire. La nôtre a même mangé la haie du voisin. Le voisin a moins aimé.',
    },
    {
        id: 'sheepCows',
        a: 'sheep',
        b: 'cow',
        on: 'sheep',
        f: 0.08,
        name: 'Le pâturage mixte',
        why: 'moutons et vaches ne broutent pas les mêmes herbes : les moutons trouvent toujours à manger',
        mamie: 'Les vaches tirent l’herbe avec la langue, les moutons la coupent avec les dents. Ensemble, ils tondent un pré mieux que la tondeuse de Gaston.',
    },
    {
        id: 'alpacaSheep',
        a: 'alpaca',
        b: 'sheep',
        on: 'sheep',
        f: 0.1,
        name: 'L’alpaga gardien',
        why: 'il chasse les renards et les chiens errants : les moutons broutent tranquilles',
        mamie: 'Un alpaga crache sur tout ce qui menace son troupeau. Une fois, il a craché sur le facteur. Le facteur dépose maintenant le courrier au bout du chemin.',
    },
    {
        id: 'donkeyGoats',
        a: 'donkey',
        b: 'goat',
        on: 'goat',
        f: 0.08,
        name: 'L’âne protecteur',
        why: 'l’âne n’aime pas les intrus : les chèvres se sentent en sécurité',
        mamie: 'Notre âne Cadichon ne supportait pas les renards. Ni les renards, ni les touristes, ni le curé. Mais il adorait les chèvres.',
    },
    {
        id: 'geeseHens',
        a: 'goose',
        b: 'chicken',
        on: 'chicken',
        f: 0.06,
        name: 'Les oies de garde',
        why: 'elles crient au moindre danger : les poules ne sont jamais surprises',
        mamie: 'Les oies du Capitole ont sauvé Rome, dit-on. Les nôtres ont surtout sauvé les poules, et réveillé tout le village à trois heures du matin.',
    },
    {
        id: 'yaksAlpacas',
        a: 'yak',
        b: 'alpaca',
        on: 'yak',
        f: 0.06,
        name: 'Les montagnards',
        why: 'deux bêtes des hauteurs qui se comprennent : le yack est plus serein',
        mamie: 'Le yack et l’alpaga viennent tous les deux des montagnes. Ils ne parlent pas la même langue, mais ils regardent les nuages de la même façon.',
    },
    {
        id: 'buffaloCows',
        a: 'buffalo',
        b: 'cow',
        on: 'buffalo',
        f: 0.06,
        name: 'La bufflonne en famille',
        why: 'elle se sent moins seule avec des cousines : plus de lait',
        mamie: 'La première bufflonne qu’on a eue pleurait toute la nuit. On l’a mise avec les vaches, et elle a dormi comme un bébé. Même les grosses bêtes ont besoin de compagnie.',
    },
    {
        id: 'ducksGeese',
        a: 'duck',
        b: 'goose',
        on: 'duck',
        f: -0.1,
        bad: true,
        name: 'Canards et oies se chamaillent',
        why: 'les oies chassent les canards de la mare : les canards produisent moins',
        mamie: 'Une oie et un canard dans la même mare, c’est comme Gaston et Marcel au même comptoir. Ça finit toujours en dispute, et personne ne se souvient pourquoi.',
    },
    {
        id: 'turkeysHens',
        a: 'turkey',
        b: 'chicken',
        on: 'turkey',
        f: -0.12,
        bad: true,
        name: 'Dindes et poules : attention',
        why: 'les poules portent une maladie qui fatigue les dindes : les dindes produisent moins',
        mamie: 'Le vétérinaire nous l’avait dit : jamais de dindes avec les poules. Papi ne l’a pas cru. L’année suivante, il l’a cru.',
    },
    {
        id: 'pigsSheep',
        a: 'pig',
        b: 'sheep',
        on: 'sheep',
        f: -0.08,
        bad: true,
        name: 'Les cochons retournent le pré',
        why: 'ils fouillent la terre avec leur groin : les moutons trouvent moins d’herbe',
        mamie: 'Un cochon dans un pré, c’est une charrue qui ne s’arrête jamais. Les moutons regardaient leur herbe disparaître avec des yeux tout tristes.',
    },
    // 1.49 : les bêtes de l'enclos de la palmeraie
    {
        id: 'zebuCamel',
        a: 'zebu',
        b: 'dromedary',
        on: 'dromedary',
        f: 0.08,
        name: 'Le zébu montre le chemin',
        why: 'il boit le premier et mène les autres à l’abreuvoir : le dromadaire produit plus vite',
        mamie: 'Idris dit qu’un dromadaire ne suit personne, sauf un zébu qui sait où est l’eau. Ton grand-père, c’était pareil : il ne suivait personne, sauf l’odeur de la tarte aux pommes.',
    },
    {
        id: 'sheepZebu',
        a: 'barbarySheep',
        b: 'zebu',
        on: 'barbarySheep',
        f: 0.08,
        name: 'Les moutons derrière le zébu',
        why: 'ils broutent ras ce que le grand zébu laisse : plus de laine',
        mamie: 'Le zébu arrache les grandes touffes, les moutons finissent le travail. On dirait Gaston et Marcel au buffet du mariage : l’un attaque, l’autre nettoie.',
    },
    {
        id: 'camelSheep',
        a: 'dromedary',
        b: 'barbarySheep',
        on: 'barbarySheep',
        f: -0.08,
        bad: true,
        name: 'Bousculade à l’abreuvoir',
        why: 'le dromadaire pousse les moutons pour boire le premier : les moutons produisent moins',
        mamie: 'Un dromadaire qui a soif ne fait pas la queue. Les moutons, eux, attendent poliment, et repartent avec le fond du seau.',
    },
    // 1.52 : les bêtes de l'étable du Grand Nord
    {
        id: 'muskoxReindeer',
        a: 'muskox',
        b: 'reindeer',
        on: 'reindeer',
        f: 0.08,
        name: 'Le bœuf piétine la neige',
        why: 'il dégage le sol à grands coups de sabots : le renne trouve les lichens, et donne plus de lait',
        mamie: 'Un renne gratte la neige pour trouver à manger. Un bœuf musqué, lui, la piétine comme un déménageur. Ton grand-père déneigeait pareil : les voisins suivaient derrière en le remerciant.',
    },
    {
        id: 'reindeerPtarmigan',
        a: 'reindeer',
        b: 'ptarmigan',
        on: 'ptarmigan',
        f: 0.08,
        name: 'Le lagopède suit le renne',
        why: 'il picore dans les traces du renne, à l’abri du vent : plus d’œufs',
        mamie: 'Le lagopède marche dans les pas du renne, comme le chat de la voisine marchait dans les pas du facteur. Il n’a jamais rien distribué, mais il a toujours trouvé à manger.',
    },
    {
        id: 'muskoxPtarmigan',
        a: 'muskox',
        b: 'ptarmigan',
        on: 'ptarmigan',
        f: -0.08,
        bad: true,
        name: 'Le bœuf gêne le lagopède',
        why: 'il occupe tout le coin du poêle : le lagopède dort mal et pond moins',
        mamie: 'Tu mets un gros bonhomme sur le seul fauteuil près du feu, et plus personne ne sait où s’asseoir. Chez nous, c’était l’oncle Raymond.',
    },
    // 1.171 : les bêtes du pavillon de bambou (Terres d'Asie)
    {
        id: 'sikaSilkie',
        a: 'sika',
        b: 'silkie',
        on: 'silkie',
        f: 0.08,
        name: 'La poule soie suit le cerf sika',
        why: 'elle gratte sous les pas calmes du cerf et picore les graines tombées : plus d’œufs',
        mamie: 'Le cerf sika marche sans un bruit, et la poule soie trottine derrière comme un pompon qui aurait pris des jambes. Deux natures tranquilles, ça fait toujours bon ménage.',
    },
    {
        id: 'sikaSilkworm',
        a: 'sika',
        b: 'silkworm',
        on: 'silkworm',
        f: 0.08,
        name: 'Le cerf veille sur les claies',
        why: 'sa présence paisible rassure le pavillon et tient les oiseaux à distance : plus de soie',
        mamie: 'Kenji m’a dit que les vers à soie détestent le bruit et les courants d’air. Un cerf sika qui rumine doucement au soleil, c’est le meilleur garde du corps qu’on puisse rêver.',
    },
    {
        id: 'silkieSilkworm',
        a: 'silkie',
        b: 'silkworm',
        on: 'silkworm',
        f: -0.08,
        bad: true,
        name: 'La poule soie lorgne les cocons',
        why: 'elle picore autour des claies de bambou et dérange les vers à soie : moins de soie',
        mamie: 'Même habillée en nuage, une poule reste une poule : tout ce qui bouge sous une feuille, elle veut voir si ça se mange. Il vaut mieux séparer les claies du poulailler.',
    },
    // 1.217 : les bêtes de la crique de l'île
    {
        id: 'flamingoOyster',
        a: 'flamingo',
        b: 'pearlOyster',
        on: 'pearlOyster',
        f: 0.08,
        name: 'Le flamant brasse le lagon',
        why: 'il remue la vase en marchant et l’huître filtre une eau bien garnie : plus de nacre',
        mamie: 'Le flamant danse dans l’eau toute la journée, et l’huître attend la bouche ouverte. À la maison, c’était moi qui cuisinais et ton grand-père qui goûtait.',
    },
    {
        id: 'crabFlamingo',
        a: 'coconutCrab',
        b: 'flamingo',
        on: 'flamingo',
        f: 0.08,
        name: 'Le crabe fait le ménage',
        why: 'il nettoie la plage la nuit : le flamant dort mieux et perd de plus belles plumes',
        mamie: 'Le crabe de cocotier range tout ce qui traîne, et même ce qui ne traîne pas. Maëva cherche encore sa sandale gauche, mais la crique n’a jamais été aussi propre.',
    },
    {
        id: 'crabOyster',
        a: 'coconutCrab',
        b: 'pearlOyster',
        on: 'pearlOyster',
        f: -0.08,
        bad: true,
        name: 'Le crabe toque aux coquilles',
        why: 'il prend les huîtres pour des noix de coco : elles restent fermées et font moins de nacre',
        mamie: 'Toc, toc, toc, toute la nuit. Moi aussi, si on me prenait pour une noix de coco, je n’ouvrirais plus à personne.',
    },
];
