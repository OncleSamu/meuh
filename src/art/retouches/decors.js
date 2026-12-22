// Refonte de 35 décors du domaine (jardin, monuments, trophées, fêtes et fanion d'Asie).
import { C, E, F, FC, FE, HL, L, O, P, R, SHADOW, leaf, ui } from '../kit.js';

const miniFlower = (x, y, col, core = '#ffd844', r = 2.4) =>
    C(x - r * 0.8, y, r, col, 1) +
    C(x + r * 0.8, y, r, col, 1) +
    C(x, y - r * 0.8, r, col, 1) +
    C(x, y + r * 0.8, r, col, 1) +
    FC(x, y, r * 0.6, core);

const plinth = (y = 48, w = 36) =>
    R(32 - w / 2, y + 4, w, 7, 1.8, '#aba294', 2) +
    R(32 - w / 2 + 4, y, w - 8, 5, 1.4, '#ccc4b6', 1.8) +
    F(`M${32 - w / 2 + 2} ${y + 8} L${32 + w / 2 - 2} ${y + 8} L${32 + w / 2 - 2} ${y + 10.5} L${32 - w / 2 + 2} ${y + 10.5}Z`, '#7e766a', 0.55);

Object.assign(ui, {
    // 1. Nichoir : chalet en bois pastel, toit en bardeaux, perchoir et petit oiseau bleu perché
    birdhouse: () =>
        SHADOW(32, 59, 14, 2.8) +
        // poteau bois et feuillage au pied
        R(29.5, 36, 5, 23, 1.4, '#8b5e34', 2) +
        F('M32 37 L34.2 37 L34.2 58 L32 58Z', '#5e3c1e', 0.55) +
        leaf(29, 55, 10, -145, '#54aa3c', 0.44) +
        leaf(35, 55, 10, -35, '#6cc24e', 0.44) +
        // maisonnette crème-miel
        P('M19 38 L19 20 L32 10 L45 20 L45 38Z', '#f2dcb2', 2) +
        F('M37 16 L44.5 21 L44.5 37.5 L37 37.5Z', '#d6b682', 0.55) +
        L('M24 22 L24 37 M32 16 L32 37 M40 22 L40 37', 0.9, 'rgba(90,56,28,.28)') +
        // toit débordant rouge-tuile
        P('M13 22 L32 6 L51 22 L48 25 L32 12 L16 25Z', '#cf4e38', 2) +
        // trou d'envol et petit perchoir
        C(32, 25, 4.4, '#3a2416', 1.8) +
        R(27, 31, 10, 2.8, 1.2, '#8b5e34', 1.4) +
        // petit oiseau bleu perché sur le toit
        E(46, 12, 4.6, 3.6, '#4ca2e8', -18, 1.6) +
        C(49.5, 9.5, 2.6, '#5cb4f6', 1.5) +
        P('M52 9 L55 10 L52 11Z', '#f4a828', 1) +
        FC(50.2, 9, 0.75, O),

    // 2. Parterre de fleurs : jardinière en bois mouluré débordant de roses, tulipes et marguerites
    flowers: () =>
        SHADOW(32, 58, 24, 3) +
        // feuillage généreux en arrière-plan
        leaf(14, 38, 14, -145, '#3e8c2e', 0.48) +
        leaf(50, 38, 14, -35, '#3e8c2e', 0.48) +
        leaf(24, 34, 15, -120, '#56ac3e', 0.48) +
        leaf(40, 34, 15, -60, '#56ac3e', 0.48) +
        leaf(32, 32, 14, -90, '#6ec44e', 0.48) +
        // bouquet abondant
        miniFlower(17, 29, '#f26888', '#ffd844', 3.4) +
        miniFlower(47, 29, '#a87ce8', '#ffd844', 3.4) +
        miniFlower(32, 22, '#ffbe38', '#e06818', 3.8) +
        miniFlower(25, 34, '#fffaf0', '#f4c430', 3.1) +
        miniFlower(39, 34, '#ff7a52', '#ffd844', 3.1) +
        // jardinière en bois cerclée
        P('M10 38 L54 38 L50 56 L14 56Z', '#a46c3a', 2.1) +
        F('M14 48 L50 48 L50 55.5 L14 55.5Z', '#7a4c24', 0.55) +
        R(8, 35, 48, 5, 1.8, '#bc824a', 2) +
        L('M22 40 L23 55 M32 40 L32 55 M42 40 L41 55', 1.2, '#6b421e'),

    // 3. Ruche : panier de paille tressée doré sur trépied de bois avec petites abeilles et fleurs
    hive: () =>
        SHADOW(32, 58, 21, 3) +
        // socle trépied en bois
        L('M18 57 L22 48 M46 57 L42 48', 3.2, '#784c26') +
        R(14, 46, 36, 4.5, 1.6, '#a46c3a', 1.9) +
        // panier en paille tressée bombé à boudins
        P('M16 46 C14 34 19 15 32 14 C45 15 50 34 48 46Z', '#eab43c', 2.1) +
        F('M36 16 C45 20 49 34 47 45.5 L34 45.5 C39 36 40 24 36 16Z', '#c4861c', 0.52) +
        L('M18 24 Q32 27 46 24 M16 32 Q32 35 48 32 M16 40 Q32 43 48 40', 1.8, '#9e6814') +
        P('M27 46 L27 39 A5 5 0 0 1 37 39 L37 46Z', '#3a2214', 1.8) +
        HL(24, 22, 3.6, 1.8, -22, 0.5) +
        // deux petites abeilles butineuses
        E(12, 24, 3.4, 2.2, '#ffd838', -12, 1.3) +
        L('M12 22 L12 26', 1.2, O) +
        E(52, 29, 3.4, 2.2, '#ffd838', 14, 1.3) +
        L('M52 27 L52 31', 1.2, O) +
        miniFlower(13, 53, '#fffaf0', '#f4c838', 1.8) +
        miniFlower(50, 53, '#f68ca4', '#ffd844', 1.8),

    // 4. Puits : margelle de pierres moussues, eau turquoise, toit en bardeaux et seau suspendu
    well: () =>
        SHADOW(32, 58, 23, 3) +
        // deux poteaux et manivelle
        R(15, 22, 4.5, 20, 1.2, '#8a582c', 1.9) +
        R(44.5, 22, 4.5, 20, 1.2, '#8a582c', 1.9) +
        L('M18 28 L46 28 M49 28 L53 28 L53 33', 2, '#6b421e') +
        L('M32 28 L32 38', 1.6, '#d4b474') +
        // petit seau en bois suspendu
        P('M27 36 L37 36 L35.5 43 L28.5 43Z', '#a46c3a', 1.6) +
        // toit de bois et bardeaux tuile
        P('M10 24 L32 7 L54 24 L51 27 L32 13 L13 27Z', '#c8503a', 2) +
        // margelle de pierres arrondie et eau claire
        P('M13 41 L51 41 L49 56 Q32 60 15 56Z', '#a8a296', 2.1) +
        F('M38 42 L50 42 L48.5 55.5 Q42 58 36 58Z', '#7c766c', 0.55) +
        E(32, 41, 19, 4.6, '#64bce8', 0, 1.9) +
        L('M22 41 L22 56 M32 45 L32 58 M42 41 L42 56 M14 49 Q32 52 50 49', 1.2, '#6e685e') +
        // touche de mousse verte sur la pierre
        FE(17, 52, 3.6, 2, '#5ca83e', 0.85, -12),

    // 5. Nain de jardin : bonnet pointu écarlate, grosse barbe blanche floconneuse, joues roses et lanterne
    gnome: () =>
        SHADOW(32, 58, 16, 2.8) +
        // bottes et tunique bleue ceinturée
        E(25, 55, 4.6, 2.8, '#3a2416', 0, 1.6) +
        E(39, 55, 4.6, 2.8, '#3a2416', 0, 1.6) +
        P('M20 53 C19 42 24 38 32 38 C40 38 45 42 44 53Z', '#3b72b8', 2) +
        R(20, 46, 24, 3.5, 1, '#3a2416', 1.3) +
        R(29.5, 45.5, 5, 4.5, 1, '#f4c838', 1.2) +
        // visage jovial + grosse barbe blanche pointue
        C(32, 33, 9.5, '#f6cfa6', 2) +
        P('M22 33 C22 44 27 49 32 49 C37 49 42 44 42 33 C39 37 35 37 32 36 C29 37 25 37 22 33Z', '#fffdf8', 2) +
        FC(28.5, 31, 1.3, O) +
        FC(35.5, 31, 1.3, O) +
        C(32, 34, 2.5, '#f29c82', 1.3) +
        // haut bonnet pointu rouge vif
        P('M19 29 Q23 12 33 6 Q41 14 45 29 Q32 32 19 29Z', '#dc342c', 2.1) +
        F('M33 8 Q39 16 44 28 Q38 30 34 29 Q36 18 33 8Z', '#a41e18', 0.45) +
        HL(27, 19, 2, 4.5, 14, 0.35) +
        // petite lanterne dorée tenue à droite
        R(44, 42, 6, 8, 1.8, '#ffe268', 1.5) +
        R(43, 40, 8, 2.4, 1, '#4a3a2e', 1.2),

    // 6. Épouvantail : chapeau de paille, chemise à carreaux, salopette, brins de paille et petit corbeau
    scarecrow: () =>
        SHADOW(32, 58, 15, 2.8) +
        // poteau en croix
        R(30, 18, 4, 40, 1.2, '#7c5028', 1.9) +
        R(10, 31, 44, 4, 1.4, '#7c5028', 1.9) +
        // brins de paille dépassant des manches
        L('M10 31 L5 28 M10 33 L4 34 M10 35 L6 38 M54 31 L59 28 M54 33 L60 34 M54 35 L58 38', 1.5, '#e8be4a') +
        // chemise à carreaux rouge + salopette en jean
        P('M14 29 L50 29 L48 37 L42 37 L43 50 L21 50 L22 37 L16 37Z', '#d44834', 2) +
        L('M18 33 L46 33 M24 29 L24 44 M40 29 L40 44', 1, '#f4d278') +
        P('M23 36 L41 36 L42 50 L22 50Z', '#4472b2', 1.8) +
        R(29, 41, 6, 5, 1, '#f2c848', 1.2) +
        // tête en toile de jute souriante
        C(32, 23, 7.6, '#e2be84', 2) +
        L('M28 21 L30 23 M30 21 L28 23 M34 21 L36 23 M36 21 L34 23 M29 26 Q32 28.5 35 26', 1.2, O) +
        // grand chapeau de paille cabossé à ruban vert
        E(32, 17, 15, 3.6, '#eac458', -6, 1.9) +
        P('M23 17 Q24 6 33 6 Q40 6 41 17Z', '#eac458', 1.9) +
        L('M23.5 14 Q32 16 40.5 14', 2, '#4c9436') +
        // petit corbeau perché sur le bras droit
        E(49, 26, 4.2, 3, '#2d2b34', -12, 1.5) +
        C(46.5, 24, 2.2, '#2d2b34', 1.4) +
        P('M44.5 24 L42 25 L44.5 26Z', '#f4a828', 1),

    // 7. Barrière blanche : clôture de jardin en bois crème biseauté garnie de rosiers grimpants
    whitefence: () =>
        SHADOW(32, 57, 24, 2.8) +
        // traverses horizontales
        R(7, 29, 50, 4.6, 1.2, '#e6e0d4', 1.8) +
        R(7, 43, 50, 4.6, 1.2, '#e6e0d4', 1.8) +
        // 4 piquets blancs taillés en pointe
        [12, 25.3, 38.6, 52]
            .map(
                x =>
                    P(`M${x - 4} 56 L${x - 4} 22 L${x} 14 L${x + 4} 22 L${x + 4} 56Z`, '#fffdf8', 2) +
                    F(`M${x + 1} 17 L${x + 3.6} 22 L${x + 3.6} 55.5 L${x + 1} 55.5Z`, '#dfd8cc', 0.65),
            )
            .join('') +
        // rosier grimpant fleuri rose et feuilles vertes
        leaf(15, 48, 11, -130, '#4ca23c', 0.45) +
        leaf(49, 48, 11, -50, '#4ca23c', 0.45) +
        leaf(24, 34, 10, -40, '#62b84a', 0.45) +
        miniFlower(18, 32, '#f47896', '#ffd844', 2.8) +
        miniFlower(46, 36, '#f698b0', '#ffd844', 2.6) +
        miniFlower(32, 46, '#f47896', '#ffd844', 2.4),

    // 8. Lanterne : réverbère de village en fer forgé à volutes, verre ambré lumineux et lierre
    lantern: () =>
        SHADOW(32, 59, 14, 2.8) +
        // poteau en fonte noire avec socle cannelé
        P('M21 58 L23 48 L31 48 L33 58Z', '#3c4048', 2) +
        R(25, 14, 4.5, 36, 1.4, '#444852', 2) +
        // potence à volute en fer forgé
        L('M27 16 Q27 9 36 9 L44 9 L44 16', 2.8, '#3a3e48') +
        L('M29 22 Q36 22 36 14', 1.6, '#3a3e48') +
        // halo lumineux doré + lanterne vitrée
        FC(44, 24, 12, '#ffe066', 0.28) +
        P('M38 18 L50 18 L48 31 L40 31Z', '#ffe478', 2) +
        F('M41 21 L47 21 L46 29 L42 29Z', '#fff8c8', 0.85) +
        P('M36 18 L44 12 L52 18Z', '#3c4048', 1.9) +
        R(39, 31, 10, 2.8, 1, '#3c4048', 1.6) +
        // brin de lierre grimpant
        leaf(26, 42, 9, -140, '#4ca23c', 0.44) +
        leaf(29, 35, 9, -35, '#62b84a', 0.44),

    // 9. Statue dorée : coq d'or sculpté sur piédestal en marbre et couronne de laurier
    statue: () =>
        SHADOW(32, 59, 19, 3) +
        plinth(46, 36) +
        // plaque dorée sur le socle
        R(25, 51, 14, 4.5, 1, '#f4c438', 1.3) +
        // coq / oiseau de ferme sculpté en or massif
        P('M17 34 C13 26 16 17 23 20 C20 26 22 30 24 34Z', '#e4a620', 1.8) +
        E(32, 34, 11.5, 8.5, '#f6c838', -8, 2) +
        F('M23 36 C28 42 38 42 42 36 C37 40 28 40 23 36Z', '#c88814', 0.55) +
        C(40, 24, 6.2, '#fad652', 2) +
        P('M37 18 Q39 12 42 16 Q44 13 45 18Z', '#e49818', 1.5) +
        P('M46 23 L51 25 L46 27Z', '#e89e18', 1.4) +
        L('M30 42 L30 46 M35 42 L35 46', 2, '#b87810') +
        HL(30, 31, 4.2, 1.8, -20, 0.6) +
        FC(41.5, 23, 1.1, '#7a4808'),

    // 10. Vache dorée : véritable statue de vache en or massif sur piédestal de marbre et velours
    goldCow: () =>
        SHADOW(32, 59, 22, 3) +
        plinth(47, 42) +
        // tapis de velours cramoisi sur le socle
        R(15, 45, 34, 3.5, 1.2, '#b82832', 1.4) +
        // corps de vache sculpté en or massif lustré
        R(20, 36, 4.2, 10, 1.4, '#d89a1c', 1.7) +
        R(39, 36, 4.2, 10, 1.4, '#d89a1c', 1.7) +
        E(31, 31, 14.5, 10, '#f6c838', 0, 2.1) +
        F('M19 34 C25 40 38 40 44 33 C40 39 24 40 19 34Z', '#c48614', 0.52) +
        // taches en or brun patiné
        FE(27, 28, 4, 2.6, '#d89818', 0.75, -15) +
        FE(36, 33, 3.5, 2.4, '#d89818', 0.75, 12) +
        // tête dorée + cornes
        P('M42 20 Q45 13 48 16 M50 20 Q53 13 55 17', '#fae074', 2) +
        E(47, 25, 6.8, 5.6, '#fad652', 10, 2) +
        E(51, 28, 3.6, 2.6, '#ffe488', 10, 1.4) +
        HL(28, 25, 5, 2, -16, 0.65) +
        FC(46.5, 24, 1.1, '#7a4808'),

    // 11. Paratonnerre : flèche de cuivre ouvragée à sphère isolante, socle de toit et éclairs d'or
    lightningRod: () =>
        SHADOW(32, 59, 17, 2.8) +
        // faîtage de toit en ardoise/tuile
        P('M14 57 L32 45 L50 57Z', '#a8503a', 2) +
        R(28, 43, 8, 5, 1.2, '#78726a', 1.8) +
        // flèche en cuivre et boule de verre bleuté
        P('M30 44 L31.2 10 L32.8 10 L34 44Z', '#c8723a', 1.8) +
        C(32, 26, 4.6, '#74ccf0', 1.8) +
        HL(30.5, 24.5, 1.4, 1.2, -20, 0.7) +
        P('M32 6 L35 12 L29 12Z', '#f4c838', 1.5) +
        // éclairs électriques dorés crépitants
        P('M46 11 L39 20 L44 20 L38 30 L49 18 L44 18Z', '#ffe044', 1.6) +
        L('M19 16 L24 19 M17 24 L23 23', 1.8, '#ffe044'),

    // 12. Ancre marine : ancre en fonte patinée enlacée d'un épais cordage marin doré
    anchorDeco: () =>
        SHADOW(32, 58, 19, 2.8) +
        // cordage marin enroulé derrière et autour
        L('M18 52 Q12 44 20 36 Q32 28 42 36 Q50 44 46 53', 4.6, '#3a2618') +
        L('M18 52 Q12 44 20 36 Q32 28 42 36 Q50 44 46 53', 2.8, '#d4a65a') +
        // organeau + verge + jas de l'ancre
        C(32, 12, 5.2, 'none', 2.8) +
        R(29.5, 16, 5, 34, 1.5, '#5a6674', 2) +
        R(19, 21, 26, 4.5, 1.8, '#6c7886', 2) +
        // bras courbes et pointes en flèche
        P('M12 39 L19 36 L17 44 Q24 51 32 51 Q40 51 47 44 L45 36 L52 39 Q46 56 32 56 Q18 56 12 39Z', '#5a6674', 2) +
        L('M31 19 L31 48', 1.1, '#98a6b4'),

    // 13. Balançoire du verger : portique en bois fleuri de lierre, cordes tressées et siège en chêne
    orchardSwing: () =>
        SHADOW(32, 59, 24, 3) +
        // portique A en bois rond
        L('M11 57 L18 14 M53 57 L46 14', 4.4, '#3a2618') +
        L('M11 57 L18 14 M53 57 L46 14', 2.6, '#9e6838') +
        R(13, 12, 38, 4.8, 2, '#b27842', 2) +
        // cordes tressées et siège en bois
        L('M24 17 L24 44 M40 17 L40 44', 1.8, '#d4b06a') +
        R(20, 43, 24, 4.8, 1.8, '#c4823e', 2) +
        // guirlande de feuilles et fleurs roses sur la traverse
        leaf(18, 14, 9, 130, '#4ca23c', 0.42) +
        leaf(46, 14, 9, 50, '#4ca23c', 0.42) +
        leaf(32, 13, 9, -90, '#64bc4e', 0.42) +
        miniFlower(20, 14, '#f68ca8', '#ffd844', 2.2) +
        miniFlower(44, 14, '#f68ca8', '#ffd844', 2.2) +
        miniFlower(13, 53, '#fffaf0', '#f4c838', 1.8) +
        miniFlower(51, 53, '#ffd844', '#e08618', 1.8),

    // 14. Nichoir à chouette : cabane forestière au toit d'écorce avec chouette effraie curieuse
    owlBox: () =>
        SHADOW(32, 59, 15, 2.8) +
        R(29, 40, 6, 19, 1.4, '#784e2a', 2) +
        leaf(28, 53, 10, -145, '#469634', 0.44) +
        leaf(36, 53, 10, -35, '#5cb242', 0.44) +
        // cabane rustique en rondins
        P('M17 42 L17 20 L32 9 L47 20 L47 42Z', '#9e6a3a', 2.1) +
        F('M38 15 L46.5 21 L46.5 41.5 L38 41.5Z', '#744824', 0.55) +
        P('M11 22 L32 6 L53 22 L50 25 L32 12 L14 25Z', '#5a3a1e', 2.1) +
        // ouverture ronde + adorable chouette aux grands yeux dorés
        C(32, 29, 8.2, '#2d1c12', 1.9) +
        E(32, 31, 6.2, 5.5, '#d8b482', 0, 1.4) +
        C(29.2, 29.5, 2.5, '#ffd84c', 1.1) +
        C(34.8, 29.5, 2.5, '#ffd84c', 1.1) +
        FC(29.2, 29.5, 1.2, O) +
        FC(34.8, 29.5, 1.2, O) +
        P('M31 31.5 L33 31.5 L32 33.8Z', '#e89024', 0.8),

    // 15. Lanterne à lucioles : bocal en verre bleuté ficelé au col, brillant de lucioles dorées
    fireflyJar: () =>
        SHADOW(32, 58, 17, 2.8) +
        // bocal ventru en verre translucide
        P('M21 17 L43 17 L46 25 L46 50 Q46 56 32 56 Q18 56 18 50 L18 25Z', '#cbeaf8', 2.1) +
        F('M21 26 L43 26 L43 50 Q43 54 32 54 Q21 54 21 50Z', '#345878', 0.55) +
        // douce lueur dorée et lucioles lumineuses
        FC(32, 38, 11, '#ffe868', 0.35) +
        [
            [27, 32, 2.2],
            [37, 36, 2.5],
            [29, 44, 2],
            [38, 46, 1.8],
            [33, 29, 1.8],
        ]
            .map(([x, y, r]) => FC(x, y, r * 2.1, '#ffe868', 0.38) + FC(x, y, r, '#fff9b8'))
            .join('') +
        // couvercle cuivre + anse + ficelle
        R(20, 12, 24, 5.5, 2, '#c8843c', 1.9) +
        L('M22 18 L42 18', 2, '#d8b468') +
        L('M22 12 Q32 4 42 12', 1.8, '#5a5046') +
        HL(22.5, 34, 1.8, 9, 0, 0.58),

    // 16. Table du banquet : table nappée de lin blanc, chemin cramoisi, chandeliers, rôti et fruits
    banquetTable: () =>
        SHADOW(32, 58, 26, 3) +
        // pieds en bois + nappe blanche retombante + chemin de table rouge
        R(10, 44, 4, 13, 1, '#784c26', 1.8) +
        R(50, 44, 4, 13, 1, '#784c26', 1.8) +
        P('M6 34 L58 34 L56 48 Q44 51 32 48 Q20 51 8 48Z', '#fffaf0', 2) +
        P('M25 34 L39 34 L38 51 L32 48 L26 51Z', '#c82e36', 1.6) +
        // plats festifs : rôti doré, coupe de fruits, chandelier et calice
        E(32, 31, 9.5, 5.5, '#d47c2e', 0, 1.8) +
        HL(29, 29, 3, 1.3, -15, 0.45) +
        // chandelier doré à gauche
        R(14, 24, 3, 10, 1, '#f4c438', 1.4) +
        R(12, 32, 7, 2.5, 1, '#f4c438', 1.3) +
        P('M15.5 18 Q17.5 22 15.5 24 Q13.5 22 15.5 18Z', '#ffe044', 1.1) +
        // corbeille de raisins et pommes à droite
        C(46, 30, 3.2, '#e23a2c', 1.4) +
        C(51, 31, 2.8, '#7e42a8', 1.4) +
        C(48.5, 27, 2.8, '#f4b428', 1.4),

    // 17. Statue du taureau : taureau de bronze patiné puissant sur socle de pierre et plaque dorée
    bullStatue: () =>
        SHADOW(32, 59, 23, 3) +
        plinth(46, 44) +
        R(26, 51, 12, 4.2, 1, '#f4c438', 1.2) +
        // taureau de bronze musculeux campé sur ses 4 sabots
        R(18, 36, 4.5, 11, 1.4, '#8a6234', 1.8) +
        R(39, 36, 4.5, 11, 1.4, '#8a6234', 1.8) +
        P('M15 33 C15 22 28 19 39 22 C46 24 49 32 45 38 C39 42 20 42 15 33Z', '#a4763e', 2.1) +
        F('M18 35 C25 41 39 41 44 35 C41 39 25 40 18 35Z', '#6e4c24', 0.55) +
        // tête puissante baissée et grandes cornes courbes
        C(46, 27, 6.4, '#b48448', 2) +
        P('M43 22 Q46 13 52 15 M49 23 Q54 15 58 18', '#e6c478', 2.2) +
        C(50, 30, 2, '#f4c838', 1.2) +
        HL(27, 25, 5.5, 2, -16, 0.45),

    // 18. Hamac des îles : toile rayée corail et crème suspendue entre deux cocotiers courbes
    hammock: () =>
        SHADOW(32, 59, 25, 3) +
        // deux troncs de cocotiers arqués
        P('M12 58 Q15 38 11 19 L15 19 Q19 38 17 58Z', '#a4743c', 1.9) +
        P('M52 58 Q49 38 53 19 L49 19 Q45 38 47 58Z', '#a4743c', 1.9) +
        // palmes en haut
        leaf(13, 19, 13, -155, '#4ca23c', 0.24) +
        leaf(13, 19, 13, -45, '#64bc4e', 0.24) +
        leaf(51, 19, 13, -135, '#64bc4e', 0.24) +
        leaf(51, 19, 13, -25, '#4ca23c', 0.24) +
        // cordes + hamac rayé corail-crème
        L('M15 34 L21 38 M49 34 L43 38', 1.6, '#d8b874') +
        P('M17 36 Q32 49 47 36 Q45 48 32 50 Q19 48 17 36Z', '#f4725a', 2) +
        L('M24 41 L24 48 M32 43 L32 50 M40 41 L40 48', 2.4, '#fff6e4') +
        E(24, 39, 4, 2.4, '#fff8ec', 16, 1.3),

    // 19. Locomotive miniature : maquette de locomotive vapeur rouge et laiton sur rail en bois
    miniLoco: () =>
        SHADOW(32, 58, 24, 3) +
        R(7, 52, 50, 5, 1.5, '#8a5c32', 1.9) +
        // cabine bleue et toit galbé
        R(36, 22, 16, 22, 2, '#3a6eb5', 2) +
        P('M33 22 Q44 16 55 22 L53 25 L35 25Z', '#2d3a4e', 1.8) +
        R(40, 27, 8, 7, 1.4, '#b8e4fc', 1.6) +
        // chaudière rouge cerclée de laiton + cheminée + vapeur
        FC(18, 12, 4, '#fff', 0.9) +
        FC(23, 10, 3.2, '#f0f4f8', 0.85) +
        P('M15 16 L23 16 L21 29 L17 29Z', '#3a3430', 1.8) +
        R(14, 27, 23, 16, 3, '#dc3c2e', 2) +
        L('M21 28 L21 42 M29 28 L29 42', 1.8, '#f4c438') +
        C(14, 35, 3, '#ffe252', 1.4) +
        // châssis et 3 roues reliées par une bielle
        R(12, 42, 41, 4.5, 1.4, '#3e3834', 1.8) +
        C(19, 48, 5, '#c83428', 2) +
        C(32, 48, 5, '#c83428', 2) +
        C(45, 48, 5.4, '#c83428', 2) +
        L('M19 48 L45 48', 1.8, '#dce2e8'),

    // 20. Tour du château : donjon médiéval en pierre claire, créneaux, porte en chêne et oriflamme bleu
    castleTower: () =>
        SHADOW(32, 59, 20, 3) +
        // oriflamme royal flottant au sommet
        L('M32 16 L32 5', 2, '#6b4728') +
        P('M32 6 L47 9 L32 13Z', '#366cb8', 1.6) +
        // corps de la tour en pierre taillée
        P('M18 57 L20 22 L44 22 L46 57Z', '#d6cfc2', 2.1) +
        F('M36 22 L43.5 22 L45.5 56.5 L37 56.5Z', '#aba294', 0.6) +
        // créneaux crénelés en haut
        P('M16 24 L16 14 L23 14 L23 19 L28.5 19 L28.5 14 L35.5 14 L35.5 19 L41 19 L41 14 L48 14 L48 24Z', '#e4ded2', 2) +
        // archère et porte cintrée en chêne
        P('M29 35 L29 29 A3 3 0 0 1 35 29 L35 35Z', '#4c6e9c', 1.6) +
        P('M26 57 L26 46 A6 6 0 0 1 38 46 L38 57Z', '#8a562a', 2) +
        L('M32 41 L32 57 M22 39 L26 39 M38 33 L42 33', 1.1, '#7e766a'),

    // 21. Phare miniature : tour rayée rouge et blanc sur rochers marins avec faisceau doré
    miniLighthouse: () =>
        SHADOW(32, 59, 22, 3) +
        // rochers côtiers et écume
        P('M10 57 Q18 46 32 49 Q46 46 54 57Z', '#7c8692', 2) +
        L('M12 57 Q22 54 32 57 Q42 54 52 57', 2.2, '#68bce8') +
        // faisceau lumineux doré
        F('M37 16 L60 10 L60 26 L37 22Z', '#ffe868', 0.48) +
        // tour tronconique blanche à bandes rouges
        P('M23 50 L26 22 L38 22 L41 50Z', '#fffdf8', 2.1) +
        P('M24.2 40 L39.8 40 L40.4 46 L23.6 46Z', '#dc382e', 1.4) +
        P('M25.4 27 L38.6 27 L39.1 33 L24.9 33Z', '#dc382e', 1.4) +
        // galerie, lanterne vitrée et coupole rouge
        R(22, 20, 20, 3.2, 1.2, '#3a424e', 1.6) +
        R(26, 13, 12, 7.5, 1.2, '#ffe474', 1.8) +
        P('M24 13 Q32 5 40 13Z', '#dc382e', 1.9),

    // 22. Chalet miniature : chalet alpin en mélèze, toit enneigé, fenêtres chaudes et balcon fleuri
    miniChalet: () =>
        SHADOW(32, 59, 23, 3) +
        // cheminée de pierre et petite fumée
        R(42, 11, 6, 12, 1.2, '#9a9288', 1.8) +
        FC(46, 7.5, 2.8, '#eef4f8', 0.85) +
        // murs en bois chaud de mélèze
        R(15, 30, 34, 27, 2, '#c88c4e', 2.1) +
        L('M16 37 L48 37 M16 44 L48 44 M16 51 L48 51', 1, 'rgba(90,52,20,.35)') +
        // grand toit alpin enneigé débordant
        P('M7 33 L32 12 L57 33 L53 36 L32 18 L11 36Z', '#784828', 2.1) +
        P('M10 31 L32 13 L54 31 Q46 33 41 29 Q32 33 23 29 Q17 33 10 31Z', '#f6fafd', 1.6) +
        // porte + deux fenêtres chaleureusement éclairées + jardinière
        R(28, 43, 8, 14, 1.5, '#7c4a24', 1.8) +
        R(18, 36, 7, 7, 1.4, '#ffe078', 1.7) +
        R(39, 36, 7, 7, 1.4, '#ffe078', 1.7) +
        R(17, 43, 9, 2.5, 1, '#e24a62', 1.2) +
        R(38, 43, 9, 2.5, 1, '#e24a62', 1.2),

    // 23. Fontaine parfumée : fontaine provençale en marbre à deux vasques et eau lavande scintillante
    perfumeFountain: () =>
        SHADOW(32, 59, 22, 3) +
        // bassin inférieur en pierre sculptée
        P('M11 45 L53 45 L49 57 L15 57Z', '#d6d0c6', 2.1) +
        E(32, 45, 21, 4.8, '#7ad4f2', 0, 1.9) +
        // colonne centrale et vasque haute
        R(28.5, 25, 7, 21, 1.5, '#e2dcd2', 1.9) +
        P('M19 29 Q32 36 45 29 L43 26 L21 26Z', '#d6d0c6', 1.9) +
        E(32, 26, 13, 3.2, '#8ae0fa', 0, 1.6) +
        // jets d'eau gracieux qui retombent + pétales roses
        L('M32 25 Q26 14 21 26 M32 25 Q38 14 43 26 M21 28 Q16 36 18 45 M43 28 Q48 36 46 45', 2, '#9ce8ff') +
        FC(32, 13, 2.5, '#c8f2ff', 0.9) +
        FC(24, 45, 1.6, '#f68ca8') +
        FC(39, 46, 1.6, '#c48cf0'),

    // 1.215 : le grand flacon du Salon : flacon géant à poire sur son socle de marbre, liqueur violette et bouchon taillé
    grandFlacon: () =>
        SHADOW(32, 60, 22, 3) +
        // socle de marbre à deux marches, plaque dorée
        R(11, 53, 42, 6.5, 1.6, '#d6d0c6', 2.1) +
        R(16, 46, 32, 7.5, 1.4, '#efeae0', 2) +
        R(26, 48, 12, 3.6, 0.8, '#f0b93a', 1.3) +
        // tuyau et poire de velours, avec son gland
        L('M36 17 Q47 13 51 20', 4.4) +
        L('M36 17 Q47 13 51 20', 2, '#f0b93a') +
        L('M53 31 L54 39', 4) +
        L('M53 31 L54 39', 1.8, '#f0b93a') +
        E(52.5, 25.5, 5.6, 7, '#d6457e', -12, 2) +
        HL(50.4, 22.4, 1.8, 2.6, -12, 0.55) +
        // flacon de verre à épaules rondes
        P('M25 20 Q12 23 12 34 Q12 46 20 46 L44 46 Q50 46 48 34 Q46 23 38 20Z', '#e9dcfb', 2.4) +
        F('M14 33 Q22 30 31 33 Q40 36 47 32 Q49 44.5 43.5 44.7 L20.5 44.7 Q13.5 44.5 14 33Z', '#9a6fd8') +
        F('M40 34.6 Q44 34.5 47 32 Q49 44.5 43.5 44.7 L35 44.7 Q41 42 40 34.600Z', '#6f46ad', 0.55) +
        P('M25 20 Q12 23 12 34 Q12 46 20 46 L44 46 Q50 46 48 34 Q46 23 38 20Z', 'none', 2.4) +
        // médaillon à la fleur
        C(30.5, 36, 6, '#fff3cf', 1.7) +
        [0, 72, 144, 216, 288].map(d => FC(30.5 + 2.6 * Math.sin((d * Math.PI) / 180), 36 - 2.6 * Math.cos((d * Math.PI) / 180), 1.7, '#d6457e')).join('') +
        FC(30.5, 36, 1.4, '#f0b93a') +
        // col doré et bouchon de cristal
        R(25, 15, 13, 6, 1.4, '#f0b93a', 2) +
        P('M31.5 2.5 L38 8 L35.5 14.5 L27.5 14.5 L25 8Z', '#bfe6f7', 2) +
        F('M31.5 4 L36.5 8.2 L34.5 13.5 L31.5 13.500Z', '#7fc3e2', 0.7) +
        HL(17.5, 27.5, 1.7, 4, 25, 0.7),

    // 24. Poisson trophée : belle truite argentée-émeraude bondissante montée sur écusson en acajou
    fishTrophy: () =>
        SHADOW(32, 57, 24, 3) +
        // écusson en acajou verni à bordure moulurée
        P('M9 17 Q32 12 55 17 L55 48 Q32 54 9 48Z', '#8a4c28', 2.2) +
        P('M13 20 Q32 16 51 20 L51 45 Q32 50 13 45Z', '#a86236', 1.5) +
        // poisson trophée irisé
        P('M42 32 L52 24 Q49 32 52 40 L42 34Z', '#58967c', 1.7) +
        P('M14 33 C17 23 31 21 43 27 C47 30 47 36 43 39 C31 44 17 42 14 33Z', '#64a894', 2) +
        F('M17 35 C25 41 36 41 43 37 C37 42 24 42 17 35Z', '#e4f4ee', 0.9) +
        F('M21 32 Q32 29 42 32 Q32 36 21 34Z', '#f490a4', 0.65) +
        C(21, 30.5, 2.3, '#fff', 1.2) +
        FC(21.4, 30.5, 1.2, O) +
        // plaque de laiton gravée
        R(22, 43.5, 20, 4.5, 1.2, '#f4c842', 1.4),

    // 25. Wagonnet de la mine : benne rivetée débordant de pépites d'or et cristaux sur rails
    minecart: () =>
        SHADOW(32, 59, 23, 2.8) +
        L('M7 57 L57 57', 2.4, '#6a7078') +
        // cargaison de minerais, pépites d'or et cristaux d'améthyste/saphir
        P('M16 32 L21 19 L27 32Z', '#78ccf8', 1.7) +
        P('M35 32 L41 17 L47 32Z', '#b478e8', 1.7) +
        C(31, 27, 6.2, '#f6c838', 1.8) +
        C(24, 30, 4.8, '#8a8278', 1.6) +
        C(40, 30, 5, '#f4b428', 1.6) +
        // benne de mineur rouge brique renforcée de bandes de fer
        P('M11 31 L53 31 L47 49 L17 49Z', '#c83e32', 2.1) +
        F('M17 42 L47 42 L47 48.5 L17 48.5Z', '#8e241c', 0.52) +
        R(9, 29, 46, 4.2, 1.4, '#5a606a', 1.8) +
        L('M24 33 L25 48 M40 33 L39 48', 2.2, '#5a606a') +
        // deux roues en acier
        C(22, 52, 5.2, '#4c525c', 2) +
        C(42, 52, 5.2, '#4c525c', 2) +
        FC(22, 52, 2, '#bcc4ce') +
        FC(42, 52, 2, '#bcc4ce'),

    // 26. Ruche dorée : ruche royale en or ciselé couronnée d'or avec abeilles scintillantes
    goldenHive: () =>
        SHADOW(32, 59, 21, 3) +
        plinth(47, 40) +
        P('M16 47 C14 35 19 17 32 16 C45 17 50 35 48 47Z', '#f6c838', 2.1) +
        F('M36 18 C45 22 49 36 47 46.5 L34 46.5 C39 37 40 26 36 18Z', '#c88c14', 0.55) +
        L('M18 26 Q32 29 46 26 M16 34 Q32 37 48 34 M16 42 Q32 45 48 42', 1.8, '#b27610') +
        P('M27 47 L27 40 A5 5 0 0 1 37 40 L37 47Z', '#4c2c12', 1.8) +
        // petite couronne au sommet
        P('M25 17 L27 9 L30.5 13 L32 8 L33.5 13 L37 9 L39 17Z', '#ffe468', 1.6) +
        HL(24, 24, 3.8, 1.8, -22, 0.65) +
        FC(12, 24, 2.2, '#ffe868') +
        FC(52, 28, 2.2, '#ffe868'),

    // 27. Mare aux canards : bassin turquoise bordé de galets, roseaux, nénuphar rose et canard colvert
    duckPond: () =>
        SHADOW(32, 56, 26, 3) +
        // roseaux à gauche
        L('M11 45 L10 22 M16 44 L17 25', 2, '#4a8e34') +
        R(8.2, 18, 3.6, 8, 1.8, '#7c4824', 1.4) +
        R(15.2, 21, 3.6, 7.5, 1.8, '#7c4824', 1.4) +
        // bassin bleu-turquoise bordé de pierres
        E(32, 46, 25, 11.5, '#58bce8', 0, 2.1) +
        E(32, 45, 21, 8.5, '#86daf8', 0, 0) +
        // nénuphar vert + fleur rose
        P('M44 48 A6.5 3.6 0 1 1 51 45 L46 47Z', '#4ca23c', 1.5) +
        miniFlower(46, 44, '#f89cb8', '#ffe044', 2) +
        // petit canard colvert flottant
        E(29, 43, 8, 4.6, '#b8a28c', 0, 1.8) +
        C(35, 37, 4.2, '#2d7a46', 1.7) +
        P('M39 36.5 L44 38 L39 39.5Z', '#f4b428', 1.3) +
        FC(36, 36.2, 0.9, O) +
        // galets gris au bord
        E(13, 52, 4.5, 2.8, '#a49e94', -10, 1.5) +
        E(51, 52, 4.2, 2.5, '#928c82', 12, 1.5),

    // 28. Moulin miniature : moulin en pierre et toit rouge aux 4 ailes en bois entoilées
    miniMill: () =>
        SHADOW(32, 59, 19, 3) +
        // tour du moulin en pierre crème
        P('M21 57 L24 25 L40 25 L43 57Z', '#ebe0cc', 2.1) +
        F('M35 26 L39.5 26 L42.5 56.5 L36 56.5Z', '#c8b89c', 0.6) +
        P('M22 26 Q32 14 42 26Z', '#cc4834', 2) +
        P('M28 57 L28 47 A4 4 0 0 1 36 47 L36 57Z', '#8a562a', 1.8) +
        // 4 grandes ailes entoilées en croix diagonale
        `<g transform="translate(32 25) rotate(35)">` +
        R(-2.2, -23, 4.4, 46, 1, '#9e6836', 1.6) +
        R(-23, -2.2, 46, 4.4, 1, '#9e6836', 1.6) +
        R(2, -21, 5.5, 16, 1, '#fff6e2', 1.4) +
        R(-7.5, 5, 5.5, 16, 1, '#fff6e2', 1.4) +
        R(5, 2, 16, 5.5, 1, '#fff6e2', 1.4) +
        R(-21, -7.5, 16, 5.5, 1, '#fff6e2', 1.4) +
        C(0, 0, 3.2, '#784824', 1.6) +
        `</g>`,

    // 29. Arche fleurie : tonnelle en fer forgé couverte de feuillage dense et roses pastel
    flowerArch: () =>
        SHADOW(32, 59, 24, 3) +
        // structure en arche
        L('M12 58 L12 28 A20 20 0 0 1 52 28 L52 58', 5.2, '#3a2618') +
        L('M12 58 L12 28 A20 20 0 0 1 52 28 L52 58', 3, '#58626c') +
        // feuillage touffu enveloppant l'arche
        [
            [12, 44],
            [12, 32],
            [16, 20],
            [24, 12],
            [32, 10],
            [40, 12],
            [48, 20],
            [52, 32],
            [52, 44],
        ]
            .map(([x, y], k) => C(x, y, 5.2, k % 2 ? '#4ca23c' : '#64bc4e', 1.7))
            .join('') +
        // fleurs pastel abondantes
        miniFlower(13, 35, '#f68ca8', '#ffd844', 2.4) +
        miniFlower(18, 19, '#fffaf0', '#f4c838', 2.5) +
        miniFlower(32, 10, '#f47290', '#ffd844', 2.8) +
        miniFlower(46, 19, '#ffd274', '#e08618', 2.5) +
        miniFlower(51, 35, '#f68ca8', '#ffd844', 2.4),

    // 30. Banc de chêne : banc de parc en lattes de chêne chaud, accoudoirs en fonte et pâquerettes
    oakBench: () =>
        SHADOW(32, 58, 25, 3) +
        // pieds et accoudoirs en fonte sombre
        L('M12 57 L12 31 Q12 28 16 28 M52 57 L52 31 Q52 28 48 28', 3.4, '#3c4048') +
        // dossier en 3 lattes de chêne
        R(10, 22, 44, 5.5, 1.5, '#ba7c3c', 1.9) +
        R(10, 29, 44, 5.5, 1.5, '#c88c4a', 1.9) +
        // assise galbée en perspective
        P('M8 42 L12 36 L52 36 L56 42 L56 46 L8 46Z', '#d69c58', 2) +
        F('M9 42 L55 42 L55 45.5 L9 45.5Z', '#9a622a', 0.6) +
        L('M18 46 L18 57 M46 46 L46 57', 3, '#3c4048') +
        miniFlower(14, 55, '#fffaf0', '#f4c838', 1.8) +
        miniFlower(50, 55, '#fffaf0', '#f4c838', 1.8),

    // 31. Citrouille-lanterne : belle citrouille côtelée illuminée de l'intérieur d'une flamme chaude
    jackLantern: () =>
        SHADOW(32, 58, 22, 3) +
        // tige tordue verte
        P('M29 22 Q30 12 35 10 Q38 12 35 22Z', '#5a842c', 1.8) +
        // corps côtelé orange lumineux
        P('M32 22 C46 18 57 28 55 42 C53 54 43 58 32 56 C21 58 11 54 9 42 C7 28 18 18 32 22Z', '#f2821e', 2.2) +
        F('M38 22 C49 23 55 33 54 42 C52 52 43 56 34 55 C42 49 44 34 38 22Z', '#c85210', 0.45) +
        L('M21 23 Q15 39 20 55 M43 23 Q49 39 44 55', 1.5, '#9e3e0c') +
        // yeux et grand sourire lumineux rayonnants
        P('M19 36 L24 28 L28 36Z', '#fff068', 1.8) +
        P('M36 36 L40 28 L45 36Z', '#fff068', 1.8) +
        P('M18 43 Q25 49 32 47 Q39 49 46 43 Q42 52 36 50 L32 53 L28 50 Q22 52 18 43Z', '#ffe248', 1.8) +
        HL(17, 31, 2.8, 5.5, 16, 0.35),

    // 32. Sapin de Noël : sapin festif multi-étages en pot rouge, guirlande d'or, boules et étoile
    xmasTree: () =>
        SHADOW(32, 59, 17, 2.8) +
        // pot rouge festif
        P('M24 51 L40 51 L38 58 L26 58Z', '#cc322c', 1.9) +
        R(22, 48, 20, 3.5, 1.2, '#e4423a', 1.7) +
        // 3 étages de branches vert sapin ombrés
        P('M11 49 Q20 38 32 32 Q44 38 53 49 Q32 53 11 49Z', '#2d7a3c', 2) +
        P('M15 39 Q23 28 32 22 Q41 28 49 39 Q32 42 15 39Z', '#389046', 2) +
        P('M20 28 Q26 19 32 13 Q38 19 44 28 Q32 31 20 28Z', '#44a450', 2) +
        // guirlandes dorées
        L('M22 25 Q32 29 42 25 M17 36 Q32 41 47 36 M14 46 Q32 51 50 46', 1.8, '#f6cf42') +
        // boules colorées brillantes
        C(25, 44, 2.5, '#e83842', 1.2) +
        C(39, 45, 2.5, '#4ca8f0', 1.2) +
        C(32, 35, 2.5, '#e83842', 1.2) +
        C(23, 33, 2.2, '#ffd844', 1.1) +
        C(41, 34, 2.2, '#f478a4', 1.1) +
        C(32, 23, 2.2, '#4ca8f0', 1.1) +
        // étoile dorée au sommet
        P('M32 4 L34.2 9.5 L40 10 L35.5 13.5 L37 19 L32 15.8 L27 19 L28.5 13.5 L24 10 L29.8 9.5Z', '#ffe048', 1.5),

    // 33. Lapin de Pâques : lapin crème blotti dans l'herbe printanière à côté d'un œuf peint pastel
    easterBunny: () =>
        SHADOW(32, 58, 22, 3) +
        // herbe fraîche au sol
        leaf(14, 56, 12, -135, '#52a63c', 0.25) +
        leaf(50, 56, 12, -45, '#52a63c', 0.25) +
        // oreilles dressées doublées de rose
        E(21, 18, 4.4, 11.5, '#fff8f0', -10, 2) +
        E(21, 19, 2.1, 7.5, '#f6a8be', -10, 0) +
        E(33, 18, 4.4, 11.5, '#fff8f0', 12, 2) +
        E(33, 19, 2.1, 7.5, '#f6a8be', 12, 0) +
        // corps + tête moelleuse du lapin
        E(27, 46, 12.5, 10, '#fff8f0', 0, 2.1) +
        C(27, 33, 10.5, '#fffdf8', 2.1) +
        FC(23.5, 32, 1.5, O) +
        FC(30.5, 32, 1.5, O) +
        FC(23, 31.4, 0.5, '#fff') +
        FC(30, 31.4, 0.5, '#fff') +
        FE(27, 35, 1.8, 1.2, '#f28ca4') +
        FE(21, 35.5, 2.2, 1.3, '#f6a8be', 0.55) +
        FE(33, 35.5, 2.2, 1.3, '#f6a8be', 0.55) +
        // grand œuf de Pâques peint pastel à rayures et pois
        E(47, 45, 9, 11.5, '#86d2f8', 10, 2) +
        L('M39 45 Q47 42 55 46 M40 50 Q47 48 54 51', 2, '#f68ca8') +
        FC(46, 39, 1.4, '#ffe252') +
        FC(50, 40, 1.4, '#ffe252'),

    // 34. Livre d'or : grand livre relié cuir et or ouvert sur parchemin enluminé et signet rouge
    goldenBook: () =>
        SHADOW(32, 58, 24, 3) +
        // couverture reliée dorée
        P('M6 48 L12 18 L32 22 L52 18 L58 48 L32 54Z', '#c88c1c', 2.1) +
        // pages de parchemin crème ouvertes en V souple
        P('M9 45 L14 19 Q23 17 32 22 Q41 17 50 19 L55 45 Q42 43 32 49 Q22 43 9 45Z', '#fffaf0', 2) +
        L('M32 22 L32 49', 1.8, '#b8a078') +
        // lettrine dorée et lignes calligraphiées
        R(16, 24, 6, 6, 1, '#f4c438', 1.3) +
        L('M24 26 L28 26 M16 34 L28 34 M16 39 L27 39 M36 25 L48 25 M36 30 L48 30 M36 35 L47 35 M36 40 L45 40', 1.2, '#9e8868') +
        // signet ruban écarlate pendant en bas
        P('M30 48 L35 48 L36 58 L32.5 55 L29 58Z', '#d83034', 1.4),

    // 35. Fanion de la saison d'Asie : harmonisé avec les 8 autres fanions ondoyants + éventail doré
    bannerAsie: () =>
        SHADOW(32, 60, 17, 3) +
        R(18, 53, 24, 6.5, 2, '#9c9488', 2) +
        R(22, 49, 16, 4.5, 1.5, '#b8b0a4', 1.8) +
        R(28, 8, 4.4, 42, 1.6, '#7a2824', 2) +
        C(30.2, 6.5, 3.6, '#f4c438', 1.8) +
        FC(29, 5.5, 1.1, '#fff8c8', 0.85) +
        P('M32.4 10 Q45 8 59 11 L53 23 L59 35 Q45 33 32.4 35Z', '#c83438', 2.2) +
        F('M33 27 Q44 26 54 31 L58 34 Q45 32 33 34Z', 'rgba(0,0,0,.18)') +
        L('M34.5 13 Q45 11.5 55.5 13.5 M34.5 32 Q45 30.5 55.5 32.5', 1.3, '#f6c848') +
        // soleil / fleur de sakura dorée
        P('M38 27 Q44 15 50 27 Q44 24 38 27Z', '#ffd852', 1.4) +
        L('M44 26 L44 17 M44 26 L40 20 M44 26 L48 20', 1, '#b8282c'),
});
