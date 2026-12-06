// Phase 1 des produits transformés : 30 icônes phares (Four à pain, Laiterie & Pressoir),
// en complément des 24 gabarits partagés modernisés dans kit.js (~400+ produits améliorés).
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, items, leaf } from '../kit.js';

Object.assign(items, {
    // =============== FOUR À PAIN & BOULANGERIE (9) ===============
    bread: () =>
        SHADOW(32, 56, 23, 3.2) +
        // miche de campagne bien bombée, croûte dorée et 3 grignes farinées
        P('M9 44 C9 26 20 18 32 18 C44 18 55 26 55 44 C55 51 48 54 32 54 C16 54 9 51 9 44Z', '#d88c34', 2.1) +
        F('M37 20 C49 23 54 33 53 45 C52 51 45 53.5 32 53.5 C44 50 47 36 37 20Z', '#9e5816', 0.48) +
        F('M13 46 C19 51 45 51 51 46 C49 53 15 53 13 46Z', '#8a4a12', 0.45) +
        // léger voile de farine sur le sommet
        FE(27, 25, 11, 4.5, '#fff6de', 0.42, -8) +
        // 3 grignes croquantes
        P('M19 31 Q23 23 28 24 Q25 32 19 31Z', '#f6d892', 1.45) +
        P('M29 29 Q33 21 38 23 Q35 31 29 29Z', '#f6d892', 1.45) +
        P('M39 31 Q43 24 47 26 Q44 33 39 31Z', '#f2cf80', 1.45),

    baguette: () =>
        SHADOW(32, 56, 24, 3) +
        `<g transform="translate(32 34) rotate(-32)">` +
        // baguette de tradition élancée et dorée aux 5 grignes
        P('M-28 0 C-28 -7.5 -20 -9 0 -9 C20 -9 28 -7.5 28 0 C28 7.5 20 9 0 9 C-20 9 -28 7.5 -28 0Z', '#df9438', 2.1) +
        F('M-25 2 L25 2 C24 7 15 8.5 0 8.5 C-15 8.5 -24 7 -25 2Z', '#a45e18', 0.52) +
        [-17, -8, 1, 10, 18]
            .map(dx => P(`M${dx - 3.5} -4.5 Q${dx} -7.5 ${dx + 4.5} -3 Q${dx + 1} -0.5 ${dx - 3.5} -4.5Z`, '#f8dca0', 1.25))
            .join('') +
        HL(-12, -5.5, 6, 1.4, -4, 0.42) +
        `</g>`,

    croissant: () =>
        SHADOW(32, 56, 23, 3) +
        // croissant pur beurre feuilleté galbé en 5 segments
        P('M8 46 C7 34 15 24 24 23 C28 19 36 19 40 23 C49 24 57 34 56 46 C53 51 46 50 43 44 C39 40 25 40 21 44 C18 50 11 51 8 46Z', '#e49830', 2.1) +
        F('M36 22 C47 24 56 34 55 45 C52 50 47 49 44 43 C47 36 44 27 36 22Z', '#b46616', 0.48) +
        // plis feuilletés caractéristiques
        P('M24 23 C21 30 21 37 24 41 C28 40 36 40 40 41 C43 37 43 30 40 23 C36 19 28 19 24 23Z', '#f2ae3e', 1.9) +
        L('M17 29 Q15 37 18 45 M47 29 Q49 37 46 45', 1.7, '#9e5814') +
        HL(30, 25, 5.5, 2.2, -10, 0.58) +
        HL(17, 34, 2.4, 1.4, -30, 0.45),

    brioche: () =>
        SHADOW(32, 57, 19, 3) +
        // moule cannelé papier-beurre + corps doré + boule parisienne vernie
        P('M14 38 L50 38 L46 54 Q32 57 18 54Z', '#c97422', 2.1) +
        F('M36 39 L49.5 39 L45.5 53.5 Q39 56 32 56Z', '#964e12', 0.45) +
        L('M21 40 L23 54 M28 40 L29 55 M36 40 L35 55 M43 40 L41 54', 1.3, '#8c4810') +
        P('M12 38 C11 26 21 22 32 22 C43 22 53 26 52 38 Q32 43 12 38Z', '#eca034', 2.1) +
        // petite tête de brioche brillante
        C(32, 20, 10.5, '#f4b03e', 2.1) +
        F('M35 11 C42 14 43 24 37 29 C33 30 29 30 27 29 C35 28 39 19 35 11Z', '#c07218', 0.45) +
        HL(28, 16.5, 3.2, 2, -24, 0.65) +
        HL(22, 31, 4.2, 1.8, -16, 0.5),

    focaccia: () =>
        SHADOW(32, 56, 24, 3) +
        // focaccia dorée moelleuse à l'huile d'olive, tomates cerises et romarin
        P('M10 42 C9 29 19 23 32 23 C45 23 55 29 54 42 C53 51 44 54 32 54 C20 54 11 51 10 42Z', '#e8aa46', 2.1) +
        F('M12 45 C18 51 46 51 52 45 C50 53 14 53 12 45Z', '#b47222', 0.5) +
        // fossettes dorées, tomates cerises rouges et aiguilles de romarin
        E(21, 34, 3.2, 2, '#c88428', -10, 0) +
        E(43, 35, 3.2, 2, '#c88428', 10, 0) +
        E(32, 42, 3.4, 2, '#c88428', 0, 0) +
        C(23, 33, 4.2, '#e2342c', 1.5) +
        FC(21.6, 31.8, 1.2, '#ff9888') +
        C(41, 34, 4.2, '#e2342c', 1.5) +
        FC(39.6, 32.8, 1.2, '#ff9888') +
        C(32, 41, 3.8, '#e83c34', 1.45) +
        L('M27 28 L33 32 M31 27 L29 33 M16 40 L21 43 M44 41 L49 38', 1.6, '#3e8c34') +
        FC(36, 29, 1.1, '#fffdf6') +
        FC(26, 44, 1.1, '#fffdf6'),

    garlicBread: () =>
        SHADOW(32, 57, 23, 3) +
        // vapeur chaude appétissante
        L('M24 19 Q22 14 25 10 M36 17 Q34 12 37 8', 1.5, '#c8d2dc') +
        // deux tranches diagonales croustillantes de pain grillé au beurre d'ail persillé
        `<g transform="translate(27 34) rotate(-20)">` +
        R(-18, -9, 36, 18, 8, '#cf802c', 2.05) +
        R(-14, -6, 28, 12, 5.5, '#f8dc6e', 1.5) +
        FC(-7, -1, 1.8, '#429c38') +
        FC(2, 1, 2, '#429c38') +
        FC(9, -2, 1.7, '#36842c') +
        FC(-1, -2.5, 1.4, '#fff8d4') +
        `</g>` +
        `<g transform="translate(36 44) rotate(-14)">` +
        R(-18, -9, 36, 18, 8, '#d88832', 2.05) +
        R(-14, -6, 28, 12, 5.5, '#fae278', 1.5) +
        FC(-8, 1, 1.8, '#429c38') +
        FC(0, -1, 2.1, '#429c38') +
        FC(8, 1.5, 1.8, '#36842c') +
        FC(4, -2, 1.4, '#fff8d4') +
        FC(-4, -2, 1.4, '#fff8d4') +
        `</g>`,

    quiche: () =>
        SHADOW(32, 56, 24, 3) +
        // quiche aux légumes dorée en pâte brisée cannelée avec tomates, courgettes et herbes
        P('M8 38 L56 38 L51 51 Q50 54 46 54 L18 54 Q14 54 13 51Z', '#d48632', 2.1) +
        F('M37 38 L55.5 38 L50.5 51 Q49 53.5 45 53.5 L34 53.5Z', '#9e5a18', 0.44) +
        L('M17 41 L19 52 M25 41 L26 52 M32 41 L32 52 M39 41 L38 52 M47 41 L45 52', 1.2, '#9c5a1a') +
        E(32, 38, 24, 8.8, '#ebb252', 0, 2.05) +
        E(32, 38, 19.6, 6.4, '#f8d262', 0, 1.65) +
        FE(32, 37.5, 13, 3.8, '#e8a232', 0.45) +
        // légumes du potager colorés (tomates cerises, courgettes vertes, poivron doré)
        C(22, 37, 3.2, '#e4322c', 1.2) +
        C(39, 36, 3.2, '#e4322c', 1.2) +
        C(31, 40, 3.1, '#58b442', 1.2) +
        C(28, 35, 2.8, '#469e38', 1.15) +
        C(43, 39, 2.8, '#58b442', 1.15) +
        FC(34, 35, 1.7, '#f89220') +
        FC(18, 39, 1.6, '#449c36'),

    galetteRois: () =>
        SHADOW(32, 57, 24, 3) +
        // galette feuilletée dorée rayée en épis
        P('M9 43 L55 43 L52 52 Q32 56 12 52Z', '#c87c24', 2.1) +
        E(32, 42, 23, 9.5, '#eca438', 0, 2.1) +
        L('M32 33 Q24 38 15 44 M32 33 Q32 39 32 51 M32 33 Q40 38 49 44 M20 36 Q26 42 24 49 M44 36 Q38 42 40 49', 1.3, '#a45e16') +
        // couronne royale en papier doré posée dessus
        P('M21 31 L19 16 L26 23 L32 13 L38 23 L45 16 L43 31 Q32 34 21 31Z', '#f8cc2c', 1.9) +
        F('M32 14 L38 23 L44.5 16.5 L42.5 30.5 Q37 32 32 32Z', '#d49a14', 0.45) +
        FC(32, 24, 2, '#e22a38') +
        FC(25, 26, 1.6, '#387ae0') +
        FC(39, 26, 1.6, '#2ea85a'),

    lemonTart: () =>
        SHADOW(32, 56, 24, 3) +
        // fond de tarte sablée dorée + crème citron + pics de meringue flambés
        P('M9 40 L55 40 L50 52 Q49 54 45 54 L19 54 Q15 54 14 52Z', '#d28632', 2.1) +
        E(32, 40, 23, 8.2, '#eab04e', 0, 2) +
        E(32, 40, 18.8, 5.8, '#fae038', 0, 1.5) +
        // dômes de meringue blanche aux pointes caramélisées
        P('M17 39 Q21 25 25 38 Q32 16 39 38 Q43 25 47 39 Q32 45 17 39Z', '#fffef8', 1.95) +
        F('M30 22 Q32 17 34 22 Q32 24 30 22Z', '#d48228', 0.85) +
        F('M19.5 31 Q21 26.5 22.5 31Z', '#d48228', 0.8) +
        F('M41.5 31 Q43 26.5 44.5 31Z', '#d48228', 0.8) +
        HL(29, 31, 3, 2, -20, 0.7),

    // =============== LAITERIE & FROMAGERIE CLASSIQUE (15) ===============
    butter: () =>
        SHADOW(32, 56, 24, 3) +
        // beurrier en porcelaine + plaquette de beurre fermier doré + pat coupé
        E(32, 47, 26, 9, '#fffdf8', 0, 2) +
        E(32, 46, 20, 6.2, '#eaf0f4', 0, 1.2) +
        P('M15 34 L38 28 L49 34 L49 45 L26 49 L15 44Z', '#fce062', 2) +
        F('M26 39 L49 34 L49 45 L26 49Z', '#e4b82c', 0.55) +
        F('M15 34 L38 28 L49 34 L26 39Z', '#fff29c', 0.85) +
        L('M26 39 L26 49 M15 34 L26 39 L49 34', 1.5) +
        // tranche de beurre coupée devant
        P('M11 45 L19 42 L24 45 L24 51 L16 53 L11 50Z', '#ffe878', 1.8),

    cream: () =>
        SHADOW(32, 58, 18, 3) +
        // cuillère en bois plongée dans un pot de crème fraîche en grès
        L('M35 28 L47 10', 4.6, '#3a2618') +
        L('M35 28 L47 10', 2.6, '#c68846') +
        P('M15 26 L49 26 L46 53 Q32 58 18 53Z', '#4d7cb8', 2.1) +
        F('M36 27 L48.5 27 L45.5 52.5 Q39 56 32 56Z', '#31568a', 0.45) +
        // collerette et dôme onctueux de crème fraîche
        P('M14 27 C15 18 24 15 32 16 C40 15 49 18 50 27 Q43 34 38 29 Q32 36 26 29 Q21 34 14 27Z', '#fffdf2', 2) +
        HL(24, 21, 5, 2, -16, 0.8) +
        R(22, 39, 20, 9, 2, '#fffdf6', 1.5),

    cheese: () =>
        SHADOW(32, 56, 24, 3) +
        // belle part triangulaire d'emmental doré aux yeux bien creusés
        P('M10 35 L48 21 L54 27 L54 47 L10 51Z', '#f8c834', 2.1) +
        F('M10 35 L54 27 L54 47 L10 51Z', '#ebb022', 0.65) +
        F('M10 35 L48 21 L54 27 L10 35Z', '#ffe268', 0.85) +
        L('M10 35 L54 27', 1.7) +
        C(24, 42, 4.2, '#c88412', 1.4) +
        C(39, 36, 4.8, '#c88412', 1.4) +
        C(46, 44, 3.2, '#c88412', 1.3) +
        C(17, 47, 2.6, '#c88412', 1.2) +
        E(33, 29, 3.5, 1.8, '#d49418', -16, 1.1),

    goatCheese: () =>
        SHADOW(32, 57, 24, 3) +
        // planchette + bûche de chèvre blanche croûtée + rondelle tranchée + brin de thym
        R(8, 44, 48, 10, 4, '#c0884c', 2) +
        P('M15 30 L42 30 C46 30 48 35 48 39 C48 43 46 46 42 46 L15 46 C11 46 10 42 10 38 C10 34 11 30 15 30Z', '#f6f2e8', 2.05) +
        F('M13 40 L47 40 C47 44 45 45.5 42 45.5 L15 45.5 C13 45.5 12 43 13 40Z', '#d8d0be', 0.5) +
        E(43, 38, 5, 8, '#fffdf8', 0, 1.8) +
        // tranche posée devant
        E(48, 46, 5.2, 7, '#fffdf8', 22, 1.85) +
        L('M22 33 L32 30 M25 32 L26 28 M29 31 L31 27', 1.4, '#4e9644'),

    yogurt: () =>
        SHADOW(32, 58, 17, 3) +
        // pot en verre fermier de yaourt onctueux au ruban bleu et filet de miel
        P('M18 22 L46 22 L43 54 Q32 58 21 54Z', '#eef8ff', 2.1) +
        F('M20 26 L44 26 L41.5 53 Q32 56.5 22.5 53Z', '#fffef8') +
        F('M36 26 L44 26 L41.5 53 Q37 55.5 32 55.5Z', '#dce4ec', 0.45) +
        // filet de miel doré au sommet
        P('M19 25 L45 25 L44 31 Q38 35 35 29 Q31 38 27 30 Q22 34 19 29Z', '#f4b024', 1.4) +
        E(32, 22, 14, 3.6, '#fffef8', 0, 1.9) +
        R(16, 17, 32, 6, 2.5, '#5aa4e6', 1.9) +
        HL(23, 36, 1.8, 7, 0, 0.7),

    ricePudding: () =>
        SHADOW(32, 57, 22, 3) +
        // bâton de cannelle posé sur le bol de riz au lait crémeux
        L('M36 30 L50 18', 4.6, '#3a2618') +
        L('M36 30 L50 18', 2.8, '#a65424') +
        P('M10 32 L54 32 Q53 54 32 56 Q11 54 10 32Z', '#f6efe2', 2.1) +
        F('M37 33 L53 33 Q51 53 32 55.5 Q40 49 37 33Z', '#d0c2a8', 0.48) +
        E(32, 32, 22, 6.8, '#fffdf2', 0, 1.9) +
        // grains de riz crémeux et poudre de cannelle
        [
            [23, 31],
            [30, 29],
            [37, 32],
            [27, 34],
            [34, 35],
        ]
            .map(([x, y]) => E(x, y, 2.4, 1.3, '#f0e4c8', -12, 0.8))
            .join('') +
        FC(31, 31, 1.1, '#a65424') +
        FC(35, 30, 1, '#a65424') +
        FC(26, 32, 1, '#a65424'),

    soyMilk: () =>
        SHADOW(32, 58, 17, 3) +
        // brique fermière de lait de soja avec bec plié et étiquette verte
        P('M18 22 L32 10 L46 22 L46 55 L18 55Z', '#fffef8', 2.1) +
        P('M32 10 L46 22 L46 55 L38 55 L38 22Z', '#dce6d8', 0) +
        P('M18 22 L32 10 L46 22 L46 55 L18 55Z', 'none', 2.1) +
        L('M18 22 L46 22 M38 22 L38 55', 1.6) +
        R(20, 31, 17, 15, 2, '#62b444', 1.5) +
        E(28.5, 38.5, 4.5, 3, '#d8f498', -18, 1.2) +
        R(28, 7, 8, 4.5, 1.5, '#52a438', 1.6),

    tofu: () =>
        SHADOW(32, 57, 24, 3) +
        // planchette de bambou + bloc de tofu soyeux blanc + tranches + ciboulette
        R(8, 42, 48, 12, 4, '#c89a56', 2) +
        P('M15 26 L39 22 L49 28 L49 43 L25 47 L15 41Z', '#fffef6', 2.05) +
        F('M25 32 L49 28 L49 43 L25 47Z', '#e4dec8', 0.58) +
        L('M15 26 L25 32 L49 28 M25 32 L25 47 M37 30 L37 45', 1.45) +
        FC(29, 27, 1.8, '#46a438') +
        FC(34, 26, 1.6, '#58ba46') +
        FC(31, 29, 1.5, '#3c8e32'),

    mozzarella: () =>
        SHADOW(32, 57, 22, 3) +
        // bol bleu-blanc garni de 3 boules de mozzarella di bufala brillantes et basilic
        P('M11 36 L53 36 Q51 54 32 56 Q13 54 11 36Z', '#eef4fa', 2.1) +
        L('M14 43 Q32 48 50 43', 1.8, '#4a7ec4') +
        leaf(19, 34, 13, -142, '#3a983c', 0.5) +
        leaf(45, 34, 13, -38, '#4eb048', 0.5) +
        C(23, 35, 8.8, '#fffef8', 1.95) +
        HL(20, 32, 2.4, 3.2, -22, 0.85) +
        C(41, 35, 8.8, '#fffef8', 1.95) +
        HL(38, 32, 2.4, 3.2, -22, 0.85) +
        C(32, 30, 9.6, '#fffef8', 2) +
        HL(28.5, 26.5, 2.8, 3.6, -22, 0.9),

    camembert: () =>
        SHADOW(32, 56, 24, 3) +
        // boîte ronde en peuplier + camembert à croûte fleurie et part coulante dorée
        P('M10 37 L54 37 L54 47 Q32 54 10 47Z', '#dcb478', 2) +
        E(32, 36, 22, 9, '#fffef6', 0, 2.05) +
        // encoche ouverte révélant le cœur fondant doré
        P('M32 36 L52 40 L52 46 L32 42Z', '#f8d658', 1.6) +
        P('M32 36 L49 32 L54 39 L32 36Z', '#ffe478', 1.5) +
        HL(23, 33, 5.5, 2, -10, 0.65),

    bleu: () =>
        SHADOW(32, 56, 23, 3) +
        // part haute de fromage bleu persillé aux veines bleu-vert
        P('M11 36 L47 19 L53 26 L53 48 L11 51Z', '#f4efe0', 2.1) +
        F('M11 36 L53 26 L53 48 L11 51Z', '#e4dec8', 0.6) +
        L('M11 36 L53 26', 1.7) +
        // veines persillées bleu-vert caractéristiques
        L('M22 44 Q26 39 24 35 M32 46 Q35 40 39 36 M43 45 Q46 38 44 31 M28 31 Q34 29 37 26', 2.1, '#3c6e78') +
        FC(26, 42, 1.8, '#2d5660') +
        FC(38, 41, 2, '#2d5660') +
        FC(46, 36, 1.7, '#2d5660'),

    cremeBrulee: () =>
        SHADOW(32, 57, 22, 3) +
        // ramequin blanc cannelé + surface caramel ambré brillant + gousse vanille
        P('M11 33 L53 33 L49 52 Q32 57 15 52Z', '#fffdf8', 2.1) +
        F('M37 34 L52 34 L48.5 51.5 Q41 55 32 55.5Z', '#d6dde4', 0.45) +
        L('M18 37 L20 51 M25 38 L26 53 M32 38 L32 54 M39 38 L38 53 M46 37 L44 51', 1.2, '#c8d0d8') +
        E(32, 33, 21, 7.2, '#fffdf8', 0, 2) +
        E(32, 33, 18.2, 5.4, '#c86818', 0, 1.4) +
        FE(29, 32, 12, 3.2, '#e68c28', 0.65) +
        HL(24, 31.2, 5, 1.4, -6, 0.68) +
        L('M34 31 Q42 25 48 21', 2.2, '#3c2014'),

    roquefort: () =>
        SHADOW(32, 56, 23, 3) +
        // part noble de Roquefort sur feuille d'or + cerneau de noix
        E(32, 49, 25, 6.5, '#f2c848', 0, 1.8) +
        P('M12 36 L46 18 L52 25 L52 46 L12 49Z', '#faf6ec', 2.1) +
        F('M12 36 L52 25 L52 46 L12 49Z', '#e8e2d0', 0.55) +
        L('M12 36 L52 25', 1.7) +
        L('M21 44 Q25 38 23 34 M31 44 Q35 37 40 33 M44 43 Q47 36 45 29', 2.3, '#2c5c64') +
        FC(28, 41, 2.2, '#234a52') +
        FC(41, 39, 2.2, '#234a52') +
        C(17, 48, 5, '#b87e42', 1.6),

    truffleBrie: () =>
        SHADOW(32, 56, 24, 3) +
        // brie crémeux ouvert en deux révélant une ligne noire de truffe
        E(32, 46, 24, 8, '#c68e50', 0, 1.9) +
        P('M12 34 L52 34 L52 45 Q32 51 12 45Z', '#fffef6', 2) +
        E(32, 34, 20, 8, '#fffef6', 0, 2) +
        // part découpée montrant la strate noire de truffe
        P('M32 34 L52 38 L52 45 L32 41Z', '#fae282', 1.5) +
        L('M32 37.5 L52 41.5', 2.8, '#2c221e') +
        FC(26, 32, 1.6, '#2c221e') +
        FC(34, 30, 1.4, '#2c221e'),

    burrata: () =>
        SHADOW(32, 57, 23, 3) +
        // assiette + tomates + basilic + burrata nacrée nouée au sommet
        E(32, 46, 25, 9.5, '#fffdf8', 0, 2) +
        C(19, 43, 6.2, '#e4342c', 1.7) +
        C(45, 43, 6.2, '#e4342c', 1.7) +
        leaf(21, 38, 13, -145, '#3e9a3c', 0.48) +
        leaf(43, 38, 13, -35, '#4eb048', 0.48) +
        P('M21 43 C19 32 25 24 32 24 C39 24 45 32 43 43 C41 49 23 49 21 43Z', '#fffef8', 2.1) +
        // nœud plissé de burrata au sommet
        P('M28 24 L26 19 Q32 21 38 19 L36 24Z', '#f4efe0', 1.7) +
        HL(26, 33, 3, 5, -18, 0.85),

    // =============== PRESSOIR & BOISSONS PHARES (6) ===============
    cider: () =>
        SHADOW(32, 59, 14, 2.6) +
        // bouteille champenoise de cidre fermier avec bouchon liège + muselet et étiquette pomme
        P('M27 11 L37 11 L37 22 Q46 27 46 37 L46 55 Q46 59 42 59 L22 59 Q18 59 18 55 L18 37 Q18 27 27 22Z', '#4c7c32', 2.1) +
        F('M20 35 L44 35 L44 55 Q44 57.5 41.5 57.5 L22.5 57.5 Q20 57.5 20 55Z', '#e49e22', 0.65) +
        F('M37 23 Q45.5 28 45.5 37 L45.5 55 Q45.5 58 41.5 58 L36 58Z', 'rgba(18,34,12,.26)') +
        P('M26 5 C26 2 38 2 38 5 L37 13 L27 13Z', '#cfa062', 1.8) +
        R(26, 10, 12, 6, 1.5, '#d8382c', 1.5) +
        R(21, 35, 22, 16, 2.2, '#fff8e2', 1.65) +
        C(32, 43.5, 4.6, '#e2322c', 1.3) +
        L('M32 39 L34 36.5', 1.3, '#4c8e32') +
        F('M21.5 29 L24 27 L24 53 L21.5 53Z', '#fff', 0.4),

    tableWine: () =>
        SHADOW(32, 59, 18, 2.6) +
        // bouteille bordelaise de vin rouge rubis + petit verre de dégustation
        P('M20 6 L29 6 L29 20 Q36 24 36 32 L36 55 Q36 59 32 59 L17 59 Q13 59 13 55 L13 32 Q13 24 20 20Z', '#344c2e', 2.05) +
        R(19, 4, 11, 10, 1.8, '#9e1c28', 1.8) +
        R(15, 34, 19, 14, 2, '#fff7e4', 1.55) +
        L('M18 39 L31 39 M19 43 L30 43', 1.2, '#9e1c28') +
        F('M16 25 L18.5 23 L18.5 53 L16 53Z', '#fff', 0.38) +
        // verre à pied garni de vin rubis devant
        P('M39 32 L53 32 C53 42 49 46 46 46 C43 46 39 42 39 32Z', '#eef6ff', 1.85) +
        F('M40.5 37 L51.5 37 C51 42 48.5 45 46 45 C43.5 45 41 42 40.5 37Z', '#a61c2e', 0.92) +
        L('M46 46 L46 57 M41 57 L51 57', 2, '#3a2618'),

    pommeau: () =>
        SHADOW(32, 59, 16, 2.8) +
        // carafe ventrue ambrée de pommeau normand au bouchon boisé
        P('M27 12 L37 12 L37 22 C48 25 52 36 49 48 C47 56 41 58 32 58 C23 58 17 56 15 48 C12 36 16 25 27 22Z', '#f4ead8', 2.1) +
        F('M17 35 C17 28 24 25 32 25 C40 25 47 28 47 35 C49 46 45 56 32 56.5 C19 56 15 46 17 35Z', '#c45e14', 0.88) +
        F('M36 25 C44 27 49 36 47 47 C45 55 39 57 32 57 C41 53 43 39 36 25Z', '#7c3208', 0.45) +
        R(25, 6, 14, 7, 2.5, '#8a5426', 1.9) +
        R(22, 36, 20, 13, 2, '#fff6dc', 1.55) +
        C(32, 42.5, 4, '#e68c1e', 1.2) +
        HL(22, 33, 2.6, 7.5, 16, 0.52),

    lemonade: () =>
        SHADOW(32, 59, 15, 2.6) +
        // grand verre de limonade glacée pétillante avec rondelle de citron et paille rayée
        L('M38 16 L47 4', 3.2, '#e2412f') +
        L('M40 13 L45 6', 1.4, '#fff') +
        C(44, 18, 8.5, '#fae032', 1.8) +
        C(44, 18, 6.4, '#fff696', 0) +
        P('M17 16 L45 16 L41 57 L21 57Z', '#e8f8ff', 2.1) +
        F('M19 25 L43 25 L40 55 L22 55Z', '#fff078', 0.92) +
        R(23, 29, 7, 7, 1.6, '#ffffff', 1.25) +
        R(32, 35, 7, 7, 1.6, '#ffffff', 1.25) +
        FC(26, 46, 1.5, '#fff', 0.85) +
        FC(34, 49, 1.2, '#fff', 0.85) +
        FC(29, 51, 1.1, '#fff', 0.8) +
        F('M20 19 L23 19 L25 53 L22 53Z', '#fff', 0.5) +
        P('M17 16 L45 16 L41 57 L21 57Z', 'none', 2.1),

    summerPunch: () =>
        SHADOW(32, 57, 23, 3) +
        // louche + grand bol de punch d'été corail garni de rondelle d'orange et menthe
        L('M37 28 L49 12', 3.2, '#b8c4d0') +
        P('M11 31 L53 31 Q52 54 32 56 Q12 54 11 31Z', '#eef6fc', 2.1) +
        F('M13 33 L51 33 Q49 52 32 54 Q15 52 13 33Z', '#f4525c', 0.88) +
        E(32, 31, 21, 6.2, '#ff6e74', 0, 1.9) +
        // rondelle d'orange, menthe et glaçons flottants
        C(23, 28, 5.4, '#f89420', 1.5) +
        C(23, 28, 3.8, '#ffc454', 0) +
        leaf(35, 29, 10, -35, '#44a842', 0.48) +
        R(29, 28, 5, 4.5, 1.2, '#ffffff', 1.1) +
        HL(20, 42, 2.2, 6, -12, 0.52),

    hotSauce: () =>
        SHADOW(32, 59, 13, 2.5) +
        // flacon élancé de sauce pimentée rouge flamme avec capuchon noir et piment
        P('M27 10 L37 10 L38 23 Q44 27 44 35 L44 55 Q44 59 40 59 L24 59 Q20 59 20 55 L20 35 Q20 27 26 23Z', '#e42422', 2.1) +
        F('M36 24 Q43.5 28 43.5 35 L43.5 55 Q43.5 58 39.5 58 L34 58Z', '#9e1014', 0.48) +
        R(26, 4, 12, 8, 2, '#3a2a24', 1.9) +
        R(22, 34, 20, 16, 2.2, '#fff5d6', 1.6) +
        // petit piment flamme sur l'étiquette
        P('M28 41 C28 36 35 36 37 42 C36 46 31 47 28 41Z', '#e6241c', 1.2) +
        L('M29 38 L27 36', 1.3, '#449834') +
        F('M23 27 L25.5 25 L25.5 53 L23 53Z', '#fff', 0.42),
});
