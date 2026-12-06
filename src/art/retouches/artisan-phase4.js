// Phase 4 des produits transformés : 54 icônes phares d'artisanat non-alimentaire (Textile, Teinturerie, Couture, Savonnerie, Parfumerie, Joaillerie, Poterie, Forge, Scierie & Sellerie).
import { C, E, F, FC, HL, L, P, R, SHADOW, items } from '../kit.js';

// Bague sertie d'une gemme facettée brillante (or ou argent) à centre réellement transparent
const gemRing = (band, bandDark, gem, gemLight, gemDark) =>
    SHADOW(32, 58, 16, 2.8) +
    // anneau percé (evenodd) pour transparence totale sur tout fond
    `<path d="M32 23.5 A15.5 15.5 0 1 0 32 54.5 A15.5 15.5 0 1 0 32 23.5Z M32 29 A10 10 0 1 1 32 49 A10 10 0 1 1 32 29Z" fill="${band}" fill-rule="evenodd"/>` +
    `<path d="M32 24.5 C41 24.5 47 30.5 47 39 C47 47 41 53.5 32 54 C39 51 42.5 45.5 42.5 39 C42.5 32.5 39 27 32 24.5Z" fill="${bandDark}" opacity="0.45"/>` +
    C(32, 39, 15.5, 'none', 2.1) +
    C(32, 39, 10, 'none', 1.85) +
    // sertissage griffes + pierre taillée facettée
    R(24.5, 21, 15, 5, 2, band, 1.7) +
    P('M22 15 L27 9 L37 9 L42 15 L37 23 L27 23Z', gem, 2) +
    F('M27 10 L37 10 L35 15 L29 15Z', gemLight, 0.85) +
    F('M35 15 L41 15 L37 22 L32 22Z', gemDark, 0.5) +
    L('M27 9 L29 15 L35 15 L37 9 M29 15 L27 23 M35 15 L37 23', 1, '#fff') +
    // petit éclat en étoile
    P('M46 8 L47.2 11 L50.2 12 L47.2 13 L46 16 L44.8 13 L41.8 12 L44.8 11Z', '#fff6b4', 0.9);

Object.assign(items, {
    // =============== MÉTIER À TISSER & TEINTURERIE — 8 ICÔNES ===============
    cloth: () =>
        SHADOW(32, 57, 23, 3) +
        // rouleau de drap bleu-lin souple avec pan déroulé devant
        P('M12 41 L42 41 L55 51 L22 54 L9 46Z', '#5882b4', 2) +
        F('M22 54 L55 51 L48 45 L18 47Z', '#3b5d88', 0.35) +
        R(10, 17, 37, 26, 8, '#6c98ca', 2.1) +
        F('M12 31 L45 31 L45 38 Q45 42 40 42 L16 42 Q12 42 12 38Z', '#426694', 0.48) +
        // bout du rouleau en spirale + trame textile
        E(44, 30, 6.2, 12.8, '#8eb6e0', 0, 2) +
        E(44, 30, 3.4, 7.2, '#5078a8', 0, 1.4) +
        L('M17 23 L35 23 M15 28 L34 28 M17 34 L34 34', 1.2, '#a4c8ec') +
        HL(24, 21, 7, 2, -4, 0.45),

    down: () =>
        SHADOW(32, 57, 21, 3) +
        // coussin nuageux de duvet ultra-doux + grande plume soyeuse posée dessus
        C(21, 42, 11, '#fffdf9', 1.9) +
        C(43, 42, 10.5, '#f6f2ea', 1.9) +
        C(32, 36, 13.5, '#ffffff', 1.9) +
        F('M16 44 C20 52 44 52 48 44 C46 53 18 53 16 44Z', '#d8d0c4', 0.55) +
        // plume fine incurvée
        P('M18 47 C22 30 33 17 48 12 C45 27 36 39 20 47Z', '#fffef8', 1.9) +
        F('M31 28 C37 22 43 17 47 13 C44 25 36 35 24 44 C31 38 34 33 31 28Z', '#dde4ec', 0.55) +
        L('M14 51 Q29 33 46 14', 1.7, '#b49e7e') +
        L('M34 20 L38 23 M28 28 L33 30 M24 35 L29 37', 1.1, '#c8d0dc'),

    coconutRope: () =>
        SHADOW(32, 57, 21, 3) +
        // corde épaisse en fibre de coco tressée et enroulée en spirale à centre transparent
        '<path d="M10 37 A22 16 0 1 0 54 37 A22 16 0 1 0 10 37Z M22.8 37 A9.2 6.2 0 1 1 41.2 37 A9.2 6.2 0 1 1 22.8 37Z" fill="#c4863c" fill-rule="evenodd"/>' +
        '<path d="M16.5 37 A15.5 11 0 1 0 47.5 37 A15.5 11 0 1 0 16.5 37Z M22.8 37 A9.2 6.2 0 1 1 41.2 37 A9.2 6.2 0 1 1 22.8 37Z" fill="#d89c4e" fill-rule="evenodd"/>' +
        E(32, 37, 22, 16, 'none', 0, 2.1) +
        E(32, 37, 15.5, 11, 'none', 0, 1.7) +
        E(32, 37, 9.2, 6.2, 'none', 0, 1.9) +
        // stries torsadées sur les spires
        L('M12 35 L16 32 M17 26 L22 25 M29 22 L33 25 M43 24 L47 28 M51 35 L49 40 M43 49 L38 51 M26 52 L22 49 M14 45 L16 41', 1.7, '#7c4816') +
        // bout libre qui dépasse en bas à droite
        P('M44 46 Q53 47 56 53 L51 56 Q48 51 41 50Z', '#c4863c', 1.85) +
        L('M54 54 L58 55 M53 55 L56 58', 1.2, '#7c4816'),

    cottonThread: () =>
        SHADOW(32, 58, 17, 2.8) +
        // bobine en bois tourné garnie de fil crème + aiguille piquée en biais
        P('M16 14 Q32 10 48 14 L48 20 Q32 23 16 20Z', '#c48442', 2) +
        P('M16 46 Q32 49 48 46 L48 53 Q32 57 16 53Z', '#b47434', 2) +
        R(20, 19, 24, 28, 3, '#fff6e0', 2) +
        F('M34 20 L43 20 L43 46 L34 46Z', '#dcc89e', 0.5) +
        L('M21 24 Q32 26 43 24 M21 29 Q32 31 43 29 M21 34 Q32 36 43 34 M21 39 Q32 41 43 39 M21 44 Q32 46 43 44', 1.25, '#cbb68e') +
        // fil libre déroulé + aiguille d'acier brillante
        L('M44 43 Q55 44 53 51 Q50 56 44 55', 1.8, '#e8d8b4') +
        L('M47 11 L26 32', 2.4, '#8aa0b4') +
        L('M46 12 L33 25', 1, '#ffffff'),

    poncho: () =>
        SHADOW(32, 58, 22, 3) +
        // poncho andin en alpaga chaud à rayures carmin, or et turquoise + franges
        P('M25 14 L39 14 L55 43 L32 54 L9 43Z', '#cc382c', 2.1) +
        F('M32 14 L39 14 L54 43 L32 53.5Z', '#921c18', 0.34) +
        // bandes tissées andines
        P('M16 30 L48 30 L51 36 L13 36Z', '#f2b830', 1.4) +
        P('M12 38 L52 38 L54 42.5 L10 42.5Z', '#268c9a', 1.3) +
        L('M20 33 L24 31 L28 33 L32 31 L36 33 L40 31 L44 33', 1.3, '#8e2418') +
        // col châle crème
        P('M23 13 Q32 19 41 13 L39 18 Q32 24 25 18Z', '#fff4dc', 1.8) +
        // franges le long du bas
        L('M12 45 L10 50 M18 48 L17 53 M25 51 L24 56 M32 54 L32 58 M39 51 L40 56 M46 48 L47 53 M52 45 L54 50', 1.6, '#f2d492'),

    berberRug: () =>
        SHADOW(32, 57, 25, 3) +
        // tapis berbère tissé à losanges rouges/ocres et franges crème
        L('M9 21 L4 21 M9 28 L4 28 M9 35 L4 35 M9 42 L4 42 M9 49 L4 49', 1.6, '#e6d6b4') +
        L('M55 21 L60 21 M55 28 L60 28 M55 35 L60 35 M55 42 L60 42 M55 49 L60 49', 1.6, '#e6d6b4') +
        R(9, 17, 46, 36, 3, '#f6ebd4', 2.1) +
        R(13, 21, 38, 28, 1.5, '#c83428', 1.6) +
        // 3 losanges berbères traditionnels
        P('M22 35 L27 27 L32 35 L27 43Z', '#f4c038', 1.4) +
        P('M32 35 L37 27 L42 35 L37 43Z', '#24788c', 1.4) +
        P('M27 35 L32 28 L37 35 L32 42Z', '#fff6e0', 1.4) +
        FC(32, 35, 2.1, '#c83428'),

    royalYarn: () =>
        SHADOW(32, 57, 19, 3) +
        // pelote royale en laine dorée soyeuse traversée par 2 aiguilles à tricoter
        L('M12 14 L52 48', 2.6, '#966232') +
        L('M52 14 L12 48', 2.6, '#966232') +
        C(12, 14, 3.2, '#f4c638', 1.4) +
        C(52, 14, 3.2, '#f4c638', 1.4) +
        C(32, 36, 17, '#f6c834', 2.1) +
        F('M36 20 C46 23 50 34 47 44 C44 50 37 53 29 52 C40 49 44 35 36 20Z', '#c48612', 0.48) +
        // fils enroulés croisés + petit reflet soyeux
        L('M18 29 Q32 23 46 31 M16 37 Q32 32 48 39 M21 46 Q32 42 44 46 M24 21 Q30 34 25 50 M37 20 Q41 35 36 51', 1.4, '#a86c0e') +
        HL(25, 27, 4.5, 2.2, -26, 0.62) +
        L('M46 47 Q55 50 53 56', 2, '#f6c834'),

    goldenObi: () =>
        SHADOW(32, 56, 23, 3) +
        // ceinture obi de soie dorée pliée avec nœud obijime vermillon et brocart
        P('M10 26 L54 26 L54 46 L10 46Z', '#f2bd34', 2.1) +
        F('M36 27 L53 27 L53 45 L36 45Z', '#c68414', 0.42) +
        // brocart floral discret + liserés cramoisis
        L('M11 30 L53 30 M11 42 L53 42', 1.6, '#c82628') +
        FC(19, 36, 2.3, '#fff2b0') +
        FC(45, 36, 2.3, '#fff2b0') +
        // grand nœud taiko central et cordon obijime rouge
        R(24, 21, 16, 30, 4, '#f8cc44', 2) +
        L('M11 36 L53 36', 2.6, '#d62828') +
        C(32, 36, 3.8, '#e83232', 1.5) +
        HL(28, 25, 3.5, 1.4, -12, 0.55),

    // =============== ATELIER DE COUTURE — 10 ICÔNES ===============
    strawHat: () =>
        SHADOW(32, 54, 25, 3) +
        // chapeau de paille tressée au ruban rouge-cerise et pans flottants
        E(32, 41, 26, 10.5, '#f2c852', 0, 2.1) +
        E(32, 41, 20.5, 7.6, '#e2b238', 0, 1.2) +
        // calotte bombée
        P('M17 38 C17 20 23 15 32 15 C41 15 47 20 47 38 Q32 43 17 38Z', '#f6d260', 2.1) +
        F('M35 16 C43 18 46.5 25 46.5 38 Q40 40.5 32 40.5 C40 37 42 26 35 16Z', '#c68e20', 0.42) +
        // stries de paille tressée
        L('M20 25 Q32 28 44 25 M18 31 Q32 34 46 31', 1.15, '#c89226') +
        // ruban rouge cerise + boucle latérale
        P('M17 34 Q32 39 47 34 L47 39 Q32 44 17 39Z', '#dc2c32', 1.7) +
        P('M44 37 L54 43 L50 47 L42 40Z', '#dc2c32', 1.4) +
        HL(25, 22, 4.5, 1.8, -18, 0.55),

    sweater: () =>
        SHADOW(32, 58, 21, 3) +
        // gros pull tricoté en laine bleu-océan avec motif torsadé crème
        P('M22 14 L42 14 L56 26 L51 39 L44 35 L44 54 L20 54 L20 35 L13 39 L8 26Z', '#3c7eb8', 2.1) +
        F('M34 15 L42 15 L55 26 L50.5 38 L44 34 L44 53.5 L33 53.5Z', '#25527e', 0.36) +
        // col rond côtelé + bas et poignets
        P('M23 14 Q32 22 41 14 Q32 18 23 14Z', '#234a70', 1.7) +
        R(20, 49, 24, 5, 1.5, '#2b5f8e', 1.6) +
        // bandeau jacquard hivernal sur la poitrine
        P('M20 27 L44 27 L44 34 L20 34Z', '#fff6e2', 1.35) +
        L('M22 30.5 L26 28.5 L30 30.5 L34 28.5 L38 30.5 L42 28.5', 1.5, '#d63e36') +
        HL(24, 21, 3.8, 1.4, -14, 0.4),

    scarf: () =>
        SHADOW(32, 58, 19, 2.8) +
        // écharpe douillette en angora lilas enroulée avec pans et franges
        P('M35 28 L49 28 L51 52 L37 52Z', '#9e62be', 2) +
        P('M17 28 L33 28 L31 54 L15 54Z', '#b87cd8', 2) +
        // col enroulé épais
        R(12, 13, 40, 18, 9, '#c68ee4', 2.1) +
        F('M34 14 L44 14 Q51 14 51 22 Q51 30 44 30 L34 30Z', '#884ea8', 0.38) +
        L('M18 21 Q32 25 46 21', 1.5, '#884ea8') +
        // rayures douces + franges en bas
        L('M17 44 L31 44 M16 48 L31 48 M37 44 L50 44', 1.8, '#f6e8ff') +
        L('M17 54 L16 59 M22 54 L22 59 M28 54 L29 59 M39 52 L39 57 M44 52 L44 57 M49 52 L50 57', 1.5, '#e8d4f4') +
        HL(23, 18, 5, 1.8, -8, 0.45),

    pillow: () =>
        SHADOW(32, 55, 22, 3) +
        // coussin rebondi en lin rosé avec pompons dorés aux 4 coins et bouton central
        C(12, 19, 3.6, '#f2c444', 1.5) +
        C(52, 19, 3.6, '#f2c444', 1.5) +
        C(12, 47, 3.6, '#f2c444', 1.5) +
        C(52, 47, 3.6, '#f2c444', 1.5) +
        P('M13 20 Q32 14 51 20 Q55 33 51 46 Q32 52 13 46 Q9 33 13 20Z', '#f6c8cc', 2.1) +
        F('M35 18 Q44 18 50.5 20 Q54 33 50.5 46 Q38 50 28 50 C40 46 44 34 35 18Z', '#cf8c96', 0.45) +
        // plis rayonnants + bouton capitonné
        L('M24 27 L32 33 L40 27 M24 39 L32 33 L40 39', 1.3, '#c8808a') +
        C(32, 33, 3.2, '#fff6e4', 1.5) +
        HL(22, 24, 5, 2.2, -18, 0.58),

    quilt: () =>
        SHADOW(32, 57, 24, 3) +
        // couette douillette matelassée pliée en 2 épaisseurs à motif losanges pastel
        P('M10 34 L54 34 L54 51 Q32 56 10 51Z', '#d6e6f6', 2.1) +
        F('M34 35 L53 35 L53 50.5 Q44 53 32 53.5Z', '#9eb8d6', 0.45) +
        P('M8 22 Q32 16 56 22 L54 38 Q32 43 10 38Z', '#eef6ff', 2.1) +
        // matelassage losanges bleus et roses
        L('M18 22 L25 38 M32 20 L39 38 M46 22 L51 36 M46 22 L39 38 M32 20 L25 38 M18 22 L13 36', 1.15, '#9ab6d4') +
        FC(25, 29, 2, '#f29aa8') +
        FC(39, 29, 2, '#f29aa8') +
        HL(22, 23, 5.5, 1.8, -8, 0.65),

    woolHat: () =>
        SHADOW(32, 56, 20, 3) +
        // bonnet de laine tricoté côtelé rouge-corail avec gros pompon crème
        C(32, 13, 6.8, '#fff6e6', 2) +
        F('M34 8 C37 9 39 13 38 16 C36 18 33 19 30 19 C34 17 36 13 34 8Z', '#d6c6ac', 0.5) +
        P('M13 42 C13 22 21 16 32 16 C43 16 51 22 51 42Z', '#d83838', 2.1) +
        F('M35 17 C45 19 50 26 50 42 L34 42 C41 34 42 24 35 17Z', '#9a1c20', 0.45) +
        // côtes tricotées verticales
        L('M22 20 Q20 30 20 41 M32 17 L32 41 M42 20 Q44 30 44 41', 1.35, '#9e1e22') +
        // revers côtelé bien épais
        R(10, 40, 44, 13, 5.5, '#e84848', 2.1) +
        L('M17 41 L17 52 M24 41 L24 52 M32 41 L32 52 M40 41 L40 52 M47 41 L47 52', 1.35, '#a82024') +
        HL(21, 26, 3.8, 1.8, -22, 0.45),

    featherFan: () =>
        SHADOW(32, 56, 20, 2.8) +
        // éventail déployé de plumes de paon turquoise et or sur monture bois
        P('M32 48 L8 28 C14 14 24 10 32 10 C40 10 50 14 56 28Z', '#1f8a88', 2.1) +
        F('M32 48 L32 10 C40 10 50 14 56 28Z', '#125c62', 0.38) +
        // 5 ocelles dorés et bleu royal disposés en arc
        E(17, 25, 3.2, 4.4, '#f4c638', -42, 1.1) +
        E(24, 18, 3.2, 4.4, '#f4c638', -20, 1.1) +
        E(32, 16, 3.2, 4.5, '#f4c638', 0, 1.1) +
        E(40, 18, 3.2, 4.4, '#f4c638', 20, 1.1) +
        E(47, 25, 3.2, 4.4, '#f4c638', 42, 1.1) +
        FC(17, 25, 1.7, '#224898') +
        FC(24, 18, 1.7, '#224898') +
        FC(32, 16, 1.7, '#224898') +
        FC(40, 18, 1.7, '#224898') +
        FC(47, 25, 1.7, '#224898') +
        // brins et poignée sculptée en bois doré
        L('M32 48 L14 31 M32 48 L24 25 M32 48 L32 23 M32 48 L40 25 M32 48 L50 31', 1.4, '#d8a654') +
        P('M27 46 L37 46 L35 55 Q32 57 29 55Z', '#a8642c', 1.9) +
        FC(32, 51, 1.8, '#f4c638'),

    dreamcatcher: () =>
        SHADOW(32, 59, 15, 2.4) +
        // plumes pendantes colorées attachées au cerceau
        L('M21 38 L19 45 M32 41 L32 48 M43 38 L45 45', 1.4, '#9a6838') +
        P('M19 44 C15 47 15 53 19 56 C22 53 22 47 19 44Z', '#42a8b4', 1.5) +
        P('M32 47 C28 50 28 57 32 60 C36 57 36 50 32 47Z', '#f2a43c', 1.5) +
        P('M45 44 C42 47 42 53 45 56 C49 53 49 47 45 44Z', '#42a8b4', 1.5) +
        // cerceau en bois ajouré + toile géométrique fine + perles turquoise
        L('M32 9 L32 39 M17 24 L47 24 M21 13 L43 35 M43 13 L21 35', 1.15, '#c8a068') +
        C(32, 24, 9, 'none', 1.15) +
        '<circle cx="32" cy="24" r="16" fill="none" stroke="#9e6232" stroke-width="3.6"/>' +
        C(32, 24, 17.5, 'none', 1.25) +
        C(32, 24, 14.5, 'none', 1.15) +
        C(32, 24, 3.2, '#34a8b8', 1.3) +
        FC(21, 39, 2.2, '#e24c3c') +
        FC(43, 39, 2.2, '#e24c3c'),

    mohairPlush: () =>
        SHADOW(32, 58, 17, 2.8) +
        // adorable ourson en peluche mohair caramel avec ruban rouge
        C(20, 16, 5.5, '#c88c52', 1.9) +
        C(44, 16, 5.5, '#c88c52', 1.9) +
        FC(20, 16, 2.6, '#eec08a') +
        FC(44, 16, 2.6, '#eec08a') +
        // corps + pattes rondes
        E(17, 39, 5.2, 4, '#c88c52', -20, 1.8) +
        E(47, 39, 5.2, 4, '#c88c52', 20, 1.8) +
        E(32, 43, 13.5, 13, '#d2965c', 2, 2) +
        E(32, 44, 7.5, 7, '#f2cca0', 0, 1.2) +
        E(22, 52, 5.8, 4.4, '#b87a42', 0, 1.8) +
        E(42, 52, 5.8, 4.4, '#b87a42', 0, 1.8) +
        // tête douce + museau crème + yeux brillants + nœud papillon rouge
        C(32, 25, 11.5, '#d89c62', 2) +
        E(32, 28, 5.2, 4, '#f6d6ae', 0, 1.2) +
        FC(32, 26.8, 1.7, '#3a2216') +
        FC(27.5, 22.8, 1.5, '#2b1810') +
        FC(36.5, 22.8, 1.5, '#2b1810') +
        P('M26 35 L32 37.5 L38 35 L38 40 L32 37.5 L26 40Z', '#dc3034', 1.3),

    silkKimono: () =>
        SHADOW(32, 58, 19, 2.8) +
        // kimono japonais en soie cramoisie, fleurs de cerisier et large obi or
        P('M23 11 L41 11 L57 22 L54 41 L43 38 L44 56 L20 56 L21 38 L10 41 L7 22Z', '#cc283c', 2.1) +
        F('M34 12 L41 12 L56 22 L53 40 L43 37 L43.5 55.5 L34 55.5Z', '#8e1224', 0.36) +
        // col croisé blanc-crème en Y
        P('M24 11 L32 27 L40 11 L36 11 L32 20 L28 11Z', '#fff8ee', 1.6) +
        // large ceinture obi dorée + cordon rouge
        R(20, 31, 24, 9.5, 1.5, '#f4c038', 1.7) +
        L('M20.5 35.8 L43.5 35.8', 1.8, '#dc2c2c') +
        // fleurs de cerisier rosées sur la soie
        FC(15, 29, 2.4, '#ffd0dc') +
        FC(48, 28, 2.4, '#ffd0dc') +
        FC(26, 48, 2.5, '#ffd0dc') +
        FC(38, 46, 2.2, '#ffd0dc') +
        FC(33, 52, 2, '#ffe89c'),

    // =============== SAVONNERIE & PARFUMERIE — 10 ICÔNES ===============
    candle: () =>
        SHADOW(32, 58, 15, 2.8) +
        // halo doux + flamme dorée vivante
        FC(32, 14, 9.5, '#ffe87c', 0.38) +
        P('M32 6 C37 12 37 19 32 21 C27 19 27 12 32 6Z', '#ff981e', 1.6) +
        P('M32 11 C34.5 14.5 34.5 18.5 32 20 C29.5 18.5 29.5 14.5 32 11Z', '#fff6a8', 0) +
        L('M32 20 L32 24', 1.7, '#3a2618') +
        // bougeoir plat doré + pilier de cire d'abeille avec coulure
        E(32, 54, 17, 4.5, '#d69c36', 0, 1.9) +
        R(20, 24, 24, 30, 4, '#f8d254', 2.1) +
        F('M34 25 L43 25 L43 53 L34 53Z', '#ce941a', 0.42) +
        P('M20 26 Q25 32 28 28 Q31 35 35 28 Q40 31 44 26 L44 24 L20 24Z', '#fff0a4', 1.5) +
        HL(24.5, 38, 2, 9, 0, 0.48),

    lavenderSoap: () =>
        SHADOW(32, 56, 23, 3) +
        // pain de savon artisanal marbré lilas + brin de lavande posé dessus et bulles de mousse
        P('M10 34 L34 23 L54 32 L54 45 L30 55 L10 46Z', '#b882dc', 2.1) +
        F('M30 42 L54 32 L54 45 L30 55Z', '#7c48a4', 0.52) +
        F('M10 34 L34 23 L54 32 L30 42Z', '#d6aef2', 0.85) +
        L('M10 34 L30 42 L54 32 M30 42 L30 55', 1.5) +
        // tige de lavande posée sur le dessus
        L('M22 35 L40 28', 1.5, '#468c38') +
        FC(35, 30, 2.2, '#783ca8') +
        FC(38.5, 28.5, 2.2, '#8c4ec0') +
        FC(41.5, 27.5, 2, '#9e62d0') +
        // 3 bulles irisées
        C(15, 23, 3.8, '#eef8ff', 1.4) +
        C(49, 21, 3, '#eef8ff', 1.3) +
        FC(14, 21.8, 1.1, '#ffffff'),

    goatSoap: () =>
        SHADOW(32, 56, 23, 3) +
        // pain de savon doux au lait de chèvre crème-ivoire avec bulles et goutte de lait
        P('M10 34 L34 23 L54 32 L54 45 L30 55 L10 46Z', '#f6eedc', 2.1) +
        F('M30 42 L54 32 L54 45 L30 55Z', '#d2c2a2', 0.5) +
        F('M10 34 L34 23 L54 32 L30 42Z', '#fffdf6', 0.88) +
        L('M10 34 L30 42 L54 32 M30 42 L30 55', 1.5) +
        // petite goutte de lait nacrée gravée au centre + bulles
        P('M32 27.5 C35 31 36 33.5 32 35.5 C28 33.5 29 31 32 27.5Z', '#e4f2fc', 1.3) +
        C(16, 23, 4, '#f2faff', 1.4) +
        C(48, 22, 3.2, '#f2faff', 1.3) +
        C(23, 18, 2.2, '#f2faff', 1.2),

    perfume: () =>
        SHADOW(32, 58, 17, 2.8) +
        // flacon d'essence de lavande en verre taillé améthyste + poire/vaporisateur doré
        P('M25 22 L39 22 L49 34 L46 54 Q32 58 18 54 L15 34Z', '#b876e4', 2.1) +
        F('M35 23 L39 23 L48 34 L45.5 53.5 Q39 56 32 56.5Z', '#7434a6', 0.48) +
        R(22, 33, 20, 15, 2.4, '#fff8ff', 1.55) +
        L('M32 45 L32 37', 1.3, '#448a38') +
        FC(32, 37.5, 2.2, '#8642b8') +
        FC(30, 40, 1.9, '#9c58cc') +
        FC(34, 40, 1.9, '#9c58cc') +
        // col doré + bouchon cristal losange
        R(26, 16, 12, 6.5, 1.5, '#efc23e', 1.75) +
        P('M32 5 L39 11 L35 16 L29 16 L25 11Z', '#eef8ff', 1.85) +
        HL(21, 37, 2, 6.5, 12, 0.55),

    lavenderBag: () =>
        SHADOW(32, 58, 17, 2.8) +
        // 3 épis de lavande qui dépassent du pochon en lin noué d'un ruban mauve
        L('M27 25 L23 11 M32 24 L32 8 M37 25 L41 11', 1.7, '#468a38') +
        E(23, 12, 2.6, 4.4, '#8c4ac4', -14, 1.1) +
        E(32, 9.5, 2.8, 4.8, '#9e5cd8', 0, 1.1) +
        E(41, 12, 2.6, 4.4, '#8c4ac4', 14, 1.1) +
        // pochon ventru en toile de lin naturelle
        P('M23 23 L41 23 C48 31 50 45 45 53 C40 57 24 57 19 53 C14 45 16 31 23 23Z', '#efe0c2', 2.1) +
        F('M35 24 L41 24 C47 32 49 45 44.5 52.5 C40 56 32 56.5 28 56 C38 51 41 38 35 24Z', '#c4aa82', 0.48) +
        // ruban violet noué en boucle au col
        R(21, 21, 22, 4.8, 1.8, '#924cc8', 1.6) +
        P('M32 24 L41 29 L38 32 L32 26 L26 32 L23 29Z', '#a662dc', 1.3) +
        // petit motif lavande brodé sur le tissu
        L('M32 46 L32 36', 1.3, '#4c8e3c') +
        FC(32, 37, 2.2, '#8642b8') +
        FC(30.5, 40, 1.8, '#9c5ad0') +
        FC(33.5, 40, 1.8, '#9c5ad0'),

    scentedCandle: () =>
        SHADOW(32, 58, 17, 2.8) +
        // bougie parfumée en pot de verre ambré fumé à flamme douce et étiquette apothicaire
        FC(32, 16, 8.5, '#ffe884', 0.4) +
        P('M32 9 C36 14 36 19.5 32 21.5 C28 19.5 28 14 32 9Z', '#ff9a22', 1.55) +
        P('M32 13 C34 16 34 19 32 20.5 C30 19 30 16 32 13Z', '#fff8b8', 0) +
        L('M32 21 L32 25', 1.6, '#3a2618') +
        // pot en verre épais ambré + surface de cire crème
        P('M15 26 L49 26 L46 53 Q45 57 39 57 L25 57 Q19 57 18 53Z', '#c87228', 2.1) +
        F('M36 27 L48 27 L45.5 53 Q44.5 56 39 56 L33 56Z', '#864010', 0.45) +
        E(32, 26.5, 17, 4.2, '#fff4d6', 0, 1.85) +
        R(21, 36, 22, 14, 2, '#fffaf0', 1.55) +
        L('M25 41 L39 41 M27 45 L37 45', 1.3, '#b86824') +
        F('M18 31 L20.5 31 L21 52 L19 52Z', '#fff', 0.42),

    waxBalm: () =>
        SHADOW(32, 56, 21, 3) +
        // boîte ronde en métal brossé ouverte révélant un baume doré brillant au miel
        E(32, 43, 21, 10.5, '#c4a874', 0, 2.1) +
        P('M11 36 L11 43 C11 50 20 53.5 32 53.5 C44 53.5 53 50 53 43 L53 36Z', '#b89454', 2) +
        E(32, 36, 21, 9.5, '#e8d49e', 0, 2) +
        E(32, 36, 17.5, 7.2, '#f6be2a', 0, 1.5) +
        HL(25, 34.5, 5.5, 2, -10, 0.65) +
        // couvercle rond posé penché derrière la boîte
        E(40, 19, 14, 7.5, '#d8b66e', -22, 1.95) +
        E(40, 19, 8.5, 4.2, '#fff4d2', -22, 1.2),

    grandParfum: () =>
        SHADOW(32, 58, 18, 2.8) +
        // flacon de haute parfumerie cristal taillé à col doré et jus ambré précieux
        P('M17 24 L47 24 L51 31 L49 53 L43 57 L21 57 L15 53 L13 31Z', '#f6fafe', 2.1) +
        F('M16 32 L48 32 L46.5 52 L42 55 L22 55 L17.5 52Z', '#f2b830', 0.88) +
        F('M34 32 L48 32 L46.5 52 L42 55 L34 55Z', '#c47c10', 0.42) +
        // étiquette prestige noire et or
        R(22, 36, 20, 14, 1.5, '#2b201c', 1.6) +
        R(24, 38, 16, 10, 1, '#fff8e2', 1.1) +
        P('M32 40 L34.5 43 L32 46 L29.5 43Z', '#e8b62c', 1) +
        // col or + bouchon diamant facetté + étincelle
        R(26, 17, 12, 7, 1.4, '#f2c036', 1.85) +
        P('M25 7 L39 7 L43 13 L37 17 L27 17 L21 13Z', '#e4f4ff', 1.9) +
        F('M17 28 L20.5 28 L20.5 52 L17 52Z', '#fff', 0.6) +
        P('M52 10 L53.2 13 L56 14 L53.2 15 L52 18 L50.8 15 L48 14 L50.8 13Z', '#f8ce38', 1),

    monoi: () =>
        SHADOW(32, 59, 16, 2.6) +
        // flacon d'huile de monoï dorée coiffé d'une fleur de tiaré blanche au col
        P('M26 15 L38 15 L39 23 Q48 27 48 38 L47 54 Q47 58 42 58 L22 58 Q17 58 17 54 L16 38 Q16 27 25 23Z', '#f6ba2c', 2.1) +
        F('M36 24 Q47 28 47 38 L46 54 Q46 57 41.5 57 L35 57Z', '#c27a0e', 0.45) +
        R(25, 8, 14, 7.5, 2.2, '#a46432', 1.85) +
        // étiquette tropicale turquoise et fleur de tiaré au col
        R(20, 35, 24, 15, 2.2, '#fff9ea', 1.6) +
        L('M23 40 L41 40', 2, '#229ca8') +
        L('M25 45 L39 45', 1.3, '#d89820') +
        // fleur de tiaré blanche à pétales étoilés + feuille tropicale ancrée contre le goulot
        E(46, 24, 4.2, 2.2, '#3a9842', 26, 1.2) +
        E(41, 21, 5.2, 2.3, '#ffffff', -30, 1.15) +
        E(41, 21, 5.2, 2.3, '#ffffff', 42, 1.15) +
        E(41, 21, 5.2, 2.3, '#ffffff', 114, 1.15) +
        FC(41, 21, 2.1, '#f8d238') +
        F('M19.5 30 L22.5 28.5 L22.5 53 L19.5 53Z', '#fff', 0.48),

    tiarePerfume: () =>
        SHADOW(32, 58, 17, 2.8) +
        // flacon rond lagon-turquoise orné d'une fleur de tiaré étoilée
        C(32, 40, 17.5, '#5ad0d8', 2.1) +
        F('M36 24 C45 27 50 35 49 44 C47 52 40 57 31 57 C41 53 45 40 36 24Z', '#268c98', 0.46) +
        R(26, 17, 12, 6.5, 1.5, '#f2c23c', 1.8) +
        C(32, 11.5, 5.5, '#eef9ff', 1.85) +
        // fleur de tiaré blanche lumineuse en médaillon central
        E(32, 40, 8.2, 2.8, '#ffffff', 0, 1.2) +
        E(32, 40, 8.2, 2.8, '#ffffff', 60, 1.2) +
        E(32, 40, 8.2, 2.8, '#ffffff', 120, 1.2) +
        FC(32, 40, 2.8, '#fae048') +
        HL(22, 33, 2.6, 5.5, -24, 0.55),

    // =============== JOAILLERIE — 8 ICÔNES ===============
    goldLocket: () =>
        SHADOW(32, 58, 16, 2.6) +
        // chaîne fine dorée + médaillon cœur en or ciselé à gemme grenat
        P('M18 8 Q32 23 46 8', 'none', 2) +
        L('M18 8 Q32 24 46 8', 2.2, '#e8b62c') +
        C(32, 22, 3.2, '#f4c83c', 1.5) +
        P('M32 54 C19 46 13 38 13 30 C13 23 19 20 25 21 C28 21.5 31 24 32 26 C33 24 36 21.5 39 21 C45 20 51 23 51 30 C51 38 45 46 32 54Z', '#f6c838', 2.1) +
        F('M34 25 C40 21 50 22 50 30 C50 38 44 45 32 53.5 C40 46 44 37 34 25Z', '#c48612', 0.45) +
        P('M32 44 C26 40 23 36 23 32 C23 29 26 27.5 29 28.5 C30.5 29 31.5 30 32 31 C32.5 30 33.5 29 35 28.5 C38 27.5 41 29 41 32 C41 36 38 40 32 44Z', '#dc2642', 1.45) +
        HL(21, 29, 2.8, 4.5, -24, 0.62),

    amethystRing: () => gemRing('#f4c438', '#ba8212', '#9b44d4', '#dfb0ff', '#5e1a8e'),
    rubyRing: () => gemRing('#f4c438', '#ba8212', '#dc223c', '#ff8aa0', '#8c0c20'),
    sapphireRing: () => gemRing('#d8e4ee', '#8ea0b2', '#2662d8', '#8ec2ff', '#12328a'),
    emeraldRing: () => gemRing('#f4c438', '#ba8212', '#26a858', '#8cf2b0', '#0e6630'),

    fossilBrooch: () =>
        SHADOW(32, 57, 20, 3) +
        // broche camée ammonite dorée en spirale sertie dans un cadre laiton perlé
        E(32, 34, 22, 18, '#dca434', 0, 2.1) +
        E(32, 34, 17, 13.5, '#f2e2c2', 0, 1.7) +
        // spirale d'ammonite fossile finement côtelée
        P('M32 34 C32 31 36 30 37 33 C39 37 35 42 30 42 C23 42 20 35 22 29 C24 23 33 21 39 24 C45 27 46 36 42 42', 'none', 2.2) +
        L('M32 34 C32 31 36 30 37 33 C39 37 35 42 30 42 C23 42 20 35 22 29 C24 23 33 21 39 24 C45 27 46 36 42 42', 2.4, '#9a6830') +
        L('M24 26 L27 29 M31 22 L32 26 M39 24 L37 28 M44 31 L40 32 M43 39 L39 37', 1.2, '#b88648') +
        // perles dorées sur le cadre
        FC(12, 34, 1.8, '#fff2b0') +
        FC(52, 34, 1.8, '#fff2b0') +
        FC(32, 18, 1.8, '#fff2b0') +
        FC(32, 50, 1.8, '#fff2b0'),

    quillPen: () =>
        SHADOW(32, 58, 19, 2.8) +
        // encrier en verre sombre + grande plume calligraphique blanche montée sur bec en or
        R(10, 40, 19, 17, 4, '#2b3248', 2) +
        R(14, 34, 11, 6.5, 1.8, '#d8a638', 1.7) +
        HL(14, 47, 1.8, 5, 0, 0.45) +
        // grande plume blanche courbe et pointe or calligraphique
        P('M25 46 C27 28 38 14 55 8 C53 23 44 37 28 46Z', '#fffef8', 2) +
        F('M36 27 C43 20 50 14 54 9 C51 22 43 34 31 44 C37 37 40 32 36 27Z', '#d6dde8', 0.55) +
        L('M23 48 Q38 28 53 10', 1.8, '#c69234') +
        P('M17 55 L26 49 L23 45Z', '#f4c438', 1.6),

    rubyBrooch: () =>
        SHADOW(32, 57, 19, 3) +
        // broche ovale en or filigrané ornée d'un grand rubis taillé et perles nacrées
        E(32, 34, 21, 17.5, '#f2c038', 0, 2.1) +
        F('M34 17 C45 18 52 25 52 34 C52 44 44 51 32 51 C42 47 46 37 34 17Z', '#b87c12', 0.45) +
        E(32, 34, 13.5, 10.5, '#dc223c', 0, 1.9) +
        F('M25 29 L38 29 L35 34 L27 34Z', '#ff8aa0', 0.65) +
        F('M33 34 L44 34 C43 40 38 44 32 44Z', '#880c20', 0.55) +
        // perles nacrées tout autour du sertissage
        C(32, 19, 2.4, '#fffaf0', 1.1) +
        C(32, 49, 2.4, '#fffaf0', 1.1) +
        C(14, 34, 2.4, '#fffaf0', 1.1) +
        C(50, 34, 2.4, '#fffaf0', 1.1) +
        C(19, 23, 2.1, '#fffaf0', 1.05) +
        C(45, 23, 2.1, '#fffaf0', 1.05) +
        C(19, 45, 2.1, '#fffaf0', 1.05) +
        C(45, 45, 2.1, '#fffaf0', 1.05),

    // =============== POTERIE — 7 ICÔNES ===============
    flowerPot: () =>
        SHADOW(32, 58, 18, 3) +
        // pot en terre cuite artisanale patinée à collerette épaisse et terreau prêt à planter
        P('M15 24 L49 24 L44 55 Q32 58 20 55Z', '#d66e3c', 2.1) +
        F('M36 25 L48 25 L43.5 54.5 Q38 56.8 32 57Z', '#9c421c', 0.48) +
        R(10, 14, 44, 12, 3.2, '#e27b48', 2.1) +
        F('M36 15 L53 15 L53 25 L36 25Z', '#a84a20', 0.42) +
        E(32, 14.5, 20, 4.2, '#784828', 0, 1.6) +
        HL(20, 38, 2.4, 9, 6, 0.42),

    clayBowl: () =>
        SHADOW(32, 56, 22, 3) +
        // bol tourné en grès terre-cuite à intérieur émaillé crème et filet ocre
        P('M9 28 L55 28 Q54 53 32 55 Q10 53 9 28Z', '#c46838', 2.1) +
        F('M36 29 L54 29 Q52 51 32 54.5 Q41 48 36 29Z', '#883c18', 0.48) +
        L('M13 40 Q32 46 51 40', 2, '#f0c882') +
        E(32, 28, 23, 7, '#e28852', 0, 2) +
        E(32, 28, 19.5, 5.2, '#fff5e0', 0, 1.45) +
        HL(17, 39, 2.2, 5.5, 16, 0.4),

    vase: () =>
        SHADOW(32, 59, 15, 2.8) +
        // amphore galbée en céramique bleu-céladon émaillée à deux petites anses
        P('M21 21 C13 21 13 33 20 34', 'none', 2.8) +
        P('M43 21 C51 21 51 33 44 34', 'none', 2.8) +
        P('M24 10 L40 10 L38 19 C47 24 50 36 45 49 C42 56 38 58 32 58 C26 58 22 56 19 49 C14 36 17 24 26 19Z', '#5aaea4', 2.1) +
        F('M36 20 C45 25 49 36 44.5 49 C41.5 55.5 37 57.5 31 57.5 C39 52 42 36 36 20Z', '#2c7672', 0.46) +
        E(32, 10, 8.5, 2.8, '#8ad2c8', 0, 1.9) +
        L('M18 35 Q32 40 46 35', 1.6, '#d8f4ee') +
        HL(23, 33, 2.4, 8, 12, 0.55),

    paintedVase: () =>
        SHADOW(32, 59, 16, 2.8) +
        // grand vase en porcelaine blanche peint de motifs floraux bleu de Delft
        P('M24 9 L40 9 L38 18 C48 23 51 35 46 49 C43 56 38 58 32 58 C26 58 21 56 18 49 C13 35 16 23 26 18Z', '#fffef9', 2.1) +
        F('M36 19 C46 24 50 35 45.5 49 C42.5 55.5 37 57.5 31 57.5 C39 52 43 36 36 19Z', '#c8d4e4', 0.45) +
        E(32, 9, 8.5, 2.8, '#3268b8', 0, 1.85) +
        // frises et fleur peinte bleu cobalt
        L('M24 19 Q32 22 40 19 M21 51 Q32 54 43 51', 1.8, '#285ca8') +
        C(32, 36, 3.6, '#285ca8', 1.1) +
        FC(32, 30.5, 2.6, '#4882d4') +
        FC(32, 41.5, 2.6, '#4882d4') +
        FC(26.5, 36, 2.6, '#4882d4') +
        FC(37.5, 36, 2.6, '#4882d4') +
        FC(32, 36, 1.6, '#fffef9') +
        HL(22, 32, 2.2, 7.5, 14, 0.6),

    honeyPot: () =>
        SHADOW(32, 58, 18, 3) +
        // pot à miel en grès ocre + cuillère à miel en bois posée sur le bord et coulure dorée
        L('M38 22 L52 10', 2.6, '#a4642a') +
        E(52, 10, 4.4, 3.2, '#c8843a', -42, 1.6) +
        P('M19 20 L45 20 C51 28 52 44 46 53 C42 57 22 57 18 53 C12 44 13 28 19 20Z', '#d88836', 2.1) +
        F('M36 21 L45 21 C50 29 51 44 45.5 52.5 C41 56 33 56.5 29 56 C39 51 42 36 36 21Z', '#9a5218', 0.45) +
        // filet de miel doré qui déborde du col
        P('M17 19 Q32 22 47 19 L46 25 Q42 29 40 24 Q35 33 31 24 Q26 29 22 24 L17 24Z', '#f8c222', 1.6) +
        E(32, 19, 15, 4.4, '#e69844', 0, 1.9) +
        E(32, 19, 11.5, 3, '#f6b818', 0, 1.2) +
        // médaillon abeille dorée
        C(32, 41, 6.2, '#fff6dc', 1.45) +
        E(32, 41, 3.8, 2.6, '#f2b820', 0, 1.1) +
        L('M31 39 L31 43 M33.5 39 L33.5 43', 1, '#3a2618'),

    teaSet: () =>
        SHADOW(32, 57, 25, 3) +
        // plateau + théière en porcelaine bleu cobalt à filet or + petite tasse assortie
        E(32, 51, 25, 6.5, '#d6b272', 0, 2) +
        // théière à gauche
        P('M16 32 Q7 29 9 23', 'none', 3.4) +
        L('M16 32 Q7 29 9 23', 3.4, '#2c5ca8') +
        P('M34 31 C40 29 41 39 34 40', 'none', 2.4) +
        C(25, 36, 12.5, '#2e64b8', 2.1) +
        F('M28 24 C34 26 37 32 37 37 C36 44 31 48 24 48 C31 45 34 35 28 24Z', '#1a3e7c', 0.45) +
        E(25, 25, 8, 3.2, '#447cd0', 0, 1.7) +
        C(25, 20.5, 2.6, '#f4c638', 1.4) +
        L('M15 36 Q25 40 35 36', 1.6, '#f4c638') +
        // tasse assortie devant à droite
        P('M41 39 L55 39 Q54 49 48 49 Q42 49 41 39Z', '#fffef9', 1.85) +
        L('M42 42.5 L54 42.5', 1.8, '#2e64b8') +
        P('M54 41 C58 41 58 46 53.5 46', 'none', 1.7),

    goldfishBowl: () =>
        SHADOW(32, 58, 17, 2.8) +
        // bocal sphérique en verre cristallin + eau bleu clair + poisson rouge-or + algue
        C(32, 36, 20.5, '#e8f7ff', 2.1) +
        F('M13.5 34 C22 36.5 42 36.5 50.5 34 C51.5 45 43.5 55.5 32 55.5 C20.5 55.5 12.5 45 13.5 34Z', '#88d4f4', 0.78) +
        E(32, 34, 18.5, 3.6, '#c2ecff', 0, 1.2) +
        // gravier doré et algues vertes au fond
        F('M19 50 Q32 53 45 50 Q39 55.5 32 55.5 Q25 55.5 19 50Z', '#e4b86a') +
        L('M20 51 Q18 45 21 40 M23 51 Q25 46 24 41', 1.9, '#3e9c46') +
        // petit poisson rouge-or nageant joyeusement
        P('M39 42 L45 38 L44 46Z', '#ff7c20', 1.35) +
        E(33, 42, 6.8, 4.2, '#ff8e24', -6, 1.6) +
        FC(29.5, 41, 1.2, '#2a1810') +
        // col du bocal + reflet brillant
        E(32, 16.5, 13.5, 3.6, '#f4fbff', 0, 1.95) +
        C(32, 36, 20.5, 'none', 2.1) +
        HL(20, 29, 2.6, 6.5, -24, 0.65),

    // =============== FORGE, SCIERIE & SELLERIE — 11 ICÔNES ===============
    horseshoe: () =>
        SHADOW(32, 57, 19, 3) +
        // fer à cheval en acier forgé bleuté avec trous de clous et reflets métalliques
        P('M15 48 C10 34 14 14 32 14 C50 14 54 34 49 48 L41 45 C44 34 42 22 32 22 C22 22 20 34 23 45Z', '#788ca0', 2.1) +
        F('M32 15 C49 15 53 34 48.5 47.5 L42 45 C44.5 34 42.5 22 32 22Z', '#4c5e72', 0.45) +
        P('M15 48 C10 34 14 14 32 14 C50 14 54 34 49 48 L41 45 C44 34 42 22 32 22 C22 22 20 34 23 45Z', 'none', 2.1) +
        // 6 étampures (trous de clous) symétriques
        FC(18.5, 41, 1.6, '#2a3440') +
        FC(17.5, 32, 1.6, '#2a3440') +
        FC(21.5, 23, 1.6, '#2a3440') +
        FC(42.5, 23, 1.6, '#2a3440') +
        FC(46.5, 32, 1.6, '#2a3440') +
        FC(45.5, 41, 1.6, '#2a3440') +
        HL(25, 18, 4.5, 1.4, -14, 0.55),

    forgeLantern: () =>
        SHADOW(32, 59, 16, 2.8) +
        // anneau + toit cloche en fer forgé noir + vitres lumineuses dorées et flamme
        C(32, 9, 4.2, 'none', 2.1) +
        P('M21 18 Q32 10 43 18 L47 22 L17 22Z', '#3a3e48', 2) +
        // corps vitré chaleureusement illuminé
        P('M19 22 L45 22 L42 50 L22 50Z', '#ffe278', 2.1) +
        F('M22 24 L42 24 L40 48 L24 48Z', '#ffb834', 0.55) +
        P('M32 28 C36 33 36 40 32 42 C28 40 28 33 32 28Z', '#fff8c8', 1.1) +
        // barreaux en fer forgé + socle
        L('M32 22 L32 50 M20 36 L44 36', 2, '#3a3e48') +
        P('M17 50 L47 50 L49 56 L15 56Z', '#3a3e48', 2.1),

    weathervane: () =>
        SHADOW(32, 58, 16, 2.6) +
        // girouette en fer forgé avec coq gaulois fier et flèche de direction
        L('M32 26 L32 56 M22 56 L42 56', 2.6, '#363c46') +
        // flèche horizontale pointant vers la droite
        L('M12 36 L52 36', 2.5, '#363c46') +
        P('M55 36 L47 31.5 L47 40.5Z', '#363c46', 1.6) +
        P('M10 36 L17 32 L15 36 L17 40Z', '#363c46', 1.5) +
        // barreau croisé cardinal
        L('M24 45 L40 45', 2, '#626c7c') +
        // silhouette de coq gaulois fièrement dressé sur la flèche
        P('M23 35 C20 31 15 24 14 18 C18 20 22 24 25 27 C27 21 31 18 36 18 C38 15 41 15 43 18 L47 20 L43 22 C43 28 39 34 32 35Z', '#363c46', 1.9) +
        // crête rouge-cuivre dorée discrète
        P('M36 17 L37 13 L39.5 15 L41.5 12.5 L42.5 17Z', '#d6442c', 1.2) +
        FC(32, 36, 2.4, '#e8b638'),

    ironPan: () =>
        SHADOW(32, 55, 22, 3) +
        // poêle en fonte noire culottée à long manche riveté et reflet métallique
        P('M36 33 L56 17 Q59 15 60 18 L41 37Z', '#3e424c', 2.1) +
        FC(55.5, 19.5, 1.4, '#f4efe6') +
        // corps de la poêle en perspective
        P('M8 38 L8 44 C8 51 17 55 27 55 C37 55 46 51 46 44 L46 38Z', '#2c3038', 2.1) +
        E(27, 38, 19, 10.5, '#464c58', 0, 2.1) +
        E(27, 38, 15.5, 8, '#323640', 0, 1.5) +
        HL(20, 36, 5.5, 1.8, -14, 0.35),

    copperPot: () =>
        SHADOW(32, 56, 20, 3) +
        // casserole en cuivre martelé rouge-or étamée à l'intérieur et manche en fonte
        L('M42 29 L59 23', 4.2, '#3a3e48') +
        L('M42 29 L58 23.4', 1.4, '#6e7688') +
        // corps cuivre lumineux avec dégradé chaud
        P('M10 28 L44 28 L42 50 Q41 55 27 55 Q13 55 12 50Z', '#d8723a', 2.1) +
        F('M30 29 L43.5 29 L41.5 50 Q40 54.5 27 54.5Z', '#964018', 0.48) +
        E(27, 28, 17, 5.2, '#e6864c', 0, 2) +
        E(27, 28, 14, 3.6, '#d6dee6', 0, 1.4) +
        // rivets dorés + reflet vertical cuivre brillant
        FC(39, 34, 1.4, '#f4c27c') +
        F('M15 33 L18.5 33 L19 51 L15.5 51Z', '#ffd6a8', 0.55),

    silverCutlery: () =>
        SHADOW(32, 58, 20, 2.8) +
        // fourchette, couteau et cuillère en argenterie brillante noués d'un ruban bordeaux
        // fourchette (gauche)
        L('M18 11 L18 22 M14.5 11 L14.5 21 M21.5 11 L21.5 21', 1.9, '#8898aa') +
        P('M14.5 20 L21.5 20 L19.5 26 L19.5 54 Q18 56 16.5 54 L16.5 26Z', '#dce6f0', 1.8) +
        // couteau (centre)
        P('M30 10 C35 12 36 23 35 33 L33.5 34 L33.5 54 Q32 56 30.5 54 L30.5 34 L29 33Z', '#e4edf5', 1.85) +
        // cuillère (droite)
        E(46, 17.5, 5.2, 7.5, '#dce6f0', 0, 1.85) +
        P('M44.5 25 L47.5 25 L47.5 54 Q46 56 44.5 54Z', '#d2dde8', 1.8) +
        // ruban bordeaux noué autour des 3 manches
        R(13, 39, 38, 5.5, 2, '#c82638', 1.6) +
        P('M32 42 L39 48 L36 51 L32 44.5 L28 51 L25 48Z', '#dc3446', 1.3),

    goldenBell: () =>
        SHADOW(32, 58, 18, 3) +
        // cloche de ferme/alpage en bronze doré brillant avec battant et lanière cuir
        R(25, 7, 14, 9, 3, '#8c4c24', 1.9) +
        FC(32, 11.5, 2, '#f2c43c') +
        // battant en bas
        C(32, 51, 4.8, '#b87a14', 1.8) +
        // cloche galbée dorée
        P('M24 15 L40 15 C45 23 48 39 52 46 Q32 52 12 46 C16 39 19 23 24 15Z', '#f4c438', 2.1) +
        F('M34 16 L40 16 C44.5 24 47.5 39 51 46 Q41 49.5 32 49.5 C40 44 42 30 34 16Z', '#ba7e10', 0.48) +
        L('M15 41 Q32 45 49 41', 1.6, '#b87a10') +
        HL(24, 29, 2.4, 8, 12, 0.62),

    crate: () =>
        SHADOW(32, 57, 23, 3) +
        // caisse en bois claire-voie clouée en perspective 3/4
        P('M10 22 L32 13 L54 22 L54 47 L32 56 L10 47Z', '#d4964c', 2.1) +
        F('M32 31 L54 22 L54 47 L32 56Z', '#a46828', 0.52) +
        F('M10 22 L32 13 L54 22 L32 31Z', '#e8b66c', 0.88) +
        // planches horizontales et cadre
        L('M10 22 L32 31 L54 22 M32 31 L32 56', 1.8) +
        L('M10 30 L32 39 L54 30 M10 39 L32 48 L54 39', 1.4, '#88501c') +
        // petits clous d'angle
        FC(14, 26, 1.1, '#4c3a2c') +
        FC(28, 32, 1.1, '#4c3a2c') +
        FC(36, 32, 1.1, '#4c3a2c') +
        FC(50, 26, 1.1, '#4c3a2c'),

    pineTorch: () =>
        SHADOW(32, 58, 13, 2.6) +
        // torche de résine à manche bois cerclé et grande flamme vive
        FC(32, 18, 12, '#ffe066', 0.38) +
        P('M32 5 C41 13 43 22 38 29 Q32 32 26 29 C21 22 23 13 32 5Z', '#f66e18', 1.95) +
        P('M32 11 C37 16 37.5 23 32 27 C26.5 23 27 16 32 11Z', '#ffd63a', 0) +
        P('M32 17 C34.5 20 34.5 24 32 26 C29.5 24 29.5 20 32 17Z', '#fff9c4', 0) +
        // tête en résine + manche en pin cerclé de fer
        P('M25 27 L39 27 L37 36 L27 36Z', '#6a3c1c', 1.9) +
        P('M28 35 L36 35 L34.5 57 Q32 59 29.5 57Z', '#b87638', 2) +
        R(26, 34, 12, 4, 1.2, '#5a6472', 1.5),

    saddleDress: () =>
        SHADOW(32, 57, 23, 3) +
        // selle de dressage en cuir acajou profond surpiqué avec étrier en acier brillant
        P('M12 24 C14 14 22 14 27 21 C33 27 42 26 48 19 C52 24 53 32 49 39 L44 50 C39 53 26 52 20 47 L13 36Z', '#7c341a', 2.1) +
        F('M31 25 C40 26 47 23 48 20 C51.5 25 52 33 48.5 39 L43.5 49.5 C38 52 31 51.5 26 50 C36 46 40 36 31 25Z', '#4c1c0a', 0.48) +
        // quartier surpiqué + étrivière et étrier en acier
        P('M21 31 C28 33 38 33 43 30 L40 47 C34 50 26 49 21 44Z', '#944222', 1.7) +
        L('M31 32 L31 48', 2.2, '#4c1e0c') +
        P('M26 48 L36 48 Q37 55 31 55 Q25 55 26 48Z', 'none', 2.2) +
        L('M26 48 L36 48 Q37 55 31 55 Q25 55 26 48Z', 2.1, '#a6b6c6') +
        HL(22, 22, 4.5, 1.8, -18, 0.38),

    bridle: () =>
        SHADOW(32, 58, 19, 2.8) +
        // rênes pendantes souples en cuir sombre
        L('M17 40 Q18 56 32 56 Q46 56 47 40', 4.6, '#3a2618') +
        L('M17 40 Q18 56 32 56 Q46 56 47 40', 2.4, '#8c481e') +
        // têtière galbée et montants de bride en cuir acajou
        L('M21 15 Q32 7 43 15 L45 38 M21 15 L19 38', 5.2, '#3a2618') +
        L('M21 15 Q32 7 43 15 L45 38 M21 15 L19 38', 2.8, '#a85c28') +
        // frontal + muserolle avec boucles dorées
        L('M20 21 Q32 25 44 21', 5, '#3a2618') +
        L('M20 21 Q32 25 44 21', 2.6, '#c27034') +
        L('M19 33 Q32 37 45 33', 5, '#3a2618') +
        L('M19 33 Q32 37 45 33', 2.6, '#c27034') +
        C(20, 21, 2.3, '#f2c23c', 1.1) +
        C(44, 21, 2.3, '#f2c23c', 1.1) +
        // mors brisé et anneaux en acier argenté réellement percés
        L('M23 40 L31 41.5 L33 41.5 L41 40', 3.6, '#3a2618') +
        L('M23 40 L31 41.5 L33 41.5 L41 40', 1.8, '#dce6f0') +
        '<circle cx="18.5" cy="40" r="4.4" fill="none" stroke="#3a2618" stroke-width="3.6"/>' +
        '<circle cx="18.5" cy="40" r="4.4" fill="none" stroke="#dce6f0" stroke-width="1.8"/>' +
        '<circle cx="45.5" cy="40" r="4.4" fill="none" stroke="#3a2618" stroke-width="3.6"/>' +
        '<circle cx="45.5" cy="40" r="4.4" fill="none" stroke="#dce6f0" stroke-width="1.8"/>',
});
