// Source de vérité unique des niveaux de déblocage de Meuh (échelle 1 à 100).
// Remplace les couches historiques en cascade (levels14 → levels18 → levels60 → levels64 → lv80 → lv100).
// Pour changer le niveau d’un produit, d’un animal, d’une machine ou d’une recette, modifier uniquement ce fichier,
// puis vérifier la cohérence avec : node tools/dev/check-levels.mjs
import { LEGACY_LEVELS } from './legacy-levels.js';

export const LEVELS = {
    items: {
    // ---------------- Cultures et arbres (reqLvl) ----------------
        // Niv. 1 — Safran, Blé
        saffron: 1, wheat: 1,
        // Niv. 2 — Carotte, Radis
        carrot: 2, radish: 2,
        // Niv. 4 — Compost, Tomate
        fertilizer: 4, tomato: 4,
        // Niv. 5 — Salade
        lettuce: 5,
        // Niv. 6 — Betterave sucrière, Maïs, Oignon, Ration d’engraissement
        beet: 6, corn: 6, onion: 6, ration: 6,
        // Niv. 8 — Pomme de terre, Navet
        potato: 8, turnip: 8,
        // Niv. 9 — Petits pois, Épinards, Tournesol
        peas: 9, spinach: 9, sunflower: 9,
        // Niv. 10 — Pomme, Concombre, Fève
        apple: 10, cucumber: 10, favaBean: 10,
        // Niv. 11 — Haricots verts
        greenBean: 11,
        // Niv. 12 — Coton, Lavande, Poivron, Fraise
        cotton: 12, lavender: 12, pepper: 12, strawberry: 12,
        // Niv. 13 — Poireau
        leek: 13,
        // Niv. 14 — Panais
        parsnip: 14,
        // Niv. 15 — Basilic, Ail, Poire
        basil: 15, garlic: 15, pear: 15,
        // Niv. 16 — Cerises, Aubergine, Rhubarbe, Thym
        cherry: 16, eggplant: 16, rhubarb: 16, thyme: 16,
        // Niv. 17 — Lin, Échalote
        flax: 17, shallot: 17,
        // Niv. 18 — Lentilles, Potimarron, Framboises, Courgette
        lentil: 18, potimarron: 18, raspberry: 18, zucchini: 18,
        // Niv. 19 — Kiwi, Citron, Citrouille
        kiwi: 19, lemon: 19, pumpkin: 19,
        // Niv. 20 — Sarrasin, Fenouil
        buckwheat: 20, fennel: 20,
        // Niv. 21 — Chou
        cabbage: 21,
        // Niv. 22 — Brocoli, Moutarde
        broccoli: 22, mustard: 22,
        // Niv. 23 — Melon, Mirabelles, Topinambour
        melon: 23, mirabelle: 23, topinambour: 23,
        // Niv. 24 — Chou-fleur, Camomille, Riz
        cauliflower: 24, chamomile: 24, rice: 24,
        // Niv. 25 — Noisette, Menthe
        hazelnut: 25, mint: 25,
        // Niv. 26 — Asperge, Avoine
        asparagus: 26, oat: 26,
        // Niv. 27 — Abricot, Orange
        apricot: 27, orange: 27,
        // Niv. 28 — Soja
        soy: 28,
        // Niv. 29 — Chanvre, Quetsches
        hemp: 29, plum: 29,
        // Niv. 30 — Thé
        tea: 30,
        // Niv. 31 — Chicorée, Pêche
        chicory: 31, peach: 31,
        // Niv. 32 — Raisin, Coing
        grape: 32, quince: 32,
        // Niv. 33 — Houblon, Pastèque
        hop: 33, watermelon: 33,
        // Niv. 34 — Pois chiche
        chickpea: 34,
        // Niv. 35 — Orge, Fèves de cacao, Figue
        barley: 35, cacao: 35, fig: 35,
        // Niv. 36 — Butternut, Piment d’Espelette
        butternut: 36, espelette: 36,
        // Niv. 38 — Mandarines, Wasabi
        mandarin: 38, wasabi: 38,
        // Niv. 39 — Myrtilles, Pamplemousses
        blueberry: 39, grapefruit: 39,
        // Niv. 40 — Banane, Noix de coco, Ananas, Patate douce, Canne à sucre
        banana: 40, coconut: 40, pineapple: 40, sweetPotato: 40, sugarcane: 40,
        // Niv. 41 — Café vert, Citron vert, Mangue, Fruit de la passion, Fleur de tiaré, Vanille
        greenCoffee: 41, lime: 41, mango: 41, passionFruit: 41, tiare: 41, vanilla: 41,
        // Niv. 42 — Mûres
        blackberry: 42,
        // Niv. 43 — Noix
        walnut: 43,
        // Niv. 44 — Châtaigne, Olives
        chestnut: 44, olive: 44,
        // Niv. 45 — Artichaut, Citronnelle
        artichoke: 45, lemongrass: 45,
        // Niv. 47 — Amande
        almond: 47,
        // Niv. 48 — Cannelle, Poivre noir
        cinnamon: 48, peppercorn: 48,
        // Niv. 49 — Cassis
        blackcurrant: 49,
        // Niv. 50 — Grenades
        pomegranate: 50,
        // Niv. 51 — Endive, Pistaches
        endive: 51, pistachio: 51,
        // Niv. 53 — Noix de muscade
        nutmeg: 53,
        // Niv. 58 — Gingembre
        ginger: 58,
        // Niv. 59 — Manioc
        cassava: 59,
        // Niv. 60 — Papaye
        papaya: 60,
        // Niv. 63 — Avocat
        avocado: 63,
        // Niv. 64 — Litchi
        lychee: 64,
        // Niv. 65 — Génépi, Taro
        genepi: 65, taro: 65,
        // Niv. 67 — Fruits du dragon
        dragonfruit: 67,
        // Niv. 68 — Orchidée, Curcuma
        orchid: 68, turmeric: 68,
        // Niv. 69 — Noix de cajou
        cashew: 69,
        // Niv. 70 — Arachide
        peanut: 70,
        // Niv. 71 — Piment des îles, Haricot rouge
        islandChili: 71, redBean: 71,
        // Niv. 72 — Aloe vera
        aloe: 72,
        // Niv. 73 — Goyave
        guava: 73,
        // Niv. 74 — Hibiscus
        hibiscus: 74,
        // Niv. 75 — Patchouli
        patchouli: 75,
        // Niv. 76 — Coriandre, Cumin, Datte, Jujube, Sésame, Sorgho
        coriander: 76, cumin: 76, date: 76, jujube: 76, sesame: 76, sorghum: 76,
        // Niv. 77 — Kaki
        kaki: 77,
        // Niv. 78 — Caroubes, Gousses de tamarin
        carob: 78, tamarind: 78,
        // Niv. 79 — Fruits d’argan, Bigarade, Mûres blanches
        argan: 79, bitterOrange: 79, mulberry: 79,
        // Niv. 80 — Figues de Barbarie
        pricklyPear: 80,
        // Niv. 82 — Cédrats
        citron: 82,
        // Niv. 83 — Chicoutai, Airelles, Seigle
        cloudberry: 83, lingonberry: 83, rye: 83,
        // Niv. 84 — Pommettes
        crabapple: 84,
        // Niv. 85 — Baies de merisier
        birdCherry: 85,
        // Niv. 86 — Pousses d’épicéa
        spruce: 86,
        // Niv. 87 — Baies de genièvre
        juniper: 87,
        // Niv. 88 — Pignons de cembro
        cembro: 88,
        // Niv. 89 — Baies d’aronia, Baies de sureau
        aronia: 89, elderberry: 89,
        // Niv. 90 — Baies de sorbier, Baies d’argousier
        rowan: 90, seaBuckthorn: 90,
        // Niv. 91 — Pousses de bambou, Racine de lotus, Shiitake, Yuzu
        bambooShoot: 91, lotus: 91, shiitake: 91, yuzu: 91,
        // Niv. 92 — Prunes ume
        ume: 92,
        // Niv. 93 — Pak choï
        bokChoy: 93,
        // Niv. 95 — Poires nashi
        nashi: 95,
        // Niv. 96 — Kumquats
        kumquat: 96,
        // Niv. 98 — Longanes
        longan: 98,
        // Niv. 99 — Noix de ginkgo
        ginkgo: 99,
    },

    animals: {
    // ---------------- Animaux (reqLvl) ----------------
        // Niv. 2 — Poule
        chicken: 2,
        // Niv. 4 — Canard
        duck: 4,
        // Niv. 7 — Mouton
        sheep: 7,
        // Niv. 11 — Lapin
        rabbit: 11,
        // Niv. 12 — Oie
        goose: 12,
        // Niv. 14 — Caille
        quail: 14,
        // Niv. 16 — Pigeon
        pigeon: 16,
        // Niv. 18 — Vache
        cow: 18,
        // Niv. 21 — Ruche d’élevage
        bees: 21,
        // Niv. 23 — Dinde
        turkey: 23,
        // Niv. 24 — Chèvre
        goat: 24,
        // Niv. 27 — Cheval
        horse: 27,
        // Niv. 31 — Brebis laitière
        ewe: 31,
        // Niv. 33 — Cochon
        pig: 33,
        // Niv. 34 — Capybara
        capybara: 34,
        // Niv. 37 — Pintade
        guinea: 37,
        // Niv. 43 — Chèvre angora
        mohairGoat: 43,
        // Niv. 44 — Flamant rose
        flamingo: 44,
        // Niv. 46 — Faisan
        pheasant: 46,
        // Niv. 48 — Crabe de cocotier
        coconutCrab: 48,
        // Niv. 49 — Ânesse
        donkey: 49,
        // Niv. 53 — Paon
        peacock: 53,
        // Niv. 55 — Huître perlière
        pearlOyster: 55,
        // Niv. 57 — Bufflonne
        buffalo: 57,
        // Niv. 65 — Autruche
        ostrich: 65,
        // Niv. 68 — Yack
        yak: 68,
        // Niv. 72 — Alpaga
        alpaca: 72,
        // Niv. 80 — Mouton barbarin, Dromadaire
        barbarySheep: 80, dromedary: 80,
        // Niv. 81 — Zébu
        zebu: 81,
        // Niv. 86 — Bœuf musqué, Renne
        muskox: 86, reindeer: 86,
        // Niv. 88 — Lagopède
        ptarmigan: 88,
        // Niv. 94 — Cerf sika, Poule soie, Ver à soie
        sika: 94, silkie: 94, silkworm: 94,
    },

    machines: {
    // ---------------- Machines (reqLvl) ----------------
        // Niv. 2 — Four à pain
        bakery: 2,
        // Niv. 3 — Moulin
        mill: 3,
        // Niv. 6 — Scierie
        sawmill: 6,
        // Niv. 8 — Marmite
        marmite: 8,
        // Niv. 9 — Huilerie
        oilmill: 9,
        // Niv. 10 — Cuisine
        kitchen: 10,
        // Niv. 11 — Forge
        forge: 11,
        // Niv. 12 — Métier à tisser
        loom: 12,
        // Niv. 13 — Fumoir
        smokehouse: 13,
        // Niv. 14 — Poissonnerie
        fishmonger: 14,
        // Niv. 15 — Pressoir
        press: 15,
        // Niv. 16 — Saloir
        saloir: 16,
        // Niv. 17 — Pâtisserie
        pastry: 17,
        // Niv. 18 — Fourneau
        stove: 18,
        // Niv. 19 — Comptoir froid
        deli: 19,
        // Niv. 20 — Atelier de couture
        tailor: 20,
        // Niv. 21 — Laiterie
        dairy: 21,
        // Niv. 22 — Crêperie
        crepery: 22,
        // Niv. 23 — Poterie
        pottery: 23,
        // Niv. 24 — Savonnerie
        soapworks: 24,
        // Niv. 25 — Séchoir à fruits
        dryer: 25,
        // Niv. 26 — Confiserie
        confectionery: 26,
        // Niv. 27 — Atelier de pâtes
        pastaworks: 27,
        // Niv. 28 — Pizzeria
        pizzeria: 28,
        // Niv. 29 — Glacier
        icecream: 29,
        // Niv. 30 — Joaillerie
        jewelry: 30,
        // Niv. 31 — Conserverie
        cannery: 31,
        // Niv. 32 — Comptoir
        counter: 32,
        // Niv. 33 — Brasserie
        brewery: 33,
        // Niv. 35 — Chocolaterie
        chocolatier: 35,
        // Niv. 36 — Malterie
        malthouse: 36,
        // Niv. 37 — Alambic
        still: 37,
        // Niv. 40 — Bar à jus
        juiceBar: 40,
        // Niv. 41 — Pâtisserie des îles
        islandBakery: 41,
        // Niv. 46 — Rhumerie
        rumDistillery: 46,
        // Niv. 52 — Sellerie
        saddlery: 52,
        // Niv. 56 — Teinturerie
        dyeworks: 56,
        // Niv. 58 — Parfumerie
        perfumery: 58,
        // Niv. 61 — Fromagerie d’alpage
        alpineDairy: 61,
        // Niv. 66 — Cuverie
        winery: 66,
        // Niv. 71 — Sucrerie
        sugarmill: 71,
        // Niv. 74 — Emballerie
        emballerie: 74,
        // Niv. 76 — Four en terre
        earthOven: 76,
        // Niv. 79 — Tajine
        tajine: 79,
        // Niv. 80 — Confiserie orientale
        orientalSweets: 80,
        // Niv. 83 — Poêle-four
        tiledStove: 83,
        // Niv. 86 — Chaudron de la taïga
        taigaPot: 86,
        // Niv. 89 — Sucrerie de baies
        berryKettle: 89,
        // Niv. 91 — Wok de fonte
        wok: 91,
        // Niv. 94 — Panier vapeur
        steamer: 94,
        // Niv. 97 — Atelier de douceurs d’Asie
        wagashi: 97,
    },

    decos: {
    // ---------------- Décorations (reqLvl) ----------------
        // Niv. 1
        anchorDeco: 1, appleCart: 1, asiaJunkDeco: 1, bannerAsie: 1, bannerBrasserie: 1, bannerHaras: 1, bannerMiel: 1, bannerMine: 1, bannerNord: 1, bannerOasis: 1, bannerParfums: 1, bannerTextile: 1, banquetTable: 1, casAs: 1, casBandit: 1, casBuis: 1, casCordon: 1, casCoupe: 1, casEnseigne: 1, casGlobes: 1, casRoue: 1, casTirelire: 1, casVache: 1, bigMedal: 1, brewBarrel: 1, bullStatue: 1, castleTower: 1, champagneRack: 1, cheeseWheel: 1, cowbell: 1, easterBunny: 1, fireflyJar: 1, fishTrophy: 1, goldCow: 1, goldenBook: 1, goldenHive: 1, grandFlacon: 1, hammock: 1, honorBarrel: 1, horseRosette: 1, horsevane: 1, jackLantern: 1, lantern: 1, mannequin: 1, minecart: 1, miniChalet: 1, miniLighthouse: 1, miniLoco: 1, museumCrystal: 1, museumFossil: 1, museumTrophy: 1, neighborBench: 1, neonSign: 1, northSled: 1, oldPress: 1, orchardSwing: 1, orchidPot: 1, perfumeFountain: 1, pizzaOven: 1, showjump: 1, showpodium: 1, souqLantern: 1, statue: 1, whitefence: 1, xmasTree: 1,
        // Niv. 5
        birdhouse: 5,
        // Niv. 7
        flowers: 7,
        // Niv. 8
        lightningRod: 8,
        // Niv. 9
        scarecrow: 9,
        // Niv. 12
        hive: 12,
        // Niv. 13
        well: 13,
        // Niv. 14
        duckPond: 14,
        // Niv. 17
        gnome: 17,
        // Niv. 18
        owlBox: 18,
        // Niv. 19
        miniMill: 19,
        // Niv. 24
        flowerArch: 24,
        // Niv. 26
        copperBell: 26,
        // Niv. 28
        oakBench: 28,
        // Niv. 30
        ironLamp: 30,
    },

    upgrades: {
    // ---------------- Améliorations (reqLvl) ----------------
        // Niv. 6
        speed: 6,
        // Niv. 11
        price: 11,
        // Niv. 14
        feeder: 14,
        // Niv. 16
        seeder: 16,
        // Niv. 17
        yield: 17,
        // Niv. 24
        harvester: 24,
        // Niv. 28
        plan: 28,
    },

    recipes: {
    // ---------------- Recettes (lvl) ----------------
        // Niv. 2
        bread: 2,
        // Niv. 3
        feed: 3,
        // Niv. 4
        flour: 4,
        // Niv. 6
        baguette: 6, beam: 6, cornmeal: 6, plank: 6, ration: 6, sugar: 6,
        // Niv. 8
        navarin: 8, turnipBaconTart: 8, turnipSoup: 8,
        // Niv. 9
        roastedSeeds: 9, starch: 9, sunflowerOil: 9,
        // Niv. 10
        favaBread: 10, favaFlour: 10, glazedTurnips: 10, omelette: 10, peasCarrots: 10, sauce: 10,
        // Niv. 11
        cornbread: 11, nail: 11, tools: 11,
        // Niv. 12
        chickenBasque: 12, cottonFabric: 12, down: 12, pineTorch: 12,
        // Niv. 13
        horseshoe: 13, smokedChicken: 13, smokedGudgeon: 13, smokedTrout: 13,
        // Niv. 14
        birchSyrup: 14, bleakFry: 14, cutStone: 14, grilledFish: 14, gudgeonFry: 14, parsnipMash: 14, pondFry: 14, quailHoney: 14, smokedQuailEggs: 14,
        // Niv. 15
        carrotJuice: 15, cloth: 15, jam: 15, juice: 15, lambGarlic: 15, smokedWhitefish: 15,
        // Niv. 16
        angoraYarn: 16, crayfishBisque: 16, duckConfit: 16, eelGreen: 16, gooseConfit: 16, gooseRillettes: 16, pearJuice: 16, pigeonPastilla: 16, rabbitTerrine: 16,
        smokedCatfish: 16, smokedPike: 16, solidOak: 16, tenchHerbs: 16, thymeOil: 16,
        // Niv. 17
        cherryPie: 17, cookies: 17, easterCake: 17, linen: 17, linseedOil: 17, paint: 17, parsnipCake: 17, pie: 17, semolina: 17,
        shallotFougasse: 17, spongeCake: 17,
        // Niv. 18
        cevapi: 18, copperIngot: 18, crate: 18, crepes: 18, driedBeef: 18, ironIngot: 18, moussaka: 18, pistou: 18, potAuFeu: 18,
        potimarronTart: 18, smokedSquab: 18,
        // Niv. 19
        angoraBlanket: 19, cottonThread: 19, fishSoup: 19, gazpacho: 19, gudgeonLemon: 19, kiwiJuice: 19, quailSalad: 19, salad: 19, smokedSalmon: 19,
        whitefishTartare: 19, zanderLeeks: 19,
        // Niv. 20
        birchGingerbread: 20, buckwheatFlour: 20, buckwheatSalad: 20, cider: 20, driedMagret: 20, fishFritters: 20, garlicSoup: 20, gooseLegApples: 20, ironPan: 20,
        lemonade: 20, marinatedBleak: 20, salmonSteak: 20, smokedEel: 20, strawHat: 20, sweater: 20, woolSocks: 20,
        // Niv. 21
        braisedFennel: 21, burbotCider: 21, butter: 21, carpStew: 21, cheese: 21, copperPot: 21, cream: 21, featherDuster: 21, potee: 21,
        potimarronSoup: 21, radishButter: 21, ratatouille: 21, rhubarbTart: 21, saffronBrioche: 21, shallotTatin: 21, whitefishMeuniere: 21,
        // Niv. 22
        angoraMittens: 22, broccoliQuiche: 22, broccoliSoup: 22, forgeLantern: 22, lemonCrepe: 22, lentilSalad: 22, mustardOil: 22, mustardSauce: 22, pochouse: 22,
        rabbitMustard: 22, raspberryCrepe: 22, shallotButter: 22, syrupCrepe: 22, thymeTea: 22, waffles: 22, weathervane: 22,
        // Niv. 23
        clayBowl: 23, crystalVase: 23, eelMatelote: 23, flowerPot: 23, mirabelleTart: 23, munster: 23, pikeTerrine: 23, poachedPigeonEggs: 23, quailGalette: 23,
        salmonTartare: 23, scarf: 23, smokedTurkey: 23, spinachQuiche: 23, stuffedCabbage: 23, teaTowel: 23, topiGratin: 23,
        // Niv. 24
        camomileSoap: 24, camomileTea: 24, cauliflowerGratin: 24, kidPie: 24, lavenderSoap: 24, madeleines: 24, oysterToast: 24, parisGratin: 24, pondTerrine: 24,
        resinCandle: 24, risotto: 24, royalSoap: 24, spinachGalette: 24, sushi: 24, thymeCheese: 24, tshirt: 24,
        // Niv. 25
        crayfishGratin: 25, favaPuree: 25, hazelnutOil: 25, kidMint: 25, lavenderBag: 25, lemonTart: 25, parsnipChips: 25, pillow: 25, prunes: 25,
        ricePudding: 25, smokedSturgeon: 25, taboule: 25, tatin: 25, topiChips: 25, topiSoup: 25, whitefishLeek: 25,
        // Niv. 26
        asparagusMousseline: 26, cantal: 26, caramel: 26, catfishBeurreBlanc: 26, caviar: 26, driedPear: 26, goldfishBowl: 26, gratin: 26, kiwiJam: 26,
        linenShirt: 26, oatCookies: 26, oatFlakes: 26, perfume: 26, popcorn: 26, quiche: 26, squabPeas: 26,
        // Niv. 27
        apricotJam: 27, apricotTart: 27, brush: 27, croissant: 27, driedApricot: 27, friedBleak: 27, goosePasta: 27, honeyPot: 27, oatFlour: 27,
        oatGalette: 27, orangeJuice: 27, oysterGoldSaute: 27, pasta: 27, peasFrench: 27, potimarronGnocchi: 27, quilt: 27,
        lasagna: 27,
        // Niv. 28
        apricotJuice: 28, brioche: 28, dreamcatcher: 28, horsehairBrush: 28, marmalade: 28, mash: 28, peaVeloute: 28, perchMeuniere: 28,
        pizza: 28, pizzaCrayfish: 28, pizzaVeggie: 28, pumpkinPie: 28, soup: 28, soyMilk: 28, soyOil: 28,
        // Niv. 29
        driedPlums: 29, flamiche: 29, gingerbread: 29, hempBag: 29, hempCloth: 29, honeyIce: 29, leekVeloute: 29, melonIce: 29, pikeQuenelles: 29,
        plumTart: 29, raspberrySorbet: 29, strawberryIce: 29, toastedHemp: 29, tzatziki: 29, yogurt: 29, yuleLog: 29,
        // Niv. 30
        amethystRing: 30, bakedBream: 30, bouillabaisse: 30, fennelBass: 30, friedSquid: 30, goldIngot: 30, goldLocket: 30, goldScalePendant: 30, grilledMackerel: 30,
        grilledTuna: 30, lobsterArmoricaine: 30, oysterPinkPasta: 30, pizzaTurkeyEgg: 30, silverIngot: 30, skateBlackButter: 30, witchCandy: 30,
        // Niv. 31
        brousse: 31, buche: 31, canFavaBeans: 31, cauliflowerPie: 31, emeraldBrooch: 31, fruitPaste: 31, peachSorbet: 31, pickledTurnips: 31, rhubarbCompote: 31,
        roastedChicory: 31, rubyBrooch: 31, saffronRisotto: 31, sapphirePendant: 31, strawberryCake: 31, sugarEggs: 31, wheySoap: 31,
        // Niv. 32
        blackTea: 32, candle: 32, candyApple: 32, favaGoatSalad: 32, goatCheese: 32, goldfishMobile: 32, grapeJuice: 32, greenTea: 32, oatBread: 32,
        pigeonPie: 32, porridge: 32, quailGrapes: 32, quinceJelly: 32, quincePaste: 32, royalCandy: 32, sobacha: 32,
        // Niv. 33
        amberBeer: 33, blondBeer: 33, broccoliPasta: 33, chanterelleJar: 33, chanterellePan: 33, cherryBeer: 33, chickenCream: 33, galetteComplete: 33, ham: 33,
        lambLasagna: 33, pizzaReine: 33, rabbitPrunes: 33, rhubarbJam: 33, truffleBrie: 33, watermelonJuice: 33, waxBalm: 33,
        // Niv. 34
        chickpeaFlour: 34, cressSalad: 34, cressSoup: 34, espadrilles: 34, falafel: 34, fruitCandy: 34, goatSoap: 34, hempOil: 34, hempRope: 34,
        lardons: 34, lilyTea: 34, marshmallow: 34, roastedChickpeas: 34, scentedCandle: 34, valencay: 34, vegCouscous: 34,
        // Niv. 35
        asparagusVeloute: 35, barleyCoffee: 35, calzone: 35, cressButter: 35, darkChoc: 35, driedFig: 35, drySausage: 35, hempBread: 35, hempSoap: 35,
        hotChoc: 35, magretPlums: 35, milkChoc: 35, mintIce: 35, plumJam: 35, quailTerrine: 35, ravioli: 35,
        // Niv. 36
        butternutGnocchi: 36, butternutSoup: 36, butternutTart: 36, espelettePowder: 36, hazelnutIce: 36, herbBream: 36, maltAmber: 36, maltBlond: 36, maltBrown: 36,
        mushroomRisotto: 36, paella: 36, piperade: 36, quartzPendant: 36, silverCutlery: 36, tofu: 36, trompetteTerrine: 36,
        // Niv. 37
        espeletteHam: 37, fennelLiqueur: 37, goldenBell: 37, guineaCider: 37, guineaMimosa: 37, guineaOmelette: 37, guineaRillettes: 37, hazelnutSpread: 37, kiwiSorbet: 37,
        lobsterDish: 37, maltBlack: 37, mirabelleBrandy: 37, pearBrandy: 37, rubyRing: 37, smokedGuinea: 37, wheyBread: 37,
        // Niv. 38
        calvados: 38, calvadosCrepe: 38, chicoryCake: 38, chocMandarins: 38, emeraldRing: 38, mandarinCake: 38, mandarinMarmalade: 38, mandarinTea: 38, sapphireRing: 38,
        sheepTomme: 38, skateSoup: 38, squidSalad: 38, stirTofu: 38, sundae: 38, tableWine: 38, wasabiSauce: 38,
        // Niv. 39
        blueberryTea: 39, forestPizza: 39, fruitSalad: 39, grapefruitMarmalade: 39, grapefruitSorbet: 39, grapefruitTart: 39, guineaCabbage: 39, peachNectar: 39, piccalilli: 39,
        piedMoutonPie: 39, raspberryLiqueur: 39, shallotConfit: 39, sheepYogurt: 39, skateMustard: 39, stuffedCarp: 39, stuffedSquid: 39,
        // Niv. 40
        bananaSmoothie: 40, chicoryMilk: 40, coconutMilk: 40, coconutOil: 40, frisee: 40, grapefruitJuice: 40, grilledOctopus: 40, grilledSpinyLobster: 40, lilySoap: 40,
        mahiPineapple: 40, pickles: 40, pizzaHawaii: 40, roquefort: 40, summerPunch: 40, sweetPotatoMash: 40,
        // Niv. 41
        cannedBeans: 41, coconutFlan: 41, coffee: 41, grilledSardines: 41, islandCocktail: 41, limePie: 41, orangeTea: 41, raspberryTea: 41, snapperLime: 41,
        sweetPotatoCake: 41, tiareTea: 41, vanillaIce: 41,
        // Niv. 42
        blackberryIce: 42, blackberryJam: 42, blackberryJuice: 42, blackberryTart: 42, cepeRisotto: 42, coppa: 42, driedCepes: 42, fossilBrooch: 42, hempTisane: 42,
        mead: 42, mushroomOmelette: 42, radishPickles: 42,
        // Niv. 43
        butternutCompote: 43, hornComb: 43, hornKnife: 43, melonSorbet: 43, mintTea: 43, mohairPlush: 43, mohairYarn: 43, peachTart: 43, pizzaGoatHoney: 43,
        trailMix: 43, truffleTagliatelle: 43, walnutOil: 43,
        // Niv. 44
        asparagusJar: 44, carnivalHat: 44, chestnutCream: 44, choucroute: 44, coveOmelette: 44, flamingoCustard: 44, hummus: 44, kidOlives: 44, lemonTea: 44,
        oliveOil: 44, saucisson: 44, soySauce: 44,
        // Niv. 45
        apricotTea: 45, artichokeTart: 45, cannedShrimp: 45, cannedTuna: 45, enokiBroth: 45, lemongrassIced: 45, lobsterBisque: 45, mackerelRillettes: 45, mackerelWine: 45,
        milkTea: 45, monkfishSaffron: 45, pondRillettes: 45,
        // Niv. 46
        candiedGrapes: 46, chicoryCoffee: 46, grapeJelly: 46, icedTea: 46, lavenderTea: 46, matchaLatte: 46, peeledTomatoes: 46, pheasantApples: 46, pheasantScramble: 46,
        redInfusion: 46, rum: 46, whiteTea: 46,
        // Niv. 47
        almondMilk: 47, arrangedRum: 47, barleyLatte: 47, cassoulet: 47, figJam: 47, galetteRois: 47, hamSandwich: 47, melonHam: 47, praline: 47,
        smokedPheasant: 47, truffleOmelette: 47, wasabiTartare: 47,
        // Niv. 48
        chocCake: 48, cinnamonRoll: 48, cocoBrush: 48, copraBiscuit: 48, hammock: 48, limoncello: 48, muffins: 48, pepperCheese: 48, pepperMagret: 48,
        pepperSaucisson: 48, petitSale: 48, spreadCrepe: 48,
        // Niv. 49
        blackcurrantJelly: 49, blackcurrantSorbet: 49, blueberryJuice: 49, blueberryPie: 49, cassisPastilles: 49, donkeySoap: 49, magretFigs: 49, mohairScarf: 49, mohairSweater: 49,
        morillePasta: 49, morilleSoup: 49, quinceRatafia: 49,
        // Niv. 50
        blackcurrantTart: 50, coconutRocks: 50, donkeyShampoo: 50, grenadine: 50, hornCardigan: 50, magretPomegranate: 50, marcBrandy: 50, octopusSalad: 50, plumBrandy: 50,
        pomegranateJuice: 50, pomegranateSorbet: 50, smokedMahi: 50,
        // Niv. 51
        blueberryIce: 51, coconutRope: 51, coconutSoap: 51, endiveHam: 51, endiveSalad: 51, endiveTart: 51, mandarinJuice: 51, octopusOil: 51, pinkBoa: 51,
        pistachioNougat: 51, pistachioOil: 51, roastedPistachios: 51,
        // Niv. 52
        blackberryLiqueur: 52, breamCeviche: 52, donkeyCream: 52, hempLead: 52, mohairPlaid: 52, pineappleJuice: 52, pistachioFinancier: 52, pistachioIce: 52, shoeIron: 52,
        shoeSilver: 52, socca: 52, spinyBisque: 52,
        // Niv. 53
        bridle: 53, coconutIce: 53, espresso: 53, featherFan: 53, lemongrassSoap: 53, melonJam: 53, nutmegCake: 53, nutmegSauce: 53, plumedHat: 53,
        quillPen: 53, seabassSalt: 53, snapperCeviche: 53,
        // Niv. 54
        alizeCake: 54, cassisCream: 54, chocAlmonds: 54, copraSoap: 54, cremeBrulee: 54, lionManeSteak: 54, mahiPoke: 54, passionSorbet: 54, pheasantPate: 54,
        saddleDress: 54, saddleRace: 54, vanillaFlan: 54,
        // Niv. 55
        bananaBread: 55, belleHelene: 55, cappuccino: 55, coffeeBeans: 55, cremeAnglaise: 55, limeade: 55, macchiato: 55, nacreBox: 55, nacreComb: 55,
        pineappleCake: 55, tiareCrown: 55, vanillaSpinyLobster: 55,
        // Niv. 56
        blancManger: 56, blueDye: 56, hazelnutCoffee: 56, mangoJuice: 56, mangoPassion: 56, mangoSorbet: 56, redDye: 56, teaSet: 56, tiramisu: 56,
        vanillaLatte: 56, viennois: 56, yellowDye: 56,
        // Niv. 57
        affogato: 57, blanquette: 57, cinnamonCocoa: 57, cinnamonRum: 57, coconutCoffee: 57, coconutRice: 57, frappe: 57, icedCaramel: 57, lassi: 57,
        mocha: 57, mozzarella: 57, walnutCake: 57,
        // Niv. 58
        cafeLatte: 58, camomileWater: 58, garlicBread: 58, garlicPasta: 58, lavenderWater: 58, lilyPerfume: 58, mangoChutney: 58, marronsGlaces: 58, nicoise: 58,
        octopusProvencale: 58, oliveSoap: 58, tian: 58,
        // Niv. 59
        accras: 59, barigoule: 59, cannedArtichoke: 59, cannedSardines: 59, chestnutCoffee: 59, eggplantCaviar: 59, focaccia: 59, pesto: 59, pissaladiere: 59,
        roastChestnut: 59, truffleOil: 59, turkeyChestnut: 59,
        // Niv. 60
        bananasFlambe: 60, candiedPapaya: 60, coconutPunch: 60, coffeeLiqueur: 60, islandCoffee: 60, monkfishStew: 60, monkfishTartare: 60, papayaSmoothie: 60, reishiBroth: 60,
        reishiElixir: 60, saddleJump: 60,
        // Niv. 61
        beaufort: 61, nacreChimes: 61, pearlNecklace: 61, pizzaSavoyarde: 61, reblochon: 61, royalMushMix: 61, saddlePad: 61, tomme: 61, winterBlanket: 61,
        // Niv. 62
        carnivalMask: 62, colorSweater: 62, dyedWool: 62, exoticSalad: 62, fondue: 62, hairBrush: 62, ossobuco: 62, vase: 62, woolHat: 62,
        // Niv. 63
        burrata: 63, coconutCurry: 63, dyedMohair: 63, lemongrassBroth: 63, mahiTacos: 63, paintedVase: 63, raclette: 63, summerPerfume: 63, tunaTartare: 63,
        // Niv. 64
        cassavaCakes: 64, dhal: 64, lycheeCocktail: 64, lycheeSorbet: 64, lycheeSyrup: 64, lycheeTea: 64, ricotta: 64, vanillaPerfume: 64, vitello: 64,
        // Niv. 65
        caprese: 65, driedOstrich: 65, genepiLiqueur: 65, giantOmelette: 65, giantPavlova: 65, grilledOstrich: 65, nutmegElixir: 65, taroCake: 65, taroChips: 65,
        // Niv. 66
        bubbleTea: 66, camembert: 66, gingerTea: 66, grandParfum: 66, redWine: 66, roseWine: 66, royalCream: 66, walnutWine: 66, whiteWine: 66,
        // Niv. 67
        chai: 67, dragonJuice: 67, dragonSorbet: 67, exoticTartlet: 67, monoi: 67, mulledWine: 67, spicedCoffee: 67, tiarePerfume: 67, winePears: 67,
        // Niv. 68
        orchidPerfume: 68, orchidSoap: 68, tartiflette: 68, tunaPoke: 68, turmericPowder: 68, yakCheese: 68, yakMomos: 68, yakStew: 68, yakYogurt: 68,
        // Niv. 69
        cashewBrittle: 69, cashewButter: 69, driedYak: 69, genepiChoc: 69, genepiTea: 69, roastedCashews: 69, taroCoconut: 69, taroFritters: 69, wasabiCashew: 69,
        // Niv. 70
        alpineFlowerCheese: 70, chocPeanuts: 70, grilledSwordfish: 70, ostrichQuiche: 70, peanutBrittle: 70, peanutButter: 70, roastedPeanuts: 70, seabassTartare: 70, smokedSwordfish: 70,
        // Niv. 71
        avocadoShrimp: 71, beetSyrup: 71, brownSugar: 71, caneSyrup: 71, chiliPowder: 71, guacamole: 71, hotSauce: 71, redBeanPaste: 71, rougail: 71,
        // Niv. 72
        aloeGel: 72, aloeLimeJuice: 72, alpacaYarn: 72, cognac: 72, eggsMeurette: 72, ostrichCarpaccio: 72, royalDyed: 72, royalShawl: 72, zanderWine: 72,
        // Niv. 73
        aloeSoap: 73, beefBourguignon: 73, bleu: 73, comte: 73, guavaJuice: 73, guavaPaste: 73, guavaSorbet: 73, pheasantTerrine: 73, pizzaFourCheese: 73,
        // Niv. 74
        bissap: 74, boxCagette: 74, boxFilet: 74, boxPanier: 74, dragonSmoothie: 74, guineaWine: 74, hibiscusJam: 74, hibiscusSorbet: 74, orchidDried: 74,
        // Niv. 75
        boxRuban: 75, hibiscusTea: 75, kir: 75, patchouliEssence: 75, patchouliSachet: 75, pigeonTerrine: 75, strawWine: 75, yakTomme: 75, yellowRice: 75,
        // Niv. 76
        cashewRice: 76, cuminBread: 76, dateCoffee: 76, datePaste: 76, jujubeSyrup: 76, peanutOil: 76, preservedLemon: 76, sesameBread: 76, sorghumFlatbread: 76,
        // Niv. 77
        champagne: 77, chocBox: 77, driedKaki: 77, goldenMilk: 77, kakiSorbet: 77, pickledPheasantEggs: 77, pommeau: 77, pralines: 77, sesameOil: 77,
        // Niv. 78
        champagneRose: 78, creoleSnapper: 78, dateBread: 78, jujubeTisane: 78, pickledTurmeric: 78, pizzaSorghum: 78, spicedRum: 78, swordfishCarpaccio: 78, tahini: 78,
        // Niv. 79
        bitterMarmalade: 79, bitterOrangeTea: 79, canRedBeans: 79, chakchouka: 79, harira: 79, keftas: 79, kesra: 79, orangeBlossomWater: 79, redBeanRice: 79,
        // Niv. 80
        camelDate: 80, caravanBlanket: 80, dorayaki: 80, halva: 80, honeyJujubes: 80, lben: 80, makrout: 80, mechoui: 80, nougat: 80,
        // Niv. 81
        alpacaScarf: 81, baklava: 81, cottonCandy: 81, pizzaZebu: 81, royalYarn: 81, sesameMilk: 81, smen: 81, soothingCream: 81, zebuTajine: 81,
        // Niv. 82
        alpacaBlanket: 82, boxCaisse: 82, camelCheese: 82, driedHibiscus: 82, gazelleHorns: 82, lemonTajine: 82, poncho: 82, saffronMilk: 82, zebuSkewers: 82,
        // Niv. 83
        arcticCharGravlax: 83, bakedArcticCod: 83, cloudberryIce: 83, halibutSoup: 83, karelianPie: 83, kingCrabButter: 83, lingonTisane: 83, ryeBread: 83, ryeFlour: 83,
        // Niv. 84
        batbout: 84, boxTonnelet: 84, cloudberryInfusion: 84, harissa: 84, patchouliCandle: 84, patchouliPerfume: 84, rasElHanout: 84, smokedArcticChar: 84, vegTajine: 84,
        // Niv. 85
        arcticCharBaked: 85, boxCloche: 85, boxMalle: 85, clayBurbot: 85, clayTench: 85, kakiSyrup: 85, lingonPastry: 85, ryeCoffee: 85, smokedArcticCod: 85,
        // Niv. 86
        antlerCarving: 86, arcticCodSoup: 86, boxEcrin: 86, msemen: 86, mushroomSoup: 86, nordPie: 86, qiviutScarf: 86, ryePorridge: 86, spruceSyrup: 86,
        // Niv. 87
        antlerKnife: 87, antlerPendant: 87, camelCouscous: 87, claySturgeon: 87, dateTea: 87, desertTea: 87, gravlax: 87, juniperRoast: 87, salmonSoup: 87,
        // Niv. 88
        camelRug: 88, couscous: 88, dateTajine: 88, loukoum: 88, nordicOmelette: 88, ptarmiganLingon: 88, ptarmiganPasta: 88, pulla: 88, qiviutHat: 88,
        // Niv. 89
        berberRug: 89, cloudberryCream: 89, cloudberryLiqueur: 89, lingonSoup: 89, pastilla: 89, seedRye: 89, sorghumBerryPaste: 89, turkeyEggCurd: 89, zebuMilkJam: 89,
        // Niv. 90
        barbaryShawl: 90, buckthornHoney: 90, buckthornHot: 90, chebakia: 90, lambApricot: 90, rowanSpirit: 90, rowanTea: 90, ryeKvas: 90, seaBuckthornOil: 90,
        // Niv. 91
        fuguSashimi: 91, grilledAyu: 91, koiBroth: 91, lotusCrisps: 91, shiitakeNoodles: 91, shrimpLotusWok: 91, unagiDon: 91, yuzuDuckWok: 91, yuzuTea: 91,
        // Niv. 92
        ayuTempura: 92, camelBurnous: 92, couscousRoyal: 92, kingCrabSalad: 92, nordicFlat: 92, ryeCookies: 92, stuffedDates: 92, umeSoda: 92, umeshu: 92,
        // Niv. 93
        bambooStirFry: 93, butterPotatoes: 93, cloudberryTart: 93, halibutButter: 93, halibutCloudberry: 93, kalakukko: 93, lotusInfusion: 93, reindeerCheese: 93, unagiSushi: 93,
        // Niv. 94
        ayuSteamed: 94, bokChoyDumplings: 94, fiveSpiceBeef: 94, shiitakeBao: 94, sikaTofuCheese: 94, silkieFriedRice: 94, silkiePillow: 94, velvetAmulet: 94,
        // Niv. 95
        eggPie: 95, kingCrabBisque: 95, lingonStew: 95, nashiCider: 95, nashiSteamPear: 95, ptarmiganCloudberry: 95, ptarmiganSoup: 95, spruceTea: 95, tundraStew: 95,
        // Niv. 96
        cardamomMilk: 96, grilledCheese: 96, kumquatIcedTea: 96, lingonJelly: 96, lotusDimSum: 96, qiviutBlanket: 96, reindeerKefir: 96, shiitakeTofuWok: 96, yuzuSorbet: 96,
        // Niv. 97
        bokChoyWok: 97, koiGrilled: 97, lotusMooncake: 97, silkieQuilt: 97, spruceCandy: 97, starAniseCandies: 97, umeJelly: 97, yuzuFishSteam: 97,
        // Niv. 98
        buckthornLozenges: 98, cloudberryJam: 98, fuguHotpot: 98, goldenSilkParasol: 98, kumquatConfit: 98, longanPudding: 98, longanSteamedBun: 98, sikaMatcha: 98, velvetCarving: 98,
        // Niv. 99
        berryPaste: 99, ginkgoBroth: 99, ginkgoRice: 99, ginkgoSweetSoup: 99, goldenObi: 99, kumquatMochi: 99, rowanJelly: 99, silkKimono: 99, velvetElixir: 99,
        // Niv. 100
        aniseChai: 100, custardSilkie: 100, fuguSteamed: 100, koiSteamed: 100, nashiTart: 100, silkFan: 100, umeOnigiri: 100, unagiSteamed: 100, yuzuMochi: 100,
    },
};

export function applyLevels(kind, table, field = 'reqLvl') {
    const map = LEVELS[kind] || {};
    const leg = LEGACY_LEVELS[kind] || {};
    for (const [id, l] of Object.entries(map)) if (table[id]) table[id][field] = l;
    for (const [id, o] of Object.entries(leg)) if (table[id]) Object.assign(table[id], o);
}
