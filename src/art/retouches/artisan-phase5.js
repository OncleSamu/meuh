// Phase 5 des produits transformés : 54 icônes phares de gastronomie régionale et terroirs du monde (Alpage, Mer & Fumoir, Pâtes, Crêperie, Glacier, Oasis, Îles, Nord & Asie).
import { C, E, F, FC, HL, L, P, R, SHADOW, items, leaf } from '../kit.js';

// Cornet de glace gaufré artisanal coiffé d'une boule généreuse
const iceCone = (scoop, scoopDark, topping = '') =>
    SHADOW(32, 59, 13, 2.5) +
    // cornet gaufré doré croustillant
    P('M21 31 L43 31 L33.5 57 Q32 59.5 30.5 57Z', '#dfa04c', 2) +
    F('M33 32 L42.5 32 L33.5 57 L31.5 57Z', '#a86a20', 0.45) +
    L('M24 36 L39 42 M26 42 L37 47 M28 48 L35 51 M39 36 L25 42 M37 42 L27 47', 1.1, '#a4681e') +
    // boule généreuse + collerette fondante
    C(32, 23, 13.5, scoop, 2.1) +
    F('M36 11 C43 14 46 21 44 28 C42 33 37 36 30 36 C38 33 41 22 36 11Z', scoopDark, 0.44) +
    P('M19 30 Q23 35 28 31 Q32 36 36 31 Q41 35 45 30 Q43 27 32 27 Q21 27 19 30Z', scoop, 1.8) +
    HL(25, 17, 3.6, 2.2, -26, 0.58) +
    topping;

Object.assign(items, {
    // =============== FROMAGERIE D'ALPAGE — 6 ICÔNES ===============
    beaufort: () =>
        SHADOW(32, 55, 23, 3) +
        // meule de Beaufort à talon concave, croûte brun-or, pastille bleue et coupe 3/4 exacte
        // face coupée arrière (pâte jaune d'alpage lumineuse, bord droit concave)
        P('M32 28 L55 28 Q52.5 35.5 55 43 L32 43Z', '#fbe06e', 2) +
        // face coupée avant (pâte légèrement ombrée)
        P('M32 28 L38 37.2 L38 52.2 L32 43Z', '#e4bc40', 2) +
        // paroi extérieure à talon concave + petite pastille bleue de caséine
        P('M9 28 A23 9.5 0 0 0 38 37.2 L38 52.2 A23 9.5 0 0 1 9 43 Q11.5 35.5 9 28Z', '#c4822c', 2.05) +
        F('M22 36 A23 9.5 0 0 0 38 37.2 L38 52.2 A23 9.5 0 0 1 22 50.8Z', '#8e5412', 0.38) +
        E(21, 42.5, 4.2, 2.2, '#4ea0e0', 10, 1.15) +
        // croûte supérieure exacte avec l'entaille découpée
        P('M32 28 L55 28 A23 9.5 0 1 0 38 37.2Z', '#e6b244', 2.1) +
        HL(22, 25, 5.5, 1.8, -12, 0.45),

    tomme: () =>
        SHADOW(32, 55, 22, 3) +
        // tomme de montagne à croûte grise fleurie et entaille 3/4 exacte révélant la pâte ivoire
        // face coupée arrière (pâte ivoire souple + petits yeux)
        P('M32 30 L54 30 L54 44 L32 44Z', '#f9eed0', 2) +
        FC(42, 36, 1.3, '#cbb682') +
        FC(48, 39, 1.1, '#cbb682') +
        // face coupée avant (pâte légèrement ombrée)
        P('M32 30 L38 38.8 L38 52.8 L32 44Z', '#e2d0a2', 2) +
        // paroi extérieure croûte grise fleurie
        P('M10 30 A22 9.2 0 0 0 38 38.8 L38 52.8 A22 9.2 0 0 1 10 44Z', '#847d74', 2.05) +
        F('M22 38 A22 9.2 0 0 0 38 38.8 L38 52.8 A22 9.2 0 0 1 22 52Z', '#5c564e', 0.36) +
        FC(17, 42, 1.3, '#c8c0b4') +
        FC(29, 46, 1.2, '#c8c0b4') +
        // croûte supérieure grise fleurie avec l'entaille exacte
        P('M32 30 L54 30 A22 9.2 0 1 0 38 38.8Z', '#9e978c', 2.1) +
        FC(20, 29, 1.6, '#d6cfc4') +
        FC(28, 25, 1.4, '#d6cfc4') +
        FC(38, 26, 1.5, '#d6cfc4') +
        FC(24, 33, 1.2, '#d6cfc4'),

    reblochon: () =>
        SHADOW(32, 57, 24, 3) +
        // planchette en épicéa + disque crémeux de reblochon à croûte safranée
        E(32, 48, 25, 8.5, '#c89254', 0, 2) +
        P('M13 33 L13 43 C13 48 21 51 32 51 C43 51 51 48 51 43 L51 33Z', '#e89836', 2.1) +
        F('M35 34 L50.5 34 L50.5 43 C50.5 47.5 43 50.5 34 50.5Z', '#b86814', 0.44) +
        E(32, 33, 19, 8.2, '#f6b44e', 0, 2.1) +
        E(32, 33, 14, 5.5, '#fff4d4', 0, 1.2) +
        // petite pastille verte de caséine typique du reblochon fermier
        C(32, 33, 3.2, '#4ea042', 1.1) +
        HL(23, 31, 4, 1.4, -12, 0.55),

    raclette: () =>
        SHADOW(32, 57, 25, 3) +
        // assiette + demi-meule qui coule en nappe de fromage fondu sur pommes de terre et cornichon
        E(32, 49, 26, 8.5, '#fffdf8', 0, 2.05) +
        // pommes de terre vapeur dorées + cornichon vert
        E(22, 47, 6.2, 4.4, '#e6b856', -10, 1.55) +
        E(33, 49, 6.5, 4.5, '#e8bc5c', 8, 1.55) +
        E(44, 46, 5.5, 2.4, '#4c9c38', -24, 1.35) +
        // demi-meule inclinée au-dessus avec coulure dorée fondante
        P('M12 24 C14 14 38 12 46 21 L44 33 L14 33Z', '#b87628', 2) +
        P('M14 27 C24 23 36 23 44 27 L44 33 Q38 43 33 38 Q27 47 23 39 Q18 44 14 34Z', '#fde058', 1.9) +
        F('M32 25 L43 27 L43 33 Q38 41 33 37Z', '#e4b222', 0.45) +
        HL(23, 31, 4.5, 1.6, -12, 0.65),

    fondue: () =>
        SHADOW(32, 57, 22, 3) +
        // vapeur + 2 fourchettes à fondue plongées dans un caquelon rouge émaillé fumant
        L('M28 15 Q26 11 29 7 M37 15 Q35 11 38 7', 1.5, '#c4ced8') +
        L('M17 12 L27 32', 2.2, '#4a4e58') +
        L('M47 12 L37 32', 2.2, '#4a4e58') +
        R(13, 9, 6.5, 4.5, 1.5, '#d49a4c', 1.3) +
        R(44.5, 9, 6.5, 4.5, 1.5, '#d49a4c', 1.3) +
        // manche du caquelon + marmite rouge émaillée
        R(46, 36, 13, 5.5, 2.5, '#b82228', 1.9) +
        P('M10 32 L50 32 L47 51 Q30 57 13 51Z', '#d62c32', 2.1) +
        F('M33 33 L49 33 L46.5 50.5 Q38 55 29 55.5Z', '#94141a', 0.48) +
        E(30, 32, 20, 6.4, '#fff4dc', 0, 1.95) +
        E(30, 32, 17.5, 4.8, '#fae062', 0, 1.35) +
        L('M22 32 Q30 29 38 32', 1.4, '#fff8c4'),

    tartiflette: () =>
        SHADOW(32, 57, 26, 3) +
        // plat à gratin ovale en céramique brune rempli de reblochon gratiné doré et lardons
        R(4, 37, 56, 6.5, 3, '#a85a32', 1.9) +
        R(7, 32, 50, 22, 8, '#c26c3e', 2.1) +
        F('M36 33 L56 33 L56 47 Q56 53.5 49 53.5 L34 53.5Z', '#88421e', 0.45) +
        // gratin de fromage fondu doré + taches rissolées + lardons rosés
        R(11, 29, 42, 16, 6, '#fae066', 1.95) +
        E(21, 35, 5.5, 2.8, '#d47e1e', -12, 0) +
        E(39, 38, 6, 3, '#d47e1e', 14, 0) +
        R(27, 33, 5.5, 2.8, 1, '#e87676', 1) +
        R(36, 33, 5.5, 2.8, 1, '#e87676', 1) +
        R(21, 39, 5.5, 2.8, 1, '#e87676', 1) +
        FC(32, 38, 1.6, '#489e38'),

    // =============== POISSONNERIE, FUMOIR & COMPTOIR FROID — 9 ICÔNES ===============
    grilledFish: () =>
        SHADOW(32, 56, 26, 3) +
        // plat ovale blanc + poisson entier grillé aux rayures du gril, citron et persil
        E(32, 44, 27, 11.5, '#fffdf8', 0, 2.1) +
        // queue + corps doré du poisson grillé
        P('M46 41 L57 33 L55 42 L57 50 L46 44Z', '#b87638', 1.9) +
        P('M10 42 C15 31 36 30 48 42 C36 53 15 52 10 42Z', '#d69044', 2.05) +
        F('M26 33 C37 33 44 37 47 42 C41 48 30 51 20 50 C33 47 38 40 26 33Z', '#9a581c', 0.45) +
        // marques de gril + œil + demi-rondelle de citron
        L('M24 35 L21 47 M31 34 L28 48 M38 35 L35 47', 1.8, '#5a2e10') +
        FC(16.5, 40.5, 1.5, '#2b1a10') +
        E(26, 48, 5, 3, '#fae038', -8, 1.25) +
        FC(39, 34, 2.2, '#44a03c'),

    bouillabaisse: () =>
        SHADOW(32, 57, 23, 3) +
        // marmite provençale fumante safranée garnie de moules, crevette et rouille
        L('M25 18 Q23 13 26 9 M38 18 Q36 13 39 9', 1.6, '#c4ced8') +
        R(4, 34, 56, 6, 3, '#b84224', 1.9) +
        P('M10 31 L54 31 L51 52 Q32 57 13 52Z', '#cc4e2c', 2.1) +
        F('M36 32 L53 32 L50.5 51.5 Q40 55 32 55.5Z', '#8a2a14', 0.48) +
        E(32, 31, 22, 7, '#e86e18', 0, 1.95) +
        // moules bleu nuit, crevette rose et croûton de rouille
        E(20, 30, 5.2, 3, '#2d324c', -18, 1.3) +
        E(43, 30, 5.2, 3, '#2d324c', 20, 1.3) +
        P('M27 33 C27 26 36 25 38 31 C36 33 32 33 27 33Z', '#ff7854', 1.4) +
        C(31, 34, 3.4, '#f8d262', 1.2),

    lobsterDish: () =>
        SHADOW(32, 57, 26, 3) +
        // plat ovale + homard grillé rouge vif, pinces, citron et persil
        E(32, 46, 27, 10.5, '#fffdf8', 0, 2.1) +
        // grandes pinces rouges à gauche
        P('M19 36 C12 31 11 23 17 22 C20 26 18 30 22 33Z', '#e22a24', 1.75) +
        P('M27 33 C25 26 29 19 35 21 C35 25 31 28 31 32Z', '#e22a24', 1.75) +
        // corps + queue en éventail
        P('M18 42 C22 31 38 30 47 41 L55 37 L53 44 L55 49 L46 46 C38 51 24 51 18 42Z', '#e62e26', 2.05) +
        L('M29 34 L29 48 M36 35 L36 48 M42 37 L42 46', 1.4, '#9a1412') +
        // demi-citron et persil frais
        E(18, 49, 5, 3, '#fae038', 10, 1.25) +
        FC(43, 49, 2.2, '#44a03c') +
        HL(25, 38, 3.6, 1.4, -14, 0.5),

    smokedTrout: () =>
        SHADOW(32, 57, 25, 3) +
        // planchette bois + 3 beaux filets de truite fumée rose saumon marbrés + citron + aneth
        R(6, 40, 52, 14, 5, '#b87c42', 2.1) +
        F('M36 41 L57 41 L57 50 Q57 53.5 52 53.5 L34 53.5Z', '#885424', 0.45) +
        // 3 tranches de filet rose nacré
        P('M12 43 C13 31 25 28 31 37 L25 46Z', '#f68a68', 1.85) +
        P('M22 44 C24 30 37 28 43 38 L35 47Z', '#fa9876', 1.85) +
        P('M34 44 C36 31 48 30 52 40 L45 47Z', '#f68a68', 1.85) +
        L('M17 38 L25 36 M28 38 L37 36 M39 39 L47 38', 1.15, '#ffd8c4') +
        // citron et brin d'aneth
        E(15, 48, 5, 2.8, '#fae038', -8, 1.2) +
        L('M32 31 L39 27 M35 29 L36 25 M37 28 L41 29', 1.3, '#449e38'),

    roastChestnut: () =>
        SHADOW(32, 59, 14, 2.6) +
        // vapeur chaude + cornet en papier kraft rempli de châtaignes grillées fendues
        L('M27 14 Q25 10 28 6 M36 14 Q34 10 37 6', 1.5, '#c4ced8') +
        // 4 châtaignes grillées brillantes qui dépassent du cornet
        C(24, 25, 6.2, '#78341a', 1.85) +
        C(39, 25, 6.2, '#78341a', 1.85) +
        C(32, 21, 6.8, '#8c3e20', 1.85) +
        L('M30 19 L34 23 M34 19 L30 23', 1.3, '#f6d688') +
        L('M22 24 L26 26', 1.2, '#f6d688') +
        // cornet kraft plié
        P('M15 28 L49 28 L33.5 57 Q32 59.5 30.5 57Z', '#d8a668', 2.05) +
        F('M33 29 L48 29 L33.5 57 L31.5 57Z', '#a8763c', 0.45) +
        L('M24 28 L32 45 L41 28', 1.3, '#9a6830'),

    salad: () =>
        SHADOW(32, 57, 22, 3) +
        // feuilles croquantes qui débordent d'un beau saladier + tomates cerises et radis
        C(20, 29, 8.5, '#52b442', 1.8) +
        C(44, 29, 8.5, '#46a438', 1.8) +
        C(32, 25, 10, '#68c852', 1.8) +
        C(25, 29, 4.2, '#e82c26', 1.3) +
        C(39, 28, 4.2, '#e82c26', 1.3) +
        C(32, 22, 3.6, '#f25878', 1.2) +
        FC(32, 22, 1.8, '#fff6f8') +
        // saladier en bois clair
        P('M10 34 L54 34 Q53 55 32 56 Q11 55 10 34Z', '#d49a56', 2.1) +
        F('M36 35 L53 35 Q51 53 32 55.5 Q40 49 36 35Z', '#9e682c', 0.48) +
        L('M15 44 Q32 49 49 44', 1.4, '#a66e32'),

    sushi: () =>
        SHADOW(32, 57, 25, 3) +
        // plateau d'ardoise noire + 2 nigiris saumon/thon + 1 maki nori + wasabi
        R(6, 38, 52, 16, 4, '#363a44', 2.1) +
        // nigiri saumon (gauche)
        R(11, 31, 15, 11, 4.5, '#fffef8', 1.75) +
        P('M10 32 Q18 25 27 32 L26 37 Q18 33 11 37Z', '#ff7c4c', 1.7) +
        L('M14 31 L16 35 M19 30 L21 34 M23 31 L24 35', 1, '#ffd4c2') +
        // nigiri thon (milieu)
        R(28, 32, 15, 11, 4.5, '#fffef8', 1.75) +
        P('M27 33 Q35 26 44 33 L43 38 Q35 34 28 38Z', '#d82c38', 1.7) +
        // maki nori rond (droite) + touche de wasabi
        C(50, 39, 6.2, '#222a28', 1.75) +
        C(50, 39, 4.2, '#fffef8', 0) +
        FC(50, 39, 2, '#ff7c4c') +
        C(14, 49, 3, '#72c244', 1.1),

    caprese: () =>
        SHADOW(32, 56, 25, 3) +
        // assiette blanche + rondelles de tomate rouge et mozzarella alternées + feuilles de basilic
        E(32, 43, 26, 12, '#fffdf8', 0, 2.1) +
        E(21, 41, 7, 5, '#e82e26', -14, 1.5) +
        E(28, 40, 6.8, 4.8, '#fffef8', -6, 1.5) +
        E(35, 41, 7, 5, '#e82e26', 6, 1.5) +
        E(42, 42, 6.8, 4.8, '#fffef8', 14, 1.5) +
        // feuilles de basilic ancrées au centre
        leaf(30, 37, 10, -145, '#3e9c38', 0.48) +
        leaf(34, 37, 10, -35, '#52b448', 0.48) +
        L('M18 46 Q32 50 46 46', 1.6, '#b8b824'),

    guacamole: () =>
        SHADOW(32, 57, 22, 3) +
        // 2 triangles chips tortilla plantés dans un mortier molcajete en pierre rempli de guacamole
        P('M14 29 L22 14 L30 29Z', '#f4c444', 1.8) +
        P('M36 29 L46 15 L52 30Z', '#e8b434', 1.8) +
        // mortier en pierre volcanique sombre
        P('M10 31 L54 31 Q53 53 32 55 Q11 53 10 31Z', '#4c4e56', 2.1) +
        F('M36 32 L53 32 Q51 51 32 54.5 Q40 48 36 32Z', '#2d3038', 0.5) +
        E(32, 31, 22, 6.8, '#666a74', 0, 1.95) +
        E(32, 31, 18.8, 5.2, '#78c43c', 0, 1.4) +
        // petits dés de tomate et oignon sur le guacamole
        FC(26, 31, 1.8, '#e83026') +
        FC(37, 30, 1.8, '#e83026') +
        FC(32, 33, 1.5, '#fffef8'),

    // =============== PÂTES, CRÊPERIE & GLACIER — 9 ICÔNES ===============
    pasta: () =>
        SHADOW(32, 56, 23, 3) +
        // planchette + nid généreux de tagliatelles fraîches dorées
        E(32, 46, 24, 9.5, '#d6a262', 0, 2) +
        E(32, 37, 19.5, 13.5, '#f6cc44', 0, 2.1) +
        F('M36 25 C46 28 52 35 50 43 C47 48 39 50 30 50 C41 47 45 36 36 25Z', '#c88c18', 0.45) +
        // rubans de tagliatelles enroulés en nid
        L('M18 35 Q32 27 46 36 M16 40 Q32 33 48 41 M21 45 Q32 41 43 45 M24 29 Q32 24 40 29', 1.8, '#c68814') +
        HL(24, 30, 4.5, 1.8, -16, 0.55),

    lasagna: () =>
        SHADOW(32, 57, 23, 3) +
        // assiette + belle part généreuse de lasagnes en couches bolognaise, pâtes et gratin doré
        E(32, 50, 24, 7.5, '#fffdf8', 0, 2) +
        P('M14 29 L38 22 L52 30 L52 46 L28 52 L14 44Z', '#f2b838', 2.1) +
        // couches visibles sur les faces avant
        F('M14 35 L28 41 L52 35 L52 39 L28 45 L14 39Z', '#d62e24') +
        F('M14 40 L28 46 L52 40 L52 44 L28 50 L14 44Z', '#fff2cc') +
        F('M14 29 L38 22 L52 30 L28 36Z', '#f6c844', 0.92) +
        E(34, 29, 7, 2.8, '#c46416', -8, 0) +
        L('M14 29 L28 36 L52 30 M28 36 L28 52', 1.5) +
        leaf(33, 27, 9, -35, '#44a03c', 0.48),

    ravioli: () =>
        SHADOW(32, 56, 25, 3) +
        // assiette + 3 beaux raviolis dentelés nappés de sauce tomate et sauge
        E(32, 44, 26, 11.5, '#fffdf8', 0, 2.1) +
        E(32, 43, 19, 7.5, '#dc3024', 0, 1.3) +
        // 3 raviolis coussins dorés
        R(15, 35, 13, 10, 3, '#fae084', 1.75) +
        R(35, 35, 13, 10, 3, '#fae084', 1.75) +
        R(25, 30, 14, 10.5, 3, '#fce694', 1.8) +
        E(32, 35.2, 4.2, 2.8, '#e8be52', 0, 1) +
        leaf(33, 31, 9, -30, '#4a9e42', 0.48),

    galetteComplete: () =>
        SHADOW(32, 56, 25, 3) +
        // galette bretonne de sarrasin pliée en carré avec œuf au plat, jambon et fromage au centre
        E(32, 45, 26, 10.5, '#fffdf8', 0, 2) +
        P('M12 31 L52 31 L55 47 Q32 52 9 47Z', '#a87846', 2.1) +
        F('M36 32 L51 32 L54 47 Q43 50 32 50Z', '#785028', 0.42) +
        // ouverture centrale garnie de jambon rosé et œuf au plat brillant
        R(21, 34, 22, 11, 3, '#f29296', 1.4) +
        E(32, 39, 9.5, 5.2, '#fffef8', 0, 1.45) +
        E(32, 39, 4.2, 3, '#f8b81c', 0, 1.2) +
        // rabats pliés de la galette
        L('M12 31 L22 36 M52 31 L42 36 M10 47 L22 44 M54 47 L42 44', 1.5, '#6a4420'),

    lemonCrepe: () =>
        SHADOW(32, 56, 25, 3) +
        // assiette + crêpe dorée pliée en triangle saupoudrée de sucre et quartier de citron
        E(32, 46, 26, 10.5, '#fffdf8', 0, 2) +
        P('M11 43 L48 25 C53 33 50 45 42 49 L14 48Z', '#f2ba48', 2.1) +
        F('M14 44 L47 28 C51 35 48 44 41 48 L16 47Z', '#d49022', 0.42) +
        // saupoudrage de sucre blanc + quartier de citron jaune
        FC(26, 40, 1.2, '#fff') +
        FC(33, 37, 1.2, '#fff') +
        FC(38, 41, 1.2, '#fff') +
        FC(29, 44, 1.2, '#fff') +
        P('M36 45 C36 37 49 37 49 45Z', '#fae032', 1.6) +
        L('M42.5 44.5 L40 40.5 M42.5 44.5 L42.5 39.5 M42.5 44.5 L45 40.5', 1, '#fff8c0'),

    strawberryIce: () =>
        iceCone(
            '#f67c98',
            '#c84266',
            P('M32 6 C28.5 6 27.5 9 28.5 11.5 C29.5 13 31 13.8 32 13.8 C33 13.8 34.5 13 35.5 11.5 C36.5 9 35.5 6 32 6Z', '#e42638', 1.25) +
                FC(32, 6.2, 1.5, '#46a038'),
        ),

    honeyIce: () =>
        iceCone(
            '#fce898',
            '#d6ae42',
            P('M23 15 Q27 22 30 18 Q33 25 37 18 Q40 22 42 16 Q38 11 32 11 Q26 11 23 15Z', '#f2a418', 1.4),
        ),

    sundae: () =>
        SHADOW(32, 59, 15, 2.6) +
        // coupe glacée tulipe + 2 boules vanille/fraise, chantilly, coulis chocolat, gaufrette et cerise
        P('M40 24 L51 11 L55 14 L44 27Z', '#e2a452', 1.65) +
        C(25, 27, 8.5, '#fff4cc', 1.85) +
        C(39, 27, 8.5, '#f68ca4', 1.85) +
        P('M22 24 C23 14 29 12 32 10 C35 12 41 14 42 24Z', '#fffdf8', 1.85) +
        C(32, 9.5, 3.6, '#e22634', 1.4) +
        // coupe en verre tulipe sur pied
        P('M15 29 L49 29 C48 41 42 47 32 47 C22 47 16 41 15 29Z', '#eef8ff', 2) +
        F('M17 31 L47 31 C46 40 41 45.5 32 45.5 C23 45.5 18 40 17 31Z', '#8a4822', 0.42) +
        P('M15 29 L49 29 C48 41 42 47 32 47 C22 47 16 41 15 29Z', 'none', 2) +
        L('M32 47 L32 56 M23 56 L41 56', 2.2, '#3a2618'),

    mangoSorbet: () =>
        SHADOW(32, 58, 16, 2.8) +
        // coupe de sorbet mangue éclatante coiffée d'une feuille de menthe ancrée
        C(32, 26, 13.5, '#ffb41c', 2.1) +
        F('M36 14 C44 17 46 25 44 32 C41 36 36 38 29 38 C38 35 41 25 36 14Z', '#d67808', 0.46) +
        leaf(33, 14, 10, -35, '#42a43c', 0.48) +
        HL(25, 20, 3.8, 2.2, -24, 0.58) +
        // petite coupe en verre transparent
        P('M16 33 L48 33 C47 44 41 49 32 49 C23 49 17 44 16 33Z', '#eef8ff', 2) +
        L('M32 49 L32 56 M24 56 L40 56', 2.2, '#3a2618'),

    // =============== TERRES DE L'OASIS — 9 ICÔNES ===============
    nougat: () =>
        SHADOW(32, 56, 23, 3) +
        // 2 pavés tendres de nougat blanc aux amandes dorées et pistaches vertes
        P('M9 36 L30 27 L49 35 L49 48 L28 55 L9 47Z', '#fffaf0', 2.1) +
        F('M28 43 L49 35 L49 48 L28 55Z', '#ded0b6', 0.5) +
        L('M9 36 L28 43 L49 35 M28 43 L28 55', 1.45) +
        // deuxième pavé posé dessus en biais
        P('M17 24 L37 16 L54 23 L54 34 L34 41 L17 34Z', '#fffdf8', 2.1) +
        F('M34 30 L54 23 L54 34 L34 41Z', '#e2d4bc', 0.5) +
        L('M17 24 L34 30 L54 23 M34 30 L34 41', 1.45) +
        // éclats d'amandes ambrées et pistaches vertes
        E(25, 34, 2.4, 1.5, '#c88034', -20, 0) +
        E(42, 33, 2.4, 1.5, '#68b442', 18, 0) +
        E(34, 23, 2.4, 1.5, '#c88034', 10, 0) +
        E(19, 44, 2.4, 1.5, '#68b442', -12, 0) +
        E(39, 46, 2.4, 1.5, '#c88034', 14, 0),

    gazelleHorns: () =>
        SHADOW(32, 56, 25, 3) +
        // plateau + 3 cornes de gazelle dorées en croissant sucré
        E(32, 47, 26, 9.5, '#fff8e8', 0, 2) +
        P('M14 38 C16 25 32 23 39 34 C32 32 23 34 14 38Z', '#e8b058', 1.9) +
        P('M24 44 C26 30 43 28 51 39 C43 37 33 39 24 44Z', '#f2bc64', 1.95) +
        P('M13 48 C18 37 34 37 42 47 C34 44 23 45 13 48Z', '#ecc06c', 1.95) +
        HL(33, 35, 4, 1.4, -12, 0.52),

    baklava: () =>
        SHADOW(32, 57, 24, 3) +
        // 2 losanges dorés feuilletés de baklava brillant au miel et saupoudrés de pistache
        P('M10 38 L28 28 L46 38 L46 49 L28 56 L10 49Z', '#e49c2e', 2.05) +
        F('M28 45 L46 38 L46 49 L28 56Z', '#b46e14', 0.5) +
        L('M10 43 L28 50 L46 43', 1.2, '#9a5810') +
        // second losange décalé dessus
        P('M18 26 L36 16 L54 26 L54 37 L36 44 L18 37Z', '#f2b038', 2.05) +
        F('M36 33 L54 26 L54 37 L36 44Z', '#c47c18', 0.5) +
        L('M18 26 L36 33 L54 26 M36 33 L36 44 M18 31 L36 38 L54 31', 1.3, '#a46012') +
        // pluie d'éclats de pistache vert vif au sommet
        FC(33, 24, 1.8, '#5eb838') +
        FC(38, 25, 1.9, '#4ca22e') +
        FC(36, 22, 1.6, '#76cc48') +
        FC(26, 36, 1.7, '#5eb838'),

    loukoum: () =>
        SHADOW(32, 57, 23, 3) +
        // cubes tendres de loukoums rose, pistache et citron poudrés de sucre glace
        P('M11 36 L23 30 L34 36 L34 48 L23 54 L11 48Z', '#f68aa4', 1.95) +
        F('M23 41 L34 36 L34 48 L23 54Z', '#cf5c78', 0.45) +
        L('M11 36 L23 41 L34 36 M23 41 L23 54', 1.3) +
        P('M31 36 L43 30 L54 36 L54 48 L43 54 L31 48Z', '#88d468', 1.95) +
        F('M43 41 L54 36 L54 48 L43 54Z', '#5aa43c', 0.45) +
        L('M31 36 L43 41 L54 36 M43 41 L43 54', 1.3) +
        P('M21 22 L33 16 L44 22 L44 34 L33 40 L21 34Z', '#fae062', 1.95) +
        F('M33 27 L44 22 L44 34 L33 40Z', '#d4b024', 0.45) +
        L('M21 22 L33 27 L44 22 M33 27 L33 40', 1.3) +
        // sucre glace poudré
        FC(32, 21, 1.4, '#fff') +
        FC(22, 35, 1.4, '#fff') +
        FC(43, 35, 1.4, '#fff'),

    lemonTajine: () =>
        SHADOW(32, 58, 24, 3) +
        // plat à tajine en terre cuite décoré + chapeau conique soulevé révélant citrons confits et olives
        P('M8 40 L56 40 Q54 55 32 56 Q10 55 8 40Z', '#c86234', 2.1) +
        F('M36 41 L55 41 Q52 53 32 55.5 Q40 49 36 41Z', '#8c3a18', 0.48) +
        E(32, 40, 24, 6.2, '#e49c24', 0, 1.9) +
        // rondelle de citron confit et olives vertes
        C(24, 39, 4.2, '#fae038', 1.25) +
        C(39, 40, 3.2, '#6eb43c', 1.2) +
        C(32, 41, 3.2, '#6eb43c', 1.2) +
        // chapeau conique emblématique posé légèrement de biais
        P('M12 35 C15 24 27 18 29 10 C30 7 34 7 35 10 C37 18 49 24 52 35 Q32 40 12 35Z', '#d46c3a', 2.1) +
        F('M33 9 C36 18 48 24 51 35 Q41 37.5 32 37.5 C39 33 40 20 33 9Z', '#943e18', 0.45) +
        L('M18 31 Q32 35 46 31', 1.8, '#f6d468'),

    couscous: () =>
        SHADOW(32, 57, 25, 3) +
        // grand plat creux décoré + dôme de semoule dorée garni de légumes et pois chiches
        P('M8 38 L56 38 Q54 55 32 56 Q10 55 8 38Z', '#2a68a8', 2.1) +
        L('M13 46 Q32 51 51 46', 1.8, '#f4c638') +
        // dôme moelleux de semoule dorée
        P('M12 38 C14 23 23 19 32 19 C41 19 50 23 52 38 Q32 44 12 38Z', '#f6d458', 2.05) +
        F('M35 20 C44 21 50 27 51 38 Q42 41 32 41 C41 37 44 27 35 20Z', '#cfa022', 0.45) +
        // carotte, courgette et pois chiches au sommet
        R(22, 26, 8, 4.2, 2, '#f2781e', 1.25) +
        R(33, 27, 8, 4.2, 2, '#52a83c', 1.25) +
        C(29, 23, 2.4, '#e6b856', 1.1) +
        C(35, 23, 2.4, '#e6b856', 1.1) +
        C(32, 33, 2.4, '#e6b856', 1.1),

    chakchouka: () =>
        SHADOW(32, 57, 24, 3) +
        // poêlon en fonte noire fumant garni de sauce tomate-poivrons et 2 œufs pochés
        L('M27 18 Q25 13 28 9 M37 18 Q35 13 38 9', 1.5, '#c4ced8') +
        R(4, 36, 56, 6, 3, '#3c3e46', 1.9) +
        E(32, 39, 24, 15, '#3c3e46', 0, 2.1) +
        E(32, 39, 20.5, 12, '#d83024', 0, 1.6) +
        // 2 œufs pochés blancs à jaune doré + persil
        E(24, 38, 6.2, 4.8, '#fffef8', -10, 1.35) +
        C(24.5, 38, 2.6, '#f8b81c', 1) +
        E(39, 40, 6.2, 4.8, '#fffef8', 12, 1.35) +
        C(39, 40, 2.6, '#f8b81c', 1) +
        FC(32, 34, 1.8, '#46a43c') +
        FC(31, 45, 1.8, '#46a43c'),

    harira: () =>
        SHADOW(32, 57, 22, 3) +
        // bol marocain bleu-or rempli de soupe harira veloutée rouge-ambre, coriandre et citron
        L('M26 19 Q24 14 27 10 M37 19 Q35 14 38 10', 1.5, '#c4ced8') +
        P('M9 32 L55 32 Q54 54 32 56 Q10 54 9 32Z', '#fffaf0', 2.1) +
        L('M13 42 Q32 48 51 42', 2.4, '#2666aa') +
        L('M16 48 Q32 52 48 48', 1.5, '#e8b638') +
        E(32, 32, 23, 6.8, '#fffdf8', 0, 2) +
        E(32, 32, 20, 5.2, '#c84220', 0, 1.4) +
        FC(26, 32, 2, '#f2d478') +
        FC(36, 31, 2, '#f2d478') +
        FC(31, 33, 1.8, '#48a43c') +
        P('M43 32 C43 26 53 26 53 32Z', '#fae032', 1.3),

    msemen: () =>
        SHADOW(32, 56, 24, 3) +
        // pile de 3 crêpes feuilletées carrées msemen bien dorées et feuilletées
        P('M10 42 L32 34 L54 42 L32 52Z', '#dfa042', 2) +
        P('M10 35 L32 27 L54 35 L32 45Z', '#e8ac4c', 2) +
        P('M10 28 L32 20 L54 28 L32 38Z', '#f4be58', 2.1) +
        E(26, 29, 3.6, 1.8, '#b86c1c', -12, 0) +
        E(37, 30, 4, 2, '#b86c1c', 10, 0) +
        E(32, 25, 3.2, 1.6, '#c47824', 0, 0) +
        HL(24, 26, 4.5, 1.4, -14, 0.5),

    // =============== TERRES DES ÎLES — 7 ICÔNES ===============
    bananaBread: () =>
        SHADOW(32, 56, 25, 3) +
        // cake moelleux ambré banana bread + tranche coupée et rondelles de banane caramélisées
        P('M9 30 C9 19 20 17 31 19 L46 25 C50 28 50 38 48 45 L12 45 C9 42 9 35 9 30Z', '#a45622', 2.1) +
        F('M32 21 L45 25 C49 28 49 38 47.5 44.5 L31 44.5Z', '#723410', 0.45) +
        // tranche moelleuse posée devant
        P('M28 36 C28 27 40 26 48 31 C53 34 53 45 50 51 L28 51Z', '#e8b664', 2) +
        E(37, 42, 4.4, 3.2, '#fff0a4', -8, 1.2) +
        E(45, 44, 4.2, 3, '#fff0a4', 10, 1.2) +
        FC(37, 42, 1.2, '#c88c34') +
        FC(45, 44, 1.2, '#c88c34'),

    coconutFlan: () =>
        SHADOW(32, 57, 23, 3) +
        // assiette + flan antillais démoulé à croûte caramel brillante et copeaux de coco
        E(32, 49, 25, 8.5, '#fffdf8', 0, 2.05) +
        P('M17 24 L47 24 L52 46 Q32 52 12 46Z', '#fff4d8', 2.1) +
        F('M36 25 L46.5 25 L51 46 Q41 50 32 50Z', '#ded0b0', 0.45) +
        // nappe caramel ambrée coulante au sommet
        P('M17 24 Q32 19 47 24 L48 29 Q43 34 40 28 Q35 37 31 28 Q26 35 22 28 L16 29Z', '#b85414', 1.85) +
        E(32, 24, 15, 4.6, '#c86018', 0, 1.85) +
        // copeaux de noix de coco blanche
        FC(27, 23.5, 1.4, '#fff') +
        FC(35, 24.5, 1.4, '#fff') +
        FC(31, 25.5, 1.3, '#fff'),

    pineappleCake: () =>
        SHADOW(32, 56, 24, 3) +
        // gâteau renversé doré coiffé d'une tranche d'ananas caramélisée et cerise confite
        P('M11 32 L11 45 C11 51 20 54 32 54 C44 54 53 51 53 45 L53 32Z', '#e49c34', 2.1) +
        F('M36 33 L52.5 33 L52.5 45 C52.5 50 44 53.5 34 53.5Z', '#a86414', 0.45) +
        E(32, 32, 21, 9.5, '#f6be44', 0, 2.1) +
        // rondelle d'ananas caramélisée rayonnante + cerise rouge au cœur
        E(32, 32, 15.5, 6.8, '#fae03a', 0, 1.6) +
        L('M32 25.5 L32 38.5 M17 32 L47 32 M22 27.5 L42 36.5 M42 27.5 L22 36.5', 1.1, '#d88e16') +
        C(32, 32, 4, '#e22634', 1.35) +
        HL(30.8, 30.8, 1.2, 0.8, -20, 0.7),

    limePie: () =>
        SHADOW(32, 56, 24, 3) +
        // tarte au citron vert meringuée avec pointes de meringue dorées au chalumeau
        P('M10 38 L54 38 L49 52 Q32 56 15 52Z', '#d4903c', 2.1) +
        E(32, 38, 22, 7.5, '#f2c064', 0, 2) +
        E(32, 38, 18.5, 5.8, '#96d848', 0, 1.45) +
        // volutes de meringue blanche légèrement brunies au sommet
        P('M17 37 C17 29 24 27 26 21 C28 26 30 16 33 14 C36 18 38 25 41 21 C43 27 47 30 47 37 Q32 42 17 37Z', '#fffef8', 2) +
        L('M26 21 Q27 25 25 28 M33 14 Q35 20 33 25 M41 21 Q42 25 40 29', 1.6, '#d69034'),

    tiramisu: () =>
        SHADOW(32, 57, 23, 3) +
        // assiette + belle part de tiramisu en couches mascarpone/biscuit poudrée de cacao
        E(32, 50, 24, 7.5, '#fffdf8', 0, 2) +
        P('M14 31 L38 23 L52 31 L52 46 L28 52 L14 44Z', '#fff8e8', 2.1) +
        F('M14 37 L28 43 L52 37 L52 40.5 L28 46.5 L14 40.5Z', '#784220') +
        F('M14 41.5 L28 47.5 L52 41.5 L52 45.5 L28 51.5 L14 44.5Z', '#e8d8b8', 0.65) +
        // dessus poudré cacao riche + grain de café posé au centre
        F('M14 31 L38 23 L52 31 L28 37Z', '#5c2e14', 0.95) +
        L('M14 31 L28 37 L52 31 M28 37 L28 52', 1.5) +
        E(33, 29, 3.6, 2.3, '#3a1a0c', -18, 1.15) +
        L('M31 29.5 Q33 28.5 35 28.5', 0.9, '#c89862'),

    bananasFlambe: () =>
        SHADOW(32, 57, 25, 3) +
        // assiette + bananes dorées au caramel couronnées d'une flamme bleue et or
        E(32, 48, 26, 9, '#fffdf8', 0, 2) +
        E(32, 47, 19, 6, '#c86814', 0, 1.3) +
        // 2 demi-bananes caramélisées dorées
        P('M15 44 Q28 37 46 43 Q35 50 15 44Z', '#f6c842', 1.85) +
        P('M19 48 Q32 42 49 47 Q38 54 19 48Z', '#fae062', 1.85) +
        // flamme de rhum bleu-azur et pointe dorée
        P('M32 10 C40 19 43 29 38 38 Q32 41 26 38 C21 29 24 19 32 10Z', '#ff981e', 1.75) +
        P('M32 22 C37 27 38 34 32 39 C26 34 27 27 32 22Z', '#42b4f8', 0) +
        P('M32 28 C34.5 31 34.5 35 32 38 C29.5 35 29.5 31 32 28Z', '#dff6ff', 0),

    islandCocktail: () =>
        SHADOW(32, 59, 14, 2.6) +
        // parasol rouge + paille + tranche d'ananas + verre ouragan coucher de soleil
        L('M24 23 L17 9', 1.8, '#a46834') +
        P('M9 14 Q16 5 26 10Z', '#e42c34', 1.55) +
        L('M36 22 L43 8', 2.4, '#ff5c74') +
        P('M40 22 L51 17 L48 28Z', '#fae038', 1.5) +
        // grand verre ouragan dégradé mangue -> grenadine
        P('M21 21 L43 21 C45 31 40 37 42 44 C41 48 37 50 32 50 C27 50 23 48 22 44 C24 37 19 31 21 21Z', '#ffba28', 2.05) +
        F('M22 38 L42 38 C42 45 38 49 32 49 C26 49 22 45 22 38Z', '#e83442', 0.85) +
        P('M21 21 L43 21 C45 31 40 37 42 44 C41 48 37 50 32 50 C27 50 23 48 22 44 C24 37 19 31 21 21Z', 'none', 2.05) +
        L('M32 50 L32 57 M24 57 L40 57', 2.1, '#3a2618') +
        HL(25, 31, 1.8, 5.5, 8, 0.55),

    // =============== TERRES DU NORD — 6 ICÔNES ===============
    ryeBread: () =>
        SHADOW(32, 56, 25, 3) +
        // miche rustique de pain de seigle noir farinée et grignée en croisillons
        P('M9 44 C9 26 19 20 32 20 C45 20 55 26 55 44 C55 51 45 54 32 54 C19 54 9 51 9 44Z', '#5c3822', 2.1) +
        F('M36 21 C47 23 54 31 54 44 C54 50 45 53 32 53.5 C43 50 46 37 36 21Z', '#3a1e10', 0.5) +
        E(32, 31, 15, 7, '#f2e6d0', 0, 0) +
        L('M22 27 L34 37 M30 25 L42 35 M42 27 L30 37 M34 25 L22 35', 1.6, '#5c3822'),

    karelianPie: () =>
        SHADOW(32, 56, 24, 3) +
        // pirogue de Carélie ovale à bordure de seigle plissée et cœur de riz doré
        E(32, 39, 25, 13.5, '#8a5832', 0, 2.1) +
        E(32, 39, 17, 7.8, '#fff4d4', 0, 1.6) +
        // taches dorées de cuisson sur la bouillie de riz + plis sur la croûte
        E(26, 38, 3.6, 1.8, '#c88424', -10, 0) +
        E(38, 40, 3.8, 2, '#c88424', 12, 0) +
        L('M15 31 L18 35 M23 27 L25 32 M32 26 L32 31 M41 27 L39 32 M49 31 L46 35 M15 47 L18 43 M23 51 L25 46 M32 52 L32 47 M41 51 L39 46 M49 47 L46 43', 1.35, '#5a3418'),

    pulla: () =>
        SHADOW(32, 56, 25, 3) +
        // brioche nordique tressée dorée pulla parsemée de gros grains de sucre perlé
        E(19, 39, 11.5, 9.5, '#d8882e', -20, 2) +
        E(32, 38, 12.5, 10.5, '#e69838', 0, 2) +
        E(45, 39, 11.5, 9.5, '#d8882e', 20, 2) +
        L('M24 31 Q28 38 24 46 M40 31 Q36 38 40 46', 1.7, '#9a5414') +
        // gros sucre perlé blanc
        FC(20, 35, 1.8, '#fffdf8') +
        FC(31, 33, 2, '#fffdf8') +
        FC(35, 38, 1.8, '#fffdf8') +
        FC(44, 35, 1.8, '#fffdf8') +
        FC(28, 41, 1.7, '#fffdf8'),

    cloudberryTart: () =>
        SHADOW(32, 56, 24, 3) +
        // tartelette nordique dorée garnie de baies de chicoutai ambrées brillantes
        P('M10 38 L54 38 L49 52 Q32 56 15 52Z', '#d6903c', 2.1) +
        E(32, 38, 22, 8.5, '#f2c060', 0, 2) +
        E(32, 38, 18, 6.2, '#fff4cc', 0, 1.3) +
        // grappes de baies ambrées de chicoutai + petite feuille verte ancrée
        C(23, 36, 4.4, '#f6a224', 1.35) +
        C(32, 34, 4.8, '#ffb82e', 1.35) +
        C(41, 36, 4.4, '#f6a224', 1.35) +
        C(28, 40, 4.2, '#f2921c', 1.3) +
        C(37, 40, 4.2, '#f2921c', 1.3) +
        leaf(33, 30, 8, -32, '#469e3a', 0.45) +
        HL(30.5, 32.5, 1.5, 1, -18, 0.7),

    salmonSoup: () =>
        SHADOW(32, 57, 22, 3) +
        // bol nordique blanc à liseré bleu rempli de lohikeitto crème, dés de saumon et aneth
        L('M26 19 Q24 14 27 10 M37 19 Q35 14 38 10', 1.5, '#c4ced8') +
        P('M9 32 L55 32 Q54 54 32 56 Q10 54 9 32Z', '#fffdf8', 2.1) +
        L('M13 43 Q32 48 51 43', 2.2, '#3c78b8') +
        E(32, 32, 23, 6.8, '#fffdf8', 0, 2) +
        E(32, 32, 20, 5.2, '#fff2cc', 0, 1.4) +
        // dés de saumon rose-orangé et aneth frais
        R(21, 29.5, 5.5, 3.8, 1.4, '#ff7e52', 1.1) +
        R(35, 30, 5.5, 3.8, 1.4, '#ff7e52', 1.1) +
        R(28, 32, 5, 3.5, 1.3, '#f6d884', 1) +
        L('M29 29 L35 28 M31 28 L33 32', 1.3, '#3c9a38'),

    mushroomSoup: () =>
        SHADOW(32, 57, 22, 3) +
        // bol en grès rustique fumant de velouté de cèpes garni de lamelles de champignons
        L('M26 19 Q24 14 27 10 M37 19 Q35 14 38 10', 1.5, '#c4ced8') +
        P('M9 32 L55 32 Q54 54 32 56 Q10 54 9 32Z', '#7a5c44', 2.1) +
        F('M36 33 L54 33 Q52 52 32 55.5 Q40 49 36 33Z', '#4c3422', 0.48) +
        E(32, 32, 23, 6.8, '#9c7c60', 0, 2) +
        E(32, 32, 20, 5.2, '#cbb48c', 0, 1.4) +
        // 2 petites coupes de cèpes flottant à la surface + spirale crème
        P('M21 31 C21 27 28 27 28 31 L26 31 L26 34 L23 34 L23 31Z', '#8c542c', 1.15) +
        P('M36 31 C36 27 43 27 43 31 L41 31 L41 34 L38 34 L38 31Z', '#8c542c', 1.15) +
        FC(32, 31, 1.7, '#48a03c'),

    // =============== TERRES D'ASIE — 8 ICÔNES ===============
    shiitakeNoodles: () =>
        SHADOW(32, 57, 22, 3) +
        // bol laqué rouge-noir débordant de nouilles sautées, champignons shiitake et baguettes
        L('M32 23 L54 11 M34 26 L56 17', 2.3, '#a86c34') +
        // dôme de nouilles dorées + shiitakes bruns et ciboule verte
        P('M12 34 C14 20 23 17 32 17 C41 17 50 20 52 34Z', '#f6d064', 2) +
        L('M17 28 Q26 24 35 29 M22 23 Q32 20 44 25 M16 32 Q30 29 47 32', 1.4, '#c4861e') +
        E(24, 24, 5.2, 3.2, '#7c4624', -14, 1.25) +
        E(38, 25, 5.2, 3.2, '#7c4624', 12, 1.25) +
        FC(31, 22, 1.7, '#46a43c') +
        // bol laqué noir à bandeau vermillon
        P('M9 34 L55 34 Q53 54 32 56 Q11 54 9 34Z', '#2d282c', 2.1) +
        L('M12 42 Q32 47 52 42', 2.6, '#d82c2c'),

    bokChoyWok: () =>
        SHADOW(32, 57, 24, 3) +
        // wok noir en fonte + pak choï vert brillant glacé et lamelles de gingembre doré
        L('M49 35 L60 28', 3.6, '#34363c') +
        P('M8 34 L52 34 Q50 53 30 55 Q10 53 8 34Z', '#34363c', 2.1) +
        E(30, 34, 22, 6.8, '#4a4e58', 0, 1.95) +
        // feuilles vertes brillantes de pak choï à côtes blanches
        E(22, 32, 7.5, 4.4, '#44a83c', -18, 1.4) +
        E(37, 32, 7.5, 4.4, '#56bc48', 16, 1.4) +
        E(29, 34, 6.8, 3.8, '#eef6e2', 0, 1.2) +
        // éclats de gingembre doré
        FC(26, 31, 1.8, '#f6c844') +
        FC(35, 34, 1.8, '#f6c844'),

    shiitakeBao: () =>
        SHADOW(32, 57, 23, 3) +
        // vapeur + panier vapeur en bambou tressé garni de 3 baozis blancs plissés
        L('M25 14 Q23 10 26 6 M39 14 Q37 10 40 6', 1.5, '#c4ced8') +
        // 3 baozis blancs rebondis et plissés au sommet
        C(22, 31, 9, '#fffef8', 1.9) +
        C(42, 31, 9, '#fffef8', 1.9) +
        C(32, 26, 9.5, '#ffffff', 1.95) +
        L('M32 19 L30 23 M32 19 L34 23 M32 19 L32 24', 1.15, '#c8bca6') +
        // panier rond en bambou
        P('M9 36 L55 36 L53 51 Q32 57 11 51Z', '#d8a65a', 2.1) +
        F('M36 37 L54 37 L52 50.5 Q42 54.5 32 55Z', '#a47430', 0.45) +
        L('M10 43 Q32 48 54 43', 1.8, '#986826'),

    lotusDimSum: () =>
        SHADOW(32, 57, 23, 3) +
        // panier vapeur en bambou garni de 3 raviolis dim sum plissés en demi-lune
        P('M9 37 L55 37 L53 51 Q32 57 11 51Z', '#d8a65a', 2.1) +
        E(32, 37, 23, 7.2, '#ebd098', 0, 1.9) +
        // 3 raviolis vapeur translucides plissés
        P('M14 37 C15 26 27 25 30 36 Q22 39 14 37Z', '#fff9ec', 1.7) +
        P('M34 37 C35 26 47 25 50 36 Q42 39 34 37Z', '#fff9ec', 1.7) +
        P('M23 39 C24 28 38 28 41 39 Q32 42 23 39Z', '#fffdf6', 1.8) +
        L('M27 32 L29 35 M32 31 L32 35 M37 32 L35 35', 1.1, '#cbb694') +
        L('M10 44 Q32 49 54 44', 1.8, '#986826'),

    umeOnigiri: () =>
        SHADOW(32, 58, 21, 3) +
        // triangle de riz blanc onigiri enveloppé d'algue nori noire et garni d'une prune ume rouge
        P('M32 12 C41 12 52 38 51 48 C50 54 42 56 32 56 C22 56 14 54 13 48 C12 38 23 12 32 12Z', '#fffef9', 2.1) +
        F('M36 14 C44 20 51 39 50 48 C49 53 42 55 32 55.5 C42 52 44 37 36 14Z', '#dcd6cc', 0.45) +
        // bande d'algue nori noire brillante en bas
        P('M21 38 L43 38 L44 55 Q32 56.5 20 55Z', '#223228', 1.9) +
        // prune ume rouge au sommet + petits grains de sésame
        C(32, 23, 4.4, '#e23244', 1.45) +
        FC(24, 32, 1.1, '#4a3828') +
        FC(40, 32, 1.1, '#4a3828') +
        HL(30.8, 21.8, 1.4, 0.9, -20, 0.6),

    yuzuMochi: () =>
        SHADOW(32, 56, 23, 3) +
        // feuille verte + 2 mochis ronds tendres jaune-yuzu pastel poudrés
        E(32, 46, 24, 9, '#4ca242', 0, 2) +
        L('M12 46 L52 46', 1.3, '#2f7228') +
        // mochi arrière et mochi avant rebondis
        E(24, 37, 12, 9.5, '#fae46c', 0, 2) +
        E(40, 39, 12.5, 9.8, '#fce87c', 0, 2.05) +
        F('M44 30 C49 32 52 37 51 43 C49 47 44 48 38 48 C45 45 47 38 44 30Z', '#d6b22c', 0.42) +
        HL(20, 33, 3.6, 1.8, -18, 0.62) +
        HL(36, 35, 3.8, 1.8, -18, 0.65),

    lotusMooncake: () =>
        SHADOW(32, 57, 22, 3) +
        // gâteau de lune traditionnel doré à bords festonnés et motif floral estampé
        P('M12 31 L12 45 C12 51 21 55 32 55 C43 55 52 51 52 45 L52 31Z', '#c87c24', 2.1) +
        F('M36 32 L51.5 32 L51.5 45 C51.5 50 43 54.5 34 54.5Z', '#8e4e0c', 0.48) +
        E(32, 31, 20.5, 11, '#e69832', 0, 2.1) +
        E(32, 31, 15.5, 8, '#f4b448', 0, 1.45) +
        // motif de lotus géométrique estampé sur le dessus
        P('M32 25 L36 31 L32 37 L28 31Z', '#c8761c', 1.15) +
        L('M22 31 L42 31 M32 24 L32 38', 1.2, '#b86814') +
        HL(24, 27, 4.2, 1.5, -14, 0.45),

    kumquatMochi: () =>
        SHADOW(32, 56, 23, 3) +
        // daifuku blanc coupé révélant un kumquat orange vif entier au cœur !
        E(32, 47, 23, 8.5, '#4c9c42', 0, 1.95) +
        // daifuku entier derrière + demi-daifuku coupé devant
        E(22, 37, 12, 9.5, '#fffdf8', 0, 2) +
        E(40, 38, 13, 10.5, '#fffef9', 0, 2.05) +
        E(40, 38, 9.5, 7.4, '#f8e6b4', 0, 1.2) +
        E(40, 38, 6.2, 4.8, '#ff8618', 0, 1.4) +
        L('M40 33.5 L40 42.5 M34.5 38 L45.5 38', 0.95, '#ffe082') +
        HL(18, 33, 3.2, 1.6, -18, 0.7),
});
