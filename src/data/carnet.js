import { CARNET_104 } from './ajouts/emballerie.js';
import { CARNET_100 } from './ajouts/dernieres.js';
import { CARNET_152 } from './ajouts/pack152.js';
import { CHAMPI_STORIES } from './champi.js';
import { FISH_CARNET_187 } from './ajouts/peche-moderne.js';
// Le carnet de Mamie Odette (1.2) : une anecdote par recette, débloquée à la maîtrise bronze de la recette.
// Mamie Odette parle à son petit-enfant, le joueur. Ton grand-père, c'est Papi Lucien.

export const CARNET = {
    // ---------------- le moulin ----------------
    ration: 'Ton arrière-grand-père gardait un seau de maïs concassé et de betterave pour les bêtes de foire. Il disait qu’une vache bien nourrie se voit de loin, et il avait raison : la sienne gagnait toujours le prix du plus beau poitrail.',
    feed: 'Les poules de ma mère avaient droit à la meilleure farine. Elle disait qu’une poule contente pond le dimanche. Je n’ai jamais su si c’était vrai, mais on avait des œufs le dimanche.',
    flour: 'Le meunier d’avant s’appelait Firmin. Il avait de la farine jusque dans les sourcils, même à la messe. Les enfants l’appelaient « le fantôme du moulin ».',
    sugar: 'Pendant la guerre, ma grand-mère gardait le sucre sous clé. La clé, elle la portait autour du cou. Je n’ai goûté un vrai morceau de sucre qu’à huit ans.',
    cornmeal: 'Ton grand-père faisait de la polenta les soirs de pluie. Il la coupait avec un fil, comme en Italie. Il n’était jamais allé en Italie.',
    starch: 'La fécule, c’est le secret de mes sauces qui ne font jamais de grumeaux. Ne le répète pas à Gaston, il croit que c’est de la magie.',

    // ---------------- le four à pain ----------------
    bread: 'Le premier pain que j’ai fait était si dur que ton grand-père l’a utilisé pour caler la porte de la grange. Il y est resté tout l’hiver.',
    baguette:
        'Le samedi, Papi Lucien partait chercher la baguette et revenait avec le quignon mangé. Il disait que c’était la boulangère. Personne ne l’a jamais cru.',
    cookies: 'Je cachais les biscuits dans la boîte à boutons. Ton père l’a découvert à six ans. Depuis, il ne recoud plus jamais ses boutons lui-même.',
    cherryPie:
        'Les cerises du vieux cerisier sont les meilleures, même si les merles en mangent la moitié. On leur laisse : ils chantent pour nous en échange.',
    croissant:
        'Feuilleter la pâte prend toute une matinée. Ton grand-père appelait ça « mes heures de silence ». Moi, j’appelais ça « mes heures sans lui dans la cuisine ».',
    quiche: 'Une quiche, c’est l’endroit où les légumes oubliés au fond du panier retrouvent une deuxième chance. Comme les gens, au fond.',
    brioche:
        'Pour la fête du village, on faisait une brioche si grande qu’il fallait deux hommes pour la porter. L’année où Marcel l’a fait tomber, on en parle encore.',
    strawberryCake:
        'Le fraisier, c’était le gâteau de nos fiançailles. Papi Lucien en a mangé trois parts avant de faire sa demande. Il disait qu’il lui fallait du courage.',
    pizza: 'Un été, des cousins d’Italie nous ont appris la pizza. Ton grand-père a voulu y mettre du fromage de chèvre et des noix. Les cousins ne sont jamais revenus.',
    peachTart: 'Les pêches de vigne, on les cueillait au petit matin, encore fraîches de la nuit. Tu sens ce parfum ? C’est l’été tout entier dans une tarte.',
    spongeCake:
        'Le gâteau de Savoie doit être si léger qu’il pourrait s’envoler. Le mien s’est envolé une fois : j’avais oublié la fenêtre ouverte et le chat a fait le reste.',
    blueberryPie: 'Les myrtilles se cueillent à genoux, la bouche bleue. On revenait de la montagne avec plus de myrtilles dans le ventre que dans le panier.',
    muffins: 'Ta tante a rapporté cette recette d’Angleterre. Je l’ai un peu changée. Beaucoup changée, même. Bon, ce ne sont plus vraiment des muffins.',
    focaccia:
        'Il faut enfoncer les doigts dans la pâte, bien profond, comme dans le sable mouillé. C’est la recette préférée des enfants : ils ont le droit de faire des trous.',
    garlicBread: 'Le pain à l’ail éloigne les vampires, les rhumes et les amoureux. Ton grand-père en mangeait avant chaque bal. Je l’ai épousé quand même.',
    easterCake: 'À Pâques, on cachait les œufs et le gâteau. Les enfants trouvaient toujours les œufs. Le gâteau, c’est le chien qui le trouvait.',
    pumpkinPie:
        'La tarte à la citrouille vient d’Amérique, d’après Lucie. Moi je dis qu’elle vient de notre potager, puisque c’est là qu’on cueille la citrouille.',
    vanillaFlan:
        'Une gousse de vanille, ça coûtait une fortune quand j’étais petite. On la rinçait et on la réutilisait trois fois. Le troisième flan sentait surtout l’espoir.',
    buche: 'La bûche de Noël, je la décore avec des champignons en meringue. Ton cousin a cru que c’étaient des vrais et n’en a pas mangé pendant dix ans.',

    // ---------------- la cuisine ----------------
    sauce: 'La sauce tomate doit mijoter longtemps, et il faut la goûter souvent. C’est pour ça que la cuisinière n’a jamais faim à table.',
    cornbread: 'Le pain de maïs est jaune comme un soleil d’hiver. Quand il fait gris dehors, j’en fais un : ça éclaire la cuisine.',
    pie: 'Ma première tarte aux pommes, je l’ai ratée. Ton grand-père l’a mangée quand même et a dit qu’elle était « croustillante ». Elle était brûlée.',
    jam: 'Le jour des confitures, toute la maison sentait le sucre chaud. Les guêpes venaient de trois villages pour nous rendre visite.',
    soup: 'La soupe de citrouille, c’est la soupe des soirs de brouillard. Une louche, une couverture, et on écoute la pluie sur le toit.',
    salad: 'Une salade du jardin se cueille cinq minutes avant le repas, pas une de plus. Après, elle se met à bouder.',
    ratatouille: 'Chaque légume cuit à part, puis on les marie à la fin. Comme une famille : chacun son caractère, et tout le monde à la même table.',
    gingerbread: 'Le pain d’épices de ma mère avait un secret. Elle l’a emporté avec elle. Je cherche encore. Je crois que c’était un peu d’orange.',
    yogurt: 'Le yaourt au miel, c’est le goûter de ceux qui ont été sages. Ou de ceux qui l’ont été presque. Je ne suis pas très sévère.',
    gratin: 'Pas de fromage dans le gratin dauphinois ! Ton grand-père en mettait en cachette. Nous nous sommes disputés à ce sujet pendant cinquante ans.',
    omelette: 'On casse les œufs d’une main, sans regarder. Il m’a fallu deux cents œufs pour y arriver. Les poules me regardaient de travers.',
    peasCarrots: 'Écosser les petits pois sur le banc, l’après-midi, en racontant des histoires. Le meilleur moment de l’été, et pourtant on travaillait.',
    grilledFish:
        'Tonton Marcel jure que ses poissons sont toujours plus gros quand il les raconte que quand il les rapporte. Grillés, ils rétrécissent encore.',
    mash: 'La purée maison se fait avec un presse-purée et de la patience. Le beurre, c’est pour la patience. On en met beaucoup.',
    crepes: 'À la Chandeleur, on fait sauter la première crêpe en tenant une pièce dans la main. Ton grand-père en a collé une au plafond. Elle y est restée trois jours.',
    potee: 'La potée mijote toute la matinée. À midi, toute la ferme sait ce qu’on mange, même les vaches qui passent la tête par la fenêtre.',
    fruitSalad: 'Une salade de fruits, c’est l’excuse parfaite pour goûter chaque fruit en coupant. Il en reste toujours moins que prévu dans le saladier.',
    garlicSoup: 'La soupe à l’ail guérit tout, d’après mon père. Sauf la solitude : avec l’haleine qu’elle donne, personne ne s’approche.',
    risotto: 'Le risotto, il faut le tourner sans arrêt et ne jamais le quitter des yeux. C’est un plat jaloux.',
    ricePudding: 'Le riz au lait de mon enfance avait une peau sur le dessus. Mon frère et moi nous la disputions. C’était la meilleure partie.',
    sushi: 'Lucie m’a appris les sushis. J’ai fini par réussir à les rouler. Ton grand-père, lui, les a mangés avec une fourchette, et il était content.',
    stirTofu: 'Le tofu, au début, je ne savais pas quoi en faire. Maintenant je sais : il prend le goût de tout ce qu’on lui donne. Un vrai caméléon.',
    tian: 'Le tian, c’est une rosace de légumes. Les jours de patience, je fais des spirales parfaites. Les autres jours, des spirales… artistiques.',
    caprese: 'Tomate, mozzarella, basilic : trois couleurs, trois ingrédients, zéro cuisson. Le plat préféré des cuisinières fatiguées.',
    bouillabaisse: 'Marcel prétend qu’une vraie bouillabaisse demande sept poissons. Il n’en attrape jamais que cinq, alors il en invente deux.',
    lobsterDish: 'Un homard, ça se mérite. La première fois, il m’a pincé le doigt. Depuis, je le regarde droit dans les yeux, et c’est moi qui gagne.',
    grilledMackerel: 'Le maquereau grillé se mange sur le port, avec les doigts, en regardant les bateaux rentrer. Il a meilleur goût là-bas qu’ailleurs.',
    raclette: 'La raclette, c’est le plat où chacun s’occupe de son fromage. On parle moins, on mange plus, et personne ne se plaint de la cuisine.',
    fondue: 'Celui qui perd son pain dans la fondue fait la vaisselle. Ton grand-père perdait le sien exprès : il aimait faire la vaisselle à côté de moi.',
    tartiflette: 'La tartiflette, c’est un plat de montagne pour des appétits de montagne. Après, on fait une sieste de montagne.',
    mushroomOmelette:
        'Les champignons, je les cueille à l’aube dans le sous-bois. Je ne dis jamais où. Même toi, mon petit, tu ne le sauras qu’à mes cent ans.',
    mushroomRisotto: 'Le risotto aux champignons sent la forêt d’automne. Ferme les yeux en le mangeant : tu entendras presque les feuilles craquer.',
    giantOmelette:
        'L’omelette géante de la fête de Pâques demandait cent œufs. Il fallait la retourner à quatre. Une année, elle est tombée dans l’herbe. On l’a mangée quand même.',
    bananasFlambe: 'Tiago m’a montré les bananes flambées. J’ai mis trop de flamme. Le rideau s’en souvient encore, et moi aussi.',
    coconutRice: 'Le riz au lait de coco, c’est mon riz au lait de toujours, parti en voyage sur l’île. Il est revenu bronzé.',
    coconutCurry: 'Maëva m’a appris le curry au coco. Elle compte les épices sur ses doigts, comme une comptine. Je chante la comptine en cuisinant.',
    sweetPotatoMash:
        'La patate douce a le goût d’une pomme de terre qui aurait pris des vacances au soleil. Je l’écrase avec un peu de beurre salé, pour la ramener chez nous.',
    cassavaCakes: 'Sur l’île, les galettes de manioc se partagent au bord de l’eau. Ici, on les partage au bord de la cheminée. Ça marche aussi.',
    guacamole: 'Un avocat bien mûr cède sous le pouce, sans être mou. Comme ton grand-père quand je lui demandais de danser.',
    exoticSalad: 'Mangue, ananas, citron vert : une salade qui sent les vacances. Je la mange en hiver, en fermant les volets et en imaginant la mer.',
    accras: 'Les accras de Maëva sont plus légers que les miens. Elle dit que c’est parce qu’elle les fait en riant. J’essaie de rire, ils restent lourds.',

    // ---------------- le fumoir ----------------
    smokedTrout: 'Le fumoir de Marcel sent la truite à trois champs à la ronde. Les chats du village y font la queue comme à la boulangerie.',
    fishSoup: 'La soupe de poisson se sert avec des croûtons, de l’ail et de la rouille. Et beaucoup de serviettes, surtout pour ton grand-père.',
    fishFritters: 'Les beignets de poisson, c’est le seul moyen de faire manger du poisson à ton cousin. Il croit encore que ce sont des beignets de pomme.',
    smokedEel:
        'L’anguille fumée, c’est un goût d’autrefois. Marcel dit que c’est un poisson qui se croit serpent. Moi je dis que c’est un régal qui se croit timide.',
    carpStew: 'La matelote de carpe se faisait au vin, le dimanche, quand le curé venait manger. Il revenait souvent, le curé.',
    pikeTerrine: 'Le brochet a plein d’arêtes et un mauvais caractère. En terrine, il devient doux comme un agneau. Il faut savoir parler aux poissons.',

    // ---------------- le pressoir ----------------
    juice: 'Le jus de pomme du pressoir se boit tout de suite, encore trouble. Le lendemain, il est déjà une autre boisson. Il ne faut pas le faire attendre.',
    carrotJuice: 'Le jus de carotte, paraît-il, fait voir dans le noir. Ton grand-père en buvait pour retrouver ses lunettes. Ça n’a jamais marché.',
    cider: 'Le cidre, c’est l’affaire des grands. Les enfants, eux, avaient droit au jus et au droit de tourner la manivelle du pressoir. Ils préféraient la manivelle.',
    orangeJuice:
        'Les oranges ne poussaient pas chez nous quand j’étais petite. Une orange à Noël, c’était un trésor. J’en garde toujours une dans ma poche, au cas où.',
    watermelonJuice:
        'Le jus de pastèque, c’est de l’été qu’on peut boire. Il faut juste enlever les pépins. Ou les cracher le plus loin possible : c’est plus drôle.',
    peachNectar: 'Le nectar de pêche se fait avec les pêches trop mûres, celles qui ont trop attendu le soleil. Rien ne se perd dans une ferme.',
    grapeJuice:
        'Pendant les vendanges, Margaux donne du jus de raisin aux enfants pour qu’ils ne mangent pas tout le raisin. Ils boivent le jus et mangent le raisin.',
    blueberryJuice: 'Le jus de myrtille tache tout : les doigts, les dents, les nappes. Je mets une vieille nappe. Ma vieille nappe est entièrement bleue.',
    summerPunch: 'Le punch de l’été se prépare pour la fête, dans le grand saladier en verre. On y met des fruits, des glaçons et beaucoup de bonne humeur.',
    genepiLiqueur:
        'Le génépi se cueille tout là-haut, entre les cailloux. Bruno dit que c’est la plante qui a le plus de courage de la montagne. C’est une boisson pour les grands.',
    pommeau: 'Le pommeau vieillit dans le fût pendant des années, comme moi dans ma cuisine. Nous devenons tous les deux meilleurs, paraît-il.',

    // ---------------- le métier à tisser ----------------
    cloth: 'Mon premier tissu était troué de partout. Je l’ai appelé « dentelle » et je l’ai offert à ma mère. Elle l’a mis sur la table pendant trente ans.',
    angoraYarn: 'Le fil angora est si doux qu’on dirait un nuage apprivoisé. Les lapins, eux, n’ont pas l’air de savoir qu’ils portent des nuages.',
    down: 'Le duvet vole partout quand on le travaille. Les jours de duvet, toute la cuisine ressemble à une boule à neige.',
    cottonFabric: 'La toile de coton est solide et simple. Comme ton grand-père. Je lui faisais toutes ses chemises dedans, et il les usait toutes aux coudes.',
    alpacaYarn: 'L’alpaga a l’air de se moquer de tout le monde. Mais sa laine est si chaude qu’on lui pardonne ses airs.',
    linen: 'Le lin, on le cultivait autrefois pour les draps du trousseau. Mes draps de mariage sont encore dans l’armoire. Ils sont plus solides que moi.',
    coconutRope: 'Tiago tresse la corde de coco en chantant. Il dit qu’une corde tressée sans chanter casse au premier orage. Je chante maintenant aussi.',

    // ---------------- l'atelier de couture ----------------
    strawHat: 'Le chapeau de paille de ton grand-père est accroché derrière la porte. Je ne l’ai jamais rangé. Il protège encore le soleil de l’entrée.',
    sweater: 'J’ai tricoté un pull à ton grand-père pour chaque hiver. Le premier avait une manche plus longue que l’autre. C’était son préféré.',
    tshirt: 'Ton cousin a dessiné une vache sur son t-shirt. Tout le monde a cru que c’était un chien. Il dit que c’est de l’art moderne.',
    scarf: 'Une écharpe angora, c’est un câlin qu’on peut porter toute la journée. J’en tricote une à chaque personne que j’aime. J’en ai tricoté beaucoup.',
    pillow: 'Les coussins de plumes, il faut les secouer chaque matin. Ton grand-père appelait ça « réveiller les oies ».',
    quilt: 'Ma couette est faite de morceaux de toutes les robes de ma vie. Chaque carré est un souvenir. Je dors dans mes souvenirs, et je dors bien.',
    colorSweater: 'Le pull coloré, c’est le pull des jours gris. On ne peut pas être triste dans un pull orange, rouge et bleu. C’est impossible, j’ai essayé.',
    woolHat: 'Le bonnet de laine doit tomber un peu sur les oreilles. Sinon, à quoi bon ? Les oreilles froides sont les plus malheureuses du corps.',
    alpacaScarf: 'Une écharpe en alpaga, c’est la chose la plus chaude qui existe après une grand-mère. Et elle ne pose pas de questions sur tes notes.',
    featherFan: 'L’éventail de plumes de paon, c’était la fierté de ma tante. Elle s’éventait même en hiver, pour qu’on le remarque.',
    linenShirt: 'La chemise de lin se froisse rien qu’en la regardant. Ton grand-père disait que c’était la preuve qu’elle était vivante.',

    // ---------------- la laiterie ----------------
    butter: 'Baratter le beurre, c’était la corvée des enfants. On chantait pour aller plus vite. Le beurre ne prenait pas plus vite, mais on chantait mieux.',
    cream: 'La crème fraîche se met partout, sauf dans le café de ton grand-père. Lui, il la mettait partout, surtout dans le café.',
    cheese: 'Mon premier fromage était si dur qu’on aurait pu jouer aux boules avec. Ton grand-père l’a fait, d’ailleurs. Il a gagné la partie.',
    goatCheese: 'Les chèvres sont têtues, gourmandes et coquines. Leur fromage, lui, est doux et sage. On se demande d’où il tient ça.',
    soyMilk: 'Le lait de soja, c’est Lucie qui m’en a parlé. Les vaches ont eu l’air vexées. Je les ai rassurées : rien ne remplace leur lait.',
    tofu: 'Le tofu, c’est le fromage des haricots. Quand j’ai dit ça à Maître Anselme, il a failli s’étouffer.',
    mozzarella: 'La mozzarella se file à la main dans l’eau chaude. On ressort les mains toutes douces. C’est mon soin de beauté.',
    camembert: 'Le camembert doit couler juste assez. Trop peu, il est vexé ; trop, il s’enfuit de l’assiette.',
    bleu: 'Le bleu des Coteaux a des veines comme une carte de rivières. Maître Anselme dit qu’on peut y lire l’avenir. Moi, j’y lis surtout le déjeuner.',

    // ---------------- la confiserie ----------------
    caramel: 'Le caramel, il faut le surveiller comme le lait sur le feu, mais en pire. Une seconde de trop et c’est du charbon sucré.',
    fruitCandy: 'Les bonbons aux fruits, je les mettais dans un bocal tout en haut du buffet. Les enfants ont appris à grimper très tôt.',
    nougat: 'Le nougat colle aux dents comme un bon souvenir colle au cœur. Ton grand-père y a laissé une dent, un Noël. Il a ri quand même.',
    marshmallow: 'Les guimauves se grillent au bout d’un bâton, au-dessus du feu de camp. Les miennes prennent toujours feu. Je les aime comme ça.',
    candyApple: 'La pomme d’amour de la fête foraine, on la croque et on se casse presque les dents. C’est le prix de l’amour, mon petit.',
    fruitPaste: 'Les pâtes de fruits demandent une heure de cuisson et dix secondes pour disparaître. C’est une recette injuste, mais délicieuse.',
    yuleLog: 'La bûche en confiserie, je la fais avec les enfants. Ils mettent plus de sucre dessus que dans leur bouche. Enfin, presque.',
    witchCandy: 'Les bonbons de la sorcière, pour Halloween, sont verts et violets. Personne n’ose les goûter le premier. Ils sont pourtant à la pomme.',
    sugarEggs: 'Les œufs en sucre de Pâques se cachent dans l’herbe. Il faut les retrouver avant les fourmis. Les fourmis gagnent souvent.',
    coconutRocks: 'Les rochers coco, c’est Maëva qui m’en a donné l’idée. Ils sont plus doux que les rochers de la plage, et on peut les manger.',
    guavaPaste: 'La pâte de goyave se coupe en petits cubes et se mange avec du fromage, sur l’île. J’étais sceptique. J’avais tort.',

    // ---------------- le glacier ----------------
    strawberryIce: 'La glace à la fraise se mange avant qu’elle fonde, ce qui n’est jamais un problème avec les enfants.',
    honeyIce: 'La glace au miel, c’est le dessert des abeilles en vacances. Elles viennent toujours la regarder fondre au bord de l’assiette.',
    melonSorbet: 'Le sorbet pastèque, c’est le dessert le plus frais de l’été. On le mange à l’ombre du tilleul, en ne bougeant presque pas.',
    peachSorbet: 'Le sorbet à la pêche a la couleur d’un coucher de soleil. Je le mange au coucher du soleil, pour comparer.',
    sundae: 'Une coupe glacée, c’est une glace qui a mis ses habits du dimanche : chantilly, coulis, et la cerise sur le dessus.',
    blueberryIce: 'La glace à la myrtille rend la langue toute bleue. Les enfants font des concours de langue bleue. Je participe. Je gagne.',
    vanillaIce: 'La glace à la vanille, on dit que c’est la plus simple. C’est faux : c’est la plus difficile, parce qu’on ne peut rien cacher derrière.',
    mangoSorbet: 'Le sorbet à la mangue vient de l’île. Il fond plus vite que les autres, comme s’il voulait rentrer chez lui.',
    coconutIce: 'La glace coco a le goût de la plage, du sable chaud et des vacances. Même en janvier, au coin du feu.',
    passionSorbet: 'Le fruit de la passion porte bien son nom : acide, sucré, et un peu déroutant. Un peu comme une histoire d’amour.',

    // ---------------- la savonnerie ----------------
    candle: 'Les bougies en cire d’abeille sentent le miel quand elles brûlent. Les soirs de coupure d’électricité, toute la maison sentait le goûter.',
    lavenderSoap: 'Le savon à la lavande, je le mets dans l’armoire à linge. Les draps sentent l’été même en plein hiver. Les mites détestent ça.',
    goatSoap: 'Le savon au lait de chèvre est si doux que les chèvres devraient être jalouses. Mais elles ne se lavent jamais, alors elles s’en fichent.',
    perfume: 'Mon eau de lavande, je la fais depuis toujours. Ton grand-père disait qu’il me retrouverait les yeux fermés, rien qu’à l’odeur.',
    lavenderBag: 'Les sachets de lavande se glissent sous l’oreiller pour faire de beaux rêves. Je rêve souvent de champs violets.',
    scentedCandle:
        'Une bougie parfumée, c’est un bouquet qu’on allume. Rose en fait des merveilleuses. Les miennes sentent un peu la cuisine. C’est mon style.',
    waxBalm: 'Le baume à la cire guérit les mains abîmées par le travail. Toutes les mains de la ferme en ont un pot dans la poche.',
    oliveSoap: 'Le savon à l’huile d’olive vient du sud, comme les cigales. Quand je me lave les mains avec, j’entends presque chanter.',
    donkeySoap: 'Le savon au lait d’ânesse, c’était le secret de beauté d’une reine, d’après Rose. Notre ânesse est bien plus modeste que ça.',
    donkeyCream:
        'La crème au lait d’ânesse adoucit tout, même les mauvaises humeurs. J’en mets un peu sur les joues de ton grand-oncle. Ça ne marche pas sur lui.',
    coconutSoap: 'Le savon au coco sent les îles. Je me lave les mains avec et je ferme les yeux : me voilà en vacances, pour trente secondes.',

    // ---------------- la scierie ----------------
    plank: 'Ton grand-père a construit la grange planche après planche, pendant trois étés. Il disait qu’une planche bien sciée chante quand on la pose.',
    beam: 'La grosse poutre de la grange porte la date de notre mariage, gravée au couteau. Elle tient encore le toit. Comme nous, autrefois.',
    crate: 'Les caisses en bois servent à tout : à ranger les pommes, à s’asseoir, à monter atteindre le haut du buffet. Les enfants l’ont compris très vite.',

    // ---------------- la forge ----------------
    nail: 'Jules dit qu’un clou bien forgé tient cent ans. Il y a des clous de son arrière-grand-père dans le vieux portail. Le portail, lui, tombe en morceaux.',
    tools: 'Les outils de ton grand-père sont rangés dans l’ordre, au-dessus de l’établi. Chaque outil a son ombre peinte sur le mur, pour savoir où le ranger.',
    horseshoe:
        'Un fer à cheval cloué au-dessus de la porte porte bonheur, pointes vers le haut pour garder la chance. Le nôtre est à l’envers. Ça explique peut-être des choses.',
    brush: 'Le pinceau, je m’en sers pour peindre les volets tous les dix ans. Cette année, je les ai peints en bleu. Ton grand-père aurait dit « en vert ».',
    forgeLantern: 'Jules a forgé une lanterne pour chaque maison du hameau. Le soir, on dirait des lucioles qui ont décidé de rester.',
    weathervane: 'La girouette du toit est un coq qui tourne avec le vent. Quand il regarde vers la montagne, il va pleuvoir. Il ne se trompe presque jamais.',

    // ---------------- l'huilerie ----------------
    sunflowerOil: 'Les tournesols suivent le soleil toute la journée. Leur huile garde un peu de cette lumière. Je trouve qu’elle rend les frites plus gaies.',
    roastedSeeds: 'Les graines grillées se mangent en les décortiquant une par une, en papotant sur le banc. On en mange peu, mais on parle beaucoup.',
    soyOil: 'L’huile de soja, c’est l’huile discrète, qui ne prend pas toute la place. Il en faut aussi, des gens discrets.',
    oliveOil: 'L’huile d’olive d’une première pression pique un peu la gorge. C’est comme ça qu’on reconnaît la bonne, d’après les gens du sud.',
    coconutOil: 'L’huile de coco devient solide quand il fait froid. Chez nous, elle passe l’hiver en bloc et l’été en flaque.',

    // ---------------- la poterie ----------------
    flowerPot: 'Mes pots de fleurs ne sont jamais droits. Rose dit qu’ils ont « du caractère ». Les géraniums, eux, ne disent rien.',
    clayBowl: 'Le bol en terre de mon petit-déjeuner est fêlé depuis quarante ans. Il tient avec de la colle et de l’amour. Je ne le changerai jamais.',
    vase: 'Inès m’a appris à tourner un vase. Mon premier ressemblait à une poire fatiguée. Je l’ai gardé : il fait un très bon pot à crayons.',
    paintedVase: 'Sur le vase peint, j’ai dessiné la ferme. Les vaches ressemblent à des nuages et les nuages à des vaches. C’est assez joli, en fait.',
    honeyPot: 'Le pot à miel a toujours une goutte sur le côté qui colle les doigts. Depuis cent ans, aucune grand-mère n’a réussi à l’éviter.',
    teaSet: 'Le service à thé ne sort que pour les grandes occasions. Ou quand Rose vient, ce qui est la même chose.',

    // ---------------- l'atelier de pâtes ----------------
    pasta: 'Les pâtes fraîches sèchent sur le dossier des chaises, comme du linge. Les jours de pâtes, on mange debout.',
    lasagna: 'Les lasagnes se font en étages, comme une maison. Le dernier étage, c’est le fromage gratiné, et c’est le grenier que tout le monde veut.',
    ravioli: 'Fermer les raviolis avec une fourchette, c’était le travail des enfants. Certains raviolis ont plus de trous de fourchette que de farce.',
    garlicPasta: 'Les pâtes à l’ail se mangent entre amoureux, pour que personne n’ait à se plaindre de l’autre.',

    // ---------------- la teinturerie ----------------
    redDye: 'La teinture rouge vient de la garance, une plante toute simple. Mes mains sont restées roses une semaine. Ton grand-père m’appelait « ma rose ».',
    yellowDye: 'Le jaune, on l’obtient avec des fleurs des champs. On peut teindre un pull avec un pré entier. Les abeilles ne sont pas d’accord.',
    dyedWool: 'La laine teinte sèche sur le fil, rouge, jaune et bleue. De loin, on dirait des drapeaux pour une fête qui n’a pas encore commencé.',
    blueDye:
        'Le bleu est la couleur la plus difficile. Il faut plonger la laine plusieurs fois, et à chaque fois elle sort verte avant de devenir bleue. C’est de la magie.',

    // ---------------- la joaillerie ----------------
    goldLocket:
        'Dans mon médaillon doré, il y a une photo de ton grand-père à vingt ans. Il avait des oreilles décollées et un sourire immense. Il les a gardés toute sa vie.',
    amethystRing:
        'L’améthyste, on la trouve dans la mine, cachée dans les pierres grises. Comme les gens : il faut parfois casser la coquille pour voir ce qu’ils ont de beau.',
    fossilBrooch: 'Cette broche a un coquillage vieux de millions d’années. Il était là bien avant nous et il sera là bien après. Ça rend humble, une broche.',

    // ---------------- le salon de thé ----------------
    greenTea: 'Le thé vert ne doit pas bouillir, sinon il devient amer et fâché. Il faut lui parler doucement et le laisser infuser tranquille.',
    lavenderTea:
        'La tisane à la lavande, c’est pour les soirs où le sommeil se fait attendre. Une tasse, une histoire, et on ne voit plus la fin de l’histoire.',
    icedTea: 'Le thé glacé à la pêche, je le prépare le matin et je le cache au frais. À midi, il a disparu. Je soupçonne fortement les voisins.',
    milkTea: 'Le thé au lait, c’est le thé des Anglais et des grands-mères. Je suis un peu des deux, à force.',
    gingerTea: 'Le thé au gingembre réchauffe de l’intérieur, comme un feu de cheminée qu’on aurait avalé. Parfait pour les rhumes et les cœurs froids.',

    // ---------------- la sucrerie ----------------
    brownSugar: 'La cassonade a le goût du caramel avant même d’être cuite. Je la saupoudre sur les crêpes, et les crêpes me remercient.',
    caneSyrup: 'Le sirop de canne coule lentement, comme un dimanche après-midi. On a le temps de faire un vœu avant qu’il touche le fond du verre.',
    cottonCandy: 'La barbe à papa colle aux joues, aux cheveux et aux souvenirs de fête foraine. On ne peut pas la manger proprement. C’est fait exprès.',
    pralines:
        'Les pralines roses se mettent dans la brioche, pour qu’elle saigne de sucre quand on la coupe. Les gens de Lyon disent que c’est leur idée. Je les laisse dire.',

    // ---------------- la conserverie ----------------
    cannedSardines:
        'Les sardines en boîte se gardent des années. Plus elles vieillissent, meilleures elles sont, dit Morgane. Moi je ne les laisse jamais vieillir : je les mange.',
    mackerelRillettes: 'Les rillettes de maquereau se tartinent sur du pain grillé, face à la mer. Si on n’a pas la mer, une photo de la mer suffit.',
    cannedShrimp: 'Les crevettes en bocal, c’est la mer qu’on met en conserve pour l’hiver. On ouvre le bocal et on entend presque les mouettes.',
    peeledTomatoes: 'À la fin de l’été, on mettait des tomates en bocaux pour tout l’hiver. La cuisine ressemblait à une usine de soleil.',
    mangoChutney: 'Le chutney de mangue, c’est sucré, épicé et un peu acide. Maëva dit que c’est comme moi. Je ne sais pas si c’est un compliment.',
    lycheeSyrup: 'Les litchis au sirop ressemblent à des perles. On les mange un par un, en les regardant briller dans la cuillère.',

    // ---------------- la brasserie ----------------
    blondBeer: 'La bière blonde, c’est la boisson des moissonneurs après une journée au soleil. Une boisson pour les grands, à boire avec modération.',
    amberBeer:
        'La bière ambrée a la couleur des feuilles d’automne. Ton grand-père la buvait en regardant le soleil se coucher sur les champs. C’est pour les grands.',
    cherryBeer:
        'La bière à la cerise est rouge comme un rubis. Les grands la boivent pour les fêtes. Les enfants, eux, ont le jus de cerise, et ils sont bien contents.',
    mead: 'L’hydromel, c’est la plus vieille boisson du monde, faite avec du miel. Les abeilles en sont très fières. Elle est pour les grands.',

    // ---------------- la chocolaterie ----------------
    darkChoc: 'Le chocolat noir, c’est pour les grandes personnes et les enfants courageux. Il faut le laisser fondre sur la langue, sans le croquer.',
    milkChoc: 'Le chocolat au lait, c’est le chocolat des goûters et des consolations. J’en ai toujours un carré dans la poche de mon tablier.',
    hotChoc:
        'Le chocolat chaud se boit en revenant de la neige, les doigts gelés autour du bol. C’est la meilleure récompense après une bataille de boules de neige.',
    chocBox:
        'Un ballotin de chocolats, on l’offre et puis on attend qu’on nous en propose un. Ton grand-père m’en offrait un chaque année et en mangeait la moitié.',
    chocCake:
        'Le fondant au chocolat doit rester coulant au milieu. Le mien coule souvent un peu trop. On le mange à la cuillère, et tout le monde est content.',

    // ---------------- la fromagerie d'alpage ----------------
    beaufort:
        'Le beaufort se fait avec le lait de l’alpage, quand les vaches mangent les fleurs de la montagne. On sent les fleurs dans le fromage, si on écoute bien.',
    tomme: 'La tomme de montagne a une croûte grise et un cœur tendre. Comme Bruno, le berger. Ne le lui dis pas, il serait gêné.',
    reblochon: 'Le reblochon, c’est le fromage de la tartiflette. Mais le manger seul, sur du pain, en regardant la montagne, c’est encore mieux.',
    comte: 'Un comté de trois ans a des petits cristaux qui craquent sous la dent. Maître Anselme dit que c’est le fromage qui a des souvenirs.',

    // ---------------- la cuverie ----------------
    tableWine:
        'Le vin de table, on le buvait au déjeuner, coupé d’eau pour les enfants. Papi Lucien disait qu’un bon vin de table ne se vante pas : il se laisse boire, et on en redemande.',
    redWine:
        'Le vin rouge de Margaux attend dans les tonneaux pendant que nous attendons, nous, qu’il soit prêt. C’est une boisson pour les grands, et pour les gens patients.',
    whiteWine: 'Le vin blanc se sert frais, avec le poisson de Marcel, pour les grands. Les enfants ont le jus de raisin, qui vient de la même vigne.',
    roseWine: 'Le rosé, c’est le vin des repas d’été sous la tonnelle, chez les grands. On le sert avec des tomates et de bons amis.',
    champagne:
        'Le champagne, c’est pour les grandes nouvelles et les grandes personnes. Le jour de ta naissance, ton grand-père en a ouvert une bouteille. Le bouchon est encore dans mon tiroir.',
    champagneRose: 'Le champagne rosé, c’est le champagne qui rougit d’être si élégant. Pour les très grandes occasions, et pour les grands.',

    // ---------------- la parfumerie ----------------
    lavenderWater: 'L’eau de lavande de la parfumerie est plus fine que la mienne. Rose dit que c’est le même parfum, mais en robe du dimanche.',
    summerPerfume: 'Le parfum d’été sent l’herbe coupée, les fleurs et la peau chaude. On le met pour se souvenir de l’été quand il pleut.',
    vanillaPerfume: 'Le parfum à la vanille sent le gâteau qui cuit. Quand j’en mets, les enfants me suivent partout dans la maison.',
    grandParfum:
        'Le Grand parfum de Meuh, c’est toute la ferme dans un flacon : la lavande, le foin, les pommes et un tout petit peu de vache. Rose dit que c’est poétique.',
    monoi: 'Le monoï, c’est la fleur de tiaré dans l’huile de coco. Maëva en met dans ses cheveux. Moi aussi, maintenant. Les poules trouvent que je sens bon.',

    // ---------------- le bar à jus ----------------
    pineappleJuice: 'L’ananas a l’air d’un fruit qui s’est déguisé en chevalier, avec son armure et sa couronne. Dedans, il est tout doux.',
    mangoJuice: 'Le jus de mangue est épais comme du velours. Tiago dit qu’il faut le boire lentement, sinon la mangue est vexée.',
    guavaJuice: 'La goyave sent tellement fort que toute l’île sait quand on en ouvre une. Son jus est rose comme un bonbon.',
    coconutMilk: 'Le lait de coco, c’est le lait des îles, sans vache. Les vaches de la ferme trouvent ça très suspect.',
    bananaSmoothie:
        'Le smoothie banane-fraise, c’est le petit-déjeuner que je fais quand tu viens dormir à la ferme. Avec une paille, sinon ce n’est pas drôle.',
    mangoPassion: 'Mangue et passion dans le même verre, c’est le soleil qui a rencontré la pluie d’été. Ça fait un arc-en-ciel dans la bouche.',
    lassi: 'Le lassi, c’est un yaourt qui a voyagé jusqu’en Inde et qui est revenu avec une mangue. Maëva me l’a fait goûter au marché de l’île.',
    limeade: 'La limonade au citron vert pique le nez et rafraîchit les idées. Je la sers aux enfants qui reviennent de courir, tout rouges.',
    islandCocktail: 'Le cocktail des îles se sert dans une noix de coco avec une petite ombrelle. La petite ombrelle, c’est le plus important.',

    // ---------------- la pâtisserie des îles ----------------
    bananaBread:
        'Le banana bread se fait avec les bananes trop mûres, toutes noires. Maëva dit que ce sont les meilleures. Elle a raison, et ça m’étonne encore.',
    coconutFlan: 'Le flan coco tremble dans l’assiette comme s’il avait peur d’être mangé. Il a raison d’avoir peur.',
    pineappleCake: 'Le gâteau renversé à l’ananas se fait à l’envers. On le retourne à la fin, en retenant son souffle. Quand il sort entier, on applaudit.',
    limePie: 'La tarte au citron vert meringuée, c’est la tarte au citron qui est partie en vacances. Elle est revenue avec un chapeau de meringue.',
    blancManger:
        'Le blanc-manger coco est blanc comme la plage au matin. Maëva le décore d’une fleur de tiaré. Il est presque trop joli pour être mangé. Presque.',
    sweetPotatoCake: 'Le gâteau de patate douce, je n’y croyais pas. Un gâteau aux patates ! Et puis j’ai goûté, et j’en ai repris trois fois.',

    // ---------------- la brûlerie ----------------
    coffee: 'Le café de la brûlerie sent si bon que tout le village sait quand Tiago torréfie. Les voisins arrivent avec leur tasse avant même qu’on les appelle.',
    cafeLatte: 'Le café au lait, c’est le petit-déjeuner de ton grand-père pendant soixante ans. Un grand bol, deux tartines, et le journal de la veille.',
    tiramisu: 'Tiramisu veut dire « remonte-moi le moral » en italien. Ça marche très bien. J’en fais quand quelqu’un a de la peine.',

    // ---------------- la rhumerie ----------------
    rum: 'Le rhum blanc se fait avec la canne à sucre de l’île. Tiago dit que c’est le soleil mis en bouteille. Une boisson pour les grands.',
    arrangedRum: 'Le rhum arrangé, on y fait macérer des fruits pendant des mois, chez les grands. Les fruits, eux, ne disent rien : ils attendent leur heure.',
    coconutPunch:
        'Le punch coco se sert le soir de la fête du carnaval, aux grands. Les enfants, eux, ont le lait de coco à la vanille, et ils dansent plus longtemps.',
};

// ---------------- 1.3.1 : les nouvelles cultures et les nouveaux arbres ----------------
Object.assign(CARNET, {
    pesto: 'Le basilic, il faut le piler, pas le hacher. Ton grand-père tournait le pilon en chantant, il disait que ça donnait du goût. Il chantait faux : le pesto était quand même bon.',
    nicoise:
        'Une vraie niçoise, c’est sans riz et sans pommes de terre. J’ai dit ça une fois à un Niçois : il m’a répondu que chez lui, on y met ce qu’on veut. On est restés amis.',
    lentilSalad: 'Les lentilles du lundi, avec la moutarde du dimanche. Rien ne se perdait, chez nous. Même pas les disputes : on les finissait le lendemain.',
    asparagusMousseline:
        'Les asperges, on les mange avec les doigts. C’est la seule fois de l’année où ta mère avait le droit de manger avec les doigts à table. Elle attendait le printemps pour ça.',
    asparagusVeloute:
        'Avec les queues d’asperges qui restaient, je faisais un velouté. Papi Lucien croyait que c’était un plat de restaurant. Je ne l’ai jamais détrompé.',
    barigoule:
        'Pour manger un artichaut, il faut de la patience, feuille après feuille. Ton grand-père n’en avait aucune : il allait directement au cœur. Comme avec moi, au bal.',
    pistou: 'La soupe au pistou se fait en été, avec tout ce que le potager donne en trop. On la mangeait froide, le soir, sur le banc devant la maison, en regardant les hirondelles.',
    leekVeloute:
        'Le poireau, c’est l’asperge du pauvre, disait ma mère. Moi je trouve que c’est l’asperge de l’hiver. Et l’hiver, on a besoin d’un velouté chaud.',
    peaVeloute: 'Écosser les petits pois, c’était le travail des enfants. On en mangeait un sur deux, alors il fallait en cueillir le double.',
    dhal: 'C’est Maëva qui m’a appris le dhal, avec le lait de coco de l’île. Les lentilles de chez nous et les épices de là-bas : ça se marie très bien, comme les gens.',
    eelGreen:
        'L’anguille au vert, avec toutes les herbes du jardin. Papi Lucien la pêchait la nuit, à la lanterne. Il revenait mouillé jusqu’aux genoux et fier comme un roi.',
    seabassSalt:
        'Le bar en croûte de sel, c’est un spectacle : on casse la croûte à table, au marteau. Les enfants adoraient. Le poisson, un peu moins, mais le marteau, oui.',
    flamiche:
        'La flamiche vient du Nord, comme ma grand-mère. Elle disait que là-bas, il pleut tellement qu’il faut des tartes bien grasses pour garder le moral.',
    artichokeTart:
        'Une tarte fine, croustillante, avec les cœurs d’artichaut en rosace. C’est joli comme une fleur. D’ailleurs, l’artichaut, c’est une fleur qu’on mange avant qu’elle s’ouvre.',
    tatin: 'Les demoiselles Tatin ont raté leur tarte et l’ont retournée. Moi aussi, j’ai raté beaucoup de choses dans ma vie. Il suffit souvent de les retourner.',
    madeleines:
        'Une madeleine réussie a une bosse sur le dos. Ton grand-père aussi avait une bosse sur le dos, à force de se pencher sur ses légumes. Je l’aimais avec sa bosse.',
    waffles:
        'Le gaufrier venait de ma marraine. Il fallait le tourner sur la flamme et compter jusqu’à cent. Les enfants comptaient avec moi, et ils sautaient toujours de quarante à soixante.',
    mirabelleTart: 'Les mirabelles tombent toutes en même temps, fin août. Pendant une semaine, toute la maison sent la tarte. Les guêpes le savent aussi.',
    apricotTart:
        'Les abricots, il faut les cueillir quand ils se détachent tout seuls, au creux de la main. Trop tôt, ils boudent. Trop tard, ce sont les merles qui se régalent.',
    walnutCake: 'Le gâteau aux noix se garde une semaine dans un torchon. Chez nous, il ne passait jamais le mercredi. Le torchon, lui, est toujours là.',
    figJam: 'Le figuier pousse contre le mur du sud, là où il fait le plus chaud. Ton grand-père y faisait la sieste, dessous. Il disait qu’il gardait les figues des voleurs.',
    apricotJam: 'Dans chaque pot de confiture d’abricots, je mettais une amande du noyau. C’est un secret de ma mère. Maintenant, c’est le tien.',
    melonJam:
        'La confiture de melon, c’est pour les melons qui ont trop attendu. Avec un filet de citron vert, ils retrouvent toute leur jeunesse. Dommage que ça ne marche pas sur les grands-mères.',
    chestnutCream: 'À l’automne, on ramassait les châtaignes en bottes, à cause des bogues qui piquent. La crème de marrons, c’était la récompense de l’hiver.',
    marronsGlaces:
        'Les marrons glacés demandent quatre jours de patience. Je n’en faisais qu’à Noël, et j’en cachais toujours trois pour moi. Ne le dis à personne.',
    belleHelene:
        'La poire Belle-Hélène, c’est le dessert des grandes occasions. Papi Lucien l’a commandée au restaurant le jour de nos noces d’argent. Il en a renversé la moitié sur sa cravate.',
    melonIce:
        'Le sorbet au melon, on le faisait dans une bassine, avec de la glace du marchand. Il fallait tourner sans s’arrêter. Le premier qui avait mal au bras perdait sa part.',
    pearJuice:
        'Le vieux poirier donnait trop de poires pour une seule famille. Alors on en faisait du jus, et on en portait à tout le village. C’est comme ça qu’on se fait des amis.',
    apricotJuice:
        'Un verre de jus d’abricot bien frais, au mois de juillet, sous la tonnelle. Je ne connais pas meilleur remède contre la chaleur, ni contre la mauvaise humeur.',
    mustardSauce:
        'La moutarde à l’ancienne, avec les grains entiers. Ton grand-père en mettait partout, même sur le fromage. Il pleurait un peu, mais il disait que c’était l’émotion.',
    walnutOil:
        'Une goutte d’huile de noix sur une salade de pissenlits, et c’est tout l’automne dans l’assiette. Le moulin à huile du village sentait la noix grillée jusque dans l’église.',
    mustardOil:
        'L’huile de moutarde pique le nez, attention. On s’en servait aussi pour frictionner les rhumes. Ça ne guérissait rien, mais on oubliait le rhume.',
    cannedArtichoke:
        'Les petits artichauts violets, on les met en bocal à l’huile, avec un brin de thym. En plein hiver, en ouvrant le pot, c’est l’été qui sort.',
    cannedBeans:
        'En août, on mettait les haricots verts en bocaux toute la journée. La cuisine devenait une étuve. Le soir, on comptait les pots alignés comme des soldats.',
    radishPickles: 'Les radis à la moutarde, c’est une recette des cousins anglais. Ils mangent des choses bizarres, les Anglais, mais là, ils avaient raison.',
    asparagusJar:
        'Les asperges en bocal, pour les retrouver à Noël. Ta mère croyait que c’était un cadeau du Père Noël. En un sens, ça l’était : c’était le printemps qui revenait.',
    cremeBrulee:
        'La crème brûlée, il faut la caraméliser au fer rouge. Avant les chalumeaux, on chauffait une vieille cuillère dans la cheminée. Ça sentait le sucre brûlé dans toute la maison.',
    prunes: 'Les pruneaux sèchent sur des claies, au soleil, puis au four. Ton grand-père en mangeait trois chaque matin. Il disait que c’était le secret pour vivre vieux. Il avait presque raison.',
    driedPear:
        'Les poires tapées, on les aplatit au maillet après le séchage. C’était le jeu des enfants : taper les poires sans les écraser. Personne n’y arrivait.',
    driedApricot: 'Les abricots secs dans les poches, pour la randonnée. Ils collaient au fond, avec les mouchoirs et les billes. On les mangeait quand même.',
    driedFig:
        'Les figues séchées, enfilées en collier sur une ficelle, pendues au-dessus du poêle. L’hiver, on en décrochait une à chaque fois qu’on passait. Le collier raccourcissait vite.',
    trailMix:
        'Pour monter à l’alpage, chacun avait son sachet : noix, abricots, figues. Ton grand-père y ajoutait un carré de chocolat. Il disait que c’était pour les marmottes.',
    pearBrandy:
        'Dans la poire Williams, il y a une poire entière dans la bouteille. On accroche la bouteille à la branche, et la poire pousse dedans. Ton père y croit encore, je crois.',
    mirabelleBrandy:
        'L’eau-de-vie de mirabelle, on la garde pour les grandes fêtes, et pour les rhumes. Ton grand-père avait beaucoup de rhumes, curieusement.',
    calvados:
        'Le calvados dort des années dans le tonneau. Celui de notre mariage, on l’a ouvert pour nos cinquante ans. Il avait pris le goût du temps qui passe.',
    walnutWine:
        'Le vin de noix se fait avec les noix vertes de la Saint-Jean, cueillies avant que la coque durcisse. On le boit à l’apéritif, en racontant des histoires. Comme celle-ci.',
    roastChestnut:
        'Les châtaignes grillées dans la poêle trouée, au coin du feu. On se brûlait les doigts à les éplucher, et on recommençait. Le bonheur, ça brûle un peu les doigts.',
});

// ---------------- 1.3.2 : la brebis et le saloir ----------------
Object.assign(CARNET, {
    ham: 'Le jambon pendait au plafond de la cave, enveloppé dans un torchon. Chaque fois que ton grand-père descendait chercher du vin, il remontait avec une tranche. Il disait que c’était le loyer.',
    lardons: 'Une poignée de lardons, et n’importe quel plat devient un plat du dimanche. Même les épinards. Surtout les épinards, disait ta mère.',
    saucisson:
        'Le saucisson se coupe sur la planche, au couteau de poche, pendant la pause des foins. Chacun avait son couteau, et personne ne prêtait le sien.',
    driedMagret:
        'Le magret séché se coupe en tranches fines comme du papier à cigarette. Ton grand-père les coupait épaisses comme des semelles. On ne l’a jamais laissé recommencer.',
    duckConfit:
        'Le confit se garde tout l’hiver dans sa graisse, au fond du pot. C’est la recette des gens prévoyants. Moi, j’en faisais toujours un pot de plus, au cas où.',
    gooseConfit:
        'Pour le confit d’oie, il faut cuire longtemps, à tout petit feu. Ma mère disait : « Le feu doit à peine sourire. » J’ai mis des années à comprendre.',
    gooseRillettes:
        'Les rillettes sur une tranche de pain grillé, à quatre heures, après l’école. Ton père en mettait jusqu’aux oreilles. Les oreilles, je ne sais pas comment.',
    smokedTurkey:
        'La dinde fumée, c’était l’idée de Bruno, qui fume tout ce qui passe : les poissons, les jambons, et sa pipe. Pour une fois, c’était une bonne idée.',
    driedBeef:
        'La viande séchée, on l’emportait à l’alpage, roulée dans du papier. Après trois heures de montée, c’est la meilleure chose du monde. Même la vue passe après.',
    rabbitTerrine:
        'La terrine de lapin se fait la veille et se mange le lendemain. C’est la seule recette où il faut savoir attendre. Ton grand-père n’a jamais su.',
    melonHam: 'Le melon et le jambon, c’est le sucré et le salé qui se donnent la main. Comme ton grand-père et moi. Je te laisse deviner qui était le sucré.',
    hamSandwich: 'Le jambon-beurre, c’était le casse-croûte des jours de marché. On le mangeait dans le camion, entre deux clients. Il avait le goût du matin.',
    cassoulet: 'Le cassoulet doit cuire si longtemps qu’on casse la croûte sept fois. Ton grand-père la cassait huit fois, pour être sûr. Il était comme ça.',
    petitSale: 'Le petit salé aux lentilles, c’est le plat des lundis de pluie. On le laissait mijoter pendant qu’on réparait les outils dans la grange.',
    potAuFeu: 'Le pot-au-feu, c’est trois plats en un : le bouillon d’abord, la viande ensuite, et les restes le lendemain en hachis. Rien ne se perd.',
    turkeyChestnut:
        'La dinde aux marrons, c’était Noël. Une année, la dinde était si grosse qu’elle n’entrait pas dans le four. On l’a coupée en deux. Personne n’a rien dit.',
    rabbitMustard:
        'Le lapin à la moutarde, avec la moutarde à l’ancienne. Il faut en mettre beaucoup, et la crème adoucit tout. C’est comme les remontrances : avec de la crème, ça passe.',
    magretFigs: 'Les figues du mur du sud, et le magret de nos canards. C’est le plat des fins d’été, quand on dîne dehors jusqu’à la nuit, avec les grillons.',
    moussaka:
        'La moussaka, c’est une recette de Grèce. Un voisin grec nous l’a apprise un soir d’été. Il chantait en cuisinant, en grec. On ne comprenait rien, mais c’était beau.',
    cevapi:
        'Les ćevapi viennent de Serbie : de petits rouleaux de bœuf et d’agneau bien grillés, servis dans un pain chaud avec de l’oignon cru. Un voyageur de Belgrade nous les a fait goûter un soir de foire ; ton grand-père a voulu rallumer le fourneau le lendemain matin.',
    choucroute:
        'La choucroute, c’est la recette de mon arrière-grand-mère alsacienne. Le chou doit fermenter des semaines dans un grand pot de grès. La cave sentait le chou tout l’hiver.',
    stuffedCabbage:
        'Pour le chou farci, on décolle les feuilles une à une, sans les déchirer. Les enfants s’en chargeaient. On en déchirait beaucoup, alors on faisait des petits choux.',
    gooseLegApples:
        'La cuisse d’oie rôtie avec les pommes du verger. Les pommes fondent dans le jus. Ton grand-père disait qu’on aurait pu servir les pommes seules. Il en reprenait trois fois.',
    rabbitPrunes:
        'Le lapin aux pruneaux, c’est le sucré qui rencontre le gibier. Ma grand-mère le faisait pour les baptêmes. Nous avons eu beaucoup de baptêmes, et beaucoup de pruneaux.',
    roquefort:
        'Le roquefort mûrit dans des caves où souffle un vent frais. Le nôtre mûrit dans notre cave à nous, avec un courant d’air sous la porte. C’est presque pareil.',
    sheepTomme:
        'La tomme de brebis a un petit goût de noisette. On la mange avec de la confiture de cerises noires. Ça paraît bizarre, mais essaie : tu m’en diras des nouvelles.',
    sheepYogurt:
        'Le yaourt de brebis est plus épais que les autres, et plus doux. Avec une cuillère de miel, c’était le goûter préféré de ta mère quand elle avait de la fièvre.',
});

// ---------------- 1.3.3 : les recettes de complément ----------------
Object.assign(CARNET, {
    pondFry:
        'Le dimanche, ton grand-père revenait de l’étang avec un seau de petits poissons. La friture, on la mangeait avec les doigts, brûlante, debout dans la cuisine. Personne n’attendait d’être assis.',
    perchMeuniere:
        'La perche meunière, c’est du beurre, de la farine et de la patience. Il faut la retourner une seule fois. Ton grand-père la retournait trois fois, pour voir. Elle était en miettes, mais délicieuse.',
    pikeQuenelles:
        'Les quenelles de brochet, c’est la recette de ma tante de Lyon. Elle disait qu’une bonne quenelle doit gonfler comme une brioche. Les miennes gonflaient comme des galets.',
    pondRillettes:
        'Avec les poissons trop petits ou trop pleins d’arêtes, on faisait des rillettes. Rien ne se jette. Même les mauvaises pêches finissent sur une tartine.',
    stuffedCarp:
        'La carpe farcie, c’était le plat des grands jours de pêche. Papi Lucien en a sorti une de huit kilos. Il l’a mesurée tous les ans en racontant l’histoire : elle grandissait à chaque fois.',
    eelMatelote:
        'La matelote d’anguille au cidre, c’est la cuisine du bord de l’eau. On la mangeait à la guinguette, les pieds presque dans la rivière, avec un accordéon pas loin.',
    smokedCatfish:
        'Le silure est un monstre de la rivière, grand comme un enfant. Fumé, il devient doux comme du jambon. Comme quoi, il ne faut pas juger les gens sur leur moustache.',
    catfishBeurreBlanc:
        'Le beurre blanc, il ne faut jamais le faire bouillir, sinon il tourne. Comme le caractère de ton grand-père : il fallait le chauffer tout doucement.',
    smokedPike:
        'Le brochet a des dents comme des aiguilles. Ton grand-père en a gardé une cicatrice au pouce, qu’il montrait à tous les enfants du village. Il disait que c’était un requin.',
    goldfishBowl:
        'Le poisson doré, on ne le mange pas, voyons ! On le met dans un beau bocal, sur le buffet. Le nôtre s’appelait Monsieur Paul. Le vrai Monsieur Paul n’a jamais su.',
    goldScalePendant:
        'Une écaille du poisson doré, sertie d’or, ça porte bonheur. Je l’ai portée le jour de mon mariage, sous ma robe. Le bonheur est venu, alors je ne l’ai jamais enlevée.',
    goldfishMobile:
        'Un mobile de poissons dorés au-dessus du berceau de ta mère. Elle les regardait tourner pendant des heures. C’est peut-être pour ça qu’elle aime tant l’eau.',
    grilledSardines:
        'Les sardines grillées, ça se mange dehors, parce que ça sent fort. Les voisins venaient toujours voir ce qu’on faisait. On en grillait donc toujours le double.',
    pissaladiere:
        'La pissaladière, c’est la pizza du Midi, avec des oignons fondus et des petits poissons. Les cousins italiens n’ont jamais voulu reconnaître que c’était aussi bon que chez eux.',
    mackerelWine:
        'Les maquereaux marinés au cidre se gardent une semaine au frais. Le pêcheur du port m’en apportait toujours une caisse en août. Je lui rendais en confitures.',
    seabassTartare:
        'Un tartare de bar, c’est du poisson si frais qu’on le mange cru, avec un filet de citron vert. Ton grand-père a mis dix ans à oser y goûter. Après, il en redemandait.',
    lobsterArmoricaine:
        'Le homard à l’armoricaine, je ne l’ai fait qu’une fois, pour nos quarante ans de mariage. Le homard s’est échappé dans la cuisine. On l’a retrouvé sous le buffet, le lendemain.',
    lobsterBisque:
        'La bisque, c’est la soupe des carapaces. Rien ne se perd, même chez les riches. Surtout chez les riches, d’ailleurs : c’est comme ça qu’ils le restent.',
    radishButter:
        'Des radis, du beurre et du sel, sur une tartine de pain frais. C’est le goûter des jours où l’on n’a pas le temps de faire un gâteau. Ce sont souvent les meilleurs jours.',
    peasFrench:
        'Les petits pois à la française, avec la laitue et les petits oignons. Ma mère disait que c’était la recette du roi. Je pense que le roi n’a jamais écossé un petit pois de sa vie.',
    eggplantCaviar:
        'Le caviar d’aubergine, c’est le caviar du pauvre. Mais je préfère celui-là à l’autre. L’autre, je ne l’ai goûté qu’une fois : ça avait le goût de la mer et du porte-monnaie vide.',
    popcorn:
        'Le pop-corn, c’est la fête foraine qui revient. Les grains sautent dans la casserole comme des enfants dans un manège. Il faut tenir le couvercle, sinon c’est le plafond qui en profite.',
    beetSyrup:
        'Le sirop de betterave, on le faisait pendant la guerre, quand le sucre manquait. C’est un peu terreux, mais sur une tartine, ça vous redonne le sourire.',
    soySauce:
        'La sauce soja fermente des mois dans un tonneau. Victor dit que c’est de la chimie. Moi je dis que c’est de la patience. On est tous les deux un peu dans le vrai.',
    marmalade:
        'La marmelade d’oranges, avec l’amertume des écorces. Les Anglais la mangent au petit-déjeuner. Ton grand-père la mangeait à toute heure, avec une cuillère, directement dans le pot.',
    kiwiJam:
        'Le pied de kiwi grimpe partout, sur la tonnelle, sur le mur, sur le pommier. Il a fallu en faire de la confiture, sinon il aurait mangé la maison.',
    kiwiSorbet:
        'Le sorbet au kiwi est vert comme une pelouse au printemps. Les petits-enfants croyaient que c’était de la glace à l’herbe. Ils en reprenaient quand même.',
    kiwiJuice:
        'Le kiwi a plus de vitamines qu’une orange, disait le docteur. Alors l’hiver, un verre de jus chaque matin. Personne n’a jamais été malade. Enfin, presque personne.',
    driedKaki:
        'Au Japon, on sèche les kakis pendus sous le toit, et on les masse chaque jour pour les rendre tendres. J’ai essayé. Les voisins m’ont regardée bizarrement.',
    kakiSyrup:
        'Le kaki, il faut attendre qu’il soit mou comme une confiture pour le manger. Au sirop, il se garde tout l’hiver. Il est encore plus patient que moi.',
    kakiSorbet:
        'Le kaki bien mûr, on le met au congélateur et on le mange à la petite cuillère. C’est un sorbet tout fait, sans rien faire. Ma recette préférée, tu l’auras compris.',
    papayaSmoothie:
        'Maëva m’a appris le smoothie papaye-banane. Elle le boit au lever du soleil, sur la plage. Moi je le bois dans la cuisine, mais je ferme les yeux.',
    candiedPapaya: 'La papaye confite ressemble à des bonbons de couleur. Les enfants la cherchent dans le pain d’épices comme des trésors.',
    avocadoShrimp:
        'L’avocat-crevettes, c’était le grand chic des années soixante-dix. Tout le monde en servait aux mariages. Celui-là, il revient toujours à la mode, comme les pattes d’éléphant.',
    guavaSorbet: 'La goyave sent si fort qu’on la sent avant de la voir. En sorbet, c’est comme un bouquet de fleurs qu’on pourrait manger.',
    coffeeLiqueur:
        'La liqueur de café, Tiago la sert après le repas, dans des petits verres. Il dit que ça aide à digérer. Ça aide surtout à raconter des histoires.',
    coffeeBeans:
        'Des grains de café enrobés de chocolat noir. On en croque un, puis deux, puis on ne dort plus de la nuit. Je te préviens : n’en mange pas après quatre heures.',
    lycheeSorbet:
        'Le litchi a un goût de rose. En sorbet, c’est le dessert le plus élégant que je connaisse. Je le sers dans des coupes en cristal, pour faire la fière.',
    lycheeCocktail:
        'Le cocktail litchi-citron vert, c’est pour les soirées sur l’île, quand le soleil se couche dans la mer. Je n’en bois qu’un. Le deuxième, c’est pour la chanson.',
    bubbleTea:
        'Les perles de tapioca qui roulent au fond du verre, avec une grosse paille. Les petits adorent. Moi, j’ai eu peur d’en avaler une de travers. Je suis de l’ancienne école.',
    truffleOmelette:
        'On enferme la truffe avec les œufs dans un bocal, une nuit entière. Le lendemain, les œufs ont pris tout son parfum, à travers la coquille. C’est de la magie, je te dis.',
    truffleBrie:
        'Le brie truffé, c’est le fromage des fêtes. On coupe le brie en deux, on glisse la truffe dedans et on attend trois jours. Le plus dur, c’est d’attendre.',
    truffleOil:
        'Quelques gouttes d’huile de truffe sur des pâtes, et c’est un plat de restaurant. Ne le dis pas à Gaston : il en met partout et il fait payer le double.',
    saffronRisotto:
        'Le safran vient d’une fleur, trois filaments par fleur. Il faut des milliers de fleurs pour une petite boîte. Quand j’en mets dans le risotto, je compte les filaments, un par un.',
    paella: 'La paella, c’est la grande poêle du dimanche, au milieu de la table. Chacun pioche de son côté. Ton grand-père piochait toujours du côté des crevettes.',
    saffronBrioche: 'La brioche au safran est jaune comme le soleil. On la faisait pour la Sainte-Lucie, en hiver, pour se rappeler que la lumière revient.',
    genepiTea:
        'La tisane des cimes, avec les fleurs de génépi cueillies là-haut. Elle sent la montagne et le vent. On la boit le soir, au refuge, en regardant les étoiles.',
    genepiChoc:
        'Un carré de chocolat au génépi, c’est la montagne qui fond sur la langue. Le guide du refuge en avait toujours dans sa poche, pour les marcheurs fatigués.',
    tiarePerfume:
        'Le parfum de tiaré, Maëva m’en a offert un flacon. Il sent l’île, la mer chaude et les fleurs dans les cheveux. Je le garde pour les jours gris.',
    tiareCrown:
        'Sur l’île, on accueille les visiteurs avec une couronne de fleurs de tiaré. Ton grand-père l’a gardée sur la tête toute la journée. Il était très beau, avec ses fleurs.',
    goosePasta:
        'Un œuf d’oie, c’est comme trois œufs de poule. Avec un seul, on fait des pâtes pour toute la famille. Les oies le savent, et elles en sont très fières.',
    cremeAnglaise:
        'La crème anglaise, il faut la remuer sans s’arrêter, en faisant des huit avec la cuillère. Quand elle nappe la cuillère, c’est prêt. Pas avant, pas après.',
    truffleTagliatelle:
        'Les tagliatelles aux truffes, avec les œufs de dinde qui rendent la pâte toute jaune. C’est le plat que Papi Lucien demandait pour son anniversaire. Tous les ans, le même.',
    burrata:
        'La burrata, c’est une mozzarella qui cache de la crème dans son cœur. Comme certaines personnes : dures dehors, tendres dedans. Ton grand-père était comme ça.',
    ricotta:
        'La ricotta se fait avec le petit-lait qui reste, réchauffé une deuxième fois. Son nom veut dire « recuite ». C’est le fromage des secondes chances.',
    donkeyShampoo:
        'Le lait d’ânesse adoucit les cheveux, disait ma grand-mère. Cléopâtre s’y baignait. Moi, je me contente d’un shampoing. Je ne suis pas reine d’Égypte.',
    cottonThread:
        'Le fil de coton, on l’enroule sur des bobines en bois. J’ai une boîte pleine de bobines de toutes les couleurs. Je ne couds presque plus, mais j’aime les regarder.',
    teaTowel:
        'J’ai brodé un torchon pour chaque petit-enfant, avec son prénom. Ils s’en servent pour essuyer la vaisselle, et c’est très bien comme ça. Un torchon, c’est fait pour servir.',
    linseedOil:
        'L’huile de lin, on en passait sur les meubles et sur le manche des outils. Ça les nourrit, comme une crème. Le vieux buffet en a bu des litres, et il brille encore.',
    woolSocks:
        'Je tricotais des chaussettes de laine pour tout le monde, à chaque Noël. Ton grand-père en avait trente paires. Il disait qu’il avait les pieds les plus heureux du canton.',
    featherDuster:
        'Le plumeau en plumes de canard, pour la poussière des étagères hautes. Les poules le regardaient d’un drôle d’air. Je crois qu’elles avaient peur d’y finir.',
    dreamcatcher:
        'L’attrape-rêves, accroché au-dessus du lit, garde les beaux rêves et laisse filer les mauvais. Celui de ta mère n’a jamais laissé passer un seul cauchemar.',
    angoraMittens:
        'Les mitaines angora, douces comme un lapin. Les doigts dépassent pour pouvoir tricoter. C’est un tricot pour tricoter. On n’arrête jamais, dans la famille.',
    angoraBlanket:
        'Un plaid angora sur le fauteuil, et le chat ne le quitte plus. Je l’avais fait pour moi. Maintenant, c’est le plaid du chat. Je demande la permission pour m’asseoir.',
    horsehairBrush:
        'La brosse en crin de cheval, pour faire briller les chaussures du dimanche. Ton grand-père cirait ses souliers tous les samedis soir, en sifflant. On l’entendait de la grange.',
    plumedHat: 'Un chapeau de paille avec une plume de paon, pour la grande fête du village. J’étais la plus élégante. Le paon, lui, ne m’a jamais pardonné.',
    quillPen:
        'J’écris ce carnet avec un porte-plume. Ça va moins vite qu’un stylo, mais on a le temps de choisir ses mots. Et les mots, mon petit, ça se choisit.',
    poncho: 'Le poncho d’alpaga, c’est une couverture avec un trou pour la tête. Ton grand-père le mettait pour aller voir les bêtes, l’hiver. Il ressemblait à un berger des Andes.',
    alpacaBlanket:
        'La couverture en alpaga est plus chaude que trois couvertures de laine. On la sort pour les grandes gelées. Ce soir-là, tout le monde veut dormir dans le même lit.',
});

// les pages du carnet : une par machine, dans l'ordre de la ferme

// ---------------- 1.5 : la crêperie et les nouveaux produits ----------------
Object.assign(CARNET, {
    buckwheatFlour:
        'Le sarrasin, on l’appelle aussi blé noir, mais ce n’est pas du blé. Ton grand-père a mis vingt ans à l’admettre. Il disait « blé noir » par principe.',
    sobacha:
        'Une voisine japonaise m’a appris à griller le sarrasin pour en faire du thé. Ça sent la noisette et le pain chaud. Papi Lucien y trempait ses tartines, le pauvre.',
    buckwheatSalad: 'Une salade de sarrasin, c’est ce que je prépare quand il fait trop chaud pour allumer le four. C’est-à-dire trois jours par an, ici.',
    tzatziki:
        'Le tzatziki, c’est un souvenir de notre seul voyage en Grèce. Papi Lucien a attrapé un coup de soleil sur le crâne et il a juré qu’on ne repartirait plus. On n’est pas repartis.',
    gazpacho:
        'Une soupe froide ! Ma mère trouvait ça scandaleux. Elle la faisait réchauffer en cachette. Ce n’était plus du gaspacho, mais elle était contente.',
    quailSalad: 'Les œufs de caille, on les écale à la petite cuillère, un par un. C’est long. C’est pour ça que je te demande toujours de m’aider, mon chéri.',
    raspberrySorbet:
        'Les framboises du fond du jardin, on les mangeait directement sur la tige. Celles qui arrivaient à la cuisine, c’étaient les survivantes.',
    hazelnutIce: 'Les écureuils et moi, on se dispute le noisetier depuis quarante ans. Ils gagnent souvent. Mais la glace, c’est moi qui la fais.',
    lemonade: 'La limonade, c’était la boisson des moissons. Les hommes rentraient des champs et vidaient la cruche avant même de dire bonjour.',
    almondMilk: 'Le lait d’amande, c’est pour ta cousine qui ne digère pas le lait de vache. Elle digère très bien mes gâteaux au beurre, par contre.',
    raspberryLiqueur: 'Une liqueur de framboise, ça se garde pour les grandes occasions. Ton grand-père trouvait une grande occasion presque chaque dimanche.',
    limoncello:
        'Le limoncello se boit glacé, dans un tout petit verre. Papi Lucien prenait un grand verre « pour ne pas avoir à se resservir ». Il se resservait quand même.',
    quinceRatafia:
        'Le ratafia, c’est la recette de ma tante Berthe. Elle le cachait dans l’armoire à draps, derrière les taies d’oreiller. Toute la famille savait où.',
    rhubarbCompote: 'La rhubarbe pousse toute seule, partout, comme les mauvaises herbes et les cousins. Alors on en fait de la compote, beaucoup de compote.',
    pickles:
        'Les cornichons se ramassent tout petits, au petit matin. Ton père, à cinq ans, croyait que c’étaient des bébés concombres qu’on volait à leur maman.',
    piperade: 'La piperade, je l’ai apprise d’un berger basque qui passait avec ses brebis. Il chantait en cuisinant. Moi aussi, depuis, mais je chante faux.',
    quinceJelly:
        'Un coing cru, c’est dur comme une pierre et ça ne sent rien dans la bouche. Cuit, ça devient de l’or rose. Comme quoi, il ne faut jamais juger trop vite.',
    rhubarbJam: 'Fraise et rhubarbe, c’est un couple comme ton grand-père et moi : l’une est douce, l’autre est acide, et ensemble ça marche très bien.',
    rhubarbTart:
        'La tarte à la rhubarbe, il faut la sucrer un peu plus qu’on ne croit. Et puis encore un peu. Et puis demander à Papi Lucien, qui en voulait toujours plus.',
    spinachQuiche:
        'Ton père refusait les épinards. Je les ai cachés dans une quiche, avec beaucoup de fromage. Il en a repris trois fois. Il ne le sait toujours pas.',
    lemonTart:
        'La meringue, il faut la battre jusqu’à ce qu’elle tienne quand on retourne le bol au-dessus de sa tête. Je ne te conseille pas d’essayer avec ton grand-père à côté.',
    galetteRois:
        'Chaque année, Papi Lucien trichait pour avoir la fève. Il la reconnaissait au toucher, disait-il. En vrai, il la cherchait avec sa fourchette avant de servir.',
    espelettePowder:
        'Les piments d’Espelette, on les fait sécher en guirlandes sur la façade. Les touristes les prenaient en photo. Papi Lucien posait devant, très fier.',
    quincePaste:
        'La pâte de coing se coupe en petits carrés et se roule dans le sucre. J’en gardais une boîte pour les visites. Elle se vidait toujours avant les visites.',
    espeletteHam: 'Un jambon frotté au piment, ça réveille. Le facteur en a goûté une tranche un matin, il a fini sa tournée en courant.',
    hazelnutSpread: 'Ma pâte à tartiner n’a pas de marque, mais elle a des noisettes. Beaucoup de noisettes. Les écureuils ne me le pardonnent pas.',
    praline: 'Le praliné, il faut caraméliser les noisettes et les amandes puis tout broyer. Le bruit du moulin faisait aboyer le chien pendant une heure.',
    chocAlmonds:
        'Les amandes au chocolat, c’était les bonbons de Noël. On les comptait pour que chacun ait les mêmes. Papi Lucien recomptait toujours, au cas où.',
    hazelnutOil: 'Quelques gouttes d’huile de noisette sur une salade, et c’est dimanche. Même le mardi.',
    smokedQuailEggs:
        'Fumer des œufs de caille, c’est une idée de ton grand-père. Il voulait « inventer quelque chose ». C’est la seule de ses inventions qui marchait.',
    galetteComplete:
        'La galette complète : jambon, œuf, fromage. L’œuf doit rester coulant au milieu. Si tu le crèves, on recommence. Ce sont les règles de la maison.',
    spinachGalette:
        'Une galette aux épinards, c’est le repas du vendredi. Ne me demande pas pourquoi le vendredi. C’était comme ça chez ma mère, et chez sa mère avant elle.',
    quailGalette:
        'Trois petits œufs de caille sur une galette, comme trois boutons sur un manteau. Ta cousine les mangeait un par un en faisant un vœu à chaque fois.',
    lemonCrepe:
        'La crêpe au citron et au sucre, c’est la plus simple et la meilleure. Quand on ne sait pas quoi faire, on fait simple. Ça marche aussi dans la vie.',
    raspberryCrepe:
        'Pour la Chandeleur, on faisait sauter la première crêpe avec une pièce dans la main pour avoir de l’argent toute l’année. La mienne a fini sur l’armoire.',
    spreadCrepe: 'La crêpe à la pâte à tartiner, c’est ton goûter préféré depuis tes trois ans. Tu en avais jusque dans les oreilles. On a des photos.',
    calvadosCrepe: 'Flamber une crêpe, c’est spectaculaire. Papi Lucien a flambé ses sourcils, une fois. Il a gardé l’air étonné pendant tout un mois.',
});

// ---------------- 1.6 : la malterie ----------------
Object.assign(CARNET, {
    maltBlond:
        'Le malt, c’est de l’orge qu’on fait germer puis sécher. Frère Hugues dit qu’il faut l’écouter craquer. Moi, j’entends surtout mon dos qui craque.',
    maltAmber:
        'Grillé un peu plus longtemps, le malt sent le pain d’épices. Ton grand-père venait « surveiller » la malterie. Il surveillait surtout le goûter.',
    maltBrown: 'Le malt brun sent le café et la noisette. Agnès en met une poignée dans son pain. Elle dit que ça fait des tartines qui tiennent au corps.',
    maltBlack:
        'Le malt noir, il faut le sortir juste avant qu’il brûle. Une seconde de trop et c’est du charbon. Agnès compte à voix haute ; personne n’a le droit de lui parler.',
});

// ---------------- 1.10 : la pêche ----------------
Object.assign(CARNET, {
    bleakFry:
        'Les ablettes, c’est le poisson des enfants : on en prend dix d’un coup, on les roule dans la farine et on les mange dans un cornet de papier, comme des frites. Ta mère en volait toujours deux avant que ce soit cuit.',
    crayfishBisque:
        'Les écrevisses, ton grand-père les pêchait à la balance, avec un bout de lard. Il fallait les attraper par le dos. Moi, je les attrapais par le dos de la cuillère, dans la bisque.',
    tenchHerbs:
        'La tanche a un goût de vase si on la cuit mal. Avec beaucoup d’herbes du jardin, elle devient fine comme une truite. C’est ce que je disais aux invités, et personne n’a jamais vérifié.',
    burbotCider:
        'La lotte de rivière ne sort que les nuits d’hiver, quand il fait un froid de loup. Papi Lucien partait avec une lanterne et une thermos de cidre chaud. Il revenait avec la lotte, la thermos était vide.',
    pochouse:
        'La pochouse, c’est la matelote de Bourgogne : tous les poissons de l’étang dans la même cocotte. On la faisait le jour où le seau était trop varié pour décider. Personne ne se disputait le meilleur morceau, il n’y en avait pas.',
    zanderLeeks:
        'Le sandre a de gros yeux de verre parce qu’il chasse dans l’eau trouble. Ton grand-père disait qu’il nous regardait de travers. Avec des poireaux fondus, on lui pardonnait.',
    smokedSalmon:
        'Une fois par an, à l’automne, les saumons remontaient la rivière. Tout le village était sur le ponton. Le premier saumon fumé de l’année, on le partageait en tranches si fines qu’on voyait le journal à travers.',
    salmonSteak:
        'Un pavé de saumon, une cuillère de miel des ruches et un filet de citron. C’est la recette que je faisais quand je n’avais pas le temps. Tout le monde croyait que j’avais passé l’après-midi en cuisine.',
    salmonTartare:
        'Le tartare, c’est ta tante qui l’a ramené de la ville. Du poisson cru ! Ton grand-père a refusé d’y goûter pendant dix ans. La onzième année, il en a repris trois fois.',
    crayfishGratin:
        'Le gratin d’écrevisses, c’était pour les grandes occasions : il faut une heure pour décortiquer les queues. On s’y mettait à quatre autour de la table, et on racontait des histoires pour passer le temps.',
    pondTerrine:
        'La terrine de l’étang, c’est le sandre et le saumon en deux couches, le blanc et le rose. Je la démoulais toujours devant tout le monde. Une fois sur trois, elle cassait. On disait que c’était une terrine rustique.',
    smokedSturgeon:
        'L’esturgeon est un poisson d’avant les dinosaures, avec des plaques sur le dos comme une armure. Ton grand-père n’en a sorti qu’un seul de toute sa vie. Il en a parlé pendant quarante ans.',
    caviar: 'Le caviar, je n’en ai mangé qu’une fois, avec l’esturgeon de Papi Lucien. Une cuillère chacun, sur une tartine beurrée. Ça avait le goût de la rivière et de la fête en même temps.',
});

// ---------------- 1.11 : la nature ----------------
Object.assign(CARNET, {
    cutStone:
        'La pierre taillée, c’est la pierre qui a été bien élevée. Ton grand-père la dégrossissait au ciseau le soir, à la lampe. Il disait que chaque mur de la ferme avait été « poli à la patience ».',
    ironIngot:
        'Un lingot de fer, ça sort rouge du feu et ça refroidit gris. Papi Lucien posait la main près, jamais dessus, et il savait au degré près s’il était prêt. Il lui manquait deux doigts de sa jeunesse, mais ça, il n’en parlait pas.',
    copperIngot:
        'Le cuivre, c’est le métal des cuisinières. Il chauffe vite, il se patine, il s’entretient avec du citron et du sel. On t’y a mis la main une fois, le jour de tes dix ans, pour que tu comprennes pourquoi on dit « faire briller ».',
    silverIngot:
        'On raconte que l’argent du fond de la grotte a un son particulier quand on le frappe. Ton grand-père tendait l’oreille comme un chat. Moi, j’entendais surtout le silence qui suivait.',
    goldIngot:
        'L’or, la première fois qu’on en voit un lingot, on rit bêtement. Ça pèse beaucoup plus que ça n’en a l’air. Ton grand-père l’a posé sur la table de la cuisine et on a mangé autour sans oser y toucher.',
    ironPan:
        'Une poêle en fer ne se lave pas, elle se « soigne ». Un peu d’huile, un chiffon, jamais de savon. Celle-ci a dix-sept ans et fait les meilleures crêpes de la région, tout le monde le sait.',
    copperPot:
        'La casserole en cuivre, c’était pour les confitures. Elle accrochait la lumière du soleil et la renvoyait dans toute la cuisine. Ta grand-mère disait qu’elle faisait deux fois le travail : cuire et décorer.',
    silverCutlery:
        'Les couverts d’argent sortaient deux fois par an : à Noël et le jour du mariage de ta tante. On les comptait avant, on les comptait après. Il en manquait toujours un. On l’a retrouvé, des années plus tard, dans un pot de fleurs.',
    goldenBell:
        'La cloche dorée sonnait pour annoncer les grandes nouvelles : une naissance, une récolte exceptionnelle, un mariage. Je ne l’ai entendue que trois fois. À chaque fois, tout le village a levé la tête en même temps.',
    pineTorch:
        'Une torche de résine de pin, c’est pour les nuits où l’on va voir si les bêtes vont bien. Elle sent la forêt et éclaire plus loin qu’on ne croit. Le chien suivait la lumière en trottinant, sans jamais la dépasser.',
    solidOak:
        'Le chêne massif, c’est du bois qu’on ne remplace pas. Il faut cent ans pour le faire pousser et il en dure trois cents. Ton grand-père disait : « On ne coupe pas un chêne, on lui emprunte une poutre. »',
    resinCandle:
        'Une bougie à la résine, ça sent le sapin et la cire d’abeille mélangés. On l’allumait pour les longues soirées d’hiver, et la ferme tout entière sentait la forêt, même avec les volets fermés.',
    birchSyrup:
        'Le sirop de bouleau, il faut quatre seaux de sève pour en tirer une bouteille. Au printemps, ton grand-père plantait un petit tuyau dans l’écorce et on écoutait goutter, comme une horloge qui prendrait son temps.',
    birchGingerbread:
        'Le pain d’épices au sirop de bouleau, c’est la recette de ma voisine, qui ne l’a jamais voulue donner. Je l’ai retrouvée à force de goûter. Elle ne l’a jamais su, ou elle a fait semblant.',
    syrupCrepe:
        'La crêpe au sirop de bouleau, c’est la réponse à toutes les mauvaises journées. Une louche de pâte, une cuillerée de sirop, un peu de silence. Ça marche aussi bien qu’une conversation.',
    crystalVase:
        'Le vase de cristal de roche, tu le remplissais d’eau de pluie, et le soleil faisait des arcs-en-ciel sur le mur du salon. Je n’y ai jamais mis de fleurs : il était déjà assez beau tout seul.',
    quartzPendant:
        'Un pendentif de quartz, c’est un petit bout de grotte qu’on porte autour du cou. Ton grand-père disait que ça protège des orages. Il n’a jamais été foudroyé, alors le raisonnement tenait.',
    rubyBrooch:
        'Une broche en rubis, c’était pour les grands bals de la ville. Ta tante la portait à gauche, près du cœur, comme une petite braise. Elle disait que ça la gardait au chaud, même en hiver.',
    sapphirePendant:
        'Le saphir, c’est la couleur du ciel avant l’orage. Ton grand-père en avait trouvé un tout petit dans le fond de la mine, et il l’a fait monter sur un pendentif pour moi. Je l’ai porté tous les dimanches.',
    sapphireRing:
        'La bague en saphir, on l’a offerte à ta grand-mère le jour de leurs noces d’argent. Elle a dit « elle est trop belle » et ne l’a plus quittée. C’est ce qu’on dit d’un bijou réussi.',
    rubyRing:
        'La bague en rubis est la plus rare de ma boîte à bijoux. Elle brille comme une cerise bien mûre. Je l’ai gagnée à un concours de confitures. Il n’y avait que deux participantes, mais enfin.',
    emeraldBrooch:
        'L’émeraude a la couleur des prés au mois de mai. On dit qu’elle porte chance aux fermiers. Moi, je la mettais pour les foires, et mes fromages se vendaient toujours mieux, allez savoir.',
    emeraldRing:
        'La bague en émeraude, on ne la sort que pour les grands moments. Le jour où tu l’auras au doigt, ça voudra dire que ta ferme est devenue le plus beau domaine du pays. Et que je peux être fière de toi.',
});

// ---------------- 1.17 : le comptoir, thés et cafés ----------------
Object.assign(CARNET, {
    blackTea:
        'Le thé noir, c’est celui de Papi Lucien. Il le voulait fort, presque noir, et il faisait la grimace quand je lui disais que c’était mauvais pour le sommeil.',
    orangeTea: 'Les écorces d’orange séchées sur le radiateur, c’était l’odeur de décembre chez nous. Le thé à l’orange, c’est décembre en tasse.',
    raspberryTea: 'Un thé à la framboise, ça se boit en regardant la pluie. Je ne sais pas pourquoi, mais ça ne marche pas quand il fait beau.',
    lemonTea: 'Le citron dans le thé, c’est pour les gorges qui piquent et les journées qui traînent. Une tranche, pas deux, sinon on fait la grimace.',
    apricotTea:
        'Les abricots du voisin tombaient chez nous. Il disait que c’était du vol, je disais que c’était de la politesse. On a fini par en faire du thé ensemble.',
    blueberryTea: 'Les myrtilles, on les cueille les doigts violets et on rentre avec la bouche pareille. Le thé garde un peu de ce souvenir.',
    redInfusion: 'Les fruits rouges, c’est la tisane des petits-enfants : ça colore la tasse, ça sent bon, et personne ne se plaint.',
    whiteTea: 'Le thé blanc, il faut le traiter comme une dame : de l’eau tiède, de la patience, et pas un mot plus haut que l’autre.',
    barleyCoffee:
        'Pendant les années difficiles, on faisait du café avec de l’orge grillée. À force, on a fini par préférer ça. Ne le dis pas aux vrais caféiers.',
    barleyLatte: 'Le café d’orge au lait, c’était le petit déjeuner des enfants. Un bol, une tartine, et la journée pouvait commencer.',
    matchaLatte: 'Le matcha, ça se fouette comme un blanc en neige. Gaston a essayé avec une fourchette. On n’en parle plus.',
    tiareTea: 'Le tiaré, c’est la fleur qu’on glisse derrière l’oreille. En thé, elle sent les vacances que je n’ai jamais prises.',
    lycheeTea: 'Un litchi, c’est un petit œuf qui cache une perle sucrée. Dans le thé, il se fait oublier et c’est lui qu’on goûte.',
    chai: 'Un thé aux épices et au lait, plutôt costaud. Papi Lucien disait que ça réveillait les morts. Il en reprenait deux fois.',
    espresso: 'Un expresso, ça ne se boit pas, ça se prend. Debout, au comptoir, en trois gorgées. Le reste de la journée peut attendre.',
    cappuccino: 'La mousse de lait, c’est tout un art. La première fois, j’en ai mis partout, sauf dans la tasse. Le chien était ravi.',
    hazelnutCoffee: 'Le café noisette, ma recette de dimanche. Les noisettes, je les écrase avec le dos de la cuillère, comme ma mère.',
    vanillaLatte: 'Une gousse de vanille, c’est un trésor de gousse. Gratter, parfumer, et ne rien gaspiller. Même le fond du bocal sert.',
    viennois: 'Un café sous un nuage de crème, voilà le viennois. À la première gorgée, on a une moustache. À la dernière, on en redemande.',
    coconutCoffee: 'Le café à la noix de coco, c’est une idée de Maëva. Je me suis méfiée, puis j’ai tout bu.',
    affogato: 'Une boule de glace, un café brûlant par-dessus. Ça fond, ça se mélange, et c’est à la fois un dessert et une pause.',
    mocha: 'Le moka, c’est le café qui a fait des études de chocolat. Il en garde un petit air gourmand.',
    islandCoffee: 'Un café, une goutte de rhum, de la crème par-dessus. On m’en servait un le soir de la Saint-Sylvestre, juste un. Enfin, un petit.',
    chestnutCoffee: 'La crème de marron dans le café, c’est l’automne qui se glisse dans la tasse. Je le prépare quand les feuilles tombent.',
    icedCaramel: 'Un café glacé, avec du lait et du caramel : en été, on en boit sur le perron, les pieds sur la rambarde. Papi Lucien m’en piquait la moitié.',
});

// ---------------- 1.18.7 : les cultures de la serre ----------------
Object.assign(CARNET, {
    taboule:
        'Le taboulé, c’est la semoule qui apprend à être fraîche. Beaucoup de menthe, beaucoup de citron, et on le mange le lendemain, quand il a pris ses couleurs.',
    mintIce:
        'La glace à la menthe, c’est un petit coup de vent dans la bouche. Papi Lucien en voulait toujours avec des pépites de chocolat, « pour la raison ».',
    mintTea: 'Le thé à la menthe, on le verse de très haut, pour qu’il fasse de la mousse. Ça ne change rien au goût, mais ça impressionne les invités.',
    pepperMagret:
        'Un magret, du poivre en grains écrasés au dernier moment, un peu de crème. Ton grand-père disait que c’était le plat des dimanches qui comptent.',
    pepperCheese: 'Le fromage au poivre pique juste ce qu’il faut. Avec un verre de rouge, ton grand-père en oubliait l’heure du dîner.',
    pepperSaucisson: 'Dans le saucisson, le poivre, c’est comme les rires dans une famille : on les voit partout quand on regarde bien.',
    orchidPerfume:
        'Un parfum d’orchidée, ça sent une fleur qui se prend au sérieux. J’en mets une goutte derrière l’oreille les jours de fête, et personne ne me résiste.',
    orchidSoap: 'Le savon à l’orchidée est si joli que personne n’ose s’en servir. Il reste sur le rebord, et la salle de bains sent bon quand même.',
    orchidDried: 'Une orchidée séchée garde sa forme, mais plus ses manières. Pendue la tête en bas dans le couloir, elle fait le plus joli des mobiles.',
    // ---------------- la sellerie ----------------
    shoeIron: 'Jules cloue les fers lui-même, en chantonnant. Les chevaux ne bougent pas : ils ont compris qu’il chantait faux, mais avec le cœur.',
    shoeSilver: 'Des fers en argent, ça ne sert à rien de plus qu’un fer en fer. Mais le cheval marche la tête plus haute, et ça compte.',
    saddleDress:
        'La selle de dressage est profonde et sage. Elle demande de se tenir droit. Ton grand-père disait que c’était la seule selle qui lui faisait des remarques.',
    saddleJump: 'La selle d’obstacle est plus courte : on y a les genoux haut et le cœur plus haut encore. Ne la prête jamais à quelqu’un qui a le vertige.',
    saddleRace: 'La selle de course ne pèse presque rien. Jules assure qu’on la rangerait dans une poche, si seulement on avait une poche à sa taille.',
    bridle: 'Une bride bien réglée, c’est une conversation sans mots. Le cheval dit oui, le cavalier dit peut-être, et on finit par s’entendre.',
    saddlePad: 'Le tapis de selle, personne ne le regarde, sauf le cheval. Alors on le choisit propre et bien plié, parce que lui, il sait.',
    winterBlanket: 'La couverture d’hiver sent la laine et le foin. Les jours de gel, les chevaux la portent comme un manteau de cérémonie.',
    hairBrush: 'On brosse un cheval comme on coiffe un enfant : doucement, en racontant sa journée. Il écoute mieux que beaucoup de gens.',
});

// ---------------- 1.30 : les nouvelles cultures ----------------
Object.assign(CARNET, {
    glazedTurnips:
        'Un navet glacé bien brillant, c’est tout un art. Papi Lucien en mangeait six et jurait qu’il détestait ça. Il avait toujours un petit creux, ce jour-là.',
    turnipSoup:
        'La soupe de navets, on la servait au retour de la forêt, quand tes doigts étaient trop gelés pour tenir la cuillère. Elle te les réchauffait en cinq minutes.',
    pickledTurnips:
        'Les navets marinés, ça pique et ça croque. Ton père les mangeait en cachette dans la cave, avec les doigts. On l’entendait croquer d’en haut.',
    turnipBaconTart:
        'Une tarte aux navets, on la mange chaude, un soir d’automne, en racontant n’importe quoi. Papi Lucien y glissait un oignon de plus, « pour le caractère ».',
    favaPuree:
        'La fève demande de la patience : il faut l’écosser, puis la peler une deuxième fois. Ton grand-père appelait ça « le travail du dimanche », et il disparaissait toujours avant.',
    favaGoatSalad: 'Les premières fèves, crues, avec un peu de chèvre frais. C’est le printemps dans un bol. Les suivantes, c’est déjà de la cuisine sérieuse.',
    favaFlour:
        'La farine de fève, c’est ma tante Berthe qui l’avait d’abord moulue, par erreur. Elle voulait des lentilles. Elle a eu du pain, et personne ne s’est plaint.',
    favaBread:
        'Ce pain-là est un peu verdâtre, un peu dense, et il tient au corps pendant des heures. Papi Lucien disait qu’avec une tranche, on labourait jusqu’au soir.',
    canFavaBeans:
        'On mettait les fèves en bocal pour l’hiver. Ton père lisait les étiquettes de mon écriture et ne comprenait jamais « fèves » : il lisait « fées ».',
    parsnipMash:
        'Le panais a un goût de noisette et de carotte qui aurait réfléchi. En purée, même les enfants difficiles en reprennent. Surtout si on ne leur dit pas ce que c’est.',
    parsnipChips:
        'Des chips de panais ! Ton grand-père les a goûtées en croyant que c’étaient des frites de salon. Il a fini le saladier et s’est plaint que ce n’était pas assez salé.',
    parsnipCake:
        'Un gâteau au panais, ça se prépare comme un gâteau à la carotte, avec un peu de miel en plus. Et personne ne devine ce qu’il y a dedans. C’est ça, la politesse.',
    shallotConfit:
        'Le confit d’échalotes, ça mijote lentement jusqu’à devenir presque une confiture. On le met sur du pain grillé avec du fromage. Ton oncle y a gagné le surnom « Monsieur Confit ».',
    shallotTatin:
        'Une tatin aux échalotes, c’est la tarte qui fait pleurer pendant qu’on l’épluche et sourire quand on la mange. L’un compense l’autre, comme dans la vie.',
    shallotButter:
        'Le beurre à l’échalote, sur une viande grillée ou une tranche de pain, c’est mon secret des jours de grande tablée. Je ne le dis à personne, sauf à toi.',
    shallotFougasse:
        'La fougasse aux échalotes, il faut la rompre à la main, pas la couper. C’est une règle. Ton grand-père la rompait toujours en deux parts très inégales.',
    broccoliSoup:
        'Le brocoli, ton père l’appelait « les petits arbres ». Il les mangeait tous pour que la forêt ne pousse pas dans son assiette. Il avait six ans. Il a toujours aimé ça.',
    broccoliQuiche:
        'Du brocoli et du saumon dans une quiche, c’est le mariage de la terre et de la rivière. Papi Lucien ne comprenait pas pourquoi je faisais tant de manières pour une tarte aux œufs.',
    broccoliPasta:
        'Des pâtes au brocoli, c’est ce que je fais quand il y a trop de choses à ranger dans le potager et pas assez de temps. Ça se prépare en un quart d’heure.',
    cauliflowerGratin:
        'Le gratin de chou-fleur, on le laisse dorer jusqu’à ce que le dessus craque. Ton grand-père grattait le plat avec une cuillère, sans honte, devant tout le monde.',
    piccalilli:
        'Le piccalilli est jaune vif, piquant, un peu moutardé, et on ne sait jamais très bien comment le servir. On le sort pour impressionner une cousine anglaise. Ça marche.',
    cauliflowerPie:
        'Une tourte au chou-fleur ? Ton père a froncé le nez. Puis il en a repris deux parts. Il prétend toujours que c’était pour me faire plaisir.',
    roastedChicory:
        'La chicorée torréfiée, c’est le café des pauvres et des malins. Pendant la disette, ma grand-mère n’en buvait pas d’autre. Elle disait que ça gardait l’esprit clair.',
    chicoryMilk:
        'Une chicorée au lait, très chaude, avec une petite cuillère de sucre. C’est la boisson des matins d’hiver, quand on n’ose pas sortir de la couverture.',
    chicoryCake:
        'Le gâteau chicorée-noisette est amer et doux à la fois, comme certains souvenirs. Ton grand-père en mangeait en regardant par la fenêtre, sans rien dire. Je savais.',
    frisee: 'La frisée aux lardons, avec l’œuf mollet par-dessus : on pique le jaune, et c’est la sauce. Ton grand-père a inventé cette phrase. Il en était très fier.',
    endiveHam:
        'Les endives au jambon, c’est un plat que mes enfants redoutaient, parce que c’est un peu amer. Maintenant ils me demandent la recette. C’est ça, grandir.',
    endiveTart: 'Une tarte fine aux endives caramélisées. Le caramel adoucit l’amertume. J’aurais bien aimé avoir ça pour certaines disputes de famille.',
    endiveSalad:
        'Une salade d’endives, de noix et de roquefort. Papi Lucien la mangeait avec un verre de vin blanc et affirmait que c’était « de la médecine ». Il se soignait souvent.',
    oatFlakes:
        'Les flocons d’avoine, il faut les laisser tremper une nuit entière. C’est pour ça que ton cousin avale les siens sans attendre, et qu’il s’en plaint ensuite.',
    oatFlour: 'La farine d’avoine, grise et douce. Elle ne lève pas comme le blé, mais elle réchauffe le ventre. C’est suffisant pour moi.',
    porridge:
        'Le porridge, il faut le remuer sans arrêt, dans le même sens, sinon, dit la vieille légende, il porte malheur. Je remue toujours dans le même sens. On ne sait jamais.',
    oatCookies:
        'Mes cookies à l’avoine, je les cache sur l’étagère du haut. Ton père, à huit ans, a construit une tour de chaises pour les atteindre. Je l’ai laissé monter, puis je l’ai fait descendre.',
    oatBread:
        'Le pain d’avoine est dense, un peu sucré, parfait avec du beurre salé. Ton grand-père l’appelait « le pain du matin d’hiver ». Il en mangeait pour trois.',
    oatGalette:
        'Une galette d’avoine, fine et rustique, qu’on plie en quatre avec ce qu’on trouve. Papi Lucien y glissait un œuf, du fromage et, parfois, un peu de confiture. Ne le répète pas.',
    hummus: 'Le houmous, c’est un voisin qui me l’avait fait goûter. Papi Lucien a demandé si c’était « de la crème de pois ». Le voisin a ri pendant dix minutes.',
    falafel:
        'Les falafels, ça se fait frire dans un grand bruit de friture. Ton père sortait de sa chambre à chaque fois, attiré par l’odeur. On n’a jamais eu besoin de sonner le dîner.',
    chickpeaFlour:
        'La farine de pois chiche est jaune pâle, un peu sucrée, et elle colle aux doigts. J’en ai toujours sur le tablier en fin de journée, comme une médaille.',
    socca: 'La socca, on la cuit très chaude, on la mange tout de suite, avec les doigts, en se brûlant un peu. C’est comme ça qu’elle est la meilleure. Je me brûle volontiers.',
    roastedChickpeas:
        'Les pois chiches rôtis, c’est mon petit grignotage pour regarder la nuit tomber. Il y en a toujours moins dans le bol à la fin. C’est mystérieux.',
    vegCouscous:
        'Un couscous de légumes, avec tout ce qui traîne au fond du panier. Papi Lucien disait que c’était la meilleure idée que j’aie jamais eue. Il disait ça pour tous les plats, mais celui-ci, il le pensait.',
    butternutSoup:
        'Le velouté de butternut est doux, orangé, et il fait des moustaches sur les petits. On les essuie avec un coin de nappe. La nappe est toujours un peu orange chez nous.',
    butternutGnocchi:
        'Des gnocchis de butternut. Ça se roule, ça se coupe, ça se goûte avant même d’être cuit. Ton grand-père appelait ça de la « pâte de courge heureuse ».',
    butternutTart:
        'La tarte au butternut, on la fait à la place de la citrouille quand on veut quelque chose de plus fin. Papi Lucien préférait l’autre, mais il mangeait celle-ci aussi.',
    butternutCompote:
        'En compote, le butternut est si doux qu’on met à peine de sucre. Ton père l’appelait « la compote qui ne ment pas ». Je ne sais pas d’où il tenait ça.',
    blackberryJam:
        'Les mûres, on les cueille en se griffant les bras et en jurant à voix basse. La confiture qui en sort vaut toutes les égratignures. C’est le prix du bonheur.',
    blackberryTart:
        'Une tarte aux mûres, les doigts violets, la bouche violette, le tablier violet. On ne peut pas la manger discrètement. Papi Lucien a essayé. Il n’y est pas arrivé.',
    blackberryIce:
        'La glace aux mûres a un vert sombre dans les feuilles et un violet profond dans le bol. On dirait un coin de forêt qu’on aurait fait fondre.',
    blackberryJuice:
        'Le jus de mûre tache tout, sauf les souvenirs. Ceux-là restent d’un beau violet sur les doigts d’enfant, longtemps après la fin de l’été.',
    blackberryLiqueur:
        'La liqueur de mûre, on la garde pour les soirs de fête, dans un petit verre. Ton oncle disait qu’elle « réconcilie les familles ». Il la servait toujours en premier aux cousins fâchés.',
    blackcurrantJelly:
        'La gelée de cassis est presque noire, un peu acide, et elle se fige en un clin d’œil si on rate le moment. Il faut surveiller la casserole sans la quitter des yeux.',
    blackcurrantSorbet:
        'Un sorbet au cassis, très froid, très acide, très sucré. C’est ce qu’on mange pour se remettre d’un mauvais moment. Ou d’un bon, d’ailleurs.',
    blackcurrantTart:
        'La tarte au cassis, il faut la dorer sans la brûler. J’ai raté la première, brûlé la deuxième, et le troisième gâteau s’est mangé tout seul. Ça arrive.',
    cassisCream:
        'La crème de cassis, c’est la boisson du kir. Papi Lucien en mettait une larme dans le vin blanc et déclarait qu’il était devenu bourguignon. Il n’a jamais quitté la ferme.',
    cassisPastilles:
        'Les pâtes de fruits au cassis, on les roule dans le sucre, une par une. Ton cousin les compte avant et après. Il y en a toujours une de moins, et il a toujours une explication.',
    hempCloth:
        'La toile de chanvre est rude au début, puis douce à force de lavages. Ma grand-mère disait que c’était comme les gens : il faut du temps pour les adoucir.',
    hempRope:
        'La corde de chanvre, on la reconnaît à son odeur d’herbe sèche. Ton grand-père en avait toujours un bout dans la poche, « au cas où ». Au cas où quoi ? Il n’a jamais précisé.',
    hempOil:
        'L’huile de chanvre est verte, avec un goût de noisette. On l’utilise froide, sur une salade, jamais pour frire. C’est ma règle, et je ne l’explique pas.',
    toastedHemp:
        'Les graines de chanvre grillées sont croquantes, un peu salées, et on les avale sans compter. J’en laisse un bol près du poêle. Il se vide, comme par magie.',
    hempBread:
        'Le pain aux graines de chanvre est un peu sombre, très parfumé. Ton père refusait de le goûter avant d’avoir vu la croûte. Il a changé d’avis à la deuxième bouchée.',
    hempBag:
        'Un cabas en chanvre, solide, simple, qui ne se plaint jamais du poids des courses. Je l’emmène au marché depuis trente ans, et il tient encore. On ne peut pas en dire autant de moi.',
    espadrilles:
        'Des espadrilles en chanvre, légères comme des chaussons de danse. Papi Lucien en portait été comme hiver, et se plaignait des pieds froids en janvier. On ne l’a jamais convaincu.',
    hempSoap:
        'Le savon au chanvre est vert pâle, il sent l’herbe et le miel. Je l’offrais à la fête des mères, des pères, des cousins, des voisins, et à moi-même. Il y en a toujours eu assez.',
    hempLead:
        'Une longe en chanvre, souple et solide. Jules la tresse lui-même, en parlant à ses chevaux. Il prétend qu’ils comprennent. Je crois qu’il a raison.',
});

// ---------------- 1.31 : les nouveaux arbres ----------------
Object.assign(CARNET, {
    plumTart:
        'Les quetsches, il faut attendre qu’elles soient bien ridées pour la tarte, sinon elles sont aigres. Papi Lucien les goûtait « pour vérifier » jusqu’à ce qu’il n’en reste plus pour la tarte.',
    plumJam:
        'La confiture de prunes, on la fait dans la grande bassine en cuivre, avec toute la famille autour pour dénoyauter. Ton oncle disait qu’il avait « la main pour ça ». Il avait surtout un seau pour les noyaux.',
    driedPlums:
        'Les prunes séchées, on les met dans un bocal avec un peu de thé tiède. Ça les gonfle et ça les parfume. Ma mère disait que c’était le seul remède connu contre la mauvaise humeur.',
    plumBrandy:
        'L’eau-de-vie de quetsche brûle la gorge et réchauffe le cœur. On en servait un doigt aux invités qui s’attardaient. Ils ne s’attardaient jamais très longtemps debout.',
    magretPlums:
        'Un magret aux quetsches, c’est le plat du dimanche des jours de fête. Ton père a voulu le trancher lui-même. Je l’ai laissé faire, et j’ai ressorti une deuxième assiette.',
    mandarinJuice:
        'Le jus de mandarine, on le presse juste avant de le boire, sinon il perd son éclat. Les enfants le buvaient en faisant la grimace aux pépins. Moi aussi, un peu.',
    mandarinMarmalade:
        'La marmelade de mandarine est plus douce que celle d’orange, et plus rapide à faire. Papi Lucien la mettait sur du pain grillé, puis sur sa moustache. Il n’a jamais compris comment.',
    mandarinCake:
        'Le gâteau à la mandarine sent l’hiver et les marchés de Noël. Ton grand-père en volait une part pendant que je regardais ailleurs. Je regardais ailleurs exprès.',
    chocMandarins:
        'Les mandarines confites au chocolat, on les offre à Noël dans une jolie boîte. Ou bien on les mange avant, dans la cuisine, en cachette. Chez nous, c’était la deuxième solution.',
    grapefruitJuice:
        'Le pamplemousse, c’est amer, c’est acide, c’est rose, et on l’aime ou on ne l’aime pas. Papi Lucien l’aimait avec du sucre, ce qui, dit-il, « n’est plus vraiment aimer le pamplemousse ».',
    grapefruitMarmalade:
        'La marmelade de pamplemousse est un peu amère, et c’est tant mieux. La vie aussi, parfois, et ça n’empêche pas de la tartiner sur du pain frais.',
    grapefruitSorbet:
        'Un sorbet au pamplemousse, c’est ce qu’on sert au milieu d’un grand repas pour « faire le trou ». Ton grand-père disait que le trou, chez lui, était toujours très profond.',
    grapefruitTart:
        'La tarte au pamplemousse est fine, acidulée, un peu osée. J’en ai fait pour une voisine très stricte. Elle a pris un deuxième morceau et n’a jamais voulu le reconnaître.',
    pomegranateJuice:
        'Éplucher une grenade, c’est tout un art : on la coupe, on la tape avec une cuillère, et les graines tombent. Ton cousin a fini avec du rouge jusqu’aux oreilles. On dirait qu’il en est fier.',
    grenadine:
        'La grenadine, on la servait aux enfants dans un grand verre d’eau fraîche, avec une paille. Ils croyaient boire du sirop magique. Ils avaient raison.',
    magretPomegranate:
        'Les graines de grenade sur le magret, c’est joli comme un vitrail. Ton père a dit qu’il n’osait plus manger. Quelques secondes plus tard, il avait fini.',
    pomegranateSorbet:
        'Le sorbet à la grenade est rouge profond, presque violet. On le sert dans de petites coupes, comme pour un anniversaire de dignitaire. Ou de cousine.',
    roastedPistachios:
        'Les pistaches grillées, on les ouvre avec l’ongle, une par une. Papi Lucien en faisait une pile de coques sur la table, comme une muraille. On l’a laissé gagner à chaque partie.',
    pistachioOil:
        'L’huile de pistache est verte et rare, un filet suffit pour une salade. Je la garde dans le placard du haut, derrière les confitures. Pas pour la cacher. Pour qu’elle dure.',
    pistachioIce:
        'La glace à la pistache, la vraie, n’est pas vert fluo mais d’un petit vert doux, presque beige. Ton père, enfant, trouvait que « ce n’est pas assez vert ». Il a changé d’avis.',
    pistachioNougat:
        'Le nougat aux pistaches, on le coupe en petits cubes avec un grand couteau. Ça colle, ça croque, et on en retrouve des morceaux dans les poches pendant des mois.',
    pistachioFinancier:
        'Les financiers aux pistaches ont la forme d’un petit lingot, comme le gâteau des banquiers. Papi Lucien disait qu’il mangeait ses économies, un par un.',
    dragonJuice:
        'Un fruit du dragon, c’est rose dehors, blanc dedans, avec des petits points noirs. Ton cousin a cru que c’était périmé. Je lui ai expliqué que non. Il a goûté, puis redemandé.',
    dragonSmoothie:
        'Le smoothie dragon et mangue est d’un rose qui tire l’œil de tous les voisins. Ils passent devant la fenêtre en ralentissant. Je leur en sers un, évidemment.',
    dragonSorbet: 'Le sorbet au fruit du dragon est d’une couleur impossible, presque trop belle pour être mangée. Ça ne m’a jamais retenue, ni les enfants.',
    exoticTartlet:
        'Une tartelette exotique, avec des tranches de fruit du dragon en rosace. Ton père a dit qu’elle ressemblait à un bijou. Il l’a mangée en trois bouchées, comme tous les bijoux.',
    roastedCashews:
        'Les noix de cajou grillées, il ne faut jamais les manger crues : la coque brûle les doigts. Ma voisine l’a appris à ses dépens. Elle m’en parle encore.',
    cashewButter:
        'Le beurre de cajou, doux, un peu sucré, qui colle au palais. Papi Lucien le mangeait à la cuillère devant la télévision. Ce n’était pas très élégant, mais il avait raison.',
    cashewRice:
        'Le riz sauté aux noix de cajou, c’est un plat de passage, de ceux qu’on prépare quand on rentre tard. Ton père l’appelle « le dîner de secours ». Il est toujours excellent.',
    cashewBrittle:
        'Le croquant de cajou est un caramel dur plein de noix, qu’on casse au marteau. Papi Lucien en cassait toujours un peu plus que nécessaire, pour avoir des morceaux à goûter.',
});

// ---------------- 1.32 : les nouvelles cultures de l'île ----------------
Object.assign(CARNET, {
    taroChips:
        'Les chips de taro sont violettes, fines, un peu sucrées. Ton père en a goûté une et a demandé si on avait « fait fondre un bonbon ». Il a vidé le bol.',
    taroCoconut:
        'Le taro au lait de coco, c’est le plat qu’on m’a appris sur l’île, assise sur un tronc, les pieds dans le sable. Papi Lucien disait que le sable donnait le goût. Il avait peut-être raison.',
    taroFritters:
        'Des beignets de taro, dorés dehors, tendres dedans. Ils disparaissent aussi vite qu’on les sort de l’huile. Je les compte, par principe. Je me trompe toujours.',
    taroCake:
        'Le gâteau de taro est d’un beau violet pâle. Ma voisine a cru que j’avais mis du colorant. J’ai juste mis du taro. Elle m’a demandé la recette en secret.',
    turmericPowder:
        'La poudre de curcuma colore tout : les doigts, le plan de travail, la nappe, le chat de la voisine. On en garde un peu pour les grands jours, et pour les taches qui s’expliquent mal.',
    goldenMilk:
        'Le lait d’or, avec un peu de miel et de poivre. On le boit chaud, le soir, en regardant les étoiles. Ton grand-père disait que ça soignait tout, sauf l’ennui. Mais l’ennui n’existait pas chez nous.',
    yellowRice:
        'Le riz jaune au curcuma est beau comme un petit soleil dans l’assiette. Les enfants le mangent sans discuter. C’est la seule recette dont je puisse dire ça.',
    pickledTurmeric:
        'Le curcuma mariné pique, parfume et teinte le bocal en jaune pour des années. On le reconnaît de loin dans la cave. C’est mon bocal-phare.',
    roastedPeanuts:
        'Les cacahuètes grillées, on les mange en regardant le feu. Papi Lucien faisait des piles de coques sur la table, puis disait que c’était le vent. Il n’y avait pas de vent.',
    peanutOil:
        'L’huile d’arachide chauffe bien et ne fume pas. Pour les beignets, c’est la meilleure. Je ne dis pas ça pour faire plaisir à l’huile : je dis ça pour les beignets.',
    peanutButter:
        'Le beurre de cacahuète colle au palais, à la cuillère, au couteau, aux doigts. Ton petit cousin l’a trouvé « meilleur que du chocolat ». Il avait déjà du chocolat sur le menton.',
    peanutBrittle:
        'Le croquant aux cacahuètes, on le casse en morceaux irréguliers avec le marteau de la cuisine. Ça fait un bruit de chantier. C’est ce qui annonce le goûter.',
    chocPeanuts:
        'Les cacahuètes enrobées de chocolat, on les offre dans de petits sachets. On en mange trois en route. Puis le sachet est à moitié vide. Puis on en refait.',
    redBeanRice:
        'Les haricots rouges au riz, c’est un plat modeste qui nourrit beaucoup de monde. Ton grand-père disait que c’était la cuisine des gens qui ont de la patience. Il n’en avait pas, mais il en mangeait.',
    canRedBeans:
        'Les haricots rouges en conserve, on les ouvre un jeudi soir de flemme, avec du riz et un peu d’oignon. C’est simple, c’est bon, et ça rend les jeudis meilleurs.',
    redBeanPaste:
        'La pâte de haricots rouges sucrée m’a été apprise par une dame japonaise, à l’arrêt d’un train. Elle m’a donné une cuillère, j’ai dit merci. Je n’ai jamais oublié la recette.',
    dorayaki:
        'Les dorayaki sont deux petits pancakes qui tiennent une confiture de haricots rouges comme un secret. Papi Lucien a cru qu’il s’agissait de pâté. Il a goûté, il a rougi, il en a repris.',
    chiliPowder:
        'La poudre de piment des îles, il suffit d’une pincée. Une de plus, et les larmes arrivent. Papi Lucien en mettait deux pour faire croire qu’il était courageux. Il pleurait discrètement dans son mouchoir.',
    rougail:
        'Le rougail de tomate, on le pile au mortier avec l’oignon, le piment et un peu de gingembre. On l’étale sur du riz blanc. Les voisins viennent exprès à l’heure du repas.',
    hotSauce:
        'La sauce pimentée, on la sert dans un petit pot, avec une petite cuillère, et une consigne : « Doucement ». Personne n’écoute jamais. Ensuite tout le monde demande de l’eau.',
    spicedRum:
        'Le rhum épicé au piment réchauffe l’hiver et les voix. On le sert en tout petit verre, accompagné d’un grand verre d’eau. Les invités prennent surtout le grand verre.',
    aloeGel:
        'Le gel d’aloe vera, frais, vert, froid sur la peau. Après un coup de soleil à la plage, c’est le meilleur geste du monde. Papi Lucien en a eu un par saison, et une plante par coup.',
    aloeSoap:
        'Le savon à l’aloe vera est doux comme du beurre et sent le matin. Je le garde pour les peaux fragiles. Surtout les nôtres, après les travaux de la ferme.',
    soothingCream:
        'La crème apaisante, au creux de la main, sur les mains gercées d’hiver. Ton père a dit qu’elle sentait trop bon pour un homme. Il en a repris trois fois.',
    aloeLimeJuice:
        'Le jus d’aloe vera et citron vert est frais, un peu gluant, et très bon pour les gens qui croient aux bienfaits. Je crois aux bienfaits. Et aussi au sucre, que je rajoute en cachette.',
    driedHibiscus:
        'Les fleurs d’hibiscus séchées font le plus beau thé rouge du monde. Il suffit de les laisser tremper cinq minutes, et la tasse devient rubis. Ton grand-père a dit que c’était de la magie. C’est de la botanique.',
    bissap: 'Le bissap, c’est la boisson rouge qu’on boit très froide, sucrée, un peu acide. Un voisin sénégalais m’en a servi un jour de grande chaleur. J’ai bu le pichet entier. Il m’a donné la recette en riant.',
    hibiscusJam:
        'La confiture d’hibiscus est d’un rouge sombre, presque violet, et acidulée comme un bonbon. Je la mets sur du pain frais, avec une pointe de beurre. C’est le goûter de ceux qui aiment les surprises.',
    hibiscusSorbet:
        'Le sorbet à l’hibiscus a une couleur qui fait lever les têtes. Papi Lucien a demandé si c’était de la betterave. On lui a dit non. Il a répondu « dommage », puis il a repris une cuillère.',
    patchouliEssence:
        'L’huile essentielle de patchouli, il en faut une goutte. Une seule. La première fois, j’en ai mis dix : toute la maison a senti l’île pendant une semaine. Les voisins aussi.',
    patchouliPerfume:
        'L’eau de parfum au patchouli sent la terre mouillée, le bois et un peu le voyage. Ton grand-père disait qu’elle sentait « les années soixante-dix ». Je ne sais pas ce que c’est, mais ça me plaît.',
    patchouliCandle:
        'La bougie au patchouli, on l’allume le soir, quand la maison est calme. Elle parfume l’entrée, le salon et le chat. Le chat n’a pas donné son avis.',
    patchouliSachet:
        'Les sachets de patchouli, on les glisse dans les armoires, entre les draps. Ça éloigne les mites et ça parfume le linge. Ma tante Berthe en mettait partout, jusque dans les chaussures.',
});

// ---------------- 1.33 : les poissons et le lagon ----------------
Object.assign(CARNET, {
    gudgeonFry:
        'La friture de goujons, on la mange avec les doigts, debout près de la poêle. Papi Lucien comptait chaque poisson. Il en volait toujours un de plus que lui-même.',
    gudgeonLemon:
        'Les goujons au citron, c’est la recette des jours où la pêche n’a rien donné d’autre. Elle est devenue la meilleure. Personne n’en parle à voix haute, de peur que le poisson l’entende.',
    smokedGudgeon: 'Les goujons fumés pendent en rang dans la cheminée. Ton père dit qu’on dirait des chaussettes. Il en a mangé dix chaussettes ce soir-là.',
    whitefishMeuniere:
        'Le lavaret meunière, avec un beurre qui chante dans la poêle. Un monsieur du lac m’a dit que c’était le plus beau poisson d’eau douce. Il ne l’avait jamais goûté chez moi.',
    smokedWhitefish:
        'Le lavaret fumé a la chair rose et douce comme un petit secret. On le sert en fines tranches, avec du pain de seigle. Le silence est total pendant les premières bouchées.',
    whitefishTartare:
        'Le tartare de lavaret, coupé au couteau, avec une échalote et un filet de citron. Tante Berthe a dit que c’était cru. Je lui ai dit que c’était frais. Elle a repris une assiette.',
    whitefishLeek:
        'Le lavaret aux poireaux, un jour d’hiver, avec la crème qui nappe tout. On se croirait dans une carte postale de chalet. Même le chien lève le nez.',
    grilledTuna:
        'Le thon grillé, saisi une minute de chaque côté, rose au milieu. Papi Lucien prétendait en avoir pêché un plus gros que sa barque. Il ne l’avait jamais ramené.',
    cannedTuna:
        'Le thon en boîte, on en garde toujours deux au fond du placard, pour les soirs sans idées. Ce sont les soirs où on a le plus d’idées, finalement.',
    tunaTartare:
        'Le tartare de thon, avec l’avocat et un trait de citron vert. On me l’a servi un jour à la mer, tout petit dans une grande assiette. Je l’ai fait en plus grand, par principe.',
    tunaPoke:
        'Le poke bowl, un jeune du village me l’a décrit comme « une salade qui a réussi dans la vie ». Je ne l’ai pas contredit. J’ai juste demandé s’il en voulait encore.',
    friedSquid:
        'Les calamars frits sont dorés, croustillants, et disparaissent par poignées. Ton cousin les appelle « les anneaux magiques ». Il n’y a plus d’anneaux magiques à la fin du plat.',
    stuffedSquid:
        'Les calmars farcis, une sorte de patience en forme de poisson. On les ferme avec un cure-dent, on les laisse mijoter dans la sauce tomate. Le résultat vaut le dérangement.',
    squidSalad:
        'La salade de calamars, citronnée, fraîche, avec des tomates bien rouges. C’est l’été dans un bol. On la sert avec du pain, pour la sauce, évidemment.',
    skateBlackButter:
        'La raie au beurre noir est un plat de grand-mère, de grand-père, de toute la famille depuis toujours. On dit « noir », mais il doit être noisette. Papi Lucien le laissait toujours aller un peu trop loin.',
    skateMustard:
        'La raie à la moutarde, avec une crème épaisse et quelques câpres de notre jardin... quand il y en a. Cette fois, il n’y en avait pas, et c’était bon quand même.',
    skateSoup:
        'La soupe de raie est une soupe d’hiver, de ces soupes qui font grimper la vapeur jusqu’aux vitres. On y trempe du pain en silence, en écoutant la neige.',
    bakedBream:
        'La dorade au four, avec des pommes de terre et du citron, c’est le dimanche à la maison. Elle arrive dans son plat, entière, et tout le monde s’installe pour la regarder.',
    herbBream:
        'La dorade grillée aux herbes, parfumée comme un jardin tout entier. Ma voisine a dit qu’elle sentait le sud. J’ai dit que ça sentait la cuisine. Elle a répondu : « C’est pareil. »',
    breamCeviche:
        'Le ceviche de dorade, c’est du poisson cuit par le citron vert tout seul. Papi Lucien était persuadé que c’était de la magie. Il a refusé de me laisser lui expliquer le contraire.',
    grilledOctopus:
        'Le poulpe grillé, tendre dedans et croustillant dehors. On le bat un peu avant, paraît-il. Papi Lucien le tapait sur un rocher. J’ai un maillet de cuisine pour ça, c’est moins romantique.',
    octopusProvencale:
        'Le poulpe à la provençale mijote des heures dans la tomate et l’ail. Toute la maison a une odeur de vacances. On n’est pas en vacances. On s’en fiche.',
    octopusSalad:
        'La salade de poulpe avec des pommes de terre, on la sert tiède, au bord de la terrasse. Un voisin italien m’a juré que c’était fidèle. Je l’ai cru, il a pris du rab.',
    octopusOil:
        'Le poulpe à l’huile se garde longtemps dans son bocal doré. On l’ouvre pour les amis qui arrivent sans prévenir. Il y en a toujours assez, pour l’instant.',
    grilledSpinyLobster:
        'La langouste grillée, avec un beurre à l’ail qui coule. On la mange rarement, et ce n’est pas par économie : c’est parce qu’une fête, ça se prépare.',
    vanillaSpinyLobster:
        'La langouste à la vanille, une idée venue des îles. J’ai hésité, j’ai goûté, j’ai pleuré un peu. Ton grand-père a juste dit « encore ». C’est la plus belle critique que j’aie reçue.',
    spinyBisque:
        'La bisque de langouste, longue à faire, courte à manger. On la sert dans des tasses, pour les grandes occasions. Il y a toujours quelqu’un pour demander si c’est de la soupe. Il y a toujours quelqu’un pour répondre « non ».',
    snapperLime:
        'Le vivaneau au citron vert, avec du riz blanc, c’est la cuisine du lagon. On le mange les pieds dans le sable, même quand on est à la maison, pieds dans le tapis.',
    creoleSnapper:
        'Le vivaneau à la créole, avec le piment des îles, l’oignon et la tomate. Il pique juste assez pour faire dire « oh ! » et pas assez pour faire pleurer. Papi Lucien disait qu’il en fallait plus.',
    snapperCeviche: 'Le ceviche de vivaneau, avec un cube de mangue pour la douceur. Les enfants le prennent pour un dessert. Je ne les détrompe pas.',
    mahiPineapple:
        'Le mahi-mahi à l’ananas, doré, sucré et salé à la fois. Un cuisinier de passage a dit que c’était audacieux. J’ai dit que c’était un mardi. On a mangé.',
    mahiPoke:
        'Le poke de mahi-mahi, avec de la mangue, du riz et du soja. C’est un plat de couleurs. Même ceux qui n’aiment pas le poisson regardent leur assiette avec respect.',
    smokedMahi:
        'Le mahi-mahi fumé a une belle couleur d’or ancien. On le coupe en tranches épaisses et on l’offre, enveloppé dans une feuille de bananier. C’est un cadeau qui se dit tout seul.',
    mahiTacos:
        'Les tacos de mahi-mahi, avec l’avocat et le citron vert. On les mange à deux mains, en se tachant, en riant. C’est la seule recette où l’on a le droit de se salir.',
});

// ---------------- 1.34 : le comptoir et la cave ----------------
Object.assign(CARNET, {
    hempTisane:
        'La tisane de chanvre sent l’herbe coupée et le calme. On la boit le soir, sur le banc, après avoir tout rangé. Papi Lucien la trouvait « un peu verte ». Il en a repris tous les soirs.',
    mandarinTea:
        'Le thé à la mandarine, avec une cuillère de miel, c’est la tasse des premiers froids. Les enfants viennent se coller contre le poêle, le nez dans la vapeur orangée.',
    chicoryCoffee:
        'Le café de chicorée, noir, amer et rond. On en buvait quand le vrai café était trop cher, ou trop loin. Ça me rappelle les matins de ma grand-mère, et sa cafetière émaillée.',
    macchiato:
        'Un macchiato, c’est un expresso avec une toute petite nuée de lait posée dessus. Gaston dit que c’est « juste pour tacher ». Il en commande deux, pour bien tacher.',
    frappe: 'Le café frappé, bien froid, avec un nuage de lait. On le boit à la paille, en été, les pieds dans une bassine d’eau. Ma voisine prétend que ça rafraîchit les idées aussi.',
    spicedCoffee:
        'Le café épicé, avec un peu de gingembre et du miel. Il réchauffe les mains et le dos. Papi Lucien disait qu’il le sentait jusque dans les bottes.',
    hibiscusTea:
        'Le thé à l’hibiscus est d’un rouge profond, acide et doux à la fois. On le sert dans la plus belle tasse. Même les gens pressés s’arrêtent un instant pour le regarder.',
    munster:
        'Le munster a une croûte orangée et une odeur qui annonce la couleur. On dit qu’on l’entend arriver avant de le voir. On le mange avec des pommes de terre chaudes et du cumin.',
    cantal: 'Le cantal est un grand fromage de montagne à la pâte ferme, un peu piquante quand il vieillit. On le coupe en gros morceaux, avec du pain de campagne. On ne chipote pas.',
    valencay:
        'Le valençay est une petite pyramide de chèvre couverte de cendre. Il paraît qu’il a perdu sa pointe un jour, pour contenter un empereur. Moi, je le prends tel quel, avec un verre de blanc.',
    drySausage:
        'Le saucisson sec pend dans la cave, la fleur blanche sur le boyau, ficelé comme un cadeau. Ton père en coupe de fines rondelles. Il dit toujours « juste une ». Il dit ça depuis quarante ans.',
    coppa: 'La coppa est un morceau de cou de porc séché longtemps, marbré de gras fin. On la tranche très mince, comme du papier. On croit qu’on n’en veut pas beaucoup. On en veut beaucoup.',
    alpineFlowerCheese:
        'Le fromage aux fleurs d’alpage est pressé avec des fleurs séchées de la montagne : lavande, génépi, un peu de ciel. Chaque tranche ressemble à un pré en été. On le garde pour les grands jours.',
});

// ---------------- 1.35 : les nouveaux animaux ----------------
Object.assign(CARNET, {
    poachedPigeonEggs:
        'Les œufs de pigeon pochés sont minuscules et il en faut trois pour faire un vrai déjeuner. Papi Lucien les mangeait sur du pain grillé en prétendant que c’étaient des œufs de colombes de la paix. Il y a pire comme prétexte.',
    squabPeas:
        'Le pigeonneau rôti aux petits pois, c’est le plat du dimanche chez ma grand-mère, avec la nappe brodée. Le pigeonneau tient dans la main, et pourtant toute la famille le partageait. On appelait ça la leçon de générosité.',
    pigeonPastilla:
        'La pastilla de pigeon, sucrée et salée, saupoudrée de sucre glace et de cannelle. Une voisine voyageuse m’a dit qu’on la mangeait avec les doigts. Je lui ai fait confiance, j’ai fait du ménage après.',
    pigeonPie:
        'Le pigeon en croûte arrive doré à table, avec une cheminée au sommet pour la vapeur. Ton père dit toujours qu’il faut le regarder avant de le couper. Il le regarde dix minutes. Je coupe.',
    smokedSquab:
        'Les pigeonneaux fumés pendent près de la cheminée avec les jambons. On dirait des petites cloches de bois. Le chat les regarde longtemps, sans jamais y toucher. Quelle éducation.',
    pigeonTerrine:
        'La terrine de pigeon se garde au frais, dans son bocal, avec une feuille de laurier. On la sert à l’apéritif, avec des cornichons. Les premières bouchées sont silencieuses, les secondes sont des compliments.',
    guineaOmelette:
        'L’omelette aux œufs de pintade est petite, ferme, d’un jaune profond. La pintade pond en cachette, et il faut chercher dans les orties. Chaque œuf trouvé est une victoire.',
    guineaMimosa:
        'Les œufs de pintade mimosa, avec un nuage de jaune émietté dessus. Ma tante Berthe appelait ça « les œufs en fleurs ». Elle en mettait partout, même sur la table de Noël.',
    guineaCider:
        'La pintade rôtie au cidre, avec des pommes qui fondent. Elle est un peu sèche, la pintade, si on l’oublie. Alors on l’arrose, on la surveille, on lui parle. Elle ne répond pas, mais elle comprend.',
    guineaCabbage:
        'Le chou farci à la pintade est le plat qu’on prépare un jour de pluie, quand tout le monde est de mauvaise humeur. Une heure plus tard, tout le monde sourit. C’est le chou, je crois.',
    smokedGuinea:
        'La pintade fumée a un parfum de bois et de grande cuisine d’autrefois. On la découpe en fines lamelles, sans trop en dire. Chez nous, les secrets se mangent.',
    guineaRillettes:
        'Les rillettes de pintade, étalées sur du pain grillé, un soir d’été, dans le jardin. Papi Lucien disait : « Il n’y a pas meilleure musique. » Il parlait du bruit de la cuillère dans le bocal.',
    pheasantScramble:
        'Les œufs brouillés de faisan, avec des champignons et un peu de crème. Un chasseur de passage m’en a offert six, en rougissant. Je les ai cuisinés avec soin. Il est revenu le lendemain.',
    pickledPheasantEggs:
        'Les œufs de faisan marinés dans leur bocal sont de petites boules brunes qui font peur aux enfants. Une fois qu’ils y ont goûté, ils en redemandent. Il faut juste savoir attendre.',
    pheasantApples:
        'Le faisan rôti aux pommes est le plat des grandes occasions de l’automne. On met les pommes tout autour, comme une couronne. Le faisan, lui, a l’air content de poser.',
    pheasantPate:
        'Le pâté de faisan en croûte se tranche au couteau bien aiguisé, comme un gâteau. On y trouve toujours une petite surprise : une noisette, une olive, un grain de poivre. Papi Lucien comptait les surprises.',
    smokedPheasant:
        'Le faisan fumé garde une plume au bout de la queue, pour qu’on se souvienne de son élégance. Je l’épingle près de la porte de la cave. Les visiteurs demandent s’il est vivant.',
    pheasantTerrine:
        'La terrine de faisan est dense, parfumée au vin rouge, avec un petit goût de forêt. On la mange à la fin de l’automne, quand les feuilles tombent dans l’assiette. Elles sont bienvenues.',
    yakCheese:
        'Le fromage de yack est tendre, un peu fumé, avec un goût de grand air. Un voyageur m’a raconté qu’on le séchait au soleil, là-haut, avec les drapeaux de prière. J’ai mis un petit drapeau sur le mien, par politesse.',
    yakTomme:
        'La tomme de yack vieillit dans la cave à côté des autres, sans se plaindre. Elle a une croûte grise et un cœur couleur de beurre. Quand on la coupe, on respire la montagne.',
    yakYogurt:
        'Le yaourt de yack est épais et un peu acidulé. Avec un filet de miel, c’est un dessert de montagne. Ton petit cousin a dit qu’il avait mangé un nuage. Je n’ai pas démenti.',
    yakStew:
        'Le ragoût de yack mijote des heures dans le gros faitout, avec des carottes et des pommes de terre. Les soirs d’hiver, il tient chaud aux mains, aux cœurs et aux conversations.',
    yakMomos:
        'Les momos au yack sont de petits chaussons plissés vapeur, que l’on mange du bout des doigts. J’ai mis trois heures à apprendre le pli. Ton grand-père a dit qu’il y avait de l’art là-dedans.',
    driedYak:
        'Le yack séché est une viande dure comme du cuir, qu’on mâche longtemps, doucement, en regardant au loin. C’est une nourriture de marcheurs. Ça ne se mange pas pressé.',
    giantOmelette:
        'L’omelette géante est faite avec un seul œuf d’autruche, ce qui laisse rêveur. Toute la famille peut en manger et il en reste. On l’a servie à quatorze, un dimanche. Le chat a eu sa part.',
    giantPavlova:
        'La pavlova géante, avec un seul blanc d’œuf d’autruche, ressemble à un nuage tombé du ciel. On la décore de myrtilles, qui font des petites taches bleues. On n’ose pas la couper.',
    ostrichQuiche:
        'La quiche d’autruche est légère, haute et dorée. On l’a servie pour la fête du village, et la cuisinière de la mairie m’a demandé la recette. Je lui ai donné la moitié. L’autre moitié reste mon secret.',
    grilledOstrich:
        'Le filet d’autruche grillé est maigre, rouge, sans prétention. Papi Lucien l’a pris pour du bœuf. Il a demandé de quelle vache il s’agissait. J’ai dit : « Une grande. »',
    ostrichCarpaccio:
        'Le carpaccio d’autruche, en tranches fines comme du papier, avec de l’huile et du citron. Le cuisinier de passage a dit qu’il n’avait jamais vu ça. Je lui ai promis qu’il le reverrait.',
    driedOstrich:
        'L’autruche séchée se découpe en lanières, comme le bœuf, et se glisse dans la poche. On la mâche pendant les longues marches. L’autruche, elle, n’a jamais marché si loin.',
    mohairYarn:
        'Le fil de mohair est doux et gonflé, avec un petit halo de poils. Ma tante Berthe disait que le mohair ne se tricote pas, il se caresse. Elle avait raison, elle avait toujours raison, c’était fatigant.',
    dyedMohair:
        'Le mohair teint est d’un rose si vif qu’on dirait des bonbons. Les voisines en voulaient toutes. J’en ai gardé deux pelotes pour moi, parce qu’il faut bien.',
    mohairPlush:
        'La peluche en mohair est un petit ours tout doux. Je l’ai faite pour le petit dernier du village. Il l’a serrée si fort qu’il a fallu le déshabiller pour la lui reprendre au bain.',
    mohairScarf:
        'L’écharpe en mohair est légère comme l’air mais chaude comme un feu de cheminée. Elle fait deux fois le tour du cou, avec la frange qui chatouille. Les enfants disent qu’on dirait un nuage rose.',
    mohairSweater:
        'Le pull en mohair gratte un tout petit peu au début, puis plus du tout. On l’enfile les matins d’hiver, devant la fenêtre givrée. Il sent la chèvre, c’est un compliment.',
    mohairPlaid:
        'Le plaid en mohair se plie en quatre sur le fauteuil. Quand on s’y glisse, on a l’impression que le monde est devenu plus petit et plus gentil. C’est exactement ce qu’on lui demande.',
});

// ---------------- 1.37 : le château et ses vignes ----------------
Object.assign(CARNET, {
    guineaWine:
        'La pintade au vin, ma grand-mère la mijotait le dimanche avec les champignons du matin. Elle disait que le vin ne se boit pas seulement : il se donne aussi aux bêtes, pour les remercier. Mon grand-père, lui, remerciait la bouteille.',
    beefBourguignon:
        'Le bœuf bourguignon, ça se prépare la veille, et ça se mange le lendemain. Ça ne se discute pas. Papi Lucien soulevait le couvercle toutes les dix minutes « pour vérifier » et il en était à moitié vide quand les invités arrivaient.',
    eggsMeurette:
        'Les œufs en meurette, c’est des œufs pochés dans une sauce au vin rouge, avec des lardons et du pain frotté à l’ail. Une voisine de Bourgogne m’a dit que c’était un plat de pauvres. Elle en a repris trois fois.',
    winePears:
        'Les poires au vin, on les laisse tremper toute la nuit et elles en ressortent rouges jusqu’au cœur, comme des enfants qui ont couru l’hiver. On les sert tièdes. Papi Lucien buvait le sirop après, « pour ne pas gaspiller ».',
    candiedGrapes:
        'Les raisins confits, c’est la patience dans un bocal. On les cuit tout doucement dans le sucre, sans jamais les brusquer. Ma grand-mère disait que c’était le seul sujet sur lequel elle n’avait jamais perdu son calme.',
    grapeJelly:
        'La gelée de raisin se fait à la fin des vendanges avec les grappes trop petites pour le pressoir. Elle brille comme un vitrail. On l’étale sur du pain et on regarde la lumière à travers la tartine, comme des enfants.',
    zanderWine:
        'Le sandre au vin blanc, c’est le poisson du lac et la bouteille de la cave réunis dans la même poêle. Papi Lucien disait qu’ils se connaissaient depuis toujours et qu’il fallait juste les présenter.',
    marcBrandy:
        'Le marc, on le distille avec ce qui reste du pressoir : les peaux, les pépins, les rafles. Rien ne se perd à la ferme. Même les restes finissent par avoir du caractère. Ça réchauffe, et ça réveille aussi les souvenirs.',
    cognac: 'Le cognac dort des années dans le chêne et il en ressort couleur de vieux cuivre. On ne le boit pas vite. On le réchauffe dans la paume, on le respire, et on se tait. C’est le seul moment où Papi Lucien se taisait.',
    kir: 'Le kir, c’est Papi Lucien qui l’a fait connaître à la ferme : une larme de cassis dans le vin blanc. Il prétendait que c’était pour les grandes occasions. Il y avait une grande occasion presque tous les jeudis.',
    strawWine:
        'Le vin de paille se fait avec des raisins couchés sur la paille pendant des semaines, jusqu’à ce qu’ils soient presque des raisins secs. Il en sort si peu qu’on le sert dans de petits verres. On a le droit de ne pas le partager.',
    mulledWine:
        'Le vin chaud sent l’orange, le miel et le feu de cheminée. Ma grand-mère en préparait une grande marmite pour la veillée, et les voisins arrivaient comme par hasard, juste au bon moment. Ils étaient toujours là au bon moment.',
});

// ---------------- 1.50 : la cuisine de l'oasis ----------------
Object.assign(CARNET, {
    semolina:
        'La semoule, c’est du blé dur moulu gros, ni farine ni grain. Idris la roule entre ses paumes avec un peu d’eau, et elle devient couscous. Moi, la première fois, elle est devenue colle.',
    rasElHanout:
        'Ras el-hanout veut dire « la tête de la boutique » : le meilleur mélange de l’épicier. Yasmine en met vingt-sept épices, et elle refuse de dire lesquelles. Je l’ai vue sourire quand j’ai deviné le cumin.',
    harissa:
        'La harissa, c’est du piment, de l’ail, du cumin et de l’huile d’olive écrasés ensemble. Papi Lucien en a mis une cuillère entière sur sa première tartine. Il a pleuré, puis il en a repris, « pour comprendre ».',
    preservedLemon:
        'Les citrons confits passent un mois dans le sel, en jarre, et en ressortent tendres comme des bonbons. Il ne faut pas les ouvrir avant. Ta grand-tante Simone soulevait le couvercle tous les deux jours, et ses citrons n’ont jamais été prêts.',
    datePaste:
        'La pâte de dattes, c’est juste des dattes écrasées, sans rien d’autre : elles sont déjà assez sucrées. On en fourre les gâteaux. Gaston en mange à la cuillère en disant qu’il « vérifie la qualité ».',
    jujubeSyrup:
        'Le sirop de jujube est rouge sombre et sent la pomme cuite. Yasmine dit qu’il calme la toux et qu’il fait dormir. Chez nous, il faisait surtout dormir Marcel, qui en mettait dans son thé du soir.',
    bitterMarmalade:
        'La confiture de bigarades est amère, et c’est tout son charme. Les Anglais en mettent sur leurs tartines depuis des siècles. Ta grand-tante Simone disait qu’une confiture qui ne pique pas un peu, c’est de la compote qui se donne des airs.',
    sesameOil:
        'L’huile de sésame sent les graines grillées. Trois gouttes suffisent à parfumer tout un plat. La première bouteille, je l’ai utilisée pour frire des beignets ; toute la maison a senti la fête foraine pendant une semaine.',
    tahini: 'Le tahini, c’est la crème de sésame, épaisse et un peu amère. Seul, il ne paie pas de mine ; avec du sucre, il devient halva ; avec des pois chiches, il devient houmous. Un ingrédient modeste qui rend service à tout le monde, comme Marcel.',
    orangeBlossomWater:
        'L’eau de fleur d’oranger se distille au printemps, quand les orangers amers fleurissent. Une cuillère dans une pâte à crêpes, et la cuisine sent le jardin d’un palais. Ma mère en mettait une goutte derrière les oreilles, le dimanche.',
    camelCheese:
        'Le fromage de chamelle est blanc, frais et un peu salé. Le lait de chamelle caille mal, alors il faut de la patience. Idris dit que c’est comme le dromadaire lui-même : il fait tout, mais à son rythme.',
    smen: 'Le smen, c’est du beurre clarifié qu’on laisse vieillir en pot, parfois des années. Il sent fort, presque le fromage. Dans les familles d’Idris, on en enterre un pot à la naissance d’une fille, et on l’ouvre à son mariage.',
    lben: 'Le lben, c’est du lait fermenté, aigrelet et frais, qu’on boit avec le couscous. Papi Lucien a cru que le lait avait tourné et l’a donné au chat. Le chat, lui, a tout compris.',
    berberRug:
        'Un tapis berbère raconte une histoire : chaque losange, chaque zigzag a un sens. Celui de ma cousine Odile a quarante ans et on marche dessus tous les jours. Il a vu passer trois chiens, deux déménagements et un baptême.',
    caravanBlanket:
        'La couverture de caravane se pose sur le dos du dromadaire, sous la charge. Elle est épaisse, rayée, et elle sent un peu la bête. Le soir, au bivouac, on s’enroule dedans, et le désert devient chaud comme une cuisine.',
    kesra: 'La kesra est une galette de semoule cuite à sec, contre la paroi du four. Elle se déchire à la main, jamais au couteau. Idris dit qu’un couteau sur le pain, ça porte malheur ; Gaston dit que ça fait surtout des miettes.',
    cuminBread:
        'Le pain plat au cumin se mange tiède, avec un filet d’huile d’olive. Le cumin chauffé sent la terre après l’orage. Ton grand-père, qui n’aimait « rien d’étranger », en a mangé quatre en disant qu’ils étaient ratés.',
    msemen: 'Le msemen, c’est une crêpe feuilletée pliée en carré, cuite à la poêle avec du beurre. On la plie, on l’étale, on la replie. La première fois, j’ai fait un carré de colle ; la troisième fois, Yasmine a applaudi.',
    sesameBread:
        'Le pain au sésame a une croûte qui craque et des graines partout, sur la table, dans les poches, dans le chat. On en retrouve encore une semaine après. C’est le pain qui laisse des souvenirs.',
    dateBread:
        'Le pain aux dattes est doux sans sucre ajouté : les dattes s’en chargent. On le sert au petit déjeuner avec du lben. Marcel le trouve « trop bon pour être sain » et en reprend pour vérifier.',
    batbout:
        'Le batbout est un petit pain moelleux qui gonfle comme une poche dans le four. On l’ouvre et on le garnit de ce qu’on veut. Les enfants y mettent de la confiture ; Gaston y met de la harissa, et le regrette à chaque fois.',
    lemonTajine:
        'Le tajine de pintade au citron confit mijote doucement sous son couvercle pointu, qui renvoie la vapeur dans le plat. Rien ne sèche, tout fond. Ma voisine dit que c’est le seul plat qui sent bon depuis le jardin.',
    vegTajine:
        'Le tajine de légumes, c’est ce qu’il y a dans le potager, rangé en étoile, et le ras el-hanout qui fait le reste. Idris le pose au milieu de la table, et on mange tous dans le même plat. On se parle plus, comme ça.',
    couscous:
        'Le couscous du vendredi, chez Idris, c’est tout un cérémonial : la semoule cuit trois fois à la vapeur, au-dessus du bouillon. Il faut toute la matinée. Papi Lucien appelait ça « la messe des légumes ».',
    chakchouka:
        'La chakchouka, ce sont des œufs pochés dans une sauce de tomates et de poivrons, servis dans la poêle. On trempe le pain dedans. Ta grand-tante Simone en faisait au réchaud, dans la 2 CV, au milieu du désert.',
    harira: 'La harira est une soupe de tomates, de lentilles et de pois chiches, avec plein de coriandre. On la sert le soir pendant le ramadan, pour rompre le jeûne. Elle tient au corps comme une couverture.',
    keftas: 'Les keftas sont des boulettes de viande au cumin et à la coriandre, grillées sur des brochettes. On les mange avec les doigts, dans du pain. Gaston en a fait griller trente pour quatre personnes ; il n’en est pas resté une.',
    dateTajine:
        'Le tajine aux dattes et aux amandes est sucré-salé : la viande fond, les dattes caramélisent, le smen relève le tout. Marcel a dit que c’était bizarre, de la viande sucrée. Il a saucé le plat jusqu’à le faire briller.',
    camelCouscous:
        'Le couscous au lait de chamelle, c’est le repas des caravaniers : de la semoule, du lait, des dattes, et c’est tout. Idris dit que ça suffit pour marcher deux jours. Moi, ça me suffit pour faire la sieste.',
    gazelleHorns:
        'Les cornes de gazelle sont de petits croissants de pâte fine fourrés d’amandes et de fleur d’oranger. Il faut les manier comme des oiseaux, sinon elles cassent. Les miennes avaient la forme de cornes de vache, mais elles étaient bonnes.',
    halva: 'La halva se coupe en tranches, elle s’effrite en fils, elle fond sur la langue. Du tahini et du sucre, rien d’autre. Mon père en rapportait de la foire, enveloppée dans du papier gras, et on la partageait au millimètre.',
    makrout:
        'Le makrout est un losange de semoule fourré à la pâte de dattes, frit puis trempé dans le miel. Ça colle aux doigts, ça colle aux dents, ça colle au cœur. Yasmine dit qu’on en compte un par invité, puis trois.',
    baklava:
        'Le baklava, c’est des feuilles de pâte fines comme du papier à cigarette, des pistaches et du miel. Il en faut quarante couches. La première fois, j’en ai fait six, et Papi Lucien a dit « c’est très bien, ça se mange plus vite ».',
    chebakia:
        'La chebakia est une fleur de pâte frite, plongée dans le miel et couverte de sésame. On en fait des montagnes pour les fêtes. Il faut un an de pratique pour réussir les pétales ; il faut une seconde pour en manger une.',
    nougat: 'Le nougat aux amandes se coupe au couteau chaud, en tranches blanches pleines d’amandes. Dans le Sud, on en fait aussi à Montélimar, avec du miel de lavande. Idris dit que le sien est meilleur. Je n’ai pas voulu me fâcher.',
    stuffedDates:
        'Les dattes fourrées, on les ouvre, on retire le noyau, on met une amande à la place. C’est tout, et c’est parfait. On les offre avec le thé à la menthe à tous ceux qui passent la porte.',
    loukoum:
        'Les loukoums tremblent quand on pose l’assiette, parfumés à la fleur d’oranger et roulés dans le sucre glace. On en a toujours sur le menton. Ma tante Berthe en cachait une boîte dans sa table de nuit, « pour les insomnies ».',
    honeyJujubes:
        'Les jujubes au miel, ce sont des petits fruits rouges confits dans le miel, qu’on garde tout l’hiver. Yasmine en donne un aux enfants enrhumés. Les enfants du village sont étrangement souvent enrhumés quand elle passe.',
});

// ---------------- 1.53 : la cuisine du Grand Nord ----------------
Object.assign(CARNET, {
    ryeFlour:
        'La farine de seigle est grise, lourde, et sent la cave et la terre. Elle ne fait pas de pain léger : elle fait du pain qui tient au corps. Mon grand-père disait que le blé nourrit, mais que le seigle réchauffe.',
    seaBuckthornOil:
        'L’huile d’argousier est orange vif, presque rouge, et tache tout ce qu’elle touche. Tuomas dit qu’en hiver, une cuillère le matin vaut un poêle. Ma tante Colette en a mis sur une tartine : elle a gardé les doigts orange jusqu’à Pâques.',
    reindeerCheese:
        'Le fromage de renne est ferme, blanc, un peu salé. Il se garde bien et se coupe en tranches qui font un petit bruit sous la dent, comme un pas dans la neige fraîche. Tuomas en emporte toujours un morceau dans sa poche, par prudence.',
    grilledCheese:
        'Le fromage grillé, on le passe au feu jusqu’à ce qu’il soit tacheté de brun, puis on pose dessus une cuillère de chicoutai. Salé, sucré, chaud, froid, tout y est. Ingrid dit que c’est le seul dessert qui sert aussi de plat.',
    reindeerKefir:
        'Le lait fermenté de renne est épais, acidulé, presque piquant. On le boit à jeun, en grimaçant un peu, et on se sent fort pour la journée. Mamie Odette dit que ça ressemble à son yaourt de 1974, mais en plus courageux.',
    cloudberryLiqueur:
        'La liqueur de chicoutai est dorée, douce, avec un petit goût de miel et de forêt. On la sert dans de minuscules verres, pour les grandes occasions : un mariage, un baptême, ou le retour du soleil.',
    rowanSpirit:
        'L’eau-de-vie de sorbier est claire, sèche, un peu amère, avec un parfum de baies qu’on n’a pas mangées. Mon oncle Raymond dit qu’un petit verre chasse le rhume. Il dit la même chose du pastis.',
    qiviutScarf:
        'Le qiviut est cinq fois plus chaud que la laine de mouton, et se laisse tisser en une écharpe qui ne pèse rien. On ne la porte pas pour avoir chaud : on la porte pour oublier qu’on a eu froid.',
    qiviutHat:
        'Un bonnet en qiviut ne gratte jamais, ne rétrécit jamais, et ne se perd pas : il est trop précieux pour qu’on l’oublie. Ma cousine Odile en a eu un pour ses quarante ans, et elle le porte aussi l’été.',
    qiviutBlanket:
        'Sous une couverture en qiviut, on dort bien, même quand le blizzard secoue les volets. Ingrid dit qu’elle en a une qui a plus de cent ans, et qu’elle n’a jamais connu son âge à la chaleur.',
    antlerCarving:
        'Le bois de renne se grave à la pointe fine : des spirales, des flocons, parfois un petit renne. Chaque bois est unique, comme une empreinte. Tuomas les accroche au-dessus de sa porte, pour qu’on sache qu’il est chez lui.',
    antlerKnife:
        'Le manche en bois de renne ne glisse pas, même mouillé, même gelé. Tuomas coupe tout avec le sien : le pain, la corde, la viande, et une fois, une conversation un peu longue.',
    antlerPendant:
        'Un pendentif taillé dans un bois de renne, avec une petite pépite au centre : on le porte contre la peau, et il se réchauffe vite. Ma tante Colette dit que ça ne fait pas de miracle, mais que ça tient compagnie.',
    spruceSyrup:
        'Le sirop d’épicéa se fait avec les pousses tendres du printemps, vert pâle, au goût de résine sucrée. En cuillère, il soigne la gorge ; sur des crêpes, il soigne tout le reste.',
    gravlax:
        'Le gravlax, c’est du saumon cru, enterré sous du sucre, du sel et des branches d’épicéa pendant trois jours. Il en sort rose, ferme et parfumé. Autrefois, on l’enterrait vraiment : d’où son nom, qui veut dire « saumon de la tombe ».',
    cloudberryIce:
        'La glace au chicoutai est jaune pâle, onctueuse, un peu acide. On la mange dehors, quand il gèle : Ingrid dit que la glace n’a jamais la même saveur au chaud. Elle n’a pas tort, mais ses doigts bleus la contredisent.',
    ptarmiganPasta:
        'Les pâtes aux œufs de lagopède sont d’un jaune pâle, presque ivoire, avec de petits points bruns. Elles sont fines comme des cheveux d’ange et ne collent jamais. Chaque œuf pèse trois fois rien, alors il en faut beaucoup.',
    ryeBread:
        'Le pain de seigle noir est dense, humide, un peu aigre. Une tranche suffit pour une marche de deux heures. Tuomas le coupe en tranches si fines qu’on voit à travers, puis en mange cinq.',
    karelianPie:
        'La tarte de Carélie est une petite barque de seigle remplie de riz au lait, qu’on badigeonne de beurre à l’œuf. On la mange chaude, avec du beurre dessus : oui, encore du beurre. Ingrid dit que c’est la seule recette où trop de beurre n’existe pas.',
    pulla: 'La pulla est une brioche tressée, parfumée à la cardamome, saupoudrée de sucre en grains. On la sert avec le café, toujours, à toute heure. Chez Ingrid, l’odeur sort par la cheminée : les voisins arrivent avant la fin de la cuisson.',
    seedRye:
        'Le pain de seigle aux graines croque sous la dent : tournesol, lin, un peu de sésame. Il rassasie, il craque, et il fait des miettes partout. Mamie Odette trouve que c’est un pain qui se venge de ceux qui le mangent trop vite.',
    nordicFlat:
        'Le pain plat nordique est fin, mou, un peu élastique. On l’enroule autour d’un morceau de fromage, ou on le plie en quatre pour essuyer l’assiette. Mon père disait que le meilleur pain, c’est celui qu’on peut manger sans s’asseoir.',
    lingonPastry:
        'La pâtisserie aux airelles est un carré de pâte feuilletée, des baies rouges au centre, un peu de sucre glace. L’acide des airelles réveille le beurre : c’est un équilibre qu’on ne sait pas expliquer, mais qu’on sait reconnaître.',
    cloudberryTart:
        'La tarte au chicoutai est orange doré, lisse, brillante. Les baies fondent sous la dent, un peu aigres, un peu miel. Tuomas dit que c’est de l’or qui se mange. Ingrid dit que c’est plus cher.',
    ryeCookies:
        'Les biscuits de seigle au miel sont bruns, un peu durs, très parfumés. Ils se gardent des semaines et se trempent dans tout : le lait, le café, la soupe. Ma tante Colette en a cassé une dent, et elle ne regrette rien.',
    eggPie: 'La tourte aux œufs de lagopède est dorée, ronde, avec une petite cheminée au centre. Chaque part cache un œuf entier, moucheté de brun. On la mange tiède, avec du beurre. Mamie Odette a trouvé ça « trop sérieux pour un dimanche ». Elle en a repris deux fois.',
    salmonSoup:
        'La soupe de saumon est crémeuse, parfumée à l’aneth et au poivre. Pommes de terre, oignons, gros morceaux de poisson. On la mange en hiver, avec du pain de seigle, devant un poêle. Il n’y a pas d’autre façon officielle.',
    mushroomSoup:
        'La soupe de champignons des bois sent la forêt, l’humus et le beurre noisette. On y met les cèpes, les girolles, ce qu’on a trouvé. Ma tante Colette y a mis un jour quelque chose qu’elle n’avait pas vérifié : on ne parle plus de ce jour-là.',
    ryePorridge:
        'La bouillie de seigle est grise, épaisse, tiède, avec une noix de beurre et quelques baies rouges. C’est le petit-déjeuner de ceux qui ont une longue journée devant eux. Mamie Odette trouve que ça ressemble à du ciment, mais du bon.',
    lingonSoup:
        'La soupe d’airelles est rouge vif, acidulée, servie chaude ou froide. On la mange en entrée, pour le goût, ou en dessert, pour la couleur. Ingrid dit que c’est la seule soupe qu’on peut servir à un enfant en l’appelant « confiture liquide ».',
    lingonStew:
        'Le ragoût de bœuf aux airelles est brun, mijoté longtemps, avec de petites baies rouges qui éclatent dans la sauce. Ça se mange avec des pommes de terre. Le goût sucré-acide surprend, puis on en redemande. Mon grand-père prétendait qu’il préférait la sauce aux myrtilles, mais il se resservait toujours.',
    nordicOmelette:
        'L’omelette du Nord est épaisse, dorée, avec des champignons et un œuf de lagopède par personne. On la mange avec une tranche de pain noir et une cuillère de crème. Ingrid la prépare pour les gens qui ont froid et qui ne le disent pas.',
    kalakukko:
        'Le kalakukko, c’est un pain de seigle farci de poisson et de lard, cuit des heures dans le four doux. On le coupe comme un gâteau. À l’intérieur, tout a fondu ensemble : le pain mange le poisson, le poisson parfume le pain. Un seul morceau fait un repas.',
    butterPotatoes:
        'Les pommes de terre au beurre sont petites, jaunes, bouillies avec la peau, puis roulées dans une noix de beurre fondu. C’est simple, c’est bon, et ça n’a jamais déçu personne. Ma cousine Odile en mange avec un seul couvert : la main.',
    cloudberryJam:
        'La confiture de chicoutai est dorée, un peu grumeleuse, parfumée comme un pollen d’été. On en met sur les crêpes, le fromage, le porridge, tout. Chaque pot est un petit coffre au trésor, gardé pour l’hiver.',
    lingonJelly:
        'La gelée d’airelles est rouge sombre, translucide, acidulée. Elle accompagne la viande et le pain de seigle. Mon père en mettait sur ses frites, et on lui a pardonné.',
    buckthornLozenges:
        'Les pastilles d’argousier sont orange, acidulées, un peu collantes. On les suce quand il fait froid, pour se réchauffer la gorge et le moral. Tuomas en garde un petit tube dans la poche de son manteau, à côté du couteau.',
    rowanJelly:
        'La gelée de sorbier est rouge brique, un peu amère, très parfumée. Elle se sert avec le gibier, mais aussi avec le fromage de renne. Il faut avoir gelé les baies avant, sinon elles sont trop dures. Ma tante Colette l’a appris à ses dépens.',
    cloudberryCream:
        'La crème de chicoutai est une mousse jaune, légère, parfumée à la cardamome. On la sert en petites coupes, avec une baie entière dessus, comme une cerise. Tuomas a goûté une fois et n’a plus rien dit pendant dix minutes. C’est le plus beau compliment.',
    berryPaste:
        'La pâte de baies est dense, sucrée, un peu acide, qui se coupe en petits cubes. On la mange en grignotant, au coin du feu, sans se rendre compte qu’on en est à son quinzième morceau. Ma cousine Odile a battu un record : vingt-trois.',
    spruceCandy:
        'Les bonbons à l’épicéa sont verts, parfumés, un peu résineux. Ils se glissent dans la poche pour la gorge, et dans la bouche pour la forêt. Mamie Odette dit qu’ils ont le goût d’un sapin de Noël, mais en plus aimable.',
    buckthornHoney:
        'L’argousier au miel, c’est des baies orange conservées dans un miel clair, qui prend leur couleur et leur acidité. Une cuillère dans le thé chaud, et on a quinze ans de moins. Du moins, pendant la tasse.',
});

// 1.54 : les boissons de l'oasis
Object.assign(CARNET, {
    desertTea:
        'Le thé du désert se sert en trois verres. Le premier est amer comme la vie, le deuxième doux comme l’amour, le troisième léger comme la mort : c’est ce qu’on dit là-bas. Et on le verse de très haut, pour la mousse et pour le panache.',
    dateTea:
        'Le thé à la datte, c’est un thé noir où l’on a laissé fondre deux dattes. Pas besoin de sucre. Idris en boit un à chaque pause, à l’ombre du palmier, et il prétend que ça fait pousser les dattes plus vite.',
    jujubeTisane:
        'La tisane de jujube est rouge, douce, un peu acidulée. On la boit le soir pour bien dormir. Mamie Odette en met une cuillère de miel et jure qu’elle ne rêve plus que de jardins.',
    bitterOrangeTea:
        'La bigarade est trop amère pour se manger, mais un trait de son jus dans le thé, avec du miel, c’est tout un parfum d’orangeraie. On la presse sans pitié : plus elle est pressée, plus elle se tait.',
    dateCoffee:
        'Les noyaux de datte, grillés et moulus, font un café sans café. Une pincée de coriandre, et ça sent le feu de camp du désert. Je ne dis pas que c’est le meilleur, je dis qu’on y revient.',
    sesameMilk:
        'Le lait de sésame glacé, c’est des graines moulues, fouettées avec du lait de zébu et beaucoup de glaçons. Un goût de noisette, blanc comme une dune, avec un petit sable de graines au fond du verre.',
    camelDate:
        'Le lait de dromadaire aux dattes se boit tiède, à la fin de la caravane. On dit qu’une tasse suffit pour traverser une journée de sable. Les dromadaires, eux, n’en demandent jamais : ils ont déjà tout compris.',
    saffronMilk:
        'Le lait safrané est doré comme un coucher de soleil sur les dunes. Trois filaments de safran, pas un de plus : il faut les doser à la goutte. Le jour où on en met quatre, Idris fait une drôle de tête.',
});

// 1.55 : les boissons du Grand Nord
Object.assign(CARNET, {
    ryeCoffee:
        'Le café de seigle, c’est du grain grillé et moulu, noir comme la nuit polaire. Tuomas le boit sans rien dedans, debout devant le poêle. Il dit que le vrai café existe, mais qu’il est loin, et que le seigle, lui, ne gèle jamais.',
    spruceTea:
        'Le thé aux pousses d’épicéa sent la forêt après la neige. Les pousses sont tendres, un peu citronnées, et le miel arrondit tout. Ingrid dit que c’est la seule tisane où l’on boit un sapin sans lui faire de mal.',
    lingonTisane:
        'La tisane d’airelles est rouge sombre, acidulée, vive. On la boit après la neige, quand les doigts ne répondent plus. Une cuillère de sucre, pas plus : l’airelle aime qu’on lui tienne tête.',
    cloudberryInfusion:
        'Le chicoutai, c’est l’or du Nord, et son infusion a la couleur d’une aurore. On la verse de haut dans les verres, comme pour la montrer. Elle sent un peu la framboise, un peu l’abricot, et beaucoup la tourbière.',
    buckthornHot:
        'L’argousier chaud, c’est des baies orange pressées avec du miel, réchauffées sans bouillir. Acide, vitaminé, orange vif : une tasse et on a chaud jusqu’aux oreilles. Les petits font la grimace, puis en redemandent.',
    rowanTea:
        'Le thé glacé au sorbier, on le sert dehors, avec la glace du marché d’Ingrid. Les baies rouges lui donnent une pointe amère qu’on apprend à aimer. Dans le Nord, un thé glacé a de l’avance : ici, il est déjà froid dès qu’on le verse.',
    ryeKvas:
        'Le kvas de seigle est une boisson de pain : le seigle fermenté, un peu d’airelle, du sucre. Pétillant, légèrement acide, il se boit bien frais et se partage au traîneau. Mamie Odette dit que c’est de la bière qui aurait fait des études.',
    cardamomMilk:
        'Le lait de renne à la cardamome vient du traîneau : sans lui, pas d’épice. Chaud, épais, un peu sucré, il sent les pains de Noël. On le boit à petites gorgées, avec une couverture sur les genoux.',
});

// 1.100 : les dernières recettes
Object.assign(CARNET, CARNET_100);
Object.assign(CARNET, CARNET_104);

// 1.61 : la pizzeria
Object.assign(CARNET, {
    pizzaVeggie:
        'La pizza du potager, c’est ce qui reste au champ en fin d’été : poivron, courgette, aubergine, tout en tranches. Ton grand-père disait qu’une pizza sans jambon, c’était une tarte. Il en reprenait deux parts.',
    pizzaReine:
        'La reine, jambon et champignons, c’est la pizza du dimanche soir. Les champignons, on les ramassait le matin même ; le jambon venait du cochon de l’hiver. Une reine, oui, mais une reine de chez nous.',
    calzone:
        'La calzone, c’est une pizza pliée en deux comme une lettre. On ne sait pas ce qu’il y a dedans avant de l’ouvrir : du jambon, du fromage, un œuf qui coule. Ton grand-père l’appelait la pizza à surprise, et il trichait en regardant par le bord.',
    pizzaGoatHoney:
        'La chèvre-miel, c’est l’idée de ton grand-père, celle qui a fait fuir les cousins d’Italie. Une base de crème, des rondelles de chèvre, un filet de miel et des noix. Ils avaient tort de partir : c’est devenue la plus demandée du village.',
    pizzaHawaii:
        'L’hawaïenne, avec de l’ananas, fait se disputer toutes les tablées. Tiago en ramène de l’île et la défend comme un drapeau. Moi, je ne dis rien : je mange ma part, et je prends celle de ceux qui râlent.',
    pizzaFourCheese:
        'La quatre fromages, c’est un tour du pays en une part : la tomme qui file, le chèvre qui pique, le bleu qui a du caractère, le comté qui chante. Il faut de la crème et pas de tomate, sinon ils ne s’entendent plus. Une pizza de patience : il faut avoir fait tous les fromages avant.',
    pizzaSavoyarde:
        'La savoyarde, c’est une tartiflette qui aurait pris l’avion pour l’Italie. Pommes de terre, lardons, crème et une moitié de reblochon par-dessus. On la mange quand il neige, et elle tient au corps jusqu’au printemps.',
});

// ---------------- 1.81 : les plats des seconds produits ----------------
Object.assign(CARNET, {
    chickenCream:
        'Le poulet à la crème et aux champignons, c’est le plat du dimanche de ma mère. Elle le mettait sur le feu avant la messe et tout le village savait, en sortant, chez qui il fallait passer.',
    chickenBasque:
        'Le poulet basquaise vient de l’autre bout du pays, là où les poivrons sèchent sur les façades. Odette l’a appris d’une cousine de Bayonne ; elle met toujours un poivron de plus que la recette.',
    smokedChicken:
        'Le poulet fumé, Gaston le fait au bois de hêtre, tout doucement. Il dit que la fumée travaille pendant qu’on fait la sieste. C’est la seule recette où il a le droit de dormir.',
    quailGrapes:
        'Les cailles aux raisins, c’est le plat des vendanges. On les sert le dernier soir, quand les paniers sont rangés et que tout le monde a les mains violettes.',
    quailHoney:
        'Les cailles rôties au miel caramélisent dans le four. Ton grand-père les mangeait avec les doigts et léchait le miel jusqu’aux coudes. Je faisais semblant de ne rien voir.',
    quailTerrine:
        'La terrine de caille se prépare la veille, avec une échalote et un peu de lard. Elle repose une nuit au frais. Le lendemain, on la coupe en tranches épaisses comme un livre de messe.',
    lambGarlic:
        'Le gigot de Pâques se pique de gousses d’ail et cuit avec les premiers petits pois. Marcel le découpe à table, debout, avec le couteau de son père. C’est le seul jour où il fait un discours.',
    navarin:
        'Le navarin, c’est l’agneau qui mijote avec les navets et les carottes du printemps. Son nom vient du navet, pas d’une bataille, même si Marcel soutient le contraire depuis quarante ans.',
    lambLasagna:
        'Les lasagnes d’agneau, c’est Paul qui les a inventées un soir où il restait du gigot. Il a dit que c’était un accident. Depuis, on lui demande des accidents toutes les semaines.',
    brousse:
        'La brousse se fait avec le petit-lait qui reste après le fromage, chauffé avec un peu de lait de brebis. Elle est légère comme un nuage. Dans le Sud, on la mange avec du miel et des figues.',
    wheyBread:
        'Le pain au petit-lait a la mie plus tendre et la croûte plus dorée. Les boulangers d’avant gardaient le petit-lait des fromagers rien que pour ça. Rien ne se perdait.',
    wheySoap:
        'Le savon au petit-lait est doux comme une joue de bébé. Ma grand-mère se lavait le visage avec, et elle n’a jamais eu une ride avant soixante-dix ans. Enfin, c’est ce qu’elle disait.',
    kidMint:
        'Le chevreau rôti à la menthe se mange au printemps, avec des pommes de terre nouvelles. La menthe vient du coin du jardin où elle pousse toute seule, malgré tout ce qu’on fait pour l’arrêter.',
    kidOlives:
        'Le chevreau aux olives mijote longtemps, avec des tomates. C’est un plat de Provence que Margaux a rapporté avec son huile. Elle dit qu’il faut des olives noires, ridées, pas les jolies.',
    kidPie: 'La tourte au chevreau, on la cuit pour les grandes tablées. Une pâte en dessous, une pâte au-dessus, et trois fentes pour que la vapeur s’échappe. Si elle ne s’échappe pas, la tourte gonfle comme un chapeau.',
    hornComb:
        'Le peigne en corne ne fait pas d’électricité dans les cheveux. Ma mère avait le même depuis ses vingt ans, poli par l’usage comme un galet. Il est dans mon tiroir, je n’ai jamais osé m’en servir.',
    hornCardigan:
        'Le gilet à boutons de corne, c’est celui de ton grand-père, couleur mousse. Les boutons ont survécu à trois gilets. On les découd, on les recoud, ils sont éternels.',
    hornKnife:
        'Le couteau à manche de corne tient bien en main, même mouillé. Les bergers en avaient tous un dans la poche, pour le pain, le fromage et le reste. Le mien ne coupe plus, mais je le garde.',
    royalShawl:
        'Le châle royal se tisse avec la toison la plus fine de l’alpaga, la première de l’année. Il est si léger qu’on peut le passer dans une bague. Ingrid dit qu’au Nord on l’offre aux mariées.',
    royalYarn:
        'La pelote royale, c’est la toison filée tout doucement, sans tirer. Elle brille un peu à la lumière, comme du lait. Les tricoteuses du village se la passent comme un trésor.',
    royalDyed:
        'La toison royale teinte en rouge, c’était la couleur des grandes fêtes. On la gardait pour les écharpes de Noël. Un seul brin suffisait à faire sourire quelqu’un.',
    blanquette:
        'La blanquette de veau, c’est la sauce blanche, les carottes et les champignons. Ma mère disait qu’on ne la fait jamais bouillir, sinon elle se fâche. Je ne l’ai jamais vue se fâcher, parce que je surveillais.',
    ossobuco:
        'L’osso buco, c’est le jarret de veau avec l’os au milieu, et la moelle dedans. Paul dit qu’en Italie on la mange avec une petite cuillère. Marcel, lui, se sert du manche de la fourchette.',
    vitello:
        'Le vitello tonnato, c’est du veau froid avec une sauce au thon. Ça paraît bizarre, et puis on y goûte et on en reprend. Paul en fait tous les étés pour la fête du village.',
    royalCream:
        'La crème à la gelée royale, c’est la nourriture des reines des abeilles mise dans un petit pot. Ta grand-tante Simone en mettait tous les soirs. Elle disait que si ça marchait pour les reines, ça marcherait pour elle.',
    royalSoap:
        'Le savon à la gelée royale sent le miel et la ruche en été. On ne le garde pas dans la salle de bains : on le met dans l’armoire, entre les draps.',
    royalCandy:
        'Les bonbons à la gelée royale, c’est ce que les apiculteurs donnent aux enfants qui ont été sages près des ruches. Moi, je n’ai pas toujours été sage, mais j’en ai eu quand même.',
    zebuTajine:
        'Le tajine de zébu aux pruneaux et aux amandes est sucré-salé, comme tout ce qu’on aime dans l’oasis. Idris le laisse mijoter tout l’après-midi, pendant la sieste des chameaux.',
    zebuSkewers:
        'Les brochettes de zébu au cumin grillent contre l’argile du four. Yasmine dit qu’on les mange avec du pain chaud et un verre de thé. Gaston en a mangé sept, il a dû s’allonger.',
    couscousRoyal:
        'Le couscous royal, c’est la semoule, les légumes, les pois chiches et la viande, tout dans le même plat. On l’appelle royal parce qu’il y a de tout, et qu’on mange comme des rois.',
    mechoui:
        'Le méchoui, c’est l’agneau rôti tout doucement, des heures entières, jusqu’à ce que la viande se détache avec les doigts. Dans l’oasis, on le partage assis par terre, sur un grand tapis.',
    lambApricot:
        'Le tajine d’agneau aux abricots, Yasmine le fait quand les abricots sont mûrs. Elle dit que l’abricot doit fondre, pas rester entier. Marcel dit que c’est de la confiture avec de la viande, et il en reprend.',
    pastilla:
        'La pastilla, c’est une tourte feuilletée, salée dedans et sucrée dessus, avec de la cannelle. La première fois, ton grand-père a cru que c’était un dessert. Il a été très surpris, puis très content.',
    tundraStew:
        'Le ragoût de la toundra mijote avec du seigle et des baies de genièvre. Tuomas dit qu’il réchauffe jusqu’aux orteils. Au Grand Nord, c’est le plat des soirs où il fait moins trente.',
    juniperRoast:
        'Le rôti au genièvre se cuit dans le poêle de faïence, avec beaucoup de beurre. Ingrid dit que le genièvre, c’est le poivre des gens du Nord. Ça pique un peu et ça sent la forêt.',
    nordPie:
        'La tourte du Grand Nord, c’est de la viande de bœuf musqué et des airelles sous une pâte dorée. On l’emporte en traîneau, enveloppée dans un torchon. Elle est encore tiède en arrivant.',
    ptarmiganLingon:
        'Le lagopède aux airelles est le plat de fête des Lapons. L’oiseau est blanc l’hiver, brun l’été, et rôti toute l’année. Les airelles, c’est pour la couleur sur la table.',
    ptarmiganSoup:
        'La soupe de lagopède se fait avec des pommes de terre et de la crème. Tuomas la sert dans des bols en bois. Il dit qu’une soupe qui ne fume pas n’est pas une soupe.',
    ptarmiganCloudberry:
        'Le lagopède à la chicoutai, c’est l’oiseau du Nord avec la baie la plus rare du Nord. Ingrid dit que la chicoutai se cueille à genoux dans les marais, une à une. Ça vaut bien un plat de fête.',
});
Object.assign(CARNET, CARNET_152);

// ---------------- 1.171 : Les Terres d'Asie (cuisine, artisanat et boissons) ----------------
Object.assign(CARNET, {
    silkKimono:
        'Un kimono de soie légère qui glisse sur les épaules comme de l’eau fraîche. Mei m’a appris à plier les manches sans jamais marquer un pli : j’ai quand même réussi à faire un nœud avec la ceinture.',
    silkiePillow:
        'Un coussin garni de duvet de poule soie : on pose la tête dessus et on a l’impression de dormir sur un nuage d’été. Ton grand-père s’y est assoupi à quatre heures de l’après-midi et n’en est ressorti que pour le dîner.',
    silkieQuilt:
        'Un édredon tout gonflé de duvet de poule soie, léger comme une plume et chaud comme un feu de cheminée. On le secoue à la fenêtre le matin, et toute la vallée voit passer le nuage.',
    goldenSilkParasol:
        'Une ombrelle de soie dorée tendue sur des brins de bambou finement fendus. Sous le soleil des rizières, elle jette une lumière de miel sur les visages : Mei ne sort jamais sans la sienne.',
    goldenObi:
        'Une grande ceinture obi tissée de fil d’or et de soie teinte. Les jours de fête aux lanternes, elle brille presque autant que les lampions au-dessus des terrasses.',
    silkFan:
        'Un éventail de bambou et de soie qui s’ouvre d’un coup de poignet sec. J’ai voulu faire pareil que Mei pour me rafraîchir : j’ai envoyé valser la salière jusque dans le saladier.',
    velvetCarving:
        'Une petite statuette taillée dans le bois de velours du cerf sika. Kenji passe des soirées entières à la polir au chiffon doux jusqu’à ce qu’elle luise comme de l’ivoire tiède.',
    velvetElixir:
        'Un élixir ambré au bois de velours, aux noix de ginkgo et au miel des terrasses. On en boit un dé à coudre au changement de saison : Kenji jure que ça redonne des jambes de vingt ans.',
    umeshu:
        'La liqueur d’ume dort de longs mois en bocal avec du sucre jusqu’à devenir couleur d’ambre clair. Elle est douce, un peu acidulée, et Mei en sert un tout petit verre quand les cerisiers fleurissent.',
    yuzuSorbet:
        'Un sorbet au yuzu et au kumquat qui réveille la langue dès la première cuillerée. C’est frais, vif, presque fleuri : le genre de dessert qui fait taire toute la table d’un seul coup.',
    nashiCider:
        'Le poiré de nashi pétille finement et sent la poire croquante du verger d’Asie. Servi bien frais dans de petits verres en grès, il désaltère mieux que l’eau de la source après les récoltes.',
    velvetAmulet:
        'Une amulette en bois de velours entourée d’un fil de soie dorée et d’une pépite. Dans la vallée de Mei, on l’offre aux voyageurs avant que la jonque ne lève l’ancre pour leur porter bonheur.',
    sikaTofuCheese:
        'Un caillé d’une douceur incroyable, fait au lait de biche sika et parfumé d’un zeste de yuzu. On le mange à la petite cuillère avec une goutte de miel : il fond avant même qu’on l’ait mâché.',
    bambooStirFry:
        'Des pousses de bambou et du pak choï sautés à feu vif dans le wok, juste le temps d’un souffle de sauce soja. Kenji dit que le légume doit encore chanter sous la dent quand il arrive dans le bol.',
    shiitakeNoodles:
        'Des nouilles sautées aux shiitakes qui embaument toute la cour dès que le wok fume. Les champignons boivent la sauce soja comme des éponges et donnent un goût profond qu’on n’oublie pas.',
    lotusCrisps:
        'De fines rondelles de racine de lotus, trouées comme de la dentelle, caramélisées au sésame. Ça craque sous la dent comme un biscuit d’automne : impossible d’en manger une seule sans vider l’assiette.',
    ginkgoRice:
        'Un riz sauté parsemé de noix de ginkgo dorées et d’œuf de poule soie. Les noix ont un petit goût d’amande et de beurre qui surprend toujours les invités de la vallée.',
    bokChoyWok:
        'Du pak choï saisi trois minutes au wok avec du gingembre râpé et un trait de sauce soja. C’est le plat du midi de Mei : simple, brillant, vert tendre, et prêt avant que la bouilloire ne siffle.',
    yuzuDuckWok:
        'Un magret émincé sauté à feu vif avec du jus de yuzu et des pousses de bambou croquantes. Gaston a juré que le canard et l’agrume d’Asie s’étaient attendus pendant trois siècles.',
    fiveSpiceBeef:
        'Du bœuf saisi au wok avec la badiane étoilée rapportée par la jonque et du pak choï croquant. Une seule étoile de badiane parfume toute la cuisine : on dirait un voyage rien qu’à l’odeur.',
    shrimpLotusWok:
        'Des crevettes roses sautées avec des rondelles de lotus et du gingembre frais. Les couleurs dans le wok font penser à un bouquet : c’est aussi joli à regarder que bon à partager.',
    shiitakeTofuWok:
        'Des dés de tofu dorés qui mijotent doucement avec des shiitakes, des pousses de bambou et une étoile de badiane. Un plat tranquille et généreux qui réchauffe les soirs de mousson.',
    silkieFriedRice:
        'Un grand riz sauté aux œufs de poule soie, aux petits pois et aux oignons doux. Les œufs ont un jaune si riche qu’ils colorent chaque grain comme un petit rayon de soleil.',
    shiitakeBao:
        'Des brioches blanches cuites dans le panier de bambou, gonflées comme des nuages et farcies aux shiitakes et au pak choï. On les ouvre encore brûlantes en soufflant dessus pour ne pas se brûler les doigts.',
    lotusDimSum:
        'De petits raviolis pliés à la main, translucides à la vapeur, garnis de racine de lotus et de bambou croquant. Mei les plie en deux secondes chrono ; les miens ressemblent à des chapeaux de gendarme.',
    yuzuFishSteam:
        'Un filet de bar cuit tout doucement à la vapeur dans le panier de bambou, avec des tranches de yuzu et du gingembre. La chair reste nacrée et parfumée : Marcel en a redemandé deux fois.',
    custardSilkie:
        'Un flan salé tout tremblotant aux œufs de poule soie, au lait de sika et aux lamelles de shiitake. On le cuit dans de petits bols au panier vapeur : c’est doux comme de la soie chaude.',
    umeOnigiri:
        'Un triangle de riz tiède roulé au sésame qui cache en son cœur une prune ume bien acidulée. C’est le casse-croûte préféré de Kenji quand il répare les rigoles de bambou en haut des terrasses.',
    longanSteamedBun:
        'Une brioche vapeur toute moelleuse garnie de longanes juteux et d’un voile de sucre. À la sortie du panier de bambou, elle sent le fruit d’été et la pâte chaude : les enfants font la queue devant la porte.',
    ginkgoBroth:
        'Un bouillon clair parfumé aux noix de ginkgo, aux pousses de bambou et aux shiitakes. Kenji le boit dans un grand bol en terre après les journées de pluie : ça remet les idées et l’estomac d’aplomb.',
    nashiSteamPear:
        'Une poire nashi entière étuvée à la vapeur avec du miel et une étoile de badiane. Elle devient translucide et fondante tout en gardant son parfum de verger : le remède de Mei contre les soirées fraîches.',
    bokChoyDumplings:
        'Des gyoza dodus farcis de pak choï, d’ail et de sésame, cuits à la vapeur dans le panier de bambou. On en prépare toujours une grande tablée parce que personne ne s’arrête avant le sixième.',
    yuzuMochi:
        'De petits coussins de pâte de riz gluant, tendres et poudrés, au cœur acidulé de yuzu. Mei les façonne à la main avec un geste si léger qu’on dirait qu’elle roule de la neige fraîche.',
    umeJelly:
        'Une gelée rose pâle de prune ume, claire comme du verre et pleine de peps. On la coupe en petits cubes brillants qu’on sert à l’heure du thé sous les cerisiers.',
    kumquatConfit:
        'Des kumquats entiers confits doucement dans le sucre jusqu’à devenir brillants comme des billes d’or. On croque la peau douce et la pulpe vive en même temps : un vrai feu d’artifice miniature.',
    nashiTart:
        'Une tarte fine aux lamelles de poire nashi rangées en rosace et dorées au beurre. La poire reste croquante sous la pâte feuilletée : Paul le boulanger en a pris note dans son petit carnet.',
    longanPudding:
        'Une crème douce au lait de sika et aux longanes frais, prise tout doucement sans jamais bouillir. C’est fondant, parfumé et léger comme une fin d’après-midi dans la vallée.',
    lotusMooncake:
        'Un gâteau de lune moulé d’un joli motif fleuri, garni de pâte de lotus, de miel et d’œuf de poule soie. On le coupe en petits quartiers pour le partager en regardant la pleine lune se lever sur les rizières.',
    ginkgoSweetSoup:
        'Une soupe sucrée et tiède aux noix de ginkgo et aux longanes, servie dans de petits bols en porcelaine. C’est le dessert d’automne de Mei : réconfortant, délicat, pas trop sucré.',
    kumquatMochi:
        'Un daifuku tout rond qui enferme un kumquat entier dans un lit de pâte de haricots rouges. Quand on le coupe en deux, le cœur orange apparaît comme un petit soleil caché.',
    starAniseCandies:
        'De petits bonbons ambrés au miel et à la badiane étoilée qui parfument la bouche pendant une heure. Kenji en garde toujours une poignée dans sa poche pour les matins de brume au bord du quai.',
    yuzuTea:
        'Un thé vert fumant dans lequel on presse du yuzu frais et une bonne cuillère de miel. Le parfum d’agrume monte tout de suite au nez : c’est la boisson préférée de Kenji après le travail au wok.',
    umeSoda:
        'Une eau pétillante rose clair au jus de prune ume et aux feuilles de menthe fraîche. Ça pétille, c’est acidulé et ça rafraîchit instantanément les après-midi chauds sur les terrasses.',
    lotusInfusion:
        'Une tisane rose pâle aux tranches de lotus et au miel des rizières. Elle a un goût doux et apaisant qui donne envie de s’asseoir sur le bord d’un muret de pierre et d’écouter l’eau couler.',
    kumquatIcedTea:
        'Un grand verre de thé glacé plein de rondelles de kumquat et de glaçons qui tintent. Un peu sucré, un peu vif : les clients du comptoir le commandent dès que le premier rayon de soleil chauffe la vitre.',
    sikaMatcha:
        'Un thé vert fouetté longuement au bambou jusqu’à faire une mousse fine, allongé de lait de sika bien chaud. C’est le petit luxe quotidien de Mei, qui sourit dès qu’elle en sent l’odeur.',
    aniseChai:
        'Un thé corsé infusé à la badiane étoilée, adouci de lait de sika et de miel. Rapportée par la jonque de la soie, la badiane donne à cette tasse un parfum d’épice douce qui réchauffe jusqu’au bout des doigts.',
    // 1.217 : la crique de l'île
    carnivalHat:
        'Une coiffe de carnaval tout en plumes roses, montée sur un bandeau doré. Je l’ai essayée devant la glace, juste pour voir. Le facteur est arrivé à ce moment-là, et depuis il m’appelle « Majesté ».',
    flamingoCustard:
        'Une crème renversée à l’œuf de flamant, avec son chapeau de caramel et de coco râpée. Il faut la retourner d’un coup sec, sans réfléchir. J’ai réfléchi : il a fallu nettoyer le plafond.',
    pinkBoa:
        'Un boa de plumes roses, long comme un bras et demi. Maëva le porte au carnaval, Tiago le lui emprunte le lendemain. Il dit que c’est pour la gorge.',
    coveOmelette:
        'Une omelette baveuse aux crevettes de la crique. Un seul œuf de flamant remplit déjà la moitié de la poêle : on invite toujours quelqu’un, sinon on en mange jusqu’à jeudi.',
    cocoBrush:
        'Une brosse en fibre de coco qui récure tout : les casseroles, le bac de Tiago et les bottes de ton grand-père. Les bottes ont changé de couleur, elles étaient donc marron clair.',
    copraBiscuit:
        'Des petits sablés au copra, dorés sur les bords. Ils font tellement de miettes que les poules m’attendent maintenant devant la porte de la cuisine, à quatre heures précises.',
    hammock:
        'Un hamac tressé en fibre de coco. Pour y monter, tout le monde a sa méthode. Pour en descendre, il n’y en a qu’une, et elle finit dans l’herbe.',
    copraSoap:
        'Un savon au copra parfumé à la fleur de tiaré. La peau est douce, la salle de bains sent les vacances, et le chat, qui n’avait rien demandé, sent les vacances aussi.',
    alizeCake:
        'Un gros gâteau moelleux, couvert de copra comme d’une neige qui ne fond pas. Tiago en a coupé une part « pour goûter ». On a eu juste le temps de sauver l’assiette.',
    nacreComb:
        'Un peigne taillé dans la nacre, avec une fleur de tiaré gravée dessus. Il change de couleur selon la lumière. Mes cheveux, eux, sont restés gris, mais très bien coiffés.',
    nacreBox:
        'Un petit coffret incrusté de nacre, avec une vraie serrure. J’y range mes lettres d’amour. Ton grand-père a demandé la clé : je lui ai dit que c’était lui qui les avait écrites.',
    pearlNecklace:
        'Un collier de perles de la crique. Chacune a demandé des mois de patience à une huître qui ne voulait rien, à part qu’on la laisse tranquille. Je le mets le dimanche, avec beaucoup de respect.',
    carnivalMask:
        'Un loup de carnaval en nacre, avec ses plumes roses sur le côté. Personne ne devait me reconnaître. Tout le village m’a dit bonjour par mon prénom.',
    nacreChimes:
        'Un carillon de nacre à pendre sous l’auvent. Il tinte au moindre souffle, et on sait tout de suite quand le vent tourne. Ou quand le voisin éternue.',
    paint: 'De l’huile de tournesol broyée avec des pigments de betterave et de carotte : la peinture à l’huile de la ferme ne s’écaille jamais, même sous les pluies d’automne.',
    ...CHAMPI_STORIES,
    ...FISH_CARNET_187,
});
