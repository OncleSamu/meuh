// Choisir sa ferme : la ferme entière (state.ferme vide, rien ne change), ou une ferme de métier.
// Une ferme de métier garde la base commune (champ, verger, bêtes, machines, commandes, histoire) et les lieux du métier ;
// tout le reste n'existe pas dans la partie. Le choix se fait au premier lancement et ne change plus.
// Les lieux portent les noms de data/lieux.js. C'est systems/ferme.js qui pose ces réglages sur les tables du jeu.

// Le niveau d'un lieu, d'une machine ou d'une recette qui n'existe pas dans la partie : jamais atteint
export const HORS = 999;

// La base commune à tous les métiers
export const SOCLE = [
    'champ', 'maison', 'ronde', 'chantier', 'serre', 'verger', 'foret', 'carriere', 'pres', 'chien',
    'production', 'commandes', 'train', 'histoire', 'gens', 'fetes', 'magasin', 'decos', 'etal', 'grange',
]; // prettier-ignore
// Les jeux du menu : dans toutes les fermes, sans rien demander
export const JEUX = ['meuhcg', 'casino', 'jour', 'pz_enclos', 'pz_ruches', 'pz_tournee', 'pz_nuit', 'pz_irrigation', 'pz_sentiers'];
// Les machines d'un seul métier
export const MACHINES_METIER = {
    winery: 'vigneron',
    brewery: 'vigneron',
    malthouse: 'vigneron',
    still: 'vigneron',
    fishmonger: 'pecheur',
    smokehouse: 'pecheur',
    perfumery: 'artisan',
    emballerie: 'artisan',
    jewelry: 'artisan',
    counter: 'cuisinier',
};

export const FERMES = {
    vigneron: {
        id: 'vigneron',
        metier: 'vigneron',
        name: 'La ferme du vigneron',
        icon: ['ui', 'domWine'],
        text: 'Une ferme complète, tournée vers le vin et la bière.',
        goal: 'Le grand but : relever le château de Margaux.',
        lieux: ['vignoble', 'cave', 'encheres', 'brasserie'],
        // les lieux du métier s'ouvrent tôt
        seuils: { DOMWINE_LVL: 5, CAVE_LVL: 9, ABBEY: 24, MEAD: 28, CIDER: 24, SAKE: 27 },
        ouvre: { vignoble: 5, cave: 9, encheres: 9, brasserie: 24 }, // pour « Tout Meuh »
        // les vignes : niveau et prix de chaque terroir
        terroirs: { calcaire: [5, 0], argile: [7, 1500], galets: [16, 9000], altitude: [34, 80000], volcan: [62, 550000] },
        // le vin des premières années se vend moins cher : la part du prix monte jusqu'au niveau où le vignoble s'ouvre d'habitude
        vin: { from: 5, to: 26, min: 0.3 },
        // la tonnellerie et l'œnothèque n'ont pas de domaine où se bâtir : elles viennent avec les niveaux
        travaux: { tonnellerie: [13, 25, 42], oenotheque: [20, 38, 55] },
        // l'histoire, dans l'ordre : le village, le domaine viticole, l'abbaye, le hameau, et le château pour finir
        chapitres: [
            [1, 2],
            [2, 7],
            [11, 11],
            [3, 14],
            [4, 19],
            [12, 21],
            [17, 24],
            [5, 28],
            [18, 32],
            [6, 36],
            [19, 45],
            [20, 58],
        ],
        intros: {
            17: 'Derrière les coteaux, une vieille abbaye garde une brasserie endormie. Frère Hugues et Agnès la malteuse rêvent de la rallumer : vos bières, à vous de les inventer.',
        },
        // les chantiers dont la liste ou la récompense dépendait d'un lieu absent
        chantiers: {
            fountain: { reward: '10 engrais et 8 planches', cadeau: { fertilizer: 10, plank: 8 } },
            inn: { reward: '3 outils et 12 clous', cadeau: { tools: 3, nail: 12 } },
            florist: { reward: '2 parterres de fleurs offerts' },
            pontoon: { need: { feather: 8, tools: 2, wood: 40, plank: 4, nail: 4 } },
            townhall: { reward: 'Commandes +10 %, 3 rubans (chacun : ventes +5 %)' },
            stud: { reward: 'Train 15 % mieux payé' },
            bandstand: { reward: '5 rubans (chacun : ventes +5 %)' },
            chai: { need: { grape: 20, wood: 40, stone: 30, plank: 8 } },
            cooperage: { need: { wood: 60, plank: 12, nail: 12 } },
            affinage: {
                need: { grape: 30, plank: 12, stone: 40 },
                reward: '+4 places en cave, fromages +6 %, et au niveau 66 le camembert',
            },
            cidery: { need: { apple: 60, cider: 6, plank: 12, nail: 12 } },
            brewhall: { need: { hop: 40, plank: 30, nail: 20, grapeJuice: 10 } },
            beerfest: { reward: 'Une cuve de plus et 5 rubans (chacun : ventes +5 %)' },
            harvestFest: { reward: 'Le concours des vins (chaque mois) et 5 rubans' },
        },
        // ce qui avance dans la grille des niveaux : [niveau, prix de vente ou coût]
        items: { grape: [11, 110, 800], hop: [22], barley: [22] },
        machines: { winery: [11, 5000], malthouse: [24, 6000], brewery: [25, 14000], still: [30, 14000] },
        recettes: {
            grapeJuice: [15, 310],
            tableWine: [16, 560],
            redWine: [11, 640],
            whiteWine: [12, 540],
            roseWine: [17, 600],
            strawWine: [21, 1050],
            champagne: [22, 1500],
            champagneRose: [23, 1600],
            pommeau: [24, 1500],
            maltBlond: [24],
            maltAmber: [24],
            maltBrown: [25],
            maltBlack: [26],
            blondBeer: [25],
            amberBeer: [26],
            cherryBeer: [27],
            mead: [29],
            pearBrandy: [30],
            mirabelleBrandy: [30],
            fennelLiqueur: [30],
            calvados: [31],
            raspberryLiqueur: [32],
            marcBrandy: [35, 900],
            walnutWine: [57],
            cognac: [48, 2500],
        },
        // le rang 10 servait au comptoir, qui n'est pas dans cette ferme
        lecons: { 9: [null, { key: 's:domWineSold', n: 200, text: 'Vendre 200 bouteilles du vignoble' }] },
        // la page du Guide qui remplace celles du jeu entier
        guide: {
            id: 'ferme',
            cat: 'base',
            name: 'Votre ferme de vigneron',
            icon: ['ui', 'domWine'],
            lvl: 1,
            go: 'farm/field',
            intro: 'Une ferme complète, tournée vers le vin.',
            secs: [
                {
                    h: 'Ce qui fait vivre la ferme',
                    b: [
                        'Champ, verger, bêtes et machines : tout se récolte et se transforme, du niveau 1 au niveau 100.',
                        'Les commandes du village paient bien mieux que le marché. Le train s’y ajoute avec la gare.',
                        'Les plantes et les bêtes des pays lointains arrivent chez vous avec leur niveau : aucun voyage à faire.',
                    ],
                },
                {
                    h: 'Le métier, lieu après lieu',
                    b: [
                        'Niveau 5 : le vignoble. Une première parcelle est déjà plantée. Vendangez, puis composez votre vin au chai.',
                        'Niveau 9 : la cave et ses enchères. Un vin gardé prend de la valeur.',
                        'Niveau 11 : la cuverie, avec le chapitre du domaine des Coteaux.',
                        'Niveau 24 : l’abbaye et sa brasserie. Vos bières, vos cidres et vos hydromels.',
                        'Niveau 30 : l’alambic, pour les eaux-de-vie.',
                        'Niveaux 45 et 58 : le château de Margaux et ses grands crus.',
                    ],
                },
                {
                    h: 'Les rangs de vigneron',
                    b: [
                        'Dix rangs, deux leçons par rang (Menu, votre métier).',
                        'Chaque rang fait payer vos boissons, vos bouteilles et vos bières un peu plus cher.',
                        'Au rang 4, Monsieur Delorme passe une commande par jour.',
                    ],
                },
            ],
            tips: ['Rien ne se perd jeu fermé : cultures, vignes, cuves et cave avancent sans vous.'],
            see: ['domwine', 'cave', 'brewery', 'chateau'],
        },
        niveauxGuide: { domwine: 5, cave: 9, brewery: 24, chateau: 45 },
        desc: 'Le vignoble, la cave, les enchères, la brasserie et l’alambic.',
    },
};
export const FERME_IDS = Object.keys(FERMES);

// Où mène un chemin de go() : le lieu qu'il faut avoir pour y aller. Le premier qui convient décide ; sans réponse, le chemin est toujours bon.
export const CHEMINS = [
    [/^farm\/pond#traps/, 'nasses'],
    [/^farm\/pond#vivier/, 'vivier'],
    [/^farm\/pond#sea/, 'mer'],
    [/^farm\/pond/, 'canne'],
    [/^farm\/nature#deep/, 'mine'],
    [/^farm\/nature#champi/, 'champi'],
    [/^farm\/island#blanche/, 'blanche'],
    [/^farm\/island#oasis/, 'oasis'],
    [/^farm\/island#nord/, 'nord'],
    [/^farm\/island#asie/, 'asie'],
    [/^farm\/island/, 'ile'],
    [/^animals\/comice/, 'comice'],
    [/^animals\/(haras|show|stud)/, 'ecuries'],
    [/^machines\/counter/, 'comptoir'],
    [/^machines\/cave/, 'cave'],
    [/^machines\/(brew|creations)/, 'brasserie'],
    [/^machines\/fromagerie/, 'fromagerie'],
    [/^machines\/patisserie/, 'patisserie'],
    [/^machines\/epicerie/, 'epicerie'],
    [/^machines\/confiserie/, 'confiserie'],
    [/^machines\/perfume/, 'senteurs'],
    [/^machines\/lab/, 'labo'],
    [/^machines\/maison/, 'marque'],
    [/^village\/family/, 'famille'],
    [/^village\/camping/, 'camping'],
    [/^village\/domaine$/, 'vignoble'], // le volet lui-même
    [/^village\/domaine#(vignoble|chai|caveau)/, 'vignoble'],
    [/^(village\/domaine|sheet:domaine)/, 'domaine'],
    [/^village\/village#contest/, 'concours'],
    [/^market\/place/, 'place'],
    [/^market\/fair/, 'foire'],
    [/^sheet:museum/, 'musee'],
    [/^sheet:(cup|coupe)/, 'coupe'],
    [/^sheet:vault/, 'coffre'],
    [/^sheet:companions/, 'compagnes'],
    [/^sheet:giant/, 'geant'],
    [/^sheet:levain/, 'levain'],
    [/^sheet:herdbook/, 'robes'],
    [/^sheet:vallee/, 'camping'],
];
// Les pages du Guide du fermier qui ne parlent que d'un lieu
export const PAGES = {
    nmarket: 'place', companions: 'compagnes', giants: 'geant', island: 'ile', blanche: 'blanche', oasis: 'oasis', nord: 'nord', asie: 'asie', rucher: 'rucher',
    elevage: 'comice', transhumance: 'aucun', haras: 'ecuries', counter: 'comptoir', cave: 'cave', chateau: 'vignoble', perfume: 'senteurs', fromagerie: 'fromagerie',
    epicerie: 'epicerie', confiserie: 'confiserie', brewery: 'brasserie', museum: 'musee', champi: 'champi', pond: 'canne', cargo: 'avion', armand: 'armand',
    contract: 'contrat', agenda: 'domaine', family: 'famille', contest: 'concours', domaine: 'domaine', labplants: 'labo', labanimals: 'selection', camping: 'camping',
    maison: 'marque', domwine: 'vignoble', patisserie: 'patisserie', projets: 'camping', start: 'aucun', legend: 'aucun', metiers: 'aucun', memo: 'aucun', screens: 'aucun',
}; // prettier-ignore
// Dans la fiche des niveaux, ces lignes parlent d'un lieu sans y mener
export const PHRASES = [
    [/cargo/i, 'avion'],
    [/Armand/, 'armand'],
    [/voisin/i, 'voisins'],
    [/Contrats? de saison/i, 'contrat'],
    [/intendante des contrées/, 'ile'],
    [/plat de la semaine de Mamie/, 'mamie'],
    [/Tableau d’intendance/, 'domaine'],
    [/champignon/i, 'champi'],
    [/reines du rucher/, 'rucher'],
    [/mine souterraine|géode/i, 'mine'],
    [/métier : maraîcher/, 'aucun'],
    [/carnet des robes|associations au pré/i, 'robes'],
    [/greffe|deux branches/i, 'greffes'],
    [/Grands? défis?/i, 'defi'],
    [/Vendre la ferme/, 'aucun'],
    [/marché de nuit/, 'nuit'],
    [/pêche|nasse|vivier/i, 'canne'],
    [/alpage/, 'aucun'],
];

// Dans le Guide, une phrase qui parle d'un lieu absent ne s'affiche pas
export const MENTIONS = [
    [/l’île|goélette|lagon|tropic/i, 'ile'],
    [/oasis|caravan|chadouf/i, 'oasis'],
    [/Grand Nord|traîneau|poêles/i, 'nord'],
    [/Asie|jonque|rizière/i, 'asie'],
    [/contrée|voyage|carte blanche/i, 'ile'],
    [/comptoir|salon|café/i, 'comptoir'],
    [/haras|écuries|galop/i, 'ecuries'],
    [/comice/i, 'comice'],
    [/foire/i, 'foire'],
    [/concours de la semaine|ligue|coupe/i, 'concours'],
    [/pêche|poisson|étang|nasse|vivier|filet de mer|marcel/i, 'canne'],
    [/musée|géode/i, 'musee'],
    [/souterraine|lanterne de la mine/i, 'mine'],
    [/champignon/i, 'champi'],
    [/épicerie/i, 'epicerie'],
    [/haute pâtisserie|entremets/i, 'patisserie'],
    [/fromagerie/i, 'fromagerie'],
    [/parfum|senteur/i, 'senteurs'],
    [/labo|station|variété|génétique|croise/i, 'labo'],
    [/coffrets?|la Maison\b|emballerie/, 'marque'],
    [/famille|enfant|noce/i, 'famille'],
    [/camping|campeur|résident/i, 'camping'],
    [/dépendance|intendance|bâtiments? du domaine|Grand Domaine|annexe/i, 'domaine'],
    [/Armand/, 'armand'],
    [/cargo/i, 'avion'],
    [/bateau|port\b/i, 'bateau'],
    [/montgolfière/i, 'montgolfiere'],
    [/Zéphyr|marchand ambulant/, 'zephyr'],
    [/voisin(e?s)? (paie|demande|vous)|fermes voisines|marché des voisins/i, 'voisins'],
    [/contrat/i, 'contrat'],
    [/coffre-fort/i, 'coffre'],
    [/prestige|rubans? de concours/i, 'aucun'],
    [/transhumance|alpage|estives/i, 'aucun'],
    [/levain/i, 'levain'],
    [/géant/i, 'geant'],
    [/compagnes/i, 'compagnes'],
    [/reine/i, 'rucher'],
    [/table d’hôtes/i, 'table'],
    [/grands? défis?/i, 'defi'],
    [/changer de métier|7 métiers/i, 'aucun'],
];
