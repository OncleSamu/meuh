// 1.52 : les bêtes du Grand Nord (le renne, le bœuf musqué, le lagopède) et leurs produits.
// Animaux : cadre 80 × 80, ombre vers y = 72, tournés vers la droite.
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, animals, items, BLD, KINDS } from '../kit.js';
import { scaffold, grey, greyD, subAny } from '../buildings.js';
import { eye } from '../animals.js';
import { milkB } from '../items2.js';

const O = '#3a2618';

// ======================= le renne =======================
// pelage brun-gris, collerette crème duveteuse, grands bois branchus ; horns 1 = bois tombés, 2 = grands bois, 3 = bois en lyre
const RN = '#a8917a',
    RND = '#7a644e',
    RNL = '#f2eadc';
animals.reindeer = (o = {}) => {
    const h = o.horns || 0;
    const beam = (d, w = 2.8) => L(d, w + 1.6, O) + L(d, w, '#e2cfa8');
    const antlers =
        h === 1
            ? FC(59, 13, 1.6, '#c9b690') + FC(64, 12, 1.6, '#c9b690')
            : h === 3
              ? beam('M60 14 Q47 10 50 3 Q52 0 57 1') +
                beam('M64 12 Q77 7 74 1 Q72 -1 67 1') +
                beam('M51 6 Q55 5 57 8', 2) +
                beam('M74 4 Q70 4 68 7', 2)
              : beam(`M59 14 Q${h === 2 ? '48 9 50 1' : '51 10 52 3'}`) +
                beam(`M64 12 Q${h === 2 ? '73 7 71 0' : '71 8 70 2'}`) +
                beam(h === 2 ? 'M53 8 Q47 7 45 3 M51 4 Q56 4 58 1 M70 6 Q76 5 78 1 M71 3 Q66 3 65 0' : 'M53 8 Q49 7 48 4 M70 6 Q74 5 75 2 M52 5 Q56 5 57 2', 2);
    return (
        SHADOW(38, 74, 25, 3.2) +
        // pattes nordiques élancées à jarrets coudés et sabots larges pour la neige
        L('M23 47 Q18 58 21 70 M50 49 L49 70', 5.6, O) +
        L('M23 47 Q18 58 21 70 M50 49 L49 70', 2.8, RND) +
        L('M30 49 L29 70 M57 47 Q59 58 57 70', 5.8, O) +
        L('M30 49 L29 70 M57 47 Q59 58 57 70', 3, RN) +
        L('M18 71 L24 71 M26.5 71 L32 71 M46.5 71 L52 71 M54.5 71 L60 71', 3.4, '#2d1c12') +
        // queue touffue blanche
        P('M13 34 Q7 35 8 41 Q13 42 16 37Z', RNL, 1.8) +
        // corps musclé de renne avec garrot affirmé et flanc clair
        P('M14 38 C15 30 25 29 36 30 C46 31 54 28 59 36 C61 44 56 51 46 52 C36 52 28 49 20 50 C15 49 14 44 14 38Z', RN, 2.4) +
        F('M18 45 Q30 51 46 50 Q54 48 57 44 Q46 48 33 47 Q23 47 18 45Z', RNL, 0.85) +
        F('M20 33 Q33 30 46 32 Q34 34 20 33Z', RND, 0.4) +
        HL(30, 35, 7, 2, -6, 0.38) +
        // cou robuste et épaisse collerette d'hiver crème duveteuse
        P('M46 32 Q52 22 58 15 L67 19 Q64 31 60 42 Q53 46 47 40Z', RN, 2.4) +
        P('M49 38 Q52 29 59 24 Q65 29 64 38 Q63 45 58 49 Q54 46 52 48 Q48 44 49 38Z', RNL, 2) +
        L('M54 34 Q57 38 56 43 M59 32 Q61 36 60 41', 1.2, '#cfc3ae') +
        antlers +
        // oreille veloutée
        P('M54 13 Q52 7 59 8 L62 12 Q61 15 59 16Z', RN, 1.8) +
        FE(56.6, 10.6, 1.4, 2.2, RNL, 0.85, -28) +
        // tête expressive et museau velouté sombre
        P('M58 13 Q59 8 66 9 Q73 11 77 17 Q79 21 76 23 Q71 24 66 21 Q59 19 58 13Z', RN, 2.2) +
        FE(71.5, 20.5, 3.6, 2.2, RNL, 0.75) +
        FE(75.5, 19.6, 2.8, 2.4, '#3a2a20', 0.95) +
        FC(76.4, 18.8, 0.7, '#fff', 0.55) +
        eye(65, 13.6) +
        HL(65, 10.8, 2.4, 0.8, -10, 0.45)
    );
};

// ======================= le bœuf musqué =======================
// silhouette massive arctique, selle crème bien marquée, manteau de laine tombant en vagues et cornes en casque ;
// horns 1 = courtes, 2 = longues, 3 = en lyre
const MX = '#564030',
    MXD = '#342419',
    MXL = '#e6d6b0';
animals.muskox = (o = {}) => {
    const h = o.horns || 0;
    const horn = d => L(d, 5, O) + L(d, 2.8, '#f0e2be');
    const horns =
        h === 1
            ? horn('M58 24 Q54 30 57 34') + horn('M70 24 Q74 30 71 34')
            : h === 2
              ? horn('M57 23 Q44 28 45 42 Q47 47 52 39') + horn('M71 23 Q79 27 78 40 Q76 45 72 38')
              : h === 3
                ? horn('M58 23 Q51 19 51 12 Q52 7 56 8') + horn('M70 23 Q77 19 77 12 Q76 7 72 8')
                : horn('M58 23 Q47 29 50 40 Q53 42 56 35') + horn('M70 23 Q81 29 78 40 Q75 42 72 35');
    return (
        SHADOW(40, 74, 27, 3.6) +
        // pattes courtes crème de neige aux sabots noirs
        L('M24 58 L24 71 M33 59 L33 71 M49 59 L49 71 M57 58 L57 71', 6.4, O) +
        L('M24 58 L24 71 M33 59 L33 71 M49 59 L49 71 M57 58 L57 71', 3.4, MXL) +
        L('M21 71 L27 71 M30 71 L36 71 M46 71 L52 71 M54 71 L60 71', 3.4, '#241810') +
        // corps puissant bombé au garrot avec large selle crème arctique
        P('M11 47 C10 31 21 28 33 27 C42 22 54 22 61 31 C65 40 63 54 57 60 C46 64 24 64 13 58 C10 55 11 51 11 47Z', MX, 2.4) +
        P('M26 29 Q39 23 51 28 Q48 39 36 40 Q26 39 26 29Z', MXL, 1.4) +
        // manteau laineux ondulé (qiviut) retombant souplement sur les flancs
        P('M12 49 Q11 61 15 67 Q20 62 24 68 Q29 63 34 68 Q39 63 44 68 Q49 63 54 67 Q59 62 60 51 Q48 56 36 55 Q23 56 12 49Z', MXD, 2.2) +
        L('M19 52 Q18 59 19 64 M28 54 Q27 60 28 65 M38 54 Q37 60 38 65 M48 53 Q47 59 48 64 M55 51 Q54 57 55 62', 1.4, '#755842') +
        HL(36, 29, 7, 2.2, -8, 0.35) +
        // tête basse massive, large casque frontal corné et museau pâle
        P('M53 31 C51 42 56 52 65 52 C73 52 77 45 77 37 C77 27 71 21 63 22 C57 22 54 26 53 31Z', MX, 2.4) +
        // plaque frontale (casque) reliant la base des cornes
        P('M57 24 Q64 18 71 24 Q68 29 60 29Z', '#e8d8b2', 1.8) +
        horns +
        // museau clair velouté et œil doux sous l'arcade
        E(71, 44, 5.4, 4.4, MXL, -8, 1.8) +
        FC(69.5, 44, 0.95, O) +
        FC(72.8, 44, 0.95, O) +
        L('M69 47 Q71 48.2 73 47', 1.2, O) +
        eye(65.5, 35)
    );
};

// ======================= le lagopède =======================
// la perdrix des neiges : ronde et duveteuse, pattes raquettes emplumées, trait noir à l'œil et sourcil rouge ; hiver/été selon saison ou o.summer
animals.ptarmigan = (o = {}) => {
    const m = new Date().getMonth();
    const summer = o.summer !== undefined ? !!o.summer : m >= 3 && m <= 8;
    const b = summer ? '#b48a52' : '#fcfdfe',
        bd = summer ? '#825e32' : '#d2e0ec',
        bl = summer ? '#d6b682' : '#ffffff';
    return (
        SHADOW(38, 72, 20, 3.2) +
        // pattes-raquettes bien emplumées typiques du lagopède
        P('M27 61 Q26 70 31 71 L36 71 Q38 66 36 60Z', bl, 1.9) +
        P('M41 61 Q40 70 45 71 L50 71 Q52 66 50 60Z', bl, 1.9) +
        L('M27 72 L36 72 M41 72 L50 72', 2.2, '#4a4642') +
        // queue courte bordée de noir profond
        P('M15 43 Q6 39 6 48 Q10 56 21 55Z', '#282624', 2) +
        P('M16 42 Q10 42 10 47 Q12 51 19 52Z', bd, 0) +
        // corps tout rond duveteux de perdrix des neiges
        P('M14 47 C13 31 25 27 39 28 C53 29 59 38 58 48 C57 60 45 64 33 63 C20 62 14 56 14 47Z', b, 2.4) +
        F('M18 53 Q35 64 54 53 Q48 61 34 62 Q22 61 18 53Z', bd, 0.72) +
        // aile repliée à plumes écaillées douces
        P('M20 43 Q33 35 47 41 Q43 54 27 54 Q19 51 20 43Z', summer ? '#966d3c' : '#edf4fa', 1.9) +
        (summer
            ? [
                  [26, 46],
                  [34, 44],
                  [40, 48],
                  [30, 51],
                  [24, 51],
              ]
                  .map(([x, y]) => FE(x, y, 2, 1.2, '#5c3c1e', 0.85, -12))
                  .join('')
            : L('M25 45 Q33 48 42 45 M26 50 Q33 52 40 49', 1.3, '#adc4d8')) +
        HL(30, 35, 6, 2.2, -12, 0.55) +
        // tête ronde, trait noir du bec à l'œil (lore) et caroncule sourcilière rouge vif
        P('M47 40 C46 27 53 23 60 24 C66 25 68 33 66 40 C63 44 54 45 47 40Z', b, 2.3) +
        P('M55 25 Q59 22 63 25 Q60 28 55 26Z', '#dc3428', 1.2) +
        L('M59 32 L66 33', 2.4, '#282624') +
        P('M65 31 L73 34 L65 37Z', '#2a2624', 1.8) +
        eye(60, 31.6) +
        FE(59.5, 36, 2.2, 1.2, '#f29898', 0.35) +
        HL(55, 27.5, 2.6, 1.1, -12, 0.5)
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
