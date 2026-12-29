// Les textes : bulles de Mamie Odette (le Guide du fermier est dans guide.js).
// Valeurs reprises telles quelles de la version 6.2 (même équilibre).

export const TIPS = {
    haras: {
        icon: ['ui', 'hEcuries'],
        title: 'Les grandes écuries',
        text: 'Logez vos chevaux en boxes (onglet Animaux, volet Haras, Écuries). Brossez-les, nourrissez-les, puis entraînez-les : chaque séance coûte une pastille de forme, qui remonte toutes les 30 minutes. Chaque aptitude monte jusqu’à un plafond que fixe un gène du cheval : croisez au labo pour viser plus haut.',
    },
    vault: {
        icon: ['ui', 'vault'],
        title: 'Le coffre-fort',
        text: 'Dans la grange, le coffre garde vos plus beaux produits (avec leur qualité) et vos grands crus de la cave, à l’abri de la vente et des commandes. Touchez un produit de la grange, puis « Au coffre ».',
    },
    nmarket: {
        icon: ['ui', 'nmEtal'],
        title: 'Le marché des voisins',
        text: 'Les quatre fermes voisines tiennent un étal (Marché | Place), renouvelé toutes les 4 heures. Plus vos voisins vous aiment, plus ils proposent d’offres, de quantité et de bons prix. Il vous manque un produit ? Faites une demande d’achat : plus vous payez, plus vite ils livrent.',
    },
    companions: {
        icon: ['ui', 'cpCarnet'],
        title: 'Les cultures compagnes',
        text: 'Certaines cultures s’entraident quand elles poussent côte à côte (une feuille verte entre deux parcelles), d’autres se gênent (une feuille fanée). Chaque association découverte entre dans le carnet du potager (Menu › Carnets). Alternez vos rangées : le semoir et Théo suivent.',
    },
    show: {
        icon: ['ui', 'hCup2'],
        title: 'Les concours du haras',
        text: 'Chaque semaine, une discipline. Inscrivez jusqu’à trois chevaux, jouez leurs passages avant lundi (sinon Jules monte), et les résultats tombent le lundi. Trois rosettes ouvrent la division suivante ; une victoire écrasante en compte deux.',
    },
    stud: {
        icon: ['ui', 'hEcusson'],
        title: 'Un champion !',
        text: 'Votre cheval a gagné en division Élite. Il peut maintenant prendre sa retraite (Animaux, volet Haras, Élevage) : il rapportera des saillies chaque jour et ses poulains naîtront avec un peu de son talent. Trois champions de suite dans une famille : une lignée célèbre !',
    },
    frost: {
        icon: ['item', 'apple'],
        title: 'Gelée de printemps',
        text: 'Une gelée menace le verger : les arbres non protégés perdent des fruits. Allumez des torches de résine avant la nuit (une torche couvre deux arbres), ou laissez-les s’allumer seules si vous en avez en réserve.',
    },
    vend: {
        icon: ['item', 'grape'],
        title: 'Les vendanges',
        text: 'Margaux prépare la fête du vin : livrez vos raisins dans l’onglet Ferme, volet Verger. Elle vous rend des bouteilles de vin de table à mettre en cave, des pièces et de son amitié.',
    },
    vintage: {
        icon: ['item', 'redWine'],
        title: 'Un vin, un millésime',
        text: 'Chaque vin garde l’année de sa mise en cave. Une année froide vaut moins ; une grande année, ou l’année du siècle, vieillit mieux et vaut bien plus. Touchez la bouteille pour la voir en grand et nommer votre cuvée.',
    },
    chateau: {
        icon: ['ui', 'star'],
        title: 'Le château de Margaux',
        text: 'Au-delà du domaine, Margaux rouvre son château avec l’œnologue Octave (onglet Village, carte « Le château »). Quand le chai est rouvert, mettez un vin ou un champagne « en cuvée » à la cave : à sa sortie, Octave le classe (cru, grand cru, premier grand cru, cru d’exception) et sa valeur monte.',
    },
    primeur: {
        icon: ['ui', 'coin'],
        title: 'La vente en primeur',
        text: 'Avec la salle de dégustation, vous pouvez vendre un lot de la cave avant qu’il soit prêt : on vous paie une part de sa valeur promise tout de suite. Promesse tenue, l’acheteur ajoute un bonus ; manquée, vous rendez ce qui dépasse. Le lot ne quitte jamais la cave.',
    },
    visitors: {
        icon: ['item', 'whiteWine'],
        title: 'Des visiteurs au château',
        text: 'La boutique du château accueille des visiteurs qui achètent vos bouteilles (jamais celles du coffre-fort). Offrez le plat qui va avec le vin : l’accord paie 50 % de plus. Plus le château a d’étoiles, plus il en vient.',
    },
    abbey: {
        icon: ['ui', 'beer'],
        title: 'Une abbaye et sa brasserie',
        text: 'Derrière le port, Frère Hugues et Agnès rallument la brasserie de l’abbaye (volet Village, carte « L’abbaye »). Semez de l’orge : il en faudra pour le malt.',
    },
    brew: {
        icon: ['ui', 'beer'],
        title: 'Inventer sa bière',
        text: 'Un malt donne la couleur, le houblon l’amertume, et chaque fruit ou légume son goût. Regardez l’accord avant de brasser : certains mariages valent beaucoup plus cher. La première fois, la bière reçoit un nom : touchez le crayon pour le changer. Et l’atelier sert aussi : un caramel dans une brune, du café ou du chocolat dans une noire, une pointe d’Espelette… tout ce qui est au stock se brasse.',
    },
    station: {
        icon: ['ui', 'flowers'],
        title: 'Une station de recherche',
        text: 'Au bout du chemin des vergers, Agathe et Victor rouvrent une station de recherche (volet Village, carte « La station »). Croisements de plantes, élevage de sélection, et bientôt vos propres variétés !',
    },
    defis: {
        icon: ['ui', 'cupGold'],
        title: 'Les grands défis',
        text: 'Toutes les deux semaines, un villageois vous confie un grand défi (volet Commandes). 4 étapes, à faire dans l’ordre que vous voulez : 2 pour le bronze, 3 pour l’argent, 4 pour l’or. Les médailles s’exposent dans la salle des trophées (menu).',
    },
    genetics: {
        icon: ['item', 'strawberry'],
        title: 'Croiser, c’est parier',
        text: 'Chaque gène a deux versions, dont une souvent cachée. Le labo montre les chances de chaque issue. Gardez les meilleures variétés, recroisez-les avec elles-mêmes, et fixez-les pour leur donner un nom. Les meilleurs ingrédients font des plats en argent ou en or.',
    },
    isle: {
        icon: ['item', 'pineapple'],
        title: 'Une île au bout du bac',
        text: 'Depuis le port, un vieux bac mène à une île tropicale. Répare-le (volet Village, carte « L’île ») : tu pourras y planter ananas, bananiers et cocotiers.',
    },
    island: {
        icon: ['item', 'banana'],
        title: 'Les cultures de l’île',
        text: 'Sur l’île, pas besoin d’arroser : les pluies tropicales s’en chargent, et tout est toujours de saison. « Replanter » remet sur chaque parcelle vide sa dernière culture.',
    },
    branches: {
        icon: ['item', 'cutting'],
        title: 'Un arbre à plusieurs fruits',
        text: 'La branche prend après dix fruits tombés. L’arbre donne ensuite chacun de ses fruits à tour de rôle, et vit plus longtemps. Deux branches voisines du tronc forment parfois un mélange : il s’inscrit au carnet du verger (Menu › Carnets).',
    },
    orchard: {
        icon: ['item', 'apple'],
        title: 'Le verger',
        text: 'Un arbre grandit, puis laisse tomber ses fruits à son pied : viens les ramasser avant qu’ils ne pourrissent. Après une centaine de fruits il vieillit, puis meurt : il donne alors du bois, et tu replantes.',
    },
    oasis: {
        icon: ['ui', 'oaOasis'],
        title: 'L’oasis',
        text: 'À l’oasis, tout pousse, à condition d’avoir de l’eau. La source remplit la citerne jour et nuit, et chaque plante boit en poussant. Sans eau, rien ne meurt : tout attend. Ta grand-tante Simone avait fait le tour du Sahara en 2 CV. Elle disait que dans le désert, on ne compte pas les kilomètres, on compte les puits.',
    },
    oasisShade: {
        icon: ['ui', 'oaOmbre'],
        title: 'L’ombre du sorgho',
        text: 'Le sorgho monte plus haut qu’un homme. Dès qu’il a poussé de moitié, il fait de l’ombre aux huit cases autour de lui : elles boivent un tiers de moins, et la chaleur de midi ne les touche plus. Il abrite aussi deux bêtes de l’enclos du soleil. Mais on le récolte : plus de sorgho debout, plus d’ombre. Ton grand-père faisait pareil avec ses tournesols : les salades à leur pied ne montaient jamais en graine, même en août.',
    },
    levelGoals: {
        icon: ['ui', 'star'],
        title: 'Le niveau t’attend',
        text: 'Tu as assez d’expérience pour monter, mais chaque niveau demande d’abord d’essayer ce qu’il vient d’ouvrir : une ou deux petites choses, en haut du champ. Rien n’est perdu : l’expérience continue de s’amasser. Mon instituteur disait qu’on ne passe pas en classe supérieure sans avoir ouvert ses livres. Il ne vérifiait jamais, mais on avait peur.',
    },
    honeyKinds: {
        icon: ['item', 'honey_lavender'],
        title: 'Un miel de fleur',
        text: 'Les abeilles butinent ce qui est en fleur autour d’elles. Si une fleur domine (la moitié au moins, et quatre parcelles), le miel prend son nom : lavande, tournesol, châtaignier… Il vaut plus cher, se range au coffre et sert dans toutes les recettes au miel. Touche une ruche pour savoir ce qu’elle prépare. Ma mère mettait ses ruches au bout du champ de sarrasin : son miel était presque noir, et les voisins disaient qu’il soignait la toux. Ils toussaient beaucoup, les voisins. Pas besoin de miel ? Dis aux abeilles de se reposer : dans Réglages › Confort pour les ruches du champ, avec le bouton « Au repos » sur le rucher d’une contrée, et dans la fiche de la ruche d’élevage au pré.',
    },
    reines: {
        icon: ['ui', 'reine'],
        title: 'Une reine au rucher',
        text: 'Une ruche a le caractère de sa reine. Celle-ci va régner sept jours de récolte, et elle a trois vœux : chacun que tu exauces rapporte quelque chose. Ensuite ses filles naîtront, et tu en couronneras une. Ma mère donnait à ses reines le nom de ses tantes. Tante Hortensia piquait beaucoup.',
    },
    loves: {
        icon: ['ui', 'heart'],
        title: 'Son cadeau préféré',
        text: 'Chaque villageois adore un produit, un seul, et il faut le deviner. Il compte cinq points d’amitié ! Ouvre sa fiche, onglet Cadeau : à deux cœurs, il te dit de quelle machine il sort. Ton grand-père m’a offert des chaussettes pendant dix ans. J’ai fini par lui dire que j’adorais les violettes. Il m’en a offert pendant quarante ans.',
    },
    birthday: {
        icon: ['ui', 'cake'],
        title: 'Un anniversaire',
        text: 'Chaque villageois a son jour, marqué dans sa fiche. Ce jour-là, un cadeau compte triple, et son produit adoré lui fait tellement plaisir qu’il te remercie en pièces. Au village, on n’oublie jamais un anniversaire : on s’en souvient pendant des années, surtout quand on l’a oublié.',
    },
    talent: {
        icon: ['ui', 'star'],
        title: 'Le talent de l’ami',
        text: 'À cinq cœurs, un villageois te prête son talent pour toujours : les machines de son métier vont plus vite et leurs produits se vendent mieux. Victor soigne moins cher, Morgane fait mieux payer les bateaux, Octave fait vieillir la cave plus vite. Finis son histoire, et son talent double. Un bon voisin, c’est une richesse, disait mon père. Il disait ça surtout quand il empruntait la charrette.',
    },
    // 1.81
    meatRation: {
        icon: ['item', 'ration'],
        title: 'La ration d’engraissement',
        text: 'Le moulin sait faire une ration d’engraissement : deux épis de maïs et une betterave pour trois seaux (le magasin en vend aussi, plus cher). Prends-la dans la barre du bas, au pré, et donne-la à une bête : pendant deux heures, elle donnera bien plus souvent de la viande au ramassage. Et une bête de bonne race donne de la viande de qualité, comme son lait ou ses œufs.',
    },
    mamieDish: {
        icon: ['villager', 'odette'],
        title: 'Le plat de la semaine de Mamie',
        text: 'Chaque lundi, Mamie Odette choisit quelque chose à préparer : un plat, un pain, une boisson, un vin, ou une de tes bières. Fais-le toute la semaine, puis apporte-le-lui : elle te le paie tout de suite 50 % plus cher, sans toucher aux prix du marché (+50 % pour les 50 premiers de la semaine, puis +30 % jusqu’à 100, +20 % jusqu’à 200, +10 % ensuite). Il compte aussi double pour sa maîtrise. Tu la trouves dans Village | Commandes | À livrer.',
    },
    bookHerd: {
        icon: ['ui', 'book'],
        title: 'Une page Élevage dans le livre',
        text: 'Le livre de la ferme a une nouvelle page : l’élevage. Tous les produits de tes bêtes y entrent au premier ramassage, avec leurs pastilles de qualité. Et touche une entrée (ou un poisson) pour voir combien tu en as eu en argent, or, platine et diamant.',
    },
    secondProducts: {
        icon: ['item', 'chickenMeat'],
        title: 'Un second produit pour chaque bête',
        text: 'Maintenant, toutes tes bêtes donnent parfois un second produit au ramassage : un poulet fermier, un gigot, du veau, une corne, du petit-lait, de la gelée royale, une toison royale… et le cheval te laisse du compost. Chacun a au moins trois recettes à l’atelier. Ta ration d’engraissement marche pour tous.',
    },
    // 1.80
    fishQuality: {
        icon: ['ui', 'medalG'],
        title: 'Des poissons en or',
        text: 'Tes poissons ont maintenant leur qualité : une belle prise sort en argent, un trophée en or, et un ferrage parfait fait monter d’un rang. À force de pêcher une espèce, tu la maîtrises, et ses prises en or peuvent même devenir platine ou diamant. Ton oncle Marcel jure qu’il a sorti une truite en diamant. Personne ne l’a jamais vue.',
    },
    // 1.79
    xpReserve: {
        icon: ['ui', 'xp'],
        title: 'La réserve d’expérience est pleine',
        text: 'Ta barre d’expérience est pleine et tu as mis un quart du niveau suivant de côté : c’est le maximum. Termine les objectifs du niveau (touche la bannière au-dessus du champ) et tu passeras au suivant avec cette avance. Le reste, tant que les objectifs attendent, ne se garde pas. Comme disait ton grand-père : on ne remplit pas un seau percé.',
    },
    // 1.78
    birthLimit: {
        icon: ['ui', 'heart'],
        title: 'Juste ce qu’il faut de petits',
        text: 'Dans les Réglages, onglet Confort, « Naissances au pré » : choisis combien de petits tu veux par pré. Le compte atteint, les naissances s’arrêtent toutes seules : plus de pré qui déborde pendant que tu dors. Ta tante Lucette avait dit « deux lapins, pas plus ». Elle en a eu quarante.',
    },
    // 1.77
    legend177: {
        icon: ['ui', 'goldCow'],
        title: 'La légende a grandi',
        text: 'Devenir une Ferme légendaire demande maintenant dix exploits, d’un bout à l’autre du pays : la Coupe, le haras, la cave, le livre, les amis du village… La vache dorée vaut le voyage, et elle vient avec vingt rubans. Ton grand-père disait qu’une légende, ça se construit une pierre après l’autre.',
    },
    // 1.76
    salonBook: {
        icon: ['ui', 'decoSign'],
        title: 'Le carnet du salon',
        text: 'Ton salon de thé a maintenant son portrait, et il se fait beau à chaque décor. Regarde le carnet : chaque villageois a sa boisson préférée, mais il faut la lui servir une fois pour la connaître. Moi, c’est la tisane à la lavande, tu le sais bien.',
    },
    // 1.75.3
    beerRank: {
        icon: ['ui', 'beer'],
        title: 'Des commandes payées au rang',
        text: 'Les clients de la brasserie paient maintenant tes bouteilles selon leur rang : une bouteille en or vaut bien plus qu’une ordinaire, et ce sont les meilleures qui partent en premier. Ton grand-oncle Hugues disait qu’une bonne bière se reconnaît à la mousse et au sourire de celui qui la boit.',
    },
    // 1.75
    theme: {
        icon: ['ui', 'gear'],
        title: 'Le thème sombre',
        text: 'Le soir, l’écran tout clair fatigue les yeux. Dans les Réglages, onglet Confort, « Thème » passe le jeu en sombre, ou le laisse suivre ton téléphone. Moi, à la veillée, je baisse toujours la lampe : on voit mieux les étoiles.',
    },
    ambience: {
        icon: ['ui', 'flowers'],
        title: 'Les bruits de la ferme',
        text: 'Écoute : les oiseaux au printemps, les grillons les nuits d’été, la pluie sur le toit, les vagues de l’île et le vent du Grand Nord. Si ça te dérange, Réglages, onglet Son, « Ambiance ». Ton grand-père s’endormait au bruit de la pluie, et moi au bruit de ton grand-père.',
    },
    apiary: {
        icon: ['ui', 'apiaryIsland'],
        title: 'Le rucher des contrées',
        text: 'Le rucher d’une contrée ne butine que chez elle : ses parcelles en fleur et les arbres qui portent. Comme à la ferme, si une fleur fait la moitié de ce qui fleurit, le miel prend son nom. À l’oasis, les ruches boivent à la citerne ; au Grand Nord, les abeilles ne sortent qu’aux beaux jours, ou près d’un poêle. Mon cousin Marcel avait des ruches en Corse. Il disait que ses abeilles faisaient la sieste, comme lui.',
    },
    mead: {
        icon: ['item', 'mead'],
        title: 'L’hydromel de l’abbaye',
        text: 'À la brasserie, choisis « Hydromel » : du miel à la place du malt, pas de houblon, et jusqu’à quatre ingrédients. Le toutes fleurs va avec tout, sans éclat ; un miel de fleur aime certains goûts, et fait les grands hydromels. La pomme donne un cyser, le raisin un pyment, les fruits rouges un mélomel, les herbes un métheglin. Il descend à la cave comme une bière. Frère Hugues dit que les moines en buvaient avant la bière. Il dit aussi qu’il en goûte chaque cruchon, par devoir.',
    },
    armandTalk: {
        icon: ['villager', 'armand'],
        title: 'Marchander avec Armand',
        text: 'Armand fait d’abord une offre : tu peux dire oui, demander plus cher, proposer plus ou moins de quantité. Regarde son humeur : un chef content cède volontiers, un chef agacé repart pour la semaine. Ton grand-père vendait ses veaux à la foire en tapant dans la main du marchand. Il disait qu’on ne gagne pas en criant fort, mais en sachant quand se taire.',
    },
    cepage: {
        icon: ['item', 'redWine'],
        title: 'Un vin de cépage',
        text: 'Un vin fait d’une seule de tes variétés garde son nom jusqu’en cave. Au château, Octave le classe un cran plus haut si ses raisins étaient en platine, et le jury du concours lui donne une médaille de mieux. Ton grand-père avait planté une rangée de vigne rien qu’à lui, au bout du verger. Il appelait son vin « la Réserve d’Odette ». Je n’en ai jamais bu une goutte : il disait qu’il fallait attendre qu’il soit prêt.',
    },
    raceCheese: {
        icon: ['item', 'cheese'],
        title: 'Un fromage de race',
        text: 'Le lait de tes races fixées garde leur nom. À la laiterie, choisis la race au-dessus des recettes : le fromage porte son nom, vaut ses bons gènes et garde son rang jusqu’en cave. Chez nous, on disait « le fromage de la Marguerite » : c’était la vache, pas la fermière. La fermière, elle, n’a jamais eu de fromage à son nom.',
    },
    cepageMachine: {
        icon: ['item', 'grape'],
        title: 'Choisir son cépage',
        text: 'Tes variétés de raisin et de pomme peuvent faire leur propre vin, ou leur propre cidre. Dans la machine, choisis le cépage au-dessus des recettes : le lot prend ses fruits, garde son rang, et sort avec son nom. On le retrouve dans la cave, prêt à vieillir.',
    },
    skills161: {
        icon: ['ui', 'skillbook'],
        title: 'De nouvelles compétences',
        text: 'Les compétences ont grandi : huit branches maintenant, une pour chaque partie de la ferme (atelier, verger, nature, contrées, village…). Tes points te sont rendus : replace-les dans Menu › Progrès. Quand j’ai appris à tricoter, ma mère m’a fait défaire trois écharpes. La quatrième, je la porte encore.',
    },
    oasisGrove: {
        icon: ['item', 'date'],
        title: 'Le verger de l’oasis',
        text: 'Les arbres de l’oasis ont leur verger à eux, à l’écart des cases : chacun boit quatre litres à l’heure, et attend patiemment quand la citerne est vide. Tante Simone ramenait toujours un noyau de datte de ses voyages. Elle prétendait que dans une valise, ça ne prenait pas de place et que ça poussait tout seul. Le noyau, lui, ne poussait jamais.',
    },
    chadouf: {
        icon: ['ui', 'oaChadouf'],
        title: 'Le chadouf',
        text: 'Trois fois par jour, le chadouf remonte l’eau du puits : touche quand le seau plonge, il remonte plein. Au lavoir du village, on avait une pompe à bras qui grinçait si fort qu’on l’entendait depuis l’église. Le curé disait que c’était la seule à chanter juste.',
    },
    dromedary: {
        icon: ['animal', 'dromedary'],
        title: 'Le dromadaire',
        text: 'Une bosse, pas deux : c’est un dromadaire. Il boit très peu, donne un lait doux et une laine chaude, et c’est lui qui porte les caravanes. Ton grand-père en a vu un au cirque Pinder en 1958 ; il a juré qu’il lui avait fait un clin d’œil.',
    },
    zebu: {
        icon: ['animal', 'zebu'],
        title: 'Le zébu',
        text: 'Le zébu porte sa bosse sur les épaules et ne craint ni la chaleur ni les mouches. Son lait fait un beurre clarifié qui se garde des mois. Et il sait tourner la noria : attelé, il remonte l’eau du puits, mais ne donne plus de lait.',
    },
    barbarySheep: {
        icon: ['animal', 'barbarySheep'],
        title: 'Le mouton barbarin',
        text: 'Le mouton barbarin garde ses réserves dans sa grosse queue, comme le dromadaire dans sa bosse. Il ne craint pas le soleil de midi, et sa laine fait les plus beaux tapis. Ma cousine Odile avait un tapis berbère : quarante ans qu’on marche dessus, il n’a pas bougé d’un fil.',
    },
    blizzard: {
        icon: ['ui', 'noBlizzard'],
        title: 'Le blizzard',
        text: 'Quelques cases hors des poêles disparaissent sous la neige : un appui les dégage. Pendant six heures, les poêles brûlent deux fois plus, et le traîneau en route prend une heure de retard. Ton grand-père disait qu’un bon blizzard, c’est le bon Dieu qui secoue sa couette. Il en parlait surtout en juillet.',
    },
    lvl61: {
        icon: ['animal', 'dromedary'],
        title: 'Le souk est ouvert',
        text: 'Niveau 80 : les bêtes du désert sont à vous, et la caravane peut partir au souk. Là-bas, on marchande avant de payer, même le sel. Ma tante Simone achetait son pain en discutant vingt minutes ; le boulanger disait que ça faisait partie du prix.',
    },
    lvl64: {
        icon: ['ui', 'star'],
        title: 'Le dernier niveau',
        text: 'Niveau 100, ma petite fleur ! Plus rien à gravir : le prestige et les grands défis vous attendent, et chaque point d’expérience en plus devient une étoile de renommée. Ton grand-père aurait dit qu’on est au sommet de la meule de foin. Il en tombait chaque année.',
    },
    aurora: {
        icon: ['ui', 'noAurore'],
        title: 'L’aurore boréale',
        text: 'Les nuits de gel, le ciel s’illumine parfois : pendant une heure, tout pousse une fois et demie plus vite, même loin des poêles. Mamie Odette dit avoir vu un ciel pareil une fois, au-dessus de Clermont-Ferrand, le soir du feu d’artifice de 1989. Elle précise que c’étaient peut-être les fusées.',
    },
    sled: {
        icon: ['ui', 'noTraineau'],
        title: 'Le traîneau',
        text: 'Quatre rennes adultes, dix-huit charges, huit heures de route : la grande ville du Sud paie bien mieux que le grossiste les produits du Nord, et on rapporte parfois de la cardamome. Mon arrière-grand-oncle faisait la route en traîneau chaque hiver, avec des harengs. Il racontait qu’en ville, personne ne voulait croire qu’on pouvait vendre du poisson congelé.',
    },
    reindeer: {
        icon: ['animal', 'reindeer'],
        title: 'Le renne',
        text: 'Le renne donne un lait gras et riche, et perd ses bois chaque année : un second produit, le bois de renne. Il craint un peu le gel : la nuit, hors d’un poêle allumé, il produit deux fois moins vite. Ton grand-père a vu des rennes une seule fois, sur une carte de Noël. Il a trouvé qu’ils avaient l’air fatigués.',
    },
    muskox: {
        icon: ['animal', 'muskox'],
        title: 'Le bœuf musqué',
        text: 'Sous sa longue jupe de poils, le bœuf musqué cache le qiviut : la laine la plus chaude du monde. Il ne craint pas le gel du tout. Mamie Odette avait un manteau qui lui ressemblait : lourd, informe, et on ne l’a jamais vue avoir froid.',
    },
    ptarmigan: {
        icon: ['animal', 'ptarmigan'],
        title: 'Le lagopède',
        text: 'La perdrix des neiges change de robe avec la saison : blanche l’hiver, brune l’été. Elle pond de petits œufs mouchetés, et préfère rester près d’un poêle quand il gèle. Ma tante Colette faisait pareil : blanche en hiver sous ses écharpes, et bronzée dès avril.',
    },
    caravan: {
        icon: ['ui', 'oaCaravane'],
        title: 'La caravane',
        text: 'Trois dromadaires, dix-huit charges, six heures de route : au souk de la ville, on paie bien mieux que le grossiste, et on rapporte parfois du safran. Ton arrière-grand-père allait vendre ses veaux à la foire de Saint-Flour à pied, avec son chien. Trois jours aller, trois jours retour.',
    },
    sandstorm: {
        icon: ['ui', 'oaTempete'],
        title: 'La tempête de sable',
        text: 'Le vent a soufflé du désert : quelques cases sont ensablées. Touche-les pour les dégager ; en attendant, elles ne poussent plus. Les cases à l’ombre d’un sorgho ne craignent rien. Encore une bonne raison d’en planter.',
    },
    oasisDry: {
        icon: ['ui', 'drop'],
        title: 'La citerne est vide',
        text: 'L’oasis a soif : les plantes attendent l’eau sans mourir. La source remplira la citerne peu à peu ; pour aller plus vite, le chadouf, une citerne plus grande ou un puits plus profond. Et plus de palmiers : à l’ombre, on boit moins.',
    },
    nord: {
        icon: ['ui', 'noNord'],
        title: 'Le Grand Nord',
        text: 'Au Grand Nord, le froid décide de tout. Une plante hors de portée d’un poêle pousse au tiers de sa vitesse le jour, et pas du tout la nuit de gel ; elle ne meurt jamais, elle attend le feu. Posez vos poêles au milieu de vos cases : chacun réchauffe celles qui l’entourent. Ma cousine Hélène avait épousé un Finlandais. Elle écrivait que là-bas, on ne demande pas « quel temps fait-il ? » mais « as-tu assez de bois ? ».',
    },
    nordStove: {
        icon: ['ui', 'noPoeleOn'],
        title: 'Le poêle',
        text: 'Un poêle chauffe les huit cases autour de lui, et brûle une bûche par heure, mais seulement s’il y a de quoi réchauffer. Ajoutez du bois d’un appui. Ton grand-père bourrait le poêle de la cuisine jusqu’à la gueule, puis ouvrait la fenêtre parce qu’il avait trop chaud. Il appelait ça « équilibrer ».',
    },
    chop: {
        icon: ['ui', 'noFendre'],
        title: 'Fendre le bois',
        text: 'Trois fois par jour, fendez des bûches au billot : touchez quand le trait passe au milieu de la zone, et la bûche s’ouvre net. Papi Lucien disait que le bois bien fendu chauffe deux fois : une fois en le fendant, une fois en le brûlant. Il le disait surtout quand c’était mon tour.',
    },
    nordCold: {
        icon: ['ui', 'noFroid'],
        title: 'La nuit de gel',
        text: 'De 21 h à 7 h, hors de portée d’un poêle allumé, plus rien ne pousse : tout dort jusqu’au matin. Un poêle plus loin, plus de bois, ou une variété rustique du labo : c’est à vous de choisir où mettre le feu. Chez nous, on rentrait les géraniums dans la cuisine à la Toussaint, et on leur parlait pour qu’ils tiennent.',
    },
    nordGrove: {
        icon: ['item', 'spruce'],
        title: 'Le verger du Grand Nord',
        text: 'Les arbres du Nord sont rustiques : ils n’ont pas besoin de poêle. La nuit de gel ils dorment à moitié, et l’aurore les réveille. Papi Lucien disait qu’un arbre qui a connu l’hiver ne se plaint plus jamais du vent. Il disait ça en rentrant du bois, les joues rouges, en se plaignant du vent.',
    },
    asie: {
        icon: ['ui', 'asAsie'],
        title: 'Les Terres d’Asie',
        text: 'Aux Terres d’Asie, l’eau descend de terrasse en terrasse. La rangée du haut boit au bassin de source ; posez des rigoles de bambou pour guider l’eau en cascade vers les terrasses du bas : plus elle tombe loin, plus elle oxygène les racines (+10 % par palier). À sec, rien ne meurt : tout pousse au ralenti.',
    },
    asieCanal: {
        icon: ['ui', 'asRigoleOn'],
        title: 'La rigole de bambou',
        text: 'Une rigole posée sur une case libre déverse l’eau sur toute la colonne en dessous et sur ses voisines de gauche et de droite. Avec le double déversoir, elle arrose trois colonnes entières en cascade !',
    },
    asieWheel: {
        icon: ['ui', 'asRoue'],
        title: 'La roue à eau en bambou',
        text: 'Trois fois par jour, lancez les augets de la grande roue en rythme : touchez quand l’aiguille passe au milieu, et l’eau de montagne remplit le bassin de source. Mamie Odette dit qu’on n’a jamais rien inventé de plus apaisant qu’une roue à eau qui tourne droit.',
    },
    asieDry: {
        icon: ['ui', 'asSec'],
        title: 'Le bassin est à sec',
        text: 'Les terrasses attendent l’eau sans jamais mourir. Le ruisseau remplit doucement le bassin ; pour aller plus vite, faites tourner la roue à eau ou agrandissez le bassin de source.',
    },
    asieGrove: {
        icon: ['item', 'yuzu'],
        title: 'Le verger des Terres d’Asie',
        text: 'Yuzus, prunes ume, kumquats, poires nashi, longanes et ginkgos poussent au calme à côté des terrasses, sans rien coûter au bassin. Quand les cerisiers fleurissent (Hanami), tout le verger s’accélère aussi.',
    },
    monsoon: {
        icon: ['ui', 'asMousson'],
        title: 'La mousson',
        text: 'Pendant quatre heures, la pluie d’Asie gonfle le ruisseau (×2,5) et irrigue toutes les terrasses d’un coup. Quelques cases loin d’une rigole peuvent s’envaser : un simple appui les draine. La jonque en mer prend une heure de retard.',
    },
    hanami: {
        icon: ['ui', 'asHanami'],
        title: 'La floraison des cerisiers',
        text: 'Une pluie de pétales roses traverse la vallée ! Pendant une heure, toutes vos terrasses et votre verger d’Asie poussent une fois et demie plus vite.',
    },
    junk: {
        icon: ['ui', 'asJonque'],
        title: 'La jonque de la soie',
        text: 'Trois cerfs sika descendent dix-huit charges au quai : sept heures plus tard, la jonque rentre du grand port d’Orient avec un joli prix pour vos produits d’Asie, et parfois de la badiane étoilée.',
    },
    sika: {
        icon: ['animal', 'sika'],
        title: 'Le cerf sika',
        text: 'Élégant et calme, le cerf sika donne un lait très fin et parfois des bois de velours. Trois cerfs adultes suffisent à acheminer les caisses jusqu’à l’embarcadère de la jonque.',
    },
    silkworm: {
        icon: ['animal', 'silkworm'],
        title: 'Le ver à soie',
        text: 'Au frais dans le pavillon de bambou, le ver à soie tisse un fil d’une finesse rare, et parfois un fil de soie dorée. Il aime l’air humide des rizières : si le bassin est vide, il file deux fois moins vite.',
    },
    flamingo: {
        icon: ['animal', 'flamingo'],
        title: 'Le flamant rose',
        text: 'Il vit à la crique, sur l’île, et perd de longues plumes roses que l’atelier de couture attendait pour le carnaval. De temps en temps, il laisse aussi un gros œuf dans son nid de vase.',
    },
    coconutCrab: {
        icon: ['animal', 'coconutCrab'],
        title: 'Le crabe de cocotier',
        text: 'Il grimpe aux cocotiers et épluche les noix avec ses pinces : vous récupérez la fibre de coco, et parfois du copra, la pulpe séchée. Il vit à la crique, sur l’île.',
    },
    pearlOyster: {
        icon: ['animal', 'pearlOyster'],
        title: 'L’huître perlière',
        text: 'Elle tapisse sa coquille de nacre, et fait parfois une perle de culture. Une huître adulte à la crique vous porte chance au lagon : une plongée sur trois rapporte une perle de plus.',
    },
    silkie: {
        icon: ['animal', 'silkie'],
        title: 'La poule soie',
        text: 'On dirait un petit nuage sur pattes ! La poule soie pond vite des œufs délicats et laisse parfois du duvet de soie au nid. Mamie Odette a voulu en tricoter des chaussons : elle a juré qu’on marchait sur du beurre.',
    },
    mineDeep: {
        icon: ['ui', 'mineDeep'],
        title: 'La mine souterraine',
        text: 'Sous la carrière s’étendent 40 étages répartis en 4 strates ! Creusez les rochers pour trouver l’escalier vers l’étage suivant, déterrer des géodes, des fossiles et des reliques. Tous les 5 étages, l’ascenseur s’ouvre définitivement.',
    },
    geode: {
        icon: ['ui', 'geodeStone'],
        title: 'Les géodes',
        text: 'Une géode ne prend aucune place dans la grange : apportez-la au Musée (Menu › Musée › Géodes) pour que le Professeur Anatole la brise et en sorte une pièce rare ou des gemmes !',
    },
    museum: {
        icon: ['ui', 'museum'],
        title: 'Le Musée de la vallée',
        text: 'Accessible dans le Menu (Collections › Musée), le Musée rassemble 32 pièces uniques en 4 ailes : Paléontologie, Minéralogie, Reliques et Trésors naturels. Compléter les ailes accorde des bonus permanents à toute la ferme !',
    },
    museumWing: {
        icon: ['ui', 'museum'],
        title: 'Les bonus des ailes',
        text: 'Dès 4 pièces données dans une aile (moitié), un bonus permanent s’active pour toute la ferme ; à 8 pièces (aile complète), il double ! Les doublons se revendent directement au Musée.',
    },
    champi: {
        icon: ['ui', 'champi'],
        title: 'La champignonnière',
        text: 'Sous la carrière, au frais et dans la pénombre, un mycélium bien installé donne 3 à 5 volées successives avant de s’épuiser en compost ! Surveillez l’humidité en brumisant la galerie et mariez chaque espèce à son substrat favori pour obtenir une volée supplémentaire.',
    },
    robebook: {
        icon: ['ui', 'cpCarnet'],
        title: 'Le carnet des robes',
        text: 'Une nouvelle robe entre au carnet ! Chaque espèce a 11 couleurs et 8 motifs à trouver. Beaucoup de bêtes en cachent une dans leurs gènes : elle sort quand deux parents porteurs ont un petit. Les plus rares (givrée, étincelante, auréolée…) ne naissent qu’au labo. Une espèce complète rapporte un ruban. Ma tante Lucienne tricotait un carré de laine pour chaque agneau né à la ferme, de la couleur de sa toison. Sa couverture n’a jamais été finie : il manquait toujours le mouton noir.',
    },
    assoc: {
        icon: ['ui', 'cpCarnet'],
        title: 'Les associations au pré',
        text: 'Certaines bêtes s’entendent bien quand elles partagent un pré, d’autres se gênent. Les associations que tu découvres s’inscrivent au carnet de l’élevage, avec leur effet sur la production. Range bien tes bêtes : ça compte autant que bien les nourrir.',
    },
    comice: {
        icon: ['ui', 'ribbon'],
        title: 'Le Comice agricole',
        text: 'Chaque semaine, le Comice ouvre trois catégories tirées parmi tes espèces. Inscris ta plus belle bête dans chacune : la note compte ses gènes, sa beauté, ses cœurs et sa présentation, et le jury de chaque catégorie regarde surtout l’une des quatre. Brosse-la une fois par jour dans le sens du poil pour gagner des points. Résultats le dimanche soir, contre les quatre fermes voisines. Au comice de 1962, ma vache Violette a mangé la cocarde du gagnant pendant la remise des prix. Le jury nous a donné un prix spécial « pour l’appétit ». Il est encore dans le tiroir de la commode.',
    },
    nbeast: {
        icon: ['ui', 'nmEtal'],
        title: 'Les bêtes de choix des voisins',
        text: 'Chaque ferme voisine vend maintenant une bête de choix par jour, avec un gène au-dessus de la moyenne. Mets-la au pré avec les tiennes et allume les naissances : ses petits pourront en hériter. Quand j’étais jeune, on échangeait les coqs entre fermes pour « rafraîchir le sang ». Le coq des Tilleuls est resté chez nous douze ans. Il chantait à quatre heures, comme chez lui : Hortense l’avait bien dressé.',
    },
    reputation: {
        icon: ['ui', 'hEcusson'],
        title: 'Un élevage qui se fait un nom',
        text: 'Ton élevage monte d’un palier : les prix de la foire augmentent, et les acheteurs viendront plus exigeants, mais plus riches. Papi Lucien disait qu’une réputation se gagne en dix ans et se perd en une foire. Il n’a jamais vendu une bête malade, même quand on avait besoin d’argent. Les marchands le savaient, et ils payaient plus cher chez nous.',
    },
    fair: {
        icon: ['ui', 'hEcusson'],
        title: 'La foire aux bestiaux',
        text: 'Des acheteurs passent avec une demande précise : une espèce, combien de bêtes, et parfois un bon gène ou une jolie robe. Va voir dans Marché, Vendre, Bêtes : le jeu coche ce que tes bêtes remplissent. Plus la demande est exigeante, plus elle paie, et chaque vente fait la réputation de ton élevage. Papi Lucien allait à la foire de Lessay tous les ans avec sa plus belle génisse. Il en revenait toujours sans la génisse, mais avec une vache de plus. Je n’ai jamais compris son calcul.',
    },
    births: {
        icon: ['ui', 'heart'],
        title: 'Des petits au pré',
        text: 'Deux bêtes de la même espèce dans un pré peuvent maintenant avoir un petit. Allume les naissances avec le bouton « Naissances », au-dessus du pré : elles sont éteintes tant que tu ne l’as pas décidé. Ma mère disait qu’un veau né au printemps porte bonheur à toute la ferme. On l’appelait du nom de la fleur la plus proche de l’étable : c’est comme ça qu’on a eu trois Pâquerette de suite.',
    },
    pasture: {
        icon: ['ui', 'flowers'],
        title: 'Un pré tout plein',
        text: 'Un pré accueille 20 bêtes. Achète un nouveau pré pour agrandir le troupeau, et déplace tes animaux d’un pré à l’autre depuis leur fiche.',
    },
    machine: {
        icon: ['ui', 'gear'],
        title: 'Ta première machine',
        text: 'Touche « Produire » pour choisir une recette. Une machine enchaîne jusqu’à 4 lots, même différents : remplis-la avant de partir !',
    },
    village: {
        icon: ['ui', 'village'],
        title: 'Le village a besoin de toi',
        text: 'Dans l’onglet Village, volet « Village », les habitants veulent rénover leurs bâtiments. Apporte-leur des produits : chaque chantier terminé débloque une surprise.',
    },
    barn: {
        icon: ['ui', 'barn'],
        title: 'La grange se remplit',
        text: 'Quand elle est pleine, tu ne peux plus rien récolter. Livre des commandes, vends le surplus au marché, ou agrandis-la en touchant le compteur en haut de l’écran.',
    },
    rare: {
        icon: ['item', 'plank'],
        title: 'Un matériau rare !',
        text: 'Planches, clous et pots de peinture servent à agrandir la grange. On en trouve un peu partout : en récoltant, à l’atelier, dans les livraisons…',
    },
    contest: {
        icon: ['ui', 'podium'],
        title: 'Le concours de la semaine',
        text: 'Chaque semaine, les fermes de la région s’affrontent. Tout ce que tu fais rapporte des points : réclame les trois paliers, et vise la première place !',
    },
    fete: {
        icon: ['ui', 'trophy'],
        title: 'C’est la fête !',
        text: 'Chaque saison a sa fête, pendant une vingtaine de minutes. Remplis ses trois objectifs dans l’onglet Village pour remporter un trophée.',
    },
    soil: {
        icon: ['ui', 'soilWet'],
        title: 'Le bon sol',
        text: 'Les parcelles n’ont pas toutes le même sol : humide, sec ou ombragé. Une culture plantée dans le sol qu’elle aime pousse plus vite et donne plus souvent de belles récoltes.',
    },
    train: {
        icon: ['ui', 'trainIcon'],
        title: 'Le train est en gare',
        text: 'Il reste une heure. Charge ses trois wagons : chacun est payé tout de suite, et un train complet rapporte un bonus et un matériau rare.',
    },
    balloon: {
        icon: ['ui', 'balloon'],
        title: 'Une montgolfière !',
        text: 'Les clients de l’auberge passent une grosse commande, très bien payée, avec deux matériaux rares. Elle repart au bout d’une heure.',
    },
    merchant: {
        icon: ['ui', 'merchant'],
        title: 'Le marchand ambulant',
        text: 'Zéphyr vend des matériaux rares, des graines exotiques et des décorations introuvables ailleurs. Il ne reste que deux heures !',
    },
    crow: {
        icon: ['ui', 'crow'],
        title: 'Un corbeau !',
        text: 'Il va picorer une culture : touche-le vite pour le chasser, tu gagneras quelques pièces. Un nichoir protège les parcelles voisines, un épouvantail toute la ferme.',
    },
    stall: {
        icon: ['ui', 'stall'],
        title: 'L’étal de la ferme',
        text: 'Ici, vous fixez le prix. Au prix normal, un client passe en un quart d’heure environ ; moins cher, il vient plus vite. Le grossiste, plus bas, achète tout de suite mais paie bien moins.',
    },
    neighbors: {
        icon: ['ui', 'heart'],
        title: 'Un voisin a besoin de vous',
        text: 'Les voisins du concours ont besoin de vous (onglet Village, volet « Commandes ») : chacun réclame un plat de sa spécialité (deux ou trois quand l’amitié monte, parfois en argent ou en or), paie bien et offre des matériaux rares, puis des cadeaux en devenant votre ami. Chaque lundi, une commande spéciale vous attend.',
    },
    aphids: {
        icon: ['ui', 'pest'],
        title: 'Des pucerons !',
        text: 'Une culture est attaquée et ne pousse plus. Touche-la vite pour chasser les pucerons, sinon elle sera perdue.',
    },
    sick: {
        icon: ['ui', 'sick'],
        title: 'Un animal est malade',
        text: 'Il ne produit plus. Reste appuyé sur lui au pâturage pour ouvrir sa fiche, et appelle le vétérinaire. Sinon, il guérira seul, mais lentement.',
    },
    express: {
        icon: ['ui', 'express'],
        title: 'Un acheteur pressé',
        text: 'Il paie le triple, mais il repart dans dix minutes. Sa commande est en haut du tableau des commandes.',
    },
    house: {
        icon: ['ui', 'house'],
        title: 'Ta maison peut grandir',
        text: 'Touche la maison au-dessus du champ. Chaque agrandissement donne un bonus pour toujours : grange, tableau des commandes, atelier, étal…',
    },
    farmhand: {
        icon: ['villager', 'theo'],
        title: 'Théo, ton commis',
        text: 'Théo s’occupe des premières parcelles du champ (encadrées) : il récolte, replante la même culture et arrose, même quand tu n’es pas là. Forme-le depuis la maison pour qu’il en fasse plus.',
    },
    mastery: {
        icon: ['ui', 'medalB'],
        title: 'Première maîtrise !',
        text: 'Plus tu produis un même produit, plus tu le maîtrises : bronze, argent puis or. Chaque étoile augmente son prix. Retrouve la barre de progression dans la fiche de chaque produit, dans le Livre de la ferme.',
    },
    hamlet: {
        icon: ['villager', 'jules'],
        title: 'Le hameau oublié',
        text: 'De l’autre côté de la rivière, Jules et Inès t’attendent. Dans l’onglet Village, passe sur la carte « Le hameau » pour voir leurs chantiers.',
    },
    league: {
        icon: ['ui', 'podium'],
        title: 'Les ligues du concours',
        text: 'Gagne le concours pour monter de ligue : bronze, argent, or, puis diamant. Les rivales y sont plus fortes, mais les récompenses bien plus grosses. Le dernier redescend.',
    },
    storm: {
        icon: ['ui', 'w_storm'],
        title: 'Gare à l’orage',
        text: 'Pendant l’orage, tout pousse plus vite, mais la foudre peut brûler une culture. Un paratonnerre, posé n’importe où dans le champ, protège tout le champ.',
    },
    album: {
        icon: ['ui', 'camera'],
        title: 'Ton premier souvenir',
        text: 'À chaque grand moment, une photo rejoint l’album du Livre de la ferme (onglet Album). Tu peux la regarder et la partager.',
    },
    rareEvent: {
        icon: ['ui', 'fair'],
        title: 'Un événement rare !',
        text: 'De temps en temps, quelque chose d’exceptionnel se passe au village ou à la ferme. Ça ne dure pas : regardez le volet Village.',
    },
    story: {
        icon: ['ui', 'scroll'],
        title: 'Une histoire commence',
        text: 'À 5 cœurs, un villageois vous confie son histoire en trois étapes. Retrouvez-la sous sa fiche, dans le volet Village.',
    },
    contract: {
        icon: ['ui', 'calendar'],
        title: 'Un contrat de saison',
        text: 'Un client veut une grosse quantité d’un produit avant la fin de la saison (au moins une heure). Apportez-le petit à petit depuis le volet Village.',
    },
    seaNet: {
        icon: ['ui', 'net'],
        title: 'La pêche en mer',
        text: 'Posez le filet dans le volet Pêche, revenez 20 minutes plus tard et relevez-le : sardines, maquereaux, crevettes, bars… et parfois un homard !',
    },
    boat: {
        icon: ['ui', 'boat'],
        title: 'Le bateau de livraison',
        text: 'Le cargo vient chercher de très grosses commandes. Il paie mieux que tout le reste, mais il ne reste que deux heures.',
    },
    trans: {
        icon: ['ui', 'mountain'],
        title: 'La transhumance',
        text: 'Envoyez des vaches, chèvres, moutons ou bufflonnes à l’alpage. Ils reviennent avec du lait d’alpage et produisent ensuite 20 % plus vite.',
    },
    farmSeason: {
        icon: ['ui', 'trophy'],
        title: 'Les saisons de la ferme',
        text: 'Toutes les 4 semaines, un nouveau thème (douze en tout, pour une année). Chaque produit du thème rapporte des points : 5 paliers, et une décoration unique au bout. Les grands défis du thème comptent double pour la Coupe.',
    },
    cave: {
        icon: ['ui', 'cave'],
        title: 'La cave',
        text: 'Une cave s’ouvre dans l’Atelier ! Mettez-y vos fromages et votre cidre : plus ils vieillissent, plus ils valent cher… mais gare, ils peuvent tourner ou se perdre.',
    },
    caveStep: {
        icon: ['ui', 'turn'],
        title: 'Une étape de passée',
        text: 'Un lot a passé une étape. Sortez-le quand vous voulez : plus il est vieux, plus il vaut cher, et plus le prochain pas est risqué.',
    },
    auction: {
        icon: ['ui', 'gavel'],
        title: 'La salle des ventes',
        text: 'Déposez vos plus beaux lots à la prochaine vente. Les enchères montent en direct, et rien n’est vendu sous votre prix de réserve.',
    },
    champagne: {
        icon: ['item', 'champagne'],
        title: 'Le champagne',
        text: 'Remuez vos bouteilles à chaque étape. Une bouteille oubliée sur son pupitre peut sauter !',
    },
    holiday: {
        icon: ['ui', 'jackLantern'],
        title: 'Une fête aux vraies dates',
        text: 'C’est la fête ! Une recette spéciale est ouverte à l’atelier, et le village attend un panier (volet Village) contre une décoration unique.',
    },
    plans: {
        icon: ['ui', 'plan'],
        title: 'Les plans du champ',
        text: 'Plantez votre disposition, puis enregistrez-la dans un plan (bouton Plans, en haut du champ). Plus tard, « Replanter » sème tout au même endroit sur les parcelles vides et labourées. Les graines se paient comme d’habitude, plus une main-d’œuvre de 50 pièces par replantage (10 de plus tous les 5 niveaux après le 28), et rien n’est remplacé. Chaque niveau de l’amélioration ajoute des emplacements : 1, 3, puis 6.',
    },
    seeder: {
        icon: ['ui', 'seeder'],
        title: 'Le semoir',
        text: 'Plantez une graine : le semoir sème toute la rangée, sur les parcelles labourées et vides.',
    },
    team: {
        icon: ['villager', 'lina'],
        title: 'L’Équipe du Domaine',
        text: 'Retrouve toute ton équipe au même endroit dans Maison › Équipe : Théo (champs & serre), Lina (animaux), Henri (stocks d’atelier) et Milo (nasses, verger & forêt), avec un bouton global pour tout mettre en pause ou réactiver en un clic.',
    },
};
