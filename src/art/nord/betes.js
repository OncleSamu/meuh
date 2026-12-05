// 1.52 : les bêtes du Grand Nord (le renne, le bœuf musqué, le lagopède) et leurs produits.
// Animaux : cadre 80 × 80, ombre vers y = 72, tournés vers la droite.
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, animals, items, BLD, KINDS } from '../kit.js';
import { scaffold, grey, greyD, subAny } from '../buildings.js';
import { leg, eye } from '../animals.js';
import { milkB } from '../items2.js';

const O = '#3a2618';

// ======================= le renne =======================
// pelage brun-gris, collerette crème, bois branchus ; horns 1 = bois tombés, 2 = grands bois, 3 = bois en lyre (1.121)
const RN = '#a58f78',
    RND = '#7c6850',
    RNL = '#ece3d2';
animals.reindeer = (o = {}) => {
    const body = RN,
        dark = RND;
    const h = o.horns || 0;
    const beam = (d, w = 3) => L(d, w + 1.6, O) + L(d, w, '#dcc9a0');
    const antlers =
        h === 1
            ? FC(59, 13, 1.6, '#c9b690') + FC(64, 12, 1.6, '#c9b690')
            : h === 3
              ? // en lyre : deux grands bras qui s'écartent puis se referment en pointe, quelques andouillers vers l'intérieur
                beam('M60 14 Q47 10 50 3 Q52 0 57 1') +
                beam('M64 12 Q77 7 74 1 Q72 -1 67 1') +
                beam('M51 6 Q55 5 57 8', 2) +
                beam('M74 4 Q70 4 68 7', 2)
              : beam(`M60 14 Q${h === 2 ? '50 10 51 2' : '53 10 54 4'}`) +
              beam(`M64 12 Q${h === 2 ? '72 8 70 1' : '70 8 69 3'}`) +
              beam(h === 2 ? 'M54 8 Q49 8 47 4 M52 5 Q57 5 58 2 M51 3 Q49 1 47 1' : 'M55 8 Q51 7 50 5', 2.2) +
              beam(h === 2 ? 'M70 6 Q75 6 77 2 M71 3 Q67 3 66 1 M70 1 Q73 0 74 -1' : 'M69 7 Q73 6 74 4', 2.2);
    return (
        SHADOW(38, 74, 26, 3) +
        // quatre longues pattes fines : les postérieures coudées au jarret
        leg('M23 47 Q18 58 21 70', dark) +
        leg('M30 49 L30 70', dark) +
        leg('M51 49 L51 70', dark) +
        leg('M58 47 Q60 58 58 70', dark) +
        L('M18 71 L24 71 M27 71 L33 71 M48 71 L54 71 M55 71 L61 71', 3, O) +
        // la queue : une petite touffe claire
        P('M13 33 Q8 34 9 39 Q13 40 15 36Z', RNL, 1.6) +
        // le corps long, le dos qui descend vers la croupe, le ventre qui remonte
        P('M14 36 Q16 30 28 31 L46 30 Q56 30 58 38 Q60 46 52 50 Q40 52 30 49 Q20 50 15 44Z', body) +
        F('M18 44 Q28 50 40 50 Q50 50 56 45 Q46 48 34 47 Q24 47 18 44Z', RNL, 0.8) +
        F('M18 34 Q30 30 44 32 Q32 33 18 34Z', dark, 0.45) +
        HL(30, 36, 7, 2, -6, 0.4) +
        // le long cou et la collerette crème
        P('M46 32 Q52 22 58 15 L67 19 Q64 30 60 42 Q54 46 48 40Z', body) +
        P('M50 36 Q57 30 61 24 Q65 34 62 43 Q56 48 50 43Z', RNL, 1.8) +
        antlers +
        P('M54 12 Q55 6 60 7 L63 11 Q63 14 61 16Z', body, 1.8) +
        E(57, 10.5, 1.6, 2.8, dark, -35, 1.3) +
        // la tête longue et fine, le museau sombre
        P('M59 12 Q60 8 66 9 Q73 11 77 17 Q79 21 76 23 Q71 24 67 21 Q60 19 59 12Z', body) +
        FE(75, 19.6, 3.2, 2.8, '#3a2e26', 0.95) +
        FC(76.4, 18.8, 0.8, '#c8a98c') +
        eye(65, 13.4) +
        HL(66, 10.8, 2.4, 0.9, -10, 0.45)
    );
};

// ======================= le bœuf musqué =======================
// brun presque noir, la jupe de longs poils qui tombe jusqu'aux sabots, la selle pâle, les cornes qui descendent puis se relèvent ;
// horns 1 = courtes, 2 = longues (elles descendent bas et remontent loin), 3 = en lyre (elles montent et s'ouvrent) : 1.121
const MX = '#4e3a2b',
    MXD = '#2e2118',
    MXL = '#d2bf93';
animals.muskox = (o = {}) => {
    const body = MX,
        dark = MXD;
    const h = o.horns || 0;
    const horn = d => L(d, 4.6, O) + L(d, 2.4, '#efe1bd');
    const horns =
        h === 1
            ? horn('M60 24 Q56 30 58 34') + horn('M70 24 Q74 30 72 34')
            : h === 2
              ? horn('M59 23 Q46 27 47 41 Q49 46 53 38') + horn('M71 23 Q78 26 77 39 Q76 44 73 37')
              : h === 3
                ? horn('M60 23 Q53 19 53 12 Q54 7 58 8') + horn('M70 23 Q77 19 77 12 Q76 7 72 8')
                : horn('M59 23 Q50 28 52 38 Q54 40 56 34') + horn('M71 23 Q80 28 78 38 Q76 40 74 34');
    const strands = (pts, c) => pts.map(([x, y, l]) => L(`M${x} ${y} Q${x - 1} ${y + l / 2} ${x + 0.6} ${y + l}`, 1.7, c)).join('');
    return (
        SHADOW(40, 74, 27, 3.6) +
        // les pattes courtes, claires aux sabots, cachées par la jupe
        leg('M24 60 L24 71', MXL) +
        leg('M34 60 L34 71', MXL) +
        leg('M50 60 L50 71', MXL) +
        leg('M58 60 L58 71', MXL) +
        L('M21 71 L27 71 M31 71 L37 71 M47 71 L53 71 M55 71 L61 71', 3, O) +
        P('M12 44 Q8 46 9 53 Q13 54 15 49Z', dark, 1.6) +
        // le corps trapu, la bosse du garrot, la selle pâle
        P('M12 46 Q10 32 24 31 L38 28 Q52 24 58 32 Q64 42 60 54 Q56 62 44 62 L22 62 Q12 60 12 46Z', body) +
        F('M36 28 Q46 25 54 29 Q50 36 40 36Z', MXL, 0.9) +
        // la jupe de longs poils
        P('M14 50 Q12 62 14 68 L20 66 L24 69 L30 66 L36 69 L42 66 L48 69 L54 66 L58 68 Q60 60 60 52 Q38 60 14 50Z', dark, 2) +
        strands(
            [
                [18, 54, 12],
                [24, 56, 12],
                [30, 57, 11],
                [36, 57, 12],
                [42, 57, 11],
                [48, 56, 12],
                [54, 54, 12],
            ],
            body,
        ) +
        HL(28, 37, 8, 2.4, -6, 0.2) +
        // la tête basse, le front massif, le museau clair
        horns +
        P('M54 28 Q52 40 56 52 Q64 54 68 48 Q76 44 76 36 Q75 26 66 22 Q58 21 54 28Z', body, 2.2) +
        P('M62 20 Q68 16 74 22 Q70 26 62 24Z', dark, 1.6) +
        FE(72, 42, 4.6, 4, MXL, 0.95) +
        FC(71, 42, 0.8, O) +
        FC(74, 42, 0.8, O) +
        eye(66, 34) +
        P('M55 30 Q50 32 51 38 Q55 36 57 33Z', dark, 1.4)
    );
};

// ======================= le lagopède =======================
// la perdrix des neiges : ronde, pattes emplumées, sourcil rouge ; robe blanche d'hiver ou brune d'été selon la vraie saison (o.summer force l'une ou l'autre)
animals.ptarmigan = (o = {}) => {
    const m = new Date().getMonth();
    const summer = o.summer !== undefined ? !!o.summer : m >= 3 && m <= 8;
    const b = summer ? '#a9824f' : '#fbfcfd',
        bd = summer ? '#7a5a34' : '#d6e0ea',
        bl = summer ? '#c7a674' : '#ffffff';
    return (
        SHADOW(38, 72, 20, 3) +
        // les pattes emplumées : de petites moufles
        E(32, 66, 4.6, 5.6, bl, 0, 1.8) +
        E(46, 66, 4.6, 5.6, bl, 0, 1.8) +
        L('M28 71 L27 74 M32 71 L32 74 M36 71 L37 74', 1.4) +
        L('M42 71 L41 74 M46 71 L46 74 M50 71 L51 74', 1.4) +
        // la queue courte, bordée de noir
        P('M15 42 Q8 38 7 46 Q10 54 20 54Z', '#2a2622', 1.8) +
        P('M16 41 Q10 40 10 45 Q12 50 19 51Z', bd, 0) +
        // le corps rond
        P('M14 46 Q14 28 36 28 Q58 28 58 46 Q58 64 36 64 Q14 64 14 46Z', b) +
        F('M18 54 Q36 66 56 52 Q50 60 36 62 Q22 62 18 54Z', bd, 0.7) +
        // l'aile repliée
        P('M20 42 Q34 34 46 40 Q42 54 28 54 Q20 52 20 42Z', bd, 1.8) +
        (summer
            ? [
                  [26, 46],
                  [34, 44],
                  [40, 48],
                  [30, 51],
              ]
                  .map(([x, y]) => FC(x, y, 1.2, '#6a4a28'))
                  .join('')
            : L('M26 46 Q34 42 42 46 M26 50 Q34 47 40 50', 1, 'rgba(120,150,180,.55)')) +
        HL(30, 36, 6, 2.2, -12, 0.55) +
        // la tête, le sourcil rouge, le bec noir
        P('M48 40 Q46 26 56 24 Q66 24 66 34 Q66 42 58 44 Q52 44 48 40Z', b) +
        FE(58, 25.4, 5, 2.6, '#d83a2c', 0.95) +
        P('M64 31 L72 34 L64 37Z', '#2a2622', 1.4) +
        eye(60, 32) +
        HL(55, 27, 3, 1.2, -10, 0.5)
    );
};

// ======================= les produits =======================
const eggLagopede = () =>
    SHADOW(32, 58, 14, 2.6) +
    P('M32 8 Q48 12 48 36 Q48 54 32 54 Q16 54 16 36 Q16 12 32 8Z', '#e6d6a8') +
    [
        [26, 22, 2.4],
        [38, 28, 2.8],
        [28, 36, 3],
        [40, 42, 2.2],
        [24, 46, 2],
        [34, 18, 1.6],
        [32, 48, 1.8],
    ]
        .map(([x, y, r]) => FC(x, y, r, '#8a5a30', 0.85))
        .join('') +
    F('M22 18 Q24 12 30 10 Q24 16 24 24Z', '#fff', 0.55);
const yarn3 = (c, d) =>
    SHADOW(30, 58, 22, 3) +
    C(30, 34, 22, c) +
    L('M12 24 Q30 34 48 22 M10 34 Q30 46 52 32 M14 46 Q30 52 46 46 M20 14 Q16 34 22 54 M34 12 Q42 34 36 56', 1.4, d) +
    L('M16 18 Q14 24 18 26 M44 40 Q48 44 44 48 M24 48 Q22 54 26 56', 1.2, d) +
    C(30, 34, 22, 'none') +
    L('M50 44 Q58 52 54 58 Q50 62 58 62', 1.8, d) +
    HL(20, 24, 4, 2, -30, 0.6);
// le bois de renne : un bois mué, deux andouillers et un empan
const antlerItem = () =>
    SHADOW(32, 58, 22, 3) +
    L('M14 52 Q12 30 24 18 Q30 12 40 10', 7.6, O) +
    L('M14 52 Q12 30 24 18 Q30 12 40 10', 5.2, '#dcc9a0') +
    L('M17 38 Q12 30 8 26', 6, O) +
    L('M17 38 Q12 30 8 26', 3.6, '#dcc9a0') +
    L('M24 22 Q32 22 36 28', 6, O) +
    L('M24 22 Q32 22 36 28', 3.6, '#dcc9a0') +
    L('M40 10 Q46 8 50 12 M40 10 Q44 4 50 4', 5.4, O) +
    L('M40 10 Q46 8 50 12 M40 10 Q44 4 50 4', 3.2, '#dcc9a0') +
    L('M14 52 Q15 36 22 24', 1.4, '#b89c6c') +
    E(14, 54, 6.4, 3.2, '#b89c6c', 0, 1.8) +
    HL(22, 22, 3, 1.2, -50, 0.6);
// la cardamome : des gousses vert pâle côtelées, quelques graines noires
const pod = (x, y, rot) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    P('M0 -15 Q9 -9 8 2 Q6 13 0 17 Q-6 13 -8 2 Q-9 -9 0 -15Z', '#a8c870', 2) +
    L('M0 -13 Q2 0 0 15 M-4 -10 Q-5 0 -3 11 M4 -10 Q5 0 3 11', 1, '#7a9a48') +
    HL(-3, -6, 2, 5, 10, 0.5) +
    `</g>`;
const cardamomItem = () =>
    SHADOW(32, 58, 22, 3) +
    pod(20, 40, -35) +
    pod(44, 40, 35) +
    pod(32, 32, 0) +
    FC(24, 54, 2, '#2a2622') +
    FC(30, 56, 1.8, '#2a2622') +
    FC(38, 55, 2, '#2a2622') +
    FC(44, 54, 1.6, '#2a2622');
Object.assign(items, {
    reindeerMilk: () => milkB('#8a7a68', '#f4efe4', 'reindeer', '#fffdf4', 'jug'),
    antler: antlerItem,
    cardamom: () => cardamomItem(),
    qiviut: () => yarn3('#6a5444', '#3e2e22'),
    ptarmiganEgg: eggLagopede,
});
export const NORD_BEASTS_ART = ['reindeer', 'muskox', 'ptarmigan'];

// ======================= le chapitre 24 : l'étable de rondins, le relais et le marché de glace =======================
const ICE = '#bfe6f7',
    ICED = '#7ab8d8',
    SNOWROOF = '#eff6fb';
// un traîneau de bois (pour le relais) : deux patins relevés, caisse bouleau & liseré rouge
const sledProp = (x, y, k = 1) =>
    `<g transform="translate(${x} ${y}) scale(${k})">` +
    L('M-12 8 Q-16 8 -16 4 M-12 8 L12 8 Q16 8 16 4', 2.8, '#3a2618') +
    P('M-11 -3 L11 -3 L9 6 L-9 6Z', '#ecc982', 1.6) +
    L('M-10 1 L10 1', 2, '#c8453a') +
    L('M-11 -3 L-17 -7 M11 -3 L17 -7', 1.6, '#5e3a1e') +
    `</g>`;
const iceBlock = (x, y, w, h) =>
    P(`M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h}Z`, ICE, 1.6) +
    F(`M${x + 1.5} ${y + 1.5} L${x + w * 0.48} ${y + 1.5} L${x + 1.5} ${y + h * 0.65}Z`, '#fff', 0.72) +
    L(`M${x + w * 0.62} ${y + 2} L${x + w * 0.42} ${y + h - 2}`, 0.9, ICED);

const NB_ALL = {
    // L'étable de rondins : grande étable boréale à double porte, bois de renne au pignon & botte de foin
    northStable(s) {
        const ruin = s === 0;
        const w = ruin ? grey : '#9a653a',
            wd = ruin ? greyD : '#6d4423';
        let o =
            SHADOW(50, 87, 44, 3.5) +
            // murs en rondins empilés pleine taille
            R(14, 48, 72, 38, 2, w) +
            [56, 64, 72, 80].map(y => L(`M12 ${y} L88 ${y}`, 1.3, wd)).join('') +
            // toit grange enneigé
            P('M8 50 L50 22 L92 50Z', ruin ? greyD : '#5e3a1e') +
            (ruin ? '' : P('M8 49 L50 21 L92 49 Q76 53 62 47 Q46 53 32 47 Q18 53 8 49Z', SNOWROOF, 1.8)) +
            // grande double porte de grange en X
            R(36, 56, 28, 30, 1.5, ruin ? '#5e5548' : '#7a4a24', 1.8) +
            L('M50 56 L50 86 M36 56 L50 86 M50 56 L36 86 M50 56 L64 86 M64 56 L50 86', 1.3, ruin ? greyD : '#4f2e15') +
            // deux petites fenêtres d'étable
            R(19, 58, 12, 11, 1.5, ruin ? '#5e5548' : '#ffe08a', 1.6) +
            R(69, 58, 12, 11, 1.5, ruin ? '#5e5548' : '#ffe08a', 1.6);
        if (!ruin) {
            o +=
                // bois de renne bien contrastés au pignon
                L('M44 43 Q37 36 39 29 M39 36 L34 34 M56 43 Q63 36 61 29 M61 36 L66 34', 3.4, '#5e3a1e') +
                L('M44 43 Q37 36 39 29 M39 36 L34 34 M56 43 Q63 36 61 29 M61 36 L66 34', 1.8, '#e8d4aa') +
                C(50, 43, 6.5, '#fff', 1.6) +
                subAny('item', 'reindeerMilk', 44.5, 37.5, 11);
        }
        if (s === 2) {
            // petite clôture bois à gauche + botte de foin roulée à droite
            o +=
                L('M4 76 L16 76 M4 81 L16 81 M7 72 L7 86 M13 72 L13 86', 1.8, '#6d4423') +
                P('M76 74 L88 74 A4.5 5.5 0 0 1 88 85 L76 85 A4.5 5.5 0 0 1 76 74Z', '#dfa73c', 1.5) +
                E(88, 79.5, 4.5, 5.5, '#f6d87e', 0, 1.5) +
                C(88, 79.5, 2, 'none', 1);
        }
        if (s === 1) o += scaffold(14, 44, 86);
        return o;
    },
    // Le relais des traîneaux : refuge d'étape nordique à auvent, lanterne dorée & grand traîneau devant
    northSled(s) {
        const ruin = s === 0;
        const w = ruin ? grey : '#a26a3d',
            wd = ruin ? greyD : '#6b4222';
        let o =
            SHADOW(50, 87, 45, 3.5) +
            // bâtiment du relais en rondins
            R(14, 44, 58, 42, 2, w) +
            [52, 60, 68, 76].map(y => L(`M12 ${y} L74 ${y}`, 1.2, wd)).join('') +
            // auvent latéral pour abriter les attelages
            R(72, 54, 18, 32, 1.5, ruin ? '#6d6457' : '#52341c') +
            R(86, 54, 5, 32, 1, w) +
            // grand toit enneigé asymétrique
            P('M6 46 L44 20 L94 54 L94 57 L6 49Z', ruin ? greyD : '#5e3a1e') +
            (ruin ? '' : P('M6 45 L44 19 L94 53 Q74 56 58 46 Q34 50 6 45Z', SNOWROOF, 1.8)) +
            // porte & fenêtre chaleureuse
            R(24, 60, 14, 26, 1.5, ruin ? '#5e5548' : '#6b4222', 1.8) +
            R(44, 54, 18, 13, 1.5, ruin ? '#5e5548' : '#ffd872', 1.8) +
            (ruin ? '' : L('M53 54 L53 67 M44 60.5 L62 60.5', 1.2, '#5e3a1e'));
        if (!ruin) {
            // lanterne suspendue + enseigne traîneau
            o +=
                L('M80 56 L80 62', 1.4, '#3a2618') +
                C(80, 65, 3.2, '#ffe066', 1.4) +
                C(44, 34, 7.5, '#fff', 1.8) +
                subAny('ui', 'noTraineau', 37.5, 27.5, 13);
        }
        if (s === 2) {
            o += sledProp(74, 81, 1.12);
        }
        if (s === 1) o += scaffold(14, 42, 86);
        return o;
    },
    // Le marché de glace : étal polaire sculpté en blocs de glace cristalline sous auvent rayé
    northIce(s) {
        const ruin = s === 0;
        const wood = ruin ? grey : '#9e683b',
            stripe1 = ruin ? greyD : '#4b92c8',
            stripe2 = ruin ? grey : '#f2f9fd';
        let o =
            SHADOW(50, 87, 44, 3.5) +
            // poteaux bois de la halle
            R(14, 36, 6, 50, 1.2, wood) +
            R(80, 36, 6, 50, 1.2, wood) +
            // grand comptoir en blocs de glace taillés
            (ruin
                ? R(16, 62, 68, 24, 2, grey)
                : iceBlock(16, 62, 22, 24) + iceBlock(38, 62, 24, 24) + iceBlock(62, 62, 22, 24)) +
            // tablette bois sur le comptoir
            R(12, 58, 76, 5, 1.5, ruin ? greyD : '#d6a468') +
            // auvent rayé bleu-glacier / neige
            P('M6 38 L16 18 L84 18 L94 38Z', stripe1) +
            (ruin
                ? ''
                : P('M22 38 L28 18 L40 18 L36 38Z', stripe2, 1.4) +
                  P('M52 38 L54 18 L66 18 L68 38Z', stripe2, 1.4) +
                  P('M14 19 L86 19 Q72 13 50 15 Q28 13 14 19Z', SNOWROOF, 1.5));
        if (s === 2) {
            // blocs de glace empilés sur le côté + étalage de baies & enseigne
            o +=
                iceBlock(6, 74, 12, 12) +
                iceBlock(82, 74, 12, 12) +
                iceBlock(84, 63, 10, 11) +
                // caisses sur l'étal
                R(22, 48, 16, 10, 1.5, '#c98e4e', 1.5) +
                FC(27, 50, 2.2, '#f0a02c') +
                FC(32, 50, 2.2, '#f4ba42') +
                R(62, 48, 16, 10, 1.5, '#c98e4e', 1.5) +
                FC(67, 50, 2.2, '#d63a4a') +
                FC(72, 50, 2.2, '#e85260') +
                C(50, 29, 7.5, '#fff', 1.8) +
                subAny('item', 'cloudberry', 43.5, 22.5, 13);
        }
        if (s === 1) o += scaffold(14, 36, 86);
        return o;
    },
};
for (const [id, fn] of Object.entries(NB_ALL)) {
    BLD[id] = { kind: 'n_' + id };
    KINDS['n_' + id] = fn;
}
