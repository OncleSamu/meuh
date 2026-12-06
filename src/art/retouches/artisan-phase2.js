// Phase 2 des produits transformés : 48 icônes phares de Cuisine, Pâtisserie, Confiserie, Chocolaterie & Pizzeria.
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, items, leaf } from '../kit.js';

// Base de pizza napolitaine ronde à croûte alvéolée dorée
const pizzaBase = (sauceCol = '#dc3226', cheeseCol = '#fae288') =>
    SHADOW(32, 56, 25, 3.2) +
    E(32, 37, 26, 17, '#d89238', 0, 2.1) +
    F('M10 42 C18 52 46 52 54 42 C48 54 16 54 10 42Z', '#a46018', 0.48) +
    E(32, 36.5, 21.5, 13.5, sauceCol, 0, 1.5) +
    E(32, 36.5, 19.2, 11.6, cheeseCol, 0, 0) +
    // découpe discrète en parts
    L('M12 36.5 L52 36.5 M32 23.5 L32 49.5', 0.9, 'rgba(130,68,20,.25)');

Object.assign(items, {
    // =============== CUISINE — 14 CLASSIQUES ===============
    sauce: () =>
        SHADOW(32, 58, 16, 3) +
        // pot en verre de sauce tomate maison coiffé d'un couvercle rouge vichy
        R(16, 20, 32, 37, 9, '#df2c24', 2.1) +
        F('M37 21 L41 21 Q47 21 47 29 L47 48 Q47 56 39 56 L35 56 Q41 50 41 36 Q41 25 37 21Z', '#9e1414', 0.45) +
        F('M20 26 L23.5 26 L23.5 51 L20 51Z', '#fff', 0.4) +
        R(16, 20, 32, 37, 9, 'none', 2.1) +
        R(14, 12.5, 36, 9, 3.2, '#4ea642', 2) +
        L('M18 17 L46 17', 1.2, '#96e47c') +
        R(20, 32, 24, 17, 2.5, '#fffaf0', 1.6) +
        C(32, 41.5, 5, '#e62e26', 1.3) +
        P('M29 36.5 L32 38 L35 36.5 L32 34.5Z', '#469e38', 0.9),

    cornbread: () =>
        SHADOW(32, 57, 24, 3) +
        // planchette + beau pavé de pain de maïs doré et noisette de beurre fondante
        R(7, 44, 50, 11, 4, '#b87e42', 2) +
        P('M12 31 L36 22 L52 30 L52 45 L28 50 L12 43Z', '#f4c032', 2.1) +
        F('M28 36 L52 30 L52 45 L28 50Z', '#d28e14', 0.55) +
        F('M12 31 L36 22 L52 30 L28 36Z', '#ffe26a', 0.85) +
        L('M12 31 L28 36 L52 30 M28 36 L28 50', 1.5) +
        // noisette de beurre fondant au sommet
        P('M27 27 L34 25 L39 28 L32 30.5Z', '#fff6b0', 1.35) +
        FC(20, 39, 1.2, '#c88010') +
        FC(24, 43, 1.2, '#c88010') +
        FC(38, 41, 1.2, '#a8640c'),

    jam: () =>
        SHADOW(32, 58, 16, 3) +
        // pot de confiture de fraises coiffé de tissu vichy rouge noué d'une ficelle
        R(16, 22, 32, 35, 9, '#d62238', 2.1) +
        F('M37 23 L41 23 Q47 23 47 30 L47 48 Q47 56 39 56 L35 56 Q41 50 41 37 Q41 26 37 23Z', '#880e20', 0.48) +
        F('M20 28 L23.5 28 L23.5 51 L20 51Z', '#fff', 0.42) +
        R(16, 22, 32, 35, 9, 'none', 2.1) +
        // chapeau vichy rouge et blanc
        P('M13 21 Q15 11 32 11 Q49 11 51 21 Q46 25 41 22 Q36 25 32 22 Q28 25 23 22 Q18 25 13 21Z', '#fff6f0', 1.95) +
        L('M20 13 L20 22 M28 11 L28 22 M36 11 L36 22 M44 13 L44 22 M15 17 L49 17', 1.6, '#e2343c') +
        L('M17 22 Q32 25 47 22', 2.2, '#c89a56') +
        R(21, 34, 22, 15, 2.5, '#fffdf6', 1.55) +
        P('M32 37 C28 37 27 40 28 43 C29 45 31 46 32 46 C33 46 35 45 36 43 C37 40 36 37 32 37Z', '#e42638', 1.1) +
        FC(32, 37, 1.5, '#44a038'),

    soup: () =>
        SHADOW(32, 57, 22, 3) +
        // vapeur chaude
        L('M24 20 Q21 15 24 10 M33 18 Q30 13 33 8 M42 20 Q39 15 42 10', 1.7, '#c4ced8') +
        // bol artisanal de velouté de potiron avec spirale de crème fraîche et graines
        P('M9 31 L55 31 Q54 55 32 56 Q10 55 9 31Z', '#f6efe2', 2.1) +
        F('M37 32 L54 32 Q52 53 32 55.5 Q40 49 37 32Z', '#cebfa4', 0.48) +
        L('M14 43 Q32 48 50 43', 1.8, '#c87236') +
        E(32, 31, 23, 6.8, '#fffdf8', 0, 2) +
        E(32, 31, 20.4, 5.2, '#f2781c', 0, 1.4) +
        L('M24 31 Q32 28 40 31 Q34 34 29 31.5 Q31 30.2 34 31', 1.7, '#fffdf4') +
        E(24, 32, 2.2, 1.2, '#5a943c', -18, 0.8) +
        E(40, 31.5, 2.2, 1.2, '#5a943c', 22, 0.8),

    ratatouille: () =>
        SHADOW(32, 57, 23, 3) +
        L('M25 19 Q23 14 26 10 M38 19 Q36 14 39 10', 1.6, '#c4ced8') +
        // cocotte en fonte noir mat à poignées latérales
        R(4, 34, 56, 6, 3, '#3c3a40', 1.9) +
        P('M10 31 L54 31 L51 52 Q32 57 13 52Z', '#3c3a40', 2.1) +
        F('M37 32 L53 32 L50.5 51.5 Q40 55 32 55.5Z', '#222026', 0.5) +
        E(32, 31, 22, 6.8, '#c83424', 0, 1.95) +
        // rondelles colorées de légumes mijotés
        E(20, 31, 4.4, 2.8, '#e8342c', -10, 1.2) +
        E(28, 30, 4.4, 2.8, '#54aa3c', 4, 1.2) +
        E(36, 30.5, 4.4, 2.8, '#72328a', -6, 1.2) +
        E(44, 31.5, 4.2, 2.6, '#f6b424', 10, 1.2) +
        E(31, 33.5, 4.4, 2.6, '#e8342c', 0, 1.2) +
        L('M28 27 L37 25', 1.5, '#58b444'),

    gratin: () =>
        SHADOW(32, 57, 26, 3) +
        // plat à gratin ovale blanc à anses + croûte gratinée dorée
        R(4, 37, 56, 7, 3.2, '#e6dcc8', 1.9) +
        R(7, 32, 50, 22, 7, '#fffdf6', 2.1) +
        F('M38 33 L56 33 L56 48 Q56 53.5 50 53.5 L34 53.5Z', '#d2c6b0', 0.45) +
        R(11, 30, 42, 16, 5, '#f2b846', 1.95) +
        // taches gratinées caramel et rondelles fondantes
        FE(22, 36, 6, 3.2, '#c86c1c', 0.6, -8) +
        FE(38, 39, 7, 3.4, '#c86c1c', 0.6, 10) +
        FE(32, 33, 5, 2.4, '#b85a14', 0.55) +
        HL(20, 34, 4, 1.3, -6, 0.55) +
        FC(31, 38, 1.6, '#489e38'),

    omelette: () =>
        SHADOW(32, 56, 26, 3) +
        E(32, 46, 26, 10, '#fffdf8', 0, 2.1) +
        E(32, 45, 19, 6.8, '#eef3f6', 0, 1.2) +
        // belle omelette baveuse roulée dorée aux fines herbes
        P('M12 43 C13 29 24 25 34 25 C45 25 53 31 52 43 C48 49 16 49 12 43Z', '#fad038', 2.1) +
        F('M34 26 C45 26 52 33 51 43 C47 47.5 38 48.5 29 48 C41 45 45 36 34 26Z', '#d89a14', 0.45) +
        L('M17 41 Q32 36 47 41', 1.3, '#c88c14') +
        HL(24, 32, 5, 2, -16, 0.65) +
        FC(23, 37, 1.5, '#429c38') +
        FC(31, 34, 1.6, '#429c38') +
        FC(39, 37, 1.5, '#429c38') +
        FC(35, 41, 1.4, '#36842c'),

    mash: () =>
        SHADOW(32, 57, 22, 3) +
        // bol rustique garni d'un dôme crémeux de purée et puits de beurre fondu
        P('M10 34 L54 34 Q53 55 32 56 Q11 55 10 34Z', '#f4ede0', 2.1) +
        F('M37 35 L53 35 Q51 53 32 55.5 Q40 49 37 35Z', '#cec0a8', 0.48) +
        P('M13 35 C14 23 23 19 32 19 C41 19 50 23 51 35 Q32 41 13 35Z', '#fff4c8', 2) +
        F('M25 22 Q32 25 39 22 Q36 28 32 27 Q28 28 25 22Z', '#f8c628', 0.92) +
        R(29, 19, 6, 4.5, 1.4, '#ffe66a', 1.3) +
        FC(24, 28, 1.6, '#46a038') +
        FC(39, 29, 1.6, '#46a038') +
        HL(21, 27, 3.6, 1.8, -22, 0.7),

    risotto: () =>
        SHADOW(32, 56, 26, 3) +
        E(32, 45, 26, 10.5, '#fffdf8', 0, 2.1) +
        E(32, 44, 19.5, 7.5, '#f6d868', 0, 1.6) +
        P('M16 42 C18 31 25 28 32 28 C39 28 46 31 48 42 Q32 48 16 42Z', '#fae27c', 1.95) +
        // grains crémeux, copeaux de parmesan et feuille de basilic
        E(25, 36, 3.2, 1.6, '#fffdf4', -14, 1) +
        E(38, 35, 3.4, 1.6, '#fffdf4', 18, 1) +
        E(31, 40, 3.2, 1.6, '#fffdf4', -6, 1) +
        leaf(33, 32, 11, -35, '#42a03c', 0.5) +
        leaf(31, 32, 10, -145, '#54b448', 0.48),

    potee: () =>
        SHADOW(32, 57, 23, 3) +
        L('M26 19 Q24 14 27 10 M38 19 Q36 14 39 10', 1.6, '#c4ced8') +
        R(5, 35, 54, 6, 3, '#a44c2e', 1.9) +
        P('M11 32 L53 32 L50 52 Q32 57 14 52Z', '#b85a38', 2.1) +
        F('M37 33 L52 33 L49.5 51.5 Q40 55 32 55.5Z', '#86381c', 0.45) +
        E(32, 32, 21, 6.8, '#d49844', 0, 1.9) +
        // chou vert, carotte, pomme de terre et saucisse fumée
        C(22, 31, 4.8, '#66b446', 1.4) +
        C(41, 31, 4.4, '#e6b86a', 1.4) +
        E(32, 30, 7.5, 3.6, '#b8482c', -8, 1.5) +
        C(29, 34, 3.2, '#f6781e', 1.2),

    chickenCream: () =>
        SHADOW(32, 56, 26, 3) +
        E(32, 46, 26, 10, '#fffdf8', 0, 2.1) +
        E(32, 44, 19.5, 7, '#fff6dc', 0, 1.4) +
        // cuisse / suprême de poulet doré nappé de crème aux champignons
        P('M17 42 C16 32 25 27 35 28 C44 29 48 36 45 43 C40 48 21 48 17 42Z', '#d6822c', 2.05) +
        P('M21 43 C24 38 35 37 44 42 C41 47 25 48 21 43Z', '#fff8e2', 1.4) +
        E(27, 42, 3.4, 2.2, '#cbb494', -10, 1.1) +
        E(38, 43, 3.4, 2.2, '#cbb494', 12, 1.1) +
        FC(32, 39, 1.6, '#469e38') +
        HL(26, 33, 4.5, 2, -16, 0.55),

    lambGarlic: () =>
        SHADOW(32, 56, 26, 3) +
        E(32, 47, 26, 9.5, '#fffdf8', 0, 2.1) +
        // gigot rôti doré avec os manchonné, gousses d'ail confites et romarin
        R(41, 35, 13, 5.5, 2.2, '#f4ebd8', 1.8) +
        C(53, 36, 2.8, '#f4ebd8', 1.5) +
        C(53, 39.5, 2.8, '#f4ebd8', 1.5) +
        P('M12 40 C12 29 22 25 33 27 C43 29 46 37 42 44 C36 49 16 49 12 40Z', '#9c4c24', 2.1) +
        F('M28 28 C40 29 45 36 41 44 C36 48 24 49 18 47 C32 45 38 38 28 28Z', '#6a2e12', 0.5) +
        HL(22, 34, 4.2, 2.2, -18, 0.45) +
        C(21, 47, 3.2, '#f4e6c4', 1.3) +
        C(28, 48, 3, '#f4e6c4', 1.3) +
        L('M24 34 L34 32 M27 33 L29 29 M31 32 L34 29', 1.5, '#469438'),

    winePears: () =>
        SHADOW(32, 57, 21, 3) +
        // coupe blanche + poire pochée au vin rouge bordeaux brillante + cannelle
        P('M13 38 L51 38 Q48 52 32 54 Q16 52 13 38Z', '#fffdf8', 2.05) +
        E(32, 38, 19, 5.5, '#8c162c', 0, 1.6) +
        L('M32 16 Q34 11 37 10', 2, '#624020') +
        P('M32 16 C37 16 39 23 41 29 C44 35 43 42 32 43 C21 42 20 35 23 29 C25 23 27 16 32 16Z', '#a41c34', 2.05) +
        F('M34 18 C39 23 43 32 41 39 C38 42 33 43 29 42 C36 39 38 28 34 18Z', '#660c1e', 0.5) +
        HL(27, 28, 2.2, 5, 10, 0.65) +
        L('M39 36 L51 24', 3.4, '#a25224'),

    birchSyrup: () =>
        SHADOW(32, 59, 15, 2.6) +
        // flacon ambré élancé de sirop de bouleau à bouchon bois et feuille dorée
        P('M27 11 L37 11 L37 21 Q46 25 46 35 L46 54 Q46 58 42 58 L22 58 Q18 58 18 54 L18 35 Q18 25 27 21Z', '#f4ead8', 2.1) +
        F('M19.5 31 L44.5 31 L44.5 54 Q44.5 56.5 42 56.5 L22 56.5 Q19.5 56.5 19.5 54Z', '#b85c16', 0.92) +
        F('M36 22 Q45 26 45 35 L45 54 Q45 57 41 57 L35 57Z', '#7a3408', 0.45) +
        R(25, 5, 14, 7, 2.4, '#9a6838', 1.9) +
        R(21, 35, 22, 15, 2.2, '#fffaf0', 1.55) +
        leaf(32, 47, 10, -90, '#62b244', 0.52) +
        F('M21.5 27 L24.2 25 L24.2 52 L21.5 52Z', '#fff', 0.48),

    // =============== PÂTISSERIE — 16 CLASSIQUES ===============
    pie: () =>
        SHADOW(32, 56, 25, 3) +
        // tarte aux pommes en rosace dorée et caramel dans croûte cannelée
        P('M7 38 L57 38 L52 51 Q51 54 47 54 L17 54 Q13 54 12 51Z', '#ce802e', 2.1) +
        F('M38 38 L56 38 L51.5 51 Q50 53.5 46 53.5 L34 53.5Z', '#9a5818', 0.45) +
        L('M16 41 L18 52 M24 41 L25 52 M32 41 L32 52 M40 41 L39 52 M48 41 L46 52', 1.2, '#985618') +
        E(32, 38, 25, 9, '#ebb04e', 0, 2.05) +
        E(32, 38, 20.5, 6.6, '#d67c22', 0, 1.6) +
        // rosace de tranches de pommes dorées
        [
            [22, 38, -22],
            [27, 35, -10],
            [32, 34.5, 0],
            [37, 35, 10],
            [42, 38, 22],
            [27, 40.5, 12],
            [37, 40.5, -12],
            [32, 38, 0],
        ]
            .map(([x, y, rot]) => E(x, y, 5, 2.3, '#f8d262', rot, 1.15))
            .join('') +
        HL(26, 36, 4.5, 1.3, -12, 0.55),

    gingerbread: () =>
        SHADOW(32, 58, 17, 3) +
        // bonhomme en pain d'épices glacé souriant avec nœud rouge
        C(32, 18, 9.5, '#ba6d2c', 2.05) +
        P('M14 29 L50 29 C53 29 53 35 50 35 L41 35 L43 54 C43 58 36 58 35 54 L32 45 L29 54 C28 58 21 58 21 54 L23 35 L14 35 C11 35 11 29 14 29Z', '#ba6d2c', 2.05) +
        // glaçage blanc aux poignets, chevilles et sourire
        L('M16 30 L16 34 M48 30 L48 34 M23 51 L27 51 M37 51 L41 51', 2, '#fffef8') +
        FC(28.5, 16.5, 1.5, '#fffef8') +
        FC(35.5, 16.5, 1.5, '#fffef8') +
        L('M28 21 Q32 24.5 36 21', 1.6, '#fffef8') +
        // nœud papillon rouge et boutons de sucre
        P('M27 26 L32 28.5 L27 31Z M37 26 L32 28.5 L37 31Z', '#df2c34', 1.2) +
        C(32, 35.5, 2.2, '#4ea642', 1) +
        C(32, 41.5, 2.2, '#e2343c', 1),

    cookies: () => {
        const one = (x, y, r) =>
            C(x, y, r, '#dca04c', 2) +
            F(`M${x + 2} ${y - r + 1} C${x + r} ${y - r * 0.4} ${x + r} ${y + r * 0.7} ${x + 1} ${y + r - 0.5} C${x + r * 0.55} ${y + r * 0.4} ${x + r * 0.55} ${y - r * 0.4} ${x + 2} ${y - r + 1}Z`, '#b07428', 0.45) +
            FC(x - r * 0.35, y - r * 0.2, 2.1, '#4e2a16') +
            FC(x + r * 0.28, y - r * 0.32, 1.9, '#4e2a16') +
            FC(x + r * 0.1, y + r * 0.34, 2.1, '#4e2a16') +
            FC(x - r * 0.3, y + r * 0.3, 1.6, '#4e2a16') +
            HL(x - r * 0.32, y - r * 0.36, 2.4, 1.4, -22, 0.45);
        return SHADOW(32, 57, 23, 3) + one(23, 35, 13) + one(42, 37, 12.5) + one(31, 45, 12.5);
    },

    strawberryCake: () =>
        SHADOW(32, 57, 23, 3) +
        // part de fraisier parisien : génoise, crème mousseline, fraises en coupe, pâte d'amande rose
        P('M12 29 L46 21 L52 28 L52 48 L12 52Z', '#fff6dc', 2.1) +
        // couche génoise basse et haute + glaçage rose pastel
        F('M13 46 L51 42 L51 47.5 L13 51.5Z', '#e4b25c') +
        F('M13 33 L51 28 L51 32 L13 37Z', '#e4b25c') +
        P('M12 29 L46 21 L52 28 L12 34Z', '#f698ae', 1.9) +
        // demi-fraises rubis alignées dans la crème mousseline
        [20, 31, 42]
            .map(x => P(`M${x} 44 C${x - 4} 44 ${x - 4} 37 ${x} 36 C${x + 4} 37 ${x + 4} 44 ${x} 44Z`, '#e22638', 1.3) + FC(x, 40.5, 1.2, '#ffb0bc'))
            .join('') +
        // fraise entière fraîche au sommet
        C(34, 21, 5.2, '#e42638', 1.7) +
        P('M30 16.5 L34 18 L38 16.5 L34 14.5Z', '#44a038', 1),

    crepes: () =>
        SHADOW(32, 57, 24, 3) +
        E(32, 49, 25, 8.5, '#fffdf8', 0, 2) +
        // pile de 4 crêpes dorées nappées de caramel/chocolat fondant et fraise
        E(32, 46, 20, 6.5, '#e8b454', 0, 1.8) +
        E(32, 41, 20, 6.5, '#f0be5e', 0, 1.8) +
        E(32, 36, 20, 6.5, '#f4c668', 0, 1.8) +
        E(32, 31, 20, 6.5, '#f8d074', 0, 1.95) +
        // coulure généreuse de chocolat fondant
        P('M18 30 C23 26 41 26 46 30 C46 36 42 40 40 34 C37 42 33 41 31 35 C28 40 24 38 23 34 C20 37 18 34 18 30Z', '#5e2e16', 1.55) +
        // fraise et feuille de menthe au sommet
        C(32, 24, 5.4, '#e42638', 1.7) +
        leaf(36, 23, 9, -28, '#46a43c', 0.46),

    spongeCake: () =>
        SHADOW(32, 56, 23, 3) +
        // gâteau de Savoie cannelé en couronne poudré de sucre glace
        P('M12 42 C12 24 22 18 32 18 C42 18 52 24 52 42 C52 50 44 54 32 54 C20 54 12 50 12 42Z', '#e8aa42', 2.1) +
        F('M36 20 C47 24 52 34 51 44 C49 51 42 54 32 53.5 C43 50 45 35 36 20Z', '#b8761c', 0.45) +
        L('M20 26 Q18 39 20 51 M26 24 Q25 39 26 53 M38 24 Q39 39 38 53 M44 26 Q46 39 44 51', 1.3, '#b8761c') +
        // glaçage neigeux au sucre glace + trou central
        P('M16 27 C21 19 43 19 48 27 Q43 32 39 28 Q35 33 32 29 Q29 33 25 28 Q21 32 16 27Z', '#fffef8', 1.6) +
        E(32, 24, 6.2, 3, '#c88424', 0, 1.5),

    muffins: () => {
        const one = (x, y, s = 1) =>
            `<g transform="translate(${x} ${y}) scale(${s})">` +
            P('M-11 2 L11 2 L8.5 16 Q0 18.5 -8.5 16Z', '#f4d8b4', 1.85) +
            L('M-6 3 L-5 16 M0 3 L0 17 M6 3 L5 16', 1.1, '#c89e6e') +
            P('M-13 2 C-15 -10 -7 -16 0 -16 C7 -16 15 -10 13 2 Q0 6 -13 2Z', '#dfa046', 1.95) +
            C(-5, -7, 2.5, '#3b4e9c', 1.1) +
            C(4, -9, 2.5, '#3b4e9c', 1.1) +
            C(2, -2, 2.4, '#3b4e9c', 1.1) +
            C(-7, -1, 2.2, '#3b4e9c', 1.1) +
            HL(-5, -11, 2.6, 1.4, -22, 0.5) +
            `</g>`;
        return SHADOW(32, 57, 23, 3) + one(22, 37, 0.94) + one(42, 39, 1);
    },

    easterCake: () =>
        SHADOW(32, 57, 24, 3) +
        // gâteau nid au chocolat garni de 3 œufs de Pâques pastel mouchetés
        P('M11 36 L53 36 L50 51 Q32 56 14 51Z', '#6a381e', 2.1) +
        F('M37 37 L52 37 L49.5 50.5 Q40 54 32 54.5Z', '#42200e', 0.48) +
        E(32, 36, 21, 7.5, '#824624', 0, 2) +
        L('M15 36 Q24 41 32 38 Q40 41 49 36', 1.6, '#482210') +
        // trois petits œufs pastel au centre du nid
        E(24, 32, 5.2, 6.8, '#8ed6f6', -14, 1.6) +
        E(40, 32, 5.2, 6.8, '#f8a8c6', 14, 1.6) +
        E(32, 30, 5.4, 7.2, '#fae678', 0, 1.65) +
        FC(31, 28, 0.9, '#b87c24') +
        FC(34, 31, 0.9, '#b87c24') +
        FC(23, 31, 0.9, '#3a6e98') +
        FC(41, 31, 0.9, '#b8426c'),

    pumpkinPie: () =>
        SHADOW(32, 56, 25, 3) +
        P('M7 39 L57 39 L52 51 Q51 54 47 54 L17 54 Q13 54 12 51Z', '#ce802e', 2.1) +
        E(32, 39, 25, 8.8, '#ebb04e', 0, 2.05) +
        E(32, 39, 20.5, 6.4, '#e26a1c', 0, 1.6) +
        // rosace généreuse de chantilly vanillée au centre
        C(27, 36, 5.2, '#fffdf6', 1.6) +
        C(37, 36, 5.2, '#fffdf6', 1.6) +
        C(32, 32, 6.2, '#fffef8', 1.7) +
        P('M29 27 Q32 21 35 27Z', '#fffef8', 1.4) +
        FC(31, 31, 1.1, '#a8521c'),

    vanillaFlan: () =>
        SHADOW(32, 57, 23, 3) +
        // haute part de flan pâtissier doré tigré à la vanille
        P('M12 28 L46 20 L52 27 L52 49 L12 53Z', '#fae276', 2.1) +
        F('M12 48 L52 44 L52 49 L12 53Z', '#d68c34', 0.95) +
        P('M12 28 L46 20 L52 27 L12 33Z', '#e49628', 1.9) +
        FE(28, 27, 6.5, 2.2, '#8c4212', 0.65, -10) +
        FE(41, 25, 4.5, 1.8, '#8c4212', 0.6, -12) +
        // grains de vanille fins dans la crème
        FC(24, 41, 0.9, '#4e2e18') +
        FC(34, 38, 0.9, '#4e2e18') +
        FC(42, 41, 0.9, '#4e2e18') +
        FC(29, 45, 0.9, '#4e2e18'),

    buche: () =>
        SHADOW(32, 57, 24, 3) +
        // bûche de Noël roulée au chocolat, spirale crème, neige et houx
        P('M11 33 L45 33 C51 33 54 39 54 44 C54 49 51 54 45 54 L11 54 C7 54 6 49 6 43.5 C6 38 7 33 11 33Z', '#5e2e18', 2.1) +
        L('M16 39 L40 39 M14 46 L42 46', 1.4, '#3a1a0c') +
        // coupe spirale crème au bout droit
        E(46, 43.5, 7.5, 10.5, '#f6ebd4', 0, 1.95) +
        L('M46 43.5 C46 39 50 39 50 43.5 C50 48 42 48 42 43.5 C42 37 51 36 52 43', 1.7, '#5e2e18') +
        // neige sucrée + houx rouge et vert au sommet
        P('M13 33 Q28 29 44 33 Q38 38 32 35 Q24 38 13 33Z', '#fffef8', 1.4) +
        leaf(24, 31, 10, -145, '#348834', 0.46) +
        leaf(32, 31, 10, -35, '#429a3e', 0.46) +
        C(27, 30, 2.4, '#e2262c', 1) +
        C(31, 31, 2.4, '#e2262c', 1),

    tatin: () =>
        SHADOW(32, 56, 25, 3) +
        E(32, 46, 25, 9.5, '#fffdf8', 0, 2) +
        // tarte Tatin renversée aux quartiers de pommes caramélisées ambrées
        P('M10 38 L54 38 L52 47 Q32 53 12 47Z', '#c87222', 2) +
        E(32, 37, 22, 9, '#b84c10', 0, 2.05) +
        [
            [21, 36, -24],
            [28, 33, -8],
            [36, 33, 8],
            [43, 36, 24],
            [26, 40, 14],
            [38, 40, -14],
            [32, 37, 0],
        ]
            .map(([x, y, rot]) => E(x, y, 5.6, 3.2, '#df6e18', rot, 1.3))
            .join('') +
        HL(24, 34, 4.5, 1.6, -16, 0.62) +
        HL(38, 36, 3.6, 1.2, 12, 0.5),

    madeleines: () => {
        const one = (x, y, rot, s = 1) =>
            `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
            P('M0 -14 C9 -13 13 -3 9 8 C6 14 -6 14 -9 8 C-13 -3 -9 -13 0 -14Z', '#efc052', 1.95) +
            F('M2 -13 C9 -10 12 -1 8.5 8 C6 13 1 13.5 -1 13 C5 9 7 -2 2 -13Z', '#c88c24', 0.45) +
            L('M0 -13 L0 11 M-5 -11 L-3 10 M5 -11 L3 10 M-8 -6 L-6 8 M8 -6 L6 8', 1.15, '#b87c1c') +
            HL(-3.5, -5, 2, 4.5, -10, 0.55) +
            `</g>`;
        return SHADOW(32, 57, 23, 3) + one(22, 37, -20, 0.94) + one(42, 37, 20, 0.94) + one(32, 41, 0, 1);
    },

    waffles: () =>
        SHADOW(32, 57, 24, 3) +
        // gaufre belge croustillante alvéolée garnie de chantilly et fraise
        `<g transform="translate(32 41) rotate(-8)">` +
        R(-22, -13, 44, 26, 6, '#e29e38', 2.1) +
        F('M-20 7 L20 7 L20 12.5 L-20 12.5Z', '#b4701c', 0.48) +
        [-14, -5, 4, 13]
            .map(dx => R(dx - 3, -9, 6, 6, 1.4, '#b8721c', 1) + R(dx - 3, 0, 6, 6, 1.4, '#b8721c', 1))
            .join('') +
        `</g>` +
        C(32, 32, 6.2, '#fffef8', 1.65) +
        C(27, 34, 4.4, '#fffef8', 1.4) +
        C(37, 34, 4.4, '#fffef8', 1.4) +
        C(32, 26, 4.8, '#e42638', 1.55) +
        C(25, 29, 3.2, '#3c52a4', 1.25),

    walnutCake: () =>
        SHADOW(32, 56, 24, 3) +
        // gâteau rond aux noix glacé caramel et couronne de cerneaux
        P('M11 35 L53 35 L50 51 Q32 56 14 51Z', '#a4642c', 2.1) +
        F('M37 36 L52 36 L49.5 50.5 Q40 54 32 54.5Z', '#744016', 0.45) +
        E(32, 35, 21, 8, '#c87e34', 0, 2) +
        P('M12 36 Q18 44 23 39 Q29 45 35 40 Q42 45 52 36 Q32 41 12 36Z', '#f4d8a0', 1.45) +
        [
            [22, 33],
            [32, 31],
            [42, 33],
            [27, 37],
            [37, 37],
        ]
            .map(([x, y]) => E(x, y, 3.8, 2.8, '#b67a3e', 0, 1.25))
            .join(''),

    dorayaki: () =>
        SHADOW(32, 57, 23, 3) +
        // duo de dorayaki japonais bombés à la pâte de haricot rouge anko
        `<g transform="translate(27 42) rotate(-8)">` +
        E(0, 6, 17, 7, '#d8862e', 0, 1.95) +
        E(0, 2, 16.5, 5.5, '#5c2224', 0, 1.6) +
        E(0, -2, 17, 7.5, '#e89c3c', 0, 2) +
        HL(-5, -5, 4.5, 1.6, -12, 0.5) +
        `</g>` +
        `<g transform="translate(40 31) rotate(14)">` +
        E(0, 5, 14, 5.8, '#d4822a', 0, 1.85) +
        E(0, 2, 13.5, 4.4, '#5c2224', 0, 1.5) +
        E(0, -1.5, 14, 6.2, '#eea444', 0, 1.95) +
        HL(-4, -4, 3.6, 1.3, -12, 0.5) +
        `</g>`,

    // =============== CONFISERIE & CHOCOLATERIE — 14 DOUCEURS ===============
    caramel: () => {
        const piece = (x, y, rot) =>
            `<g transform="translate(${x} ${y}) rotate(${rot})">` +
            P('M-16 -5 L-8 -2 L-8 2 L-16 5Z M16 -5 L8 -2 L8 2 L16 5Z', '#fff4cc', 1.5) +
            R(-8.5, -6, 17, 12, 3, '#d87a1c', 1.9) +
            F('M-7.5 1 L7.5 1 L7.5 5.5 L-7.5 5.5Z', '#9e4e0c', 0.45) +
            HL(-3, -2.5, 3.5, 1.4, -10, 0.62) +
            `</g>`;
        return SHADOW(32, 57, 23, 3) + piece(24, 34, -22) + piece(41, 37, 20) + piece(30, 47, 6);
    },

    marshmallow: () => {
        const puff = (x, y, col, stripe) =>
            `<g transform="translate(${x} ${y})">` +
            R(-9, -7, 18, 14, 4, col, 1.9) +
            L('M-7 -6 Q0 0 7 6 M-2 -7 Q4 -1 8 3', 2.2, stripe) +
            E(0, -6.5, 8.8, 3.2, '#fffef8', 0, 1.4) +
            `</g>`;
        return (
            SHADOW(32, 57, 22, 3) +
            puff(22, 44, '#ffdae6', '#f49cb8') +
            puff(42, 44, '#dcf6e4', '#98dcad') +
            puff(32, 31, '#fff8dc', '#f6c4d4')
        );
    },

    candyApple: () =>
        SHADOW(32, 58, 17, 3) +
        // bâtonnet en bois + pomme d'amour laquée rouge miroir
        R(29.8, 7, 4.4, 18, 1.8, '#d4a668', 1.8) +
        P('M32 22 C23 18 12 22 12 35 C12 48 21 56 28 55 C30 54.6 31 53.8 32 53.8 C33 53.8 34 54.6 36 55 C43 56 52 48 52 35 C52 22 41 18 32 22Z', '#d81628', 2.1) +
        F('M37 21 C48 24 52 34 49 45 C46 53 38 55 32 53.5 C42 50 46 35 37 21Z', '#880816', 0.52) +
        // reflets miroir de sucre cuit
        HL(21, 31, 3.4, 6.8, -22, 0.85) +
        FC(19, 41, 1.8, '#ffffff', 0.8) +
        // ruban festif au bâtonnet
        P('M24 21 L32 23 L24 25Z M40 21 L32 23 L40 25Z', '#fae048', 1.25),

    fruitPaste: () => {
        const cube = (x, y, col, top, dark) =>
            `<g transform="translate(${x} ${y})">` +
            P('M-9 -4 L0 -9 L9 -4 L9 5 L0 10 L-9 5Z', col, 1.8) +
            F('M0 1 L9 -4 L9 5 L0 10Z', dark, 0.5) +
            F('M-9 -4 L0 -9 L9 -4 L0 1Z', top, 0.85) +
            L('M-9 -4 L0 1 L9 -4 M0 1 L0 10', 1.1) +
            FC(-3, -4, 0.9, '#fff') +
            FC(3, -3, 0.9, '#fff') +
            FC(0, -6, 0.9, '#fff') +
            `</g>`;
        return (
            SHADOW(32, 57, 23, 3) +
            cube(22, 43, '#e8324c', '#ff7c8e', '#9c142a') +
            cube(42, 43, '#f69620', '#ffc464', '#b65c08') +
            cube(32, 31, '#78c43c', '#b4e874', '#46841c')
        );
    },

    yuleLog: () =>
        SHADOW(32, 57, 24, 3) +
        P('M11 33 L45 33 C51 33 54 39 54 44 C54 49 51 54 45 54 L11 54 C7 54 6 49 6 43.5 C6 38 7 33 11 33Z', '#c87624', 2.1) +
        E(46, 43.5, 7.5, 10.5, '#fff4d4', 0, 1.95) +
        L('M46 43.5 C46 39 50 39 50 43.5 C50 48 42 48 42 43.5 C42 37 51 36 52 43', 1.7, '#b46218') +
        // coulures brillantes de caramel beurre salé + noisettes
        P('M12 33 Q28 29 44 33 Q40 41 36 36 Q31 44 27 36 Q21 42 17 36 Q14 39 12 33Z', '#f2a422', 1.55) +
        C(22, 30, 3.2, '#8c4c22', 1.25) +
        C(34, 29, 3.2, '#8c4c22', 1.25),

    popcorn: () =>
        SHADOW(32, 58, 17, 3) +
        // nuage généreux de pop-corn caramélisés dorés
        [
            [21, 25],
            [32, 20],
            [43, 25],
            [27, 27],
            [37, 27],
            [25, 18],
            [39, 18],
        ]
            .map(([x, y], k) => C(x, y, 6.2, k % 2 ? '#f8d264' : '#ffe892', 1.7) + FC(x - 1.5, y - 1.5, 1.8, '#d48624', 0.45))
            .join('') +
        // cornet rétro rayé rouge et blanc
        P('M15 28 L49 28 L43 56 L21 56Z', '#fffef8', 2.1) +
        F('M21 28 L27 28 L26 55.5 L22 55.5Z', '#e2322c') +
        F('M37 28 L43 28 L42 55.5 L38 55.5Z', '#e2322c') +
        F('M29.5 28 L34.5 28 L34 55.5 L30 55.5Z', '#e2322c') +
        P('M15 28 L49 28 L43 56 L21 56Z', 'none', 2.1),

    marmalade: () =>
        SHADOW(32, 58, 16, 3) +
        R(16, 20, 32, 37, 9, '#f68a1a', 2.1) +
        F('M37 21 L41 21 Q47 21 47 29 L47 48 Q47 56 39 56 L35 56 Q41 50 41 36 Q41 25 37 21Z', '#bc5408', 0.45) +
        L('M22 28 L28 31 M36 27 L41 29 M21 48 L27 46', 1.6, '#d4580c') +
        F('M20 26 L23.5 26 L23.5 51 L20 51Z', '#fff', 0.45) +
        R(16, 20, 32, 37, 9, 'none', 2.1) +
        R(14, 12.5, 36, 9, 3.2, '#f2c438', 2) +
        R(21, 33, 22, 15, 2.5, '#fffdf6', 1.55) +
        C(32, 40.5, 4.6, '#f68a1e', 1.25) +
        C(32, 40.5, 3.2, '#ffc044', 0),

    darkChoc: () =>
        SHADOW(32, 57, 19, 3) +
        `<g transform="translate(32 34) rotate(-14)">` +
        // tablette de chocolat noir à 6 carrés biseautés
        R(-15, -22, 30, 42, 3, '#4c2614', 2.1) +
        [-17, -7, 3]
            .map(dy => R(-12, dy, 10.5, 8, 1.4, '#62341c', 1.3) + R(1.5, dy, 10.5, 8, 1.4, '#62341c', 1.3))
            .join('') +
        // papier d'emballage doré et rouge déchiré en bas
        P('M-16 0 L-7 -4 L2 1 L10 -3 L16 1 L16 21 L-16 21Z', '#f4c838', 1.8) +
        P('M-16 5 L16 5 L16 21 L-16 21Z', '#b8242c', 1.9) +
        L('M-10 13 L10 13', 1.5, '#f4c838') +
        `</g>`,

    milkChoc: () =>
        SHADOW(32, 57, 19, 3) +
        `<g transform="translate(32 34) rotate(-14)">` +
        R(-15, -22, 30, 42, 3, '#884e28', 2.1) +
        [-17, -7, 3]
            .map(dy => R(-12, dy, 10.5, 8, 1.4, '#a66436', 1.3) + R(1.5, dy, 10.5, 8, 1.4, '#a66436', 1.3))
            .join('') +
        P('M-16 0 L-7 -4 L2 1 L10 -3 L16 1 L16 21 L-16 21Z', '#e4ecf4', 1.8) +
        P('M-16 5 L16 5 L16 21 L-16 21Z', '#3c78c8', 1.9) +
        L('M-10 13 L10 13', 1.5, '#fffdf6') +
        `</g>`,

    hotChoc: () =>
        SHADOW(32, 58, 18, 3) +
        L('M25 18 Q23 13 26 8 M35 17 Q33 12 36 7', 1.7, '#c4ced8') +
        // grand mug rouge chaleureux de chocolat chaud à chantilly et guimauves
        P('M46 31 Q56 31 55 41 Q54 48 45 46', 'none', 3) +
        R(15, 26, 32, 30, 5, '#d8322c', 2.1) +
        F('M36 27 L46 27 L46 54 Q46 55.5 42 55.5 L34 55.5Z', '#9a1a18', 0.45) +
        E(31, 26, 16, 4.5, '#5c2e16', 0, 1.9) +
        // chantilly et mini-guimauves
        C(25, 24, 4.5, '#fffdf6', 1.4) +
        C(36, 24, 4.5, '#fffdf6', 1.4) +
        C(31, 21, 5.2, '#fffef8', 1.5) +
        R(27, 21, 4, 3.6, 1, '#ffd4e0', 1) +
        L('M18 41 L44 41', 1.5, '#f6d884'),

    chocBox: () =>
        SHADOW(32, 57, 25, 3) +
        // écrin carré ouvert garni de 6 pralines assorties et ruban rouge
        P('M10 26 L54 26 L50 53 L14 53Z', '#e6b83c', 2.1) +
        R(14, 30, 36, 19, 3, '#5c3018', 1.7) +
        [
            [21, 35, '#462212'],
            [32, 35, '#965428'],
            [43, 35, '#f4e6c8'],
            [21, 44, '#965428'],
            [32, 44, '#462212'],
            [43, 44, '#c8682c'],
        ]
            .map(([x, y, c]) => C(x, y, 4.2, c, 1.25) + FC(x - 1.2, y - 1.2, 1.1, '#fff', 0.45))
            .join('') +
        // couvercle rouge incliné derrière avec nœud doré
        P('M10 26 L16 14 L48 14 L54 26Z', '#d62834', 2) +
        L('M32 14 L32 26 M13 20 L51 20', 2.2, '#f6d048'),

    chocCake: () =>
        SHADOW(32, 57, 22, 3) +
        E(32, 49, 24, 7.5, '#fffdf8', 0, 2) +
        // fondant au chocolat noir au cœur coulant brillant et framboise
        P('M16 28 L48 28 L45 48 Q32 53 19 48Z', '#4c2414', 2.1) +
        E(32, 28, 16, 5.5, '#62321c', 0, 1.95) +
        // cœur coulant de chocolat fondu qui déborde sur le devant
        P('M24 28 C29 25 36 25 40 28 C41 37 37 46 34 45 C32 45 31 38 29 41 C27 42 25 35 24 28Z', '#34140a', 1.5) +
        HL(33, 34, 1.5, 4.2, 6, 0.5) +
        C(32, 23, 4.5, '#e2264e', 1.55) +
        leaf(35, 23, 8, -32, '#44a03a', 0.46),

    hazelnutSpread: () =>
        SHADOW(32, 58, 16, 3) +
        R(16, 20, 32, 37, 9, '#5e3218', 2.1) +
        F('M37 21 L41 21 Q47 21 47 29 L47 48 Q47 56 39 56 L35 56 Q41 50 41 36 Q41 25 37 21Z', '#34180a', 0.5) +
        F('M20 26 L23.5 26 L23.5 51 L20 51Z', '#fff', 0.35) +
        R(16, 20, 32, 37, 9, 'none', 2.1) +
        R(14, 12.5, 36, 9, 3.2, '#e2322c', 2) +
        R(20, 32, 24, 17, 2.5, '#fffdf6', 1.6) +
        C(28, 41, 4.2, '#9e5c2c', 1.3) +
        C(36, 42, 4.2, '#b46c36', 1.3) +
        leaf(32, 37, 8, -35, '#469e3a', 0.44),

    praline: () => {
        const one = (x, y, r) =>
            C(x, y, r, '#a45e28', 1.9) +
            F(`M${x + 2} ${y - r + 1} C${x + r} ${y - r * 0.4} ${x + r} ${y + r * 0.7} ${x + 1} ${y + r - 0.5} C${x + r * 0.55} ${y + r * 0.4} ${x + r * 0.55} ${y - r * 0.4} ${x + 2} ${y - r + 1}Z`, '#6e3a14', 0.48) +
            FC(x - 3, y - 2, 1.5, '#f2c872') +
            FC(x + 2, y - 4, 1.4, '#f2c872') +
            FC(x + 3, y + 2, 1.5, '#f2c872') +
            FC(x - 2, y + 3, 1.4, '#f2c872') +
            HL(x - 3.5, y - 3.5, 2.2, 1.4, -22, 0.55);
        return (
            SHADOW(32, 57, 23, 3) +
            E(32, 48, 23, 7.5, '#f6d468', 0, 1.8) +
            one(22, 40, 10.5) +
            one(42, 40, 10.5) +
            one(32, 31, 11)
        );
    },

    // =============== PIZZERIA — 4 PIZZAS EMBLÉMATIQUES ===============
    pizza: () =>
        pizzaBase('#dc3226', '#fae284') +
        // mozzarella fondante + rondelles de tomate + feuilles de basilic frais
        E(22, 34, 4.8, 3, '#fffdf6', -10, 1.2) +
        E(41, 34, 4.8, 3, '#fffdf6', 12, 1.2) +
        E(32, 42, 5, 3, '#fffdf6', 0, 1.2) +
        E(29, 32, 4.4, 2.8, '#e23026', 0, 1.1) +
        E(39, 41, 4.2, 2.6, '#e23026', 8, 1.1) +
        leaf(24, 40, 9, -135, '#3c9a38', 0.48) +
        leaf(36, 33, 9, -40, '#4eb046', 0.48) +
        leaf(44, 38, 8, -25, '#3c9a38', 0.48),

    pizzaVeggie: () =>
        pizzaBase('#d83226', '#fae07e') +
        // légumes colorés : poivrons, courgettes, champignons et olives noires
        E(22, 33, 4.2, 2.6, '#58b442', -10, 1.15) +
        E(41, 34, 4.2, 2.6, '#58b442', 12, 1.15) +
        E(32, 42, 4.2, 2.6, '#f69820', 0, 1.15) +
        E(26, 40, 3.8, 2.5, '#e8dac2', -8, 1.1) +
        E(37, 31, 3.8, 2.5, '#e8dac2', 10, 1.1) +
        C(31, 34, 2.6, '#2d2428', 1.1) +
        C(43, 40, 2.6, '#2d2428', 1.1) +
        C(19, 39, 2.6, '#2d2428', 1.1),

    pizzaReine: () =>
        pizzaBase('#dc3226', '#fae284') +
        // jambon rosé, champignons tranchés, olives noires et origan
        R(18, 31, 8, 4.5, 2, '#f28c92', 1.2) +
        R(36, 32, 8, 4.5, 2, '#f28c92', 1.2) +
        R(28, 40, 8, 4.5, 2, '#f28c92', 1.2) +
        E(31, 32, 4, 2.6, '#e6d6bc', 0, 1.15) +
        E(22, 40, 4, 2.6, '#e6d6bc', -10, 1.15) +
        E(42, 39, 4, 2.6, '#e6d6bc', 10, 1.15) +
        C(35, 38, 2.4, '#2d2428', 1.1) +
        C(25, 36, 2.2, '#2d2428', 1.1),

    calzone: () =>
        SHADOW(32, 57, 25, 3.2) +
        L('M27 21 Q25 16 28 12 M37 21 Q35 16 38 12', 1.6, '#c4ced8') +
        // chausson calzone bien doré à bord torsadé et coulure de sauce tomate
        P('M9 47 C9 25 22 19 32 19 C42 19 55 25 55 47 Q32 54 9 47Z', '#e29838', 2.1) +
        F('M36 20 C48 24 54 34 54 47 Q43 51 32 51 C44 47 46 33 36 20Z', '#b46a18', 0.48) +
        // ourlet torsadé en bordure basse
        L('M12 46 Q17 42 22 47 Q27 43 32 48 Q37 43 42 47 Q47 42 52 46', 2, '#b46a18') +
        // trait de sauce tomate et basilic sur le dessus
        L('M22 33 Q32 29 42 33', 2.8, '#dc3024') +
        leaf(33, 30, 9, -35, '#42a03c', 0.48) +
        HL(24, 27, 4.5, 1.8, -18, 0.55),
});
