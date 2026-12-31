// Tous les lieux et toutes les activités de Meuh, rangés par onglet : ce que montre « Tout Meuh ».
// id, nom, dessin, niveau, chantier du village à finir s'il en faut un, chemin (celui de go()), et une phrase qui dit ce qu'on y fait.
import { lieuLa, maFerme } from '../core/ferme.js';
import { ANIMALS } from './animals.js';
import { MACHINES } from './machines.js';
import { GH, ORCHARD } from './farm.js';
import { NATURE } from './nature.js';
import { ISLAND } from './island.js';
import { OASIS } from './oasis.js';
import { NORD } from './nord.js';
import { ASIE } from './asie.js';
import { BLANCHE } from './blanche.js';
import { GIANT } from './giants.js';
import { COMP_LVL } from './companions.js';
import { BRANCH } from './branches.js';
import { ARBO } from './arboferme.js';
import { AF } from './artisanferme.js';
import { CUISI } from './cuisiferme.js';
import { MARA } from './maraicher.js';
import { ELV } from './eleveur.js';
import { VIGNO } from './vignoferme.js';
import { PCH } from './pecheferme.js';
import { CHAMPI_LVL } from './champi.js';
import { TRAPS } from './fishing.js';
import { VIVIER } from './ajouts/peche-moderne.js';
import { COMICE, FAIR, ROBEBOOK } from './elevage.js';
import { HARAS_LVL } from './haras.js';
import { LEVAIN } from './levain.js';
import { CAVE_LVL } from './cave.js';
import { TABLE_LVL } from './table.js';
import { ABBEY } from './abbey.js';
import { FROMAGE_LVL } from './fromagerie.js';
import { PAT_LVL } from './patisserie.js';
import { EPICERIE_LVL } from './epicerie.js';
import { CONF_LVL } from './confiserie.js';
import { PERFUME_LVL } from './perfume.js';
import { GENETICS } from './genetics.js';
import { CAMPING } from './camping.js';
import { DOMAINE_LVL } from './domaine.js';
import { DOMWINE_LVL } from './domwine.js';
import { FAMILY } from './family.js';
import { ARMAND, CARGO, CONTEST_LVL, CONTRACT_LVL, NMARKET, VAULT } from './commerce.js';
import { NEIGHBOR_LVL, CHAPTERS, PROJECTS } from './village.js';
import { MUSEUM_LVL } from './museum.js';
import { CASINO } from './casino.js';
import { MINE_DEEP } from './mine.js';
import { DEFI } from './defis.js';
import { JOUR } from './jour.js';
import { PUZZLES } from './puzzles.js';
import { NIGHT } from './night.js';
import { DECOS, DOG } from './farm.js';
import { RONDE_LVL } from './ronde.js';

const chap = p => CHAPTERS.find(c => c.n === PROJECTS[p].ch).lvl;
const L = (id, name, icon, lvl, go, text, extra = {}) => ({ id, name, icon, lvl, go, text, ...extra });
const hub = (id, row, name, icon, lvl, text, extra = {}) => L(id, name, icon, lvl, 'sheet:hub', text, { data: { id: row }, ...extra });

export const LIEUX = {
    farm: [
        [
            'Autour de la maison',
            [
                L('champ', 'Le champ', ['ui', 'basket'], 1, 'farm/field', 'Labourer, semer, arroser et récolter.'),
                L('maison', 'La maison', ['ui', 'house'], 1, 'sheet:house', 'L’agrandir, choisir son style et embaucher une équipe.'),
                L('ronde', 'La ronde', ['ui', 'dog'], RONDE_LVL, 'sheet:ronde', 'Passer partout ramasser ce qui est prêt, d’un seul geste.'),
                L(
                    'compagnes',
                    'Cultures compagnes',
                    ['ui', 'cpCarnet'],
                    COMP_LVL,
                    'sheet:companions',
                    'Des cultures qui s’entraident quand elles se touchent.',
                ),
                L(
                    'conservatoire',
                    'Le jardin conservatoire',
                    ['ui', 'maraJardin'],
                    MARA.jardin,
                    'sheet:maraJardin',
                    'Une plante par jour, jusqu’au jardin de toutes vos cultures.',
                    { seul: 'maraicher' },
                ),
                L('rotation', 'La rotation', ['ui', 'maraTerre'], MARA.terre, 'sheet:maraTerre', 'Changer de famille à chaque semis pour enrichir la terre.', {
                    seul: 'maraicher',
                }),
                L(
                    'paniers',
                    'Les paniers de saison',
                    ['ui', 'maraPanier'],
                    MARA.paniers,
                    'sheet:maraPaniers',
                    'Un panier à composer, et des abonnés à contenter.',
                    { seul: 'maraicher' },
                ),
                L('chantier', 'Chantier de la ferme', ['ui', 'granary'], 14, 'sheet:upgrades', 'Améliorer les bâtiments et les machines.'),
                L('serre', 'La serre', ['ui', 'greenhouse'], GH.lvl, 'farm/field', 'Des cultures toujours de saison.', { build: 1 }),
                L('geant', 'Le Géant', ['ui', 'giant'], GIANT.lvl, 'sheet:giantNew', 'Un légume gardé des semaines, à soigner et à peser.', {
                    data: { zone: 'champ', sp: '', seed: '' },
                }),
            ],
        ],
        [
            'Verger, bois et mine',
            [
                L('verger', 'Le verger', ['item', 'apple'], ORCHARD.lvl, 'farm/orchard', 'Des arbres qui donnent longtemps, et le défi d’Odile.'),
                L('greffes', 'Les greffes', ['ui', 'orchardBook'], BRANCH.lvl, 'sheet:orchardLog', 'Deux branches de fruits voisins sur un même tronc.'),
                L('arbre', 'Le vieil arbre', ['ui', 'vieilArbre'], ARBO.arbre, 'farm/orchard#arbre', 'Un geste par jour, de la souche à l’arbre millénaire.', {
                    seul: 'arbo',
                }),
                L(
                    'cidrerie',
                    'La cidrerie',
                    ['ui', 'cidrePressoir'],
                    ARBO.cidre,
                    'farm/orchard#cidre',
                    'Assembler ses fruits, tirer son cidre et servir ses clients.',
                    { seul: 'arbo' },
                ),
                L('foret', 'La forêt', ['item', 'wood'], NATURE.forest.lvl, 'farm/nature#surface', 'Couper du bois et relever le défi de Gaspard.'),
                L('carriere', 'La carrière', ['item', 'stone'], NATURE.mine.lvl, 'farm/nature#quarry', 'Pierre, fer, or et pierres précieuses.'),
                L('mine', 'La mine', ['ui', 'mineDeep'], MINE_DEEP.lvl, 'farm/nature#deep', 'Quarante étages à explorer à la lanterne.'),
                L('champi', 'Les champignons', ['ui', 'champi'], CHAMPI_LVL, 'farm/nature#champi', 'Douze espèces à faire pousser à l’ombre.'),
            ],
        ],
        [
            'Au bord de l’eau',
            [
                L('canne', 'À la canne', ['ui', 'rod'], NATURE.pond.lvl, 'farm/pond#rod', 'Pêcher, et relever le défi de Marcel.'),
                L('nasses', 'Les nasses', ['ui', 'trap'], TRAPS.lvl, 'farm/pond#traps', 'Des pièges posés, à relever deux heures après.'),
                L('vivier', 'Le vivier', ['ui', 'vivier'], VIVIER.lvl, 'farm/pond#vivier', 'Élever ses poissons rares.'),
                L('mer', 'La pêche en mer', ['ui', 'net'], chap('lighthouse'), 'farm/pond#sea', 'Jeter le filet au large.', { need: 'lighthouse' }),
                L('epave', 'Le vieux bateau', ['ui', 'pchBateau'], PCH.bateau, 'farm/pond#bateau', 'Une épave à remettre à flot, puis des sorties au large.', {
                    seul: 'pecheur',
                }),
                L('maree', 'La marée', ['ui', 'pchMaree'], PCH.maree, 'farm/pond#sea', 'Fouiller le sable quand la mer se retire.', { seul: 'pecheur' }),
                L('criee', 'La vente à la criée', ['ui', 'pchCriee'], PCH.criee, 'farm/pond#sea', 'Vendre ses poissons aux enchères.', { seul: 'pecheur' }),
            ],
        ],
        [
            'Au loin',
            [
                L('ile', 'L’île', ['ui', 'schooner'], ISLAND.lvl, 'farm/island#isle', 'Cultures, crique et goélette des tropiques.', { need: ISLAND.project }),
                L('blanche', 'La carte blanche', ['ui', 'bl_carte'], BLANCHE.lvl, 'farm/island#blanche', 'Une terre inconnue à explorer chaque semaine.'),
                L('oasis', 'L’oasis', ['ui', 'oaOasis'], OASIS.lvl, 'farm/island#oasis', 'Une palmeraie où l’eau se compte.', { need: OASIS.project }),
                L('nord', 'Le Grand Nord', ['ui', 'noNord'], NORD.lvl, 'farm/island#nord', 'Des cultures à garder au chaud.', { need: NORD.project }),
                L('asie', 'Les Terres d’Asie', ['ui', 'asAsie'], ASIE.lvl, 'farm/island#asie', 'Des rizières en terrasses, et la mousson.', {
                    need: ASIE.project,
                }),
            ],
        ],
    ],
    animals: [
        [
            'Au pré',
            [
                L('pres', 'Les prés', ['animal', 'cow'], ANIMALS.chicken.reqLvl, 'animals/pasture', 'Nourrir, caresser et ramasser.'),
                L('rucher', 'Le rucher', ['ui', 'hive'], DECOS.hive.reqLvl, 'sheet:rucher', 'Toutes vos ruches, leurs reines et leurs miels.'),
                L('chien', 'Le chien', ['ui', 'dog'], DOG.reqLvl, 'market/shop#decos', 'Il chasse les corbeaux et rapporte des trouvailles.'),
                L(
                    'berger',
                    'Le chien de berger',
                    ['ui', 'dog'],
                    ELV.chien,
                    'animals/pasture#chien',
                    'Un troupeau à rentrer chaque jour, et des rangs à passer.',
                    { seul: 'eleveur' },
                ),
                L('race', 'Le livre des lignées', ['ui', 'elvLivre'], ELV.livre, 'animals/pasture#lignee', 'Votre propre race, jusqu’au grand Salon.', {
                    seul: 'eleveur',
                }),
                L('robes', 'Carnet de l’élevage', ['ui', 'cpCarnet'], ROBEBOOK.lvl, 'sheet:herdbook', 'Toutes les robes, et les espèces qui s’entendent.'),
                L('selection', 'Étable de sélection', ['ui', 'heart'], GENETICS.lvl, 'machines/lab#breed', 'Choisir les parents pour créer une race.', {
                    need: GENETICS.animalProject,
                }),
            ],
        ],
        [
            'Les concours',
            [
                L('comice', 'Le Comice', ['ui', 'ribbon'], COMICE.lvl, 'animals/comice', 'Présenter ses plus belles bêtes.'),
                L('foire', 'La foire', ['ui', 'hEcusson'], FAIR.lvl, 'market/fair', 'Des acheteurs cherchent une bête précise.'),
            ],
        ],
        [
            'Le haras',
            [
                L('ecuries', 'Les écuries', ['ui', 'hEcuries'], HARAS_LVL, 'animals/haras#stables', 'Entraîner ses chevaux.'),
                L('courses', 'Les courses', ['ui', 'hCup2'], HARAS_LVL, 'animals/haras#show', 'Galop, endurance, dressage et saut.'),
                L('lignees', 'Les lignées', ['ui', 'hEcusson'], HARAS_LVL, 'animals/haras#stud', 'Faire naître des poulains.'),
            ],
        ],
    ],
    machines: [
        [
            'La production',
            [
                L(
                    'production',
                    'Les machines',
                    ['machine', 'mill'],
                    MACHINES.bakery.reqLvl,
                    'machines/workshop',
                    'Transformer les récoltes en plus de mille produits.',
                ),
                L('etabli', 'L’établi', ['ui', 'afEtabli'], AF.repare, 'machines/workshop#etabli', 'Réparer un objet par jour, puis fabriquer sur mesure.', {
                    seul: 'artisan',
                }),
                L(
                    'horloge',
                    'La grande horloge',
                    ['ui', 'afHorloge'],
                    AF.horloge,
                    'machines/workshop#horloge',
                    'Le chef-d’œuvre de l’artisan, posé pièce après pièce.',
                    { seul: 'artisan' },
                ),
                L('boutique', 'La boutique', ['ui', 'afVitrine'], AF.boutique, 'machines/workshop#boutique', 'Une vitrine à composer, et des passants.', {
                    seul: 'artisan',
                }),
                L('levain', 'Le levain', ['ui', 'lv_deborde_doux_1'], LEVAIN.lvl, 'sheet:levain', 'Un bocal à nourrir, qui donne son goût au pain.'),
                L('comptoir', 'Le comptoir', ['machine', 'counter'], MACHINES.counter.reqLvl, 'machines/counter#salon', 'Servir les clients au salon.'),
                L(
                    'ardoise',
                    'L’ardoise',
                    ['ui', 'cuArdoise'],
                    CUISI.ardoise,
                    'machines/counter#resto',
                    'Un plat du jour à servir au village, selon son envie.',
                    { seul: 'cuisinier' },
                ),
                L('resto', 'Le restaurant', ['ui', 'cuResto'], CUISI.resto, 'machines/counter#resto', 'Une carte par semaine, des habitués et un critique.', {
                    seul: 'cuisinier',
                }),
                L(
                    'banquet',
                    'Le banquet de la vallée',
                    ['ui', 'cuBanquet'],
                    CUISI.banquet,
                    'sheet:cuBanquet',
                    'Six tablées à servir, jusqu’au grand banquet.',
                    { seul: 'cuisinier' },
                ),
                L('table', 'La table d’hôtes', ['ui', 'tableHotes'], TABLE_LVL, 'machines/counter#table', 'Composer un menu et gagner des Toques.'),
            ],
        ],
        [
            'Vos créations',
            [
                L('fromagerie', 'La fromagerie', ['ui', 'fromagerie'], FROMAGE_LVL, 'machines/fromagerie', 'Un lait, une croûte et un cœur : votre fromage.'),
                L('brasserie', 'La brasserie', ['ui', 'beer'], ABBEY.lvl, 'machines/brew', 'Vos bières, cidres et hydromels.', { need: 'brewhall' }),
                L('patisserie', 'La pâtisserie', ['ui', 'patisserie'], PAT_LVL, 'machines/patisserie', 'Entremets et pièces montées.'),
                L('epicerie', 'L’épicerie fine', ['ui', 'epicerie'], EPICERIE_LVL, 'machines/epicerie', 'Moutardes, huiles et vinaigres.'),
                L('confiserie', 'La confiserie', ['ui', 'confiserie'], CONF_LVL, 'machines/confiserie', 'Chocolats, caramels et berlingots.'),
                L('senteurs', 'Les senteurs', ['ui', 'senteurs'], PERFUME_LVL, 'machines/perfume', 'Parfums et bougies.'),
            ],
        ],
        [
            'Garder et chercher',
            [
                L('cave', 'La cave', ['ui', 'cave'], CAVE_LVL, 'machines/cave#lots', 'Affiner fromages, vins et cidres.'),
                L('encheres', 'Les enchères', ['ui', 'gavel'], CAVE_LVL, 'machines/cave#sales', 'Vendre ses plus beaux lots au plus offrant.'),
                L('labo', 'Le labo des plantes', ['ui', 'search'], GENETICS.lvl, 'machines/lab#cross', 'Croiser deux plantes pour créer une variété.', {
                    need: GENETICS.plantProject,
                }),
                L('marque', 'La Maison', ['ui', 'maison'], 62, 'machines/maison', 'Vendre des coffrets sous votre marque.'),
            ],
        ],
    ],
    village: [
        [
            'Livrer',
            [
                L('commandes', 'Les commandes', ['ui', 'scroll'], 1, 'village/orders#give', 'Ce que demandent les villageois.'),
                hub('train', 'train', 'Le train', ['ui', 'trainIcon'], chap('station'), 'Des wagons de marchandises à remplir.', { need: 'station' }),
                hub('voisins', 'neighbors', 'Fermes voisines', ['ui', 'heart'], NEIGHBOR_LVL, 'Les aider et gagner leur amitié.'),
                hub('montgolfiere', 'balloon', 'La montgolfière', ['ui', 'balloon'], chap('inn'), 'Une commande pressée, bien payée.', { need: 'inn' }),
                hub('mamie', 'mamie', 'Le plat de Mamie', ['villager', 'odette'], 10, 'Chaque lundi, un plat à lui apporter.'),
                hub('contrat', 'contract', 'Contrat de saison', ['ui', 'calendar'], CONTRACT_LVL, 'Une grosse livraison et un ruban.'),
                hub('armand', 'armand', 'Armand', ['villager', 'armand'], ARMAND.lvl, 'Le chef du Grand Hôtel achète en quantité.'),
                hub('avion', 'cargo', 'L’avion-cargo', ['ui', 'plane'], CARGO.lvl, 'D’énormes soutes, tous les deux jours.'),
                hub('bateau', 'boat', 'Le bateau', ['ui', 'boat'], chap('quay'), 'Des caisses à charger sur le quai.', { need: 'quay' }),
            ],
        ],
        [
            'Vivre ici',
            [
                L('histoire', 'L’histoire', ['ui', 'village'], CHAPTERS[0].lvl, 'village/village#story', 'Rénover la vallée, chapitre par chapitre.'),
                L('gens', 'Les villageois', ['villager', 'gaston'], CHAPTERS[0].lvl, 'village/village#people', 'Offrir des cadeaux et suivre leurs histoires.'),
                L('fetes', 'Les fêtes', ['ui', 'fair'], 1, 'village/orders#event', 'La fête de saison, Pâques, Halloween, Noël.'),
                L('famille', 'La famille', ['ui', 'fmHome'], FAMILY.lvl, 'village/family', 'Faire la cour, se marier, élever ses enfants.'),
                L('domaine', 'Le domaine', ['ui', 'granary'], DOMAINE_LVL, 'village/domaine#dom', 'De grands bâtiments à agrandir.'),
                L('vignoble', 'Le vignoble', ['ui', 'domWine'], DOMWINE_LVL, 'village/domaine#vignoble', 'Cinq terroirs, un chai et vos cuvées.'),
                L(
                    'millesimes',
                    'Le millésime',
                    ['ui', 'vignoFruit'],
                    VIGNO.mil,
                    'village/domaine#vignoble',
                    'Un geste par jour, selon le temps, pour faire l’année de vos vins.',
                    { seul: 'vigneron' },
                ),
                L(
                    'visites',
                    'Les visites de cave',
                    ['ui', 'vignoVerre'],
                    VIGNO.visites,
                    'village/domaine#crus',
                    'Trois verres, dans le bon ordre, et un livre d’or.',
                    { seul: 'vigneron' },
                ),
                L(
                    'foudre',
                    'Le foudre du siècle',
                    ['ui', 'vignoFoudre'],
                    VIGNO.foudre,
                    'village/domaine#crus',
                    'Dix couches de vos millésimes, jusqu’à la Cuvée du siècle.',
                    { seul: 'vigneron' },
                ),
                L('camping', 'Le camping', ['ui', 'tent'], CAMPING.lvl, 'village/camping', 'Accueillir des campeurs et préparer la fête.'),
            ],
        ],
        [
            'Jouer',
            [
                L('meuhcg', 'MeuhCG', ['ui', 'meuhcg'], 1, 'sheet:tcg', 'Des cartes à collectionner et des duels.'),
                L('concours', 'Concours', ['ui', 'podium'], CONTEST_LVL, 'village/village#contest', 'Marquer des points et monter de ligue.'),
                ...Object.entries(PUZZLES).map(([k, d]) =>
                    L('pz_' + k, d.name, d.icon, d.lvl, `sheet:${k}`, 'Trois grilles par jour, de la petite à la grande.'),
                ),
                L(
                    'casino',
                    'Le casino',
                    ['ui', 'casino'],
                    CASINO.lvl,
                    'sheet:casino',
                    'La roulette, les cartes, les dés, les machines à sous et les courses de chevaux.',
                    { need: CASINO.hall },
                ),
                L('musee', 'Le Musée', ['ui', 'museum'], MUSEUM_LVL, 'sheet:museum', 'Trente-deux pièces à exposer.'),
                L('jour', 'Ferme d’un jour', ['ui', 'jour'], JOUR.lvl, 'sheet:jour', 'Une petite partie à part, avec ses règles.'),
                L('defi', 'Grands défis', ['ui', 'cupGold'], DEFI.lvl, 'village/orders#event', 'Deux semaines pour une médaille.'),
                L('coupe', 'La Coupe', ['ui', 'cupRank0'], DEFI.lvl, 'sheet:cup', 'Le classement des fermes de la vallée.'),
            ],
        ],
    ],
    market: [
        [
            'Acheter',
            [
                L('magasin', 'Le magasin', ['ui', 'shop'], 1, 'market/shop#seeds', 'Graines, bêtes, machines et outils.'),
                L('decos', 'Les décorations', ['ui', 'flowers'], 5, 'market/shop#decos', 'De quoi embellir le champ.'),
                L('zephyr', 'Zéphyr', ['ui', 'merchant'], chap('fountain'), 'market/place', 'Un marchand ambulant et ses raretés.', { need: 'fountain' }),
                L('nuit', 'Le marché de nuit', ['ui', 'lantern'], NIGHT.marketLvl, 'market/place', 'Les soirs d’été, des graines rares.'),
                L('place', 'Étals des voisins', ['ui', 'nmEtal'], NMARKET.lvl, 'market/place', 'Leurs étals et vos demandes d’achat.'),
            ],
        ],
        [
            'Vendre',
            [
                L('etal', 'L’étal', ['ui', 'stall'], 1, 'market/sell', 'Exposer ses produits au meilleur prix.'),
                L('grange', 'La grange', ['ui', 'barn'], 1, 'sheet:barn', 'Tout ce que vous avez en stock.'),
                L('coffre', 'Le coffre-fort', ['ui', 'vault'], VAULT.lvl, 'sheet:vault', 'Mettre à l’abri ses plus beaux produits.'),
            ],
        ],
    ],
};
// ceux de la partie en cours : une ferme de métier n'en a qu'une partie, et certains s'ouvrent plus tôt
export const lieuxOf = tab =>
    LIEUX[tab]
        .flatMap(([, list]) => list)
        .filter(l => (l.seul ? l.seul === (maFerme() || {}).id : lieuLa(l.id)))
        .map(l => {
            const tot = maFerme() && (maFerme().ouvre || {})[l.id];
            return tot ? { ...l, lvl: tot } : l;
        });
export const ALL_LIEUX = Object.keys(LIEUX).flatMap(tab =>
    LIEUX[tab]
        .flatMap(([, list]) => list)
        .filter(l => !l.seul)
        .map(l => ({ ...l, tab })),
);
export const mesLieux = () => Object.keys(LIEUX).flatMap(tab => lieuxOf(tab).map(l => ({ ...l, tab })));
